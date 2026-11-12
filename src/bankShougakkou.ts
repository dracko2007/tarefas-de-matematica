// bankShougakkou.ts — banco determinístico de exercícios do Shougakkou (1º ao 6º ano)
// Toda aleatoriedade vem do Rnd injetado: nada de relógio nem de gerador global.
import type { BankExercise, BankGen, Rnd } from "./bankTypes";

/* ------------------------------------------------------------------ */
/* helpers locais                                                      */
/* ------------------------------------------------------------------ */

const clamp = (n: number, lo: number, hi: number): number => (n < lo ? lo : n > hi ? hi : n);

/** faixa de exibição: 1 = fundamentos, 2 = desafio, 3 = mestre */
const tierOf = (level: number): 1 | 2 | 3 => (level < 1.5 ? 1 : level < 2.5 ? 2 : 3);

/** interpola um limite numérico ao longo do level contínuo [1,3] */
const scale = (level: number, lo: number, hi: number): number =>
  Math.round(lo + ((hi - lo) * (clamp(level, 1, 3) - 1)) / 2);

const int = (r: Rnd, min: number, max: number): number => min + Math.floor(r() * (max - min + 1));

const pick = <T>(r: Rnd, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];

const fmtInt = (n: number): string => String(Math.round(n));

function fmtDec(n: number, dp = 2): string {
  const f = dp === 1 ? 10 : dp === 2 ? 100 : Math.pow(10, dp);
  const v = Math.round(n * f) / f;
  if (Number.isInteger(v)) return String(v);
  return v.toFixed(dp).replace(/0+$/, "").replace(".", ",");
}

/** concordância de número: plural(1, "unidade", "unidades") → "1 unidade" */
const plural = (n: number, sg: string, pl: string): string => `${fmtInt(n)} ${Math.round(n) === 1 ? sg : pl}`;

const withUnit = (u: string) => (n: number): string => `${fmtInt(n)} ${u}`;
const decUnit = (u: string) => (n: number): string => `${fmtDec(n)} ${u}`;

const CM = withUnit("cm");
const CM2 = withUnit("cm²");
const CM3 = withUnit("cm³");
const GRAMAS = withUnit("g");
const REAIS = withUnit("reais");
const GRAUS = (n: number): string => `${fmtInt(n)}°`;
const PCT = (n: number): string => `${fmtInt(n)}%`;
const LITROS = decUnit("L");
const HORAS = (n: number): string => (Math.round(n) === 1 ? "1 hora" : `${fmtInt(n)} horas`);
const MINUTOS = (n: number): string => `${fmtInt(n)} minutos`;
const DIAS = (n: number): string => (Math.round(n) === 1 ? "1 dia" : `${fmtInt(n)} dias`);
const fmtTime = (h: number, m: number): string => `${h}h${m < 10 ? "0" : ""}${m}`;

function shuffleWith(r: Rnd, xs: string[]): string[] {
  for (let i = xs.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    const t = xs[i];
    xs[i] = xs[j];
    xs[j] = t;
  }
  return xs;
}

/** k-ésimo erro por proximidade: +1, -1, +2, -2, ... */
function nearMiss(value: number, k: number): number {
  const step = (k >> 1) + 1;
  return (k & 1) === 0 ? value + step : value - step;
}

/** alternativas numéricas: resposta + distratores plausíveis, completadas por nearMiss */
function choiceSet(
  r: Rnd,
  answer: number,
  wrongs: readonly number[],
  fmt: (n: number) => string,
  want = 4
): string[] {
  const out: string[] = [fmt(answer)];
  for (let i = 0; i < wrongs.length && out.length < want; i++) {
    const w = wrongs[i];
    if (!Number.isFinite(w) || w < 0) continue;
    const t = fmt(w);
    if (out.indexOf(t) < 0) out.push(t);
  }
  for (let k = 0; out.length < want && k < 60; k++) {
    const v = nearMiss(answer, k);
    if (v < 0) continue;
    const t = fmt(v);
    if (out.indexOf(t) < 0) out.push(t);
  }
  return shuffleWith(r, out);
}

/** alternativas textuais: exige 3 ou 4 distratores já distintos */
function choiceTexts(r: Rnd, answer: string, wrongs: readonly string[]): string[] {
  const out: string[] = [answer];
  for (let i = 0; i < wrongs.length && out.length < 5; i++) {
    if (out.indexOf(wrongs[i]) < 0) out.push(wrongs[i]);
  }
  return shuffleWith(r, out);
}

/* ------------------------------------------------------------------ */
/* 1º ano                                                              */
/* ------------------------------------------------------------------ */

// g1t0 — Números até 100
const g1t0: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const n = int(r, 11, scale(level, 39, 60));
    if (r() < 0.5) {
      const a = n + 1;
      return {
        prompt: `Qual número vem <b>depois</b> de ${n}?`,
        answer: fmtInt(a),
        choices: choiceSet(r, a, [n, n - 1, n + 10], fmtInt),
        steps: ["Contar para frente é somar 1.", `${n} + 1 = ${a}.`]
      };
    }
    const b = n - 1;
    return {
      prompt: `Qual número vem <b>antes</b> de ${n}?`,
      answer: fmtInt(b),
      choices: choiceSet(r, b, [n + 1, n - 2, n - 10], fmtInt),
      steps: ["Contar para trás é tirar 1.", `${n} - 1 = ${b}.`]
    };
  }
  if (t === 2) {
    if (r() < 0.5) {
      const d = int(r, 2, 9);
      const u = int(r, 1, 9);
      const n = d * 10 + u;
      return {
        prompt: `O número ${n} tem quantas <b>dezenas</b>?`,
        answer: fmtInt(d),
        choices: choiceSet(r, d, [u, d + 1, u + d], fmtInt),
        steps: ["Cada dezena vale 10.", `${n} é ${d} dezenas mais ${plural(u, "unidade", "unidades")}.`]
      };
    }
    const a = int(r, 5, 55);
    const ans = a + 20;
    return {
      prompt: `Complete a sequência de 10 em 10: ${a}, ${a + 10}, ___, ${a + 30}`,
      answer: fmtInt(ans),
      choices: choiceSet(r, ans, [a + 15, a + 30, a + 11], fmtInt),
      steps: ["De 10 em 10 muda só a dezena.", `${a + 10} + 10 = ${ans}.`]
    };
  }
  if (r() < 0.5) {
    const a = int(r, 1, 16) * 5;
    const ans = a + 15;
    return {
      prompt: `Continue contando de 5 em 5: ${a}, ${a + 5}, ${a + 10}, ___`,
      answer: fmtInt(ans),
      choices: choiceSet(r, ans, [a + 20, a + 12, a + 10], fmtInt),
      steps: ["Some 5 ao último número da sequência.", `${a + 10} + 5 = ${ans}.`]
    };
  }
  const d = int(r, 2, 9);
  const u = int(r, 1, 9);
  const ans = d * 10 + u;
  return {
    prompt: `Qual número tem ${d} dezenas e ${plural(u, "unidade", "unidades")}?`,
    answer: fmtInt(ans),
    choices: choiceSet(r, ans, [u * 10 + d, d * 10, d + u], fmtInt),
    steps: [`${d} dezenas valem ${d * 10}.`, `${d * 10} + ${u} = ${ans}.`]
  };
};

// g1t1 — Adição e subtração simples
const g1t1: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const a = int(r, 2, 9);
    const b = int(r, 1, 10 - a);
    if (r() < 0.5) {
      const ans = a + b;
      return {
        prompt: `Quanto é ${a} + ${b}?`,
        answer: fmtInt(ans),
        choices: choiceSet(r, ans, [a - b, ans + 1, ans - 1], fmtInt),
        steps: [`Comece no ${a} e conte ${b} para frente.`, `${a} + ${b} = ${ans}.`]
      };
    }
    const total = a + b;
    return {
      prompt: `Quanto é ${total} - ${b}?`,
      answer: fmtInt(a),
      choices: choiceSet(r, a, [total + b, a + 1, a - 1], fmtInt),
      steps: [`Tirar ${b} é contar ${b} para trás.`, `${total} - ${b} = ${a}.`]
    };
  }
  if (t === 2) {
    const u1 = int(r, 1, 5);
    const u2 = int(r, 1, 9 - u1);
    const d1 = int(r, 1, 4);
    const d2 = int(r, 1, 4);
    const a = d1 * 10 + u1;
    const b = d2 * 10 + u2;
    if (r() < 0.5) {
      const ans = a + b;
      return {
        prompt: `Quanto é ${a} + ${b}?`,
        answer: fmtInt(ans),
        choices: choiceSet(r, ans, [ans + 10, ans - 10, ans + 1], fmtInt),
        steps: [
          `Some as dezenas: ${d1 * 10} + ${d2 * 10} = ${(d1 + d2) * 10}.`,
          `Some as unidades: ${u1} + ${u2} = ${u1 + u2}.`,
          `Junte as duas partes: ${ans}.`
        ]
      };
    }
    const total = a + b;
    return {
      prompt: `Quanto é ${total} - ${b}?`,
      answer: fmtInt(a),
      choices: choiceSet(r, a, [total - u2, a + 10, a - 1], fmtInt),
      steps: [
        `Tire primeiro as dezenas: ${total} - ${d2 * 10} = ${total - d2 * 10}.`,
        `Agora tire as unidades: ${total - d2 * 10} - ${u2} = ${a}.`
      ]
    };
  }
  if (r() < 0.5) {
    const ans = int(r, 3, 9);
    const b = int(r, 2, 9);
    const total = ans + b;
    return {
      prompt: `Complete: ${b} + ___ = ${total}`,
      answer: fmtInt(ans),
      choices: choiceSet(r, ans, [total, total + b, ans + 1], fmtInt),
      steps: [`Pense quanto falta para chegar em ${total}.`, `${total} - ${b} = ${ans}.`]
    };
  }
  const d1 = int(r, 3, 6);
  const d2 = int(r, 2, 9 - d1);
  const u1 = int(r, 0, 4);
  const u2 = int(r, 0, 9 - u1);
  const a = d1 * 10 + u1;
  const b = d2 * 10 + u2;
  const ans = a + b;
  return {
    prompt: `Quanto é ${a} + ${b}?`,
    answer: fmtInt(ans),
    choices: choiceSet(r, ans, [ans + 10, ans - 10, ans + 1], fmtInt),
    steps: [
      `Dezenas: ${d1 * 10} + ${d2 * 10} = ${(d1 + d2) * 10}.`,
      `Unidades: ${u1} + ${u2} = ${u1 + u2}.`,
      `Total: ${ans}.`
    ]
  };
};

// g1t2 — Formas geométricas básicas
const g1t2: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const v = int(r, 0, 2);
    if (v === 0) {
      return {
        prompt: "Qual figura tem <b>3</b> lados?",
        answer: "triângulo",
        choices: choiceTexts(r, "triângulo", ["quadrado", "círculo", "retângulo"]),
        steps: ["Conte os lados de cada figura.", "A figura de 3 lados é o triângulo."]
      };
    }
    if (v === 1) {
      return {
        prompt: "Qual figura tem <b>4</b> lados do mesmo tamanho?",
        answer: "quadrado",
        choices: choiceTexts(r, "quadrado", ["triângulo", "círculo", "retângulo"]),
        steps: ["No quadrado os 4 lados são iguais.", "No retângulo 2 lados são maiores."]
      };
    }
    return {
      prompt: "Qual figura é redonda e tem <b>0</b> cantos?",
      answer: "círculo",
      choices: choiceTexts(r, "círculo", ["quadrado", "triângulo", "retângulo"]),
      steps: ["Procure a figura que não tem cantos.", "O círculo é todo redondo."]
    };
  }
  if (t === 2) {
    const shapes: readonly (readonly [string, number])[] = [
      ["quadrado", 4],
      ["triângulo", 3],
      ["retângulo", 4],
      ["pentágono", 5],
      ["hexágono", 6]
    ];
    const s = pick(r, shapes);
    const name = s[0];
    const sides = s[1];
    if (r() < 0.5) {
      return {
        prompt: `Quantos <b>lados</b> tem 1 ${name}?`,
        answer: fmtInt(sides),
        choices: choiceSet(r, sides, [sides + 1, sides - 1, sides + 2], fmtInt),
        steps: ["Desenhe a figura e conte os lados um por um.", `O ${name} tem ${sides} lados.`]
      };
    }
    return {
      prompt: `Quantos <b>cantos</b> tem 1 ${name}?`,
      answer: fmtInt(sides),
      choices: choiceSet(r, sides, [sides + 1, sides - 1, sides + 2], fmtInt),
      steps: ["Em toda figura de lados retos, os cantos são tantos quantos os lados.", `Logo são ${sides} cantos.`]
    };
  }
  if (r() < 0.5) {
    const k = int(r, 2, 4);
    const ans = k * 3;
    const soma: string[] = [];
    for (let i = 0; i < k; i++) soma.push("3");
    return {
      prompt: `${k} triângulos juntos têm quantos lados no total?`,
      answer: fmtInt(ans),
      choices: choiceSet(r, ans, [k + 3, 3, ans + 3], fmtInt),
      steps: ["Cada triângulo tem 3 lados.", `${soma.join(" + ")} = ${ans}.`]
    };
  }
  return {
    prompt: "Uma figura tem 4 lados, mas 2 deles são maiores que os outros 2. Qual figura é?",
    answer: "retângulo",
    choices: choiceTexts(r, "retângulo", ["quadrado", "triângulo", "círculo"]),
    steps: ["No quadrado todos os lados são iguais.", "Com 2 lados maiores e 2 menores, é o retângulo."]
  };
};

// g1t3 — Horas em ponto
const g1t3: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const h = int(r, 1, 12);
    const nxt = h === 12 ? 1 : h + 1;
    const ans = fmtTime(h, 0);
    return {
      prompt: `O ponteiro grande está no 12 e o pequeno aponta o ${h}. Que horas são?`,
      answer: ans,
      choices: choiceTexts(r, ans, [fmtTime(h, 30), fmtTime(nxt, 0), fmtTime(nxt, 30)]),
      steps: ["O ponteiro pequeno mostra a hora.", `Ponteiro grande no 12 quer dizer "em ponto": ${ans}.`]
    };
  }
  if (t === 2) {
    const h = int(r, 1, 11);
    const ans = fmtTime(h, 30);
    return {
      prompt: `O ponteiro pequeno já passou do ${h} e o grande está no 6. Que horas são?`,
      answer: ans,
      choices: choiceTexts(r, ans, [fmtTime(h, 0), fmtTime(h + 1, 30), fmtTime(h + 1, 0)]),
      steps: ["O ponteiro grande no 6 marca meia hora, ou seja, 30 minutos.", `A hora ainda é ${h}, então são ${ans}.`]
    };
  }
  const h = int(r, 1, 8);
  if (r() < 0.5) {
    const k = int(r, 2, 4);
    const ans = fmtTime(h + k, 0);
    return {
      prompt: `Agora são ${fmtTime(h, 0)}. Que horas serão dentro de ${k} horas?`,
      answer: ans,
      choices: choiceTexts(r, ans, [fmtTime(h, 0), fmtTime(h + k + 1, 0), fmtTime(h + k, 30)]),
      steps: [`Some as horas: ${h} + ${k} = ${h + k}.`, `Os minutos continuam em ponto: ${ans}.`]
    };
  }
  const ans = fmtTime(h, 30);
  return {
    prompt: `Agora são ${fmtTime(h, 0)}. Que horas serão dentro de 30 minutos?`,
    answer: ans,
    choices: choiceTexts(r, ans, [fmtTime(h + 1, 0), fmtTime(h, 0), fmtTime(h + 1, 30)]),
    steps: ["Meia hora depois muda só os minutos.", `A hora continua ${h} e os minutos ficam 30: ${ans}.`]
  };
};

/* ------------------------------------------------------------------ */
/* 2º ano                                                              */
/* ------------------------------------------------------------------ */

// g2t0 — Adição e subtração com reagrupamento
const g2t0: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const d = int(r, 2, 8);
    const u = int(r, 4, 9);
    const a = d * 10 + u;
    const b = int(r, 10 - u, 9);
    const ans = a + b;
    return {
      prompt: `Quanto é ${a} + ${b}?`,
      answer: fmtInt(ans),
      choices: choiceSet(r, ans, [ans - 10, ans + 10, ans - 1], fmtInt),
      steps: [
        `${u} + ${b} = ${u + b}, passou de 10, então vai 1 para as dezenas.`,
        `Fica ${(u + b) % 10} na unidade e ${Math.floor(ans / 10)} dezenas: ${ans}.`
      ]
    };
  }
  if (t === 2) {
    if (r() < 0.5) {
      const u1 = int(r, 4, 9);
      const u2 = int(r, 10 - u1, 9);
      const d1 = int(r, 2, 4);
      const d2 = int(r, 2, 4);
      const a = d1 * 10 + u1;
      const b = d2 * 10 + u2;
      const ans = a + b;
      return {
        prompt: `Quanto é ${a} + ${b}?`,
        answer: fmtInt(ans),
        choices: choiceSet(r, ans, [ans - 10, ans + 10, ans - 1], fmtInt),
        steps: [
          `Unidades: ${u1} + ${u2} = ${u1 + u2}, então vai 1 para as dezenas.`,
          `Dezenas: ${d1} + ${d2} + 1 = ${d1 + d2 + 1}.`,
          `Resultado: ${ans}.`
        ]
      };
    }
    const u1 = int(r, 0, 4);
    const u2 = int(r, u1 + 1, 9);
    const d1 = int(r, 4, 9);
    const d2 = int(r, 1, d1 - 1);
    const a = d1 * 10 + u1;
    const b = d2 * 10 + u2;
    const ans = a - b;
    return {
      prompt: `Quanto é ${a} - ${b}?`,
      answer: fmtInt(ans),
      choices: choiceSet(r, ans, [ans + 10, ans - 10, ans + 1], fmtInt),
      steps: [
        `${u1} é menor que ${u2}, então empreste 1 dezena: ${u1} + 10 = ${u1 + 10}.`,
        `${u1 + 10} - ${u2} = ${u1 + 10 - u2} e as dezenas ficam ${d1 - 1} - ${d2} = ${d1 - 1 - d2}.`,
        `Resultado: ${ans}.`
      ]
    };
  }
  const u1 = int(r, 4, 9);
  const u2 = int(r, 10 - u1, 9);
  const a = int(r, 1, 5) * 100 + int(r, 5, 9) * 10 + u1;
  const b = int(r, 1, 3) * 100 + int(r, 5, 9) * 10 + u2;
  const ans = a + b;
  return {
    prompt: `Quanto é ${a} + ${b}?`,
    answer: fmtInt(ans),
    choices: choiceSet(r, ans, [ans - 10, ans - 100, ans - 110], fmtInt),
    steps: [
      `Unidades: ${u1} + ${u2} = ${u1 + u2}, vai 1 para as dezenas.`,
      "Some as dezenas com o 1 que subiu e veja se vai 1 para as centenas.",
      `Juntando tudo dá ${ans}.`
    ]
  };
};

// g2t1 — Tabuada (2 a 5)
const g2t1: BankGen = (r, level) => {
  const t = tierOf(level);
  const a = int(r, 2, 5);
  const b = int(r, 2, scale(level, 7, 9));
  const p = a * b;
  if (t === 1) {
    return {
      prompt: `Quanto é ${a} × ${b}?`,
      answer: fmtInt(p),
      choices: choiceSet(r, p, [a + b, p + a, p - a], fmtInt),
      steps: [`${a} × ${b} quer dizer somar ${a} repetido ${b} vezes.`, `Na tabuada do ${a}: ${a} × ${b} = ${p}.`]
    };
  }
  if (t === 2) {
    return {
      prompt: `Quanto é ${p} ÷ ${a}?`,
      answer: fmtInt(b),
      choices: choiceSet(r, b, [a, b + 1, p - a], fmtInt),
      steps: [`Pergunte: ${a} vezes quanto dá ${p}?`, `${a} × ${b} = ${p}, então ${p} ÷ ${a} = ${b}.`]
    };
  }
  const things: readonly (readonly [string, string, string, string])[] = [
    ["caixa", "caixas", "lápis", "Quantos"],
    ["pacote", "pacotes", "balas", "Quantas"],
    ["cesta", "cestas", "maçãs", "Quantas"],
    ["saco", "sacos", "bolinhas", "Quantas"]
  ];
  const o = pick(r, things);
  if (r() < 0.5) {
    return {
      prompt: `Cada ${o[0]} tem ${a} ${o[2]}. ${o[3]} ${o[2]} há em ${b} ${o[1]}?`,
      answer: fmtInt(p),
      choices: choiceSet(r, p, [a + b, p + a, p - a], fmtInt),
      steps: [`Juntar ${b} grupos de ${a} é multiplicar.`, `${a} × ${b} = ${p}.`]
    };
  }
  return {
    prompt: `Repartindo ${p} ${o[2]} igualmente em ${a} ${o[1]}, ${o[3].toLowerCase()} ficam em cada ${o[0]}?`,
    answer: fmtInt(b),
    choices: choiceSet(r, b, [p - a, a, b + 1], fmtInt),
    steps: ["Repartir em partes iguais é dividir.", `${p} ÷ ${a} = ${b}.`]
  };
};

// g2t2 — Comprimento e massa
const g2t2: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    if (r() < 0.5) {
      const a = int(r, 9, 40);
      const b = int(r, 3, a - 3);
      const ans = a + b;
      return {
        prompt: `Um lápis mede ${a} cm e outro mede ${b} cm. Quanto medem os dois juntos?`,
        answer: CM(ans),
        choices: choiceSet(r, ans, [a - b, ans + 10, ans - 1], CM),
        steps: ["Comprimentos na mesma unidade podem ser somados.", `${a} + ${b} = ${ans}.`]
      };
    }
    const a = int(r, 80, 200);
    const b = int(r, 50, a - 20);
    const ans = a + b;
    return {
      prompt: `Uma maçã pesa ${a} g e uma banana pesa ${b} g. Quanto pesam juntas?`,
      answer: GRAMAS(ans),
      choices: choiceSet(r, ans, [a - b, ans + 100, ans - 10], GRAMAS),
      steps: ["As duas massas estão em gramas, então basta somar.", `${a} + ${b} = ${ans}.`]
    };
  }
  if (t === 2) {
    if (r() < 0.5) {
      const k = int(r, 2, 9);
      const ans = k * 100;
      return {
        prompt: `${k} m são quantos centímetros?`,
        answer: CM(ans),
        choices: choiceSet(r, ans, [k * 10, ans + 10, (k + 1) * 100], CM),
        steps: ["1 m tem 100 cm.", `${k} × 100 = ${ans}.`]
      };
    }
    const k = int(r, 4, 40);
    const ans = k * 10;
    const MM = withUnit("mm");
    return {
      prompt: `${k} cm são quantos milímetros?`,
      answer: MM(ans),
      choices: choiceSet(r, ans, [k, ans + 10, ans - 10], MM),
      steps: ["1 cm tem 10 mm.", `${k} × 10 = ${ans}.`]
    };
  }
  if (r() < 0.5) {
    const m = int(r, 2, 3);
    const c = int(r, 3, 17) * 10;
    const ans = m * 100 - c;
    return {
      prompt: `Uma corda de ${m} m foi cortada e saiu um pedaço de ${c} cm. Quantos centímetros sobraram?`,
      answer: CM(ans),
      choices: choiceSet(r, ans, [m * 100, c - m, ans - 10], CM),
      steps: [`Primeiro passe para a mesma unidade: ${m} m = ${m * 100} cm.`, `${m * 100} - ${c} = ${ans}.`]
    };
  }
  const gramas = int(r, 1, 9) * 50;
  const ans = 1000 - gramas;
  return {
    prompt: `Uma sacola de 1 kg de arroz perdeu ${gramas} g. Quantos gramas ainda restam?`,
    answer: GRAMAS(ans),
    choices: choiceSet(r, ans, [gramas, ans - 100, ans + 10], GRAMAS),
    steps: ["1 kg é o mesmo que 1000 g.", `1000 - ${gramas} = ${ans}.`]
  };
};

// g2t3 — Figuras planas
const SIDE_NAME: Record<number, string> = { 3: "triângulo", 4: "quadrilátero", 5: "pentágono", 6: "hexágono" };

const g2t3: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const sides = int(r, 3, 6);
    const ans = SIDE_NAME[sides];
    const wrongs: string[] = [];
    for (let s = 3; s <= 6; s++) if (s !== sides) wrongs.push(SIDE_NAME[s]);
    return {
      prompt: `Uma figura plana tem ${sides} lados. Qual é o nome dela?`,
      answer: ans,
      choices: choiceTexts(r, ans, wrongs),
      steps: ["O nome da figura vem da quantidade de lados.", `Com ${sides} lados, é o ${ans}.`]
    };
  }
  if (t === 2) {
    const v = int(r, 0, 2);
    if (v === 0) {
      return {
        prompt: "Quantos eixos de simetria tem 1 quadrado?",
        answer: fmtInt(4),
        choices: choiceSet(r, 4, [1, 2, 0], fmtInt),
        steps: ["Dobre o quadrado ao meio de todos os jeitos possíveis.", "Dá para dobrar por 2 retas e por 2 diagonais: 4 eixos."]
      };
    }
    if (v === 1) {
      return {
        prompt: "Quantos eixos de simetria tem 1 retângulo que não é quadrado?",
        answer: fmtInt(2),
        choices: choiceSet(r, 2, [4, 1, 0], fmtInt),
        steps: ["Dobrando pelas diagonais os lados não coincidem.", "Só as 2 dobras pelo meio funcionam: 2 eixos."]
      };
    }
    return {
      prompt: "Quantos lados retos tem 1 círculo?",
      answer: fmtInt(0),
      choices: choiceSet(r, 0, [1, 2, 4], fmtInt),
      steps: ["O contorno do círculo é uma curva.", "Curva não é lado reto, então são 0 lados."]
    };
  }
  if (r() < 0.5) {
    return {
      prompt: "1 quadrado foi cortado ao meio pela diagonal. Quantos triângulos apareceram?",
      answer: fmtInt(2),
      choices: choiceSet(r, 2, [4, 3, 1], fmtInt),
      steps: ["A diagonal liga dois cantos opostos.", "Ela divide o quadrado em 2 triângulos iguais."]
    };
  }
  return {
    prompt: "Uma figura tem 4 cantos retos, mas os 4 lados não são todos iguais. Qual é?",
    answer: "retângulo",
    choices: choiceTexts(r, "retângulo", ["quadrado", "trapézio", "triângulo"]),
    steps: ["O quadrado precisa de 4 lados iguais.", "Com cantos retos e lados diferentes, é o retângulo."]
  };
};

/* ------------------------------------------------------------------ */
/* 3º ano                                                              */
/* ------------------------------------------------------------------ */

// g3t0 — Multiplicação e divisão
const g3t0: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const a = int(r, 2, 9);
    const b = int(r, 2, 9);
    const p = a * b;
    return {
      prompt: `Quanto é ${a} × ${b}?`,
      answer: fmtInt(p),
      choices: choiceSet(r, p, [a + b, p + a, p - a], fmtInt),
      steps: [`Use a tabuada do ${a}.`, `${a} × ${b} = ${p}.`]
    };
  }
  if (t === 2) {
    const a = int(r, 2, 9);
    const b = int(r, 2, 9);
    const p = a * b;
    return {
      prompt: `Quanto é ${p} ÷ ${b}?`,
      answer: fmtInt(a),
      choices: choiceSet(r, a, [b, p - b, a + 1], fmtInt),
      steps: [`Procure o número que vezes ${b} dá ${p}.`, `${a} × ${b} = ${p}, então ${p} ÷ ${b} = ${a}.`]
    };
  }
  const d = int(r, 3, 9);
  const q = int(r, 3, 9);
  const rest = int(r, 1, d - 1);
  const n = d * q + rest;
  if (r() < 0.5) {
    return {
      prompt: `Quanto <b>sobra</b> ao dividir ${n} por ${d}?`,
      answer: fmtInt(rest),
      choices: choiceSet(r, rest, [q, d - rest, rest + 1], fmtInt),
      steps: [`${d} × ${q} = ${d * q}, que é o maior valor que cabe em ${n}.`, `${n} - ${d * q} = ${rest}, esse é o resto.`]
    };
  }
  return {
    prompt: `Com ${n} bolinhas, quantas caixas <b>cheias</b> de ${d} bolinhas dá para montar?`,
    answer: fmtInt(q),
    choices: choiceSet(r, q, [q + 1, rest, d], fmtInt),
    steps: [`${d} × ${q} = ${d * q} e ${d} × ${q + 1} passa de ${n}.`, `Então são ${q} caixas cheias e sobram ${plural(rest, "bolinha", "bolinhas")}.`]
  };
};

// g3t1 — Frações simples
const COPRIMOS: readonly (readonly [number, number])[] = [
  [1, 2],
  [1, 3],
  [2, 3],
  [1, 4],
  [3, 4],
  [1, 5],
  [2, 5],
  [3, 5],
  [4, 5],
  [1, 6],
  [5, 6],
  [1, 8],
  [3, 8],
  [5, 8],
  [7, 8]
];

const g3t1: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const f = pick(r, COPRIMOS);
    const n = f[0];
    const d = f[1];
    const ans = `${n}/${d}`;
    return {
      prompt: `Uma pizza foi dividida em ${d} partes iguais e ${n === 1 ? "1 pedaço foi comido" : `${n} pedaços foram comidos`}. Que fração foi comida?`,
      answer: ans,
      choices: choiceTexts(r, ans, [`${d}/${n}`, `${n + 1}/${d}`, `${n}/${d + 1}`]),
      steps: [
        `O total de partes iguais vai embaixo: ${d}.`,
        `As partes usadas vão em cima: ${n}. Fica ${ans}.`
      ]
    };
  }
  const d = pick(r, [5, 7]);
  if (t === 2) {
    const a = int(r, 1, d - 2);
    const b = int(r, 1, d - 1 - a);
    if (r() < 0.5) {
      const ans = `${a + b}/${d}`;
      return {
        prompt: `Quanto é ${a}/${d} + ${b}/${d}?`,
        answer: ans,
        choices: choiceTexts(r, ans, [`${a + b}/${d * 2}`, `${a + b + 1}/${d}`, `${a + b - 1}/${d}`]),
        steps: [
          "Com o mesmo denominador, somam-se só os numeradores.",
          `${a} + ${b} = ${a + b}, e o denominador continua ${d}.`
        ]
      };
    }
    const soma = a + b;
    const ans = `${a}/${d}`;
    return {
      prompt: `Quanto é ${soma}/${d} - ${b}/${d}?`,
      answer: ans,
      choices: choiceTexts(r, ans, [`${a}/${d * 2}`, `${soma}/${d}`, `${soma + b}/${d}`]),
      steps: [
        "Com o mesmo denominador, subtraem-se só os numeradores.",
        `${soma} - ${b} = ${a}, e o denominador continua ${d}.`
      ]
    };
  }
  if (r() < 0.5) {
    const n = int(r, 1, d - 1);
    const ans = `${d - n}/${d}`;
    return {
      prompt: `Quanto falta para ${n}/${d} completar 1 inteiro?`,
      answer: ans,
      choices: choiceTexts(r, ans, [`${n}/${d}`, `${d - n}/${d + 1}`, `${d}/${d - n}`]),
      steps: [
        `1 inteiro é o mesmo que ${d}/${d}.`,
        `${d} - ${n} = ${d - n}, então falta ${ans}.`
      ]
    };
  }
  const parte = int(r, 2, 5);
  const grupo = int(r, 2, 6);
  const total = parte * grupo;
  return {
    prompt: `Quanto é 1/${parte} de ${total}?`,
    answer: fmtInt(grupo),
    choices: choiceSet(r, grupo, [parte, total - parte, grupo + 1], fmtInt),
    steps: [`Tirar 1/${parte} é repartir em ${parte} partes iguais.`, `${total} ÷ ${parte} = ${grupo}.`]
  };
};

// g3t2 — Perímetro
const g3t2: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const l = int(r, 3, scale(level, 9, 12));
    const ans = 4 * l;
    return {
      prompt: `Um quadrado tem lado de ${l} cm. Qual é o perímetro dele?`,
      answer: CM(ans),
      choices: choiceSet(r, ans, [l * l, l * 2, ans + l], CM),
      steps: ["Perímetro é a soma de todos os lados.", `São 4 lados iguais: 4 × ${l} = ${ans}.`]
    };
  }
  if (t === 2) {
    const a = int(r, 5, 15);
    const b = int(r, 2, a - 1);
    const ans = 2 * (a + b);
    return {
      prompt: `Um retângulo mede ${a} cm de comprimento e ${b} cm de largura. Qual é o perímetro?`,
      answer: CM(ans),
      choices: choiceSet(r, ans, [a + b, a * b, ans + 2], CM),
      steps: [`Some um comprimento e uma largura: ${a} + ${b} = ${a + b}.`, `Cada medida aparece 2 vezes: 2 × ${a + b} = ${ans}.`]
    };
  }
  if (r() < 0.5) {
    const a = int(r, 6, 20);
    const b = int(r, 3, a - 1);
    const p = 2 * (a + b);
    return {
      prompt: `Um retângulo tem perímetro de ${p} cm e um dos lados mede ${a} cm. Quanto mede o outro lado?`,
      answer: CM(b),
      choices: choiceSet(r, b, [p - a, p / 2, b + 1], CM),
      steps: [`Metade do perímetro é um comprimento mais uma largura: ${p} ÷ 2 = ${p / 2}.`, `${p / 2} - ${a} = ${b}.`]
    };
  }
  const x = int(r, 4, 14);
  const y = int(r, 5, 16);
  const z = int(r, 6, 18);
  const ans = x + y + z;
  return {
    prompt: `Um triângulo tem lados de ${x} cm, ${y} cm e ${z} cm. Qual é o perímetro?`,
    answer: CM(ans),
    choices: choiceSet(r, ans, [x + y, ans - z, ans + 10], CM),
    steps: ["Perímetro é o contorno: some os três lados.", `${x} + ${y} + ${z} = ${ans}.`]
  };
};

// g3t3 — Calendário e horas
const g3t3: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const h1 = int(r, 1, 8);
    const k = int(r, 2, 4);
    return {
      prompt: `Uma aula começou às ${fmtTime(h1, 0)} e terminou às ${fmtTime(h1 + k, 0)}. Quanto tempo ela durou?`,
      answer: HORAS(k),
      choices: choiceSet(r, k, [h1 + k, k + 1, k - 1], HORAS),
      steps: ["Para saber a duração, tire a hora de início da hora final.", `${h1 + k} - ${h1} = ${k}.`]
    };
  }
  if (t === 2) {
    const h1 = int(r, 7, 10);
    const k = int(r, 1, 3);
    const ans = k * 60 - 30;
    return {
      prompt: `Das ${fmtTime(h1, 30)} às ${fmtTime(h1 + k, 0)}, quantos minutos passaram?`,
      answer: MINUTOS(ans),
      choices: choiceSet(r, ans, [k * 60, k * 60 + 30, ans - 60], MINUTOS),
      steps: [
        `De ${fmtTime(h1, 30)} até ${fmtTime(h1 + k, 30)} seriam ${k * 60} minutos.`,
        `Mas termina meia hora antes: ${k * 60} - 30 = ${ans}.`
      ]
    };
  }
  if (r() < 0.5) {
    const k = int(r, 2, 5);
    const ans = k * 60 + 30;
    return {
      prompt: `Quantos minutos tem ${k} horas e meia?`,
      answer: MINUTOS(ans),
      choices: choiceSet(r, ans, [k * 60, k * 60 + 50, ans + 60], MINUTOS),
      steps: [`Cada hora tem 60 minutos: ${k} × 60 = ${k * 60}.`, `Meia hora são 30 minutos: ${k * 60} + 30 = ${ans}.`]
    };
  }
  const mes = pick(r, [28, 30, 31]);
  const dia = int(r, 12, mes - 3);
  const ans = mes - dia;
  return {
    prompt: `Hoje é dia ${dia} de um mês com ${mes} dias. Quantos dias faltam para o último dia do mês?`,
    answer: DIAS(ans),
    choices: choiceSet(r, ans, [ans + 1, ans - 1, dia], DIAS),
    steps: ["Conte do dia de hoje até o último dia do mês.", `${mes} - ${dia} = ${ans}.`]
  };
};

/* ------------------------------------------------------------------ */
/* 4º ano                                                              */
/* ------------------------------------------------------------------ */

// g4t0 — Multiplicação e divisão com números grandes
const g4t0: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const a = int(r, 112, scale(level, 260, 432));
    const b = int(r, 3, 9);
    const ans = a * b;
    return {
      prompt: `Quanto é ${a} × ${b}?`,
      answer: fmtInt(ans),
      choices: choiceSet(r, ans, [ans - 10, ans + 100, ans - 100], fmtInt),
      steps: [
        `Multiplique por partes: ${a} = ${Math.floor(a / 100) * 100} + ${a % 100}.`,
        `${Math.floor(a / 100) * 100} × ${b} = ${Math.floor(a / 100) * 100 * b} e ${a % 100} × ${b} = ${(a % 100) * b}.`,
        `Some as partes: ${ans}.`
      ]
    };
  }
  if (t === 2) {
    const a = int(r, 12, 39);
    const b = int(r, 1, 2) * 10 + int(r, 1, 9);
    const ans = a * b;
    const erro = a * (b % 10) + a * Math.floor(b / 10);
    return {
      prompt: `Quanto é ${a} × ${b}?`,
      answer: fmtInt(ans),
      choices: choiceSet(r, ans, [erro, ans + 10, ans - 10], fmtInt),
      steps: [
        `${a} × ${b % 10} = ${a * (b % 10)}.`,
        `${a} × ${Math.floor(b / 10) * 10} = ${a * Math.floor(b / 10) * 10}.`,
        `Some as duas linhas: ${ans}.`
      ]
    };
  }
  const d = int(r, 3, 9);
  const q = int(r, 105, 320);
  const n = d * q;
  return {
    prompt: `Quanto é ${n} ÷ ${d}?`,
    answer: fmtInt(q),
    choices: choiceSet(r, q, [q + 10, q - 10, q + 1], fmtInt),
    steps: [
      `Divida da esquerda para a direita, algarismo por algarismo, sem esquecer o zero do meio.`,
      `Confira multiplicando: ${d} × ${q} = ${n}.`
    ]
  };
};

// g4t1 — Frações e decimais
const FRAC_DEC: readonly (readonly [number, number, number])[] = [
  [1, 2, 0.5],
  [1, 4, 0.25],
  [3, 4, 0.75],
  [1, 5, 0.2],
  [2, 5, 0.4],
  [3, 5, 0.6],
  [1, 10, 0.1],
  [3, 10, 0.3],
  [7, 10, 0.7],
  [1, 20, 0.05],
  [9, 10, 0.9],
  [4, 5, 0.8],
  [3, 20, 0.15],
  [7, 20, 0.35],
  [9, 20, 0.45],
  [13, 20, 0.65],
  [1, 25, 0.04],
  [2, 25, 0.08],
  [3, 25, 0.12],
  [1, 50, 0.02],
  [3, 50, 0.06]
];

const g4t1: BankGen = (r, level) => {
  const t = tierOf(level);
  const f = pick(r, FRAC_DEC);
  const n = f[0];
  const d = f[1];
  const dec = f[2];
  if (t === 1) {
    return {
      prompt: `Escreva a fração ${n}/${d} na forma decimal.`,
      answer: fmtDec(dec),
      choices: choiceSet(r, dec, [dec * 10, dec / 10, dec + 0.1], (x) => fmtDec(x)),
      steps: [`Dividir ${n} por ${d} dá o decimal.`, `${n} ÷ ${d} = ${fmtDec(dec)}.`]
    };
  }
  if (t === 2) {
    const ans = `${n}/${d}`;
    return {
      prompt: `Escreva o decimal ${fmtDec(dec)} na forma de fração simplificada.`,
      answer: ans,
      choices: choiceTexts(r, ans, [`${d}/${n}`, `${n}/${d + 1}`, `${n + 1}/${d}`]),
      steps: [
        `${fmtDec(dec)} é o resultado de uma divisão exata.`,
        `${n} ÷ ${d} = ${fmtDec(dec)}, então a fração é ${ans}.`
      ]
    };
  }
  const add = pick(r, [0.25, 0.5, 0.1]);
  const ans = dec + add;
  return {
    prompt: `Quanto é ${n}/${d} + ${fmtDec(add)}?`,
    answer: fmtDec(ans),
    choices: choiceSet(r, ans, [dec, add, ans + 0.1], (x) => fmtDec(x)),
    steps: [
      `Passe a fração para decimal: ${n}/${d} = ${fmtDec(dec)}.`,
      `Some alinhando a vírgula: ${fmtDec(dec)} + ${fmtDec(add)} = ${fmtDec(ans)}.`
    ]
  };
};

// g4t2 — Ângulos
const g4t2: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const kinds: readonly (readonly [string, number])[] = [
      ["reto", 90],
      ["raso", 180],
      ["de uma volta completa", 360]
    ];
    const k = pick(r, kinds);
    return {
      prompt: `Quantos graus mede 1 ângulo ${k[0]}?`,
      answer: GRAUS(k[1]),
      choices: choiceSet(r, k[1], [45, 60, 90, 180, 360].filter((v) => v !== k[1]), GRAUS),
      steps: ["O ângulo reto tem 90°, o raso tem 180° e a volta completa tem 360°.", `Logo o ângulo ${k[0]} mede ${GRAUS(k[1])}.`]
    };
  }
  if (t === 2) {
    if (r() < 0.5) {
      const a = int(r, 4, 17) * 10;
      const ans = 180 - a;
      return {
        prompt: `Dois ângulos são suplementares, ou seja, somam 180°. Um deles mede ${a}°. Quanto mede o outro?`,
        answer: GRAUS(ans),
        choices: choiceSet(r, ans, [360 - a, a, ans + 10], GRAUS),
        steps: ["Suplementares somam 180°.", `180 - ${a} = ${ans}.`]
      };
    }
    const a = int(r, 1, 8) * 10;
    const ans = 90 - a;
    return {
      prompt: `Dois ângulos são complementares, ou seja, somam 90°. Um deles mede ${a}°. Quanto mede o outro?`,
      answer: GRAUS(ans),
      choices: choiceSet(r, ans, [180 - a, a, ans + 10], GRAUS),
      steps: ["Complementares somam 90°.", `90 - ${a} = ${ans}.`]
    };
  }
  if (r() < 0.5) {
    const a = int(r, 3, 11) * 10;
    const b = int(r, 3, 15 - a / 10) * 10;
    const ans = 180 - a - b;
    return {
      prompt: `Os três ângulos de um triângulo somam 180°. Dois deles medem ${a}° e ${b}°. Quanto mede o terceiro?`,
      answer: GRAUS(ans),
      choices: choiceSet(r, ans, [a + b, 360 - a - b, ans + 10], GRAUS),
      steps: [`Some os dois ângulos conhecidos: ${a} + ${b} = ${a + b}.`, `180 - ${a + b} = ${ans}.`]
    };
  }
  const p = pick(r, [1, 2, 3]);
  const ans = (360 * p) / 4;
  return {
    prompt: `Um ponteiro girou ${p}/4 de uma volta completa (360°). Quantos graus ele girou?`,
    answer: GRAUS(ans),
    choices: choiceSet(r, ans, [360 - ans, 360, 45], GRAUS),
    steps: [`1/4 de volta é 360 ÷ 4 = 90°.`, `${p} × 90 = ${ans}.`]
  };
};

// g4t3 — Área de figuras
const g4t3: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const a = int(r, 3, scale(level, 9, 12));
    const b = int(r, 2, a - 1);
    const ans = a * b;
    return {
      prompt: `Um retângulo mede ${a} cm por ${b} cm. Qual é a área dele?`,
      answer: CM2(ans),
      choices: choiceSet(r, ans, [2 * (a + b), a + b, ans + a], CM2),
      steps: ["Área de retângulo é comprimento × largura.", `${a} × ${b} = ${ans}.`]
    };
  }
  if (t === 2) {
    const l = int(r, 4, 15);
    const ans = l * l;
    return {
      prompt: `Um quadrado tem lado de ${l} cm. Qual é a área dele?`,
      answer: CM2(ans),
      choices: choiceSet(r, ans, [4 * l, 2 * l, ans + l], CM2),
      steps: ["No quadrado, a área é lado × lado.", `${l} × ${l} = ${ans}.`]
    };
  }
  if (r() < 0.5) {
    const base = int(r, 4, 9) * 2;
    const h = int(r, 3, 12);
    const ans = (base * h) / 2;
    return {
      prompt: `Um triângulo tem base de ${base} cm e altura de ${h} cm. Qual é a área?`,
      answer: CM2(ans),
      choices: choiceSet(r, ans, [base * h, base + h, ans + base], CM2),
      steps: [`Multiplique base por altura: ${base} × ${h} = ${base * h}.`, `O triângulo é metade disso: ${base * h} ÷ 2 = ${ans}.`]
    };
  }
  const b2 = int(r, 3, 12);
  const a2 = int(r, 4, 14);
  const area = a2 * b2;
  return {
    prompt: `Um retângulo tem área de ${area} cm² e um dos lados mede ${a2} cm. Quanto mede o outro lado?`,
    answer: CM(b2),
    choices: choiceSet(r, b2, [area - a2, a2, b2 + 2], CM),
    steps: ["Se área é lado × lado, para achar um lado faça a divisão.", `${area} ÷ ${a2} = ${b2}.`]
  };
};

/* ------------------------------------------------------------------ */
/* 5º ano                                                              */
/* ------------------------------------------------------------------ */

// g5t0 — Operações com decimais
const dec1 = (n: number): string => fmtDec(n / 10, 1);
const dec2 = (n: number): string => fmtDec(n / 100, 2);

const g5t0: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const x = int(r, 11, 89);
    const y = int(r, 11, 89);
    const ans = x + y;
    return {
      prompt: `Quanto é ${dec1(x)} + ${dec1(y)}?`,
      answer: dec1(ans),
      choices: choiceSet(r, ans, [ans + 10, ans - 10, ans + 1], dec1),
      steps: ["Alinhe as vírgulas antes de somar.", `${dec1(x)} + ${dec1(y)} = ${dec1(ans)}.`]
    };
  }
  if (t === 2) {
    const x = int(r, 320, 900);
    const y = int(r, 105, 295);
    const ans = x - y;
    return {
      prompt: `Quanto é ${dec2(x)} - ${dec2(y)}?`,
      answer: dec2(ans),
      choices: choiceSet(r, ans, [ans + 100, ans - 100, ans + 10], dec2),
      steps: [
        "Complete com zero para as duas terem o mesmo número de casas.",
        `Alinhando as vírgulas: ${dec2(x)} - ${dec2(y)} = ${dec2(ans)}.`
      ]
    };
  }
  if (r() < 0.5) {
    const x = int(r, 12, 49);
    const k = int(r, 3, 9);
    const ans = x * k;
    return {
      prompt: `Quanto é ${dec1(x)} × ${k}?`,
      answer: dec1(ans),
      choices: choiceSet(r, ans, [ans * 10, Math.round(ans / 10), ans + 10], dec1),
      steps: [
        `Multiplique sem a vírgula: ${x} × ${k} = ${ans}.`,
        `O primeiro número tinha 1 casa decimal, então a resposta também tem: ${dec1(ans)}.`
      ]
    };
  }
  const k = int(r, 3, 8);
  const q = int(r, 12, 60);
  const x = q * k;
  return {
    prompt: `Quanto é ${dec1(x)} ÷ ${k}?`,
    answer: dec1(q),
    choices: choiceSet(r, q, [q * 10, Math.round(q / 10), q + 10], dec1),
    steps: [
      `Divida sem a vírgula: ${x} ÷ ${k} = ${q}.`,
      `Recoloque 1 casa decimal: ${dec1(q)}.`
    ]
  };
};

// g5t1 — Frações (soma, subtração, multiplicação, divisão)
interface FracItem {
  q: string;
  a: string;
  w: readonly string[];
  s: readonly string[];
}

const FRAC_T1: readonly FracItem[] = [
  {
    q: "1/6 + 3/6",
    a: "2/3",
    w: ["4/12", "5/6", "3/6"],
    s: ["Mesmo denominador: 1 + 3 = 4, então 4/6.", "Simplifique dividindo por 2: 4/6 = 2/3."]
  },
  {
    q: "2/8 + 2/8",
    a: "1/2",
    w: ["4/16", "5/8", "2/8"],
    s: ["Mesmo denominador: 2 + 2 = 4, então 4/8.", "Simplifique dividindo por 4: 4/8 = 1/2."]
  },
  {
    q: "7/10 - 2/10",
    a: "1/2",
    w: ["5/20", "9/10", "4/10"],
    s: ["Mesmo denominador: 7 - 2 = 5, então 5/10.", "Simplifique dividindo por 5: 5/10 = 1/2."]
  },
  {
    q: "5/12 + 3/12",
    a: "2/3",
    w: ["8/24", "9/12", "7/12"],
    s: ["Mesmo denominador: 5 + 3 = 8, então 8/12.", "Simplifique dividindo por 4: 8/12 = 2/3."]
  }
];

const FRAC_T2: readonly FracItem[] = [
  {
    q: "1/2 + 1/3",
    a: "5/6",
    w: ["2/5", "2/6", "4/6"],
    s: ["O denominador comum é 6: 1/2 = 3/6 e 1/3 = 2/6.", "3/6 + 2/6 = 5/6."]
  },
  {
    q: "1/2 + 1/4",
    a: "3/4",
    w: ["2/6", "1/6", "5/4"],
    s: ["O denominador comum é 4: 1/2 = 2/4.", "2/4 + 1/4 = 3/4."]
  },
  {
    q: "2/3 + 1/6",
    a: "5/6",
    w: ["3/9", "3/6", "2/18"],
    s: ["O denominador comum é 6: 2/3 = 4/6.", "4/6 + 1/6 = 5/6."]
  },
  {
    q: "3/4 - 1/2",
    a: "1/4",
    w: ["2/2", "3/2", "2/4"],
    s: ["O denominador comum é 4: 1/2 = 2/4.", "3/4 - 2/4 = 1/4."]
  },
  {
    q: "5/6 - 1/2",
    a: "1/3",
    w: ["4/4", "4/6", "5/4"],
    s: ["O denominador comum é 6: 1/2 = 3/6.", "5/6 - 3/6 = 2/6, que simplificado é 1/3."]
  }
];

const FRAC_T3: readonly FracItem[] = [
  {
    q: "2/3 × 1/4",
    a: "1/6",
    w: ["2/7", "3/12", "8/3"],
    s: ["Multiplique em cima e embaixo: 2 × 1 = 2 e 3 × 4 = 12.", "2/12 simplificado por 2 dá 1/6."]
  },
  {
    q: "3/4 × 2/5",
    a: "3/10",
    w: ["5/9", "6/9", "15/8"],
    s: ["Multiplique em cima e embaixo: 3 × 2 = 6 e 4 × 5 = 20.", "6/20 simplificado por 2 dá 3/10."]
  },
  {
    q: "3/5 × 5/6",
    a: "1/2",
    w: ["8/11", "15/11", "18/25"],
    s: ["Multiplique em cima e embaixo: 3 × 5 = 15 e 5 × 6 = 30.", "15/30 simplificado por 15 dá 1/2."]
  },
  {
    q: "1/2 ÷ 1/4",
    a: "2",
    w: ["1/8", "8", "1/2"],
    s: ["Dividir é multiplicar pelo inverso: 1/2 × 4/1.", "1 × 4 = 4 e 2 × 1 = 2, então 4/2 = 2."]
  },
  {
    q: "2/3 ÷ 1/6",
    a: "4",
    w: ["2/18", "1/4", "12"],
    s: ["Dividir é multiplicar pelo inverso: 2/3 × 6/1.", "2 × 6 = 12 e 3 × 1 = 3, então 12/3 = 4."]
  }
];

const g5t1: BankGen = (r, level) => {
  const t = tierOf(level);
  const item = pick(r, t === 1 ? FRAC_T1 : t === 2 ? FRAC_T2 : FRAC_T3);
  return {
    prompt: `Quanto é ${item.q}? Escreva na forma mais simples.`,
    answer: item.a,
    choices: choiceTexts(r, item.a, item.w),
    steps: item.s.slice()
  };
};

// g5t2 — Volume
const g5t2: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const a = int(r, 2, scale(level, 6, 9));
    const ans = a * a * a;
    return {
      prompt: `Um cubo tem aresta de ${a} cm. Qual é o volume dele?`,
      answer: CM3(ans),
      choices: choiceSet(r, ans, [6 * a * a, 3 * a, a * a], CM3),
      steps: ["Volume do cubo é aresta × aresta × aresta.", `${a} × ${a} × ${a} = ${ans}.`]
    };
  }
  if (t === 2) {
    const a = int(r, 2, 9);
    const b = int(r, 2, 9);
    const c = int(r, 2, 9);
    const ans = a * b * c;
    return {
      prompt: `Uma caixa mede ${a} cm × ${b} cm × ${c} cm. Qual é o volume dela?`,
      answer: CM3(ans),
      choices: choiceSet(r, ans, [a + b + c, a * b, 2 * (a * b + b * c + a * c)], CM3),
      steps: [`Multiplique as três medidas: ${a} × ${b} = ${a * b}.`, `${a * b} × ${c} = ${ans}.`]
    };
  }
  if (r() < 0.5) {
    const meio = int(r, 2, 9) * 500;
    const ans = meio / 1000;
    return {
      prompt: `Um aquário tem ${meio} cm³ de água. Quantos litros são? (1 L = 1000 cm³)`,
      answer: LITROS(ans),
      choices: choiceSet(r, ans, [ans * 10, ans / 10, ans + 1], LITROS),
      steps: ["Para passar de cm³ para litros, divida por 1000.", `${meio} ÷ 1000 = ${fmtDec(ans)}.`]
    };
  }
  const litros = int(r, 3, 19) * 500;
  const ans = litros;
  return {
    prompt: `Uma garrafa tem ${fmtDec(litros / 1000)} L. Quantos mililitros são? (1 L = 1000 mL)`,
    answer: withUnit("mL")(ans),
    choices: choiceSet(r, ans, [litros / 10, litros / 100, litros + 100], withUnit("mL")),
    steps: ["Para passar de litros para mililitros, multiplique por 1000.", `${fmtDec(litros / 1000)} × 1000 = ${ans}.`]
  };
};

// g5t3 — Porcentagem básica
const g5t3: BankGen = (r, level) => {
  const t = tierOf(level);
  const p = pick(r, [10, 25, 50]);
  const base = int(r, 2, 20) * 20;
  const parte = (base * p) / 100;
  if (t === 1) {
    return {
      prompt: `Quanto é ${p}% de ${base}?`,
      answer: fmtInt(parte),
      choices: choiceSet(r, parte, [base / 10, base / 4, base / 2], fmtInt),
      steps: [`${p}% significa ${p} de cada 100.`, `${base} × ${p} ÷ 100 = ${parte}.`]
    };
  }
  if (t === 2) {
    const ans = base - parte;
    return {
      prompt: `Uma camiseta custa ${base} reais e teve ${p}% de desconto. Quanto ela passou a custar?`,
      answer: REAIS(ans),
      choices: choiceSet(r, ans, [parte, base / 2, ans - 10], REAIS),
      steps: [`Primeiro calcule o desconto: ${p}% de ${base} = ${parte}.`, `Agora tire do preço: ${base} - ${parte} = ${ans}.`]
    };
  }
  return {
    prompt: `De ${base} figurinhas, ${parte} são douradas. Que porcentagem das figurinhas é dourada?`,
    answer: PCT(p),
    choices: choiceSet(r, p, [10, 25, 50, 20, 75].filter((v) => v !== p), PCT),
    steps: [`Compare a parte com o total: ${parte} de ${base}.`, `${parte} ÷ ${base} = ${fmtDec(p / 100)}, ou seja, ${p}%.`]
  };
};

/* ------------------------------------------------------------------ */
/* 6º ano                                                              */
/* ------------------------------------------------------------------ */

// g6t0 — Razão e proporção
const RAZOES: readonly (readonly [number, number])[] = [
  [2, 3],
  [3, 4],
  [3, 5],
  [4, 5],
  [5, 6],
  [2, 5],
  [1, 3],
  [5, 7]
];

const INVERSAS: readonly (readonly [number, number, number, number, number])[] = [
  [6, 4, 3, 8, 2],
  [4, 6, 2, 12, 3],
  [2, 12, 4, 6, 24],
  [10, 6, 5, 12, 3]
];

const g6t0: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const razao = pick(r, RAZOES);
    const m = razao[0];
    const n = razao[1];
    const k = int(r, 3, 6);
    const ans = `${m}/${n}`;
    return {
      prompt: `Numa turma há ${m * k} meninos e ${n * k} meninas. Qual é a razão meninos : meninas na forma mais simples?`,
      answer: ans,
      choices: choiceTexts(r, ans, [`${n}/${m}`, `${m + 1}/${n}`, `${m}/${n + 1}`]),
      steps: [
        `Escreva a razão ${m * k}/${n * k}.`,
        `Divida os dois números por ${k}: ${ans}.`
      ]
    };
  }
  if (t === 2) {
    const c = int(r, 3, 9);
    const q1 = int(r, 2, 5);
    const q2 = q1 + int(r, 1, 4);
    const p1 = q1 * c;
    const ans = q2 * c;
    return {
      prompt: `Se ${q1} cadernos custam ${p1} reais, quanto custam ${q2} cadernos do mesmo tipo?`,
      answer: REAIS(ans),
      choices: choiceSet(r, ans, [p1 + (q2 - q1), (q2 - q1) * c, ans + c], REAIS),
      steps: [`Ache o preço de 1 caderno: ${p1} ÷ ${q1} = ${c}.`, `Agora multiplique: ${c} × ${q2} = ${ans}.`]
    };
  }
  if (r() < 0.5) {
    const f = pick(r, [15, 20, 25, 50]);
    const cm1 = int(r, 2, 4);
    const cm2 = cm1 + int(r, 1, 5);
    const km1 = cm1 * f;
    const ans = cm2 * f;
    return {
      prompt: `Num mapa, ${cm1} cm representam ${km1} km. Quantos quilômetros representam ${cm2} cm?`,
      answer: withUnit("km")(ans),
      choices: choiceSet(r, ans, [km1 + (cm2 - cm1), ans - f, ans + f], withUnit("km")),
      steps: [`Cada centímetro vale ${km1} ÷ ${cm1} = ${f} km.`, `${f} × ${cm2} = ${ans}.`]
    };
  }
  const row = pick(r, INVERSAS);
  return {
    prompt: `${row[0]} pintores pintam um muro em ${row[1]} horas. Trabalhando no mesmo ritmo, quantas horas ${row[2]} pintores levariam?`,
    answer: HORAS(row[3]),
    choices: choiceSet(r, row[3], [row[4], row[1], row[3] + 1], HORAS),
    steps: [
      `O trabalho total é ${row[0]} × ${row[1]} = ${row[0] * row[1]} horas de pintor.`,
      `Com menos gente o tempo aumenta: ${row[0] * row[1]} ÷ ${row[2]} = ${row[3]}.`
    ]
  };
};

// g6t1 — Porcentagem
const g6t1: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const p = pick(r, [10, 20, 50]);
    const base = int(r, 4, 20) * 10;
    const desconto = (base * p) / 100;
    const ans = base - desconto;
    return {
      prompt: `Um jogo custa ${base} reais e está com ${p}% de desconto. Quanto você paga?`,
      answer: REAIS(ans),
      choices: choiceSet(r, ans, [desconto, base - p, base + desconto], REAIS),
      steps: [`O desconto é ${p}% de ${base} = ${desconto}.`, `${base} - ${desconto} = ${ans}.`]
    };
  }
  if (t === 2) {
    const p = pick(r, [10, 15, 20]);
    const base = int(r, 2, 12) * 100;
    const aumento = (base * p) / 100;
    const ans = base + aumento;
    return {
      prompt: `Um salário de ${base} reais recebeu aumento de ${p}%. Qual é o novo valor?`,
      answer: REAIS(ans),
      choices: choiceSet(r, ans, [aumento, base + p, base - aumento], REAIS),
      steps: [`O aumento é ${p}% de ${base} = ${aumento}.`, `${base} + ${aumento} = ${ans}.`]
    };
  }
  const p = pick(r, [4, 10, 12, 20, 24, 30, 40]);
  const base = int(r, 2, 10) * 50;
  const parte = (base * p) / 100;
  return {
    prompt: `De ${base} alunos, ${parte} usam óculos. Que porcentagem dos alunos usa óculos?`,
    answer: PCT(p),
    choices: choiceSet(r, p, [p * 2, Math.round(p / 2), p + 5], PCT),
    steps: [`Divida a parte pelo total: ${parte} ÷ ${base} = ${fmtDec(p / 100)}.`, `Multiplique por 100: ${p}%.`]
  };
};

// g6t2 — Área do círculo
const PI = 3.14;
const g6t2: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const raio = int(r, 2, scale(level, 6, 9));
    const ans = PI * raio * raio;
    const fmt = (n: number): string => `${fmtDec(n, 2)} cm²`;
    return {
      prompt: `Um círculo tem raio de ${raio} cm. Qual é a área? (use π = 3,14)`,
      answer: fmt(ans),
      choices: choiceSet(r, ans, [2 * PI * raio, PI * raio, 2 * PI * raio * raio], fmt),
      steps: ["A área do círculo é π × raio × raio.", `3,14 × ${raio} × ${raio} = ${fmtDec(ans, 2)}.`]
    };
  }
  if (t === 2) {
    const raio = int(r, 2, 12);
    const ans = 2 * PI * raio;
    const fmt = (n: number): string => `${fmtDec(n, 2)} cm`;
    return {
      prompt: `Um círculo tem raio de ${raio} cm. Qual é o comprimento da circunferência? (use π = 3,14)`,
      answer: fmt(ans),
      choices: choiceSet(r, ans, [PI * raio * raio, PI * raio, 4 * PI * raio], fmt),
      steps: ["O comprimento da circunferência é 2 × π × raio.", `2 × 3,14 × ${raio} = ${fmtDec(ans, 2)}.`]
    };
  }
  const diam = int(r, 2, 9) * 2;
  const raio = diam / 2;
  const fmt = (n: number): string => `${fmtDec(n, 2)} cm²`;
  const ans = PI * raio * raio;
  return {
    prompt: `Um círculo tem diâmetro de ${diam} cm. Qual é a área? (use π = 3,14)`,
    answer: fmt(ans),
    choices: choiceSet(r, ans, [PI * diam * diam, 2 * PI * raio, ans / 2], fmt),
    steps: [
      `O raio é metade do diâmetro: ${diam} ÷ 2 = ${raio}.`,
      `Área = π × raio × raio = 3,14 × ${raio} × ${raio} = ${fmtDec(ans, 2)}.`
    ]
  };
};

// g6t3 — Introdução à álgebra (único tópico do Shougakkou com incógnita)
const g6t3: BankGen = (r, level) => {
  const t = tierOf(level);
  if (t === 1) {
    const b = int(r, 2, 15);
    const c = int(r, 2, 20);
    if (r() < 0.5) {
      const x = c - b > 0 ? c - b : c;
      const soma = x + b;
      return {
        prompt: `Resolva: x + ${b} = ${soma}. Qual é o valor de x?`,
        answer: fmtInt(x),
        choices: choiceSet(r, x, [soma, soma + b, x + 1], fmtInt),
        steps: [`Para isolar o x, tire ${b} dos dois lados.`, `x = ${soma} - ${b} = ${x}.`]
      };
    }
    const x = c + b;
    return {
      prompt: `Resolva: x - ${b} = ${c}. Qual é o valor de x?`,
      answer: fmtInt(x),
      choices: choiceSet(r, x, [c, c - b, x + 1], fmtInt),
      steps: [`Para isolar o x, some ${b} nos dois lados.`, `x = ${c} + ${b} = ${x}.`]
    };
  }
  if (t === 2) {
    const a = int(r, 2, 9);
    const x = int(r, 2, 12);
    const c = a * x;
    return {
      prompt: `Resolva: ${a}x = ${c}. Qual é o valor de x?`,
      answer: fmtInt(x),
      choices: choiceSet(r, x, [c, c - a, x + 1], fmtInt),
      steps: [`${a}x quer dizer ${a} vezes x, então divida os dois lados por ${a}.`, `x = ${c} ÷ ${a} = ${x}.`]
    };
  }
  const a = int(r, 2, 6);
  const x = int(r, 2, 12);
  const b = int(r, 3, 15);
  const c = a * x + b;
  return {
    prompt: `Resolva: ${a}x + ${b} = ${c}. Qual é o valor de x?`,
    answer: fmtInt(x),
    choices: choiceSet(r, x, [c - b, c, x + 1], fmtInt),
    steps: [
      `Primeiro tire ${b} dos dois lados: ${a}x = ${c - b}.`,
      `Agora divida por ${a}: x = ${c - b} ÷ ${a} = ${x}.`
    ]
  };
};

/* ------------------------------------------------------------------ */
/* variações extras: os geradores originais têm poucas combinações; estes   */
/* são sorteados junto com eles para a sessão não repetir questão.          */
/* ------------------------------------------------------------------ */

/** sorteia entre o gerador original e as variações extras */
function widen(base: BankGen, extras: readonly BankGen[]): BankGen {
  return (r, level) => {
    const all = [base, ...extras];
    return all[Math.floor(r() * all.length)](r, level);
  };
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const fracText = (n: number, d: number): string => {
  const g = gcd(n, d);
  const nn = n / g, dd = d / g;
  return dd === 1 ? String(nn) : `${nn}/${dd}`;
};

const OBJETO_FORMA: readonly (readonly [string, string])[] = [
  ["uma bola", "círculo"], ["uma moeda", "círculo"], ["uma roda de bicicleta", "círculo"],
  ["a tampa de uma panela", "círculo"], ["uma folha de caderno", "retângulo"], ["uma porta", "retângulo"],
  ["a tela de uma televisão", "retângulo"], ["um lenço dobrado", "quadrado"], ["uma janela quadrada", "quadrado"],
  ["uma bandeirinha de festa junina", "triângulo"], ["uma placa de atenção na estrada", "triângulo"],
];
const FORMAS_1 = ["círculo", "quadrado", "triângulo", "retângulo"];

const x1t2a: BankGen = (r) => {
  const o = pick(r, OBJETO_FORMA);
  return {
    prompt: `Escolha <b>1</b> figura: qual lembra ${o[0]}?`,
    answer: o[1],
    choices: choiceTexts(r, o[1], FORMAS_1.filter((f) => f !== o[1])),
    steps: [`Pense no formato de ${o[0]}.`, `Ele lembra o ${o[1]}.`]
  };
};
const x1t2b: BankGen = (r) => {
  const a = int(r, 1, 6), b = int(r, 1, 6);
  const ans = a + b;
  return {
    prompt: `Em um desenho há ${plural(a, "triângulo", "triângulos")} e ${plural(b, "quadrado", "quadrados")}. Quantas figuras há ao todo?`,
    answer: fmtInt(ans),
    choices: choiceSet(r, ans, [a * b, ans + 1, ans - 1], fmtInt),
    steps: ["Junte as figuras de cada tipo.", `${a} + ${b} = ${ans}.`]
  };
};
const x1t2c: BankGen = (r) => {
  const f = pick(r, [["triângulo", 3], ["quadrado", 4], ["retângulo", 4], ["círculo", 0]] as const);
  return {
    prompt: `Quantos lados retos tem <b>1</b> ${f[0]}?`,
    answer: fmtInt(f[1]),
    choices: choiceSet(r, f[1], [f[1] + 1, f[1] + 2, f[1] === 0 ? 3 : f[1] - 1], fmtInt),
    steps: ["Conte só os lados retos, um por um.", `O ${f[0]} tem ${f[1]}.`]
  };
};

const FIG: readonly (readonly [string, number, string])[] = [
  ["triângulo", 3, "triângulos"], ["quadrado", 4, "quadrados"], ["pentágono", 5, "pentágonos"], ["hexágono", 6, "hexágonos"]
];
const FIG_NOMES: readonly (readonly [string, number])[] = [
  ["triângulo", 3], ["quadrilátero", 4], ["pentágono", 5], ["hexágono", 6], ["heptágono", 7], ["octógono", 8]
];
const x2t3a: BankGen = (r) => {
  const f = pick(r, FIG_NOMES);
  return {
    prompt: `Quantos cantos tem <b>1</b> ${f[0]}?`,
    answer: fmtInt(f[1]),
    choices: choiceSet(r, f[1], [f[1] + 1, f[1] - 1, f[1] + 2], fmtInt),
    steps: ["Numa figura de lados retos, cantos e lados são em mesmo número.", `O ${f[0]} tem ${f[1]} cantos.`]
  };
};
const x2t3b: BankGen = (r) => {
  const f = pick(r, FIG), k = int(r, 2, 5);
  const ans = f[1] * k;
  return {
    prompt: `${k} ${f[2]} juntos têm quantos lados no total?`,
    answer: fmtInt(ans),
    choices: choiceSet(r, ans, [ans + f[1], k + f[1], ans - k], fmtInt),
    steps: [`Cada ${f[0]} tem ${f[1]} lados.`, `${k} × ${f[1]} = ${ans}.`]
  };
};
const x2t3c: BankGen = (r) => {
  const f = pick(r, FIG_NOMES);
  return {
    prompt: `Uma figura tem ${f[1]} cantos. Qual é o nome dela?`,
    answer: f[0],
    choices: choiceTexts(r, f[0], FIG_NOMES.filter((n) => n[0] !== f[0]).slice(0, 4).map((n) => n[0])),
    steps: ["Cantos e lados são em mesmo número.", `Com ${f[1]}, é o ${f[0]}.`]
  };
};

const REG_SHAPES: readonly (readonly [string, number])[] = [
  ["triângulo equilátero", 3], ["quadrado", 4], ["losango", 4], ["pentágono regular", 5], ["hexágono regular", 6]
];
const x3t2a: BankGen = (r) => {
  const f = pick(r, REG_SHAPES), l = int(r, 3, 12);
  const ans = f[1] * l;
  return {
    prompt: `Um ${f[0]} tem todos os lados de ${l} cm. Qual é o perímetro dele?`,
    answer: CM(ans),
    choices: choiceSet(r, ans, [l * l, ans + l, ans - l], CM),
    steps: ["Perímetro é a soma de todos os lados.", `São ${f[1]} lados iguais: ${f[1]} × ${l} = ${ans}.`]
  };
};

const x4t2a: BankGen = (r) => {
  let deg = int(r, 2, 17) * 10 + 5 * int(r, 0, 1);
  if (deg === 90) deg = 85;
  const ans = deg < 90 ? "agudo" : "obtuso";
  return {
    prompt: `Um ângulo mede ${deg}°. Ele é agudo, reto ou obtuso?`,
    answer: ans,
    choices: choiceTexts(r, ans, ["agudo", "reto", "obtuso", "raso"].filter((x) => x !== ans)),
    steps: ["Agudo mede menos de 90°, reto mede 90° e obtuso mede mais de 90°.", `${deg}° é ${deg < 90 ? "menor" : "maior"} que 90°: é ${ans}.`]
  };
};
const x4t2b: BankGen = (r) => {
  const a = int(r, 2, 16) * 5;
  const ans = 90 - a;
  return {
    prompt: `Dois ângulos juntos formam um ângulo reto (90°). Um deles mede ${a}°. Quanto mede o outro?`,
    answer: GRAUS(ans),
    choices: choiceSet(r, ans, [a, 180 - a, ans + 10], GRAUS),
    steps: ["Um ângulo reto mede 90°.", `90° − ${a}° = ${ans}°.`]
  };
};
const x4t2c: BankGen = (r) => {
  const a = int(r, 2, 16) * 5;
  const ans = a * 2;
  return {
    prompt: `O dobro de um ângulo de ${a}° mede quantos graus?`,
    answer: GRAUS(ans),
    choices: choiceSet(r, ans, [a, a + 90, ans + 10], GRAUS),
    steps: ["O dobro é o número vezes 2.", `${a}° × 2 = ${ans}°.`]
  };
};

/** frações com resposta sempre simplificada, geradas por conta (sem lista fixa) */
const x5t1: BankGen = (r) => {
  const kind = Math.floor(r() * 4);
  const fmtQ = (q: string) => `Quanto é ${q}? Escreva na forma mais simples.`;
  const nota = (n: number, d: number, ans: string) => (ans === `${n}/${d}` ? "Já está na forma mais simples." : `Simplifique: ${n}/${d} = ${ans}.`);
  if (kind === 0) {
    const d = pick(r, [4, 5, 6, 8, 10, 12]);
    const a = int(r, 1, d - 2), b = int(r, 1, d - a - 1);
    const n = a + b, ans = fracText(n, d);
    return {
      prompt: fmtQ(`${a}/${d} + ${b}/${d}`),
      answer: ans,
      choices: choiceTexts(r, ans, [`${n}/${2 * d}`, `${a * b}/${d}`, `${n}/${d + 1}`].filter((w) => w !== ans)),
      steps: [`Mesmo denominador: ${a} + ${b} = ${n}, então ${n}/${d}.`, nota(n, d, ans)]
    };
  }
  if (kind === 1) {
    const d = pick(r, [4, 5, 6, 8, 10, 12]);
    const a = int(r, 2, d - 1), b = int(r, 1, a - 1);
    const n = a - b, ans = fracText(n, d);
    return {
      prompt: fmtQ(`${a}/${d} − ${b}/${d}`),
      answer: ans,
      choices: choiceTexts(r, ans, [`${n}/${2 * d}`, `${a + b}/${d}`, `${n}/${d + 1}`].filter((w) => w !== ans)),
      steps: [`Mesmo denominador: ${a} − ${b} = ${n}, então ${n}/${d}.`, nota(n, d, ans)]
    };
  }
  const a = int(r, 1, 5), b = int(r, 2, 6), c = int(r, 1, 5), d = int(r, 2, 6);
  if (kind === 2) {
    const n = a * c, dd = b * d, ans = fracText(n, dd);
    return {
      prompt: fmtQ(`${a}/${b} × ${c}/${d}`),
      answer: ans,
      choices: choiceTexts(r, ans, [`${a + c}/${b + d}`, `${a * d}/${b * c}`, `${n}/${b + d}`].filter((w) => w !== ans)),
      steps: [`Multiplique em cima e embaixo: ${a} × ${c} = ${n} e ${b} × ${d} = ${dd}.`, nota(n, dd, ans)]
    };
  }
  const n = a * d, dd = b * c, ans = fracText(n, dd);
  return {
    prompt: fmtQ(`${a}/${b} ÷ ${c}/${d}`),
    answer: ans,
    choices: choiceTexts(r, ans, [`${a * c}/${b * d}`, `${b * c}/${a * d}`, `${a}/${b * d}`].filter((w) => w !== ans)),
    steps: [`Dividir é multiplicar pelo inverso: ${a}/${b} × ${d}/${c}.`, `${a} × ${d} = ${n} e ${b} × ${c} = ${dd}. ${nota(n, dd, ans)}`]
  };
};

const x5t2a: BankGen = (r) => {
  const a = int(r, 2, 6);
  const v = a * a * a;
  return {
    prompt: `Um cubo tem volume de ${v} cm³. Quanto mede a aresta dele?`,
    answer: CM(a),
    choices: choiceSet(r, a, [a + 1, a * 3, Math.round(v / 3)], CM),
    steps: ["Procure o número que multiplicado 3 vezes por ele mesmo dá o volume.", `${a} × ${a} × ${a} = ${v}, então a aresta é ${a} cm.`]
  };
};
const x5t2b: BankGen = (r) => {
  const base = int(r, 3, 12) * 2, h = int(r, 2, 9);
  const ans = base * h;
  return {
    prompt: `Uma caixa tem área da base de ${base} cm² e altura de ${h} cm. Qual é o volume dela?`,
    answer: CM3(ans),
    choices: choiceSet(r, ans, [base + h, ans + base, ans - h], CM3),
    steps: ["Volume é a área da base vezes a altura.", `${base} × ${h} = ${ans}.`]
  };
};

const x6t2a: BankGen = (r) => {
  const d = int(r, 2, 20);
  const ans = PI * d;
  const fmtC = (n: number): string => `${fmtDec(n, 2)} cm`;
  return {
    prompt: `Um círculo tem diâmetro de ${d} cm. Qual é o comprimento da circunferência? (use π = 3,14)`,
    answer: fmtC(ans),
    choices: choiceSet(r, ans, [PI * d * d, 2 * PI * d, PI * d / 2], fmtC),
    steps: ["O comprimento da circunferência é π × diâmetro.", `3,14 × ${d} = ${fmtDec(ans, 2)}.`]
  };
};
const x6t2b: BankGen = (r) => {
  const raio = int(r, 2, 12);
  const ans = PI * raio * raio;
  const fmtA = (n: number): string => `${fmtDec(n, 2)} cm²`;
  return {
    prompt: `Um círculo tem raio de ${raio} cm. Qual é a área? (use π = 3,14)`,
    answer: fmtA(ans),
    choices: choiceSet(r, ans, [2 * PI * raio, PI * raio, 2 * PI * raio * raio], fmtA),
    steps: ["A área do círculo é π × raio × raio.", `3,14 × ${raio} × ${raio} = ${fmtDec(ans, 2)}.`]
  };
};

/** 1º ano, Nível 2 (meia hora): outras formas de perguntar a mesma ideia */
const x1t3: BankGen = (r, level) => {
  if (tierOf(level) !== 2) return g1t3(r, level);
  const h = int(r, 1, 11);
  if (r() < 0.5) {
    const ans = "no 6";
    return {
      prompt: `São ${fmtTime(h, 30)}. Em que número está o ponteiro grande?`,
      answer: ans,
      choices: choiceTexts(r, ans, ["no 12", "no 3", "no 9"]),
      steps: ["Meia hora são 30 minutos.", "Os 30 minutos ficam no número 6."]
    };
  }
  const ans = fmtTime(h, 30);
  return {
    prompt: `Meia hora depois das ${fmtTime(h, 0)} são quantas horas?`,
    answer: ans,
    choices: choiceTexts(r, ans, [fmtTime(h, 0), fmtTime(h + 1, 0), fmtTime(h + 1, 30)]),
    steps: ["Meia hora são 30 minutos.", `${fmtTime(h, 0)} mais 30 minutos são ${ans}.`]
  };
};

/* ------------------------------------------------------------------ */

export const SHOU_GENERATORS: Record<string, BankGen> = {
  g1t0,
  g1t1,
  g1t2: widen(g1t2, [x1t2a, x1t2b, x1t2c]),
  g1t3: x1t3,
  g2t0,
  g2t1,
  g2t2,
  g2t3: widen(g2t3, [x2t3a, x2t3b, x2t3c]),
  g3t0,
  g3t1,
  g3t2: widen(g3t2, [x3t2a]),
  g3t3,
  g4t0,
  g4t1,
  g4t2: widen(g4t2, [x4t2a, x4t2b, x4t2c]),
  g4t3,
  g5t0,
  g5t1: widen(g5t1, [x5t1, x5t1]),
  g5t2: widen(g5t2, [x5t2a, x5t2b]),
  g5t3,
  g6t0,
  g6t1,
  g6t2: widen(g6t2, [x6t2a, x6t2b]),
  g6t3
};
