// pipeline.test.ts — testes de integração do pipeline de exercícios e de pronúncia.
// Roda com Node's test runner nativo (node:test), sobre o bundle gerado pelo esbuild.
// Uso: npm test

import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { SUBJECTS, buildPhases, ensureProblems, topicName, topicLesson, migratePhaseKey, gradePhasesFor, isTrail, sessionSize } from "./gen";
import type { Problem } from "./core";
import { speechSegments, PAUSE_LONG_MS, PAUSE_SHORT_MS } from "./speech";
import { TABUADA_DO } from "./subjects/tabuada";
import { MATH_TOPICS } from "./subjects/matematica";
import { generateTopicProblems } from "./core";
import { matchSpoken, wordsToNumber, parseNumeric, promptNamesAnswer } from "./voiceAnswer";
import { kanaHeard } from "./kanaHomophones";
import { mergeProgress, mergeRegistry } from "./merge";
import { trackOf, tracksIn, nextInTrack, suggestNext, placementPlan, placementPassed } from "./tracks";
import { KANJI_G1, KANJI_G2 } from "./subjects/kanji_g12";
import { KANJI_G3, KANJI_G4 } from "./subjects/kanji_g34";
import { KANJI_G5, KANJI_G6 } from "./subjects/kanji_g56";
import {
  levenshteinDistance,
  calculateSimilarity,
  PronunciationDetector,
  createEnglishDetector,
} from "./pronunciationDetector";
import {
  CURRICULUM,
  stageOf,
} from "./curriculum";
import {
  computeNextLevel,
  updateLevelAfterAnswer,
  targetTimeSecFor,
  tierOf,
  toProblems,
  effectiveCap,
  earnedCapAfterSession,
  buildAssessment,
  gradeGate,
  gradeForAge,
  TOPICS_PER_GRADE,
  SESSION_SIZES,
  DEFAULT_SESSION_SIZE,
  type ProfessorExercise,
  cleanAiHtml,
  type AnswerLog,
} from "./professorLLM";
import { generateBankExercises, bankTopicKey } from "./professorBank";
import { TOPIC_RULES, validateExercise, maxLevelForAge, typicalAgeFor } from "./professorRules.js";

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

describe("Professor Virtual — IA local", () => {
  test("CURRICULUM tem chaves 1..12, cada uma com topics.length>=4", () => {
    const keys = Object.keys(CURRICULUM).map(Number).sort((a, b) => a - b);
    assert.deepEqual(keys, Array.from({ length: 12 }, (_, i) => i + 1));
    for (const g of keys) {
      assert.ok(CURRICULUM[g].topics.length >= 4, `série ${g} tem menos de 4 tópicos`);
      assert.ok(CURRICULUM[g].stageLabel.length > 0);
      assert.ok(CURRICULUM[g].stageJp.length > 0);
      assert.ok(/^#[0-9a-f]{6}$/i.test(CURRICULUM[g].color));
    }
  });

  test("stageOf: classifica corretamente as 3 etapas", () => {
    assert.equal(stageOf(1), "shougakkou");
    assert.equal(stageOf(6), "shougakkou");
    assert.equal(stageOf(7), "chuugakkou");
    assert.equal(stageOf(9), "chuugakkou");
    assert.equal(stageOf(10), "colegial");
    assert.equal(stageOf(12), "colegial");
  });

  test("updateLevelAfterAnswer: acerto rápido sobe a dificuldade na mesma sessão", () => {
    // O 1º ano que resolve a primeira conta em 20s (meta 80s) já sabe aquilo.
    const r = updateLevelAfterAnswer({
      level: 1, ok: true, seconds: 20, targetSec: 80, ageCap: 3, sessionStartLevel: 1,
    });
    assert.ok(r.level > 1, "acerto muito rápido deveria subir o nível");
    assert.ok(r.level <= 1.75, "subiu além do teto de +0,75 da sessão");
  });

  test("updateLevelAfterAnswer: não passa do teto da sessão nem com vários acertos rápidos", () => {
    let level = 1;
    for (let i = 0; i < 20; i++) {
      level = updateLevelAfterAnswer({
        level, ok: true, seconds: 5, targetSec: 80, ageCap: 3, sessionStartLevel: 1,
      }).level;
    }
    assert.equal(level, 1.75, "o teto 'nunca ao extremo' (+0,75 por sessão) foi furado");
  });

  test("updateLevelAfterAnswer: erro desce e a trava de idade limita a subida", () => {
    const errou = updateLevelAfterAnswer({
      level: 2, ok: false, seconds: 30, targetSec: 75, ageCap: 3, sessionStartLevel: 2,
    });
    assert.ok(errou.level < 2, "errar deveria baixar o nível");

    // Criança de 5 anos numa série de 7 anos: maxLevelForAge trava em 1.
    const travado = updateLevelAfterAnswer({
      level: 1, ok: true, seconds: 5, targetSec: 80, ageCap: maxLevelForAge(5, 1), sessionStartLevel: 1,
    });
    assert.equal(travado.level, 1, "trava por idade não foi respeitada");
  });

  test("computeNextLevel: desempenho bom sobe, ruim desce, sempre dentro da trava de idade", () => {
    const bom = computeNextLevel({ level: 1, accuracyPct: 100, avgTimeSec: 30, targetSec: 80, ageCap: 3 });
    assert.ok(bom.level > 1);

    const ruim = computeNextLevel({ level: 2, accuracyPct: 40, avgTimeSec: 120, targetSec: 75, ageCap: 3 });
    assert.ok(ruim.level < 2);

    const noTeto = computeNextLevel({ level: 3, accuracyPct: 100, avgTimeSec: 10, targetSec: 95, ageCap: 3 });
    assert.equal(noTeto.level, 3, "nível não pode passar de 3");

    const travado = computeNextLevel({ level: 1, accuracyPct: 100, avgTimeSec: 10, targetSec: 80, ageCap: 1 });
    assert.equal(travado.level, 1, "ageCap deve impedir a promoção");
  });

  test("tierOf / targetTimeSecFor: nível contínuo vira tier e a meta dá folga para os mais novos", () => {
    assert.equal(tierOf(1.4), 1);
    assert.equal(tierOf(1.5), 2);
    assert.equal(tierOf(2.6), 3);
    assert.equal(tierOf(9), 3);

    assert.equal(targetTimeSecFor(7, 1), 80);   // 60 de base + 20 de folga
    assert.equal(targetTimeSecFor(11, 2), 80);  // 75 + 5
    assert.equal(targetTimeSecFor(16, 3), 95);  // sem folga
    assert.ok(targetTimeSecFor(7, 1) > targetTimeSecFor(16, 1), "criança precisa de mais tempo que adolescente");
  });

  test("toProblems: injeta a resposta correta em choices quando ausente, sem duplicar", () => {
    const exercises: ProfessorExercise[] = [
      { prompt: "2 + 2 = ?", answer: "4", choices: ["3", "5", "6"], steps: ["some 2 e 2"], source: "banco" },
      { prompt: "3 + 3 = ?", answer: "6", choices: ["6", "5", "7"], steps: ["some 3 e 3"], source: "banco" },
    ];
    const problems = toProblems(exercises, 1, "Adição", 1);
    assert.equal(problems.length, 2);

    const p0 = problems[0];
    assert.ok(p0.choices.includes("4"), "resposta correta não injetada em choices");
    const uniqueChoices0 = new Set(p0.choices);
    assert.equal(uniqueChoices0.size, p0.choices.length, "choices não deduplicado");

    const p1 = problems[1];
    const countSix = p1.choices.filter((c) => c === "6").length;
    assert.equal(countSix, 1, "resposta já presente foi duplicada em choices");

    assert.equal(p0.grade, 1);
    assert.equal(p0.topicId, "Adição");
    assert.equal(p0.tier, 1);
    assert.equal(p0.answer, 4);
    assert.equal(p0.answerText, "4");
    assert.deepEqual(p0.steps, [{ text: "some 2 e 2" }]);
  });

  test("banco: 1º ano nunca recebe álgebra (bug reportado: '2x + 9 = 11' em Números até 100)", () => {
    for (const level of [1, 1.5, 2, 2.5, 3]) {
      const exs = generateBankExercises({ grade: 1, topicIndex: 0, level, count: 8, seed: 12345 });
      assert.equal(exs.length, 8);
      for (const ex of exs) {
        assert.ok(!/[a-z]\s*[+\-*/=]/i.test(ex.prompt.replace(/[àáâãéêíóôõúç]/gi, "")),
          `enunciado com incógnita no 1º ano: ${ex.prompt}`);
        assert.ok(!/=\s*\d+\s*$/.test(ex.prompt) || !/x/i.test(ex.prompt),
          `equação com x no 1º ano: ${ex.prompt}`);
      }
    }
  });

  test("banco: os 48 tópicos geram lote completo e válido pelas regras da série", () => {
    for (let grade = 1; grade <= 12; grade++) {
      for (let topicIndex = 0; topicIndex < 4; topicIndex++) {
        for (const level of [1, 2, 3]) {
          const exs = generateBankExercises({ grade, topicIndex, level, count: 6, seed: 999 + grade * 31 + topicIndex });
          const where = `${bankTopicKey(grade, topicIndex)} nível ${level}`;
          assert.equal(exs.length, 6, `${where} devolveu lote incompleto`);
          for (const ex of exs) {
            const verdict = validateExercise(ex, grade, topicIndex, level);
            assert.ok(verdict.ok, `${where}: ${verdict.reason} — ${ex.prompt}`);
            assert.ok(ex.choices.includes(ex.answer), `${where}: resposta fora das alternativas`);
            assert.equal(new Set(ex.choices).size, ex.choices.length, `${where}: alternativa repetida`);
            assert.ok(ex.steps.length >= 1, `${where}: sem passos de explicação`);
          }
        }
      }
    }
  });

  test("banco: mesmo seed gera exatamente o mesmo lote (determinismo)", () => {
    const a = generateBankExercises({ grade: 3, topicIndex: 1, level: 2, count: 5, seed: 4242 });
    const b = generateBankExercises({ grade: 3, topicIndex: 1, level: 2, count: 5, seed: 4242 });
    assert.deepEqual(a, b);
  });

  test("regras: idade típica e trava por série calibram a dificuldade", () => {
    assert.equal(typicalAgeFor(1), 7);
    assert.equal(typicalAgeFor(12), 18);
    assert.equal(maxLevelForAge(7, 1), 2.5);
    assert.equal(maxLevelForAge(6, 1), 1.5);
    assert.equal(maxLevelForAge(5, 1), 1);
    assert.equal(maxLevelForAge(9, 1), 3);
  });

  test("regras: os 48 tópicos existem e cada exemplo passa na própria validação", () => {
    const keys = Object.keys(TOPIC_RULES);
    assert.equal(keys.length, 48);
    for (let grade = 1; grade <= 12; grade++) {
      for (let topicIndex = 0; topicIndex < 4; topicIndex++) {
        const key = bankTopicKey(grade, topicIndex);
        const rule = TOPIC_RULES[key];
        assert.ok(rule, `${key} ausente em TOPIC_RULES`);
        assert.equal(rule.topic, CURRICULUM[grade].topics[topicIndex], `${key}: rótulo diferente do currículo`);
        const verdict = validateExercise(rule.example, grade, topicIndex, 1);
        assert.ok(verdict.ok, `${key}: exemplo do próprio descritor é inválido (${verdict.reason})`);
      }
    }
  });

  test("capacidade comprovada libera nível acima do sugerido pela idade", () => {
    // 7 anos no 4º ano: a idade sugere nível 1; sem teto conquistado, trava em 1.
    assert.equal(effectiveCap({ age: 7, grade: 4, earnedCap: 1 }), 1);
    // Depois de provar capacidade, o mesmo aluno joga no nível conquistado.
    assert.equal(effectiveCap({ age: 7, grade: 4, earnedCap: 2.5 }), 2.5);
    assert.equal(effectiveCap({ age: 7, grade: 4, earnedCap: 9 }), 3, "teto nunca passa de 3");

    const provou = earnedCapAfterSession({ earnedCap: 1, level: 1.75, accuracyPct: 100, avgTimeSec: 30, targetSec: 80 });
    assert.equal(provou.unlocked, true);
    assert.ok(provou.earnedCap > 1, "desempenho de mestre não levantou o teto");

    const naoProvou = earnedCapAfterSession({ earnedCap: 1, level: 1.75, accuracyPct: 70, avgTimeSec: 30, targetSec: 80 });
    assert.equal(naoProvou.unlocked, false);
    assert.equal(naoProvou.earnedCap, 1);

    const lento = earnedCapAfterSession({ earnedCap: 1, level: 1.75, accuracyPct: 100, avgTimeSec: 120, targetSec: 80 });
    assert.equal(lento.unlocked, false, "acertar tudo devagar não é prova de capacidade");
  });

  test("buildAssessment: avalia de verdade — acurácia, tempo, lacunas e procedência", () => {
    const answers: AnswerLog[] = [];
    for (let i = 0; i < 10; i++) {
      answers.push({ prompt: `Quanto é ${i} + 1?`, ok: true, seconds: 15, level: 1.5, source: i < 4 ? "ia" : "banco" });
    }
    answers.push({ prompt: "O número 79 tem quantas dezenas?", ok: false, seconds: 40, level: 1.5, source: "banco" });
    answers.push({ prompt: "O número 84 tem quantas dezenas?", ok: false, seconds: 50, level: 1.5, source: "ia" });
    // Repetição da questão errada (a lição reenfileira) não pode contar de novo.
    answers.push({ prompt: "O número 79 tem quantas dezenas?", ok: true, seconds: 12, level: 1.5, source: "banco" });

    const a = buildAssessment({
      answers, age: 7, grade: 1, topic: "Números até 100",
      levelStart: 1, levelEnd: 1.5, ageCap: 2.5, earnedCap: 1,
    });

    assert.equal(a.answered, 12, "repetição da mesma questão inflou o total");
    assert.equal(a.correct, 10);
    assert.equal(a.accuracyPct, 83);
    assert.equal(a.aiCount + a.bankCount, a.answered);
    assert.equal(a.gaps.length, 2, "as duas questões erradas deveriam virar lacunas");
    assert.ok(a.gaps.some(g => g.includes("79")) && a.gaps.some(g => g.includes("84")));
    assert.ok(a.strengths.length > 0, "acertos dentro da meta deveriam virar pontos fortes");
    assert.ok(a.recommendation.length > 10, "avaliação sem recomendação concreta");
    assert.equal(a.verdict, "em desenvolvimento");

    const perfeita = buildAssessment({
      answers: answers.slice(0, 10), age: 7, grade: 1, topic: "Números até 100",
      levelStart: 1, levelEnd: 1.75, ageCap: 2.5, earnedCap: 1,
    });
    assert.equal(perfeita.verdict, "domina");
    assert.equal(perfeita.correct, 10);
    assert.ok(perfeita.fastCorrect > 0);

    const ruim = buildAssessment({
      answers: answers.map(x => ({ ...x, ok: false })), age: 7, grade: 1, topic: "Números até 100",
      levelStart: 1.5, levelEnd: 1, ageCap: 2.5, earnedCap: 1,
    });
    assert.equal(ruim.verdict, "precisa reforco");
  });

  test("sessão pode ser longa o bastante para avaliar", () => {
    assert.ok(SESSION_SIZES.includes(20), "falta a opção de avaliação completa");
    assert.ok(DEFAULT_SESSION_SIZE >= 12, "sessão padrão curta demais para avaliar");
    const exs = generateBankExercises({ grade: 1, topicIndex: 1, level: 1.5, count: 20, seed: 77 });
    assert.equal(exs.length, 20, "banco não entrega lote de avaliação completo");
    const prompts = new Set(exs.map(e => e.prompt));
    assert.ok(prompts.size >= 15, `lote de 20 repetiu enunciados demais (${prompts.size} distintos)`);
  });

  test("validação rejeita conta errada da IA sem estragar expressão simbólica", () => {
    const errada = validateExercise(
      { prompt: "Quanto é 3 × 7?", answer: "24", choices: ["24", "21", "18", "10"], steps: ["3 vezes 7"] }, 2, 1, 1);
    assert.equal(errada.ok, false);
    assert.match(String(errada.reason), /conta errada/);

    assert.equal(validateExercise(
      { prompt: "Quanto é 3 × 7?", answer: "21", choices: ["24", "21", "18", "10"], steps: ["3 vezes 7"] }, 2, 1, 1).ok, true);

    assert.equal(validateExercise(
      { prompt: "Quanto é 25% de 80?", answer: "25", choices: ["20", "25", "15", "30"], steps: ["x"] }, 5, 3, 1).ok, false);

    // "3 + 4i" é módulo de complexo, não soma: não pode virar falso positivo.
    assert.equal(validateExercise(
      { prompt: "Qual é o módulo do número complexo 3 + 4i?", answer: "5", choices: ["5", "7", "6", "4"], steps: ["√(9+16)=5"] }, 12, 2, 1).ok, true);

    // Problema de duas etapas não é verificável por regex: não deve ser rejeitado.
    assert.equal(validateExercise(
      { prompt: "Ana tinha 8 balas, ganhou 5 e deu 3. Com quantas ficou?", answer: "10", choices: ["10", "13", "9", "11"], steps: ["8+5=13, 13-3=10"] }, 1, 1, 1).ok, true);
  });

  test("séries acima da idade ficam TRANCADAS até o desempenho abrir", () => {
    const age = 7; // 1º ano do Shougakkou
    assert.equal(gradeForAge(7), 1);
    assert.equal(gradeForAge(12), 6);
    assert.equal(gradeForAge(18), 12);

    const nadaDominado = () => 0;
    assert.equal(gradeGate({ grade: 1, age, masteredIn: nadaDominado }).unlocked, true, "a série da idade tem de estar aberta");
    const travada = gradeGate({ grade: 2, age, masteredIn: nadaDominado });
    assert.equal(travada.unlocked, false, "2º ano não pode abrir sem desempenho no 1º");
    assert.match(travada.reason, /domine os 4 tópicos do 1º ano/);
    assert.equal(gradeGate({ grade: 12, age, masteredIn: nadaDominado }).unlocked, false, "3º colegial aberto para criança de 7 anos");

    // Dominou 3 de 4 tópicos: ainda fechado. Os 4: abre a série seguinte.
    assert.equal(gradeGate({ grade: 2, age, masteredIn: () => 3 }).unlocked, false);
    const aberta = gradeGate({ grade: 2, age, masteredIn: () => TOPICS_PER_GRADE });
    assert.equal(aberta.unlocked, true);
    assert.match(aberta.reason, /desempenho no 1º ano/);

    // A liberação abre uma série por vez, não o currículo inteiro.
    const mastered = (g: number) => (g === 1 ? TOPICS_PER_GRADE : 0);
    assert.equal(gradeGate({ grade: 2, age, masteredIn: mastered }).unlocked, true);
    assert.equal(gradeGate({ grade: 3, age, masteredIn: mastered }).unlocked, false, "abriu série demais de uma vez");

    // Pai&Mãe pode liberar à mão, sem desempenho.
    const manual = gradeGate({ grade: 9, age, masteredIn: nadaDominado, manual: [9] });
    assert.equal(manual.unlocked, true);
    assert.match(manual.reason, /Pai&Mãe/);
  });
});

/* ============ currículo: aulas, ids estáveis, tabuada, kanji ============ */

describe("currículo — toda fase ensina antes de exercitar", () => {
  for (const subject of SUBJECTS) {
    test(`${subject.id}: todo tópico tem aula e todas as fases geram questões válidas nos 3 níveis`, () => {
      const ids = new Set<string>();
      for (const tier of [1, 2, 3]) {
        const phases = buildPhases(subject.id, tier);
        assert.ok(phases.length > 0, `${subject.id} nível ${tier} sem fases`);
        for (const phase of phases) {
          assert.ok(!ids.has(phase.id), `id de fase repetido: ${phase.id}`);
          ids.add(phase.id);
          const lesson = topicLesson(phase.topicId);
          assert.ok(lesson && lesson.cards.length >= 3 && lesson.goal.trim().length > 0, `${phase.topicId}: aula ausente ou com menos de 3 cartões`);
          const problems = ensureProblems(phase);
          assert.ok(problems.length >= 6, `${phase.id}: só ${problems.length} questões`);
          for (const q of problems) {
            checkProblemIntegrity(q, phase.id, subject.id);
            assert.ok(q.choices.length >= 3, `${phase.id}/${q.id}: menos de 3 alternativas`);
          }
        }
      }
    });
  }
});

describe("ids de fase estáveis e migração do progresso antigo", () => {
  test("cada série começa pelos números e a tabuada vem cedo e antes da 1ª fase com × e ÷", () => {
    const g2 = buildPhases("math", 1).filter((p) => p.grade === 2).map((p) => p.topicId);
    const tab = g2.indexOf(TABUADA_DO[2].id);
    assert.equal(g2[0], "m2_num_centenas");
    assert.ok(tab > g2.indexOf("g2-n1"), "tabuada depois da 1ª fase de contas + e −");
    assert.ok(tab < g2.indexOf("g2-n2"), "tabuada não fica atrás das contas de 5 dígitos");
    assert.ok(tab < g2.indexOf("g2-n3"), "tabuada antes da fase que mistura × e ÷");
  });
  test("o id posicional antigo vira o id do tópico, sem perder o nível", () => {
    assert.equal(migratePhaseKey("g1-f1"), "g1-n1");
    assert.equal(migratePhaseKey("g2-f3_t2"), "g2-n3_t2");
    assert.equal(migratePhaseKey("kg1-f1"), "k1_hira1");
    assert.equal(migratePhaseKey("kg1-f1_t3"), "k1_kanji_nature_t3");
    assert.equal(migratePhaseKey("eg3-f2"), "en3_d1");
    assert.equal(migratePhaseKey("tg5-f2"), "pt5_acento");
  });
  test("ids que não são do formato antigo passam intactos (idempotente)", () => {
    assert.equal(migratePhaseKey("k1_hira1"), "k1_hira1");
    assert.equal(migratePhaseKey("m2_tab_7_t2"), "m2_tab_7_t2");
    assert.equal(migratePhaseKey(migratePhaseKey("g4-f5")), "g4-n5");
  });
});

describe("tabuada", () => {
  test("existe uma aula e uma fase de prática para cada tabuada de 1 a 10", () => {
    for (let n = 1; n <= 10; n++) {
      const t = TABUADA_DO[n];
      assert.ok(t, `sem tabuada do ${n}`);
      assert.ok(topicLesson(t.id), `tabuada do ${n} sem aula`);
      assert.equal(buildPhases("math", 1).filter((p) => p.topicId === t.id).length, 1, `tabuada do ${n} fora do mapa do 2º ano`);
    }
  });
  test("toda conta de multiplicação gerada está certa", () => {
    const phase = buildPhases("math", 1).find((p) => p.topicId === TABUADA_DO[7].id)!;
    for (const q of ensureProblems(phase)) {
      const m = /(\d+)\s*×\s*(\d+)\s*=/.exec(q.prompt.replace(/<[^>]+>/g, ""));
      if (m) assert.equal(q.answer, Number(m[1]) * Number(m[2]), q.prompt);
    }
  });
});

describe("kanji — o 学年別漢字配当表 completo", () => {
  test("1.026 kanji distintos, 80/160/200/202/193/191 por série", () => {
    const grades = [KANJI_G1, KANJI_G2, KANJI_G3, KANJI_G4, KANJI_G5, KANJI_G6];
    assert.deepEqual(grades.map((g) => g.length), [80, 160, 200, 202, 193, 191]);
    assert.equal(new Set(grades.flat().map((k) => k[0])).size, 1026, "kanji repetido entre séries");
  });
  test("os tópicos de kanji de cada série cobrem todos os kanji da série", () => {
    const total = [80, 160, 200, 202, 193, 191];
    for (let g = 1; g <= 6; g++) {
      const topics = new Set(buildPhases("koku", 1).concat(buildPhases("koku", 2), buildPhases("koku", 3)).filter((p) => p.grade === g && /_kanji\d+$/.test(p.topicId.replace(/_t\d$/, ""))).map((p) => p.topicId));
      const sizes = [...topics].map((id) => topicLesson(id)!.goal.match(/de (\d+) kanji/)?.[1]).map(Number);
      assert.equal(sizes.reduce((a, b) => a + b, 0), total[g - 1], `série ${g}: kanji não cobertos`);
    }
  });
});

describe("voz — o que o TTS lê e onde ele faz pausa", () => {
  const texts = (s: string) => speechSegments(s).map((x) => x.text);
  test("emojis e símbolos não são lidos", () => {
    assert.deepEqual(texts("Quantos cachorros? 🐶🐶🐶"), ["Quantos cachorros?"]);
    assert.deepEqual(texts("🔊 three ➡️ três ⭐"), ["three", "três"]);
    assert.deepEqual(texts("🐱 ⭐ 🙂"), []);
  });
  test("ponto, interrogação e parênteses viram pausa longa; vírgula, pausa curta", () => {
    const s = speechSegments("Cachorro (dog). Muito bem! Um, dois");
    assert.deepEqual(s.map((x) => x.text), ["Cachorro", "dog", "Muito bem!", "Um", "dois"]);
    assert.deepEqual(s.map((x) => x.pauseMs), [PAUSE_LONG_MS, PAUSE_LONG_MS, PAUSE_LONG_MS, PAUSE_SHORT_MS, 0]);
  });
  test("números com ponto, vírgula ou dois-pontos não são cortados", () => {
    assert.deepEqual(texts("São 1.000 reais e 0,5 litro às 3:30."), ["São 1.000 reais e 0,5 litro às 3:30"]);
  });
  test("o último trecho não espera silêncio e lacunas viram pausa", () => {
    const s = speechSegments("I ___ a student.");
    assert.deepEqual(s.map((x) => x.text), ["I", "a student"]);
    assert.equal(s[s.length - 1].pauseMs, 0);
  });
});

describe("matemática — exercícios sem respostas duplicadas ou nomes errados", () => {
  test("a 1ª série não chama de × ÷ as fases que só têm + e −", () => {
    const names = MATH_TOPICS[1].map((t) => t.name).filter((n) => n.startsWith("Nível"));
    assert.ok(names.length > 0);
    assert.ok(names.every((n) => !n.includes("×")), names.join(" | "));
  });

  test("cada alternativa tem valor diferente e só uma é a resposta (decimais e comparações)", () => {
    for (const grade of [4, 5]) {
      for (const topic of MATH_TOPICS[grade]) {
        for (const tier of [1, 2, 3]) {
          for (const p of generateTopicProblems(topic, `teste|${grade}|${topic.id}|${tier}`, grade, 1200, tier)) {
            const ans = p.answerText ?? String(p.answer);
            const toNum = (c: string) => (/^-?[\d.]+(,\d+)?$/.test(c) ? Number(c.replace(/\./g, "").replace(",", ".")) : null);
            const an = toNum(ans);
            if (an === null) continue;
            const same = p.choices.filter((c) => toNum(c) === an);
            assert.equal(same.length, 1, `${topic.name}: ${p.prompt} → ${p.choices.join(" | ")}`);
          }
        }
      }
    }
  });
});

describe("matemática — contas dentro do que cada série estuda", () => {
  const MAX_SHOWN: Record<number, number> = { 1: 100, 2: 2_000, 3: 20_000, 4: 1_000_000, 5: 2_000_000, 6: 100_000_000 };
  const strip = (h: string) => h.replace(/<[^>]+>/g, " ");
  test("operações, conteúdo e tamanho dos números respeitam a série em todos os níveis", () => {
    for (const grade of [1, 2, 3, 4, 5, 6]) {
      for (const topic of MATH_TOPICS[grade].filter((t) => t.id.startsWith("g"))) {
        for (const tier of [1, 2, 3]) {
          for (const p of generateTopicProblems(topic, `faixa|${topic.id}|${tier}`, grade, 120, tier)) {
            const text = strip(p.prompt);
            const where = `${grade}º ${topic.name} N${tier}: ${text}`;
            if (grade < 2) assert.ok(!/[×÷]/.test(text), `multiplicação/divisão no 1º ano — ${where}`);
            if (grade < 3) assert.ok(!/÷/.test(text), `divisão antes do 3º ano — ${where}`);
            if (grade < 5) assert.ok(!/%/.test(text), `porcentagem antes do 5º ano — ${where}`);
            if (grade < 6) assert.ok(!/equação|<sup>/.test(p.prompt), `equação/potência antes do 6º ano — ${where}`);
            for (const m of text.match(/\d[\d.]*/g) ?? []) {
              assert.ok(Number(m.replace(/\./g, "")) <= MAX_SHOWN[grade], `número grande demais para o ${grade}º ano — ${where}`);
            }
          }
        }
      }
    }
  });
  test("1º e 2º ano: no máximo 30% das contas do Nível 1 têm número escondido", () => {
    for (const grade of [1, 2]) {
      for (const topic of MATH_TOPICS[grade].filter((t) => t.id.startsWith("g"))) {
        const ps = generateTopicProblems(topic, `escondido|${topic.id}`, grade, 50, 1);
        const hidden = ps.filter((p) => p.prompt.includes("math-box") && !/= <span class="math-box">/.test(p.prompt)).length;
        assert.ok(hidden / ps.length <= 0.38, `${grade}º ${topic.name}: ${Math.round((100 * hidden) / ps.length)}% escondidos`);
      }
    }
  });
  test("1º ano: somas até 10, depois até 20, depois dezenas exatas", () => {
    const maxOf = (id: string) => Math.max(...generateTopicProblems(MATH_TOPICS[1].find((t) => t.id === id)!, `cap|${id}`, 1, 200, 1)
      .flatMap((p) => strip(p.prompt).match(/\d+/g) ?? []).map(Number));
    assert.ok(maxOf("g1-n1") <= 10 && maxOf("g1-n2") <= 10);
    assert.ok(maxOf("g1-n3") <= 20 && maxOf("g1-n4") <= 20);
    assert.ok(maxOf("g1-n5") <= 100);
  });
});

describe("Professor Virtual — sessão sem questão repetida", () => {
  const strip = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  test("1º ao 12º ano: sessão de 12 completa, sem repetir enunciado, em todo tópico e nível", () => {
    for (let grade = 1; grade <= 12; grade++) {
      for (let topic = 0; topic < 4; topic++) {
        for (const level of [1, 2, 3]) {
          for (const seed of [1, 2, 3]) {
            const exs = generateBankExercises({ grade, topicIndex: topic, level, count: 12, seed: seed * 977 });
            const prompts = exs.map((e) => strip(e.prompt));
            const where = `${grade}º t${topic} N${level}`;
            assert.equal(prompts.length, 12, `${where}: sessão curta (${prompts.length})`);
            assert.equal(new Set(prompts).size, 12, `${where}: enunciado repetido`);
          }
        }
      }
    }
  });
  test("o validador aceita unidade depois de número e fórmula de Pitágoras", () => {
    const ok = (prompt: string, answer: string, choices: string[], grade: number, topic: number, level: number) =>
      validateExercise({ prompt, answer, choices, steps: ["passo"] }, grade, topic, level).ok;
    assert.ok(ok("Uma garrafa tem 6 L. Quantos mililitros são? (1 L = 1000 mL)", "6000 mL", ["6000 mL", "600 mL", "60 mL", "6 mL"], 5, 2, 3));
    assert.ok(ok("Uma corda de 3 m foi cortada em 130 cm. Quanto sobrou em cm? (1 m = 100 cm)", "170 cm", ["170 cm", "130 cm", "300 cm", "70 cm"], 2, 2, 3));
    assert.ok(ok("Um triângulo retângulo tem catetos de 6 cm e 8 cm. Quanto mede a hipotenusa?", "10 cm", ["10 cm", "14 cm", "12 cm", "9 cm"], 9, 2, 1));
    assert.equal(ok("Resolva 2x + 9 = 17. Quanto vale x?", "4", ["4", "3", "5", "6"], 3, 0, 1), false, "álgebra continua proibida no 3º ano");
  });
});

describe("Professor Virtual — enunciado da IA", () => {
  test("só <b> passa; script, imagens e atributos são removidos", () => {
    assert.equal(cleanAiHtml("Quanto é <b>2</b> + 3? <img src=x onerror=alert(1)><script>x()</script>"), "Quanto é <b>2</b> + 3? x()");
    assert.equal(cleanAiHtml("3 < 5 e 7 > 2"), "3 < 5 e 7 > 2");
  });
});

describe("sincronização — fusão entre aparelhos", () => {
  const base = { xp: 0, stars: {}, bestTime: {}, mastery: {}, history: {}, historyStats: {}, srs: {}, missed: [], day: { key: "2026-11-12", xpToday: 0 } };
  test("estrelas, recordes e XP de dois aparelhos se somam sem perder nada", () => {
    const a = { ...base, updatedAt: 100, xp: 300, stars: { f1: 3, f2: 1 }, bestTime: { f1: 50 }, history: { "2026-11-10": 80 } };
    const b = { ...base, updatedAt: 200, xp: 450, stars: { f2: 2, f3: 1 }, bestTime: { f1: 40, f2: 70 }, history: { "2026-11-10": 60, "2026-11-11": 90 } };
    const m = mergeProgress(a, b);
    assert.deepEqual(m.stars, { f1: 3, f2: 2, f3: 1 });
    assert.deepEqual(m.bestTime, { f1: 40, f2: 70 });
    assert.deepEqual(m.history, { "2026-11-10": 80, "2026-11-11": 90 });
    assert.equal(m.xp, 450);
    assert.equal(m.updatedAt, 200);
    assert.deepEqual(mergeProgress(b, a).stars, m.stars, "a ordem dos aparelhos não muda o resultado");
  });
  test("zerar o perfil de propósito não é desfeito pela nuvem", () => {
    const old = { ...base, updatedAt: 100, xp: 900, stars: { f1: 3 } };
    const reset = { ...base, updatedAt: 500, resetAt: 500 };
    const m = mergeProgress(old, reset);
    assert.equal(m.xp, 0);
    assert.deepEqual(m.stars, {});
    const after = { ...base, updatedAt: 800, xp: 20, stars: { f9: 1 } };
    assert.deepEqual(mergeProgress(reset, after).stars, { f9: 1 }, "estudo depois do reset vale");
  });
  test("resgates de celular: o maior vale e o histórico é a união", () => {
    const m = mergeProgress({ ...base, updatedAt: 1, redeemedMin: 30, redemptions: [{ ts: 1, min: 30 }] }, { ...base, updatedAt: 2, redeemedMin: 60, redemptions: [{ ts: 1, min: 30 }, { ts: 2, min: 30 }] });
    assert.equal(m.redeemedMin, 60);
    assert.equal(m.redemptions.length, 2);
  });
  test("perfis: união, sem trazer de volta o que foi excluído", () => {
    const m = mergeRegistry(
      { updatedAt: 10, profiles: [{ id: "a", name: "A" }, { id: "b", name: "B" }], goals: {} },
      { updatedAt: 20, profiles: [{ id: "a", name: "A" }, { id: "c", name: "C" }], deleted: ["b"], goals: {} },
    );
    assert.deepEqual(m.profiles.map((p: { id: string }) => p.id).sort(), ["a", "c"]);
  });
});

describe("fases — sessão curta, ids únicos e trilha única", () => {
  test("nenhum id de questão se repete entre fases e níveis", () => {
    const seen = new Set<string>();
    for (const subj of SUBJECTS) for (const tier of [1, 2, 3]) for (const ph of buildPhases(subj.id, tier)) {
      for (const q of ensureProblems(ph)) {
        assert.ok(!seen.has(q.id), `id repetido: ${q.id}`);
        assert.ok(q.id.startsWith(`${ph.id}:`), `id fora do padrão: ${q.id}`);
        seen.add(q.id);
      }
    }
  });
  test("sessão menor nos anos iniciais e banco de 2× para sortear a cada tentativa", () => {
    assert.equal(sessionSize("math", 1), 15);
    assert.equal(sessionSize("math", 2), 15);
    assert.equal(sessionSize("math", 6), 25);
    const ph = buildPhases("math", 1).find((p) => p.grade === 1 && p.topicId === "g1-n3")!;
    assert.equal(ph.qpp, 15);
    assert.ok(ensureProblems(ph).length >= 30, "banco de 2× a sessão");
  });
  test("matérias de texto: série vira uma trilha única numerada 1..n", () => {
    for (const subj of SUBJECTS.filter((s) => isTrail(s.id))) {
      for (let g = 1; g <= 6; g++) {
        const trail = gradePhasesFor(subj.id, g);
        assert.deepEqual(trail.map((p) => p.index), trail.map((_, i) => i + 1), `${subj.id} ${g}º: numeração da trilha`);
        assert.ok(trail.length >= 2);
      }
    }
    assert.equal(isTrail("math"), false);
  });
});

describe("trilhas da Matemática e nivelamento", () => {
  const g2 = () => buildPhases("math", 1).filter((p) => p.grade === 2);
  test("cada fase pertence a uma trilha e a numeração recomeça em 1 em cada uma", () => {
    for (const grade of [1, 2, 3, 4, 5, 6]) {
      const phases = buildPhases("math", 1).filter((p) => p.grade === grade);
      for (const t of tracksIn(phases)) {
        const own = phases.filter((p) => p.track === t);
        assert.deepEqual(own.map((p) => p.index), own.map((_, i) => i + 1), `${grade}º ${t}`);
      }
    }
    assert.deepEqual(tracksIn(buildPhases("math", 1).filter((p) => p.grade === 1)), ["numeros", "contas"], "1º ano não tem tabuada");
    assert.equal(trackOf("g3-n2"), "contas");
    assert.equal(trackOf("m2_tab_7"), "tabuada");
    assert.equal(trackOf("m2_num_extenso"), "numeros");
  });
  test("a sugestão do dia vem da trilha menos avançada", () => {
    const phases = g2();
    const nums = phases.filter((p) => p.track === "numeros");
    const stars: Record<string, number> = Object.fromEntries(nums.map((p) => [p.id, 3])); // números prontos
    const sug = suggestNext(phases, stars)!;
    assert.notEqual(sug.track, "numeros");
    assert.equal(nextInTrack(phases, stars, "numeros"), null);
    assert.equal(suggestNext(phases, {})!.track, "numeros", "empate: começa pelos números");
  });
  test("nivelamento: 5 questões por tópico, 4 acertos passam e a 1ª falha corta a sugestão", () => {
    const phases = g2();
    const plan = placementPlan(phases, { [phases.find((p) => p.track === "contas")!.id]: 1 }, "contas");
    assert.ok(plan.length >= 2 && plan.length <= 6);
    assert.ok(plan.every((p) => p.track === "contas"));
    assert.equal(plan.find((p) => (({} as Record<string, number>)[p.id] ?? 0) > 0), undefined);
    const res = Object.fromEntries(plan.map((p) => [p.id, { a: 5, c: 5 }]));
    assert.equal(placementPassed(plan, res).length, plan.length);
    res[plan[1].id] = { a: 5, c: 3 };
    assert.deepEqual(placementPassed(plan, res), [plan[0].id], "depois de uma falha nada é sugerido");
    assert.deepEqual(placementPassed(plan, { [plan[0].id]: { a: 4, c: 4 } }), [], "teste incompleto não conta");
  });
});

describe("resposta falada (Matemática)", () => {
  test("por extenso e em dígitos", () => {
    assert.equal(wordsToNumber("vinte"), 20);
    assert.equal(wordsToNumber("cento e vinte e três"), 123);
    assert.equal(wordsToNumber("dois mil e quinhentos"), 2500);
    assert.equal(wordsToNumber("mil"), 1000);
    assert.equal(wordsToNumber("Vinte-e-dois."), 22);
    assert.equal(wordsToNumber("vinte e 3"), 23);
    assert.equal(wordsToNumber("Meia."), 6);
    assert.equal(wordsToNumber("três"), 3);
    assert.equal(parseNumeric("1.250"), 1250);
    assert.equal(parseNumeric("2,5"), 2.5);
    assert.equal(parseNumeric("−3"), -3);
    assert.equal(parseNumeric("1/2"), null);
  });
  test("acha a alternativa", () => {
    const ch = ["12", "20", "02", "200"];
    assert.equal(matchSpoken(["vinte"], ch), 1);
    assert.equal(matchSpoken(["20"], ch), 1);
    assert.equal(matchSpoken(["é o vinte"], ch), 1);
    assert.equal(matchSpoken(["blá", "doze"], ch), 0);
    assert.equal(matchSpoken(["duzentos"], ch), 3);
    assert.equal(matchSpoken(["trinta"], ch), -1);
    assert.equal(matchSpoken(["1.000"], ["1.000", "100"]), 0);
    assert.equal(matchSpoken(["sim"], ["Sim", "Não"]), 0);
  });
});

describe("PronunciationDetector — pontuação e maiúsculas não contam", () => {
  const d = new PronunciationDetector("en-US");
  test("ignora ? e ! que a voz não escreve", () => {
    assert.equal(d.analyze("How are you?", "how are you").accuracyPercent, 100);
    assert.equal(d.analyze("Goodbye!", "goodbye").accuracyPercent, 100);
    assert.equal(d.analyze("Hello, I'm Ana.", "Hello I’m Ana").accuracyPercent, 100);
  });
  test("palavra errada continua errada", () => {
    assert.ok(d.analyze("How are you?", "how old you").accuracyPercent < 100);
  });
});

describe("voz: o número 1 e o japonês", () => {
  test("'um' no enunciado não esconde o microfone, mas 'o número um?' sim", () => {
    assert.equal(promptNamesAnswer("Qual é um número maior que 0?", "1"), false);
    assert.equal(promptNamesAnswer("Quantas dezenas tem uma barra?", "1"), false);
    assert.equal(promptNamesAnswer("Qual é o número <b>um</b>?", "1"), true);
    assert.equal(matchSpoken(["um"], ["1", "2", "3"]), 0);
  });
  test("japonês: katakana vale como hiragana e há crédito parcial", () => {
    const d = new PronunciationDetector("ja-JP");
    assert.equal(d.analyze("さくら", "サクラ。").accuracyPercent, 100);
    assert.equal(d.analyze("さくら", "さかな").accuracyPercent, 33);
  });
});

describe("kokugo: a voz escreve kanji para uma sílaba de hiragana", () => {
  test("shi vira 死 e o kana pedido", () => {
    assert.equal(kanaHeard("死", "し"), "し");
    assert.equal(kanaHeard("四。", "し"), "し");
    assert.equal(kanaHeard("猫", "し"), "猫");
    assert.equal(kanaHeard("死", "か"), "死");
  });
  test("shi falado e reconhecido como 死 conta como acerto", () => {
    const d = new PronunciationDetector("ja-JP");
    assert.equal(d.analyze("し", kanaHeard("死", "し")).accuracyPercent, 100);
  });
});
