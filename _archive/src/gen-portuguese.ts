// gen-portuguese.ts — banco de exercícios de português com níveis adaptativos (A1-C1)
// Foco em escrita, leitura, compreensão e redação

export type ExerciseType = "multiple-choice" | "fill-blank" | "listening" | "reading" | "writing" | "comprehension";

export interface ExerciseOption {
  text: string;
  isCorrect: boolean;
}

export interface PortugueseExercise {
  id: string;
  level: number; // 1-6 (A1, A2, B1, B2, C1, C2)
  type: ExerciseType;
  topic: string;
  prompt: string;
  portugueseText?: string; // texto para leitura/compreensão
  options?: ExerciseOption[];
  correctAnswer?: string; // resposta esperada
  steps?: string[];
  hint?: string;
}

export interface PortugueseTopic {
  id: string;
  name: string;
  level: number;
  description: string;
}

// ============ NÍVEL 1: A1 (Básico) ============
const LEVEL1_TOPICS: PortugueseTopic[] = [
  { id: "l1-alphabet", name: "Alfabeto e Pronúncia", level: 1, description: "Letras, sons básicos" },
  { id: "l1-greetings", name: "Saudações e Apresentações", level: 1, description: "Olá, tudo bem?, me chamo..." },
  { id: "l1-pronouns", name: "Pronomes Pessoais", level: 1, description: "Eu, você, ele, ela, nós, eles" },
  { id: "l1-verb-be", name: "Verbo Ser/Estar", level: 1, description: "Eu sou, você é, ele está..." },
  { id: "l1-vocab-colors", name: "Vocabulário: Cores", level: 1, description: "Vermelho, azul, verde..." },
  { id: "l1-vocab-numbers", name: "Números e Contagem", level: 1, description: "Um, dois, três..." },
  { id: "l1-family", name: "Família", level: 1, description: "Pai, mãe, irmão, irmã..." },
  { id: "l1-articles", name: "Artigos (o, a, os, as)", level: 1, description: "Artigos definidos e indefinidos" },
];

const LEVEL1_EXERCISES: PortugueseExercise[] = [
  {
    id: "l1-e001",
    level: 1,
    type: "multiple-choice",
    topic: "l1-greetings",
    prompt: "Como você responde quando alguém diz 'Olá, como você está?'",
    options: [
      { text: "Tudo bem, obrigado", isCorrect: true },
      { text: "Eu gosto de gatos", isCorrect: false },
      { text: "São três horas", isCorrect: false },
      { text: "Isso é azul", isCorrect: false },
    ],
    steps: ["Essa é uma saudação comum", "Respostas típicas: 'Tudo bem', 'Ótimo', 'Assim assim'"],
  },
  {
    id: "l1-e002",
    level: 1,
    type: "fill-blank",
    topic: "l1-pronouns",
    prompt: "Complete: ___ sou um aluno.",
    correctAnswer: "Eu",
    steps: ["Primeira pessoa singular", "Sempre maiúscula no início da frase"],
    hint: "Primeira pessoa",
  },
  {
    id: "l1-e003",
    level: 1,
    type: "multiple-choice",
    topic: "l1-verb-be",
    prompt: "Complete: Ela ___ uma professora.",
    options: [
      { text: "é", isCorrect: true },
      { text: "sou", isCorrect: false },
      { text: "são", isCorrect: false },
      { text: "estou", isCorrect: false },
    ],
    steps: ["Sujeito: Ela (3ª pessoa singular)", "Verbo 'ser': eu sou, você é, ele/ela é"],
  },
  {
    id: "l1-e004",
    level: 1,
    type: "fill-blank",
    topic: "l1-vocab-colors",
    prompt: "A grama é ___.",
    correctAnswer: "verde",
    hint: "Cor da natureza",
  },
  {
    id: "l1-e005",
    level: 1,
    type: "multiple-choice",
    topic: "l1-vocab-numbers",
    prompt: "Quanto é 1 + 2?",
    options: [
      { text: "Dois", isCorrect: false },
      { text: "Três", isCorrect: true },
      { text: "Quatro", isCorrect: false },
      { text: "Um", isCorrect: false },
    ],
  },
  {
    id: "l1-e006",
    level: 1,
    type: "fill-blank",
    topic: "l1-family",
    prompt: "A esposa do meu pai é minha ___.",
    correctAnswer: "mãe",
    steps: ["Relação familiar", "Esposa do pai = mãe"],
  },
  {
    id: "l1-e007",
    level: 1,
    type: "multiple-choice",
    topic: "l1-articles",
    prompt: "Complete: ___ livro é azul.",
    options: [
      { text: "O", isCorrect: true },
      { text: "A", isCorrect: false },
      { text: "Um", isCorrect: false },
      { text: "Os", isCorrect: false },
    ],
    steps: ["'Livro' é masculino singular", "Artigo definido masculino singular: 'o'"],
  },
  // Mais 38-43 exercícios...
];

// ============ NÍVEL 2: A2 (Elementar) ============
const LEVEL2_TOPICS: PortugueseTopic[] = [
  { id: "l2-present-simple", name: "Presente do Indicativo", level: 2, description: "Verbos regulares em -ar, -er, -ir" },
  { id: "l2-past-simple", name: "Pretérito Perfeito", level: 2, description: "Eu falei, você comeu, ele foi" },
  { id: "l2-possessive", name: "Possessivos", level: 2, description: "Meu, seu, dele, dela, nosso, deles" },
  { id: "l2-vocab-food", name: "Vocabulário: Alimentos", level: 2, description: "Maçã, pão, frango, arroz" },
  { id: "l2-prepositions", name: "Preposições de Lugar", level: 2, description: "Em, sobre, debaixo, entre" },
  { id: "l2-questions", name: "Palavras Interrogativas", level: 2, description: "O quê, onde, quando, quem, por quê, como" },
];

const LEVEL2_EXERCISES: PortugueseExercise[] = [
  {
    id: "l2-e001",
    level: 2,
    type: "fill-blank",
    topic: "l2-present-simple",
    prompt: "Eu ___ (falar) português todos os dias.",
    correctAnswer: "falo",
    steps: ["Verbo regular em -ar", "Presente: eu falo, você fala, ele fala"],
  },
  {
    id: "l2-e002",
    level: 2,
    type: "multiple-choice",
    topic: "l2-past-simple",
    prompt: "Ontem, eu ___ um livro.",
    options: [
      { text: "li", isCorrect: true },
      { text: "leio", isCorrect: false },
      { text: "lerá", isCorrect: false },
      { text: "lia", isCorrect: false },
    ],
    steps: ["Pretérito perfeito", "Verbo ler: eu li, você leu, ele leu"],
  },
  {
    id: "l2-e003",
    level: 2,
    type: "fill-blank",
    topic: "l2-possessive",
    prompt: "___ casa é grande.",
    correctAnswer: "Minha",
    hint: "Possessivo feminino (casa é feminino)",
  },
  {
    id: "l2-e004",
    level: 2,
    type: "multiple-choice",
    topic: "l2-vocab-food",
    prompt: "Qual é uma fruta?",
    options: [
      { text: "Pão", isCorrect: false },
      { text: "Maçã", isCorrect: true },
      { text: "Frango", isCorrect: false },
      { text: "Arroz", isCorrect: false },
    ],
  },
  {
    id: "l2-e005",
    level: 2,
    type: "fill-blank",
    topic: "l2-prepositions",
    prompt: "O livro está ___ a mesa.",
    correctAnswer: "sobre",
    hint: "Preposição de lugar (superior)",
  },
  {
    id: "l2-e006",
    level: 2,
    type: "multiple-choice",
    topic: "l2-questions",
    prompt: "Complete a pergunta: '___ você mora?'",
    options: [
      { text: "O quê", isCorrect: false },
      { text: "Onde", isCorrect: true },
      { text: "Quando", isCorrect: false },
      { text: "Quem", isCorrect: false },
    ],
  },
  // Mais 39-44 exercícios...
];

// ============ NÍVEL 3: B1 (Intermediário) ============
const LEVEL3_TOPICS: PortugueseTopic[] = [
  { id: "l3-past-continuous", name: "Pretérito Imperfeito", level: 3, description: "Eu falava, você comia" },
  { id: "l3-present-perfect", name: "Pretérito Perfeito Composto", level: 3, description: "Tenho falado, tem comido" },
  { id: "l3-conditional", name: "Condicional", level: 3, description: "Eu falaria, você comeria" },
  { id: "l3-subjunctive", name: "Subjuntivo", level: 3, description: "Espero que você fale, é importante que você coma" },
  { id: "l3-vocab-work", name: "Vocabulário: Trabalho", level: 3, description: "Emprego, profissão, carreira" },
  { id: "l3-comprehension", name: "Compreensão de Leitura", level: 3, description: "Textos médios, interpretação" },
];

const LEVEL3_EXERCISES: PortugueseExercise[] = [
  {
    id: "l3-e001",
    level: 3,
    type: "fill-blank",
    topic: "l3-past-continuous",
    prompt: "Quando você chegou, eu ___ (estudar) português.",
    correctAnswer: "estava estudando",
    steps: ["Pretérito imperfeito + gerúndio", "Ação em progresso no passado"],
  },
  {
    id: "l3-e002",
    level: 3,
    type: "multiple-choice",
    topic: "l3-present-perfect",
    prompt: "Eu ___ (nunca/viajar) para a Europa.",
    options: [
      { text: "viajei", isCorrect: false },
      { text: "viajava", isCorrect: false },
      { text: "nunca tenho viajado", isCorrect: true },
      { text: "viajaria", isCorrect: false },
    ],
  },
  {
    id: "l3-e003",
    level: 3,
    type: "fill-blank",
    topic: "l3-conditional",
    prompt: "Se eu tivesse dinheiro, eu ___ (comprar) uma casa.",
    correctAnswer: "compraria",
    steps: ["Condicional simples", "Estrutura: se + pretérito imperfeito + condicional"],
  },
  {
    id: "l3-e004",
    level: 3,
    type: "multiple-choice",
    topic: "l3-subjunctive",
    prompt: "É importante que você ___ (falar) português com clareza.",
    options: [
      { text: "fala", isCorrect: false },
      { text: "fale", isCorrect: true },
      { text: "falar", isCorrect: false },
      { text: "falaria", isCorrect: false },
    ],
  },
  // Mais 41-46 exercícios...
];

// ============ NÍVEL 4: B2 (Intermediário-Alto) ============
const LEVEL4_EXERCISES: PortugueseExercise[] = [
  {
    id: "l4-e001",
    level: 4,
    type: "reading",
    topic: "l4-advanced-comprehension",
    prompt: "Leia o texto e responda a pergunta.",
    portugueseText: "O Portugal é um país europeu conhecido por sua história marítima e cultura rica. Durante a Idade do Ouro, Portugal explorou e colonizou territórios em todo o mundo. Hoje, é uma nação moderna, membro da União Europeia.",
    correctAnswer: "Durante a Idade do Ouro",
    steps: ["Compreensão de leitura", "Identifique a referência ao período de exploração"],
  },
  // Mais exercícios B2...
];

// ============ NÍVEL 5: C1 (Avançado) ============
// Redação, análise crítica, nuances linguísticas

// ============ NÍVEL 6: C2 (Maestria) ============
// Proficiência nativa, literatura, expressão idiomática sofisticada

export const PORTUGUESE_TOPICS = {
  1: LEVEL1_TOPICS,
  2: LEVEL2_TOPICS,
  3: LEVEL3_TOPICS,
  4: [],
  5: [],
  6: [],
};

export const PORTUGUESE_EXERCISES = {
  1: LEVEL1_EXERCISES,
  2: LEVEL2_EXERCISES,
  3: LEVEL3_EXERCISES,
  4: LEVEL4_EXERCISES,
  5: [],
  6: [],
};

export const getPortugueseExercisesForLevel = (level: number): PortugueseExercise[] =>
  PORTUGUESE_EXERCISES[level as keyof typeof PORTUGUESE_EXERCISES] || [];

export const getPortugueseTopicsForLevel = (level: number): PortugueseTopic[] =>
  PORTUGUESE_TOPICS[level as keyof typeof PORTUGUESE_TOPICS] || [];

export const filterPortugueseExercisesByTopic = (level: number, topicId: string): PortugueseExercise[] =>
  getPortugueseExercisesForLevel(level).filter(ex => ex.topic === topicId);

export const recommendNextPortugueseLevel = (currentLevel: number, accuracyPercent: number): number =>
  accuracyPercent >= 85 && currentLevel < 6 ? currentLevel + 1 : currentLevel;
