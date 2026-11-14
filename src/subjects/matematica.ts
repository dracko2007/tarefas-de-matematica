// matematica.ts — Matemática（算数）: currículo por série — números, contas armadas, tabuada e as fases adaptativas
import { type GenCore, type Lesson, type LessonCard, type Op, type Step, type TopicDef, colCalc, dots, fmt, pickOf, type Rnd } from "../core";
import { NUMEROS_TOPICS } from "./numerosSeries";
import { TABUADA_TOPICS } from "./tabuada";

/* ------------- construtores de passos ------------- */

const OPCH: Record<Op, "+" | "-" | "×" | "÷"> = { add: "+", sub: "-", mul: "×", div: "÷" };

function addSubSteps(a: number, b: number, op: "add" | "sub"): Step[] {
  const res = op === "add" ? a + b : a - b;
  const as = String(a), bs = String(b), rs = String(res);
  const digits = Math.max(as.length, bs.length, rs.length);
  const steps: Step[] = [];

  steps.push({
    // Para somas/subtrações de 1 dígito (1º ano), a "conta armada" com
    // unidades/dezenas/centenas é jargão fora de lugar — só faz sentido
    // explicar alinhamento de colunas quando há mais de 1 dígito.
    text: digits <= 1
      ? `${op === "add" ? "Some" : "Subtraia"} os dois números.`
      : `Comece alinhando as unidades, dezenas e centenas à direita.`,
    html: colCalc(as, bs, OPCH[op]),
  });

  const carries: string[] = new Array(digits + 1).fill(" ");
  const borrow: Record<number, { ten?: boolean; cut?: string }> = {};
  let carry = 0;
  for (let col = 0; col < digits; col++) {
    const da = +as[as.length - 1 - col] || 0;
    const db = +bs[bs.length - 1 - col] || 0;
    const colName = col === 0 ? "unidades" : col === 1 ? "dezenas" : col === 2 ? "centenas" : `milhares`;

    if (op === "add") {
      const sum = da + db + carry;
      const write = sum % 10;
      const nextCarry = Math.floor(sum / 10);
      let t = `Coluna das ${colName}: ${da} + ${db}${carry ? ` + ${carry} (do vai-um)` : ""} = ${sum}.`;
      if (nextCarry) {
        t += ` Escreva ${write} e "vai ${nextCarry}" para a próxima coluna.`;
        if (col + 1 <= digits) carries[digits - 1 - col] = String(nextCarry); // acima da PRÓXIMA coluna (era 1 posição à esquerda)
      } else {
        t += ` Escreva ${write}.`;
      }
      carry = nextCarry;
      steps.push({
        text: t,
        html: colCalc(as, bs, "+", partialResult(rs, col), col, [...carries]),
      });
    } else {
      let curA = da - carry;
      const startCarry = carry;
      let borrowText = "";
      if (curA < db) {
        const before = curA;
        curA += 10;
        carry = 1;
        borrowText = ` Como ${before} é menor que ${db}, pedimos 1 emprestado (${before} vira ${curA}).`;
        if (startCarry === 0 || before >= 0) borrow[col] = { ...borrow[col], ten: true };
        // risca o dígito da esquerda e escreve um a menos; zeros viram 9 e emprestam do seguinte
        let j = col + 1;
        while (j < digits && (+as[as.length - 1 - j] || 0) === 0) { borrow[j] = { ...borrow[j], cut: "9" }; j++; }
        if (j < digits) borrow[j] = { ...borrow[j], cut: String((+as[as.length - 1 - j] || 0) - 1) };
      } else {
        carry = 0;
      }
      const diff = curA - db;
      steps.push({
        text: `Coluna das ${colName}:${borrowText} ${curA} − ${db} = ${diff}. Escreva ${diff}.`,
        html: colCalc(as, bs, "-", partialResult(rs, col), col, [...carries], structuredClone(borrow)),
      });
    }
  }
  steps.push({
    text: `Pronto! O resultado é ${fmt(res)}.`,
    html: colCalc(as, bs, OPCH[op], rs, undefined, [], structuredClone(borrow)),
  });
  return steps;
}

function partialResult(rs: string, fromRight: number): string {
  const neg = rs.startsWith("-");
  const body = neg ? rs.slice(1) : rs;
  let out = "";
  for (let i = 0; i < body.length; i++) {
    const posFromRight = body.length - 1 - i;
    out += posFromRight <= fromRight ? body[i] : "?";
  }
  return (neg ? "-" : "") + out;
}

function mulSteps(a: number, b: number): Step[] {
  const steps: Step[] = [];
  const as = String(a), bs = String(b);
  steps.push({
    text: `${a} × ${b}: monte a conta com o número maior em cima.`,
    html: colCalc(as, bs, "×"),
  });
  const parts: { val: number; shift: number; note: string }[] = [];
  for (let i = 0; i < bs.length; i++) {
    const d = +bs[bs.length - 1 - i];
    parts.push({ val: a * d * Math.pow(10, i), shift: i, note: `${a} × ${d}${i ? "0".repeat(i) : ""}` });
  }
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    steps.push({
      text:
        bs.length > 1
          ? `Multiplique ${a} pelo algarismo das ${i === 0 ? "unidades" : i === 1 ? "dezenas" : "centenas"} de ${b} (${+bs[bs.length - 1 - i]}${i ? ", deslocando uma casa a cada coluna" : ""}): ${p.note} = ${fmt(p.val)}.`
          : `Agora multiplique cada coluna: ${p.note} = ${fmt(p.val)}.`,
      html: colCalc(as, bs, "×", bs.length > 1 ? String(p.val) : ""),
    });
  }
  if (bs.length > 1) {
    steps.push({
      text: `Some os resultados parciais: ${parts.map((p) => fmt(p.val)).join(" + ")} = ${fmt(a * b)}.`,
      html: colCalc(as, bs, "×", String(a * b)),
    });
  } else {
    steps.push({ text: `Pronto! O resultado é ${fmt(a * b)}.`, html: colCalc(as, bs, "×", String(a * b)) });
  }
  return steps;
}

function divSteps(a: number, b: number, q: number, r: number): Step[] {
  const layout = `<span class="colcalc" style="font-size:1.6rem">(${b} )<span style="text-decoration:overline">&nbsp;${a}&nbsp;</span></span>`;
  const steps: Step[] = [
    {
      text: `Quantas vezes cabe ${b} dentro de ${a}? Monte a divisão.`,
      html: layout,
    },
    { text: `${b} × ${q} = ${b * q}, que é o maior múltiplo de ${b} que não passa de ${a}. Escreva ${q} no resultado.`, html: layout },
  ];
  if (r > 0) {
    steps.push({
      text: `${a} − ${b * q} = ${r}. Como ${r} é menor que ${b}, ele é o resto. Resultado: ${q} resto ${r}.`,
      html: layout,
    });
  } else {
    steps.push({ text: `${a} − ${b * q} = 0. Divisão exata! Resultado: ${q}.`, html: layout });
  }
  return steps;
}

/* ---------------- MATEMÁTICA ADAPTATIVA (Tiers 1, 2 e 3) ---------------- */

/** Faixa de cada fase de contas, por série (currículo de 算数):
 *  d = algarismos de + e −; mulA × mulB = algarismos dos fatores; divD / divQ = algarismos do
 *  divisor e do quociente; cap = soma máxima (1º ano); tens = só dezenas exatas. */
interface StageLadder { ops: Op[]; d: number; mulA: number; mulB: number; divD: number; divQ: number; cap?: number; tens?: boolean }
const AS: Op[] = ["add", "sub"], ASM: Op[] = ["add", "sub", "mul"], ASMD: Op[] = ["add", "sub", "mul", "div"];
const L = (ops: Op[], d: number, mulA = 1, mulB = 1, divD = 1, divQ = 1, extra: Partial<StageLadder> = {}): StageLadder =>
  ({ ops, d, mulA, mulB, divD, divQ, ...extra });

const MATH_LADDER: Record<number, StageLadder[]> = {
  1: [
    L(["add"], 1, 1, 1, 1, 1, { cap: 10 }),
    L(AS, 1, 1, 1, 1, 1, { cap: 10 }),
    L(AS, 2, 1, 1, 1, 1, { cap: 20 }),
    L(AS, 2, 1, 1, 1, 1, { cap: 20 }),
    L(AS, 2, 1, 1, 1, 1, { tens: true }),
  ],
  2: [
    L(AS, 2),
    L(AS, 3),
    L(ASM, 2, 1, 1),
    L(ASM, 3, 1, 1),
    L(ASM, 3, 1, 1),
  ],
  3: [
    L(AS, 3),
    L(AS, 4),
    L(ASMD, 3, 2, 1, 1, 1),
    L(ASMD, 4, 2, 2, 1, 2),
    L(ASMD, 4, 3, 1, 1, 2),
  ],
  4: [
    L(AS, 4),
    L(AS, 5),
    L(ASMD, 4, 3, 1, 1, 2),
    L(ASMD, 5, 3, 2, 2, 2),
    L(ASMD, 5, 4, 2, 2, 3),
  ],
  5: [
    L(AS, 5),
    L(AS, 6),
    L(ASMD, 5, 4, 1, 1, 3),
    L(ASMD, 6, 4, 2, 2, 2),
    L(ASMD, 6, 4, 2, 2, 3),
  ],
  6: [
    L(AS, 5),
    L(AS, 6),
    L(ASMD, 6, 4, 2, 2, 2),
    L(ASMD, 6, 5, 2, 2, 3),
    L(ASMD, 6, 5, 3, 2, 3),
  ],
};

const STAGE_NAMES: ((d: number, ops: Op[]) => string)[] = [
  (d: number) => `Nível 1：+ e −（${d} dígito${d > 1 ? "s" : ""}）`,
  (d: number) => `Nível 2：+ e − grandes（${d} dígito${d > 1 ? "s" : ""}）`,
  (_d: number, ops: Op[]) => `Nível 3：${ops.includes("div") ? "+ − × ÷" : "+ − ×"} misturados`,
  (d: number) => `Nível 4：contas grandes mistas（${d} dígito${d > 1 ? "s" : ""}）`,
  () => `Nível 5：tudo junto，máximo`,
];

/** Nome da fase. Fases só de + e − não podem ser chamadas de "× ÷ misturados"
 *  (a 1ª série ainda não estudou a multiplicação). */
function stageName(st: StageLadder, s: number): string {
  if (s < 2 || st.ops.includes("mul")) return STAGE_NAMES[s](st.d, st.ops);
  return `Nível ${s + 1}：+ e −（${st.d} dígito${st.d > 1 ? "s" : ""}）`;
}

function mathNum(r: Rnd, d: number): number {
  const dd = Math.min(7, Math.max(1, d));
  const lo = 10 ** (dd - 1), hi = 10 ** dd - 1;
  return lo + Math.floor(r() * (hi - lo + 1));
}

/* ---------------- aulas das fases de contas ---------------- */

const OP_VERB: Record<Op, string> = { add: "somar", sub: "subtrair", mul: "multiplicar", div: "dividir" };
const emojiRow = (emoji: string, n: number) => `<span style="font-size:1.7rem;letter-spacing:2px">${emoji.repeat(n)}</span>`;
const visualBox = (inner: string) => `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center">${inner}</div>`;

/** A aula de uma fase de contas: o que se treina, como fazer cada operação
 *  (com a conta armada quando os números têm 2+ algarismos), o número
 *  escondido ⬜ e como conferir. Os exemplos usam números pequenos de
 *  propósito: o método é o mesmo para números maiores. */
function mathStageLesson(st: StageLadder): Lesson {
  const verbs = st.ops.map((o) => OP_VERB[o]);
  const verbList = verbs.length > 1 ? `${verbs.slice(0, -1).join(", ")} e ${verbs[verbs.length - 1]}` : verbs[0];
  const size = st.d === 1 ? "de 1 algarismo" : `de até ${st.d} algarismos`;
  const column = st.d >= 2;
  const cards: LessonCard[] = [{
    title: "O que vamos treinar",
    text: `Nesta fase você vai <b>${verbList}</b> números ${size}. As questões aparecem de dois jeitos: a <b>conta direta</b> (8 + 5 = ⬜) e o <b>número escondido</b> (⬜ + 5 = 13).`,
  }];
  if (st.ops.includes("add")) {
    cards.push(column
      ? {
        title: "➕ Somar com a conta armada",
        text: "Coloque <b>unidade embaixo de unidade</b> e some da direita para a esquerda. Se uma coluna passar de 9, escreva só as unidades e <b>“vai 1”</b> para a coluna seguinte.<br>47 + 38: 7 + 8 = 15 → escreve 5, vai 1. Depois 4 + 3 + 1 = 8. Resultado: <b>85</b>.",
        html: colCalc("47", "38", "+", "85", undefined, [" ", "1", " "]),
      }
      : {
        title: "➕ Somar é juntar",
        text: "Junte tudo e conte: 4 + 3 = <b>7</b>.<br>Truque: comece pelo número maior e conte para a frente: 4… 5, 6, <b>7</b>.",
        html: visualBox(`${dots(4, "a")}<b style="font-size:1.6rem">+</b>${dots(3, "b")}`),
      });
  }
  if (st.ops.includes("sub")) {
    cards.push(column
      ? {
        title: "➖ Subtrair com a conta armada",
        text: "Subtraia da direita para a esquerda. Se o número de cima for menor, <b>peça 1 emprestado</b> à coluna da esquerda: ele vale 10.<br>52 − 27: 2 é menor que 7 → 12 − 7 = 5. O 5 emprestou e virou 4: 4 − 2 = 2. Resultado: <b>25</b>.",
        html: colCalc("52", "27", "-", "25"),
      }
      : {
        title: "➖ Subtrair é tirar",
        text: "Tenho 7 e tiro 3: sobram <b>4</b>.<br>Truque: conte para trás a partir do 7: 6, 5, <b>4</b>.",
        html: visualBox(`<div class="dotrow">${'<span class="dot"></span>'.repeat(4)}${'<span class="dot" style="opacity:.25"></span>'.repeat(3)}</div>`),
      });
  }
  if (st.ops.includes("mul")) {
    cards.push({
      title: "✖️ Multiplicar é somar grupos iguais",
      text: "4 × 3 são <b>4 grupos de 3</b>: 3 + 3 + 3 + 3 = <b>12</b>. Quem sabe a <b>tabuada</b> responde na hora (estude no botão ✖️ Tabuada).<br>Na conta armada, multiplique da direita para a esquerda: 23 × 4 → 4 × 3 = 12, escreve 2, vai 1; 4 × 2 = 8, mais 1 = 9. Resultado: <b>92</b>."
        + (st.mulB >= 2 ? "<br>Com 2 algarismos embaixo: multiplique pelas unidades, depois pelas dezenas (uma casa para a esquerda) e some." : ""),
      html: visualBox(`<div>${[1, 2, 3, 4].map(() => emojiRow("⭐", 3)).join("<br>")}</div>${colCalc("23", "4", "×", "92", undefined, [" ", "1", " "])}`),
    });
  }
  if (st.ops.includes("div")) {
    cards.push({
      title: "➗ Dividir é repartir igualmente",
      text: "12 biscoitos para 3 amigos: cada um ganha <b>4</b>, porque 3 × 4 = 12.<br>Pergunte: “qual número da tabuada do 3 dá 12?”. Números grandes se dividem por partes: 84 ÷ 4 → 8 ÷ 4 = 2 e 4 ÷ 4 = 1 → <b>21</b>.",
      html: visualBox([1, 2, 3].map(() => `<span style="padding:6px 10px;border:2px dashed #74c0fc;border-radius:12px">${emojiRow("🍪", 4)}</span>`).join("")),
    });
  }
  const inverse: string[] = [];
  if (st.ops.includes("add")) inverse.push("⬜ + 5 = 12 → 12 − 5 = <b>7</b>");
  if (st.ops.includes("sub")) inverse.push("⬜ − 4 = 6 → 6 + 4 = <b>10</b>");
  if (st.ops.includes("mul")) inverse.push("⬜ × 3 = 15 → 15 ÷ 3 = <b>5</b>");
  if (st.ops.includes("div")) inverse.push("⬜ ÷ 2 = 8 → 8 × 2 = <b>16</b>");
  cards.push({
    title: "⬜ O número escondido",
    text: `Use a <b>conta contrária</b>: a subtração desfaz a soma, a divisão desfaz a multiplicação.<br>${inverse.join("<br>")}`,
  });
  cards.push({
    title: "🔥 Níveis e conferência",
    text: `No nível 🔥 <b>Desafio</b> o número escondido aparece em contas maiores; no 👑 <b>Mestre</b> vêm problemas para pensar, do tamanho do seu ano (sequências, troco e, nos anos maiores, porcentagem e equações).<br>Sempre confira com a conta contrária: 47 + 38 = 85 → 85 − 38 = 47 ✔.`,
  });
  return {
    goal: `${verbList[0].toUpperCase()}${verbList.slice(1)} números ${size}${column && (st.ops.includes("add") || st.ops.includes("sub")) ? " (com “vai 1” e empréstimo)" : ""} e achar o número escondido.`,
    cards,
    tip: column
      ? "Faça a conta armada no papel antes de tocar na resposta. Errou? Toque em “Como resolver?” e refaça a conta seguindo os passos."
      : "Use os dedos ou objetos (feijões, peças) para juntar e tirar. Depois tente de cabeça.",
  };
}

function mathStageTopic(g: number, s: number): TopicDef {
  const st = MATH_LADDER[g][s];
  return {
    id: `g${g}-n${s + 1}`,
    name: stageName(st, s),
    lesson: mathStageLesson(st),
    gen: (r, tier = 1) => mathStageGen(g, st, r, tier),
  };
}

const ri = (r: Rnd, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));

/** Par (a, b) de uma soma dentro da faixa da fase. */
function addPair(r: Rnd, st: StageLadder): [number, number] {
  if (st.tens) {
    const a = ri(r, 1, 9) * 10;
    return [a, ri(r, 1, 10 - a / 10) * 10];
  }
  if (st.cap) {
    const a = ri(r, 1, st.cap - 1);
    return [a, ri(r, 1, st.cap - a)];
  }
  return [mathNum(r, st.d), mathNum(r, st.d)];
}
/** Par (a, b) de uma subtração, com a ≥ b. */
function subPair(r: Rnd, st: StageLadder): [number, number] {
  if (st.tens || st.cap) { const [x, y] = addPair(r, st); return [x + y, y]; }
  let a = mathNum(r, st.d), b = mathNum(r, st.d);
  if (b > a) [a, b] = [b, a];
  return [a, b];
}
const mulPair = (r: Rnd, st: StageLadder): [number, number] => [Math.max(2, mathNum(r, st.mulA)), Math.max(2, mathNum(r, st.mulB))];
const divPair = (r: Rnd, st: StageLadder): [number, number] => [Math.max(2, mathNum(r, st.divD)), Math.max(2, mathNum(r, st.divQ))]; // [divisor, quociente]

function mathStageGen(g: number, st: StageLadder, r: Rnd, tier: number): GenCore {
  const BOX = `<span class="math-box">⬜</span>`;
  // conta armada como no papel: um número embaixo do outro, o sinal, o traço e o resultado a descobrir
  const stacked = (a: number, b: number, sign: "+" | "−" | "×") => colCalc(String(a), String(b), sign, "?");

  // --- NÍVEL 3 (Mestre): problemas para pensar, só com o que a série já estudou ---
  if (tier >= 3) {
    const modes = g <= 2 ? ["seq", "change"] : g <= 4 ? ["seq", "shop"] : g === 5 ? ["seq", "shop", "pct"] : ["seq", "shop", "pct", "eq", "pow"];
    const mode = pickOf(r, modes);
    if (mode === "eq") {
      const x = ri(r, 2, 13), a = ri(r, 2, 7), b = ri(r, 1, 20), c = a * x + b;
      return {
        prompt: `🔥 Resolva a equação: <b>${a}x + ${b} = ${c}</b>. Qual é o valor de <b>x</b>?`,
        answer: x,
        steps: [
          { text: `1º passo: Subtraia ${b} dos dois lados: ${a}x = ${c} − ${b} = ${c - b}.` },
          { text: `2º passo: Divida por ${a}: x = ${c - b} ÷ ${a} = ${x}.` },
        ],
        tier: 3,
      };
    }
    if (mode === "pct") {
      // Múltiplo de 20 garante resultado inteiro para 10/20/25/50% de desconto.
      const original = ri(r, 5, 30) * 20, pct = pickOf(r, [10, 20, 25, 50]);
      const desc = (original * pct) / 100, finalVal = original - desc;
      return {
        prompt: `🏷️ Um tênis custa <b>R$ ${original}</b> e tem <b>${pct}% de desconto</b>. Quanto você vai pagar?`,
        answer: finalVal,
        steps: [
          { text: `1º passo: Calcule o desconto: ${pct}% de ${original} = (${pct} × ${original}) ÷ 100 = R$ ${desc}.` },
          { text: `2º passo: Subtraia do preço: ${original} − ${desc} = R$ ${finalVal}.` },
        ],
        tier: 3,
      };
    }
    if (mode === "pow") {
      const base = ri(r, 2, 6), exp = ri(r, 2, 4), ans = base ** exp;
      return {
        prompt: `⚡ Potenciação: Quanto é <b>${base}<sup>${exp}</sup></b>?`,
        answer: ans,
        steps: [{ text: `${base} elevado a ${exp} significa multiplicar o ${base} por ele mesmo ${exp} vezes: ${Array(exp).fill(base).join(" × ")} = ${ans}.` }],
        tier: 3,
      };
    }
    if (mode === "change") {
      // 1º e 2º ano: só + e −
      const had = g === 1 ? ri(r, 11, 20) : ri(r, 40, 99);
      const spent = g === 1 ? ri(r, 2, 9) : ri(r, 11, 39);
      return {
        prompt: `🛒 Você tinha <b>R$ ${had}</b> e gastou <b>R$ ${spent}</b>. Quanto sobrou?`,
        answer: had - spent,
        steps: [{ text: `Sobrou o que você tinha menos o que gastou: R$ ${had} − R$ ${spent} = R$ ${had - spent}.` }],
        tier: 3,
      };
    }
    if (mode === "shop") {
      const qtd = ri(r, 3, 7), preco = g === 3 ? ri(r, 2, 9) : ri(r, 5, 19), total = qtd * preco;
      // Cédulas reais (20/50/100/200), sempre maior que o total.
      const nota = [20, 50, 100, 200].find((n) => n > total) ?? 200, troco = nota - total;
      return {
        prompt: `🛒 Você comprou <b>${qtd} cadernos de R$ ${preco}</b> cada e pagou com uma nota de <b>R$ ${nota}</b>. Qual foi o troco?`,
        answer: troco,
        steps: [
          { text: `1º passo: Calcule o gasto total: ${qtd} × R$ ${preco} = R$ ${total}.` },
          { text: `2º passo: Subtraia da nota de pagamento: R$ ${nota} − R$ ${total} = R$ ${troco}.` },
        ],
        tier: 3,
      };
    }
    // sequência (1º ano: termos pequenos, sempre até 20)
    const step = g === 1 ? ri(r, 2, 4) : g === 2 ? ri(r, 2, 9) : ri(r, 3, 9);
    const start = g === 1 ? ri(r, 1, 4) : ri(r, 2, 11);
    const seq = [start, start + step, start + 2 * step, start + 3 * step], ans = start + 4 * step;
    return {
      prompt: `🧩 Descubra o próximo número da sequência: <b>${seq.join(", ")}, ?</b>`,
      answer: ans,
      steps: [
        { text: `Observe o padrão: os números aumentam de ${step} em ${step}.` },
        { text: `Próximo termo: ${seq[3]} + ${step} = ${ans}.` },
      ],
      tier: 3,
    };
  }

  // --- NÍVEL 2 (Desafio): número escondido em contas das operações da própria fase ---
  if (tier >= 2) {
    const kinds: string[] = [];
    if (st.ops.includes("add")) kinds.push("add");
    if (st.ops.includes("sub")) kinds.push("sub");
    if (st.ops.includes("add") && st.ops.includes("sub")) kinds.push("three");
    if (st.ops.includes("mul")) kinds.push("factor");
    if (st.ops.includes("div")) kinds.push("divisor");
    const kind = pickOf(r, kinds);
    if (kind === "add") {
      const [a, b] = addPair(r, st), sum = a + b;
      return {
        prompt: `⭐ Descubra o número que vai no ${BOX}:<br><b>${fmt(a)} + ${BOX} = ${fmt(sum)}</b>`,
        answer: b,
        steps: [
          { text: `1º passo: Para descobrir o somador que falta, faça a operação inversa (subtração).` },
          { text: `2º passo: ${fmt(sum)} − ${fmt(a)} = ${fmt(b)}. Logo, o número que falta é ${fmt(b)}.` },
        ],
        tier: 2,
      };
    }
    if (kind === "sub") {
      const [a, b] = subPair(r, st), diff = a - b;
      return {
        prompt: `⭐ Descubra o número que vai no ${BOX}:<br><b>${BOX} − ${fmt(b)} = ${fmt(diff)}</b>`,
        answer: a,
        steps: [
          { text: `1º passo: Para achar o total inicial, some o resultado ao valor que foi tirado.` },
          { text: `2º passo: ${fmt(diff)} + ${fmt(b)} = ${fmt(a)}. Logo, o número que falta é ${fmt(a)}.` },
        ],
        tier: 2,
      };
    }
    if (kind === "three") {
      const [a, ans] = addPair(r, st);
      const c = ri(r, 1, a + ans), res = a + ans - c;
      return {
        prompt: `⭐ Qual número completa a expressão?<br><b>${fmt(a)} + ${BOX} − ${fmt(c)} = ${fmt(res)}</b>`,
        answer: ans,
        steps: [
          { text: `1º passo: Deixe o bloco da soma isolado: ${fmt(a)} + ⬜ = ${fmt(res)} + ${fmt(c)} = ${fmt(res + c)}.` },
          { text: `2º passo: Subtraia ${fmt(a)}: ⬜ = ${fmt(res + c)} − ${fmt(a)} = ${fmt(ans)}.` },
        ],
        tier: 2,
      };
    }
    if (kind === "factor") {
      const [a, ans] = mulPair(r, st), prod = a * ans;
      return {
        prompt: `⭐ Descubra o fator que vai no ${BOX}:<br><b>${fmt(a)} × ${BOX} = ${fmt(prod)}</b>`,
        answer: ans,
        steps: [
          { text: `1º passo: Operação inversa da multiplicação (divisão).` },
          { text: `2º passo: ${fmt(prod)} ÷ ${fmt(a)} = ${fmt(ans)}. Logo, o número que falta é ${fmt(ans)}.` },
        ],
        tier: 2,
      };
    }
    const [b, ans] = divPair(r, st), a = b * ans;
    return {
      prompt: `⭐ Descubra o divisor no ${BOX}:<br><b>${fmt(a)} ÷ ${BOX} = ${fmt(ans)}</b>`,
      answer: b,
      steps: [
        { text: `1º passo: Para achar por quanto dividimos, faça a divisão do total pelo quociente.` },
        { text: `2º passo: ${fmt(a)} ÷ ${fmt(ans)} = ${fmt(b)}. Logo, o número que falta é ${fmt(b)}.` },
      ],
      tier: 2,
    };
  }

  // --- NÍVEL 1 (Fundamentos): conta direta; "número escondido" em ≤ 30% (1º e 2º ano) ou ~60% ---
  const op = pickOf(r, st.ops);
  const varType = r();
  const direct = g <= 2 ? 0.7 : 0.4;       // abaixo disso: conta direta
  const second = (direct + 1) / 2;          // [direct, second): 1º termo escondido; depois: 2º termo
  const mode = varType < direct ? 0 : varType < second ? 1 : 2;

  if (op === "add") {
    const [a, b] = addPair(r, st), total = a + b;
    if (mode === 2) {
      return {
        prompt: `Qual número completa o ${BOX}?<br><b>${fmt(a)} + ${BOX} = ${fmt(total)}</b>`,
        answer: b,
        steps: [
          { text: `Para descobrir o número que falta na soma, subtraia o primeiro do total: ${fmt(total)} − ${fmt(a)} = ${fmt(b)}.` },
          { text: `Logo: ${fmt(a)} + ${fmt(b)} = ${fmt(total)}.` },
        ],
        tier: 1,
      };
    }
    if (mode === 1) {
      return {
        prompt: `Qual número completa o ${BOX}?<br><b>${BOX} + ${fmt(b)} = ${fmt(total)}</b>`,
        answer: a,
        steps: [
          { text: `Para descobrir o primeiro somador, subtraia ${fmt(b)} do total: ${fmt(total)} − ${fmt(b)} = ${fmt(a)}.` },
          { text: `Logo: ${fmt(a)} + ${fmt(b)} = ${fmt(total)}.` },
        ],
        tier: 1,
      };
    }
    return { prompt: stacked(a, b, "+"), speakPrompt: `${a} mais ${b}`, answer: total, steps: addSubSteps(a, b, "add"), visual: st.d === 1 ? dots(a, "a") + dots(b, "b") : undefined, tier: 1 };
  }

  if (op === "sub") {
    const [a, b] = subPair(r, st), diff = a - b;
    if (mode === 2) {
      return {
        prompt: `Qual número completa o ${BOX}?<br><b>${fmt(a)} − ${BOX} = ${fmt(diff)}</b>`,
        answer: b,
        steps: [
          { text: `Para descobrir quanto foi tirado de ${fmt(a)} para sobrar ${fmt(diff)}, subtraia: ${fmt(a)} − ${fmt(diff)} = ${fmt(b)}.` },
          { text: `Logo: ${fmt(a)} − ${fmt(b)} = ${fmt(diff)}.` },
        ],
        tier: 1,
      };
    }
    if (mode === 1) {
      return {
        prompt: `Qual número completa o ${BOX}?<br><b>${BOX} − ${fmt(b)} = ${fmt(diff)}</b>`,
        answer: a,
        steps: [
          { text: `Para achar o valor inicial, some o resultado ao que foi tirado: ${fmt(diff)} + ${fmt(b)} = ${fmt(a)}.` },
          { text: `Logo: ${fmt(a)} − ${fmt(b)} = ${fmt(diff)}.` },
        ],
        tier: 1,
      };
    }
    return { prompt: stacked(a, b, "−"), speakPrompt: `${a} menos ${b}`, answer: diff, steps: addSubSteps(a, b, "sub"), visual: st.d === 1 ? dots(a) : undefined, tier: 1 };
  }

  if (op === "mul") {
    const [a, b] = mulPair(r, st), prod = a * b;
    if (mode === 2) {
      return {
        prompt: `Qual número completa o ${BOX}?<br><b>${fmt(a)} × ${BOX} = ${fmt(prod)}</b>`,
        answer: b,
        steps: [
          { text: `Operação inversa da multiplicação: divida ${fmt(prod)} ÷ ${fmt(a)} = ${fmt(b)}.` },
          { text: `Logo: ${fmt(a)} × ${fmt(b)} = ${fmt(prod)}.` },
        ],
        tier: 1,
      };
    }
    if (mode === 1) {
      return {
        prompt: `Qual número completa o ${BOX}?<br><b>${BOX} × ${fmt(b)} = ${fmt(prod)}</b>`,
        answer: a,
        steps: [
          { text: `Operação inversa da multiplicação: divida ${fmt(prod)} ÷ ${fmt(b)} = ${fmt(a)}.` },
          { text: `Logo: ${fmt(a)} × ${fmt(b)} = ${fmt(prod)}.` },
        ],
        tier: 1,
      };
    }
    return { prompt: stacked(a, b, "×"), speakPrompt: `${a} vezes ${b}`, answer: prod, steps: mulSteps(a, b), tier: 1 };
  }

  const [b, q] = divPair(r, st), a = b * q;
  if (mode === 2) {
    return {
      prompt: `Qual número completa o ${BOX}?<br><b>${fmt(a)} ÷ ${BOX} = ${fmt(q)}</b>`,
      answer: b,
      steps: [
        { text: `Para achar o divisor: divida ${fmt(a)} ÷ ${fmt(q)} = ${fmt(b)}.` },
        { text: `Logo: ${fmt(a)} ÷ ${fmt(b)} = ${fmt(q)}.` },
      ],
      tier: 1,
    };
  }
  if (mode === 1) {
    return {
      prompt: `Qual número completa o ${BOX}?<br><b>${BOX} ÷ ${fmt(b)} = ${fmt(q)}</b>`,
      answer: a,
      steps: [
        { text: `Operação inversa da divisão: multiplique ${fmt(q)} × ${fmt(b)} = ${fmt(a)}.` },
        { text: `Logo: ${fmt(a)} ÷ ${fmt(b)} = ${fmt(q)}.` },
      ],
      tier: 1,
    };
  }
  return { prompt: `${fmt(a)} ÷ ${fmt(b)} = ${BOX}`, answer: q, steps: divSteps(a, b, q, 0), tier: 1 };
}

/** Ordem de cada série: primeiro os números (contar antes de calcular), depois
 *  as fases de + e −, a tabuada logo antes da 1ª fase que mistura × e ÷, e o
 *  resto das fases de contas. */
export const MATH_TOPICS: Record<number, TopicDef[]> = Object.fromEntries(
  [1, 2, 3, 4, 5, 6].map((g) => {
    const stages = MATH_LADDER[g].map((_, s) => mathStageTopic(g, s));
    const firstMul = MATH_LADDER[g].findIndex((st) => st.ops.includes("mul"));
    // 2º ano: a tabuada vem logo após a 1ª fase de contas, não atrás de 300 questões de números grandes
    const cut = g === 2 ? 1 : firstMul < 0 ? stages.length : firstMul;
    return [g, [...(NUMEROS_TOPICS[g] ?? []), ...stages.slice(0, cut), ...(TABUADA_TOPICS[g] ?? []), ...stages.slice(cut)]];
  })
);
