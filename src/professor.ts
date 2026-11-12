// professor.ts — gerado a partir de app.ts (divisão por área); veja README.
import { Assessment, DEFAULT_SESSION_SIZE, ProfessorContext, ProfessorFetch, ProfessorStatus, SESSION_SIZES, TOPICS_PER_GRADE, composeQueue, effectiveCap, fetchProfessorExercises, fetchProfessorStatus, gradeForAge, gradeGate, targetTimeSecFor, tierOf, toProblems, updateLevelAfterAnswer } from "./professorLLM";
import { apiFetch } from "./backend";
import { CURRICULUM } from "./curriculum";
import { maxLevelForAge, typicalAgeFor } from "./professorRules.js";
import { S } from "./state";
import { LegacyProfState, LessonState, ProfAssessmentRecord, ProfTopicState } from "./types";
import { save } from "./sync";
import { $, heartsHud, show, startTimerHud } from "./ui";
import { ageOf, askBirthDate, gateAdmin, hasBirth } from "./profiles";
import { beginLesson } from "./lesson";


/* ---------------- PROFESSOR VIRTUAL (IA LOCAL) ---------------- */
/** Nível gravado por série+tópico, migrando o formato antigo (chave = série)
 *  e o formato sem teto conquistado (`earnedCap` ausente → 1). */
export function getProfState(grade: number, topicIndex: number): ProfTopicState {
  S.P.professor ??= { grade: 1, states: {}, sessions: [], assessments: [] };
  const states: Record<string, ProfTopicState | LegacyProfState> = S.P.professor.states;
  const key = `${grade}:${topicIndex}`;
  const saved = states[key];
  if (saved && typeof saved.level === "number") {
    const st: ProfTopicState = {
      level: Math.min(3, Math.max(1, saved.level)),
      streak: saved.streak ?? 0,
      earnedCap: Math.min(3, Math.max(1, Number(saved.earnedCap) || 1)),
    };
    states[key] = st;
    return st;
  }
  const legacy = saved ?? states[String(grade)];
  const raw = typeof legacy?.level === "number" ? legacy.level
    : legacy && "difficulty" in legacy && typeof legacy.difficulty === "number" ? legacy.difficulty
    : 1;
  const st: ProfTopicState = {
    level: Math.min(3, Math.max(1, raw)),
    streak: legacy?.streak ?? 0,
    earnedCap: Math.min(3, Math.max(1, Number(legacy?.earnedCap) || 1)),
  };
  states[key] = st;
  return st;
}

export function setProfState(grade: number, topicIndex: number, next: ProfTopicState) {
  S.P.professor!.states[`${grade}:${topicIndex}`] = next;
  S.P.professor!.grade = grade;
  save();
}

export function pushProfessorSession(grade: number, topicIndex: number, level: number, accuracyPct: number, avgTimeSec: number) {
  S.P.professor!.sessions.unshift({ grade, topicIndex, level, accuracyPct, avgTimeSec, ts: Date.now() });
  if (S.P.professor!.sessions.length > 100) S.P.professor!.sessions.length = 100;
}

/** Histórico de avaliações, mais recente primeiro — é o que o pai consulta. */
export function pushProfessorAssessment(record: ProfAssessmentRecord) {
  const prof = S.P.professor!;
  prof.assessments.unshift(record);
  if (prof.assessments.length > 50) prof.assessments.length = 50;
  save();
}

/** "1,4" — o nível é contínuo, e a criança precisa ver que ele se move devagar. */
export function fmtLevel(level: number): string {
  return level.toFixed(1).replace(".", ",");
}


/* --- tamanho da sessão: 6 questões não avaliam ninguém --- */
export const PROF_SESSION_KEY = "shougaku_prof_session_v1";

export function professorSessionSize(): number {
  const saved = Number(localStorage.getItem(PROF_SESSION_KEY));
  return SESSION_SIZES.some(n => n === saved) ? saved : DEFAULT_SESSION_SIZE;
}


/* --- pré-aquecimento do cache da IA ---
   A IA local leva ~40-60 s por exercício. Enquanto o aluno escolhe série e
   tópico, o servidor já pode estar gerando: é assim que o cache deixa de
   chegar vazio na hora da lição. */
export const prefetchedAt = new Map<string, number>();

export const PREFETCH_COOLDOWN_MS = 60_000;

export function prefetchProfessor(grade: number, level: number, topicIndex?: number) {
  const key = `${grade}:${topicIndex ?? "*"}:${Math.round(level * 10)}`;
  const now = Date.now();
  const last = prefetchedAt.get(key);
  if (last !== undefined && now - last < PREFETCH_COOLDOWN_MS) return;
  prefetchedAt.set(key, now);
  const body: { grade: number; level: number; topicIndex?: number } = { grade, level };
  if (topicIndex !== undefined) body.topicIndex = topicIndex;
  try {
    void apiFetch(`/api/professor/prefetch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => { prefetchedAt.delete(key); });
  } catch {
    prefetchedAt.delete(key); // servidor fora do ar: tenta de novo na próxima visita
  }
}


/* --- reposição pela IA durante a sessão ---
   Numa sessão de 20 questões (~10 min) a fábrica produz ~10 exercícios novos.
   Em vez de jogá-los fora, eles entram no lugar das questões FUTURAS que ainda
   são do banco — a atual e as já respondidas nunca são tocadas. */
export const PROF_REFILL_MS = 25_000;

export function startProfessorRefill() {
  stopProfessorRefill();
  S.profRefillTimer = window.setInterval(() => { void refillProfessorQueue(); }, PROF_REFILL_MS);
}

export function stopProfessorRefill() {
  if (S.profRefillTimer !== null) { clearInterval(S.profRefillTimer); S.profRefillTimer = null; }
}

export async function refillProfessorQueue() {
  if (S.profRefillBusy) return;
  const lesson = S.L;
  if (!lesson || lesson.profGrade === undefined || lesson.profTopicIndex === undefined || lesson.profLevel === undefined) {
    stopProfessorRefill();
    return;
  }
  const grade = lesson.profGrade, topicIndex = lesson.profTopicIndex, level = lesson.profLevel;
  const topic = lesson.profTopic ?? CURRICULUM[grade].topics[topicIndex];
  const age = lesson.profAge ?? typicalAgeFor(grade);
  const pending = bankSlotsAhead(lesson);
  if (!pending.length) return;
  S.profRefillBusy = true;
  try {
    const ctx: ProfessorContext = {
      studentName: S.ACTIVE.name, grade, topicIndex, topic, level, age, count: pending.length,
    };
    const fetched = await fetchProfessorExercises(ctx);
    if (!fetched || !fetched.exercises.length) return;
    const after = S.L;
    if (!after || after.profGrade !== grade || after.profTopicIndex !== topicIndex) return;
    // Compõe só o que a IA entregou: o banco não precisa gerar completadores
    // que seriam descartados na linha seguinte.
    const aiOnly = { ...ctx, count: Math.min(pending.length, fetched.exercises.length) };
    const { exercises } = composeQueue(aiOnly, fetched.exercises, after.queue.map(q => q.prompt));
    const fresh = toProblems(exercises, grade, topic, level).filter(p => p.source === "ia");
    if (!fresh.length) return;
    // A fila andou durante a espera da rede: recalcula os alvos agora.
    const slots = bankSlotsAhead(after);
    let used = 0;
    for (const idx of slots) {
      if (used >= fresh.length) break;
      after.queue[idx] = fresh[used++];
    }
    if (used > 0) professorToast(`🧠 ${used} questão(ões) nova(s) da IA local entraram na fila`);
  } finally {
    S.profRefillBusy = false;
  }
}

/** Índices das questões ainda não exibidas que vieram do banco determinístico. */
export function bankSlotsAhead(lesson: LessonState): number[] {
  const end = Math.min(lesson.queue.length, lesson.plannedTotal);
  const slots: number[] = [];
  for (let i = lesson.qi + 1; i < end; i++) {
    if (lesson.queue[i].source !== "ia") slots.push(i);
  }
  return slots;
}

export function professorToast(text: string) {
  const el = document.createElement("div");
  el.className = "voice-fallback-toast";
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => {
    el.classList.add("voice-fallback-toast-out");
    setTimeout(() => el.remove(), 400);
  }, 4000);
}

export function describeProfessorStatus(s: ProfessorStatus): string {
  if (!s.modelReady) return "📘 Usando o banco local agora; a IA local está aquecendo (leva ~1 min na primeira vez).";
  if (s.cached > 0) return `🧠 IA local (${s.model}) — ${s.cached} exercício(s) prontos no cache.`;
  if (s.generating) return `🧠 IA local (${s.model}) preparando exercícios em segundo plano${s.tokPerSec ? ` (${s.tokPerSec.toFixed(1)} tokens/s)` : ""}.`;
  return "📘 Banco local de exercícios — a IA local entra nos próximos lotes.";
}

export function describeProfessorSource(fetched: ProfessorFetch | null, aiCount: number, total: number): string {
  const lote = `Lote de ${total} questões: ${aiCount} da IA local, ${total - aiCount} do banco.`;
  if (!fetched) return `⚠️ Ollama não está rodando — exercícios do banco local. ${lote}`;
  if (aiCount > 0) return `🧠 IA local (${fetched.model}) entrou nesta sessão. ${lote} ${fetched.cached} no cache.`;
  if (fetched.lastError) return `⚠️ IA local com problema (${fetched.lastError}) — exercícios do banco local. ${lote}`;
  if (!fetched.modelReady) return `📘 Usando o banco local agora; a IA local está aquecendo (leva ~1 min na primeira vez). ${lote}`;
  if (fetched.generating) return `🧠 IA local (${fetched.model}) preparando exercícios — ${fetched.cached} prontos no cache. ${lote}`;
  return `📘 Exercícios do banco local (instantâneos). ${lote}`;
}

/** Rótulos do veredito (iguais aos de `buildAssessment`) e classe de cor. */
export const VERDICT_UI: Record<Assessment["verdict"], { label: string; css: string }> = {
  "domina": { label: "🏆 Domina", css: "domina" },
  "em desenvolvimento": { label: "📈 Em desenvolvimento", css: "desenvolvimento" },
  "precisa reforco": { label: "📚 Precisa reforçar", css: "reforco" },
};

/** Enunciados vêm da IA: nada entra no HTML sem passar por aqui. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, ch =>
    ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch === '"' ? "&quot;" : "&#39;");
}

/** Tópicos com avaliação "domina" na série — é isso que abre a série seguinte. */
export function masteredTopicsIn(grade: number): number {
  const assessments = S.P.professor?.assessments ?? [];
  const best = new Set<number>();
  for (const a of assessments) {
    if (a.grade === grade && a.verdict === "domina") best.add(a.topicIndex);
  }
  return best.size;
}

export function manualUnlocks(): number[] {
  S.P.professor ??= { grade: 1, states: {}, sessions: [], assessments: [], unlockedGrades: [] };
  S.P.professor.unlockedGrades ??= [];
  return S.P.professor.unlockedGrades;
}

export function unlockGradeByParent(grade: number) {
  const list = manualUnlocks();
  if (!list.includes(grade)) list.push(grade);
  save();
  renderProfessorGrades();
  show("screen-professor-grades");
}

export function renderProfessorGrades() {
  const groups: Record<string, number[]> = {
    shougakkou: [1, 2, 3, 4, 5, 6],
    chuugakkou: [7, 8, 9],
    colegial: [10, 11, 12],
  };
  const age = ageOf(S.ACTIVE);
  const manual = manualUnlocks();
  for (const [key, grades] of Object.entries(groups)) {
    const grid = $(`professor-grid-${key}`);
    grid.innerHTML = "";
    for (const g of grades) {
      const c = CURRICULUM[g];
      let level = 1, earnedCap = 1;
      for (let t = 0; t < c.topics.length; t++) {
        const st = getProfState(g, t);
        level = Math.max(level, st.level);
        earnedCap = Math.max(earnedCap, st.earnedCap);
      }
      const tier = tierOf(level);
      const cap = effectiveCap({ age, grade: g, earnedCap });
      const gate = gradeGate({
        grade: g, age, masteredIn: masteredTopicsIn, manual,
        labelFor: prev => CURRICULUM[prev]?.stageLabel ?? `${prev}º ano`,
      });
      const mastered = masteredTopicsIn(g);

      let note = "";
      if (!gate.unlocked) {
        note = `<div class="prof-age-note locked">🔒 ${escapeHtml(gate.reason)}</div>
          <button type="button" class="ghost-btn gc-unlock" data-unlock-grade="${g}">Liberar (Pai&Mãe)</button>`;
      } else if (g > gradeForAge(age)) {
        note = manual.includes(g)
          ? `<div class="prof-age-note unlocked">🔓 Liberada no Painel Pai&Mãe · teto de nível ${fmtLevel(cap)}.</div>`
          : `<div class="prof-age-note unlocked">🔓 ${escapeHtml(gate.reason)} · teto de nível ${fmtLevel(cap)}.</div>`;
      } else if (mastered > 0) {
        note = `<div class="prof-age-note">🏆 ${mastered} de ${TOPICS_PER_GRADE} tópicos dominados.</div>`;
      }

      const card = document.createElement("div");
      card.className = gate.unlocked ? "grade-card" : "grade-card grade-card-locked";
      card.style.setProperty("--g", c.color);
      card.innerHTML = `
        <div class="gc-top">
          <div class="gc-badge">${gate.unlocked ? g : "🔒"}</div>
          <div>
            <h3>${c.stageLabel}</h3>
            <div class="jp">${c.stageJp}</div>
          </div>
          <span class="tier-pill tier-${tier}">${tier === 3 ? "👑" : tier === 2 ? "🔥" : "⭐"} Nível ${fmtLevel(level)}</span>
        </div>${note}`;
      if (gate.unlocked) {
        card.onclick = () => { renderProfessorTopics(g); show("screen-professor-topics"); };
      }
      grid.appendChild(card);
    }
    for (const btn of grid.querySelectorAll<HTMLButtonElement>("button[data-unlock-grade]")) {
      const grade = Number(btn.dataset.unlockGrade);
      btn.onclick = ev => {
        ev.stopPropagation();
        gateAdmin(() => unlockGradeByParent(grade));
      };
    }
  }
  // Enquanto o aluno escolhe a série, a IA já começa a gerar para a última
  // série estudada — o cache deixa de chegar vazio na hora da lição.
  const lastGrade = Math.min(12, Math.max(1, S.P.professor?.grade ?? 1));
  let lastLevel = 1;
  for (let t = 0; t < CURRICULUM[lastGrade].topics.length; t++) {
    lastLevel = Math.max(lastLevel, getProfState(lastGrade, t).level);
  }
  prefetchProfessor(lastGrade, lastLevel);
}

export function renderSessionSizePicker() {
  const box = $("professor-session-size");
  const current = professorSessionSize();
  box.innerHTML = `<span class="pss-label">Exercícios nesta sessão:</span>`;
  for (const size of SESSION_SIZES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pss-btn" + (size === current ? " on" : "");
    btn.textContent = size === 20 ? "20 (avaliação completa)" : String(size);
    btn.onclick = () => {
      localStorage.setItem(PROF_SESSION_KEY, String(size));
      renderSessionSizePicker();
    };
    box.appendChild(btn);
  }
  const hint = document.createElement("span");
  hint.className = "pss-hint";
  hint.textContent = current >= 20
    ? "sessão longa: dá base para avaliar e tempo para a IA local entrar"
    : current >= 12
    ? "sessão padrão"
    : "sessão curta: avaliação menos confiável";
  box.appendChild(hint);
}

export function renderProfessorTopics(grade: number) {
  $("professor-topics-title").innerHTML = `${CURRICULUM[grade].stageLabel} — Professor Virtual`;
  renderSessionSizePicker();
  const list = $("professor-topics-list");
  list.innerHTML = "";
  const age = hasBirth(S.ACTIVE) ? ageOf(S.ACTIVE) : typicalAgeFor(grade);
  const ageCap = maxLevelForAge(age, grade);
  let gradeLevel = 1;
  if (hasBirth(S.ACTIVE) && ageCap === 1) {
    const note = document.createElement("div");
    note.className = "prof-age-note";
    note.textContent = `ℹ️ Série acima da idade típica (${age} anos): começamos no nível 1 e liberamos conforme o desempenho.`;
    list.appendChild(note);
  }
  CURRICULUM[grade].topics.forEach((topic, index) => {
    const st = getProfState(grade, index);
    const cap = effectiveCap({ age, grade, earnedCap: st.earnedCap });
    const level = Math.min(st.level, cap);
    gradeLevel = Math.max(gradeLevel, level);
    const tier = tierOf(level);
    const last = S.P.professor?.assessments.find(a => a.grade === grade && a.topicIndex === index);
    const lastLine = last
      ? `<span class="sub">última avaliação: ${VERDICT_UI[last.verdict].label} · ${last.accuracyPct}% · ${Math.round(last.avgTimeSec)} s/questão</span>`
      : `<span class="sub">ainda sem avaliação neste tópico</span>`;
    const unlockTag = cap > ageCap
      ? `<span class="prof-unlock-tag">🔓 teto ${fmtLevel(cap)}</span>`
      : "";
    const row = document.createElement("button");
    row.className = "phase-row";
    row.innerHTML = `
      <span class="phase-num">${index + 1}</span>
      <span class="phase-info">
        <span class="name">${topic}</span>
        ${lastLine}
      </span>
      ${unlockTag}
      <span class="tier-pill tier-${tier}">${tier === 3 ? "👑" : tier === 2 ? "🔥" : "⭐"} Nível ${fmtLevel(level)}</span>`;
    row.onclick = () => startProfessorBatch(grade, index);
    list.appendChild(row);
  });
  renderProfessorHistory(grade);
  // Pré-aquece a série inteira: os 4 tópicos entram na fila do servidor.
  prefetchProfessor(grade, gradeLevel);
}

/** Histórico consultável: o pai abre e vê sessão por sessão o que aconteceu. */
export function renderProfessorHistory(grade: number) {
  const box = $("professor-history");
  const mine = (S.P.professor?.assessments ?? []).filter(a => a.grade === grade).slice(0, 12);
  if (!mine.length) { box.innerHTML = ""; box.hidden = true; return; }
  box.hidden = false;
  const rows = mine.map(a => `
    <div class="assess-hist-row">
      <span class="assess-hist-when">${new Date(a.ts).toLocaleDateString("pt-BR")}</span>
      <span class="assess-hist-topic">${escapeHtml(a.topic)}</span>
      <span class="assess-hist-verdict v-${VERDICT_UI[a.verdict].css}">${VERDICT_UI[a.verdict].label}</span>
      <span class="assess-hist-num">${a.accuracyPct}% de acerto</span>
      <span class="assess-hist-num">${Math.round(a.avgTimeSec)} s/questão (meta ${Math.round(a.targetSec)} s)</span>
      <span class="assess-hist-num">nível ${fmtLevel(a.levelStart)} → ${fmtLevel(a.levelEnd)}</span>
      <span class="assess-hist-num">🧠 ${a.aiCount} · 📘 ${a.bankCount}</span>
    </div>`).join("");
  box.innerHTML = `<details class="assess-history">
    <summary>📊 Histórico de avaliações desta série (${mine.length})</summary>
    ${rows}
  </details>`;
}

/**
 * O cartão de avaliação: a resposta à pergunta "meu filho aprendeu alguma
 * coisa?". Feito para o pai ler — números, não só emoji.
 */
export function renderAssessmentCard(
  a: Assessment,
  opts: { grade: number; topic: string; levelSaved: number; unlocked: boolean; earnedCap: number },
): string {
  const verdictCss = VERDICT_UI[a.verdict].css;
  const dentroDaMeta = a.avgTimeSec <= a.targetSec;
  const listBlock = (title: string, items: string[], css: string) => items.length
    ? `<div class="assess-list ${css}"><h4>${title}</h4><ul>${items.map(t => `<li>${escapeHtml(t)}</li>`).join("")}</ul></div>`
    : "";
  const unlockBlock = opts.unlocked
    ? `<div class="assess-unlock">🔓 Capacidade comprovada: liberado o nível ${fmtLevel(opts.earnedCap)} acima do sugerido para a idade</div>`
    : a.unlockedAboveAge
    ? `<div class="assess-unlock">🔓 Nível ${fmtLevel(opts.earnedCap)} liberado por desempenho, acima do sugerido para a idade</div>`
    : "";
  return `
  <div class="assess-card">
    <div class="assess-head">
      <span class="assess-verdict v-${verdictCss}">${a.verdictLabel}</span>
      <span class="assess-where">${opts.grade}º ano · ${escapeHtml(opts.topic)}</span>
    </div>
    <div class="assess-sub">Avaliação da sessão do Professor Virtual — ${a.answered} questão(ões) respondida(s)</div>
    <div class="assess-grid">
      <div class="assess-cell"><span>Acertos</span><b>${a.correct}/${a.answered} (${a.accuracyPct}%)</b></div>
      <div class="assess-cell ${dentroDaMeta ? "good" : "bad"}"><span>Tempo por questão</span><b>${Math.round(a.avgTimeSec)} s (meta ${Math.round(a.targetSec)} s)</b></div>
      <div class="assess-cell"><span>Rápidas e certas</span><b>${a.fastCorrect} · lentas ${a.slowCorrect}</b></div>
      <div class="assess-cell"><span>Nível</span><b>${fmtLevel(a.levelStart)} → ${fmtLevel(a.levelEnd)}</b></div>
      <div class="assess-cell"><span>Nível gravado</span><b>${fmtLevel(opts.levelSaved)}</b></div>
      <div class="assess-cell"><span>Procedência</span><b>🧠 ${a.aiCount} IA · 📘 ${a.bankCount} banco</b></div>
    </div>
    ${listBlock("✅ O que domina", a.strengths, "good")}
    ${listBlock("⚠️ Onde falhou", a.gaps, "bad")}
    ${unlockBlock}
    <div class="assess-rec">📌 <b>Recomendação:</b> ${escapeHtml(a.recommendation)}</div>
  </div>`;
}

export async function startProfessorBatch(grade: number, topicIndex: number) {
  let age = ageOf(S.ACTIVE);
  let presumed = false;
  if (!hasBirth(S.ACTIVE)) {
    const asked = await askBirthDate(grade);
    age = asked.age;
    presumed = asked.presumed;
  }
  show("screen-professor-loading");
  const status = $("professor-status");
  const count = professorSessionSize();
  status.textContent = `🧠 Falando com o Professor (IA local) — sessão de ${count} questões...`;
  const st = getProfState(grade, topicIndex);
  // Idade é o ponto de partida; o teto conquistado manda quando é maior.
  const cap = effectiveCap({ age, grade, earnedCap: st.earnedCap });
  const level = Math.min(st.level, cap);
  const topic = CURRICULUM[grade].topics[topicIndex];
  const ctx: ProfessorContext = {
    studentName: S.ACTIVE.name, grade, topicIndex, topic, level, age, count
  };
  // Mantém a fábrica produzindo exatamente esta chave durante a sessão.
  prefetchProfessor(grade, level, topicIndex);
  // O status chega antes do lote e conta a verdade ao aluno enquanto ele espera.
  void fetchProfessorStatus(grade, topicIndex, level).then(s => {
    if (s) status.textContent = describeProfessorStatus(s);
  });
  const fetched = await fetchProfessorExercises(ctx);
  const { exercises, aiCount } = composeQueue(ctx, fetched?.exercises ?? []);
  status.textContent = describeProfessorSource(fetched, aiCount, count);
  beginLesson({
    phase: null, practiceTopicId: `__professor:${grade}:${topicIndex}`,
    queue: toProblems(exercises, grade, topic, level),
    qi: 0, hearts: -1, mistakes: 0, attempts: 0, firstTryCorrect: 0,
    qStart: performance.now(), times: [], pendingRequeue: null,
    profLevel: level, profSessionStartLevel: level, profCap: cap, profEarnedCap: st.earnedCap,
    profGrade: grade, profTopicIndex: topicIndex, profTopic: topic, profAge: age,
    profAnswers: [],
  });
  if (presumed) {
    const foot = $("lesson-foot-note");
    foot.textContent = `idade presumida: ${age} anos — cadastre o nascimento para calibrar`;
    foot.hidden = false;
  }
  heartsHud(-1);
  startTimerHud();
  // Sessão longa: a IA vai entregando exercícios novos e eles entram no lugar
  // das questões futuras que ainda são do banco.
  startProfessorRefill();
  show("screen-lesson");
}

/**
 * Adaptação dentro da sessão: o nível anda a cada resposta e as questões que
 * ainda não apareceram são regeradas no novo nível (banco local, instantâneo).
 * As questões já trocadas pela IA são preservadas — regenerá-las apagaria
 * justamente o que o aluno precisa ver vindo do phi-4.
 */
export function adaptProfessorLevel(ok: boolean, seconds: number) {
  if (!S.L || S.L.profLevel === undefined || S.L.profGrade === undefined || S.L.profTopicIndex === undefined) return;
  const grade = S.L.profGrade, topicIndex = S.L.profTopicIndex;
  const age = S.L.profAge ?? typicalAgeFor(grade);
  const res = updateLevelAfterAnswer({
    level: S.L.profLevel, ok, seconds,
    targetSec: targetTimeSecFor(age, S.L.profLevel),
    ageCap: S.L.profCap ?? 3,
    sessionStartLevel: S.L.profSessionStartLevel ?? S.L.profLevel,
  });
  if (res.level === S.L.profLevel) return;
  S.L.profLevel = res.level;
  // Só as questões ainda não exibidas do lote planejado e vindas do banco: as
  // repetições de erro ficam no fim da fila e continuam valendo.
  const slots = bankSlotsAhead(S.L);
  if (slots.length) {
    const topic = S.L.profTopic ?? CURRICULUM[grade].topics[topicIndex];
    const { exercises } = composeQueue({
      studentName: S.ACTIVE.name, grade, topicIndex, topic, level: res.level, age, count: slots.length
    }, [], S.L.queue.map(q => q.prompt));
    const fresh = toProblems(exercises, grade, topic, res.level);
    for (let i = 0; i < fresh.length && i < slots.length; i++) S.L.queue[slots[i]] = fresh[i];
  }
  if (res.note === "subiu") professorToast("⚡ Acertou rápido — o Professor aumentou um pouco a dificuldade");
  else if (res.note === "desceu") professorToast("📚 Vamos reforçar: dificuldade ajustada");
}
