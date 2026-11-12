// ingles4.ts — Inglês: 4º ano (presente simples, advérbios de frequência, perguntas com wh-, do/does, presente contínuo, hobbies, possessivos, cidade, leitura)
import { type TopicDef, mixGen } from "../core";
import {
  type Fill, type Item, type Word, PT, bankGen, card, enStep, ex, fillGen, lesson,
  qEE, qPE, readGen, tbl, tiles, topic, vocabGen,
} from "./ingles";

/* ======================= 4º ano ======================= */

const PRESENT: readonly Fill[] = [
  { s: "He ___ to school every day.", a: "goes", w: ["go", "going", "gos"], why: "Com he, o verbo ganha es: go → goes.", pt: "Ele vai à escola todo dia." },
  { s: "She ___ TV after dinner.", a: "watches", w: ["watch", "watchs", "watching"], why: "Verbo terminado em ch ganha es: watches.", pt: "Ela assiste TV depois do jantar." },
  { s: "They ___ soccer on Sundays.", a: "play", w: ["plays", "playing", "are play"], why: "Com they o verbo fica sem s: play.", pt: "Eles jogam futebol aos domingos." },
  { s: "My mother ___ in a hospital.", a: "works", w: ["work", "working", "is work"], why: "My mother = she: works (com s).", pt: "Minha mãe trabalha num hospital." },
  { s: "I ___ milk every morning.", a: "drink", w: ["drinks", "drinking", "drank"], why: "Com I o verbo fica sem s: drink.", pt: "Eu bebo leite toda manhã." },
  { s: "My brother ___ his teeth twice a day.", a: "brushes", w: ["brush", "brushs", "brushing"], why: "Verbo terminado em sh ganha es: brushes.", pt: "Meu irmão escova os dentes duas vezes por dia." },
  { s: "She ___ English at school.", a: "studies", w: ["studys", "study", "studyes"], why: "Consoante + y: troca o y por ies: studies.", pt: "Ela estuda inglês na escola." },
  { s: "We ___ lunch at noon.", a: "have", w: ["has", "having", "haves"], why: "Com we usamos have.", pt: "Nós almoçamos ao meio-dia." },
  { s: "He ___ a lot of books.", a: "reads", w: ["read", "reading", "readed"], why: "Com he o verbo ganha s: reads.", pt: "Ele lê muitos livros." },
  { s: "It ___ a lot in summer.", a: "rains", w: ["rain", "raining", "rainy"], why: "Com it o verbo ganha s: rains.", pt: "Chove muito no verão." },
  { s: "The bus ___ at eight o'clock.", a: "leaves", w: ["leave", "leaving", "leaved"], why: "The bus = it: leaves (com s).", pt: "O ônibus sai às oito." },
  { s: "My dog ___ a ball every day.", a: "catches", w: ["catch", "catchs", "catching"], why: "Verbo terminado em ch ganha es: catches.", pt: "Meu cachorro pega uma bola todo dia." },
];
const PRESENT_LESSON = lesson("Você vai falar do que acontece sempre: o presente simples.", [
  card("Para que serve? 🔁", "O presente simples fala de hábitos e de coisas que sempre acontecem.", [ex("I drink milk every morning.", "Eu bebo leite toda manhã."), ex("The sun rises in the east.", "O sol nasce no leste.")]),
  card("Com he, she, it: s no verbo ✨", "Com I, you, we e they o verbo fica igual. Com he, she e it ele ganha s.", [ex("I play soccer.", "Eu jogo futebol."), ex("She plays soccer.", "Ela joga futebol.")]),
  card("Es e ies 📝", "Verbos terminados em s, sh, ch, x e o ganham es. Consoante + y vira ies.", [ex("go → goes", "ir"), ex("watch → watches", "assistir"), ex("brush → brushes", "escovar"), ex("study → studies", "estudar")], tbl(["Termina em", "Ganha", "Exemplo"], [["maioria", "s", "plays"], ["s, sh, ch, x, o", "es", "watches"], ["consoante + y", "ies", "studies"]])),
  card("Vamos fazer juntos 🤝", "My mother ___ in a hospital. My mother = she. Work + s = works.", [ex("My mother works in a hospital.", "Minha mãe trabalha num hospital.")]),
  card("Resumo ⭐", "I/you/we/they + verbo · he/she/it + verbo com s/es/ies."),
], "Fale da rotina da família: My father works. My sister studies. We have dinner at seven.");

const FREQ: readonly Fill[] = [
  { s: "I ___ brush my teeth every day. (sempre, 100%)", a: "always", w: ["never", "sometimes", "rarely"], why: "Todo dia, sem falhar: always.", pt: "Eu sempre escovo os dentes." },
  { s: "He ___ eats breakfast. (nunca, 0%)", a: "never", w: ["always", "usually", "often"], why: "Zero vezes: never.", pt: "Ele nunca toma café da manhã." },
  { s: "She ___ goes to the park on Sundays. (às vezes)", a: "sometimes", w: ["never", "always", "usually"], why: "De vez em quando: sometimes.", pt: "Ela às vezes vai ao parque aos domingos." },
  { s: "We ___ have rice for lunch. (quase sempre, 90%)", a: "usually", w: ["never", "rarely", "sometimes"], why: "Quase sempre: usually.", pt: "Nós geralmente almoçamos arroz." },
  { s: "They ___ play video games. (muitas vezes)", a: "often", w: ["never", "always", "rarely"], why: "Muitas vezes: often.", pt: "Eles muitas vezes jogam videogame." },
  { s: "He is ___ happy. (sempre)", a: "always", w: ["never", "rarely", "sometimes"], why: "Com o verbo be, o advérbio vem depois: is always happy.", pt: "Ele está sempre feliz." },
  { s: "She is ___ late. (nunca)", a: "never", w: ["always", "often", "usually"], why: "Depois do verbo be: is never late.", pt: "Ela nunca chega atrasada." },
];
const FREQ_ITEMS: readonly Item[] = [
  qEE("Which sentence is correct?", "I always eat breakfast.", ["I eat always breakfast.", "I breakfast always eat.", "Eat I always breakfast."], [enStep("I always eat breakfast."), "O advérbio vem antes do verbo: always eat."], { say: "Which sentence is correct?" }),
  qEE("Which sentence is correct?", "She is never late.", ["She never is late.", "She is late never.", "Never she is late."], [enStep("She is never late."), "Com o verbo be, o advérbio vem depois: is never."], { say: "Which sentence is correct?" }),
  qPE("Qual palavra quer dizer NUNCA?", "never", ["always", "often", "sometimes"], "Never = nunca (0%)."),
  qPE("Qual palavra quer dizer SEMPRE?", "always", ["never", "rarely", "sometimes"], "Always = sempre (100%)."),
  qPE("Qual palavra quer dizer ÀS VEZES?", "sometimes", ["always", "never", "usually"], "Sometimes = às vezes."),
  qPE("Qual palavra quer dizer RARAMENTE?", "rarely", ["always", "often", "usually"], "Rarely = raramente (quase nunca)."),
];
const FREQ_LESSON = lesson("Você vai dizer com que frequência faz as coisas: always, usually, often, sometimes, rarely e never.", [
  card("Quantas vezes? 📊", "Estas palavras mostram a frequência: de sempre a nunca.", [ex("always", "sempre"), ex("usually", "geralmente"), ex("often", "muitas vezes"), ex("sometimes", "às vezes"), ex("rarely", "raramente"), ex("never", "nunca")], tbl(["Palavra", "Quanto"], [["always", "100% 🟩🟩🟩🟩🟩"], ["usually", "80–90% 🟩🟩🟩🟩⬜"], ["often", "60–70% 🟩🟩🟩⬜⬜"], ["sometimes", "40% 🟩🟩⬜⬜⬜"], ["rarely", "10% 🟩⬜⬜⬜⬜"], ["never", "0% ⬜⬜⬜⬜⬜"]])),
  card("Onde colocar? 📍", "Antes do verbo principal: I always eat. Depois do verbo be: She is never late.", [ex("I always eat breakfast.", "Eu sempre tomo café da manhã."), ex("She is never late.", "Ela nunca chega atrasada.")]),
  card("Vamos fazer juntos 🤝", "Ele nunca come café da manhã: He never eats breakfast. Repare: never já é negativo, então o verbo não precisa de not.", [ex("He never eats breakfast.", "Ele nunca toma café da manhã.")]),
  card("Resumo ⭐", "always 100% · usually · often · sometimes · rarely · never 0%. Antes do verbo, depois do be."),
], "Faça um quadro da semana e diga com que frequência você faz cada coisa.");

const WH: readonly Fill[] = [
  { s: "___ is your name?", a: "What", w: ["Who", "Where", "When"], why: "What = o que, qual.", pt: "Qual é o seu nome?" },
  { s: "___ is that boy? (quem)", a: "Who", w: ["What", "Where", "Why"], why: "Who = quem (pessoa).", pt: "Quem é aquele menino?" },
  { s: "___ do you live? (onde)", a: "Where", w: ["When", "Who", "Why"], why: "Where = onde (lugar).", pt: "Onde você mora?" },
  { s: "___ is your birthday? (quando)", a: "When", w: ["Where", "Who", "What"], why: "When = quando (tempo).", pt: "Quando é o seu aniversário?" },
  { s: "___ are you sad? (por quê)", a: "Why", w: ["When", "Where", "Who"], why: "Why = por quê (motivo).", pt: "Por que você está triste?" },
  { s: "___ old are you? (quão velho)", a: "How", w: ["What", "Who", "Where"], why: "How old = quantos anos.", pt: "Quantos anos você tem?" },
  { s: "___ many books do you have? (quantos)", a: "How", w: ["What", "Who", "When"], why: "How many = quantos.", pt: "Quantos livros você tem?" },
  { s: "___ is your favorite color? (qual)", a: "What", w: ["Who", "Where", "How"], why: "What é usado para qual/o quê.", pt: "Qual é a sua cor favorita?" },
  { s: "___ is your teacher? (quem)", a: "Who", w: ["What", "Where", "How"], why: "Who = quem.", pt: "Quem é o seu professor?" },
  { s: "___ time is it?", a: "What", w: ["Who", "Where", "Why"], why: "What time = que horas.", pt: "Que horas são?" },
  { s: "___ do you go to school? (de ônibus)", a: "How", w: ["Who", "When", "Why"], why: "How = de que jeito.", pt: "Como você vai à escola?" },
  { s: "___ do you have lunch? (na cantina)", a: "Where", w: ["Who", "Why", "How"], why: "Where = onde.", pt: "Onde você almoça?" },
];
const WH_ITEMS: readonly Item[] = [
  qEE("“Because I'm tired.” answers…", "Why are you sleeping?", ["Who are you?", "Where are you?", "When is it?"], [enStep("Why are you sleeping? — Because I'm tired."), "Because = porque. Why pergunta o motivo."], { say: "Because I'm tired. answers…" }),
  qEE("“At seven o'clock.” answers…", "When do you wake up?", ["Where do you wake up?", "Who wakes up?", "Why do you wake up?"], [enStep("When do you wake up? — At seven o'clock."), "When pergunta o momento."], { say: "At seven o'clock. answers…" }),
  qEE("“In Tokyo.” answers…", "Where do you live?", ["Who do you live?", "When do you live?", "Why do you live?"], [enStep("Where do you live? — In Tokyo."), "Where pergunta o lugar."], { say: "In Tokyo. answers…" }),
];
const WH_LESSON = lesson("Você vai fazer perguntas com what, who, where, when, why e how.", [
  card("As palavras de pergunta ❓", "Cada palavra pergunta uma coisa diferente.", [ex("What", "o que, qual"), ex("Who", "quem"), ex("Where", "onde"), ex("When", "quando"), ex("Why", "por quê"), ex("How", "como")], tbl(["Pergunta", "Resposta é…"], [["What", "uma coisa"], ["Who", "uma pessoa"], ["Where", "um lugar"], ["When", "um momento"], ["Why", "um motivo (because)"], ["How", "um jeito ou quantidade"]])),
  card("How tem parceiros 🤝", "How old = quantos anos. How many = quantos (coisas contáveis). How much = quanto.", [ex("How old are you?", "Quantos anos você tem?"), ex("How many books do you have?", "Quantos livros você tem?")]),
  card("Vamos fazer juntos 🤝", "Where do you live? A resposta é um lugar: In Tokyo.", [ex("Where do you live?", "Onde você mora?"), ex("In Tokyo.", "Em Tóquio.")]),
  card("Resumo ⭐", "What coisa · Who pessoa · Where lugar · When tempo · Why motivo · How jeito/quantos."),
], "Brinque de entrevista: faça seis perguntas, uma com cada palavra, a um familiar.");

const DOES: readonly Fill[] = [
  { s: "___ you like music?", a: "Do", w: ["Does", "Are", "Is"], why: "Com you usamos Do.", pt: "Você gosta de música?" },
  { s: "___ she play tennis?", a: "Does", w: ["Do", "Is", "Are"], why: "Com she usamos Does.", pt: "Ela joga tênis?" },
  { s: "He ___ not play soccer.", a: "does", w: ["do", "is", "are"], why: "Negativa com he: does not (doesn't).", pt: "Ele não joga futebol." },
  { s: "They ___ not live here.", a: "do", w: ["does", "is", "are"], why: "Negativa com they: do not (don't).", pt: "Eles não moram aqui." },
  { s: "Does he ___ English?", a: "speak", w: ["speaks", "speaking", "to speak"], why: "Depois de does o verbo volta ao normal, sem s: speak.", pt: "Ele fala inglês?" },
  { s: "I ___ not eat meat.", a: "do", w: ["does", "am", "is"], why: "Negativa com I: do not (don't).", pt: "Eu não como carne." },
  { s: "___ your mom work on Sundays?", a: "Does", w: ["Do", "Is", "Are"], why: "Your mom = she: Does.", pt: "Sua mãe trabalha aos domingos?" },
  { s: "What ___ you eat for breakfast?", a: "do", w: ["does", "are", "is"], why: "Pergunta com you: What do you…?", pt: "O que você come no café da manhã?" },
  { s: "Where ___ he live?", a: "does", w: ["do", "is", "are"], why: "Pergunta com he: Where does he…?", pt: "Onde ele mora?" },
  { s: "She doesn't ___ milk.", a: "drink", w: ["drinks", "drinking", "drank"], why: "Depois de doesn't o verbo fica sem s: drink.", pt: "Ela não bebe leite." },
  { s: "Do they ___ on Sundays?", a: "play", w: ["plays", "playing", "played"], why: "Depois de do o verbo fica simples: play.", pt: "Eles jogam aos domingos?" },
  { s: "We ___ not have a dog.", a: "do", w: ["does", "is", "are"], why: "Negativa com we: do not (don't).", pt: "Nós não temos cachorro." },
];
const DOES_LESSON = lesson("Você vai perguntar e negar no presente simples com do e does.", [
  card("Do e does: os ajudantes 🧰", "Para perguntar e para dizer não, usamos do ou does. Do com I, you, we, they. Does com he, she, it.", [ex("Do you like music?", "Você gosta de música?"), ex("Does she play tennis?", "Ela joga tênis?")]),
  card("Don't e doesn't 🙅", "Para dizer não: don't (do not) ou doesn't (does not).", [ex("I don't eat meat.", "Eu não como carne."), ex("He doesn't play soccer.", "Ele não joga futebol.")]),
  card("O verbo volta ao normal ✅", "Depois de do, does, don't e doesn't, o verbo fica sem s. O s já está no does!", [ex("Does he speak English?", "Ele fala inglês?"), ex("She doesn't drink milk.", "Ela não bebe leite.")]),
  card("Respostas curtas 💬", "Yes, I do. · No, I don't. · Yes, she does. · No, she doesn't.", [ex("Yes, I do.", "Sim, eu gosto."), ex("No, she doesn't.", "Não, ela não.")]),
  card("Resumo ⭐", "Do/Don't: I, you, we, they · Does/Doesn't: he, she, it · verbo sem s depois."),
], "Faça cinco perguntas com Do you…? para um familiar e anote as respostas.");

const CONT: readonly Fill[] = [
  { s: "I am ___ now.", a: "reading", w: ["read", "reads", "to read"], why: "Presente contínuo: am/is/are + verbo com ing.", pt: "Eu estou lendo agora." },
  { s: "She is ___ a book.", a: "reading", w: ["read", "reads", "to read"], why: "is + verbo com ing: reading.", pt: "Ela está lendo um livro." },
  { s: "They are ___ soccer.", a: "playing", w: ["play", "plays", "played"], why: "are + playing.", pt: "Eles estão jogando futebol." },
  { s: "He is ___ his homework.", a: "doing", w: ["do", "does", "done"], why: "is + doing.", pt: "Ele está fazendo a lição." },
  { s: "We are ___ TV.", a: "watching", w: ["watch", "watches", "watched"], why: "are + watching.", pt: "Nós estamos assistindo TV." },
  { s: "The baby is ___.", a: "sleeping", w: ["sleep", "sleeps", "slept"], why: "is + sleeping.", pt: "O bebê está dormindo." },
  { s: "It is ___ outside.", a: "raining", w: ["rain", "rains", "rained"], why: "is + raining.", pt: "Está chovendo lá fora." },
  { s: "I am ___ my teeth.", a: "brushing", w: ["brush", "brushes", "brushed"], why: "am + brushing.", pt: "Estou escovando os dentes." },
  { s: "What are you ___?", a: "doing", w: ["do", "does", "done"], why: "Pergunta: What are you doing?", pt: "O que você está fazendo?" },
  { s: "The dog is ___ in the garden.", a: "running", w: ["run", "runs", "ran"], why: "run dobra o n: running.", pt: "O cachorro está correndo no jardim." },
  { s: "She is ___ a cake.", a: "making", w: ["make", "makes", "made"], why: "make perde o e: making.", pt: "Ela está fazendo um bolo." },
  { s: "He ___ swimming now.", a: "is", w: ["are", "am", "be"], why: "He pede is.", pt: "Ele está nadando agora." },
  { s: "They ___ eating lunch.", a: "are", w: ["is", "am", "be"], why: "They pede are.", pt: "Eles estão almoçando." },
  { s: "Listen! Someone ___ singing.", a: "is", w: ["are", "am", "be"], why: "Someone = alguém (uma pessoa): is.", pt: "Escute! Alguém está cantando." },
];
const ING_ITEMS: readonly Item[] = [
  qEE("Add -ing to <b>run</b>.", "running", ["runing", "runeing", "runming"], [enStep("run → running"), "Verbo curto com consoante-vogal-consoante dobra a última letra."], { say: "Add ing to run." }),
  qEE("Add -ing to <b>swim</b>.", "swimming", ["swiming", "swimeing", "swimmeing"], [enStep("swim → swimming"), "Dobra o m: swimming."], { say: "Add ing to swim." }),
  qEE("Add -ing to <b>write</b>.", "writing", ["writeing", "writting", "wrting"], [enStep("write → writing"), "Verbo terminado em e perde o e: writing."], { say: "Add ing to write." }),
  qEE("Add -ing to <b>sit</b>.", "sitting", ["siting", "siteing", "sitiing"], [enStep("sit → sitting"), "Dobra o t: sitting."], { say: "Add ing to sit." }),
  qEE("Add -ing to <b>dance</b>.", "dancing", ["danceing", "dancting", "danceng"], [enStep("dance → dancing"), "Perde o e: dancing."], { say: "Add ing to dance." }),
  qEE("Add -ing to <b>play</b>.", "playing", ["plaing", "playying", "playeing"], [enStep("play → playing"), "Termina em vogal + y: só acrescenta ing."], { say: "Add ing to play." }),
];
const CONT_LESSON = lesson("Você vai falar do que está acontecendo agora: o presente contínuo.", [
  card("Agora mesmo ⏱️", "Use am, is ou are + verbo com ing para falar do que acontece neste momento.", [ex("I am reading.", "Eu estou lendo."), ex("She is playing.", "Ela está brincando."), ex("They are eating.", "Eles estão comendo.")]),
  card("Qual verbo be? 🧩", "I → am. He, she, it → is. We, you, they → are.", [ex("I am brushing my teeth.", "Estou escovando os dentes."), ex("He is sleeping.", "Ele está dormindo.")]),
  card("Como escrever o ing ✍️", "A maioria só ganha ing. Terminou em e? Tira o e. Verbo curto com consoante-vogal-consoante? Dobra a última letra.", [ex("play → playing", "brincar"), ex("write → writing", "escrever"), ex("run → running", "correr"), ex("swim → swimming", "nadar")]),
  card("Perguntar e responder ❓", "Pergunta: What are you doing? Resposta: I am… Sinais de agora: now, right now, listen!, look!", [ex("What are you doing?", "O que você está fazendo?"), ex("I am reading a book.", "Estou lendo um livro.")]),
  card("Resumo ⭐", "am/is/are + verbo-ing = acontecendo agora."),
], "Narre o que as pessoas de casa estão fazendo: Mom is cooking. Dad is reading.");

const HOBBIES: readonly Word[] = [
  ["play soccer", "jogar futebol", "⚽"], ["play the piano", "tocar piano", "🎹"], ["swim", "nadar", "🏊"], ["draw", "desenhar", "🎨"],
  ["sing", "cantar", "🎤"], ["dance", "dançar", "💃"], ["read books", "ler livros", "📚"], ["ride a bike", "andar de bicicleta", "🚲"],
  ["play video games", "jogar videogame", "🎮"], ["cook", "cozinhar", "🍳"], ["take photos", "tirar fotos", "📷"], ["play basketball", "jogar basquete", "🏀"],
];
const HOBBIES_ITEMS: readonly Item[] = [
  qPE("Como dizer: Eu gosto de nadar?", "I like swimming.", ["I like swim.", "I likes swimming.", "I am like swimming."], ["Depois de like pode vir o verbo com ing: I like swimming.", "Like não muda com I (sem s)."]),
  qPE("Como dizer: Ela gosta de desenhar?", "She likes drawing.", ["She like drawing.", "She likes draw.", "She is like drawing."], ["Com she: likes + verbo com ing.", "She likes drawing."]),
  qEE("What do you do on weekends? — I ___ soccer.", "play", ["plays", "playing", "am play"], [enStep("I play soccer."), "Com I o verbo fica simples: play."], { say: "What do you do on weekends? I blank soccer." }),
];
const HOBBIES_LESSON = lesson("Você vai falar dos seus hobbies e do que gosta de fazer.", [
  card("Esportes ⚽", "Com esportes de bola usamos play.", [ex("play soccer", "jogar futebol"), ex("play basketball", "jogar basquete"), ex("play video games", "jogar videogame")], tiles([["⚽", "play soccer"], ["🏀", "play basketball"], ["🎮", "video games"]])),
  card("Música e arte 🎨", "Cantar, dançar, desenhar e tocar um instrumento.", [ex("sing", "cantar"), ex("dance", "dançar"), ex("draw", "desenhar"), ex("play the piano", "tocar piano")], tiles([["🎤", "sing"], ["💃", "dance"], ["🎨", "draw"], ["🎹", "play the piano"]])),
  card("Outros hobbies 📷", "Mais coisas divertidas.", [ex("swim", "nadar"), ex("read books", "ler livros"), ex("ride a bike", "andar de bicicleta"), ex("cook", "cozinhar"), ex("take photos", "tirar fotos")]),
  card("Falando de gostos ❤️", "Use I like + verbo com ing.", [ex("I like swimming.", "Eu gosto de nadar."), ex("She likes drawing.", "Ela gosta de desenhar.")]),
  card("Resumo ⭐", "play + esporte/jogo · like + verbo-ing · What do you do on weekends?"),
], "Pergunte para cada pessoa da família: What do you like doing?");

const POSS: readonly Fill[] = [
  { s: "This is Ken. ___ bag is blue. (a bolsa DELE)", a: "His", w: ["Her", "Their", "Our"], why: "Pertence a um menino: his.", pt: "Esta é a bolsa dele." },
  { s: "This is Mia. ___ bag is red. (a bolsa DELA)", a: "Her", w: ["His", "Their", "Our"], why: "Pertence a uma menina: her.", pt: "Esta é a bolsa dela." },
  { s: "We love ___ school. (a NOSSA escola)", a: "our", w: ["my", "their", "your"], why: "Nosso/nossa = our.", pt: "Nós amamos a nossa escola." },
  { s: "They like ___ teacher. (a professora DELES)", a: "their", w: ["our", "her", "his"], why: "Deles/delas = their.", pt: "Eles gostam da professora deles." },
  { s: "You have ___ book. (o SEU livro, de você)", a: "your", w: ["my", "his", "her"], why: "Seu/sua (de você) = your.", pt: "Você tem o seu livro." },
  { s: "The dog wags ___ tail. (o rabo DELE, do cachorro)", a: "its", w: ["his", "her", "their"], why: "Para animais e coisas usamos its.", pt: "O cachorro abana o rabo." },
  { s: "I clean ___ room. (o MEU quarto)", a: "my", w: ["your", "his", "her"], why: "Meu/minha = my.", pt: "Eu limpo o meu quarto." },
  { s: "Whose bag is this? It's ___. (da Ana)", a: "Ana's", w: ["Anas", "Ana", "Ana is"], why: "Para dizer de quem é, usamos 's: Ana's.", pt: "De quem é a bolsa? É da Ana." },
  { s: "This is ___ bike. (a bicicleta do Tom)", a: "Tom's", w: ["Toms", "Toms'", "Tom is"], why: "Dono + 's + coisa: Tom's bike.", pt: "Esta é a bicicleta do Tom." },
  { s: "That is my ___ book. (o livro da minha irmã)", a: "sister's", w: ["sisters", "sister", "sisters'"], why: "Uma só irmã: sister's (com apóstrofo antes do s).", pt: "Aquele é o livro da minha irmã." },
];
const POSS_LESSON = lesson("Você vai dizer de quem são as coisas: my, your, his, her, its, our, their e 's.", [
  card("Meu, seu, dele, dela 👤", "Estas palavras vêm antes do nome da coisa e mostram o dono.", [ex("my", "meu, minha"), ex("your", "seu, sua"), ex("his", "dele"), ex("her", "dela"), ex("its", "dele/dela (bicho, coisa)"), ex("our", "nosso"), ex("their", "deles")], tbl(["Dono", "Palavra"], [["I", "my"], ["you", "your"], ["he", "his"], ["she", "her"], ["it", "its"], ["we", "our"], ["they", "their"]])),
  card("Cuidado com his e her ⚠️", "O que importa é o dono, não a coisa. Bolsa de menino: his bag. Bolsa de menina: her bag.", [ex("This is Ken. His bag is blue.", "Esta é a bolsa do Ken."), ex("This is Mia. Her bag is red.", "Esta é a bolsa da Mia.")]),
  card("O apóstrofo 's ✏️", "Para dizer de quem é, ponha 's depois do dono: Tom's bike, my sister's book.", [ex("Tom's bike", "a bicicleta do Tom"), ex("my sister's book", "o livro da minha irmã"), ex("Whose bag is this?", "De quem é esta bolsa?")]),
  card("Resumo ⭐", "my · your · his · her · its · our · their + coisa. Dono + 's + coisa."),
], "Pegue objetos da casa e diga de quem são: This is Dad's cup. That is my brother's ball.");

const TOWN: readonly Word[] = [
  ["school", "escola", "🏫"], ["hospital", "hospital", "🏥"], ["library", "biblioteca", "📚"], ["supermarket", "supermercado", "🛒"], ["park", "parque", "🌳"],
  ["post office", "correio", "📮"], ["bank", "banco", "🏦"], ["restaurant", "restaurante", "🍽️"], ["bus station", "rodoviária", "🚌"],
  ["police station", "delegacia", "👮"], ["cinema", "cinema", "🎬"], ["bakery", "padaria", "🥖"],
];
const TOWN_ITEMS: readonly Item[] = [
  qPE("Onde você compra pão?", "at the bakery", ["at the bank", "at the hospital", "at the library"], "Pão se compra na padaria: bakery."),
  qPE("Onde você pega livros emprestados?", "at the library", ["at the bank", "at the bakery", "at the cinema"], "Livros emprestados: library (biblioteca)."),
  qPE("Onde você vê um filme?", "at the cinema", ["at the hospital", "at the bank", "at the park"], "Filme: cinema."),
  qPE("Onde você manda uma carta?", "at the post office", ["at the bakery", "at the cinema", "at the school"], "Cartas: post office."),
  qPE("Onde um médico trabalha?", "at the hospital", ["at the bakery", "at the cinema", "at the park"], "Médicos: hospital."),
  qPE("Onde você guarda dinheiro?", "at the bank", ["at the park", "at the cinema", "at the bakery"], "Dinheiro: bank (banco)."),
];
const TOWN_LESSON = lesson("Você vai dizer os lugares da cidade em inglês.", [
  card("Lugares para aprender e cuidar 🏫", "Escola, biblioteca e hospital.", [ex("school", "escola"), ex("library", "biblioteca"), ex("hospital", "hospital")], tiles([["🏫", "school"], ["📚", "library"], ["🏥", "hospital"]])),
  card("Lugares para comprar 🛒", "Para fazer compras e comer.", [ex("supermarket", "supermercado"), ex("bakery", "padaria"), ex("restaurant", "restaurante"), ex("bank", "banco")], tiles([["🛒", "supermarket"], ["🥖", "bakery"], ["🍽️", "restaurant"], ["🏦", "bank"]])),
  card("Lugares para se divertir e se locomover 🎬", "Parque, cinema, correio, rodoviária e delegacia.", [ex("park", "parque"), ex("cinema", "cinema"), ex("post office", "correio"), ex("bus station", "rodoviária"), ex("police station", "delegacia")]),
  card("Onde? at, in 📍", "Usamos at para falar de um lugar onde fazemos algo: at school, at the bank, at the library.", [ex("I am at school.", "Estou na escola."), ex("She is at the bank.", "Ela está no banco.")]),
  card("Resumo ⭐", "school · library · hospital · supermarket · bakery · restaurant · bank · park · cinema · post office."),
], "Faça um mapa do seu bairro e escreva os nomes dos lugares em inglês.");

const G4_READ = readGen([
  {
    title: "Mia's Saturday",
    text: "Mia usually gets up at eight on Saturdays. She always eats toast and drinks milk. Then she goes to the park with her dog. Mia is playing with the dog now. In the afternoon, she sometimes visits her grandmother. They bake cookies together.",
    qs: [
      { q: "What does Mia always eat for breakfast?", a: "toast", w: ["rice", "cookies", "pizza"], why: "O texto diz: She always eats toast." },
      { q: "Where does Mia go with her dog?", a: "to the park", w: ["to school", "to the library", "to the bank"], why: "O texto diz: she goes to the park with her dog." },
      { q: "What is Mia doing now?", a: "She is playing with the dog.", w: ["She is baking cookies.", "She is sleeping.", "She is eating toast."], why: "O texto diz: Mia is playing with the dog now." },
      { q: "Com que frequência Mia visita a avó?", a: "sometimes", w: ["always", "never", "usually"], why: "O texto diz: she sometimes visits her grandmother.", qLang: PT },
    ],
  },
  {
    title: "My town",
    text: "I live in a small town. There is a library next to my school. There are two parks and a big supermarket. My father works at the bank. My mother is a doctor and she works at the hospital. Our town is quiet, and we love it.",
    qs: [
      { q: "Where does the writer's father work?", a: "at the bank", w: ["at the hospital", "at the library", "at the supermarket"], why: "O texto diz: My father works at the bank." },
      { q: "What is next to the school?", a: "the library", w: ["the bank", "the park", "the hospital"], why: "O texto diz: There is a library next to my school." },
      { q: "How many parks are there?", a: "two", w: ["one", "three", "four"], why: "O texto diz: There are two parks." },
      { q: "A mãe é…", a: "médica", w: ["professora", "padeira", "cozinheira"], why: "O texto diz: My mother is a doctor.", qLang: PT, aLang: PT },
    ],
  },
]);
const G4_READ_LESSON = lesson("Você vai ler textos mais longos e achar as informações certas.", [
  card("Leia em partes 📖", "Leia uma frase de cada vez. Em cada frase, ache quem, o quê, onde e quando.", [ex("Mia usually gets up at eight.", "A Mia geralmente acorda às oito.")]),
  card("Palavras-pista 🔍", "Palavras como always, sometimes, now, next to, at ajudam a achar a resposta.", [ex("She sometimes visits her grandmother.", "Às vezes ela visita a avó.")]),
  card("Vamos fazer juntos 🤝", "Pergunta: Where does Mia go with her dog? Procure with her dog: she goes to the park with her dog.", [ex("to the park", "ao parque")]),
  card("Resumo ⭐", "Leia por partes · ache a frase certa · confira com as palavras-pista."),
], "Depois de ler, escreva duas frases suas com always ou sometimes.");

export const ENGL_G4: Record<number, TopicDef[]> = {
  1: [
    topic("en4_present", "Simple Present (Presente simples)", fillGen(PRESENT), PRESENT_LESSON),
    topic("en4_freq", "Always, Never… (Frequência)", mixGen(fillGen(FREQ), bankGen(FREQ_ITEMS)), FREQ_LESSON),
    topic("en4_wh", "Wh- Questions (Perguntas)", mixGen(fillGen(WH), bankGen(WH_ITEMS)), WH_LESSON),
  ],
  2: [
    topic("en4_do", "Do / Does (Perguntas e negativas)", fillGen(DOES), DOES_LESSON),
    topic("en4_cont", "Present Continuous (Agora)", mixGen(fillGen(CONT), bankGen(ING_ITEMS)), CONT_LESSON),
    topic("en4_hobbies", "Hobbies and Sports (Hobbies)", mixGen(vocabGen(HOBBIES), bankGen(HOBBIES_ITEMS)), HOBBIES_LESSON),
  ],
  3: [
    topic("en4_poss", "My, His, Her… and 's (Possessivos)", fillGen(POSS), POSS_LESSON),
    topic("en4_town", "Places in Town (A cidade)", mixGen(vocabGen(TOWN), bankGen(TOWN_ITEMS)), TOWN_LESSON),
    topic("en4_read", "Reading: Mia and my town (Leitura)", G4_READ, G4_READ_LESSON),
  ],
};
