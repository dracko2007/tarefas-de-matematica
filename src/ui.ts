// ui.ts — gerado a partir de app.ts (divisão por área); veja README.
import { session } from "./auth";
import { GAMMA_KEY, SOUND_KEY, audioState, stopGamma } from "./audio";
import { S } from "./state";
import { renderHome } from "./home";
import { dailyGoal, phoneMinutes } from "./rules";
import { renderDash } from "./dash";
import { anzanStop, renderAnzanCfg } from "./anzan";
import { startConverse } from "./converse";
import { startJpConverse } from "./jpConverse";
import { escapeHtml, renderProfessorGrades, stopProfessorRefill } from "./professor";
import { stopFocusCam } from "./focuscam";
import { stopYtTimer } from "./youtube";
import { gateAdmin, renderProfiles, switchProfile } from "./profiles";
import { loadProgress } from "./storage";


export function refreshSoundBtn() { $("btn-sound").textContent = audioState.soundOn ? "🔊" : "🔇"; }


/* ---------------- MODO DESAFIO (CRONÔMETRO COM META) ---------------- */
export const CHALLENGE_TARGET_KEY = "shougaku_challenge_target_v1";
 // desafio de tempo é opt-in

export function syncChallengeInput() {
  const inp = $("challenge-time-input") as HTMLInputElement;
  if (inp) {
    inp.value = String(S.challengeTargetSec);
    inp.onchange = () => {
      S.challengeTargetSec = Math.max(5, Math.min(3600, Math.round(Number(inp.value) || 60)));
      inp.value = String(S.challengeTargetSec);
      localStorage.setItem(CHALLENGE_TARGET_KEY, String(S.challengeTargetSec));
    };
  }
}


/* ---------------- util ---------------- */
/** function (e não const): é usada no carregamento de módulos que se importam em ciclo */
export function $<T extends HTMLElement>(id: string): T { return document.getElementById(id) as T; }

export function histResetToHome() {
  if (S.histDepth <= 0) return;
  const n = S.histDepth;
  S.histDepth = 0; S.histSuppress++;
  history.go(-n);
}

window.addEventListener("popstate", () => {
  if (S.histSuppress > 0) { S.histSuppress--; return; }
  S.histDepth = Math.max(0, S.histDepth - 1);
  if (S.currentScreen !== "screen-home") { cleanupAll(); renderHome(); show("screen-home", true); }
  else histResetToHome();
});

export function show(id: string, fromHistory = false) {
  if (id === "screen-home") { if (!fromHistory) histResetToHome(); else histResetToHome(); }
  else if (id !== S.currentScreen) { history.pushState({ s: id }, ""); S.histDepth++; }
  S.currentScreen = id;
  document.body.classList.toggle("in-lesson", id === "screen-lesson");
  for (const s of document.querySelectorAll(".screen")) (s as HTMLElement).hidden = true;
  const el = $(id);
  el.hidden = false;
  el.classList.remove("screen-enter");
  void el.offsetWidth; // força reflow para reiniciar a animação a cada troca
  el.classList.add("screen-enter");
  window.scrollTo(0, 0);
}

export const fmtT = (s: number) => s >= 60 ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s` : `${s.toFixed(1)}s`;

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}


export function hud() {
  const xpChip = $("hud-xp");
  if (S.ACTIVE.admin) {
    xpChip.hidden = true;
  } else {
    xpChip.hidden = false;
    xpChip.textContent = `XP ${S.P.xp}`;
  }
  const pswAvatar = $("psw-avatar");
  if (pswAvatar) { pswAvatar.textContent = S.ACTIVE.admin ? "P&M" : S.ACTIVE.name.slice(0, 2).toUpperCase(); pswAvatar.style.setProperty("--pc", S.ACTIVE.color); }
  const pswName = $("psw-name");
  if (pswName) pswName.textContent = S.ACTIVE.name;
  const prize = $("hud-prize");
  prize.hidden = !!S.ACTIVE.admin;
  prize.textContent = `Meta ${S.P.day.xpToday}/${dailyGoal()} XP • Celular: ${phoneMinutes()} min`;
}

export function heartsHud(n: number, total = 5) {
  const el = $("hud-hearts");
  el.hidden = n < 0;
  el.textContent = "♥".repeat(Math.max(0, n)) + "♡".repeat(Math.max(0, total - n));
}

export function startTimerHud() {
  stopTimerHud();
  const t0 = performance.now();
  const hudEl = $("hud-timer");
  const chDisplay = $("challenge-timer-display");
  if (hudEl) hudEl.hidden = false;
  syncChallengeInput();

  S.timerHandle = window.setInterval(() => {
    const elapsed = (performance.now() - t0) / 1000;
    const phaseElapsed = S.L ? (Date.now() - S.L.startWall) / 1000 : elapsed;

    if (hudEl) {
      hudEl.textContent = fmtT(elapsed);
    }

    if (chDisplay) {
      if (S.challengeTargetSec > 0) {
        const remaining = S.challengeTargetSec - phaseElapsed;
        if (remaining > 0) {
          chDisplay.textContent = `${remaining.toFixed(1)}s`;
          if (remaining <= 10) {
            chDisplay.className = "challenge-timer-display danger";
          } else {
            chDisplay.className = "challenge-timer-display";
          }
        } else {
          chDisplay.textContent = `⏰ 0.0s (+${Math.abs(remaining).toFixed(1)}s)`;
          chDisplay.className = "challenge-timer-display over";
        }
      } else {
        chDisplay.textContent = fmtT(phaseElapsed);
        chDisplay.className = "challenge-timer-display";
      }
    }
  }, 100);
}

export function stopTimerHud() {
  if (S.timerHandle !== null) { clearInterval(S.timerHandle); S.timerHandle = null; }
}


/* ---------------- navegação ---------------- */
$("btn-home").onclick = () => { cleanupAll(); renderHome(); show("screen-home"); };

$("btn-dash").onclick = () => { renderDash(); show("screen-dash"); };

$("btn-anzan").onclick = () => { renderAnzanCfg(); show("screen-anzan-cfg"); };

$("btn-converse").onclick = () => startConverse();

$("btn-jconverse").onclick = () => startJpConverse();

$("btn-professor").onclick = () => { renderProfessorGrades(); show("screen-professor-grades"); };

$("btn-professor-back-home").onclick = () => { renderHome(); show("screen-home"); };

$("btn-professor-back-grades").onclick = () => { renderProfessorGrades(); show("screen-professor-grades"); };


export function cleanupAll() {
  stopTimerHud(); heartsHud(-1);
  anzanStop(true);
  stopGamma();
  stopFocusCam();
  stopYtTimer();
  stopProfessorRefill();
  if (S.countdownTimeoutHandle !== null) { clearTimeout(S.countdownTimeoutHandle); S.countdownTimeoutHandle = null; }
  for (const id of ["overlay", "prestart-modal", "countdown-overlay", "focus-cam-overlay"]) {
    const el = document.getElementById(id);
    if (el) (el as HTMLElement).hidden = true;
  }
  S.exOnClose = null;
  S.AULA = null;
  S.L = null;
}


/* seletor de aluno no topo (popover de avatares) + gerenciar perfis */
/** Criar, excluir e editar perfis é coisa de Pai&Mãe: pede o PIN (o painel aberto já passou por ele). */
export function openProfilesManager() {
  const open = () => { renderProfiles(); show("screen-profiles"); };
  if (S.ACTIVE.admin) open(); else gateAdmin(open);
}

export function closeProfileSwitcher() {
  const menu = $("profile-switcher-menu");
  const btn = $("profile-switcher-btn");
  if (menu) menu.hidden = true;
  if (btn) btn.setAttribute("aria-expanded", "false");
}

export function fillProfileSelect() {
  const pswAvatar = $("psw-avatar");
  if (pswAvatar) { pswAvatar.textContent = S.ACTIVE.admin ? "P&M" : S.ACTIVE.name.slice(0, 2).toUpperCase(); pswAvatar.style.setProperty("--pc", S.ACTIVE.color); }
  const pswName = $("psw-name");
  if (pswName) pswName.textContent = S.ACTIVE.name;

  const menu = $("profile-switcher-menu");
  if (!menu) return;
  menu.innerHTML = "";
  for (const pr of S.REG.profiles) {
    const kp = pr.id === S.ACTIVE.id ? S.P : loadProgress(pr.id);
    const item = document.createElement("button");
    item.type = "button";
    item.className = "psw-item" + (pr.id === S.ACTIVE.id ? " active" : "");
    item.setAttribute("role", "menuitem");
    item.style.setProperty("--pc", pr.color);
    item.innerHTML = `
      <span class="psw-item-avatar">${pr.admin ? "P&amp;M" : escapeHtml(pr.name.slice(0, 2).toUpperCase())}</span>
      <span class="psw-item-info"><b>${escapeHtml(pr.name)}</b><span>${pr.admin ? "administração" : `${kp.xp} XP`}</span></span>
      ${pr.id === S.ACTIVE.id ? '<span class="psw-item-check">✓</span>' : ""}`;
    item.onclick = () => {
      closeProfileSwitcher();
      if (pr.id === S.ACTIVE.id) return;
      if (pr.admin) gateAdmin(() => switchProfile(pr.id));
      else switchProfile(pr.id);
    };
    menu.appendChild(item);
  }
  const manageItem = document.createElement("button");
  manageItem.type = "button";
  manageItem.className = "psw-item psw-manage";
  manageItem.innerHTML = `<span class="psw-item-avatar psw-item-avatar-plain">⚙</span><span class="psw-item-info"><b>Gerenciar perfis</b></span>`;
  manageItem.onclick = () => { closeProfileSwitcher(); openProfilesManager(); };
  if (session()?.role !== "kid") menu.appendChild(manageItem);
  const outItem = document.createElement("button");
  outItem.type = "button";
  outItem.className = "psw-item psw-manage";
  outItem.innerHTML = `<span class="psw-item-avatar psw-item-avatar-plain">🚪</span><span class="psw-item-info"><b>Sair</b><span>${escapeHtml(session()?.username ?? "")}</span></span>`;
  outItem.onclick = () => { closeProfileSwitcher(); document.dispatchEvent(new Event("app-logout")); };
  menu.appendChild(outItem);
}

$("profile-switcher-btn").onclick = (ev) => {
  ev.stopPropagation();
  const menu = $("profile-switcher-menu");
  const willOpen = menu.hidden;
  if (willOpen) fillProfileSelect();
  menu.hidden = !willOpen;
  $("profile-switcher-btn").setAttribute("aria-expanded", String(willOpen));
};

document.addEventListener("click", (ev) => {
  const switcher = document.querySelector(".profile-switcher");
  if (switcher && !switcher.contains(ev.target as Node)) closeProfileSwitcher();
});

document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") closeProfileSwitcher(); });

$("btn-manage-profiles").onclick = () => openProfilesManager();

export const chkGamma = $("chk-gamma") as HTMLInputElement;

chkGamma.checked = audioState.gammaOn;

chkGamma.onchange = () => {
  audioState.gammaOn = chkGamma.checked;
  localStorage.setItem(GAMMA_KEY, audioState.gammaOn ? "1" : "0");
  if (!audioState.gammaOn) stopGamma();
};

$("btn-sound").onclick = () => {
  audioState.soundOn = !audioState.soundOn;
  localStorage.setItem(SOUND_KEY, audioState.soundOn ? "1" : "0");
  if (!audioState.soundOn) stopGamma();
  refreshSoundBtn();
};
