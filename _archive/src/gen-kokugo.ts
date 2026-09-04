// gen-kokugo.ts — banco de exercícios de Kokugo/Japonês com níveis adaptativos (JLPT N5-N1 + extra)
// Foco em hiragana, katakana, kanji, gramática e conversação

export type ExerciseType = "multiple-choice" | "fill-blank" | "hiragana" | "katakana" | "kanji" | "listening" | "speaking" | "reading";

export interface ExerciseOption {
  text: string;
  romaji?: string; // romanização
  isCorrect: boolean;
}

export interface KokugoExercise {
  id: string;
  level: number; // 1-6 (N5, N4, N3, N2, N1, Master)
  type: ExerciseType;
  topic: string;
  prompt: string; // em português
  japanese?: string; // em japonês (kanji/hiragana)
  romaji?: string; // romanização
  options?: ExerciseOption[];
  correctAnswer?: string;
  steps?: string[];
  hint?: string;
}

export interface KokugoTopic {
  id: string;
  name: string;
  level: number;
  description: string;
}

// ============ NÍVEL 1: JLPT N5 (Básico) ============
const LEVEL1_TOPICS: KokugoTopic[] = [
  { id: "l1-hiragana", name: "Hiragana", level: 1, description: "あ、い、う、え、お... (a-row, ka-row, etc)" },
  { id: "l1-katakana", name: "Katakana", level: 1, description: "ア、イ、ウ、エ、オ... (estrangeirismos)" },
  { id: "l1-greetings", name: "Saudações Básicas", level: 1, description: "おはよう、こんにちは、こんばんは" },
  { id: "l1-pronouns", name: "Pronomes Pessoais", level: 1, description: "わたし、あなた、彼、彼女" },
  { id: "l1-numbers", name: "Números e Contagem", level: 1, description: "1-10, contadores básicos" },
  { id: "l1-verb-be", name: "Verbo Ser: です・ます", level: 1, description: "Present polite form" },
  { id: "l1-family", name: "Membros da Família", level: 1, description: "父、母、兄、姉、弟、妹" },
  { id: "l1-food", name: "Alimentos Básicos", level: 1, description: "ご飯、パン、水、牛乳" },
];

const LEVEL1_EXERCISES: KokugoExercise[] = [
  {
    id: "l1-e001",
    level: 1,
    type: "hiragana",
    topic: "l1-hiragana",
    prompt: "Leia em voz alta: あ、い、う、え、お",
    romaji: "a, i, u, e, o",
    correctAnswer: "あいうえお",
    steps: ["A primeira fileira do hiragana", "Pronúncia: a, i, u, e, o"],
  },
  {
    id: "l1-e002",
    level: 1,
    type: "multiple-choice",
    topic: "l1-greetings",
    prompt: "Como dizer 'Olá' em japonês?",
    japanese: "こんにちは",
    options: [
      { text: "おはよう", romaji: "ohayou", isCorrect: false },
      { text: "こんにちは", romaji: "konnichiha", isCorrect: true },
      { text: "こんばんは", romaji: "konbanwa", isCorrect: false },
      { text: "おやすみなさい", romaji: "oyasuminasai", isCorrect: false },
    ],
    steps: ["こんにちは = bom dia/tarde", "Usado durante o dia"],
  },
  {
    id: "l1-e003",
    level: 1,
    type: "fill-blank",
    topic: "l1-pronouns",
    prompt: "私は ___ です。(Eu sou um aluno)",
    japanese: "わたしは ___です。",
    correctAnswer: "学生",
    romaji: "gakusei",
    hint: "Profissão/status: aluno",
  },
  {
    id: "l1-e004",
    level: 1,
    type: "multiple-choice",
    topic: "l1-numbers",
    prompt: "Quanto é 2 + 3?",
    options: [
      { text: "3（さん）", isCorrect: false },
      { text: "4（し）", isCorrect: false },
      { text: "5（ご）", isCorrect: true },
      { text: "6（ろく）", isCorrect: false },
    ],
  },
  {
    id: "l1-e005",
    level: 1,
    type: "fill-blank",
    topic: "l1-verb-be",
    prompt: "私の父は 医者 ___。(Meu pai é médico)",
    japanese: "わたしのちちは いしゃ ___。",
    correctAnswer: "です",
    steps: ["です = is (polite form)", "Forma cortês do presente"],
  },
  {
    id: "l1-e006",
    level: 1,
    type: "multiple-choice",
    topic: "l1-family",
    prompt: "Como chamar a mãe de alguém?",
    japanese: "お母さん",
    options: [
      { text: "父", romaji: "chichi", isCorrect: false },
      { text: "母", romaji: "haha", isCorrect: false },
      { text: "お母さん", romaji: "okasan", isCorrect: true },
      { text: "妹", romaji: "imouto", isCorrect: false },
    ],
  },
  // Mais 39-44 exercícios...
];

// ============ NÍVEL 2: JLPT N4 (Elementar) ============
const LEVEL2_TOPICS: KokugoTopic[] = [
  { id: "l2-kanji-basic", name: "Kanji Básico (80-100)", level: 2, description: "日、月、火、木、金、土、人、大、小" },
  { id: "l2-past-tense", name: "Pretérito: ~ました", level: 2, description: "Ações passadas" },
  { id: "l2-verb-action", name: "Verbos de Ação", level: 2, description: "食べる、飲む、見る、聞く、書く" },
  { id: "l2-adjectives", name: "Adjetivos i e na", level: 2, description: "大きい、小さい、美しい、きれい" },
  { id: "l2-particles", name: "Partículas: は、を、に、で", level: 2, description: "Topic, object, target, location" },
  { id: "l2-counting", name: "Contadores Avançados", level: 2, description: "~枚、~個、~冊、~匹" },
];

const LEVEL2_EXERCISES: KokugoExercise[] = [
  {
    id: "l2-e001",
    level: 2,
    type: "kanji",
    topic: "l2-kanji-basic",
    prompt: "Qual é o kanji para 'dia'?",
    options: [
      { text: "月", isCorrect: false },
      { text: "日", isCorrect: true },
      { text: "火", isCorrect: false },
      { text: "木", isCorrect: false },
    ],
    steps: ["日 = sun, day", "Radical: 日"],
  },
  {
    id: "l2-e002",
    level: 2,
    type: "fill-blank",
    topic: "l2-past-tense",
    prompt: "私は昨日、ご飯を ___ ました。(Ontem comi arroz)",
    japanese: "わたしはきょう、ご飯を ___ ました。",
    correctAnswer: "食べ",
    romaji: "tabete",
    steps: ["Pretérito: ~ました", "Verbo 食べる (comer) → 食べました"],
  },
  {
    id: "l2-e003",
    level: 2,
    type: "multiple-choice",
    topic: "l2-verb-action",
    prompt: "O que significa '見る'?",
    japanese: "見る",
    options: [
      { text: "Comer", isCorrect: false },
      { text: "Ver", isCorrect: true },
      { text: "Ouvir", isCorrect: false },
      { text: "Escrever", isCorrect: false },
    ],
  },
  {
    id: "l2-e004",
    level: 2,
    type: "fill-blank",
    topic: "l2-adjectives",
    prompt: "この犬は ___ です。(Este cachorro é grande)",
    japanese: "このいぬは ___ です。",
    correctAnswer: "大きい",
    romaji: "ookii",
    hint: "Adjetivo i",
  },
  {
    id: "l2-e005",
    level: 2,
    type: "multiple-choice",
    topic: "l2-particles",
    prompt: "Complete: 私___ 本を 読みました。(Eu li um livro)",
    japanese: "わたし ___ ほん を よみました。",
    options: [
      { text: "は", isCorrect: true },
      { text: "を", isCorrect: false },
      { text: "に", isCorrect: false },
      { text: "で", isCorrect: false },
    ],
    steps: ["は = topic marker", "Identifica o sujeito da frase"],
  },
  // Mais 40-45 exercícios...
];

// ============ NÍVEL 3: JLPT N3 (Intermediário) ============
const LEVEL3_TOPICS: KokugoTopic[] = [
  { id: "l3-kanji-intermediate", name: "Kanji Intermediário (200+)", level: 3, description: "学生、先生、学校、家、毎日" },
  { id: "l3-conditional", name: "Condicional: ~たら、~なら", level: 3, description: "If... then..." },
  { id: "l3-progressive", name: "Progressivo: ~ている", level: 3, description: "Ações em progresso/habituais" },
  { id: "l3-causative", name: "Causativo: ~させる", level: 3, description: "Fazer alguém fazer algo" },
  { id: "l3-passive", name: "Passivo: ~られる", level: 3, description: "Voz passiva" },
  { id: "l3-advanced-particles", name: "Partículas Avançadas", level: 3, description: "~について、~によって、~ために" },
];

const LEVEL3_EXERCISES: KokugoExercise[] = [
  {
    id: "l3-e001",
    level: 3,
    type: "fill-blank",
    topic: "l3-conditional",
    prompt: "もし、雨が ___ たら、家にいます。(Se chover, ficarei em casa)",
    japanese: "もし、あめが ___ たら、いえにいます。",
    correctAnswer: "降る",
    romaji: "furu",
    steps: ["Condicional: ~たら", "ふる (chover) + たら = se chover"],
  },
  {
    id: "l3-e002",
    level: 3,
    type: "multiple-choice",
    topic: "l3-progressive",
    prompt: "彼は今、何をしていますか？ (O que ele está fazendo agora?)",
    japanese: "かれはいま、なにをしていますか？",
    options: [
      { text: "本を読んでいます", romaji: "hon wo yonde imasu", isCorrect: true },
      { text: "本を読みました", romaji: "hon wo yomimashita", isCorrect: false },
      { text: "本を読みます", romaji: "hon wo yomimasu", isCorrect: false },
      { text: "本を読まない", romaji: "hon wo yomanai", isCorrect: false },
    ],
  },
  {
    id: "l3-e003",
    level: 3,
    type: "fill-blank",
    topic: "l3-passive",
    prompt: "この本は 田中さんに ___ ました。(Este livro foi escrito por Tanaka)",
    japanese: "このほんは たなかさんに ___ ました。",
    correctAnswer: "書かれ",
    romaji: "kakarete",
    steps: ["Voz passiva: 書く → 書かれる", "Past: 書かれました"],
  },
  // Mais 41-46 exercícios...
];

// ============ NÍVEL 4: JLPT N2 (Intermediário-Alto) ============
const LEVEL4_EXERCISES: KokugoExercise[] = [
  {
    id: "l4-e001",
    level: 4,
    type: "reading",
    topic: "l4-advanced-reading",
    prompt: "Leia e compreenda o texto:",
    japanese: "日本の文化は非常に豊かで、多くの人々が世界中で日本語を学んでいます。",
    steps: ["Compreensão de leitura avançada", "Identifique o tema principal"],
  },
  // Mais exercícios N2...
];

// ============ NÍVEL 5: JLPT N1 (Avançado) ============
// Textos complexos, nuances gramaticais sofisticadas

// ============ NÍVEL 6: Master (Proficiência Nativa) ============
// Literatura clássica, dialetos, expressões idiomáticas

export const KOKUGO_TOPICS = {
  1: LEVEL1_TOPICS,
  2: LEVEL2_TOPICS,
  3: LEVEL3_TOPICS,
  4: [],
  5: [],
  6: [],
};

export const KOKUGO_EXERCISES = {
  1: LEVEL1_EXERCISES,
  2: LEVEL2_EXERCISES,
  3: LEVEL3_EXERCISES,
  4: LEVEL4_EXERCISES,
  5: [],
  6: [],
};

export const getKokugoExercisesForLevel = (level: number): KokugoExercise[] =>
  KOKUGO_EXERCISES[level as keyof typeof KOKUGO_EXERCISES] || [];

export const getKokugoTopicsForLevel = (level: number): KokugoTopic[] =>
  KOKUGO_TOPICS[level as keyof typeof KOKUGO_TOPICS] || [];

export const filterKokugoExercisesByTopic = (level: number, topicId: string): KokugoExercise[] =>
  getKokugoExercisesForLevel(level).filter(ex => ex.topic === topicId);

export const recommendNextKokugoLevel = (currentLevel: number, accuracyPercent: number): number =>
  accuracyPercent >= 85 && currentLevel < 6 ? currentLevel + 1 : currentLevel;
