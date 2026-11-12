// curriculum.ts — currículo de matemática por série (Professor Virtual)

export interface GradeCurriculum {
  grade: number;
  stageLabel: string;
  stageJp: string;
  color: string;
  topics: string[];
}

export const CURRICULUM: Record<number, GradeCurriculum> = {
  1: {
    grade: 1,
    stageLabel: "1º ano do Shougakkou",
    stageJp: "1ねんせい",
    color: "#51cf66",
    topics: ["Números até 100", "Adição e subtração simples", "Formas geométricas básicas", "Horas em ponto"]
  },
  2: {
    grade: 2,
    stageLabel: "2º ano do Shougakkou",
    stageJp: "2ねんせい",
    color: "#22b8cf",
    topics: ["Adição e subtração com reagrupamento", "Tabuada (2 a 5)", "Comprimento e massa", "Figuras planas"]
  },
  3: {
    grade: 3,
    stageLabel: "3º ano do Shougakkou",
    stageJp: "3ねんせい",
    color: "#fab005",
    topics: ["Multiplicação e divisão", "Frações simples", "Perímetro", "Calendário e horas"]
  },
  4: {
    grade: 4,
    stageLabel: "4º ano do Shougakkou",
    stageJp: "4ねんせい",
    color: "#ff922b",
    topics: ["Multiplicação e divisão com números grandes", "Frações e decimais", "Ângulos", "Área de figuras"]
  },
  5: {
    grade: 5,
    stageLabel: "5º ano do Shougakkou",
    stageJp: "5ねんせい",
    color: "#e64980",
    topics: ["Operações com decimais", "Frações (soma, subtração, multiplicação, divisão)", "Volume", "Porcentagem básica"]
  },
  6: {
    grade: 6,
    stageLabel: "6º ano do Shougakkou",
    stageJp: "6ねんせい",
    color: "#845ef7",
    topics: ["Razão e proporção", "Porcentagem", "Área do círculo", "Introdução à álgebra"]
  },
  7: {
    grade: 7,
    stageLabel: "1º ano do Chuugakkou",
    stageJp: "中学1年",
    color: "#1c7ed6",
    topics: ["Números inteiros e racionais", "Expressões algébricas", "Equações do 1º grau", "Proporcionalidade e gráficos"]
  },
  8: {
    grade: 8,
    stageLabel: "2º ano do Chuugakkou",
    stageJp: "中学2年",
    color: "#0ca678",
    topics: ["Sistemas de equações do 1º grau", "Funções do 1º grau", "Congruência de triângulos", "Probabilidade básica"]
  },
  9: {
    grade: 9,
    stageLabel: "3º ano do Chuugakkou",
    stageJp: "中学3年",
    color: "#f76707",
    topics: ["Equações do 2º grau", "Funções quadráticas (y=ax²)", "Teorema de Pitágoras", "Semelhança de figuras"]
  },
  10: {
    grade: 10,
    stageLabel: "1º ano do Colegial",
    stageJp: "高校1年",
    color: "#d6336c",
    topics: ["Funções quadráticas avançadas", "Números complexos básicos", "Trigonometria (razões)", "Sequências (PA e PG)"]
  },
  11: {
    grade: 11,
    stageLabel: "2º ano do Colegial",
    stageJp: "高校2年",
    color: "#7048e8",
    topics: ["Funções exponenciais e logarítmicas", "Lei dos senos e cossenos", "Vetores", "Estatística"]
  },
  12: {
    grade: 12,
    stageLabel: "3º ano do Colegial",
    stageJp: "高校3年",
    color: "#212529",
    topics: ["Limites e derivadas", "Integrais simples", "Números complexos avançados", "Probabilidade e combinatória"]
  }
};

export function stageOf(grade: number): "shougakkou" | "chuugakkou" | "colegial" {
  return grade <= 6 ? "shougakkou" : grade <= 9 ? "chuugakkou" : "colegial";
}
