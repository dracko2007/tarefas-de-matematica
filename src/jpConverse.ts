// jpConverse.ts — Converse em japonês (Kokugo): a professora conversa por voz e corrige o aluno.
// Usa /api/jp-chat no servidor local (mesma chave da IA do inglês). Sem servidor, o botão nem aparece.
import { speak } from "./gen";
import { apiFetch } from "./backend";
import { SpeechRecognizer } from "./speechModule";
import { $, show } from "./ui";
import { escapeHtml } from "./professor";
import { renderHome } from "./home";

type JpMsg = { role: "bot" | "user"; text: string };

let history: JpMsg[] = [];
let topic: string | null = null;
let recognizer: SpeechRecognizer | null = null;

const hasNativeSTT = () => !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

function bubble(role: "bot" | "user", html: string): HTMLDivElement {
  const log = $("jconvo-log");
  const div = document.createElement("div");
  div.className = "convo-bubble " + (role === "bot" ? "convo-bot" : "convo-user");
  div.innerHTML = html;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
  return div;
}

function botBubble(reply: string, replyPt: string, correction: { errada: string; certa: string; explicacao_pt: string } | null) {
  let html = `<div>${escapeHtml(reply)}</div>`;
  if (replyPt) html += `<div class="convo-hint">${escapeHtml(replyPt)}</div>`;
  if (correction) {
    html += `<div class="convo-hint" style="margin-top:8px;color:#b5470f"><b>Quase! ✏️</b> Você disse: ${escapeHtml(correction.errada)}<br>`
      + `Diga assim: <b>${escapeHtml(correction.certa)}</b><br>${escapeHtml(correction.explicacao_pt)}</div>`;
  }
  bubble("bot", html);
}

function setBusy(busy: boolean) {
  ($("btn-jconvo-send") as HTMLButtonElement).disabled = busy;
  ($("btn-jconvo-mic") as HTMLButtonElement).disabled = busy;
}

export function startJpConverse() {
  history = [];
  topic = null;
  $("jconvo-log").innerHTML = "";
  ($("jconvo-input") as HTMLInputElement).placeholder = "Sobre o que vamos conversar hoje?";
  const mic = $("btn-jconvo-mic") as HTMLButtonElement;
  mic.hidden = !hasNativeSTT(); // Firefox não tem o reconhecimento de voz nativo: fica só o teclado
  show("screen-jconverse");
  const greeting = "こんにちは！今日は何について話しましょうか？";
  bubble("bot", `<div>${escapeHtml(greeting)}</div><div class="convo-hint">Olá! Sobre o que você quer conversar hoje? Pode falar ou escrever, em japonês ou em português.</div>`);
  speak(greeting, "ja-JP");
}

export async function sendJpMessage(text: string) {
  const clean = text.trim();
  if (!clean) return;
  const input = $("jconvo-input") as HTMLInputElement;
  input.value = "";
  bubble("user", `<div>${escapeHtml(clean)}</div>`);
  if (!topic) topic = clean;
  const before = [...history];
  history.push({ role: "user", text: clean });
  const loading = bubble("bot", `<div>…</div>`);
  setBusy(true);
  try {
    const grade = Number(($("jconvo-grade") as HTMLSelectElement).value) || 1;
    const res = await apiFetch(`/api/jp-chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, grade, history: before, message: clean }),
      signal: AbortSignal.timeout(60_000),
    });
    const data = await res.json();
    loading.remove();
    if (!res.ok || data.error) {
      history.pop();
      bubble("bot", `<div>Desculpe, a professora está ocupada agora. Tente de novo daqui a pouco.</div><div class="convo-hint">${escapeHtml(data.error ?? "servidor indisponível")}</div>`);
      return;
    }
    botBubble(data.reply_ja, data.reply_pt, data.correction);
    history.push({ role: "bot", text: data.reply_ja });
    speak(data.reply_ja, "ja-JP");
  } catch {
    loading.remove();
    history.pop();
    bubble("bot", `<div>Não consegui falar com o servidor.</div><div class="convo-hint">Rode o servidor local (npm run server) e recarregue a página.</div>`);
  } finally {
    setBusy(false);
  }
}

function listen() {
  const mic = $("btn-jconvo-mic") as HTMLButtonElement;
  if (recognizer) { recognizer.stop(); return; }
  try {
    const r = new SpeechRecognizer({ language: "ja-JP", interimResults: false, maxAlternatives: 1 });
    recognizer = r;
    mic.classList.add("mic-listening");
    const done = () => { mic.classList.remove("mic-listening"); recognizer = null; };
    r.setResultCallback((result) => { done(); void sendJpMessage(result.transcript); });
    r.setErrorCallback((err) => { done(); bubble("bot", `<div class="convo-hint">${escapeHtml(err)}</div>`); });
    r.setEndCallback(done);
    r.start();
  } catch (e) {
    recognizer = null;
    mic.classList.remove("mic-listening");
    bubble("bot", `<div class="convo-hint">${escapeHtml(String((e as Error).message ?? e))}</div>`);
  }
}

$("btn-jconvo-send").onclick = () => sendJpMessage(($("jconvo-input") as HTMLInputElement).value);
$("jconvo-input").addEventListener("keydown", (ev) => { if (ev.key === "Enter") sendJpMessage(($("jconvo-input") as HTMLInputElement).value); });
$("btn-jconvo-mic").onclick = () => listen();
$("btn-jconvo-next").onclick = () => startJpConverse();
$("btn-jconvo-close").onclick = () => { recognizer?.stop(); window.speechSynthesis?.cancel(); renderHome(); show("screen-home"); };
