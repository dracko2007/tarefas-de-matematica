// ingles6.ts — Inglês: 6º ano (present perfect, modais, 1st conditional, phrasal verbs, ordem das palavras, in/on/at, expressões, leitura, revisão)
import { type TopicDef, mixGen } from "../core";
import {
  type Fill, type Item, PT, bankGen, card, enStep, ex, fillGen, lesson,
  qEE, qEP, readGen, tbl, topic,
} from "./ingles";

/* ======================= 6º ano ======================= */

const PERFECT: readonly Fill[] = [
  { s: "I ___ never seen a whale.", a: "have", w: ["has", "am", "did"], why: "Present perfect: have/has + particípio. Com I usamos have.", pt: "Eu nunca vi uma baleia." },
  { s: "She ___ lived here for ten years.", a: "has", w: ["have", "is", "did"], why: "Com she usamos has.", pt: "Ela mora aqui há dez anos." },
  { s: "They have ___ their homework.", a: "finished", w: ["finish", "finishing", "finishes"], why: "Have + particípio (finished).", pt: "Eles terminaram a lição." },
  { s: "He has ___ to Brazil.", a: "been", w: ["be", "was", "being"], why: "O particípio de be é been.", pt: "Ele já esteve no Brasil." },
  { s: "Have you ever ___ sushi?", a: "eaten", w: ["ate", "eat", "eating"], why: "O particípio de eat é eaten.", pt: "Você já comeu sushi?" },
  { s: "We have known each other ___ 2020.", a: "since", w: ["for", "from", "at"], why: "Since + ponto de partida (2020, Monday).", pt: "Nos conhecemos desde 2020." },
  { s: "I have lived here ___ five years.", a: "for", w: ["since", "from", "at"], why: "For + duração (five years).", pt: "Moro aqui há cinco anos." },
  { s: "She has already ___ her room.", a: "cleaned", w: ["clean", "cleans", "cleaning"], why: "Have/has + particípio: cleaned.", pt: "Ela já limpou o quarto." },
  { s: "___ you finished your homework yet?", a: "Have", w: ["Has", "Did", "Are"], why: "Com you: Have you + particípio?", pt: "Você já terminou a lição?" },
  { s: "He hasn't ___ breakfast yet.", a: "eaten", w: ["ate", "eat", "eats"], why: "Hasn't + particípio (eaten).", pt: "Ele ainda não tomou café da manhã." },
  { s: "I have ___ my keys. (perdi)", a: "lost", w: ["lose", "losing", "loses"], why: "O particípio de lose é lost.", pt: "Eu perdi as minhas chaves." },
  { s: "Have they ___ the news?", a: "heard", w: ["hear", "hears", "hearing"], why: "O particípio de hear é heard.", pt: "Eles ouviram as notícias?" },
];
const PERFECT_LESSON = lesson("Você vai falar de experiências e do que começou no passado e continua: o present perfect.", [
  card("Have/has + particípio 🧩", "Use have (I, you, we, they) ou has (he, she, it) e o particípio do verbo. Nos regulares o particípio é igual ao passado (ed).", [ex("I have finished.", "Eu terminei."), ex("She has lived here.", "Ela mora aqui.")]),
  card("Particípios irregulares 📚", "Alguns precisam ser decorados.", [ex("be → been", "ser/estar"), ex("eat → eaten", "comer"), ex("go → gone", "ir"), ex("see → seen", "ver"), ex("lose → lost", "perder"), ex("hear → heard", "ouvir")]),
  card("Já viveu isso? Ever e never 🌍", "Ever pergunta se alguma vez na vida. Never diz que nunca aconteceu.", [ex("Have you ever eaten sushi?", "Você já comeu sushi?"), ex("I have never seen a whale.", "Eu nunca vi uma baleia.")]),
  card("For e since ⏳", "For + quanto tempo (for five years). Since + desde quando (since 2020).", [ex("I have lived here for five years.", "Moro aqui há cinco anos."), ex("We have known each other since 2020.", "Nos conhecemos desde 2020.")]),
  card("Already e yet ✅", "Already = já (afirmativa). Yet = ainda/já (negativa e pergunta).", [ex("She has already cleaned her room.", "Ela já limpou o quarto."), ex("He hasn't eaten yet.", "Ele ainda não comeu.")]),
  card("Resumo ⭐", "have/has + particípio · ever · never · for · since · already · yet."),
], "Pergunte para alguém da família: Have you ever…? e anote as respostas.");

const MODALS: readonly Fill[] = [
  { s: "You ___ brush your teeth every day. (conselho)", a: "should", w: ["can't", "may", "did"], why: "Should = deveria (conselho).", pt: "Você deve escovar os dentes todo dia." },
  { s: "Students ___ wear a uniform at this school. (obrigação)", a: "must", w: ["may", "can", "would"], why: "Must = tem que (obrigação forte).", pt: "Os alunos têm que usar uniforme." },
  { s: "You ___ run in the hospital. (é proibido)", a: "mustn't", w: ["should", "may", "can"], why: "Mustn't = é proibido.", pt: "Não se deve correr no hospital." },
  { s: "I ___ go to school on Sundays. (não é obrigatório)", a: "don't have to", w: ["mustn't", "can't", "shouldn't"], why: "Don't have to = não precisa (não é obrigatório).", pt: "Eu não preciso ir à escola aos domingos." },
  { s: "___ I open the window? (pedir permissão)", a: "May", w: ["Must", "Should", "Would"], why: "May I…? = Posso…? (educado).", pt: "Posso abrir a janela?" },
  { s: "He has ___ study for the test. (precisa)", a: "to", w: ["must", "should", "for"], why: "Has to + verbo = tem que.", pt: "Ele tem que estudar para a prova." },
  { s: "You ___ eat more vegetables. (conselho)", a: "should", w: ["mustn't", "can't", "have"], why: "Should = deveria.", pt: "Você deveria comer mais legumes." },
  { s: "Birds ___ fly. (capacidade)", a: "can", w: ["must", "should", "mustn't"], why: "Can = saber, conseguir.", pt: "Pássaros sabem voar." },
  { s: "We ___ be late for school. (é proibido)", a: "mustn't", w: ["should", "can", "may"], why: "Mustn't = não podemos (proibição).", pt: "Não podemos chegar atrasados." },
  { s: "It's cold. You ___ wear a coat. (conselho)", a: "should", w: ["mustn't", "can't", "don't have to"], why: "Should = conselho.", pt: "Está frio. Você deveria vestir um casaco." },
];
const MODALS_LESSON = lesson("Você vai dar conselhos, falar de obrigações e pedir permissão: should, must, have to, can e may.", [
  card("Should: conselho 💡", "Should quer dizer deveria. É um conselho, não é obrigação.", [ex("You should drink water.", "Você deveria beber água."), ex("You shouldn't stay up late.", "Você não deveria dormir tarde.")]),
  card("Must e have to: obrigação 📏", "Must e have to querem dizer ter que. Com he, she, it: has to.", [ex("You must wear a uniform.", "Você tem que usar uniforme."), ex("He has to study.", "Ele tem que estudar.")]),
  card("Mustn't e don't have to ⚠️", "Mustn't é proibido. Don't have to é não precisa, mas pode se quiser.", [ex("You mustn't run here.", "É proibido correr aqui."), ex("I don't have to go on Sunday.", "Eu não preciso ir no domingo.")]),
  card("Can e may: poder 🙋", "Can é capacidade ou permissão. May I…? é um jeito educado de pedir permissão.", [ex("I can swim.", "Eu sei nadar."), ex("May I open the window?", "Posso abrir a janela?")]),
  card("Resumo ⭐", "should (conselho) · must / have to (obrigação) · mustn't (proibido) · don't have to (não precisa) · can / may (poder)."),
], "Invente 3 regras da sua casa com must e mustn't, e 3 conselhos com should.");

const COND: readonly Fill[] = [
  { s: "If it rains, I ___ stay home.", a: "will", w: ["would", "am", "did"], why: "Primeira condicional: if + presente, will + verbo.", pt: "Se chover, eu vou ficar em casa." },
  { s: "If you study, you ___ pass the test.", a: "will", w: ["would", "are", "did"], why: "Resultado possível no futuro: will + verbo.", pt: "Se você estudar, vai passar na prova." },
  { s: "If she ___ hard, she will win.", a: "tries", w: ["try", "trying", "tried"], why: "Depois do if usamos o presente simples: she tries.", pt: "Se ela se esforçar, vai ganhar." },
  { s: "If I ___ time, I will call you.", a: "have", w: ["will have", "had", "having"], why: "Depois do if não usamos will: if I have.", pt: "Se eu tiver tempo, ligo para você." },
  { s: "She will be happy if he ___ her.", a: "calls", w: ["will call", "called", "calling"], why: "If + presente simples: he calls.", pt: "Ela ficará feliz se ele ligar." },
  { s: "If it ___ sunny tomorrow, we will go to the park.", a: "is", w: ["will be", "was", "would be"], why: "If + presente: it is.", pt: "Se estiver sol amanhã, iremos ao parque." },
  { s: "We will miss the bus if we ___ now.", a: "don't leave", w: ["won't leave", "didn't leave", "aren't leave"], why: "If + presente negativo: we don't leave.", pt: "Perderemos o ônibus se não sairmos agora." },
  { s: "I ___ help you if you ask me.", a: "will", w: ["would", "did", "am"], why: "Resultado: will + verbo.", pt: "Eu ajudo você se você pedir." },
  { s: "If they ___ the game, they will be happy.", a: "win", w: ["will win", "won", "winning"], why: "If + presente: they win.", pt: "Se eles ganharem o jogo, ficarão felizes." },
];
const COND_LESSON = lesson("Você vai falar do que pode acontecer se algo acontecer: a primeira condicional.", [
  card("Se isso, então aquilo 🔀", "Primeira condicional: if + presente simples, will + verbo. Fala de algo possível no futuro.", [ex("If it rains, I will stay home.", "Se chover, ficarei em casa."), ex("If you study, you will pass.", "Se você estudar, passará.")]),
  card("Cuidado: no if não vai will ⚠️", "Depois do if usamos o presente simples, mesmo que seja futuro. O will fica só no resultado.", [ex("If I have time, I will call you.", "Se eu tiver tempo, ligo para você.")]),
  card("A ordem pode mudar 🔄", "Podemos começar pelo resultado. Aí não precisa de vírgula.", [ex("I will call you if I have time.", "Ligo para você se tiver tempo."), ex("We will miss the bus if we don't leave.", "Perderemos o ônibus se não sairmos.")]),
  card("Resumo ⭐", "If + presente simples, will + verbo. Resultado primeiro: sem vírgula."),
], "Faça uma corrente de frases: If I study, I will pass. If I pass, I will be happy. If I am happy…");

const PHRASAL: readonly Fill[] = [
  { s: "Please ___ your shoes before you come in. (tirar)", a: "take off", w: ["take on", "put in", "get up"], why: "Take off = tirar (roupa, sapatos).", pt: "Tire os sapatos antes de entrar." },
  { s: "I ___ at six every morning. (levantar)", a: "get up", w: ["get on", "get in", "get at"], why: "Get up = levantar da cama.", pt: "Eu me levanto às seis todo dia." },
  { s: "Can you ___ the music? It's too loud. (abaixar)", a: "turn down", w: ["turn up", "turn on", "turn in"], why: "Turn down = abaixar o volume.", pt: "Pode abaixar a música? Está alta demais." },
  { s: "Never ___ on your dreams! (desistir)", a: "give up", w: ["give out", "give off", "look up"], why: "Give up = desistir.", pt: "Nunca desista dos seus sonhos!" },
  { s: "I ___ my keys everywhere. (procurei)", a: "looked for", w: ["looked at", "looked after", "looked up"], why: "Look for = procurar.", pt: "Procurei as minhas chaves por todo lado." },
  { s: "Please ___ the lights when you leave. (apagar)", a: "turn off", w: ["turn on", "turn up", "take off"], why: "Turn off = desligar, apagar.", pt: "Apague as luzes quando sair." },
  { s: "We ___ milk. (ficamos sem)", a: "ran out of", w: ["ran into", "ran after", "ran over"], why: "Run out of = ficar sem.", pt: "Ficamos sem leite." },
  { s: "Can you ___ my cat while I'm away? (cuidar de)", a: "look after", w: ["look for", "look at", "look up"], why: "Look after = cuidar de.", pt: "Pode cuidar do meu gato enquanto eu viajo?" },
  { s: "He ___ the word in the dictionary. (consultou)", a: "looked up", w: ["looked after", "looked like", "looked out"], why: "Look up = procurar numa lista ou dicionário.", pt: "Ele procurou a palavra no dicionário." },
  { s: "The plane ___ at eight o'clock. (decolou)", a: "took off", w: ["took in", "took on", "took up"], why: "Take off também é decolar.", pt: "O avião decolou às oito." },
  { s: "Come on! ___! We are late! (depressa)", a: "Hurry up", w: ["Hurry on", "Hurry down", "Hurry in"], why: "Hurry up = ande logo.", pt: "Vamos! Depressa! Estamos atrasados!" },
];
const PHRASAL_LESSON = lesson("Você vai usar phrasal verbs: verbos com uma palavrinha que muda o significado.", [
  card("Verbo + palavrinha 🧩", "Um phrasal verb junta um verbo com up, off, out, after… O significado quase nunca é a soma das partes.", [ex("give up", "desistir"), ex("look after", "cuidar de"), ex("turn off", "desligar")]),
  card("Look tem vários significados 👀", "Look sozinho é olhar. Com outra palavra muda tudo.", [ex("look for", "procurar"), ex("look after", "cuidar de"), ex("look up", "consultar (no dicionário)")]),
  card("Turn, take e get 🔧", "Verbos muito usados em phrasal verbs.", [ex("turn on / turn off", "ligar / desligar"), ex("turn up / turn down", "aumentar / abaixar"), ex("take off", "tirar; decolar"), ex("get up", "levantar da cama")]),
  card("Como decorar 🧠", "Aprenda sempre em uma frase inteira e use no dia a dia: Turn off the light, please!", [ex("Turn off the light, please.", "Apague a luz, por favor."), ex("We ran out of milk.", "Ficamos sem leite.")]),
  card("Resumo ⭐", "give up · look for / after / up · turn on / off / up / down · take off · get up · run out of · hurry up."),
], "Cada dia aprenda um phrasal verb novo e use três vezes em casa.");

const ORDER_ITEMS: readonly Item[] = [
  qEE("Which sentence is correct?", "She always drinks milk.", ["She drinks always milk.", "Always she milk drinks.", "She milk always drinks."], [enStep("She always drinks milk."), "Ordem: sujeito + advérbio + verbo + objeto."], { say: "Which sentence is correct?" }),
  qEE("Which question is correct?", "Where did you go yesterday?", ["Where you did go yesterday?", "Where did go you yesterday?", "Did where you go yesterday?"], [enStep("Where did you go yesterday?"), "Pergunta: palavra de pergunta + did + sujeito + verbo."], { say: "Which question is correct?" }),
  qEE("Which sentence is correct?", "I don't like spiders.", ["I like don't spiders.", "Don't I like spiders.", "I not like spiders."], [enStep("I don't like spiders."), "Negativa: sujeito + don't + verbo."], { say: "Which sentence is correct?" }),
  qEE("Which question is correct?", "Can you help me, please?", ["You can help me please?", "Can help you me please?", "Help can you me please?"], [enStep("Can you help me, please?"), "Pergunta com can: Can + sujeito + verbo."], { say: "Which question is correct?" }),
  qEE("Which sentence is correct?", "My brother is taller than me.", ["My brother is more tall than me.", "My brother taller is than me.", "My brother is tall than me."], [enStep("My brother is taller than me."), "Palavra curta: tall + er + than."], { say: "Which sentence is correct?" }),
  qEE("Which sentence is correct?", "There are two cats under the table.", ["There is two cats under the table.", "Two cats there are under the table.", "There two cats are under the table."], [enStep("There are two cats under the table."), "Duas coisas: there are."], { say: "Which sentence is correct?" }),
  qEE("Which question is correct?", "What time does the movie start?", ["What time the movie starts?", "What time does the movie starts?", "What does time the movie start?"], [enStep("What time does the movie start?"), "Depois de does o verbo fica sem s."], { say: "Which question is correct?" }),
  qEE("Which sentence is correct?", "He has never been to Japan.", ["He never has been to Japan.", "He has been never to Japan.", "He has never be to Japan."], [enStep("He has never been to Japan."), "Present perfect: has + never + particípio."], { say: "Which sentence is correct?" }),
  qEE("Which sentence is correct?", "They are playing in the garden now.", ["They playing are in the garden now.", "Are they playing in the garden now.", "They are play in the garden now."], [enStep("They are playing in the garden now."), "Presente contínuo: are + verbo-ing."], { say: "Which sentence is correct?" }),
  qEE("Which question is correct?", "How many books do you have?", ["How many books you have?", "How many do books you have?", "How books many do you have?"], [enStep("How many books do you have?"), "How many + coisa + do + sujeito + verbo."], { say: "Which question is correct?" }),
];
const ORDER_LESSON = lesson("Você vai montar frases e perguntas na ordem certa em inglês.", [
  card("Frase afirmativa 🧱", "A ordem é: quem faz + (frequência) + o que faz + complemento.", [ex("She always drinks milk.", "Ela sempre bebe leite."), ex("I like spiders.", "Eu gosto de aranhas.")]),
  card("Perguntas ❓", "A ordem é: palavra de pergunta + ajudante (do, does, did, can, is) + quem + verbo.", [ex("Where did you go yesterday?", "Aonde você foi ontem?"), ex("What time does the movie start?", "A que horas começa o filme?"), ex("Can you help me?", "Você pode me ajudar?")]),
  card("Negativas 🚫", "A ordem é: quem + ajudante + not + verbo simples.", [ex("I don't like spiders.", "Eu não gosto de aranhas."), ex("She doesn't play tennis.", "Ela não joga tênis.")]),
  card("Resumo ⭐", "Frase: sujeito + verbo + complemento. Pergunta: ajudante antes do sujeito. Negativa: ajudante + not antes do verbo."),
], "Embaralhe as palavras de uma frase em papeizinhos e monte de novo na ordem certa.");

const TIMEPREP: readonly Fill[] = [
  { s: "My birthday is ___ May.", a: "in", w: ["on", "at", "by"], why: "Meses → in.", pt: "O meu aniversário é em maio." },
  { s: "The class starts ___ nine o'clock.", a: "at", w: ["in", "on", "by"], why: "Horas → at.", pt: "A aula começa às nove." },
  { s: "We have a test ___ Monday.", a: "on", w: ["in", "at", "by"], why: "Dias → on.", pt: "Temos prova na segunda." },
  { s: "I study ___ the morning.", a: "in", w: ["on", "at", "by"], why: "Partes do dia (morning, afternoon, evening) → in.", pt: "Eu estudo de manhã." },
  { s: "He was born ___ 2015.", a: "in", w: ["on", "at", "by"], why: "Anos → in.", pt: "Ele nasceu em 2015." },
  { s: "They meet ___ Saturday afternoon.", a: "on", w: ["in", "at", "by"], why: "Dia da semana + parte do dia → on.", pt: "Eles se encontram no sábado à tarde." },
  { s: "I sleep ___ night.", a: "at", w: ["in", "on", "by"], why: "Night é exceção: at night.", pt: "Eu durmo à noite." },
  { s: "We open presents ___ Christmas Day.", a: "on", w: ["in", "at", "by"], why: "Datas e dias especiais → on.", pt: "Abrimos os presentes no dia de Natal." },
  { s: "It snows ___ winter.", a: "in", w: ["on", "at", "by"], why: "Estações → in.", pt: "Neva no inverno." },
  { s: "School ends ___ three p.m.", a: "at", w: ["in", "on", "by"], why: "Horas → at.", pt: "A escola termina às três da tarde." },
  { s: "My party is ___ June 5th.", a: "on", w: ["in", "at", "by"], why: "Data completa → on.", pt: "A minha festa é no dia 5 de junho." },
];
const TIMEPREP_LESSON = lesson("Você vai escolher in, on ou at para falar de tempo.", [
  card("In: partes longas do tempo 📆", "Use in para meses, anos, estações e partes do dia.", [ex("in May", "em maio"), ex("in 2015", "em 2015"), ex("in winter", "no inverno"), ex("in the morning", "de manhã")]),
  card("On: dias e datas 🗓️", "Use on para dias da semana e datas.", [ex("on Monday", "na segunda"), ex("on June 5th", "no dia 5 de junho"), ex("on Saturday afternoon", "no sábado à tarde")]),
  card("At: horas e momentos ⏰", "Use at para horas e momentos exatos.", [ex("at nine o'clock", "às nove"), ex("at noon", "ao meio-dia"), ex("at night", "à noite")], tbl(["Preposição", "Usa com"], [["in", "meses, anos, estações, partes do dia"], ["on", "dias e datas"], ["at", "horas e momentos exatos"]])),
  card("Resumo ⭐", "in (longo) · on (dia) · at (hora). Exceção: at night."),
], "Fale as datas da família: My birthday is in July. It's on July 12th. The party is at six.");

const IDIOMS: readonly Item[] = [
  qEP("O que quer dizer <b>a piece of cake</b>?", "muito fácil", ["muito caro", "muito longe", "muito doce"], ["Piece of cake = muito fácil (literalmente: um pedaço de bolo).", enStep("The test was a piece of cake.")], { say: "What does a piece of cake mean?" }),
  qEP("O que quer dizer <b>break a leg</b>?", "boa sorte", ["se machucar", "ir embora", "parar de correr"], ["Break a leg = boa sorte (usado antes de uma apresentação).", enStep("Break a leg!")], { say: "What does break a leg mean?" }),
  qEP("O que quer dizer <b>it's raining cats and dogs</b>?", "está chovendo muito", ["há muitos animais", "está fazendo sol", "está ventando pouco"], ["Raining cats and dogs = chuva muito forte.", enStep("It's raining cats and dogs.")], { say: "What does it's raining cats and dogs mean?" }),
  qEP("O que quer dizer <b>under the weather</b>?", "indisposto, meio doente", ["debaixo da chuva", "muito feliz", "com muito frio"], ["Under the weather = não estar se sentindo bem.", enStep("I'm under the weather today.")], { say: "What does under the weather mean?" }),
  qEP("O que quer dizer <b>once in a blue moon</b>?", "muito raramente", ["todo dia", "à noite", "uma vez por semana"], ["Once in a blue moon = muito raramente.", enStep("I eat candy once in a blue moon.")], { say: "What does once in a blue moon mean?" }),
  qEP("O que quer dizer <b>hit the books</b>?", "estudar bastante", ["bater nos livros", "comprar livros", "jogar livros fora"], ["Hit the books = estudar com dedicação.", enStep("I have to hit the books tonight.")], { say: "What does hit the books mean?" }),
  qEP("O que quer dizer <b>it costs an arm and a leg</b>?", "custa muito caro", ["é muito barato", "é perigoso", "é pesado"], ["An arm and a leg = muito caro.", enStep("That car costs an arm and a leg.")], { say: "What does it costs an arm and a leg mean?" }),
  qEP("O que quer dizer <b>call it a day</b>?", "parar de trabalhar por hoje", ["telefonar de dia", "acordar cedo", "começar a trabalhar"], ["Call it a day = encerrar o trabalho do dia.", enStep("It's late. Let's call it a day.")], { say: "What does call it a day mean?" }),
  qEP("O que quer dizer <b>hit the sack</b>?", "ir dormir", ["ir ao mercado", "bater num saco", "acordar"], ["Hit the sack = ir para a cama dormir.", enStep("I'm tired. I'm going to hit the sack.")], { say: "What does hit the sack mean?" }),
  qEP("O que quer dizer <b>a blessing in disguise</b>?", "algo ruim que acaba sendo bom", ["um presente caro", "uma fantasia", "um segredo"], ["Blessing in disguise = bênção disfarçada.", enStep("Losing that job was a blessing in disguise.")], { say: "What does a blessing in disguise mean?" }),
];
const IDIOMS_LESSON = lesson("Você vai entender expressões que não se traduzem palavra por palavra: os idioms.", [
  card("O que é um idiom? 🎭", "Idiom é uma expressão cujo sentido é diferente das palavras. Em português também temos: dar uma mão, chover canivete.", [ex("a piece of cake", "muito fácil"), ex("break a leg", "boa sorte")]),
  card("Idioms do tempo e da saúde ☔", "Veja estes.", [ex("It's raining cats and dogs.", "Está chovendo muito."), ex("I'm under the weather.", "Estou meio doente."), ex("once in a blue moon", "muito raramente")]),
  card("Idioms da escola e da vida 📚", "Mais expressões muito usadas.", [ex("hit the books", "estudar bastante"), ex("It costs an arm and a leg.", "Custa muito caro."), ex("Let's call it a day.", "Vamos parar por hoje."), ex("hit the sack", "ir dormir")]),
  card("Resumo ⭐", "Não traduza palavra por palavra: aprenda o sentido e use em uma frase."),
], "Escolha um idiom por semana e use em casa até todos entenderem.");

const G6_READ = readGen([
  {
    title: "A new student",
    text: "Last Monday, a new student came to our class. His name is Kenji. He has lived in Brazil for three years, so he can speak Portuguese and Japanese. Kenji is very friendly. He says he must study English every day because he wants to be a pilot. If he works hard, he will travel around the world. We should help him because he is new.",
    qs: [
      { q: "How long has Kenji lived in Brazil?", a: "For three years.", w: ["Since Monday.", "For ten years.", "Since last week."], why: "O texto diz: He has lived in Brazil for three years." },
      { q: "Which languages can Kenji speak?", a: "Portuguese and Japanese", w: ["English and French", "Spanish and Chinese", "Portuguese and English"], why: "O texto diz: he can speak Portuguese and Japanese." },
      { q: "Why must Kenji study English every day?", a: "Because he wants to be a pilot.", w: ["Because he lives in Brazil.", "Because he is new.", "Because he likes music."], why: "O texto diz: he must study English every day because he wants to be a pilot." },
      { q: "O que o texto diz que a turma deveria fazer?", a: "ajudar o Kenji", w: ["ignorar o Kenji", "ensinar português ao professor", "viajar com o Kenji"], why: "O texto diz: We should help him because he is new.", qLang: PT, aLang: PT },
    ],
  },
  {
    title: "A rainy Saturday",
    text: "It was raining cats and dogs last Saturday, so Mia and her brother didn't go to the park. They stayed home and baked cookies. Mia has never baked cookies before, but she followed the recipe and the cookies were a piece of cake! If it is sunny tomorrow, they are going to take the cookies to the park.",
    qs: [
      { q: "Why didn't Mia and her brother go to the park?", a: "Because it was raining a lot.", w: ["Because they were sick.", "Because they were at school.", "Because the park was closed."], why: "O texto diz: It was raining cats and dogs." },
      { q: "What did they do at home?", a: "They baked cookies.", w: ["They watched TV.", "They did homework.", "They played soccer."], why: "O texto diz: They stayed home and baked cookies." },
      { q: "Mia já tinha feito biscoitos antes?", a: "não, nunca", w: ["sim, muitas vezes", "sim, uma vez", "não se sabe"], why: "O texto diz: Mia has never baked cookies before.", qLang: PT, aLang: PT },
      { q: "What do they plan to do if it is sunny?", a: "Take the cookies to the park.", w: ["Stay home again.", "Bake more cookies.", "Visit their grandmother."], why: "O texto diz: If it is sunny tomorrow, they are going to take the cookies to the park." },
    ],
  },
]);
const G6_READ_LESSON = lesson("Você vai ler textos mais completos e entender detalhes e motivos.", [
  card("Ache os detalhes 🔍", "Em textos maiores, ache as informações com: quem, quando, onde, por quê.", [ex("He has lived in Brazil for three years.", "Ele mora no Brasil há três anos.")]),
  card("Por quê? Because 💬", "A palavra because mostra o motivo. Procure-a no texto para responder perguntas com why.", [ex("Because he wants to be a pilot.", "Porque ele quer ser piloto.")]),
  card("Tempos verbais no texto ⏳", "Observe se o texto usa passado (was, baked), present perfect (has lived) ou futuro (will, going to). Isso ajuda a entender quando as coisas aconteceram.", [ex("They baked cookies.", "Eles assaram biscoitos."), ex("They are going to take the cookies.", "Eles vão levar os biscoitos.")]),
  card("Resumo ⭐", "Leia · ache quem, quando, onde, por quê · confira o tempo verbal."),
], "Depois de ler, escreva uma pergunta sobre o texto e peça para alguém responder.");

const REV = mixGen(fillGen(PERFECT), fillGen(MODALS), fillGen(COND), fillGen(PHRASAL), fillGen(TIMEPREP), bankGen(ORDER_ITEMS), bankGen(IDIOMS));
const REV_LESSON = lesson("Você vai relembrar o inglês do ano: present perfect, modais, condicional, phrasal verbs e preposições.", [
  card("Gramática do ano 🧩", "Have/has + particípio, should/must, if + presente + will, in/on/at.", [ex("I have lived here for five years.", "Moro aqui há cinco anos."), ex("If it rains, I will stay home.", "Se chover, ficarei em casa."), ex("My birthday is in May.", "O meu aniversário é em maio.")]),
  card("Vocabulário do ano 📚", "Phrasal verbs e idioms.", [ex("give up", "desistir"), ex("look after", "cuidar de"), ex("a piece of cake", "muito fácil")]),
  card("Resumo ⭐", "Revise um pouco todo dia. Você já fala bastante inglês!"),
], "Escreva um diário curto em inglês: três frases por dia.");

export const ENGL_G6: Record<number, TopicDef[]> = {
  1: [
    topic("en6_perfect", "Present Perfect (Já fez, nunca fez)", fillGen(PERFECT), PERFECT_LESSON),
    topic("en6_modals", "Should, Must, Have to, Can, May (Modais)", fillGen(MODALS), MODALS_LESSON),
    topic("en6_cond", "If… will… (Primeira condicional)", fillGen(COND), COND_LESSON),
  ],
  2: [
    topic("en6_phrasal", "Phrasal Verbs (Verbos com palavrinha)", fillGen(PHRASAL), PHRASAL_LESSON),
    topic("en6_order", "Word Order (Ordem das palavras)", bankGen(ORDER_ITEMS), ORDER_LESSON),
    topic("en6_prep", "In, On, At: time (Preposições de tempo)", fillGen(TIMEPREP), TIMEPREP_LESSON),
  ],
  3: [
    topic("en6_idioms", "Idioms (Expressões)", bankGen(IDIOMS), IDIOMS_LESSON),
    topic("en6_read", "Reading: Kenji and the cookies (Leitura)", G6_READ, G6_READ_LESSON),
    topic("en6_rev", "6th Grade Review (Revisão do 6º ano)", REV, REV_LESSON),
  ],
};
