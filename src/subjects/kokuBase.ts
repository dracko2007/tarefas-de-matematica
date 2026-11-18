// kokugo.ts — Kokugo（国語）: japonês por série e nível — kana, kanji, gramática e expressões
import { type GenCore, type Rnd, glyph, pickOf } from "../core";

export type JP = readonly [glyph: string, read: string, tip: string];

export const HIRAGANA: readonly JP[] = [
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
export const KATAKANA: readonly JP[] = [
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
  ["ヲ", "wo", "É o katakana da partícula を, lida como 'o'. Quase não aparece em outras palavras."],
  ["ン", "n", "Dois tracinhos soltos: n."]
];
export const KOTOWAZA: readonly JP[] = [
  ["花より団子", "Bolinho antes de flor: o prático vale mais que o bonito.", "Dango (doce) vale mais que flor."],
  ["十人十色", "Dez pessoas, dez gostos: cada um tem sua preferência.", "Variedade de opiniões."],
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

export const JP_ANTONYMS: readonly [string, string, string][] = [
  ["大きい (ookii - grande)", "小さい (chiisai - pequeno)", "ookii ↔ chiisai"],
  ["高い (takai - alto/caro)", "低い (hikui - baixo)", "takai ↔ hikui"],
  ["明るい (akarui - claro)", "暗い (kurai - escuro)", "akarui ↔ kurai"],
  ["始める (hajimeru - começar)", "終える (oeru - terminar algo)", "hajimeru ↔ oeru"],
  ["暑い (atsui - quente)", "寒い (samui - frio)", "atsui ↔ samui"],
  ["強い (tsuyoi - forte)", "弱い (yowai - fraco)", "tsuyoi ↔ yowai"],
  ["近い (chikai - perto)", "遠い (tooi - longe)", "chikai ↔ tooi"],
  ["重い (omoi - pesado)", "軽い (karui - leve)", "omoi ↔ karui"],
  ["早い (hayai - rápido/cedo)", "遅い (osoi - lento/tarde)", "hayai ↔ osoi"]
];

export const JP_PARTICLES: readonly [string, string, string[]][] = [
  ["私 ___ 学校へ行きます (Eu vou para a escola)", "は", ["が", "を", "に"]],
  ["本 ___ 読みます (Ler um livro)", "を", ["は", "に", "で"]],
  ["バス ___ 行きます (Ir de ônibus)", "で", ["を", "に", "は"]],
  ["公園 ___ 友達と会います (Encontrar um amigo no parque)", "で", ["を", "は", "へ"]],
  ["7時 ___ 起きます (Acordar às 7 horas)", "に", ["で", "を", "は"]],
  ["りんご ___ 食べます (Comer uma maçã)", "を", ["は", "に", "で"]],
  ["日本 ___ 行きたいです (Quero ir ao Japão)", "へ", ["を", "は", "で"]],
  ["友達 ___ 話します (Conversar com um amigo)", "と", ["を", "で", "へ"]]
];

export const JP_HIRA_WORDS_1: readonly [string, string, string][] = [
  ["ねこ", "neko", "gato"], ["いぬ", "inu", "cachorro"], ["さかな", "sakana", "peixe"],
  ["はな", "hana", "flor"], ["やま", "yama", "montanha"], ["かわ", "kawa", "rio"],
  ["ほん", "hon", "livro"], ["みず", "mizu", "água"], ["とり", "tori", "pássaro"],
  ["あめ", "ame", "chuva"], ["つき", "tsuki", "lua"], ["ほし", "hoshi", "estrela"],
  ["て", "te", "mão"], ["め", "me", "olho"], ["みみ", "mimi", "orelha"]
];

export const JP_HIRA_WORDS_2: readonly [string, string, string][] = [
  ["ともだち", "tomodachi", "amigo"], ["がっこう", "gakkou", "escola"], ["せんせい", "sensei", "professor"],
  ["ありがとう", "arigatou", "obrigado"], ["おはよう", "ohayou", "bom dia"], ["ごはん", "gohan", "refeição"],
  ["くるま", "kuruma", "carro"], ["でんしゃ", "densha", "trem"], ["じてんしゃ", "jitensha", "bicicleta"],
  ["くだもの", "kudamono", "fruta"], ["やさい", "yasai", "legumes"], ["あたま", "atama", "cabeça"]
];

export const JP_DAKUTEN: readonly JP[] = [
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

export const JP_YOON: readonly JP[] = [
  ["きゃ", "kya", "Som combinado: kya."], ["きゅ", "kyu", "Som combinado: kyu."], ["きょ", "kyo", "Som combinado: kyo."],
  ["しゃ", "sha", "Som combinado: sha."], ["しゅ", "shu", "Som combinado: shu."], ["しょ", "sho", "Som combinado: sho."],
  ["ちゃ", "cha", "Som combinado: cha."], ["ちゅ", "chu", "Som combinado: chu."], ["ちょ", "cho", "Som combinado: cho."],
  ["にゃ", "nya", "Som combinado: nya."], ["にゅ", "nyu", "Som combinado: nyu."], ["にょ", "nyo", "Som combinado: nyo."],
  ["ひゃ", "hya", "Som combinado: hya."], ["ひゅ", "hyu", "Som combinado: hyu."], ["ひょ", "hyo", "Som combinado: hyo."],
  ["みゃ", "mya", "Som combinado: mya."], ["みゅ", "myu", "Som combinado: myu."], ["みょ", "myo", "Som combinado: myo."],
  ["りゃ", "rya", "Som combinado: rya."], ["りゅ", "ryu", "Som combinado: ryu."], ["りょ", "ryo", "Som combinado: ryo."]
];

export const JP_KATA_WORDS: readonly [string, string, string][] = [
  ["パン", "pan", "pão"], ["テレビ", "terebi", "televisão"], ["カメラ", "kamera", "câmera"],
  ["バス", "basu", "ônibus"], ["サッカー", "sakkaa", "futebol"], ["ノート", "nooto", "caderno"],
  ["ジュース", "juusu", "suco"], ["ケーキ", "keeki", "bolo"], ["アイス", "aisu", "sorvete"],
  ["ドア", "doa", "porta"], ["トイレ", "toire", "banheiro"], ["ホテル", "hoteru", "hotel"]
];

export const JP_AISATSU: readonly [string, string, string][] = [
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

export const JP_VERBS: readonly [string, string, string][] = [
  ["食べる", "taberu", "comer"], ["飲む", "nomu", "beber"], ["行く", "iku", "ir"],
  ["来る", "kuru", "vir"], ["見る", "miru", "ver/olhar"], ["聞く", "kiku", "ouvir"],
  ["話す", "hanasu", "falar"], ["書く", "kaku", "escrever"], ["読む", "yomu", "ler"],
  ["寝る", "neru", "dormir"], ["起きる", "okiru", "acordar"], ["遊ぶ", "asobu", "brincar"]
];

export const JP_COUNTERS: readonly [string, string, string[], string][] = [
  ["Como se conta 1 objeto genérico (1 coisa)?", "ひとつ (hitotsu)", ["ふたつ (futatsu)", "みっつ (mittsu)", "よっつ (yottsu)"], "1 coisa = ひとつ (hitotsu)."],
  ["Como se conta 2 objetos genéricos (2 coisas)?", "ふたつ (futatsu)", ["ひとつ (hitotsu)", "みっつ (mittsu)", "よっつ (yottsu)"], "2 coisas = ふたつ (futatsu)."],
  ["Como se conta 3 objetos genéricos (3 coisas)?", "みっつ (mittsu)", ["ひとつ (hitotsu)", "ふたつ (futatsu)", "よっつ (yottsu)"], "3 coisas = みっつ (mittsu)."],
  ["Como se conta 1 pessoa em japonês?", "ひとり (hitori)", ["ふたり (futari)", "さんにん (sannin)", "よにん (yonin)"], "1 pessoa = ひとり (hitori)."],
  ["Como se conta 2 pessoas em japonês?", "ふたり (futari)", ["ひとり (hitori)", "さんにん (sannin)", "よにん (yonin)"], "2 pessoas = ふたり (futari)."],
  ["Como se contam objetos compridos (1 caneta/garrafa)?", "いっぽん (ippon)", ["にほん (nihon)", "さんぼん (sanbon)", "ひとつ (hitotsu)"], "Contador para objetos longos e cilíndricos: 〜本 (hon/pon/bon)."]
];

export const JP_ONOMATOPOEIA: readonly [string, string, string[]][] = [
  ["ドキドキ (doki-doki)", "Coração batendo forte (nervoso ou animado)", ["Com fome", "Brilhando", "Com sono"]],
  ["ワクワク (waku-waku)", "Empolgado e cheio de expectativa", ["Triste e desanimado", "Cansado", "Com raiva"]],
  ["ニコニコ (niko-niko)", "Sorridente e simpático", ["Chorando", "Bravo", "Dormindo"]],
  ["ペコペコ (peko-peko)", "Com muita fome (estômago roncando)", ["Satisfeito", "Com sede", "Forte"]],
  ["ピカピカ (pika-pika)", "Brilhando, limpo e reluzente", ["Escuro", "Sujo", "Quebrado"]],
  ["ワンワン (wan-wan)", "Latido de cachorro", ["Miado de gato", "Canto de pássaro", "Mugido de vaca"]],
  ["ニャーニャー (nyaa-nyaa)", "Miado de gato", ["Latido de cachorro", "Rugido de leão", "Canto de galo"]]
];

export const JP_YOJIJUKUGO: readonly [string, string, string[], string][] = [
  ["十人十色 (じゅうにんといろ)", "Dez pessoas, dez gostos: cada um tem sua preferência.", ["Todos são iguais", "Trabalho em equipe", "Apressado"], "十人十色: diversidade e individualidade."],
  ["一石二鳥 (いっせきにちょう)", "Uma pedra, dois pássaros: resolver dois problemas de uma vez só.", ["Perder duas chances", "Cometer dois erros", "Fazer devagar"], "一石二鳥: como 'matar dois coelhos numa cajadada só'."],
  ["日進月歩 (にっしんげっぽ)", "Avanço rápido, progresso diário e constante.", ["Ficar parado no tempo", "Retroceder sempre", "Descansar muito"], "日進月歩: progresso rápido e contínuo."],
  ["一生懸命 (いっしょうけんめい)", "Dar o seu melhor com todas as forças e dedicação.", ["Fazer com preguiça", "Desistir no meio", "Sem vontade"], "一生懸命: dedicação máxima e esforço."]
];

/* ---------------- geradores adaptativos de texto ---------------- */

export function jpReadGen(pairs: readonly JP[]): (r: Rnd, tier?: number) => GenCore {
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

export function jpHiraWordsGen(words: readonly [string, string, string][]): (r: Rnd, tier?: number) => GenCore {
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

export function jpKataWordsGen(): (r: Rnd, tier?: number) => GenCore {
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

export function jpAisatsuGen(): (r: Rnd, tier?: number) => GenCore {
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

export function jpVerbsGen(): (r: Rnd, tier?: number) => GenCore {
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

export function jpAntonymsGen(): (r: Rnd, tier?: number) => GenCore {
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

export function jpParticlesGen(): (r: Rnd, tier?: number) => GenCore {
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

export function jpCountersGen(): (r: Rnd, tier?: number) => GenCore {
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

export function jpOnomatopoeiaGen(): (r: Rnd, tier?: number) => GenCore {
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

export function jpYojijukugoGen(): (r: Rnd, tier?: number) => GenCore {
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

export function kotowazaGen(pairs: readonly JP[]): (r: Rnd, tier?: number) => GenCore {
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
