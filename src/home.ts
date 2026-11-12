// home.ts — gerado a partir de app.ts (divisão por área); veja README.
import type { SubjectId } from "./gen";
import { TRACKS, placementPlan, suggestNext, tracksIn, type Track } from "./tracks";
import { SUBJECTS, buildPhases, gradePhasesFor, isTrail, topicName } from "./gen";
import { BACKEND_ENABLED } from "./backend";
import { Phase } from "./core";
import { S } from "./state";
import { ageOf } from "./profiles";
import { $, cleanupAll, fillProfileSelect, fmtT, hud, show } from "./ui";
import { SUBJ_KEY, XP_PER_HOUR, phoneMinutes, totalQuestions } from "./rules";
import { renderHomeVideoChoice, youtubeBtnLabel } from "./youtube";
import { getGradeTier } from "./storage";
import { aulaKicker, openAula } from "./aula";
import { startPhase, startPlacement } from "./lesson";
import { escapeHtml } from "./professor";
import * as cloud from "./cloud";
import { joinFamily } from "./sync";


/* ---------------- HOME ---------------- */
export const GRADE_COLORS: Record<number, string> = { 1: "#51cf66", 2: "#22b8cf", 3: "#fab005", 4: "#ff922b", 5: "#e64980", 6: "#845ef7" };

export function suggestedSessionMin(): number {
  return Math.min(25, Math.max(10, Math.round(ageOf(S.ACTIVE) * 2.5)));
}

export function renderSubjectTabs() {
  const box = $("subject-tabs");
  box.innerHTML = "";
  for (const s of SUBJECTS) {
    const b = document.createElement("button");
    b.className = "subj-tab" + (s.id === S.CURRENT_SUBJ ? " on" : "");
    b.textContent = `${s.icon} ${s.label}（${s.jp}）`;
    b.onclick = () => {
      if (S.CURRENT_SUBJ === s.id) return;
      S.CURRENT_SUBJ = s.id;
      localStorage.setItem(SUBJ_KEY, s.id);
      S.PHASES = buildPhases(s.id);
      cleanupAll();
      renderHome();
    };
    box.appendChild(b);
  }
}


export function renderHome() {
  renderHomeVideoChoice();
  hud();
  fillProfileSelect();
  renderSubjectTabs();
  $("btn-anzan").hidden = S.CURRENT_SUBJ !== "math";
  $("btn-tabuada").hidden = S.CURRENT_SUBJ !== "math";
  $("btn-converse").hidden = S.CURRENT_SUBJ !== "engl" || !BACKEND_ENABLED;
  const grid = $("grade-grid");
  grid.innerHTML = "";
  for (const g of [1, 2, 3, 4, 5, 6]) {
    const curTier = getGradeTier(S.CURRENT_SUBJ, g);
    const trail = isTrail(S.CURRENT_SUBJ);
    const tierPhases = gradePhasesFor(S.CURRENT_SUBJ, g, curTier);
    const total = tierPhases.length;
    const done = tierPhases.filter(p => (S.P.stars[p.id] ?? 0) > 0).length;
    const tierLabel = curTier === 3 ? "👑 Nível 3" : curTier === 2 ? "🔥 Nível 2" : "⭐ Nível 1";
    const pct = total ? Math.round((done / total) * 100) : 0;
    const card = document.createElement("div");
    card.className = "grade-card";
    card.style.setProperty("--g", GRADE_COLORS[g]);
    card.innerHTML = `
      <div class="gc-top">
        <div class="gc-badge">${g}</div>
        <div>
          <h3>${S.CURRENT_SUBJ === "pavn" ? `Módulo ${g}` : `${g}º ano`}</h3>
          <div class="jp">${S.CURRENT_SUBJ === "pavn" ? ({ 1: "Termos da Oração", 2: "SE e Vozes Verbais", 3: "Orações Subordinadas", 4: "Concordância e Conjunções", 5: "Regência, Crase e Pontuação", 6: "Ortografia, Figuras e Texto" } as Record<number, string>)[g] ?? "" : `${g}ねんせい`}</div>
        </div>
        ${trail ? "" : `<span class="tier-pill tier-${curTier}">${tierLabel}</span>`}
      </div>
      <div class="gc-progress-row">
        <div class="gc-bar-track"><div class="gc-bar-fill" style="width:${pct}%"></div></div>
        <span class="meta">${done}/${total}</span>
      </div>`;
    card.onclick = () => { renderMap(g, curTier, "auto"); show("screen-map"); };
    grid.appendChild(card);
  }
  $("btn-youtube").textContent = youtubeBtnLabel();
  $("btn-youtube").classList.toggle("ready", S.P.day.goalMet && S.P.day.ytLeft > 0);
  $("session-hint").textContent = S.ACTIVE.admin ? "" :
    `Sessão ideal para ${ageOf(S.ACTIVE)} anos: ~${suggestedSessionMin()} min com pausa de 5 (regra: 2–5 min de foco por ano de idade).`;
  $("home-prize-note").textContent = S.ACTIVE.admin ? "Você está no perfil Pai&Mãe (administração)."
    : `Prêmio: ${XP_PER_HOUR} XP = 1 hora de celular. Você tem ${phoneMinutes()} min e faltam ${XP_PER_HOUR - (S.P.xp % XP_PER_HOUR)} XP para a próxima hora.`;
  renderContinue();
  renderCloudJoin();
  $("bank-info").textContent = `${totalQuestions(S.PHASES)} exercícios disponíveis com explicação passo a passo.`;
}

/* ---------------- MAPA DE FASES ---------------- */
export function unlocked(phase: Phase, allGradePhases: Phase[]): boolean {
  // Fase já conquistada nunca tranca, e o "desbloquear tudo" do Pai&Mãe abre todas.
  if (phase.index === 1 || S.P.unlockAll || (S.P.stars[phase.id] ?? 0) > 0) return true;
  const prev = allGradePhases.find(p => p.index === phase.index - 1 && p.track === phase.track);
  return !!prev && (S.P.stars[prev.id] ?? 0) > 0;
}

export function renderMap(grade: number, chosenTier?: number, track?: Track | "auto") {
  const maxTier = getGradeTier(S.CURRENT_SUBJ, grade);
  S.CURRENT_MAP_TIER = chosenTier ? Math.min(maxTier, chosenTier) : maxTier;
  const tierName = S.CURRENT_MAP_TIER === 3 ? "Nível 3: Mestre 👑" : S.CURRENT_MAP_TIER === 2 ? "Nível 2: Desafio 🔥" : "Nível 1: Fundamentos ⭐";
  const pavnSub = ({ 1: "Termos da Oração", 2: "SE e Vozes Verbais", 3: "Orações Subordinadas", 4: "Concordância e Conjunções", 5: "Regência, Crase e Pontuação", 6: "Ortografia, Figuras e Texto" } as Record<number, string>)[grade];
  const trail = isTrail(S.CURRENT_SUBJ);
  const tierText = trail ? "" : ` — ${tierName}`;
  $("map-title").innerHTML = S.CURRENT_SUBJ === "pavn" ? `Módulo ${grade} (${pavnSub})${tierText}` : `${grade}º ano（${grade}ねん）${tierText}`;
  
  // Renderiza o seletor de nível
  const tierBox = $("map-tier-selector");
  if (tierBox) {
    tierBox.innerHTML = "";
    for (const t of trail ? [] : [1, 2, 3]) {
      const isUnlocked = t <= maxTier;
      const btn = document.createElement("button");
      btn.className = "tier-btn" + (t === S.CURRENT_MAP_TIER ? " on" : "") + (isUnlocked ? "" : " locked");
      btn.disabled = !isUnlocked;
      btn.textContent = `${t === 3 ? "👑 Nível 3: Mestre" : t === 2 ? "🔥 Nível 2: Desafio" : "⭐ Nível 1: Fundamentos"}${isUnlocked ? "" : " 🔒"}`;
      btn.onclick = () => renderMap(grade, t);
      tierBox.appendChild(btn);
    }
  }

  const allPhases = gradePhasesFor(S.CURRENT_SUBJ, grade, S.CURRENT_MAP_TIER);
  // Matemática: três trilhas independentes (Números / Contas / Tabuada); as outras matérias são uma trilha só.
  const tracks = trail ? [] : tracksIn(allPhases);
  if (!trail) {
    if (track === "auto") S.CURRENT_TRACK = suggestNext(allPhases, S.P.stars)?.track ?? tracks[0];
    else if (track) S.CURRENT_TRACK = track;
    else if (!tracks.includes(S.CURRENT_TRACK as Track)) S.CURRENT_TRACK = suggestNext(allPhases, S.P.stars)?.track ?? tracks[0];
  }
  const gradePhases = trail ? allPhases : allPhases.filter(p => p.track === S.CURRENT_TRACK);
  renderTrackTabs(grade, allPhases, tracks, gradePhases);
  const list = $("phase-list");
  list.innerHTML = "";
  let lastTopic: string | null = null;
  let lastPart = 0;
  let phaseIdx = 0;
  for (const ph of gradePhases) {
    if (trail && ph.tier !== lastPart) {
      lastPart = ph.tier;
      const part = document.createElement("div");
      part.className = "stage-head";
      part.innerHTML = `<span>📚 Parte ${ph.tier}</span>`;
      list.appendChild(part);
    }
    const open = unlocked(ph, gradePhases);
    if (ph.topicId !== lastTopic) {
      lastTopic = ph.topicId;
      const head = document.createElement("div");
      head.className = "stage-head";
      head.innerHTML = `<span>${topicName(ph.topicId)}</span>`;
      const seen = !!S.P.aulas?.[ph.topicId];
      const aulaBtn = document.createElement("button");
      aulaBtn.className = "aula-chip" + (seen ? " seen" : "");
      aulaBtn.textContent = seen ? "📖 Rever aula" : "📖 Aula";
      // Aula de fase trancada pode ser vista, mas não abre os exercícios.
      aulaBtn.onclick = () => openAula(ph.topicId, aulaKicker(grade), {
        onStart: open ? () => startPhase(ph) : undefined,
        onExit: () => { renderMap(grade, S.CURRENT_MAP_TIER); show("screen-map"); },
      });
      head.appendChild(aulaBtn);
      list.appendChild(head);
    }
    const stars = S.P.stars[ph.id] ?? 0;
    const row = document.createElement("button");
    row.className = "phase-row" + (stars ? " done" : "") + (open ? "" : " locked");
    row.disabled = !open;
    row.style.setProperty("--pi", String(phaseIdx++));
    row.innerHTML = `
      <span class="phase-num">${ph.index}</span>
      <span class="phase-info">
        <span class="name">✏️ Exercícios</span><br>
        <span class="sub">${ph.qpp} questões${S.P.bestTime[ph.id] ? ` • recorde ${fmtT(S.P.bestTime[ph.id])}` : ""}${!trail && ph.tier > 1 ? ` • ${ph.tier === 3 ? "2x XP" : "+50% XP"}` : ""}</span>
      </span>
      <span class="phase-stars">${"★".repeat(stars)}<span style="color:#dee2e6">${"★".repeat(3 - stars)}</span></span>`;
    row.onclick = () => startPhase(ph);
    list.appendChild(row);
  }
}

/** Abas das trilhas, sugestão do dia e botão do teste de nivelamento (só na Matemática). */
function renderTrackTabs(grade: number, all: Phase[], tracks: Track[], shown: Phase[]) {
  const tabs = $("map-tracks"), box = $("map-suggest");
  tabs.innerHTML = "";
  box.hidden = true;
  if (!tracks.length) return;
  for (const t of tracks) {
    const own = all.filter(p => p.track === t);
    const done = own.filter(p => (S.P.stars[p.id] ?? 0) > 0).length;
    const meta = TRACKS.find(x => x.id === t)!;
    const b = document.createElement("button");
    b.className = "tier-btn" + (t === S.CURRENT_TRACK ? " on" : "");
    b.textContent = `${meta.icon} ${meta.label} ${done}/${own.length}`;
    b.onclick = () => renderMap(grade, S.CURRENT_MAP_TIER, t);
    tabs.appendChild(b);
  }
  box.hidden = false;
  box.innerHTML = "";
  const sug = suggestNext(all, S.P.stars);
  if (sug) {
    const row = document.createElement("div");
    row.className = "redeem-row";
    row.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between";
    const label = document.createElement("span");
    const meta = TRACKS.find(x => x.id === sug.track)!;
    label.innerHTML = `👉 <b>Sugestão:</b> ${escapeHtml(topicName(sug.topicId))} <span class="muted">(${meta.icon} ${meta.label})</span>`;
    const go = document.createElement("button");
    go.className = "big-btn";
    go.textContent = "Começar";
    go.onclick = () => startPhase(sug);
    row.append(label, go);
    box.appendChild(row);
  }
  if (placementPlan(all, S.P.stars, S.CURRENT_TRACK as Track).length >= 2) {
    const pl = document.createElement("button");
    pl.className = "ghost-btn";
    pl.style.marginTop = "8px";
    pl.textContent = `🎯 Teste de nivelamento (${TRACKS.find(x => x.id === S.CURRENT_TRACK)?.label})`;
    pl.onclick = () => startPlacement(grade, S.CURRENT_TRACK as Track);
    box.appendChild(pl);
  }
  if (S.P.placement?.passed.length && S.P.placement.grade === grade) {
    const n = document.createElement("p");
    n.className = "muted";
    n.textContent = "⏳ Há uma sugestão de nivelamento esperando os pais (Painel Pai&Mãe).";
    box.appendChild(n);
  }
  void shown;
}

/** "Continuar de onde parou": a última fase jogada (ou a seguinte, se ela já foi concluída com 2★). */
function renderContinue() {
  const box = $("home-continue");
  box.innerHTML = "";
  box.hidden = true;
  const pos = S.P.lastPos;
  if (!pos || S.ACTIVE.admin) return;
  const phases = gradePhasesFor(pos.subj as SubjectId, pos.grade, pos.tier);
  let target = phases.find(p => p.id === pos.phaseId);
  if (!target) return;
  if ((S.P.stars[target.id] ?? 0) >= 2) {
    const next = phases.find(p => p.index === target!.index + 1 && p.track === target!.track);
    if (next) target = next;
  }
  const subj = SUBJECTS.find(s => s.id === pos.subj);
  const go = target;
  box.hidden = false;
  const card = document.createElement("div");
  card.className = "reward-card";
  card.innerHTML = `<div class="reward-card-head"><span class="reward-icon">▶️</span><b>Continuar de onde parou</b></div>
    <div class="muted reward-note">${subj ? `${subj.icon} ${escapeHtml(subj.label)} • ` : ""}${go.grade}º ano • ${escapeHtml(topicName(go.topicId))}</div>`;
  const b = document.createElement("button");
  b.className = "big-btn reward-btn";
  b.textContent = "Continuar";
  b.onclick = () => {
    if (pos.subj !== S.CURRENT_SUBJ) {
      localStorage.setItem(SUBJ_KEY, pos.subj);
      S.CURRENT_SUBJ = pos.subj as SubjectId;
      S.PHASES = buildPhases(S.CURRENT_SUBJ);
    }
    if (go.track) S.CURRENT_TRACK = go.track;
    startPhase(go);
  };
  card.appendChild(b);
  box.appendChild(card);
}

/** Aparelho sem o código da família: o aluno pode digitar o código dado pelos pais e puxar o progresso. */
function renderCloudJoin() {
  const box = $("home-cloud");
  box.innerHTML = "";
  box.hidden = true;
  if (S.ACTIVE.admin || cloud.familyCode()) return;
  box.hidden = false;
  box.innerHTML = `<div class="reward-card"><div class="reward-card-head"><span class="reward-icon">☁️</span><b>Já estudou em outro aparelho?</b></div>
    <div class="muted reward-note">Digite o código da família (os pais encontram no Painel Pai&amp;Mãe → Sincronização) para continuar de onde parou.</div>
    <div class="yt-input-row"><input id="home-family-code" placeholder="Código da família (32 caracteres)" autocomplete="off"><button id="home-family-go" class="big-btn">Entrar</button></div>
    <p id="home-family-msg" class="muted" role="status"></p></div>`;
  $("home-family-go").onclick = async () => {
    const msg = $("home-family-msg");
    msg.textContent = "Conectando…";
    const err = await joinFamily(($("home-family-code") as HTMLInputElement).value);
    if (err) { msg.textContent = err; return; }
    fillProfileSelect();
    renderHome();
  };
}
