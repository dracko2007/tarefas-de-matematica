// kokuKit.ts — ferramentas do curso de Kokugo: aulas de kana/palavras/kanji geradas dos dados e o gerador de questões de kanji
import { type GenCore, type Lesson, type LessonCard, type LessonExample, type Rnd, type TopicDef, type TopicGen, glyph, pickOf } from "../core";
import type { Kanji } from "./kanjiTypes";
import type { JP } from "./kokuBase";
import { lesson, tbl, topic } from "./ingles";

const JA = "ja-JP" as const;

/** Exemplo da aula em japonês (toca com voz ja-JP). */
export const exJa = (show: string, note?: string, say?: string): LessonExample => ({ show, note, say, lang: JA });

const chunk = <T>(list: readonly T[], size: number): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
};

/** Grade de fichas grandes (caractere + leitura) para ilustrar a aula. */
function fichas(items: readonly (readonly [string, string])[], size = 2.4): string {
  const cells = items.map(([g, r]) => `<div style="display:flex;flex-direction:column;align-items:center;min-width:80px;padding:6px 10px;background:#fff;border:2px solid #d0e3ff;border-radius:12px"><span style="font-size:${size}rem;font-weight:900;line-height:1.15">${g}</span><span style="font-weight:800;color:#1c5fa8">${r}</span></div>`).join("");
  return `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:100%;color:#17324d">${cells}</div>`;
}

/* ---------------- aulas de kana ---------------- */

/** Aula de um conjunto de kana: apresenta 4 por cartão, com dica de memória e áudio de cada um. */
export function kanaLesson(nome: string, set: readonly JP[], intro: string, tip: string): Lesson {
  const cards: LessonCard[] = [{
    title: `${nome}: vamos conhecer 👋`,
    text: `${intro} Toque em cada letra para ouvir a pronúncia e repita em voz alta.`,
    html: fichas(set.map(([g, r]) => [g, r] as const), 2.2),
  }];
  for (const part of chunk(set, 4)) {
    cards.push({
      title: `${part.map((p) => p[0]).join(" ")}`,
      text: part.map(([g, r, t]) => `<b>${g}</b> (${r}): ${t}`).join("<br>"),
      examples: part.map(([g, r]) => exJa(g, `lê-se "${r}"`)),
    });
  }
  cards.push({
    title: "Como treinar ✍️",
    text: "Escreva cada letra na ordem certa dos traços: de cima para baixo e da esquerda para a direita. Três vezes cada uma, falando o som em voz alta.",
  });
  return lesson(`Você vai ler e reconhecer ${set.length} sinais: ${set.slice(0, 5).map((p) => p[0]).join(" ")}…`, cards, tip);
}

/** Aula de palavras em kana: 4 palavras por cartão, com leitura e tradução. */
export function wordsLesson(nome: string, words: readonly (readonly [string, string, string])[], intro: string, tip: string): Lesson {
  const cards: LessonCard[] = [{
    title: `${nome}: vamos conhecer 👋`,
    text: `${intro} Toque nas palavras para ouvir e repetir.`,
    html: fichas(words.slice(0, 8).map(([j, r]) => [j, r] as const), 1.7),
  }];
  for (const part of chunk(words, 4)) {
    cards.push({
      title: part.map((w) => w[0]).join("  "),
      text: part.map(([j, r, p]) => `<b>${j}</b> (${r}) = ${p}`).join("<br>"),
      examples: part.map(([j, r, p]) => exJa(j, `${r}: ${p}`)),
    });
  }
  cards.push({ title: "Resumo ⭐", text: "Leia as letras uma a uma e junte os sons. Depois leia a palavra de uma vez só, sem parar." });
  return lesson(`Você vai ler e entender ${words.length} palavras em japonês.`, cards, tip);
}

/* ---------------- kanji ---------------- */

const GLOSS = (pt: string): string[] => pt.split(/[;,/]/).map((s) => s.trim().toLowerCase()).filter(Boolean);
const sharesGloss = (a: string, b: string): boolean => {
  const ga = GLOSS(a), gb = GLOSS(b);
  return ga.some((x) => gb.includes(x));
};

/** "山" → leituras mostradas na aula e nas explicações. */
const leituras = (k: Kanji): string => `${k[1] ? `on: ${k[1]}` : "sem on'yomi"} · ${k[2] ? `kun: ${k[2]}` : "sem kun'yomi"}`;

/** Aula de um conjunto de kanji: 5 por cartão, com leituras, significado e palavra de exemplo. */
export function kanjiLesson(grade: number, set: readonly Kanji[]): Lesson {
  const cards: LessonCard[] = [{
    title: "Como ler um kanji 🔍",
    text: "Cada kanji tem um significado e geralmente duas formas de ler: <b>kun'yomi</b> (japonesa, em hiragana, usada quando o kanji aparece sozinho ou com kana) e <b>on'yomi</b> (de origem chinesa, em katakana, usada em palavras com vários kanji). Por exemplo, 山 é <b>やま</b> sozinho e <b>サン</b> em 富士山 (ふじさん).",
    examples: [exJa("山", "やま (kun) · サン (on)", "やま"), exJa("富士山", "ふじさん: o monte Fuji", "ふじさん")],
  }];
  for (const part of chunk(set, 5)) {
    cards.push({
      title: part.map((k) => k[0]).join(" "),
      text: `Kanji do ${grade}º ano. Toque na palavra de exemplo para ouvir a leitura.`,
      html: tbl(["Kanji", "On (音)", "Kun (訓)", "Significado"], part.map((k) => [`<span style="font-size:1.8rem;font-weight:900">${k[0]}</span>`, k[1] || "—", k[2] || "—", k[3]])),
      examples: part.map((k) => exJa(`${k[4]}`, `${k[5]}: ${k[6]}`, k[5])),
    });
  }
  cards.push({
    title: "Como estudar kanji ✍️",
    text: "Escreva cada kanji na ordem dos traços, falando o significado e a leitura. Depois escreva a palavra de exemplo. Revise um pouco todo dia: a repetição espaçada do app ajuda a fixar.",
  });
  return lesson(`Você vai reconhecer, ler e entender o significado de ${set.length} kanji do ${grade}º ano (${set.slice(0, 6).map((k) => k[0]).join("")}…).`, cards,
    "Escreva 5 kanji por dia no caderno, 3 vezes cada, e leia as palavras de exemplo em voz alta.");
}

/**
 * Gerador de questões de kanji: significado, leitura da palavra de exemplo,
 * kanji pelo significado e significado da palavra. Os distratores vêm de `pool`
 * (a série toda), sem repetir o significado da resposta.
 */
export function kanjiGen(set: readonly Kanji[], pool: readonly Kanji[]): TopicGen {
  const unicosPt = set.filter((k) => set.filter((o) => o !== k && sharesGloss(o[3], k[3])).length === 0);
  return (r: Rnd, tier = 1): GenCore => {
    const modo = Math.floor(r() * 4);
    const k = pickOf(r, modo === 2 && unicosPt.length ? unicosPt : set);
    const [kj, , , pt, ex, exYomi, exPt] = k;
    const outros = pool.filter((o) => o !== k);
    const steps = [
      { text: `${kj} significa “${pt}”. ${leituras(k)}.`, html: glyph(kj, 3.4) },
      { text: `${ex}（${exYomi}）`, lang: JA },
      { text: `Exemplo: ${exPt}.` },
    ];
    if (modo === 0) {
      return { prompt: "O que significa este kanji?", visual: glyph(kj, 3.6), speakPromptLang: "pt-BR", answerText: pt, wrong: outros.filter((o) => !sharesGloss(o[3], pt)).map((o) => o[3]), steps, speakAnswerLang: "pt-BR", tier };
    }
    if (modo === 1) {
      return { prompt: "Como se lê esta palavra?", visual: glyph(ex, 2.6), speakPromptLang: "pt-BR", answerText: exYomi, wrong: outros.filter((o) => o[5] !== exYomi).map((o) => o[5]), steps, speakAnswer: exYomi, speakAnswerLang: JA, tier };
    }
    if (modo === 2) {
      return { prompt: `Qual kanji significa “${pt}”?`, speakPromptLang: "pt-BR", answerText: kj, wrong: outros.filter((o) => !sharesGloss(o[3], pt)).map((o) => o[0]), steps, speakAnswerLang: JA, tier };
    }
    return { prompt: `O que significa a palavra ${ex}（${exYomi}）?`, speakPrompt: `O que significa a palavra ${exYomi}?`, speakPromptLang: "pt-BR", answerText: exPt, wrong: outros.filter((o) => !sharesGloss(o[6], exPt)).map((o) => o[6]), steps, speakAnswerLang: "pt-BR", tier };
  };
}

/** Divide a lista de kanji de uma série em tópicos de ~20, com aula e questões próprias; uma sobra curta (menos de 10) é somada ao último tópico. */
export function kanjiTopics(grade: number, list: readonly Kanji[], size = 20): TopicDef[] {
  const sets = chunk(list, size);
  if (sets.length > 1 && sets[sets.length - 1].length < size / 2) {
    const tail = sets.pop()!;
    sets[sets.length - 1] = [...sets[sets.length - 1], ...tail];
  }
  return sets.map((set, i) => {
    const from = i * size + 1, to = i * size + set.length;
    return topic(`k${grade}_kanji${i + 1}`, `Kanji do ${grade}º ano ${set.slice(0, 5).map((k) => k[0]).join("")}… (${from}–${to})`, kanjiGen(set, list), kanjiLesson(grade, set));
  });
}
