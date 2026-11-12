// dashboard.ts — Painel de Analytics e Relatórios de Performance

import { type Progress } from "./app";

export interface PerformanceMetrics {
  totalXp: number;
  accuracy: number;
  studyStreak: number;
  averageTime: number;
  bestPhase: { phaseId: string; stars: number };
  subjectScores: Record<string, number>;
  weakTopics: string[];
  recentAccuracy: number; // últimos 10 exercícios
}

export interface DailyStats {
  date: string;
  xp: number;
  errors: number;
  minutes: number;
  accuracy: number;
}

export function calculateMetrics(progress: Progress): PerformanceMetrics {
  const totalXp = progress.xp || 0;
  const totalExercises = progress.log?.length || 0;
  const correctExercises = progress.log?.filter(l => l.ok === 1).length || 0;
  const accuracy = totalExercises > 0 ? (correctExercises / totalExercises) * 100 : 0;

  const allTimes = progress.bestTime ? Object.values(progress.bestTime) : [];
  const averageTime = allTimes.length > 0 ? allTimes.reduce((a, b) => a + b, 0) / allTimes.length : 0;

  const bestPhaseId = Object.entries(progress.stars || {}).sort((a, b) => b[1] - a[1])[0];
  const bestPhase = bestPhaseId ? { phaseId: bestPhaseId[0], stars: bestPhaseId[1] } : { phaseId: "", stars: 0 };

  const recentLog = (progress.log || []).slice(-10);
  const recentCorrect = recentLog.filter(l => l.ok === 1).length;
  const recentAccuracy = recentLog.length > 0 ? (recentCorrect / recentLog.length) * 100 : 0;

  const subjectScores = progress.log?.reduce((acc, log) => {
    const subj = log.tid?.split("_")[0] || "unknown";
    acc[subj] = (acc[subj] || 0) + (log.ok === 1 ? 1 : 0);
    return acc;
  }, {} as Record<string, number>) || {};

  // Tópicos com maior taxa de erro
  const topicErrors = progress.missed?.map(m => m.tid) || [];
  const weakTopics = [...new Set(topicErrors)].slice(0, 3);

  const studyStreak = progress.day?.currentStreak || 0;

  return {
    totalXp,
    accuracy: Math.round(accuracy),
    studyStreak,
    averageTime: Math.round(averageTime * 10) / 10,
    bestPhase,
    subjectScores,
    weakTopics,
    recentAccuracy: Math.round(recentAccuracy),
  };
}

export function getDailyStats(progress: Progress): DailyStats[] {
  const stats: DailyStats[] = [];
  const history = progress.history || {};
  const historyStats = progress.historyStats || {};

  Object.entries(history).forEach(([date, xp]) => {
    const stat = historyStats[date] || { e: 0, m: 0 };
    stats.push({
      date,
      xp,
      errors: stat.e || 0,
      minutes: stat.m || 0,
      accuracy: xp > 0 ? Math.round(((xp / (stat.m || 1)) * 100) * 10) / 10 : 0,
    });
  });

  return stats.sort((a, b) => a.date.localeCompare(b.date)).slice(-30); // últimos 30 dias
}

export function createDashboard(): HTMLElement {
  const dashboard = document.createElement("div");
  dashboard.id = "analytics-dashboard";
  dashboard.innerHTML = `
    <div class="dashboard-header">
      <h1>📊 Painel de Analytics</h1>
      <button class="dashboard-close">&times;</button>
    </div>
    <div class="dashboard-content">
      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-label">XP Total</div>
          <div class="metric-value" data-metric="totalXp">0</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Precisão</div>
          <div class="metric-value" data-metric="accuracy">0%</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Sequência</div>
          <div class="metric-value" data-metric="streak">0 dias</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Tempo Médio</div>
          <div class="metric-value" data-metric="avgTime">0s</div>
        </div>
      </div>

      <div class="chart-section">
        <h2>Precisão Recente (últimos 10)</h2>
        <div class="mini-chart" data-chart="recent-accuracy"></div>
      </div>

      <div class="subjects-section">
        <h2>Desempenho por Matéria</h2>
        <div class="subjects-list" data-list="subjects"></div>
      </div>

      <div class="weak-topics">
        <h2>⚠️ Tópicos Fracos</h2>
        <ul class="weak-topics-list" data-list="weak"></ul>
      </div>
    </div>

    <style>
      #analytics-dashboard {
        position: fixed; top: 0; left: 0;
        width: 100%; height: 100%;
        background: rgba(0,0,0,0.5);
        display: none;
        z-index: 10000;
        flex-direction: column;
      }
      #analytics-dashboard.visible { display: flex; }

      .dashboard-header {
        background: white;
        padding: 16px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .dashboard-header h1 { margin: 0; }
      .dashboard-close {
        background: none; border: none;
        font-size: 24px; cursor: pointer;
      }

      .dashboard-content {
        flex: 1;
        overflow-y: auto;
        background: #f5f5f5;
        padding: 20px;
      }

      .metrics-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 12px;
        margin-bottom: 24px;
      }

      .metric-card {
        background: white;
        padding: 16px;
        border-radius: 8px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }

      .metric-label {
        font-size: 12px;
        color: #999;
        text-transform: uppercase;
      }

      .metric-value {
        font-size: 28px;
        font-weight: bold;
        color: #667eea;
        margin-top: 8px;
      }

      .chart-section, .subjects-section, .weak-topics {
        background: white;
        padding: 16px;
        border-radius: 8px;
        margin-bottom: 12px;
      }

      .mini-chart {
        height: 80px;
        background: #f0f7ff;
        border-radius: 4px;
        display: flex;
        align-items: flex-end;
        justify-content: space-around;
        padding: 8px;
        gap: 2px;
      }

      .chart-bar {
        flex: 1;
        background: #667eea;
        border-radius: 2px;
        min-width: 4px;
      }

      .subjects-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .subject-item {
        display: flex;
        justify-content: space-between;
        padding: 8px;
        background: #f0f7ff;
        border-radius: 4px;
      }

      .weak-topics-list {
        list-style: none;
        padding: 0;
        margin: 0;
      }

      .weak-topics-list li {
        padding: 8px;
        background: #fff3cd;
        border-left: 3px solid #ffc107;
        border-radius: 4px;
        margin-bottom: 4px;
      }
    </style>
  `;

  return dashboard;
}

export function updateDashboard(element: HTMLElement, metrics: PerformanceMetrics) {
  element.querySelector("[data-metric='totalXp']")!.textContent = metrics.totalXp.toString();
  element.querySelector("[data-metric='accuracy']")!.textContent = `${metrics.accuracy}%`;
  element.querySelector("[data-metric='streak']")!.textContent = `${metrics.studyStreak} dias`;
  element.querySelector("[data-metric='avgTime']")!.textContent = `${metrics.averageTime}s`;

  const subjectsList = element.querySelector("[data-list='subjects']")!;
  subjectsList.innerHTML = Object.entries(metrics.subjectScores)
    .map(([subj, score]) => `<div class="subject-item"><span>${subj}</span><strong>${score}</strong></div>`)
    .join("");

  const weakList = element.querySelector("[data-list='weak']")!;
  weakList.innerHTML = metrics.weakTopics
    .map(t => `<li>📍 ${escapeHtml(t)}</li>`)
    .join("");
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return text.replace(/[&<>"']/g, c => map[c]);
}

export let dashboardInstance: { element: HTMLElement; show: () => void; hide: () => void } | null = null;

export function initDashboard() {
  if (dashboardInstance) return dashboardInstance;
  const element = createDashboard();
  document.body.appendChild(element);
  const closeBtn = element.querySelector(".dashboard-close") as HTMLButtonElement;
  closeBtn.addEventListener("click", () => hide());

  function show() {
    element.classList.add("visible");
  }
  function hide() {
    element.classList.remove("visible");
  }

  dashboardInstance = { element, show, hide };
  return dashboardInstance;
}

export function showDashboard(progress: Progress) {
  const dashboard = initDashboard();
  const metrics = calculateMetrics(progress);
  updateDashboard(dashboard.element, metrics);
  dashboard.show();
}
