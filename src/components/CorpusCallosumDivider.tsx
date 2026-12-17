import { useEffect, useMemo, useRef, useState } from 'react';
import { CLUSTERS, byId, type Cluster, type Work } from '../data/clusters';
import { useStore } from '../store';
import { COPY } from '../data/copy';
import { SmartImage, SmartVideo } from './Media';
import { sound } from '../lib/sound';

/* ------------------------------------------------------------------
 * CORPUS CALLOSUM: draggable split between the hemispheres.
 * Left = static graphic design (grids, hex, systems)
 * Right = kinetic motion reels (auto-playing loops)
 * Both layers span the full width; the divider *reveals* one or the
 * other, so dragging never reflows the grid (smooth at 60fps).
 * Centre has a little magnetic resistance that releases with a spring.
 * Mobile: segmented [GRAPHIC | MOTION] toggle instead.
 * ------------------------------------------------------------------ */

const MIN = 8, MAX = 92;

/** soft magnet around 50%: slows movement inside ±5%, continuous outside */
function resist(raw: number) {
  const d = raw - 50, zone = 5, k = 0.35;
  if (Math.abs(d) <= zone) return 50 + d * k;
  return 50 + Math.sign(d) * (zone * k + (Math.abs(d) - zone) * ((50 - zone * k) / (50 - zone)));
}

interface Item { work: Work; cluster: Cluster }

export default function CorpusCallosumDivider() {
  const focus = useStore((s) => s.focus);
  const splitReq = useStore((s) => s.splitReq);
  const set = useStore((s) => s.set);
  const wrap = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const spring = useRef({ pos: 50, vel: 0, target: useStore.getState().split, dragging: false });
  const [pos, setPos] = useState(50);
  const [mobileSide, setMobileSide] = useState<'graphic' | 'motion'>('graphic');

  const items = useMemo(() => {
    const list = focus === 'all' ? CLUSTERS : [byId(focus)!];
    const g: Item[] = [], m: Item[] = [];
    list.forEach((c) => c.works.forEach((w) => (w.kind === 'graphic' ? g : m).push({ work: w, cluster: c })));
    return { g, m };
  }, [focus]);

  // programmatic split requests (entry route, hemisphere prompt)
  useEffect(() => {
    if (!splitReq) return;
    spring.current.target = useStore.getState().split;
    setMobileSide(useStore.getState().split >= 50 ? 'graphic' : 'motion');
  }, [splitReq]);

  // spring loop
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const s = spring.current;
      const f = (s.target - s.pos) * 0.16;
      s.vel = (s.vel + f) * 0.7;
      s.pos += s.vel;
      if (Math.abs(s.vel) > 0.001 || Math.abs(s.target - s.pos) > 0.01) {
        setPos(s.pos);
        if (handle.current) handle.current.setAttribute('aria-valuenow', String(Math.round(s.pos)));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    spring.current.dragging = true;
    wrap.current?.classList.add('is-dragging');
  };
  const onMove = (e: React.PointerEvent) => {
    if (!spring.current.dragging || !wrap.current) return;
    const r = wrap.current.getBoundingClientRect();
    const raw = ((e.clientX - r.left) / r.width) * 100;
    const before = spring.current.target;
    const next = Math.min(MAX, Math.max(MIN, resist(raw)));
    if ((before - 50) * (next - 50) < 0) sound.tick(); // crossed the centre: release
    spring.current.target = next;
  };
  const onUp = () => {
    spring.current.dragging = false;
    wrap.current?.classList.remove('is-dragging');
    set({ split: spring.current.target });
  };
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 4;
    if (e.key === 'ArrowLeft') spring.current.target = Math.max(MIN, spring.current.target - step);
    else if (e.key === 'ArrowRight') spring.current.target = Math.min(MAX, spring.current.target + step);
    else if (e.key === 'Home') spring.current.target = MIN;
    else if (e.key === 'End') spring.current.target = MAX;
    else return;
    e.preventDefault();
  };

  const nearCentre = Math.abs(pos - 50) < 3;

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && set({ hemiPanel: false });
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [set]);

  return (
    <section className="hemis" id="hemispheres" role="dialog" aria-modal="true" aria-label="Graphic design and motion design">
      <div className="hemis__head">
        <div>
          <p className="mono eyebrow">DOHN'S CORPUS CALLOSUM // 200 MILLION FIBRES // DRAG TO SHIFT</p>
          <h2 className="section-title">Two hemispheres. One Dohn.</h2>
        </div>
        <button className="hemis__close mono" onClick={() => set({ hemiPanel: false })} data-cursor="CLOSE">ESC ✕</button>
        <div className="chips" role="tablist" aria-label="Filter by world">
          <button role="tab" aria-selected={focus === 'all'} className={`chip ${focus === 'all' ? 'is-on' : ''}`} onClick={() => set({ focus: 'all' })}>
            All
          </button>
          {CLUSTERS.map((c) => (
            <button key={c.id} role="tab" aria-selected={focus === c.id} className={`chip ${focus === c.id ? 'is-on' : ''}`} onClick={() => set({ focus: c.id })}>
              <i style={{ background: c.palette[1] === '#FFFFFF' ? c.palette[0] : c.palette[1] }} />
              {c.short}
            </button>
          ))}
        </div>
      </div>

      <div className="seg mono" role="tablist" aria-label="Hemisphere">
        <button role="tab" aria-selected={mobileSide === 'graphic'} className={mobileSide === 'graphic' ? 'is-on' : ''} onClick={() => setMobileSide('graphic')}>
          GRAPHIC
        </button>
        <button role="tab" aria-selected={mobileSide === 'motion'} className={mobileSide === 'motion' ? 'is-on' : ''} onClick={() => setMobileSide('motion')}>
          MOTION
        </button>
        <span className="seg__pill" data-side={mobileSide} />
      </div>

      <div ref={wrap} className={`split ${nearCentre ? 'is-centre' : ''}`} data-mobile={mobileSide} style={{ ['--split' as string]: `${pos}%` }}>
        {/* LEFT: structure */}
        <div className="split__layer split__layer--left">
          <div className="split__label">
            <span className="mono">{COPY.split.left}</span>
            <span className="split__sub">{COPY.split.leftSub}</span>
          </div>
          <div className="grid-graphic">
            {items.g.map(({ work, cluster }) => (
              <button key={work.file} className="gcard" onClick={() => { set({ hemiPanel: false }); useStore.getState().fire(cluster.id); }} data-cursor="VIEW" style={{ ['--r' as string]: String(work.ratio ?? 1) }}>
                <SmartImage file={work.file} title={work.title} palette={cluster.palette} />
                <span className="gcard__meta">
                  <span className="gcard__title">{work.title}</span>
                  <span className="gcard__hex mono">
                    {cluster.palette.map((p) => (
                      <span key={p}>
                        <i style={{ background: p }} />
                        {p}
                      </span>
                    ))}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT: movement */}
        <div className="split__layer split__layer--right">
          <div className="split__label split__label--right">
            <span className="mono">{COPY.split.right}</span>
            <span className="split__sub">{COPY.split.rightSub}</span>
          </div>
          {items.m.length ? (
            <div className="grid-motion">
              {items.m.map(({ work, cluster }) => (
                <button key={work.file} className="mcard" onClick={() => { set({ hemiPanel: false }); useStore.getState().fire(cluster.id); }} data-cursor="PLAY" style={{ ['--r' as string]: String(work.ratio ?? 16 / 9) }}>
                  <SmartVideo file={work.file} poster={work.poster} title={work.title} palette={cluster.palette} />
                  <span className="mcard__meta">
                    <span className="gcard__title">{work.title}</span>
                    <span className="mono">{cluster.short.toUpperCase()}</span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="split__empty">{COPY.split.emptyMotion}</p>
          )}
        </div>

        {/* the nerve fibre */}
        <div
          ref={handle}
          className="split__handle"
          role="separator"
          aria-orientation="vertical"
          aria-label="Drag to balance structure and movement"
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={50}
          tabIndex={0}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
          data-cursor="DRAG"
        >
          <span className="split__fibre" />
          <span className="split__knob">
            <i>‹</i>
            <i>›</i>
          </span>
          <span className="split__centre mono">{COPY.split.center}</span>
        </div>
      </div>
    </section>
  );
}
