import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CLUSTERS, byId, type Work, type Brand } from '../data/clusters';
import { useStore } from '../store';
import { COPY } from '../data/copy';
import { SmartImage, SmartVideo } from './Media';
import SideQuestCTA from './SideQuestCTA';
import { sound } from '../lib/sound';
import { STORIES, LENS_LABEL, type Lens } from '../data/stories';

/* ------------------------------------------------------------------
 * WORLD DRAWER
 * The works float in a vertical column. Pick one: it turns over and
 * opens into a reader with the full piece and what it's about.
 * ------------------------------------------------------------------ */
export default function CaseStudyModal() {
  const openId = useStore((s) => s.openId);
  const close = useStore((s) => s.closeCluster);
  const toast$ = useStore((s) => s.toast$);
  const reduced = useStore((s) => s.reducedMotion);
  const lens: Lens = useStore((s) => s.entryChoice) ?? 'exploring';
  const c = byId(openId);
  const [reading, setReading] = useState<number | null>(null);
  const [brand, setBrand] = useState<number | null>(null);
  const brandRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // open / close + focus + scroll lock
  useEffect(() => {
    if (!openId) return;
    lastFocus.current = document.activeElement as HTMLElement;
    setReading(null);
    setBrand(null);
    document.documentElement.classList.add('is-locked');
    if (panel.current && !reduced) gsap.fromTo(panel.current, { clipPath: 'circle(0% at 0% 50%)' }, { clipPath: 'circle(160% at 0% 50%)', duration: 1.0, ease: 'expo.out' });
    body.current?.scrollTo({ top: 0 });
    if (body.current && !reduced) {
      gsap.fromTo(body.current.querySelectorAll('.float-card, .brand-name'), { y: 60, opacity: 0, rotateX: -18 }, { y: 0, opacity: 1, rotateX: 0, duration: 1, stagger: 0.07, ease: 'expo.out', delay: 0.25 });
    }
    window.setTimeout(() => closeBtn.current?.focus(), 50);
    return () => {
      document.documentElement.classList.remove('is-locked');
      lastFocus.current?.focus?.();
    };
  }, [openId, reduced]);

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && reading === null && brand === null) close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openId, reading, brand, close]);

  if (!c) return null;
  const idx = CLUSTERS.findIndex((x) => x.id === c.id);
  const next = CLUSTERS[(idx + 1) % CLUSTERS.length];

  return (
    <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <button className="drawer__scrim" onClick={close} aria-label="Close" tabIndex={-1} />
      <div ref={panel} className="drawer__panel glass" style={{ ['--c1' as string]: c.palette[0], ['--c2' as string]: c.palette[1], ['--c3' as string]: c.palette[2] ?? c.palette[1] }}>
        <aside className="sidenote" aria-label="Dohn's side note">
          <span className="sidenote__pin" />
          <span className="sidenote__tag mono">DOHN'S SIDE NOTE</span>
          <p>{c.sideNote}</p>
        </aside>

        <header className="drawer__head">
          <div>
            <p className="mono eyebrow">
              {String(c.index).padStart(2, '0')} // DOHN'S {c.region.toUpperCase()} // {c.brands ? `${c.brands.length} ${c.brandNoun ?? 'BRANDS'}` : `${c.works.length} ${c.works.length === 1 ? 'PIECE' : 'PIECES'}`}
            </p>
            <h2 id="drawer-title">{c.name}</h2>
          </div>
          <button ref={closeBtn} className="drawer__close mono" onClick={close} data-cursor="CLOSE">
            ESC ✕
          </button>
        </header>

        <div ref={body} className="drawer__body">
          <div className="lens" role="radiogroup" aria-label="Read this world as">
            <span className="lens__label">Read as</span>
            {(Object.keys(LENS_LABEL) as Lens[]).map((l) => (
              <button key={l} role="radio" aria-checked={lens === l} className={`lens__btn ${lens === l ? 'is-on' : ''}`} onClick={() => { useStore.getState().set({ entryChoice: l }); sound.tick(); }}>
                {LENS_LABEL[l]}
              </button>
            ))}
          </div>
          <p className="stage__lead world-lead" key={lens}>{STORIES[c.id]?.[lens] ?? c.writeup}</p>

          {c.brands ? (
            <ul className="brand-list">
              {c.brands.map((b, i) => (
                <li key={b.name}>
                  <button
                    ref={(el) => { brandRefs.current[i] = el; }}
                    className="brand-name"
                    style={{ ['--b' as string]: b.color, ['--d' as string]: `${i * -1.7}s` }}
                    onClick={() => { setBrand(i); sound.connect(); }}
                    data-cursor="OPEN"
                    aria-label={`Open ${b.name}`}
                  >
                    <span className="brand-name__idx mono">{String(i + 1).padStart(2, '0')}</span>
                    <span className="brand-name__word">{b.name}</span>
                    <span className="brand-name__count mono">{b.works.length} {b.works.length === 1 ? 'PIECE' : 'PIECES'} ↗</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
          <div className="float-col">
            {c.works.map((w, i) => (
              <button
                key={w.file}
                ref={(el) => { cardRefs.current[i] = el; }}
                className={`float-card ${(w.ratio ?? 1) > 1.5 ? 'is-wide' : i % 2 ? 'is-right' : 'is-left'} ${reading === i ? 'is-reading' : ''}`}
                style={{ ['--r' as string]: String(w.ratio ?? 1), ['--d' as string]: `${(i % 5) * -1.3}s` }}
                onClick={() => { setReading(i); sound.connect(); }}
                data-cursor="OPEN"
                aria-label={`Open ${w.title}`}
              >
                <span className="float-card__inner">
                  {w.kind === 'motion' ? <SmartVideo file={w.file} poster={w.poster} title={w.title} palette={c.palette} /> : <SmartImage file={w.file} title={w.title} palette={c.palette} />}
                </span>
                <span className="float-card__label">
                  <span className="mono">{String(i + 1).padStart(2, '0')}</span> {w.title}
                </span>
              </button>
            ))}
          </div>
          )}

          {c.id === 'side-quests' && <SideQuestCTA />}

          <footer className="drawer__foot">
            <button className="btn" onClick={() => { toast$(COPY.hud.seenWorkings); useStore.getState().fire(next.id); }} data-cursor="NEXT">
              FIRE NEXT NEURON // {next.short} →
            </button>
          </footer>
        </div>
      </div>

      {c.brands && brand !== null && (
        <BrandView
          brands={c.brands}
          worldName={c.name}
          index={brand}
          palette={c.palette}
          from={brandRefs.current[brand]}
          onIndex={setBrand}
          onClose={() => setBrand(null)}
          reduced={reduced}
        />
      )}

      {reading !== null && (
        <WorkReader
          works={c.works}
          index={reading}
          palette={c.palette}
          worldName={c.name}
          from={cardRefs.current[reading]}
          onIndex={setReading}
          onClose={() => setReading(null)}
          reduced={reduced}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------
 * The reader: the picked card turns away, and the piece turns back in
 * at full size with its story beside it. ← → to move, Esc to close.
 * ------------------------------------------------------------------ */
function WorkReader({ works, index, palette, worldName, from, onIndex, onClose, reduced }: {
  works: Work[]; index: number; palette: string[]; worldName: string; from: HTMLElement | null;
  onIndex: (i: number) => void; onClose: () => void; reduced: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const w = works[index];

  // turn + open from the card's position
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    gsap.fromTo(scrim.current, { opacity: 0 }, { opacity: 1, duration: 0.5 });
    if (reduced || !from) {
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.3 });
      return;
    }
    const a = from.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    const dx = a.left + a.width / 2 - (b.left + b.width / 2);
    const dy = a.top + a.height / 2 - (b.top + b.height / 2);
    gsap.to(from, { rotateY: 90, opacity: 0, duration: 0.35, ease: 'power2.in' });
    gsap.fromTo(
      el,
      { x: dx, y: dy, scale: Math.min(a.width / b.width, a.height / b.height), rotateY: -90, opacity: 0.6 },
      { x: 0, y: 0, scale: 1, rotateY: 0, opacity: 1, duration: 0.9, ease: 'expo.out', delay: 0.3 },
    );
    gsap.fromTo(el.querySelectorAll('[data-read]'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.07, ease: 'expo.out', delay: 0.75 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shut = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const el = box.current;
    const done = () => {
      gsap.to('.float-card', { rotateY: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
      onClose();
    };
    if (reduced || !el || !from) return done();
    const a = from.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    gsap.to(scrim.current, { opacity: 0, duration: 0.45 });
    gsap.to(el, {
      x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2),
      scale: Math.min(a.width / b.width, a.height / b.height), rotateY: 90, opacity: 0, duration: 0.5, ease: 'power3.in', onComplete: done,
    });
  }, [from, onClose, reduced]);

  const go = useCallback((d: number) => {
    const n = (index + d + works.length) % works.length;
    const el = box.current;
    sound.tick();
    if (!el || reduced) return onIndex(n);
    gsap.to(el.querySelector('.reader__media'), { rotateY: d * -70, opacity: 0, duration: 0.22, ease: 'power2.in', onComplete: () => {
      onIndex(n);
      gsap.fromTo(el.querySelector('.reader__media'), { rotateY: d * 70, opacity: 0 }, { rotateY: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
      gsap.fromTo(el.querySelectorAll('[data-read]'), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'expo.out' });
    } });
  }, [index, works.length, onIndex, reduced]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); shut(); }
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [shut, go]);

  return (
    <div className="reader" role="dialog" aria-modal="true" aria-label={w.title}>
      <button ref={scrim} className="reader__scrim" onClick={shut} aria-label="Close piece" tabIndex={-1} />
      <div ref={box} className={`reader__box ${(w.ratio ?? 1) > 1.6 ? 'is-wide' : ''}`}>
        <div className="reader__media" style={{ ['--r' as string]: String(w.ratio ?? 1) }}>
          {w.kind === 'motion' ? <SmartVideo key={w.file} file={w.file} poster={w.poster} title={w.title} palette={palette} withSound={!!w.audio} /> : <SmartImage file={w.file} title={w.title} palette={palette} />}
        </div>
        <div className="reader__text">
          <p className="mono eyebrow" data-read>{worldName.toUpperCase()} // {String(index + 1).padStart(2, '0')} OF {String(works.length).padStart(2, '0')}</p>
          <h3 data-read>{w.title}</h3>
          <p className="reader__detail" data-read>{w.detail}</p>
          <div className="reader__nav" data-read>
            <button className="btn" onClick={() => go(-1)} aria-label="Previous piece">←</button>
            <button className="btn" onClick={() => go(1)} aria-label="Next piece">→</button>
            <button className="btn btn--solid" onClick={shut} data-cursor="CLOSE">Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
 * Brand view: the name turns open into everything made for that
 * brand, stacked: primary logo, variations, applications, motion.
 * ← → move between brands, Esc closes.
 * ------------------------------------------------------------------ */
function BrandView({ brands, worldName, index, palette, from, onIndex, onClose, reduced }: {
  brands: Brand[]; worldName: string; index: number; palette: string[]; from: HTMLElement | null;
  onIndex: (i: number) => void; onClose: () => void; reduced: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const b = brands[index];
  // portrait sets (flyers, posters) float like the other worlds; logos stay stacked
  const floating = b.works.every((w) => (w.ratio ?? 1) < 1.2);
  const [reading, setReading] = useState<number | null>(null);
  const readingRef = useRef<number | null>(null);
  readingRef.current = reading;
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    gsap.fromTo(scrim.current, { opacity: 0 }, { opacity: 1, duration: 0.5 });
    if (reduced || !from) { gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.3 }); return; }
    const a = from.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    gsap.to(from, { rotateX: 90, opacity: 0, duration: 0.35, ease: 'power2.in' });
    gsap.fromTo(el,
      { x: a.left + a.width / 2 - (r.left + r.width / 2), y: a.top + a.height / 2 - (r.top + r.height / 2), scaleX: a.width / r.width, scaleY: a.height / r.height, rotateX: -80, opacity: 0.5 },
      { x: 0, y: 0, scaleX: 1, scaleY: 1, rotateX: 0, opacity: 1, duration: 0.95, ease: 'expo.out', delay: 0.28 });
    gsap.fromTo(el.querySelectorAll('[data-read]'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'expo.out', delay: 0.7 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shut = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const el = box.current;
    const done = () => { gsap.to('.brand-name', { rotateX: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }); onClose(); };
    if (reduced || !el || !from) return done();
    const a = from.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    gsap.to(scrim.current, { opacity: 0, duration: 0.45 });
    gsap.to(el, { x: a.left + a.width / 2 - (r.left + r.width / 2), y: a.top + a.height / 2 - (r.top + r.height / 2), scaleX: a.width / r.width, scaleY: a.height / r.height, rotateX: 80, opacity: 0, duration: 0.5, ease: 'power3.in', onComplete: done });
  }, [from, onClose, reduced]);

  const go = useCallback((d: number) => {
    const n = (index + d + brands.length) % brands.length;
    const el = box.current;
    sound.tick();
    if (!el || reduced) return onIndex(n);
    gsap.to(el.querySelector('.brandview__inner'), { rotateY: d * -60, opacity: 0, duration: 0.24, ease: 'power2.in', onComplete: () => {
      setReading(null);
      onIndex(n);
      el.scrollTo({ top: 0 });
      gsap.fromTo(el.querySelector('.brandview__inner'), { rotateY: d * 60, opacity: 0 }, { rotateY: 0, opacity: 1, duration: 0.55, ease: 'expo.out' });
    } });
  }, [index, brands.length, onIndex, reduced]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (readingRef.current !== null) return; // the piece reader on top handles keys
      if (e.key === 'Escape') { e.stopPropagation(); shut(); }
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [shut, go]);

  return (
    <div className="reader brandview" role="dialog" aria-modal="true" aria-label={b.name}>
      <button ref={scrim} className="reader__scrim" onClick={shut} aria-label="Close brand" tabIndex={-1} />
      <div ref={box} className="brandview__box" style={{ ['--b' as string]: b.color }}>
        <div className="brandview__bar">
          <span className="mono">{worldName.toUpperCase()} // {String(index + 1).padStart(2, '0')} OF {String(brands.length).padStart(2, '0')}</span>
          <span className="brandview__nav">
            <button className="btn" onClick={() => go(-1)} aria-label="Previous brand">←</button>
            <button className="btn" onClick={() => go(1)} aria-label="Next brand">→</button>
            <button className="btn btn--solid" onClick={shut} data-cursor="CLOSE">Close</button>
          </span>
        </div>
        <div className="brandview__inner" key={b.name}>
          <header className="brandview__head">
            <h3 data-read>{b.name}</h3>
            <p className="brandview__what" data-read>{b.what}</p>
            <p className="brandview__about" data-read>{b.about}</p>
          </header>
          {floating ? (
            <div className="float-col brandview__float">
              {b.works.map((w, i) => (
                <button
                  key={w.file}
                  ref={(el) => { cardRefs.current[i] = el; }}
                  className={`float-card ${i % 2 ? 'is-right' : 'is-left'}`}
                  style={{ ['--r' as string]: String(w.ratio ?? 1), ['--d' as string]: `${(i % 5) * -1.3}s` }}
                  onClick={() => { setReading(i); sound.connect(); }}
                  data-cursor="OPEN"
                  data-read
                  aria-label={`Open ${w.title}`}
                >
                  <span className="float-card__inner">
                    {w.kind === 'motion' ? <SmartVideo file={w.file} poster={w.poster} title={w.title} palette={palette} /> : <SmartImage file={w.file} title={w.title} palette={palette} />}
                  </span>
                  <span className="float-card__label">
                    <span className="mono">{String(i + 1).padStart(2, '0')}</span> {w.title}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <>
          {b.works.map((w, i) => (
              <figure className="brandview__piece" key={w.file} data-read>
                <div className="brandview__media" style={{ ['--r' as string]: String(w.ratio ?? 1) }}>
                  {w.kind === 'motion' ? <SmartVideo file={w.file} poster={w.poster} title={w.title} palette={palette} /> : <SmartImage file={w.file} title={w.title} palette={palette} />}
                </div>
                <figcaption>
                  <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                  <strong>{w.title}</strong>
                  <span>{w.detail}</span>
                </figcaption>
              </figure>
            ))}
            </>
          )}
        </div>
      </div>
      {reading !== null && (
        <WorkReader
          works={b.works}
          index={reading}
          palette={palette}
          worldName={b.name}
          from={cardRefs.current[reading]}
          onIndex={setReading}
          onClose={() => setReading(null)}
          reduced={reduced}
        />
      )}
    </div>
  );
}
