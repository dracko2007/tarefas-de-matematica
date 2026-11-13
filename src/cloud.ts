// cloud.ts — sincronização entre aparelhos pelo Firestore (REST, sem SDK).
// Os dados ficam em families/{uid dos pais}/...; quem pode ler/gravar o quê é decidido pelas regras
// (firebase/firestore.rules) a partir da conta que está logada (auth.ts). A chave de API é pública por desenho.

import { API_KEY, PROJECT, session, token } from "./auth";

const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/families`;

/** Pasta da família da conta logada; null = ninguém logado (nada vai para a nuvem). */
export const familyCode = (): string | null => session()?.family ?? null;

// ---- família antiga (código de 32 caracteres, sem login): só leitura, para migrar para a conta dos pais ----
const LEGACY_KEY = "shougaku_family_v1";
export const legacyCode = (): string | null => { try { return localStorage.getItem(LEGACY_KEY); } catch { return null; } };
export const clearLegacyCode = () => { try { localStorage.removeItem(LEGACY_KEY); } catch { /* ok */ } };
export const validCode = (c: string): boolean => /^[a-f0-9]{32}$/.test(c.trim().toLowerCase());
export async function legacyGet(code: string, coll: "registry" | "progress", id: string): Promise<CloudDoc | null> {
  const res = await fetch(`${BASE}/${code}/${coll}/${encodeURIComponent(id)}?key=${API_KEY}`);
  if (res.status === 404 || res.status === 403) return null;
  if (!res.ok) throw new Error(`Firestore ${res.status}`);
  const d = await res.json();
  return { json: d.fields?.json?.stringValue ?? "", updatedAt: Number(d.fields?.updatedAt?.integerValue ?? 0) };
}

export interface CloudDoc { json: string; updatedAt: number }

async function call(method: string, url: string, body?: unknown, keepalive = false): Promise<Response> {
  const t = await token();
  if (!t) throw new Error("sem sessão válida");
  return fetch(`${url}${url.includes("?") ? "&" : "?"}key=${API_KEY}`, {
    method,
    keepalive, // deixa a gravação terminar mesmo se a aba for fechada
    headers: { Authorization: `Bearer ${t}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
}

/** null = não existe (ou sem rede/permissão); lança só em erro inesperado. */
export async function cloudGet(coll: "registry" | "progress", id: string): Promise<CloudDoc | null> {
  const code = familyCode();
  if (!code) return null;
  const res = await call("GET", `${BASE}/${code}/${coll}/${encodeURIComponent(id)}`);
  if (res.status === 404 || res.status === 403) return null;
  if (!res.ok) throw new Error(`Firestore ${res.status}`);
  const d = await res.json();
  return { json: d.fields?.json?.stringValue ?? "", updatedAt: Number(d.fields?.updatedAt?.integerValue ?? 0) };
}

export async function cloudPut(coll: "registry" | "progress", id: string, json: string, updatedAt: number, keepalive = false): Promise<boolean> {
  const code = familyCode();
  if (!code) return false;
  const res = await call("PATCH", `${BASE}/${code}/${coll}/${encodeURIComponent(id)}`, {
    fields: { json: { stringValue: json }, updatedAt: { integerValue: String(Math.round(updatedAt)) } },
  }, keepalive && json.length < 60000); // fetch keepalive tem limite de ~64 KB
  return res.ok;
}
