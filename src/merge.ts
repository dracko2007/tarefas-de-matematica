// merge.ts — fusão de progresso vindo de dois aparelhos (nada que a criança conquistou se perde).
// Tipos soltos de propósito: o formato real mora em app.ts (Progress).

type Rec<T> = Record<string, T>;
const num = (v: unknown): number => (typeof v === "number" && isFinite(v) ? v : 0);

function mergeMap<T>(a: Rec<T> | undefined, b: Rec<T> | undefined, pick: (x: T, y: T) => T): Rec<T> {
  const out: Rec<T> = { ...(a ?? {}) };
  for (const [k, v] of Object.entries(b ?? {})) out[k] = k in out ? pick(out[k], v) : v;
  return out;
}
function unionBy<T>(a: T[] | undefined, b: T[] | undefined, key: (x: T) => string, cap: number, newestFirst?: (x: T) => number): T[] {
  const seen = new Map<string, T>();
  for (const x of [...(a ?? []), ...(b ?? [])]) if (!seen.has(key(x))) seen.set(key(x), x);
  const list = [...seen.values()];
  if (newestFirst) list.sort((x, y) => newestFirst(y) - newestFirst(x));
  return list.slice(0, cap);
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export function mergeProgress(local: any, remote: any): any {
  if (!remote) return local;
  if (!local) return remote;
  const newer = num(remote.updatedAt) > num(local.updatedAt) ? remote : local;
  const older = newer === remote ? local : remote;
  // Zerar o perfil é intencional: o que veio de antes do zeramento não volta.
  if (num(newer.resetAt) > num(older.updatedAt)) return newer;

  const out: any = { ...older, ...newer };
  out.updatedAt = Math.max(num(local.updatedAt), num(remote.updatedAt));
  out.xp = Math.max(num(local.xp), num(remote.xp));
  out.stars = mergeMap(local.stars, remote.stars, (x: number, y: number) => Math.max(x, y));
  out.bestTime = mergeMap(local.bestTime, remote.bestTime, (x: number, y: number) => (x > 0 && y > 0 ? Math.min(x, y) : Math.max(x, y)));
  out.aulas = mergeMap(local.aulas, remote.aulas, (x: number, y: number) => Math.min(x, y));
  out.history = mergeMap(local.history, remote.history, (x: number, y: number) => Math.max(x, y));
  out.historyStats = mergeMap(local.historyStats, remote.historyStats, (x: any, y: any) => ({ e: Math.max(num(x?.e), num(y?.e)), m: Math.max(num(x?.m), num(y?.m)) }));
  out.mastery = mergeMap(local.mastery, remote.mastery, (x: any, y: any) => (num(y?.a) > num(x?.a) ? y : x));
  out.tiers = mergeMap(local.tiers, remote.tiers, (x: number, y: number) => Math.max(x, y));
  out.srs = mergeMap(older.srs, newer.srs, (_x: any, y: any) => y); // o mais recente vence
  out.missed = unionBy(newer.missed, older.missed, (m: any) => m.qid, 60);
  out.redeemedMin = Math.max(num(local.redeemedMin), num(remote.redeemedMin));
  out.redemptions = unionBy(local.redemptions, remote.redemptions, (r: any) => String(r.ts), 30, (r: any) => num(r.ts));
  // dia: o mesmo dia fica com o que tem mais XP; dias diferentes, o do aparelho mais recente
  const ld = local.day, rd = remote.day;
  out.day = ld && rd && ld.key === rd.key ? (num(rd.xpToday) > num(ld.xpToday) ? rd : ld) : newer.day;
  if (local.professor || remote.professor) {
    const lp = local.professor ?? {}, rp = remote.professor ?? {};
    out.professor = {
      ...(older.professor ?? {}), ...(newer.professor ?? {}),
      states: mergeMap(lp.states, rp.states, (x: any, y: any) => (num(y?.earnedCap) > num(x?.earnedCap) ? y : x)),
      sessions: unionBy(lp.sessions, rp.sessions, (s: any) => String(s.ts), 100, (s: any) => num(s.ts)),
      assessments: unionBy(lp.assessments, rp.assessments, (s: any) => String(s.ts), 50, (s: any) => num(s.ts)),
      unlockedGrades: [...new Set([...(lp.unlockedGrades ?? []), ...(rp.unlockedGrades ?? [])])],
    };
  }
  return out;
}

/** Registro de perfis: a versão mais recente manda nas configurações; perfis são a união, menos os excluídos. */
export function mergeRegistry(local: any, remote: any): any {
  if (!remote) return local;
  if (!local) return remote;
  const newer = num(remote.updatedAt) > num(local.updatedAt) ? remote : local;
  const deleted = [...new Set([...(local.deleted ?? []), ...(remote.deleted ?? [])])];
  const byId = new Map<string, any>();
  for (const p of [...(remote.profiles ?? []), ...(local.profiles ?? [])]) {
    if (deleted.includes(p.id)) continue;
    const prev = byId.get(p.id);
    byId.set(p.id, prev ? { ...prev, ...p, birth: p.birth ?? prev.birth } : p);
  }
  return {
    ...newer,
    profiles: [...byId.values()],
    deleted,
    accounts: { ...(local.accounts ?? {}), ...(remote.accounts ?? {}) },
    updatedAt: Math.max(num(local.updatedAt), num(remote.updatedAt)),
    goals: { ...(local.goals ?? {}), ...(remote.goals ?? {}), ...(newer.goals ?? {}) },
    autoGoals: { ...(local.autoGoals ?? {}), ...(remote.autoGoals ?? {}), ...(newer.autoGoals ?? {}) },
  };
}
