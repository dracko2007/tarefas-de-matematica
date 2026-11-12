// mic.ts — gerado a partir de app.ts (divisão por área); veja README.
import { Problem } from "./core";
import { SpeechRecognizer } from "./speechModule";
import { PronunciationDetector } from "./pronunciationDetector";
import { S } from "./state";
import { $ } from "./ui";
import { getSubjectLang } from "./lesson";

export function setupMicPractice(q: Problem) {
  const micBtn = $("btn-mic") as HTMLButtonElement;
  const feedbackEl = $("mic-feedback") as HTMLDivElement;
  feedbackEl.hidden = true;
  feedbackEl.className = "mic-feedback";
  micBtn.classList.remove("mic-listening");
  S.micRecognizer?.abort();
  S.micRecognizer = null;

  const micLang = getSubjectLang(S.CURRENT_SUBJ) as "en-US" | "pt-BR" | "ja-JP";
  const supportsMic = (S.CURRENT_SUBJ === "engl" || S.CURRENT_SUBJ === "koku")
    && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  if (!supportsMic) { micBtn.hidden = true; return; }

  const expected = q.speakAnswer ?? q.answerText ?? String(q.answer);
  micBtn.hidden = false;
  micBtn.onclick = () => {
    if (S.micRecognizer) { S.micRecognizer.stop(); return; }
    feedbackEl.hidden = true;
    micBtn.classList.add("mic-listening");
    try {
      S.micRecognizer = new SpeechRecognizer({ language: micLang, interimResults: false });
      S.micRecognizer.setResultCallback((result) => {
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
        micBtn.classList.remove("mic-listening");
        S.micRecognizer = null;
        feedbackEl.hidden = false;
        feedbackEl.className = "mic-feedback mic-bad";
        feedbackEl.textContent = err;
      });
      S.micRecognizer.setEndCallback(() => {
        micBtn.classList.remove("mic-listening");
        S.micRecognizer = null;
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
