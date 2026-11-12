// port56.ts — Português: 5º ano (sinônimos, acentuação, classes, sujeito e predicado, por que, mal/mau, verbos) e 6º ano (classes, prefixos, figuras de linguagem, crase, concordância verbal, conectivos, oração)
import { type TopicDef } from "../core";
import { card, lesson, tbl, topic } from "./ingles";
import { type Row, type Texto, ex, leitura, rows } from "./portKit";

/* ======================= 5º ano ======================= */

const SINO: readonly Row[] = [
  ["Na frase <i>O menino estava contente</i>, que palavra troca <b>contente</b> sem mudar o sentido?", "feliz", ["triste", "bravo", "cansado"], "Contente e feliz são sinônimos."],
  ["Na frase <i>A casa é enorme</i>, que palavra troca <b>enorme</b>?", "gigante", ["pequena", "velha", "nova"], "Enorme e gigante têm sentido parecido."],
  ["Na frase <i>Ele chegou rápido</i>, que palavra troca <b>rápido</b>?", "depressa", ["devagar", "tarde", "sozinho"], "Rápido e depressa têm sentido parecido."],
  ["Na frase <i>Tenho medo de aranhas</i>, que palavra troca <b>medo</b>?", "temor", ["alegria", "fome", "sono"], "Medo e temor são sinônimos."],
  ["Na frase <i>O professor é gentil</i>, que palavra troca <b>gentil</b>?", "educado", ["grosseiro", "bravo", "distante"], "Gentil e educado têm sentido parecido."],
  ["Na frase <i>Vamos começar a aula</i>, que palavra troca <b>começar</b>?", "iniciar", ["terminar", "parar", "esquecer"], "Começar e iniciar são sinônimos."],
  ["Na frase <i>Que paisagem linda!</i>, que palavra troca <b>linda</b>?", "bela", ["feia", "escura", "fria"], "Linda e bela são sinônimos."],
  ["Na frase <i>Ela está zangada</i>, que palavra troca <b>zangada</b>?", "brava", ["calma", "feliz", "sonolenta"], "Zangada e brava têm sentido parecido."],
  ["Na frase <i>O exercício é fácil</i>, que palavra troca <b>fácil</b>?", "simples", ["difícil", "longo", "pesado"], "Fácil e simples têm sentido parecido."],
  ["Na frase <i>Ele é muito esperto</i>, que palavra troca <b>esperto</b>?", "inteligente", ["bobo", "lento", "cansado"], "Esperto e inteligente têm sentido parecido."],
  ["Na frase <i>A prova foi difícil</i>, que palavra troca <b>difícil</b>?", "complicada", ["simples", "curta", "boa"], "Difícil e complicada são sinônimos."],
  ["Na frase <i>O bebê está quieto</i>, que palavra troca <b>quieto</b>?", "calmo", ["barulhento", "agitado", "bravo"], "Quieto e calmo têm sentido parecido."],
  ["Para que servem os sinônimos num texto?", "para não repetir palavras", ["para fazer perguntas", "para contar números", "para mudar o assunto"], "Sinônimos evitam repetição e enriquecem o texto."],
];
const SINO_LESSON = lesson("Você vai escolher a palavra certa para trocar outra sem mudar o sentido da frase.", [
  card("Sinônimos 🤝", "Sinônimos são palavras de sentido parecido. Podemos trocar uma pela outra.", [ex("contente – feliz"), ex("enorme – gigante"), ex("medo – temor")]),
  card("Cuidado com o contexto 🧩", "Nem sempre dá para trocar em qualquer frase. A palavra nova precisa fazer sentido ali. Teste lendo a frase com a troca.", [ex("O menino está contente.", "O menino está feliz. (faz sentido)")]),
  card("Para não repetir ✏️", "Em vez de dizer sempre 'bonito', use belo, lindo, encantador. O texto fica mais rico.", [ex("bonito – belo – lindo")]),
  card("Resumo ⭐", "Sinônimo = sentido parecido · teste na frase · use para não repetir palavras."),
], "Reescreva um parágrafo trocando palavras repetidas por sinônimos.");

const ACENTO: readonly Row[] = [
  ["Qual está escrita certa?", "café", ["cafe", "cafê", "cáfe"], "Café é oxítona terminada em é: leva acento agudo."],
  ["Qual está escrita certa?", "sofá", ["sofa", "sôfa", "sofâ"], "Sofá é oxítona terminada em á: leva acento agudo."],
  ["Qual está escrita certa?", "árvore", ["arvore", "àrvore", "arvóre"], "Árvore é proparoxítona: toda proparoxítona leva acento."],
  ["Qual está escrita certa?", "médico", ["medico", "médiko", "médicô"], "Médico é proparoxítona: leva acento."],
  ["Qual está escrita certa?", "número", ["numero", "númeró", "numéro"], "Número é proparoxítona: leva acento."],
  ["Qual está escrita certa?", "água", ["agua", "águá", "áqua"], "Água é paroxítona terminada em ditongo: leva acento."],
  ["Qual está escrita certa?", "fácil", ["facil", "fácíl", "fasil"], "Fácil é paroxítona terminada em l: leva acento."],
  ["Qual está escrita certa?", "último", ["ultimo", "últímo", "ultímo"], "Último é proparoxítona."],
  ["Qual está escrita certa?", "música", ["musica", "músíca", "muzica"], "Música é proparoxítona."],
  ["Qual está escrita certa?", "ônibus", ["onibus", "ónibus", "oníbus"], "Ônibus é proparoxítona: acento circunflexo."],
  ["Qual está escrita certa?", "vovô", ["vovó", "vovo", "vôvo"], "Vovô é oxítona terminada em o: acento circunflexo (o avô)."],
  ["Qual sinal aparece em <b>avô</b>?", "acento circunflexo", ["acento agudo", "til", "cedilha"], "O ^ sobre o ô é o circunflexo."],
  ["Qual sinal aparece em <b>pão</b>?", "til", ["acento agudo", "circunflexo", "cedilha"], "O ~ sobre o ã é o til."],
  ["Qual sinal aparece embaixo do c de <b>maçã</b>?", "cedilha", ["til", "acento agudo", "circunflexo"], "A cedilha (ç) dá som de s antes de a, o, u."],
  ["Que acento marca vogal aberta, como em <b>pé</b>?", "acento agudo", ["circunflexo", "til", "cedilha"], "O agudo marca vogal aberta; o circunflexo marca vogal fechada."],
];
const ACENTO_LESSON = lesson("Você vai usar os acentos: agudo, circunflexo, til e cedilha.", [
  card("Os sinais da escrita ✍️", "Agudo (´) café, circunflexo (^) avô, til (~) pão e cedilha (ç) maçã.", [ex("café"), ex("avô"), ex("pão"), ex("maçã")]),
  card("Todas as proparoxítonas levam acento 💪", "Se a sílaba mais forte é a antepenúltima, sempre há acento: árvore, médico, número, música.", [ex("árvore"), ex("médico"), ex("número"), ex("música")]),
  card("Oxítonas com a, e, o 🔚", "Palavras com a última sílaba forte terminadas em a, e, o (ou seguidas de s) levam acento: café, sofá, vovô, país.", [ex("café"), ex("sofá"), ex("vovô"), ex("país")]),
  card("Paroxítonas: algumas levam 🔡", "Levam acento quando terminam em l, r, x, n, ão, ã, i, us, ps, ditongo: fácil, açúcar, tórax, hífen, órfão, táxi, vírus, água.", [ex("fácil"), ex("açúcar"), ex("água"), ex("vírus")]),
  card("Resumo ⭐", "Proparoxítonas: sempre · oxítonas em a/e/o: sim · paroxítonas: depende da terminação."),
], "Escreva dez palavras com acento e diga se cada uma é oxítona, paroxítona ou proparoxítona.");

const CLASSES_CINCO: readonly Row[] = [
  ["Na frase <i>O <b>gato</b> dorme.</i>, a palavra em destaque é…", "substantivo", ["verbo", "adjetivo", "advérbio"], "GATO dá nome a um bicho: substantivo."],
  ["Na frase <i>O gato <b>dorme</b>.</i>, a palavra em destaque é…", "verbo", ["substantivo", "adjetivo", "artigo"], "DORME é uma ação: verbo."],
  ["Na frase <i>O gato <b>preto</b> dorme.</i>, a palavra em destaque é…", "adjetivo", ["substantivo", "verbo", "advérbio"], "PRETO mostra uma característica: adjetivo."],
  ["Na frase <i>O gato dorme <b>tranquilamente</b>.</i>, a palavra em destaque é…", "advérbio", ["adjetivo", "verbo", "artigo"], "TRANQUILAMENTE diz como o gato dorme: advérbio."],
  ["Na frase <i><b>O</b> gato dorme.</i>, a palavra em destaque é…", "artigo", ["substantivo", "verbo", "adjetivo"], "O acompanha o substantivo: artigo."],
  ["Na frase <i>Ele chegou <b>cedo</b>.</i>, a palavra em destaque é…", "advérbio", ["adjetivo", "substantivo", "verbo"], "CEDO indica o tempo da ação: advérbio."],
  ["Na frase <i>A menina <b>alegre</b> cantou.</i>, a palavra em destaque é…", "adjetivo", ["advérbio", "verbo", "artigo"], "ALEGRE é característica da menina: adjetivo."],
  ["Na frase <i>Os alunos <b>estudam</b>.</i>, a palavra em destaque é…", "verbo", ["substantivo", "adjetivo", "advérbio"], "ESTUDAM é ação: verbo."],
  ["Na frase <i>A <b>escola</b> é grande.</i>, a palavra em destaque é…", "substantivo", ["adjetivo", "verbo", "artigo"], "ESCOLA é nome de lugar: substantivo."],
  ["Na frase <i>A escola é <b>grande</b>.</i>, a palavra em destaque é…", "adjetivo", ["substantivo", "verbo", "advérbio"], "GRANDE é característica: adjetivo."],
  ["Na frase <i>Ela fala <b>muito</b>.</i>, a palavra em destaque é…", "advérbio", ["adjetivo", "substantivo", "artigo"], "MUITO diz a intensidade da ação: advérbio."],
  ["Na frase <i><b>Uma</b> flor caiu.</i>, a palavra em destaque é…", "artigo", ["substantivo", "verbo", "adjetivo"], "UMA acompanha o substantivo: artigo."],
];
const CLASSES5_LESSON = lesson("Você vai reconhecer cinco classes de palavras: substantivo, adjetivo, verbo, advérbio e artigo.", [
  card("Substantivo: o nome 🏷️", "Nomeia pessoas, bichos, coisas e lugares: gato, escola, Ana.", [ex("gato"), ex("escola"), ex("Ana")]),
  card("Adjetivo: como é 🎨", "Diz como alguém ou algo é: preto, alegre, grande.", [ex("gato preto"), ex("menina alegre")]),
  card("Verbo: a ação 🏃", "Mostra o que acontece ou o que alguém faz: dorme, estuda, corre.", [ex("dorme"), ex("estuda"), ex("corre")]),
  card("Advérbio: como, quando, quanto 📍", "Dá informações sobre o verbo: tranquilamente (modo), cedo (tempo), muito (intensidade). Não muda com gênero e número.", [ex("dorme tranquilamente"), ex("chegou cedo"), ex("fala muito")]),
  card("Artigo: acompanha o nome 🔠", "O, a, os, as, um, uma, uns, umas.", [ex("o gato"), ex("uma flor")]),
  card("Resumo ⭐", "Substantivo nomeia · adjetivo qualifica · verbo age · advérbio modifica o verbo · artigo acompanha o substantivo."),
], "Pegue uma frase de um livro e classifique cada palavra.");

const SUJPRED: readonly Row[] = [
  ["Na frase <i>O gato dorme</i>, qual é o <b>sujeito</b>?", "O gato", ["dorme", "O", "gato dorme"], "O sujeito é de quem se fala: O gato."],
  ["Qual é o <b>predicado</b> de <i>Maria comprou um livro</i>?", "comprou um livro", ["Maria", "Maria comprou", "um livro"], "O predicado diz o que o sujeito fez: comprou um livro."],
  ["O sujeito é…", "aquele de quem se fala ou que pratica a ação", ["tudo o que se diz do sujeito", "a palavra que mostra a ação", "o final da frase"], "Sujeito é o ser de quem se fala."],
  ["O predicado é…", "o que se diz do sujeito", ["aquele de quem se fala", "o primeiro substantivo", "a pontuação"], "Predicado é tudo o que se afirma sobre o sujeito."],
  ["Qual é o sujeito de <i>As crianças brincam no parque</i>?", "As crianças", ["brincam", "no parque", "brincam no parque"], "As crianças praticam a ação."],
  ["Qual é o predicado de <i>Pedro e Lia estudam inglês</i>?", "estudam inglês", ["Pedro e Lia", "Pedro", "inglês"], "O que Pedro e Lia fazem: estudam inglês."],
  ["Qual é o sujeito de <i>A professora explicou a lição</i>?", "A professora", ["explicou", "a lição", "explicou a lição"], "A professora praticou a ação."],
  ["Qual é o predicado de <i>O sol brilha</i>?", "brilha", ["O sol", "O", "sol"], "Brilha é o que se diz do sol."],
  ["Qual é o sujeito de <i>Os pássaros cantam pela manhã</i>?", "Os pássaros", ["cantam", "pela manhã", "cantam pela manhã"], "Os pássaros praticam a ação."],
  ["Qual é o predicado de <i>Nós moramos em Tóquio</i>?", "moramos em Tóquio", ["Nós", "Tóquio", "em Tóquio"], "O que nós fazemos: moramos em Tóquio."],
  ["Qual é o verbo de <i>O cachorro correu no jardim</i>?", "correu", ["cachorro", "jardim", "no"], "Correu é a ação."],
];
const SUJPRED_LESSON = lesson("Você vai dividir a frase em duas partes: o sujeito e o predicado.", [
  card("Sujeito: de quem se fala 👤", "O sujeito é o ser (pessoa, bicho, coisa) de quem a frase fala, ou que pratica a ação.", [ex("O gato dorme.", "sujeito: O gato")]),
  card("Predicado: o que se diz 💬", "O predicado é tudo o que se diz do sujeito. Ele sempre tem um verbo.", [ex("O gato dorme.", "predicado: dorme"), ex("Maria comprou um livro.", "predicado: comprou um livro")]),
  card("Como achar o sujeito? 🔍", "Ache o verbo e pergunte: quem? Quem comprou um livro? Maria. Então Maria é o sujeito.", [ex("Quem comprou um livro? Maria.")]),
  card("Resumo ⭐", "Frase = sujeito + predicado. Para achar o sujeito: verbo + quem?"),
], "Divida cinco frases do seu livro em sujeito e predicado.");

const PORQUE: readonly Row[] = [
  ["<b>Por ___</b> você chegou atrasado? (pergunta)", "que", ["quê", "porque", "porquê"], "Na pergunta, no meio da frase: por que (separado, sem acento)."],
  ["Não fui à escola <b>___</b> estava doente. (resposta)", "porque", ["por que", "porquê", "por quê"], "Na resposta: porque (junto, sem acento)."],
  ["Você chegou tarde. <b>Por ___?</b> (fim da frase)", "quê", ["que", "porque", "porquê"], "No fim da frase: por quê (separado, com acento)."],
  ["Ninguém sabe o <b>___</b> da confusão. (o motivo)", "porquê", ["por que", "porque", "por quê"], "Com artigo antes (o porquê): junto, com acento."],
  ["Gostaria de saber <b>por ___</b> ele chorou.", "que", ["quê", "porque", "porquê"], "Pergunta indireta, no meio: por que."],
  ["Ela está feliz <b>___</b> passou na prova.", "porque", ["por que", "porquê", "por quê"], "Resposta/explicação: porque."],
  ["<b>Por ___</b> o céu é azul?", "que", ["quê", "porque", "porquê"], "Pergunta no começo: por que."],
  ["Explique o <b>___</b> da sua decisão.", "porquê", ["por que", "porque", "por quê"], "O porquê (substantivo): junto, com acento."],
  ["Você não vai? <b>Por ___?</b>", "quê", ["que", "porque", "porquê"], "Pergunta no fim: por quê."],
  ["Qual forma se usa para <b>responder</b>?", "porque", ["por que", "por quê", "porquê"], "Para responder usamos porque."],
];
const PORQUE_LESSON = lesson("Você vai escolher entre por que, porque, por quê e porquê.", [
  card("Quatro formas, quatro usos 🔀", "Por que (pergunta) · porque (resposta) · por quê (pergunta no fim da frase) · porquê (substantivo: o motivo).", [ex("Por que você chegou atrasado?"), ex("Porque perdi o ônibus."), ex("Você chegou tarde. Por quê?"), ex("Não sei o porquê.")], tbl(["Forma", "Quando usar", "Exemplo"], [["por que", "pergunta (início ou meio)", "Por que você riu?"], ["porque", "resposta, explicação", "Porque foi engraçado."], ["por quê", "pergunta no fim", "Você riu. Por quê?"], ["porquê", "o motivo (com o/um)", "O porquê da briga."]])),
  card("Truque para lembrar 🧠", "Pergunta: separado. Resposta: junto. Fim da frase: separado com acento. Depois de o ou um: junto com acento.", [ex("Por que? Porque.")]),
  card("Resumo ⭐", "por que? porque… por quê? o porquê."),
], "Faça perguntas com por que e responda com porque durante o jantar.");

const MAL: readonly Row[] = [
  ["Ele é um menino <b>___</b>. (de mau comportamento)", "mau", ["mal", "mais", "mas"], "MAU é o contrário de bom: um menino mau."],
  ["Ela passou <b>___</b> ontem. (doente)", "mal", ["mau", "mais", "mas"], "MAL é o contrário de bem: passou mal."],
  ["O contrário de <b>bem</b> é…", "mal", ["mau", "mais", "mas"], "Bem × mal."],
  ["O contrário de <b>bom</b> é…", "mau", ["mal", "mais", "mas"], "Bom × mau."],
  ["Estudei muito, <b>___</b> não passei.", "mas", ["mais", "más", "mau"], "MAS = porém, ideia de oposição."],
  ["Quero <b>___</b> sorvete, por favor.", "mais", ["mas", "mal", "mau"], "MAIS = quantidade maior."],
  ["<b>___</b> dez anos que moro aqui.", "Há", ["A", "Ah", "À"], "HÁ indica tempo passado (verbo haver)."],
  ["Daqui <b>___</b> dois dias tem prova. (futuro)", "a", ["há", "ah", "à"], "A indica tempo futuro ou distância."],
  ["Ele chegou <b>___</b> dois dias. (passado)", "há", ["a", "ah", "à"], "HÁ indica tempo que já passou."],
  ["O lobo <b>___</b> é o vilão da história.", "mau", ["mal", "mais", "mas"], "O lobo mau: contrário de bom."],
  ["Ela cantou <b>___</b>. (de jeito ruim)", "mal", ["mau", "mais", "mas"], "Cantou mal: contrário de bem."],
  ["Gosto de pão, <b>___</b> prefiro bolo.", "mas", ["mais", "mal", "mau"], "MAS = porém."],
];
const MAL_LESSON = lesson("Você vai escolher mal ou mau, mas ou mais, há ou a.", [
  card("Mal ou mau? 😟", "Mal é o contrário de bem (advérbio). Mau é o contrário de bom (adjetivo). Troque e teste: 'passou bem/mal', 'menino bom/mau'.", [ex("Ele passou mal."), ex("O lobo mau.")]),
  card("Mas ou mais? ➕", "Mas é porém, ideia de oposição. Mais é o contrário de menos, indica quantidade.", [ex("Estudei, mas não passei."), ex("Quero mais água.")]),
  card("Há ou a? ⏳", "Há (com h) indica tempo passado: Há dez anos. A (sem h) indica futuro ou distância: Daqui a dois dias.", [ex("Moro aqui há dez anos."), ex("Daqui a dois dias tem prova.")]),
  card("Resumo ⭐", "mal × bem · mau × bom · mas = porém · mais × menos · há = passado · a = futuro."),
], "Escreva seis frases, uma com cada palavra: mal, mau, mas, mais, há, a.");

const VERBOS5: readonly Row[] = [
  ["Eu <b>___</b> chocolate. (gostar, presente)", "gosto", ["gostei", "gostarei", "gostava"], "Presente com eu: gosto."],
  ["Nós <b>___</b> futebol ontem. (jogar, passado)", "jogamos", ["jogaremos", "jogam", "jogo"], "Passado com nós: jogamos."],
  ["Eles <b>___</b> ao museu amanhã. (ir, futuro)", "irão", ["foram", "vão ontem", "iam"], "Futuro com eles: irão."],
  ["Você <b>___</b> a lição agora. (fazer, presente)", "faz", ["fez", "fará", "fazia"], "Presente com você: faz."],
  ["Ela <b>___</b> um bolo ontem. (assar, passado)", "assou", ["asso", "assará", "assam"], "Passado com ela: assou."],
  ["Eu <b>___</b> inglês no ano que vem. (estudar, futuro)", "estudarei", ["estudei", "estudo", "estudava"], "Futuro com eu: estudarei."],
  ["Qual é o infinitivo de <b>cantamos</b>?", "cantar", ["cantou", "cantamos", "cantando"], "Infinitivo termina em -ar, -er ou -ir: cantar."],
  ["Qual é o infinitivo de <b>bebeu</b>?", "beber", ["bebido", "bebendo", "bebia"], "Infinitivo termina em -er: beber."],
  ["Os verbos terminados em <b>-ar</b> formam a 1ª conjugação. Qual é da 1ª?", "falar", ["comer", "partir", "sorrir"], "Falar termina em -ar: 1ª conjugação."],
  ["Qual verbo é da 2ª conjugação (-er)?", "vender", ["cantar", "partir", "sorrir"], "Vender termina em -er."],
  ["Qual verbo é da 3ª conjugação (-ir)?", "partir", ["cantar", "comer", "andar"], "Partir termina em -ir."],
  ["Em <b>Eu cantava</b>, o tempo é…", "pretérito imperfeito (passado contínuo)", ["presente", "futuro", "pretérito perfeito"], "Cantava indica uma ação que se repetia no passado."],
];
const VERBOS5_LESSON = lesson("Você vai conjugar verbos nos tempos presente, passado e futuro e reconhecer as três conjugações.", [
  card("Pessoa e tempo 🔀", "O verbo muda conforme quem faz (eu, tu, ele, nós, vocês, eles) e conforme o tempo (presente, passado, futuro).", [ex("Eu canto."), ex("Nós cantamos."), ex("Eles cantaram."), ex("Você cantará.")]),
  card("As três conjugações 🗂️", "Pela terminação do infinitivo: -ar (cantar), -er (beber), -ir (partir).", [ex("cantar – 1ª"), ex("beber – 2ª"), ex("partir – 3ª")]),
  card("Passado: perfeito e imperfeito ⏪", "Cantei (uma vez, acabou) e cantava (acontecia sempre ou durava).", [ex("Ontem cantei na festa."), ex("Quando criança, eu cantava todo dia.")]),
  card("Resumo ⭐", "Infinitivo: -ar, -er, -ir · pessoa e tempo mudam a terminação."),
], "Conjugue um verbo por dia nos três tempos para a família toda.");

const G5_TEXTOS: readonly Texto[] = [
  { titulo: "A biblioteca nova", texto: "Na escola de Beto abriu uma biblioteca nova. As prateleiras são de madeira clara e há mesas redondas no centro. Beto entrou devagar, olhou ao redor e sorriu. Ele pegou um livro de aventuras, sentou-se numa poltrona verde e só levantou quando o sinal tocou. Na saída, perguntou à bibliotecária se podia levar o livro para casa. Ela disse que sim, e Beto saiu correndo para contar a novidade à mãe.", perguntas: [
    ["Como eram as prateleiras da biblioteca?", "de madeira clara", ["de ferro", "de plástico azul", "de vidro"], "O texto diz: prateleiras de madeira clara."],
    ["Por que Beto sorriu ao entrar?", "porque gostou do lugar", ["porque estava com sono", "porque perdeu o livro", "porque estava com medo"], "Ele entrou, olhou e sorriu: o texto sugere que gostou. (inferência)"],
    ["Que livro Beto pegou?", "um livro de aventuras", ["um livro de receitas", "uma revista", "um dicionário"], "O texto diz: um livro de aventuras."],
    ["Quando Beto levantou da poltrona?", "quando o sinal tocou", ["quando a mãe chegou", "quando acabou o livro", "quando a bibliotecária pediu"], "O texto diz: só levantou quando o sinal tocou."],
    ["Por que Beto saiu correndo?", "para contar a novidade à mãe", ["porque estava atrasado", "porque perdeu o ônibus", "porque estava bravo"], "O texto diz: saiu correndo para contar a novidade à mãe."],
    ["Pelo texto, o que podemos concluir sobre o Beto?", "ele gosta de ler", ["ele odeia a escola", "ele tem medo de livros", "ele não gosta de aventuras"], "Ele ficou lendo até o sinal e animado para contar: gosta de ler. (inferência)"],
  ] },
  { titulo: "A chuva de domingo", texto: "Domingo amanheceu cinza. Mila queria ir à praia, mas o céu estava carregado de nuvens e logo começou a chover forte. Ela suspirou e olhou pela janela. O pai propôs: — Que tal fazermos uma pizza? Mila abriu um sorriso. Juntos, abriram a massa, picaram tomates e esperaram o forno. Quando a pizza ficou pronta, a chuva já tinha passado e um arco-íris apareceu no céu.", perguntas: [
    ["Por que Mila não foi à praia?", "porque começou a chover forte", ["porque estava doente", "porque não tinha roupa", "porque o pai não deixou"], "O texto diz: o céu estava carregado e começou a chover forte."],
    ["O que o pai propôs?", "fazer uma pizza", ["ver um filme", "jogar bola", "ir ao parque"], "O texto diz: Que tal fazermos uma pizza?"],
    ["Como Mila reagiu à proposta do pai?", "sorriu", ["chorou", "recusou", "dormiu"], "O texto diz: Mila abriu um sorriso."],
    ["O que apareceu no céu no fim?", "um arco-íris", ["uma estrela", "uma nuvem preta", "um avião"], "O texto diz: um arco-íris apareceu no céu."],
    ["Como Mila se sentiu ao olhar pela janela?", "triste por não ir à praia", ["muito feliz", "com medo do trovão", "com sono"], "Ela suspirou e olhou pela janela: estava triste por não poder ir. (inferência)"],
  ] },
];
const G5_LER_LESSON = lesson("Você vai ler textos maiores e entender o que está escrito e o que está entre as linhas.", [
  card("Informação explícita 📍", "Está escrita no texto, com todas as letras: o que o personagem fez, onde estava, o que levou.", [ex("Beto pegou um livro de aventuras.")]),
  card("Inferência: entre as linhas 🕵️", "Às vezes o texto não diz, mas dá pistas. Se Beto sorriu e ficou lendo até o sinal tocar, concluímos que ele gostou do lugar.", [ex("Ele sorriu e só levantou quando o sinal tocou.", "pista: gostou")]),
  card("Como inferir? 🧩", "Junte as pistas do texto com o que você já sabe. A resposta precisa ter apoio no texto, nunca é um chute.", [ex("pista + o que sei = conclusão")]),
  card("Resumo ⭐", "Explícito: está no texto · inferência: pistas + o que você sabe."),
], "Depois de ler, diga uma coisa que o texto não escreveu, mas que você descobriu pelas pistas.");

export const PORT_G5: Record<number, TopicDef[]> = {
  1: [
    topic("pt5_sino", "Sinônimos no contexto", rows(SINO), SINO_LESSON),
    topic("pt5_acento", "Acentuação", rows(ACENTO), ACENTO_LESSON),
    topic("pt5_classes", "Classes de palavras (1ª parte)", rows(CLASSES_CINCO), CLASSES5_LESSON),
  ],
  2: [
    topic("pt5_sujpred", "Sujeito e predicado", rows(SUJPRED), SUJPRED_LESSON),
    topic("pt5_porque", "Por que, porque, por quê, porquê", rows(PORQUE), PORQUE_LESSON),
    topic("pt5_mal", "Mal e mau, mas e mais, há e a", rows(MAL), MAL_LESSON),
  ],
  3: [
    topic("pt5_verbos", "Verbos: conjugações e tempos", rows(VERBOS5), VERBOS5_LESSON),
    topic("pt5_ler", "Leitura, interpretação e inferência", leitura(G5_TEXTOS), G5_LER_LESSON),
  ],
};

/* ======================= 6º ano ======================= */

const CLASSE6: readonly Row[] = [
  ["Em <i><b>Ela</b> canta.</i>, a palavra em destaque é…", "pronome", ["substantivo", "artigo", "numeral"], "ELA substitui um nome: pronome."],
  ["Em <i>Moro <b>em</b> Tóquio.</i>, a palavra em destaque é…", "preposição", ["conjunção", "advérbio", "pronome"], "EM liga o verbo ao lugar: preposição."],
  ["Em <i>Estudei <b>e</b> passei.</i>, a palavra em destaque é…", "conjunção", ["preposição", "advérbio", "artigo"], "E liga duas ações: conjunção."],
  ["Em <i>Comprei <b>três</b> livros.</i>, a palavra em destaque é…", "numeral", ["adjetivo", "pronome", "advérbio"], "TRÊS indica quantidade: numeral."],
  ["Em <i><b>Ufa!</b> Terminei.</i>, a palavra em destaque é…", "interjeição", ["advérbio", "conjunção", "pronome"], "UFA! expressa emoção: interjeição."],
  ["Em <i>Fale <b>baixo</b>.</i>, a palavra em destaque é…", "advérbio", ["adjetivo", "substantivo", "preposição"], "BAIXO modifica o verbo: advérbio."],
  ["Em <i>A casa <b>grande</b> é nova.</i>, a palavra em destaque é…", "adjetivo", ["advérbio", "substantivo", "numeral"], "GRANDE é característica da casa: adjetivo."],
  ["Em <i>A <b>mesa</b> quebrou.</i>, a palavra em destaque é…", "substantivo", ["verbo", "artigo", "pronome"], "MESA nomeia uma coisa: substantivo."],
  ["Em <i>Ele <b>corre</b> muito.</i>, a palavra em destaque é…", "verbo", ["advérbio", "substantivo", "adjetivo"], "CORRE é ação: verbo."],
  ["Em <i>Gosto <b>de</b> música.</i>, a palavra em destaque é…", "preposição", ["conjunção", "pronome", "advérbio"], "DE liga o verbo ao complemento: preposição."],
  ["Em <i>Chorei, <b>mas</b> já passou.</i>, a palavra em destaque é…", "conjunção", ["preposição", "advérbio", "artigo"], "MAS liga duas ideias: conjunção."],
  ["Em <i><b>Meu</b> livro caiu.</i>, a palavra em destaque é…", "pronome", ["artigo", "numeral", "substantivo"], "MEU indica posse: pronome possessivo."],
];
const CLASSE6_LESSON = lesson("Você vai reconhecer as dez classes de palavras.", [
  card("As dez classes 🗂️", "Substantivo, adjetivo, artigo, numeral, pronome, verbo, advérbio, preposição, conjunção e interjeição.", [ex("substantivo"), ex("adjetivo"), ex("artigo"), ex("numeral"), ex("pronome"), ex("verbo"), ex("advérbio"), ex("preposição"), ex("conjunção"), ex("interjeição")]),
  card("Pronome e numeral 🔢", "Pronome substitui ou acompanha o nome (ela, meu). Numeral indica quantidade ou ordem (três, primeiro).", [ex("Ela canta."), ex("três livros")]),
  card("Preposição e conjunção 🔗", "Preposição liga palavras (de, em, para, com). Conjunção liga ideias ou orações (e, mas, porque, se).", [ex("Moro em Tóquio."), ex("Estudei e passei.")]),
  card("Interjeição 😮", "Expressa emoção: ufa, ai, oba, nossa!", [ex("Oba!"), ex("Ai!"), ex("Nossa!")]),
  card("Resumo ⭐", "10 classes · variáveis: substantivo, adjetivo, artigo, numeral, pronome, verbo · invariáveis: advérbio, preposição, conjunção, interjeição."),
], "Classifique todas as palavras de uma frase do seu livro nas dez classes.");

const PREFIXOS: readonly Row[] = [
  ["Qual é o antônimo de <b>feliz</b>?", "infeliz", ["desfeliz", "anfeliz", "unfeliz"], "O prefixo in- forma o contrário: feliz → infeliz."],
  ["Qual é o antônimo de <b>fazer</b>?", "desfazer", ["infazer", "imfazer", "afazer"], "O prefixo des- forma o contrário: fazer → desfazer."],
  ["Qual é o antônimo de <b>possível</b>?", "impossível", ["inpossível", "despossível", "apossível"], "Antes de P usamos im-: impossível."],
  ["Qual é o antônimo de <b>legal</b> (no sentido de lei)?", "ilegal", ["inlegal", "deslegal", "imlegal"], "Antes de L usamos i-: ilegal."],
  ["Qual é o antônimo de <b>leal</b>?", "desleal", ["inleal", "imleal", "aleal"], "Des- + leal = desleal."],
  ["Qual é o antônimo de <b>capaz</b>?", "incapaz", ["descapaz", "imcapaz", "ancapaz"], "In- + capaz = incapaz."],
  ["Qual é o antônimo de <b>obedecer</b>?", "desobedecer", ["inobedecer", "imobedecer", "aobedecer"], "Des- + obedecer = desobedecer."],
  ["Qual é o antônimo de <b>paciente</b>?", "impaciente", ["inpaciente", "despaciente", "ilpaciente"], "Antes de P usamos im-: impaciente."],
  ["Qual é o antônimo de <b>ordem</b>?", "desordem", ["inordem", "imordem", "aordem"], "Des- + ordem = desordem."],
  ["Qual é o antônimo de <b>real</b>?", "irreal", ["inreal", "desreal", "imreal"], "Antes de R usamos ir-: irreal."],
  ["Qual é o antônimo de <b>conhecido</b>?", "desconhecido", ["inconhecido", "imconhecido", "aconhecido"], "Des- + conhecido = desconhecido."],
  ["Os prefixos <b>in-, im-, ir-, des-</b> geralmente indicam…", "negação ou contrário", ["aumento de tamanho", "passado", "lugar"], "Esses prefixos formam o contrário da palavra."],
];
const PREFIXOS_LESSON = lesson("Você vai formar antônimos com os prefixos in-, im-, ir- e des-.", [
  card("Prefixo: um pedacinho no começo ➕", "Prefixo é a parte que se junta ao começo da palavra e muda o sentido. Alguns prefixos formam o contrário.", [ex("feliz – infeliz"), ex("fazer – desfazer")]),
  card("Qual prefixo usar? 🔤", "Antes de P e B: im- (impossível, imbatível). Antes de R: ir- (irreal, irregular). Antes de L: il-/i- (ilegal). Antes das outras letras: in- (infeliz, incapaz). Des- é o mais livre: desfazer, desleal.", [ex("impossível"), ex("irreal"), ex("ilegal"), ex("incapaz")], tbl(["Antes de", "Prefixo", "Exemplo"], [["p, b", "im-", "impossível"], ["r", "ir-", "irreal"], ["l", "il-", "ilegal"], ["outras", "in-", "infeliz"], ["verbos e nomes", "des-", "desfazer"]])),
  card("Resumo ⭐", "in-, im-, ir-, il-, des- = contrário · cuide da letra seguinte."),
], "Pense em dez palavras com prefixo e escreva o contrário de cada uma.");

const FIGURAS: readonly Row[] = [
  ["Que figura aparece: <i>Seus olhos são dois faróis.</i>", "metáfora", ["hipérbole", "personificação", "onomatopeia"], "Metáfora: compara sem usar 'como'."],
  ["Que figura aparece: <i>Ele é forte como um touro.</i>", "comparação", ["metáfora", "hipérbole", "ironia"], "Comparação usa 'como': forte como um touro."],
  ["Que figura aparece: <i>Já te avisei um milhão de vezes!</i>", "hipérbole", ["metáfora", "ironia", "eufemismo"], "Hipérbole exagera."],
  ["Que figura aparece: <i>O vento sussurrava segredos.</i>", "personificação", ["metáfora", "hipérbole", "onomatopeia"], "Personificação dá ação humana a algo não humano."],
  ["Que figura aparece: <i>O sino fez dim-dom.</i>", "onomatopeia", ["metáfora", "personificação", "ironia"], "Onomatopeia imita sons."],
  ["Que figura aparece: <i>Ele partiu para um lugar melhor.</i> (morreu)", "eufemismo", ["ironia", "hipérbole", "comparação"], "Eufemismo suaviza uma ideia dura."],
  ["Que figura aparece: <i>Que ótimo, choveu no meu piquenique!</i> (aborrecido)", "ironia", ["metáfora", "eufemismo", "onomatopeia"], "Ironia diz o contrário do que se pensa."],
  ["Que figura aparece: <i>Li Machado de Assis no fim de semana.</i> (a obra)", "metonímia", ["metáfora", "personificação", "hipérbole"], "Metonímia troca o autor pela obra."],
  ["Que figura aparece: <i>Estou morrendo de fome!</i>", "hipérbole", ["comparação", "ironia", "onomatopeia"], "Exagero: hipérbole."],
  ["Que figura aparece: <i>Tic-tac, tic-tac, fazia o relógio.</i>", "onomatopeia", ["metáfora", "hipérbole", "eufemismo"], "Imita o som do relógio."],
  ["Que figura aparece: <i>O tempo é um rio que não para.</i>", "metáfora", ["comparação", "ironia", "onomatopeia"], "Identifica tempo com rio, sem 'como': metáfora."],
  ["Que figura aparece: <i>A lua sorria no céu.</i>", "personificação", ["metáfora", "ironia", "hipérbole"], "A lua 'sorri': ação humana."],
];
const FIGURAS_LESSON = lesson("Você vai reconhecer figuras de linguagem: jeitos criativos de dizer as coisas.", [
  card("Metáfora e comparação 🔍", "Metáfora iguala duas coisas sem 'como'. Comparação usa 'como' ou 'parece'.", [ex("Seus olhos são dois faróis.", "metáfora"), ex("Ele é forte como um touro.", "comparação")]),
  card("Hipérbole e eufemismo ⚖️", "Hipérbole exagera. Eufemismo suaviza.", [ex("Já te avisei um milhão de vezes!", "hipérbole"), ex("Ele partiu para um lugar melhor.", "eufemismo")]),
  card("Personificação e onomatopeia 🎭", "Personificação dá vida humana ao que não é gente. Onomatopeia imita sons.", [ex("O vento sussurrava segredos.", "personificação"), ex("Tic-tac, fazia o relógio.", "onomatopeia")]),
  card("Ironia e metonímia 😏", "Ironia diz o contrário do que se pensa. Metonímia troca uma palavra por outra relacionada (autor pela obra).", [ex("Que ótimo, choveu no piquenique!", "ironia"), ex("Li Machado de Assis.", "metonímia")]),
  card("Resumo ⭐", "metáfora · comparação · hipérbole · eufemismo · personificação · onomatopeia · ironia · metonímia."),
], "Procure uma figura de linguagem em uma música ou poema e explique-a.");

const CRASE: readonly Row[] = [
  ["Fui <b>___</b> escola. (ir a + a escola)", "à", ["a", "há", "as"], "Ir exige a, e escola pede o artigo a: à escola."],
  ["Entreguei o livro <b>___</b> ela.", "a", ["à", "há", "às"], "Antes de pronome pessoal não há crase: a ela."],
  ["Cheguei <b>___</b> pé.", "a", ["à", "há", "às"], "Palavra masculina não tem crase: a pé."],
  ["Vou <b>___</b> Bahia.", "à", ["a", "há", "as"], "Ir a + a Bahia = à Bahia."],
  ["Ela saiu <b>___</b> duas horas.", "às", ["as", "à", "há"], "Hora no plural com preposição: às duas horas."],
  ["Fui <b>___</b> praia ontem.", "à", ["a", "há", "as"], "Ir a + a praia = à praia."],
  ["Comecei <b>___</b> estudar.", "a", ["à", "há", "as"], "Antes de verbo não há crase."],
  ["Obedeça <b>___</b> lei.", "à", ["a", "há", "as"], "Obedecer a + a lei = à lei."],
  ["Ela falou <b>___</b> todos.", "a", ["à", "às", "há"], "Antes de 'todos' não há crase."],
  ["Refiro-me <b>___</b> aluna nova.", "à", ["a", "há", "as"], "Referir-se a + a aluna = à aluna."],
  ["Não vou <b>___</b> lugar nenhum.", "a", ["à", "há", "as"], "Lugar é masculino: sem crase."],
  ["Crase é a união de…", "preposição a + artigo a", ["dois artigos", "dois verbos", "preposição + verbo"], "Crase = a (preposição) + a (artigo): à."],
];
const CRASE_LESSON = lesson("Você vai usar a crase (à) quando a preposição a encontra o artigo a.", [
  card("O que é crase? 🤝", "Crase é a fusão da preposição a com o artigo a. Marcamos com acento grave: à.", [ex("Fui à escola.", "fui a + a escola")]),
  card("Teste do masculino 🔁", "Troque a palavra feminina por uma masculina. Se aparecer 'ao', há crase: Fui à praia → Fui ao parque.", [ex("Fui à praia – Fui ao parque")]),
  card("Quando NÃO usar ❌", "Antes de palavra masculina (a pé), antes de verbo (comecei a estudar), antes de pronome (a ela, a você), antes de 'todos'.", [ex("a pé"), ex("começou a chover"), ex("a ela")]),
  card("Horas 🕒", "Com horas usamos às: às duas horas, às oito.", [ex("às duas horas"), ex("à uma hora")]),
  card("Resumo ⭐", "à = a + a · teste do masculino (ao) · sem crase antes de masculino, verbo, pronome."),
], "Escreva dez frases com 'ir a' e use o teste do masculino para decidir a crase.");

const CONCV: readonly Row[] = [
  ["<b>___</b> muitos alunos na biblioteca.", "Há", ["Hão", "Haviam", "Houveram"], "Haver no sentido de existir não vai ao plural: Há muitos alunos."],
  ["<b>___</b> dois anos que moro aqui.", "Faz", ["Fazem", "Fizeram", "Faziam"], "Fazer indicando tempo não vai ao plural: Faz dois anos."],
  ["Qual está certa?", "Chegaram os alunos.", ["Chegou os alunos.", "Chegaram o aluno.", "Chegamos os alunos."], "O sujeito vem depois, mas o verbo concorda com ele: os alunos chegaram."],
  ["Qual está certa?", "Existem muitas estrelas.", ["Existe muitas estrelas.", "Existe muita estrelas.", "Existem muita estrelas."], "Existir concorda com o sujeito: existem muitas estrelas."],
  ["Qual está certa?", "Eu e meu irmão fomos ao parque.", ["Eu e meu irmão foram ao parque.", "Eu e meu irmão foi ao parque.", "Eu e meu irmão fui ao parque."], "Eu e meu irmão = nós: fomos."],
  ["Qual está certa?", "Vendem-se casas.", ["Vende-se casas.", "Vendem-se casa.", "Vendemos-se casas."], "O sujeito é 'casas' (plural): vendem-se."],
  ["Qual está certa?", "Trata-se de assuntos importantes.", ["Tratam-se de assuntos importantes.", "Tratamos-se de assuntos importantes.", "Trato-se de assuntos importantes."], "Com a preposição de, o verbo fica no singular: trata-se de."],
  ["Qual está certa?", "Os alunos chegaram cedo.", ["Os alunos chegou cedo.", "Os alunos chegamos cedo.", "Os aluno chegaram cedo."], "O verbo concorda com os alunos (plural)."],
  ["Qual está certa?", "Houve muitos problemas.", ["Houveram muitos problemas.", "Houveram muito problema.", "Houvemos muitos problemas."], "Haver como existir é invariável: houve."],
  ["Qual está certa?", "Tu e eu vamos juntos.", ["Tu e eu vai juntos.", "Tu e eu vão juntos.", "Tu e eu vais juntos."], "Tu e eu = nós: vamos."],
];
const CONCV_LESSON = lesson("Você vai fazer o verbo concordar com o sujeito, mesmo nos casos difíceis.", [
  card("Verbo concorda com o sujeito 🤝", "O verbo muda conforme o sujeito: eu falo, nós falamos, eles falam.", [ex("Eu falo."), ex("Nós falamos."), ex("Eles falam.")]),
  card("Sujeito depois do verbo 🔄", "Às vezes o sujeito vem depois do verbo. Mesmo assim, o verbo concorda: Chegaram os alunos.", [ex("Chegaram os alunos."), ex("Existem muitas estrelas.")]),
  card("Haver e fazer: sem plural 🕰️", "Haver (existir) e fazer (tempo) ficam no singular: Há muitos alunos. Faz dois anos. Houve problemas.", [ex("Há muitos alunos."), ex("Faz dois anos."), ex("Houve muitos problemas.")]),
  card("Eu e outra pessoa = nós 👭", "Eu e meu irmão fomos ao parque. Tu e eu vamos juntos.", [ex("Eu e meu irmão fomos ao parque.")]),
  card("Resumo ⭐", "Concordância com o sujeito · haver e fazer no singular · eu + alguém = nós."),
], "Leia suas redações em voz alta; se uma frase parecer estranha, confira o verbo e o sujeito.");

const COESAO: readonly Row[] = [
  ["Estudei muito, <b>___</b> não passei. (oposição)", "mas", ["porque", "portanto", "quando"], "Mas liga ideias que se opõem."],
  ["Fiquei feliz <b>___</b> passei de ano. (causa)", "porque", ["mas", "embora", "portanto"], "Porque introduz a causa."],
  ["<b>___</b> chova, vamos ao parque. (concessão)", "Embora", ["Porque", "Portanto", "Mas"], "Embora = apesar de que (e pede verbo no subjuntivo: chova)."],
  ["Se chover, <b>___</b> ficaremos em casa. (consequência)", "então", ["mas", "embora", "porque"], "Então introduz a consequência."],
  ["Chegou cedo, <b>___</b> não pegou lugar. (oposição)", "mas", ["portanto", "porque", "então"], "Mas = porém."],
  ["Vou à escola <b>___</b> aprender. (finalidade)", "para", ["porque", "embora", "mas"], "Para = com o objetivo de."],
  ["Ele está doente, <b>___</b> não vai à aula. (conclusão)", "portanto", ["mas", "embora", "porque"], "Portanto introduz a conclusão."],
  ["Qual palavra liga ideias de <b>oposição</b>?", "mas", ["porque", "portanto", "para"], "Mas = oposição."],
  ["Qual palavra indica <b>causa</b>?", "porque", ["mas", "portanto", "embora"], "Porque = causa."],
  ["Qual palavra indica <b>conclusão</b>?", "portanto", ["mas", "porque", "embora"], "Portanto = conclusão."],
  ["Conectivos (conjunções) servem para…", "ligar ideias e dar coesão ao texto", ["dar nome às coisas", "mostrar ação", "mostrar emoção"], "Conectivos ligam as ideias do texto."],
];
const COESAO_LESSON = lesson("Você vai ligar ideias com conectivos: mas, porque, portanto, embora, então e para.", [
  card("Conectivos 🔗", "Conectivos são palavras que ligam frases e ideias. Sem eles, o texto fica picado.", [ex("Estudei, mas não passei."), ex("Fiquei feliz porque passei.")]),
  card("Ideia de oposição e de concessão ↔️", "Mas e porém mostram oposição. Embora e apesar de mostram que algo aconteceu 'apesar' de outra coisa.", [ex("Estudei, mas não passei."), ex("Embora chova, vamos ao parque.")]),
  card("Causa, consequência e conclusão ➡️", "Porque dá a causa. Então e portanto dão a consequência ou conclusão. Para dá a finalidade.", [ex("Não fui porque estava doente."), ex("Estava doente, portanto não fui."), ex("Estudo para aprender.")], tbl(["Ideia", "Conectivo"], [["oposição", "mas, porém"], ["concessão", "embora, apesar de"], ["causa", "porque, pois"], ["conclusão", "portanto, logo, então"], ["finalidade", "para, a fim de"]])),
  card("Resumo ⭐", "Cada conectivo carrega uma ideia: oposição, causa, conclusão, finalidade, concessão."),
], "Escreva um parágrafo curto usando cinco conectivos diferentes.");

const ORACAO: readonly Row[] = [
  ["Que tipo de sujeito tem <i>Pedro e Lia estudam</i>?", "composto", ["simples", "oculto", "inexistente"], "Dois núcleos (Pedro e Lia): sujeito composto."],
  ["Em <i>Cantamos bem</i>, o sujeito é…", "nós (oculto)", ["bem", "cantamos", "inexistente"], "O verbo cantamos mostra o sujeito 'nós', que não está escrito: oculto."],
  ["Que tipo de sujeito tem <i>O gato dorme</i>?", "simples", ["composto", "oculto", "inexistente"], "Um único núcleo (gato): sujeito simples."],
  ["Quantas orações tem <i>Eu estudo e ele joga</i>?", "2", ["1", "3", "4"], "Cada verbo forma uma oração: estudo, joga."],
  ["Período simples tem…", "uma só oração", ["duas orações", "três orações", "nenhuma oração"], "Período simples: um verbo, uma oração."],
  ["Período composto tem…", "duas ou mais orações", ["uma só oração", "nenhum verbo", "só substantivos"], "Período composto: dois ou mais verbos."],
  ["Quantas orações tem <i>Quando chegou, abriu a porta</i>?", "2", ["1", "3", "4"], "Chegou e abriu: duas orações."],
  ["Que tipo de sujeito tem <i>Choveu muito ontem</i>?", "inexistente", ["simples", "composto", "oculto"], "Fenômeno da natureza: oração sem sujeito."],
  ["Oração é…", "frase organizada em torno de um verbo", ["qualquer palavra", "um conjunto de substantivos", "um parágrafo"], "Oração = verbo + seus termos."],
  ["Qual é um período composto?", "Cheguei e abri a janela.", ["Cheguei cedo.", "Abri a janela.", "Sentei na cadeira."], "Dois verbos: cheguei e abri."],
];
const ORACAO_LESSON = lesson("Você vai separar orações, reconhecer períodos e tipos de sujeito.", [
  card("Oração e verbo 🔎", "Cada verbo (ou locução) forma uma oração. Para contar orações, conte os verbos.", [ex("Eu estudo e ele joga.", "2 verbos, 2 orações")]),
  card("Período simples e composto 📏", "Período simples: uma oração. Composto: duas ou mais.", [ex("Cheguei cedo.", "simples"), ex("Cheguei e abri a janela.", "composto")]),
  card("Tipos de sujeito 👤", "Simples: um núcleo (O gato dorme). Composto: dois ou mais (Pedro e Lia estudam). Oculto: não aparece, mas o verbo mostra (Cantamos). Inexistente: fenômeno da natureza (Choveu).", [ex("O gato dorme."), ex("Pedro e Lia estudam."), ex("Cantamos bem."), ex("Choveu muito.")]),
  card("Resumo ⭐", "1 verbo = 1 oração · sujeito simples, composto, oculto ou inexistente."),
], "Escolha um parágrafo e conte quantas orações tem cada período.");

const G6_TEXTOS: readonly Texto[] = [
  { titulo: "O primeiro dia", texto: "No primeiro dia na escola nova, Hugo chegou cedo, apesar do nervosismo. Os corredores estavam cheios de alunos que riam e conversavam, mas ninguém falou com ele. Sentou-se na última carteira e abriu o caderno sem escrever nada. Quando a professora perguntou o nome dele, a voz saiu baixinha. Ao lado, uma menina de tranças sorriu e sussurrou: — Eu também sou nova. Hugo sentiu o peito aliviar.", perguntas: [
    ["Por que Hugo chegou cedo?", "apesar de estar nervoso, quis ser pontual", ["porque a escola era perto", "porque não tinha amigos", "porque perdeu o ônibus"], "O texto diz: chegou cedo, apesar do nervosismo."],
    ["Como Hugo se sentia no começo?", "nervoso e sozinho", ["feliz e confiante", "com raiva", "entediado"], "Ninguém falou com ele e a voz saiu baixinha: nervoso e sozinho. (inferência)"],
    ["Por que a voz de Hugo saiu baixinha?", "porque estava tímido", ["porque estava resfriado", "porque a sala era grande", "porque estava com raiva"], "Pelo contexto, é timidez. (inferência)"],
    ["O que a menina disse a Hugo?", "que também era nova", ["que ele era engraçado", "que a aula era difícil", "que conhecia a professora"], "O texto diz: Eu também sou nova."],
    ["O que quer dizer 'Hugo sentiu o peito aliviar'?", "ele ficou mais tranquilo", ["ele ficou doente", "ele ficou com raiva", "ele ficou com sono"], "Expressão que mostra alívio, tranquilidade. (inferência)"],
  ] },
  { titulo: "Reciclar vale a pena", texto: "Todo ano, cada pessoa produz mais de 300 quilos de lixo. Muito desse lixo poderia ser reciclado: o papel vira papel novo, o vidro derrete e vira outro vidro, e as latas de alumínio voltam a ser latas em apenas 60 dias. Reciclar economiza água e energia e reduz a poluição. Por isso, separar o lixo em casa é um gesto pequeno que faz uma grande diferença. Portanto, que tal começar hoje?", perguntas: [
    ["Qual é o assunto principal do texto?", "a importância de reciclar", ["a história do vidro", "como fazer papel", "o preço das latas"], "O texto defende a reciclagem."],
    ["Em quanto tempo uma lata de alumínio pode voltar a ser lata?", "60 dias", ["6 dias", "6 meses", "1 ano"], "O texto diz: em apenas 60 dias."],
    ["O que a reciclagem economiza?", "água e energia", ["só dinheiro", "só tempo", "tinta e papel"], "O texto diz: economiza água e energia."],
    ["Que palavra indica conclusão no texto?", "Portanto", ["Muito", "Cada", "Todo"], "Portanto introduz a conclusão."],
    ["Qual é a intenção do autor no último trecho?", "convencer o leitor a agir", ["contar uma piada", "descrever uma paisagem", "ensinar uma receita"], "Que tal começar hoje? convida o leitor a agir. (inferência)"],
  ] },
];
const G6_LER_LESSON = lesson("Você vai ler textos com atenção ao sentido, à intenção do autor e às palavras que ligam as ideias.", [
  card("Assunto e ideia principal 🎯", "O assunto é sobre o que o texto fala. A ideia principal é o que o autor quer dizer sobre esse assunto.", [ex("Assunto: lixo. Ideia: reciclar é importante.")]),
  card("A intenção do autor 🧭", "O autor quer informar, convencer, divertir ou emocionar? Observe o tom e frases como 'que tal começar hoje?'.", [ex("Que tal começar hoje?", "convencer")]),
  card("Conectivos mostram as relações 🔗", "Mas, porque, portanto, apesar de: eles dizem como as ideias se relacionam (oposição, causa, conclusão).", [ex("Por isso… Portanto…")]),
  card("Inferências 🕵️", "Use as pistas do texto e o que você sabe para entender o que não foi dito.", [ex("A voz saiu baixinha. → Hugo estava tímido.")]),
  card("Resumo ⭐", "Assunto · ideia principal · intenção do autor · conectivos · inferência."),
], "Leia um texto de jornal e diga: qual é o assunto, qual é a ideia principal e o que o autor quer.");

export const PORT_G6: Record<number, TopicDef[]> = {
  1: [
    topic("pt6_classe", "Classes de palavras (as dez)", rows(CLASSE6), CLASSE6_LESSON),
    topic("pt6_ant", "Prefixos e antônimos", rows(PREFIXOS), PREFIXOS_LESSON),
    topic("pt6_figuras", "Figuras de linguagem", rows(FIGURAS), FIGURAS_LESSON),
  ],
  2: [
    topic("pt6_crase", "Crase", rows(CRASE), CRASE_LESSON),
    topic("pt6_concv", "Concordância verbal", rows(CONCV), CONCV_LESSON),
    topic("pt6_coesao", "Conectivos e coesão", rows(COESAO), COESAO_LESSON),
  ],
  3: [
    topic("pt6_oracao", "Oração, período e sujeito", rows(ORACAO), ORACAO_LESSON),
    topic("pt6_ler", "Leitura, intenção do autor e inferência", leitura(G6_TEXTOS), G6_LER_LESSON),
  ],
};
