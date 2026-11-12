// gen.ts — registro das matérias, montagem das fases (id da fase = id do tópico), voz (TTS) e analytics
import { type GradeTopics, type Lesson, type Phase, type Problem, type TopicDef, deferred, generateTopicProblems } from "./core";
import { speechSegments, type SpeechSegment } from "./speech";
import { MATH_TOPICS } from "./subjects/matematica";
import { KOKU_TOPICS } from "./subjects/kokugo";
import { PORT_TOPICS } from "./subjects/portugues";
import { ENGL_TOPICS } from "./subjects/inglesCurso";
import { PAVN_TOPICS } from "./subjects/pavn";

import { API_BASE, BACKEND_ENABLED, apiFetch } from "./backend";
export { API_BASE };
let lastAudio: HTMLAudioElement | null = null;
let speakToken = 0; // incrementado a cada speak(): invalida falas anteriores ainda em voo (evita sobreposição de áudio)

// Cache de áudio em memória para evitar requisições repetidas
const audioCache = new Map<string, Blob>();

/* ============ Analytics — rastreamento de performance ============ */
export interface ExerciseAnalytics {
  problemId: string;
  topicId: string;
  subjectId: SubjectId;
  tier: number;
  errorCount: number;
  totalAttempts: number;
  avgTimeMs: number;
  successRate: number; // 0-100
  difficulty: "easy" | "medium" | "hard";
  timestamp: number;
}

const analyticsData = new Map<string, { errors: number; attempts: number; times: number[] }>();

export function recordExerciseAttempt(problemId: string, correct: boolean, timeMs: number) {
  if (!analyticsData.has(problemId)) {
    analyticsData.set(problemId, { errors: 0, attempts: 0, times: [] });
  }
  const data = analyticsData.get(problemId)!;
  data.attempts++;
  if (!correct) data.errors++;
  data.times.push(timeMs);
}

export function getAnalytics(problemId: string): Partial<ExerciseAnalytics> | null {
  const data = analyticsData.get(problemId);
  if (!data || data.attempts === 0) return null;
  const avgTime = data.times.reduce((a, b) => a + b, 0) / data.times.length;
  const successRate = ((data.attempts - data.errors) / data.attempts) * 100;
  return {
    errorCount: data.errors,
    totalAttempts: data.attempts,
    avgTimeMs: Math.round(avgTime),
    successRate: Math.round(successRate),
    difficulty: successRate > 80 ? "easy" : successRate > 50 ? "medium" : "hard",
    timestamp: Date.now()
  };
}

export function getTopProblems(limit = 10): Array<{ problemId: string; errorRate: number }> {
  return Array.from(analyticsData.entries())
    .map(([id, data]) => ({ problemId: id, errorRate: data.errors / data.attempts }))
    .sort((a, b) => b.errorRate - a.errorRate)
    .slice(0, limit);
}

/** Voz: servidor local (Google TTS via proxy) quando existe; senão a voz do aparelho. O texto é limpo (sem emojis) e dividido
 *  nas pontuações: cada trecho é um áudio e o player faz a pausa entre eles. */
function delay(ms: number): Promise<void> {
  const { promise, resolve } = deferred<void>();
  setTimeout(resolve, ms);
  return promise;
}

/** Áudio de um trecho: cache em memória e até 2 tentativas; null se o TTS não responder. */
async function fetchClip(text: string, lang: string): Promise<Blob | null> {
  const cacheKey = `${lang}:${text}`;
  const cached = audioCache.get(cacheKey);
  if (cached) return cached;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await apiFetch(`/api/tts?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(text)}`);
      if (res.ok) {
        const blob = await res.blob();
        audioCache.set(cacheKey, blob);
        return blob;
      }
    } catch {
      if (attempt === 0) await delay(200);
    }
  }
  return null;
}

/** Toca o áudio e só resolve quando termina (ou quando outra fala o interrompe). */
function playClip(blob: Blob): Promise<void> {
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  lastAudio = audio;
  const { promise, resolve } = deferred<void>();
  const finish = () => { URL.revokeObjectURL(url); resolve(); };
  audio.onended = finish;
  audio.onpause = finish;
  audio.onerror = finish;
  audio.play().catch(finish);
  return promise;
}


/** Voz do aparelho (Web Speech API): é o que toca no site publicado, sem servidor local. */
function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  const want = lang.toLowerCase().replace("_", "-");
  return voices.find((v) => v.lang.toLowerCase().replace("_", "-") === want)
    ?? voices.find((v) => v.lang.toLowerCase().startsWith(want.split("-")[0]));
}

async function speakWithBrowser(segments: SpeechSegment[], lang: string, token: number): Promise<void> {
  const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
  if (!synth) return;
  for (const seg of segments) {
    if (token !== speakToken) return;
    const { promise, resolve } = deferred<void>();
    const u = new SpeechSynthesisUtterance(seg.text);
    u.lang = lang;
    const voice = pickVoice(lang);
    if (voice) u.voice = voice;
    u.rate = 0.9;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    synth.speak(u);
    await promise;
    if (token !== speakToken) return;
    if (seg.pauseMs) await delay(seg.pauseMs);
  }
}

export async function speak(text: string, lang = "en-US"): Promise<void> {
  const myToken = ++speakToken;
  if (lastAudio) { lastAudio.pause(); lastAudio = null; }
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();

  const segments = speechSegments(text);
  if (!segments.length) return;
  if (!BACKEND_ENABLED) return speakWithBrowser(segments, lang, myToken);
  // baixa todos os trechos já (em paralelo) para não haver buraco entre um e outro
  const clips = segments.map((s) => fetchClip(s.text, lang));

  for (let i = 0; i < segments.length; i++) {
    const blob = await clips[i];
    if (myToken !== speakToken) return; // superada por fala mais nova
    if (!blob) return speakWithBrowser(segments.slice(i), lang, myToken); // servidor sem TTS: usa a voz do aparelho
    await playClip(blob);
    if (myToken !== speakToken) return;
    if (segments[i].pauseMs) await delay(segments[i].pauseMs);
    if (myToken !== speakToken) return;
  }
}

/* ---------------- fases e banco adaptativo ---------------- */

export type SubjectId = "math" | "koku" | "port" | "engl" | "pavn";
interface SubjectDef {
  id: SubjectId; label: string; jp: string; icon: string;
  topics: GradeTopics;
  qpp: number;            // questões por sessão (fase)
  qppByGrade?: Record<number, number>; // sessão menor para os anos iniciais
}
export const SUBJECTS: readonly SubjectDef[] = [
  { id: "math", label: "Matemática", jp: "算数", icon: "🔢", topics: MATH_TOPICS, qpp: 25, qppByGrade: { 1: 15, 2: 15, 3: 20, 4: 25, 5: 25, 6: 25 } },
  { id: "koku", label: "Kokugo", jp: "国語", icon: "🈁", topics: KOKU_TOPICS, qpp: 20 },
  { id: "port", label: "Português", jp: "ポルトガル語", icon: "🇧🇷", topics: PORT_TOPICS, qpp: 20 },
  { id: "engl", label: "Inglês", jp: "英語", icon: "🇺🇸", topics: ENGL_TOPICS, qpp: 20 },
  { id: "pavn", label: "Português Avançado", jp: "上級ポルトガル語", icon: "🏛️", topics: PAVN_TOPICS, qpp: 20 },
];

function getTopicsForGrade(topicsDef: GradeTopics, grade: number, tier: number): TopicDef[] {
  const g = topicsDef[grade];
  if (!g) return [];
  if (Array.isArray(g)) return g;
  return (g as Record<number, TopicDef[]>)[tier] ?? (g as Record<number, TopicDef[]>)[1] ?? [];
}

function getAllTopicsFromSubject(s: SubjectDef): TopicDef[] {
  const result: TopicDef[] = [];
  for (const g of Object.values(s.topics)) {
    if (Array.isArray(g)) {
      result.push(...g);
    } else if (g && typeof g === "object") {
      for (const ts of Object.values(g)) {
        if (Array.isArray(ts)) result.push(...ts);
      }
    }
  }
  return result;
}

/**
 * Memoizado por (matéria, nível): `buildPhases` é chamado dezenas de vezes por
 * render (home ×6 anos, mapa, dashboard, treino inteligente ×12) e antes cada
 * chamada regerava todos os bancos de questões, travando o aparelho por segundos.
 */
const PHASE_CACHE = new Map<string, Phase[]>();

/** Fora da Matemática os "níveis" são partes consecutivas do conteúdo, não dificuldade:
 *  a série vira uma trilha única (Parte 1, 2, 3) com desbloqueio normal e XP igual. */
export const isTrail = (subject: SubjectId): boolean => subject !== "math";

/** Fases da série na ordem em que a criança as faz (trilha única nas matérias de texto). */
export function gradePhasesFor(subject: SubjectId, grade: number, tier = 1): Phase[] {
  if (!isTrail(subject)) return buildPhases(subject, tier).filter((p) => p.grade === grade);
  return [1, 2, 3].flatMap((t) => buildPhases(subject, t).filter((p) => p.grade === grade));
}

/** Questões por sessão (fase) desta matéria e série. */
export function sessionSize(subject: SubjectId, grade: number): number {
  const def = SUBJECTS.find((s) => s.id === subject) ?? SUBJECTS[0];
  return def.qppByGrade?.[grade] ?? def.qpp;
}

export function buildPhases(subject: SubjectId, tier = 1): Phase[] {
  const cacheKey = `${subject}_t${tier}`;
  const cached = PHASE_CACHE.get(cacheKey);
  if (cached) return cached;

  const def = SUBJECTS.find((s) => s.id === subject) ?? SUBJECTS[0];
  const phases: Phase[] = [];
  for (const gradeStr of Object.keys(def.topics)) {
    const grade = +gradeStr;
    const topics = getTopicsForGrade(def.topics, grade, tier);
    // trilha única: a numeração continua de onde a parte anterior terminou
    let offset = 0;
    if (isTrail(subject)) for (let t = 1; t < tier; t++) offset += getTopicsForGrade(def.topics, grade, t).length;
    topics.forEach((topic, p) => {
      // O id da fase é o id do tópico: inserir um tópico novo no currículo não
      // desloca as estrelas das fases seguintes (o id posicional deslocava).
      phases.push({
        id: tier > 1 ? `${topic.id}_t${tier}` : topic.id,
        grade,
        index: p + 1 + offset,
        topicId: topic.id,
        problems: [],      // geradas sob demanda em ensureProblems()
        qpp: sessionSize(subject, grade),
        qppTarget: sessionSize(subject, grade) * 2, // banco = 2× a sessão: cada tentativa sorteia questões diferentes
        tier,
        topic
      });
    });
  }
  PHASE_CACHE.set(cacheKey, phases);
  return phases;
}

/* Até a reforma do currículo o id da fase era posicional
   (`${prefixo}g${série}-f${posição}` + `_t2`/`_t3`). Estes são os layouts
   antigos, só para levar estrelas e recordes já gravados para os ids
   estáveis. Na matemática, `gS-fN` era sempre a fase do tópico `gS-nN`. */
const LEGACY_LAYOUT: Record<string, Record<number, string[][]>> = {
  k: {
    1: [["k1_hira1", "k1_hira2", "k1_hira3", "k1_hira4", "k1_hira_words"], ["k1_dakuten", "k1_yoon", "k1_aisatsu", "k1_hira_words2"], ["k1_kanji_nature", "k1_particles", "k1_master"]],
    2: [["k2_kata1", "k2_kata2", "k2_kata3", "k2_kata4", "k2_kata_words"], ["k2_kanji_num", "k2_counters", "k2_kanji_nature"], ["k2_particles", "k2_aisatsu", "k2_master"]],
    3: [["k3_nature", "k3_animals"], ["k3_weather", "k3_time_days"], ["k3_antonyms", "k3_particles"]],
    4: [["k4_school", "k4_study"], ["k4_verbs", "k4_particles"], ["k4_antonyms", "k4_sentences"]],
    5: [["k5_time", "k5_hours"], ["k5_onomatopoeia", "k5_aisatsu"], ["k5_city", "k5_particles"]],
    6: [["k6_kanji_adv", "k6_culture"], ["k6_yojijukugo", "k6_antonyms"], ["k6_kotowaza", "k6_master_review"]],
  },
  // o Português antigo tinha os mesmos tópicos nos 3 níveis
  t: {
    1: [["pt1_alfa"]], 2: [["pt2_silaba"]], 3: [["pt3_orto"]], 4: [["pt4_plural"]],
    5: [["pt5_sino", "pt5_acento"]], 6: [["pt6_classe", "pt6_ant"]],
  },
  e: {
    1: [["en1_c1", "en1_c2", "en1_n1", "en1_a1", "en1_fd1"], ["en1_f1", "en1_s1", "en1_v1", "en1_d1", "en1_prep"], ["en1_past", "en1_phrasal", "en1_idioms", "en1_rev"]],
    2: [["en2_a1", "en2_fd1", "en2_n2"], ["en2_s1", "en2_f1", "en2_prep"], ["en2_v1", "en2_past", "en2_idioms"]],
    3: [["en3_v1", "en3_d1"], ["en3_prep", "en3_food_fam"], ["en3_past", "en3_phrasal"]],
    4: [["en4_v1", "en4_prep"], ["en4_past", "en4_phrasal"], ["en4_idioms", "en4_rev"]],
    5: [["en5_prep", "en5_dias1"], ["en5_past", "en5_phrasal"], ["en5_idioms", "en5_master"]],
    6: [["en6_prep", "en6_past"], ["en6_phrasal", "en6_review1"], ["en6_idioms", "en6_review2"]],
  },
};

/** Id de fase gravado no formato posicional antigo → id estável; os demais passam intactos. */
export function migratePhaseKey(key: string): string {
  const m = /^([ket]?)g(\d)-f(\d+)(?:_t([23]))?$/.exec(key);
  if (!m) return key;
  const [, prefix, grade, pos, tier] = m;
  const suffix = tier ? `_t${tier}` : "";
  if (!prefix) return `g${grade}-n${pos}${suffix}`;
  const tiers = LEGACY_LAYOUT[prefix][+grade];
  const topic = tiers?.[Math.min(tiers.length, Number(tier ?? 1)) - 1]?.[+pos - 1];
  return topic ? topic + suffix : key;
}

export function ensureProblems(phase: Phase): Problem[] {
  if (!phase.problems.length && phase.topic) {
    phase.problems = generateTopicProblems(phase.topic, phase.id, phase.grade, phase.qppTarget ?? phase.qpp * 2, phase.tier);
  }
  return phase.problems;
}

const TOPIC_BY_ID: Record<string, TopicDef> = Object.fromEntries(
  SUBJECTS.flatMap((s) => getAllTopicsFromSubject(s).map((t) => [t.id, t] as const))
);
export function topicName(id: string): string {
  return TOPIC_BY_ID[id]?.name ?? id;
}
/** A aula que ensina o tópico antes dos exercícios. */
export function topicLesson(id: string): Lesson | undefined {
  return TOPIC_BY_ID[id]?.lesson;
}
