// audio.ts — efeitos sonoros e o tom opcional de 40 Hz (Web Audio, sem arquivos de som).
export const SOUND_KEY = "shougaku_sound_v1";
export const GAMMA_KEY = "shougaku_gamma_v1";
export const audioState = { soundOn: localStorage.getItem(SOUND_KEY) !== "0", gammaOn: localStorage.getItem(GAMMA_KEY) === "1" /* tom de 40 Hz: desligado por padrão */ };
let audioCtx: AudioContext | null = null;
let gammaNodes: { oscs: OscillatorNode[] } | null = null;
function actx(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === "suspended") void audioCtx.resume();
  return audioCtx;
}
export function beep(freq: number, dur = 0.12, type: OscillatorType = "sine", vol = 0.15) {
  if (!audioState.soundOn) return;
  try {
    const ac = actx();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination);
    o.start(); o.stop(ac.currentTime + dur);
  } catch { /* áudio indisponível */ }
}
// 40 Hz: batimento binaural (200 Hz à esquerda, 240 Hz à direita). Frequência com
// base científica real (MIT/gamma); 432/528 Hz não têm evidência — ficam de fora.
export function warmUpAudio() {
  // Chama dentro do próprio clique do usuário (não depois da contagem
  // regressiva): navegadores restritos (Safari/iOS) só liberam áudio se o
  // AudioContext for criado/retomado no mesmo gesto — antes o tom de 40Hz
  // podia ficar mudo em silêncio, sem nenhum aviso.
  try { actx(); } catch { /* áudio indisponível neste navegador */ }
}
function setGammaIndicator(on: boolean) {
  for (const el of document.querySelectorAll<HTMLElement>(".gamma-indicator")) el.hidden = !on;
}
export function startGamma() {
  if (!audioState.soundOn || !audioState.gammaOn || gammaNodes) return;
  try {
    const ac = actx();
    const master = ac.createGain(); master.gain.value = 0.06; master.connect(ac.destination);
    const oscs = [200, 240].map((f, i) => {
      const o = ac.createOscillator(); o.frequency.value = f;
      const pan = ac.createStereoPanner(); pan.pan.value = i === 0 ? -1 : 1;
      o.connect(pan).connect(master); o.start();
      return o;
    });
    gammaNodes = { oscs };
    setGammaIndicator(true);
  } catch { /* áudio indisponível */ }
}
export function stopGamma() {
  if (!gammaNodes) return;
  try { gammaNodes.oscs.forEach(o => o.stop()); } catch { /* já parado */ }
  gammaNodes = null;
  setGammaIndicator(false);
}
export function fanfare() { [660, 880, 1100].forEach((f, i) => window.setTimeout(() => beep(f, 0.18, "triangle", 0.2), i * 140)); }
export function wrongBuzz() { beep(196, 0.28, "sawtooth", 0.12); }
export function kurakkaSound() {
  if (!audioState.soundOn) return;
  try {
    const ac = actx();
    [0, 60, 130, 210, 300].forEach((delay) => {
      window.setTimeout(() => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        const filter = ac.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1300 + Math.random() * 900;
        
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(500 + Math.random() * 400, ac.currentTime);
        osc.frequency.exponentialRampToValueAtTime(70, ac.currentTime + 0.08);
        
        gain.gain.setValueAtTime(0.28, ac.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.09);
        
        osc.connect(filter).connect(gain).connect(ac.destination);
        osc.start();
        osc.stop(ac.currentTime + 0.09);
      }, delay);
    });
    window.setTimeout(() => fanfare(), 360);
  } catch { /* áudio indisponível */ }
}
