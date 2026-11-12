// pavn2.ts — Português Avançado: Módulo 3 (Orações Subordinadas) e Módulo 4 (Concordância e Conjunções)
import type { TopicDef } from "../core";
import { card, lesson, tbl, topic } from "./ingles";
import { ex } from "./portKit";
import { type P, banco } from "./pavnKit";

/* ======================= MÓDULO 3 — Orações subordinadas ======================= */

/* ---- Coordenação e subordinação ---- */
const PERIODO: readonly P[] = [
  ["Chegou, viu, venceu.", "As orações são…", "coordenadas assindéticas (sem conjunção)", ["coordenadas sindéticas", "subordinadas substantivas", "subordinadas adverbiais"], "Orações independentes, sem conectivo entre elas: assindéticas."],
  ["Estudei, mas não passei.", "A segunda oração é…", "coordenada sindética adversativa", ["coordenada sindética aditiva", "subordinada adverbial concessiva", "coordenada assindética"], "“Mas” expressa oposição entre orações independentes."],
  ["Penso que ele virá.", "A oração “que ele virá” é…", "subordinada substantiva objetiva direta", ["coordenada aditiva", "subordinada adjetiva", "subordinada adverbial"], "Funciona como objeto direto de “penso”."],
  ["Choveu tanto que as ruas alagaram.", "A oração “que as ruas alagaram” é…", "subordinada adverbial consecutiva", ["subordinada substantiva objetiva direta", "coordenada explicativa", "subordinada adjetiva restritiva"], "Indica a consequência da intensidade expressa em “tanto”."],
  ["Embora estivesse cansado, continuou.", "A oração “Embora estivesse cansado” é…", "subordinada adverbial concessiva", ["subordinada adverbial causal", "coordenada adversativa", "subordinada substantiva subjetiva"], "Embora introduz ideia contrária ao esperado, sem impedir o fato principal."],
  ["O livro que li é bom.", "A oração “que li” é…", "subordinada adjetiva restritiva", ["subordinada adjetiva explicativa", "subordinada substantiva objetiva direta", "coordenada explicativa"], "Pronome relativo + antecedente (o livro); sem vírgula: restritiva."],
  ["Venha logo, pois o ônibus vai sair.", "A oração “pois o ônibus vai sair” é…", "coordenada sindética explicativa", ["subordinada adverbial causal", "coordenada conclusiva", "subordinada substantiva"], "“Pois”, antes do verbo e após imperativo, justifica a ordem: explicativa."],
  ["Penso, logo existo.", "A oração “logo existo” é…", "coordenada sindética conclusiva", ["coordenada sindética explicativa", "subordinada adverbial consecutiva", "coordenada adversativa"], "“Logo” = portanto: expressa conclusão."],
  ["Ou estuda ou trabalha.", "As orações são…", "coordenadas sindéticas alternativas", ["coordenadas aditivas", "coordenadas assindéticas", "subordinadas substantivas"], "“Ou…ou” indica alternância (exclusão)."],
  ["Não só estudou, mas também trabalhou.", "O valor da conjunção “mas também” é…", "aditivo (soma de informações)", ["adversativo", "conclusivo", "explicativo"], "“Não só… mas também” soma ideias: aditiva."],
  ["Quando ele chegou, saímos.", "A oração principal é…", "“saímos”", ["“Quando ele chegou”", "“ele chegou”", "não há oração principal"], "“Quando ele chegou” depende de “saímos”: é a subordinada."],
  ["", "A subordinação implica…", "dependência sintática: a subordinada exerce função em outra oração", ["independência entre as orações", "ausência de verbo", "uso obrigatório de vírgula"], "Na subordinação, uma oração é termo da outra."],
  ["", "Qual par é de orações coordenadas?", "“Estudei muito” e “não passei”", ["“Disse” e “que viria”", "“O aluno” e “que estudou”", "“Saí” e “quando ele chegou”"], "Nos demais pares a segunda oração depende da primeira."],
];
const PERIODO_LESSON = lesson("Reconhecer períodos compostos por coordenação e por subordinação e classificar as orações.", [
  card("Coordenação: orações independentes ➕", "As orações coordenadas não dependem sintaticamente uma da outra. Podem ser assindéticas (sem conectivo: “Chegou, viu, venceu.”) ou sindéticas (com conjunção coordenativa).", [ex("Chegou, viu, venceu.", "assindéticas"), ex("Estudei, mas não passei.", "sindética adversativa")]),
  card("Subordinação: uma oração depende da outra 🔗", "A subordinada exerce função sintática na principal. Divide-se em substantivas (função de substantivo), adjetivas (função de adjetivo) e adverbiais (função de advérbio).", [ex("Penso que ele virá.", "substantiva"), ex("O livro que li é bom.", "adjetiva"), ex("Quando chegou, saímos.", "adverbial")], tbl(["Subordinada", "Equivale a…"], [["Substantiva", "substantivo (sujeito, objeto…)"], ["Adjetiva", "adjetivo"], ["Adverbial", "advérbio"]])),
  card("Coordenadas sindéticas 🧩", "Cinco tipos: aditivas (e, nem, mas também), adversativas (mas, porém, todavia, contudo, entretanto, no entanto), alternativas (ou, ora…ora, quer…quer), conclusivas (logo, portanto, por isso, pois posposto ao verbo) e explicativas (que, porque, pois anteposto).", [ex("Não só estudou, mas também trabalhou.", "aditiva"), ex("Penso, logo existo.", "conclusiva"), ex("Venha logo, pois o ônibus vai sair.", "explicativa")]),
  card("Como achar a principal? 🎯", "A oração principal é aquela da qual as subordinadas dependem; pergunte qual oração sobra quando se tira a subordinada (“Quando ele chegou, saímos”: a principal é “saímos”).", [ex("Quando ele chegou, saímos.", "principal: saímos")]),
  card("Vamos fazer juntos 🤝", "“Choveu tanto que as ruas alagaram.” Duas orações. “Choveu tanto” é a principal; “que as ruas alagaram” indica a consequência: subordinada adverbial consecutiva.", [ex("Choveu tanto que as ruas alagaram.")]),
], "Para cada período que ler, ache os verbos e diga se as orações são independentes ou se uma completa a outra.");

/* ---- Pronomes relativos ---- */
const RELATIVOS: readonly P[] = [
  ["O filme ___ assisti foi ótimo.", "Qual opção completa a frase conforme a norma culta?", "a que", ["que", "o qual", "em que"], "Assistir (ver) exige a preposição “a”: o filme a que assisti."],
  ["A cidade ___ nasci é pequena.", "Qual opção completa a frase conforme a norma culta?", "em que", ["a que", "de que", "com que"], "Nascer em: a cidade em que nasci (ou onde)."],
  ["Esse é o autor ___ obras li.", "Qual relativo completa a frase?", "cujas", ["cujos", "cuja", "cujo"], "“Cujo” concorda com o termo possuído (obras = feminino plural)."],
  ["O aluno ___ pai conheço passou no concurso.", "Qual relativo completa a frase?", "cujo", ["cujos", "cuja", "do qual"], "“Cujo” concorda com “pai” (masculino singular) e não leva artigo depois."],
  ["Esta é a pessoa ___ me referi.", "Qual opção está correta?", "a quem", ["que", "quem", "o qual"], "Referir-se a alguém: “a quem” (ou “à qual”). Relativo com preposição obrigatória."],
  ["Sei <b>que</b> ele virá.", "Nessa frase, “que” é…", "conjunção integrante (não pode ser substituída por “o qual”)", ["pronome relativo, sujeito", "pronome relativo, objeto direto", "advérbio de intensidade"], "Introduz oração substantiva; não retoma antecedente."],
  ["O candidato <b>que</b> passou chegou cedo.", "Nessa frase, o “que” exerce a função de…", "sujeito de “passou”", ["objeto direto", "objeto indireto", "adjunto adverbial"], "“O candidato passou”: o relativo substitui o sujeito."],
  ["O livro <b>que</b> comprei era caro.", "Nessa frase, o “que” exerce a função de…", "objeto direto de “comprei”", ["sujeito", "objeto indireto", "predicativo"], "“Comprei o livro”: o relativo substitui o objeto direto."],
  ["", "Qual frase está de acordo com a norma culta?", "Esta é a casa onde moro.", ["Esta é a casa aonde moro.", "Esta é a casa que moro.", "Esta é a casa cuja moro."], "“Onde” indica lugar sem movimento; “aonde” é para movimento (ir a). Com “morar”, também se pode dizer “em que”."],
  ["O professor, ___ ajuda precisamos, chegou.", "Qual opção completa a frase?", "de cuja", ["cuja", "a cuja", "com cuja"], "Precisar de: “de cuja ajuda precisamos” (a preposição vem antes do relativo)."],
  ["A rua por ___ passamos estava interditada.", "Qual opção completa a frase?", "que", ["quem", "cujo", "o qual"], "“Por que” = “pela qual”: relativo com preposição por."],
  ["A pessoa de ___ falamos chegou.", "Qual opção completa a frase?", "quem", ["cujo", "a qual", "onde"], "“Quem” só se usa com preposição e se refere a pessoa: de quem."],
  ["", "O pronome relativo “cujo” indica…", "posse, relação entre possuidor e coisa possuída", ["lugar", "tempo", "modo"], "Equivale a “de que”, “do qual”."],
  ["", "O pronome relativo…", "retoma um termo anterior (o antecedente) e introduz uma oração adjetiva", ["introduz oração substantiva integrante", "liga orações coordenadas", "indica sempre lugar"], "É essa retomada que o distingue da conjunção integrante."],
];
const RELATIVOS_LESSON = lesson("Usar corretamente os pronomes relativos (que, quem, cujo, onde, o qual) com e sem preposição.", [
  card("O que é pronome relativo? 🔁", "Retoma um termo já mencionado (antecedente) e introduz uma oração adjetiva: “O livro que li é bom” (que = o livro). Os principais: que, o qual (a qual, os quais, as quais), quem, cujo (cuja, cujos, cujas), onde, quanto.", [ex("O livro que li é bom.")]),
  card("Que × o qual × quem 👥", "“Que” serve para pessoas e coisas. “O qual” é mais formal e concorda com o antecedente. “Quem” só se usa com preposição e para pessoa: “a pessoa de quem falo”.", [ex("O filme a que assisti."), ex("A pessoa de quem falamos."), ex("A casa na qual moro.")]),
  card("Preposição antes do relativo 🔤", "A preposição exigida pelo verbo ou nome fica antes do relativo: assistir a → a que; precisar de → de que; confiar em → em que; referir-se a → a quem.", [ex("O filme a que assisti."), ex("A cidade em que nasci."), ex("A pessoa a quem me referi.")]),
  card("Cujo: posse 👑", "Concorda com o termo possuído (depois dele), não com o possuidor, e nunca leva artigo: “O autor cujas obras li”. Com preposição: “de cuja ajuda precisamos”.", [ex("O autor cujas obras li."), ex("O aluno cujo pai conheço.")]),
  card("Onde × aonde 📍", "“Onde” indica lugar em que algo está ou acontece (a casa onde moro). “Aonde” = a + onde, indica movimento (a cidade aonde fomos).", [ex("A casa onde moro."), ex("A cidade aonde fomos.")]),
  card("Vamos fazer juntos 🤝", "“Esta é a pessoa ___ me referi.” Referir-se exige “a” e a pessoa pede “quem” ou “o qual”: “a quem me referi” (ou “à qual”).", [ex("Esta é a pessoa a quem me referi.")]),
], "Troque o relativo por “o qual”: se funcionar, é pronome relativo; se não, provavelmente é conjunção integrante.");

/* ---- Adjetivas ---- */
const ADJETIVAS: readonly P[] = [
  ["Os candidatos que estudaram foram aprovados.", "A oração adjetiva é…", "restritiva (só os que estudaram foram aprovados)", ["explicativa", "substantiva", "coordenada"], "Sem vírgulas, restringe o antecedente: apenas parte dos candidatos."],
  ["Os candidatos, que estudaram, foram aprovados.", "A oração adjetiva é…", "explicativa (todos estudaram e foram aprovados)", ["restritiva", "substantiva", "adverbial"], "Entre vírgulas, apenas acrescenta uma informação sobre todos."],
  ["", "Qual frase afirma que SÓ ALGUNS candidatos foram aprovados?", "Os candidatos que estudaram foram aprovados.", ["Os candidatos, que estudaram, foram aprovados.", "Todos os candidatos foram aprovados.", "Os candidatos foram aprovados por estudarem."], "A restritiva limita o grupo: apenas os que estudaram."],
  ["O Sol, que é uma estrela, ilumina a Terra.", "A oração adjetiva é…", "explicativa", ["restritiva", "substantiva objetiva direta", "coordenada explicativa"], "O Sol é único: a informação é acessória (vírgulas)."],
  ["O Sol que é uma estrela ilumina a Terra.", "Qual é o problema da frase?", "falta de vírgulas: a oração é explicativa e deve ser isolada", ["a oração é restritiva e está correta", "o pronome relativo está incorreto", "o verbo está no plural"], "O Sol é único; restringi-lo sugere que existe mais de um."],
  ["", "A oração adjetiva explicativa é…", "isolada por vírgulas e acrescenta uma informação acessória", ["sem vírgulas e restringe o antecedente", "sempre introduzida por conjunção", "iniciada por “que” integrante"], "Pode ser retirada sem alterar o sentido essencial."],
  ["Li o livro que você indicou.", "A oração adjetiva é…", "restritiva", ["explicativa", "substantiva", "adverbial"], "Identifica qual livro: restringe."],
  ["Minha mãe, que mora em Osaka, chegou ontem.", "A oração adjetiva é…", "explicativa", ["restritiva", "substantiva", "adverbial"], "Só há uma mãe: a informação é acessória."],
  ["O prêmio de que falei era alto.", "A oração “de que falei” é…", "adjetiva restritiva", ["adjetiva explicativa", "substantiva objetiva indireta", "adverbial"], "Relativo precedido de preposição; sem vírgula: restritiva."],
  ["O homem <b>que</b> chegou é meu tio.", "A função sintática do “que” é…", "sujeito", ["objeto direto", "objeto indireto", "adjunto adverbial"], "“O homem chegou”: o relativo substitui o sujeito."],
  ["As pessoas que são sinceras merecem confiança.", "A oração adjetiva é…", "restritiva", ["explicativa", "substantiva subjetiva", "adverbial causal"], "Só as pessoas sinceras merecem: restringe."],
  ["As pessoas, que são sinceras, merecem confiança.", "A pontuação altera o sentido porque…", "passa a afirmar que todas as pessoas são sinceras", ["indica que só algumas pessoas são sinceras", "transforma a oração em substantiva", "elimina o verbo da principal"], "A explicativa generaliza."],
  ["", "A oração adjetiva restritiva…", "não é separada por vírgula e delimita o antecedente", ["é sempre separada por vírgulas", "equivale a um advérbio", "equivale a um substantivo"], "É essencial ao sentido da frase."],
];
const ADJETIVAS_LESSON = lesson("Distinguir oração adjetiva restritiva e explicativa e entender como a vírgula muda o sentido.", [
  card("Adjetiva: função de adjetivo 🏷️", "A oração subordinada adjetiva modifica um substantivo (o antecedente) e é introduzida por pronome relativo: “Os alunos que estudaram…”.", [ex("O livro que li é bom.")]),
  card("Restritiva ✂️", "Delimita o antecedente, restringe o grupo; não tem vírgulas. “Os candidatos que estudaram foram aprovados” = só alguns foram aprovados.", [ex("Os candidatos que estudaram foram aprovados.", "só alguns")]),
  card("Explicativa 📌", "Acrescenta informação acessória sobre todo o antecedente; vem entre vírgulas. “Os candidatos, que estudaram, foram aprovados” = todos estudaram e foram aprovados.", [ex("Os candidatos, que estudaram, foram aprovados.", "todos")], tbl(["Tipo", "Vírgulas?", "Efeito"], [["Restritiva", "não", "restringe"], ["Explicativa", "sim", "explica / generaliza"]])),
  card("Antecedente único ☀️", "Quando o antecedente é único (o Sol, a Terra, minha mãe), a oração só pode ser explicativa: “O Sol, que é uma estrela, ilumina…”. Sem vírgulas, a frase fica incorreta.", [ex("O Sol, que é uma estrela, ilumina a Terra.")]),
  card("Vamos fazer juntos 🤝", "“As pessoas, que são sinceras, merecem confiança.” Com vírgulas, a frase diz que todas as pessoas são sinceras. Sem vírgulas, só as sinceras merecem confiança.", [ex("As pessoas, que são sinceras, merecem confiança."), ex("As pessoas que são sinceras merecem confiança.")]),
], "Leia a frase em voz alta fazendo a pausa nas vírgulas: se há pausa, é explicativa.");

/* ---- Substantivas ---- */
const SUBSTANTIVAS: readonly P[] = [
  ["É preciso <b>que todos colaborem</b>.", "A oração destacada é…", "subordinada substantiva subjetiva", ["objetiva direta", "predicativa", "completiva nominal"], "Substitui o sujeito: “Isso é preciso”."],
  ["Desejo <b>que você passe</b>.", "A oração destacada é…", "subordinada substantiva objetiva direta", ["subjetiva", "objetiva indireta", "predicativa"], "“Desejo isso”: objeto direto."],
  ["Lembrei-me <b>de que havia prova</b>.", "A oração destacada é…", "subordinada substantiva objetiva indireta", ["objetiva direta", "completiva nominal", "subjetiva"], "Lembrar-se de algo: objeto indireto."],
  ["Tenho certeza <b>de que ele virá</b>.", "A oração destacada é…", "subordinada substantiva completiva nominal", ["objetiva indireta", "objetiva direta", "predicativa"], "Completa o substantivo “certeza”."],
  ["O importante é <b>que todos participem</b>.", "A oração destacada é…", "subordinada substantiva predicativa", ["subjetiva", "objetiva direta", "apositiva"], "Funciona como predicativo do sujeito “o importante”."],
  ["Só quero isto: <b>que me ouçam</b>.", "A oração destacada é…", "subordinada substantiva apositiva", ["predicativa", "subjetiva", "completiva nominal"], "Explica “isto”: aposto."],
  ["Parece <b>que vai chover</b>.", "A oração destacada é…", "subordinada substantiva subjetiva", ["objetiva direta", "predicativa", "apositiva"], "“Isso parece”: sujeito oracional."],
  ["Convém <b>que estudes</b>.", "A oração destacada é…", "subordinada substantiva subjetiva", ["objetiva direta", "objetiva indireta", "completiva nominal"], "Convém isso: sujeito."],
  ["Ele disse <b>que viria</b>.", "A oração destacada é…", "subordinada substantiva objetiva direta", ["subjetiva", "completiva nominal", "predicativa"], "“Disse isso”: objeto direto."],
  ["Estou convencido <b>de que errei</b>.", "A oração destacada é…", "subordinada substantiva completiva nominal", ["objetiva indireta", "objetiva direta", "apositiva"], "Completa o adjetivo “convencido”."],
  ["Confio <b>em que tudo dará certo</b>.", "A oração destacada é…", "subordinada substantiva objetiva indireta", ["objetiva direta", "completiva nominal", "subjetiva"], "Confiar em algo: objeto indireto."],
  ["O fato é <b>que ninguém sabia</b>.", "A oração destacada é…", "subordinada substantiva predicativa", ["subjetiva", "apositiva", "objetiva direta"], "Predicativo do sujeito “o fato”."],
  ["Não sei <b>se ele virá</b>.", "A oração destacada é…", "subordinada substantiva objetiva direta", ["subjetiva", "objetiva indireta", "adverbial condicional"], "“Se” é conjunção integrante; “não sei isso”."],
  ["", "As conjunções integrantes que iniciam orações substantivas são…", "que e se", ["quando e como", "porque e pois", "embora e conquanto"], "Também se admite o uso de pronomes interrogativos em orações interrogativas indiretas."],
];
const SUBSTANTIVAS_LESSON = lesson("Classificar as orações subordinadas substantivas: subjetiva, objetiva direta e indireta, completiva nominal, predicativa e apositiva.", [
  card("Substantiva: função de substantivo 🧱", "Equivale a um substantivo e é introduzida pelas conjunções integrantes “que” e “se”. Truque: substitua a oração por “isso” ou “isto”; a função do pronome dá a classificação.", [ex("Desejo que você passe.", "= Desejo isso"), ex("Não sei se ele virá.", "= Não sei isso")]),
  card("Subjetiva e objetivas 🎯", "Subjetiva: é o sujeito (“É preciso que todos colaborem”). Objetiva direta: complementa verbo transitivo direto (“Desejo que você passe”). Objetiva indireta: com preposição (“Lembrei-me de que havia prova”).", [ex("É preciso que todos colaborem.", "subjetiva"), ex("Desejo que você passe.", "obj. direta"), ex("Lembrei-me de que havia prova.", "obj. indireta")]),
  card("Completiva nominal 🔗", "Completa um nome (substantivo abstrato, adjetivo ou advérbio) e vem com preposição: “Tenho certeza de que ele virá”; “Estou convencido de que errei”.", [ex("Tenho certeza de que ele virá."), ex("Estou convencido de que errei.")]),
  card("Predicativa e apositiva 🧩", "Predicativa: funciona como predicativo do sujeito, após verbo ser (“O importante é que todos participem”). Apositiva: explica um termo anterior (“Só quero isto: que me ouçam”).", [ex("O importante é que todos participem.", "predicativa"), ex("Só quero isto: que me ouçam.", "apositiva")], tbl(["Oração", "Equivale a…"], [["Subjetiva", "sujeito"], ["Objetiva direta", "objeto direto"], ["Objetiva indireta", "objeto indireto"], ["Completiva nominal", "complemento nominal"], ["Predicativa", "predicativo do sujeito"], ["Apositiva", "aposto"]])),
  card("Vamos fazer juntos 🤝", "“Tenho certeza de que ele virá.” Troque por “isso”: “Tenho certeza disso”. “Certeza” é substantivo, e “disso” completa o nome: completiva nominal.", [ex("Tenho certeza de que ele virá.")]),
], "Sempre faça a substituição por “isso”: ela mostra se a oração é sujeito, objeto, complemento de nome, predicativo ou aposto.");

/* ---- Análise de períodos compostos ---- */
const ANALISE3: readonly P[] = [
  ["O livro <b>que li</b> é ótimo.", "A oração destacada é…", "subordinada adjetiva restritiva", ["subordinada adjetiva explicativa", "subordinada substantiva objetiva direta", "coordenada explicativa"], "Relativo “que” + antecedente “livro”; sem vírgulas."],
  ["<b>Embora chovesse</b>, saímos.", "A oração destacada é…", "subordinada adverbial concessiva", ["subordinada adverbial causal", "subordinada adverbial condicional", "coordenada adversativa"], "Embora = ideia contrária ao esperado."],
  ["Espero <b>que você venha</b>.", "A oração destacada é…", "subordinada substantiva objetiva direta", ["subordinada substantiva subjetiva", "subordinada adjetiva restritiva", "subordinada adverbial final"], "Espero isso."],
  ["<b>Se estudar</b>, passará.", "A oração destacada é…", "subordinada adverbial condicional", ["subordinada adverbial concessiva", "subordinada substantiva objetiva direta", "coordenada adversativa"], "Expressa a condição para a aprovação."],
  ["Choveu tanto <b>que as ruas alagaram</b>.", "A oração destacada é…", "subordinada adverbial consecutiva", ["subordinada substantiva objetiva direta", "subordinada adverbial final", "coordenada conclusiva"], "Mostra a consequência da intensidade."],
  ["Ele saiu <b>porque estava cansado</b>.", "A oração destacada é…", "subordinada adverbial causal", ["coordenada explicativa", "subordinada adverbial consecutiva", "subordinada substantiva predicativa"], "Indica a causa de “saiu”."],
  ["Os alunos, <b>que estudaram</b>, foram aprovados.", "A oração destacada é…", "subordinada adjetiva explicativa", ["subordinada adjetiva restritiva", "subordinada adverbial causal", "coordenada explicativa"], "Entre vírgulas, acrescenta informação."],
  ["É certo <b>que ela virá</b>.", "A oração destacada é…", "subordinada substantiva subjetiva", ["subordinada substantiva objetiva direta", "subordinada substantiva predicativa", "subordinada adverbial causal"], "“Isso é certo”: sujeito."],
  ["Tenho medo <b>de que ele falhe</b>.", "A oração destacada é…", "subordinada substantiva completiva nominal", ["subordinada substantiva objetiva indireta", "subordinada adverbial final", "subordinada adjetiva restritiva"], "Completa o substantivo “medo”."],
  ["<b>Quando chegou</b>, todos saíram.", "A oração destacada é…", "subordinada adverbial temporal", ["subordinada adverbial condicional", "subordinada substantiva subjetiva", "coordenada aditiva"], "Indica o tempo de “saíram”."],
  ["Estudou <b>para que passasse</b>.", "A oração destacada é…", "subordinada adverbial final", ["subordinada adverbial consecutiva", "subordinada adverbial causal", "subordinada substantiva objetiva indireta"], "Expressa a finalidade."],
  ["Fiz <b>como você pediu</b>.", "A oração destacada é…", "subordinada adverbial conformativa", ["subordinada adverbial comparativa", "subordinada adverbial causal", "subordinada adjetiva restritiva"], "“Como” = conforme."],
  ["O problema é <b>que faltou verba</b>.", "A oração destacada é…", "subordinada substantiva predicativa", ["subordinada substantiva subjetiva", "subordinada adjetiva restritiva", "subordinada adverbial causal"], "Predicativo do sujeito “o problema”."],
];
const ANALISE3_LESSON = lesson("Classificar as orações de períodos compostos combinando substantivas, adjetivas e adverbiais.", [
  card("Passo 1: ache a principal 🎯", "Marque os verbos, separe as orações e descubra qual delas não exerce função em outra: essa é a principal.", [ex("Estudou para que passasse.", "principal: Estudou")]),
  card("Passo 2: qual o conectivo? 🔗", "Conjunção integrante (que, se) → substantiva. Pronome relativo → adjetiva. Conjunção subordinativa adverbial (porque, embora, se, quando, para que) → adverbial.", [ex("Desejo que venhas.", "integrante → substantiva"), ex("O livro que li.", "relativo → adjetiva"), ex("Quando chegou…", "conj. adverbial")]),
  card("Passo 3: teste de substituição 🧪", "Troque a subordinada por “isso” (substantiva), por um adjetivo (adjetiva) ou por um advérbio (adverbial) para confirmar a classificação.", [ex("Desejo que venhas.", "= Desejo isso"), ex("Saiu cansado.", "= saiu porque estava cansado")]),
  card("Vamos fazer juntos 🤝", "“Choveu tanto que as ruas alagaram.” Conectivo: “que” depois de “tanto” (intensidade) → adverbial consecutiva.", [ex("Choveu tanto que as ruas alagaram.")]),
], "Faça a análise de pelo menos três períodos compostos por dia em editoriais de jornal.");

export const PAVN_M3: Record<number, TopicDef[]> = {
  1: [
    topic("pa3_periodo", "Coordenação e subordinação", banco(PERIODO), PERIODO_LESSON),
    topic("pa3_relativos", "Pronomes relativos", banco(RELATIVOS), RELATIVOS_LESSON),
  ],
  2: [
    topic("pa3_adjetivas", "Orações adjetivas: restritivas e explicativas", banco(ADJETIVAS), ADJETIVAS_LESSON),
    topic("pa3_substantivas", "Orações substantivas", banco(SUBSTANTIVAS), SUBSTANTIVAS_LESSON),
  ],
  3: [topic("pa3_analise", "Análise de períodos compostos", banco(ANALISE3), ANALISE3_LESSON)],
};

/* ======================= MÓDULO 4 — Concordância e conjunções ======================= */

/* ---- Concordância verbal: sujeito composto ---- */
const CONCV: readonly P[] = [
  ["Eu e você ___ juntos ao museu ontem.", "Qual forma verbal completa a frase?", "fomos", ["foram", "foi", "foste"], "Com pessoas diferentes, a 1ª pessoa prevalece: eu + você = nós."],
  ["Você e ele ___ amigos de infância.", "Qual forma verbal completa a frase?", "são", ["somos", "é", "sou"], "2ª (você) e 3ª pessoas: 3ª do plural."],
  ["Ele e eu ___ amigos de infância.", "Qual forma verbal completa a frase?", "somos", ["são", "é", "sou"], "A 1ª pessoa prevalece: nós."],
  ["Ou Pedro ou Ana ___ a vaga. (apenas um dos dois)", "Qual forma verbal completa a frase?", "ocupará", ["ocuparão", "ocuparemos", "ocupariam"], "“Ou…ou” com ideia de exclusão: verbo no singular."],
  ["Mais de um candidato ___ à prova.", "Qual forma verbal completa a frase?", "faltou", ["faltaram", "faltamos", "faltavam"], "“Mais de um” leva o verbo ao singular."],
  ["Mais de dois candidatos ___ à prova.", "Qual forma verbal completa a frase?", "faltaram", ["faltou", "faltamos", "faltava"], "Quando o numeral é maior que um, o verbo vai ao plural."],
  ["Cerca de cem pessoas ___ no evento.", "Qual forma verbal completa a frase?", "estavam", ["estava", "estávamos", "estiveste"], "Expressão aproximativa: concorda com o numeral que a acompanha."],
  ["Fui eu que ___ o bolo.", "Qual forma verbal completa a frase?", "fiz", ["fez", "fizeram", "fizemos"], "Com pronome relativo “que” retomando “eu”, o verbo concorda com o antecedente: fiz."],
  ["Eles é que ___ a decisão.", "Qual forma verbal completa a frase?", "tomaram", ["tomou", "tomamos", "tomava"], "“É que” é expletivo: o verbo concorda com o sujeito “eles”."],
  ["Cada um dos alunos ___ sua opinião.", "Qual forma verbal completa a frase?", "tem", ["têm", "tinham", "temos"], "“Cada um” pede verbo no singular."],
  ["Nenhum dos candidatos ___ aprovado.", "Qual forma verbal completa a frase?", "foi", ["foram", "fomos", "fostes"], "“Nenhum” concorda no singular."],
  ["", "Sujeito composto anteposto ao verbo leva o verbo…", "ao plural", ["ao singular", "à 1ª pessoa do singular", "ao infinitivo"], "Ex.: “Pedro e Ana chegaram”."],
  ["", "Quando o sujeito composto vem depois do verbo, a concordância pode ser…", "no plural ou com o núcleo mais próximo", ["somente no singular", "somente com o núcleo mais distante", "sempre na 1ª pessoa"], "Ex.: “Chegaram Pedro e Ana” ou “Chegou Pedro e Ana”."],
  ["", "Com sujeito composto de pessoas gramaticais diferentes, o verbo vai ao plural e…", "a 1ª pessoa prevalece sobre a 2ª e a 3ª; a 2ª sobre a 3ª", ["a 3ª pessoa prevalece sobre as demais", "o verbo fica sempre na 3ª do singular", "prevalece sempre a 2ª pessoa"], "Eu e tu → nós; tu e ele → vós (ou eles)."],
];
const CONCV_LESSON = lesson("Aplicar a concordância verbal com sujeito composto, pessoas diferentes e expressões como “mais de um” e “cerca de”.", [
  card("Regra geral 🤝", "O verbo concorda em número e pessoa com o núcleo do sujeito: “Os candidatos chegaram”.", [ex("Os candidatos chegaram.")]),
  card("Sujeito composto 👥", "Antes do verbo: plural (“Pedro e Ana chegaram”). Depois do verbo: plural ou concordância com o núcleo mais próximo (“Chegaram / Chegou Pedro e Ana”). Pessoas diferentes: a 1ª prevalece sobre a 2ª e a 3ª; a 2ª prevalece sobre a 3ª.", [ex("Pedro e Ana chegaram."), ex("Eu e você fomos ao cinema.")], tbl(["Pessoas", "Verbo"], [["eu + tu/você/ele", "1ª do plural (nós)"], ["tu + ele", "2ª do plural (vós) ou 3ª do plural (eles)"], ["você + ele", "3ª do plural"]])),
  card("Ou, nem, mais de um ➗", "“Ou…ou” com exclusão: singular (“Ou Pedro ou Ana ocupará a vaga”). “Mais de um”: singular (“Mais de um faltou”). “Mais de dois”: plural. Expressões aproximativas (“cerca de cem pessoas estavam”): concordam com o numeral.", [ex("Mais de um candidato faltou."), ex("Cerca de cem pessoas estavam lá.")]),
  card("Pronome relativo e “é que” 🔗", "Com “que” relativo, o verbo concorda com o antecedente: “Fui eu que fiz”. Com “é que” expletivo, concorda com o sujeito: “Eles é que tomaram a decisão”. “Cada um”, “nenhum” e “qualquer um”: singular.", [ex("Fui eu que fiz o bolo."), ex("Cada um tem sua opinião.")]),
  card("Vamos fazer juntos 🤝", "“Eu e você ___ juntos.” Pessoas diferentes: 1ª (eu) + 2ª/3ª (você) → prevalece a 1ª, no plural: “fomos”.", [ex("Eu e você fomos juntos.")]),
], "Antes de escolher a forma verbal, circule o núcleo do sujeito e diga a pessoa gramatical dele.");

/* ---- Concordância verbal: casos especiais ---- */
const CONCV2: readonly P[] = [
  ["___ muitas reclamações sobre o atendimento.", "Qual forma verbal completa a frase?", "Havia", ["Haviam", "Houveram", "Havemos"], "Haver no sentido de existir é impessoal: fica no singular."],
  ["", "Qual frase está correta?", "Deve haver soluções para o problema.", ["Devem haver soluções para o problema.", "Devem haverem soluções para o problema.", "Deviam haver soluções para o problema."], "O auxiliar de “haver” impessoal também fica no singular."],
  ["Ela é uma das alunas que mais ___.", "Qual forma verbal completa a frase?", "estudam", ["estuda", "estudamos", "estudava"], "Em “um dos que”, o verbo costuma ir ao plural (o relativo retoma “as alunas”)."],
  ["No relógio da sala ___ três horas.", "Qual forma verbal completa a frase?", "deram", ["deu", "dava", "demos"], "Com a expressão “no relógio” antes, o sujeito é “três horas”: plural."],
  ["Já ___ duas horas da tarde.", "Qual forma verbal completa a frase?", "são", ["é", "foi", "era"], "Indicação de horas: o verbo ser concorda com o numeral."],
  ["___ dois anos que moro aqui.", "Qual forma verbal completa a frase?", "Faz", ["Fazem", "Fizeram", "Fazemos"], "Fazer indicando tempo decorrido é impessoal."],
  ["Fazia dois anos que não nos víamos.", "O verbo “fazia” está no singular porque…", "indica tempo decorrido e é impessoal", ["concorda com “dois anos”", "o sujeito é “nós”", "o sujeito é indeterminado"], "Verbo impessoal não concorda com nada."],
  ["", "Qual frase está correta?", "Passaram-se dois anos desde então.", ["Passou-se dois anos desde então.", "Passaram dois anos-se desde então.", "Passam-se dois anos desde então ontem."], "“Dois anos” é sujeito paciente (apassivador): verbo no plural."],
  ["Os candidatos ___ estar preparados.", "Qual forma verbal completa a frase?", "parecem", ["parece", "parecemos", "parecia"], "Com sujeito plural (os candidatos), o verbo parecer concorda: “parecem estar”."],
  ["", "Qual frase está correta?", "Vendem-se casas e apartamentos.", ["Vende-se casas e apartamentos.", "Vendem-se casa e apartamento.", "Vendemos-se casas e apartamentos."], "Apassivador: o verbo concorda com o sujeito paciente."],
  ["", "Qual frase está correta?", "Precisa-se de funcionários.", ["Precisam-se de funcionários.", "Precisa-se funcionários.", "Precisam-se funcionários."], "VTI + se: singular."],
  ["Houve muitos problemas na votação.", "O verbo “haver” está no singular porque…", "tem o sentido de ocorrer e é impessoal", ["concorda com “problemas”", "o sujeito é oculto", "é verbo auxiliar"], "Haver = existir ou acontecer: impessoal; “muitos problemas” é objeto direto."],
  ["Hoje ___ 2 de maio.", "Qual forma verbal completa a frase?", "é dia", ["são dias", "foram", "serão dias"], "Para datas, usa-se “é dia 2”. A forma “são 2 de maio” também ocorre com o numeral."],
];
const CONCV2_LESSON = lesson("Aplicar a concordância verbal em casos especiais: haver, fazer, ser, “um dos que”, horas e voz passiva sintética.", [
  card("Verbos impessoais 🚫", "Haver (existir/acontecer) e fazer (tempo decorrido) não têm sujeito e ficam no singular: “Havia reclamações”, “Houve problemas”, “Faz dois anos”. Auxiliares de haver impessoal também: “Deve haver soluções”.", [ex("Havia muitas reclamações."), ex("Faz dois anos que moro aqui."), ex("Deve haver soluções.")]),
  card("“Um dos que”, “uma das que” 👥", "Costuma-se usar o plural, pois o relativo retoma o grupo: “Ela é uma das alunas que mais estudam”.", [ex("Ele é um dos que mais estudam.")]),
  card("Horas, datas e o verbo ser ⏰", "Com horas, o verbo ser concorda com o numeral: “É uma hora”, “São duas horas”. Com datas: “Hoje é dia 2”.", [ex("São duas horas da tarde."), ex("Hoje é dia 2 de maio.")]),
  card("Voz passiva sintética e “parecer” 🔄", "“Vendem-se casas”: o verbo concorda com o sujeito paciente. “Os candidatos parecem estar preparados”: o verbo parecer concorda com o sujeito.", [ex("Vendem-se casas."), ex("Os candidatos parecem estar preparados.")]),
  card("Vamos fazer juntos 🤝", "“___ dois anos que moro aqui.” Tempo decorrido → impessoal → “Faz dois anos”.", [ex("Faz dois anos que moro aqui.")]),
], "Monte uma lista pessoal dos verbos impessoais e treine escrevendo uma frase com cada um.");

/* ---- Concordância nominal ---- */
const CONCN: readonly P[] = [
  ["", "Qual frase está correta?", "É proibida a entrada de estranhos.", ["É proibido a entrada de estranhos.", "É proibidas a entrada de estranhos.", "São proibido a entrada de estranhos."], "Com artigo (a entrada), o adjetivo concorda com o substantivo."],
  ["", "Qual frase está correta?", "É proibido entrada de estranhos.", ["É proibida entrada de estranhos.", "São proibido entrada de estranhos.", "É proibidos entrada de estranhos."], "Sem artigo, “é proibido” fica invariável (sentido genérico)."],
  ["Seguem ___ os documentos solicitados.", "Qual palavra completa a frase?", "anexos", ["anexo", "anexas", "anexa"], "“Anexo” concorda com o substantivo a que se refere (documentos)."],
  ["As cópias estão ___ ao processo.", "Qual palavra completa a frase?", "anexas", ["anexo", "anexos", "anexa"], "Concorda com “cópias” (feminino plural)."],
  ["Maria agradeceu: “Muito ___!”", "Qual palavra completa a frase?", "obrigada", ["obrigado", "obrigados", "obrigadas"], "Concorda com quem fala (Maria, feminino)."],
  ["A criança estava ___ cansada.", "Qual palavra completa a frase?", "meio", ["meia", "meios", "meias"], "“Meio” = um pouco (advérbio): invariável."],
  ["As alunas estavam ___ preocupadas.", "Qual palavra completa a frase?", "bastante", ["bastantes", "bastantemente", "bastam"], "“Bastante” advérbio (= muito): invariável."],
  ["Havia ___ motivos para comemorar.", "Qual palavra completa a frase?", "bastantes", ["bastante", "bastantemente", "bastam"], "Aqui “bastantes” é pronome adjetivo (= muitos): concorda com “motivos”."],
  ["As meninas ___ resolveram o problema.", "Qual palavra completa a frase?", "mesmas", ["mesmo", "mesma", "mesmos"], "“Mesmo” reforça o sujeito e concorda com ele."],
  ["Comprei duas camisas ___.", "Qual palavra completa a frase?", "azul-marinho", ["azuis-marinhos", "azul-marinhas", "azuis-marinho"], "Cor formada por substantivo (marinho) fica invariável."],
  ["Atendemos crianças ___.", "Qual palavra completa a frase?", "surdas-mudas", ["surdo-mudas", "surdos-mudos", "surdas-mudo"], "No adjetivo composto, só o último elemento varia: surdo-mudo, surdas-mudas."],
  ["Os dois estão ___ com a Justiça Eleitoral.", "Qual palavra completa a frase?", "quites", ["quite", "quitos", "quitas"], "“Quite” varia em número: quites."],
  ["Eles fizeram o melhor ___.", "Qual palavra completa a frase?", "possível", ["possíveis", "possivel", "possível-se"], "Com “o melhor” (singular), “possível” fica no singular."],
  ["Chegamos ao meio-dia e ___.", "Qual palavra completa a frase?", "meia", ["meio", "meias", "meios"], "“Meia” sobreentende “hora”, que é feminina."],
];
const CONCN_LESSON = lesson("Aplicar a concordância nominal: adjetivo e substantivo, adjetivos compostos e palavras que variam ou não.", [
  card("Regra geral 🏷️", "O adjetivo, o artigo, o numeral e o pronome concordam em gênero e número com o substantivo: “as alunas dedicadas”.", [ex("as alunas dedicadas")]),
  card("É proibido, é necessário, é bom 🚧", "Sem artigo ou determinante, a expressão fica invariável (“É proibido entrada”). Com artigo ou determinante, concorda (“É proibida a entrada”).", [ex("É proibido entrada de estranhos."), ex("É proibida a entrada de estranhos.")]),
  card("Anexo, obrigado, mesmo, quite, meio, bastante 🔁", "Anexo, obrigado, mesmo e quite variam. Meio e bastante, quando advérbios (= um pouco, muito), não variam: “meio cansada”, “bastante preocupadas”. Como pronomes adjetivos (= metade, muitos), variam: “meia hora”, “bastantes motivos”.", [ex("Seguem anexos os documentos."), ex("Ela está meio cansada."), ex("Havia bastantes motivos.")]),
  card("Adjetivos compostos 🎨", "Só o último elemento varia: “surdo-mudo / surdas-mudas”. Cores com substantivo ficam invariáveis: “camisas azul-marinho”, “olhos verde-água”. Mas “verde-claro” (adjetivo + adjetivo) varia o último: “camisas verde-claras”.", [ex("crianças surdas-mudas"), ex("camisas azul-marinho"), ex("saias verde-claras")]),
  card("Vamos fazer juntos 🤝", "“As alunas estavam ___ preocupadas.” “Preocupadas” é adjetivo; “bastante” o modifica (advérbio): invariável. Se fosse “Havia ___ motivos”, a palavra modificaria um substantivo e variaria: “bastantes”.", [ex("As alunas estavam bastante preocupadas."), ex("Havia bastantes motivos.")]),
], "Faça o teste: troque “bastante” por “muito”. Se “muito” ficar invariável, o advérbio também fica.");

/* ---- Conjunções coordenativas ---- */
const COORD: readonly P[] = [
  ["Estudou muito, <b>mas</b> não passou.", "O valor da conjunção é…", "adversativo", ["aditivo", "explicativo", "conclusivo"], "Expressa oposição."],
  ["Não só estudou, <b>mas também</b> trabalhou.", "O valor da conjunção é…", "aditivo", ["adversativo", "alternativo", "conclusivo"], "Soma informações."],
  ["<b>Ou</b> estuda <b>ou</b> trabalha.", "O valor da conjunção é…", "alternativo", ["aditivo", "adversativo", "explicativo"], "Indica escolha entre possibilidades."],
  ["Penso, <b>logo</b> existo.", "O valor da conjunção é…", "conclusivo", ["explicativo", "adversativo", "aditivo"], "“Logo” = portanto."],
  ["Venha logo, <b>pois</b> o ônibus vai sair.", "O valor da conjunção é…", "explicativo", ["conclusivo", "adversativo", "aditivo"], "“Pois” anteposto ao verbo justifica a ordem."],
  ["Ele é honesto; merece, <b>pois</b>, confiança.", "O valor da conjunção é…", "conclusivo", ["explicativo", "causal", "alternativo"], "“Pois” posposto ao verbo e entre vírgulas: conclusivo."],
  ["Não saiu de casa, <b>nem</b> atendeu o telefone.", "O valor da conjunção é…", "aditivo (soma negativa)", ["alternativo", "adversativo", "explicativo"], "“Nem” = e não."],
  ["Estudou muito, <b>porém</b> não passou.", "O valor da conjunção é…", "adversativo", ["aditivo", "conclusivo", "alternativo"], "Oposição."],
  ["<b>Ora</b> ria, <b>ora</b> chorava.", "O valor da conjunção é…", "alternativo", ["aditivo", "conclusivo", "adversativo"], "Alternância de ações."],
  ["Chegou cedo, <b>todavia</b> não conseguiu lugar.", "O valor da conjunção é…", "adversativo", ["conclusivo", "explicativo", "aditivo"], "“Todavia” = mas."],
  ["Não faça isso, <b>que</b> pode machucar-se.", "O valor da conjunção é…", "explicativo", ["integrante", "consecutivo", "adversativo"], "“Que” = pois, porque: justifica a ordem."],
  ["Estudou muito <b>e</b> não passou.", "O valor de “e” é…", "adversativo (= mas)", ["aditivo", "conclusivo", "explicativo"], "O “e” liga ideias contrárias: valor de “mas”."],
  ["Choveu; <b>portanto</b>, ficamos em casa.", "O valor da conjunção é…", "conclusivo", ["explicativo", "adversativo", "alternativo"], "Expressa conclusão do que foi dito antes."],
  ["", "As conjunções coordenativas ligam…", "orações independentes ou termos de mesma função", ["orações subordinadas à principal", "somente substantivos", "só verbos"], "Sem relação de dependência."],
];
const COORD_LESSON = lesson("Classificar as conjunções coordenativas: aditivas, adversativas, alternativas, conclusivas e explicativas.", [
  card("Aditivas ➕", "e, nem, mas também (não só… mas também). Somam informações.", [ex("Estudou e trabalhou."), ex("Não só estudou, mas também trabalhou.")]),
  card("Adversativas ↔️", "mas, porém, todavia, contudo, entretanto, no entanto, senão, ainda assim. Expressam oposição. Atenção: “e” pode ter valor adversativo (“Estudou muito e não passou”).", [ex("Estudou muito, mas não passou."), ex("Estudou muito, porém não passou.")]),
  card("Alternativas 🔀", "ou…ou, ora…ora, já…já, quer…quer, seja…seja. Indicam alternância ou escolha.", [ex("Ou estuda ou trabalha."), ex("Ora ria, ora chorava.")]),
  card("Conclusivas 🏁", "logo, portanto, por isso, assim, então, pois (posposto ao verbo, entre vírgulas). Expressam conclusão.", [ex("Penso, logo existo."), ex("Ele é honesto; merece, pois, confiança.")]),
  card("Explicativas 🧾", "que, porque, pois (anteposto ao verbo). Justificam uma ordem, conselho ou afirmação anterior.", [ex("Venha logo, pois o ônibus vai sair."), ex("Não faça isso, que pode machucar-se.")], tbl(["Tipo", "Exemplos"], [["Aditiva", "e, nem, mas também"], ["Adversativa", "mas, porém, todavia, contudo"], ["Alternativa", "ou, ora…ora, quer…quer"], ["Conclusiva", "logo, portanto, por isso"], ["Explicativa", "que, porque, pois"]])),
  card("Vamos fazer juntos 🤝", "“Ele é honesto; merece, pois, confiança.” O “pois” vem depois do verbo, entre vírgulas: conclusivo. Em “Venha, pois o ônibus vai sair”, vem antes: explicativo.", [ex("Ele é honesto; merece, pois, confiança.")]),
], "Troque a conjunção por “mas”, “logo”, “ou”, “e” ou “porque” e veja qual mantém o sentido.");

/* ---- Conjunções subordinativas ---- */
const SUBORD: readonly P[] = [
  ["<b>Como</b> estava cansado, dormiu cedo.", "A oração introduzida por “como” é…", "adverbial causal", ["adverbial conformativa", "adverbial comparativa", "adverbial temporal"], "“Como” no início do período = porque."],
  ["Fiz <b>como</b> você pediu.", "A oração introduzida por “como” é…", "adverbial conformativa", ["adverbial causal", "adverbial comparativa", "adverbial temporal"], "“Como” = conforme."],
  ["Ela é tão esperta <b>quanto</b> a irmã.", "A oração introduzida por “quanto” é…", "adverbial comparativa", ["adverbial consecutiva", "adverbial conformativa", "adverbial causal"], "Compara duas intensidades."],
  ["<b>Embora</b> estivesse doente, foi à prova.", "A oração é…", "adverbial concessiva", ["adverbial causal", "adverbial condicional", "adverbial final"], "Embora = ideia contrária que não impede o fato."],
  ["<b>Se</b> chover, adiaremos o jogo.", "A oração é…", "adverbial condicional", ["adverbial causal", "adverbial concessiva", "adverbial temporal"], "Condição para o fato principal."],
  ["Choveu <b>tanto que</b> as ruas alagaram.", "A oração é…", "adverbial consecutiva", ["adverbial causal", "adverbial final", "adverbial proporcional"], "Consequência de uma intensidade."],
  ["Estudou <b>para que</b> passasse.", "A oração é…", "adverbial final", ["adverbial causal", "adverbial consecutiva", "adverbial temporal"], "Finalidade."],
  ["<b>À medida que</b> estudava, aprendia mais.", "A oração é…", "adverbial proporcional", ["adverbial temporal", "adverbial comparativa", "adverbial conformativa"], "Fatos que crescem ou diminuem juntos."],
  ["<b>Quando</b> chegou, todos saíram.", "A oração é…", "adverbial temporal", ["adverbial condicional", "adverbial causal", "adverbial concessiva"], "Indica o tempo."],
  ["<b>Já que</b> você insiste, eu vou.", "A oração é…", "adverbial causal", ["adverbial concessiva", "adverbial temporal", "adverbial condicional"], "“Já que” = porque."],
  ["Eu vou, <b>desde que</b> me avisem.", "A oração é…", "adverbial condicional", ["adverbial causal", "adverbial temporal", "adverbial final"], "“Desde que” = contanto que."],
  ["<b>Ainda que</b> chova, iremos.", "A oração é…", "adverbial concessiva", ["adverbial condicional", "adverbial causal", "adverbial final"], "“Ainda que” = embora."],
  ["Faça <b>conforme</b> o edital determina.", "A oração é…", "adverbial conformativa", ["adverbial comparativa", "adverbial causal", "adverbial temporal"], "Conforme = de acordo com."],
  ["<b>Assim que</b> terminar, ligue-me.", "A oração é…", "adverbial temporal", ["adverbial causal", "adverbial condicional", "adverbial final"], "“Assim que” = logo que."],
];
const SUBORD_LESSON = lesson("Classificar as orações subordinadas adverbiais e as conjunções subordinativas.", [
  card("Causal, concessiva e condicional 🧩", "Causal: porque, como (anteposto), já que, visto que. Concessiva: embora, ainda que, mesmo que, conquanto, se bem que. Condicional: se, caso, desde que, contanto que, a menos que.", [ex("Como estava cansado, dormiu cedo.", "causal"), ex("Embora estivesse doente, foi à prova.", "concessiva"), ex("Se chover, adiaremos o jogo.", "condicional")]),
  card("Consecutiva e final 🎯", "Consecutiva: tão/tanto/tal… que (consequência). Final: para que, a fim de que (finalidade).", [ex("Choveu tanto que as ruas alagaram.", "consecutiva"), ex("Estudou para que passasse.", "final")]),
  card("Temporal, proporcional 🕒", "Temporal: quando, enquanto, assim que, logo que, depois que, sempre que, até que. Proporcional: à medida que, à proporção que, quanto mais… mais.", [ex("Quando chegou, todos saíram.", "temporal"), ex("À medida que estudava, aprendia mais.", "proporcional")]),
  card("Comparativa e conformativa ⚖️", "Comparativa: como, que nem, do que, tão… quanto. Conformativa: conforme, segundo, consoante, como (= conforme).", [ex("Ela é tão esperta quanto a irmã.", "comparativa"), ex("Fiz como você pediu.", "conformativa")], tbl(["Tipo", "Conjunções"], [["Causal", "porque, como, já que, visto que"], ["Concessiva", "embora, ainda que, mesmo que"], ["Condicional", "se, caso, desde que"], ["Consecutiva", "tão… que, tanto… que"], ["Final", "para que, a fim de que"], ["Temporal", "quando, enquanto, assim que"], ["Proporcional", "à medida que"], ["Comparativa", "como, tal qual"], ["Conformativa", "conforme, segundo, como"]])),
  card("Vamos fazer juntos 🤝", "“Como estava cansado, dormiu cedo.” O “como” aparece no início do período e dá a causa: causal. Em “Fiz como você pediu”, ele quer dizer “conforme”: conformativa.", [ex("Como estava cansado, dormiu cedo."), ex("Fiz como você pediu.")]),
], "Troque a conjunção por uma equivalente (porque, embora, se, para que…) para confirmar o valor.");

/* ---- Valores das conjunções (mistura) ---- */
const CONJMIX: readonly P[] = [
  ["Estudou muito, ___ não passou.", "Qual conjunção expressa oposição?", "mas", ["portanto", "porque", "quando"], "Oposição entre as ideias: adversativa."],
  ["Fale baixo, ___ o bebê está dormindo.", "Qual conjunção justifica a ordem?", "que", ["embora", "conforme", "logo"], "“Que” explicativo = porque."],
  ["Disse ___ viria.", "Qual conjunção completa a frase?", "que", ["pois", "mas", "porém"], "“Que” integrante introduz o objeto direto."],
  ["Ele era tão alto ___ batia a cabeça no teto.", "Qual conjunção completa a frase?", "que", ["quanto", "como", "pois"], "“Tão… que”: consecutiva."],
  ["___ chova, o evento ocorrerá.", "Qual conjunção expressa ideia de concessão?", "Embora", ["Porque", "Portanto", "Conforme"], "Concessiva."],
  ["Resolva ___ o edital determina.", "Qual conjunção expressa conformidade?", "conforme", ["embora", "porque", "mas"], "Conformativa."],
  ["Estava cansado, ___ dormiu cedo.", "Qual conjunção expressa conclusão?", "portanto", ["porque", "embora", "caso"], "Conclusiva: o cansaço leva ao fato."],
  ["Dormiu cedo ___ estava cansado.", "Qual conjunção expressa causa?", "porque", ["portanto", "embora", "logo"], "Causal."],
  ["Vou ___ me convidem.", "Qual conjunção expressa condição?", "desde que", ["embora", "porque", "portanto"], "Condicional: contanto que."],
  ["Estudo ___ passar no concurso.", "Qual conjunção expressa finalidade?", "para", ["porque", "embora", "quando"], "Final (pode ser “a fim de”)."],
  ["Chegou, cumprimentou os presentes ___ saiu.", "O valor da conjunção “e” é…", "aditivo", ["adversativo", "conclusivo", "explicativo"], "Soma de ações sucessivas."],
  ["Esforçou-se, ___ não conseguiu.", "Qual conjunção expressa oposição?", "contudo", ["pois", "porque", "logo"], "Adversativa."],
  ["Sempre que ele chega, todos se animam.", "A oração “Sempre que ele chega” é…", "adverbial temporal", ["adverbial condicional", "adverbial causal", "adverbial concessiva"], "Indica a repetição no tempo."],
  ["Se bem que estivesse chovendo, saímos.", "A oração “Se bem que estivesse chovendo” é…", "adverbial concessiva", ["adverbial condicional", "adverbial causal", "adverbial final"], "“Se bem que” = embora."],
];
const CONJMIX_LESSON = lesson("Reconhecer o valor de “que”, “como”, “e”, “se” e “pois” conforme o contexto.", [
  card("A conjunção depende do contexto 🧠", "Palavras como que, como, e, se, pois e mas assumem valores diferentes conforme a frase. Em vez de decorar listas, pergunte: que relação entre as ideias o conectivo cria?", [ex("Disse que viria.", "integrante"), ex("Fale baixo, que o bebê dorme.", "explicativa")]),
  card("Valores do “que” 🔍", "Integrante (introduz oração substantiva), relativo (retoma antecedente), explicativo (= pois), consecutivo (tão… que), comparativo (mais… que).", [ex("Disse que viria."), ex("O livro que li."), ex("Tão alto que batia a cabeça.")]),
  card("Valores do “como” 🔍", "Causal (= porque, no início do período), conformativo (= conforme), comparativo (= tal qual).", [ex("Como estava cansado, dormiu."), ex("Fiz como você pediu."), ex("Forte como um touro.")]),
  card("Valores do “e” ➕", "Aditivo (maioria dos casos), adversativo (= mas: “Estudou e não passou”), consecutivo (= então: “Estudou e passou”).", [ex("Chegou e saudou todos."), ex("Estudou muito e não passou.")]),
  card("Vamos fazer juntos 🤝", "“Fale baixo, ___ o bebê dorme.” A ideia é justificar a ordem: “que” explicativo (= porque).", [ex("Fale baixo, que o bebê dorme.")]),
], "Faça a substituição: troque o conectivo por “porque”, “mas”, “portanto”, “embora” ou “se” e veja qual mantém o sentido.");

export const PAVN_M4: Record<number, TopicDef[]> = {
  1: [
    topic("pa4_concv", "Concordância verbal: sujeito composto e pessoas", banco(CONCV), CONCV_LESSON),
    topic("pa4_concv2", "Concordância verbal: casos especiais", banco(CONCV2), CONCV2_LESSON),
    topic("pa4_concn", "Concordância nominal", banco(CONCN), CONCN_LESSON),
  ],
  2: [
    topic("pa4_coord", "Conjunções coordenativas", banco(COORD), COORD_LESSON),
    topic("pa4_subord", "Conjunções subordinativas (adverbiais)", banco(SUBORD), SUBORD_LESSON),
  ],
  3: [topic("pa4_conjmix", "Valores das conjunções no contexto", banco(CONJMIX), CONJMIX_LESSON)],
};
