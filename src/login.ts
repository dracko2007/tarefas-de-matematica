// login.ts — tela de entrada (usuário e senha) e saída da conta. Sem sessão, o app não abre.
import { login, logout, normUser, registerParent, session, validPass, validUser, type Session } from "./auth";
import { flushCloud, migrateLegacy, cloudSyncAll } from "./sync";
import { S } from "./state";
import { $, fillProfileSelect, hud, show } from "./ui";
import { cloudGet } from "./cloud";
import { renderHome } from "./home";
import { loadProgress, loadRegistry, progKey, REG_KEY, saveRegistry } from "./storage";
import { ProfileMeta, Registry } from "./types";

const OWNER_KEY = "shougaku_owner_v1"; // de quem são os dados guardados neste aparelho
let registering = false;

function localKeys(prefix: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith(prefix)) out.push(k); }
  return out;
}
const hasStudy = () => S.REG.profiles.some(p => !p.admin && (() => { const x = loadProgress(p.id); return x.xp > 0 || Object.keys(x.stars).length > 0; })());

function wipeLocalData() {
  for (const k of localKeys(progKey(""))) localStorage.removeItem(k);
  localStorage.removeItem(REG_KEY);
}

function setRole(s: Session | null) {
  document.body.classList.toggle("logged-out", !s);
  document.body.classList.toggle("role-kid", s?.role === "kid");
}

/** Deixa o estado do app de acordo com a conta que acabou de entrar e abre a tela inicial. */
export async function enterApp(s: Session, kidProfile?: string, adoptLocal = false): Promise<void> {
  const owner = localStorage.getItem(OWNER_KEY);
  const keep = owner === s.uid || (adoptLocal && owner === null) || (s.role === "parent" && owner === null && hasStudy());
  if (!keep) {
    wipeLocalData();
    if (s.role === "kid") {
      const p = JSON.parse(kidProfile ?? "{}") as ProfileMeta;
      const reg: Registry = { profiles: [{ id: s.kid!, name: p.name ?? s.username, color: p.color ?? "#2f9e44", birth: p.birth }], activeId: s.kid!, goals: {}, autoGoals: {}, updatedAt: Date.now() };
      saveRegistry(reg);
    } else {
      // aparelho novo para esta conta: adota o registro da nuvem em vez de misturar com o perfil "Aluno" de fábrica
      try { const doc = await cloudGet("registry", "main"); if (doc) saveRegistry(JSON.parse(doc.json) as Registry); } catch { /* sem rede: o login já checou a internet */ }
    }
    S.REG = loadRegistry();
  } else S.REG = loadRegistry();
  try { localStorage.setItem(OWNER_KEY, s.uid); } catch { /* ok */ }
  if (s.role === "kid") S.REG.profiles = S.REG.profiles.filter(p => p.id === s.kid);
  S.ACTIVE = S.REG.profiles.find(p => p.id === S.REG.activeId && !p.admin) ?? S.REG.profiles.find(p => !p.admin) ?? S.REG.profiles[0];
  S.REG.activeId = S.ACTIVE.id;
  saveRegistry(S.REG);
  S.P = loadProgress(S.ACTIVE.id);
  setRole(s);
  if (s.role === "parent") S.cloudMsg = await migrateLegacy() || S.cloudMsg;
  fillProfileSelect(); hud(); renderHome(); show("screen-home");
  await cloudSyncAll();
}

function setMode(reg: boolean) {
  registering = reg;
  $("login-intro").textContent = reg ? "Crie a conta dos pais: com ela você cria o acesso de cada criança e vê o progresso de todas." : "Entre com o seu usuário e a sua senha.";
  $("login-go").textContent = reg ? "Criar conta dos pais" : "Entrar";
  $("login-toggle").textContent = reg ? "Já tenho conta: entrar" : "Sou pai/mãe e quero criar a conta da família";
  ($("login-pass") as HTMLInputElement).autocomplete = reg ? "new-password" : "current-password";
  $("login-msg").textContent = "";
}

export function showLogin() {
  setRole(null);
  setMode(false);
  ($("login-pass") as HTMLInputElement).value = "";
  show("screen-login");
}

$("login-toggle").onclick = () => setMode(!registering);

($("login-form") as HTMLFormElement).onsubmit = async (ev) => {
  ev.preventDefault();
  const msg = $("login-msg");
  const user = normUser(($("login-user") as HTMLInputElement).value);
  const pass = ($("login-pass") as HTMLInputElement).value;
  if (!validUser(user)) { msg.textContent = "Usuário: 3 a 20 letras minúsculas, números, ponto, traço ou _."; return; }
  if (!validPass(pass)) { msg.textContent = "A senha precisa ter pelo menos 6 caracteres."; return; }
  const go = $("login-go") as HTMLButtonElement;
  go.disabled = true; msg.textContent = registering ? "Criando…" : "Entrando…";
  try {
    if (registering) await enterApp(await registerParent(user, pass), undefined, true);
    else { const r = await login(user, pass); await enterApp(r.s, r.profile); }
    ($("login-pass") as HTMLInputElement).value = "";
  } catch (e) { msg.textContent = (e as Error).message; }
  finally { go.disabled = false; }
};

document.addEventListener("app-logout", async () => {
  if (S.L) { if (!confirm("Sair agora? A fase em andamento será interrompida.")) return; }
  flushCloud(false);
  await new Promise(r => setTimeout(r, 600)); // dá tempo de terminar o envio do progresso
  logout();
  showLogin();
});

/** Chamado no boot: com sessão salva abre direto; sem ela, mostra o login. */
export function bootAuth() {
  const s = session();
  if (!s) { showLogin(); return; }
  setRole(s);
  if (s.role === "kid") { S.REG.profiles = S.REG.profiles.filter(p => p.id === s.kid); S.ACTIVE = S.REG.profiles[0] ?? S.ACTIVE; }
}
