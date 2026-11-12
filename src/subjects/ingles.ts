// ingles.ts — Inglês para uma criança brasileira que mora no Japão (1º ao 6º ano).
// Método do professor: todo tópico tem uma AULA (explicação em português, palavras
// e frases em inglês tocáveis com voz en-US) antes dos exercícios; depois vêm os
// 3 níveis (Fundamentos, Desafio, Mestre) e a revisão espaçada do app.
// Áudio: inglês → en-US, português → pt-BR (speakPromptLang / speakAnswerLang).
import {
  type GenCore, type Lang, type Lesson, type LessonCard, type LessonExample,
  type Rnd, type Step, type TopicDef, type TopicGen, glyph, mixGen, pickOf, readingBox, stripTags,
} from "../core";

/* ======================= ferramentas do curso ======================= */

export const EN: Lang = "en-US";
export const PT: Lang = "pt-BR";

/** Exemplo da aula em inglês (toca com voz en-US) e a tradução em português. */
export const ex = (en: string, pt?: string, say?: string): LessonExample => ({ show: en, note: pt, say, lang: EN });
/** Exemplo da aula em português (toca com voz pt-BR). */
export const exPt = (show: string, note?: string): LessonExample => ({ show, note, lang: PT });

export function card(title: string, text: string, examples?: LessonExample[], html?: string): LessonCard {
  return { title, text, examples, html };
}
export function lesson(goal: string, cards: LessonCard[], tip?: string): Lesson {
  return { goal, cards, tip };
}
export function topic(id: string, name: string, gen: TopicGen, l: Lesson): TopicDef {
  return { id, name, gen, lesson: l };
}

/** Tabela simples (estilos inline) para as aulas e explicações. */
export function tbl(head: readonly string[], rows: readonly (readonly string[])[]): string {
  const th = head.map((h) => `<th style="padding:6px 10px;background:#dbeafe;border:1px solid #b6d4fe">${h}</th>`).join("");
  const tr = rows.map((r) => `<tr>${r.map((c) => `<td style="padding:6px 10px;border:1px solid #d0d7e2">${c}</td>`).join("")}</tr>`).join("");
  return `<div style="max-width:100%;overflow-x:auto"><table style="border-collapse:collapse;margin:6px auto;background:#fff;color:#17324d;font-size:1.05rem">${th ? `<tr>${th}</tr>` : ""}${tr}</table></div>`;
}

/** Fichas com figura grande e legenda (emoji + palavra). */
export function tiles(items: readonly (readonly [pic: string, label: string])[]): string {
  const t = items.map(([p, l]) => `<div style="display:flex;flex-direction:column;align-items:center;min-width:76px;padding:6px 8px;background:#fff;border:2px solid #d0e3ff;border-radius:12px"><span style="font-size:2.2rem;line-height:1.1">${p}</span><span style="font-weight:800;color:#17324d">${l}</span></div>`).join("");
  return `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:100%">${t}</div>`;
}

/** Diálogo em balões: [quem fala, fala]. */
export function dialog(lines: readonly (readonly [who: string, line: string])[]): string {
  return lines.map(([w, l]) => `<div style="margin:4px 0"><b style="color:#1c5fa8">${w}:</b> ${l}</div>`).join("");
}

/** Bolinha de cor para perguntas de cores. */
export const swatch = (css: string): string =>
  `<span style="display:inline-block;width:88px;height:88px;border-radius:50%;background:${css};border:3px solid #17324d"></span>`;

const picHtml = (pic: string): string => (pic.startsWith("<") ? pic : glyph(pic, 4.2));

/** Palavra do vocabulário: [inglês, português, figura (emoji ou HTML; "" = sem figura inequívoca), dica opcional]. */
export type Word = readonly [en: string, pt: string, pic: string, tip?: string];

/**
 * Vocabulário: três tipos de questão sobre o mesmo banco —
 * português → inglês, ouvir inglês → português e figura → inglês ("What's this?").
 * O banco precisa de 4+ palavras com inglês e português sem repetição nem sinônimos.
 */
export function vocabGen(words: readonly Word[]): TopicGen {
  return (r, tier = 1) => {
    const w = pickOf(r, words);
    const [en, pt, pic, tip] = w;
    const others = words.filter((x) => x !== w);
    const steps: Step[] = [
      { text: `"${pt}" em inglês é "${en}".`, html: pic ? picHtml(pic) : undefined },
      { text: `🔊 ${en}`, lang: EN },
      { text: tip ?? `Toque em 🔊 e repita em voz alta três vezes. Depois aponte para a figura e diga a palavra!` },
    ];
    const mode = Math.floor(r() * (pic ? 3 : 2));
    if (mode === 0) {
      return { prompt: `Como se diz <b>${pt}</b> em inglês?`, answerText: en, wrong: others.map((x) => x[0]), steps, speakPromptLang: PT, speakAnswerLang: EN, tier };
    }
    if (mode === 1) {
      return { prompt: `🔊 <b>${en}</b> — o que quer dizer?`, speakPrompt: en, speakPromptLang: EN, answerText: pt, wrong: others.map((x) => x[1]), steps, speakAnswerLang: PT, tier };
    }
    return { prompt: "What's this? (O que é isto?)", visual: picHtml(pic), speakPrompt: "What's this?", speakPromptLang: EN, answerText: en, wrong: others.map((x) => x[0]), steps, speakAnswerLang: EN, tier };
  };
}

/** Passo da explicação: texto em português (voz pt-BR) ou um Step pronto, ex.: enStep("I am happy."). */
export type Why = string | Step;
/** Passo inteiro em inglês, lido com voz en-US. */
export const enStep = (text: string, html?: string): Step => ({ text, html, lang: EN });

/** Questão de múltipla escolha do curso (como QuizItem, mas a explicação aceita passos em inglês). */
export interface Item {
  /** enunciado curto (≤ ~70 letras); texto longo vai em `visual` */
  q: string;
  /** resposta certa (texto exato do botão) */
  a: string;
  /** 3+ distratores, todos inequivocamente errados */
  w: readonly string[];
  why: Why | readonly Why[];
  visual?: string;
  /** o que ler no lugar do enunciado */
  say?: string;
  sayLang?: Lang;
  answerLang?: Lang;
}
/** Gerador a partir de um banco de questões prontas. */
export function bankGen(items: readonly Item[]): TopicGen {
  return (r, tier = 1) => {
    const it = pickOf(r, items);
    const why = (Array.isArray(it.why) ? it.why : [it.why]) as readonly Why[];
    return {
      prompt: it.q, visual: it.visual, answerText: it.a, wrong: [...it.w],
      steps: why.map((s) => (typeof s === "string" ? { text: s } : s)),
      speakPrompt: it.say, speakPromptLang: it.sayLang, speakAnswerLang: it.answerLang, tier,
    };
  };
}

/** Lacuna numa frase em inglês: `s` tem "___". */
export interface Fill {
  s: string;
  a: string;
  w: readonly string[];
  why: Why | readonly Why[];
  /** tradução da frase completa */
  pt?: string;
}
export function fillItem(f: Fill): Item {
  const shown = f.s.replace("___", "_____");
  const full = stripTags(f.s.replace("___", f.a));
  const why: Why[] = Array.isArray(f.why) ? [...f.why] : [f.why as Why];
  why.push(enStep(`✅ ${full}`));
  if (f.pt) why.push(`Quer dizer: ${f.pt}`);
  const short = stripTags(shown).length <= 60;
  return {
    q: short ? `<b>${shown}</b>` : "Complete a frase:",
    visual: short ? undefined : readingBox(shown),
    a: f.a, w: f.w, why,
    say: stripTags(f.s.replace("___", "...")), sayLang: EN, answerLang: EN,
  };
}
export const fillGen = (items: readonly Fill[]): TopicGen => bankGen(items.map(fillItem));

type Extra = Partial<Item>;
/** Pergunta em português, alternativas em inglês. */
export const qPE = (q: string, a: string, w: readonly string[], why: Why | readonly Why[], extra: Extra = {}): Item =>
  ({ q, a, w, why, sayLang: PT, answerLang: EN, ...extra });
/** Pergunta em inglês, alternativas em inglês. */
export const qEE = (q: string, a: string, w: readonly string[], why: Why | readonly Why[], extra: Extra = {}): Item =>
  ({ q, a, w, why, sayLang: EN, answerLang: EN, ...extra });
/** Pergunta em inglês, alternativas em português. */
export const qEP = (q: string, a: string, w: readonly string[], why: Why | readonly Why[], extra: Extra = {}): Item =>
  ({ q, a, w, why, sayLang: EN, answerLang: PT, ...extra });
/** Pergunta em português, alternativas em português. */
export const qPP = (q: string, a: string, w: readonly string[], why: Why | readonly Why[], extra: Extra = {}): Item =>
  ({ q, a, w, why, sayLang: PT, answerLang: PT, ...extra });

/** Pergunta sobre um texto ou diálogo. qLang/aLang: idioma da pergunta e das alternativas (padrão inglês). */
export interface ReadQ {
  q: string;
  a: string;
  w: readonly string[];
  why: Why | readonly Why[];
  qLang?: Lang;
  aLang?: Lang;
}
export interface ReadText {
  title: string;
  /** texto em HTML simples (use dialog() para conversas) */
  text: string;
  qs: readonly ReadQ[];
}
/** Leitura: sorteia um texto e uma pergunta; o texto vai numa caixa de leitura. */
export function readGen(texts: readonly ReadText[]): TopicGen {
  return bankGen(texts.flatMap((t) => {
    const visual = readingBox(`<div style="font-size:1.25rem;font-weight:900;margin-bottom:4px">${t.title}</div>${t.text}`);
    return t.qs.map((x): Item => ({ q: x.q, a: x.a, w: x.w, why: x.why, visual, sayLang: x.qLang ?? EN, answerLang: x.aLang ?? EN }));
  }));
}

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
/** Número por extenso em inglês (0–100): 42 → "forty-two". */
export function numWord(n: number): string {
  if (n === 100) return "one hundred";
  if (n < 20) return ONES[n];
  return TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : "");
}

/* ======================= 1º ano ======================= */

/* ---- Greetings ---- */
/** Fala em inglês que a criança deve responder: o enunciado é lido em inglês. */
const G1_reply = (line: string, a: string, w: readonly string[], why: Why | readonly Why[]): Item =>
  qEE(`💬 Responda: <b>${line}</b>`, a, w, why, { say: line });
/** O que quer dizer a expressão em inglês (lida em inglês; respostas em português). */
const G1_mean = (en: string, a: string, w: readonly string[], why: Why | readonly Why[]): Item =>
  qEP(`O que quer dizer <b>${en}</b>?`, a, w, why, { say: en });

const G1_HELLO: readonly Item[] = [
  qPE("☀️ Você chega na escola de manhã. O que diz?", "Good morning!", ["Good night!", "Goodbye!", "Thank you!"],
    ["De manhã (morning) dizemos Good morning! = Bom dia!", "Good night é só para a hora de dormir ou de ir embora à noite."]),
  qPE("🛏️ Hora de dormir. O que você diz à mamãe?", "Good night!", ["Good morning!", "Hello!", "Sorry!"],
    ["Antes de dormir dizemos Good night! = Boa noite!", "Night = noite. Good morning é para quando acordamos."]),
  qPE("🏫 Acabou a aula e você vai para casa. O que diz?", "Goodbye!", ["Hello!", "Good morning!", "Please!"],
    ["Para se despedir dizemos Goodbye! ou Bye! = Tchau!", "Hello é para quando chegamos, não para quando vamos embora."]),
  qPE("🎁 Alguém te deu um presente. O que diz?", "Thank you!", ["Sorry!", "Goodbye!", "Good night!"],
    ["Para agradecer dizemos Thank you! = Obrigado!", "Sorry é para pedir desculpa."]),
  qPE("💥 Você esbarrou num colega sem querer. O que diz?", "Sorry!", ["Thank you!", "Hello!", "Good morning!"],
    ["Para pedir desculpa dizemos Sorry! = Desculpa!", "Thank you é para agradecer."]),
  qPE("🙏 Que palavra deixa um pedido educado?", "Please", ["Sorry", "Goodbye", "Hello"],
    ["Please = por favor. Ex.: Water, please! = Água, por favor!", "É a palavra mágica para pedir as coisas."]),
  qPE("🌤️ São 3 da tarde. Você encontra a professora.", "Good afternoon!", ["Good morning!", "Good night!", "Thank you!"],
    ["Depois do almoço é afternoon (tarde): Good afternoon! = Boa tarde!", "Morning = manhã, afternoon = tarde, night = noite."]),
  qPE("🌙 É de noite e você chega numa festa. O que diz?", "Good evening!", ["Good morning!", "Good afternoon!", "Sorry!"],
    ["Ao CHEGAR à noite dizemos Good evening! = Boa noite!", "Good night é para ir dormir ou se despedir à noite."]),
  qPE("Como perguntar o NOME de alguém?", "What's your name?", ["How old are you?", "How are you?", "Thank you!"],
    ["What's your name? = Qual é o seu nome?", "Name = nome. How old are you? pergunta a idade."]),
  qPE("Como perguntar a IDADE de alguém?", "How old are you?", ["What's your name?", "How are you?", "Good night!"],
    ["How old are you? = Quantos anos você tem?", "Old = velho. A pergunta é: quão velho você é?"]),
  qPE("Como perguntar se alguém está BEM?", "How are you?", ["How old are you?", "What's your name?", "Goodbye!"],
    ["How are you? = Como você está?", "Resposta: I'm fine, thank you! = Estou bem, obrigado!"]),
  qPE("Como se diz: Meu nome é Ana.", "My name is Ana.", ["I'm fine, Ana.", "Goodbye, Ana.", "How are you, Ana?"],
    ["My name is… = Meu nome é…", "My = meu, name = nome, is = é."]),
  qPE("Como se diz: Eu tenho seis anos.", "I'm six.", ["I'm fine.", "My name is six.", "I have six."],
    ["Em inglês a idade usa I'm (eu sou/estou): I'm six. = Tenho seis anos.", "Cuidado: não se diz I have six — esse é um jeito português!"]),
  G1_reply("How are you?", "I'm fine, thank you.", ["I'm seven.", "My name is Ana.", "Good night."],
    ["How are you? pergunta como você está.", enStep("I'm fine, thank you."), "= Estou bem, obrigado."]),
  G1_reply("What's your name?", "My name is Leo.", ["I'm fine.", "I'm six.", "Goodbye!"],
    ["What's your name? pergunta o seu nome (name).", enStep("My name is Leo."), "= Meu nome é Leo."]),
  G1_reply("How old are you?", "I'm seven.", ["I'm fine.", "My name is Leo.", "Thank you!"],
    ["How old are you? pergunta a sua idade.", enStep("I'm seven."), "= Tenho sete anos."]),
  G1_reply("Nice to meet you!", "Nice to meet you, too!", ["Good night!", "I'm six.", "Sorry!"],
    ["Nice to meet you = prazer em te conhecer.", "Respondemos igual e acrescentamos too (também)."]),
  G1_reply("Good morning!", "Good morning!", ["Good night!", "You're welcome!", "I'm six."],
    ["Quando alguém diz bom dia, respondemos bom dia também!", enStep("Good morning!")]),
  G1_reply("Hello!", "Hi!", ["Goodbye!", "Sorry!", "I'm six."],
    ["Hello e Hi querem dizer Oi/Olá.", "Goodbye é tchau: só quando vamos embora."]),
  G1_reply("Goodbye!", "Bye! See you!", ["Hello!", "Good morning!", "Nice to meet you!"],
    ["Quando alguém se despede, dizemos tchau também.", enStep("Bye! See you!"), "= Tchau! Até mais!"]),
  G1_reply("Thank you!", "You're welcome!", ["Good night!", "I'm seven.", "Goodbye!"],
    ["Quando alguém agradece, respondemos You're welcome! = De nada!", enStep("You're welcome!")]),
  G1_mean("See you!", "Até mais!", ["Bom dia!", "Obrigado!", "Desculpa!"], ["See you! = Até mais! (literalmente: te vejo!)", "Usamos para se despedir."]),
  G1_mean("Thank you!", "Obrigado!", ["Desculpa!", "Por favor!", "Tchau!"], ["Thank you! = Obrigado! / Obrigada!", "Thanks! é o jeito curtinho."]),
  G1_mean("Please", "Por favor", ["Obrigado", "Desculpa", "Olá"], ["Please = por favor.", "Ex.: Help me, please! = Me ajude, por favor!"]),
  G1_mean("Sorry!", "Desculpa!", ["Obrigado!", "Bom dia!", "Por favor!"], ["Sorry! = Desculpa!", "Usamos quando fazemos algo errado sem querer."]),
  G1_mean("You're welcome!", "De nada!", ["Bom dia!", "Tchau!", "Desculpa!"], ["You're welcome! = De nada!", "É a resposta para Thank you!"]),
  G1_mean("Nice to meet you!", "Prazer em te conhecer!", ["Até amanhã!", "Boa noite!", "Como você está?"], ["Nice = legal, meet = conhecer.", "Dizemos quando conhecemos alguém novo."]),
  G1_mean("Good afternoon!", "Boa tarde!", ["Bom dia!", "Boa noite!", "Até mais!"], ["Afternoon = tarde.", "Good afternoon! = Boa tarde!"]),
];

const G1_HELLO_LESSON = lesson("Você vai aprender a cumprimentar, se apresentar e ser educado em inglês.", [
  card("Olá e tchau 👋", "Para chegar, dizemos olá. Para ir embora, dizemos tchau. Toque nas palavras e repita!", [
    ex("Hello!", "Olá!"), ex("Hi!", "Oi!"), ex("Goodbye!", "Tchau!"), ex("Bye! See you!", "Tchau! Até mais!"),
  ]),
  card("Bom dia, boa tarde, boa noite ☀️🌙", "Manhã é morning, tarde é afternoon, noite é evening ou night. Quando chegamos à noite usamos evening. Na hora de dormir usamos night.", [
    ex("Good morning!", "Bom dia!"), ex("Good afternoon!", "Boa tarde!"), ex("Good evening!", "Boa noite! (ao chegar)"), ex("Good night!", "Boa noite! (ao dormir)"),
  ]),
  card("Palavras mágicas ✨", "Quem é educado usa as palavras mágicas: por favor, obrigado, de nada e desculpa.", [
    ex("Please", "Por favor"), ex("Thank you!", "Obrigado!"), ex("You're welcome!", "De nada!"), ex("Sorry!", "Desculpa!"),
  ]),
  card("Quem é você? 🙋", "Agora vamos nos apresentar: dizer o nome, a idade e como estamos. Em inglês, a idade usa I'm, e não ter.", [
    ex("What's your name?", "Qual é o seu nome?"), ex("My name is Ana.", "Meu nome é Ana."),
    ex("How old are you?", "Quantos anos você tem?"), ex("I'm six.", "Tenho seis anos."),
    ex("How are you?", "Como você está?"), ex("I'm fine, thank you.", "Estou bem, obrigado."),
  ]),
  card("Vamos fazer juntos 🤝", "Leia a conversa da Mia com o Ken. Toque em cada fala e repita como se fosse você!", [
    ex("Hi! My name is Mia.", "Oi! Meu nome é Mia."), ex("Hello, Mia! I'm Ken.", "Olá, Mia! Eu sou o Ken."),
    ex("Nice to meet you!", "Prazer em te conhecer!"), ex("Nice to meet you, too!", "Prazer em te conhecer também!"),
  ]),
  card("Resumo ⭐", "Chegou: Hello. Foi embora: Goodbye. Ganhou algo: Thank you. Errou: Sorry. Pediu: Please. Nome: My name is… Idade: I'm…"),
], "Use o inglês em casa todo dia: diga Good morning ao acordar, Good night ao dormir e Thank you na mesa. Repetir na vida real fixa muito!");

/* ---- Alphabet ---- */
/** [letra, como se fala o nome (aproximado), palavra, figura] */
const G1_ABC: readonly (readonly [string, string, string, string])[] = [
  ["A", "ei", "apple", "🍎"], ["B", "bi", "ball", "⚽"], ["C", "si", "cat", "🐱"], ["D", "di", "dog", "🐶"],
  ["E", "i", "egg", "🥚"], ["F", "éf", "fish", "🐟"], ["G", "dji", "goat", "🐐"], ["H", "eitch", "hat", "🎩"],
  ["I", "ai", "ice cream", "🍦"], ["J", "djei", "juice", "🧃"], ["K", "kei", "kite", "🪁"], ["L", "él", "lion", "🦁"],
  ["M", "ém", "monkey", "🐵"], ["N", "én", "nose", "👃"], ["O", "ou", "octopus", "🐙"], ["P", "pi", "pig", "🐷"],
  ["Q", "kiu", "queen", "👸"], ["R", "ar", "rabbit", "🐰"], ["S", "és", "sun", "☀️"], ["T", "ti", "tiger", "🐯"],
  ["U", "iu", "umbrella", "☂️"], ["V", "vi", "volcano", "🌋"], ["W", "dâbliu", "watch", "⌚"], ["X", "éks", "box", "📦"],
  ["Y", "uai", "yo-yo", "🪀"], ["Z", "zi", "zebra", "🦓"],
];
/** Letras cujo nome confunde quem fala português. */
const G1_TRICKY: Record<string, readonly string[]> = {
  A: ["E", "I", "H"], E: ["I", "A", "Y"], I: ["E", "A", "Y"], G: ["J", "Z", "E"], J: ["G", "A", "K"],
  R: ["A", "I", "H"], Y: ["I", "W", "E"], U: ["Q", "W", "O"], H: ["A", "E", "K"], K: ["Q", "C", "A"],
};
function G1_abcGen(r: Rnd, tier = 1): GenCore {
  const letters = G1_ABC.map((x) => x[0]);
  const mode = Math.floor(r() * 3);
  // "X" só aparece no fim de box: fica fora das perguntas de letra inicial
  const pool = mode === 2 ? G1_ABC : G1_ABC.filter((x) => x[0] !== "X");
  const [L, name, word, pic] = pickOf(r, pool);
  const nameStep = { text: `Em inglês, o nome da letra ${L} se fala "${name}".` };
  if (mode === 0) {
    return {
      prompt: "🔊 Com que letra começa esta palavra?", visual: glyph(pic, 4.2), speakPrompt: word, speakPromptLang: EN,
      answerText: L, wrong: letters.filter((x) => x !== L && x !== "X"),
      steps: [{ text: `${pic} ${word} começa com a letra ${L}.`, html: glyph(L, 3.6) }, enStep(`${L} is for ${word}.`), nameStep], speakAnswerLang: EN, tier,
    };
  }
  if (mode === 1) {
    return {
      prompt: `Which word starts with <b>${L}</b>?`, speakPrompt: `Which word starts with ${L}?`, speakPromptLang: EN,
      answerText: word, wrong: pool.filter((x) => x[0] !== L).map((x) => x[2]),
      steps: [{ text: `${word} começa com ${L}. Olhe a primeira letra de cada palavra!`, html: glyph(pic, 3.6) }, enStep(`${L} is for ${word}.`), nameStep], speakAnswerLang: EN, tier,
    };
  }
  const tricky = G1_TRICKY[L] ?? letters.filter((x) => x !== L);
  return {
    prompt: "🔊 Ouça. Qual letra você ouviu?", speakPrompt: `The letter ${L}.`, speakPromptLang: EN,
    answerText: L, wrong: [...tricky],
    steps: [nameStep, enStep(`${L}. The letter ${L}.`), { text: `Dica: a letra ${L} começa ${word} ${pic}. Cante o alfabeto em inglês para lembrar!` }], speakAnswerLang: EN, tier,
  };
}
const G1_ABC_LESSON = lesson("Você vai aprender os nomes das letras em inglês e o som do começo das palavras.", [
  card("O alfabeto 🔤", "O alfabeto inglês tem as mesmas 26 letras do português. Mas o NOME de várias letras é diferente! Toque e ouça.", [
    ex("A", "fala-se \"ei\"", "A. The letter A."), ex("E", "fala-se \"i\"", "E. The letter E."), ex("I", "fala-se \"ai\"", "I. The letter I."),
    ex("G", "fala-se \"dji\"", "G. The letter G."), ex("J", "fala-se \"djei\"", "J. The letter J."), ex("R", "fala-se \"ar\"", "R. The letter R."),
  ]),
  card("Mais letras traiçoeiras 🤔", "Estas também enganam quem fala português. Repita cada uma devagar.", [
    ex("H", "fala-se \"eitch\"", "H. The letter H."), ex("U", "fala-se \"iu\"", "U. The letter U."), ex("W", "fala-se \"dâbliu\"", "W. The letter W."),
    ex("Y", "fala-se \"uai\"", "Y. The letter Y."), ex("Z", "fala-se \"zi\"", "Z. The letter Z."), ex("K", "fala-se \"kei\"", "K. The letter K."),
  ]),
  card("Letra e som 🍎", "Cada palavra começa com uma letra. Os ingleses cantam assim: A is for apple! Ouça a palavra e procure a primeira letra.", [
    ex("A is for apple.", "A de maçã 🍎"), ex("B is for ball.", "B de bola ⚽"), ex("C is for cat.", "C de gato 🐱"),
    ex("D is for dog.", "D de cachorro 🐶"), ex("S is for sun.", "S de sol ☀️"), ex("Z is for zebra.", "Z de zebra 🦓"),
  ], tiles([["🍎", "apple"], ["⚽", "ball"], ["🐱", "cat"], ["🐶", "dog"], ["☀️", "sun"], ["🦓", "zebra"]])),
  card("Vamos fazer juntos 🔎", "Olhe o leão 🦁. Em inglês ele é lion. A primeira letra é L. Então: L is for lion!", [
    ex("lion", "leão"), ex("L is for lion.", "L de leão"),
  ]),
  card("Resumo ⭐", "As letras são as mesmas, mas os nomes mudam: A é ei, E é i, I é ai. Para achar a letra de uma palavra, ouça bem o começo dela.", [
    ex("A, B, C, D, E, F, G", "o começo da canção do alfabeto"),
  ]),
], "Cante a canção do alfabeto (ABC song) todos os dias. Depois, soletre o seu nome em inglês: A-N-A!");

/* ---- Numbers 1–20 ---- */
const G1_COUNT: readonly (readonly [string, string])[] = [["🍎", "apples"], ["⭐", "stars"], ["⚽", "balls"], ["🐱", "cats"], ["🦆", "ducks"], ["🎈", "balloons"]];
function G1_numHint(n: number): string {
  if (n >= 13 && n <= 19) return `De 13 a 19 os números terminam em -teen: ${numWord(n)} = ${n}. Não confunda com ${numWord((n - 10) * 10)} (${(n - 10) * 10}).`;
  if (n === 11 || n === 12) return "Eleven (11) e twelve (12) são especiais: decore os dois!";
  if (n === 20) return "Twenty = 20. É o primeiro número que termina em -ty.";
  return `${numWord(n)} = ${n}. Conte nos dedos em inglês: one, two, three…`;
}
function G1_numGen(r: Rnd, tier = 1): GenCore {
  const mode = Math.floor(r() * 3);
  if (mode === 2) {
    const n = 1 + Math.floor(r() * 12);
    const [pic, plural] = pickOf(r, G1_COUNT);
    const near = [n - 1, n + 1, n + 2, n - 2, n + 10].filter((x) => x >= 1 && x <= 20);
    return {
      prompt: "How many? (Quantos são?)", visual: `<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:360px;margin:auto;font-size:2.4rem">${Array(n).fill(`<span>${pic}</span>`).join("")}</div>`,
      speakPrompt: `How many ${plural}?`, speakPromptLang: EN, answerText: numWord(n), wrong: near.map(numWord),
      steps: [{ text: `Conte devagar, tocando em cada um: são ${n}.` }, enStep(`${numWord(n)} ${n === 1 ? plural.slice(0, -1) : plural}`), { text: G1_numHint(n) }], speakAnswerLang: EN, tier,
    };
  }
  const n = 1 + Math.floor(r() * 20);
  const near = [n - 1, n + 1, n - 10, n + 10, n + 2].filter((x) => x >= 1 && x <= 20);
  if (mode === 0) {
    return {
      prompt: `Como se diz <b>${n}</b> em inglês?`, speakPromptLang: PT, answerText: numWord(n), wrong: near.map(numWord),
      steps: [{ text: `${n} em inglês é ${numWord(n)}.` }, enStep(numWord(n)), { text: G1_numHint(n) }], speakAnswerLang: EN, tier,
    };
  }
  const wrongDigits = near.map(String);
  if (n >= 13 && n <= 19) wrongDigits.unshift(String((n - 10) * 10));
  return {
    prompt: `🔊 Que número é <b>${numWord(n)}</b>?`, speakPrompt: numWord(n), speakPromptLang: EN,
    answerText: String(n), wrong: n >= 13 && n <= 19 ? wrongDigits.slice(0, 3) : wrongDigits,
    steps: [{ text: `${numWord(n)} é o número ${n}.` }, enStep(numWord(n)), { text: G1_numHint(n) }], speakAnswerLang: EN, tier,
  };
}
const G1_NUM_LESSON = lesson("Você vai contar de 1 a 20 em inglês, ouvir e reconhecer cada número.", [
  card("De 1 a 10 🖐️", "Conte nos dedos em inglês! Toque em cada número e repita.", [
    ex("1 one", "um", "one"), ex("2 two", "dois", "two"), ex("3 three", "três", "three"), ex("4 four", "quatro", "four"), ex("5 five", "cinco", "five"),
    ex("6 six", "seis", "six"), ex("7 seven", "sete", "seven"), ex("8 eight", "oito", "eight"), ex("9 nine", "nove", "nine"), ex("10 ten", "dez", "ten"),
  ]),
  card("11 e 12: os especiais ⭐", "Onze e doze têm nomes próprios. É só decorar!", [ex("11 eleven", "onze", "eleven"), ex("12 twelve", "doze", "twelve")]),
  card("De 13 a 19: a família -teen 👨‍👩‍👧", "De 13 a 19, todos terminam em -teen. Fourteen é four + teen: quatorze! Ouça a força no final: four-TEEN.", [
    ex("13 thirteen", "treze", "thirteen"), ex("14 fourteen", "quatorze", "fourteen"), ex("15 fifteen", "quinze", "fifteen"), ex("16 sixteen", "dezesseis", "sixteen"),
    ex("17 seventeen", "dezessete", "seventeen"), ex("18 eighteen", "dezoito", "eighteen"), ex("19 nineteen", "dezenove", "nineteen"), ex("20 twenty", "vinte", "twenty"),
  ]),
  card("Vamos fazer juntos 🎈", "Quantos balões? 🎈🎈🎈🎈🎈 Contamos: one, two, three, four, five. São five balloons!", [
    ex("How many balloons?", "Quantos balões?"), ex("Five balloons.", "Cinco balões."),
  ]),
  card("Resumo ⭐", "1 a 10: decore contando nos dedos. 11 e 12: especiais. 13 a 19: terminam em -teen. 20 é twenty.", [ex("one, two, three, four, five", "1, 2, 3, 4, 5")]),
], "Conte em inglês tudo o que encontrar: degraus da escada, carrinhos, morangos no prato. Brinque de esconde-esconde contando até 20 em inglês!");

const G1_L1: TopicDef[] = [
  topic("en1_hello", "Greetings: Hello! (Cumprimentos)", bankGen(G1_HELLO), G1_HELLO_LESSON),
  topic("en1_abc", "The Alphabet (O alfabeto)", G1_abcGen, G1_ABC_LESSON),
  topic("en1_n1", "Numbers 1–20 (Números)", G1_numGen, G1_NUM_LESSON),
];

/* ---- Colors ---- */
const G1_COLORS: readonly Word[] = [
  ["red", "vermelho", swatch("#e03131"), "Red: o morango 🍓 e o tomate 🍅 são red."],
  ["blue", "azul", swatch("#1c7ed6"), "Blue: o céu e o mar são blue. Fala-se \"blu\"."],
  ["green", "verde", swatch("#2f9e44"), "Green: a grama e o sapo 🐸 são green. Fala-se \"grin\"."],
  ["yellow", "amarelo", swatch("#fcc419"), "Yellow: a banana 🍌 é yellow. Fala-se \"iélou\"."],
  ["black", "preto", swatch("#111111"), "Black: a noite sem estrelas é black."],
  ["white", "branco", swatch("#ffffff"), "White: a neve ⛄ e o leite 🥛 são white. Fala-se \"uait\"."],
  ["pink", "rosa", swatch("#f783ac"), "Pink: o porquinho 🐷 é pink."],
  ["orange", "laranja", swatch("#fd7e14"), "Orange é a cor laranja e também a fruta laranja 🍊!"],
  ["purple", "roxo", swatch("#7048e8"), "Purple: a uva 🍇 é purple. Fala-se \"pârpol\"."],
  ["brown", "marrom", swatch("#8b5a2b"), "Brown: o chocolate 🍫 é brown. Fala-se \"bráun\"."],
  ["gray", "cinza", swatch("#868e96"), "Gray: o elefante 🐘 é gray. Fala-se \"grei\"."],
];
const G1_COLOR_THINGS: readonly (readonly [string, string])[] = [
  ["🍌", "yellow"], ["🍓", "red"], ["🐸", "green"], ["🍊", "orange"], ["🍇", "purple"], ["🐘", "gray"], ["🐷", "pink"], ["🍫", "brown"], ["🍅", "red"], ["🥦", "green"],
];
const G1_colorThingGen = bankGen(G1_COLOR_THINGS.map(([pic, c]) => qEE("What color is it? (Que cor é?)", c,
  G1_COLORS.map((x) => x[0]).filter((x) => x !== c), [`${pic} é ${G1_COLORS.find((x) => x[0] === c)?.[1]}.`, enStep(`It's ${c}.`), "Para perguntar a cor: What color is it? Resposta: It's + cor."],
  { visual: glyph(pic, 4.6), say: "What color is it?" })));
const G1_COLOR_LESSON = lesson("Você vai dizer e reconhecer 11 cores em inglês.", [
  card("As cores do arco-íris 🌈", "Toque em cada cor e repita. Olhe a bolinha colorida enquanto fala!", [
    ex("red", "vermelho"), ex("orange", "laranja"), ex("yellow", "amarelo"), ex("green", "verde"), ex("blue", "azul"), ex("purple", "roxo"),
  ], `<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">${["#e03131", "#fd7e14", "#fcc419", "#2f9e44", "#1c7ed6", "#7048e8"].map((c) => `<span style="width:40px;height:40px;border-radius:50%;background:${c};display:inline-block"></span>`).join("")}</div>`),
  card("Mais cores 🎨", "Agora as cores que não estão no arco-íris.", [
    ex("pink", "rosa"), ex("brown", "marrom"), ex("black", "preto"), ex("white", "branco"), ex("gray", "cinza"),
  ]),
  card("Perguntando a cor ❓", "Para perguntar a cor de alguma coisa, dizemos What color is it? A resposta é It's e a cor.", [
    ex("What color is it?", "Que cor é?"), ex("It's yellow.", "É amarelo."), ex("It's red.", "É vermelho."),
  ]),
  card("Vamos fazer juntos 🍌", "Olhe a banana 🍌. Que cor é? É amarela. Em inglês: yellow. Então respondemos: It's yellow!", [
    ex("It's yellow.", "É amarela."),
  ], glyph("🍌", 3.6)),
  card("Resumo ⭐", "Cores: red, blue, green, yellow, black, white, pink, orange, purple, brown, gray. Pergunta: What color is it? Resposta: It's…"),
], "Brinque de 'I spy' (eu espio): diga 'I spy something red!' e a criança procura algo vermelho na casa.");

/* ---- Animals ---- */
const G1_ANIMALS: readonly Word[] = [
  ["dog", "cachorro", "🐶"], ["cat", "gato", "🐱"], ["bird", "pássaro", "🐦"], ["fish", "peixe", "🐟"], ["rabbit", "coelho", "🐰"],
  ["horse", "cavalo", "🐴"], ["cow", "vaca", "🐮"], ["pig", "porco", "🐷"], ["duck", "pato", "🦆"], ["sheep", "ovelha", "🐑"],
  ["frog", "sapo", "🐸"], ["monkey", "macaco", "🐵"], ["lion", "leão", "🦁"], ["tiger", "tigre", "🐯"], ["elephant", "elefante", "🐘"],
  ["bear", "urso", "🐻"], ["mouse", "rato", "🐭"], ["snake", "cobra", "🐍"], ["turtle", "tartaruga", "🐢"], ["giraffe", "girafa", "🦒"],
];
const G1_ANIMAL_SOUNDS: readonly (readonly [string, string, string])[] = [
  ["Woof! Woof!", "dog", "Au au! Em inglês o cachorro faz woof!"], ["Meow!", "cat", "Miau! Em inglês: meow!"], ["Moo!", "cow", "A vaca faz moo!"],
  ["Quack! Quack!", "duck", "O pato faz quack!"], ["Oink! Oink!", "pig", "O porco faz oink!"], ["Baa!", "sheep", "A ovelha faz baa!"],
  ["Roar!", "lion", "O leão ruge: roar!"], ["Tweet! Tweet!", "bird", "O passarinho faz tweet!"], ["Ribbit!", "frog", "O sapo faz ribbit!"], ["Neigh!", "horse", "O cavalo relincha: neigh!"],
];
const G1_soundGen = bankGen(G1_ANIMAL_SOUNDS.map(([snd, a, why]) => qEE(`🔊 <b>${snd}</b> Who says this?`, a,
  G1_ANIMAL_SOUNDS.map((x) => x[1]).filter((x) => x !== a), [why, enStep(`The ${a} says ${snd}`)], { say: `${snd} Who says this?` })));
const G1_ANIMAL_LESSON = lesson("Você vai falar o nome de 20 animais em inglês e até o som que eles fazem.", [
  card("Animais de casa 🏠", "Estes animais vivem perto da gente. Toque e repita.", [
    ex("dog", "cachorro 🐶"), ex("cat", "gato 🐱"), ex("bird", "pássaro 🐦"), ex("fish", "peixe 🐟"), ex("rabbit", "coelho 🐰"), ex("mouse", "rato 🐭"), ex("turtle", "tartaruga 🐢"),
  ], tiles([["🐶", "dog"], ["🐱", "cat"], ["🐦", "bird"], ["🐟", "fish"], ["🐰", "rabbit"]])),
  card("Animais da fazenda 🚜", "Na fazenda moram estes animais.", [
    ex("horse", "cavalo 🐴"), ex("cow", "vaca 🐮"), ex("pig", "porco 🐷"), ex("duck", "pato 🦆"), ex("sheep", "ovelha 🐑"), ex("frog", "sapo 🐸"),
  ]),
  card("Animais do zoológico 🦁", "No zoo (zoológico) vemos animais selvagens.", [
    ex("lion", "leão 🦁"), ex("tiger", "tigre 🐯"), ex("elephant", "elefante 🐘"), ex("monkey", "macaco 🐵"), ex("bear", "urso 🐻"), ex("giraffe", "girafa 🦒"), ex("snake", "cobra 🐍"),
  ]),
  card("Os sons dos animais 🔊", "Em inglês os animais 'falam' diferente! O cachorro não faz au au, faz woof.", [
    ex("Woof! Woof!", "cachorro"), ex("Meow!", "gato"), ex("Moo!", "vaca"), ex("Quack!", "pato"), ex("Oink!", "porco"),
  ]),
  card("Vamos fazer juntos 🐮", "Ouça: Moo! Quem faz moo? A vaca! Em inglês, vaca é cow. Então: the cow says moo!", [ex("The cow says moo!", "A vaca faz mu!")]),
  card("Resumo ⭐", "Casa: dog, cat, bird, fish. Fazenda: cow, pig, horse, duck. Zoo: lion, tiger, elephant, monkey. Cada um tem o seu som!"),
], "Leia um livro de figuras com animais e pergunte 'What's this?'. A criança responde em inglês e imita o som do animal.");

const G1_L1_MORE: TopicDef[] = [
  topic("en1_c1", "Colors (Cores)", mixGen(vocabGen(G1_COLORS), vocabGen(G1_COLORS), G1_colorThingGen), G1_COLOR_LESSON),
  topic("en1_a1", "Animals (Animais)", mixGen(vocabGen(G1_ANIMALS), vocabGen(G1_ANIMALS), G1_soundGen), G1_ANIMAL_LESSON),
];

/* ---- Family ---- */
const G1_FAMILY: readonly Word[] = [
  ["mother", "mãe", "", "Mother = mãe. Em casa chamamos de mom (mamãe)."], ["father", "pai", "", "Father = pai. Em casa chamamos de dad (papai)."],
  ["brother", "irmão", "", "Brother = irmão. Lembre: bro-ther, irmão menino."], ["sister", "irmã", "", "Sister = irmã. Lembre: sis-ter, irmã menina."],
  ["grandmother", "avó", "👵", "Grand + mother: a mãe grande = vovó (grandma)."], ["grandfather", "avô", "👴", "Grand + father: o pai grande = vovô (grandpa)."],
  ["baby", "bebê", "👶"], ["uncle", "tio", "", "Uncle = tio. Fala-se \"ânkol\"."], ["aunt", "tia", "", "Aunt = tia. Fala-se \"ént\"."],
  ["cousin", "primo", "", "Cousin = primo ou prima. Fala-se \"câzin\"."], ["family", "família", "👨‍👩‍👧‍👦"],
];
const G1_FAMILY_ITEMS: readonly Item[] = [
  qPE("Como se diz: Esta é minha mãe.", "This is my mother.", ["This is my father.", "This is my sister.", "This is my aunt."], ["This is my… = Este(a) é meu/minha…", "Mother = mãe."]),
  qPE("Como se diz: Este é meu pai.", "This is my father.", ["This is my mother.", "This is my brother.", "This is my uncle."], ["This is my… apresenta alguém.", "Father = pai."]),
  qPE("Como se diz: Este é meu irmão.", "This is my brother.", ["This is my sister.", "This is my father.", "This is my cousin."], ["Brother = irmão (menino).", "Sister = irmã (menina)."]),
  qPE("Como se diz: Esta é minha irmã.", "This is my sister.", ["This is my brother.", "This is my mother.", "This is my grandmother."], ["Sister = irmã.", "My = meu ou minha: em inglês é a mesma palavra!"]),
  qPE("A mãe da sua mãe é sua…", "grandmother", ["aunt", "sister", "cousin"], ["A mãe da mamãe é a vovó: grandmother.", "Grand + mother = vovó."]),
  qPE("O pai do seu pai é seu…", "grandfather", ["uncle", "brother", "father"], ["O pai do papai é o vovô: grandfather.", "Grand + father = vovô."]),
  qPE("O irmão da sua mãe é seu…", "uncle", ["cousin", "grandfather", "brother"], ["O irmão da mamãe ou do papai é o tio: uncle."]),
  qPE("A irmã do seu pai é sua…", "aunt", ["sister", "grandmother", "mother"], ["A irmã do papai ou da mamãe é a tia: aunt."]),
  qPE("O filho do seu tio é seu…", "cousin", ["brother", "uncle", "baby"], ["O filho ou a filha do tio é o primo ou a prima: cousin."]),
  qPE("Como chamamos a mamãe em casa?", "Mom", ["Dad", "Grandpa", "Uncle"], ["Mom = mamãe. Dad = papai.", "Mother e mom são a mesma pessoa: mom é o jeito carinhoso."]),
  qPE("Como chamamos o papai em casa?", "Dad", ["Mom", "Grandma", "Aunt"], ["Dad = papai.", "Father e dad são a mesma pessoa."]),
];
const G1_FAMILY_LESSON = lesson("Você vai apresentar as pessoas da sua família em inglês.", [
  card("Minha casa 🏠", "Estas são as pessoas que moram com a gente. Toque e repita.", [
    ex("mother", "mãe"), ex("father", "pai"), ex("brother", "irmão"), ex("sister", "irmã"), ex("baby", "bebê"),
  ]),
  card("Mom e Dad 💕", "Em casa, a criança chama a mãe de mom e o pai de dad. É como mamãe e papai.", [
    ex("Mom", "mamãe"), ex("Dad", "papai"), ex("Grandma", "vovó"), ex("Grandpa", "vovô"),
  ]),
  card("A família grande 👵👴", "Grand quer dizer grande: grandmother é a avó, grandfather é o avô. E também temos tios e primos.", [
    ex("grandmother", "avó"), ex("grandfather", "avô"), ex("uncle", "tio"), ex("aunt", "tia"), ex("cousin", "primo, prima"),
  ]),
  card("Apresentando 🙋", "Para mostrar alguém, dizemos This is my e a pessoa. My serve para meu e para minha!", [
    ex("This is my mother.", "Esta é minha mãe."), ex("This is my brother.", "Este é meu irmão."), ex("I love my family!", "Eu amo minha família!"),
  ]),
  card("Vamos fazer juntos 👨‍👩‍👧", "A mãe da mamãe é a vovó. Vovó em inglês é grandmother. Então: This is my grandmother!", [ex("This is my grandmother.", "Esta é minha avó.")]),
  card("Resumo ⭐", "mother, father, brother, sister, baby, grandmother, grandfather, uncle, aunt, cousin. Para apresentar: This is my…"),
], "Pegue fotos da família e apresente cada pessoa em inglês: This is my dad! Ligue para os avós e diga Hi, Grandma!");

/* ---- Body ---- */
const G1_BODY: readonly Word[] = [
  ["head", "cabeça", "", "Head = cabeça. Toque na cabeça e diga head!"], ["hair", "cabelo", "", "Hair = cabelo. Fala-se \"rér\"."],
  ["eye", "olho", "👁️", "Eye = olho. Fala-se \"ai\". Dois olhos: eyes."], ["ear", "orelha", "👂", "Ear = orelha. Fala-se \"ir\"."],
  ["nose", "nariz", "👃", "Nose = nariz. Fala-se \"nouz\"."], ["mouth", "boca", "👄", "Mouth = boca. Fala-se \"mauth\", com a língua entre os dentes no fim."],
  ["tooth", "dente", "🦷", "Tooth = dente. Vários dentes: teeth!"], ["hand", "mão", "✋"], ["arm", "braço", "💪"],
  ["leg", "perna", "🦵"], ["foot", "pé", "🦶", "Foot = pé. Dois pés: feet!"], ["finger", "dedo", "", "Finger = dedo da mão. Conte: one finger, two fingers…"],
  ["face", "rosto", "", "Face = rosto. Fala-se \"feis\"."],
];
const G1_TOUCH: readonly (readonly [string, string])[] = [
  ["head", "na cabeça"], ["nose", "no nariz"], ["mouth", "na boca"], ["ears", "nas orelhas"], ["eyes", "nos olhos"],
  ["hair", "no cabelo"], ["arm", "no braço"], ["leg", "na perna"], ["foot", "no pé"], ["face", "no rosto"], ["hands", "nas mãos"],
];
const G1_touchGen = bankGen(G1_TOUCH.map(([en, pt]) => qEP(`🔊 <b>Touch your ${en}!</b>`, `Toque ${pt}!`,
  G1_TOUCH.filter((x) => x[0] !== en).map((x) => `Toque ${x[1]}!`), [`Touch your ${en}! = Toque ${pt}!`, enStep(`Touch your ${en}!`), "Brinque de 'Simon says' (o mestre mandou) em casa com estas ordens!"],
  { say: `Touch your ${en}!` })));
const G1_BODY_LESSON = lesson("Você vai dizer as partes do corpo e seguir ordens como Touch your nose!", [
  card("O rosto 🙂", "Vamos começar pelo rosto. Toque em cada parte do seu rosto enquanto fala.", [
    ex("face", "rosto"), ex("eye", "olho"), ex("ear", "orelha"), ex("nose", "nariz"), ex("mouth", "boca"), ex("tooth", "dente"), ex("hair", "cabelo"),
  ], tiles([["👁️", "eye"], ["👂", "ear"], ["👃", "nose"], ["👄", "mouth"], ["🦷", "tooth"]])),
  card("O corpo 🧍", "Agora o resto do corpo. Mexa cada parte enquanto fala!", [
    ex("head", "cabeça"), ex("arm", "braço"), ex("hand", "mão"), ex("finger", "dedo"), ex("leg", "perna"), ex("foot", "pé"),
  ]),
  card("Um ou dois? ✌️", "Quando há mais de um, quase sempre colocamos s: eyes, ears, hands. Mas cuidado: um pé é foot e dois pés são feet; um dente é tooth e vários são teeth.", [
    ex("two eyes", "dois olhos"), ex("two hands", "duas mãos"), ex("two feet", "dois pés"), ex("teeth", "dentes"),
  ]),
  card("Vamos fazer juntos: Simon says! 🎮", "No jogo, o mestre manda e você faz. Touch your nose quer dizer toque no seu nariz. Ouça e faça!", [
    ex("Touch your nose!", "Toque no seu nariz!"), ex("Touch your head!", "Toque na sua cabeça!"), ex("Clap your hands!", "Bata palmas!"),
  ]),
  card("Resumo ⭐", "Rosto: face, eyes, ears, nose, mouth, hair. Corpo: head, arms, hands, fingers, legs, feet. Ordem: Touch your…!"),
], "Cante 'Head, shoulders, knees and toes' tocando cada parte. Depois brinque de Simon says: quem errar a parte do corpo paga uma prenda!");

/* ---- Classroom and toys ---- */
const G1_THINGS: readonly Word[] = [
  ["book", "livro", "📕"], ["pencil", "lápis", "✏️"], ["pen", "caneta", "🖊️"], ["eraser", "borracha", "", "Eraser = borracha (de apagar). Erase = apagar."],
  ["ruler", "régua", "📏"], ["scissors", "tesoura", "✂️", "Scissors (tesoura) sempre termina com s em inglês."], ["bag", "mochila", "🎒"],
  ["desk", "carteira", "", "Desk = a mesa do aluno, a carteira."], ["chair", "cadeira", "🪑"], ["crayon", "giz de cera", "🖍️"], ["notebook", "caderno", "📓"],
  ["ball", "bola", "⚽"], ["doll", "boneca", "", "Doll = boneca. Fala-se \"dól\"."], ["teddy bear", "ursinho de pelúcia", "🧸"], ["car", "carrinho", "🚗"],
  ["robot", "robô", "🤖"], ["kite", "pipa", "🪁"], ["yo-yo", "ioiô", "🪀"],
];
const G1_THINGS_LESSON = lesson("Você vai dizer o nome do material escolar e dos brinquedos em inglês.", [
  card("Na mochila 🎒", "Abra a mochila e diga o nome de cada coisa em inglês.", [
    ex("bag", "mochila"), ex("book", "livro"), ex("notebook", "caderno"), ex("pencil", "lápis"), ex("pen", "caneta"), ex("eraser", "borracha"), ex("ruler", "régua"), ex("scissors", "tesoura"), ex("crayon", "giz de cera"),
  ], tiles([["🎒", "bag"], ["📕", "book"], ["✏️", "pencil"], ["📏", "ruler"], ["✂️", "scissors"], ["🖍️", "crayon"]])),
  card("Na sala de aula 🏫", "Na sala também temos móveis.", [ex("desk", "carteira"), ex("chair", "cadeira"), ex("classroom", "sala de aula")]),
  card("Brinquedos 🧸", "Hora de brincar! Toys quer dizer brinquedos.", [
    ex("ball", "bola"), ex("doll", "boneca"), ex("teddy bear", "ursinho de pelúcia"), ex("car", "carrinho"), ex("robot", "robô"), ex("kite", "pipa"), ex("yo-yo", "ioiô"),
  ]),
  card("Vamos fazer juntos ✏️", "Pegue o seu lápis. Lápis em inglês é pencil. Mostre e diga: This is my pencil!", [ex("This is my pencil.", "Este é o meu lápis."), ex("This is my ball.", "Esta é a minha bola.")]),
  card("Resumo ⭐", "Escola: bag, book, notebook, pencil, pen, eraser, ruler, scissors, crayon, desk, chair. Brinquedos: ball, doll, teddy bear, car, robot, kite, yo-yo."),
], "Antes de ir para a escola, arrume a mochila falando em inglês: book, check! pencil, check! Assim você treina todo dia.");

/* ---- What's this? ---- */
const G1_THIS: readonly (readonly [string, string])[] = [
  ["🐱", "a cat"], ["🐶", "a dog"], ["🐟", "a fish"], ["🐦", "a bird"], ["🐰", "a rabbit"], ["🐮", "a cow"], ["🦁", "a lion"],
  ["🐘", "an elephant"], ["🐙", "an octopus"], ["🍎", "an apple"], ["🥚", "an egg"], ["☂️", "an umbrella"], ["🍊", "an orange"],
  ["📕", "a book"], ["✏️", "a pencil"], ["🎒", "a bag"], ["⚽", "a ball"], ["🚗", "a car"], ["🤖", "a robot"], ["🪁", "a kite"], ["🧸", "a teddy bear"], ["🪑", "a chair"],
];
function G1_thisGen(r: Rnd, tier = 1): GenCore {
  const mode = Math.floor(r() * 3);
  if (mode === 2) {
    const [pic, c] = pickOf(r, G1_COLOR_THINGS);
    return {
      prompt: "What color is it?", visual: glyph(pic, 4.6), speakPromptLang: EN,
      answerText: `It's ${c}.`, wrong: G1_COLORS.map((x) => `It's ${x[0]}.`).filter((x) => x !== `It's ${c}.`),
      steps: [{ text: `Primeiro pense na cor em inglês: ${c}. Depois coloque antes It's (é).` }, enStep(`What color is it? It's ${c}.`)], speakAnswerLang: EN, tier,
    };
  }
  const [pic, thing] = pickOf(r, G1_THIS);
  if (mode === 0) {
    return {
      prompt: "What's this?", visual: glyph(pic, 4.6), speakPromptLang: EN,
      answerText: `It's ${thing}.`, wrong: G1_THIS.filter((x) => x[1] !== thing).map((x) => `It's ${x[1]}.`),
      steps: [{ text: `What's this? quer dizer: o que é isto? Respondemos com It's (é) e a coisa.` }, enStep(`It's ${thing}.`),
        { text: thing.startsWith("an ") ? "Repare: antes de som de vogal (a, e, i, o, u) usamos an: an apple, an egg." : "Antes da coisa vem a palavrinha a (um, uma): a cat, a ball." }], speakAnswerLang: EN, tier,
    };
  }
  const asked = r() < 0.5 ? thing : pickOf(r, G1_THIS.filter((x) => x[1] !== thing))[1];
  const yes = asked === thing;
  return {
    prompt: `Is it ${asked}?`, visual: glyph(pic, 4.6), speakPromptLang: EN,
    answerText: yes ? "Yes, it is." : "No, it isn't.", wrong: [yes ? "No, it isn't." : "Yes, it is.", "Yes, I am.", "No, I'm not."],
    steps: [{ text: `A pergunta é: é ${asked}? A figura mostra ${thing}.` }, enStep(yes ? "Yes, it is." : `No, it isn't. It's ${thing}.`),
      { text: "Para Is it…? respondemos Yes, it is (sim, é) ou No, it isn't (não, não é)." }], speakAnswerLang: EN, tier,
  };
}
const G1_THIS_LESSON = lesson("Você vai perguntar e responder What's this? e Is it a…? em inglês.", [
  card("O que é isto? 🤔", "Para perguntar o que é uma coisa, dizemos What's this? A resposta começa com It's, que quer dizer é.", [
    ex("What's this?", "O que é isto?"), ex("It's a cat.", "É um gato."), ex("It's a ball.", "É uma bola."),
  ]),
  card("A ou an? 🍎", "Antes da coisa vem a, que quer dizer um ou uma. Se a palavra começa com som de vogal, usamos an.", [
    ex("a dog", "um cachorro"), ex("a book", "um livro"), ex("an apple", "uma maçã"), ex("an egg", "um ovo"), ex("an elephant", "um elefante"),
  ]),
  card("É ou não é? ✅❌", "Se alguém pergunta Is it a dog?, respondemos sim, é ou não, não é.", [
    ex("Is it a dog?", "É um cachorro?"), ex("Yes, it is.", "Sim, é."), ex("No, it isn't.", "Não, não é."),
  ]),
  card("E a cor? 🎨", "Também podemos perguntar a cor.", [ex("What color is it?", "Que cor é?"), ex("It's green.", "É verde.")]),
  card("Vamos fazer juntos 🐶", "Olhe: 🐶. What's this? É um cachorro: dog. Começa com som de consoante, então usamos a: It's a dog!", [ex("What's this?", "O que é isto?"), ex("It's a dog.", "É um cachorro.")], glyph("🐶", 3.4)),
  card("Resumo ⭐", "What's this? → It's a… (ou an… antes de vogal). Is it a…? → Yes, it is. / No, it isn't. What color is it? → It's…"),
], "Faça uma 'caixa misteriosa': coloque um brinquedo dentro, a criança tateia e pergunta Is it a ball? Quem acertar troca de lugar.");

const G1_L2: TopicDef[] = [
  topic("en1_f1", "Family (Família)", mixGen(vocabGen(G1_FAMILY), bankGen(G1_FAMILY_ITEMS)), G1_FAMILY_LESSON),
  topic("en1_body", "My Body (O corpo)", mixGen(vocabGen(G1_BODY), vocabGen(G1_BODY), G1_touchGen), G1_BODY_LESSON),
  topic("en1_s1", "School Things and Toys (Escola e brinquedos)", vocabGen(G1_THINGS), G1_THINGS_LESSON),
  topic("en1_what", "What's this? It's a… (O que é isto?)", G1_thisGen, G1_THIS_LESSON),
];

export const ENGL_G1: Record<number, TopicDef[]> = { 1: [...G1_L1, ...G1_L1_MORE], 2: G1_L2 };
