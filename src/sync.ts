// sync.ts — gerado a partir de app.ts (divisão por área); veja README.
import * as cloud from "./cloud";
import { apiFetch } from "./backend";
import { changePassword, createKidLogin, normUser, pushKidProfile, session, validPass, validUser } from "./auth";
import { escapeHtml } from "./professor";
import { mergeProgress, mergeRegistry } from "./merge";
import { S } from "./state";
import { emptyProgress, loadProgress, migratePhaseRecords, normalizeProfessor, persistProgress, rolloverDay, saveRegistry } from "./storage";
import { Progress, ProfileMeta, Registry } from "./types";
import { fillProfileSelect, hud } from "./ui";
import { renderHome } from "./home";

export function save() {
  rolloverDay(S.P); // app aberto depois da meia-noite: arquiva o dia anterior
  S.P.updatedAt = Date.now();
  persistProgress(S.ACTIVE.id, S.P);
  pushServerProgress(S.ACTIVE.id, S.P);
}

export function pushServerProgress(id: string, prog: Progress, allowReset = false) {
  clearTimeout(S.serverSyncTimer);
  S.serverSyncTimer = window.setTimeout(() => {
    apiFetch(`/api/progress/${encodeURIComponent(id)}`, {
      method: "POST",
      headers: allowReset ? { "Content-Type": "application/json", "X-Allow-Reset": "1" } : { "Content-Type": "application/json" },
      body: JSON.stringify(prog),
    }).catch(() => { /* backend desligado: progresso continua seguro no localStorage */ });
  }, 1500);
  cloudPushProgress(id, prog);
}

/** Nuvem (Firestore): gravação com intervalo maior, para não gastar cota a cada resposta. */
const cloudPending: Record<string, Progress> = {};
function sendPending(id: string, keepalive: boolean) {
  const prog = cloudPending[id];
  if (!prog) return;
  delete cloudPending[id];
  cloud.cloudPut("progress", id, JSON.stringify(prog), prog.updatedAt ?? Date.now(), keepalive)
    .then((ok) => { if (!ok) cloudPending[id] ??= prog; })
    .catch(() => { cloudPending[id] ??= prog; }); // sem rede: fica pendente até a próxima gravação ou a volta da internet
}
export function cloudPushProgress(id: string, prog: Progress) {
  if (!cloud.familyCode()) return;
  cloudPending[id] = prog;
  clearTimeout(S.cloudTimers[id]);
  S.cloudTimers[id] = window.setTimeout(() => sendPending(id, false), 4000);
}
/** Envia já o que está pendente (fim de fase, aba escondida/fechada, internet de volta): o aluno nunca recomeça do zero. */
export function flushCloud(keepalive = true) {
  for (const id of Object.keys(cloudPending)) { clearTimeout(S.cloudTimers[id]); sendPending(id, keepalive); }
}
document.addEventListener("visibilitychange", () => { if (document.hidden) flushCloud(true); });
window.addEventListener("pagehide", () => flushCloud(true));
window.addEventListener("online", () => flushCloud(false));

export async function pullServerProgress(id: string): Promise<Progress | null> {
  try {
    const res = await apiFetch(`/api/progress/${encodeURIComponent(id)}`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data && typeof data === "object" && !Array.isArray(data)) return data as Progress;
  } catch { /* servidor offline: segue só com localStorage */ }
  return null;
}

export function reconcileWithServer(id: string) {
  pullServerProgress(id).then((server) => {
    if (!server) return;
    const localUpdated = Number((S.ACTIVE.id === id ? S.P : loadProgress(id)).updatedAt) || 0;
    const serverUpdated = Number(server.updatedAt) || 0;
    if (serverUpdated <= localUpdated) return;
    // Servidor tem versão mais nova (ex.: trocou de aparelho) — adota e persiste local.
    const merged: Progress = { ...emptyProgress(), ...server, professor: normalizeProfessor(server.professor) };
    migratePhaseRecords(merged);
    rolloverDay(merged);
    persistProgress(id, merged);
    if (S.ACTIVE.id === id) {
      S.P = merged;
      hud();
      if (!S.L && !S.AR) renderHome();
    }
  });
}

export function loadProgressWithSync(id: string): Progress {
  const local = loadProgress(id);
  reconcileWithServer(id);
  return local;
}

export function saveActiveMeta() {
  S.REG.updatedAt = Date.now();
  saveRegistry(S.REG);
  pushRegistryToServer();
}

export function pushRegistryToServer() {
  clearTimeout(S.registrySyncTimer);
  S.registrySyncTimer = window.setTimeout(() => {
    apiFetch(`/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(S.REG),
    }).catch(() => { /* backend desligado: perfis continuam no localStorage */ });
    const sess = session();
    if (sess?.role === "parent") cloud.cloudPut("registry", "main", JSON.stringify(S.REG), S.REG.updatedAt ?? Date.now()).catch(() => { /* sem rede */ });
    else if (sess?.role === "kid") { const { id, name, color, birth } = S.ACTIVE; void pushKidProfile(JSON.stringify({ id, name, color, birth })); }
  }, 1500);
}

const adoptRegistry = (reg: Registry) => {
  S.REG = reg;
  S.ACTIVE = S.REG.profiles.find(p => p.id === S.REG.activeId) ?? S.REG.profiles[0];
  S.REG.activeId = S.ACTIVE.id;
  saveRegistry(S.REG);
};

/** Puxa da nuvem, funde com o que há aqui (nada se perde) e devolve o resultado para a nuvem. */
export async function cloudSyncAll(): Promise<void> {
  const sess = session();
  if (!sess || S.cloudBusy) return;
  S.cloudBusy = true;
  try {
    const parent = sess.role === "parent";
    if (parent) {
      const regDoc = await cloud.cloudGet("registry", "main");
      if (regDoc) adoptRegistry(mergeRegistry(S.REG, JSON.parse(regDoc.json)));
      await cloud.cloudPut("registry", "main", JSON.stringify(S.REG), S.REG.updatedAt ?? Date.now());
    }
    // pais sincronizam todos os alunos; a criança, só o próprio perfil
    for (const kid of S.REG.profiles.filter(p => parent ? !p.admin : p.id === sess.kid)) {
      const doc = await cloud.cloudGet("progress", kid.id);
      const local = kid.id === S.ACTIVE.id ? S.P : loadProgress(kid.id);
      const merged = doc ? mergeProgress(local, JSON.parse(doc.json)) : local;
      persistProgress(kid.id, merged);
      const fresh = loadProgress(kid.id); // normaliza (migrações, virada de dia)
      if (kid.id === S.ACTIVE.id) S.P = fresh;
      if (!doc || (merged.updatedAt ?? 0) > doc.updatedAt) await cloud.cloudPut("progress", kid.id, JSON.stringify(merged), merged.updatedAt ?? Date.now());
    }
    S.cloudMsg = `Sincronizado às ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
    if (!S.L && !S.AR) { hud(); fillProfileSelect(); if (S.currentScreen === "screen-home") renderHome(); }
  } catch {
    S.cloudMsg = "Sem conexão com a nuvem agora (o progresso continua salvo neste aparelho).";
  } finally {
    S.cloudBusy = false;
    renderCloudPanel();
  }
}

/** Dados da época do "código da família" (sem login): traz para a conta dos pais e esquece o código. */
export async function migrateLegacy(): Promise<string> {
  const code = cloud.legacyCode();
  if (!code || !cloud.validCode(code)) return "";
  try {
    const regDoc = await cloud.legacyGet(code, "registry", "main");
    if (regDoc) adoptRegistry(mergeRegistry(S.REG, JSON.parse(regDoc.json)));
    let n = 0;
    for (const kid of S.REG.profiles.filter(p => !p.admin)) {
      const doc = await cloud.legacyGet(code, "progress", kid.id);
      if (!doc) continue;
      const merged = mergeProgress(kid.id === S.ACTIVE.id ? S.P : loadProgress(kid.id), JSON.parse(doc.json));
      persistProgress(kid.id, merged);
      if (kid.id === S.ACTIVE.id) S.P = loadProgress(kid.id);
      n++;
    }
    cloud.clearLegacyCode();
    return n ? `Trouxe ${n} aluno(s) do código antigo para esta conta.` : "";
  } catch {
    return "Não consegui ler o código antigo agora; ele continua guardado para tentar de novo.";
  }
}

const field = (ph: string, type = "text") => { const i = document.createElement("input"); i.placeholder = ph; i.type = type; i.autocomplete = "off"; i.setAttribute("autocapitalize", "none"); return i; };

/** Linha "usuário e senha" de um aluno: mostra o acesso atual e deixa os pais criar um novo. Usada no painel e no cartão do aluno. */
export function kidAccessRow(kid: ProfileMeta, onDone: () => void): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "kid-access";
  wrap.onclick = (ev) => ev.stopPropagation(); // dentro do cartão, não troca de aluno
  const acc = S.REG.accounts?.[kid.id];
  const row = document.createElement("div"); row.className = "yt-input-row"; row.style.flexWrap = "wrap";
  const label = document.createElement("span");
  label.innerHTML = `🔑 ${acc ? `Usuário <b>${escapeHtml(acc.username)}</b>` : "<b>Sem usuário e senha ainda</b>"}`;
  label.style.flex = "1 1 160px";
  row.appendChild(label);
  const msg = document.createElement("p"); msg.className = "muted"; msg.setAttribute("role", "status");
  const mk = (text: string, fn: () => void | Promise<void>, cls: string) => { const b = document.createElement("button"); b.className = cls; b.textContent = text; b.onclick = (ev) => { ev.stopPropagation(); void fn(); }; row.appendChild(b); };
  mk(acc ? "Novo acesso (esqueceu a senha)" : "Criar usuário e senha", () => {
    row.innerHTML = "";
    const u = field("usuário (3 a 20 letras/números)"); const pw = field("senha (mínimo 6)");
    row.append(u, pw);
    mk("Salvar", async () => {
      const user = normUser(u.value);
      if (!validUser(user)) { msg.textContent = "Usuário: 3 a 20 letras minúsculas, números, ponto, traço ou _."; return; }
      if (!validPass(pw.value)) { msg.textContent = "A senha precisa ter pelo menos 6 caracteres."; return; }
      msg.textContent = "Criando…";
      try {
        await createKidLogin(user, pw.value, kid.id, JSON.stringify({ id: kid.id, name: kid.name, color: kid.color, birth: kid.birth }));
        S.REG.accounts = { ...(S.REG.accounts ?? {}), [kid.id]: { username: user } };
        saveActiveMeta();
        S.cloudMsg = `Acesso de ${kid.name} criado: usuário ${user}.`;
        (document.activeElement as HTMLElement | null)?.blur();
        onDone();
      } catch (e) { msg.textContent = (e as Error).message; }
    }, "big-btn");
  }, "ghost-btn");
  wrap.append(row, msg);
  return wrap;
}

export function renderCloudPanel() {
  const box = document.getElementById("cloud-panel");
  const sess = session();
  if (!box || !sess) return;
  if (box.contains(document.activeElement) && (document.activeElement as HTMLElement).tagName === "INPUT") return; // não apaga o que está sendo digitado
  box.innerHTML = "";
  const line = (html: string) => { const p = document.createElement("p"); p.className = "muted"; p.innerHTML = html; box.appendChild(p); return p; };
  const btn = (label: string, fn: () => void | Promise<void>, cls = "ghost-btn", parent: HTMLElement = box) => { const b = document.createElement("button"); b.className = cls; b.textContent = label; b.onclick = () => { void fn(); }; parent.appendChild(b); return b; };
  line(`Conectado como <b>${escapeHtml(sess.username)}</b> (pais). ${escapeHtml(S.cloudMsg || "Pronto para sincronizar.")}`);
  btn("🔄 Sincronizar agora", () => cloudSyncAll());
  btn("🚪 Sair desta conta", () => { document.dispatchEvent(new Event("app-logout")); }, "danger-btn");

  const h = document.createElement("h4"); h.textContent = "Acesso dos alunos (usuário e senha)"; box.appendChild(h);
  line("Cada criança entra com o próprio usuário e senha e vê só o seu progresso. Aqui os pais criam os acessos.");
  for (const kid of S.REG.profiles.filter(p => !p.admin)) box.appendChild(kidAccessRow(kid, renderCloudPanel));
  const h2 = document.createElement("h4"); h2.textContent = "Minha senha (pais)"; box.appendChild(h2);
  const prow = document.createElement("div"); prow.className = "yt-input-row";
  const np = field("nova senha (mínimo 6)", "password"); prow.appendChild(np);
  const pmsg = document.createElement("p"); pmsg.className = "muted"; pmsg.setAttribute("role", "status");
  btn("Trocar senha", async () => {
    if (!validPass(np.value)) { pmsg.textContent = "A senha precisa ter pelo menos 6 caracteres."; return; }
    const err = await changePassword(np.value);
    pmsg.textContent = err || "Senha trocada."; if (!err) np.value = "";
  }, "ghost-btn", prow);
  box.appendChild(prow); box.appendChild(pmsg);
}

window.setTimeout(() => { void cloudSyncAll(); }, 900);
