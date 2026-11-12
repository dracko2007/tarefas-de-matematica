// inglesCurso.ts — o curso de Inglês completo: junta as séries (1º ao 6º ano) de ingles*.ts
import type { GradeTopics } from "../core";
import { ENGL_G1 } from "./ingles";
import { ENGL_G1_L3, ENGL_G2 } from "./ingles2";
import { ENGL_G3 } from "./ingles3";
import { ENGL_G4 } from "./ingles4";
import { ENGL_G5 } from "./ingles5";
import { ENGL_G6 } from "./ingles6";

export const ENGL_TOPICS: GradeTopics = {
  1: { ...ENGL_G1, 3: ENGL_G1_L3 },
  2: ENGL_G2,
  3: ENGL_G3,
  4: ENGL_G4,
  5: ENGL_G5,
  6: ENGL_G6,
};
