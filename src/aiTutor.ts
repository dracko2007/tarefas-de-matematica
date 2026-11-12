// aiTutor.ts — IA Tutor avançada com Gemini

export interface TutorResponse {
  explanation: string;
  hints: string[];
  nextStep: string;
  difficulty: "easy" | "medium" | "hard";
}

export interface StudentContext {
  name: string;
  subject: string;
  currentLevel: number;
  errorHistory: string[];
  learningStyle: "visual" | "verbal" | "kinesthetic";
}

const API_BASE = "http://127.0.0.1:9000";

export async function generatePersonalizedTutoring(
  context: StudentContext,
  problem: string,
  studentAnswer: string,
  isCorrect: boolean
): Promise<TutorResponse> {
  try {
    const prompt = buildPrompt(context, problem, studentAnswer, isCorrect);

    const res = await fetch(`${API_BASE}/api/tutor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, studentName: context.name })
    });

    if (!res.ok) return getFallbackTutoring(context, problem, isCorrect);

    const data = await res.json();
    return parseGeminiResponse(data);
  } catch (e) {
    console.error("Tutor AI error:", e);
    return getFallbackTutoring(context, problem, isCorrect);
  }
}

function buildPrompt(ctx: StudentContext, problem: string, answer: string, correct: boolean): string {
  const style = ctx.learningStyle === "visual" ? "com diagramas" :
                ctx.learningStyle === "kinesthetic" ? "com exemplos práticos" : "com explicação detalhada";

  return `Você é um tutor inteligente para ${ctx.name} (${ctx.subject}, nível ${ctx.currentLevel}).
Estilo de aprendizado: ${style}

Problema: ${problem}
Resposta do aluno: ${answer}
Correto: ${correct}

Forneça:
1. Explicação clara (2-3 linhas)
2. 2-3 dicas para melhorar
3. Próximo passo sugerido

Seja encorajador!`;
}

function parseGeminiResponse(data: unknown): TutorResponse {
  const body = typeof data === "object" && data !== null ? data as { text?: unknown; response?: unknown } : {};
  const raw = typeof body.text === "string" ? body.text : typeof body.response === "string" ? body.response : "";
  const lines = raw.split("\n").filter(l => l.trim());

  return {
    explanation: lines[0] || "Ótimo trabalho! Continue praticando.",
    hints: lines.slice(1, 3).map(h => h.replace(/^[-•]\s/, "")),
    nextStep: lines[lines.length - 1] || "Próximo exercício",
    difficulty: Math.random() > 0.5 ? "medium" : "easy"
  };
}

/** Mensagens mostradas quando o tutor online não responde — contrato visível ao aluno. */
export function getFallbackTutoring(ctx: StudentContext, problem: string, correct: boolean): TutorResponse {
  if (correct) {
    return {
      explanation: "Parabéns! Você acertou! 🎉",
      hints: ["Tente aplicar a mesma lógica no próximo exercício", "Explique para um amigo como você resolveu"],
      nextStep: "Avance para o próximo nível",
      difficulty: "easy"
    };
  }

  return {
    explanation: "Não se preocupe, o erro é parte do aprendizado. Vamos analisar juntos.",
    hints: ["Releia o problema com atenção", "Divida em passos menores"],
    nextStep: "Tente novamente com essas dicas",
    difficulty: "easy"
  };
}

export function adaptDifficulty(performance: number): "easy" | "medium" | "hard" {
  if (performance > 80) return "hard";
  if (performance > 60) return "medium";
  return "easy";
}
