// whisperRecognizer.ts — mesma interface do SpeechRecognizer, mas grava o áudio com o microfone
// e transcreve no aparelho (whisperEngine). Usado quando o navegador não tem SpeechRecognition.
import type { SpeechRecognitionConfig, SpeechRecognitionResult } from "./speechModule";

const MAX_MS = 6000;      // corta a gravação
const SILENCE_MS = 1200;  // para sozinho depois da fala
const VOICE_LEVEL = 0.02;

export function hasWhisperSupport(): boolean {
  return !!(typeof navigator.mediaDevices?.getUserMedia === "function" && (window as any).MediaRecorder && (window as any).WebAssembly);
}

export class WhisperRecognizer {
  private onResult?: (r: SpeechRecognitionResult) => void;
  private onError?: (e: string) => void;
  private onEnd?: () => void;
  private onStatus?: (s: string) => void;
  private recorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private aborted = false;
  private cleanup: (() => void) | null = null;

  constructor(private config: SpeechRecognitionConfig) {}

  setResultCallback(cb: (r: SpeechRecognitionResult) => void) { this.onResult = cb; }
  setErrorCallback(cb: (e: string) => void) { this.onError = cb; }
  setEndCallback(cb: () => void) { this.onEnd = cb; }
  setStatusCallback(cb: (s: string) => void) { this.onStatus = cb; }

  start() {
    void this.run();
  }

  /** Termina a gravação e transcreve o que foi dito. */
  stop() {
    if (this.recorder?.state === "recording") this.recorder.stop();
  }

  abort() {
    this.aborted = true;
    this.cleanup?.();
    if (this.recorder?.state === "recording") this.recorder.stop();
    this.stream?.getTracks().forEach((t) => t.stop());
  }

  private async run() {
    try {
      // O modelo carrega enquanto a criança fala; a gravação não espera o download.
      const engine = import(/* @vite-ignore */ new URL("whisper.js", document.baseURI).href) as Promise<typeof import("./whisperEngine")>;
      const ready = engine.then((m) => m.load((p) => this.onStatus?.(`Baixando o modelo de voz… ${p}% (cerca de 250 MB, só na primeira vez)`)));
      ready.catch(() => {});

      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (this.aborted) return this.release();
      const chunks: Blob[] = [];
      const rec = (this.recorder = new MediaRecorder(this.stream));
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const stopped = new Promise<void>((res) => (rec.onstop = () => res()));
      this.watchSilence(this.stream);
      rec.start();
      this.onStatus?.("🎤 Estou ouvindo…");
      const timer = setTimeout(() => this.stop(), MAX_MS);
      await stopped;
      clearTimeout(timer);
      this.release();
      if (this.aborted) return;

      this.onStatus?.("Entendendo o que você disse…");
      const [m, audio] = await Promise.all([engine, this.decode(new Blob(chunks)), ready]);
      if (this.aborted) return;
      const text = await m.transcribe(audio, this.config.language);
      this.onResult?.({ transcript: text, confidence: 1, isFinal: true, alternatives: [text] });
    } catch (e) {
      this.release();
      const err = e as Error;
      this.onError?.(
        err.name === "NotAllowedError" ? "Permissão de microfone negada. Autorize o microfone nas configurações do navegador."
        : err.name === "NotFoundError" ? "Nenhum microfone disponível."
        : /NetworkError|Failed to fetch|Load failed/i.test(err.message ?? "")
          ? "Não consegui baixar o modelo de voz. Confira a internet (e se algum bloqueador impede huggingface.co) e tente de novo."
        : `Não consegui reconhecer a voz neste navegador (${err.message ?? err}).`);
    } finally {
      this.onEnd?.();
    }
  }

  private release() {
    this.cleanup?.();
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
  }

  /** Para a gravação quando a fala termina (silêncio depois de ter falado). */
  private watchSilence(stream: MediaStream) {
    const ctx = new AudioContext();
    const an = ctx.createAnalyser();
    an.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(an);
    const buf = new Float32Array(an.fftSize);
    let spoke = false, quietSince = performance.now();
    const iv = setInterval(() => {
      an.getFloatTimeDomainData(buf);
      const rms = Math.sqrt(buf.reduce((s, v) => s + v * v, 0) / buf.length);
      const now = performance.now();
      if (rms > VOICE_LEVEL) { spoke = true; quietSince = now; }
      else if (spoke && now - quietSince > SILENCE_MS) this.stop();
    }, 100);
    this.cleanup = () => { clearInterval(iv); void ctx.close().catch(() => {}); this.cleanup = null; };
  }

  private async decode(blob: Blob): Promise<Float32Array> {
    const ctx = new AudioContext({ sampleRate: 16000 });
    try {
      const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
      return buf.getChannelData(0);
    } finally {
      void ctx.close().catch(() => {});
    }
  }
}
