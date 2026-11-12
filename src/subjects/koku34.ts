// koku34.ts — Kokugo: 3º ano (200 kanji, rōmaji, こそあど, 音読み・訓読み, leitura) e 4º ano (202 kanji, 部首, 慣用句, 送りがな, verbos, leitura)
import type { TopicDef } from "../core";
import { card, lesson, topic } from "./ingles";
import { JP_VERBS, jpVerbsGen } from "./kokuBase";
import { KANJI_G3, KANJI_G4 } from "./kanji_g34";
import { exJa, kanjiTopics, wordsLesson } from "./kokuKit";
import { type Row, type Texto, leitura, rows } from "./portKit";

const K3 = kanjiTopics(3, KANJI_G3);
const K4 = kanjiTopics(4, KANJI_G4);

/* ======================= 3º ano ======================= */

const ROMAJI: readonly Row[] = [
  ["Como se escreve <b>さくら</b> em rōmaji?", "sakura", ["sakuro", "sakula", "zakura"], "さ=sa, く=ku, ら=ra: sakura (cerejeira)."],
  ["Como se escreve <b>やま</b> em rōmaji?", "yama", ["yamo", "jama", "iama"], "や=ya, ま=ma: yama (montanha)."],
  ["Como se escreve <b>ねこ</b> em rōmaji?", "neko", ["nako", "nekko", "meko"], "ね=ne, こ=ko: neko (gato)."],
  ["Como se escreve <b>たまご</b> em rōmaji?", "tamago", ["tamaga", "damago", "tamagu"], "た=ta, ま=ma, ご=go: tamago (ovo)."],
  ["Como se escreve <b>ほん</b> em rōmaji?", "hon", ["hom", "honn", "hno"], "ほ=ho, ん=n: hon (livro)."],
  ["Como se escreve <b>くるま</b> em rōmaji?", "kuruma", ["kurume", "guruma", "kuluma"], "く=ku, る=ru, ま=ma: kuruma (carro)."],
  ["Como se escreve <b>いぬ</b> em rōmaji?", "inu", ["ine", "unu", "inuu"], "い=i, ぬ=nu: inu (cachorro)."],
  ["Como se escreve <b>うみ</b> em rōmaji?", "umi", ["umo", "unni", "umm"], "う=u, み=mi: umi (mar)."],
  ["Como se escreve <b>きって</b> em rōmaji?", "kitte", ["kite", "kitto", "kiute"], "O っ dobra a consoante: ki-t-te."],
  ["Como se escreve <b>がっこう</b> em rōmaji?", "gakkou", ["gakou", "gatkou", "gakkuu"], "が・っ・こ・う: ga-k-ko-u (o っ dobra o k)."],
  ["Na escrita comum em rōmaji, um nome de pessoa se escreve…", "com a primeira letra de cada nome em maiúscula", ["tudo em minúscula", "sem vogais", "só com números"], "Nomes próprios começam com maiúscula: Yamada Taro."],
  ["Rōmaji significa…", "escrever o japonês com letras do alfabeto latino", ["escrever o japonês com kanji", "escrever o japonês só com katakana", "um tipo de poema"], "ローマ字 = letras romanas (o alfabeto que usamos no português)."],
];
const ROMAJI_LESSON = lesson("Você vai ler e escrever japonês com as letras do nosso alfabeto: o ローマ字.", [
  card("O que é ローマ字? 🔤", "ローマ字 (rōmaji) é a escrita do japonês com o alfabeto latino, o mesmo do português. Ela aparece em placas de estação, passaportes, computadores e celulares.", [exJa("ローマ字", "rōmaji"), exJa("さくら", "sakura")]),
  card("Leia como em português, com cuidado 👂", "As vogais são a, i, u, e, o. Cada consoante + vogal forma uma sílaba: ka, ki, ku, ke, ko. O g é sempre duro (ga), o s tem som de s.", [exJa("やま", "yama"), exJa("ねこ", "neko"), exJa("くるま", "kuruma")]),
  card("Regras especiais ⚙️", "ん se escreve n. O っ dobra a consoante seguinte (きって = kitte). Nomes começam com maiúscula (Yamada).", [exJa("きって", "kitte"), exJa("がっこう", "gakkou"), exJa("ほん", "hon")]),
  card("Dois sistemas: Hepburn e Kunrei ℹ️", "Na escola japonesa (3º ano) ensina-se o sistema kunrei-shiki (si, ti, tu, hu, zi). O sistema Hepburn (shi, chi, tsu, fu, ji), mais parecido com a pronúncia, é o de passaportes e placas. Este aplicativo usa Hepburn nas dicas de leitura.", [exJa("し", "si (kunrei) / shi (Hepburn)"), exJa("つ", "tu (kunrei) / tsu (Hepburn)")]),
  card("Resumo ⭐", "ローマ字 = japonês em letras latinas · ん = n · っ dobra a consoante · nomes com maiúscula."),
], "Escreva o seu nome e o de sua família em ローマ字 e depois em hiragana.");

const KOSOADO: readonly Row[] = [
  ["Qual palavra indica algo <b>perto de mim</b> (na minha mão)?", "これ", ["それ", "あれ", "どれ"], "これ = isto (perto de quem fala)."],
  ["Qual palavra indica algo <b>perto de você</b> (de quem ouve)?", "それ", ["これ", "あれ", "どれ"], "それ = isso (perto de quem ouve)."],
  ["Qual palavra indica algo <b>longe dos dois</b>?", "あれ", ["これ", "それ", "どれ"], "あれ = aquilo."],
  ["Qual palavra pergunta <b>qual</b> (entre vários)?", "どれ", ["これ", "それ", "あれ"], "どれ = qual?"],
  ["Qual palavra indica <b>este lugar</b>, perto de mim?", "ここ", ["そこ", "あそこ", "どこ"], "ここ = aqui."],
  ["Qual palavra indica <b>lá longe</b>?", "あそこ", ["ここ", "そこ", "どこ"], "あそこ = lá."],
  ["Qual palavra pergunta <b>onde</b>?", "どこ", ["ここ", "そこ", "あそこ"], "どこ = onde?"],
  ["Complete: <b>___は わたしの ほんです。</b> (na minha mão)", "これ", ["それ", "あれ", "どれ"], "Perto de quem fala: これ."],
  ["Complete: <b>___は なんですか。</b> (um objeto lá longe)", "あれ", ["これ", "それ", "ここ"], "Longe de todos: あれ."],
  ["Complete: <b>トイレは ___ですか。</b> (perguntando o lugar)", "どこ", ["ここ", "これ", "どれ"], "Perguntar o lugar: どこ."],
  ["Palavras como これ, それ, あれ, どれ chamam-se…", "こそあど言葉", ["反対の言葉", "四字熟語", "ことわざ"], "Formam o grupo こ・そ・あ・ど."],
];
const KOSOADO_LESSON = lesson("Você vai apontar e perguntar com as palavras こそあど: これ, それ, あれ, どれ.", [
  card("Quatro famílias de palavras 🧭", "Em japonês, as palavras de apontar começam com こ (perto de mim), そ (perto de você), あ (longe dos dois) e ど (pergunta).", [exJa("これ", "isto"), exJa("それ", "isso"), exJa("あれ", "aquilo"), exJa("どれ", "qual?")]),
  card("Para lugares 📍", "ここ (aqui), そこ (aí), あそこ (lá), どこ (onde).", [exJa("ここ", "aqui"), exJa("そこ", "aí"), exJa("あそこ", "lá"), exJa("どこ", "onde")]),
  card("Em frases 💬", "これは ほんです。 あれは なんですか。 トイレは どこですか。", [exJa("これは ほんです。", "Isto é um livro."), exJa("あれは なんですか。", "O que é aquilo?"), exJa("トイレは どこですか。", "Onde fica o banheiro?")]),
  card("Resumo ⭐", "こ perto de mim · そ perto de você · あ longe · ど pergunta."),
], "Aponte objetos pela casa e diga: これは ___ です。 あれは なんですか。");

const ONKUN: readonly Row[] = [
  ["Qual é a leitura <b>kun</b> (japonesa) de <b>山</b>?", "やま", ["サン", "セン", "ガク"], "山: kun やま, on サン."],
  ["Qual é a leitura <b>on</b> (chinesa) de <b>山</b>?", "サン", ["やま", "かわ", "うみ"], "山: on サン (como em 富士山, ふじさん)."],
  ["Qual é a leitura <b>kun</b> de <b>水</b>?", "みず", ["スイ", "ミ", "ス"], "水: kun みず, on スイ."],
  ["Qual é a leitura <b>on</b> de <b>水</b>?", "スイ", ["みず", "ひ", "き"], "水: on スイ (como em 水曜日, すいようび)."],
  ["Qual é a leitura <b>kun</b> de <b>火</b>?", "ひ", ["カ", "ふ", "ぼ"], "火: kun ひ, on カ."],
  ["Qual é a leitura <b>on</b> de <b>月</b>?", "ゲツ", ["つき", "ゲン", "サン"], "月: on ゲツ (月曜日 = げつようび); kun つき."],
  ["Qual é a leitura <b>on</b> de <b>人</b>?", "ジン", ["ひと", "サン", "スイ"], "人: kun ひと, on ジン (日本人, にほんじん)."],
  ["A leitura <b>on</b> se escreve em…", "katakana", ["hiragana", "romaji", "números"], "On'yomi: katakana nos dicionários de kanji."],
  ["A leitura <b>kun</b> se escreve em…", "hiragana", ["katakana", "romaji", "números"], "Kun'yomi: hiragana."],
  ["Quando um kanji aparece sozinho, geralmente usamos a leitura…", "kun", ["on", "nenhuma", "em inglês"], "Kanji sozinho: kun. Ex.: 山 (やま)."],
  ["Em palavras com vários kanji, como <b>学校</b>, geralmente usamos a leitura…", "on", ["kun", "nenhuma", "em inglês"], "学校 (がっこう): leituras on."],
];
const ONKUN_LESSON = lesson("Você vai distinguir as duas leituras dos kanji: 音読み (on) e 訓読み (kun).", [
  card("Duas leituras para o mesmo kanji ✌️", "A maioria dos kanji tem leitura on (音読み, de origem chinesa) e leitura kun (訓読み, japonesa).", [exJa("山", "kun: やま · on: サン", "やま"), exJa("水", "kun: みず · on: スイ", "みず")]),
  card("Como saber qual usar? 🧭", "Kanji sozinho (ou com okurigana): geralmente kun. Palavras com vários kanji: geralmente on.", [exJa("山", "やま (sozinho)"), exJa("富士山", "ふじさん (palavra composta)"), exJa("水曜日", "すいようび")]),
  card("Em que escrever? ✏️", "Nos dicionários de kanji, on vai em katakana e kun em hiragana.", [exJa("サン", "on'yomi de 山"), exJa("やま", "kun'yomi de 山")]),
  card("Resumo ⭐", "on = chinesa, katakana, palavras compostas · kun = japonesa, hiragana, kanji sozinho."),
], "Escolha dez kanji e escreva as duas leituras e uma palavra para cada uma.");

const G3_TEXTOS: readonly Texto[] = [
  { titulo: "こうえんで", texto: "きのうは にちようびでした。わたしは かぞくと こうえんへ いきました。こうえんには おおきな きが あります。わたしたちは きの したで おべんとうを たべました。おとうとは ボールで あそびました。たのしい いちにちでした。", perguntas: [
    ["Em que dia foi o passeio?", "no domingo (にちようび)", ["na segunda (げつようび)", "no sábado (どようび)", "na sexta (きんようび)"], "O texto diz: きのうは にちようびでした。"],
    ["Com quem a narradora foi ao parque?", "com a família", ["com amigos", "sozinha", "com a professora"], "O texto diz: かぞくと こうえんへ いきました。"],
    ["O que havia no parque?", "uma árvore grande", ["um lago grande", "uma casa grande", "um barco"], "O texto diz: おおきな きが あります。"],
    ["Onde eles comeram o lanche?", "debaixo da árvore", ["no banco", "no carro", "em casa"], "O texto diz: きの したで おべんとうを たべました。"],
    ["Com que o irmão menor brincou?", "com uma bola", ["com uma pipa", "com um cachorro", "com um carrinho"], "O texto diz: おとうとは ボールで あそびました。"],
  ] },
  { titulo: "あさの じゅんび", texto: "わたしは まいあさ ろくじに おきます。かおを あらって、はを みがきます。あさごはんは パンと たまごです。しちじはんに いえを でて、バスで がっこうへ いきます。", perguntas: [
    ["A que horas ela acorda?", "às seis", ["às sete", "às cinco", "às oito"], "ろくじ = 6 horas."],
    ["O que ela come no café da manhã?", "pão e ovo", ["arroz e peixe", "só leite", "bolo e suco"], "あさごはんは パンと たまご."],
    ["A que horas ela sai de casa?", "às sete e meia", ["às seis", "às sete", "às oito"], "しちじはん = 7h30."],
    ["Como ela vai para a escola?", "de ônibus", ["a pé", "de bicicleta", "de carro"], "バスで がっこうへ いきます。"],
  ] },
];
const G3_LER_LESSON = lesson("Você vai ler textos curtos em japonês e responder sobre eles.", [
  card("Leia frase por frase 📖", "Leia uma frase de cada vez. Em japonês, o verbo vem no fim da frase: ache primeiro quem faz e depois o que faz.", [exJa("わたしは かぞくと こうえんへ いきました。", "Eu fui ao parque com a família.")]),
  card("Pistas na frase 🔍", "As partículas ajudam: は mostra o tema, を o objeto, へ/に o destino, で o lugar da ação, と com quem.", [exJa("きの したで おべんとうを たべました。", "Comemos o lanche debaixo da árvore.")]),
  card("Horas e dias 🕒", "ろくじ = 6h, しちじ = 7h, はん = e meia. にちようび = domingo.", [exJa("ろくじ", "6 horas"), exJa("しちじはん", "7h30"), exJa("にちようび", "domingo")]),
  card("Resumo ⭐", "Leia por frases · ache quem, onde, quando · use as partículas como pista."),
], "Leia um trecho em voz alta e conte o que entendeu em português.");

export const KOKU_G3: Record<number, TopicDef[]> = {
  1: [...K3.slice(0, 4), topic("k3_romaji", "ローマ字 (japonês em letras)", rows(ROMAJI), ROMAJI_LESSON)],
  2: [...K3.slice(4, 8), topic("k3_kosoado", "こそあど言葉 (これ, それ, あれ, どれ)", rows(KOSOADO), KOSOADO_LESSON)],
  3: [...K3.slice(8), topic("k3_onkun", "音読み e 訓読み", rows(ONKUN), ONKUN_LESSON), topic("k3_ler", "Leitura: こうえんで・あさの じゅんび", leitura(G3_TEXTOS), G3_LER_LESSON)],
};

/* ======================= 4º ano ======================= */

const BUSHU: readonly Row[] = [
  ["Qual kanji tem o radical <b>氵</b> (さんずい, água)?", "海", ["林", "花", "村"], "海 (mar) tem 氵: relacionado com água."],
  ["Qual kanji tem o radical <b>木</b> (きへん, árvore)?", "村", ["海", "話", "泳"], "村 (vila) tem 木 à esquerda."],
  ["Qual kanji tem o radical <b>言</b> (ごんべん, fala)?", "話", ["海", "村", "花"], "話 (falar) tem 言: relacionado com palavras."],
  ["Qual kanji tem o radical <b>辶</b> (しんにょう, caminho)?", "道", ["海", "話", "村"], "道 (caminho) tem 辶."],
  ["Qual kanji tem o radical <b>艹</b> (くさかんむり, plantas)?", "花", ["海", "話", "村"], "花 (flor) tem 艹 no alto."],
  ["Qual kanji tem o radical <b>亻</b> (にんべん, pessoa)?", "休", ["海", "話", "花"], "休 (descansar): uma pessoa 亻 junto a uma árvore."],
  ["Qual é o radical de <b>池</b> (lago)?", "氵(さんずい)", ["木(きへん)", "言(ごんべん)", "艹(くさかんむり)"], "池 é água: radical 氵."],
  ["Qual é o radical de <b>読</b> (ler)?", "言(ごんべん)", ["氵(さんずい)", "木(きへん)", "辶(しんにょう)"], "読 tem 言: relacionado com palavras."],
  ["Qual é o radical de <b>林</b> (bosque)?", "木(き)", ["氵(さんずい)", "言(ごんべん)", "艹(くさかんむり)"], "林 tem duas árvores 木."],
  ["Para que serve o radical (部首) de um kanji?", "dá uma pista do significado e ajuda a procurar no dicionário", ["indica a leitura on", "indica o número de traços", "indica a estação do ano"], "O radical agrupa kanji de sentido relacionado e organiza o 漢字辞典."],
];
const BUSHU_LESSON = lesson("Você vai reconhecer os radicais (部首), as peças que formam os kanji.", [
  card("Kanji são feitos de peças 🧩", "Muitos kanji têm uma parte que indica o tema: o radical (部首). Ele ajuda a adivinhar o sentido e a procurar no dicionário.", [exJa("海", "mar: radical 氵 (água)"), exJa("話", "falar: radical 言 (fala)")]),
  card("Radicais comuns 🔍", "氵 água (海, 池, 泳) · 木 árvore (林, 村, 校) · 言 fala (話, 読, 語) · 辶 caminho (道, 近, 通) · 艹 plantas (花, 草, 茶) · 亻 pessoa (休, 体, 作).", [exJa("海"), exJa("林"), exJa("話"), exJa("道"), exJa("花"), exJa("休")]),
  card("Usando o dicionário de kanji 📚", "Para procurar um kanji que você não conhece: ache o radical, conte os traços que sobram e procure na lista.", [exJa("漢字辞典", "dicionário de kanji")]),
  card("Resumo ⭐", "Radical = pista de significado · 氵água, 木árvore, 言fala, 辶caminho, 艹planta, 亻pessoa."),
], "Procure em casa dez kanji e descubra o radical de cada um.");

const KANYOUKU: readonly Row[] = [
  ["O que significa <b>手が足りない</b>?", "falta gente para ajudar", ["ter mãos pequenas", "não ter pés", "estar cansado"], "手が足りない: faltam pessoas para o trabalho."],
  ["O que significa <b>顔が広い</b>?", "conhecer muita gente", ["ter o rosto grande", "ser vaidoso", "ser tímido"], "顔が広い: ter muitos conhecidos."],
  ["O que significa <b>耳が痛い</b>?", "ouvir algo verdadeiro e incômodo", ["ter dor de ouvido", "não ouvir bem", "ouvir uma música alta"], "耳が痛い: a crítica é verdadeira e dói ouvir."],
  ["O que significa <b>目が高い</b>?", "ter bom olho para julgar coisas boas", ["ser muito alto", "ter olhos grandes", "olhar para cima"], "目が高い: saber reconhecer qualidade."],
  ["O que significa <b>口が重い</b>?", "falar pouco", ["ter a boca pesada de verdade", "comer demais", "falar muito alto"], "口が重い: ser calado, não gostar de falar."],
  ["O que significa <b>足を引っぱる</b>?", "atrapalhar os outros", ["puxar o pé de alguém", "caminhar devagar", "ajudar alguém"], "足を引っぱる: atrapalhar quem está tentando."],
  ["O que significa <b>猫の手も借りたい</b>?", "estar muito ocupado", ["gostar de gatos", "querer um gato", "estar com preguiça"], "Tão ocupado que aceitaria até a pata de um gato."],
  ["O que significa <b>腹が立つ</b>?", "ficar com raiva", ["ficar com fome", "ficar com sono", "ficar feliz"], "腹が立つ: sentir raiva."],
  ["O que significa <b>鼻が高い</b>?", "sentir orgulho", ["ter o nariz grande", "ser mentiroso", "estar resfriado"], "鼻が高い: ter orgulho de algo ou alguém."],
  ["O que são 慣用句?", "expressões cujo sentido não é a soma das palavras", ["palavras de quatro kanji", "poemas de 17 sílabas", "nomes de lugares"], "慣用句 (かんようく) = expressões idiomáticas."],
];
const KANYOUKU_LESSON = lesson("Você vai entender expressões do japonês cujo sentido vai além das palavras: as 慣用句.", [
  card("Expressões com partes do corpo 🙋", "Muitas 慣用句 usam partes do corpo: 手 (mão), 顔 (rosto), 耳 (orelha), 目 (olho), 口 (boca), 鼻 (nariz), 足 (pé).", [exJa("手が足りない", "falta gente"), exJa("顔が広い", "conhecer muita gente"), exJa("鼻が高い", "ter orgulho")]),
  card("Mais expressões 💬", "耳が痛い: ouvir algo incômodo e verdadeiro. 目が高い: ter bom gosto. 口が重い: falar pouco. 足を引っぱる: atrapalhar.", [exJa("耳が痛い"), exJa("目が高い"), exJa("口が重い"), exJa("足を引っぱる")]),
  card("Cuidado com o sentido literal ⚠️", "Ninguém tem o rosto largo de verdade: 顔が広い quer dizer conhecer muita gente. Aprenda o sentido da expressão inteira.", [exJa("猫の手も借りたい", "estar muito ocupado")]),
  card("Resumo ⭐", "慣用句 = expressão fixa com sentido próprio · muitas usam o corpo."),
], "Use uma 慣用句 por dia e explique o que ela quer dizer.");

const OKURI: readonly Row[] = [
  ["Como se escreve 'comer'?", "食べる", ["食る", "食べべる", "食ぺる"], "食 + べる: o okurigana べる mostra a leitura たべる."],
  ["Como se escreve 'ir'?", "行く", ["行", "行ぐ", "行こ"], "行 + く: いく."],
  ["Como se escreve 'escrever'?", "書く", ["書", "書ぐ", "書こ"], "書 + く: かく."],
  ["Como se escreve 'falar'?", "話す", ["話", "話ず", "話そ"], "話 + す: はなす."],
  ["Como se escreve 'divertido'?", "楽しい", ["楽い", "楽ししい", "楽しぃ"], "楽 + しい: たのしい."],
  ["Como se escreve 'novo'?", "新しい", ["新い", "新ししい", "新しぃ"], "新 + しい: あたらしい."],
  ["Como se escreve 'grande'?", "大きい", ["大い", "大きき", "大ぎい"], "大 + きい: おおきい."],
  ["Como se escreve 'pequeno'?", "小さい", ["小い", "小ささい", "小ざい"], "小 + さい: ちいさい."],
  ["Okurigana (送りがな) são…", "os kana que vêm depois do kanji", ["os kana que vêm antes do kanji", "os traços do kanji", "as leituras on"], "Os kana depois do kanji (べる, く, しい…) completam a palavra."],
  ["Para que servem os okurigana?", "mostrar a conjugação e ajudar a ler", ["indicar o número de traços", "indicar a estação", "substituir o kanji"], "Eles mostram a forma do verbo ou adjetivo e esclarecem a leitura."],
];
const OKURI_LESSON = lesson("Você vai escrever verbos e adjetivos com os kana certos depois do kanji: 送りがな.", [
  card("Kanji + kana 🧩", "Verbos e adjetivos têm uma parte em kanji e uma parte em hiragana: 食べる, 行く, 新しい. A parte em hiragana é o 送りがな.", [exJa("食べる", "comer"), exJa("行く", "ir"), exJa("新しい", "novo")]),
  card("Por que existem? 🤔", "O okurigana mostra a conjugação (食べる, 食べた, 食べない) e evita confusão de leitura: 大きい (おおきい) × 大 (だい).", [exJa("食べた", "comeu"), exJa("食べない", "não come")]),
  card("Cuidado ao escrever ✏️", "Escreva todos os kana depois do kanji: 楽しい, não 楽い. Em caso de dúvida, confira no dicionário.", [exJa("楽しい", "divertido"), exJa("小さい", "pequeno")]),
  card("Resumo ⭐", "送りがな = hiragana depois do kanji · mostra a conjugação · escreva-os completos."),
], "Escreva dez verbos e adjetivos com os okurigana corretos.");

const VERBOS_LESSON = wordsLesson("Verbos do dia a dia", JP_VERBS, "Os verbos em japonês terminam em う, く, ぐ, す, つ, ぬ, ぶ, む ou る na forma do dicionário.", "Use um verbo novo por dia: 食べる, 飲む, 行く, 見る…");

const G4_TEXTOS: readonly Texto[] = [
  { titulo: "花を そだてよう", texto: "ことし、わたしの クラスは 学校の にわで 花を そだてました。毎日 水を やって、はっぱが でるのを たのしみにしていました。二か月後、きれいな 黄色い 花が さきました。クラスの みんなは よろこんで、先生と いっしょに しゃしんを とりました。", perguntas: [
    ["O que a turma cultivou?", "flores", ["legumes", "árvores grandes", "arroz"], "O texto diz: 花を そだてました。"],
    ["Como a turma cuidou das plantas?", "regando todos os dias", ["só uma vez por semana", "com adubo caro", "levando-as para casa"], "O texto diz: 毎日 水を やって。"],
    ["Quanto tempo depois as flores desabrocharam?", "dois meses", ["dois dias", "dois anos", "um mês"], "二か月後 = depois de dois meses."],
    ["De que cor eram as flores?", "amarelas", ["vermelhas", "brancas", "azuis"], "黄色い = amarelo."],
    ["O que fizeram no final?", "tiraram uma foto com a professora", ["fizeram uma festa", "colheram as flores", "foram ao parque"], "先生と いっしょに しゃしんを とりました。"],
  ] },
  { titulo: "図書館", texto: "わたしの 町には 大きな 図書館が あります。毎しゅうの 土曜日に、わたしは そこで 本を かります。さいきん、おもしろい 絵本を 見つけました。それは 海の どうぶつの おはなしです。となりの へやで 読んで、家に 帰ってから 母に はなしました。", perguntas: [
    ["Quando a narradora vai à biblioteca?", "todo sábado", ["todo domingo", "todo dia", "uma vez por ano"], "毎しゅうの 土曜日 = todos os sábados."],
    ["O que ela faz lá?", "pega livros emprestados", ["come o lanche", "brinca com amigos", "faz a lição de casa"], "本を かります = pega livros emprestados."],
    ["Sobre o que é o livro que achou?", "animais do mar", ["animais da floresta", "carros", "comida"], "海の どうぶつの おはなし."],
    ["O que ela fez em casa?", "contou a história para a mãe", ["leu o livro de novo", "dormiu", "devolveu o livro"], "母に はなしました。"],
  ] },
];
const G4_LER_LESSON = lesson("Você vai ler textos com kanji e entender a ordem dos acontecimentos.", [
  card("Kanji nos textos 📖", "No 4º ano os textos têm mais kanji. Se não souber um kanji, use o contexto e o radical para tentar entender.", [exJa("毎日 水を やって", "regando todo dia")]),
  card("Palavras de tempo ⏳", "毎日 (todo dia), 毎しゅう (toda semana), 二か月後 (dois meses depois), さいきん (recentemente).", [exJa("毎日", "todo dia"), exJa("二か月後", "dois meses depois"), exJa("さいきん", "recentemente")]),
  card("Ordem dos fatos 🔢", "Ache o que aconteceu primeiro, depois e no final. Palavras como それから, 後, ついに ajudam.", [exJa("それから", "depois disso"), exJa("ついに", "finalmente")]),
  card("Resumo ⭐", "Use o contexto para os kanji difíceis · palavras de tempo · ordem dos fatos."),
], "Leia um trecho de um livro infantil japonês e conte a ordem dos fatos.");

export const KOKU_G4: Record<number, TopicDef[]> = {
  1: [...K4.slice(0, 4), topic("k4_bushu", "部首 (radicais dos kanji)", rows(BUSHU), BUSHU_LESSON)],
  2: [...K4.slice(4, 8), topic("k4_kanyouku", "慣用句 (expressões)", rows(KANYOUKU), KANYOUKU_LESSON), topic("k4_verbs", "Verbos do dia a dia (食べる, 飲む, 行く)", jpVerbsGen(), VERBOS_LESSON)],
  3: [...K4.slice(8), topic("k4_okuri", "送りがな", rows(OKURI), OKURI_LESSON), topic("k4_ler", "Leitura: 花を そだてよう・図書館", leitura(G4_TEXTOS), G4_LER_LESSON)],
};
