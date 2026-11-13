// profiles.ts — gerado a partir de app.ts (divisão por área); veja README.
import { deferred } from "./core";
import { typicalAgeFor } from "./professorRules.js";
import { S } from "./state";
import { kidAccessRow, loadProgressWithSync, save, saveActiveMeta } from "./sync";
import { $, cleanupAll, fillProfileSelect, hud, show } from "./ui";
import { renderParent } from "./parent";
import { session } from "./auth";
import { renderHome } from "./home";
import { ProfileMeta } from "./types";
import { loadProgress, progKey } from "./storage";
import { escapeHtml } from "./professor";


/* ---------------- PERFIS + PIN PAI&MÃE ---------------- */
export const PROFILE_COLORS = ["#2f9e44", "#e64980", "#f59f00", "#7048e8", "#1971c2", "#e8590c"];


export function fallbackSha256(ascii: string): string {
  function rightRotate(value: number, amount: number) {
    return (value >>> amount) | (value << (32 - amount));
  }
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  const lengthProperty = "length";
  let i = 0, j = 0;
  let result = "";
  const words: number[] = [];
  const asciiBitLength = ascii[lengthProperty] * 8;
  let hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;

  const isComposite: Record<number, boolean> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (i = 0; i < 300; i += candidate) {
        isComposite[i] = true;
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  hash = hash.slice(0, 8);

  ascii += "\x80";
  while (ascii[lengthProperty] % 64 - 56) ascii += "\x00";
  for (i = 0; i < ascii[lengthProperty]; i++) {
    j = ascii.charCodeAt(i);
    if (j >> 8) return "";
    words[i >> 2] |= j << ((3 - i) % 4) * 8;
  }
  words[words[lengthProperty]] = (asciiBitLength / maxWord) | 0;
  words[words[lengthProperty]] = asciiBitLength;

  for (j = 0; j < words[lengthProperty]; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const s0 = rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3);
      const s1 = rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10);
      const temp1 = hash[7] + (rightRotate(hash[4], 6) ^ rightRotate(hash[4], 11) ^ rightRotate(hash[4], 25)) +
        ((hash[4] & hash[5]) ^ (~hash[4] & hash[6])) + k[i] +
        (w[i] = i < 16 ? w[i] : (w[i - 16] + s0 + w[i - 7] + s1) | 0);
      const temp2 = (rightRotate(hash[0], 2) ^ rightRotate(hash[0], 13) ^ rightRotate(hash[0], 22)) +
        ((hash[0] & hash[1]) ^ (hash[0] & hash[2]) ^ (hash[1] & hash[2]));

      hash = [(temp1 + temp2) | 0, hash[0], hash[1], hash[2], (hash[3] + temp1) | 0, hash[4], hash[5], hash[6]];
    }
    for (i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }
  for (i = 0; i < 8; i++) {
    for (j = 3; j >= 0; j--) {
      const b = (hash[i] >> (8 * j)) & 255;
      result += (b < 16 ? "0" : "") + b.toString(16);
    }
  }
  return result;
}


export async function sha256Hex(text: string): Promise<string> {
  try {
    if (typeof window !== "undefined" && window.crypto && window.crypto.subtle && typeof window.crypto.subtle.digest === "function") {
      const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
    }
  } catch {
    /* fallback se crypto.subtle falhar em redes locais ou contextos não-https */
  }
  return fallbackSha256(text);
}


export function switchProfile(id: string) {
  save();
  let target = S.REG.profiles.find(p => p.id === id);
  if (!target && id === "admin" && session()?.role !== "kid") {
    target = { id: "admin", name: "Pai&Mãe", admin: true, color: "#1971c2" };
    S.REG.profiles.push(target);
  }
  if (!target) return;
  S.ACTIVE = target;
  S.REG.activeId = target.id;
  saveActiveMeta();
  cleanupAll();
  S.P = loadProgressWithSync(target.id);
  fillProfileSelect();
  if (S.ACTIVE.admin) { renderParent(); show("screen-parent"); }
  else { renderHome(); show("screen-home"); }
}

export function gateAdmin(cb: () => void) {
  const sess = session();
  if (sess?.role === "kid") { alert("Isto é só para os pais. Peça a eles para entrar com a conta deles."); return; }
  if (sess) { cb(); return; } // pais já provaram quem são com usuário e senha
  S.pinMode = S.REG.pinHash ? "unlock" : "setup";
  S.pinCallback = cb;
  preparePinScreen();
  show("screen-pin");
}

/** "Esqueceu o PIN?": só quem sabe a palavra de recuperação (criada junto com o PIN) redefine. */
export function startPinRecovery() {
  S.pinMode = "recover";
  S.pinCallback = null;
  preparePinScreen();
  show("screen-pin");
}

/** Painel já aberto (PIN conhecido): trocar o PIN. */
export function forcePinSetup() {
  S.pinMode = "change";
  S.pinCallback = null;
  preparePinScreen();
  show("screen-pin");
}

export function preparePinScreen() {
  $("pin-title").textContent = S.pinMode === "unlock" ? "Painel Pai&Mãe — digite o PIN"
    : S.pinMode === "recover" ? "Digite a palavra de recuperação"
    : S.pinMode === "change" ? "Defina um novo PIN" : "Crie um PIN para o Painel Pai&Mãe";
  const recWrap = $("pin-recovery-wrap");
  const recInput = $("pin-recovery") as HTMLInputElement;
  recWrap.hidden = S.pinMode === "unlock";
  recInput.value = "";
  recInput.placeholder = S.pinMode === "recover" ? "Palavra de recuperação" : "Crie uma palavra de recuperação (para quem esquecer o PIN)";
  ($("pin-input") as HTMLInputElement).hidden = S.pinMode === "recover";
  $("pin-msg").textContent = "";
  const pinInput = $("pin-input") as HTMLInputElement;
  const pinConf = $("pin-confirm") as HTMLInputElement;
  pinInput.value = "";
  const conf = $("pin-confirm-wrap");
  conf.hidden = S.pinMode === "unlock" || S.pinMode === "recover";
  if (!conf.hidden) pinConf.value = "";
  $("btn-pin-go").textContent = S.pinMode === "unlock" ? "Entrar" : "Salvar PIN";

  const forgotBtn = $("btn-pin-forgot");
  if (forgotBtn) forgotBtn.hidden = S.pinMode !== "unlock";

  pinInput.onkeydown = (e) => {
    if (e.key === "Enter") {
      if (S.pinMode === "unlock" || conf.hidden) {
        ($("btn-pin-go") as HTMLButtonElement).click();
      } else {
        pinConf.focus();
      }
    }
  };
  pinConf.onkeydown = (e) => {
    if (e.key === "Enter") ($("btn-pin-go") as HTMLButtonElement).click();
  };

  setTimeout(() => pinInput.focus(), 100);
}

$("btn-pin-cancel").onclick = () => {
  S.pinCallback = null;
  fillProfileSelect();
  S.ACTIVE.admin ? (renderParent(), show("screen-parent")) : (renderHome(), show("screen-home"));
};

export const btnForgot = $("btn-pin-forgot");

if (btnForgot) btnForgot.onclick = () => startPinRecovery();


$("btn-pin-go").onclick = async () => {
  const pinInp = $("pin-input") as HTMLInputElement;
  const pinConf = $("pin-confirm") as HTMLInputElement;
  const v = pinInp.value.trim();
  const msg = $("pin-msg");
  msg.textContent = "";
  const recWord = ($("pin-recovery") as HTMLInputElement).value.trim().toLowerCase();

  if (S.pinMode === "recover") {
    if (!S.REG.recoveryHash) {
      msg.textContent = "Este PIN foi criado sem palavra de recuperação. Para redefinir, apague os dados do site no navegador (o progresso local será perdido).";
      return;
    }
    if ((await sha256Hex(`rec:${recWord}`)) !== S.REG.recoveryHash) { msg.textContent = "Palavra de recuperação incorreta."; return; }
    S.pinMode = "change";
    preparePinScreen();
    $("pin-msg").textContent = "Certo! Agora defina o novo PIN e uma nova palavra de recuperação.";
    return;
  }

  if (!/^\d{4,8}$/.test(v)) {
    msg.textContent = "O PIN deve conter apenas números, entre 4 e 8 dígitos (ex: 1234).";
    pinInp.focus();
    return;
  }
  const admin = S.REG.profiles.find(p => p.admin) ?? { id: "admin", name: "Pai&Mãe", admin: true, color: "#1971c2" };
  if (!S.REG.profiles.some(p => p.admin)) S.REG.profiles.push(admin);

  try {
    if (S.pinMode === "unlock") {
      const hash = await sha256Hex(v);
      if (hash !== S.REG.pinHash) {
        msg.textContent = "PIN incorreto. Tente novamente ou clique abaixo para redefinir.";
        pinInp.value = "";
        pinInp.focus();
        return;
      }
      S.pinMode = "unlock";
      const cb = S.pinCallback;
      S.pinCallback = null;
      if (cb) cb();
      else switchProfile(admin.id);
      return;
    }

    const c = pinConf.value.trim();
    if (!c) {
      msg.textContent = "Digite a confirmação do PIN no segundo campo.";
      pinConf.focus();
      return;
    }
    if (v !== c) {
      msg.textContent = "Os dois campos não são iguais. Digite o mesmo PIN nos dois.";
      pinConf.focus();
      return;
    }

    if (recWord.length < 3) {
      msg.textContent = "Crie também uma palavra de recuperação (mínimo 3 letras): ela é o único jeito de redefinir o PIN.";
      return;
    }
    S.REG.pinHash = await sha256Hex(v);
    S.REG.recoveryHash = await sha256Hex(`rec:${recWord}`);
    saveActiveMeta();
    S.pinMode = "unlock";
    msg.textContent = "";
    const cb = S.pinCallback;
    S.pinCallback = null;
    if (cb) cb();
    else switchProfile(admin.id);
  } catch (err) {
    msg.textContent = "Erro ao processar PIN: " + ((err as Error)?.message || "tente novamente");
  }
};


export function ageOf(pr: ProfileMeta): number {
  if (!pr.birth) return pr.age ?? 7;
  const b = new Date(`${pr.birth}T00:00:00`);
  if (isNaN(b.getTime())) return pr.age ?? 7;
  const n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  const m = n.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && n.getDate() < b.getDate())) a--;
  return Math.min(120, Math.max(2, a));
}

/** Sem data de nascimento a idade é um chute: quem chuta não calibra dificuldade. */
export function hasBirth(pr: ProfileMeta): boolean {
  if (!pr.birth) return false;
  return !isNaN(new Date(`${pr.birth}T00:00:00`).getTime());
}

/** Modal que pede a data antes do Professor começar; "pular" usa a idade típica da série. */
export function askBirthDate(grade: number): Promise<{ age: number; presumed: boolean }> {
  const { promise, resolve } = deferred<{ age: number; presumed: boolean }>();
  const modal = $("birth-gate-modal");
  const input = $<HTMLInputElement>("birth-gate-input");
  input.max = new Date().toISOString().slice(0, 10);
  input.value = S.ACTIVE.birth ?? "";
  $("birth-gate-note").textContent =
    `Sem a data, o Professor usa a idade típica do ${grade}º ano (${typicalAgeFor(grade)} anos).`;
  modal.hidden = false;
  $("birth-gate-save").onclick = () => {
    const value = input.value;
    if (!value || isNaN(new Date(`${value}T00:00:00`).getTime())) { input.focus(); return; }
    S.ACTIVE.birth = value;
    saveActiveMeta();
    modal.hidden = true;
    resolve({ age: ageOf(S.ACTIVE), presumed: false });
  };
  $("birth-gate-skip").onclick = () => {
    modal.hidden = true;
    resolve({ age: typicalAgeFor(grade), presumed: true });
  };
  return promise;
}

export function deleteProfile(id: string) {
  const pr = S.REG.profiles.find(p => p.id === id);
  if (!pr || pr.admin) return;
  S.REG.profiles = S.REG.profiles.filter(p => p.id !== id);
  S.REG.deleted = [...new Set([...(S.REG.deleted ?? []), id])]; // a nuvem não traz o perfil de volta
  if (S.REG.goals) delete S.REG.goals[id];
  localStorage.removeItem(progKey(id));
  if (S.ACTIVE.id === id) {
    const next = S.REG.profiles.find(p => !p.admin) ?? S.REG.profiles[0];
    S.ACTIVE = next;
    S.REG.activeId = next.id;
    cleanupAll();
    S.P = loadProgressWithSync(next.id);
  }
  saveActiveMeta();
  fillProfileSelect();
  renderProfiles();
}


export function renderProfiles() {
  hud();
  const list = $("profile-list");
  list.innerHTML = "";
  for (const pr of S.REG.profiles) {
    const card = document.createElement("div");
    card.className = "profile-card" + (pr.id === S.ACTIVE.id ? " active" : "");
    card.style.setProperty("--pc", pr.color);
    const kp = loadProgress(pr.id);
    const birthField = pr.admin ? "" :
      `<label class="age-edit">Nascimento <input type="date" class="age-input" value="${pr.birth ?? ""}" data-birth-for="${pr.id}"> <span class="muted">(${ageOf(pr)} anos)</span></label>
       <button class="danger-btn del-btn" data-del-for="${pr.id}">Excluir perfil</button>`;
    card.innerHTML = `<div class="avatar">${pr.admin ? "P&amp;M" : escapeHtml(pr.name.slice(0, 2).toUpperCase())}</div>
      <b>${escapeHtml(pr.name)}</b><div class="sub">${pr.admin ? "administração" : `${kp.xp} XP • ${Object.values(kp.stars).filter(s => s > 0).length} fases`}</div>${birthField}`;
    if (!pr.admin && session()?.role === "parent") card.appendChild(kidAccessRow(pr, renderProfiles));
    card.onclick = () => { if (pr.admin) gateAdmin(() => switchProfile(pr.id)); else switchProfile(pr.id); };
    list.appendChild(card);
  }
  for (const inp of list.querySelectorAll<HTMLInputElement>("input[data-birth-for]")) {
    inp.onclick = ev => ev.stopPropagation();
    inp.onchange = () => {
      const pr = S.REG.profiles.find(x => x.id === inp.dataset.birthFor);
      if (!pr) return;
      pr.birth = inp.value || undefined;
      saveActiveMeta();
      renderProfiles();
    };
  }
  for (const btn of list.querySelectorAll<HTMLButtonElement>("button[data-del-for]")) {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      if (btn.dataset.arm !== "1") {
        btn.dataset.arm = "1";
        btn.textContent = "Apagar tudo? Confirma!";
        setTimeout(() => { btn.dataset.arm = ""; btn.textContent = "Excluir perfil"; }, 4000);
        return;
      }
      deleteProfile(btn.dataset.delFor!);
    };
  }
}


$("btn-new-profile").onclick = () => {
  const input = $("new-profile-name") as HTMLInputElement;
  const birthInput = $("new-profile-birth") as HTMLInputElement;
  const name = input.value.trim();
  if (!name) { input.focus(); return; }
  const id = `kid${Date.now()}`;
  S.REG.profiles.push({ id, name, color: PROFILE_COLORS[S.REG.profiles.length % PROFILE_COLORS.length], birth: birthInput.value || undefined });
  saveActiveMeta();
  input.value = ""; birthInput.value = "";
  renderProfiles();
};
