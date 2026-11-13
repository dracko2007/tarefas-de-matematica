// sync.ts — gerado a partir de app.ts (divisão por área); veja README.
import * as cloud from "./cloud";
import { apiFetch } from "./backend";
import { mergeProgress, mergeRegistry } from "./merge";
import { S } from "./state";
import { emptyProgress, loadProgress, migratePhaseRecords, normalizeProfessor, persistProgress, rolloverDay, saveRegistry } from "./storage";
import { Progress, Registry } from "./types";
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
    if (cloud.familyCode()) cloud.cloudPut("registry", "main", JSON.stringify(S.REG), S.REG.updatedAt ?? Date.now()).catch(() => { /* sem rede */ });
  }, 1500);
}

/** Puxa da nuvem, funde com o que há aqui (nada se perde) e devolve o resultado para a nuvem. */
const NO_AUTO_KEY = "shougaku_family_off_v1";
/** Primeiro uso: cria o código da família sozinho, para o progresso ir ao banco sem depender de ninguém lembrar. Respeita "Desligar neste aparelho". */
export function ensureFamily(): void {
  if (cloud.familyCode()) return;
  try { if (localStorage.getItem(NO_AUTO_KEY)) return; } catch { /* sem storage: tenta mesmo assim */ }
  cloud.setFamilyCode(cloud.newFamilyCode());
  S.cloudMsg = "Código criado automaticamente. Anote em Painel Pai&Mãe → Sincronização para usar em outros aparelhos.";
  void cloudSyncAll();
}

export async function cloudSyncAll(): Promise<void> {
  if (!cloud.familyCode() || S.cloudBusy) return;
  S.cloudBusy = true;
  try {
    const regDoc = await cloud.cloudGet("registry", "main");
    if (regDoc) {
      S.REG = mergeRegistry(S.REG, JSON.parse(regDoc.json));
      S.ACTIVE = S.REG.profiles.find(p => p.id === S.REG.activeId) ?? S.REG.profiles[0];
      S.REG.activeId = S.ACTIVE.id;
      saveRegistry(S.REG);
    }
    await cloud.cloudPut("registry", "main", JSON.stringify(S.REG), S.REG.updatedAt ?? Date.now());
    for (const kid of S.REG.profiles.filter(p => !p.admin)) {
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

/** Entrar numa família existente: aparelho sem estudo adota os perfis da nuvem; com estudo, funde. */
export async function joinFamily(raw: string): Promise<string> {
  const code = raw.trim().toLowerCase();
  if (!cloud.validCode(code)) return "O código tem 32 letras/números (de 0 a 9 e a a f).";
  cloud.setFamilyCode(code);
  try { localStorage.removeItem(NO_AUTO_KEY); } catch { /* ok */ }
  try {
    const doc = await cloud.cloudGet("registry", "main");
    if (!doc) { cloud.setFamilyCode(null); return "Código não encontrado. Confira com o aparelho que criou a família."; }
    const remote = JSON.parse(doc.json) as Registry;
    const noStudy = S.REG.profiles.filter(p => !p.admin).every(p => { const x = loadProgress(p.id); return x.xp === 0 && !Object.keys(x.stars).length; });
    S.REG = noStudy ? remote : mergeRegistry(S.REG, remote);
    S.ACTIVE = S.REG.profiles.find(p => p.id === S.REG.activeId) ?? S.REG.profiles[0];
    if (S.ACTIVE.admin) S.ACTIVE = S.REG.profiles.find(p => !p.admin) ?? S.ACTIVE; // quem entra pelo código é o aluno, não o painel dos pais
    S.REG.activeId = S.ACTIVE.id;
    saveRegistry(S.REG);
    S.P = loadProgress(S.ACTIVE.id);
  } catch {
    cloud.setFamilyCode(null);
    return "Não consegui falar com a nuvem. Verifique a internet e tente de novo.";
  }
  await cloudSyncAll();
  return "";
}

export function renderCloudPanel() {
  const box = document.getElementById("cloud-panel");
  if (!box) return;
  const code = cloud.familyCode();
  box.innerHTML = "";
  const line = (html: string) => { const p = document.createElement("p"); p.className = "muted"; p.innerHTML = html; box.appendChild(p); return p; };
  const btn = (label: string, fn: () => void | Promise<void>, cls = "ghost-btn") => { const b = document.createElement("button"); b.className = cls; b.textContent = label; b.onclick = () => { void fn(); }; box.appendChild(b); return b; };
  if (!code) {
    line("O código é criado sozinho no primeiro estudo. Se desligou, crie de novo num aparelho e digite o mesmo código nos outros: perfis, estrelas, XP e histórico passam a ser os mesmos.");
    btn("☁️ Criar código da família (este aparelho)", async () => {
      try { localStorage.removeItem(NO_AUTO_KEY); } catch { /* ok */ }
      cloud.setFamilyCode(cloud.newFamilyCode());
      S.cloudMsg = "Enviando…"; renderCloudPanel();
      await cloudSyncAll();
    }, "big-btn alt");
    const row = document.createElement("div"); row.className = "yt-input-row";
    const inp = document.createElement("input"); inp.placeholder = "Já tenho um código (32 caracteres)"; inp.autocomplete = "off"; row.appendChild(inp);
    const go = document.createElement("button"); go.className = "big-btn"; go.textContent = "Entrar"; row.appendChild(go);
    box.appendChild(row);
    const msg = line("");
    go.onclick = async () => { msg.textContent = "Conectando…"; const err = await joinFamily(inp.value); if (err) msg.textContent = err; };
    return;
  }
  line(`Código da família: <b style="user-select:all;font-family:monospace">${code}</b><br>Guarde com cuidado: quem tem o código vê e altera o progresso. Nos outros aparelhos, abra o link abaixo (ou digite o código em Painel Pai&amp;Mãe → Sincronização).`);
  line(S.cloudMsg || "Pronto para sincronizar.");
  btn("🔄 Sincronizar agora", () => cloudSyncAll());
  btn("🔗 Copiar link para outro aparelho", async () => { try { await navigator.clipboard.writeText(familyLink(code)); S.cloudMsg = "Link copiado. Abra-o no outro computador: os perfis aparecem sozinhos."; } catch { S.cloudMsg = "Não consegui copiar o link."; } renderCloudPanel(); }, "big-btn alt");
  btn("📋 Copiar código", async () => { try { await navigator.clipboard.writeText(code); S.cloudMsg = "Código copiado."; } catch { S.cloudMsg = "Não consegui copiar: selecione o código e copie."; } renderCloudPanel(); });
  btn("⛔ Desligar neste aparelho", () => { cloud.setFamilyCode(null); try { localStorage.setItem(NO_AUTO_KEY, "1"); } catch { /* ok */ } S.cloudMsg = ""; renderCloudPanel(); }, "danger-btn");
}

/** Link da família: abrir `…/#familia=CÓDIGO` num aparelho novo entra na família sem digitar nada. */
export const familyLink = (code: string) => `${location.origin}${location.pathname}#familia=${code}`;

async function joinFromLink(): Promise<void> {
  const m = /[#&]familia=([0-9a-f]{32})/i.exec(location.hash);
  if (!m) return;
  history.replaceState(null, "", location.pathname + location.search); // tira o código da barra de endereço
  if (m[1].toLowerCase() === cloud.familyCode()) return;
  const err = await joinFamily(m[1]);
  if (err) { S.cloudMsg = err; return; }
  if (!S.L && !S.AR) { hud(); fillProfileSelect(); renderHome(); }
}

if (/[#&]familia=/i.test(location.hash)) void joinFromLink();
else window.setTimeout(() => { void cloudSyncAll(); }, 900);
