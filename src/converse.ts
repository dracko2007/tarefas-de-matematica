// converse.ts — gerado a partir de app.ts (divisão por área); veja README.
import { speak } from "./gen";
import { apiFetch } from "./backend";
import { S } from "./state";
import { $, hud, show } from "./ui";
import { escapeHtml } from "./professor";
import { addXp } from "./rules";
import { save } from "./sync";
import { renderHome } from "./home";

export function convoBubble(role: "bot" | "user", text: string, hint?: string): HTMLDivElement {
  const log = $("convo-log");
  const div = document.createElement("div");
  div.className = "convo-bubble " + (role === "bot" ? "convo-bot" : "convo-user");
  div.innerHTML = `<div>${escapeHtml(text)}</div>` + (hint ? `<div class="convo-hint">${escapeHtml(hint)}</div>` : "");
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
  return div;
}

export function startConverse() {
  S.CHAT = { topic: null, history: [] };
  $("convo-log").innerHTML = "";
  (($("convo-input") as HTMLInputElement)).placeholder = "Sobre o que vamos conversar hoje?";
  show("screen-converse");
  const greeting = "Hi! What do you want to talk about today?";
  convoBubble("bot", greeting, "Oi! Sobre o que você quer conversar hoje? Pode ser futebol, um filme, um jogo... qualquer coisa!");
  speak(greeting, "en-US");
}

export async function sendChatMessage() {
  const input = $("convo-input") as HTMLInputElement;
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  convoBubble("user", text);
  const isFirst = !S.CHAT.topic;
  if (isFirst) {
    S.CHAT.topic = text;
    input.placeholder = "Continue a conversa (pode ser em português)...";
  }
  const historyBeforeThis = [...S.CHAT.history];
  S.CHAT.history.push({ role: "user", text });
  const loading = convoBubble("bot", "…");
  try {
    const res = await apiFetch(`/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: S.CHAT.topic, history: historyBeforeThis, message: text }),
    });
    const data = await res.json();
    loading.remove();
    if (!res.ok || data.error) {
      convoBubble("bot", "Oops! I could not reach the AI.", `Erro: ${data.error ?? "servidor indisponível"}. Verifique se o backend está rodando (npm run server).`);
      return;
    }
    convoBubble("bot", data.en, data.pt);
    S.CHAT.history.push({ role: "bot", text: data.en });
    speak(data.en, "en-US");
    addXp(5, "treino"); save(); hud();
  } catch {
    loading.remove();
    convoBubble("bot", "Oops! I could not reach the AI.", "Não consegui falar com o servidor de IA. Rode 'npm run server' no terminal e recarregue a página.");
  }
}

$("btn-convo-send").onclick = () => sendChatMessage();

$("convo-input").addEventListener("keydown", (ev) => { if (ev.key === "Enter") sendChatMessage(); });

$("btn-convo-next").onclick = () => startConverse();

$("btn-convo-close").onclick = () => { window.speechSynthesis?.cancel(); renderHome(); show("screen-home"); };
