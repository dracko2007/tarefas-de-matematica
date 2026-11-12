// fx.ts — gerado a partir de app.ts (divisão por área); veja README.
import { S } from "./state";
import { $ } from "./ui";


export function runFxLoop() {
  const canvas = $("fx-canvas") as HTMLCanvasElement;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = S.fxParticles.length - 1; i >= 0; i--) {
    const p = S.fxParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.28; // gravidade
    p.alpha -= 0.016;
    p.rot += p.vRot;

    if (p.alpha <= 0 || p.y > canvas.height) {
      S.fxParticles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
    ctx.restore();
  }

  if (S.fxParticles.length > 0) {
    S.fxAnimId = requestAnimationFrame(runFxLoop);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    S.fxAnimId = null;
  }
}


export function fxCorrect(btn: HTMLElement) {
  const rect = btn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const colors = ["#2f9e44", "#51cf66", "#ffd43b", "#339af0", "#ff922b", "#cc5de8", "#20c997", "#fcc419"];

  for (let i = 0; i < 45; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 9;
    S.fxParticles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3.5,
      size: 6 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      rot: Math.random() * Math.PI,
      vRot: (Math.random() - 0.5) * 0.25,
    });
  }
  if (!S.fxAnimId) runFxLoop();
}


export function fxWrong(btn: HTMLElement) {
  const card = $("q-card");
  if (card) {
    card.classList.remove("shake-card");
    void card.offsetWidth; // reflow
    card.classList.add("shake-card");
    setTimeout(() => card.classList.remove("shake-card"), 450);
  }
  if (navigator.vibrate) {
    try { navigator.vibrate([70, 40, 70]); } catch {}
  }
}


export function fxKurakka() {
  const canvas = $("fx-canvas") as HTMLCanvasElement;
  if (!canvas) return;
  const W = window.innerWidth, H = window.innerHeight;
  const colors = ["#ff3b30", "#ff9500", "#ffd43b", "#2f9e44", "#339af0", "#7950f2", "#f06595", "#20c997", "#ffd700", "#ffffff"];

  const cannons = [
    { x: W * 0.1, y: H * 0.9, baseAngle: -Math.PI / 4 },    // Canhão Esquerdo
    { x: W * 0.9, y: H * 0.9, baseAngle: -3 * Math.PI / 4 }, // Canhão Direito
    { x: W * 0.5, y: H * 0.95, baseAngle: -Math.PI / 2 }    // Canhão Central
  ];

  cannons.forEach((c, idx) => {
    setTimeout(() => {
      for (let i = 0; i < 75; i++) {
        const spread = (Math.random() - 0.5) * (Math.PI * 0.7);
        const angle = c.baseAngle + spread;
        const speed = 14 + Math.random() * 20;
        S.fxParticles.push({
          x: c.x,
          y: c.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 7 + Math.random() * 12,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.5
        });
      }
      if (!S.fxAnimId) runFxLoop();
    }, idx * 140);
  });
}
