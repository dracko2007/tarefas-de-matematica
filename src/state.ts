// state.ts — gerado a partir de app.ts (divisão por área); veja README.
// Estado compartilhado do app: antes eram variáveis soltas no app.ts; ao dividir em módulos, ficam neste objeto.
// Os valores iniciais são definidos por initState() no app.ts (depois que todos os módulos carregaram).
import type { AnzanCfg, AnzanRun, AulaState, ChatMsg, ContestTab, DayState, FxParticle, LegacyProfState, LessonState, PreStartConfig, ProfAssessmentRecord, ProfSessionRecord, ProfTopicState, ProfileMeta, Progress, Registry, YtVideo } from "./types";
import type { Phase, Problem, Lesson } from "./core";
import type { SubjectId } from "./gen";
import type { ProfessorContext, ProfessorFetch, ProfessorStatus, AnswerLog, Assessment } from "./professorLLM";
import type { SpeechRecognizer } from "./speechModule";
import type { WhisperRecognizer } from "./whisperRecognizer";

export interface State {
  CURRENT_TRACK: string;
  REG: Registry;
  ACTIVE: ProfileMeta;
  P: Progress;
  serverSyncTimer: number | undefined;
  cloudTimers: Record<string, number>;
  registrySyncTimer: number | undefined;
  CURRENT_SUBJ: SubjectId;
  PHASES: Phase[];
  challengeTargetSec: number;
  currentScreen: string;
  histDepth: number;
  histSuppress: number;
  timerHandle: number | null;
  ytHandle: number | null;
  ytLastTick: number;
  currentYtVideoId: string | null;
  CURRENT_MAP_TIER: number;
  L: LessonState | null;
  countdownTimeoutHandle: number | null;
  AULA: AulaState | null;
  TAB_N: number;
  fxParticles: FxParticle[];
  fxAnimId: number | null;
  CONTINUOUS_STUDY_SEC: number;
  LAST_STUDY_END: number;
  breakTimerInterval: number | null;
  breakSecondsLeft: number;
  breakResumeCb: (() => void) | null;
  micRecognizer: SpeechRecognizer | WhisperRecognizer | null;
  exSteps: Problem["steps"];
  exIdx: number;
  exOnClose: (() => void) | null;
  CHAT: { topic: string | null; history: ChatMsg[] };
  AC: AnzanCfg;
  anzanTimers: number[];
  AR: AnzanRun | null;
  profRefillTimer: number | null;
  profRefillBusy: boolean;
  cloudMsg: string;
  cloudBusy: boolean;
  pinMode: string;
  pinCallback: (() => void) | null;
  contestTab: ContestTab;
  FOCUS_CAM_ENABLED: boolean;
  FOCUS_CAM_STREAM: MediaStream | null;
  focusCamLoopId: number | null;
  noFaceConsecutiveTicks: number;
  isGazeLost: boolean;
  facePresentTicks: number;
  FOCUS_DISTRACTIONS_COUNT: number;
  deferredPrompt: any;
}

export const S = {} as State;
