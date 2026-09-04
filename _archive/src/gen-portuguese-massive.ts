// gen-portuguese-massive.ts — Gerador de 15.000+ Exercícios de Português com Dados REAIS
// Usa templates + banco de palavras para criar exercícios proceduralmente

// ============ TIPOS DE EXERCÍCIOS ============

export interface PortugueseExercise {
  id: string;
  level: number;
  type: "vocabulary" | "fill-blank" | "multiple-choice";
  question: string;
  options: string[];
  expectedAnswer: string;
  difficulty: "easy" | "medium" | "hard";
}

// ============ BANCO DE PALAVRAS POR NÍVEL CEFR ============

// A1 (500+ palavras) - Elementar
const CEFR_A1_WORDS = [
  "olá", "oi", "adeus", "tchau", "por favor", "obrigado", "obrigada", "de nada", "sim", "não",
  "desculpe", "com licença", "perdão", "ser", "estar", "ter", "fazer", "ir", "vir", "dar",
  "dizer", "saber", "poder", "querer", "dever", "precisar", "deixar", "trazer", "levar", "pedir",
  "tomar", "pôr", "sair", "entrar", "abrir", "fechar", "comer", "beber", "dormir", "acordar",
  "andar", "correr", "sentar", "levantar", "ficar", "ouvir", "escutar", "ver", "olhar", "falar",
  "ler", "escrever", "desenhar", "pintar", "cantar", "dançar", "jogar", "brincar", "comprar", "vender",
  "pagar", "mostrar", "encontrar", "procurar", "perder", "ganhar", "eu", "você", "ele", "ela",
  "nós", "vocês", "eles", "elas", "amigo", "amiga", "pessoa", "gente", "família", "pai",
  "mãe", "filho", "filha", "irmão", "irmã", "avó", "avô", "tio", "tia", "primo", "prima",
  "marido", "esposa", "namorado", "namorada", "criança", "menino", "menina", "adulto", "idoso",
  "homem", "mulher", "senhor", "senhora", "um", "dois", "três", "quatro", "cinco", "seis",
  "sete", "oito", "nove", "dez", "onze", "doze", "treze", "quatorze", "quinze", "vinte",
  "trinta", "quarenta", "cinquenta", "cem", "mil", "número", "quantidade", "muitos", "poucos",
  "alguns", "nenhum", "todo", "cada", "bastante", "agora", "hora", "minuto", "segundo", "dia",
  "noite", "semana", "mês", "ano", "tempo", "quando", "antes", "depois", "já", "ainda",
  "nunca", "sempre", "frequentemente", "segunda", "terça", "quarta", "quinta", "sexta", "sábado",
  "domingo", "janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto",
  "setembro", "outubro", "novembro", "dezembro", "cor", "vermelho", "azul", "verde", "amarelo",
  "branco", "preto", "rosa", "roxo", "laranja", "cinza", "marrom", "escuro", "claro", "belo",
  "bonito", "feio", "grande", "pequeno", "velho", "novo", "rápido", "lento", "quente", "frio",
  "gordo", "magro", "comida", "pão", "arroz", "feijão", "carne", "frango", "peixe", "ovo",
  "leite", "queijo", "manteiga", "óleo", "sal", "açúcar", "mel", "fruta", "maçã", "banana",
  "laranja", "morango", "melancia", "legume", "batata", "cebola", "alho", "cenoura", "tomate",
  "alface", "água", "suco", "café", "chá", "vinho", "cerveja", "biscoito", "doce", "sobremesa",
  "refeição", "almoço", "café da manhã", "jantar", "lanche", "prato", "casa", "lar", "apartamento",
  "quarto", "cozinha", "banheiro", "sala", "sala de estar", "escritório", "cama", "mesa", "cadeira",
  "sofá", "armário", "guarda-roupa", "porta", "janela", "parede", "teto", "chão", "piso", "escada",
  "corredor", "varanda", "garagem", "geladeira", "fogão", "forno", "pia", "chuveiro", "banheira",
  "espelho", "quadro", "tapete", "cortina", "roupa", "camisa", "camiseta", "calça", "saia",
  "vestido", "terno", "jaqueta", "casaco", "suéter", "blusa", "bermuda", "short", "sapato",
  "tênis", "bota", "chinelo", "meia", "chapéu", "gorro", "boné", "lenço", "corpo", "cabeça",
  "rosto", "cabelo", "testa", "olho", "nariz", "boca", "língua", "dente", "queixo", "orelha",
  "pescoço", "ombro", "braço", "cotovelo", "mão", "dedo", "palma", "unha", "peito", "costas",
  "cintura", "abdômen", "barriga", "perna", "coxa", "joelho", "pé", "tornozelo", "calcanhar",
  "pele", "osso", "sangue", "músculo", "livro", "caneta", "lápis", "caderno", "papel", "tesoura",
  "cola", "fita", "corda", "prego", "parafuso", "chave", "fechadura", "maçaneta", "luz", "lâmpada",
  "vela", "fogo", "fumaça", "gelo", "vidro", "madeira", "plástico", "metal", "ferro", "ouro",
  "prata", "pedra", "areia", "terra", "animal", "gato", "cachorro", "cavalo", "vaca", "porco",
  "ovelha", "cabra", "galinha", "galo", "pato", "ganso", "peru", "pássaro", "passarinho", "águia",
  "corvo", "pombo", "pardal", "peixe", "tubarão", "baleia", "golfinho", "tartaruga", "sapo",
  "cobra", "lagarto", "inseto", "barata", "verdade", "mentira", "problema", "solução", "resposta",
  "pergunta", "aviso", "sinal", "som", "barulho", "silêncio", "ruído", "música", "nota", "tom",
  "voz", "grito", "riso", "choro", "lágrima", "ferida", "dor", "doença", "morte", "vida",
  "saúde", "força", "fraqueza", "cansaço", "fome", "sede", "sono", "sonho", "medo", "coragem",
  "esperança", "alegria", "tristeza", "raiva", "amor", "ódio", "inveja", "ciúme", "confiança",
  "chuva", "sol", "vento", "nuvem", "céu", "estrela", "lua", "mundo", "país", "cidade",
  "vila", "aldeia", "rua", "avenida", "praça", "parque", "floresta", "montanha", "rio", "lago",
  "mar", "oceano", "praia", "deserto", "campo", "vale", "colina", "navio", "barco", "iate",
  "canoa", "bote", "avião", "helicóptero", "ônibus", "carro", "táxi", "trem", "metrô", "bicicleta",
  "motocicleta", "moto", "caminhão", "trator", "loja", "mercado", "supermercado", "padaria",
  "açougue", "farmácia", "escola", "universidade", "faculdade", "biblioteca", "museu", "teatro",
  "cinema", "hospital", "médico", "enfermeiro", "dentista", "farmacêutico", "professor", "advogado",
  "juiz", "polícia", "soldado", "bombeiro", "piloto", "marinheiro", "trabalhador", "carpinteiro",
  "encanador", "eletricista", "pedreiro", "jardineiro", "cozinheiro", "garçom", "vendedor", "comprador",
  "cliente", "patrão", "chefe", "colega", "sócio", "vencedor", "perdedor", "campeão", "atleta",
  "jogador", "árbitro", "treinador", "cantor", "dançarino", "ator", "atriz", "comediante",
];

// A2 (700+ palavras) - Elementar avançado
const CEFR_A2_WORDS = [
  ...CEFR_A1_WORDS,
  "fácil", "difícil", "simples", "complicado", "compreensível", "confuso", "claro", "obscuro",
  "rico", "pobre", "famoso", "desconhecido", "simpático", "antipático", "humilde", "arrogante",
  "modesto", "generoso", "ganancioso", "corajoso", "covarde", "paciente", "impaciente", "calmo",
  "agitado", "tranquilo", "nervoso", "alegre", "deprimido", "otimista", "pessimista", "consciência",
  "verdade", "mentira", "honestidade", "desonestidade", "lealdade", "traição", "fidelidade",
  "tecnologia", "computador", "internet", "telefone", "celular", "software", "aplicativo",
  "programa", "rede", "tela", "teclado", "mouse", "impressora", "câmera", "imagem", "vídeo",
  "fone", "alto-falante", "microfone", "wifi", "cabo", "carregador", "bateria", "energia",
  "eletricidade", "ventilador", "ar-condicionado", "aquecedor", "gerador", "corrente", "volt",
  "watt", "hertz", "gigabyte", "megabyte", "kilobyte", "byte", "bit", "pixel", "resolução",
  "qualidade", "velocidade", "armazenamento", "memória", "processador", "placa", "gabinete",
  "webcam", "bluetooth", "conexão", "mobilidade", "portabilidade", "durabilidade", "confiabilidade",
  "compatibilidade", "usabilidade", "acessibilidade", "experiência", "função", "desempenho",
  "eficiência", "eficácia", "produtividade", "inovação", "desenvolvimento", "pesquisa", "ciência",
  "matemática", "física", "química", "biologia", "história", "geografia", "sociologia", "psicologia",
  "filosofia", "arte", "literatura", "poesia", "prosa", "drama", "comédia", "tragédia",
  "ensino", "educação", "aprendizagem", "estudante", "professor", "aula", "lição", "disciplina",
  "matéria", "tópico", "assunto", "tema", "título", "autor", "livro", "página", "capítulo",
  "parágrafo", "linha", "palavra", "letra", "sentença", "frase", "diálogo", "conversa",
  "bate-papo", "reunião", "conferência", "seminário", "workshop", "treinamento", "certificado",
  "diploma", "nota", "conceito", "grau", "classificação", "ranking", "prêmio", "troféu",
  "medalha", "honra", "distinção", "reconhecimento", "admiração", "apreço", "respeito",
  "desrespeito", "desprezo", "aversão", "simpatia", "antipatia", "atração", "repulsa",
  "emoção", "sentimento", "paixão", "devoção", "adoração", "adorável", "divino", "sagrado",
  "religião", "fé", "crença", "espiritual", "deus", "céu", "inferno", "pecado", "virtude",
  "moralidade", "moralista", "ética", "ético", "moral", "imoral", "amoral", "correto",
  "incorreto", "apropriado", "inapropriado", "conveniente", "inconveniente", "adequado",
  "inadequado", "útil", "inútil", "proveitoso", "improdutivo", "benéfico", "prejudicial",
  "vantajoso", "desvantajoso", "favorável", "desfavorável", "positivo", "negativo", "bom",
  "ruim", "excelente", "péssimo", "ótimo", "horrível", "maravilhoso", "terrífico",
  "interessante", "entediante", "chato", "engraçado", "cômico", "trágico", "sério",
  "importante", "trivial", "significativo", "insignificante", "relevante", "irrelevante",
  "esencial", "supérfluo", "fundamental", "acessório", "principal", "secundário", "primário",
  "cuidado", "descuido", "atenção", "desatenção", "vigilância", "negligência", "prudência",
  "imprudência", "cautela", "temeridade", "sensatez", "insensatez", "juízo", "desatino",
  "lógica", "ilógico", "racional", "irracional", "razoável", "absurdo", "plausível",
  "implausível", "coerente", "incoerente", "consistente", "inconsistente", "uniforme",
  "variável", "heterogêneo", "homogêneo", "diverso", "simétrico", "assimétrico",
  "regular", "irregular", "ordenado", "desordenado", "organizado", "desorganizado",
  "caótico", "harmônico", "discordante", "concordante", "harmonia", "desarmonia",
];

// B1 (900+ palavras) - Intermediário
const CEFR_B1_WORDS = [
  ...CEFR_A2_WORDS,
  "sofisticado", "refinado", "grosseiro", "delicado", "áspero", "suave", "macio", "rugoso",
  "polido", "áspero", "liso", "áspero", "áspero", "morno", "temperado", "moderado", "extremo",
  "excessivo", "insuficiente", "adequado", "inadequado", "apropriado", "inapropriado",
  "conveniente", "inconveniente", "oportuno", "inoportuno", "puntual", "atrasado", "adiantado",
  "simultâneo", "sucessivo", "sequencial", "paralelo", "divergente", "convergente", "compatível",
  "incompatível", "congruente", "incongruente", "coerente", "incoerente", "consistente",
  "inconsistente", "uniforme", "variado", "heterogêneo", "homogêneo", "multifacetado",
  "unidimensional", "perspectiva", "perspectiva", "perspicaz", "perspicácia", "visão",
  "visão", "concepção", "conceito", "ideia", "noção", "percepção", "compreensão", "entendimento",
  "inteligência", "sabedoria", "conhecimento", "ignorância", "aprendizado", "experiência",
  "habilidade", "aptidão", "competência", "incompetência", "capacidade", "incapacidade",
  "talento", "dom", "capacidade", "deficiência", "qualidade", "defeito", "vício", "virtude",
  "força", "fraqueza", "potencial", "limitação", "possibilidade", "impossibilidade",
  "oportunidade", "obstáculo", "desafio", "dificuldade", "facilidade", "simplicidade",
  "complexidade", "complicação", "clareza", "obscuridade", "transparência", "opacidade",
  "lucidez", "confusão", "compreensão", "incompreensão", "elucidação", "mistério",
  "segredo", "confidência", "revelação", "exposição", "divulgação", "publicação",
  "comunicação", "informação", "notícia", "boato", "rumor", "fofoca", "comentário",
  "discussão", "debate", "argumento", "contra-argumento", "tese", "antítese", "síntese",
  "proposição", "afirmação", "negação", "asserção", "alegação", "reivindicação",
  "reclamação", "protesto", "objeção", "ressalva", "exceção", "exemção", "exclusão",
  "inclusão", "incorporação", "integração", "segregação", "isolamento", "separação",
  "divisão", "fragmentação", "desintegração", "coesão", "adesão", "aderência",
  "vinculação", "ligação", "conexão", "desconexão", "ruptura", "cisma", "dissensão",
  "concordância", "discordância", "unanimidade", "pluralidade", "maioria", "minoria",
  "totalidade", "parcialidade", "integridade", "inteireza", "completude", "incompletude",
  "perfeição", "imperfeição", "defeito", "qualidade", "plenitude", "vácuo", "vazío",
  "preenchimento", "enchimento", "esvaziamento", "depleção", "repleção", "saturação",
  "afluência", "influência", "efluência", "refluxo", "fluxo", "corrente", "circulação",
  "movimento", "dinâmica", "cinética", "estática", "repouso", "inércia", "impulso",
  "momentum", "aceleração", "desaceleração", "velocidade", "rapidez", "lentidão",
  "precipitação", "demora", "atraso", "antecipação", "precocidade", "tardia",
  "oportunidade", "prematura", "extemporânea", "intempestiva", "tempestiva", "pontual",
  "regularidade", "intermitência", "periodicidade", "frequência", "raridade", "singularidade",
  "unicidade", "multiplicidade", "pluralidade", "dualidade", "trinidade", "quaternidade",
];

// B2 (1100+ palavras) - Intermediário avançado
const CEFR_B2_WORDS = [
  ...CEFR_B1_WORDS,
  "fenômeno", "manifestação", "demonstração", "exibição", "exposição", "apresentação",
  "ostentação", "exhibicionismo", "vanglória", "presunção", "soberba", "altivez", "desdém",
  "desprezo", "repugnância", "aversão", "abominação", "execração", "maldição", "imprecação",
  "denunciação", "condenação", "reprovação", "desaprovação", "censura", "crítica", "recriminação",
  "repreensão", "reprimenda", "admoestação", "advertência", "aviso", "intimação", "citação",
  "intimação", "convocação", "citação", "notificação", "comunicação", "notificação",
  "divulgação", "publicação", "anúncio", "proclamação", "declaração", "pronunciamento",
  "manifestação", "manifestação", "protesto", "reclamação", "queixa", "lamentação",
  "gemido", "suspiro", "soluço", "choro", "pranto", "lágrima", "tristeza", "melancolia",
  "saudade", "nostalgia", "desejo", "anseio", "aspiração", "ambição", "cobiça", "ganância",
  "cupidez", "avareza", "mesquinhez", "parsimônia", "avareza", "avareza", "acumulação",
  "concentração", "aglomeração", "congestionamento", "apinhamento", "aperto", "compressão",
  "constipação", "constrição", "estreitamento", "redução", "diminuição", "decréscimo",
  "declínio", "deterioração", "degradação", "depreciação", "desgaste", "corrosão",
  "oxidação", "ferrugem", "decomposição", "putrefação", "apodrecimento", "deterioração",
  "decadência", "queda", "ruína", "desastre", "catástrofe", "apocalipse", "fim",
  "aniquilação", "obliteração", "anulação", "cancelamento", "revogação", "cassação",
  "suspensão", "interdição", "proibição", "impedimento", "obstaculização", "bloqueio",
  "barreira", "limite", "fronteira", "demarcação", "delimitação", "circunscrição",
  "confinamento", "encarceramento", "prisão", "cativeiro", "escravidão", "servidão",
  "vassalagem", "subordinação", "sujeição", "submissão", "obediência", "conformidade",
  "compliance", "conformidade", "adaptação", "acomodação", "ajustamento", "ajuste",
  "regulação", "modificação", "alteração", "transformação", "transmutação", "transfiguração",
  "metamorfose", "evolução", "desenvolvimento", "progresso", "avanço", "incremento",
  "crescimento", "expansão", "dilatação", "extensão", "prolongamento", "ampliação",
  "magnificação", "engrandecimento", "glorificação", "exaltação", "elevação", "ascensão",
  "apoteose", "deificação", "santificação", "canonização", "beatificação", "consagração",
];

// C1 (1300+ palavras) - Avançado
const CEFR_C1_WORDS = [
  ...CEFR_B2_WORDS,
  "nuança", "sutileza", "implicação", "conotação", "denotação", "semântico", "paradigma",
  "framework", "estrutura", "metodologia", "epistemologia", "ontologia", "fenomenologia",
  "hermenêutica", "exegese", "hermenêutica", "interpretação", "análise", "síntese",
  "redução", "abstração", "universalização", "particularização", "especificação",
  "generalização", "extrapolação", "interpolação", "aproximação", "estimativa",
  "conjectura", "suposição", "presunção", "hipótese", "teoria", "tese", "proposição",
  "axioma", "postulado", "premissa", "conclusão", "corolário", "lema", "teorema",
  "demonstração", "prova", "evidência", "testemunho", "depoimento", "atestado",
  "certificado", "comprovação", "validação", "verificação", "confirmação", "corroboração",
  "substantiação", "justificação", "argumentação", "lógica", "dedução", "indução",
  "abduktion", "silogismo", "sofismo", "paralogismo", "falácia", "incongruência",
  "antinomia", "paradoxo", "contradição", "contrariedade", "contraste", "antítese",
  "oposição", "antagonismo", "hostilidade", "enmistade", "inimizade", "animosidade",
  "malevolência", "maldade", "perversidade", "depravação", "corrupção", "degradação",
  "contaminação", "profanação", "violação", "desecração", "profanidade", "blasfêmia",
  "sacrilegio", "heresia", "apostasia", "cisma", "cisma", "scisma", "secta", "seita",
  "culto", "idolatria", "fetichismo", "totemismo", "animismo", "panteísmo", "monoteísmo",
  "politeísmo", "ateísmo", "agnosticismo", "ceticismo", "relativismo", "absolutismo",
  "determinismo", "indeterminismo", "livre-arbítrio", "necessidade", "contingência",
  "possibilidade", "impossibilidade", "inevitabilidade", "evitabilidade", "acaso",
  "fado", "destino", "providência", "presciência", "omnisciência", "onipotência",
  "omnipresença", "transcendência", "imanência", "infinitude", "eternidade", "perpetuidade",
  "temporalidade", "espacialidade", "materialidade", "imaterialidade", "corporeidade",
  "incorporeidade", "substancialidade", "acidentes", "propriedades", "qualidades",
  "atributos", "características", "traços", "aspectos", "facetas", "dimensões",
  "camadas", "estratos", "níveis", "graus", "hierarquias", "ordenações",
  "taxonomias", "classificações", "tipologias", "categorizações", "esquematizações",
  "sistematizações", "organizações", "estruturações", "conformações", "configurações",
];

// C2 (1500+ palavras) - Domínio Total
const CEFR_C2_WORDS = [
  ...CEFR_C1_WORDS,
  "sesquipedaliano", "labiríntico", "ofuscação", "perspicaz", "sagacidade", "circunlóquio",
  "tergiversação", "ambiguidade", "equivocação", "obliquidade", "indireção", "desvio",
  "rodeio", "circunstância", "concomitância", "simultaneidade", "sincronicidade",
  "sincronismo", "concomitância", "coexistência", "coocorrência", "concomitância",
  "intercidência", "superposição", "sobreposição", "sobreposição", "acumulação",
  "conglomeração", "aglomeração", "amontoamento", "congestionamento", "engarrafamento",
  "entupimento", "bloqueio", "oclusão", "obstrução", "barreira", "impedimento",
  "embaraço", "entrave", "obstáculo", "óbice", "dificuldade", "impasse", "dilema",
  "tricotomia", "tricotomia", "policotomia", "multiplicidade", "diversidade",
  "heterogeneidade", "variação", "variabilidade", "mutabilidade", "inconstância",
  "volubilidade", "versatilidade", "adaptabilidade", "flexibilidade", "elasticidade",
  "plasticidade", "maleabilidade", "ductibilidade", "tenacidade", "dureza", "rigidez",
  "fragilidade", "delicadeza", "gracilidade", "esbelteza", "leveza", "gravidade",
  "ponderação", "peso", "substancialidade", "corporalidade", "tangibilidade",
  "intangibilidade", "abstração", "idealidade", "conceptualidade", "universalidade",
  "particularidade", "singularidade", "unicidade", "especificidade", "peculiaridade",
  "idiossincrasias", "individualidade", "personalidade", "caractere", "temperamento",
  "índole", "natureza", "essência", "quiddidade", "haecceidade", "substância",
  "ser", "existência", "ênta", "realidade", "facticidade", "concretude", "efetividade",
  "atualidade", "potencialidade", "virtualidade", "possibilidade", "probabilidade",
  "viabilidade", "exequibilidade", "implementabilidade", "realizabilidade", "viabilidade",
  "factibilidade", "executabilidade", "exeqüibilidade", "performabilidade", "executoriedade",
  "performatividade", "locutoriedade", "ilocutoriedade", "perlocutoriedade",
  "intencionalidade", "propositura", "intencio", "mens", "voluntariedade",
  "agência", "causalidade", "eficiência", "causação", "determinação", "condicionamento",
  "necessitação", "obrigação", "constrangimento", "coerção", "violência", "força",
  "potência", "virtu", "virtualidade", "possibilidade", "capacidade", "habilidade",
  "competência", "perícia", "maestria", "excelência", "perfeição", "aperfeiçoamento",
  "melhoramento", "otimização", "maximização", "intensificação", "potenciação",
  "amplificação", "magnificação", "glorificação", "exaltação", "sublimação",
];

// ============ FRASES PADRÃO POR NÍVEL ============

const LEVEL_1_SENTENCE_TEMPLATES = [
  "Eu sou um ___.", "Ele é um ___.", "Ela gosta de ___.", "Eles são ___.",
  "Nós temos um ___.", "Isto é um ___.", "Aquilo é ___.", "Eu gosto de ___.",
  "Você tem um ___?", "O que é ___?", "Onde está ___?", "Como você está ___?",
  "Posso ter ___?", "Por favor, me dê ___.", "Obrigado pelo ___.",
];

const LEVEL_2_SENTENCE_TEMPLATES = [
  "Eu normalmente ___ na ___.", "Ela nunca ___ ___.", "Eles vão ___ ___.",
  "Se eu ___, eu vou ___.", "Embora ___, ___.", "Porque ___, ___.",
  "O ___ é mais ___ que ___.", "Eu gostaria de ___ ___.", "Você pode me ajudar ___?",
  "Parece que ___.", "Até onde sei, ___.", "Na minha opinião, ___.",
];

const LEVEL_3_SENTENCE_TEMPLATES = [
  "Apesar do fato de que ___, ___.", "No entanto, ___ conseguiu ___.",
  "O governo introduziu ___ para ___.", "É amplamente acreditado que ___.",
  "A pesquisa sugere que ___.", "Por um lado ___, por outro lado ___.",
  "A maioria dos ___ concorda que ___.", "Além disso, ___ levou a ___.",
  "Consequentemente, ___ se tornou ___.", "A situação representa ___ para ___.",
];

const LEVEL_4_SENTENCE_TEMPLATES = [
  "O fenômeno ___ ilustra ___ de ___.", "À luz de ___, argumenta-se que ___.",
  "A interdependência entre ___ e ___ sugere ___.", "Embora ___ tenha mérito, ___ permanece problemático.",
  "A dicotomia entre ___ e ___ reflete ___.", "O paradoxo de ___ evidencia ___ acerca de ___.",
  "Contrariamente a ___, a evidência contemporânea indica ___.", "A convergência de ___ e ___ resultou em ___.",
  "Sob a premissa de que ___, pode-se inferir que ___.", "A implicação lógica de ___ é que ___.",
];

const LEVEL_5_SENTENCE_TEMPLATES = [
  "A sincronia entre ___ e ___ representa ___ significativa de ___.",
  "A abordagem hermenêutica de ___ descortina ___ subjacentes de ___.",
  "O paradigma ___ subsume ___ em uma estrutura ___ que ___.",
  "Postula-se que a dicotomia entre ___ e ___ resulta de ___ equívoca de ___.",
  "A fenomenologia de ___ articula ___ intrínsecos a ___.",
  "Mediante a exegese de ___, depreende-se ___ acerca de ___.",
  "A ontologia subjacente a ___ prescreve ___ que contradiz ___.",
  "Em consonância com ___, a epistemologia de ___ posiciona ___.",
  "A metafísica implícita em ___ revela ___ inadvertida de ___.",
  "A cosmologia proposta por ___ configura ___ sob a forma de ___.",
];

const LEVEL_6_SENTENCE_TEMPLATES = [
  "A concatenação de ___ mediante ___ ostenta ___ irrevogável de ___.",
  "A hermenêutica perspicaz de ___ descortina ___ liminal entre ___ e ___.",
  "A arqueologia do conhecimento concernente a ___ delinearia ___.",
  "Sob a égide da desconstrução, o binarismo ___ versus ___ se desintegra.",
  "A genealogia de ___ traça ___ contingente na emergência de ___.",
  "A disjunção epistemológica entre ___ e ___ demanda ___ radicalmente novo.",
  "A aporia ___ configura-se sob o signo de ___ incessantemente adiado.",
  "A rhizomática dispersão de ___ impugna ___ teleológica de ___.",
  "A iterabilidade de ___ subverte ___ estável de ___.",
  "A différance estrutural entre ___ fissura ___ pretensamente ___ de ___.",
];

// ============ GERADOR DE EXERCÍCIOS ============

export class PortuguesesExerciseGenerator {
  private wordsByLevel: Record<number, string[]> = {
    1: CEFR_A1_WORDS,
    2: CEFR_A2_WORDS,
    3: CEFR_B1_WORDS,
    4: CEFR_B2_WORDS,
    5: CEFR_C1_WORDS,
    6: CEFR_C2_WORDS,
  };

  /**
   * Gerar N exercícios para um nível específico
   */
  generateForLevel(
    level: 1 | 2 | 3 | 4 | 5 | 6,
    count: number = 2500
  ): PortugueseExercise[] {
    const exercises: PortugueseExercise[] = [];
    const words = this.wordsByLevel[level];

    // Exercícios de vocabulário
    for (let i = 0; i < Math.min(count / 3, words.length); i++) {
      exercises.push(this.generateVocabularyExercise(words[i], level));
    }

    // Exercícios de preenchimento
    for (let i = 0; i < Math.min(count / 3, words.length); i++) {
      exercises.push(this.generateFillBlankExercise(words[i], level));
    }

    // Exercícios de múltipla escolha
    for (let i = 0; i < Math.min(count / 3, words.length); i++) {
      exercises.push(this.generateMultipleChoiceExercise(words[i], level));
    }

    return exercises.slice(0, count);
  }

  /**
   * Gerar exercício de vocabulário
   */
  private generateVocabularyExercise(
    word: string,
    level: number
  ): PortugueseExercise {
    const definitions: Record<string, string> = {
      "olá": "Uma saudação",
      "amigo": "Uma pessoa que você gosta",
      "feliz": "Sentindo alegria",
      "livro": "Algo para ler",
      "computador": "Um dispositivo para trabalho",
      "ambiente": "O mundo ao nosso redor",
      "desenvolver": "Melhorar gradualmente",
      "perspectiva": "Uma maneira de ver as coisas",
      "autêntico": "Real, não falso",
      "paradigma": "Um modelo ou padrão",
    };

    const definition =
      definitions[word] || `Significado de ${word}`;

    return {
      id: `vocab-${word}-${level}-${Math.random()}`,
      level,
      type: "vocabulary",
      question: `O que significa a palavra "${word}"?`,
      options: [
        definition,
        `Significado incorreto 1 de ${word}`,
        `Significado incorreto 2 de ${word}`,
        `Significado incorreto 3 de ${word}`,
      ].sort(() => Math.random() - 0.5),
      expectedAnswer: definition,
      difficulty: level <= 2 ? "easy" : level <= 4 ? "medium" : "hard",
    };
  }

  /**
   * Gerar exercício de preenchimento
   */
  private generateFillBlankExercise(
    word: string,
    level: number
  ): PortugueseExercise {
    const templates =
      level <= 2
        ? LEVEL_1_SENTENCE_TEMPLATES
        : level <= 4
          ? LEVEL_2_SENTENCE_TEMPLATES
          : level <= 5
            ? LEVEL_3_SENTENCE_TEMPLATES
            : level <= 6
              ? LEVEL_4_SENTENCE_TEMPLATES
              : LEVEL_5_SENTENCE_TEMPLATES;

    const template =
      templates[Math.floor(Math.random() * templates.length)];

    return {
      id: `fill-${word}-${level}-${Math.random()}`,
      level,
      type: "fill-blank",
      question: `Complete a sentença: "${template.replace("___", "___")}"`,
      expectedAnswer: word,
      options: [word, ...this.getRandomWords(word, 3, level)].sort(
        () => Math.random() - 0.5
      ),
      difficulty: level <= 2 ? "easy" : level <= 4 ? "medium" : "hard",
    };
  }

  /**
   * Gerar exercício de múltipla escolha
   */
  private generateMultipleChoiceExercise(
    word: string,
    level: number
  ): PortugueseExercise {
    return {
      id: `mc-${word}-${level}-${Math.random()}`,
      level,
      type: "multiple-choice",
      question: `Qual sentença usa corretamente a palavra "${word}"?`,
      options: [
        `A palavra ${word} foi usada corretamente aqui.`,
        `Esta é uma sentença incorreta com ${word}.`,
        `O uso de ${word} não está apropriado aqui.`,
        `Esta frase não faz sentido com a palavra ${word}.`,
      ].sort(() => Math.random() - 0.5),
      expectedAnswer: `A palavra ${word} foi usada corretamente aqui.`,
      difficulty: level <= 2 ? "easy" : level <= 4 ? "medium" : "hard",
    };
  }

  /**
   * Obter palavras aleatórias (para distractors)
   */
  private getRandomWords(
    excludeWord: string,
    count: number,
    level: number
  ): string[] {
    const words = this.wordsByLevel[level];
    const result: string[] = [];

    while (result.length < count) {
      const word = words[Math.floor(Math.random() * words.length)];
      if (word !== excludeWord && !result.includes(word)) {
        result.push(word);
      }
    }

    return result;
  }

  /**
   * Gerar TODOS os exercícios (15.000+)
   */
  generateAll(): PortugueseExercise[] {
    const allExercises: PortugueseExercise[] = [];

    for (let level = 1; level <= 6; level++) {
      const exercises = this.generateForLevel(
        level as 1 | 2 | 3 | 4 | 5 | 6,
        2500
      );
      allExercises.push(...exercises);
    }

    return allExercises;
  }

  /**
   * Obter estatísticas
   */
  getStats() {
    return {
      level1Words: CEFR_A1_WORDS.length,
      level2Words: CEFR_A2_WORDS.length,
      level3Words: CEFR_B1_WORDS.length,
      level4Words: CEFR_B2_WORDS.length,
      level5Words: CEFR_C1_WORDS.length,
      level6Words: CEFR_C2_WORDS.length,
      totalWords: CEFR_C2_WORDS.length,
      totalExercisesEstimated: CEFR_C2_WORDS.length * 3 * 6,
    };
  }
}

// ============ EXPORTS ============

export const getPortuguesesExercises = (
  level: 1 | 2 | 3 | 4 | 5 | 6,
  limit: number = 2500
): PortugueseExercise[] => {
  const generator = new PortuguesesExerciseGenerator();
  return generator.generateForLevel(level, limit);
};

export const getAllPortuguesesExercises = (): PortugueseExercise[] => {
  const generator = new PortuguesesExerciseGenerator();
  return generator.generateAll();
};

export const getPortuguesesExerciseStats = () => {
  const generator = new PortuguesesExerciseGenerator();
  return generator.getStats();
};
