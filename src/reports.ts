// reports.ts — Relatórios para pais e professores

export interface StudentReport {
  studentId: string;
  studentName: string;
  generatedAt: Date;
  stats: {
    totalXp: number;
    averageAccuracy: number;
    hoursStudied: number;
    lessonsCompleted: number;
    currentStreak: number;
  };
  performance: {
    math: number; // 0-100
    english: number;
    portuguese: number;
    japanese: number;
  };
  alerts: string[];
  recommendations: string[];
}

export function generateReport(studentId: string): StudentReport {
  return {
    studentId,
    studentName: "Student Name",
    generatedAt: new Date(),
    stats: {
      totalXp: 4500,
      averageAccuracy: 82.5,
      hoursStudied: 24.5,
      lessonsCompleted: 18,
      currentStreak: 7
    },
    performance: {
      math: 85,
      english: 78,
      portuguese: 88,
      japanese: 72
    },
    alerts: [
      "⚠️ Matemática: performance caiu 10% esta semana",
      "✅ Excelente progresso em Português!"
    ],
    recommendations: [
      "Focar em divisão (taxa de erro 25%)",
      "Aumentar prática de kanji (apenas 3/10 acertos)"
    ]
  };
}

export function exportPDF(report: StudentReport): string {
  return `RELATÓRIO DE PROGRESSO - ${report.studentName}\n${report.generatedAt.toLocaleDateString('pt-BR')}\n\nXP Total: ${report.stats.totalXp}\nPrecisão: ${report.stats.averageAccuracy}%\nHoras: ${report.stats.hoursStudied}h`;
}
