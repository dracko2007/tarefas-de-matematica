// pavn.ts — Curso de Português Avançado (Gramática, Interpretação e Redação Oficial de Nível Concurso)
import type { GradeTopics } from "../core";
import { PAVN_M1, PAVN_M2 } from "./pavn1";
import { PAVN_M3, PAVN_M4 } from "./pavn2";
import { PAVN_M5, PAVN_M6 } from "./pavn3";

export const PAVN_TOPICS: GradeTopics = {
  1: PAVN_M1,
  2: PAVN_M2,
  3: PAVN_M3,
  4: PAVN_M4,
  5: PAVN_M5,
  6: PAVN_M6,
};
