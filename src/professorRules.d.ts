// Tipos do módulo CommonJS `professorRules.js`, compartilhado entre o app (TS) e
// o servidor (JS): as regras de série/idade precisam ser as MESMAS nos dois lados.

export interface TopicExample {
  prompt: string;
  answer: string;
  choices: string[];
  steps: string[];
}

export interface TopicRule {
  topic: string;
  grade: number;
  kind: string;
  allowsVariables: boolean;
  allowsDecimals: boolean;
  allowsFractions: boolean;
  allowsNegatives: boolean;
  /** magnitude máxima permitida por nível [1, 2, 3] */
  numberCap: [number, number, number];
  guidance: string;
  example: TopicExample;
}

export interface TopicDescription extends TopicRule {
  key: string;
  topicIndex: number;
  typicalAge: number;
  gradeLabel: string;
  level: number;
  tier: 1 | 2 | 3;
  tierName: string;
  /** cap do nível pedido, já resolvido */
  numberCapForLevel: number;
  numberMax: number;
  numberRange: string;
  /** proibições do tópico, já em texto pronto para o prompt do LLM */
  forbid: string[];
  promptGuidance: string;
}

export interface Verdict {
  ok: boolean;
  reason?: string;
}

export const TOPIC_RULES: Record<string, TopicRule>;
export function typicalAgeFor(grade: number): number;
export function maxLevelForAge(age: number, grade: number): number;
export function numberCapFor(grade: number, level: number): number;
export function validateExercise(
  ex: { prompt?: unknown; answer?: unknown; choices?: unknown; steps?: unknown },
  grade: number,
  topicIndex: number,
  level: number,
): Verdict;
export function describeTopic(grade: number, topicIndex: number, level?: number): TopicDescription;
