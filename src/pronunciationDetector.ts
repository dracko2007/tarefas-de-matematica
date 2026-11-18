// pronunciationDetector.ts — Detector de Erros de Pronúncia com IA
// Detecta, classifica e sugere correções para erros de pronúncia

export interface PronunciationError {
  word: string;
  expected: string;
  actual: string;
  errorType: "substitution" | "omission" | "insertion" | "transposition";
  severity: "minor" | "moderate" | "critical";
  position: number;
  confidence: number; // 0-100
}

export interface PronunciationAnalysis {
  totalWords: number;
  correctWords: number;
  errorCount: number;
  accuracyPercent: number;
  errors: PronunciationError[];
  phoneticallyClose: string[]; // palavras que soam parecido
  suggestions: string[];
  overallSeverity: "excellent" | "good" | "needs-work" | "poor";
}

// ============ FONÉTICA E SIMILARITY ============

// Mapas de sons parecidos (para cada idioma)
const PHONETIC_SIMILARITIES = {
  "en-US": {
    "th": ["s", "f"],
    "v": ["b", "f"],
    "l": ["r"],
    "sh": ["ch", "s"],
    "z": ["s"],
    "ng": ["n"],
  },
  "pt-BR": {
    "lh": ["li"],
    "nh": ["ni"],
    "ch": ["sh"],
    "j": ["zh", "sh"],
    "s": ["z", "ss"],
    "r": ["rr", "hr"],
  },
  "ja-JP": {
    "ら": ["だ"],
    "さ": ["しゃ"],
    "た": ["だ"],
    "か": ["が"],
    "ぱ": ["ば"],
  },
};

/**
 * Calcular distância de Levenshtein (edit distance)
 * Quanto menor, mais parecido
 */
export const levenshteinDistance = (str1: string, str2: string): number => {
  const track = Array(str2.length + 1)
    .fill(0)
    .map(() => Array(str1.length + 1).fill(0));

  for (let i = 0; i <= str1.length; i += 1) {
    track[0][i] = i;
  }

  for (let j = 0; j <= str2.length; j += 1) {
    track[j][0] = j;
  }

  for (let j = 1; j <= str2.length; j += 1) {
    for (let i = 1; i <= str1.length; i += 1) {
      const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
      track[j][i] = Math.min(
        track[j][i - 1] + 1,
        track[j - 1][i] + 1,
        track[j - 1][i - 1] + indicator
      );
    }
  }

  return track[str2.length][str1.length];
};

/**
 * Calcular similaridade (0-100)
 */
export const calculateSimilarity = (str1: string, str2: string): number => {
  const distance = levenshteinDistance(str1.toLowerCase(), str2.toLowerCase());
  const maxLength = Math.max(str1.length, str2.length);
  return Math.round(((maxLength - distance) / maxLength) * 100);
};

/**
 * Detectar se dois sons são foneticamente próximos
 */
const isPhonematicallyClose = (
  word1: string,
  word2: string,
  language: string
): boolean => {
  const lang = language as keyof typeof PHONETIC_SIMILARITIES;
  const similarities = PHONETIC_SIMILARITIES[lang] || {};

  const lowerWord1 = word1.toLowerCase();
  const lowerWord2 = word2.toLowerCase();

  for (const [key, value] of Object.entries(similarities)) {
    if (lowerWord1.includes(key)) {
      for (const sim of value) {
        if (lowerWord2.includes(sim)) return true;
      }
    }
  }

  return false;
};

/**
 * Classificar tipo de erro (Levenshtein-based)
 */
const classifyError = (
  expected: string,
  actual: string
): PronunciationError["errorType"] => {
  const exp = expected.toLowerCase();
  const act = actual.toLowerCase();

  // Omissão: actual é mais curto
  if (act.length < exp.length && exp.includes(act)) {
    return "omission";
  }

  // Inserção: actual é mais longo
  if (act.length > exp.length && act.includes(exp)) {
    return "insertion";
  }

  // Substituição: mesmo comprimento, caracteres diferentes
  if (act.length === exp.length) {
    return "substitution";
  }

  // Transposição: caracteres trocados
  if (
    act.length === exp.length &&
    act[0] === exp[1] &&
    act[1] === exp[0]
  ) {
    return "transposition";
  }

  return "substitution"; // default
};

/**
 * Determinar severidade do erro
 */
const determineSeverity = (
  similarity: number,
  errorType: PronunciationError["errorType"],
  language: string,
  expected: string,
  actual: string
): PronunciationError["severity"] => {
  // Muito semelhante = erro menor
  if (similarity > 85) {
    return "minor";
  }

  // Foneticamente próximo = moderado
  if (isPhonematicallyClose(expected, actual, language) || similarity > 70) {
    return "moderate";
  }

  // Muito diferente = crítico
  return "critical";
};

// ============ MAIN DETECTOR ============

/** Palavras para comparar: o reconhecedor de voz não escreve pontuação nem maiúsculas ("Goodbye!" → "goodbye"). */
const wordsOf = (text: string, language: string): string[] => {
  const words = text.normalize("NFC").toLowerCase().replace(/[’‘`]/g, "'")
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)) // katakana → hiragana: a voz pode escrever de qualquer jeito
    .replace(/[^\p{L}\p{M}\p{N}']+/gu, " ").split(" ").filter((w) => w.length > 0);
  // Japonês não separa palavras por espaço: compara caractere a caractere para dar crédito parcial.
  return language === "ja-JP" ? words.flatMap((w) => [...w]) : words;
};

export class PronunciationDetector {
  private language: "en-US" | "pt-BR" | "ja-JP";

  constructor(language: "en-US" | "pt-BR" | "ja-JP") {
    this.language = language;
  }

  /**
   * Analisar pronunciação completa (frase inteira)
   */
  analyze(expected: string, actual: string): PronunciationAnalysis {
    const expectedWords = wordsOf(expected, this.language);
    const actualWords = wordsOf(actual, this.language);

    const errors: PronunciationError[] = [];
    const phoneticallyClose: string[] = [];
    let correctWords = 0;

    // Comparar palavra por palavra
    const maxWords = Math.max(expectedWords.length, actualWords.length);

    for (let i = 0; i < maxWords; i++) {
      const exp = expectedWords[i] || "";
      const act = actualWords[i] || "";

      if (!exp && act) {
        // Inserção de palavra extra
        errors.push({
          word: act,
          expected: "(nada)",
          actual: act,
          errorType: "insertion",
          severity: "moderate",
          position: i,
          confidence: 95,
        });
      } else if (exp && !act) {
        // Omissão de palavra
        errors.push({
          word: exp,
          expected: exp,
          actual: "(omitido)",
          errorType: "omission",
          severity: "critical",
          position: i,
          confidence: 95,
        });
      } else if (exp && act) {
        const similarity = calculateSimilarity(exp, act);

        if (similarity === 100) {
          // Palavra correta
          correctWords++;
        } else if (similarity >= 60) {
          // Erro detectado
          const errorType = classifyError(exp, act);
          const severity = determineSeverity(
            similarity,
            errorType,
            this.language,
            exp,
            act
          );

          errors.push({
            word: exp,
            expected: exp,
            actual: act,
            errorType,
            severity,
            position: i,
            confidence: similarity,
          });

          if (isPhonematicallyClose(exp, act, this.language)) {
            phoneticallyClose.push(`${exp} ≈ ${act}`);
          }
        }
      }
    }

    const accuracyPercent = Math.round((correctWords / maxWords) * 100);

    return {
      totalWords: maxWords,
      correctWords,
      errorCount: errors.length,
      accuracyPercent: isNaN(accuracyPercent) ? 0 : accuracyPercent,
      errors,
      phoneticallyClose,
      suggestions: this.generateSuggestions(errors, expectedWords, actualWords),
      overallSeverity: this.getOverallSeverity(errors, accuracyPercent),
    };
  }

  /**
   * Gerar sugestões de melhoria
   */
  private generateSuggestions(
    errors: PronunciationError[],
    expectedWords: string[],
    actualWords: string[]
  ): string[] {
    const suggestions: string[] = [];

    if (errors.length === 0) {
      suggestions.push("✅ Perfeito! Sua pronúncia está excelente!");
      return suggestions;
    }

    // Agrupar erros por tipo
    const byType = {
      substitution: errors.filter(e => e.errorType === "substitution"),
      omission: errors.filter(e => e.errorType === "omission"),
      insertion: errors.filter(e => e.errorType === "insertion"),
      transposition: errors.filter(e => e.errorType === "transposition"),
    };

    if (byType.substitution.length > 0) {
      suggestions.push(
        `⚠️ Você substituiu ${byType.substitution.length} som(ns). Tente ouvir com mais atenção.`
      );
    }

    if (byType.omission.length > 0) {
      suggestions.push(
        `⚠️ Você pulou ${byType.omission.length} palavra(s). Leia mais lentamente.`
      );
    }

    if (byType.insertion.length > 0) {
      suggestions.push(
        `⚠️ Você adicionou ${byType.insertion.length} som(ns) extra(s). Concentre-se.`
      );
    }

    // Feedback positivo
    const totalWords = expectedWords.length;
    const accuracy = Math.round((1 - errors.length / totalWords) * 100);

    if (accuracy >= 80) {
      suggestions.push(
        "🎉 Muito bom! Você está no caminho certo. Continue praticando!"
      );
    } else if (accuracy >= 60) {
      suggestions.push(
        "💪 Bom esforço! Pratique os sons mais desafiadores isoladamente."
      );
    } else {
      suggestions.push(
        "📖 Tente ler o texto na velocidade natural primeira, depois repita mais devagar."
      );
    }

    return suggestions;
  }

  /**
   * Determinar severidade geral
   */
  private getOverallSeverity(
    errors: PronunciationError[],
    accuracyPercent: number
  ): PronunciationAnalysis["overallSeverity"] {
    if (accuracyPercent === 100) return "excellent";
    if (accuracyPercent >= 80) return "good";
    if (accuracyPercent >= 60) return "needs-work";
    return "poor";
  }

  /**
   * Obter detalhes de um erro específico
   */
  getErrorExplanation(error: PronunciationError): string {
    const explanations: Record<string, string> = {
      substitution: `Você disse "${error.actual}" em vez de "${error.expected}". O som é diferente.`,
      omission: `Você omitiu a palavra "${error.expected}".`,
      insertion: `Você adicionou "${error.actual}" que não deveria estar lá.`,
      transposition: `Você trocou a ordem dos sons em "${error.expected}".`,
    };

    return explanations[error.errorType] || "Erro de pronúncia detectado.";
  }
}

// ============ HELPER: Criar Detectores por Idioma ============

export const createEnglishDetector = () => new PronunciationDetector("en-US");
export const createPortugueseDetector = () => new PronunciationDetector("pt-BR");
export const createJapaneseDetector = () => new PronunciationDetector("ja-JP");

// ============ COMPARAÇÃO RÁPIDA ============

export const quickPronunciationCheck = (
  expected: string,
  actual: string
): { match: boolean; similarity: number; feedback: string } => {
  const similarity = calculateSimilarity(expected, actual);
  const match = similarity === 100;

  let feedback = "";
  if (match) {
    feedback = "✅ Perfeito!";
  } else if (similarity >= 80) {
    feedback = "🎯 Muito perto! Pequeno detalhe a corrigir.";
  } else if (similarity >= 60) {
    feedback = "⚠️ Você está no caminho certo, mas precisa melhorar.";
  } else {
    feedback = "❌ Muito diferente. Tente novamente com mais atenção.";
  }

  return { match, similarity, feedback };
};
