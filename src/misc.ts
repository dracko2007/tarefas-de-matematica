// misc.ts — gerado a partir de app.ts (divisão por área); veja README.
import { S } from "./state";
import { $ } from "./ui";
import { todayKey } from "./storage";

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  S.deferredPrompt = e;
  const installBtn = $("btn-pwa-install");
  if (installBtn) {
    installBtn.hidden = false;
    installBtn.onclick = async () => {
      if (!S.deferredPrompt) return;
      S.deferredPrompt.prompt();
      const choice = await S.deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        installBtn.hidden = true;
      }
      S.deferredPrompt = null;
    };
  }
});


if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}


/* Kanji/kana recebem lang="ja" (forma japonesa dos caracteres e fonte correta), onde quer que a tela os escreva. */
export const JA_CLASS = "[\\u3000-\\u303f\\u3040-\\u30ff\\u31f0-\\u31ff\\u4e00-\\u9fff\\uff00-\\uffef]+";

export const JA_TEST = new RegExp(JA_CLASS);
 // sem flag g: .test não guarda estado
export function markJapanese(root: Node) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const todo: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n as Text;
    const parent = t.parentElement;
    if (!parent || parent.closest("[lang=ja],script,style,textarea,input")) continue;
    if (JA_TEST.test(t.data)) todo.push(t);
  }
  for (const t of todo) {
    const frag = document.createDocumentFragment();
    let last = 0;
    for (const m of t.data.matchAll(new RegExp(JA_CLASS, "g"))) {
      if (m.index! > last) frag.append(t.data.slice(last, m.index));
      const span = document.createElement("span");
      span.lang = "ja"; span.textContent = m[0];
      frag.append(span);
      last = m.index! + m[0].length;
    }
    if (last < t.data.length) frag.append(t.data.slice(last));
    t.replaceWith(frag);
  }
}

new MutationObserver((muts) => {
  for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) markJapanese(n.nodeType === 3 ? n.parentNode! : n);
}).observe(document.body, { childList: true, subtree: true });


/* ---------------- backup do aparelho ---------------- */
export function backupMsg(text: string) { const el = document.getElementById("backup-msg"); if (el) el.textContent = text; }

$("btn-backup-export").onclick = () => {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith("shougaku_")) data[k] = localStorage.getItem(k) ?? "";
  }
  const blob = new Blob([JSON.stringify({ app: "estudos-shougakkou", version: 1, exportedAt: new Date().toISOString(), data })], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `estudos-backup-${todayKey()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  backupMsg(`Backup salvo (${Object.keys(data).length} itens). Guarde o arquivo: ele contém os perfis e o progresso.`);
};

$("btn-backup-import").onclick = () => ($("backup-file") as HTMLInputElement).click();

($("backup-file") as HTMLInputElement).onchange = async (ev) => {
  const input = ev.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (parsed?.app !== "estudos-shougakkou" || typeof parsed.data !== "object" || parsed.data === null) throw new Error("formato");
    const entries = Object.entries(parsed.data as Record<string, unknown>).filter(([k, v]) => k.startsWith("shougaku_") && typeof v === "string");
    if (!entries.length) throw new Error("vazio");
    if (!window.confirm(`Restaurar ${entries.length} itens deste backup? Isso substitui o progresso e os perfis deste aparelho.`)) return;
    for (const [k, v] of entries) localStorage.setItem(k, v as string);
    backupMsg("Backup restaurado. Recarregando…");
    window.setTimeout(() => location.reload(), 600);
  } catch {
    backupMsg("Esse arquivo não parece um backup do Estudos Shougakkou.");
  }
};

// pede armazenamento "persistente": o navegador não apaga o progresso para liberar espaço
void navigator.storage?.persist?.().catch(() => false);
