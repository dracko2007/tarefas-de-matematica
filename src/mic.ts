// mic.ts — gerado a partir de app.ts (divisão por área); veja README.
import { Problem } from "./core";
import { SpeechRecognizer } from "./speechModule";
import { WhisperRecognizer, hasWhisperSupport } from "./whisperRecognizer";
import { PronunciationDetector } from "./pronunciationDetector";
import { S } from "./state";
import { $ } from "./ui";
import { getSubjectLang } from "./lesson";
import { speak } from "./gen";
import { matchSpoken, promptNamesAnswer } from "./voiceAnswer";
import { kanaHeard } from "./kanaHomophones";

/** Reconhecedor nativo (Chrome/Edge) ou, no Firefox, o Whisper que roda no aparelho. */
type Recognizer = SpeechRecognizer | WhisperRecognizer;
const hasNativeSTT = () => !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
function newRecognizer(config: ConstructorParameters<typeof SpeechRecognizer>[0], onStatus: (s: string) => void): Recognizer {
  if (hasNativeSTT()) return new SpeechRecognizer(config);
  const r = new WhisperRecognizer(config);
  r.setStatusCallback(onStatus);
  return r;
}

/** Matemática: a criança diz a resposta (ex.: "vinte") e o app toca na alternativa correspondente. */
function setupMicAnswer(q: Problem, micBtn: HTMLButtonElement, feedbackEl: HTMLDivElement) {
  micBtn.hidden = false;
  micBtn.textContent = "🎤 Responder falando";
  const showMsg = (msg: string, cls: string) => {
    feedbackEl.hidden = false;
    feedbackEl.className = "mic-feedback " + cls;
    feedbackEl.textContent = msg;
  };
  const done = () => { micBtn.classList.remove("mic-listening"); S.micRecognizer = null; };
  micBtn.onclick = () => {
    if (S.micRecognizer) { S.micRecognizer.stop(); return; }
    const buttons = Array.from(document.querySelectorAll("#q-choices .choice")) as HTMLButtonElement[];
    if (!buttons.length || buttons[0].disabled) return;
    void speak(""); // cala a leitura do enunciado para o microfone não ouvi-la
    feedbackEl.hidden = true;
    micBtn.classList.add("mic-listening");
    let heardAny = false; // resultado ou erro já avisou o usuário; se não, o fim da gravação avisa
    try {
      S.micRecognizer = newRecognizer({ language: "pt-BR", interimResults: false, maxAlternatives: 5 }, (m) => showMsg(m, "mic-warn"));
      S.micRecognizer.setResultCallback((result) => {
        heardAny = true;
        done();
        const heard = result.alternatives?.length ? result.alternatives : [result.transcript];
        const i = matchSpoken(heard, buttons.map((b) => b.textContent ?? ""));
        if (i < 0) return showMsg(`Ouvi "${result.transcript}". Não achei essa resposta, tente de novo.`, "mic-warn");
        buttons[i].click();
      });
      S.micRecognizer.setErrorCallback((err) => { heardAny = true; done(); showMsg(err, "mic-bad"); });
      S.micRecognizer.setEndCallback(() => {
        done();
        if (!heardAny) showMsg("Não ouvi nada. Confira se o microfone está ligado e tente de novo.", "mic-warn");
      });
      S.micRecognizer.start();
    } catch (e) {
      done();
      showMsg(String((e as Error).message ?? e), "mic-bad");
    }
  };
}

export function setupMicPractice(q: Problem) {
  const micBtn = $("btn-mic") as HTMLButtonElement;
  const feedbackEl = $("mic-feedback") as HTMLDivElement;
  feedbackEl.hidden = true;
  feedbackEl.className = "mic-feedback";
  micBtn.classList.remove("mic-listening");
  S.micRecognizer?.abort();
  S.micRecognizer = null;

  // Kokugo: algumas respostas são o significado em português ("peixe"), então o reconhecedor tem de ouvir pt-BR.
  const micLang = (S.CURRENT_SUBJ === "koku" && q.speakAnswerLang === "pt-BR" ? "pt-BR" : getSubjectLang(S.CURRENT_SUBJ)) as "en-US" | "pt-BR" | "ja-JP";
  const hasSTT = hasNativeSTT() || hasWhisperSupport();
  if (S.CURRENT_SUBJ === "math" && hasSTT) {
    // Se a pergunta já diz o número ("Qual é o número noventa e oito?"), falar a resposta dispensaria ler os algarismos.
    if (promptNamesAnswer(q.speakPrompt ?? q.prompt, q.answerText ?? String(q.answer))) { micBtn.hidden = true; return; }
    micBtn.hidden = false; setupMicAnswer(q, micBtn, feedbackEl); return;
  }
  micBtn.textContent = "🎤 Falar";
  const supportsMic = S.CURRENT_SUBJ === "math" || S.CURRENT_SUBJ === "engl" || S.CURRENT_SUBJ === "koku";
  if (!supportsMic) { micBtn.hidden = true; return; }
  // Kokugo em japonês: sem o texto japonês a falar (só um kanji como alternativa), não há o que comparar.
  if (S.CURRENT_SUBJ === "koku" && micLang === "ja-JP" && !q.speakAnswer) { micBtn.hidden = true; return; }
  if (!hasSTT) {
    // Em vez de sumir em silêncio (Firefox, Chromium sem chaves do Google), explica o motivo.
    micBtn.hidden = false;
    micBtn.textContent = S.CURRENT_SUBJ === "math" ? "🎤 Responder falando" : "🎤 Falar";
    micBtn.onclick = () => {
      feedbackEl.hidden = false;
      feedbackEl.className = "mic-feedback mic-warn";
      feedbackEl.textContent = "Este navegador não consegue gravar a voz. Atualize o navegador ou abra o app no Google Chrome ou no Microsoft Edge.";
    };
    return;
  }

  const expected = q.speakAnswer ?? q.answerText ?? String(q.answer);
  micBtn.hidden = false;
  micBtn.onclick = () => {
    if (S.micRecognizer) { S.micRecognizer.stop(); return; }
    feedbackEl.hidden = true;
    micBtn.classList.add("mic-listening");
    let heardAny = false;
    try {
      S.micRecognizer = newRecognizer({ language: micLang, interimResults: false, maxAlternatives: 5 }, (m) => { feedbackEl.hidden = false; feedbackEl.className = "mic-feedback mic-warn"; feedbackEl.textContent = m; });
      S.micRecognizer.setResultCallback((result) => {
        heardAny = true;
        micBtn.classList.remove("mic-listening");
        S.micRecognizer = null;
        const detector = new PronunciationDetector(micLang);
        // O reconhecedor dá várias hipóteses: vale a que mais se aproxima da frase esperada.
        // Dizendo "shi" o reconhecedor pode escrever 死: vale a sílaba pedida (し).
        const heardList = (result.alternatives?.length ? result.alternatives : [result.transcript]).map((h) => kanaHeard(h, expected));
        let analysis = detector.analyze(expected, heardList[0]);
        let heardText = heardList[0];
        for (const alt of heardList.slice(1)) {
          const a = detector.analyze(expected, alt);
          if (a.accuracyPercent > analysis.accuracyPercent) { analysis = a; heardText = alt; }
        }
        feedbackEl.hidden = false;
        feedbackEl.className = "mic-feedback " + (analysis.accuracyPercent >= 85 ? "mic-ok" : analysis.accuracyPercent >= 60 ? "mic-warn" : "mic-bad");
        const heard = heardText ? `Você disse: "${heardText}"` : "Não entendi o que você disse.";
        feedbackEl.innerHTML = `<span class="mic-accuracy">${analysis.accuracyPercent}%</span> · ${heard}${analysis.suggestions[0] ? ` — ${analysis.suggestions[0]}` : ""}`;
        // Inglês e Kokugo: pronunciou a resposta certa → conta como acerto e segue para a próxima pergunta.
        if ((S.CURRENT_SUBJ === "engl" || S.CURRENT_SUBJ === "koku") && analysis.accuracyPercent >= 85) {
          const correct = q.answerText ?? String(q.answer);
          const btn = Array.from(document.querySelectorAll("#q-choices .choice") as NodeListOf<HTMLButtonElement>).find((b) => b.textContent === correct);
          if (btn && !btn.disabled) setTimeout(() => { if (!btn.disabled && btn.isConnected) btn.click(); }, 900); // deixa ver o % antes de avançar
        }
      });
      S.micRecognizer.setErrorCallback((err) => {
        heardAny = true;
        micBtn.classList.remove("mic-listening");
        S.micRecognizer = null;
        feedbackEl.hidden = false;
        feedbackEl.className = "mic-feedback mic-bad";
        feedbackEl.textContent = err;
      });
      S.micRecognizer.setEndCallback(() => {
        micBtn.classList.remove("mic-listening");
        S.micRecognizer = null;
        if (!heardAny) {
          feedbackEl.hidden = false;
          feedbackEl.className = "mic-feedback mic-warn";
          feedbackEl.textContent = "Não ouvi nada. Confira se o microfone está ligado e tente de novo.";
        }
      });
      S.micRecognizer.start();
    } catch (e) {
      micBtn.classList.remove("mic-listening");
      S.micRecognizer = null;
      feedbackEl.hidden = false;
      feedbackEl.className = "mic-feedback mic-bad";
      feedbackEl.textContent = String((e as Error).message ?? e);
    }
  };
}
