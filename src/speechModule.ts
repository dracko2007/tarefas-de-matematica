// speechModule.ts — Speech Recognition + Text-to-Speech usando Web Speech API nativa
// Sem dependências externas, funciona em navegadores modernos

export interface SpeechRecognitionConfig {
  language: "en-US" | "pt-BR" | "ja-JP";
  continuous?: boolean;
  interimResults?: boolean;
  maxAlternatives?: number;
}

export interface SpeechRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
  alternatives?: string[]; // outras hipóteses do reconhecedor (maxAlternatives > 1)
}

export interface TTSConfig {
  language: "en-US" | "pt-BR" | "ja-JP";
  rate?: number; // 0.1 a 10
  pitch?: number; // 0 a 2
  volume?: number; // 0 a 1
}

// ============ SPEECH RECOGNITION (STT) ============

export class SpeechRecognizer {
  private recognition: any;
  private isListening = false;
  private results: SpeechRecognitionResult[] = [];
  private onResult?: (result: SpeechRecognitionResult) => void;
  private onError?: (error: string) => void;
  private onEnd?: () => void;

  constructor(config: SpeechRecognitionConfig) {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      throw new Error("Speech Recognition API não está disponível neste navegador");
    }

    this.recognition = new SpeechRecognition();
    this.recognition.lang = config.language;
    this.recognition.continuous = config.continuous ?? false;
    this.recognition.interimResults = config.interimResults ?? true;
    this.recognition.maxAlternatives = config.maxAlternatives ?? 1;

    this.setupEventListeners();
  }

  private setupEventListeners() {
    this.recognition.onstart = () => {
      this.isListening = true;
      console.log("🎤 Gravação iniciada...");
    };

    this.recognition.onresult = (event: any) => {
      this.results = [];
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        const confidence = event.results[i][0].confidence;
        const isFinal = event.results[i].isFinal;

        const alternatives: string[] = [];
        for (let j = 0; j < event.results[i].length; j++) alternatives.push(event.results[i][j].transcript);

        this.results.push({ transcript, confidence, isFinal, alternatives });

        if (isFinal) {
          this.onResult?.({ transcript, confidence, isFinal, alternatives });
        }
      }
    };

    this.recognition.onerror = (event: any) => {
      const errorMessages: Record<string, string> = {
        "no-speech": "Nenhuma fala detectada. Tente novamente.",
        "audio-capture": "Nenhum microfone disponível.",
        "not-allowed": "Permissão de microfone negada. Autorize o microfone nas configurações do navegador para praticar a fala.",
        "service-not-allowed": "O navegador bloqueou o acesso ao microfone.",
        "network": "Erro de rede.",
        "aborted": "Reconhecimento abortado.",
      };
      
      const error = errorMessages[event.error] || `Erro: ${event.error}`;
      this.onError?.(error);
      console.error("❌ Erro de reconhecimento:", error);
    };

    this.recognition.onend = () => {
      this.isListening = false;
      this.onEnd?.();
      console.log("🔇 Gravação finalizada");
    };
  }

  start() {
    if (!this.isListening) {
      this.results = [];
      this.recognition.start();
    }
  }

  stop() {
    if (this.isListening) {
      this.recognition.stop();
    }
  }

  abort() {
    this.recognition.abort();
    this.isListening = false;
  }

  getResults(): SpeechRecognitionResult[] {
    return this.results;
  }

  getFinalTranscript(): string {
    return this.results.filter(r => r.isFinal).map(r => r.transcript).join(" ");
  }

  setResultCallback(callback: (result: SpeechRecognitionResult) => void) {
    this.onResult = callback;
  }

  setErrorCallback(callback: (error: string) => void) {
    this.onError = callback;
  }

  setEndCallback(callback: () => void) {
    this.onEnd = callback;
  }
}

// ============ TEXT-TO-SPEECH (TTS) ============

export class TextToSpeech {
  private synthesis: SpeechSynthesisUtterance | null = null;
  private config: TTSConfig;
  private onEnd?: () => void;

  constructor(config: TTSConfig) {
    this.config = config;
  }

  speak(text: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!window.speechSynthesis) {
        reject(new Error("Text-to-Speech API não está disponível"));
        return;
      }

      // Parar qualquer fala anterior
      window.speechSynthesis.cancel();

      this.synthesis = new SpeechSynthesisUtterance(text);
      this.synthesis.lang = this.config.language;
      this.synthesis.rate = this.config.rate ?? 1;
      this.synthesis.pitch = this.config.pitch ?? 1;
      this.synthesis.volume = this.config.volume ?? 1;

      this.synthesis.onend = () => {
        this.onEnd?.();
        resolve();
      };

      this.synthesis.onerror = (event) => {
        reject(new Error(`TTS Error: ${event.error}`));
      };

      window.speechSynthesis.speak(this.synthesis);
      console.log(`🔊 Falando: "${text}"`);
    });
  }

  stop() {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  isSpeaking(): boolean {
    return window.speechSynthesis?.speaking ?? false;
  }

  setEndCallback(callback: () => void) {
    this.onEnd = callback;
  }

  setRate(rate: number) {
    this.config.rate = Math.max(0.1, Math.min(10, rate));
  }

  setPitch(pitch: number) {
    this.config.pitch = Math.max(0, Math.min(2, pitch));
  }

  setVolume(volume: number) {
    this.config.volume = Math.max(0, Math.min(1, volume));
  }
}

// ============ PRONUNCIATION COMPARISON ============
// Comparar pronunciação esperada vs transcrita

export interface PronunciationComparison {
  expected: string;
  actual: string;
  similarityPercent: number;
  wrongParts: string[];
  correctParts: string[];
}

export const comparePronunciation = (
  expected: string,
  actual: string
): PronunciationComparison => {
  const expectedWords = expected.toLowerCase().split(/\s+/);
  const actualWords = actual.toLowerCase().split(/\s+/);

  const wrongParts: string[] = [];
  const correctParts: string[] = [];

  let matches = 0;
  const totalWords = Math.max(expectedWords.length, actualWords.length);

  for (let i = 0; i < totalWords; i++) {
    const exp = expectedWords[i] || "";
    const act = actualWords[i] || "";

    if (exp === act) {
      matches++;
      correctParts.push(act);
    } else {
      wrongParts.push(`Esperado: "${exp}" | Você disse: "${act}"`);
    }
  }

  const similarityPercent = totalWords > 0 ? Math.round((matches / totalWords) * 100) : 0;

  return {
    expected,
    actual,
    similarityPercent,
    wrongParts,
    correctParts,
  };
};

// ============ HELPER: Verificar Suporte ============

export const checkSpeechAPISupport = (): {
  recognition: boolean;
  synthesis: boolean;
  message: string;
} => {
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  const recognition = !!SpeechRecognition;
  const synthesis = !!window.speechSynthesis;

  let message = "✅ APIs de fala suportadas: ";
  if (recognition) message += "Reconhecimento ";
  if (synthesis) message += "Síntese ";
  if (!recognition || !synthesis) message = "⚠️ Algumas APIs de fala não suportadas";

  return { recognition, synthesis, message };
};

// ============ COMPOSIÇÃO: Speech Exercise Engine ============

export interface SpeechExerciseConfig {
  expectedText: string;
  language: "en-US" | "pt-BR" | "ja-JP";
  timeout?: number; // ms
  onComparison?: (result: PronunciationComparison) => void;
  onError?: (error: string) => void;
}

export class SpeechExerciseEngine {
  private recognizer: SpeechRecognizer;
  private tts: TextToSpeech;
  private config: SpeechExerciseConfig;
  private timeoutHandle?: number;

  constructor(config: SpeechExerciseConfig) {
    this.config = config;
    
    this.recognizer = new SpeechRecognizer({
      language: config.language,
      interimResults: true,
    });

    this.tts = new TextToSpeech({
      language: config.language,
      rate: 0.9, // Um pouco mais lento para clareza
    });

    this.setupListeners();
  }

  private setupListeners() {
    this.recognizer.setResultCallback((result) => {
      if (result.isFinal) {
        this.processResult(result.transcript);
      }
    });

    this.recognizer.setErrorCallback((error) => {
      this.config.onError?.(error);
    });
  }

  private processResult(transcript: string) {
    this.recognizer.stop();
    clearTimeout(this.timeoutHandle);

    const comparison = comparePronunciation(this.config.expectedText, transcript);
    this.config.onComparison?.(comparison);
  }

  async startExercise() {
    try {
      // Primeiro: Fale a pronúncia esperada
      await this.tts.speak(this.config.expectedText);
      
      // Depois: Comece a gravar
      this.recognizer.start();

      // Timeout para parar gravação automaticamente
      this.timeoutHandle = window.setTimeout(() => {
        this.recognizer.stop();
      }, this.config.timeout ?? 5000);
    } catch (error) {
      this.config.onError?.(`Erro: ${error}`);
    }
  }

  stop() {
    this.recognizer.stop();
    this.tts.stop();
    clearTimeout(this.timeoutHandle);
  }
}
