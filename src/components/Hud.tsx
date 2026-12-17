import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { COPY } from '../data/copy';

/** One HUD line at a time. Never stacks. */
export function HudToast() {
  const toast = useStore((s) => s.toast);
  const [shown, setShown] = useState<typeof toast>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!toast) return;
    setShown(toast);
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), toast.tone === 'alert' ? 3400 : toast.tone === 'welcome' ? 4200 : 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  return (
    <div className={`hud-toast mono ${visible ? 'is-visible' : ''} ${shown?.tone === 'alert' ? 'is-alert' : ''} ${shown?.tone === 'welcome' ? 'is-welcome' : ''}`} role="status" aria-live="polite">
      <span className="hud-toast__pip" />
      {shown?.text}
    </div>
  );
}

export function DaydreamBanner() {
  const daydream = useStore((s) => s.daydream);
  return (
    <div className={`daydream-banner mono ${daydream ? 'is-visible' : ''}`} aria-hidden={!daydream}>
      {COPY.hud.daydream}
    </div>
  );
}
