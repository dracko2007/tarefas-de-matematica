// ingles5.ts — Inglês: 5º ano (passado, was/were, did, futuro, comparativos, some/any, direções, leitura)
import { type TopicDef, mixGen } from "../core";
import {
  type Fill, type Item, type Word, PT, bankGen, card, enStep, ex, fillGen, lesson,
  qEE, qPE, readGen, tbl, topic, vocabGen,
} from "./ingles";

/* ======================= 5º ano ======================= */

const PAST: readonly Fill[] = [
  { s: "Yesterday I ___ soccer.", a: "played", w: ["play", "plays", "playing"], why: "Passado regular: verbo + ed.", pt: "Ontem eu joguei futebol." },
  { s: "She ___ the door.", a: "opened", w: ["open", "opens", "opening"], why: "Passado: open + ed.", pt: "Ela abriu a porta." },
  { s: "We ___ TV last night.", a: "watched", w: ["watch", "watches", "watching"], why: "Last night mostra passado: watched.", pt: "Nós assistimos TV ontem à noite." },
  { s: "He ___ to music after school.", a: "listened", w: ["listen", "listens", "listening"], why: "Passado: listen + ed.", pt: "Ele ouviu música depois da escola." },
  { s: "They ___ at the party.", a: "danced", w: ["dance", "dances", "dancing"], why: "Verbo terminado em e só ganha d: danced.", pt: "Eles dançaram na festa." },
  { s: "I ___ my homework yesterday.", a: "finished", w: ["finish", "finishes", "finishing"], why: "Yesterday = passado: finished.", pt: "Eu terminei a lição ontem." },
  { s: "The baby ___ all night.", a: "cried", w: ["cry", "cryed", "crys"], why: "Consoante + y: troca o y por ied: cried.", pt: "O bebê chorou a noite toda." },
  { s: "My dad ___ the car on Sunday.", a: "washed", w: ["wash", "washes", "washing"], why: "Passado: wash + ed.", pt: "Meu pai lavou o carro no domingo." },
  { s: "We ___ a cake last Sunday.", a: "baked", w: ["bake", "bakes", "baking"], why: "Termina em e: só ganha d: baked.", pt: "Nós assamos um bolo domingo passado." },
  { s: "She ___ hard for the test.", a: "studied", w: ["study", "studyed", "studys"], why: "Consoante + y vira ied: studied.", pt: "Ela estudou muito para a prova." },
  { s: "He ___ the car at the red light.", a: "stopped", w: ["stoped", "stop", "stopes"], why: "Verbo curto dobra a consoante: stop → stopped.", pt: "Ele parou o carro no sinal vermelho." },
  { s: "I ___ the bus at eight.", a: "missed", w: ["miss", "misses", "missing"], why: "Passado: miss + ed.", pt: "Eu perdi o ônibus às oito." },
];
const PAST_LESSON = lesson("Você vai contar o que aconteceu no passado: o passado simples dos verbos regulares.", [
  card("Passado: já aconteceu ⏪", "Para falar do que já aconteceu, os verbos regulares ganham ed. Palavras-pista: yesterday, last night, last week, ago.", [ex("I played soccer yesterday.", "Eu joguei futebol ontem."), ex("She opened the door.", "Ela abriu a porta.")]),
  card("Como escrever o ed ✍️", "A maioria: + ed. Terminou em e: só + d. Consoante + y: troca por ied. Verbo curto (consoante-vogal-consoante): dobra a última letra.", [ex("play → played", "jogar"), ex("dance → danced", "dançar"), ex("study → studied", "estudar"), ex("stop → stopped", "parar")], tbl(["Regra", "Exemplo"], [["+ ed", "walk → walked"], ["termina em e: + d", "bake → baked"], ["consoante + y → ied", "cry → cried"], ["dobra a letra", "stop → stopped"]])),
  card("O som do ed 🔊", "O ed pode soar como t (walked), d (played) ou id (wanted). Não precisa decorar: ouça e repita.", [ex("walked", "caminhou"), ex("played", "brincou"), ex("wanted", "quis")]),
  card("Vamos fazer juntos 🤝", "Ontem eu ___ (assistir) TV. Yesterday mostra passado → watch + ed = watched.", [ex("I watched TV yesterday.", "Eu assisti TV ontem.")]),
  card("Resumo ⭐", "Passado regular = verbo + ed (com as regras de escrita). Não muda com ninguém: I played, she played, they played."),
], "Escreva 5 frases sobre o que você fez ontem usando verbos com ed.");

const IRR: readonly (readonly [string, string])[] = [
  ["go", "went"], ["eat", "ate"], ["run", "ran"], ["see", "saw"], ["take", "took"], ["make", "made"], ["buy", "bought"], ["sleep", "slept"],
  ["drink", "drank"], ["give", "gave"], ["write", "wrote"], ["read", "read"], ["do", "did"], ["have", "had"], ["think", "thought"],
  ["know", "knew"], ["find", "found"], ["speak", "spoke"], ["sing", "sang"], ["fly", "flew"], ["come", "came"], ["get", "got"],
  ["say", "said"], ["tell", "told"], ["sit", "sat"], ["swim", "swam"],
];
const IRR_ITEMS: readonly Item[] = IRR.map(([b, p], i) => {
  const o1 = IRR[(i + 3) % IRR.length][1], o2 = IRR[(i + 9) % IRR.length][1];
  const fake = b.endsWith("e") ? `${b}d` : `${b}ed`;
  return qEE(`Past of <b>${b}</b>?`, p, [fake, o1, o2], [enStep(`${b} → ${p}`), p === b ? "Read se escreve igual no passado, mas lê-se red." : "Verbo irregular: não leva ed. Precisa decorar!"], { say: `What is the past of ${b}?` });
});
const IRR_LESSON = lesson("Você vai aprender o passado dos verbos que não terminam em ed: os irregulares.", [
  card("Verbos rebeldes 🙈", "Alguns verbos muito usados não ganham ed. Eles mudam de forma no passado.", [ex("go → went", "ir → foi"), ex("eat → ate", "comer → comeu"), ex("see → saw", "ver → viu"), ex("take → took", "pegar → pegou")]),
  card("Mais verbos de uso diário 📚", "Vale a pena decorar estes.", [ex("make → made", "fazer"), ex("buy → bought", "comprar"), ex("sleep → slept", "dormir"), ex("drink → drank", "beber"), ex("give → gave", "dar"), ex("write → wrote", "escrever")]),
  card("Alguns não mudam nada 🔁", "Read se escreve igual no passado, mas muda o som: presente rid, passado red.", [ex("I read a book yesterday.", "Eu li um livro ontem.")]),
  card("Dica para decorar 🧠", "Aprenda poucos por dia, em frases: Yesterday I went to school. Yesterday I ate rice.", [ex("Yesterday I went to school.", "Ontem eu fui à escola."), ex("She bought a bag.", "Ela comprou uma bolsa.")]),
  card("Resumo ⭐", "Regular: + ed. Irregular: forma própria (go → went, eat → ate, see → saw…)."),
], "Faça cartões: de um lado go, do outro went. Treine 5 por dia.");

const WAS: readonly Fill[] = [
  { s: "I ___ at home yesterday.", a: "was", w: ["were", "am", "is"], why: "Passado do verbo be: I was.", pt: "Eu estava em casa ontem." },
  { s: "You ___ late yesterday.", a: "were", w: ["was", "are", "is"], why: "Com you usamos were.", pt: "Você chegou atrasado ontem." },
  { s: "He ___ sick last week.", a: "was", w: ["were", "is", "are"], why: "He, she, it → was.", pt: "Ele estava doente semana passada." },
  { s: "They ___ at the zoo.", a: "were", w: ["was", "are", "is"], why: "They, we, you → were.", pt: "Eles estavam no zoológico." },
  { s: "We ___ happy last summer.", a: "were", w: ["was", "are", "is"], why: "Com we usamos were.", pt: "Nós estávamos felizes no verão passado." },
  { s: "The cat ___ on the sofa.", a: "was", w: ["were", "is", "are"], why: "The cat = it → was.", pt: "O gato estava no sofá." },
  { s: "___ you at school yesterday?", a: "Were", w: ["Was", "Are", "Did"], why: "Na pergunta com you: Were you…?", pt: "Você estava na escola ontem?" },
  { s: "___ she tired?", a: "Was", w: ["Were", "Is", "Did"], why: "Na pergunta com she: Was she…?", pt: "Ela estava cansada?" },
  { s: "It ___ not cold yesterday.", a: "was", w: ["were", "is", "are"], why: "Negativa: was not (wasn't).", pt: "Não estava frio ontem." },
  { s: "The children ___ not in the park.", a: "were", w: ["was", "is", "are"], why: "Negativa: were not (weren't).", pt: "As crianças não estavam no parque." },
  { s: "Where ___ you last night?", a: "were", w: ["was", "are", "did"], why: "Where were you…?", pt: "Onde você estava ontem à noite?" },
  { s: "Were you happy? Yes, I ___.", a: "was", w: ["were", "am", "did"], why: "Respondemos com o verbo da pergunta, trocando pelo pronome: Yes, I was.", pt: "Você estava feliz? Sim." },
];
const WAS_LESSON = lesson("Você vai dizer onde e como as pessoas estavam: was e were.", [
  card("Passado do be 🔙", "Am e is viram was. Are vira were.", [ex("I was at home.", "Eu estava em casa."), ex("They were at the zoo.", "Eles estavam no zoológico.")], tbl(["Presente", "Passado", "Quem"], [["am / is", "was", "I, he, she, it"], ["are", "were", "you, we, they"]])),
  card("Perguntas e negativas ❓", "Na pergunta, was ou were vai para o começo. Na negativa, entra not (wasn't, weren't).", [ex("Were you at school?", "Você estava na escola?"), ex("It wasn't cold.", "Não estava frio."), ex("They weren't at home.", "Eles não estavam em casa.")]),
  card("Respostas curtas 💬", "Yes, I was. · No, I wasn't. · Yes, they were. · No, they weren't.", [ex("Yes, I was.", "Sim, eu estava."), ex("No, they weren't.", "Não, eles não estavam.")]),
  card("Resumo ⭐", "I/he/she/it was · you/we/they were · Was she…? Were you…? · wasn't · weren't."),
], "Conte onde a sua família estava ontem: Mom was at work. We were at home.");

const DID: readonly Fill[] = [
  { s: "___ you watch TV yesterday?", a: "Did", w: ["Do", "Does", "Were"], why: "Pergunta no passado: Did + sujeito + verbo simples.", pt: "Você assistiu TV ontem?" },
  { s: "Did she ___ the cake?", a: "eat", w: ["ate", "eats", "eaten"], why: "Depois de did o verbo volta ao normal: eat (o passado já está no did).", pt: "Ela comeu o bolo?" },
  { s: "I ___ not go to school on Sunday.", a: "did", w: ["do", "was", "does"], why: "Negativa no passado: did not (didn't).", pt: "Eu não fui à escola no domingo." },
  { s: "He didn't ___ his homework.", a: "do", w: ["did", "does", "done"], why: "Depois de didn't o verbo fica simples: do.", pt: "Ele não fez a lição." },
  { s: "What ___ you do last weekend?", a: "did", w: ["do", "does", "were"], why: "Pergunta no passado: What did you do…?", pt: "O que você fez no fim de semana passado?" },
  { s: "Where ___ they go yesterday?", a: "did", w: ["do", "does", "were"], why: "Where did they go…?", pt: "Aonde eles foram ontem?" },
  { s: "Did he call you? No, he ___.", a: "didn't", w: ["wasn't", "doesn't", "don't"], why: "Resposta curta: No, he didn't.", pt: "Ele ligou para você? Não." },
  { s: "She ___ not like the movie.", a: "did", w: ["does", "was", "do"], why: "She did not like (didn't like).", pt: "Ela não gostou do filme." },
  { s: "Did they ___ the game?", a: "win", w: ["won", "wins", "winning"], why: "Depois de did: verbo simples (win).", pt: "Eles ganharam o jogo?" },
  { s: "We didn't ___ the bus.", a: "miss", w: ["missed", "misses", "missing"], why: "Depois de didn't: verbo simples (miss).", pt: "Nós não perdemos o ônibus." },
];
const DID_LESSON = lesson("Você vai perguntar e negar no passado com did e didn't.", [
  card("Did: o ajudante do passado 🧰", "Para perguntar no passado usamos Did. Para negar usamos didn't (did not).", [ex("Did you watch TV?", "Você assistiu TV?"), ex("I didn't go to school.", "Eu não fui à escola.")]),
  card("O verbo volta ao normal ✅", "Depois de did e didn't o verbo fica simples, sem ed e sem forma de passado. O passado já está no did!", [ex("Did she eat the cake?", "Ela comeu o bolo?"), ex("He didn't do his homework.", "Ele não fez a lição.")]),
  card("Respostas curtas 💬", "Yes, I did. · No, I didn't.", [ex("Yes, I did.", "Sim, eu fiz."), ex("No, he didn't.", "Não, ele não fez.")]),
  card("Cuidado: be não usa did ⚠️", "Com was e were não usamos did: Were you at home? (não Did you were).", [ex("Were you at home?", "Você estava em casa?")]),
  card("Resumo ⭐", "Did + sujeito + verbo simples? · sujeito + didn't + verbo simples."),
], "Pergunte à família: What did you do yesterday? e responda com Yesterday I…");

const FUTURE: readonly Fill[] = [
  { s: "I will ___ you tomorrow.", a: "call", w: ["calls", "called", "calling"], why: "Depois de will o verbo fica simples: call.", pt: "Eu vou ligar para você amanhã." },
  { s: "She is going ___ study tonight.", a: "to", w: ["will", "for", "at"], why: "Going to + verbo: is going to study.", pt: "Ela vai estudar hoje à noite." },
  { s: "We ___ going to travel next week.", a: "are", w: ["is", "am", "will"], why: "Com we usamos are: we are going to.", pt: "Nós vamos viajar semana que vem." },
  { s: "He is going to ___ a bike.", a: "buy", w: ["buys", "bought", "buying"], why: "Going to + verbo simples: buy.", pt: "Ele vai comprar uma bicicleta." },
  { s: "They ___ going to play soccer.", a: "are", w: ["is", "am", "will"], why: "Com they usamos are.", pt: "Eles vão jogar futebol." },
  { s: "I ___ going to be a doctor.", a: "am", w: ["is", "are", "will"], why: "Com I usamos am: I am going to.", pt: "Eu vou ser médico." },
  { s: "Look at the clouds! It's ___ to rain.", a: "going", w: ["will", "go", "goes"], why: "Vemos sinais agora: going to.", pt: "Olhe as nuvens! Vai chover." },
  { s: "Will you ___ me?", a: "help", w: ["helps", "helped", "helping"], why: "Will you + verbo simples: help.", pt: "Você vai me ajudar?" },
  { s: "I think it ___ be sunny tomorrow.", a: "will", w: ["is", "does", "do"], why: "Previsão: will + verbo.", pt: "Acho que vai fazer sol amanhã." },
  { s: "I'm tired. I ___ go to bed early. (decisão agora)", a: "will", w: ["did", "was", "am"], why: "Decisão na hora: will.", pt: "Estou cansado. Vou dormir cedo." },
];
const FUTURE_LESSON = lesson("Você vai falar do que vai acontecer: will e going to.", [
  card("Futuro com will 🔮", "Will + verbo simples serve para previsões e decisões na hora. Não muda com ninguém.", [ex("I will call you.", "Eu vou ligar para você."), ex("It will be sunny.", "Vai fazer sol.")]),
  card("Futuro com going to 🗓️", "Am/is/are + going to + verbo serve para planos e para o que vemos que vai acontecer.", [ex("I am going to visit my aunt.", "Eu vou visitar minha tia."), ex("It's going to rain.", "Vai chover.")]),
  card("Qual usar? 🤔", "Plano já feito: going to. Decisão na hora ou palpite: will.", [ex("I'm going to study tonight.", "Eu vou estudar hoje à noite (já planejei)."), ex("I'm tired. I'll go to bed.", "Estou cansado. Vou dormir (decidi agora).")]),
  card("Resumo ⭐", "will + verbo · am/is/are going to + verbo · tomorrow, next week, tonight."),
], "Conte seus planos do fim de semana: I am going to… Depois faça uma previsão: It will…");

const COMPARE: readonly Fill[] = [
  { s: "An elephant is ___ than a dog.", a: "bigger", w: ["big", "biggest", "more big"], why: "Palavra curta: + er. Big dobra o g: bigger.", pt: "Um elefante é maior que um cachorro." },
  { s: "This book is ___ than that one. (melhor)", a: "better", w: ["gooder", "more good", "best"], why: "Good é irregular: good → better → best.", pt: "Este livro é melhor que aquele." },
  { s: "Tom is the ___ boy in class. (mais alto)", a: "tallest", w: ["taller", "tall", "most tall"], why: "O mais...: + est. Tall → tallest.", pt: "Tom é o menino mais alto da classe." },
  { s: "A cheetah is ___ than a horse.", a: "faster", w: ["fast", "fastest", "more fast"], why: "Palavra curta: fast → faster.", pt: "Um guepardo é mais rápido que um cavalo." },
  { s: "This test is ___ than the last one. (mais difícil)", a: "more difficult", w: ["difficulter", "most difficult", "difficult"], why: "Palavra longa: more + palavra. Difficult → more difficult.", pt: "Esta prova é mais difícil que a última." },
  { s: "Math is the ___ subject for me. (mais fácil)", a: "easiest", w: ["easier", "easy", "most easy"], why: "Easy termina em y: easy → easier → easiest.", pt: "Matemática é a matéria mais fácil para mim." },
  { s: "My bag is ___ than yours. (mais pesada)", a: "heavier", w: ["heavyer", "more heavy", "heaviest"], why: "Heavy termina em y: heavier.", pt: "Minha bolsa é mais pesada que a sua." },
  { s: "She is the ___ student in the school. (a melhor)", a: "best", w: ["better", "good", "goodest"], why: "Good → better → best.", pt: "Ela é a melhor aluna da escola." },
  { s: "Summer is ___ than winter. (mais quente)", a: "hotter", w: ["hot", "hottest", "more hot"], why: "Hot dobra o t: hotter.", pt: "O verão é mais quente que o inverno." },
  { s: "This is the ___ movie. (o mais interessante)", a: "most interesting", w: ["more interesting", "interestingest", "interestinger"], why: "Palavra longa: the most + palavra.", pt: "Este é o filme mais interessante." },
  { s: "Japan is ___ than Brazil. (menor)", a: "smaller", w: ["small", "smallest", "more small"], why: "Small → smaller.", pt: "O Japão é menor que o Brasil." },
  { s: "Who is ___, Ken or Leo? (mais velho)", a: "older", w: ["old", "oldest", "more old"], why: "Comparando dois: old → older.", pt: "Quem é mais velho, Ken ou Leo?" },
];
const COMPARE_LESSON = lesson("Você vai comparar coisas e pessoas: mais que e o mais.", [
  card("Palavras curtas: er e est 📏", "Para comparar duas coisas: + er + than. Para o mais de todos: the + est.", [ex("taller than", "mais alto que"), ex("the tallest", "o mais alto")], tbl(["Palavra", "Comparar", "O mais"], [["tall", "taller", "the tallest"], ["fast", "faster", "the fastest"], ["small", "smaller", "the smallest"]])),
  card("Regras de escrita ✍️", "Termina em y: troca por ier/iest. Consoante-vogal-consoante: dobra a letra.", [ex("easy → easier → easiest", "fácil"), ex("big → bigger → biggest", "grande"), ex("hot → hotter → hottest", "quente")]),
  card("Palavras longas: more e most 🧩", "Palavras com 3 ou mais sílabas usam more e most.", [ex("more difficult than", "mais difícil que"), ex("the most interesting", "o mais interessante")]),
  card("Os irregulares ⭐", "Good e bad não seguem a regra.", [ex("good → better → best", "bom → melhor → o melhor"), ex("bad → worse → worst", "mau → pior → o pior")]),
  card("Resumo ⭐", "curta: er/est · longa: more/most · irregulares: better/best, worse/worst."),
], "Compare coisas da casa: My bag is heavier than your bag. This is the biggest cup.");

const COUNT: readonly Fill[] = [
  { s: "I have ___ apples.", a: "some", w: ["any", "much", "an"], why: "Frase afirmativa: some.", pt: "Eu tenho algumas maçãs." },
  { s: "I don't have ___ milk.", a: "any", w: ["some", "many", "a"], why: "Frase negativa: any.", pt: "Eu não tenho leite." },
  { s: "There isn't ___ water.", a: "any", w: ["some", "many", "a"], why: "Negativa: any.", pt: "Não há água." },
  { s: "How ___ apples are there?", a: "many", w: ["much", "some", "any"], why: "Coisas que se contam (apples): how many.", pt: "Quantas maçãs há?" },
  { s: "How ___ milk do you drink?", a: "much", w: ["many", "some", "any"], why: "Coisas que não se contam (milk): how much.", pt: "Quanto leite você bebe?" },
  { s: "There are too ___ people here.", a: "many", w: ["much", "some", "any"], why: "People se conta: too many.", pt: "Há gente demais aqui." },
  { s: "We need ___ sugar.", a: "some", w: ["many", "a", "these"], why: "Afirmativa: some.", pt: "Nós precisamos de açúcar." },
  { s: "Is there ___ juice?", a: "any", w: ["many", "a", "these"], why: "Pergunta: any.", pt: "Há suco?" },
  { s: "She doesn't have ___ brothers.", a: "any", w: ["some", "much", "a"], why: "Negativa: any.", pt: "Ela não tem irmãos." },
  { s: "There is too ___ noise.", a: "much", w: ["many", "some", "a"], why: "Noise não se conta: too much.", pt: "Há barulho demais." },
  { s: "I'd like ___ water, please. (um pouco)", a: "some", w: ["any", "many", "these"], why: "Oferta ou pedido: some.", pt: "Eu gostaria de água, por favor." },
];
const COUNT_LESSON = lesson("Você vai usar some, any, much e many para falar de quantidades.", [
  card("Se conta ou não se conta? 🔢", "Coisas que se contam (apples, books, friends) ficam no plural e têm número. Coisas que não se contam (milk, water, sugar, noise) não têm plural.", [ex("three apples", "três maçãs"), ex("some milk", "um pouco de leite")]),
  card("Some e any 🧩", "Some é para frases afirmativas. Any é para negativas e perguntas.", [ex("I have some apples.", "Eu tenho algumas maçãs."), ex("I don't have any milk.", "Eu não tenho leite."), ex("Is there any juice?", "Há suco?")]),
  card("Many e much 📊", "Many é para o que se conta. Much é para o que não se conta.", [ex("How many apples?", "Quantas maçãs?"), ex("How much milk?", "Quanto leite?")]),
  card("Vamos fazer juntos 🤝", "How ___ water do you drink? Water não se conta → much.", [ex("How much water do you drink?", "Quanta água você bebe?")]),
  card("Resumo ⭐", "some (afirmativa) · any (negativa e pergunta) · many (contável) · much (incontável)."),
], "Abra a geladeira e fale: There is some milk. There aren't any eggs. How many apples are there?");

const DIRS: readonly Word[] = [
  ["turn left", "vire à esquerda", "⬅️"], ["turn right", "vire à direita", "➡️"], ["go straight", "siga em frente", "⬆️"],
  ["stop", "pare", "✋"], ["on the corner", "na esquina", "📍"], ["across from", "em frente a (do outro lado)", "↔️"],
];
const DIR_ITEMS: readonly Item[] = [
  qPE("Como pedir uma direção com educação?", "Excuse me, where is the library?", ["Hey, library!", "Where library is?", "You library where?"], ["Excuse me = com licença.", "Where is the…? = Onde fica…?"]),
  qEE("Excuse me, where is the park? — ___ straight and turn left.", "Go", ["Goes", "Going", "Went"], [enStep("Go straight and turn left."), "Em instruções usamos o verbo simples: go, turn, stop."], { say: "Excuse me, where is the park? Blank straight and turn left." }),
  qPE("Como dizer: Obrigado, de nada?", "Thank you. — You're welcome.", ["Sorry. — Please.", "Goodbye. — Hello.", "Please. — Sorry."], "Agradecer é thank you e a resposta é you're welcome."),
];
const DIR_LESSON = lesson("Você vai pedir e dar direções em inglês.", [
  card("Pedir uma direção 🗺️", "Comece com Excuse me e pergunte Where is…?", [ex("Excuse me, where is the library?", "Com licença, onde fica a biblioteca?"), ex("How do I get to the station?", "Como chego à estação?")]),
  card("Dar uma direção 🧭", "Use verbos simples: go, turn, stop.", [ex("Go straight.", "Siga em frente."), ex("Turn left.", "Vire à esquerda."), ex("Turn right at the bank.", "Vire à direita no banco."), ex("Stop at the corner.", "Pare na esquina.")]),
  card("Onde fica? 📍", "Use next to, across from, on the corner e between.", [ex("It's next to the bank.", "Fica ao lado do banco."), ex("It's across from the school.", "Fica em frente à escola, do outro lado da rua."), ex("It's on the corner.", "Fica na esquina.")]),
  card("Resumo ⭐", "Excuse me, where is…? · Go straight · Turn left/right · next to · across from · on the corner."),
], "Dê direções em inglês para chegar da sala até a cozinha: Go straight. Turn left.");

const G5_READ = readGen([
  {
    title: "Last weekend",
    text: "Last Saturday, Ken and his family went to the beach. It was sunny and hot. Ken swam in the sea and his sister built a sandcastle. They ate sandwiches and drank juice. In the evening, they were tired but very happy. Next Saturday, they are going to visit their grandfather.",
    qs: [
      { q: "Where did Ken's family go last Saturday?", a: "to the beach", w: ["to the zoo", "to school", "to the library"], why: "O texto diz: went to the beach." },
      { q: "How was the weather?", a: "sunny and hot", w: ["rainy and cold", "snowy", "windy and cold"], why: "O texto diz: It was sunny and hot." },
      { q: "What did Ken's sister do?", a: "She built a sandcastle.", w: ["She swam in the sea.", "She ate a cake.", "She read a book."], why: "O texto diz: his sister built a sandcastle." },
      { q: "What did Ken and his family eat?", a: "sandwiches", w: ["pizza", "rice", "cookies"], why: "O texto diz: They ate sandwiches and drank juice." },
      { q: "O que eles vão fazer no próximo sábado?", a: "visitar o avô", w: ["ir à praia", "ir à escola", "assistir TV"], why: "O texto diz: they are going to visit their grandfather.", qLang: PT, aLang: PT },
    ],
  },
  {
    title: "Excuse me!",
    text: "Mia: Excuse me, where is the library?\nMan: Go straight and turn left at the bank. The library is across from the park.\nMia: Is it far?\nMan: No, it isn't. It's about five minutes on foot.\nMia: Thank you!\nMan: You're welcome.",
    qs: [
      { q: "Where does Mia need to turn left?", a: "at the bank", w: ["at the park", "at the school", "at the corner"], why: "O homem diz: turn left at the bank." },
      { q: "Where is the library?", a: "across from the park", w: ["next to the bank", "behind the school", "on the corner"], why: "O homem diz: across from the park." },
      { q: "A biblioteca é longe?", a: "não, cerca de cinco minutos", w: ["sim, muito longe", "sim, uma hora", "não, está do lado"], why: "O homem diz: No, it isn't… about five minutes.", qLang: PT, aLang: PT },
    ],
  },
]);
const G5_READ_LESSON = lesson("Você vai ler histórias no passado e no futuro e entender o que aconteceu e o que vai acontecer.", [
  card("Passado ou futuro? ⏳", "Verbos no passado (went, was, ate) contam o que já aconteceu. Going to e will falam do que vai acontecer.", [ex("They went to the beach.", "Eles foram à praia."), ex("They are going to visit their grandfather.", "Eles vão visitar o avô.")]),
  card("Procure a prova no texto 🔍", "A resposta sempre está no texto. Ache a frase e compare com cada alternativa.", [ex("It was sunny and hot.", "Estava ensolarado e quente.")]),
  card("Vamos fazer juntos 🤝", "Pergunta: What did Ken's sister do? No texto: his sister built a sandcastle.", [ex("She built a sandcastle.", "Ela construiu um castelo de areia.")]),
  card("Resumo ⭐", "Leia · ache o tempo (passado ou futuro) · confirme na frase."),
], "Conte como foi o seu último fim de semana em 3 frases no passado.");

export const ENGL_G5: Record<number, TopicDef[]> = {
  1: [
    topic("en5_past", "Past Simple: -ed verbs (Passado regular)", fillGen(PAST), PAST_LESSON),
    topic("en5_irreg", "Irregular Verbs (Verbos irregulares)", bankGen(IRR_ITEMS), IRR_LESSON),
    topic("en5_was", "Was / Were (Passado do be)", fillGen(WAS), WAS_LESSON),
  ],
  2: [
    topic("en5_did", "Did / Didn't (Perguntas no passado)", fillGen(DID), DID_LESSON),
    topic("en5_future", "Will and Going to (Futuro)", fillGen(FUTURE), FUTURE_LESSON),
    topic("en5_compare", "Comparatives and Superlatives (Comparar)", fillGen(COMPARE), COMPARE_LESSON),
  ],
  3: [
    topic("en5_count", "Some, Any, Much, Many (Quantidades)", fillGen(COUNT), COUNT_LESSON),
    topic("en5_dir", "Directions (Direções)", mixGen(vocabGen(DIRS), bankGen(DIR_ITEMS)), DIR_LESSON),
    topic("en5_read", "Reading: past and future (Leitura)", G5_READ, G5_READ_LESSON),
  ],
};
