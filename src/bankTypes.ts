// bankTypes.ts — tipos canônicos do banco determinístico de exercícios

/** Fonte única de aleatoriedade dos geradores: retorna número em [0,1). */
export type Rnd = () => number;

export interface BankExercise {
  /** enunciado pt-BR, 8..240 chars, pode ter <b>; sempre contém pelo menos um dígito */
  prompt: string;
  /** resposta exatamente como aparece em choices */
  answer: string;
  /** 4 ou 5 strings distintas, incluindo answer */
  choices: string[];
  /** 1..3 passos curtos pt-BR que realmente ensinam */
  steps: string[];
}

/** level é contínuo em [1,3]: 1.0–1.49 fundamentos, 1.5–2.49 desafio, 2.5–3.0 mestre. */
export type BankGen = (r: Rnd, level: number) => BankExercise;
