// professorBank.ts — banco determinístico de exercícios por série/tópico/nível.
//
// Este banco é a fonte que o aluno vê IMEDIATAMENTE: nesta máquina o phi-4 local
// roda a ~3,7 tokens/s (medido), ou seja ~1 min por exercício, então a IA alimenta
// um cache em background (server.js) e o banco cobre tudo o que falta na hora.
// Diferente do fallback antigo, aqui o exercício respeita série, tópico e nível —
// nunca uma equação do 1º grau para uma criança de 7 anos.

import { mulberry32 } from "./core";
import type { BankExercise, BankGen, Rnd } from "./bankTypes";
import { SHOU_GENERATORS } from "./bankShougakkou";
import { SEC_GENERATORS } from "./bankSecondary";
import { TOPIC_RULES, validateExercise } from "./professorRules.js";

const GENERATORS: Record<string, BankGen> = { ...SHOU_GENERATORS, ...SEC_GENERATORS };

export interface BankRequest {
  grade: number;
  topicIndex: number;
  level: number;
  count: number;
  /** presente = saída determinística (usado nos testes e no prefetch por tópico) */
  seed?: number;
  /** enunciados que já estão na sessão: o banco não os repete */
  exclude?: readonly string[];
}

/** enunciado normalizado, para comparar sem se perder em espaços e maiúsculas */
export const normPrompt = (p: string): string => p.replace(/\s+/g, " ").trim().toLowerCase();

export function bankTopicKey(grade: number, topicIndex: number): string {
  return `g${grade}t${topicIndex}`;
}

/** Usado em lockstep para série, tópico e tamanho do lote: entradas vêm do localStorage. */
function clampInt(value: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, Math.round(Number(value) || lo)));
}

/** Exemplo resolvido do descritor do tópico: rede de segurança sempre válida. */
function exampleFor(grade: number, topicIndex: number): BankExercise | null {
  const example = TOPIC_RULES[bankTopicKey(grade, topicIndex)]?.example;
  if (!example?.prompt || !Array.isArray(example.choices)) return null;
  return {
    prompt: example.prompt,
    answer: String(example.answer),
    choices: example.choices.map(String),
    steps: (example.steps ?? []).map(String),
  };
}

/**
 * Gera `count` exercícios válidos para (série, tópico, nível).
 * Cada item passa por `validateExercise`: o que o gerador produzir fora da faixa
 * da série é descartado em vez de chegar ao aluno.
 */
export function generateBankExercises(req: BankRequest): BankExercise[] {
  const grade = clampInt(req.grade, 1, 12);
  const topicIndex = clampInt(req.topicIndex, 0, 3);
  const level = Math.min(3, Math.max(1, Number(req.level) || 1));
  const count = clampInt(req.count, 1, 20);
  const out: BankExercise[] = [];
  const gen = GENERATORS[bankTopicKey(grade, topicIndex)];

  if (gen) {
    const rnd: Rnd = mulberry32(req.seed ?? ((Math.random() * 0xffffffff) >>> 0));
    const seen = new Set<string>();
    const excluded = new Set((req.exclude ?? []).map(normPrompt));
    const maxAttempts = count * 12;
    for (let attempt = 0; attempt < maxAttempts && out.length < count; attempt++) {
      let ex: BankExercise;
      try {
        ex = gen(rnd, level);
      } catch {
        continue; // gerador quebrado num caso de borda não derruba a lição
      }
      if (validateExercise(ex, grade, topicIndex, level).ok === false) continue;
      const key = `${ex.prompt.replace(/\s+/g, " ").trim().toLowerCase()}|${ex.answer}`;
      if (seen.has(key) || excluded.has(normPrompt(ex.prompt))) continue;
      seen.add(key);
      out.push(ex);
    }
  }

  // Sem variações suficientes: acrescenta UMA vez o exemplo resolvido do tópico (se ainda
  // não estiver no lote) e devolve o lote mais curto — repetir a mesma questão não avalia ninguém.
  const sample = exampleFor(grade, topicIndex);
  if (sample && out.length < count) {
    const key = normPrompt(sample.prompt);
    const taken = new Set([...out.map((e) => normPrompt(e.prompt)), ...(req.exclude ?? []).map(normPrompt)]);
    if (!taken.has(key)) out.push({ ...sample });
  }
  return out;
}
