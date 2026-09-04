// gen.ts — banco de exercícios, geradores adaptativos por série/nível (Tier 1: Fundamentos, Tier 2: Desafio, Tier 3: Mestre) e explicações passo a passo

export type Op = "add" | "sub" | "mul" | "div";

export interface Step {
  text: string;
  html?: string; // widget visual (coluna, barras, grade…)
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
  speakPrompt?: string;      // se definido, ler esta frase em inglês ao exibir a questão
  speakAnswerLang?: string;  // se definido, falar a resposta clicada neste idioma (ex.: "en-US")
  speakAnswer?: string;       // texto a falar ao clicar (ex.: o kana, não a tradução)
  tier?: number;             // 1 = Fundamentos, 2 = Desafio, 3 = Mestre
  xpBonus?: number;          // multiplicador de XP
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
  topic?: TopicDef;   // guardado para gerar as questões sob demanda
  qppTarget?: number; // alvo original, preservado quando qpp vira o total real
}

/* ---------------- RNG determinístico ---------------- */
function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
export type Rnd = () => number;
const fmt = (n: number) => n.toLocaleString("pt-BR");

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
  op: "+" | "-" | "×" | "÷",
  result?: string,
  activeCol?: number,
  carries: string[] = []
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

  const rowA = "<tr>" + '<td class="sign"></td>' + Array.from(A).map((c, i) => cell(c, i)).join("") + "</tr>";
  const rowB = `<tr><td class="sign">${op}</td>` + Array.from(B).map((c, i) => cell(c, i)).join("") + "</tr>";
  const rule = '<tr class="rule">' + `<td></td>`.repeat(digits) + "</tr>";
  const rowR =
    "<tr>" +
    '<td class="sign"></td>' +
    Array.from(R)
      .map((c, i) => cell(c, i, R.trim() === "" || c.trim() === "" ? "" : "result"))
      .join("") +
    "</tr>";
  return `<span class="colcalc"><table>${carryRow}${rowA}${rowB}${rule}${rowR}</table></span>`;
}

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
      let borrowText = "";
      if (curA < db) {
        const before = curA;
        curA += 10;
        carry = 1;
        borrowText = ` Como ${before} é menor que ${db}, pedimos 1 emprestado (${before} vira ${curA}).`;
      } else {
        carry = 0;
      }
      const diff = curA - db;
      steps.push({
        text: `Coluna das ${colName}:${borrowText} ${curA} − ${db} = ${diff}. Escreva ${diff}.`,
        html: colCalc(as, bs, "-", partialResult(rs, col), col, [...carries]),
      });
    }
  }
  steps.push({
    text: `Pronto! O resultado é ${fmt(res)}.`,
    html: colCalc(as, bs, OPCH[op], rs),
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

/* ---------------- tópicos por série e níveis ---------------- */

export interface GenCore {
  prompt: string;
  visual?: string;
  steps: Step[];
  answer?: number;      // numérico (matemática)
  answerText?: string;  // textual (frações, matérias de texto)
  wrong?: string[];     // distratores para alternativas textuais
  speakPrompt?: string;
  speakAnswerLang?: string;
  speakAnswer?: string;
  tier?: number;
}
export interface TopicDef extends Topic {
  gen: (r: Rnd, tier?: number) => GenCore;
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

function pickOf<T>(r: Rnd, arr: readonly T[]): T {
  return arr[Math.floor(r() * arr.length)];
}
function glyph(ch: string, size = 3.6): string {
  return `<span style="font-size:${size}rem;font-weight:900;line-height:1;display:inline-block;padding:2px 8px">${ch}</span>`;
}

/* ---------------- MATEMÁTICA ADAPTATIVA (Tiers 1, 2 e 3) ---------------- */

interface StageLadder { ops: Op[]; d: number; mulB: number }

const MATH_LADDER: Record<number, StageLadder[]> = {
  1: [
    { ops: ["add"], d: 1, mulB: 1 },
    { ops: ["add", "sub"], d: 1, mulB: 1 },
    { ops: ["add", "sub"], d: 2, mulB: 1 },
    { ops: ["add", "sub"], d: 2, mulB: 1 },
    { ops: ["add", "sub"], d: 2, mulB: 1 },
  ],
  2: [
    { ops: ["add", "sub"], d: 2, mulB: 1 },
    { ops: ["add", "sub"], d: 5, mulB: 1 },
    { ops: ["add", "sub", "mul", "div"], d: 5, mulB: 1 },
    { ops: ["add", "sub", "mul", "div"], d: 6, mulB: 2 },
    { ops: ["add", "sub", "mul", "div"], d: 7, mulB: 2 },
  ],
  3: [
    { ops: ["add", "sub"], d: 3, mulB: 1 },
    { ops: ["add", "sub"], d: 5, mulB: 1 },
    { ops: ["add", "sub", "mul", "div"], d: 5, mulB: 1 },
    { ops: ["add", "sub", "mul", "div"], d: 6, mulB: 2 },
    { ops: ["add", "sub", "mul", "div"], d: 7, mulB: 3 },
  ],
  4: [
    { ops: ["add", "sub"], d: 4, mulB: 1 },
    { ops: ["add", "sub"], d: 5, mulB: 1 },
    { ops: ["add", "sub", "mul", "div"], d: 6, mulB: 1 },
    { ops: ["add", "sub", "mul", "div"], d: 6, mulB: 2 },
    { ops: ["add", "sub", "mul", "div"], d: 7, mulB: 3 },
  ],
  5: [
    { ops: ["add", "sub"], d: 5, mulB: 1 },
    { ops: ["add", "sub"], d: 5, mulB: 1 },
    { ops: ["add", "sub", "mul", "div"], d: 6, mulB: 1 },
    { ops: ["add", "sub", "mul", "div"], d: 6, mulB: 2 },
    { ops: ["add", "sub", "mul", "div"], d: 7, mulB: 3 },
  ],
  6: [
    { ops: ["add", "sub"], d: 5, mulB: 1 },
    { ops: ["add", "sub"], d: 6, mulB: 1 },
    { ops: ["add", "sub", "mul", "div"], d: 6, mulB: 1 },
    { ops: ["add", "sub", "mul", "div"], d: 7, mulB: 2 },
    { ops: ["add", "sub", "mul", "div"], d: 7, mulB: 3 },
  ],
};

const STAGE_NAMES = [
  (d: number) => `Nível 1：+ e −（${d} dígito${d > 1 ? "s" : ""}）`,
  (d: number) => `Nível 2：+ e − grandes（${d} dígito${d > 1 ? "s" : ""}）`,
  () => `Nível 3：+ − × ÷ misturados`,
  (d: number) => `Nível 4：contas grandes mistas（${d} dígito${d > 1 ? "s" : ""}）`,
  () => `Nível 5：tudo junto，máximo`,
];

function mathNum(r: Rnd, d: number): number {
  const dd = Math.min(7, Math.max(1, d));
  const lo = 10 ** (dd - 1), hi = 10 ** dd - 1;
  return lo + Math.floor(r() * (hi - lo + 1));
}

function mathStageTopic(g: number, s: number): TopicDef {
  const st = MATH_LADDER[g][s];
  return {
    id: `g${g}-n${s + 1}`,
    name: STAGE_NAMES[s](st.d),
    gen: (r, tier = 1) => {
      // --- TIER 3: MESTRE / OLIMPÍADA / ÁLGEBRA / PROBLEMAS LÓGICOS ---
      if (tier >= 3) {
        const mode = Math.floor(r() * 4);
        if (mode === 0) {
          // Equação de 1º grau: ax + b = c
          const x = 2 + Math.floor(r() * 12);
          const a = 2 + Math.floor(r() * 6);
          const b = 1 + Math.floor(r() * 20);
          const c = a * x + b;
          return {
            prompt: `🔥 Resolva a equação: <b>${a}x + ${b} = ${c}</b>. Qual é o valor de <b>x</b>?`,
            answer: x,
            steps: [
              { text: `1º passo: Subtraia ${b} dos dois lados: ${a}x = ${c} − ${b} = ${c - b}.` },
              { text: `2º passo: Divida por ${a}: x = ${c - b} ÷ ${a} = ${x}.` }
            ],
            tier: 3
          };
        } else if (mode === 1) {
          // Problema de Porcentagem & Desconto Composto
          // Múltiplo de 20 garante resultado inteiro para 10/20/25/50% de desconto
          // (múltiplos de 50 quebravam em decimal para 25%, ex.: 25% de 150 = 37,5).
          const original = (5 + Math.floor(r() * 26)) * 20;
          const pct = pickOf(r, [10, 20, 25, 50]);
          const desc = (original * pct) / 100;
          const finalVal = original - desc;
          return {
            prompt: `🏷️ Um tênis custa <b>R$ ${original}</b> e tem <b>${pct}% de desconto</b>. Quanto você vai pagar?`,
            answer: finalVal,
            steps: [
              { text: `1º passo: Calcule o desconto: ${pct}% de ${original} = (${pct} × ${original}) ÷ 100 = R$ ${desc}.` },
              { text: `2º passo: Subtraia do preço: ${original} − ${desc} = R$ ${finalVal}.` }
            ],
            tier: 3
          };
        } else if (mode === 2) {
          if (r() < 0.5) {
            const base = 2 + Math.floor(r() * 5);
            const exp = 2 + Math.floor(r() * 3);
            const ans = Math.pow(base, exp);
            return {
              prompt: `⚡ Potenciação: Quanto é <b>${base}<sup>${exp}</sup></b>?`,
              answer: ans,
              steps: [
                { text: `${base} elevado a ${exp} significa multiplicar o ${base} por ele mesmo ${exp} vezes: ${Array(exp).fill(base).join(" × ")} = ${ans}.` }
              ],
              tier: 3
            };
          } else {
            const step = 3 + Math.floor(r() * 7);
            const start = 2 + Math.floor(r() * 10);
            const seq = [start, start + step, start + 2 * step, start + 3 * step];
            const ans = start + 4 * step;
            return {
              prompt: `🧩 Descubra o próximo número da sequência: <b>${seq.join(", ")}, ?</b>`,
              answer: ans,
              steps: [
                { text: `Observe o padrão: os números aumentam de ${step} em ${step}.` },
                { text: `Próximo termo: ${seq[3]} + ${step} = ${ans}.` }
              ],
              tier: 3
            };
          }
        } else {
          const qtd = 3 + Math.floor(r() * 5);
          const preco = 5 + Math.floor(r() * 15);
          const total = qtd * preco;
          // Cédulas reais do Real (20/50/100/200), sempre maior que o total:
          // evita troco zero e notas inexistentes como R$150/R$250.
          const nota = [20, 50, 100, 200].find((n) => n > total) ?? 200;
          const troco = nota - total;
          return {
            prompt: `🛒 Você comprou <b>${qtd} cadernos de R$ ${preco}</b> cada e pagou com uma nota de <b>R$ ${nota}</b>. Qual foi o troco?`,
            answer: troco,
            steps: [
              { text: `1º passo: Calcule o gasto total: ${qtd} × R$ ${preco} = R$ ${total}.` },
              { text: `2º passo: Subtraia da nota de pagamento: R$ ${nota} − R$ ${total} = R$ ${troco}.` }
            ],
            tier: 3
          };
        }
      }

      const BOX = `<span class="math-box">⬜</span>`;

      // --- TIER 2: DESAFIO & APROFUNDAMENTO ---
      if (tier >= 2) {
        const mode = Math.floor(r() * 4);
        if (mode === 0) {
          const v = r();
          if (v < 0.5) {
            const a = mathNum(r, Math.max(1, st.d - 1));
            const ans = mathNum(r, Math.max(1, st.d - 1));
            const sum = a + ans;
            return {
              prompt: `⭐ Descubra o número que vai no ${BOX}:<br><b>${fmt(a)} + ${BOX} = ${fmt(sum)}</b>`,
              answer: ans,
              steps: [
                { text: `1º passo: Para descobrir o somador que falta, faça a operação inversa (subtração).` },
                { text: `2º passo: ${fmt(sum)} − ${fmt(a)} = ${fmt(ans)}. Logo, o número que falta é ${fmt(ans)}.` }
              ],
              tier: 2
            };
          } else {
            const b = mathNum(r, Math.max(1, st.d - 1));
            const ans = mathNum(r, Math.max(1, st.d - 1)) + b;
            return {
              prompt: `⭐ Descubra o número que vai no ${BOX}:<br><b>${BOX} − ${fmt(b)} = ${fmt(ans - b)}</b>`,
              answer: ans,
              steps: [
                { text: `1º passo: Para achar o total inicial, some o resultado ao valor que foi tirado.` },
                { text: `2º passo: ${fmt(ans - b)} + ${fmt(b)} = ${fmt(ans)}. Logo, o número que falta é ${fmt(ans)}.` }
              ],
              tier: 2
            };
          }
        } else if (mode === 1) {
          const a = mathNum(r, Math.max(1, st.d));
          const ans = mathNum(r, Math.max(1, st.d));
          const c = Math.max(1, Math.floor(r() * Math.max(1, a + ans - 2))) + 1;
          const res = a + ans - c;
          return {
            prompt: `⭐ Qual número completa a expressão?<br><b>${fmt(a)} + ${BOX} − ${fmt(c)} = ${fmt(res)}</b>`,
            answer: ans,
            steps: [
              { text: `1º passo: Deixe o bloco da soma isolado: ${fmt(a)} + ⬜ = ${fmt(res)} + ${fmt(c)} = ${fmt(res + c)}.` },
              { text: `2º passo: Subtraia ${fmt(a)}: ⬜ = ${fmt(res + c)} − ${fmt(a)} = ${fmt(ans)}.` }
            ],
            tier: 2
          };
        } else if (mode === 2) {
          const a = 2 + Math.floor(r() * 10);
          const ans = 2 + Math.floor(r() * 12);
          const prod = a * ans;
          return {
            prompt: `⭐ Descubra o fator que vai no ${BOX}:<br><b>${fmt(a)} × ${BOX} = ${fmt(prod)}</b>`,
            answer: ans,
            steps: [
              { text: `1º passo: Operação inversa da multiplicação (divisão).` },
              { text: `2º passo: ${fmt(prod)} ÷ ${fmt(a)} = ${fmt(ans)}. Logo, o número que falta é ${fmt(ans)}.` }
            ],
            tier: 2
          };
        } else {
          const b = 2 + Math.floor(r() * 8);
          const ans = 2 + Math.floor(r() * 10);
          const a = b * ans;
          return {
            prompt: `⭐ Descubra o divisor no ${BOX}:<br><b>${fmt(a)} ÷ ${BOX} = ${fmt(ans)}</b>`,
            answer: b,
            steps: [
              { text: `1º passo: Para achar por quanto dividimos, faça a divisão do total pelo quociente.` },
              { text: `2º passo: ${fmt(a)} ÷ ${fmt(ans)} = ${fmt(b)}. Logo, o número que falta é ${fmt(b)}.` }
            ],
            tier: 2
          };
        }
      }

      // --- TIER 1: FUNDAMENTOS COM MONTAGEM DE EQUAÇÕES (QUADRADO ⬜) ---
      const op = pickOf(r, st.ops);
      const varType = r(); // 0.0 a 0.4: direta (cálculo), 0.4 a 0.7: primeiro termo ⬜, 0.7 a 1.0: segundo termo ⬜

      if (op === "add") {
        const a = mathNum(r, st.d), b = mathNum(r, st.d);
        const total = a + b;
        if (varType >= 0.7) {
          // Exemplo: 4 + ⬜ = 13
          return {
            prompt: `Qual número completa o ${BOX}?<br><b>${fmt(a)} + ${BOX} = ${fmt(total)}</b>`,
            answer: b,
            steps: [
              { text: `Para descobrir o número que falta na soma, subtraia o primeiro do total: ${fmt(total)} − ${fmt(a)} = ${fmt(b)}.` },
              { text: `Logo: ${fmt(a)} + ${fmt(b)} = ${fmt(total)}.` }
            ],
            tier: 1
          };
        } else if (varType >= 0.4) {
          // Exemplo: ⬜ + 8 = 10
          return {
            prompt: `Qual número completa o ${BOX}?<br><b>${BOX} + ${fmt(b)} = ${fmt(total)}</b>`,
            answer: a,
            steps: [
              { text: `Para descobrir o primeiro somador, subtraia ${fmt(b)} do total: ${fmt(total)} − ${fmt(b)} = ${fmt(a)}.` },
              { text: `Logo: ${fmt(a)} + ${fmt(b)} = ${fmt(total)}.` }
            ],
            tier: 1
          };
        }
        return { prompt: `${fmt(a)} + ${fmt(b)} = ${BOX}`, answer: total, steps: addSubSteps(a, b, "add"), visual: st.d === 1 ? dots(a, "a") + dots(b, "b") : undefined, tier: 1 };
      }

      if (op === "sub") {
        let a = mathNum(r, st.d), b = mathNum(r, st.d);
        if (b > a) [a, b] = [b, a];
        const diff = a - b;
        if (varType >= 0.7) {
          // Exemplo: 15 − ⬜ = 9
          return {
            prompt: `Qual número completa o ${BOX}?<br><b>${fmt(a)} − ${BOX} = ${fmt(diff)}</b>`,
            answer: b,
            steps: [
              { text: `Para descobrir quanto foi tirado de ${fmt(a)} para sobrar ${fmt(diff)}, subtraia: ${fmt(a)} − ${fmt(diff)} = ${fmt(b)}.` },
              { text: `Logo: ${fmt(a)} − ${fmt(b)} = ${fmt(diff)}.` }
            ],
            tier: 1
          };
        } else if (varType >= 0.4) {
          // Exemplo: ⬜ − 5 = 12
          return {
            prompt: `Qual número completa o ${BOX}?<br><b>${BOX} − ${fmt(b)} = ${fmt(diff)}</b>`,
            answer: a,
            steps: [
              { text: `Para achar o valor inicial, some o resultado ao que foi tirado: ${fmt(diff)} + ${fmt(b)} = ${fmt(a)}.` },
              { text: `Logo: ${fmt(a)} − ${fmt(b)} = ${fmt(diff)}.` }
            ],
            tier: 1
          };
        }
        return { prompt: `${fmt(a)} − ${fmt(b)} = ${BOX}`, answer: diff, steps: addSubSteps(a, b, "sub"), visual: st.d === 1 ? dots(a) : undefined, tier: 1 };
      }

      if (op === "mul") {
        const a = mathNum(r, st.d), b = mathNum(r, st.mulB);
        const prod = a * b;
        if (varType >= 0.7) {
          // Exemplo: 6 × ⬜ = 42
          return {
            prompt: `Qual número completa o ${BOX}?<br><b>${fmt(a)} × ${BOX} = ${fmt(prod)}</b>`,
            answer: b,
            steps: [
              { text: `Operação inversa da multiplicação: divida ${fmt(prod)} ÷ ${fmt(a)} = ${fmt(b)}.` },
              { text: `Logo: ${fmt(a)} × ${fmt(b)} = ${fmt(prod)}.` }
            ],
            tier: 1
          };
        } else if (varType >= 0.4) {
          // Exemplo: ⬜ × 4 = 24
          return {
            prompt: `Qual número completa o ${BOX}?<br><b>${BOX} × ${fmt(b)} = ${fmt(prod)}</b>`,
            answer: a,
            steps: [
              { text: `Operação inversa da multiplicação: divida ${fmt(prod)} ÷ ${fmt(b)} = ${fmt(a)}.` },
              { text: `Logo: ${fmt(a)} × ${fmt(b)} = ${fmt(prod)}.` }
            ],
            tier: 1
          };
        }
        return { prompt: `${fmt(a)} × ${fmt(b)} = ${BOX}`, answer: prod, steps: mulSteps(a, b), tier: 1 };
      }

      const b = mathNum(r, Math.min(st.mulB, 2));
      const q = mathNum(r, Math.max(1, Math.min(st.d, 4)));
      const a = b * q;
      if (varType >= 0.7) {
        // Exemplo: 35 ÷ ⬜ = 7
        return {
          prompt: `Qual número completa o ${BOX}?<br><b>${fmt(a)} ÷ ${BOX} = ${fmt(q)}</b>`,
          answer: b,
          steps: [
            { text: `Para achar o divisor: divida ${fmt(a)} ÷ ${fmt(q)} = ${fmt(b)}.` },
            { text: `Logo: ${fmt(a)} ÷ ${fmt(b)} = ${fmt(q)}.` }
          ],
          tier: 1
        };
      } else if (varType >= 0.4) {
        // Exemplo: ⬜ ÷ 3 = 8
        return {
          prompt: `Qual número completa o ${BOX}?<br><b>${BOX} ÷ ${fmt(b)} = ${fmt(q)}</b>`,
          answer: a,
          steps: [
            { text: `Operação inversa da divisão: multiplique ${fmt(q)} × ${fmt(b)} = ${fmt(a)}.` },
            { text: `Logo: ${fmt(a)} ÷ ${fmt(b)} = ${fmt(q)}.` }
          ],
          tier: 1
        };
      }
      return { prompt: `${fmt(a)} ÷ ${fmt(b)} = ${BOX}`, answer: q, steps: divSteps(a, b, q, 0), tier: 1 };
    },
  };
}

function mathTopics(g: number): TopicDef[] {
  return MATH_LADDER[g].map((_, s) => mathStageTopic(g, s));
}
const TOPICS: Record<number, TopicDef[]> = Object.fromEntries(
  [1, 2, 3, 4, 5, 6].map((g) => [g, mathTopics(g)])
);

/* ================= MATÉRIAS EXTRAS (Kokugo, Português, Inglês) ================= */

type JP = readonly [glyph: string, read: string, tip: string];

const HIRAGANA: readonly JP[] = [
  ["あ", "a", "O あ tem um nó no meio: lembra um 'a' com cachecol."],
  ["い", "i", "Dois tracinhos para cima: o 'i' mais simples do hiragana."],
  ["う", "u", "Um biquinho deitado fazendo 'uuu'."],
  ["え", "e", "Parece um 'e' enfeitado com um bastão."],
  ["お", "o", "Parece o あ, mas com a barriga de fora: é o 'o'."],
  ["か", "ka", "Um 'ka' com um gancho de guindaste."],
  ["き", "ki", "Tem uma chave desenhada: ki de chave."],
  ["く", "ku", "Um bico de pássaro aberto: ku!"],
  ["け", "ke", "Parece um cabo de vassoura apoiado."],
  ["こ", "ko", "Duas linhas pequenas: ko."],
  ["さ", "sa", "Um 'z' com uma antena: sa."],
  ["し", "shi", "Um gancho que desce e vira: shi."],
  ["す", "su", "Um laço que termina em espiral: su."],
  ["せ", "se", "Uma cruz com um rabinho: se."],
  ["そ", "so", "Um zigue-zague só: so."],
  ["た", "ta", "Um 't' com um '+': ta."],
  ["ち", "chi", "Parece um gancho torto: chi."],
  ["つ", "tsu", "Uma onda pequena: tsu."],
  ["て", "te", "Uma mãozinha apontando: te."],
  ["と", "to", "Um prego com um pé: to."],
  ["な", "na", "Um 'na' com nó duplo."],
  ["に", "ni", "Dois traços com um gancho: ni."],
  ["ぬ", "nu", "Um laço enrolado: nu."],
  ["ね", "ne", "Parece o 'nu' com um rabinho extra: ne."],
  ["の", "no", "Um espiral só: no, como o símbolo de 'de' em japonês."],
  ["は", "ha", "Uma cruz com uma perna: ha."],
  ["ひ", "hi", "Um sorriso curvado: hi."],
  ["ふ", "fu", "Parece um monte com dois bicos: fu."],
  ["へ", "he", "Um acento circunflexo deitado: he."],
  ["ほ", "ho", "Parecido com 'ha', mas com um traço a mais: ho."],
  ["ま", "ma", "Um laço com um traço embaixo: ma."],
  ["み", "mi", "Duas curvas que se cruzam: mi."],
  ["む", "mu", "Parece um 'm' com rabo enrolado: mu."],
  ["め", "me", "Um laço torto: me."],
  ["も", "mo", "Uma cruz com uma curva embaixo: mo."],
  ["や", "ya", "Um 'y' com gancho: ya."],
  ["ゆ", "yu", "Um laço pendurado: yu."],
  ["よ", "yo", "Parece um gancho com barriga: yo."],
  ["ら", "ra", "Um laço com risco embaixo: ra."],
  ["り", "ri", "Dois traços verticais: ri."],
  ["る", "ru", "Um laço enrolado grande: ru."],
  ["れ", "re", "Um traço com rabinho para fora: re."],
  ["ろ", "ro", "Parece o 'ru', mas sem a bolinha: ro."],
  ["わ", "wa", "Uma linha com barriga redonda: wa."],
  ["を", "wo", "Um caractere especial de ligação: wo."],
  ["ん", "n", "Parece um 'n' desenhado: n."]
];
const KATAKANA: readonly JP[] = [
  ["ア", "a", "Um ângulo agudo: a."],
  ["イ", "i", "Dois traços retos: i."],
  ["ウ", "u", "Uma tampa com pino: u."],
  ["エ", "e", "Uma viga de construção em I: e."],
  ["オ", "o", "Uma cruz com gancho: o."],
  ["カ", "ka", "Parece uma foice: ka."],
  ["キ", "ki", "Três traços cruzados: ki."],
  ["ク", "ku", "Um gancho aberto: ku."],
  ["ケ", "ke", "Três linhas retas: ke."],
  ["コ", "ko", "Um quadrado aberto à esquerda: ko."],
  ["サ", "sa", "Três traços com cruz: sa."],
  ["シ", "shi", "Três gotas subindo: shi (olha para cima)."],
  ["ス", "su", "Um triângulo com perna: su."],
  ["セ", "se", "Parece o hiragana せ mais reto: se."],
  ["ソ", "so", "Duas gotas descendo: so."],
  ["タ", "ta", "Um traço com cruz: ta."],
  ["チ", "chi", "O número 5 estilizado: chi."],
  ["ツ", "tsu", "Três traços de cima para baixo: tsu."],
  ["テ", "te", "Uma mesa com pé central: te."],
  ["ト", "to", "Um poste com suporte: to."],
  ["ナ", "na", "Uma cruz simples: na."],
  ["ニ", "ni", "Duas barras horizontais: ni (número 2)."],
  ["ヌ", "nu", "Um X com rabo: nu."],
  ["ネ", "ne", "Parece um relógio de pé: ne."],
  ["ノ", "no", "Um traço só, de cima para baixo: no."],
  ["ハ", "ha", "Duas pernas abertas: ha."],
  ["ヒ", "hi", "Um gancho com traço: hi."],
  ["フ", "fu", "Um gancho deitado: fu."],
  ["ヘ", "he", "Igual ao へ hiragana: he."],
  ["ホ", "ho", "Uma cruz com duas pernas: ho."],
  ["マ", "ma", "Um gancho com traço reto: ma."],
  ["ミ", "mi", "Três tracinhos diagonais: mi."],
  ["ム", "mu", "Um triângulo aberto: mu."],
  ["メ", "me", "Um X: me."],
  ["モ", "mo", "Três traços cruzados: mo."],
  ["ヤ", "ya", "Um 'y' reto: ya."],
  ["ユ", "yu", "Um gancho com traço embaixo: yu."],
  ["ヨ", "yo", "Três traços horizontais ligados: yo."],
  ["ラ", "ra", "Um gancho com traço curto: ra."],
  ["リ", "ri", "Dois traços verticais retos: ri."],
  ["ル", "ru", "Um gancho com curva: ru."],
  ["レ", "re", "Um traço curvado só: re."],
  ["ロ", "ro", "Um quadrado fechado: ro."],
  ["ワ", "wa", "Um gancho aberto reto: wa."],
  ["ヲ", "wo", "Parecido com ヲ, usado raramente: o/wo."],
  ["ン", "n", "Dois tracinhos soltos: n."]
];
const KANJI_NUM: readonly JP[] = [
  ["一", "ichi", "Uma linha horizontal: o número 1."],
  ["二", "ni", "Duas linhas: o número 2."],
  ["三", "san", "Três linhas: o número 3."],
  ["四", "yon", "O 4 parece uma janela."],
  ["五", "go", "O 5 com cinco traços."],
  ["六", "roku", "O 6 parece um chapéu com pés."],
  ["七", "nana", "O 7 parece um gancho cortando."],
  ["八", "hachi", "Duas pernas abertas: o 8."],
  ["九", "kyuu", "O 9 parece um bastão com gancho."],
  ["十", "juu", "Uma cruz: dez!"],
  ["百", "hyaku", "O número 100: cem!"],
  ["千", "sen", "O número 1.000: mil!"],
  ["万", "man", "O número 10.000: dez mil!"]
];
const KANJI_NATURE: readonly JP[] = [
  ["人", "hito", "Uma pessoa andando: hito = pessoa."],
  ["日", "hi", "Um quadrado com linha: sol ou dia."],
  ["月", "tsuki", "A lua crescente dentro da caixa."],
  ["山", "yama", "Três picos de montanha."],
  ["川", "kawa", "Três linhas de rio correndo."],
  ["空", "sora", "O céu: buraco + trabalho = sora."],
  ["花", "hana", "Flor: grama debaixo, muda em cima."],
  ["犬", "inu", "Cachorro: grande + ponto de lagrima."],
  ["猫", "neko", "Gato: o radical do animal junto de 'flor'."],
  ["魚", "sakana", "Peixe: cabeça, escamas e cauda."],
  ["木", "ki", "Árvore: um tronco com galhos e raízes."],
  ["林", "hayashi", "Bosque: duas árvores juntas."],
  ["森", "mori", "Floresta: três árvores juntas."],
  ["石", "ishi", "Pedra: uma rocha embaixo de um penhasco."],
  ["海", "umi", "Mar: água + todo lugar (sempre)."]
];
const KANJI_WEATHER: readonly JP[] = [
  ["雨", "ame", "Chuva: gotas caindo dentro da nuvem."],
  ["雪", "yuki", "Neve: chuva com flocos (linhas) embaixo."],
  ["風", "kaze", "Vento: uma vela dentro de um envelope."],
  ["雲", "kumo", "Nuvem: chuva + dizer (som do trovão)."],
  ["星", "hoshi", "Estrela: sol em cima de nascer."],
  ["雷", "kaminari", "Trovão: chuva + campo elétrico."]
];
const KANJI_SCHOOL: readonly JP[] = [
  ["学校", "gakkou", "Escola: aprender + lugar."],
  ["先生", "sensei", "Professor: quem nasceu antes."],
  ["学生", "gakusei", "Estudante: quem aprende a vida."],
  ["友達", "tomodachi", "Amigo(s): junto + alcançar."],
  ["ご飯", "gohan", "Arroz/refeição: honorífico + arroz cozido."],
  ["電話", "denwa", "Telefone: eletricidade + conversa."],
  ["時間", "jikan", "Hora: tempo + intervalo."],
  ["車", "kuruma", "Carro: vista de cima com rodas."],
  ["名前", "namae", "Nome: nome + frente."],
  ["駅", "eki", "Estação de trem: cavaleiro + parada."],
  ["教室", "kyoushitsu", "Sala de aula: ensinar + sala."],
  ["黒板", "kokuban", "Quadro-negro: preto + tábua."],
  ["宿題", "shukudai", "Lição de casa: hospedar + tema."],
  ["試験", "shiken", "Prova: testar + examinar."],
  ["図書館", "toshokan", "Biblioteca: desenho + livro + prédio."]
];
const KANJI_TIME: readonly JP[] = [
  ["月曜日", "getsuyoubi", "Segunda-feira: dia da lua."],
  ["火曜日", "kayoubi", "Terça-feira: dia do fogo."],
  ["水曜日", "suiyoubi", "Quarta-feira: dia da água."],
  ["木曜日", "mokuyoubi", "Quinta-feira: dia da árvore."],
  ["金曜日", "kinyoubi", "Sexta-feira: dia do ouro."],
  ["今日", "kyou", "Hoje: agora + dia."],
  ["明日", "ashita", "Amanhã: brilho + amanhã."],
  ["半分", "hanbun", "Metade: dividir ao meio."],
  ["毎日", "mainichi", "Todo dia: cada + dia."],
  ["朝", "asa", "Manhã: sol entre a grama."],
  ["週間", "shuukan", "Semana: período de sete dias."],
  ["来週", "raishuu", "Semana que vem: vir + semana."],
  ["先週", "senshuu", "Semana passada: antes + semana."],
  ["今週", "konshuu", "Esta semana: agora + semana."],
  ["夜", "yoru", "Noite: quando o sol se esconde."]
];
const KOTOWAZA: readonly JP[] = [
  ["花より団子", "Bolinho antes de flor: o prático vale mais que o bonito.", "Dango (doce) vale mais que flor."],
  ["十人十色", "Dez pessoas, dez cores: cada um tem seu gosto.", "Variedade de opiniões."],
  ["一石二鳥", "Uma pedra, dois pássaros: resolver duas coisas de uma vez.", "Como 'matar dois coelhos'."],
  ["猫の手も借りたい", "Quer até a pata do gato: está muito ocupado.", "Precisa de toda ajuda."],
  ["猿も木から落ちる", "Até o macaco cai da árvore: todo mundo erra.", "Ninguém é perfeito."],
  ["七転び八起き", "Caia sete vezes, levante oito: nunca desista.", "Persistência."],
  ["まかぬ種は生えぬ", "Semente não plantada não brota: sem esforço não há resultado.", "Não há resultado sem esforço."],
  ["石の上にも三年", "Três anos sentado sobre a pedra: persistência traz recompensa.", "A persistência supera as dificuldades."],
  ["急がば回れ", "Se tem pressa, dê a volta: devagar e sempre chega-se melhor.", "Precipitação pode atrapalhar."],
  ["灯台下暗し", "Escuro debaixo do farol: o óbvio, perto de nós, pode passar despercebido.", "O que está perto às vezes passa despercebido."],
  ["一期一会", "Um encontro, uma chance na vida: valorize cada momento.", "Valorização de encontros únicos."],
  ["日進月歩", "Avanço diário, progresso mensal: evolução rápida e constante.", "Progresso contínuo."]
];

const JP_ANTONYMS: readonly [string, string, string][] = [
  ["大きい (ookii - grande)", "小さい (chiisai - pequeno)", "ookii ↔ chiisai"],
  ["高い (takai - alto/caro)", "低い (hikui - baixo)", "takai ↔ hikui"],
  ["明るい (akarui - claro)", "暗い (kurai - escuro)", "akarui ↔ kurai"],
  ["始める (hajimeru - começar)", "終わる (owaru - terminar)", "hajimeru ↔ owaru"],
  ["暑い (atsui - quente)", "寒い (samui - frio)", "atsui ↔ samui"],
  ["強い (tsuyoi - forte)", "弱い (yowai - fraco)", "tsuyoi ↔ yowai"],
  ["近い (chikai - perto)", "遠い (tooi - longe)", "chikai ↔ tooi"],
  ["重い (omoi - pesado)", "軽い (karui - leve)", "omoi ↔ karui"],
  ["早い (hayai - rápido/cedo)", "遅い (osoi - lento/tarde)", "hayai ↔ osoi"]
];

const JP_PARTICLES: readonly [string, string, string[]][] = [
  ["私 ___ 学校へ行きます (Eu vou para a escola)", "は", ["が", "を", "に"]],
  ["本 ___ 読みます (Ler um livro)", "を", ["は", "に", "で"]],
  ["バス ___ 行きます (Ir de ônibus)", "で", ["を", "に", "は"]],
  ["公園 ___ 友達と会います (Encontrar um amigo no parque)", "で", ["を", "は", "へ"]],
  ["7時 ___ 起きます (Acordar às 7 horas)", "に", ["で", "を", "は"]],
  ["りんご ___ 食べます (Comer uma maçã)", "を", ["は", "に", "で"]],
  ["日本 ___ 行きたいです (Quero ir ao Japão)", "へ", ["を", "は", "で"]],
  ["友達 ___ 話します (Conversar com um amigo)", "と", ["を", "で", "へ"]]
];

const JP_HIRA_WORDS_1: readonly [string, string, string][] = [
  ["ねこ", "neko", "gato"], ["いぬ", "inu", "cachorro"], ["さかな", "sakana", "peixe"],
  ["はな", "hana", "flor"], ["やま", "yama", "montanha"], ["かわ", "kawa", "rio"],
  ["ほん", "hon", "livro"], ["みず", "mizu", "água"], ["とり", "tori", "pássaro"],
  ["あめ", "ame", "chuva"], ["つき", "tsuki", "lua"], ["ほし", "hoshi", "estrela"],
  ["て", "te", "mão"], ["め", "me", "olho"], ["みみ", "mimi", "orelha"]
];

const JP_HIRA_WORDS_2: readonly [string, string, string][] = [
  ["ともだち", "tomodachi", "amigo"], ["がっこう", "gakkou", "escola"], ["せんせい", "sensei", "professor"],
  ["ありがとう", "arigatou", "obrigado"], ["おはよう", "ohayou", "bom dia"], ["ごはん", "gohan", "refeição"],
  ["くるま", "kuruma", "carro"], ["でんしゃ", "densha", "trem"], ["じてんしゃ", "jitensha", "bicicleta"],
  ["くだもの", "kudamono", "fruta"], ["やさい", "yasai", "legumes"], ["あたま", "atama", "cabeça"]
];

const JP_DAKUTEN: readonly JP[] = [
  ["が", "ga", "Hiragana com dakuten: ga."], ["ぎ", "gi", "Hiragana com dakuten: gi."],
  ["ぐ", "gu", "Hiragana com dakuten: gu."], ["げ", "ge", "Hiragana com dakuten: ge."],
  ["ご", "go", "Hiragana com dakuten: go."], ["ざ", "za", "Hiragana com dakuten: za."],
  ["じ", "ji", "Hiragana com dakuten: ji."], ["ず", "zu", "Hiragana com dakuten: zu."],
  ["ぜ", "ze", "Hiragana com dakuten: ze."], ["ぞ", "zo", "Hiragana com dakuten: zo."],
  ["だ", "da", "Hiragana com dakuten: da."], ["ぢ", "ji", "Hiragana com dakuten: ji/dji."],
  ["づ", "zu", "Hiragana com dakuten: zu/dzu."], ["で", "de", "Hiragana com dakuten: de."],
  ["ど", "do", "Hiragana com dakuten: do."], ["ば", "ba", "Hiragana com dakuten: ba."],
  ["び", "bi", "Hiragana com dakuten: bi."], ["ぶ", "bu", "Hiragana com dakuten: bu."],
  ["べ", "be", "Hiragana com dakuten: be."], ["ぼ", "bo", "Hiragana com dakuten: bo."],
  ["ぱ", "pa", "Hiragana com handakuten: pa."], ["ぴ", "pi", "Hiragana com handakuten: pi."],
  ["ぷ", "pu", "Hiragana com handakuten: pu."], ["ぺ", "pe", "Hiragana com handakuten: pe."],
  ["ぽ", "po", "Hiragana com handakuten: po."]
];

const JP_YOON: readonly JP[] = [
  ["きゃ", "kya", "Som combinado: kya."], ["きゅ", "kyu", "Som combinado: kyu."], ["きょ", "kyo", "Som combinado: kyo."],
  ["しゃ", "sha", "Som combinado: sha."], ["しゅ", "shu", "Som combinado: shu."], ["しょ", "sho", "Som combinado: sho."],
  ["ちゃ", "cha", "Som combinado: cha."], ["ちゅ", "chu", "Som combinado: chu."], ["ちょ", "cho", "Som combinado: cho."],
  ["にゃ", "nya", "Som combinado: nya."], ["にゅ", "nyu", "Som combinado: nyu."], ["にょ", "nyo", "Som combinado: nyo."],
  ["ひゃ", "hya", "Som combinado: hya."], ["ひゅ", "hyu", "Som combinado: hyu."], ["ひょ", "hyo", "Som combinado: hyo."],
  ["みゃ", "mya", "Som combinado: mya."], ["みゅ", "myu", "Som combinado: myu."], ["みょ", "myo", "Som combinado: myo."],
  ["りゃ", "rya", "Som combinado: rya."], ["りゅ", "ryu", "Som combinado: ryu."], ["りょ", "ryo", "Som combinado: ryo."]
];

const JP_KATA_WORDS: readonly [string, string, string][] = [
  ["パン", "pan", "pão"], ["テレビ", "terebi", "televisão"], ["カメラ", "kamera", "câmera"],
  ["バス", "basu", "ônibus"], ["サッカー", "sakkaa", "futebol"], ["ノート", "nooto", "caderno"],
  ["ジュース", "juusu", "suco"], ["ケーキ", "keeki", "bolo"], ["アイス", "aisu", "sorvete"],
  ["ドア", "doa", "porta"], ["トイレ", "toire", "banheiro"], ["ホテル", "hoteru", "hotel"]
];

const JP_AISATSU: readonly [string, string, string][] = [
  ["おはようございます", "ohayou gozaimasu", "Bom dia!"],
  ["こんにちは", "konnichiwa", "Boa tarde / Olá!"],
  ["こんばんは", "konbanwa", "Boa noite (ao encontrar)!"],
  ["おやすみなさい", "oyasuminasai", "Boa noite (ao dormir)!"],
  ["ありがとうございます", "arigatou gozaimasu", "Muito obrigado!"],
  ["いただきます", "itadakimasu", "Agradecimento antes da refeição (bom apetite)!"],
  ["ごちそうさまでした", "gochisousama deshita", "Agradecimento após a refeição!"],
  ["さようなら", "sayounara", "Adeus / Até logo!"],
  ["はじめまして", "hajimemashite", "Muito prazer em conhecê-lo!"],
  ["すみません", "sumimasen", "Com licença / Desculpe!"]
];

const JP_VERBS: readonly [string, string, string][] = [
  ["食べる", "taberu", "comer"], ["飲む", "nomu", "beber"], ["行く", "iku", "ir"],
  ["来る", "kuru", "vir"], ["見る", "miru", "ver/olhar"], ["聞く", "kiku", "ouvir"],
  ["話す", "hanasu", "falar"], ["書く", "kaku", "escrever"], ["読む", "yomu", "ler"],
  ["寝る", "neru", "dormir"], ["起きる", "okiru", "acordar"], ["遊ぶ", "asobu", "brincar"]
];

const JP_COUNTERS: readonly [string, string, string[], string][] = [
  ["Como se conta 1 objeto genérico (1 coisa)?", "ひとつ (hitotsu)", ["ふたつ (futatsu)", "みっつ (mittsu)", "よっつ (yottsu)"], "1 coisa = ひとつ (hitotsu)."],
  ["Como se conta 2 objetos genéricos (2 coisas)?", "ふたつ (futatsu)", ["ひとつ (hitotsu)", "みっつ (mittsu)", "よっつ (yottsu)"], "2 coisas = ふたつ (futatsu)."],
  ["Como se conta 3 objetos genéricos (3 coisas)?", "みっつ (mittsu)", ["ひとつ (hitotsu)", "ふたつ (futatsu)", "よっつ (yottsu)"], "3 coisas = みっつ (mittsu)."],
  ["Como se conta 1 pessoa em japonês?", "ひとり (hitori)", ["ふたり (futari)", "さんにん (sannin)", "よにん (yonin)"], "1 pessoa = ひとり (hitori)."],
  ["Como se conta 2 pessoas em japonês?", "ふたり (futari)", ["ひとり (hitori)", "さんにん (sannin)", "よにん (yonin)"], "2 pessoas = ふたり (futari)."],
  ["Como se contam objetos compridos (1 caneta/garrafa)?", "いっぽん (ippon)", ["にほん (nihon)", "さんぼん (sanbon)", "ひとつ (hitotsu)"], "Contador para objetos longos e cilíndricos: 〜本 (hon/pon/bon)."]
];

const JP_ONOMATOPOEIA: readonly [string, string, string[]][] = [
  ["ドキドキ (doki-doki)", "Coração batendo forte (nervoso ou animado)", ["Com fome", "Brilhando", "Com sono"]],
  ["ワクワク (waku-waku)", "Empolgado e cheio de expectativa", ["Triste e desanimado", "Cansado", "Com raiva"]],
  ["ニコニコ (niko-niko)", "Sorridente e simpático", ["Chorando", "Bravo", "Dormindo"]],
  ["ペコペコ (peko-peko)", "Com muita fome (estômago roncando)", ["Satisfeito", "Com sede", "Forte"]],
  ["ピカピカ (pika-pika)", "Brilhando, limpo e reluzente", ["Escuro", "Sujo", "Quebrado"]],
  ["ワンワン (wan-wan)", "Latido de cachorro", ["Miado de gato", "Canto de pássaro", "Mugido de vaca"]],
  ["ニャーニャー (nyaa-nyaa)", "Miado de gato", ["Latido de cachorro", "Rugido de leão", "Canto de galo"]]
];

const JP_YOJIJUKUGO: readonly [string, string, string[], string][] = [
  ["十人十色 (じゅうにんといろ)", "Dez pessoas, dez gostos: cada um tem sua preferência.", ["Todos são iguais", "Trabalho em equipe", "Apressado"], "十人十色: diversidade e individualidade."],
  ["一石二鳥 (いっせきにちょう)", "Uma pedra, dois pássaros: resolver dois problemas de uma vez só.", ["Perder duas chances", "Cometer dois erros", "Fazer devagar"], "一石二鳥: como 'matar dois coelhos numa cajadada só'."],
  ["日進月歩 (にっしんげっぽ)", "Avanço rápido, progresso diário e constante.", ["Ficar parado no tempo", "Retroceder sempre", "Descansar muito"], "日進月歩: progresso rápido e contínuo."],
  ["一生懸命 (いっしょうけんめい)", "Dar o seu melhor com todas as forças e dedicação.", ["Fazer com preguiça", "Desistir no meio", "Sem vontade"], "一生懸命: dedicação máxima e esforço."]
];

/* ---- Português ---- */
const SILABAS: readonly [string, number][] = [
  ["bola", 2], ["sapato", 3], ["bala", 2], ["borboleta", 4], ["casa", 2], ["elefante", 4],
  ["gato", 2], ["pipoca", 3], ["macaco", 3], ["livro", 2], ["escola", 3], ["banana", 3],
  ["patinho", 3], ["flor", 1], ["sol", 1], ["computador", 4], ["professora", 4], ["amizade", 4],
  ["cadeira", 3], ["janela", 3],
];
const ORTOGRAFIA: readonly [string, string][] = [
  ["c_sa", "a"], ["b_la", "o"], ["_anela", "j"], ["ga_o", "t"],
  ["li_ro", "v"], ["me_a", "s"], ["borr_cha", "a"], ["es_ola", "c"],
  ["ca_orro", "ch"], ["_irafa", "g"], ["_ebra", "z"], ["pe_xe", "i"],
  ["quei_o", "j"], ["mo_hila", "c"], ["fogu_te", "e"], ["palha_o", "ç"],
  ["_ola", "b"], ["_amelo", "c"], ["pei_e", "x"], ["_igre", "t"],
];
const PLURAIS: readonly [string, string][] = [
  ["pão", "pães"], ["mão", "mãos"], ["cidadão", "cidadãos"], ["animal", "animais"],
  ["funil", "funis"], ["papel", "papéis"], ["lápis", "lápis"], ["ônibus", "ônibus"],
  ["flor", "flores"], ["mar", "mares"], ["mel", "méis"], ["farol", "faróis"],
  ["cão", "cães"], ["alemão", "alemães"], ["irmão", "irmãos"], ["qualquer", "quaisquer"],
  ["jornal", "jornais"], ["hotel", "hotéis"], ["natural", "naturais"], ["azul", "azuis"],
];
const SINONIMOS: readonly [string, string][] = [
  ["bonito", "belo"], ["rápido", "veloz"], ["feliz", "alegre"], ["esperto", "astuto"],
  ["casa", "moradia"], ["começar", "iniciar"], ["falar", "dizer"], ["brincar", "divertir-se"],
  ["medo", "temor"], ["antigo", "velho"], ["calmo", "tranquilo"], ["grande", "enorme"],
  ["difícil", "complicado"], ["fácil", "simples"], ["bravo", "zangado"], ["lindo", "formoso"],
  ["pequeno", "diminuto"], ["gentil", "educado"], ["curioso", "interessado"], ["forte", "robusto"],
];
const ANTONIMOS: readonly [string, string][] = [
  ["alto", "baixo"], ["cheio", "vazio"], ["quente", "frio"], ["claro", "escuro"],
  ["forte", "fraco"], ["rico", "pobre"], ["sempre", "nunca"], ["dentro", "fora"],
  ["subir", "descer"], ["alegre", "triste"], ["aberto", "fechado"], ["molhado", "seco"],
  ["gordo", "magro"], ["velho", "novo"], ["barato", "caro"], ["limpo", "sujo"],
  ["fácil", "difícil"], ["cedo", "tarde"], ["bom", "mau"], ["largo", "estreito"],
];
const ACENTUACAO: readonly [string, string[]][] = [
  ["café", ["cafe", "cafê", "cáfe"]], ["sofá", ["sofa", "sôfa", "sofâ"]],
  ["vírus", ["virus", "virús", "vírús"]], ["ônibus", ["onibus", "ónibus", "oníbus"]],
  ["jabuti", ["jabutí", "jábuti", "jabutî"]], ["menina", ["menína", "mênina", "meninâ"]],
  ["árvore", ["arvore", "àrvore", "arvóre"]], ["prato", ["prâtô", "prató", "pràto"]],
  ["médico", ["medico", "médiko", "médicô"]], ["útil", ["util", "utíl", "utíll"]],
  ["número", ["numero", "númeró", "numéro"]], ["água", ["agua", "águá", "áqua"]],
  ["fácil", ["facil", "fácíl", "fasil"]], ["difícil", ["dificil", "difícíl", "dificyl"]],
  ["último", ["ultimo", "últímo", "ultímo"]], ["próximo", ["proximo", "próxímo", "próksimo"]],
  ["cômodo", ["comodo", "cômódo", "cómodo"]], ["histórico", ["historico", "históríco", "hystórico"]],
  ["música", ["musica", "músíca", "muzica"]], ["régua", ["regua", "réguá", "régwa"]],
];
const CLASSES: readonly [string, string][] = [
  ["correr", "verbo"], ["mesa", "substantivo"], ["bonito", "adjetivo"], ["pular", "verbo"],
  ["cachorro", "substantivo"], ["alto", "adjetivo"], ["cantar", "verbo"], ["escola", "substantivo"],
  ["pequeno", "adjetivo"], ["estudar", "verbo"], ["felicidade", "substantivo"], ["forte", "adjetivo"],
  ["livro", "substantivo"], ["dormir", "verbo"], ["triste", "adjetivo"], ["nadar", "verbo"],
  ["cadeira", "substantivo"], ["veloz", "adjetivo"], ["comer", "verbo"], ["professor", "substantivo"],
];
const ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const PT_FIGURAS: readonly [string, string, string[]][] = [
  ["'Seus olhos são dois faróis iluminando o caminho.'", "metáfora", ["hipérbole", "personificação", "onomatopeia"]],
  ["'Já te avisei um milhão de vezes!'", "hipérbole", ["metáfora", "ironia", "eufemismo"]],
  ["'O vento sussurrava segredos entre as árvores.'", "personificação", ["metáfora", "pleonasmo", "hipérbole"]],
  ["'Ele entregou a alma a Deus.' (para suavizar 'ele morreu')", "eufemismo", ["ironia", "hipérbole", "metonímia"]],
  ["'Li Machado de Assis no fim de semana.' (o autor pela obra)", "metonímia", ["metáfora", "personificação", "pleonasmo"]]
];

const PT_CRASE_CONCORDANCIA: readonly [string, string, string[]][] = [
  ["Ontem fui ___ praia tomar um banho de mar.", "à", ["a", "há", "às"]],
  ["Entregou o presente ___ ela com carinho.", "a", ["à", "há", "na"]],
  ["___ muitos alunos na biblioteca estudando.", "Havia", ["Haviam", "Houveram", "Tinham"]],
  ["Eles ___ muito bem na prova de ontem.", "foram", ["foi", "iam", "eram"]],
  ["___ dois anos que não o vejo.", "Faz", ["Fazem", "Faziam", "Fizeram"]]
];

/* ---- Inglês ---- */
type ENPair = readonly [en: string, pt: string];
const EN_COLORS: readonly ENPair[] = [
  ["red","vermelho"],["blue","azul"],["green","verde"],["yellow","amarelo"],["black","preto"],
  ["white","branco"],["pink","rosa"],["orange","laranja"],["purple","roxo"],["brown","marrom"],
  ["gold","ouro"],["silver","prata"],["gray","cinza"],["navy","azul marinho"],["teal","azul petróleo"],
  ["turquoise","turquesa"],["maroon","vinho"],["magenta","magenta"],["violet","violeta"],["lavender","lavanda"],
  ["indigo","índigo"],["beige","bege"],["cream","creme"],["charcoal","carvão"],["slate","ardósia"],
  ["ivory","marfim"],["peach","pêssego"],["coral","coral"],["khaki","cáqui"],["mint","menta"]
];
const EN_NUMBERS: readonly ENPair[] = [
  ["one","um"],["two","dois"],["three","três"],["four","quatro"],["five","cinco"],
  ["six","seis"],["seven","sete"],["eight","oito"],["nine","nove"],["ten","dez"],
  ["eleven","onze"],["twelve","doze"],["thirteen","treze"],["fourteen","quatorze"],["fifteen","quinze"],
  ["twenty","vinte"],["thirty","trinta"],["forty","quarenta"],["fifty","cinquenta"],["hundred","cem"],["thousand","mil"]
];
const EN_ANIMALS: readonly ENPair[] = [
  ["dog","cachorro"],["cat","gato"],["bird","pássaro"],["fish","peixe"],["horse","cavalo"],
  ["cow","vaca"],["pig","porco"],["rabbit","coelho"],["hamster","hamster"],["parrot","papagaio"],
  ["lion","leão"],["tiger","tigre"],["elephant","elefante"],["giraffe","girafa"],["zebra","zebra"],
  ["shark","tubarão"],["whale","baleia"],["dolphin","golfinho"],["eagle","águia"],["bear","urso"]
];
const EN_FAMILY: readonly ENPair[] = [
  ["mother","mãe"],["father","pai"],["brother","irmão"],["sister","irmã"],["grandmother","avó"],
  ["grandfather","avô"],["uncle","tio"],["aunt","tia"],["son","filho"],["daughter","filha"],
  ["cousin","primo"],["baby","bebê"]
];
const EN_SCHOOL: readonly ENPair[] = [
  ["book","livro"],["pen","caneta"],["pencil","lápis"],["teacher","professor"],["student","aluno"],
  ["desk","carteira"],["chair","cadeira"],["board","quadro"],["bag","mochila"],["eraser","borracha"],
  ["notebook","caderno"],["ruler","régua"],["scissors","tesoura"],["school","escola"],["library","biblioteca"]
];
const EN_FOOD: readonly ENPair[] = [
  ["apple","maçã"],["banana","banana"],["orange","laranja"],["strawberry","morango"],["grape","uva"],
  ["water","água"],["juice","suco"],["bread","pão"],["rice","arroz"],["cheese","queijo"],
  ["milk","leite"],["pizza","pizza"],["cake","bolo"],["egg","ovo"],["chicken","frango"]
];
const EN_VERBS: readonly ENPair[] = [
  ["run","correr"],["eat","comer"],["sleep","dormir"],["drink","beber"],["read","ler"],
  ["write","escrever"],["play","brincar"],["jump","pular"],["swim","nadar"],["walk","andar"],
  ["listen","ouvir"],["look","olhar"],["see","ver"],["open","abrir"],["close","fechar"],
  ["study","estudar"],["speak","falar"],["help","ajudar"],["work","trabalhar"],["learn","aprender"]
];
const EN_DAYS: readonly ENPair[] = [
  ["Monday","segunda"],["Tuesday","terça"],["Wednesday","quarta"],["Thursday","quinta"],["Friday","sexta"],
  ["Saturday","sábado"],["Sunday","domingo"],["today","hoje"],["tomorrow","amanhã"],["yesterday","ontem"]
];
const EN_PREP: readonly [string, string, string[]][] = [
  ["The cat is ___ the box.", "in", ["on", "under", "over"]],
  ["The book is ___ the table.", "on", ["in", "at", "of"]],
  ["The ball is ___ the chair.", "under", ["on", "between", "up"]],
  ["I go ___ school every day.", "to", ["for", "at", "in"]],
  ["She is ___ home.", "at", ["to", "on", "under"]],
  ["The picture is ___ the wall.", "on", ["in", "at", "between"]],
  ["The store is ___ the bank and the school.", "between", ["under", "in front of", "behind"]],
  ["Stand ___ the mirror and look at yourself.", "in front of", ["behind", "under", "next to"]],
];
const EN_PAST: readonly [string, string][] = [
  ["go", "went"], ["eat", "ate"], ["run", "ran"], ["see", "saw"], ["take", "took"],
  ["make", "made"], ["buy", "bought"], ["sleep", "slept"], ["drink", "drank"], ["give", "gave"],
  ["write", "wrote"], ["read", "read"], ["do", "did"], ["have", "had"], ["think", "thought"],
  ["know", "knew"], ["find", "found"], ["speak", "spoke"], ["sing", "sang"], ["fly", "flew"]
];

const EN_PHRASAL_VERBS: readonly [string, string, string[]][] = [
  ["Never ___ on your dreams! (Nunca desista)", "give up", ["give in", "look up", "take off"]],
  ["Can you please ___ my dog while I travel? (cuidar de)", "look after", ["look for", "look at", "look into"]],
  ["We ___ milk, so I need to go to the supermarket. (ficamos sem)", "ran out of", ["ran into", "took over", "broke up"]],
  ["Don't forget to ___ the lights before leaving. (apagar/desligar)", "turn off", ["turn in", "turn up", "turn over"]],
  ["The concert was ___ due to heavy rain. (cancelado)", "called off", ["put up", "taken away", "given away"]]
];

const EN_IDIOMS: readonly [string, string, string[]][] = [
  ["That math test was a ___! (muito fácil)", "piece of cake", ["cup of tea", "break a leg", "blue moon"]],
  ["Good luck with your presentation! ___! (boa sorte / arrase)", "Break a leg", ["Piece of cake", "Cold feet", "Bite the bullet"]],
  ["I'm feeling a bit ___ today, so I will rest. (indisposto/gripado)", "under the weather", ["on the cloud", "over the moon", "out of shape"]],
  ["She visits her grandparents once in a ___. (raramente)", "blue moon", ["red sun", "cold winter", "dark night"]]
];

/* ---------------- geradores adaptativos de texto ---------------- */

function jpReadGen(pairs: readonly JP[]): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [g, rd, tip] = pickOf(r, pairs);
    const wrong = pairs.filter((p) => p[1] !== rd).map((p) => p[1]);
    if (r() < 0.5) {
      return {
        prompt: `Como se lê este caractere?`,
        visual: glyph(g, 2.6),
        answerText: rd,
        wrong,
        steps: [{ text: `${tip} Lê-se "${rd}".` }],
        speakAnswer: g,
        speakAnswerLang: "ja-JP",
        tier
      };
    }
    return {
      prompt: `Qual caractere lê-se <b>"${rd}"</b>?`,
      visual: "",
      answerText: g,
      wrong: pairs.filter((p) => p[0] !== g && p[1] !== rd).map((p) => p[0]), // exclui leituras ambíguas (じ/ぢ, ず/づ)
      steps: [{ text: `${tip} O caractere correto é ${g}.` }],
      speakAnswer: g,
      speakAnswerLang: "ja-JP",
      tier
    };
  };
}

function jpHiraWordsGen(words: readonly [string, string, string][]): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [jp, romaji, pt] = pickOf(r, words);
    if (r() < 0.5) {
      const wrong = words.filter(w => w[1] !== romaji).map(w => `${w[1]} (${w[2]})`);
      return {
        prompt: `Como se lê a palavra em Hiragana:`,
        visual: glyph(jp, 2.4),
        answerText: `${romaji} (${pt})`,
        wrong,
        steps: [{ text: `「${jp}」 lê-se "${romaji}" e significa "${pt}".` }],
        speakAnswer: jp,
        speakAnswerLang: "ja-JP",
        tier
      };
    } else {
      const wrong = words.filter(w => w[0] !== jp).map(w => w[0]);
      return {
        prompt: `Qual palavra em Hiragana significa: <br><b>"${pt}"</b>?`,
        visual: "",
        answerText: jp,
        wrong,
        steps: [{ text: `"${pt}" em Hiragana é 「${jp}」 (${romaji}).` }],
        speakAnswer: jp,
        speakAnswerLang: "ja-JP",
        tier
      };
    }
  };
}

function jpKataWordsGen(): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [jp, romaji, pt] = pickOf(r, JP_KATA_WORDS);
    if (r() < 0.5) {
      const wrong = JP_KATA_WORDS.filter(w => w[1] !== romaji).map(w => `${w[1]} (${w[2]})`);
      return {
        prompt: `Como se lê a palavra em Katakana:`,
        visual: glyph(jp, 2.4),
        answerText: `${romaji} (${pt})`,
        wrong,
        steps: [{ text: `「${jp}」 lê-se "${romaji}" e significa "${pt}".` }],
        speakAnswer: jp,
        speakAnswerLang: "ja-JP",
        tier
      };
    } else {
      const wrong = JP_KATA_WORDS.filter(w => w[0] !== jp).map(w => w[0]);
      return {
        prompt: `Qual palavra em Katakana significa: <br><b>"${pt}"</b>?`,
        visual: "",
        answerText: jp,
        wrong,
        steps: [{ text: `"${pt}" em Katakana escreve-se 「${jp}」 (${romaji}).` }],
        speakAnswer: jp,
        speakAnswerLang: "ja-JP",
        tier
      };
    }
  };
}

function jpAisatsuGen(): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [jp, romaji, pt] = pickOf(r, JP_AISATSU);
    if (r() < 0.5) {
      const wrong = JP_AISATSU.filter(w => w[2] !== pt).map(w => w[2]);
      return {
        prompt: `O que significa a expressão / cumprimento:<br><b>「${jp}」</b>?`,
        visual: glyph(jp, 1.8),
        answerText: pt,
        wrong,
        steps: [{ text: `「${jp}」 (${romaji}) significa: "${pt}".` }],
        speakAnswer: jp,
        speakAnswerLang: "ja-JP",
        tier
      };
    } else {
      const wrong = JP_AISATSU.filter(w => w[0] !== jp).map(w => w[0]);
      return {
        prompt: `Como se diz em japonês: <br><b>"${pt}"</b>?`,
        visual: "",
        answerText: jp,
        wrong,
        steps: [{ text: `Diz-se 「${jp}」 (${romaji}).` }],
        speakAnswer: jp,
        speakAnswerLang: "ja-JP",
        tier
      };
    }
  };
}

function jpVerbsGen(): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [jp, romaji, pt] = pickOf(r, JP_VERBS);
    if (r() < 0.5) {
      const wrong = JP_VERBS.filter(w => w[2] !== pt).map(w => w[2]);
      return {
        prompt: `O que significa o verbo: <br><b>「${jp}」</b>?`,
        visual: glyph(jp, 2.4),
        answerText: pt,
        wrong,
        steps: [{ text: `「${jp}」 (${romaji}) = verbo "${pt}".` }],
        speakAnswer: jp,
        speakAnswerLang: "ja-JP",
        tier
      };
    } else {
      const wrong = JP_VERBS.filter(w => w[0] !== jp).map(w => w[0]);
      return {
        prompt: `Qual é o verbo em japonês para: <br><b>"${pt}"</b>?`,
        visual: "",
        answerText: jp,
        wrong,
        steps: [{ text: `O verbo para "${pt}" é 「${jp}」 (${romaji}).` }],
        speakAnswer: jp,
        speakAnswerLang: "ja-JP",
        tier
      };
    }
  };
}

function jpAntonymsGen(): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [left, right, tip] = pickOf(r, JP_ANTONYMS);
    const wrong = JP_ANTONYMS.filter((x) => x[1] !== right).map((x) => x[1]);
    return {
      prompt: `Qual é o oposto (antônimo) de: <br><b>${left}</b>?`,
      visual: "",
      answerText: right,
      wrong,
      steps: [{ text: `Par de opostos em japonês: ${tip}.` }],
      speakAnswer: right.split(" ")[0],
      speakAnswerLang: "ja-JP",
      tier
    };
  };
}

function jpParticlesGen(): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [sent, ans, wrong] = pickOf(r, JP_PARTICLES);
    return {
      prompt: `Complete a frase com a partícula correta: <br><b>${sent.replace("___", "_____")}</b>`,
      visual: "",
      answerText: ans,
      wrong,
      steps: [{ text: `A frase correta é: ${sent.replace("___", ans)}.` }],
      speakAnswer: ans,
      speakAnswerLang: "ja-JP",
      tier
    };
  };
}

function jpCountersGen(): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [q, ans, wrong, tip] = pickOf(r, JP_COUNTERS);
    return {
      prompt: `${q}`,
      visual: "",
      answerText: ans,
      wrong,
      steps: [{ text: tip }],
      speakAnswer: ans.split(" ")[0],
      speakAnswerLang: "ja-JP",
      tier
    };
  };
}

function jpOnomatopoeiaGen(): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [onom, pt, wrong] = pickOf(r, JP_ONOMATOPOEIA);
    return {
      prompt: `O que expressa a onomatopeia japonesa: <br><b>「${onom}」</b>?`,
      visual: glyph(onom.split(" ")[0], 2.2),
      answerText: pt,
      wrong,
      steps: [{ text: `「${onom}」 representa: "${pt}".` }],
      speakAnswer: onom.split(" ")[0],
      speakAnswerLang: "ja-JP",
      tier
    };
  };
}

function jpYojijukugoGen(): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [yoji, meaning, wrong, tip] = pickOf(r, JP_YOJIJUKUGO);
    if (r() < 0.5) {
      return {
        prompt: `Qual é o significado da expressão de 4 caracteres (四字熟語): <br><b>「${yoji}」</b>?`,
        visual: glyph(yoji.split(" ")[0], 2.0),
        answerText: meaning,
        wrong,
        steps: [{ text: `${tip} Significa: "${meaning}".` }],
        speakAnswer: yoji.split(" ")[0],
        speakAnswerLang: "ja-JP",
        tier
      };
    } else {
      const wrongYoji = JP_YOJIJUKUGO.filter(y => y[0] !== yoji).map(y => y[0].split(" ")[0]);
      return {
        prompt: `Qual expressão de 4 caracteres (四字熟語) significa: <br><b>"${meaning}"</b>?`,
        visual: "",
        answerText: yoji.split(" ")[0],
        wrong: wrongYoji,
        steps: [{ text: `A expressão correta é 「${yoji}」.` }],
        speakAnswer: yoji.split(" ")[0],
        speakAnswerLang: "ja-JP",
        tier
      };
    }
  };
}

function kotowazaGen(pairs: readonly JP[]): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const k = pickOf(r, pairs);
    if (tier >= 3 || r() < 0.5) {
      const wrong = pairs.filter((x) => x !== k).map((x) => x[0]);
      return {
        prompt: `👑 Sabedoria Japonesa (ことわざ):<br>Qual provérbio representa a ideia: <br><b>"${k[1]}"</b>?`,
        visual: "",
        answerText: k[0],
        wrong,
        steps: [{ text: `Provérbio correto: 「${k[0]}」 → ${k[1]} (${k[2]}).` }],
        speakAnswer: k[0],
        speakAnswerLang: "ja-JP",
        tier: 3
      };
    }
    const wrong = pairs.filter((x) => x !== k).map((x) => x[1]);
    return {
      prompt: `O que significa o provérbio japonês: <br><b>「${k[0]}」</b>?`,
      visual: glyph(k[0], 2.2),
      answerText: k[1],
      wrong,
      steps: [{ text: `「${k[0]}」 significa: ${k[1]} (${k[2]}).` }],
      speakAnswer: k[0],
      speakAnswerLang: "ja-JP",
      tier: 1
    };
  };
}

function ptNextLetterGen(pool: string): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    if (tier >= 2) {
      const cur = pickOf(r, pool.split("").slice(1));
      const i = ALFABETO.indexOf(cur);
      const prev = ALFABETO[i - 1];
      const wrong = ALFABETO.split("").filter((l) => l !== prev && l !== cur).slice(0, 8);
      return { prompt: `🔥 Qual letra vem IMEDIATAMENTE ANTES do <b>${cur}</b>?`, visual: glyph(cur), answerText: prev, wrong, steps: [{ text: `A letra anterior a ${cur} no alfabeto é ${prev}.` }], tier: 2 };
    }
    const cur = pickOf(r, pool.split(""));
    const i = ALFABETO.indexOf(cur);
    const next = ALFABETO[i + 1];
    const wrong = ALFABETO.split("").filter((l) => l !== next && l !== cur).slice(0, 8);
    return { prompt: `Qual letra vem depois do ${cur}?`, visual: glyph(cur), answerText: next, wrong, steps: [{ text: `Recite o alfabeto a partir do ${cur}: ${ALFABETO.slice(i, i + 3).split("").join(", ")}… A próxima é ${next}.` }], tier: 1 };
  };
}

function ptSilabaGen(pairs: readonly [string, number][]): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [w, n] = pickOf(r, pairs);
    if (tier >= 2) {
      const tipos: Record<number, string> = { 1: "monossílaba", 2: "dissílaba", 3: "trissílaba", 4: "polissílaba" };
      const ans = tipos[n] ?? "polissílaba";
      const wrong = Object.values(tipos).filter((t) => t !== ans);
      return {
        prompt: `🔥 A palavra <b>"${w}"</b> tem ${n} sílaba${n > 1 ? "s" : ""}. Como ela é classificada?`,
        visual: glyph(w.toUpperCase(), 2.2),
        answerText: ans,
        wrong,
        steps: [{ text: `1 sílaba = monossílaba, 2 = dissílaba, 3 = trissílaba, 4 ou mais = polissílaba. "${w}" é ${ans}.` }],
        tier: 2
      };
    }
    const opts = [2, 3, 4].filter((x) => x !== n);
    return { prompt: `Quantas sílabas tem "${w}"?`, visual: glyph(w.toUpperCase(), 2.4), answerText: String(n), wrong: opts.map(String), steps: [{ text: `Fale devagar batendo palma em cada sílaba de "${w}": são ${n}.` }], tier: 1 };
  };
}

function ptOrtoGen(pairs: readonly [string, string][]): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    if (tier >= 3) {
      const [item, ans, wrong] = pickOf(r, PT_CRASE_CONCORDANCIA);
      return {
        prompt: `👑 Gramática & Ortografia Avançada: <br><b>${item.replace("___", "_____")}</b>`,
        answerText: ans,
        wrong,
        steps: [{ text: `A forma correta é "${ans}".` }],
        tier: 3
      };
    }
    const [masked, letter] = pickOf(r, pairs);
    const full = masked.replace("_", letter);
    const wrong = ["a", "e", "i", "o", "u", "s", "z", "ç", "j", "g"].filter((l) => l !== letter).slice(0, 8);
    return { prompt: `Complete a palavra: ${glyph(masked.replace("_", "__"), 2.6)}`, answerText: letter, wrong, steps: [{ text: `A palavra completa é "${full}". A letra que falta é "${letter}".` }], tier: 1 };
  };
}

function ptPluralGen(pairs: readonly [string, string][]): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [s, p] = pickOf(r, pairs);
    const wrong = pairs.filter((x) => x[1] !== p && x[1] !== x[0]).map((x) => x[1]).slice(0, 8);
    return { prompt: `Qual é o plural de "${s}"?`, answerText: p, wrong, steps: [{ text: `"${s}" vira "${p}" no plural.` }], tier };
  };
}

function ptSinAntGen(pairs: readonly [string, string][], kind: "sin" | "ant"): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [a, b] = pickOf(r, pairs);
    const label = kind === "sin" ? "um sinônimo de" : "o contrário de";
    const wrong = pairs.filter((x) => x[1] !== b).map((x) => x[1]).slice(0, 8);
    return { prompt: `Escolha ${label} "${a}"`, answerText: b, wrong, steps: [{ text: `"${a}" ↔ "${b}".` }], tier };
  };
}

function ptAcentoGen(pairs: readonly [string, string[]][]): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    if (tier >= 2 && r() < 0.5) {
      const ex = [
        ["café", "oxítona"], ["sofá", "oxítona"], ["árvore", "proparoxítona"], ["médico", "proparoxítona"],
        ["vírus", "paroxítona"], ["fácil", "paroxítona"], ["mesa", "paroxítona"], ["último", "proparoxítona"]
      ] as const;
      const [pal, ton] = pickOf(r, ex);
      const wrong = ["oxítona", "paroxítona", "proparoxítona"].filter((x) => x !== ton);
      return {
        prompt: `🔥 A palavra <b>"${pal}"</b> é:`,
        visual: glyph(pal.toUpperCase(), 2.2),
        answerText: ton,
        wrong,
        steps: [{ text: `Última sílaba forte = oxítona; penúltima = paroxítona; antepenúltima = proparoxítona. "${pal}" é ${ton}.` }],
        tier: 2
      };
    }
    const [ok, bad] = pickOf(r, pairs);
    const wrong = [...bad];
    return { prompt: `Qual está escrita corretamente?`, answerText: ok, wrong, steps: [{ text: `A grafia certa é "${ok}".` }], tier: 1 };
  };
}

function ptClasseGen(pairs: readonly [string, string][]): (r: Rnd, tier?: number) => GenCore {
  const classes = ["substantivo", "verbo", "adjetivo"];
  return (r, tier = 1) => {
    if (tier >= 3 && r() < 0.6) {
      const [frase, ans, wrong] = pickOf(r, PT_FIGURAS);
      return {
        prompt: `👑 Figuras de Linguagem: Qual figura aparece em:<br><b>${frase}</b>?`,
        answerText: ans,
        wrong,
        steps: [{ text: `A frase expressa ${ans}.` }],
        tier: 3
      };
    }
    const [w, cls] = pickOf(r, pairs);
    const wrong = classes.filter((c) => c !== cls);
    return { prompt: `Qual é a classe gramatical da palavra "${w}"?`, answerText: cls, wrong, steps: [{ text: `"${w}" é ${cls === "verbo" ? "uma ação" : cls === "substantivo" ? "uma coisa/ser" : "uma característica"}: ${cls}.` }], tier: 1 };
  };
}

const THEMED_CONTEXTS: Record<string, {
  t2: { prompt: string; ans: string; steps: string }[];
  t3: { prompt: string; ans: string; steps: string }[];
}> = {
  cores: {
    t2: [
      { prompt: "The sky is ___ on a sunny day.", ans: "blue", steps: "O céu ensolarado é azul (blue)." },
      { prompt: "Apples and ripe strawberries are usually ___.", ans: "red", steps: "Maçãs e morangos são vermelhos (red)." },
      { prompt: "Grass in the park and tree leaves are ___.", ans: "green", steps: "A grama e as folhas são verdes (green)." },
      { prompt: "Bananas and lemons are bright ___.", ans: "yellow", steps: "Bananas e limões são amarelos (yellow)." },
      { prompt: "Snow in winter is pure ___.", ans: "white", steps: "A neve é branca (white)." },
      { prompt: "Carrots and pumpkins are ___.", ans: "orange", steps: "Cenouras e abóboras são laranjas (orange)." },
      { prompt: "Chocolate and tree trunks are ___.", ans: "brown", steps: "Chocolate e troncos de árvore são marrons (brown)." },
      { prompt: "The night sky without stars is dark ___.", ans: "black", steps: "A noite escura é preta (black)." },
      { prompt: "Flamingos and sweet cotton candy are ___.", ans: "pink", steps: "Flamingos e algodão doce são rosas (pink)." },
      { prompt: "Grapes and lavender flowers can be ___.", ans: "purple", steps: "Uvas e lavanda são roxas (purple)." },
      { prompt: "Elephants and storm clouds are ___.", ans: "gray", steps: "Elefantes e nuvens de chuva são cinzas (gray)." },
      { prompt: "An Olympic champion wins a ___ medal.", ans: "gold", steps: "O campeão olímpico ganha medalha de ouro (gold)." },
      { prompt: "Second place in a race wins a ___ medal.", ans: "silver", steps: "O segundo lugar ganha medalha de prata (silver)." }
    ],
    t3: [
      { prompt: "👑 Color Riddle: Mixing <b>yellow</b> and <b>blue</b> creates ___.", ans: "green", steps: "Amarelo (yellow) + Azul (blue) = Verde (green)." },
      { prompt: "👑 Color Riddle: Mixing <b>red</b> and <b>yellow</b> creates ___.", ans: "orange", steps: "Vermelho (red) + Amarelo (yellow) = Laranja (orange)." },
      { prompt: "👑 Color Riddle: Mixing <b>red</b> and <b>white</b> creates ___.", ans: "pink", steps: "Vermelho (red) + Branco (white) = Rosa (pink)." },
      { prompt: "👑 Color Riddle: Mixing <b>red</b> and <b>blue</b> creates ___.", ans: "purple", steps: "Vermelho (red) + Azul (blue) = Roxo (purple)." },
      { prompt: "👑 Color Riddle: 'I am the color of coffee and chocolate. What color am I?'", ans: "brown", steps: "Chocolate e café são marrons (brown)." },
      { prompt: "👑 Complete: 'She has beautiful ___ eyes that shine like the ocean.'", ans: "blue", steps: "Olhos cor de oceano são azuis (blue)." },
      { prompt: "👑 Complete: 'In the rainbow, between red and yellow, we can see ___.'", ans: "orange", steps: "Entre vermelho e amarelo no arco-íris fica o laranja (orange)." },
      { prompt: "👑 Complete: 'The bride wore a gorgeous ___ wedding dress.'", ans: "white", steps: "Vestido tradicional de noiva é branco (white)." }
    ]
  },
  números: {
    t2: [
      { prompt: "How many days are in one week? There are ___ days.", ans: "seven", steps: "Uma semana tem 7 (seven) dias." },
      { prompt: "A dog has ___ legs.", ans: "four", steps: "Um cachorro tem 4 (four) patas." },
      { prompt: "You have ___ fingers on one hand.", ans: "five", steps: "Temos 5 (five) dedos em uma mão." },
      { prompt: "One dozen of eggs means ___ eggs.", ans: "twelve", steps: "Uma dúzia são 12 (twelve) ovos." },
      { prompt: "Ten plus five is ___ (10 + 5).", ans: "fifteen", steps: "10 + 5 = 15 (fifteen)." },
      { prompt: "Two times four is ___ (2 × 4).", ans: "eight", steps: "2 × 4 = 8 (eight)." },
      { prompt: "Nine minus six is ___ (9 − 6).", ans: "three", steps: "9 − 6 = 3 (three)." }
    ],
    t3: [
      { prompt: "👑 Math in English: 'What is twenty minus eight (20 − 8)?'", ans: "twelve", steps: "20 − 8 = 12 (twelve)." },
      { prompt: "👑 Math in English: 'What is three times five (3 × 5)?'", ans: "fifteen", steps: "3 × 5 = 15 (fifteen)." },
      { prompt: "👑 Math in English: 'What is ten plus four (10 + 4)?'", ans: "fourteen", steps: "10 + 4 = 14 (fourteen)." },
      { prompt: "👑 Number Riddle: 'Half of twenty (20 ÷ 2) is ___.'", ans: "ten", steps: "Metade de vinte é 10 (ten)." },
      { prompt: "👑 Number Riddle: 'How many months are in a year? There are ___ months.'", ans: "twelve", steps: "Um ano tem 12 (twelve) meses." }
    ]
  },
  animais: {
    t2: [
      { prompt: "A friendly animal that barks: 'Woof!' is a ___.", ans: "dog", steps: "O animal que late (barks) é o cachorro (dog)." },
      { prompt: "A small pet that meows and drinks milk is a ___.", ans: "cat", steps: "O animal que mia (meows) é o gato (cat)." },
      { prompt: "An animal that has fins and swims in the water is a ___.", ans: "fish", steps: "Quem nada com nadadeiras na água é o peixe (fish)." },
      { prompt: "A colorful animal that can fly and sing in the trees is a ___.", ans: "bird", steps: "Quem voa e canta nas árvores é o pássaro (bird)." },
      { prompt: "A strong farm animal you can ride is a ___.", ans: "horse", steps: "Animal de montaria é o cavalo (horse)." },
      { prompt: "An animal on the farm that gives us milk is a ___.", ans: "cow", steps: "Quem dá leite na fazenda é a vaca (cow)." },
      { prompt: "A tall animal with a very long neck to eat tree leaves is a ___.", ans: "giraffe", steps: "Animal com pescoço bem longo é a girafa (giraffe)." },
      { prompt: "An animal that looks like a horse with black and white stripes is a ___.", ans: "zebra", steps: "Animal com listras pretas e brancas é a zebra." },
      { prompt: "The powerful king of the jungle is the ___.", ans: "lion", steps: "O rei da selva é o leão (lion)." }
    ],
    t3: [
      { prompt: "👑 Animal Riddle: 'I am the largest animal living in the ocean. Who am I?'", ans: "whale", steps: "O maior mamífero dos oceanos é a baleia (whale)." },
      { prompt: "👑 Animal Riddle: 'I am a fierce predator in the ocean with sharp teeth. Who am I?'", ans: "shark", steps: "O predador com dentes afiados no mar é o tubarão (shark)." },
      { prompt: "👑 Animal Riddle: 'I am the largest land animal and have a long trunk. Who am I?'", ans: "elephant", steps: "O maior animal terrestre com tromba é o elefante (elephant)." },
      { prompt: "👑 Animal Riddle: 'I am a bird with fantastic vision that hunts from high in the sky.'", ans: "eagle", steps: "A ave caçadora de visão aguçada é a águia (eagle)." }
    ]
  },
  família: {
    t2: [
      { prompt: "My mother's mother is my ___.", ans: "grandmother", steps: "A mãe da minha mãe é minha avó (grandmother)." },
      { prompt: "My father's father is my ___.", ans: "grandfather", steps: "O pai do meu pai é meu avô (grandfather)." },
      { prompt: "My father's brother is my ___.", ans: "uncle", steps: "O irmão do meu pai é meu tio (uncle)." },
      { prompt: "My mother's sister is my ___.", ans: "aunt", steps: "A irmã da minha mãe é minha tia (aunt)." },
      { prompt: "My aunt's child is my ___.", ans: "cousin", steps: "O filho da minha tia é meu primo (cousin)." },
      { prompt: "A very young newborn child is a ___.", ans: "baby", steps: "Um recém-nascido é um bebê (baby)." }
    ],
    t3: [
      { prompt: "👑 Family Tree: 'If John is Mary's father, Mary is John's ___.'", ans: "daughter", steps: "Se John é pai de Mary, Mary é filha (daughter) de John." },
      { prompt: "👑 Family Tree: 'If Peter is Anna's mother's brother, Peter is Anna's ___.'", ans: "uncle", steps: "O irmão da mãe de Anna é o tio (uncle) dela." },
      { prompt: "👑 Family Tree: 'My brother is my parents' ___.'", ans: "son", steps: "Meu irmão é o filho (son) dos meus pais." }
    ]
  },
  escola: {
    t2: [
      { prompt: "I use a ___ to write notes in my notebook.", ans: "pencil", steps: "Usamos lápis (pencil) ou caneta para escrever." },
      { prompt: "I read an interesting story in my ___.", ans: "book", steps: "Lemos histórias em um livro (book)." },
      { prompt: "I put my notebooks and pencil case inside my school ___.", ans: "bag", steps: "Guardamos o material na mochila (bag)." },
      { prompt: "The person who teaches students in the classroom is the ___.", ans: "teacher", steps: "Quem ensina na sala é o professor (teacher)." },
      { prompt: "Students sit on a ___ in front of their desk.", ans: "chair", steps: "Os alunos sentam na cadeira (chair)." }
    ],
    t3: [
      { prompt: "👑 School Riddle: 'A quiet room with shelves full of books for studying: ___.'", ans: "library", steps: "A sala cheia de livros de estudo é a biblioteca (library)." },
      { prompt: "👑 School Riddle: 'I am a straight tool used for measuring centimeters: ___.'", ans: "ruler", steps: "A ferramenta de medir centímetros é a régua (ruler)." },
      { prompt: "👑 School Riddle: 'A tool with two blades used to cut paper: ___.'", ans: "scissors", steps: "A ferramenta de cortar papel é a tesoura (scissors)." }
    ]
  },
  comida: {
    t2: [
      { prompt: "A sweet yellow fruit that monkeys love is a ___.", ans: "banana", steps: "A fruta amarela doce é a banana." },
      { prompt: "A crunchy round fruit that is red or green is an ___.", ans: "apple", steps: "A fruta redonda crocante é a maçã (apple)." },
      { prompt: "A healthy white drink that comes from cows is ___.", ans: "milk", steps: "A bebida branca saudável da vaca é o leite (milk)." },
      { prompt: "A popular Italian food with melted cheese and tomato sauce is ___.", ans: "pizza", steps: "A comida italiana com queijo derretido é a pizza." },
      { prompt: "We make sandwiches using slices of ___.", ans: "bread", steps: "Fazemos sanduíches com fatias de pão (bread)." }
    ],
    t3: [
      { prompt: "👑 Food Riddle: 'I am baked with sugar, flour and eggs for birthday parties: ___.'", ans: "cake", steps: "O doce de aniversário assado é o bolo (cake)." },
      { prompt: "👑 Food Riddle: 'A red sweet fruit with tiny seeds on the outside: ___.'", ans: "strawberry", steps: "A fruta vermelha com sementinhas por fora é o morango (strawberry)." },
      { prompt: "👑 Food Riddle: 'Small purple or green fruits that grow in bunches: ___.'", ans: "grape", steps: "Frutinhas em cachos são as uvas (grape)." }
    ]
  },
  verbos: {
    t2: [
      { prompt: "When you are very tired at night, you go to ___.", ans: "sleep", steps: "Quando estamos cansados, vamos dormir (sleep)." },
      { prompt: "When you are hungry, you want to ___ food.", ans: "eat", steps: "Quando estamos com fome, queremos comer (eat)." },
      { prompt: "When you are thirsty, you need to ___ water.", ans: "drink", steps: "Quando temos sede, precisamos beber (drink)." },
      { prompt: "Athletes use their legs to ___ very fast in a race.", ans: "run", steps: "Correr rápido é run." },
      { prompt: "In school, we learn how to ___ books and stories.", ans: "read", steps: "Ler livros é read." }
    ],
    t3: [
      { prompt: "👑 Complete: 'If you want to know more, you need to ___ hard every day.'", ans: "study", steps: "Estudar com dedicação é study." },
      { prompt: "👑 Complete: 'Good friends always ___ each other when needed.'", ans: "help", steps: "Ajudar um ao outro é help." },
      { prompt: "👑 Complete: 'Please ___ your books and listen carefully.'", ans: "open", steps: "Abrir é open." }
    ]
  }
};

function enVocabGen(pairs: readonly ENPair[], tema: string): (r: Rnd, tier?: number) => GenCore {
  const tKey = tema.toLowerCase();
  const context = THEMED_CONTEXTS[tKey];
  return (r, tier = 1) => {
    // TIER 3: Enigmas e Desafios Contextuais do Próprio Tema
    if (tier >= 3 && context?.t3?.length && r() < 0.75) {
      const item = pickOf(r, context.t3);
      const wrong = pairs.filter((p) => p[0].toLowerCase() !== item.ans.toLowerCase()).map((p) => p[0]);
      const validWrong = wrong.length >= 3 ? wrong : ["blue", "red", "green", "yellow", "orange", "pink"].filter(x => x !== item.ans);
      return {
        prompt: `${item.prompt}`,
        answerText: item.ans,
        wrong: validWrong,
        steps: [{ text: item.steps }],
        speakPrompt: item.prompt.replace(/<[^>]+>/g, ""),
        speakAnswerLang: "en-US",
        tier: 3
      };
    }

    // TIER 2: Frases Contextuais do Próprio Tema
    if (tier >= 2 && context?.t2?.length && r() < 0.75) {
      const item = pickOf(r, context.t2);
      const wrong = pairs.filter((p) => p[0].toLowerCase() !== item.ans.toLowerCase()).map((p) => p[0]);
      const validWrong = wrong.length >= 3 ? wrong : ["blue", "red", "green", "yellow", "orange", "pink"].filter(x => x !== item.ans);
      return {
        prompt: `🔥 Complete a frase: <br><b>${item.prompt.replace("___", "_____")}</b>`,
        answerText: item.ans,
        wrong: validWrong,
        steps: [{ text: item.steps }],
        speakPrompt: item.prompt.replace("___", "blank"),
        speakAnswerLang: "en-US",
        tier: 2
      };
    }

    // TIER 1 ou Fallback de Vocabulário do Próprio Tema
    const [en, pt] = pickOf(r, pairs);
    const tierPill = tier === 3 ? "👑 Nível 3: Mestre" : tier === 2 ? "🔥 Nível 2: Desafio" : "";
    if (r() < 0.5) {
      const wrong = pairs.filter((p) => p[0] !== en).map((p) => p[0]);
      const header = tierPill ? `${tierPill}<br>` : "";
      return {
        prompt: `${header}Como se diz <b>"${pt}"</b> em inglês? (${tema})`,
        answerText: en,
        wrong,
        steps: [{ text: `"${pt}" em inglês é "${en}".` }],
        speakAnswerLang: "en-US",
        tier
      };
    }
    const wrong = pairs.filter((p) => p[1] !== pt).map((p) => p[1]);
    const question = `What does "${en}" mean?`;
    const header = tierPill ? `${tierPill}<br>` : "";
    return {
      prompt: `${header}<b>${question}</b> (${tema})`,
      answerText: pt,
      wrong,
      steps: [{ text: `"${en}" significa "${pt}".` }],
      speakPrompt: question,
      tier
    };
  };
}

function enPrepGen(): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [sent, ans, bad] = pickOf(r, EN_PREP);
    return { prompt: sent.replace("___", "_____"), answerText: ans, wrong: bad, steps: [{ text: `A frase completa: "${sent.replace("___", ans)}"` }], speakPrompt: sent.replace("___", "blank"), speakAnswerLang: "en-US", tier };
  };
}

function enPastGen(): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [base, past] = pickOf(r, EN_PAST);
    const wrong = EN_PAST.filter((p) => p[1] !== past).map((p) => p[1]);
    return { prompt: `Qual é o passado de "${base}"?`, answerText: past, wrong, steps: [{ text: `${base} → ${past} (passado simples irregular).` }], speakAnswerLang: "en-US", tier };
  };
}

function enPhrasalVerbsGen(): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [sent, ans, wrong] = pickOf(r, EN_PHRASAL_VERBS);
    const question = sent.replace("___", "_____");
    return {
      prompt: `🔥 Phrasal Verb: Complete a frase: <br><b>${question}</b>`,
      answerText: ans,
      wrong,
      steps: [{ text: `Phrasal verb correto: "${sent.replace("___", ans)}"` }],
      speakPrompt: sent.replace("___", "blank"),
      speakAnswerLang: "en-US",
      tier: 2
    };
  };
}

function enIdiomsGen(): (r: Rnd, tier?: number) => GenCore {
  return (r, tier = 1) => {
    const [sent, ans, wrong] = pickOf(r, EN_IDIOMS);
    const question = sent.replace("___", "_____");
    return {
      prompt: `👑 Expressão Idiomática / Situação Real: <br><b>${question}</b>`,
      answerText: ans,
      wrong,
      steps: [{ text: `Expressão idiomática completa: "${sent.replace("___", ans)}"` }],
      speakPrompt: sent.replace("___", "blank"),
      speakAnswerLang: "en-US",
      tier: 3
    };
  };
}

/* ---------------- TÓPICOS POR MATÉRIA ---------------- */

const KOKU_TOPICS: Record<number, Record<number, TopicDef[]> | TopicDef[]> = {
  1: {
    1: [
      { id: "k1_hira1", name: "Hiragana：あ〜し (1-12)", gen: jpReadGen(HIRAGANA.slice(0, 12)) },
      { id: "k1_hira2", name: "Hiragana：す〜の (13-24)", gen: jpReadGen(HIRAGANA.slice(12, 24)) },
      { id: "k1_hira3", name: "Hiragana：は〜め (25-35)", gen: jpReadGen(HIRAGANA.slice(24, 35)) },
      { id: "k1_hira4", name: "Hiragana：も〜ん (36-46)", gen: jpReadGen(HIRAGANA.slice(35, 46)) },
      { id: "k1_hira_words", name: "Palavras Simples em Hiragana", gen: jpHiraWordsGen(JP_HIRA_WORDS_1) },
    ],
    2: [
      { id: "k1_dakuten", name: "Hiragana com Dakuten (が〜ぽ)", gen: jpReadGen(JP_DAKUTEN) },
      { id: "k1_yoon", name: "Sons Combinados (きゃ〜ちょ)", gen: jpReadGen(JP_YOON) },
      { id: "k1_aisatsu", name: "Cumprimentos Diários (Aisatsu)", gen: jpAisatsuGen() },
      { id: "k1_hira_words2", name: "Palavras do Cotidiano", gen: jpHiraWordsGen(JP_HIRA_WORDS_2) },
    ],
    3: [
      { id: "k1_kanji_nature", name: "Primeiros Kanji (山・川・木・日・月)", gen: jpReadGen(KANJI_NATURE.slice(0, 8)) },
      { id: "k1_particles", name: "Partículas Básicas (は・を・に・で)", gen: jpParticlesGen() },
      { id: "k1_master", name: "Desafio de Leitura 1º ano", gen: jpHiraWordsGen([...JP_HIRA_WORDS_1, ...JP_HIRA_WORDS_2]) },
    ]
  },
  2: {
    1: [
      { id: "k2_kata1", name: "Katakana：ア〜シ (1-12)", gen: jpReadGen(KATAKANA.slice(0, 12)) },
      { id: "k2_kata2", name: "Katakana：ス〜ノ (13-24)", gen: jpReadGen(KATAKANA.slice(12, 24)) },
      { id: "k2_kata3", name: "Katakana：ハ〜メ (25-35)", gen: jpReadGen(KATAKANA.slice(24, 35)) },
      { id: "k2_kata4", name: "Katakana：モ〜ン (36-46)", gen: jpReadGen(KATAKANA.slice(35, 46)) },
      { id: "k2_kata_words", name: "Palavras em Katakana (パン, テレビ)", gen: jpKataWordsGen() },
    ],
    2: [
      { id: "k2_kanji_num", name: "Kanji dos Números (一〜十, 百, 千, 万)", gen: jpReadGen(KANJI_NUM) },
      { id: "k2_counters", name: "Contagem e Unidades (1つ, 2人, 1本)", gen: jpCountersGen() },
      { id: "k2_kanji_nature", name: "Kanji dos Animais e Natureza", gen: jpReadGen(KANJI_NATURE) },
    ],
    3: [
      { id: "k2_particles", name: "Partículas e Frases Curtas", gen: jpParticlesGen() },
      { id: "k2_aisatsu", name: "Diálogos e Expressões Cotidianas", gen: jpAisatsuGen() },
      { id: "k2_master", name: "Desafio Katakana & Kanji", gen: jpKataWordsGen() },
    ]
  },
  3: {
    1: [
      { id: "k3_nature", name: "Kanji da Natureza (山 川 木 森 花)", gen: jpReadGen(KANJI_NATURE.slice(0, 8)) },
      { id: "k3_animals", name: "Kanji dos Animais (犬 猫 魚 鳥)", gen: jpReadGen(KANJI_NATURE.slice(7, 14)) },
    ],
    2: [
      { id: "k3_weather", name: "Kanji do Clima (雨 雪 風 雲 星 雷)", gen: jpReadGen(KANJI_WEATHER) },
      { id: "k3_time_days", name: "Dias da Semana e Tempo (月火水木金土日)", gen: jpReadGen(KANJI_TIME.slice(0, 7)) },
    ],
    3: [
      { id: "k3_antonyms", name: "Antônimos em Japonês (大きい↔小さい)", gen: jpAntonymsGen() },
      { id: "k3_particles", name: "Partículas Contextuais", gen: jpParticlesGen() },
    ]
  },
  4: {
    1: [
      { id: "k4_school", name: "Palavras da Escola (学校 先生 教室)", gen: jpReadGen(KANJI_SCHOOL.slice(0, 8)) },
      { id: "k4_study", name: "Objetos de Estudo (本 黒板 宿題 試験)", gen: jpReadGen(KANJI_SCHOOL.slice(8, 15)) },
    ],
    2: [
      { id: "k4_verbs", name: "Verbos em Japonês (食べる 飲む 行く 見る)", gen: jpVerbsGen() },
      { id: "k4_particles", name: "Partículas com Verbos", gen: jpParticlesGen() },
    ],
    3: [
      { id: "k4_antonyms", name: "Antônimos e Opostos", gen: jpAntonymsGen() },
      { id: "k4_sentences", name: "Construção de Frases Complexas", gen: jpParticlesGen() },
    ]
  },
  5: {
    1: [
      { id: "k5_time", name: "Palavras do Tempo (今日 明日 毎日 週間)", gen: jpReadGen(KANJI_TIME) },
      { id: "k5_hours", name: "Horários e Períodos (朝 昼 夜 半分)", gen: jpReadGen(KANJI_TIME.slice(4, 10)) },
    ],
    2: [
      { id: "k5_onomatopoeia", name: "Onomatopeias Japonesas (ドキドキ, ワクワク)", gen: jpOnomatopoeiaGen() },
      { id: "k5_aisatsu", name: "Expressões e Diálogos Avançados", gen: jpAisatsuGen() },
    ],
    3: [
      { id: "k5_city", name: "Kanji da Cidade (駅 車 電話 病院)", gen: jpReadGen(KANJI_SCHOOL) },
      { id: "k5_particles", name: "Gramática e Partículas", gen: jpParticlesGen() },
    ]
  },
  6: {
    1: [
      { id: "k6_kanji_adv", name: "Kanji Avançado e Leitura Combinada", gen: jpReadGen([...KANJI_SCHOOL, ...KANJI_TIME]) },
      { id: "k6_culture", name: "Cultura e Expressões Japonesas", gen: jpAisatsuGen() },
    ],
    2: [
      { id: "k6_yojijukugo", name: "Yojijukugo (十人十色, 一石二鳥, 日進月歩)", gen: jpYojijukugoGen() },
      { id: "k6_antonyms", name: "Antônimos e Expressões", gen: jpAntonymsGen() },
    ],
    3: [
      { id: "k6_kotowaza", name: "Provérbios Japoneses (ことわざ: 急がば回れ)", gen: kotowazaGen(KOTOWAZA) },
      { id: "k6_master_review", name: "Desafio Geral Mestre Kokugo", gen: kotowazaGen(KOTOWAZA) },
    ]
  }
};

const PORT_TOPICS: Record<number, TopicDef[]> = {
  1: [
    { id: "pt1_alfa", name: "O alfabeto", gen: ptNextLetterGen(ALFABETO.slice(0, 25)) },
  ],
  2: [
    { id: "pt2_silaba", name: "Sílabas", gen: ptSilabaGen(SILABAS) },
  ],
  3: [
    { id: "pt3_orto", name: "Complete a palavra", gen: ptOrtoGen(ORTOGRAFIA) },
  ],
  4: [
    { id: "pt4_plural", name: "Plurais", gen: ptPluralGen(PLURAIS) },
  ],
  5: [
    { id: "pt5_sino", name: "Sinônimos", gen: ptSinAntGen(SINONIMOS, "sin") },
    { id: "pt5_acento", name: "Acentuação", gen: ptAcentoGen(ACENTUACAO) },
  ],
  6: [
    { id: "pt6_classe", name: "Classes de palavras", gen: ptClasseGen(CLASSES) },
    { id: "pt6_ant", name: "Antônimos", gen: ptSinAntGen(ANTONIMOS, "ant") },
  ],
};

const ENGL_TOPICS: Record<number, Record<number, TopicDef[]> | TopicDef[]> = {
  1: {
    1: [
      { id: "en1_c1", name: "Colors (Cores 1-15)", gen: enVocabGen(EN_COLORS.slice(0, 15), "cores") },
      { id: "en1_c2", name: "Colors (Cores 16-30)", gen: enVocabGen(EN_COLORS.slice(15, 30), "cores") },
      { id: "en1_n1", name: "Numbers (Números 1-15)", gen: enVocabGen(EN_NUMBERS.slice(0, 15), "números") },
      { id: "en1_a1", name: "Animals (Animais 1-15)", gen: enVocabGen(EN_ANIMALS.slice(0, 15), "animais") },
      { id: "en1_fd1", name: "Food & Drinks (Comidas)", gen: enVocabGen(EN_FOOD, "comida") },
    ],
    2: [
      { id: "en1_f1", name: "Family & People (Família)", gen: enVocabGen(EN_FAMILY, "família") },
      { id: "en1_s1", name: "School Objects (Escola)", gen: enVocabGen(EN_SCHOOL, "escola") },
      { id: "en1_v1", name: "Action Verbs (Verbos de Ação)", gen: enVocabGen(EN_VERBS.slice(0, 15), "verbos") },
      { id: "en1_d1", name: "Days & Time (Dias e Tempo)", gen: enVocabGen(EN_DAYS, "dias") },
      { id: "en1_prep", name: "Prepositions (Preposições)", gen: enPrepGen() },
    ],
    3: [
      { id: "en1_past", name: "Past Tense (Passado Simples)", gen: enPastGen() },
      { id: "en1_phrasal", name: "Phrasal Verbs (Verbos com Preposição)", gen: enPhrasalVerbsGen() },
      { id: "en1_idioms", name: "Idioms & Real Expressions (Expressões Reais)", gen: enIdiomsGen() },
      { id: "en1_rev", name: "General English Mastery (Desafio Mestre)", gen: enVocabGen([...EN_FOOD, ...EN_ANIMALS], "comida") },
    ]
  },
  2: {
    1: [
      { id: "en2_a1", name: "Animals & Nature (Animais)", gen: enVocabGen(EN_ANIMALS, "animais") },
      { id: "en2_fd1", name: "Food & Snacks (Comidas)", gen: enVocabGen(EN_FOOD, "comida") },
      { id: "en2_n2", name: "Numbers 1-30 (Números)", gen: enVocabGen(EN_NUMBERS, "números") },
    ],
    2: [
      { id: "en2_s1", name: "School & Classroom (Escola)", gen: enVocabGen(EN_SCHOOL, "escola") },
      { id: "en2_f1", name: "Family & Relatives (Família)", gen: enVocabGen(EN_FAMILY, "família") },
      { id: "en2_prep", name: "Preposições de Lugar", gen: enPrepGen() },
    ],
    3: [
      { id: "en2_v1", name: "Action Verbs (Verbos)", gen: enVocabGen(EN_VERBS, "verbos") },
      { id: "en2_past", name: "Past Tense (Passado)", gen: enPastGen() },
      { id: "en2_idioms", name: "Idioms & Expressions", gen: enIdiomsGen() },
    ]
  },
  3: {
    1: [
      { id: "en3_v1", name: "Verbos do Dia a Dia", gen: enVocabGen(EN_VERBS.slice(0, 15), "verbos") },
      { id: "en3_d1", name: "Dias da Semana e Horários", gen: enVocabGen(EN_DAYS, "dias") },
    ],
    2: [
      { id: "en3_prep", name: "Preposições em Frases", gen: enPrepGen() },
      { id: "en3_food_fam", name: "Food & Family Challenge", gen: enVocabGen([...EN_FOOD.slice(0, 10), ...EN_FAMILY.slice(0, 10)], "comida") },
    ],
    3: [
      { id: "en3_past", name: "Passado Simples Irregular", gen: enPastGen() },
      { id: "en3_phrasal", name: "Phrasal Verbs Intermediários", gen: enPhrasalVerbsGen() },
    ]
  },
  4: {
    1: [
      { id: "en4_v1", name: "Verbos 1-20", gen: enVocabGen(EN_VERBS.slice(0, 20), "verbos") },
      { id: "en4_prep", name: "Preposições", gen: enPrepGen() },
    ],
    2: [
      { id: "en4_past", name: "Passado Simples", gen: enPastGen() },
      { id: "en4_phrasal", name: "Phrasal Verbs", gen: enPhrasalVerbsGen() },
    ],
    3: [
      { id: "en4_idioms", name: "Expressões e Diálogos Reais", gen: enIdiomsGen() },
      { id: "en4_rev", name: "Revisão Geral e Vocabulário", gen: enVocabGen([...EN_SCHOOL, ...EN_FOOD], "escola") },
    ]
  },
  5: {
    1: [
      { id: "en5_prep", name: "Preposições Avançadas", gen: enPrepGen() },
      { id: "en5_dias1", name: "Dias, Meses e Horários", gen: enVocabGen(EN_DAYS, "tempo") },
    ],
    2: [
      { id: "en5_past", name: "Passado Simples Irregular", gen: enPastGen() },
      { id: "en5_phrasal", name: "Phrasal Verbs Avançados", gen: enPhrasalVerbsGen() },
    ],
    3: [
      { id: "en5_idioms", name: "Expressões Idiomáticas", gen: enIdiomsGen() },
      { id: "en5_master", name: "Desafio de Fluência", gen: enPhrasalVerbsGen() },
    ]
  },
  6: {
    1: [
      { id: "en6_prep", name: "Preposições Completas", gen: enPrepGen() },
      { id: "en6_past", name: "Passado Irregular", gen: enPastGen() },
    ],
    2: [
      { id: "en6_phrasal", name: "Phrasal Verbs", gen: enPhrasalVerbsGen() },
      { id: "en6_review1", name: "Revisão Geral 1", gen: enVocabGen([...EN_FOOD.slice(0, 10), ...EN_FAMILY.slice(0, 10)], "revisão") },
    ],
    3: [
      { id: "en6_idioms", name: "Idioms & Expressões Nativas", gen: enIdiomsGen() },
      { id: "en6_review2", name: "Revisão Geral 2", gen: enVocabGen([...EN_SCHOOL.slice(0, 10), ...EN_ANIMALS.slice(0, 10)], "revisão") },
    ]
  }
};

/* ---- Web Speech API - Text-to-Speech ---- */
let cachedVoices: SpeechSynthesisVoice[] = [];
if (typeof window !== "undefined" && window.speechSynthesis) {
  const loadVoices = () => { cachedVoices = window.speechSynthesis.getVoices(); };
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}
function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const list = cachedVoices.length ? cachedVoices : (window.speechSynthesis?.getVoices() ?? []);
  const base = lang.split("-")[0];
  const pool = list.filter((v) => v.lang === lang).length ? list.filter((v) => v.lang === lang) : list.filter((v) => v.lang.startsWith(base));
  const preferred = ["Google", "Natural", "Online", "Microsoft", "Neural"];
  return pool.find((v) => !v.localService && preferred.some((n) => v.name.includes(n)))
    ?? pool.find((v) => !v.localService)
    ?? pool[0];
}
export const API_BASE = "http://127.0.0.1:9000";
let lastAudio: HTMLAudioElement | null = null;
function speakBrowser(text: string, lang: string) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  const voice = pickVoice(lang);
  if (voice) utterance.voice = voice;
  utterance.rate = 0.92;
  utterance.pitch = 1;
  utterance.volume = 1;
  window.speechSynthesis.speak(utterance);
}

export type VoiceStatus = "online" | "fallback";
let voiceStatusListener: ((status: VoiceStatus) => void) | null = null;
/** app.ts assina isto para avisar o usuário quando a voz cai no fallback do navegador. */
export function onVoiceStatusChange(cb: (status: VoiceStatus) => void) {
  voiceStatusListener = cb;
}

// Cache de áudio em memória para evitar requisições repetidas
const audioCache = new Map<string, Blob>();
let voiceMode: VoiceStatus = "online";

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

export async function speak(text: string, lang = "en-US"): Promise<void> {
  try {
    if (lastAudio) { lastAudio.pause(); lastAudio = null; }

    const cacheKey = `${lang}:${text}`;

    // Tenta usar cache local se disponível
    if (audioCache.has(cacheKey)) {
      const blob = audioCache.get(cacheKey)!;
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      lastAudio = audio;
      audio.onended = () => URL.revokeObjectURL(url);
      await audio.play();
      if (voiceMode !== "online") {
        voiceMode = "online";
        voiceStatusListener?.("online");
      }
      return;
    }

    // Tenta fetch com retry exponencial (até 2 tentativas)
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(`${API_BASE}/api/tts?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(text)}`);
        if (res.ok) {
          const blob = await res.blob();
          audioCache.set(cacheKey, blob); // cache para próxima vez
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          lastAudio = audio;
          audio.onended = () => URL.revokeObjectURL(url);
          await audio.play();
          if (voiceMode !== "online") {
            voiceMode = "online";
            voiceStatusListener?.("online");
          }
          return;
        }
      } catch (e) {
        if (attempt === 0) await new Promise(r => setTimeout(r, 200 * Math.pow(2, attempt))); // backoff
        continue;
      }
    }
  } catch (e) {
    console.debug("TTS fallback triggered:", e instanceof Error ? e.message : String(e));
  }

  // Fallback: usa Web Speech API do navegador
  if (voiceMode !== "fallback") {
    voiceMode = "fallback";
    voiceStatusListener?.("fallback");
  }
  speakBrowser(text, lang);
}

/* ---------------- fases e banco adaptativo ---------------- */

export type SubjectId = "math" | "koku" | "port" | "engl";
interface SubjectDef {
  id: SubjectId; label: string; jp: string; icon: string;
  topics: Record<number, TopicDef[] | Record<number, TopicDef[]>>;
  qpp: number;            // questões por fase
  prefix: string;         // "" mantém os ids antigos da matemática
}
export const SUBJECTS: readonly SubjectDef[] = [
  { id: "math", label: "Matemática", jp: "算数", icon: "🔢", topics: TOPICS, qpp: 50, prefix: "" },
  { id: "koku", label: "Kokugo", jp: "国語", icon: "🈁", topics: KOKU_TOPICS, qpp: 20, prefix: "k" },
  { id: "port", label: "Português", jp: "ポルトガル語", icon: "🇧🇷", topics: PORT_TOPICS, qpp: 20, prefix: "t" },
  { id: "engl", label: "Inglês", jp: "英語", icon: "🇺🇸", topics: ENGL_TOPICS, qpp: 20, prefix: "e" },
];

function getTopicsForGrade(topicsDef: Record<number, TopicDef[] | Record<number, TopicDef[]>>, grade: number, tier: number): TopicDef[] {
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

export function buildPhases(subject: SubjectId, tier = 1): Phase[] {
  const cacheKey = `${subject}_t${tier}`;
  const cached = PHASE_CACHE.get(cacheKey);
  if (cached) return cached;

  const def = SUBJECTS.find((s) => s.id === subject) ?? SUBJECTS[0];
  const phases: Phase[] = [];
  for (const gradeStr of Object.keys(def.topics)) {
    const grade = +gradeStr;
    const topics = getTopicsForGrade(def.topics, grade, tier);
    topics.forEach((topic, p) => {
      const tierSuffix = tier > 1 ? `_t${tier}` : "";
      phases.push({
        id: `${def.prefix}g${grade}-f${p + 1}${tierSuffix}`,
        grade,
        index: p + 1,
        topicId: topic.id,
        problems: [],      // geradas sob demanda em ensureProblems()
        qpp: def.qpp,
        qppTarget: def.qpp,
        tier,
        topic
      });
    });
  }
  PHASE_CACHE.set(cacheKey, phases);
  return phases;
}

function generateProblems(phase: Phase, topic: TopicDef, qppTarget: number, tier = 1) {
  let seed = 0;
  for (let i = 0; i < phase.id.length; i++) seed = (seed * 31 + phase.id.charCodeAt(i)) >>> 0;
  const rnd = mulberry32(seed);
  const seen = new Set<string>();
  const problems: Problem[] = [];
  // Os bancos de Kokugo/Português/Inglês têm poucas dezenas de itens distintos.
  // Insistir até o alvo gastava milhares de iterações descartadas: paramos quando
  // o gerador passa a devolver só repetições.
  const MAX_COLLISIONS = 80;
  let collisions = 0;
  while (problems.length < qppTarget && collisions < MAX_COLLISIONS) {
    const core = topic.gen(rnd, tier);
    const key = `${core.prompt}:${core.answerText ?? core.answer}`;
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
      // clicar na resposta certa e ser marcada como errada (37% das questões).
      answerText = fmt(ans);
    }
    problems.push({
      id: `${topic.id}:${problems.length}`,
      grade: phase.grade,
      topicId: topic.id,
      op: topic.op,
      prompt: core.prompt,
      answer: core.answer ?? 0,
      answerText,
      choices,
      steps: core.steps,
      visual: core.visual,
      speakPrompt: core.speakPrompt,
      speakAnswer: core.speakAnswer,
      speakAnswerLang: core.speakAnswerLang,
      tier: core.tier ?? tier,
      xpBonus: tier === 3 ? 2 : tier === 2 ? 1.5 : 1
    });
  }
  phase.problems = problems;
  phase.qpp = problems.length;
}

export function ensureProblems(phase: Phase): Problem[] {
  if (!phase.problems.length && phase.topic) {
    generateProblems(phase, phase.topic, phase.qppTarget ?? phase.qpp, phase.tier);
  }
  return phase.problems;
}

const NAME_BY_TOPIC: Record<string, string> = Object.fromEntries(
  SUBJECTS.flatMap((s) => getAllTopicsFromSubject(s).map((t) => [t.id, t.name] as const))
);
export function topicName(id: string): string {
  return NAME_BY_TOPIC[id] ?? id;
}
