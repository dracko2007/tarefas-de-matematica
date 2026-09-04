// browserCompat.ts — Compatibilidade Cross-browser para Speech Recognition
// Detecta navegador e oferece fallback para Firefox

interface BrowserCapabilities {
  supportsSpeechRecognition: boolean;
  supportsSpeechSynthesis: boolean;
  supportsMediaRecorder: boolean;
  browserName: string;
  isFirefox: boolean;
  isChrome: boolean;
  isSafari: boolean;
}

/**
 * Detectar capacidades do navegador
 */
export const detectBrowserCapabilities = (): BrowserCapabilities => {
  const ua = navigator.userAgent.toLowerCase();
  
  const isFirefox = ua.includes("firefox");
  const isChrome = ua.includes("chrome") && !ua.includes("edge");
  const isSafari = ua.includes("safari") && !ua.includes("chrome");

  const SpeechRecognition =
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition ||
    (window as any).mozSpeechRecognition ||
    (window as any).msSpeechRecognition;

  const SpeechSynthesis = (window as any).speechSynthesis;
  const MediaRecorder = (window as any).MediaRecorder;

  return {
    supportsSpeechRecognition: !!SpeechRecognition,
    supportsSpeechSynthesis: !!SpeechSynthesis,
    supportsMediaRecorder: !!MediaRecorder,
    browserName: isFirefox ? "Firefox" : isChrome ? "Chrome" : isSafari ? "Safari" : "Desconhecido",
    isFirefox,
    isChrome,
    isSafari,
  };
};

/**
 * Obter informações de compatibilidade formatadas
 */
export const getBrowserCompatibilityInfo = (): string => {
  const caps = detectBrowserCapabilities();

  return `
    🌐 Navegador: ${caps.browserName}
    🎤 Speech Recognition: ${caps.supportsSpeechRecognition ? "✅ Suportado" : "❌ Não suportado"}
    🔊 Speech Synthesis (TTS): ${caps.supportsSpeechSynthesis ? "✅ Suportado" : "❌ Não suportado"}
    📱 MediaRecorder: ${caps.supportsMediaRecorder ? "✅ Suportado" : "❌ Não suportado"}
  `.trim();
};

/**
 * Avisar usuário sobre limitações do Firefox
 */
export const showFirefoxWarning = (): void => {
  const caps = detectBrowserCapabilities();

  if (caps.isFirefox && !caps.supportsSpeechRecognition) {
    console.warn("⚠️ AVISO: Firefox detectado");
    console.warn("Firefox NÃO suporta nativo Speech Recognition (Web Speech API)");
    console.warn(
      "Alternativas disponíveis:"
    );
    console.warn("  1. Use Chrome, Edge ou Safari para speech input completo");
    console.warn("  2. Use input de texto (sempre funciona)");
    console.warn("  3. Configure 'media.webspeech.recognition.enable' em about:config (experimental)");
    console.warn("  4. Considere usar AssemblyAI, Google Cloud Speech-to-Text, ou Whisper API");

    // Criar banner visual
    const banner = document.createElement("div");
    banner.id = "firefox-warning-banner";
    banner.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: linear-gradient(135deg, #FF7F50, #FF6347);
      color: white;
      padding: 12px 20px;
      font-weight: bold;
      text-align: center;
      z-index: 10000;
      font-size: 14px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.3);
    `;
    banner.innerHTML = `
      ⚠️ <strong>Firefox:</strong> Speech Recognition NÃO suportado nativamente. 
      Use <strong>Chrome, Edge ou Safari</strong> para exercícios de pronuncia com voz, 
      ou digite sua resposta.
      <button onclick="this.parentElement.style.display='none'" style="
        background: white;
        color: #FF6347;
        border: none;
        padding: 4px 8px;
        margin-left: 10px;
        border-radius: 3px;
        cursor: pointer;
        font-weight: bold;
      ">✕</button>
    `;
    document.body.prepend(banner);
  }
};

/**
 * Wrapper para Speech Recognition com fallback
 */
export class CrossBrowserSpeechRecognition {
  private caps: BrowserCapabilities;
  private recognizer: any;
  private isListening: boolean = false;

  constructor() {
    this.caps = detectBrowserCapabilities();

    if (this.caps.supportsSpeechRecognition) {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;
      this.recognizer = new SpeechRecognition();
    }
  }

  async recognize(options: {
    language?: string;
    onResult: (result: string) => void;
    onError: (error: string) => void;
  }): Promise<string> {
    if (!this.caps.supportsSpeechRecognition) {
      // Firefox: ofercer input manual
      return this.firefoxFallback(options);
    }

    return new Promise((resolve, reject) => {
      this.recognizer.language = options.language || "en-US";
      this.recognizer.continuous = false;
      this.recognizer.interimResults = false;

      this.recognizer.onstart = () => {
        this.isListening = true;
      };

      this.recognizer.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            transcript += event.results[i][0].transcript;
          }
        }
        options.onResult(transcript);
        resolve(transcript);
      };

      this.recognizer.onerror = (event: any) => {
        options.onError(event.error);
        reject(event.error);
      };

      this.recognizer.onend = () => {
        this.isListening = false;
      };

      this.recognizer.start();
    });
  }

  /**
   * Fallback para Firefox: input manual com aviso
   */
  private firefoxFallback(options: {
    language?: string;
    onResult: (result: string) => void;
    onError: (error: string) => void;
  }): Promise<string> {
    return new Promise((resolve) => {
      const userInput = prompt(
        "🦊 Firefox não suporta speech nativo.\n\n" +
        "Digite sua resposta manualmente:\n" +
        "(Ou use Chrome/Edge/Safari para voz)"
      );

      if (userInput) {
        options.onResult(userInput);
        resolve(userInput);
      } else {
        options.onError("Entrada cancelada");
        resolve("");
      }
    });
  }

  stop(): void {
    if (this.recognizer && this.isListening) {
      this.recognizer.stop();
    }
  }

  getCapabilities(): BrowserCapabilities {
    return this.caps;
  }
}

/**
 * Wrapper para Speech Synthesis (funciona em todos os navegadores)
 */
export class CrossBrowserSpeechSynthesis {
  private synth: SpeechSynthesis;

  constructor() {
    this.synth = window.speechSynthesis;
  }

  speak(text: string, language: string = "en-US"): void {
    if (!this.synth) {
      console.error("Speech Synthesis não suportado neste navegador");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 0.9; // Velocidade normal
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    this.synth.speak(utterance);
  }

  stop(): void {
    if (this.synth) {
      this.synth.cancel();
    }
  }

  isSpeaking(): boolean {
    return this.synth ? this.synth.speaking : false;
  }
}

/**
 * Detectar e exibir status de compatibilidade
 */
export const initBrowserCompat = (): void => {
  const caps = detectBrowserCapabilities();

  console.log("═══════════════════════════════════════════════════════════");
  console.log("🌐 COMPATIBILIDADE DE NAVEGADOR");
  console.log("═══════════════════════════════════════════════════════════");
  console.log(getBrowserCompatibilityInfo());
  console.log("═══════════════════════════════════════════════════════════");

  if (caps.isFirefox) {
    showFirefoxWarning();
    console.warn("ℹ️  Para habilitar Speech no Firefox (experimental):");
    console.warn("   1. Digite about:config na barra de endereço");
    console.warn("   2. Busque 'media.webspeech.recognition.enable'");
    console.warn("   3. Mude o valor para 'true'");
  }

  if (!caps.supportsSpeechSynthesis) {
    console.warn("⚠️  Text-to-Speech (TTS) não está disponível");
  }
};

// Exportar tipos
export type { BrowserCapabilities };
