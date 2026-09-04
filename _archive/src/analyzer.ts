// analyzer.ts — Analisador de Respostas com Claude (IA Ativa)
// Detecta erros, fornece feedback e aprende com o aluno

interface AnalysisRequest {
  language: "en-US" | "pt-BR" | "ja-JP";
  expectedAnswer: string;
  userAnswer: string;
  questionType: "grammar" | "vocabulary" | "pronunciation" | "reading" | "writing";
  context?: string; // contexto da pergunta
}

interface AnalysisResponse {
  isCorrect: boolean;
  confidence: number; // 0-100
  errorType?: string; // "grammar", "spelling", "pronunciation", "meaning"
  explanation: string;
  correction?: string;
  suggestions: string[];
  encouragement: string;
}

// ============ LANGUAGE-SPECIFIC ANALYZERS ============

const EnglishAnalyzer = {
  async analyzePronunciation(expected: string, actual: string): Promise<AnalysisResponse> {
    const prompt = `
You are an expert English pronunciation coach.

Expected Pronunciation: "${expected}"
User Pronunci: "${actual}"

Analyze the pronunciation difference. If the user mispronounced:
1. Identify which words were wrong
2. Explain how to correct them
3. Provide 2-3 specific suggestions for improvement
4. Be encouraging and supportive

Respond in Portuguese (Brazilian Portuguese).

Format your response as JSON:
{
  "isCorrect": boolean,
  "confidence": number (0-100),
  "errorType": "pronunciation" | null,
  "explanation": "string explaining the error",
  "correction": "correct pronunciation",
  "suggestions": ["suggestion 1", "suggestion 2"],
  "encouragement": "supportive message"
}`;

    return callClaudeAPI(prompt);
  },

  async analyzeGrammar(expected: string, userAnswer: string, context: string): Promise<AnalysisResponse> {
    const prompt = `
You are an expert English grammar teacher.

Question Context: "${context}"
Expected Answer: "${expected}"
User's Answer: "${userAnswer}"

Analyze if the grammar is correct. If not:
1. Identify the grammar error
2. Explain the rule
3. Show the correct form
4. Provide helpful tips

Respond in Portuguese (Brazilian Portuguese).

Format your response as JSON:
{
  "isCorrect": boolean,
  "confidence": number (0-100),
  "errorType": "grammar" | "word-choice" | null,
  "explanation": "string",
  "correction": "correct sentence",
  "suggestions": ["tip 1", "tip 2"],
  "encouragement": "supportive message"
}`;

    return callClaudeAPI(prompt);
  },

  async analyzeVocabulary(expected: string, userAnswer: string): Promise<AnalysisResponse> {
    const prompt = `
You are a vocabulary expert for English learners.

Expected Word/Definition: "${expected}"
User's Answer: "${userAnswer}"

Evaluate the vocabulary usage. Respond in Portuguese.

Format as JSON:
{
  "isCorrect": boolean,
  "confidence": number,
  "errorType": "vocabulary" | "meaning" | null,
  "explanation": "explanation",
  "correction": "correct word or definition",
  "suggestions": ["example 1", "example 2", "related word"],
  "encouragement": "message"
}`;

    return callClaudeAPI(prompt);
  },
};

const PortugueseAnalyzer = {
  async analyzePronunciation(expected: string, actual: string): Promise<AnalysisResponse> {
    const prompt = `
Você é um especialista em pronúncia e sotaque português brasileiro.

Pronúncia Esperada: "${expected}"
Pronúncia do Aluno: "${actual}"

Analise a diferença. Se pronunciou errado:
1. Identifique as palavras erradas
2. Explique como corrigir
3. Dê 2-3 sugestões específicas
4. Seja encorajador

Responda em português brasileiro no formato JSON:
{
  "isCorrect": boolean,
  "confidence": number (0-100),
  "errorType": "pronunciation" | null,
  "explanation": "explicação do erro",
  "correction": "pronúncia correta",
  "suggestions": ["sugestão 1", "sugestão 2"],
  "encouragement": "mensagem encorajadora"
}`;

    return callClaudeAPI(prompt);
  },

  async analyzeGrammar(expected: string, userAnswer: string, context: string): Promise<AnalysisResponse> {
    const prompt = `
Você é um especialista em gramática portuguesa.

Contexto: "${context}"
Resposta Esperada: "${expected}"
Resposta do Aluno: "${userAnswer}"

Analise se a gramática está correta. Se não:
1. Identifique o erro gramatical
2. Explique a regra
3. Mostre a forma correta
4. Dê dicas úteis

Responda em português no formato JSON:
{
  "isCorrect": boolean,
  "confidence": number,
  "errorType": "grammar" | "word-choice" | null,
  "explanation": "explicação",
  "correction": "sentença correta",
  "suggestions": ["dica 1", "dica 2"],
  "encouragement": "mensagem"
}`;

    return callClaudeAPI(prompt);
  },
};

const JapaneseAnalyzer = {
  async analyzePronunciation(expected: string, actual: string): Promise<AnalysisResponse> {
    const prompt = `
あなたは日本語発音の専門家です。

期待される発音: "${expected}"
学生の発音: "${actual}"

発音の差異を分析してください。間違っていた場合:
1. 間違った単語を特定
2. 修正方法を説明
3. 2-3の具体的な提案を提供
4. 励ましてください

ポルトガル語ブラジル版で応答してください。

JSON形式で:
{
  "isCorrect": boolean,
  "confidence": number (0-100),
  "errorType": "pronunciation" | null,
  "explanation": "説明",
  "correction": "正しい発音",
  "suggestions": ["提案 1", "提案 2"],
  "encouragement": "励ましのメッセージ"
}`;

    return callClaudeAPI(prompt);
  },

  async analyzeKanji(kanji: string, userAnswer: string): Promise<AnalysisResponse> {
    const prompt = `
あなたは日本語漢字と文字の専門家です。

漢字: ${kanji}
学生の回答: "${userAnswer}"

学生の理解を評価してください。ポルトガル語で応答してください。

JSON形式:
{
  "isCorrect": boolean,
  "confidence": number,
  "errorType": "kanji-meaning" | "stroke-order" | null,
  "explanation": "explicação",
  "correction": "resposta correta",
  "suggestions": ["palavra exemplo 1", "palavra exemplo 2"],
  "encouragement": "mensagem"
}`;

    return callClaudeAPI(prompt);
  },
};

// ============ CLAUDE API INTEGRATION ============

async function callClaudeAPI(prompt: string): Promise<AnalysisResponse> {
  try {
    // Usando a função completion disponível no ambiente omp
    // Esta é a forma nativa do Claude SDK
    const response = await (globalThis as any).completion?.(prompt, {
      model: "default", // Usa a API da Anthropic configurada
    }) || "";

    // Parse da resposta JSON
    let parsed: AnalysisResponse;
    
    try {
      // Tentar extrair JSON da resposta
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]) as AnalysisResponse;
      } else {
        parsed = JSON.parse(response) as AnalysisResponse;
      }
    } catch {
      // Se não conseguir fazer parse, retornar resposta estruturada com texto
      parsed = {
        isCorrect: false,
        confidence: 50,
        explanation: response,
        suggestions: ["Tente novamente com mais clareza"],
        encouragement: "Você está progredindo!",
      };
    }

    return parsed;
  } catch (error) {
    console.error("Erro ao chamar Claude API:", error);
    return {
      isCorrect: false,
      confidence: 0,
      explanation: "Erro ao analisar resposta. Tente novamente.",
      suggestions: ["Verifique sua conexão"],
      encouragement: "Não desista! Você vai conseguir.",
    };
  }
}

// ============ PUBLIC API ============

export async function analyzeAnswer(request: AnalysisRequest): Promise<AnalysisResponse> {
  const { language, expectedAnswer, userAnswer, questionType, context } = request;

  // Redirecionar para o analisador correto
  if (language === "en-US") {
    if (questionType === "pronunciation") {
      return EnglishAnalyzer.analyzePronunciation(expectedAnswer, userAnswer);
    } else if (questionType === "grammar") {
      return EnglishAnalyzer.analyzeGrammar(expectedAnswer, userAnswer, context || "");
    } else if (questionType === "vocabulary") {
      return EnglishAnalyzer.analyzeVocabulary(expectedAnswer, userAnswer);
    }
  } else if (language === "pt-BR") {
    if (questionType === "pronunciation") {
      return PortugueseAnalyzer.analyzePronunciation(expectedAnswer, userAnswer);
    } else if (questionType === "grammar") {
      return PortugueseAnalyzer.analyzeGrammar(expectedAnswer, userAnswer, context || "");
    }
  } else if (language === "ja-JP") {
    if (questionType === "pronunciation") {
      return JapaneseAnalyzer.analyzePronunciation(expectedAnswer, userAnswer);
    } else if (questionType === "vocabulary") {
      return JapaneseAnalyzer.analyzeKanji(expectedAnswer, userAnswer);
    }
  }

  return {
    isCorrect: false,
    confidence: 0,
    explanation: "Tipo de análise não suportado",
    suggestions: [],
    encouragement: "Tente outra abordagem",
  };
}

// Exportar analisadores específicos
export { EnglishAnalyzer, PortugueseAnalyzer, JapaneseAnalyzer };
