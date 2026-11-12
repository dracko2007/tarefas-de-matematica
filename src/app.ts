// app.ts — motor do jogo: fases, vidas, timer, avaliação, anzan, matérias, campeonato e tutor
import {
  buildPhases, topicName, topicLesson, migratePhaseKey, SUBJECTS, ensureProblems, speak, isTrail, gradePhasesFor,
  type SubjectId,
} from "./gen";
import { type Lesson, type Phase, type Problem, deferred, stripTags } from "./core";
import { TABUADA_DO } from "./subjects/tabuada";
import { apiFetch, BACKEND_ENABLED } from "./backend";
import * as cloud from "./cloud";
import { mergeProgress, mergeRegistry } from "./merge";
import { SpeechRecognizer } from "./speechModule";
import { PronunciationDetector } from "./pronunciationDetector";
import {
  fetchProfessorExercises, fetchProfessorStatus, composeQueue, toProblems, targetTimeSecFor,
  updateLevelAfterAnswer, computeNextLevel, tierOf, effectiveCap, earnedCapAfterSession,
  buildAssessment, gradeGate, gradeForAge, TOPICS_PER_GRADE, SESSION_SIZES, DEFAULT_SESSION_SIZE,
  type ProfessorContext, type ProfessorFetch, type ProfessorStatus,
  type AnswerLog, type Assessment
} from "./professorLLM";
import { maxLevelForAge, typicalAgeFor } from "./professorRules.js";
import { CURRICULUM } from "./curriculum";

/* ---------------- perfis e estado persistente ---------------- */
interface DayState {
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
interface ProfSessionRecord { grade: number; topicIndex: number; level: number; accuracyPct: number; avgTimeSec: number; ts: number }
/** Uma avaliação de fim de sessão, guardada para o pai consultar depois. */
interface ProfAssessmentRecord {
  ts: number; grade: number; topicIndex: number; topic: string;
  accuracyPct: number; avgTimeSec: number; targetSec: number;
  verdict: Assessment["verdict"]; levelStart: number; levelEnd: number;
  aiCount: number; bankCount: number;
}
/** Formato antigo (chave = série, dificuldade inteira): migrado ao carregar. */
interface LegacyProfState { topicIndex?: number; difficulty?: number; streak?: number; level?: number; earnedCap?: number }
export interface ProfileMeta { id: string; name: string; admin?: boolean; color: string; age?: number; birth?: string }
interface YtVideo { id: string; label: string }
interface Registry { profiles: ProfileMeta[]; activeId: string; pinHash?: string; recoveryHash?: string; updatedAt?: number; deleted?: string[]; goals?: Record<string, number>; autoGoals?: Record<string, boolean>; ytAllowed?: YtVideo[] }
// vídeos verificados (oEmbed) que vêm liberados de fábrica
const YT_SEED: YtVideo[] = [
  { id: "MEmU-VGM62M", label: "🐰 Turma da Mônica — maratona" },
  { id: "8b8MX2TpCaQ", label: "🎩 Bita e os Animais" },
  { id: "4mJPGnmASG8", label: "🎵 Mundo Bita — 60 min" },
];
const YT_LEGACY_BAD = ["m6lQ_55u6Q0", "3Q8xYk6Q74g", "gB_bIq04zD0", "8W2gSj8Z8L8", "rK2qU_Vj_hU"];

const REG_KEY = "shougaku_profiles_v1";
const LEGACY_KEY = "shougaku_math_v1";
const progKey = (id: string) => `shougaku_prog_${id}`;
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
function dateKeyOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function addDaysKey(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, m - 1, d + days);
  return dateKeyOf(dt);
}

function loadRegistry(): Registry {
  try {
    const raw = localStorage.getItem(REG_KEY);
    if (raw) {
      const reg = JSON.parse(raw) as Registry;
      if (reg.profiles?.length) {
        reg.goals ??= {};
        reg.autoGoals ??= {};
        if (!reg.profiles.some(p => p.admin)) {
          reg.profiles.push({ id: "admin", name: "Pai&Mãe", admin: true, color: "#1971c2" });
        }
        const existing = Array.isArray(reg.ytAllowed)
          ? reg.ytAllowed.filter(v => v && typeof v.id === "string" && !YT_LEGACY_BAD.includes(v.id))
          : [];
        reg.ytAllowed = [...YT_SEED, ...existing].filter((v, i, all) => all.findIndex(x => x.id === v.id) === i);
        return reg;
      }
    }
  } catch { /* segue para defaults */ }
  // migra progresso antigo para o primeiro perfil de aluno
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (legacy) localStorage.setItem(progKey("kid1"), legacy);
  localStorage.removeItem(LEGACY_KEY);
  const reg: Registry = {
    profiles: [
      { id: "kid1", name: "Aluno", color: "#2f9e44" },
      { id: "admin", name: "Pai&Mãe", admin: true, color: "#1971c2" },
    ],
    activeId: "kid1",
    goals: {},
    autoGoals: {},
    ytAllowed: [...YT_SEED],
  };
  saveRegistry(reg);
  return reg;
}
function saveRegistry(reg: Registry) { try { localStorage.setItem(REG_KEY, JSON.stringify(reg)); } catch { /* noop */ } }
function syncRegistryWithServer() {
  apiFetch(`/api/students`).then(res => res.ok ? res.json() : null).then(serverReg => {
    if (!serverReg || !Array.isArray(serverReg.profiles)) return;
    const localById = new Map(REG.profiles.map(p => [p.id, p]));
    let updated = false;
    for (const sp of serverReg.profiles) {
      const local = localById.get(sp.id);
      if (!local) {
        REG.profiles.push(sp);
        updated = true;
        continue;
      }
      // Navegador com dados limpos: recupera a data de nascimento do servidor
      // em vez de voltar a chutar a idade do aluno.
      if (!local.birth && typeof sp.birth === "string" && sp.birth) {
        local.birth = sp.birth;
        updated = true;
      }
    }
    if (serverReg.goals && typeof serverReg.goals === "object") {
      Object.assign(REG.goals ??= {}, serverReg.goals);
      updated = true;
    }
    if (serverReg.autoGoals && typeof serverReg.autoGoals === "object") {
      Object.assign(REG.autoGoals ??= {}, serverReg.autoGoals);
      updated = true;
    }
    if (updated) {
      saveRegistry(REG);
    }
  }).catch(() => { /* servidor offline */ });
}

let REG = loadRegistry();
let ACTIVE = REG.profiles.find(p => p.id === REG.activeId) ?? REG.profiles[0];
if (typeof window !== "undefined") window.setTimeout(syncRegistryWithServer, 500);

function freshDay(): DayState {
  return { key: todayKey(), xpToday: 0, errorsToday: 0, minutesToday: 0, secondsToday: 0, xpTraining: 0, goalMet: false, ytLeft: 0 };
}
function normalizeDay(d: Partial<DayState> | undefined): DayState {
  return {
    key: d?.key ?? todayKey(), xpToday: d?.xpToday ?? 0,
    errorsToday: d?.errorsToday ?? 0, minutesToday: d?.minutesToday ?? 0,
    secondsToday: d?.secondsToday ?? (d?.minutesToday ?? 0) * 60, xpTraining: d?.xpTraining ?? 0, topicRuns: d?.topicRuns ?? {}, goalMet: !!d?.goalMet, ytLeft: d?.ytLeft ?? 0,
  };
}
function emptyProgress(): Progress {
  return { xp: 0, stars: {}, bestTime: {}, mastery: {}, day: freshDay(), history: {}, historyStats: {}, log: [], srs: {}, missed: [], tiers: {}, unlockAll: false, aulas: {} };
}
/** O bloco do Professor Virtual vem do disco: o formato antigo pode não ter
 *  `assessments` (avaliações) nem `earnedCap` — este último é migrado por
 *  tópico em `getProfState`. */
function normalizeProfessor(saved: Progress["professor"]): NonNullable<Progress["professor"]> {
  const out: NonNullable<Progress["professor"]> = { grade: 1, states: {}, sessions: [], assessments: [], unlockedGrades: [] };
  if (!saved || typeof saved !== "object") return out;
  out.grade = Number(saved.grade) || 1;
  if (saved.states && typeof saved.states === "object") out.states = saved.states;
  if (Array.isArray(saved.sessions)) out.sessions = saved.sessions;
  if (Array.isArray(saved.assessments)) out.assessments = saved.assessments;
  if (Array.isArray(saved.unlockedGrades)) {
    out.unlockedGrades = saved.unlockedGrades.map(Number).filter(g => g >= 1 && g <= 12);
  }
  return out;
}
/** Estrelas e recordes gravados com o id posicional antigo de fase passam
 *  para o id estável (o id do tópico); se os dois existirem, vale o melhor. */
function migratePhaseRecords(p: Progress) {
  const stars: Record<string, number> = {};
  for (const [k, v] of Object.entries(p.stars)) {
    const id = migratePhaseKey(k);
    stars[id] = Math.max(stars[id] ?? 0, v);
  }
  const best: Record<string, number> = {};
  for (const [k, v] of Object.entries(p.bestTime)) {
    const id = migratePhaseKey(k);
    best[id] = Math.min(best[id] ?? Infinity, v);
  }
  p.stars = stars;
  p.bestTime = best;
}
function loadProgress(id: string): Progress {
  const base = emptyProgress();
  try {
    const raw = localStorage.getItem(progKey(id));
    if (raw) {
      const saved = JSON.parse(raw) as Partial<Progress>;
      base.xp = Number(saved.xp) || 0;
      base.stars = (saved.stars && typeof saved.stars === "object") ? saved.stars : {};
      base.bestTime = (saved.bestTime && typeof saved.bestTime === "object") ? saved.bestTime : {};
      base.mastery = (saved.mastery && typeof saved.mastery === "object") ? saved.mastery : {};
      base.history = (saved.history && typeof saved.history === "object") ? saved.history : {};
      base.historyStats = (saved.historyStats && typeof saved.historyStats === "object") ? saved.historyStats : {};
      base.log = Array.isArray(saved.log) ? saved.log : [];
      base.srs = (saved.srs && typeof saved.srs === "object") ? saved.srs : {};
      base.missed = Array.isArray(saved.missed) ? saved.missed : [];
      base.tiers = (saved.tiers && typeof saved.tiers === "object") ? saved.tiers : {};
      base.unlockAll = !!saved.unlockAll;
      base.redeemedMin = Number(saved.redeemedMin) || 0;
      base.redemptions = Array.isArray(saved.redemptions) ? saved.redemptions : [];
      base.updatedAt = Number(saved.updatedAt) || 0;
      base.resetAt = Number(saved.resetAt) || undefined;
      if (saved.day && typeof saved.day === "object") base.day = saved.day as DayState;
      // Sem esta linha o bloco do Professor Virtual era descartado a cada
      // recarga: nível, teto conquistado e avaliações não sobreviviam.
      base.professor = normalizeProfessor(saved.professor);
      base.aulas = (saved.aulas && typeof saved.aulas === "object") ? saved.aulas : {};
      migratePhaseRecords(base);
    }
  } catch { /* progresso corrompido: comeca do zero em vez de tela em branco */ }
  rolloverDay(base);
  return base;
}
function pruneLogForSpace(prog: Progress) {
  if (prog.log.length > 200) prog.log = prog.log.slice(-200);
  if (prog.missed && prog.missed.length > 30) prog.missed = prog.missed.slice(0, 30);
}
function persistProgress(id: string, prog: Progress): boolean {
  try {
    localStorage.setItem(progKey(id), JSON.stringify(prog));
    return true;
  } catch (e) {
    // Cota de armazenamento estourada: poda o histórico e tenta de novo antes
    // de desistir, e avisa na tela em vez de perder o progresso em silêncio.
    pruneLogForSpace(prog);
    try {
      localStorage.setItem(progKey(id), JSON.stringify(prog));
      return true;
    } catch (e2) {
      console.error("Não foi possível salvar o progresso:", e2);
      const fb = document.getElementById("q-feedback");
      if (fb) { fb.textContent = "⚠️ Não consegui salvar seu progresso agora (armazenamento cheio)."; fb.hidden = false; }
      return false;
    }
  }
}
function saveKidProgress(id: string, prog: Progress) {
  persistProgress(id, prog);
  if (ACTIVE.id === id) P = prog;
}
function getGradeTier(subj: SubjectId, grade: number): number {
  if (P.unlockAll) return 3;
  P.tiers ??= {};
  return P.tiers[`${subj}_g${grade}`] ?? 1;
}
function setGradeTier(subj: SubjectId, grade: number, tier: number) {
  P.tiers ??= {};
  P.tiers[`${subj}_g${grade}`] = Math.min(3, Math.max(1, tier));
  save();
}
// virada de dia: arquiva XP/erros/minutos do dia e libera celular/congelamento/meta
function rolloverDay(p: Progress) {
  const t = todayKey();
  if (p.day?.key !== t) {
    if (p.day?.key) {
      p.history[p.day.key] = p.day.xpToday;
      p.historyStats[p.day.key] = { e: p.day.errorsToday ?? 0, m: p.day.minutesToday ?? 0 };
    }
    // Teto de 1h de crédito acumulado: sem isso, bater a meta vários dias sem
    // assistir acumulava horas sem limite e liberava tudo de uma vez.
    const carryYoutube = Math.min(3600, (p.day?.ytLeft ?? 0) + (p.day?.goalMet ? 3600 : 0));
    p.day = freshDay();
    p.day.ytLeft = carryYoutube;
  } else {
    p.day = normalizeDay(p.day);
  }
}

let P = loadProgressWithSync(ACTIVE.id);
function save() {
  rolloverDay(P); // app aberto depois da meia-noite: arquiva o dia anterior
  P.updatedAt = Date.now();
  persistProgress(ACTIVE.id, P);
  pushServerProgress(ACTIVE.id, P);
}

/* backup no servidor local (server.js): best-effort, nunca bloqueia o app se
   o backend estiver desligado. Resolve conflito por updatedAt mais recente. */
let serverSyncTimer: number | undefined;
function pushServerProgress(id: string, prog: Progress, allowReset = false) {
  clearTimeout(serverSyncTimer);
  serverSyncTimer = window.setTimeout(() => {
    apiFetch(`/api/progress/${encodeURIComponent(id)}`, {
      method: "POST",
      headers: allowReset ? { "Content-Type": "application/json", "X-Allow-Reset": "1" } : { "Content-Type": "application/json" },
      body: JSON.stringify(prog),
    }).catch(() => { /* backend desligado: progresso continua seguro no localStorage */ });
  }, 1500);
  cloudPushProgress(id, prog);
}

let cloudTimers: Record<string, number> = {};
/** Nuvem (Firestore): gravação com intervalo maior, para não gastar cota a cada resposta. */
function cloudPushProgress(id: string, prog: Progress) {
  if (!cloud.familyCode()) return;
  clearTimeout(cloudTimers[id]);
  cloudTimers[id] = window.setTimeout(() => {
    cloud.cloudPut("progress", id, JSON.stringify(prog), prog.updatedAt ?? Date.now()).catch(() => { /* sem rede: tenta na próxima gravação */ });
  }, 4000);
}
async function pullServerProgress(id: string): Promise<Progress | null> {
  try {
    const res = await apiFetch(`/api/progress/${encodeURIComponent(id)}`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data && typeof data === "object" && !Array.isArray(data)) return data as Progress;
  } catch { /* servidor offline: segue só com localStorage */ }
  return null;
}
function reconcileWithServer(id: string) {
  pullServerProgress(id).then((server) => {
    if (!server) return;
    const localUpdated = Number((ACTIVE.id === id ? P : loadProgress(id)).updatedAt) || 0;
    const serverUpdated = Number(server.updatedAt) || 0;
    if (serverUpdated <= localUpdated) return;
    // Servidor tem versão mais nova (ex.: trocou de aparelho) — adota e persiste local.
    const merged: Progress = { ...emptyProgress(), ...server, professor: normalizeProfessor(server.professor) };
    migratePhaseRecords(merged);
    rolloverDay(merged);
    persistProgress(id, merged);
    if (ACTIVE.id === id) {
      P = merged;
      hud();
      if (!L && !AR) renderHome();
    }
  });
}
function loadProgressWithSync(id: string): Progress {
  const local = loadProgress(id);
  reconcileWithServer(id);
  return local;
}
function saveActiveMeta() {
  REG.updatedAt = Date.now();
  saveRegistry(REG);
  pushRegistryToServer();
}

/* A data de nascimento calibra a dificuldade do Professor Virtual: se ela só
   existir no localStorage, limpar os dados do navegador apaga a calibragem.
   Best-effort e com debounce, igual ao backup de progresso. */
let registrySyncTimer: number | undefined;
function pushRegistryToServer() {
  clearTimeout(registrySyncTimer);
  registrySyncTimer = window.setTimeout(() => {
    apiFetch(`/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(REG),
    }).catch(() => { /* backend desligado: perfis continuam no localStorage */ });
    if (cloud.familyCode()) cloud.cloudPut("registry", "main", JSON.stringify(REG), REG.updatedAt ?? Date.now()).catch(() => { /* sem rede */ });
  }, 1500);
}

/* regras de XP/prêmio/meta */
const XP_PER_HOUR = 1000; // 1000 XP = 1 hora de celular
const DEFAULT_GOAL_XP = 150;
const YT_REWARD_SEC = 3600;
/** Minutos de celular disponíveis: 1.000 XP = 1 h, menos o que os pais já resgataram. */
function phoneMinutes(p: Progress = P): number {
  return Math.max(0, Math.floor(p.xp / XP_PER_HOUR) * 60 - (p.redeemedMin ?? 0));
}
/** Meta = o que uma sessão ideal rende: minutos da sessão (pela idade) × ~3 questões/min × 10 XP × 0,8.
 *  Não depende da velocidade da criança (antes, quem demorava mais ganhava meta maior). */
function autoDailyGoalFor(pr: ProfileMeta, _kp: Progress): number {
  const sessionMin = Math.min(25, Math.max(10, Math.round(ageOf(pr) * 2.5)));
  return Math.max(100, Math.round((sessionMin * 24) / 10) * 10);
}
function dailyGoalFor(pr: ProfileMeta, kp: Progress): number {
  if (REG.autoGoals?.[pr.id] !== false) return autoDailyGoalFor(pr, kp);
  return REG.goals?.[pr.id] ?? DEFAULT_GOAL_XP;
}
function dailyGoal(): number {
  return dailyGoalFor(ACTIVE, P);
}
/** XP pago por treino/reforço/Anzan/conversa (e por refazer fase já conquistada) tem teto por dia:
 *  sem ele dava para "fabricar" celular repetindo a tabuada do 1. A 1ª conquista de uma fase não tem teto. */
const TRAINING_XP_CAP = 200;
/** Devolve o XP realmente creditado (pode ser menor que `n` por causa do teto). */
function addXp(n: number, source: "fase" | "treino" = "fase", topicKey?: string): number {
  if (ACTIVE.admin || n <= 0) return 0;
  if (source === "treino") {
    if (topicKey) {
      // retorno decrescente: 1ª vez do dia 100%, 2ª 50%, 3ª em diante 25%
      const runs = (P.day.topicRuns ??= {})[topicKey] ?? 0;
      P.day.topicRuns[topicKey] = runs + 1;
      n = Math.round(n * Math.max(0.25, 1 / 2 ** runs));
    }
    n = Math.min(n, Math.max(0, TRAINING_XP_CAP - (P.day.xpTraining ?? 0)));
    P.day.xpTraining = (P.day.xpTraining ?? 0) + n;
  }
  P.xp += n;
  P.day.xpToday += n;
  if (!P.day.goalMet && P.day.xpToday >= dailyGoal()) {
    P.day.goalMet = true;
    if (P.day.ytLeft <= 0) P.day.ytLeft = YT_REWARD_SEC;
    fanfare();
  }
  return n;
}
/** Soma tempo de estudo em segundos; os minutos do dia saem do total (sessões curtas não zeram mais). */
function addStudySeconds(sec: number) {
  P.day.secondsToday = (P.day.secondsToday ?? 0) + Math.max(0, Math.round(sec));
  P.day.minutesToday = Math.round(P.day.secondsToday / 60);
  P.historyStats[P.day.key] = { e: P.day.errorsToday, m: P.day.minutesToday };
}
function resetProfile(id: string) {
  // Zerar é intencional: o carimbo resetAt impede que a nuvem/servidor devolvam o que veio antes.
  const empty = emptyProgress();
  empty.resetAt = empty.updatedAt = Date.now();
  persistProgress(id, empty);
  pushServerProgress(id, empty, true);
  if (id === ACTIVE.id) P = loadProgress(id);
}

/* tutor: registra cada resposta e agenda revisão espaçada (1, 2, 4, 7, 15 dias) */
const SRS_INTERVALS = [1, 2, 4, 7, 15];
function recordAnswer(tid: string, ok: boolean, dt: number, qid?: string, chosen?: string) {
  const m = P.mastery[tid] ?? { a: 0, c: 0 };
  m.a++; if (ok) m.c++;
  P.mastery[tid] = m;
  const wasFailedBefore = !!(qid && L?.failedOnce?.has(qid));
  P.log.push({ tid, ok: ok ? 1 : 0, dt: Math.round(dt * 10) / 10, ts: Date.now(), qid, chosen, first: !wasFailedBefore });
  if (P.log.length > 800) P.log.splice(0, P.log.length - 800);
  const today = todayKey();
  const s = P.srs[tid] ?? { due: today, streak: 0, lastReviewKey: "" };
  if (ok) {
    // Avança o intervalo no máximo 1x por dia por tópico: sem isso, 50 questões
    // do mesmo tópico numa única fase levavam o streak a 50 e agendavam a
    // próxima revisão para daqui a 15 dias na mesma sessão (SRS inflado).
    if (s.lastReviewKey !== today) {
      s.streak++;
      s.due = addDaysKey(today, SRS_INTERVALS[Math.min(s.streak - 1, SRS_INTERVALS.length - 1)]);
      s.lastReviewKey = today;
    }
  } else {
    s.streak = 0;
    s.due = today;
    s.lastReviewKey = today;
  }
  P.srs[tid] = s;
}
// Limiar único de "ponto fraco": usado aqui, no dashboard e no painel dos pais
// (antes cada lugar tinha um limiar diferente, e o dashboard nem tinha piso de
// acerto — mostrava tópicos com 93% de acerto como "pontos para praticar").
function isWeakMastery(m: { a: number; c: number }): boolean {
  return m.a >= 4 && m.c / m.a < 0.75;
}
function weakTopicIds(limit = 3): string[] {
  return Object.entries(P.mastery)
    .filter(([, m]) => isWeakMastery(m))
    .sort((x, y) => x[1].c / x[1].a - y[1].c / y[1].a)
    .slice(0, limit)
    .map(([tid]) => tid);
}

/* fila de revisão persistente: todo erro fica agendado para a próxima sessão
   de Treino Inteligente, em vez de ser descartado ao fechar a lição */
const MISSED_CAP = 60;
function pushMistake(q: Problem) {
  if (q.id.startsWith("professor-")) return; // questão avulsa: não dá para reencontrá-la depois
  P.missed = (P.missed ?? []).filter(m => m.qid !== q.id);
  P.missed.unshift({ qid: q.id, tid: q.topicId, due: todayKey() });
  if (P.missed.length > MISSED_CAP) P.missed.length = MISSED_CAP;
}
function clearMistake(qid: string) {
  if (P.missed?.length) P.missed = P.missed.filter(m => m.qid !== qid);
}
/** O id é `${idDaFase}:${n}`: só a fase dessa questão é gerada (antes varria o banco inteiro). */
function findProblemById(qid: string): Problem | null {
  const i = qid.lastIndexOf(":");
  if (i < 0) return null;
  const phaseId = qid.slice(0, i);
  for (const subj of SUBJECTS) {
    for (const t of [1, 2, 3]) {
      const ph = buildPhases(subj.id, t).find(p => p.id === phaseId);
      if (ph) return ensureProblems(ph).find(p => p.id === qid) ?? null;
    }
  }
  return null;
}

function buildSmartQueue(pool: Problem[]): Problem[] {
  const QUEUE_TARGET = 10;
  const today = todayKey();
  const missedDue = (P.missed ?? []).filter(m => m.due <= today).slice(0, 4);
  const out: Problem[] = [];
  for (const m of missedDue) {
    const found = findProblemById(m.qid);
    if (found) out.push(found);
    else clearMistake(m.qid); // id que não existe mais (ex.: questão avulsa do Professor Virtual)
  }

  const weak = shuffle(weakTopicIds());
  const due = shuffle(
    Object.entries(P.srs)
      .filter(([tid, s]) => !weak.includes(tid) && s.due <= today && (P.mastery[tid]?.a ?? 0) >= 5)
      .map(([tid]) => tid)
  );

  const grabByTopic = (tids: string[], target: number) => {
    let remaining = [...tids];
    let tries = 0;
    while (out.length < target && remaining.length && tries < 40) {
      const tid = remaining[tries % remaining.length];
      const cand = shuffle(pool.filter(q => q.topicId === tid && !out.includes(q)))[0];
      if (cand) out.push(cand);
      else remaining = remaining.filter(t => t !== tid);
      tries++;
    }
  };

  grabByTopic(weak, Math.min(QUEUE_TARGET, out.length + 6));
  grabByTopic(due, QUEUE_TARGET);
  if (out.length < QUEUE_TARGET) grabByTopic(shuffle(Object.keys(P.mastery)), QUEUE_TARGET);
  if (out.length < 4) {
    for (const q of shuffle(pool)) { if (out.length >= 4) break; if (!out.includes(q)) out.push(q); }
  }
  return shuffle(out);
}

/* ---------------- banco de fases por matéria ---------------- */
const SUBJ_KEY = "shougaku_subject_v1";
let CURRENT_SUBJ: SubjectId = (localStorage.getItem(SUBJ_KEY) as SubjectId) || "math";
let PHASES: Phase[] = buildPhases(CURRENT_SUBJ);
function totalQuestions(phases: Phase[]): number {
  return phases.reduce((s, ph) => s + (ph.qpp || ph.problems.length), 0);
}

// buildPhases agora é memoizado e não gera problemas antecipadamente (só monta
// o esqueleto das fases), então contar fases de todas as matérias é barato.
const ALL_PHASES_TOTAL = SUBJECTS.reduce((s, def) => s + buildPhases(def.id).length, 0);

/* ---------------- som (efeitos + tom de estudo 40 Hz binaural) ---------------- */
const SOUND_KEY = "shougaku_sound_v1";
let soundOn = localStorage.getItem(SOUND_KEY) !== "0";
let audioCtx: AudioContext | null = null;
let gammaNodes: { oscs: OscillatorNode[] } | null = null;
function actx(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === "suspended") void audioCtx.resume();
  return audioCtx;
}
function beep(freq: number, dur = 0.12, type: OscillatorType = "sine", vol = 0.15) {
  if (!soundOn) return;
  try {
    const ac = actx();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination);
    o.start(); o.stop(ac.currentTime + dur);
  } catch { /* áudio indisponível */ }
}
// 40 Hz: batimento binaural (200 Hz à esquerda, 240 Hz à direita). Frequência com
// base científica real (MIT/gamma); 432/528 Hz não têm evidência — ficam de fora.
function warmUpAudio() {
  // Chama dentro do próprio clique do usuário (não depois da contagem
  // regressiva): navegadores restritos (Safari/iOS) só liberam áudio se o
  // AudioContext for criado/retomado no mesmo gesto — antes o tom de 40Hz
  // podia ficar mudo em silêncio, sem nenhum aviso.
  try { actx(); } catch { /* áudio indisponível neste navegador */ }
}
function setGammaIndicator(on: boolean) {
  for (const el of document.querySelectorAll<HTMLElement>(".gamma-indicator")) el.hidden = !on;
}
const GAMMA_KEY = "shougaku_gamma_v1";
let gammaOn = localStorage.getItem(GAMMA_KEY) === "1"; // tom de 40 Hz: desligado por padrão
function startGamma() {
  if (!soundOn || !gammaOn || gammaNodes) return;
  try {
    const ac = actx();
    const master = ac.createGain(); master.gain.value = 0.06; master.connect(ac.destination);
    const oscs = [200, 240].map((f, i) => {
      const o = ac.createOscillator(); o.frequency.value = f;
      const pan = ac.createStereoPanner(); pan.pan.value = i === 0 ? -1 : 1;
      o.connect(pan).connect(master); o.start();
      return o;
    });
    gammaNodes = { oscs };
    setGammaIndicator(true);
  } catch { /* áudio indisponível */ }
}
function stopGamma() {
  if (!gammaNodes) return;
  try { gammaNodes.oscs.forEach(o => o.stop()); } catch { /* já parado */ }
  gammaNodes = null;
  setGammaIndicator(false);
}
function fanfare() { [660, 880, 1100].forEach((f, i) => window.setTimeout(() => beep(f, 0.18, "triangle", 0.2), i * 140)); }
function wrongBuzz() { beep(196, 0.28, "sawtooth", 0.12); }
function kurakkaSound() {
  if (!soundOn) return;
  try {
    const ac = actx();
    [0, 60, 130, 210, 300].forEach((delay) => {
      window.setTimeout(() => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        const filter = ac.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1300 + Math.random() * 900;
        
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(500 + Math.random() * 400, ac.currentTime);
        osc.frequency.exponentialRampToValueAtTime(70, ac.currentTime + 0.08);
        
        gain.gain.setValueAtTime(0.28, ac.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.09);
        
        osc.connect(filter).connect(gain).connect(ac.destination);
        osc.start();
        osc.stop(ac.currentTime + 0.09);
      }, delay);
    });
    window.setTimeout(() => fanfare(), 360);
  } catch { /* áudio indisponível */ }
}
function refreshSoundBtn() { $("btn-sound").textContent = soundOn ? "🔊" : "🔇"; }

/* ---------------- MODO DESAFIO (CRONÔMETRO COM META) ---------------- */
const CHALLENGE_TARGET_KEY = "shougaku_challenge_target_v1";
let challengeTargetSec: number = Number(localStorage.getItem(CHALLENGE_TARGET_KEY)) || 0; // desafio de tempo é opt-in

function syncChallengeInput() {
  const inp = $("challenge-time-input") as HTMLInputElement;
  if (inp) {
    inp.value = String(challengeTargetSec);
    inp.onchange = () => {
      challengeTargetSec = Math.max(5, Math.min(3600, Math.round(Number(inp.value) || 60)));
      inp.value = String(challengeTargetSec);
      localStorage.setItem(CHALLENGE_TARGET_KEY, String(challengeTargetSec));
    };
  }
}

/* ---------------- util ---------------- */
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
/* Histórico: o botão voltar do aparelho volta ao início em vez de fechar o app. */
let currentScreen = "screen-home";
let histDepth = 0, histSuppress = 0;
function histResetToHome() {
  if (histDepth <= 0) return;
  const n = histDepth;
  histDepth = 0; histSuppress++;
  history.go(-n);
}
window.addEventListener("popstate", () => {
  if (histSuppress > 0) { histSuppress--; return; }
  histDepth = Math.max(0, histDepth - 1);
  if (currentScreen !== "screen-home") { cleanupAll(); renderHome(); show("screen-home", true); }
  else histResetToHome();
});
function show(id: string, fromHistory = false) {
  if (id === "screen-home") { if (!fromHistory) histResetToHome(); else histResetToHome(); }
  else if (id !== currentScreen) { history.pushState({ s: id }, ""); histDepth++; }
  currentScreen = id;
  document.body.classList.toggle("in-lesson", id === "screen-lesson");
  for (const s of document.querySelectorAll(".screen")) (s as HTMLElement).hidden = true;
  const el = $(id);
  el.hidden = false;
  el.classList.remove("screen-enter");
  void el.offsetWidth; // força reflow para reiniciar a animação a cada troca
  el.classList.add("screen-enter");
  window.scrollTo(0, 0);
}
const fmtT = (s: number) => s >= 60 ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s` : `${s.toFixed(1)}s`;
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function hud() {
  const xpChip = $("hud-xp");
  if (ACTIVE.admin) {
    xpChip.hidden = true;
  } else {
    xpChip.hidden = false;
    xpChip.textContent = `XP ${P.xp}`;
  }
  const pswAvatar = $("psw-avatar");
  if (pswAvatar) { pswAvatar.textContent = ACTIVE.admin ? "P&M" : ACTIVE.name.slice(0, 2).toUpperCase(); pswAvatar.style.setProperty("--pc", ACTIVE.color); }
  const pswName = $("psw-name");
  if (pswName) pswName.textContent = ACTIVE.name;
  const prize = $("hud-prize");
  prize.hidden = !!ACTIVE.admin;
  prize.textContent = `Meta ${P.day.xpToday}/${dailyGoal()} XP • Celular: ${phoneMinutes()} min`;
}
function heartsHud(n: number, total = 5) {
  const el = $("hud-hearts");
  el.hidden = n < 0;
  el.textContent = "♥".repeat(Math.max(0, n)) + "♡".repeat(Math.max(0, total - n));
}
let timerHandle: number | null = null;
function startTimerHud() {
  stopTimerHud();
  const t0 = performance.now();
  const hudEl = $("hud-timer");
  const chDisplay = $("challenge-timer-display");
  if (hudEl) hudEl.hidden = false;
  syncChallengeInput();

  timerHandle = window.setInterval(() => {
    const elapsed = (performance.now() - t0) / 1000;
    const phaseElapsed = L ? (Date.now() - L.startWall) / 1000 : elapsed;

    if (hudEl) {
      hudEl.textContent = fmtT(elapsed);
    }

    if (chDisplay) {
      if (challengeTargetSec > 0) {
        const remaining = challengeTargetSec - phaseElapsed;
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
function stopTimerHud() {
  if (timerHandle !== null) { clearInterval(timerHandle); timerHandle = null; }
}

/* ---------------- navegação ---------------- */
$("btn-home").onclick = () => { cleanupAll(); renderHome(); show("screen-home"); };
$("btn-dash").onclick = () => { renderDash(); show("screen-dash"); };
$("btn-anzan").onclick = () => { renderAnzanCfg(); show("screen-anzan-cfg"); };
$("btn-converse").onclick = () => startConverse();
$("btn-professor").onclick = () => { renderProfessorGrades(); show("screen-professor-grades"); };
$("btn-professor-back-home").onclick = () => { renderHome(); show("screen-home"); };
$("btn-professor-back-grades").onclick = () => { renderProfessorGrades(); show("screen-professor-grades"); };

function cleanupAll() {
  stopTimerHud(); heartsHud(-1);
  anzanStop(true);
  stopGamma();
  stopFocusCam();
  stopYtTimer();
  stopProfessorRefill();
  if (countdownTimeoutHandle !== null) { clearTimeout(countdownTimeoutHandle); countdownTimeoutHandle = null; }
  for (const id of ["overlay", "prestart-modal", "countdown-overlay", "focus-cam-overlay"]) {
    const el = document.getElementById(id);
    if (el) (el as HTMLElement).hidden = true;
  }
  exOnClose = null;
  AULA = null;
  L = null;
}

/* seletor de aluno no topo (popover de avatares) + gerenciar perfis */
/** Criar, excluir e editar perfis é coisa de Pai&Mãe: pede o PIN (o painel aberto já passou por ele). */
function openProfilesManager() {
  const open = () => { renderProfiles(); show("screen-profiles"); };
  if (ACTIVE.admin) open(); else gateAdmin(open);
}
function closeProfileSwitcher() {
  const menu = $("profile-switcher-menu");
  const btn = $("profile-switcher-btn");
  if (menu) menu.hidden = true;
  if (btn) btn.setAttribute("aria-expanded", "false");
}
function fillProfileSelect() {
  const pswAvatar = $("psw-avatar");
  if (pswAvatar) { pswAvatar.textContent = ACTIVE.admin ? "P&M" : ACTIVE.name.slice(0, 2).toUpperCase(); pswAvatar.style.setProperty("--pc", ACTIVE.color); }
  const pswName = $("psw-name");
  if (pswName) pswName.textContent = ACTIVE.name;

  const menu = $("profile-switcher-menu");
  if (!menu) return;
  menu.innerHTML = "";
  for (const pr of REG.profiles) {
    const kp = pr.id === ACTIVE.id ? P : loadProgress(pr.id);
    const item = document.createElement("button");
    item.type = "button";
    item.className = "psw-item" + (pr.id === ACTIVE.id ? " active" : "");
    item.setAttribute("role", "menuitem");
    item.style.setProperty("--pc", pr.color);
    item.innerHTML = `
      <span class="psw-item-avatar">${pr.admin ? "P&amp;M" : escapeHtml(pr.name.slice(0, 2).toUpperCase())}</span>
      <span class="psw-item-info"><b>${escapeHtml(pr.name)}</b><span>${pr.admin ? "administração" : `${kp.xp} XP`}</span></span>
      ${pr.id === ACTIVE.id ? '<span class="psw-item-check">✓</span>' : ""}`;
    item.onclick = () => {
      closeProfileSwitcher();
      if (pr.id === ACTIVE.id) return;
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
  menu.appendChild(manageItem);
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
const chkGamma = $("chk-gamma") as HTMLInputElement;
chkGamma.checked = gammaOn;
chkGamma.onchange = () => {
  gammaOn = chkGamma.checked;
  localStorage.setItem(GAMMA_KEY, gammaOn ? "1" : "0");
  if (!gammaOn) stopGamma();
};
$("btn-sound").onclick = () => {
  soundOn = !soundOn;
  localStorage.setItem(SOUND_KEY, soundOn ? "1" : "0");
  if (!soundOn) stopGamma();
  refreshSoundBtn();
};

/* ---------------- HOME ---------------- */
const GRADE_COLORS: Record<number, string> = { 1: "#51cf66", 2: "#22b8cf", 3: "#fab005", 4: "#ff922b", 5: "#e64980", 6: "#845ef7" };
function suggestedSessionMin(): number {
  return Math.min(25, Math.max(10, Math.round(ageOf(ACTIVE) * 2.5)));
}
function renderSubjectTabs() {
  const box = $("subject-tabs");
  box.innerHTML = "";
  for (const s of SUBJECTS) {
    const b = document.createElement("button");
    b.className = "subj-tab" + (s.id === CURRENT_SUBJ ? " on" : "");
    b.textContent = `${s.icon} ${s.label}（${s.jp}）`;
    b.onclick = () => {
      if (CURRENT_SUBJ === s.id) return;
      CURRENT_SUBJ = s.id;
      localStorage.setItem(SUBJ_KEY, s.id);
      PHASES = buildPhases(s.id);
      cleanupAll();
      renderHome();
    };
    box.appendChild(b);
  }
}
function youtubeBtnLabel(): string {
  if (!P.day.goalMet) return `🔒 YouTube: complete a meta (${dailyGoal()} XP)`;
  if (P.day.ytLeft <= 0) return "YouTube de hoje já foi usado";
  const mm = Math.floor(P.day.ytLeft / 60), ss = P.day.ytLeft % 60;
  return `▶ YouTube liberado: ${mm}:${String(ss).padStart(2, "0")} restantes`;
}
let ytHandle: number | null = null;
let ytLastTick = 0;
let currentYtVideoId: string | null = null;
const ytChoiceKey = (id: string) => `shougaku_yt_choice_${id}`;
// aceita link completo, youtu.be, /embed/, /shorts/ ou o próprio código de 11 caracteres
function extractYoutubeId(input: string): string | null {
  const clean = input.trim();
  if (/^[\w-]{11}$/.test(clean)) return clean;
  const m = clean.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  return m ? m[1] : null;
}
function ytAllowed(): YtVideo[] {
  REG.ytAllowed ??= [...YT_SEED];
  return REG.ytAllowed;
}
function loadYtVideo(id: string) {
  currentYtVideoId = id;
  const iframe = $("yt-player") as HTMLIFrameElement | null;
  if (iframe) iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
  renderYtChoices();
}
function renderYtChoices() {
  const box = $("yt-presets");
  const list = ytAllowed();
  box.innerHTML = "";
  for (const v of list) {
    const b = document.createElement("button");
    b.className = "yt-preset-btn" + (v.id === currentYtVideoId ? " active" : "");
    b.textContent = v.label || v.id;
    b.onclick = () => loadYtVideo(v.id);
    box.appendChild(b);
  }
  $("yt-empty-note").hidden = list.length > 0;
  $("yt-search-row").hidden = true; // só vídeos liberados pelo Pai&Mãe
  $("yt-file-warning").hidden = window.location.protocol !== "file:";
}

function stopYtTimer() {
  const wasRunning = ytHandle !== null;
  if (ytHandle !== null) {
    clearInterval(ytHandle);
    ytHandle = null;
  }
  ytLastTick = 0;
  const iframe = $("yt-player") as HTMLIFrameElement | null;
  if (iframe) iframe.src = "about:blank"; // corta o áudio na hora
  // só grava se havia mesmo um cronômetro rodando: chamado também por
  // cleanupAll() ao trocar de perfil, depois que ACTIVE já é o novo aluno
  // mas antes de P ser recarregado — salvar incondicionalmente aqui gravava
  // o progresso do aluno anterior por baixo do id do aluno recém-selecionado.
  if (wasRunning) save();
}
function requestFocusMode() {
  document.documentElement.requestFullscreen?.().catch(() => undefined);
}
function leaveFocusMode() {
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => undefined);
}
function openYoutube() {
  if (!P.day.goalMet || P.day.ytLeft <= 0) return;
  const fileMode = window.location.protocol === "file:";
  const playerWrap = $("yt-player-wrap");
  const fileWarning = $("yt-file-warning");
  playerWrap.hidden = fileMode;
  fileWarning.hidden = !fileMode;
  if (fileMode) ($("yt-player") as HTMLIFrameElement).src = "about:blank";
  show("screen-youtube");
  requestFocusMode();
  if (ytHandle !== null) clearInterval(ytHandle);
  ytHandle = null;
  ytLastTick = Date.now();
  const list = ytAllowed();
  const first = list.find(v => v.id === currentYtVideoId) ?? list[0];
  if (!fileMode && first) loadYtVideo(first.id); else renderYtChoices();
  const paint = () => {
    const mm = Math.floor(Math.max(0, P.day.ytLeft) / 60), ss = Math.max(0, P.day.ytLeft) % 60;
    $("yt-count").textContent = `${mm}:${String(ss).padStart(2, "0")}`;
  };
  paint();
  ytHandle = window.setInterval(() => {
    const now = Date.now();
    const elapsed = Math.floor((now - ytLastTick) / 1000);
    if (elapsed < 1) return;
    ytLastTick += elapsed * 1000;
    P.day.ytLeft = Math.max(0, P.day.ytLeft - elapsed);
    paint();
    save();
    if (P.day.ytLeft <= 0) { stopYtTimer(); leaveFocusMode(); hud(); renderHome(); show("screen-home"); }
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

function renderHomeVideoChoice() {
  const wrap = $("home-youtube-choice");
  wrap.hidden = !!ACTIVE.admin;
  if (ACTIVE.admin) return;
  const select = $("home-youtube-select") as HTMLSelectElement;
  const list = ytAllowed();
  select.innerHTML = "";
  for (const video of list) {
    const option = document.createElement("option");
    option.value = video.id;
    option.textContent = video.label || video.id;
    select.appendChild(option);
  }
  const saved = localStorage.getItem(ytChoiceKey(ACTIVE.id));
  currentYtVideoId = list.some(v => v.id === saved) ? saved : list[0]?.id ?? null;
  if (currentYtVideoId) select.value = currentYtVideoId;
  select.onchange = () => {
    currentYtVideoId = select.value || null;
    if (currentYtVideoId) localStorage.setItem(ytChoiceKey(ACTIVE.id), currentYtVideoId);
  };
}

let CURRENT_MAP_TIER = 1;

function renderHome() {
  renderHomeVideoChoice();
  hud();
  fillProfileSelect();
  renderSubjectTabs();
  $("btn-anzan").hidden = CURRENT_SUBJ !== "math";
  $("btn-tabuada").hidden = CURRENT_SUBJ !== "math";
  $("btn-converse").hidden = CURRENT_SUBJ !== "engl" || !BACKEND_ENABLED;
  const grid = $("grade-grid");
  grid.innerHTML = "";
  for (const g of [1, 2, 3, 4, 5, 6]) {
    const curTier = getGradeTier(CURRENT_SUBJ, g);
    const trail = isTrail(CURRENT_SUBJ);
    const tierPhases = gradePhasesFor(CURRENT_SUBJ, g, curTier);
    const total = tierPhases.length;
    const done = tierPhases.filter(p => (P.stars[p.id] ?? 0) > 0).length;
    const tierLabel = curTier === 3 ? "👑 Nível 3" : curTier === 2 ? "🔥 Nível 2" : "⭐ Nível 1";
    const pct = total ? Math.round((done / total) * 100) : 0;
    const card = document.createElement("div");
    card.className = "grade-card";
    card.style.setProperty("--g", GRADE_COLORS[g]);
    card.innerHTML = `
      <div class="gc-top">
        <div class="gc-badge">${g}</div>
        <div>
          <h3>${CURRENT_SUBJ === "pavn" ? `Módulo ${g}` : `${g}º ano`}</h3>
          <div class="jp">${CURRENT_SUBJ === "pavn" ? ({ 1: "Termos da Oração", 2: "SE e Vozes Verbais", 3: "Orações Subordinadas", 4: "Concordância e Conjunções", 5: "Regência, Crase e Pontuação", 6: "Ortografia, Figuras e Texto" } as Record<number, string>)[g] ?? "" : `${g}ねんせい`}</div>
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
  $("btn-youtube").classList.toggle("ready", P.day.goalMet && P.day.ytLeft > 0);
  $("session-hint").textContent = ACTIVE.admin ? "" :
    `Sessão ideal para ${ageOf(ACTIVE)} anos: ~${suggestedSessionMin()} min com pausa de 5 (regra: 2–5 min de foco por ano de idade).`;
  $("home-prize-note").textContent = ACTIVE.admin ? "Você está no perfil Pai&Mãe (administração)."
    : `Prêmio: ${XP_PER_HOUR} XP = 1 hora de celular. Você tem ${phoneMinutes()} min e faltam ${XP_PER_HOUR - (P.xp % XP_PER_HOUR)} XP para a próxima hora.`;
  $("bank-info").textContent = `${totalQuestions(PHASES)} exercícios disponíveis com explicação passo a passo.`;
}
/* ---------------- MAPA DE FASES ---------------- */
function unlocked(phase: Phase, allGradePhases: Phase[]): boolean {
  // Fase já conquistada nunca tranca, e o "desbloquear tudo" do Pai&Mãe abre todas.
  if (phase.index === 1 || P.unlockAll || (P.stars[phase.id] ?? 0) > 0) return true;
  const prev = allGradePhases.find(p => p.index === phase.index - 1);
  return !!prev && (P.stars[prev.id] ?? 0) > 0;
}
function renderMap(grade: number, chosenTier?: number) {
  const maxTier = getGradeTier(CURRENT_SUBJ, grade);
  CURRENT_MAP_TIER = chosenTier ? Math.min(maxTier, chosenTier) : maxTier;
  const tierName = CURRENT_MAP_TIER === 3 ? "Nível 3: Mestre 👑" : CURRENT_MAP_TIER === 2 ? "Nível 2: Desafio 🔥" : "Nível 1: Fundamentos ⭐";
  const pavnSub = ({ 1: "Termos da Oração", 2: "SE e Vozes Verbais", 3: "Orações Subordinadas", 4: "Concordância e Conjunções", 5: "Regência, Crase e Pontuação", 6: "Ortografia, Figuras e Texto" } as Record<number, string>)[grade];
  const trail = isTrail(CURRENT_SUBJ);
  const tierText = trail ? "" : ` — ${tierName}`;
  $("map-title").innerHTML = CURRENT_SUBJ === "pavn" ? `Módulo ${grade} (${pavnSub})${tierText}` : `${grade}º ano（${grade}ねん）${tierText}`;
  
  // Renderiza o seletor de nível
  const tierBox = $("map-tier-selector");
  if (tierBox) {
    tierBox.innerHTML = "";
    for (const t of trail ? [] : [1, 2, 3]) {
      const isUnlocked = t <= maxTier;
      const btn = document.createElement("button");
      btn.className = "tier-btn" + (t === CURRENT_MAP_TIER ? " on" : "") + (isUnlocked ? "" : " locked");
      btn.disabled = !isUnlocked;
      btn.textContent = `${t === 3 ? "👑 Nível 3: Mestre" : t === 2 ? "🔥 Nível 2: Desafio" : "⭐ Nível 1: Fundamentos"}${isUnlocked ? "" : " 🔒"}`;
      btn.onclick = () => renderMap(grade, t);
      tierBox.appendChild(btn);
    }
  }

  const gradePhases = gradePhasesFor(CURRENT_SUBJ, grade, CURRENT_MAP_TIER);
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
      const seen = !!P.aulas?.[ph.topicId];
      const aulaBtn = document.createElement("button");
      aulaBtn.className = "aula-chip" + (seen ? " seen" : "");
      aulaBtn.textContent = seen ? "📖 Rever aula" : "📖 Aula";
      // Aula de fase trancada pode ser vista, mas não abre os exercícios.
      aulaBtn.onclick = () => openAula(ph.topicId, aulaKicker(grade), {
        onStart: open ? () => startPhase(ph) : undefined,
        onExit: () => { renderMap(grade, CURRENT_MAP_TIER); show("screen-map"); },
      });
      head.appendChild(aulaBtn);
      list.appendChild(head);
    }
    const stars = P.stars[ph.id] ?? 0;
    const row = document.createElement("button");
    row.className = "phase-row" + (stars ? " done" : "") + (open ? "" : " locked");
    row.disabled = !open;
    row.style.setProperty("--pi", String(phaseIdx++));
    row.innerHTML = `
      <span class="phase-num">${ph.index}</span>
      <span class="phase-info">
        <span class="name">✏️ Exercícios</span><br>
        <span class="sub">${ph.qpp} questões${P.bestTime[ph.id] ? ` • recorde ${fmtT(P.bestTime[ph.id])}` : ""}${!trail && ph.tier > 1 ? ` • ${ph.tier === 3 ? "2x XP" : "+50% XP"}` : ""}</span>
      </span>
      <span class="phase-stars">${"★".repeat(stars)}<span style="color:#dee2e6">${"★".repeat(3 - stars)}</span></span>`;
    row.onclick = () => startPhase(ph);
    list.appendChild(row);
  }
}

/* ---------------- LIÇÃO ---------------- */
interface LessonState {
  phase: Phase | null;
  practiceTopicId: string | null;
  queue: Problem[];
  qi: number;
  hearts: number;
  heartsMax?: number;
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
let L: LessonState | null = null;

function beginLesson(l: Omit<LessonState, "startWall" | "plannedTotal" | "failedOnce">) {
  L = { ...l, startWall: Date.now(), plannedTotal: l.queue.length, failedOnce: new Set<string>() };
  FOCUS_DISTRACTIONS_COUNT = 0;
  noteStudyStart();
  startGamma();
  const foot = $("lesson-foot-note");
  foot.hidden = true;
  foot.textContent = "";
  requestFocusMode();
  startFocusCam();
  show("screen-lesson");
  renderQuestion();
}
interface PreStartConfig {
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

let countdownTimeoutHandle: number | null = null;

function runCountdown(onComplete: () => void) {
  const overlay = $("countdown-overlay");
  const numEl = $("countdown-num");
  const textEl = $("countdown-text");
  if (!overlay || !numEl || !textEl) {
    onComplete();
    return;
  }

  overlay.hidden = false;
  const steps = [
    { num: "3", text: "Preparar... 🟢", freq: 523, color: "#51cf66" },
    { num: "2", text: "Apontar... 🟡", freq: 659, color: "#fcc419" },
    { num: "1", text: "Concentração! 🔴", freq: 784, color: "#ff6b6b" },
    { num: "GO! 🚀", text: "BOM ESTUDO! ⚡", freq: 1046, color: "#339af0" }
  ];

  let idx = 0;
  function showStep() {
    if (idx >= steps.length) {
      overlay.hidden = true;
      onComplete();
      return;
    }
    const cur = steps[idx];
    numEl.textContent = cur.num;
    numEl.style.color = cur.color;
    textEl.textContent = cur.text;

    numEl.style.animation = "none";
    void numEl.offsetWidth;
    numEl.style.animation = "countdownPulse 0.9s cubic-bezier(0.175, 0.885, 0.32, 1.275) infinite";

    beep(cur.freq, 0.18, "triangle", 0.22);
    idx++;
    countdownTimeoutHandle = window.setTimeout(showStep, idx === steps.length ? 700 : 900);
  }

  showStep();
}

function openPreStartModal(cfg: PreStartConfig) {
  const modal = $("prestart-modal");
  if (!modal) {
    cfg.onConfirm();
    return;
  }

  $("prestart-title").textContent = cfg.title;
  $("prestart-subtitle").textContent = cfg.subtitle;
  $("prestart-qcount").textContent = String(cfg.qCount);
  const livesEl = $("prestart-lives");
  (livesEl.parentElement as HTMLElement).hidden = cfg.lives === 0;
  livesEl.textContent = `${cfg.lives ?? 5} vidas`;
  $("prestart-tier").textContent = isTrail(CURRENT_SUBJ) ? `📚 Parte ${cfg.tier}` : cfg.tier === 3 ? "👑 Nível 3 (Mestre)" : cfg.tier === 2 ? "🔥 Nível 2 (Desafio)" : "⭐ Nível 1 (Fundamentos)";

  const timeInput = $("prestart-time-input") as HTMLInputElement;
  if (timeInput) {
    timeInput.value = String(challengeTargetSec);
  }

  const presetBtns = modal.querySelectorAll<HTMLButtonElement>(".preset-btn");
  presetBtns.forEach(btn => {
    const t = Number(btn.dataset.time);
    btn.classList.toggle("active", t === challengeTargetSec);
    btn.onclick = (e) => {
      e.stopPropagation();
      challengeTargetSec = t;
      if (timeInput) timeInput.value = String(t);
      presetBtns.forEach(b => b.classList.toggle("active", b === btn));
    };
  });

  if (timeInput) {
    timeInput.oninput = () => {
      challengeTargetSec = Math.max(0, Math.min(3600, Number(timeInput.value) || 0));
      presetBtns.forEach(b => b.classList.toggle("active", Number(b.dataset.time) === challengeTargetSec));
    };
  }

  modal.hidden = false;

  const btnGo = $("btn-prestart-go");
  btnGo.onclick = () => {
    warmUpAudio();
    if (timeInput) {
      challengeTargetSec = Math.max(0, Math.min(3600, Number(timeInput.value) || 0));
      localStorage.setItem(CHALLENGE_TARGET_KEY, String(challengeTargetSec));
    }
    modal.hidden = true;
    runCountdown(() => {
      cfg.onConfirm();
    });
  };

  const btnAula = $("btn-prestart-aula") as HTMLButtonElement;
  btnAula.hidden = !cfg.onReview;
  btnAula.onclick = () => {
    modal.hidden = true;
    cfg.onReview?.();
  };

  const btnCancel = $("btn-prestart-cancel");
  btnCancel.onclick = () => {
    modal.hidden = true;
    if (cfg.onCancel) cfg.onCancel();
  };
}

/* ---------------- AULA: ensinar antes de exercitar ---------------- */
interface AulaState { topicId: string; lesson: Lesson; idx: number; onStart: (() => void) | null; onExit: () => void }
let AULA: AulaState | null = null;

function aulaKicker(grade: number): string {
  const subj = SUBJECTS.find(s => s.id === CURRENT_SUBJ);
  return `📖 Aula • ${subj ? `${subj.icon} ${subj.label}` : "Estudos"} • ${grade}º ano`;
}

/** Abre a aula do tópico; `onStart` vira o botão "Começar exercícios" do último cartão. */
function openAula(topicId: string, kicker: string, opts: { onStart?: () => void; onExit: () => void }) {
  const lesson = topicLesson(topicId);
  if (!lesson) { (opts.onStart ?? opts.onExit)(); return; }
  AULA = { topicId, lesson, idx: 0, onStart: opts.onStart ?? null, onExit: opts.onExit };
  $("aula-kicker").textContent = kicker;
  $("aula-title").textContent = topicName(topicId);
  $("aula-goal").textContent = `🎯 ${lesson.goal}`;
  show("screen-aula");
  renderAulaCard();
}

function speakAulaCard() {
  if (!AULA) return;
  const card = AULA.lesson.cards[AULA.idx];
  speak(stripTags(`${card.title}. ${card.text}`), "pt-BR");
}

function renderAulaCard() {
  if (!AULA) return;
  const { lesson, idx } = AULA;
  const card = lesson.cards[idx];
  const last = idx === lesson.cards.length - 1;
  $("aula-card-title").textContent = card.title;
  $("aula-card-text").innerHTML = card.text;
  const visual = $("aula-card-html");
  visual.innerHTML = card.html ?? "";
  visual.hidden = !card.html;
  const examples = $("aula-card-examples");
  examples.innerHTML = "";
  examples.hidden = !card.examples?.length;
  for (const ex of card.examples ?? []) {
    const b = document.createElement("button");
    b.className = "aula-example";
    b.innerHTML = `<span class="aula-ex-show">${ex.show}</span>${ex.note ? `<span class="aula-ex-note">${ex.note}</span>` : ""}<span class="aula-ex-audio">🔊 ouvir</span>`;
    b.onclick = () => speak(ex.say ?? stripTags(ex.show), ex.lang ?? "pt-BR");
    examples.appendChild(b);
  }
  const tip = $("aula-tip");
  tip.hidden = !(last && lesson.tip);
  tip.innerHTML = last && lesson.tip ? `💡 <b>Dica do professor:</b> ${lesson.tip}` : "";
  $("aula-dots").innerHTML = lesson.cards.map((_, i) => `<span class="aula-dot${i === idx ? " on" : i < idx ? " done" : ""}"></span>`).join("");
  $("aula-pos").textContent = `${idx + 1}/${lesson.cards.length}`;
  ($("aula-prev") as HTMLButtonElement).disabled = idx === 0;
  $("aula-next").textContent = !last ? "Próximo ▶" : AULA.onStart ? "✏️ Começar exercícios" : "✔ Terminei a aula";
  speakAulaCard();
}

$("aula-prev").onclick = () => { if (AULA && AULA.idx > 0) { AULA.idx--; renderAulaCard(); } };
$("aula-listen").onclick = () => speakAulaCard();
$("aula-next").onclick = () => {
  if (!AULA) return;
  if (AULA.idx < AULA.lesson.cards.length - 1) { AULA.idx++; renderAulaCard(); return; }
  P.aulas ??= {};
  P.aulas[AULA.topicId] ??= Date.now();
  save();
  const next = AULA.onStart ?? AULA.onExit;
  AULA = null;
  next();
};
$("aula-exit").onclick = () => {
  const exit = AULA?.onExit;
  AULA = null;
  exit?.();
};

/* ---------------- TABUADA: ver, ouvir, estudar a aula e praticar ---------------- */
let TAB_N = 2;
const TAB_FACTORS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function renderTabuada() {
  const picker = $("tab-picker");
  picker.innerHTML = "";
  for (const n of TAB_FACTORS) {
    const b = document.createElement("button");
    b.className = "tab-pick" + (n === TAB_N ? " on" : "");
    b.textContent = `do ${n}`;
    b.onclick = () => { TAB_N = n; renderTabuada(); };
    picker.appendChild(b);
  }
  const panel = $("tab-panel");
  panel.innerHTML = `<h3 style="margin:0 0 10px">Tabuada do ${TAB_N}</h3><div class="tab-facts">${TAB_FACTORS.map(k => `<button class="tab-fact" data-k="${k}">${TAB_N} × ${k} = <b>${TAB_N * k}</b></button>`).join("")}</div>`;
  for (const b of panel.querySelectorAll<HTMLButtonElement>(".tab-fact")) {
    const k = Number(b.dataset.k);
    b.onclick = () => speak(`${TAB_N} vezes ${k} é igual a ${TAB_N * k}`, "pt-BR");
  }
  // tabela pitagórica: a linha da tabuada escolhida e os quadrados destacados
  const head = `<tr><th>×</th>${TAB_FACTORS.map(c => `<th>${c}</th>`).join("")}</tr>`;
  const rows = TAB_FACTORS.map(r => `<tr><th>${r}</th>${TAB_FACTORS.map(c =>
    `<td class="${r === TAB_N ? "row-on" : ""}${r === c ? " sq" : ""}" data-r="${r}" data-c="${c}">${r * c}</td>`).join("")}</tr>`).join("");
  const grid = $("tab-grid");
  grid.innerHTML = `<table>${head}${rows}</table>`;
  for (const td of grid.querySelectorAll<HTMLElement>("td")) {
    const r = Number(td.dataset.r), c = Number(td.dataset.c);
    td.onclick = () => speak(`${r} vezes ${c} é igual a ${r * c}`, "pt-BR");
  }
}
$("btn-tabuada").onclick = () => { renderTabuada(); show("screen-tabuada"); };
$("tab-back").onclick = () => { renderHome(); show("screen-home"); };
$("tab-listen").onclick = () => speak(`Tabuada do ${TAB_N}. ${TAB_FACTORS.map(k => `${TAB_N} vezes ${k}, ${TAB_N * k}.`).join(" ")}`, "pt-BR");
$("tab-aula").onclick = () => openAula(TABUADA_DO[TAB_N].id, "📖 Aula • ✖️ Tabuada", {
  onStart: () => startPractice(TABUADA_DO[TAB_N].id),
  onExit: () => { renderTabuada(); show("screen-tabuada"); },
});
$("tab-practice").onclick = () => startPractice(TABUADA_DO[TAB_N].id);

function startPhase(phase: Phase) {
  const subjName = SUBJECTS.find(s => s.id === CURRENT_SUBJ)?.label ?? "Estudos";
  const backToMap = () => { renderMap(phase.grade, phase.tier); show("screen-map"); };
  const review = () => openAula(phase.topicId, aulaKicker(phase.grade), { onStart: () => startPhase(phase), onExit: backToMap });
  // O método começa pela aula: a 1ª vez num tópico abre a aula antes dos
  // exercícios. Quem já tem estrelas na fase (progresso de antes das aulas)
  // vai direto, e pode rever a aula pelo botão do modal.
  if (topicLesson(phase.topicId) && !P.aulas?.[phase.topicId] && !P.stars[phase.id]) {
    review();
    return;
  }
  // Cada tentativa sorteia a sessão de um banco de 2× o tamanho, em outra ordem.
  const queue = shuffle(ensureProblems(phase)).slice(0, phase.qpp);
  const lives = Math.max(3, Math.round(queue.length * 0.15)); // ~15% de erro tolerado
  openPreStartModal({
    title: topicName(phase.topicId),
    subtitle: `${subjName} • ${phase.grade}º ano (Fase ${phase.index})`,
    qCount: queue.length,
    lives,
    tier: phase.tier,
    onReview: topicLesson(phase.topicId) ? review : undefined,
    onCancel: backToMap,
    onConfirm: () => {
      beginLesson({
        phase, practiceTopicId: null,
        queue: [...queue],
        qi: 0, hearts: lives, heartsMax: lives, mistakes: 0, attempts: 0, firstTryCorrect: 0,
        qStart: performance.now(), times: [], pendingRequeue: null,
      });
      heartsHud(L!.hearts, L!.heartsMax);
      startTimerHud();
    }
  });
}
function getAllPhasesPool(): Phase[] {
  const subjects: SubjectId[] = SUBJECTS.map(s => s.id);
  const all: Phase[] = [];
  for (const s of subjects) {
    for (const t of [1, 2, 3]) {
      all.push(...buildPhases(s, t));
    }
  }
  return all;
}

function getProblemsForTopic(topicId: string): { problems: Problem[]; subjectId: SubjectId | null; tier: number } {
  const subjects: SubjectId[] = SUBJECTS.map(s => s.id);
  for (const s of subjects) {
    for (const t of [1, 2, 3]) {
      const found = buildPhases(s, t).filter(p =>
        p.topicId === topicId || p.id === topicId ||
        p.topicId.toLowerCase() === topicId.toLowerCase() ||
        topicName(p.topicId).toLowerCase() === topicId.toLowerCase()
      );
      if (found.length) {
        // Reforço não deve entregar questões mais difíceis do que o nível já
        // desbloqueado naquele ano (o rótulo dizia "Nível 1" mas vinha Nível 3).
        const unlocked = found.filter(p => p.tier === getGradeTier(s, p.grade));
        const use = unlocked.length ? unlocked : found;
        return { problems: use.flatMap(ensureProblems), subjectId: s, tier: use[0]?.tier ?? 1 };
      }
    }
  }
  return { problems: [], subjectId: null, tier: 1 };
}

function startPractice(topicId: string) {
  const { problems, subjectId, tier } = getProblemsForTopic(topicId);
  let queue = problems.length ? shuffle(problems).slice(0, 10) : [];
  if (!queue.length) {
    const all = getAllPhasesPool();
    const fallback = all.slice(0, 6).flatMap(ensureProblems);
    queue = shuffle(fallback).slice(0, 10);
  }

  if (subjectId) {
    CURRENT_SUBJ = subjectId;
    PHASES = buildPhases(CURRENT_SUBJ);
  }

  openPreStartModal({
    title: topicName(topicId),
    subtitle: `Treino de Reforço (${SUBJECTS.find(s => s.id === (subjectId ?? CURRENT_SUBJ))?.label ?? "Estudos"})`,
    qCount: queue.length,
    lives: 0,
    tier,
    onConfirm: () => {
      beginLesson({
        phase: null, practiceTopicId: topicId,
        queue,
        qi: 0, hearts: -1, mistakes: 0, attempts: 0, firstTryCorrect: 0,
        qStart: performance.now(), times: [], pendingRequeue: null,
      });
      heartsHud(-1);
      startTimerHud();
    }
  });
}

function startSmartPractice() {
  const allPhases = getAllPhasesPool();
  const interesting = new Set<string>([...weakTopicIds(), ...Object.keys(P.srs), ...Object.keys(P.mastery)]);
  let pool = allPhases.filter(p => interesting.has(p.topicId)).flatMap(ensureProblems);
  if (!pool.length) {
    pool = allPhases.slice(0, 6).flatMap(ensureProblems);
  }
  const queue = buildSmartQueue(pool);
  if (!queue.length) { renderHome(); show("screen-home"); return; }

  openPreStartModal({
    title: "🧠 Treino Inteligente",
    subtitle: "Revisão adaptativa focada em pontos de atenção",
    qCount: queue.length,
    lives: 0,
    tier: 1,
    onConfirm: () => {
      beginLesson({
        phase: null, practiceTopicId: "__smart",
        queue,
        qi: 0, hearts: -1, mistakes: 0, attempts: 0, firstTryCorrect: 0,
        qStart: performance.now(), times: [], pendingRequeue: null,
      });
      heartsHud(-1);
      startTimerHud();
    }
  });
}

function getSubjectLang(subj: string): string {
  if (subj === "koku") return "ja-JP";
  if (subj === "engl") return "en-US";
  return "pt-BR";
}

/* ---------------- EFEITOS VISUAIS (CONFETES E ANIMAÇÕES) ---------------- */
interface FxParticle { x: number; y: number; vx: number; vy: number; size: number; color: string; alpha: number; rot: number; vRot: number }
let fxParticles: FxParticle[] = [];
let fxAnimId: number | null = null;

function runFxLoop() {
  const canvas = $("fx-canvas") as HTMLCanvasElement;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = fxParticles.length - 1; i >= 0; i--) {
    const p = fxParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.28; // gravidade
    p.alpha -= 0.016;
    p.rot += p.vRot;

    if (p.alpha <= 0 || p.y > canvas.height) {
      fxParticles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
    ctx.restore();
  }

  if (fxParticles.length > 0) {
    fxAnimId = requestAnimationFrame(runFxLoop);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    fxAnimId = null;
  }
}

function fxCorrect(btn: HTMLElement) {
  const rect = btn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const colors = ["#2f9e44", "#51cf66", "#ffd43b", "#339af0", "#ff922b", "#cc5de8", "#20c997", "#fcc419"];

  for (let i = 0; i < 45; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 9;
    fxParticles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3.5,
      size: 6 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      rot: Math.random() * Math.PI,
      vRot: (Math.random() - 0.5) * 0.25,
    });
  }
  if (!fxAnimId) runFxLoop();
}

function fxWrong(btn: HTMLElement) {
  const card = $("q-card");
  if (card) {
    card.classList.remove("shake-card");
    void card.offsetWidth; // reflow
    card.classList.add("shake-card");
    setTimeout(() => card.classList.remove("shake-card"), 450);
  }
  if (navigator.vibrate) {
    try { navigator.vibrate([70, 40, 70]); } catch {}
  }
}

function fxKurakka() {
  const canvas = $("fx-canvas") as HTMLCanvasElement;
  if (!canvas) return;
  const W = window.innerWidth, H = window.innerHeight;
  const colors = ["#ff3b30", "#ff9500", "#ffd43b", "#2f9e44", "#339af0", "#7950f2", "#f06595", "#20c997", "#ffd700", "#ffffff"];

  const cannons = [
    { x: W * 0.1, y: H * 0.9, baseAngle: -Math.PI / 4 },    // Canhão Esquerdo
    { x: W * 0.9, y: H * 0.9, baseAngle: -3 * Math.PI / 4 }, // Canhão Direito
    { x: W * 0.5, y: H * 0.95, baseAngle: -Math.PI / 2 }    // Canhão Central
  ];

  cannons.forEach((c, idx) => {
    setTimeout(() => {
      for (let i = 0; i < 75; i++) {
        const spread = (Math.random() - 0.5) * (Math.PI * 0.7);
        const angle = c.baseAngle + spread;
        const speed = 14 + Math.random() * 20;
        fxParticles.push({
          x: c.x,
          y: c.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 7 + Math.random() * 12,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.5
        });
      }
      if (!fxAnimId) runFxLoop();
    }, idx * 140);
  });
}

/* ---------------- PAUSA SAUDÁVEL (INTERVALO DE DESCANSO) ---------------- */
let CONTINUOUS_STUDY_SEC = 0;
let LAST_STUDY_END = 0;
/** Quem volta depois de um descanso longo (15 min+) não recebe a pausa obrigatória logo na 1ª lição. */
function noteStudyStart() {
  if (LAST_STUDY_END && Date.now() - LAST_STUDY_END > 15 * 60_000) CONTINUOUS_STUDY_SEC = 0;
}
let breakTimerInterval: number | null = null;
let breakSecondsLeft = 300;
let breakResumeCb: (() => void) | null = null;

function initContinuousTracker() {
  window.setInterval(() => {
    if (L || AR) {
      CONTINUOUS_STUDY_SEC++;
    }
  }, 1000);
}
initContinuousTracker();

function shouldTakeBreak(): boolean {
  if (ACTIVE.admin) return false;
  const maxFocusSec = Math.max(10, suggestedSessionMin()) * 60;
  return CONTINUOUS_STUDY_SEC >= maxFocusSec;
}

function openBreakScreen(onResume: () => void) {
  breakResumeCb = onResume;
  breakSecondsLeft = 300; // 5 minutos de pausa
  show("screen-break");
  updateBreakTimerDisplay();

  if (breakTimerInterval) clearInterval(breakTimerInterval);
  const resumeBtn = $("btn-break-resume") as HTMLButtonElement;
  const skipBtn = $("btn-break-skip") as HTMLButtonElement;
  resumeBtn.disabled = true;

  breakTimerInterval = window.setInterval(() => {
    breakSecondsLeft--;
    updateBreakTimerDisplay();
    if (breakSecondsLeft <= 0) {
      if (breakTimerInterval) clearInterval(breakTimerInterval);
      breakTimerInterval = null;
      resumeBtn.disabled = false;
      resumeBtn.textContent = "Continuar Estudos! 🚀";
      resumeBtn.classList.add("ready");
      fanfare();
      speak("Muito bem! Seu intervalo terminou e você já pode voltar aos estudos com a mente descansada.", "pt-BR");
    }
  }, 1000);

  resumeBtn.onclick = () => {
    if (breakTimerInterval) clearInterval(breakTimerInterval);
    breakTimerInterval = null;
    CONTINUOUS_STUDY_SEC = 0;
    const cb = breakResumeCb;
    breakResumeCb = null;
    cb?.();
  };

  skipBtn.onclick = () => {
    if (breakTimerInterval) clearInterval(breakTimerInterval);
    breakTimerInterval = null;
    CONTINUOUS_STUDY_SEC = 0;
    const cb = breakResumeCb;
    breakResumeCb = null;
    cb?.();
  };
}

function updateBreakTimerDisplay() {
  const m = Math.floor(breakSecondsLeft / 60);
  const s = breakSecondsLeft % 60;
  const fmtTime = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  const display = $("break-timer-display");
  if (display) display.textContent = fmtTime;
  const prog = $("break-progress");
  if (prog) prog.style.width = `${((300 - breakSecondsLeft) / 300) * 100}%`;
  const resumeBtn = $("btn-break-resume") as HTMLButtonElement;
  if (resumeBtn && breakSecondsLeft > 0) {
    resumeBtn.textContent = `Descansando... (${fmtTime})`;
  }
}

/* ---------------- prática de fala (microfone) — só inglês e kokugo ---------------- */
// Usa SpeechRecognizer isolado (não SpeechExerciseEngine) para não disparar a voz
// robótica do sistema antes de gravar — a matéria já foi lida em voz alta (Google) ao
// abrir a pergunta, o microfone serve só para capturar a tentativa do aluno.
let micRecognizer: SpeechRecognizer | null = null;
function setupMicPractice(q: Problem) {
  const micBtn = $("btn-mic") as HTMLButtonElement;
  const feedbackEl = $("mic-feedback") as HTMLDivElement;
  feedbackEl.hidden = true;
  feedbackEl.className = "mic-feedback";
  micBtn.classList.remove("mic-listening");
  micRecognizer?.abort();
  micRecognizer = null;

  const micLang = getSubjectLang(CURRENT_SUBJ) as "en-US" | "pt-BR" | "ja-JP";
  const supportsMic = (CURRENT_SUBJ === "engl" || CURRENT_SUBJ === "koku")
    && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  if (!supportsMic) { micBtn.hidden = true; return; }

  const expected = q.speakAnswer ?? q.answerText ?? String(q.answer);
  micBtn.hidden = false;
  micBtn.onclick = () => {
    if (micRecognizer) { micRecognizer.stop(); return; }
    feedbackEl.hidden = true;
    micBtn.classList.add("mic-listening");
    try {
      micRecognizer = new SpeechRecognizer({ language: micLang, interimResults: false });
      micRecognizer.setResultCallback((result) => {
        micBtn.classList.remove("mic-listening");
        micRecognizer = null;
        const detector = new PronunciationDetector(micLang);
        const analysis = detector.analyze(expected, result.transcript);
        feedbackEl.hidden = false;
        feedbackEl.className = "mic-feedback " + (analysis.accuracyPercent >= 85 ? "mic-ok" : analysis.accuracyPercent >= 60 ? "mic-warn" : "mic-bad");
        const heard = result.transcript ? `Você disse: "${result.transcript}"` : "Não entendi o que você disse.";
        feedbackEl.innerHTML = `<span class="mic-accuracy">${analysis.accuracyPercent}%</span> · ${heard}${analysis.suggestions[0] ? ` — ${analysis.suggestions[0]}` : ""}`;
      });
      micRecognizer.setErrorCallback((err) => {
        micBtn.classList.remove("mic-listening");
        micRecognizer = null;
        feedbackEl.hidden = false;
        feedbackEl.className = "mic-feedback mic-bad";
        feedbackEl.textContent = err;
      });
      micRecognizer.setEndCallback(() => {
        micBtn.classList.remove("mic-listening");
        micRecognizer = null;
      });
      micRecognizer.start();
    } catch (e) {
      micBtn.classList.remove("mic-listening");
      micRecognizer = null;
      feedbackEl.hidden = false;
      feedbackEl.className = "mic-feedback mic-bad";
      feedbackEl.textContent = String((e as Error).message ?? e);
    }
  };
}

function renderQuestion() {
  if (!L) return;
  if (!L.queue.length) {
    cleanupAll();
    if (ACTIVE.admin) { renderParent(); show("screen-parent"); }
    else { renderHome(); show("screen-home"); }
    return;
  }
  if (L.qi >= L.queue.length) return finishLesson(false);
  const q = L.queue[L.qi];
  const total = L.plannedTotal || (L.phase ? L.phase.qpp || L.phase.problems.length : L.queue.length);
  $("lesson-progress").style.width = `${(L.qi / total) * 100}%`;
  $("lesson-count").textContent = `${L.qi + 1}/${total}`;
  
  const curTier = q.tier ?? L.phase?.tier ?? 1;
  const tierPill = curTier === 3 
    ? `<span class="q-tier-pill tier-3">👑 Nível 3: Mestre (2x XP)</span>`
    : curTier === 2 
    ? `<span class="q-tier-pill tier-2">🔥 Nível 2: Desafio (+50% XP)</span>`
    : `<span class="q-tier-pill tier-1">⭐ Nível 1: Fundamentos</span>`;
  // Procedência visível: o pai consegue ver, questão a questão, o que saiu da
  // IA local e o que veio do banco determinístico.
  const srcPill = q.source === "ia"
    ? `<span class="q-src-pill src-ia">🧠 IA local (phi4-mini)</span>`
    : q.source === "banco"
    ? `<span class="q-src-pill src-banco">📘 Banco local</span>`
    : "";
  $("q-topic").innerHTML = `<span>${topicName(q.topicId)}</span> ${isTrail(CURRENT_SUBJ) ? "" : tierPill}${srcPill}`;
  $("q-prompt").innerHTML = q.prompt;
  $("q-visual").innerHTML = q.visual ?? "";
  $("q-feedback").hidden = true;
  const box = $("q-choices");
  box.innerHTML = "";

  const lang = q.speakAnswerLang ?? getSubjectLang(CURRENT_SUBJ);
  // Os enunciados do Kokugo são escritos em português (o japonês fica no visual e na resposta).
  const promptLang = q.speakPromptLang ?? (CURRENT_SUBJ === "koku" ? "pt-BR" : lang);
  const cleanPrompt = (q.speakPrompt ?? q.prompt).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  
  const listenBtn = $("btn-listen-again") as HTMLButtonElement;
  listenBtn.hidden = false;
  listenBtn.onclick = () => speak(cleanPrompt, promptLang);
  // Lê o enunciado automaticamente nas 4 matérias (antes só inglês/kokugo liam sozinhos).
  speak(cleanPrompt, promptLang);

  setupMicPractice(q);

  for (const c of shuffle(q.choices)) {
    const b = document.createElement("button");
    b.className = "choice";
    b.textContent = c;
    b.onclick = () => {
      // q.speakAnswer carrega o glifo japonês real; sem isso o app falava o
      // rótulo do botão (às vezes em português) com voz japonesa.
      // Sem esses campos, fala a própria alternativa clicada no idioma da matéria
      // (mesma paridade aplicada ao enunciado).
      if (q.speakAnswer) speak(q.speakAnswer, q.speakAnswerLang ?? "ja-JP");
      else speak(c, q.speakAnswerLang ?? getSubjectLang(CURRENT_SUBJ));
      answer(c, b);
    };
    box.appendChild(b);
  }
  L.qStart = performance.now();
  startTimerHud(); // cronômetro do HUD marca o tempo da questão atual
}

function answer(choice: string, btn: HTMLButtonElement) {
  if (!L) return;
  const q = L.queue[L.qi];
  const expected = q.answerText ?? String(q.answer);
  const ok = choice === expected;
  const dt = (performance.now() - L.qStart) / 1000;
  L.attempts++;
  L.times.push(dt); // conta o tempo de erros também, não só acertos (tempo total real)
  recordAnswer(q.topicId, ok, dt, q.id, choice);
  if (L.profLevel !== undefined) {
    // O log é registrado ANTES da adaptação: guarda o nível em que a questão
    // foi realmente respondida, não o nível já corrigido.
    L.profAnswers?.push({
      prompt: q.prompt.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
      ok, seconds: dt,
      level: L.profLevel, source: q.source === "ia" ? "ia" : "banco",
    });
    adaptProfessorLevel(ok, dt);
  }

  if (ok) {
    beep(880, 0.12, "sine", 0.18);
    fxCorrect(btn);
  } else {
    wrongBuzz();
    fxWrong(btn);
  }

  const fb = $("q-feedback");
  for (const b of document.querySelectorAll(".choice")) {
    const bb = b as HTMLButtonElement;
    bb.disabled = true;
    if (bb.textContent === expected) bb.classList.add("correct"); // sempre revela a certa
  }
  btn.classList.add(ok ? "correct" : "wrong");

  if (ok) {
    if (!L.failedOnce.has(q.id)) L.firstTryCorrect++;
    clearMistake(q.id); // saiu da fila de revisão persistente, se estava nela
    fb.textContent = pickPraise();
    fb.className = "ok";
    fb.hidden = false;
    save(); // grava a cada resposta: abandonar a lição não perde mais o progresso
    setTimeout(() => { L!.qi++; L!.pendingRequeue = null; renderQuestion(); }, 850);
  } else {
    L.mistakes++;
    L.failedOnce.add(q.id);
    pushMistake(q); // agenda para a próxima sessão de Treino Inteligente
    fb.textContent = `A resposta certa era "${expected}". Veja como fazer:`;
    fb.className = "no";
    fb.hidden = false;
    if (L.hearts > 0) {
      L.hearts--;
      heartsHud(L.hearts, L.heartsMax);
    }
    save();
    // Avaliação do Professor Virtual tem tamanho fixo: o erro é registrado (e vai
    // para o Treino Inteligente via pushMistake), mas NÃO volta para o fim da
    // fila — senão uma sessão de 20 questões virava 40+ e o relatório perdia o
    // sentido. Nas fases normais o "tenta de novo no final" continua valendo.
    const isAssessment = L.practiceTopicId?.startsWith("__professor:") === true;
    L.pendingRequeue = isAssessment ? null : q;
    openExplain(q, () => {
      if (L && L.hearts === 0 && L.phase) return finishLesson(true);
      if (!L) return;
      if (!isAssessment) L.queue.push(q); // tenta de novo no final
      L.qi++;
      L.pendingRequeue = null;
      renderQuestion();
    });
  }
}
const PRAISE = ["Muito bem!", "Correto!", "Isso!", "Perfeito!", "Ótimo!"];
const pickPraise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];

function finishLesson(failed: boolean) {
  stopTimerHud();
  stopGamma();
  stopProfessorRefill();
  if (!L) return;
  const totalTime = Math.max(1, (Date.now() - L.startWall) / 1000); // relógio de parede: inclui erros e explicação
  const targetTime = challengeTargetSec;
  const challengeWon = !failed && targetTime > 0 && totalTime <= targetTime;
  const challengeLost = !failed && targetTime > 0 && totalTime > targetTime;

  let challengeHtml = "";
  if (challengeWon) {
    fxKurakka();
    kurakkaSound();
    challengeHtml = `
      <div class="challenge-banner success">
        <div class="challenge-banner-badge">🎉 ESTOURO DE FESTA! 💥</div>
        <div class="challenge-banner-title">🏆 VOCÊ VENCEU O DESAFIO DO RELÓGIO!</div>
        <div class="challenge-banner-desc">
          Você completou a fase em <b>${fmtT(totalTime)}</b>, batendo sua meta de <b>${fmtT(targetTime)}</b>!<br>
          <i>Super rápido, focado e preciso! Parabéns! ⚡</i>
        </div>
      </div>
    `;
  } else if (challengeLost) {
    beep(180, 0.4, "sawtooth", 0.15);
    challengeHtml = `
      <div class="challenge-banner failed">
        <div class="challenge-banner-badge">⏰ TEMPO ESGOTADO 💥</div>
        <div class="challenge-banner-title">🐢 NÃO DEU TEMPO DESTA VEZ!</div>
        <div class="challenge-banner-desc">
          Você terminou em <b>${fmtT(totalTime)}</b>, mas sua meta era <b>${fmtT(targetTime)}</b>.<br>
          <span>Não desanime! Respire fundo e tente de novo para superar o relógio! 🚀</span>
        </div>
      </div>
    `;
  }

  const uniq = L.plannedTotal || (L.phase ? L.phase.qpp || L.phase.problems.length : 1);
  const acc = uniq ? Math.round((L.firstTryCorrect / uniq) * 100) : 0;

  let stars = 0;
  if (!failed) stars = acc >= 95 ? 3 : acc >= 85 ? 2 : 1; // 3★ ≥ 95% de acerto de 1ª, 2★ ≥ 85%, 1★ terminou

  // tempo de estudo e erros de hoje (campeonato + meta)
  P.day.errorsToday += L.mistakes;
  addStudySeconds((Date.now() - L.startWall) / 1000);
  LAST_STUDY_END = Date.now();

  const previousStars = L.phase ? (P.stars[L.phase.id] ?? 0) : 0;
  const tierMult = isTrail(CURRENT_SUBJ) ? 1 : L.phase?.tier === 3 ? 2 : L.phase?.tier === 2 ? 1.5 : 1;
  const baseGain = L.firstTryCorrect * 10 + (failed ? 0 : 20 * stars);
  let wantedXp = 0, grantedXp = 0;

  if (L.phase) {
    const id = L.phase.id;
    P.stars[id] = Math.max(previousStars, stars);
    if (!failed) P.bestTime[id] = Math.min(P.bestTime[id] ?? Infinity, totalTime);
    if (previousStars < 3) {
      wantedXp = Math.round(baseGain * tierMult);
      grantedXp = addXp(wantedXp, previousStars > 0 ? "treino" : "fase", L.phase.topicId); // refazer fase conquistada = treino
    }
  } else {
    wantedXp = Math.round(L.firstTryCorrect * 8 * tierMult);
    grantedXp = addXp(wantedXp, "treino", L.practiceTopicId ?? undefined);
  }

  const donePhase = L.phase;
  const practiceTopic = L.practiceTopicId;
  // --- MOTOR ADAPTATIVO: Checa promoção de série/nível de dificuldade ---
  let promoHtml = "";
  if (!failed && L.phase && stars >= 2 && !isTrail(CURRENT_SUBJ)) {
    const g = L.phase.grade;
    const currentTier = L.phase.tier;
    const gradePhases = gradePhasesFor(CURRENT_SUBJ, g, currentTier);
    const allMastered = gradePhases.every(p => (P.stars[p.id] ?? 0) >= 2);
    
    if (allMastered && currentTier < 3 && getGradeTier(CURRENT_SUBJ, g) === currentTier) {
      const nextTier = currentTier + 1;
      setGradeTier(CURRENT_SUBJ, g, nextTier);
      const tierName = nextTier === 3 
        ? "Nível 3: MESTRE (Olimpíadas / Avançado) 👑" 
        : "Nível 2: DESAFIO (Questões Mais Difíceis) 🔥";
      promoHtml = `
        <div class="promo-banner">
          🚀 <b>PARABÉNS! VOCÊ EVOLUIU!</b><br>
          Você dominou todas as fases do <b>${g}º ano</b> com excelência!<br>
          <b>${tierName}</b> foi desbloqueado com questões mais difíceis e bônus de XP!
        </div>`;
      fanfare();
    }
  }

  // Fim de sessão do Professor Virtual: o aluno não sai só com estrelas, sai
  // com uma AVALIAÇÃO — o que domina, onde falhou e o que fazer a seguir.
  let assessmentHtml = "";
  if (!failed && practiceTopic && practiceTopic.startsWith("__professor:")) {
    const [, gradeStr, topicStr] = practiceTopic.split(":");
    const grade = Number(gradeStr), topicIndex = Number(topicStr);
    const st = getProfState(grade, topicIndex);
    const startLevel = L.profSessionStartLevel ?? st.level;
    const level = L.profLevel ?? startLevel;
    const age = L.profAge ?? ageOf(ACTIVE);
    const topic = L.profTopic ?? CURRICULUM[grade].topics[topicIndex];
    const assessment = buildAssessment({
      answers: L.profAnswers ?? [], age, grade, topic,
      levelStart: startLevel, levelEnd: level,
      ageCap: maxLevelForAge(age, grade), earnedCap: st.earnedCap,
    });
    // Capacidade comprovada levanta o teto: a idade é o ponto de partida, não
    // uma prisão. O teto conquistado fica gravado no perfil.
    const earned = earnedCapAfterSession({
      earnedCap: st.earnedCap, level,
      accuracyPct: assessment.accuracyPct,
      avgTimeSec: assessment.avgTimeSec, targetSec: assessment.targetSec,
    });
    // O teto de +0,75 da sessão vale também para o nível gravado: o Professor
    // sobe "um pouco", nunca joga a criança direto no nível mestre.
    const sessionCap = Math.min(
      Math.max(L.profCap ?? effectiveCap({ age, grade, earnedCap: st.earnedCap }), earned.earnedCap),
      startLevel + 0.75,
    );
    const result = computeNextLevel({
      level, accuracyPct: assessment.accuracyPct, avgTimeSec: assessment.avgTimeSec,
      targetSec: assessment.targetSec, ageCap: sessionCap,
    });
    setProfState(grade, topicIndex, {
      level: result.level,
      streak: assessment.accuracyPct >= 85 ? st.streak + 1 : 0,
      earnedCap: earned.earnedCap,
    });
    pushProfessorSession(grade, topicIndex, level, assessment.accuracyPct, assessment.avgTimeSec);
    pushProfessorAssessment({
      ts: Date.now(), grade, topicIndex, topic,
      accuracyPct: assessment.accuracyPct, avgTimeSec: assessment.avgTimeSec,
      targetSec: assessment.targetSec, verdict: assessment.verdict,
      levelStart: assessment.levelStart, levelEnd: result.level,
      aiCount: assessment.aiCount, bankCount: assessment.bankCount,
    });
    assessmentHtml = renderAssessmentCard(assessment, {
      grade, topic, levelSaved: result.level,
      unlocked: earned.unlocked, earnedCap: earned.earnedCap,
    });
    const beforeTier = tierOf(startLevel), afterTier = tierOf(result.level);
    if (afterTier > beforeTier) promoHtml = `<div class="promo-banner">🎓 O Professor Virtual avaliou seu desempenho: você evoluiu para o nível ${afterTier === 3 ? "Mestre 👑" : "Desafio 🔥"}!</div>`;
    else if (afterTier < beforeTier) promoHtml = `<div class="promo-banner" style="background:#fff3bf">📚 Vamos reforçar um pouco: o Professor ajustou a dificuldade para você praticar mais.</div>`;
  }

  save();
  if (!failed && stars >= 2 && !promoHtml && !challengeWon) fanfare();

  $("res-stars").innerHTML =
    failed ? "" : [1, 2, 3].map(i => `<span class="${i <= stars ? "star-on" : "star-off"}">★</span>`).join("");
  $("res-title").textContent = failed
    ? "Acabaram as vidas! Tente de novo"
    : challengeWon
    ? "🎉 Desafio Concluído com Sucesso!"
    : acc === 100
    ? "🌟 Fase perfeita!"
    : challengeLost
    ? "⏰ Tempo Esgotado!"
    : "Fase concluída!";
  const avg = L.times.length ? totalTime / L.times.length : 0;
  const goalNote = !ACTIVE.admin && P.day.goalMet ? `<div class="stat-line good"><span>Meta do dia</span><b>✔ Batida! YouTube liberado</b></div>` : "";
  const capNote = grantedXp < wantedXp && !ACTIVE.admin
    ? `<div class="stat-line"><span>XP de treino</span><b>Reduzido: repetição do tópico ou limite diário (${TRAINING_XP_CAP} XP)</b></div>` : "";
  const focusNote = FOCUS_DISTRACTIONS_COUNT > 0 
    ? `<div class="stat-line"><span>Distrações na lição</span><b>${FOCUS_DISTRACTIONS_COUNT} aviso(s)</b></div>`
    : "";
  const challengeStat = targetTime > 0 ? `
    <div class="stat-line ${challengeWon ? "good" : "bad"}">
      <span>Meta do Desafio</span>
      <b>${fmtT(targetTime)} (${challengeWon ? "✔ Batida!" : "❌ Ultrapassou"})</b>
    </div>` : "";

  $("res-stats").innerHTML = `
    ${promoHtml}
    ${assessmentHtml}
    ${challengeHtml}
    <div class="stat-line"><span>Acertos de primeira</span><b>${L.firstTryCorrect}/${uniq} (${acc}%)</b></div>
    <div class="stat-line"><span>Erros</span><b>${L.mistakes}</b></div>
    <div class="stat-line"><span>Tempo total</span><b>${fmtT(totalTime)}</b></div>
    ${challengeStat}
    <div class="stat-line"><span>Tempo médio por questão</span><b>${fmtT(avg)}</b></div>
    <div class="stat-line"><span>Vidas restantes</span><b>${Math.max(0, L.hearts)}</b></div>${focusNote}${capNote}${goalNote}`;

  const navigateNext = (targetAction: () => void) => {
    if (shouldTakeBreak()) {
      openBreakScreen(targetAction);
    } else {
      targetAction();
    }
  };

  $("btn-next-phase").hidden = failed || !donePhase;
  $("btn-retry").onclick = () => {
    navigateNext(() => {
      if (donePhase) startPhase(donePhase);
      else if (practiceTopic === "__smart") startSmartPractice();
      else if (practiceTopic && practiceTopic.startsWith("__professor:")) {
        const [, g, t] = practiceTopic.split(":");
        startProfessorBatch(Number(g), Number(t));
      } else if (practiceTopic) startPractice(practiceTopic);
    });
  };
  $("btn-to-map").onclick = () => {
    navigateNext(() => {
      if (donePhase) { renderMap(donePhase.grade, donePhase.tier); show("screen-map"); }
      else if (practiceTopic && practiceTopic.startsWith("__professor:")) {
        renderProfessorTopics(Number(practiceTopic.split(":")[1]));
        show("screen-professor-topics");
      } else { renderHome(); show("screen-home"); }
    });
  };
  $("btn-next-phase").onclick = () => {
    if (!donePhase) return;
    navigateNext(() => {
      const currentGradePhases = gradePhasesFor(CURRENT_SUBJ, donePhase.grade, donePhase.tier);
      const nxt = currentGradePhases.find(p => p.index === donePhase.index + 1);
      if (nxt) startPhase(nxt); else { renderMap(donePhase.grade, donePhase.tier); show("screen-map"); }
    });
  };
  hud();
  stopFocusCam();
  L = null;
  show("screen-results");
}

/* ---------------- EXPLICAÇÃO PASSO A PASSO ---------------- */
let exSteps: Problem["steps"] = [];
let exIdx = 0;
let exOnClose: (() => void) | null = null;

function openExplain(q: Problem, onClose?: () => void) {
  exSteps = q.steps;
  exIdx = 0;
  exOnClose = onClose ?? null;
  $("overlay").hidden = false;
  renderExplainStep();
}
function renderExplainStep() {
  const st = exSteps[exIdx];
  $("explain-step-html").innerHTML = st.html ? `<div class="explain-step">${st.html}</div>` : "";
  $("explain-text").textContent = st.text;
  $("explain-pos").textContent = `${exIdx + 1}/${exSteps.length}`;
  ($("explain-prev") as HTMLButtonElement).disabled = exIdx === 0;
  $("explain-next").textContent = exIdx === exSteps.length - 1 ? "Entendi!" : "Próximo passo";

  // As explicações são escritas em português: a voz é pt-BR, salvo passo marcado com outro idioma.
  const lang = st.lang ?? "pt-BR";
  const explainSpeakBtn = $("btn-explain-speak") as HTMLButtonElement;
  if (explainSpeakBtn) {
    explainSpeakBtn.onclick = () => speak(st.text, lang);
  }
  // Fala automaticamente a explicação para crianças pequenas
  speak(st.text, lang);
}
$("explain-prev").onclick = () => { if (exIdx > 0) { exIdx--; renderExplainStep(); } };
$("explain-next").onclick = () => {
  if (exIdx < exSteps.length - 1) { exIdx++; renderExplainStep(); return; }
  $("overlay").hidden = true;
  const cb = exOnClose; exOnClose = null;
  cb?.();
};
$("btn-howto").onclick = () => { if (L) openExplain(L.queue[L.qi]); };
/* ---------------- MODO "CONVERSE COMIGO" (chat livre com IA) ---------------- */
interface ChatMsg { role: "user" | "bot"; text: string }
let CHAT: { topic: string | null; history: ChatMsg[] } = { topic: null, history: [] };
function convoBubble(role: "bot" | "user", text: string, hint?: string): HTMLDivElement {
  const log = $("convo-log");
  const div = document.createElement("div");
  div.className = "convo-bubble " + (role === "bot" ? "convo-bot" : "convo-user");
  div.innerHTML = `<div>${escapeHtml(text)}</div>` + (hint ? `<div class="convo-hint">${escapeHtml(hint)}</div>` : "");
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
  return div;
}
function startConverse() {
  CHAT = { topic: null, history: [] };
  $("convo-log").innerHTML = "";
  (($("convo-input") as HTMLInputElement)).placeholder = "Sobre o que vamos conversar hoje?";
  show("screen-converse");
  const greeting = "Hi! What do you want to talk about today?";
  convoBubble("bot", greeting, "Oi! Sobre o que você quer conversar hoje? Pode ser futebol, um filme, um jogo... qualquer coisa!");
  speak(greeting, "en-US");
}
async function sendChatMessage() {
  const input = $("convo-input") as HTMLInputElement;
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  convoBubble("user", text);
  const isFirst = !CHAT.topic;
  if (isFirst) {
    CHAT.topic = text;
    input.placeholder = "Continue a conversa (pode ser em português)...";
  }
  const historyBeforeThis = [...CHAT.history];
  CHAT.history.push({ role: "user", text });
  const loading = convoBubble("bot", "…");
  try {
    const res = await apiFetch(`/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: CHAT.topic, history: historyBeforeThis, message: text }),
    });
    const data = await res.json();
    loading.remove();
    if (!res.ok || data.error) {
      convoBubble("bot", "Oops! I could not reach the AI.", `Erro: ${data.error ?? "servidor indisponível"}. Verifique se o backend está rodando (npm run server).`);
      return;
    }
    convoBubble("bot", data.en, data.pt);
    CHAT.history.push({ role: "bot", text: data.en });
    speak(data.en, "en-US");
    addXp(5, "treino"); save(); hud();
  } catch {
    loading.remove();
    convoBubble("bot", "Oops! I could not reach the AI.", "Não consegui falar com o servidor de IA. Rode 'npm run server' no terminal e recarregue a página.");
  }
}
$("btn-convo-send").onclick = () => sendChatMessage();
$("convo-input").addEventListener("keydown", (ev) => { if (ev.key === "Enter") sendChatMessage(); });
$("btn-convo-next").onclick = () => startConverse();
$("btn-convo-close").onclick = () => { window.speechSynthesis?.cancel(); renderHome(); show("screen-home"); };



/* ---------------- DASHBOARD ---------------- */
function drawDashSpeedChart(canvas: HTMLCanvasElement, p: Progress) {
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

function drawDashTimeChart(canvas: HTMLCanvasElement, p: Progress) {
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

function computeStreak(p: Progress): number {
  let streak = 0;
  const d = new Date();
  if (p.day.xpToday > 0) { streak = 1; d.setDate(d.getDate() - 1); }
  for (let i = 0; i < 365; i++) {
    const k = dateKeyOf(d);
    if ((p.history[k] ?? 0) > 0) { streak++; d.setDate(d.getDate() - 1); } else break;
  }
  return streak;
}
function animateValue(el: HTMLElement, to: number, suffix = "", duration = 700) {
  const t0 = performance.now();
  const step = (t: number) => {
    const prog = Math.min(1, (t - t0) / duration);
    const eased = 1 - Math.pow(1 - prog, 3);
    el.textContent = `${Math.round(to * eased)}${suffix}`;
    if (prog < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function renderDash(targetKidId?: string) {
  hud();
  const targetProfile = targetKidId
    ? (REG.profiles.find(p => p.id === targetKidId) ?? ACTIVE)
    : (ACTIVE.admin ? (REG.profiles.find(p => !p.admin) ?? ACTIVE) : ACTIVE);
  const curP = targetProfile.id === ACTIVE.id ? P : loadProgress(targetProfile.id);

  const title = $("dash-title");
  if (title) {
    title.textContent = ACTIVE.admin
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

  const goal = ACTIVE.admin ? dailyGoalFor(targetProfile, curP) : dailyGoal();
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
    const curTier = getGradeTier(CURRENT_SUBJ, g);
    const phs = gradePhasesFor(CURRENT_SUBJ, g, curTier);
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
    backBtn.textContent = ACTIVE.admin ? "Voltar ao Painel Pai&Mãe" : "Voltar para o Início";
    backBtn.onclick = () => {
      if (ACTIVE.admin) {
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

/* ---------------- ANZAN ---------------- */
const STRATS: Record<string, { t: string; d: string }[]> = {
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
const MIX_NOTE = { t: "Misto + e −", d: "Vá acumulando: some um número, já subtraia o próximo, sempre da esquerda para a direita." };

interface AnzanCfg { op: "add" | "sub" | "mul" | "mix"; digits: number; terms: number; speedMs: number; rounds: number }
let AC: AnzanCfg = { op: "add", digits: 2, terms: 3, speedMs: 1500, rounds: 10 };
let anzanTimers: number[] = [];

function renderAnzanCfg() {
  syncCfgOutputs();
  renderStrategies();
}
function syncCfgOutputs() {
  $("out-digits").textContent = String(AC.digits);
  $("out-terms").textContent = String(AC.terms);
  $("out-speed").textContent = `${(AC.speedMs / 1000).toFixed(1)}s`;
  $("out-rounds").textContent = String(AC.rounds);
}
function renderStrategies() {
  const box = $("anzan-strategies");
  const cards = AC.op === "mix" ? [MIX_NOTE, ...STRATS.add.slice(0, 2)] : STRATS[AC.op];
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
    if (key === "op") AC.op = v as AnzanCfg["op"];
    else (AC as unknown as Record<string, number>)[key] = +v;
    syncCfgOutputs();
    renderStrategies();
  });
}
$("btn-anzan-start").onclick = () => anzanStart();

/* --- execução do anzan --- */
interface AnzanRun { round: number; correct: number; times: number[]; log: string[]; currentAnswer?: number; entry?: string; askedAt?: number; startWall: number }
let AR: AnzanRun | null = null;

function anzanTerm(digits: number): number {
  const lo = 10 ** (digits - 1), hi = 10 ** digits - 1;
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}
function buildRound(cfg: AnzanCfg): { terms: number[]; answer: number } {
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

function anzanStart() {
  noteStudyStart();
  AR = { round: 0, correct: 0, times: [], log: [], startWall: Date.now() };
  startGamma();
  $("anzan-progress").style.width = "0%";
  $("anzan-count").textContent = `0/${AC.rounds}`;
  show("screen-anzan-play");
  buildKeypad();
  nextAnzanRound();
}
function anzanStop(silent = false) {
  for (const t of anzanTimers) clearTimeout(t);
  anzanTimers = [];
  AR = null;
  stopGamma();
  if (!silent) { renderAnzanCfg(); show("screen-anzan-cfg"); }
}
$("btn-anzan-stop").onclick = () => anzanStop();

function nextAnzanRound() {
  if (!AR) return;
  if (AR.round >= AC.rounds) return anzanFinish();
  const { terms, answer } = buildRound(AC);
  AR.currentAnswer = answer;
  AR.round++;
  $("anzan-count").textContent = `${AR.round}/${AC.rounds}`;
  $("anzan-progress").style.width = `${((AR.round - 1) / AC.rounds) * 100}%`;
  $("flash-num").className = "countdown";
  $("flash-hint").textContent = AC.op === "mul" ? "multiplique!" : "some de cabeça!";
  let delay = 0;
  for (const n of ["3", "2", "1"]) {
    anzanTimers.push(window.setTimeout(() => { $("flash-num").textContent = n; }, delay));
    delay += 600;
  }
  anzanTimers.push(window.setTimeout(() => {
    if (!AR) return;
    $("flash-num").className = "";
    let i = 0;
    const showTerm = () => {
      if (!AR) return;
      if (i >= terms.length) return askAnzan(answer);
      $("flash-num").textContent = String(terms[i]);
      i++;
      anzanTimers.push(window.setTimeout(showTerm, AC.speedMs));
    };
    showTerm();
  }, delay));
  AR.entry = "";
  $("anzan-entry").textContent = "?";
  $("anzan-input-wrap").hidden = true;
  $("anzan-feedback").textContent = "";
}
/***** campos por rodada ficam na própria AnzanRun *****/

function askAnzan(_answer: number) {
  if (!AR) return;
  $("flash-num").textContent = "?";
  $("flash-hint").textContent = "quanto deu?";
  AR.askedAt = performance.now();
  AR.entry = "";
  $("anzan-entry").textContent = "_";
  $("anzan-input-wrap").hidden = false;
}
function keyPress(k: string) {
  const ar = AR;
  if (!ar || $("anzan-input-wrap").hidden) return;
  if (k === "del") ar.entry = (ar.entry ?? "").slice(0, -1);
  else if (k === "ok") return submitAnzan();
  else if ((ar.entry ?? "").length < 9) ar.entry = (ar.entry ?? "") + k;
  $("anzan-entry").textContent = ar.entry || "_";
}
function submitAnzan() {
  const ar = AR;
  if (!ar || !ar.entry) return;
  const dt = (performance.now() - (ar.askedAt ?? performance.now())) / 1000;
  const got = parseInt(ar.entry, 10);
  const ok = got === ar.currentAnswer;
  recordAnswer(`anzan-${AC.op}-d${AC.digits}`, ok, dt);
  ar.times.push(dt);
  if (ok) ar.correct++;
  ar.log.push(`#${ar.round}: ${got} ${ok ? "✓" : `✗ (era ${ar.currentAnswer})`} — ${dt.toFixed(1)}s`);
  const fb = $("anzan-feedback");
  fb.textContent = ok ? `Isso! ${ar.currentAnswer} em ${dt.toFixed(1)}s` : `Era ${ar.currentAnswer}. Você disse ${got}.`;
  fb.className = ok ? "ok" : "no";
  if (ok) beep(880, 0.12, "sine", 0.18); else wrongBuzz();
  anzanTimers.push(window.setTimeout(nextAnzanRound, 1400));
}
function buildKeypad() {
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

function anzanFinish() {
  const ar = AR;
  if (!ar) return;
  stopGamma();
  const avg = ar.times.length ? ar.times.reduce((s, t) => s + t, 0) / ar.times.length : 0;
  const pct = Math.round((ar.correct / AC.rounds) * 100);
  P.day.errorsToday += AC.rounds - ar.correct;
  addStudySeconds((Date.now() - ar.startWall) / 1000);
  LAST_STUDY_END = Date.now();
  addXp(ar.correct * 5, "treino");
  save(); hud();
  $("flash-num").textContent = pct >= 80 ? "すごい!" : pct >= 50 ? "Bom!" : "Continue treinando!";
  $("flash-hint").innerHTML = `<b>${ar.correct}/${AC.rounds} certos (${pct}%)</b> • tempo médio ${avg.toFixed(1)}s<br>` +
    ar.log.join("<br>");
  $("anzan-input-wrap").hidden = true;
  $("anzan-progress").style.width = "100%";
  AR = null;
}

/* ---------------- PROFESSOR VIRTUAL (IA LOCAL) ---------------- */
/** Nível gravado por série+tópico, migrando o formato antigo (chave = série)
 *  e o formato sem teto conquistado (`earnedCap` ausente → 1). */
function getProfState(grade: number, topicIndex: number): ProfTopicState {
  P.professor ??= { grade: 1, states: {}, sessions: [], assessments: [] };
  const states: Record<string, ProfTopicState | LegacyProfState> = P.professor.states;
  const key = `${grade}:${topicIndex}`;
  const saved = states[key];
  if (saved && typeof saved.level === "number") {
    const st: ProfTopicState = {
      level: Math.min(3, Math.max(1, saved.level)),
      streak: saved.streak ?? 0,
      earnedCap: Math.min(3, Math.max(1, Number(saved.earnedCap) || 1)),
    };
    states[key] = st;
    return st;
  }
  const legacy = saved ?? states[String(grade)];
  const raw = typeof legacy?.level === "number" ? legacy.level
    : legacy && "difficulty" in legacy && typeof legacy.difficulty === "number" ? legacy.difficulty
    : 1;
  const st: ProfTopicState = {
    level: Math.min(3, Math.max(1, raw)),
    streak: legacy?.streak ?? 0,
    earnedCap: Math.min(3, Math.max(1, Number(legacy?.earnedCap) || 1)),
  };
  states[key] = st;
  return st;
}
function setProfState(grade: number, topicIndex: number, next: ProfTopicState) {
  P.professor!.states[`${grade}:${topicIndex}`] = next;
  P.professor!.grade = grade;
  save();
}
function pushProfessorSession(grade: number, topicIndex: number, level: number, accuracyPct: number, avgTimeSec: number) {
  P.professor!.sessions.unshift({ grade, topicIndex, level, accuracyPct, avgTimeSec, ts: Date.now() });
  if (P.professor!.sessions.length > 100) P.professor!.sessions.length = 100;
}
/** Histórico de avaliações, mais recente primeiro — é o que o pai consulta. */
function pushProfessorAssessment(record: ProfAssessmentRecord) {
  const prof = P.professor!;
  prof.assessments.unshift(record);
  if (prof.assessments.length > 50) prof.assessments.length = 50;
  save();
}
/** "1,4" — o nível é contínuo, e a criança precisa ver que ele se move devagar. */
function fmtLevel(level: number): string {
  return level.toFixed(1).replace(".", ",");
}

/* --- tamanho da sessão: 6 questões não avaliam ninguém --- */
const PROF_SESSION_KEY = "shougaku_prof_session_v1";
function professorSessionSize(): number {
  const saved = Number(localStorage.getItem(PROF_SESSION_KEY));
  return SESSION_SIZES.some(n => n === saved) ? saved : DEFAULT_SESSION_SIZE;
}

/* --- pré-aquecimento do cache da IA ---
   A IA local leva ~40-60 s por exercício. Enquanto o aluno escolhe série e
   tópico, o servidor já pode estar gerando: é assim que o cache deixa de
   chegar vazio na hora da lição. */
const prefetchedAt = new Map<string, number>();
const PREFETCH_COOLDOWN_MS = 60_000;
function prefetchProfessor(grade: number, level: number, topicIndex?: number) {
  const key = `${grade}:${topicIndex ?? "*"}:${Math.round(level * 10)}`;
  const now = Date.now();
  const last = prefetchedAt.get(key);
  if (last !== undefined && now - last < PREFETCH_COOLDOWN_MS) return;
  prefetchedAt.set(key, now);
  const body: { grade: number; level: number; topicIndex?: number } = { grade, level };
  if (topicIndex !== undefined) body.topicIndex = topicIndex;
  try {
    void apiFetch(`/api/professor/prefetch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => { prefetchedAt.delete(key); });
  } catch {
    prefetchedAt.delete(key); // servidor fora do ar: tenta de novo na próxima visita
  }
}

/* --- reposição pela IA durante a sessão ---
   Numa sessão de 20 questões (~10 min) a fábrica produz ~10 exercícios novos.
   Em vez de jogá-los fora, eles entram no lugar das questões FUTURAS que ainda
   são do banco — a atual e as já respondidas nunca são tocadas. */
const PROF_REFILL_MS = 25_000;
let profRefillTimer: number | null = null;
let profRefillBusy = false;
function startProfessorRefill() {
  stopProfessorRefill();
  profRefillTimer = window.setInterval(() => { void refillProfessorQueue(); }, PROF_REFILL_MS);
}
function stopProfessorRefill() {
  if (profRefillTimer !== null) { clearInterval(profRefillTimer); profRefillTimer = null; }
}
async function refillProfessorQueue() {
  if (profRefillBusy) return;
  const lesson = L;
  if (!lesson || lesson.profGrade === undefined || lesson.profTopicIndex === undefined || lesson.profLevel === undefined) {
    stopProfessorRefill();
    return;
  }
  const grade = lesson.profGrade, topicIndex = lesson.profTopicIndex, level = lesson.profLevel;
  const topic = lesson.profTopic ?? CURRICULUM[grade].topics[topicIndex];
  const age = lesson.profAge ?? typicalAgeFor(grade);
  const pending = bankSlotsAhead(lesson);
  if (!pending.length) return;
  profRefillBusy = true;
  try {
    const ctx: ProfessorContext = {
      studentName: ACTIVE.name, grade, topicIndex, topic, level, age, count: pending.length,
    };
    const fetched = await fetchProfessorExercises(ctx);
    if (!fetched || !fetched.exercises.length) return;
    const after = L;
    if (!after || after.profGrade !== grade || after.profTopicIndex !== topicIndex) return;
    // Compõe só o que a IA entregou: o banco não precisa gerar completadores
    // que seriam descartados na linha seguinte.
    const aiOnly = { ...ctx, count: Math.min(pending.length, fetched.exercises.length) };
    const { exercises } = composeQueue(aiOnly, fetched.exercises, after.queue.map(q => q.prompt));
    const fresh = toProblems(exercises, grade, topic, level).filter(p => p.source === "ia");
    if (!fresh.length) return;
    // A fila andou durante a espera da rede: recalcula os alvos agora.
    const slots = bankSlotsAhead(after);
    let used = 0;
    for (const idx of slots) {
      if (used >= fresh.length) break;
      after.queue[idx] = fresh[used++];
    }
    if (used > 0) professorToast(`🧠 ${used} questão(ões) nova(s) da IA local entraram na fila`);
  } finally {
    profRefillBusy = false;
  }
}
/** Índices das questões ainda não exibidas que vieram do banco determinístico. */
function bankSlotsAhead(lesson: LessonState): number[] {
  const end = Math.min(lesson.queue.length, lesson.plannedTotal);
  const slots: number[] = [];
  for (let i = lesson.qi + 1; i < end; i++) {
    if (lesson.queue[i].source !== "ia") slots.push(i);
  }
  return slots;
}
function professorToast(text: string) {
  const el = document.createElement("div");
  el.className = "voice-fallback-toast";
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => {
    el.classList.add("voice-fallback-toast-out");
    setTimeout(() => el.remove(), 400);
  }, 4000);
}
function describeProfessorStatus(s: ProfessorStatus): string {
  if (!s.modelReady) return "📘 Usando o banco local agora; a IA local está aquecendo (leva ~1 min na primeira vez).";
  if (s.cached > 0) return `🧠 IA local (${s.model}) — ${s.cached} exercício(s) prontos no cache.`;
  if (s.generating) return `🧠 IA local (${s.model}) preparando exercícios em segundo plano${s.tokPerSec ? ` (${s.tokPerSec.toFixed(1)} tokens/s)` : ""}.`;
  return "📘 Banco local de exercícios — a IA local entra nos próximos lotes.";
}
function describeProfessorSource(fetched: ProfessorFetch | null, aiCount: number, total: number): string {
  const lote = `Lote de ${total} questões: ${aiCount} da IA local, ${total - aiCount} do banco.`;
  if (!fetched) return `⚠️ Ollama não está rodando — exercícios do banco local. ${lote}`;
  if (aiCount > 0) return `🧠 IA local (${fetched.model}) entrou nesta sessão. ${lote} ${fetched.cached} no cache.`;
  if (fetched.lastError) return `⚠️ IA local com problema (${fetched.lastError}) — exercícios do banco local. ${lote}`;
  if (!fetched.modelReady) return `📘 Usando o banco local agora; a IA local está aquecendo (leva ~1 min na primeira vez). ${lote}`;
  if (fetched.generating) return `🧠 IA local (${fetched.model}) preparando exercícios — ${fetched.cached} prontos no cache. ${lote}`;
  return `📘 Exercícios do banco local (instantâneos). ${lote}`;
}
/** Rótulos do veredito (iguais aos de `buildAssessment`) e classe de cor. */
const VERDICT_UI: Record<Assessment["verdict"], { label: string; css: string }> = {
  "domina": { label: "🏆 Domina", css: "domina" },
  "em desenvolvimento": { label: "📈 Em desenvolvimento", css: "desenvolvimento" },
  "precisa reforco": { label: "📚 Precisa reforçar", css: "reforco" },
};
/** Enunciados vêm da IA: nada entra no HTML sem passar por aqui. */
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, ch =>
    ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch === '"' ? "&quot;" : "&#39;");
}
/** Tópicos com avaliação "domina" na série — é isso que abre a série seguinte. */
function masteredTopicsIn(grade: number): number {
  const assessments = P.professor?.assessments ?? [];
  const best = new Set<number>();
  for (const a of assessments) {
    if (a.grade === grade && a.verdict === "domina") best.add(a.topicIndex);
  }
  return best.size;
}
function manualUnlocks(): number[] {
  P.professor ??= { grade: 1, states: {}, sessions: [], assessments: [], unlockedGrades: [] };
  P.professor.unlockedGrades ??= [];
  return P.professor.unlockedGrades;
}
function unlockGradeByParent(grade: number) {
  const list = manualUnlocks();
  if (!list.includes(grade)) list.push(grade);
  save();
  renderProfessorGrades();
  show("screen-professor-grades");
}
function renderProfessorGrades() {
  const groups: Record<string, number[]> = {
    shougakkou: [1, 2, 3, 4, 5, 6],
    chuugakkou: [7, 8, 9],
    colegial: [10, 11, 12],
  };
  const age = ageOf(ACTIVE);
  const manual = manualUnlocks();
  for (const [key, grades] of Object.entries(groups)) {
    const grid = $(`professor-grid-${key}`);
    grid.innerHTML = "";
    for (const g of grades) {
      const c = CURRICULUM[g];
      let level = 1, earnedCap = 1;
      for (let t = 0; t < c.topics.length; t++) {
        const st = getProfState(g, t);
        level = Math.max(level, st.level);
        earnedCap = Math.max(earnedCap, st.earnedCap);
      }
      const tier = tierOf(level);
      const cap = effectiveCap({ age, grade: g, earnedCap });
      const gate = gradeGate({
        grade: g, age, masteredIn: masteredTopicsIn, manual,
        labelFor: prev => CURRICULUM[prev]?.stageLabel ?? `${prev}º ano`,
      });
      const mastered = masteredTopicsIn(g);

      let note = "";
      if (!gate.unlocked) {
        note = `<div class="prof-age-note locked">🔒 ${escapeHtml(gate.reason)}</div>
          <button type="button" class="ghost-btn gc-unlock" data-unlock-grade="${g}">Liberar (Pai&Mãe)</button>`;
      } else if (g > gradeForAge(age)) {
        note = manual.includes(g)
          ? `<div class="prof-age-note unlocked">🔓 Liberada no Painel Pai&Mãe · teto de nível ${fmtLevel(cap)}.</div>`
          : `<div class="prof-age-note unlocked">🔓 ${escapeHtml(gate.reason)} · teto de nível ${fmtLevel(cap)}.</div>`;
      } else if (mastered > 0) {
        note = `<div class="prof-age-note">🏆 ${mastered} de ${TOPICS_PER_GRADE} tópicos dominados.</div>`;
      }

      const card = document.createElement("div");
      card.className = gate.unlocked ? "grade-card" : "grade-card grade-card-locked";
      card.style.setProperty("--g", c.color);
      card.innerHTML = `
        <div class="gc-top">
          <div class="gc-badge">${gate.unlocked ? g : "🔒"}</div>
          <div>
            <h3>${c.stageLabel}</h3>
            <div class="jp">${c.stageJp}</div>
          </div>
          <span class="tier-pill tier-${tier}">${tier === 3 ? "👑" : tier === 2 ? "🔥" : "⭐"} Nível ${fmtLevel(level)}</span>
        </div>${note}`;
      if (gate.unlocked) {
        card.onclick = () => { renderProfessorTopics(g); show("screen-professor-topics"); };
      }
      grid.appendChild(card);
    }
    for (const btn of grid.querySelectorAll<HTMLButtonElement>("button[data-unlock-grade]")) {
      const grade = Number(btn.dataset.unlockGrade);
      btn.onclick = ev => {
        ev.stopPropagation();
        gateAdmin(() => unlockGradeByParent(grade));
      };
    }
  }
  // Enquanto o aluno escolhe a série, a IA já começa a gerar para a última
  // série estudada — o cache deixa de chegar vazio na hora da lição.
  const lastGrade = Math.min(12, Math.max(1, P.professor?.grade ?? 1));
  let lastLevel = 1;
  for (let t = 0; t < CURRICULUM[lastGrade].topics.length; t++) {
    lastLevel = Math.max(lastLevel, getProfState(lastGrade, t).level);
  }
  prefetchProfessor(lastGrade, lastLevel);
}
function renderSessionSizePicker() {
  const box = $("professor-session-size");
  const current = professorSessionSize();
  box.innerHTML = `<span class="pss-label">Exercícios nesta sessão:</span>`;
  for (const size of SESSION_SIZES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pss-btn" + (size === current ? " on" : "");
    btn.textContent = size === 20 ? "20 (avaliação completa)" : String(size);
    btn.onclick = () => {
      localStorage.setItem(PROF_SESSION_KEY, String(size));
      renderSessionSizePicker();
    };
    box.appendChild(btn);
  }
  const hint = document.createElement("span");
  hint.className = "pss-hint";
  hint.textContent = current >= 20
    ? "sessão longa: dá base para avaliar e tempo para a IA local entrar"
    : current >= 12
    ? "sessão padrão"
    : "sessão curta: avaliação menos confiável";
  box.appendChild(hint);
}
function renderProfessorTopics(grade: number) {
  $("professor-topics-title").innerHTML = `${CURRICULUM[grade].stageLabel} — Professor Virtual`;
  renderSessionSizePicker();
  const list = $("professor-topics-list");
  list.innerHTML = "";
  const age = hasBirth(ACTIVE) ? ageOf(ACTIVE) : typicalAgeFor(grade);
  const ageCap = maxLevelForAge(age, grade);
  let gradeLevel = 1;
  if (hasBirth(ACTIVE) && ageCap === 1) {
    const note = document.createElement("div");
    note.className = "prof-age-note";
    note.textContent = `ℹ️ Série acima da idade típica (${age} anos): começamos no nível 1 e liberamos conforme o desempenho.`;
    list.appendChild(note);
  }
  CURRICULUM[grade].topics.forEach((topic, index) => {
    const st = getProfState(grade, index);
    const cap = effectiveCap({ age, grade, earnedCap: st.earnedCap });
    const level = Math.min(st.level, cap);
    gradeLevel = Math.max(gradeLevel, level);
    const tier = tierOf(level);
    const last = P.professor?.assessments.find(a => a.grade === grade && a.topicIndex === index);
    const lastLine = last
      ? `<span class="sub">última avaliação: ${VERDICT_UI[last.verdict].label} · ${last.accuracyPct}% · ${Math.round(last.avgTimeSec)} s/questão</span>`
      : `<span class="sub">ainda sem avaliação neste tópico</span>`;
    const unlockTag = cap > ageCap
      ? `<span class="prof-unlock-tag">🔓 teto ${fmtLevel(cap)}</span>`
      : "";
    const row = document.createElement("button");
    row.className = "phase-row";
    row.innerHTML = `
      <span class="phase-num">${index + 1}</span>
      <span class="phase-info">
        <span class="name">${topic}</span>
        ${lastLine}
      </span>
      ${unlockTag}
      <span class="tier-pill tier-${tier}">${tier === 3 ? "👑" : tier === 2 ? "🔥" : "⭐"} Nível ${fmtLevel(level)}</span>`;
    row.onclick = () => startProfessorBatch(grade, index);
    list.appendChild(row);
  });
  renderProfessorHistory(grade);
  // Pré-aquece a série inteira: os 4 tópicos entram na fila do servidor.
  prefetchProfessor(grade, gradeLevel);
}
/** Histórico consultável: o pai abre e vê sessão por sessão o que aconteceu. */
function renderProfessorHistory(grade: number) {
  const box = $("professor-history");
  const mine = (P.professor?.assessments ?? []).filter(a => a.grade === grade).slice(0, 12);
  if (!mine.length) { box.innerHTML = ""; box.hidden = true; return; }
  box.hidden = false;
  const rows = mine.map(a => `
    <div class="assess-hist-row">
      <span class="assess-hist-when">${new Date(a.ts).toLocaleDateString("pt-BR")}</span>
      <span class="assess-hist-topic">${escapeHtml(a.topic)}</span>
      <span class="assess-hist-verdict v-${VERDICT_UI[a.verdict].css}">${VERDICT_UI[a.verdict].label}</span>
      <span class="assess-hist-num">${a.accuracyPct}% de acerto</span>
      <span class="assess-hist-num">${Math.round(a.avgTimeSec)} s/questão (meta ${Math.round(a.targetSec)} s)</span>
      <span class="assess-hist-num">nível ${fmtLevel(a.levelStart)} → ${fmtLevel(a.levelEnd)}</span>
      <span class="assess-hist-num">🧠 ${a.aiCount} · 📘 ${a.bankCount}</span>
    </div>`).join("");
  box.innerHTML = `<details class="assess-history">
    <summary>📊 Histórico de avaliações desta série (${mine.length})</summary>
    ${rows}
  </details>`;
}
/**
 * O cartão de avaliação: a resposta à pergunta "meu filho aprendeu alguma
 * coisa?". Feito para o pai ler — números, não só emoji.
 */
function renderAssessmentCard(
  a: Assessment,
  opts: { grade: number; topic: string; levelSaved: number; unlocked: boolean; earnedCap: number },
): string {
  const verdictCss = VERDICT_UI[a.verdict].css;
  const dentroDaMeta = a.avgTimeSec <= a.targetSec;
  const listBlock = (title: string, items: string[], css: string) => items.length
    ? `<div class="assess-list ${css}"><h4>${title}</h4><ul>${items.map(t => `<li>${escapeHtml(t)}</li>`).join("")}</ul></div>`
    : "";
  const unlockBlock = opts.unlocked
    ? `<div class="assess-unlock">🔓 Capacidade comprovada: liberado o nível ${fmtLevel(opts.earnedCap)} acima do sugerido para a idade</div>`
    : a.unlockedAboveAge
    ? `<div class="assess-unlock">🔓 Nível ${fmtLevel(opts.earnedCap)} liberado por desempenho, acima do sugerido para a idade</div>`
    : "";
  return `
  <div class="assess-card">
    <div class="assess-head">
      <span class="assess-verdict v-${verdictCss}">${a.verdictLabel}</span>
      <span class="assess-where">${opts.grade}º ano · ${escapeHtml(opts.topic)}</span>
    </div>
    <div class="assess-sub">Avaliação da sessão do Professor Virtual — ${a.answered} questão(ões) respondida(s)</div>
    <div class="assess-grid">
      <div class="assess-cell"><span>Acertos</span><b>${a.correct}/${a.answered} (${a.accuracyPct}%)</b></div>
      <div class="assess-cell ${dentroDaMeta ? "good" : "bad"}"><span>Tempo por questão</span><b>${Math.round(a.avgTimeSec)} s (meta ${Math.round(a.targetSec)} s)</b></div>
      <div class="assess-cell"><span>Rápidas e certas</span><b>${a.fastCorrect} · lentas ${a.slowCorrect}</b></div>
      <div class="assess-cell"><span>Nível</span><b>${fmtLevel(a.levelStart)} → ${fmtLevel(a.levelEnd)}</b></div>
      <div class="assess-cell"><span>Nível gravado</span><b>${fmtLevel(opts.levelSaved)}</b></div>
      <div class="assess-cell"><span>Procedência</span><b>🧠 ${a.aiCount} IA · 📘 ${a.bankCount} banco</b></div>
    </div>
    ${listBlock("✅ O que domina", a.strengths, "good")}
    ${listBlock("⚠️ Onde falhou", a.gaps, "bad")}
    ${unlockBlock}
    <div class="assess-rec">📌 <b>Recomendação:</b> ${escapeHtml(a.recommendation)}</div>
  </div>`;
}
async function startProfessorBatch(grade: number, topicIndex: number) {
  let age = ageOf(ACTIVE);
  let presumed = false;
  if (!hasBirth(ACTIVE)) {
    const asked = await askBirthDate(grade);
    age = asked.age;
    presumed = asked.presumed;
  }
  show("screen-professor-loading");
  const status = $("professor-status");
  const count = professorSessionSize();
  status.textContent = `🧠 Falando com o Professor (IA local) — sessão de ${count} questões...`;
  const st = getProfState(grade, topicIndex);
  // Idade é o ponto de partida; o teto conquistado manda quando é maior.
  const cap = effectiveCap({ age, grade, earnedCap: st.earnedCap });
  const level = Math.min(st.level, cap);
  const topic = CURRICULUM[grade].topics[topicIndex];
  const ctx: ProfessorContext = {
    studentName: ACTIVE.name, grade, topicIndex, topic, level, age, count
  };
  // Mantém a fábrica produzindo exatamente esta chave durante a sessão.
  prefetchProfessor(grade, level, topicIndex);
  // O status chega antes do lote e conta a verdade ao aluno enquanto ele espera.
  void fetchProfessorStatus(grade, topicIndex, level).then(s => {
    if (s) status.textContent = describeProfessorStatus(s);
  });
  const fetched = await fetchProfessorExercises(ctx);
  const { exercises, aiCount } = composeQueue(ctx, fetched?.exercises ?? []);
  status.textContent = describeProfessorSource(fetched, aiCount, count);
  beginLesson({
    phase: null, practiceTopicId: `__professor:${grade}:${topicIndex}`,
    queue: toProblems(exercises, grade, topic, level),
    qi: 0, hearts: -1, mistakes: 0, attempts: 0, firstTryCorrect: 0,
    qStart: performance.now(), times: [], pendingRequeue: null,
    profLevel: level, profSessionStartLevel: level, profCap: cap, profEarnedCap: st.earnedCap,
    profGrade: grade, profTopicIndex: topicIndex, profTopic: topic, profAge: age,
    profAnswers: [],
  });
  if (presumed) {
    const foot = $("lesson-foot-note");
    foot.textContent = `idade presumida: ${age} anos — cadastre o nascimento para calibrar`;
    foot.hidden = false;
  }
  heartsHud(-1);
  startTimerHud();
  // Sessão longa: a IA vai entregando exercícios novos e eles entram no lugar
  // das questões futuras que ainda são do banco.
  startProfessorRefill();
  show("screen-lesson");
}
/**
 * Adaptação dentro da sessão: o nível anda a cada resposta e as questões que
 * ainda não apareceram são regeradas no novo nível (banco local, instantâneo).
 * As questões já trocadas pela IA são preservadas — regenerá-las apagaria
 * justamente o que o aluno precisa ver vindo do phi-4.
 */
function adaptProfessorLevel(ok: boolean, seconds: number) {
  if (!L || L.profLevel === undefined || L.profGrade === undefined || L.profTopicIndex === undefined) return;
  const grade = L.profGrade, topicIndex = L.profTopicIndex;
  const age = L.profAge ?? typicalAgeFor(grade);
  const res = updateLevelAfterAnswer({
    level: L.profLevel, ok, seconds,
    targetSec: targetTimeSecFor(age, L.profLevel),
    ageCap: L.profCap ?? 3,
    sessionStartLevel: L.profSessionStartLevel ?? L.profLevel,
  });
  if (res.level === L.profLevel) return;
  L.profLevel = res.level;
  // Só as questões ainda não exibidas do lote planejado e vindas do banco: as
  // repetições de erro ficam no fim da fila e continuam valendo.
  const slots = bankSlotsAhead(L);
  if (slots.length) {
    const topic = L.profTopic ?? CURRICULUM[grade].topics[topicIndex];
    const { exercises } = composeQueue({
      studentName: ACTIVE.name, grade, topicIndex, topic, level: res.level, age, count: slots.length
    }, [], L.queue.map(q => q.prompt));
    const fresh = toProblems(exercises, grade, topic, res.level);
    for (let i = 0; i < fresh.length && i < slots.length; i++) L.queue[slots[i]] = fresh[i];
  }
  if (res.note === "subiu") professorToast("⚡ Acertou rápido — o Professor aumentou um pouco a dificuldade");
  else if (res.note === "desceu") professorToast("📚 Vamos reforçar: dificuldade ajustada");
}

/* ---------------- NUVEM: mesmo progresso em qualquer aparelho ---------------- */
let cloudMsg = "";
let cloudBusy = false;
/** Puxa da nuvem, funde com o que há aqui (nada se perde) e devolve o resultado para a nuvem. */
async function cloudSyncAll(): Promise<void> {
  if (!cloud.familyCode() || cloudBusy) return;
  cloudBusy = true;
  try {
    const regDoc = await cloud.cloudGet("registry", "main");
    if (regDoc) {
      REG = mergeRegistry(REG, JSON.parse(regDoc.json));
      ACTIVE = REG.profiles.find(p => p.id === REG.activeId) ?? REG.profiles[0];
      REG.activeId = ACTIVE.id;
      saveRegistry(REG);
    }
    await cloud.cloudPut("registry", "main", JSON.stringify(REG), REG.updatedAt ?? Date.now());
    for (const kid of REG.profiles.filter(p => !p.admin)) {
      const doc = await cloud.cloudGet("progress", kid.id);
      const local = kid.id === ACTIVE.id ? P : loadProgress(kid.id);
      const merged = doc ? mergeProgress(local, JSON.parse(doc.json)) : local;
      persistProgress(kid.id, merged);
      const fresh = loadProgress(kid.id); // normaliza (migrações, virada de dia)
      if (kid.id === ACTIVE.id) P = fresh;
      if (!doc || (merged.updatedAt ?? 0) > doc.updatedAt) await cloud.cloudPut("progress", kid.id, JSON.stringify(merged), merged.updatedAt ?? Date.now());
    }
    cloudMsg = `Sincronizado às ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
    if (!L && !AR) { hud(); fillProfileSelect(); if (currentScreen === "screen-home") renderHome(); }
  } catch {
    cloudMsg = "Sem conexão com a nuvem agora (o progresso continua salvo neste aparelho).";
  } finally {
    cloudBusy = false;
    renderCloudPanel();
  }
}
/** Entrar numa família existente: aparelho sem estudo adota os perfis da nuvem; com estudo, funde. */
async function joinFamily(raw: string): Promise<string> {
  const code = raw.trim().toLowerCase();
  if (!cloud.validCode(code)) return "O código tem 32 letras/números (de 0 a 9 e a a f).";
  cloud.setFamilyCode(code);
  try {
    const doc = await cloud.cloudGet("registry", "main");
    if (!doc) { cloud.setFamilyCode(null); return "Código não encontrado. Confira com o aparelho que criou a família."; }
    const remote = JSON.parse(doc.json) as Registry;
    const noStudy = REG.profiles.filter(p => !p.admin).every(p => { const x = loadProgress(p.id); return x.xp === 0 && !Object.keys(x.stars).length; });
    REG = noStudy ? remote : mergeRegistry(REG, remote);
    ACTIVE = REG.profiles.find(p => p.id === REG.activeId) ?? REG.profiles[0];
    REG.activeId = ACTIVE.id;
    saveRegistry(REG);
    P = loadProgress(ACTIVE.id);
  } catch {
    cloud.setFamilyCode(null);
    return "Não consegui falar com a nuvem. Verifique a internet e tente de novo.";
  }
  await cloudSyncAll();
  return "";
}
function renderCloudPanel() {
  const box = document.getElementById("cloud-panel");
  if (!box) return;
  const code = cloud.familyCode();
  box.innerHTML = "";
  const line = (html: string) => { const p = document.createElement("p"); p.className = "muted"; p.innerHTML = html; box.appendChild(p); return p; };
  const btn = (label: string, fn: () => void | Promise<void>, cls = "ghost-btn") => { const b = document.createElement("button"); b.className = cls; b.textContent = label; b.onclick = () => { void fn(); }; box.appendChild(b); return b; };
  if (!code) {
    line("Sem isto, cada aparelho começa do zero. Crie o código num aparelho e digite o mesmo código nos outros: perfis, estrelas, XP e histórico passam a ser os mesmos.");
    btn("☁️ Criar código da família (este aparelho)", async () => {
      cloud.setFamilyCode(cloud.newFamilyCode());
      cloudMsg = "Enviando…"; renderCloudPanel();
      await cloudSyncAll();
    }, "big-btn alt");
    const row = document.createElement("div"); row.className = "yt-input-row";
    const inp = document.createElement("input"); inp.placeholder = "Já tenho um código (32 caracteres)"; inp.autocomplete = "off"; row.appendChild(inp);
    const go = document.createElement("button"); go.className = "big-btn"; go.textContent = "Entrar"; row.appendChild(go);
    box.appendChild(row);
    const msg = line("");
    go.onclick = async () => { msg.textContent = "Conectando…"; const err = await joinFamily(inp.value); if (err) msg.textContent = err; };
    return;
  }
  line(`Código da família: <b style="user-select:all;font-family:monospace">${code}</b><br>Guarde com cuidado: quem tem o código vê e altera o progresso. Digite-o nos outros aparelhos (Painel Pai&amp;Mãe → Sincronização).`);
  line(cloudMsg || "Pronto para sincronizar.");
  btn("🔄 Sincronizar agora", () => cloudSyncAll());
  btn("📋 Copiar código", async () => { try { await navigator.clipboard.writeText(code); cloudMsg = "Código copiado."; } catch { cloudMsg = "Não consegui copiar: selecione o código e copie."; } renderCloudPanel(); });
  btn("⛔ Desligar neste aparelho", () => { cloud.setFamilyCode(null); cloudMsg = ""; renderCloudPanel(); }, "danger-btn");
}
window.setTimeout(() => { void cloudSyncAll(); }, 900);

/* ---------------- PERFIS + PIN PAI&MÃE ---------------- */
const PROFILE_COLORS = ["#2f9e44", "#e64980", "#f59f00", "#7048e8", "#1971c2", "#e8590c"];

function fallbackSha256(ascii: string): string {
  function rightRotate(value: number, amount: number) {
    return (value >>> amount) | (value << (32 - amount));
  }
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  const lengthProperty = "length";
  let i = 0, j = 0;
  let result = "";
  const words: number[] = [];
  const asciiBitLength = ascii[lengthProperty] * 8;
  let hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;

  const isComposite: Record<number, boolean> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (i = 0; i < 300; i += candidate) {
        isComposite[i] = true;
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  hash = hash.slice(0, 8);

  ascii += "\x80";
  while (ascii[lengthProperty] % 64 - 56) ascii += "\x00";
  for (i = 0; i < ascii[lengthProperty]; i++) {
    j = ascii.charCodeAt(i);
    if (j >> 8) return "";
    words[i >> 2] |= j << ((3 - i) % 4) * 8;
  }
  words[words[lengthProperty]] = (asciiBitLength / maxWord) | 0;
  words[words[lengthProperty]] = asciiBitLength;

  for (j = 0; j < words[lengthProperty]; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const s0 = rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3);
      const s1 = rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10);
      const temp1 = hash[7] + (rightRotate(hash[4], 6) ^ rightRotate(hash[4], 11) ^ rightRotate(hash[4], 25)) +
        ((hash[4] & hash[5]) ^ (~hash[4] & hash[6])) + k[i] +
        (w[i] = i < 16 ? w[i] : (w[i - 16] + s0 + w[i - 7] + s1) | 0);
      const temp2 = (rightRotate(hash[0], 2) ^ rightRotate(hash[0], 13) ^ rightRotate(hash[0], 22)) +
        ((hash[0] & hash[1]) ^ (hash[0] & hash[2]) ^ (hash[1] & hash[2]));

      hash = [(temp1 + temp2) | 0, hash[0], hash[1], hash[2], (hash[3] + temp1) | 0, hash[4], hash[5], hash[6]];
    }
    for (i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }
  for (i = 0; i < 8; i++) {
    for (j = 3; j >= 0; j--) {
      const b = (hash[i] >> (8 * j)) & 255;
      result += (b < 16 ? "0" : "") + b.toString(16);
    }
  }
  return result;
}

async function sha256Hex(text: string): Promise<string> {
  try {
    if (typeof window !== "undefined" && window.crypto && window.crypto.subtle && typeof window.crypto.subtle.digest === "function") {
      const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
    }
  } catch {
    /* fallback se crypto.subtle falhar em redes locais ou contextos não-https */
  }
  return fallbackSha256(text);
}

function switchProfile(id: string) {
  save();
  let target = REG.profiles.find(p => p.id === id);
  if (!target && id === "admin") {
    target = { id: "admin", name: "Pai&Mãe", admin: true, color: "#1971c2" };
    REG.profiles.push(target);
  }
  if (!target) return;
  ACTIVE = target;
  REG.activeId = target.id;
  saveActiveMeta();
  cleanupAll();
  P = loadProgressWithSync(target.id);
  fillProfileSelect();
  if (ACTIVE.admin) { renderParent(); show("screen-parent"); }
  else { renderHome(); show("screen-home"); }
}

/* portão do painel: define o PIN no 1º acesso, depois pede sempre */
let pinMode: "setup" | "unlock" | "change" | "recover" = "unlock";
let pinCallback: (() => void) | null = null;
function gateAdmin(cb: () => void) {
  pinMode = REG.pinHash ? "unlock" : "setup";
  pinCallback = cb;
  preparePinScreen();
  show("screen-pin");
}
/** "Esqueceu o PIN?": só quem sabe a palavra de recuperação (criada junto com o PIN) redefine. */
function startPinRecovery() {
  pinMode = "recover";
  pinCallback = null;
  preparePinScreen();
  show("screen-pin");
}
/** Painel já aberto (PIN conhecido): trocar o PIN. */
function forcePinSetup() {
  pinMode = "change";
  pinCallback = null;
  preparePinScreen();
  show("screen-pin");
}
function preparePinScreen() {
  $("pin-title").textContent = pinMode === "unlock" ? "Painel Pai&Mãe — digite o PIN"
    : pinMode === "recover" ? "Digite a palavra de recuperação"
    : pinMode === "change" ? "Defina um novo PIN" : "Crie um PIN para o Painel Pai&Mãe";
  const recWrap = $("pin-recovery-wrap");
  const recInput = $("pin-recovery") as HTMLInputElement;
  recWrap.hidden = pinMode === "unlock";
  recInput.value = "";
  recInput.placeholder = pinMode === "recover" ? "Palavra de recuperação" : "Crie uma palavra de recuperação (para quem esquecer o PIN)";
  ($("pin-input") as HTMLInputElement).hidden = pinMode === "recover";
  $("pin-msg").textContent = "";
  const pinInput = $("pin-input") as HTMLInputElement;
  const pinConf = $("pin-confirm") as HTMLInputElement;
  pinInput.value = "";
  const conf = $("pin-confirm-wrap");
  conf.hidden = pinMode === "unlock" || pinMode === "recover";
  if (!conf.hidden) pinConf.value = "";
  $("btn-pin-go").textContent = pinMode === "unlock" ? "Entrar" : "Salvar PIN";

  const forgotBtn = $("btn-pin-forgot");
  if (forgotBtn) forgotBtn.hidden = pinMode !== "unlock";

  pinInput.onkeydown = (e) => {
    if (e.key === "Enter") {
      if (pinMode === "unlock" || conf.hidden) {
        ($("btn-pin-go") as HTMLButtonElement).click();
      } else {
        pinConf.focus();
      }
    }
  };
  pinConf.onkeydown = (e) => {
    if (e.key === "Enter") ($("btn-pin-go") as HTMLButtonElement).click();
  };

  setTimeout(() => pinInput.focus(), 100);
}
$("btn-pin-cancel").onclick = () => {
  pinCallback = null;
  fillProfileSelect();
  ACTIVE.admin ? (renderParent(), show("screen-parent")) : (renderHome(), show("screen-home"));
};
const btnForgot = $("btn-pin-forgot");
if (btnForgot) btnForgot.onclick = () => startPinRecovery();

$("btn-pin-go").onclick = async () => {
  const pinInp = $("pin-input") as HTMLInputElement;
  const pinConf = $("pin-confirm") as HTMLInputElement;
  const v = pinInp.value.trim();
  const msg = $("pin-msg");
  msg.textContent = "";
  const recWord = ($("pin-recovery") as HTMLInputElement).value.trim().toLowerCase();

  if (pinMode === "recover") {
    if (!REG.recoveryHash) {
      msg.textContent = "Este PIN foi criado sem palavra de recuperação. Para redefinir, apague os dados do site no navegador (o progresso local será perdido).";
      return;
    }
    if ((await sha256Hex(`rec:${recWord}`)) !== REG.recoveryHash) { msg.textContent = "Palavra de recuperação incorreta."; return; }
    pinMode = "change";
    preparePinScreen();
    $("pin-msg").textContent = "Certo! Agora defina o novo PIN e uma nova palavra de recuperação.";
    return;
  }

  if (!/^\d{4,8}$/.test(v)) {
    msg.textContent = "O PIN deve conter apenas números, entre 4 e 8 dígitos (ex: 1234).";
    pinInp.focus();
    return;
  }
  const admin = REG.profiles.find(p => p.admin) ?? { id: "admin", name: "Pai&Mãe", admin: true, color: "#1971c2" };
  if (!REG.profiles.some(p => p.admin)) REG.profiles.push(admin);

  try {
    if (pinMode === "unlock") {
      const hash = await sha256Hex(v);
      if (hash !== REG.pinHash) {
        msg.textContent = "PIN incorreto. Tente novamente ou clique abaixo para redefinir.";
        pinInp.value = "";
        pinInp.focus();
        return;
      }
      pinMode = "unlock";
      const cb = pinCallback;
      pinCallback = null;
      if (cb) cb();
      else switchProfile(admin.id);
      return;
    }

    const c = pinConf.value.trim();
    if (!c) {
      msg.textContent = "Digite a confirmação do PIN no segundo campo.";
      pinConf.focus();
      return;
    }
    if (v !== c) {
      msg.textContent = "Os dois campos não são iguais. Digite o mesmo PIN nos dois.";
      pinConf.focus();
      return;
    }

    if (recWord.length < 3) {
      msg.textContent = "Crie também uma palavra de recuperação (mínimo 3 letras): ela é o único jeito de redefinir o PIN.";
      return;
    }
    REG.pinHash = await sha256Hex(v);
    REG.recoveryHash = await sha256Hex(`rec:${recWord}`);
    saveActiveMeta();
    pinMode = "unlock";
    msg.textContent = "";
    const cb = pinCallback;
    pinCallback = null;
    if (cb) cb();
    else switchProfile(admin.id);
  } catch (err) {
    msg.textContent = "Erro ao processar PIN: " + ((err as Error)?.message || "tente novamente");
  }
};

function ageOf(pr: ProfileMeta): number {
  if (!pr.birth) return pr.age ?? 7;
  const b = new Date(`${pr.birth}T00:00:00`);
  if (isNaN(b.getTime())) return pr.age ?? 7;
  const n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  const m = n.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && n.getDate() < b.getDate())) a--;
  return Math.min(120, Math.max(2, a));
}
/** Sem data de nascimento a idade é um chute: quem chuta não calibra dificuldade. */
function hasBirth(pr: ProfileMeta): boolean {
  if (!pr.birth) return false;
  return !isNaN(new Date(`${pr.birth}T00:00:00`).getTime());
}
/** Modal que pede a data antes do Professor começar; "pular" usa a idade típica da série. */
function askBirthDate(grade: number): Promise<{ age: number; presumed: boolean }> {
  const { promise, resolve } = deferred<{ age: number; presumed: boolean }>();
  const modal = $("birth-gate-modal");
  const input = $<HTMLInputElement>("birth-gate-input");
  input.max = new Date().toISOString().slice(0, 10);
  input.value = ACTIVE.birth ?? "";
  $("birth-gate-note").textContent =
    `Sem a data, o Professor usa a idade típica do ${grade}º ano (${typicalAgeFor(grade)} anos).`;
  modal.hidden = false;
  $("birth-gate-save").onclick = () => {
    const value = input.value;
    if (!value || isNaN(new Date(`${value}T00:00:00`).getTime())) { input.focus(); return; }
    ACTIVE.birth = value;
    saveActiveMeta();
    modal.hidden = true;
    resolve({ age: ageOf(ACTIVE), presumed: false });
  };
  $("birth-gate-skip").onclick = () => {
    modal.hidden = true;
    resolve({ age: typicalAgeFor(grade), presumed: true });
  };
  return promise;
}
function deleteProfile(id: string) {
  const pr = REG.profiles.find(p => p.id === id);
  if (!pr || pr.admin) return;
  REG.profiles = REG.profiles.filter(p => p.id !== id);
  REG.deleted = [...new Set([...(REG.deleted ?? []), id])]; // a nuvem não traz o perfil de volta
  if (REG.goals) delete REG.goals[id];
  localStorage.removeItem(progKey(id));
  if (ACTIVE.id === id) {
    const next = REG.profiles.find(p => !p.admin) ?? REG.profiles[0];
    ACTIVE = next;
    REG.activeId = next.id;
    cleanupAll();
    P = loadProgressWithSync(next.id);
  }
  saveActiveMeta();
  fillProfileSelect();
  renderProfiles();
}

function renderProfiles() {
  hud();
  const list = $("profile-list");
  list.innerHTML = "";
  for (const pr of REG.profiles) {
    const card = document.createElement("div");
    card.className = "profile-card" + (pr.id === ACTIVE.id ? " active" : "");
    card.style.setProperty("--pc", pr.color);
    const kp = loadProgress(pr.id);
    const birthField = pr.admin ? "" :
      `<label class="age-edit">Nascimento <input type="date" class="age-input" value="${pr.birth ?? ""}" data-birth-for="${pr.id}"> <span class="muted">(${ageOf(pr)} anos)</span></label>
       <button class="danger-btn del-btn" data-del-for="${pr.id}">Excluir perfil</button>`;
    card.innerHTML = `<div class="avatar">${pr.admin ? "P&amp;M" : escapeHtml(pr.name.slice(0, 2).toUpperCase())}</div>
      <b>${escapeHtml(pr.name)}</b><div class="sub">${pr.admin ? "administração" : `${kp.xp} XP • ${Object.values(kp.stars).filter(s => s > 0).length} fases`}</div>${birthField}`;
    card.onclick = () => { if (pr.admin) gateAdmin(() => switchProfile(pr.id)); else switchProfile(pr.id); };
    list.appendChild(card);
  }
  for (const inp of list.querySelectorAll<HTMLInputElement>("input[data-birth-for]")) {
    inp.onclick = ev => ev.stopPropagation();
    inp.onchange = () => {
      const pr = REG.profiles.find(x => x.id === inp.dataset.birthFor);
      if (!pr) return;
      pr.birth = inp.value || undefined;
      saveActiveMeta();
      renderProfiles();
    };
  }
  for (const btn of list.querySelectorAll<HTMLButtonElement>("button[data-del-for]")) {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      if (btn.dataset.arm !== "1") {
        btn.dataset.arm = "1";
        btn.textContent = "Apagar tudo? Confirma!";
        setTimeout(() => { btn.dataset.arm = ""; btn.textContent = "Excluir perfil"; }, 4000);
        return;
      }
      deleteProfile(btn.dataset.delFor!);
    };
  }
}

$("btn-new-profile").onclick = () => {
  const input = $("new-profile-name") as HTMLInputElement;
  const birthInput = $("new-profile-birth") as HTMLInputElement;
  const name = input.value.trim();
  if (!name) { input.focus(); return; }
  const id = `kid${Date.now()}`;
  REG.profiles.push({ id, name, color: PROFILE_COLORS[REG.profiles.length % PROFILE_COLORS.length], birth: birthInput.value || undefined });
  saveActiveMeta();
  input.value = ""; birthInput.value = "";
  renderProfiles();
};

/* ---------------- CAMPEONATO SEMANAL E MENSAL ---------------- */
// Pontuação transparente: XP ganho no período − 2×erros + 2×minutos estudados.
function weekKeys(): string[] {
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const keys: string[] = [];
  for (let i = 0; i < 7; i++) keys.push(dateKeyOf(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)));
  return keys;
}
function monthKeys(): string[] {
  const now = new Date();
  const nDays = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const keys: string[] = [];
  for (let i = 1; i <= nDays; i++) keys.push(dateKeyOf(new Date(now.getFullYear(), now.getMonth(), i)));
  return keys;
}
function sumRange(p: Progress, keys: string[]): { xp: number; e: number; m: number } {
  let xp = 0, e = 0, m = 0;
  for (const k of keys) {
    if (k === p.day.key) { xp += p.day.xpToday; e += p.day.errorsToday; m += p.day.minutesToday; continue; }
    xp += p.history[k] ?? 0;
    const st = p.historyStats[k];
    if (st) { e += st.e; m += st.m; }
  }
  return { xp, e, m };
}
const contestScore = (r: { xp: number; e: number; m: number }) => Math.max(0, r.xp - 2 * r.e + 2 * r.m);

type ContestTab = "week" | "month";
let contestTab: ContestTab = "week";
function renderContest() {
  const keys = contestTab === "week" ? weekKeys() : monthKeys();
  $("contest-title").textContent = contestTab === "week" ? "🏆 Campeonato da semana (seg–dom)" : "🏆 Campeonato do mês";
  $("tab-week").classList.toggle("on", contestTab === "week");
  $("tab-month").classList.toggle("on", contestTab === "month");
  const box = $("contest-list");
  box.innerHTML = "";
  const kids = REG.profiles.filter(p => !p.admin).map(kid => ({ kid, r: sumRange(loadProgress(kid.id), keys) }));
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
$("tab-week").onclick = () => { contestTab = "week"; renderContest(); };
$("tab-month").onclick = () => { contestTab = "month"; renderContest(); };
$("btn-contest-close").onclick = () => { cleanupAll(); renderHome(); show("screen-home"); };

/* ---------------- PAINEL PAI&MÃE ---------------- */
function drawKidChart(canvas: HTMLCanvasElement, p: Progress) {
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
function weakRowsFor(kp: Progress): { tid: string; pct: number; avg: number | null }[] {
  return Object.entries(kp.mastery)
    .filter(([, m]) => isWeakMastery(m))
    .sort((x, y) => x[1].c / x[1].a - y[1].c / y[1].a)
    .slice(0, 3)
    .map(([tid, m]) => ({ tid, pct: Math.round((m.c / m.a) * 100), avg: avgSecFor(kp, tid) }));
}
function avgSecFor(p: Progress, tid: string): number | null {
  const rows = p.log.filter(r => r.tid === tid);
  return rows.length >= 3 ? Math.round(rows.reduce((s, r) => s + r.dt, 0) / rows.length * 10) / 10 : null;
}

function renderParent() {
  hud();
  const list = $("parent-list");
  list.innerHTML = "";
  const kids = REG.profiles.filter(p => !p.admin);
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
    const isAuto = REG.autoGoals?.[kid.id] !== false;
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
      REG.goals![kid.id] = Math.max(20, Math.round(Number(goalInput!.value) || DEFAULT_GOAL_XP));
      saveActiveMeta();
    };
    const autoInput = card.querySelector<HTMLInputElement>("input[data-auto-goal]");
    autoInput!.onchange = () => {
      REG.autoGoals ??= {};
      REG.autoGoals[kid.id] = autoInput!.checked;
      saveActiveMeta();
      renderParent();
    };
    const saveGoal = card.querySelector<HTMLButtonElement>("button[data-save-goal]");
    saveGoal!.onclick = (ev) => {
      ev.stopPropagation();
      const val = Math.max(20, Math.round(Number(goalInput!.value) || DEFAULT_GOAL_XP));
      REG.goals ??= {};
      REG.autoGoals ??= {};
      REG.goals[kid.id] = val;
      REG.autoGoals[kid.id] = false;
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
function renderYtAllowList() {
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
  if (!ACTIVE.admin) return;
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
const btnAdminToStud = $("btn-admin-to-student");
if (btnAdminToStud) {
  btnAdminToStud.onclick = () => {
    const kid = REG.profiles.find(p => !p.admin) ?? REG.profiles[0];
    switchProfile(kid.id);
  };
}
function last7Keys(): string[] {
  const keys: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    keys.push(dateKeyOf(d));
  }
  return keys;
}

$("btn-admin-close-study").onclick = () => {
  if (!ACTIVE.admin) return;
  stopYtTimer();
  L = null;
  AR = null;
  leaveFocusMode();
  renderHome();
  show("screen-home");
};

/* foco: o navegador não permite bloquear o X, mas mostra aviso durante estudo/recompensa */
window.addEventListener("beforeunload", (ev) => {
  const studying = !!L || !!AR || !$("screen-youtube").hidden;
  if (studying) {
    ev.preventDefault();
    ev.returnValue = "O estudo ainda está em andamento.";
  }
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !L && !AR) { rolloverDay(P); hud(); void cloudSyncAll(); }
  if (document.hidden && (L || AR)) {
    $("q-feedback").textContent = "Volte para a página para continuar estudando.";
  }
});
function evoValue(p: Progress, key: string): number {
  if (key === p.day.key) return p.day.xpToday;
  return p.history[key] ?? 0;
}


document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && (L || AR || !$("screen-youtube").hidden)) {
    const feedback = $("q-feedback");
    feedback.textContent = "Modo foco encerrado. O administrador pode fechar o estudo pela página Pai&Mãe.";
    feedback.hidden = false;
  }
});
/* ---------------- MODO FOCO COM CÂMERA (GAZE & FACE TRACKING) ---------------- */
let FOCUS_CAM_ENABLED = localStorage.getItem("focus_cam_enabled") === "1"; // desligada por padrão: só liga quem escolhe
let FOCUS_CAM_STREAM: MediaStream | null = null;
let focusCamLoopId: number | null = null;
let noFaceConsecutiveTicks = 0;
let isGazeLost = false;

function updateFocusCamBtn() {
  const btn = $("btn-focus-cam-toggle");
  if (!btn) return;
  btn.textContent = FOCUS_CAM_ENABLED ? "📷 Foco: ON" : "📷 Foco: OFF";
  btn.classList.toggle("off", !FOCUS_CAM_ENABLED);
}

function toggleFocusCam() {
  FOCUS_CAM_ENABLED = !FOCUS_CAM_ENABLED;
  localStorage.setItem("focus_cam_enabled", FOCUS_CAM_ENABLED ? "1" : "0");
  updateFocusCamBtn();
  if (!FOCUS_CAM_ENABLED) {
    stopFocusCam();
    const overlay = $("focus-cam-overlay");
    if (overlay) overlay.hidden = true;
    isGazeLost = false;
  } else if (L || AR) {
    startFocusCam();
  }
}

async function startFocusCam() {
  if (!FOCUS_CAM_ENABLED || FOCUS_CAM_STREAM) return;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 } },
      audio: false
    });
    FOCUS_CAM_STREAM = stream;
    const video = $("focus-cam-video") as HTMLVideoElement;
    const box = $("focus-cam-box");
    if (box) box.hidden = false;
    if (video) {
      video.srcObject = stream;
      await video.play().catch(() => {});
    }
    if (focusCamLoopId) clearInterval(focusCamLoopId);
    noFaceConsecutiveTicks = 0;
    isGazeLost = false;
    focusCamLoopId = window.setInterval(checkFaceAttention, 250);
  } catch {
    // Caso a câmera não seja permitida, segue normalmente sem travar
  }
}

function stopFocusCam() {
  if (focusCamLoopId) {
    clearInterval(focusCamLoopId);
    focusCamLoopId = null;
  }
  if (FOCUS_CAM_STREAM) {
    FOCUS_CAM_STREAM.getTracks().forEach(t => t.stop());
    FOCUS_CAM_STREAM = null;
  }
  const box = $("focus-cam-box");
  if (box) box.hidden = true;
  const overlay = $("focus-cam-overlay");
  if (overlay) overlay.hidden = true;
  isGazeLost = false;
}

let facePresentTicks = 0;
let FOCUS_DISTRACTIONS_COUNT = 0;

async function checkFaceAttention() {
  if (!FOCUS_CAM_ENABLED || (!L && !AR)) {
    stopFocusCam();
    return;
  }
  const video = $("focus-cam-video") as HTMLVideoElement;
  const canvas = $("focus-cam-canvas") as HTMLCanvasElement;
  const box = $("focus-cam-box");
  const badge = $("focus-cam-badge");
  if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0) return;

  let isFacingForward = false;

  // 1. Detecção nativa via FaceDetector (quando disponível)
  if (typeof (window as any).FaceDetector === "function") {
    try {
      const detector = new (window as any).FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
      const faces = await detector.detect(video);
      if (faces && faces.length > 0) {
        const fBox = faces[0].boundingBox;
        const ratio = fBox.width / fBox.height;
        const vW = video.videoWidth || 320;
        const centerX = fBox.x + fBox.width / 2;
        // Rosto frontal bem centralizado e com proporção adequada
        if (ratio >= 0.60 && ratio <= 1.20 && centerX >= vW * 0.20 && centerX <= vW * 0.80) {
          isFacingForward = true;
        }
      }
    } catch {}
  }

  // 2. Visão Computacional Calibrada: Presença Frontal e Rejeição de Perfil
  if (!isFacingForward) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (ctx) {
      ctx.drawImage(video, 0, 0, 160, 120);
      const imgData = ctx.getImageData(0, 0, 160, 120);
      const d = imgData.data;

      let totalGradient = 0;
      let gradSamples = 0;

      // Passo 1: Análise de textura/foco (detecta lente coberta por dedo, fita ou escuridão)
      for (let y = 15; y < 105; y += 4) {
        for (let x = 20; x < 140; x += 4) {
          const idx = (y * 160 + x) * 4;
          const idxR = (y * 160 + (x + 2)) * 4;
          const idxD = ((y + 2) * 160 + x) * 4;

          const lum = 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
          const lumR = 0.299 * d[idxR] + 0.587 * d[idxR + 1] + 0.114 * d[idxR + 2];
          const lumD = 0.299 * d[idxD] + 0.587 * d[idxD + 1] + 0.114 * d[idxD + 2];

          totalGradient += Math.abs(lum - lumR) + Math.abs(lum - lumD);
          gradSamples++;
        }
      }

      const avgGradient = gradSamples > 0 ? totalGradient / gradSamples : 0;
      const isCameraCovered = avgGradient < 3.8;

      if (!isCameraCovered) {
        // Passo 2: Segmentação de pele da cabeça e face na área natural de visão da tela (y: 10 a 85)
        let headSkinTotal = 0;
        let headSumX = 0;
        let upperBandSkin = 0; // pele na faixa da testa/olhos (y 10-40): cai quando a cabeça abaixa

        for (let y = 10; y <= 85; y += 2) {
          for (let x = 15; x <= 145; x += 2) {
            const idx = (y * 160 + x) * 4;
            const r = d[idx], g = d[idx + 1], b = d[idx + 2];

            const Y = 0.299 * r + 0.587 * g + 0.114 * b;
            const Cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
            const Cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

            const isSkin = Y >= 35 && Y <= 235
                        && Cb >= 72 && Cb <= 135
                        && Cr >= 132 && Cr <= 175
                        && r > g && r > b && (r - g) >= 6 && (r - b) >= 8;

            if (isSkin) {
              headSkinTotal++;
              headSumX += x;
              if (y <= 40) upperBandSkin++;
            }
          }
        }

        // Se há pele na quantidade adequada de uma pessoa sentada em frente à tela
        if (headSkinTotal >= 40 && headSkinTotal <= 650) {
          const headCenterX = headSumX / headSkinTotal;

          // Passo 3: Mede se a face tem ambos os lados presentes ao redor do centro da cabeça
          let headLeftSkin = 0;
          let headRightSkin = 0;

          for (let y = 12; y <= 80; y += 2) {
            for (let x = Math.max(15, Math.floor(headCenterX - 38)); x <= Math.min(145, Math.floor(headCenterX + 38)); x += 2) {
              const idx = (y * 160 + x) * 4;
              const r = d[idx], g = d[idx + 1], b = d[idx + 2];

              const Y = 0.299 * r + 0.587 * g + 0.114 * b;
              const Cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
              const Cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

              const isSkin = Y >= 35 && Y <= 235
                          && Cb >= 72 && Cb <= 135
                          && Cr >= 132 && Cr <= 175
                          && r > g && r > b && (r - g) >= 6 && (r - b) >= 8;

              if (isSkin) {
                if (x < headCenterX) headLeftSkin++; else headRightSkin++;
              }
            }
          }

          const minSide = Math.min(headLeftSkin, headRightSkin);
          const maxSide = Math.max(headLeftSkin, headRightSkin);
          const headSymmetry = maxSide > 0 ? minSide / maxSide : 0;

          // 1. A cabeça está no campo central de visão (x entre 35 e 125)
          const isCentered = headCenterX >= 35 && headCenterX <= 125;
          // 2. Vira o rosto para o lado (mesmo sem perfil total) já reduz a pele do
          //    lado oposto: limiar mais exigente detecta a virada bem mais cedo.
          const notTurnedSideways = headSymmetry >= 0.45;
          // 3. Cabeça abaixada (olhando pra baixo): a testa/olhos saem da faixa
          //    superior do quadro, então a pele ali cai proporcionalmente.
          const upperRatio = headSkinTotal > 0 ? upperBandSkin / headSkinTotal : 0;
          const notLookingDown = upperRatio >= 0.20;

          isFacingForward = isCentered && notTurnedSideways && notLookingDown;
        } else {
          isFacingForward = false;
        }
      } else {
        isFacingForward = false; // Câmera coberta
      }
    } else {
      isFacingForward = true;
    }
  }

  const overlay = $("focus-cam-overlay");
  const penaltyBox = $("focus-penalty-msg");

  if (isFacingForward) {
    facePresentTicks++;
    noFaceConsecutiveTicks = 0;
    if (box) box.classList.remove("lost");
    if (badge) badge.textContent = "🟢 Focado";
    // Destrava após confirmação de que voltou a olhar para a tela
    if (isGazeLost && facePresentTicks >= 2) {
      isGazeLost = false;
      if (overlay) overlay.hidden = true;
      beep(587.33, 0.1, "sine", 0.15); // som suave de retorno
    }
  } else {
    facePresentTicks = 0;
    noFaceConsecutiveTicks++;
    // Reação mais rápida: ~0.75s (3 ticks a 250ms) para acusar que desviou o olhar
    // (antes eram ~1.75s, o que fazia parecer que só câmera tampada era detectada)
    if (noFaceConsecutiveTicks >= 3) {
      if (box) box.classList.add("lost");
      if (badge) badge.textContent = "🔴 Olhos na tela!";

      if (!isGazeLost) {
        isGazeLost = true;
        FOCUS_DISTRACTIONS_COUNT++;

        // A câmera é só um aviso educativo: a detecção por cor de pele tem
        // falsos positivos frequentes (luz, tom de pele, óculos, boné) e não
        // deve tirar vidas nem zerar XP sozinha (antes causava punição
        // desproporcional e às vezes injusta).
        if (penaltyBox) {
          penaltyBox.hidden = false;
          penaltyBox.innerHTML = `⚠️ <b>Distrações: ${FOCUS_DISTRACTIONS_COUNT}</b><br>Tente manter os olhos na tela.`;
        }

        if (overlay) overlay.hidden = false;
        wrongBuzz();
      }
    }
  }
}

/* ---------------- PWA (PROGRESSIVE WEB APP) ---------------- */
let deferredPrompt: any = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const installBtn = $("btn-pwa-install");
  if (installBtn) {
    installBtn.hidden = false;
    installBtn.onclick = async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        installBtn.hidden = true;
      }
      deferredPrompt = null;
    };
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

/* Kanji/kana recebem lang="ja" (forma japonesa dos caracteres e fonte correta), onde quer que a tela os escreva. */
const JA_CLASS = "[\\u3000-\\u303f\\u3040-\\u30ff\\u31f0-\\u31ff\\u4e00-\\u9fff\\uff00-\\uffef]+";
const JA_TEST = new RegExp(JA_CLASS); // sem flag g: .test não guarda estado
function markJapanese(root: Node) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const todo: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n as Text;
    const parent = t.parentElement;
    if (!parent || parent.closest("[lang=ja],script,style,textarea,input")) continue;
    if (JA_TEST.test(t.data)) todo.push(t);
  }
  for (const t of todo) {
    const frag = document.createDocumentFragment();
    let last = 0;
    for (const m of t.data.matchAll(new RegExp(JA_CLASS, "g"))) {
      if (m.index! > last) frag.append(t.data.slice(last, m.index));
      const span = document.createElement("span");
      span.lang = "ja"; span.textContent = m[0];
      frag.append(span);
      last = m.index! + m[0].length;
    }
    if (last < t.data.length) frag.append(t.data.slice(last));
    t.replaceWith(frag);
  }
}
new MutationObserver((muts) => {
  for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) markJapanese(n.nodeType === 3 ? n.parentNode! : n);
}).observe(document.body, { childList: true, subtree: true });

/* ---------------- backup do aparelho ---------------- */
function backupMsg(text: string) { const el = document.getElementById("backup-msg"); if (el) el.textContent = text; }
$("btn-backup-export").onclick = () => {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith("shougaku_")) data[k] = localStorage.getItem(k) ?? "";
  }
  const blob = new Blob([JSON.stringify({ app: "estudos-shougakkou", version: 1, exportedAt: new Date().toISOString(), data })], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `estudos-backup-${todayKey()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  backupMsg(`Backup salvo (${Object.keys(data).length} itens). Guarde o arquivo: ele contém os perfis e o progresso.`);
};
$("btn-backup-import").onclick = () => ($("backup-file") as HTMLInputElement).click();
($("backup-file") as HTMLInputElement).onchange = async (ev) => {
  const input = ev.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (parsed?.app !== "estudos-shougakkou" || typeof parsed.data !== "object" || parsed.data === null) throw new Error("formato");
    const entries = Object.entries(parsed.data as Record<string, unknown>).filter(([k, v]) => k.startsWith("shougaku_") && typeof v === "string");
    if (!entries.length) throw new Error("vazio");
    if (!window.confirm(`Restaurar ${entries.length} itens deste backup? Isso substitui o progresso e os perfis deste aparelho.`)) return;
    for (const [k, v] of entries) localStorage.setItem(k, v as string);
    backupMsg("Backup restaurado. Recarregando…");
    window.setTimeout(() => location.reload(), 600);
  } catch {
    backupMsg("Esse arquivo não parece um backup do Estudos Shougakkou.");
  }
};
// pede armazenamento "persistente": o navegador não apaga o progresso para liberar espaço
void navigator.storage?.persist?.().catch(() => false);

/* ---------------- boot ---------------- */
$("btn-focus-cam-toggle").onclick = () => toggleFocusCam();
updateFocusCamBtn();
fillProfileSelect();
refreshSoundBtn();
renderHome();
show("screen-home");
