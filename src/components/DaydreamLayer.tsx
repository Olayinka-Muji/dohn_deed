import { useEffect, useRef } from 'react';
import { useStore } from '../store';
import { THEMES } from '../lib/themes';

/* ------------------------------------------------------------------
 * DMN DAYDREAM MODE: after 5s idle, raw sketches drift across the
 * screen (gear, swirl, grid, wave, crescent, spotlight C…), little
 * echoes of the work. Any movement and the brain snaps back to task.
 * ------------------------------------------------------------------ */
type Kind = 'gear' | 'swirl' | 'grid' | 'wave' | 'crescent' | 'lamp' | 'circle' | 'tri';
const KINDS: Kind[] = ['gear', 'swirl', 'grid', 'wave', 'crescent', 'lamp', 'circle', 'tri'];

function draw(ctx: CanvasRenderingContext2D, k: Kind, s: number, t: number) {
  ctx.beginPath();
  switch (k) {
    case 'gear':
      for (let i = 0; i <= 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const r = i % 2 ? s : s * 0.78;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.moveTo(s * 0.32, 0);
      ctx.arc(0, 0, s * 0.32, 0, Math.PI * 2);
      break;
    case 'swirl':
      for (let a = 0; a < Math.PI * 6; a += 0.15) ctx.lineTo(Math.cos(a) * a * s * 0.05, Math.sin(a) * a * s * 0.05);
      break;
    case 'grid':
      for (let i = -2; i <= 2; i++) {
        ctx.moveTo(i * s * 0.4, -s); ctx.lineTo(i * s * 0.4, s);
        ctx.moveTo(-s, i * s * 0.4); ctx.lineTo(s, i * s * 0.4);
      }
      break;
    case 'wave':
      for (let x = -s * 1.4; x <= s * 1.4; x += 4) ctx.lineTo(x, Math.sin(x / s * 3 + t) * s * 0.3);
      break;
    case 'crescent':
      ctx.arc(0, 0, s, 0.6, Math.PI * 2 - 0.6);
      ctx.arc(s * 0.35, 0, s * 0.75, Math.PI * 2 - 0.9, 0.9, true);
      break;
    case 'lamp':
      ctx.arc(0, 0, s, Math.PI * 0.25, Math.PI * 1.75);
      ctx.moveTo(s * 0.7, -s * 0.7); ctx.lineTo(s * 1.4, -s * 1.1);
      ctx.moveTo(s * 0.7, -s * 0.7); ctx.lineTo(s * 1.5, -s * 0.4);
      break;
    case 'circle':
      ctx.arc(0, 0, s, 0, Math.PI * 2);
      ctx.moveTo(-s * 1.3, 0); ctx.lineTo(s * 1.3, 0);
      break;
    case 'tri':
      ctx.moveTo(0, -s); ctx.lineTo(s * 0.9, s * 0.6); ctx.lineTo(-s * 0.9, s * 0.6); ctx.closePath();
      break;
  }
  ctx.stroke();
}

export default function DaydreamLayer() {
  const ref = useRef<HTMLCanvasElement>(null);
  const daydream = useStore((s) => s.daydream);

  useEffect(() => {
    if (!daydream) return;
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    const DPR = Math.min(2, window.devicePixelRatio || 1);
    const W = window.innerWidth, H = window.innerHeight;
    c.width = W * DPR; c.height = H * DPR;
    const reduced = useStore.getState().reducedMotion;
    const items = Array.from({ length: W < 760 ? 9 : 16 }, (_, i) => ({
      k: KINDS[i % KINDS.length],
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.25, vy: -0.12 - Math.random() * 0.25,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.004,
      s: 14 + Math.random() * 34,
    }));
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const s = useStore.getState();
      const th = THEMES[s.group][s.mode];
      const t = (now - t0) / 1000;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = th.muted;
      ctx.lineWidth = 1.1;
      ctx.lineCap = 'round';
      for (const it of items) {
        if (!reduced) {
          it.x += it.vx; it.y += it.vy; it.r += it.vr;
          if (it.y < -60) { it.y = H + 60; it.x = Math.random() * W; }
        }
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.rotate(it.r);
        ctx.globalAlpha = 0.35;
        draw(ctx, it.k, it.s, t);
        ctx.restore();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [daydream]);

  return <canvas ref={ref} className={`daydream ${daydream ? 'is-on' : ''}`} aria-hidden />;
}
