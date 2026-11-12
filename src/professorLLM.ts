// professorLLM.ts — Professor Virtual: cliente da IA local (Ollama) + composição
// da fila de exercícios.
//
// A IA local roda a ~3,7 tokens/s nesta máquina: cada exercício leva ~40-60 s.
// Por isso o servidor mantém um cache alimentado em background e o aluno NUNCA
// espera pela IA — o que faltar vem do banco determinístico, que respeita série,
// tópico e nível (nada de álgebra para criança de 7 anos). Cada questão carrega
// a sua procedência (`source`) para a tela dizer a verdade ao aluno.
//
// A sessão é longa de propósito (8/12/20 questões): só com volume dá para
// AVALIAR — acurácia, tempo por questão contra a meta, o que domina e onde
// falhou — e para a fábrica de exercícios da IA render durante a lição.

import { apiFetch } from "./backend";
import type { Problem } from "./core";
import { generateBankExercises } from "./professorBank";
import { maxLevelForAge, validateExercise } from "./professorRules.js";

/** Tamanhos de sessão: curta, padrão e avaliação completa. */
export const SESSION_SIZES = [8, 12, 20] as const;
export const DEFAULT_SESSION_SIZE = 12;
/** Nome histórico do lote — mantido para não quebrar quem já importa. */
export const PROFESSOR_BATCH_SIZE = DEFAULT_SESSION_SIZE;

/** Espera máxima pela IA antes de começar a lição com o banco local. */
const EXERCISES_TIMEOUT_MS = 8000;
const STATUS_TIMEOUT_MS = 4000;

export interface ProfessorExercise {
  prompt: string;
  answer: string;
  choices: string[];
  steps: string[];
  /** procedência mostrada ao aluno: gerado agora pela IA local ou tirado do banco */
  source: "ia" | "banco";
}

export interface ProfessorContext {
  studentName: string;
  grade: number;
  topicIndex: number;
  topic: string;
  level: number;
  age: number;
  count: number;
}

export interface ProfessorFetch {
  exercises: ProfessorExercise[];
  source: "ollama" | "empty";
  cached: number;
  generating: boolean;
  modelReady: boolean;
  model: string;
  lastError: string | null;
}

export interface ProfessorStatus {
  modelReady: boolean;
  model: string;
  cached: number;
  generating: boolean;
  queued: number;
  lastError: string | null;
  tokPerSec: number | null;
}

/** Corpo cru das respostas do Professor: campos `unknown` porque vêm da rede. */
interface ProfessorWire {
  exercises?: unknown;
  source?: unknown;
  cached?: unknown;
  generating?: unknown;
  modelReady?: unknown;
  model?: unknown;
  lastError?: unknown;
  queued?: unknown;
  tokPerSec?: unknown;
}
interface ExerciseWire {
  prompt?: unknown;
  answer?: unknown;
  choices?: unknown;
  steps?: unknown;
  source?: unknown;
}

async function getJson(url: string, init: RequestInit, timeoutMs: number): Promise<ProfessorWire | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await apiFetch(url, { ...init, signal: controller.signal });
    if (!res.ok) return null;
    const body: unknown = await res.json();
    return typeof body === "object" && body !== null ? (body as ProfessorWire) : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** A IA erra o formato com frequência: o que não vier inteiro é descartado. */
function asExercise(value: unknown): ProfessorExercise | null {
  if (typeof value !== "object" || value === null) return null;
  const { prompt, answer, choices, steps, source } = value as ExerciseWire;
  if (typeof prompt !== "string" || !Array.isArray(choices)) return null;
  if (typeof answer !== "string" && typeof answer !== "number") return null;
  return {
    prompt,
    answer: String(answer),
    choices: choices.map(String),
    steps: Array.isArray(steps) ? steps.map(String) : [],
    // veio da rede: é da IA, a menos que o servidor marque explicitamente o banco
    source: source === "banco" ? "banco" : "ia",
  };
}

/** POST /api/professor/exercises — nunca lança; `null` = servidor fora do ar. */
export async function fetchProfessorExercises(ctx: ProfessorContext): Promise<ProfessorFetch | null> {
  const data = await getJson(
    `/api/professor/exercises`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(ctx) },
    EXERCISES_TIMEOUT_MS,
  );
  if (!data) return null;
  const exercises: ProfessorExercise[] = [];
  if (Array.isArray(data.exercises)) {
    for (const item of data.exercises) {
      const ex = asExercise(item);
      if (ex) exercises.push(ex);
    }
  }
  return {
    exercises,
    source: data.source === "ollama" ? "ollama" : "empty",
    cached: Number(data.cached) || 0,
    generating: data.generating === true,
    modelReady: data.modelReady === true,
    model: typeof data.model === "string" ? data.model : "",
    lastError: typeof data.lastError === "string" ? data.lastError : null,
  };
}

/** GET /api/professor/status — nunca lança; `null` = servidor fora do ar. */
export async function fetchProfessorStatus(
  grade: number,
  topicIndex: number,
  level: number,
): Promise<ProfessorStatus | null> {
  const data = await getJson(
    `/api/professor/status?grade=${grade}&topicIndex=${topicIndex}&level=${level}`,
    { method: "GET" },
    STATUS_TIMEOUT_MS,
  );
  if (!data) return null;
  const tok = Number(data.tokPerSec);
  return {
    modelReady: data.modelReady === true,
    model: typeof data.model === "string" ? data.model : "",
    cached: Number(data.cached) || 0,
    generating: data.generating === true,
    queued: Number(data.queued) || 0,
    lastError: typeof data.lastError === "string" ? data.lastError : null,
    tokPerSec: Number.isFinite(tok) && tok > 0 ? tok : null,
  };
}

/**
 * Fila final da lição: os itens da IA passam pela validação de série/tópico/nível
 * e o banco determinístico completa o restante. Sempre devolve `ctx.count` itens
 * (o banco garante o lote cheio), então a lição começa na hora. Cada item sai
 * marcado com a sua procedência.
 */
export function composeQueue(
  ctx: ProfessorContext,
  aiExercises: ProfessorExercise[],
  /** enunciados já presentes na sessão (fila atual): o banco não os repete */
  avoid: readonly string[] = [],
): { exercises: ProfessorExercise[]; aiCount: number } {
  const exercises: ProfessorExercise[] = [];
  for (let i = 0; i < aiExercises.length && exercises.length < ctx.count; i++) {
    const ex = aiExercises[i];
    if (!validateExercise(ex, ctx.grade, ctx.topicIndex, ctx.level).ok) continue;
    exercises.push({
      prompt: ex.prompt,
      answer: ex.answer,
      choices: ex.choices,
      steps: ex.steps,
      source: "ia",
    });
  }
  const aiCount = exercises.length;
  // `generateBankExercises` atende no máximo 20 por chamada; a sessão de 20 com
  // cache vazio ainda precisa sair cheia, então completa em blocos.
  while (exercises.length < ctx.count) {
    const bank = generateBankExercises({
      grade: ctx.grade,
      topicIndex: ctx.topicIndex,
      level: ctx.level,
      count: Math.min(20, ctx.count - exercises.length),
      exclude: [...avoid, ...exercises.map((e) => e.prompt)],
    });
    // Nunca repete enunciado na sessão: se o banco não tem mais nada novo, a sessão fica mais curta.
    const fresh = bank;
    if (fresh.length === 0) break;
    for (const ex of fresh) exercises.push({ ...ex, source: "banco" });
  }
  return { exercises, aiCount };
}

export function tierOf(level: number): 1 | 2 | 3 {
  const t = Math.round(Number(level) || 1);
  return (t < 1 ? 1 : t > 3 ? 3 : t) as 1 | 2 | 3;
}

/** O enunciado da IA vai para innerHTML: só <b> passa, qualquer outra tag é removida. */
export function cleanAiHtml(text: string): string {
  return text.replace(/<\/?(?!b>)[a-z!][^>]*>/gi, "");
}

export function toProblems(
  exercises: ProfessorExercise[],
  grade: number,
  topicId: string,
  level: number,
): Problem[] {
  const tier = tierOf(level);
  return exercises.map((ex, i) => {
    const answerText = String(ex.answer);
    const choices = [...ex.choices];
    if (!choices.includes(answerText)) choices.push(answerText);
    const deduped = Array.from(new Set(choices));
    for (let j = deduped.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [deduped[j], deduped[k]] = [deduped[k], deduped[j]];
    }
    return {
      id: `professor-${grade}-${tier}-${Date.now()}-${i}`,
      grade,
      topicId,
      prompt: ex.source === "ia" ? cleanAiHtml(ex.prompt) : ex.prompt,
      answer: Number(ex.answer) || 0,
      answerText,
      steps: ex.steps.map(text => ({ text })),
      tier,
      source: ex.source,
      choices: deduped
    };
  });
}

/** Tempo-alvo por questão: sobe com o nível e dá folga para os mais novos. */
export function targetTimeSecFor(age: number, level: number): number {
  const tier = tierOf(level);
  const base = tier === 3 ? 95 : tier === 2 ? 75 : 60;
  const folga = age <= 7 ? 20 : age <= 9 ? 12 : age <= 12 ? 5 : 0;
  return base + folga;
}

/**
 * Ajuste por questão, dentro da sessão. O teto `sessionStartLevel + 0,75` é o
 * "um pouco mais difícil, não ao extremo": nenhuma criança salta de fundamentos
 * para mestre por acertar três contas rápido.
 */
export function updateLevelAfterAnswer(args: {
  level: number;
  ok: boolean;
  seconds: number;
  targetSec: number;
  ageCap: number;
  sessionStartLevel: number;
}): { level: number; note: "subiu" | "desceu" | "igual" } {
  const { level, ok, seconds, targetSec } = args;
  let delta: number;
  if (!ok) delta = -0.35;
  else if (seconds < 0.4 * targetSec) delta = 0.35;
  else if (seconds < 0.8 * targetSec) delta = 0.2;
  else if (seconds <= targetSec) delta = 0.1;
  else if (seconds > 1.5 * targetSec) delta = -0.05;
  else delta = 0;

  const cap = Math.max(1, Math.min(3, args.ageCap, args.sessionStartLevel + 0.75));
  const next = Math.min(cap, Math.max(1, level + delta));
  const before = tierOf(level);
  const after = tierOf(next);
  return { level: next, note: after > before ? "subiu" : after < before ? "desceu" : "igual" };
}

/** Ajuste de fim de sessão — este é o nível que fica gravado no perfil. */
export function computeNextLevel(args: {
  level: number;
  accuracyPct: number;
  avgTimeSec: number;
  targetSec: number;
  ageCap: number;
}): { level: number; promoted: boolean; demoted: boolean } {
  const { level, accuracyPct } = args;
  let delta: number;
  if (accuracyPct >= 85 && args.avgTimeSec <= args.targetSec) delta = 0.5;
  else if (accuracyPct >= 70) delta = 0.2;
  else if (accuracyPct < 50) delta = -0.5;
  else delta = 0;

  const cap = Math.max(1, Math.min(3, args.ageCap));
  const next = Math.min(cap, Math.max(1, level + delta));
  const before = tierOf(level);
  const after = tierOf(next);
  return { level: next, promoted: after > before, demoted: after < before };
}

/* ============ teto conquistado: idade é a largada, não a prisão ============ */

function clampLevel(value: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 1;
  return Math.min(3, Math.max(1, n));
}

/** Teto sem prova de capacidade (ausente, NaN ou abaixo do mínimo) vale 1. */
function sanitizeEarnedCap(value: number): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(3, n);
}

/**
 * Teto real do aluno: a idade dá o ponto de partida, o desempenho comprovado
 * levanta a barra. Quem mostra que dá conta não fica preso à data de nascimento.
 */
export function effectiveCap(args: { age: number; grade: number; earnedCap: number }): number {
  const byAge = clampLevel(maxLevelForAge(args.age, args.grade));
  return clampLevel(Math.max(byAge, sanitizeEarnedCap(args.earnedCap)));
}

/**
 * Prova de capacidade no fim da sessão: acurácia ≥ 90% dentro da meta de tempo
 * libera meio nível acima do que ele acabou de fazer — e isso fica gravado.
 */
export function earnedCapAfterSession(args: {
  earnedCap: number;
  level: number;
  accuracyPct: number;
  avgTimeSec: number;
  targetSec: number;
}): { earnedCap: number; unlocked: boolean } {
  const current = sanitizeEarnedCap(args.earnedCap);
  const proved = args.accuracyPct >= 90 && args.avgTimeSec <= args.targetSec;
  if (!proved) return { earnedCap: current, unlocked: false };
  const next = clampLevel(Math.min(3, Math.max(current, clampLevel(args.level) + 0.5)));
  return { earnedCap: next, unlocked: next > current + 0.001 };
}

/** Série típica para a idade: 7 anos = 1º ano do Shougakkou. */
export function gradeForAge(age: number): number {
  const a = Number(age);
  if (!Number.isFinite(a)) return 1;
  return Math.min(12, Math.max(1, Math.floor(a) - 6));
}

/** Tópicos por série que precisam estar dominados para abrir a série seguinte. */
export const TOPICS_PER_GRADE = 4;

/**
 * Tranca de série. A idade abre até a série do aluno; dali para cima só o
 * desempenho abre — dominar os 4 tópicos de uma série libera a próxima. Pai&Mãe
 * pode liberar manualmente (lista `manual`), senão a promessa de "liberamos
 * conforme o desempenho" seria falsa: tudo já estaria aberto.
 */
export function gradeGate(args: {
  grade: number;
  age: number;
  /** quantos tópicos daquela série já têm avaliação "domina" (0..4) */
  masteredIn: (grade: number) => number;
  manual?: readonly number[];
  /** rótulo da série ("3º ano do Chuugakkou"); sem ele o texto usa "Nº ano" */
  labelFor?: (grade: number) => string;
}): { unlocked: boolean; reason: string; masteredPrev: number } {
  const grade = Math.min(12, Math.max(1, Math.round(args.grade)));
  const byAge = gradeForAge(args.age);
  const masteredPrev = grade > 1
    ? Math.min(TOPICS_PER_GRADE, Math.max(0, args.masteredIn(grade - 1)))
    : TOPICS_PER_GRADE;
  const prevLabel = args.labelFor?.(grade - 1) ?? `${grade - 1}º ano`;

  if (grade <= byAge) return { unlocked: true, reason: "série da idade do aluno", masteredPrev };
  if (args.manual?.includes(grade)) return { unlocked: true, reason: "liberada pelo Painel Pai&Mãe", masteredPrev };
  if (masteredPrev >= TOPICS_PER_GRADE) {
    return { unlocked: true, reason: `desempenho no ${prevLabel} liberou esta série`, masteredPrev };
  }
  return {
    unlocked: false,
    reason: `domine os ${TOPICS_PER_GRADE} tópicos do ${prevLabel} para abrir (${masteredPrev}/${TOPICS_PER_GRADE} dominados)`,
    masteredPrev,
  };
}

/* ==================== avaliação de fim de sessão ==================== */

export interface AnswerLog {
  prompt: string;
  ok: boolean;
  seconds: number;
  level: number;
  source: "ia" | "banco";
}

export interface Assessment {
  answered: number;
  correct: number;
  accuracyPct: number;
  avgTimeSec: number;
  targetSec: number;
  fastCorrect: number;
  slowCorrect: number;
  levelStart: number;
  levelEnd: number;
  verdict: "domina" | "em desenvolvimento" | "precisa reforco";
  verdictLabel: string;
  strengths: string[];
  gaps: string[];
  aiCount: number;
  bankCount: number;
  recommendation: string;
  unlockedAboveAge: boolean;
}

/** Enunciados chegam com HTML (`<b>`): a avaliação mostra e compara texto puro. */
function plainPrompt(value: string): string {
  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function truncatePrompt(text: string): string {
  return text.length <= 80 ? text : `${text.slice(0, 79)}…`;
}

function fmtLevel(level: number): string {
  return clampLevel(level).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

function fmtSec(seconds: number): string {
  return `${Math.round(Number(seconds) || 0)} s`;
}

/**
 * A lição reenfileira a questão errada no fim: sem isto o mesmo enunciado
 * entraria duas vezes na conta e afundaria a acurácia do aluno.
 */
function firstAnswerPerPrompt(answers: AnswerLog[]): AnswerLog[] {
  const seen = new Set<string>();
  const out: AnswerLog[] = [];
  for (let i = 0; i < answers.length; i++) {
    const a = answers[i];
    const text = plainPrompt(a.prompt);
    const key = text.toLowerCase() || `__sem-enunciado-${i}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      prompt: text,
      ok: a.ok === true,
      seconds: Math.max(0, Number(a.seconds) || 0),
      level: clampLevel(a.level),
      source: a.source === "banco" ? "banco" : "ia",
    });
  }
  return out;
}

function recommendFor(args: {
  verdict: Assessment["verdict"];
  topic: string;
  answered: number;
  wrong: number;
  slowCorrect: number;
  accuracyPct: number;
  avgTimeSec: number;
  targetSec: number;
  levelStart: number;
  levelEnd: number;
  unlockedAboveAge: boolean;
}): string {
  const alvo = args.topic.trim() || "este tópico";
  // sem nome de tópico, "de ${topic}" viraria "de este tópico"
  const doTopico = args.topic.trim() ? `de ${args.topic.trim()}` : "deste tópico";
  const nivel = fmtLevel(args.levelEnd);
  if (args.answered === 0) {
    return `Sessão sem respostas registradas: refazer ${alvo} no nível ${nivel}.`;
  }
  if (args.verdict === "domina") {
    const base =
      `Domina ${alvo} no nível ${nivel} (${args.accuracyPct}% de acerto, média de ` +
      `${fmtSec(args.avgTimeSec)} para meta de ${fmtSec(args.targetSec)}): ` +
      `pode avançar para o próximo tópico ou subir o nível.`;
    return args.unlockedAboveAge
      ? `${base} O desempenho já liberou nível acima do sugerido pela idade.`
      : base;
  }
  if (args.wrong === 0) {
    return (
      `Acertou tudo mas devagar (média ${fmtSec(args.avgTimeSec)} para meta de ` +
      `${fmtSec(args.targetSec)}): repetir ${alvo} no nível ${nivel} para ganhar velocidade.`
    );
  }
  const questoes = args.wrong === 1 ? "1 questão" : `${args.wrong} questões`;
  if (args.verdict === "precisa reforco") {
    const revisao = fmtLevel(Math.max(1, Math.min(args.levelStart, args.levelEnd) - 0.25));
    return (
      `Erros em ${questoes} ${doTopico} (${args.accuracyPct}% de acerto): ` +
      `repetir este tópico no nível ${revisao} antes de avançar.`
    );
  }
  const lento =
    args.slowCorrect > 0
      ? ` Ainda ${args.slowCorrect === 1 ? "1 acerto" : `${args.slowCorrect} acertos`} acima de ` +
        `${fmtSec(1.5 * args.targetSec)}: treinar velocidade.`
      : "";
  return `Erros em ${questoes} ${doTopico}: repetir este tópico no nível ${nivel}.${lento}`;
}

/**
 * O relatório que o pai lê no fim da sessão: quanto acertou, em quanto tempo
 * contra a meta da idade/nível, o que domina, onde falhou e o que fazer a seguir.
 */
export function buildAssessment(args: {
  answers: AnswerLog[];
  age: number;
  grade: number;
  topic: string;
  levelStart: number;
  levelEnd: number;
  ageCap: number;
  earnedCap: number;
}): Assessment {
  const levelStart = clampLevel(args.levelStart);
  const levelEnd = clampLevel(args.levelEnd);
  const targetSec = targetTimeSecFor(args.age, levelEnd);
  const logs = firstAnswerPerPrompt(Array.isArray(args.answers) ? args.answers : []);

  const answered = logs.length;
  const hits = logs.filter(a => a.ok);
  const correct = hits.length;
  const accuracyPct = answered === 0 ? 0 : Math.round((correct / answered) * 100);
  const totalSec = logs.reduce((sum, a) => sum + a.seconds, 0);
  const avgTimeSec = answered === 0 ? 0 : Math.round((totalSec / answered) * 10) / 10;
  const fastCorrect = hits.filter(a => a.seconds < 0.5 * targetSec).length;
  const slowCorrect = hits.filter(a => a.seconds > 1.5 * targetSec).length;
  const aiCount = logs.filter(a => a.source === "ia").length;
  const bankCount = answered - aiCount;

  const verdict: Assessment["verdict"] =
    accuracyPct >= 85 && avgTimeSec <= targetSec ? "domina" : accuracyPct >= 60 ? "em desenvolvimento" : "precisa reforco";
  const verdictLabel =
    verdict === "domina" ? "🏆 Domina" : verdict === "em desenvolvimento" ? "📈 Em desenvolvimento" : "📚 Precisa reforçar";

  const strengths = hits
    .filter(a => a.seconds <= targetSec)
    .sort((a, b) => a.seconds - b.seconds)
    .slice(0, 3)
    .map(a => truncatePrompt(a.prompt));

  const misses = logs.filter(a => !a.ok);
  const gaps = (misses.length > 0
    ? misses.slice(0, 3)
    : hits.filter(a => a.seconds > 1.5 * targetSec).sort((a, b) => b.seconds - a.seconds).slice(0, 3)
  ).map(a => truncatePrompt(a.prompt));

  const ageCap = clampLevel(args.ageCap);
  const unlockedAboveAge = levelEnd > ageCap + 0.001 || sanitizeEarnedCap(args.earnedCap) > ageCap + 0.001;

  return {
    answered,
    correct,
    accuracyPct,
    avgTimeSec,
    targetSec,
    fastCorrect,
    slowCorrect,
    levelStart,
    levelEnd,
    verdict,
    verdictLabel,
    strengths,
    gaps,
    aiCount,
    bankCount,
    recommendation: recommendFor({
      verdict,
      topic: String(args.topic ?? ""),
      answered,
      wrong: misses.length,
      slowCorrect,
      accuracyPct,
      avgTimeSec,
      targetSec,
      levelStart,
      levelEnd,
      unlockedAboveAge,
    }),
    unlockedAboveAge,
  };
}
