// port34.ts — Português: 3º ano (ortografia, pontuação, sinônimos e antônimos, adjetivos, artigos, grau, tipos de frase) e 4º ano (plural, verbos, pronomes, concordância, sílaba tônica, gêneros textuais)
import { type GenCore, type Rnd, type TopicDef, mixGen, pickOf } from "../core";
import { card, lesson, tbl, topic } from "./ingles";
import { type Row, type Texto, ex, grande, leitura, rows } from "./portKit";

/* ======================= 3º ano ======================= */

const ORTO: readonly Row[] = [
  ["Complete: <b>ca__orro</b> 🐶", "ch", ["x", "j", "g"], "CACHORRO se escreve com CH."],
  ["Complete: <b>__anela</b> 🪟", "j", ["g", "x", "ch"], "JANELA começa com J."],
  ["Complete: <b>pei__e</b> 🐟", "x", ["ch", "s", "z"], "PEIXE se escreve com X (som de ch)."],
  ["Complete: <b>ma__ã</b> 🍎", "ç", ["ss", "s", "c"], "MAÇÃ se escreve com Ç antes do ã."],
  ["Complete: <b>__ebra</b> 🦓", "z", ["s", "c", "x"], "ZEBRA começa com Z."],
  ["Complete: <b>ca__o</b> 🚗 (o carro)", "rr", ["r", "ss", "s"], "CARRO tem RR entre vogais, com som forte."],
  ["Complete: <b>__irafa</b> 🦒", "g", ["j", "x", "ch"], "GIRAFA se escreve com G antes do I."],
  ["Complete: <b>mulhe__</b> 👩", "r", ["z", "s", "x"], "MULHER termina com R."],
  ["Complete: <b>cora__ão</b> ❤️", "ç", ["ss", "s", "c"], "CORAÇÃO se escreve com Ç antes de ão."],
  ["Complete: <b>chu__a</b> 🌧️", "v", ["b", "f", "d"], "CHUVA se escreve com V."],
  ["Complete: <b>__ogo</b> 🔥", "f", ["v", "j", "t"], "FOGO começa com F."],
  ["Complete: <b>ga__inha</b> 🐔", "l", ["r", "n", "m"], "GALINHA se escreve com L."],
  ["Qual está escrita certa?", "passarinho", ["pasarinho", "paçarinho", "pássarinho"], "Passarinho tem SS (som de S entre vogais)."],
  ["Qual está escrita certa?", "exemplo", ["ezemplo", "eisemplo", "esemplo"], "EXEMPLO se escreve com X (som de z)."],
  ["Qual está escrita certa?", "caminhão", ["caminhao", "caminhãu", "caminhaum"], "Terminações em ão levam til: caminhão."],
  ["Qual está escrita certa?", "girassol", ["jirassol", "girasol", "girassou"], "GIRASSOL: G com I, SS entre vogais."],
];
const ORTO_LESSON = lesson("Você vai escolher a letra certa para escrever palavras difíceis.", [
  card("Sons parecidos, letras diferentes 🔤", "Algumas letras têm o mesmo som: S, SS, Ç, C e Z; G e J; X e CH. Só treinando para saber qual usar.", [ex("cachorro"), ex("peixe"), ex("janela"), ex("girafa")]),
  card("G e J, X e CH 🦒", "Com o som de J: ja, jo, ju (janela, jogo) e ge, gi (gelo, girafa). Com o som de CH: ch (chuva, cachorro) ou x (peixe, caixa).", [ex("janela"), ex("girafa"), ex("chuva"), ex("peixe")], tbl(["Som", "Escrita", "Exemplo"], [["j", "j, g (antes de e, i)", "janela, gelo"], ["ch", "ch ou x", "chuva, peixe"], ["s", "s, ss, ç, c", "sapo, osso, maçã, cedo"]])),
  card("R e RR, S e SS 🚗", "RR e SS só ficam entre vogais: carro, osso. No começo da palavra usamos R e S: rato, sapo. Antes de consoante também: porta, escola.", [ex("carro"), ex("osso"), ex("rato"), ex("porta")]),
  card("Ç e C 🍎", "O Ç só vem antes de A, O e U: maçã, coração, açúcar. Antes de E e I usamos C: cedo, cidade.", [ex("maçã"), ex("coração"), ex("cidade")]),
  card("Dica do professor 🧠", "Na dúvida, use o dicionário e anote a palavra num caderninho. Escrever certo se aprende lendo bastante.", [ex("dicionário")]),
  card("Resumo ⭐", "G/J · X/CH · S/SS/Ç/C/Z · R/RR · Ç só antes de A, O, U."),
], "Faça um caderninho das palavras que você erra e treine cada uma três vezes por dia.");

const PONTUA: readonly Row[] = [
  ["Onde vai a vírgula? <b>Comprei maçã banana e uva</b>", "Comprei maçã, banana e uva.", ["Comprei, maçã banana e uva.", "Comprei maçã banana, e uva.", "Comprei maçã banana e, uva."], "Usamos vírgula para separar itens de uma lista: maçã, banana e uva."],
  ["Para que serve o ponto de interrogação?", "para fazer uma pergunta", ["para contar algo", "para mostrar alegria", "para separar nomes"], "A interrogação (?) fecha a pergunta."],
  ["Qual sinal fecha a frase: <b>Socorro__</b>", "!", ["?", ".", ","], "Pedido forte pede exclamação."],
  ["Qual sinal fecha a frase: <b>Que horas são__</b>", "?", ["!", ".", ","], "Pergunta termina com ?"],
  ["Qual sinal fecha a frase: <b>Hoje é terça-feira__</b>", ".", ["?", "!", ","], "Frase que informa termina com ponto final."],
  ["Qual frase está pontuada certa?", "Mamãe, venha aqui!", ["Mamãe venha aqui!", "Mamãe, venha, aqui!", "Mamãe venha, aqui!"], "A vírgula separa o chamado (Mamãe) do resto."],
  ["Qual frase usa dois-pontos para anunciar uma lista?", "Comprei: pão, leite e ovos.", ["Comprei pão: leite e ovos.", "Comprei pão leite: e ovos.", "Comprei pão, leite: e ovos."], "Os dois-pontos (:) anunciam o que vem depois."],
  ["O que o travessão (—) indica num texto?", "a fala de um personagem", ["o fim do texto", "uma pergunta", "uma lista"], "O travessão mostra quando alguém começa a falar."],
  ["Qual sinal marca uma pausa curta dentro da frase?", "vírgula", ["ponto final", "interrogação", "exclamação"], "A vírgula marca pausa curta."],
  ["Qual frase está pontuada certa?", "Ana, Pedro e Lia foram ao parque.", ["Ana Pedro e Lia, foram ao parque.", "Ana, Pedro, e Lia, foram ao parque.", "Ana Pedro, e Lia foram ao parque."], "Vírgula separa Ana, Pedro; antes do e não se usa vírgula."],
];
const PONTUA_LESSON = lesson("Você vai usar os sinais de pontuação para o texto ficar claro.", [
  card("Sinais no fim da frase 🛑", "Ponto final (.) fecha frase que informa. Interrogação (?) fecha pergunta. Exclamação (!) mostra emoção ou pedido forte.", [ex("Eu moro em Tóquio."), ex("Você gosta de bolo?"), ex("Que susto!")]),
  card("A vírgula 🍃", "A vírgula marca uma pausa curta. Usamos para separar os itens de uma lista e para separar o chamado do resto da frase.", [ex("Comprei maçã, banana e uva."), ex("Mamãe, venha aqui!")]),
  card("Dois-pontos e travessão 💬", "Dois-pontos anunciam uma lista ou uma fala. O travessão mostra quando um personagem fala.", [ex("Comprei: pão, leite e ovos."), ex("— Bom dia! — disse a professora.")]),
  card("Resumo ⭐", ". informa · ? pergunta · ! emoção · , pausa e lista · : anuncia · — fala."),
], "Leia um texto em voz alta e pare nas vírgulas, subindo a voz nas interrogações.");

type Par = readonly [string, string];
const ANTONIMOS: readonly Par[] = [
  ["alto", "baixo"], ["cheio", "vazio"], ["quente", "frio"], ["claro", "escuro"], ["forte", "fraco"], ["rico", "pobre"], ["sempre", "nunca"],
  ["dentro", "fora"], ["subir", "descer"], ["alegre", "triste"], ["aberto", "fechado"], ["molhado", "seco"], ["gordo", "magro"], ["novo", "velho"],
  ["barato", "caro"], ["limpo", "sujo"], ["fácil", "difícil"], ["cedo", "tarde"], ["largo", "estreito"], ["perto", "longe"],
];
const SINONIMOS: readonly Par[] = [
  ["bonito", "belo"], ["rápido", "veloz"], ["feliz", "alegre"], ["grande", "enorme"], ["começar", "iniciar"], ["falar", "dizer"],
  ["casa", "moradia"], ["medo", "temor"], ["calmo", "tranquilo"], ["bravo", "zangado"], ["gentil", "educado"], ["fácil", "simples"],
];
function parGen(antonimos: boolean): (r: Rnd, tier?: number) => GenCore {
  const pares = antonimos ? ANTONIMOS : SINONIMOS;
  return (r, tier = 1) => {
    const [a, b] = pickOf(r, pares);
    const outras = pares.filter((p) => p[1] !== b && p[0] !== a).map((p) => p[1]);
    return {
      prompt: `Escolha ${antonimos ? "o <b>contrário</b> (antônimo)" : "um <b>sinônimo</b>"} de <b>${a}</b>`, answerText: b, wrong: outras,
      steps: [{ text: antonimos ? `${a} e ${b} têm sentidos opostos: são antônimos.` : `${a} e ${b} têm quase o mesmo significado: são sinônimos.` }], tier,
    };
  };
}
const SINANT_ROWS: readonly Row[] = [
  ["O que são sinônimos?", "palavras de significado parecido", ["palavras de sentido contrário", "palavras que rimam", "palavras com a mesma letra"], "Sinônimos têm sentido parecido: bonito e belo."],
  ["O que são antônimos?", "palavras de sentido contrário", ["palavras de significado parecido", "palavras que rimam", "palavras com a mesma letra"], "Antônimos têm sentido oposto: alto e baixo."],
  ["Qual par é de antônimos?", "dia e noite", ["belo e bonito", "grande e enorme", "rápido e veloz"], "Dia e noite são opostos."],
  ["Qual par é de sinônimos?", "feliz e alegre", ["alto e baixo", "quente e frio", "dia e noite"], "Feliz e alegre têm sentido parecido."],
];
const SINANT_LESSON = lesson("Você vai achar palavras de sentido parecido (sinônimos) e de sentido contrário (antônimos).", [
  card("Sinônimos: quase iguais 🤝", "Sinônimos são palavras com sentido parecido. Podemos usar uma no lugar da outra para não repetir.", [ex("bonito – belo"), ex("rápido – veloz"), ex("feliz – alegre")]),
  card("Antônimos: opostos ↔️", "Antônimos são palavras com sentido contrário.", [ex("alto – baixo"), ex("quente – frio"), ex("cheio – vazio")]),
  card("Para que serve? ✏️", "Sinônimos deixam o texto mais bonito, sem repetir palavras. Antônimos ajudam a comparar e a explicar.", [ex("A casa é grande. A casa é enorme.")]),
  card("Vamos fazer juntos 🤝", "Qual é o contrário de forte? Pense no oposto: fraco!", [ex("forte – fraco")]),
  card("Resumo ⭐", "Sinônimo = sentido parecido. Antônimo = sentido contrário."),
], "Escolha uma palavra por dia e invente um sinônimo e um antônimo para ela.");

const ADJ: readonly Row[] = [
  ["Qual palavra é um adjetivo?", "bonito", ["casa", "correr", "Ana"], "BONITO diz como algo é: adjetivo."],
  ["Na frase <i>A menina alegre canta</i>, qual é o adjetivo?", "alegre", ["menina", "canta", "A"], "ALEGRE diz como a menina é."],
  ["Na frase <i>O gato preto dorme</i>, qual é o adjetivo?", "preto", ["gato", "dorme", "O"], "PRETO é a característica do gato."],
  ["Adjetivo é a palavra que…", "diz como algo ou alguém é", ["dá nome às coisas", "mostra uma ação", "liga duas palavras"], "Adjetivo mostra qualidades e características."],
  ["Qual é o adjetivo na frase <i>O dia está frio</i>?", "frio", ["dia", "está", "O"], "FRIO diz como o dia está."],
  ["Qual palavra mostra uma qualidade?", "simpático", ["escola", "pular", "Pedro"], "SIMPÁTICO é qualidade (adjetivo)."],
  ["Qual é o adjetivo? <i>A casa grande tem jardim.</i>", "grande", ["casa", "tem", "jardim"], "GRANDE é característica da casa."],
  ["Que adjetivo completa: <i>O elefante é ___</i> (tamanho)", "enorme", ["correr", "mesa", "bola"], "Enorme diz como o elefante é."],
  ["Qual palavra NÃO é adjetivo?", "cachorro", ["feliz", "pequeno", "limpo"], "Cachorro é substantivo (nome de bicho)."],
  ["O adjetivo combina com o substantivo. Qual está certo?", "meninas alegres", ["meninas alegre", "menina alegres", "meninos alegre"], "Substantivo e adjetivo concordam: meninas alegres (feminino plural)."],
];
const ADJ_LESSON = lesson("Você vai usar adjetivos: palavras que dizem como são as coisas e as pessoas.", [
  card("Como é? 🎨", "Adjetivo é a palavra que mostra uma característica: como alguém ou algo é.", [ex("menina alegre"), ex("gato preto"), ex("casa grande")]),
  card("Adjetivo acompanha o substantivo 👫", "O adjetivo combina com o substantivo em gênero e número: menino alegre, meninas alegres.", [ex("menino alegre"), ex("meninas alegres"), ex("casa bonita"), ex("casas bonitas")]),
  card("Para que serve? ✨", "Os adjetivos deixam o texto mais rico: o gato → o gato preto, pequeno e esperto.", [ex("o gato preto, pequeno e esperto")]),
  card("Resumo ⭐", "Adjetivo = característica · concorda com o substantivo."),
], "Descreva três objetos da casa com dois adjetivos cada.");

const ARTIGO: readonly Row[] = [
  ["Qual artigo combina? <b>___ menina</b> (uma qualquer)", "uma", ["o", "os", "um"], "Artigo indefinido feminino singular: uma."],
  ["Qual artigo combina? <b>___ livro</b> (um livro qualquer)", "um", ["a", "as", "uma"], "Artigo indefinido masculino singular: um."],
  ["Qual artigo combina? <b>___ professora</b> (a que conhecemos)", "a", ["um", "os", "uns"], "Artigo definido feminino singular: a."],
  ["Qual artigo combina? <b>___ cachorros</b> (os que conhecemos)", "os", ["a", "uma", "umas"], "Artigo definido masculino plural: os."],
  ["Qual artigo combina? <b>___ flores</b> (algumas, sem dizer quais)", "umas", ["as", "os", "uns"], "Artigo indefinido feminino plural: umas."],
  ["Qual artigo combina? <b>___ amigos</b> (alguns, sem dizer quais)", "uns", ["os", "as", "umas"], "Artigo indefinido masculino plural: uns."],
  ["Artigos definidos são…", "o, a, os, as", ["um, uma, uns, umas", "eu, tu, ele, ela", "de, em, por"], "Definidos: o, a, os, as."],
  ["Artigos indefinidos são…", "um, uma, uns, umas", ["o, a, os, as", "eu, tu, ele, ela", "de, em, por"], "Indefinidos: um, uma, uns, umas."],
  ["Qual frase usa artigo definido?", "O gato dormiu.", ["Um gato dormiu.", "Gatos dormiram.", "Alguns gatos dormiram."], "O gato: artigo definido (o gato que já conhecemos)."],
  ["Qual frase usa artigo indefinido?", "Vi uma casa.", ["Vi a casa.", "Vi as casas.", "Vi casas."], "Uma casa: artigo indefinido (uma casa qualquer)."],
];
const ARTIGO_LESSON = lesson("Você vai usar os artigos o, a, os, as, um, uma, uns, umas.", [
  card("Artigos: acompanham o substantivo 🏷️", "Artigo é a palavrinha que vem antes do substantivo e combina com ele em gênero e número.", [ex("o gato"), ex("a gata"), ex("os gatos"), ex("as gatas")]),
  card("Definidos: já conhecemos ⭕", "O, a, os, as falam de algo que já é conhecido ou específico.", [ex("O gato dormiu.", "o gato de que falávamos")], tbl(["", "masc.", "fem."], [["singular", "o", "a"], ["plural", "os", "as"]])),
  card("Indefinidos: qualquer um ❔", "Um, uma, uns, umas falam de algo qualquer, que ainda não conhecemos.", [ex("Vi uma casa.", "uma casa qualquer")], tbl(["", "masc.", "fem."], [["singular", "um", "uma"], ["plural", "uns", "umas"]])),
  card("Resumo ⭐", "Definidos: o, a, os, as. Indefinidos: um, uma, uns, umas."),
], "Fale de objetos da casa usando os dois tipos: Vi um copo. O copo é azul.");

const AUMDIM: readonly (readonly [palavra: string, aumentativo: string, diminutivo: string])[] = [
  ["casa", "casarão", "casinha"], ["bola", "bolão", "bolinha"], ["gato", "gatão", "gatinho"], ["livro", "livrão", "livrinho"],
  ["cachorro", "cachorrão", "cachorrinho"], ["pé", "pezão", "pezinho"], ["carro", "carrão", "carrinho"], ["boca", "bocão", "boquinha"],
  ["rapaz", "rapagão", "rapazinho"], ["copo", "copão", "copinho"], ["mesa", "mesona", "mesinha"], ["festa", "festão", "festinha"],
];
function aumdimGen(r: Rnd, tier = 1): GenCore {
  const [p, a, d] = pickOf(r, AUMDIM);
  if (r() < 0.5) {
    const outras = AUMDIM.filter((x) => x[0] !== p).map((x) => x[1]);
    return { prompt: `Qual é o <b>aumentativo</b> de <b>${p}</b>?`, answerText: a, wrong: [...outras, d], steps: [{ text: `${p} → ${a} (maior). Aumentativos costumam terminar em -ão, -zão, -ona.` }], tier };
  }
  const outras = AUMDIM.filter((x) => x[0] !== p).map((x) => x[2]);
  return { prompt: `Qual é o <b>diminutivo</b> de <b>${p}</b>?`, answerText: d, wrong: [...outras, a], steps: [{ text: `${p} → ${d} (menor). Diminutivos costumam terminar em -inho, -inha, -zinho.` }], tier };
}
const AUMDIM_LESSON = lesson("Você vai mudar o tamanho das palavras: aumentativo e diminutivo.", [
  card("Maior e menor 🔍", "Podemos mudar o tamanho de algo mudando o final da palavra. Maior é o aumentativo. Menor é o diminutivo.", [ex("casa – casarão – casinha")]),
  card("Aumentativo: -ão, -ona 🐘", "Para dizer que algo é grande: -ão, -zão, -ona.", [ex("casa – casarão"), ex("bola – bolão"), ex("mesa – mesona")]),
  card("Diminutivo: -inho, -inha 🐭", "Para dizer que algo é pequeno ou fofo: -inho, -inha, -zinho.", [ex("casa – casinha"), ex("gato – gatinho"), ex("livro – livrinho")]),
  card("Cuidado com a ortografia ✏️", "Algumas palavras mudam de letra: boca → boquinha (o C vira QU para manter o som).", [ex("boca – boquinha")]),
  card("Resumo ⭐", "Aumentativo: -ão, -ona · Diminutivo: -inho, -inha."),
], "Escolha cinco coisas da casa e diga como ficam no aumentativo e no diminutivo.");

const TIPOS: readonly Row[] = [
  ["Que tipo de frase é: <b>Você gosta de sorvete?</b>", "interrogativa", ["exclamativa", "declarativa", "imperativa"], "Faz uma pergunta: interrogativa."],
  ["Que tipo de frase é: <b>Que dia lindo!</b>", "exclamativa", ["interrogativa", "declarativa", "imperativa"], "Mostra emoção: exclamativa."],
  ["Que tipo de frase é: <b>Eu moro em Tóquio.</b>", "declarativa", ["interrogativa", "exclamativa", "imperativa"], "Conta algo: declarativa."],
  ["Que tipo de frase é: <b>Feche a porta.</b>", "imperativa", ["interrogativa", "exclamativa", "declarativa"], "Dá uma ordem ou pede algo: imperativa."],
  ["Que tipo de frase é: <b>Onde fica a escola?</b>", "interrogativa", ["exclamativa", "declarativa", "imperativa"], "É uma pergunta: interrogativa."],
  ["Que tipo de frase é: <b>Estude para a prova.</b>", "imperativa", ["interrogativa", "exclamativa", "declarativa"], "Pede para fazer algo: imperativa."],
  ["Que tipo de frase é: <b>Hoje está ensolarado.</b>", "declarativa", ["interrogativa", "exclamativa", "imperativa"], "Informa: declarativa."],
  ["Que tipo de frase é: <b>Nossa, que susto!</b>", "exclamativa", ["interrogativa", "declarativa", "imperativa"], "Surpresa: exclamativa."],
  ["Que sinal combina com a frase interrogativa?", "?", [".", "!", ","], "Interrogativa termina com ponto de interrogação."],
  ["Que frase é imperativa?", "Sente-se aqui.", ["Eu me sento aqui.", "Você se senta aqui?", "Que cadeira confortável!"], "Imperativa dá ordem ou conselho."],
];
const TIPOS_LESSON = lesson("Você vai reconhecer os quatro tipos de frase: declarativa, interrogativa, exclamativa e imperativa.", [
  card("Declarativa: conta algo 📣", "Informa um fato. Termina com ponto final.", [ex("Eu moro em Tóquio.")]),
  card("Interrogativa: pergunta ❓", "Faz uma pergunta. Termina com ?", [ex("Você gosta de sorvete?")]),
  card("Exclamativa: emoção ❗", "Mostra alegria, susto, surpresa. Termina com !", [ex("Que dia lindo!")]),
  card("Imperativa: ordem ou pedido 🫵", "Dá uma ordem, um conselho ou um pedido. Termina com . ou !", [ex("Feche a porta."), ex("Estude para a prova!")]),
  card("Resumo ⭐", "Declarativa . · Interrogativa ? · Exclamativa ! · Imperativa (ordem)."),
], "Invente uma frase de cada tipo sobre o seu dia e diga com a entonação certa.");

const G3_TEXTOS: readonly Texto[] = [
  { titulo: "A festa de aniversário", texto: "Hoje é o aniversário da Clara. Ela faz oito anos. A mãe fez um bolo de chocolate e o pai encheu os balões. Os amigos chegaram às três horas e trouxeram presentes. Todos cantaram parabéns e comeram bolo. Clara ficou muito feliz.", perguntas: [
    ["Quantos anos a Clara faz?", "oito", ["sete", "nove", "dez"], "O texto diz: Ela faz oito anos."],
    ["Que bolo a mãe fez?", "de chocolate", ["de cenoura", "de morango", "de milho"], "O texto diz: um bolo de chocolate."],
    ["O que o pai fez?", "encheu os balões", ["fez o bolo", "comprou os presentes", "cantou parabéns"], "O texto diz: o pai encheu os balões."],
    ["A que horas os amigos chegaram?", "às três horas", ["às duas horas", "às quatro horas", "ao meio-dia"], "O texto diz: chegaram às três horas."],
    ["Como Clara ficou no final?", "muito feliz", ["muito triste", "com sono", "com medo"], "O texto diz: Clara ficou muito feliz."],
  ] },
  { titulo: "O jardim da vovó", texto: "A vovó tem um jardim cheio de flores coloridas. No jardim há rosas vermelhas, margaridas brancas e girassóis amarelos. Todas as manhãs, a vovó rega as plantas com um regador azul. Quando as flores desabrocham, as borboletas e as abelhas chegam para visitar o jardim.", perguntas: [
    ["Como é o jardim da vovó?", "cheio de flores coloridas", ["cheio de árvores", "vazio e seco", "só de grama"], "O texto diz: cheio de flores coloridas."],
    ["De que cor são as margaridas?", "brancas", ["vermelhas", "amarelas", "azuis"], "O texto diz: margaridas brancas."],
    ["O que a vovó usa para regar?", "um regador azul", ["uma mangueira verde", "um balde", "uma xícara"], "O texto diz: um regador azul."],
    ["Quem visita o jardim quando as flores desabrocham?", "as borboletas e as abelhas", ["os gatos e os cães", "os pássaros e os peixes", "as formigas e os sapos"], "O texto diz: as borboletas e as abelhas chegam."],
  ] },
];
const G3_LER_LESSON = lesson("Você vai ler textos curtos e achar informações e detalhes.", [
  card("Leia por partes 📖", "Divida o texto em partes pequenas. Em cada uma, pergunte: quem? onde? quando? o quê?", [ex("Hoje é o aniversário da Clara.")]),
  card("Detalhes importantes 🔎", "Números, cores, horas e nomes ajudam a responder. Sublinhe-os mentalmente enquanto lê.", [ex("às três horas"), ex("um bolo de chocolate")]),
  card("Releia quando precisar 🔁", "Se não souber a resposta, volte ao texto e procure a frase certa. Nunca chute!", [ex("A resposta está no texto.")]),
  card("Resumo ⭐", "Leia por partes · ache os detalhes · releia para conferir."),
], "Depois de ler, escreva uma pergunta sobre o texto e peça a alguém para responder.");

export const PORT_G3: Record<number, TopicDef[]> = {
  1: [
    topic("pt3_orto", "Ortografia: complete a palavra", rows(ORTO), ORTO_LESSON),
    topic("pt3_pontua", "Pontuação", rows(PONTUA), PONTUA_LESSON),
    topic("pt3_sinant", "Sinônimos e antônimos", mixGen(parGen(false), parGen(true), rows(SINANT_ROWS)), SINANT_LESSON),
  ],
  2: [
    topic("pt3_adj", "Adjetivos", rows(ADJ), ADJ_LESSON),
    topic("pt3_artigo", "Artigos", rows(ARTIGO), ARTIGO_LESSON),
    topic("pt3_augdim", "Aumentativo e diminutivo", aumdimGen, AUMDIM_LESSON),
  ],
  3: [
    topic("pt3_tipos", "Tipos de frase", rows(TIPOS), TIPOS_LESSON),
    topic("pt3_ler", "Leitura e interpretação", leitura(G3_TEXTOS), G3_LER_LESSON),
  ],
};

/* ======================= 4º ano ======================= */

const PLURAIS: readonly Par[] = [
  ["pão", "pães"], ["mão", "mãos"], ["cidadão", "cidadãos"], ["animal", "animais"], ["funil", "funis"], ["papel", "papéis"], ["lápis", "lápis"],
  ["ônibus", "ônibus"], ["flor", "flores"], ["mar", "mares"], ["mel", "méis"], ["farol", "faróis"], ["cão", "cães"], ["alemão", "alemães"],
  ["irmão", "irmãos"], ["jornal", "jornais"], ["hotel", "hotéis"], ["azul", "azuis"], ["mês", "meses"], ["país", "países"],
];
function pluralGen(r: Rnd, tier = 1): GenCore {
  const i = Math.floor(r() * PLURAIS.length);
  const [s, p] = PLURAIS[i];
  const naive = [`${s}s`, `${s}es`, s.replace(/ão$/, "ões"), s.replace(/l$/, "is")];
  const outros = [PLURAIS[(i + 5) % PLURAIS.length][1], PLURAIS[(i + 11) % PLURAIS.length][1]];
  const wrong = [...new Set([...naive, ...outros])].filter((x) => x !== p);
  const regra = /ão$/.test(s) ? "Palavras em -ão têm três plurais: -ões (leão → leões), -ães (cão → cães) e -ãos (mão → mãos). É preciso decorar."
    : /l$/.test(s) ? "Palavras em -al, -el, -ol, -ul trocam o L por IS: animal → animais."
    : /[rz]$/.test(s) ? "Palavras em R ou Z ganham ES."
    : s === p ? "Palavras terminadas em S, como lápis e ônibus, não mudam no plural: o artigo mostra se é um ou vários."
    : "Plural irregular ou de regra especial: decore " + `${s} → ${p}.`;
  return { prompt: `Qual é o plural de <b>${s}</b>?`, answerText: p, wrong, steps: [{ text: `${s} → ${p}.` }, { text: regra }], tier };
}
const PLURAL_LESSON = lesson("Você vai formar o plural das palavras: ão, l, r, z, s e as que não mudam.", [
  card("Regra geral: +S ➕", "Para a maioria das palavras, juntamos S: bola → bolas, livro → livros.", [ex("bola – bolas"), ex("livro – livros")]),
  card("Terminadas em R e Z: +ES 🌸", "Flor → flores. Mar → mares. Luz → luzes. Rapaz → rapazes.", [ex("flor – flores"), ex("mar – mares"), ex("luz – luzes")]),
  card("Terminadas em L: troca por IS 📰", "Animal → animais. Jornal → jornais. Papel → papéis. Hotel → hotéis. Farol → faróis.", [ex("animal – animais"), ex("jornal – jornais"), ex("papel – papéis"), ex("farol – faróis")]),
  card("Terminadas em ÃO: três jeitos 🥖", "Pão → pães. Mão → mãos. Leão → leões. É preciso decorar quais usam -ães, -ãos ou -ões.", [ex("pão – pães"), ex("mão – mãos"), ex("leão – leões")]),
  card("Palavras que não mudam 🔁", "Lápis e ônibus ficam iguais no plural: o lápis, os lápis. O artigo é que mostra se é um ou vários.", [ex("o lápis – os lápis"), ex("o ônibus – os ônibus")]),
  card("Resumo ⭐", "+S · R/Z: +ES · L: IS · ÃO: ÕES, ÃES ou ÃOS · lápis e ônibus não mudam."),
], "Escolha dez palavras da casa e escreva o plural de cada uma no caderno.");

const VERBO: readonly Row[] = [
  ["Ontem eu ___ no parque. (brincar)", "brinquei", ["brinco", "brincarei", "brincando"], "Ontem indica passado: brinquei."],
  ["Hoje eu ___ lição. (fazer)", "faço", ["fiz", "farei", "fazendo"], "Hoje indica presente: faço."],
  ["Amanhã nós ___ ao museu. (ir)", "iremos", ["fomos", "vamos ir ontem", "fomos ontem"], "Amanhã indica futuro: iremos (ou vamos)."],
  ["Qual frase está no passado?", "Ela cantou ontem.", ["Ela canta agora.", "Ela cantará amanhã.", "Ela está cantando agora."], "Cantou, ontem: passado."],
  ["Qual frase está no futuro?", "Ela cantará amanhã.", ["Ela cantou ontem.", "Ela canta agora.", "Ela cantava ontem."], "Cantará, amanhã: futuro."],
  ["Qual frase está no presente?", "Eles estudam agora.", ["Eles estudaram ontem.", "Eles estudarão amanhã.", "Eles estudavam ontem."], "Estudam, agora: presente."],
  ["Verbo é a palavra que mostra…", "ação, estado ou fenômeno", ["nome de coisas", "características", "quantidade"], "Verbo mostra o que acontece, o que alguém faz ou como está."],
  ["Qual palavra é verbo?", "correr", ["bonito", "casa", "azul"], "Correr é ação: verbo."],
  ["Qual palavra é verbo?", "estudar", ["escola", "alegre", "mesa"], "Estudar é ação: verbo."],
  ["Eu ___ chocolate. (gostar, presente)", "gosto", ["gostei", "gostarei", "gostava"], "Presente, com eu: gosto."],
  ["Nós ___ futebol ontem. (jogar)", "jogamos", ["jogaremos", "jogamos amanhã", "jogam"], "Ontem + nós: jogamos."],
  ["Na semana que vem eu ___ à praia. (ir)", "irei", ["fui", "vou ontem", "ia"], "Na semana que vem: futuro, irei."],
];
const VERBO_LESSON = lesson("Você vai reconhecer verbos e os tempos presente, passado e futuro.", [
  card("Verbo: a palavra da ação 🏃", "Verbo mostra o que alguém faz (correr, pular), o que acontece (chover) ou como está (ser, estar).", [ex("correr"), ex("estudar"), ex("chover")]),
  card("Três tempos ⏳", "Passado: já aconteceu. Presente: acontece agora. Futuro: vai acontecer.", [ex("Eu brinquei ontem.", "passado"), ex("Eu brinco agora.", "presente"), ex("Eu brincarei amanhã.", "futuro")], tbl(["Tempo", "Pista", "Exemplo"], [["passado", "ontem", "cantei"], ["presente", "hoje, agora", "canto"], ["futuro", "amanhã", "cantarei"]])),
  card("Palavras-pista 🔍", "Ontem, semana passada: passado. Hoje, agora: presente. Amanhã, semana que vem: futuro.", [ex("Ontem eu estudei."), ex("Hoje eu estudo."), ex("Amanhã eu estudarei.")]),
  card("Resumo ⭐", "Verbo = ação, estado ou fenômeno · passado, presente, futuro."),
], "Conte o seu dia em três tempos: o que fiz ontem, o que faço hoje, o que farei amanhã.");

const PRONOME: readonly Row[] = [
  ["Qual pronome substitui <b>Ana e eu</b>?", "nós", ["eles", "vocês", "eu"], "Ana e eu = nós."],
  ["Qual pronome substitui <b>Maria</b>?", "ela", ["ele", "eles", "elas"], "Maria é uma pessoa do sexo feminino: ela."],
  ["Qual pronome substitui <b>os meninos</b>?", "eles", ["ele", "ela", "elas"], "Os meninos = eles."],
  ["Qual pronome substitui <b>as meninas</b>?", "elas", ["eles", "ela", "nós"], "As meninas = elas."],
  ["Qual pronome substitui <b>você e seu amigo</b>?", "vocês", ["nós", "eles", "tu"], "Você e seu amigo = vocês."],
  ["Qual pronome substitui <b>o gato</b>?", "ele", ["ela", "eles", "nós"], "O gato = ele."],
  ["Qual pronome usamos para falar de nós mesmos?", "eu", ["tu", "ele", "vocês"], "Quem fala diz eu."],
  ["Qual pronome usamos para falar com quem escuta?", "você", ["eu", "ele", "nós"], "Falamos com alguém usando você (ou tu)."],
  ["Quais são os pronomes pessoais do plural?", "nós, vocês, eles, elas", ["eu, tu, ele, ela", "meu, seu, nosso", "o, a, os, as"], "Plural: nós, vocês, eles, elas."],
  ["<b>___ moramos em Tóquio.</b> Qual pronome completa?", "Nós", ["Eu", "Ele", "Eles"], "Moramos combina com nós."],
  ["<b>___ gostam de música.</b> (Pedro e Lia) Qual pronome completa?", "Eles", ["Ele", "Nós", "Eu"], "Pedro e Lia = eles."],
];
const PRONOME_LESSON = lesson("Você vai usar pronomes pessoais para trocar os nomes das pessoas.", [
  card("Pronomes: no lugar do nome 🔄", "Pronome é a palavra que substitui um nome, para não repetir. Ana é simpática. Ela gosta de ler. (ela = Ana)", [ex("Ana é simpática. Ela gosta de ler.")]),
  card("Os pronomes pessoais 👥", "Eu, tu/você, ele/ela (um só). Nós, vocês, eles/elas (vários).", [ex("eu"), ex("você"), ex("ele"), ex("ela"), ex("nós"), ex("vocês"), ex("eles"), ex("elas")], tbl(["", "singular", "plural"], [["quem fala", "eu", "nós"], ["com quem se fala", "tu / você", "vocês"], ["de quem se fala", "ele / ela", "eles / elas"]])),
  card("Resumo ⭐", "Eu · tu/você · ele/ela · nós · vocês · eles/elas."),
], "Conte uma história curta trocando os nomes dos personagens por pronomes.");

const CONC: readonly Row[] = [
  ["Qual frase está certa?", "As meninas brincam.", ["As meninas brinca.", "As menina brincam.", "A meninas brincam."], "As meninas (plural) → brincam (plural)."],
  ["Qual frase está certa?", "O cachorro correu.", ["Os cachorro correu.", "O cachorro correram.", "O cachorros correu."], "O cachorro (singular) → correu (singular)."],
  ["Qual frase está certa?", "Os livros novos chegaram.", ["Os livros novo chegaram.", "Os livro novos chegaram.", "Os livros novos chegou."], "Tudo no plural: os livros novos chegaram."],
  ["Qual frase está certa?", "A casa branca é bonita.", ["A casa branco é bonita.", "A casas branca é bonita.", "A casa branca são bonita."], "Casa é feminino singular: branca, bonita."],
  ["Qual frase está certa?", "Nós estudamos muito.", ["Nós estuda muito.", "Nós estudam muito.", "Nós estudo muito."], "Com nós, o verbo termina em -mos: estudamos."],
  ["Qual frase está certa?", "Eles comem arroz.", ["Eles come arroz.", "Eles comemos arroz.", "Eles como arroz."], "Com eles: comem."],
  ["Qual frase está certa?", "Eu gosto de música.", ["Eu gostam de música.", "Eu gosta de música.", "Eu gostamos de música."], "Com eu: gosto."],
  ["Qual frase está certa?", "As flores amarelas são lindas.", ["As flores amarelo são lindas.", "As flor amarelas são lindas.", "As flores amarelas é lindas."], "Plural e feminino em todas as palavras."],
  ["Qual frase está certa?", "Você chegou cedo.", ["Você chegaram cedo.", "Você chegamos cedo.", "Você cheguei cedo."], "Com você: chegou."],
  ["Qual frase está certa?", "Pedro e Lia saíram.", ["Pedro e Lia saiu.", "Pedro e Lia saí.", "Pedro e Lia saímos."], "Dois sujeitos = plural: saíram."],
];
const CONC_LESSON = lesson("Você vai combinar as palavras da frase: substantivo, adjetivo, artigo e verbo.", [
  card("As palavras combinam 🤝", "Na frase, o artigo e o adjetivo concordam com o substantivo em gênero e número. É a concordância nominal.", [ex("as flores amarelas"), ex("o livro novo")]),
  card("O verbo combina com quem faz 🏃", "O verbo concorda com o sujeito. Eu gosto. Nós gostamos. Eles gostam. É a concordância verbal.", [ex("Eu gosto."), ex("Nós gostamos."), ex("Eles gostam.")]),
  card("Dois sujeitos, plural 👭", "Quando há dois ou mais sujeitos, o verbo vai para o plural: Pedro e Lia saíram.", [ex("Pedro e Lia saíram.")]),
  card("Resumo ⭐", "Tudo combina: gênero e número no nome, pessoa e número no verbo."),
], "Leia uma frase em voz alta; se soar estranha, procure a palavra que não combina.");

const TONICA_PALAVRAS: readonly (readonly [string, string])[] = [
  ["café", "oxítona"], ["sofá", "oxítona"], ["jacaré", "oxítona"], ["urubu", "oxítona"], ["bola", "paroxítona"], ["mesa", "paroxítona"],
  ["lápis", "paroxítona"], ["fácil", "paroxítona"], ["árvore", "proparoxítona"], ["médico", "proparoxítona"], ["número", "proparoxítona"],
  ["último", "proparoxítona"], ["música", "proparoxítona"], ["sapato", "paroxítona"], ["coração", "oxítona"], ["telefone", "paroxítona"],
];
function tonicaGen(r: Rnd, tier = 1): GenCore {
  const [p, t] = pickOf(r, TONICA_PALAVRAS);
  return {
    prompt: `A palavra <b>${p}</b> é…`, visual: grande(p.toUpperCase(), 2.4), answerText: t, wrong: ["oxítona", "paroxítona", "proparoxítona"].filter((x) => x !== t),
    steps: [{ text: "Oxítona: a sílaba forte é a última. Paroxítona: a penúltima. Proparoxítona: a antepenúltima." }, { text: `Em ${p}, fale batendo o pé na sílaba mais forte: ${t}.` }], tier,
  };
}
const TONICA_LESSON = lesson("Você vai descobrir qual sílaba da palavra é a mais forte: a sílaba tônica.", [
  card("A sílaba mais forte 💪", "Em toda palavra existe uma sílaba falada com mais força: a sílaba tônica. Em CA-FÉ, é a última. Em BO-la, é a primeira.", [ex("café"), ex("bola"), ex("árvore")]),
  card("Oxítona: a última 🔚", "Quando a força está na última sílaba, a palavra é oxítona.", [ex("ca-FÉ"), ex("so-FÁ"), ex("co-ra-ÇÃO")]),
  card("Paroxítona: a penúltima ⏮️", "Quando a força está na penúltima sílaba, é paroxítona. É a mais comum.", [ex("BO-la"), ex("ME-sa"), ex("sa-PA-to")]),
  card("Proparoxítona: a antepenúltima ⏪", "Quando a força está na antepenúltima, é proparoxítona. Todas levam acento!", [ex("ÁR-vo-re"), ex("MÉ-di-co"), ex("NÚ-me-ro"), ex("MÚ-si-ca")]),
  card("Resumo ⭐", "Oxítona: última · Paroxítona: penúltima · Proparoxítona: antepenúltima (sempre com acento)."),
], "Fale palavras batendo o pé na sílaba mais forte e descubra o tipo de cada uma.");

const GENEROS: readonly Row[] = [
  ["Que texto é este? <i>Querida vovó, estou com saudade. Beijos, Ana.</i>", "carta", ["receita", "notícia", "poema"], "Começa com 'Querida…' e termina com despedida: carta."],
  ["Que texto é este? <i>Misture 2 ovos, 1 xícara de açúcar e leve ao forno por 30 minutos.</i>", "receita", ["carta", "bilhete", "convite"], "Dá instruções para fazer algo: receita."],
  ["Que texto é este? <i>Mãe, saí para a casa do João. Volto às 5. Pedro.</i>", "bilhete", ["notícia", "poema", "receita"], "Mensagem curta e rápida: bilhete."],
  ["Que texto é este? <i>Você está convidado para a minha festa no sábado, às 15h.</i>", "convite", ["carta", "notícia", "receita"], "Chama alguém para um evento: convite."],
  ["Que texto é este? <i>A escola ganhou o campeonato de futebol ontem, no ginásio da cidade.</i>", "notícia", ["poema", "receita", "bilhete"], "Conta um fato que aconteceu: notícia."],
  ["Que texto é este? <i>As flores dançam ao vento, o sol sorri no céu.</i>", "poema", ["receita", "bilhete", "notícia"], "Linguagem poética, em versos: poema."],
  ["Em qual texto aparecem os ingredientes e o modo de fazer?", "receita", ["carta", "notícia", "convite"], "Receita tem ingredientes e modo de preparo."],
  ["Qual texto conta um fato recente para o público?", "notícia", ["bilhete", "receita", "poema"], "Notícia informa fatos."],
  ["Qual texto é feito para chamar alguém para uma festa?", "convite", ["bilhete", "notícia", "carta"], "Convite chama para um evento."],
];
const GENEROS_LESSON = lesson("Você vai conhecer tipos de texto: carta, bilhete, convite, receita, notícia e poema.", [
  card("Cada texto tem uma função ✉️", "Escrevemos de jeitos diferentes conforme o que queremos fazer: contar, pedir, ensinar, convidar, emocionar.", [ex("carta"), ex("bilhete"), ex("convite"), ex("receita"), ex("notícia"), ex("poema")]),
  card("Carta e bilhete 💌", "A carta é para conversar com alguém distante: começa com 'Querido(a)…' e termina com despedida. O bilhete é curto e rápido.", [ex("Querida vovó, estou com saudade. Beijos, Ana."), ex("Mãe, saí para a casa do João. Volto às 5.")]),
  card("Convite e receita 🎂", "O convite chama alguém para um evento e diz quando e onde. A receita ensina a fazer algo: tem ingredientes e modo de fazer.", [ex("Você está convidado para a minha festa no sábado."), ex("Misture os ovos e o açúcar e leve ao forno.")]),
  card("Notícia e poema 📰", "A notícia conta um fato real. O poema usa palavras de um jeito bonito, em versos.", [ex("A escola ganhou o campeonato ontem."), ex("As flores dançam ao vento.")]),
  card("Resumo ⭐", "Carta e bilhete conversam · convite chama · receita ensina · notícia informa · poema emociona."),
], "Escreva um bilhete para alguém da família e um convite para uma brincadeira.");

const G4_TEXTOS: readonly Texto[] = [
  { titulo: "A feira de ciências", texto: "Na semana passada, a escola de Júlia fez uma feira de ciências. Júlia e seu grupo construíram um vulcão de papel e mostraram como acontece uma erupção, com vinagre e bicarbonato de sódio. Muitos visitantes ficaram impressionados. A professora disse que o trabalho foi o mais criativo da feira. No fim, o grupo ganhou uma medalha e todos comemoraram com um lanche.", perguntas: [
    ["O que o grupo de Júlia construiu?", "um vulcão de papel", ["um foguete", "um robô", "uma ponte"], "O texto diz: construíram um vulcão de papel."],
    ["O que eles usaram para mostrar a erupção?", "vinagre e bicarbonato de sódio", ["água e sal", "leite e açúcar", "sabão e tinta"], "O texto diz: com vinagre e bicarbonato de sódio."],
    ["O que a professora disse sobre o trabalho?", "que foi o mais criativo da feira", ["que estava incompleto", "que foi o mais barato", "que era do ano passado"], "O texto diz: o mais criativo da feira."],
    ["O que o grupo ganhou?", "uma medalha", ["um livro", "um troféu grande", "um passeio"], "O texto diz: ganhou uma medalha."],
    ["Quando aconteceu a feira de ciências?", "na semana passada", ["amanhã", "no mês que vem", "hoje"], "O texto diz: Na semana passada. O verbo está no passado."],
  ] },
  { titulo: "O gato e o rato", texto: "Um gato cinza vivia numa casa cheia de queijo. Um rato pequeno morava num buraco no canto da cozinha. Todas as noites, o rato saía para pegar um pedacinho de queijo, e o gato tentava pegá-lo. Mas o rato era esperto e sempre fugia pelo buraco. Uma noite, o gato cansou, deitou-se e disse: — Que rato esperto! Vou desistir. O rato ouviu e sorriu.", perguntas: [
    ["Onde o rato morava?", "num buraco na cozinha", ["na sala", "no quintal", "numa árvore"], "O texto diz: um buraco no canto da cozinha."],
    ["Por que o rato saía à noite?", "para pegar queijo", ["para brincar com o gato", "para dormir", "para passear"], "O texto diz: saía para pegar um pedacinho de queijo."],
    ["Como era o rato?", "esperto", ["preguiçoso", "triste", "grande"], "O texto diz: o rato era esperto."],
    ["O que o gato disse no fim?", "Que rato esperto! Vou desistir.", ["Vou pegar o queijo.", "Boa noite, rato.", "Quero mais queijo."], "O travessão mostra a fala do gato."],
  ] },
];
const G4_LER_LESSON = lesson("Você vai ler textos mais longos e entender o que aconteceu e por quê.", [
  card("A ordem dos fatos 🔢", "Em um texto que conta algo, os fatos acontecem em ordem: começo, meio e fim. Procure essa ordem.", [ex("No começo… Depois… No fim…")]),
  card("Quem fala? 💬", "O travessão (—) mostra que um personagem está falando. Leia a fala e descubra quem disse.", [ex("— Que rato esperto! Vou desistir.")]),
  card("Por quê? 🤔", "Para responder por quê, procure palavras como porque, para, então, mas.", [ex("O rato saía para pegar queijo.")]),
  card("Resumo ⭐", "Ache a ordem dos fatos · observe as falas · procure o motivo."),
], "Conte a história para alguém, na ordem certa: começo, meio e fim.");

export const PORT_G4: Record<number, TopicDef[]> = {
  1: [
    topic("pt4_plural", "Plural das palavras", pluralGen, PLURAL_LESSON),
    topic("pt4_verbo", "Verbos: passado, presente e futuro", rows(VERBO), VERBO_LESSON),
    topic("pt4_pronome", "Pronomes pessoais", rows(PRONOME), PRONOME_LESSON),
  ],
  2: [
    topic("pt4_conc", "Concordância: as palavras combinam", rows(CONC), CONC_LESSON),
    topic("pt4_tonica", "Sílaba tônica", tonicaGen, TONICA_LESSON),
  ],
  3: [
    topic("pt4_generos", "Tipos de texto", rows(GENEROS), GENEROS_LESSON),
    topic("pt4_ler", "Leitura e interpretação", leitura(G4_TEXTOS), G4_LER_LESSON),
  ],
};

