// tracks.ts — trilhas paralelas da Matemática (Números / Contas / Tabuada), sugestão do dia
// e regras do teste de nivelamento. Funções puras: o que aparece na tela fica em home.ts/lesson.ts.
import type { Phase } from "./core";

export type Track = "numeros" | "contas" | "tabuada";
export const TRACKS: readonly { id: Track; label: string; icon: string }[] = [
  { id: "numeros", label: "Números", icon: "🔢" },
  { id: "contas", label: "Contas", icon: "➕" },
  { id: "tabuada", label: "Tabuada", icon: "✖️" },
];

/** A que trilha o tópico pertence (pelo id): g1-n3 = contas, m2_tab_7 = tabuada, o resto = números. */
export function trackOf(topicId: string): Track {
  if (/^g\d+-n\d+$/.test(topicId)) return "contas";
  if (/^m\d+_tab_/.test(topicId)) return "tabuada";
  return "numeros";
}

export const PLACEMENT_QUESTIONS = 5; // questões por tópico no teste
export const PLACEMENT_PASS = 4;      // acertos para o tópico entrar na sugestão
export const PLACEMENT_MAX_TOPICS = 6;

/** Trilhas que existem nesta série (o 1º ano não tem Tabuada). */
export function tracksIn(phases: readonly Phase[]): Track[] {
  return TRACKS.map((t) => t.id).filter((id) => phases.some((p) => p.track === id));
}

/** Próxima fase em aberto da trilha: a primeira com menos de 2 estrelas (as anteriores já passaram). */
export function nextInTrack(phases: readonly Phase[], stars: Record<string, number>, track: Track): Phase | null {
  return phases.filter((p) => p.track === track).sort((a, b) => a.index - b.index).find((p) => (stars[p.id] ?? 0) < 2) ?? null;
}

/** Sugestão do dia: a trilha menos avançada (menor fração de fases com 2★+); empate → ordem Números, Contas, Tabuada. */
export function suggestNext(phases: readonly Phase[], stars: Record<string, number>): Phase | null {
  let best: { ph: Phase; frac: number } | null = null;
  for (const t of tracksIn(phases)) {
    const own = phases.filter((p) => p.track === t);
    const ph = nextInTrack(phases, stars, t);
    if (!ph) continue;
    const frac = own.filter((p) => (stars[p.id] ?? 0) >= 2).length / own.length;
    if (!best || frac < best.frac) best = { ph, frac };
  }
  return best?.ph ?? null;
}

/** Tópicos do teste: os primeiros ainda sem estrelas da trilha, em ordem. */
export function placementPlan(phases: readonly Phase[], stars: Record<string, number>, track: Track): Phase[] {
  return phases.filter((p) => p.track === track).sort((a, b) => a.index - b.index)
    .filter((p) => (stars[p.id] ?? 0) === 0).slice(0, PLACEMENT_MAX_TOPICS);
}

/** Tópicos que a criança dominou no teste (e que os pais podem aceitar pular), em ordem de trilha, parando no 1º que falhou. */
export function placementPassed(plan: readonly Phase[], results: Record<string, { a: number; c: number }>): string[] {
  const out: string[] = [];
  for (const ph of plan) {
    const r = results[ph.id];
    if (!r || r.a < PLACEMENT_QUESTIONS || r.c < PLACEMENT_PASS) break; // o que vem depois de uma falha não é sugerido
    out.push(ph.id);
  }
  return out;
}
