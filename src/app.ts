// app.ts — ponto de entrada: carrega os módulos (cada um liga seus botões ao ser carregado), define o estado inicial e abre a tela.
import { S, type State } from "./state";
import { SubjectId, buildPhases } from "./gen";
import { loadRegistry } from "./storage";
import { loadProgressWithSync } from "./sync";
import { SUBJ_KEY } from "./rules";
import { CHALLENGE_TARGET_KEY } from "./ui";
import "./storage";
import "./sync";
import "./rules";
import { $, fillProfileSelect, refreshSoundBtn, show } from "./ui";
import { renderHome } from "./home";
import "./youtube";
import "./lesson";
import "./aula";
import "./fx";
import "./rest";
import "./mic";
import "./converse";
import "./dash";
import "./anzan";
import "./professor";
import "./profiles";
import "./parent";
import { toggleFocusCam, updateFocusCamBtn } from "./focuscam";
import "./misc";
import { bootAuth } from "./login";

/** Valores iniciais do estado compartilhado (ver state.ts). */
function initState(): void {
  S.CURRENT_TRACK = "";
  S.REG = loadRegistry();
  S.ACTIVE = S.REG.profiles.find(p => p.id === S.REG.activeId) ?? S.REG.profiles[0];
  S.P = loadProgressWithSync(S.ACTIVE.id);
  S.serverSyncTimer = undefined as unknown as State["serverSyncTimer"];
  S.cloudTimers = {};
  S.registrySyncTimer = undefined as unknown as State["registrySyncTimer"];
  S.CURRENT_SUBJ = (localStorage.getItem(SUBJ_KEY) as SubjectId) || "math";
  S.PHASES = buildPhases(S.CURRENT_SUBJ);
  S.challengeTargetSec = Number(localStorage.getItem(CHALLENGE_TARGET_KEY)) || 0;
  S.currentScreen = "screen-home";
  S.histDepth = 0;
  S.histSuppress = 0;
  S.timerHandle = null;
  S.ytHandle = null;
  S.ytLastTick = 0;
  S.currentYtVideoId = null;
  S.CURRENT_MAP_TIER = 1;
  S.L = null;
  S.countdownTimeoutHandle = null;
  S.AULA = null;
  S.TAB_N = 2;
  S.fxParticles = [];
  S.fxAnimId = null;
  S.CONTINUOUS_STUDY_SEC = 0;
  S.LAST_STUDY_END = 0;
  S.breakTimerInterval = null;
  S.breakSecondsLeft = 300;
  S.breakResumeCb = null;
  S.micRecognizer = null;
  S.exSteps = [];
  S.exIdx = 0;
  S.exOnClose = null;
  S.CHAT = { topic: null, history: [] };
  S.AC = { op: "add", digits: 2, terms: 3, speedMs: 1500, rounds: 10 };
  S.anzanTimers = [];
  S.AR = null;
  S.profRefillTimer = null;
  S.profRefillBusy = false;
  S.cloudMsg = "";
  S.cloudBusy = false;
  S.pinMode = "unlock";
  S.pinCallback = null;
  S.contestTab = "week";
  S.FOCUS_CAM_ENABLED = localStorage.getItem("focus_cam_enabled") === "1";
  S.FOCUS_CAM_STREAM = null;
  S.focusCamLoopId = null;
  S.noFaceConsecutiveTicks = 0;
  S.isGazeLost = false;
  S.facePresentTicks = 0;
  S.FOCUS_DISTRACTIONS_COUNT = 0;
  S.deferredPrompt = null;
}
initState();


/* ---------------- boot ---------------- */
$("btn-focus-cam-toggle").onclick = () => toggleFocusCam();

updateFocusCamBtn();

fillProfileSelect();

refreshSoundBtn();

renderHome();

show("screen-home");
bootAuth();
