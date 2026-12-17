import { useEffect, useRef } from 'react';
import { useStore } from '../store';
import { byId } from '../data/clusters';
import { CHROME, applyTheme } from '../lib/themes';
import { CONFIG } from '../config';
import { COPY } from '../data/copy';

/* ------------------------------------------------------------------
 * useNeuroMechanics
 *  1. Dynamic theme resolver (hover → open → last visited → analytical)
 *  2. Predictive coding: cursor whips / aggressive scroll → Prediction Error
 *  3. TPN vs DMN: 5s idle → Daydream Mode, movement → back to task
 * ------------------------------------------------------------------ */
export function useNeuroMechanics() {
  const mode = useStore((s) => s.mode);
  const group = useStore((s) => s.group);
  const hoverId = useStore((s) => s.hoverId);
  const phase = useStore((s) => s.phase);
  const lastGlitch = useRef(0);

  // 1a. resolve the active brain region from hover (debounced so it doesn't flicker)
  useEffect(() => {
    const t = window.setTimeout(() => {
      const s = useStore.getState();
      const c = byId(hoverId) ?? byId(s.openId) ?? byId(s.visited[s.visited.length - 1]);
      if (c && c.themeGroup !== s.group) s.set({ group: c.themeGroup });
    }, hoverId ? 320 : 900);
    return () => window.clearTimeout(t);
  }, [hoverId]);

  // 1b. paint CSS variables
  useEffect(() => {
    applyTheme(CHROME[mode], mode); // site chrome stays blue/black/white; `group` still drives labels + brain
  }, [group, mode]);

  // 2 + 3. only once we're inside the cortex
  useEffect(() => {
    if (phase !== 'cortex') return;
    const st = useStore.getState;
    let idleTimer = 0;
    let lastX = 0, lastY = 0, lastT = 0, hot = 0;
    let wheelSum = 0, wheelT = performance.now();

    const fireError = () => {
      const now = performance.now();
      if (now - lastGlitch.current < CONFIG.mechanics.glitchCooldownMs) return;
      if (st().reducedMotion || st().openId) return;
      lastGlitch.current = now;
      st().glitch();
      st().toast$(COPY.hud.predictionError, 'alert');
    };

    const wake = () => {
      if (st().daydream) {
        st().set({ daydream: false });
        st().toast$(COPY.hud.back);
      }
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        const s = st();
        // don't daydream while the visitor is reading a drawer or a prompt
        if (s.openId || s.entryOpen || s.hemiOpen || s.hemiPanel || s.mapOpen || s.journey !== 'done') return;
        s.set({ daydream: true });
      }, CONFIG.mechanics.idleMs);
    };

    const onPointer = (e: PointerEvent) => {
      wake();
      if (e.pointerType !== 'mouse') return;
      const now = performance.now();
      const dt = now - lastT;
      if (dt > 0 && dt < 80) {
        const v = (Math.hypot(e.clientX - lastX, e.clientY - lastY) / dt) * 1000;
        hot = v > CONFIG.mechanics.pointerWhipPxPerSec ? hot + 1 : Math.max(0, hot - 1);
        if (hot >= 3) {
          hot = 0;
          fireError();
        }
      }
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;
    };

    // diving too hard (aggressive wheel / trackpad flick) = prediction error
    const onScroll = (e: WheelEvent) => {
      wake();
      const now = performance.now();
      if (now - wheelT > 140) { wheelSum = 0; wheelT = now; }
      wheelSum += Math.abs(e.deltaY);
      if (wheelSum > CONFIG.mechanics.scrollWhipPxPerSec * 0.5) { wheelSum = 0; fireError(); }
    };

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerdown', wake, { passive: true });
    window.addEventListener('keydown', wake);
    window.addEventListener('wheel', onScroll, { passive: true });
    window.addEventListener('touchstart', wake, { passive: true });
    wake();
    return () => {
      window.clearTimeout(idleTimer);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
      window.removeEventListener('wheel', onScroll);
      window.removeEventListener('touchstart', wake);
    };
  }, [phase]);
}
