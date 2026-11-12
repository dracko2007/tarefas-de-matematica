// portKit.ts — ferramentas do curso de Português (bancos de questões e textos de leitura)
import { type GenCore, type LessonExample, type QuizItem, type Rnd, type TopicGen, glyph, pickOf, quizGen, readingBox } from "../core";

/** Exemplo tocável da aula em português. */
export const ex = (show: string, note?: string, say?: string): LessonExample => ({ show, note, say, lang: "pt-BR" });

/** Questão: enunciado, resposta certa, 3+ distratores, explicação. */
export type Row = readonly [q: string, a: string, wrong: readonly string[], why: string];

const toItem = ([q, a, wrong, why]: Row, extra?: Partial<QuizItem>): QuizItem => ({ q, a, wrong, why, ...extra });

/** Gerador a partir de um banco de linhas. */
export const rows = (list: readonly Row[], extra?: Partial<QuizItem>): TopicGen => quizGen(list.map((r) => toItem(r, extra)));

/** Um texto curto com perguntas; o texto vai numa caixa de leitura. */
export interface Texto {
  titulo: string;
  /** HTML simples; use <br> para separar linhas */
  texto: string;
  perguntas: readonly Row[];
}
export const leitura = (textos: readonly Texto[]): TopicGen =>
  quizGen(textos.flatMap((t) => {
    const visual = readingBox(`<div style="font-size:1.25rem;font-weight:900;margin-bottom:6px">${t.titulo}</div>${t.texto}`);
    return t.perguntas.map((r) => toItem(r, { visual }));
  }));

/** Figura grande (emoji) para as questões das séries iniciais. */
export const fig = (emoji: string): string => glyph(emoji, 4.4);

/** Uma sílaba ou palavra em letras grandes. */
export const grande = (texto: string, size = 3): string => glyph(texto, size);

/** Embaralha um banco de pares e devolve o gerador da pergunta montada por `make`. */
export function pairGen<T>(items: readonly T[], make: (item: T, others: readonly T[], r: Rnd, tier: number) => GenCore): TopicGen {
  return (r, tier = 1) => {
    const it = pickOf(r, items);
    return make(it, items.filter((x) => x !== it), r, tier);
  };
}
