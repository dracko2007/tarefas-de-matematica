// numerosSeries.ts — Matemática: os NÚMEROS do 2º ao 6º ano (centenas, milhar, grandes números, múltiplos e primos, frações, negativos, romanos)
// O 1º ano (contar cada número) está em numeros.ts.
import { type GenCore, type Rnd, type TopicDef, type TopicGen, fmt, mixGen, pickOf } from "../core";
import { lesson } from "./ingles";
import {
  H, N, NUMEROS_G1, S, T, big, blocks, card, distinct, divisorsOf, ex, ext, fr, fracBar, gcd, isPrime, lcm, line, placeTable, ri, seqBoxes, sg,
} from "./numeros";

const num = (n: number): string => fmt(n);

/** alternativas numéricas plausíveis em texto, sem repetir a certa */
const closeTo = (n: number, extras: readonly number[]): string[] => [...new Set(extras.filter((x) => x !== n && x >= 0).map(num))];

/* ======================= 2º ano ======================= */

function centenasGen(r: Rnd, tier = 1): GenCore {
  const c = ri(r, 1, 9), d = ri(r, 0, 9), u = ri(r, 0, 9), n = c * 100 + d * 10 + u;
  const tabela = placeTable(["Centenas", "Dezenas", "Unidades"], [String(c), String(d), String(u)]);
  const why = S(H(`${c} centena${c > 1 ? "s" : ""} = ${c * 100}; ${d} dezena${d !== 1 ? "s" : ""} = ${d * 10}; ${u} unidade${u !== 1 ? "s" : ""} = ${u}.`, tabela), `Juntando: ${c * 100} + ${d * 10} + ${u} = ${n}.`);
  if (tier === 1) return N("Que número está representado?", n, why, blocks(c, d, u));
  if (tier === 2 || r() < 0.5) return N(`${c} centena${c > 1 ? "s" : ""}, ${d} dezena${d !== 1 ? "s" : ""} e ${u} unidade${u !== 1 ? "s" : ""} formam que número?`, n, why, tabela);
  const tens = Math.floor(n / 10);
  return N(`Quantas dezenas inteiras há em ${num(n)}?`, tens, S(`Tire a casa das unidades: ${num(n)} → ${tens}. Há ${tens} dezenas inteiras (10 unidades cada).`), blocks(c, d, 0));
}
const CENTENAS = lesson("Você vai ler e montar números até 1.000 com centenas, dezenas e unidades.", [
  card("A centena: 100 unidades 🟦", "Dez dezenas formam uma <b>centena</b>: 100. No material dourado a centena é uma placa quadrada.", blocks(1, 0, 0), [ex("100", "cem", "cem")]),
  card("Centenas, dezenas e unidades 🧱", "Um número de 3 algarismos tem centenas, dezenas e unidades. No 345: 3 centenas, 4 dezenas e 5 unidades.", blocks(3, 4, 5), [ex("345", "trezentos e quarenta e cinco", "trezentos e quarenta e cinco")]),
  card("O quadro de ordens 📋", "Cada algarismo vale conforme a sua casa: o 3 do 345 vale 300; o 4 vale 40; o 5 vale 5.", placeTable(["Centenas", "Dezenas", "Unidades"], ["3", "4", "5"])),
  card("E o zero? 0️⃣", "O zero guarda o lugar de uma ordem vazia. 305 tem 3 centenas, 0 dezenas e 5 unidades. Sem o zero, viraria 35!", placeTable(["Centenas", "Dezenas", "Unidades"], ["3", "0", "5"]), [ex("305", "trezentos e cinco", "trezentos e cinco")]),
  card("Vamos fazer juntos 🤝", "2 placas, 6 barras e 4 cubinhos: 200 + 60 + 4 = <b>264</b>.", blocks(2, 6, 4), [ex("264", "duzentos e sessenta e quatro", "duzentos e sessenta e quatro")]),
], "Use palitos amarrados de 10 e blocos de 100 (papel quadriculado) para montar números com as mãos.");

function extensoGen(max: number): TopicGen {
  return (r: Rnd, tier = 1): GenCore => {
    const n = ri(r, 11, max);
    const words = ext(n);
    const rev = Number(String(n).split("").reverse().join(""));
    const outras = closeTo(n, [n + 1, n - 1, n + 10, n - 10, n + 100, n - 100, rev]).map((x) => ext(Number(x.replace(/\./g, ""))));
    if (r() < 0.5) {
      return T(`Como se escreve <b>${num(n)}</b> por extenso?`, words, outras, S(`${num(n)} se lê: ${words}.`, "Leia da esquerda para a direita, falando cada ordem: unidades de milhar, centenas, dezenas e unidades."), undefined, `Como se escreve ${n} por extenso?`);
    }
    return T(`Qual número é: <b>${words}</b>?`, num(n), closeTo(n, [n + 1, n - 1, n + 10, n - 10, n + 100, n - 100, rev]), S(`${words} = ${num(n)}.`), undefined, `Qual número é ${words}?`);
  };
}
const EXTENSO2 = lesson("Você vai ler e escrever os números até 1.000 por extenso.", [
  card("Cento e… cem e… 💯", "100 é <b>cem</b>. De 101 a 199 usamos <b>cento</b>: cento e um, cento e vinte.", undefined, [ex("100", "cem", "cem"), ex("101", "cento e um", "cento e um"), ex("120", "cento e vinte", "cento e vinte")]),
  card("As centenas 📈", "duzentos, trezentos, quatrocentos, quinhentos, seiscentos, setecentos, oitocentos, novecentos.", undefined, [200, 300, 400, 500, 600, 700, 800, 900].map((k) => ex(num(k), ext(k), ext(k)))),
  card("O pequeno 'e' ✨", "Entre centenas, dezenas e unidades usamos <b>e</b>: 345 = trezentos <b>e</b> quarenta <b>e</b> cinco.", undefined, [ex("345", "trezentos e quarenta e cinco", "trezentos e quarenta e cinco"), ex("1.000", "mil", "mil")]),
  card("Vamos fazer juntos 🤝", "Como se escreve 508? 5 centenas = quinhentos; 0 dezenas; 8 unidades = oito. Resposta: <b>quinhentos e oito</b>.", undefined, [ex("508", "quinhentos e oito", "quinhentos e oito")]),
], "Leia placas, preços e números de páginas em voz alta, falando por extenso.");

function compararGen(max: number): TopicGen {
  return (r: Rnd, tier = 1): GenCore => {
    const four = distinct(r, 4, 10, max);
    const modo = Math.floor(r() * 4);
    const asc = [...four].sort((a, b) => a - b);
    const list = four.map(num).join(" · ");
    if (modo === 0) return T("Qual é o <b>maior</b> número?", num(asc[3]), asc.slice(0, 3).map(num), S(`Compare primeiro a quantidade de algarismos e depois o algarismo da maior ordem. O maior é ${num(asc[3])}.`), big(list, 1.8), "Qual é o maior número?");
    if (modo === 1) return T("Qual é o <b>menor</b> número?", num(asc[0]), asc.slice(1).map(num), S(`O menor é ${num(asc[0])}.`), big(list, 1.8), "Qual é o menor número?");
    if (modo === 2) {
      const ok = asc.map(num).join(" < ");
      const perms = [[1, 0, 2, 3], [0, 2, 1, 3], [3, 2, 1, 0]].map((p) => p.map((i) => asc[i]).map(num).join(" < "));
      return T("Qual lista está em ordem <b>crescente</b> (do menor para o maior)?", ok, perms, S(`Crescente: do menor para o maior: ${ok}.`), undefined, "Qual lista está em ordem crescente?");
    }
    const [a, b] = [four[0], four[1]];
    return T(`Qual sinal completa: <b>${num(a)} ___ ${num(b)}</b>?`, a > b ? ">" : "<", a > b ? ["<", "="] : [">", "="], S(`${num(a)} é ${a > b ? "maior" : "menor"} que ${num(b)}. A boca do sinal abre para o maior: ${a > b ? ">" : "<"}.`), undefined, `Qual sinal completa ${a} ${b}?`);
  };
}
const COMPARAR2 = lesson("Você vai comparar e ordenar números maiores com os sinais >, < e =.", [
  card("Mais algarismos, número maior 🔟", "Um número com mais algarismos é maior: 305 é maior que 95. Se têm a mesma quantidade, compare a maior ordem.", undefined, [ex("305 > 95", "trezentos e cinco é maior que noventa e cinco")]),
  card("Algarismo por algarismo 🔍", "Compare da esquerda para a direita. 482 e 475: as centenas são iguais (4), as dezenas são 8 e 7. Como 8 > 7, então 482 > 475.", placeTable(["C", "D", "U"], ["4", "8", "2"]) + placeTable(["C", "D", "U"], ["4", "7", "5"], 1)),
  card("Os sinais 🐊", "O sinal é como a boca de um jacaré: ela abre para o número maior. > maior, < menor, = igual.", undefined, [ex("482 > 475"), ex("475 < 482"), ex("300 = 300")]),
  card("Ordem crescente e decrescente ⬆️⬇️", "Crescente: do menor para o maior. Decrescente: do maior para o menor.", undefined, [ex("120 < 340 < 905", "crescente"), ex("905 > 340 > 120", "decrescente")]),
  card("Vamos fazer juntos 🤝", "Ordene 540, 504, 450: o menor é 450, depois 504 e o maior 540. Crescente: <b>450 &lt; 504 &lt; 540</b>.", undefined, [ex("450, 504, 540", "", "quatrocentos e cinquenta, quinhentos e quatro, quinhentos e quarenta")]),
], "Brinque de 'quem tem o maior número': cada um sorteia três cartões de algarismos e monta o maior número possível.");

function retaGen(r: Rnd, tier = 1): GenCore {
  const passos = tier === 1 ? [2, 5, 10] : tier === 2 ? [10, 20, 50, 100] : [25, 50, 100, 200];
  const p = pickOf(r, passos);
  const start = ri(r, 0, 6) * p;
  const vals = Array.from({ length: 5 }, (_, i) => start + i * p);
  const hole = ri(r, 1, 3);
  const shown = vals.map((v, i) => (i === hole ? null : num(v)));
  const ans = vals[hole];
  return N(`Qual número falta (de ${p} em ${p})?`, ans, S(`A sequência anda de ${p} em ${p}: ${vals.map(num).join(", ")}. Falta o ${num(ans)}.`), r() < 0.5 ? seqBoxes(shown) : line(shown));
}
const RETA2 = lesson("Você vai completar sequências e a reta numérica contando de 2 em 2, de 5 em 5, de 10 em 10 e de 100 em 100.", [
  card("Contar de 10 em 10 🔟", "10, 20, 30, 40… O algarismo das dezenas sobe 1 a cada passo.", seqBoxes(["110", "120", "130", null]), [ex("110, 120, 130, 140")]),
  card("Contar de 100 em 100 💯", "100, 200, 300… O algarismo das centenas sobe 1 a cada passo.", seqBoxes(["300", "400", null, "600"]), [ex("300, 400, 500, 600")]),
  card("A reta numérica 📏", "Os números ficam em ordem sobre uma linha. Para a direita, os números crescem.", line(["100", "150", null, "250"]), [ex("100, 150, 200, 250")]),
  card("Como descobrir o passo? 🔍", "Subtraia dois números vizinhos: 250 − 200 = 50. O passo é 50.", undefined, [ex("de 50 em 50")]),
  card("Vamos fazer juntos 🤝", "Sequência: 520, 530, ?, 550. O passo é 10 (530 − 520). Falta <b>540</b>.", seqBoxes(["520", "530", null, "550"])),
], "Conte de 10 em 10 e de 100 em 100 enquanto sobe escadas, anda ou pula corda.");

/* ======================= 3º ano ======================= */

function milharGen(r: Rnd, tier = 1): GenCore {
  const m = ri(r, 1, 9), c = ri(r, 0, 9), d = ri(r, 0, 9), u = ri(r, 0, 9), n = m * 1000 + c * 100 + d * 10 + u;
  const tabela = placeTable(["Unid. de milhar", "Centenas", "Dezenas", "Unidades"], [m, c, d, u].map(String));
  const why = S(H(`${m} milhar${m > 1 ? "es" : ""} = ${num(m * 1000)}; ${c} centenas = ${c * 100}; ${d} dezenas = ${d * 10}; ${u} unidades = ${u}.`, tabela), `Somando: ${num(n)} (${ext(n)}).`);
  if (tier === 1 && m <= 3) return N("Que número está representado?", n, why, blocks(c, d, u, m));
  if (tier <= 2) return N(`${m} unidade${m > 1 ? "s" : ""} de milhar, ${c} centena${c !== 1 ? "s" : ""}, ${d} dezena${d !== 1 ? "s" : ""} e ${u} unidade${u !== 1 ? "s" : ""} formam que número?`, n, why, tabela);
  if (r() < 0.5) return T("Qual é o <b>maior</b> número de 4 algarismos?", "9.999", ["9.990", "10.000", "9.900"], S("Cada ordem vale no máximo 9. O maior é 9.999; com mais 1 vira 10.000, que já tem 5 algarismos."));
  return T(`Como se lê <b>${num(n)}</b>?`, ext(n), closeTo(n, [n + 1000, n - 1000, n + 100, n + 10]).map((x) => ext(Number(x.replace(/\./g, "")))), S(`${num(n)} = ${ext(n)}.`));
}
const MILHAR = lesson("Você vai ler e escrever números até 9.999: a unidade de milhar.", [
  card("1.000: o milhar 🧊", "Dez centenas formam um <b>milhar</b>: 1.000. No material dourado é um cubo grande. Escrevemos o ponto depois do milhar: 1.000.", blocks(0, 0, 0, 1), [ex("1.000", "mil", "mil")]),
  card("Quatro ordens 🏛️", "Um número de 4 algarismos tem: unidades de milhar, centenas, dezenas e unidades. No 3.452: 3 milhares, 4 centenas, 5 dezenas e 2 unidades.", placeTable(["Unid. de milhar", "Centenas", "Dezenas", "Unidades"], ["3", "4", "5", "2"]), [ex("3.452", "três mil quatrocentos e cinquenta e dois", "três mil quatrocentos e cinquenta e dois")]),
  card("Maior número de 4 algarismos 🔝", "O maior é 9.999. Somando 1 chega 10.000: dez mil, a unidade de milhar vai para a casa seguinte.", undefined, [ex("9.999", "nove mil novecentos e noventa e nove", "nove mil novecentos e noventa e nove"), ex("10.000", "dez mil", "dez mil")]),
  card("O 'man' japonês 🈷️", "No Japão os números grandes agrupam de 4 em 4: 一万 (man) = 10.000. Por isso, 5万 = cinquenta mil. Ouça!", undefined, [{ show: "一万", note: "10.000", lang: "ja-JP" as const }, { show: "十万", note: "100.000", lang: "ja-JP" as const }]),
  card("Vamos fazer juntos 🤝", "2 milhares, 0 centenas, 7 dezenas e 5 unidades: 2.000 + 70 + 5 = <b>2.075</b> (dois mil e setenta e cinco).", placeTable(["Unid. de milhar", "Centenas", "Dezenas", "Unidades"], ["2", "0", "7", "5"])),
], "Leia preços, anos e distâncias em voz alta: 1.250 yenes, ano 2.026.");

function posicionalGen(r: Rnd, tier = 1): GenCore {
  const digits = distinct(r, 4, 1, 9);
  const n = Number(digits.join(""));
  const k = ri(r, 0, 3);
  const dig = digits[k];
  const val = dig * 10 ** (3 - k);
  const nomes = ["unidades de milhar", "centenas", "dezenas", "unidades"];
  if (r() < 0.5) {
    return T(`Qual é o <b>valor</b> do algarismo ${dig} em ${num(n)}?`, num(val), closeTo(val, [dig, dig * 10, dig * 100, dig * 1000, val * 10]), S(`O ${dig} está na ordem das ${nomes[k]}. Vale ${num(val)}.`), placeTable(["UM", "C", "D", "U"], digits.map(String), k));
  }
  return T(`Em ${num(n)}, qual algarismo está na ordem das <b>${nomes[k]}</b>?`, String(dig), digits.filter((x) => x !== dig).map(String), S(`Da esquerda para a direita: UM, C, D, U. Nas ${nomes[k]} está o ${dig}.`), placeTable(["UM", "C", "D", "U"], digits.map(String), k));
}
const POSICIONAL = lesson("Você vai descobrir o valor de cada algarismo conforme o lugar que ele ocupa.", [
  card("Cada casa tem um valor 🏠", "O mesmo algarismo vale coisas diferentes em lugares diferentes. Em 5.555: o primeiro 5 vale 5.000, o segundo 500, o terceiro 50 e o último 5.", placeTable(["UM", "C", "D", "U"], ["5", "5", "5", "5"])),
  card("Valor posicional ➗", "Para achar o valor: multiplique o algarismo pela ordem: 7 na casa das centenas = 7 × 100 = 700.", undefined, [ex("7 centenas = 700")]),
  card("Algarismo ou valor? 🤔", "Algarismo é o símbolo (7). Valor é quanto ele vale naquela casa (700). Em 4.725 o algarismo 7 vale 700.", placeTable(["UM", "C", "D", "U"], ["4", "7", "2", "5"], 1)),
  card("Vamos fazer juntos 🤝", "Qual é o valor do 3 em 8.350? Da esquerda para a direita: 8 milhares, 3 centenas, 5 dezenas, 0 unidades. O 3 está na ordem das <b>centenas</b>: vale <b>300</b>.", placeTable(["UM", "C", "D", "U"], ["8", "3", "5", "0"], 1)),
], "Escreva um número de 4 algarismos e peça para a criança dizer o valor de cada algarismo.");

function arredGen(r: Rnd, tier = 1): GenCore {
  const casa = tier >= 2 && r() < 0.5 ? 100 : 10;
  const n = ri(r, 101, 9899);
  const res = Math.round(n / casa) * casa;
  const nome = casa === 10 ? "dezena" : "centena";
  const prox = [Math.floor(n / casa) * casa, Math.floor(n / casa) * casa + casa];
  const regra = (n % casa) >= casa / 2 ? `O algarismo seguinte (${casa === 10 ? n % 10 : Math.floor((n % 100) / 10)}) é 5 ou mais: arredondamos para cima.` : `O algarismo seguinte é menor que 5: ficamos com o de baixo.`;
  return T(`Arredonde <b>${num(n)}</b> para a ${nome} mais próxima.`, num(res), closeTo(res, [prox[0], prox[1], res + casa, res - casa, n]), S(`${num(n)} fica entre ${num(prox[0])} e ${num(prox[1])}.`, regra, `Resposta: ${num(res)}.`), line([num(prox[0]), null, num(prox[1])]), `Arredonde ${n} para a ${nome} mais próxima.`);
}
const ARRED = lesson("Você vai arredondar números para a dezena ou a centena mais próxima.", [
  card("Arredondar = aproximar 🎯", "Arredondar é trocar um número por outro mais redondo e próximo, para facilitar a conta ou a conversa. 'Tenho uns 350 yenes' em vez de 347.", line(["340", null, "350"]), [ex("347 ≈ 350")]),
  card("Qual está mais perto? 📏", "347 fica entre 340 e 350. Está a 3 de 350 e a 7 de 340: mais perto de 350.", line(["340", "347", "350"])),
  card("A regra do 5 ✋", "Olhe o algarismo à direita do que você quer manter. Se for 0, 1, 2, 3 ou 4: fica o de baixo. Se for 5, 6, 7, 8 ou 9: sobe para o de cima.", undefined, [ex("342 → 340"), ex("347 → 350"), ex("345 → 350")]),
  card("Dezena ou centena? 🔢", "Para a dezena, olhe as unidades. Para a centena, olhe as dezenas. 482 → 480 (dezena) e 500 (centena).", undefined, [ex("482 ≈ 480 (dezena)"), ex("482 ≈ 500 (centena)")]),
  card("Vamos fazer juntos 🤝", "Arredonde 1.264 para a centena: olhe as dezenas (6). Como 6 ≥ 5, sobe: <b>1.300</b>.", line(["1.200", "1.264", "1.300"])),
], "No mercado, arredonde os preços para a dezena mais próxima e some de cabeça.");

export const NUMEROS_G2G3: Record<number, TopicDef[]> = {
  2: [
    { id: "m2_num_centenas", name: "Centenas, dezenas e unidades (até 1.000)", gen: centenasGen, lesson: CENTENAS },
    { id: "m2_num_extenso", name: "Números por extenso (até 1.000)", gen: extensoGen(999), lesson: EXTENSO2 },
    { id: "m2_num_comparar", name: "Comparar e ordenar (até 1.000)", gen: compararGen(999), lesson: COMPARAR2 },
    { id: "m2_num_reta", name: "Sequências e reta numérica", gen: retaGen, lesson: RETA2 },
  ],
  3: [
    { id: "m3_num_milhar", name: "A unidade de milhar (até 9.999)", gen: milharGen, lesson: MILHAR },
    { id: "m3_num_posicional", name: "Valor posicional dos algarismos", gen: posicionalGen, lesson: POSICIONAL },
    { id: "m3_num_arred", name: "Arredondar dezenas e centenas", gen: arredGen, lesson: ARRED },
    { id: "m3_num_comparar", name: "Comparar e ordenar (até 9.999)", gen: mixGen(compararGen(9999), extensoGen(9999)), lesson: COMPARAR2 },
  ],
};

/* ======================= 4º ano ======================= */

function classesGen(r: Rnd, tier = 1): GenCore {
  const n = tier >= 3 ? ri(r, 1e6, 999_999_999) : tier === 2 ? ri(r, 100_000, 9_999_999) : ri(r, 10_000, 999_999);
  const words = ext(n);
  const near = [n + 1000, n - 1000, n + 100_000, n - 100_000, n + 1_000_000, Number(String(n).split("").reverse().join(""))];
  if (r() < 0.5) {
    return T(`Como se lê <b>${num(n)}</b>?`, words, closeTo(n, near).map((x) => ext(Number(x.replace(/\./g, "")))), S(`Separe em classes de 3 algarismos, da direita: ${num(n)}.`, `Leia cada classe com o nome dela: ${words}.`), placeTable(n >= 1e6 ? ["Milhões", "Milhares", "Unidades"] : ["Milhares", "Unidades"], num(n).split(".")), `Como se lê ${n}?`);
  }
  const classe = Math.floor(n / 1e6) ? ["milhões", Math.floor(n / 1e6)] : ["milhares", Math.floor(n / 1000)];
  return N(`Quantos ${classe[0]} inteiros há em ${num(n)}?`, classe[1] as number, S(`Cada ${classe[0] === "milhões" ? "milhão = 1.000.000" : "milhar = 1.000"}. ${num(n)} tem ${classe[1]} ${classe[0]} inteiros.`));
}
const CLASSES4 = lesson("Você vai ler e escrever números grandes, divididos em classes: unidades, milhares, milhões.", [
  card("Classes de 3 em 3 🧩", "Os números grandes se separam em classes de três algarismos, a partir da direita: unidades, milhares, milhões, bilhões.", placeTable(["Milhões", "Milhares", "Unidades"], ["4", "305", "120"]), [ex("4.305.120", "quatro milhões trezentos e cinco mil cento e vinte", "quatro milhões trezentos e cinco mil cento e vinte")]),
  card("Como ler 🗣️", "Leia cada classe como se fosse um número pequeno e diga o nome dela: 4 milhões, 305 mil, 120.", undefined, [ex("1.000.000", "um milhão", "um milhão"), ex("1.000.000.000", "um bilhão", "um bilhão")]),
  card("Japão: 万, 億, 兆 🈷️", "No japonês os grupos são de 4 algarismos: 万 (man) = 10.000, 億 (oku) = 100.000.000, 兆 (chō) = 1 trilhão. Então 3億 = 300 milhões.", undefined, [{ show: "万", note: "10.000", lang: "ja-JP" as const }, { show: "億", note: "100.000.000", lang: "ja-JP" as const }, { show: "兆", note: "1.000.000.000.000", lang: "ja-JP" as const }]),
  card("Vamos fazer juntos 🤝", "Escreva 'dois milhões, quatrocentos e cinquenta mil': 2 milhões = 2.000.000; 450 mil = 450.000. Junto: <b>2.450.000</b>.", placeTable(["Milhões", "Milhares", "Unidades"], ["2", "450", "000"])),
], "Procure números grandes (população de cidades, preços de casas) e leia por extenso.");

function arred4Gen(r: Rnd, tier = 1): GenCore {
  const casa = pickOf(r, tier >= 2 ? [100, 1000, 10000] : [10, 100, 1000]);
  const n = ri(r, 1000, 9_999_999);
  const res = Math.round(n / casa) * casa;
  const base = Math.floor(n / casa) * casa;
  const nome = casa === 10 ? "dezena" : casa === 100 ? "centena" : casa === 1000 ? "unidade de milhar" : "dezena de milhar";
  return T(`Arredonde <b>${num(n)}</b> para a ${nome} mais próxima.`, num(res), closeTo(res, [base, base + casa, res + casa, res - casa, n]), S(`${num(n)} está entre ${num(base)} e ${num(base + casa)}.`, `Olhe o algarismo à direita da casa ${nome}: se for 5 ou mais, sobe; senão, fica.`, `Resposta: ${num(res)}.`), line([num(base), null, num(base + casa)]), `Arredonde ${n} para a ${nome} mais próxima.`);
}
const ARRED4 = lesson("Você vai arredondar números grandes para a dezena, centena, milhar ou dezena de milhar.", [
  card("Mesma regra, números maiores 🎯", "Olhe o algarismo à direita da casa que você quer manter. 0 a 4: fica. 5 a 9: sobe.", undefined, [ex("37.482 → 37.000 (milhar)")]),
  card("Passo a passo 🪜", "1) Marque a casa. 2) Olhe o algarismo da direita. 3) Fica ou sobe. 4) Zeros nas casas à direita.", line(["37.000", null, "38.000"]), [ex("37.482 ≈ 37.000"), ex("37.582 ≈ 38.000")]),
  card("Para que serve? 📰", "Notícias usam números arredondados: 'o estádio recebeu cerca de 38 mil pessoas' (38.274).", undefined, [ex("cerca de 38 mil")]),
  card("Vamos fazer juntos 🤝", "Arredonde 6.482 para a centena: olhe a dezena (8). Sobe: <b>6.500</b>.", line(["6.400", "6.482", "6.500"])),
], "Arredonde números de placares, preços e populações que ouvir no dia a dia.");

const DEC: [string, number, number][] = [["0,1", 1, 10], ["0,2", 2, 10], ["0,3", 3, 10], ["0,4", 4, 10], ["0,5", 5, 10], ["0,6", 6, 10], ["0,7", 7, 10], ["0,8", 8, 10], ["0,9", 9, 10]];
function decimaisGen(r: Rnd, tier = 1): GenCore {
  if (tier >= 2 && r() < 0.5) {
    const c = ri(r, 1, 99);
    const txt = `0,${String(c).padStart(2, "0")}`;
    // Erros típicos, e nenhum pode valer o mesmo que c/100 (ex.: "0,5" é igual a "0,50").
    const erros = [`${c},0`, `0,0${c}`, (c / 10).toFixed(1).replace(".", ","), (c / 100 + 1).toFixed(2).replace(".", ",")]
      .filter((x) => Number(x.replace(",", ".")) !== c / 100);
    return T(`Como se escreve <b>${c} centésimos</b> em números?`, txt, erros, S(`1 centésimo = 0,01 (1 de 100 partes). ${c} centésimos = ${txt}.`), undefined, `Como se escreve ${c} centésimos em números?`);
  }
  const [txt, n, d] = pickOf(r, DEC);
  const outras = DEC.filter((x) => x[0] !== txt).map((x) => x[0]);
  return T("Que parte da barra está pintada?", txt, [...outras.slice(0, 3), `${n},0`], S(`A barra tem ${d} partes iguais e ${n} estão pintadas: ${n}/${d} = ${txt} (${n} décimos).`), fracBar(n, d, "#ff9f43", 300), "Que parte da barra está pintada?");
}
const DECIMAIS4 = lesson("Você vai conhecer os décimos e os centésimos: números com vírgula.", [
  card("Partes de um inteiro 🍫", "Uma barra de chocolate dividida em 10 partes iguais: cada parte é <b>um décimo</b>, escrito 0,1. Três partes = 0,3.", fracBar(3, 10, "#a0522d", 300), [ex("0,1", "um décimo", "um décimo"), ex("0,3", "três décimos", "três décimos")]),
  card("A vírgula 🔹", "A vírgula separa o inteiro das partes. Antes da vírgula: inteiros. Depois: décimos, centésimos…", placeTable(["Inteiros", "Décimos", "Centésimos"], ["0", "3", "5"]), [ex("0,35", "trinta e cinco centésimos", "trinta e cinco centésimos")]),
  card("Centésimos 💯", "Se dividimos o inteiro em 100 partes, cada parte é <b>um centésimo</b>: 0,01. 25 centésimos = 0,25.", undefined, [ex("0,01", "um centésimo", "um centésimo"), ex("0,25", "vinte e cinco centésimos", "vinte e cinco centésimos")]),
  card("Dinheiro e medidas 💴", "1,50 m é um metro e meio. R$ 2,75 é dois reais e setenta e cinco centavos. Os decimais estão no dia a dia.", undefined, [ex("1,50 m", "um metro e cinquenta"), ex("2,75", "dois vírgula setenta e cinco")]),
  card("Vamos fazer juntos 🤝", "7 de 10 partes pintadas: 7 décimos = <b>0,7</b>.", fracBar(7, 10, "#ff9f43", 300)),
], "Meça objetos da casa com régua em centímetros e escreva em metros: 35 cm = 0,35 m.");

export const NUMEROS_G4: Record<number, TopicDef[]> = {
  4: [
    { id: "m4_num_classes", name: "Grandes números: classes e leitura", gen: classesGen, lesson: CLASSES4 },
    { id: "m4_num_arred", name: "Arredondar números grandes", gen: arred4Gen, lesson: ARRED4 },
    { id: "m4_num_decimais", name: "Décimos e centésimos", gen: decimaisGen, lesson: DECIMAIS4 },
  ],
};

/* ======================= 5º ano ======================= */

function multiplosGen(r: Rnd, tier = 1): GenCore {
  const k = ri(r, 2, tier >= 2 ? 12 : 9);
  const modo = Math.floor(r() * 3);
  if (modo === 0) {
    const ok = k * ri(r, 2, 12);
    const nao = distinct(r, 3, 5, 120, [ok]).filter((x) => x % k !== 0).slice(0, 3);
    while (nao.length < 3) nao.push(ok + nao.length + 1);
    return T(`Qual destes números é <b>múltiplo de ${k}</b>?`, String(ok), nao.map(String), S(`Múltiplos de ${k}: ${Array.from({ length: 6 }, (_, i) => k * (i + 1)).join(", ")}…`, `${ok} ÷ ${k} = ${ok / k}, sem resto.`));
  }
  if (modo === 1) {
    const n = pickOf(r, [12, 18, 20, 24, 30, 36, 40, 42, 48]);
    const divs = divisorsOf(n);
    const naoDiv = [5, 7, 8, 9, 11, 13, 14, 15].filter((x) => n % x !== 0).slice(0, 3);
    return T(`Qual destes números é <b>divisor de ${n}</b>?`, String(pickOf(r, divs.filter((d) => d > 1 && d < n))), naoDiv.map(String), S(`Divisores de ${n}: ${divs.join(", ")}.`, "Divisor: divide sem deixar resto."));
  }
  const n = pickOf(r, [12, 18, 20, 24, 30, 36]);
  return N(`Quantos divisores tem o número <b>${n}</b>?`, divisorsOf(n).length, S(`Divisores de ${n}: ${divisorsOf(n).join(", ")}.`, `São ${divisorsOf(n).length}.`));
}
const MULTIPLOS = lesson("Você vai achar múltiplos e divisores de um número.", [
  card("Múltiplos: a tabuada do número ✖️", "Os múltiplos de 4 são os resultados da tabuada do 4: 4, 8, 12, 16, 20…", undefined, [ex("4, 8, 12, 16, 20", "múltiplos de 4")]),
  card("Divisores: quem divide sem sobrar ➗", "Os divisores de 12 são os números que dividem 12 sem deixar resto: 1, 2, 3, 4, 6 e 12.", undefined, [ex("1, 2, 3, 4, 6, 12", "divisores de 12")]),
  card("Como achar os divisores? 🔍", "Teste 1, 2, 3… até a metade. Cada vez que a divisão for exata, você achou um divisor e também o par dele: 12 = 2 × 6 → 2 e 6.", undefined, [ex("12 = 1 × 12 = 2 × 6 = 3 × 4")]),
  card("Critérios de divisibilidade 💡", "Por 2: termina em 0, 2, 4, 6, 8. Por 5: termina em 0 ou 5. Por 10: termina em 0. Por 3: a soma dos algarismos é múltipla de 3.", undefined, [ex("123 é divisível por 3", "1+2+3 = 6")]),
  card("Vamos fazer juntos 🤝", "Divisores de 18: 1 × 18, 2 × 9, 3 × 6. São <b>1, 2, 3, 6, 9, 18</b> (6 divisores).", undefined, [ex("1, 2, 3, 6, 9, 18")]),
], "Faça a tabuada de um número e circule os múltiplos que aparecem numa tabela de 1 a 100.");

const PRIMOS_LISTA = Array.from({ length: 50 }, (_, i) => i + 2).filter(isPrime);
function primosGen(r: Rnd, tier = 1): GenCore {
  const lim = tier >= 2 ? 60 : 30;
  if (r() < 0.6) {
    const p = pickOf(r, PRIMOS_LISTA.filter((x) => x <= lim));
    const comp = distinct(r, 12, 4, lim, []).filter((x) => !isPrime(x)).slice(0, 3);
    return T("Qual destes números é <b>primo</b>?", String(p), comp.map(String), S(`${p} só tem 2 divisores: 1 e ${p}. Ele é primo.`, "Primo: exatamente dois divisores, 1 e ele mesmo."));
  }
  const c = pickOf(r, [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 25, 27].filter((x) => x <= lim));
  const divs = divisorsOf(c);
  return T(`Por que <b>${c}</b> NÃO é primo?`, `tem mais de dois divisores (${divs.join(", ")})`, ["tem só dois divisores", "é um número ímpar", "termina em zero"], S(`${c} tem os divisores ${divs.join(", ")}: mais de dois. Número com mais de dois divisores é composto.`));
}
const PRIMOS = lesson("Você vai reconhecer números primos e compostos.", [
  card("Primo: só dois divisores 🔒", "Um número primo tem exatamente dois divisores: 1 e ele mesmo. 7 é primo (1 e 7). 9 não é (1, 3 e 9).", undefined, [ex("2, 3, 5, 7, 11, 13", "primeiros primos")]),
  card("Composto: mais de dois 🧩", "Se o número tem mais de dois divisores, é composto: 4 (1, 2, 4), 6 (1, 2, 3, 6), 9 (1, 3, 9).", undefined, [ex("4, 6, 8, 9, 10", "compostos")]),
  card("O 0 e o 1 ⚠️", "O 1 tem um só divisor, então não é primo. O 2 é o único primo par!", undefined, [ex("2 é o único primo par")]),
  card("Crivo de Eratóstenes 🧹", "Numa tabela de 1 a 50, risque o 1, depois os múltiplos de 2 (menos o 2), de 3 (menos o 3), de 5 e de 7. Os que sobram são primos.", undefined, [ex("2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47")]),
  card("Vamos fazer juntos 🤝", "13 é primo? Tente dividir por 2, 3: não dá. Só 1 e 13 dividem. Resposta: <b>sim, 13 é primo</b>.", undefined, [ex("13 é primo")]),
], "Faça o crivo de Eratóstenes numa tabela de 1 a 50 e pinte os primos.");

function mmcGen(r: Rnd, tier = 1): GenCore {
  const pares: [number, number][] = [[4, 6], [6, 8], [3, 5], [6, 9], [4, 10], [8, 12], [10, 15], [12, 18], [9, 12], [6, 10]];
  const [a, b] = pickOf(r, pares);
  if (r() < 0.5 || tier === 1) {
    const m = lcm(a, b);
    return N(`Qual é o <b>MMC</b> de ${a} e ${b}? (o menor múltiplo comum)`, m, S(`Múltiplos de ${a}: ${Array.from({ length: 6 }, (_, i) => a * (i + 1)).join(", ")}.`, `Múltiplos de ${b}: ${Array.from({ length: 6 }, (_, i) => b * (i + 1)).join(", ")}.`, `O primeiro que aparece nas duas listas é ${m}.`));
  }
  const g = gcd(a, b);
  return N(`Qual é o <b>MDC</b> de ${a} e ${b}? (o maior divisor comum)`, g, S(`Divisores de ${a}: ${divisorsOf(a).join(", ")}.`, `Divisores de ${b}: ${divisorsOf(b).join(", ")}.`, `O maior que aparece nas duas listas é ${g}.`));
}
const MMC = lesson("Você vai achar o MMC e o MDC de dois números pequenos.", [
  card("MMC: o menor múltiplo comum 🔁", "Escreva os múltiplos dos dois números e procure o menor que aparece nas duas listas. MMC de 4 e 6: múltiplos de 4: 4, 8, <b>12</b>… de 6: 6, <b>12</b>. MMC = 12.", undefined, [ex("MMC(4, 6) = 12")]),
  card("Para que serve? 🚌", "Dois ônibus saem juntos agora. Um volta a cada 4 min, outro a cada 6 min. Quando se encontram de novo? No MMC: em 12 minutos.", undefined, [ex("em 12 minutos")]),
  card("MDC: o maior divisor comum ✂️", "Liste os divisores dos dois e ache o maior que aparece nas duas listas. MDC de 12 e 18: divisores de 12: 1, 2, 3, 4, 6, 12. De 18: 1, 2, 3, 6, 9, 18. O maior comum é 6.", undefined, [ex("MDC(12, 18) = 6")]),
  card("Para que serve? 🍪", "Dividir 12 biscoitos e 18 balas em pacotes iguais, sem sobrar: no máximo 6 pacotes (MDC).", undefined, [ex("6 pacotes")]),
  card("Vamos fazer juntos 🤝", "MMC de 3 e 5: múltiplos de 3: 3, 6, 9, 12, <b>15</b>; de 5: 5, 10, <b>15</b>. MMC = 15.", undefined, [ex("MMC(3, 5) = 15")]),
], "Invente problemas de ônibus e de pacotes para cada MMC e MDC.");

function comparaDecimaisGen(r: Rnd, tier = 1): GenCore {
  const a = ri(r, 1, 99) / 10;
  let b = ri(r, 1, 99) / 100;
  // 0,1 e 0,10 são o mesmo número: sem resposta única para "qual é maior?"
  while (b === a) b = ri(r, 1, 99) / 100;
  const modo = Math.floor(r() * 3);
  const fa = a.toFixed(1).replace(".", ","), fb = b.toFixed(2).replace(".", ",");
  if (modo === 0) return T(`Qual é <b>maior</b>: ${fa} ou ${fb}?`, a > b ? fa : fb, [a > b ? fb : fa, "são iguais"], S(`Compare as partes inteiras e depois os décimos e centésimos. ${a > b ? fa : fb} é maior.`));
  if (modo === 1) {
    const four = distinct(r, 4, 1, 99).map((x) => x / 10);
    const asc = [...four].sort((x, y) => x - y).map((x) => x.toFixed(1).replace(".", ","));
    const perms = [[1, 0, 2, 3], [0, 2, 1, 3], [3, 2, 1, 0]].map((p) => p.map((i) => asc[i]).join(" < "));
    return T("Qual lista está em ordem <b>crescente</b>?", asc.join(" < "), perms, S(`Do menor para o maior: ${asc.join(" < ")}.`));
  }
  const x = ri(r, 1, 9), y = ri(r, 1, 9);
  const dx = (x / 10).toFixed(1).replace(".", ","), dy = (y / 100).toFixed(2).replace(".", ",");
  return T(`Qual sinal completa: <b>${dx} ___ ${dy}</b>?`, x / 10 > y / 100 ? ">" : "<", x / 10 > y / 100 ? ["<", "="] : [">", "="], S(`${dx} = ${(x * 10)} centésimos e ${dy} = ${y} centésimos. Compare: ${x * 10} ${x * 10 > y ? ">" : "<"} ${y}.`));
}
const DEC5 = lesson("Você vai comparar e ordenar números decimais.", [
  card("Compare o inteiro primeiro 🔢", "No decimal, compare primeiro a parte inteira. 3,2 é maior que 2,9, porque 3 > 2.", undefined, [ex("3,2 > 2,9")]),
  card("Depois os décimos 🔟", "Se os inteiros são iguais, compare os décimos: 4,7 > 4,3 porque 7 > 3.", undefined, [ex("4,7 > 4,3")]),
  card("Completar com zeros ✨", "Para comparar 0,5 e 0,45, escreva 0,50 e 0,45. Agora fica claro: 50 centésimos > 45 centésimos, então 0,5 > 0,45.", undefined, [ex("0,5 = 0,50"), ex("0,5 > 0,45")]),
  card("Cuidado ⚠️", "Mais algarismos depois da vírgula não quer dizer maior! 0,125 é menor que 0,5.", undefined, [ex("0,125 < 0,5")]),
  card("Resumo ⭐", "Inteiro · décimos · centésimos. Complete com zeros para alinhar."),
], "Compare preços e medidas: 1,5 m ou 1,45 m? R$ 2,9 ou R$ 2,95?");

export const NUMEROS_G5: Record<number, TopicDef[]> = {
  5: [
    { id: "m5_num_multiplos", name: "Múltiplos e divisores", gen: multiplosGen, lesson: MULTIPLOS },
    { id: "m5_num_primos", name: "Números primos e compostos", gen: primosGen, lesson: PRIMOS },
    { id: "m5_num_mmc", name: "MMC e MDC", gen: mmcGen, lesson: MMC },
    { id: "m5_num_decimais", name: "Comparar e ordenar decimais", gen: comparaDecimaisGen, lesson: DEC5 },
  ],
};

/* ======================= 6º ano ======================= */

const SIMPL: [number, number, number][] = [[2, 4, 2], [3, 6, 3], [4, 8, 4], [6, 8, 2], [6, 9, 3], [10, 15, 5], [12, 18, 6], [9, 12, 3], [8, 12, 4], [15, 20, 5], [14, 21, 7], [16, 24, 8]];
const frT = (n: number, d: number): string => `${n}/${d}`;
function fracoesGen(r: Rnd, tier = 1): GenCore {
  const modo = Math.floor(r() * 3);
  if (modo === 0) {
    const [n0, d0, g] = pickOf(r, SIMPL);
    const n = n0 / 1, d = d0;
    const [sn, sd] = [n / g, d / g];
    return T(`Simplifique a fração <b>${frT(n, d)}</b>.`, frT(sn, sd), [frT(n / 1 + 1, d), frT(sn + 1, sd), frT(sd, sn)].filter((x) => x !== frT(sn, sd)), S(`Divida numerador e denominador por ${g} (o MDC): ${n} ÷ ${g} = ${sn} e ${d} ÷ ${g} = ${sd}.`, `${frT(n, d)} = ${frT(sn, sd)}.`), fr(n, d, 2.2) + fracBar(n, d), `Simplifique a fração ${n} sobre ${d}.`);
  }
  if (modo === 1) {
    const [a, b] = pickOf(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]] as [number, number][]);
    const k = ri(r, 2, 5);
    return N(`Complete a fração equivalente: <b>${frT(a, b)} = ?/${b * k}</b>`, a * k, S(`${b} × ${k} = ${b * k}, então multiplique também o numerador por ${k}: ${a} × ${k} = ${a * k}.`, `${frT(a, b)} = ${frT(a * k, b * k)}.`), fr(a, b, 2) + " = " + fr("?", b * k, 2), `Complete a fração equivalente: ${a} sobre ${b} é igual a quanto sobre ${b * k}?`);
  }
  const pairs: [number, number][] = [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [5, 6], [3, 8]];
  const [p, q] = pickOf(r, pairs.filter(([n, d]) => n / d !== 0));
  const [p2, q2] = pickOf(r, pairs.filter(([n, d]) => n / d !== p / q));
  const maior = p / q > p2 / q2 ? frT(p, q) : frT(p2, q2);
  return T(`Qual fração é <b>maior</b>: ${frT(p, q)} ou ${frT(p2, q2)}?`, maior, [p / q > p2 / q2 ? frT(p2, q2) : frT(p, q), "são iguais"], S(`${frT(p, q)} = ${(p / q).toFixed(2).replace(".", ",")} e ${frT(p2, q2)} = ${(p2 / q2).toFixed(2).replace(".", ",")}.`, `A maior é ${maior}.`), fr(p, q, 2) + fracBar(p, q, "#ff9f43", 180) + fr(p2, q2, 2) + fracBar(p2, q2, "#74c0fc", 180));
}
const FRACOES = lesson("Você vai ler frações, achar frações equivalentes, simplificar e comparar.", [
  card("Fração: partes de um todo 🍕", "Numerador: quantas partes pegamos. Denominador: em quantas partes o todo foi dividido. 3/4: três de quatro partes.", fracBar(3, 4, "#ff9f43", 260), [ex("3/4", "três quartos", "três quartos"), ex("1/2", "um meio", "um meio")]),
  card("Frações equivalentes ⚖️", "Multiplicar numerador e denominador pelo mesmo número não muda o valor: 1/2 = 2/4 = 3/6.", fracBar(1, 2) + fracBar(2, 4) + fracBar(3, 6), [ex("1/2 = 2/4 = 3/6")]),
  card("Simplificar ✂️", "Dividir os dois termos pelo mesmo número também não muda o valor. Divida pelo MDC e a fração fica irredutível: 6/8 ÷ 2 = 3/4.", fracBar(6, 8) + fracBar(3, 4), [ex("6/8 = 3/4")]),
  card("Comparar frações 🔍", "Mesmo denominador: a maior é a de maior numerador. Denominadores diferentes: transforme em frações equivalentes ou em decimais.", undefined, [ex("3/4 > 2/3", "0,75 > 0,66")]),
  card("Vamos fazer juntos 🤝", "Simplifique 12/18: o MDC de 12 e 18 é 6. 12 ÷ 6 = 2 e 18 ÷ 6 = 3. Resposta: <b>2/3</b>.", fracBar(12, 18) + fracBar(2, 3)),
], "Corte uma pizza de papel em 8 partes e mostre 1/2, 2/4 e 4/8 para ver que são iguais.");

function negativosGen(r: Rnd, tier = 1): GenCore {
  const modo = Math.floor(r() * 4);
  if (modo === 0) {
    const a = ri(r, 1, 12);
    return T(`Qual é o <b>oposto</b> de ${sg(-a)}?`, sg(a), [sg(-a), sg(a + 1), sg(-a - 1)], S(`O oposto fica à mesma distância do zero, do outro lado: ${sg(-a)} ↔ ${sg(a)}.`), line([sg(-a), "0", sg(a)]));
  }
  if (modo === 1) {
    const [a, b] = distinct(r, 2, -12, 12);
    const menor = Math.min(a, b);
    return T(`Qual é <b>menor</b>: ${sg(a)} ou ${sg(b)}?`, sg(menor), [sg(Math.max(a, b)), "são iguais", "o zero"], S("Na reta, quanto mais à esquerda, menor. Os negativos são menores que os positivos; entre negativos, o que está mais longe do zero é o menor.", `${sg(menor)} é o menor.`), line([-12, -8, -4, 0, 4, 8, 12].map(sg)));
  }
  if (modo === 2) {
    const t = ri(r, 1, 10), queda = ri(r, 1, 10) + t;
    return T(`A temperatura estava em ${t} °C e caiu ${queda} graus. Quanto marca agora?`, `${sg(t - queda)} °C`, [`${sg(queda - t)} °C`, `${sg(t + queda)} °C`, `${sg(-(t + queda))} °C`], S(`${t} − ${queda} = ${sg(t - queda)}.`, "Passou do zero para baixo: o resultado é negativo."), undefined, `A temperatura estava em ${t} graus e caiu ${queda} graus. Quanto marca agora?`);
  }
  const a = ri(r, 1, 9), b = ri(r, 1, 9);
  return T(`Quanto é <b>${a} − ${a + b}</b>?`, sg(-b), [sg(b), sg(a + a + b), sg(-(a + a + b))], S(`${a} − ${a + b}: ande ${a + b} para trás a partir de ${a}. Passa do zero e chega a ${sg(-b)}.`), line([-b, 0, a].map((x) => sg(x))));
}
const NEGATIVOS = lesson("Você vai conhecer os números negativos: temperaturas abaixo de zero, dívidas e a reta numérica.", [
  card("Abaixo de zero 🥶", "Quando a temperatura fica abaixo de 0 °C usamos números negativos: −3 °C é três graus abaixo de zero.", line(["−3", "−2", "−1", "0", "1", "2", "3"]), [ex("−3 °C", "menos três graus", "menos três graus")]),
  card("A reta numérica 📏", "À direita do zero estão os positivos. À esquerda, os negativos. Quanto mais à esquerda, menor o número.", line(["−4", "−2", "0", "2", "4"]), [ex("−5 < −2 < 0 < 3")]),
  card("Oposto ↔️", "O oposto de um número está à mesma distância do zero, do outro lado: o oposto de 5 é −5.", line(["−5", "0", "5"]), [ex("oposto de 5 é −5")]),
  card("Dívidas e andares 🏢", "Dever 10 reais é −10. Subsolo 2 é o andar −2. Os negativos aparecem em muitos lugares.", undefined, [ex("−10 reais", "uma dívida")]),
  card("Vamos fazer juntos 🤝", "3 − 5: comece no 3 e ande 5 para trás: 2, 1, 0, −1, −2. Resultado <b>−2</b>.", line(["−2", "−1", "0", "1", "2", "3"])),
], "Observe a previsão do tempo no inverno: ache temperaturas negativas e ordene-as.");

const SUP = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸"];
function potenciasGen(r: Rnd, tier = 1): GenCore {
  const k = ri(r, 1, tier >= 2 ? 8 : 5);
  const valor = 10 ** k;
  const modo = Math.floor(r() * 3);
  if (modo === 0) return T(`Quanto vale <b>10${SUP[k]}</b>?`, num(valor), closeTo(valor, [valor * 10, valor / 10, k * 10, valor * 100]), S(`10${SUP[k]} = 10 multiplicado por ele mesmo ${k} vezes = 1 seguido de ${k} zero${k > 1 ? "s" : ""}: ${num(valor)}.`));
  if (modo === 1) return N(`Quantos zeros tem <b>${num(valor)}</b>? (e a que potência de 10 equivale?)`, k, S(`${num(valor)} = 10${SUP[k]}. O expoente é a quantidade de zeros: ${k}.`));
  const m = ri(r, 2, 9);
  return T(`Quanto é <b>${m} × 10${SUP[Math.min(k, 8)]}</b>?`, num(m * valor), closeTo(m * valor, [m * valor * 10, m * valor / 10, m + valor, m * k]), S(`${m} × 10${SUP[k]} = ${m} × ${num(valor)} = ${num(m * valor)}. Basta escrever ${k} zero${k > 1 ? "s" : ""} depois do ${m}.`));
}
const POTENCIAS = lesson("Você vai usar potências de 10 para escrever números grandes de forma curta.", [
  card("Potência: multiplicar por si mesmo ⚡", "10² = 10 × 10 = 100. 10³ = 10 × 10 × 10 = 1.000. O número pequeno em cima é o <b>expoente</b>: diz quantas vezes multiplicamos.", undefined, [ex("10² = 100"), ex("10³ = 1.000")]),
  card("Quantos zeros? 0️⃣", "O expoente é o número de zeros: 10⁵ = 100.000 (cinco zeros). 10⁶ = 1.000.000 (um milhão).", undefined, [ex("10⁵ = 100.000"), ex("10⁶ = 1.000.000")]),
  card("Multiplicar por potência de 10 ✖️", "3 × 10⁴ = 3 × 10.000 = 30.000. Escreva o 3 e depois quatro zeros.", undefined, [ex("3 × 10⁴ = 30.000")]),
  card("Ciência e Japão 🔬", "Cientistas escrevem números gigantes assim: a distância Terra–Sol ≈ 1,5 × 10⁸ km. No japonês, 億 = 10⁸ e 万 = 10⁴.", undefined, [{ show: "億", note: "10⁸ = 100.000.000", lang: "ja-JP" as const }, { show: "万", note: "10⁴ = 10.000", lang: "ja-JP" as const }]),
  card("Vamos fazer juntos 🤝", "Quanto é 7 × 10³? 10³ = 1.000. 7 × 1.000 = <b>7.000</b>.", undefined, [ex("7 × 10³ = 7.000")]),
], "Escreva um milhão, um bilhão e dez mil como potências de 10.");

const ROM: [string, number][] = [["M", 1000], ["CM", 900], ["D", 500], ["CD", 400], ["C", 100], ["XC", 90], ["L", 50], ["XL", 40], ["X", 10], ["IX", 9], ["V", 5], ["IV", 4], ["I", 1]];
const toRoman = (n: number): string => ROM.reduce((s, [r, v]) => { while (n >= v) { s += r; n -= v; } return s; }, "");
function romanosGen(r: Rnd, tier = 1): GenCore {
  const n = ri(r, 1, tier >= 3 ? 3999 : tier === 2 ? 399 : 39);
  const rom = toRoman(n);
  if (r() < 0.5) {
    return T(`Que número é <b>${rom}</b> em algarismos romanos?`, num(n), closeTo(n, [n + 1, n - 1, n + 10, n - 10, n + 5, n - 5]), S(`Some os valores: ${rom} = ${n}.`, "Letras menores antes de maiores se subtraem (IV = 4, IX = 9)."), big(rom, 2.6), `Que número é ${rom} em algarismos romanos?`);
  }
  const errados = [...new Set([toRoman(n + 1), toRoman(Math.max(1, n - 1)), toRoman(n + 4), rom.split("").reverse().join("")])].filter((x) => x !== rom);
  return T(`Como se escreve <b>${num(n)}</b> em algarismos romanos?`, rom, errados, S(`${n} = ${rom}.`, "Decomponha: milhares, centenas, dezenas e unidades."), undefined, `Como se escreve ${n} em algarismos romanos?`);
}
const ROMANOS = lesson("Você vai ler e escrever números em algarismos romanos.", [
  card("As letras dos romanos 🏛️", "I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1.000.", undefined, [ex("I V X L C D M")]),
  card("Somar 🔼", "Letras iguais ou menores depois da maior somam: VI = 5 + 1 = 6. XVI = 10 + 5 + 1 = 16. Nunca se repete mais de 3 vezes: III = 3.", undefined, [ex("VI = 6"), ex("XVI = 16"), ex("III = 3")]),
  card("Subtrair 🔽", "Uma letra menor antes da maior subtrai: IV = 5 − 1 = 4. IX = 10 − 1 = 9. XL = 40. XC = 90.", undefined, [ex("IV = 4"), ex("IX = 9"), ex("XL = 40")]),
  card("Onde usamos? ⏰", "Em relógios antigos, capítulos de livros, séculos (século XXI) e nomes de reis (Dom Pedro II).", undefined, [ex("século XXI", "século vinte e um")]),
  card("Vamos fazer juntos 🤝", "Escreva 29: 20 = XX e 9 = IX. Juntos: <b>XXIX</b>.", undefined, [ex("XXIX = 29")]),
], "Procure números romanos em relógios, livros e monumentos e leia em voz alta.");

export const NUMEROS_G6: Record<number, TopicDef[]> = {
  6: [
    { id: "m6_num_fracoes", name: "Frações: equivalentes, simplificar, comparar", gen: fracoesGen, lesson: FRACOES },
    { id: "m6_num_negativos", name: "Números negativos", gen: negativosGen, lesson: NEGATIVOS },
    { id: "m6_num_potencias", name: "Potências de 10", gen: potenciasGen, lesson: POTENCIAS },
    { id: "m6_num_romanos", name: "Algarismos romanos", gen: romanosGen, lesson: ROMANOS },
  ],
};

/** Todos os tópicos de números, por série (os mesmos nos 3 níveis; o gerador recebe o nível). */
export const NUMEROS_TOPICS: Record<number, TopicDef[]> = {
  ...NUMEROS_G1,
  ...NUMEROS_G2G3,
  ...NUMEROS_G4,
  ...NUMEROS_G5,
  ...NUMEROS_G6,
};

