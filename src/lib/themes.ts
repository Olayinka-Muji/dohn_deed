import type { ThemeGroup } from '../data/clusters';

export type Mode = 'dark' | 'light';

export interface Palette {
  bg: string; // canvas
  bg2: string; // raised surface
  fg: string; // primary text
  muted: string; // secondary text
  line: string; // hairlines
  pulse: string; // neural signal colour
  accent: string; // myelin / highlight
  glass: string; // frosted panel fill (rgba)
  glassLine: string;
}

export const THEME_LABELS: Record<ThemeGroup, Record<Mode, string>> = {
  analytical: { dark: 'SUBCONSCIOUS', light: 'CLARITY' },
  narrative: { dark: 'REM', light: 'LUCID' },
  highVoltage: { dark: 'NOCTURNAL', light: 'DOPAMINE' },
};

/** The site itself: blue, black and white. (The brain keeps its own neural colours in THEMES below.) */
export const CHROME: Record<Mode, Palette> = {
  dark: { bg: '#04060B', bg2: '#0B0F1A', fg: '#F7F9FC', muted: '#8B93A7', line: 'rgba(255,255,255,0.08)', pulse: '#3B7BFF', accent: '#2F6BFF', glass: 'rgba(8,12,22,0.62)', glassLine: 'rgba(255,255,255,0.10)' },
  light: { bg: '#FFFFFF', bg2: '#F3F6FB', fg: '#04060B', muted: '#5A6275', line: 'rgba(4,6,11,0.08)', pulse: '#1648E8', accent: '#1648E8', glass: 'rgba(255,255,255,0.72)', glassLine: 'rgba(4,6,11,0.08)' },
};

/** Neural colours per brain region: these drive the nerves, signals and cortex only. */
export const THEMES: Record<ThemeGroup, Record<Mode, Palette>> = {
  analytical: {
    dark: { bg: '#090A0F', bg2: '#11131B', fg: '#F2F4F8', muted: '#8A90A2', line: 'rgba(255,255,255,0.08)', pulse: '#38BDF8', accent: '#F5B700', glass: 'rgba(18,20,30,0.55)', glassLine: 'rgba(255,255,255,0.10)' },
    light: { bg: '#F6F7F9', bg2: '#FFFFFF', fg: '#0B0D14', muted: '#5B6275', line: 'rgba(10,13,20,0.08)', pulse: '#1648E8', accent: '#E11D48', glass: 'rgba(255,255,255,0.62)', glassLine: 'rgba(10,13,20,0.08)' },
  },
  narrative: {
    dark: { bg: '#0C0A0A', bg2: '#161212', fg: '#F6F0E6', muted: '#9B9086', line: 'rgba(255,240,220,0.08)', pulse: '#F4D03F', accent: '#E74C3C', glass: 'rgba(26,20,18,0.55)', glassLine: 'rgba(255,240,220,0.10)' },
    light: { bg: '#F6F2EA', bg2: '#FFFCF6', fg: '#16120E', muted: '#6E655A', line: 'rgba(22,18,14,0.08)', pulse: '#1B1464', accent: '#E74C3C', glass: 'rgba(255,252,246,0.62)', glassLine: 'rgba(22,18,14,0.08)' },
  },
  highVoltage: {
    dark: { bg: '#0B0C10', bg2: '#13141C', fg: '#EEF6FF', muted: '#8C93A8', line: 'rgba(200,240,255,0.08)', pulse: '#00F0FF', accent: '#B36BDB', glass: 'rgba(16,16,26,0.55)', glassLine: 'rgba(200,240,255,0.10)' },
    light: { bg: '#F5F2FB', bg2: '#FFFFFF', fg: '#120E1C', muted: '#625C75', line: 'rgba(18,14,28,0.08)', pulse: '#7C3AED', accent: '#0891B2', glass: 'rgba(255,255,255,0.62)', glassLine: 'rgba(18,14,28,0.08)' },
  },
};

export function applyTheme(p: Palette, mode: Mode) {
  const r = document.documentElement.style;
  r.setProperty('--bg', p.bg);
  r.setProperty('--bg2', p.bg2);
  r.setProperty('--fg', p.fg);
  r.setProperty('--muted', p.muted);
  r.setProperty('--line', p.line);
  r.setProperty('--pulse', p.pulse);
  r.setProperty('--accent', p.accent);
  r.setProperty('--glass', p.glass);
  r.setProperty('--glass-line', p.glassLine);
  document.documentElement.dataset.mode = mode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', p.bg);
}

/** hex → [r,g,b] */
export function hexRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** perceived luminance 0..1 */
export function luminance(hex: string) {
  const [r, g, b] = hexRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}
