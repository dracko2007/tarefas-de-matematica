// gamification.ts — Sistema avançado de badges, achievements e rewards

export type BadgeType =
  | "golden"
  | "silver"
  | "bronze"
  | "streaker_7"
  | "streaker_14"
  | "perfect"
  | "speedster"
  | "mathematician"
  | "linguist"
  | "scholar"
  | "unstoppable";

export interface Badge {
  id: BadgeType;
  name: string;
  icon: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: number;
  progress?: number; // 0-100
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: number;
}

export interface GamificationState {
  badges: Badge[];
  achievements: Achievement[];
  totalXp: number;
  level: number;
  nextLevelXp: number;
}

const BADGE_DEFINITIONS: Record<BadgeType, Omit<Badge, "unlocked" | "unlockedAt" | "progress">> = {
  golden: {
    id: "golden",
    name: "🏆 Ouro",
    icon: "🥇",
    description: "Alcance 5000+ XP",
  },
  silver: {
    id: "silver",
    name: "🏅 Prata",
    icon: "🥈",
    description: "Alcance 3000+ XP",
  },
  bronze: {
    id: "bronze",
    name: "🎖️ Bronze",
    icon: "🥉",
    description: "Alcance 1000+ XP",
  },
  streaker_7: {
    id: "streaker_7",
    name: "🔥 Consecutivo 7",
    icon: "🔥",
    description: "7 dias de estudo seguidos",
  },
  streaker_14: {
    id: "streaker_14",
    name: "⭐ Consecutivo 14",
    icon: "⭐",
    description: "14 dias de estudo seguidos",
  },
  perfect: {
    id: "perfect",
    name: "💯 Perfeito",
    icon: "💯",
    description: "100% de acertos em uma fase",
  },
  speedster: {
    id: "speedster",
    name: "⚡ Velocista",
    icon: "⚡",
    description: "Tempo médio < 5s por exercício",
  },
  mathematician: {
    id: "mathematician",
    name: "🧮 Matemático",
    icon: "🧮",
    description: "Dominar Matemática (90%+ precisão)",
  },
  linguist: {
    id: "linguist",
    name: "🗣️ Linguista",
    icon: "🗣️",
    description: "Dominar 2 idiomas (85%+ cada)",
  },
  scholar: {
    id: "scholar",
    name: "📚 Erudito",
    icon: "📚",
    description: "Completar 50 fases",
  },
  unstoppable: {
    id: "unstoppable",
    name: "🚀 Imparável",
    icon: "🚀",
    description: "30 dias de estudo consecutivo",
  },
};

const ACHIEVEMENTS_DEFINITIONS: Achievement[] = [
  {
    id: "first_exercise",
    name: "Primeiro Passo",
    description: "Completar o primeiro exercício",
    icon: "👣",
    xpReward: 50,
    unlocked: false,
  },
  {
    id: "ten_exercises",
    name: "Iniciante",
    description: "Completar 10 exercícios",
    icon: "🎯",
    xpReward: 100,
    unlocked: false,
  },
  {
    id: "perfect_day",
    name: "Dia Perfeito",
    description: "Acertar todos os exercícios do dia",
    icon: "✨",
    xpReward: 200,
    unlocked: false,
  },
  {
    id: "combo_10",
    name: "Combo 10",
    description: "10 acertos seguidos",
    icon: "🔗",
    xpReward: 150,
    unlocked: false,
  },
  {
    id: "speed_master",
    name: "Mestre da Velocidade",
    description: "Responder 5 exercícios em < 10s cada",
    icon: "🎪",
    xpReward: 250,
    unlocked: false,
  },
  {
    id: "teacher",
    name: "Professor",
    description: "Ajudar 3 alunos diferentes",
    icon: "👨‍🏫",
    xpReward: 300,
    unlocked: false,
  },
];

export function initGamification(): GamificationState {
  return {
    badges: Object.values(BADGE_DEFINITIONS).map(b => ({
      ...b,
      unlocked: false,
      progress: 0,
    })),
    achievements: ACHIEVEMENTS_DEFINITIONS.map(a => ({
      ...a,
      unlocked: false,
    })),
    totalXp: 0,
    level: 1,
    nextLevelXp: 500,
  };
}

export function calculateLevel(xp: number): { level: number; nextLevelXp: number } {
  let level = 1;
  let cumXp = 0;
  const baseXp = 500;

  while (cumXp + baseXp * level <= xp) {
    cumXp += baseXp * level;
    level++;
  }

  return {
    level,
    nextLevelXp: baseXp * level - (xp - cumXp),
  };
}

export function checkBadgeUnlocks(stats: {
  xp: number;
  streak: number;
  accuracy: number;
  avgTime: number;
  completedPhases: number;
  masteredSubjects: string[];
}): BadgeType[] {
  const unlocked: BadgeType[] = [];

  if (stats.xp >= 5000) unlocked.push("golden");
  if (stats.xp >= 3000) unlocked.push("silver");
  if (stats.xp >= 1000) unlocked.push("bronze");
  if (stats.streak >= 14) unlocked.push("streaker_14");
  if (stats.streak >= 7) unlocked.push("streaker_7");
  if (stats.accuracy === 100) unlocked.push("perfect");
  if (stats.avgTime < 5) unlocked.push("speedster");
  if (stats.masteredSubjects.includes("math") && stats.accuracy >= 90) unlocked.push("mathematician");
  if (stats.masteredSubjects.filter(s => stats.accuracy >= 85).length >= 2) unlocked.push("linguist");
  if (stats.completedPhases >= 50) unlocked.push("scholar");
  if (stats.streak >= 30) unlocked.push("unstoppable");

  return unlocked;
}

export function checkAchievementUnlocks(eventType: string, context: any): Achievement[] {
  const unlocked: Achievement[] = [];

  if (eventType === "first_exercise") {
    unlocked.push({
      ...ACHIEVEMENTS_DEFINITIONS.find(a => a.id === "first_exercise")!,
      unlocked: true,
      unlockedAt: Date.now(),
    });
  }

  if (eventType === "exercises_completed" && context.count >= 10) {
    unlocked.push({
      ...ACHIEVEMENTS_DEFINITIONS.find(a => a.id === "ten_exercises")!,
      unlocked: true,
      unlockedAt: Date.now(),
    });
  }

  if (eventType === "perfect_day") {
    unlocked.push({
      ...ACHIEVEMENTS_DEFINITIONS.find(a => a.id === "perfect_day")!,
      unlocked: true,
      unlockedAt: Date.now(),
    });
  }

  if (eventType === "combo" && context.count >= 10) {
    unlocked.push({
      ...ACHIEVEMENTS_DEFINITIONS.find(a => a.id === "combo_10")!,
      unlocked: true,
      unlockedAt: Date.now(),
    });
  }

  return unlocked;
}

export function getNextMilestone(xp: number): { target: number; remaining: number; badge: BadgeType } {
  const milestones = [
    { target: 1000, badge: "bronze" as BadgeType },
    { target: 3000, badge: "silver" as BadgeType },
    { target: 5000, badge: "golden" as BadgeType },
  ];

  for (const milestone of milestones) {
    if (xp < milestone.target) {
      return {
        target: milestone.target,
        remaining: milestone.target - xp,
        badge: milestone.badge,
      };
    }
  }

  return {
    target: 5000,
    remaining: 0,
    badge: "golden",
  };
}

export function formatBadgeProgress(badge: Badge): string {
  if (!badge.progress) return "";
  return `${Math.round(badge.progress)}% desbloqueado`;
}
