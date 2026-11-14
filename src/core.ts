// core.ts — base compartilhada por todas as matérias: tipos das questões e das
// aulas, RNG determinístico, alternativas, widgets visuais e a geração do banco
// de questões de um tópico. Os módulos de matéria (src/subjects/*) importam
// daqui — nunca de gen.ts — para não criar import circular.

/* ---------------- tipos de questão, RNG e widgets ---------------- */
export type Op = "add" | "sub" | "mul" | "div";

export interface Step {
  text: string;
  html?: string; // widget visual (coluna, barras, grade…)
  /** idioma da leitura em voz alta do passo; padrão pt-BR (as explicações são em português) */
  lang?: Lang;
}

export interface Problem {
  id: string;
  grade: number;
  topicId: string;
  op?: Op;
  prompt: string; // ex.: "34 + 25 = ?"
  answer: number;
  answerText?: string; // frações etc.
  choices: string[];
  steps: Step[]; // explicação "como montar a conta"
  visual?: string; // ilustração junto à pergunta
  speakPrompt?: string;      // se definido, é lido no lugar do enunciado
  speakPromptLang?: string;  // idioma da leitura do enunciado (padrão: speakAnswerLang ou o da matéria)
  speakAnswerLang?: string;  // se definido, falar a resposta clicada neste idioma (ex.: "en-US")
  speakAnswer?: string;       // texto a falar ao clicar (ex.: o kana, não a tradução)
  tier?: number;             // 1 = Fundamentos, 2 = Desafio, 3 = Mestre
  xpBonus?: number;          // multiplicador de XP
  source?: "ia" | "banco";  // procedência no Professor Virtual: IA local ou banco
}

export interface Topic {
  id: string;
  name: string;
  op?: Op;
}

export interface Phase {
  id: string;
  grade: number;
  index: number; // 1-based dentro da série
  topicId: string;
  qpp: number;   // alvo de questões antes de gerar; total real depois
  problems: Problem[];
  tier: number;  // 1 = Fundamentos, 2 = Desafio, 3 = Mestre
  track?: "numeros" | "contas" | "tabuada"; // só na Matemática; `index` conta dentro da trilha
  topic?: TopicDef;   // guardado para gerar as questões sob demanda
  qppTarget?: number; // alvo original, preservado quando qpp vira o total real
}

/* ---------------- RNG determinístico ---------------- */
export function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
export type Rnd = () => number;
export const fmt = (n: number) => n.toLocaleString("pt-BR");

/* ------------- widgets visuais (HTML) ------------- */

// Contador de bolinhas para somas/subtrações pequenas
export function dots(n: number, cls = "a"): string {
  let s = '<div class="dotrow">';
  for (let i = 0; i < Math.min(n, 20); i++) s += `<span class="dot ${cls}"></span>`;
  if (n > 20) s += `<b>…</b>`;
  return s + "</div>";
}

// Widget de conta armada (algoritmo na coluna)
export function colCalc(
  a: string,
  b: string,
  op: "+" | "-" | "−" | "×" | "÷",
  result?: string,
  activeCol?: number,
  carries: string[] = [],
  // empréstimo na subtração, por posição a partir da direita: "ten" = 1 pequeno antes do dígito; "cut" = dígito riscado com o novo valor
  borrow: Record<number, { ten?: boolean; cut?: string }> = {}
): string {
  const digits = Math.max(a.length, b.length, (result ?? "").length) + 1;
  const A = a.padStart(digits), B = b.padStart(digits), R = (result ?? "").padStart(digits);
  const C: string[] = new Array(digits).fill(" ");
  carries.forEach((v, i) => { if (i >= 0 && i < digits) C[i] = v; });
  const cell = (ch: string, i: number, extra = "") => {
    const t = (ch ?? " ").trim();
    return `<td class="${extra} ${activeCol === digits - 1 - i ? "active" : ""}">${t === "" ? "&nbsp;" : ch}</td>`;
  };

  let carryRow = "<tr>";
  for (let i = 0; i < digits; i++) carryRow += cell(C[i], i, "carry");
  carryRow += "</tr>";

  const cellA = (c: string, i: number) => {
    const m = borrow[digits - 1 - i];
    if (!m || c.trim() === "") return cell(c, i);
    const inner = (m.ten ? `<span class="ten">1</span>` : "") + (m.cut !== undefined ? `<span class="cut">${c}</span><span class="newv">${m.cut}</span>` : c);
    return cell(inner, i);
  };
  const rowA = "<tr>" + '<td class="sign"></td>' + Array.from(A).map((c, i) => cellA(c, i)).join("") + "</tr>";
  const rowB = `<tr><td class="sign">${op}</td>` + Array.from(B).map((c, i) => cell(c, i)).join("") + "</tr>";
  const rule = '<tr class="rule">' + `<td class="sign"></td>` + `<td></td>`.repeat(digits) + "</tr>";
  const rowR =
    "<tr>" +
    '<td class="sign"></td>' +
    Array.from(R)
      .map((c, i) => cell(c, i, R.trim() === "" || c.trim() === "" ? "" : "result"))
      .join("") +
    "</tr>";
  return `<span class="colcalc"><table>${carryRow}${rowA}${rowB}${rule}${rowR}</table></span>`;
}

/* ---------------- tópicos e alternativas ---------------- */
export interface GenCore {
  prompt: string;
  visual?: string;
  steps: Step[];
  answer?: number;      // numérico (matemática)
  answerText?: string;  // textual (frações, matérias de texto)
  wrong?: string[];     // distratores para alternativas textuais
  speakPrompt?: string;
  speakPromptLang?: string;
  speakAnswerLang?: string;
  speakAnswer?: string;
  tier?: number;
}
export interface TopicDef extends Topic {
  gen: TopicGen;
  /** a aula que ensina o tópico antes dos exercícios: todo tópico ensina */
  lesson: Lesson;
}

export function mkTextChoices(r: Rnd, correct: string, wrongPool: readonly string[]): string[] {
  const set = new Set<string>([correct]);
  const pool = [...wrongPool];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  for (const w of pool) { if (set.size >= 4) break; if (!set.has(w)) set.add(w); }
  const arr = [...set];
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}

export function mkChoices(r: Rnd, ans: number, deltaSpread = 3): string[] {
  const set = new Set<number>([ans]);
  const spreads = [1, -1, 2, -2, 10, -10, deltaSpread, -deltaSpread, 5, -5];
  for (let i = spreads.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [spreads[i], spreads[j]] = [spreads[j], spreads[i]]; }
  for (const s of spreads) {
    if (set.size >= 4) break;
    const cand = ans + s;
    if (cand >= 0 && cand !== ans) set.add(cand);
  }
  let step = 1;
  while (set.size < 4) {
    const cand = ans + (step % 2 === 0 ? step : -step);
    if (cand >= 0 && !set.has(cand)) set.add(cand);
    step++;
  }
  const arr = Array.from(set).map(fmt);
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}

export function pickOf<T>(r: Rnd, arr: readonly T[]): T {
  return arr[Math.floor(r() * arr.length)];
}
export function glyph(ch: string, size = 3.6): string {
  return `<span lang="ja" style="font-size:${size}rem;font-weight:900;line-height:1;display:inline-block;padding:2px 8px">${ch}</span>`;
}

/* ---------------- aulas: ensinar ANTES de exercitar ---------------- */

export type Lang = "pt-BR" | "en-US" | "ja-JP";

/** Exemplo tocável da aula: a criança toca e ouve na língua certa. */
export interface LessonExample {
  /** o que aparece no cartão (HTML simples permitido) */
  show: string;
  /** tradução ou explicação curta, em português */
  note?: string;
  /** o que é falado ao tocar (padrão: `show` sem tags) */
  say?: string;
  /** idioma da fala (padrão: pt-BR) */
  lang?: Lang;
}

/** Um cartão da aula: explicação curta, ilustração opcional e exemplos. */
export interface LessonCard {
  title: string;
  /** explicação em português, frases curtas (HTML simples: <b>, <i>, <br>) */
  text: string;
  /** ilustração com estilos inline: tabela, bolinhas, letra grande… */
  html?: string;
  examples?: LessonExample[];
}

/** A aula do tópico: o que a criança vê antes dos exercícios. */
export interface Lesson {
  /** objetivo em uma frase: o que ela saberá fazer no fim da aula */
  goal: string;
  /** conceito → exemplos → exemplo resolvido → resumo */
  cards: LessonCard[];
  /** dica do professor: como estudar e fixar o tópico */
  tip?: string;
}

/** Gerador de questões de um tópico; recebe o nível (1 Fundamentos, 2 Desafio, 3 Mestre). */
export type TopicGen = (r: Rnd, tier?: number) => GenCore;

/** Tópicos por série: uma lista (os mesmos tópicos nos 3 níveis; o gerador
 *  recebe o nível) ou um registro nível → lista (tópicos próprios por nível). */
export type GradeTopics = Record<number, TopicDef[] | Record<number, TopicDef[]>>;

/* ---------------- utilitários para geradores ---------------- */

/** Embaralha com o RNG da fase: mesma semente → mesma ordem. */
export function shuffleR<T>(r: Rnd, arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Texto sem tags HTML, para leitura em voz alta. */
export function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

/** Caixa de leitura para trechos longos (frases, textos curtos). O enunciado
 *  (#q-prompt) usa fonte enorme, então texto corrido vai no `visual`. */
export function readingBox(html: string): string {
  return `<div style="max-width:640px;margin:4px auto;padding:14px 18px;background:#fffbe6;border:2px solid #ffe08a;border-radius:14px;font-size:1.15rem;font-weight:600;line-height:1.6;text-align:left;color:#17324d">${html}</div>`;
}

/** Questão de múltipla escolha de um banco. */
export interface QuizItem {
  /** enunciado curto (HTML simples); trecho longo vai em `visual` */
  q: string;
  /** resposta certa: exatamente o texto do botão */
  a: string;
  /** distratores plausíveis e inequivocamente errados (3 ou mais) */
  wrong: readonly string[];
  /** explicação mostrada quando a criança erra (um ou mais passos) */
  why: string | readonly string[];
  /** ilustração ou trecho de leitura (use readingBox para textos) */
  visual?: string;
  /** o que ler em voz alta no lugar do enunciado */
  say?: string;
  /** idioma da leitura do enunciado (padrão: o da matéria) */
  sayLang?: Lang;
  /** idioma da fala da alternativa clicada (padrão: o da matéria) */
  answerLang?: Lang;
  /** o que falar ao clicar no lugar do texto do botão (ex.: o kana), no idioma `answerLang` (padrão: japonês) */
  speakAnswer?: string;
}

/** Gerador a partir de um banco de questões prontas. */
export function quizGen(items: readonly QuizItem[]): TopicGen {
  return (r, tier = 1) => {
    const it = pickOf(r, items);
    const why = typeof it.why === "string" ? [it.why] : it.why;
    return {
      prompt: it.q,
      visual: it.visual,
      answerText: it.a,
      wrong: [...it.wrong],
      steps: why.map((text) => ({ text })),
      speakPrompt: it.say,
      speakPromptLang: it.sayLang,
      speakAnswerLang: it.answerLang,
      speakAnswer: it.speakAnswer,
      tier,
    };
  };
}

/** Revisão: cada questão sai de um dos geradores, sorteado. */
export function mixGen(...gens: readonly TopicGen[]): TopicGen {
  return (r, tier) => pickOf(r, gens)(r, tier);
}

/* ---------------- banco de questões de um tópico ---------------- */

/**
 * Gera as questões de um tópico. Determinístico: a mesma semente (o id da
 * fase) sempre produz as mesmas questões. Os bancos de texto têm poucas
 * dezenas de itens distintos: insistir até o alvo gastava milhares de
 * iterações descartadas, então paramos quando o gerador só devolve repetições.
 */
export function generateTopicProblems(topic: TopicDef, seedKey: string, grade: number, target: number, tier = 1): Problem[] {
  let seed = 0;
  for (let i = 0; i < seedKey.length; i++) seed = (seed * 31 + seedKey.charCodeAt(i)) >>> 0;
  const rnd = mulberry32(seed);
  const seen = new Set<string>();
  const problems: Problem[] = [];
  const MAX_COLLISIONS = 80;
  let collisions = 0;
  while (problems.length < target && collisions < MAX_COLLISIONS) {
    const core = topic.gen(rnd, tier);
    // O visual entra na chave: "Quantas bolinhas?" com 3 e com 7 bolinhas são
    // questões diferentes, mesmo com o enunciado igual.
    const key = `${core.prompt}|${core.visual ?? ""}|${core.answerText ?? core.answer}`;
    if (seen.has(key)) { collisions++; continue; }
    seen.add(key);
    collisions = 0;
    let choices: string[];
    let answerText = core.answerText;
    if (core.answerText) {
      choices = mkTextChoices(rnd, core.answerText, core.wrong ?? []);
    } else {
      const ans = core.answer ?? 0;
      choices = mkChoices(rnd, ans, Math.max(2, Math.round(Math.abs(ans) * 0.1)));
      // Os botões saem de fmt() ("12.345"), enquanto answer() compara com
      // answerText. Derivar AMBOS da mesma função é o que impede a criança de
      // clicar na resposta certa e ser marcada como errada.
      answerText = fmt(ans);
    }
    problems.push({
      id: `${seedKey}:${problems.length}`, // id único por fase (e por nível): `${phase.id}:${n}`
      grade,
      topicId: topic.id,
      op: topic.op,
      prompt: core.prompt,
      answer: core.answer ?? 0,
      answerText,
      choices,
      steps: core.steps,
      visual: core.visual,
      speakPrompt: core.speakPrompt,
      speakPromptLang: core.speakPromptLang,
      speakAnswer: core.speakAnswer,
      speakAnswerLang: core.speakAnswerLang,
      tier: core.tier ?? tier,
      xpBonus: tier === 3 ? 2 : tier === 2 ? 1.5 : 1,
    });
  }
  return problems;
}

/** Promise com resolve exposto (Promise.withResolvers não existe em navegadores antigos). */
export function deferred<T>(): { promise: Promise<T>; resolve: (v: T | PromiseLike<T>) => void } {
  let resolve!: (v: T | PromiseLike<T>) => void;
  const promise = new Promise<T>((r) => { resolve = r; });
  return { promise, resolve };
}
