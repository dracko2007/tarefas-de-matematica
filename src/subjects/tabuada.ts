// tabuada.ts — a tabuada (multiplicação e divisão de memória), ensinada como
// numa sala de aula: cada tabuada tem a sua aula (significado, padrões,
// truques, como decorar e o 九九 japonês) e exercícios em 3 níveis.
//
// Ordem pedagógica no 2º ano: 2, 5, 10, 3, 4, 6, 7, 8, 9, 1 e depois a
// tabuada misturada.
//  - 2: é o dobro, e contar de 2 em 2 a criança já sabe.
//  - 5: termina em 0 ou 5 (mãos, relógio); é a metade do 10.
//  - 10: só acrescentar um zero; ancora o 5 (metade) e o 9 (10 − 1).
//  - 3 e 4: o triplo e o "dobro do dobro" se apoiam no 2.
//  - 6, 7, 8, 9: graças à ordem não importar (3 × 7 = 7 × 3), quase todas as
//    contas já são conhecidas; sobram poucos fatos novos em cada uma.
//  - 1: fecha o ciclo com a regra geral "vezes 1 não muda" (no Japão o 1の段
//    também é o último).
// 3º ano: revisão, divisão como operação inversa e fatos difíceis.
// 4º–6º: 11 e 12, ×/÷ por 10/100/1000, quadrados, tabuada relâmpago,
// múltiplos e divisores, cálculo mental.

import { fmt, pickOf, shuffleR, readingBox, stripTags } from "../core";
import type { GenCore, Lesson, LessonCard, Rnd, Step, TopicDef, TopicGen } from "../core";

/* ---------------- utilitários ---------------- */

const INK = "#17324d";
const ri = (r: Rnd, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** Texto do enunciado para a voz pt-BR: símbolos viram palavras. */
function say(s: string): string {
  return stripTags(s)
    .replace(/(\d)²/g, "$1 ao quadrado")
    .replace(/×/g, " vezes ")
    .replace(/÷/g, " dividido por ")
    .replace(/⬜/g, " quanto ")
    .replace(/=\s*\?/g, " é igual a quanto?")
    .replace(/=/g, " é igual a ")
    .replace(/−/g, " menos ")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Resposta numérica com distratores escolhidos (erros típicos de tabuada).
 *  O botão certo é fmt(ans), como no resto do app. */
function num(ans: number, cands: readonly number[]): Pick<GenCore, "answer" | "answerText" | "wrong"> {
  const seen = new Set<number>([ans]);
  const pool: number[] = [];
  const add = (c: number) => {
    if (Number.isInteger(c) && c > 0 && !seen.has(c)) { seen.add(c); pool.push(c); }
  };
  cands.forEach(add);
  for (const d of [1, -1, 2, -2, 10, -10, 3, -3, 4, 5]) { if (pool.length >= 3) break; add(ans + d); }
  return { answer: ans, answerText: fmt(ans), wrong: pool.map(fmt) };
}

/** Distratores de um produto a × b: tabuada vizinha e "somei em vez de multiplicar". */
const mulWrong = (a: number, b: number) => [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, a + b];

function mk(prompt: string, ans: number, wrong: readonly number[], steps: Step[], visual?: string, speak?: string): GenCore {
  return { prompt, visual, steps, ...num(ans, wrong), speakPrompt: speak ?? say(prompt) };
}

/* ---------------- ilustrações (HTML com estilo inline) ---------------- */

const CENTER = `display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;max-width:100%;margin:6px auto;color:${INK}`;
const CAP = `width:100%;text-align:center;font-size:1rem;font-weight:700;color:${INK}`;

/** g grupos de `each` figuras (a × b = a grupos de b). */
function groupsHtml(g: number, each: number, emoji: string, caption = true): string {
  const size = g * each > 60 ? 0.95 : g * each > 30 ? 1.15 : 1.4;
  const per = Math.min(each, 5);
  const boxes = Array.from({ length: g }, () =>
    `<span style="display:inline-flex;flex-wrap:wrap;gap:1px;max-width:${(per * size * 1.45 + 1).toFixed(1)}rem;padding:5px 7px;border:2px dashed #7aa7d9;border-radius:12px;background:#f2f8ff;font-size:${size}rem;line-height:1.15">${emoji.repeat(each)}</span>`
  ).join("");
  return `<div style="${CENTER}">${boxes}${caption ? `<div style="${CAP}">${g} ${g === 1 ? "grupo" : "grupos"} de ${each}</div>` : ""}</div>`;
}

/** Retângulo de bolinhas: `rows` fileiras de `cols`. splitAt pinta as fileiras a partir dali de laranja. */
function arrayHtml(rows: number, cols: number, splitAt = 0, caption = true): string {
  const size = Math.max(rows, cols) > 9 ? 0.9 : Math.max(rows, cols) > 6 ? 1.1 : 1.35;
  let h = `<div style="display:inline-block;max-width:100%;overflow-x:auto;padding:8px 10px;background:#fff;border:2px solid #cfe0f5;border-radius:12px;line-height:1.05">`;
  for (let i = 0; i < rows; i++) {
    const col = splitAt && i >= splitAt ? "#f08c00" : "#2f7fd8";
    h += `<div style="white-space:nowrap;font-size:${size}rem;color:${col};letter-spacing:2px">${"●".repeat(cols)}</div>`;
  }
  h += `</div>`;
  const cap = caption ? `<div style="${CAP}">${rows} ${rows === 1 ? "fileira" : "fileiras"} de ${cols}</div>` : "";
  return `<div style="${CENTER}">${h}${cap}</div>`;
}

/** Caixinha de dica. */
const hint = (html: string) =>
  `<div style="max-width:560px;margin:6px auto;padding:10px 14px;background:#eef7ee;border:2px solid #9fd39f;border-radius:12px;font-size:1.1rem;font-weight:600;color:${INK};text-align:center">💡 ${html}</div>`;

/** A tabuada inteira do n (n × 1 … n × até), opcionalmente com uma linha destacada. */
function tableHtml(n: number, upto = 10, from = 1): string {
  const cell = "padding:3px 8px;text-align:center";
  const rows = range(from, upto).map((k) =>
    `<tr style="background:${k % 2 ? "#f2f8ff" : "#fff"}"><td style="${cell}">${n}</td><td style="${cell}">×</td><td style="${cell}">${k}</td><td style="${cell}">=</td><td style="${cell};font-weight:900;color:#c2410c">${fmt(n * k)}</td></tr>`
  ).join("");
  return `<div style="${CENTER}"><table style="border-collapse:collapse;font-size:1.2rem;font-weight:700;color:${INK};background:#fff;border:2px solid #cfe0f5;border-radius:10px">${rows}</table></div>`;
}

/** Fichas coloridas (fatos conhecidos em verde, novos em amarelo). */
const chips = (items: readonly string[], bg: string) =>
  items.map((t) => `<span style="display:inline-block;padding:4px 10px;margin:3px;border-radius:10px;background:${bg};font-weight:800;color:${INK}">${t}</span>`).join("");

/* ---------------- truques e explicações ---------------- */

/** Explica n × k pelo truque da tabuada do n. */
function trick(n: number, k: number): string {
  const p = n * k;
  switch (n) {
    case 1: return `Vezes 1 não muda o número: 1 × ${k} = ${k}.`;
    case 2: return `Vezes 2 é o dobro: ${k} + ${k} = ${p}.`;
    case 3: return `Vezes 3 é o triplo: o dobro de ${k} é ${2 * k}; mais ${k} dá ${p}.`;
    case 4: return `Vezes 4 é o dobro do dobro: ${k} → ${2 * k} → ${p}.`;
    case 5: return `Vezes 5 é a metade de vezes 10: 10 × ${k} = ${10 * k}; a metade é ${p}.`;
    case 6: return `6 = 5 + 1: 5 × ${k} = ${5 * k}; mais ${k} dá ${p}.`;
    case 7: return `7 = 5 + 2: 5 × ${k} = ${5 * k} e 2 × ${k} = ${2 * k}; ${5 * k} + ${2 * k} = ${p}.`;
    case 8: return `Vezes 8 é dobrar três vezes: ${k} → ${2 * k} → ${4 * k} → ${p}.`;
    case 9: return `9 = 10 − 1: 10 × ${k} = ${10 * k}; tirando ${k} fica ${p}.`;
    case 10: return `Vezes 10, acrescente um zero: ${k} → ${p}.`;
    case 11: return k <= 9
      ? `11 vezes um número de um algarismo: repita o algarismo. 11 × ${k} = ${p}.`
      : `11 = 10 + 1: 10 × ${k} = ${10 * k}; mais ${k} dá ${p}.`;
    case 12: return `12 = 10 + 2: 10 × ${k} = ${10 * k} e 2 × ${k} = ${2 * k}; ${10 * k} + ${2 * k} = ${p}.`;
    default: return `${n} × ${k} = ${p}.`;
  }
}

/** Para a × b, usa o truque do fator mais fácil. */
const EASY = [10, 1, 2, 5, 4, 3, 9, 6, 11, 8, 7, 12];
function bestTrick(a: number, b: number): string {
  const ia = EASY.indexOf(a), ib = EASY.indexOf(b);
  if (ia < 0 && ib < 0) return `${a} × ${b} = ${a * b}.`;
  if (ib < 0 || (ia >= 0 && ia <= ib)) return trick(a, b);
  return trick(b, a);
}

const chain = (term: number, times: number) => Array(times).fill(term).join(" + ");

/** Explicação de a × b: significado, truque, ordem. */
function mulSteps(a: number, b: number, emoji = "🔵"): Step[] {
  const p = a * b;
  const s: Step[] = [];
  if (a <= 10 && b <= 12) {
    s.push({
      text: `${a} × ${b} quer dizer ${a} ${a === 1 ? "grupo" : "grupos"} de ${b}: ${chain(b, a)} = ${p}.`,
      html: a * b <= 100 ? groupsHtml(a, b, emoji) : undefined,
    });
  } else {
    s.push({ text: `${a} × ${b} quer dizer ${a} grupos de ${b}, ou ${b} grupos de ${a}.` });
  }
  s.push({ text: `Truque: ${bestTrick(a, b)}` });
  s.push({
    text: a !== b
      ? `A ordem não muda o resultado: ${a} × ${b} = ${b} × ${a} = ${p}. Diga em voz alta três vezes: “${a} vezes ${b}, ${p}”.`
      : `Diga em voz alta três vezes: “${a} vezes ${b}, ${p}”.`,
  });
  return s;
}

/** Explicação de D ÷ d = q pela tabuada (operação inversa). */
function divSteps(D: number, d: number, q: number): Step[] {
  return [
    { text: `${D} ÷ ${d} pergunta: ${d} vezes quanto dá ${D}? A divisão desfaz a multiplicação.` },
    { text: `Procure na tabuada do ${d}: ${d} × ${q} = ${D}. ${bestTrick(d, q)}` },
    {
      text: `Então ${D} ÷ ${d} = ${q}. Repartindo ${D} em ${d} grupos iguais, cada grupo fica com ${q}.`,
      html: D <= 100 && d <= 10 ? groupsHtml(d, q, "🟠") : undefined,
    },
  ];
}

/* ---------------- contextos dos problemas ---------------- */

interface Ctx { c: [string, string]; cf: boolean; i: [string, string]; f: boolean; e: string }
const CTX: readonly Ctx[] = [
  { c: ["caixa", "caixas"], cf: true, i: ["lápis", "lápis"], f: false, e: "✏️" },
  { c: ["prato", "pratos"], cf: false, i: ["morango", "morangos"], f: false, e: "🍓" },
  { c: ["vaso", "vasos"], cf: false, i: ["flor", "flores"], f: true, e: "🌸" },
  { c: ["saquinho", "saquinhos"], cf: false, i: ["bala", "balas"], f: true, e: "🍬" },
  { c: ["aquário", "aquários"], cf: false, i: ["peixe", "peixes"], f: false, e: "🐟" },
  { c: ["ninho", "ninhos"], cf: false, i: ["ovo", "ovos"], f: false, e: "🥚" },
  { c: ["fileira", "fileiras"], cf: true, i: ["cadeira", "cadeiras"], f: true, e: "🪑" },
  { c: ["cesta", "cestas"], cf: true, i: ["maçã", "maçãs"], f: true, e: "🍎" },
  { c: ["estojo", "estojos"], cf: false, i: ["caneta", "canetas"], f: true, e: "🖊️" },
  { c: ["pacote", "pacotes"], cf: false, i: ["figurinha", "figurinhas"], f: true, e: "⭐" },
];
const quantos = (x: Ctx) => (x.f ? "Quantas" : "Quantos");
const itemN = (x: Ctx, n: number) => `${n} ${n === 1 ? x.i[0] : x.i[1]}`;

/** "k caixas, cada uma com n lápis." */
const groupStory = (x: Ctx, k: number, n: number) =>
  `${k} ${x.c[1]}, ${x.cf ? "cada uma" : "cada um"} com ${itemN(x, n)}.`;

/** Problema: k grupos de n. */
function wordMul(r: Rnd, k: number, n: number): GenCore {
  const x = pickOf(r, CTX);
  const p = k * n;
  return mk(`${groupStory(x, k, n)} ${quantos(x)} ${x.i[1]} ao todo?`, p, [...mulWrong(k, n), k + n], [
    { text: `Cada ${x.c[0]} tem ${itemN(x, n)}. São ${k} ${x.c[1]}: ${k} grupos de ${n}.`, html: p <= 100 && k <= 10 ? groupsHtml(k, n, x.e) : undefined },
    { text: `A conta é ${k} × ${n} = ${p}. ${bestTrick(k, n)}` },
    { text: `Quando há grupos iguais, use a multiplicação: é mais rápido que somar ${chain(n, Math.min(k, 3))}${k > 3 ? " + …" : ""}.` },
  ]);
}

/** Problema em duas etapas: k grupos de n, depois ganha ou dá m. */
function wordTwoStep(r: Rnd, k: number, n: number): GenCore {
  const x = pickOf(r, CTX);
  const p = k * n;
  const gain = p < 6 || r() < 0.5;
  const m = gain ? ri(r, 2, 9) : ri(r, 2, Math.min(9, p - 1));
  const ans = gain ? p + m : p - m;
  const act = gain ? `Ganhei mais ${itemN(x, m)}.` : `Dei ${itemN(x, m)}.`;
  return mk(`${groupStory(x, k, n)} ${act} ${quantos(x)} tenho agora?`, ans, [p, gain ? p - m : p + m, ans + 1, ans - 1, ans + n], [
    { text: `1º passo — multiplicar: ${k} ${x.c[1]} com ${n} → ${k} × ${n} = ${p}.` },
    { text: `2º passo — ${gain ? `somar o que ganhei: ${p} + ${m} = ${ans}` : `tirar o que dei: ${p} − ${m} = ${ans}`}.` },
    { text: `Em problemas de duas etapas, resolva uma parte de cada vez e anote o resultado do meio (${p}).` },
  ]);
}

/** Problema de divisão: repartir (quantos em cada) ou agrupar (quantos grupos). */
function wordDiv(r: Rnd, d: number, q: number): GenCore {
  const x = pickOf(r, CTX);
  const D = d * q;
  if (r() < 0.5) {
    // repartir D em d grupos → q em cada
    const verb = x.f ? "repartidas" : "repartidos";
    return mk(`${D} ${x.i[1]} ${verb} igualmente em ${d} ${x.c[1]}. ${quantos(x)} em cada?`, q, [q + 1, q - 1, d, q + 2, D - d], [
      { text: `Repartir igualmente é dividir: ${D} ÷ ${d}.` },
      ...divSteps(D, d, q).slice(1),
    ]);
  }
  // agrupar D de d em d → q grupos
  return mk(`${D} ${x.i[1]} em ${x.c[1]} de ${d}. ${x.cf ? "Quantas" : "Quantos"} ${x.c[1]}?`, q, [q + 1, q - 1, d, q + 2, D - d], [
    { text: `Cada ${x.c[0]} leva ${d}. Quantos grupos de ${d} cabem em ${D}? É ${D} ÷ ${d}.` },
    ...divSteps(D, d, q).slice(1),
  ]);
}

/* ---------------- 2º ano: uma tabuada por tópico ---------------- */

/** Ordem em que as tabuadas são ensinadas (veja o cabeçalho). */
const ORDER = [2, 5, 10, 3, 4, 6, 7, 8, 9, 1];

/** Figura usada nas ilustrações de cada tabuada. */
const EMOJI: Record<number, string> = { 1: "🍎", 2: "🧦", 3: "🍀", 4: "🐞", 5: "🖐️", 6: "🥚", 7: "🌈", 8: "🐙", 9: "⚽", 10: "🍬" };

/** 九九 (kuku) em kana: [n × k, leitura japonesa]. O 九九 vai só até 9 × 9. */
const KUKU: Record<number, [string, string][]> = {
  1: [["1 × 1 = 1", "いんいちがいち"], ["1 × 2 = 2", "いんにがに"], ["1 × 9 = 9", "いんくがく"]],
  2: [["2 × 1 = 2", "にいちがに"], ["2 × 2 = 4", "ににんがし"], ["2 × 3 = 6", "にさんがろく"]],
  3: [["3 × 1 = 3", "さんいちがさん"], ["3 × 3 = 9", "さざんがく"], ["3 × 6 = 18", "さぶろくじゅうはち"]],
  4: [["4 × 4 = 16", "ししじゅうろく"], ["4 × 5 = 20", "しごにじゅう"], ["4 × 8 = 32", "しはさんじゅうに"]],
  5: [["5 × 1 = 5", "ごいちがご"], ["5 × 5 = 25", "ごごにじゅうご"], ["5 × 9 = 45", "ごっくしじゅうご"]],
  6: [["6 × 6 = 36", "ろくろくさんじゅうろく"], ["6 × 7 = 42", "ろくしちしじゅうに"], ["6 × 9 = 54", "ろっくごじゅうし"]],
  7: [["7 × 7 = 49", "しちしちしじゅうく"], ["7 × 8 = 56", "しちはごじゅうろく"], ["7 × 9 = 63", "しちくろくじゅうさん"]],
  8: [["8 × 3 = 24", "はっさんにじゅうし"], ["8 × 8 = 64", "はっぱろくじゅうし"], ["8 × 9 = 72", "はっくしちじゅうに"]],
  9: [["9 × 2 = 18", "くにじゅうはち"], ["9 × 7 = 63", "くしちろくじゅうさん"], ["9 × 9 = 81", "くくはちじゅういち"]],
};

/** Cartão do truque de cada tabuada. */
const TRICK_CARD: Record<number, LessonCard> = {
  1: {
    title: "O truque do 1",
    text: "Vezes 1, o número não muda! 1 × 8 = 8, porque 1 grupo de 8 é só 8. E 8 × 1 = 8: oito grupos de 1. A tabuada do 1 é só contar: 1, 2, 3, 4…",
    examples: [{ show: "1 × 8 = 8", say: "1 vezes 8, 8" }, { show: "6 × 1 = 6", say: "6 vezes 1, 6" }],
  },
  2: {
    title: "O truque do 2: o dobro",
    text: "Vezes 2 é o dobro: some o número com ele mesmo. 2 × 6 = 6 + 6 = 12. Todos os resultados são pares: terminam em 0, 2, 4, 6 ou 8.",
    examples: [{ show: "2 × 7 = 7 + 7 = 14", say: "2 vezes 7 é 7 mais 7, que dá 14" }, { show: "2 × 9 = 9 + 9 = 18", say: "2 vezes 9 é 9 mais 9, que dá 18" }],
  },
  3: {
    title: "O truque do 3: o triplo",
    text: "Vezes 3 é o triplo: o número três vezes. Atalho: faça o dobro e some o número mais uma vez. 3 × 6: o dobro de 6 é 12, mais 6 dá 18.",
    examples: [{ show: "3 × 6 = 12 + 6 = 18", say: "3 vezes 6: 12 mais 6, 18" }, { show: "3 × 8 = 16 + 8 = 24", say: "3 vezes 8: 16 mais 8, 24" }],
  },
  4: {
    title: "O truque do 4: dobro do dobro",
    text: "Vezes 4 é dobrar duas vezes. 4 × 7: o dobro de 7 é 14; o dobro de 14 é 28. Então 4 × 7 = 28. Quem sabe a tabuada do 2 já sabe a do 4!",
    examples: [{ show: "4 × 7: 7 → 14 → 28", say: "4 vezes 7: 7, 14, 28" }, { show: "4 × 6: 6 → 12 → 24", say: "4 vezes 6: 6, 12, 24" }],
  },
  5: {
    title: "O truque do 5: mãos e relógio",
    text: "Os resultados terminam sempre em 0 ou 5. Vezes 5 é a metade de vezes 10: 5 × 8 é a metade de 80, que é 40. Conte as mãos: cada mão tem 5 dedos. No relógio, cada número vale 5 minutos.",
    examples: [{ show: "5 × 8 = metade de 80 = 40", say: "5 vezes 8 é a metade de 80: 40" }, { show: "5 × 7 = 35", say: "5 vezes 7, 35" }],
  },
  6: {
    title: "O truque do 6",
    text: "6 é 5 + 1: faça 5 × o número e some o número mais uma vez. 6 × 7 = 35 + 7 = 42. Veja também: 6 × 2 = 12, 6 × 4 = 24, 6 × 6 = 36, 6 × 8 = 48. Com número par, o resultado termina no mesmo número!",
    examples: [{ show: "6 × 7 = 35 + 7 = 42", say: "6 vezes 7: 35 mais 7, 42" }, { show: "6 × 8 = 48", say: "6 vezes 8, 48" }],
  },
  7: {
    title: "O truque do 7",
    text: "7 é 5 + 2: some a tabuada do 5 com a do 2. 7 × 8 = 5 × 8 + 2 × 8 = 40 + 16 = 56. Para lembrar do 7 × 8, diga em ordem: 5, 6, 7, 8 → 56 = 7 × 8!",
    examples: [{ show: "7 × 8 = 40 + 16 = 56", say: "7 vezes 8: 40 mais 16, 56" }, { show: "5, 6, 7, 8 → 56 = 7 × 8", say: "5, 6, 7, 8: 56 é 7 vezes 8" }],
  },
  8: {
    title: "O truque do 8: dobra, dobra, dobra",
    text: "Vezes 8 é dobrar três vezes. 8 × 6: 6 → 12 → 24 → 48. Outro jeito: 10 vezes menos 2 vezes. 8 × 7 = 70 − 14 = 56. Os resultados são todos pares.",
    examples: [{ show: "8 × 6: 6 → 12 → 24 → 48", say: "8 vezes 6: 6, 12, 24, 48" }, { show: "8 × 7 = 70 − 14 = 56", say: "8 vezes 7: 70 menos 14, 56" }],
  },
  9: {
    title: "O truque do 9",
    text: "9 é 10 − 1: 9 × 7 = 70 − 7 = 63. Repare: a dezena é um a menos que o número (9 × 7 → 6…) e os dois algarismos somam 9 (6 + 3 = 9). Nos dedos: abra as mãos e abaixe o 7º dedo: 6 dedos à esquerda, 3 à direita → 63.",
    examples: [{ show: "9 × 7 = 70 − 7 = 63", say: "9 vezes 7: 70 menos 7, 63" }, { show: "9 × 4 = 36 (3 + 6 = 9)", say: "9 vezes 4, 36. 3 mais 6 dá 9" }],
  },
  10: {
    title: "O truque do 10: acrescente um zero",
    text: "Vezes 10, é só colocar um zero no fim: 10 × 7 = 70, 10 × 3 = 30. Contar de 10 em 10 é contar dezenas: 10, 20, 30… E o 10 ajuda o 5 (metade) e o 9 (tira um).",
    examples: [{ show: "10 × 7 = 70", say: "10 vezes 7, 70" }, { show: "10 × 10 = 100", say: "10 vezes 10, 100" }],
  },
};

function tableLesson(n: number): Lesson {
  const e = EMOJI[n];
  const pos = ORDER.indexOf(n);
  const before = ORDER.slice(0, pos).sort((a, b) => a - b);
  const known = range(1, 10).filter((k) => before.includes(k));
  const fresh = range(1, 10).filter((k) => !before.includes(k));
  const recite = range(1, 10).map((k) => `${n} vezes ${k}, ${n * k}`).join(". ");
  const seq = range(1, 10).map((k) => n * k);
  const kuku = KUKU[n];
  const cards: LessonCard[] = [
    {
      title: `A tabuada do ${n}`,
      text: `Hoje vamos aprender a tabuada do ${n}. São 10 contas. Leia a tabela devagar e em voz alta. Toque no botão para ouvir.`,
      html: tableHtml(n),
      examples: [{ show: `🔊 Ouvir a tabuada do ${n}`, say: recite }],
    },
    {
      title: "O que quer dizer ×?",
      text: `O sinal × se lê “vezes”. 3 × ${n} quer dizer 3 grupos de ${n}: ${chain(n, 3)} = ${3 * n}. É uma soma de parcelas iguais, só que mais rápida.`,
      html: groupsHtml(3, n, e),
      examples: [{ show: `3 × ${n} = ${chain(n, 3)} = ${3 * n}`, say: `3 vezes ${n} é ${chain(n, 3).replace(/\+/g, "mais")}, que dá ${3 * n}` }],
    },
    {
      title: "A ordem não muda o resultado",
      text: `${n} × 3 e 3 × ${n} dão o mesmo resultado: gire o retângulo de bolinhas e ele continua igual. ${known.length
        ? `Você já estudou a tabuada do ${before.join(", ")}. Em verde, as contas que você já sabe; em amarelo, as novas.`
        : "Esta é a primeira tabuada, e você já sabe contar de 2 em 2!"}`,
      html: `<div style="${CENTER}">${arrayHtml(n, 3, 0)}${arrayHtml(3, n, 0)}</div>` +
        `<div style="${CENTER}">${chips(known.map((k) => `${n} × ${k} = ${n * k}`), "#c9f2c9")}${chips(fresh.map((k) => `${n} × ${k} = ${n * k}`), "#ffe9a8")}</div>`,
    },
    TRICK_CARD[n],
    {
      title: `Contar de ${n} em ${n}`,
      text: `Cada linha da tabuada tem um grupo de ${n} a mais. Então os resultados andam de ${n} em ${n}. Conte junto, batendo palmas a cada número!`,
      html: `<div style="${CENTER};font-size:1.4rem;font-weight:900">${seq.map((v) => `<span style="padding:4px 10px;border-radius:10px;background:#e7f1ff">${v}</span>`).join("➜")}</div>`,
      examples: [{ show: `🔊 ${seq.join(", ")}`, say: seq.join(", ") }],
    },
    {
      title: "Vamos fazer juntos",
      text: `Há 4 pratos com ${n} ${n === 1 ? "biscoito" : "biscoitos"} em cada um. Quantos biscoitos ao todo? São 4 grupos de ${n}: 4 × ${n} = ${chain(n, 4)} = ${4 * n}. É a mesma conta que ${n} × 4 da tabuada do ${n}.`,
      html: groupsHtml(4, n, "🍪"),
      examples: [{ show: `4 × ${n} = ${4 * n}`, say: `4 vezes ${n}, ${4 * n}` }],
    },
    kuku
      ? {
        title: "Curiosidade: a tabuada cantada do Japão",
        text: `No Japão, a tabuada se chama “ku-ku” (nove-nove) e as crianças a decoram no 2º ano, recitando como uma música curta. Toque e ouça três linhas da tabuada do ${n} em japonês!`,
        examples: kuku.map(([show, ja]) => ({ show: ja, note: show, say: ja, lang: "ja-JP" as const })),
      }
      : {
        title: "Curiosidade: a tabuada cantada do Japão",
        text: "No Japão, a tabuada se chama “ku-ku” (nove-nove) porque vai só até 9 × 9. A do 10 eles nem decoram: é só acrescentar o zero! Toque e ouça a última linha do ku-ku.",
        examples: [{ show: "くくはちじゅういち", note: "9 × 9 = 81", say: "くくはちじゅういち", lang: "ja-JP" }],
      },
    {
      title: "Resumo e como decorar",
      text: `1) × é juntar grupos iguais. 2) A ordem não muda. 3) Use o truque do ${n}. Para decorar: recite em voz alta, conte de ${n} em ${n}, cubra os resultados e diga de memória, e faça cartões com a conta na frente e a resposta atrás.`,
      html: tableHtml(n),
    },
  ];
  return {
    goal: `Saber de cor a tabuada do ${n} (${n} × 1 até ${n} × 10) e entender o que cada conta significa.`,
    cards,
    tip: `Recite a tabuada do ${n} todo dia por 5 minutos, de ida e de volta (de ${n} × 10 até ${n} × 1). Depois peça para alguém perguntar fora de ordem. As contas que errar viram cartões para revisar.`,
  };
}

/** Pergunta da tabuada do n, por nível. */
function tableGen(n: number): TopicGen {
  const e = EMOJI[n];
  const seqQ = (r: Rnd, gap: boolean): GenCore => {
    const s = ri(r, 0, 6);
    const terms = range(s + 1, s + 4).map((k) => k * n);
    const gi = gap ? ri(r, 1, 2) : 3;
    const ans = terms[gi];
    const shown = terms.map((v, i) => (i === gi ? "?" : String(v))).join(", ");
    return mk(`Conte de ${n} em ${n}: ${shown}`, ans, [ans + n, ans - n, ans + 1, ans - 1, ans + 10], [
      { text: `Contando de ${n} em ${n}, cada número é o anterior mais ${n}.` },
      { text: `${terms[gi - 1] ?? terms[gi + 1]} ${gi > 0 ? "+" : "−"} ${n} = ${ans}. Na tabuada: ${n} × ${(s + gi + 1)} = ${ans}.`, html: tableHtml(n) },
    ], undefined, `Conte de ${n} em ${n}: ${shown.replace("?", "qual número?")}`);
  };
  return (r, tier = 1) => {
    const k = ri(r, 1, 10);
    const p = n * k;
    if (tier === 1) {
      switch (ri(r, 0, 4)) {
        case 0: return mk(`${n} × ${k} = ?`, p, mulWrong(n, k), mulSteps(n, k, e), arrayHtml(n, k));
        case 1: return mk(`${k} × ${n} = ?`, p, mulWrong(k, n), mulSteps(k, n, e), groupsHtml(k, n, e));
        case 2: {
          const kk = ri(r, 2, 10);
          return mk(`${chain(n, kk)} = ?`, n * kk, [...mulWrong(kk, n), n + kk], [
            { text: `São ${kk} parcelas iguais a ${n}. Somar parcelas iguais é multiplicar: ${kk} × ${n}.` },
            ...mulSteps(kk, n, e),
          ], hint(`São ${kk} vezes o ${n}`));
        }
        case 3: return seqQ(r, false);
        default: return mk(`Quantas bolinhas há?`, p, mulWrong(k, n), [
          { text: `Não precisa contar uma por uma: são ${k} fileiras de ${n} bolinhas.` },
          ...mulSteps(k, n),
        ], arrayHtml(k, n, 0, false) + hint(`${k} ${k === 1 ? "fileira" : "fileiras"} de ${n}`));
      }
    }
    if (tier === 2) {
      switch (ri(r, 0, 5)) {
        case 0: return mk(`${n} × ⬜ = ${p}`, k, [k + 1, k - 1, p - n, n, k + 2], [
          { text: `Pense na tabuada do ${n}: ${n} vezes quanto dá ${p}?` },
          { text: `${n} × ${k} = ${p}. ${trick(n, k)}`, html: tableHtml(n) },
          { text: `O número que falta é ${k}. Confira: ${chain(n, Math.min(k, 4))}${k > 4 ? " + …" : ""} (${k} vezes o ${n}) = ${p}.` },
        ]);
        case 1: return mk(`⬜ × ${n} = ${p}`, k, [k + 1, k - 1, n, k + 2, p - n], [
          { text: `Quantos grupos de ${n} formam ${p}? Conte de ${n} em ${n} até chegar a ${p}.` },
          { text: `${range(1, k).map((i) => i * n).join(", ")}: foram ${k} passos. Então ${k} × ${n} = ${p}.` },
        ]);
        case 2: return mk(`${p} ÷ ${n} = ?`, k, [k + 1, k - 1, n, k + 2], divSteps(p, n, k));
        case 3: return seqQ(r, true);
        case 4: {
          if (n === 1) return mk(`${k} × ${n} = ?`, p, mulWrong(k, n), mulSteps(k, n, e));
          const mults = range(1, 10).map((i) => i * n);
          let x = ri(r, n + 1, 10 * n - 1);
          while (x % n === 0) x++;
          return {
            prompt: `Qual número NÃO está na tabuada do ${n}?`,
            speakPrompt: `Qual número não está na tabuada do ${n}?`,
            answer: x,
            answerText: fmt(x),
            wrong: shuffleR(r, mults).slice(0, 5).map(fmt),
            steps: [
              { text: `A tabuada do ${n} só tem números que aparecem contando de ${n} em ${n}: ${mults.join(", ")}.`, html: tableHtml(n) },
              { text: `O ${x} não aparece: fica entre ${Math.floor(x / n) * n} e ${Math.ceil(x / n) * n}. Ele não é ${n} vezes um número inteiro.` },
            ],
          };
        }
        default: return mk(`${k} × ${n} = ?`, p, mulWrong(k, n), mulSteps(k, n, e));
      }
    }
    switch (ri(r, 0, 4)) {
      case 0: return wordMul(r, ri(r, 2, 10), n);
      case 1: return wordTwoStep(r, ri(r, 2, 10), n);
      case 2: return wordDiv(r, n, ri(r, 2, 10));
      case 3: {
        const [a, b] = r() < 0.5 ? [n, k] : [k, n];
        return mk(`⚡ ${a} × ${b} = ?`, p, mulWrong(a, b), mulSteps(a, b, e));
      }
      default: return mk(`Qual é o dobro de ${n} × ${k}?`, 2 * p, [p, 2 * p + n, 2 * p - n, p + 2], [
        { text: `Primeiro a tabuada: ${n} × ${k} = ${p}. ${trick(n, k)}` },
        { text: `Depois o dobro: ${p} + ${p} = ${2 * p}.` },
        { text: `Dobro é sempre vezes 2. Faça uma etapa de cada vez.` },
      ]);
    }
  };
}

function tableTopic(n: number): TopicDef {
  return { id: `m2_tab_${n}`, name: `Tabuada do ${n}`, op: "mul", gen: tableGen(n), lesson: tableLesson(n) };
}

/** Tabuada do n (1 a 10): os mesmos objetos usados no 2º ano. */
export const TABUADA_DO: Record<number, TopicDef> = Object.fromEntries(range(1, 10).map((n) => [n, tableTopic(n)]));

/** Tábua de Pitágoras 1–10 (linha × coluna). */
function gridHtml(max = 10): string {
  const c = "padding:2px 4px;text-align:center;min-width:1.6rem;border:1px solid #dbe7f5";
  const head = `<tr><td style="${c};background:#2f7fd8;color:#fff">×</td>${range(1, max).map((j) => `<td style="${c};background:#2f7fd8;color:#fff;font-weight:900">${j}</td>`).join("")}</tr>`;
  const body = range(1, max).map((i) =>
    `<tr><td style="${c};background:#2f7fd8;color:#fff;font-weight:900">${i}</td>${range(1, max).map((j) =>
      `<td style="${c};background:${i === j ? "#ffe9a8" : (i + j) % 2 ? "#fff" : "#f2f8ff"}">${i * j}</td>`).join("")}</tr>`).join("");
  return `<div style="max-width:100%;overflow-x:auto;margin:6px auto;text-align:center"><table style="border-collapse:collapse;margin:0 auto;font-size:0.85rem;font-weight:700;color:${INK};background:#fff">${head}${body}</table></div>`;
}

const MIXED_2: TopicDef = {
  id: "m2_tab_mista",
  name: "Tabuada misturada (1 a 10)",
  op: "mul",
  gen: (r, tier) => tableGen(ri(r, 1, 10))(r, tier),
  lesson: {
    goal: "Responder qualquer conta da tabuada do 1 ao 10, fora de ordem, e saber qual truque usar em cada uma.",
    cards: [
      {
        title: "Todas as tabuadas juntas",
        text: "Esta é a tábua de Pitágoras. Para achar 6 × 7, siga a linha do 6 e a coluna do 7: onde elas se encontram está o 42. A diagonal amarela são os números vezes eles mesmos.",
        html: gridHtml(),
        examples: [{ show: "6 × 7 = 42", say: "6 vezes 7, 42" }],
      },
      {
        title: "Metade você já sabe",
        text: "A ordem não muda o resultado: 3 × 8 = 8 × 3. A tábua é igual dos dois lados da diagonal. Por isso, das 100 contas, só 55 são diferentes. E as do 1, 2, 5 e 10 são fáceis!",
        examples: [{ show: "3 × 8 = 8 × 3 = 24", say: "3 vezes 8 é igual a 8 vezes 3: 24" }],
      },
      {
        title: "Qual truque usar?",
        text: "Olhe os dois números e escolha o mais fácil. Tem 2? Dobro. Tem 4? Dobro do dobro. Tem 5? Metade do 10. Tem 9? Dez vezes menos uma vez. Tem 10? Acrescente zero.",
        examples: [
          { show: "4 × 7: 7 → 14 → 28", say: "4 vezes 7: dobro de 7 é 14, dobro de 14 é 28" },
          { show: "9 × 6 = 60 − 6 = 54", say: "9 vezes 6: 60 menos 6, 54" },
          { show: "5 × 8 = metade de 80 = 40", say: "5 vezes 8: metade de 80, 40" },
        ],
      },
      {
        title: "Vamos fazer juntos",
        text: "7 × 8 parece difícil. Quebre o 7 em 5 + 2: 5 × 8 = 40 e 2 × 8 = 16. Junte: 40 + 16 = 56. Então 7 × 8 = 56.",
        html: arrayHtml(7, 8, 5),
        examples: [{ show: "7 × 8 = 40 + 16 = 56", say: "7 vezes 8: 40 mais 16, 56" }],
      },
      {
        title: "Resumo",
        text: "1) Leia a conta e pense no truque. 2) Se esquecer, parta de uma conta que você sabe: 6 × 7 = 6 × 5 + 6 × 2. 3) Treine fora de ordem: é assim que a tabuada aparece nos problemas.",
      },
    ],
    tip: "Faça cartões das 100 contas. Separe em dois montes: “sei rápido” e “ainda penso”. Treine só o segundo monte, 5 minutos por dia, até ele sumir.",
  },
};

/* ---------------- 3º ano ---------------- */

/** "Qual conta dá P?" — uma única conta certa; as outras dão outro resultado. */
function whichFact(r: Rnd, a: number, b: number): GenCore {
  const P = a * b;
  const wrong = [[a, b + 1], [a + 1, b], [a - 1, b], [a, b - 1], [a + 1, b - 1]]
    .filter(([x, y]) => x >= 2 && y >= 2 && x * y !== P)
    .map(([x, y]) => `${x} × ${y}`);
  if (a + b !== P) wrong.push(`${a} + ${b}`);
  return {
    prompt: `Qual conta dá ${P}?`,
    answerText: `${a} × ${b}`,
    answer: P,
    wrong,
    steps: [
      { text: `${a} × ${b} = ${P}. ${bestTrick(a, b)}` },
      { text: `As outras contas são vizinhas na tabuada e dão resultados diferentes: ${wrong.slice(0, 3).map((w) => `${w} = ${w.includes("+") ? a + b : w.split(" × ").map(Number).reduce((u, v) => u * v)}`).join("; ")}.` },
    ],
    speakPrompt: `Qual conta dá ${P}?`,
  };
}

const REVISAO_3: TopicDef = {
  id: "m3_tab_revisao",
  name: "Revisão da tabuada",
  op: "mul",
  gen: (r, tier = 1) => {
    const a = ri(r, 2, 10), b = ri(r, 2, 10), P = a * b;
    if (tier === 1) {
      switch (ri(r, 0, 3)) {
        case 0: return mk(`${a} × ${b} = ?`, P, mulWrong(a, b), mulSteps(a, b), arrayHtml(a, b));
        case 1: return tableGen(a)(r, 1);
        case 2: return mk(`${a} × ${b} = ${b} × ⬜`, a, [b, P, a + 1, a - 1], [
          { text: "A ordem dos fatores não muda o produto: trocar os números de lugar dá o mesmo resultado." },
          { text: `${a} × ${b} = ${P} e ${b} × ${a} = ${P}. O número que falta é ${a}.`, html: `<div style="${CENTER}">${arrayHtml(a, b, 0)}${arrayHtml(b, a, 0)}</div>` },
        ]);
        default: return mk(`${a} × ${b} = ?`, P, mulWrong(a, b), mulSteps(a, b));
      }
    }
    if (tier === 2) {
      switch (ri(r, 0, 4)) {
        case 0: return mk(`${a} × ⬜ = ${P}`, b, [b + 1, b - 1, a, P - a], [
          { text: `Pense na tabuada do ${a}: ${a} vezes quanto dá ${P}?` },
          { text: `${a} × ${b} = ${P}. ${bestTrick(a, b)}` },
          { text: `Também dá para dividir: ${P} ÷ ${a} = ${b}.` },
        ]);
        case 1: return whichFact(r, a, b);
        case 2: return mk(`${P} ÷ ${a} = ?`, b, [b + 1, b - 1, a, b + 2], divSteps(P, a, b));
        case 3: {
          const cs = range(2, 12).filter((c) => c !== a && c !== b && P % c === 0);
          if (!cs.length) return mk(`⬜ × ${b} = ${P}`, a, [a + 1, a - 1, b, a + 2], [
            { text: `Quantos grupos de ${b} formam ${P}? Use a tabuada do ${b}.` },
            { text: `${a} × ${b} = ${P}. ${bestTrick(a, b)}` },
          ]);
          const c = pickOf(r, cs), d = P / c;
          return mk(`${a} × ${b} = ${c} × ⬜`, d, [d + 1, d - 1, a, b, P - c], [
            { text: `Primeiro calcule o lado que está completo: ${a} × ${b} = ${P}.` },
            { text: `Agora: ${c} vezes quanto dá ${P}? ${c} × ${d} = ${P}. O número que falta é ${d}.` },
            { text: `O sinal = quer dizer que os dois lados valem o mesmo.` },
          ]);
        }
        default: return mk(`⬜ × ${b} = ${P}`, a, [a + 1, a - 1, b, a + 2], [
          { text: `Quantos grupos de ${b} formam ${P}? Use a tabuada do ${b}.` },
          { text: `${a} × ${b} = ${P}. ${bestTrick(a, b)}` },
        ]);
      }
    }
    switch (ri(r, 0, 3)) {
      case 0: return wordMul(r, a, b);
      case 1: return wordTwoStep(r, a, b);
      case 2: {
        const c = ri(r, 2, 9), d = ri(r, 2, 9), Q = c * d;
        return mk(`${a} × ${b} + ${c} × ${d} = ?`, P + Q, [P + Q + 10, P + Q - 10, P + Q + 1, a * b * c + d, P + c + d], [
          { text: "Primeiro as multiplicações, depois a soma." },
          { text: `${a} × ${b} = ${P} e ${c} × ${d} = ${Q}.` },
          { text: `${P} + ${Q} = ${P + Q}.` },
        ]);
      }
      default: return mk(`⚡ ${a} × ${b} = ?`, P, mulWrong(a, b), mulSteps(a, b));
    }
  },
  lesson: {
    goal: "Lembrar rápido de toda a tabuada do 1 ao 10, em qualquer ordem, e usá-la para resolver problemas.",
    cards: [
      {
        title: "A tabuada inteira",
        text: "Vamos revisar tudo o que você aprendeu no 2º ano. Na tábua, cada número é linha × coluna. Lembre: a ordem não muda o resultado, então 4 × 9 e 9 × 4 são a mesma casa.",
        html: gridHtml(),
      },
      {
        title: "Os truques em uma tabela",
        text: "×2: dobro. ×3: dobro e mais um. ×4: dobro do dobro. ×5: metade do ×10. ×6: ×5 e mais um. ×7: ×5 mais ×2. ×8: dobra três vezes. ×9: ×10 menos um. ×10: acrescenta zero.",
        examples: [{ show: "8 × 6: 6 → 12 → 24 → 48", say: "8 vezes 6: 6, 12, 24, 48" }, { show: "9 × 8 = 80 − 8 = 72", say: "9 vezes 8: 80 menos 8, 72" }],
      },
      {
        title: "Quando o número está escondido",
        text: "Em 6 × ⬜ = 42, pergunte: 6 vezes quanto dá 42? Recite a tabuada do 6 até achar 42: 6 × 7 = 42. O número escondido é 7.",
        examples: [{ show: "6 × ⬜ = 42 → 7", say: "6 vezes quanto é igual a 42? 7" }],
      },
      {
        title: "Vamos fazer juntos",
        text: "Tenho 5 caixas com 6 lápis e dei 4 lápis. Quantos ficaram? 1º passo: 5 × 6 = 30. 2º passo: 30 − 4 = 26. Ficaram 26 lápis.",
        html: groupsHtml(5, 6, "✏️"),
        examples: [{ show: "5 × 6 = 30; 30 − 4 = 26", say: "5 vezes 6, 30. 30 menos 4, 26" }],
      },
      {
        title: "Resumo",
        text: "Leia a conta, escolha o truque, responda. No problema, ache os grupos iguais: número de grupos × quanto tem em cada. Em contas com + e ×, faça primeiro a multiplicação.",
      },
    ],
    tip: "Brinque de “pingue-pongue”: alguém diz a conta, você responde rápido; depois troquem. Marque as que demoraram e treine só elas no dia seguinte.",
  },
};

const DIVISAO_3: TopicDef = {
  id: "m3_tab_divisao",
  name: "Divisão pela tabuada",
  op: "div",
  gen: (r, tier = 1) => {
    const d = ri(r, 2, 9), q = ri(r, 1, 10), D = d * q;
    if (tier === 1) {
      switch (ri(r, 0, 2)) {
        case 0: return mk(`${D} ÷ ${d} = ?`, q, [q + 1, q - 1, d, q + 2], divSteps(D, d, q), hint(`Pense: ${d} × ⬜ = ${D}`));
        case 1: {
          const e = pickOf(r, ["🍬", "🍓", "⭐", "🍪"]);
          return mk(`${D} doces para ${d} crianças, igualmente. Quanto para cada?`, q, [q + 1, q - 1, d, q + 2], [
            { text: `Repartir igualmente é dividir: ${D} ÷ ${d}. Dê um doce para cada criança, rodada por rodada, até acabar.` },
            ...divSteps(D, d, q).slice(1),
          ], `<div style="${CENTER};font-size:1.2rem;max-width:520px">${e.repeat(D)}</div>`);
        }
        default: return mk(`${d} × ${q} = ${D}. Então ${D} ÷ ${d} = ?`, q, [q + 1, q - 1, d, D], [
          { text: "A divisão é a conta inversa da multiplicação: ela desfaz o que a multiplicação fez." },
          { text: `Se ${d} grupos de ${q} dão ${D}, repartir ${D} em ${d} grupos dá ${q} em cada. ${D} ÷ ${d} = ${q}.`, html: D <= 100 ? groupsHtml(d, q, "🟠") : undefined },
        ]);
      }
    }
    if (tier === 2) {
      switch (ri(r, 0, 3)) {
        case 0: return mk(`${D} ÷ ${d} = ?`, q, [q + 1, q - 1, d, q + 2], divSteps(D, d, q));
        case 1: return mk(`⬜ ÷ ${d} = ${q}`, D, [D + d, D - d, d + q, D + 1], [
          { text: `Qual número, dividido por ${d}, dá ${q}? Desfaça a divisão com a multiplicação.` },
          { text: `${q} × ${d} = ${D}. Então ${D} ÷ ${d} = ${q}.` },
        ]);
        case 2: return mk(`${D} ÷ ⬜ = ${q}`, d, [d + 1, d - 1, q === d ? d + 2 : q, D - q], [
          { text: `${D} dividido por quanto dá ${q}? Pense: ${q} vezes quanto dá ${D}?` },
          { text: `${q} × ${d} = ${D}. Então ${D} ÷ ${d} = ${q}.` },
        ]);
        default: {
          const fact = `${d} × ${q} = ${D}`;
          const wrong = [[d, q + 1], [d, q - 1], [d + 1, q], [d - 1, q]]
            .filter(([x, y]) => x >= 1 && y >= 1)
            .map(([x, y]) => `${x} × ${y} = ${x * y}`);
          return {
            prompt: `Qual multiplicação resolve ${D} ÷ ${d}?`,
            speakPrompt: `Qual multiplicação resolve ${D} dividido por ${d}?`,
            answerText: fact,
            answer: q,
            wrong,
            steps: [
              { text: `Para dividir ${D} por ${d}, procure na tabuada do ${d} a conta que dá exatamente ${D}.` },
              { text: `${fact}, então ${D} ÷ ${d} = ${q}. As outras contas não dão ${D}.`, html: tableHtml(d) },
            ],
          };
        }
      }
    }
    switch (ri(r, 0, 2)) {
      case 0: return wordDiv(r, d, q);
      case 1: {
        const m = ri(r, 1, 5);
        return mk(`${D} figurinhas para ${d} amigos, igualmente. Cada um ganhou mais ${m}. Quantas cada um tem?`, q + m, [q, q + m + 1, q + m - 1, D + m], [
          { text: `1º passo — repartir: ${D} ÷ ${d} = ${q}. Cada amigo ficou com ${q}.` },
          { text: `2º passo — somar o que ganhou: ${q} + ${m} = ${q + m}.` },
          { text: `Confira a divisão com a tabuada: ${d} × ${q} = ${D}.` },
        ]);
      }
      default: return mk(`⚡ ${D} ÷ ${d} = ?`, q, [q + 1, q - 1, d, q + 2], divSteps(D, d, q));
    }
  },
  lesson: {
    goal: "Dividir usando a tabuada: para achar 56 ÷ 8, pensar “8 vezes quanto dá 56?”.",
    cards: [
      {
        title: "Dividir é repartir igualmente",
        text: "Temos 12 balas para 3 crianças. Damos uma para cada, de novo e de novo, até acabar. Cada criança fica com 4. Escrevemos 12 ÷ 3 = 4 e lemos “12 dividido por 3 é igual a 4”.",
        html: groupsHtml(3, 4, "🍬"),
        examples: [{ show: "12 ÷ 3 = 4", say: "12 dividido por 3 é igual a 4" }],
      },
      {
        title: "A divisão desfaz a multiplicação",
        text: "3 grupos de 4 dão 12: 3 × 4 = 12. Repartir 12 em 3 grupos dá 4: 12 ÷ 3 = 4. A multiplicação e a divisão são operações inversas: uma desfaz a outra.",
        examples: [{ show: "3 × 4 = 12 ⇄ 12 ÷ 3 = 4", say: "3 vezes 4 é 12. 12 dividido por 3 é 4" }],
      },
      {
        title: "O segredo: pergunte ao contrário",
        text: "Para 56 ÷ 8, pergunte: 8 vezes quanto dá 56? Recite a tabuada do 8: 8, 16, 24, 32, 40, 48, 56! Foi 8 × 7. Então 56 ÷ 8 = 7.",
        html: tableHtml(8),
        examples: [{ show: "56 ÷ 8 → 8 × 7 = 56 → 7", say: "56 dividido por 8: 8 vezes 7 é 56. A resposta é 7" }],
      },
      {
        title: "Uma família de contas",
        text: "Com três números você monta quatro contas: 6 × 7 = 42, 7 × 6 = 42, 42 ÷ 6 = 7 e 42 ÷ 7 = 6. Quem sabe uma, sabe as quatro!",
        examples: [{ show: "6 × 7 = 42 · 7 × 6 = 42 · 42 ÷ 6 = 7 · 42 ÷ 7 = 6", say: "6 vezes 7, 42. 7 vezes 6, 42. 42 dividido por 6, 7. 42 dividido por 7, 6" }],
      },
      {
        title: "Vamos fazer juntos",
        text: "Há 35 figurinhas em pacotes de 5. Quantos pacotes? Quantos grupos de 5 cabem em 35? 5 × 7 = 35, então são 7 pacotes. 35 ÷ 5 = 7.",
        html: groupsHtml(7, 5, "⭐"),
        examples: [{ show: "35 ÷ 5 = 7", say: "35 dividido por 5 é igual a 7" }],
      },
      {
        title: "Resumo",
        text: "1) Dividir é repartir igualmente ou ver quantos grupos cabem. 2) Para dividir, pense na multiplicação ao contrário. 3) Confira: quociente × divisor = o número que foi dividido.",
      },
    ],
    tip: "Em cada cartão da tabuada, escreva atrás as duas divisões da mesma família (6 × 7 = 42 → 42 ÷ 6 = 7 e 42 ÷ 7 = 6). Divida balas ou botões de verdade em grupos.",
  },
};

/** Fatos considerados difíceis (os últimos a serem decorados). */
const HARD: readonly [number, number][] = [
  [6, 6], [6, 7], [6, 8], [6, 9], [7, 7], [7, 8], [7, 9], [8, 8], [8, 9], [9, 9],
  [3, 7], [3, 8], [3, 9], [4, 6], [4, 7], [4, 8], [4, 9], [3, 6],
];

const DIFICEIS_3: TopicDef = {
  id: "m3_tab_dificeis",
  name: "Fatos difíceis da tabuada",
  op: "mul",
  gen: (r, tier = 1) => {
    const [x, y] = pickOf(r, HARD);
    const [a, b] = r() < 0.5 ? [x, y] : [y, x];
    const P = a * b;
    if (tier === 1) {
      const mode = a >= 6 ? ri(r, 0, 2) : 2;
      if (mode === 0) {
        // a = 5 + (a − 5): fileiras azuis = 5 × b, laranjas = (a − 5) × b
        return mk(`${a} × ${b} = ?`, P, mulWrong(a, b), [
          { text: `Quebre o ${a} em 5 + ${a - 5}. As fileiras azuis são 5 × ${b} = ${5 * b}; as laranjas, ${a - 5} × ${b} = ${(a - 5) * b}.`, html: arrayHtml(a, b, 5) },
          { text: `Junte: ${5 * b} + ${(a - 5) * b} = ${P}. Então ${a} × ${b} = ${P}.` },
          { text: `Diga em voz alta três vezes: “${a} vezes ${b}, ${P}”.` },
        ], arrayHtml(a, b, 5) + hint(`5 fileiras azuis e ${a - 5} laranjas`));
      }
      if (mode === 1) {
        return mk(`${a} × ${b} = 5 × ${b} + ⬜`, P - 5 * b, [5 * b, P, P - 5 * b + b, P - 5 * b - b], [
          { text: `${a} = 5 + ${a - 5}. Então ${a} × ${b} = 5 × ${b} + ${a - 5} × ${b}.`, html: arrayHtml(a, b, 5) },
          { text: `O que falta é ${a - 5} × ${b} = ${P - 5 * b}. Confira: ${5 * b} + ${P - 5 * b} = ${P}.` },
        ]);
      }
      return mk(`${a} × ${b} = ?`, P, mulWrong(a, b), mulSteps(a, b), arrayHtml(a, b));
    }
    if (tier === 2) {
      switch (ri(r, 0, 3)) {
        case 0: return mk(`${a} × ⬜ = ${P}`, b, [b + 1, b - 1, a, b + 2], [
          { text: `${a} vezes quanto dá ${P}? ${bestTrick(a, b)}` },
          { text: `O número que falta é ${b}: ${a} × ${b} = ${P}.` },
        ]);
        case 1: return mk(`${P} ÷ ${a} = ?`, b, [b + 1, b - 1, a, b + 2], divSteps(P, a, b));
        case 2: return whichFact(r, a, b);
        default: return mk(`${a} × ${b} = ?`, P, mulWrong(a, b), mulSteps(a, b));
      }
    }
    switch (ri(r, 0, 3)) {
      case 0: return mk(`⚡ ${a} × ${b} = ?`, P, mulWrong(a, b), mulSteps(a, b));
      case 1: return wordMul(r, a, b);
      case 2: {
        const [c, d] = pickOf(r, HARD.filter(([u, v]) => u * v !== P));
        const Q = c * d;
        const [hi, lo, hc, hd, lc, ld] = P > Q ? [P, Q, a, b, c, d] : [Q, P, c, d, a, b];
        return mk(`${hc} × ${hd} − ${lc} × ${ld} = ?`, hi - lo, [hi - lo + 1, hi - lo - 1, hi - lo + 10, hi + lo], [
          { text: "Primeiro as multiplicações, depois a subtração." },
          { text: `${hc} × ${hd} = ${hi} e ${lc} × ${ld} = ${lo}.` },
          { text: `${hi} − ${lo} = ${hi - lo}.` },
        ]);
      }
      default: return wordDiv(r, a, b);
    }
  },
  lesson: {
    goal: "Dominar as contas que mais confundem (6 × 7, 7 × 8, 8 × 9, 6 × 8…) com estratégias que funcionam sempre.",
    cards: [
      {
        title: "Quais são os fatos difíceis?",
        text: "Quase toda a tabuada fica fácil com os truques do 2, 5, 9 e 10. Sobram poucas contas que confundem: são as que juntam 6, 7 e 8. Hoje vamos atacá-las!",
        html: `<div style="${CENTER}">${chips(["6 × 6", "6 × 7", "6 × 8", "7 × 7", "7 × 8", "8 × 8", "3 × 7", "4 × 7", "4 × 8"], "#ffe9a8")}</div>`,
      },
      {
        title: "Estratégia 1: partir no 5",
        text: "7 × 8: as 7 fileiras viram 5 + 2. 5 × 8 = 40 (azul) e 2 × 8 = 16 (laranja). 40 + 16 = 56. Funciona com o 6, o 7 e o 8!",
        html: arrayHtml(7, 8, 5),
        examples: [{ show: "7 × 8 = 40 + 16 = 56", say: "7 vezes 8: 40 mais 16, 56" }, { show: "6 × 7 = 35 + 7 = 42", say: "6 vezes 7: 35 mais 7, 42" }],
      },
      {
        title: "Estratégia 2: dobrar",
        text: "Se um número é par, use o dobro. 6 × 8 é o dobro de 3 × 8: 24 + 24 = 48. 8 × 7 é o dobro de 4 × 7: 28 + 28 = 56.",
        examples: [{ show: "6 × 8 = 24 + 24 = 48", say: "6 vezes 8: 24 mais 24, 48" }, { show: "8 × 7 = 28 + 28 = 56", say: "8 vezes 7: 28 mais 28, 56" }],
      },
      {
        title: "Estratégia 3: vizinho conhecido",
        text: "Use uma conta que você já sabe e ajuste. 8 × 9 = 8 × 10 − 8 = 80 − 8 = 72. 7 × 7 = 7 × 6 + 7 = 42 + 7 = 49.",
        examples: [{ show: "8 × 9 = 80 − 8 = 72", say: "8 vezes 9: 80 menos 8, 72" }, { show: "7 × 7 = 42 + 7 = 49", say: "7 vezes 7: 42 mais 7, 49" }],
      },
      {
        title: "Frases para lembrar",
        text: "5, 6, 7, 8: 56 = 7 × 8. Seis vezes oito, quarenta e oito (as duas terminam em “oito”). Sete vezes sete, quarenta e nove: “7 e 7 dá 49, é bom que você prove”.",
        examples: [{ show: "56 = 7 × 8", say: "5, 6, 7, 8: 56 é 7 vezes 8" }, { show: "6 × 8 = 48", say: "6 vezes 8, 48" }],
      },
      {
        title: "Resumo",
        text: "Travou numa conta? Parta no 5, dobre ou use o vizinho. Depois de achar, diga a conta inteira em voz alta três vezes para guardar na memória.",
      },
    ],
    tip: "Escreva os fatos difíceis em papéis colados na geladeira ou no espelho. Cada vez que passar, leia em voz alta. Troque o papel de lugar quando já souber.",
  },
};

/* ---------------- 4º ano ---------------- */

const ONZE_DOZE_4: TopicDef = {
  id: "m4_tab_11e12",
  name: "Tabuada do 11 e do 12",
  op: "mul",
  gen: (r, tier = 1) => {
    const n = r() < 0.5 ? 11 : 12;
    const k = ri(r, 1, 12), p = n * k;
    const w = [p + n, p - n, p + 10, p - 10, p + 1];
    const steps = (): Step[] => [
      { text: `Truque: ${trick(n, k)}` },
      { text: `A ordem não muda: ${n} × ${k} = ${k} × ${n} = ${p}.`, html: tableHtml(n, 12) },
    ];
    if (tier === 1) {
      switch (ri(r, 0, 3)) {
        case 0: return mk(`${n} × ${k} = ?`, p, w, steps(), hint(`${n} × ${k} = 10 × ${k} + ${n - 10} × ${k}`));
        case 1: return mk(`${k} × ${n} = ?`, p, w, steps());
        case 2: {
          const s = ri(r, 0, 8);
          const terms = range(s + 1, s + 4).map((i) => i * n);
          return mk(`Conte de ${n} em ${n}: ${terms.slice(0, 3).join(", ")}, ?`, terms[3], [terms[3] + n, terms[3] + 1, terms[3] - 1, terms[3] + 10], [
            { text: `Cada número é o anterior mais ${n}: ${terms[2]} + ${n} = ${terms[3]}.` },
            { text: `Na tabuada: ${n} × ${s + 4} = ${terms[3]}.`, html: tableHtml(n, 12) },
          ], undefined, `Conte de ${n} em ${n}: ${terms.slice(0, 3).join(", ")}, qual é o próximo?`);
        }
        default: {
          const kk = ri(r, 2, 12);
          return mk(`Quantos ovos há em ${kk} dúzias?`, 12 * kk, [10 * kk, 12 * kk + 12, 12 * kk - 12, 12 + kk], [
            { text: `Uma dúzia são 12. ${kk} dúzias são ${kk} grupos de 12: ${kk} × 12.` },
            { text: trick(12, kk) },
          ], `<div style="${CENTER};font-size:1.6rem">🥚 × 12 = 1 dúzia</div>`);
        }
      }
    }
    if (tier === 2) {
      switch (ri(r, 0, 3)) {
        case 0: return mk(`${n} × ⬜ = ${p}`, k, [k + 1, k - 1, k + 2, n], [
          { text: `${n} vezes quanto dá ${p}? Use o truque: ${trick(n, k)}` },
          { text: `O número que falta é ${k}.`, html: tableHtml(n, 12) },
        ]);
        case 1: return mk(`${p} ÷ ${n} = ?`, k, [k + 1, k - 1, k + 2, n], divSteps(p, n, k));
        case 2: return mk(`⬜ × ${n} = ${p}`, k, [k + 1, k - 1, k + 2, n], [
          { text: `Quantos grupos de ${n} formam ${p}? É ${p} ÷ ${n}.` },
          { text: `${k} × ${n} = ${p}. ${trick(n, k)}` },
        ]);
        default: {
          const kk = ri(r, 2, 12);
          return mk(`Quantas dúzias há em ${12 * kk} ovos?`, kk, [kk + 1, kk - 1, kk + 2, 12 * kk - 12], [
            { text: `Cada dúzia tem 12. Quantos grupos de 12 cabem em ${12 * kk}? É ${12 * kk} ÷ 12.` },
            { text: `12 × ${kk} = ${12 * kk}, então são ${kk} dúzias.` },
          ]);
        }
      }
    }
    switch (ri(r, 0, 3)) {
      case 0: {
        const kk = ri(r, 2, 12);
        return mk(`Quantos meses há em ${kk} anos?`, 12 * kk, [10 * kk, 12 * kk + 12, 12 * kk - 12, 12 + kk], [
          { text: `Um ano tem 12 meses. ${kk} anos são ${kk} × 12.` },
          { text: trick(12, kk) },
        ]);
      }
      case 1: {
        const kk = ri(r, 2, 12);
        return mk(`Um torneio tem ${kk} times de 11 jogadores. Quantos jogadores?`, 11 * kk, [10 * kk, 11 * kk + 11, 11 * kk - 11, 11 + kk], [
          { text: `Cada time tem 11 jogadores: ${kk} times são ${kk} × 11.` },
          { text: trick(11, kk) },
        ]);
      }
      case 2: {
        const kk = ri(r, 2, 9), m = ri(r, 1, 11);
        return mk(`Comprei ${kk} dúzias de ovos e mais ${m}. Quantos ovos?`, 12 * kk + m, [12 * kk, 12 * kk + m + 12, 12 * kk + m - 1, 12 * kk + m + 1, 12 + kk + m], [
          { text: `1º passo — as dúzias: ${kk} × 12 = ${12 * kk}.` },
          { text: `2º passo — somar os ovos soltos: ${12 * kk} + ${m} = ${12 * kk + m}.` },
        ]);
      }
      default: return mk(`⚡ ${n} × ${k} = ?`, p, w, steps());
    }
  },
  lesson: {
    goal: "Saber a tabuada do 11 e do 12 até × 12, usando o 10 como apoio, e resolver problemas com dúzias e meses.",
    cards: [
      {
        title: "Por que o 11 e o 12?",
        text: "O 12 aparece muito: uma dúzia de ovos, 12 meses no ano, 12 horas no relógio. O 11 é o número de jogadores de um time de futebol. Vamos aprender as duas tabuadas até × 12.",
        html: `<div style="${CENTER}">${tableHtml(11, 12)}${tableHtml(12, 12)}</div>`,
      },
      {
        title: "O truque do 11",
        text: "11 vezes um número de 1 a 9: repita o algarismo! 11 × 3 = 33, 11 × 7 = 77. Depois use 11 = 10 + 1: 11 × 12 = 120 + 12 = 132.",
        examples: [{ show: "11 × 7 = 77", say: "11 vezes 7, 77" }, { show: "11 × 12 = 120 + 12 = 132", say: "11 vezes 12: 120 mais 12, 132" }],
      },
      {
        title: "O truque do 12",
        text: "12 é 10 + 2: faça vezes 10, faça o dobro e junte. 12 × 7 = 70 + 14 = 84. 12 × 12 = 120 + 24 = 144.",
        examples: [{ show: "12 × 7 = 70 + 14 = 84", say: "12 vezes 7: 70 mais 14, 84" }, { show: "12 × 12 = 144", say: "12 vezes 12, 144" }],
      },
      {
        title: "Vamos fazer juntos",
        text: "Quantos ovos há em 6 dúzias? Cada dúzia tem 12: 6 × 12. 10 × 6 = 60 e 2 × 6 = 12. 60 + 12 = 72 ovos. E ao contrário: 72 ovos são 72 ÷ 12 = 6 dúzias.",
        html: groupsHtml(6, 12, "🥚"),
        examples: [{ show: "6 × 12 = 72", say: "6 vezes 12, 72" }],
      },
      {
        title: "Resumo",
        text: "11 × um algarismo: repete o algarismo. 12 × um número: vezes 10 mais o dobro. Dúzia = 12, ano = 12 meses, time = 11 jogadores. Para dividir, pense na multiplicação ao contrário.",
      },
    ],
    tip: "Conte de 12 em 12 olhando o calendário (12 meses por ano) e de 11 em 11 em voz alta. Nas compras, transforme dúzias em unidades de cabeça.",
  },
};

const DEZ_CEM_4: TopicDef = {
  id: "m4_tab_x10",
  name: "× e ÷ por 10, 100 e 1.000",
  op: "mul",
  gen: (r, tier = 1) => {
    const pw = pickOf(r, [10, 100, 1000]);
    const zeros = String(pw).length - 1;
    const z = zeros === 1 ? "um zero" : zeros === 2 ? "dois zeros" : "três zeros";
    const a = pw === 1000 ? ri(r, 2, 9) : ri(r, 2, 99);
    const p = a * pw;
    const zw = (v: number) => [v * 10, v / 10, v * 100, v / 100];
    if (tier === 1) {
      const [x, y] = r() < 0.7 ? [a, pw] : [pw, a];
      return mk(`${fmt(x)} × ${fmt(y)} = ?`, p, zw(p), [
        { text: `Vezes ${fmt(pw)}: acrescente ${z} no fim do número. ${a} → ${fmt(p)}.` },
        { text: `Cada algarismo pula ${zeros === 1 ? "uma casa" : zeros === 2 ? "duas casas" : "três casas"} para a esquerda: ${a} unidades viram ${a} ${zeros === 1 ? "dezenas" : zeros === 2 ? "centenas" : "milhares"}.` },
        { text: `Conte os zeros da resposta com cuidado: ${fmt(pw)} tem ${z}.` },
      ]);
    }
    if (tier === 2) {
      if (r() < 0.6) {
        return mk(`${fmt(p)} ÷ ${fmt(pw)} = ?`, a, zw(a), [
          { text: `Dividir por ${fmt(pw)} desfaz o vezes ${fmt(pw)}: tire ${z} do fim. ${fmt(p)} → ${a}.` },
          { text: `Confira multiplicando: ${a} × ${fmt(pw)} = ${fmt(p)}.` },
        ]);
      }
      return mk(`${a} × ⬜ = ${fmt(p)}`, pw, [10, 100, 1000, 10000, 1], [
        { text: `Compare ${a} com ${fmt(p)}: apareceram ${z} no fim.` },
        { text: `Cada zero acrescentado é um vezes 10. ${z[0].toUpperCase() + z.slice(1)} → vezes ${fmt(pw)}.` },
      ]);
    }
    const b = ri(r, 2, 9), c = ri(r, 2, 9);
    switch (ri(r, 0, 3)) {
      case 0: return mk(`${b} × ${c * 10} = ?`, b * c * 10, [b * c, b * c * 100, b * c * 10 + 10, b * (c + 1) * 10], [
        { text: `${c * 10} = ${c} × 10. Então ${b} × ${c * 10} = ${b} × ${c} × 10.` },
        { text: `Tabuada: ${b} × ${c} = ${b * c}. ${bestTrick(b, c)}` },
        { text: `Acrescente o zero: ${b * c} × 10 = ${b * c * 10}.` },
      ]);
      case 1: return mk(`${b * 10} × ${c * 10} = ?`, b * c * 100, [b * c * 10, b * c * 1000, b * c * 100 + 100, (b + 1) * c * 100], [
        { text: `Separe a tabuada dos zeros: ${b} × ${c} = ${b * c}.` },
        { text: `Há dois zeros nos fatores (um em ${b * 10} e um em ${c * 10}). Acrescente os dois: ${fmt(b * c * 100)}.` },
      ]);
      case 2: return mk(`${fmt(b * c * 100)} ÷ ${b} = ?`, c * 100, [c * 10, c * 1000, (c + 1) * 100, b * 100], [
        { text: `${fmt(b * c * 100)} são ${b * c} centenas. ${b * c} ÷ ${b} = ${c} (pois ${b} × ${c} = ${b * c}).` },
        { text: `${c} centenas = ${c * 100}. Confira: ${b} × ${c * 100} = ${fmt(b * c * 100)}.` },
      ]);
      default: {
        const x = pickOf(r, CTX);
        return mk(`Cada ${x.c[0]} tem 100 ${x.i[1]}. ${quantos(x)} há em ${a} ${x.c[1]}?`, a * 100, [a * 10, a * 1000, a + 100, a * 100 + 100], [
          { text: `São ${a} grupos de 100: ${a} × 100.` },
          { text: `Vezes 100, acrescente dois zeros: ${a} → ${fmt(a * 100)}.` },
        ]);
      }
    }
  },
  lesson: {
    goal: "Multiplicar e dividir por 10, 100 e 1.000 de cabeça e usar a tabuada com números redondos (6 × 40, 30 × 50).",
    cards: [
      {
        title: "Vezes 10: tudo sobe uma casa",
        text: "Quando multiplicamos por 10, cada unidade vira uma dezena. Os algarismos pulam uma casa para a esquerda e um zero ocupa o lugar vazio. 23 × 10 = 230.",
        html: `<div style="${CENTER};font-size:1.5rem;font-weight:900">23 ➜ 23<span style="color:#c2410c">0</span></div>`,
        examples: [{ show: "23 × 10 = 230", say: "23 vezes 10, 230" }],
      },
      {
        title: "Vezes 100 e vezes 1.000",
        text: "Vezes 100 = dois zeros (dez vezes dez). Vezes 1.000 = três zeros. 7 × 100 = 700. 7 × 1.000 = 7.000. 45 × 100 = 4.500.",
        examples: [{ show: "45 × 100 = 4.500", say: "45 vezes 100, 4500" }, { show: "7 × 1.000 = 7.000", say: "7 vezes mil, 7000" }],
      },
      {
        title: "Dividir: tirar zeros",
        text: "Dividir por 10, 100 ou 1.000 desfaz a multiplicação: tiramos um, dois ou três zeros do fim. 3.600 ÷ 100 = 36. 5.000 ÷ 1.000 = 5.",
        examples: [{ show: "3.600 ÷ 100 = 36", say: "3600 dividido por 100, 36" }],
      },
      {
        title: "Tabuada com zeros",
        text: "6 × 40: 40 são 4 dezenas. 6 × 4 = 24, então são 24 dezenas = 240. Regra: faça a tabuada e depois acrescente todos os zeros. 30 × 50: 3 × 5 = 15, mais dois zeros: 1.500.",
        examples: [{ show: "6 × 40 = 240", say: "6 vezes 40, 240" }, { show: "30 × 50 = 1.500", say: "30 vezes 50, 1500" }],
      },
      {
        title: "Vamos fazer juntos",
        text: "Uma caixa tem 100 clipes. Quantos clipes há em 8 caixas? 8 × 100: acrescentamos dois zeros ao 8: 800 clipes. E 2.400 ÷ 8? São 24 centenas; 24 ÷ 8 = 3; resposta 300.",
        examples: [{ show: "8 × 100 = 800", say: "8 vezes 100, 800" }, { show: "2.400 ÷ 8 = 300", say: "2400 dividido por 8, 300" }],
      },
      {
        title: "Resumo",
        text: "× 10, × 100, × 1.000: acrescente 1, 2, 3 zeros. ÷ 10, ÷ 100, ÷ 1.000: tire 1, 2, 3 zeros. Com números redondos, faça a tabuada primeiro e cuide dos zeros depois.",
      },
    ],
    tip: "Use dinheiro de brinquedo: 10 notas de R$ 10 são R$ 100; 10 notas de R$ 100 são R$ 1.000. Escreva os números num quadro de ordens (milhar, centena, dezena, unidade) e veja os algarismos pularem de casa.",
  },
};

/* ---------------- 5º ano ---------------- */

const SQUARES = range(1, 12).map((n) => n * n);

const QUADRADOS_5: TopicDef = {
  id: "m5_tab_quadrados",
  name: "Quadrados perfeitos (1² a 12²)",
  op: "mul",
  gen: (r, tier = 1) => {
    const n = ri(r, 1, 12), s = n * n;
    const sw = [2 * n, (n + 1) * (n + 1), (n - 1) * (n - 1), s + n, s + 1];
    const sqSteps = (): Step[] => [
      { text: `${n}² (“${n} ao quadrado”) é ${n} × ${n}: o número vezes ele mesmo, não vezes 2.` },
      { text: `${n} × ${n} = ${s}. ${bestTrick(n, n)}`, html: arrayHtml(n, n) },
      { text: `É o número de bolinhas de um quadrado com ${n} de cada lado.` },
    ];
    if (tier === 1) {
      switch (ri(r, 0, 2)) {
        case 0: return mk(`${n}² = ?`, s, sw, sqSteps(), arrayHtml(n, n, 0, false));
        case 1: return mk(`${n} × ${n} = ?`, s, sw, sqSteps());
        default: return mk(`Quantas bolinhas tem este quadrado?`, s, sw, [
          { text: `O quadrado tem ${n} fileiras de ${n}: ${n} × ${n} = ${n}².` },
          ...sqSteps().slice(1, 2),
        ], arrayHtml(n, n, 0, false) + hint(`${n} de cada lado`));
      }
    }
    if (tier === 2) {
      switch (ri(r, 0, 2)) {
        case 0: {
          const p = r() < 0.5 ? `⬜² = ${s}` : `⬜ × ⬜ = ${s}`;
          return mk(p, n, [n + 1, n - 1, Math.round(s / 2), n + 2], [
            { text: `Qual número vezes ele mesmo dá ${s}? Teste os quadrados que você sabe.` },
            { text: `${n} × ${n} = ${s}, então o número é ${n}. Dizemos que ${n} é a raiz quadrada de ${s}.` },
          ], undefined, p.startsWith("⬜²") ? `Qual número ao quadrado é igual a ${s}?` : `Qual número vezes ele mesmo é igual a ${s}?`);
        }
        case 1: {
          const non = range(2, 150).filter((v) => !SQUARES.includes(v) && Math.abs(v - s) <= 6 && v !== s);
          return {
            prompt: "Qual destes é um quadrado perfeito?",
            answer: s,
            answerText: fmt(s),
            wrong: shuffleR(r, non).slice(0, 5).map(fmt),
            steps: [
              { text: "Quadrado perfeito é o resultado de um número vezes ele mesmo: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144." },
              { text: `${s} = ${n} × ${n}. Os outros números não são nenhum número vezes ele mesmo.`, html: arrayHtml(n, n) },
            ],
          };
        }
        default: {
          const x = pickOf(r, range(2, 140).filter((v) => !SQUARES.includes(v)));
          const lo = Math.floor(Math.sqrt(x));
          return {
            prompt: "Qual destes NÃO é um quadrado perfeito?",
            speakPrompt: "Qual destes não é um quadrado perfeito?",
            answer: x,
            answerText: fmt(x),
            wrong: shuffleR(r, SQUARES.filter((v) => v > 1 && Math.abs(v - x) <= 50)).slice(0, 5).map(fmt),
            steps: [
              { text: "Quadrados perfeitos: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144." },
              { text: `${x} fica entre ${lo}² = ${lo * lo} e ${lo + 1}² = ${(lo + 1) * (lo + 1)}. Nenhum número inteiro vezes ele mesmo dá ${x}.` },
            ],
          };
        }
      }
    }
    switch (ri(r, 0, 4)) {
      case 0: return mk(`Um quadrado tem lado de ${n} cm. Qual é a área em cm²?`, s, [4 * n, 2 * n, s + n, (n + 1) * (n + 1)], [
        { text: `A área de um quadrado é lado × lado: ${n} × ${n}.` },
        { text: `${n} × ${n} = ${s} cm². (Cuidado: ${4 * n} cm seria o perímetro, a volta toda.)`, html: arrayHtml(n, n) },
      ]);
      case 1: return mk(`Um quadrado tem área de ${s} cm². Quanto mede o lado em cm?`, n, [n + 1, n - 1, Math.round(s / 4), Math.round(s / 2)], [
        { text: `Lado × lado = ${s}. Qual número vezes ele mesmo dá ${s}?` },
        { text: `${n} × ${n} = ${s}, então o lado mede ${n} cm.` },
      ]);
      case 2: {
        const m = ri(r, 1, 12);
        return mk(`${n}² + ${m}² = ?`, s + m * m, [(n + m) * (n + m), 2 * n + 2 * m, s + m * m + 1, s + m * m - 1], [
          { text: `Calcule cada quadrado: ${n}² = ${s} e ${m}² = ${m * m}.` },
          { text: `Some: ${s} + ${m * m} = ${s + m * m}. (Não é (${n} + ${m})² = ${(n + m) * (n + m)}!)` },
        ]);
      }
      case 3: {
        const t = ri(r, 2, 9);
        return mk(`${t * 10}² = ?`, t * t * 100, [t * t * 10, t * t * 1000, t * 20, (t + 1) * (t + 1) * 100], [
          { text: `${t * 10}² = ${t * 10} × ${t * 10}. Faça ${t} × ${t} = ${t * t}.` },
          { text: `Há dois zeros nos fatores: acrescente dois zeros. ${fmt(t * t * 100)}.` },
        ]);
      }
      default: {
        const m = ri(r, 1, 12);
        const [hi, lo] = n === m ? [n + 1, n] : n > m ? [n, m] : [m, n];
        const v = hi * hi - lo * lo;
        return mk(`${hi}² − ${lo}² = ?`, v, [(hi - lo) * (hi - lo), v + 1, v - 1, 2 * hi - 2 * lo], [
          { text: `${hi}² = ${hi * hi} e ${lo}² = ${lo * lo}.` },
          { text: `${hi * hi} − ${lo * lo} = ${v}.` },
        ]);
      }
    }
  },
  lesson: {
    goal: "Saber os quadrados de 1 a 12 de cor e usá-los para calcular áreas e achar o lado de um quadrado.",
    cards: [
      {
        title: "Por que “ao quadrado”?",
        text: "4 × 4 forma um quadrado de bolinhas: 4 de cada lado. Por isso escrevemos 4² e lemos “4 ao quadrado”. O número pequeno lá em cima diz: multiplique o número por ele mesmo.",
        html: arrayHtml(4, 4),
        examples: [{ show: "4² = 4 × 4 = 16", say: "4 ao quadrado é 4 vezes 4, 16" }],
      },
      {
        title: "Cuidado com o erro clássico",
        text: "5² NÃO é 5 × 2 = 10! É 5 × 5 = 25. O expoente 2 diz quantas vezes o 5 aparece na multiplicação.",
        examples: [{ show: "5² = 5 × 5 = 25", say: "5 ao quadrado é 5 vezes 5, 25" }],
      },
      {
        title: "Os 12 quadrados perfeitos",
        text: "Estes números são quadrados perfeitos. Decore a lista: ela aparece em áreas, em frações e na raiz quadrada.",
        html: `<div style="${CENTER}">${chips(range(1, 12).map((n) => `${n}² = ${n * n}`), "#e7f1ff")}</div>`,
        examples: [{ show: "🔊 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144", say: "1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144" }],
      },
      {
        title: "Um padrão bonito",
        text: "De um quadrado para o próximo, somamos números ímpares: 1, depois + 3 = 4, + 5 = 9, + 7 = 16, + 9 = 25… Se esquecer um quadrado, parta do anterior.",
        examples: [{ show: "25 + 11 = 36", say: "25 mais 11, 36. 6 ao quadrado" }],
      },
      {
        title: "Vamos fazer juntos",
        text: "Um quadrado tem área de 49 cm². Quanto mede o lado? Procuramos o número que vezes ele mesmo dá 49: 7 × 7 = 49. O lado mede 7 cm. Isso se chama raiz quadrada.",
        html: arrayHtml(7, 7),
        examples: [{ show: "7 × 7 = 49 → lado 7 cm", say: "7 vezes 7, 49. O lado mede 7 centímetros" }],
      },
      {
        title: "Resumo",
        text: "n² = n × n. Área do quadrado = lado × lado. Para achar o lado, procure o número que vezes ele mesmo dá a área. Com dezenas: 30² = 3² com dois zeros = 900.",
      },
    ],
    tip: "Desenhe os quadrados em papel quadriculado (1×1 até 12×12) e escreva a área dentro. Recite a lista 1, 4, 9, 16… como se fosse a tabuada.",
  },
};

const RELAMPAGO_5: TopicDef = {
  id: "m5_tab_relampago",
  name: "Tabuada relâmpago (× e ÷ até 12)",
  op: "mul",
  gen: (r, tier = 1) => {
    const a = ri(r, 2, 12), b = ri(r, 2, 12), P = a * b;
    if (tier === 1) return mk(`⚡ ${a} × ${b} = ?`, P, mulWrong(a, b), mulSteps(a, b));
    if (tier === 2) {
      switch (ri(r, 0, 2)) {
        case 0: return mk(`⚡ ${P} ÷ ${a} = ?`, b, [b + 1, b - 1, a, b + 2], divSteps(P, a, b));
        case 1: return mk(`${a} × ⬜ = ${P}`, b, [b + 1, b - 1, a, b + 2], [
          { text: `${a} vezes quanto dá ${P}? Isso é ${P} ÷ ${a}.` },
          { text: `${a} × ${b} = ${P}. ${bestTrick(a, b)}` },
        ]);
        default: return mk(`${P} ÷ ⬜ = ${a}`, b, [b + 1, b - 1, a === b ? b + 2 : a, P - a], [
          { text: `${P} dividido por quanto dá ${a}? Pense: ${a} vezes quanto dá ${P}?` },
          { text: `${a} × ${b} = ${P}, então ${P} ÷ ${b} = ${a}.` },
        ]);
      }
    }
    switch (ri(r, 0, 3)) {
      case 0: {
        const c = pickOf(r, range(2, 12).filter((v) => P % v === 0 && v !== a && v !== b));
        if (!c) return mk(`⚡ ${a} × ${b} = ?`, P, mulWrong(a, b), mulSteps(a, b));
        return mk(`${a} × ${b} ÷ ${c} = ?`, P / c, [P / c + 1, P / c - 1, P, P / c + c], [
          { text: `Da esquerda para a direita: primeiro ${a} × ${b} = ${P}.` },
          { text: `Depois ${P} ÷ ${c} = ${P / c}, porque ${c} × ${P / c} = ${P}.` },
        ]);
      }
      case 1: {
        const c = ri(r, 2, 12), d = ri(r, 2, 12), Q = c * d;
        if (Q === P) return mk(`⚡ ${a} × ${b} = ?`, P, mulWrong(a, b), mulSteps(a, b));
        const [hi, lo, s1, s2] = P > Q ? [P, Q, `${a} × ${b}`, `${c} × ${d}`] : [Q, P, `${c} × ${d}`, `${a} × ${b}`];
        return mk(`${s1} − ${s2} = ?`, hi - lo, [hi - lo + 1, hi - lo - 1, hi - lo + 10, hi + lo], [
          { text: "Primeiro as multiplicações, depois a subtração." },
          { text: `${s1} = ${hi} e ${s2} = ${lo}. ${hi} − ${lo} = ${hi - lo}.` },
        ]);
      }
      case 2: return wordDiv(r, a, b);
      default: return wordTwoStep(r, a, b);
    }
  },
  lesson: {
    goal: "Responder em poucos segundos qualquer conta de × e ÷ até 12 × 12 e encadear duas operações.",
    cards: [
      {
        title: "Por que treinar a velocidade?",
        text: "Frações, porcentagens e equações usam a tabuada o tempo todo. Quem responde 8 × 7 sem pensar sobra cabeça para o resto do problema. Meta: responder em até 3 segundos.",
      },
      {
        title: "Multiplicar e dividir juntos",
        text: "Cada conta de vezes traz duas de dividir. 9 × 12 = 108, então 108 ÷ 9 = 12 e 108 ÷ 12 = 9. Treine as famílias inteiras.",
        examples: [{ show: "9 × 12 = 108 · 108 ÷ 9 = 12 · 108 ÷ 12 = 9", say: "9 vezes 12, 108. 108 dividido por 9, 12. 108 dividido por 12, 9" }],
      },
      {
        title: "Ordem das operações",
        text: "Em 6 × 8 ÷ 4, faça da esquerda para a direita: 6 × 8 = 48; 48 ÷ 4 = 12. Em 7 × 8 − 6 × 9, as multiplicações vêm antes: 56 − 54 = 2.",
        examples: [{ show: "6 × 8 ÷ 4 = 12", say: "6 vezes 8 dividido por 4, 12" }, { show: "7 × 8 − 6 × 9 = 2", say: "7 vezes 8 menos 6 vezes 9, 2" }],
      },
      {
        title: "Vamos fazer juntos",
        text: "84 ÷ 7 = ? Pergunte: 7 vezes quanto dá 84? 7 × 10 = 70; faltam 14, que é 7 × 2. Então 7 × 12 = 84 e 84 ÷ 7 = 12.",
        examples: [{ show: "84 ÷ 7 = 12", say: "84 dividido por 7, 12" }],
      },
      {
        title: "Resumo",
        text: "Divisão = multiplicação ao contrário. Contas encadeadas: multiplicação e divisão antes de + e −, da esquerda para a direita. Se demorar, use um vizinho: 7 × 12 = 7 × 10 + 7 × 2.",
      },
    ],
    tip: "Cronometre 1 minuto e veja quantas contas acerta; anote o recorde. Repita 3 vezes por semana tentando bater o próprio recorde.",
  },
};

/* ---------------- 6º ano ---------------- */

const divisorsOf = (N: number) => range(1, N).filter((d) => N % d === 0);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const COMPOSITE = [12, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60, 63, 64, 70, 72, 80, 84, 90, 96];

const MULTIPLOS_6: TopicDef = {
  id: "m6_tab_multiplos",
  name: "Múltiplos e divisores pela tabuada",
  op: "div",
  gen: (r, tier = 1) => {
    const n = ri(r, 2, 12);
    if (tier === 1) {
      switch (ri(r, 0, 2)) {
        case 0: {
          const m = n * ri(r, 2, 9);
          const wrong = [m + 1, m - 1, m + 2, m - 2, m + 3, m - 3].filter((v) => v % n !== 0);
          return mk(`Qual destes é múltiplo de ${n}?`, m, wrong, [
            { text: `Múltiplos de ${n} são os resultados da tabuada do ${n}: ${range(1, 10).map((k) => k * n).join(", ")}…`, html: tableHtml(n) },
            { text: `${m} = ${n} × ${m / n}, então ${m} é múltiplo de ${n}. Os outros não estão na tabuada do ${n}: a divisão por ${n} deixa resto.` },
          ]);
        }
        case 1: {
          const N = pickOf(r, COMPOSITE);
          const ds = divisorsOf(N).filter((d) => d > 1 && d < N);
          const d = pickOf(r, ds);
          const wrong = range(2, 13).filter((v) => N % v !== 0);
          return mk(`Qual destes é divisor de ${N}?`, d, wrong, [
            { text: `Um divisor de ${N} divide ${N} sem deixar resto: ${N} ÷ ${d} = ${N / d}, porque ${d} × ${N / d} = ${N}.` },
            { text: `Os divisores de ${N} são: ${divisorsOf(N).join(", ")}. Os outros números deixam resto.` },
          ]);
        }
        default: {
          const k = ri(r, 2, 9);
          const X = n * k + ri(r, 1, n - 1);
          const ans = n * (k + 1);
          return mk(`Qual é o primeiro múltiplo de ${n} depois de ${X}?`, ans, [ans - n, ans + n, X + 1, ans + 1].filter((v) => v !== ans && v % n !== 0 || v === ans - n || v === ans + n), [
            { text: `Conte na tabuada do ${n}: … ${n * k}, ${ans}, ${ans + n}…` },
            { text: `${n * k} vem antes de ${X}; o próximo é ${n} × ${k + 1} = ${ans}.` },
          ]);
        }
      }
    }
    if (tier === 2) {
      switch (ri(r, 0, 2)) {
        case 0: {
          const N = pickOf(r, COMPOSITE);
          const x = pickOf(r, range(2, 12).filter((v) => N % v !== 0));
          return {
            prompt: `Qual destes NÃO é divisor de ${N}?`,
            speakPrompt: `Qual destes não é divisor de ${N}?`,
            answer: x,
            answerText: fmt(x),
            wrong: divisorsOf(N).filter((d) => d > 1 && d < N && d <= 30).map(fmt),
            steps: [
              { text: `Divisores de ${N}: ${divisorsOf(N).join(", ")}. Cada um aparece numa conta da tabuada que dá ${N}.` },
              { text: `${N} ÷ ${x} não é exato: ${x} × ${Math.floor(N / x)} = ${x * Math.floor(N / x)} e sobra ${N % x}.` },
            ],
          };
        }
        case 1: {
          const N = ri(r, 6, 60);
          const ds = divisorsOf(N);
          const pairs: string[] = [];
          for (const d of ds) if (d * d <= N) pairs.push(`${d} × ${N / d}`);
          return mk(`Quantos divisores tem o número ${N}?`, ds.length, [ds.length + 1, ds.length - 1, ds.length + 2, ds.length - 2, pairs.length], [
            { text: `Procure as contas que dão ${N}, aos pares: ${pairs.join(", ")}.` },
            { text: `Cada par dá dois divisores${Math.sqrt(N) % 1 === 0 ? ` (o ${Math.sqrt(N)} × ${Math.sqrt(N)} dá só um)` : ""}: ${ds.join(", ")}. São ${ds.length}.` },
          ]);
        }
        default: {
          const X = ri(r, 3 * n, 10 * n);
          const ans = X % n === 0 ? X - n : X - (X % n);
          return mk(`Qual é o maior múltiplo de ${n} menor que ${X}?`, ans, [ans + n, ans - n, X - 1, ans + 1].filter((v) => v % n === 0 || v === X - 1), [
            { text: `Desça pela tabuada do ${n} a partir de ${X}: o primeiro múltiplo abaixo de ${X} é ${ans} = ${n} × ${ans / n}.` },
            { text: `${ans + n} já é ${ans + n >= X ? (ans + n === X ? "igual a" : "maior que") : "menor que"} ${X}.` },
          ]);
        }
      }
    }
    const a = ri(r, 2, 12);
    let b = ri(r, 2, 12);
    if (b === a) b = a === 12 ? 9 : a + 1;
    const l = (a * b) / gcd(a, b), g = gcd(a, b);
    switch (ri(r, 0, 3)) {
      case 0: return mk(`Qual é o MMC de ${a} e ${b}?`, l, [a * b === l ? l + Math.max(a, b) : a * b, l + a, g, Math.max(a, b)].filter((v) => v !== l), [
        { text: `MMC é o menor múltiplo comum (sem contar o zero). Múltiplos de ${a}: ${range(1, l / a + 1).map((k) => k * a).join(", ")}…` },
        { text: `Múltiplos de ${b}: ${range(1, l / b + 1).map((k) => k * b).join(", ")}… O primeiro que aparece nas duas listas é ${l}.` },
      ], undefined, `Qual é o mínimo múltiplo comum de ${a} e ${b}?`);
      case 1: {
        const x = ri(r, 1, 6) * a, y = ri(r, 1, 6) * b;
        if (x === y) return mk(`Qual é o MMC de ${a} e ${b}?`, l, [a * b === l ? l + a : a * b, g, Math.max(a, b)], [
          { text: `Liste os múltiplos de ${a} e de ${b}; o primeiro em comum é ${l}.` },
        ], undefined, `Qual é o mínimo múltiplo comum de ${a} e ${b}?`);
        const G = gcd(x, y);
        return mk(`Qual é o MDC de ${x} e ${y}?`, G, [G * 2, Math.min(x, y), G > 1 ? G - 1 : 3, G + 1, 1].filter((v) => x % v !== 0 || y % v !== 0 || v === 1 && G !== 1), [
          { text: `MDC é o maior divisor comum. Divisores de ${x}: ${divisorsOf(x).join(", ")}.` },
          { text: `Divisores de ${y}: ${divisorsOf(y).join(", ")}. O maior que está nas duas listas é ${G}.` },
        ], undefined, `Qual é o máximo divisor comum de ${x} e ${y}?`);
      }
      case 2: return mk(`Daqui a quantos segundos piscam juntas de novo?`, l, [a * b === l ? l + a : a * b, l + Math.min(a, b), Math.max(a, b), a + b].filter((v) => v !== l), [
        { text: `Uma luz pisca nos múltiplos de ${a}: ${range(1, l / a).map((k) => k * a).join(", ")}…` },
        { text: `A outra, nos múltiplos de ${b}: ${range(1, l / b).map((k) => k * b).join(", ")}… Juntas de novo no menor múltiplo comum: ${l}.` },
      ], readingBox(`💡 Duas luzes piscaram juntas agora. Uma pisca a cada <b>${a} segundos</b> e a outra a cada <b>${b} segundos</b>.`),
      `Duas luzes piscaram juntas agora. Uma pisca a cada ${a} segundos e a outra a cada ${b} segundos. Daqui a quantos segundos piscam juntas de novo?`);
      default: {
        const x = ri(r, 2, 6) * a, y = ri(r, 2, 6) * b;
        const G = gcd(x, y);
        const story = `Quero montar kits iguais com ${x} lápis e ${y} borrachas, usando tudo, sem sobrar nada.`;
        return mk(`Qual é o maior número de kits que dá para montar?`, G, [x + y, Math.min(x, y), G * 2, G + 1, G - 1].filter((v) => v !== G && (x % v !== 0 || y % v !== 0 || v < G)).filter((v) => v === Math.min(x, y) || v === x + y || x % v !== 0 || y % v !== 0), [
          { text: `O número de kits precisa dividir ${x} e também ${y}: é um divisor comum. Queremos o maior: o MDC.` },
          { text: `Divisores de ${x}: ${divisorsOf(x).join(", ")}. Divisores de ${y}: ${divisorsOf(y).join(", ")}. MDC = ${G}.` },
          { text: `Cada kit fica com ${x / G} ${x / G === 1 ? "lápis" : "lápis"} e ${y / G} ${y / G === 1 ? "borracha" : "borrachas"}.` },
        ], readingBox(`✏️ ${story}`), `${story} Qual é o maior número de kits que dá para montar?`);
      }
    }
  },
  lesson: {
    goal: "Reconhecer múltiplos e divisores usando a tabuada e calcular MMC e MDC de números pequenos.",
    cards: [
      {
        title: "Múltiplos: a tabuada continua",
        text: "Os múltiplos de 6 são os resultados da tabuada do 6, sem parar: 0, 6, 12, 18, 24, 30… Um número é múltiplo de 6 quando 6 × algum número inteiro dá ele.",
        examples: [{ show: "Múltiplos de 6: 6, 12, 18, 24, 30, 36…", say: "Múltiplos de 6: 6, 12, 18, 24, 30, 36" }],
      },
      {
        title: "Divisores: a tabuada ao contrário",
        text: "Divisor de 24 é um número que divide 24 sem sobrar nada. Procure as contas que dão 24: 1 × 24, 2 × 12, 3 × 8, 4 × 6. Divisores de 24: 1, 2, 3, 4, 6, 8, 12, 24.",
        examples: [{ show: "24 = 1 × 24 = 2 × 12 = 3 × 8 = 4 × 6", say: "24 é 1 vezes 24, 2 vezes 12, 3 vezes 8 e 4 vezes 6" }],
      },
      {
        title: "Uma frase, dois jeitos",
        text: "“24 é múltiplo de 6” e “6 é divisor de 24” dizem a mesma coisa: 6 × 4 = 24. Atalhos: múltiplos de 2 são pares; de 5 terminam em 0 ou 5; de 10 terminam em 0.",
      },
      {
        title: "MMC: o primeiro encontro",
        text: "Mínimo múltiplo comum de 4 e 6: liste os múltiplos. 4: 4, 8, 12, 16… 6: 6, 12, 18… O primeiro que aparece nas duas listas é 12. MMC(4, 6) = 12.",
        examples: [{ show: "MMC(4, 6) = 12", say: "O mínimo múltiplo comum de 4 e 6 é 12" }],
      },
      {
        title: "MDC: o maior divisor em comum",
        text: "Máximo divisor comum de 12 e 18. Divisores de 12: 1, 2, 3, 4, 6, 12. De 18: 1, 2, 3, 6, 9, 18. O maior que está nas duas é 6. MDC(12, 18) = 6.",
        examples: [{ show: "MDC(12, 18) = 6", say: "O máximo divisor comum de 12 e 18 é 6" }],
      },
      {
        title: "Vamos fazer juntos",
        text: "Um ônibus passa a cada 6 minutos, outro a cada 8. Saíram juntos agora. Quando se encontram de novo? Múltiplos de 6: 6, 12, 18, 24. De 8: 8, 16, 24. Em 24 minutos: é o MMC!",
        examples: [{ show: "MMC(6, 8) = 24", say: "O mínimo múltiplo comum de 6 e 8 é 24" }],
      },
      {
        title: "Resumo",
        text: "Múltiplo: está na tabuada do número. Divisor: divide sem resto. “Quando acontece junto de novo?” → MMC. “Maior grupo igual, sem sobrar?” → MDC.",
      },
    ],
    tip: "Escolha um número do dia (por exemplo 36) e descubra todos os divisores dele em pares. Para o MMC, escreva as listas de múltiplos lado a lado e circule o primeiro em comum.",
  },
};

const MENTAL_6: TopicDef = {
  id: "m6_tab_mental",
  name: "Cálculo mental com a tabuada",
  op: "mul",
  gen: (r, tier = 1) => {
    const a = ri(r, 2, 9), b = ri(r, 2, 9), P = a * b;
    if (tier === 1) {
      switch (ri(r, 0, 3)) {
        case 0: return mk(`${a} × ${b * 10} = ?`, P * 10, [P, P * 100, P * 10 + 10, a * (b + 1) * 10], [
          { text: `${b * 10} são ${b} dezenas. ${a} × ${b} = ${P}, então são ${P} dezenas.` },
          { text: `${P} dezenas = ${P * 10}.` },
        ]);
        case 1: return mk(`${a * 10} × ${b * 10} = ?`, P * 100, [P * 10, P * 1000, P * 100 + 100, (a + 1) * b * 100], [
          { text: `Tabuada primeiro: ${a} × ${b} = ${P}.` },
          { text: `Depois os zeros: um do ${a * 10} e um do ${b * 10}. ${P} com dois zeros = ${fmt(P * 100)}.` },
        ]);
        case 2: return mk(`${fmt(P * 10)} ÷ ${a} = ?`, b * 10, [b, b * 100, (b + 1) * 10, a * 10], [
          { text: `${fmt(P * 10)} são ${P} dezenas. ${P} ÷ ${a} = ${b}, porque ${a} × ${b} = ${P}.` },
          { text: `${b} dezenas = ${b * 10}. Confira: ${a} × ${b * 10} = ${fmt(P * 10)}.` },
        ]);
        default: return mk(`${a} × ${b * 100} = ?`, P * 100, [P * 10, P * 1000, (a + 1) * b * 100, P * 100 + 100], [
          { text: `${b * 100} são ${b} centenas. ${a} × ${b} = ${P}.` },
          { text: `${P} centenas = ${fmt(P * 100)}.` },
        ]);
      }
    }
    if (tier === 2) {
      switch (ri(r, 0, 3)) {
        case 0: {
          const c = ri(r, 11, 19);
          const u = c - 10;
          return mk(`${c} × ${a} = ?`, c * a, [10 * a + u, c * a + 10, c * a - 10, c * a + a], [
            { text: `Quebre o ${c} em 10 + ${u}.` },
            { text: `10 × ${a} = ${10 * a} e ${u} × ${a} = ${u * a}.` },
            { text: `Junte: ${10 * a} + ${u * a} = ${c * a}.` },
          ], hint(`${c} = 10 + ${u}`));
        }
        case 1: {
          const k = ri(r, 2, 12);
          return mk(`25 × ${4 * k} = ?`, 100 * k, [25 * k, 100 * k + 25, 10 * k, 100 * k - 100], [
            { text: `25 × 4 = 100. Então troque ${4 * k} por 4 × ${k}.` },
            { text: `25 × 4 × ${k} = 100 × ${k} = ${fmt(100 * k)}.` },
          ]);
        }
        case 2: return mk(`${fmt(P * 100)} ÷ ${a * 10} = ?`, b * 10, [b, b * 100, (b + 1) * 10, a * 10], [
          { text: `Corte um zero dos dois números: ${fmt(P * 100)} ÷ ${a * 10} dá o mesmo que ${fmt(P * 10)} ÷ ${a}.` },
          { text: `${P} ÷ ${a} = ${b}; com o zero que sobrou: ${b * 10}. Confira: ${a * 10} × ${b * 10} = ${fmt(P * 100)}.` },
        ]);
        default: return mk(`⬜ × ${b * 10} = ${fmt(P * 10)}`, a, [a + 1, a - 1, a * 10, b], [
          { text: `${b * 10} vezes quanto dá ${fmt(P * 10)}? Tire o zero dos dois: ${b} × ⬜ = ${P}.` },
          { text: `${a} × ${b} = ${P}, então o número é ${a}.` },
        ]);
      }
    }
    switch (ri(r, 0, 3)) {
      case 0: {
        const c = ri(r, 2, 12);
        return mk(`99 × ${c} = ?`, 99 * c, [100 * c, 99 * c + 1, 99 * c - 10, 90 * c], [
          { text: `99 = 100 − 1. Então 99 × ${c} = 100 × ${c} − ${c}.` },
          { text: `${fmt(100 * c)} − ${c} = ${fmt(99 * c)}.` },
        ], undefined, `99 vezes ${c} é igual a quanto?`);
      }
      case 1: {
        const [x, y] = r() < 0.5 ? [4, 25] : [2, 50];
        return mk(`${x} × ${a} × ${y} = ?`, 100 * a, [10 * a, 1000 * a, 100 * a + x, 100 * (a + 1)], [
          { text: `A ordem não muda o resultado. Junte primeiro ${x} × ${y} = 100.` },
          { text: `Depois 100 × ${a} = ${100 * a}.` },
        ]);
      }
      case 2: {
        const price = pickOf(r, [12, 15, 25, 30, 40, 50]);
        const item = pickOf(r, ["caderno", "livro", "brinquedo", "estojo"]);
        return mk(`Um ${item} custa R$ ${price}. Quanto custam ${a}?`, price * a, [price * a + price, price * a - price, price + a, price * a + 10], [
          { text: `São ${a} vezes R$ ${price}: ${a} × ${price}.` },
          { text: price % 10 === 0
            ? `${a} × ${price / 10} = ${a * price / 10}; com o zero: ${price * a}. Custam R$ ${price * a}.`
            : `${price} = ${price - price % 10} + ${price % 10}: ${a} × ${price - price % 10} = ${a * (price - price % 10)} e ${a} × ${price % 10} = ${a * (price % 10)}. Total: R$ ${price * a}.` },
        ], undefined, `Um ${item} custa ${price} reais. Quanto custam ${a}?`);
      }
      default: {
        const c = pickOf(r, [19, 29, 39, 49]);
        return mk(`${c} × ${a} = ?`, c * a, [(c + 1) * a, c * a + 1, c * a - 10, c * a + 10], [
          { text: `${c} = ${c + 1} − 1. Então ${c} × ${a} = ${c + 1} × ${a} − ${a}.` },
          { text: `${c + 1} × ${a} = ${(c + 1) * a}; menos ${a}: ${c * a}.` },
        ]);
      }
    }
  },
  lesson: {
    goal: "Fazer contas grandes de cabeça usando a tabuada: números redondos, decomposição e compensação.",
    cards: [
      {
        title: "A tabuada é a base",
        text: "Contas como 7 × 80 ou 4.200 ÷ 6 parecem grandes, mas escondem uma conta da tabuada. 7 × 80 = 7 × 8 dezenas = 56 dezenas = 560.",
        examples: [{ show: "7 × 80 = 560", say: "7 vezes 80, 560" }, { show: "4.200 ÷ 6 = 700", say: "4200 dividido por 6, 700" }],
      },
      {
        title: "Decompor",
        text: "Quebre um número em partes fáceis e multiplique cada parte. 14 × 6 = 10 × 6 + 4 × 6 = 60 + 24 = 84. Funciona sempre: é a propriedade distributiva.",
        examples: [{ show: "14 × 6 = 60 + 24 = 84", say: "14 vezes 6: 60 mais 24, 84" }],
      },
      {
        title: "Compensar",
        text: "Perto de um número redondo? Arredonde e depois corrija. 99 × 7 = 100 × 7 − 7 = 693. 29 × 4 = 30 × 4 − 4 = 116.",
        examples: [{ show: "99 × 7 = 700 − 7 = 693", say: "99 vezes 7: 700 menos 7, 693" }],
      },
      {
        title: "Pares amigos",
        text: "Alguns pares dão números redondos: 4 × 25 = 100, 2 × 50 = 100, 5 × 20 = 100. Em 4 × 9 × 25, junte 4 × 25 = 100 primeiro: 100 × 9 = 900.",
        examples: [{ show: "4 × 9 × 25 = 900", say: "4 vezes 9 vezes 25, 900" }],
      },
      {
        title: "Vamos fazer juntos",
        text: "Um caderno custa R$ 15. Quanto custam 6? 6 × 15 = 6 × 10 + 6 × 5 = 60 + 30 = 90. Custam R$ 90.",
        examples: [{ show: "6 × 15 = 90", say: "6 vezes 15, 90" }],
      },
      {
        title: "Resumo",
        text: "1) Ache a tabuada escondida e cuide dos zeros. 2) Decomponha: 10 + o resto. 3) Compense: arredonde e corrija. 4) Use pares amigos que dão 100.",
      },
    ],
    tip: "No mercado, calcule de cabeça o preço de vários itens iguais antes de chegar ao caixa e confira depois na nota.",
  },
};

export const TABUADA_TOPICS: Record<number, TopicDef[]> = {
  2: [...ORDER.map((n) => TABUADA_DO[n]), MIXED_2],
  3: [REVISAO_3, DIVISAO_3, DIFICEIS_3],
  4: [ONZE_DOZE_4, DEZ_CEM_4],
  5: [QUADRADOS_5, RELAMPAGO_5],
  6: [MULTIPLOS_6, MENTAL_6],
};
