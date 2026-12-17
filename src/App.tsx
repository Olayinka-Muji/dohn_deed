import { lazy, Suspense, useEffect, useState } from 'react';
import { useStore } from './store';
import { useNeuroMechanics } from './hooks/useNeuroMechanics';
import TopBar from './components/TopBar';
import Cursor from './components/Cursor';
import { HudToast, DaydreamBanner } from './components/Hud';
import CorpusCallosumDivider from './components/CorpusCallosumDivider';
import CaseStudyModal from './components/CaseStudyModal';
import { EntryPrompt, HemispherePrompt } from './components/CortexPrompts';
import { MapMenu } from './components/Sections';
import DaydreamLayer from './components/DaydreamLayer';
import { COPY } from './data/copy';

// The intro portrait and the brain both run on Three.js, loaded on demand.
const BootSequence = lazy(() => import('./components/BootSequence'));
const Brain3D = lazy(() => import('./components/Brain3D'));

export default function App() {
  useNeuroMechanics();
  const phase = useStore((s) => s.phase);
  const glitchAt = useStore((s) => s.glitchAt);
  const overstimAt = useStore((s) => s.overstimAt);
  const daydream = useStore((s) => s.daydream);
  const hemiPanel = useStore((s) => s.hemiPanel);
  const entryChoice = useStore((s) => s.entryChoice);
  const journey = useStore((s) => s.journey);
  // until a route is chosen, the brain is locked behind the calibration question
  const gated = phase === 'cortex' && !entryChoice;
  const set = useStore((s) => s.set);
  const [glitching, setGlitching] = useState(false);
  const [overstim, setOverstim] = useState(false);

  // ?skip jumps straight into the brain (handy while building)
  useEffect(() => {
    if (new URLSearchParams(location.search).has('skip')) set({ phase: 'cortex', journey: 'done' });
  }, [set]);

  useEffect(() => {
    document.documentElement.classList.add('is-app');
    if (phase === 'cortex') useStore.getState().toast$(COPY.hud.in);
  }, [phase]);

  useEffect(() => {
    document.documentElement.classList.toggle('is-gated', gated);
    document.querySelector('.cortex')?.toggleAttribute('inert', gated && journey === 'done');
  }, [gated, journey]);

  useEffect(() => {
    if (!glitchAt) return;
    setGlitching(true);
    const t = window.setTimeout(() => setGlitching(false), 260);
    return () => window.clearTimeout(t);
  }, [glitchAt]);

  useEffect(() => {
    if (!overstimAt) return;
    setOverstim(true);
    const t = window.setTimeout(() => setOverstim(false), 2800);
    return () => window.clearTimeout(t);
  }, [overstimAt]);

  return (
    <>
      <Cursor />
      <TopBar />
      {phase === 'boot' && (
        <Suspense fallback={<div className="boot" />}>
          <BootSequence />
        </Suspense>
      )}
      {phase === 'cortex' && (
        <>
          <main className={`cortex ${glitching ? 'is-glitch' : ''} ${overstim ? 'is-overstim' : ''} ${daydream ? 'is-daydream' : ''}`}>
            <Suspense fallback={<div className="brain" />}>
              <Brain3D />
            </Suspense>
          </main>
          {hemiPanel && <CorpusCallosumDivider />}
          <EntryPrompt />
          <HemispherePrompt />
          <CaseStudyModal />
          <MapMenu />
          <DaydreamLayer />
          <DaydreamBanner />
        </>
      )}
      <HudToast />
    </>
  );
}
