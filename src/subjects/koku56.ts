// koku56.ts — Kokugo: 5º ano (193 kanji, 敬語, 同音異義語, onomatopeias, 故事成語, leitura) e 6º ano (191 kanji, 四字熟語, ことわざ, 俳句, revisão, leitura)
import { type TopicDef, mixGen } from "../core";
import { card, lesson, tbl, topic } from "./ingles";
import { JP_ONOMATOPOEIA, JP_YOJIJUKUGO, KOTOWAZA, jpOnomatopoeiaGen, jpYojijukugoGen, kotowazaGen } from "./kokuBase";
import { KANJI_G5, KANJI_G6 } from "./kanji_g56";
import { exJa, kanjiTopics } from "./kokuKit";
import { type Row, type Texto, leitura, rows } from "./portKit";

const K5 = kanjiTopics(5, KANJI_G5);
const K6 = kanjiTopics(6, KANJI_G6);

/* ======================= 5º ano ======================= */

const KEIGO: readonly Row[] = [
  ["Qual é o honorífico (尊敬語) de <b>食べる</b> (comer), para elogiar quem come?", "召し上がる", ["いただく", "食べます", "申し上げる"], "尊敬語 de 食べる: 召し上がる (para a ação do outro)."],
  ["Qual é a forma humilde (謙譲語) de <b>食べる</b>, para a nossa própria ação?", "いただく", ["召し上がる", "いらっしゃる", "おっしゃる"], "謙譲語 de 食べる: いただく (nós nos abaixamos)."],
  ["Qual é o honorífico (尊敬語) de <b>言う</b> (dizer)?", "おっしゃる", ["申し上げる", "言います", "うかがう"], "尊敬語 de 言う: おっしゃる."],
  ["Qual é a forma humilde (謙譲語) de <b>言う</b>?", "申し上げる", ["おっしゃる", "ご覧になる", "なさる"], "謙譲語 de 言う: 申し上げる (ou 申す)."],
  ["Qual é o honorífico (尊敬語) de <b>見る</b> (ver)?", "ご覧になる", ["拝見する", "見ます", "うかがう"], "尊敬語 de 見る: ご覧になる."],
  ["Qual é a forma humilde (謙譲語) de <b>見る</b>?", "拝見する", ["ご覧になる", "いらっしゃる", "召し上がる"], "謙譲語 de 見る: 拝見する."],
  ["Qual é o honorífico (尊敬語) de <b>する</b> (fazer)?", "なさる", ["いたす", "します", "うかがう"], "尊敬語 de する: なさる."],
  ["Qual é o honorífico (尊敬語) de <b>いる</b> (estar)?", "いらっしゃる", ["おる", "います", "うかがう"], "尊敬語 de いる: いらっしゃる."],
  ["Qual é a forma humilde (謙譲語) de <b>行く</b> (ir à casa de alguém)?", "うかがう", ["いらっしゃる", "なさる", "ご覧になる"], "謙譲語 de 行く (visitar): うかがう (ou 参る)."],
  ["Qual é a forma educada (丁寧語) de <b>ある</b>?", "あります", ["ございません", "いらっしゃる", "うかがう"], "丁寧語: あります (forma ます)."],
  ["Com qual forma falamos de <b>ações da outra pessoa</b>, para mostrar respeito?", "尊敬語 (honorífica)", ["謙譲語 (humilde)", "丁寧語 (educada) apenas", "forma comum"], "尊敬語 eleva a outra pessoa."],
  ["Com qual forma falamos de <b>nossas próprias ações</b> diante de alguém, para mostrar respeito?", "謙譲語 (humilde)", ["尊敬語 (honorífica)", "forma comum", "forma bruta"], "謙譲語 abaixa a nossa ação."],
];
const KEIGO_LESSON = lesson("Você vai falar com respeito em japonês: 丁寧語, 尊敬語 e 謙譲語.", [
  card("Três níveis de respeito 🙇", "丁寧語 é a forma educada (です・ます). 尊敬語 eleva a ação da outra pessoa. 謙譲語 abaixa a nossa própria ação.", [exJa("食べます", "丁寧語: como (educado)"), exJa("召し上がる", "尊敬語: o outro come"), exJa("いただく", "謙譲語: eu como")]),
  card("Verbos importantes 🔑", "言う: おっしゃる / 申し上げる. 見る: ご覧になる / 拝見する. する: なさる / いたす. いる: いらっしゃる / おる. 行く: いらっしゃる / うかがう.", [exJa("おっしゃる"), exJa("ご覧になる"), exJa("なさる"), exJa("いらっしゃる"), exJa("うかがう")], tbl(["Verbo", "尊敬語", "謙譲語"], [["食べる", "召し上がる", "いただく"], ["言う", "おっしゃる", "申し上げる"], ["見る", "ご覧になる", "拝見する"], ["する", "なさる", "いたす"], ["行く", "いらっしゃる", "うかがう"]])),
  card("Quando usar? 🏫", "Na escola e com pessoas mais velhas: 先生は 何と おっしゃいましたか。 (O que o professor disse?). Sobre nós: 先生に お話を うかがいました。", [exJa("先生は 何と おっしゃいましたか。"), exJa("先生に お話を うかがいました。")]),
  card("Resumo ⭐", "丁寧語 educado · 尊敬語 eleva o outro · 謙譲語 abaixa a gente."),
], "Pratique pedindo algo a um adulto em japonês educado: ～ていただけますか。");

const DOON: readonly Row[] = [
  ["Qual é o 'parque' (こうえん)?", "公園", ["講演", "後援", "公演"], "公園 = parque. 講演 = palestra, 後援 = patrocínio, 公演 = apresentação."],
  ["Qual é a 'palestra' (こうえん)?", "講演", ["公園", "後援", "公演"], "講演 = palestra."],
  ["Qual é a 'personalidade' (せいかく)?", "性格", ["正確", "製革", "声格"], "性格 = personalidade; 正確 = exato."],
  ["Qual é o 'exato, preciso' (せいかく)?", "正確", ["性格", "製革", "声格"], "正確 = exato."],
  ["Qual é a 'máquina' (きかい)?", "機械", ["機会", "器械", "奇怪"], "機械 = máquina; 機会 = oportunidade."],
  ["Qual é a 'oportunidade' (きかい)?", "機会", ["機械", "器械", "奇怪"], "機会 = oportunidade."],
  ["Qual é o 'médico' (いし)?", "医師", ["石", "意志", "維持"], "医師 = médico; 石 = pedra; 意志 = vontade."],
  ["Qual é a 'pedra' (いし)?", "石", ["医師", "意志", "維持"], "石 = pedra."],
  ["Qual é a 'vontade' (いし)?", "意志", ["医師", "石", "維持"], "意志 = vontade, determinação."],
  ["Qual é o 'efeito' (こうか)?", "効果", ["硬貨", "高価", "校歌"], "効果 = efeito; 硬貨 = moeda; 高価 = caro; 校歌 = hino da escola."],
  ["Qual é a 'moeda' (こうか)?", "硬貨", ["効果", "高価", "校歌"], "硬貨 = moeda."],
  ["Qual é 'quente ao toque' (あつい)?", "熱い", ["暑い", "厚い", "篤い"], "熱い = quente ao toque (chá); 暑い = calor do clima; 厚い = grosso."],
  ["Qual é 'grosso' (あつい)?", "厚い", ["熱い", "暑い", "篤い"], "厚い = grosso (livro, tábua)."],
  ["Qual é 'medir' (はかる, comprimento)?", "測る", ["図る", "計る", "量る"], "測る = medir comprimento, altura; 量る = pesar; 計る = tempo, números; 図る = planejar."],
  ["Qual é 'pesar' (はかる)?", "量る", ["測る", "図る", "計る"], "量る = pesar."],
];
const DOON_LESSON = lesson("Você vai escolher o kanji certo entre palavras que soam iguais: 同音異義語 e 同訓異字.", [
  card("Mesmo som, outro sentido 🔊", "Em japonês existem muitas palavras com o mesmo som mas kanji e significado diferentes. Chamam-se 同音異義語 (どうおんいぎご).", [exJa("公園", "こうえん: parque"), exJa("講演", "こうえん: palestra"), exJa("後援", "こうえん: patrocínio")]),
  card("Pares famosos 🔍", "機械 (máquina) × 機会 (oportunidade). 性格 (personalidade) × 正確 (exato). 医師 (médico) × 石 (pedra) × 意志 (vontade). 効果 (efeito) × 硬貨 (moeda).", [exJa("機械"), exJa("機会"), exJa("性格"), exJa("正確")]),
  card("Um verbo, vários kanji ✍️", "O mesmo verbo pode ter kanji diferentes conforme o sentido: あつい = 暑い (calor), 熱い (quente ao toque), 厚い (grosso). はかる = 測る (medir), 量る (pesar), 計る (tempo), 図る (planejar).", [exJa("暑い"), exJa("熱い"), exJa("厚い"), exJa("測る"), exJa("量る")]),
  card("Como escolher? 🧠", "Pense no sentido da frase e no contexto. Em caso de dúvida, procure no dicionário.", [exJa("お茶が 熱い。", "O chá está quente."), exJa("夏は 暑い。", "O verão é quente (calor).")]),
  card("Resumo ⭐", "同音異義語: mesmo som, outro sentido · o contexto decide o kanji."),
], "Anote cada par de homófonos que encontrar em textos e escreva uma frase para cada um.");

const ONOMA_EXTRA: readonly Row[] = [
  ["O que expressa <b>ザーザー</b>?", "chuva forte", ["chuva fina", "vento fraco", "neve caindo"], "ザーザー: chuva forte e contínua."],
  ["O que expressa <b>シトシト</b>?", "chuva fina e calma", ["chuva forte", "trovão", "granizo"], "シトシト: chuva fininha."],
  ["O que expressa <b>キラキラ</b>?", "brilho cintilante", ["barulho alto", "muita fome", "sono"], "キラキラ: brilhar como estrelas."],
  ["O que expressa <b>フワフワ</b>?", "algo macio e leve", ["algo duro", "algo pesado", "algo molhado"], "フワフワ: fofo, leve."],
  ["O que expressa <b>ペラペラ</b>?", "falar com fluência", ["comer rápido", "andar devagar", "dormir bem"], "ペラペラ: falar uma língua com facilidade."],
  ["O que expressa <b>ぐっすり</b>?", "dormir profundamente", ["acordar cedo", "comer muito", "correr rápido"], "ぐっすり: sono profundo."],
  ["O que expressa <b>ガツガツ</b>?", "comer com voracidade", ["falar baixo", "andar de leve", "dormir"], "ガツガツ: comer com muita fome."],
  ["O que expressa <b>ヨロヨロ</b>?", "andar cambaleando", ["correr forte", "pular alto", "nadar"], "ヨロヨロ: sem firmeza nas pernas."],
];

const ONOMA_LESSON = lesson("Você vai entender as onomatopeias japonesas: palavras que imitam sons, jeitos e sentimentos.", [
  card("Sons que desenham ✨", "O japonês tem muitas palavras que imitam sons (ワンワン: latido) e também sentimentos e estados (ドキドキ: coração batendo).", JP_ONOMATOPOEIA.slice(0, 4).map(([o, pt]) => exJa(o.split(" ")[0], pt, o.split(" ")[0]))),
  card("Mais exemplos 📚", "Repare: a palavra costuma se repetir (ワクワク, ニコニコ, ピカピカ).", JP_ONOMATOPOEIA.slice(4).map(([o, pt]) => exJa(o.split(" ")[0], pt, o.split(" ")[0]))),
  card("Para que servem? 🎭", "Dão vida ao texto: 星が ピカピカ 光る (a estrela brilha reluzente). Aparecem muito em mangás e em histórias infantis.", [exJa("星が ピカピカ 光る。", "A estrela brilha reluzente.")]),
  card("Resumo ⭐", "Onomatopeias imitam sons e sentimentos · muitas se repetem · aparecem em katakana ou hiragana."),
], "Procure onomatopeias num mangá e explique cada uma.");

const KOJI: readonly Row[] = [
  ["O que significa <b>五十歩百歩</b>?", "a diferença é pequena, é quase o mesmo", ["andar muito", "ser muito diferente", "ser muito rápido"], "五十歩百歩: quem recuou 50 passos e quem recuou 100 são iguais em fugir."],
  ["O que significa <b>蛇足</b>?", "algo desnecessário, que estraga", ["uma cobra de verdade", "um pé de ouro", "uma sorte grande"], "蛇足: desenhar pés numa cobra. Acréscimo inútil."],
  ["O que significa <b>矛盾</b>?", "contradição", ["amizade", "vitória", "perseverança"], "矛盾: lança e escudo que não podem coexistir."],
  ["O que significa <b>背水の陣</b>?", "lutar sem possibilidade de recuar", ["fugir pela água", "esperar o inimigo", "desistir"], "背水の陣: com o rio atrás, só resta vencer."],
  ["O que significa <b>完璧</b>?", "perfeito", ["incompleto", "quebrado", "barulhento"], "完璧: algo sem defeito."],
  ["O que significa <b>杞憂</b>?", "preocupação sem motivo", ["alegria", "estudo", "viagem"], "杞憂: o homem de Qi que temia que o céu caísse."],
  ["O que significa <b>漁夫の利</b>?", "um terceiro lucra enquanto os outros brigam", ["o pescador pesca mais", "o rio seca", "a pesca é proibida"], "漁夫の利: a garça e o molusco brigam e o pescador leva os dois."],
  ["O que são 故事成語?", "expressões nascidas de histórias antigas", ["poemas de 17 sílabas", "nomes de cidades", "números de telefone"], "故事成語: expressões que vêm de fábulas e histórias antigas da China e do Japão."],
];
const KOJI_LESSON = lesson("Você vai conhecer expressões que nasceram de histórias antigas: 故事成語.", [
  card("Histórias que viraram expressões 📜", "Os 故事成語 vêm de contos antigos. Quando dizemos a expressão, lembramos a história inteira.", [exJa("矛盾", "contradição"), exJa("蛇足", "algo inútil"), exJa("完璧", "perfeito")]),
  card("Algumas histórias 🔍", "矛盾: um comerciante dizia que sua lança perfurava tudo e seu escudo nada. E se lançassem a lança no escudo? 蛇足: quem desenhou pés numa cobra estragou o desenho.", [exJa("矛盾"), exJa("蛇足"), exJa("五十歩百歩"), exJa("杞憂")]),
  card("Mais expressões ⚔️", "背水の陣: lutar sem recuar. 漁夫の利: o terceiro que se aproveita. 杞憂: preocupação à toa.", [exJa("背水の陣"), exJa("漁夫の利"), exJa("杞憂")]),
  card("Resumo ⭐", "故事成語 = expressão com história · conheça a história para lembrar o sentido."),
], "Conte para alguém a história de um 故事成語 com suas palavras.");

const G5_TEXTOS: readonly Texto[] = [
  { titulo: "おじいさんの にわ", texto: "わたしの おじいさんは 毎朝 五時に 起きて、にわの 草花に 水を やります。「花は 話しかけると よく 育つよ。」と おじいさんは いいます。さいしょは 信じませんでしたが、一年間 いっしょに 世話を して、花が とても 元気に 咲いたので、わたしも 話しかけるように なりました。", perguntas: [
    ["A que horas o avô acorda?", "às cinco", ["às seis", "às sete", "às quatro"], "五時 = 5 horas."],
    ["O que o avô faz de manhã?", "rega as plantas do jardim", ["lê o jornal", "vai à escola", "prepara o café"], "草花に 水を やります。"],
    ["O que o avô diz sobre as flores?", "que crescem melhor quando se fala com elas", ["que precisam de muito sol", "que não gostam de água", "que são difíceis de cuidar"], "「花は 話しかけると よく 育つよ。」"],
    ["Por que a narradora passou a falar com as flores?", "porque as flores floresceram saudáveis após um ano de cuidados", ["porque o avô mandou", "porque era divertido", "porque estava sozinha"], "一年間 世話を して、花が とても 元気に 咲いたので…"],
  ] },
  { titulo: "雨の 日", texto: "朝から 雨が ふっていました。ゆうたは 外で サッカーが できなくて、少し がっかりしました。でも、お母さんが 「いっしょに 手紙を 書こう。」と いいました。ゆうたは 遠くに すむ おばあさんに 手紙を 書きました。手紙を 出しに いくと、雨は もう やんでいて、空に にじが 出ていました。", perguntas: [
    ["Por que Yuuta ficou decepcionado?", "porque não pôde jogar futebol", ["porque perdeu o jogo", "porque estava doente", "porque esqueceu a bola"], "雨で サッカーが できなくて がっかり."],
    ["O que a mãe propôs?", "escrever uma carta juntos", ["assistir TV", "ir ao parque", "cozinhar"], "「いっしょに 手紙を 書こう。」"],
    ["Para quem Yuuta escreveu?", "para a avó que mora longe", ["para um amigo", "para a professora", "para o pai"], "遠くに すむ おばあさん。"],
    ["O que apareceu no céu quando ele foi enviar a carta?", "um arco-íris", ["uma estrela", "uma nuvem preta", "um avião"], "空に にじが 出ていました。"],
  ] },
];
const G5_LER_LESSON = lesson("Você vai ler textos mais longos e entender causas, falas e sentimentos.", [
  card("Falas entre 「 」 💬", "As aspas japonesas 「 」 mostram o que alguém falou. Procure quem fala e o que diz.", [exJa("「いっしょに 手紙を 書こう。」", "Vamos escrever uma carta juntos.")]),
  card("Causa e resultado 🔗", "ので e から mostram a causa. 花が 咲いたので、話しかけるように なりました = Como as flores desabrocharam, comecei a conversar com elas.", [exJa("ので", "porque, como"), exJa("から", "porque")]),
  card("Sentimentos 😊", "Palavras como がっかり (decepção), うれしい (alegre), 少し (um pouco) mostram o que o personagem sente.", [exJa("がっかり"), exJa("うれしい")]),
  card("Resumo ⭐", "Quem fala? · causa e resultado (ので, から) · sentimentos do personagem."),
], "Leia um texto e escreva o que cada personagem sentiu e por quê.");

export const KOKU_G5: Record<number, TopicDef[]> = {
  1: [...K5.slice(0, 4), topic("k5_keigo", "敬語 (linguagem respeitosa)", rows(KEIGO), KEIGO_LESSON)],
  2: [...K5.slice(4, 8), topic("k5_doon", "同音異義語 e 同訓異字", rows(DOON), DOON_LESSON), topic("k5_onomatopoeia", "Onomatopeias (ドキドキ, ワクワク)", mixGen(jpOnomatopoeiaGen(), rows(ONOMA_EXTRA)), ONOMA_LESSON)],
  3: [...K5.slice(8), topic("k5_koji", "故事成語 (矛盾, 蛇足…)", rows(KOJI), KOJI_LESSON), topic("k5_ler", "Leitura: おじいさんの にわ・雨の 日", leitura(G5_TEXTOS), G5_LER_LESSON)],
};

/* ======================= 6º ano ======================= */

const YOJI: readonly Row[] = [
  ["O que significa <b>以心伝心</b>?", "entender o outro sem palavras", ["falar muito alto", "escrever uma carta", "estudar em silêncio"], "以心伝心: o coração transmite ao coração."],
  ["O que significa <b>自給自足</b>?", "produzir o que se consome", ["comprar tudo pronto", "viver na cidade", "trabalhar de graça"], "自給自足: dar a si mesmo, bastar a si mesmo."],
  ["O que significa <b>七転八起</b>?", "cair sete vezes e levantar oito: nunca desistir", ["dar sete voltas", "acordar às oito", "contar até oito"], "七転八起: perseverança."],
  ["O que significa <b>大器晩成</b>?", "grande talento que amadurece tarde", ["criança muito esperta", "um recipiente enorme", "um trabalho rápido"], "大器晩成: grandes talentos se formam devagar."],
  ["O que significa <b>弱肉強食</b>?", "o forte vence o fraco", ["todos comem juntos", "comer carne", "ser vegetariano"], "弱肉強食: o fraco é a carne que o forte come."],
  ["O que significa <b>温故知新</b>?", "aprender coisas novas estudando o passado", ["esquecer o passado", "só olhar o futuro", "guardar objetos velhos"], "温故知新: revisar o antigo para descobrir o novo."],
  ["O que significa <b>臨機応変</b>?", "adaptar-se à situação", ["agir sem pensar", "esperar sem agir", "seguir sempre a regra"], "臨機応変: reagir conforme o momento."],
  ["O que significa <b>一期一会</b>?", "cada encontro é único: valorize-o", ["encontrar o mesmo amigo", "um encontro por ano", "um dia de aula"], "一期一会: um encontro, uma vez na vida."],
];
const YOJI_LESSON = lesson("Você vai entender expressões de quatro kanji: 四字熟語.", [
  card("Quatro kanji, uma ideia 4️⃣", "Os 四字熟語 (よじじゅくご) são expressões de quatro kanji que resumem uma ideia, muitas vezes uma lição.", JP_YOJIJUKUGO.map(([y]) => exJa(y.split(" ")[0], y.slice(y.indexOf("(")), y.slice(y.indexOf("(") + 1, -1)))),
  card("Perseverança e esforço 💪", "七転八起: cair sete vezes e levantar oito. 一生懸命: dar tudo de si. 大器晩成: grande talento que amadurece tarde.", [exJa("七転八起", "しちてんはっき"), exJa("大器晩成", "たいきばんせい")]),
  card("Convivência e sabedoria 🤝", "以心伝心: entender sem palavras. 臨機応変: adaptar-se. 温故知新: aprender com o passado. 一期一会: valorize cada encontro.", [exJa("以心伝心", "いしんでんしん"), exJa("臨機応変", "りんきおうへん"), exJa("温故知新", "おんこちしん"), exJa("一期一会", "いちごいちえ")]),
  card("Resumo ⭐", "四字熟語 = 4 kanji, 1 lição · cada kanji conta uma parte da ideia."),
], "Escolha uma expressão por semana e escreva uma frase usando-a.");

const KOTOWAZA_LESSON = lesson("Você vai entender os provérbios japoneses: ことわざ.", [
  card("Sabedoria popular 💡", "Os ことわざ são frases curtas que carregam conselhos. Aparecem na conversa de todo dia.", KOTOWAZA.slice(0, 4).map(([k, m]) => exJa(k, m, k))),
  card("Mais provérbios 📚", "Cada um tem um conselho escondido.", KOTOWAZA.slice(4, 8).map(([k, m]) => exJa(k, m, k))),
  card("E mais ✨", "Você já conhece muitos equivalentes em português: 'devagar se vai ao longe', 'a pressa é inimiga da perfeição'.", KOTOWAZA.slice(8).map(([k, m]) => exJa(k, m, k))),
  card("Resumo ⭐", "ことわざ = conselho curto · pense no sentido, não nas palavras soltas."),
], "Pergunte a um adulto qual provérbio ele mais usa e explique-o em japonês.");

const HAIKU: readonly Row[] = [
  ["Quantas batidas tem a 1ª linha de um 俳句?", "5", ["7", "3", "17"], "Estrutura do haiku: 5-7-5."],
  ["Quantas batidas tem a 2ª linha de um 俳句?", "7", ["5", "3", "17"], "Estrutura do haiku: 5-7-5."],
  ["Quantas batidas tem um 俳句 inteiro?", "17", ["5", "7", "31"], "5 + 7 + 5 = 17."],
  ["O que é um 季語 (きご)?", "uma palavra que indica a estação do ano", ["uma palavra de quatro kanji", "um tipo de provérbio", "uma rima"], "O 季語 situa o haiku numa estação."],
  ["A palavra 桜 (さくら) é 季語 de qual estação?", "primavera", ["verão", "outono", "inverno"], "As cerejeiras florescem na primavera."],
  ["A palavra 雪 (ゆき) é 季語 de qual estação?", "inverno", ["primavera", "verão", "outono"], "A neve é típica do inverno."],
  ["A palavra 蛍 (ほたる) é 季語 de qual estação?", "verão", ["primavera", "outono", "inverno"], "Os vaga-lumes aparecem no verão."],
  ["Quem escreveu <b>古池や 蛙飛びこむ 水の音</b>?", "松尾芭蕉", ["小林一茶", "与謝蕪村", "夏目漱石"], "Este é o haiku mais famoso de 松尾芭蕉 (Matsuo Bashō)."],
  ["Quantas batidas tem <b>ふるいけや</b>?", "5", ["4", "6", "7"], "ふ・る・い・け・や = 5."],
  ["Quantas batidas tem <b>かわずとびこむ</b>?", "7", ["5", "6", "8"], "か・わ・ず・と・び・こ・む = 7."],
];
const HAIKU_LESSON = lesson("Você vai ler e entender o 俳句: o poema japonês de 17 batidas.", [
  card("Um poema bem pequeno 🎋", "O 俳句 tem três linhas de 5, 7 e 5 batidas. Em pouquíssimas palavras ele mostra um instante da natureza.", [exJa("古池や 蛙飛びこむ 水の音", "松尾芭蕉: Num velho lago, um sapo pula: o som da água.", "ふるいけや かわずとびこむ みずのおと")]),
  card("Conte as batidas 👏", "Cada kana vale uma batida (きょ, しゃ valem uma só). ふ・る・い・け・や = 5. か・わ・ず・と・び・こ・む = 7. み・ず・の・お・と = 5.", [exJa("ふるいけや", "5"), exJa("かわずとびこむ", "7"), exJa("みずのおと", "5")]),
  card("A palavra da estação: 季語 🌸", "O haiku costuma ter uma palavra que indica a estação: 桜 (primavera), 蛍 (verão), 月 ou 紅葉 (outono), 雪 (inverno).", [exJa("桜", "さくら: primavera"), exJa("蛍", "ほたる: verão"), exJa("雪", "ゆき: inverno")]),
  card("Resumo ⭐", "俳句 = 5-7-5 · 季語 = palavra da estação · mostra um instante da natureza."),
], "Escreva um haiku sobre o seu dia: 5 batidas, 7 batidas, 5 batidas.");

const REVISAO = mixGen(kotowazaGen(KOTOWAZA), jpYojijukugoGen(), rows(KEIGO), rows(KOJI));

const G6_TEXTOS: readonly Texto[] = [
  { titulo: "北海道の 旅", texto: "夏休みに、わたしは 家族と 北海道を 旅行しました。ひろい 草原で 馬に のり、しんせんな 牛乳で つくった アイスクリームを 食べました。夜には 星が とても きれいで、天の川も 見えました。都会では 見られない けしきに かんどうして、また 来たいと 思いました。", perguntas: [
    ["Para onde a narradora viajou?", "Hokkaido", ["Okinawa", "Tóquio", "Kyoto"], "北海道を 旅行しました。"],
    ["O que ela fez na campina?", "andou a cavalo", ["pescou", "esquiou", "jogou beisebol"], "草原で 馬に のり。"],
    ["O que ela comeu?", "sorvete feito de leite fresco", ["pão com queijo", "peixe frito", "arroz doce"], "しんせんな 牛乳で つくった アイスクリーム."],
    ["O que viu à noite?", "estrelas e a Via Láctea", ["fogos de artifício", "a lua cheia só", "nuvens de chuva"], "星 e 天の川."],
    ["Por que ficou emocionada?", "porque a paisagem não se vê na cidade", ["porque estava com sono", "porque comprou lembranças", "porque encontrou amigos"], "都会では 見られない けしき に かんどう."],
  ] },
  { titulo: "ボランティア", texto: "先週の 日曜日、わたしたちの 学校では 町の そうじを しました。ごみを ひろい、花だんに 水を やりました。さいしょは めんどうだと 思いましたが、町の人から 「ありがとう」と 言われて、うれしくなりました。人の ために はたらくことは、自分の 心も あたたかく するのだと 知りました。", perguntas: [
    ["O que a escola fez no domingo?", "limpou a cidade", ["fez uma festa", "viajou", "jogou futebol"], "町の そうじを しました。"],
    ["Como a narradora se sentiu no começo?", "achou trabalhoso", ["achou divertido", "teve medo", "ficou orgulhosa"], "さいしょは めんどうだと 思いました。"],
    ["O que mudou o sentimento dela?", "ouvir os moradores agradecerem", ["ganhar um prêmio", "o fim do trabalho", "a chuva"], "町の人から 「ありがとう」と 言われて、うれしくなりました。"],
    ["Qual é a lição do texto?", "trabalhar pelos outros também aquece o nosso coração", ["limpar é sempre chato", "só adultos devem ajudar", "é melhor ficar em casa"], "人の ために はたらくことは、自分の 心も あたたかく する。"],
  ] },
];
const G6_LER_LESSON = lesson("Você vai ler textos com sentimentos e ideias e resumir a mensagem.", [
  card("A ideia central 🎯", "Em cada texto, procure a ideia principal e a lição. Muitas vezes está perto do final.", [exJa("人の ために はたらく", "trabalhar pelos outros")]),
  card("Mudança de sentimento 🎭", "Veja como o personagem se sentia no começo e como terminou. Palavras como でも (mas), しかし, けれども indicam a virada.", [exJa("でも", "mas"), exJa("さいしょは", "no começo")]),
  card("Resumir 🗒️", "Para resumir: quem, o que aconteceu, qual foi a lição. Use as suas palavras.", [exJa("かんどうして", "emocionada"), exJa("うれしくなりました", "ficou feliz")]),
  card("Resumo ⭐", "Ideia central · mudança de sentimento · resumo com suas palavras."),
], "Resuma em duas frases (em japonês ou português) um texto que você leu esta semana.");

export const KOKU_G6: Record<number, TopicDef[]> = {
  1: [...K6.slice(0, 4), topic("k6_yoji", "四字熟語 (十人十色, 一石二鳥…)", mixGen(jpYojijukugoGen(), rows(YOJI)), YOJI_LESSON)],
  2: [...K6.slice(4, 8), topic("k6_kotowaza", "ことわざ (provérbios)", kotowazaGen(KOTOWAZA), KOTOWAZA_LESSON), topic("k6_haiku", "俳句 e 季語", rows(HAIKU), HAIKU_LESSON)],
  3: [...K6.slice(8), topic("k6_master_review", "Desafio geral de Kokugo", REVISAO, lesson("Você vai revisar provérbios, expressões de quatro kanji, linguagem respeitosa e histórias antigas.", [
    card("O que você aprendeu 🧠", "ことわざ, 四字熟語, 敬語 e 故事成語: quatro jeitos de falar com sabedoria.", [exJa("急がば回れ", "devagar se vai longe"), exJa("七転八起", "nunca desistir"), exJa("矛盾", "contradição")]),
    card("Como revisar 🔁", "Releia as aulas dos tópicos anteriores e faça o Treino Inteligente: ele escolhe o que você mais precisa rever.", []),
    card("Resumo ⭐", "Revisar um pouco todo dia vale mais que muito num dia só."),
  ], "Explique um provérbio e uma expressão de quatro kanji para um adulto.")), topic("k6_ler", "Leitura: 北海道の 旅・ボランティア", leitura(G6_TEXTOS), G6_LER_LESSON)],
};
