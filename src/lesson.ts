// lesson.ts — gerado a partir de app.ts (divisão por área); veja README.
import { PLACEMENT_QUESTIONS, TRACKS, placementPassed, placementPlan, type Track } from "./tracks";
import { beep, fanfare, kurakkaSound, startGamma, stopGamma, warmUpAudio, wrongBuzz } from "./audio";
import { SUBJECTS, SubjectId, buildPhases, ensureProblems, gradePhasesFor, isTrail, speak, topicLesson, topicName } from "./gen";
import { Phase, Problem } from "./core";
import { CURRICULUM } from "./curriculum";
import { buildAssessment, computeNextLevel, earnedCapAfterSession, effectiveCap, tierOf } from "./professorLLM";
import { maxLevelForAge } from "./professorRules.js";
import { S } from "./state";
import { LessonState, PreStartConfig } from "./types";
import { noteStudyStart, openBreakScreen, shouldTakeBreak } from "./rest";
import { $, CHALLENGE_TARGET_KEY, cleanupAll, fmtT, heartsHud, hud, show, shuffle, startTimerHud, stopTimerHud } from "./ui";
import { requestFocusMode } from "./youtube";
import { startFocusCam, stopFocusCam } from "./focuscam";
import { renderHome, renderMap } from "./home";
import { aulaKicker, openAula } from "./aula";
import { getGradeTier, setGradeTier } from "./storage";
import { TRAINING_XP_CAP, addStudySeconds, addXp, buildSmartQueue, clearMistake, pushMistake, recordAnswer, weakTopicIds } from "./rules";
import { renderParent } from "./parent";
import { setupMicPractice } from "./mic";
import { adaptProfessorLevel, escapeHtml, getProfState, pushProfessorAssessment, pushProfessorSession, renderAssessmentCard, renderProfessorTopics, setProfState, startProfessorBatch, stopProfessorRefill } from "./professor";
import { fxCorrect, fxKurakka, fxWrong } from "./fx";
import { save, flushCloud, ensureFamily } from "./sync";
import { ageOf } from "./profiles";


export function beginLesson(l: Omit<LessonState, "startWall" | "plannedTotal" | "failedOnce">) {
  S.L = { ...l, startWall: Date.now(), plannedTotal: l.queue.length, failedOnce: new Set<string>() };
  S.FOCUS_DISTRACTIONS_COUNT = 0;
  noteStudyStart();
  startGamma();
  const foot = $("lesson-foot-note");
  foot.hidden = true;
  foot.textContent = "";
  requestFocusMode();
  startFocusCam();
  show("screen-lesson");
  renderQuestion();
}


export function runCountdown(onComplete: () => void) {
  const overlay = $("countdown-overlay");
  const numEl = $("countdown-num");
  const textEl = $("countdown-text");
  if (!overlay || !numEl || !textEl) {
    onComplete();
    return;
  }

  overlay.hidden = false;
  const steps = [
    { num: "3", text: "Preparar... 🟢", freq: 523, color: "#51cf66" },
    { num: "2", text: "Apontar... 🟡", freq: 659, color: "#fcc419" },
    { num: "1", text: "Concentração! 🔴", freq: 784, color: "#ff6b6b" },
    { num: "GO! 🚀", text: "BOM ESTUDO! ⚡", freq: 1046, color: "#339af0" }
  ];

  let idx = 0;
  function showStep() {
    if (idx >= steps.length) {
      overlay.hidden = true;
      onComplete();
      return;
    }
    const cur = steps[idx];
    numEl.textContent = cur.num;
    numEl.style.color = cur.color;
    textEl.textContent = cur.text;

    numEl.style.animation = "none";
    void numEl.offsetWidth;
    numEl.style.animation = "countdownPulse 0.9s cubic-bezier(0.175, 0.885, 0.32, 1.275) infinite";

    beep(cur.freq, 0.18, "triangle", 0.22);
    idx++;
    S.countdownTimeoutHandle = window.setTimeout(showStep, idx === steps.length ? 700 : 900);
  }

  showStep();
}


export function openPreStartModal(cfg: PreStartConfig) {
  const modal = $("prestart-modal");
  if (!modal) {
    cfg.onConfirm();
    return;
  }

  $("prestart-title").textContent = cfg.title;
  $("prestart-subtitle").textContent = cfg.subtitle;
  $("prestart-qcount").textContent = String(cfg.qCount);
  const livesEl = $("prestart-lives");
  (livesEl.parentElement as HTMLElement).hidden = cfg.lives === 0;
  livesEl.textContent = `${cfg.lives ?? 5} vidas`;
  $("prestart-tier").textContent = isTrail(S.CURRENT_SUBJ) ? `📚 Parte ${cfg.tier}` : cfg.tier === 3 ? "👑 Nível 3 (Mestre)" : cfg.tier === 2 ? "🔥 Nível 2 (Desafio)" : "⭐ Nível 1 (Fundamentos)";

  const timeInput = $("prestart-time-input") as HTMLInputElement;
  if (timeInput) {
    timeInput.value = String(S.challengeTargetSec);
  }

  const presetBtns = modal.querySelectorAll<HTMLButtonElement>(".preset-btn");
  presetBtns.forEach(btn => {
    const t = Number(btn.dataset.time);
    btn.classList.toggle("active", t === S.challengeTargetSec);
    btn.onclick = (e) => {
      e.stopPropagation();
      S.challengeTargetSec = t;
      if (timeInput) timeInput.value = String(t);
      presetBtns.forEach(b => b.classList.toggle("active", b === btn));
    };
  });

  if (timeInput) {
    timeInput.oninput = () => {
      S.challengeTargetSec = Math.max(0, Math.min(3600, Number(timeInput.value) || 0));
      presetBtns.forEach(b => b.classList.toggle("active", Number(b.dataset.time) === S.challengeTargetSec));
    };
  }

  modal.hidden = false;

  const btnGo = $("btn-prestart-go");
  btnGo.onclick = () => {
    warmUpAudio();
    if (timeInput) {
      S.challengeTargetSec = Math.max(0, Math.min(3600, Number(timeInput.value) || 0));
      localStorage.setItem(CHALLENGE_TARGET_KEY, String(S.challengeTargetSec));
    }
    modal.hidden = true;
    runCountdown(() => {
      cfg.onConfirm();
    });
  };

  const btnAula = $("btn-prestart-aula") as HTMLButtonElement;
  btnAula.hidden = !cfg.onReview;
  btnAula.onclick = () => {
    modal.hidden = true;
    cfg.onReview?.();
  };

  const btnCancel = $("btn-prestart-cancel");
  btnCancel.onclick = () => {
    modal.hidden = true;
    if (cfg.onCancel) cfg.onCancel();
  };
}


export function startPhase(phase: Phase) {
  const subjName = SUBJECTS.find(s => s.id === S.CURRENT_SUBJ)?.label ?? "Estudos";
  const backToMap = () => { renderMap(phase.grade, phase.tier); show("screen-map"); };
  const review = () => openAula(phase.topicId, aulaKicker(phase.grade), { onStart: () => startPhase(phase), onExit: backToMap });
  // O método começa pela aula: a 1ª vez num tópico abre a aula antes dos
  // exercícios. Quem já tem estrelas na fase (progresso de antes das aulas)
  // vai direto, e pode rever a aula pelo botão do modal.
  if (topicLesson(phase.topicId) && !S.P.aulas?.[phase.topicId] && !S.P.stars[phase.id]) {
    review();
    return;
  }
  // Cada tentativa sorteia a sessão de um banco de 2× o tamanho, em outra ordem.
  const queue = shuffle(ensureProblems(phase)).slice(0, phase.qpp);
  const lives = Math.max(3, Math.round(queue.length * 0.15)); // ~15% de erro tolerado
  openPreStartModal({
    title: topicName(phase.topicId),
    subtitle: `${subjName} • ${phase.grade}º ano (Fase ${phase.index})`,
    qCount: queue.length,
    lives,
    tier: phase.tier,
    onReview: topicLesson(phase.topicId) ? review : undefined,
    onCancel: backToMap,
    onConfirm: () => {
      ensureFamily(); // primeiro estudo: liga a nuvem sozinho
      S.P.lastPos = { subj: S.CURRENT_SUBJ, grade: phase.grade, tier: phase.tier, phaseId: phase.id, ts: Date.now() };
      save(); // grava já: se a aba fechar no meio da fase, o "Continuar" já aponta para ela
      beginLesson({
        phase, practiceTopicId: null,
        queue: [...queue],
        qi: 0, hearts: lives, heartsMax: lives, mistakes: 0, attempts: 0, firstTryCorrect: 0,
        qStart: performance.now(), times: [], pendingRequeue: null,
      });
      heartsHud(S.L!.hearts, S.L!.heartsMax);
      startTimerHud();
    }
  });
}

/** Teste de nivelamento: poucos tópicos da trilha, 5 questões cada; só gera uma SUGESTÃO para os pais. */
export function startPlacement(grade: number, track: Track) {
  const plan = placementPlan(gradePhasesFor(S.CURRENT_SUBJ, grade, 1), S.P.stars, track);
  if (!plan.length) return;
  const queue = plan.flatMap(ph => shuffle(ensureProblems(ph)).slice(0, PLACEMENT_QUESTIONS));
  const label = TRACKS.find(t => t.id === track)?.label ?? track;
  openPreStartModal({
    title: "🎯 Teste de nivelamento",
    subtitle: `${label} • ${grade}º ano — ${plan.length} tópicos, ${PLACEMENT_QUESTIONS} questões cada. Não vale XP nem estrelas; os pais decidem depois.`,
    qCount: queue.length,
    lives: 0,
    tier: 1,
    onCancel: () => { renderMap(grade); show("screen-map"); },
    onConfirm: () => {
      beginLesson({
        phase: null, practiceTopicId: `__placement:${grade}:${track}`,
        queue, qi: 0, hearts: -1, mistakes: 0, attempts: 0, firstTryCorrect: 0,
        qStart: performance.now(), times: [], pendingRequeue: null,
        placement: { plan: plan.map(p => p.id), results: {} },
      });
      heartsHud(-1);
      startTimerHud();
    },
  });
}

export function getAllPhasesPool(): Phase[] {
  const subjects: SubjectId[] = SUBJECTS.map(s => s.id);
  const all: Phase[] = [];
  for (const s of subjects) {
    for (const t of [1, 2, 3]) {
      all.push(...buildPhases(s, t));
    }
  }
  return all;
}


export function getProblemsForTopic(topicId: string): { problems: Problem[]; subjectId: SubjectId | null; tier: number } {
  const subjects: SubjectId[] = SUBJECTS.map(s => s.id);
  for (const s of subjects) {
    for (const t of [1, 2, 3]) {
      const found = buildPhases(s, t).filter(p =>
        p.topicId === topicId || p.id === topicId ||
        p.topicId.toLowerCase() === topicId.toLowerCase() ||
        topicName(p.topicId).toLowerCase() === topicId.toLowerCase()
      );
      if (found.length) {
        // Reforço não deve entregar questões mais difíceis do que o nível já
        // desbloqueado naquele ano (o rótulo dizia "Nível 1" mas vinha Nível 3).
        const unlocked = found.filter(p => p.tier === getGradeTier(s, p.grade));
        const use = unlocked.length ? unlocked : found;
        return { problems: use.flatMap(ensureProblems), subjectId: s, tier: use[0]?.tier ?? 1 };
      }
    }
  }
  return { problems: [], subjectId: null, tier: 1 };
}


export function startPractice(topicId: string) {
  const { problems, subjectId, tier } = getProblemsForTopic(topicId);
  let queue = problems.length ? shuffle(problems).slice(0, 10) : [];
  if (!queue.length) {
    const all = getAllPhasesPool();
    const fallback = all.slice(0, 6).flatMap(ensureProblems);
    queue = shuffle(fallback).slice(0, 10);
  }

  if (subjectId) {
    S.CURRENT_SUBJ = subjectId;
    S.PHASES = buildPhases(S.CURRENT_SUBJ);
  }

  openPreStartModal({
    title: topicName(topicId),
    subtitle: `Treino de Reforço (${SUBJECTS.find(s => s.id === (subjectId ?? S.CURRENT_SUBJ))?.label ?? "Estudos"})`,
    qCount: queue.length,
    lives: 0,
    tier,
    onConfirm: () => {
      beginLesson({
        phase: null, practiceTopicId: topicId,
        queue,
        qi: 0, hearts: -1, mistakes: 0, attempts: 0, firstTryCorrect: 0,
        qStart: performance.now(), times: [], pendingRequeue: null,
      });
      heartsHud(-1);
      startTimerHud();
    }
  });
}


export function startSmartPractice() {
  const allPhases = getAllPhasesPool();
  const interesting = new Set<string>([...weakTopicIds(), ...Object.keys(S.P.srs), ...Object.keys(S.P.mastery)]);
  let pool = allPhases.filter(p => interesting.has(p.topicId)).flatMap(ensureProblems);
  if (!pool.length) {
    pool = allPhases.slice(0, 6).flatMap(ensureProblems);
  }
  const queue = buildSmartQueue(pool);
  if (!queue.length) { renderHome(); show("screen-home"); return; }

  openPreStartModal({
    title: "🧠 Treino Inteligente",
    subtitle: "Revisão adaptativa focada em pontos de atenção",
    qCount: queue.length,
    lives: 0,
    tier: 1,
    onConfirm: () => {
      beginLesson({
        phase: null, practiceTopicId: "__smart",
        queue,
        qi: 0, hearts: -1, mistakes: 0, attempts: 0, firstTryCorrect: 0,
        qStart: performance.now(), times: [], pendingRequeue: null,
      });
      heartsHud(-1);
      startTimerHud();
    }
  });
}


export function getSubjectLang(subj: string): string {
  if (subj === "koku") return "ja-JP";
  if (subj === "engl") return "en-US";
  return "pt-BR";
}


export function renderQuestion() {
  if (!S.L) return;
  if (!S.L.queue.length) {
    cleanupAll();
    if (S.ACTIVE.admin) { renderParent(); show("screen-parent"); }
    else { renderHome(); show("screen-home"); }
    return;
  }
  if (S.L.qi >= S.L.queue.length) return finishLesson(false);
  const q = S.L.queue[S.L.qi];
  const total = S.L.plannedTotal || (S.L.phase ? S.L.phase.qpp || S.L.phase.problems.length : S.L.queue.length);
  $("lesson-progress").style.width = `${(S.L.qi / total) * 100}%`;
  $("lesson-count").textContent = `${S.L.qi + 1}/${total}`;
  
  const curTier = q.tier ?? S.L.phase?.tier ?? 1;
  const tierPill = curTier === 3 
    ? `<span class="q-tier-pill tier-3">👑 Nível 3: Mestre (2x XP)</span>`
    : curTier === 2 
    ? `<span class="q-tier-pill tier-2">🔥 Nível 2: Desafio (+50% XP)</span>`
    : `<span class="q-tier-pill tier-1">⭐ Nível 1: Fundamentos</span>`;
  // Procedência visível: o pai consegue ver, questão a questão, o que saiu da
  // IA local e o que veio do banco determinístico.
  const srcPill = q.source === "ia"
    ? `<span class="q-src-pill src-ia">🧠 IA local (phi4-mini)</span>`
    : q.source === "banco"
    ? `<span class="q-src-pill src-banco">📘 Banco local</span>`
    : "";
  $("q-topic").innerHTML = `<span>${topicName(q.topicId)}</span> ${isTrail(S.CURRENT_SUBJ) ? "" : tierPill}${srcPill}`;
  $("q-prompt").innerHTML = q.prompt;
  $("q-visual").innerHTML = q.visual ?? "";
  $("q-feedback").hidden = true;
  const box = $("q-choices");
  box.innerHTML = "";

  const lang = q.speakAnswerLang ?? getSubjectLang(S.CURRENT_SUBJ);
  // Os enunciados do Kokugo são escritos em português (o japonês fica no visual e na resposta).
  const promptLang = q.speakPromptLang ?? (S.CURRENT_SUBJ === "koku" ? "pt-BR" : lang);
  const cleanPrompt = (q.speakPrompt ?? q.prompt).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  
  const listenBtn = $("btn-listen-again") as HTMLButtonElement;
  listenBtn.hidden = false;
  listenBtn.onclick = () => speak(cleanPrompt, promptLang);
  // Lê o enunciado automaticamente nas 4 matérias (antes só inglês/kokugo liam sozinhos).
  speak(cleanPrompt, promptLang);

  setupMicPractice(q);

  for (const c of shuffle(q.choices)) {
    const b = document.createElement("button");
    b.className = "choice";
    b.textContent = c;
    b.onclick = () => {
      // q.speakAnswer carrega o glifo japonês real; sem isso o app falava o
      // rótulo do botão (às vezes em português) com voz japonesa.
      // Sem esses campos, fala a própria alternativa clicada no idioma da matéria
      // (mesma paridade aplicada ao enunciado).
      const spoken = q.speakAnswer
        ? speak(q.speakAnswer, q.speakAnswerLang ?? "ja-JP")
        : speak(c, q.speakAnswerLang ?? getSubjectLang(S.CURRENT_SUBJ));
      answer(c, b, spoken);
    };
    box.appendChild(b);
  }
  S.L.qStart = performance.now();
  startTimerHud(); // cronômetro do HUD marca o tempo da questão atual
}


export function answer(choice: string, btn: HTMLButtonElement, spoken: Promise<void> = Promise.resolve()) {
  if (!S.L) return;
  const q = S.L.queue[S.L.qi];
  const expected = q.answerText ?? String(q.answer);
  const ok = choice === expected;
  const dt = (performance.now() - S.L.qStart) / 1000;
  S.L.attempts++;
  S.L.times.push(dt); // conta o tempo de erros também, não só acertos (tempo total real)
  const isPlacement = S.L.practiceTopicId?.startsWith("__placement:") === true;
  if (isPlacement && S.L.placement) {
    // teste de nivelamento: só conta acertos por fase (não mexe em revisão, XP nem fila de erros)
    const pid = q.id.slice(0, q.id.lastIndexOf(":"));
    const r = (S.L.placement.results[pid] ??= { a: 0, c: 0 });
    r.a++; if (ok) r.c++;
  } else recordAnswer(q.topicId, ok, dt, q.id, choice);
  if (S.L.profLevel !== undefined) {
    // O log é registrado ANTES da adaptação: guarda o nível em que a questão
    // foi realmente respondida, não o nível já corrigido.
    S.L.profAnswers?.push({
      prompt: q.prompt.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
      ok, seconds: dt,
      level: S.L.profLevel, source: q.source === "ia" ? "ia" : "banco",
    });
    adaptProfessorLevel(ok, dt);
  }

  if (ok) {
    beep(880, 0.12, "sine", 0.18);
    fxCorrect(btn);
  } else {
    wrongBuzz();
    fxWrong(btn);
  }

  const fb = $("q-feedback");
  for (const b of document.querySelectorAll(".choice")) {
    const bb = b as HTMLButtonElement;
    bb.disabled = true;
    if (bb.textContent === expected && !isPlacement) bb.classList.add("correct"); // sempre revela a certa (menos no teste)
  }
  if (!isPlacement) btn.classList.add(ok ? "correct" : "wrong");
  else btn.classList.add("correct"); // só marca que respondeu; não revela se acertou

  if (ok) {
    if (!S.L.failedOnce.has(q.id)) S.L.firstTryCorrect++;
    clearMistake(q.id); // saiu da fila de revisão persistente, se estava nela
    fb.textContent = isPlacement ? "Anotado!" : pickPraise();
    fb.className = "ok";
    fb.hidden = false;
    save(); // grava a cada resposta: abandonar a lição não perde mais o progresso
    // espera a fala da resposta terminar (no máximo 10 s) para a próxima pergunta não cortá-la
    const minWait = new Promise<void>((r) => setTimeout(r, 850));
    const maxWait = new Promise<void>((r) => setTimeout(r, 10_000));
    Promise.all([minWait, Promise.race([spoken, maxWait])]).then(() => { if (!S.L) return; /* saiu da lição antes do aviso de acerto terminar */ S.L.qi++; S.L.pendingRequeue = null; renderQuestion(); });
  } else {
    S.L.mistakes++;
    S.L.failedOnce.add(q.id);
    if (isPlacement) {
      fb.textContent = "Anotado!";
      fb.className = "ok";
      fb.hidden = false;
      setTimeout(() => { if (!S.L) return; S.L.qi++; renderQuestion(); }, 700);
      return;
    }
    pushMistake(q); // agenda para a próxima sessão de Treino Inteligente
    fb.textContent = `A resposta certa era "${expected}". Veja como fazer:`;
    fb.className = "no";
    fb.hidden = false;
    if (S.L.hearts > 0) {
      S.L.hearts--;
      heartsHud(S.L.hearts, S.L.heartsMax);
    }
    save();
    // Avaliação do Professor Virtual tem tamanho fixo: o erro é registrado (e vai
    // para o Treino Inteligente via pushMistake), mas NÃO volta para o fim da
    // fila — senão uma sessão de 20 questões virava 40+ e o relatório perdia o
    // sentido. Nas fases normais o "tenta de novo no final" continua valendo.
    const isAssessment = S.L.practiceTopicId?.startsWith("__professor:") === true;
    S.L.pendingRequeue = isAssessment ? null : q;
    openExplain(q, () => {
      if (S.L && S.L.hearts === 0 && S.L.phase) return finishLesson(true);
      if (!S.L) return;
      if (!isAssessment) S.L.queue.push(q); // tenta de novo no final
      S.L.qi++;
      S.L.pendingRequeue = null;
      renderQuestion();
    });
  }
}

export const PRAISE = ["Muito bem!", "Correto!", "Isso!", "Perfeito!", "Ótimo!"];

export const pickPraise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];


export function finishLesson(failed: boolean) {
  stopTimerHud();
  stopGamma();
  stopProfessorRefill();
  if (!S.L) return;
  const totalTime = Math.max(1, (Date.now() - S.L.startWall) / 1000); // relógio de parede: inclui erros e explicação
  const targetTime = S.challengeTargetSec;
  const challengeWon = !failed && targetTime > 0 && totalTime <= targetTime;
  const challengeLost = !failed && targetTime > 0 && totalTime > targetTime;

  let challengeHtml = "";
  if (challengeWon) {
    fxKurakka();
    kurakkaSound();
    challengeHtml = `
      <div class="challenge-banner success">
        <div class="challenge-banner-badge">🎉 ESTOURO DE FESTA! 💥</div>
        <div class="challenge-banner-title">🏆 VOCÊ VENCEU O DESAFIO DO RELÓGIO!</div>
        <div class="challenge-banner-desc">
          Você completou a fase em <b>${fmtT(totalTime)}</b>, batendo sua meta de <b>${fmtT(targetTime)}</b>!<br>
          <i>Super rápido, focado e preciso! Parabéns! ⚡</i>
        </div>
      </div>
    `;
  } else if (challengeLost) {
    beep(180, 0.4, "sawtooth", 0.15);
    challengeHtml = `
      <div class="challenge-banner failed">
        <div class="challenge-banner-badge">⏰ TEMPO ESGOTADO 💥</div>
        <div class="challenge-banner-title">🐢 NÃO DEU TEMPO DESTA VEZ!</div>
        <div class="challenge-banner-desc">
          Você terminou em <b>${fmtT(totalTime)}</b>, mas sua meta era <b>${fmtT(targetTime)}</b>.<br>
          <span>Não desanime! Respire fundo e tente de novo para superar o relógio! 🚀</span>
        </div>
      </div>
    `;
  }

  const uniq = S.L.plannedTotal || (S.L.phase ? S.L.phase.qpp || S.L.phase.problems.length : 1);
  const acc = uniq ? Math.round((S.L.firstTryCorrect / uniq) * 100) : 0;

  let stars = 0;
  if (!failed) stars = acc >= 95 ? 3 : acc >= 85 ? 2 : 1; // 3★ ≥ 95% de acerto de 1ª, 2★ ≥ 85%, 1★ terminou

  // tempo de estudo e erros de hoje (campeonato + meta)
  S.P.day.errorsToday += S.L.mistakes;
  addStudySeconds((Date.now() - S.L.startWall) / 1000);
  S.LAST_STUDY_END = Date.now();

  const previousStars = S.L.phase ? (S.P.stars[S.L.phase.id] ?? 0) : 0;
  const tierMult = isTrail(S.CURRENT_SUBJ) ? 1 : S.L.phase?.tier === 3 ? 2 : S.L.phase?.tier === 2 ? 1.5 : 1;
  const baseGain = S.L.firstTryCorrect * 10 + (failed ? 0 : 20 * stars);
  let wantedXp = 0, grantedXp = 0;
  const isPlacement = S.L.practiceTopicId?.startsWith("__placement:") === true;

  if (S.L.phase) {
    const id = S.L.phase.id;
    S.P.stars[id] = Math.max(previousStars, stars);
    if (!failed) S.P.bestTime[id] = Math.min(S.P.bestTime[id] ?? Infinity, totalTime);
    if (previousStars < 3) {
      wantedXp = Math.round(baseGain * tierMult);
      grantedXp = addXp(wantedXp, previousStars > 0 ? "treino" : "fase", S.L.phase.topicId); // refazer fase conquistada = treino
    }
  } else if (!isPlacement) {
    wantedXp = Math.round(S.L.firstTryCorrect * 8 * tierMult);
    grantedXp = addXp(wantedXp, "treino", S.L.practiceTopicId ?? undefined);
  }

  const donePhase = S.L.phase;
  const practiceTopic = S.L.practiceTopicId;
  // --- MOTOR ADAPTATIVO: Checa promoção de série/nível de dificuldade ---
  let promoHtml = "";
  if (!failed && S.L.phase && stars >= 2 && !isTrail(S.CURRENT_SUBJ)) {
    const g = S.L.phase.grade;
    const currentTier = S.L.phase.tier;
    const gradePhases = gradePhasesFor(S.CURRENT_SUBJ, g, currentTier);
    const allMastered = gradePhases.every(p => (S.P.stars[p.id] ?? 0) >= 2);
    
    if (allMastered && currentTier < 3 && getGradeTier(S.CURRENT_SUBJ, g) === currentTier) {
      const nextTier = currentTier + 1;
      setGradeTier(S.CURRENT_SUBJ, g, nextTier);
      const tierName = nextTier === 3 
        ? "Nível 3: MESTRE (Olimpíadas / Avançado) 👑" 
        : "Nível 2: DESAFIO (Questões Mais Difíceis) 🔥";
      promoHtml = `
        <div class="promo-banner">
          🚀 <b>PARABÉNS! VOCÊ EVOLUIU!</b><br>
          Você dominou todas as fases do <b>${g}º ano</b> com excelência!<br>
          <b>${tierName}</b> foi desbloqueado com questões mais difíceis e bônus de XP!
        </div>`;
      fanfare();
    }
  }

  // Fim de sessão do Professor Virtual: o aluno não sai só com estrelas, sai
  // com uma AVALIAÇÃO — o que domina, onde falhou e o que fazer a seguir.
  let assessmentHtml = "";
  if (!failed && practiceTopic && practiceTopic.startsWith("__professor:")) {
    const [, gradeStr, topicStr] = practiceTopic.split(":");
    const grade = Number(gradeStr), topicIndex = Number(topicStr);
    const st = getProfState(grade, topicIndex);
    const startLevel = S.L.profSessionStartLevel ?? st.level;
    const level = S.L.profLevel ?? startLevel;
    const age = S.L.profAge ?? ageOf(S.ACTIVE);
    const topic = S.L.profTopic ?? CURRICULUM[grade].topics[topicIndex];
    const assessment = buildAssessment({
      answers: S.L.profAnswers ?? [], age, grade, topic,
      levelStart: startLevel, levelEnd: level,
      ageCap: maxLevelForAge(age, grade), earnedCap: st.earnedCap,
    });
    // Capacidade comprovada levanta o teto: a idade é o ponto de partida, não
    // uma prisão. O teto conquistado fica gravado no perfil.
    const earned = earnedCapAfterSession({
      earnedCap: st.earnedCap, level,
      accuracyPct: assessment.accuracyPct,
      avgTimeSec: assessment.avgTimeSec, targetSec: assessment.targetSec,
    });
    // O teto de +0,75 da sessão vale também para o nível gravado: o Professor
    // sobe "um pouco", nunca joga a criança direto no nível mestre.
    const sessionCap = Math.min(
      Math.max(S.L.profCap ?? effectiveCap({ age, grade, earnedCap: st.earnedCap }), earned.earnedCap),
      startLevel + 0.75,
    );
    const result = computeNextLevel({
      level, accuracyPct: assessment.accuracyPct, avgTimeSec: assessment.avgTimeSec,
      targetSec: assessment.targetSec, ageCap: sessionCap,
    });
    setProfState(grade, topicIndex, {
      level: result.level,
      streak: assessment.accuracyPct >= 85 ? st.streak + 1 : 0,
      earnedCap: earned.earnedCap,
    });
    pushProfessorSession(grade, topicIndex, level, assessment.accuracyPct, assessment.avgTimeSec);
    pushProfessorAssessment({
      ts: Date.now(), grade, topicIndex, topic,
      accuracyPct: assessment.accuracyPct, avgTimeSec: assessment.avgTimeSec,
      targetSec: assessment.targetSec, verdict: assessment.verdict,
      levelStart: assessment.levelStart, levelEnd: result.level,
      aiCount: assessment.aiCount, bankCount: assessment.bankCount,
    });
    assessmentHtml = renderAssessmentCard(assessment, {
      grade, topic, levelSaved: result.level,
      unlocked: earned.unlocked, earnedCap: earned.earnedCap,
    });
    const beforeTier = tierOf(startLevel), afterTier = tierOf(result.level);
    if (afterTier > beforeTier) promoHtml = `<div class="promo-banner">🎓 O Professor Virtual avaliou seu desempenho: você evoluiu para o nível ${afterTier === 3 ? "Mestre 👑" : "Desafio 🔥"}!</div>`;
    else if (afterTier < beforeTier) promoHtml = `<div class="promo-banner" style="background:#fff3bf">📚 Vamos reforçar um pouco: o Professor ajustou a dificuldade para você praticar mais.</div>`;
  }

  let placementHtml = "";
  if (isPlacement && S.L.placement) {
    const [, gStr, trk] = S.L.practiceTopicId!.split(":");
    const all = gradePhasesFor(S.CURRENT_SUBJ, Number(gStr), 1);
    const plan = S.L.placement.plan.map(id => all.find(p => p.id === id)).filter((p): p is Phase => !!p);
    const passed = placementPassed(plan, S.L.placement.results);
    if (passed.length) S.P.placement = { ts: Date.now(), grade: Number(gStr), track: trk, passed, tested: plan.length };
    placementHtml = passed.length
      ? `<div class="promo-banner">🎯 Você foi bem em <b>${passed.length}</b> de ${plan.length} tópicos:<br>${passed.map(id => escapeHtml(topicName(id))).join("<br>")}<br><br>Os pais vão ver a sugestão no Painel Pai&amp;Mãe e decidir se você pula essas fases.</div>`
      : `<div class="promo-banner" style="background:#fff3bf">🎯 Nenhum tópico para pular agora. Comece pela primeira fase da trilha — é o melhor caminho!</div>`;
  }

  save();
  flushCloud(); // fim de fase: o resultado vai para o banco já, sem esperar
  if (!failed && stars >= 2 && !promoHtml && !challengeWon && !isPlacement) fanfare();

  $("res-stars").innerHTML =
    failed || isPlacement ? "" : [1, 2, 3].map(i => `<span class="${i <= stars ? "star-on" : "star-off"}">★</span>`).join("");
  $("res-title").textContent = isPlacement
    ? "🎯 Nivelamento concluído"
    : failed
    ? "Acabaram as vidas! Tente de novo"
    : challengeWon
    ? "🎉 Desafio Concluído com Sucesso!"
    : acc === 100
    ? "🌟 Fase perfeita!"
    : challengeLost
    ? "⏰ Tempo Esgotado!"
    : "Fase concluída!";
  const avg = S.L.times.length ? totalTime / S.L.times.length : 0;
  const goalNote = !S.ACTIVE.admin && S.P.day.goalMet ? `<div class="stat-line good"><span>Meta do dia</span><b>✔ Batida! YouTube liberado</b></div>` : "";
  const capNote = grantedXp < wantedXp && !S.ACTIVE.admin
    ? `<div class="stat-line"><span>XP de treino</span><b>Reduzido: repetição do tópico ou limite diário (${TRAINING_XP_CAP} XP)</b></div>` : "";
  const focusNote = S.FOCUS_DISTRACTIONS_COUNT > 0 
    ? `<div class="stat-line"><span>Distrações na lição</span><b>${S.FOCUS_DISTRACTIONS_COUNT} aviso(s)</b></div>`
    : "";
  const challengeStat = targetTime > 0 ? `
    <div class="stat-line ${challengeWon ? "good" : "bad"}">
      <span>Meta do Desafio</span>
      <b>${fmtT(targetTime)} (${challengeWon ? "✔ Batida!" : "❌ Ultrapassou"})</b>
    </div>` : "";

  $("res-stats").innerHTML = `
    ${promoHtml}
    ${placementHtml}
    ${assessmentHtml}
    ${challengeHtml}
    <div class="stat-line"><span>Acertos de primeira</span><b>${S.L.firstTryCorrect}/${uniq} (${acc}%)</b></div>
    <div class="stat-line"><span>Erros</span><b>${S.L.mistakes}</b></div>
    <div class="stat-line"><span>Tempo total</span><b>${fmtT(totalTime)}</b></div>
    ${challengeStat}
    <div class="stat-line"><span>Tempo médio por questão</span><b>${fmtT(avg)}</b></div>
    <div class="stat-line"><span>Vidas restantes</span><b>${Math.max(0, S.L.hearts)}</b></div>${focusNote}${capNote}${goalNote}`;

  const navigateNext = (targetAction: () => void) => {
    if (shouldTakeBreak()) {
      openBreakScreen(targetAction);
    } else {
      targetAction();
    }
  };

  $("btn-next-phase").hidden = failed || !donePhase;
  $("btn-retry").onclick = () => {
    navigateNext(() => {
      if (donePhase) startPhase(donePhase);
      else if (practiceTopic === "__smart") startSmartPractice();
      else if (practiceTopic && practiceTopic.startsWith("__placement:")) { const [, g, t] = practiceTopic.split(":"); startPlacement(Number(g), t as Track); }
      else if (practiceTopic && practiceTopic.startsWith("__professor:")) {
        const [, g, t] = practiceTopic.split(":");
        startProfessorBatch(Number(g), Number(t));
      } else if (practiceTopic) startPractice(practiceTopic);
    });
  };
  $("btn-to-map").onclick = () => {
    navigateNext(() => {
      if (donePhase) { renderMap(donePhase.grade, donePhase.tier); show("screen-map"); }
      else if (practiceTopic && practiceTopic.startsWith("__placement:")) { renderMap(Number(practiceTopic.split(":")[1])); show("screen-map"); }
      else if (practiceTopic && practiceTopic.startsWith("__professor:")) {
        renderProfessorTopics(Number(practiceTopic.split(":")[1]));
        show("screen-professor-topics");
      } else { renderHome(); show("screen-home"); }
    });
  };
  $("btn-next-phase").onclick = () => {
    if (!donePhase) return;
    navigateNext(() => {
      const currentGradePhases = gradePhasesFor(S.CURRENT_SUBJ, donePhase.grade, donePhase.tier);
      const nxt = currentGradePhases.find(p => p.index === donePhase.index + 1 && p.track === donePhase.track);
      if (nxt) startPhase(nxt); else { renderMap(donePhase.grade, donePhase.tier); show("screen-map"); }
    });
  };
  hud();
  stopFocusCam();
  S.L = null;
  show("screen-results");
}


export function openExplain(q: Problem, onClose?: () => void) {
  S.exSteps = q.steps;
  S.exIdx = 0;
  S.exOnClose = onClose ?? null;
  $("overlay").hidden = false;
  renderExplainStep();
}

export function renderExplainStep() {
  const st = S.exSteps[S.exIdx];
  $("explain-step-html").innerHTML = st.html ? `<div class="explain-step">${st.html}</div>` : "";
  $("explain-text").textContent = st.text;
  $("explain-pos").textContent = `${S.exIdx + 1}/${S.exSteps.length}`;
  ($("explain-prev") as HTMLButtonElement).disabled = S.exIdx === 0;
  $("explain-next").textContent = S.exIdx === S.exSteps.length - 1 ? "Entendi!" : "Próximo passo";

  // As explicações são escritas em português: a voz é pt-BR, salvo passo marcado com outro idioma.
  const lang = st.lang ?? "pt-BR";
  const explainSpeakBtn = $("btn-explain-speak") as HTMLButtonElement;
  if (explainSpeakBtn) {
    explainSpeakBtn.onclick = () => speak(st.text, lang);
  }
  // Fala automaticamente a explicação para crianças pequenas
  speak(st.text, lang);
}

$("explain-prev").onclick = () => { if (S.exIdx > 0) { S.exIdx--; renderExplainStep(); } };

$("explain-next").onclick = () => {
  if (S.exIdx < S.exSteps.length - 1) { S.exIdx++; renderExplainStep(); return; }
  $("overlay").hidden = true;
  const cb = S.exOnClose; S.exOnClose = null;
  cb?.();
};

$("btn-howto").onclick = () => { if (S.L) openExplain(S.L.queue[S.L.qi]); };
