// home.ts — gerado a partir de app.ts (divisão por área); veja README.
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
import { startPhase } from "./lesson";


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
    card.onclick = () => { renderMap(g, curTier); show("screen-map"); };
    grid.appendChild(card);
  }
  $("btn-youtube").textContent = youtubeBtnLabel();
  $("btn-youtube").classList.toggle("ready", S.P.day.goalMet && S.P.day.ytLeft > 0);
  $("session-hint").textContent = S.ACTIVE.admin ? "" :
    `Sessão ideal para ${ageOf(S.ACTIVE)} anos: ~${suggestedSessionMin()} min com pausa de 5 (regra: 2–5 min de foco por ano de idade).`;
  $("home-prize-note").textContent = S.ACTIVE.admin ? "Você está no perfil Pai&Mãe (administração)."
    : `Prêmio: ${XP_PER_HOUR} XP = 1 hora de celular. Você tem ${phoneMinutes()} min e faltam ${XP_PER_HOUR - (S.P.xp % XP_PER_HOUR)} XP para a próxima hora.`;
  $("bank-info").textContent = `${totalQuestions(S.PHASES)} exercícios disponíveis com explicação passo a passo.`;
}

/* ---------------- MAPA DE FASES ---------------- */
export function unlocked(phase: Phase, allGradePhases: Phase[]): boolean {
  // Fase já conquistada nunca tranca, e o "desbloquear tudo" do Pai&Mãe abre todas.
  if (phase.index === 1 || S.P.unlockAll || (S.P.stars[phase.id] ?? 0) > 0) return true;
  const prev = allGradePhases.find(p => p.index === phase.index - 1);
  return !!prev && (S.P.stars[prev.id] ?? 0) > 0;
}

export function renderMap(grade: number, chosenTier?: number) {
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

  const gradePhases = gradePhasesFor(S.CURRENT_SUBJ, grade, S.CURRENT_MAP_TIER);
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
