// portugues.ts — o curso de Português completo (1º ao 6º ano): alfabetização, ortografia, gramática, leitura e interpretação
import type { GradeTopics } from "../core";
import { PORT_G1, PORT_G2 } from "./port12";
import { PORT_G3, PORT_G4 } from "./port34";
import { PORT_G5, PORT_G6 } from "./port56";

export const PORT_TOPICS: GradeTopics = {
  1: PORT_G1,
  2: PORT_G2,
  3: PORT_G3,
  4: PORT_G4,
  5: PORT_G5,
  6: PORT_G6,
};
