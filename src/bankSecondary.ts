// bankSecondary.ts — banco determinístico de exercícios do Chuugakkou (7º-9º) e do Colegial (10º-12º).
// Cada gerador é puro: toda a aleatoriedade vem do RNG injetado `r()`.
// Nada de Math.random, Date ou console aqui dentro.

import type { BankExercise, BankGen, Rnd } from "./bankTypes";

/* ------------------------------------------------------------------ *
 * Helpers
 * ------------------------------------------------------------------ */

function clamp(n: number, lo: number, hi: number): number {
  return n < lo ? lo : n > hi ? hi : n;
}

/** 1 = fundamentos (1,0-1,49) | 2 = desafio (1,5-2,49) | 3 = mestre (2,5-3,0) */
function tierOf(level: number): number {
  return Math.round(clamp(level, 1, 3));
}

function ri(r: Rnd, lo: number, hi: number): number {
  const n = lo + Math.floor(r() * (hi - lo + 1));
  return n > hi ? hi : n;
}

function pick<T>(r: Rnd, xs: readonly T[]): T {
  const i = Math.floor(r() * xs.length);
  return xs[i < xs.length ? i : xs.length - 1];
}

function shuffle(r: Rnd, xs: string[]): string[] {
  for (let i = xs.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    const t = xs[i];
    xs[i] = xs[j];
    xs[j] = t;
  }
  return xs;
}

/** inteiro puro, sem separador de milhar */
function fi(n: number): string {
  return String(Math.round(n));
}

/** decimal com vírgula, sem zeros à direita: 1.5 -> "1,5" | 2 -> "2" */
function fd(n: number): string {
  let s = n.toFixed(2);
  if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, "");
  return s.replace(".", ",");
}

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a || 1;
}

/** fração reduzida: "3/4"; denominador 1 vira inteiro */
function ff(n: number, d: number): string {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  const nn = n / g;
  const dd = d / g;
  return dd === 1 ? fi(nn) : fi(nn) + "/" + fi(dd);
}

function deg(n: number): string {
  return fi(n) + "°";
}

/** valor com unidade, sempre pelo mesmo caminho (answer e choices iguais) */
function un(n: number, unit: string): string {
  return fi(n) + " " + unit;
}

/** " + 5" / " - 5" para montar expressões */
function plus(n: number): string {
  return n >= 0 ? " + " + fi(n) : " - " + fi(-n);
}

/** "3x² - 4x + 5" (termos nulos somem) */
function poly2(a: number, b: number, c: number): string {
  let s = a === 1 ? "x²" : a === -1 ? "-x²" : fi(a) + "x²";
  if (b !== 0) s += (b > 0 ? " + " : " - ") + (Math.abs(b) === 1 ? "x" : fi(Math.abs(b))) + "x";
  if (c !== 0) s += plus(c);
  return s;
}

/** "6x + 5" / "6x" */
function linStr(m: number, k: number): string {
  const head = m === 1 ? "x" : m === -1 ? "-x" : fi(m) + "x";
  return k === 0 ? head : head + plus(k);
}

/** "(3, 4)" — par ordenado, formato único */
function pair(a: number, b: number): string {
  return "(" + fi(a) + ", " + fi(b) + ")";
}

/** complexo no formato compacto: "3+2i", "-4+7i", "5", "-i" */
function cx(a: number, b: number): string {
  if (b === 0) return fi(a);
  const im = Math.abs(b) === 1 ? "i" : fi(Math.abs(b)) + "i";
  if (a === 0) return (b < 0 ? "-" : "") + im;
  return fi(a) + (b < 0 ? "-" : "+") + im;
}

function ipow(base: number, e: number): number {
  let out = 1;
  for (let i = 0; i < e; i++) out *= base;
  return out;
}

function fact(n: number): number {
  let out = 1;
  for (let i = 2; i <= n; i++) out *= i;
  return out;
}

function comb(n: number, k: number): number {
  let out = 1;
  for (let i = 1; i <= k; i++) out = (out * (n - k + i)) / i;
  return Math.round(out);
}

/** monta o exercício: resposta + distratores distintos, embaralhados */
function mk(
  r: Rnd,
  prompt: string,
  answer: string,
  distractors: readonly string[],
  steps: string[],
  want = 4
): BankExercise {
  const choices: string[] = [answer];
  for (let i = 0; i < distractors.length && choices.length < want; i++) {
    const d = distractors[i];
    if (d !== answer && choices.indexOf(d) < 0) choices.push(d);
  }
  if (choices.length < want) {
    const m = /^(-?\d+)(.*)$/.exec(answer);
    for (let k = 1; k <= 32 && choices.length < want; k++) {
      const cand = m ? fi(parseInt(m[1], 10) + (k % 2 === 1 ? k : -k)) + m[2] : fi(k);
      if (choices.indexOf(cand) < 0) choices.push(cand);
    }
  }
  return { prompt, answer, choices: shuffle(r, choices), steps };
}

/* ------------------------------------------------------------------ *
 * 7º ano — Chuugakkou
 * ------------------------------------------------------------------ */

// g7t0 — Números inteiros e racionais
function g7t0(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    if (ri(r, 0, 1) === 0) {
      const a = ri(r, 3, 15);
      const b = ri(r, 2, 20);
      const res = b - a;
      return mk(
        r,
        `Calcule: (-${a}) + ${b}`,
        fi(res),
        [fi(-a - b), fi(a + b), fi(a - b), fi(res + 1)],
        [
          "Sinais diferentes: subtraia os módulos e use o sinal do maior.",
          `${b} - ${a} = ${fi(res)}.`
        ]
      );
    }
    const n = ri(r, 4, 30);
    return mk(
      r,
      `Qual é o valor de |-${n}| (módulo de -${n})?`,
      fi(n),
      [fi(-n), fi(0), fi(n + 1), fi(n - 1)],
      ["O módulo é a distância até o zero, então é sempre positivo.", `|-${n}| = ${fi(n)}.`]
    );
  }

  if (t === 2) {
    const v = ri(r, 0, 2);
    if (v === 0) {
      const a = ri(r, 3, 12);
      const b = ri(r, 2, 9);
      const res = -a * b;
      return mk(
        r,
        `Calcule: (-${a}) × ${b}`,
        fi(res),
        [fi(a * b), fi(-a - b), fi(a + b), fi(res + b)],
        [
          "Sinais diferentes na multiplicação dão resultado negativo.",
          `${a} × ${b} = ${fi(a * b)}, então (-${a}) × ${b} = ${fi(res)}.`
        ]
      );
    }
    if (v === 1) {
      const b = ri(r, 2, 9);
      const q = ri(r, 2, 9);
      const a = b * q;
      return mk(
        r,
        `Calcule: (-${a}) ÷ (-${b})`,
        fi(q),
        [fi(-q), fi(q + 1), fi(q - 1), fi(a - b)],
        [
          "Sinais iguais na divisão dão resultado positivo.",
          `${a} ÷ ${b} = ${fi(q)}.`
        ]
      );
    }
    let cur = ri(r, -9, -4);
    const nums = [cur];
    for (let i = 0; i < 3; i++) {
      cur += ri(r, 1, 4);
      nums.push(cur);
    }
    const menor = nums[0];
    const disp = shuffle(r, nums.map(fi));
    return mk(
      r,
      `Qual é o menor número da lista: ${disp.join(", ")}?`,
      fi(menor),
      nums.slice(1).map(fi),
      [
        "Na reta numérica, quanto mais à esquerda, menor o número.",
        `O menor é ${fi(menor)}.`
      ]
    );
  }

  const a = ri(r, 2, 4);
  const p = ri(r, 2, 3);
  const b = ri(r, 2, 6);
  const c = ri(r, 2, 7);
  const pw = p === 2 ? a * a : -a * a * a;
  const res = pw - b * c;
  const sup = p === 2 ? "²" : "³";
  return mk(
    r,
    `Calcule: (-${a})${sup} + ${b} × (-${c})`,
    fi(res),
    [fi(pw + b * c), fi(-pw - b * c), fi(a * p - b * c), fi(pw - b - c), fi(res + 2 * a)],
    [
      `Primeiro a potência: (-${a})${sup} = ${fi(pw)}.`,
      `Depois a multiplicação: ${b} × (-${c}) = ${fi(-b * c)}.`,
      `Por fim a soma: ${fi(pw)} + (${fi(-b * c)}) = ${fi(res)}.`
    ]
  );
}

// g7t1 — Expressões algébricas
function g7t1(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const a = ri(r, 2, 9);
    const b = ri(r, 1, 15);
    const x = ri(r, 2, 9);
    const res = a * x + b;
    return mk(
      r,
      `Calcule o valor numérico de ${a}x + ${b} para x = ${x}.`,
      fi(res),
      [fi(a + x + b), fi(a * (x + b)), fi(a * x - b), fi((a + b) * x)],
      [
        `Troque x por ${x}: ${a} × ${x} + ${b}.`,
        `${a} × ${x} = ${fi(a * x)}.`,
        `${fi(a * x)} + ${b} = ${fi(res)}.`
      ]
    );
  }

  if (t === 2) {
    const L = pick(r, ["x", "a", "y", "m"]);
    const c1 = ri(r, 3, 9);
    const c2 = ri(r, 2, 8);
    const c3 = ri(r, 1, 4);
    const res = c1 + c2 - c3;
    return mk(
      r,
      `Simplifique a expressão: ${c1}${L} + ${c2}${L} - ${c3}${L}`,
      fi(res) + L,
      [
        fi(c1 + c2 + c3) + L,
        fi(res) + L + "²",
        fi(c1 - c2 + c3) + L,
        fi(res),
        fi(c1 + c2) + L
      ],
      [
        `Todos os termos têm a mesma parte literal (${L}), então some os coeficientes.`,
        `${c1} + ${c2} - ${c3} = ${fi(res)}.`,
        `A expressão simplificada é ${fi(res)}${L}.`
      ]
    );
  }

  const a = ri(r, 2, 7);
  const b = ri(r, 2, 6);
  const c = ri(r, 1, 9);
  const d = ri(r, 1, 8);
  const mx = a * b + d;
  const k = a * c;
  return mk(
    r,
    `Aplique a distributiva e simplifique: ${a}(${b}x + ${c}) + ${d}x`,
    linStr(mx, k),
    [
      linStr(a * b, k),
      linStr(mx, c),
      linStr(a + b + d, k),
      linStr(a * b * d, k),
      linStr(mx, k + a)
    ],
    [
      `Distribua o ${a}: ${a} × ${b}x = ${fi(a * b)}x e ${a} × ${c} = ${fi(k)}.`,
      `Junte os termos em x: ${fi(a * b)}x + ${d}x = ${fi(mx)}x.`,
      `Resultado: ${linStr(mx, k)}.`
    ]
  );
}

// g7t2 — Equações do 1º grau
function g7t2(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const a = ri(r, 2, 9);
    const x = ri(r, 2, 12);
    const b = ri(r, 1, 20);
    const c = a * x + b;
    return mk(
      r,
      `Resolva a equação: ${a}x + ${b} = ${c}`,
      fi(x),
      [fi(c - b), fi(x + 1), fi(x - 1), fi(a + b), fi(c)],
      [
        `Subtraia ${b} dos dois lados: ${a}x = ${fi(c - b)}.`,
        `Divida os dois lados por ${a}: x = ${fi(c - b)} ÷ ${a} = ${fi(x)}.`
      ]
    );
  }

  if (t === 2) {
    const a = ri(r, 2, 7);
    const b = ri(r, 1, 9);
    const x = ri(r, 1, 10);
    const c = a * (x + b);
    return mk(
      r,
      `Resolva a equação: ${a}(x + ${b}) = ${c}`,
      fi(x),
      [fi(x + b), fi(c - b), fi(a * x), fi(x + 1), fi(c)],
      [
        `Divida os dois lados por ${a}: x + ${b} = ${fi(x + b)}.`,
        `Subtraia ${b}: x = ${fi(x + b)} - ${b} = ${fi(x)}.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const d = ri(r, 2, 5);
    const b = ri(r, 1, 9);
    const q = ri(r, 1, 9);
    const c = q + b;
    const x = q * d;
    return mk(
      r,
      `Resolva a equação: x/${d} + ${b} = ${c}`,
      fi(x),
      [fi(q), fi(c * d), fi((c + b) * d), fi(x + d), fi(c - b)],
      [
        `Subtraia ${b}: x/${d} = ${fi(q)}.`,
        `Multiplique os dois lados por ${d}: x = ${fi(q)} × ${d} = ${fi(x)}.`
      ]
    );
  }

  const d2 = ri(r, 2, 4);
  const n2 = ri(r, 2, 3);
  const k2 = ri(r, 1, 6);
  const x2 = d2 * k2;
  const c2 = n2 * k2;
  return mk(
    r,
    `Resolva a equação: ${n2}x/${d2} = ${c2}`,
    fi(x2),
    [fi(c2 * d2), fi(c2 / n2 > 0 ? Math.round((c2 * n2) / d2) : 0), fi(k2), fi(x2 + d2), fi(c2 + d2)],
    [
      `Multiplique os dois lados por ${d2}: ${n2}x = ${fi(c2 * d2)}.`,
      `Divida por ${n2}: x = ${fi(c2 * d2)} ÷ ${n2} = ${fi(x2)}.`
    ]
  );
}

// g7t3 — Proporcionalidade e gráficos
function g7t3(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const k = ri(r, 2, 9);
    const x1 = ri(r, 2, 6);
    const x2 = x1 + ri(r, 1, 5);
    const y1 = k * x1;
    const y2 = k * x2;
    return mk(
      r,
      `Numa tabela de grandezas proporcionais: x = ${x1} dá y = ${y1}, e x = ${x2} dá y = ${y2}. Qual é a constante k de y = kx?`,
      fi(k),
      [fi(y1 + x1), fi(y1 - x1), fi(k + 1), fi(x1), fi(y1)],
      ["Em y = kx, a constante é k = y ÷ x.", `k = ${y1} ÷ ${x1} = ${fi(k)}.`]
    );
  }

  if (t === 2) {
    const u = ri(r, 2, 15);
    const n1 = ri(r, 2, 6);
    const n2 = n1 + ri(r, 1, 6);
    const c1 = n1 * u;
    const res = n2 * u;
    return mk(
      r,
      `Se ${n1} cadernos iguais custam ${c1} reais, quanto custam ${n2} cadernos, em reais?`,
      fi(res),
      [fi(c1 + n2), fi(c1 * n2), fi(u), fi(res + u), fi(c1 + u)],
      [
        `Preço de 1 caderno: ${c1} ÷ ${n1} = ${fi(u)} reais.`,
        `Preço de ${n2} cadernos: ${n2} × ${fi(u)} = ${fi(res)} reais.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const w1 = ri(r, 2, 6);
    let w2 = ri(r, 2, 6);
    if (w2 === w1) w2 = w1 === 6 ? 3 : w1 + 1;
    const k = ri(r, 2, 12);
    const d1 = w2 * k;
    const d2 = w1 * k;
    const total = w1 * d1;
    return mk(
      r,
      `${w1} operários fazem uma obra em ${d1} dias. Mantendo o ritmo, em quantos dias ${w2} operários fazem a mesma obra?`,
      fi(d2),
      [fi(d1), fi(d1 + d2), fi(w1 * w2), fi(d2 + 1), fi(k)],
      [
        "Grandezas inversamente proporcionais: operários × dias é constante.",
        `${w1} × ${d1} = ${fi(total)} dias de trabalho.`,
        `${fi(total)} ÷ ${w2} = ${fi(d2)} dias.`
      ]
    );
  }

  const k3 = ri(r, 2, 9);
  const xa = ri(r, 2, 8);
  const xb = xa + ri(r, 1, 6);
  const ya = k3 * xa;
  const yb = k3 * xb;
  return mk(
    r,
    `O gráfico de y = kx é uma reta que passa pela origem e pelo ponto (${xa}, ${ya}). Qual é o valor de y quando x = ${xb}?`,
    fi(yb),
    [fi(ya + xb), fi(ya), fi(xb * xa), fi(yb + k3), fi(k3)],
    [
      `A constante é k = ${ya} ÷ ${xa} = ${fi(k3)}.`,
      `Para x = ${xb}: y = ${fi(k3)} × ${xb} = ${fi(yb)}.`
    ]
  );
}

/* ------------------------------------------------------------------ *
 * 8º ano
 * ------------------------------------------------------------------ */

// g8t0 — Sistemas de equações do 1º grau
function g8t0(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);
  const y = ri(r, 1, 7);
  const x = y + ri(r, 1, 5);
  const ans = pair(x, y);

  if (t === 1) {
    const s = x + y;
    const d = x - y;
    return mk(
      r,
      `Resolva o sistema: x + y = ${s} e x - y = ${d}. Qual é o par (x, y)?`,
      ans,
      [pair(y, x), pair(x + 1, y - 1), pair(s, d), pair(x, y + 1)],
      [
        `Somando as duas equações: 2x = ${fi(s + d)}, então x = ${fi(x)}.`,
        `Substituindo na primeira: y = ${s} - ${fi(x)} = ${fi(y)}.`
      ]
    );
  }

  if (t === 2) {
    const c1 = 2 * x + y;
    const d = x - y;
    return mk(
      r,
      `Resolva o sistema: 2x + y = ${c1} e x - y = ${d}. Qual é o par (x, y)?`,
      ans,
      [pair(y, x), pair(x + 1, y + 1), pair(c1, d), pair(x - 1, y)],
      [
        `Somando as duas equações: 3x = ${fi(c1 + d)}, então x = ${fi(x)}.`,
        `Na segunda equação: y = ${fi(x)} - ${fi(d)} = ${fi(y)}.`
      ]
    );
  }

  const c1 = 3 * x + 2 * y;
  const c2 = 2 * x - y;
  return mk(
    r,
    `Resolva o sistema: 3x + 2y = ${c1} e 2x - y = ${c2}. Qual é o par (x, y)?`,
    ans,
    [pair(y, x), pair(x + 1, y - 1), pair(c2, c1), pair(x, y + 2), pair(x - 2, y + 1)],
    [
      `Multiplique a segunda por 2: 4x - 2y = ${fi(2 * c2)}.`,
      `Somando com a primeira: 7x = ${fi(c1 + 2 * c2)}, então x = ${fi(x)}.`,
      `Voltando: y = 2 × ${fi(x)} - ${fi(c2)} = ${fi(y)}.`
    ]
  );
}

// g8t1 — Funções do 1º grau
function g8t1(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const a = pick(r, [2, 3, 4, 5, 6, -2, -3, -4]);
    const b = pick(r, [-9, -6, -4, -3, 2, 3, 5, 7, 8]);
    const x = ri(r, 2, 9);
    const res = a * x + b;
    return mk(
      r,
      `Considere a função y = ${linStr(a, b)}. Qual é o valor de y quando x = ${x}?`,
      fi(res),
      [fi(a * x - b), fi(a + x + b), fi((a + b) * x), fi(res + a), fi(a * (x + b))],
      [
        `Substitua x por ${x}: y = ${a} × ${x}${plus(b)}.`,
        `${a} × ${x} = ${fi(a * x)}.`,
        `y = ${fi(a * x)}${plus(b)} = ${fi(res)}.`
      ]
    );
  }

  if (t === 2) {
    const a = pick(r, [2, 3, 4, 5, -2, -3]);
    const b = ri(r, -6, 6);
    const x1 = ri(r, 1, 5);
    const x2 = x1 + ri(r, 2, 5);
    const y1 = a * x1 + b;
    const y2 = a * x2 + b;
    return mk(
      r,
      `Uma reta passa pelos pontos (${x1}, ${fi(y1)}) e (${x2}, ${fi(y2)}). Qual é o coeficiente angular dessa reta?`,
      fi(a),
      [fi(-a), fi(y2 - y1), fi(x2 - x1), fi(a + 1), fi(y1)],
      [
        "Coeficiente angular: a = (y₂ - y₁) ÷ (x₂ - x₁).",
        `a = (${fi(y2)} - ${fi(y1)}) ÷ (${x2} - ${x1}) = ${fi(y2 - y1)} ÷ ${fi(x2 - x1)}.`,
        `a = ${fi(a)}.`
      ]
    );
  }

  const a = pick(r, [2, 3, 4, 5, 6, -2, -3, -4]);
  const b = pick(r, [-15, -12, -9, -8, -6, 4, 7, 9, 10]);
  return mk(
    r,
    `Qual é a raiz (o zero) da função y = ${linStr(a, b)}?`,
    ff(-b, a),
    [ff(b, a), ff(-b, 1), ff(b, 1), ff(-a, b), ff(a, b)],
    [
      "A raiz é o valor de x que faz y = 0.",
      `${linStr(a, b)} = 0 → ${a}x = ${fi(-b)}.`,
      `x = ${fi(-b)} ÷ ${fi(a)} = ${ff(-b, a)}.`
    ]
  );
}

// g8t2 — Congruência de triângulos
function g8t2(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const A = ri(r, 30, 80);
    const B = ri(r, 30, 160 - A);
    const C = 180 - A - B;
    return mk(
      r,
      `Em um triângulo, dois ângulos medem ${A}° e ${B}°. Quanto mede o terceiro ângulo?`,
      deg(C),
      [deg(180 - A), deg(A + B), deg(360 - A - B), deg(C + 10), deg(90)],
      [
        "A soma dos ângulos internos de um triângulo é 180°.",
        `${A} + ${B} = ${fi(A + B)}.`,
        `180 - ${fi(A + B)} = ${fi(C)}, ou seja, ${deg(C)}.`
      ]
    );
  }

  if (t === 2) {
    const v = ri(r, 0, 2);
    const l1 = ri(r, 4, 9);
    const l2 = l1 + ri(r, 1, 4);
    const ang = ri(r, 30, 70);
    const opts = ["LLL", "LAL", "ALA", "LAAo"];
    if (v === 0) {
      return mk(
        r,
        `Dois triângulos têm os três lados iguais, medindo ${l1} cm, ${l2} cm e ${l2 + 2} cm. Qual caso garante que eles são congruentes?`,
        "LLL",
        opts,
        ["Os três lados de um são iguais aos três lados do outro.", "Esse é o caso lado-lado-lado (LLL)."]
      );
    }
    if (v === 1) {
      return mk(
        r,
        `Dois triângulos têm lados de ${l1} cm e ${l2} cm e o ângulo de ${ang}° formado entre eles também é igual. Qual caso garante a congruência?`,
        "LAL",
        opts,
        ["Dois lados iguais e o ângulo entre eles igual.", "Esse é o caso lado-ângulo-lado (LAL)."]
      );
    }
    return mk(
      r,
      `Dois triângulos têm um lado de ${l2} cm igual e os dois ângulos vizinhos a esse lado medem ${ang}° e ${ang + 20}° nos dois. Qual caso garante a congruência?`,
      "ALA",
      opts,
      ["Um lado igual entre dois ângulos iguais.", "Esse é o caso ângulo-lado-ângulo (ALA)."]
    );
  }

  const ab = ri(r, 6, 12);
  const bc = ri(r, 3, 5);
  const ca = bc + ri(r, 1, 2);
  const which = ri(r, 0, 2);
  const nameOf = ["DE", "EF", "FD"][which];
  const srcOf = ["AB", "BC", "CA"][which];
  const valOf = [ab, bc, ca][which];
  return mk(
    r,
    `Os triângulos ABC e DEF são congruentes, com AB↔DE, BC↔EF e CA↔FD. Se AB = ${ab} cm, BC = ${bc} cm e CA = ${ca} cm, quanto mede ${nameOf}?`,
    un(valOf, "cm"),
    [un(ab, "cm"), un(bc, "cm"), un(ca, "cm"), un(ab + bc + ca, "cm"), un(valOf + 2, "cm")],
    [
      "Em triângulos congruentes, lados correspondentes têm a mesma medida.",
      `${nameOf} corresponde a ${srcOf}, que mede ${fi(valOf)} cm.`
    ]
  );
}

// g8t3 — Probabilidade básica
function g8t3(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    if (ri(r, 0, 1) === 0) {
      const face = ri(r, 1, 6);
      return mk(
        r,
        `Ao lançar um dado comum de 6 faces, qual é a probabilidade de sair o número ${face}?`,
        ff(1, 6),
        [ff(1, 2), ff(1, 3), ff(5, 6), ff(1, 4), ff(2, 6)],
        [
          "Probabilidade = casos favoráveis ÷ casos possíveis.",
          `Há 1 face com o número ${face} e 6 faces no total: 1/6.`
        ]
      );
    }
    return mk(
      r,
      `Lançando 2 moedas honestas, qual é a probabilidade de sair cara nas duas?`,
      ff(1, 4),
      [ff(1, 2), ff(1, 8), ff(3, 4), ff(1, 3)],
      [
        "Os resultados possíveis são 4: (cara, cara), (cara, coroa), (coroa, cara), (coroa, coroa).",
        "Só 1 deles tem duas caras: 1/4."
      ]
    );
  }

  if (t === 2) {
    const a = ri(r, 2, 6);
    const b = ri(r, 2, 7);
    const tot = a + b;
    return mk(
      r,
      `Uma urna tem ${a} bolas vermelhas e ${b} bolas azuis. Retirando uma bola ao acaso, qual é a probabilidade de ela ser vermelha?`,
      ff(a, tot),
      [ff(a, b), ff(b, tot), ff(1, tot), ff(1, a), ff(b, a)],
      [
        `Total de bolas: ${a} + ${b} = ${fi(tot)}.`,
        `Favoráveis: ${a} vermelhas.`,
        `Probabilidade = ${a}/${fi(tot)} = ${ff(a, tot)}.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const n = pick(r, [20, 40, 60, 80]);
    const pct = pick(r, [5, 10, 20, 25, 50]);
    const d = (n * pct) / 100;
    return mk(
      r,
      `Em uma caixa com ${n} peças, ${fi(d)} estão com defeito. Qual é a porcentagem de peças com defeito?`,
      fi(pct) + "%",
      [fi(d) + "%", fi(100 - pct) + "%", fi(pct * 2) + "%", fi(n - pct) + "%", fi(Math.round(pct / 2)) + "%"],
      [
        `Fração de defeituosas: ${fi(d)}/${n}.`,
        `${fi(d)} ÷ ${n} = ${fd(d / n)} → multiplicando por 100 dá ${fi(pct)}%.`
      ]
    );
  }

  const face = ri(r, 1, 6);
  return mk(
    r,
    `Ao lançar um dado comum de 6 faces, qual é a probabilidade de NÃO sair o número ${face}?`,
    ff(5, 6),
    [ff(1, 6), ff(1, 2), ff(2, 3), ff(4, 6), ff(1, 5)],
    [
      "Probabilidade do contrário: 1 menos a probabilidade do evento.",
      `1 - 1/6 = 5/6 (são 5 faces diferentes de ${face}).`
    ]
  );
}

/* ------------------------------------------------------------------ *
 * 9º ano
 * ------------------------------------------------------------------ */

// g9t0 — Equações do 2º grau
function g9t0(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const p = ri(r, 1, 6);
    const q = p + ri(r, 1, 5);
    const b = -(p + q);
    const c = p * q;
    return mk(
      r,
      `Resolva a equação ${poly2(1, b, c)} = 0.`,
      `${fi(p)} e ${fi(q)}`,
      [
        `${fi(-p)} e ${fi(-q)}`,
        `${fi(p)} e ${fi(-q)}`,
        `${fi(p + q)} e ${fi(p * q)}`,
        `${fi(p + 1)} e ${fi(q + 1)}`
      ],
      [
        `Procure dois números com soma ${fi(p + q)} e produto ${fi(c)}.`,
        `São ${fi(p)} e ${fi(q)}: (x - ${fi(p)})(x - ${fi(q)}) = 0.`,
        `Logo x = ${fi(p)} ou x = ${fi(q)}.`
      ]
    );
  }

  if (t === 2) {
    const p = ri(r, 2, 8);
    const q = -ri(r, 1, 6);
    const b = -(p + q);
    const c = p * q;
    const lo = Math.min(p, q);
    const hi = Math.max(p, q);
    return mk(
      r,
      `Resolva a equação ${poly2(1, b, c)} = 0.`,
      `${fi(lo)} e ${fi(hi)}`,
      [
        `${fi(-lo)} e ${fi(-hi)}`,
        `${fi(lo)} e ${fi(-hi)}`,
        `${fi(b)} e ${fi(c)}`,
        `${fi(lo - 1)} e ${fi(hi + 1)}`
      ],
      [
        `Δ = (${fi(b)})² - 4 × 1 × (${fi(c)}) = ${fi(b * b - 4 * c)}.`,
        `√Δ = ${fi(Math.abs(p - q))}, então x = (${fi(-b)} ± ${fi(Math.abs(p - q))}) ÷ 2.`,
        `As raízes são ${fi(lo)} e ${fi(hi)}.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const a = ri(r, 2, 3);
    const p = ri(r, 1, 5);
    const q = p + ri(r, 1, 4);
    const b = -a * (p + q);
    const c = a * p * q;
    return mk(
      r,
      `Resolva por Bhaskara: ${poly2(a, b, c)} = 0.`,
      `${fi(p)} e ${fi(q)}`,
      [
        `${fi(-p)} e ${fi(-q)}`,
        `${fi(p + q)} e ${fi(p * q)}`,
        `${fi(a * p)} e ${fi(a * q)}`,
        `${fi(p)} e ${fi(q + 1)}`
      ],
      [
        `Δ = (${fi(b)})² - 4 × ${a} × ${fi(c)} = ${fi(b * b - 4 * a * c)}.`,
        `√Δ = ${fi(a * (q - p))}; x = (${fi(-b)} ± ${fi(a * (q - p))}) ÷ ${fi(2 * a)}.`,
        `As raízes são ${fi(p)} e ${fi(q)}.`
      ]
    );
  }

  const p2 = ri(r, 1, 6);
  const q2 = p2 + ri(r, 1, 6);
  const b2 = -(p2 + q2);
  const c2 = p2 * q2;
  const delta = b2 * b2 - 4 * c2;
  return mk(
    r,
    `Calcule o discriminante Δ da equação ${poly2(1, b2, c2)} = 0.`,
    fi(delta),
    [fi(b2 * b2 + 4 * c2), fi(b2 * b2 - c2), fi(4 * c2 - b2 * b2), fi(Math.abs(p2 - q2)), fi(b2 * b2)],
    [
      "Δ = b² - 4ac.",
      `Δ = (${fi(b2)})² - 4 × 1 × ${fi(c2)} = ${fi(b2 * b2)} - ${fi(4 * c2)}.`,
      `Δ = ${fi(delta)}.`
    ]
  );
}

// g9t1 — Funções quadráticas (y = ax²)
function g9t1(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const a = ri(r, 2, 6);
    const x = pick(r, [2, 3, 4, 5, 6, -2, -3, -4]);
    const res = a * x * x;
    return mk(
      r,
      `Na função y = ${a}x², qual é o valor de y quando x = ${fi(x)}?`,
      fi(res),
      [fi(a * x * 2), fi(a * x * a * x), fi(a + x * x), fi(res + x), fi(x * x)],
      [
        `Primeiro eleve ao quadrado: (${fi(x)})² = ${fi(x * x)}.`,
        `Depois multiplique por ${a}: ${a} × ${fi(x * x)} = ${fi(res)}.`
      ]
    );
  }

  if (t === 2) {
    if (ri(r, 0, 1) === 0) {
      const a = pick(r, [-5, -4, -3, -2, 2, 3, 4, 5]);
      const ans = a < 0 ? "baixo" : "cima";
      return mk(
        r,
        `A parábola y = ${fi(a)}x² tem a concavidade voltada para onde?`,
        ans,
        ["cima", "baixo", "direita", "esquerda"],
        [
          `O coeficiente a vale ${fi(a)}.`,
          a < 0 ? "Com a < 0 a parábola abre para baixo." : "Com a > 0 a parábola abre para cima."
        ]
      );
    }
    const a2 = pick(r, [-4, -3, -2, 2, 3, 4, 5]);
    return mk(
      r,
      `Qual é o vértice da parábola y = ${fi(a2)}x²?`,
      pair(0, 0),
      [pair(0, a2), pair(a2, 0), pair(1, 0), pair(0, 1), pair(a2, a2)],
      [
        "Em y = ax² não há termo em x nem termo independente.",
        "O vértice fica na origem: (0, 0)."
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const a1 = ri(r, 2, 4);
    const a2 = a1 + ri(r, 1, 3);
    const a3 = a2 + ri(r, 1, 3);
    return mk(
      r,
      `Entre as parábolas y = ${a1}x², y = ${a2}x² e y = ${a3}x², qual tem a abertura mais estreita (a mais fechada)?`,
      `y = ${fi(a3)}x²`,
      [`y = ${fi(a1)}x²`, `y = ${fi(a2)}x²`, `y = ${fi(a3 + 1)}x²`],
      [
        "Quanto maior o valor de |a|, mais fechada é a parábola.",
        `O maior coeficiente é ${fi(a3)}, então y = ${fi(a3)}x² é a mais fechada.`
      ]
    );
  }

  const a3 = ri(r, 2, 7);
  const x3 = ri(r, 2, 5);
  const y3 = a3 * x3 * x3;
  return mk(
    r,
    `A parábola y = ax² passa pelo ponto (${x3}, ${fi(y3)}). Qual é o valor de a?`,
    fi(a3),
    [fi(y3 - x3), fi(y3 / x3), fi(a3 + 1), fi(x3), fi(y3)],
    [
      `Substitua o ponto: ${fi(y3)} = a × ${x3}² = a × ${fi(x3 * x3)}.`,
      `a = ${fi(y3)} ÷ ${fi(x3 * x3)} = ${fi(a3)}.`
    ]
  );
}

const TRIPLES: ReadonlyArray<readonly [number, number, number]> = [
  [3, 4, 5],
  [6, 8, 10],
  [9, 12, 15],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29]
];

// g9t2 — Teorema de Pitágoras
function g9t2(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);
  const tr = pick(r, TRIPLES);
  const k = ri(r, 1, 3); // o mesmo terno ampliado (3-4-5, 6-8-10, 9-12-15…)
  const a = tr[0] * k;
  const b = tr[1] * k;
  const c = tr[2] * k;

  if (t === 1) {
    return mk(
      r,
      `Um triângulo retângulo tem catetos de ${a} cm e ${b} cm. Quanto mede a hipotenusa?`,
      un(c, "cm"),
      [un(a + b, "cm"), un(c + 1, "cm"), un(a * b, "cm"), un(a * a + b * b, "cm")],
      [
        "Pitágoras: h² = cateto² + cateto².",
        `h² = ${a}² + ${b}² = ${fi(a * a)} + ${fi(b * b)} = ${fi(c * c)}.`,
        `h = √${fi(c * c)} = ${fi(c)} cm.`
      ]
    );
  }

  if (t === 2) {
    return mk(
      r,
      `Em um triângulo retângulo, a hipotenusa mede ${c} cm e um dos catetos mede ${a} cm. Quanto mede o outro cateto?`,
      un(b, "cm"),
      [un(c - a, "cm"), un(c + a, "cm"), un(b + 1, "cm"), un(a, "cm")],
      [
        "Pitágoras: cateto² = h² - outro cateto².",
        `x² = ${c}² - ${a}² = ${fi(c * c)} - ${fi(a * a)} = ${fi(b * b)}.`,
        `x = √${fi(b * b)} = ${fi(b)} cm.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    return mk(
      r,
      `Um retângulo mede ${a} cm por ${b} cm. Quanto mede a sua diagonal?`,
      un(c, "cm"),
      [un(a + b, "cm"), un(a * b, "cm"), un(2 * (a + b), "cm"), un(c - 1, "cm")],
      [
        "A diagonal divide o retângulo em dois triângulos retângulos.",
        `d² = ${a}² + ${b}² = ${fi(c * c)}.`,
        `d = ${fi(c)} cm.`
      ]
    );
  }

  return mk(
    r,
    `Uma escada de ${c} m está apoiada em uma parede, com o pé a ${a} m da base da parede. Que altura da parede a escada alcança?`,
    un(b, "m"),
    [un(c - a, "m"), un(c + a, "m"), un(a, "m"), un(b + 1, "m")],
    [
      "A escada é a hipotenusa: altura² = escada² - distância².",
      `altura² = ${c}² - ${a}² = ${fi(b * b)}.`,
      `altura = ${fi(b)} m.`
    ]
  );
}

// g9t3 — Semelhança de figuras
function g9t3(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const k = ri(r, 2, 5);
    const s = ri(r, 2, 9);
    const big = k * s;
    return mk(
      r,
      `Dois polígonos são semelhantes. A um lado de ${s} cm corresponde um lado de ${big} cm. Qual é a razão de semelhança (do maior para o menor)?`,
      fi(k),
      [fi(big - s), fi(big + s), fi(k + 1), fi(s), fi(big)],
      ["A razão é o quociente entre lados correspondentes.", `${big} ÷ ${s} = ${fi(k)}.`]
    );
  }

  if (t === 2) {
    const k = ri(r, 2, 4);
    const s1 = ri(r, 3, 8);
    let s2 = ri(r, 2, 9);
    if (s2 === s1) s2 = s1 === 9 ? 4 : s1 + 1;
    const res = k * s2;
    return mk(
      r,
      `Os triângulos ABC e DEF são semelhantes. AB = ${s1} cm corresponde a DE = ${fi(k * s1)} cm. Se BC = ${s2} cm, quanto mede EF?`,
      un(res, "cm"),
      [un(s2 + k, "cm"), un(s2, "cm"), un(k * s1, "cm"), un(s1 * s2, "cm"), un(res + 1, "cm")],
      [
        `Razão de semelhança: ${fi(k * s1)} ÷ ${s1} = ${fi(k)}.`,
        `EF = ${s2} × ${fi(k)} = ${fi(res)} cm.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const k = ri(r, 2, 6);
    return mk(
      r,
      `A razão de semelhança entre duas figuras é ${k}. Qual é a razão entre as áreas dessas figuras?`,
      fi(k * k),
      [fi(k), fi(2 * k), fi(k * k * k), fi(k + 2)],
      [
        "A razão entre áreas é o quadrado da razão de semelhança.",
        `${k}² = ${fi(k * k)}.`
      ]
    );
  }

  const k2 = ri(r, 2, 4);
  const areaMenor = ri(r, 3, 12);
  const areaMaior = areaMenor * k2 * k2;
  return mk(
    r,
    `Duas figuras são semelhantes com razão ${k2}. A menor tem área de ${areaMenor} cm². Qual é a área da maior?`,
    un(areaMaior, "cm²"),
    [un(areaMenor * k2, "cm²"), un(areaMenor + k2, "cm²"), un(areaMenor * k2 * k2 * k2, "cm²"), un(areaMaior + 1, "cm²")],
    [
      `A área cresce com o quadrado da razão: ${k2}² = ${fi(k2 * k2)}.`,
      `${areaMenor} × ${fi(k2 * k2)} = ${fi(areaMaior)} cm².`
    ]
  );
}

/* ------------------------------------------------------------------ *
 * 10º ano — Colegial
 * ------------------------------------------------------------------ */

// g10t0 — Funções quadráticas avançadas
function g10t0(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const m = pick(r, [-5, -4, -3, -2, 2, 3, 4, 5]);
    const b = 2 * m;
    const c = pick(r, [-9, -7, -5, -3, 3, 5, 7, 9]);
    const xv = -m;
    return mk(
      r,
      `Qual é a abscissa do vértice (xv) da parábola y = ${poly2(1, b, c)}?`,
      fi(xv),
      [fi(m), fi(b), fi(-b), fi(c), fi(xv + 1)],
      [
        "A abscissa do vértice é xv = -b ÷ (2a).",
        `xv = ${fi(-b)} ÷ (2 × 1) = ${fi(xv)}.`
      ]
    );
  }

  if (t === 2) {
    const a = pick(r, [1, -1]);
    const m = pick(r, [-4, -3, -2, 2, 3, 4]);
    const b = 2 * m;
    const c = pick(r, [-8, -5, -3, 4, 6, 9]);
    const xv = -b / (2 * a);
    const yv = a * xv * xv + b * xv + c;
    const kind = a > 0 ? "mínimo" : "máximo";
    return mk(
      r,
      `Qual é o valor ${kind} da função y = ${poly2(a, b, c)}?`,
      fi(yv),
      [fi(xv), fi(c), fi(yv + Math.abs(m)), fi(-yv), fi(b)],
      [
        `xv = -b ÷ (2a) = ${fi(-b)} ÷ ${fi(2 * a)} = ${fi(xv)}.`,
        `Substituindo x = ${fi(xv)}: y = ${fi(yv)}.`,
        `Como a ${a > 0 ? "> 0" : "< 0"}, esse é o valor ${kind}.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const a = ri(r, 2, 4);
    const b = pick(r, [-12, -10, -8, -6, 6, 8, 10]);
    const c = pick(r, [-8, -6, 4, 6, 8]);
    const askSoma = ri(r, 0, 1) === 0;
    const ans = askSoma ? ff(-b, a) : ff(c, a);
    return mk(
      r,
      `Qual é ${askSoma ? "a soma" : "o produto"} das raízes da equação ${poly2(a, b, c)} = 0?`,
      ans,
      [ff(b, a), ff(-c, a), ff(a, -b), ff(c, -a), ff(-b - c, a)],
      [
        "Soma das raízes: S = -b/a. Produto das raízes: P = c/a.",
        askSoma
          ? `S = ${fi(-b)} ÷ ${fi(a)} = ${ans}.`
          : `P = ${fi(c)} ÷ ${fi(a)} = ${ans}.`
      ]
    );
  }

  const m2 = pick(r, [-4, -3, -2, 2, 3, 4]);
  const b2 = 2 * m2;
  let c2 = pick(r, [-6, -2, 1, 5, 7, 11]);
  if (c2 === m2 * m2) c2 += 3;
  const d2 = c2 - m2 * m2;
  const canon = `(x${plus(m2)})²${plus(d2)}`;
  return mk(
    r,
    `Escreva y = ${poly2(1, b2, c2)} na forma canônica y = (x - xv)² + yv.`,
    canon,
    [
      `(x${plus(-m2)})²${plus(d2)}`,
      `(x${plus(m2)})²${plus(-d2)}`,
      `(x${plus(2 * m2)})²${plus(d2)}`,
      `(x${plus(m2)})²${plus(c2)}`
    ],
    [
      `Metade de ${fi(b2)} é ${fi(m2)}, então (x${plus(m2)})² = ${poly2(1, b2, m2 * m2)}.`,
      `Falta ajustar: ${fi(c2)} - ${fi(m2 * m2)} = ${fi(d2)}.`,
      `Forma canônica: ${canon}.`
    ]
  );
}

// g10t1 — Números complexos básicos
function g10t1(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    if (ri(r, 0, 1) === 0) {
      const a = ri(r, 1, 9);
      const b = ri(r, 1, 9);
      const c = ri(r, 1, 9);
      const d = ri(r, 1, 9);
      return mk(
        r,
        `Calcule (${cx(a, b)}) + (${cx(c, d)}).`,
        cx(a + c, b + d),
        [cx(a - c, b - d), cx(a + d, b + c), cx(a * c, b * d), cx(a + c + 1, b + d)],
        [
          "Some parte real com parte real e parte imaginária com parte imaginária.",
          `${a} + ${c} = ${fi(a + c)} e ${b} + ${d} = ${fi(b + d)}.`,
          `Resultado: ${cx(a + c, b + d)}.`
        ]
      );
    }
    const n = ri(r, 3, 30);
    const m = n % 4;
    const ans = m === 0 ? "1" : m === 1 ? "i" : m === 2 ? "-1" : "-i";
    return mk(
      r,
      `Qual é o valor de i elevado a ${n}?`,
      ans,
      ["1", "-1", "i", "-i"],
      [
        "As potências de i se repetem de 4 em 4: i¹ = i, i² = -1, i³ = -i, i⁴ = 1.",
        `${n} dividido por 4 deixa resto ${fi(m)}, então i elevado a ${n} vale ${ans}.`
      ]
    );
  }

  if (t === 2) {
    if (ri(r, 0, 1) === 0) {
      const a = ri(r, 1, 6);
      const b = ri(r, 1, 6);
      const c = ri(r, 1, 6);
      const d = ri(r, 1, 6);
      const re = a * c - b * d;
      const im = a * d + b * c;
      return mk(
        r,
        `Calcule (${cx(a, b)}) × (${cx(c, d)}).`,
        cx(re, im),
        [cx(a * c + b * d, im), cx(re, a * c + b * d), cx(a * c, b * d), cx(-re, im), cx(re, im + 1)],
        [
          `Distribua: ${a}×${c} + ${a}×${d}i + ${b}×${c}i + ${b}×${d}i².`,
          `Como i² = -1, a parte real fica ${a}×${c} - ${b}×${d} = ${fi(re)}.`,
          `A parte imaginária fica ${a}×${d} + ${b}×${c} = ${fi(im)}, logo ${cx(re, im)}.`
        ]
      );
    }
    const a2 = pick(r, [-7, -5, -3, 2, 4, 6, 8]);
    const b2 = pick(r, [-6, -4, -2, 3, 5, 7]);
    return mk(
      r,
      `Qual é o conjugado do número complexo ${cx(a2, b2)}?`,
      cx(a2, -b2),
      [cx(-a2, b2), cx(-a2, -b2), cx(b2, a2), cx(a2, b2 + 1)],
      [
        "O conjugado troca o sinal da parte imaginária.",
        `O conjugado de ${cx(a2, b2)} é ${cx(a2, -b2)}.`
      ]
    );
  }

  const tr = pick(r, TRIPLES);
  const a = pick(r, [tr[0], -tr[0]]);
  const b = pick(r, [tr[1], -tr[1]]);
  const mod = tr[2];
  return mk(
    r,
    `Qual é o módulo do número complexo ${cx(a, b)}?`,
    fi(mod),
    [fi(Math.abs(a) + Math.abs(b)), fi(Math.abs(a * b)), fi(mod * mod), fi(mod + 1), fi(Math.abs(a))],
    [
      "O módulo é |z| = √(parte real² + parte imaginária²).",
      `|z| = √(${fi(a * a)} + ${fi(b * b)}) = √${fi(mod * mod)}.`,
      `|z| = ${fi(mod)}.`
    ]
  );
}

const TRIG_TAB: Record<number, { sen: string; cos: string; tg: string }> = {
  30: { sen: "1/2", cos: "√3/2", tg: "√3/3" },
  45: { sen: "√2/2", cos: "√2/2", tg: "1" },
  60: { sen: "√3/2", cos: "1/2", tg: "√3" }
};
const TRIG_POOL = ["1/2", "√2/2", "√3/2", "√3/3", "√3", "1", "2"];

// g10t2 — Trigonometria (razões)
function g10t2(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const ang = pick(r, [30, 45, 60]);
    const fn = pick(r, ["sen", "cos", "tg"] as const);
    const ans = TRIG_TAB[ang][fn];
    return mk(
      r,
      `Qual é o valor de ${fn} ${ang}°?`,
      ans,
      shuffle(r, TRIG_POOL.filter((v) => v !== ans)),
      [
        "Use a tabela dos ângulos notáveis (30°, 45° e 60°).",
        `${fn} ${ang}° = ${ans}.`
      ]
    );
  }

  if (t === 2) {
    const tr = pick(r, TRIPLES);
    const op = tr[0];
    const adj = tr[1];
    const hip = tr[2];
    if (ri(r, 0, 1) === 0) {
      return mk(
        r,
        `Em um triângulo retângulo, o cateto oposto ao ângulo x mede ${op} cm, o cateto adjacente mede ${adj} cm e a hipotenusa mede ${hip} cm. Qual é o valor de sen x?`,
        ff(op, hip),
        [ff(adj, hip), ff(op, adj), ff(hip, op), ff(adj, op), ff(hip, adj)],
        [
          "sen = cateto oposto ÷ hipotenusa.",
          `sen x = ${op}/${hip} = ${ff(op, hip)}.`
        ]
      );
    }
    const k = ri(r, 2, 12);
    return mk(
      r,
      `Em um triângulo retângulo, a hipotenusa mede ${fi(2 * k)} cm e um ângulo mede 30°. Quanto mede o cateto oposto a esse ângulo de 30°?`,
      un(k, "cm"),
      [un(2 * k, "cm"), un(3 * k, "cm"), un(k + 2, "cm"), un(4 * k, "cm")],
      [
        "sen 30° = cateto oposto ÷ hipotenusa, e sen 30° = 1/2.",
        `cateto = ${fi(2 * k)} × 1/2 = ${fi(k)} cm.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const k = pick(r, [2, 4, 6, 8]);
    const res = k * 0.5 + 0.5;
    return mk(
      r,
      `Calcule o valor de ${k} × sen 30° + cos 60°.`,
      fd(res),
      [fd(k / 2), fd(k + 1), fd(res + 1), fd(0.5), fd(k)],
      [
        "sen 30° = 0,5 e cos 60° = 0,5.",
        `${k} × 0,5 = ${fd(k / 2)}.`,
        `${fd(k / 2)} + 0,5 = ${fd(res)}.`
      ]
    );
  }

  const adj2 = ri(r, 2, 14);
  return mk(
    r,
    `Em um triângulo retângulo, um ângulo mede 60° e o cateto adjacente a ele mede ${adj2} cm. Quanto mede a hipotenusa?`,
    un(2 * adj2, "cm"),
    [un(adj2, "cm"), un(adj2 + 60, "cm"), un(3 * adj2, "cm"), un(adj2 + 2, "cm")],
    [
      "cos 60° = cateto adjacente ÷ hipotenusa, e cos 60° = 1/2.",
      `1/2 = ${adj2} ÷ h, então h = ${adj2} × 2 = ${fi(2 * adj2)} cm.`
    ]
  );
}

// g10t3 — Sequências (PA e PG)
function g10t3(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    if (ri(r, 0, 1) === 0) {
      const a1 = ri(r, 1, 12);
      const d = ri(r, 2, 9);
      return mk(
        r,
        `Na PA ${fi(a1)}, ${fi(a1 + d)}, ${fi(a1 + 2 * d)}, ${fi(a1 + 3 * d)}, ... qual é a razão?`,
        fi(d),
        [fi(a1), fi(a1 + d), fi(d + 1), fi(2 * d), fi(a1 + 4 * d)],
        [
          "Na PA, a razão é a diferença entre um termo e o anterior.",
          `${fi(a1 + d)} - ${fi(a1)} = ${fi(d)}.`
        ]
      );
    }
    const a1 = ri(r, 1, 5);
    const q = ri(r, 2, 3);
    const t4 = a1 * q * q * q;
    return mk(
      r,
      `Na PG ${fi(a1)}, ${fi(a1 * q)}, ${fi(a1 * q * q)}, ... qual é o próximo termo?`,
      fi(t4),
      [fi(a1 * q * q + q), fi(a1 * q * q * q * q), fi(t4 + q), fi(a1 * 4 * q)],
      [
        `A razão é ${fi(a1 * q)} ÷ ${fi(a1)} = ${fi(q)}.`,
        `Próximo termo: ${fi(a1 * q * q)} × ${fi(q)} = ${fi(t4)}.`
      ]
    );
  }

  if (t === 2) {
    if (ri(r, 0, 1) === 0) {
      const a1 = ri(r, 2, 12);
      const d = ri(r, 2, 8);
      const n = ri(r, 8, 15);
      const an = a1 + (n - 1) * d;
      return mk(
        r,
        `Em uma PA, o primeiro termo é ${a1} e a razão é ${d}. Qual é o termo a${fi(n)}?`,
        fi(an),
        [fi(a1 + n * d), fi(a1 * n * d), fi(an - d), fi(n * d), fi(an + d)],
        [
          "Termo geral da PA: an = a1 + (n - 1) × r.",
          `an = ${a1} + (${fi(n)} - 1) × ${d} = ${a1} + ${fi((n - 1) * d)}.`,
          `an = ${fi(an)}.`
        ]
      );
    }
    const a1 = ri(r, 1, 4);
    const q = ri(r, 2, 3);
    const n = q === 2 ? ri(r, 5, 8) : ri(r, 4, 5);
    const an = a1 * ipow(q, n - 1);
    return mk(
      r,
      `Em uma PG, o primeiro termo é ${a1} e a razão é ${q}. Qual é o termo a${fi(n)}?`,
      fi(an),
      [fi(a1 * ipow(q, n)), fi(a1 * q * n), fi(an + q), fi(a1 + (n - 1) * q)],
      [
        "Termo geral da PG: an = a1 × q^(n-1).",
        `an = ${a1} × ${q}^${fi(n - 1)} = ${a1} × ${fi(ipow(q, n - 1))}.`,
        `an = ${fi(an)}.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const a1 = ri(r, 1, 9);
    const d = ri(r, 2, 7);
    const n = pick(r, [6, 8, 10, 12]);
    const an = a1 + (n - 1) * d;
    const sn = ((a1 + an) * n) / 2;
    return mk(
      r,
      `Calcule a soma dos ${fi(n)} primeiros termos da PA que começa em ${a1} e tem razão ${d}.`,
      fi(sn),
      [fi(an), fi(sn - an), fi((a1 + an) * n), fi(a1 * n), fi(sn + n)],
      [
        `Último termo: a${fi(n)} = ${a1} + ${fi(n - 1)} × ${d} = ${fi(an)}.`,
        "Soma da PA: Sn = (a1 + an) × n ÷ 2.",
        `Sn = (${a1} + ${fi(an)}) × ${fi(n)} ÷ 2 = ${fi(sn)}.`
      ]
    );
  }

  const a1b = ri(r, 1, 5);
  const q2 = ri(r, 2, 3);
  const n2 = q2 === 2 ? ri(r, 4, 7) : ri(r, 3, 5);
  const sn2 = (a1b * (ipow(q2, n2) - 1)) / (q2 - 1);
  return mk(
    r,
    `Calcule a soma dos ${fi(n2)} primeiros termos da PG que começa em ${a1b} e tem razão ${q2}.`,
    fi(sn2),
    [fi(a1b * ipow(q2, n2 - 1)), fi(a1b * ipow(q2, n2)), fi(sn2 + a1b), fi(a1b * n2 * q2)],
    [
      "Soma da PG: Sn = a1 × (q^n - 1) ÷ (q - 1).",
      `Sn = ${a1b} × (${fi(ipow(q2, n2))} - 1) ÷ ${fi(q2 - 1)}.`,
      `Sn = ${fi(sn2)}.`
    ]
  );
}

/* ------------------------------------------------------------------ *
 * 11º ano
 * ------------------------------------------------------------------ */

// g11t0 — Funções exponenciais e logarítmicas
function g11t0(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const b = pick(r, [2, 3, 5]);
    const x = b === 2 ? ri(r, 3, 6) : b === 3 ? ri(r, 2, 4) : ri(r, 2, 3);
    const n = ipow(b, x);
    return mk(
      r,
      `Resolva a equação exponencial ${b}^x = ${fi(n)}.`,
      fi(x),
      [fi(n / b), fi(x + 1), fi(n - b), fi(b * x), fi(n)],
      [
        `Escreva ${fi(n)} como potência de ${b}: ${fi(n)} = ${b}^${fi(x)}.`,
        `Bases iguais, expoentes iguais: x = ${fi(x)}.`
      ]
    );
  }

  if (t === 2) {
    const b = pick(r, [2, 3, 5]);
    const x = b === 2 ? ri(r, 2, 6) : b === 3 ? ri(r, 2, 4) : ri(r, 2, 3);
    const n = ipow(b, x);
    return mk(
      r,
      `Calcule log${b}(${fi(n)}).`,
      fi(x),
      [fi(n / b), fi(x + 1), fi(b), fi(n), fi(x * b)],
      [
        `log${b}(${fi(n)}) pergunta: ${b} elevado a quanto dá ${fi(n)}?`,
        `${b}^${fi(x)} = ${fi(n)}, então o logaritmo vale ${fi(x)}.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const b = pick(r, [2, 3]);
    const x1 = ri(r, 1, 3);
    const x2 = ri(r, 2, 4);
    const n1 = ipow(b, x1);
    const n2 = ipow(b, x2);
    return mk(
      r,
      `Calcule log${b}(${fi(n1)}) + log${b}(${fi(n2)}).`,
      fi(x1 + x2),
      [fi(x1 * x2), fi(n1 + n2), fi(n1 * n2), fi(x1 + x2 + 1), fi(Math.abs(x2 - x1))],
      [
        "Propriedade: log(a) + log(b) = log(a × b).",
        `log${b}(${fi(n1)} × ${fi(n2)}) = log${b}(${fi(n1 * n2)}).`,
        `Como ${b}^${fi(x1 + x2)} = ${fi(n1 * n2)}, o resultado é ${fi(x1 + x2)}.`
      ]
    );
  }

  const b2 = pick(r, [2, 3]);
  const k = ri(r, 1, 3);
  const e = k + ri(r, 1, 4);
  const n3 = ipow(b2, e);
  return mk(
    r,
    `Resolva a equação ${b2}^(x + ${fi(k)}) = ${fi(n3)}.`,
    fi(e - k),
    [fi(e), fi(e + k), fi(n3 / b2), fi(e - k + 1), fi(n3)],
    [
      `${fi(n3)} = ${b2}^${fi(e)}.`,
      `Logo x + ${fi(k)} = ${fi(e)}.`,
      `x = ${fi(e)} - ${fi(k)} = ${fi(e - k)}.`
    ]
  );
}

const COS60: ReadonlyArray<readonly [number, number, number]> = [
  [3, 8, 7],
  [5, 8, 7],
  [7, 15, 13],
  [6, 16, 14],
  [10, 16, 14]
];
const COS120: ReadonlyArray<readonly [number, number, number]> = [
  [3, 5, 7],
  [7, 8, 13],
  [5, 16, 19],
  [6, 10, 14]
];

// g11t1 — Lei dos senos e cossenos
function g11t1(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const k = ri(r, 3, 15);
    return mk(
      r,
      `Em um triângulo, o lado a mede ${k} cm e o ângulo A vale 30°. O ângulo B vale 90°. Usando a lei dos senos, quanto mede o lado b?`,
      un(2 * k, "cm"),
      [un(k, "cm"), un(3 * k, "cm"), un(k + 2, "cm"), un(k + 30, "cm")],
      [
        "Lei dos senos: a ÷ sen A = b ÷ sen B.",
        `${k} ÷ 0,5 = ${fi(2 * k)}, e sen 90° = 1.`,
        `b = ${fi(2 * k)} × 1 = ${fi(2 * k)} cm.`
      ]
    );
  }

  if (t === 2) {
    const tr = pick(r, COS60);
    const b = tr[0];
    const c = tr[1];
    const a = tr[2];
    return mk(
      r,
      `Em um triângulo, dois lados medem ${b} cm e ${c} cm, e o ângulo entre eles é 60°. Quanto mede o terceiro lado?`,
      un(a, "cm"),
      [un(b + c, "cm"), un(Math.abs(c - b), "cm"), un(a + 1, "cm"), un(b * c, "cm")],
      [
        "Lei dos cossenos: a² = b² + c² - 2bc × cos 60°, com cos 60° = 0,5.",
        `a² = ${fi(b * b)} + ${fi(c * c)} - ${fi(b * c)} = ${fi(a * a)}.`,
        `a = √${fi(a * a)} = ${fi(a)} cm.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const tr = pick(r, COS120);
    const b = tr[0];
    const c = tr[1];
    const a = tr[2];
    return mk(
      r,
      `Em um triângulo, dois lados medem ${b} cm e ${c} cm, e o ângulo entre eles é 120°. Quanto mede o terceiro lado?`,
      un(a, "cm"),
      [un(b + c, "cm"), un(Math.abs(c - b), "cm"), un(a - 1, "cm"), un(b * c, "cm")],
      [
        "Lei dos cossenos: a² = b² + c² - 2bc × cos 120°, com cos 120° = -0,5.",
        `a² = ${fi(b * b)} + ${fi(c * c)} + ${fi(b * c)} = ${fi(a * a)}.`,
        `a = √${fi(a * a)} = ${fi(a)} cm.`
      ]
    );
  }

  const tr2 = pick(r, COS120);
  const b2 = tr2[0];
  const c2 = tr2[1];
  const a2 = tr2[2];
  return mk(
    r,
    `Um triângulo tem lados de ${b2} cm, ${c2} cm e ${a2} cm. Quanto mede o maior ângulo desse triângulo?`,
    deg(120),
    [deg(90), deg(60), deg(150), deg(45)],
    [
      "O maior ângulo fica oposto ao maior lado; use a lei dos cossenos.",
      `cos A = (${fi(b2 * b2)} + ${fi(c2 * c2)} - ${fi(a2 * a2)}) ÷ (2 × ${b2} × ${c2}) = -0,5.`,
      "O ângulo cujo cosseno é -0,5 mede 120°."
    ]
  );
}

// g11t2 — Vetores
function g11t2(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const a = ri(r, 1, 9);
    const b = ri(r, 1, 9);
    const c = ri(r, 1, 9);
    const d = ri(r, 1, 9);
    return mk(
      r,
      `Sendo u = (${a}, ${b}) e v = (${c}, ${d}), calcule u + v.`,
      pair(a + c, b + d),
      [pair(a - c, b - d), pair(a + d, b + c), pair(a * c, b * d), pair(a + c + 1, b + d)],
      [
        "Some as coordenadas correspondentes.",
        `(${a} + ${c}, ${b} + ${d}) = ${pair(a + c, b + d)}.`
      ]
    );
  }

  if (t === 2) {
    const tr = pick(r, TRIPLES);
    const a = pick(r, [tr[0], -tr[0]]);
    const b = pick(r, [tr[1], -tr[1]]);
    return mk(
      r,
      `Qual é o módulo do vetor u = (${fi(a)}, ${fi(b)})?`,
      fi(tr[2]),
      [fi(Math.abs(a) + Math.abs(b)), fi(Math.abs(a * b)), fi(tr[2] * tr[2]), fi(tr[2] + 1)],
      [
        "Módulo: |u| = √(x² + y²).",
        `|u| = √(${fi(a * a)} + ${fi(b * b)}) = √${fi(tr[2] * tr[2])} = ${fi(tr[2])}.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const a = ri(r, 1, 8);
    const b = ri(r, 1, 8);
    const c = pick(r, [-6, -4, -2, 2, 3, 5, 7]);
    const d = pick(r, [-5, -3, -1, 2, 4, 6]);
    const res = a * c + b * d;
    return mk(
      r,
      `Calcule o produto escalar entre u = (${a}, ${b}) e v = (${fi(c)}, ${fi(d)}).`,
      fi(res),
      [fi(a * c - b * d), fi(a * d + b * c), fi(a + b + c + d), fi(res + 2), fi((a + c) * (b + d))],
      [
        "Produto escalar: u · v = x₁x₂ + y₁y₂.",
        `u · v = ${a} × ${fi(c)} + ${b} × ${fi(d)} = ${fi(a * c)} + ${fi(b * d)}.`,
        `u · v = ${fi(res)}.`
      ]
    );
  }

  const a2 = ri(r, 3, 12);
  const b2 = ri(r, 3, 12);
  const c2 = ri(r, 1, 9);
  const d2 = ri(r, 1, 9);
  return mk(
    r,
    `Sendo u = (${a2}, ${b2}) e v = (${c2}, ${d2}), calcule u - v.`,
    pair(a2 - c2, b2 - d2),
    [pair(a2 + c2, b2 + d2), pair(c2 - a2, d2 - b2), pair(a2 - d2, b2 - c2), pair(a2 - c2, b2 + d2)],
    [
      "Subtraia as coordenadas correspondentes.",
      `(${a2} - ${c2}, ${b2} - ${d2}) = ${pair(a2 - c2, b2 - d2)}.`
    ]
  );
}

// g11t3 — Estatística
function g11t3(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const m = ri(r, 14, 30);
    const d1 = ri(r, -3, 3);
    const d2 = ri(r, -3, 3);
    const d3 = ri(r, -3, 3);
    const d4 = ri(r, -3, 3);
    const d5 = -(d1 + d2 + d3 + d4);
    const vals = [m + d1, m + d2, m + d3, m + d4, m + d5];
    const soma = m * 5;
    return mk(
      r,
      `Calcule a média dos números: ${vals.map(fi).join(", ")}.`,
      fi(m),
      [fi(soma), fi(m + 1), fi(m - 1), fi(Math.max.apply(null, vals) - Math.min.apply(null, vals)), fi(vals[0])],
      [
        `Some tudo: ${vals.map(fi).join(" + ")} = ${fi(soma)}.`,
        `Divida por 5: ${fi(soma)} ÷ 5 = ${fi(m)}.`
      ]
    );
  }

  if (t === 2) {
    if (ri(r, 0, 1) === 0) {
      let cur = ri(r, 3, 12);
      const sorted = [cur];
      for (let i = 0; i < 4; i++) {
        cur += ri(r, 1, 6);
        sorted.push(cur);
      }
      const med = sorted[2];
      const disp = shuffle(r, sorted.map(fi));
      return mk(
        r,
        `Qual é a mediana do conjunto ${disp.join(", ")}?`,
        fi(med),
        [fi(sorted[0]), fi(sorted[4]), fi(sorted[1]), fi(sorted[3])],
        [
          `Coloque em ordem: ${sorted.map(fi).join(", ")}.`,
          `São 5 valores, então a mediana é o 3º: ${fi(med)}.`
        ]
      );
    }
    const a = ri(r, 2, 15);
    const b = a + ri(r, 1, 6);
    const c = b + ri(r, 1, 6);
    const disp = shuffle(r, [fi(a), fi(a), fi(a), fi(b), fi(c)]);
    return mk(
      r,
      `Qual é a moda do conjunto ${disp.join(", ")}?`,
      fi(a),
      [fi(b), fi(c), fi(a + b), fi(a + 1)],
      [
        "A moda é o valor que mais se repete.",
        `O número ${fi(a)} aparece 3 vezes, mais que os outros.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    let cur = ri(r, 2, 10);
    const sorted = [cur];
    for (let i = 0; i < 4; i++) {
      cur += ri(r, 1, 8);
      sorted.push(cur);
    }
    const amp = sorted[4] - sorted[0];
    const disp = shuffle(r, sorted.map(fi));
    return mk(
      r,
      `Qual é a amplitude do conjunto ${disp.join(", ")}?`,
      fi(amp),
      [fi(sorted[4]), fi(sorted[0]), fi(sorted[4] + sorted[0]), fi(amp + 1), fi(sorted[2])],
      [
        "Amplitude = maior valor - menor valor.",
        `${fi(sorted[4])} - ${fi(sorted[0])} = ${fi(amp)}.`
      ]
    );
  }

  const s = pick(r, [2, 4, 6]);
  const a2 = ri(r, 2, 14);
  const vals = [a2, a2 + s, a2 + 2 * s, a2 + 3 * s];
  const media = a2 + 1.5 * s;
  return mk(
    r,
    `Os valores ${vals.map(fi).join(", ")} têm média ${fd(media)}. Qual é o desvio médio absoluto em relação à média?`,
    fi(s),
    [fi(2 * s), fi(s / 2), fi(3 * s), fi(a2), fi(s + 1)],
    [
      `Distâncias até a média: ${fd(1.5 * s)}, ${fd(0.5 * s)}, ${fd(0.5 * s)} e ${fd(1.5 * s)}.`,
      `Soma das distâncias: ${fd(4 * s)}.`,
      `Desvio médio = ${fd(4 * s)} ÷ 4 = ${fi(s)}.`
    ]
  );
}

/* ------------------------------------------------------------------ *
 * 12º ano
 * ------------------------------------------------------------------ */

// g12t0 — Limites e derivadas
function g12t0(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const a = ri(r, 1, 4);
    const b = pick(r, [-5, -3, -2, 2, 3, 4]);
    const c = pick(r, [-6, -4, -1, 1, 3, 5]);
    const x0 = ri(r, 1, 4);
    const res = a * x0 * x0 + b * x0 + c;
    return mk(
      r,
      `Calcule o limite: lim (x → ${x0}) de (${poly2(a, b, c)}).`,
      fi(res),
      [fi(a * x0 * x0), fi(a + b + c), fi(res + x0), fi(a * x0 + b + c), fi(2 * a * x0 + b)],
      [
        "Polinômio é contínuo: basta substituir x pelo valor.",
        `${a} × ${fi(x0 * x0)}${plus(b * x0)}${plus(c)} = ${fi(res)}.`
      ]
    );
  }

  if (t === 2) {
    const a = ri(r, 2, 6);
    const b = pick(r, [-7, -5, -3, 2, 4, 5]);
    const c = pick(r, [-9, -6, -2, 3, 7, 8]);
    return mk(
      r,
      `Qual é a derivada de f(x) = ${poly2(a, b, c)}?`,
      linStr(2 * a, b),
      [linStr(a, b), linStr(2 * a, c), linStr(2 * a, 0), linStr(2 * a + b, 0), linStr(a * 2, b + c)],
      [
        "Regra do tombo: a derivada de axⁿ é n·ax^(n-1); a derivada de constante é 0.",
        `A derivada de ${a}x² é ${fi(2 * a)}x e a de ${linStr(b, 0)} é ${fi(b)}.`,
        `f'(x) = ${linStr(2 * a, b)}.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const k = ri(r, 2, 9);
    return mk(
      r,
      `Calcule o limite: lim (x → ${k}) de (x² - ${fi(k * k)})/(x - ${k}).`,
      fi(2 * k),
      [fi(k), fi(k * k), fi(0), fi(2 * k + 1), fi(k * k - k)],
      [
        `Fatore o numerador: x² - ${fi(k * k)} = (x - ${k})(x + ${k}).`,
        `Simplificando sobra x + ${k}.`,
        `Substituindo x = ${k}: ${k} + ${k} = ${fi(2 * k)}.`
      ]
    );
  }

  const a2 = ri(r, 1, 4);
  const b2 = pick(r, [-5, -3, 2, 4, 6]);
  const p = ri(r, 1, 4);
  const res2 = 3 * a2 * p * p + 2 * b2 * p;
  return mk(
    r,
    `Se f(x) = ${a2}x³${plus(b2)}x², quanto vale f'(${p})?`,
    fi(res2),
    [fi(a2 * p * p * p + b2 * p * p), fi(3 * a2 * p + 2 * b2), fi(res2 + p), fi(3 * a2 * p * p), fi(2 * b2 * p)],
    [
      `f'(x) = ${fi(3 * a2)}x²${plus(2 * b2)}x.`,
      `f'(${p}) = ${fi(3 * a2)} × ${fi(p * p)}${plus(2 * b2 * p)}.`,
      `f'(${p}) = ${fi(res2)}.`
    ]
  );
}

// g12t1 — Integrais simples
function g12t1(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const m = ri(r, 1, 4);
    const a = 3 * m;
    const b = ri(r, 1, 4);
    const res = m * b * b * b;
    return mk(
      r,
      `Calcule a integral definida ∫ de 0 a ${b} de ${fi(a)}x² dx.`,
      fi(res),
      [fi(a * b * b), fi(b * b * b), fi(a * b), fi(res + b), fi(a * b * b * b)],
      [
        `A primitiva de ${fi(a)}x² é ${fi(m)}x³.`,
        `Calcule em ${b} e em 0: ${fi(m)} × ${fi(b * b * b)} - 0.`,
        `Resultado: ${fi(res)}.`
      ]
    );
  }

  if (t === 2) {
    const a = ri(r, 1, 4);
    const bb = pick(r, [1, 2, 3, 5]);
    const p = ri(r, 0, 2);
    const q = p + ri(r, 1, 3);
    const res = a * (q * q - p * p) + bb * (q - p);
    return mk(
      r,
      `Calcule a integral definida ∫ de ${p} a ${q} de (${fi(2 * a)}x + ${bb}) dx.`,
      fi(res),
      [fi(a * (q * q - p * p)), fi(bb * (q - p)), fi(res + q), fi(2 * a * q + bb), fi(res - bb)],
      [
        `A primitiva de ${fi(2 * a)}x + ${bb} é ${fi(a)}x² + ${bb}x.`,
        `Em x = ${q}: ${fi(a * q * q + bb * q)}. Em x = ${p}: ${fi(a * p * p + bb * p)}.`,
        `Diferença: ${fi(res)}.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const b = ri(r, 2, 6);
    return mk(
      r,
      `Qual é a área sob a curva y = x², entre x = 0 e x = ${b}?`,
      ff(b * b * b, 3),
      [ff(b * b * b, 1), ff(b * b, 1), ff(b * b * b, 2), ff(b, 3), ff(b * b * b, 4)],
      [
        "A área é a integral de x² de 0 até o limite.",
        `A primitiva de x² é x³/3.`,
        `Área = ${fi(b * b * b)}/3 = ${ff(b * b * b, 3)}.`
      ]
    );
  }

  const b2 = ri(r, 1, 4);
  return mk(
    r,
    `Calcule a integral definida ∫ de 0 a ${b2} de x³ dx.`,
    ff(ipow(b2, 4), 4),
    [ff(ipow(b2, 4), 1), ff(ipow(b2, 3), 3), ff(ipow(b2, 4), 2), ff(ipow(b2, 3), 4)],
    [
      "A primitiva de x³ é x⁴/4.",
      `Em x = ${b2}: ${fi(ipow(b2, 4))}/4.`,
      `Resultado: ${ff(ipow(b2, 4), 4)}.`
    ]
  );
}

const POLAR: ReadonlyArray<{ z: string; mod: string; arg: number }> = [
  { z: "1 + i", mod: "√2", arg: 45 },
  { z: "-1 + i", mod: "√2", arg: 135 },
  { z: "1 - i", mod: "√2", arg: 315 },
  { z: "1 + √3i", mod: "2", arg: 60 },
  { z: "√3 + i", mod: "2", arg: 30 },
  { z: "2i", mod: "2", arg: 90 }
];

// g12t2 — Números complexos avançados
function g12t2(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const e = pick(r, POLAR);
    if (ri(r, 0, 1) === 0) {
      return mk(
        r,
        `Qual é o módulo do número complexo z = ${e.z}?`,
        e.mod,
        ["1", "2", "√2", "√3", "4"],
        [
          "O módulo é √(parte real² + parte imaginária²).",
          `Para z = ${e.z}, o módulo é ${e.mod}.`
        ]
      );
    }
    return mk(
      r,
      `Qual é o argumento principal do número complexo z = ${e.z}?`,
      deg(e.arg),
      [deg(30), deg(45), deg(60), deg(90), deg(135)],
      [
        "O argumento é o ângulo que o vetor de z faz com o eixo real positivo.",
        `Para z = ${e.z}, o argumento é ${deg(e.arg)}.`
      ]
    );
  }

  if (t === 2) {
    const p = ri(r, 2, 3);
    const th = pick(r, [30, 45, 60, 90]);
    const n = ri(r, 2, 3);
    const modn = ipow(p, n);
    const argn = (n * th) % 360;
    if (ri(r, 0, 1) === 0) {
      return mk(
        r,
        `Se z = ${p}(cos ${th}° + i sen ${th}°), qual é o módulo de z elevado a ${fi(n)}? (De Moivre)`,
        fi(modn),
        [fi(p * n), fi(p), fi(modn + p), fi(ipow(p, n + 1)), fi(p + n)],
        [
          "De Moivre: o módulo é elevado a n e o argumento é multiplicado por n.",
          `|z^${fi(n)}| = ${p}^${fi(n)} = ${fi(modn)}.`
        ]
      );
    }
    return mk(
      r,
      `Se z = ${p}(cos ${th}° + i sen ${th}°), qual é o argumento de z elevado a ${fi(n)}? (De Moivre)`,
      deg(argn),
      [deg(th), deg((th + n) % 360), deg((argn + 30) % 360), deg((th * (n + 1)) % 360)],
      [
        "De Moivre: o argumento fica n × θ.",
        `${fi(n)} × ${fi(th)}° = ${fi(n * th)}°, que equivale a ${deg(argn)}.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const n = pick(r, [3, 4, 5, 6, 8]);
    return mk(
      r,
      `Quantas raízes distintas tem a equação z^${fi(n)} = 1 no conjunto dos números complexos?`,
      fi(n),
      [fi(n - 1), fi(n + 1), fi(1), fi(2 * n)],
      [
        "A equação z^n = 1 tem exatamente n raízes distintas (as raízes da unidade).",
        `Como n = ${fi(n)}, são ${fi(n)} raízes.`
      ]
    );
  }

  const n2 = pick(r, [3, 4, 5, 6, 8, 10, 12]);
  const passo = 360 / n2;
  return mk(
    r,
    `As raízes de z^${fi(n2)} = 1 estão igualmente espaçadas na circunferência. Qual é o ângulo entre duas raízes vizinhas?`,
    deg(passo),
    [deg(360), deg(n2), deg(passo * 2), deg(180 / n2), deg(passo + 10)],
    [
      "As n raízes dividem a volta completa (360°) em partes iguais.",
      `360° ÷ ${fi(n2)} = ${deg(passo)}.`
    ]
  );
}

const SOMA_DADOS: Record<number, number> = { 4: 3, 5: 4, 6: 5, 7: 6, 8: 5, 9: 4, 10: 3, 11: 2 };

// g12t3 — Probabilidade e combinatória
function g12t3(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);

  if (t === 1) {
    const n = ri(r, 3, 6);
    const res = fact(n);
    return mk(
      r,
      `De quantas maneiras diferentes ${n} pessoas podem formar uma fila?`,
      fi(res),
      [fi(n * n), fi(fact(n - 1)), fi(n * (n - 1)), fi(ipow(2, n)), fi(res + n)],
      [
        `São permutações de ${n} elementos: ${n}!.`,
        `${n}! = ${fi(res)}.`
      ]
    );
  }

  if (t === 2) {
    const n = ri(r, 5, 8);
    const k = ri(r, 2, 3);
    const res = comb(n, k);
    return mk(
      r,
      `Quantos grupos diferentes de ${k} pessoas podem ser formados a partir de ${n} pessoas?`,
      fi(res),
      [fi(res * fact(k)), fi(n * k), fi(res + n), fi(n - k), fi(fact(n) / fact(k))],
      [
        "A ordem não importa, então é combinação: C(n, k) = n! ÷ [k! × (n - k)!].",
        `C(${n}, ${k}) = ${fi(res)}.`
      ]
    );
  }

  if (ri(r, 0, 1) === 0) {
    const s = pick(r, [4, 5, 6, 7, 8, 9, 10, 11]);
    const cnt = SOMA_DADOS[s];
    return mk(
      r,
      `Lançando dois dados comuns de 6 faces, qual é a probabilidade de a soma dos resultados ser ${s}?`,
      ff(cnt, 36),
      [ff(1, 36), ff(cnt, 12), ff(1, 6), ff(cnt + 1, 36), ff(cnt, 6)],
      [
        "São 6 × 6 = 36 resultados possíveis.",
        `Somam ${s} exatamente ${fi(cnt)} pares.`,
        `Probabilidade = ${fi(cnt)}/36 = ${ff(cnt, 36)}.`
      ]
    );
  }

  const a = ri(r, 3, 6);
  const b = ri(r, 2, 6);
  const tot = a + b;
  const num = a * (a - 1);
  const den = tot * (tot - 1);
  return mk(
    r,
    `Uma urna tem ${a} bolas vermelhas e ${b} azuis. Retirando 2 bolas sem reposição, qual é a probabilidade de as duas serem vermelhas?`,
    ff(num, den),
    [ff(a * a, tot * tot), ff(a, tot), ff(num, tot * tot), ff(a - 1, tot - 1), ff(2 * a, den)],
    [
      `Primeira bola vermelha: ${a}/${fi(tot)}.`,
      `Sobram ${fi(a - 1)} vermelhas em ${fi(tot - 1)} bolas: ${fi(a - 1)}/${fi(tot - 1)}.`,
      `Multiplicando: ${ff(num, den)}.`
    ]
  );
}

/* ------------------------------------------------------------------ *
 * Variações extras (sorteadas junto com o gerador original)
 * ------------------------------------------------------------------ */

function widen(base: (r: Rnd, level: number) => BankExercise, extras: readonly ((r: Rnd, level: number) => BankExercise)[]): (r: Rnd, level: number) => BankExercise {
  return (r, level) => {
    const all = [base, ...extras];
    return all[Math.floor(r() * all.length)](r, level);
  };
}

const PALAVRAS_LETRAS_DISTINTAS = ["AMOR", "SOL", "LUA", "PATO", "LIVRO", "MESA", "BOLA", "GATO", "FILME", "PRATO"];

function x12t3a(r: Rnd, level: number): BankExercise {
  if (tierOf(level) !== 1) return g12t3(r, level);
  const w = pick(r, PALAVRAS_LETRAS_DISTINTAS);
  const res = fact(w.length);
  return mk(
    r,
    `Quantos anagramas tem a palavra ${w} (${w.length} letras, todas diferentes)?`,
    fi(res),
    [fi(w.length * w.length), fi(res / w.length), fi(res + w.length), fi(ipow(2, w.length))],
    [`A palavra tem ${w.length} letras diferentes: são ${w.length}! anagramas.`, `${w.length}! = ${fi(res)}.`]
  );
}
function x12t3b(r: Rnd, level: number): BankExercise {
  if (tierOf(level) !== 1) return g12t3(r, level);
  const n = ri(r, 4, 12);
  const res = n * (n - 1);
  return mk(
    r,
    `Entre ${n} candidatos, de quantas maneiras podem ser escolhidos um presidente e um vice-presidente?`,
    fi(res),
    [fi(comb(n, 2)), fi(n + (n - 1)), fi(n * n), fi(res + n)],
    ["A ordem importa (presidente e vice são cargos diferentes).", `${n} × ${n - 1} = ${fi(res)}.`]
  );
}
function x12t3c(r: Rnd, level: number): BankExercise {
  if (tierOf(level) !== 2) return g12t3(r, level);
  const n = ri(r, 4, 12);
  const res = comb(n, 2);
  return mk(
    r,
    `${n} pessoas se encontram e cada par se cumprimenta com um aperto de mão, uma única vez. Quantos apertos de mão acontecem?`,
    fi(res),
    [fi(n * (n - 1)), fi(n), fi(res + n), fi(n * n)],
    ["Cada aperto envolve um par de pessoas, e a ordem não importa.", `C(${n}, 2) = ${fi(res)}.`]
  );
}

function x11t1a(r: Rnd, level: number): BankExercise {
  if (tierOf(level) !== 2) return g11t1(r, level);
  const m = ri(r, 3, 15);
  return mk(
    r,
    `Em um triângulo, o lado b mede ${2 * m} cm, o ângulo B vale 90° e o ângulo A vale 30°. Usando a lei dos senos, quanto mede o lado a?`,
    un(m, "cm"),
    [un(2 * m, "cm"), un(4 * m, "cm"), un(m + 2, "cm"), un(3 * m, "cm")],
    ["Lei dos senos: a ÷ sen A = b ÷ sen B.", `sen 30° = 0,5 e sen 90° = 1, então a = ${fi(2 * m)} × 0,5 = ${fi(m)} cm.`]
  );
}
function x11t1b(r: Rnd, level: number): BankExercise {
  if (tierOf(level) !== 2) return g11t1(r, level);
  const k = ri(r, 3, 15);
  return mk(
    r,
    `Em um triângulo, dois lados medem ${k} cm e ${k} cm, e o ângulo entre eles é 60°. Quanto mede o terceiro lado?`,
    un(k, "cm"),
    [un(2 * k, "cm"), un(k * k, "cm"), un(k + 1, "cm"), un(k - 1, "cm")],
    ["Lei dos cossenos: a² = b² + c² - 2bc × cos 60°, com cos 60° = 0,5.", `a² = ${fi(k * k)} + ${fi(k * k)} - ${fi(k * k)} = ${fi(k * k)}, então a = ${fi(k)} cm.`]
  );
}

function x8t3a(r: Rnd, level: number): BankExercise {
  if (tierOf(level) !== 1) return g8t3(r, level);
  const a = ri(r, 1, 9), b = ri(r, 1, 9), tot = a + b;
  return mk(
    r,
    `Uma urna tem ${a} bolas vermelhas e ${b} azuis. Sorteando 1 bola, qual é a probabilidade de ela ser vermelha?`,
    ff(a, tot),
    [ff(b, tot), ff(a, b), ff(1, tot), ff(a, tot + 1), ff(tot, a)],
    ["Probabilidade = casos favoráveis ÷ casos possíveis.", `Há ${a} vermelhas em ${tot} bolas: ${ff(a, tot)}.`]
  );
}
function x8t3b(r: Rnd, level: number): BankExercise {
  if (tierOf(level) !== 1) return g8t3(r, level);
  const k = ri(r, 1, 4);
  return mk(
    r,
    `Ao lançar um dado comum de 6 faces, qual é a probabilidade de sair um número maior que ${k}?`,
    ff(6 - k, 6),
    [ff(k, 6), ff(1, 6), ff(6 - k, 5), ff(7 - k, 6)],
    ["Conte as faces maiores que " + k + ".", `São ${6 - k} faces em 6: ${ff(6 - k, 6)}.`]
  );
}
function x10t2a(r: Rnd, level: number): BankExercise {
  if (tierOf(level) !== 1) return g10t2(r, level);
  if (ri(r, 0, 1) === 0) {
    const m = ri(r, 2, 15);
    return mk(
      r,
      `Em um triângulo retângulo, um ângulo mede 30° e a hipotenusa mede ${2 * m} cm. Quanto mede o cateto oposto a esse ângulo?`,
      un(m, "cm"),
      [un(2 * m, "cm"), un(m + 2, "cm"), un(4 * m, "cm"), un(3 * m, "cm")],
      ["sen 30° = 1/2 = cateto oposto ÷ hipotenusa.", `cateto oposto = ${fi(2 * m)} × 1/2 = ${fi(m)} cm.`]
    );
  }
  const k = ri(r, 2, 20);
  return mk(
    r,
    `Em um triângulo retângulo, um ângulo mede 45° e o cateto adjacente mede ${k} cm. Quanto mede o cateto oposto a esse ângulo?`,
    un(k, "cm"),
    [un(2 * k, "cm"), un(k + 1, "cm"), un(k * k, "cm"), un(k - 1, "cm")],
    ["tg 45° = 1 = cateto oposto ÷ cateto adjacente.", `Então os dois catetos são iguais: ${fi(k)} cm.`]
  );
}
const BASES_EXTRA = [4, 6, 7, 10];
function x11t0a(r: Rnd, level: number): BankExercise {
  const t = tierOf(level);
  if (t === 1) {
    if (ri(r, 0, 1) === 0) {
      const b = pick(r, BASES_EXTRA), x = ri(r, 2, b === 4 ? 4 : 3), n = ipow(b, x);
      return mk(
        r,
        `Resolva a equação exponencial ${b}^x = ${fi(n)}.`,
        fi(x),
        [fi(n / b), fi(x + 1), fi(n - b), fi(b * x), fi(n)],
        [`Escreva ${fi(n)} como potência de ${b}: ${fi(n)} = ${b}^${fi(x)}.`, `Bases iguais, expoentes iguais: x = ${fi(x)}.`]
      );
    }
    const b = ri(r, 2, 9), x = ri(r, 2, 4), n = ipow(b, x);
    return mk(
      r,
      `Calcule ${b}^${x}.`,
      fi(n),
      [fi(b * x), fi(n + b), fi(n - b), fi(ipow(b, x + 1))],
      [`${b}^${x} significa ${b} multiplicado por ele mesmo ${x} vezes.`, `${Array(x).fill(b).join(" × ")} = ${fi(n)}.`]
    );
  }
  if (t === 2) {
    const b = pick(r, BASES_EXTRA), x = ri(r, 1, b === 4 ? 4 : 3), n = ipow(b, x);
    return mk(
      r,
      `Calcule log${b}(${fi(n)}).`,
      fi(x),
      [fi(n / b), fi(x + 1), fi(b), fi(n), fi(x * b)],
      [`log${b}(${fi(n)}) pergunta: ${b} elevado a quanto dá ${fi(n)}?`, `${b}^${fi(x)} = ${fi(n)}, então o logaritmo vale ${fi(x)}.`]
    );
  }
  return g11t0(r, level);
}
function x11t1c(r: Rnd, level: number): BankExercise {
  if (tierOf(level) !== 3) return g11t1(r, level);
  const k = ri(r, 1, 9);
  return mk(
    r,
    `Um triângulo tem lados de ${3 * k} cm, ${4 * k} cm e ${5 * k} cm. Quanto mede o maior ângulo desse triângulo?`,
    deg(90),
    [deg(60), deg(120), deg(45), deg(150)],
    ["O maior ângulo fica oposto ao maior lado; use a lei dos cossenos.", `cos = (${fi(9 * k * k)} + ${fi(16 * k * k)} - ${fi(25 * k * k)}) ÷ (2 × ${3 * k} × ${4 * k}) = 0.`, "O ângulo de cosseno 0 mede 90°."]
  );
}
function x12t1a(r: Rnd, level: number): BankExercise {
  if (tierOf(level) !== 3) return g12t1(r, level);
  if (ri(r, 0, 1) === 0) {
    const k = ri(r, 1, 6);
    return mk(
      r,
      `Calcule a integral definida ∫ de 0 a ${k} de 4x³ dx.`,
      fi(ipow(k, 4)),
      [fi(4 * ipow(k, 4)), fi(ipow(k, 3)), fi(ipow(k, 4) + 1), fi(4 * ipow(k, 3))],
      ["Uma primitiva de 4x³ é x⁴.", `x⁴ de 0 a ${k} vale ${k}⁴ − 0 = ${fi(ipow(k, 4))}.`]
    );
  }
  const p = ri(r, 0, 2), q = p + ri(r, 1, 3);
  const res = ipow(q, 3) - ipow(p, 3) + (q * q - p * p);
  return mk(
    r,
    `Calcule a integral definida ∫ de ${p} a ${q} de (3x² + 2x) dx.`,
    fi(res),
    [fi(res + 1), fi(ipow(q, 3) - ipow(p, 3)), fi(q * q - p * p), fi(res - 2)],
    ["Uma primitiva de 3x² + 2x é x³ + x².", `(${q}³ + ${q}²) − (${p}³ + ${p}²) = ${fi(ipow(q, 3) + q * q)} − ${fi(ipow(p, 3) + p * p)} = ${fi(res)}.`]
  );
}

/* ------------------------------------------------------------------ *
 * Registro
 * ------------------------------------------------------------------ */

export const SEC_GENERATORS: Record<string, BankGen> = {
  g7t0,
  g7t1,
  g7t2,
  g7t3,
  g8t0,
  g8t1,
  g8t2,
  g8t3: widen(g8t3, [x8t3a, x8t3b]),
  g9t0,
  g9t1,
  g9t2,
  g9t3,
  g10t0,
  g10t1,
  g10t2: widen(g10t2, [x10t2a]),
  g10t3,
  g11t0: widen(g11t0, [x11t0a, x11t0a]),
  g11t1: widen(g11t1, [x11t1a, x11t1b, x11t1c]),
  g11t2,
  g11t3,
  g12t0,
  g12t1: widen(g12t1, [x12t1a]),
  g12t2,
  g12t3: widen(g12t3, [x12t3a, x12t3b, x12t3c])
};
