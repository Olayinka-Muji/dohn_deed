import { useEffect, useRef, useState } from 'react';
import { asset } from '../config';
import { luminance } from '../lib/themes';

/* ------------------------------------------------------------------
 * SmartImage / SmartVideo
 * Load the real file from /public/assets/. If it isn't there yet, show
 * an art-directed placeholder in the cluster's palette with the exact
 * filename to drop in. Replace the file → it just works.
 * ------------------------------------------------------------------ */

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function Placeholder({ title, file, palette, kind = 'graphic', compact = false }: { title: string; file: string; palette: string[]; kind?: 'graphic' | 'motion'; compact?: boolean }) {
  const h = hash(title);
  const [a, b, c] = [palette[0], palette[1] ?? palette[0], palette[2] ?? palette[1] ?? palette[0]];
  // background: darkest swatch; ink: highest-contrast swatch against it
  const sorted = [a, b, c].slice().sort((x, y) => luminance(x) - luminance(y));
  const bg = sorted[0];
  const ink = sorted[2];
  const mid = sorted[1];
  const variant = h % 4;
  const rot = (h >> 3) % 360;
  return (
    <div className={`ph ph--v${variant} ${kind === 'motion' ? 'ph--motion' : ''} ${compact ? 'ph--compact' : ''}`} style={{ ['--ph-bg' as string]: bg, ['--ph-ink' as string]: ink, ['--ph-mid' as string]: mid, ['--ph-rot' as string]: `${rot}deg` }}>
      <div className="ph__art" aria-hidden>
        <i />
        <i />
        <i />
      </div>
      {!compact && (
        <div className="ph__meta">
          <span className="ph__title">{title}</span>
          <span className="ph__file mono">/assets/{file}</span>
        </div>
      )}
      {kind === 'motion' && <span className="ph__play mono">▶ PLAY</span>}
    </div>
  );
}

export function SmartImage({ file, title, palette, className = '', compact }: { file: string; title: string; palette: string[]; className?: string; compact?: boolean }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  if (failed) return <div className={`media ${className}`}><Placeholder title={title} file={file} palette={palette} compact={compact} /></div>;
  return (
    <div className={`media ${className} ${loaded ? 'is-loaded' : ''}`}>
      {!loaded && <Placeholder title={title} file={file} palette={palette} compact />}
      <img
        src={asset(file)}
        alt={title}
        loading="lazy"
        decoding="async"
        onLoad={(e) => {
          // some static hosts answer missing files with index.html → zero-size image
          if ((e.currentTarget as HTMLImageElement).naturalWidth < 2) setFailed(true);
          else setLoaded(true);
        }}
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export function SmartVideo({ file, poster, title, palette, className = '', withSound = false }: { file: string; poster?: string; title: string; palette: string[]; className?: string; withSound?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [unmuted, setUnmuted] = useState(false);
  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    if (!unmuted) { v.currentTime = 0; v.muted = false; v.play().catch(() => undefined); setUnmuted(true); }
    else { v.muted = true; setUnmuted(false); }
  };

  // only play while on screen (keeps 60fps elsewhere)
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => undefined);
        else v.pause();
      },
      { threshold: 0.2 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [failed]);

  if (failed) return <div className={`media ${className}`}><Placeholder title={title} file={file} palette={palette} kind="motion" /></div>;
  return (
    <div className={`media media--video ${className}`} data-cursor="PLAY">
      <video
        ref={ref}
        src={asset(file)}
        poster={poster ? asset(poster) : undefined}
        muted
        loop
        playsInline
        preload="metadata"
        onError={() => setFailed(true)}
        aria-label={title}
      />
      {withSound && (
        <button type="button" className="video-sound mono" onClick={(e) => { e.stopPropagation(); toggleSound(); }} aria-pressed={unmuted}>
          {unmuted ? '■ MUTE' : '▶ PLAY WITH SOUND'}
        </button>
      )}
    </div>
  );
}
