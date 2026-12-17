import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { COPY } from '../data/copy';
import { THEME_LABELS } from '../lib/themes';

/** The mark cycles through Dohn's names every 3s, in italic serif. */
function NameMark() {
  const names = COPY.markNames;
  const [i, setI] = useState(0);
  useEffect(() => {
    if (useStore.getState().reducedMotion) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % names.length), 3000);
    return () => window.clearInterval(t);
  }, [names.length]);
  return (
    <span className="namemark" aria-label={names.join(', ')}>
      {names.map((n, k) => (
        <span key={n} className={`namemark__w ${k === i ? 'is-on' : ''}`} aria-hidden>
          {n.split('').map((ch, j) => <span key={j} style={{ transitionDelay: `${j * 45}ms` }}>{ch}</span>)}
        </span>
      ))}
    </span>
  );
}

export default function TopBar() {
  const mode = useStore((s) => s.mode);
  const group = useStore((s) => s.group);
  const toggleMode = useStore((s) => s.toggleMode);
  const set = useStore((s) => s.set);
  const phase = useStore((s) => s.phase);
  const labels = THEME_LABELS[group];

  return (
    <header className={`topbar ${phase === 'boot' ? 'is-boot' : ''}`}>
      <button className="topbar__mark" onClick={() => useStore.getState().home()} aria-label="Back to the whole brain" data-cursor="HOME">
        <span className="topbar__dot" />
        <NameMark />
      </button>

      <div className="topbar__right">
        {phase === 'cortex' && (
          <button className="map-btn mono" onClick={() => set({ mapOpen: !useStore.getState().mapOpen })} data-cursor="MAP" aria-label="Open the cortical map">
            <span className="map-btn__ico" aria-hidden><i /><i /><i /></span>MAP
          </button>
        )}
        {phase === 'cortex' && (
          <button
            className="theme-switch"
            onClick={toggleMode}
            role="switch"
            aria-checked={mode === 'light'}
            aria-label={`Theme: ${mode === 'dark' ? labels.dark : labels.light}. Switch to ${mode === 'dark' ? labels.light : labels.dark}`}
            data-cursor="SWITCH"
          >
            <span className={`theme-switch__label mono ${mode === 'dark' ? 'is-on' : ''}`} key={`d-${labels.dark}`}>
              {labels.dark}
            </span>
            <span className="theme-switch__track" data-mode={mode}>
              <span className="theme-switch__knob" />
            </span>
            <span className={`theme-switch__label mono ${mode === 'light' ? 'is-on' : ''}`} key={`l-${labels.light}`}>
              {labels.light}
            </span>
          </button>
        )}
      </div>
    </header>
  );
}
