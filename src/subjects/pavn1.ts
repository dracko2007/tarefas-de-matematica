// pavn1.ts — Português Avançado: Módulo 1 (Termos da Oração) e Módulo 2 (Funções do SE e Vozes Verbais)
import type { TopicDef } from "../core";
import { card, lesson, tbl, topic } from "./ingles";
import { ex } from "./portKit";
import { type P, banco } from "./pavnKit";

/* ======================= MÓDULO 1 — Termos da Oração ======================= */

/* ---- Frase, oração e período ---- */
const ORACAO: readonly P[] = [
  ["<b>Silêncio!</b>", "Esse enunciado é…", "uma frase, mas não uma oração, pois não há verbo", ["uma oração e também um período simples", "um período composto", "uma oração subordinada"], "Frase é todo enunciado de sentido completo. Oração exige verbo. “Silêncio!” é frase nominal."],
  ["Quero que você estude para que passe no concurso.", "Quantas orações há no período?", "3", ["1", "2", "4"], "Há três verbos: quero, estude, passe. Cada verbo (ou locução verbal) forma uma oração."],
  ["Os alunos devem estudar mais.", "O período é…", "simples, pois a locução verbal “devem estudar” forma uma só oração", ["composto, pois há dois verbos", "composto por coordenação", "composto por subordinação"], "Locução verbal (auxiliar + principal) conta como um só verbo: uma oração, período simples."],
  ["Chegou, viu e venceu.", "O período é composto por…", "coordenação (três orações independentes)", ["subordinação", "um período simples", "uma oração principal e duas subordinadas"], "As orações não dependem sintaticamente umas das outras: coordenação."],
  ["Penso que ele virá.", "O período é composto por…", "subordinação", ["coordenação", "justaposição", "nenhum processo, pois é simples"], "“que ele virá” é objeto direto de “penso”: oração subordinada."],
  ["Estudei muito, mas não passei.", "Qual conectivo liga as orações e que valor ele tem?", "“mas”: conjunção coordenativa adversativa", ["“mas”: conjunção subordinativa concessiva", "“mas”: conjunção coordenativa aditiva", "“mas”: pronome relativo"], "“Mas” liga orações independentes e expressa oposição: adversativa."],
  ["Choveu.", "A frase é…", "uma oração sem sujeito, formando um período simples", ["uma frase nominal", "um período composto", "uma oração com sujeito oculto"], "Há verbo (choveu): é oração. Verbo de fenômeno da natureza não tem sujeito."],
  ["Depois que ele saiu, ficamos tranquilos e dormimos.", "Quantas orações há?", "3", ["2", "1", "4"], "Saiu, ficamos, dormimos: três verbos, três orações."],
  ["Ele <b>tem estudado</b> muito.", "A expressão destacada constitui…", "uma locução verbal, que forma uma só oração", ["dois verbos, logo duas orações", "um verbo e um adjetivo", "uma frase nominal"], "“tem estudado” é um único núcleo verbal (auxiliar + particípio)."],
  ["", "Qual período é simples?", "Os candidatos aguardam o resultado.", ["Os candidatos aguardam o resultado que sairá hoje.", "Aguardamos e esperamos.", "Disse que viria, mas não veio."], "Só o primeiro tem apenas um verbo (aguardam). Os demais têm dois ou mais."],
  ["Quando chove, as ruas alagam.", "O período é composto por…", "subordinação", ["coordenação sindética", "coordenação assindética", "justaposição, sem relação de dependência"], "“Quando chove” é adjunto adverbial oracional (temporal) da principal “as ruas alagam”."],
  ["", "Orações coordenadas são aquelas que…", "são sintaticamente independentes entre si", ["exercem função de termo de outra oração", "sempre começam por conjunção subordinativa", "não possuem verbo"], "Coordenação: independência sintática. Subordinação: dependência."],
  ["", "O que é período?", "frase formada por uma ou mais orações", ["frase sem verbo", "conjunto de dois ou mais parágrafos", "oração sem sujeito"], "Período é a frase organizada em orações: simples (uma) ou composto (duas ou mais)."],
];
const ORACAO_LESSON = lesson("Distinguir frase, oração e período e contar as orações de um período.", [
  card("Frase 💬", "Frase é todo enunciado de sentido completo capaz de comunicar. Pode ter verbo ou não: “Bom dia!” e “Vamos embora daqui.” são frases.", [ex("Bom dia!"), ex("Vamos embora daqui.")]),
  card("Oração 🔎", "Oração é a frase organizada em torno de um verbo. Para contar orações, conte os verbos — mas lembre que uma locução verbal (“devo estudar”, “tem feito”) vale por um verbo só.", [ex("Os alunos devem estudar.", "uma oração (locução verbal)")]),
  card("Período simples e composto 📏", "Período simples tem uma só oração. Composto tem duas ou mais, ligadas por coordenação (independentes) ou por subordinação (uma depende da outra).", [ex("Cheguei cedo.", "simples"), ex("Estudei, mas não passei.", "composto por coordenação"), ex("Penso que ele virá.", "composto por subordinação")], tbl(["Tipo", "Característica"], [["Coordenação", "orações independentes"], ["Subordinação", "uma oração exerce função na outra"]])),
  card("Sem verbo, sem oração ⚠️", "Frases nominais (“Silêncio!”, “Fogo!”) não são orações. E cuidado: verbos de fenômeno da natureza formam oração sem sujeito (“Choveu.”).", [ex("Silêncio!"), ex("Choveu.")]),
  card("Vamos fazer juntos 🤝", "“Quero que você estude para que passe.” Verbos: quero, estude, passe → 3 orações. A primeira é a principal; as outras duas são subordinadas.", [ex("quero · que estude · para que passe", "3 orações")]),
], "Ao ler qualquer texto, sublinhe os verbos e diga quantas orações cada período tem.");

/* ---- Sujeito ---- */
const SUJEITO: readonly P[] = [
  ["<b>Choveu</b> muito ontem.", "O sujeito da oração é…", "inexistente (oração sem sujeito)", ["simples", "oculto", "indeterminado"], "Verbos que indicam fenômenos da natureza não têm sujeito."],
  ["<b>Havia</b> muitos candidatos na sala.", "O verbo “haver” nessa frase indica…", "existência; por isso não tem sujeito", ["ação; o sujeito é “muitos candidatos”", "sujeito oculto", "sujeito indeterminado"], "Haver no sentido de existir é impessoal; “muitos candidatos” é objeto direto."],
  ["<b>Dizem</b> que o concurso será adiado.", "O sujeito de “dizem” é…", "indeterminado (3ª pessoa do plural sem referente)", ["simples", "oculto: eles", "inexistente"], "Verbo na 3ª pessoa do plural sem sujeito expresso e sem referente claro: indeterminação."],
  ["<b>Precisa-se</b> de professores.", "O sujeito de “precisa-se” é…", "indeterminado (VTI + “se”, verbo na 3ª do singular)", ["simples: professores", "oculto: nós", "inexistente"], "Verbo transitivo indireto + “se” = índice de indeterminação; o verbo fica no singular."],
  ["<b>Vendem-se</b> casas.", "O sujeito é…", "“casas”: sujeito simples, paciente", ["indeterminado", "oculto", "inexistente"], "VTD + “se” = partícula apassivadora; “casas” é sujeito (paciente) e o verbo concorda com ele."],
  ["<b>Estudamos</b> muito.", "O sujeito é…", "oculto (desinencial): nós", ["indeterminado", "inexistente", "simples: muito"], "A desinência verbal (-mos) revela o sujeito “nós”, que não está expresso."],
  ["Os alunos e os professores chegaram.", "O sujeito é…", "composto", ["simples", "oculto", "indeterminado"], "Dois núcleos: alunos e professores."],
  ["<b>Batiam</b> à porta.", "O sujeito é…", "indeterminado", ["oculto", "inexistente", "simples"], "Verbo na 3ª pessoa do plural sem referente: indeterminado."],
  ["<b>É</b> tarde.", "O verbo “ser” aqui…", "indica tempo e forma oração sem sujeito", ["liga o sujeito “tarde” ao predicativo", "tem sujeito oculto", "tem sujeito indeterminado"], "Ser/estar/fazer indicando tempo ou fenômeno: sem sujeito."],
  ["Chegou o resultado do concurso.", "O sujeito é…", "“o resultado do concurso” (simples, posposto ao verbo)", ["oculto", "indeterminado", "inexistente"], "O sujeito vem depois do verbo, mas é expresso e o verbo concorda com ele."],
  ["<b>Vive-se</b> bem aqui.", "O sujeito é…", "indeterminado", ["simples", "composto", "oculto: nós"], "Verbo intransitivo + “se”: índice de indeterminação do sujeito."],
  ["<b>Faz</b> dois anos que não o vejo.", "O verbo “faz” tem…", "sujeito inexistente (indica tempo decorrido)", ["sujeito simples: dois anos", "sujeito oculto: eu", "sujeito indeterminado"], "Fazer indicando tempo decorrido é impessoal."],
  ["A fome atormentava os retirantes.", "O sujeito é…", "“A fome”: simples", ["“os retirantes”: simples", "indeterminado", "oculto"], "A fome atormentava: é o termo com que o verbo concorda."],
  ["", "O sujeito é paciente quando…", "sofre a ação expressa pelo verbo", ["pratica a ação", "não existe", "é indeterminado"], "Sujeito agente pratica; paciente sofre (“As provas foram corrigidas”)."],
];
const SUJEITO_LESSON = lesson("Identificar os tipos de sujeito: simples, composto, oculto, indeterminado e oração sem sujeito.", [
  card("O que é sujeito? 👤", "Sujeito é o termo com o qual o verbo concorda e do qual se declara algo. Ele nem sempre pratica a ação (“As provas foram corrigidas”: sujeito paciente).", [ex("O candidato chegou cedo.")]),
  card("Simples, composto e oculto 🔢", "Simples: um núcleo (“A fome atormentava”). Composto: dois ou mais (“Pedro e Ana chegaram”). Oculto ou desinencial: não está escrito, mas a desinência verbal o revela (“Estudamos” = nós).", [ex("A fome atormentava os retirantes.", "simples"), ex("Pedro e Ana chegaram.", "composto"), ex("Estudamos muito.", "oculto: nós")]),
  card("Indeterminado ❓", "Existe, mas não se quer ou não se pode identificar. Duas formas: verbo na 3ª pessoa do plural sem referente (“Batem à porta”) e verbo intransitivo, transitivo indireto ou de ligação + “se” no singular (“Vive-se bem”; “Precisa-se de professores”).", [ex("Dizem que vai chover."), ex("Precisa-se de professores.")]),
  card("Oração sem sujeito 🚫", "Aparece com verbos de fenômeno da natureza (chover, amanhecer), com haver no sentido de existir (“Havia dúvidas”) e com haver, fazer, ser e estar indicando tempo (“Faz dois anos”, “É tarde”).", [ex("Choveu muito."), ex("Havia muitas dúvidas."), ex("Faz dois anos.")]),
  card("Vamos fazer juntos 🤝", "“Vendem-se casas.” O verbo vender é transitivo direto: o “se” é apassivador e “casas” é sujeito paciente (por isso o verbo está no plural). Já em “Precisa-se de casas”, o verbo é transitivo indireto: sujeito indeterminado.", [ex("Vendem-se casas.", "sujeito: casas"), ex("Precisa-se de casas.", "sujeito indeterminado")]),
], "Treine o raciocínio: ache o verbo, pergunte “quem?” e confira se ele concorda com algum termo.");

/* ---- Predicado e transitividade ---- */
const PREDICADO: readonly P[] = [
  ["A criança <b>parece</b> cansada.", "O predicado é…", "nominal: verbo de ligação + predicativo do sujeito", ["verbal", "verbo-nominal", "nominal, mas “cansada” é objeto direto"], "Parecer, nesse sentido, é verbo de ligação; “cansada” é predicativo."],
  ["Os alunos chegaram <b>cansados</b>.", "O predicado é…", "verbo-nominal", ["nominal", "verbal", "nominal com predicativo do objeto"], "“Chegaram” é significativo (VI) e “cansados” é predicativo do sujeito: verbo-nominal."],
  ["O candidato leu o edital.", "O predicado e o verbo são…", "verbal; leu é transitivo direto", ["verbal; leu é intransitivo", "nominal; leu é de ligação", "verbo-nominal; leu é transitivo indireto"], "Ler exige complemento sem preposição: VTD. Predicado verbal."],
  ["Ela <b>ficou</b> em casa.", "O verbo “ficou” é…", "intransitivo (sentido de permanecer); predicado verbal", ["de ligação; predicado nominal", "transitivo direto", "de ligação; predicado verbo-nominal"], "Com sentido de permanecer, ficar é significativo; “em casa” é adjunto adverbial."],
  ["Ela <b>ficou</b> calada.", "O verbo “ficou” é…", "de ligação (sentido de tornar-se); predicado nominal", ["intransitivo", "transitivo indireto", "transitivo direto"], "Ficar + característica: verbo de ligação; “calada” é predicativo do sujeito."],
  ["Gosto <b>de matemática</b>.", "O verbo “gostar” é…", "transitivo indireto", ["transitivo direto", "intransitivo", "de ligação"], "Gostar exige a preposição “de”: VTI."],
  ["Entreguei o relatório ao chefe.", "O verbo “entregar” é…", "transitivo direto e indireto", ["apenas transitivo direto", "apenas transitivo indireto", "intransitivo"], "Entregar algo (OD) a alguém (OI): VTDI."],
  ["Os pássaros voam.", "O verbo “voar” é…", "intransitivo", ["transitivo direto", "transitivo indireto", "de ligação"], "O sentido se completa por si só."],
  ["Ele <b>anda</b> preocupado.", "O verbo “andar” é…", "de ligação (equivale a “estar”)", ["intransitivo", "transitivo direto", "auxiliar"], "Andar com sentido de estar liga o sujeito ao predicativo “preocupado”."],
  ["Considero a prova <b>difícil</b>.", "“Difícil” funciona como…", "predicativo do objeto", ["predicativo do sujeito", "adjunto adnominal", "complemento nominal"], "Atribui qualidade ao objeto “a prova”; predicado verbo-nominal."],
  ["A vida <b>é</b> bela.", "O predicado é…", "nominal", ["verbal", "verbo-nominal", "verbal, com objeto direto"], "Ser liga o sujeito à característica “bela”."],
  ["Elegeram-no <b>presidente</b>.", "“Presidente” é…", "predicativo do objeto", ["predicativo do sujeito", "aposto", "vocativo"], "Eleger alguém (OD) presidente: o termo caracteriza o objeto “no”."],
  ["", "Em qual frase o verbo é de ligação?", "O tempo continuou instável.", ["O professor continuou a aula.", "Ele andou duas horas.", "Ela viveu em Lisboa."], "Só no primeiro “continuou” liga o sujeito a “instável”. Nos outros é significativo."],
  ["Chegamos tarde.", "O verbo “chegar” é…", "intransitivo; “tarde” é adjunto adverbial", ["de ligação; “tarde” é predicativo", "transitivo direto", "transitivo indireto"], "“Tarde” indica o tempo da chegada: adjunto adverbial."],
];
const PREDICADO_LESSON = lesson("Classificar o predicado (verbal, nominal, verbo-nominal) e a transitividade dos verbos.", [
  card("Núcleo do predicado 🎯", "O núcleo do predicado verbal é um verbo significativo (leu, chegou). O do nominal é o predicativo, ligado ao sujeito por verbo de ligação. O verbo-nominal tem dois núcleos: verbo significativo + predicativo.", [ex("O aluno leu o edital.", "verbal"), ex("A criança parece cansada.", "nominal"), ex("Os alunos chegaram cansados.", "verbo-nominal")], tbl(["Predicado", "Núcleo"], [["Verbal", "verbo significativo"], ["Nominal", "predicativo do sujeito"], ["Verbo-nominal", "verbo + predicativo"]])),
  card("Verbos de ligação 🔗", "Ligam o sujeito a uma característica: ser, estar, parecer, permanecer, ficar, continuar, andar, viver (no sentido de estar). Teste: se der para trocar por “ser/estar” sem mudar o sentido, é de ligação.", [ex("Ela ficou calada.", "= estava calada"), ex("Ele anda preocupado.", "= está preocupado")]),
  card("Cuidado: o mesmo verbo muda ⚠️", "“Ficar”, “andar”, “continuar” podem ser significativos: “Ela ficou em casa” (permaneceu), “Ele andou duas horas” (caminhou), “O professor continuou a aula” (prosseguiu com algo).", [ex("Ela ficou em casa.", "significativo"), ex("Ela ficou feliz.", "de ligação")]),
  card("Transitividade 🧩", "VI não pede complemento. VTD pede complemento sem preposição (OD). VTI pede com preposição (OI). VTDI pede os dois. Verbos de ligação não são transitivos: pedem predicativo.", [ex("Os pássaros voam.", "VI"), ex("Li o edital.", "VTD"), ex("Gosto de música.", "VTI"), ex("Entreguei o livro ao aluno.", "VTDI")]),
  card("Vamos fazer juntos 🤝", "“Considero a prova difícil.” Considero (VTD) tem objeto direto “a prova”; “difícil” caracteriza o objeto: predicativo do objeto. Dois núcleos (considero + difícil): predicado verbo-nominal.", [ex("Considero a prova difícil.")]),
], "Antes de classificar o predicado, descubra se o verbo é de ligação ou significativo.");

/* ---- Objetos direto e indireto ---- */
const COMPLEMENTOS: readonly P[] = [
  ["Li <b>o regulamento</b> ontem.", "“O regulamento” exerce a função de…", "objeto direto", ["objeto indireto", "sujeito", "complemento nominal"], "Complementa o verbo ler sem preposição obrigatória: OD."],
  ["Obedeço <b>às regras</b>.", "“Às regras” exerce a função de…", "objeto indireto", ["objeto direto", "adjunto adverbial", "complemento nominal"], "Obedecer pede a preposição “a”: OI."],
  ["Entreguei o documento <b>ao fiscal</b>.", "“Ao fiscal” é…", "objeto indireto", ["objeto direto", "agente da passiva", "adjunto adnominal"], "Entregar algo a alguém: o destinatário é objeto indireto."],
  ["Vi-<b>os</b> na rua.", "O pronome “os” é…", "objeto direto", ["objeto indireto", "sujeito", "adjunto adverbial"], "Os pronomes o, a, os, as funcionam como objeto direto."],
  ["Disse-<b>lhe</b> a verdade.", "O pronome “lhe” é…", "objeto indireto", ["objeto direto", "sujeito", "predicativo"], "Lhe, lhes funcionam como objeto indireto (a ele, a ela)."],
  ["Amo <b>a Deus</b> sobre todas as coisas.", "“A Deus” é…", "objeto direto preposicionado", ["objeto indireto", "complemento nominal", "agente da passiva"], "Amar é VTD; a preposição “a” aqui é facultativa por razões de ênfase/clareza: OD preposicionado."],
  ["Fiz a prova ontem.", "Substituindo “a prova” por pronome oblíquo, a forma correta é…", "Fi-la ontem.", ["Fi-lhe ontem.", "Fiz-a ontem.", "Fiz-la ontem."], "Verbo terminado em -z perde o -z antes de o, a, os, as e recebe -l: fiz + a = fi-la."],
  ["<b>Precisamos</b> de apoio.", "“De apoio” é…", "objeto indireto", ["objeto direto", "complemento nominal", "adjunto adnominal"], "Precisar pede “de”: VTI, com objeto indireto."],
  ["Ele pediu <b>ajuda</b> ao vizinho.", "“Ajuda” é…", "objeto direto", ["objeto indireto", "predicativo", "adjunto adverbial"], "O que se pede (OD) e a quem se pede (OI)."],
  ["Informaram-<b>me</b> <b>que a prova foi adiada</b>.", "Os termos destacados são, respectivamente…", "objeto indireto e objeto direto", ["objeto direto e objeto indireto", "sujeito e objeto direto", "objeto indireto e sujeito"], "Informaram a mim (OI) algo (OD, aqui uma oração)."],
  ["<b>Ao candidato</b>, deram-<b>lhe</b> a resposta.", "O pronome “lhe” é…", "objeto indireto pleonástico", ["objeto direto", "objeto indireto sem repetição", "sujeito"], "“Lhe” repete “ao candidato”: objeto indireto pleonástico."],
  ["", "O objeto direto liga-se ao verbo…", "sem preposição obrigatória", ["sempre com a preposição “de”", "por meio de verbo de ligação", "apenas por meio de conjunção"], "É a diferença básica em relação ao objeto indireto."],
  ["Pagou o salário <b>aos funcionários</b>.", "“Aos funcionários” é…", "objeto indireto", ["objeto direto", "agente da passiva", "complemento nominal"], "Pagar algo (OD) a alguém (OI)."],
];
const COMPLEMENTOS_LESSON = lesson("Reconhecer objeto direto e objeto indireto, os pronomes oblíquos e os casos especiais.", [
  card("Objeto direto (OD) ➡️", "Completa o sentido do verbo transitivo direto sem preposição obrigatória. Pode ser substituído por o, a, os, as. Pergunta: o verbo + “o quê?” ou “quem?”.", [ex("Li o regulamento.", "o regulamento = OD"), ex("Vi Maria.", "Vi-a.")]),
  card("Objeto indireto (OI) 🅰️", "Completa o verbo transitivo indireto com preposição obrigatória (a, de, em, com, por…). Pode ser substituído por lhe, lhes (quando for pessoa) ou pronome com preposição.", [ex("Obedeço às regras.", "às regras = OI"), ex("Disse-lhe a verdade.", "lhe = OI")]),
  card("Casos especiais 🧠", "OD preposicionado: “Amo a Deus”. Objeto pleonástico: repete o termo por ênfase (“Ao candidato, deram-lhe a resposta”). Verbos terminados em -r, -s, -z recebem -lo/-la: “fiz + a = fi-la”.", [ex("Amo a Deus.", "OD preposicionado"), ex("Fi-la.", "fiz + a")]),
  card("Vamos fazer juntos 🤝", "“Entreguei o documento ao fiscal.” O que entreguei? O documento (OD). A quem? Ao fiscal (OI). Verbo transitivo direto e indireto.", [ex("Entreguei o documento ao fiscal.")]),
], "Faça o teste da substituição: troque o termo por “o/a” (OD) ou “lhe” (OI) e veja o que soa correto.");

/* ---- Predicativos, complemento nominal e agente da passiva ---- */
const NOMINAIS: readonly P[] = [
  ["O réu permaneceu <b>calado</b>.", "“Calado” é…", "predicativo do sujeito", ["predicativo do objeto", "adjunto adnominal", "complemento nominal"], "Liga-se ao sujeito “o réu” por verbo de ligação."],
  ["Consideraram-no <b>culpado</b>.", "“Culpado” é…", "predicativo do objeto", ["predicativo do sujeito", "adjunto adnominal", "aposto"], "Caracteriza o objeto direto “no” (= o réu)."],
  ["Tenho necessidade <b>de ajuda</b>.", "“De ajuda” é…", "complemento nominal", ["objeto indireto", "adjunto adnominal", "agente da passiva"], "Completa o substantivo abstrato “necessidade”."],
  ["A casa foi construída <b>pelos operários</b>.", "“Pelos operários” é…", "agente da passiva", ["objeto indireto", "adjunto adverbial de causa", "complemento nominal"], "Na voz passiva analítica, indica quem pratica a ação."],
  ["Ele é favorável <b>à proposta</b>.", "“À proposta” é…", "complemento nominal", ["objeto indireto", "adjunto adnominal", "agente da passiva"], "Completa o adjetivo “favorável”."],
  ["A leitura <b>do livro</b> foi proveitosa.", "“Do livro” é…", "complemento nominal (alvo da leitura)", ["adjunto adnominal (agente)", "objeto direto", "agente da passiva"], "“Do livro” é paciente (o que se lê): complemento nominal."],
  ["A leitura <b>do aluno</b> foi proveitosa.", "“Do aluno” é…", "adjunto adnominal (agente da leitura)", ["complemento nominal", "agente da passiva", "objeto indireto"], "O aluno pratica a leitura: adjunto adnominal."],
  ["Os candidatos chegaram <b>exaustos</b>.", "“Exaustos” é…", "predicativo do sujeito", ["predicativo do objeto", "adjunto adverbial de modo", "complemento nominal"], "Chegaram (VI) + exaustos: predicado verbo-nominal."],
  ["O prefeito foi elogiado <b>pela população</b>.", "“Pela população” é…", "agente da passiva", ["complemento nominal", "objeto indireto", "adjunto adnominal"], "Quem pratica a ação de elogiar."],
  ["Tenho medo <b>de barata</b>.", "“De barata” é…", "complemento nominal", ["objeto indireto", "agente da passiva", "adjunto adnominal"], "Alvo do sentimento “medo”: complemento nominal."],
  ["A cidade é admirada <b>de todos</b>.", "“De todos” é…", "agente da passiva", ["complemento nominal", "objeto indireto", "adjunto adnominal"], "O agente da passiva pode vir com “por” ou “de”."],
  ["", "O predicativo do objeto aparece…", "em predicado verbo-nominal, caracterizando o objeto", ["em predicado nominal, caracterizando o sujeito", "ligado a verbo de ligação", "apenas em orações sem sujeito"], "Ex.: “Elegeram-no presidente”."],
  ["", "Complemento nominal completa o sentido de…", "substantivo, adjetivo ou advérbio, sempre com preposição", ["somente verbos transitivos", "somente substantivos concretos", "apenas orações"], "Diferente do objeto, que completa verbos."],
];
const NOMINAIS_LESSON = lesson("Distinguir predicativo do sujeito e do objeto, complemento nominal e agente da passiva.", [
  card("Predicativo 🏷️", "Atribui característica ao sujeito (predicativo do sujeito: “O réu permaneceu calado”) ou ao objeto (predicativo do objeto: “Consideraram-no culpado”).", [ex("O réu permaneceu calado.", "pred. do sujeito"), ex("Consideraram-no culpado.", "pred. do objeto")]),
  card("Complemento nominal 🧱", "Completa o sentido de um substantivo abstrato, adjetivo ou advérbio, sempre com preposição: “necessidade de ajuda”, “favorável à proposta”, “medo de barata”.", [ex("necessidade de ajuda"), ex("favorável à proposta")]),
  card("CN × adjunto adnominal ⚖️", "Se o termo é paciente (alvo) da ideia do substantivo, é complemento nominal: “a leitura do livro”. Se é agente (quem faz), é adjunto adnominal: “a leitura do aluno”.", [ex("a leitura do livro", "complemento nominal"), ex("a leitura do aluno", "adjunto adnominal")], tbl(["Termo", "Papel", "Função"], [["do livro", "paciente", "complemento nominal"], ["do aluno", "agente", "adjunto adnominal"]])),
  card("Agente da passiva 🎭", "Indica quem pratica a ação numa oração na voz passiva analítica; vem com por (ou de): “A casa foi construída pelos operários”.", [ex("A casa foi construída pelos operários.")]),
  card("Vamos fazer juntos 🤝", "“Tenho medo de barata.” Medo é substantivo: “de barata” o completa → complemento nominal. Em “Gosto de barata” (verbo), seria objeto indireto.", [ex("Tenho medo de barata.", "CN"), ex("Gosto de música.", "OI")]),
], "Pergunte: o termo completa um verbo (objeto) ou um nome (complemento nominal)?");

/* ---- Adjuntos, aposto e vocativo ---- */
const ACESSORIOS: readonly P[] = [
  ["Os alunos <b>aplicados</b> venceram.", "“Aplicados” é…", "adjunto adnominal", ["adjunto adverbial", "predicativo do sujeito", "aposto"], "Modifica o substantivo “alunos” sem verbo de ligação."],
  ["Chegamos <b>ontem</b>.", "“Ontem” é…", "adjunto adverbial de tempo", ["adjunto adnominal", "objeto direto", "predicativo"], "Indica a circunstância de tempo do verbo."],
  ["Ela falou <b>com calma</b>.", "“Com calma” é…", "adjunto adverbial de modo", ["objeto indireto", "complemento nominal", "adjunto adnominal"], "Indica o modo como se fala."],
  ["Brasília, <b>a capital do país</b>, é planejada.", "O termo destacado é…", "aposto explicativo", ["vocativo", "adjunto adnominal", "predicativo do sujeito"], "Explica e identifica “Brasília”, entre vírgulas."],
  ["<b>Meninos</b>, venham aqui.", "“Meninos” é…", "vocativo", ["sujeito", "aposto", "objeto direto"], "Chama o interlocutor e não se liga sintaticamente ao verbo."],
  ["Livros, cadernos, canetas: <b>tudo</b> estava na mesa.", "“Tudo” é…", "aposto resumidor", ["vocativo", "predicativo do sujeito", "adjunto adverbial"], "Resume os termos enumerados (que formam o sujeito) numa só palavra: aposto resumidor."],
  ["Faltou apenas uma coisa: <b>coragem</b>.", "“Coragem” é…", "aposto", ["vocativo", "objeto direto", "predicativo do sujeito"], "Explica “uma coisa”."],
  ["Casa <b>de pedra</b>", "“De pedra” é…", "adjunto adnominal (locução adjetiva)", ["adjunto adverbial", "complemento nominal", "aposto"], "Equivale ao adjetivo “pétrea”."],
  ["Estudou <b>por medo</b>.", "“Por medo” é…", "adjunto adverbial de causa", ["adjunto adnominal", "objeto indireto", "complemento nominal"], "Indica o motivo de “estudou”."],
  ["Ele trabalha <b>na prefeitura</b>.", "“Na prefeitura” é…", "adjunto adverbial de lugar", ["objeto indireto", "complemento nominal", "adjunto adnominal"], "Indica o local onde se trabalha."],
  ["", "Vocativo é o termo que…", "chama ou interpela o interlocutor e não se liga ao verbo", ["completa o sentido do verbo", "caracteriza o sujeito por verbo de ligação", "indica o agente da passiva"], "É isolado por vírgula, sem função sintática na oração."],
  ["", "São termos acessórios da oração…", "adjunto adnominal, adjunto adverbial e aposto", ["objeto direto, objeto indireto e agente da passiva", "sujeito e predicado", "predicativo e complemento nominal"], "Acessórios: não são indispensáveis ao sentido. O vocativo fica à parte."],
  ["O livro <b>do professor</b> sumiu.", "“Do professor” é…", "adjunto adnominal", ["complemento nominal", "agente da passiva", "objeto indireto"], "Indica o possuidor de “o livro”."],
];
const ACESSORIOS_LESSON = lesson("Reconhecer adjunto adnominal, adjunto adverbial, aposto e vocativo.", [
  card("Termos acessórios 🎀", "Dão informação adicional e, em geral, podem ser retirados sem destruir a estrutura básica: adjunto adnominal, adjunto adverbial e aposto. O vocativo não pertence a nenhum dos grupos: é um termo independente.", [ex("Os alunos aplicados venceram.")]),
  card("Adjunto adnominal 🏷️", "Modifica substantivos: artigos, adjetivos, numerais, pronomes adjetivos e locuções adjetivas (“casa de pedra”, “livro do professor”).", [ex("casa de pedra"), ex("os alunos aplicados")]),
  card("Adjunto adverbial 📍", "Indica circunstância do verbo, do adjetivo ou de outro advérbio: tempo (ontem), lugar (na prefeitura), modo (com calma), causa (por medo), intensidade (muito), finalidade, meio, companhia…", [ex("Chegamos ontem.", "tempo"), ex("Ela falou com calma.", "modo"), ex("Ele trabalha na prefeitura.", "lugar")]),
  card("Aposto e vocativo 🗣️", "Aposto explica ou resume outro termo (“Brasília, a capital do país”; “Faltou uma coisa: coragem”). Vocativo chama o interlocutor (“Meninos, venham aqui.”).", [ex("Brasília, a capital do país, é planejada.", "aposto"), ex("Meninos, venham aqui.", "vocativo")]),
  card("Vamos fazer juntos 🤝", "“Estudou por medo.” O que “por medo” indica? O motivo: causa → adjunto adverbial de causa.", [ex("Estudou por medo.")]),
], "Pergunte: o termo modifica um nome (adnominal) ou uma ação/qualidade (adverbial)?");

/* ---- Análise sintática completa ---- */
const ANALISE: readonly P[] = [
  ["O vento <b>frio</b> da madrugada assustou os viajantes.", "A função de “frio” é…", "adjunto adnominal", ["predicativo do sujeito", "adjunto adverbial", "aposto"], "Modifica “vento” sem verbo de ligação."],
  ["O vento frio <b>da madrugada</b> assustou os viajantes.", "A função de “da madrugada” é…", "adjunto adnominal", ["adjunto adverbial de tempo", "complemento nominal", "agente da passiva"], "Locução adjetiva que modifica o substantivo “vento”."],
  ["O vento frio da madrugada assustou <b>os viajantes</b>.", "A função de “os viajantes” é…", "objeto direto", ["objeto indireto", "sujeito", "predicativo"], "Assustar, nesse sentido, é VTD: assustou alguém."],
  ["<b>Os candidatos</b> aguardavam ansiosos o resultado.", "A função de “os candidatos” é…", "sujeito", ["objeto direto", "vocativo", "aposto"], "Concorda com “aguardavam”."],
  ["Os candidatos aguardavam <b>ansiosos</b> o resultado.", "A função de “ansiosos” é…", "predicativo do sujeito", ["predicativo do objeto", "adjunto adverbial de modo", "adjunto adnominal"], "Caracteriza o sujeito durante a ação: verbo-nominal."],
  ["A decisão <b>do juiz</b> foi anulada.", "Se a decisão é do juiz (ele decide), “do juiz” é…", "adjunto adnominal", ["complemento nominal", "agente da passiva", "objeto indireto"], "Agente da ideia de decisão: adjunto adnominal."],
  ["Todos confiam <b>nele</b>.", "A função de “nele” é…", "objeto indireto", ["objeto direto", "complemento nominal", "adjunto adverbial"], "Confiar em alguém: VTI."],
  ["O diretor, <b>homem rígido</b>, recusou o pedido.", "“Homem rígido” é…", "aposto", ["predicativo do sujeito", "vocativo", "adjunto adnominal"], "Explica “o diretor”, entre vírgulas."],
  ["Senhores deputados, <b>a sessão está aberta</b>.", "Em “Senhores deputados”, a função é…", "vocativo", ["sujeito", "aposto", "objeto direto"], "Interpela os ouvintes."],
  ["O projeto foi aprovado <b>por unanimidade</b>.", "“Por unanimidade” é…", "adjunto adverbial de modo", ["agente da passiva", "complemento nominal", "objeto indireto"], "Indica o modo de aprovação, não quem aprovou."],
  ["Há <b>muitas dúvidas</b> sobre o edital.", "“Muitas dúvidas” é…", "objeto direto (haver = existir é impessoal)", ["sujeito", "predicativo", "adjunto adverbial"], "O verbo haver impessoal é transitivo direto."],
  ["A empresa tem <b>orgulho</b> de seus funcionários.", "“De seus funcionários” é…", "complemento nominal", ["objeto indireto", "adjunto adnominal", "agente da passiva"], "Completa o substantivo “orgulho”."],
];
const ANALISE_LESSON = lesson("Fazer a análise sintática completa de períodos simples, combinando todos os termos da oração.", [
  card("Roteiro de análise 🧭", "1) Ache o verbo. 2) Pergunte “quem?” e identifique o sujeito. 3) Classifique o predicado. 4) Procure complementos (objetos, predicativos). 5) Termos acessórios, aposto e vocativo.", [ex("1) verbo · 2) sujeito · 3) predicado · 4) complementos · 5) acessórios")]),
  card("Cuidado com as preposições 🔤", "Uma mesma preposição pode ligar termos diferentes: ao verbo (objeto indireto), a um nome (complemento nominal ou adjunto adnominal) ou ao ato inteiro (adjunto adverbial). O que importa é aquilo que o termo completa.", [ex("confiam nele", "OI"), ex("orgulho de seus funcionários", "CN"), ex("decisão do juiz", "adjunto adnominal")]),
  card("Verbos impessoais e voz passiva 🧩", "Haver (existir) e fazer (tempo) não têm sujeito; o termo que os acompanha é objeto direto. Na voz passiva analítica, o sujeito é paciente e o agente da passiva é opcional.", [ex("Há muitas dúvidas.", "OD"), ex("O projeto foi aprovado pelo plenário.", "agente da passiva")]),
  card("Vamos fazer juntos 🤝", "“Os candidatos aguardavam ansiosos o resultado.” Sujeito: os candidatos. Verbo significativo: aguardavam (VTD). OD: o resultado. Predicativo do sujeito: ansiosos. Predicado verbo-nominal.", [ex("Os candidatos aguardavam ansiosos o resultado.")]),
], "Faça a análise de dois períodos por dia em textos de jornal: com o tempo, você enxerga a estrutura de imediato.");

export const PAVN_M1: Record<number, TopicDef[]> = {
  1: [
    topic("pa1_oracao", "Frase, oração e período", banco(ORACAO), ORACAO_LESSON),
    topic("pa1_sujeito", "Sujeito e seus tipos", banco(SUJEITO), SUJEITO_LESSON),
    topic("pa1_predicado", "Predicado, verbos de ligação e transitividade", banco(PREDICADO), PREDICADO_LESSON),
  ],
  2: [
    topic("pa1_complementos", "Objeto direto e objeto indireto", banco(COMPLEMENTOS), COMPLEMENTOS_LESSON),
    topic("pa1_nominais", "Predicativo, complemento nominal e agente da passiva", banco(NOMINAIS), NOMINAIS_LESSON),
  ],
  3: [
    topic("pa1_acessorios", "Adjuntos, aposto e vocativo", banco(ACESSORIOS), ACESSORIOS_LESSON),
    topic("pa1_analise", "Análise sintática completa", banco(ANALISE), ANALISE_LESSON),
  ],
};

/* ======================= MÓDULO 2 — SE e vozes verbais ======================= */

const SE: readonly P[] = [
  ["<b>Vendem-se</b> apartamentos.", "Nessa frase, o “se” é…", "pronome apassivador", ["índice de indeterminação do sujeito", "pronome reflexivo", "conjunção integrante"], "VTD + se + sujeito paciente (apartamentos), com verbo concordando: partícula apassivadora."],
  ["<b>Precisa-se</b> de motoristas.", "Nessa frase, o “se” é…", "índice de indeterminação do sujeito", ["pronome apassivador", "pronome reflexivo", "partícula expletiva"], "VTI + se: verbo no singular e sujeito indeterminado."],
  ["João <b>feriu-se</b> com a faca.", "Nessa frase, o “se” é…", "pronome reflexivo (objeto direto)", ["pronome apassivador", "índice de indeterminação", "pronome recíproco"], "João feriu a si mesmo."],
  ["Os irmãos <b>se ajudam</b> sempre.", "Nessa frase, o “se” indica…", "reciprocidade (um ajuda o outro)", ["voz passiva sintética", "indeterminação do sujeito", "partícula expletiva"], "Ação mútua: pronome recíproco."],
  ["Ela <b>arrependeu-se</b> do que disse.", "Nessa frase, o “se” é…", "parte integrante do verbo pronominal", ["pronome apassivador", "índice de indeterminação", "conjunção condicional"], "Arrepender-se é verbo essencialmente pronominal."],
  ["Não sei <b>se</b> ele virá.", "Nessa frase, o “se” é…", "conjunção integrante", ["conjunção condicional", "pronome apassivador", "pronome reflexivo"], "Introduz oração subordinada substantiva objetiva direta."],
  ["<b>Se</b> estudar, passará.", "Nessa frase, o “se” é…", "conjunção condicional", ["conjunção integrante", "índice de indeterminação", "partícula expletiva"], "Introduz oração subordinada adverbial condicional."],
  ["Ele <b>foi-se</b> embora.", "Nessa frase, o “se” é…", "partícula expletiva (de realce), dispensável", ["pronome apassivador", "índice de indeterminação", "pronome reflexivo"], "Apenas reforça a ação, e pode ser retirado."],
  ["<b>Trata-se</b> de um erro grave.", "Nessa frase, o “se” é…", "índice de indeterminação do sujeito", ["pronome apassivador", "parte integrante do verbo", "pronome recíproco"], "VTI (tratar de) + se: sujeito indeterminado."],
  ["<b>Alugam-se</b> salas comerciais.", "O sujeito da oração é…", "“salas comerciais” (voz passiva sintética)", ["indeterminado", "oculto", "inexistente"], "Alugar é VTD: o “se” é apassivador e o verbo concorda com o sujeito paciente."],
  ["Ela <b>queixou-se</b> do barulho.", "Nessa frase, o “se” é…", "parte integrante do verbo (queixar-se)", ["pronome apassivador", "pronome reflexivo", "índice de indeterminação"], "Verbo pronominal: o pronome não exerce função sintática."],
  ["Ela <b>se</b> maquia todos os dias.", "Nessa frase, o “se” é…", "pronome reflexivo", ["pronome apassivador", "índice de indeterminação", "parte do verbo"], "Ela maquia a si mesma."],
  ["Diga-me <b>se</b> você vai.", "Nessa frase, o “se” é…", "conjunção integrante", ["conjunção condicional", "pronome reflexivo", "partícula expletiva"], "Equivale a “diga-me isso”: oração objetiva direta."],
  ["", "Qual frase está correta quanto à concordância?", "Alugam-se casas.", ["Aluga-se casas.", "Alugam-se casa.", "Alugamos-se casas."], "Com “se” apassivador, o verbo concorda com o sujeito paciente (casas)."],
];
const SE_LESSON = lesson("Reconhecer as oito funções da palavra SE e distinguir pronome apassivador de índice de indeterminação.", [
  card("Pronome apassivador 🔄", "Com verbo transitivo direto (VTD): “Vendem-se casas”. O sujeito é paciente (casas) e o verbo concorda com ele. Equivale à voz passiva: “Casas são vendidas”.", [ex("Vendem-se casas."), ex("Analisaram-se os dados.")]),
  card("Índice de indeterminação 🕵️", "Com verbo intransitivo, transitivo indireto ou de ligação: o verbo fica na 3ª pessoa do singular e o sujeito é indeterminado: “Vive-se bem aqui”; “Precisa-se de professores”; “Trata-se de um erro”.", [ex("Vive-se bem aqui."), ex("Precisa-se de professores.")], tbl(["Verbo", "Função do SE", "Concordância"], [["VTD", "apassivador", "concorda com o sujeito"], ["VI, VTI, VL", "indeterminação", "singular"]])),
  card("Reflexivo e recíproco 🪞", "Reflexivo: a ação volta ao próprio sujeito (“Ele se feriu”). Recíproco: ação mútua entre dois ou mais sujeitos (“Os irmãos se ajudam”).", [ex("Ele se feriu."), ex("Eles se abraçaram.")]),
  card("Integrante do verbo e expletivo 🧩", "Verbos essencialmente pronominais (arrepender-se, queixar-se, suicidar-se, orgulhar-se) exigem o “se”, que é parte do verbo. A partícula expletiva é de realce e pode ser retirada (“Foi-se embora”).", [ex("Arrependeu-se."), ex("Queixou-se do barulho."), ex("Foi-se embora.")]),
  card("Conjunções 🔗", "Conjunção integrante: introduz oração substantiva (“Não sei se ele virá” = não sei isso). Conjunção condicional: introduz condição (“Se chover, não irei”).", [ex("Não sei se ele virá.", "integrante"), ex("Se chover, não irei.", "condicional")]),
  card("Vamos fazer juntos 🤝", "“Vive-se bem aqui.” Viver aqui é intransitivo → “se” é índice de indeterminação. “Vendem-se casas.” Vender é VTD → “se” é apassivador, e “casas” é o sujeito.", [ex("Vive-se bem aqui."), ex("Vendem-se casas.")]),
], "Descubra primeiro a transitividade do verbo: ela decide quase tudo na classificação do “se”.");

const VOZES: readonly P[] = [
  ["O professor corrigiu as provas.", "A voz verbal é…", "ativa", ["passiva analítica", "passiva sintética", "reflexiva"], "O sujeito (o professor) pratica a ação."],
  ["As provas foram corrigidas pelo professor.", "A voz verbal é…", "passiva analítica", ["ativa", "passiva sintética", "reflexiva"], "Verbo ser + particípio, com agente da passiva."],
  ["Corrigiram-se as provas.", "A voz verbal é…", "passiva sintética", ["ativa", "passiva analítica", "reflexiva"], "VTD + se apassivador, sem agente."],
  ["A menina penteou-se.", "A voz verbal é…", "reflexiva", ["passiva sintética", "passiva analítica", "ativa"], "A menina pratica e sofre a ação."],
  ["O fiscal anulou a questão.", "Passando para a voz passiva analítica:", "A questão foi anulada pelo fiscal.", ["A questão foi anulado pelo fiscal.", "O fiscal foi anulado pela questão.", "A questão anulou-se pelo fiscal."], "O objeto direto vira sujeito; o verbo ser fica no mesmo tempo do verbo ativo; o particípio concorda com o novo sujeito."],
  ["A lei será aprovada pelo Senado.", "Passando para a voz ativa:", "O Senado aprovará a lei.", ["O Senado será aprovado pela lei.", "A lei aprovará o Senado.", "O Senado aprovou a lei."], "O agente da passiva vira sujeito; ser + particípio volta ao verbo simples no mesmo tempo."],
  ["Os candidatos haviam feito a prova.", "Passando para a voz passiva analítica:", "A prova havia sido feita pelos candidatos.", ["A prova haviam sido feita pelos candidatos.", "A prova foi feita pelos candidatos.", "Os candidatos haviam sido feitos pela prova."], "Na locução “haviam feito”, o auxiliar fica no tempo e “ser” entra no particípio: havia sido feita."],
  ["Vende-se esta casa.", "A voz verbal é…", "passiva sintética", ["ativa", "reflexiva", "passiva analítica"], "VTD + se apassivador."],
  ["O crime foi desvendado pela polícia.", "O agente da passiva é…", "pela polícia", ["o crime", "desvendado", "foi"], "Quem pratica a ação na voz passiva."],
  ["Fizeram o relatório. (sujeito indeterminado)", "Passando para a voz passiva sintética:", "Fez-se o relatório.", ["Fizeram-se o relatório.", "Se fez-o relatório.", "Fizeram-se os relatórios."], "O objeto direto vira sujeito paciente e o verbo concorda com ele (singular)."],
  ["As cartas foram escritas por ele.", "O sujeito é…", "“As cartas”: sujeito paciente", ["“ele”: sujeito agente", "indeterminado", "oculto"], "O sujeito sofre a ação; “por ele” é o agente da passiva."],
  ["", "A transformação da voz ativa em passiva exige que o verbo seja…", "transitivo direto", ["intransitivo", "de ligação", "transitivo indireto"], "É o objeto direto que passa a sujeito da passiva."],
  ["Ela se feriu.", "A voz verbal é…", "reflexiva", ["passiva sintética", "passiva analítica", "ativa"], "Sujeito e objeto são a mesma pessoa."],
  ["O diretor assinou o contrato.", "Passando para a voz passiva analítica:", "O contrato foi assinado pelo diretor.", ["O contrato foram assinado pelo diretor.", "O contrato assinou o diretor.", "O diretor foi assinado pelo contrato."], "Contrato: masculino singular → foi assinado."],
];
const VOZES_LESSON = lesson("Reconhecer e transformar a voz ativa, a passiva (analítica e sintética) e a reflexiva.", [
  card("Voz ativa 🎬", "O sujeito pratica a ação: “O professor corrigiu as provas”.", [ex("O professor corrigiu as provas.")]),
  card("Voz passiva analítica 🧩", "O sujeito sofre a ação. Forma-se com verbo ser + particípio (que concorda com o sujeito); o agente da passiva é opcional: “As provas foram corrigidas pelo professor”.", [ex("As provas foram corrigidas pelo professor.")]),
  card("Voz passiva sintética 🔄", "Verbo transitivo direto + “se” apassivador, sem agente: “Corrigiram-se as provas.” O verbo concorda com o sujeito paciente.", [ex("Corrigiram-se as provas."), ex("Vende-se esta casa.")]),
  card("Voz reflexiva 🪞", "O sujeito pratica e sofre a ação: “A menina penteou-se”; “Ela se feriu”.", [ex("A menina penteou-se.")]),
  card("Como transformar ✏️", "Ativa → passiva: o objeto direto vira sujeito; o sujeito vira agente da passiva; o verbo vira ser (no mesmo tempo) + particípio. Locuções: “haviam feito” → “havia sido feita”.", [ex("O fiscal anulou a questão.", "ativa"), ex("A questão foi anulada pelo fiscal.", "passiva")]),
  card("Vamos fazer juntos 🤝", "“O diretor assinou o contrato.” OD “o contrato” vira sujeito; assinou (pretérito) → foi assinado: “O contrato foi assinado pelo diretor.”", [ex("O contrato foi assinado pelo diretor.")]),
], "Treine transformando as manchetes de jornal da voz ativa para a passiva, e de volta.");

const SE_VOZES: readonly P[] = [
  ["<b>Necessita-se</b> de voluntários.", "O “se” é…", "índice de indeterminação do sujeito", ["pronome apassivador", "pronome reflexivo", "conjunção integrante"], "Necessitar de algo é VTI: verbo no singular e sujeito indeterminado."],
  ["<b>Esperam-se</b> mudanças no edital.", "O “se” é…", "pronome apassivador", ["índice de indeterminação", "parte integrante do verbo", "pronome recíproco"], "VTD + objeto nominal (mudanças) = sujeito paciente."],
  ["<b>Fala-se</b> de política na sala.", "O “se” é…", "índice de indeterminação", ["pronome apassivador", "pronome reflexivo", "conjunção integrante"], "Falar de algo é VTI: verbo no singular, sujeito indeterminado."],
  ["<b>Falam-se</b> várias línguas no país.", "O “se” é…", "pronome apassivador", ["índice de indeterminação", "pronome reflexivo", "partícula expletiva"], "Falar línguas (VTD): sujeito paciente “várias línguas”."],
  ["<b>Trabalha-se</b> muito nesta empresa.", "O verbo “trabalhar” está no singular porque…", "é intransitivo: com “se” o sujeito é indeterminado e o verbo não concorda com nada", ["o sujeito paciente é “empresa”", "o “se” é pronome reflexivo", "o “se” é parte integrante do verbo"], "VI + se = índice de indeterminação; verbo sempre na 3ª pessoa do singular."],
  ["Os dois <b>se cumprimentaram</b>.", "O “se” é…", "pronome recíproco", ["pronome apassivador", "índice de indeterminação", "partícula expletiva"], "Cada um cumprimentou o outro."],
  ["<b>Analisaram-se</b> as propostas.", "A frase pode ser reescrita, na passiva analítica, como…", "As propostas foram analisadas.", ["Foram-se as propostas analisadas.", "As propostas analisaram-se.", "As propostas foram analisado."], "Apassivador → ser + particípio concordando com o sujeito."],
  ["Quando <b>se é</b> jovem, tudo parece possível.", "O “se” é…", "índice de indeterminação (verbo de ligação)", ["pronome apassivador", "pronome reflexivo", "partícula expletiva"], "Verbo de ligação + se: indeterminação; o predicativo fica no masculino singular."],
  ["", "Qual frase está correta?", "Precisa-se de funcionários.", ["Precisam-se de funcionários.", "Precisa-se funcionários.", "Precisam-se funcionários."], "VTI + se: verbo no singular, sem concordância com a expressão preposicionada."],
  ["", "Qual frase está correta?", "Vive-se melhor no campo.", ["Vivem-se melhor no campo.", "Vive-se-se melhor no campo.", "Viver-se melhor no campo."], "Verbo intransitivo + se: singular."],
  ["O professor <b>se orgulha</b> dos alunos.", "O “se” é…", "parte integrante do verbo (orgulhar-se)", ["índice de indeterminação", "pronome apassivador", "pronome recíproco"], "Orgulhar-se é verbo essencialmente pronominal."],
  ["Alugam-se casas.", "A frase equivale a…", "Casas são alugadas.", ["Alugam casas (sujeito indeterminado).", "As casas alugam-se a si mesmas.", "Alugam-se a casas."], "A voz passiva sintética equivale à passiva analítica."],
];
const SE_VOZES_LESSON = lesson("Resolver casos difíceis que combinam as funções do SE com as vozes verbais.", [
  card("O truque da transitividade 🔑", "Para decidir entre apassivador e indeterminação, descubra o tipo de verbo: VTD com objeto nominal → apassivador; VI, VTI e VL → indeterminação.", [ex("Vendem-se casas.", "VTD → apassivador"), ex("Trabalha-se muito aqui.", "VI → indeterminação"), ex("Precisa-se de professores.", "VTI → indeterminação")]),
  card("Teste da voz passiva 🔄", "Se a frase puder ser reescrita como “[sujeito paciente] + ser + particípio”, o “se” é apassivador. Se for impossível, é indeterminação ou outra função.", [ex("Esperam-se mudanças.", "= Mudanças são esperadas"), ex("Fala-se de política.", "impossível apassivar")]),
  card("Reflexivo × verbo pronominal 🪞", "Há reflexividade quando o sujeito age sobre si mesmo (“Ela se maquia”). Verbos pronominais (queixar-se, arrepender-se) exigem o pronome sem que haja ação sobre si.", [ex("Ela se maquia.", "reflexivo"), ex("Ela se queixou.", "parte do verbo")]),
  card("Vamos fazer juntos 🤝", "“Trabalha-se muito nesta empresa.” Trabalhar é intransitivo: não há objeto que vire sujeito paciente. Logo, “se” é índice de indeterminação e o verbo fica no singular.", [ex("Trabalha-se muito nesta empresa.")]),
], "Monte uma tabelinha pessoal com 5 verbos de cada tipo e o que o “se” vira com cada um.");

export const PAVN_M2: Record<number, TopicDef[]> = {
  1: [topic("pa2_se", "As funções do SE", banco(SE), SE_LESSON)],
  2: [topic("pa2_vozes", "Voz ativa, passiva e reflexiva", banco(VOZES), VOZES_LESSON)],
  3: [topic("pa2_se_vozes", "SE e vozes: casos difíceis", banco(SE_VOZES), SE_VOZES_LESSON)],
};
