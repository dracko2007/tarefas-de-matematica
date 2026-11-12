// cloud.ts — sincronização entre aparelhos pelo Firestore (REST, sem SDK).
// A "família" é um código aleatório de 32 caracteres; as regras (firebase/firestore.rules) só
// deixam ler/gravar documentos de um código conhecido e proíbem listar. A chave abaixo é pública
// por desenho (identifica o projeto); quem protege os dados é o código + as regras.

const PROJECT = "estudos-shougakkou-5779";
const API_KEY = "AIzaSyC1gbQ2quijehNzWaAk4Zo901ch1VHFCRc";
const KEY = "shougaku_family_v1";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/families`;

export const familyCode = (): string | null => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};
export function setFamilyCode(code: string | null) {
  try { if (code) localStorage.setItem(KEY, code); else localStorage.removeItem(KEY); } catch { /* sem armazenamento */ }
}
export const validCode = (c: string): boolean => /^[a-f0-9]{32}$/.test(c.trim().toLowerCase());
export function newFamilyCode(): string {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

export interface CloudDoc { json: string; updatedAt: number }

async function call(method: string, url: string, body?: unknown, keepalive = false): Promise<Response> {
  return fetch(`${url}${url.includes("?") ? "&" : "?"}key=${API_KEY}`, {
    method,
    keepalive, // deixa a gravação terminar mesmo se a aba for fechada
    headers: body ? { "Content-Type": "application/json" } : undefined,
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
