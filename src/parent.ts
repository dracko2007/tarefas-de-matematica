// parent.ts — gerado a partir de app.ts (divisão por área); veja README.
import { topicName } from "./gen";
import { S } from "./state";
import { dateKeyOf, loadProgress, rolloverDay, saveKidProgress } from "./storage";
import { Progress } from "./types";
import { $, cleanupAll, hud, show } from "./ui";
import { escapeHtml } from "./professor";
import { renderHome } from "./home";
import { ALL_PHASES_TOTAL, DEFAULT_GOAL_XP, dailyGoalFor, isWeakMastery, phoneMinutes, resetProfile } from "./rules";
import { ageOf, forcePinSetup, switchProfile } from "./profiles";
import { renderDash } from "./dash";
import { cloudSyncAll, renderCloudPanel, saveActiveMeta } from "./sync";
import { extractYoutubeId, leaveFocusMode, stopYtTimer, ytAllowed } from "./youtube";


/* ---------------- CAMPEONATO SEMANAL E MENSAL ---------------- */
// Pontuação transparente: XP ganho no período − 2×erros + 2×minutos estudados.
export function weekKeys(): string[] {
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const keys: string[] = [];
  for (let i = 0; i < 7; i++) keys.push(dateKeyOf(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)));
  return keys;
}

export function monthKeys(): string[] {
  const now = new Date();
  const nDays = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const keys: string[] = [];
  for (let i = 1; i <= nDays; i++) keys.push(dateKeyOf(new Date(now.getFullYear(), now.getMonth(), i)));
  return keys;
}

export function sumRange(p: Progress, keys: string[]): { xp: number; e: number; m: number } {
  let xp = 0, e = 0, m = 0;
  for (const k of keys) {
    if (k === p.day.key) { xp += p.day.xpToday; e += p.day.errorsToday; m += p.day.minutesToday; continue; }
    xp += p.history[k] ?? 0;
    const st = p.historyStats[k];
    if (st) { e += st.e; m += st.m; }
  }
  return { xp, e, m };
}

export const contestScore = (r: { xp: number; e: number; m: number }) => Math.max(0, r.xp - 2 * r.e + 2 * r.m);

export function renderContest() {
  const keys = S.contestTab === "week" ? weekKeys() : monthKeys();
  $("contest-title").textContent = S.contestTab === "week" ? "🏆 Campeonato da semana (seg–dom)" : "🏆 Campeonato do mês";
  $("tab-week").classList.toggle("on", S.contestTab === "week");
  $("tab-month").classList.toggle("on", S.contestTab === "month");
  const box = $("contest-list");
  box.innerHTML = "";
  const kids = S.REG.profiles.filter(p => !p.admin).map(kid => ({ kid, r: sumRange(loadProgress(kid.id), keys) }));
  kids.sort((a, b) => contestScore(b.r) - contestScore(a.r));
  if (!kids.length) { box.innerHTML = '<p class="muted">Nenhum perfil de aluno criado ainda.</p>'; return; }
  const medals = ["🥇", "🥈", "🥉"];
  kids.forEach((row, idx) => {
    const s = contestScore(row.r);
    const div = document.createElement("div");
    div.className = "contest-row" + (idx === 0 ? " champ" : "");
    div.style.setProperty("--pc", row.kid.color);
    div.innerHTML = `
      <span class="medal">${medals[idx] ?? `${idx + 1}º`}</span>
      <b>${escapeHtml(row.kid.name)}</b>
      <span class="cstat">${row.r.xp} XP</span>
      <span class="cstat">${row.r.e} erros</span>
      <span class="cstat">${row.r.m} min</span>
      <b class="cscore">${s} pts</b>`;
    box.appendChild(div);
  });
  const leader = kids[0];
  $("contest-note").textContent = `Pontuação = XP ganho − 2×erros + 2×minutos. Líder: ${leader.kid.name}.`;
}

$("tab-week").onclick = () => { S.contestTab = "week"; renderContest(); };

$("tab-month").onclick = () => { S.contestTab = "month"; renderContest(); };

$("btn-contest-close").onclick = () => { cleanupAll(); renderHome(); show("screen-home"); };


/* ---------------- PAINEL PAI&MÃE ---------------- */
export function drawKidChart(canvas: HTMLCanvasElement, p: Progress) {
  const ctx2d = canvas.getContext("2d");
  if (!ctx2d) return;
  const days: string[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(dateKeyOf(d));
  }
  const vals = days.map(k => k === p.day.key ? p.day.xpToday : (p.history[k] ?? 0));
  const W = canvas.width = canvas.clientWidth || 320, H = canvas.height = 90;
  ctx2d.clearRect(0, 0, W, H);
  const max = Math.max(10, ...vals);
  const bw = W / days.length;
  ctx2d.fillStyle = getComputedStyle(canvas).getPropertyValue("--pc") || "#2f9e44";
  vals.forEach((v, i) => {
    const h = Math.round((v / max) * (H - 14));
    ctx2d.fillRect(i * bw + 1, H - h, bw - 2, h);
  });
}

export function weakRowsFor(kp: Progress): { tid: string; pct: number; avg: number | null }[] {
  return Object.entries(kp.mastery)
    .filter(([, m]) => isWeakMastery(m))
    .sort((x, y) => x[1].c / x[1].a - y[1].c / y[1].a)
    .slice(0, 3)
    .map(([tid, m]) => ({ tid, pct: Math.round((m.c / m.a) * 100), avg: avgSecFor(kp, tid) }));
}

export function avgSecFor(p: Progress, tid: string): number | null {
  const rows = p.log.filter(r => r.tid === tid);
  return rows.length >= 3 ? Math.round(rows.reduce((s, r) => s + r.dt, 0) / rows.length * 10) / 10 : null;
}


export function renderParent() {
  hud();
  const list = $("parent-list");
  list.innerHTML = "";
  const kids = S.REG.profiles.filter(p => !p.admin);
  if (!kids.length) { list.innerHTML = '<p class="muted">Nenhum perfil de aluno criado ainda.</p>'; return; }
  const days = last7Keys();
  for (const kid of kids) {
    const kp = loadProgress(kid.id);
    const totA = Object.values(kp.mastery).reduce((s, m) => s + m.a, 0);
    const totC = Object.values(kp.mastery).reduce((s, m) => s + m.c, 0);
    const acc = totA ? Math.round((totC / totA) * 100) : 0;
    const fases = Object.values(kp.stars).filter(s => s > 0).length;
    const status = '<span class="good">Liberado</span>';
    const maxEvo = Math.max(10, ...days.map(k => evoValue(kp, k)));
    const bars = days.map(k => {
      const v = evoValue(kp, k);
      const frozen = kp.history[k] === 0 && k <= kp.day.key;
      return `<span class="evo-bar ${frozen ? "frozen" : ""}" style="height:${Math.round((v / maxEvo) * 40) + 3}px" title="${k}: ${v} XP"></span>`;
    }).join("");
    const isAuto = S.REG.autoGoals?.[kid.id] !== false;
    const goalVal = dailyGoalFor(kid, kp);
    const weak = weakRowsFor(kp);
    const weakHtml = !weak.length ? '<p class="muted">Sem alertas: nenhum tópico abaixo de 75%.</p>' :
      weak.map(w => {
        const avgTxt = w.avg != null ? ` • média ${w.avg}s por resposta` : "";
        return `<div class="weak-item"><span>⚠️ ${topicName(w.tid)} — ${w.pct}%${avgTxt}</span></div>`;
      }).join("");
    const card = document.createElement("div");
    card.className = "kid-card";
    card.style.setProperty("--pc", kid.color);
    card.innerHTML = `
      <div class="kid-head"><div class="avatar">${escapeHtml(kid.name.slice(0, 2).toUpperCase())}</div><b>${escapeHtml(kid.name)}</b>
        <label class="goal-edit">Meta diária: <input type="number" min="20" step="10" value="${goalVal}" data-goal-for="${kid.id}"> <label><input type="checkbox" data-auto-goal="${kid.id}" ${isAuto ? "checked" : ""}> automática</label> <button class="ghost-btn goal-save" data-save-goal="${kid.id}">Salvar meta</button></label>
        <span class="muted">${ageOf(kid)} anos • sessão ~${Math.min(25, Math.max(10, Math.round(ageOf(kid) * 2.5)))} min</span></div>
      <div class="kid-stats">
        <span><b>${kp.xp}</b> XP</span>
        <span>Hoje: <b>${kp.day.xpToday}</b> XP (${kp.day.errorsToday} erros, ${kp.day.minutesToday} min)</span>
        <span>Precisão: <b>${acc}%</b></span>
        <span>Fases: <b>${fases}/${ALL_PHASES_TOTAL}</b></span>
        <span>Celular: <b>${phoneMinutes(kp)} min</b></span>
        <span>YouTube hoje: <b>${kp.day.goalMet ? `${Math.floor(Math.max(0, kp.day.ytLeft) / 60)} min restantes` : "meta não batida"}</b></span>
        <span>${status}</span>
      </div>
      <div class="redeem-row" style="margin:8px 0;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <span>📱 Celular disponível: <b>${phoneMinutes(kp)} min</b> (já usados: ${kp.redeemedMin ?? 0} min)</span>
        <input type="number" min="5" step="5" value="30" data-redeem-min="${kid.id}" style="width:5rem">
        <button class="ghost-btn" data-redeem-kid="${kid.id}">Resgatar minutos</button>
        <span class="muted" data-redeem-msg></span>
        ${(kp.redemptions ?? []).length ? `<details><summary>Histórico de resgates</summary>${(kp.redemptions ?? []).slice(0, 8).map(x => `<div>${new Date(x.ts).toLocaleString("pt-BR")} — ${x.min} min</div>`).join("")}</details>` : ""}
      </div>
      ${kp.placement?.passed?.length ? `<div class="redeem-row" style="margin:8px 0;padding:10px;border-radius:10px;background:#fff9db;border:1px solid #ffe066">
        🎯 <b>Nivelamento</b> (${new Date(kp.placement.ts).toLocaleDateString("pt-BR")}, ${kp.placement.grade}º ano): ${kid.name ? escapeHtml(kid.name) : ""} foi bem em ${kp.placement.passed.length} de ${kp.placement.tested} tópicos e sugere pular:
        <ul style="margin:6px 0">${kp.placement.passed.map(id => `<li>${escapeHtml(topicName(id))}</li>`).join("")}</ul>
        <button class="big-btn" data-placement-accept="${kid.id}">Aceitar (dá 2★ nessas fases)</button>
        <button class="ghost-btn" data-placement-ignore="${kid.id}">Ignorar</button>
      </div>` : ""}
      <canvas class="kid-chart"></canvas>
      <div class="evo-row">Evolução (7 dias):<span class="evo-bars">${bars}</span></div>
      
      <div class="kid-unlock-panel" style="margin:14px 0;background:#f8f9fa;padding:12px;border-radius:10px;border:1px solid #e9ecef;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <b style="color:#1971c2;font-size:0.95rem;">🔓 Desbloqueio e Níveis de Dificuldade</b>
          <label style="display:flex;align-items:center;gap:8px;font-size:0.85rem;cursor:pointer;background:#e7f5ff;padding:5px 12px;border-radius:8px;border:1px solid #74c0fc;">
            <input type="checkbox" data-unlock-kid="${kid.id}" ${kp.unlockAll ? "checked" : ""}>
            <b style="color:#1864ab">Desbloquear Todas as Fases e Níveis (1, 2 e 3)</b>
          </label>
        </div>
        <p class="muted" style="margin:0 0 10px 0;font-size:0.82rem;">
          Defina o nível máximo liberado para cada ano escolar (1º ao 6º ano) ou libere todos de uma vez:
        </p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(135px, 1fr));gap:6px;">
          ${[1, 2, 3, 4, 5, 6].map(g => {
            const curT = kp.tiers?.[`math_g${g}`] ?? (kp.unlockAll ? 3 : 1);
            return `
              <div style="background:#fff;padding:6px 8px;border-radius:6px;border:1px solid #dee2e6;display:flex;align-items:center;justify-content:space-between;">
                <span style="font-size:0.85rem;font-weight:700;">${g}º ano:</span>
                <select data-tier-kid="${kid.id}" data-tier-grade="${g}" style="font-size:0.8rem;padding:3px;border-radius:4px;border:1px solid #ced4da;font-weight:600;">
                  <option value="1" ${curT === 1 ? "selected" : ""}>⭐ Nível 1</option>
                  <option value="2" ${curT === 2 ? "selected" : ""}>🔥 Nível 2</option>
                  <option value="3" ${curT === 3 ? "selected" : ""}>👑 Nível 3</option>
                </select>
              </div>
            `;
          }).join("")}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button class="ghost-btn" data-apply-tier-kid="${kid.id}" data-apply-tier="1" style="font-size:0.8rem;">⭐ Nível 1 para Todos</button>
          <button class="ghost-btn" data-apply-tier-kid="${kid.id}" data-apply-tier="2" style="font-size:0.8rem;">🔥 Liberar Nível 2 para Todos</button>
          <button class="ghost-btn" data-apply-tier-kid="${kid.id}" data-apply-tier="3" style="font-size:0.8rem;">👑 Liberar Nível 3 (Mestre) para Todos</button>
        </div>
      </div>

      <h4>Pontos de atenção (&lt;75% de acerto)</h4>
      ${weakHtml}
      <div class="kid-actions" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">
        <button class="big-btn alt kid-dash-btn" data-dash-kid="${kid.id}">📈 Ver Gráficos e Desempenho de ${escapeHtml(kid.name)}</button>
        <button class="danger-btn">Resetar tudo do perfil</button>
      </div>`;
    const btn = card.querySelector(".danger-btn") as HTMLButtonElement;
    btn.onclick = () => {
      if (btn.dataset.arm !== "1") {
        btn.dataset.arm = "1";
        btn.textContent = "Confirmar reset?";
        setTimeout(() => { btn.dataset.arm = ""; btn.textContent = "Resetar tudo do perfil"; btn.classList.remove("confirm"); }, 4000);
        return;
      }
      resetProfile(kid.id);
      renderParent();
    };
    const dashBtn = card.querySelector<HTMLButtonElement>("button[data-dash-kid]");
    if (dashBtn) {
      dashBtn.onclick = (ev) => {
        ev.stopPropagation();
        renderDash(kid.id);
        show("screen-dash");
      };
    }
    const redeemBtn = card.querySelector<HTMLButtonElement>("button[data-redeem-kid]");
    if (redeemBtn) {
      redeemBtn.onclick = () => {
        const inp = card.querySelector<HTMLInputElement>("input[data-redeem-min]")!;
        const msg = card.querySelector<HTMLElement>("[data-redeem-msg]")!;
        const min = Math.round(Number(inp.value) || 0);
        const avail = phoneMinutes(kp);
        if (min <= 0 || min > avail) { msg.textContent = `Digite de 1 a ${avail} minutos.`; return; }
        kp.redeemedMin = (kp.redeemedMin ?? 0) + min;
        kp.redemptions = [{ ts: Date.now(), min }, ...(kp.redemptions ?? [])].slice(0, 30);
        saveKidProgress(kid.id, kp);
        renderParent();
      };
    }
    const acceptBtn = card.querySelector<HTMLButtonElement>("button[data-placement-accept]");
    if (acceptBtn) {
      acceptBtn.onclick = () => {
        for (const id of kp.placement?.passed ?? []) kp.stars[id] = Math.max(kp.stars[id] ?? 0, 2); // 2★: libera a próxima; a criança ainda pode buscar o 3★
        kp.placement = undefined;
        kp.updatedAt = Date.now();
        saveKidProgress(kid.id, kp);
        renderParent();
      };
    }
    const ignoreBtn = card.querySelector<HTMLButtonElement>("button[data-placement-ignore]");
    if (ignoreBtn) ignoreBtn.onclick = () => { kp.placement = undefined; kp.updatedAt = Date.now(); saveKidProgress(kid.id, kp); renderParent(); };
    const unlockChk = card.querySelector<HTMLInputElement>("input[data-unlock-kid]");
    if (unlockChk) {
      unlockChk.onchange = () => {
        kp.unlockAll = unlockChk.checked;
        saveKidProgress(kid.id, kp);
        renderParent();
      };
    }
    for (const sel of card.querySelectorAll<HTMLSelectElement>("select[data-tier-kid]")) {
      sel.onchange = () => {
        const g = Number(sel.dataset.tierGrade);
        const t = Number(sel.value);
        kp.tiers ??= {};
        for (const s of ["math", "koku", "port", "engl"]) {
          kp.tiers[`${s}_g${g}`] = t;
        }
        saveKidProgress(kid.id, kp);
      };
    }
    for (const b of card.querySelectorAll<HTMLButtonElement>("button[data-apply-tier-kid]")) {
      b.onclick = (ev) => {
        ev.stopPropagation();
        const t = Number(b.dataset.applyTier);
        kp.tiers ??= {};
        for (const s of ["math", "koku", "port", "engl"]) {
          for (const g of [1, 2, 3, 4, 5, 6]) {
            kp.tiers[`${s}_g${g}`] = t;
          }
        }
        saveKidProgress(kid.id, kp);
        renderParent();
      };
    }
    const goalInput = card.querySelector<HTMLInputElement>("input[data-goal-for]");
    goalInput!.onchange = () => {
      S.REG.goals![kid.id] = Math.max(20, Math.round(Number(goalInput!.value) || DEFAULT_GOAL_XP));
      saveActiveMeta();
    };
    const autoInput = card.querySelector<HTMLInputElement>("input[data-auto-goal]");
    autoInput!.onchange = () => {
      S.REG.autoGoals ??= {};
      S.REG.autoGoals[kid.id] = autoInput!.checked;
      saveActiveMeta();
      renderParent();
    };
    const saveGoal = card.querySelector<HTMLButtonElement>("button[data-save-goal]");
    saveGoal!.onclick = (ev) => {
      ev.stopPropagation();
      const val = Math.max(20, Math.round(Number(goalInput!.value) || DEFAULT_GOAL_XP));
      S.REG.goals ??= {};
      S.REG.autoGoals ??= {};
      S.REG.goals[kid.id] = val;
      S.REG.autoGoals[kid.id] = false;
      saveActiveMeta();
      renderParent();
    };
    list.appendChild(card);
    requestAnimationFrame(() => drawKidChart(card.querySelector(".kid-chart") as HTMLCanvasElement, kp));
  }
  const parentDashBtn = $("btn-parent-dash");
  if (parentDashBtn) parentDashBtn.onclick = () => { renderDash(); show("screen-dash"); };
  renderYtAllowList();
  renderCloudPanel();
}


/* lista de vídeos liberados: só o Pai&Mãe cadastra/remove */
export function renderYtAllowList() {
  const box = $("yt-allow-list");
  if (!box) return;
  const list = ytAllowed();
  box.innerHTML = list.length ? "" : '<p class="muted">Nenhum vídeo cadastrado. Cole um link acima.</p>';
  list.forEach((v, i) => {
    const row = document.createElement("div");
    row.className = "yt-allow-row";
    row.innerHTML = `<b>${escapeHtml(v.label || v.id)}</b><span class="muted">${v.id}</span>`;
    const del = document.createElement("button");
    del.className = "danger-btn del-btn";
    del.textContent = "Remover";
    del.onclick = () => {
      list.splice(i, 1);
      saveActiveMeta();
      renderYtAllowList();
    };
    row.appendChild(del);
    box.appendChild(row);
  });
}

$("btn-yt-add").onclick = () => {
  if (!S.ACTIVE.admin) return;
  const urlInp = $("yt-admin-url") as HTMLInputElement;
  const labelInp = $("yt-admin-label") as HTMLInputElement;
  const msg = $("yt-admin-msg");
  const id = extractYoutubeId(urlInp.value);
  if (!id) {
    msg.textContent = "Link inválido. Cole a URL completa do vídeo ou um código de 11 caracteres.";
    return;
  }
  const list = ytAllowed();
  if (list.some(v => v.id === id)) {
    msg.textContent = "Esse vídeo já está liberado.";
    return;
  }
  list.push({ id, label: labelInp.value.trim() || `🎬 ${id}` });
  saveActiveMeta();
  urlInp.value = "";
  labelInp.value = "";
  msg.textContent = "Vídeo liberado para os alunos.";
  renderYtAllowList();
};

$("btn-change-pin").onclick = () => forcePinSetup();

$("btn-open-contest").onclick = () => { renderContest(); show("screen-contest"); };

export const btnAdminToStud = $("btn-admin-to-student");

if (btnAdminToStud) {
  btnAdminToStud.onclick = () => {
    const kid = S.REG.profiles.find(p => !p.admin) ?? S.REG.profiles[0];
    switchProfile(kid.id);
  };
}

export function last7Keys(): string[] {
  const keys: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    keys.push(dateKeyOf(d));
  }
  return keys;
}


$("btn-admin-close-study").onclick = () => {
  if (!S.ACTIVE.admin) return;
  stopYtTimer();
  S.L = null;
  S.AR = null;
  leaveFocusMode();
  renderHome();
  show("screen-home");
};


/* foco: o navegador não permite bloquear o X, mas mostra aviso durante estudo/recompensa */
window.addEventListener("beforeunload", (ev) => {
  const studying = !!S.L || !!S.AR || !$("screen-youtube").hidden;
  if (studying) {
    ev.preventDefault();
    ev.returnValue = "O estudo ainda está em andamento.";
  }
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !S.L && !S.AR) { rolloverDay(S.P); hud(); void cloudSyncAll(); }
  if (document.hidden && (S.L || S.AR)) {
    $("q-feedback").textContent = "Volte para a página para continuar estudando.";
  }
});

export function evoValue(p: Progress, key: string): number {
  if (key === p.day.key) return p.day.xpToday;
  return p.history[key] ?? 0;
}



document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && (S.L || S.AR || !$("screen-youtube").hidden)) {
    const feedback = $("q-feedback");
    feedback.textContent = "Modo foco encerrado. O administrador pode fechar o estudo pela página Pai&Mãe.";
    feedback.hidden = false;
  }
});
