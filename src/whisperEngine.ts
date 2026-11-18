// whisperEngine.ts — Whisper rodando no próprio navegador (WebAssembly), para quem não tem
// reconhecimento de voz nativo (Firefox). Vai num bundle separado (whisper.js), carregado só
// quando a criança toca no 🎤, porque pesa ~1 MB + o modelo (baixado uma vez e guardado em cache).
import { pipeline, env } from "@huggingface/transformers";

env.allowLocalModels = false;
const ort = env.backends.onnx.wasm!;
ort.numThreads = 1; // sem SharedArrayBuffer/COOP+COEP no site
ort.wasmPaths = {
  mjs: new URL("ort/ort-wasm-simd-threaded.mjs", document.baseURI).href,
  wasm: new URL("ort/ort-wasm-simd-threaded.wasm", document.baseURI).href,
};

const MODEL = "Xenova/whisper-small";
const LANG_NAME = { "pt-BR": "portuguese", "en-US": "english", "ja-JP": "japanese" } as const;

let asr: any = null;
let loading: Promise<void> | null = null;

/** Baixa e prepara o modelo (só na primeira vez; depois vem do cache do navegador). */
export function load(onProgress: (percent: number) => void): Promise<void> {
  if (asr) return Promise.resolve();
  loading ??= (async () => {
    const files = new Map<string, { loaded: number; total: number }>();
    asr = await pipeline("automatic-speech-recognition", MODEL, {
      device: "wasm",
      dtype: "q8",
      progress_callback: (p: any) => {
        if (p.status !== "progress" || !p.total) return;
        files.set(p.file, { loaded: p.loaded, total: p.total });
        let loaded = 0, total = 0;
        for (const f of files.values()) { loaded += f.loaded; total += f.total; }
        onProgress(Math.min(99, Math.round((loaded / total) * 100)));
      },
    });
  })().catch((e) => { loading = null; throw e; });
  return loading;
}

export async function transcribe(audio: Float32Array, language: keyof typeof LANG_NAME): Promise<string> {
  const out = await asr(audio, { language: LANG_NAME[language], task: "transcribe", max_new_tokens: 40 }); // respostas são curtas: não deixa divagar
  return String(Array.isArray(out) ? out[0]?.text : out?.text ?? "").trim();
}
