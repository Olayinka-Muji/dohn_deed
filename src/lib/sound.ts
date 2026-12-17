/* ------------------------------------------------------------------
 * WEB AUDIO SOUNDSCAPE (ChatGPT drop-in spec §2)
 * One shared AudioContext → master gain → compressor → destination.
 * Zero audio files. OFF by default; only starts after a user gesture.
 * ------------------------------------------------------------------ */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambient: { oscs: OscillatorNode[]; lfo: OscillatorNode; gain: GainNode } | null = null;
  private enabled = false;
  private lastTick = 0;

  private ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    const master = ctx.createGain();
    master.gain.value = 1;
    master.connect(comp).connect(ctx.destination);
    this.ctx = ctx;
    this.master = master;
    return ctx;
  }

  get on() {
    return this.enabled;
  }

  async enable() {
    const ctx = this.ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') await ctx.resume();
    this.enabled = true;
    this.startAmbient();
  }

  disable() {
    this.enabled = false;
    this.stopAmbient();
    const ctx = this.ctx;
    if (ctx) window.setTimeout(() => !this.enabled && ctx.state === 'running' && ctx.suspend(), 900);
  }

  /** Ambient bed: sines 55 + 82.4 Hz → LP 180 Hz, 0.006 each, LFO ~0.1 Hz, 1.5s fade in */
  private startAmbient() {
    const ctx = this.ctx!;
    if (this.ambient) return;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 180;
    gain.connect(lp).connect(this.master!);
    const oscs = [55, 82.4].map((f) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = 0.006;
      o.connect(g).connect(gain);
      o.start();
      return o;
    });
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.08 + Math.random() * 0.04;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.35;
    lfo.connect(lfoGain).connect(gain.gain);
    lfo.start();
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(1, t + 1.5);
    this.ambient = { oscs, lfo, gain };
  }

  private stopAmbient() {
    const a = this.ambient;
    const ctx = this.ctx;
    if (!a || !ctx) return;
    const t = ctx.currentTime;
    a.gain.gain.cancelScheduledValues(t);
    a.gain.gain.setValueAtTime(a.gain.gain.value, t);
    a.gain.gain.linearRampToValueAtTime(0, t + 0.8);
    window.setTimeout(() => {
      a.oscs.forEach((o) => o.stop());
      a.lfo.stop();
      a.gain.disconnect();
    }, 900);
    this.ambient = null;
  }

  private tone(o: { type: OscillatorType; f0: number; f1?: number; dur: number; gain: number; attack: number; release: number; delay?: number }) {
    const ctx = this.ctx;
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime + (o.delay ?? 0);
    const osc = ctx.createOscillator();
    osc.type = o.type;
    osc.frequency.setValueAtTime(o.f0, t);
    if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.gain, t + o.attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.attack + o.release);
    osc.connect(g).connect(this.master!);
    osc.start(t);
    osc.stop(t + o.attack + o.release + 0.05);
  }

  /** Hover tick: sine 880 Hz, 35ms, gain .018, 3ms/32ms, 120ms cooldown */
  tick() {
    const now = performance.now();
    if (now - this.lastTick < 120) return;
    this.lastTick = now;
    this.tone({ type: 'sine', f0: 880, dur: 0.035, gain: 0.018, attack: 0.003, release: 0.032 });
  }

  /** Newton impact: sine sweep 55→35 Hz over 450ms (gain .10) + 1200 Hz glint */
  impact() {
    this.tone({ type: 'sine', f0: 55, f1: 35, dur: 0.45, gain: 0.1, attack: 0.012, release: 0.4 });
    this.tone({ type: 'sine', f0: 1200, dur: 0.18, gain: 0.012, attack: 0.004, release: 0.17 });
  }

  /** Error 402: triangle 110 + 130 Hz, staggered, pitched down, 180ms */
  error402() {
    this.tone({ type: 'triangle', f0: 110, f1: 92, dur: 0.18, gain: 0.035, attack: 0.008, release: 0.16 });
    this.tone({ type: 'triangle', f0: 130, f1: 104, dur: 0.18, gain: 0.035, attack: 0.008, release: 0.16, delay: 0.035 });
  }

  /** Soft confirm when a pathway connects (derived from tick: two notes) */
  connect() {
    this.tone({ type: 'sine', f0: 660, dur: 0.06, gain: 0.014, attack: 0.004, release: 0.08 });
    this.tone({ type: 'sine', f0: 990, dur: 0.06, gain: 0.012, attack: 0.004, release: 0.12, delay: 0.06 });
  }
}

export const sound = new SoundEngine();
