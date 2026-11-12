// speech.ts — prepara o texto para a voz (Google TTS): tira emojis e símbolos e divide nas
// pontuações para o player fazer pausas. O TTS lê "." e "()" sem pausa nenhuma, o que
// deixa a fala corrida e difícil de entender para quem está aprendendo.

/** pausa depois de ponto final, ?, !, ;, :, reticências e parênteses */
export const PAUSE_LONG_MS = 1000;
/** pausa depois de vírgula, travessão e separadores (·, →, lacunas ___) */
export const PAUSE_SHORT_MS = 500;

export interface SpeechSegment {
  /** o que o TTS deve ler (sem emojis nem símbolos) */
  text: string;
  /** silêncio depois deste trecho, em milissegundos */
  pauseMs: number;
}

// Emojis, variações (FE0F), junções (200D), bandeiras e tons de pele.
const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\u{FE0F}\u{200D}\u{20E3}]/gu;
// Separadores visuais (setas, ponto médio, ⬜ das contas, lacunas ___) viram pausa curta em vez de serem lidos.
const VISUAL_SEPARATORS = /[\u2190-\u21FF\u27A1\u2B05-\u2B07\u00B7\u2022\u25CF\u25CB\u2605\u2606\u2713\u2714\u2717\u2718\u2B1C]|_{2,}/g;
// Pontuação que separa trechos. "." e "," só contam quando seguidos de espaço ou fim:
// "1.000" e "0,5" continuam inteiros. O ":" de "3:30" também.
const SEPARATOR = /(\.{2,}|…|[.!?;:](?=\s|$)|[。！？]|,(?=\s)|[、，]|[()（）[\]]|\s[—–]\s|—)/u;
const HAS_WORD = /[\p{L}\p{N}]/u;

function isLong(sep: string): boolean {
  return /^(\.{2,}|…|[.!?;:。！？()（）[\]])$/u.test(sep);
}

/** Texto limpo, sem emojis e com os separadores visuais trocados por ", " (pausa curta). */
export function cleanForSpeech(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(VISUAL_SEPARATORS, ", ")
    .replace(EMOJI, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Divide o texto em trechos com a pausa que vem depois de cada um. */
export function speechSegments(raw: string): SpeechSegment[] {
  const parts = cleanForSpeech(raw).split(SEPARATOR);
  const out: SpeechSegment[] = [];
  let pending = "";
  for (let i = 0; i < parts.length; i += 2) {
    const text = (parts[i] ?? "").trim();
    const sep = parts[i + 1];
    pending = `${pending} ${text}`.trim();
    if (sep === undefined) {
      if (HAS_WORD.test(pending)) out.push({ text: pending, pauseMs: 0 });
      break;
    }
    const pauseMs = isLong(sep) ? PAUSE_LONG_MS : PAUSE_SHORT_MS;
    if (!HAS_WORD.test(pending)) {
      // só pontuação ou símbolos: não há o que ler, mas a pausa vale para o trecho anterior
      const last = out[out.length - 1];
      if (last) last.pauseMs = Math.max(last.pauseMs, pauseMs);
      pending = "";
      continue;
    }
    // "?" e "!" ficam no texto: o TTS usa para entonar a pergunta e a exclamação
    out.push({ text: /^[?!？！]$/u.test(sep) ? `${pending}${sep}` : pending, pauseMs });
    pending = "";
  }
  if (out.length) out[out.length - 1].pauseMs = 0;
  return out;
}
