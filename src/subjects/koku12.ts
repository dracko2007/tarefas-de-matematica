// koku12.ts — Kokugo: 1º ano (hiragana, palavras, partículas, 80 kanji) e 2º ano (katakana, contadores, 160 kanji, frases)
import { type TopicDef, mixGen } from "../core";
import { card, lesson, tbl, topic } from "./ingles";
import {
  HIRAGANA, KATAKANA, JP_AISATSU, JP_ANTONYMS, JP_DAKUTEN, JP_HIRA_WORDS_1, JP_HIRA_WORDS_2, JP_KATA_WORDS, JP_YOON,
  jpAisatsuGen, jpAntonymsGen, jpCountersGen, jpHiraWordsGen, jpKataWordsGen, jpParticlesGen, jpReadGen,
} from "./kokuBase";
import { KANJI_G1, KANJI_G2 } from "./kanji_g12";
import { exJa, kanaLesson, kanjiTopics, wordsLesson } from "./kokuKit";
import { type Row, rows } from "./portKit";

const K1 = kanjiTopics(1, KANJI_G1);
const K2 = kanjiTopics(2, KANJI_G2);

/* ======================= 1º ano ======================= */

const HIRA_INTRO = "O hiragana é o alfabeto básico do japonês: cada sinal representa uma sílaba. São 46 sinais, que a gente aprende em grupos.";
const HIRA_TIP = "Escreva cada letra três vezes e fale o som em voz alta. Cole cartões com as letras nas coisas da casa.";

const SOKUON: readonly Row[] = [
  ["Qual letra pequena marca uma pausa curta, como em きって (kitte)?", "っ", ["つ", "ゃ", "ゅ"], "O っ pequeno dobra a consoante seguinte: き・っ・て = kitte (selo)."],
  ["Quantas batidas tem <b>きって</b>?", "3", ["2", "4", "5"], "き・っ・て: o っ conta como uma batida inteira."],
  ["Quantas batidas tem <b>がっこう</b>?", "4", ["3", "5", "2"], "が・っ・こ・う: 4 batidas."],
  ["Quantas batidas tem <b>とうきょう</b>?", "4", ["5", "3", "6"], "と・う・きょ・う: きょ conta como uma só batida (letra pequena ょ)."],
  ["Qual palavra significa 'mamãe'?", "おかあさん", ["おかさん", "おかーさん", "おがあさん"], "A vogal longa de おかあさん tem dois あ. Se encurtar muda a palavra."],
  ["Qual palavra significa 'vovó'?", "おばあさん", ["おばさん", "おばーさん", "おぼあさん"], "おばあさん (vovó) tem vogal longa; おばさん (tia) tem vogal curta."],
  ["Qual palavra significa 'tia'?", "おばさん", ["おばあさん", "おぱさん", "おばーさん"], "おばさん (tia): vogal curta."],
  ["Qual palavra significa 'vovô'?", "おじいさん", ["おじさん", "おじーさん", "おぢいさん"], "おじいさん (vovô) tem vogal longa; おじさん (tio) tem vogal curta."],
  ["Qual palavra significa 'tio'?", "おじさん", ["おじいさん", "おぢさん", "おじーさん"], "おじさん (tio): vogal curta."],
  ["Como se escreve a vogal longa de <b>ありがとう</b> (arigatou)?", "う", ["お", "ー", "あ"], "O som longo 'ou' se escreve com う: ありがとう."],
  ["Como se escreve a vogal longa de <b>せんせい</b> (sensei)?", "い", ["え", "ー", "う"], "O som longo 'ei' se escreve com い: せんせい."],
];
const SOKUON_LESSON = lesson("Você vai ler sons especiais: o っ pequeno e as vogais longas.", [
  card("O っ pequeno: pausa curta ⏸️", "Quando aparece um っ pequeno, fazemos uma pausa rápida e dobramos a consoante seguinte. きって lê-se kitte (selo).", [exJa("きって", "kitte: selo"), exJa("がっこう", "gakkou: escola"), exJa("ざっし", "zasshi: revista")]),
  card("Vogais longas 🎵", "Quando uma vogal é longa, seguramos o som por duas batidas. おかあさん (mamãe) tem あ longo; おかさん não é palavra.", [exJa("おかあさん", "mamãe"), exJa("おばあさん", "vovó"), exJa("おばさん", "tia"), exJa("おじいさん", "vovô"), exJa("おじさん", "tio")]),
  card("Como escrever a vogal longa ✍️", "A se escreve com あ, I com い, U com う, E com い (せんせい), O com う (ありがとう).", [exJa("ありがとう"), exJa("せんせい"), exJa("おかあさん")]),
  card("Batidas (モーラ) 👏", "O japonês conta o ritmo em batidas. Cada kana é uma batida (se for pequeno junto ao anterior, como きょ, vale uma). っ e a vogal longa valem uma batida inteira.", [exJa("がっこう", "4 batidas: が・っ・こ・う"), exJa("とうきょう", "4 batidas: と・う・きょ・う")]),
  card("Resumo ⭐", "っ = pausa curta · vogal longa = som dobrado · cada kana = uma batida."),
], "Bata palmas lendo palavras japonesas e conte as batidas.");

const PARTICULAS1: readonly Row[] = [
  ["Na frase <b>わたしは がくせいです</b>, a partícula は lê-se…", "wa", ["ha", "o", "e"], "Como partícula, は se pronuncia 'wa'."],
  ["Como se pronuncia a partícula <b>へ</b> numa frase?", "e", ["he", "ha", "ho"], "Como partícula, へ se pronuncia 'e' (direção)."],
  ["Qual partícula marca o objeto (<b>りんご__ たべます</b>)?", "を", ["は", "へ", "の"], "を marca o objeto da ação: りんごを たべます."],
  ["Qual partícula indica a direção (<b>がっこう__ いきます</b>)?", "へ", ["を", "は", "の"], "へ mostra para onde se vai: がっこうへ いきます."],
  ["Qual partícula liga duas coisas, 'X e Y'?", "と", ["を", "は", "の"], "と = e, com: パンと ミルク."],
  ["Qual partícula indica posse (<b>わたし__ ほん</b>)?", "の", ["を", "と", "へ"], "の mostra o dono: わたしの ほん (meu livro)."],
];
const PARTICULAS1_LESSON = lesson("Você vai usar as partículas は, を, へ, に, で, と e の, que ligam as palavras.", [
  card("Partículas: as pontes da frase 🌉", "Em japonês, pequenas palavras chamadas partículas mostram o papel de cada palavra na frase.", [exJa("わたしは がくせいです。", "Eu sou estudante.")]),
  card("は, を, へ: três sinais especiais ✨", "Como partículas, は se lê 'wa', を se lê 'o' e へ se lê 'e'.", [exJa("わたしは", "watashi wa"), exJa("ほんを よみます", "hon o yomimasu"), exJa("がっこうへ いきます", "gakkou e ikimasu")]),
  card("に, で, と, の 🔗", "に: lugar de destino ou hora (7じに). で: lugar da ação ou meio (バスで). と: junto com/e. の: de (posse).", [exJa("7じに おきます", "acordo às 7"), exJa("バスで いきます", "vou de ônibus"), exJa("ともだちと あそびます", "brinco com amigos"), exJa("わたしの ほん", "meu livro")], tbl(["Partícula", "Função"], [["は", "tema da frase"], ["を", "objeto"], ["へ / に", "direção, destino"], ["で", "lugar da ação, meio"], ["と", "junto com"], ["の", "posse"]])),
  card("Resumo ⭐", "は (wa) tema · を (o) objeto · へ (e) direção · で local/meio · と com · の de."),
], "Faça frases curtas: わたしは ___ を ___ ます. Troque as palavras livremente.");

const KANA_PHRASES_MASTER = mixGen(jpHiraWordsGen([...JP_HIRA_WORDS_1, ...JP_HIRA_WORDS_2]), jpAisatsuGen());

export const KOKU_G1: Record<number, TopicDef[]> = {
  1: [
    topic("k1_hira1", "Hiragana：あ〜し (1-12)", jpReadGen(HIRAGANA.slice(0, 12)), kanaLesson("Hiragana あ〜し", HIRAGANA.slice(0, 12), HIRA_INTRO, HIRA_TIP)),
    topic("k1_hira2", "Hiragana：す〜の (13-24)", jpReadGen(HIRAGANA.slice(12, 24)), kanaLesson("Hiragana す〜の", HIRAGANA.slice(12, 24), HIRA_INTRO, HIRA_TIP)),
    topic("k1_hira3", "Hiragana：は〜め (25-35)", jpReadGen(HIRAGANA.slice(24, 35)), kanaLesson("Hiragana は〜め", HIRAGANA.slice(24, 35), HIRA_INTRO, HIRA_TIP)),
    topic("k1_hira4", "Hiragana：も〜ん (36-46)", jpReadGen(HIRAGANA.slice(35, 46)), kanaLesson("Hiragana も〜ん", HIRAGANA.slice(35, 46), HIRA_INTRO, HIRA_TIP)),
    topic("k1_hira_words", "Palavras simples em hiragana", jpHiraWordsGen(JP_HIRA_WORDS_1), wordsLesson("Primeiras palavras", JP_HIRA_WORDS_1, "Agora que você conhece o hiragana, vamos ler palavras de verdade!", "Leia cada palavra letra por letra e depois de uma vez só.")),
  ],
  2: [
    topic("k1_dakuten", "Hiragana com dakuten (が〜ぽ)", jpReadGen(JP_DAKUTEN), kanaLesson("Dakuten e handakuten", JP_DAKUTEN, "Dois tracinhos (゛, dakuten) ou uma bolinha (゜, handakuten) mudam o som: か vira が, は vira ば e ぱ.", "Compare pares: か/が, さ/ざ, た/だ, は/ば/ぱ. Fale e sinta a diferença no pescoço.")),
    topic("k1_yoon", "Sons combinados (きゃ〜りょ)", jpReadGen(JP_YOON), kanaLesson("Sons combinados", JP_YOON, "Um kana terminado em i (き, し, ち…) mais um や, ゆ ou よ pequeno forma um som só: きゃ, きゅ, きょ.", "Leia sempre como uma batida só: きょ é 'kyo', não 'ki-yo'.")),
    topic("k1_sokuon", "っ pequeno e vogais longas", rows(SOKUON), SOKUON_LESSON),
    topic("k1_aisatsu", "Cumprimentos diários (あいさつ)", jpAisatsuGen(), wordsLesson("Cumprimentos", JP_AISATSU, "Em japonês, cada hora do dia tem o seu cumprimento. Vamos aprender os principais!", "Use um cumprimento japonês por dia em casa: おはよう de manhã, いただきます antes de comer.")),
    topic("k1_hira_words2", "Palavras do dia a dia", jpHiraWordsGen(JP_HIRA_WORDS_2), wordsLesson("Palavras do dia a dia", JP_HIRA_WORDS_2, "Mais palavras que você vai usar sempre.", "Ache essas palavras em livros e embalagens e leia em voz alta.")),
    ...K1.slice(0, 2),
  ],
  3: [
    topic("k1_particles", "Partículas: は, を, へ, に, で, と, の", mixGen(jpParticlesGen(), rows(PARTICULAS1)), PARTICULAS1_LESSON),
    ...K1.slice(2),
    topic("k1_master", "Desafio de leitura do 1º ano", KANA_PHRASES_MASTER, wordsLesson("Desafio de leitura", [...JP_HIRA_WORDS_1.slice(0, 6), ...JP_HIRA_WORDS_2.slice(0, 6)], "Hora de mostrar o que você aprendeu em hiragana e cumprimentos!", "Releia todas as palavras do ano em voz alta, sem olhar o romaji.")),
  ],
};

/* ======================= 2º ano ======================= */

const KATA_INTRO = "O katakana é o segundo alfabeto do japonês e tem os mesmos sons do hiragana. Ele é usado para palavras de origem estrangeira, nomes de bichos e sons.";
const KATA_TIP = "Procure katakana em cardápios e rótulos: パン, ジュース, テレビ. Leia em voz alta!";

const CHOON: readonly Row[] = [
  ["Como se escreve 'café' em katakana?", "コーヒー", ["コヒ", "コーヒ", "コヒー"], "O traço ー alonga a vogal: コーヒー (koohii)."],
  ["Como se escreve 'caderno' em katakana?", "ノート", ["ノト", "ノオト", "ノトー"], "ノート (nooto) usa ー para alongar o o."],
  ["Como se escreve 'bolo' em katakana?", "ケーキ", ["ケキ", "ケイキ", "ケキー"], "ケーキ (keeki): ー alonga o e."],
  ["Como se escreve 'futebol' em katakana?", "サッカー", ["サカー", "サッカ", "サカ"], "サッカー (sakkaa): ッ pausa e ー alonga o a."],
  ["Como se escreve 'cama' em katakana?", "ベッド", ["ベド", "ベード", "ベッタ"], "ベッド (beddo) tem o ッ pequeno."],
  ["Como se escreve 'hambúrguer' em katakana?", "ハンバーガー", ["ハンバガ", "ハンバーガ", "ハバーガー"], "ハンバーガー (hanbaagaa): ー alonga duas vogais."],
  ["Como se escreve 'chocolate' em katakana?", "チョコレート", ["チョコレト", "チョコレエト", "チョコリート"], "チョコレート (chokoreeto)."],
  ["Para que serve a barra <b>ー</b> no katakana?", "para alongar a vogal", ["para fazer uma pausa", "para separar palavras", "para perguntar"], "O ー alonga a vogal anterior."],
  ["Para que serve o <b>ッ</b> pequeno no katakana?", "para fazer uma pausa curta antes da consoante", ["para alongar a vogal", "para dar o som de n", "para perguntar"], "O ッ dobra a consoante seguinte, como o っ do hiragana."],
  ["Como se escreve 'sorvete' em katakana?", "アイス", ["アイズ", "アスイ", "アイシ"], "アイス (aisu)."],
];
const CHOON_LESSON = lesson("Você vai escrever e ler katakana com a barra ー e o ッ pequeno.", [
  card("A barra ー: vogal longa 🎵", "No katakana, a vogal longa se escreve com um traço ー (no hiragana usamos mais uma vogal). コーヒー, ノート, ケーキ.", [exJa("コーヒー", "koohii: café"), exJa("ノート", "nooto: caderno"), exJa("ケーキ", "keeki: bolo")]),
  card("O ッ pequeno ⏸️", "Igual ao hiragana, o ッ pequeno é uma pausa que dobra a consoante: サッカー (sakkaa), ベッド (beddo).", [exJa("サッカー", "futebol"), exJa("ベッド", "cama")]),
  card("Palavras de outras línguas 🌍", "Muitas palavras vieram do inglês e de outras línguas: ジュース (suco), テレビ (televisão), ホテル (hotel).", [exJa("ジュース", "suco"), exJa("テレビ", "televisão"), exJa("ホテル", "hotel")]),
  card("Resumo ⭐", "ー = vogal longa · ッ = pausa curta · katakana para palavras estrangeiras."),
], "Escreva em katakana o nome de cinco comidas que você gosta.");

const CONTADORES_EXTRA: readonly Row[] = [
  ["Como se conta <b>5 coisas</b> em japonês?", "いつつ", ["よっつ", "むっつ", "ななつ"], "1 ひとつ · 2 ふたつ · 3 みっつ · 4 よっつ · 5 いつつ."],
  ["Como se conta <b>6 coisas</b> em japonês?", "むっつ", ["いつつ", "ななつ", "やっつ"], "6 = むっつ."],
  ["Como se conta <b>7 coisas</b> em japonês?", "ななつ", ["むっつ", "やっつ", "ここのつ"], "7 = ななつ."],
  ["Como se conta <b>8 coisas</b> em japonês?", "やっつ", ["ななつ", "ここのつ", "むっつ"], "8 = やっつ."],
  ["Como se conta <b>9 coisas</b> em japonês?", "ここのつ", ["やっつ", "とお", "ななつ"], "9 = ここのつ."],
  ["Como se conta <b>10 coisas</b> em japonês?", "とお", ["ここのつ", "やっつ", "いつつ"], "10 = とお (sem つ)."],
  ["Como se contam <b>3 pessoas</b>?", "さんにん", ["ひとり", "ふたり", "よにん"], "3 pessoas = さんにん."],
  ["Como se contam <b>4 pessoas</b>?", "よにん", ["よんにん", "しにん", "ごにん"], "4 pessoas = よにん (よんにん e しにん não se usam)."],
  ["Como se contam <b>2 canetas</b>?", "にほん", ["にほ", "ふたほん", "にぼん"], "Objetos compridos: 2 = にほん."],
  ["Como se contam <b>3 canetas</b>?", "さんぼん", ["さんほん", "さんぽん", "みっぽん"], "3 objetos compridos = さんぼん (o h vira b)."],
];

const CONTADORES_LESSON = lesson("Você vai contar coisas, pessoas e objetos compridos em japonês.", [
  card("Contar não é só dizer o número 🔢", "Em japonês, o jeito de contar muda conforme o que se conta. Para coisas em geral: ひとつ、ふたつ、みっつ… Para pessoas: ひとり、ふたり、さんにん… Para objetos compridos: いっぽん、にほん、さんぼん…", [exJa("ひとつ", "1 coisa"), exJa("ふたつ", "2 coisas"), exJa("みっつ", "3 coisas"), exJa("よっつ", "4 coisas")]),
  card("Pessoas 👨‍👩‍👧", "1 pessoa: ひとり. 2 pessoas: ふたり. Depois: さんにん, よにん, ごにん…", [exJa("ひとり"), exJa("ふたり"), exJa("さんにん"), exJa("よにん")]),
  card("Objetos compridos 🖊️", "Canetas, garrafas, árvores: 本 (ほん, ぽん, ぼん). O som muda: いっぽん, にほん, さんぼん.", [exJa("いっぽん", "1 objeto comprido"), exJa("にほん", "2"), exJa("さんぼん", "3")]),
  card("Resumo ⭐", "つ: coisas · にん/り: pessoas · ほん: objetos longos. O som muda em 1, 3, 6, 8 e 10."),
], "Conte em japonês os objetos da mesa: ひとつ、ふたつ、みっつ…");

const OPOSTOS_LESSON = lesson("Você vai aprender pares de palavras opostas em japonês.", [
  card("Palavras de sentido contrário ↔️", "Em japonês também existem antônimos (反対の言葉). Vamos conhecer alguns pares.", JP_ANTONYMS.slice(0, 5).map(([a, b]) => exJa(a.split(" ")[0], `${b.split(" ")[0]}: oposto`, a.split(" ")[0]))),
  card("Mais pares 🔄", "Aprenda sempre em par: quando sabe uma palavra, já sabe a oposta.", JP_ANTONYMS.slice(5).map(([a]) => exJa(a.split(" ")[0], a.slice(a.indexOf("(")), a.split(" ")[0]))),
  card("Adjetivos terminados em い 🎌", "Muitos adjetivos japoneses terminam em い: 大きい, 小さい, 高い, 低い, 暑い, 寒い.", [exJa("大きい", "grande"), exJa("小さい", "pequeno"), exJa("暑い", "quente"), exJa("寒い", "frio")]),
  card("Resumo ⭐", "Aprenda palavras em pares: grande/pequeno, quente/frio, forte/fraco."),
], "Faça cartões com um par de opostos em cada um e treine com um adulto.");

const FRASES2: readonly Row[] = [
  ["Qual frase é educada (です・ます)?", "わたしは がくせいです。", ["わたしは がくせいだ。", "おれは がくせいだ。", "わたしは がくせい。"], "Terminar com です é o jeito educado."],
  ["Qual partícula marca o assunto da frase?", "は", ["を", "の", "と"], "は marca o tema: わたしは…"],
  ["Em <b>ねこが ねています</b>, quem faz a ação?", "ねこ", ["ねています", "が", "いえ"], "O gato (ねこ) é quem dorme."],
  ["Qual sinal termina uma frase japonesa?", "。", [".", "、", "！"], "O ponto final japonês é 。"],
  ["O sinal <b>、</b> serve para…", "uma pausa dentro da frase", ["terminar a frase", "perguntar", "separar palavras do dicionário"], "A vírgula japonesa é 、"],
  ["Qual frase pergunta?", "これは なんですか。", ["これは ほんです。", "これは ほんだ。", "これは ほん。"], "か no fim transforma a frase em pergunta."],
  ["A partícula <b>か</b> no fim da frase faz…", "uma pergunta", ["uma ordem", "uma negação", "uma exclamação"], "か = ponto de interrogação falado."],
  ["Qual é o sujeito de <b>わたしは パンを たべます</b>?", "わたし", ["パン", "たべます", "は"], "わたし (eu) é quem come."],
  ["Qual é o objeto de <b>わたしは パンを たべます</b>?", "パン", ["わたし", "たべます", "は"], "パン é o que se come: marcado por を."],
  ["Qual verbo está na forma educada?", "たべます", ["たべる", "たべろ", "たべた"], "A forma ます é a educada."],
];
const FRASES2_LESSON = lesson("Você vai montar frases simples em japonês: sujeito, objeto, verbo e です・ます.", [
  card("A ordem da frase 🧱", "Em japonês, o verbo vem no fim: [quem] は [o quê] を [verbo]. わたしは パンを たべます.", [exJa("わたしは パンを たべます。", "Eu como pão.")]),
  card("です e ます: o jeito educado 🙇", "Terminamos a frase com です (ser) ou com um verbo na forma ます (fazer). Falamos assim na escola e com pessoas mais velhas.", [exJa("わたしは がくせいです。", "Eu sou estudante."), exJa("ほんを よみます。", "Leio um livro.")]),
  card("Perguntar com か ❓", "Basta colocar か no fim: これは なんですか。 (O que é isto?)", [exJa("これは なんですか。", "O que é isto?")]),
  card("Pontuação japonesa ✏️", "Ponto final: 。 Vírgula: 、 Aspas: 「 」 para falas.", [exJa("「おはよう」と いいました。", "Disse: 'Bom dia'.")]),
  card("Resumo ⭐", "Verbo no fim · です/ます educados · か pergunta · 。 e 、"),
], "Escreva cinco frases sobre o seu dia usando ます.");

const KATA_MASTER = mixGen(jpKataWordsGen(), jpCountersGen());

export const KOKU_G2: Record<number, TopicDef[]> = {
  1: [
    topic("k2_kata1", "Katakana：ア〜シ (1-12)", jpReadGen(KATAKANA.slice(0, 12)), kanaLesson("Katakana ア〜シ", KATAKANA.slice(0, 12), KATA_INTRO, KATA_TIP)),
    topic("k2_kata2", "Katakana：ス〜ノ (13-24)", jpReadGen(KATAKANA.slice(12, 24)), kanaLesson("Katakana ス〜ノ", KATAKANA.slice(12, 24), KATA_INTRO, KATA_TIP)),
    topic("k2_kata3", "Katakana：ハ〜メ (25-35)", jpReadGen(KATAKANA.slice(24, 35)), kanaLesson("Katakana ハ〜メ", KATAKANA.slice(24, 35), KATA_INTRO, KATA_TIP)),
    topic("k2_kata4", "Katakana：モ〜ン (36-46)", jpReadGen(KATAKANA.slice(35, 46)), kanaLesson("Katakana モ〜ン", KATAKANA.slice(35, 46), KATA_INTRO, KATA_TIP)),
    topic("k2_kata_words", "Palavras em katakana (パン, テレビ)", jpKataWordsGen(), wordsLesson("Palavras em katakana", JP_KATA_WORDS, "Muitas palavras do dia a dia vêm de outras línguas e se escrevem em katakana.", KATA_TIP)),
  ],
  2: [
    topic("k2_choon", "Katakana: ー e ッ", rows(CHOON), CHOON_LESSON),
    topic("k2_counters", "Contagem: 1つ, 2人, 1本", mixGen(jpCountersGen(), rows(CONTADORES_EXTRA)), CONTADORES_LESSON),
    topic("k2_opposites", "Palavras opostas (反対の言葉)", jpAntonymsGen(), OPOSTOS_LESSON),
    ...K2.slice(0, 4),
  ],
  3: [
    ...K2.slice(4),
    topic("k2_frases", "Frases: は, を, です・ます", rows(FRASES2), FRASES2_LESSON),
    topic("k2_master", "Desafio de katakana e contagem", KATA_MASTER, wordsLesson("Desafio de katakana", JP_KATA_WORDS.slice(0, 8), "Hora de revisar o katakana e a contagem!", "Leia as palavras sem olhar o romaji e conte objetos em japonês.")),
  ],
};
