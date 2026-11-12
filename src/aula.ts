// aula.ts — gerado a partir de app.ts (divisão por área); veja README.
import { SUBJECTS, speak, topicLesson, topicName } from "./gen";
import { stripTags } from "./core";
import { TABUADA_DO } from "./subjects/tabuada";
import { S } from "./state";
import { $, show } from "./ui";
import { save } from "./sync";
import { renderHome } from "./home";
import { startPractice } from "./lesson";


export function aulaKicker(grade: number): string {
  const subj = SUBJECTS.find(s => s.id === S.CURRENT_SUBJ);
  return `📖 Aula • ${subj ? `${subj.icon} ${subj.label}` : "Estudos"} • ${grade}º ano`;
}


/** Abre a aula do tópico; `onStart` vira o botão "Começar exercícios" do último cartão. */
export function openAula(topicId: string, kicker: string, opts: { onStart?: () => void; onExit: () => void }) {
  const lesson = topicLesson(topicId);
  if (!lesson) { (opts.onStart ?? opts.onExit)(); return; }
  S.AULA = { topicId, lesson, idx: 0, onStart: opts.onStart ?? null, onExit: opts.onExit };
  $("aula-kicker").textContent = kicker;
  $("aula-title").textContent = topicName(topicId);
  $("aula-goal").textContent = `🎯 ${lesson.goal}`;
  show("screen-aula");
  renderAulaCard();
}


export function speakAulaCard() {
  if (!S.AULA) return;
  const card = S.AULA.lesson.cards[S.AULA.idx];
  speak(stripTags(`${card.title}. ${card.text}`), "pt-BR");
}


export function renderAulaCard() {
  if (!S.AULA) return;
  const { lesson, idx } = S.AULA;
  const card = lesson.cards[idx];
  const last = idx === lesson.cards.length - 1;
  $("aula-card-title").textContent = card.title;
  $("aula-card-text").innerHTML = card.text;
  const visual = $("aula-card-html");
  visual.innerHTML = card.html ?? "";
  visual.hidden = !card.html;
  const examples = $("aula-card-examples");
  examples.innerHTML = "";
  examples.hidden = !card.examples?.length;
  for (const ex of card.examples ?? []) {
    const b = document.createElement("button");
    b.className = "aula-example";
    b.innerHTML = `<span class="aula-ex-show">${ex.show}</span>${ex.note ? `<span class="aula-ex-note">${ex.note}</span>` : ""}<span class="aula-ex-audio">🔊 ouvir</span>`;
    b.onclick = () => speak(ex.say ?? stripTags(ex.show), ex.lang ?? "pt-BR");
    examples.appendChild(b);
  }
  const tip = $("aula-tip");
  tip.hidden = !(last && lesson.tip);
  tip.innerHTML = last && lesson.tip ? `💡 <b>Dica do professor:</b> ${lesson.tip}` : "";
  $("aula-dots").innerHTML = lesson.cards.map((_, i) => `<span class="aula-dot${i === idx ? " on" : i < idx ? " done" : ""}"></span>`).join("");
  $("aula-pos").textContent = `${idx + 1}/${lesson.cards.length}`;
  ($("aula-prev") as HTMLButtonElement).disabled = idx === 0;
  $("aula-next").textContent = !last ? "Próximo ▶" : S.AULA.onStart ? "✏️ Começar exercícios" : "✔ Terminei a aula";
  speakAulaCard();
}


$("aula-prev").onclick = () => { if (S.AULA && S.AULA.idx > 0) { S.AULA.idx--; renderAulaCard(); } };

$("aula-listen").onclick = () => speakAulaCard();

$("aula-next").onclick = () => {
  if (!S.AULA) return;
  if (S.AULA.idx < S.AULA.lesson.cards.length - 1) { S.AULA.idx++; renderAulaCard(); return; }
  S.P.aulas ??= {};
  S.P.aulas[S.AULA.topicId] ??= Date.now();
  save();
  const next = S.AULA.onStart ?? S.AULA.onExit;
  S.AULA = null;
  next();
};

$("aula-exit").onclick = () => {
  const exit = S.AULA?.onExit;
  S.AULA = null;
  exit?.();
};

export const TAB_FACTORS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];


export function renderTabuada() {
  const picker = $("tab-picker");
  picker.innerHTML = "";
  for (const n of TAB_FACTORS) {
    const b = document.createElement("button");
    b.className = "tab-pick" + (n === S.TAB_N ? " on" : "");
    b.textContent = `do ${n}`;
    b.onclick = () => { S.TAB_N = n; renderTabuada(); };
    picker.appendChild(b);
  }
  const panel = $("tab-panel");
  panel.innerHTML = `<h3 style="margin:0 0 10px">Tabuada do ${S.TAB_N}</h3><div class="tab-facts">${TAB_FACTORS.map(k => `<button class="tab-fact" data-k="${k}">${S.TAB_N} × ${k} = <b>${S.TAB_N * k}</b></button>`).join("")}</div>`;
  for (const b of panel.querySelectorAll<HTMLButtonElement>(".tab-fact")) {
    const k = Number(b.dataset.k);
    b.onclick = () => speak(`${S.TAB_N} vezes ${k} é igual a ${S.TAB_N * k}`, "pt-BR");
  }
  // tabela pitagórica: a linha da tabuada escolhida e os quadrados destacados
  const head = `<tr><th>×</th>${TAB_FACTORS.map(c => `<th>${c}</th>`).join("")}</tr>`;
  const rows = TAB_FACTORS.map(r => `<tr><th>${r}</th>${TAB_FACTORS.map(c =>
    `<td class="${r === S.TAB_N ? "row-on" : ""}${r === c ? " sq" : ""}" data-r="${r}" data-c="${c}">${r * c}</td>`).join("")}</tr>`).join("");
  const grid = $("tab-grid");
  grid.innerHTML = `<table>${head}${rows}</table>`;
  for (const td of grid.querySelectorAll<HTMLElement>("td")) {
    const r = Number(td.dataset.r), c = Number(td.dataset.c);
    td.onclick = () => speak(`${r} vezes ${c} é igual a ${r * c}`, "pt-BR");
  }
}

$("btn-tabuada").onclick = () => { renderTabuada(); show("screen-tabuada"); };

$("tab-back").onclick = () => { renderHome(); show("screen-home"); };

$("tab-listen").onclick = () => speak(`Tabuada do ${S.TAB_N}. ${TAB_FACTORS.map(k => `${S.TAB_N} vezes ${k}, ${S.TAB_N * k}.`).join(" ")}`, "pt-BR");

$("tab-aula").onclick = () => openAula(TABUADA_DO[S.TAB_N].id, "📖 Aula • ✖️ Tabuada", {
  onStart: () => startPractice(TABUADA_DO[S.TAB_N].id),
  onExit: () => { renderTabuada(); show("screen-tabuada"); },
});

$("tab-practice").onclick = () => startPractice(TABUADA_DO[S.TAB_N].id);
