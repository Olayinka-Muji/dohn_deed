import { useEffect, useRef } from 'react';

/** Focus-instrument cursor: small dot + ring. Labels come from data-cursor="VIEW" etc. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    document.documentElement.classList.add('has-cursor');
    const p = { x: -100, y: -100, rx: -100, ry: -100 };
    let raf = 0;
    let current = '';

    const onMove = (e: PointerEvent) => {
      p.x = e.clientX;
      p.y = e.clientY;
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor], a, button');
      const text = el ? el.dataset.cursor ?? '' : '';
      const active = !!el;
      if (text !== current) {
        current = text;
        if (label.current) label.current.textContent = text;
      }
      ring.current?.classList.toggle('is-active', active);
      ring.current?.classList.toggle('has-label', !!text);
      ring.current?.classList.toggle('is-drag', text === 'DRAG');
    };
    const onDown = () => ring.current?.classList.add('is-down');
    const onUp = () => ring.current?.classList.remove('is-down');
    const onLeave = () => {
      p.x = p.y = -100;
    };

    const loop = () => {
      p.rx += (p.x - p.rx) * 0.2;
      p.ry += (p.y - p.ry) * 0.2;
      if (dot.current) dot.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${p.rx}px, ${p.ry}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerleave', onLeave);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden>
        <span ref={label} className="cursor-ring__label mono" />
      </div>
      <div ref={dot} className="cursor-dot" aria-hidden />
    </>
  );
}
