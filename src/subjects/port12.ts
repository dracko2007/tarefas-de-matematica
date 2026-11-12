// port12.ts — Português: 1º ano (alfabetização) e 2º ano (sílabas, dígrafos, substantivos, frases)
import { type GenCore, type Rnd, type TopicDef, glyph, mixGen, pickOf } from "../core";
import { card, lesson, tbl, tiles, topic } from "./ingles";
import { type Row, type Texto, ex, fig, grande, leitura, rows } from "./portKit";

/* ======================= 1º ano ======================= */

const ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const VOGAIS = ["A", "E", "I", "O", "U"];
const LETRAS_ERRADAS = (excluir: readonly string[]) => ALFABETO.split("").filter((l) => !excluir.includes(l));

/* ---- Vogais ---- */
const VOGAIS_ROWS: readonly Row[] = [
  ["Quais são as vogais?", "A, E, I, O, U", ["B, C, D, F", "A, B, C, D", "M, N, P, R"], "As vogais são cinco: A, E, I, O, U. Toda sílaba tem uma vogal."],
  ["Qual destas letras é uma vogal?", "A", ["B", "M", "T"], "A é vogal. B, M e T são consoantes."],
  ["Qual destas letras é uma vogal?", "E", ["D", "P", "R"], "E é vogal. D, P e R são consoantes."],
  ["Qual destas letras é uma vogal?", "I", ["L", "S", "N"], "I é vogal. L, S e N são consoantes."],
  ["Qual destas letras é uma vogal?", "O", ["F", "V", "G"], "O é vogal. F, V e G são consoantes."],
  ["Qual destas letras é uma vogal?", "U", ["C", "Z", "J"], "U é vogal. C, Z e J são consoantes."],
  ["Qual palavra começa com a vogal A?", "abelha", ["bola", "casa", "gato"], "ABELHA começa com A."],
  ["Qual palavra começa com a vogal E?", "estrela", ["lua", "mesa", "sapo"], "ESTRELA começa com E."],
  ["Qual palavra começa com a vogal I?", "igreja", ["uva", "ovo", "pato"], "IGREJA começa com I."],
  ["Qual palavra começa com a vogal O?", "ovo", ["uva", "igreja", "abelha"], "OVO começa com O."],
  ["Qual palavra começa com a vogal U?", "uva", ["ovo", "igreja", "bola"], "UVA começa com U."],
  ["Quantas vogais existem?", "5", ["3", "4", "7"], "São 5 vogais: A, E, I, O, U."],
];
const FALTA_VOGAL: readonly (readonly [palavra: string, vogal: string, emoji: string])[] = [
  ["gato", "a", "🐱"], ["sapo", "a", "🐸"], ["vaca", "a", "🐮"], ["casa", "a", "🏠"], ["banana", "a", "🍌"], ["tomate", "o", "🍅"],
  ["cachorro", "a", "🐶"], ["janela", "a", "🪟"], ["bola", "o", "⚽"], ["pipoca", "i", "🍿"], ["macaco", "a", "🐵"], ["zebra", "e", "🦓"],
];
function faltaVogalGen(r: Rnd, tier = 1): GenCore {
  const [palavra, vogal, emoji] = pickOf(r, FALTA_VOGAL);
  const i = palavra.indexOf(vogal);
  const mostrado = palavra.slice(0, i) + "_" + palavra.slice(i + 1);
  return {
    prompt: "Que vogal falta?", visual: `${fig(emoji)}<div>${grande(mostrado.toUpperCase(), 2.6)}</div>`,
    answerText: vogal.toUpperCase(), wrong: VOGAIS.filter((v) => v !== vogal.toUpperCase()),
    steps: [{ text: `A figura mostra ${palavra.toUpperCase()}. A vogal que falta é ${vogal.toUpperCase()}.` }], tier,
  };
}
const VOGAIS_LESSON = lesson("Você vai conhecer as cinco vogais e achá-las nas palavras.", [
  card("As cinco vogais 🔤", "As vogais são A, E, I, O e U. Elas são o coração de toda sílaba. Toque e repita cada uma!", [ex("A"), ex("E"), ex("I"), ex("O"), ex("U")], tiles([["🐝", "A"], ["⭐", "E"], ["⛪", "I"], ["🥚", "O"], ["🍇", "U"]])),
  card("Vogal no começo das palavras 🐝", "Abelha começa com A. Estrela começa com E. Igreja começa com I. Ovo começa com O. Uva começa com U.", [ex("abelha"), ex("estrela"), ex("igreja"), ex("ovo"), ex("uva")]),
  card("Vogais no meio das palavras 🐱", "Em GATO, as vogais são A e O. Cada pedacinho que a gente fala tem uma vogal.", [ex("gato", "vogais: A e O"), ex("bola", "vogais: O e A")], fig("🐱")),
  card("Vamos fazer juntos 🤝", "Olhe a figura: 🐸 É o SAPO. S-A-P-O. Falta uma vogal em S_PO: é o A!", [ex("sapo")], `${fig("🐸")}${grande("S_PO", 2.6)}`),
  card("Resumo ⭐", "São 5 vogais: A, E, I, O, U. As outras letras são consoantes."),
], "Procure as vogais em placas e embalagens. Cada vez que achar, diga: aqui tem a letra A!");
const VOGAIS_GEN = mixGen(rows(VOGAIS_ROWS), faltaVogalGen);

/* ---- Alfabeto (id preservado: pt1_alfa) ---- */
function alfaGen(r: Rnd, tier = 1): GenCore {
  const modo = Math.floor(r() * (tier >= 2 ? 4 : 2));
  const i = 1 + Math.floor(r() * 24);
  const cur = ALFABETO[i], prev = ALFABETO[i - 1], next = ALFABETO[i + 1];
  const seq = `${ALFABETO.slice(Math.max(0, i - 1), i + 2).split("").join(" · ")}`;
  if (modo === 0) {
    return { prompt: `Qual letra vem <b>depois</b> do ${cur}?`, visual: glyph(cur, 3.6), answerText: next, wrong: LETRAS_ERRADAS([next, cur]), steps: [{ text: `Recite o alfabeto: … ${seq} … Depois do ${cur} vem o ${next}.` }], tier };
  }
  if (modo === 1) {
    return { prompt: `Qual letra vem <b>antes</b> do ${cur}?`, visual: glyph(cur, 3.6), answerText: prev, wrong: LETRAS_ERRADAS([prev, cur]), steps: [{ text: `Recite o alfabeto: … ${seq} … Antes do ${cur} vem o ${prev}.` }], tier };
  }
  if (modo === 2 && i < 24) {
    return { prompt: `Que letra falta?`, visual: grande(`${prev} _ ${next}`, 3), answerText: cur, wrong: LETRAS_ERRADAS([cur, prev, next]), steps: [{ text: `A letra que fica entre ${prev} e ${next} é ${cur}.` }], tier };
  }
  const k = 1 + Math.floor(r() * 18);
  return { prompt: `Que letra vem <b>duas letras depois</b> do ${ALFABETO[k]}?`, visual: glyph(ALFABETO[k], 3.6), answerText: ALFABETO[k + 2], wrong: LETRAS_ERRADAS([ALFABETO[k + 2], ALFABETO[k]]), steps: [{ text: `Conte duas letras para a frente: ${ALFABETO[k]}, ${ALFABETO[k + 1]}, ${ALFABETO[k + 2]}.` }], tier };
}
const ALFA_ROWS: readonly Row[] = [
  ["Quantas letras tem o alfabeto?", "26", ["24", "25", "30"], "O alfabeto português tem 26 letras: de A a Z."],
  ["Qual é a primeira letra do alfabeto?", "A", ["B", "Z", "M"], "O alfabeto começa na letra A."],
  ["Qual é a última letra do alfabeto?", "Z", ["Y", "A", "X"], "O alfabeto termina na letra Z."],
  ["Quantas são as vogais?", "5", ["3", "6", "26"], "São 5 vogais: A, E, I, O, U."],
  ["Quantas são as consoantes?", "21", ["5", "26", "20"], "26 letras menos 5 vogais são 21 consoantes."],
];
const ALFA_LESSON = lesson("Você vai conhecer as 26 letras do alfabeto e a ordem delas.", [
  card("De A a Z 🔠", "O alfabeto tem 26 letras. Cinco são vogais (A, E, I, O, U) e vinte e uma são consoantes.", [ex("A B C D E", "primeiras letras"), ex("V W X Y Z", "últimas letras")], tbl([], [["A", "B", "C", "D", "E", "F", "G"], ["H", "I", "J", "K", "L", "M", "N"], ["O", "P", "Q", "R", "S", "T", "U"], ["V", "W", "X", "Y", "Z", "", ""]])),
  card("A ordem das letras 🔢", "As letras sempre vêm na mesma ordem. Antes do D vem o C. Depois do D vem o E.", [ex("C, D, E", "C vem antes do D; E vem depois")]),
  card("Cantando o alfabeto 🎵", "Cantar ajuda a decorar: A, B, C, D, E, F, G; H, I, J, K, L, M, N; O, P, Q, R, S, T, U; V, W, X, Y, Z.", [ex("A, B, C, D, E, F, G"), ex("H, I, J, K, L, M, N"), ex("O, P, Q, R, S, T, U"), ex("V, W, X, Y, Z")]),
  card("Vamos fazer juntos 🤝", "Qual letra vem depois do M? Cante: L, M… N! Depois do M vem o N.", [ex("M, N")]),
  card("Resumo ⭐", "26 letras · 5 vogais · 21 consoantes · sempre na mesma ordem."),
], "Cante o alfabeto todos os dias e aponte cada letra num cartaz na parede.");
const ALFA_GEN = mixGen(alfaGen, alfaGen, rows(ALFA_ROWS));

/* ---- Maiúsculas e minúsculas ---- */
const NOMES = ["Ana", "Pedro", "Lúcia", "João", "Sofia", "Miguel", "Laura", "Rafael", "Beatriz", "Tiago"];
function maiusculaGen(r: Rnd, tier = 1): GenCore {
  const modo = Math.floor(r() * 3);
  if (modo === 0) {
    const l = pickOf(r, ALFABETO.split(""));
    return { prompt: `Qual é a letra <b>minúscula</b> de ${l}?`, visual: glyph(l, 3.6), answerText: l.toLowerCase(), wrong: LETRAS_ERRADAS([l]).map((x) => x.toLowerCase()), steps: [{ text: `A maiúscula ${l} se escreve ${l.toLowerCase()} em minúscula.` }], tier };
  }
  if (modo === 1) {
    const l = pickOf(r, ALFABETO.split("")).toLowerCase();
    return { prompt: `Qual é a letra <b>maiúscula</b> de ${l}?`, visual: glyph(l, 3.6), answerText: l.toUpperCase(), wrong: LETRAS_ERRADAS([l.toUpperCase()]), steps: [{ text: `A minúscula ${l} se escreve ${l.toUpperCase()} em maiúscula.` }], tier };
  }
  const nome = pickOf(r, NOMES);
  return {
    prompt: "Como se escreve o nome da criança?", visual: grande(nome, 2.6), answerText: nome,
    wrong: [nome.toLowerCase(), nome.toUpperCase(), nome[0].toLowerCase() + nome.slice(1).toUpperCase()],
    steps: [{ text: `Nomes de pessoas começam com letra maiúscula e o resto vai em minúscula: ${nome}.` }], tier,
  };
}
const MAIUSC_ROWS: readonly Row[] = [
  ["Qual frase está escrita certa?", "O gato dorme.", ["o gato dorme.", "O Gato Dorme.", "O gato dorme"], "A frase começa com letra maiúscula e termina com ponto final."],
  ["Qual frase está escrita certa?", "Eu gosto de bolo.", ["eu gosto de bolo.", "Eu Gosto De Bolo.", "Eu gosto de bolo"], "Maiúscula no começo e ponto no fim."],
  ["Qual nome está certo?", "Maria", ["maria", "MARIA", "mARIA"], "Nomes de pessoas começam com maiúscula."],
  ["Qual cidade está escrita certa?", "Tóquio", ["tóquio", "TÓQUIO", "tÓquio"], "Nomes de lugares também começam com maiúscula."],
];
const MAIUSC_LESSON = lesson("Você vai usar letras maiúsculas e minúsculas do jeito certo.", [
  card("Duas formas para a mesma letra 🔡", "Cada letra tem a forma grande (maiúscula) e a forma pequena (minúscula): A e a, B e b, C e c.", [ex("A a"), ex("B b"), ex("M m"), ex("R r")]),
  card("Quando usar a maiúscula? 🅰️", "No começo da frase e no começo dos nomes de pessoas, bichos de estimação e lugares.", [ex("Ana", "nome de pessoa"), ex("Brasil", "nome de lugar"), ex("O gato dorme.", "começo da frase")]),
  card("O resto vai em minúscula ✏️", "Só a primeira letra é maiúscula: Pedro, não PEDRO nem pEDRO.", [ex("Pedro"), ex("Sofia")]),
  card("Resumo ⭐", "Maiúscula: começo da frase e nomes próprios. O resto da palavra: minúscula."),
], "Escreva o seu nome e o nome de cada pessoa da família, começando com maiúscula.");
const MAIUSC_GEN = mixGen(maiusculaGen, maiusculaGen, rows(MAIUSC_ROWS));

/* ---- Letra inicial e final ---- */
const FIGURAS: readonly (readonly [palavra: string, emoji: string])[] = [
  ["abelha", "🐝"], ["banana", "🍌"], ["casa", "🏠"], ["dado", "🎲"], ["estrela", "⭐"], ["foca", "🦭"], ["gato", "🐱"], ["igreja", "⛪"],
  ["janela", "🪟"], ["lua", "🌙"], ["macaco", "🐵"], ["nuvem", "☁️"], ["ovo", "🥚"], ["pato", "🦆"], ["rato", "🐭"], ["sapo", "🐸"],
  ["tomate", "🍅"], ["uva", "🍇"], ["vaca", "🐮"], ["zebra", "🦓"],
];
function inicialGen(r: Rnd, tier = 1): GenCore {
  const [palavra, emoji] = pickOf(r, FIGURAS);
  const final = tier >= 2 && r() < 0.5;
  const letra = (final ? palavra[palavra.length - 1] : palavra[0]).toUpperCase();
  return {
    prompt: `Com que letra ${final ? "<b>termina</b>" : "<b>começa</b>"} a palavra ${palavra.toUpperCase()}?`, visual: fig(emoji),
    answerText: letra, wrong: LETRAS_ERRADAS([letra]),
    steps: [{ text: `${palavra.toUpperCase()}: ${palavra.toUpperCase().split("").join(" - ")}. ${final ? "A última" : "A primeira"} letra é ${letra}.` }], tier,
  };
}
const INICIAL_LESSON = lesson("Você vai descobrir com que letra as palavras começam e terminam.", [
  card("O primeiro som 👂", "Cada palavra começa com um som. Fale devagar: B-B-bola. O primeiro som é o B!", [ex("bola"), ex("gato"), ex("sapo"), ex("uva")], tiles([["⚽", "B"], ["🐱", "G"], ["🐸", "S"], ["🍇", "U"]])),
  card("A letra que vem no começo 🔤", "A letra do primeiro som é a letra inicial. Em GATO a letra inicial é G. Em LUA é L.", [ex("gato", "começa com G"), ex("lua", "começa com L"), ex("vaca", "começa com V")]),
  card("E a letra final? 🏁", "A última letra é a letra final. Em GATO termina com O. Em LUA termina com A.", [ex("gato", "termina com O"), ex("lua", "termina com A")]),
  card("Vamos fazer juntos 🤝", "Palavra SAPO 🐸: S-A-P-O. Começa com S e termina com O.", [ex("sapo")], fig("🐸")),
  card("Resumo ⭐", "Letra inicial = a primeira. Letra final = a última. Fale devagar e escute."),
], "Brinque de achar objetos da casa que comecem com cada letra.");

/* ---- Sílabas (famílias silábicas) ---- */
const SILABAS_PALAVRAS: readonly (readonly [palavra: string, emoji: string, silabas: readonly string[]])[] = [
  ["bola", "⚽", ["BO", "LA"]], ["gato", "🐱", ["GA", "TO"]], ["pato", "🦆", ["PA", "TO"]], ["sapo", "🐸", ["SA", "PO"]], ["casa", "🏠", ["CA", "SA"]],
  ["vaca", "🐮", ["VA", "CA"]], ["uva", "🍇", ["U", "VA"]], ["dado", "🎲", ["DA", "DO"]], ["boca", "👄", ["BO", "CA"]], ["mapa", "🗺️", ["MA", "PA"]],
  ["rato", "🐭", ["RA", "TO"]], ["fada", "🧚", ["FA", "DA"]], ["tomate", "🍅", ["TO", "MA", "TE"]], ["banana", "🍌", ["BA", "NA", "NA"]],
  ["sapato", "👟", ["SA", "PA", "TO"]], ["janela", "🪟", ["JA", "NE", "LA"]], ["cavalo", "🐴", ["CA", "VA", "LO"]], ["macaco", "🐵", ["MA", "CA", "CO"]],
  ["girafa", "🦒", ["GI", "RA", "FA"]], ["pipoca", "🍿", ["PI", "PO", "CA"]],
];
const TODAS_SILABAS = [...new Set(SILABAS_PALAVRAS.flatMap((p) => p[2]))];
function silabaGen(r: Rnd, tier = 1): GenCore {
  const [palavra, emoji, sil] = pickOf(r, SILABAS_PALAVRAS);
  if (r() < 0.4) {
    return {
      prompt: `Quantas sílabas tem a palavra ${palavra.toUpperCase()}?`, visual: fig(emoji),
      answerText: String(sil.length), wrong: ["1", "2", "3", "4"].filter((n) => n !== String(sil.length)),
      steps: [{ text: `Bata uma palma para cada pedacinho: ${sil.join(" - ")}. São ${sil.length} sílabas.` }], tier,
    };
  }
  const i = Math.floor(r() * sil.length);
  const certa = sil[i];
  const mostrado = sil.map((s, k) => (k === i ? "___" : s)).join(" - ");
  return {
    prompt: "Qual sílaba completa o nome da figura?", visual: `${fig(emoji)}<div>${grande(mostrado, 2.2)}</div>`,
    answerText: certa, wrong: TODAS_SILABAS.filter((s) => s !== certa),
    steps: [{ text: `A figura é ${palavra.toUpperCase()}: ${sil.join(" - ")}. A sílaba que falta é ${certa}.` }], tier,
  };
}
const SILABAS_LESSON = lesson("Você vai bater palmas nas sílabas e completar palavras com as sílabas certas.", [
  card("Sílaba: um pedacinho da palavra 👏", "Palavras se dividem em pedacinhos chamados sílabas. Bata uma palma em cada um: BO-LA tem duas palmas.", [ex("bo-la", "2 sílabas"), ex("ga-to", "2 sílabas"), ex("sa-pa-to", "3 sílabas")], tiles([["⚽", "BO-LA"], ["🐱", "GA-TO"], ["👟", "SA-PA-TO"]])),
  card("A família do B 🅱️", "Juntando B com as vogais: BA, BE, BI, BO, BU. Toque e leia!", [ex("ba"), ex("be"), ex("bi"), ex("bo"), ex("bu")], tbl(["", "A", "E", "I", "O", "U"], [["B", "BA", "BE", "BI", "BO", "BU"], ["C", "CA", "CE", "CI", "CO", "CU"], ["D", "DA", "DE", "DI", "DO", "DU"]])),
  card("Mais famílias 🧩", "Cada consoante forma uma família com as vogais: MA ME MI MO MU, PA PE PI PO PU, TA TE TI TO TU.", [ex("ma me mi mo mu"), ex("pa pe pi po pu"), ex("ta te ti to tu")]),
  card("Vamos fazer juntos 🤝", "GA-TO: junte GA com TO e lê-se gato! Se falta o TO, olhe a figura 🐱 e escolha TO.", [ex("gato")], fig("🐱")),
  card("Resumo ⭐", "Sílaba = pedacinho da palavra. Cada sílaba tem pelo menos uma vogal."),
], "Bata palmas nas sílabas dos nomes de todos da família: A-na, Pe-dro, ma-mãe.");

/* ---- Rimas ---- */
const RIMAS: readonly Row[] = [
  ["Qual palavra rima com <b>gato</b>?", "pato", ["bola", "casa", "lua"], "GATO e PATO terminam com o mesmo som: -ato."],
  ["Qual palavra rima com <b>bola</b>?", "cola", ["gato", "casa", "pato"], "BOLA e COLA terminam com o mesmo som: -ola."],
  ["Qual palavra rima com <b>casa</b>?", "asa", ["bola", "gato", "lua"], "CASA e ASA terminam com o mesmo som: -asa."],
  ["Qual palavra rima com <b>pão</b>?", "mão", ["gato", "bola", "casa"], "PÃO e MÃO terminam com o mesmo som: -ão."],
  ["Qual palavra rima com <b>coração</b>?", "botão", ["cadeira", "janela", "lua"], "CORAÇÃO e BOTÃO terminam com -ão."],
  ["Qual palavra rima com <b>dedo</b>?", "medo", ["mão", "casa", "bola"], "DEDO e MEDO terminam com -edo."],
  ["Qual palavra rima com <b>luva</b>?", "uva", ["pato", "mala", "dado"], "LUVA e UVA terminam com -uva."],
  ["Qual palavra rima com <b>flor</b>?", "amor", ["pé", "mão", "lua"], "FLOR e AMOR terminam com -or."],
  ["Qual palavra rima com <b>sapo</b>?", "papo", ["gato", "uva", "cama"], "SAPO e PAPO terminam com -apo."],
  ["Qual palavra rima com <b>vaca</b>?", "faca", ["boca", "gato", "lua"], "VACA e FACA terminam com -aca."],
  ["Qual palavra rima com <b>leão</b>?", "feijão", ["gato", "cobra", "cavalo"], "LEÃO e FEIJÃO terminam com -ão."],
  ["Qual palavra rima com <b>cabelo</b>?", "castelo", ["bola", "dedo", "sapato"], "CABELO e CASTELO terminam com -elo."],
];
const RIMAS_LESSON = lesson("Você vai achar palavras que rimam, isto é, que terminam com o mesmo som.", [
  card("O que é rima? 🎶", "Rima é quando duas palavras terminam com o mesmo som. GATO rima com PATO. BOLA rima com COLA.", [ex("gato – pato"), ex("bola – cola"), ex("pão – mão")]),
  card("Como achar a rima? 👂", "Fale a palavra devagar e escute o final. Depois procure outra que termine igual.", [ex("casa – asa"), ex("dedo – medo"), ex("luva – uva")]),
  card("Rimas nas cantigas 🎵", "As cantigas e as parlendas usam rimas para a gente decorar com facilidade.", [ex("Batatinha quando nasce se esparrama pelo chão.")]),
  card("Resumo ⭐", "Rimar é terminar com o mesmo som. Escute o final da palavra."),
], "Invente rimas com o nome de cada pessoa da família: Ana – banana, João – feijão.");

/* ---- Formar palavras ---- */
function formarGen(r: Rnd, tier = 1): GenCore {
  const [palavra, emoji, sil] = pickOf(r, SILABAS_PALAVRAS);
  const outras = SILABAS_PALAVRAS.filter((p) => p[0] !== palavra).map((p) => p[0]);
  return {
    prompt: `Junte as sílabas: <b>${sil.join(" + ")}</b>`, visual: grande(sil.join(" · "), 2.6), answerText: palavra, wrong: outras,
    steps: [{ text: `${sil.join(" + ")} = ${palavra.toUpperCase()}.`, html: fig(emoji) }, { text: "Leia as sílabas bem coladinhas, sem pausa, e a palavra aparece." }], tier,
  };
}
const FORMAR_LESSON = lesson("Você vai juntar sílabas para formar palavras e ler cada vez melhor.", [
  card("Juntando as sílabas 🧱", "BO + LA = BOLA. Leia as duas sílabas coladinhas e a palavra aparece.", [ex("bo + la = bola"), ex("ga + to = gato"), ex("sa + po = sapo")]),
  card("Palavras de três sílabas 🍌", "Com três pedacinhos: BA + NA + NA = BANANA. Leia devagar e depois mais rápido.", [ex("ba + na + na = banana"), ex("to + ma + te = tomate"), ex("sa + pa + to = sapato")]),
  card("Vamos fazer juntos 🤝", "CA + SA: pense no C com A, CA; no S com A, SA. CASA!", [ex("casa")], fig("🏠")),
  card("Resumo ⭐", "Ler é juntar as sílabas. Quanto mais você treina, mais rápido fica."),
], "Escreva sílabas em papeizinhos e monte palavras com a família.");

/* ---- Frases curtas ---- */
const FRASES_TEXTOS: readonly Texto[] = [
  { titulo: "O gato", texto: "O gato dorme no sofá. A vaca come capim. O pato nada no lago.", perguntas: [
    ["Quem dorme no sofá?", "o gato", ["a vaca", "o pato", "o cão"], "O texto diz: O gato dorme no sofá."],
    ["O que a vaca come?", "capim", ["peixe", "bolo", "pão"], "O texto diz: A vaca come capim."],
    ["Onde o pato nada?", "no lago", ["no sofá", "na casa", "no mar"], "O texto diz: O pato nada no lago."],
  ] },
  { titulo: "A Ana", texto: "A Ana tem uma bola. A bola é azul. A Ana joga bola com o Pedro.", perguntas: [
    ["O que a Ana tem?", "uma bola", ["um gato", "um livro", "uma casa"], "O texto diz: A Ana tem uma bola."],
    ["De que cor é a bola?", "azul", ["verde", "vermelha", "amarela"], "O texto diz: A bola é azul."],
    ["Com quem a Ana joga?", "com o Pedro", ["com o gato", "com a vaca", "com a mãe"], "O texto diz: joga bola com o Pedro."],
  ] },
  { titulo: "A casa", texto: "Eu moro numa casa. Na casa tem uma janela e uma porta. No quintal tem um cachorro.", perguntas: [
    ["Onde tem um cachorro?", "no quintal", ["na janela", "na porta", "no sofá"], "O texto diz: No quintal tem um cachorro."],
    ["O que tem na casa?", "uma janela e uma porta", ["um lago e um barco", "uma vaca e um pato", "uma bola e um gato"], "O texto diz: tem uma janela e uma porta."],
  ] },
];

const G1_L1: TopicDef[] = [
  topic("pt1_vogais", "As vogais (A E I O U)", VOGAIS_GEN, VOGAIS_LESSON),
  topic("pt1_alfa", "O alfabeto", ALFA_GEN, ALFA_LESSON),
  topic("pt1_maiusc", "Letras maiúsculas e minúsculas", MAIUSC_GEN, MAIUSC_LESSON),
];
const G1_L2: TopicDef[] = [
  topic("pt1_inicial", "Com que letra começa? Com que letra termina?", inicialGen, INICIAL_LESSON),
  topic("pt1_silabas", "Sílabas: BA BE BI BO BU", silabaGen, SILABAS_LESSON),
  topic("pt1_rimas", "Rimas", rows(RIMAS), RIMAS_LESSON),
];
const G1_FRASES_LESSON = lesson("Você vai ler frases curtinhas e responder o que leu.", [
  card("Ler é entender 📖", "Quando lemos uma frase, descobrimos quem faz e o que faz. Leia devagar, uma palavra de cada vez.", [ex("O gato dorme no sofá.")]),
  card("Quem? O quê? Onde? 🔍", "Para responder, procure no texto: Quem? (o gato) O quê? (dorme) Onde? (no sofá).", [ex("Quem dorme? O gato."), ex("Onde dorme? No sofá.")]),
  card("Vamos fazer juntos 🤝", "A vaca come capim. O que a vaca come? Capim!", [ex("A vaca come capim.")], fig("🐮")),
  card("Resumo ⭐", "Leia · procure no texto · responda quem, o quê, onde."),
], "Leia uma frase por dia em voz alta para alguém e conte o que ela diz.");
const G1_L3: TopicDef[] = [
  topic("pt1_formar", "Juntar sílabas para formar palavras", formarGen, FORMAR_LESSON),
  topic("pt1_frases", "Ler frases e entender", leitura(FRASES_TEXTOS), G1_FRASES_LESSON),
];
export const PORT_G1: Record<number, TopicDef[]> = { 1: G1_L1, 2: G1_L2, 3: G1_L3 };

/* ======================= 2º ano ======================= */

/* ---- Separação silábica (id preservado: pt2_silaba) ---- */
const SEPARA: readonly (readonly [palavra: string, silabas: string])[] = [
  ["bola", "bo-la"], ["sapato", "sa-pa-to"], ["borboleta", "bor-bo-le-ta"], ["casa", "ca-sa"], ["elefante", "e-le-fan-te"], ["gato", "ga-to"],
  ["pipoca", "pi-po-ca"], ["macaco", "ma-ca-co"], ["livro", "li-vro"], ["escola", "es-co-la"], ["banana", "ba-na-na"], ["flor", "flor"],
  ["sol", "sol"], ["computador", "com-pu-ta-dor"], ["professora", "pro-fes-so-ra"], ["amizade", "a-mi-za-de"], ["cadeira", "ca-dei-ra"], ["janela", "ja-ne-la"],
  ["pão", "pão"], ["pente", "pen-te"],
];
const CLASSES_SIL: Record<number, string> = { 1: "monossílaba", 2: "dissílaba", 3: "trissílaba", 4: "polissílaba" };
function separaGen(r: Rnd, tier = 1): GenCore {
  const [palavra, sil] = pickOf(r, SEPARA);
  const n = sil.split("-").length;
  const modo = tier >= 2 ? Math.floor(r() * 3) : Math.floor(r() * 2);
  if (modo === 0) {
    return { prompt: `Quantas sílabas tem <b>${palavra}</b>?`, visual: grande(palavra.toUpperCase(), 2.4), answerText: String(n), wrong: ["1", "2", "3", "4", "5"].filter((x) => x !== String(n)), steps: [{ text: `Bata palmas: ${sil.replace(/-/g, " · ")}. São ${n} sílaba${n > 1 ? "s" : ""}.` }], tier };
  }
  if (modo === 1) {
    const alternativas = SEPARA.filter((p) => p[0] !== palavra && p[1].split("-").length !== n).map((p) => p[1]);
    return { prompt: `Qual é a separação certa de <b>${palavra}</b>?`, answerText: sil, wrong: alternativas.slice(0, 8), steps: [{ text: `${palavra} se separa assim: ${sil}.` }], tier };
  }
  const nome = CLASSES_SIL[Math.min(n, 4)];
  return { prompt: `A palavra <b>${palavra}</b> tem ${n} sílaba${n > 1 ? "s" : ""}. Como ela é classificada?`, answerText: nome, wrong: Object.values(CLASSES_SIL).filter((x) => x !== nome), steps: [{ text: "1 sílaba = monossílaba · 2 = dissílaba · 3 = trissílaba · 4 ou mais = polissílaba." }], tier };
}
const SEPARA_LESSON = lesson("Você vai separar palavras em sílabas e classificá-las pelo número de sílabas.", [
  card("Bata palmas 👏", "Cada palma é uma sílaba. Em BOLA são duas palmas: bo-la. Em SAPATO, três: sa-pa-to.", [ex("bo-la"), ex("sa-pa-to"), ex("bor-bo-le-ta")]),
  card("Toda sílaba tem uma vogal 🅰️", "Para saber quantas sílabas a palavra tem, conte as vogais que se pronunciam (ditongos contam como um só som). Em ca-sa há duas vogais, duas sílabas.", [ex("ca-sa"), ex("flor", "só uma sílaba"), ex("pão", "só uma sílaba")]),
  card("Classificação 📊", "Pelo número de sílabas: monossílaba (1), dissílaba (2), trissílaba (3) e polissílaba (4 ou mais).", [ex("sol", "monossílaba"), ex("bola", "dissílaba"), ex("sapato", "trissílaba"), ex("borboleta", "polissílaba")], tbl(["Sílabas", "Nome", "Exemplo"], [["1", "monossílaba", "sol"], ["2", "dissílaba", "bola"], ["3", "trissílaba", "sapato"], ["4 ou mais", "polissílaba", "borboleta"]])),
  card("Vamos fazer juntos 🤝", "Palavra ESCOLA: es-co-la. Três palmas, então é trissílaba.", [ex("es-co-la", "trissílaba")]),
  card("Resumo ⭐", "Sílaba = pedacinho da palavra com vogal. 1 mono · 2 di · 3 tri · 4 ou mais poli."),
], "Escolha cinco palavras por dia, bata palmas e diga como se classificam.");

/* ---- Ordem alfabética ---- */
const ORDEM: readonly (readonly string[])[] = [
  ["abelha", "bola", "casa", "dado"], ["gato", "lua", "mesa", "nuvem"], ["pato", "rato", "sapo", "tatu"], ["ave", "bule", "café", "dedo"],
  ["fada", "gola", "hora", "ilha"], ["jipe", "lápis", "mala", "navio"], ["ovo", "pipa", "queijo", "rosa"], ["sapo", "tigre", "uva", "vaca"],
  ["cabra", "cavalo", "cobra", "cuia"], ["mala", "mapa", "mesa", "mola"], ["pano", "pata", "pé", "pia"],
];
function ordemGen(r: Rnd, tier = 1): GenCore {
  const lista = pickOf(r, ORDEM);
  const modo = Math.floor(r() * 3);
  const embaralhada = [lista[2], lista[0], lista[3], lista[1]];
  if (modo === 0) {
    return { prompt: "Qual palavra vem <b>primeiro</b> na ordem alfabética?", visual: grande(embaralhada.join(" · "), 1.8), answerText: lista[0], wrong: lista.slice(1), steps: [{ text: `Compare as primeiras letras. Em ordem: ${lista.join(", ")}. A primeira é ${lista[0]}.` }], tier };
  }
  if (modo === 1) {
    return { prompt: "Qual palavra vem <b>por último</b> na ordem alfabética?", visual: grande(embaralhada.join(" · "), 1.8), answerText: lista[3], wrong: lista.slice(0, 3), steps: [{ text: `Em ordem: ${lista.join(", ")}. A última é ${lista[3]}.` }], tier };
  }
  const certa = lista.join(", ");
  const erradas = [[lista[1], lista[0], lista[2], lista[3]], [lista[0], lista[2], lista[1], lista[3]], [lista[3], lista[2], lista[1], lista[0]]].map((l) => l.join(", "));
  return { prompt: "Qual lista está em ordem alfabética?", answerText: certa, wrong: erradas, steps: [{ text: `A ordem certa é: ${certa}.` }], tier };
}
const ORDEM_LESSON = lesson("Você vai colocar palavras em ordem alfabética, como no dicionário.", [
  card("A ordem do alfabeto 🔤", "Palavras em ordem alfabética seguem a ordem das letras: A, B, C, D… Abelha vem antes de bola, que vem antes de casa.", [ex("abelha, bola, casa, dado")]),
  card("Olhe a primeira letra 👀", "Compare as primeiras letras de cada palavra. A letra que vem antes no alfabeto manda.", [ex("gato vem antes de lua", "G vem antes de L")]),
  card("Primeira letra igual? 🧩", "Se a primeira letra for igual, compare a segunda. Cabra, cavalo, cobra: todas começam com C; a segunda letra é A, A, O. Cabra e cavalo vêm antes de cobra; entre CAB e CAV, B vem antes de V.", [ex("cabra, cavalo, cobra")]),
  card("Resumo ⭐", "Compare letra por letra, da esquerda para a direita, seguindo o alfabeto."),
], "Coloque em ordem alfabética os nomes das pessoas da família ou os livros da estante.");

/* ---- Dígrafos ---- */
const DIGRAFOS: readonly Row[] = [
  ["Qual dígrafo completa: <b>ca__orro</b> 🐶?", "ch", ["lh", "nh", "rr"], "CACHORRO se escreve com CH."],
  ["Qual dígrafo completa: <b>ove__a</b> 🐑?", "lh", ["ch", "nh", "ss"], "OVELHA se escreve com LH."],
  ["Qual dígrafo completa: <b>gali__a</b> 🐔?", "nh", ["ch", "lh", "rr"], "GALINHA se escreve com NH."],
  ["Qual dígrafo completa: <b>cami__ão</b> 🚚?", "nh", ["ch", "lh", "ss"], "CAMINHÃO se escreve com NH."],
  ["Qual dígrafo completa: <b>ca__o</b> 🚗 (carro)?", "rr", ["ss", "ch", "lh"], "CARRO se escreve com RR."],
  ["Qual dígrafo completa: <b>pá__aro</b> 🐦?", "ss", ["rr", "ch", "nh"], "PÁSSARO se escreve com SS."],
  ["Qual dígrafo completa: <b>__eijo</b> 🧀?", "qu", ["gu", "ch", "lh"], "QUEIJO se escreve com QU antes do E."],
  ["Qual dígrafo completa: <b>__itarra</b> 🎸?", "gu", ["qu", "ch", "nh"], "GUITARRA se escreve com GU antes do I."],
  ["Qual palavra tem o dígrafo LH?", "folha", ["fogo", "flor", "foca"], "FOLHA tem o dígrafo LH."],
  ["Qual palavra tem o dígrafo CH?", "chave", ["casa", "cobra", "copo"], "CHAVE tem o dígrafo CH."],
  ["Qual palavra tem o dígrafo NH?", "ninho", ["nuvem", "navio", "nome"], "NINHO tem o dígrafo NH."],
  ["Qual palavra tem o dígrafo RR?", "terra", ["pera", "cera", "hora"], "TERRA tem o dígrafo RR."],
];
const DIGRAFOS_LESSON = lesson("Você vai conhecer os dígrafos: duas letras que formam um só som.", [
  card("Duas letras, um só som 🔗", "Dígrafo é um par de letras que representa um único som. Em CHAVE, as letras CH fazem um som só.", [ex("chave"), ex("ovelha"), ex("galinha")]),
  card("CH, LH e NH 🐔", "CH: chave, chuva, cachorro. LH: ovelha, folha, coelho. NH: galinha, ninho, caminhão.", [ex("cachorro"), ex("ovelha"), ex("galinha")], tiles([["🔑", "CH"], ["🐑", "LH"], ["🐔", "NH"]])),
  card("RR e SS 🚗", "RR e SS ficam sempre entre vogais: carro, terra, passarinho, osso. O SS tem o som de S forte.", [ex("carro"), ex("terra"), ex("osso"), ex("pássaro")]),
  card("QU e GU 🧀", "QU e GU antes de E e I: queijo, quilo, guerra, guitarra. O U, nesses casos, geralmente não é falado.", [ex("queijo"), ex("guitarra"), ex("quilo")]),
  card("Resumo ⭐", "CH · LH · NH · RR · SS · QU · GU: duas letras, um som."),
], "Procure na embalagem dos alimentos palavras com CH, LH e NH e leia em voz alta.");

/* ---- M antes de P e B ---- */
const MPMB: readonly Row[] = [
  ["Complete: <b>ca__po</b> (lugar com grama)", "m", ["n", "r", "l"], "Antes de P usamos M: CAMPO."],
  ["Complete: <b>ba__bu</b> 🎋", "m", ["n", "r", "s"], "Antes de B usamos M: BAMBU."],
  ["Complete: <b>co__bate</b>", "m", ["n", "r", "s"], "Antes de B usamos M: COMBATE."],
  ["Complete: <b>le__brar</b>", "m", ["n", "r", "d"], "Antes de B usamos M: LEMBRAR."],
  ["Complete: <b>te__po</b> ⏰", "m", ["n", "r", "l"], "Antes de P usamos M: TEMPO."],
  ["Complete: <b>pe__te</b> (para pentear)", "n", ["m", "r", "s"], "Antes de T usamos N: PENTE."],
  ["Complete: <b>a__tigo</b>", "n", ["m", "r", "l"], "Antes de T usamos N: ANTIGO."],
  ["Complete: <b>ma__cha</b> (borrão)", "n", ["m", "r", "l"], "Antes de CH usamos N: MANCHA."],
  ["Complete: <b>so__bra</b>", "m", ["n", "r", "l"], "Antes de B usamos M: SOMBRA."],
  ["Complete: <b>bo__ba</b> 💣", "m", ["n", "r", "l"], "Antes de B usamos M: BOMBA."],
  ["Complete: <b>ve__to</b> 🌬️", "n", ["m", "r", "l"], "Antes de T usamos N: VENTO."],
  ["Complete: <b>ca__peão</b>", "m", ["n", "r", "l"], "Antes de P usamos M: CAMPEÃO."],
];
const MPMB_LESSON = lesson("Você vai usar M antes de P e B, e N antes das outras letras.", [
  card("A regra de ouro ✨", "Antes de P e de B escrevemos M. Nunca N! Campo, tempo, bomba, bambu.", [ex("campo"), ex("tempo"), ex("bomba"), ex("bambu")]),
  card("Antes das outras letras: N ➡️", "Antes de T, D, C, F, V, CH e outras, usamos N: pente, vento, mancha, andar.", [ex("pente"), ex("vento"), ex("mancha"), ex("andar")]),
  card("Truque para lembrar 🧠", "M e P, M e B: pense em MaPa e MaBu. Sempre que vir P ou B logo depois, a letra de antes é M.", [ex("sombra"), ex("lembrar")]),
  card("Resumo ⭐", "MP e MB: sempre M. NT, ND, NC, NF, NV, NCH: N."),
], "Procure cinco palavras com MP ou MB no seu livro e cinco com NT ou ND.");

/* ---- Substantivo comum e próprio ---- */
const SUBST: readonly Row[] = [
  ["Qual destas palavras é nome de uma pessoa (substantivo próprio)?", "Ana", ["menina", "casa", "livro"], "ANA é nome de uma pessoa específica: substantivo próprio, escrito com maiúscula."],
  ["Qual destas palavras é substantivo comum?", "cidade", ["Tóquio", "Brasil", "Maria"], "CIDADE é nome de qualquer cidade: substantivo comum."],
  ["Qual destas palavras é substantivo próprio?", "Brasil", ["país", "cachorro", "rio"], "BRASIL é um país específico: próprio, com maiúscula."],
  ["Qual destas palavras é substantivo comum?", "menino", ["Pedro", "Sofia", "Japão"], "MENINO é nome de qualquer menino: comum."],
  ["Qual destas palavras é nome de um lugar específico?", "Tóquio", ["cidade", "praça", "escola"], "TÓQUIO é uma cidade específica: substantivo próprio."],
  ["Qual substantivo é próprio?", "Rex", ["cão", "gato", "pássaro"], "REX é o nome de um cachorro específico: próprio."],
  ["Substantivo é a palavra que…", "dá nome a pessoas, bichos, coisas e lugares", ["mostra uma ação", "mostra uma qualidade", "liga duas frases"], "Substantivo é o nome das coisas."],
  ["Qual é um substantivo?", "livro", ["correr", "bonito", "muito"], "LIVRO é nome de uma coisa: substantivo. Correr é ação; bonito é qualidade."],
  ["Qual é um substantivo?", "cachorro", ["pular", "alegre", "depressa"], "CACHORRO é nome de bicho: substantivo."],
  ["Como se escreve o nome de uma cidade?", "com letra maiúscula", ["com letra minúscula", "tudo sublinhado", "sem vogais"], "Nomes próprios começam com maiúscula."],
];
const SUBST_LESSON = lesson("Você vai reconhecer substantivos comuns e próprios.", [
  card("Substantivo: o nome das coisas 🏷️", "Tudo tem nome: pessoas, bichos, coisas, lugares. Esses nomes são substantivos.", [ex("menino"), ex("cachorro"), ex("livro"), ex("escola")]),
  card("Substantivo comum 🐶", "É o nome geral, de qualquer bicho, coisa ou pessoa: cachorro, cidade, menina.", [ex("cachorro"), ex("cidade"), ex("menina")]),
  card("Substantivo próprio 🌟", "É o nome específico de alguém ou de um lugar. Começa sempre com letra maiúscula: Ana, Rex, Tóquio, Brasil.", [ex("Ana"), ex("Rex"), ex("Tóquio"), ex("Brasil")], tbl(["Comum", "Próprio"], [["menino", "Pedro"], ["cidade", "Tóquio"], ["país", "Brasil"], ["cachorro", "Rex"]])),
  card("Resumo ⭐", "Substantivo = nome. Comum = geral. Próprio = específico, com maiúscula."),
], "Olhe ao redor e diga o nome de dez coisas; depois ache quais são próprios.");

/* ---- Gênero e número ---- */
const GENERO: readonly Row[] = [
  ["Qual é o feminino de <b>menino</b>?", "menina", ["meninas", "meninos", "menine"], "Menino (masculino) → menina (feminino)."],
  ["Qual é o feminino de <b>gato</b>?", "gata", ["gatas", "gatos", "gato"], "Gato → gata."],
  ["Qual é o masculino de <b>professora</b>?", "professor", ["professores", "professoras", "professoro"], "Professora → professor."],
  ["Qual é o plural de <b>bola</b>?", "bolas", ["bolo", "bolases", "bolaes"], "Para vários, a maioria das palavras ganha S: bolas."],
  ["Qual é o plural de <b>livro</b>?", "livros", ["livro", "livroes", "livras"], "Livro → livros."],
  ["Qual é o singular de <b>casas</b>?", "casa", ["casas", "caso", "casos"], "Casas (várias) → casa (uma)."],
  ["Qual artigo combina: ___ menina?", "a", ["o", "os", "um"], "Menina é feminino, então: a menina."],
  ["Qual artigo combina: ___ cachorro?", "o", ["a", "as", "uma"], "Cachorro é masculino, então: o cachorro."],
  ["Qual artigo combina: ___ bolas?", "as", ["os", "a", "o"], "Bolas é feminino e plural: as bolas."],
  ["Qual artigo combina: ___ livros?", "os", ["as", "a", "o"], "Livros é masculino e plural: os livros."],
  ["Qual é o feminino de <b>aluno</b>?", "aluna", ["alunos", "alunas", "aluno"], "Aluno → aluna."],
  ["Qual é o plural de <b>flor</b>?", "flores", ["flors", "flor", "floras"], "Palavras terminadas em R ganham ES: flores."],
];
const GENERO_LESSON = lesson("Você vai usar masculino e feminino, singular e plural.", [
  card("Masculino e feminino 👦👧", "Muitas palavras têm uma forma para o masculino e outra para o feminino: menino/menina, gato/gata, aluno/aluna.", [ex("menino – menina"), ex("gato – gata"), ex("professor – professora")]),
  card("Artigos: o, a, os, as 🔠", "O e os vão com palavras masculinas. A e as vão com palavras femininas.", [ex("o menino"), ex("a menina"), ex("os livros"), ex("as bolas")]),
  card("Singular e plural 1️⃣🔢", "Singular é um só. Plural é mais de um. Quase sempre juntamos S: bola → bolas.", [ex("uma bola"), ex("duas bolas"), ex("um livro"), ex("três livros")]),
  card("Quando termina em R ou Z ✍️", "Palavras que terminam em R ou Z ganham ES: flor → flores, luz → luzes.", [ex("flor – flores"), ex("luz – luzes")]),
  card("Resumo ⭐", "o/os masculino · a/as feminino · +S para o plural · R e Z: +ES."),
], "Escolha cinco objetos da casa e diga o artigo e o plural: o copo, os copos.");

/* ---- Frase ---- */
const FRASE: readonly Row[] = [
  ["Qual frase está escrita certa?", "A menina come maçã.", ["a menina come maçã.", "A menina come maçã", "A Menina Come Maçã."], "Frase começa com maiúscula e termina com ponto final."],
  ["Qual frase termina com ponto de interrogação?", "Você gosta de bolo?", ["Eu gosto de bolo.", "Que bolo gostoso!", "Coma o bolo."], "Pergunta termina com ?"],
  ["Qual frase mostra admiração (ponto de exclamação)?", "Que dia lindo!", ["Você gosta de sol?", "Hoje é segunda.", "Vou à escola."], "Admiração termina com !"],
  ["Que sinal vai no fim: <b>Como você se chama__</b>", "?", [".", "!", ","], "Pergunta termina com ponto de interrogação."],
  ["Que sinal vai no fim: <b>Eu moro em Tóquio__</b>", ".", ["?", "!", ","], "Frase que conta algo termina com ponto final."],
  ["Que sinal vai no fim: <b>Parabéns__</b> (muita alegria)", "!", ["?", ".", ","], "Alegria e surpresa pedem ponto de exclamação."],
  ["Quantas palavras tem: <b>O gato dorme.</b>", "3", ["2", "4", "5"], "O · gato · dorme: 3 palavras."],
  ["Qual é a ordem certa para formar uma frase?", "O gato bebe leite.", ["Leite bebe gato o.", "Bebe o leite gato.", "Gato leite o bebe."], "Na frase, as palavras seguem uma ordem que faz sentido."],
  ["Qual é uma frase?", "O sol brilha.", ["sol o", "brilha sol", "o o"], "Frase tem sentido completo: O sol brilha."],
  ["Com que letra começa a frase?", "maiúscula", ["minúscula", "ponto", "vírgula"], "Toda frase começa com letra maiúscula."],
];
const FRASE_LESSON = lesson("Você vai escrever frases certinhas: com maiúscula, ponto final, interrogação e exclamação.", [
  card("O que é uma frase? 💬", "Frase é um conjunto de palavras que tem sentido completo. O gato dorme é uma frase. Gato o dorme, não.", [ex("O gato dorme."), ex("Eu gosto de bolo.")]),
  card("Começo e fim ✏️", "Toda frase começa com letra maiúscula. E termina com um sinal: ponto final, interrogação ou exclamação.", [ex("A menina come maçã.")]),
  card("Três sinais para o fim 🛑", "Ponto final (.) quando contamos algo. Interrogação (?) quando perguntamos. Exclamação (!) quando mostramos alegria, susto ou ordem forte.", [ex("Eu moro em Tóquio.", "ponto final"), ex("Você gosta de bolo?", "interrogação"), ex("Que dia lindo!", "exclamação")]),
  card("Resumo ⭐", "Maiúscula no começo · . ? ! no fim · as palavras na ordem certa."),
], "Escreva três frases sobre o seu dia: uma contando, uma perguntando, uma com exclamação.");

/* ---- Leitura ---- */
const G2_TEXTOS: readonly Texto[] = [
  { titulo: "O passeio", texto: "No sábado, Lia e o irmão foram ao parque. Eles levaram uma bola e um lanche. Lia comeu uma maçã. O irmão tomou suco. Depois, os dois brincaram de pega-pega até a hora de ir embora.", perguntas: [
    ["Quem foi ao parque?", "Lia e o irmão", ["Lia e a mãe", "o irmão e o pai", "só a Lia"], "O texto diz: Lia e o irmão foram ao parque."],
    ["Quando eles foram ao parque?", "no sábado", ["no domingo", "na segunda", "na sexta"], "O texto diz: No sábado."],
    ["O que Lia comeu?", "uma maçã", ["um bolo", "um pão", "uma banana"], "O texto diz: Lia comeu uma maçã."],
    ["O que o irmão tomou?", "suco", ["leite", "água", "chá"], "O texto diz: O irmão tomou suco."],
    ["Do que eles brincaram depois?", "de pega-pega", ["de esconde-esconde", "de bola", "de pular corda"], "O texto diz: brincaram de pega-pega."],
  ] },
  { titulo: "O gato Nino", texto: "Nino é um gato preto. Ele gosta de dormir ao sol. Quando tem fome, ele mia na porta da cozinha. Sua dona se chama Rita e dá leite para ele.", perguntas: [
    ["De que cor é o Nino?", "preto", ["branco", "cinza", "amarelo"], "O texto diz: Nino é um gato preto."],
    ["Onde Nino gosta de dormir?", "ao sol", ["na cama", "na cozinha", "no quintal"], "O texto diz: gosta de dormir ao sol."],
    ["Quem é a dona do gato?", "Rita", ["Nina", "Lia", "Ana"], "O texto diz: Sua dona se chama Rita."],
    ["O que Rita dá ao gato?", "leite", ["peixe", "pão", "água"], "O texto diz: dá leite para ele."],
  ] },
];
const G2_LER_LESSON = lesson("Você vai ler um texto curto e responder sobre o que leu.", [
  card("Antes de ler 👀", "Olhe o título: ele dá uma pista do assunto do texto. Depois leia devagar, frase por frase.", [ex("O passeio")]),
  card("Quem, quando, onde e o quê 🔍", "Para entender um texto, descubra: quem aparece? Quando acontece? Onde? O que acontece?", [ex("Quem foi ao parque? Lia e o irmão."), ex("Quando? No sábado.")]),
  card("A resposta está no texto 📍", "Não invente: volte ao texto e procure a frase que responde.", [ex("Lia comeu uma maçã.")]),
  card("Resumo ⭐", "Título · quem, quando, onde, o quê · confirmar no texto."),
], "Depois de ler, conte a história com as suas palavras.");

export const PORT_G2: Record<number, TopicDef[]> = {
  1: [
    topic("pt2_silaba", "Sílabas: separar e classificar", separaGen, SEPARA_LESSON),
    topic("pt2_ordem", "Ordem alfabética", ordemGen, ORDEM_LESSON),
    topic("pt2_digrafos", "Dígrafos: CH, LH, NH, RR, SS, QU, GU", rows(DIGRAFOS), DIGRAFOS_LESSON),
  ],
  2: [
    topic("pt2_mpmb", "M antes de P e B", rows(MPMB), MPMB_LESSON),
    topic("pt2_subst", "Substantivo comum e próprio", rows(SUBST), SUBST_LESSON),
    topic("pt2_genero", "Masculino, feminino, singular e plural", rows(GENERO), GENERO_LESSON),
  ],
  3: [
    topic("pt2_frase", "A frase: maiúscula, ponto e sinais", rows(FRASE), FRASE_LESSON),
    topic("pt2_ler", "Leitura de textos curtos", leitura(G2_TEXTOS), G2_LER_LESSON),
  ],
};
