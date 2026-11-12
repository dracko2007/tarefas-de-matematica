// focuscam.ts — gerado a partir de app.ts (divisão por área); veja README.
import { beep, wrongBuzz } from "./audio";
import { S } from "./state";
import { $ } from "./ui";


export function updateFocusCamBtn() {
  const btn = $("btn-focus-cam-toggle");
  if (!btn) return;
  btn.textContent = S.FOCUS_CAM_ENABLED ? "📷 Foco: ON" : "📷 Foco: OFF";
  btn.classList.toggle("off", !S.FOCUS_CAM_ENABLED);
}


export function toggleFocusCam() {
  S.FOCUS_CAM_ENABLED = !S.FOCUS_CAM_ENABLED;
  localStorage.setItem("focus_cam_enabled", S.FOCUS_CAM_ENABLED ? "1" : "0");
  updateFocusCamBtn();
  if (!S.FOCUS_CAM_ENABLED) {
    stopFocusCam();
    const overlay = $("focus-cam-overlay");
    if (overlay) overlay.hidden = true;
    S.isGazeLost = false;
  } else if (S.L || S.AR) {
    startFocusCam();
  }
}


export async function startFocusCam() {
  if (!S.FOCUS_CAM_ENABLED || S.FOCUS_CAM_STREAM) return;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 } },
      audio: false
    });
    S.FOCUS_CAM_STREAM = stream;
    const video = $("focus-cam-video") as HTMLVideoElement;
    const box = $("focus-cam-box");
    if (box) box.hidden = false;
    if (video) {
      video.srcObject = stream;
      await video.play().catch(() => {});
    }
    if (S.focusCamLoopId) clearInterval(S.focusCamLoopId);
    S.noFaceConsecutiveTicks = 0;
    S.isGazeLost = false;
    S.focusCamLoopId = window.setInterval(checkFaceAttention, 250);
  } catch {
    // Caso a câmera não seja permitida, segue normalmente sem travar
  }
}


export function stopFocusCam() {
  if (S.focusCamLoopId) {
    clearInterval(S.focusCamLoopId);
    S.focusCamLoopId = null;
  }
  if (S.FOCUS_CAM_STREAM) {
    S.FOCUS_CAM_STREAM.getTracks().forEach(t => t.stop());
    S.FOCUS_CAM_STREAM = null;
  }
  const box = $("focus-cam-box");
  if (box) box.hidden = true;
  const overlay = $("focus-cam-overlay");
  if (overlay) overlay.hidden = true;
  S.isGazeLost = false;
}


export async function checkFaceAttention() {
  if (!S.FOCUS_CAM_ENABLED || (!S.L && !S.AR)) {
    stopFocusCam();
    return;
  }
  const video = $("focus-cam-video") as HTMLVideoElement;
  const canvas = $("focus-cam-canvas") as HTMLCanvasElement;
  const box = $("focus-cam-box");
  const badge = $("focus-cam-badge");
  if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0) return;

  let isFacingForward = false;

  // 1. Detecção nativa via FaceDetector (quando disponível)
  if (typeof (window as any).FaceDetector === "function") {
    try {
      const detector = new (window as any).FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
      const faces = await detector.detect(video);
      if (faces && faces.length > 0) {
        const fBox = faces[0].boundingBox;
        const ratio = fBox.width / fBox.height;
        const vW = video.videoWidth || 320;
        const centerX = fBox.x + fBox.width / 2;
        // Rosto frontal bem centralizado e com proporção adequada
        if (ratio >= 0.60 && ratio <= 1.20 && centerX >= vW * 0.20 && centerX <= vW * 0.80) {
          isFacingForward = true;
        }
      }
    } catch {}
  }

  // 2. Visão Computacional Calibrada: Presença Frontal e Rejeição de Perfil
  if (!isFacingForward) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (ctx) {
      ctx.drawImage(video, 0, 0, 160, 120);
      const imgData = ctx.getImageData(0, 0, 160, 120);
      const d = imgData.data;

      let totalGradient = 0;
      let gradSamples = 0;

      // Passo 1: Análise de textura/foco (detecta lente coberta por dedo, fita ou escuridão)
      for (let y = 15; y < 105; y += 4) {
        for (let x = 20; x < 140; x += 4) {
          const idx = (y * 160 + x) * 4;
          const idxR = (y * 160 + (x + 2)) * 4;
          const idxD = ((y + 2) * 160 + x) * 4;

          const lum = 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
          const lumR = 0.299 * d[idxR] + 0.587 * d[idxR + 1] + 0.114 * d[idxR + 2];
          const lumD = 0.299 * d[idxD] + 0.587 * d[idxD + 1] + 0.114 * d[idxD + 2];

          totalGradient += Math.abs(lum - lumR) + Math.abs(lum - lumD);
          gradSamples++;
        }
      }

      const avgGradient = gradSamples > 0 ? totalGradient / gradSamples : 0;
      const isCameraCovered = avgGradient < 3.8;

      if (!isCameraCovered) {
        // Passo 2: Segmentação de pele da cabeça e face na área natural de visão da tela (y: 10 a 85)
        let headSkinTotal = 0;
        let headSumX = 0;
        let upperBandSkin = 0; // pele na faixa da testa/olhos (y 10-40): cai quando a cabeça abaixa

        for (let y = 10; y <= 85; y += 2) {
          for (let x = 15; x <= 145; x += 2) {
            const idx = (y * 160 + x) * 4;
            const r = d[idx], g = d[idx + 1], b = d[idx + 2];

            const Y = 0.299 * r + 0.587 * g + 0.114 * b;
            const Cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
            const Cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

            const isSkin = Y >= 35 && Y <= 235
                        && Cb >= 72 && Cb <= 135
                        && Cr >= 132 && Cr <= 175
                        && r > g && r > b && (r - g) >= 6 && (r - b) >= 8;

            if (isSkin) {
              headSkinTotal++;
              headSumX += x;
              if (y <= 40) upperBandSkin++;
            }
          }
        }

        // Se há pele na quantidade adequada de uma pessoa sentada em frente à tela
        if (headSkinTotal >= 40 && headSkinTotal <= 650) {
          const headCenterX = headSumX / headSkinTotal;

          // Passo 3: Mede se a face tem ambos os lados presentes ao redor do centro da cabeça
          let headLeftSkin = 0;
          let headRightSkin = 0;

          for (let y = 12; y <= 80; y += 2) {
            for (let x = Math.max(15, Math.floor(headCenterX - 38)); x <= Math.min(145, Math.floor(headCenterX + 38)); x += 2) {
              const idx = (y * 160 + x) * 4;
              const r = d[idx], g = d[idx + 1], b = d[idx + 2];

              const Y = 0.299 * r + 0.587 * g + 0.114 * b;
              const Cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
              const Cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

              const isSkin = Y >= 35 && Y <= 235
                          && Cb >= 72 && Cb <= 135
                          && Cr >= 132 && Cr <= 175
                          && r > g && r > b && (r - g) >= 6 && (r - b) >= 8;

              if (isSkin) {
                if (x < headCenterX) headLeftSkin++; else headRightSkin++;
              }
            }
          }

          const minSide = Math.min(headLeftSkin, headRightSkin);
          const maxSide = Math.max(headLeftSkin, headRightSkin);
          const headSymmetry = maxSide > 0 ? minSide / maxSide : 0;

          // 1. A cabeça está no campo central de visão (x entre 35 e 125)
          const isCentered = headCenterX >= 35 && headCenterX <= 125;
          // 2. Vira o rosto para o lado (mesmo sem perfil total) já reduz a pele do
          //    lado oposto: limiar mais exigente detecta a virada bem mais cedo.
          const notTurnedSideways = headSymmetry >= 0.45;
          // 3. Cabeça abaixada (olhando pra baixo): a testa/olhos saem da faixa
          //    superior do quadro, então a pele ali cai proporcionalmente.
          const upperRatio = headSkinTotal > 0 ? upperBandSkin / headSkinTotal : 0;
          const notLookingDown = upperRatio >= 0.20;

          isFacingForward = isCentered && notTurnedSideways && notLookingDown;
        } else {
          isFacingForward = false;
        }
      } else {
        isFacingForward = false; // Câmera coberta
      }
    } else {
      isFacingForward = true;
    }
  }

  const overlay = $("focus-cam-overlay");
  const penaltyBox = $("focus-penalty-msg");

  if (isFacingForward) {
    S.facePresentTicks++;
    S.noFaceConsecutiveTicks = 0;
    if (box) box.classList.remove("lost");
    if (badge) badge.textContent = "🟢 Focado";
    // Destrava após confirmação de que voltou a olhar para a tela
    if (S.isGazeLost && S.facePresentTicks >= 2) {
      S.isGazeLost = false;
      if (overlay) overlay.hidden = true;
      beep(587.33, 0.1, "sine", 0.15); // som suave de retorno
    }
  } else {
    S.facePresentTicks = 0;
    S.noFaceConsecutiveTicks++;
    // Reação mais rápida: ~0.75s (3 ticks a 250ms) para acusar que desviou o olhar
    // (antes eram ~1.75s, o que fazia parecer que só câmera tampada era detectada)
    if (S.noFaceConsecutiveTicks >= 3) {
      if (box) box.classList.add("lost");
      if (badge) badge.textContent = "🔴 Olhos na tela!";

      if (!S.isGazeLost) {
        S.isGazeLost = true;
        S.FOCUS_DISTRACTIONS_COUNT++;

        // A câmera é só um aviso educativo: a detecção por cor de pele tem
        // falsos positivos frequentes (luz, tom de pele, óculos, boné) e não
        // deve tirar vidas nem zerar XP sozinha (antes causava punição
        // desproporcional e às vezes injusta).
        if (penaltyBox) {
          penaltyBox.hidden = false;
          penaltyBox.innerHTML = `⚠️ <b>Distrações: ${S.FOCUS_DISTRACTIONS_COUNT}</b><br>Tente manter os olhos na tela.`;
        }

        if (overlay) overlay.hidden = false;
        wrongBuzz();
      }
    }
  }
}
