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

  const micLang = getSubjectLang(S.CURRENT_SUBJ) as "en-US" | "pt-BR" | "ja-JP";
  const hasSTT = hasNativeSTT() || hasWhisperSupport();
  if (S.CURRENT_SUBJ === "math" && hasSTT) {
    // Se a pergunta já diz o número ("Qual é o número noventa e oito?"), falar a resposta dispensaria ler os algarismos.
    if (promptNamesAnswer(q.speakPrompt ?? q.prompt, q.answerText ?? String(q.answer))) { micBtn.hidden = true; return; }
    micBtn.hidden = false; setupMicAnswer(q, micBtn, feedbackEl); return;
  }
  micBtn.textContent = "🎤 Falar";
  const supportsMic = S.CURRENT_SUBJ === "math" || S.CURRENT_SUBJ === "engl" || S.CURRENT_SUBJ === "koku";
  if (!supportsMic) { micBtn.hidden = true; return; }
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
      S.micRecognizer = newRecognizer({ language: micLang, interimResults: false }, (m) => { feedbackEl.hidden = false; feedbackEl.className = "mic-feedback mic-warn"; feedbackEl.textContent = m; });
      S.micRecognizer.setResultCallback((result) => {
        heardAny = true;
        micBtn.classList.remove("mic-listening");
        S.micRecognizer = null;
        const detector = new PronunciationDetector(micLang);
        const analysis = detector.analyze(expected, result.transcript);
        feedbackEl.hidden = false;
        feedbackEl.className = "mic-feedback " + (analysis.accuracyPercent >= 85 ? "mic-ok" : analysis.accuracyPercent >= 60 ? "mic-warn" : "mic-bad");
        const heard = result.transcript ? `Você disse: "${result.transcript}"` : "Não entendi o que você disse.";
        feedbackEl.innerHTML = `<span class="mic-accuracy">${analysis.accuracyPercent}%</span> · ${heard}${analysis.suggestions[0] ? ` — ${analysis.suggestions[0]}` : ""}`;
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
