// anzan.ts — gerado a partir de app.ts (divisão por área); veja README.
import { beep, startGamma, stopGamma, wrongBuzz } from "./audio";
import { S } from "./state";
import { $, hud, show } from "./ui";
import { AnzanCfg } from "./types";
import { noteStudyStart } from "./rest";
import { addStudySeconds, addXp, recordAnswer } from "./rules";
import { save } from "./sync";


/* ---------------- ANZAN ---------------- */
export const STRATS: Record<string, { t: string; d: string }[]> = {
  add: [
    { t: "Da esquerda para a direita", d: "Some primeiro as dezenas, depois as unidades. Ex.: 47+38 → 40+30=70, 7+8=15 → 85." },
    { t: "Amigos do 10", d: "Complete para chegar em 10: 8 pede 2, 7 pede 3. Junte os 10s no final." },
    { t: "Compensar", d: "19+27 = 20+26 (tirou 1 de um, deu ao outro). Números redondos são mais fáceis." },
    { t: "Imagine um soroban", d: "Visualize as contas do ábaco japonês: cada coluna é uma casa (unidade, dezena…)." },
  ],
  sub: [
    { t: "Contar para cima", d: "Em 52−48, pergunte: 48 mais quanto chega em 52? São só 4!" },
    { t: "Arredondar e corrigir", d: "83−29 = 83−30+1 = 54. Arredonde para baixo e devolva a diferença." },
    { t: "Da esquerda para a direita", d: "Subtraia as dezenas primeiro, depois ajuste as unidades." },
  ],
  mul: [
    { t: "Decompor", d: "23×4 = (20×4)+(3×4) = 80+12 = 92." },
    { t: "×5 = metade de ×10", d: "36×5 = 360÷2 = 180." },
    { t: "×9 = ×10 menos uma vez", d: "47×9 = 470−47 = 423." },
    { t: "Dobre e dobre", d: "×4 = dobrar duas vezes: 18×4 = 36→72." },
  ],
  mix: [],
};

export const MIX_NOTE = { t: "Misto + e −", d: "Vá acumulando: some um número, já subtraia o próximo, sempre da esquerda para a direita." };


export function renderAnzanCfg() {
  syncCfgOutputs();
  renderStrategies();
}

export function syncCfgOutputs() {
  $("out-digits").textContent = String(S.AC.digits);
  $("out-terms").textContent = String(S.AC.terms);
  $("out-speed").textContent = `${(S.AC.speedMs / 1000).toFixed(1)}s`;
  $("out-rounds").textContent = String(S.AC.rounds);
}

export function renderStrategies() {
  const box = $("anzan-strategies");
  const cards = S.AC.op === "mix" ? [MIX_NOTE, ...STRATS.add.slice(0, 2)] : STRATS[S.AC.op];
  box.innerHTML = cards.map(c => `<div class="strat-card"><b>${c.t}</b><br>${c.d}</div>`).join("");
}

for (const [id, key, out] of [
  ["anzan-op", "op", null], ["anzan-digits", "digits", "out-digits"],
  ["anzan-terms", "terms", "out-terms"], ["anzan-speed", "speedMs", "out-speed"],
  ["anzan-rounds", "rounds", "out-rounds"],
] as const) {
  const el = $(id) as HTMLInputElement | HTMLSelectElement;
  el.addEventListener("input", () => {
    const v = el.value;
    if (key === "op") S.AC.op = v as AnzanCfg["op"];
    else (S.AC as unknown as Record<string, number>)[key] = +v;
    syncCfgOutputs();
    renderStrategies();
  });
}

$("btn-anzan-start").onclick = () => anzanStart();


export function anzanTerm(digits: number): number {
  const lo = 10 ** (digits - 1), hi = 10 ** digits - 1;
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

export function buildRound(cfg: AnzanCfg): { terms: number[]; answer: number } {
  if (cfg.op === "mul") {
    const a = anzanTerm(cfg.digits), b = anzanTerm(Math.min(2, cfg.digits));
    return { terms: [a, b], answer: a * b };
  }
  const terms: number[] = [anzanTerm(cfg.digits)];
  let acc = terms[0];
  for (let i = 1; i < cfg.terms; i++) {
    let sign = cfg.op === "mix" ? (Math.random() < 0.55 || acc <= 1 ? 1 : -1) : cfg.op === "add" ? 1 : -1;
    let t = anzanTerm(cfg.digits);
    if (sign < 0 && t >= acc) t = Math.max(1, Math.floor(acc * Math.random()));
    terms.push(sign * t);
    acc += sign * t;
  }
  return { terms, answer: acc };
}


export function anzanStart() {
  noteStudyStart();
  S.AR = { round: 0, correct: 0, times: [], log: [], startWall: Date.now() };
  startGamma();
  $("anzan-progress").style.width = "0%";
  $("anzan-count").textContent = `0/${S.AC.rounds}`;
  show("screen-anzan-play");
  buildKeypad();
  nextAnzanRound();
}

export function anzanStop(silent = false) {
  for (const t of S.anzanTimers) clearTimeout(t);
  S.anzanTimers = [];
  S.AR = null;
  stopGamma();
  if (!silent) { renderAnzanCfg(); show("screen-anzan-cfg"); }
}

$("btn-anzan-stop").onclick = () => anzanStop();


export function nextAnzanRound() {
  if (!S.AR) return;
  if (S.AR.round >= S.AC.rounds) return anzanFinish();
  const { terms, answer } = buildRound(S.AC);
  S.AR.currentAnswer = answer;
  S.AR.round++;
  $("anzan-count").textContent = `${S.AR.round}/${S.AC.rounds}`;
  $("anzan-progress").style.width = `${((S.AR.round - 1) / S.AC.rounds) * 100}%`;
  $("flash-num").className = "countdown";
  $("flash-hint").textContent = S.AC.op === "mul" ? "multiplique!" : "some de cabeça!";
  let delay = 0;
  for (const n of ["3", "2", "1"]) {
    S.anzanTimers.push(window.setTimeout(() => { $("flash-num").textContent = n; }, delay));
    delay += 600;
  }
  S.anzanTimers.push(window.setTimeout(() => {
    if (!S.AR) return;
    $("flash-num").className = "";
    let i = 0;
    const showTerm = () => {
      if (!S.AR) return;
      if (i >= terms.length) return askAnzan(answer);
      $("flash-num").textContent = String(terms[i]);
      i++;
      S.anzanTimers.push(window.setTimeout(showTerm, S.AC.speedMs));
    };
    showTerm();
  }, delay));
  S.AR.entry = "";
  $("anzan-entry").textContent = "?";
  $("anzan-input-wrap").hidden = true;
  $("anzan-feedback").textContent = "";
}

/***** campos por rodada ficam na própria AnzanRun *****/

export function askAnzan(_answer: number) {
  if (!S.AR) return;
  $("flash-num").textContent = "?";
  $("flash-hint").textContent = "quanto deu?";
  S.AR.askedAt = performance.now();
  S.AR.entry = "";
  $("anzan-entry").textContent = "_";
  $("anzan-input-wrap").hidden = false;
}

export function keyPress(k: string) {
  const ar = S.AR;
  if (!ar || $("anzan-input-wrap").hidden) return;
  if (k === "del") ar.entry = (ar.entry ?? "").slice(0, -1);
  else if (k === "ok") return submitAnzan();
  else if ((ar.entry ?? "").length < 9) ar.entry = (ar.entry ?? "") + k;
  $("anzan-entry").textContent = ar.entry || "_";
}

export function submitAnzan() {
  const ar = S.AR;
  if (!ar || !ar.entry) return;
  const dt = (performance.now() - (ar.askedAt ?? performance.now())) / 1000;
  const got = parseInt(ar.entry, 10);
  const ok = got === ar.currentAnswer;
  recordAnswer(`anzan-${S.AC.op}-d${S.AC.digits}`, ok, dt);
  ar.times.push(dt);
  if (ok) ar.correct++;
  ar.log.push(`#${ar.round}: ${got} ${ok ? "✓" : `✗ (era ${ar.currentAnswer})`} — ${dt.toFixed(1)}s`);
  const fb = $("anzan-feedback");
  fb.textContent = ok ? `Isso! ${ar.currentAnswer} em ${dt.toFixed(1)}s` : `Era ${ar.currentAnswer}. Você disse ${got}.`;
  fb.className = ok ? "ok" : "no";
  if (ok) beep(880, 0.12, "sine", 0.18); else wrongBuzz();
  S.anzanTimers.push(window.setTimeout(nextAnzanRound, 1400));
}

export function buildKeypad() {
  const kp = $("keypad");
  kp.innerHTML = "";
  for (const k of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", "ok"]) {
    const b = document.createElement("button");
    b.className = "key" + (k === "ok" ? " ok" : k === "del" ? " del" : "");
    b.textContent = k === "del" ? "⌫" : k === "ok" ? "OK" : k;
    b.onclick = () => keyPress(k);
    kp.appendChild(b);
  }
}

document.addEventListener("keydown", (ev) => {
  if (!($("screen-anzan-play") instanceof HTMLElement) || $("screen-anzan-play").hidden) return;
  if (/^[0-9]$/.test(ev.key)) keyPress(ev.key);
  else if (ev.key === "Backspace") keyPress("del");
  else if (ev.key === "Enter") keyPress("ok");
});


export function anzanFinish() {
  const ar = S.AR;
  if (!ar) return;
  stopGamma();
  const avg = ar.times.length ? ar.times.reduce((s, t) => s + t, 0) / ar.times.length : 0;
  const pct = Math.round((ar.correct / S.AC.rounds) * 100);
  S.P.day.errorsToday += S.AC.rounds - ar.correct;
  addStudySeconds((Date.now() - ar.startWall) / 1000);
  S.LAST_STUDY_END = Date.now();
  addXp(ar.correct * 5, "treino");
  save(); hud();
  $("flash-num").textContent = pct >= 80 ? "すごい!" : pct >= 50 ? "Bom!" : "Continue treinando!";
  $("flash-hint").innerHTML = `<b>${ar.correct}/${S.AC.rounds} certos (${pct}%)</b> • tempo médio ${avg.toFixed(1)}s<br>` +
    ar.log.join("<br>");
  $("anzan-input-wrap").hidden = true;
  $("anzan-progress").style.width = "100%";
  S.AR = null;
}
