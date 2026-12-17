import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  WebGLRenderer, Scene, OrthographicCamera, PlaneGeometry, ShaderMaterial, Mesh, TextureLoader, Vector2,
  SRGBColorSpace, LinearFilter, type Texture,
} from 'three';
import { CONFIG, asset } from '../config';
import { COPY } from '../data/copy';
import { useStore } from '../store';
import { sound } from '../lib/sound';

/* ==================================================================
 * BOOT SEQUENCE: the Newton moment
 *  1. B&W portrait (WebGL, cursor depth parallax)
 *  2. A glass apple hangs, lets go, and falls under real gravity
 *  3. It lands on the crown, doesn't bounce, and its light sinks
 *     into the head, travelling down to the eye (the idea goes in)
 *  4. OMOTOYINBO OLUWADUNNI → DOHN → THAT GUY → HIM → DONE
 *  5. "Who said you can't discover a New Ton, / Prove them wrong."
 *  6. Zoom into the eye → rendered iris → the pupil dilates → through
 * ================================================================== */

const VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes, uImg, uMouse, uImpactS, uEyeS;
uniform float uTime, uImpact, uZoom, uReveal, uAbsorb, uIris, uHasTex, uDim;

vec2 toImg(vec2 s){
  float rs = uRes.x / uRes.y, ri = uImg.x / uImg.y;
  if (rs < ri * 0.62) { float k = (ri * 0.62) / rs; return vec2((s.x - 0.5) * (rs / ri) * k + 0.5, (s.y - 0.5) * k + 0.5); }
  return vec2((s.x - 0.5) * (rs / ri) + 0.5, s.y);
}
float luma(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }

void main(){
  float aspect = uRes.x / uRes.y;
  float z = uZoom;
  float Z = exp(z * log(26.0)); // exponential = constant perceived speed; stops at the eye
  vec2 centre = mix(uEyeS, vec2(0.5), smoothstep(0.0, 0.5, z));
  vec2 s = uEyeS + (vUv - centre) / Z;

  // shockwave on impact
  vec2 disp = vec2(0.0); float chroma = 0.0; float rim = 0.0;
  if (uImpact >= 0.0) {
    float t = uImpact;
    vec2 d = (s - uImpactS) * vec2(aspect, 1.0);
    float dist = length(d), r = t * 0.9, w = 0.07 + t * 0.03;
    float ring = smoothstep(w, 0.0, abs(dist - r));
    float amp = 0.04 * exp(-t * 1.3);
    vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0);
    disp += dir * sin((dist - r) * 46.0) * ring * amp * vec2(1.0 / aspect, 1.0);
    chroma = ring * amp * 0.15;
    rim = smoothstep(0.016, 0.0, abs(dist - r)) * exp(-t * 1.4);
    vec2 de = (s - uEyeS) * vec2(aspect, 1.0);
    disp -= (s - uEyeS) * exp(-dot(de, de) / 0.01) * 0.1 * exp(-t * 0.6) * (0.6 + 0.4 * sin(t * 5.0));
  }

  vec2 base = toImg(s + disp);
  float depth = luma(texture2D(uTex, base).rgb);
  vec2 par = uMouse * (0.004 + 0.012 * depth) * (1.0 - z) * vec2(-1.0, 1.0);
  vec2 iu = toImg(s + disp + par);
  vec2 cs = vec2(chroma, 0.0);
  vec3 col = vec3(texture2D(uTex, iu + cs).r, texture2D(uTex, iu).g, texture2D(uTex, iu - cs).b);
  // optical defocus as we push in, so a small photo never shows its pixels
  float bl = smoothstep(2.5, 14.0, Z);
  if (bl > 0.0) {
    vec2 tx = vec2(uImg.y / uImg.x, 1.0) / uImg.y * (1.0 + 2.5 * bl);
    vec3 acc = col;
    for (int i = 0; i < 8; i++) {
      float an = float(i) * 0.7854;
      acc += texture2D(uTex, iu + vec2(cos(an), sin(an)) * tx * 1.6).rgb;
      acc += texture2D(uTex, iu + vec2(cos(an + 0.39), sin(an + 0.39)) * tx * 3.2).rgb;
    }
    col = mix(col, acc / 17.0, bl);
  }
  col = mix(vec3(0.06), col, uHasTex);
  col *= smoothstep(0.0, 0.09, iu.x) * smoothstep(1.0, 0.91, iu.x);
  col += rim * 0.22;

  // the apple's light sinking from the crown down to the eye
  if (uAbsorb > 0.0) {
    vec2 g = mix(uImpactS, uEyeS, smoothstep(0.0, 1.0, uAbsorb));
    vec2 dg = (s - g) * vec2(aspect, 1.0);
    float k = sin(3.14159 * min(uAbsorb, 1.0));
    col += vec3(0.95, 0.97, 1.0) * exp(-dot(dg, dg) / 0.0018) * 0.55 * k;
    vec2 de = (s - uEyeS) * vec2(aspect, 1.0);
    col += vec3(1.0) * exp(-dot(de, de) / 0.00022) * 0.28 * smoothstep(0.75, 1.0, uAbsorb) * exp(-max(0.0, uAbsorb - 1.0) * 2.5);
  }

  // the photo dims beneath the type so white and blue always read
  col *= 1.0 - uDim * 0.78 * smoothstep(0.62, 0.12, vUv.y);

  vec2 v = vUv - 0.5;
  col *= 1.0 - dot(v, v) * 0.5;
  col = pow(max(col, 0.0), vec3(0.86));
  float n = fract(sin(dot(vUv * uRes + uTime * 61.0, vec2(12.9898, 78.233))) * 43758.5453);
  col += (n - 0.5) * 0.03;
  col *= 1.0 - smoothstep(0.82, 1.0, z);
  gl_FragColor = vec4(col * uReveal, 1.0);
}`;

function imgToScreen(p: { x: number; y: number }, vw: number, vh: number, iw: number, ih: number) {
  const rs = vw / vh, ri = iw / ih;
  let sx: number, sy: number;
  if (rs < ri * 0.62) {
    const k = (ri * 0.62) / rs;
    sx = (p.x - 0.5) / ((rs / ri) * k) + 0.5;
    sy = (1 - p.y - 0.5) / k + 0.5;
  } else {
    sx = (p.x - 0.5) / (rs / ri) + 0.5;
    sy = 1 - p.y;
  }
  return { x: sx * vw, y: (1 - sy) * vh, sx, sy, scaleY: rs < ri * 0.62 ? (ri * 0.62) / rs : 1 };
}

/** one type personality per name: corporate → fancy → block → fancy → DONE */
const MORPH_STYLE = ['plain', 'plain', 'plain', 'plain'];

function GlassApple() {
  return (
    <svg viewBox="0 0 100 112" className="apple__svg" aria-hidden>
      <defs>
        <radialGradient id="ab" cx="38%" cy="38%" r="70%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.42" />
          <stop offset="0.45" stopColor="#dfe7f2" stopOpacity="0.12" />
          <stop offset="0.85" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.55" />
        </radialGradient>
        <linearGradient id="al" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.08" />
        </linearGradient>
        <filter id="ablur"><feGaussianBlur stdDeviation="2.2" /></filter>
      </defs>
      <path d="M50 30C38 19 12 21 10 50 8 78 28 106 42 104c4-1 6-3 8-3s4 2 8 3c14 2 34-26 32-54C88 21 62 19 50 30Z" fill="url(#ab)" stroke="rgba(255,255,255,0.7)" strokeWidth="1.1" />
      <path d="M22 44c2-10 10-16 18-16" stroke="#fff" strokeOpacity="0.85" strokeWidth="3" fill="none" strokeLinecap="round" filter="url(#ablur)" />
      <path d="M74 86c6-8 9-17 9-26" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M50 30c0-9 3-17 7-23" stroke="rgba(255,255,255,0.8)" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M54 15c8-10 22-9 27-5-8 9-20 10-27 5Z" fill="url(#al)" stroke="rgba(255,255,255,0.6)" strokeWidth="0.8" />
    </svg>
  );
}

export default function BootSequence() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appleRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  const newtonRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [fallback, setFallback] = useState(false);
  const set = useStore((s) => s.set);
  const toast$ = useStore((s) => s.toast$);
  const reduced = useStore((s) => s.reducedMotion);

  useEffect(() => {
    const canvas = canvasRef.current!;
    let renderer: WebGLRenderer | null = null;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setFallback(true);
    }
    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const u = {
      uTex: { value: null as Texture | null }, uRes: { value: new Vector2(window.innerWidth, window.innerHeight) },
      uImg: { value: new Vector2(1400, 1750) }, uMouse: { value: new Vector2() }, uTime: { value: 0 },
      uImpact: { value: -1 }, uImpactS: { value: new Vector2(0.5, 0.8) }, uEyeS: { value: new Vector2(0.5, 0.7) },
      uZoom: { value: 0 }, uReveal: { value: 0 }, uAbsorb: { value: 0 }, uIris: { value: CONFIG.portrait.irisRadius }, uHasTex: { value: 0 }, uDim: { value: 0 },
    };
    const mat = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u });
    const geo = new PlaneGeometry(2, 2);
    scene.add(new Mesh(geo, mat));

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let impactAt = -1, raf = 0, alive = true;
    const t0 = performance.now();

    const layout = () => {
      const w = window.innerWidth, h = window.innerHeight;
      u.uRes.value.set(w, h);
      renderer?.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer?.setSize(w, h, false);
      const iw = u.uImg.value.x, ih = u.uImg.value.y;
      const eye = imgToScreen(CONFIG.portrait.eye, w, h, iw, ih);
      const crown = imgToScreen(CONFIG.portrait.crown, w, h, iw, ih);
      u.uEyeS.value.set(eye.sx, eye.sy);
      u.uImpactS.value.set(crown.sx, crown.sy);
      u.uIris.value = CONFIG.portrait.irisRadius * eye.scaleY;
      return { eye, crown, w, h };
    };
    let geom = layout();

    const loop = () => {
      if (!alive) return;
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      u.uMouse.value.set(mouse.x, mouse.y);
      const now = performance.now();
      u.uTime.value = (now - t0) / 1000;
      u.uImpact.value = impactAt < 0 ? -1 : (now - impactAt) / 1000;
      renderer?.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
      const tip = tipRef.current;
      if (tip) {
        const near = Math.hypot(e.clientX - geom.eye.x, e.clientY - geom.eye.y) < Math.min(geom.w, geom.h) * 0.16;
        tip.style.opacity = near && u.uZoom.value < 0.05 ? '1' : '0';
        tip.style.transform = `translate(${e.clientX + 18}px, ${e.clientY + 18}px)`;
      }
    };
    const onResize = () => { geom = layout(); };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('resize', onResize);

    const words = Array.from(wordsRef.current!.querySelectorAll<HTMLElement>('[data-word]'));
    const apple = appleRef.current!;
    const A = Math.max(48, Math.min(geom.w, geom.h) * 0.095); // apple size px

    const finish = () => alive && set({ phase: 'cortex', journey: 'pending' });

    const build = () => {
      const tl = gsap.timeline({ onComplete: finish });
      tlRef.current = tl;
      tl.call(() => toast$(COPY.hud.init), [], 0.2);
      tl.to(u.uReveal, { value: 1, duration: reduced ? 0.4 : 1.4, ease: 'power2.out' }, 0);

      let T = 0.4;
      if (!reduced) {
        // hang… sway… let go. Then constant acceleration (power2.in = ½gt²).
        const hangY = -A * 0.15;
        const landY = geom.crown.y - A * 0.96;
        const g = 1500; // px/s²
        const fall = Math.sqrt((2 * (landY - hangY)) / g);
        tl.call(() => toast$(COPY.hud.forming), [], 0.9);
        tl.set(apple, { x: geom.crown.x - A / 2, y: hangY, opacity: 0, rotation: -8, width: A, height: A * 1.12 }, 0.8);
        tl.to(apple, { opacity: 1, duration: 0.4 }, 0.8);
        tl.to(apple, { rotation: 6, duration: 0.45, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.9);
        const drop = 1.9;
        tl.to(apple, { y: landY, duration: fall, ease: 'power2.in' }, drop);
        tl.to(apple, { rotation: 18, duration: fall, ease: 'power1.in' }, drop);
        T = drop + fall;
        tl.call(() => { impactAt = performance.now(); sound.impact(); toast$(COPY.hud.impact); }, [], T);
        // no bounce: it lands, compresses, and its light sinks in
        tl.to(apple, { scaleY: 0.9, scaleX: 1.06, duration: 0.08, ease: 'power2.out', transformOrigin: '50% 100%' }, T);
        tl.to(apple, { filter: 'brightness(2.2) blur(2px)', duration: 0.35, ease: 'power2.in' }, T + 0.08);
        tl.to(apple, { y: landY + A * 0.5, scale: 0.35, opacity: 0, duration: 0.55, ease: 'power3.in' }, T + 0.25);
        tl.to(u.uAbsorb, { value: 1, duration: 1.1, ease: 'power2.inOut' }, T + 0.3);
        tl.to(u.uAbsorb, { value: 1.6, duration: 1.4, ease: 'none' }, T + 1.4);
      }

      // identity morph: every name gets its own type and its own motion
      const start = reduced ? 0.4 : T + 0.6;
      tl.to(u.uDim, { value: 1, duration: 0.8, ease: 'power2.out' }, start - 0.3);
      let at = start;
      words.forEach((w, i) => {
        const style = w.dataset.style!;
        const chars = Array.from(w.querySelectorAll<HTMLElement>('[data-c]'));
        const isLast = i === words.length - 1;
        tl.set(w, { opacity: 1 }, at);
        let inDur = 0.5;
        if (reduced) {
          tl.fromTo(chars, { opacity: 0 }, { opacity: 1, duration: 0.3 }, at);
        } else if (style === 'plain') {
          tl.fromTo(chars, { opacity: 0, y: 18, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6, stagger: 0.08, ease: 'power3.out' }, at);
          inDur = 1.1;
        } else if (style === 'corp') {
          // decodes in like a system reading a name
          const finals = chars.map((c) => c.textContent || '');
          const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#';
          const prog = { t: 0 };
          tl.set(chars, { opacity: 1 }, at);
          tl.to(prog, { t: 1, duration: 0.9, ease: 'none', onUpdate: () => {
            chars.forEach((c, k) => {
              const done = prog.t * (chars.length + 6) > k + 6;
              c.textContent = finals[k] === '\u00A0' ? '\u00A0' : done ? finals[k] : glyphs[(Math.random() * glyphs.length) | 0];
            });
          } }, at);
          inDur = 0.9;
        } else if (style === 'fancy') {
          tl.fromTo(chars, { opacity: 0, x: -30, skewX: -18, filter: 'blur(8px)' }, { opacity: 1, x: 0, skewX: 0, filter: 'blur(0px)', duration: 0.7, stagger: 0.05, ease: 'expo.out' }, at);
          inDur = 0.7;
        } else if (style === 'block') {
          // dropped like the apple: constant acceleration, a squash on landing
          tl.fromTo(chars, { yPercent: -160, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.42, stagger: 0.06, ease: 'power2.in' }, at);
          tl.fromTo(chars, { scaleY: 0.82, scaleX: 1.08 }, { scaleY: 1, scaleX: 1, duration: 0.35, stagger: 0.06, ease: 'elastic.out(1, 0.5)', transformOrigin: '50% 100%' }, at + 0.42);
          inDur = 0.42 + chars.length * 0.06;
        } else {
          // DONE slams in, then a blue line signs it off
          tl.fromTo(chars, { scale: 2.6, opacity: 0, filter: 'blur(10px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.5, stagger: 0.08, ease: 'expo.out' }, at);
          tl.call(() => sound.tick(), [], at + 0.3);
          tl.fromTo(w.querySelector('[data-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'expo.inOut' }, at + 0.5);
          inDur = 0.9;
        }
        if (!isLast) {
          const hold = i === 0 ? 0.55 : 0.35;
          tl.to(chars, { opacity: 0, yPercent: -30, filter: 'blur(8px)', duration: 0.24, stagger: 0.006, ease: 'power2.in' }, at + inDur + hold);
          tl.set(w, { opacity: 0 }, at + inDur + hold + 0.4);
          at += inDur + hold + 0.32;
        } else {
          at += inDur + 0.9;
        }
      });
      const doneAt = at;
      tl.to(wordsRef.current, { opacity: 0, y: -30, filter: 'blur(12px)', duration: 0.5, ease: 'power2.in' }, doneAt);

      // "WHO SAID YOU CAN'T DISCOVER A / New Ton, / PROVE THEM WRONG."
      const nt = newtonRef.current!;
      const pre = Array.from(nt.querySelectorAll<HTMLElement>('[data-pre] [data-c]'));
      const nt2 = nt.querySelectorAll('[data-nt]');
      const gap = nt.querySelector('[data-gap]');
      const W = doneAt + 0.3;
      tl.set(nt, { opacity: 1 }, W);
      if (!reduced) {
        const finals = pre.map((c) => c.textContent || '');
        const prog = { t: 0 };
        tl.set(pre, { opacity: 1 }, W);
        tl.to(prog, { t: 1, duration: 0.9, ease: 'none', onUpdate: () => {
          pre.forEach((c, k) => {
            const done = prog.t * (pre.length + 5) > k + 5;
            c.textContent = finals[k] === '\u00A0' ? '\u00A0' : done ? finals[k] : 'ABCDEFGHKMNRSTUVWXYZ'[(Math.random() * 20) | 0];
          });
        } }, W);
      } else tl.fromTo(pre, { opacity: 0 }, { opacity: 1, duration: 0.3 }, W);
      tl.fromTo(nt2, { opacity: 0, y: 40, skewX: -14, filter: 'blur(10px)' }, { opacity: 1, y: 0, skewX: 0, filter: 'blur(0px)', duration: 0.9, stagger: 0.12, ease: 'expo.out' }, W + 0.6);
      tl.fromTo(gap, { width: 0 }, { width: '0.34em', duration: 0.9, ease: 'expo.inOut' }, W + 1.4);
      const zoomAt = W + (reduced ? 2.4 : 3.4);
      tl.to(nt, { opacity: 0, scale: 1.06, filter: 'blur(10px)', duration: 0.5, ease: 'power2.in' }, zoomAt - 0.25);
      tl.to(u.uDim, { value: 0, duration: 0.6, ease: 'power2.inOut' }, zoomAt - 0.3);

      // into his eye, then straight into the brain
      tl.call(() => toast$(COPY.hud.execution), [], zoomAt);
      if (reduced) tl.to(wrap.current, { opacity: 0, duration: 0.5 }, zoomAt);
      else {
        tl.to(u.uZoom, { value: 1, duration: 2.4, ease: 'power2.in' }, zoomAt);
        tl.to(wrap.current, { opacity: 0, duration: 0.35, ease: 'power1.in' }, zoomAt + 2.15);
      }
    };

    const tex = new TextureLoader().load(
      asset(CONFIG.portrait.file),
      (t) => {
        t.colorSpace = SRGBColorSpace;
        t.minFilter = LinearFilter;
        t.generateMipmaps = false;
        const img = t.image as HTMLImageElement;
        u.uImg.value.set(img.width, img.height);
        u.uTex.value = t;
        u.uHasTex.value = 1;
        geom = layout();
        if (alive) build();
      },
      undefined,
      () => alive && build(),
    );
    raf = requestAnimationFrame(loop);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      tlRef.current?.kill();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      tex.dispose(); geo.dispose(); mat.dispose(); renderer?.dispose();
    };
  }, [set, toast$, reduced]);

  const skip = () => {
    tlRef.current?.kill();
    gsap.to(wrap.current, { opacity: 0, duration: 0.4, onComplete: () => set({ phase: 'cortex', journey: 'done' }) });
  };

  const N = COPY.newton;
  return (
    <div ref={wrap} className="boot" aria-label="Intro sequence">
      <canvas ref={canvasRef} className="boot__gl" />
      {fallback && <img className="boot__fallback" src={asset(CONFIG.portrait.file)} alt="" />}
      <div ref={appleRef} className="apple" aria-hidden><GlassApple /></div>
      <div ref={wordsRef} className="boot__words" aria-live="polite">
        {COPY.identityMorph.map((w, i) => {
          const style = MORPH_STYLE[i] ?? 'corp';
          return (
            <div key={w} data-word data-style={style} className={`boot__word t-${style}`} aria-label={w}>
              {style === 'plain'
                ? w.split(' ').map((wd, j, arr) => <span key={j} data-c className={wd === 'HIM' ? 'is-blue' : ''}>{wd}{j < arr.length - 1 ? '\u00A0' : ''}</span>)
                : w.split('').map((ch, j) => <span key={j} data-c>{ch === ' ' ? '\u00A0' : ch}</span>)}
              {style === 'done' && <i data-rule className="boot__rule" />}
            </div>
          );
        })}
      </div>
      <div ref={newtonRef} className="newton" aria-label={`${N.pre} ${N.a} ${N.b}`}>
        <p className="newton__l0" data-pre>{N.pre.toUpperCase().split('').map((ch, i) => <span key={i} data-c>{ch === ' ' ? '\u00A0' : ch}</span>)}</p>
        <p className="newton__l1">
          <span data-nt>{N.a}</span><i data-gap className="newton__gap" /><span data-nt className="newton__ton">{N.b}</span>
        </p>
      </div>
      <div ref={tipRef} className="boot__tip mono" aria-hidden>{COPY.portraitTooltip}</div>
      <button className="boot__skip mono" onClick={skip} data-cursor="ENTER">{COPY.skip}</button>
    </div>
  );
}
