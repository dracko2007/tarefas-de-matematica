// leaderboard.ts — Sistema de ranking e leaderboard

export interface LeaderboardEntry {
  studentId: string;
  studentName: string;
  xp: number;
  rank: number;
  change: number; // -1, 0, +1 (caiu, manteve, subiu)
  weeklyXp: number;
  streak: number;
  badges: string[];
}

export interface Leaderboard {
  global: LeaderboardEntry[];
  weekly: LeaderboardEntry[];
  monthly: LeaderboardEntry[];
  timestamp: number;
}

// Simular dados (depois vem de DB real)
const mockStudents = [
  { id: "student_1", name: "Ana Silva", xp: 5430, weeklyXp: 890, streak: 12, badges: ["golden", "streaker_7"] },
  { id: "student_2", name: "Carlos Santos", xp: 4890, weeklyXp: 720, streak: 8, badges: ["silver"] },
  { id: "student_3", name: "Maria Oliveira", xp: 4560, weeklyXp: 950, streak: 15, badges: ["golden", "streaker_14"] },
  { id: "student_4", name: "João Costa", xp: 3890, weeklyXp: 540, streak: 3, badges: [] },
  { id: "student_5", name: "Elena Rodriguez", xp: 3450, weeklyXp: 680, streak: 6, badges: ["bronze"] }
];

export function buildLeaderboard(): Leaderboard {
  const sorted = [...mockStudents].sort((a, b) => b.xp - a.xp);

  const global: LeaderboardEntry[] = sorted.map((s, i) => ({
    studentId: s.id,
    studentName: s.name,
    xp: s.xp,
    rank: i + 1,
    change: i === 0 ? 1 : i === 1 ? -1 : 0, // simulado
    weeklyXp: s.weeklyXp,
    streak: s.streak,
    badges: s.badges
  }));

  const weekly = [...global].sort((a, b) => b.weeklyXp - a.weeklyXp);
  weekly.forEach((e, i) => { e.rank = i + 1; });

  return {
    global,
    weekly,
    monthly: global, // igual por enquanto
    timestamp: Date.now()
  };
}

export function getStudentRank(studentId: string, leaderboard: Leaderboard): number {
  const entry = leaderboard.global.find(e => e.studentId === studentId);
  return entry?.rank ?? 999;
}

export function getTopStudents(leaderboard: Leaderboard, limit = 5): LeaderboardEntry[] {
  return leaderboard.global.slice(0, limit);
}

// Badges disponíveis
export const BADGES = {
  golden: { name: "🏆 Ouro", desc: "XP >= 5000", icon: "🥇" },
  silver: { name: "🏅 Prata", desc: "XP >= 3000", icon: "🥈" },
  bronze: { name: "🎖️ Bronze", desc: "XP >= 2000", icon: "🥉" },
  streaker_7: { name: "🔥 Streaker 7", desc: "7 dias seguidos", icon: "🔥" },
  streaker_14: { name: "⭐ Streaker 14", desc: "14 dias seguidos", icon: "⭐" },
  perfect: { name: "💯 Perfeito", desc: "100% acertos em fase", icon: "💯" },
  speedster: { name: "⚡ Velocista", desc: "Top 3 em tempo", icon: "⚡" }
};

export function calculateBadges(xp: number, streak: number, perfectPhases: number): string[] {
  const badges: string[] = [];
  if (xp >= 5000) badges.push("golden");
  if (xp >= 3000 && xp < 5000) badges.push("silver");
  if (xp >= 2000 && xp < 3000) badges.push("bronze");
  if (streak >= 14) badges.push("streaker_14");
  if (streak >= 7 && streak < 14) badges.push("streaker_7");
  if (perfectPhases >= 1) badges.push("perfect");
  return badges;
}
