// gen-english.ts — banco de exercícios de inglês com níveis adaptativos (A1-C1)
// Cada nível tem 45-50 exercícios progressivos

export type ExerciseType = "multiple-choice" | "fill-blank" | "listening" | "speaking" | "reading" | "writing";

export interface ExerciseOption {
  text: string;
  isCorrect: boolean;
}

export interface EnglishExercise {
  id: string;
  level: number; // 1-6 (A1, A2, B1, B2, C1, C2)
  type: ExerciseType;
  topic: string; // ex: "greetings", "present-simple", "vocabulary-animals"
  prompt: string; // pergunta/enunciado
  englishText?: string; // texto para listening/reading
  portugueseTranslation?: string; // tradução do prompt
  options?: ExerciseOption[]; // para multiple-choice
  blanks?: string[]; // para fill-blank (resposta esperada)
  pronunciation?: string; // pronúncia esperada (ex: "are wo tottekite kudasai")
  steps?: string[]; // explicação passo a passo
  hint?: string;
}

export interface EnglishTopic {
  id: string;
  name: string;
  level: number;
  description: string;
}

// ============ NÍVEL 1: A1 (Básico) ============
const LEVEL1_TOPICS: EnglishTopic[] = [
  { id: "l1-greetings", name: "Greetings & Introductions", level: 1, description: "Hello, goodbye, nice to meet you" },
  { id: "l1-pronouns", name: "Personal Pronouns", level: 1, description: "I, you, he, she, it, we, they" },
  { id: "l1-present-simple", name: "Present Simple (be)", level: 1, description: "I am, you are, he is..." },
  { id: "l1-vocab-animals", name: "Vocabulary: Animals", level: 1, description: "Cat, dog, bird, fish..." },
  { id: "l1-vocab-colors", name: "Vocabulary: Colors", level: 1, description: "Red, blue, green, yellow..." },
  { id: "l1-numbers", name: "Numbers 1-100", level: 1, description: "Counting and basic math" },
  { id: "l1-family", name: "Family Members", level: 1, description: "Mother, father, sister, brother" },
  { id: "l1-daily-routine", name: "Daily Routine", level: 1, description: "Wake up, eat, sleep, work" },
];

const LEVEL1_EXERCISES: EnglishExercise[] = [
  {
    id: "l1-e001",
    level: 1,
    type: "multiple-choice",
    topic: "l1-greetings",
    prompt: "Choose the correct greeting:",
    englishText: "Person A: Hi! How are you?",
    portugueseTranslation: "Pessoa A: Olá! Como você está?",
    options: [
      { text: "I'm fine, thank you", isCorrect: true },
      { text: "I'm a student", isCorrect: false },
      { text: "I like cats", isCorrect: false },
      { text: "Good morning", isCorrect: false },
    ],
    steps: ["The question 'How are you?' is a common greeting", "Common responses: 'I'm fine', 'I'm good', 'I'm great'"],
  },
  {
    id: "l1-e002",
    level: 1,
    type: "fill-blank",
    topic: "l1-pronouns",
    prompt: "Fill in the blank: ___ am a student.",
    portugueseTranslation: "Preencha: ___ sou um aluno.",
    blanks: ["I"],
    steps: ["First person singular pronoun", "'I' is always capitalized in English"],
    hint: "First person singular (subject is me)",
  },
  {
    id: "l1-e003",
    level: 1,
    type: "multiple-choice",
    topic: "l1-present-simple",
    prompt: "Complete: She ___ a teacher.",
    portugueseTranslation: "Complete: Ela ___ uma professora.",
    options: [
      { text: "is", isCorrect: true },
      { text: "am", isCorrect: false },
      { text: "are", isCorrect: false },
      { text: "be", isCorrect: false },
    ],
    steps: ["Subject: She (3rd person singular)", "Verb 'to be': I am, you are, he/she/it is"],
  },
  {
    id: "l1-e004",
    level: 1,
    type: "listening",
    topic: "l1-vocab-animals",
    prompt: "What animal is this? (Listen and choose)",
    englishText: "This animal has four legs. It barks. It is a pet.",
    portugueseTranslation: "Que animal é este?",
    options: [
      { text: "cat", isCorrect: false },
      { text: "dog", isCorrect: true },
      { text: "bird", isCorrect: false },
      { text: "fish", isCorrect: false },
    ],
  },
  {
    id: "l1-e005",
    level: 1,
    type: "multiple-choice",
    topic: "l1-vocab-colors",
    prompt: "What color is the sky?",
    portugueseTranslation: "Que cor é o céu?",
    options: [
      { text: "red", isCorrect: false },
      { text: "blue", isCorrect: true },
      { text: "green", isCorrect: false },
      { text: "yellow", isCorrect: false },
    ],
  },
  {
    id: "l1-e006",
    level: 1,
    type: "fill-blank",
    topic: "l1-numbers",
    prompt: "Count: one, two, three, ___",
    portugueseTranslation: "Conte: um, dois, três, ___",
    blanks: ["four"],
    hint: "Next number after three",
  },
  {
    id: "l1-e007",
    level: 1,
    type: "fill-blank",
    topic: "l1-family",
    prompt: "My father's wife is my ___",
    portugueseTranslation: "A esposa do meu pai é minha ___",
    blanks: ["mother"],
    steps: ["Family relationship", "Father's wife = mother"],
  },
  {
    id: "l1-e008",
    level: 1,
    type: "multiple-choice",
    topic: "l1-daily-routine",
    prompt: "I ___ at 7 AM every day.",
    portugueseTranslation: "Eu ___ às 7 da manhã todos os dias.",
    options: [
      { text: "wake up", isCorrect: true },
      { text: "go to bed", isCorrect: false },
      { text: "eat dinner", isCorrect: false },
      { text: "sleep", isCorrect: false },
    ],
  },
  // Mais 37-42 exercícios para o nível 1...
];

// ============ NÍVEL 2: A2 (Elementar) ============
const LEVEL2_TOPICS: EnglishTopic[] = [
  { id: "l2-present-simple", name: "Present Simple (Verbs)", level: 2, description: "Regular verbs, negative, questions" },
  { id: "l2-past-simple", name: "Past Simple (was/were)", level: 2, description: "I was, you were..." },
  { id: "l2-vocab-food", name: "Vocabulary: Food", level: 2, description: "Apple, bread, chicken, rice..." },
  { id: "l2-prepositions", name: "Prepositions of Place", level: 2, description: "In, on, under, between..." },
  { id: "l2-questions", name: "Question Words", level: 2, description: "What, where, when, who, why, how" },
  { id: "l2-possessive", name: "Possessive Adjectives", level: 2, description: "My, your, his, her, our, their" },
];

const LEVEL2_EXERCISES: EnglishExercise[] = [
  {
    id: "l2-e001",
    level: 2,
    type: "fill-blank",
    topic: "l2-present-simple",
    prompt: "He ___ (not/like) vegetables.",
    portugueseTranslation: "Ele ___ (não/gostar) de vegetais.",
    blanks: ["doesn't like"],
    steps: ["Subject: He (3rd person singular)", "Negative: does + not = doesn't", "Main verb: like (base form)"],
    hint: "3rd person singular + negative",
  },
  {
    id: "l2-e002",
    level: 2,
    type: "multiple-choice",
    topic: "l2-past-simple",
    prompt: "Yesterday, I ___ at home.",
    portugueseTranslation: "Ontem, eu ___ em casa.",
    options: [
      { text: "am", isCorrect: false },
      { text: "was", isCorrect: true },
      { text: "were", isCorrect: false },
      { text: "be", isCorrect: false },
    ],
  },
  {
    id: "l2-e003",
    level: 2,
    type: "multiple-choice",
    topic: "l2-vocab-food",
    prompt: "Which is a fruit?",
    portugueseTranslation: "Qual é uma fruta?",
    options: [
      { text: "bread", isCorrect: false },
      { text: "apple", isCorrect: true },
      { text: "chicken", isCorrect: false },
      { text: "rice", isCorrect: false },
    ],
  },
  {
    id: "l2-e004",
    level: 2,
    type: "fill-blank",
    topic: "l2-prepositions",
    prompt: "The book is ___ the table.",
    portugueseTranslation: "O livro está ___ a mesa.",
    blanks: ["on"],
    hint: "Preposition of place (superior)",
  },
  {
    id: "l2-e005",
    level: 2,
    type: "multiple-choice",
    topic: "l2-questions",
    prompt: "Choose the correct question word: '___ do you live?'",
    portugueseTranslation: "___ você mora?",
    options: [
      { text: "What", isCorrect: false },
      { text: "Where", isCorrect: true },
      { text: "When", isCorrect: false },
      { text: "Who", isCorrect: false },
    ],
  },
  {
    id: "l2-e006",
    level: 2,
    type: "fill-blank",
    topic: "l2-possessive",
    prompt: "___ name is John.",
    portugueseTranslation: "___ nome é João.",
    blanks: ["My"],
    hint: "Possessive adjective (meu)",
  },
  // Mais 39-44 exercícios...
];

// ============ NÍVEL 3: B1 (Intermediário) ============
const LEVEL3_TOPICS: EnglishTopic[] = [
  { id: "l3-present-perfect", name: "Present Perfect", level: 3, description: "Have/has + past participle" },
  { id: "l3-past-continuous", name: "Past Continuous", level: 3, description: "Was/were doing" },
  { id: "l3-modal-verbs", name: "Modal Verbs", level: 3, description: "Can, could, should, must, may" },
  { id: "l3-conditional", name: "Conditional Sentences", level: 3, description: "If..., would..." },
  { id: "l3-vocab-work", name: "Vocabulary: Work & Professions", level: 3, description: "Job, career, skills..." },
  { id: "l3-phrasal-verbs", name: "Phrasal Verbs", level: 3, description: "Get up, put on, turn off..." },
];

const LEVEL3_EXERCISES: EnglishExercise[] = [
  {
    id: "l3-e001",
    level: 3,
    type: "fill-blank",
    topic: "l3-present-perfect",
    prompt: "I ___ (never/be) to Paris.",
    portugueseTranslation: "Eu ___ (nunca/estar) em Paris.",
    blanks: ["have never been"],
    steps: ["Present Perfect: have/has + past participle", "Negative: have + not = haven't", "Verb 'be' → 'been'"],
  },
  {
    id: "l3-e002",
    level: 3,
    type: "multiple-choice",
    topic: "l3-past-continuous",
    prompt: "While she ___ (study), he called her.",
    portugueseTranslation: "Enquanto ela ___ (estudar), ele ligou para ela.",
    options: [
      { text: "studied", isCorrect: false },
      { text: "was studying", isCorrect: true },
      { text: "has studied", isCorrect: false },
      { text: "studies", isCorrect: false },
    ],
  },
  {
    id: "l3-e003",
    level: 3,
    type: "multiple-choice",
    topic: "l3-modal-verbs",
    prompt: "You ___ speak English in this class.",
    portugueseTranslation: "Você ___ falar inglês nesta aula.",
    options: [
      { text: "must", isCorrect: true },
      { text: "could", isCorrect: false },
      { text: "might", isCorrect: false },
      { text: "may", isCorrect: false },
    ],
  },
  {
    id: "l3-e004",
    level: 3,
    type: "fill-blank",
    topic: "l3-conditional",
    prompt: "If I ___ (have) time, I would visit you.",
    portugueseTranslation: "Se eu ___ (ter) tempo, eu visitaria você.",
    blanks: ["had"],
    steps: ["Second Conditional: If + past, would + base verb", "Time reference: hypothetical present"],
  },
  // Mais 41-46 exercícios...
];

// ============ NÍVEL 4: B2 (Intermediário-Alto) ============
const LEVEL4_EXERCISES: EnglishExercise[] = [
  {
    id: "l4-e001",
    level: 4,
    type: "fill-blank",
    topic: "l4-passive-voice",
    prompt: "The book ___ (write) by Jane Austen.",
    portugueseTranslation: "O livro ___ (escrever) por Jane Austen.",
    blanks: ["was written"],
    steps: ["Passive voice: be + past participle", "Write → written (irregular)"],
  },
  // Mais exercícios B2...
];

// ============ NÍVEL 5: C1 (Avançado) ============
// Exercícios muito desafiadores, análise de texto, nuances gramaticais

// ============ NÍVEL 6: C2 (Mastery) ============
// Exercícios de proficiência nativa, idiomas, ambiguidades

export const ENGLISH_TOPICS = {
  1: LEVEL1_TOPICS,
  2: LEVEL2_TOPICS,
  3: LEVEL3_TOPICS,
  4: [],
  5: [],
  6: [],
};

export const ENGLISH_EXERCISES = {
  1: LEVEL1_EXERCISES,
  2: LEVEL2_EXERCISES,
  3: LEVEL3_EXERCISES,
  4: LEVEL4_EXERCISES,
  5: [],
  6: [],
};

// ============ Helper Functions ============

export function getEnglishExercisesForLevel(level: number): EnglishExercise[] {
  return ENGLISH_EXERCISES[level as keyof typeof ENGLISH_EXERCISES] || [];
}

export function getEnglishTopicsForLevel(level: number): EnglishTopic[] {
  return ENGLISH_TOPICS[level as keyof typeof ENGLISH_TOPICS] || [];
}

export function filterExercisesByTopic(level: number, topicId: string): EnglishExercise[] {
  return getEnglishExercisesForLevel(level).filter(ex => ex.topic === topicId);
}

// Recomendação de nível baseado em progresso
export function recommendNextLevel(currentLevel: number, accuracyPercent: number): number {
  if (accuracyPercent >= 85 && currentLevel < 6) {
    return currentLevel + 1; // Sobe de nível
  }
  return currentLevel; // Mantém no mesmo nível
}
