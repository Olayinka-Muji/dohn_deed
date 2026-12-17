import { create } from 'zustand';
import type { ThemeGroup } from './data/clusters';
import { byId } from './data/clusters';
import type { Mode } from './lib/themes';

export type Phase = 'boot' | 'cortex';
export type EntryChoice = 'funded' | 'exploring' | 'hype' | null;

interface Toast { id: number; text: string; tone: 'info' | 'alert' | 'welcome' }
interface Req<T> { v: T; n: number }

interface State {
  phase: Phase;
  /** visual-pathway arrival after the pupil dive */
  journey: 'pending' | 'running' | 'done';
  mode: Mode;
  group: ThemeGroup;
  hoverId: string | null;
  openId: string | null;
  focusId: string | null; // neuron the camera currently sits at
  visited: string[]; // Hebbian path
  highlighted: string[];
  focus: string; // split-screen filter
  split: number;
  splitReq: number;
  sound: boolean;
  toast: Toast | null;
  glitchAt: number;
  daydream: boolean;
  overstimAt: number;
  entryChoice: EntryChoice;
  visitorName: string;
  entryOpen: boolean;
  hemiShown: boolean;
  hemiOpen: boolean; // mid-session prompt
  hemiPanel: boolean; // corpus callosum split view
  mapOpen: boolean;
  atOverview: boolean;
  reducedMotion: boolean;

  /** requests the 3D brain listens to */
  fireReq: Req<string> | null; // travel + fire + open drawer
  spikeReq: Req<string> | null; // fire in place (no travel)
  lookReq: Req<{ x: number; y: number; z: number; dist: number; theta?: number; phi?: number }> | null;
  homeReq: number;

  set: (p: Partial<State>) => void;
  setPhase: (p: Phase) => void;
  toggleMode: () => void;
  setHover: (id: string | null) => void;
  openCluster: (id: string) => void;
  closeCluster: () => void;
  fire: (id: string) => void;
  spike: (id: string) => void;
  look: (x: number, y: number, z: number, dist: number, theta?: number, phi?: number) => void;
  home: () => void;
  requestSplit: (v: number) => void;
  toast$: (text: string, tone?: Toast['tone']) => void;
  glitch: () => void;
}

let seq = 0;

export const useStore = create<State>((set, get) => ({
  phase: 'boot',
  journey: 'pending',
  mode: 'dark',
  group: 'analytical',
  hoverId: null,
  openId: null,
  focusId: null,
  visited: [],
  highlighted: [],
  focus: 'all',
  split: 50,
  splitReq: 0,
  sound: false,
  toast: null,
  glitchAt: 0,
  daydream: false,
  overstimAt: 0,
  entryChoice: null,
  visitorName: (() => { try { return localStorage.getItem('dohn-visitor') ?? ''; } catch { return ''; } })(),
  entryOpen: false,
  hemiShown: false,
  hemiOpen: false,
  hemiPanel: false,
  mapOpen: false,
  atOverview: true,
  reducedMotion: typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  fireReq: null,
  spikeReq: null,
  lookReq: null,
  homeReq: 0,

  set: (p) => set(p),
  setPhase: (phase) => set({ phase }),
  toggleMode: () => set({ mode: get().mode === 'dark' ? 'light' : 'dark' }),
  setHover: (hoverId) => set({ hoverId }),
  openCluster: (id) => {
    const c = byId(id);
    set({ openId: id, group: c ? c.themeGroup : get().group });
  },
  closeCluster: () => set({ openId: null }),
  fire: (id) => {
    const c = byId(id);
    const visited = get().visited;
    const next = visited[visited.length - 1] === id ? visited : [...visited, id];
    set({ fireReq: { v: id, n: ++seq }, visited: next, group: c ? c.themeGroup : get().group, mapOpen: false, openId: null, entryOpen: false });
  },
  spike: (id) => set({ spikeReq: { v: id, n: ++seq } }),
  look: (x, y, z, dist, theta, phi) => set({ lookReq: { v: { x, y, z, dist, theta, phi }, n: ++seq } }),
  home: () => set({ homeReq: ++seq, focusId: null }),
  requestSplit: (split) => set({ split, splitReq: get().splitReq + 1 }),
  toast$: (text, tone = 'info') => set({ toast: { id: ++seq, text, tone } }),
  glitch: () => {
    if (get().reducedMotion) return;
    set({ glitchAt: performance.now() });
  },
}));

export const distinctVisited = (v: string[]) => new Set(v).size;
