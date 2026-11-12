// rules.ts — gerado a partir de app.ts (divisão por área); veja README.
import { fanfare } from "./audio";
import { Phase, Problem } from "./core";
import { SUBJECTS, buildPhases, ensureProblems } from "./gen";
import { S } from "./state";
import { ProfileMeta, Progress } from "./types";
import { ageOf } from "./profiles";
import { addDaysKey, emptyProgress, loadProgress, persistProgress, todayKey } from "./storage";
import { pushServerProgress } from "./sync";
import { shuffle } from "./ui";


/* regras de XP/prêmio/meta */
export const XP_PER_HOUR = 1000;
 // 1000 XP = 1 hora de celular
export const DEFAULT_GOAL_XP = 150;

export const YT_REWARD_SEC = 3600;

/** Minutos de celular disponíveis: 1.000 XP = 1 h, menos o que os pais já resgataram. */
export function phoneMinutes(p: Progress = S.P): number {
  return Math.max(0, Math.floor(p.xp / XP_PER_HOUR) * 60 - (p.redeemedMin ?? 0));
}

/** Meta = o que uma sessão ideal rende: minutos da sessão (pela idade) × ~3 questões/min × 10 XP × 0,8.
 *  Não depende da velocidade da criança (antes, quem demorava mais ganhava meta maior). */
export function autoDailyGoalFor(pr: ProfileMeta, _kp: Progress): number {
  const sessionMin = Math.min(25, Math.max(10, Math.round(ageOf(pr) * 2.5)));
  return Math.max(100, Math.round((sessionMin * 24) / 10) * 10);
}

export function dailyGoalFor(pr: ProfileMeta, kp: Progress): number {
  if (S.REG.autoGoals?.[pr.id] !== false) return autoDailyGoalFor(pr, kp);
  return S.REG.goals?.[pr.id] ?? DEFAULT_GOAL_XP;
}

export function dailyGoal(): number {
  return dailyGoalFor(S.ACTIVE, S.P);
}

/** XP pago por treino/reforço/Anzan/conversa (e por refazer fase já conquistada) tem teto por dia:
 *  sem ele dava para "fabricar" celular repetindo a tabuada do 1. A 1ª conquista de uma fase não tem teto. */
export const TRAINING_XP_CAP = 200;

/** Devolve o XP realmente creditado (pode ser menor que `n` por causa do teto). */
export function addXp(n: number, source: "fase" | "treino" = "fase", topicKey?: string): number {
  if (S.ACTIVE.admin || n <= 0) return 0;
  if (source === "treino") {
    if (topicKey) {
      // retorno decrescente: 1ª vez do dia 100%, 2ª 50%, 3ª em diante 25%
      const runs = (S.P.day.topicRuns ??= {})[topicKey] ?? 0;
      S.P.day.topicRuns[topicKey] = runs + 1;
      n = Math.round(n * Math.max(0.25, 1 / 2 ** runs));
    }
    n = Math.min(n, Math.max(0, TRAINING_XP_CAP - (S.P.day.xpTraining ?? 0)));
    S.P.day.xpTraining = (S.P.day.xpTraining ?? 0) + n;
  }
  S.P.xp += n;
  S.P.day.xpToday += n;
  if (!S.P.day.goalMet && S.P.day.xpToday >= dailyGoal()) {
    S.P.day.goalMet = true;
    if (S.P.day.ytLeft <= 0) S.P.day.ytLeft = YT_REWARD_SEC;
    fanfare();
  }
  return n;
}

/** Soma tempo de estudo em segundos; os minutos do dia saem do total (sessões curtas não zeram mais). */
export function addStudySeconds(sec: number) {
  S.P.day.secondsToday = (S.P.day.secondsToday ?? 0) + Math.max(0, Math.round(sec));
  S.P.day.minutesToday = Math.round(S.P.day.secondsToday / 60);
  S.P.historyStats[S.P.day.key] = { e: S.P.day.errorsToday, m: S.P.day.minutesToday };
}

export function resetProfile(id: string) {
  // Zerar é intencional: o carimbo resetAt impede que a nuvem/servidor devolvam o que veio antes.
  const empty = emptyProgress();
  empty.resetAt = empty.updatedAt = Date.now();
  persistProgress(id, empty);
  pushServerProgress(id, empty, true);
  if (id === S.ACTIVE.id) S.P = loadProgress(id);
}


/* tutor: registra cada resposta e agenda revisão espaçada (1, 2, 4, 7, 15 dias) */
export const SRS_INTERVALS = [1, 2, 4, 7, 15];

export function recordAnswer(tid: string, ok: boolean, dt: number, qid?: string, chosen?: string) {
  const m = S.P.mastery[tid] ?? { a: 0, c: 0 };
  m.a++; if (ok) m.c++;
  S.P.mastery[tid] = m;
  const wasFailedBefore = !!(qid && S.L?.failedOnce?.has(qid));
  S.P.log.push({ tid, ok: ok ? 1 : 0, dt: Math.round(dt * 10) / 10, ts: Date.now(), qid, chosen, first: !wasFailedBefore });
  if (S.P.log.length > 800) S.P.log.splice(0, S.P.log.length - 800);
  const today = todayKey();
  const s = S.P.srs[tid] ?? { due: today, streak: 0, lastReviewKey: "" };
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
  S.P.srs[tid] = s;
}

// Limiar único de "ponto fraco": usado aqui, no dashboard e no painel dos pais
// (antes cada lugar tinha um limiar diferente, e o dashboard nem tinha piso de
// acerto — mostrava tópicos com 93% de acerto como "pontos para praticar").
export function isWeakMastery(m: { a: number; c: number }): boolean {
  return m.a >= 4 && m.c / m.a < 0.75;
}

export function weakTopicIds(limit = 3): string[] {
  return Object.entries(S.P.mastery)
    .filter(([, m]) => isWeakMastery(m))
    .sort((x, y) => x[1].c / x[1].a - y[1].c / y[1].a)
    .slice(0, limit)
    .map(([tid]) => tid);
}


/* fila de revisão persistente: todo erro fica agendado para a próxima sessão
   de Treino Inteligente, em vez de ser descartado ao fechar a lição */
export const MISSED_CAP = 60;

export function pushMistake(q: Problem) {
  if (q.id.startsWith("professor-")) return; // questão avulsa: não dá para reencontrá-la depois
  S.P.missed = (S.P.missed ?? []).filter(m => m.qid !== q.id);
  S.P.missed.unshift({ qid: q.id, tid: q.topicId, due: todayKey() });
  if (S.P.missed.length > MISSED_CAP) S.P.missed.length = MISSED_CAP;
}

export function clearMistake(qid: string) {
  if (S.P.missed?.length) S.P.missed = S.P.missed.filter(m => m.qid !== qid);
}

/** O id é `${idDaFase}:${n}`: só a fase dessa questão é gerada (antes varria o banco inteiro). */
export function findProblemById(qid: string): Problem | null {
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


export function buildSmartQueue(pool: Problem[]): Problem[] {
  const QUEUE_TARGET = 10;
  const today = todayKey();
  const missedDue = (S.P.missed ?? []).filter(m => m.due <= today).slice(0, 4);
  const out: Problem[] = [];
  for (const m of missedDue) {
    const found = findProblemById(m.qid);
    if (found) out.push(found);
    else clearMistake(m.qid); // id que não existe mais (ex.: questão avulsa do Professor Virtual)
  }

  const weak = shuffle(weakTopicIds());
  const due = shuffle(
    Object.entries(S.P.srs)
      .filter(([tid, s]) => !weak.includes(tid) && s.due <= today && (S.P.mastery[tid]?.a ?? 0) >= 5)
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
  if (out.length < QUEUE_TARGET) grabByTopic(shuffle(Object.keys(S.P.mastery)), QUEUE_TARGET);
  if (out.length < 4) {
    for (const q of shuffle(pool)) { if (out.length >= 4) break; if (!out.includes(q)) out.push(q); }
  }
  return shuffle(out);
}


/* ---------------- banco de fases por matéria ---------------- */
export const SUBJ_KEY = "shougaku_subject_v1";

export function totalQuestions(phases: Phase[]): number {
  return phases.reduce((s, ph) => s + (ph.qpp || ph.problems.length), 0);
}


// buildPhases agora é memoizado e não gera problemas antecipadamente (só monta
// o esqueleto das fases), então contar fases de todas as matérias é barato.
export const ALL_PHASES_TOTAL = SUBJECTS.reduce((s, def) => s + buildPhases(def.id).length, 0);
