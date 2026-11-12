// youtube.ts — gerado a partir de app.ts (divisão por área); veja README.
import { S } from "./state";
import { dailyGoal } from "./rules";
import { YtVideo } from "./types";
import { YT_SEED } from "./storage";
import { $, hud, show } from "./ui";
import { save } from "./sync";
import { renderHome } from "./home";
import { startSmartPractice } from "./lesson";

export function youtubeBtnLabel(): string {
  if (!S.P.day.goalMet) return `🔒 YouTube: complete a meta (${dailyGoal()} XP)`;
  if (S.P.day.ytLeft <= 0) return "YouTube de hoje já foi usado";
  const mm = Math.floor(S.P.day.ytLeft / 60), ss = S.P.day.ytLeft % 60;
  return `▶ YouTube liberado: ${mm}:${String(ss).padStart(2, "0")} restantes`;
}

export const ytChoiceKey = (id: string) => `shougaku_yt_choice_${id}`;

// aceita link completo, youtu.be, /embed/, /shorts/ ou o próprio código de 11 caracteres
export function extractYoutubeId(input: string): string | null {
  const clean = input.trim();
  if (/^[\w-]{11}$/.test(clean)) return clean;
  const m = clean.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  return m ? m[1] : null;
}

export function ytAllowed(): YtVideo[] {
  S.REG.ytAllowed ??= [...YT_SEED];
  return S.REG.ytAllowed;
}

export function loadYtVideo(id: string) {
  S.currentYtVideoId = id;
  const iframe = $("yt-player") as HTMLIFrameElement | null;
  if (iframe) iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
  renderYtChoices();
}

export function renderYtChoices() {
  const box = $("yt-presets");
  const list = ytAllowed();
  box.innerHTML = "";
  for (const v of list) {
    const b = document.createElement("button");
    b.className = "yt-preset-btn" + (v.id === S.currentYtVideoId ? " active" : "");
    b.textContent = v.label || v.id;
    b.onclick = () => loadYtVideo(v.id);
    box.appendChild(b);
  }
  $("yt-empty-note").hidden = list.length > 0;
  $("yt-search-row").hidden = true; // só vídeos liberados pelo Pai&Mãe
  $("yt-file-warning").hidden = window.location.protocol !== "file:";
}


export function stopYtTimer() {
  const wasRunning = S.ytHandle !== null;
  if (S.ytHandle !== null) {
    clearInterval(S.ytHandle);
    S.ytHandle = null;
  }
  S.ytLastTick = 0;
  const iframe = $("yt-player") as HTMLIFrameElement | null;
  if (iframe) iframe.src = "about:blank"; // corta o áudio na hora
  // só grava se havia mesmo um cronômetro rodando: chamado também por
  // cleanupAll() ao trocar de perfil, depois que ACTIVE já é o novo aluno
  // mas antes de P ser recarregado — salvar incondicionalmente aqui gravava
  // o progresso do aluno anterior por baixo do id do aluno recém-selecionado.
  if (wasRunning) save();
}

export function requestFocusMode() {
  document.documentElement.requestFullscreen?.().catch(() => undefined);
}

export function leaveFocusMode() {
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => undefined);
}

export function openYoutube() {
  if (!S.P.day.goalMet || S.P.day.ytLeft <= 0) return;
  const fileMode = window.location.protocol === "file:";
  const playerWrap = $("yt-player-wrap");
  const fileWarning = $("yt-file-warning");
  playerWrap.hidden = fileMode;
  fileWarning.hidden = !fileMode;
  if (fileMode) ($("yt-player") as HTMLIFrameElement).src = "about:blank";
  show("screen-youtube");
  requestFocusMode();
  if (S.ytHandle !== null) clearInterval(S.ytHandle);
  S.ytHandle = null;
  S.ytLastTick = Date.now();
  const list = ytAllowed();
  const first = list.find(v => v.id === S.currentYtVideoId) ?? list[0];
  if (!fileMode && first) loadYtVideo(first.id); else renderYtChoices();
  const paint = () => {
    const mm = Math.floor(Math.max(0, S.P.day.ytLeft) / 60), ss = Math.max(0, S.P.day.ytLeft) % 60;
    $("yt-count").textContent = `${mm}:${String(ss).padStart(2, "0")}`;
  };
  paint();
  S.ytHandle = window.setInterval(() => {
    const now = Date.now();
    const elapsed = Math.floor((now - S.ytLastTick) / 1000);
    if (elapsed < 1) return;
    S.ytLastTick += elapsed * 1000;
    S.P.day.ytLeft = Math.max(0, S.P.day.ytLeft - elapsed);
    paint();
    save();
    if (S.P.day.ytLeft <= 0) { stopYtTimer(); leaveFocusMode(); hud(); renderHome(); show("screen-home"); }
  }, 250);
}


$("btn-youtube").onclick = () => openYoutube();

$("btn-youtube-close").onclick = () => { stopYtTimer(); leaveFocusMode(); renderHome(); show("screen-home"); };

$("btn-load-yt").onclick = () => {
  const inp = $("yt-url-input") as HTMLInputElement;
  const value = inp.value.trim();
  if (!value) return;
  const id = extractYoutubeId(value);
  if (id) {
    if (ytAllowed().some(v => v.id === id)) loadYtVideo(id);
    else inp.placeholder = "Esse vídeo não foi liberado pelo Pai&Mãe";
    inp.value = "";
    return;
  }
  inp.placeholder = "Esse vídeo não foi liberado pelo Pai&Mãe";
  inp.value = "";
};

$("btn-smart").onclick = () => startSmartPractice();

$("btn-mario-world").onclick = () => { window.location.href = "mario-world.html"; };


export function renderHomeVideoChoice() {
  const wrap = $("home-youtube-choice");
  wrap.hidden = !!S.ACTIVE.admin;
  if (S.ACTIVE.admin) return;
  const select = $("home-youtube-select") as HTMLSelectElement;
  const list = ytAllowed();
  select.innerHTML = "";
  for (const video of list) {
    const option = document.createElement("option");
    option.value = video.id;
    option.textContent = video.label || video.id;
    select.appendChild(option);
  }
  const saved = localStorage.getItem(ytChoiceKey(S.ACTIVE.id));
  S.currentYtVideoId = list.some(v => v.id === saved) ? saved : list[0]?.id ?? null;
  if (S.currentYtVideoId) select.value = S.currentYtVideoId;
  select.onchange = () => {
    S.currentYtVideoId = select.value || null;
    if (S.currentYtVideoId) localStorage.setItem(ytChoiceKey(S.ACTIVE.id), S.currentYtVideoId);
  };
}
