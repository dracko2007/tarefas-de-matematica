// types.ts — gerado a partir de app.ts (divisão por área); veja README.
import { AnswerLog, Assessment } from "./professorLLM";
import { Lesson, Phase, Problem } from "./core";


/* ---------------- perfis e estado persistente ---------------- */
export interface DayState {
  key: string; xpToday: number;
  errorsToday: number; minutesToday: number; goalMet: boolean; ytLeft: number; // ytLeft em segundos
  secondsToday?: number;   // tempo de estudo do dia em segundos (minutesToday sai daqui)
  xpTraining?: number;     // XP de treino/reforço já pago hoje (tem teto diário)
  topicRuns?: Record<string, number>; // quantas vezes o tópico foi treinado hoje (cada repetição paga menos)
}

export interface Progress {
  xp: number;                              // XP efetivo (banca de prêmios)
  stars: Record<string, number>;           // phaseId -> 0..3
  bestTime: Record<string, number>;        // phaseId -> melhor tempo total (s)
  mastery: Record<string, { a: number; c: number }>;
  day: DayState;
  history: Record<string, number>;         // dataKey -> XP efetivo ganho no dia
  historyStats: Record<string, { e: number; m: number }>; // dataKey -> erros/minutos estudados
  log: { tid: string; ok: 0 | 1; dt: number; ts: number; qid?: string; chosen?: string; first?: boolean }[]; // últimas respostas (tutor)
  srs: Record<string, { due: string; streak: number; lastReviewKey?: string }>; // revisão espaçada por tópico
  missed: { qid: string; tid: string; due: string }[]; // erros aguardando revisão entre sessões
  resetAt?: number;   // quando o perfil foi zerado de propósito (a nuvem não ressuscita o que veio antes)
  updatedAt?: number; // carimbo de gravação — resolve conflitos ao sincronizar com o servidor
  tiers?: Record<string, number>;          // chave `${subj}_g${grade}` -> 1 | 2 | 3
  redeemedMin?: number;                    // minutos de celular já usados (resgatados pelos pais)
  redemptions?: { ts: number; min: number }[]; // histórico de resgates, mais recente primeiro
  /** sugestão do teste de nivelamento, à espera dos pais (Painel Pai&Mãe → aceitar ou ignorar) */
  /** onde o aluno parou: a tela inicial oferece "Continuar" (vale em qualquer aparelho, pela nuvem) */
  lastPos?: { subj: string; grade: number; tier: number; phaseId: string; ts: number };
  placement?: { ts: number; grade: number; track: string; passed: string[]; tested: number };
  unlockAll?: boolean;                     // se true, desbloqueia todas as fases e níveis do mapa
  aulas?: Record<string, number>;          // topicId -> quando a aula foi concluída (a 1ª fase do tópico abre pela aula)
  professor?: {
    grade: number;
    states: Record<string, ProfTopicState>;
    sessions: ProfSessionRecord[];
    assessments: ProfAssessmentRecord[];
    /** séries liberadas à mão no Painel Pai&Mãe, além das que o desempenho abriu */
    unlockedGrades?: number[];
  };
}

/** Nível contínuo [1,3] do Professor Virtual, por chave `${série}:${tópico}`.
 *  `earnedCap` é o teto CONQUISTADO: a idade dá o ponto de partida, o desempenho
 *  comprovado levanta o teto — e ele não some quando o app fecha. */
export interface ProfTopicState { level: number; streak: number; earnedCap: number }

export interface ProfSessionRecord { grade: number; topicIndex: number; level: number; accuracyPct: number; avgTimeSec: number; ts: number }

/** Uma avaliação de fim de sessão, guardada para o pai consultar depois. */
export interface ProfAssessmentRecord {
  ts: number; grade: number; topicIndex: number; topic: string;
  accuracyPct: number; avgTimeSec: number; targetSec: number;
  verdict: Assessment["verdict"]; levelStart: number; levelEnd: number;
  aiCount: number; bankCount: number;
}

/** Formato antigo (chave = série, dificuldade inteira): migrado ao carregar. */
export interface LegacyProfState { topicIndex?: number; difficulty?: number; streak?: number; level?: number; earnedCap?: number }

export interface ProfileMeta { id: string; name: string; admin?: boolean; color: string; age?: number; birth?: string }

export interface YtVideo { id: string; label: string }

export interface Registry { profiles: ProfileMeta[]; activeId: string; pinHash?: string; recoveryHash?: string; updatedAt?: number; deleted?: string[]; goals?: Record<string, number>; autoGoals?: Record<string, boolean>; ytAllowed?: YtVideo[]; accounts?: Record<string, { username: string }> }


/* ---------------- LIÇÃO ---------------- */
export interface LessonState {
  phase: Phase | null;
  practiceTopicId: string | null;
  queue: Problem[];
  qi: number;
  hearts: number;
  heartsMax?: number;
  /** teste de nivelamento: tópicos testados e acertos por fase (id da fase → {a: respondidas, c: certas}) */
  placement?: { plan: string[]; results: Record<string, { a: number; c: number }> };
  mistakes: number;
  attempts: number;
  firstTryCorrect: number;
  qStart: number;
  times: number[];
  pendingRequeue: Problem | null;
  startWall: number;
  plannedTotal: number;    // total fixo de questões planejadas (não muda com retentativas)
  failedOnce: Set<string>; // ids já errados nesta lição (evita contar reacerto como acerto de 1ª)
  // Professor Virtual: preenchidos só em `__professor:` — regulam a dificuldade
  // dentro da própria sessão (acertou rápido → sobe um pouco, nunca ao extremo)
  // e alimentam a avaliação de fim de sessão.
  profLevel?: number;
  profSessionStartLevel?: number;
  /** Teto efetivo da sessão: idade OU teto conquistado, o que for maior. */
  profCap?: number;
  /** Teto conquistado que valia no começo da sessão. */
  profEarnedCap?: number;
  profGrade?: number;
  profTopicIndex?: number;
  profTopic?: string;
  profAge?: number;
  /** Uma linha por resposta: é disto que sai a avaliação do fim da sessão. */
  profAnswers?: AnswerLog[];
}

export interface PreStartConfig {
  title: string;
  subtitle: string;
  qCount: number;
  tier: number;
  /** vidas da sessão; 0 = treino sem vidas (o item some do modal). Padrão: 5. */
  lives?: number;
  onConfirm: () => void;
  onCancel?: () => void;
  /** se presente, mostra o botão "Rever a aula" */
  onReview?: () => void;
}


/* ---------------- AULA: ensinar antes de exercitar ---------------- */
export interface AulaState { topicId: string; lesson: Lesson; idx: number; onStart: (() => void) | null; onExit: () => void }


/* ---------------- EFEITOS VISUAIS (CONFETES E ANIMAÇÕES) ---------------- */
export interface FxParticle { x: number; y: number; vx: number; vy: number; size: number; color: string; alpha: number; rot: number; vRot: number }

/* ---------------- MODO "CONVERSE COMIGO" (chat livre com IA) ---------------- */
export interface ChatMsg { role: "user" | "bot"; text: string }


export interface AnzanCfg { op: "add" | "sub" | "mul" | "mix"; digits: number; terms: number; speedMs: number; rounds: number }


/* --- execução do anzan --- */
export interface AnzanRun { round: number; correct: number; times: number[]; log: string[]; currentAnswer?: number; entry?: string; askedAt?: number; startWall: number }


export type ContestTab = "week" | "month";
