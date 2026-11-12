// ingles2.ts — Inglês: nível 3 do 1º ano e o 2º ano inteiro (comida, roupas, tempo, verbo to be, gostar, números até 100, dias e meses)
import { type GenCore, type Rnd, type TopicDef, mixGen, pickOf } from "../core";
import {
  type Fill, type Item, type Word, EN, PT, bankGen, card, dialog, enStep, ex, fillGen, lesson, numWord,
  qEE, qEP, qPE, readGen, tbl, tiles, topic, vocabGen,
} from "./ingles";

/* ======================= 1º ano — nível 3 ======================= */

const G1_TALK = readGen([
  {
    title: "Mia and Ken",
    text: dialog([["Mia", "Hi! My name is Mia."], ["Ken", "Hello, Mia! I'm Ken."], ["Mia", "How old are you, Ken?"], ["Ken", "I'm seven. And you?"], ["Mia", "I'm six. Nice to meet you!"], ["Ken", "Nice to meet you, too!"]]),
    qs: [
      { q: "Qual é o nome do menino?", a: "Ken", w: ["Mia", "Tom", "Ana"], why: "O menino diz: I'm Ken. = Eu sou o Ken.", qLang: PT },
      { q: "Quantos anos a Mia tem?", a: "six", w: ["seven", "five", "eight"], why: "A Mia diz: I'm six. = Tenho seis anos.", qLang: PT },
      { q: "Quantos anos o Ken tem?", a: "seven", w: ["six", "eight", "nine"], why: "O Ken diz: I'm seven. = Tenho sete anos.", qLang: PT },
      { q: "What does Ken say to Mia?", a: "Nice to meet you, too!", w: ["Good night!", "Goodbye!", "Sorry!"], why: "No final, Ken responde: Nice to meet you, too!" },
    ],
  },
  {
    title: "A good morning",
    text: dialog([["Mom", "Good morning, Leo!"], ["Leo", "Good morning, Mom!"], ["Mom", "Here is your milk."], ["Leo", "Thank you!"], ["Mom", "You're welcome!"]]),
    qs: [
      { q: "O que o Leo bebe?", a: "milk", w: ["juice", "water", "tea"], why: "A mãe diz: Here is your milk. = Aqui está o seu leite.", qLang: PT },
      { q: "What does Mom say after Leo says “Thank you”?", a: "You're welcome!", w: ["Goodbye!", "Good night!", "Sorry!"], why: "Quando alguém agradece, respondemos You're welcome! = De nada!" },
      { q: "É de manhã ou de noite?", a: "de manhã", w: ["de noite", "de tarde", "na hora de dormir"], why: "Eles dizem Good morning, que é bom dia.", qLang: PT, aLang: PT },
    ],
  },
  {
    title: "At school",
    text: dialog([["Teacher", "Hello, class!"], ["Kids", "Hello, teacher!"], ["Teacher", "Open your books, please."], ["Kids", "OK!"]]),
    qs: [
      { q: "O que a professora pede?", a: "Open your books.", w: ["Close your bags.", "Sing a song.", "Go home."], why: "A professora diz: Open your books, please. = Abram os livros, por favor." },
      { q: "Qual palavra mágica a professora usa?", a: "please", w: ["sorry", "goodbye", "hello"], why: "Please = por favor.", qLang: PT },
    ],
  },
]);

const G1_TALK_LESSON = lesson("Você vai ler conversas curtas em inglês e entender quem fala, o que pede e o que responde.", [
  card("Ler também é ouvir 👂", "Vamos ler conversas pequenas. Cada pessoa tem um nome antes dos dois pontos. Toque nas frases e repita.", [
    ex("Hi! My name is Mia.", "Oi! Meu nome é Mia."), ex("Here is your milk.", "Aqui está o seu leite."), ex("Open your books, please.", "Abram os livros, por favor."),
  ]),
  card("Como entender uma conversa 🔎", "Faça 3 perguntas: quem está falando? O que ela quer? O que a outra pessoa responde? Procure palavras que você já sabe!"),
  card("Vamos fazer juntos 🤝", "Mia diz: How old are you? Ken diz: I'm seven. Quantos anos o Ken tem? Sete!", [ex("How old are you?", "Quantos anos você tem?"), ex("I'm seven.", "Tenho sete anos.")]),
  card("Resumo ⭐", "Leia devagar, ache as palavras conhecidas e responda: quem, o quê, quanto."),
], "Leia a conversa em voz alta com um adulto: cada um faz um personagem.");

const G1_REV_ITEMS: readonly Item[] = [
  qPE("Como se diz: gato?", "cat", ["dog", "bird", "fish"], "Gato em inglês é cat."),
  qPE("Como se diz: cachorro?", "dog", ["cat", "pig", "cow"], "Cachorro em inglês é dog."),
  qPE("Como se diz: mãe?", "mother", ["father", "sister", "brother"], "Mãe em inglês é mother (ou mom)."),
  qPE("Como se diz: azul?", "blue", ["red", "green", "yellow"], "Azul em inglês é blue."),
  qPE("Como se diz: vermelho?", "red", ["blue", "pink", "black"], "Vermelho em inglês é red."),
  qPE("Como se diz: olho?", "eye", ["ear", "nose", "hand"], "Olho em inglês é eye."),
  qPE("Como se diz: livro?", "book", ["bag", "pen", "chair"], "Livro em inglês é book."),
  qPE("Como se diz: obrigado?", "thank you", ["sorry", "please", "goodbye"], "Obrigado em inglês é thank you."),
  qPE("Como se diz: bom dia?", "good morning", ["good night", "goodbye", "good evening"], "Bom dia em inglês é good morning."),
  qEP("O que quer dizer five?", "cinco", ["quatro", "seis", "três"], enStep("five = 5"), { say: "five" }),
  qEP("O que quer dizer nine?", "nove", ["oito", "dez", "sete"], enStep("nine = 9"), { say: "nine" }),
  qEP("O que quer dizer sister?", "irmã", ["irmão", "mãe", "avó"], enStep("sister = irmã"), { say: "sister" }),
];
const G1_REV_LESSON = lesson("Você vai relembrar tudo do 1º ano: cumprimentos, letras, números, cores, animais, família, corpo e objetos.", [
  card("Cumprimentos 👋", "Hello, Goodbye, Please, Thank you, Sorry.", [ex("Hello!", "Olá!"), ex("Thank you!", "Obrigado!"), ex("Sorry!", "Desculpa!")]),
  card("Palavras do dia a dia 🧸", "Animais, cores, família, corpo e objetos da escola.", [ex("cat", "gato"), ex("blue", "azul"), ex("mother", "mãe"), ex("book", "livro")]),
  card("Números 🔢", "De um a dez: one, two, three, four, five, six, seven, eight, nine, ten.", [ex("one, two, three", "um, dois, três"), ex("seven, eight, nine, ten", "sete, oito, nove, dez")]),
  card("Resumo ⭐", "Revisar um pouquinho por dia faz você lembrar para sempre!"),
], "Cole cartões com palavras nas coisas da casa: door, table, bed…");

export const ENGL_G1_L3: TopicDef[] = [
  topic("en1_talk", "Mini conversations (Mini conversas)", G1_TALK, G1_TALK_LESSON),
  topic("en1_rev", "1st Grade Review (Revisão do 1º ano)", bankGen(G1_REV_ITEMS), G1_REV_LESSON),
];

/* ======================= 2º ano ======================= */

const FOOD: readonly Word[] = [
  ["apple", "maçã", "🍎"], ["banana", "banana", "🍌"], ["bread", "pão", "🍞"], ["milk", "leite", "🥛"], ["water", "água", "💧"],
  ["egg", "ovo", "🥚"], ["rice", "arroz", "🍚"], ["cheese", "queijo", "🧀"], ["chicken", "frango", "🍗"], ["juice", "suco", "🧃"],
  ["cake", "bolo", "🍰"], ["pizza", "pizza", "🍕"], ["ice cream", "sorvete", "🍦"], ["grapes", "uvas", "🍇"], ["strawberry", "morango", "🍓"],
  ["tomato", "tomate", "🍅"], ["carrot", "cenoura", "🥕"], ["cookie", "biscoito", "🍪"],
];
const FOOD_LESSON = lesson("Você vai dizer em inglês o nome de comidas e bebidas.", [
  card("Frutas 🍎", "Vamos começar pelas frutas. Toque e repita.", [ex("apple", "maçã"), ex("banana", "banana"), ex("grapes", "uvas"), ex("strawberry", "morango")], tiles([["🍎", "apple"], ["🍌", "banana"], ["🍇", "grapes"], ["🍓", "strawberry"]])),
  card("Comidas 🍚", "Estas são comidas do dia a dia.", [ex("bread", "pão"), ex("rice", "arroz"), ex("egg", "ovo"), ex("cheese", "queijo"), ex("chicken", "frango")], tiles([["🍞", "bread"], ["🍚", "rice"], ["🥚", "egg"], ["🧀", "cheese"], ["🍗", "chicken"]])),
  card("Bebidas e doces 🥛", "Para beber e para a sobremesa.", [ex("milk", "leite"), ex("water", "água"), ex("juice", "suco"), ex("cake", "bolo"), ex("ice cream", "sorvete")], tiles([["🥛", "milk"], ["💧", "water"], ["🧃", "juice"], ["🍰", "cake"], ["🍦", "ice cream"]])),
  card("Vamos fazer juntos 🤝", "Veja a figura 🍕. O que é? Pizza! Em inglês: pizza (a escrita é igual, a pronúncia é piça).", [ex("pizza", "pizza")], tiles([["🍕", "pizza"]])),
  card("Resumo ⭐", "Fruta = fruit, comida = food, bebida = drink. Repita as palavras em voz alta!"),
], "Na hora das refeições, diga o nome em inglês: Rice, please! Water, please!");

const CLOTHES: readonly Word[] = [
  ["shirt", "camisa", "👕"], ["pants", "calça", "👖"], ["dress", "vestido", "👗"], ["shoes", "sapatos", "👟"], ["socks", "meias", "🧦"],
  ["hat", "chapéu", "🎩"], ["coat", "casaco", "🧥"], ["gloves", "luvas", "🧤"], ["scarf", "cachecol", "🧣"], ["cap", "boné", "🧢"],
  ["glasses", "óculos", "👓"], ["boots", "botas", "🥾"],
];
const CLOTHES_LESSON = lesson("Você vai dizer em inglês o nome das roupas.", [
  card("Roupas do dia a dia 👕", "Toque e repita.", [ex("shirt", "camisa"), ex("pants", "calça"), ex("dress", "vestido"), ex("shoes", "sapatos"), ex("socks", "meias")], tiles([["👕", "shirt"], ["👖", "pants"], ["👗", "dress"], ["👟", "shoes"], ["🧦", "socks"]])),
  card("Roupas de frio ❄️", "Quando está frio, vestimos estas roupas.", [ex("coat", "casaco"), ex("gloves", "luvas"), ex("scarf", "cachecol"), ex("boots", "botas")], tiles([["🧥", "coat"], ["🧤", "gloves"], ["🧣", "scarf"], ["🥾", "boots"]])),
  card("Para a cabeça 🎩", "Chapéu, boné e óculos.", [ex("hat", "chapéu"), ex("cap", "boné"), ex("glasses", "óculos")], tiles([["🎩", "hat"], ["🧢", "cap"], ["👓", "glasses"]])),
  card("Um par de coisas 👟", "Em inglês, shoes, socks, pants e gloves estão sempre no plural, porque vêm em par. Por isso dizemos: These are my shoes.", [ex("These are my shoes.", "Estes são meus sapatos.")]),
  card("Resumo ⭐", "Clothes = roupas. Shoes, socks, pants e gloves vêm em par (plural)."),
], "Na hora de se vestir, diga cada peça em inglês.");

const WEATHER: readonly Word[] = [
  ["sunny", "ensolarado", "☀️"], ["rainy", "chuvoso", "🌧️"], ["cloudy", "nublado", "☁️"], ["windy", "ventoso", "💨"], ["snowy", "com neve", "❄️"],
  ["hot", "quente", "🥵"], ["cold", "frio", "🥶"], ["stormy", "com tempestade", "⛈️"], ["foggy", "com neblina", "🌫️"],
];
const WEATHER_ITEMS: readonly Item[] = [
  qPE("Como perguntar sobre o tempo?", "What's the weather like?", ["What time is it?", "How old are you?", "What's your name?"], ["What's the weather like? = Como está o tempo?", "Weather = tempo (clima)."]),
  qEE("What's the weather like? ☀️", "It's sunny.", ["It's rainy.", "It's snowy.", "It's windy."], [enStep("It's sunny."), "O sol aparece: sunny = ensolarado."], { say: "What's the weather like?" }),
  qEE("What's the weather like? 🌧️", "It's rainy.", ["It's sunny.", "It's hot.", "It's cloudy."], [enStep("It's rainy."), "Rain = chuva; rainy = chuvoso."], { say: "What's the weather like?" }),
  qEE("What's the weather like? ❄️", "It's snowy.", ["It's hot.", "It's sunny.", "It's windy."], [enStep("It's snowy."), "Snow = neve; snowy = com neve."], { say: "What's the weather like?" }),
  qPE("Você precisa de um guarda-chuva. Como está o tempo?", "It's rainy.", ["It's sunny.", "It's hot.", "It's snowy."], "Guarda-chuva é para a chuva: rainy."),
  qPE("Você usa casaco e luvas. Como está o tempo?", "It's cold.", ["It's hot.", "It's sunny.", "It's windy."], "Casaco e luvas são para o frio: cold."),
  qPE("Você está de camiseta, no calor. Como está o tempo?", "It's hot.", ["It's cold.", "It's snowy.", "It's rainy."], "Calor = hot."),
];
const WEATHER_LESSON = lesson("Você vai falar como está o tempo em inglês: What's the weather like? It's…", [
  card("Como está o tempo? 🌦️", "Para perguntar, dizemos What's the weather like? Para responder, começamos com It's.", [ex("What's the weather like?", "Como está o tempo?"), ex("It's sunny.", "Está ensolarado.")]),
  card("Sol, chuva e nuvem 🌤️", "Estas palavras terminam com y: sunny, rainy, cloudy.", [ex("sunny", "ensolarado"), ex("rainy", "chuvoso"), ex("cloudy", "nublado")], tiles([["☀️", "sunny"], ["🌧️", "rainy"], ["☁️", "cloudy"]])),
  card("Vento, neve e tempestade 💨", "Mais palavras do tempo.", [ex("windy", "ventoso"), ex("snowy", "com neve"), ex("stormy", "com tempestade"), ex("foggy", "com neblina")], tiles([["💨", "windy"], ["❄️", "snowy"], ["⛈️", "stormy"], ["🌫️", "foggy"]])),
  card("Quente e frio 🥵🥶", "Hot é quente. Cold é frio. Dizemos It's hot. ou It's cold.", [ex("It's hot.", "Está quente."), ex("It's cold.", "Está frio.")]),
  card("Resumo ⭐", "What's the weather like? → It's sunny / rainy / cloudy / windy / snowy / hot / cold."),
], "Todo dia de manhã olhe pela janela e diga: It's sunny! ou It's rainy!");

const TOBE_FILL: readonly Fill[] = [
  { s: "I ___ a student.", a: "am", w: ["is", "are", "be"], why: "Com I (eu) usamos am: I am.", pt: "Eu sou um aluno." },
  { s: "You ___ my friend.", a: "are", w: ["am", "is", "be"], why: "Com you (você) usamos are.", pt: "Você é meu amigo." },
  { s: "He ___ my brother.", a: "is", w: ["am", "are", "be"], why: "Com he (ele) usamos is.", pt: "Ele é meu irmão." },
  { s: "She ___ a teacher.", a: "is", w: ["am", "are", "be"], why: "Com she (ela) usamos is.", pt: "Ela é professora." },
  { s: "It ___ a cat.", a: "is", w: ["am", "are", "be"], why: "Com it (isto/ele, para coisa ou bicho) usamos is.", pt: "É um gato." },
  { s: "We ___ happy.", a: "are", w: ["am", "is", "be"], why: "Com we (nós) usamos are.", pt: "Nós estamos felizes." },
  { s: "They ___ in the park.", a: "are", w: ["is", "am", "be"], why: "Com they (eles) usamos are.", pt: "Eles estão no parque." },
  { s: "My mother ___ at home.", a: "is", w: ["am", "are", "be"], why: "My mother = she, então is.", pt: "Minha mãe está em casa." },
  { s: "The dogs ___ big.", a: "are", w: ["is", "am", "be"], why: "The dogs são vários (they): are.", pt: "Os cachorros são grandes." },
  { s: "Tom and Ken ___ friends.", a: "are", w: ["is", "am", "be"], why: "Tom and Ken são dois (they): are.", pt: "Tom e Ken são amigos." },
  { s: "My sister ___ seven.", a: "is", w: ["am", "are", "be"], why: "My sister = she: is.", pt: "Minha irmã tem sete anos." },
  { s: "___ you ready?", a: "Are", w: ["Is", "Am", "Be"], why: "Na pergunta, o verbo vem primeiro: Are you…?", pt: "Você está pronto?" },
  { s: "___ she your teacher?", a: "Is", w: ["Are", "Am", "Be"], why: "Na pergunta com she: Is she…?", pt: "Ela é a sua professora?" },
  { s: "I ___ not hungry.", a: "am", w: ["is", "are", "be"], why: "I am not = I'm not.", pt: "Eu não estou com fome." },
];
const TOBE_LESSON = lesson("Você vai usar am, is e are: o verbo to be (ser e estar).", [
  card("Ser e estar: um verbo só 🧩", "Em inglês, ser e estar são o mesmo verbo: to be. Ele muda conforme quem fala.", [ex("I am a student.", "Eu sou aluno."), ex("I am happy.", "Eu estou feliz.")], tbl(["Quem", "Verbo"], [["I", "am"], ["you / we / they", "are"], ["he / she / it", "is"]])),
  card("I, you, he, she 🙋", "I → am. You → are. He, she e it → is. We e they → are.", [ex("I am Ana.", "Eu sou a Ana."), ex("You are my friend.", "Você é meu amigo."), ex("She is a teacher.", "Ela é professora.")]),
  card("Nomes também mudam o verbo 👨‍👩‍👧", "Troque o nome por he, she, it ou they. My mother = she → is. Tom and Ken = they → are.", [ex("My mother is at home.", "Minha mãe está em casa."), ex("Tom and Ken are friends.", "Tom e Ken são amigos.")]),
  card("Perguntas e não ❓", "Na pergunta, o verbo vem primeiro. Para dizer não, coloque not depois do verbo.", [ex("Are you ready?", "Você está pronto?"), ex("I am not hungry.", "Eu não estou com fome.")]),
  card("Vamos fazer juntos 🤝", "She ___ a teacher. She é ela → is. Então: She is a teacher.", [ex("She is a teacher.", "Ela é professora.")]),
  card("Resumo ⭐", "I am · you are · he/she/it is · we are · you are · they are."),
], "Diga frases sobre a família: My father is tall. My sister is nice.");

const LIKE_FILL: readonly Fill[] = [
  { s: "I ___ pizza.", a: "like", w: ["likes", "am", "is"], why: "Com I usamos like (gosto).", pt: "Eu gosto de pizza." },
  { s: "She ___ milk.", a: "likes", w: ["like", "am", "are"], why: "Com she, o verbo ganha s: likes.", pt: "Ela gosta de leite." },
  { s: "He ___ apples.", a: "likes", w: ["like", "am", "are"], why: "Com he, o verbo ganha s: likes.", pt: "Ele gosta de maçãs." },
  { s: "We ___ ice cream.", a: "like", w: ["likes", "is", "am"], why: "Com we usamos like (sem s).", pt: "Nós gostamos de sorvete." },
  { s: "I ___ like spiders.", a: "don't", w: ["doesn't", "isn't", "am not"], why: "Para dizer que não gosta, com I usamos don't like.", pt: "Eu não gosto de aranhas." },
  { s: "He ___ like fish.", a: "doesn't", w: ["don't", "isn't", "aren't"], why: "Com he usamos doesn't like.", pt: "Ele não gosta de peixe." },
  { s: "They ___ like rain.", a: "don't", w: ["doesn't", "isn't", "aren't"], why: "Com they usamos don't like.", pt: "Eles não gostam de chuva." },
  { s: "___ you like cats?", a: "Do", w: ["Are", "Does", "Is"], why: "Para perguntar com you usamos Do you like…?", pt: "Você gosta de gatos?" },
  { s: "___ she like bananas?", a: "Does", w: ["Do", "Is", "Are"], why: "Para perguntar com she usamos Does she like…?", pt: "Ela gosta de bananas?" },
  { s: "Do you like pizza? Yes, I ___.", a: "do", w: ["am", "does", "like"], why: "Para responder, repetimos o Do: Yes, I do.", pt: "Sim, eu gosto." },
  { s: "Does he like soccer? No, he ___.", a: "doesn't", w: ["don't", "isn't", "not"], why: "Para responder não: No, he doesn't.", pt: "Não, ele não gosta." },
  { s: "My dad ___ coffee, but I don't.", a: "likes", w: ["like", "am", "do"], why: "My dad = he, então likes (com s).", pt: "Meu pai gosta de café, mas eu não." },
];
const LIKE_LESSON = lesson("Você vai dizer do que gosta e do que não gosta: I like… / I don't like…", [
  card("Eu gosto 😋", "Para dizer que gosta, use like depois de I, you, we e they.", [ex("I like pizza.", "Eu gosto de pizza."), ex("We like ice cream.", "Nós gostamos de sorvete.")]),
  card("He, she, it: o s no fim ✨", "Com he, she e it, o verbo ganha s: likes.", [ex("She likes milk.", "Ela gosta de leite."), ex("He likes apples.", "Ele gosta de maçãs.")]),
  card("Eu não gosto 🙅", "Para dizer que não gosta, use don't (com I, you, we, they) ou doesn't (com he, she, it) e like sem s.", [ex("I don't like spiders.", "Eu não gosto de aranhas."), ex("He doesn't like fish.", "Ele não gosta de peixe.")]),
  card("Perguntar e responder ❓", "Pergunte com Do you like…? ou Does she like…? Responda Yes, I do. ou No, I don't.", [ex("Do you like cats?", "Você gosta de gatos?"), ex("Yes, I do.", "Sim, eu gosto."), ex("No, I don't.", "Não, eu não gosto.")]),
  card("Resumo ⭐", "I/you/we/they like · he/she/it likes · don't like · doesn't like · Do you like…? Does she like…?"),
], "Pergunte à família: Do you like pizza? e responda em inglês.");

const NUM_LESSON = lesson("Você vai ler e escrever os números de 13 a 100 em inglês.", [
  card("Treze a dezenove 🔢", "Os números de 13 a 19 terminam com teen.", [ex("thirteen", "13"), ex("fourteen", "14"), ex("fifteen", "15"), ex("sixteen", "16"), ex("seventeen", "17"), ex("eighteen", "18"), ex("nineteen", "19")]),
  card("As dezenas 🔟", "De vinte em diante, as dezenas terminam com ty.", [ex("twenty", "20"), ex("thirty", "30"), ex("forty", "40"), ex("fifty", "50"), ex("sixty", "60"), ex("seventy", "70"), ex("eighty", "80"), ex("ninety", "90"), ex("one hundred", "100")]),
  card("Cuidado: teen ou ty? ⚠️", "Thirteen (13) e thirty (30) são parecidos! Em teen o som forte está no final (thirTEEN). Em ty o som forte está no começo (THIRty).", [ex("thirteen", "13"), ex("thirty", "30"), ex("fourteen", "14"), ex("forty", "40")]),
  card("Dezena + unidade ➕", "Para 21, 32, 45… dizemos a dezena, um hífen e a unidade.", [ex("twenty-one", "21"), ex("thirty-two", "32"), ex("forty-five", "45"), ex("ninety-nine", "99")]),
  card("Resumo ⭐", "13–19: teen. 20, 30…90: ty. Dezena + hífen + unidade: forty-five."),
], "Conte em inglês de 10 em 10 (ten, twenty, thirty…) enquanto caminha ou sobe escadas.");

function numGen(r: Rnd, tier = 1): GenCore {
  const pool = tier >= 2 ? [...Array(88).keys()].map((i) => i + 13) : [13, 14, 15, 16, 17, 18, 19, 20, 30, 40, 50, 60, 70, 80, 90, 100, 21, 25, 32, 38, 44, 56, 67, 79, 83, 99];
  const n = pickOf(r, pool);
  const rev = Number(String(n).split("").reverse().join(""));
  const cand = [...new Set([n + 1, n - 1, n + 10, n - 10, rev, n % 10 === 0 ? n + 1 : n - (n % 10)])].filter((x) => x >= 13 && x <= 100 && x !== n);
  const steps = [enStep(`${n} = ${numWord(n)}`), { text: "Lembre: teen é de 13 a 19; ty são as dezenas (20, 30, 40…)." }];
  if (r() < 0.5) {
    return { prompt: `Como se escreve <b>${n}</b> em inglês?`, answerText: numWord(n), wrong: cand.map(numWord), steps, speakPromptLang: PT, speakAnswerLang: EN, tier };
  }
  return { prompt: `🔊 <b>${numWord(n)}</b> — que número é?`, speakPrompt: numWord(n), speakPromptLang: EN, answerText: String(n), wrong: cand.map(String), steps, speakAnswerLang: EN, tier };
}

const DAYMONTH: readonly Word[] = [
  ["Monday", "segunda-feira", ""], ["Tuesday", "terça-feira", ""], ["Wednesday", "quarta-feira", ""], ["Thursday", "quinta-feira", ""],
  ["Friday", "sexta-feira", ""], ["Saturday", "sábado", ""], ["Sunday", "domingo", ""],
  ["January", "janeiro", ""], ["February", "fevereiro", ""], ["March", "março", ""], ["April", "abril", ""], ["May", "maio", ""], ["June", "junho", ""],
  ["July", "julho", ""], ["August", "agosto", ""], ["September", "setembro", ""], ["October", "outubro", ""], ["November", "novembro", ""], ["December", "dezembro", ""],
];
const DAYS_ITEMS: readonly Item[] = [
  qEE("Monday, Tuesday, ___, Thursday", "Wednesday", ["Friday", "Sunday", "Saturday"], [enStep("Monday, Tuesday, Wednesday, Thursday"), "Depois da terça vem a quarta: Wednesday."]),
  qEE("Friday, ___, Sunday", "Saturday", ["Monday", "Thursday", "Wednesday"], [enStep("Friday, Saturday, Sunday"), "Entre sexta e domingo fica o sábado: Saturday."]),
  qEE("January, February, ___", "March", ["May", "June", "December"], [enStep("January, February, March"), "Depois de fevereiro vem março: March."]),
  qEE("June, July, ___", "August", ["May", "October", "April"], [enStep("June, July, August"), "Depois de julho vem agosto: August."]),
  qEE("October, November, ___", "December", ["September", "January", "July"], [enStep("October, November, December"), "Dezembro é o último mês: December."]),
  qPE("Qual dia é o primeiro da semana de trabalho (segunda)?", "Monday", ["Sunday", "Friday", "Tuesday"], "Segunda-feira em inglês é Monday."),
  qPE("Como se diz: domingo?", "Sunday", ["Saturday", "Monday", "Friday"], "Domingo em inglês é Sunday."),
  qEE("Today is Tuesday. Tomorrow is ___.", "Wednesday", ["Monday", "Thursday", "Friday"], [enStep("Today is Tuesday. Tomorrow is Wednesday."), "Tomorrow = amanhã: o dia depois."]),
  qEE("Today is Friday. Yesterday was ___.", "Thursday", ["Saturday", "Wednesday", "Sunday"], [enStep("Today is Friday. Yesterday was Thursday."), "Yesterday = ontem: o dia antes."]),
  qPE("Quantos dias tem uma semana?", "seven", ["five", "six", "eight"], "Uma semana tem sete dias: seven days."),
  qPE("Quantos meses tem um ano?", "twelve", ["ten", "eleven", "thirteen"], "Um ano tem doze meses: twelve months."),
];
const DAYS_LESSON = lesson("Você vai dizer os dias da semana e os meses do ano em inglês.", [
  card("Os dias da semana 📅", "São sete dias. Os nomes dos dias começam sempre com letra maiúscula, mesmo no meio da frase.", [ex("Monday", "segunda"), ex("Tuesday", "terça"), ex("Wednesday", "quarta"), ex("Thursday", "quinta"), ex("Friday", "sexta"), ex("Saturday", "sábado"), ex("Sunday", "domingo")]),
  card("Hoje, ontem e amanhã 🌅", "Today é hoje, yesterday é ontem e tomorrow é amanhã.", [ex("Today is Monday.", "Hoje é segunda."), ex("Yesterday was Sunday.", "Ontem foi domingo."), ex("Tomorrow is Tuesday.", "Amanhã é terça.")]),
  card("Os meses (1ª parte) 🗓️", "Janeiro a junho.", [ex("January", "janeiro"), ex("February", "fevereiro"), ex("March", "março"), ex("April", "abril"), ex("May", "maio"), ex("June", "junho")]),
  card("Os meses (2ª parte) 🗓️", "Julho a dezembro.", [ex("July", "julho"), ex("August", "agosto"), ex("September", "setembro"), ex("October", "outubro"), ex("November", "novembro"), ex("December", "dezembro")]),
  card("Resumo ⭐", "7 dias, 12 meses, sempre com letra maiúscula. Today · yesterday · tomorrow."),
], "Todo dia diga: Today is… e o mês do aniversário de cada pessoa da família.");

const G2_READ = readGen([
  {
    title: "My family",
    text: "My name is Ana. I am seven. I have a brother and a sister. My brother is ten. My sister is four. We like pizza. My mother is a teacher. My father is a cook.",
    qs: [
      { q: "Quantos anos a Ana tem?", a: "seven", w: ["ten", "four", "six"], why: "O texto diz: I am seven.", qLang: PT },
      { q: "What is Ana's mother?", a: "a teacher", w: ["a cook", "a doctor", "a student"], why: "O texto diz: My mother is a teacher." },
      { q: "Who is four?", a: "Ana's sister", w: ["Ana's brother", "Ana's father", "Ana"], why: "O texto diz: My sister is four." },
      { q: "O que a família gosta de comer?", a: "pizza", w: ["rice", "cake", "bread"], why: "O texto diz: We like pizza.", qLang: PT },
    ],
  },
  {
    title: "A rainy day",
    text: "It is Monday. It is rainy and cold. Ken wears a coat and boots. He has an umbrella. He is not sad. He likes rain!",
    qs: [
      { q: "How is the weather?", a: "rainy and cold", w: ["sunny and hot", "snowy", "windy and hot"], why: "O texto diz: It is rainy and cold." },
      { q: "O que o Ken veste?", a: "a coat and boots", w: ["a hat and gloves", "a dress", "shorts and a cap"], why: "O texto diz: Ken wears a coat and boots.", qLang: PT },
      { q: "Does Ken like rain?", a: "Yes, he does.", w: ["No, he doesn't.", "No, he isn't.", "Yes, he is."], why: "O texto diz: He likes rain!" },
    ],
  },
  {
    title: "At the zoo",
    text: "Today is Saturday. Leo and Mia are at the zoo. They see a big elephant and two monkeys. The monkeys eat bananas. Mia likes the elephant. Leo likes the monkeys. They are happy!",
    qs: [
      { q: "Where are Leo and Mia?", a: "at the zoo", w: ["at school", "at home", "in the park"], why: "O texto diz: Leo and Mia are at the zoo." },
      { q: "What do the monkeys eat?", a: "bananas", w: ["apples", "bread", "rice"], why: "O texto diz: The monkeys eat bananas." },
      { q: "Quem gosta do elefante?", a: "Mia", w: ["Leo", "Ken", "Ana"], why: "O texto diz: Mia likes the elephant.", qLang: PT },
      { q: "Que dia é hoje?", a: "Saturday", w: ["Sunday", "Friday", "Monday"], why: "O texto diz: Today is Saturday.", qLang: PT },
    ],
  },
]);
const G2_READ_LESSON = lesson("Você vai ler textos curtos em inglês e responder perguntas sobre eles.", [
  card("Leia com calma 📖", "Leia o texto até o fim antes de olhar as respostas. Procure palavras que você já conhece.", [ex("My name is Ana. I am seven.", "Meu nome é Ana. Eu tenho sete anos.")]),
  card("A resposta está no texto 🔎", "Nunca invente a resposta: ela está escrita no texto. Encontre a frase certa e confira.", [ex("It is rainy and cold.", "Está chuvoso e frio.")]),
  card("Vamos fazer juntos 🤝", "Texto: He likes rain! Pergunta: Does Ken like rain? Como o texto diz likes, a resposta é Yes, he does.", [ex("Yes, he does.", "Sim, ele gosta.")]),
  card("Resumo ⭐", "Leia · ache a frase · confira com a pergunta."),
], "Depois de ler, conte a história com suas palavras, em português ou em inglês.");

const G2_REV = mixGen(vocabGen(FOOD), vocabGen(CLOTHES), vocabGen(WEATHER), fillGen(TOBE_FILL), fillGen(LIKE_FILL), bankGen(DAYS_ITEMS));
const G2_REV_LESSON = lesson("Você vai relembrar tudo do 2º ano: comida, roupas, tempo, to be, gostar, números e datas.", [
  card("Vocabulário 🍎👕☀️", "Comida, roupas e tempo.", [ex("pizza", "pizza"), ex("coat", "casaco"), ex("It's sunny.", "Está ensolarado.")]),
  card("Gramática 🧩", "I am · you are · she is. I like · she likes · I don't like.", [ex("She is happy.", "Ela está feliz."), ex("He likes apples.", "Ele gosta de maçãs.")]),
  card("Números e datas 📅", "13 a 100 e os dias e meses.", [ex("forty-five", "45"), ex("Wednesday", "quarta-feira"), ex("March", "março")]),
  card("Resumo ⭐", "Revise um pouco todo dia: poucos minutos valem mais que uma hora só."),
], "Faça um jogo de cartas com as palavras do ano e vá embaralhando.");

export const ENGL_G2: Record<number, TopicDef[]> = {
  1: [
    topic("en2_food", "Food and Drinks (Comidas e bebidas)", vocabGen(FOOD), FOOD_LESSON),
    topic("en2_clothes", "Clothes (Roupas)", vocabGen(CLOTHES), CLOTHES_LESSON),
    topic("en2_weather", "Weather (O tempo)", mixGen(vocabGen(WEATHER), bankGen(WEATHER_ITEMS)), WEATHER_LESSON),
  ],
  2: [
    topic("en2_tobe", "Verb to be: am, is, are (Ser e estar)", fillGen(TOBE_FILL), TOBE_LESSON),
    topic("en2_like", "I like… / I don't like… (Gostar)", fillGen(LIKE_FILL), LIKE_LESSON),
    topic("en2_numbers", "Numbers 13–100 (Números)", numGen, NUM_LESSON),
    topic("en2_days", "Days and Months (Dias e meses)", mixGen(vocabGen(DAYMONTH), bankGen(DAYS_ITEMS)), DAYS_LESSON),
  ],
  3: [
    topic("en2_read", "Reading: short texts (Leitura)", G2_READ, G2_READ_LESSON),
    topic("en2_rev", "2nd Grade Review (Revisão do 2º ano)", G2_REV, G2_REV_LESSON),
  ],
};

