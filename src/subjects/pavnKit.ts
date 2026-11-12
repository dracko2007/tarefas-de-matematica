// pavnKit.ts — ferramentas do curso de Português Avançado (gramática de nível concurso)
import { type QuizItem, type TopicGen, quizGen, readingBox } from "../core";

/**
 * Questão do curso avançado: [frase/trecho (HTML simples; use <b> para o termo em destaque, "" se não houver),
 * pergunta, resposta certa, 3+ distratores, explicação].
 */
export type P = readonly [frase: string, pergunta: string, certa: string, erradas: readonly string[], porque: string];

const frasePlain = (f: string): string => f.replace(/<[^>]+>/g, "");

/** Gerador a partir de um banco de questões; a frase vai numa caixa de leitura e é lida junto com a pergunta. */
export function banco(list: readonly P[]): TopicGen {
  return quizGen(list.map(([f, q, a, wrong, why]): QuizItem => ({
    q,
    a,
    wrong,
    why: [why],
    visual: f ? readingBox(`<i>${f}</i>`) : undefined,
    say: f ? `${frasePlain(f)}. ${q}` : undefined,
  })));
}

/** Atalho para tabelas de classificação nas aulas. */
export const destaque = (t: string): string => `<b>${t}</b>`;
