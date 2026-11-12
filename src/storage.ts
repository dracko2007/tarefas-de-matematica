// storage.ts — gerado a partir de app.ts (divisão por área); veja README.
import { apiFetch } from "./backend";
import { SubjectId, migratePhaseKey } from "./gen";
import { S } from "./state";
import { DayState, Progress, Registry, YtVideo } from "./types";
import { save } from "./sync";

// vídeos verificados (oEmbed) que vêm liberados de fábrica
export const YT_SEED: YtVideo[] = [
  { id: "MEmU-VGM62M", label: "🐰 Turma da Mônica — maratona" },
  { id: "8b8MX2TpCaQ", label: "🎩 Bita e os Animais" },
  { id: "4mJPGnmASG8", label: "🎵 Mundo Bita — 60 min" },
];

export const YT_LEGACY_BAD = ["m6lQ_55u6Q0", "3Q8xYk6Q74g", "gB_bIq04zD0", "8W2gSj8Z8L8", "rK2qU_Vj_hU"];


export const REG_KEY = "shougaku_profiles_v1";

export const LEGACY_KEY = "shougaku_math_v1";

export const progKey = (id: string) => `shougaku_prog_${id}`;

export const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export function dateKeyOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function addDaysKey(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, m - 1, d + days);
  return dateKeyOf(dt);
}


export function loadRegistry(): Registry {
  try {
    const raw = localStorage.getItem(REG_KEY);
    if (raw) {
      const reg = JSON.parse(raw) as Registry;
      if (reg.profiles?.length) {
        reg.goals ??= {};
        reg.autoGoals ??= {};
        if (!reg.profiles.some(p => p.admin)) {
          reg.profiles.push({ id: "admin", name: "Pai&Mãe", admin: true, color: "#1971c2" });
        }
        const existing = Array.isArray(reg.ytAllowed)
          ? reg.ytAllowed.filter(v => v && typeof v.id === "string" && !YT_LEGACY_BAD.includes(v.id))
          : [];
        reg.ytAllowed = [...YT_SEED, ...existing].filter((v, i, all) => all.findIndex(x => x.id === v.id) === i);
        return reg;
      }
    }
  } catch { /* segue para defaults */ }
  // migra progresso antigo para o primeiro perfil de aluno
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (legacy) localStorage.setItem(progKey("kid1"), legacy);
  localStorage.removeItem(LEGACY_KEY);
  const reg: Registry = {
    profiles: [
      { id: "kid1", name: "Aluno", color: "#2f9e44" },
      { id: "admin", name: "Pai&Mãe", admin: true, color: "#1971c2" },
    ],
    activeId: "kid1",
    goals: {},
    autoGoals: {},
    ytAllowed: [...YT_SEED],
  };
  saveRegistry(reg);
  return reg;
}

export function saveRegistry(reg: Registry) { try { localStorage.setItem(REG_KEY, JSON.stringify(reg)); } catch { /* noop */ } }

export function syncRegistryWithServer() {
  apiFetch(`/api/students`).then(res => res.ok ? res.json() : null).then(serverReg => {
    if (!serverReg || !Array.isArray(serverReg.profiles)) return;
    const localById = new Map(S.REG.profiles.map(p => [p.id, p]));
    let updated = false;
    for (const sp of serverReg.profiles) {
      const local = localById.get(sp.id);
      if (!local) {
        S.REG.profiles.push(sp);
        updated = true;
        continue;
      }
      // Navegador com dados limpos: recupera a data de nascimento do servidor
      // em vez de voltar a chutar a idade do aluno.
      if (!local.birth && typeof sp.birth === "string" && sp.birth) {
        local.birth = sp.birth;
        updated = true;
      }
    }
    if (serverReg.goals && typeof serverReg.goals === "object") {
      Object.assign(S.REG.goals ??= {}, serverReg.goals);
      updated = true;
    }
    if (serverReg.autoGoals && typeof serverReg.autoGoals === "object") {
      Object.assign(S.REG.autoGoals ??= {}, serverReg.autoGoals);
      updated = true;
    }
    if (updated) {
      saveRegistry(S.REG);
    }
  }).catch(() => { /* servidor offline */ });
}

if (typeof window !== "undefined") window.setTimeout(syncRegistryWithServer, 500);


export function freshDay(): DayState {
  return { key: todayKey(), xpToday: 0, errorsToday: 0, minutesToday: 0, secondsToday: 0, xpTraining: 0, goalMet: false, ytLeft: 0 };
}

export function normalizeDay(d: Partial<DayState> | undefined): DayState {
  return {
    key: d?.key ?? todayKey(), xpToday: d?.xpToday ?? 0,
    errorsToday: d?.errorsToday ?? 0, minutesToday: d?.minutesToday ?? 0,
    secondsToday: d?.secondsToday ?? (d?.minutesToday ?? 0) * 60, xpTraining: d?.xpTraining ?? 0, topicRuns: d?.topicRuns ?? {}, goalMet: !!d?.goalMet, ytLeft: d?.ytLeft ?? 0,
  };
}

export function emptyProgress(): Progress {
  return { xp: 0, stars: {}, bestTime: {}, mastery: {}, day: freshDay(), history: {}, historyStats: {}, log: [], srs: {}, missed: [], tiers: {}, unlockAll: false, aulas: {} };
}

/** O bloco do Professor Virtual vem do disco: o formato antigo pode não ter
 *  `assessments` (avaliações) nem `earnedCap` — este último é migrado por
 *  tópico em `getProfState`. */
export function normalizeProfessor(saved: Progress["professor"]): NonNullable<Progress["professor"]> {
  const out: NonNullable<Progress["professor"]> = { grade: 1, states: {}, sessions: [], assessments: [], unlockedGrades: [] };
  if (!saved || typeof saved !== "object") return out;
  out.grade = Number(saved.grade) || 1;
  if (saved.states && typeof saved.states === "object") out.states = saved.states;
  if (Array.isArray(saved.sessions)) out.sessions = saved.sessions;
  if (Array.isArray(saved.assessments)) out.assessments = saved.assessments;
  if (Array.isArray(saved.unlockedGrades)) {
    out.unlockedGrades = saved.unlockedGrades.map(Number).filter(g => g >= 1 && g <= 12);
  }
  return out;
}

/** Estrelas e recordes gravados com o id posicional antigo de fase passam
 *  para o id estável (o id do tópico); se os dois existirem, vale o melhor. */
export function migratePhaseRecords(p: Progress) {
  const stars: Record<string, number> = {};
  for (const [k, v] of Object.entries(p.stars)) {
    const id = migratePhaseKey(k);
    stars[id] = Math.max(stars[id] ?? 0, v);
  }
  const best: Record<string, number> = {};
  for (const [k, v] of Object.entries(p.bestTime)) {
    const id = migratePhaseKey(k);
    best[id] = Math.min(best[id] ?? Infinity, v);
  }
  p.stars = stars;
  p.bestTime = best;
}

export function loadProgress(id: string): Progress {
  const base = emptyProgress();
  try {
    const raw = localStorage.getItem(progKey(id));
    if (raw) {
      const saved = JSON.parse(raw) as Partial<Progress>;
      base.xp = Number(saved.xp) || 0;
      base.stars = (saved.stars && typeof saved.stars === "object") ? saved.stars : {};
      base.bestTime = (saved.bestTime && typeof saved.bestTime === "object") ? saved.bestTime : {};
      base.mastery = (saved.mastery && typeof saved.mastery === "object") ? saved.mastery : {};
      base.history = (saved.history && typeof saved.history === "object") ? saved.history : {};
      base.historyStats = (saved.historyStats && typeof saved.historyStats === "object") ? saved.historyStats : {};
      base.log = Array.isArray(saved.log) ? saved.log : [];
      base.srs = (saved.srs && typeof saved.srs === "object") ? saved.srs : {};
      base.missed = Array.isArray(saved.missed) ? saved.missed : [];
      base.tiers = (saved.tiers && typeof saved.tiers === "object") ? saved.tiers : {};
      base.unlockAll = !!saved.unlockAll;
      base.lastPos = saved.lastPos && typeof saved.lastPos.phaseId === "string" ? saved.lastPos : undefined;
      base.placement = saved.placement && Array.isArray(saved.placement.passed) ? saved.placement : undefined;
      base.redeemedMin = Number(saved.redeemedMin) || 0;
      base.redemptions = Array.isArray(saved.redemptions) ? saved.redemptions : [];
      base.updatedAt = Number(saved.updatedAt) || 0;
      base.resetAt = Number(saved.resetAt) || undefined;
      if (saved.day && typeof saved.day === "object") base.day = saved.day as DayState;
      // Sem esta linha o bloco do Professor Virtual era descartado a cada
      // recarga: nível, teto conquistado e avaliações não sobreviviam.
      base.professor = normalizeProfessor(saved.professor);
      base.aulas = (saved.aulas && typeof saved.aulas === "object") ? saved.aulas : {};
      migratePhaseRecords(base);
    }
  } catch { /* progresso corrompido: comeca do zero em vez de tela em branco */ }
  rolloverDay(base);
  return base;
}

export function pruneLogForSpace(prog: Progress) {
  if (prog.log.length > 200) prog.log = prog.log.slice(-200);
  if (prog.missed && prog.missed.length > 30) prog.missed = prog.missed.slice(0, 30);
}

export function persistProgress(id: string, prog: Progress): boolean {
  try {
    localStorage.setItem(progKey(id), JSON.stringify(prog));
    return true;
  } catch (e) {
    // Cota de armazenamento estourada: poda o histórico e tenta de novo antes
    // de desistir, e avisa na tela em vez de perder o progresso em silêncio.
    pruneLogForSpace(prog);
    try {
      localStorage.setItem(progKey(id), JSON.stringify(prog));
      return true;
    } catch (e2) {
      console.error("Não foi possível salvar o progresso:", e2);
      const fb = document.getElementById("q-feedback");
      if (fb) { fb.textContent = "⚠️ Não consegui salvar seu progresso agora (armazenamento cheio)."; fb.hidden = false; }
      return false;
    }
  }
}

export function saveKidProgress(id: string, prog: Progress) {
  persistProgress(id, prog);
  if (S.ACTIVE.id === id) S.P = prog;
}

export function getGradeTier(subj: SubjectId, grade: number): number {
  if (S.P.unlockAll) return 3;
  S.P.tiers ??= {};
  return S.P.tiers[`${subj}_g${grade}`] ?? 1;
}

export function setGradeTier(subj: SubjectId, grade: number, tier: number) {
  S.P.tiers ??= {};
  S.P.tiers[`${subj}_g${grade}`] = Math.min(3, Math.max(1, tier));
  save();
}

// virada de dia: arquiva XP/erros/minutos do dia e libera celular/congelamento/meta
export function rolloverDay(p: Progress) {
  const t = todayKey();
  if (p.day?.key !== t) {
    if (p.day?.key) {
      p.history[p.day.key] = p.day.xpToday;
      p.historyStats[p.day.key] = { e: p.day.errorsToday ?? 0, m: p.day.minutesToday ?? 0 };
    }
    // Teto de 1h de crédito acumulado: sem isso, bater a meta vários dias sem
    // assistir acumulava horas sem limite e liberava tudo de uma vez.
    const carryYoutube = Math.min(3600, (p.day?.ytLeft ?? 0) + (p.day?.goalMet ? 3600 : 0));
    p.day = freshDay();
    p.day.ytLeft = carryYoutube;
  } else {
    p.day = normalizeDay(p.day);
  }
}
