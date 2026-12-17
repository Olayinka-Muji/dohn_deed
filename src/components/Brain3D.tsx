import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, Points, ShaderMaterial,
  AdditiveBlending, NormalBlending, Color, Vector3, TubeGeometry, Mesh, SphereGeometry, LineSegments,
  Sprite, SpriteMaterial, CanvasTexture, RingGeometry, MeshBasicMaterial, DoubleSide, PointsMaterial,
  type CatmullRomCurve3, type Material,
} from 'three';
import { CLUSTERS, PATHWAYS, byId } from '../data/clusters';
import { useStore } from '../store';
import { THEMES, hexRgb } from '../lib/themes';
import { COPY } from '../data/copy';
import { HERO_SUB } from '../data/stories';
import { CONFIG } from '../config';
import { sound } from '../lib/sound';
import {
  sampleBrain, axonCurve, callosumFibres, CALLOSUM_ANCHOR, dendrites,
} from '../lib/brain';

/* ==================================================================
 * BRAIN 3D: you are a signal moving through Dohn's brain.
 *  drag = rotate · wheel/pinch = dive · click a neuron = fire
 *  Firing: threshold → spike → action potential travels the axon
 *  (saltatory hops on myelinated flagship fibres) → vesicles release
 *  across the synapse → the case study forms on the other side.
 * ================================================================== */

/* ---------------- shaders ---------------- */
const POINT_VERT = /* glsl */ `
attribute float aSeed; attribute float aSize;
uniform float uTime, uPixel, uHoverAmt, uOverstim, uDream, uWaveT, uWaveT2;
uniform vec3 uHover, uWave, uWave2;
varying float vGlow; varying float vAlpha;
void main(){
  vec3 p = position;
  float s = aSeed * 6.2831;
  p += 0.006 * (1.0 + uDream * 5.0) * vec3(sin(uTime*0.7+s*5.0), cos(uTime*0.6+s*3.0), sin(uTime*0.5+s*7.0));
  vec3 d = uHover - p; float dl = length(d);
  float att = uHoverAmt * smoothstep(0.6, 0.0, dl);
  p += normalize(d + 1e-5) * att * 0.05;
  p += normalize(p + 1e-5) * uOverstim * 0.22 * (0.3 + aSeed);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float wf = 0.0;
  if (uWaveT >= 0.0) { float wd = length(p - uWave); wf += smoothstep(0.1, 0.0, abs(wd - uWaveT * 1.9)) * exp(-uWaveT * 1.6); }
  if (uWaveT2 >= 0.0) { float wd = length(p - uWave2); wf += smoothstep(0.1, 0.0, abs(wd - uWaveT2 * 1.9)) * exp(-uWaveT2 * 1.6); }
  vGlow = att * 1.2 + wf * 2.2;
  float tw = 0.6 + 0.4 * sin(uTime * 1.3 + s * 40.0);
  float near = smoothstep(0.06, 0.4, -mv.z);
  vAlpha = (0.45 + 0.75 * fract(aSeed * 7.31)) * tw * near * (1.0 - uHoverAmt * 0.45 * (1.0 - att));
  gl_PointSize = min(aSize * (1.0 + att + wf) * uPixel * (2.2 / -mv.z), 42.0);
}`;
const POINT_FRAG = /* glsl */ `
uniform vec3 uColor, uPulse; uniform float uOpacity;
varying float vGlow; varying float vAlpha;
void main(){
  vec2 c = gl_PointCoord - 0.5; float r = length(c);
  if (r > 0.5) discard;
  float a = smoothstep(0.5, 0.0, r);
  vec3 col = mix(uColor, uPulse, clamp(vGlow, 0.0, 1.0));
  gl_FragColor = vec4(col, a * (vAlpha + vGlow * 0.6) * uOpacity);
}`;

const FIBRE_VERT = /* glsl */ `varying vec2 vUv; varying float vNear; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vNear = smoothstep(0.05, 0.45, -mv.z); gl_Position = projectionMatrix * mv; }`;
const FIBRE_FRAG = /* glsl */ `
uniform float uTime, uMyelin, uSpeed, uPhase, uAlpha, uDim, uPulseAmt;
uniform vec3 uColor, uPulse; varying vec2 vUv; varying float vNear;
void main(){
  float u = vUv.x; float sig; float base = uAlpha;
  if (uMyelin > 0.5) {
    float hops = 14.0;
    float p = floor(fract(uTime * uSpeed + uPhase) * hops) / hops + 0.5 / hops;
    sig = exp(-pow((u - p) * hops * 1.6, 2.0));
    float gap = smoothstep(0.06, 0.0, abs(fract(u * hops) - 0.5) - 0.44);
    base *= 1.0 - 0.6 * gap; // nodes of Ranvier
  } else {
    float p = fract(uTime * uSpeed + uPhase);
    sig = exp(-pow((u - p) * 16.0, 2.0));
  }
  sig *= uPulseAmt;
  vec3 col = mix(uColor, uPulse, sig);
  gl_FragColor = vec4(col, (base + sig * 0.9) * uDim * vNear);
}`;

const SOMA_VERT = /* glsl */ `varying vec3 vN; varying vec3 vV;
void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const SOMA_FRAG = /* glsl */ `uniform vec3 uColor; uniform float uFire, uDim; varying vec3 vN; varying vec3 vV;
void main(){ float fr = pow(1.0 - max(dot(vN, vV), 0.0), 2.0);
  vec3 col = uColor * (0.45 + uFire * 1.6) + fr * mix(uColor, vec3(1.0), 0.4) * 1.4;
  gl_FragColor = vec4(col, (0.75 + fr * 0.25) * uDim); }`;

const DEND_VERT = /* glsl */ `attribute float aDepth; uniform float uReach, uTime; varying float vD;
void main(){ vD = aDepth; vec3 p = position * mix(1.0, uReach, aDepth);
  p += 0.006 * aDepth * vec3(sin(uTime*1.7 + aDepth*9.0), cos(uTime*1.3 + aDepth*7.0), sin(uTime*1.1 + aDepth*5.0));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const DEND_FRAG = /* glsl */ `uniform vec3 uColor; uniform float uAlpha; varying float vD;
void main(){ gl_FragColor = vec4(uColor, uAlpha * (1.0 - vD * 0.75)); }`;

/* ---------------- helpers ---------------- */
const col3 = (hex: string) => { const [r, g, b] = hexRgb(hex); return new Color(r / 255, g / 255, b / 255); };

function signature(palette: string[]) {
  // the most saturated swatch = the world's neuron colour
  let best = palette[0], bs = -1;
  for (const h of palette) {
    const [r, g, b] = hexRgb(h);
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const s = mx === 0 ? 0 : (mx - mn) / mx;
    const score = s * (mx / 255);
    if (score > bs) { bs = score; best = h; }
  }
  return best;
}

function haloTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.18, 'rgba(255,255,255,0.55)');
  grd.addColorStop(0.5, 'rgba(255,255,255,0.12)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

const OVERVIEW = { theta: -2.2, phi: 1.2, dist: 3.15 };
const angleTo = (from: number, to: number) => {
  let d = to - from;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return from + d;
};

export default function Brain3D() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ccRef = useRef<HTMLButtonElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  const hoverId = useStore((s) => s.hoverId);
  const highlighted = useStore((s) => s.highlighted);
  const visited = useStore((s) => s.visited);
  const journey = useStore((s) => s.journey);
  const atOverview = useStore((s) => s.atOverview);
  const entryChoice = useStore((s) => s.entryChoice);
  const set = useStore((s) => s.set);
  const visitorName = useStore((s) => s.visitorName.trim());

  useEffect(() => {
    const canvas = canvasRef.current!;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      useStore.getState().set({ journey: 'done', mapOpen: true });
      return;
    }
    const st = useStore.getState;
    const mobile = window.innerWidth < 760;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75));
    renderer.setClearColor(0x000000, 0);
    const scene = new Scene();
    const camera = new PerspectiveCamera(mobile ? 58 : 42, 1, 0.01, 60);
    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);

    const th0 = THEMES[st().group][st().mode];
    const C = { fg: col3(th0.fg), pulse: col3(th0.pulse), accent: col3(th0.accent), muted: col3(th0.muted) };
    const halo = track(haloTexture());

    /* ---------- cortex point cloud ---------- */
    const B = sampleBrain(mobile ? 9000 : 16000);
    const pg = track(new BufferGeometry());
    pg.setAttribute('position', new BufferAttribute(B.pos, 3));
    pg.setAttribute('aSeed', new BufferAttribute(B.seed, 1));
    pg.setAttribute('aSize', new BufferAttribute(B.size, 1));
    const pu = {
      uTime: { value: 0 }, uPixel: { value: renderer.getPixelRatio() * (mobile ? 2.1 : 2.4) }, uHoverAmt: { value: 0 },
      uOverstim: { value: 0 }, uDream: { value: 0 }, uWaveT: { value: -1 }, uWaveT2: { value: -1 },
      uHover: { value: new Vector3() }, uWave: { value: new Vector3() }, uWave2: { value: new Vector3() },
      uColor: { value: C.fg.clone() }, uPulse: { value: C.pulse.clone() }, uOpacity: { value: 0 },
    };
    const pm = track(new ShaderMaterial({ vertexShader: POINT_VERT, fragmentShader: POINT_FRAG, uniforms: pu, transparent: true, depthWrite: false, blending: AdditiveBlending }));
    scene.add(new Points(pg, pm));

    /* ---------- fibres ---------- */
    type Fibre = { mat: ShaderMaterial; kind: 'path' | 'visual' | 'callosum' | 'hebb'; a?: string; b?: string; myelin: boolean };
    const fibres: Fibre[] = [];
    const makeFibre = (curve: CatmullRomCurve3, radius: number, kind: Fibre['kind'], myelin: boolean, phase: number, a?: string, b?: string) => {
      const geo = track(new TubeGeometry(curve, 64, radius, 6, false));
      const mat = track(new ShaderMaterial({
        vertexShader: FIBRE_VERT, fragmentShader: FIBRE_FRAG, transparent: true, depthWrite: false, blending: AdditiveBlending,
        uniforms: {
          uTime: { value: 0 }, uMyelin: { value: myelin ? 1 : 0 }, uSpeed: { value: myelin ? 0.5 : 0.16 }, uPhase: { value: phase },
          uAlpha: { value: 0.2 }, uDim: { value: 0 }, uPulseAmt: { value: 1 }, uColor: { value: new Color() }, uPulse: { value: new Color() },
        },
      }));
      const mesh = new Mesh(geo, mat);
      scene.add(mesh);
      const f: Fibre = { mat, kind, a, b, myelin };
      fibres.push(f);
      return f;
    };
    PATHWAYS.forEach(([a, b], i) => {
      const A = byId(a)!, Bc = byId(b)!;
      const myelin = A.flagship && Bc.flagship;
      makeFibre(axonCurve(new Vector3(A.pos.x, A.pos.y, A.pos.z), new Vector3(Bc.pos.x, Bc.pos.y, Bc.pos.z)), myelin ? 0.0075 : 0.0035, 'path', myelin, i * 0.173, a, b);
    });
    callosumFibres(mobile ? 14 : 22).forEach((c, i) => makeFibre(c, 0.0022, 'callosum', false, i * 0.37));

    /* ---------- neurons ---------- */
    type Neuron = { id: string; pos: Vector3; soma: ShaderMaterial; halo: Sprite; dend: ShaderMaterial; color: Color; fire: number; reach: number; flagship: boolean };
    const neurons: Neuron[] = CLUSTERS.map((c, i) => {
      const color = col3(signature(c.palette));
      const pos = new Vector3(c.pos.x, c.pos.y, c.pos.z);
      const r = c.flagship ? 0.034 : 0.026;
      const soma = track(new ShaderMaterial({ vertexShader: SOMA_VERT, fragmentShader: SOMA_FRAG, transparent: true, uniforms: { uColor: { value: color.clone() }, uFire: { value: 0 }, uDim: { value: 1 } } }));
      const m = new Mesh(track(new SphereGeometry(r, 24, 16)), soma);
      m.position.copy(pos);
      scene.add(m);
      const hm = track(new SpriteMaterial({ map: halo, color: color.clone(), transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0.7 }));
      const h = new Sprite(hm);
      h.position.copy(pos);
      h.scale.setScalar(r * 9);
      scene.add(h);
      const d = dendrites(i + 1);
      const dg = track(new BufferGeometry());
      dg.setAttribute('position', new BufferAttribute(d.pts, 3));
      dg.setAttribute('aDepth', new BufferAttribute(d.depth, 1));
      const dm = track(new ShaderMaterial({ vertexShader: DEND_VERT, fragmentShader: DEND_FRAG, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uReach: { value: 1 }, uTime: { value: 0 }, uColor: { value: color.clone() }, uAlpha: { value: 0.7 } } }));
      const dl = new LineSegments(dg, dm);
      dl.position.copy(pos);
      dl.scale.setScalar(c.flagship ? 1.25 : 1);
      scene.add(dl);
      return { id: c.id, pos, soma, halo: h, dend: dm, color, fire: 0, reach: 1, flagship: c.flagship };
    });
    const nById = (id: string) => neurons.find((n) => n.id === id)!;

    /* ---------- transient effects: shock rings, vesicles, travelling spike ---------- */
    type Fx = { update: (dt: number) => boolean };
    const fx: Fx[] = [];
    const ringGeo = track(new RingGeometry(0.96, 1, 64));
    const shock = (at: Vector3, color: Color, size = 0.5) => {
      const mat = new MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: DoubleSide, depthWrite: false, blending: AdditiveBlending });
      const m = new Mesh(ringGeo, mat);
      m.position.copy(at);
      scene.add(m);
      let t = 0;
      fx.push({ update: (dt) => {
        t += dt;
        const k = t / 0.75;
        m.quaternion.copy(camera.quaternion);
        m.scale.setScalar(0.02 + size * (1 - Math.pow(1 - Math.min(k, 1), 3)));
        mat.opacity = 0.9 * (1 - k);
        if (k >= 1) { scene.remove(m); mat.dispose(); return false; }
        return true;
      } });
    };
    const vesicles = (at: Vector3, color: Color, toward?: Vector3) => {
      const n = 90;
      const pos = new Float32Array(n * 3);
      const vel: Vector3[] = [];
      const bias = toward ? toward.clone().sub(at).normalize() : new Vector3();
      for (let i = 0; i < n; i++) {
        const v = new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(0.15 + Math.random() * 0.35).add(bias.clone().multiplyScalar(0.3));
        vel.push(v);
        pos.set([at.x, at.y, at.z], i * 3);
      }
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(pos, 3));
      const mat = new PointsMaterial({ color, size: 0.022, map: halo, transparent: true, depthWrite: false, blending: AdditiveBlending, sizeAttenuation: true });
      const p = new Points(g, mat);
      scene.add(p);
      let t = 0;
      fx.push({ update: (dt) => {
        t += dt;
        const a = g.getAttribute('position') as BufferAttribute;
        for (let i = 0; i < n; i++) {
          const k = Math.exp(-t * 2.4);
          a.setXYZ(i, at.x + vel[i].x * (1 - k), at.y + vel[i].y * (1 - k), at.z + vel[i].z * (1 - k));
        }
        a.needsUpdate = true;
        mat.opacity = Math.max(0, 1 - t / 1.1);
        if (t > 1.1) { scene.remove(p); g.dispose(); mat.dispose(); return false; }
        return true;
      } });
    };
    let waveFlip = false;
    const wave = (at: Vector3) => {
      waveFlip = !waveFlip;
      if (waveFlip) { pu.uWave.value.copy(at); pu.uWaveT.value = 0; } else { pu.uWave2.value.copy(at); pu.uWaveT2.value = 0; }
    };
    const spikeAt = (n: Neuron, big = true) => {
      n.fire = 1;
      shock(n.pos, n.color, big ? 0.5 : 0.3);
      wave(n.pos);
    };

    /* ---------- camera: orbit / dive / fly ---------- */
    const target = new Vector3();
    const cur = { ...OVERVIEW };
    const goal = { ...OVERVIEW, tx: 0, ty: 0, tz: 0 };
    let controls = false;
    let busy = false;
    let lastInput = performance.now();
    const place = () => {
      const sp = Math.sin(cur.phi);
      camera.position.set(target.x + cur.dist * sp * Math.sin(cur.theta), target.y + cur.dist * Math.cos(cur.phi), target.z + cur.dist * sp * Math.cos(cur.theta));
      camera.lookAt(target);
    };
    const aim = (p: Vector3, dist: number, duration = 1.4) => {
      const dir = p.clone().lengthSq() < 1e-4 ? new Vector3(-0.6, 0.35, -0.7) : p.clone().normalize();
      const theta = angleTo(goal.theta, Math.atan2(dir.x, dir.z));
      const phi = Math.min(2.4, Math.max(0.5, Math.acos(Math.max(-1, Math.min(1, dir.y)))));
      gsap.to(goal, { tx: p.x, ty: p.y, tz: p.z, dist, theta, phi, duration, ease: 'expo.inOut' });
    };

    /* ---------- the action potential ---------- */
    let hebbCount = 0;
    const travel = (id: string) => {
      const to = nById(id);
      if (busy) return;
      busy = true;
      const fromId = st().focusId;
      const from = fromId ? nById(fromId).pos.clone() : target.clone();
      const same = fromId === id;
      if (fromId && !same) spikeAt(nById(fromId), false);
      sound.tick();
      const curve = axonCurve(from, to.pos);
      const len = curve.getLength();
      const myelin = to.flagship;
      const dur = same ? 0.01 : Math.min(1.1, 0.45 + len * 0.32) * (myelin ? 0.8 : 1);
      // a newly wired pathway (Hebbian): only between two neurons
      if (fromId && !same) {
        const f = makeFibre(curve, 0.0055, 'hebb', myelin, 0, fromId, id);
        f.mat.uniforms.uDim.value = 0;
        gsap.to(f.mat.uniforms.uDim, { value: 1, duration: dur + 0.4 });
        hebbCount++;
      }
      // the travelling spike
      const sm = new SpriteMaterial({ map: halo, color: to.color.clone().lerp(new Color(1, 1, 1), 0.5), transparent: true, blending: AdditiveBlending, depthWrite: false });
      const spark = new Sprite(sm);
      spark.scale.setScalar(0.16);
      scene.add(spark);
      const prog = { t: 0 };
      const hops = 9;
      const tmp = new Vector3();
      gsap.to(goal, { dist: 1.05, duration: dur + 0.5, ease: 'power3.inOut' });
      const tl = gsap.to(prog, {
        t: 1, duration: dur, ease: myelin ? 'none' : 'power1.inOut',
        onUpdate: () => {
          // saltatory conduction: discrete jumps between nodes of Ranvier
          const k = myelin ? (Math.floor(prog.t * hops) + gsap.parseEase('expo.out')(prog.t * hops % 1)) / hops : prog.t;
          curve.getPointAt(Math.min(0.999, Math.max(0, k)), tmp);
          spark.position.copy(tmp);
          goal.tx += (tmp.x - goal.tx) * 0.35; goal.ty += (tmp.y - goal.ty) * 0.35; goal.tz += (tmp.z - goal.tz) * 0.35;
        },
        onComplete: () => {
          scene.remove(spark); sm.dispose();
          aim(to.pos, 1.05, 0.9);
          // synapse: vesicles release, the post-synaptic neuron fires
          spikeAt(to);
          vesicles(to.pos, to.color, camera.position);
          sound.connect();
          set({ focusId: id });
          window.setTimeout(() => {
            busy = false;
            st().openCluster(id);
            st().toast$(fromId && !same ? COPY.hud.connected : COPY.hud.closer);
          }, 300);
        },
      });
      void tl;
    };

    /* ---------- arrival: from his eye straight into the brain ----------
       The camera starts deep inside the cortex, among the folds, and
       pulls back until the whole brain hangs in front of you. */
    const journeyT = -1;
    const startJourney = () => {
      if (st().reducedMotion) { endJourney(); return; }
      set({ journey: 'running' });
      controls = false;
      target.set(0, 0, 0);
      Object.assign(cur, { theta: OVERVIEW.theta + 1.1, phi: 1.05, dist: 0.16 });
      Object.assign(goal, { tx: 0, ty: 0, tz: 0, theta: cur.theta, phi: cur.phi, dist: cur.dist });
      gsap.fromTo(flashRef.current, { opacity: 1 }, { opacity: 0, duration: 1.1, ease: 'power2.out' });
      gsap.to(pu.uOpacity, { value: 1, duration: 1.6, ease: 'power2.out' });
      gsap.to(goal, { dist: OVERVIEW.dist, theta: OVERVIEW.theta, phi: OVERVIEW.phi, duration: 3.4, ease: 'expo.inOut', onComplete: endJourney });
      window.setTimeout(() => { const n = neurons[(Math.random() * neurons.length) | 0]; spikeAt(n); }, 1500);
    };
    const endJourney = () => {
      if (st().journey === 'done' && controls) return;
      if (cur.dist < 0.3) {
        Object.assign(cur, { ...OVERVIEW, dist: OVERVIEW.dist * 0.7 });
        Object.assign(goal, { tx: 0, ty: 0, tz: 0, ...OVERVIEW });
      }
      pu.uOpacity.value = 1;
      if (flashRef.current) flashRef.current.style.opacity = '0';
      controls = true;
      set({ journey: 'done' });
      if (headRef.current && !st().reducedMotion) {
        gsap.fromTo(headRef.current.querySelectorAll('[data-rise]'), { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.2 });
      }
    };
    (window as unknown as { __skipJourney?: () => void }).__skipJourney = () => journeyT >= 0 && endJourney();

    /* ---------- input ---------- */
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    const onDown = (e: PointerEvent) => {
      if (!controls) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      canvas.setPointerCapture(e.pointerId);
      lastInput = performance.now();
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
      wrapRef.current?.classList.add('is-dragging');
    };
    const onMove = (e: PointerEvent) => {
      const p = pointers.get(e.pointerId);
      if (!p || !controls) return;
      lastInput = performance.now();
      if (pointers.size === 1) {
        goal.theta -= (e.clientX - p.x) * 0.0055;
        goal.phi = Math.min(2.85, Math.max(0.2, goal.phi - (e.clientY - p.y) * 0.0045));
      }
      p.x = e.clientX; p.y = e.clientY;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) goal.dist = Math.min(7, Math.max(0.35, goal.dist * (pinch / d)));
        pinch = d;
      }
    };
    const onUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      pinch = 0;
      if (!pointers.size) wrapRef.current?.classList.remove('is-dragging');
    };
    const onWheel = (e: WheelEvent) => {
      if (!controls) return;
      e.preventDefault();
      lastInput = performance.now();
      goal.dist = Math.min(7, Math.max(0.35, goal.dist * Math.exp(e.deltaY * 0.0011)));
    };
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    const resize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // on wide screens push the brain right so the headline breathes on the left
      if (w >= 900) camera.setViewOffset(w, h, -w * 0.11, 0, w, h);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    /* ---------- store requests ---------- */
    const unsub = useStore.subscribe((s, prev) => {
      if (s.fireReq && s.fireReq !== prev.fireReq) travel(s.fireReq.v);
      if (s.spikeReq && s.spikeReq !== prev.spikeReq) { const n = nById(s.spikeReq.v); spikeAt(n); }
      if (s.lookReq && s.lookReq !== prev.lookReq) {
        const v = s.lookReq.v;
        gsap.to(goal, { tx: v.x, ty: v.y, tz: v.z, dist: v.dist, theta: v.theta !== undefined ? angleTo(goal.theta, v.theta) : goal.theta, phi: v.phi ?? goal.phi, duration: 1.8, ease: 'expo.inOut' });
      }
      if (s.homeReq !== prev.homeReq) {
        gsap.to(goal, { tx: 0, ty: 0, tz: 0, dist: OVERVIEW.dist, theta: angleTo(goal.theta, OVERVIEW.theta), phi: OVERVIEW.phi, duration: 1.8, ease: 'expo.inOut' });
      }
      if (s.mode !== prev.mode) {
        const blend = s.mode === 'light' ? NormalBlending : AdditiveBlending;
        const mats: Material[] = [pm, ...fibres.map((f) => f.mat), ...neurons.map((n) => n.dend)];
        mats.forEach((m) => { m.blending = blend; m.needsUpdate = true; });
      }
    });

    /* ---------- frame loop ---------- */
    let raf = 0;
    let last = performance.now();
    const t0 = last;
    let lastOverview = true;
    const tmpV = new Vector3();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const s = st();
      const t = (now - t0) / 1000;
      const th = THEMES[s.group][s.mode];
      const light = s.mode === 'light';
      C.fg.lerp(col3(th.fg), 0.06); C.pulse.lerp(col3(th.pulse), 0.06); C.accent.lerp(col3(th.accent), 0.06); C.muted.lerp(col3(th.muted), 0.06);

      // points
      pu.uTime.value = t;
      pu.uColor.value.copy(C.fg);
      pu.uPulse.value.copy(C.pulse);
      const hov = s.hoverId ? nById(s.hoverId) : null;
      if (hov) pu.uHover.value.lerp(hov.pos, 0.2);
      pu.uHoverAmt.value += ((hov ? 1 : 0) - pu.uHoverAmt.value) * 0.08;
      pu.uOverstim.value = Math.max(0, 1 - (now - s.overstimAt) / 2600) * (now - s.overstimAt < 2600 ? 1 : 0);
      pu.uDream.value += ((s.daydream ? 1 : 0) - pu.uDream.value) * 0.02;
      if (pu.uWaveT.value >= 0) pu.uWaveT.value = pu.uWaveT.value > 3 ? -1 : pu.uWaveT.value + dt;
      if (pu.uWaveT2.value >= 0) pu.uWaveT2.value = pu.uWaveT2.value > 3 ? -1 : pu.uWaveT2.value + dt;

      // fibres
      for (const f of fibres) {
        const u = f.mat.uniforms;
        u.uTime.value = t;
        let dim = 1;
        if (f.kind === 'path') {
          const involved = hov && (hov.id === f.a || hov.id === f.b);
          dim = hov && !involved ? 0.25 : involved ? 1.6 : 1;
          const gold = s.highlighted.includes(f.a!) && s.highlighted.includes(f.b!);
          u.uColor.value.copy(gold ? col3('#F5B700') : f.myelin ? C.accent : C.pulse);
          u.uPulse.value.copy(gold ? col3('#FFE9A8') : light ? C.fg : new Color(1, 1, 1));
          u.uAlpha.value = (f.myelin ? 0.42 : 0.18) * (light ? 1.4 : 1);
        } else if (f.kind === 'callosum') {
          u.uColor.value.copy(C.accent); u.uPulse.value.copy(C.pulse);
          u.uAlpha.value = s.hemiPanel ? 0.5 : 0.13;
        } else {
          u.uColor.value.copy(C.accent); u.uPulse.value.copy(light ? C.fg : new Color(1, 1, 1));
          u.uAlpha.value = 0.55; u.uSpeed.value = 0.35;
        }
        if (f.kind !== 'hebb') u.uDim.value += (dim * Math.min(1, pu.uOpacity.value) - u.uDim.value) * 0.1;
      }

      // neurons
      for (const n of neurons) {
        const isHov = hov?.id === n.id;
        const inhib = hov && !isHov ? 1 : 0;
        const gold = s.highlighted.includes(n.id);
        n.fire *= Math.pow(0.04, dt);
        n.reach += ((isHov ? 1.55 : 1) + Math.sin(t * 0.8 + n.pos.x * 9) * 0.04 - n.reach) * 0.1;
        n.soma.uniforms.uFire.value = n.fire + (gold ? 0.6 : 0) + (isHov ? 0.35 : 0);
        n.soma.uniforms.uDim.value += ((inhib ? 0.3 : 1) * Math.min(1, pu.uOpacity.value) - n.soma.uniforms.uDim.value) * 0.1;
        n.soma.uniforms.uColor.value.copy(gold ? col3('#F5B700') : n.color);
        n.dend.uniforms.uReach.value = n.reach;
        n.dend.uniforms.uTime.value = t;
        n.dend.uniforms.uAlpha.value = (inhib ? 0.15 : 0.75) * Math.min(1, pu.uOpacity.value);
        const hb = (n.flagship ? 0.034 : 0.026) * 9 * (1 + n.fire * 1.8 + (isHov ? 0.5 : 0) + 0.06 * Math.sin(t * 2 + n.pos.z * 5));
        n.halo.scale.setScalar(hb);
        (n.halo.material as SpriteMaterial).opacity = (inhib ? 0.15 : 0.75) * Math.min(1, pu.uOpacity.value);
      }

      for (let i = fx.length - 1; i >= 0; i--) if (!fx[i].update(dt)) fx.splice(i, 1);

      // camera
      if (journeyT >= 0) {
        /* (arrival is driven by the orbit below) */
      } else {
        const idle = now - lastInput > 2500 && !busy && !s.openId;
        if (idle && controls && !s.reducedMotion) goal.theta += dt * (s.daydream ? 0.12 : 0.03);
        if (s.daydream && !s.reducedMotion) goal.phi += Math.sin(t * 0.3) * dt * 0.02;
        cur.theta += (goal.theta - cur.theta) * 0.09;
        cur.phi += (goal.phi - cur.phi) * 0.09;
        cur.dist += (goal.dist - cur.dist) * 0.08;
        target.x += (goal.tx - target.x) * 0.1; target.y += (goal.ty - target.y) * 0.1; target.z += (goal.tz - target.z) * 0.1;
        place();
        const ov = cur.dist > 2.4 && target.length() < 0.25;
        if (ov !== lastOverview) { lastOverview = ov; set({ atOverview: ov }); if (ov && st().focusId) set({ focusId: null }); }
      }

      renderer.render(scene, camera);

      // DOM labels follow their neurons
      const w = window.innerWidth, h = window.innerHeight;
      const camDir = tmpV.copy(target).sub(camera.position).normalize();
      neurons.forEach((n, i) => {
        const el = labelRefs.current[i];
        if (!el) return;
        const v = n.pos.clone().project(camera);
        const behind = v.z > 1;
        const depthSide = n.pos.clone().sub(camera.position).normalize().dot(camDir);
        const toCam = n.pos.clone().sub(target).dot(camera.position.clone().sub(target).normalize());
        const far = toCam < -0.25 ? 0.38 : 1;
        const alpha = behind || depthSide < 0 ? 0 : far * Math.min(1, pu.uOpacity.value) * (s.journey === 'done' ? 1 : 0);
        el.style.transform = `translate3d(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px, 0)`;
        el.style.opacity = String(alpha);
        el.style.pointerEvents = alpha > 0.3 ? 'auto' : 'none';
        el.style.zIndex = String(far < 1 ? 1 : 2);
      });
      if (ccRef.current) {
        const v = CALLOSUM_ANCHOR.clone().project(camera);
        const vis = v.z < 1 && s.journey === 'done' && cur.dist > 1.6;
        ccRef.current.style.transform = `translate3d(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px, 0)`;
        ccRef.current.style.opacity = vis ? '1' : '0';
        ccRef.current.style.pointerEvents = vis ? 'auto' : 'none';
      }
      void hebbCount;
    };
    raf = requestAnimationFrame(frame);

    // start: journey (after the pupil) or straight to overview (?skip / skip)
    if (st().journey === 'pending') startJourney();
    else { pu.uOpacity.value = 1; endJourney(); }

    return () => {
      cancelAnimationFrame(raf);
      unsub();
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', resize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [set]);

  const fireFrom = (id: string) => useStore.getState().fire(id);

  return (
    <div ref={wrapRef} className="brain" aria-label="Dohn's brain, in 3D">
      <canvas ref={canvasRef} className="brain__gl" />
      <div ref={flashRef} className="brain__flash" aria-hidden />

      {!failed && (
        <div className="brain__labels">
          {CLUSTERS.map((c, i) => {
            const isHov = hoverId === c.id;
            return (
              <div
                key={c.id}
                ref={(el) => { labelRefs.current[i] = el; }}
                className={`nlabel ${c.flagship ? 'is-flagship' : ''} ${isHov ? 'is-hover' : ''} ${hoverId && !isHov ? 'is-inhibited' : ''} ${highlighted.includes(c.id) ? 'is-gold' : ''} ${visited.includes(c.id) ? 'is-seen' : ''}`}
                style={{ ['--nc' as string]: signature(c.palette) }}
              >
                <button
                  className="nlabel__btn"
                  onPointerEnter={() => { useStore.getState().setHover(c.id); sound.tick(); trackActivation(); }}
                  onPointerLeave={() => useStore.getState().setHover(null)}
                  onFocus={() => useStore.getState().setHover(c.id)}
                  onBlur={() => useStore.getState().setHover(null)}
                  onClick={() => { fireFrom(c.id); trackActivation(); }}
                  aria-label={`Fire ${c.name}, ${c.region}`}
                  data-cursor="FIRE"
                >
                  <span className="nlabel__hit" />
                  <span className="nlabel__text">
                    <span className="nlabel__region mono">{String(c.index).padStart(2, '0')} // {c.region}</span>
                    <span className="nlabel__name">{c.short}</span>
                  </span>
                </button>
              </div>
            );
          })}
          <button ref={ccRef} className="cc-label mono" onClick={() => { sound.connect(); useStore.getState().set({ hemiPanel: true }); }} data-cursor="CROSS">
            <span className="cc-label__line" />
            CORPUS CALLOSUM
            <em>STRUCTURE × MOVEMENT</em>
          </button>
        </div>
      )}

      <div ref={headRef} className={`brain__head ${atOverview ? '' : 'is-tucked'} ${journey === 'done' ? '' : 'is-hidden'}`}>
        <div className="clip"><p data-rise className="brain__kicker mono">{COPY.heroKicker}</p></div>
        <h1 className="brain__title">
          <span className="clip"><span data-rise>GETTING THE</span></span>
          <span className="clip"><span data-rise>DEED <em>DOHN.</em></span></span>
        </h1>
        <div className="clip"><p data-rise className="brain__sub" key={entryChoice ?? 'exploring'}>{visitorName ? `${visitorName}, ${HERO_SUB[entryChoice ?? 'exploring'].replace(/^You/, 'you')}` : HERO_SUB[entryChoice ?? 'exploring']}</p></div>
        {entryChoice === 'funded' && (
          <a className="fast-track" href={CONFIG.instagram.dmUrl} target="_blank" rel="noreferrer" data-cursor="DM">
            <span className="fast-track__pip" /> {COPY.entry.fastTrack} → @{CONFIG.instagram.handle}
          </a>
        )}
      </div>

      {journey === 'done' && (
        <div className="brain__dock">
          {!atOverview && (
            <button className="dock-btn mono" onClick={() => useStore.getState().home()} data-cursor="BACK">
              ⟲ WHOLE BRAIN
            </button>
          )}
          <p className="brain__hint mono">DRAG TO TURN DOHN'S BRAIN · SCROLL TO DIVE · CLICK A NEURON TO FIRE</p>
        </div>
      )}
    </div>
  );
}

/* overstimulation: 6 activations inside 1.6s */
const recent: number[] = [];
let lastOverstim = -Infinity;
function trackActivation() {
  const now = performance.now();
  recent.push(now);
  while (recent.length && now - recent[0] > 1600) recent.shift();
  const s = useStore.getState();
  if (recent.length >= 6 && now - lastOverstim > 20000 && !s.reducedMotion) {
    lastOverstim = now;
    recent.length = 0;
    s.set({ overstimAt: now });
    s.toast$(COPY.hud.overstim1, 'alert');
    window.setTimeout(() => useStore.getState().toast$(COPY.hud.overstim2), 1700);
  }
}
