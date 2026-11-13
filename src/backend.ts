// backend.ts — o servidor local (server.js: voz, IA, backup) é opcional.
// Só é usado quando o app roda em localhost; no site publicado nenhuma chamada sai do navegador.

export const API_BASE = "http://127.0.0.1:9000";

export const BACKEND_ENABLED =
  typeof location !== "undefined" && (location.hostname === "localhost" || location.hostname === "127.0.0.1");

/** fetch para o servidor local; rejeita na hora (sem rede) quando o backend está desligado. */
export function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  if (!BACKEND_ENABLED) return Promise.reject(new Error("backend desligado"));
  return fetch(`${API_BASE}${path}`, init);
}

/** fetch do áudio de voz: servidor local em localhost; no site publicado, a função /api/tts da própria Vercel. */
export function ttsFetch(lang: string, text: string): Promise<Response> {
  const q = `/api/tts?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(text)}`;
  return fetch(BACKEND_ENABLED ? `${API_BASE}${q}` : q);
}
