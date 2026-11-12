// rest.ts — gerado a partir de app.ts (divisão por área); veja README.
import { fanfare } from "./audio";
import { speak } from "./gen";
import { S } from "./state";
import { suggestedSessionMin } from "./home";
import { $, show } from "./ui";

/** Quem volta depois de um descanso longo (15 min+) não recebe a pausa obrigatória logo na 1ª lição. */
export function noteStudyStart() {
  if (S.LAST_STUDY_END && Date.now() - S.LAST_STUDY_END > 15 * 60_000) S.CONTINUOUS_STUDY_SEC = 0;
}


export function initContinuousTracker() {
  window.setInterval(() => {
    if (S.L || S.AR) {
      S.CONTINUOUS_STUDY_SEC++;
    }
  }, 1000);
}

initContinuousTracker();


export function shouldTakeBreak(): boolean {
  if (S.ACTIVE.admin) return false;
  const maxFocusSec = Math.max(10, suggestedSessionMin()) * 60;
  return S.CONTINUOUS_STUDY_SEC >= maxFocusSec;
}


export function openBreakScreen(onResume: () => void) {
  S.breakResumeCb = onResume;
  S.breakSecondsLeft = 300; // 5 minutos de pausa
  show("screen-break");
  updateBreakTimerDisplay();

  if (S.breakTimerInterval) clearInterval(S.breakTimerInterval);
  const resumeBtn = $("btn-break-resume") as HTMLButtonElement;
  const skipBtn = $("btn-break-skip") as HTMLButtonElement;
  resumeBtn.disabled = true;

  S.breakTimerInterval = window.setInterval(() => {
    S.breakSecondsLeft--;
    updateBreakTimerDisplay();
    if (S.breakSecondsLeft <= 0) {
      if (S.breakTimerInterval) clearInterval(S.breakTimerInterval);
      S.breakTimerInterval = null;
      resumeBtn.disabled = false;
      resumeBtn.textContent = "Continuar Estudos! 🚀";
      resumeBtn.classList.add("ready");
      fanfare();
      speak("Muito bem! Seu intervalo terminou e você já pode voltar aos estudos com a mente descansada.", "pt-BR");
    }
  }, 1000);

  resumeBtn.onclick = () => {
    if (S.breakTimerInterval) clearInterval(S.breakTimerInterval);
    S.breakTimerInterval = null;
    S.CONTINUOUS_STUDY_SEC = 0;
    const cb = S.breakResumeCb;
    S.breakResumeCb = null;
    cb?.();
  };

  skipBtn.onclick = () => {
    if (S.breakTimerInterval) clearInterval(S.breakTimerInterval);
    S.breakTimerInterval = null;
    S.CONTINUOUS_STUDY_SEC = 0;
    const cb = S.breakResumeCb;
    S.breakResumeCb = null;
    cb?.();
  };
}


export function updateBreakTimerDisplay() {
  const m = Math.floor(S.breakSecondsLeft / 60);
  const s = S.breakSecondsLeft % 60;
  const fmtTime = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  const display = $("break-timer-display");
  if (display) display.textContent = fmtTime;
  const prog = $("break-progress");
  if (prog) prog.style.width = `${((300 - S.breakSecondsLeft) / 300) * 100}%`;
  const resumeBtn = $("btn-break-resume") as HTMLButtonElement;
  if (resumeBtn && S.breakSecondsLeft > 0) {
    resumeBtn.textContent = `Descansando... (${fmtTime})`;
  }
}
