import { useRef, useState } from 'react';

/* neurotransmitter release drawn on a small canvas inside the gate */
function release(canvas: HTMLCanvasElement | null, kind: 'dopamine' | 'reject') {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = r.width * dpr; canvas.height = r.height * dpr;
  const W = r.width, H = r.height;
  const col = kind === 'dopamine' ? '245,183,0' : '225,29,72';
  const ps = Array.from({ length: kind === 'dopamine' ? 90 : 40 }, () => ({
    x: W * (0.35 + Math.random() * 0.3), y: H + 6, vx: (Math.random() - 0.5) * 1.6,
    vy: -(2.2 + Math.random() * 3.2), r: 1.4 + Math.random() * 2.4, life: 0,
  }));
  const t0 = performance.now();
  const tick = (now: number) => {
    const t = (now - t0) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (const p of ps) {
      p.x += p.vx; p.y += p.vy;
      if (kind === 'dopamine') { p.vy *= 0.985; p.vx += Math.sin(t * 6 + p.r) * 0.05; }
      else if (p.y < H * 0.25 && p.vy < 0) { p.vy = Math.abs(p.vy) * 0.6; p.vx *= 2; } // bounced off the receptor
      else p.vy += 0.06;
      const a = Math.max(0, 1 - t / 1.6);
      ctx.fillStyle = `rgba(${col},${a})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    if (kind === 'reject') { ctx.strokeStyle = `rgba(${col},${Math.max(0, 0.6 - t / 2)})`; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(0, H * 0.25); ctx.lineTo(W, H * 0.25); ctx.stroke(); ctx.setLineDash([]); }
    if (t < 1.7) requestAnimationFrame(tick); else ctx.clearRect(0, 0, W, H);
  };
  requestAnimationFrame(tick);
}
import gsap from 'gsap';
import { COPY } from '../data/copy';
import { CONFIG } from '../config';
import { useStore } from '../store';
import { sound } from '../lib/sound';

/* ------------------------------------------------------------------
 * FUEL-SOURCE GATEKEEPER
 * Serious budget + brief → unlocks the IG DM line.
 * Exposure / quick favor → shake + ERROR 402.
 * ------------------------------------------------------------------ */
export default function SideQuestCTA() {
  const [state, setState] = useState<'idle' | 'unlocked' | 'denied'>('idle');
  const box = useRef<HTMLDivElement>(null);
  const fx = useRef<HTMLCanvasElement>(null);
  const toast$ = useStore((s) => s.toast$);
  const reduced = useStore((s) => s.reducedMotion);
  const visitorName = useStore((s) => s.visitorName.trim());

  const serious = () => {
    setState('unlocked');
    sound.connect();
    toast$('DOPAMINE RELEASED // SN-VTA → STRIATUM');
    if (!reduced) release(fx.current, 'dopamine');
  };

  const exposure = () => {
    setState('denied');
    sound.error402();
    toast$('ERROR 402 // RECEPTOR BINDING FAILED', 'alert');
    if (!reduced) release(fx.current, 'reject');
    if (!reduced && box.current) {
      gsap.fromTo(box.current, { x: 0 }, { keyframes: { x: [-14, 12, -9, 7, -4, 2, 0] }, duration: 0.5, ease: 'power2.out' });
    }
  };

  return (
    <div ref={box} className={`gate gate--${state}`}>
      <canvas ref={fx} className="gate__fx" aria-hidden />
      <p className="gate__status mono">
        <span className="gate__led" /> {COPY.gatekeeper.status}
      </p>
      <h3 className="gate__head">{visitorName ? `READY TO GET THE DEED DOHN, ${visitorName.toUpperCase()}?` : COPY.gatekeeper.headline}</h3>
      <p className="gate__sub">{COPY.gatekeeper.sub}</p>

      <p className="mono gate__label">SELECT FUEL SOURCE</p>
      <div className="gate__fuel">
        <button className={`fuel fuel--serious ${state === 'unlocked' ? 'is-on' : ''}`} onClick={serious} data-cursor="FUEL">
          {COPY.gatekeeper.serious}
        </button>
        <button className={`fuel fuel--exposure ${state === 'denied' ? 'is-on' : ''}`} onClick={exposure} data-cursor="HMM">
          {COPY.gatekeeper.exposure}
        </button>
      </div>

      <div className="gate__out" aria-live="polite">
        {state === 'denied' && <p className="gate__error mono">{COPY.gatekeeper.error402}</p>}
        <a
          className={`ig-cta ${state === 'unlocked' ? 'is-unlocked' : ''}`}
          href={state === 'unlocked' ? CONFIG.instagram.dmUrl : undefined}
          target="_blank"
          rel="noreferrer"
          aria-disabled={state !== 'unlocked'}
          tabIndex={state === 'unlocked' ? 0 : -1}
          onClick={(e) => state !== 'unlocked' && e.preventDefault()}
          data-cursor={state === 'unlocked' ? 'DM' : ''}
        >
          <span className="ig-cta__text mono">{COPY.gatekeeper.ig}</span>
          <span className="ig-cta__handle">@{CONFIG.instagram.handle}</span>
        </a>
        {state === 'idle' && <p className="gate__hint mono">{COPY.gatekeeper.locked}</p>}
      </div>
    </div>
  );
}
