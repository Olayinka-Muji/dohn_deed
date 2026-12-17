/* ------------------------------------------------------------------
 * PROCEDURAL BRAIN ANATOMY
 * Coordinates: x = left(−)/right(+), y = down(−)/up(+), z = front(−)/back(+)
 * Points are sampled densest on the cortical surface and along gyri
 * ridges, so the cloud reads as a folded brain, not a blob.
 * ------------------------------------------------------------------ */
import { Vector3, CatmullRomCurve3 } from 'three';

function ell(x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number) {
  const dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/** normalized "radius" (≤1 inside) of the nearest structure */
export function brainField(x: number, y: number, z: number) {
  const ax = Math.abs(x);
  // cerebral hemispheres: rounder on top, flatter beneath, narrower at the front
  const front = 1 - 0.16 * Math.max(0, -z) / 1.2;
  const ry = y > 0.08 ? 0.66 : 0.5;
  let f = ell(ax, y, z, 0.47, 0.08, 0.0, 0.5 * front, ry, 1.22);
  if (ax < 0.022 && y > -0.1) f = Math.max(f, 1.2); // longitudinal fissure
  f = Math.min(f, ell(ax, y, z, 0.6, -0.26, -0.12, 0.33, 0.27, 0.66)); // temporal lobes
  f = Math.min(f, ell(x, y, z, 0, -0.5, 0.92, 0.66, 0.26, 0.38)); // cerebellum
  f = Math.min(f, ell(x, y, z, 0, -0.78, 0.52, 0.13, 0.38, 0.14)); // brainstem
  return f;
}

/** gyri / sulci pattern on the surface: 0..1 */
function folds(x: number, y: number, z: number) {
  const a = Math.sin(13 * (y * 0.85 + z * 0.55) + 3.2 * Math.sin(7 * x + 2 * z) + 2.1 * Math.sin(5 * z - 3 * y));
  const b = Math.sin(17 * (z * 0.7 - y * 0.4) + 2.4 * Math.sin(9 * y + x * 4));
  return 0.5 + 0.5 * (0.65 * a + 0.35 * b);
}

export function sampleBrain(n: number) {
  const pos = new Float32Array(n * 3);
  const seed = new Float32Array(n);
  const size = new Float32Array(n);
  let i = 0;
  let guard = 0;
  while (i < n && guard++ < n * 80) {
    const x = Math.random() * 2.1 - 1.05;
    const y = Math.random() * 1.9 - 1.18;
    const z = Math.random() * 2.7 - 1.35;
    const f = brainField(x, y, z);
    if (f > 1) continue;
    const surf = f > 0.82 ? (f - 0.82) / 0.18 : 0;
    const p = 0.05 + 0.95 * surf * (0.25 + 0.75 * Math.pow(folds(x, y, z), 2.2));
    if (Math.random() > p) continue;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    seed[i] = Math.random();
    size[i] = surf > 0.4 ? 1 + Math.random() * 1.4 : 0.6 + Math.random() * 0.6;
    i++;
  }
  return { pos: pos.subarray(0, i * 3), seed: seed.subarray(0, i), size: size.subarray(0, i), count: i };
}

const V = (x: number, y: number, z: number) => new Vector3(x, y, z);

/** smooth axon between two neurons, bowing through deeper white matter */
export function axonCurve(a: Vector3, b: Vector3) {
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const len = a.distanceTo(b);
  mid.multiplyScalar(0.55); // pull toward the core
  mid.y += 0.12 * len;
  return new CatmullRomCurve3([a.clone(), mid, b.clone()], false, 'centripetal');
}

/* The visual pathway: how light actually reaches the cortex. */
export const EYES = { r: V(0.3, -0.16, -1.78), l: V(-0.3, -0.16, -1.78) };
export const VISUAL = {
  chiasm: V(0, -0.36, -0.86),
  lgnR: V(0.2, -0.1, -0.05),
  lgnL: V(-0.2, -0.1, -0.05),
  v1R: V(0.12, 0.02, 1.12),
  v1L: V(-0.12, 0.02, 1.12),
};

export function visualPathways() {
  const { chiasm, lgnR, lgnL, v1R, v1L } = VISUAL;
  return [
    new CatmullRomCurve3([EYES.r.clone(), V(0.2, -0.24, -1.3), chiasm.clone()]),
    new CatmullRomCurve3([EYES.l.clone(), V(-0.2, -0.24, -1.3), chiasm.clone()]),
    new CatmullRomCurve3([chiasm.clone(), V(0.16, -0.3, -0.5), lgnR.clone()]),
    new CatmullRomCurve3([chiasm.clone(), V(-0.16, -0.3, -0.5), lgnL.clone()]),
    new CatmullRomCurve3([lgnR.clone(), V(0.42, -0.02, 0.45), v1R.clone()]),
    new CatmullRomCurve3([lgnL.clone(), V(-0.42, -0.02, 0.45), v1L.clone()]),
  ];
}

/** the camera's ride: in through the right pupil → retina → optic nerve → chiasm → thalamus → V1 */
export function journeyCurve() {
  return new CatmullRomCurve3(
    [
      V(0.3, -0.16, -2.25),
      EYES.r.clone(),
      V(0.22, -0.22, -1.32),
      VISUAL.chiasm.clone(),
      V(0.18, -0.26, -0.48),
      VISUAL.lgnR.clone(),
      V(0.42, -0.02, 0.45),
      VISUAL.v1R.clone(),
      V(0.1, 0.5, 1.9),
    ],
    false,
    'centripetal',
    0.4,
  );
}

/** journey captions, keyed by progress along journeyCurve */
export const JOURNEY_STOPS = [
  { at: 0.02, label: "DOHN'S PUPIL // LIGHT ENTERS" },
  { at: 0.12, label: "DOHN'S RETINA // PHOTONS → SIGNAL" },
  { at: 0.27, label: "DOHN'S OPTIC NERVE" },
  { at: 0.4, label: 'OPTIC CHIASM // SIGNALS CROSS' },
  { at: 0.58, label: "DOHN'S THALAMUS // RELAY" },
  { at: 0.78, label: "DOHN'S VISUAL CORTEX // V1" },
];

/** corpus callosum: an arched bundle of fibres bridging the hemispheres */
export function callosumFibres(count: number) {
  const curves: CatmullRomCurve3[] = [];
  for (let i = 0; i < count; i++) {
    const z = -0.62 + (i / (count - 1)) * 1.24;
    const arch = 0.22 + 0.1 * Math.cos((z / 0.62) * Math.PI * 0.5);
    const y = arch + (Math.random() - 0.5) * 0.03;
    curves.push(new CatmullRomCurve3([V(-0.38, y - 0.08, z), V(0, y + 0.02, z), V(0.38, y - 0.08, z)]));
  }
  return curves;
}
export const CALLOSUM_ANCHOR = V(0, 0.36, 0.05);

/** procedural dendritic tree around a soma, as line-segment pairs, with depth 0..1 */
export function dendrites(seedish: number) {
  let s = seedish * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const pts: number[] = [];
  const depth: number[] = [];
  const grow = (o: Vector3, dir: Vector3, len: number, d: number, level: number) => {
    const end = o.clone().add(dir.clone().multiplyScalar(len));
    pts.push(o.x, o.y, o.z, end.x, end.y, end.z);
    depth.push(d, d + 0.34);
    if (level >= 3) return;
    const kids = 2 + (rnd() > 0.6 ? 1 : 0);
    for (let k = 0; k < kids; k++) {
      const nd = dir.clone().add(new Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(1.1)).normalize();
      grow(end, nd, len * (0.55 + rnd() * 0.2), d + 0.34, level + 1);
    }
  };
  const primaries = 5 + Math.floor(rnd() * 3);
  for (let i = 0; i < primaries; i++) {
    const dir = new Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
    grow(new Vector3(), dir, 0.06 + rnd() * 0.04, 0, 1);
  }
  return { pts: new Float32Array(pts), depth: new Float32Array(depth) };
}
