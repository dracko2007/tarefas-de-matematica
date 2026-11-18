// numeros.ts — Matemática: os NÚMEROS antes das contas. Contar, ler, escrever,
// antes/depois, dezenas e unidades, valor posicional, comparar, arredondar,
// múltiplos, primos, frações, decimais, negativos, potências e romanos.
// Cada tópico tem uma AULA (cartões que ensinam) e questões em 3 níveis:
// 1 = reconhecer (contar, ler, nomear), 2 = aprofundar (sequências, comparar,
// compor/decompor), 3 = desafio (charadas e probleminhas).
import { type GenCore, type LessonCard, type Rnd, type Step, type TopicDef, type TopicGen, fmt, glyph, pickOf, shuffleR } from "../core";

/* =================== utilitários =================== */

export const PT = "pt-BR";
/** inteiro sorteado em [a, b] */
export const ri = (r: Rnd, a: number, b: number): number => a + Math.floor(r() * (b - a + 1));
export const S = (...t: (string | Step)[]): Step[] => t.map((x) => (typeof x === "string" ? { text: x } : x));
export const H = (text: string, html: string): Step => ({ text, html });

/** questão de resposta numérica (botões gerados pelo app) */
export function N(prompt: string, answer: number, steps: Step[], visual?: string, speak?: string): GenCore {
  return { prompt, answer, steps, visual, speakPrompt: speak, speakPromptLang: PT };
}
/** questão de alternativas em texto (a certa + distratores escolhidos) */
export function T(prompt: string, answer: string, wrong: readonly string[], steps: Step[], visual?: string, speak?: string): GenCore {
  const w = [...new Set(wrong)].filter((x) => x !== answer);
  return { prompt, answerText: answer, wrong: w, steps, visual, speakPrompt: speak, speakPromptLang: PT, speakAnswerLang: PT };
}
/** n números distintos sorteados em [a, b] */
export function distinct(r: Rnd, k: number, a: number, b: number, avoid: readonly number[] = []): number[] {
  const set = new Set<number>();
  let guard = 0;
  while (set.size < k && guard++ < 500) {
    const v = ri(r, a, b);
    if (!avoid.includes(v)) set.add(v);
  }
  return [...set];
}
export const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
export const lcm = (a: number, b: number): number => (a / gcd(a, b)) * b;
export const isPrime = (n: number): boolean => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};
export const divisorsOf = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
/** número com sinal de menos tipográfico (−3) */
export const sg = (n: number): string => (n < 0 ? "−" + fmt(-n) : fmt(n));

/* =================== nomes dos números =================== */

export const UNI = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "catorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
const DEZ = ["", "dez", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
const CEN = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];

function ate999(n: number): string {
  if (n < 20) return UNI[n];
  if (n < 100) return DEZ[Math.floor(n / 10)] + (n % 10 ? " e " + UNI[n % 10] : "");
  if (n === 100) return "cem";
  const rest = n % 100;
  return CEN[Math.floor(n / 100)] + (rest ? " e " + ate999(rest) : "");
}
/** número por extenso (pt-BR), até 999.999.999 */
export function ext(n: number): string {
  if (n < 1000) return ate999(n);
  const groups: [number, string][] = [];
  const mi = Math.floor(n / 1e6);
  const mil = Math.floor((n % 1e6) / 1000);
  const un = n % 1000;
  if (mi) groups.push([mi, mi === 1 ? "um milhão" : ate999(mi) + " milhões"]);
  if (mil) groups.push([mil, mil === 1 ? "mil" : ate999(mil) + " mil"]);
  if (un) groups.push([un, ate999(un)]);
  // "e" entre as classes só antes do último grupo quando ele é < 100 ou centena exata
  let out = groups[0][1];
  for (let i = 1; i < groups.length; i++) {
    const g = groups[i][0];
    const last = i === groups.length - 1;
    out += last && (g < 100 || g % 100 === 0) ? " e " + groups[i][1] : " " + groups[i][1];
  }
  return out;
}
export const ORD = ["", "primeiro", "segundo", "terceiro", "quarto", "quinto", "sexto", "sétimo", "oitavo", "nono", "décimo"];

/* =================== coisas para contar =================== */

interface Thing { e: string; sg: string; pl: string; f: boolean }
const THINGS: Thing[] = [
  { e: "🍎", sg: "maçã", pl: "maçãs", f: true },
  { e: "🐶", sg: "cachorro", pl: "cachorros", f: false },
  { e: "⭐", sg: "estrela", pl: "estrelas", f: true },
  { e: "🚗", sg: "carro", pl: "carros", f: false },
  { e: "🎈", sg: "balão", pl: "balões", f: false },
  { e: "🐱", sg: "gato", pl: "gatos", f: false },
  { e: "🌸", sg: "flor", pl: "flores", f: true },
  { e: "⚽", sg: "bola", pl: "bolas", f: true },
  { e: "🐟", sg: "peixe", pl: "peixes", f: false },
  { e: "🍓", sg: "morango", pl: "morangos", f: false },
  { e: "🦆", sg: "pato", pl: "patos", f: false },
  { e: "🍌", sg: "banana", pl: "bananas", f: true },
  { e: "🐸", sg: "sapo", pl: "sapos", f: false },
  { e: "🍙", sg: "oniguiri", pl: "oniguiris", f: false },
  { e: "🦋", sg: "borboleta", pl: "borboletas", f: true },
  { e: "🐥", sg: "pintinho", pl: "pintinhos", f: false },
];
const quant = (t: Thing): string => (t.f ? "Quantas" : "Quantos");
const qt = (n: number, t: Thing): string => `${n} ${n === 1 ? t.sg : t.pl}`;
const ANIMALS: [string, string][] = [
  ["🐶", "cachorro"], ["🐱", "gato"], ["🐸", "sapo"], ["🐰", "coelho"], ["🐻", "urso"], ["🐼", "panda"],
  ["🦁", "leão"], ["🐷", "porco"], ["🐵", "macaco"], ["🐔", "galinha"], ["🐧", "pinguim"], ["🦊", "raposa"],
];

/* =================== widgets (HTML, estilos inline) =================== */

export const WRAP = "display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;max-width:100%;color:#17324d";
const box = (inner: string, extra = ""): string =>
  `<div style="${WRAP};padding:10px;background:#f4f9ff;border:2px solid #cfe3f7;border-radius:14px;${extra}">${inner}</div>`;

/** fileiras de 5 (fácil de contar) */
function rows(n: number, e: string, size = 2.1): string {
  if (n === 0) return box(`<div style="width:9rem;height:4.5rem;border:3px dashed #9db8d3;border-radius:50%;background:#fff"></div>`);
  const out: string[] = [];
  for (let i = 0; i < n; i += 5) {
    out.push(`<div style="display:flex;gap:4px;font-size:${size}rem;line-height:1.1">${`<span>${e}</span>`.repeat(Math.min(5, n - i))}</div>`);
  }
  return box(`<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start">${out.join("")}</div>`);
}
/** fileiras numeradas: cada objeto com o número da contagem embaixo */
function numbered(n: number, e: string): string {
  const cells = Array.from({ length: n }, (_, i) =>
    `<div style="display:flex;flex-direction:column;align-items:center;width:2.6rem"><span style="font-size:1.8rem">${e}</span><b style="font-size:1.1rem;color:#1565c0">${i + 1}</b></div>`).join("");
  return box(cells, "max-width:15rem;margin:0 auto");
}
/** objetos espalhados numa grade 4×5 (posições sorteadas) */
function scatter(r: Rnd, items: string[]): string {
  const cells = Array<string>(20).fill("");
  const pos = shuffleR(r, Array.from({ length: 20 }, (_, i) => i)).slice(0, items.length);
  items.forEach((it, i) => (cells[pos[i]] = it));
  return box(`<div style="display:grid;grid-template-columns:repeat(5,2.6rem);gap:4px;font-size:1.9rem;text-align:center">${cells.map((c) => `<span style="height:2.6rem">${c}</span>`).join("")}</div>`);
}
/** quadro de 10 (2×5); vários quadros se n > 10 */
function frame(n: number, mark = "🔴", cells = 10): string {
  const frames: string[] = [];
  const total = Math.max(1, Math.ceil(n / cells));
  for (let f = 0; f < total; f++) {
    const inner = Array.from({ length: cells }, (_, i) => {
      const k = f * cells + i;
      return `<div style="width:2.3rem;height:2.3rem;border:2px solid #17324d;background:#fff;display:flex;align-items:center;justify-content:center;font-size:1.45rem">${k < n ? mark : ""}</div>`;
    }).join("");
    frames.push(`<div style="display:grid;grid-template-columns:repeat(5,2.3rem);gap:0;border:3px solid #17324d;border-radius:4px">${inner}</div>`);
  }
  return box(frames.join(""));
}
/** uma mão com k dedos levantados */
function hand(k: number): string {
  const hs = [30, 44, 50, 46, 36];
  const fingers = hs.map((h, i) => {
    const up = i < k;
    return `<div style="width:12px;height:${up ? h : 12}px;background:${up ? "#ffcf9e" : "#ead9c8"};border:2px solid #c58b55;border-radius:7px 7px 3px 3px"></div>`;
  }).join("");
  return `<div style="display:inline-flex;flex-direction:column;align-items:center;margin:4px"><div style="display:flex;align-items:flex-end;gap:3px;height:54px">${fingers}</div><div style="width:78px;height:36px;background:#ffcf9e;border:2px solid #c58b55;border-radius:6px 6px 20px 20px;margin-top:-2px"></div></div>`;
}
/** dedos para n de 0 a 10: uma ou duas mãos */
function hands(n: number): string {
  return box(n <= 5 ? hand(n) : hand(5) + hand(n - 5));
}
const CUBE = `<span style="display:inline-block;width:12px;height:12px;background:#ffd166;border:1px solid #b5891f;margin:1px;vertical-align:bottom"></span>`;
const BAR = `<span style="display:inline-block;width:12px;height:120px;border:1px solid #2a7a3b;background:repeating-linear-gradient(#7bd88f 0 11px,#2a7a3b 11px 12px);margin:0 2px;vertical-align:bottom"></span>`;
const FLAT = `<span style="display:inline-block;width:120px;height:120px;border:2px solid #2b6cb0;background-color:#9fd0ff;background-image:linear-gradient(#2b6cb0 1px,transparent 1px),linear-gradient(90deg,#2b6cb0 1px,transparent 1px);background-size:12px 12px;margin:2px;vertical-align:bottom"></span>`;
const BIGCUBE = `<span style="display:inline-block;width:84px;height:84px;border:3px solid #7b2cbf;background-color:#d9b8ff;background-image:linear-gradient(#7b2cbf 1px,transparent 1px),linear-gradient(90deg,#7b2cbf 1px,transparent 1px);background-size:8.4px 8.4px;box-shadow:8px -8px 0 #b48ae6,8px -8px 0 3px #7b2cbf;margin:12px 14px 2px 2px;vertical-align:bottom"></span>`;
/** material dourado: cubões (milhar), placas (centena), barras (dezena), cubinhos (unidade) */
export function blocks(c: number, d: number, u: number, m = 0): string {
  const g = (k: number, piece: string): string => (k ? `<div style="display:flex;flex-wrap:wrap;align-items:flex-end;gap:2px;max-width:100%">${piece.repeat(k)}</div>` : "");
  const cubes = u ? `<div style="display:grid;grid-template-columns:repeat(5,14px);gap:0;align-self:flex-end">${CUBE.repeat(u)}</div>` : "";
  return box([g(m, BIGCUBE), g(c, FLAT), g(d, BAR), cubes].filter(Boolean).join(`<span style="width:10px"></span>`), "align-items:flex-end");
}
/** reta numérica; null = lacuna "?" */
export function line(vals: (string | null)[]): string {
  const ticks = vals.map((v) => {
    const label = v === null
      ? `<span style="display:inline-block;border:2px dashed #e07a00;border-radius:8px;padding:0 8px;color:#e07a00;background:#fff3e0">?</span>`
      : `<span>${v}</span>`;
    return `<div style="min-width:3.6rem;text-align:center;position:relative;padding-top:12px;font-weight:800;font-size:1.15rem"><div style="position:absolute;top:-9px;left:50%;width:3px;height:16px;background:#17324d;transform:translateX(-50%)"></div>${label}</div>`;
  }).join("");
  return `<div style="max-width:100%;overflow-x:auto;color:#17324d"><div style="display:flex;justify-content:center;min-width:max-content;margin:16px auto 6px;border-top:3px solid #17324d;width:max-content">${ticks}</div></div>`;
}
/** sequência em quadrinhos; null = lacuna */
export function seqBoxes(vals: (string | null)[]): string {
  return box(vals.map((v) => v === null
    ? `<span style="min-width:3rem;padding:6px 10px;border:2px dashed #e07a00;border-radius:10px;background:#fff3e0;color:#e07a00;font-size:1.5rem;font-weight:900;text-align:center">?</span>`
    : `<span style="min-width:3rem;padding:6px 10px;border:2px solid #9db8d3;border-radius:10px;background:#fff;font-size:1.5rem;font-weight:900;text-align:center">${v}</span>`).join(`<span style="font-size:1.3rem">→</span>`));
}
/** caixas A, B, C, D com conteúdos */
export function labeled(contents: string[]): string {
  return box(contents.map((c, i) =>
    `<div style="border:2px solid #9db8d3;border-radius:12px;background:#fff;padding:6px 8px;min-width:6rem;text-align:center"><div style="font-weight:900;color:#1565c0">${"ABCD"[i]}</div><div style="font-size:1.6rem;line-height:1.15;max-width:8.5rem;margin:0 auto">${c}</div></div>`).join(""));
}
/** quadro de ordens/valor posicional */
export function placeTable(heads: string[], digits: string[], hi = -1): string {
  const th = heads.map((h) => `<th style="padding:4px 10px;background:#e3f0ff;border:2px solid #9db8d3;font-size:0.95rem">${h}</th>`).join("");
  const td = digits.map((d, i) => `<td style="padding:4px 10px;border:2px solid #9db8d3;font-size:1.6rem;font-weight:900;text-align:center;background:${i === hi ? "#fff3b0" : "#fff"}">${d}</td>`).join("");
  return `<div style="max-width:100%;overflow-x:auto;color:#17324d"><table style="border-collapse:collapse;margin:6px auto;color:#17324d"><tr>${th}</tr><tr>${td}</tr></table></div>`;
}
export const big = (s: string, size = 4.2): string => box(glyph(s, size));
/** barra de fração: d partes, n pintadas */
export function fracBar(n: number, d: number, color = "#ff9f43", width = 260): string {
  const parts = Array.from({ length: d }, (_, i) => `<div style="flex:1;height:36px;border-right:${i < d - 1 ? "2px solid #17324d" : "0"};background:${i < n ? color : "#fff"}"></div>`).join("");
  return `<div style="display:flex;width:${width}px;max-width:100%;border:2px solid #17324d;border-radius:4px;margin:4px auto">${parts}</div>`;
}
/** fração empilhada, para mostrar em visual/aula */
export const fr = (n: number | string, d: number | string, size = 1.6): string =>
  `<span style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;font-weight:900;font-size:${size}rem;line-height:1.05;margin:0 4px"><span>${n}</span><span style="border-top:3px solid #17324d;padding:0 4px">${d}</span></span>`;

/* =================== aulas: atalhos =================== */

export const card = (title: string, text: string, html?: string, examples?: LessonCard["examples"]): LessonCard => ({ title, text, html, examples });
/** exemplo falado em português */
export const ex = (show: string, note?: string, say?: string) => ({ show, note, say });
/** exemplo falado em japonês */
export const exJ = (show: string, note?: string) => ({ show, note, lang: "ja-JP" as const });
const pair = (a: string, b: string): string => `<div style="${WRAP}">${a}${b}</div>`;

/* ====================================================================
 *  1º ANO — contar, ler e escrever os números até 100
 * ==================================================================== */

interface NumInfo { ja: [string, string][]; tsu?: [string, string]; trace: string; story: string; th: number }
/** dados de cada número de 0 a 10: leituras japonesas [kana, romaji], traçado e exemplo */
const NUM_INFO: NumInfo[] = [
  { ja: [["ぜろ", "zero"], ["れい", "rei"]], trace: "faça uma roda fechada, comprida como um ovo 🥚.", story: "Zero quer dizer <b>nenhum</b>. Um prato vazio tem zero biscoitos. Mão fechada: zero dedos.", th: 0 },
  { ja: [["いち", "itchi"]], tsu: ["ひとつ", "hitotsu"], trace: "um risquinho inclinado e uma linha reta para baixo.", story: "Um nariz 👃, um sol ☀️. Levante 1 dedo.", th: 1 },
  { ja: [["に", "ni"]], tsu: ["ふたつ", "futatsu"], trace: "uma curva, como o pescoço do cisne 🦢, e uma linha deitada embaixo.", story: "Dois olhos 👀, duas orelhas. Levante 2 dedos.", th: 2 },
  { ja: [["さん", "san"]], tsu: ["みっつ", "mittsu"], trace: "duas barriguinhas viradas para a direita.", story: "O triângulo tem 3 lados 🔺. Levante 3 dedos.", th: 3 },
  { ja: [["よん", "yon"], ["し", "shi"]], tsu: ["よっつ", "yottsu"], trace: "desça, vá para o lado e faça uma linha em pé que cruza.", story: "O gato tem 4 patas 🐱. Levante 4 dedos.", th: 5 },
  { ja: [["ご", "go"]], tsu: ["いつつ", "itsutsu"], trace: "um risco para baixo, uma barriga grande e um chapéu em cima.", story: "Uma mão tem 5 dedos ✋. A mão inteira é 5!", th: 6 },
  { ja: [["ろく", "roku"]], tsu: ["むっつ", "muttsu"], trace: "desça fazendo uma curva e feche uma rodinha embaixo.", story: "6 é a mão inteira e mais 1 dedo. A joaninha tem 6 patas 🐞.", th: 7 },
  { ja: [["なな", "nana"], ["しち", "shitchi"]], tsu: ["ななつ", "nanatsu"], trace: "uma linha deitada em cima e uma descida inclinada.", story: "7 é a mão inteira e mais 2 dedos. A semana tem 7 dias.", th: 8 },
  { ja: [["はち", "hatchi"]], tsu: ["やっつ", "yattsu"], trace: "uma rodinha em cima e outra embaixo, como um boneco de neve ⛄.", story: "8 é a mão inteira e mais 3 dedos. O polvo tem 8 braços 🐙.", th: 9 },
  { ja: [["きゅう", "kiú"], ["く", "ku"]], tsu: ["ここのつ", "kokonotsu"], trace: "uma rodinha em cima e uma linha descendo, como um balão 🎈.", story: "9 é a mão inteira e mais 4 dedos. Falta só 1 para chegar a 10.", th: 10 },
  { ja: [["じゅう", "djuu"]], tsu: ["とお", "too"], trace: "é o 1 e o 0 lado a lado.", story: "10 são as duas mãos inteiras 🙌. Dez coisas formam uma <b>dezena</b>.", th: 12 },
];

function numberCard(n: number): LessonCard {
  const info = NUM_INFO[n];
  const t = THINGS[info.th];
  const html = `<div style="${WRAP}">${glyph(String(n), 5)}${rows(n, t.e, 1.7)}${hands(n)}</div>`;
  const examples = [
    ex(String(n), UNI[n], UNI[n]),
    ...info.ja.map(([k]) => exJ(k, `${n} em japonês`)),
    ...(info.tsu ? [exJ(info.tsu[0], `${n} coisas, em japonês`)] : []),
  ];
  return card(`O número ${n}: ${UNI[n]}`, `Este é o <b>${n}</b>. Ele se chama <b>${UNI[n]}</b>. ${info.story}<br>✏️ Para escrever o ${n}: ${info.trace}<br>Toque nos botões e ouça em português e em japonês.`, html, examples);
}

/** contar objetos: passo a passo com a contagem numerada */
function countQ(n: number, t: Thing, visual: string, prompt = `${quant(t)} ${t.pl}?`): GenCore {
  const steps = n === 0
    ? S(`Não há nenhum${t.f ? "a" : ""} ${t.sg}. Quando não há nada, o número é zero: 0.`)
    : S(
      H(`Toque em cada ${t.sg} e fale um número para cada um: ${Array.from({ length: n }, (_, i) => i + 1).join(", ")}. O último número que você falou é o total: ${qt(n, t)}.`, numbered(n, t.e)),
      "Dica: conte em fileiras, da esquerda para a direita, sem pular e sem contar o mesmo duas vezes.",
    );
  return N(prompt, n, steps, visual, stripPrompt(prompt));
}
/** enunciado para leitura: sem emojis soltos */
function stripPrompt(p: string): string {
  return p.replace(/<[^>]+>/g, "").replace(/\p{Extended_Pictographic}\uFE0F?/gu, "").replace(/\s+/g, " ").trim();
}

/** gerador dos tópicos "Números de lo a hi" (0–5 e 6–10) */
function rangeGen(lo: number, hi: number): TopicGen {
  return (r, tier = 1) => {
    const t = pickOf(r, THINGS);
    if (tier === 1) {
      const m = ri(r, 0, 4);
      if (m <= 1) { const n = ri(r, lo, hi); return countQ(n, t, rows(n, t.e)); }
      if (m === 2) {
        const n = ri(r, Math.max(1, lo), hi);
        return N("Quantos dedos estão levantados?", n, S(
          n > 5 ? `Uma mão inteira é 5. Depois continue: ${Array.from({ length: n - 5 }, (_, i) => 6 + i).join(", ")}. São ${n} dedos.` : `Conte cada dedo levantado: ${Array.from({ length: n }, (_, i) => i + 1).join(", ")}. São ${n} dedos.`,
          "Os dedos dobrados não contam. Faça com a sua mão também!"), hands(n));
      }
      if (m === 3) {
        const n = ri(r, lo, hi);
        return N(`Qual é o número <b>${UNI[n]}</b>?`, n, S(
          H(`${UNI[n]} se escreve assim: ${n}. Olhe: ${n === 0 ? "nenhuma coisa" : qt(n, THINGS[NUM_INFO[n].th])}.`, `<div style="${WRAP}">${glyph(String(n), 4)}${rows(n, THINGS[NUM_INFO[n].th].e, 1.5)}</div>`),
          `Para escrever o ${n}: ${NUM_INFO[n].trace}`));
      }
      const n = ri(r, lo, hi);
      const pool = Array.from({ length: hi - lo + 3 }, (_, i) => lo - 1 + i).filter((k) => k >= 0 && k <= 10 && k !== n).map((k) => UNI[k]);
      return T("Como se chama este número?", UNI[n], pool, S(
        H(`Este número é o ${n}, e ele se chama ${UNI[n]}. Conte: ${n === 0 ? "nada" : Array.from({ length: n }, (_, i) => i + 1).join(", ")}.`, rows(n, t.e, 1.5)),
        `Repita em voz alta: ${n}, ${UNI[n]}!`), big(String(n), 5));
    }
    if (tier === 2) {
      const m = ri(r, 0, 5);
      if (m === 0) {
        const a = ri(r, Math.max(lo - 1, 0), hi - 1);
        return N(`Qual número é 1 a mais que ${a}?`, a + 1, S(
          `1 a mais é o número que vem logo DEPOIS. Depois do ${a} vem o ${a + 1}.`,
          H(`Com ${t.pl}: ${a} e mais 1 dá ${a + 1}.`, rows(a + 1, t.e, 1.5))), pair(rows(a, t.e, 1.6), `<span style="font-size:1.8rem">➕ ${t.e}</span>`));
      }
      if (m === 1) {
        const a = ri(r, Math.max(lo, 1), hi);
        return N(`Qual número é 1 a menos que ${a}?`, a - 1, S(
          `1 a menos é o número que vem logo ANTES. Antes do ${a} vem o ${a - 1}.`,
          H(`Com ${t.pl}: tire 1 de ${a} e ficam ${a - 1}.`, rows(a - 1, t.e, 1.5))), pair(rows(a, t.e, 1.6), `<span style="font-size:1.8rem">➖ ${t.e}</span>`));
      }
      if (m === 2) {
        const s = ri(r, Math.max(lo - 1, 0), hi - 3);
        const g = ri(r, 0, 3);
        const vals = [s, s + 1, s + 2, s + 3];
        return N("Qual número falta na fila?", s + g, S(
          `Os números andam de 1 em 1: ${vals.join(", ")}.`, `O número que falta é o ${s + g}.`),
          seqBoxes(vals.map((v, i) => (i === g ? null : String(v)))));
      }
      if (m === 3) {
        const counts = distinct(r, 4, lo, hi);
        const k = ri(r, 0, 3);
        const L = "ABCD";
        return T(`Qual caixa tem ${counts[k]}?`, L[k], ["A", "B", "C", "D"], S(
          `Conte cada caixa: ${counts.map((c, i) => `${L[i]} tem ${c}`).join(", ")}.`, `A caixa com ${counts[k]} é a ${L[k]}.`),
          labeled(counts.map((c) => (c ? `<span>${t.e}</span>`.repeat(c) : "—"))));
      }
      if (m === 4) {
        const n = ri(r, lo, hi);
        const info = NUM_INFO[n];
        const opts = [...info.ja, ...(info.tsu ? [info.tsu] : [])];
        const [kana, roma] = pickOf(r, opts);
        return { ...N("Que número é este, em japonês?", n, S(`Em japonês, "${roma}" é o número ${n}, ${UNI[n]}.`, n > 0 && info.tsu ? `Para contar coisas, o japonês também usa "${info.tsu[1]}", que é ${n}.` : "Em japonês o zero é zero ou rei.")), visual: big(kana, 4), speakPrompt: kana, speakPromptLang: "ja-JP" };
      }
      if (lo >= 6) {
        const n = ri(r, 6, 10);
        return N(`O ${n} é 5 e mais quanto?`, n - 5, S(
          H(`Uma mão inteira é 5. Na outra mão há ${n - 5} dedo${n - 5 > 1 ? "s" : ""}.`, hands(n)), `Então ${n} é 5 e mais ${n - 5}.`), hands(n));
      }
      const k = ri(r, 0, 4);
      return N("Quantos dedos estão dobrados?", 5 - k, S(
        `A mão tem 5 dedos. ${k} estão levantados.`, `Conte os dobradinhos: faltam ${5 - k} para 5.`), hands(k));
    }
    // nível 3: probleminhas
    const m = ri(r, 0, 4);
    if (m === 0) {
      const c = ri(r, Math.max(lo, 2), hi);
      const a = ri(r, 1, c - 1);
      const p = `Tinha ${qt(a, t)}. Chegaram mais ${c - a}. ${quant(t)} agora?`;
      return N(p, c, S(H(`Junte tudo e conte: ${a} e mais ${c - a}. Comece no ${a} e continue: ${Array.from({ length: c - a }, (_, i) => a + i + 1).join(", ")}.`, rows(c, t.e, 1.5)), `Agora são ${qt(c, t)}.`),
        pair(rows(a, t.e, 1.5), `<span style="font-size:1.6rem">➕</span>${rows(c - a, t.e, 1.5)}`), stripPrompt(p));
    }
    if (m === 1) {
      const full = lo >= 6 ? 10 : 5;
      const k = ri(r, lo >= 6 ? 3 : 0, full - 1);
      return N(`Quanto falta para chegar a ${full}?`, full - k, S(
        `O quadro tem ${full} casinhas. ${k} estão cheias.`, `Conte as casinhas vazias: faltam ${full - k}. ${k} e ${full - k} formam ${full}.`), frame(k, t.e, full));
    }
    if (m === 2) {
      const a = ri(r, Math.max(lo - 1, 0), hi - 1);
      const p = `Sou maior que ${a} e menor que ${a + 2}. Quem sou eu?`;
      return N(p, a + 1, S(`Na fila dos números: ${a}, ?, ${a + 2}. Entre eles só cabe um número.`, `É o ${a + 1}.`), line([String(a), null, String(a + 2)]));
    }
    if (m === 3) {
      const t2 = pickOf(r, THINGS.filter((x) => x !== t));
      const a = ri(r, Math.max(lo, 2), hi);
      const b = ri(r, Math.max(1, a - 4), a - 1);
      const p = `${quant(t)} ${t.pl} a mais que ${t2.pl}?`;
      return N(p, a - b, S(
        `Faça pares: cada ${t.sg} com ${t2.f ? "uma" : "um"} ${t2.sg}.`, `Sobram ${a - b} sem par. Esses são os que estão a mais: ${a} e ${b}, a diferença é ${a - b}.`),
        box(`<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start;font-size:1.7rem"><div>${`<span>${t.e}</span>`.repeat(a)}</div><div>${`<span>${t2.e}</span>`.repeat(b)}</div></div>`), stripPrompt(p));
    }
    const n = ri(r, lo, hi);
    const info = NUM_INFO[n];
    const wrong = NUM_INFO.filter((_, k) => k !== n && k >= lo - 1 && k <= hi + 1).map((x) => x.ja[0][0]);
    return { ...T(`Como se diz ${n} em japonês?`, info.ja[0][0], wrong, S(`${n} em japonês é "${info.ja[0][1]}"${info.ja[1] ? ` (ou "${info.ja[1][1]}")` : ""}.`, "Toque nos números da aula para ouvir de novo.")), speakAnswerLang: "ja-JP" };
  };
}

const SPELL: Record<number, string[]> = {
  10: ["des", "dês", "déz"], 11: ["onse", "onzi", "honze"], 12: ["dozi", "dôze", "dooze"], 13: ["trese", "trezi", "tréze"],
  14: ["catorse", "catoze", "cartorze"], 15: ["quinse", "kinze", "quinzi"], 16: ["dezeseis", "desesseis", "dezesseiz"],
  17: ["dezesete", "desessete", "dezecete"], 18: ["desoito", "dizoito", "dezoitu"], 19: ["desenove", "dizenove", "dezenovi"],
  20: ["vimte", "vinti", "vintê"],
};
const SPELL_HINT: Record<number, string> = {
  14: "Catorze começa com ca e termina com ze. Também se escreve quatorze.",
  16: "Pense em dez e seis: deze + sseis. Dezesseis tem dois esses juntos.",
  17: "Pense em dez e sete: deze + ssete. Dezessete tem dois esses juntos.",
  18: "Pense em dez e oito: dez + oito = dezoito, com z.",
  19: "Pense em dez e nove: deze + nove = dezenove, com z.",
};
const MARKS = ["🔴", "🔵", "🟢", "🟡", "⭐", "🍎", "🐟", "⚽"];

function contarGen(r: Rnd, tier = 1): GenCore {
  const t = pickOf(r, THINGS);
  if (tier === 1) {
    const n = ri(r, 1, 10);
    return countQ(n, t, scatter(r, Array(n).fill(t.e)));
  }
  if (tier === 2) {
    if (r() < 0.5) {
      const n = ri(r, 1, 10);
      const p = `${quant(t)} ${t.pl} há no quadro de 10?`;
      return N(p, n, S(
        n > 5 ? `A fileira de cima está cheia: é 5. Continue na de baixo: ${Array.from({ length: n - 5 }, (_, i) => 6 + i).join(", ")}.` : n === 5 ? "A fileira de cima está cheia: é 5. A de baixo está vazia." : `Conte: ${Array.from({ length: n }, (_, i) => i + 1).join(", ")}.`,
        `O total é ${n}. O quadro de 10 ajuda: fileira cheia = 5, quadro cheio = 10.`), frame(n, t.e), stripPrompt(p));
    }
    const t2 = pickOf(r, THINGS.filter((x) => x !== t));
    const n = ri(r, 1, 9);
    const k = ri(r, 2, 6);
    const p = `${quant(t)} ${t.pl}? Conte só ${t.f ? "as" : "os"} ${t.e}!`;
    return countQ(n, t, scatter(r, shuffleR(r, [...Array(n).fill(t.e), ...Array(k).fill(t2.e)])), p);
  }
  const m = ri(r, 0, 2);
  if (m === 0) {
    const n = ri(r, 11, 20);
    const mk = pickOf(r, MARKS);
    return N("Quantos há nos quadros de 10?", n, S(
      "Um quadro cheio é 10. Não precisa contar de novo!", `Comece no 10 e continue no outro quadro: ${Array.from({ length: n - 10 }, (_, i) => 11 + i).join(", ")}. São ${n}.`), frame(n, mk));
  }
  if (m === 1) {
    const t2 = pickOf(r, THINGS.filter((x) => x !== t));
    const a = ri(r, 2, 8);
    const b = ri(r, 2, 8);
    const p = "Quantas figuras há ao todo?";
    return N(p, a + b, S(`Conte tudo, sem separar: ${t.pl} e ${t2.pl} juntos.`, `${a} ${t.pl} e ${b} ${t2.pl}: ${a} + ${b} = ${a + b} ao todo.`),
      scatter(r, shuffleR(r, [...Array(a).fill(t.e), ...Array(b).fill(t2.e)])));
  }
  const n = ri(r, 3, 9);
  const p = `Conte ${t.f ? "as" : "os"} ${t.pl}. Quantos faltam para 10?`;
  return N(p, 10 - n, S(`Há ${qt(n, t)}.`, `Do ${n} até o 10: ${Array.from({ length: 10 - n }, (_, i) => n + 1 + i).join(", ")}. Faltam ${10 - n}.`, H(`No quadro de 10, as casinhas vazias mostram o que falta.`, frame(n, t.e))),
    scatter(r, Array(n).fill(t.e)), stripPrompt(p));
}

function antesDepoisGen(r: Rnd, tier = 1): GenCore {
  if (tier === 1) {
    if (r() < 0.5) {
      const n = ri(r, 0, 19);
      return N(`Qual número vem depois do ${n}?`, n + 1, S(`Depois é o próximo, contando para a frente: ${n}, ${n + 1}.`, `O número que vem depois é sempre 1 a mais: ${n + 1}.`), seqBoxes([String(n), null]));
    }
    const n = ri(r, 1, 20);
    return N(`Qual número vem antes do ${n}?`, n - 1, S(`Antes é o número que vem logo atrás: ${n - 1}, ${n}.`, `O número que vem antes é sempre 1 a menos: ${n - 1}.`), seqBoxes([null, String(n)]));
  }
  if (tier === 2) {
    if (r() < 0.5) {
      const a = ri(r, 0, 18);
      return N(`Qual número está entre ${a} e ${a + 2}?`, a + 1, S(`Conte: ${a}, ${a + 1}, ${a + 2}.`, `Quem fica no meio é o ${a + 1}.`), seqBoxes([String(a), null, String(a + 2)]));
    }
    const s = ri(r, 0, 16);
    const g = ri(r, 1, 3);
    const vals = [s, s + 1, s + 2, s + 3, s + 4];
    return N("Qual número falta na reta?", s + g, S(`Na reta, cada risquinho é 1 a mais: ${vals.join(", ")}.`, `O número que falta é o ${s + g}.`), line(vals.map((v, i) => (i === g ? null : String(v)))));
  }
  const m = ri(r, 0, 2);
  if (m === 0) {
    const s = ri(r, 4, 20);
    return N("Contando para trás, qual vem agora?", s - 3, S(`Para trás, cada número é 1 a menos: ${s}, ${s - 1}, ${s - 2}, ${s - 3}.`, `Depois do ${s - 2} vem o ${s - 3}.`), seqBoxes([String(s), String(s - 1), String(s - 2), null]));
  }
  if (m === 1) {
    const a = ri(r, 0, 18);
    return N(`Qual número vem 2 depois do ${a}?`, a + 2, S(`Dê dois pulinhos para a frente: ${a} → ${a + 1} → ${a + 2}.`, `2 depois do ${a} é ${a + 2}.`), line([String(a), String(a + 1), null]));
  }
  const a = ri(r, 2, 20);
  return N(`Qual número vem 2 antes do ${a}?`, a - 2, S(`Dê dois pulinhos para trás: ${a} → ${a - 1} → ${a - 2}.`, `2 antes do ${a} é ${a - 2}.`), line([null, String(a - 1), String(a)]));
}

function onzeVinteGen(r: Rnd, tier = 1): GenCore {
  if (tier === 1) {
    const m = ri(r, 0, 2);
    const n = ri(r, 11, 20);
    if (m === 0) {
      const mk = pickOf(r, MARKS);
      return N("Que número os quadros mostram?", n, S("Um quadro de 10 cheio é uma dezena: 10.", `Continue no outro quadro: ${Array.from({ length: n - 10 }, (_, i) => 11 + i).join(", ")}. É o ${n}, ${UNI[n] ?? "vinte"}.`), frame(n, mk));
    }
    if (m === 1) {
      return N(`Qual é o número <b>${ext(n)}</b>?`, n, S(H(`${ext(n)} é 10 e mais ${n - 10}: 1 dezena e ${n - 10} unidade${n - 10 === 1 ? "" : "s"}.`, blocks(0, n === 20 ? 2 : 1, n === 20 ? 0 : n - 10)), `Escreve-se ${n}.`));
    }
    const wrong = [n - 1, n + 1].filter((k) => k >= 10 && k <= 20).map(ext);
    if (n < 20) wrong.push(UNI[n - 10], ext(10 * (n - 10)));
    else wrong.push("dois", "doze");
    return T("Como se chama este número?", ext(n), wrong, S(
      n === 20 ? "20 são 2 dezenas: vinte." : `${n} é 1 dezena e ${n - 10} unidade${n - 10 === 1 ? "" : "s"}.`,
      `Ele se chama ${ext(n)}.${n >= 16 && n <= 19 ? ` Pense em "dez e ${UNI[n - 10]}": ${ext(n)}.` : ""}`), big(String(n), 5));
  }
  if (tier === 2) {
    const m = ri(r, 0, 2);
    if (m === 0) {
      const n = ri(r, 10, 20);
      return N("Que número é este?", n, S(
        "A barra comprida vale 10: é uma dezena. Cada cubinho vale 1.",
        n === 20 ? "Duas barras: 10 e 10 = 20." : `1 barra e ${n - 10} cubinho${n - 10 === 1 ? "" : "s"}: 10 + ${n - 10} = ${n}.`), blocks(0, n === 20 ? 2 : 1, n === 20 ? 0 : n - 10));
    }
    if (m === 1) {
      const u = ri(r, 0, 9);
      return N(`1 dezena e ${u} unidade${u === 1 ? "" : "s"} formam qual número?`, 10 + u, S(
        `1 dezena = 10. Mais ${u}: 10 + ${u} = ${10 + u}.`, H(`No quadro: o 1 fica na casa das dezenas e o ${u} na das unidades.`, placeTable(["D", "U"], ["1", String(u)]))));
    }
    const n = ri(r, 11, 19);
    return N(`Quantas unidades há no ${n} além da dezena?`, n - 10, S(
      `${n} = 10 + ${n - 10}.`, H(`O algarismo da direita mostra as unidades: ${n - 10}.`, placeTable(["D", "U"], ["1", String(n - 10)], 1))));
  }
  const m = ri(r, 0, 2);
  if (m === 0) {
    const n = ri(r, 10, 20);
    return T(`Como se escreve o número ${n}?`, ext(n), SPELL[n], S(`O certo é ${ext(n)}.`,
      SPELL_HINT[n] ?? "Leia devagar, sílaba por sílaba, e veja cada letra."), big(String(n), 4));
  }
  if (m === 1) {
    const u = ri(r, 1, 9);
    const p = `Uma caixa tem 10 lápis. Há mais ${u} soltos. Quantos lápis ao todo?`;
    return N(p, 10 + u, S(`A caixa tem 10. Continue contando os soltos: ${Array.from({ length: u }, (_, i) => 11 + i).join(", ")}.`, `São ${10 + u} lápis: 1 dezena e ${u} unidades.`),
      box(`<span style="display:inline-block;border:3px solid #8d5524;border-radius:8px;padding:4px 8px;background:#fff3e0;font-weight:900">📦 10 ✏️</span><span style="font-size:1.6rem">${"✏️".repeat(u)}</span>`));
  }
  const n = ri(r, 11, 19);
  const u = n - 10;
  const wrong = [String(u * 10 + 1), String(u), String(n - 1), String(n + 1)].filter((x) => x !== String(n));
  return T(`Qual destes é o ${ext(n)}?`, String(n), wrong, S(`${ext(n)} é 1 dezena e ${u} unidade${u === 1 ? "" : "s"}.`, `Primeiro o 1 (a dezena), depois o ${u}: ${n}.`));
}

/** "qual é o maior/menor" entre números distintos (texto formatado) */
function extremeQ(r: Rnd, nums: number[], maior: boolean, why: string): GenCore {
  const ans = maior ? Math.max(...nums) : Math.min(...nums);
  const sorted = [...nums].sort((a, b) => a - b).map(fmt);
  return T(`Qual é o ${maior ? "maior" : "menor"} número?`, fmt(ans), nums.filter((x) => x !== ans).map(fmt), S(
    why, `Em ordem: ${sorted.join(" < ")}. O ${maior ? "maior" : "menor"} é ${fmt(ans)}.`), box(shuffleR(r, nums).map((x) => `<span style="font-size:1.8rem;font-weight:900;padding:4px 12px;border:2px solid #9db8d3;border-radius:10px;background:#fff">${fmt(x)}</span>`).join("")));
}
/** sinal >, < ou = entre a e b */
function signQ(a: number, b: number, fa = fmt(a), fb = fmt(b)): GenCore {
  const s = a > b ? ">" : a < b ? "<" : "=";
  const word = a > b ? "maior que" : a < b ? "menor que" : "igual a";
  return T("Qual sinal vai no quadradinho?", s, [">", "<", "=", "+"].filter((x) => x !== s), S(
    `${fa} é ${word} ${fb}.`,
    s === "=" ? "Os dois são iguais, então usamos o sinal de igual: =." : `A boca do jacaré 🐊 fica aberta para o maior: ${fa} ${s} ${fb}.`), big(`${fa} ☐ ${fb}`, 3), `Qual sinal vai no quadradinho? Entre ${fa} e ${fb}.`);
}
/** frase verdadeira entre quatro comparações */
function trueQ(a: number, b: number, fa = fmt(a), fb = fmt(b)): GenCore {
  const [hi, lo] = a > b ? [fa, fb] : [fb, fa];
  const truths = [`${hi} > ${lo}`, `${lo} < ${hi}`];
  const ans = truths[(a + b) % 2];
  return T("Qual frase é verdadeira?", ans, [`${hi} < ${lo}`, `${lo} > ${hi}`, `${hi} = ${lo}`], S(
    `${hi} é maior que ${lo}.`, `O sinal > se lê "maior que" e < se lê "menor que". A abertura fica do lado do maior: ${ans}.`));
}
/** ordenar quatro números */
function orderQ(r: Rnd, nums: number[], asc: boolean): GenCore {
  const sorted = [...nums].sort((a, b) => (asc ? a - b : b - a));
  const ans = sorted.map(fmt).join(", ");
  const wrong = new Set<string>();
  let guard = 0;
  while (wrong.size < 3 && guard++ < 50) {
    const p = shuffleR(r, nums).map(fmt).join(", ");
    if (p !== ans) wrong.add(p);
  }
  // troca de vizinhos: erro comum, garante distratores
  for (let i = 0; wrong.size < 3 && i < 3; i++) { const c = [...sorted]; [c[i], c[i + 1]] = [c[i + 1], c[i]]; wrong.add(c.map(fmt).join(", ")); }
  return T(`Qual está em ordem do ${asc ? "menor para o maior" : "maior para o menor"}?`, ans, [...wrong], S(
    `Ache primeiro o ${asc ? "menor" : "maior"}: ${fmt(sorted[0])}. Depois o próximo, e assim por diante.`, `A ordem certa é: ${ans}.`), box(nums.map((x) => `<b style="font-size:1.6rem;padding:2px 10px">${fmt(x)}</b>`).join("")));
}

function compararGen(r: Rnd, tier = 1): GenCore {
  if (tier === 1) {
    const m = ri(r, 0, 2);
    if (m < 2) return extremeQ(r, distinct(r, 4, 0, 10), m === 0, "Na fila dos números, quem vem mais para a frente (mais à direita) é maior.");
    const t = pickOf(r, THINGS);
    const counts = distinct(r, 4, 1, 9);
    const k = counts.indexOf(Math.max(...counts));
    return T(`Qual caixa tem mais ${t.pl}?`, "ABCD"[k], ["A", "B", "C", "D"], S(
      `Conte cada caixa: ${counts.map((c, i) => `${"ABCD"[i]} tem ${c}`).join(", ")}.`, `O maior número é ${counts[k]}, então a caixa ${"ABCD"[k]} tem mais.`),
      labeled(counts.map((c) => `<span>${t.e}</span>`.repeat(c))), `Qual caixa tem mais ${t.pl}?`);
  }
  if (tier === 2) {
    if (r() < 0.6) {
      const a = ri(r, 0, 20);
      const b = r() < 0.2 ? a : ri(r, 0, 20);
      return signQ(a, b);
    }
    return extremeQ(r, distinct(r, 4, 0, 20), r() < 0.5, "Número com dezena (de 10 a 20) é maior que número sem dezena. Se os dois têm dezena, compare as unidades.");
  }
  const m = ri(r, 0, 1);
  if (m === 0) { const [a, b] = distinct(r, 2, 0, 20); return trueQ(a, b); }
  return orderQ(r, distinct(r, 4, 0, 20), r() < 0.6);
}

function dezenasGen(r: Rnd, tier = 1): GenCore {
  const tensWrong = (k: number): string[] => [k - 1, k + 1].filter((x) => x >= 1 && x <= 10).map((x) => ext(10 * x)).concat(k <= 9 ? [UNI[k], UNI[10 + k]] : ["mil", "dez"]);
  if (tier === 1) {
    const m = ri(r, 0, 2);
    const k = ri(r, 1, 10);
    if (m === 0) return N("Cada barra tem 10 cubinhos. Quantos ao todo?", 10 * k, S(
      `Conte as barras de 10 em 10: ${Array.from({ length: k }, (_, i) => 10 * (i + 1)).join(", ")}.`, `${k} barra${k > 1 ? "s" : ""} = ${k} dezena${k > 1 ? "s" : ""} = ${10 * k}.`), blocks(0, k, 0));
    if (m === 1) return N(`Qual é o número <b>${ext(10 * k)}</b>?`, 10 * k, S(
      `${ext(10 * k)} são ${k} dezena${k > 1 ? "s" : ""}: ${k} × 10.`, `Escreve-se ${10 * k}: o ${k === 10 ? "10" : k} e um zero no fim.`));
    return T("Como se chama este número?", ext(10 * k), tensWrong(k), S(
      `${10 * k} são ${k} dezena${k > 1 ? "s" : ""}.`, `Ele se chama ${ext(10 * k)}.${k >= 3 && k <= 9 ? ` Truque: ${ext(10 * k)} lembra ${UNI[k]}.` : ""}`), big(String(10 * k), 5));
  }
  if (tier === 2) {
    const m = ri(r, 0, 3);
    if (m === 0) {
      const s = ri(r, 0, 6);
      const g = ri(r, 0, 3);
      const vals = [s, s + 1, s + 2, s + 3].map((x) => 10 * x);
      return N("Contando de 10 em 10, qual falta?", vals[g], S(`De 10 em 10, a dezena aumenta 1: ${vals.join(", ")}.`, `O que falta é ${vals[g]}.`), seqBoxes(vals.map((v, i) => (i === g ? null : String(v)))));
    }
    if (m === 1) { const k = ri(r, 1, 10); return N(`${k} dezena${k > 1 ? "s" : ""} formam qual número?`, 10 * k, S(`Cada dezena vale 10. Conte: ${Array.from({ length: k }, (_, i) => 10 * (i + 1)).join(", ")}.`, `${k} dezenas = ${10 * k}.`)); }
    if (m === 2) { const k = ri(r, 1, 10); return N(`Quantas dezenas há no ${10 * k}?`, k, S(`${10 * k} = ${Array(k).fill("10").join(" + ")}.`, `São ${k} dezena${k > 1 ? "s" : ""}.`), blocks(0, k, 0)); }
    const k = ri(r, 1, 9);
    return N(`Contando de 10 em 10, o que vem depois do ${10 * k}?`, 10 * k + 10, S(`Depois de ${k} dezena${k > 1 ? "s" : ""} vem ${k + 1} dezenas.`, `${10 * k} + 10 = ${10 * k + 10}.`), seqBoxes([String(10 * k), null]));
  }
  const m = ri(r, 0, 2);
  if (m === 0) {
    const k = ri(r, 1, 10);
    const note = `<span style="display:inline-block;padding:6px 10px;background:#d8f3dc;border:2px solid #2d6a4f;border-radius:6px;font-weight:900;color:#1b4332">R$ 10</span>`;
    return N(`${k} nota${k > 1 ? "s" : ""} de 10 reais. Quantos reais ao todo?`, 10 * k, S(`Conte as notas de 10 em 10: ${Array.from({ length: k }, (_, i) => 10 * (i + 1)).join(", ")}.`, `São ${10 * k} reais.`), box(note.repeat(k)));
  }
  if (m === 1) {
    const s = ri(r, 4, 10);
    const vals = [s, s - 1, s - 2, s - 3].map((x) => 10 * x);
    return N("De 10 em 10 para trás: qual vem agora?", vals[3], S(`Para trás, a dezena diminui 1: ${vals.join(", ")}.`, `Depois do ${vals[2]} vem o ${vals[3]}.`), seqBoxes([String(vals[0]), String(vals[1]), String(vals[2]), null]));
  }
  const a = ri(r, 1, 9);
  return N(`Quantas dezenas faltam do ${10 * a} até o 100?`, 10 - a, S(`100 são 10 dezenas. ${10 * a} são ${a} dezena${a > 1 ? "s" : ""}.`, `Faltam 10 − ${a} = ${10 - a} dezenas: ${Array.from({ length: 10 - a }, (_, i) => 10 * (a + i + 1)).join(", ")}.`), seqBoxes([String(10 * a), "…", "100"]));
}

function ate100Gen(r: Rnd, tier = 1): GenCore {
  const d = ri(r, 2, 9);
  const u = ri(r, 0, 9);
  const n = 10 * d + u;
  const du = (x: number): string => `${Math.floor(x / 10)} dezena${Math.floor(x / 10) === 1 ? "" : "s"} e ${x % 10} unidade${x % 10 === 1 ? "" : "s"}`;
  if (tier === 1) {
    const m = ri(r, 0, 2);
    if (m === 0) {
      const dd = ri(r, 1, 9);
      return N("Que número as barras e os cubinhos mostram juntos?", 10 * dd + u, S(
        `Conte as barras de 10 em 10: ${Array.from({ length: dd }, (_, i) => 10 * (i + 1)).join(", ")}.`,
        u ? `Agora os cubinhos, continuando: ${Array.from({ length: u }, (_, i) => 10 * dd + i + 1).join(", ")}. Total: ${10 * dd + u}.` : `Não há cubinhos soltos. Total: ${10 * dd}.`), blocks(0, dd, u));
    }
    if (m === 1) return N(`Qual é o número <b>${ext(n)}</b>?`, n, S(
      `${ext(n)}: ${ext(10 * d)} = ${10 * d}${u ? ` e ${UNI[u]} = ${u}` : ""}.`, H(`Escreva a dezena e depois a unidade: ${n}.`, placeTable(["D", "U"], [String(d), String(u)]))));
    const wrong = [n + 1, n - 1, n + 10, n - 10, u && u !== d ? 10 * u + d : -1].filter((x) => x >= 10 && x <= 100 && x !== n).map(ext);
    return T("Como se lê este número?", ext(n), wrong, S(
      H(`${n} tem ${du(n)}.`, placeTable(["D", "U"], [String(d), String(u)])), `Leia a dezena (${ext(10 * d)})${u ? ` e depois a unidade (${UNI[u]})` : ""}: ${ext(n)}.`), big(String(n), 5));
  }
  if (tier === 2) {
    const m = ri(r, 0, 4);
    if (m === 0) return N(`Quantas dezenas tem o ${n}?`, d, S(H(`O algarismo da esquerda mostra as dezenas: ${d}.`, placeTable(["D", "U"], [String(d), String(u)], 0)), `${n} = ${10 * d} + ${u}, e ${10 * d} são ${d} dezenas.`));
    if (m === 1) return N(`Quantas unidades soltas tem o ${n}?`, u, S(H(`O algarismo da direita mostra as unidades: ${u}.`, placeTable(["D", "U"], [String(d), String(u)], 1)), `${n} = ${10 * d} + ${u}.`));
    if (m === 2) return N(`${n} = ${10 * d} + ?`, u, S(`${n} tem ${du(n)}.`, `${10 * d} + ${u} = ${n}. Falta o ${u}.`), blocks(0, d, u));
    if (m === 3) return N(`${du(n)} formam qual número?`, n, S(`${d} dezenas = ${10 * d}. Mais ${u}: ${10 * d} + ${u} = ${n}.`, H("No quadro de ordens:", placeTable(["D", "U"], [String(d), String(u)]))));
    const k = ri(r, 1, 9);
    if (r() < 0.5) return N(`Qual número vem depois do ${10 * k + 9}?`, 10 * k + 10, S(`Depois do 9 nas unidades, a dezena muda: ${10 * k + 9} + 1 = ${10 * k + 10}.`, `${k} dezenas e 9 unidades + 1 unidade = ${k + 1} dezenas.`), seqBoxes([String(10 * k + 9), null]));
    return N(`Qual número vem antes do ${10 * k + 10}?`, 10 * k + 9, S(`Antes de uma dezena exata, as unidades vão para 9: ${10 * k + 9}, ${10 * k + 10}.`, `${10 * k + 10} − 1 = ${10 * k + 9}.`), seqBoxes([null, String(10 * k + 10)]));
  }
  const m = ri(r, 0, 3);
  if (m === 0) {
    const a = ri(r, 1, 9);
    let b = ri(r, 1, 9);
    if (b === a) b = a === 9 ? 1 : a + 1;
    const base = [...new Set([10 * a + b, 10 * b + a, 10 * a + ((b + 3) % 10), 10 * b + ((a + 5) % 10)])];
    const nums = [...base, ...distinct(r, 4, 10, 99, base)].slice(0, 4);
    return extremeQ(r, nums, r() < 0.5, "Compare primeiro as dezenas (o algarismo da esquerda). Se forem iguais, compare as unidades.");
  }
  if (m === 1) {
    const p = `Estou entre ${10 * d} e ${10 * d + 10} e termino em ${u || 5}. Quem sou?`;
    const uu = u || 5;
    return N(p, 10 * d + uu, S(`Entre ${10 * d} e ${10 * d + 10}, todos têm ${d} dezenas.`, `Termino em ${uu}: ${10 * d + uu}.`));
  }
  if (m === 2) {
    const a = ri(r, 1, 9) + 10 * ri(r, 0, 5);
    const vals = [a, a + 10, a + 20, a + 30];
    return N("De 10 em 10: qual vem agora?", a + 30, S(`De 10 em 10, só a dezena muda; a unidade fica igual (${a % 10}).`, `${vals.join(", ")}.`), seqBoxes([String(a), String(a + 10), String(a + 20), null]));
  }
  const dd = ri(r, 2, 7);
  const uu = ri(r, 10, 19);
  return N(`${dd} dezenas e ${uu} unidades formam qual número?`, 10 * dd + uu, S(`${uu} unidades = 1 dezena e ${uu - 10} unidades. Troque 10 cubinhos por 1 barra!`, `Então são ${dd + 1} dezenas e ${uu - 10} unidades: ${10 * dd + uu}.`), blocks(0, dd, 0) + box(CUBE.repeat(uu)));
}

/** grupos de 2 em caixinhas, para contar de 2 em 2 */
const pairs = (k: number, e: string): string => box(Array.from({ length: k }, () => `<span style="border:2px solid #9db8d3;border-radius:10px;padding:2px 6px;background:#fff;font-size:1.6rem">${e}${e}</span>`).join(""));
/** par/ímpar: um número de um tipo entre três do outro */
function parityQ(r: Rnd, wantEven: boolean, max: number): GenCore {
  const ans = 2 * ri(r, wantEven ? 1 : 0, Math.floor((max - 1) / 2)) + (wantEven ? 0 : 1);
  const others = new Set<number>();
  while (others.size < 3) { const x = 2 * ri(r, 0, Math.floor((max - 1) / 2)) + (wantEven ? 1 : 0); if (x !== ans && x <= max) others.add(x); }
  const word = wantEven ? "par" : "ímpar";
  return T(`Qual destes números é ${word}?`, fmt(ans), [...others].map(fmt), S(
    "Par termina em 0, 2, 4, 6 ou 8. Ímpar termina em 1, 3, 5, 7 ou 9.",
    H(`${fmt(ans)} termina em ${ans % 10}, então é ${word}.${ans <= 20 ? " Veja as duplas:" : ""}`, ans <= 20 ? box(`<span style="font-size:1.4rem">${"🟣🟣 ".repeat(Math.floor(ans / 2))}${ans % 2 ? "🟠" : ""}</span>`) : "")));
}

function pulosGen(r: Rnd, tier = 1): GenCore {
  const t = pickOf(r, THINGS);
  if (tier === 1) {
    if (r() < 0.55) {
      const k = ri(r, 1, 10);
      const p = `Conte de 2 em 2. ${quant(t)} ${t.pl}?`;
      return N(p, 2 * k, S(`Cada caixinha tem 2. Conte pulando: ${Array.from({ length: k }, (_, i) => 2 * (i + 1)).join(", ")}.`, `São ${2 * k} ${t.pl}.`), pairs(k, t.e), stripPrompt(p));
    }
    const k = ri(r, 1, 6);
    return N("Conte de 5 em 5. Quantos dedos?", 5 * k, S(`Cada mão tem 5 dedos. Conte pulando: ${Array.from({ length: k }, (_, i) => 5 * (i + 1)).join(", ")}.`, `São ${5 * k} dedos.`), box(hand(5).repeat(k)));
  }
  if (tier === 2) {
    const m = ri(r, 0, 3);
    if (m <= 1) {
      const step = m === 0 ? 2 : 5;
      const s = step * ri(r, 0, m === 0 ? 5 : 4) + (m === 0 && r() < 0.4 ? 1 : 0);
      const g = ri(r, 1, 4);
      const vals = Array.from({ length: 5 }, (_, i) => s + step * i);
      return N(`De ${step} em ${step}: qual número falta?`, vals[g], S(`Cada número é ${step} a mais que o anterior: ${vals.join(", ")}.`, `${vals[g - 1]} + ${step} = ${vals[g]}.`), seqBoxes(vals.map((v, i) => (i === g ? null : String(v)))));
    }
    return parityQ(r, m === 2, 20);
  }
  const m = ri(r, 0, 2);
  if (m === 0) {
    const k = ri(r, 2, 9);
    const [what, each, e] = pickOf(r, [["olhos têm", 2, "👀"], ["rodas têm", 2, "🚲"], ["patas têm", 2, "🐔"], ["dedos têm", 5, "🖐️"], ["sapatos usam", 2, "👟"]] as [string, number, string][]);
    const who = e === "🚲" ? `${k} bicicletas` : e === "🐔" ? `${k} galinhas` : e === "🖐️" ? `${k} mãos` : `${k} crianças`;
    const p = `Quantos ${what} ${who}?`;
    return N(p, each * k, S(`Cada um tem ${each}. Conte de ${each} em ${each}: ${Array.from({ length: k }, (_, i) => each * (i + 1)).join(", ")}.`, `São ${each * k}.`), box(`<span style="font-size:1.8rem">${e.repeat(k)}</span>`), p);
  }
  if (m === 1) {
    const s = 2 * ri(r, 5, 10);
    const vals = [s, s - 2, s - 4, s - 6];
    return N("De 2 em 2 para trás: qual vem agora?", s - 6, S(`Para trás, cada número é 2 a menos: ${vals.join(", ")}.`, `${s - 4} − 2 = ${s - 6}.`), seqBoxes([String(s), String(s - 2), String(s - 4), null]));
  }
  const a = ri(r, 1, 9);
  const vals = [a, a + 10, a + 20, a + 30, a + 40];
  const g = ri(r, 2, 4);
  return N("De 10 em 10: qual número falta?", vals[g], S(`De 10 em 10, a dezena aumenta 1 e a unidade (${a}) não muda.`, `${vals.join(", ")}.`), seqBoxes(vals.map((v, i) => (i === g ? null : String(v)))));
}

function ordinaisGen(r: Rnd, tier = 1): GenCore {
  const queue = (animals: [string, string][], mark = -1): string =>
    box(`<span style="font-size:1.6rem">🏁</span>` + animals.map(([e], i) => `<span style="display:inline-flex;flex-direction:column;align-items:center;font-size:1.9rem;${i === mark ? "background:#fff3b0;border-radius:10px;" : ""}">${e}</span>`).join(""));
  const NOTE = "A fila começa na bandeira 🏁: quem está mais perto dela é o 1º (primeiro).";
  if (tier === 1 || (tier === 2 && r() < 0.35)) {
    const size = tier === 1 ? ri(r, 4, 7) : ri(r, 8, 10);
    const animals = shuffleR(r, ANIMALS).slice(0, size);
    const p = ri(r, 1, size);
    if (r() < 0.5) {
      return T(`Quem é o ${p}º da fila?`, `${animals[p - 1][0]} ${animals[p - 1][1]}`, animals.filter((_, i) => i !== p - 1).map(([e, n]) => `${e} ${n}`), S(
        NOTE, `Conte a partir da bandeira: ${animals.slice(0, p).map(([, n], i) => `${i + 1}º ${n}`).join(", ")}.`), queue(animals), `Quem é o ${ORD[p]} da fila?`);
    }
    const wrong = shuffleR(r, Array.from({ length: size }, (_, i) => i + 1).filter((x) => x !== p)).map((x) => `${x}º`);
    return T(`Em que posição está ${animals[p - 1][1] === "galinha" || animals[p - 1][1] === "raposa" ? "a" : "o"} ${animals[p - 1][0]}?`, `${p}º`, wrong, S(
      NOTE, `Conte a partir da bandeira até chegar nele: ${Array.from({ length: p }, (_, i) => `${i + 1}º`).join(", ")}. Está em ${p}º lugar, ${ORD[p]}.`), queue(animals), `Em que posição está ${animals[p - 1][1] === "galinha" || animals[p - 1][1] === "raposa" ? "a" : "o"} ${animals[p - 1][1]}?`);
  }
  if (tier === 2) {
    const k = ri(r, 1, 10);
    if (r() < 0.5) {
      return T(`Como se lê ${k}º?`, ORD[k], [ORD[k - 1], ORD[k + 1], UNI[k], ORD[k === 10 ? 8 : k + 2]].filter((x) => x), S(
        `${k}º é o número ${k} com uma bolinha: mostra a posição.`, `Lê-se ${ORD[k]}.`), big(`${k}º`, 4), `Como se lê este número?`);
    }
    return T(`Como se escreve "${ORD[k]}" com algarismos?`, `${k}º`, [k > 1 ? `${k - 1}º` : "11º", k < 10 ? `${k + 1}º` : "9º", String(k), `${k === 10 ? 1 : k + 2}º`].filter((x, i, a) => a.indexOf(x) === i), S(
      `${ORD[k]} é a posição número ${k}.`, `Escreve-se ${k}º: o número com a bolinha pequena em cima.`), undefined, `Como se escreve ${ORD[k]} com algarismos?`);
  }
  const size = ri(r, 5, 10);
  const p = ri(r, 1, size);
  const name = pickOf(r, ["Léo", "Davi", "Kenta", "Pedro", "Haruto", "Gabriel"]);
  const kids = Array.from({ length: size }, (_, i) => (i === p - 1 ? "🧒" : "🙂"));
  const m = ri(r, 0, 2);
  const vis = box(`<span style="font-size:1.6rem">🏁</span>` + kids.map((e, i) => `<span style="font-size:1.8rem;${i === p - 1 ? "background:#fff3b0;border-radius:10px" : ""}">${e}</span>`).join(""));
  if (m === 0) return N(`Na fila há ${size} crianças. ${name} é o ${p}º. Quantas estão atrás dele?`, size - p, S(`${name} é o ${p}º: ${p} crianças vão da bandeira até ele, contando ele.`, `Atrás dele: ${size} − ${p} = ${size - p}.`), vis);
  if (m === 1) return N(`${name} é o ${p}º da fila. Quantas crianças estão na frente dele?`, p - 1, S(`Na frente dele estão os que vêm antes: do 1º ao ${p - 1}º.`, `${p} − 1 = ${p - 1} crianças.`), vis);
  const back = size - p + 1;
  const wrong = shuffleR(r, Array.from({ length: size }, (_, i) => i + 1).filter((x) => x !== p)).map((x) => `${x}º`);
  return T(`Há ${size} na fila. ${name} é o ${back}º contando de trás. E da frente?`, `${p}º`, wrong, S(
    `Da frente até ele há ${size} − ${back} + 1 = ${p} lugares.`, `Confira na fila: contando da bandeira, ${name} é o ${p}º.`), vis);
}

const tensLine = (from: number, to: number, step: number): string => line(Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => fmt(from + step * i)));

const G1: TopicDef[] = [
  {
    id: "m1_num_0a5",
    name: "Números de 0 a 5",
    gen: rangeGen(0, 5),
    lesson: {
      goal: "Reconhecer, falar e escrever os números de 0 a 5 e mostrar cada quantidade.",
      cards: [
        card("Para que servem os números?", "Os números dizem <b>quantos</b> existem. Cada número tem um <b>desenho</b> (o algarismo), um <b>nome</b> e uma <b>quantidade</b>. Vamos conhecer um por um, do 0 ao 5!",
          `<div style="${WRAP}">${glyph("3", 4)}<span style="font-size:1.6rem">=</span><b style="font-size:1.6rem">três</b><span style="font-size:1.6rem">=</span>${rows(3, "🐱", 1.7)}</div>`, [ex("3", "três", "três")]),
        ...[0, 1, 2, 3, 4, 5].map(numberCard),
        card("Vamos fazer juntos!", "Quantos sapos? Toque em cada sapo e fale: 1, 2, 3, 4. O último número que você falou é o total: <b>4 sapos</b>. Resumo: 0 é nenhum, 5 é a mão inteira. Em fila: 0, 1, 2, 3, 4, 5.",
          numbered(4, "🐸"), [0, 1, 2, 3, 4, 5].map((n) => ex(String(n), UNI[n], UNI[n]))),
      ],
      tip: "Conte coisas da casa: degraus, colheres, brinquedos. Peça para a criança mostrar o número nos dedos e falar o nome em português e em japonês.",
    },
  },
  {
    id: "m1_num_6a10",
    name: "Números de 6 a 10",
    gen: rangeGen(6, 10),
    lesson: {
      goal: "Reconhecer, falar e escrever os números de 6 a 10, vendo cada um como 5 e mais um pouco.",
      cards: [
        card("Uma mão inteira e mais um pouco", "Depois do 5, usamos as duas mãos. Uma mão inteira é 5. O 6 é 5 e mais 1. O 7 é 5 e mais 2. Assim fica fácil contar!", hands(7), [ex("5 e 1 = 6", "seis", "cinco e um, seis"), ex("5 e 2 = 7", "sete", "cinco e dois, sete")]),
        ...[6, 7, 8, 9, 10].map(numberCard),
        card("Vamos fazer juntos!", "No quadro de 10, a fileira de cima cheia é 5. Depois conte a de baixo: 6, 7, 8. São <b>8</b>. Resumo: 6, 7, 8, 9, 10. O 10 enche o quadro inteiro.", frame(8, "🔵"), [6, 7, 8, 9, 10].map((n) => ex(String(n), UNI[n], UNI[n]))),
      ],
      tip: "Mostre um número com os dedos e peça para a criança dizer quanto é. Depois troque: ela mostra e você adivinha. Use também o quadro de 10 com tampinhas.",
    },
  },
  {
    id: "m1_num_contar",
    name: "Contar objetos até 10",
    gen: contarGen,
    lesson: {
      goal: "Contar objetos um por um, sem pular nem repetir, e saber que o último número falado é o total.",
      cards: [
        card("Um número para cada coisa", "Para contar, toque em cada objeto e fale <b>um</b> número para ele: 1, 2, 3… Não pule nenhum e não conte o mesmo duas vezes.", numbered(5, "🍎"), [ex("1, 2, 3, 4, 5", "contando", "um, dois, três, quatro, cinco")]),
        card("O último número é o total", "Quando acabar, o último número que você falou diz quantos são. Contei 1, 2, 3, 4, 5, 6: são <b>6</b> cachorros.", numbered(6, "🐶"), [ex("6", "seis cachorros", "seis cachorros")]),
        card("Coisas espalhadas", "Se as coisas estão bagunçadas, conte em fileiras, da esquerda para a direita, como na leitura. Pode riscar ou cobrir com o dedo o que já contou.", rows(7, "⭐", 1.8)),
        card("O quadro de 10", "O quadro de 10 tem duas fileiras de 5. A fileira de cima cheia já é 5! Depois é só continuar: 6, 7.", frame(7, "🔴"), [ex("5 e 2 = 7", "sete", "cinco e mais dois: sete")]),
        card("Mudar de lugar não muda o total", "Se eu espalho as 6 bolas ou coloco em fila, continuam sendo 6. A quantidade só muda se alguém tirar ou colocar.", pair(rows(6, "⚽", 1.5), scatter(() => 0.42, Array(6).fill("⚽")))),
        card("Vamos fazer juntos!", "Quantas borboletas? Fileira de cima: 1, 2, 3, 4, 5. Fileira de baixo: 6, 7, 8. São <b>8 borboletas</b>. Resumo: toque, fale um número para cada uma, e o último é o total.", numbered(8, "🦋")),
      ],
      tip: "Na hora de guardar os brinquedos, conte em voz alta junto com a criança, tocando em cada um. Peça para ela dizer o total no final.",
    },
  },
  {
    id: "m1_num_antes_depois",
    name: "Antes, depois e entre (0 a 20)",
    gen: antesDepoisGen,
    lesson: {
      goal: "Dizer qual número vem antes, depois ou entre dois números, de 0 a 20.",
      cards: [
        card("A fila dos números", "Os números ficam em fila, sempre na mesma ordem. Cada um é 1 a mais que o anterior.", tensLine(0, 10, 1), [ex("0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10", "a fila", "zero, um, dois, três, quatro, cinco, seis, sete, oito, nove, dez")]),
        card("Depois", "<b>Depois</b> é o próximo: é 1 a mais. Depois do 6 vem o 7. Depois do 12 vem o 13.", seqBoxes(["6", "7"]), [ex("depois do 6 vem o 7"), ex("depois do 12 vem o 13")]),
        card("Antes", "<b>Antes</b> é o que vem logo atrás: é 1 a menos. Antes do 9 vem o 8. Antes do 15 vem o 14.", seqBoxes(["8", "9"]), [ex("antes do 9 vem o 8"), ex("antes do 15 vem o 14")]),
        card("Entre", "<b>Entre</b> é quem está no meio. Entre o 4 e o 6 está o 5. Entre o 17 e o 19 está o 18.", seqBoxes(["4", "5", "6"]), [ex("entre 4 e 6 está o 5"), ex("entre 17 e 19 está o 18")]),
        card("De 10 a 20", "Depois do 10 a fila continua: 11, 12, 13, 14, 15, 16, 17, 18, 19, 20.", tensLine(10, 20, 2), [ex("11, 12, 13, 14, 15", "", "onze, doze, treze, catorze, quinze"), ex("16, 17, 18, 19, 20", "", "dezesseis, dezessete, dezoito, dezenove, vinte")]),
        card("Vamos fazer juntos!", "Qual número falta? 13, 14, ?, 16. Depois do 14 vem o <b>15</b>, e antes do 16 também vem o 15. Resumo: depois = 1 a mais; antes = 1 a menos.", seqBoxes(["13", "14", null, "16"]), [ex("13, 14, 15, 16", "", "treze, catorze, quinze, dezesseis")]),
      ],
      tip: "Brinque de \"qual vem depois?\" no carro ou na fila do mercado. Contem para a frente e para trás, de 0 a 20, batendo palmas.",
    },
  },
  {
    id: "m1_num_11a20",
    name: "Números de 11 a 20",
    gen: onzeVinteGen,
    lesson: {
      goal: "Ler, escrever e formar os números de 11 a 20 como 1 dezena e algumas unidades.",
      cards: [
        card("Dez é uma dezena", "Quando juntamos 10 unidades, formamos <b>1 dezena</b>. Pense num quadro de 10 cheio ou numa barra com 10 cubinhos.", pair(frame(10, "🟢"), blocks(0, 1, 0)), [ex("10 unidades = 1 dezena", "", "dez unidades formam uma dezena")]),
        card("Onze a quinze", "Depois do 10: 10 e 1 = <b>onze</b>, 10 e 2 = <b>doze</b>, 10 e 3 = <b>treze</b>, 10 e 4 = <b>catorze</b> (também se escreve quatorze), 10 e 5 = <b>quinze</b>.", frame(13, "🔵"), [11, 12, 13, 14, 15].map((n) => ex(String(n), UNI[n], UNI[n]))),
        card("Dezesseis a dezenove", "Agora o nome conta a história: dez e seis = <b>dezesseis</b>, dez e sete = <b>dezessete</b>, dez e oito = <b>dezoito</b>, dez e nove = <b>dezenove</b>.", frame(17, "🔴"), [16, 17, 18, 19].map((n) => ex(String(n), UNI[n], UNI[n]))),
        card("Vinte", "Dois quadros de 10 cheios: 10 e 10 = <b>20</b>, vinte. São 2 dezenas.", frame(20, "⭐"), [ex("20", "vinte", "vinte")]),
        card("Dezena e unidades", "No número 14, o <b>1</b> é a dezena (o 10) e o <b>4</b> são as unidades soltas. 14 = 10 + 4.", pair(blocks(0, 1, 4), placeTable(["D", "U"], ["1", "4"])), [ex("14 = 10 + 4", "", "catorze é dez mais quatro")]),
        card("Em japonês é \"dez e…\"", "Na escola japonesa os números de 11 a 19 são falados assim: dez, um; dez, dois… Ouça os exemplos!", undefined, [exJ("じゅういち", "11"), exJ("じゅうご", "15"), exJ("じゅうはち", "18"), exJ("にじゅう", "20 (dois dez)")]),
        card("Vamos fazer juntos!", "Quantos? Um quadro cheio é 10. No outro há 6: 11, 12, 13, 14, 15, 16. É o <b>16</b>, dezesseis: 1 dezena e 6 unidades.", frame(16, "🟡"), [ex("16", "dezesseis", "dezesseis")]),
      ],
      tip: "Use palitos ou canudos: amarre 10 com um elástico (1 dezena) e deixe os outros soltos. Monte 12, 15, 18 e leia juntos.",
    },
  },
  {
    id: "m1_num_comparar",
    name: "Maior, menor ou igual",
    gen: compararGen,
    lesson: {
      goal: "Comparar números até 20 e usar os sinais > (maior que), < (menor que) e = (igual).",
      cards: [
        card("Mais e menos", "O grupo que tem mais coisas tem o número <b>maior</b>. 5 maçãs é mais que 3 maçãs: 5 é maior que 3.", pair(rows(5, "🍎", 1.6), rows(3, "🍎", 1.6)), [ex("5 é maior que 3"), ex("3 é menor que 5")]),
        card("Na fila dos números", "Na fila, quem está mais para a direita é maior. O 8 vem depois do 6, então 8 é maior que 6.", tensLine(0, 10, 1), [ex("8 é maior que 6")]),
        card("Os sinais > e <", "A boca do jacaré 🐊 fica sempre aberta para o número maior. 7 > 3 lê-se \"sete é maior que três\". 2 < 9 lê-se \"dois é menor que nove\".", big("7 > 3 &nbsp; 2 < 9", 2.6), [ex("7 > 3", "", "sete é maior que três"), ex("2 < 9", "", "dois é menor que nove")]),
        card("Igual =", "Quando os dois números são iguais, usamos o sinal <b>=</b>. 4 = 4 lê-se \"quatro é igual a quatro\".", big("4 = 4", 3), [ex("4 = 4", "", "quatro é igual a quatro")]),
        card("Números com dezena", "Um número com dezena (de 10 a 20) é maior que um número sem dezena: 12 > 9. Se os dois têm 1 dezena, compare as unidades: 15 > 13, porque 5 > 3.", big("12 > 9 &nbsp; 15 > 13", 2.4), [ex("12 > 9", "", "doze é maior que nove"), ex("15 > 13", "", "quinze é maior que treze")]),
        card("Vamos fazer juntos!", "Qual sinal? 6 ☐ 9. O 9 é maior, então a boca do jacaré abre para o 9: <b>6 &lt; 9</b>. Resumo: > maior que, &lt; menor que, = igual.", big("6 < 9", 3), [ex("6 < 9", "", "seis é menor que nove")]),
      ],
      tip: "Joguem \"batalha\" com cartas de baralho: cada um vira uma carta e diz qual é maior, usando as palavras maior, menor ou igual.",
    },
  },
  {
    id: "m1_num_dezenas",
    name: "Contar de 10 em 10 até 100",
    gen: dezenasGen,
    lesson: {
      goal: "Contar de 10 em 10 até 100 e conhecer o nome de cada dezena.",
      cards: [
        card("Pacotes de 10", "Uma dezena é um pacote de 10. Em vez de contar 1, 2, 3… contamos os pacotes: 10, 20, 30…", blocks(0, 3, 0), [ex("10, 20, 30", "três dezenas", "dez, vinte, trinta")]),
        card("De 10 em 10", "Contando de 10 em 10 chegamos ao 100: 10, 20, 30, 40, 50, 60, 70, 80, 90, 100.", tensLine(10, 100, 10), [ex("10, 20, 30, 40, 50", "", "dez, vinte, trinta, quarenta, cinquenta"), ex("60, 70, 80, 90, 100", "", "sessenta, setenta, oitenta, noventa, cem")]),
        card("Os nomes das dezenas", "Truque: o nome lembra o número de pacotes. Trinta lembra três, quarenta lembra quatro, cinquenta lembra cinco… Só o vinte (2 dezenas) é diferente.", undefined, [2, 3, 4, 5, 6, 7, 8, 9].map((k) => ex(String(10 * k), `${k} dezenas`, ext(10 * k)))),
        card("Cem", "10 dezenas formam <b>100</b>, cem. É um número com três algarismos: 1, 0 e 0.", blocks(0, 10, 0), [ex("100", "cem", "cem")]),
        card("Em japonês", "Em japonês as dezenas são \"dois dez\", \"três dez\"… e 100 é hyaku. Ouça!", undefined, [exJ("じゅう", "10"), exJ("にじゅう", "20"), exJ("さんじゅう", "30"), exJ("ごじゅう", "50"), exJ("ひゃく", "100")]),
        card("Vamos fazer juntos!", "Quantos cubinhos? Conte as barras de 10 em 10: 10, 20, 30, 40. São <b>40</b>, quarenta: 4 dezenas.", blocks(0, 4, 0), [ex("40", "quarenta", "quarenta")]),
      ],
      tip: "Junte moedas ou notas de brinquedo de 10 e contem de 10 em 10. Faça montinhos de 10 feijões e conte os montinhos.",
    },
  },
  {
    id: "m1_num_ate100",
    name: "Números até 100: dezenas e unidades",
    gen: ate100Gen,
    lesson: {
      goal: "Ler, escrever e montar números até 100 com dezenas e unidades.",
      cards: [
        card("Barras e cubinhos", "Todo número até 99 é feito de <b>dezenas</b> (barras de 10) e <b>unidades</b> (cubinhos soltos). 34 = 3 barras e 4 cubinhos.", pair(blocks(0, 3, 4), placeTable(["D", "U"], ["3", "4"])), [ex("34 = 30 + 4", "", "trinta e quatro é trinta mais quatro")]),
        card("Como se lê", "Fale o nome da dezena, depois \"e\", depois a unidade: vinte <b>e</b> três, quarenta <b>e</b> sete, noventa <b>e</b> nove.", undefined, [23, 47, 99, 61].map((n) => ex(String(n), ext(n), ext(n)))),
        card("A ordem importa", "O algarismo da esquerda é a dezena. 25 e 52 são diferentes! 25 tem 2 dezenas; 52 tem 5 dezenas, então 52 é maior.", pair(blocks(0, 2, 5), blocks(0, 5, 2)), [ex("25", "vinte e cinco", "vinte e cinco"), ex("52", "cinquenta e dois", "cinquenta e dois")]),
        card("Virando a dezena", "Depois do 9 nas unidades, a dezena muda: 29, 30. 39, 40. E depois do 99 vem o <b>100</b>.", seqBoxes(["28", "29", "30", "31"]), [ex("29, 30", "", "vinte e nove, trinta"), ex("99, 100", "", "noventa e nove, cem")]),
        card("Em japonês", "Em japonês 23 é \"dois dez três\": ni-djuu-san. Fácil de montar!", undefined, [exJ("にじゅうさん", "23"), exJ("よんじゅうなな", "47"), exJ("きゅうじゅうきゅう", "99")]),
        card("Vamos fazer juntos!", "5 barras: 10, 20, 30, 40, 50. Mais 6 cubinhos: 51, 52, 53, 54, 55, 56. É o <b>56</b>, cinquenta e seis: 5 dezenas e 6 unidades.", blocks(0, 5, 6), [ex("56", "cinquenta e seis", "cinquenta e seis")]),
      ],
      tip: "Use um calendário ou uma tabela de 1 a 100: aponte números e leia. Peça para a criança montar números com palitos (amarrados de 10 e soltos).",
    },
  },
  {
    id: "m1_num_pulos",
    name: "De 2 em 2, de 5 em 5, par e ímpar",
    gen: pulosGen,
    lesson: {
      goal: "Contar de 2 em 2 e de 5 em 5 e reconhecer números pares e ímpares.",
      cards: [
        card("De 2 em 2", "Meias andam em pares. Para contar rápido, conte de 2 em 2: 2, 4, 6, 8, 10.", pairs(5, "🧦"), [ex("2, 4, 6, 8, 10", "de 2 em 2", "dois, quatro, seis, oito, dez")]),
        card("De 5 em 5", "Cada mão tem 5 dedos. Conte as mãos de 5 em 5: 5, 10, 15, 20.", box(hand(5).repeat(4)), [ex("5, 10, 15, 20", "de 5 em 5", "cinco, dez, quinze, vinte")]),
        card("Par e ímpar", "Faça duplas. Se ninguém sobrar, o número é <b>par</b> (como 6). Se sobrar 1 sozinho, é <b>ímpar</b> (como 7).", pair(box(`<span style="font-size:1.4rem">🟣🟣 🟣🟣 🟣🟣</span>`), box(`<span style="font-size:1.4rem">🟣🟣 🟣🟣 🟣🟣 🟠</span>`)), [ex("6 é par"), ex("7 é ímpar")]),
        card("O truque do último algarismo", "Olhe só o último algarismo. Pares terminam em 0, 2, 4, 6, 8. Ímpares terminam em 1, 3, 5, 7, 9. Por isso 14 é par e 19 é ímpar.", undefined, [ex("0, 2, 4, 6, 8", "pares", "zero, dois, quatro, seis, oito"), ex("1, 3, 5, 7, 9", "ímpares", "um, três, cinco, sete, nove")]),
        card("Vamos fazer juntos!", "Quantos olhos têm 4 crianças? Cada uma tem 2. Conte de 2 em 2: 2, 4, 6, 8. São <b>8 olhos</b>. E 8 é par!", box(`<span style="font-size:1.8rem">👀👀👀👀</span>`), [ex("2, 4, 6, 8", "", "dois, quatro, seis, oito")]),
      ],
      tip: "Contem de 2 em 2 subindo a escada (um número a cada dois degraus) e de 5 em 5 batendo as mãos. Separe brinquedos em duplas para ver se é par ou ímpar.",
    },
  },
  {
    id: "m1_num_ordinais",
    name: "Ordinais: 1º ao 10º",
    gen: ordinaisGen,
    lesson: {
      goal: "Dizer a posição de alguém numa fila usando primeiro, segundo… décimo (1º a 10º).",
      cards: [
        card("Quem chegou primeiro?", "Os ordinais dizem a <b>posição</b>: quem está na frente é o <b>primeiro</b>, depois vem o <b>segundo</b>, o <b>terceiro</b>…", box(`<span style="font-size:2rem">🥇 🥈 🥉</span>`), [ex("1º", "primeiro", "primeiro"), ex("2º", "segundo", "segundo"), ex("3º", "terceiro", "terceiro")]),
        card("Do 1º ao 10º", "Escrevemos o número com uma bolinha pequena em cima: 1º, 2º, 3º… Toque e ouça os nomes.", undefined, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => ex(`${k}º`, ORD[k], ORD[k]))),
        card("Para meninas", "Para meninas usamos <b>a</b> no lugar de <b>o</b>: 1ª primeira, 2ª segunda, 3ª terceira. Ana é a 1ª da fila.", undefined, [ex("1ª", "primeira", "primeira"), ex("2ª", "segunda", "segunda")]),
        card("Começa pela frente", "Na fila, contamos a partir da frente (a bandeira 🏁). O mais perto da bandeira é o 1º.", box(`<span style="font-size:1.6rem">🏁</span><span style="font-size:1.9rem">🐶🐱🐸🐰🐻</span>`), [ex("1º cachorro, 2º gato, 3º sapo", "", "primeiro cachorro, segundo gato, terceiro sapo")]),
        card("Em japonês", "Na escola japonesa a posição se diz com \"banme\": itchi-banme é o primeiro, ni-banme o segundo. Ouça!", undefined, [exJ("いちばんめ", "1º"), exJ("にばんめ", "2º"), exJ("さんばんめ", "3º"), exJ("まえから さんばんめ", "o 3º contando da frente")]),
        card("Vamos fazer juntos!", "Fila: 🏁 🐶 🐱 🐸 🐰 🐻. Quem é o 4º? Conte da bandeira: 1º cachorro, 2º gato, 3º sapo, <b>4º coelho</b>. Resumo: posição = conte a partir da frente.", undefined, [ex("4º", "quarto", "quarto")]),
      ],
      tip: "Em corridas e filas do dia a dia, pergunte: \"quem chegou em 1º? e em 3º?\". Organize os brinquedos em fila e peça para ela dizer a posição de cada um.",
    },
  },
];

export const NUMEROS_G1: Record<number, TopicDef[]> = { 1: G1 };
