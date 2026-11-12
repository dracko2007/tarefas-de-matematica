// kokugo.ts — o curso de Kokugo（国語）completo (1º ao 6º ano): kana, os 1.026 kanji do 学年別漢字配当表, gramática, expressões e leitura
import type { GradeTopics } from "../core";
import { KOKU_G1, KOKU_G2 } from "./koku12";
import { KOKU_G3, KOKU_G4 } from "./koku34";
import { KOKU_G5, KOKU_G6 } from "./koku56";

export const KOKU_TOPICS: GradeTopics = {
  1: KOKU_G1,
  2: KOKU_G2,
  3: KOKU_G3,
  4: KOKU_G4,
  5: KOKU_G5,
  6: KOKU_G6,
};
