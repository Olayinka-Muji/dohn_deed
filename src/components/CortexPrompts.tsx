import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useStore, distinctVisited } from '../store';
import { COPY } from '../data/copy';
import { CLUSTERS } from '../data/clusters';
import { CONFIG } from '../config';
import { sound } from '../lib/sound';

function useEscape(active: boolean, fn: () => void) {
  useEffect(() => {
    if (!active) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && fn();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [active, fn]);
}

/* ------------------------------------------------------------------
 * PROMPT 01: ENTRY CALIBRATION
 * ------------------------------------------------------------------ */
export function EntryPrompt() {
  const open = useStore((s) => s.entryOpen);
  const journey = useStore((s) => s.journey);
  const name = useStore((s) => s.visitorName);
  const set = useStore((s) => s.set);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // appears once the signal has reached the cortex
    if (journey !== 'done') return;
    const t = window.setTimeout(() => {
      if (!useStore.getState().entryChoice) set({ entryOpen: true });
    }, 1100);
    return () => window.clearTimeout(t);
  }, [set, journey]);

  useEffect(() => {
    if (open && ref.current) gsap.fromTo(ref.current, { y: 30, opacity: 0, scale: 0.98 }, { y: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'expo.out' });
  }, [open]);

  // the gate: no close, no Escape. Picking a route is the only way in.
  useEffect(() => {
    if (open) window.setTimeout(() => ref.current?.querySelector<HTMLInputElement>('.inline-name__input')?.focus(), 500);
  }, [open]);

  const choose = (id: 'funded' | 'exploring' | 'hype') => {
    const s = useStore.getState();
    sound.connect();
    set({ entryChoice: id, entryOpen: false });
    try { localStorage.setItem('dohn-visitor', useStore.getState().visitorName); } catch { /* storage blocked: fine */ }
    // a welcome in the voice of the route they picked
    const n = useStore.getState().visitorName.trim();
    const welcome = {
      funded: n ? `Welcome on board, ${n}.` : 'Welcome on board.',
      exploring: n ? `You've been granted access, ${n} the Explorer.` : "You've been granted access, Explorer.",
      hype: n ? `${n}, your doubts are about to get a show.` : 'Your doubts are about to get a show.',
    }[id];
    window.setTimeout(() => useStore.getState().toast$(welcome, 'welcome'), id === 'hype' ? 2600 : 1400);
    if (id === 'funded') {
      s.set({ highlighted: ['marks', 'web3'], group: 'analytical' });
      s.look(-0.5, 0.13, 0.47, 2.3, -1.2, 1.2);
      CLUSTERS.filter((c) => c.id === 'marks' || c.id === 'web3').forEach((c, i) => window.setTimeout(() => useStore.getState().spike(c.id), 900 + i * 350));
      s.toast$(COPY.hud.following);
    }
    if (id === 'exploring') {
      s.set({ mode: 'dark', group: 'highVoltage' });
      s.requestSplit(35);
      s.look(0.45, -0.2, -0.32, 2.1, 1.95, 1.4);
      s.toast$(COPY.hud.easy);
    }
    if (id === 'hype') {
      s.glitch();
      s.toast$(COPY.entry.hypeResponse, 'alert');
      // quick highlight preview: fire every cluster in sequence
      CLUSTERS.forEach((c, i) => {
        window.setTimeout(() => {
          useStore.getState().set({ highlighted: [c.id] });
          useStore.getState().spike(c.id);
          sound.tick();
        }, 450 + i * 230);
      });
      window.setTimeout(() => useStore.getState().set({ highlighted: [] }), 450 + CLUSTERS.length * 230 + 300);
    }
  };

  if (!open) return null;
  return (
    <div className="prompt prompt--entry" role="dialog" aria-modal="true" aria-labelledby="entry-h">
      <div ref={ref} className="prompt__card glass">
        <p className="mono prompt__tag">CALIBRATION // 01</p>
        <h2 id="entry-h">
          You're inside Dohn's cortex,{' '}
          <span className={`inline-name ${name ? 'has-text' : ''}`}>
            {/* the mirror sizes the blank and carries the blinking caret */}
            <span className="inline-name__mirror" aria-hidden>
              <span className="inline-name__text">{name}</span>
              <i className="inline-name__caret" />
            </span>
            <input
              className="inline-name__input"
              type="text"
              size={1}
              value={name}
              maxLength={24}
              autoComplete="given-name"
              spellCheck={false}
              aria-label="Your name"
              onChange={(e) => {
                const v = e.target.value.replace(/\s+/g, ' ').replace(/^\s/, '');
                set({ visitorName: v ? v[0].toUpperCase() + v.slice(1) : '' });
              }}
              onKeyDown={(e) => { if (e.key === 'Enter') ref.current?.querySelector<HTMLButtonElement>('.choice')?.focus(); }}
            />
          </span>
          . What deed are we getting Dohn today?
        </h2>
        <p className="prompt__gate">Type your name in the blank, then pick one to enter. Your answer shapes how Dohn's brain talks to you.</p>
        <div className="prompt__choices">
          {COPY.entry.choices.map((c) => (
            <button key={c.id} className={`choice choice--${c.id}`} onClick={() => choose(c.id as 'funded' | 'exploring' | 'hype')} data-cursor="PICK">
              <span className="mono choice__tag">{c.tag}</span>
              <span className="choice__label">{c.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
 * PROMPT 02: MID-SESSION HEMISPHERE CHECK (after 3 clusters)
 * ------------------------------------------------------------------ */
export function HemispherePrompt() {
  const visited = useStore((s) => s.visited);
  const openId = useStore((s) => s.openId);
  const hemiShown = useStore((s) => s.hemiShown);
  const hemiOpen = useStore((s) => s.hemiOpen);
  const set = useStore((s) => s.set);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hemiShown || openId) return;
    if (distinctVisited(visited) >= CONFIG.mechanics.hemispherePromptAfter) {
      const t = window.setTimeout(() => set({ hemiOpen: true, hemiShown: true }), 700);
      return () => window.clearTimeout(t);
    }
  }, [visited, openId, hemiShown, set]);

  useEffect(() => {
    if (hemiOpen && ref.current) gsap.fromTo(ref.current, { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: 'expo.out' });
  }, [hemiOpen]);

  const close = () => set({ hemiOpen: false });
  useEscape(hemiOpen, close);

  if (!hemiOpen) return null;
  return (
    <div className="prompt prompt--hemi" role="dialog" aria-labelledby="hemi-h">
      <div ref={ref} className="prompt__card glass">
        <button className="prompt__close mono" onClick={close} aria-label="Dismiss">
          ✕
        </button>
        <p className="mono prompt__tag">CALIBRATION // 02</p>
        <h2 id="hemi-h">{COPY.hemisphere.headline}</h2>
        <div className="prompt__choices prompt__choices--row">
          {COPY.hemisphere.choices.map((c) => (
            <button
              key={c.id}
              className="choice choice--compact"
              data-cursor="PICK"
              onClick={() => {
                const s = useStore.getState();
                s.requestSplit(c.split);
                s.toast$(COPY.hud.perspective);
                sound.connect();
                set({ hemiOpen: false, hemiPanel: true });
              }}
            >
              <span className="choice__label">{c.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
