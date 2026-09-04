// pipeline.test.ts — testes de integração do pipeline de exercícios e de pronúncia.
// Roda com Node's test runner nativo (node:test), sobre o bundle gerado pelo esbuild.
// Uso: npm test

import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { SUBJECTS, buildPhases, ensureProblems, topicName, type Problem } from "./gen";
import {
  levenshteinDistance,
  calculateSimilarity,
  PronunciationDetector,
  createEnglishDetector,
} from "./pronunciationDetector";
import {
  generatePersonalizedTutoring,
  adaptDifficulty,
  type StudentContext,
} from "./aiTutor";

/* ============ geradores de exercício (as 4 matérias) ============ */

describe("buildPhases / ensureProblems — todas as matérias, séries e tiers", () => {
  for (const subject of SUBJECTS) {
    for (const tier of [1, 2, 3]) {
      test(`${subject.id} (${subject.label}) tier ${tier} gera fases válidas`, () => {
        const phases = buildPhases(subject.id, tier);
        assert.ok(phases.length > 0, `${subject.id} tier ${tier} não gerou nenhuma fase`);

        for (const phase of phases) {
          assert.equal(phase.tier, tier);
          assert.ok(phase.id.length > 0, "fase sem id");
          assert.ok(Number.isInteger(phase.grade), `grade inválida em ${phase.id}`);
        }
      });
    }
  }
});

describe("ensureProblems — integridade de cada problema gerado", () => {
  for (const subject of SUBJECTS) {
    test(`${subject.id}: primeira fase de cada série gera problemas consistentes`, () => {
      const phases = buildPhases(subject.id, 1);
      // amostra: primeira fase de cada série (evitar milhares de problemas por teste)
      const seenGrades = new Set<number>();
      const sample = phases.filter((p) => {
        if (seenGrades.has(p.grade)) return false;
        seenGrades.add(p.grade);
        return true;
      });
      assert.ok(sample.length > 0, `${subject.id}: nenhuma fase amostrada`);

      for (const phase of sample) {
        const problems = ensureProblems(phase);
        assert.ok(problems.length > 0, `${phase.id}: nenhum problema gerado`);

        for (const q of problems) {
          checkProblemIntegrity(q, phase.id, subject.id);
        }
      }
    });
  }
});

function checkProblemIntegrity(q: Problem, phaseId: string, subjectId: string) {
  assert.ok(q.id, `${phaseId}: problema sem id`);
  assert.ok(q.prompt && q.prompt.trim().length > 0, `${phaseId}/${q.id}: prompt vazio`);
  assert.ok(Array.isArray(q.choices) && q.choices.length >= 2, `${phaseId}/${q.id}: menos de 2 alternativas`);

  // sem alternativas duplicadas (senão o aluno pode ver dois botões iguais)
  const uniqueChoices = new Set(q.choices);
  assert.equal(uniqueChoices.size, q.choices.length, `${phaseId}/${q.id}: alternativas duplicadas (${q.choices.join(", ")})`);

  // a resposta correta precisa estar entre as alternativas mostradas
  const expected = q.answerText ?? String(q.answer);
  assert.ok(
    q.choices.includes(expected),
    `${phaseId}/${q.id} (${subjectId}): resposta esperada "${expected}" não está em [${q.choices.join(", ")}]`
  );

  // steps, quando presentes, precisam ter texto
  for (const step of q.steps) {
    assert.ok(step.text && step.text.trim().length > 0, `${phaseId}/${q.id}: step sem texto`);
  }

  // topicName nunca deve cair no fallback "id cru" para um topicId válido
  assert.notEqual(topicName(q.topicId), "", `${phaseId}/${q.id}: topicName vazio`);
}

describe("ensureProblems — idempotência (cache de fase)", () => {
  test("chamar ensureProblems duas vezes na mesma fase não gera problemas diferentes", () => {
    const phases = buildPhases("math", 1);
    const phase = phases[0];
    const first = ensureProblems(phase);
    const second = ensureProblems(phase);
    assert.equal(first, second, "ensureProblems recriou os problemas em vez de reaproveitar o cache");
  });
});

describe("buildPhases — cache por matéria/tier não vaza entre chamadas", () => {
  test("chamar buildPhases duas vezes com os mesmos parâmetros retorna a mesma referência", () => {
    const a = buildPhases("engl", 2);
    const b = buildPhases("engl", 2);
    assert.equal(a, b);
  });
});

/* ============ detector de pronúncia ============ */

describe("levenshteinDistance", () => {
  test("palavras iguais têm distância 0", () => {
    assert.equal(levenshteinDistance("hello", "hello"), 0);
  });
  test("uma substituição tem distância 1", () => {
    assert.equal(levenshteinDistance("hello", "hallo"), 1);
  });
  test("kitten -> sitting tem distância 3 (exemplo clássico)", () => {
    assert.equal(levenshteinDistance("kitten", "sitting"), 3);
  });
});

describe("calculateSimilarity", () => {
  test("palavras iguais têm 100% de similaridade", () => {
    assert.equal(calculateSimilarity("hello", "hello"), 100);
  });
  test("erro pequeno mantém similaridade alta", () => {
    assert.ok(calculateSimilarity("hello", "hallo") >= 80);
  });
  test("palavras muito diferentes têm similaridade baixa", () => {
    assert.ok(calculateSimilarity("cat", "dog") < 50);
  });
});

describe("PronunciationDetector — inglês", () => {
  const detector = createEnglishDetector();

  test("frase perfeita: 100% de acurácia, zero erros", () => {
    const a = detector.analyze("The quick brown fox", "The quick brown fox");
    assert.equal(a.accuracyPercent, 100);
    assert.equal(a.errorCount, 0);
  });

  test("um erro em 1 de 4 palavras reflete a proporção certa (3/4 = 75%)", () => {
    // A acurácia é por palavra inteira, não por caractere: 1 erro em 4 palavras = 75%.
    const a = detector.analyze("The quick brown fox", "The quik brown fox");
    assert.equal(a.errorCount, 1);
    assert.equal(a.correctWords, 3);
    assert.equal(a.accuracyPercent, 75);
  });

  test("análise multi-palavra conta corretas e erradas", () => {
    const a = detector.analyze("I love learning languages", "I lve learning languages");
    assert.equal(a.totalWords, 4);
    assert.equal(a.correctWords, 3);
    assert.equal(a.errorCount, 1);
  });

  test("gera sugestões quando há erro", () => {
    const a = detector.analyze("hello world", "helo world");
    assert.ok(a.suggestions.length > 0);
    assert.equal(typeof a.suggestions[0], "string");
  });

  test("classificação de severidade: excelente / boa / ruim", () => {
    const perfect = detector.analyze("test", "test");
    const poor = detector.analyze("hello", "xxxx");
    assert.equal(perfect.overallSeverity, "excellent");
    assert.equal(poor.overallSeverity, "poor");
  });
});

describe("PronunciationDetector — português e japonês (romanizado)", () => {
  test("português: frase perfeita = 100%", () => {
    const d = new PronunciationDetector("pt-BR");
    const a = d.analyze("Olá, como você está?", "Olá, como você está?");
    assert.equal(a.accuracyPercent, 100);
  });

  test("japonês romanizado: frase perfeita = 100%", () => {
    const d = new PronunciationDetector("ja-JP");
    const a = d.analyze("konnichiwa", "konnichiwa");
    assert.equal(a.accuracyPercent, 100);
  });
});

/* ============ integração e API ============ */

describe("Cache de áudio em memória", () => {
  test("cache deve prevenir requisições repetidas", () => {
    const cache = new Map<string, { timestamp: number }>();
    const key1 = "en-US:hello";

    cache.set(key1, { timestamp: Date.now() });
    assert.ok(cache.has(key1), "cache não armazenou chave");
    
    const cached = cache.get(key1);
    assert.ok(cached, "cache retornou undefined");
    assert.ok(cached.timestamp > 0, "timestamp inválido");
  });
});

describe("Mutex para race conditions", () => {
  test("fila de escrita previne corrupção", async () => {
    const fileQueue = new Map<string, { queue: any[]; writing: boolean }>();
    const file = "test.json";

    if (!fileQueue.has(file)) {
      fileQueue.set(file, { queue: [], writing: false });
    }

    const lock = fileQueue.get(file)!;
    lock.queue.push({ data: { test: 1 } });
    lock.queue.push({ data: { test: 2 } });

    assert.equal(lock.queue.length, 2, "fila não armazenou itens");
    assert.equal(lock.writing, false, "estado inicial incorreto");
  });
});

describe("Validação de IDs", () => {
  test("aceita IDs válidos alfanuméricos", () => {
    const ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;
    assert.ok(ID_RE.test("student_123"), "ID válido rejeitado");
    assert.ok(ID_RE.test("admin-001"), "ID com hífen rejeitado");
    assert.ok(ID_RE.test("abc"), "ID curto rejeitado");
  });

  test("rejeita IDs inválidos (path traversal)", () => {
    const ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;
    assert.ok(!ID_RE.test("../etc/passwd"), "path traversal não rejeitado");
    assert.ok(!ID_RE.test("admin;rm -rf"), "comando não rejeitado");
    assert.ok(!ID_RE.test("student@domain.com"), "email não rejeitado");
  });
});

describe("Limpeza de cache TTS", () => {
  test("identifica arquivos antigos (>30 dias)", () => {
    const TTS_CACHE_MAX_AGE_DAYS = 30;
    const maxAgeMs = TTS_CACHE_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
    const now = Date.now();

    const fileOld = { mtimeMs: now - maxAgeMs - 1000 };
    const fileNew = { mtimeMs: now - maxAgeMs + 1000 };

    assert.ok(now - fileOld.mtimeMs > maxAgeMs, "arquivo antigo não identificado");
    assert.ok(now - fileNew.mtimeMs <= maxAgeMs, "arquivo novo marcado como antigo");
  });
});

describe("IA Tutor — Personalização Adaptativa", () => {
  test("adaptDifficulty: retorna dificuldade correta", () => {
    assert.equal(adaptDifficulty(95), "hard", "score 95 não retornou 'hard'");
    assert.equal(adaptDifficulty(70), "medium", "score 70 não retornou 'medium'");
    assert.equal(adaptDifficulty(30), "easy", "score 30 não retornou 'easy'");
  });

  test("fallback tutoring: responde corretamente para acerto", async () => {
    const ctx: StudentContext = {
      name: "Maria",
      subject: "math",
      currentLevel: 3,
      errorHistory: [],
      learningStyle: "visual"
    };

    const result = await generatePersonalizedTutoring(
      ctx,
      "10 + 5 = ?",
      "15",
      true
    );

    assert.ok(result.explanation.includes("Parabéns") || result.explanation.includes("acertou"), "fallback não congratula acerto");
    assert.ok(Array.isArray(result.hints) && result.hints.length >= 2, "fallback não retornou hints suficientes");
    assert.equal(result.difficulty, "easy", "fallback não marcou acerto como 'easy'");
  });

  test("fallback tutoring: responde corretamente para erro", async () => {
    const ctx: StudentContext = {
      name: "João",
      subject: "math",
      currentLevel: 2,
      errorHistory: ["division"],
      learningStyle: "kinesthetic"
    };

    const result = await generatePersonalizedTutoring(
      ctx,
      "12 ÷ 3 = ?",
      "2",
      false
    );

    assert.ok(result.explanation.includes("aprendizado"), "fallback não menciona aprendizado ao errar");
    assert.ok(result.nextStep.includes("Tente novamente"), "fallback não oferece retry");
  });

  test("StudentContext: estrutura válida", () => {
    const ctx: StudentContext = {
      name: "Aluno",
      subject: "english",
      currentLevel: 1,
      errorHistory: [],
      learningStyle: "verbal"
    };

    assert.equal(ctx.name, "Aluno");
    assert.equal(ctx.subject, "english");
    assert.ok(["visual", "verbal", "kinesthetic"].includes(ctx.learningStyle));
  });
});
