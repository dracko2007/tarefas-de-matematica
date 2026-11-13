// auth.ts — contas com usuário e senha (Firebase Authentication, REST, sem SDK).
// O Firebase exige e-mail: o usuário vira "usuario@estudos-shougakkou.app" (não é um e-mail de verdade).
// Dois papéis: "parent" (dono da família, vê todos os alunos) e "kid" (só o próprio progresso).
// users/{uid} liga a conta à família (e ao aluno, no caso das crianças); as regras (firebase/firestore.rules) usam esse vínculo.

export const PROJECT = "estudos-shougakkou-5779";
export const API_KEY = "AIzaSyC1gbQ2quijehNzWaAk4Zo901ch1VHFCRc";
const SKEY = "shougaku_auth_v1";
const DOCS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

export interface Session {
  uid: string;
  family: string;       // pasta da família no Firestore (= uid dos pais)
  role: "parent" | "kid";
  kid?: string;         // id do perfil do aluno (só role "kid")
  username: string;
  idToken: string;
  refreshToken: string;
  exp: number;          // ms em que o idToken expira
}

export function session(): Session | null {
  try { const raw = localStorage.getItem(SKEY); return raw ? JSON.parse(raw) as Session : null; } catch { return null; }
}
function store(s: Session | null) {
  try { if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY); } catch { /* sem armazenamento */ }
}

export const normUser = (u: string) => u.trim().toLowerCase();
export const validUser = (u: string) => /^[a-z0-9][a-z0-9._-]{2,19}$/.test(u);
export const validPass = (p: string) => p.length >= 6;
const emailOf = (u: string) => `${u}@estudos-shougakkou.app`;

const ERRORS: Record<string, string> = {
  EMAIL_EXISTS: "Esse usuário já existe. Escolha outro nome.",
  INVALID_LOGIN_CREDENTIALS: "Usuário ou senha incorretos.",
  INVALID_PASSWORD: "Usuário ou senha incorretos.",
  EMAIL_NOT_FOUND: "Usuário ou senha incorretos.",
  USER_DISABLED: "Esta conta foi desativada.",
  WEAK_PASSWORD: "A senha precisa ter pelo menos 6 caracteres.",
  TOO_MANY_ATTEMPTS_TRY_LATER: "Muitas tentativas. Espere alguns minutos.",
  OPERATION_NOT_ALLOWED: "O login por senha não está ativado no Firebase.",
};
const friendly = (code: string) => ERRORS[code.split(" ")[0]] ?? "Não consegui falar com o servidor. Verifique a internet.";

interface IdResult { localId: string; idToken: string; refreshToken: string; expiresIn: string }
async function identity(action: "signUp" | "signInWithPassword", username: string, password: string): Promise<IdResult> {
  let res: Response;
  try {
    res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${action}?key=${API_KEY}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: emailOf(username), password, returnSecureToken: true }),
    });
  } catch { throw new Error(friendly("")); }
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(friendly(String(d?.error?.message ?? "")));
  return d as IdResult;
}

/* ---- Firestore com o token do usuário ---- */
type Val = { stringValue: string };
const str = (v: string): Val => ({ stringValue: v });

/** Token válido da sessão (renova sozinho perto de expirar). null = sem sessão ou sem rede para renovar. */
export async function token(): Promise<string | null> {
  const s = session();
  if (!s) return null;
  if (s.exp - 60_000 > Date.now()) return s.idToken;
  try {
    const res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${API_KEY}`, {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(s.refreshToken)}`,
    });
    if (!res.ok) return null;
    const d = await res.json();
    const next: Session = { ...s, idToken: d.id_token, refreshToken: d.refresh_token ?? s.refreshToken, exp: Date.now() + Number(d.expires_in) * 1000 };
    store(next);
    return next.idToken;
  } catch { return null; }
}

interface UserDoc { family: string; kid?: string; username: string; profile?: string }

async function readUserDoc(uid: string, idToken: string): Promise<UserDoc | null> {
  const res = await fetch(`${DOCS}/users/${uid}`, { headers: { Authorization: `Bearer ${idToken}` } });
  if (res.status === 404 || res.status === 403) return null;
  if (!res.ok) throw new Error(friendly(""));
  const f = (await res.json()).fields ?? {};
  return { family: f.family?.stringValue ?? "", kid: f.kid?.stringValue, username: f.username?.stringValue ?? "", profile: f.profile?.stringValue };
}

async function writeUserDoc(uid: string, doc: UserDoc, idToken: string, create: boolean): Promise<boolean> {
  const fields: Record<string, Val> = { family: str(doc.family), username: str(doc.username) };
  if (doc.kid) fields.kid = str(doc.kid);
  if (doc.profile) fields.profile = str(doc.profile);
  const res = await fetch(`${DOCS}/users/${uid}${create ? "?currentDocument.exists=false" : ""}`, {
    method: "PATCH", headers: { Authorization: `Bearer ${idToken}`, "Content-Type": "application/json" }, body: JSON.stringify({ fields }),
  });
  return res.ok;
}

function startSession(r: IdResult, username: string, doc: UserDoc): Session {
  const s: Session = {
    uid: r.localId, family: doc.family, role: doc.kid ? "kid" : "parent", kid: doc.kid, username,
    idToken: r.idToken, refreshToken: r.refreshToken, exp: Date.now() + Number(r.expiresIn) * 1000,
  };
  store(s);
  return s;
}

/** Cria a conta dos pais (dono de uma família nova). */
export async function registerParent(rawUser: string, password: string): Promise<Session> {
  const username = normUser(rawUser);
  const r = await identity("signUp", username, password);
  const doc: UserDoc = { family: r.localId, username };
  if (!(await writeUserDoc(r.localId, doc, r.idToken, true))) throw new Error("A conta foi criada, mas não consegui preparar a família. Tente entrar com ela.");
  return startSession(r, username, doc);
}

/** Entra; devolve também o perfil do aluno guardado na nuvem (contas de crianças). */
export async function login(rawUser: string, password: string): Promise<{ s: Session; profile?: string }> {
  const username = normUser(rawUser);
  const r = await identity("signInWithPassword", username, password);
  let doc: UserDoc | null;
  try { doc = await readUserDoc(r.localId, r.idToken); } catch (e) { throw e; }
  if (!doc?.family) throw new Error("Esta conta não está ligada a nenhuma família. Peça aos pais para criar o acesso de novo.");
  return { s: startSession(r, username, doc), profile: doc.profile };
}

export function logout() { store(null); }

/** Pais criam o acesso de um aluno: conta nova + vínculo com o perfil. Não mexe na sessão dos pais. */
export async function createKidLogin(rawUser: string, password: string, kidId: string, profileJson: string): Promise<void> {
  const parent = session();
  const pt = await token();
  if (!parent || parent.role !== "parent" || !pt) throw new Error("Entre como pai/mãe (com internet) para criar acessos.");
  const username = normUser(rawUser);
  let r: IdResult;
  try {
    r = await identity("signUp", username, password);
  } catch (e) {
    // Conta criada numa tentativa que falhou no meio: se a senha confere, só falta o vínculo.
    if (!(e as Error).message.startsWith("Esse usuário já existe")) throw e;
    try { r = await identity("signInWithPassword", username, password); } catch { throw e; }
    const existing = await readUserDoc(r.localId, r.idToken).catch(() => null);
    if (existing) throw new Error("Esse usuário já existe. Escolha outro nome.");
  }
  const ok = await writeUserDoc(r.localId, { family: parent.family, kid: kidId, username, profile: profileJson }, pt, true);
  if (!ok) throw new Error("Não consegui ligar o acesso ao aluno. Tente de novo.");
}

/** Aluno atualiza o próprio perfil (nome/nascimento) na nuvem; os pais veem a mesma versão pelo registro. */
export async function pushKidProfile(profileJson: string): Promise<void> {
  const s = session();
  const t = await token();
  if (!s || s.role !== "kid" || !t) return;
  await fetch(`${DOCS}/users/${s.uid}?updateMask.fieldPaths=profile`, {
    method: "PATCH", headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json" },
    body: JSON.stringify({ fields: { profile: str(profileJson) } }),
  }).catch(() => { /* sem rede: vale na próxima */ });
}

/** Troca a senha da própria conta (precisa de sessão recente). */
export async function changePassword(newPassword: string): Promise<string> {
  const t = await token();
  if (!t) return "Sem conexão. Tente de novo.";
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:update?key=${API_KEY}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken: t, password: newPassword, returnSecureToken: false }),
  });
  if (res.ok) return "";
  const d = await res.json().catch(() => ({}));
  const code = String(d?.error?.message ?? "");
  return code.startsWith("CREDENTIAL_TOO_OLD") || code.startsWith("TOKEN_EXPIRED") ? "Saia e entre de novo para trocar a senha." : friendly(code);
}
