// ingles3.ts — Inglês: 3º ano (have/has, can, there is/are, lugares, plurais, this/that, horas, rotina) e 4º ano (presente simples, frequência, wh-, do/does, presente contínuo, hobbies, possessivos)
import { type GenCore, type Rnd, type TopicDef, mixGen, pickOf } from "../core";
import {
  type Fill, type Item, type Word, EN, PT, bankGen, card, enStep, ex, fillGen, lesson, numWord,
  qEE, qPE, readGen, tbl, topic, vocabGen,
} from "./ingles";

/* ======================= 3º ano ======================= */

const HAVE: readonly Fill[] = [
  { s: "I ___ a dog.", a: "have", w: ["has", "am", "is"], why: "Com I usamos have.", pt: "Eu tenho um cachorro." },
  { s: "She ___ a red bag.", a: "has", w: ["have", "is", "does"], why: "Com she, he e it usamos has.", pt: "Ela tem uma bolsa vermelha." },
  { s: "We ___ two cats.", a: "have", w: ["has", "is", "are"], why: "Com we usamos have.", pt: "Nós temos dois gatos." },
  { s: "He ___ a new bike.", a: "has", w: ["have", "is", "does"], why: "Com he usamos has.", pt: "Ele tem uma bicicleta nova." },
  { s: "They ___ a big house.", a: "have", w: ["has", "is", "does"], why: "Com they usamos have.", pt: "Eles têm uma casa grande." },
  { s: "My sister ___ long hair.", a: "has", w: ["have", "is", "does"], why: "My sister = she, então has.", pt: "Minha irmã tem cabelo comprido." },
  { s: "The cat ___ four legs.", a: "has", w: ["have", "is", "does"], why: "The cat = it, então has.", pt: "O gato tem quatro patas." },
  { s: "My parents ___ a car.", a: "have", w: ["has", "is", "does"], why: "My parents = they, então have.", pt: "Meus pais têm um carro." },
  { s: "___ you have a pencil?", a: "Do", w: ["Does", "Are", "Is"], why: "Pergunta com you: Do you have…?", pt: "Você tem um lápis?" },
  { s: "___ he have a brother?", a: "Does", w: ["Do", "Is", "Has"], why: "Pergunta com he: Does he have…? (o has volta para have)", pt: "Ele tem um irmão?" },
  { s: "I ___ not have a car.", a: "do", w: ["does", "am", "has"], why: "Negativa com I: I do not have (I don't have).", pt: "Eu não tenho carro." },
  { s: "She ___ not have a cat.", a: "does", w: ["do", "is", "has"], why: "Negativa com she: She does not have (doesn't have).", pt: "Ela não tem um gato." },
  { s: "Does she have a pet? Yes, she ___.", a: "does", w: ["has", "is", "have"], why: "Respondemos com does: Yes, she does.", pt: "Ela tem um bicho de estimação? Sim." },
  { s: "Tom ___ two brothers.", a: "has", w: ["have", "is", "does"], why: "Tom = he, então has.", pt: "Tom tem dois irmãos." },
];
const HAVE_LESSON = lesson("Você vai dizer o que as pessoas têm: have e has.", [
  card("Ter: have e has 🎒", "Ter, em inglês, é have. Com he, she e it, vira has.", [ex("I have a dog.", "Eu tenho um cachorro."), ex("She has a bag.", "Ela tem uma bolsa.")], tbl(["Quem", "Verbo"], [["I, you, we, they", "have"], ["he, she, it", "has"]])),
  card("Nomes também 👨‍👩‍👧", "Troque o nome por he, she, it ou they. My sister = she → has. My parents = they → have.", [ex("My sister has long hair.", "Minha irmã tem cabelo comprido."), ex("My parents have a car.", "Meus pais têm um carro.")]),
  card("Pergunta e não ❓", "Na pergunta e na negativa entram do ou does, e o verbo volta para have.", [ex("Do you have a pencil?", "Você tem um lápis?"), ex("He doesn't have a car.", "Ele não tem carro."), ex("Does she have a pet?", "Ela tem um bicho?")]),
  card("Resumo ⭐", "I/you/we/they have · he/she/it has · Do you have…? Does he have…? · don't have · doesn't have."),
], "Descreva a sua família em voz alta: My brother has a bike. We have a cat.");

const CAN: readonly Fill[] = [
  { s: "I ___ swim. (Eu sei nadar.)", a: "can", w: ["cans", "am", "do"], why: "Can quer dizer saber/conseguir. Não muda: I can, she can.", pt: "Eu sei nadar." },
  { s: "He ___ run fast. (Ele sabe correr rápido.)", a: "can", w: ["cans", "is", "does"], why: "Can não ganha s com he.", pt: "Ele corre rápido." },
  { s: "I ___ fly. (Eu não sei voar.)", a: "can't", w: ["can", "don't", "isn't"], why: "Can't = cannot = não consigo.", pt: "Eu não sei voar." },
  { s: "A fish ___ walk. (Um peixe não anda.)", a: "can't", w: ["can", "don't", "isn't"], why: "Peixes não andam: can't.", pt: "Um peixe não anda." },
  { s: "___ you swim?", a: "Can", w: ["Do", "Are", "Does"], why: "Na pergunta, can vai para o começo: Can you…?", pt: "Você sabe nadar?" },
  { s: "Can she play the piano? No, she ___.", a: "can't", w: ["don't", "isn't", "doesn't"], why: "Para responder não: No, she can't.", pt: "Sabe tocar piano? Não." },
  { s: "Birds can ___.", a: "fly", w: ["flies", "flying", "to fly"], why: "Depois de can usamos o verbo sem s, sem ing e sem to: can fly.", pt: "Pássaros sabem voar." },
  { s: "My dog can ___ a ball. (pegar)", a: "catch", w: ["catches", "catching", "to catch"], why: "Can + verbo simples: can catch.", pt: "Meu cachorro sabe pegar a bola." },
  { s: "Can he ___ English? (falar)", a: "speak", w: ["speaks", "speaking", "to speak"], why: "Can + verbo simples: Can he speak…?", pt: "Ele sabe falar inglês?" },
  { s: "We ___ see the stars at night. (Nós conseguimos ver.)", a: "can", w: ["cans", "are", "do"], why: "Can com we: we can.", pt: "Nós conseguimos ver as estrelas à noite." },
  { s: "The baby ___ walk yet. (O bebê ainda não anda.)", a: "can't", w: ["can", "don't", "isn't"], why: "Ainda não anda: can't.", pt: "O bebê ainda não anda." },
  { s: "Can you help me? Yes, I ___.", a: "can", w: ["do", "am", "does"], why: "Respondemos com can: Yes, I can.", pt: "Você pode me ajudar? Sim." },
];
const CAN_LESSON = lesson("Você vai dizer o que sabe e o que não sabe fazer: can e can't.", [
  card("Eu sei, eu consigo 💪", "Can quer dizer saber fazer ou conseguir. Não muda com ninguém: I can, she can, they can.", [ex("I can swim.", "Eu sei nadar."), ex("She can run fast.", "Ela corre rápido.")]),
  card("Eu não sei 🙅", "Can't (cannot) quer dizer não consigo.", [ex("I can't fly.", "Eu não sei voar."), ex("A fish can't walk.", "Um peixe não anda.")]),
  card("Verbo simples depois ✅", "Depois de can usamos o verbo sozinho: sem s, sem ing, sem to.", [ex("Birds can fly.", "Pássaros sabem voar."), ex("He can speak English.", "Ele sabe falar inglês.")]),
  card("Perguntar e responder ❓", "Pergunte Can you…? Responda Yes, I can. ou No, I can't.", [ex("Can you swim?", "Você sabe nadar?"), ex("Yes, I can.", "Sim, eu sei."), ex("No, I can't.", "Não, eu não sei.")]),
  card("Resumo ⭐", "I/you/he/she/we/they can + verbo · can't · Can you…? Yes, I can. / No, I can't."),
], "Brinque de mímica: um faz o gesto e o outro pergunta Can you swim? Can you jump?");

const THERE: readonly Fill[] = [
  { s: "There ___ a book on the table.", a: "is", w: ["are", "am", "be"], why: "Uma coisa só (a book): there is.", pt: "Há um livro na mesa." },
  { s: "There ___ two cats in the garden.", a: "are", w: ["is", "am", "be"], why: "Duas coisas: there are.", pt: "Há dois gatos no jardim." },
  { s: "There ___ three apples in the box.", a: "are", w: ["is", "am", "be"], why: "Três maçãs: there are.", pt: "Há três maçãs na caixa." },
  { s: "There ___ a ball under the bed.", a: "is", w: ["are", "am", "be"], why: "Uma bola: there is.", pt: "Há uma bola debaixo da cama." },
  { s: "___ there a park near here?", a: "Is", w: ["Are", "Do", "Does"], why: "Pergunta com uma coisa: Is there…?", pt: "Há um parque perto daqui?" },
  { s: "___ there two chairs?", a: "Are", w: ["Is", "Do", "Does"], why: "Pergunta com várias coisas: Are there…?", pt: "Há duas cadeiras?" },
  { s: "There ___ a lot of children in the park.", a: "are", w: ["is", "am", "be"], why: "A lot of children são muitas crianças: there are.", pt: "Há muitas crianças no parque." },
  { s: "There ___ seven days in a week.", a: "are", w: ["is", "am", "be"], why: "Sete dias: there are.", pt: "Há sete dias numa semana." },
  { s: "Is there a cat? Yes, there ___.", a: "is", w: ["are", "does", "has"], why: "Resposta curta: Yes, there is.", pt: "Há um gato? Sim." },
  { s: "Are there two dogs? No, there ___.", a: "aren't", w: ["isn't", "don't", "doesn't"], why: "Resposta curta negativa: No, there aren't.", pt: "Há dois cachorros? Não." },
  { s: "There ___ one sun in the sky.", a: "is", w: ["are", "am", "be"], why: "Um sol: there is.", pt: "Há um sol no céu." },
];
const THERE_LESSON = lesson("Você vai dizer o que existe num lugar: there is e there are.", [
  card("Há, existe 🔎", "There is e there are querem dizer há ou existe. Usamos para falar do que tem num lugar.", [ex("There is a book on the table.", "Há um livro na mesa."), ex("There are two cats.", "Há dois gatos.")]),
  card("Um ou vários? 1️⃣🔢", "Uma coisa só: there is. Duas ou mais: there are.", [ex("There is a ball.", "Há uma bola."), ex("There are three balls.", "Há três bolas.")]),
  card("Perguntar e responder ❓", "Pergunta: Is there…? / Are there…? Resposta: Yes, there is. / No, there isn't. / Yes, there are. / No, there aren't.", [ex("Is there a park?", "Há um parque?"), ex("Yes, there is.", "Sim, há."), ex("Are there two dogs?", "Há dois cachorros?"), ex("No, there aren't.", "Não, não há.")]),
  card("Resumo ⭐", "There is + 1 coisa · There are + 2 ou mais · Is there…? · Are there…?"),
], "Olhe a sala e diga o que há nela: There is a TV. There are four chairs.");

const PLACE: readonly Fill[] = [
  { s: "The cat is ___ the box. (🐱 dentro da 📦)", a: "in", w: ["on", "under", "behind"], why: "Dentro de = in.", pt: "O gato está dentro da caixa." },
  { s: "The book is ___ the table. (📕 em cima da mesa)", a: "on", w: ["in", "under", "behind"], why: "Em cima de uma superfície = on.", pt: "O livro está em cima da mesa." },
  { s: "The ball is ___ the bed. (⚽ debaixo da cama)", a: "under", w: ["on", "in", "next to"], why: "Debaixo de = under.", pt: "A bola está debaixo da cama." },
  { s: "The dog is ___ the car. (🐶 atrás do 🚗)", a: "behind", w: ["in front of", "on", "in"], why: "Atrás de = behind.", pt: "O cachorro está atrás do carro." },
  { s: "The tree is ___ the house. (🌳 na frente da 🏠)", a: "in front of", w: ["behind", "under", "in"], why: "Na frente de = in front of.", pt: "A árvore está na frente da casa." },
  { s: "The bank is ___ the school and the park. (entre os dois)", a: "between", w: ["on", "under", "in"], why: "Entre dois = between.", pt: "O banco fica entre a escola e o parque." },
  { s: "The pencil is ___ the notebook. (✏️ ao lado do 📓)", a: "next to", w: ["in", "under", "between"], why: "Ao lado de = next to.", pt: "O lápis está ao lado do caderno." },
  { s: "The cat is ___ the chair. (🐱 em cima da cadeira)", a: "on", w: ["under", "behind", "in"], why: "Em cima = on.", pt: "O gato está na cadeira." },
  { s: "Tom is ___ his mother and his father. (entre os dois)", a: "between", w: ["on", "under", "in"], why: "Entre duas pessoas = between.", pt: "Tom está entre a mãe e o pai." },
  { s: "The fish is ___ the water. (🐟 dentro da água)", a: "in", w: ["on", "behind", "next to"], why: "Dentro de = in.", pt: "O peixe está na água." },
  { s: "The shoes are ___ the door. (👟 atrás da porta)", a: "behind", w: ["on", "in", "between"], why: "Atrás de = behind.", pt: "Os sapatos estão atrás da porta." },
];
const PLACE_LESSON = lesson("Você vai dizer onde as coisas estão: in, on, under, behind, in front of, next to e between.", [
  card("Dentro, em cima, embaixo 📦", "In é dentro. On é em cima. Under é debaixo.", [ex("in the box", "dentro da caixa"), ex("on the table", "em cima da mesa"), ex("under the bed", "debaixo da cama")]),
  card("Frente, atrás e lado 🚗", "In front of é na frente. Behind é atrás. Next to é ao lado.", [ex("in front of the house", "na frente da casa"), ex("behind the door", "atrás da porta"), ex("next to the school", "ao lado da escola")]),
  card("Entre dois 🏫🌳", "Between é entre duas coisas ou pessoas.", [ex("between the bank and the park", "entre o banco e o parque")]),
  card("Onde está? 🔍", "Para perguntar, dizemos Where is…? Respondemos com is e o lugar.", [ex("Where is the cat?", "Onde está o gato?"), ex("It's under the chair.", "Está debaixo da cadeira.")]),
  card("Resumo ⭐", "in · on · under · behind · in front of · next to · between."),
], "Esconda um brinquedo e dê dicas em inglês: It's under the bed! It's next to the TV!");

const PLURAL_PAIRS: readonly (readonly [string, string, readonly string[], string])[] = [
  ["book", "books", ["bookes", "bookies", "bookis"], "A maioria das palavras ganha s."],
  ["box", "boxes", ["boxs", "boxies", "boxen"], "Termina em x: ganha es."],
  ["bus", "buses", ["buss", "busies", "busen"], "Termina em s: ganha es."],
  ["dish", "dishes", ["dishs", "dishies", "dishen"], "Termina em sh: ganha es."],
  ["watch", "watches", ["watchs", "watchies", "watchen"], "Termina em ch: ganha es."],
  ["baby", "babies", ["babys", "babyes", "babyies"], "Consoante + y: troca o y por ies."],
  ["city", "cities", ["citys", "cityes", "cityies"], "Consoante + y: troca o y por ies."],
  ["boy", "boys", ["boies", "boyes", "boyys"], "Vogal + y: só ganha s."],
  ["child", "children", ["childs", "childes", "childrens"], "Plural irregular: child → children."],
  ["man", "men", ["mans", "manes", "mens"], "Plural irregular: man → men."],
  ["woman", "women", ["womans", "womens", "womanes"], "Plural irregular: woman → women."],
  ["foot", "feet", ["foots", "feets", "footes"], "Plural irregular: foot → feet."],
  ["tooth", "teeth", ["tooths", "teeths", "toothes"], "Plural irregular: tooth → teeth."],
  ["mouse", "mice", ["mouses", "mices", "meese"], "Plural irregular: mouse → mice."],
  ["sheep", "sheep", ["sheeps", "sheepes", "sheepen"], "Sheep não muda: one sheep, two sheep."],
  ["leaf", "leaves", ["leafs", "leafes", "leavs"], "Termina em f: troca por ves."],
  ["knife", "knives", ["knifes", "knifees", "knivs"], "Termina em fe: troca por ves."],
];
const PLURAL_ITEMS: readonly Item[] = PLURAL_PAIRS.map(([s, p, w, why]) =>
  qEE(`Qual é o plural de <b>${s}</b>?`, p, w, [enStep(`${s} → ${p}`), why], { say: `What is the plural of ${s}?`, sayLang: EN }));
const PLURAL_LESSON = lesson("Você vai formar o plural das palavras em inglês: um e vários.", [
  card("Regra geral: s ➕", "Para falar de mais de um, a maioria das palavras ganha s.", [ex("one book, two books", "um livro, dois livros"), ex("one cat, three cats", "um gato, três gatos")]),
  card("Es: x, s, sh, ch 📦", "Palavras que terminam em x, s, sh ou ch ganham es.", [ex("box → boxes", "caixa → caixas"), ex("bus → buses", "ônibus → ônibus"), ex("dish → dishes", "prato → pratos"), ex("watch → watches", "relógio → relógios")]),
  card("Y vira ies 👶", "Se termina em consoante + y, troca o y por ies. Se for vogal + y, só põe s.", [ex("baby → babies", "bebê → bebês"), ex("city → cities", "cidade → cidades"), ex("boy → boys", "menino → meninos")]),
  card("Plurais diferentes 🦶", "Alguns plurais são irregulares e precisam ser decorados.", [ex("child → children", "criança → crianças"), ex("man → men", "homem → homens"), ex("foot → feet", "pé → pés"), ex("tooth → teeth", "dente → dentes"), ex("mouse → mice", "rato → ratos"), ex("sheep → sheep", "ovelha → ovelhas")]),
  card("Resumo ⭐", "+s · +es (x, s, sh, ch) · y → ies · irregulares: children, men, women, feet, teeth, mice, sheep."),
], "Procure em casa objetos e diga o plural: one plate, two plates; one box, two boxes.");

const THIS: readonly Fill[] = [
  { s: "___ is my book. (aqui, perto, um só)", a: "This", w: ["These", "That", "Those"], why: "Perto e um só: this.", pt: "Este é o meu livro." },
  { s: "___ are my shoes. (aqui, perto, vários)", a: "These", w: ["This", "That", "Those"], why: "Perto e vários: these.", pt: "Estes são os meus sapatos." },
  { s: "___ is a bird. (lá longe, um só)", a: "That", w: ["This", "These", "Those"], why: "Longe e um só: that.", pt: "Aquilo é um pássaro." },
  { s: "___ are stars. (lá longe, vários)", a: "Those", w: ["This", "These", "That"], why: "Longe e vários: those.", pt: "Aquelas são estrelas." },
  { s: "Look at ___ cat over there! (lá longe)", a: "that", w: ["this", "these", "those"], why: "Over there = lá longe, um só: that.", pt: "Olhe aquele gato lá!" },
  { s: "I like ___ pencils here. (aqui, vários)", a: "these", w: ["this", "that", "those"], why: "Here = aqui, vários: these.", pt: "Eu gosto destes lápis aqui." },
  { s: "___ is my mother, next to me. (perto)", a: "This", w: ["That", "These", "Those"], why: "Perto e uma pessoa: this.", pt: "Esta é a minha mãe." },
  { s: "What are ___ over there? (lá longe, vários)", a: "those", w: ["this", "these", "that"], why: "Lá longe e vários: those.", pt: "O que são aquilo lá?" },
  { s: "Is ___ your bag? (na sua mão, perto)", a: "this", w: ["these", "that", "those"], why: "Perto e um só: this.", pt: "Esta é a sua bolsa?" },
];
const THIS_LESSON = lesson("Você vai apontar coisas com this, that, these e those.", [
  card("Perto ou longe? 👉", "This e these são para coisas perto de você. That e those são para coisas longe.", [ex("This is my book.", "Este é o meu livro."), ex("That is a bird.", "Aquilo é um pássaro.")]),
  card("Um ou vários? 🔢", "This e that são para um só. These e those são para vários.", [ex("These are my shoes.", "Estes são os meus sapatos."), ex("Those are stars.", "Aquelas são estrelas.")], tbl(["", "perto", "longe"], [["um só", "this", "that"], ["vários", "these", "those"]])),
  card("Dica do dedo 🖐️", "Coisa perto da mão: this/these. Coisa lá longe: that/those. Conte quantas: uma → this/that; muitas → these/those."),
  card("Resumo ⭐", "this (1, perto) · these (vários, perto) · that (1, longe) · those (vários, longe)."),
], "Aponte objetos pela casa e diga: This is a cup. Those are trees!");

function clock(h: number, m: number): string {
  return `<div style="display:inline-block;padding:10px 22px;background:#0b1d2d;color:#7dffb2;border-radius:14px;font-family:monospace;font-size:3rem;font-weight:900;letter-spacing:4px">${h}:${String(m).padStart(2, "0")}</div>`;
}
function timeSay(h: number, m: number): string {
  if (m === 0) return `It's ${numWord(h)} o'clock.`;
  if (m === 30) return `It's half past ${numWord(h)}.`;
  if (m === 15) return `It's quarter past ${numWord(h)}.`;
  return `It's quarter to ${numWord(h % 12 + 1)}.`;
}
function timeGen(r: Rnd, tier = 1): GenCore {
  const mins = tier >= 2 ? [0, 15, 30, 45] : [0, 30];
  const h = 1 + Math.floor(r() * 12), m = pickOf(r, mins);
  const answer = timeSay(h, m);
  const wrong = new Set<string>();
  for (const mm of [0, 15, 30, 45]) if (mm !== m) wrong.add(timeSay(h, mm));
  wrong.add(timeSay(h % 12 + 1, m));
  wrong.add(timeSay((h + 10) % 12 + 1, m));
  wrong.delete(answer);
  const why = m === 0 ? "Hora cheia: o'clock." : m === 30 ? "30 minutos é meia hora: half past." : m === 15 ? "15 minutos é um quarto de hora depois: quarter past." : "45 minutos: falta um quarto para a próxima hora: quarter to.";
  return { prompt: "What time is it?", visual: clock(h, m), speakPromptLang: EN, answerText: answer, wrong: [...wrong], steps: [{ text: `O relógio mostra ${h}:${String(m).padStart(2, "0")}. ${why}` }, enStep(answer)], speakAnswerLang: EN, tier };
}
const TIME_LESSON = lesson("Você vai dizer as horas em inglês: o'clock, half past, quarter past e quarter to.", [
  card("Perguntar as horas ⏰", "Pergunte What time is it? Responda com It's e a hora.", [ex("What time is it?", "Que horas são?"), ex("It's three o'clock.", "São três horas.")], clock(3, 0)),
  card("Hora cheia: o'clock 🕒", "Quando os minutos são 00, dizemos o número e o'clock.", [ex("It's seven o'clock.", "São sete horas."), ex("It's twelve o'clock.", "São doze horas.")]),
  card("Meia hora: half past 🕟", "Quando passaram 30 minutos, dizemos half past e a hora.", [ex("It's half past four.", "São quatro e meia.")], clock(4, 30)),
  card("Um quarto: quarter past e quarter to 🕞", "15 minutos depois da hora: quarter past. 15 minutos antes da próxima: quarter to.", [ex("It's quarter past two.", "São duas e quinze."), ex("It's quarter to three.", "Falta um quarto para as três (2:45).")]),
  card("Resumo ⭐", "3:00 three o'clock · 3:30 half past three · 3:15 quarter past three · 3:45 quarter to four."),
], "Pergunte as horas várias vezes por dia: What time is it? e responda em inglês.");

const ROUTINE: readonly Word[] = [
  ["wake up", "acordar", "⏰"], ["brush my teeth", "escovar os dentes", "🪥"], ["take a shower", "tomar banho", "🚿"], ["have breakfast", "tomar café da manhã", "🥣"],
  ["go to school", "ir para a escola", "🏫"], ["have lunch", "almoçar", "🍱"], ["do my homework", "fazer a lição de casa", "📚"], ["play with friends", "brincar com os amigos", "🧸"],
  ["have dinner", "jantar", "🍽️"], ["go to bed", "ir dormir", "🛏️"],
];
const ROUTINE_ITEMS: readonly Item[] = [
  qPE("De manhã, antes de tudo, eu ___.", "wake up", ["go to bed", "have dinner", "do my homework"], "Acordar é a primeira coisa do dia: wake up."),
  qPE("À noite, depois de jantar, eu ___.", "go to bed", ["wake up", "have breakfast", "go to school"], "Dormir é no fim do dia: go to bed."),
  qPE("Como se diz: fazer a lição de casa?", "do my homework", ["make my homework", "wake up", "go to bed"], "Em inglês a lição de casa se faz com do: do my homework (não make)."),
  qPE("Como se diz: escovar os dentes?", "brush my teeth", ["wash my teeth", "take a shower", "wake up"], "Escovar os dentes é brush my teeth."),
  qEE("I wake up at seven. I go to bed at nine. Which one is the morning?", "wake up", ["go to bed", "have dinner", "brush my teeth at night"], [enStep("I wake up at seven. = De manhã."), "Acordar é o começo do dia."], { say: "I wake up at seven. I go to bed at nine. Which one is the morning?" }),
];
const ROUTINE_LESSON = lesson("Você vai contar a sua rotina do dia em inglês.", [
  card("Manhã ☀️", "Vamos ver o que fazemos de manhã.", [ex("I wake up.", "Eu acordo."), ex("I brush my teeth.", "Eu escovo os dentes."), ex("I take a shower.", "Eu tomo banho."), ex("I have breakfast.", "Eu tomo café da manhã.")]),
  card("Tarde 🏫", "O dia continua na escola e em casa.", [ex("I go to school.", "Eu vou para a escola."), ex("I have lunch.", "Eu almoço."), ex("I do my homework.", "Eu faço a lição de casa."), ex("I play with friends.", "Eu brinco com os amigos.")]),
  card("Noite 🌙", "E o dia termina.", [ex("I have dinner.", "Eu janto."), ex("I go to bed.", "Eu vou dormir.")]),
  card("At + hora ⏰", "Para dizer a hora de uma ação usamos at.", [ex("I wake up at seven.", "Eu acordo às sete."), ex("I go to bed at nine.", "Eu vou dormir às nove.")]),
  card("Resumo ⭐", "wake up · brush my teeth · have breakfast · go to school · have lunch · do my homework · have dinner · go to bed."),
], "Conte o seu dia em inglês para alguém antes de dormir: I wake up at… I go to school at…");

const G3_READ = readGen([
  {
    title: "My day",
    text: "I am Leo. I wake up at seven o'clock. I brush my teeth and I have breakfast. I go to school at eight. I have lunch at school. In the afternoon, I do my homework. I go to bed at nine.",
    qs: [
      { q: "What time does Leo wake up?", a: "At seven o'clock.", w: ["At eight o'clock.", "At nine o'clock.", "At six o'clock."], why: "O texto diz: I wake up at seven o'clock." },
      { q: "Onde o Leo almoça?", a: "at school", w: ["at home", "in the park", "at the zoo"], why: "O texto diz: I have lunch at school.", qLang: PT, aLang: EN },
      { q: "When does Leo do his homework?", a: "In the afternoon.", w: ["In the morning.", "At night.", "At lunch."], why: "O texto diz: In the afternoon, I do my homework." },
      { q: "What does Leo do before breakfast?", a: "He brushes his teeth.", w: ["He does his homework.", "He goes to bed.", "He has lunch."], why: "O texto diz: I brush my teeth and I have breakfast (primeiro os dentes)." },
    ],
  },
  {
    title: "My room",
    text: "This is my room. There is a bed next to the window. There are two chairs and a table. There is a lamp on the table. My dog is under the bed. I can see my toys in a box. There are five toys.",
    qs: [
      { q: "Where is the dog?", a: "under the bed", w: ["on the bed", "in the box", "behind the table"], why: "O texto diz: My dog is under the bed." },
      { q: "How many chairs are there?", a: "two", w: ["one", "three", "five"], why: "O texto diz: There are two chairs.", qLang: EN },
      { q: "What is on the table?", a: "a lamp", w: ["a dog", "a bed", "a toy"], why: "O texto diz: There is a lamp on the table." },
      { q: "Quantos brinquedos há na caixa?", a: "five", w: ["two", "three", "four"], why: "O texto diz: There are five toys.", qLang: PT },
    ],
  },
]);
const G3_READ_LESSON = lesson("Você vai ler textos do 3º ano e responder com as palavras do texto.", [
  card("Leia e procure 🔎", "Leia o texto inteiro. Depois leia a pergunta e procure no texto as palavras da pergunta.", [ex("I wake up at seven o'clock.", "Eu acordo às sete horas.")]),
  card("Perguntas com Where, When, What 🧭", "Where é onde, when é quando, what é o quê, how many é quantos.", [ex("Where is the dog?", "Onde está o cachorro?"), ex("When do you do your homework?", "Quando você faz a lição de casa?"), ex("How many chairs are there?", "Quantas cadeiras há?")]),
  card("Vamos fazer juntos 🤝", "Pergunta: Where is the dog? No texto: My dog is under the bed. Resposta: under the bed.", [ex("under the bed", "debaixo da cama")]),
  card("Resumo ⭐", "Leia · ache a frase · responda com as palavras do texto."),
], "Depois de ler, diga uma frase sua usando as mesmas palavras do texto.");

export const ENGL_G3: Record<number, TopicDef[]> = {
  1: [
    topic("en3_have", "Have / Has (Ter)", fillGen(HAVE), HAVE_LESSON),
    topic("en3_can", "Can / Can't (Saber, conseguir)", fillGen(CAN), CAN_LESSON),
    topic("en3_there", "There is / There are (Há)", fillGen(THERE), THERE_LESSON),
  ],
  2: [
    topic("en3_place", "Where is it? in, on, under… (Lugares)", fillGen(PLACE), PLACE_LESSON),
    topic("en3_plural", "Plurals (Plurais)", bankGen(PLURAL_ITEMS), PLURAL_LESSON),
    topic("en3_this", "This, That, These, Those (Este, aquele…)", fillGen(THIS), THIS_LESSON),
  ],
  3: [
    topic("en3_time", "What time is it? (Que horas são?)", timeGen, TIME_LESSON),
    topic("en3_routine", "My Day (Minha rotina)", mixGen(vocabGen(ROUTINE), bankGen(ROUTINE_ITEMS)), ROUTINE_LESSON),
    topic("en3_read", "Reading: my day and my room (Leitura)", G3_READ, G3_READ_LESSON),
  ],
};

