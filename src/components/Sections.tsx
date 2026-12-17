import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { CLUSTERS } from '../data/clusters';
import { useStore } from '../store';
import { COPY } from '../data/copy';
import { CONFIG } from '../config';
import { THEME_LABELS } from '../lib/themes';
import { sound } from '../lib/sound';

/** CORTICAL MAP: every world in one list. Picking one fires the neuron and travels there. */
export function MapMenu() {
  const open = useStore((s) => s.mapOpen);
  const visited = useStore((s) => s.visited);
  const set = useStore((s) => s.set);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add('is-locked');
    if (ref.current && !useStore.getState().reducedMotion) {
      gsap.fromTo(ref.current, { clipPath: 'circle(0% at 100% 0%)' }, { clipPath: 'circle(150% at 100% 0%)', duration: 0.9, ease: 'expo.inOut' });
      gsap.fromTo(ref.current.querySelectorAll('.world'), { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, stagger: 0.045, ease: 'expo.out', delay: 0.25 });
    }
    const h = (e: KeyboardEvent) => e.key === 'Escape' && set({ mapOpen: false });
    window.addEventListener('keydown', h);
    return () => {
      window.removeEventListener('keydown', h);
      document.documentElement.classList.remove('is-locked');
    };
  }, [open, set]);

  if (!open) return null;
  return (
    <div ref={ref} className="map" role="dialog" aria-modal="true" aria-label="Cortical map">
      <div className="map__inner">
        <div className="map__head">
          <div>
            <p className="mono eyebrow">DOHN'S CORTICAL MAP // {CLUSTERS.length} HARMONIZED WORLDS</p>
            <h2 className="section-title">Every kind of work keeps its own room in Dohn's head.</h2>
          </div>
          <button className="drawer__close mono" onClick={() => set({ mapOpen: false })} data-cursor="CLOSE">ESC ✕</button>
        </div>
        <ol className="worlds__list">
          {CLUSTERS.map((c) => (
            <li key={c.id}>
              <button
                className={`world ${visited.includes(c.id) ? 'is-seen' : ''}`}
                onClick={() => useStore.getState().fire(c.id)}
                onPointerEnter={() => sound.tick()}
                data-cursor="FIRE"
                style={{ ['--c1' as string]: c.palette[0], ['--c2' as string]: c.palette[1], ['--c3' as string]: c.palette[2] }}
              >
                <span className="world__num mono">{String(c.index).padStart(2, '0')}</span>
                <span className="world__name">{c.name}</span>
                <span className="world__region mono">{c.region}</span>
                <span className="world__mode mono">{THEME_LABELS[c.themeGroup].dark} / {THEME_LABELS[c.themeGroup].light}</span>
                <span className="world__sw" aria-hidden>{c.palette.map((p) => <i key={p} style={{ background: p }} />)}</span>
                <span className="world__arrow" aria-hidden>→</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="map__foot">
          <button className="btn" onClick={() => set({ mapOpen: false, hemiPanel: true })} data-cursor="CROSS">CORPUS CALLOSUM // STRUCTURE × MOVEMENT</button>
          <button className="btn btn--solid" onClick={() => useStore.getState().fire('side-quests')} data-cursor="FIRE">ENTER DETOURS // COMMISSIONS →</button>
        </div>
        <section className="closing">
          <h2 className="closing__line">{COPY.closing.line} <span className="slashed" aria-label={`${COPY.closing.slashed}, crossed out`}>{COPY.closing.slashed}<span className="slashed__oops" aria-hidden>oops</span></span></h2>
          <p className="closing__sig">{COPY.closing.signature}</p>
        </section>
        <footer className="footer mono">
          <span>{COPY.closing.footer}</span>
          <a href={CONFIG.instagram.profileUrl} target="_blank" rel="noreferrer">IG // @{CONFIG.instagram.handle}</a>
        </footer>
      </div>
    </div>
  );
}
