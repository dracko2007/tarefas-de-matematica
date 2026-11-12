// dash.ts — gerado a partir de app.ts (divisão por área); veja README.
import { gradePhasesFor, topicName } from "./gen";
import { S } from "./state";
import { Progress } from "./types";
import { avgSecFor, last7Keys, renderParent } from "./parent";
import { dateKeyOf, getGradeTier, loadProgress } from "./storage";
import { $, cleanupAll, hud, show } from "./ui";
import { dailyGoal, dailyGoalFor, isWeakMastery } from "./rules";
import { GRADE_COLORS, renderHome } from "./home";
import { startPractice } from "./lesson";




/* ---------------- DASHBOARD ---------------- */
export function drawDashSpeedChart(canvas: HTMLCanvasElement, p: Progress) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width = canvas.clientWidth || 320;
  const H = canvas.height = canvas.clientHeight || 140;
  ctx.clearRect(0, 0, W, H);

  const logs = p.log.slice(-15);
  if (!logs.length) {
    ctx.fillStyle = "#868e96";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Responda mais exercícios para ver o gráfico!", W / 2, H / 2);
    return;
  }

  const times = logs.map(l => l.dt);
  const maxT = Math.max(10, Math.ceil(Math.max(...times) / 5) * 5);
  const padL = 30, padR = 15, padT = 15, padB = 25;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  ctx.strokeStyle = "#eef2f6";
  ctx.lineWidth = 1;
  ctx.fillStyle = "#8a9bab";
  ctx.font = "10px sans-serif";
  ctx.textAlign = "right";
  for (const s of [0, Math.round(maxT / 2), maxT]) {
    const y = padT + plotH - (s / maxT) * plotH;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(W - padR, y);
    ctx.stroke();
    ctx.fillText(`${s}s`, padL - 4, y + 3);
  }

  const stepX = plotW / Math.max(1, logs.length - 1);
  const pts = logs.map((l, i) => ({
    x: padL + i * stepX,
    y: padT + plotH - (Math.min(maxT, l.dt) / maxT) * plotH,
  }));
  // curva suave: interpola pelo ponto médio entre cada par (evita "serrote")
  const smoothPath = () => {
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      const midX = (pts[i - 1].x + pts[i].x) / 2;
      const midY = (pts[i - 1].y + pts[i].y) / 2;
      ctx.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, midX, midY);
    }
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
  };

  // área sob a curva com gradiente (dá profundidade ao gráfico)
  const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
  grad.addColorStop(0, "rgba(25,113,194,0.28)");
  grad.addColorStop(1, "rgba(25,113,194,0)");
  ctx.beginPath();
  ctx.moveTo(pts[0].x, padT + plotH);
  ctx.lineTo(pts[0].x, pts[0].y);
  smoothPath();
  ctx.lineTo(pts[pts.length - 1].x, padT + plotH);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.beginPath();
  smoothPath();
  ctx.strokeStyle = "#1971c2";
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.stroke();

  logs.forEach((l, i) => {
    const { x, y } = pts[i];
    const color = l.ok ? (l.dt <= 5 ? "#2f9e44" : "#f59f00") : "#e03131";
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = `${color}33`;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });
}


export function drawDashTimeChart(canvas: HTMLCanvasElement, p: Progress) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width = canvas.clientWidth || 320;
  const H = canvas.height = canvas.clientHeight || 140;
  ctx.clearRect(0, 0, W, H);

  const days = last7Keys();
  const vals = days.map(k => k === p.day.key ? p.day.minutesToday : (p.historyStats[k]?.m ?? 0));
  const maxM = Math.max(15, Math.ceil(Math.max(...vals) / 5) * 5);
  const padL = 30, padR = 15, padT = 20, padB = 25;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  ctx.strokeStyle = "#eef2f6";
  ctx.lineWidth = 1;
  ctx.fillStyle = "#8a9bab";
  ctx.font = "10px sans-serif";
  ctx.textAlign = "right";
  for (const m of [0, Math.round(maxM / 2), maxM]) {
    const y = padT + plotH - (m / maxM) * plotH;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(W - padR, y);
    ctx.stroke();
    ctx.fillText(`${m}m`, padL - 4, y + 3);
  }

  const bw = (plotW / days.length) * 0.65;
  const gap = plotW / days.length;
  const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  days.forEach((k, i) => {
    const v = vals[i];
    const x = padL + i * gap + (gap - bw) / 2;
    const bh = (v / maxM) * plotH;
    const y = padT + plotH - bh;
    const isToday = k === p.day.key;

    const barGrad = ctx.createLinearGradient(0, y, 0, padT + plotH);
    if (isToday) { barGrad.addColorStop(0, "#51cf66"); barGrad.addColorStop(1, "#2f9e44"); }
    else { barGrad.addColorStop(0, "#74c0fc"); barGrad.addColorStop(1, "#4dabf7"); }
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, bw, Math.max(2, bh), [4, 4, 0, 0]);
    } else {
      ctx.rect(x, y, bw, Math.max(2, bh));
    }
    ctx.fill();

    if (v > 0) {
      ctx.fillStyle = "#17324d";
      ctx.font = "bold 9px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${v}m`, x + bw / 2, y - 4);
    }

    const [year, month, dayNum] = k.split("-").map(Number);
    const dtObj = new Date(year, month - 1, dayNum);
    const dName = isToday ? "Hoje" : dayNames[dtObj.getDay()];
    ctx.fillStyle = isToday ? "#2f9e44" : "#8a9bab";
    ctx.font = isToday ? "bold 10px sans-serif" : "10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(dName, x + bw / 2, H - 8);
  });
}


export function computeStreak(p: Progress): number {
  let streak = 0;
  const d = new Date();
  if (p.day.xpToday > 0) { streak = 1; d.setDate(d.getDate() - 1); }
  for (let i = 0; i < 365; i++) {
    const k = dateKeyOf(d);
    if ((p.history[k] ?? 0) > 0) { streak++; d.setDate(d.getDate() - 1); } else break;
  }
  return streak;
}

export function animateValue(el: HTMLElement, to: number, suffix = "", duration = 700) {
  const t0 = performance.now();
  const step = (t: number) => {
    const prog = Math.min(1, (t - t0) / duration);
    const eased = 1 - Math.pow(1 - prog, 3);
    el.textContent = `${Math.round(to * eased)}${suffix}`;
    if (prog < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}


export function renderDash(targetKidId?: string) {
  hud();
  const targetProfile = targetKidId
    ? (S.REG.profiles.find(p => p.id === targetKidId) ?? S.ACTIVE)
    : (S.ACTIVE.admin ? (S.REG.profiles.find(p => !p.admin) ?? S.ACTIVE) : S.ACTIVE);
  const curP = targetProfile.id === S.ACTIVE.id ? S.P : loadProgress(targetProfile.id);

  const title = $("dash-title");
  if (title) {
    title.textContent = S.ACTIVE.admin
      ? `📊 Desempenho e Tempo de ${targetProfile.name}`
      : "📊 Meu Desempenho e Tempo de Estudo";
  }

  const allStars = Object.values(curP.stars);
  const donePhases = allStars.filter(s => s > 0).length;
  const totA = Object.values(curP.mastery).reduce((s, m) => s + m.a, 0);
  const totC = Object.values(curP.mastery).reduce((s, m) => s + m.c, 0);
  const acc = totA ? Math.round((totC / totA) * 100) : 0;
  const todayMin = curP.day.minutesToday ?? 0;
  const rows = curP.log;
  const avgSec = rows.length ? (rows.reduce((s, r) => s + r.dt, 0) / rows.length).toFixed(1) : "--";

  const goal = S.ACTIVE.admin ? dailyGoalFor(targetProfile, curP) : dailyGoal();
  const goalPct = goal ? Math.min(100, Math.round((curP.day.xpToday / goal) * 100)) : 0;
  const streak = computeStreak(curP);
  const RING_R = 52, RING_C = 2 * Math.PI * RING_R;

  $("dash-summary").innerHTML = `
    <div class="dash-hero">
      <div class="dash-ring-wrap">
        <svg viewBox="0 0 120 120" class="dash-ring">
          <circle cx="60" cy="60" r="${RING_R}" class="ring-track" />
          <circle cx="60" cy="60" r="${RING_R}" class="ring-fill" stroke-dasharray="${RING_C.toFixed(1)}" stroke-dashoffset="${RING_C.toFixed(1)}" />
        </svg>
        <div class="dash-ring-label"><b id="dash-ring-pct">0%</b><span>da meta</span></div>
      </div>
      <div class="dash-hero-info">
        <div class="dash-hero-row"><span class="dash-hero-icon">⭐</span><span><b id="dash-hero-xp">0</b> / ${goal} XP hoje</span></div>
        <div class="dash-hero-row"><span class="dash-hero-icon">🔥</span><span><b>${streak}</b> dia${streak === 1 ? "" : "s"} seguido${streak === 1 ? "" : "s"}</span></div>
        <div class="dash-hero-row"><span class="dash-hero-icon">🏆</span><span><b>${donePhases}</b> fase${donePhases === 1 ? "" : "s"} concluída${donePhases === 1 ? "" : "s"}</span></div>
      </div>
    </div>
    <div class="dash-stat-grid">
      <div class="dash-stat-box" style="--sc:#1971c2">
        <span class="icon">⏱️</span>
        <span><span class="lbl">Tempo Hoje</span><span class="val" id="dash-val-time">0 min</span></span>
      </div>
      <div class="dash-stat-box" style="--sc:#f59f00">
        <span class="icon">⚡</span>
        <span><span class="lbl">Velocidade Média</span><span class="val">${avgSec}s</span></span>
      </div>
      <div class="dash-stat-box" style="--sc:#2f9e44">
        <span class="icon">🎯</span>
        <span><span class="lbl">Precisão Geral</span><span class="val" id="dash-val-acc">0%</span></span>
      </div>
      <div class="dash-stat-box" style="--sc:#845ef7">
        <span class="icon">⭐</span>
        <span><span class="lbl">XP Total</span><span class="val" id="dash-val-xp">0</span></span>
      </div>
    </div>`;

  requestAnimationFrame(() => {
    const fillEl = document.querySelector("#dash-summary .ring-fill") as SVGCircleElement | null;
    if (fillEl) fillEl.style.strokeDashoffset = String(RING_C * (1 - goalPct / 100));
    const pctEl = $("dash-ring-pct"); if (pctEl) animateValue(pctEl, goalPct, "%");
    const xpTodayEl = $("dash-hero-xp"); if (xpTodayEl) animateValue(xpTodayEl, curP.day.xpToday);
    const timeEl = $("dash-val-time"); if (timeEl) animateValue(timeEl, todayMin, " min");
    const accEl = $("dash-val-acc"); if (accEl) animateValue(accEl, acc, "%");
    const xpEl = $("dash-val-xp"); if (xpEl) animateValue(xpEl, curP.xp);

    const speedCanvas = $("dash-speed-chart") as HTMLCanvasElement;
    if (speedCanvas) drawDashSpeedChart(speedCanvas, curP);
    const timeCanvas = $("dash-time-chart") as HTMLCanvasElement;
    if (timeCanvas) drawDashTimeChart(timeCanvas, curP);
  });

  const gradesBox = $("dash-grades");
  gradesBox.innerHTML = "";
  for (const g of [1, 2, 3, 4, 5, 6]) {
    const curTier = getGradeTier(S.CURRENT_SUBJ, g);
    const phs = gradePhasesFor(S.CURRENT_SUBJ, g, curTier);
    const done = phs.filter(p => (curP.stars[p.id] ?? 0) > 0).length;
    const pct = phs.length ? Math.round((done / phs.length) * 100) : 0;
    const tierLabel = curTier === 3 ? "👑 Nível 3 (Mestre)" : curTier === 2 ? "🔥 Nível 2 (Desafio)" : "⭐ Nível 1";
    const card = document.createElement("div");
    card.className = "dash-card dash-grade-card";
    card.style.setProperty("--g", GRADE_COLORS[g]);
    card.style.animationDelay = `${(g - 1) * 40}ms`;
    card.innerHTML = `
      <div class="dgc-top">
        <span class="dgc-badge">${g}</span>
        <b>${g}º ano（${g}ねん）</b>
        <span class="tier-pill tier-${curTier}">${tierLabel}</span>
      </div>
      <div style="font-size:0.85rem;color:var(--muted);margin:6px 0 2px;">${done}/${phs.length} fases concluídas (${pct}%)</div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>`;
    gradesBox.appendChild(card);
  }

  const weak = Object.entries(curP.mastery)
    .filter(([, m]) => isWeakMastery(m))
    .sort((x, y) => (x[1].c / x[1].a) - (y[1].c / y[1].a))
    .slice(0, 4);
  const wb = $("dash-weak");
  wb.innerHTML = weak.length ? "" : '<p class="muted">Nenhum ponto fraco no momento — continue assim! 🎉</p>';
  for (const [tid, m] of weak) {
    const pct = Math.round((m.c / m.a) * 100);
    const avgSecTopic = avgSecFor(curP, tid);
    const avgTxt = avgSecTopic ? ` • tempo médio ${avgSecTopic}s` : "";
    const div = document.createElement("div");
    div.className = "weak-item";
    div.innerHTML = `<span class="wi-info"><b>${topicName(tid)}</b><span>${pct}% de acerto (${m.c}/${m.a})${avgTxt}</span></span>`;
    const btn = document.createElement("button");
    btn.className = "ghost-btn";
    btn.textContent = "Praticar";
    btn.onclick = () => startPractice(tid);
    div.appendChild(btn);
    wb.appendChild(div);
  }

  const backBtn = $("btn-dash-back");
  if (backBtn) {
    backBtn.textContent = S.ACTIVE.admin ? "Voltar ao Painel Pai&Mãe" : "Voltar para o Início";
    backBtn.onclick = () => {
      if (S.ACTIVE.admin) {
        renderParent();
        show("screen-parent");
      } else {
        cleanupAll();
        renderHome();
        show("screen-home");
      }
    };
  }
}
