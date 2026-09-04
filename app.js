(() => {
  // src/gen.ts
  function mulberry32(seed) {
    let t = seed >>> 0;
    return () => {
      t += 1831565813;
      let r = Math.imul(t ^ t >>> 15, 1 | t);
      r ^= r + Math.imul(r ^ r >>> 7, 61 | r);
      return ((r ^ r >>> 14) >>> 0) / 4294967296;
    };
  }
  var fmt = (n) => n.toLocaleString("pt-BR");
  function dots(n, cls = "a") {
    let s = '<div class="dotrow">';
    for (let i = 0; i < Math.min(n, 20); i++) s += `<span class="dot ${cls}"></span>`;
    if (n > 20) s += `<b>\u2026</b>`;
    return s + "</div>";
  }
  function colCalc(a, b, op, result, activeCol, carries = []) {
    const digits = Math.max(a.length, b.length, (result ?? "").length) + 1;
    const A = a.padStart(digits), B = b.padStart(digits), R = (result ?? "").padStart(digits);
    const C = new Array(digits).fill(" ");
    carries.forEach((v, i) => {
      if (i >= 0 && i < digits) C[i] = v;
    });
    const cell = (ch, i, extra = "") => {
      const t = (ch ?? " ").trim();
      return `<td class="${extra} ${activeCol === digits - 1 - i ? "active" : ""}">${t === "" ? "&nbsp;" : ch}</td>`;
    };
    let carryRow = "<tr>";
    for (let i = 0; i < digits; i++) carryRow += cell(C[i], i, "carry");
    carryRow += "</tr>";
    const rowA = '<tr><td class="sign"></td>' + Array.from(A).map((c, i) => cell(c, i)).join("") + "</tr>";
    const rowB = `<tr><td class="sign">${op}</td>` + Array.from(B).map((c, i) => cell(c, i)).join("") + "</tr>";
    const rule = '<tr class="rule">' + `<td></td>`.repeat(digits) + "</tr>";
    const rowR = '<tr><td class="sign"></td>' + Array.from(R).map((c, i) => cell(c, i, R.trim() === "" || c.trim() === "" ? "" : "result")).join("") + "</tr>";
    return `<span class="colcalc"><table>${carryRow}${rowA}${rowB}${rule}${rowR}</table></span>`;
  }
  var OPCH = { add: "+", sub: "-", mul: "\xD7", div: "\xF7" };
  function addSubSteps(a, b, op) {
    const res = op === "add" ? a + b : a - b;
    const as = String(a), bs = String(b), rs = String(res);
    const digits = Math.max(as.length, bs.length, rs.length);
    const steps = [];
    steps.push({
      // Para somas/subtrações de 1 dígito (1º ano), a "conta armada" com
      // unidades/dezenas/centenas é jargão fora de lugar — só faz sentido
      // explicar alinhamento de colunas quando há mais de 1 dígito.
      text: digits <= 1 ? `${op === "add" ? "Some" : "Subtraia"} os dois n\xFAmeros.` : `Comece alinhando as unidades, dezenas e centenas \xE0 direita.`,
      html: colCalc(as, bs, OPCH[op])
    });
    const carries = new Array(digits + 1).fill(" ");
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
          t += ` Escreva ${write} e "vai ${nextCarry}" para a pr\xF3xima coluna.`;
          if (col + 1 <= digits) carries[digits - 1 - col] = String(nextCarry);
        } else {
          t += ` Escreva ${write}.`;
        }
        carry = nextCarry;
        steps.push({
          text: t,
          html: colCalc(as, bs, "+", partialResult(rs, col), col, [...carries])
        });
      } else {
        let curA = da - carry;
        let borrowText = "";
        if (curA < db) {
          const before = curA;
          curA += 10;
          carry = 1;
          borrowText = ` Como ${before} \xE9 menor que ${db}, pedimos 1 emprestado (${before} vira ${curA}).`;
        } else {
          carry = 0;
        }
        const diff = curA - db;
        steps.push({
          text: `Coluna das ${colName}:${borrowText} ${curA} \u2212 ${db} = ${diff}. Escreva ${diff}.`,
          html: colCalc(as, bs, "-", partialResult(rs, col), col, [...carries])
        });
      }
    }
    steps.push({
      text: `Pronto! O resultado \xE9 ${fmt(res)}.`,
      html: colCalc(as, bs, OPCH[op], rs)
    });
    return steps;
  }
  function partialResult(rs, fromRight) {
    const neg = rs.startsWith("-");
    const body = neg ? rs.slice(1) : rs;
    let out = "";
    for (let i = 0; i < body.length; i++) {
      const posFromRight = body.length - 1 - i;
      out += posFromRight <= fromRight ? body[i] : "?";
    }
    return (neg ? "-" : "") + out;
  }
  function mulSteps(a, b) {
    const steps = [];
    const as = String(a), bs = String(b);
    steps.push({
      text: `${a} \xD7 ${b}: monte a conta com o n\xFAmero maior em cima.`,
      html: colCalc(as, bs, "\xD7")
    });
    const parts = [];
    for (let i = 0; i < bs.length; i++) {
      const d = +bs[bs.length - 1 - i];
      parts.push({ val: a * d * Math.pow(10, i), shift: i, note: `${a} \xD7 ${d}${i ? "0".repeat(i) : ""}` });
    }
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      steps.push({
        text: bs.length > 1 ? `Multiplique ${a} pelo algarismo das ${i === 0 ? "unidades" : i === 1 ? "dezenas" : "centenas"} de ${b} (${+bs[bs.length - 1 - i]}${i ? ", deslocando uma casa a cada coluna" : ""}): ${p.note} = ${fmt(p.val)}.` : `Agora multiplique cada coluna: ${p.note} = ${fmt(p.val)}.`,
        html: colCalc(as, bs, "\xD7", bs.length > 1 ? String(p.val) : "")
      });
    }
    if (bs.length > 1) {
      steps.push({
        text: `Some os resultados parciais: ${parts.map((p) => fmt(p.val)).join(" + ")} = ${fmt(a * b)}.`,
        html: colCalc(as, bs, "\xD7", String(a * b))
      });
    } else {
      steps.push({ text: `Pronto! O resultado \xE9 ${fmt(a * b)}.`, html: colCalc(as, bs, "\xD7", String(a * b)) });
    }
    return steps;
  }
  function divSteps(a, b, q, r) {
    const layout = `<span class="colcalc" style="font-size:1.6rem">(${b} )<span style="text-decoration:overline">&nbsp;${a}&nbsp;</span></span>`;
    const steps = [
      {
        text: `Quantas vezes cabe ${b} dentro de ${a}? Monte a divis\xE3o.`,
        html: layout
      },
      { text: `${b} \xD7 ${q} = ${b * q}, que \xE9 o maior m\xFAltiplo de ${b} que n\xE3o passa de ${a}. Escreva ${q} no resultado.`, html: layout }
    ];
    if (r > 0) {
      steps.push({
        text: `${a} \u2212 ${b * q} = ${r}. Como ${r} \xE9 menor que ${b}, ele \xE9 o resto. Resultado: ${q} resto ${r}.`,
        html: layout
      });
    } else {
      steps.push({ text: `${a} \u2212 ${b * q} = 0. Divis\xE3o exata! Resultado: ${q}.`, html: layout });
    }
    return steps;
  }
  function mkTextChoices(r, correct, wrongPool) {
    const set = /* @__PURE__ */ new Set([correct]);
    const pool = [...wrongPool];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    for (const w of pool) {
      if (set.size >= 4) break;
      if (!set.has(w)) set.add(w);
    }
    const arr = [...set];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function mkChoices(r, ans, deltaSpread = 3) {
    const set = /* @__PURE__ */ new Set([ans]);
    const spreads = [1, -1, 2, -2, 10, -10, deltaSpread, -deltaSpread, 5, -5];
    for (let i = spreads.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [spreads[i], spreads[j]] = [spreads[j], spreads[i]];
    }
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
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function pickOf(r, arr) {
    return arr[Math.floor(r() * arr.length)];
  }
  function glyph(ch, size = 3.6) {
    return `<span style="font-size:${size}rem;font-weight:900;line-height:1;display:inline-block;padding:2px 8px">${ch}</span>`;
  }
  var MATH_LADDER = {
    1: [
      { ops: ["add"], d: 1, mulB: 1 },
      { ops: ["add", "sub"], d: 1, mulB: 1 },
      { ops: ["add", "sub"], d: 2, mulB: 1 },
      { ops: ["add", "sub"], d: 2, mulB: 1 },
      { ops: ["add", "sub"], d: 2, mulB: 1 }
    ],
    2: [
      { ops: ["add", "sub"], d: 2, mulB: 1 },
      { ops: ["add", "sub"], d: 5, mulB: 1 },
      { ops: ["add", "sub", "mul", "div"], d: 5, mulB: 1 },
      { ops: ["add", "sub", "mul", "div"], d: 6, mulB: 2 },
      { ops: ["add", "sub", "mul", "div"], d: 7, mulB: 2 }
    ],
    3: [
      { ops: ["add", "sub"], d: 3, mulB: 1 },
      { ops: ["add", "sub"], d: 5, mulB: 1 },
      { ops: ["add", "sub", "mul", "div"], d: 5, mulB: 1 },
      { ops: ["add", "sub", "mul", "div"], d: 6, mulB: 2 },
      { ops: ["add", "sub", "mul", "div"], d: 7, mulB: 3 }
    ],
    4: [
      { ops: ["add", "sub"], d: 4, mulB: 1 },
      { ops: ["add", "sub"], d: 5, mulB: 1 },
      { ops: ["add", "sub", "mul", "div"], d: 6, mulB: 1 },
      { ops: ["add", "sub", "mul", "div"], d: 6, mulB: 2 },
      { ops: ["add", "sub", "mul", "div"], d: 7, mulB: 3 }
    ],
    5: [
      { ops: ["add", "sub"], d: 5, mulB: 1 },
      { ops: ["add", "sub"], d: 5, mulB: 1 },
      { ops: ["add", "sub", "mul", "div"], d: 6, mulB: 1 },
      { ops: ["add", "sub", "mul", "div"], d: 6, mulB: 2 },
      { ops: ["add", "sub", "mul", "div"], d: 7, mulB: 3 }
    ],
    6: [
      { ops: ["add", "sub"], d: 5, mulB: 1 },
      { ops: ["add", "sub"], d: 6, mulB: 1 },
      { ops: ["add", "sub", "mul", "div"], d: 6, mulB: 1 },
      { ops: ["add", "sub", "mul", "div"], d: 7, mulB: 2 },
      { ops: ["add", "sub", "mul", "div"], d: 7, mulB: 3 }
    ]
  };
  var STAGE_NAMES = [
    (d) => `N\xEDvel 1\uFF1A+ e \u2212\uFF08${d} d\xEDgito${d > 1 ? "s" : ""}\uFF09`,
    (d) => `N\xEDvel 2\uFF1A+ e \u2212 grandes\uFF08${d} d\xEDgito${d > 1 ? "s" : ""}\uFF09`,
    () => `N\xEDvel 3\uFF1A+ \u2212 \xD7 \xF7 misturados`,
    (d) => `N\xEDvel 4\uFF1Acontas grandes mistas\uFF08${d} d\xEDgito${d > 1 ? "s" : ""}\uFF09`,
    () => `N\xEDvel 5\uFF1Atudo junto\uFF0Cm\xE1ximo`
  ];
  function mathNum(r, d) {
    const dd = Math.min(7, Math.max(1, d));
    const lo = 10 ** (dd - 1), hi = 10 ** dd - 1;
    return lo + Math.floor(r() * (hi - lo + 1));
  }
  function mathStageTopic(g, s) {
    const st = MATH_LADDER[g][s];
    return {
      id: `g${g}-n${s + 1}`,
      name: STAGE_NAMES[s](st.d),
      gen: (r, tier = 1) => {
        if (tier >= 3) {
          const mode = Math.floor(r() * 4);
          if (mode === 0) {
            const x = 2 + Math.floor(r() * 12);
            const a2 = 2 + Math.floor(r() * 6);
            const b2 = 1 + Math.floor(r() * 20);
            const c = a2 * x + b2;
            return {
              prompt: `\u{1F525} Resolva a equa\xE7\xE3o: <b>${a2}x + ${b2} = ${c}</b>. Qual \xE9 o valor de <b>x</b>?`,
              answer: x,
              steps: [
                { text: `1\xBA passo: Subtraia ${b2} dos dois lados: ${a2}x = ${c} \u2212 ${b2} = ${c - b2}.` },
                { text: `2\xBA passo: Divida por ${a2}: x = ${c - b2} \xF7 ${a2} = ${x}.` }
              ],
              tier: 3
            };
          } else if (mode === 1) {
            const original = (5 + Math.floor(r() * 26)) * 20;
            const pct = pickOf(r, [10, 20, 25, 50]);
            const desc = original * pct / 100;
            const finalVal = original - desc;
            return {
              prompt: `\u{1F3F7}\uFE0F Um t\xEAnis custa <b>R$ ${original}</b> e tem <b>${pct}% de desconto</b>. Quanto voc\xEA vai pagar?`,
              answer: finalVal,
              steps: [
                { text: `1\xBA passo: Calcule o desconto: ${pct}% de ${original} = (${pct} \xD7 ${original}) \xF7 100 = R$ ${desc}.` },
                { text: `2\xBA passo: Subtraia do pre\xE7o: ${original} \u2212 ${desc} = R$ ${finalVal}.` }
              ],
              tier: 3
            };
          } else if (mode === 2) {
            if (r() < 0.5) {
              const base = 2 + Math.floor(r() * 5);
              const exp = 2 + Math.floor(r() * 3);
              const ans = Math.pow(base, exp);
              return {
                prompt: `\u26A1 Potencia\xE7\xE3o: Quanto \xE9 <b>${base}<sup>${exp}</sup></b>?`,
                answer: ans,
                steps: [
                  { text: `${base} elevado a ${exp} significa multiplicar o ${base} por ele mesmo ${exp} vezes: ${Array(exp).fill(base).join(" \xD7 ")} = ${ans}.` }
                ],
                tier: 3
              };
            } else {
              const step = 3 + Math.floor(r() * 7);
              const start = 2 + Math.floor(r() * 10);
              const seq = [start, start + step, start + 2 * step, start + 3 * step];
              const ans = start + 4 * step;
              return {
                prompt: `\u{1F9E9} Descubra o pr\xF3ximo n\xFAmero da sequ\xEAncia: <b>${seq.join(", ")}, ?</b>`,
                answer: ans,
                steps: [
                  { text: `Observe o padr\xE3o: os n\xFAmeros aumentam de ${step} em ${step}.` },
                  { text: `Pr\xF3ximo termo: ${seq[3]} + ${step} = ${ans}.` }
                ],
                tier: 3
              };
            }
          } else {
            const qtd = 3 + Math.floor(r() * 5);
            const preco = 5 + Math.floor(r() * 15);
            const total = qtd * preco;
            const nota = [20, 50, 100, 200].find((n) => n > total) ?? 200;
            const troco = nota - total;
            return {
              prompt: `\u{1F6D2} Voc\xEA comprou <b>${qtd} cadernos de R$ ${preco}</b> cada e pagou com uma nota de <b>R$ ${nota}</b>. Qual foi o troco?`,
              answer: troco,
              steps: [
                { text: `1\xBA passo: Calcule o gasto total: ${qtd} \xD7 R$ ${preco} = R$ ${total}.` },
                { text: `2\xBA passo: Subtraia da nota de pagamento: R$ ${nota} \u2212 R$ ${total} = R$ ${troco}.` }
              ],
              tier: 3
            };
          }
        }
        const BOX = `<span class="math-box">\u2B1C</span>`;
        if (tier >= 2) {
          const mode = Math.floor(r() * 4);
          if (mode === 0) {
            const v = r();
            if (v < 0.5) {
              const a2 = mathNum(r, Math.max(1, st.d - 1));
              const ans = mathNum(r, Math.max(1, st.d - 1));
              const sum = a2 + ans;
              return {
                prompt: `\u2B50 Descubra o n\xFAmero que vai no ${BOX}:<br><b>${fmt(a2)} + ${BOX} = ${fmt(sum)}</b>`,
                answer: ans,
                steps: [
                  { text: `1\xBA passo: Para descobrir o somador que falta, fa\xE7a a opera\xE7\xE3o inversa (subtra\xE7\xE3o).` },
                  { text: `2\xBA passo: ${fmt(sum)} \u2212 ${fmt(a2)} = ${fmt(ans)}. Logo, o n\xFAmero que falta \xE9 ${fmt(ans)}.` }
                ],
                tier: 2
              };
            } else {
              const b2 = mathNum(r, Math.max(1, st.d - 1));
              const ans = mathNum(r, Math.max(1, st.d - 1)) + b2;
              return {
                prompt: `\u2B50 Descubra o n\xFAmero que vai no ${BOX}:<br><b>${BOX} \u2212 ${fmt(b2)} = ${fmt(ans - b2)}</b>`,
                answer: ans,
                steps: [
                  { text: `1\xBA passo: Para achar o total inicial, some o resultado ao valor que foi tirado.` },
                  { text: `2\xBA passo: ${fmt(ans - b2)} + ${fmt(b2)} = ${fmt(ans)}. Logo, o n\xFAmero que falta \xE9 ${fmt(ans)}.` }
                ],
                tier: 2
              };
            }
          } else if (mode === 1) {
            const a2 = mathNum(r, Math.max(1, st.d));
            const ans = mathNum(r, Math.max(1, st.d));
            const c = Math.max(1, Math.floor(r() * Math.max(1, a2 + ans - 2))) + 1;
            const res = a2 + ans - c;
            return {
              prompt: `\u2B50 Qual n\xFAmero completa a express\xE3o?<br><b>${fmt(a2)} + ${BOX} \u2212 ${fmt(c)} = ${fmt(res)}</b>`,
              answer: ans,
              steps: [
                { text: `1\xBA passo: Deixe o bloco da soma isolado: ${fmt(a2)} + \u2B1C = ${fmt(res)} + ${fmt(c)} = ${fmt(res + c)}.` },
                { text: `2\xBA passo: Subtraia ${fmt(a2)}: \u2B1C = ${fmt(res + c)} \u2212 ${fmt(a2)} = ${fmt(ans)}.` }
              ],
              tier: 2
            };
          } else if (mode === 2) {
            const a2 = 2 + Math.floor(r() * 10);
            const ans = 2 + Math.floor(r() * 12);
            const prod = a2 * ans;
            return {
              prompt: `\u2B50 Descubra o fator que vai no ${BOX}:<br><b>${fmt(a2)} \xD7 ${BOX} = ${fmt(prod)}</b>`,
              answer: ans,
              steps: [
                { text: `1\xBA passo: Opera\xE7\xE3o inversa da multiplica\xE7\xE3o (divis\xE3o).` },
                { text: `2\xBA passo: ${fmt(prod)} \xF7 ${fmt(a2)} = ${fmt(ans)}. Logo, o n\xFAmero que falta \xE9 ${fmt(ans)}.` }
              ],
              tier: 2
            };
          } else {
            const b2 = 2 + Math.floor(r() * 8);
            const ans = 2 + Math.floor(r() * 10);
            const a2 = b2 * ans;
            return {
              prompt: `\u2B50 Descubra o divisor no ${BOX}:<br><b>${fmt(a2)} \xF7 ${BOX} = ${fmt(ans)}</b>`,
              answer: b2,
              steps: [
                { text: `1\xBA passo: Para achar por quanto dividimos, fa\xE7a a divis\xE3o do total pelo quociente.` },
                { text: `2\xBA passo: ${fmt(a2)} \xF7 ${fmt(ans)} = ${fmt(b2)}. Logo, o n\xFAmero que falta \xE9 ${fmt(b2)}.` }
              ],
              tier: 2
            };
          }
        }
        const op = pickOf(r, st.ops);
        const varType = r();
        if (op === "add") {
          const a2 = mathNum(r, st.d), b2 = mathNum(r, st.d);
          const total = a2 + b2;
          if (varType >= 0.7) {
            return {
              prompt: `Qual n\xFAmero completa o ${BOX}?<br><b>${fmt(a2)} + ${BOX} = ${fmt(total)}</b>`,
              answer: b2,
              steps: [
                { text: `Para descobrir o n\xFAmero que falta na soma, subtraia o primeiro do total: ${fmt(total)} \u2212 ${fmt(a2)} = ${fmt(b2)}.` },
                { text: `Logo: ${fmt(a2)} + ${fmt(b2)} = ${fmt(total)}.` }
              ],
              tier: 1
            };
          } else if (varType >= 0.4) {
            return {
              prompt: `Qual n\xFAmero completa o ${BOX}?<br><b>${BOX} + ${fmt(b2)} = ${fmt(total)}</b>`,
              answer: a2,
              steps: [
                { text: `Para descobrir o primeiro somador, subtraia ${fmt(b2)} do total: ${fmt(total)} \u2212 ${fmt(b2)} = ${fmt(a2)}.` },
                { text: `Logo: ${fmt(a2)} + ${fmt(b2)} = ${fmt(total)}.` }
              ],
              tier: 1
            };
          }
          return { prompt: `${fmt(a2)} + ${fmt(b2)} = ${BOX}`, answer: total, steps: addSubSteps(a2, b2, "add"), visual: st.d === 1 ? dots(a2, "a") + dots(b2, "b") : void 0, tier: 1 };
        }
        if (op === "sub") {
          let a2 = mathNum(r, st.d), b2 = mathNum(r, st.d);
          if (b2 > a2) [a2, b2] = [b2, a2];
          const diff = a2 - b2;
          if (varType >= 0.7) {
            return {
              prompt: `Qual n\xFAmero completa o ${BOX}?<br><b>${fmt(a2)} \u2212 ${BOX} = ${fmt(diff)}</b>`,
              answer: b2,
              steps: [
                { text: `Para descobrir quanto foi tirado de ${fmt(a2)} para sobrar ${fmt(diff)}, subtraia: ${fmt(a2)} \u2212 ${fmt(diff)} = ${fmt(b2)}.` },
                { text: `Logo: ${fmt(a2)} \u2212 ${fmt(b2)} = ${fmt(diff)}.` }
              ],
              tier: 1
            };
          } else if (varType >= 0.4) {
            return {
              prompt: `Qual n\xFAmero completa o ${BOX}?<br><b>${BOX} \u2212 ${fmt(b2)} = ${fmt(diff)}</b>`,
              answer: a2,
              steps: [
                { text: `Para achar o valor inicial, some o resultado ao que foi tirado: ${fmt(diff)} + ${fmt(b2)} = ${fmt(a2)}.` },
                { text: `Logo: ${fmt(a2)} \u2212 ${fmt(b2)} = ${fmt(diff)}.` }
              ],
              tier: 1
            };
          }
          return { prompt: `${fmt(a2)} \u2212 ${fmt(b2)} = ${BOX}`, answer: diff, steps: addSubSteps(a2, b2, "sub"), visual: st.d === 1 ? dots(a2) : void 0, tier: 1 };
        }
        if (op === "mul") {
          const a2 = mathNum(r, st.d), b2 = mathNum(r, st.mulB);
          const prod = a2 * b2;
          if (varType >= 0.7) {
            return {
              prompt: `Qual n\xFAmero completa o ${BOX}?<br><b>${fmt(a2)} \xD7 ${BOX} = ${fmt(prod)}</b>`,
              answer: b2,
              steps: [
                { text: `Opera\xE7\xE3o inversa da multiplica\xE7\xE3o: divida ${fmt(prod)} \xF7 ${fmt(a2)} = ${fmt(b2)}.` },
                { text: `Logo: ${fmt(a2)} \xD7 ${fmt(b2)} = ${fmt(prod)}.` }
              ],
              tier: 1
            };
          } else if (varType >= 0.4) {
            return {
              prompt: `Qual n\xFAmero completa o ${BOX}?<br><b>${BOX} \xD7 ${fmt(b2)} = ${fmt(prod)}</b>`,
              answer: a2,
              steps: [
                { text: `Opera\xE7\xE3o inversa da multiplica\xE7\xE3o: divida ${fmt(prod)} \xF7 ${fmt(b2)} = ${fmt(a2)}.` },
                { text: `Logo: ${fmt(a2)} \xD7 ${fmt(b2)} = ${fmt(prod)}.` }
              ],
              tier: 1
            };
          }
          return { prompt: `${fmt(a2)} \xD7 ${fmt(b2)} = ${BOX}`, answer: prod, steps: mulSteps(a2, b2), tier: 1 };
        }
        const b = mathNum(r, Math.min(st.mulB, 2));
        const q = mathNum(r, Math.max(1, Math.min(st.d, 4)));
        const a = b * q;
        if (varType >= 0.7) {
          return {
            prompt: `Qual n\xFAmero completa o ${BOX}?<br><b>${fmt(a)} \xF7 ${BOX} = ${fmt(q)}</b>`,
            answer: b,
            steps: [
              { text: `Para achar o divisor: divida ${fmt(a)} \xF7 ${fmt(q)} = ${fmt(b)}.` },
              { text: `Logo: ${fmt(a)} \xF7 ${fmt(b)} = ${fmt(q)}.` }
            ],
            tier: 1
          };
        } else if (varType >= 0.4) {
          return {
            prompt: `Qual n\xFAmero completa o ${BOX}?<br><b>${BOX} \xF7 ${fmt(b)} = ${fmt(q)}</b>`,
            answer: a,
            steps: [
              { text: `Opera\xE7\xE3o inversa da divis\xE3o: multiplique ${fmt(q)} \xD7 ${fmt(b)} = ${fmt(a)}.` },
              { text: `Logo: ${fmt(a)} \xF7 ${fmt(b)} = ${fmt(q)}.` }
            ],
            tier: 1
          };
        }
        return { prompt: `${fmt(a)} \xF7 ${fmt(b)} = ${BOX}`, answer: q, steps: divSteps(a, b, q, 0), tier: 1 };
      }
    };
  }
  function mathTopics(g) {
    return MATH_LADDER[g].map((_, s) => mathStageTopic(g, s));
  }
  var TOPICS = Object.fromEntries(
    [1, 2, 3, 4, 5, 6].map((g) => [g, mathTopics(g)])
  );
  var HIRAGANA = [
    ["\u3042", "a", "O \u3042 tem um n\xF3 no meio: lembra um 'a' com cachecol."],
    ["\u3044", "i", "Dois tracinhos para cima: o 'i' mais simples do hiragana."],
    ["\u3046", "u", "Um biquinho deitado fazendo 'uuu'."],
    ["\u3048", "e", "Parece um 'e' enfeitado com um bast\xE3o."],
    ["\u304A", "o", "Parece o \u3042, mas com a barriga de fora: \xE9 o 'o'."],
    ["\u304B", "ka", "Um 'ka' com um gancho de guindaste."],
    ["\u304D", "ki", "Tem uma chave desenhada: ki de chave."],
    ["\u304F", "ku", "Um bico de p\xE1ssaro aberto: ku!"],
    ["\u3051", "ke", "Parece um cabo de vassoura apoiado."],
    ["\u3053", "ko", "Duas linhas pequenas: ko."],
    ["\u3055", "sa", "Um 'z' com uma antena: sa."],
    ["\u3057", "shi", "Um gancho que desce e vira: shi."],
    ["\u3059", "su", "Um la\xE7o que termina em espiral: su."],
    ["\u305B", "se", "Uma cruz com um rabinho: se."],
    ["\u305D", "so", "Um zigue-zague s\xF3: so."],
    ["\u305F", "ta", "Um 't' com um '+': ta."],
    ["\u3061", "chi", "Parece um gancho torto: chi."],
    ["\u3064", "tsu", "Uma onda pequena: tsu."],
    ["\u3066", "te", "Uma m\xE3ozinha apontando: te."],
    ["\u3068", "to", "Um prego com um p\xE9: to."],
    ["\u306A", "na", "Um 'na' com n\xF3 duplo."],
    ["\u306B", "ni", "Dois tra\xE7os com um gancho: ni."],
    ["\u306C", "nu", "Um la\xE7o enrolado: nu."],
    ["\u306D", "ne", "Parece o 'nu' com um rabinho extra: ne."],
    ["\u306E", "no", "Um espiral s\xF3: no, como o s\xEDmbolo de 'de' em japon\xEAs."],
    ["\u306F", "ha", "Uma cruz com uma perna: ha."],
    ["\u3072", "hi", "Um sorriso curvado: hi."],
    ["\u3075", "fu", "Parece um monte com dois bicos: fu."],
    ["\u3078", "he", "Um acento circunflexo deitado: he."],
    ["\u307B", "ho", "Parecido com 'ha', mas com um tra\xE7o a mais: ho."],
    ["\u307E", "ma", "Um la\xE7o com um tra\xE7o embaixo: ma."],
    ["\u307F", "mi", "Duas curvas que se cruzam: mi."],
    ["\u3080", "mu", "Parece um 'm' com rabo enrolado: mu."],
    ["\u3081", "me", "Um la\xE7o torto: me."],
    ["\u3082", "mo", "Uma cruz com uma curva embaixo: mo."],
    ["\u3084", "ya", "Um 'y' com gancho: ya."],
    ["\u3086", "yu", "Um la\xE7o pendurado: yu."],
    ["\u3088", "yo", "Parece um gancho com barriga: yo."],
    ["\u3089", "ra", "Um la\xE7o com risco embaixo: ra."],
    ["\u308A", "ri", "Dois tra\xE7os verticais: ri."],
    ["\u308B", "ru", "Um la\xE7o enrolado grande: ru."],
    ["\u308C", "re", "Um tra\xE7o com rabinho para fora: re."],
    ["\u308D", "ro", "Parece o 'ru', mas sem a bolinha: ro."],
    ["\u308F", "wa", "Uma linha com barriga redonda: wa."],
    ["\u3092", "wo", "Um caractere especial de liga\xE7\xE3o: wo."],
    ["\u3093", "n", "Parece um 'n' desenhado: n."]
  ];
  var KATAKANA = [
    ["\u30A2", "a", "Um \xE2ngulo agudo: a."],
    ["\u30A4", "i", "Dois tra\xE7os retos: i."],
    ["\u30A6", "u", "Uma tampa com pino: u."],
    ["\u30A8", "e", "Uma viga de constru\xE7\xE3o em I: e."],
    ["\u30AA", "o", "Uma cruz com gancho: o."],
    ["\u30AB", "ka", "Parece uma foice: ka."],
    ["\u30AD", "ki", "Tr\xEAs tra\xE7os cruzados: ki."],
    ["\u30AF", "ku", "Um gancho aberto: ku."],
    ["\u30B1", "ke", "Tr\xEAs linhas retas: ke."],
    ["\u30B3", "ko", "Um quadrado aberto \xE0 esquerda: ko."],
    ["\u30B5", "sa", "Tr\xEAs tra\xE7os com cruz: sa."],
    ["\u30B7", "shi", "Tr\xEAs gotas subindo: shi (olha para cima)."],
    ["\u30B9", "su", "Um tri\xE2ngulo com perna: su."],
    ["\u30BB", "se", "Parece o hiragana \u305B mais reto: se."],
    ["\u30BD", "so", "Duas gotas descendo: so."],
    ["\u30BF", "ta", "Um tra\xE7o com cruz: ta."],
    ["\u30C1", "chi", "O n\xFAmero 5 estilizado: chi."],
    ["\u30C4", "tsu", "Tr\xEAs tra\xE7os de cima para baixo: tsu."],
    ["\u30C6", "te", "Uma mesa com p\xE9 central: te."],
    ["\u30C8", "to", "Um poste com suporte: to."],
    ["\u30CA", "na", "Uma cruz simples: na."],
    ["\u30CB", "ni", "Duas barras horizontais: ni (n\xFAmero 2)."],
    ["\u30CC", "nu", "Um X com rabo: nu."],
    ["\u30CD", "ne", "Parece um rel\xF3gio de p\xE9: ne."],
    ["\u30CE", "no", "Um tra\xE7o s\xF3, de cima para baixo: no."],
    ["\u30CF", "ha", "Duas pernas abertas: ha."],
    ["\u30D2", "hi", "Um gancho com tra\xE7o: hi."],
    ["\u30D5", "fu", "Um gancho deitado: fu."],
    ["\u30D8", "he", "Igual ao \u3078 hiragana: he."],
    ["\u30DB", "ho", "Uma cruz com duas pernas: ho."],
    ["\u30DE", "ma", "Um gancho com tra\xE7o reto: ma."],
    ["\u30DF", "mi", "Tr\xEAs tracinhos diagonais: mi."],
    ["\u30E0", "mu", "Um tri\xE2ngulo aberto: mu."],
    ["\u30E1", "me", "Um X: me."],
    ["\u30E2", "mo", "Tr\xEAs tra\xE7os cruzados: mo."],
    ["\u30E4", "ya", "Um 'y' reto: ya."],
    ["\u30E6", "yu", "Um gancho com tra\xE7o embaixo: yu."],
    ["\u30E8", "yo", "Tr\xEAs tra\xE7os horizontais ligados: yo."],
    ["\u30E9", "ra", "Um gancho com tra\xE7o curto: ra."],
    ["\u30EA", "ri", "Dois tra\xE7os verticais retos: ri."],
    ["\u30EB", "ru", "Um gancho com curva: ru."],
    ["\u30EC", "re", "Um tra\xE7o curvado s\xF3: re."],
    ["\u30ED", "ro", "Um quadrado fechado: ro."],
    ["\u30EF", "wa", "Um gancho aberto reto: wa."],
    ["\u30F2", "wo", "Parecido com \u30F2, usado raramente: o/wo."],
    ["\u30F3", "n", "Dois tracinhos soltos: n."]
  ];
  var KANJI_NUM = [
    ["\u4E00", "ichi", "Uma linha horizontal: o n\xFAmero 1."],
    ["\u4E8C", "ni", "Duas linhas: o n\xFAmero 2."],
    ["\u4E09", "san", "Tr\xEAs linhas: o n\xFAmero 3."],
    ["\u56DB", "yon", "O 4 parece uma janela."],
    ["\u4E94", "go", "O 5 com cinco tra\xE7os."],
    ["\u516D", "roku", "O 6 parece um chap\xE9u com p\xE9s."],
    ["\u4E03", "nana", "O 7 parece um gancho cortando."],
    ["\u516B", "hachi", "Duas pernas abertas: o 8."],
    ["\u4E5D", "kyuu", "O 9 parece um bast\xE3o com gancho."],
    ["\u5341", "juu", "Uma cruz: dez!"],
    ["\u767E", "hyaku", "O n\xFAmero 100: cem!"],
    ["\u5343", "sen", "O n\xFAmero 1.000: mil!"],
    ["\u4E07", "man", "O n\xFAmero 10.000: dez mil!"]
  ];
  var KANJI_NATURE = [
    ["\u4EBA", "hito", "Uma pessoa andando: hito = pessoa."],
    ["\u65E5", "hi", "Um quadrado com linha: sol ou dia."],
    ["\u6708", "tsuki", "A lua crescente dentro da caixa."],
    ["\u5C71", "yama", "Tr\xEAs picos de montanha."],
    ["\u5DDD", "kawa", "Tr\xEAs linhas de rio correndo."],
    ["\u7A7A", "sora", "O c\xE9u: buraco + trabalho = sora."],
    ["\u82B1", "hana", "Flor: grama debaixo, muda em cima."],
    ["\u72AC", "inu", "Cachorro: grande + ponto de lagrima."],
    ["\u732B", "neko", "Gato: o radical do animal junto de 'flor'."],
    ["\u9B5A", "sakana", "Peixe: cabe\xE7a, escamas e cauda."],
    ["\u6728", "ki", "\xC1rvore: um tronco com galhos e ra\xEDzes."],
    ["\u6797", "hayashi", "Bosque: duas \xE1rvores juntas."],
    ["\u68EE", "mori", "Floresta: tr\xEAs \xE1rvores juntas."],
    ["\u77F3", "ishi", "Pedra: uma rocha embaixo de um penhasco."],
    ["\u6D77", "umi", "Mar: \xE1gua + todo lugar (sempre)."]
  ];
  var KANJI_WEATHER = [
    ["\u96E8", "ame", "Chuva: gotas caindo dentro da nuvem."],
    ["\u96EA", "yuki", "Neve: chuva com flocos (linhas) embaixo."],
    ["\u98A8", "kaze", "Vento: uma vela dentro de um envelope."],
    ["\u96F2", "kumo", "Nuvem: chuva + dizer (som do trov\xE3o)."],
    ["\u661F", "hoshi", "Estrela: sol em cima de nascer."],
    ["\u96F7", "kaminari", "Trov\xE3o: chuva + campo el\xE9trico."]
  ];
  var KANJI_SCHOOL = [
    ["\u5B66\u6821", "gakkou", "Escola: aprender + lugar."],
    ["\u5148\u751F", "sensei", "Professor: quem nasceu antes."],
    ["\u5B66\u751F", "gakusei", "Estudante: quem aprende a vida."],
    ["\u53CB\u9054", "tomodachi", "Amigo(s): junto + alcan\xE7ar."],
    ["\u3054\u98EF", "gohan", "Arroz/refei\xE7\xE3o: honor\xEDfico + arroz cozido."],
    ["\u96FB\u8A71", "denwa", "Telefone: eletricidade + conversa."],
    ["\u6642\u9593", "jikan", "Hora: tempo + intervalo."],
    ["\u8ECA", "kuruma", "Carro: vista de cima com rodas."],
    ["\u540D\u524D", "namae", "Nome: nome + frente."],
    ["\u99C5", "eki", "Esta\xE7\xE3o de trem: cavaleiro + parada."],
    ["\u6559\u5BA4", "kyoushitsu", "Sala de aula: ensinar + sala."],
    ["\u9ED2\u677F", "kokuban", "Quadro-negro: preto + t\xE1bua."],
    ["\u5BBF\u984C", "shukudai", "Li\xE7\xE3o de casa: hospedar + tema."],
    ["\u8A66\u9A13", "shiken", "Prova: testar + examinar."],
    ["\u56F3\u66F8\u9928", "toshokan", "Biblioteca: desenho + livro + pr\xE9dio."]
  ];
  var KANJI_TIME = [
    ["\u6708\u66DC\u65E5", "getsuyoubi", "Segunda-feira: dia da lua."],
    ["\u706B\u66DC\u65E5", "kayoubi", "Ter\xE7a-feira: dia do fogo."],
    ["\u6C34\u66DC\u65E5", "suiyoubi", "Quarta-feira: dia da \xE1gua."],
    ["\u6728\u66DC\u65E5", "mokuyoubi", "Quinta-feira: dia da \xE1rvore."],
    ["\u91D1\u66DC\u65E5", "kinyoubi", "Sexta-feira: dia do ouro."],
    ["\u4ECA\u65E5", "kyou", "Hoje: agora + dia."],
    ["\u660E\u65E5", "ashita", "Amanh\xE3: brilho + amanh\xE3."],
    ["\u534A\u5206", "hanbun", "Metade: dividir ao meio."],
    ["\u6BCE\u65E5", "mainichi", "Todo dia: cada + dia."],
    ["\u671D", "asa", "Manh\xE3: sol entre a grama."],
    ["\u9031\u9593", "shuukan", "Semana: per\xEDodo de sete dias."],
    ["\u6765\u9031", "raishuu", "Semana que vem: vir + semana."],
    ["\u5148\u9031", "senshuu", "Semana passada: antes + semana."],
    ["\u4ECA\u9031", "konshuu", "Esta semana: agora + semana."],
    ["\u591C", "yoru", "Noite: quando o sol se esconde."]
  ];
  var KOTOWAZA = [
    ["\u82B1\u3088\u308A\u56E3\u5B50", "Bolinho antes de flor: o pr\xE1tico vale mais que o bonito.", "Dango (doce) vale mais que flor."],
    ["\u5341\u4EBA\u5341\u8272", "Dez pessoas, dez cores: cada um tem seu gosto.", "Variedade de opini\xF5es."],
    ["\u4E00\u77F3\u4E8C\u9CE5", "Uma pedra, dois p\xE1ssaros: resolver duas coisas de uma vez.", "Como 'matar dois coelhos'."],
    ["\u732B\u306E\u624B\u3082\u501F\u308A\u305F\u3044", "Quer at\xE9 a pata do gato: est\xE1 muito ocupado.", "Precisa de toda ajuda."],
    ["\u733F\u3082\u6728\u304B\u3089\u843D\u3061\u308B", "At\xE9 o macaco cai da \xE1rvore: todo mundo erra.", "Ningu\xE9m \xE9 perfeito."],
    ["\u4E03\u8EE2\u3073\u516B\u8D77\u304D", "Caia sete vezes, levante oito: nunca desista.", "Persist\xEAncia."],
    ["\u307E\u304B\u306C\u7A2E\u306F\u751F\u3048\u306C", "Semente n\xE3o plantada n\xE3o brota: sem esfor\xE7o n\xE3o h\xE1 resultado.", "N\xE3o h\xE1 resultado sem esfor\xE7o."],
    ["\u77F3\u306E\u4E0A\u306B\u3082\u4E09\u5E74", "Tr\xEAs anos sentado sobre a pedra: persist\xEAncia traz recompensa.", "A persist\xEAncia supera as dificuldades."],
    ["\u6025\u304C\u3070\u56DE\u308C", "Se tem pressa, d\xEA a volta: devagar e sempre chega-se melhor.", "Precipita\xE7\xE3o pode atrapalhar."],
    ["\u706F\u53F0\u4E0B\u6697\u3057", "Escuro debaixo do farol: o \xF3bvio, perto de n\xF3s, pode passar despercebido.", "O que est\xE1 perto \xE0s vezes passa despercebido."],
    ["\u4E00\u671F\u4E00\u4F1A", "Um encontro, uma chance na vida: valorize cada momento.", "Valoriza\xE7\xE3o de encontros \xFAnicos."],
    ["\u65E5\u9032\u6708\u6B69", "Avan\xE7o di\xE1rio, progresso mensal: evolu\xE7\xE3o r\xE1pida e constante.", "Progresso cont\xEDnuo."]
  ];
  var JP_ANTONYMS = [
    ["\u5927\u304D\u3044 (ookii - grande)", "\u5C0F\u3055\u3044 (chiisai - pequeno)", "ookii \u2194 chiisai"],
    ["\u9AD8\u3044 (takai - alto/caro)", "\u4F4E\u3044 (hikui - baixo)", "takai \u2194 hikui"],
    ["\u660E\u308B\u3044 (akarui - claro)", "\u6697\u3044 (kurai - escuro)", "akarui \u2194 kurai"],
    ["\u59CB\u3081\u308B (hajimeru - come\xE7ar)", "\u7D42\u308F\u308B (owaru - terminar)", "hajimeru \u2194 owaru"],
    ["\u6691\u3044 (atsui - quente)", "\u5BD2\u3044 (samui - frio)", "atsui \u2194 samui"],
    ["\u5F37\u3044 (tsuyoi - forte)", "\u5F31\u3044 (yowai - fraco)", "tsuyoi \u2194 yowai"],
    ["\u8FD1\u3044 (chikai - perto)", "\u9060\u3044 (tooi - longe)", "chikai \u2194 tooi"],
    ["\u91CD\u3044 (omoi - pesado)", "\u8EFD\u3044 (karui - leve)", "omoi \u2194 karui"],
    ["\u65E9\u3044 (hayai - r\xE1pido/cedo)", "\u9045\u3044 (osoi - lento/tarde)", "hayai \u2194 osoi"]
  ];
  var JP_PARTICLES = [
    ["\u79C1 ___ \u5B66\u6821\u3078\u884C\u304D\u307E\u3059 (Eu vou para a escola)", "\u306F", ["\u304C", "\u3092", "\u306B"]],
    ["\u672C ___ \u8AAD\u307F\u307E\u3059 (Ler um livro)", "\u3092", ["\u306F", "\u306B", "\u3067"]],
    ["\u30D0\u30B9 ___ \u884C\u304D\u307E\u3059 (Ir de \xF4nibus)", "\u3067", ["\u3092", "\u306B", "\u306F"]],
    ["\u516C\u5712 ___ \u53CB\u9054\u3068\u4F1A\u3044\u307E\u3059 (Encontrar um amigo no parque)", "\u3067", ["\u3092", "\u306F", "\u3078"]],
    ["7\u6642 ___ \u8D77\u304D\u307E\u3059 (Acordar \xE0s 7 horas)", "\u306B", ["\u3067", "\u3092", "\u306F"]],
    ["\u308A\u3093\u3054 ___ \u98DF\u3079\u307E\u3059 (Comer uma ma\xE7\xE3)", "\u3092", ["\u306F", "\u306B", "\u3067"]],
    ["\u65E5\u672C ___ \u884C\u304D\u305F\u3044\u3067\u3059 (Quero ir ao Jap\xE3o)", "\u3078", ["\u3092", "\u306F", "\u3067"]],
    ["\u53CB\u9054 ___ \u8A71\u3057\u307E\u3059 (Conversar com um amigo)", "\u3068", ["\u3092", "\u3067", "\u3078"]]
  ];
  var JP_HIRA_WORDS_1 = [
    ["\u306D\u3053", "neko", "gato"],
    ["\u3044\u306C", "inu", "cachorro"],
    ["\u3055\u304B\u306A", "sakana", "peixe"],
    ["\u306F\u306A", "hana", "flor"],
    ["\u3084\u307E", "yama", "montanha"],
    ["\u304B\u308F", "kawa", "rio"],
    ["\u307B\u3093", "hon", "livro"],
    ["\u307F\u305A", "mizu", "\xE1gua"],
    ["\u3068\u308A", "tori", "p\xE1ssaro"],
    ["\u3042\u3081", "ame", "chuva"],
    ["\u3064\u304D", "tsuki", "lua"],
    ["\u307B\u3057", "hoshi", "estrela"],
    ["\u3066", "te", "m\xE3o"],
    ["\u3081", "me", "olho"],
    ["\u307F\u307F", "mimi", "orelha"]
  ];
  var JP_HIRA_WORDS_2 = [
    ["\u3068\u3082\u3060\u3061", "tomodachi", "amigo"],
    ["\u304C\u3063\u3053\u3046", "gakkou", "escola"],
    ["\u305B\u3093\u305B\u3044", "sensei", "professor"],
    ["\u3042\u308A\u304C\u3068\u3046", "arigatou", "obrigado"],
    ["\u304A\u306F\u3088\u3046", "ohayou", "bom dia"],
    ["\u3054\u306F\u3093", "gohan", "refei\xE7\xE3o"],
    ["\u304F\u308B\u307E", "kuruma", "carro"],
    ["\u3067\u3093\u3057\u3083", "densha", "trem"],
    ["\u3058\u3066\u3093\u3057\u3083", "jitensha", "bicicleta"],
    ["\u304F\u3060\u3082\u306E", "kudamono", "fruta"],
    ["\u3084\u3055\u3044", "yasai", "legumes"],
    ["\u3042\u305F\u307E", "atama", "cabe\xE7a"]
  ];
  var JP_DAKUTEN = [
    ["\u304C", "ga", "Hiragana com dakuten: ga."],
    ["\u304E", "gi", "Hiragana com dakuten: gi."],
    ["\u3050", "gu", "Hiragana com dakuten: gu."],
    ["\u3052", "ge", "Hiragana com dakuten: ge."],
    ["\u3054", "go", "Hiragana com dakuten: go."],
    ["\u3056", "za", "Hiragana com dakuten: za."],
    ["\u3058", "ji", "Hiragana com dakuten: ji."],
    ["\u305A", "zu", "Hiragana com dakuten: zu."],
    ["\u305C", "ze", "Hiragana com dakuten: ze."],
    ["\u305E", "zo", "Hiragana com dakuten: zo."],
    ["\u3060", "da", "Hiragana com dakuten: da."],
    ["\u3062", "ji", "Hiragana com dakuten: ji/dji."],
    ["\u3065", "zu", "Hiragana com dakuten: zu/dzu."],
    ["\u3067", "de", "Hiragana com dakuten: de."],
    ["\u3069", "do", "Hiragana com dakuten: do."],
    ["\u3070", "ba", "Hiragana com dakuten: ba."],
    ["\u3073", "bi", "Hiragana com dakuten: bi."],
    ["\u3076", "bu", "Hiragana com dakuten: bu."],
    ["\u3079", "be", "Hiragana com dakuten: be."],
    ["\u307C", "bo", "Hiragana com dakuten: bo."],
    ["\u3071", "pa", "Hiragana com handakuten: pa."],
    ["\u3074", "pi", "Hiragana com handakuten: pi."],
    ["\u3077", "pu", "Hiragana com handakuten: pu."],
    ["\u307A", "pe", "Hiragana com handakuten: pe."],
    ["\u307D", "po", "Hiragana com handakuten: po."]
  ];
  var JP_YOON = [
    ["\u304D\u3083", "kya", "Som combinado: kya."],
    ["\u304D\u3085", "kyu", "Som combinado: kyu."],
    ["\u304D\u3087", "kyo", "Som combinado: kyo."],
    ["\u3057\u3083", "sha", "Som combinado: sha."],
    ["\u3057\u3085", "shu", "Som combinado: shu."],
    ["\u3057\u3087", "sho", "Som combinado: sho."],
    ["\u3061\u3083", "cha", "Som combinado: cha."],
    ["\u3061\u3085", "chu", "Som combinado: chu."],
    ["\u3061\u3087", "cho", "Som combinado: cho."],
    ["\u306B\u3083", "nya", "Som combinado: nya."],
    ["\u306B\u3085", "nyu", "Som combinado: nyu."],
    ["\u306B\u3087", "nyo", "Som combinado: nyo."],
    ["\u3072\u3083", "hya", "Som combinado: hya."],
    ["\u3072\u3085", "hyu", "Som combinado: hyu."],
    ["\u3072\u3087", "hyo", "Som combinado: hyo."],
    ["\u307F\u3083", "mya", "Som combinado: mya."],
    ["\u307F\u3085", "myu", "Som combinado: myu."],
    ["\u307F\u3087", "myo", "Som combinado: myo."],
    ["\u308A\u3083", "rya", "Som combinado: rya."],
    ["\u308A\u3085", "ryu", "Som combinado: ryu."],
    ["\u308A\u3087", "ryo", "Som combinado: ryo."]
  ];
  var JP_KATA_WORDS = [
    ["\u30D1\u30F3", "pan", "p\xE3o"],
    ["\u30C6\u30EC\u30D3", "terebi", "televis\xE3o"],
    ["\u30AB\u30E1\u30E9", "kamera", "c\xE2mera"],
    ["\u30D0\u30B9", "basu", "\xF4nibus"],
    ["\u30B5\u30C3\u30AB\u30FC", "sakkaa", "futebol"],
    ["\u30CE\u30FC\u30C8", "nooto", "caderno"],
    ["\u30B8\u30E5\u30FC\u30B9", "juusu", "suco"],
    ["\u30B1\u30FC\u30AD", "keeki", "bolo"],
    ["\u30A2\u30A4\u30B9", "aisu", "sorvete"],
    ["\u30C9\u30A2", "doa", "porta"],
    ["\u30C8\u30A4\u30EC", "toire", "banheiro"],
    ["\u30DB\u30C6\u30EB", "hoteru", "hotel"]
  ];
  var JP_AISATSU = [
    ["\u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059", "ohayou gozaimasu", "Bom dia!"],
    ["\u3053\u3093\u306B\u3061\u306F", "konnichiwa", "Boa tarde / Ol\xE1!"],
    ["\u3053\u3093\u3070\u3093\u306F", "konbanwa", "Boa noite (ao encontrar)!"],
    ["\u304A\u3084\u3059\u307F\u306A\u3055\u3044", "oyasuminasai", "Boa noite (ao dormir)!"],
    ["\u3042\u308A\u304C\u3068\u3046\u3054\u3056\u3044\u307E\u3059", "arigatou gozaimasu", "Muito obrigado!"],
    ["\u3044\u305F\u3060\u304D\u307E\u3059", "itadakimasu", "Agradecimento antes da refei\xE7\xE3o (bom apetite)!"],
    ["\u3054\u3061\u305D\u3046\u3055\u307E\u3067\u3057\u305F", "gochisousama deshita", "Agradecimento ap\xF3s a refei\xE7\xE3o!"],
    ["\u3055\u3088\u3046\u306A\u3089", "sayounara", "Adeus / At\xE9 logo!"],
    ["\u306F\u3058\u3081\u307E\u3057\u3066", "hajimemashite", "Muito prazer em conhec\xEA-lo!"],
    ["\u3059\u307F\u307E\u305B\u3093", "sumimasen", "Com licen\xE7a / Desculpe!"]
  ];
  var JP_VERBS = [
    ["\u98DF\u3079\u308B", "taberu", "comer"],
    ["\u98F2\u3080", "nomu", "beber"],
    ["\u884C\u304F", "iku", "ir"],
    ["\u6765\u308B", "kuru", "vir"],
    ["\u898B\u308B", "miru", "ver/olhar"],
    ["\u805E\u304F", "kiku", "ouvir"],
    ["\u8A71\u3059", "hanasu", "falar"],
    ["\u66F8\u304F", "kaku", "escrever"],
    ["\u8AAD\u3080", "yomu", "ler"],
    ["\u5BDD\u308B", "neru", "dormir"],
    ["\u8D77\u304D\u308B", "okiru", "acordar"],
    ["\u904A\u3076", "asobu", "brincar"]
  ];
  var JP_COUNTERS = [
    ["Como se conta 1 objeto gen\xE9rico (1 coisa)?", "\u3072\u3068\u3064 (hitotsu)", ["\u3075\u305F\u3064 (futatsu)", "\u307F\u3063\u3064 (mittsu)", "\u3088\u3063\u3064 (yottsu)"], "1 coisa = \u3072\u3068\u3064 (hitotsu)."],
    ["Como se conta 2 objetos gen\xE9ricos (2 coisas)?", "\u3075\u305F\u3064 (futatsu)", ["\u3072\u3068\u3064 (hitotsu)", "\u307F\u3063\u3064 (mittsu)", "\u3088\u3063\u3064 (yottsu)"], "2 coisas = \u3075\u305F\u3064 (futatsu)."],
    ["Como se conta 3 objetos gen\xE9ricos (3 coisas)?", "\u307F\u3063\u3064 (mittsu)", ["\u3072\u3068\u3064 (hitotsu)", "\u3075\u305F\u3064 (futatsu)", "\u3088\u3063\u3064 (yottsu)"], "3 coisas = \u307F\u3063\u3064 (mittsu)."],
    ["Como se conta 1 pessoa em japon\xEAs?", "\u3072\u3068\u308A (hitori)", ["\u3075\u305F\u308A (futari)", "\u3055\u3093\u306B\u3093 (sannin)", "\u3088\u306B\u3093 (yonin)"], "1 pessoa = \u3072\u3068\u308A (hitori)."],
    ["Como se conta 2 pessoas em japon\xEAs?", "\u3075\u305F\u308A (futari)", ["\u3072\u3068\u308A (hitori)", "\u3055\u3093\u306B\u3093 (sannin)", "\u3088\u306B\u3093 (yonin)"], "2 pessoas = \u3075\u305F\u308A (futari)."],
    ["Como se contam objetos compridos (1 caneta/garrafa)?", "\u3044\u3063\u307D\u3093 (ippon)", ["\u306B\u307B\u3093 (nihon)", "\u3055\u3093\u307C\u3093 (sanbon)", "\u3072\u3068\u3064 (hitotsu)"], "Contador para objetos longos e cil\xEDndricos: \u301C\u672C (hon/pon/bon)."]
  ];
  var JP_ONOMATOPOEIA = [
    ["\u30C9\u30AD\u30C9\u30AD (doki-doki)", "Cora\xE7\xE3o batendo forte (nervoso ou animado)", ["Com fome", "Brilhando", "Com sono"]],
    ["\u30EF\u30AF\u30EF\u30AF (waku-waku)", "Empolgado e cheio de expectativa", ["Triste e desanimado", "Cansado", "Com raiva"]],
    ["\u30CB\u30B3\u30CB\u30B3 (niko-niko)", "Sorridente e simp\xE1tico", ["Chorando", "Bravo", "Dormindo"]],
    ["\u30DA\u30B3\u30DA\u30B3 (peko-peko)", "Com muita fome (est\xF4mago roncando)", ["Satisfeito", "Com sede", "Forte"]],
    ["\u30D4\u30AB\u30D4\u30AB (pika-pika)", "Brilhando, limpo e reluzente", ["Escuro", "Sujo", "Quebrado"]],
    ["\u30EF\u30F3\u30EF\u30F3 (wan-wan)", "Latido de cachorro", ["Miado de gato", "Canto de p\xE1ssaro", "Mugido de vaca"]],
    ["\u30CB\u30E3\u30FC\u30CB\u30E3\u30FC (nyaa-nyaa)", "Miado de gato", ["Latido de cachorro", "Rugido de le\xE3o", "Canto de galo"]]
  ];
  var JP_YOJIJUKUGO = [
    ["\u5341\u4EBA\u5341\u8272 (\u3058\u3085\u3046\u306B\u3093\u3068\u3044\u308D)", "Dez pessoas, dez gostos: cada um tem sua prefer\xEAncia.", ["Todos s\xE3o iguais", "Trabalho em equipe", "Apressado"], "\u5341\u4EBA\u5341\u8272: diversidade e individualidade."],
    ["\u4E00\u77F3\u4E8C\u9CE5 (\u3044\u3063\u305B\u304D\u306B\u3061\u3087\u3046)", "Uma pedra, dois p\xE1ssaros: resolver dois problemas de uma vez s\xF3.", ["Perder duas chances", "Cometer dois erros", "Fazer devagar"], "\u4E00\u77F3\u4E8C\u9CE5: como 'matar dois coelhos numa cajadada s\xF3'."],
    ["\u65E5\u9032\u6708\u6B69 (\u306B\u3063\u3057\u3093\u3052\u3063\u307D)", "Avan\xE7o r\xE1pido, progresso di\xE1rio e constante.", ["Ficar parado no tempo", "Retroceder sempre", "Descansar muito"], "\u65E5\u9032\u6708\u6B69: progresso r\xE1pido e cont\xEDnuo."],
    ["\u4E00\u751F\u61F8\u547D (\u3044\u3063\u3057\u3087\u3046\u3051\u3093\u3081\u3044)", "Dar o seu melhor com todas as for\xE7as e dedica\xE7\xE3o.", ["Fazer com pregui\xE7a", "Desistir no meio", "Sem vontade"], "\u4E00\u751F\u61F8\u547D: dedica\xE7\xE3o m\xE1xima e esfor\xE7o."]
  ];
  var SILABAS = [
    ["bola", 2],
    ["sapato", 3],
    ["bala", 2],
    ["borboleta", 4],
    ["casa", 2],
    ["elefante", 4],
    ["gato", 2],
    ["pipoca", 3],
    ["macaco", 3],
    ["livro", 2],
    ["escola", 3],
    ["banana", 3],
    ["patinho", 3],
    ["flor", 1],
    ["sol", 1],
    ["computador", 4],
    ["professora", 4],
    ["amizade", 4],
    ["cadeira", 3],
    ["janela", 3]
  ];
  var ORTOGRAFIA = [
    ["c_sa", "a"],
    ["b_la", "o"],
    ["_anela", "j"],
    ["ga_o", "t"],
    ["li_ro", "v"],
    ["me_a", "s"],
    ["borr_cha", "a"],
    ["es_ola", "c"],
    ["ca_orro", "ch"],
    ["_irafa", "g"],
    ["_ebra", "z"],
    ["pe_xe", "i"],
    ["quei_o", "j"],
    ["mo_hila", "c"],
    ["fogu_te", "e"],
    ["palha_o", "\xE7"],
    ["_ola", "b"],
    ["_amelo", "c"],
    ["pei_e", "x"],
    ["_igre", "t"]
  ];
  var PLURAIS = [
    ["p\xE3o", "p\xE3es"],
    ["m\xE3o", "m\xE3os"],
    ["cidad\xE3o", "cidad\xE3os"],
    ["animal", "animais"],
    ["funil", "funis"],
    ["papel", "pap\xE9is"],
    ["l\xE1pis", "l\xE1pis"],
    ["\xF4nibus", "\xF4nibus"],
    ["flor", "flores"],
    ["mar", "mares"],
    ["mel", "m\xE9is"],
    ["farol", "far\xF3is"],
    ["c\xE3o", "c\xE3es"],
    ["alem\xE3o", "alem\xE3es"],
    ["irm\xE3o", "irm\xE3os"],
    ["qualquer", "quaisquer"],
    ["jornal", "jornais"],
    ["hotel", "hot\xE9is"],
    ["natural", "naturais"],
    ["azul", "azuis"]
  ];
  var SINONIMOS = [
    ["bonito", "belo"],
    ["r\xE1pido", "veloz"],
    ["feliz", "alegre"],
    ["esperto", "astuto"],
    ["casa", "moradia"],
    ["come\xE7ar", "iniciar"],
    ["falar", "dizer"],
    ["brincar", "divertir-se"],
    ["medo", "temor"],
    ["antigo", "velho"],
    ["calmo", "tranquilo"],
    ["grande", "enorme"],
    ["dif\xEDcil", "complicado"],
    ["f\xE1cil", "simples"],
    ["bravo", "zangado"],
    ["lindo", "formoso"],
    ["pequeno", "diminuto"],
    ["gentil", "educado"],
    ["curioso", "interessado"],
    ["forte", "robusto"]
  ];
  var ANTONIMOS = [
    ["alto", "baixo"],
    ["cheio", "vazio"],
    ["quente", "frio"],
    ["claro", "escuro"],
    ["forte", "fraco"],
    ["rico", "pobre"],
    ["sempre", "nunca"],
    ["dentro", "fora"],
    ["subir", "descer"],
    ["alegre", "triste"],
    ["aberto", "fechado"],
    ["molhado", "seco"],
    ["gordo", "magro"],
    ["velho", "novo"],
    ["barato", "caro"],
    ["limpo", "sujo"],
    ["f\xE1cil", "dif\xEDcil"],
    ["cedo", "tarde"],
    ["bom", "mau"],
    ["largo", "estreito"]
  ];
  var ACENTUACAO = [
    ["caf\xE9", ["cafe", "caf\xEA", "c\xE1fe"]],
    ["sof\xE1", ["sofa", "s\xF4fa", "sof\xE2"]],
    ["v\xEDrus", ["virus", "vir\xFAs", "v\xEDr\xFAs"]],
    ["\xF4nibus", ["onibus", "\xF3nibus", "on\xEDbus"]],
    ["jabuti", ["jabut\xED", "j\xE1buti", "jabut\xEE"]],
    ["menina", ["men\xEDna", "m\xEAnina", "menin\xE2"]],
    ["\xE1rvore", ["arvore", "\xE0rvore", "arv\xF3re"]],
    ["prato", ["pr\xE2t\xF4", "prat\xF3", "pr\xE0to"]],
    ["m\xE9dico", ["medico", "m\xE9diko", "m\xE9dic\xF4"]],
    ["\xFAtil", ["util", "ut\xEDl", "ut\xEDll"]],
    ["n\xFAmero", ["numero", "n\xFAmer\xF3", "num\xE9ro"]],
    ["\xE1gua", ["agua", "\xE1gu\xE1", "\xE1qua"]],
    ["f\xE1cil", ["facil", "f\xE1c\xEDl", "fasil"]],
    ["dif\xEDcil", ["dificil", "dif\xEDc\xEDl", "dificyl"]],
    ["\xFAltimo", ["ultimo", "\xFAlt\xEDmo", "ult\xEDmo"]],
    ["pr\xF3ximo", ["proximo", "pr\xF3x\xEDmo", "pr\xF3ksimo"]],
    ["c\xF4modo", ["comodo", "c\xF4m\xF3do", "c\xF3modo"]],
    ["hist\xF3rico", ["historico", "hist\xF3r\xEDco", "hyst\xF3rico"]],
    ["m\xFAsica", ["musica", "m\xFAs\xEDca", "muzica"]],
    ["r\xE9gua", ["regua", "r\xE9gu\xE1", "r\xE9gwa"]]
  ];
  var CLASSES = [
    ["correr", "verbo"],
    ["mesa", "substantivo"],
    ["bonito", "adjetivo"],
    ["pular", "verbo"],
    ["cachorro", "substantivo"],
    ["alto", "adjetivo"],
    ["cantar", "verbo"],
    ["escola", "substantivo"],
    ["pequeno", "adjetivo"],
    ["estudar", "verbo"],
    ["felicidade", "substantivo"],
    ["forte", "adjetivo"],
    ["livro", "substantivo"],
    ["dormir", "verbo"],
    ["triste", "adjetivo"],
    ["nadar", "verbo"],
    ["cadeira", "substantivo"],
    ["veloz", "adjetivo"],
    ["comer", "verbo"],
    ["professor", "substantivo"]
  ];
  var ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var PT_FIGURAS = [
    ["'Seus olhos s\xE3o dois far\xF3is iluminando o caminho.'", "met\xE1fora", ["hip\xE9rbole", "personifica\xE7\xE3o", "onomatopeia"]],
    ["'J\xE1 te avisei um milh\xE3o de vezes!'", "hip\xE9rbole", ["met\xE1fora", "ironia", "eufemismo"]],
    ["'O vento sussurrava segredos entre as \xE1rvores.'", "personifica\xE7\xE3o", ["met\xE1fora", "pleonasmo", "hip\xE9rbole"]],
    ["'Ele entregou a alma a Deus.' (para suavizar 'ele morreu')", "eufemismo", ["ironia", "hip\xE9rbole", "meton\xEDmia"]],
    ["'Li Machado de Assis no fim de semana.' (o autor pela obra)", "meton\xEDmia", ["met\xE1fora", "personifica\xE7\xE3o", "pleonasmo"]]
  ];
  var PT_CRASE_CONCORDANCIA = [
    ["Ontem fui ___ praia tomar um banho de mar.", "\xE0", ["a", "h\xE1", "\xE0s"]],
    ["Entregou o presente ___ ela com carinho.", "a", ["\xE0", "h\xE1", "na"]],
    ["___ muitos alunos na biblioteca estudando.", "Havia", ["Haviam", "Houveram", "Tinham"]],
    ["Eles ___ muito bem na prova de ontem.", "foram", ["foi", "iam", "eram"]],
    ["___ dois anos que n\xE3o o vejo.", "Faz", ["Fazem", "Faziam", "Fizeram"]]
  ];
  var EN_COLORS = [
    ["red", "vermelho"],
    ["blue", "azul"],
    ["green", "verde"],
    ["yellow", "amarelo"],
    ["black", "preto"],
    ["white", "branco"],
    ["pink", "rosa"],
    ["orange", "laranja"],
    ["purple", "roxo"],
    ["brown", "marrom"],
    ["gold", "ouro"],
    ["silver", "prata"],
    ["gray", "cinza"],
    ["navy", "azul marinho"],
    ["teal", "azul petr\xF3leo"],
    ["turquoise", "turquesa"],
    ["maroon", "vinho"],
    ["magenta", "magenta"],
    ["violet", "violeta"],
    ["lavender", "lavanda"],
    ["indigo", "\xEDndigo"],
    ["beige", "bege"],
    ["cream", "creme"],
    ["charcoal", "carv\xE3o"],
    ["slate", "ard\xF3sia"],
    ["ivory", "marfim"],
    ["peach", "p\xEAssego"],
    ["coral", "coral"],
    ["khaki", "c\xE1qui"],
    ["mint", "menta"]
  ];
  var EN_NUMBERS = [
    ["one", "um"],
    ["two", "dois"],
    ["three", "tr\xEAs"],
    ["four", "quatro"],
    ["five", "cinco"],
    ["six", "seis"],
    ["seven", "sete"],
    ["eight", "oito"],
    ["nine", "nove"],
    ["ten", "dez"],
    ["eleven", "onze"],
    ["twelve", "doze"],
    ["thirteen", "treze"],
    ["fourteen", "quatorze"],
    ["fifteen", "quinze"],
    ["twenty", "vinte"],
    ["thirty", "trinta"],
    ["forty", "quarenta"],
    ["fifty", "cinquenta"],
    ["hundred", "cem"],
    ["thousand", "mil"]
  ];
  var EN_ANIMALS = [
    ["dog", "cachorro"],
    ["cat", "gato"],
    ["bird", "p\xE1ssaro"],
    ["fish", "peixe"],
    ["horse", "cavalo"],
    ["cow", "vaca"],
    ["pig", "porco"],
    ["rabbit", "coelho"],
    ["hamster", "hamster"],
    ["parrot", "papagaio"],
    ["lion", "le\xE3o"],
    ["tiger", "tigre"],
    ["elephant", "elefante"],
    ["giraffe", "girafa"],
    ["zebra", "zebra"],
    ["shark", "tubar\xE3o"],
    ["whale", "baleia"],
    ["dolphin", "golfinho"],
    ["eagle", "\xE1guia"],
    ["bear", "urso"]
  ];
  var EN_FAMILY = [
    ["mother", "m\xE3e"],
    ["father", "pai"],
    ["brother", "irm\xE3o"],
    ["sister", "irm\xE3"],
    ["grandmother", "av\xF3"],
    ["grandfather", "av\xF4"],
    ["uncle", "tio"],
    ["aunt", "tia"],
    ["son", "filho"],
    ["daughter", "filha"],
    ["cousin", "primo"],
    ["baby", "beb\xEA"]
  ];
  var EN_SCHOOL = [
    ["book", "livro"],
    ["pen", "caneta"],
    ["pencil", "l\xE1pis"],
    ["teacher", "professor"],
    ["student", "aluno"],
    ["desk", "carteira"],
    ["chair", "cadeira"],
    ["board", "quadro"],
    ["bag", "mochila"],
    ["eraser", "borracha"],
    ["notebook", "caderno"],
    ["ruler", "r\xE9gua"],
    ["scissors", "tesoura"],
    ["school", "escola"],
    ["library", "biblioteca"]
  ];
  var EN_FOOD = [
    ["apple", "ma\xE7\xE3"],
    ["banana", "banana"],
    ["orange", "laranja"],
    ["strawberry", "morango"],
    ["grape", "uva"],
    ["water", "\xE1gua"],
    ["juice", "suco"],
    ["bread", "p\xE3o"],
    ["rice", "arroz"],
    ["cheese", "queijo"],
    ["milk", "leite"],
    ["pizza", "pizza"],
    ["cake", "bolo"],
    ["egg", "ovo"],
    ["chicken", "frango"]
  ];
  var EN_VERBS = [
    ["run", "correr"],
    ["eat", "comer"],
    ["sleep", "dormir"],
    ["drink", "beber"],
    ["read", "ler"],
    ["write", "escrever"],
    ["play", "brincar"],
    ["jump", "pular"],
    ["swim", "nadar"],
    ["walk", "andar"],
    ["listen", "ouvir"],
    ["look", "olhar"],
    ["see", "ver"],
    ["open", "abrir"],
    ["close", "fechar"],
    ["study", "estudar"],
    ["speak", "falar"],
    ["help", "ajudar"],
    ["work", "trabalhar"],
    ["learn", "aprender"]
  ];
  var EN_DAYS = [
    ["Monday", "segunda"],
    ["Tuesday", "ter\xE7a"],
    ["Wednesday", "quarta"],
    ["Thursday", "quinta"],
    ["Friday", "sexta"],
    ["Saturday", "s\xE1bado"],
    ["Sunday", "domingo"],
    ["today", "hoje"],
    ["tomorrow", "amanh\xE3"],
    ["yesterday", "ontem"]
  ];
  var EN_PREP = [
    ["The cat is ___ the box.", "in", ["on", "under", "over"]],
    ["The book is ___ the table.", "on", ["in", "at", "of"]],
    ["The ball is ___ the chair.", "under", ["on", "between", "up"]],
    ["I go ___ school every day.", "to", ["for", "at", "in"]],
    ["She is ___ home.", "at", ["to", "on", "under"]],
    ["The picture is ___ the wall.", "on", ["in", "at", "between"]],
    ["The store is ___ the bank and the school.", "between", ["under", "in front of", "behind"]],
    ["Stand ___ the mirror and look at yourself.", "in front of", ["behind", "under", "next to"]]
  ];
  var EN_PAST = [
    ["go", "went"],
    ["eat", "ate"],
    ["run", "ran"],
    ["see", "saw"],
    ["take", "took"],
    ["make", "made"],
    ["buy", "bought"],
    ["sleep", "slept"],
    ["drink", "drank"],
    ["give", "gave"],
    ["write", "wrote"],
    ["read", "read"],
    ["do", "did"],
    ["have", "had"],
    ["think", "thought"],
    ["know", "knew"],
    ["find", "found"],
    ["speak", "spoke"],
    ["sing", "sang"],
    ["fly", "flew"]
  ];
  var EN_PHRASAL_VERBS = [
    ["Never ___ on your dreams! (Nunca desista)", "give up", ["give in", "look up", "take off"]],
    ["Can you please ___ my dog while I travel? (cuidar de)", "look after", ["look for", "look at", "look into"]],
    ["We ___ milk, so I need to go to the supermarket. (ficamos sem)", "ran out of", ["ran into", "took over", "broke up"]],
    ["Don't forget to ___ the lights before leaving. (apagar/desligar)", "turn off", ["turn in", "turn up", "turn over"]],
    ["The concert was ___ due to heavy rain. (cancelado)", "called off", ["put up", "taken away", "given away"]]
  ];
  var EN_IDIOMS = [
    ["That math test was a ___! (muito f\xE1cil)", "piece of cake", ["cup of tea", "break a leg", "blue moon"]],
    ["Good luck with your presentation! ___! (boa sorte / arrase)", "Break a leg", ["Piece of cake", "Cold feet", "Bite the bullet"]],
    ["I'm feeling a bit ___ today, so I will rest. (indisposto/gripado)", "under the weather", ["on the cloud", "over the moon", "out of shape"]],
    ["She visits her grandparents once in a ___. (raramente)", "blue moon", ["red sun", "cold winter", "dark night"]]
  ];
  function jpReadGen(pairs) {
    return (r, tier = 1) => {
      const [g, rd, tip] = pickOf(r, pairs);
      const wrong = pairs.filter((p) => p[1] !== rd).map((p) => p[1]);
      if (r() < 0.5) {
        return {
          prompt: `Como se l\xEA este caractere?`,
          visual: glyph(g, 2.6),
          answerText: rd,
          wrong,
          steps: [{ text: `${tip} L\xEA-se "${rd}".` }],
          speakAnswer: g,
          speakAnswerLang: "ja-JP",
          tier
        };
      }
      return {
        prompt: `Qual caractere l\xEA-se <b>"${rd}"</b>?`,
        visual: "",
        answerText: g,
        wrong: pairs.filter((p) => p[0] !== g && p[1] !== rd).map((p) => p[0]),
        // exclui leituras ambíguas (じ/ぢ, ず/づ)
        steps: [{ text: `${tip} O caractere correto \xE9 ${g}.` }],
        speakAnswer: g,
        speakAnswerLang: "ja-JP",
        tier
      };
    };
  }
  function jpHiraWordsGen(words) {
    return (r, tier = 1) => {
      const [jp, romaji, pt] = pickOf(r, words);
      if (r() < 0.5) {
        const wrong = words.filter((w) => w[1] !== romaji).map((w) => `${w[1]} (${w[2]})`);
        return {
          prompt: `Como se l\xEA a palavra em Hiragana:`,
          visual: glyph(jp, 2.4),
          answerText: `${romaji} (${pt})`,
          wrong,
          steps: [{ text: `\u300C${jp}\u300D l\xEA-se "${romaji}" e significa "${pt}".` }],
          speakAnswer: jp,
          speakAnswerLang: "ja-JP",
          tier
        };
      } else {
        const wrong = words.filter((w) => w[0] !== jp).map((w) => w[0]);
        return {
          prompt: `Qual palavra em Hiragana significa: <br><b>"${pt}"</b>?`,
          visual: "",
          answerText: jp,
          wrong,
          steps: [{ text: `"${pt}" em Hiragana \xE9 \u300C${jp}\u300D (${romaji}).` }],
          speakAnswer: jp,
          speakAnswerLang: "ja-JP",
          tier
        };
      }
    };
  }
  function jpKataWordsGen() {
    return (r, tier = 1) => {
      const [jp, romaji, pt] = pickOf(r, JP_KATA_WORDS);
      if (r() < 0.5) {
        const wrong = JP_KATA_WORDS.filter((w) => w[1] !== romaji).map((w) => `${w[1]} (${w[2]})`);
        return {
          prompt: `Como se l\xEA a palavra em Katakana:`,
          visual: glyph(jp, 2.4),
          answerText: `${romaji} (${pt})`,
          wrong,
          steps: [{ text: `\u300C${jp}\u300D l\xEA-se "${romaji}" e significa "${pt}".` }],
          speakAnswer: jp,
          speakAnswerLang: "ja-JP",
          tier
        };
      } else {
        const wrong = JP_KATA_WORDS.filter((w) => w[0] !== jp).map((w) => w[0]);
        return {
          prompt: `Qual palavra em Katakana significa: <br><b>"${pt}"</b>?`,
          visual: "",
          answerText: jp,
          wrong,
          steps: [{ text: `"${pt}" em Katakana escreve-se \u300C${jp}\u300D (${romaji}).` }],
          speakAnswer: jp,
          speakAnswerLang: "ja-JP",
          tier
        };
      }
    };
  }
  function jpAisatsuGen() {
    return (r, tier = 1) => {
      const [jp, romaji, pt] = pickOf(r, JP_AISATSU);
      if (r() < 0.5) {
        const wrong = JP_AISATSU.filter((w) => w[2] !== pt).map((w) => w[2]);
        return {
          prompt: `O que significa a express\xE3o / cumprimento:<br><b>\u300C${jp}\u300D</b>?`,
          visual: glyph(jp, 1.8),
          answerText: pt,
          wrong,
          steps: [{ text: `\u300C${jp}\u300D (${romaji}) significa: "${pt}".` }],
          speakAnswer: jp,
          speakAnswerLang: "ja-JP",
          tier
        };
      } else {
        const wrong = JP_AISATSU.filter((w) => w[0] !== jp).map((w) => w[0]);
        return {
          prompt: `Como se diz em japon\xEAs: <br><b>"${pt}"</b>?`,
          visual: "",
          answerText: jp,
          wrong,
          steps: [{ text: `Diz-se \u300C${jp}\u300D (${romaji}).` }],
          speakAnswer: jp,
          speakAnswerLang: "ja-JP",
          tier
        };
      }
    };
  }
  function jpVerbsGen() {
    return (r, tier = 1) => {
      const [jp, romaji, pt] = pickOf(r, JP_VERBS);
      if (r() < 0.5) {
        const wrong = JP_VERBS.filter((w) => w[2] !== pt).map((w) => w[2]);
        return {
          prompt: `O que significa o verbo: <br><b>\u300C${jp}\u300D</b>?`,
          visual: glyph(jp, 2.4),
          answerText: pt,
          wrong,
          steps: [{ text: `\u300C${jp}\u300D (${romaji}) = verbo "${pt}".` }],
          speakAnswer: jp,
          speakAnswerLang: "ja-JP",
          tier
        };
      } else {
        const wrong = JP_VERBS.filter((w) => w[0] !== jp).map((w) => w[0]);
        return {
          prompt: `Qual \xE9 o verbo em japon\xEAs para: <br><b>"${pt}"</b>?`,
          visual: "",
          answerText: jp,
          wrong,
          steps: [{ text: `O verbo para "${pt}" \xE9 \u300C${jp}\u300D (${romaji}).` }],
          speakAnswer: jp,
          speakAnswerLang: "ja-JP",
          tier
        };
      }
    };
  }
  function jpAntonymsGen() {
    return (r, tier = 1) => {
      const [left, right, tip] = pickOf(r, JP_ANTONYMS);
      const wrong = JP_ANTONYMS.filter((x) => x[1] !== right).map((x) => x[1]);
      return {
        prompt: `Qual \xE9 o oposto (ant\xF4nimo) de: <br><b>${left}</b>?`,
        visual: "",
        answerText: right,
        wrong,
        steps: [{ text: `Par de opostos em japon\xEAs: ${tip}.` }],
        speakAnswer: right.split(" ")[0],
        speakAnswerLang: "ja-JP",
        tier
      };
    };
  }
  function jpParticlesGen() {
    return (r, tier = 1) => {
      const [sent, ans, wrong] = pickOf(r, JP_PARTICLES);
      return {
        prompt: `Complete a frase com a part\xEDcula correta: <br><b>${sent.replace("___", "_____")}</b>`,
        visual: "",
        answerText: ans,
        wrong,
        steps: [{ text: `A frase correta \xE9: ${sent.replace("___", ans)}.` }],
        speakAnswer: ans,
        speakAnswerLang: "ja-JP",
        tier
      };
    };
  }
  function jpCountersGen() {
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
  function jpOnomatopoeiaGen() {
    return (r, tier = 1) => {
      const [onom, pt, wrong] = pickOf(r, JP_ONOMATOPOEIA);
      return {
        prompt: `O que expressa a onomatopeia japonesa: <br><b>\u300C${onom}\u300D</b>?`,
        visual: glyph(onom.split(" ")[0], 2.2),
        answerText: pt,
        wrong,
        steps: [{ text: `\u300C${onom}\u300D representa: "${pt}".` }],
        speakAnswer: onom.split(" ")[0],
        speakAnswerLang: "ja-JP",
        tier
      };
    };
  }
  function jpYojijukugoGen() {
    return (r, tier = 1) => {
      const [yoji, meaning, wrong, tip] = pickOf(r, JP_YOJIJUKUGO);
      if (r() < 0.5) {
        return {
          prompt: `Qual \xE9 o significado da express\xE3o de 4 caracteres (\u56DB\u5B57\u719F\u8A9E): <br><b>\u300C${yoji}\u300D</b>?`,
          visual: glyph(yoji.split(" ")[0], 2),
          answerText: meaning,
          wrong,
          steps: [{ text: `${tip} Significa: "${meaning}".` }],
          speakAnswer: yoji.split(" ")[0],
          speakAnswerLang: "ja-JP",
          tier
        };
      } else {
        const wrongYoji = JP_YOJIJUKUGO.filter((y) => y[0] !== yoji).map((y) => y[0].split(" ")[0]);
        return {
          prompt: `Qual express\xE3o de 4 caracteres (\u56DB\u5B57\u719F\u8A9E) significa: <br><b>"${meaning}"</b>?`,
          visual: "",
          answerText: yoji.split(" ")[0],
          wrong: wrongYoji,
          steps: [{ text: `A express\xE3o correta \xE9 \u300C${yoji}\u300D.` }],
          speakAnswer: yoji.split(" ")[0],
          speakAnswerLang: "ja-JP",
          tier
        };
      }
    };
  }
  function kotowazaGen(pairs) {
    return (r, tier = 1) => {
      const k = pickOf(r, pairs);
      if (tier >= 3 || r() < 0.5) {
        const wrong2 = pairs.filter((x) => x !== k).map((x) => x[0]);
        return {
          prompt: `\u{1F451} Sabedoria Japonesa (\u3053\u3068\u308F\u3056):<br>Qual prov\xE9rbio representa a ideia: <br><b>"${k[1]}"</b>?`,
          visual: "",
          answerText: k[0],
          wrong: wrong2,
          steps: [{ text: `Prov\xE9rbio correto: \u300C${k[0]}\u300D \u2192 ${k[1]} (${k[2]}).` }],
          speakAnswer: k[0],
          speakAnswerLang: "ja-JP",
          tier: 3
        };
      }
      const wrong = pairs.filter((x) => x !== k).map((x) => x[1]);
      return {
        prompt: `O que significa o prov\xE9rbio japon\xEAs: <br><b>\u300C${k[0]}\u300D</b>?`,
        visual: glyph(k[0], 2.2),
        answerText: k[1],
        wrong,
        steps: [{ text: `\u300C${k[0]}\u300D significa: ${k[1]} (${k[2]}).` }],
        speakAnswer: k[0],
        speakAnswerLang: "ja-JP",
        tier: 1
      };
    };
  }
  function ptNextLetterGen(pool) {
    return (r, tier = 1) => {
      if (tier >= 2) {
        const cur2 = pickOf(r, pool.split("").slice(1));
        const i2 = ALFABETO.indexOf(cur2);
        const prev = ALFABETO[i2 - 1];
        const wrong2 = ALFABETO.split("").filter((l) => l !== prev && l !== cur2).slice(0, 8);
        return { prompt: `\u{1F525} Qual letra vem IMEDIATAMENTE ANTES do <b>${cur2}</b>?`, visual: glyph(cur2), answerText: prev, wrong: wrong2, steps: [{ text: `A letra anterior a ${cur2} no alfabeto \xE9 ${prev}.` }], tier: 2 };
      }
      const cur = pickOf(r, pool.split(""));
      const i = ALFABETO.indexOf(cur);
      const next = ALFABETO[i + 1];
      const wrong = ALFABETO.split("").filter((l) => l !== next && l !== cur).slice(0, 8);
      return { prompt: `Qual letra vem depois do ${cur}?`, visual: glyph(cur), answerText: next, wrong, steps: [{ text: `Recite o alfabeto a partir do ${cur}: ${ALFABETO.slice(i, i + 3).split("").join(", ")}\u2026 A pr\xF3xima \xE9 ${next}.` }], tier: 1 };
    };
  }
  function ptSilabaGen(pairs) {
    return (r, tier = 1) => {
      const [w, n] = pickOf(r, pairs);
      if (tier >= 2) {
        const tipos = { 1: "monoss\xEDlaba", 2: "diss\xEDlaba", 3: "triss\xEDlaba", 4: "poliss\xEDlaba" };
        const ans = tipos[n] ?? "poliss\xEDlaba";
        const wrong = Object.values(tipos).filter((t) => t !== ans);
        return {
          prompt: `\u{1F525} A palavra <b>"${w}"</b> tem ${n} s\xEDlaba${n > 1 ? "s" : ""}. Como ela \xE9 classificada?`,
          visual: glyph(w.toUpperCase(), 2.2),
          answerText: ans,
          wrong,
          steps: [{ text: `1 s\xEDlaba = monoss\xEDlaba, 2 = diss\xEDlaba, 3 = triss\xEDlaba, 4 ou mais = poliss\xEDlaba. "${w}" \xE9 ${ans}.` }],
          tier: 2
        };
      }
      const opts = [2, 3, 4].filter((x) => x !== n);
      return { prompt: `Quantas s\xEDlabas tem "${w}"?`, visual: glyph(w.toUpperCase(), 2.4), answerText: String(n), wrong: opts.map(String), steps: [{ text: `Fale devagar batendo palma em cada s\xEDlaba de "${w}": s\xE3o ${n}.` }], tier: 1 };
    };
  }
  function ptOrtoGen(pairs) {
    return (r, tier = 1) => {
      if (tier >= 3) {
        const [item, ans, wrong2] = pickOf(r, PT_CRASE_CONCORDANCIA);
        return {
          prompt: `\u{1F451} Gram\xE1tica & Ortografia Avan\xE7ada: <br><b>${item.replace("___", "_____")}</b>`,
          answerText: ans,
          wrong: wrong2,
          steps: [{ text: `A forma correta \xE9 "${ans}".` }],
          tier: 3
        };
      }
      const [masked, letter] = pickOf(r, pairs);
      const full = masked.replace("_", letter);
      const wrong = ["a", "e", "i", "o", "u", "s", "z", "\xE7", "j", "g"].filter((l) => l !== letter).slice(0, 8);
      return { prompt: `Complete a palavra: ${glyph(masked.replace("_", "__"), 2.6)}`, answerText: letter, wrong, steps: [{ text: `A palavra completa \xE9 "${full}". A letra que falta \xE9 "${letter}".` }], tier: 1 };
    };
  }
  function ptPluralGen(pairs) {
    return (r, tier = 1) => {
      const [s, p] = pickOf(r, pairs);
      const wrong = pairs.filter((x) => x[1] !== p && x[1] !== x[0]).map((x) => x[1]).slice(0, 8);
      return { prompt: `Qual \xE9 o plural de "${s}"?`, answerText: p, wrong, steps: [{ text: `"${s}" vira "${p}" no plural.` }], tier };
    };
  }
  function ptSinAntGen(pairs, kind) {
    return (r, tier = 1) => {
      const [a, b] = pickOf(r, pairs);
      const label = kind === "sin" ? "um sin\xF4nimo de" : "o contr\xE1rio de";
      const wrong = pairs.filter((x) => x[1] !== b).map((x) => x[1]).slice(0, 8);
      return { prompt: `Escolha ${label} "${a}"`, answerText: b, wrong, steps: [{ text: `"${a}" \u2194 "${b}".` }], tier };
    };
  }
  function ptAcentoGen(pairs) {
    return (r, tier = 1) => {
      if (tier >= 2 && r() < 0.5) {
        const ex = [
          ["caf\xE9", "ox\xEDtona"],
          ["sof\xE1", "ox\xEDtona"],
          ["\xE1rvore", "proparox\xEDtona"],
          ["m\xE9dico", "proparox\xEDtona"],
          ["v\xEDrus", "parox\xEDtona"],
          ["f\xE1cil", "parox\xEDtona"],
          ["mesa", "parox\xEDtona"],
          ["\xFAltimo", "proparox\xEDtona"]
        ];
        const [pal, ton] = pickOf(r, ex);
        const wrong2 = ["ox\xEDtona", "parox\xEDtona", "proparox\xEDtona"].filter((x) => x !== ton);
        return {
          prompt: `\u{1F525} A palavra <b>"${pal}"</b> \xE9:`,
          visual: glyph(pal.toUpperCase(), 2.2),
          answerText: ton,
          wrong: wrong2,
          steps: [{ text: `\xDAltima s\xEDlaba forte = ox\xEDtona; pen\xFAltima = parox\xEDtona; antepen\xFAltima = proparox\xEDtona. "${pal}" \xE9 ${ton}.` }],
          tier: 2
        };
      }
      const [ok, bad] = pickOf(r, pairs);
      const wrong = [...bad];
      return { prompt: `Qual est\xE1 escrita corretamente?`, answerText: ok, wrong, steps: [{ text: `A grafia certa \xE9 "${ok}".` }], tier: 1 };
    };
  }
  function ptClasseGen(pairs) {
    const classes = ["substantivo", "verbo", "adjetivo"];
    return (r, tier = 1) => {
      if (tier >= 3 && r() < 0.6) {
        const [frase, ans, wrong2] = pickOf(r, PT_FIGURAS);
        return {
          prompt: `\u{1F451} Figuras de Linguagem: Qual figura aparece em:<br><b>${frase}</b>?`,
          answerText: ans,
          wrong: wrong2,
          steps: [{ text: `A frase expressa ${ans}.` }],
          tier: 3
        };
      }
      const [w, cls] = pickOf(r, pairs);
      const wrong = classes.filter((c) => c !== cls);
      return { prompt: `Qual \xE9 a classe gramatical da palavra "${w}"?`, answerText: cls, wrong, steps: [{ text: `"${w}" \xE9 ${cls === "verbo" ? "uma a\xE7\xE3o" : cls === "substantivo" ? "uma coisa/ser" : "uma caracter\xEDstica"}: ${cls}.` }], tier: 1 };
    };
  }
  var THEMED_CONTEXTS = {
    cores: {
      t2: [
        { prompt: "The sky is ___ on a sunny day.", ans: "blue", steps: "O c\xE9u ensolarado \xE9 azul (blue)." },
        { prompt: "Apples and ripe strawberries are usually ___.", ans: "red", steps: "Ma\xE7\xE3s e morangos s\xE3o vermelhos (red)." },
        { prompt: "Grass in the park and tree leaves are ___.", ans: "green", steps: "A grama e as folhas s\xE3o verdes (green)." },
        { prompt: "Bananas and lemons are bright ___.", ans: "yellow", steps: "Bananas e lim\xF5es s\xE3o amarelos (yellow)." },
        { prompt: "Snow in winter is pure ___.", ans: "white", steps: "A neve \xE9 branca (white)." },
        { prompt: "Carrots and pumpkins are ___.", ans: "orange", steps: "Cenouras e ab\xF3boras s\xE3o laranjas (orange)." },
        { prompt: "Chocolate and tree trunks are ___.", ans: "brown", steps: "Chocolate e troncos de \xE1rvore s\xE3o marrons (brown)." },
        { prompt: "The night sky without stars is dark ___.", ans: "black", steps: "A noite escura \xE9 preta (black)." },
        { prompt: "Flamingos and sweet cotton candy are ___.", ans: "pink", steps: "Flamingos e algod\xE3o doce s\xE3o rosas (pink)." },
        { prompt: "Grapes and lavender flowers can be ___.", ans: "purple", steps: "Uvas e lavanda s\xE3o roxas (purple)." },
        { prompt: "Elephants and storm clouds are ___.", ans: "gray", steps: "Elefantes e nuvens de chuva s\xE3o cinzas (gray)." },
        { prompt: "An Olympic champion wins a ___ medal.", ans: "gold", steps: "O campe\xE3o ol\xEDmpico ganha medalha de ouro (gold)." },
        { prompt: "Second place in a race wins a ___ medal.", ans: "silver", steps: "O segundo lugar ganha medalha de prata (silver)." }
      ],
      t3: [
        { prompt: "\u{1F451} Color Riddle: Mixing <b>yellow</b> and <b>blue</b> creates ___.", ans: "green", steps: "Amarelo (yellow) + Azul (blue) = Verde (green)." },
        { prompt: "\u{1F451} Color Riddle: Mixing <b>red</b> and <b>yellow</b> creates ___.", ans: "orange", steps: "Vermelho (red) + Amarelo (yellow) = Laranja (orange)." },
        { prompt: "\u{1F451} Color Riddle: Mixing <b>red</b> and <b>white</b> creates ___.", ans: "pink", steps: "Vermelho (red) + Branco (white) = Rosa (pink)." },
        { prompt: "\u{1F451} Color Riddle: Mixing <b>red</b> and <b>blue</b> creates ___.", ans: "purple", steps: "Vermelho (red) + Azul (blue) = Roxo (purple)." },
        { prompt: "\u{1F451} Color Riddle: 'I am the color of coffee and chocolate. What color am I?'", ans: "brown", steps: "Chocolate e caf\xE9 s\xE3o marrons (brown)." },
        { prompt: "\u{1F451} Complete: 'She has beautiful ___ eyes that shine like the ocean.'", ans: "blue", steps: "Olhos cor de oceano s\xE3o azuis (blue)." },
        { prompt: "\u{1F451} Complete: 'In the rainbow, between red and yellow, we can see ___.'", ans: "orange", steps: "Entre vermelho e amarelo no arco-\xEDris fica o laranja (orange)." },
        { prompt: "\u{1F451} Complete: 'The bride wore a gorgeous ___ wedding dress.'", ans: "white", steps: "Vestido tradicional de noiva \xE9 branco (white)." }
      ]
    },
    n\u00FAmeros: {
      t2: [
        { prompt: "How many days are in one week? There are ___ days.", ans: "seven", steps: "Uma semana tem 7 (seven) dias." },
        { prompt: "A dog has ___ legs.", ans: "four", steps: "Um cachorro tem 4 (four) patas." },
        { prompt: "You have ___ fingers on one hand.", ans: "five", steps: "Temos 5 (five) dedos em uma m\xE3o." },
        { prompt: "One dozen of eggs means ___ eggs.", ans: "twelve", steps: "Uma d\xFAzia s\xE3o 12 (twelve) ovos." },
        { prompt: "Ten plus five is ___ (10 + 5).", ans: "fifteen", steps: "10 + 5 = 15 (fifteen)." },
        { prompt: "Two times four is ___ (2 \xD7 4).", ans: "eight", steps: "2 \xD7 4 = 8 (eight)." },
        { prompt: "Nine minus six is ___ (9 \u2212 6).", ans: "three", steps: "9 \u2212 6 = 3 (three)." }
      ],
      t3: [
        { prompt: "\u{1F451} Math in English: 'What is twenty minus eight (20 \u2212 8)?'", ans: "twelve", steps: "20 \u2212 8 = 12 (twelve)." },
        { prompt: "\u{1F451} Math in English: 'What is three times five (3 \xD7 5)?'", ans: "fifteen", steps: "3 \xD7 5 = 15 (fifteen)." },
        { prompt: "\u{1F451} Math in English: 'What is ten plus four (10 + 4)?'", ans: "fourteen", steps: "10 + 4 = 14 (fourteen)." },
        { prompt: "\u{1F451} Number Riddle: 'Half of twenty (20 \xF7 2) is ___.'", ans: "ten", steps: "Metade de vinte \xE9 10 (ten)." },
        { prompt: "\u{1F451} Number Riddle: 'How many months are in a year? There are ___ months.'", ans: "twelve", steps: "Um ano tem 12 (twelve) meses." }
      ]
    },
    animais: {
      t2: [
        { prompt: "A friendly animal that barks: 'Woof!' is a ___.", ans: "dog", steps: "O animal que late (barks) \xE9 o cachorro (dog)." },
        { prompt: "A small pet that meows and drinks milk is a ___.", ans: "cat", steps: "O animal que mia (meows) \xE9 o gato (cat)." },
        { prompt: "An animal that has fins and swims in the water is a ___.", ans: "fish", steps: "Quem nada com nadadeiras na \xE1gua \xE9 o peixe (fish)." },
        { prompt: "A colorful animal that can fly and sing in the trees is a ___.", ans: "bird", steps: "Quem voa e canta nas \xE1rvores \xE9 o p\xE1ssaro (bird)." },
        { prompt: "A strong farm animal you can ride is a ___.", ans: "horse", steps: "Animal de montaria \xE9 o cavalo (horse)." },
        { prompt: "An animal on the farm that gives us milk is a ___.", ans: "cow", steps: "Quem d\xE1 leite na fazenda \xE9 a vaca (cow)." },
        { prompt: "A tall animal with a very long neck to eat tree leaves is a ___.", ans: "giraffe", steps: "Animal com pesco\xE7o bem longo \xE9 a girafa (giraffe)." },
        { prompt: "An animal that looks like a horse with black and white stripes is a ___.", ans: "zebra", steps: "Animal com listras pretas e brancas \xE9 a zebra." },
        { prompt: "The powerful king of the jungle is the ___.", ans: "lion", steps: "O rei da selva \xE9 o le\xE3o (lion)." }
      ],
      t3: [
        { prompt: "\u{1F451} Animal Riddle: 'I am the largest animal living in the ocean. Who am I?'", ans: "whale", steps: "O maior mam\xEDfero dos oceanos \xE9 a baleia (whale)." },
        { prompt: "\u{1F451} Animal Riddle: 'I am a fierce predator in the ocean with sharp teeth. Who am I?'", ans: "shark", steps: "O predador com dentes afiados no mar \xE9 o tubar\xE3o (shark)." },
        { prompt: "\u{1F451} Animal Riddle: 'I am the largest land animal and have a long trunk. Who am I?'", ans: "elephant", steps: "O maior animal terrestre com tromba \xE9 o elefante (elephant)." },
        { prompt: "\u{1F451} Animal Riddle: 'I am a bird with fantastic vision that hunts from high in the sky.'", ans: "eagle", steps: "A ave ca\xE7adora de vis\xE3o agu\xE7ada \xE9 a \xE1guia (eagle)." }
      ]
    },
    fam\u00EDlia: {
      t2: [
        { prompt: "My mother's mother is my ___.", ans: "grandmother", steps: "A m\xE3e da minha m\xE3e \xE9 minha av\xF3 (grandmother)." },
        { prompt: "My father's father is my ___.", ans: "grandfather", steps: "O pai do meu pai \xE9 meu av\xF4 (grandfather)." },
        { prompt: "My father's brother is my ___.", ans: "uncle", steps: "O irm\xE3o do meu pai \xE9 meu tio (uncle)." },
        { prompt: "My mother's sister is my ___.", ans: "aunt", steps: "A irm\xE3 da minha m\xE3e \xE9 minha tia (aunt)." },
        { prompt: "My aunt's child is my ___.", ans: "cousin", steps: "O filho da minha tia \xE9 meu primo (cousin)." },
        { prompt: "A very young newborn child is a ___.", ans: "baby", steps: "Um rec\xE9m-nascido \xE9 um beb\xEA (baby)." }
      ],
      t3: [
        { prompt: "\u{1F451} Family Tree: 'If John is Mary's father, Mary is John's ___.'", ans: "daughter", steps: "Se John \xE9 pai de Mary, Mary \xE9 filha (daughter) de John." },
        { prompt: "\u{1F451} Family Tree: 'If Peter is Anna's mother's brother, Peter is Anna's ___.'", ans: "uncle", steps: "O irm\xE3o da m\xE3e de Anna \xE9 o tio (uncle) dela." },
        { prompt: "\u{1F451} Family Tree: 'My brother is my parents' ___.'", ans: "son", steps: "Meu irm\xE3o \xE9 o filho (son) dos meus pais." }
      ]
    },
    escola: {
      t2: [
        { prompt: "I use a ___ to write notes in my notebook.", ans: "pencil", steps: "Usamos l\xE1pis (pencil) ou caneta para escrever." },
        { prompt: "I read an interesting story in my ___.", ans: "book", steps: "Lemos hist\xF3rias em um livro (book)." },
        { prompt: "I put my notebooks and pencil case inside my school ___.", ans: "bag", steps: "Guardamos o material na mochila (bag)." },
        { prompt: "The person who teaches students in the classroom is the ___.", ans: "teacher", steps: "Quem ensina na sala \xE9 o professor (teacher)." },
        { prompt: "Students sit on a ___ in front of their desk.", ans: "chair", steps: "Os alunos sentam na cadeira (chair)." }
      ],
      t3: [
        { prompt: "\u{1F451} School Riddle: 'A quiet room with shelves full of books for studying: ___.'", ans: "library", steps: "A sala cheia de livros de estudo \xE9 a biblioteca (library)." },
        { prompt: "\u{1F451} School Riddle: 'I am a straight tool used for measuring centimeters: ___.'", ans: "ruler", steps: "A ferramenta de medir cent\xEDmetros \xE9 a r\xE9gua (ruler)." },
        { prompt: "\u{1F451} School Riddle: 'A tool with two blades used to cut paper: ___.'", ans: "scissors", steps: "A ferramenta de cortar papel \xE9 a tesoura (scissors)." }
      ]
    },
    comida: {
      t2: [
        { prompt: "A sweet yellow fruit that monkeys love is a ___.", ans: "banana", steps: "A fruta amarela doce \xE9 a banana." },
        { prompt: "A crunchy round fruit that is red or green is an ___.", ans: "apple", steps: "A fruta redonda crocante \xE9 a ma\xE7\xE3 (apple)." },
        { prompt: "A healthy white drink that comes from cows is ___.", ans: "milk", steps: "A bebida branca saud\xE1vel da vaca \xE9 o leite (milk)." },
        { prompt: "A popular Italian food with melted cheese and tomato sauce is ___.", ans: "pizza", steps: "A comida italiana com queijo derretido \xE9 a pizza." },
        { prompt: "We make sandwiches using slices of ___.", ans: "bread", steps: "Fazemos sandu\xEDches com fatias de p\xE3o (bread)." }
      ],
      t3: [
        { prompt: "\u{1F451} Food Riddle: 'I am baked with sugar, flour and eggs for birthday parties: ___.'", ans: "cake", steps: "O doce de anivers\xE1rio assado \xE9 o bolo (cake)." },
        { prompt: "\u{1F451} Food Riddle: 'A red sweet fruit with tiny seeds on the outside: ___.'", ans: "strawberry", steps: "A fruta vermelha com sementinhas por fora \xE9 o morango (strawberry)." },
        { prompt: "\u{1F451} Food Riddle: 'Small purple or green fruits that grow in bunches: ___.'", ans: "grape", steps: "Frutinhas em cachos s\xE3o as uvas (grape)." }
      ]
    },
    verbos: {
      t2: [
        { prompt: "When you are very tired at night, you go to ___.", ans: "sleep", steps: "Quando estamos cansados, vamos dormir (sleep)." },
        { prompt: "When you are hungry, you want to ___ food.", ans: "eat", steps: "Quando estamos com fome, queremos comer (eat)." },
        { prompt: "When you are thirsty, you need to ___ water.", ans: "drink", steps: "Quando temos sede, precisamos beber (drink)." },
        { prompt: "Athletes use their legs to ___ very fast in a race.", ans: "run", steps: "Correr r\xE1pido \xE9 run." },
        { prompt: "In school, we learn how to ___ books and stories.", ans: "read", steps: "Ler livros \xE9 read." }
      ],
      t3: [
        { prompt: "\u{1F451} Complete: 'If you want to know more, you need to ___ hard every day.'", ans: "study", steps: "Estudar com dedica\xE7\xE3o \xE9 study." },
        { prompt: "\u{1F451} Complete: 'Good friends always ___ each other when needed.'", ans: "help", steps: "Ajudar um ao outro \xE9 help." },
        { prompt: "\u{1F451} Complete: 'Please ___ your books and listen carefully.'", ans: "open", steps: "Abrir \xE9 open." }
      ]
    }
  };
  function enVocabGen(pairs, tema) {
    const tKey = tema.toLowerCase();
    const context = THEMED_CONTEXTS[tKey];
    return (r, tier = 1) => {
      if (tier >= 3 && context?.t3?.length && r() < 0.75) {
        const item = pickOf(r, context.t3);
        const wrong2 = pairs.filter((p) => p[0].toLowerCase() !== item.ans.toLowerCase()).map((p) => p[0]);
        const validWrong = wrong2.length >= 3 ? wrong2 : ["blue", "red", "green", "yellow", "orange", "pink"].filter((x) => x !== item.ans);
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
      if (tier >= 2 && context?.t2?.length && r() < 0.75) {
        const item = pickOf(r, context.t2);
        const wrong2 = pairs.filter((p) => p[0].toLowerCase() !== item.ans.toLowerCase()).map((p) => p[0]);
        const validWrong = wrong2.length >= 3 ? wrong2 : ["blue", "red", "green", "yellow", "orange", "pink"].filter((x) => x !== item.ans);
        return {
          prompt: `\u{1F525} Complete a frase: <br><b>${item.prompt.replace("___", "_____")}</b>`,
          answerText: item.ans,
          wrong: validWrong,
          steps: [{ text: item.steps }],
          speakPrompt: item.prompt.replace("___", "blank"),
          speakAnswerLang: "en-US",
          tier: 2
        };
      }
      const [en, pt] = pickOf(r, pairs);
      const tierPill = tier === 3 ? "\u{1F451} N\xEDvel 3: Mestre" : tier === 2 ? "\u{1F525} N\xEDvel 2: Desafio" : "";
      if (r() < 0.5) {
        const wrong2 = pairs.filter((p) => p[0] !== en).map((p) => p[0]);
        const header2 = tierPill ? `${tierPill}<br>` : "";
        return {
          prompt: `${header2}Como se diz <b>"${pt}"</b> em ingl\xEAs? (${tema})`,
          answerText: en,
          wrong: wrong2,
          steps: [{ text: `"${pt}" em ingl\xEAs \xE9 "${en}".` }],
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
  function enPrepGen() {
    return (r, tier = 1) => {
      const [sent, ans, bad] = pickOf(r, EN_PREP);
      return { prompt: sent.replace("___", "_____"), answerText: ans, wrong: bad, steps: [{ text: `A frase completa: "${sent.replace("___", ans)}"` }], speakPrompt: sent.replace("___", "blank"), speakAnswerLang: "en-US", tier };
    };
  }
  function enPastGen() {
    return (r, tier = 1) => {
      const [base, past] = pickOf(r, EN_PAST);
      const wrong = EN_PAST.filter((p) => p[1] !== past).map((p) => p[1]);
      return { prompt: `Qual \xE9 o passado de "${base}"?`, answerText: past, wrong, steps: [{ text: `${base} \u2192 ${past} (passado simples irregular).` }], speakAnswerLang: "en-US", tier };
    };
  }
  function enPhrasalVerbsGen() {
    return (r, tier = 1) => {
      const [sent, ans, wrong] = pickOf(r, EN_PHRASAL_VERBS);
      const question = sent.replace("___", "_____");
      return {
        prompt: `\u{1F525} Phrasal Verb: Complete a frase: <br><b>${question}</b>`,
        answerText: ans,
        wrong,
        steps: [{ text: `Phrasal verb correto: "${sent.replace("___", ans)}"` }],
        speakPrompt: sent.replace("___", "blank"),
        speakAnswerLang: "en-US",
        tier: 2
      };
    };
  }
  function enIdiomsGen() {
    return (r, tier = 1) => {
      const [sent, ans, wrong] = pickOf(r, EN_IDIOMS);
      const question = sent.replace("___", "_____");
      return {
        prompt: `\u{1F451} Express\xE3o Idiom\xE1tica / Situa\xE7\xE3o Real: <br><b>${question}</b>`,
        answerText: ans,
        wrong,
        steps: [{ text: `Express\xE3o idiom\xE1tica completa: "${sent.replace("___", ans)}"` }],
        speakPrompt: sent.replace("___", "blank"),
        speakAnswerLang: "en-US",
        tier: 3
      };
    };
  }
  var KOKU_TOPICS = {
    1: {
      1: [
        { id: "k1_hira1", name: "Hiragana\uFF1A\u3042\u301C\u3057 (1-12)", gen: jpReadGen(HIRAGANA.slice(0, 12)) },
        { id: "k1_hira2", name: "Hiragana\uFF1A\u3059\u301C\u306E (13-24)", gen: jpReadGen(HIRAGANA.slice(12, 24)) },
        { id: "k1_hira3", name: "Hiragana\uFF1A\u306F\u301C\u3081 (25-35)", gen: jpReadGen(HIRAGANA.slice(24, 35)) },
        { id: "k1_hira4", name: "Hiragana\uFF1A\u3082\u301C\u3093 (36-46)", gen: jpReadGen(HIRAGANA.slice(35, 46)) },
        { id: "k1_hira_words", name: "Palavras Simples em Hiragana", gen: jpHiraWordsGen(JP_HIRA_WORDS_1) }
      ],
      2: [
        { id: "k1_dakuten", name: "Hiragana com Dakuten (\u304C\u301C\u307D)", gen: jpReadGen(JP_DAKUTEN) },
        { id: "k1_yoon", name: "Sons Combinados (\u304D\u3083\u301C\u3061\u3087)", gen: jpReadGen(JP_YOON) },
        { id: "k1_aisatsu", name: "Cumprimentos Di\xE1rios (Aisatsu)", gen: jpAisatsuGen() },
        { id: "k1_hira_words2", name: "Palavras do Cotidiano", gen: jpHiraWordsGen(JP_HIRA_WORDS_2) }
      ],
      3: [
        { id: "k1_kanji_nature", name: "Primeiros Kanji (\u5C71\u30FB\u5DDD\u30FB\u6728\u30FB\u65E5\u30FB\u6708)", gen: jpReadGen(KANJI_NATURE.slice(0, 8)) },
        { id: "k1_particles", name: "Part\xEDculas B\xE1sicas (\u306F\u30FB\u3092\u30FB\u306B\u30FB\u3067)", gen: jpParticlesGen() },
        { id: "k1_master", name: "Desafio de Leitura 1\xBA ano", gen: jpHiraWordsGen([...JP_HIRA_WORDS_1, ...JP_HIRA_WORDS_2]) }
      ]
    },
    2: {
      1: [
        { id: "k2_kata1", name: "Katakana\uFF1A\u30A2\u301C\u30B7 (1-12)", gen: jpReadGen(KATAKANA.slice(0, 12)) },
        { id: "k2_kata2", name: "Katakana\uFF1A\u30B9\u301C\u30CE (13-24)", gen: jpReadGen(KATAKANA.slice(12, 24)) },
        { id: "k2_kata3", name: "Katakana\uFF1A\u30CF\u301C\u30E1 (25-35)", gen: jpReadGen(KATAKANA.slice(24, 35)) },
        { id: "k2_kata4", name: "Katakana\uFF1A\u30E2\u301C\u30F3 (36-46)", gen: jpReadGen(KATAKANA.slice(35, 46)) },
        { id: "k2_kata_words", name: "Palavras em Katakana (\u30D1\u30F3, \u30C6\u30EC\u30D3)", gen: jpKataWordsGen() }
      ],
      2: [
        { id: "k2_kanji_num", name: "Kanji dos N\xFAmeros (\u4E00\u301C\u5341, \u767E, \u5343, \u4E07)", gen: jpReadGen(KANJI_NUM) },
        { id: "k2_counters", name: "Contagem e Unidades (1\u3064, 2\u4EBA, 1\u672C)", gen: jpCountersGen() },
        { id: "k2_kanji_nature", name: "Kanji dos Animais e Natureza", gen: jpReadGen(KANJI_NATURE) }
      ],
      3: [
        { id: "k2_particles", name: "Part\xEDculas e Frases Curtas", gen: jpParticlesGen() },
        { id: "k2_aisatsu", name: "Di\xE1logos e Express\xF5es Cotidianas", gen: jpAisatsuGen() },
        { id: "k2_master", name: "Desafio Katakana & Kanji", gen: jpKataWordsGen() }
      ]
    },
    3: {
      1: [
        { id: "k3_nature", name: "Kanji da Natureza (\u5C71 \u5DDD \u6728 \u68EE \u82B1)", gen: jpReadGen(KANJI_NATURE.slice(0, 8)) },
        { id: "k3_animals", name: "Kanji dos Animais (\u72AC \u732B \u9B5A \u9CE5)", gen: jpReadGen(KANJI_NATURE.slice(7, 14)) }
      ],
      2: [
        { id: "k3_weather", name: "Kanji do Clima (\u96E8 \u96EA \u98A8 \u96F2 \u661F \u96F7)", gen: jpReadGen(KANJI_WEATHER) },
        { id: "k3_time_days", name: "Dias da Semana e Tempo (\u6708\u706B\u6C34\u6728\u91D1\u571F\u65E5)", gen: jpReadGen(KANJI_TIME.slice(0, 7)) }
      ],
      3: [
        { id: "k3_antonyms", name: "Ant\xF4nimos em Japon\xEAs (\u5927\u304D\u3044\u2194\u5C0F\u3055\u3044)", gen: jpAntonymsGen() },
        { id: "k3_particles", name: "Part\xEDculas Contextuais", gen: jpParticlesGen() }
      ]
    },
    4: {
      1: [
        { id: "k4_school", name: "Palavras da Escola (\u5B66\u6821 \u5148\u751F \u6559\u5BA4)", gen: jpReadGen(KANJI_SCHOOL.slice(0, 8)) },
        { id: "k4_study", name: "Objetos de Estudo (\u672C \u9ED2\u677F \u5BBF\u984C \u8A66\u9A13)", gen: jpReadGen(KANJI_SCHOOL.slice(8, 15)) }
      ],
      2: [
        { id: "k4_verbs", name: "Verbos em Japon\xEAs (\u98DF\u3079\u308B \u98F2\u3080 \u884C\u304F \u898B\u308B)", gen: jpVerbsGen() },
        { id: "k4_particles", name: "Part\xEDculas com Verbos", gen: jpParticlesGen() }
      ],
      3: [
        { id: "k4_antonyms", name: "Ant\xF4nimos e Opostos", gen: jpAntonymsGen() },
        { id: "k4_sentences", name: "Constru\xE7\xE3o de Frases Complexas", gen: jpParticlesGen() }
      ]
    },
    5: {
      1: [
        { id: "k5_time", name: "Palavras do Tempo (\u4ECA\u65E5 \u660E\u65E5 \u6BCE\u65E5 \u9031\u9593)", gen: jpReadGen(KANJI_TIME) },
        { id: "k5_hours", name: "Hor\xE1rios e Per\xEDodos (\u671D \u663C \u591C \u534A\u5206)", gen: jpReadGen(KANJI_TIME.slice(4, 10)) }
      ],
      2: [
        { id: "k5_onomatopoeia", name: "Onomatopeias Japonesas (\u30C9\u30AD\u30C9\u30AD, \u30EF\u30AF\u30EF\u30AF)", gen: jpOnomatopoeiaGen() },
        { id: "k5_aisatsu", name: "Express\xF5es e Di\xE1logos Avan\xE7ados", gen: jpAisatsuGen() }
      ],
      3: [
        { id: "k5_city", name: "Kanji da Cidade (\u99C5 \u8ECA \u96FB\u8A71 \u75C5\u9662)", gen: jpReadGen(KANJI_SCHOOL) },
        { id: "k5_particles", name: "Gram\xE1tica e Part\xEDculas", gen: jpParticlesGen() }
      ]
    },
    6: {
      1: [
        { id: "k6_kanji_adv", name: "Kanji Avan\xE7ado e Leitura Combinada", gen: jpReadGen([...KANJI_SCHOOL, ...KANJI_TIME]) },
        { id: "k6_culture", name: "Cultura e Express\xF5es Japonesas", gen: jpAisatsuGen() }
      ],
      2: [
        { id: "k6_yojijukugo", name: "Yojijukugo (\u5341\u4EBA\u5341\u8272, \u4E00\u77F3\u4E8C\u9CE5, \u65E5\u9032\u6708\u6B69)", gen: jpYojijukugoGen() },
        { id: "k6_antonyms", name: "Ant\xF4nimos e Express\xF5es", gen: jpAntonymsGen() }
      ],
      3: [
        { id: "k6_kotowaza", name: "Prov\xE9rbios Japoneses (\u3053\u3068\u308F\u3056: \u6025\u304C\u3070\u56DE\u308C)", gen: kotowazaGen(KOTOWAZA) },
        { id: "k6_master_review", name: "Desafio Geral Mestre Kokugo", gen: kotowazaGen(KOTOWAZA) }
      ]
    }
  };
  var PORT_TOPICS = {
    1: [
      { id: "pt1_alfa", name: "O alfabeto", gen: ptNextLetterGen(ALFABETO.slice(0, 25)) }
    ],
    2: [
      { id: "pt2_silaba", name: "S\xEDlabas", gen: ptSilabaGen(SILABAS) }
    ],
    3: [
      { id: "pt3_orto", name: "Complete a palavra", gen: ptOrtoGen(ORTOGRAFIA) }
    ],
    4: [
      { id: "pt4_plural", name: "Plurais", gen: ptPluralGen(PLURAIS) }
    ],
    5: [
      { id: "pt5_sino", name: "Sin\xF4nimos", gen: ptSinAntGen(SINONIMOS, "sin") },
      { id: "pt5_acento", name: "Acentua\xE7\xE3o", gen: ptAcentoGen(ACENTUACAO) }
    ],
    6: [
      { id: "pt6_classe", name: "Classes de palavras", gen: ptClasseGen(CLASSES) },
      { id: "pt6_ant", name: "Ant\xF4nimos", gen: ptSinAntGen(ANTONIMOS, "ant") }
    ]
  };
  var ENGL_TOPICS = {
    1: {
      1: [
        { id: "en1_c1", name: "Colors (Cores 1-15)", gen: enVocabGen(EN_COLORS.slice(0, 15), "cores") },
        { id: "en1_c2", name: "Colors (Cores 16-30)", gen: enVocabGen(EN_COLORS.slice(15, 30), "cores") },
        { id: "en1_n1", name: "Numbers (N\xFAmeros 1-15)", gen: enVocabGen(EN_NUMBERS.slice(0, 15), "n\xFAmeros") },
        { id: "en1_a1", name: "Animals (Animais 1-15)", gen: enVocabGen(EN_ANIMALS.slice(0, 15), "animais") },
        { id: "en1_fd1", name: "Food & Drinks (Comidas)", gen: enVocabGen(EN_FOOD, "comida") }
      ],
      2: [
        { id: "en1_f1", name: "Family & People (Fam\xEDlia)", gen: enVocabGen(EN_FAMILY, "fam\xEDlia") },
        { id: "en1_s1", name: "School Objects (Escola)", gen: enVocabGen(EN_SCHOOL, "escola") },
        { id: "en1_v1", name: "Action Verbs (Verbos de A\xE7\xE3o)", gen: enVocabGen(EN_VERBS.slice(0, 15), "verbos") },
        { id: "en1_d1", name: "Days & Time (Dias e Tempo)", gen: enVocabGen(EN_DAYS, "dias") },
        { id: "en1_prep", name: "Prepositions (Preposi\xE7\xF5es)", gen: enPrepGen() }
      ],
      3: [
        { id: "en1_past", name: "Past Tense (Passado Simples)", gen: enPastGen() },
        { id: "en1_phrasal", name: "Phrasal Verbs (Verbos com Preposi\xE7\xE3o)", gen: enPhrasalVerbsGen() },
        { id: "en1_idioms", name: "Idioms & Real Expressions (Express\xF5es Reais)", gen: enIdiomsGen() },
        { id: "en1_rev", name: "General English Mastery (Desafio Mestre)", gen: enVocabGen([...EN_FOOD, ...EN_ANIMALS], "comida") }
      ]
    },
    2: {
      1: [
        { id: "en2_a1", name: "Animals & Nature (Animais)", gen: enVocabGen(EN_ANIMALS, "animais") },
        { id: "en2_fd1", name: "Food & Snacks (Comidas)", gen: enVocabGen(EN_FOOD, "comida") },
        { id: "en2_n2", name: "Numbers 1-30 (N\xFAmeros)", gen: enVocabGen(EN_NUMBERS, "n\xFAmeros") }
      ],
      2: [
        { id: "en2_s1", name: "School & Classroom (Escola)", gen: enVocabGen(EN_SCHOOL, "escola") },
        { id: "en2_f1", name: "Family & Relatives (Fam\xEDlia)", gen: enVocabGen(EN_FAMILY, "fam\xEDlia") },
        { id: "en2_prep", name: "Preposi\xE7\xF5es de Lugar", gen: enPrepGen() }
      ],
      3: [
        { id: "en2_v1", name: "Action Verbs (Verbos)", gen: enVocabGen(EN_VERBS, "verbos") },
        { id: "en2_past", name: "Past Tense (Passado)", gen: enPastGen() },
        { id: "en2_idioms", name: "Idioms & Expressions", gen: enIdiomsGen() }
      ]
    },
    3: {
      1: [
        { id: "en3_v1", name: "Verbos do Dia a Dia", gen: enVocabGen(EN_VERBS.slice(0, 15), "verbos") },
        { id: "en3_d1", name: "Dias da Semana e Hor\xE1rios", gen: enVocabGen(EN_DAYS, "dias") }
      ],
      2: [
        { id: "en3_prep", name: "Preposi\xE7\xF5es em Frases", gen: enPrepGen() },
        { id: "en3_food_fam", name: "Food & Family Challenge", gen: enVocabGen([...EN_FOOD.slice(0, 10), ...EN_FAMILY.slice(0, 10)], "comida") }
      ],
      3: [
        { id: "en3_past", name: "Passado Simples Irregular", gen: enPastGen() },
        { id: "en3_phrasal", name: "Phrasal Verbs Intermedi\xE1rios", gen: enPhrasalVerbsGen() }
      ]
    },
    4: {
      1: [
        { id: "en4_v1", name: "Verbos 1-20", gen: enVocabGen(EN_VERBS.slice(0, 20), "verbos") },
        { id: "en4_prep", name: "Preposi\xE7\xF5es", gen: enPrepGen() }
      ],
      2: [
        { id: "en4_past", name: "Passado Simples", gen: enPastGen() },
        { id: "en4_phrasal", name: "Phrasal Verbs", gen: enPhrasalVerbsGen() }
      ],
      3: [
        { id: "en4_idioms", name: "Express\xF5es e Di\xE1logos Reais", gen: enIdiomsGen() },
        { id: "en4_rev", name: "Revis\xE3o Geral e Vocabul\xE1rio", gen: enVocabGen([...EN_SCHOOL, ...EN_FOOD], "escola") }
      ]
    },
    5: {
      1: [
        { id: "en5_prep", name: "Preposi\xE7\xF5es Avan\xE7adas", gen: enPrepGen() },
        { id: "en5_dias1", name: "Dias, Meses e Hor\xE1rios", gen: enVocabGen(EN_DAYS, "tempo") }
      ],
      2: [
        { id: "en5_past", name: "Passado Simples Irregular", gen: enPastGen() },
        { id: "en5_phrasal", name: "Phrasal Verbs Avan\xE7ados", gen: enPhrasalVerbsGen() }
      ],
      3: [
        { id: "en5_idioms", name: "Express\xF5es Idiom\xE1ticas", gen: enIdiomsGen() },
        { id: "en5_master", name: "Desafio de Flu\xEAncia", gen: enPhrasalVerbsGen() }
      ]
    },
    6: {
      1: [
        { id: "en6_prep", name: "Preposi\xE7\xF5es Completas", gen: enPrepGen() },
        { id: "en6_past", name: "Passado Irregular", gen: enPastGen() }
      ],
      2: [
        { id: "en6_phrasal", name: "Phrasal Verbs", gen: enPhrasalVerbsGen() },
        { id: "en6_review1", name: "Revis\xE3o Geral 1", gen: enVocabGen([...EN_FOOD.slice(0, 10), ...EN_FAMILY.slice(0, 10)], "revis\xE3o") }
      ],
      3: [
        { id: "en6_idioms", name: "Idioms & Express\xF5es Nativas", gen: enIdiomsGen() },
        { id: "en6_review2", name: "Revis\xE3o Geral 2", gen: enVocabGen([...EN_SCHOOL.slice(0, 10), ...EN_ANIMALS.slice(0, 10)], "revis\xE3o") }
      ]
    }
  };
  var cachedVoices = [];
  if (typeof window !== "undefined" && window.speechSynthesis) {
    const loadVoices = () => {
      cachedVoices = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
  function pickVoice(lang) {
    const list = cachedVoices.length ? cachedVoices : window.speechSynthesis?.getVoices() ?? [];
    const base = lang.split("-")[0];
    const pool = list.filter((v) => v.lang === lang).length ? list.filter((v) => v.lang === lang) : list.filter((v) => v.lang.startsWith(base));
    const preferred = ["Google", "Natural", "Online", "Microsoft", "Neural"];
    return pool.find((v) => !v.localService && preferred.some((n) => v.name.includes(n))) ?? pool.find((v) => !v.localService) ?? pool[0];
  }
  var API_BASE = "http://127.0.0.1:9000";
  var lastAudio = null;
  function speakBrowser(text, lang) {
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
  var voiceStatusListener = null;
  function onVoiceStatusChange(cb) {
    voiceStatusListener = cb;
  }
  var audioCache = /* @__PURE__ */ new Map();
  var voiceMode = "online";
  async function speak(text, lang = "en-US") {
    try {
      if (lastAudio) {
        lastAudio.pause();
        lastAudio = null;
      }
      const cacheKey = `${lang}:${text}`;
      if (audioCache.has(cacheKey)) {
        const blob = audioCache.get(cacheKey);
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
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const res = await fetch(`${API_BASE}/api/tts?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(text)}`);
          if (res.ok) {
            const blob = await res.blob();
            audioCache.set(cacheKey, blob);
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
          if (attempt === 0) await new Promise((r) => setTimeout(r, 200 * Math.pow(2, attempt)));
          continue;
        }
      }
    } catch (e) {
      console.debug("TTS fallback triggered:", e instanceof Error ? e.message : String(e));
    }
    if (voiceMode !== "fallback") {
      voiceMode = "fallback";
      voiceStatusListener?.("fallback");
    }
    speakBrowser(text, lang);
  }
  var SUBJECTS = [
    { id: "math", label: "Matem\xE1tica", jp: "\u7B97\u6570", icon: "\u{1F522}", topics: TOPICS, qpp: 50, prefix: "" },
    { id: "koku", label: "Kokugo", jp: "\u56FD\u8A9E", icon: "\u{1F201}", topics: KOKU_TOPICS, qpp: 20, prefix: "k" },
    { id: "port", label: "Portugu\xEAs", jp: "\u30DD\u30EB\u30C8\u30AC\u30EB\u8A9E", icon: "\u{1F1E7}\u{1F1F7}", topics: PORT_TOPICS, qpp: 20, prefix: "t" },
    { id: "engl", label: "Ingl\xEAs", jp: "\u82F1\u8A9E", icon: "\u{1F1FA}\u{1F1F8}", topics: ENGL_TOPICS, qpp: 20, prefix: "e" }
  ];
  function getTopicsForGrade(topicsDef, grade, tier) {
    const g = topicsDef[grade];
    if (!g) return [];
    if (Array.isArray(g)) return g;
    return g[tier] ?? g[1] ?? [];
  }
  function getAllTopicsFromSubject(s) {
    const result = [];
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
  var PHASE_CACHE = /* @__PURE__ */ new Map();
  function buildPhases(subject, tier = 1) {
    const cacheKey = `${subject}_t${tier}`;
    const cached = PHASE_CACHE.get(cacheKey);
    if (cached) return cached;
    const def = SUBJECTS.find((s) => s.id === subject) ?? SUBJECTS[0];
    const phases = [];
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
          problems: [],
          // geradas sob demanda em ensureProblems()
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
  function generateProblems(phase, topic, qppTarget, tier = 1) {
    let seed = 0;
    for (let i = 0; i < phase.id.length; i++) seed = seed * 31 + phase.id.charCodeAt(i) >>> 0;
    const rnd = mulberry32(seed);
    const seen = /* @__PURE__ */ new Set();
    const problems = [];
    const MAX_COLLISIONS = 80;
    let collisions = 0;
    while (problems.length < qppTarget && collisions < MAX_COLLISIONS) {
      const core = topic.gen(rnd, tier);
      const key = `${core.prompt}:${core.answerText ?? core.answer}`;
      if (seen.has(key)) {
        collisions++;
        continue;
      }
      seen.add(key);
      collisions = 0;
      let choices;
      let answerText = core.answerText;
      if (core.answerText) {
        choices = mkTextChoices(rnd, core.answerText, core.wrong ?? []);
      } else {
        const ans = core.answer ?? 0;
        choices = mkChoices(rnd, ans, Math.max(2, Math.round(Math.abs(ans) * 0.1)));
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
  function ensureProblems(phase) {
    if (!phase.problems.length && phase.topic) {
      generateProblems(phase, phase.topic, phase.qppTarget ?? phase.qpp, phase.tier);
    }
    return phase.problems;
  }
  var NAME_BY_TOPIC = Object.fromEntries(
    SUBJECTS.flatMap((s) => getAllTopicsFromSubject(s).map((t) => [t.id, t.name]))
  );
  function topicName(id) {
    return NAME_BY_TOPIC[id] ?? id;
  }

  // src/speechModule.ts
  var SpeechRecognizer = class {
    recognition;
    isListening = false;
    results = [];
    onResult;
    onError;
    onEnd;
    constructor(config) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        throw new Error("Speech Recognition API n\xE3o est\xE1 dispon\xEDvel neste navegador");
      }
      this.recognition = new SpeechRecognition();
      this.recognition.lang = config.language;
      this.recognition.continuous = config.continuous ?? false;
      this.recognition.interimResults = config.interimResults ?? true;
      this.recognition.maxAlternatives = config.maxAlternatives ?? 1;
      this.setupEventListeners();
    }
    setupEventListeners() {
      this.recognition.onstart = () => {
        this.isListening = true;
        console.log("\u{1F3A4} Grava\xE7\xE3o iniciada...");
      };
      this.recognition.onresult = (event) => {
        this.results = [];
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          const confidence = event.results[i][0].confidence;
          const isFinal = event.results[i].isFinal;
          this.results.push({ transcript, confidence, isFinal });
          if (isFinal) {
            this.onResult?.({ transcript, confidence, isFinal });
          }
        }
      };
      this.recognition.onerror = (event) => {
        const errorMessages = {
          "no-speech": "Nenhuma fala detectada. Tente novamente.",
          "audio-capture": "Nenhum microfone dispon\xEDvel.",
          "not-allowed": "Permiss\xE3o de microfone negada. Autorize o microfone nas configura\xE7\xF5es do navegador para praticar a fala.",
          "service-not-allowed": "O navegador bloqueou o acesso ao microfone.",
          "network": "Erro de rede.",
          "aborted": "Reconhecimento abortado."
        };
        const error = errorMessages[event.error] || `Erro: ${event.error}`;
        this.onError?.(error);
        console.error("\u274C Erro de reconhecimento:", error);
      };
      this.recognition.onend = () => {
        this.isListening = false;
        this.onEnd?.();
        console.log("\u{1F507} Grava\xE7\xE3o finalizada");
      };
    }
    start() {
      if (!this.isListening) {
        this.results = [];
        this.recognition.start();
      }
    }
    stop() {
      if (this.isListening) {
        this.recognition.stop();
      }
    }
    abort() {
      this.recognition.abort();
      this.isListening = false;
    }
    getResults() {
      return this.results;
    }
    getFinalTranscript() {
      return this.results.filter((r) => r.isFinal).map((r) => r.transcript).join(" ");
    }
    setResultCallback(callback) {
      this.onResult = callback;
    }
    setErrorCallback(callback) {
      this.onError = callback;
    }
    setEndCallback(callback) {
      this.onEnd = callback;
    }
  };

  // src/pronunciationDetector.ts
  var PHONETIC_SIMILARITIES = {
    "en-US": {
      "th": ["s", "f"],
      "v": ["b", "f"],
      "l": ["r"],
      "sh": ["ch", "s"],
      "z": ["s"],
      "ng": ["n"]
    },
    "pt-BR": {
      "lh": ["li"],
      "nh": ["ni"],
      "ch": ["sh"],
      "j": ["zh", "sh"],
      "s": ["z", "ss"],
      "r": ["rr", "hr"]
    },
    "ja-JP": {
      "\u3089": ["\u3060"],
      "\u3055": ["\u3057\u3083"],
      "\u305F": ["\u3060"],
      "\u304B": ["\u304C"],
      "\u3071": ["\u3070"]
    }
  };
  var levenshteinDistance = (str1, str2) => {
    const track = Array(str2.length + 1).fill(0).map(() => Array(str1.length + 1).fill(0));
    for (let i = 0; i <= str1.length; i += 1) {
      track[0][i] = i;
    }
    for (let j = 0; j <= str2.length; j += 1) {
      track[j][0] = j;
    }
    for (let j = 1; j <= str2.length; j += 1) {
      for (let i = 1; i <= str1.length; i += 1) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        track[j][i] = Math.min(
          track[j][i - 1] + 1,
          track[j - 1][i] + 1,
          track[j - 1][i - 1] + indicator
        );
      }
    }
    return track[str2.length][str1.length];
  };
  var calculateSimilarity = (str1, str2) => {
    const distance = levenshteinDistance(str1.toLowerCase(), str2.toLowerCase());
    const maxLength = Math.max(str1.length, str2.length);
    return Math.round((maxLength - distance) / maxLength * 100);
  };
  var isPhonematicallyClose = (word1, word2, language) => {
    const lang = language;
    const similarities = PHONETIC_SIMILARITIES[lang] || {};
    const lowerWord1 = word1.toLowerCase();
    const lowerWord2 = word2.toLowerCase();
    for (const [key, value] of Object.entries(similarities)) {
      if (lowerWord1.includes(key)) {
        for (const sim of value) {
          if (lowerWord2.includes(sim)) return true;
        }
      }
    }
    return false;
  };
  var classifyError = (expected, actual) => {
    const exp = expected.toLowerCase();
    const act = actual.toLowerCase();
    if (act.length < exp.length && exp.includes(act)) {
      return "omission";
    }
    if (act.length > exp.length && act.includes(exp)) {
      return "insertion";
    }
    if (act.length === exp.length) {
      return "substitution";
    }
    if (act.length === exp.length && act[0] === exp[1] && act[1] === exp[0]) {
      return "transposition";
    }
    return "substitution";
  };
  var determineSeverity = (similarity, errorType, language, expected, actual) => {
    if (similarity > 85) {
      return "minor";
    }
    if (isPhonematicallyClose(expected, actual, language) || similarity > 70) {
      return "moderate";
    }
    return "critical";
  };
  var PronunciationDetector = class {
    language;
    constructor(language) {
      this.language = language;
    }
    /**
     * Analisar pronunciação completa (frase inteira)
     */
    analyze(expected, actual) {
      const expectedWords = expected.split(/\s+/).filter((w) => w.length > 0);
      const actualWords = actual.split(/\s+/).filter((w) => w.length > 0);
      const errors = [];
      const phoneticallyClose = [];
      let correctWords = 0;
      const maxWords = Math.max(expectedWords.length, actualWords.length);
      for (let i = 0; i < maxWords; i++) {
        const exp = expectedWords[i] || "";
        const act = actualWords[i] || "";
        if (!exp && act) {
          errors.push({
            word: act,
            expected: "(nada)",
            actual: act,
            errorType: "insertion",
            severity: "moderate",
            position: i,
            confidence: 95
          });
        } else if (exp && !act) {
          errors.push({
            word: exp,
            expected: exp,
            actual: "(omitido)",
            errorType: "omission",
            severity: "critical",
            position: i,
            confidence: 95
          });
        } else if (exp && act) {
          const similarity = calculateSimilarity(exp, act);
          if (similarity === 100) {
            correctWords++;
          } else if (similarity >= 60) {
            const errorType = classifyError(exp, act);
            const severity = determineSeverity(
              similarity,
              errorType,
              this.language,
              exp,
              act
            );
            errors.push({
              word: exp,
              expected: exp,
              actual: act,
              errorType,
              severity,
              position: i,
              confidence: similarity
            });
            if (isPhonematicallyClose(exp, act, this.language)) {
              phoneticallyClose.push(`${exp} \u2248 ${act}`);
            }
          }
        }
      }
      const accuracyPercent = Math.round(correctWords / maxWords * 100);
      return {
        totalWords: maxWords,
        correctWords,
        errorCount: errors.length,
        accuracyPercent: isNaN(accuracyPercent) ? 0 : accuracyPercent,
        errors,
        phoneticallyClose,
        suggestions: this.generateSuggestions(errors, expectedWords, actualWords),
        overallSeverity: this.getOverallSeverity(errors, accuracyPercent)
      };
    }
    /**
     * Gerar sugestões de melhoria
     */
    generateSuggestions(errors, expectedWords, actualWords) {
      const suggestions = [];
      if (errors.length === 0) {
        suggestions.push("\u2705 Perfeito! Sua pron\xFAncia est\xE1 excelente!");
        return suggestions;
      }
      const byType = {
        substitution: errors.filter((e) => e.errorType === "substitution"),
        omission: errors.filter((e) => e.errorType === "omission"),
        insertion: errors.filter((e) => e.errorType === "insertion"),
        transposition: errors.filter((e) => e.errorType === "transposition")
      };
      if (byType.substitution.length > 0) {
        suggestions.push(
          `\u26A0\uFE0F Voc\xEA substituiu ${byType.substitution.length} som(ns). Tente ouvir com mais aten\xE7\xE3o.`
        );
      }
      if (byType.omission.length > 0) {
        suggestions.push(
          `\u26A0\uFE0F Voc\xEA pulou ${byType.omission.length} palavra(s). Leia mais lentamente.`
        );
      }
      if (byType.insertion.length > 0) {
        suggestions.push(
          `\u26A0\uFE0F Voc\xEA adicionou ${byType.insertion.length} som(ns) extra(s). Concentre-se.`
        );
      }
      const totalWords = expectedWords.length;
      const accuracy = Math.round((1 - errors.length / totalWords) * 100);
      if (accuracy >= 80) {
        suggestions.push(
          "\u{1F389} Muito bom! Voc\xEA est\xE1 no caminho certo. Continue praticando!"
        );
      } else if (accuracy >= 60) {
        suggestions.push(
          "\u{1F4AA} Bom esfor\xE7o! Pratique os sons mais desafiadores isoladamente."
        );
      } else {
        suggestions.push(
          "\u{1F4D6} Tente ler o texto na velocidade natural primeira, depois repita mais devagar."
        );
      }
      return suggestions;
    }
    /**
     * Determinar severidade geral
     */
    getOverallSeverity(errors, accuracyPercent) {
      if (accuracyPercent === 100) return "excellent";
      if (accuracyPercent >= 80) return "good";
      if (accuracyPercent >= 60) return "needs-work";
      return "poor";
    }
    /**
     * Obter detalhes de um erro específico
     */
    getErrorExplanation(error) {
      const explanations = {
        substitution: `Voc\xEA disse "${error.actual}" em vez de "${error.expected}". O som \xE9 diferente.`,
        omission: `Voc\xEA omitiu a palavra "${error.expected}".`,
        insertion: `Voc\xEA adicionou "${error.actual}" que n\xE3o deveria estar l\xE1.`,
        transposition: `Voc\xEA trocou a ordem dos sons em "${error.expected}".`
      };
      return explanations[error.errorType] || "Erro de pron\xFAncia detectado.";
    }
  };

  // src/app.ts
  var voiceFallbackToastShown = false;
  function showVoiceFallbackToast() {
    if (voiceFallbackToastShown) return;
    voiceFallbackToastShown = true;
    const el = document.createElement("div");
    el.className = "voice-fallback-toast";
    el.textContent = "\u{1F508} Voz online indispon\xEDvel \u2014 usando a voz do sistema. Rode o servidor (iniciar_servidor) para a voz completa.";
    document.body.appendChild(el);
    setTimeout(() => {
      el.classList.add("voice-fallback-toast-out");
      setTimeout(() => el.remove(), 400);
    }, 6e3);
  }
  onVoiceStatusChange((status) => {
    if (status === "fallback") showVoiceFallbackToast();
  });
  var YT_SEED = [
    { id: "MEmU-VGM62M", label: "\u{1F430} Turma da M\xF4nica \u2014 maratona" },
    { id: "8b8MX2TpCaQ", label: "\u{1F3A9} Bita e os Animais" },
    { id: "4mJPGnmASG8", label: "\u{1F3B5} Mundo Bita \u2014 60 min" }
  ];
  var YT_LEGACY_BAD = ["m6lQ_55u6Q0", "3Q8xYk6Q74g", "gB_bIq04zD0", "8W2gSj8Z8L8", "rK2qU_Vj_hU"];
  var REG_KEY = "shougaku_profiles_v1";
  var LEGACY_KEY = "shougaku_math_v1";
  var progKey = (id) => `shougaku_prog_${id}`;
  var todayKey = () => {
    const d = /* @__PURE__ */ new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  function dateKeyOf(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function addDaysKey(key, days) {
    const [y, m, d] = key.split("-").map(Number);
    const dt = new Date(y, m - 1, d + days);
    return dateKeyOf(dt);
  }
  function loadRegistry() {
    try {
      const raw = localStorage.getItem(REG_KEY);
      if (raw) {
        const reg2 = JSON.parse(raw);
        if (reg2.profiles?.length) {
          reg2.goals ??= {};
          reg2.autoGoals ??= {};
          if (!reg2.profiles.some((p) => p.admin)) {
            reg2.profiles.push({ id: "admin", name: "Pai&M\xE3e", admin: true, color: "#1971c2" });
          }
          const existing = Array.isArray(reg2.ytAllowed) ? reg2.ytAllowed.filter((v) => v && typeof v.id === "string" && !YT_LEGACY_BAD.includes(v.id)) : [];
          reg2.ytAllowed = [...YT_SEED, ...existing].filter((v, i, all) => all.findIndex((x) => x.id === v.id) === i);
          return reg2;
        }
      }
    } catch {
    }
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) localStorage.setItem(progKey("kid1"), legacy);
    localStorage.removeItem(LEGACY_KEY);
    const reg = {
      profiles: [
        { id: "kid1", name: "Aluno", color: "#2f9e44" },
        { id: "admin", name: "Pai&M\xE3e", admin: true, color: "#1971c2" }
      ],
      activeId: "kid1",
      goals: {},
      autoGoals: {},
      ytAllowed: [...YT_SEED]
    };
    saveRegistry(reg);
    return reg;
  }
  function saveRegistry(reg) {
    try {
      localStorage.setItem(REG_KEY, JSON.stringify(reg));
    } catch {
    }
  }
  var REG = loadRegistry();
  var ACTIVE = REG.profiles.find((p) => p.id === REG.activeId) ?? REG.profiles[0];
  function freshDay() {
    return { key: todayKey(), xpToday: 0, frozen: false, blockedPhone: false, errorsToday: 0, minutesToday: 0, goalMet: false, ytLeft: 0 };
  }
  function normalizeDay(d) {
    return {
      key: d?.key ?? todayKey(),
      xpToday: d?.xpToday ?? 0,
      frozen: !!d?.frozen,
      blockedPhone: !!d?.blockedPhone,
      errorsToday: d?.errorsToday ?? 0,
      minutesToday: d?.minutesToday ?? 0,
      goalMet: !!d?.goalMet,
      ytLeft: d?.ytLeft ?? 0
    };
  }
  function emptyProgress() {
    return { xp: 0, stars: {}, bestTime: {}, mastery: {}, day: freshDay(), history: {}, historyStats: {}, log: [], srs: {}, missed: [], tiers: {}, unlockAll: false };
  }
  function loadProgress(id) {
    const base = emptyProgress();
    try {
      const raw = localStorage.getItem(progKey(id));
      if (raw) {
        const saved = JSON.parse(raw);
        base.xp = Number(saved.xp) || 0;
        base.stars = saved.stars && typeof saved.stars === "object" ? saved.stars : {};
        base.bestTime = saved.bestTime && typeof saved.bestTime === "object" ? saved.bestTime : {};
        base.mastery = saved.mastery && typeof saved.mastery === "object" ? saved.mastery : {};
        base.history = saved.history && typeof saved.history === "object" ? saved.history : {};
        base.historyStats = saved.historyStats && typeof saved.historyStats === "object" ? saved.historyStats : {};
        base.log = Array.isArray(saved.log) ? saved.log : [];
        base.srs = saved.srs && typeof saved.srs === "object" ? saved.srs : {};
        base.missed = Array.isArray(saved.missed) ? saved.missed : [];
        base.tiers = saved.tiers && typeof saved.tiers === "object" ? saved.tiers : {};
        base.unlockAll = !!saved.unlockAll;
        base.updatedAt = Number(saved.updatedAt) || 0;
        if (saved.day && typeof saved.day === "object") base.day = saved.day;
      }
    } catch {
    }
    rolloverDay(base);
    return base;
  }
  function pruneLogForSpace(prog) {
    if (prog.log.length > 200) prog.log = prog.log.slice(-200);
    if (prog.missed && prog.missed.length > 30) prog.missed = prog.missed.slice(0, 30);
  }
  function persistProgress(id, prog) {
    try {
      localStorage.setItem(progKey(id), JSON.stringify(prog));
      return true;
    } catch (e) {
      pruneLogForSpace(prog);
      try {
        localStorage.setItem(progKey(id), JSON.stringify(prog));
        return true;
      } catch (e2) {
        console.error("N\xE3o foi poss\xEDvel salvar o progresso:", e2);
        const fb = document.getElementById("q-feedback");
        if (fb) {
          fb.textContent = "\u26A0\uFE0F N\xE3o consegui salvar seu progresso agora (armazenamento cheio).";
          fb.hidden = false;
        }
        return false;
      }
    }
  }
  function saveKidProgress(id, prog) {
    persistProgress(id, prog);
    if (ACTIVE.id === id) P = prog;
  }
  function getGradeTier(subj, grade) {
    if (P.unlockAll) return 3;
    P.tiers ??= {};
    return P.tiers[`${subj}_g${grade}`] ?? 1;
  }
  function setGradeTier(subj, grade, tier) {
    P.tiers ??= {};
    P.tiers[`${subj}_g${grade}`] = Math.min(3, Math.max(1, tier));
    save();
  }
  function rolloverDay(p) {
    const t = todayKey();
    if (p.day?.key !== t) {
      if (p.day?.key) {
        p.history[p.day.key] = p.day.xpToday;
        p.historyStats[p.day.key] = { e: p.day.errorsToday ?? 0, m: p.day.minutesToday ?? 0 };
      }
      const carryYoutube = Math.min(3600, (p.day?.ytLeft ?? 0) + (p.day?.goalMet ? 3600 : 0));
      p.day = freshDay();
      p.day.ytLeft = carryYoutube;
    } else {
      p.day = normalizeDay(p.day);
    }
  }
  var P = loadProgressWithSync(ACTIVE.id);
  function save() {
    P.updatedAt = Date.now();
    persistProgress(ACTIVE.id, P);
    pushServerProgress(ACTIVE.id, P);
  }
  var serverSyncTimer;
  function pushServerProgress(id, prog) {
    clearTimeout(serverSyncTimer);
    serverSyncTimer = window.setTimeout(() => {
      fetch(`${API_BASE}/api/progress/${encodeURIComponent(id)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prog)
      }).catch(() => {
      });
    }, 1500);
  }
  async function pullServerProgress(id) {
    try {
      const res = await fetch(`${API_BASE}/api/progress/${encodeURIComponent(id)}`);
      if (!res.ok) return null;
      const data = await res.json();
      if (data && typeof data === "object" && !Array.isArray(data)) return data;
    } catch {
    }
    return null;
  }
  function reconcileWithServer(id) {
    pullServerProgress(id).then((server) => {
      if (!server) return;
      const localUpdated = Number((ACTIVE.id === id ? P : loadProgress(id)).updatedAt) || 0;
      const serverUpdated = Number(server.updatedAt) || 0;
      if (serverUpdated <= localUpdated) return;
      const merged = { ...emptyProgress(), ...server };
      rolloverDay(merged);
      persistProgress(id, merged);
      if (ACTIVE.id === id) {
        P = merged;
        hud();
        if (!L && !AR) renderHome();
      }
    });
  }
  function loadProgressWithSync(id) {
    const local = loadProgress(id);
    reconcileWithServer(id);
    return local;
  }
  function saveActiveMeta() {
    saveRegistry(REG);
  }
  var XP_PER_HOUR = 1e3;
  var DEFAULT_GOAL_XP = 150;
  var YT_REWARD_SEC = 3600;
  function phoneMinutes(p = P) {
    return p.day.blockedPhone ? 0 : Math.floor(p.xp / XP_PER_HOUR) * 60;
  }
  function autoDailyGoalFor(pr, kp) {
    const age = ageOf(pr);
    const rows = kp.log.filter((r) => r.ok === 1);
    const avgSeconds = rows.length ? rows.reduce((s, r) => s + r.dt, 0) / rows.length : 5;
    const focusMinutes = Math.min(5, Math.max(2, age * 0.3));
    return Math.max(100, Math.round(avgSeconds * 50 * 10 / focusMinutes));
  }
  function dailyGoalFor(pr, kp) {
    if (REG.autoGoals?.[pr.id] !== false) return autoDailyGoalFor(pr, kp);
    return REG.goals?.[pr.id] ?? DEFAULT_GOAL_XP;
  }
  function dailyGoal() {
    return dailyGoalFor(ACTIVE, P);
  }
  function addXp(n) {
    if (ACTIVE.admin || P.day.frozen) return;
    P.xp += n;
    P.day.xpToday += n;
    if (!ACTIVE.admin && !P.day.goalMet && P.day.xpToday >= dailyGoal()) {
      P.day.goalMet = true;
      if (P.day.ytLeft <= 0) P.day.ytLeft = YT_REWARD_SEC;
      fanfare();
    }
  }
  function freezeDay() {
  }
  function resetProfile(id) {
    localStorage.removeItem(progKey(id));
    pushServerProgress(id, emptyProgress());
    if (id === ACTIVE.id) P = loadProgress(id);
  }
  var SRS_INTERVALS = [1, 2, 4, 7, 15];
  function recordAnswer(tid, ok, dt, qid, chosen) {
    const m = P.mastery[tid] ?? { a: 0, c: 0 };
    m.a++;
    if (ok) m.c++;
    P.mastery[tid] = m;
    const wasFailedBefore = !!(qid && L?.failedOnce?.has(qid));
    P.log.push({ tid, ok: ok ? 1 : 0, dt: Math.round(dt * 10) / 10, ts: Date.now(), qid, chosen, first: !wasFailedBefore });
    if (P.log.length > 800) P.log.splice(0, P.log.length - 800);
    const today = todayKey();
    const s = P.srs[tid] ?? { due: today, streak: 0, lastReviewKey: "" };
    if (ok) {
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
    P.srs[tid] = s;
  }
  function isWeakMastery(m) {
    return m.a >= 4 && m.c / m.a < 0.75;
  }
  function weakTopicIds(limit = 3) {
    return Object.entries(P.mastery).filter(([, m]) => isWeakMastery(m)).sort((x, y) => x[1].c / x[1].a - y[1].c / y[1].a).slice(0, limit).map(([tid]) => tid);
  }
  var MISSED_CAP = 60;
  function pushMistake(q) {
    P.missed = (P.missed ?? []).filter((m) => m.qid !== q.id);
    P.missed.unshift({ qid: q.id, tid: q.topicId, due: todayKey() });
    if (P.missed.length > MISSED_CAP) P.missed.length = MISSED_CAP;
  }
  function clearMistake(qid) {
    if (P.missed?.length) P.missed = P.missed.filter((m) => m.qid !== qid);
  }
  function findProblemById(qid) {
    const subjects = ["math", "koku", "port", "engl"];
    for (const s of subjects) {
      for (const t of [1, 2, 3]) {
        for (const ph of buildPhases(s, t)) {
          const found = ensureProblems(ph).find((p) => p.id === qid);
          if (found) return found;
        }
      }
    }
    return null;
  }
  function buildSmartQueue(pool) {
    const QUEUE_TARGET = 10;
    const today = todayKey();
    const missedDue = (P.missed ?? []).filter((m) => m.due <= today).slice(0, 4);
    const out = missedDue.map((m) => findProblemById(m.qid)).filter((p) => !!p);
    const weak = shuffle(weakTopicIds());
    const due = shuffle(
      Object.entries(P.srs).filter(([tid, s]) => !weak.includes(tid) && s.due <= today && (P.mastery[tid]?.a ?? 0) >= 5).map(([tid]) => tid)
    );
    const grabByTopic = (tids, target) => {
      let remaining = [...tids];
      let tries = 0;
      while (out.length < target && remaining.length && tries < 40) {
        const tid = remaining[tries % remaining.length];
        const cand = shuffle(pool.filter((q) => q.topicId === tid && !out.includes(q)))[0];
        if (cand) out.push(cand);
        else remaining = remaining.filter((t) => t !== tid);
        tries++;
      }
    };
    grabByTopic(weak, Math.min(QUEUE_TARGET, out.length + 6));
    grabByTopic(due, QUEUE_TARGET);
    if (out.length < QUEUE_TARGET) grabByTopic(shuffle(Object.keys(P.mastery)), QUEUE_TARGET);
    if (out.length < 4) {
      for (const q of shuffle(pool)) {
        if (out.length >= 4) break;
        if (!out.includes(q)) out.push(q);
      }
    }
    return shuffle(out);
  }
  var SUBJ_KEY = "shougaku_subject_v1";
  var CURRENT_SUBJ = localStorage.getItem(SUBJ_KEY) || "math";
  var PHASES = buildPhases(CURRENT_SUBJ);
  function totalQuestions(phases) {
    return phases.reduce((s, ph) => s + (ph.qpp || ph.problems.length), 0);
  }
  var ALL_PHASES_TOTAL = SUBJECTS.reduce((s, def) => s + buildPhases(def.id).length, 0);
  var SOUND_KEY = "shougaku_sound_v1";
  var soundOn = localStorage.getItem(SOUND_KEY) !== "0";
  var audioCtx = null;
  var gammaNodes = null;
  function actx() {
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === "suspended") void audioCtx.resume();
    return audioCtx;
  }
  function beep(freq, dur = 0.12, type = "sine", vol = 0.15) {
    if (!soundOn) return;
    try {
      const ac = actx();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(vol, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(1e-3, ac.currentTime + dur);
      o.connect(g).connect(ac.destination);
      o.start();
      o.stop(ac.currentTime + dur);
    } catch {
    }
  }
  function warmUpAudio() {
    try {
      actx();
    } catch {
    }
  }
  function setGammaIndicator(on) {
    for (const el of document.querySelectorAll(".gamma-indicator")) el.hidden = !on;
  }
  function startGamma() {
    if (!soundOn || gammaNodes) return;
    try {
      const ac = actx();
      const master = ac.createGain();
      master.gain.value = 0.06;
      master.connect(ac.destination);
      const oscs = [200, 240].map((f, i) => {
        const o = ac.createOscillator();
        o.frequency.value = f;
        const pan = ac.createStereoPanner();
        pan.pan.value = i === 0 ? -1 : 1;
        o.connect(pan).connect(master);
        o.start();
        return o;
      });
      gammaNodes = { oscs };
      setGammaIndicator(true);
    } catch {
    }
  }
  function stopGamma() {
    if (!gammaNodes) return;
    try {
      gammaNodes.oscs.forEach((o) => o.stop());
    } catch {
    }
    gammaNodes = null;
    setGammaIndicator(false);
  }
  function fanfare() {
    [660, 880, 1100].forEach((f, i) => window.setTimeout(() => beep(f, 0.18, "triangle", 0.2), i * 140));
  }
  function wrongBuzz() {
    beep(196, 0.28, "sawtooth", 0.12);
  }
  function kurakkaSound() {
    if (!soundOn) return;
    try {
      const ac = actx();
      [0, 60, 130, 210, 300].forEach((delay) => {
        window.setTimeout(() => {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          const filter = ac.createBiquadFilter();
          filter.type = "bandpass";
          filter.frequency.value = 1300 + Math.random() * 900;
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(500 + Math.random() * 400, ac.currentTime);
          osc.frequency.exponentialRampToValueAtTime(70, ac.currentTime + 0.08);
          gain.gain.setValueAtTime(0.28, ac.currentTime);
          gain.gain.exponentialRampToValueAtTime(1e-3, ac.currentTime + 0.09);
          osc.connect(filter).connect(gain).connect(ac.destination);
          osc.start();
          osc.stop(ac.currentTime + 0.09);
        }, delay);
      });
      window.setTimeout(() => fanfare(), 360);
    } catch {
    }
  }
  function refreshSoundBtn() {
    $("btn-sound").textContent = soundOn ? "\u{1F50A}" : "\u{1F507}";
  }
  var CHALLENGE_TARGET_KEY = "shougaku_challenge_target_v1";
  var challengeTargetSec = Number(localStorage.getItem(CHALLENGE_TARGET_KEY)) || 0;
  function syncChallengeInput() {
    const inp = $("challenge-time-input");
    if (inp) {
      inp.value = String(challengeTargetSec);
      inp.onchange = () => {
        challengeTargetSec = Math.max(5, Math.min(3600, Math.round(Number(inp.value) || 60)));
        inp.value = String(challengeTargetSec);
        localStorage.setItem(CHALLENGE_TARGET_KEY, String(challengeTargetSec));
      };
    }
  }
  var $ = (id) => document.getElementById(id);
  function show(id) {
    for (const s of document.querySelectorAll(".screen")) s.hidden = true;
    const el = $(id);
    el.hidden = false;
    el.classList.remove("screen-enter");
    void el.offsetWidth;
    el.classList.add("screen-enter");
    window.scrollTo(0, 0);
  }
  var fmtT = (s) => s >= 60 ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s` : `${s.toFixed(1)}s`;
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function hud() {
    const xpChip = $("hud-xp");
    if (ACTIVE.admin) {
      xpChip.hidden = true;
    } else {
      xpChip.hidden = false;
      xpChip.textContent = `XP ${P.xp}`;
    }
    const pswAvatar = $("psw-avatar");
    if (pswAvatar) {
      pswAvatar.textContent = ACTIVE.admin ? "P&M" : ACTIVE.name.slice(0, 2).toUpperCase();
      pswAvatar.style.setProperty("--pc", ACTIVE.color);
    }
    const pswName = $("psw-name");
    if (pswName) pswName.textContent = ACTIVE.name;
    const prize = $("hud-prize");
    prize.hidden = !!ACTIVE.admin;
    prize.textContent = P.day.blockedPhone ? "Celular: bloqueado hoje" : `Meta ${P.day.xpToday}/${dailyGoal()} XP \u2022 Celular: ${phoneMinutes()} min`;
  }
  function heartsHud(n) {
    const el = $("hud-hearts");
    el.hidden = n < 0;
    el.textContent = "\u2665".repeat(Math.max(0, n)) + "\u2661".repeat(Math.max(0, 5 - n));
  }
  var timerHandle = null;
  function startTimerHud() {
    stopTimerHud();
    const t0 = performance.now();
    const hudEl = $("hud-timer");
    const chDisplay = $("challenge-timer-display");
    if (hudEl) hudEl.hidden = false;
    syncChallengeInput();
    timerHandle = window.setInterval(() => {
      const elapsed = (performance.now() - t0) / 1e3;
      const phaseElapsed = L ? (Date.now() - L.startWall) / 1e3 : elapsed;
      if (hudEl) {
        hudEl.textContent = fmtT(elapsed);
      }
      if (chDisplay) {
        if (challengeTargetSec > 0) {
          const remaining = challengeTargetSec - phaseElapsed;
          if (remaining > 0) {
            chDisplay.textContent = `${remaining.toFixed(1)}s`;
            if (remaining <= 10) {
              chDisplay.className = "challenge-timer-display danger";
            } else {
              chDisplay.className = "challenge-timer-display";
            }
          } else {
            chDisplay.textContent = `\u23F0 0.0s (+${Math.abs(remaining).toFixed(1)}s)`;
            chDisplay.className = "challenge-timer-display over";
          }
        } else {
          chDisplay.textContent = fmtT(phaseElapsed);
          chDisplay.className = "challenge-timer-display";
        }
      }
    }, 100);
  }
  function stopTimerHud() {
    if (timerHandle !== null) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  }
  $("btn-home").onclick = () => {
    cleanupAll();
    renderHome();
    show("screen-home");
  };
  $("btn-dash").onclick = () => {
    renderDash();
    show("screen-dash");
  };
  $("btn-anzan").onclick = () => {
    renderAnzanCfg();
    show("screen-anzan-cfg");
  };
  $("btn-converse").onclick = () => startConverse();
  function cleanupAll() {
    stopTimerHud();
    heartsHud(-1);
    anzanStop(true);
    stopGamma();
    stopFocusCam();
    stopYtTimer();
    if (countdownTimeoutHandle !== null) {
      clearTimeout(countdownTimeoutHandle);
      countdownTimeoutHandle = null;
    }
    for (const id of ["overlay", "prestart-modal", "countdown-overlay", "focus-cam-overlay"]) {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    }
    exOnClose = null;
    L = null;
  }
  function closeProfileSwitcher() {
    const menu = $("profile-switcher-menu");
    const btn = $("profile-switcher-btn");
    if (menu) menu.hidden = true;
    if (btn) btn.setAttribute("aria-expanded", "false");
  }
  function fillProfileSelect() {
    const pswAvatar = $("psw-avatar");
    if (pswAvatar) {
      pswAvatar.textContent = ACTIVE.admin ? "P&M" : ACTIVE.name.slice(0, 2).toUpperCase();
      pswAvatar.style.setProperty("--pc", ACTIVE.color);
    }
    const pswName = $("psw-name");
    if (pswName) pswName.textContent = ACTIVE.name;
    const menu = $("profile-switcher-menu");
    if (!menu) return;
    menu.innerHTML = "";
    for (const pr of REG.profiles) {
      const kp = pr.id === ACTIVE.id ? P : loadProgress(pr.id);
      const item = document.createElement("button");
      item.type = "button";
      item.className = "psw-item" + (pr.id === ACTIVE.id ? " active" : "");
      item.setAttribute("role", "menuitem");
      item.style.setProperty("--pc", pr.color);
      item.innerHTML = `
      <span class="psw-item-avatar">${pr.admin ? "P&M" : pr.name.slice(0, 2).toUpperCase()}</span>
      <span class="psw-item-info"><b>${pr.name}</b><span>${pr.admin ? "administra\xE7\xE3o" : `${kp.xp} XP`}</span></span>
      ${pr.id === ACTIVE.id ? '<span class="psw-item-check">\u2713</span>' : ""}`;
      item.onclick = () => {
        closeProfileSwitcher();
        if (pr.id === ACTIVE.id) return;
        if (pr.admin) gateAdmin(() => switchProfile(pr.id));
        else switchProfile(pr.id);
      };
      menu.appendChild(item);
    }
    const manageItem = document.createElement("button");
    manageItem.type = "button";
    manageItem.className = "psw-item psw-manage";
    manageItem.innerHTML = `<span class="psw-item-avatar psw-item-avatar-plain">\u2699</span><span class="psw-item-info"><b>Gerenciar perfis</b></span>`;
    manageItem.onclick = () => {
      closeProfileSwitcher();
      renderProfiles();
      show("screen-profiles");
    };
    menu.appendChild(manageItem);
  }
  $("profile-switcher-btn").onclick = (ev) => {
    ev.stopPropagation();
    const menu = $("profile-switcher-menu");
    const willOpen = menu.hidden;
    if (willOpen) fillProfileSelect();
    menu.hidden = !willOpen;
    $("profile-switcher-btn").setAttribute("aria-expanded", String(willOpen));
  };
  document.addEventListener("click", (ev) => {
    const switcher = document.querySelector(".profile-switcher");
    if (switcher && !switcher.contains(ev.target)) closeProfileSwitcher();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") closeProfileSwitcher();
  });
  $("btn-manage-profiles").onclick = () => {
    renderProfiles();
    show("screen-profiles");
  };
  $("btn-sound").onclick = () => {
    soundOn = !soundOn;
    localStorage.setItem(SOUND_KEY, soundOn ? "1" : "0");
    if (!soundOn) stopGamma();
    refreshSoundBtn();
  };
  var GRADE_COLORS = { 1: "#51cf66", 2: "#22b8cf", 3: "#fab005", 4: "#ff922b", 5: "#e64980", 6: "#845ef7" };
  function suggestedSessionMin() {
    return Math.min(25, Math.max(10, Math.round(ageOf(ACTIVE) * 2.5)));
  }
  function renderSubjectTabs() {
    const box = $("subject-tabs");
    box.innerHTML = "";
    for (const s of SUBJECTS) {
      const b = document.createElement("button");
      b.className = "subj-tab" + (s.id === CURRENT_SUBJ ? " on" : "");
      b.textContent = `${s.icon} ${s.label}\uFF08${s.jp}\uFF09`;
      b.onclick = () => {
        if (CURRENT_SUBJ === s.id) return;
        CURRENT_SUBJ = s.id;
        localStorage.setItem(SUBJ_KEY, s.id);
        PHASES = buildPhases(s.id);
        cleanupAll();
        renderHome();
      };
      box.appendChild(b);
    }
  }
  function youtubeBtnLabel() {
    if (!P.day.goalMet) return `\u{1F512} YouTube: complete a meta (${dailyGoal()} XP)`;
    if (P.day.ytLeft <= 0) return "YouTube de hoje j\xE1 foi usado";
    const mm = Math.floor(P.day.ytLeft / 60), ss = P.day.ytLeft % 60;
    return `\u25B6 YouTube liberado: ${mm}:${String(ss).padStart(2, "0")} restantes`;
  }
  var ytHandle = null;
  var ytLastTick = 0;
  var currentYtVideoId = null;
  var ytChoiceKey = (id) => `shougaku_yt_choice_${id}`;
  function extractYoutubeId(input) {
    const clean = input.trim();
    if (/^[\w-]{11}$/.test(clean)) return clean;
    const m = clean.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return m ? m[1] : null;
  }
  function ytAllowed() {
    REG.ytAllowed ??= [...YT_SEED];
    return REG.ytAllowed;
  }
  function loadYtVideo(id) {
    currentYtVideoId = id;
    const iframe = $("yt-player");
    if (iframe) iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
    renderYtChoices();
  }
  function renderYtChoices() {
    const box = $("yt-presets");
    const list = ytAllowed();
    box.innerHTML = "";
    for (const v of list) {
      const b = document.createElement("button");
      b.className = "yt-preset-btn" + (v.id === currentYtVideoId ? " active" : "");
      b.textContent = v.label || v.id;
      b.onclick = () => loadYtVideo(v.id);
      box.appendChild(b);
    }
    $("yt-empty-note").hidden = list.length > 0;
    $("yt-search-row").hidden = false;
    $("yt-file-warning").hidden = window.location.protocol !== "file:";
  }
  function stopYtTimer() {
    const wasRunning = ytHandle !== null;
    if (ytHandle !== null) {
      clearInterval(ytHandle);
      ytHandle = null;
    }
    ytLastTick = 0;
    const iframe = $("yt-player");
    if (iframe) iframe.src = "about:blank";
    if (wasRunning) save();
  }
  function requestFocusMode() {
    document.documentElement.requestFullscreen?.().catch(() => void 0);
  }
  function leaveFocusMode() {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => void 0);
  }
  function openYoutube() {
    if (!P.day.goalMet || P.day.ytLeft <= 0) return;
    const fileMode = window.location.protocol === "file:";
    const playerWrap = $("yt-player-wrap");
    const fileWarning = $("yt-file-warning");
    playerWrap.hidden = fileMode;
    fileWarning.hidden = !fileMode;
    if (fileMode) $("yt-player").src = "about:blank";
    show("screen-youtube");
    requestFocusMode();
    if (ytHandle !== null) clearInterval(ytHandle);
    ytHandle = null;
    ytLastTick = Date.now();
    const list = ytAllowed();
    const first = list.find((v) => v.id === currentYtVideoId) ?? list[0];
    if (!fileMode && first) loadYtVideo(first.id);
    else renderYtChoices();
    const paint = () => {
      const mm = Math.floor(Math.max(0, P.day.ytLeft) / 60), ss = Math.max(0, P.day.ytLeft) % 60;
      $("yt-count").textContent = `${mm}:${String(ss).padStart(2, "0")}`;
    };
    paint();
    ytHandle = window.setInterval(() => {
      const now = Date.now();
      const elapsed = Math.floor((now - ytLastTick) / 1e3);
      if (elapsed < 1) return;
      ytLastTick += elapsed * 1e3;
      P.day.ytLeft = Math.max(0, P.day.ytLeft - elapsed);
      paint();
      save();
      if (P.day.ytLeft <= 0) {
        stopYtTimer();
        leaveFocusMode();
        hud();
        renderHome();
        show("screen-home");
      }
    }, 250);
  }
  $("btn-youtube").onclick = () => openYoutube();
  $("btn-youtube-close").onclick = () => {
    stopYtTimer();
    leaveFocusMode();
    renderHome();
    show("screen-home");
  };
  $("btn-load-yt").onclick = () => {
    const inp = $("yt-url-input");
    const value = inp.value.trim();
    if (!value) return;
    const id = extractYoutubeId(value);
    if (id) {
      if (ytAllowed().some((v) => v.id === id)) loadYtVideo(id);
      else inp.placeholder = "Esse v\xEDdeo n\xE3o foi liberado pelo Pai&M\xE3e";
      inp.value = "";
      return;
    }
    window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(value)}`, "_blank", "noopener,noreferrer");
    inp.value = "";
  };
  $("btn-smart").onclick = () => startSmartPractice();
  function renderHomeVideoChoice() {
    const wrap = $("home-youtube-choice");
    wrap.hidden = !!ACTIVE.admin;
    if (ACTIVE.admin) return;
    const select = $("home-youtube-select");
    const list = ytAllowed();
    select.innerHTML = "";
    for (const video of list) {
      const option = document.createElement("option");
      option.value = video.id;
      option.textContent = video.label || video.id;
      select.appendChild(option);
    }
    const saved = localStorage.getItem(ytChoiceKey(ACTIVE.id));
    currentYtVideoId = list.some((v) => v.id === saved) ? saved : list[0]?.id ?? null;
    if (currentYtVideoId) select.value = currentYtVideoId;
    select.onchange = () => {
      currentYtVideoId = select.value || null;
      if (currentYtVideoId) localStorage.setItem(ytChoiceKey(ACTIVE.id), currentYtVideoId);
    };
  }
  var CURRENT_MAP_TIER = 1;
  function renderHome() {
    renderHomeVideoChoice();
    hud();
    fillProfileSelect();
    renderSubjectTabs();
    $("btn-anzan").hidden = CURRENT_SUBJ !== "math";
    $("btn-converse").hidden = CURRENT_SUBJ !== "engl";
    const grid = $("grade-grid");
    grid.innerHTML = "";
    for (const g of [1, 2, 3, 4, 5, 6]) {
      const curTier = getGradeTier(CURRENT_SUBJ, g);
      const tierPhases = buildPhases(CURRENT_SUBJ, curTier).filter((p) => p.grade === g);
      const total = tierPhases.length;
      const done = tierPhases.filter((p) => (P.stars[p.id] ?? 0) > 0).length;
      const tierLabel = curTier === 3 ? "\u{1F451} N\xEDvel 3" : curTier === 2 ? "\u{1F525} N\xEDvel 2" : "\u2B50 N\xEDvel 1";
      const pct = total ? Math.round(done / total * 100) : 0;
      const card = document.createElement("div");
      card.className = "grade-card";
      card.style.setProperty("--g", GRADE_COLORS[g]);
      card.innerHTML = `
      <div class="gc-top">
        <div class="gc-badge">${g}</div>
        <div>
          <h3>${g}\xBA ano</h3>
          <div class="jp">${g}\u306D\u3093\u305B\u3044</div>
        </div>
        <span class="tier-pill tier-${curTier}">${tierLabel}</span>
      </div>
      <div class="gc-progress-row">
        <div class="gc-bar-track"><div class="gc-bar-fill" style="width:${pct}%"></div></div>
        <span class="meta">${done}/${total}</span>
      </div>`;
      card.onclick = () => {
        renderMap(g, curTier);
        show("screen-map");
      };
      grid.appendChild(card);
    }
    $("btn-youtube").textContent = youtubeBtnLabel();
    $("btn-youtube").classList.toggle("ready", P.day.goalMet && P.day.ytLeft > 0);
    $("session-hint").textContent = ACTIVE.admin ? "" : `Sess\xE3o ideal para ${ageOf(ACTIVE)} anos: ~${suggestedSessionMin()} min com pausa de 5 (regra: 2\u20135 min de foco por ano de idade).`;
    $("home-prize-note").textContent = ACTIVE.admin ? "Voc\xEA est\xE1 no perfil Pai&M\xE3e (administra\xE7\xE3o)." : P.day.blockedPhone ? "Errou as 5 vidas hoje: XP do dia zerado e celular bloqueado at\xE9 amanh\xE3." : P.day.frozen ? "Dia congelado: o XP de hoje n\xE3o est\xE1 contando mais." : `Pr\xEAmio: ${XP_PER_HOUR} XP = 1 hora de celular. Voc\xEA tem ${phoneMinutes()} min e faltam ${XP_PER_HOUR - P.xp % XP_PER_HOUR} XP para a pr\xF3xima hora.`;
    $("bank-info").textContent = `${totalQuestions(PHASES)} exerc\xEDcios dispon\xEDveis com explica\xE7\xE3o passo a passo.`;
  }
  function unlocked(phase, allGradePhases) {
    if (phase.index === 1) return true;
    const prev = allGradePhases.find((p) => p.index === phase.index - 1);
    return !!prev && (P.stars[prev.id] ?? 0) > 0;
  }
  function renderMap(grade, chosenTier) {
    const maxTier = getGradeTier(CURRENT_SUBJ, grade);
    CURRENT_MAP_TIER = chosenTier ? Math.min(maxTier, chosenTier) : maxTier;
    const tierName = CURRENT_MAP_TIER === 3 ? "N\xEDvel 3: Mestre \u{1F451}" : CURRENT_MAP_TIER === 2 ? "N\xEDvel 2: Desafio \u{1F525}" : "N\xEDvel 1: Fundamentos \u2B50";
    $("map-title").innerHTML = `${grade}\xBA ano\uFF08${grade}\u306D\u3093\uFF09\u2014 ${tierName}`;
    const tierBox = $("map-tier-selector");
    if (tierBox) {
      tierBox.innerHTML = "";
      for (const t of [1, 2, 3]) {
        const isUnlocked = t <= maxTier;
        const btn = document.createElement("button");
        btn.className = "tier-btn" + (t === CURRENT_MAP_TIER ? " on" : "") + (isUnlocked ? "" : " locked");
        btn.disabled = !isUnlocked;
        btn.textContent = `${t === 3 ? "\u{1F451} N\xEDvel 3: Mestre" : t === 2 ? "\u{1F525} N\xEDvel 2: Desafio" : "\u2B50 N\xEDvel 1: Fundamentos"}${isUnlocked ? "" : " \u{1F512}"}`;
        btn.onclick = () => renderMap(grade, t);
        tierBox.appendChild(btn);
      }
    }
    const gradePhases = buildPhases(CURRENT_SUBJ, CURRENT_MAP_TIER).filter((p) => p.grade === grade);
    const list = $("phase-list");
    list.innerHTML = "";
    let lastTopic = null;
    let phaseIdx = 0;
    for (const ph of gradePhases) {
      ensureProblems(ph);
      if (ph.topicId !== lastTopic) {
        lastTopic = ph.topicId;
        list.insertAdjacentHTML("beforeend", `<div class="stage-head">${topicName(ph.topicId)}</div>`);
      }
      const stars = P.stars[ph.id] ?? 0;
      const open = unlocked(ph, gradePhases);
      const row = document.createElement("button");
      row.className = "phase-row" + (stars ? " done" : "") + (open ? "" : " locked");
      row.disabled = !open;
      row.style.setProperty("--pi", String(phaseIdx++));
      row.innerHTML = `
      <span class="phase-num">${ph.index}</span>
      <span class="phase-info">
        <span class="name">${topicName(ph.topicId)}</span><br>
        <span class="sub">${ph.qpp} quest\xF5es${P.bestTime[ph.id] ? ` \u2022 recorde ${fmtT(P.bestTime[ph.id])}` : ""}${ph.tier > 1 ? ` \u2022 ${ph.tier === 3 ? "2x XP" : "+50% XP"}` : ""}</span>
      </span>
      <span class="phase-stars">${"\u2605".repeat(stars)}<span style="color:#dee2e6">${"\u2605".repeat(3 - stars)}</span></span>`;
      row.onclick = () => startPhase(ph);
      list.appendChild(row);
    }
  }
  var L = null;
  function beginLesson(l) {
    L = { ...l, startWall: Date.now(), plannedTotal: l.queue.length, failedOnce: /* @__PURE__ */ new Set() };
    FOCUS_DISTRACTIONS_COUNT = 0;
    FOCUS_XP_BLOCKED = false;
    startGamma();
    requestFocusMode();
    startFocusCam();
    show("screen-lesson");
    renderQuestion();
  }
  var countdownTimeoutHandle = null;
  function runCountdown(onComplete) {
    const overlay = $("countdown-overlay");
    const numEl = $("countdown-num");
    const textEl = $("countdown-text");
    if (!overlay || !numEl || !textEl) {
      onComplete();
      return;
    }
    overlay.hidden = false;
    const steps = [
      { num: "3", text: "Preparar... \u{1F7E2}", freq: 523, color: "#51cf66" },
      { num: "2", text: "Apontar... \u{1F7E1}", freq: 659, color: "#fcc419" },
      { num: "1", text: "Concentra\xE7\xE3o! \u{1F534}", freq: 784, color: "#ff6b6b" },
      { num: "GO! \u{1F680}", text: "BOM ESTUDO! \u26A1", freq: 1046, color: "#339af0" }
    ];
    let idx = 0;
    function showStep() {
      if (idx >= steps.length) {
        overlay.hidden = true;
        onComplete();
        return;
      }
      const cur = steps[idx];
      numEl.textContent = cur.num;
      numEl.style.color = cur.color;
      textEl.textContent = cur.text;
      numEl.style.animation = "none";
      void numEl.offsetWidth;
      numEl.style.animation = "countdownPulse 0.9s cubic-bezier(0.175, 0.885, 0.32, 1.275) infinite";
      beep(cur.freq, 0.18, "triangle", 0.22);
      idx++;
      countdownTimeoutHandle = window.setTimeout(showStep, idx === steps.length ? 700 : 900);
    }
    showStep();
  }
  function openPreStartModal(cfg) {
    const modal = $("prestart-modal");
    if (!modal) {
      cfg.onConfirm();
      return;
    }
    $("prestart-title").textContent = cfg.title;
    $("prestart-subtitle").textContent = cfg.subtitle;
    $("prestart-qcount").textContent = String(cfg.qCount);
    $("prestart-tier").textContent = cfg.tier === 3 ? "\u{1F451} N\xEDvel 3 (Mestre)" : cfg.tier === 2 ? "\u{1F525} N\xEDvel 2 (Desafio)" : "\u2B50 N\xEDvel 1 (Fundamentos)";
    const timeInput = $("prestart-time-input");
    if (timeInput) {
      timeInput.value = String(challengeTargetSec);
    }
    const presetBtns = modal.querySelectorAll(".preset-btn");
    presetBtns.forEach((btn) => {
      const t = Number(btn.dataset.time);
      btn.classList.toggle("active", t === challengeTargetSec);
      btn.onclick = (e) => {
        e.stopPropagation();
        challengeTargetSec = t;
        if (timeInput) timeInput.value = String(t);
        presetBtns.forEach((b) => b.classList.toggle("active", b === btn));
      };
    });
    if (timeInput) {
      timeInput.oninput = () => {
        challengeTargetSec = Math.max(0, Math.min(3600, Number(timeInput.value) || 0));
        presetBtns.forEach((b) => b.classList.toggle("active", Number(b.dataset.time) === challengeTargetSec));
      };
    }
    modal.hidden = false;
    const btnGo = $("btn-prestart-go");
    btnGo.onclick = () => {
      warmUpAudio();
      if (timeInput) {
        challengeTargetSec = Math.max(0, Math.min(3600, Number(timeInput.value) || 0));
        localStorage.setItem(CHALLENGE_TARGET_KEY, String(challengeTargetSec));
      }
      modal.hidden = true;
      runCountdown(() => {
        cfg.onConfirm();
      });
    };
    const btnCancel = $("btn-prestart-cancel");
    btnCancel.onclick = () => {
      modal.hidden = true;
      if (cfg.onCancel) cfg.onCancel();
    };
  }
  function startPhase(phase) {
    const subjName = SUBJECTS.find((s) => s.id === CURRENT_SUBJ)?.label ?? "Estudos";
    openPreStartModal({
      title: topicName(phase.topicId),
      subtitle: `${subjName} \u2022 ${phase.grade}\xBA ano (Fase ${phase.index})`,
      qCount: phase.qpp || phase.problems.length || 50,
      tier: phase.tier,
      onConfirm: () => {
        beginLesson({
          phase,
          practiceTopicId: null,
          queue: [...ensureProblems(phase)],
          qi: 0,
          hearts: 5,
          mistakes: 0,
          attempts: 0,
          firstTryCorrect: 0,
          qStart: performance.now(),
          times: [],
          pendingRequeue: null
        });
        heartsHud(L.hearts);
        startTimerHud();
      }
    });
  }
  function getAllPhasesPool() {
    const subjects = ["math", "koku", "port", "engl"];
    const all = [];
    for (const s of subjects) {
      for (const t of [1, 2, 3]) {
        all.push(...buildPhases(s, t));
      }
    }
    return all;
  }
  function getProblemsForTopic(topicId) {
    const subjects = ["math", "koku", "port", "engl"];
    for (const s of subjects) {
      for (const t of [1, 2, 3]) {
        const found = buildPhases(s, t).filter(
          (p) => p.topicId === topicId || p.id === topicId || p.topicId.toLowerCase() === topicId.toLowerCase() || topicName(p.topicId).toLowerCase() === topicId.toLowerCase()
        );
        if (found.length) {
          const unlocked2 = found.filter((p) => p.tier === getGradeTier(s, p.grade));
          const use = unlocked2.length ? unlocked2 : found;
          return { problems: use.flatMap(ensureProblems), subjectId: s, tier: use[0]?.tier ?? 1 };
        }
      }
    }
    return { problems: [], subjectId: null, tier: 1 };
  }
  function startPractice(topicId) {
    const { problems, subjectId, tier } = getProblemsForTopic(topicId);
    let queue = problems.length ? shuffle(problems).slice(0, 10) : [];
    if (!queue.length) {
      const all = getAllPhasesPool();
      const fallback = all.slice(0, 6).flatMap(ensureProblems);
      queue = shuffle(fallback).slice(0, 10);
    }
    if (subjectId) {
      CURRENT_SUBJ = subjectId;
      PHASES = buildPhases(CURRENT_SUBJ);
    }
    openPreStartModal({
      title: topicName(topicId),
      subtitle: `Treino de Refor\xE7o (${SUBJECTS.find((s) => s.id === (subjectId ?? CURRENT_SUBJ))?.label ?? "Estudos"})`,
      qCount: queue.length,
      tier,
      onConfirm: () => {
        beginLesson({
          phase: null,
          practiceTopicId: topicId,
          queue,
          qi: 0,
          hearts: -1,
          mistakes: 0,
          attempts: 0,
          firstTryCorrect: 0,
          qStart: performance.now(),
          times: [],
          pendingRequeue: null
        });
        heartsHud(-1);
        startTimerHud();
      }
    });
  }
  function startSmartPractice() {
    const allPhases = getAllPhasesPool();
    const interesting = /* @__PURE__ */ new Set([...weakTopicIds(), ...Object.keys(P.srs), ...Object.keys(P.mastery)]);
    let pool = allPhases.filter((p) => interesting.has(p.topicId)).flatMap(ensureProblems);
    if (!pool.length) {
      pool = allPhases.slice(0, 6).flatMap(ensureProblems);
    }
    const queue = buildSmartQueue(pool);
    if (!queue.length) {
      renderHome();
      show("screen-home");
      return;
    }
    openPreStartModal({
      title: "\u{1F9E0} Treino Inteligente",
      subtitle: "Revis\xE3o adaptativa focada em pontos de aten\xE7\xE3o",
      qCount: queue.length,
      tier: 1,
      onConfirm: () => {
        beginLesson({
          phase: null,
          practiceTopicId: "__smart",
          queue,
          qi: 0,
          hearts: -1,
          mistakes: 0,
          attempts: 0,
          firstTryCorrect: 0,
          qStart: performance.now(),
          times: [],
          pendingRequeue: null
        });
        heartsHud(-1);
        startTimerHud();
      }
    });
  }
  function getSubjectLang(subj) {
    if (subj === "koku") return "ja-JP";
    if (subj === "engl") return "en-US";
    return "pt-BR";
  }
  var fxParticles = [];
  var fxAnimId = null;
  function runFxLoop() {
    const canvas = $("fx-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = fxParticles.length - 1; i >= 0; i--) {
      const p = fxParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.alpha -= 0.016;
      p.rot += p.vRot;
      if (p.alpha <= 0 || p.y > canvas.height) {
        fxParticles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }
    if (fxParticles.length > 0) {
      fxAnimId = requestAnimationFrame(runFxLoop);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      fxAnimId = null;
    }
  }
  function fxCorrect(btn) {
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const colors = ["#2f9e44", "#51cf66", "#ffd43b", "#339af0", "#ff922b", "#cc5de8", "#20c997", "#fcc419"];
    for (let i = 0; i < 45; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 9;
      fxParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 6 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.25
      });
    }
    if (!fxAnimId) runFxLoop();
  }
  function fxWrong(btn) {
    const card = $("q-card");
    if (card) {
      card.classList.remove("shake-card");
      void card.offsetWidth;
      card.classList.add("shake-card");
      setTimeout(() => card.classList.remove("shake-card"), 450);
    }
    if (navigator.vibrate) {
      try {
        navigator.vibrate([70, 40, 70]);
      } catch {
      }
    }
  }
  function fxKurakka() {
    const canvas = $("fx-canvas");
    if (!canvas) return;
    const W = window.innerWidth, H = window.innerHeight;
    const colors = ["#ff3b30", "#ff9500", "#ffd43b", "#2f9e44", "#339af0", "#7950f2", "#f06595", "#20c997", "#ffd700", "#ffffff"];
    const cannons = [
      { x: W * 0.1, y: H * 0.9, baseAngle: -Math.PI / 4 },
      // Canhão Esquerdo
      { x: W * 0.9, y: H * 0.9, baseAngle: -3 * Math.PI / 4 },
      // Canhão Direito
      { x: W * 0.5, y: H * 0.95, baseAngle: -Math.PI / 2 }
      // Canhão Central
    ];
    cannons.forEach((c, idx) => {
      setTimeout(() => {
        for (let i = 0; i < 75; i++) {
          const spread = (Math.random() - 0.5) * (Math.PI * 0.7);
          const angle = c.baseAngle + spread;
          const speed = 14 + Math.random() * 20;
          fxParticles.push({
            x: c.x,
            y: c.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 7 + Math.random() * 12,
            color: colors[Math.floor(Math.random() * colors.length)],
            alpha: 1,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.5
          });
        }
        if (!fxAnimId) runFxLoop();
      }, idx * 140);
    });
  }
  var CONTINUOUS_STUDY_SEC = 0;
  var breakTimerInterval = null;
  var breakSecondsLeft = 300;
  var breakResumeCb = null;
  function initContinuousTracker() {
    window.setInterval(() => {
      if (L || AR) {
        CONTINUOUS_STUDY_SEC++;
      }
    }, 1e3);
  }
  initContinuousTracker();
  function shouldTakeBreak() {
    if (ACTIVE.admin) return false;
    const maxFocusSec = Math.max(10, suggestedSessionMin()) * 60;
    return CONTINUOUS_STUDY_SEC >= maxFocusSec;
  }
  function openBreakScreen(onResume) {
    breakResumeCb = onResume;
    breakSecondsLeft = 300;
    show("screen-break");
    updateBreakTimerDisplay();
    if (breakTimerInterval) clearInterval(breakTimerInterval);
    const resumeBtn = $("btn-break-resume");
    const skipBtn = $("btn-break-skip");
    resumeBtn.disabled = true;
    breakTimerInterval = window.setInterval(() => {
      breakSecondsLeft--;
      updateBreakTimerDisplay();
      if (breakSecondsLeft <= 0) {
        if (breakTimerInterval) clearInterval(breakTimerInterval);
        breakTimerInterval = null;
        resumeBtn.disabled = false;
        resumeBtn.textContent = "Continuar Estudos! \u{1F680}";
        resumeBtn.classList.add("ready");
        fanfare();
        speak("Muito bem! Seu intervalo terminou e voc\xEA j\xE1 pode voltar aos estudos com a mente descansada.", "pt-BR");
      }
    }, 1e3);
    resumeBtn.onclick = () => {
      if (breakTimerInterval) clearInterval(breakTimerInterval);
      breakTimerInterval = null;
      CONTINUOUS_STUDY_SEC = 0;
      const cb = breakResumeCb;
      breakResumeCb = null;
      cb?.();
    };
    skipBtn.onclick = () => {
      if (breakTimerInterval) clearInterval(breakTimerInterval);
      breakTimerInterval = null;
      CONTINUOUS_STUDY_SEC = 0;
      const cb = breakResumeCb;
      breakResumeCb = null;
      cb?.();
    };
  }
  function updateBreakTimerDisplay() {
    const m = Math.floor(breakSecondsLeft / 60);
    const s = breakSecondsLeft % 60;
    const fmtTime = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    const display = $("break-timer-display");
    if (display) display.textContent = fmtTime;
    const prog = $("break-progress");
    if (prog) prog.style.width = `${(300 - breakSecondsLeft) / 300 * 100}%`;
    const resumeBtn = $("btn-break-resume");
    if (resumeBtn && breakSecondsLeft > 0) {
      resumeBtn.textContent = `Descansando... (${fmtTime})`;
    }
  }
  var micRecognizer = null;
  function setupMicPractice(q) {
    const micBtn = $("btn-mic");
    const feedbackEl = $("mic-feedback");
    feedbackEl.hidden = true;
    feedbackEl.className = "mic-feedback";
    micBtn.classList.remove("mic-listening");
    micRecognizer?.abort();
    micRecognizer = null;
    const micLang = getSubjectLang(CURRENT_SUBJ);
    const supportsMic = (CURRENT_SUBJ === "engl" || CURRENT_SUBJ === "koku") && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!supportsMic) {
      micBtn.hidden = true;
      return;
    }
    const expected = q.speakAnswer ?? q.answerText ?? String(q.answer);
    micBtn.hidden = false;
    micBtn.onclick = () => {
      if (micRecognizer) {
        micRecognizer.stop();
        return;
      }
      feedbackEl.hidden = true;
      micBtn.classList.add("mic-listening");
      try {
        micRecognizer = new SpeechRecognizer({ language: micLang, interimResults: false });
        micRecognizer.setResultCallback((result) => {
          micBtn.classList.remove("mic-listening");
          micRecognizer = null;
          const detector = new PronunciationDetector(micLang);
          const analysis = detector.analyze(expected, result.transcript);
          feedbackEl.hidden = false;
          feedbackEl.className = "mic-feedback " + (analysis.accuracyPercent >= 85 ? "mic-ok" : analysis.accuracyPercent >= 60 ? "mic-warn" : "mic-bad");
          const heard = result.transcript ? `Voc\xEA disse: "${result.transcript}"` : "N\xE3o entendi o que voc\xEA disse.";
          feedbackEl.innerHTML = `<span class="mic-accuracy">${analysis.accuracyPercent}%</span> \xB7 ${heard}${analysis.suggestions[0] ? ` \u2014 ${analysis.suggestions[0]}` : ""}`;
        });
        micRecognizer.setErrorCallback((err) => {
          micBtn.classList.remove("mic-listening");
          micRecognizer = null;
          feedbackEl.hidden = false;
          feedbackEl.className = "mic-feedback mic-bad";
          feedbackEl.textContent = err;
        });
        micRecognizer.setEndCallback(() => {
          micBtn.classList.remove("mic-listening");
          micRecognizer = null;
        });
        micRecognizer.start();
      } catch (e) {
        micBtn.classList.remove("mic-listening");
        micRecognizer = null;
        feedbackEl.hidden = false;
        feedbackEl.className = "mic-feedback mic-bad";
        feedbackEl.textContent = String(e.message ?? e);
      }
    };
  }
  function renderQuestion() {
    if (!L) return;
    if (!L.queue.length) {
      cleanupAll();
      if (ACTIVE.admin) {
        renderParent();
        show("screen-parent");
      } else {
        renderHome();
        show("screen-home");
      }
      return;
    }
    if (L.qi >= L.queue.length) return finishLesson(false);
    const q = L.queue[L.qi];
    const total = L.plannedTotal || (L.phase ? L.phase.qpp || L.phase.problems.length : L.queue.length);
    $("lesson-progress").style.width = `${L.qi / total * 100}%`;
    $("lesson-count").textContent = `${L.qi + 1}/${total}`;
    const curTier = q.tier ?? L.phase?.tier ?? 1;
    const tierPill = curTier === 3 ? `<span class="q-tier-pill tier-3">\u{1F451} N\xEDvel 3: Mestre (2x XP)</span>` : curTier === 2 ? `<span class="q-tier-pill tier-2">\u{1F525} N\xEDvel 2: Desafio (+50% XP)</span>` : `<span class="q-tier-pill tier-1">\u2B50 N\xEDvel 1: Fundamentos</span>`;
    $("q-topic").innerHTML = `<span>${topicName(q.topicId)}</span> ${tierPill}`;
    $("q-prompt").innerHTML = q.prompt;
    $("q-visual").innerHTML = q.visual ?? "";
    $("q-feedback").hidden = true;
    const box = $("q-choices");
    box.innerHTML = "";
    const lang = q.speakAnswerLang ?? getSubjectLang(CURRENT_SUBJ);
    const cleanPrompt = (q.speakPrompt ?? q.prompt).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const listenBtn = $("btn-listen-again");
    listenBtn.hidden = false;
    listenBtn.onclick = () => speak(cleanPrompt, lang);
    speak(cleanPrompt, lang);
    setupMicPractice(q);
    for (const c of q.choices) {
      const b = document.createElement("button");
      b.className = "choice";
      b.textContent = c;
      b.onclick = () => {
        if (q.speakAnswer) speak(q.speakAnswer, "ja-JP");
        else speak(c, q.speakAnswerLang ?? getSubjectLang(CURRENT_SUBJ));
        answer(c, b);
      };
      box.appendChild(b);
    }
    L.qStart = performance.now();
    startTimerHud();
  }
  function answer(choice, btn) {
    if (!L) return;
    const q = L.queue[L.qi];
    const expected = q.answerText ?? String(q.answer);
    const ok = choice === expected;
    const dt = (performance.now() - L.qStart) / 1e3;
    L.attempts++;
    L.times.push(dt);
    recordAnswer(q.topicId, ok, dt, q.id, choice);
    if (ok) {
      beep(880, 0.12, "sine", 0.18);
      fxCorrect(btn);
    } else {
      wrongBuzz();
      fxWrong(btn);
    }
    const fb = $("q-feedback");
    for (const b of document.querySelectorAll(".choice")) {
      const bb = b;
      bb.disabled = true;
      if (bb.textContent === expected) bb.classList.add("correct");
    }
    btn.classList.add(ok ? "correct" : "wrong");
    if (ok) {
      if (!L.failedOnce.has(q.id)) L.firstTryCorrect++;
      clearMistake(q.id);
      fb.textContent = pickPraise();
      fb.className = "ok";
      fb.hidden = false;
      save();
      setTimeout(() => {
        L.qi++;
        L.pendingRequeue = null;
        renderQuestion();
      }, 850);
    } else {
      L.mistakes++;
      L.failedOnce.add(q.id);
      pushMistake(q);
      fb.textContent = `A resposta certa era "${expected}". Veja como fazer:`;
      fb.className = "no";
      fb.hidden = false;
      if (L.hearts > 0) {
        L.hearts--;
        heartsHud(L.hearts);
      }
      save();
      L.pendingRequeue = q;
      openExplain(q, () => {
        if (L && L.hearts === 0 && L.phase) return finishLesson(true);
        if (!L) return;
        L.queue.push(q);
        L.qi++;
        L.pendingRequeue = null;
        renderQuestion();
      });
    }
  }
  var PRAISE = ["Muito bem!", "Correto!", "Isso!", "Perfeito!", "\xD3timo!"];
  var pickPraise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];
  function finishLesson(failed) {
    stopTimerHud();
    stopGamma();
    if (!L) return;
    const totalTime = Math.max(1, (Date.now() - L.startWall) / 1e3);
    const targetTime = challengeTargetSec;
    const challengeWon = !failed && targetTime > 0 && totalTime <= targetTime;
    const challengeLost = !failed && targetTime > 0 && totalTime > targetTime;
    let challengeHtml = "";
    if (challengeWon) {
      fxKurakka();
      kurakkaSound();
      challengeHtml = `
      <div class="challenge-banner success">
        <div class="challenge-banner-badge">\u{1F389} ESTOURO DE FESTA! \u{1F4A5}</div>
        <div class="challenge-banner-title">\u{1F3C6} VOC\xCA VENCEU O DESAFIO DO REL\xD3GIO!</div>
        <div class="challenge-banner-desc">
          Voc\xEA completou a fase em <b>${fmtT(totalTime)}</b>, batendo sua meta de <b>${fmtT(targetTime)}</b>!<br>
          <i>Super r\xE1pido, focado e preciso! Parab\xE9ns! \u26A1</i>
        </div>
      </div>
    `;
    } else if (challengeLost) {
      beep(180, 0.4, "sawtooth", 0.15);
      challengeHtml = `
      <div class="challenge-banner failed">
        <div class="challenge-banner-badge">\u23F0 TEMPO ESGOTADO \u{1F4A5}</div>
        <div class="challenge-banner-title">\u{1F422} N\xC3O DEU TEMPO DESTA VEZ!</div>
        <div class="challenge-banner-desc">
          Voc\xEA terminou em <b>${fmtT(totalTime)}</b>, mas sua meta era <b>${fmtT(targetTime)}</b>.<br>
          <span>N\xE3o desanime! Respire fundo e tente de novo para superar o rel\xF3gio! \u{1F680}</span>
        </div>
      </div>
    `;
    }
    const uniq = L.plannedTotal || (L.phase ? L.phase.qpp || L.phase.problems.length : 1);
    const acc = uniq ? Math.round(L.firstTryCorrect / uniq * 100) : 0;
    let stars = 0;
    if (!failed) stars = L.mistakes === 0 ? 3 : L.mistakes <= 2 ? 2 : 1;
    const mins = Math.max(0, Math.round((Date.now() - L.startWall) / 6e4));
    P.day.minutesToday += mins;
    P.day.errorsToday += L.mistakes;
    P.historyStats[P.day.key] = { e: P.day.errorsToday, m: P.day.minutesToday };
    const previousStars = L.phase ? P.stars[L.phase.id] ?? 0 : 0;
    const tierMult = L.phase?.tier === 3 ? 2 : L.phase?.tier === 2 ? 1.5 : 1;
    const baseGain = FOCUS_XP_BLOCKED ? 0 : L.firstTryCorrect * 10 + (failed ? 0 : 20 * stars);
    if (L.phase) {
      const id = L.phase.id;
      P.stars[id] = Math.max(previousStars, stars);
      if (!failed) P.bestTime[id] = Math.min(P.bestTime[id] ?? Infinity, totalTime);
      if (previousStars < 3 && !FOCUS_XP_BLOCKED) addXp(Math.round(baseGain * tierMult));
      if (failed) freezeDay();
    } else {
      if (!FOCUS_XP_BLOCKED) addXp(Math.round(L.firstTryCorrect * 8 * tierMult));
    }
    let promoHtml = "";
    if (!failed && L.phase && stars >= 3) {
      const g = L.phase.grade;
      const currentTier = L.phase.tier;
      const gradePhases = buildPhases(CURRENT_SUBJ, currentTier).filter((p) => p.grade === g);
      const allMastered = gradePhases.every((p) => (P.stars[p.id] ?? 0) >= 3);
      if (allMastered && currentTier < 3 && getGradeTier(CURRENT_SUBJ, g) === currentTier) {
        const nextTier = currentTier + 1;
        setGradeTier(CURRENT_SUBJ, g, nextTier);
        const tierName = nextTier === 3 ? "N\xEDvel 3: MESTRE (Olimp\xEDadas / Avan\xE7ado) \u{1F451}" : "N\xEDvel 2: DESAFIO (Quest\xF5es Mais Dif\xEDceis) \u{1F525}";
        promoHtml = `
        <div class="promo-banner">
          \u{1F680} <b>PARAB\xC9NS! VOC\xCA EVOLUIU!</b><br>
          Voc\xEA dominou todas as fases do <b>${g}\xBA ano</b> com excel\xEAncia!<br>
          <b>${tierName}</b> foi desbloqueado com quest\xF5es mais dif\xEDceis e b\xF4nus de XP!
        </div>`;
        fanfare();
      }
    }
    save();
    if (!failed && stars >= 2 && !promoHtml && !challengeWon) fanfare();
    $("res-stars").innerHTML = failed ? "" : [1, 2, 3].map((i) => `<span class="${i <= stars ? "star-on" : "star-off"}">\u2605</span>`).join("");
    $("res-title").textContent = failed ? "Acabaram as vidas! Tente de novo" : challengeWon ? "\u{1F389} Desafio Conclu\xEDdo com Sucesso!" : acc === 100 ? "\u{1F31F} Fase perfeita!" : challengeLost ? "\u23F0 Tempo Esgotado!" : "Fase conclu\xEDda!";
    const avg = L.times.length ? totalTime / L.times.length : 0;
    const goalNote = !ACTIVE.admin && P.day.goalMet ? `<div class="stat-line good"><span>Meta do dia</span><b>\u2714 Batida! YouTube liberado</b></div>` : "";
    const focusNote = FOCUS_XP_BLOCKED ? `<div class="stat-line bad"><span>Modo Foco</span><b>\u{1F6AB} XP zerado (${FOCUS_DISTRACTIONS_COUNT} distra\xE7\xF5es na fase)</b></div>` : FOCUS_DISTRACTIONS_COUNT > 0 ? `<div class="stat-line"><span>Distra\xE7\xF5es na li\xE7\xE3o</span><b>${FOCUS_DISTRACTIONS_COUNT} aviso(s)</b></div>` : "";
    const challengeStat = targetTime > 0 ? `
    <div class="stat-line ${challengeWon ? "good" : "bad"}">
      <span>Meta do Desafio</span>
      <b>${fmtT(targetTime)} (${challengeWon ? "\u2714 Batida!" : "\u274C Ultrapassou"})</b>
    </div>` : "";
    $("res-stats").innerHTML = `
    ${promoHtml}
    ${challengeHtml}
    <div class="stat-line"><span>Acertos de primeira</span><b>${L.firstTryCorrect}/${uniq} (${acc}%)</b></div>
    <div class="stat-line"><span>Erros</span><b>${L.mistakes}</b></div>
    <div class="stat-line"><span>Tempo total</span><b>${fmtT(totalTime)}</b></div>
    ${challengeStat}
    <div class="stat-line"><span>Tempo m\xE9dio por quest\xE3o</span><b>${fmtT(avg)}</b></div>
    <div class="stat-line"><span>Vidas restantes</span><b>${Math.max(0, L.hearts)}</b></div>${focusNote}${goalNote}`;
    const donePhase = L.phase;
    const practiceTopic = L.practiceTopicId;
    const navigateNext = (targetAction) => {
      if (shouldTakeBreak()) {
        openBreakScreen(targetAction);
      } else {
        targetAction();
      }
    };
    $("btn-next-phase").hidden = failed || !donePhase;
    $("btn-retry").onclick = () => {
      navigateNext(() => {
        if (donePhase) startPhase(donePhase);
        else if (practiceTopic === "__smart") startSmartPractice();
        else if (practiceTopic) startPractice(practiceTopic);
      });
    };
    $("btn-to-map").onclick = () => {
      navigateNext(() => {
        if (donePhase) {
          renderMap(donePhase.grade, donePhase.tier);
          show("screen-map");
        } else {
          renderHome();
          show("screen-home");
        }
      });
    };
    $("btn-next-phase").onclick = () => {
      if (!donePhase) return;
      navigateNext(() => {
        const currentGradePhases = buildPhases(CURRENT_SUBJ, donePhase.tier).filter((p) => p.grade === donePhase.grade);
        const nxt = currentGradePhases.find((p) => p.index === donePhase.index + 1);
        if (nxt) startPhase(nxt);
        else {
          renderMap(donePhase.grade, donePhase.tier);
          show("screen-map");
        }
      });
    };
    hud();
    stopFocusCam();
    L = null;
    show("screen-results");
  }
  var exSteps = [];
  var exIdx = 0;
  var exOnClose = null;
  function openExplain(q, onClose) {
    exSteps = q.steps;
    exIdx = 0;
    exOnClose = onClose ?? null;
    $("overlay").hidden = false;
    renderExplainStep();
  }
  function renderExplainStep() {
    const st = exSteps[exIdx];
    $("explain-step-html").innerHTML = st.html ? `<div class="explain-step">${st.html}</div>` : "";
    $("explain-text").textContent = st.text;
    $("explain-pos").textContent = `${exIdx + 1}/${exSteps.length}`;
    $("explain-prev").disabled = exIdx === 0;
    $("explain-next").textContent = exIdx === exSteps.length - 1 ? "Entendi!" : "Pr\xF3ximo passo";
    const lang = getSubjectLang(CURRENT_SUBJ);
    const explainSpeakBtn = $("btn-explain-speak");
    if (explainSpeakBtn) {
      explainSpeakBtn.onclick = () => speak(st.text, lang);
    }
    speak(st.text, lang);
  }
  $("explain-prev").onclick = () => {
    if (exIdx > 0) {
      exIdx--;
      renderExplainStep();
    }
  };
  $("explain-next").onclick = () => {
    if (exIdx < exSteps.length - 1) {
      exIdx++;
      renderExplainStep();
      return;
    }
    $("overlay").hidden = true;
    const cb = exOnClose;
    exOnClose = null;
    cb?.();
  };
  $("btn-howto").onclick = () => {
    if (L) openExplain(L.queue[L.qi]);
  };
  var CHAT = { topic: null, history: [] };
  function convoBubble(role, text, hint) {
    const log = $("convo-log");
    const div = document.createElement("div");
    div.className = "convo-bubble " + (role === "bot" ? "convo-bot" : "convo-user");
    div.innerHTML = `<div>${text}</div>` + (hint ? `<div class="convo-hint">${hint}</div>` : "");
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }
  function startConverse() {
    CHAT = { topic: null, history: [] };
    $("convo-log").innerHTML = "";
    $("convo-input").placeholder = "Sobre o que vamos conversar hoje?";
    show("screen-converse");
    const greeting = "Hi! What do you want to talk about today?";
    convoBubble("bot", greeting, "Oi! Sobre o que voc\xEA quer conversar hoje? Pode ser futebol, um filme, um jogo... qualquer coisa!");
    speak(greeting, "en-US");
  }
  async function sendChatMessage() {
    const input = $("convo-input");
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    convoBubble("user", text);
    const isFirst = !CHAT.topic;
    if (isFirst) {
      CHAT.topic = text;
      input.placeholder = "Continue a conversa (pode ser em portugu\xEAs)...";
    }
    const historyBeforeThis = [...CHAT.history];
    CHAT.history.push({ role: "user", text });
    const loading = convoBubble("bot", "\u2026");
    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: CHAT.topic, history: historyBeforeThis, message: text })
      });
      const data = await res.json();
      loading.remove();
      if (!res.ok || data.error) {
        convoBubble("bot", "Oops! I could not reach the AI.", `Erro: ${data.error ?? "servidor indispon\xEDvel"}. Verifique se o backend est\xE1 rodando (npm run server).`);
        return;
      }
      convoBubble("bot", data.en, data.pt);
      CHAT.history.push({ role: "bot", text: data.en });
      speak(data.en, "en-US");
      addXp(5);
      save();
      hud();
    } catch {
      loading.remove();
      convoBubble("bot", "Oops! I could not reach the AI.", "N\xE3o consegui falar com o servidor de IA. Rode 'npm run server' no terminal e recarregue a p\xE1gina.");
    }
  }
  $("btn-convo-send").onclick = () => sendChatMessage();
  $("convo-input").addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") sendChatMessage();
  });
  $("btn-convo-next").onclick = () => startConverse();
  $("btn-convo-close").onclick = () => {
    window.speechSynthesis?.cancel();
    renderHome();
    show("screen-home");
  };
  function drawDashSpeedChart(canvas, p) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width = canvas.clientWidth || 320;
    const H = canvas.height = canvas.clientHeight || 140;
    ctx.clearRect(0, 0, W, H);
    const logs = p.log.slice(-15);
    if (!logs.length) {
      ctx.fillStyle = "#868e96";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Responda mais exerc\xEDcios para ver o gr\xE1fico!", W / 2, H / 2);
      return;
    }
    const times = logs.map((l) => l.dt);
    const maxT = Math.max(10, Math.ceil(Math.max(...times) / 5) * 5);
    const padL = 30, padR = 15, padT = 15, padB = 25;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    ctx.strokeStyle = "#eef2f6";
    ctx.lineWidth = 1;
    ctx.fillStyle = "#8a9bab";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "right";
    for (const s of [0, Math.round(maxT / 2), maxT]) {
      const y = padT + plotH - s / maxT * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(W - padR, y);
      ctx.stroke();
      ctx.fillText(`${s}s`, padL - 4, y + 3);
    }
    const stepX = plotW / Math.max(1, logs.length - 1);
    const pts = logs.map((l, i) => ({
      x: padL + i * stepX,
      y: padT + plotH - Math.min(maxT, l.dt) / maxT * plotH
    }));
    const smoothPath = () => {
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        const midX = (pts[i - 1].x + pts[i].x) / 2;
        const midY = (pts[i - 1].y + pts[i].y) / 2;
        ctx.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, midX, midY);
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    };
    const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, "rgba(25,113,194,0.28)");
    grad.addColorStop(1, "rgba(25,113,194,0)");
    ctx.beginPath();
    ctx.moveTo(pts[0].x, padT + plotH);
    ctx.lineTo(pts[0].x, pts[0].y);
    smoothPath();
    ctx.lineTo(pts[pts.length - 1].x, padT + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.beginPath();
    smoothPath();
    ctx.strokeStyle = "#1971c2";
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.stroke();
    logs.forEach((l, i) => {
      const { x, y } = pts[i];
      const color = l.ok ? l.dt <= 5 ? "#2f9e44" : "#f59f00" : "#e03131";
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fillStyle = `${color}33`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  }
  function drawDashTimeChart(canvas, p) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width = canvas.clientWidth || 320;
    const H = canvas.height = canvas.clientHeight || 140;
    ctx.clearRect(0, 0, W, H);
    const days = last7Keys();
    const vals = days.map((k) => k === p.day.key ? p.day.minutesToday : p.historyStats[k]?.m ?? 0);
    const maxM = Math.max(15, Math.ceil(Math.max(...vals) / 5) * 5);
    const padL = 30, padR = 15, padT = 20, padB = 25;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    ctx.strokeStyle = "#eef2f6";
    ctx.lineWidth = 1;
    ctx.fillStyle = "#8a9bab";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "right";
    for (const m of [0, Math.round(maxM / 2), maxM]) {
      const y = padT + plotH - m / maxM * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(W - padR, y);
      ctx.stroke();
      ctx.fillText(`${m}m`, padL - 4, y + 3);
    }
    const bw = plotW / days.length * 0.65;
    const gap = plotW / days.length;
    const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "S\xE1b"];
    days.forEach((k, i) => {
      const v = vals[i];
      const x = padL + i * gap + (gap - bw) / 2;
      const bh = v / maxM * plotH;
      const y = padT + plotH - bh;
      const isToday = k === p.day.key;
      const barGrad = ctx.createLinearGradient(0, y, 0, padT + plotH);
      if (isToday) {
        barGrad.addColorStop(0, "#51cf66");
        barGrad.addColorStop(1, "#2f9e44");
      } else {
        barGrad.addColorStop(0, "#74c0fc");
        barGrad.addColorStop(1, "#4dabf7");
      }
      ctx.fillStyle = barGrad;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(x, y, bw, Math.max(2, bh), [4, 4, 0, 0]);
      } else {
        ctx.rect(x, y, bw, Math.max(2, bh));
      }
      ctx.fill();
      if (v > 0) {
        ctx.fillStyle = "#17324d";
        ctx.font = "bold 9px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${v}m`, x + bw / 2, y - 4);
      }
      const [year, month, dayNum] = k.split("-").map(Number);
      const dtObj = new Date(year, month - 1, dayNum);
      const dName = isToday ? "Hoje" : dayNames[dtObj.getDay()];
      ctx.fillStyle = isToday ? "#2f9e44" : "#8a9bab";
      ctx.font = isToday ? "bold 10px sans-serif" : "10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(dName, x + bw / 2, H - 8);
    });
  }
  function computeStreak(p) {
    let streak = 0;
    const d = /* @__PURE__ */ new Date();
    if (p.day.xpToday > 0) {
      streak = 1;
      d.setDate(d.getDate() - 1);
    }
    for (let i = 0; i < 365; i++) {
      const k = dateKeyOf(d);
      if ((p.history[k] ?? 0) > 0) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else break;
    }
    return streak;
  }
  function animateValue(el, to, suffix = "", duration = 700) {
    const t0 = performance.now();
    const step = (t) => {
      const prog = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - prog, 3);
      el.textContent = `${Math.round(to * eased)}${suffix}`;
      if (prog < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function renderDash(targetKidId) {
    hud();
    const targetProfile = targetKidId ? REG.profiles.find((p) => p.id === targetKidId) ?? ACTIVE : ACTIVE.admin ? REG.profiles.find((p) => !p.admin) ?? ACTIVE : ACTIVE;
    const curP = targetProfile.id === ACTIVE.id ? P : loadProgress(targetProfile.id);
    const title = $("dash-title");
    if (title) {
      title.textContent = ACTIVE.admin ? `\u{1F4CA} Desempenho e Tempo de ${targetProfile.name}` : "\u{1F4CA} Meu Desempenho e Tempo de Estudo";
    }
    const allStars = Object.values(curP.stars);
    const donePhases = allStars.filter((s) => s > 0).length;
    const totA = Object.values(curP.mastery).reduce((s, m) => s + m.a, 0);
    const totC = Object.values(curP.mastery).reduce((s, m) => s + m.c, 0);
    const acc = totA ? Math.round(totC / totA * 100) : 0;
    const todayMin = curP.day.minutesToday ?? 0;
    const rows = curP.log;
    const avgSec = rows.length ? (rows.reduce((s, r) => s + r.dt, 0) / rows.length).toFixed(1) : "--";
    const goal = ACTIVE.admin ? dailyGoalFor(targetProfile, curP) : dailyGoal();
    const goalPct = goal ? Math.min(100, Math.round(curP.day.xpToday / goal * 100)) : 0;
    const streak = computeStreak(curP);
    const RING_R = 52, RING_C = 2 * Math.PI * RING_R;
    $("dash-summary").innerHTML = `
    <div class="dash-hero">
      <div class="dash-ring-wrap">
        <svg viewBox="0 0 120 120" class="dash-ring">
          <circle cx="60" cy="60" r="${RING_R}" class="ring-track" />
          <circle cx="60" cy="60" r="${RING_R}" class="ring-fill" stroke-dasharray="${RING_C.toFixed(1)}" stroke-dashoffset="${RING_C.toFixed(1)}" />
        </svg>
        <div class="dash-ring-label"><b id="dash-ring-pct">0%</b><span>da meta</span></div>
      </div>
      <div class="dash-hero-info">
        <div class="dash-hero-row"><span class="dash-hero-icon">\u2B50</span><span><b id="dash-hero-xp">0</b> / ${goal} XP hoje</span></div>
        <div class="dash-hero-row"><span class="dash-hero-icon">\u{1F525}</span><span><b>${streak}</b> dia${streak === 1 ? "" : "s"} seguido${streak === 1 ? "" : "s"}</span></div>
        <div class="dash-hero-row"><span class="dash-hero-icon">\u{1F3C6}</span><span><b>${donePhases}</b> fase${donePhases === 1 ? "" : "s"} conclu\xEDda${donePhases === 1 ? "" : "s"}</span></div>
      </div>
    </div>
    <div class="dash-stat-grid">
      <div class="dash-stat-box" style="--sc:#1971c2">
        <span class="icon">\u23F1\uFE0F</span>
        <span><span class="lbl">Tempo Hoje</span><span class="val" id="dash-val-time">0 min</span></span>
      </div>
      <div class="dash-stat-box" style="--sc:#f59f00">
        <span class="icon">\u26A1</span>
        <span><span class="lbl">Velocidade M\xE9dia</span><span class="val">${avgSec}s</span></span>
      </div>
      <div class="dash-stat-box" style="--sc:#2f9e44">
        <span class="icon">\u{1F3AF}</span>
        <span><span class="lbl">Precis\xE3o Geral</span><span class="val" id="dash-val-acc">0%</span></span>
      </div>
      <div class="dash-stat-box" style="--sc:#845ef7">
        <span class="icon">\u2B50</span>
        <span><span class="lbl">XP Total</span><span class="val" id="dash-val-xp">0</span></span>
      </div>
    </div>`;
    requestAnimationFrame(() => {
      const fillEl = document.querySelector("#dash-summary .ring-fill");
      if (fillEl) fillEl.style.strokeDashoffset = String(RING_C * (1 - goalPct / 100));
      const pctEl = $("dash-ring-pct");
      if (pctEl) animateValue(pctEl, goalPct, "%");
      const xpTodayEl = $("dash-hero-xp");
      if (xpTodayEl) animateValue(xpTodayEl, curP.day.xpToday);
      const timeEl = $("dash-val-time");
      if (timeEl) animateValue(timeEl, todayMin, " min");
      const accEl = $("dash-val-acc");
      if (accEl) animateValue(accEl, acc, "%");
      const xpEl = $("dash-val-xp");
      if (xpEl) animateValue(xpEl, curP.xp);
      const speedCanvas = $("dash-speed-chart");
      if (speedCanvas) drawDashSpeedChart(speedCanvas, curP);
      const timeCanvas = $("dash-time-chart");
      if (timeCanvas) drawDashTimeChart(timeCanvas, curP);
    });
    const gradesBox = $("dash-grades");
    gradesBox.innerHTML = "";
    for (const g of [1, 2, 3, 4, 5, 6]) {
      const curTier = getGradeTier(CURRENT_SUBJ, g);
      const phs = buildPhases(CURRENT_SUBJ, curTier).filter((p) => p.grade === g);
      const done = phs.filter((p) => (curP.stars[p.id] ?? 0) > 0).length;
      const pct = phs.length ? Math.round(done / phs.length * 100) : 0;
      const tierLabel = curTier === 3 ? "\u{1F451} N\xEDvel 3 (Mestre)" : curTier === 2 ? "\u{1F525} N\xEDvel 2 (Desafio)" : "\u2B50 N\xEDvel 1";
      const card = document.createElement("div");
      card.className = "dash-card dash-grade-card";
      card.style.setProperty("--g", GRADE_COLORS[g]);
      card.style.animationDelay = `${(g - 1) * 40}ms`;
      card.innerHTML = `
      <div class="dgc-top">
        <span class="dgc-badge">${g}</span>
        <b>${g}\xBA ano\uFF08${g}\u306D\u3093\uFF09</b>
        <span class="tier-pill tier-${curTier}">${tierLabel}</span>
      </div>
      <div style="font-size:0.85rem;color:var(--muted);margin:6px 0 2px;">${done}/${phs.length} fases conclu\xEDdas (${pct}%)</div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>`;
      gradesBox.appendChild(card);
    }
    const weak = Object.entries(curP.mastery).filter(([, m]) => isWeakMastery(m)).sort((x, y) => x[1].c / x[1].a - y[1].c / y[1].a).slice(0, 4);
    const wb = $("dash-weak");
    wb.innerHTML = weak.length ? "" : '<p class="muted">Nenhum ponto fraco no momento \u2014 continue assim! \u{1F389}</p>';
    for (const [tid, m] of weak) {
      const pct = Math.round(m.c / m.a * 100);
      const avgSecTopic = avgSecFor(curP, tid);
      const avgTxt = avgSecTopic ? ` \u2022 tempo m\xE9dio ${avgSecTopic}s` : "";
      const div = document.createElement("div");
      div.className = "weak-item";
      div.innerHTML = `<span class="wi-info"><b>${topicName(tid)}</b><span>${pct}% de acerto (${m.c}/${m.a})${avgTxt}</span></span>`;
      const btn = document.createElement("button");
      btn.className = "ghost-btn";
      btn.textContent = "Praticar";
      btn.onclick = () => startPractice(tid);
      div.appendChild(btn);
      wb.appendChild(div);
    }
    const backBtn = $("btn-dash-back");
    if (backBtn) {
      backBtn.textContent = ACTIVE.admin ? "Voltar ao Painel Pai&M\xE3e" : "Voltar para o In\xEDcio";
      backBtn.onclick = () => {
        if (ACTIVE.admin) {
          renderParent();
          show("screen-parent");
        } else {
          cleanupAll();
          renderHome();
          show("screen-home");
        }
      };
    }
  }
  var STRATS = {
    add: [
      { t: "Da esquerda para a direita", d: "Some primeiro as dezenas, depois as unidades. Ex.: 47+38 \u2192 40+30=70, 7+8=15 \u2192 85." },
      { t: "Amigos do 10", d: "Complete para chegar em 10: 8 pede 2, 7 pede 3. Junte os 10s no final." },
      { t: "Compensar", d: "19+27 = 20+26 (tirou 1 de um, deu ao outro). N\xFAmeros redondos s\xE3o mais f\xE1ceis." },
      { t: "Imagine um soroban", d: "Visualize as contas do \xE1baco japon\xEAs: cada coluna \xE9 uma casa (unidade, dezena\u2026)." }
    ],
    sub: [
      { t: "Contar para cima", d: "Em 52\u221248, pergunte: 48 mais quanto chega em 52? S\xE3o s\xF3 4!" },
      { t: "Arredondar e corrigir", d: "83\u221229 = 83\u221230+1 = 54. Arredonde para baixo e devolva a diferen\xE7a." },
      { t: "Da esquerda para a direita", d: "Subtraia as dezenas primeiro, depois ajuste as unidades." }
    ],
    mul: [
      { t: "Decompor", d: "23\xD74 = (20\xD74)+(3\xD74) = 80+12 = 92." },
      { t: "\xD75 = metade de \xD710", d: "36\xD75 = 360\xF72 = 180." },
      { t: "\xD79 = \xD710 menos uma vez", d: "47\xD79 = 470\u221247 = 423." },
      { t: "Dobre e dobre", d: "\xD74 = dobrar duas vezes: 18\xD74 = 36\u219272." }
    ],
    mix: []
  };
  var MIX_NOTE = { t: "Misto + e \u2212", d: "V\xE1 acumulando: some um n\xFAmero, j\xE1 subtraia o pr\xF3ximo, sempre da esquerda para a direita." };
  var AC = { op: "add", digits: 2, terms: 3, speedMs: 1500, rounds: 10 };
  var anzanTimers = [];
  function renderAnzanCfg() {
    syncCfgOutputs();
    renderStrategies();
  }
  function syncCfgOutputs() {
    $("out-digits").textContent = String(AC.digits);
    $("out-terms").textContent = String(AC.terms);
    $("out-speed").textContent = `${(AC.speedMs / 1e3).toFixed(1)}s`;
    $("out-rounds").textContent = String(AC.rounds);
  }
  function renderStrategies() {
    const box = $("anzan-strategies");
    const cards = AC.op === "mix" ? [MIX_NOTE, ...STRATS.add.slice(0, 2)] : STRATS[AC.op];
    box.innerHTML = cards.map((c) => `<div class="strat-card"><b>${c.t}</b><br>${c.d}</div>`).join("");
  }
  for (const [id, key, out] of [
    ["anzan-op", "op", null],
    ["anzan-digits", "digits", "out-digits"],
    ["anzan-terms", "terms", "out-terms"],
    ["anzan-speed", "speedMs", "out-speed"],
    ["anzan-rounds", "rounds", "out-rounds"]
  ]) {
    const el = $(id);
    el.addEventListener("input", () => {
      const v = el.value;
      if (key === "op") AC.op = v;
      else AC[key] = +v;
      syncCfgOutputs();
      renderStrategies();
    });
  }
  $("btn-anzan-start").onclick = () => anzanStart();
  var AR = null;
  function anzanTerm(digits) {
    const lo = 10 ** (digits - 1), hi = 10 ** digits - 1;
    return lo + Math.floor(Math.random() * (hi - lo + 1));
  }
  function buildRound(cfg) {
    if (cfg.op === "mul") {
      const a = anzanTerm(cfg.digits), b = anzanTerm(Math.min(2, cfg.digits));
      return { terms: [a, b], answer: a * b };
    }
    const terms = [anzanTerm(cfg.digits)];
    let acc = terms[0];
    for (let i = 1; i < cfg.terms; i++) {
      let sign = cfg.op === "mix" ? Math.random() < 0.55 || acc <= 1 ? 1 : -1 : cfg.op === "add" ? 1 : -1;
      let t = anzanTerm(cfg.digits);
      if (sign < 0 && t >= acc) t = Math.max(1, Math.floor(acc * Math.random()));
      terms.push(sign * t);
      acc += sign * t;
    }
    return { terms, answer: acc };
  }
  function anzanStart() {
    AR = { round: 0, correct: 0, times: [], log: [], startWall: Date.now() };
    startGamma();
    $("anzan-progress").style.width = "0%";
    $("anzan-count").textContent = `0/${AC.rounds}`;
    show("screen-anzan-play");
    buildKeypad();
    nextAnzanRound();
  }
  function anzanStop(silent = false) {
    for (const t of anzanTimers) clearTimeout(t);
    anzanTimers = [];
    AR = null;
    stopGamma();
    if (!silent) {
      renderAnzanCfg();
      show("screen-anzan-cfg");
    }
  }
  $("btn-anzan-stop").onclick = () => anzanStop();
  function nextAnzanRound() {
    if (!AR) return;
    if (AR.round >= AC.rounds) return anzanFinish();
    const { terms, answer: answer2 } = buildRound(AC);
    AR.currentAnswer = answer2;
    AR.round++;
    $("anzan-count").textContent = `${AR.round}/${AC.rounds}`;
    $("anzan-progress").style.width = `${(AR.round - 1) / AC.rounds * 100}%`;
    $("flash-num").className = "countdown";
    $("flash-hint").textContent = AC.op === "mul" ? "multiplique!" : "some de cabe\xE7a!";
    let delay = 0;
    for (const n of ["3", "2", "1"]) {
      anzanTimers.push(window.setTimeout(() => {
        $("flash-num").textContent = n;
      }, delay));
      delay += 600;
    }
    anzanTimers.push(window.setTimeout(() => {
      if (!AR) return;
      $("flash-num").className = "";
      let i = 0;
      const showTerm = () => {
        if (!AR) return;
        if (i >= terms.length) return askAnzan(answer2);
        $("flash-num").textContent = String(terms[i]);
        i++;
        anzanTimers.push(window.setTimeout(showTerm, AC.speedMs));
      };
      showTerm();
    }, delay));
    AR.entry = "";
    $("anzan-entry").textContent = "?";
    $("anzan-input-wrap").hidden = true;
    $("anzan-feedback").textContent = "";
  }
  function askAnzan(_answer) {
    if (!AR) return;
    $("flash-num").textContent = "?";
    $("flash-hint").textContent = "quanto deu?";
    AR.askedAt = performance.now();
    AR.entry = "";
    $("anzan-entry").textContent = "_";
    $("anzan-input-wrap").hidden = false;
  }
  function keyPress(k) {
    const ar = AR;
    if (!ar || $("anzan-input-wrap").hidden) return;
    if (k === "del") ar.entry = (ar.entry ?? "").slice(0, -1);
    else if (k === "ok") return submitAnzan();
    else if ((ar.entry ?? "").length < 9) ar.entry = (ar.entry ?? "") + k;
    $("anzan-entry").textContent = ar.entry || "_";
  }
  function submitAnzan() {
    const ar = AR;
    if (!ar || !ar.entry) return;
    const dt = (performance.now() - (ar.askedAt ?? performance.now())) / 1e3;
    const got = parseInt(ar.entry, 10);
    const ok = got === ar.currentAnswer;
    recordAnswer(`anzan-${AC.op}-d${AC.digits}`, ok, dt);
    ar.times.push(dt);
    if (ok) ar.correct++;
    ar.log.push(`#${ar.round}: ${got} ${ok ? "\u2713" : `\u2717 (era ${ar.currentAnswer})`} \u2014 ${dt.toFixed(1)}s`);
    const fb = $("anzan-feedback");
    fb.textContent = ok ? `Isso! ${ar.currentAnswer} em ${dt.toFixed(1)}s` : `Era ${ar.currentAnswer}. Voc\xEA disse ${got}.`;
    fb.className = ok ? "ok" : "no";
    if (ok) beep(880, 0.12, "sine", 0.18);
    else wrongBuzz();
    anzanTimers.push(window.setTimeout(nextAnzanRound, 1400));
  }
  function buildKeypad() {
    const kp = $("keypad");
    kp.innerHTML = "";
    for (const k of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", "ok"]) {
      const b = document.createElement("button");
      b.className = "key" + (k === "ok" ? " ok" : k === "del" ? " del" : "");
      b.textContent = k === "del" ? "\u232B" : k === "ok" ? "OK" : k;
      b.onclick = () => keyPress(k);
      kp.appendChild(b);
    }
  }
  document.addEventListener("keydown", (ev) => {
    if (!($("screen-anzan-play") instanceof HTMLElement) || $("screen-anzan-play").hidden) return;
    if (/^[0-9]$/.test(ev.key)) keyPress(ev.key);
    else if (ev.key === "Backspace") keyPress("del");
    else if (ev.key === "Enter") keyPress("ok");
  });
  function anzanFinish() {
    const ar = AR;
    if (!ar) return;
    stopGamma();
    const avg = ar.times.length ? ar.times.reduce((s, t) => s + t, 0) / ar.times.length : 0;
    const pct = Math.round(ar.correct / AC.rounds * 100);
    P.day.minutesToday += Math.max(0, Math.round((Date.now() - ar.startWall) / 6e4));
    P.day.errorsToday += AC.rounds - ar.correct;
    P.historyStats[P.day.key] = { e: P.day.errorsToday, m: P.day.minutesToday };
    addXp(ar.correct * 5);
    save();
    hud();
    $("flash-num").textContent = pct >= 80 ? "\u3059\u3054\u3044!" : pct >= 50 ? "Bom!" : "Continue treinando!";
    $("flash-hint").innerHTML = `<b>${ar.correct}/${AC.rounds} certos (${pct}%)</b> \u2022 tempo m\xE9dio ${avg.toFixed(1)}s<br>` + ar.log.join("<br>");
    $("anzan-input-wrap").hidden = true;
    $("anzan-progress").style.width = "100%";
    AR = null;
  }
  var PROFILE_COLORS = ["#2f9e44", "#e64980", "#f59f00", "#7048e8", "#1971c2", "#e8590c"];
  function fallbackSha256(ascii) {
    function rightRotate(value, amount) {
      return value >>> amount | value << 32 - amount;
    }
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    const lengthProperty = "length";
    let i = 0, j = 0;
    let result = "";
    const words = [];
    const asciiBitLength = ascii[lengthProperty] * 8;
    let hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (i = 0; i < 300; i += candidate) {
          isComposite[i] = true;
        }
        hash[primeCounter] = mathPow(candidate, 0.5) * maxWord | 0;
        k[primeCounter++] = mathPow(candidate, 1 / 3) * maxWord | 0;
      }
    }
    hash = hash.slice(0, 8);
    ascii += "\x80";
    while (ascii[lengthProperty] % 64 - 56) ascii += "\0";
    for (i = 0; i < ascii[lengthProperty]; i++) {
      j = ascii.charCodeAt(i);
      if (j >> 8) return "";
      words[i >> 2] |= j << (3 - i) % 4 * 8;
    }
    words[words[lengthProperty]] = asciiBitLength / maxWord | 0;
    words[words[lengthProperty]] = asciiBitLength;
    for (j = 0; j < words[lengthProperty]; ) {
      const w = words.slice(j, j += 16);
      const oldHash = hash.slice(0);
      for (i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const s0 = rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ w15 >>> 3;
        const s1 = rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ w2 >>> 10;
        const temp1 = hash[7] + (rightRotate(hash[4], 6) ^ rightRotate(hash[4], 11) ^ rightRotate(hash[4], 25)) + (hash[4] & hash[5] ^ ~hash[4] & hash[6]) + k[i] + (w[i] = i < 16 ? w[i] : w[i - 16] + s0 + w[i - 7] + s1 | 0);
        const temp2 = (rightRotate(hash[0], 2) ^ rightRotate(hash[0], 13) ^ rightRotate(hash[0], 22)) + (hash[0] & hash[1] ^ hash[0] & hash[2] ^ hash[1] & hash[2]);
        hash = [temp1 + temp2 | 0, hash[0], hash[1], hash[2], hash[3] + temp1 | 0, hash[4], hash[5], hash[6]];
      }
      for (i = 0; i < 8; i++) {
        hash[i] = hash[i] + oldHash[i] | 0;
      }
    }
    for (i = 0; i < 8; i++) {
      for (j = 3; j >= 0; j--) {
        const b = hash[i] >> 8 * j & 255;
        result += (b < 16 ? "0" : "") + b.toString(16);
      }
    }
    return result;
  }
  async function sha256Hex(text) {
    try {
      if (typeof window !== "undefined" && window.crypto && window.crypto.subtle && typeof window.crypto.subtle.digest === "function") {
        const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
        return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch {
    }
    return fallbackSha256(text);
  }
  function switchProfile(id) {
    save();
    let target = REG.profiles.find((p) => p.id === id);
    if (!target && id === "admin") {
      target = { id: "admin", name: "Pai&M\xE3e", admin: true, color: "#1971c2" };
      REG.profiles.push(target);
    }
    if (!target) return;
    ACTIVE = target;
    REG.activeId = target.id;
    saveActiveMeta();
    cleanupAll();
    P = loadProgressWithSync(target.id);
    fillProfileSelect();
    if (ACTIVE.admin) {
      renderParent();
      show("screen-parent");
    } else {
      renderHome();
      show("screen-home");
    }
  }
  var pinMode = "unlock";
  var pinCallback = null;
  function gateAdmin(cb) {
    pinMode = REG.pinHash ? "unlock" : "setup";
    pinCallback = cb;
    preparePinScreen();
    show("screen-pin");
  }
  function forcePinSetup() {
    pinMode = "change";
    pinCallback = null;
    preparePinScreen();
    show("screen-pin");
  }
  function preparePinScreen() {
    $("pin-title").textContent = pinMode === "unlock" ? "Painel Pai&M\xE3e \u2014 digite o PIN" : pinMode === "change" ? "Defina um novo PIN" : "Crie um PIN para o Painel Pai&M\xE3e";
    $("pin-msg").textContent = "";
    const pinInput = $("pin-input");
    const pinConf = $("pin-confirm");
    pinInput.value = "";
    const conf = $("pin-confirm-wrap");
    conf.hidden = pinMode === "unlock";
    if (!conf.hidden) pinConf.value = "";
    $("btn-pin-go").textContent = pinMode === "unlock" ? "Entrar" : "Salvar PIN";
    const forgotBtn = $("btn-pin-forgot");
    if (forgotBtn) forgotBtn.hidden = pinMode === "setup" || pinMode === "change";
    pinInput.onkeydown = (e) => {
      if (e.key === "Enter") {
        if (pinMode === "unlock" || conf.hidden) {
          $("btn-pin-go").click();
        } else {
          pinConf.focus();
        }
      }
    };
    pinConf.onkeydown = (e) => {
      if (e.key === "Enter") $("btn-pin-go").click();
    };
    setTimeout(() => pinInput.focus(), 100);
  }
  $("btn-pin-cancel").onclick = () => {
    pinCallback = null;
    fillProfileSelect();
    ACTIVE.admin ? (renderParent(), show("screen-parent")) : (renderHome(), show("screen-home"));
  };
  var btnForgot = $("btn-pin-forgot");
  if (btnForgot) btnForgot.onclick = () => forcePinSetup();
  $("btn-pin-go").onclick = async () => {
    const pinInp = $("pin-input");
    const pinConf = $("pin-confirm");
    const v = pinInp.value.trim();
    const msg = $("pin-msg");
    msg.textContent = "";
    if (!/^\d{4,8}$/.test(v)) {
      msg.textContent = "O PIN deve conter apenas n\xFAmeros, entre 4 e 8 d\xEDgitos (ex: 1234).";
      pinInp.focus();
      return;
    }
    const admin = REG.profiles.find((p) => p.admin) ?? { id: "admin", name: "Pai&M\xE3e", admin: true, color: "#1971c2" };
    if (!REG.profiles.some((p) => p.admin)) REG.profiles.push(admin);
    try {
      if (pinMode === "unlock") {
        const hash = await sha256Hex(v);
        if (hash !== REG.pinHash) {
          msg.textContent = "PIN incorreto. Tente novamente ou clique abaixo para redefinir.";
          pinInp.value = "";
          pinInp.focus();
          return;
        }
        pinMode = "unlock";
        const cb2 = pinCallback;
        pinCallback = null;
        if (cb2) cb2();
        else switchProfile(admin.id);
        return;
      }
      const c = pinConf.value.trim();
      if (!c) {
        msg.textContent = "Digite a confirma\xE7\xE3o do PIN no segundo campo.";
        pinConf.focus();
        return;
      }
      if (v !== c) {
        msg.textContent = "Os dois campos n\xE3o s\xE3o iguais. Digite o mesmo PIN nos dois.";
        pinConf.focus();
        return;
      }
      REG.pinHash = await sha256Hex(v);
      saveActiveMeta();
      pinMode = "unlock";
      msg.textContent = "";
      const cb = pinCallback;
      pinCallback = null;
      if (cb) cb();
      else switchProfile(admin.id);
    } catch (err) {
      msg.textContent = "Erro ao processar PIN: " + (err?.message || "tente novamente");
    }
  };
  function ageOf(pr) {
    if (!pr.birth) return pr.age ?? 7;
    const b = /* @__PURE__ */ new Date(`${pr.birth}T00:00:00`);
    if (isNaN(b.getTime())) return pr.age ?? 7;
    const n = /* @__PURE__ */ new Date();
    let a = n.getFullYear() - b.getFullYear();
    const m = n.getMonth() - b.getMonth();
    if (m < 0 || m === 0 && n.getDate() < b.getDate()) a--;
    return Math.min(120, Math.max(2, a));
  }
  function deleteProfile(id) {
    const pr = REG.profiles.find((p) => p.id === id);
    if (!pr || pr.admin) return;
    REG.profiles = REG.profiles.filter((p) => p.id !== id);
    if (REG.goals) delete REG.goals[id];
    localStorage.removeItem(progKey(id));
    if (ACTIVE.id === id) {
      const next = REG.profiles.find((p) => !p.admin) ?? REG.profiles[0];
      ACTIVE = next;
      REG.activeId = next.id;
      cleanupAll();
      P = loadProgressWithSync(next.id);
    }
    saveActiveMeta();
    fillProfileSelect();
    renderProfiles();
  }
  function renderProfiles() {
    hud();
    const list = $("profile-list");
    list.innerHTML = "";
    for (const pr of REG.profiles) {
      const card = document.createElement("div");
      card.className = "profile-card" + (pr.id === ACTIVE.id ? " active" : "");
      card.style.setProperty("--pc", pr.color);
      const kp = loadProgress(pr.id);
      const birthField = pr.admin ? "" : `<label class="age-edit">Nascimento <input type="date" class="age-input" value="${pr.birth ?? ""}" data-birth-for="${pr.id}"> <span class="muted">(${ageOf(pr)} anos)</span></label>
       <button class="danger-btn del-btn" data-del-for="${pr.id}">Excluir perfil</button>`;
      card.innerHTML = `<div class="avatar">${pr.admin ? "P&M" : pr.name.slice(0, 2).toUpperCase()}</div>
      <b>${pr.name}</b><div class="sub">${pr.admin ? "administra\xE7\xE3o" : `${kp.xp} XP \u2022 ${Object.values(kp.stars).filter((s) => s > 0).length} fases`}</div>${birthField}`;
      card.onclick = () => {
        if (pr.admin && REG.pinHash) gateAdmin(() => switchProfile(pr.id));
        else switchProfile(pr.id);
      };
      list.appendChild(card);
    }
    for (const inp of list.querySelectorAll("input[data-birth-for]")) {
      inp.onclick = (ev) => ev.stopPropagation();
      inp.onchange = () => {
        const pr = REG.profiles.find((x) => x.id === inp.dataset.birthFor);
        if (!pr) return;
        pr.birth = inp.value || void 0;
        saveActiveMeta();
        renderProfiles();
      };
    }
    for (const btn of list.querySelectorAll("button[data-del-for]")) {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        if (btn.dataset.arm !== "1") {
          btn.dataset.arm = "1";
          btn.textContent = "Apagar tudo? Confirma!";
          setTimeout(() => {
            btn.dataset.arm = "";
            btn.textContent = "Excluir perfil";
          }, 4e3);
          return;
        }
        deleteProfile(btn.dataset.delFor);
      };
    }
  }
  $("btn-new-profile").onclick = () => {
    const input = $("new-profile-name");
    const birthInput = $("new-profile-birth");
    const name = input.value.trim();
    if (!name) {
      input.focus();
      return;
    }
    const id = `kid${Date.now()}`;
    REG.profiles.push({ id, name, color: PROFILE_COLORS[REG.profiles.length % PROFILE_COLORS.length], birth: birthInput.value || void 0 });
    saveActiveMeta();
    input.value = "";
    birthInput.value = "";
    renderProfiles();
  };
  function weekKeys() {
    const now = /* @__PURE__ */ new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7);
    const keys = [];
    for (let i = 0; i < 7; i++) keys.push(dateKeyOf(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)));
    return keys;
  }
  function monthKeys() {
    const now = /* @__PURE__ */ new Date();
    const nDays = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const keys = [];
    for (let i = 1; i <= nDays; i++) keys.push(dateKeyOf(new Date(now.getFullYear(), now.getMonth(), i)));
    return keys;
  }
  function sumRange(p, keys) {
    let xp = 0, e = 0, m = 0;
    for (const k of keys) {
      if (k === p.day.key) {
        xp += p.day.xpToday;
        e += p.day.errorsToday;
        m += p.day.minutesToday;
        continue;
      }
      xp += p.history[k] ?? 0;
      const st = p.historyStats[k];
      if (st) {
        e += st.e;
        m += st.m;
      }
    }
    return { xp, e, m };
  }
  var contestScore = (r) => Math.max(0, r.xp - 2 * r.e + 2 * r.m);
  var contestTab = "week";
  function renderContest() {
    const keys = contestTab === "week" ? weekKeys() : monthKeys();
    $("contest-title").textContent = contestTab === "week" ? "\u{1F3C6} Campeonato da semana (seg\u2013dom)" : "\u{1F3C6} Campeonato do m\xEAs";
    $("tab-week").classList.toggle("on", contestTab === "week");
    $("tab-month").classList.toggle("on", contestTab === "month");
    const box = $("contest-list");
    box.innerHTML = "";
    const kids = REG.profiles.filter((p) => !p.admin).map((kid) => ({ kid, r: sumRange(loadProgress(kid.id), keys) }));
    kids.sort((a, b) => contestScore(b.r) - contestScore(a.r));
    if (!kids.length) {
      box.innerHTML = '<p class="muted">Nenhum perfil de aluno criado ainda.</p>';
      return;
    }
    const medals = ["\u{1F947}", "\u{1F948}", "\u{1F949}"];
    kids.forEach((row, idx) => {
      const s = contestScore(row.r);
      const div = document.createElement("div");
      div.className = "contest-row" + (idx === 0 ? " champ" : "");
      div.style.setProperty("--pc", row.kid.color);
      div.innerHTML = `
      <span class="medal">${medals[idx] ?? `${idx + 1}\xBA`}</span>
      <b>${row.kid.name}</b>
      <span class="cstat">${row.r.xp} XP</span>
      <span class="cstat">${row.r.e} erros</span>
      <span class="cstat">${row.r.m} min</span>
      <b class="cscore">${s} pts</b>`;
      box.appendChild(div);
    });
    const leader = kids[0];
    $("contest-note").textContent = `Pontua\xE7\xE3o = XP ganho \u2212 2\xD7erros + 2\xD7minutos. L\xEDder: ${leader.kid.name}.`;
  }
  $("tab-week").onclick = () => {
    contestTab = "week";
    renderContest();
  };
  $("tab-month").onclick = () => {
    contestTab = "month";
    renderContest();
  };
  $("btn-contest-close").onclick = () => {
    cleanupAll();
    renderHome();
    show("screen-home");
  };
  function drawKidChart(canvas, p) {
    const ctx2d = canvas.getContext("2d");
    if (!ctx2d) return;
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const d = /* @__PURE__ */ new Date();
      d.setDate(d.getDate() - i);
      days.push(dateKeyOf(d));
    }
    const vals = days.map((k) => k === p.day.key ? p.day.xpToday : p.history[k] ?? 0);
    const W = canvas.width = canvas.clientWidth || 320, H = canvas.height = 90;
    ctx2d.clearRect(0, 0, W, H);
    const max = Math.max(10, ...vals);
    const bw = W / days.length;
    ctx2d.fillStyle = getComputedStyle(canvas).getPropertyValue("--pc") || "#2f9e44";
    vals.forEach((v, i) => {
      const h = Math.round(v / max * (H - 14));
      ctx2d.fillRect(i * bw + 1, H - h, bw - 2, h);
    });
  }
  function weakRowsFor(kp) {
    return Object.entries(kp.mastery).filter(([, m]) => isWeakMastery(m)).sort((x, y) => x[1].c / x[1].a - y[1].c / y[1].a).slice(0, 3).map(([tid, m]) => ({ tid, pct: Math.round(m.c / m.a * 100), avg: avgSecFor(kp, tid) }));
  }
  function avgSecFor(p, tid) {
    const rows = p.log.filter((r) => r.tid === tid);
    return rows.length >= 3 ? Math.round(rows.reduce((s, r) => s + r.dt, 0) / rows.length * 10) / 10 : null;
  }
  function renderParent() {
    hud();
    const list = $("parent-list");
    list.innerHTML = "";
    const kids = REG.profiles.filter((p) => !p.admin);
    if (!kids.length) {
      list.innerHTML = '<p class="muted">Nenhum perfil de aluno criado ainda.</p>';
      return;
    }
    const days = last7Keys();
    for (const kid of kids) {
      const kp = loadProgress(kid.id);
      const totA = Object.values(kp.mastery).reduce((s, m) => s + m.a, 0);
      const totC = Object.values(kp.mastery).reduce((s, m) => s + m.c, 0);
      const acc = totA ? Math.round(totC / totA * 100) : 0;
      const fases = Object.values(kp.stars).filter((s) => s > 0).length;
      const status = kp.day.blockedPhone ? '<span class="bad">Celular bloqueado hoje</span>' : kp.day.frozen ? '<span class="bad">Dia congelado</span>' : '<span class="good">Liberado</span>';
      const maxEvo = Math.max(10, ...days.map((k) => evoValue(kp, k)));
      const bars = days.map((k) => {
        const v = evoValue(kp, k);
        const frozen = kp.history[k] === 0 && k <= kp.day.key;
        return `<span class="evo-bar ${frozen ? "frozen" : ""}" style="height:${Math.round(v / maxEvo * 40) + 3}px" title="${k}: ${v} XP"></span>`;
      }).join("");
      const isAuto = REG.autoGoals?.[kid.id] !== false;
      const goalVal = dailyGoalFor(kid, kp);
      const weak = weakRowsFor(kp);
      const weakHtml = !weak.length ? '<p class="muted">Sem alertas: nenhum t\xF3pico abaixo de 70%.</p>' : weak.map((w) => {
        const avgTxt = w.avg != null ? ` \u2022 m\xE9dia ${w.avg}s por resposta` : "";
        return `<div class="weak-item"><span>\u26A0\uFE0F ${topicName(w.tid)} \u2014 ${w.pct}%${avgTxt}</span></div>`;
      }).join("");
      const card = document.createElement("div");
      card.className = "kid-card";
      card.style.setProperty("--pc", kid.color);
      card.innerHTML = `
      <div class="kid-head"><div class="avatar">${kid.name.slice(0, 2).toUpperCase()}</div><b>${kid.name}</b>
        <label class="goal-edit">Meta di\xE1ria: <input type="number" min="20" step="10" value="${goalVal}" data-goal-for="${kid.id}"> <label><input type="checkbox" data-auto-goal="${kid.id}" ${isAuto ? "checked" : ""}> autom\xE1tica</label> <button class="ghost-btn goal-save" data-save-goal="${kid.id}">Salvar meta</button></label>
        <span class="muted">${ageOf(kid)} anos \u2022 sess\xE3o ~${Math.min(25, Math.max(10, Math.round(ageOf(kid) * 2.5)))} min</span></div>
      <div class="kid-stats">
        <span><b>${kp.xp}</b> XP</span>
        <span>Hoje: <b>${kp.day.xpToday}</b> XP (${kp.day.errorsToday} erros, ${kp.day.minutesToday} min)</span>
        <span>Precis\xE3o: <b>${acc}%</b></span>
        <span>Fases: <b>${fases}/${ALL_PHASES_TOTAL}</b></span>
        <span>Celular: <b>${phoneMinutes(kp)} min</b></span>
        <span>YouTube hoje: <b>${kp.day.goalMet ? `${Math.floor(Math.max(0, kp.day.ytLeft) / 60)} min restantes` : "meta n\xE3o batida"}</b></span>
        <span>${status}</span>
      </div>
      <canvas class="kid-chart"></canvas>
      <div class="evo-row">Evolu\xE7\xE3o (7 dias):<span class="evo-bars">${bars}</span></div>
      
      <div class="kid-unlock-panel" style="margin:14px 0;background:#f8f9fa;padding:12px;border-radius:10px;border:1px solid #e9ecef;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <b style="color:#1971c2;font-size:0.95rem;">\u{1F513} Desbloqueio e N\xEDveis de Dificuldade</b>
          <label style="display:flex;align-items:center;gap:8px;font-size:0.85rem;cursor:pointer;background:#e7f5ff;padding:5px 12px;border-radius:8px;border:1px solid #74c0fc;">
            <input type="checkbox" data-unlock-kid="${kid.id}" ${kp.unlockAll ? "checked" : ""}>
            <b style="color:#1864ab">Desbloquear Todas as Fases e N\xEDveis (1, 2 e 3)</b>
          </label>
        </div>
        <p class="muted" style="margin:0 0 10px 0;font-size:0.82rem;">
          Defina o n\xEDvel m\xE1ximo liberado para cada ano escolar (1\xBA ao 6\xBA ano) ou libere todos de uma vez:
        </p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(135px, 1fr));gap:6px;">
          ${[1, 2, 3, 4, 5, 6].map((g) => {
        const curT = kp.tiers?.[`math_g${g}`] ?? (kp.unlockAll ? 3 : 1);
        return `
              <div style="background:#fff;padding:6px 8px;border-radius:6px;border:1px solid #dee2e6;display:flex;align-items:center;justify-content:space-between;">
                <span style="font-size:0.85rem;font-weight:700;">${g}\xBA ano:</span>
                <select data-tier-kid="${kid.id}" data-tier-grade="${g}" style="font-size:0.8rem;padding:3px;border-radius:4px;border:1px solid #ced4da;font-weight:600;">
                  <option value="1" ${curT === 1 ? "selected" : ""}>\u2B50 N\xEDvel 1</option>
                  <option value="2" ${curT === 2 ? "selected" : ""}>\u{1F525} N\xEDvel 2</option>
                  <option value="3" ${curT === 3 ? "selected" : ""}>\u{1F451} N\xEDvel 3</option>
                </select>
              </div>
            `;
      }).join("")}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button class="ghost-btn" data-apply-tier-kid="${kid.id}" data-apply-tier="1" style="font-size:0.8rem;">\u2B50 N\xEDvel 1 para Todos</button>
          <button class="ghost-btn" data-apply-tier-kid="${kid.id}" data-apply-tier="2" style="font-size:0.8rem;">\u{1F525} Liberar N\xEDvel 2 para Todos</button>
          <button class="ghost-btn" data-apply-tier-kid="${kid.id}" data-apply-tier="3" style="font-size:0.8rem;">\u{1F451} Liberar N\xEDvel 3 (Mestre) para Todos</button>
        </div>
      </div>

      <h4>Pontos de aten\xE7\xE3o (&lt;70% de acerto)</h4>
      ${weakHtml}
      <div class="kid-actions" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">
        <button class="big-btn alt kid-dash-btn" data-dash-kid="${kid.id}">\u{1F4C8} Ver Gr\xE1ficos e Desempenho de ${kid.name}</button>
        <button class="danger-btn">Resetar tudo do perfil</button>
      </div>`;
      const btn = card.querySelector(".danger-btn");
      btn.onclick = () => {
        if (btn.dataset.arm !== "1") {
          btn.dataset.arm = "1";
          btn.textContent = "Confirmar reset?";
          setTimeout(() => {
            btn.dataset.arm = "";
            btn.textContent = "Resetar tudo do perfil";
            btn.classList.remove("confirm");
          }, 4e3);
          return;
        }
        resetProfile(kid.id);
        renderParent();
      };
      const dashBtn = card.querySelector("button[data-dash-kid]");
      if (dashBtn) {
        dashBtn.onclick = (ev) => {
          ev.stopPropagation();
          renderDash(kid.id);
          show("screen-dash");
        };
      }
      const unlockChk = card.querySelector("input[data-unlock-kid]");
      if (unlockChk) {
        unlockChk.onchange = () => {
          kp.unlockAll = unlockChk.checked;
          saveKidProgress(kid.id, kp);
          renderParent();
        };
      }
      for (const sel of card.querySelectorAll("select[data-tier-kid]")) {
        sel.onchange = () => {
          const g = Number(sel.dataset.tierGrade);
          const t = Number(sel.value);
          kp.tiers ??= {};
          for (const s of ["math", "koku", "port", "engl"]) {
            kp.tiers[`${s}_g${g}`] = t;
          }
          saveKidProgress(kid.id, kp);
        };
      }
      for (const b of card.querySelectorAll("button[data-apply-tier-kid]")) {
        b.onclick = (ev) => {
          ev.stopPropagation();
          const t = Number(b.dataset.applyTier);
          kp.tiers ??= {};
          for (const s of ["math", "koku", "port", "engl"]) {
            for (const g of [1, 2, 3, 4, 5, 6]) {
              kp.tiers[`${s}_g${g}`] = t;
            }
          }
          saveKidProgress(kid.id, kp);
          renderParent();
        };
      }
      const goalInput = card.querySelector("input[data-goal-for]");
      goalInput.onchange = () => {
        REG.goals[kid.id] = Math.max(20, Math.round(Number(goalInput.value) || DEFAULT_GOAL_XP));
        saveActiveMeta();
      };
      const autoInput = card.querySelector("input[data-auto-goal]");
      autoInput.onchange = () => {
        REG.autoGoals ??= {};
        REG.autoGoals[kid.id] = autoInput.checked;
        saveActiveMeta();
        renderParent();
      };
      const saveGoal = card.querySelector("button[data-save-goal]");
      saveGoal.onclick = (ev) => {
        ev.stopPropagation();
        const val = Math.max(20, Math.round(Number(goalInput.value) || DEFAULT_GOAL_XP));
        REG.goals ??= {};
        REG.autoGoals ??= {};
        REG.goals[kid.id] = val;
        REG.autoGoals[kid.id] = false;
        saveActiveMeta();
        renderParent();
      };
      list.appendChild(card);
      requestAnimationFrame(() => drawKidChart(card.querySelector(".kid-chart"), kp));
    }
    const parentDashBtn = $("btn-parent-dash");
    if (parentDashBtn) parentDashBtn.onclick = () => {
      renderDash();
      show("screen-dash");
    };
    renderYtAllowList();
  }
  function renderYtAllowList() {
    const box = $("yt-allow-list");
    if (!box) return;
    const list = ytAllowed();
    box.innerHTML = list.length ? "" : '<p class="muted">Nenhum v\xEDdeo cadastrado. Cole um link acima.</p>';
    list.forEach((v, i) => {
      const row = document.createElement("div");
      row.className = "yt-allow-row";
      row.innerHTML = `<b>${v.label || v.id}</b><span class="muted">${v.id}</span>`;
      const del = document.createElement("button");
      del.className = "danger-btn del-btn";
      del.textContent = "Remover";
      del.onclick = () => {
        list.splice(i, 1);
        saveActiveMeta();
        renderYtAllowList();
      };
      row.appendChild(del);
      box.appendChild(row);
    });
  }
  $("btn-yt-add").onclick = () => {
    if (!ACTIVE.admin) return;
    const urlInp = $("yt-admin-url");
    const labelInp = $("yt-admin-label");
    const msg = $("yt-admin-msg");
    const id = extractYoutubeId(urlInp.value);
    if (!id) {
      msg.textContent = "Link inv\xE1lido. Cole a URL completa do v\xEDdeo ou um c\xF3digo de 11 caracteres.";
      return;
    }
    const list = ytAllowed();
    if (list.some((v) => v.id === id)) {
      msg.textContent = "Esse v\xEDdeo j\xE1 est\xE1 liberado.";
      return;
    }
    list.push({ id, label: labelInp.value.trim() || `\u{1F3AC} ${id}` });
    saveActiveMeta();
    urlInp.value = "";
    labelInp.value = "";
    msg.textContent = "V\xEDdeo liberado para os alunos.";
    renderYtAllowList();
  };
  $("btn-change-pin").onclick = () => forcePinSetup();
  $("btn-open-contest").onclick = () => {
    renderContest();
    show("screen-contest");
  };
  var btnAdminToStud = $("btn-admin-to-student");
  if (btnAdminToStud) {
    btnAdminToStud.onclick = () => {
      const kid = REG.profiles.find((p) => !p.admin) ?? REG.profiles[0];
      switchProfile(kid.id);
    };
  }
  var btnAdminCloseStudy = $("btn-admin-close-study");
  if (btnAdminCloseStudy) {
    btnAdminCloseStudy.onclick = () => {
      const kid = REG.profiles.find((p) => !p.admin) ?? REG.profiles[0];
      switchProfile(kid.id);
    };
  }
  function last7Keys() {
    const keys = [];
    for (let i = 6; i >= 0; i--) {
      const d = /* @__PURE__ */ new Date();
      d.setDate(d.getDate() - i);
      keys.push(dateKeyOf(d));
    }
    return keys;
  }
  $("btn-admin-close-study").onclick = () => {
    if (!ACTIVE.admin) return;
    stopYtTimer();
    L = null;
    AR = null;
    leaveFocusMode();
    renderHome();
    show("screen-home");
  };
  window.addEventListener("beforeunload", (ev) => {
    const studying = !!L || !!AR || !$("screen-youtube").hidden;
    if (studying) {
      ev.preventDefault();
      ev.returnValue = "O estudo ainda est\xE1 em andamento.";
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && (L || AR)) {
      $("q-feedback").textContent = "Volte para a p\xE1gina para continuar estudando.";
    }
  });
  function evoValue(p, key) {
    if (key === p.day.key) return p.day.xpToday;
    return p.history[key] ?? 0;
  }
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && (L || AR || !$("screen-youtube").hidden)) {
      const feedback = $("q-feedback");
      feedback.textContent = "Modo foco encerrado. O administrador pode fechar o estudo pela p\xE1gina Pai&M\xE3e.";
      feedback.hidden = false;
    }
  });
  var FOCUS_CAM_ENABLED = localStorage.getItem("focus_cam_enabled") !== "0";
  var FOCUS_CAM_STREAM = null;
  var focusCamLoopId = null;
  var noFaceConsecutiveTicks = 0;
  var isGazeLost = false;
  function updateFocusCamBtn() {
    const btn = $("btn-focus-cam-toggle");
    if (!btn) return;
    btn.textContent = FOCUS_CAM_ENABLED ? "\u{1F4F7} Foco: ON" : "\u{1F4F7} Foco: OFF";
    btn.classList.toggle("off", !FOCUS_CAM_ENABLED);
  }
  function toggleFocusCam() {
    FOCUS_CAM_ENABLED = !FOCUS_CAM_ENABLED;
    localStorage.setItem("focus_cam_enabled", FOCUS_CAM_ENABLED ? "1" : "0");
    updateFocusCamBtn();
    if (!FOCUS_CAM_ENABLED) {
      stopFocusCam();
      const overlay = $("focus-cam-overlay");
      if (overlay) overlay.hidden = true;
      isGazeLost = false;
    } else if (L || AR) {
      startFocusCam();
    }
  }
  async function startFocusCam() {
    if (!FOCUS_CAM_ENABLED || FOCUS_CAM_STREAM) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 } },
        audio: false
      });
      FOCUS_CAM_STREAM = stream;
      const video = $("focus-cam-video");
      const box = $("focus-cam-box");
      if (box) box.hidden = false;
      if (video) {
        video.srcObject = stream;
        await video.play().catch(() => {
        });
      }
      if (focusCamLoopId) clearInterval(focusCamLoopId);
      noFaceConsecutiveTicks = 0;
      isGazeLost = false;
      focusCamLoopId = window.setInterval(checkFaceAttention, 250);
    } catch {
    }
  }
  function stopFocusCam() {
    if (focusCamLoopId) {
      clearInterval(focusCamLoopId);
      focusCamLoopId = null;
    }
    if (FOCUS_CAM_STREAM) {
      FOCUS_CAM_STREAM.getTracks().forEach((t) => t.stop());
      FOCUS_CAM_STREAM = null;
    }
    const box = $("focus-cam-box");
    if (box) box.hidden = true;
    const overlay = $("focus-cam-overlay");
    if (overlay) overlay.hidden = true;
    isGazeLost = false;
  }
  var facePresentTicks = 0;
  var FOCUS_DISTRACTIONS_COUNT = 0;
  var FOCUS_XP_BLOCKED = false;
  async function checkFaceAttention() {
    if (!FOCUS_CAM_ENABLED || !L && !AR) {
      stopFocusCam();
      return;
    }
    const video = $("focus-cam-video");
    const canvas = $("focus-cam-canvas");
    const box = $("focus-cam-box");
    const badge = $("focus-cam-badge");
    if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0) return;
    let isFacingForward = false;
    if (typeof window.FaceDetector === "function") {
      try {
        const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
        const faces = await detector.detect(video);
        if (faces && faces.length > 0) {
          const fBox = faces[0].boundingBox;
          const ratio = fBox.width / fBox.height;
          const vW = video.videoWidth || 320;
          const centerX = fBox.x + fBox.width / 2;
          if (ratio >= 0.6 && ratio <= 1.2 && centerX >= vW * 0.2 && centerX <= vW * 0.8) {
            isFacingForward = true;
          }
        }
      } catch {
      }
    }
    if (!isFacingForward) {
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, 160, 120);
        const imgData = ctx.getImageData(0, 0, 160, 120);
        const d = imgData.data;
        let totalGradient = 0;
        let gradSamples = 0;
        for (let y = 15; y < 105; y += 4) {
          for (let x = 20; x < 140; x += 4) {
            const idx = (y * 160 + x) * 4;
            const idxR = (y * 160 + (x + 2)) * 4;
            const idxD = ((y + 2) * 160 + x) * 4;
            const lum = 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
            const lumR = 0.299 * d[idxR] + 0.587 * d[idxR + 1] + 0.114 * d[idxR + 2];
            const lumD = 0.299 * d[idxD] + 0.587 * d[idxD + 1] + 0.114 * d[idxD + 2];
            totalGradient += Math.abs(lum - lumR) + Math.abs(lum - lumD);
            gradSamples++;
          }
        }
        const avgGradient = gradSamples > 0 ? totalGradient / gradSamples : 0;
        const isCameraCovered = avgGradient < 3.8;
        if (!isCameraCovered) {
          let headSkinTotal = 0;
          let headSumX = 0;
          let upperBandSkin = 0;
          for (let y = 10; y <= 85; y += 2) {
            for (let x = 15; x <= 145; x += 2) {
              const idx = (y * 160 + x) * 4;
              const r = d[idx], g = d[idx + 1], b = d[idx + 2];
              const Y = 0.299 * r + 0.587 * g + 0.114 * b;
              const Cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
              const Cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
              const isSkin = Y >= 35 && Y <= 235 && Cb >= 72 && Cb <= 135 && Cr >= 132 && Cr <= 175 && r > g && r > b && r - g >= 6 && r - b >= 8;
              if (isSkin) {
                headSkinTotal++;
                headSumX += x;
                if (y <= 40) upperBandSkin++;
              }
            }
          }
          if (headSkinTotal >= 40 && headSkinTotal <= 650) {
            const headCenterX = headSumX / headSkinTotal;
            let headLeftSkin = 0;
            let headRightSkin = 0;
            for (let y = 12; y <= 80; y += 2) {
              for (let x = Math.max(15, Math.floor(headCenterX - 38)); x <= Math.min(145, Math.floor(headCenterX + 38)); x += 2) {
                const idx = (y * 160 + x) * 4;
                const r = d[idx], g = d[idx + 1], b = d[idx + 2];
                const Y = 0.299 * r + 0.587 * g + 0.114 * b;
                const Cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
                const Cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
                const isSkin = Y >= 35 && Y <= 235 && Cb >= 72 && Cb <= 135 && Cr >= 132 && Cr <= 175 && r > g && r > b && r - g >= 6 && r - b >= 8;
                if (isSkin) {
                  if (x < headCenterX) headLeftSkin++;
                  else headRightSkin++;
                }
              }
            }
            const minSide = Math.min(headLeftSkin, headRightSkin);
            const maxSide = Math.max(headLeftSkin, headRightSkin);
            const headSymmetry = maxSide > 0 ? minSide / maxSide : 0;
            const isCentered = headCenterX >= 35 && headCenterX <= 125;
            const notTurnedSideways = headSymmetry >= 0.45;
            const upperRatio = headSkinTotal > 0 ? upperBandSkin / headSkinTotal : 0;
            const notLookingDown = upperRatio >= 0.2;
            isFacingForward = isCentered && notTurnedSideways && notLookingDown;
          } else {
            isFacingForward = false;
          }
        } else {
          isFacingForward = false;
        }
      } else {
        isFacingForward = true;
      }
    }
    const overlay = $("focus-cam-overlay");
    const penaltyBox = $("focus-penalty-msg");
    if (isFacingForward) {
      facePresentTicks++;
      noFaceConsecutiveTicks = 0;
      if (box) box.classList.remove("lost");
      if (badge) badge.textContent = "\u{1F7E2} Focado";
      if (isGazeLost && facePresentTicks >= 2) {
        isGazeLost = false;
        if (overlay) overlay.hidden = true;
        beep(587.33, 0.1, "sine", 0.15);
      }
    } else {
      facePresentTicks = 0;
      noFaceConsecutiveTicks++;
      if (noFaceConsecutiveTicks >= 3) {
        if (box) box.classList.add("lost");
        if (badge) badge.textContent = "\u{1F534} Olhos na tela!";
        if (!isGazeLost) {
          isGazeLost = true;
          FOCUS_DISTRACTIONS_COUNT++;
          if (penaltyBox) {
            penaltyBox.hidden = false;
            penaltyBox.innerHTML = `\u26A0\uFE0F <b>Distra\xE7\xF5es: ${FOCUS_DISTRACTIONS_COUNT}</b><br>Tente manter os olhos na tela.`;
          }
          if (overlay) overlay.hidden = false;
          wrongBuzz();
        }
      }
    }
  }
  var deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const installBtn = $("btn-pwa-install");
    if (installBtn) {
      installBtn.hidden = false;
      installBtn.onclick = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          installBtn.hidden = true;
        }
        deferredPrompt = null;
      };
    }
  });
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {
      });
    });
  }
  $("btn-focus-cam-toggle").onclick = () => toggleFocusCam();
  updateFocusCamBtn();
  fillProfileSelect();
  refreshSoundBtn();
  renderHome();
  show("screen-home");
})();
