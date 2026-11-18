// voiceAnswer.ts — entende a resposta falada (pt-BR) e acha a alternativa certa.
// Serve a quem ainda não lê: vê o "20" na tela, diz "vinte" e o app toca na alternativa.

const norm = (s: string): string =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9,.\s−-]/g, " ").replace(/\s+/g, " ").trim();

// "meia" = seis, como se diz ao telefone
const WORDS: Record<string, number> = {
  zero: 0, um: 1, uma: 1, meia: 6, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9,
  dez: 10, onze: 11, doze: 12, treze: 13, catorze: 14, quatorze: 14, quinze: 15, dezesseis: 16, dezasseis: 16,
  dezessete: 17, dezassete: 17, dezoito: 18, dezenove: 19, dezanove: 19,
  vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90,
  cem: 100, cento: 100, duzentos: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500,
  seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900,
};

/** "dois mil e quinhentos" → 2500; null se não houver nenhuma palavra de número.
 *  Aceita o que o Whisper escreve: "vinte-e-dois.", "vinte e 3", "Dois mil". */
export function wordsToNumber(text: string): number | null {
  let total = 0, cur = 0, seen = false;
  const tokens = norm(text).replace(/(?<=[a-z])-(?=[a-z])/g, " ").split(" ").map((x) => x.replace(/[.,]+$/, ""));
  for (const [i, t] of tokens.entries()) {
    if (t in WORDS) { cur += WORDS[t]; seen = true; }
    else if (/^\d+$/.test(t) && (seen || /^mil(hao|hoes)?$/.test(tokens[i + 1] ?? ""))) { cur += Number(t); seen = true; } // "vinte e 3", "10 mil"
    else if (t === "mil") { total += (cur || 1) * 1000; cur = 0; seen = true; }
    else if (t === "milhao" || t === "milhoes") { total += (cur || 1) * 1e6; cur = 0; seen = true; }
  }
  return seen ? total + cur : null;
}

/** "1.250" → 1250, "2,5" → 2.5, "−3" → -3; null se não for só um número */
export function parseNumeric(s: string): number | null {
  let t = s.trim().replace(/[−–]/g, "-").replace(/\s/g, "");
  if (!/^-?\d[\d.,]*$/.test(t)) return null;
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, "");
  const n = Number(t.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** números que a fala pode estar dizendo (dígitos soltos ou por extenso) */
export function spokenNumbers(transcript: string): number[] {
  const out: number[] = [];
  const w = wordsToNumber(transcript);
  if (w !== null) {
    // "menos três" → -3 (mas "3" também fica como hipótese)
    if (/\bmenos\b/.test(norm(transcript))) out.push(-w);
    out.push(w);
    return out; // com palavras na fala, os dígitos soltos ("10 mil") já foram somados acima
  }
  // "1 250" / "20 000": o reconhecedor separa o milhar com espaço
  for (const m of transcript.replace(/(?<=\d) (?=\d{3}(?!\d))/g, "").match(/-?\d[\d.,]*\d|\d/g) ?? []) {
    const n = parseNumeric(m);
    if (n !== null) out.push(n);
  }
  return out;
}

/** índice da alternativa que a fala escolheu, ou -1 se não deu para saber */
export function matchSpoken(transcripts: string[], choices: string[]): number {
  const nums = transcripts.flatMap(spokenNumbers);
  const vals = choices.map(parseNumeric);
  for (const n of nums) {
    const hits = vals.flatMap((v, i) => (v === n ? [i] : []));
    if (hits.length === 1) return hits[0];
  }
  // alternativas em texto (frações, palavras): a fala tem de conter a alternativa inteira
  for (const tr of transcripts) {
    const heard = ` ${norm(tr)} `;
    const hits = choices.flatMap((c, i) => {
      const nc = norm(c);
      return nc.length >= 2 && vals[i] === null && heard.includes(` ${nc} `) ? [i] : [];
    });
    if (hits.length === 1) return hits[0];
  }
  return -1;
}

/** A pergunta já diz o número por extenso ("Qual é o número noventa e oito?") e a resposta é esse número:
 *  a criança teria de ler os algarismos na tela, então falar a resposta não vale. */
export function promptNamesAnswer(promptText: string, answerText: string): boolean {
  const ans = parseNumeric(answerText);
  if (ans === null) return false;
  const plain = promptText.replace(/<[^>]*>/g, " ");
  // "um"/"uma" são artigos ("Qual é um número…", "uma dezena"): só contam como número no fim da pergunta ("o número um?")
  const tokens = norm(plain).split(" ");
  const last = tokens.length - 1;
  const kept = tokens.filter((t, i) => (t !== "um" && t !== "uma") || i === last);
  return wordsToNumber(kept.join(" ")) === ans;
}
