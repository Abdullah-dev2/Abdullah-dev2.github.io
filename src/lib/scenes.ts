/**
 * Living 3D particle sculptures for the unified portfolio showcase.
 *
 * Scene 0 is the 6-layer neural pipeline network; scenes 1..8 are volumetric
 * 3D particle sculptures for each of the 8 portfolio builds. All scenes use
 * deterministic seeds and uniform prefix permutation for the frame governor.
 */

export type Vec3 = [number, number, number];
export type Rand = () => number;

export interface NetworkLayer {
  nodes: number;
  color: [number, number, number];
}

export interface AnimSpec {
  /** 0 = static (use shape.pos), >0 = animated particle role. */
  kind: Uint8Array;
  /** Per-particle stride-3 animation parameters. */
  param: Float32Array;
  eval: (shape: Shape, i: number, time: number, out: Float32Array) => void;
  wrapped?: (shape: Shape, i: number, prevTime: number, time: number) => boolean;
}

export interface Shape {
  /** count × 3 target positions. */
  pos: Float32Array;
  /** count × 4: r, g, b, size multiplier. */
  col: Float32Array;
  anchors: Record<string, Vec3>;
  network?: boolean;
  anim?: AnimSpec;
}

export interface Token {
  text: string;
  lang: 'en' | 'ar';
  concept: number;
}

export const LAYER_GAP = 0.62;
export const HALO_ID = 30;
const TAU = Math.PI * 2;
const wrappedAt = (ph: number, prev: number, t: number, sp: number) => (ph + t * sp) % 1 < (ph + prev * sp) % 1;

export function mulberry32(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand: Rand): number {
  const u = Math.max(1e-6, rand());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

export function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function rotY(x: number, z: number, a: number): [number, number] {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [x * c + z * s, -x * s + z * c];
}

function emptyShape(count: number): Shape {
  return { pos: new Float32Array(count * 3), col: new Float32Array(count * 4), anchors: {} };
}

function makeAnim(count: number, evalFn: AnimSpec['eval'], wrapped?: AnimSpec['wrapped']): AnimSpec {
  return { kind: new Uint8Array(count), param: new Float32Array(count * 3), eval: evalFn, wrapped };
}

function put(shape: Shape, i: number, x: number, y: number, z: number, rgb: readonly number[], size: number) {
  const i3 = i * 3;
  const i4 = i * 4;
  shape.pos[i3] = x;
  shape.pos[i3 + 1] = y;
  shape.pos[i3 + 2] = z;
  shape.col[i4] = rgb[0];
  shape.col[i4 + 1] = rgb[1];
  shape.col[i4 + 2] = rgb[2];
  shape.col[i4 + 3] = size;
}

function dust(shape: Shape, i: number, rand: Rand, rgb: readonly number[] = [0.3, 0.29, 0.27]) {
  put(shape, i, (rand() * 2 - 1) * 1.4, (rand() * 2 - 1) * 0.9, (rand() * 2 - 1) * 0.7, rgb, 0.32 + rand() * 0.2);
}

function spherePt(rand: Rand, rFill: number, rShell: number, fillP = 0.5): Vec3 {
  const u = rand() * 2 - 1;
  const phi = rand() * Math.PI * 2;
  const sq = Math.sqrt(1 - u * u);
  const r = rand() < fillP ? Math.cbrt(rand()) * rFill : rShell + gaussian(rand) * 0.004;
  return [r * sq * Math.cos(phi), r * u, r * sq * Math.sin(phi)];
}

export function flowPoint(shape: Shape, i: number, time: number, out: Float32Array) {
  const anim = shape.anim;
  if (!anim || anim.kind[i] === 0) {
    const i3 = i * 3;
    out[0] = shape.pos[i3];
    out[1] = shape.pos[i3 + 1];
    out[2] = shape.pos[i3 + 2];
    return;
  }
  anim.eval(shape, i, time, out);
}

export function flowWrapped(shape: Shape, i: number, prevTime: number, time: number): boolean {
  const anim = shape.anim;
  if (!anim || anim.kind[i] === 0 || !anim.wrapped) return false;
  return anim.wrapped(shape, i, prevTime, time);
}

/* ----------------------------------------------------- Scene 0: 6-layer hub */

export interface NetworkBuild {
  shape: Shape;
  noise: Float32Array;
  meta: Float32Array;
  delay: Float32Array;
  seed: Float32Array;
  layerX: number[];
}

export function buildNetwork(count: number, layers: NetworkLayer[], rand: Rand): NetworkBuild {
  const L = layers.length;
  const gap = L > 5 ? 2.38 / (L - 1) : LAYER_GAP;
  const layerX = layers.map((_, l) => (l - (L - 1) / 2) * gap);
  const nodes = layers.map((layer, l) => {
    const n = layer.nodes;
    const span = 0.3 + n * 0.088;
    return Array.from({ length: n }, (_, j) => {
      const t = n === 1 ? 0.5 : j / (n - 1);
      return { x: layerX[l], y: (0.5 - t) * span * 2, z: Math.sin((j + l * 0.5) * 2.1) * 0.2, layer: l };
    });
  });
  const edges: { a: (typeof nodes)[0][0]; b: (typeof nodes)[0][0]; layer: number }[] = [];
  for (let l = 0; l < L - 1; l += 1) {
    for (const a of nodes[l]) for (const b of nodes[l + 1]) edges.push({ a, b, layer: l });
  }
  const flatNodes = nodes.flat();

  const shape = emptyShape(count);
  shape.network = true;
  const noise = new Float32Array(count * 3);
  const meta = new Float32Array(count * 3);
  const delay = new Float32Array(count);
  const seed = new Float32Array(count);

  const haloCount = Math.floor(count * 0.04);
  const nodeCount = Math.floor(count * 0.42);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    let x: number;
    let y: number;
    let z: number;
    let rgb: number[];
    let size: number;

    if (i < haloCount) {
      const [sx, sy, sz] = spherePt(rand, 1.8, 1.9, 1);
      x = sx * 0.85;
      y = sy * 0.55;
      z = sz * 0.55;
      rgb = [0.42, 0.4, 0.38];
      meta[i3] = HALO_ID;
      meta[i3 + 1] = 0;
      meta[i3 + 2] = -9;
      size = 0.38 + rand() * 0.3;
    } else if (i < haloCount + nodeCount) {
      const node = flatNodes[(i - haloCount) % flatNodes.length];
      const c = layers[node.layer].color;
      const core = rand() < 0.52;
      const [sx, sy, sz] = core ? spherePt(rand, 0.022, 0.022, 1) : spherePt(rand, 0.046, 0.048, 0);
      x = node.x + sx;
      y = node.y + sy;
      z = node.z + sz;
      const v = core ? 1.05 : 0.78 + rand() * 0.2;
      rgb = [Math.min(1, c[0] * v), Math.min(1, c[1] * v), Math.min(1, c[2] * v)];
      meta[i3] = node.layer;
      meta[i3 + 1] = 1;
      meta[i3 + 2] = node.layer;
      size = core ? 0.68 + rand() * 0.35 : 0.48 + rand() * 0.22;
    } else {
      const e = edges[Math.floor(rand() * edges.length)];
      const t = rand();
      const arch = Math.sin(Math.PI * t) * 0.06;
      x = e.a.x + (e.b.x - e.a.x) * t + gaussian(rand) * 0.0025;
      y = e.a.y + (e.b.y - e.a.y) * t + gaussian(rand) * 0.0025;
      z = e.a.z + (e.b.z - e.a.z) * t + arch + gaussian(rand) * 0.0025;
      const ca = layers[e.layer].color;
      const cb = layers[e.layer + 1].color;
      rgb = [0, 1, 2].map((k) => (ca[k] * (1 - t) + cb[k] * t) * 0.54);
      meta[i3] = 10 + e.layer;
      meta[i3 + 1] = 0;
      meta[i3 + 2] = e.layer + t;
      size = 0.46 + rand() * 0.14;
    }

    put(shape, i, x, y, z, rgb, size);

    const [nx, ny, nz] = spherePt(rand, 1.7, 1.7, 1);
    noise[i3] = nx * 1.25;
    noise[i3 + 1] = ny * 0.85;
    noise[i3 + 2] = nz;

    seed[i] = rand();
    const lx = (x - layerX[0]) / (layerX[L - 1] - layerX[0] || 1);
    delay[i] = Math.min(1, (rand() * 0.55 + Math.min(1, Math.max(0, lx)) * 0.5) / 1.05);
  }

  for (let l = 0; l < L; l += 1) {
    shape.anchors[`layer-${l}`] = [layerX[l], -0.96, 0];
    shape.anchors[`layer-center-${l}`] = [layerX[l], 0, 0];
  }

  return { shape, noise, meta, delay, seed, layerX };
}

/* ------------------------------------------------------------- 2D sampling */

function makeCanvas(w: number, h: number): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(w));
  canvas.height = Math.max(1, Math.ceil(h));
  try {
    return canvas.getContext('2d', { willReadFrequently: true });
  } catch {
    return null;
  }
}

function maskOf(ctx: CanvasRenderingContext2D, threshold = 110): Int32Array {
  const { width, height } = ctx.canvas;
  const data = ctx.getImageData(0, 0, width, height).data;
  let n = 0;
  for (let p = 3; p < data.length; p += 4) if (data[p] > threshold) n += 1;
  const out = new Int32Array(n);
  let k = 0;
  for (let p = 0, idx = 0; p < data.length; p += 4, idx += 1) if (data[p + 3] > threshold) out[k++] = idx;
  return out;
}

/* ----------------------------- Scene 1: GoCare recommender (stream + twins) */

const FLOW_RING = 0.3;
const FLOW_SPAN = 1.16;
const REC_SPEED = 0.24;
const REC_CLUSTERS: Vec3[] = [
  [-0.52, 0.56, 0.16],
  [0.52, 0.56, -0.14],
  [-0.52, -0.56, -0.14],
  [0.52, -0.56, 0.16],
];

function evalRecommender(shape: Shape, i: number, time: number, out: Float32Array) {
  const anim = shape.anim!;
  const k = anim.kind[i];
  const i3 = i * 3;
  if (k === 3) {
    const ph = anim.param[i3];
    out[0] = shape.pos[i3] + Math.sin(time * 1.2 + ph) * 0.03;
    out[1] = shape.pos[i3 + 1] + Math.cos(time * 1.4 + ph) * 0.035;
    out[2] = shape.pos[i3 + 2] + Math.sin(time * 0.9 + ph) * 0.03;
    return;
  }
  let u = (anim.param[i3 + 2] + time * REC_SPEED) % 1;
  if (u < 0) u += 1;
  const inbound = k === 1;
  const x = inbound ? -0.04 - FLOW_SPAN * (1 - u) : 0.04 + FLOW_SPAN * u;
  const c = Math.min(1, Math.abs(x) / (FLOW_SPAN + 0.04));
  const squeeze = 0.14 + 0.86 * Math.pow(c, 1.25);
  const edge = smoothstep(0.84, 1, c);
  out[0] = x;
  out[1] = anim.param[i3] * squeeze;
  out[2] = anim.param[i3 + 1] * squeeze - edge * 1.35;
}

function wrapRecommender(shape: Shape, i: number, prevTime: number, time: number): boolean {
  const anim = shape.anim!;
  const k = anim.kind[i];
  return (k === 1 || k === 2) && wrappedAt(anim.param[i * 3 + 2], prevTime, time, REC_SPEED);
}

export function buildRecommender(count: number, rand: Rand): Shape {
  const shape = emptyShape(count);
  const anim = makeAnim(count, evalRecommender, wrapRecommender);
  shape.anim = anim;

  const ringCount = Math.floor(count * 0.25);
  const streamCount = Math.floor(count * 0.47);
  const clusterCount = Math.floor(count * 0.22);
  const ct = Math.cos(0.95);
  const st = Math.sin(0.95);
  const tmp = new Float32Array(3);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    if (i < ringCount) {
      const second = i % 2 === 1;
      const th = rand() * Math.PI * 2;
      const ph = rand() * Math.PI * 2;
      const r = 0.02 + Math.abs(gaussian(rand)) * 0.004;
      const R = (second ? FLOW_RING * 0.78 : FLOW_RING) + r * Math.cos(ph);
      const xOff = second ? -0.07 : 0.07;
      const x0 = r * Math.sin(ph);
      const z0 = R * Math.sin(th);
      put(
        shape,
        i,
        xOff + x0 * ct + z0 * st,
        R * Math.cos(th),
        -x0 * st + z0 * ct,
        second ? [0.56, 0.84, 0.66] : [1, 0.52, 0.25],
        0.52 + rand() * 0.18,
      );
    } else if (i < ringCount + streamCount) {
      const inbound = (i - ringCount) % 2 === 0;
      const lanes = 9;
      const packets = 14;
      const j = Math.floor(rand() * lanes);
      anim.kind[i] = inbound ? 1 : 2;
      anim.param[i3] = (j / (lanes - 1) - 0.5) * 1.05 + gaussian(rand) * 0.011;
      anim.param[i3 + 1] = (((j * 5) % lanes) / (lanes - 1) - 0.5) * 0.62 + gaussian(rand) * 0.011;
      const p = Math.floor(rand() * packets);
      anim.param[i3 + 2] = (((p + gaussian(rand) * 0.15 + j * 0.37) / packets) % 1 + 1) % 1;
      evalRecommender(shape, i, 0, tmp);
      put(shape, i, tmp[0], tmp[1], tmp[2], inbound ? [0.52, 0.7, 0.92] : [1, 0.5, 0.22], 0.46 + rand() * 0.15);
    } else if (i < ringCount + streamCount + clusterCount) {
      const cIdx = (i - ringCount - streamCount) % REC_CLUSTERS.length;
      const c = REC_CLUSTERS[cIdx];
      const ar = i % 2 === 0;
      const lobe = ar ? 0.036 : -0.036;
      const [sx, sy, sz] = spherePt(rand, 0.095, 0.11, 0.75);
      anim.kind[i] = 3;
      anim.param[i3] = cIdx * 1.6 + rand() * 0.4;
      put(shape, i, c[0] + lobe + sx, c[1] + sy, c[2] + sz, ar ? [0.96, 0.9, 0.78] : [0.56, 0.84, 0.66], 0.44 + rand() * 0.16);
    } else {
      dust(shape, i, rand);
    }
  }
  shape.anchors.recIn = [-0.84, 0.28, 0];
  shape.anchors.recOut = [0.84, 0.28, 0];
  shape.anchors.recTwin = [-0.52, 0.74, 0];
  shape.anchors.recCore = [0, -0.45, 0];
  return shape;
}

/* ----------------------------- Scene 2: LLM Council (ring -> chairman core) */

const COUNCIL_NODES = 5;
const COUNCIL_RAD = 0.74;
const COUNCIL_SPEED = 0.26;

function councilCenter(idx: number, time: number): Vec3 {
  const ang = (idx / COUNCIL_NODES) * Math.PI * 2 + time * 0.3;
  return [Math.cos(ang) * COUNCIL_RAD, Math.sin(ang) * COUNCIL_RAD * 0.68, Math.sin(ang + 0.8) * 0.3];
}

function evalCouncil(shape: Shape, i: number, time: number, out: Float32Array) {
  const anim = shape.anim!;
  const k = anim.kind[i];
  const i3 = i * 3;
  if (k === 1) {
    const idx = Math.round(anim.param[i3]);
    const c = councilCenter(idx, time);
    out[0] = c[0] + shape.pos[i3];
    out[1] = c[1] + shape.pos[i3 + 1];
    out[2] = c[2] + shape.pos[i3 + 2];
    return;
  }
  if (k === 2) {
    const fromIdx = Math.round(anim.param[i3]);
    const toIdx = Math.round(anim.param[i3 + 1]);
    let u = (anim.param[i3 + 2] + time * COUNCIL_SPEED) % 1;
    if (u < 0) u += 1;
    const a = councilCenter(fromIdx, time);
    const b: Vec3 = toIdx < 0 ? [0, 0, 0] : councilCenter(toIdx, time);
    const arc = toIdx < 0 ? Math.sin(Math.PI * u) * 0.06 : Math.sin(Math.PI * u) * 0.12;
    out[0] = a[0] + (b[0] - a[0]) * u + shape.pos[i3];
    out[1] = a[1] + (b[1] - a[1]) * u + shape.pos[i3 + 1] + arc;
    out[2] = a[2] + (b[2] - a[2]) * u + shape.pos[i3 + 2];
    return;
  }
  const pulse = 1 + Math.sin(time * 2.2 + anim.param[i3]) * 0.06;
  out[0] = shape.pos[i3] * pulse;
  out[1] = shape.pos[i3 + 1] * pulse;
  out[2] = shape.pos[i3 + 2] * pulse;
}

function wrapCouncil(shape: Shape, i: number, prevTime: number, time: number): boolean {
  const anim = shape.anim!;
  return anim.kind[i] === 2 && wrappedAt(anim.param[i * 3 + 2], prevTime, time, COUNCIL_SPEED);
}

export function buildCouncil(count: number, rand: Rand): Shape {
  const shape = emptyShape(count);
  const anim = makeAnim(count, evalCouncil, wrapCouncil);
  shape.anim = anim;

  const coreCount = Math.floor(count * 0.22);
  const modelCount = Math.floor(count * 0.36);
  const beamCount = Math.floor(count * 0.36);
  const modelColors: [number, number, number][] = [
    [0.54, 0.74, 0.96],
    [0.8, 0.64, 0.96],
    [0.54, 0.86, 0.68],
    [0.98, 0.8, 0.5],
    [0.94, 0.64, 0.76],
  ];

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    if (i < coreCount) {
      // Holographic dual-shell chairman core (avoid solid white blowout)
      const [sx, sy, sz] = spherePt(rand, 0.11, 0.175, 0.35);
      anim.kind[i] = 3;
      anim.param[i3] = rand() * 6.28;
      put(shape, i, sx, sy, sz, rand() < 0.65 ? [1, 0.5, 0.2] : [1, 0.82, 0.54], 0.54 + rand() * 0.22);
    } else if (i < coreCount + modelCount) {
      const idx = (i - coreCount) % COUNCIL_NODES;
      const [sx, sy, sz] = spherePt(rand, 0.06, 0.098, 0.32);
      anim.kind[i] = 1;
      anim.param[i3] = idx;
      put(shape, i, sx, sy, sz, modelColors[idx], 0.52 + rand() * 0.2);
    } else if (i < coreCount + modelCount + beamCount) {
      const toChairman = (i - coreCount - modelCount) % 3 !== 0;
      const fromIdx = Math.floor(rand() * COUNCIL_NODES);
      const step = (i % 2) + 1;
      anim.kind[i] = 2;
      anim.param[i3] = fromIdx;
      anim.param[i3 + 1] = toChairman ? -1 : (fromIdx + step) % COUNCIL_NODES;
      anim.param[i3 + 2] = rand();
      put(
        shape,
        i,
        gaussian(rand) * 0.009,
        gaussian(rand) * 0.009,
        gaussian(rand) * 0.009,
        toChairman ? [1, 0.55, 0.26] : [0.76, 0.68, 0.92],
        0.45 + rand() * 0.15,
      );
    } else {
      dust(shape, i, rand);
    }
  }
  shape.anchors.councilRing = [-0.7, 0.62, 0];
  shape.anchors.chairmanCore = [0, -0.32, 0];
  return shape;
}

/* --------------- Scene 3: NEO Arabic Eval (3D gyroscopic 18-slice astrolabe) */

const NEO_SLICES = 18;
const neoR = (s: number) => 0.61 + ((s * 7) % 5) * 0.026 - (s % 2) * 0.05;
const NEO_WORDS: { text: string; ar: boolean; pos: Vec3 }[] = [
  { text: 'سعودي', ar: true, pos: [-0.88, 0.54, 0.16] },
  { text: 'MMLU', ar: false, pos: [0.88, 0.54, -0.14] },
  { text: 'عربي', ar: true, pos: [-0.9, -0.52, -0.12] },
  { text: 'pass@1', ar: false, pos: [0.86, -0.52, 0.16] },
];

function evalNeo(shape: Shape, i: number, time: number, out: Float32Array) {
  const anim = shape.anim!;
  const k = anim.kind[i];
  const i3 = i * 3;
  if (k === 1) {
    const rot = time * 0.24;
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    const bx = shape.pos[i3];
    const by = shape.pos[i3 + 1];
    const slice = anim.param[i3];
    const lift = Math.max(0, Math.cos(time * 1.9 - (slice / NEO_SLICES) * Math.PI * 2)) * 0.085;
    out[0] = bx * c - by * s;
    out[1] = (bx * s + by * c) * 0.86;
    out[2] = shape.pos[i3 + 2] + lift;
    return;
  }
  if (k === 3) {
    const [rx, rz] = rotY(shape.pos[i3], shape.pos[i3 + 2], time * 0.52);
    out[0] = rx;
    out[1] = shape.pos[i3 + 1];
    out[2] = rz;
    return;
  }
  const ph = anim.param[i3];
  out[0] = shape.pos[i3];
  out[1] = shape.pos[i3 + 1] + Math.sin(time * 1.3 + ph) * 0.03;
  out[2] = shape.pos[i3 + 2] + Math.cos(time * 1.1 + ph) * 0.025;
}

export function buildNeoEval(count: number, rand: Rand): Shape {
  const shape = emptyShape(count);
  const anim = makeAnim(count, evalNeo);
  shape.anim = anim;

  const spokeCount = Math.floor(count * 0.3);
  const polyCount = Math.floor(count * 0.22);
  const gyroCount = Math.floor(count * 0.16);
  const glyphCount = Math.floor(count * 0.24);

  let i = 0;
  for (; i < spokeCount; i += 1) {
    const s = i % NEO_SLICES;
    const ang = (s / NEO_SLICES) * Math.PI * 2;
    const maxR = neoR(s);
    const tip = rand() < 0.2;
    const r = tip ? maxR : rand() * maxR;
    anim.kind[i] = 1;
    anim.param[i * 3] = s;
    put(
      shape,
      i,
      Math.cos(ang) * r + gaussian(rand) * 0.003,
      Math.sin(ang) * r + gaussian(rand) * 0.003,
      tip ? 0.035 : 0,
      tip ? [1, 0.52, 0.22] : [0.97, 0.8, 0.5],
      tip ? 0.68 + rand() * 0.2 : 0.44 + rand() * 0.14,
    );
  }
  for (; i < spokeCount + polyCount; i += 1) {
    const s = i % NEO_SLICES;
    const sNext = (s + 1) % NEO_SLICES;
    const a0 = (s / NEO_SLICES) * Math.PI * 2;
    const a1 = (sNext / NEO_SLICES) * Math.PI * 2;
    const t = rand();
    anim.kind[i] = 1;
    anim.param[i * 3] = s + t;
    put(
      shape,
      i,
      Math.cos(a0) * neoR(s) * (1 - t) + Math.cos(a1) * neoR(sNext) * t,
      Math.sin(a0) * neoR(s) * (1 - t) + Math.sin(a1) * neoR(sNext) * t,
      0.025 + gaussian(rand) * 0.005,
      [1, 0.55, 0.24],
      0.52 + rand() * 0.15,
    );
  }
  for (; i < spokeCount + polyCount + gyroCount; i += 1) {
    const ang = rand() * Math.PI * 2;
    const second = i % 2 === 0;
    const R = second ? 0.74 : 0.42;
    anim.kind[i] = second ? 3 : 1;
    anim.param[i * 3] = (ang / (Math.PI * 2)) * NEO_SLICES;
    const x = Math.cos(ang) * R;
    const y = Math.sin(ang) * R;
    put(shape, i, x, second ? y * 0.72 : y, second ? y * 0.5 : -0.02, second ? [0.68, 0.62, 0.88] : [0.46, 0.45, 0.42], 0.42);
  }

  // Wide 480x150 canvas so "pass@1" and Arabic words never clip at the edges
  const perWord = Math.floor(glyphCount / NEO_WORDS.length);
  const GW = 480;
  const GH = 150;
  for (let wIdx = 0; wIdx < NEO_WORDS.length; wIdx += 1) {
    const word = NEO_WORDS[wIdx];
    const fontPx = 100;
    const ctx = makeCanvas(GW, GH);
    let mask: Int32Array = new Int32Array(0);
    if (ctx) {
      ctx.font = word.ar
        ? `500 ${fontPx}px "Noto Sans Arabic", "Segoe UI", Tahoma, sans-serif`
        : `500 ${fontPx}px "JetBrains Mono Variable", "JetBrains Mono", monospace`;
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (word.ar) ctx.direction = 'rtl';
      ctx.fillText(word.text, GW / 2, GH / 2);
      mask = maskOf(ctx);
    }
    const scale = 0.19 / fontPx;
    for (let q = 0; q < perWord && i < count; q += 1, i += 1) {
      let lx: number;
      let ly: number;
      if (mask.length > 0) {
        const p = mask[Math.floor(rand() * mask.length)];
        lx = ((p % GW) - GW / 2 + rand() - 0.5) * scale;
        ly = -(Math.floor(p / GW) - GH / 2 + rand() - 0.5) * scale;
      } else {
        lx = (rand() - 0.5) * 0.28;
        ly = (rand() - 0.5) * 0.1;
      }
      anim.kind[i] = 2;
      anim.param[i * 3] = wIdx * 1.7;
      put(
        shape,
        i,
        word.pos[0] + lx,
        word.pos[1] + ly,
        word.pos[2] + gaussian(rand) * 0.005,
        word.ar ? [0.96, 0.9, 0.82] : [0.56, 0.74, 0.92],
        0.5 + rand() * 0.15,
      );
    }
  }
  for (; i < count; i += 1) dust(shape, i, rand);

  shape.anchors.neoTop = [0, 0.74, 0];
  shape.anchors.neoBot = [0, -0.74, 0];
  return shape;
}

/* ----------- Scene 4: GoCare AI Agents (3D faceted crystal + 3 agent orbits) */

function agentOrbit(idx: number, phaseOffset: number, time: number): Vec3 {
  const ang = time * 0.65 + phaseOffset + (idx * Math.PI * 2) / 3;
  const tilt = (idx - 1) * 0.58;
  const rx = Math.cos(ang) * 0.82;
  const ry0 = Math.sin(ang) * 0.34;
  const rz0 = Math.sin(ang) * 0.52;
  return [rx, ry0 * Math.cos(tilt) - rz0 * Math.sin(tilt), ry0 * Math.sin(tilt) + rz0 * Math.cos(tilt)];
}

function evalAgents(shape: Shape, i: number, time: number, out: Float32Array) {
  const anim = shape.anim!;
  const k = anim.kind[i];
  const i3 = i * 3;
  if (k === 1) {
    // Glowing 3D circular laser scan halo sweeping vertically across the faceted crystal
    const scanY = Math.sin(time * 1.85) * 0.4;
    out[0] = shape.pos[i3];
    out[1] = scanY + shape.pos[i3 + 1];
    out[2] = shape.pos[i3 + 2];
    return;
  }
  if (k === 2) {
    // 3 orbiting specialist agent spheres + comet tails
    const idx = Math.round(anim.param[i3]);
    const lag = anim.param[i3 + 1];
    const c = agentOrbit(idx, -lag, time);
    out[0] = c[0] + shape.pos[i3];
    out[1] = c[1] + shape.pos[i3 + 1];
    out[2] = c[2] + shape.pos[i3 + 2];
    return;
  }
  const [rx, rz] = rotY(shape.pos[i3], shape.pos[i3 + 2], time * 0.35);
  out[0] = rx;
  out[1] = shape.pos[i3 + 1];
  out[2] = rz;
}

export function buildAgents(count: number, rand: Rand): Shape {
  const shape = emptyShape(count);
  const anim = makeAnim(count, evalAgents);
  shape.anim = anim;

  const prismCount = Math.floor(count * 0.34);
  const scanCount = Math.floor(count * 0.16);
  const satCount = Math.floor(count * 0.24);
  const trailCount = Math.floor(count * 0.18);
  const agentCols: [number, number, number][] = [
    [0.52, 0.76, 0.96],
    [0.48, 0.88, 0.64],
    [1, 0.52, 0.22],
  ];

  let i = 0;
  // Smooth 3D revolved holographic cosmetics serum bottle (22 horizontal scan-contour rings)
  const bottleRings = 22;
  for (; i < prismCount; i += 1) {
    anim.kind[i] = 3;
    const rIdx = i % bottleRings;
    const v = rIdx / (bottleRings - 1); // 0 = base (-0.42) -> 1 = dropper bulb top (+0.42)
    const y = -0.42 + v * 0.84;
    let rad: number;
    let rgb: [number, number, number];
    if (v < 0.56) {
      // Rounded glass serum body with slight base/shoulder bevel
      const bodyT = v / 0.56;
      const bevel = Math.min(1, Math.min(bodyT * 8, (1 - bodyT) * 5));
      rad = 0.06 + 0.165 * Math.pow(bevel, 0.45);
      rgb = [0.86, 0.88, 0.94];
    } else if (v < 0.72) {
      // Warm gold metallic dropper collar
      rad = 0.115;
      rgb = [1, 0.74, 0.44];
    } else {
      // Tapered rubber dropper bulb
      const bulbT = (v - 0.72) / 0.28;
      rad = 0.075 * Math.sqrt(Math.max(0.05, 1 - bulbT * bulbT * 0.92));
      rgb = [0.94, 0.9, 0.86];
    }
    const th = rand() * Math.PI * 2;
    put(
      shape,
      i,
      Math.cos(th) * rad,
      y + gaussian(rand) * 0.003,
      Math.sin(th) * rad,
      rgb,
      0.48 + rand() * 0.14,
    );
  }
  // Glowing green 0-100 circular laser scan ring around the prism
  for (; i < prismCount + scanCount; i += 1) {
    const th = rand() * Math.PI * 2;
    const rad = 0.34 + gaussian(rand) * 0.012;
    anim.kind[i] = 1;
    put(shape, i, Math.cos(th) * rad, gaussian(rand) * 0.006, Math.sin(th) * rad, [0.48, 0.9, 0.64], 0.62 + rand() * 0.2);
  }
  // 3 Specialist Agent spheres
  for (; i < prismCount + scanCount + satCount; i += 1) {
    const idx = i % 3;
    const [sx, sy, sz] = spherePt(rand, 0.055, 0.09, 0.35);
    anim.kind[i] = 2;
    anim.param[i * 3] = idx;
    anim.param[i * 3 + 1] = 0;
    put(shape, i, sx, sy, sz, agentCols[idx], 0.56 + rand() * 0.2);
  }
  // Curved 3D orbital comet trails behind the 3 agents
  for (; i < prismCount + scanCount + satCount + trailCount; i += 1) {
    const idx = i % 3;
    const lag = rand() * Math.PI * 2;
    anim.kind[i] = 2;
    anim.param[i * 3] = idx;
    anim.param[i * 3 + 1] = lag;
    const fade = 0.42 + 0.45 * (1 - lag / (Math.PI * 2));
    const c = agentCols[idx];
    put(
      shape,
      i,
      gaussian(rand) * 0.006,
      gaussian(rand) * 0.006,
      gaussian(rand) * 0.006,
      [c[0] * fade, c[1] * fade, c[2] * fade],
      0.42 + rand() * 0.12,
    );
  }
  for (; i < count; i += 1) dust(shape, i, rand);

  shape.anchors.agentScan = [0, 0.58, 0];
  shape.anchors.agentTriad = [0, -0.62, 0];
  return shape;
}

/* --------------------- Scene 5: SeaZera (swimming 3D fish + YOLO + U-Net) */

const FISH_BODY =
  'M 102 146 C 122 102, 188 84, 286 84 C 368 84, 424 108, 452 136 L 452 148 C 424 178, 368 200, 286 200 C 188 200, 122 184, 102 146 Z';
const FISH_FINS = [
  'M 218 86 C 275 56, 355 58, 412 88 L 402 104 C 345 86, 275 84, 224 102 Z',
  'M 442 134 L 516 86 L 502 142 L 516 198 L 442 150 Z',
  'M 342 192 L 406 208 L 394 182 Z',
  'M 225 190 L 258 214 L 266 193 Z',
];
const FISH_LESIONS: [number, number, number, number][] = [
  [326, 146, 33, 24],
  [217, 153, 18, 14],
  [395, 130, 12, 10],
];
const FISH_BOX = { x0: 92, y0: 62, x1: 526, y1: 222 };
const FISH_SCALE = 2.15 / (FISH_BOX.x1 - FISH_BOX.x0);
const FISH_CX = (FISH_BOX.x0 + FISH_BOX.x1) / 2;
const FISH_CY = (FISH_BOX.y0 + FISH_BOX.y1) / 2;

function fishToModel(px: number, py: number): [number, number] {
  return [(px - FISH_CX) * FISH_SCALE, -(py - FISH_CY) * FISH_SCALE];
}

function evalFish(shape: Shape, i: number, time: number, out: Float32Array) {
  const i3 = i * 3;
  const bx = shape.pos[i3];
  const tailW = Math.max(0, (bx + 0.85) / 1.9);
  out[0] = bx;
  out[1] = shape.pos[i3 + 1] + Math.sin(time * 1.5) * 0.018;
  out[2] = shape.pos[i3 + 2] + Math.sin(time * 2.3 - bx * 2.8) * tailW * 0.085;
}

export function buildFish(count: number, rand: Rand): Shape {
  const shape = emptyShape(count);
  const anim = makeAnim(count, evalFish);
  shape.anim = anim;
  const R = 2;
  const W = 600 * R;
  const H = 270 * R;

  const layer = (draw: (ctx: CanvasRenderingContext2D) => void): Int32Array => {
    const ctx = makeCanvas(W, H);
    if (!ctx || typeof Path2D === 'undefined') return new Int32Array(0);
    ctx.scale(R, R);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#fff';
    draw(ctx);
    return maskOf(ctx);
  };

  const body = layer((ctx) => ctx.fill(new Path2D(FISH_BODY)));
  const outline = layer((ctx) => {
    ctx.lineWidth = 2.4;
    ctx.stroke(new Path2D(FISH_BODY));
    ctx.beginPath();
    ctx.arc(144, 130, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(188, 102);
    ctx.bezierCurveTo(198, 130, 198, 158, 185, 184);
    ctx.stroke();
  });
  const fins = layer((ctx) => FISH_FINS.forEach((d) => ctx.fill(new Path2D(d))));
  const lesions = layer((ctx) => {
    for (const [lx, ly, rx, ry] of FISH_LESIONS) {
      ctx.beginPath();
      ctx.ellipse(lx, ly, rx, ry, 0.15, 0, TAU);
      ctx.fill();
    }
  });

  const fromMask = (mask: Int32Array): [number, number] => {
    if (mask.length === 0) return [(rand() * 2 - 1) * 0.8, (rand() * 2 - 1) * 0.24];
    const p = mask[Math.floor(rand() * mask.length)];
    return fishToModel(((p % W) + rand() - 0.5) / R, (Math.floor(p / W) + rand() - 0.5) / R);
  };

  const n = {
    body: Math.floor(count * 0.42),
    lesion: Math.floor(count * 0.1),
    outline: Math.floor(count * 0.13),
    fins: Math.floor(count * 0.1),
    box: Math.floor(count * 0.11),
  };
  const halfH = 0.3;
  const perimeter = 2 * (FISH_BOX.x1 - FISH_BOX.x0 + FISH_BOX.y1 - FISH_BOX.y0);

  for (let i = 0; i < count; i += 1) {
    let idx = i;
    if (idx < n.body) {
      const p = fromMask(body);
      const t = Math.max(0, 1 - (p[1] / halfH) ** 2);
      const v = 0.85 + rand() * 0.25;
      anim.kind[i] = 1;
      put(shape, i, p[0], p[1], (rand() * 2 - 1) * 0.14 * Math.sqrt(t), [0.55 * v, 0.68 * v, 0.82 * v], 0.54 + rand() * 0.18);
      continue;
    }
    idx -= n.body;
    if (idx < n.lesion) {
      const p = fromMask(lesions);
      anim.kind[i] = 1;
      put(shape, i, p[0], p[1], 0.07 + rand() * 0.05, rand() < 0.6 ? [1, 0.42, 0.16] : [1, 0.64, 0.36], 0.66 + rand() * 0.22);
      continue;
    }
    idx -= n.lesion;
    if (idx < n.outline) {
      const p = fromMask(outline);
      anim.kind[i] = 1;
      put(shape, i, p[0], p[1], gaussian(rand) * 0.01, [0.82, 0.88, 0.94], 0.52 + rand() * 0.15);
      continue;
    }
    idx -= n.outline;
    if (idx < n.fins) {
      const p = fromMask(fins);
      anim.kind[i] = 1;
      put(shape, i, p[0], p[1], gaussian(rand) * 0.02, [0.52, 0.62, 0.74], 0.5 + rand() * 0.15);
      continue;
    }
    idx -= n.fins;
    if (idx < n.box) {
      let s = rand() * perimeter;
      while (s % 9 > 5) s = rand() * perimeter;
      const w = FISH_BOX.x1 - FISH_BOX.x0;
      const h = FISH_BOX.y1 - FISH_BOX.y0;
      let px: number;
      let py: number;
      if (s < w) [px, py] = [FISH_BOX.x0 + s, FISH_BOX.y0];
      else if (s < w + h) [px, py] = [FISH_BOX.x1, FISH_BOX.y0 + (s - w)];
      else if (s < 2 * w + h) [px, py] = [FISH_BOX.x1 - (s - w - h), FISH_BOX.y1];
      else [px, py] = [FISH_BOX.x0, FISH_BOX.y1 - (s - 2 * w - h)];
      const [x, y] = fishToModel(px, py);
      put(shape, i, x + gaussian(rand) * 0.002, y + gaussian(rand) * 0.002, 0, [0.5, 0.86, 0.62], 0.52 + rand() * 0.12);
      continue;
    }
    dust(shape, i, rand, [0.26, 0.33, 0.4]);
  }

  const [bx, by] = fishToModel(FISH_BOX.x0, FISH_BOX.y0);
  const [lx, ly] = fishToModel(326, 236);
  shape.anchors.box = [bx, by + 0.02, 0];
  shape.anchors.lesion = [lx, ly, 0];
  return shape;
}

/* ----- Scene 6: Adwat AI Platform (3D hexagonal control-plane constellation) */

const PLAT_NODES: Vec3[] = [
  [0, 0, 0.06],
  [0.72, 0.34, -0.06],
  [0.72, -0.34, 0.08],
  [0, 0.58, -0.1],
  [0, -0.58, 0.1],
  [-0.72, 0.34, 0.08],
  [-0.72, -0.34, -0.06],
];

function evalPlatform(shape: Shape, i: number, time: number, out: Float32Array) {
  const anim = shape.anim!;
  const k = anim.kind[i];
  const i3 = i * 3;
  if (k === 2) {
    // Live release / rollback deployment stream between central registry and 6 product pods
    const pod = Math.round(anim.param[i3]);
    const outbound = anim.param[i3 + 1] > 0;
    let u = (anim.param[i3 + 2] + time * 0.28) % 1;
    if (u < 0) u += 1;
    const t = outbound ? u : 1 - u;
    const b = PLAT_NODES[pod];
    const arc = Math.sin(Math.PI * t) * (outbound ? 0.1 : -0.08);
    out[0] = b[0] * t + shape.pos[i3];
    out[1] = b[1] * t + shape.pos[i3 + 1];
    out[2] = 0.06 * (1 - t) + b[2] * t + arc;
    return;
  }
  const pod = anim.param[i3];
  const wave = Math.sin(time * 1.7 - pod * 0.8);
  out[0] = shape.pos[i3];
  out[1] = shape.pos[i3 + 1] + wave * 0.022;
  out[2] = shape.pos[i3 + 2] + wave * 0.04;
}

function wrapPlatform(shape: Shape, i: number, prevTime: number, time: number): boolean {
  const anim = shape.anim!;
  return anim.kind[i] === 2 && wrappedAt(anim.param[i * 3 + 2], prevTime, time, 0.28);
}

export function buildPlatform(count: number, rand: Rand): Shape {
  const shape = emptyShape(count);
  const anim = makeAnim(count, evalPlatform, wrapPlatform);
  shape.anim = anim;

  const podTotal = Math.floor(count * 0.64);
  const streamTotal = Math.floor(count * 0.28);
  const perPod = Math.floor(podTotal / PLAT_NODES.length);

  let i = 0;
  // 7 3D isometric hexagonal release pods (central hub + 6 product modules)
  for (let p = 0; p < PLAT_NODES.length; p += 1) {
    const c = PLAT_NODES[p];
    const isHub = p === 0;
    const rad = isHub ? 0.24 : 0.16;
    const depth = isHub ? 0.11 : 0.075;
    for (let q = 0; q < perPod && i < count; q += 1, i += 1) {
      anim.kind[i] = 1;
      anim.param[i * 3] = p;
      const side = q % 6;
      const a0 = (side / 6) * Math.PI * 2 + Math.PI / 6;
      const a1 = ((side + 1) / 6) * Math.PI * 2 + Math.PI / 6;
      const pick = rand();
      let lx: number;
      let ly: number;
      let lz: number;
      let rgb: [number, number, number];
      if (pick < 0.62) {
        // Front & back hexagonal prism faces
        const t = rand();
        const front = q % 2 === 0;
        lx = (Math.cos(a0) * (1 - t) + Math.cos(a1) * t) * rad;
        ly = (Math.sin(a0) * (1 - t) + Math.sin(a1) * t) * rad * 0.85;
        lz = front ? depth : -depth;
        rgb = isHub ? [1, 0.52, 0.22] : front ? [0.88, 0.85, 0.8] : [0.46, 0.45, 0.42];
      } else if (pick < 0.84) {
        // Prism vertical struts
        lx = Math.cos(a0) * rad;
        ly = Math.sin(a0) * rad * 0.85;
        lz = (rand() * 2 - 1) * depth;
        rgb = isHub ? [1, 0.72, 0.44] : [0.58, 0.72, 0.88];
      } else {
        // Live status indicator jewel inside each pod
        const [sx, sy, sz] = spherePt(rand, 0.032, 0.035, 1);
        lx = sx;
        ly = sy;
        lz = sz;
        rgb = p % 3 === 2 ? [1, 0.52, 0.24] : [0.5, 0.88, 0.64];
      }
      put(shape, i, c[0] + lx, c[1] + ly, c[2] + lz, rgb, isHub ? 0.56 + rand() * 0.18 : 0.48 + rand() * 0.15);
    }
  }
  for (; i < podTotal + streamTotal && i < count; i += 1) {
    const pod = 1 + (i % (PLAT_NODES.length - 1));
    const outbound = i % 3 !== 0;
    anim.kind[i] = 2;
    anim.param[i * 3] = pod;
    anim.param[i * 3 + 1] = outbound ? 1 : -1;
    anim.param[i * 3 + 2] = rand();
    put(
      shape,
      i,
      gaussian(rand) * 0.008,
      gaussian(rand) * 0.008,
      0,
      outbound ? [0.5, 0.86, 0.64] : [1, 0.54, 0.26],
      0.46 + rand() * 0.14,
    );
  }
  for (; i < count; i += 1) dust(shape, i, rand);

  shape.anchors.platTop = [0, 0.76, 0];
  shape.anchors.platBot = [0, -0.76, 0];
  return shape;
}

/* -- Scene 7: AniBot (3D Breathing-Style Katana + Elemental Slash + アニメ) */

const ANI_SLASH_SPEED = 0.28;
// 6 calligraphic quadratic-Bezier strokes forming Japanese Katakana 「アニメ」 (A-NI-ME)
// Each entry: [cxOffset, x0, y0, cx, cy, x1, y1]
const KATAKANA_ANIME: [number, number, number, number, number, number, number][] = [
  [-0.185, -0.066, 0.064, 0.0, 0.068, 0.068, 0.07],   // ア top bar
  [-0.185, 0.068, 0.07, 0.042, 0.038, 0.014, 0.008],  // ア hook
  [-0.185, 0.002, 0.026, -0.004, -0.036, -0.05, -0.08], // ア downward sweep
  [0, -0.048, 0.04, 0, 0.043, 0.048, 0.045],          // ニ upper bar
  [0, -0.068, -0.048, 0, -0.045, 0.068, -0.043],      // ニ lower bar
  [0.185, 0.052, 0.072, 0.016, -0.008, -0.058, -0.08], // メ long sweep
  [0.185, -0.032, 0.024, 0.008, -0.006, 0.044, -0.045], // メ cross stroke
];

function slashPoint(u: number, radial: number, thickZ: number, time: number, out: Float32Array) {
  // 250-degree sweeping 3D Breathing-Style crescent slash wrapping around the diagonal katana
  const ang = -2.35 + u * 4.35;
  const env = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.76)), 0.82);
  const w = env * 0.23;
  // Living flame / water wave ripples racing along the slash crest
  const ripple = Math.sin(u * 24 - time * 5.2 + radial * 4) * 0.028 * env * radial;
  const r = 0.56 + u * 0.16 + (radial - 0.35) * w + ripple;
  const lx = Math.cos(ang) * r;
  const ly = Math.sin(ang) * r * 0.86;
  const lz = thickZ * env * 0.09 + Math.sin(ang * 2 - time * 2.2) * 0.035;
  // Tilt the 3D slash orbital plane so it wraps behind (-Z) and sweeps forward (+Z) across the blade
  const tx = 0.06 + lx * 0.89 - lz * 0.45;
  const tz0 = lx * 0.45 + lz * 0.89;
  const ty = -0.03 + ly * 0.86 - tz0 * 0.51;
  const tz = ly * 0.51 + tz0 * 0.86;
  out[0] = tx;
  out[1] = ty;
  out[2] = tz;
}

function evalAnibot(shape: Shape, i: number, time: number, out: Float32Array) {
  const anim = shape.anim!;
  const k = anim.kind[i];
  const i3 = i * 3;
  const bx = shape.pos[i3];
  const by = shape.pos[i3 + 1];
  const bz = shape.pos[i3 + 2];

  if (k === 1) {
    const [rx, rz] = rotY(bx, bz, Math.sin(time * 0.75) * 0.09);
    out[0] = rx;
    out[1] = by + Math.sin(time * 1.3) * 0.018;
    out[2] = rz;
    return;
  }
  if (k === 2) {
    // High-velocity Breathing-Style elemental crescent slash (Hinokami flame + Water/Moon current)
    let u = (anim.param[i3] + time * ANI_SLASH_SPEED) % 1;
    if (u < 0) u += 1;
    slashPoint(u, anim.param[i3 + 1], anim.param[i3 + 2], time, out);
    return;
  }
  if (k === 3) {
    // Tumbling 3D 5-petal Sakura blossoms drifting on the slash wind
    const ph = anim.param[i3];
    const spin = time * 1.4 + ph;
    const cs = Math.cos(spin);
    const ss = Math.sin(spin);
    const px = bx * cs - bz * ss;
    const pz = bx * ss + bz * cs;
    out[0] = anim.param[i3 + 1] + px + Math.sin(time * 0.9 + ph) * 0.045;
    out[1] = anim.param[i3 + 2] + by + Math.cos(time * 1.1 + ph * 1.3) * 0.04;
    out[2] = Math.sin(ph * 2.1) * 0.28 + pz;
    return;
  }
  if (k === 4) {
    // Calligraphic Japanese Katakana 「アニメ」 floating in the upper-left negative space
    out[0] = bx;
    out[1] = by + Math.sin(time * 1.2 + bx * 3) * 0.012;
    out[2] = bz;
    return;
  }
  out[0] = bx;
  out[1] = by;
  out[2] = bz;
}

function wrapAnibot(shape: Shape, i: number, prevTime: number, time: number): boolean {
  const anim = shape.anim!;
  return anim.kind[i] === 2 && wrappedAt(anim.param[i * 3], prevTime, time, ANI_SLASH_SPEED);
}

export function buildAnibot(count: number, rand: Rand): Shape {
  const shape = emptyShape(count);
  const anim = makeAnim(count, evalAnibot, wrapAnibot);
  shape.anim = anim;

  const nSword = Math.floor(count * 0.35);
  const nSlash = Math.floor(count * 0.4);
  const nSakura = Math.floor(count * 0.11);
  const nGlyph = Math.floor(count * 0.1);

  // Diagonal katana frame: pommel bottom-left -> kissaki tip upper-right (33 deg pitch, slight forward depth)
  const ca = Math.cos(0.58);
  const sa = Math.sin(0.58);
  const putSword = (idx: number, u: number, eOff: number, zOff: number, rgb: [number, number, number], sz: number) => {
    // u along sword [-0.74 .. +0.84], eOff along cutting-edge normal (+ = cutting edge, - = spine)
    const x = -0.04 + u * ca + eOff * sa;
    const y = 0.02 + u * sa - eOff * ca;
    const z = u * 0.14 + zOff;
    anim.kind[idx] = 1;
    put(shape, idx, x, y, z, rgb, sz);
  };

  let i = 0;
  // 1. 3D Japanese Katana (diamond-wrapped crimson tsuka hilt, golden mokko tsuba, brass habaki, curved hamon blade)
  for (; i < nSword; i += 1) {
    const pick = rand();
    if (pick < 0.24) {
      // Tsuka hilt [-0.74 .. -0.37] with crimson tsuka-ito diamond wrap + golden kashira pommel
      const t = rand();
      const u = -0.74 + t * 0.37;
      const th = rand() * Math.PI * 2;
      const eOff = Math.cos(th) * 0.03;
      const zOff = Math.sin(th) * 0.02;
      const pommel = t < 0.08;
      const braid = Math.abs(Math.sin(t * 26 + Math.sin(th) * 1.4)) < 0.34 || Math.abs(Math.sin(t * 26 - Math.sin(th) * 1.4)) < 0.34;
      const rgb: [number, number, number] = pommel
        ? [1, 0.78, 0.42]
        : braid
          ? [0.96, 0.34, 0.2]
          : [0.26, 0.3, 0.44];
      putSword(i, u, eOff, zOff, rgb, 0.5 + rand() * 0.15);
    } else if (pick < 0.36) {
      // Ornate 4-lobed golden mokko-gata Tsuba handguard + brass Habaki collar
      if (rand() < 0.76) {
        const th = rand() * Math.PI * 2;
        const lobe = 1 + 0.12 * Math.cos(th * 4);
        const r = (rand() < 0.55 ? 0.92 + rand() * 0.08 : Math.sqrt(rand())) * lobe;
        const u = -0.365 + (rand() - 0.5) * 0.018;
        putSword(i, u, Math.cos(th) * 0.122 * r, Math.sin(th) * 0.102 * r, [1, 0.78, 0.4], 0.54 + rand() * 0.18);
      } else {
        const th = rand() * Math.PI * 2;
        const u = -0.352 + rand() * 0.05;
        putSword(i, u, Math.cos(th) * 0.034, Math.sin(th) * 0.02, [1, 0.85, 0.52], 0.54);
      }
    } else {
      // Curved single-edged Nagasa steel blade [-0.30 .. +0.84] with authentic sori curve & glowing hamon temper edge
      const s = Math.pow(rand(), 0.92); // 0 at habaki -> 1 at kissaki point
      const u = -0.3 + s * 1.14;
      // Classic samurai sori curvature sweeping gracefully upward toward the kissaki tip
      const sori = -0.055 * Math.sin(s * Math.PI * 0.85) - 0.048 * s * s;
      const tipTaper = s > 0.84 ? 1 - 0.82 * Math.pow((s - 0.84) / 0.16, 1.55) : 1 - s * 0.12;
      const w = 0.048 * tipTaper;
      // Bias particle density toward the gleaming razor cutting edge (+w/2) and dark-steel spine (-w/2)
      const band = rand();
      let across: number; // -0.5 (spine) .. +0.5 (cutting edge)
      let rgb: [number, number, number];
      let sz = 0.5;
      if (band < 0.44) {
        // Gleaming white-cyan razor edge & undulating hamon wave line
        const hamon = 0.24 + 0.14 * Math.sin(s * 34) * tipTaper;
        across = rand() < 0.65 ? 0.46 + rand() * 0.05 : hamon + gaussian(rand) * 0.025;
        rgb = [0.92, 0.97, 1];
        sz = 0.56 + rand() * 0.18;
      } else if (band < 0.74) {
        // Crisp spine (mune) ridge
        across = -0.48 + rand() * 0.08;
        rgb = [0.54, 0.66, 0.84];
        sz = 0.48 + rand() * 0.12;
      } else {
        // Satin blue-steel blade flat (shinogi-ji)
        across = -0.4 + rand() * 0.82;
        rgb = [0.66, 0.76, 0.9];
        sz = 0.44 + rand() * 0.12;
      }
      const thick = (1 - Math.max(0, across + 0.5)) * 0.011 * tipTaper;
      putSword(i, u, sori + across * w, (rand() * 2 - 1) * thick, rgb, sz);
    }
  }

  // 2. Sweeping 3D Breathing-Style Elemental Slash Vortex (Hinokami Shonen Flame + Water/Moon Cyan-Violet)
  const slashTmp = new Float32Array(3);
  for (; i < nSword + nSlash; i += 1) {
    const u = rand();
    // Concentrate particles along crisp inner/outer elemental ribbons for anime cel-shaded wave definition
    const pick = rand();
    const radial =
      pick < 0.48
        ? 0.58 + Math.pow(rand(), 0.65) * 0.42 // Outer blazing Hinokami flame crest
        : pick < 0.86
          ? Math.pow(rand(), 1.3) * 0.48 // Inner rushing Water/Moon stream
          : 0.48 + (rand() - 0.5) * 0.12; // Incandescent core seam
    const thickZ = rand() * 2 - 1;
    anim.kind[i] = 2;
    anim.param[i * 3] = u;
    anim.param[i * 3 + 1] = radial;
    anim.param[i * 3 + 2] = thickZ;
    slashPoint(u, radial, thickZ, 0, slashTmp);

    let rgb: [number, number, number];
    let sz: number;
    if (radial > 0.54) {
      // Blazing Hinokami Kagura flame (deep vermilion -> bright gold crest)
      const hot = (radial - 0.54) / 0.46;
      rgb = hot > 0.68 ? [1, 0.84, 0.42] : [1, 0.4 + hot * 0.32, 0.14 + hot * 0.12];
      sz = 0.5 + hot * 0.22;
    } else if (radial < 0.44) {
      // Water / Moon Breathing stream (electric cyan + spirit lavender)
      const spirit = radial / 0.44;
      rgb = i % 3 === 0 ? [0.76, 0.56, 0.98] : [0.32 + spirit * 0.28, 0.82 + spirit * 0.12, 1];
      sz = 0.48 + (1 - spirit) * 0.18;
    } else {
      // Bright white-gold elemental clash seam
      rgb = [1, 0.94, 0.86];
      sz = 0.58 + rand() * 0.16;
    }
    put(shape, i, slashTmp[0], slashTmp[1], slashTmp[2], rgb, sz);
  }

  // 3. Tumbling 3D 5-Petal Sakura Blossoms drifting around the katana & slash
  for (; i < nSword + nSlash + nSakura; i += 1) {
    const bIdx = i % 8;
    const cAng = bIdx * 0.79 + 0.35;
    const cx = Math.cos(cAng) * (bIdx === 7 ? 0.16 : 0.68);
    const cy = Math.sin(cAng * 1.25) * (bIdx === 7 ? 0.18 : 0.52);
    const th = rand() * Math.PI * 2;
    // 5-petal cherry blossom polar curve r = R * (0.42 + 0.58 * |cos(2.5 * th)|^0.75)
    const petal = 0.42 + 0.58 * Math.pow(Math.abs(Math.cos(2.5 * th)), 0.75);
    const r = (0.044 + (bIdx % 3) * 0.008) * petal * (0.55 + 0.45 * Math.sqrt(rand()));
    const lx = Math.cos(th) * r;
    const ly = Math.sin(th) * r * 0.78;
    const lz = Math.sin(th * 2.5) * 0.012;
    anim.kind[i] = 3;
    anim.param[i * 3] = bIdx * 1.37;
    anim.param[i * 3 + 1] = cx;
    anim.param[i * 3 + 2] = cy;
    const inner = r < 0.024;
    put(
      shape,
      i,
      lx,
      ly,
      lz,
      inner ? [1, 0.92, 0.95] : [1, 0.64 + (bIdx % 2) * 0.1, 0.82],
      0.5 + rand() * 0.16,
    );
  }

  // 4. Crisp Calligraphic Japanese Katakana 「アニメ」 ("ANIME") in upper-left negative space
  for (; i < nSword + nSlash + nSakura + nGlyph; i += 1) {
    const st = KATAKANA_ANIME[i % KATAKANA_ANIME.length];
    const t = rand();
    const mt = 1 - t;
    // Quadratic Bezier stroke with tapered Japanese brush thickness
    const taper = (0.55 + 0.45 * Math.sin(t * Math.PI)) * 0.0075;
    const gx = st[0] + mt * mt * st[1] + 2 * mt * t * st[3] + t * t * st[5];
    const gy = mt * mt * st[2] + 2 * mt * t * st[4] + t * t * st[6];
    anim.kind[i] = 4;
    put(
      shape,
      i,
      -0.54 + gx + gaussian(rand) * taper,
      0.34 + gy + gaussian(rand) * taper,
      0.08 + gaussian(rand) * 0.005,
      [0.98, 0.9, 0.84],
      0.52 + rand() * 0.16,
    );
  }
  for (; i < count; i += 1) dust(shape, i, rand);

  shape.anchors.aniTop = [0, 0.66, 0];
  shape.anchors.aniBot = [0.06, -0.64, 0];
  return shape;
}

/* ---- Scene 8: Hand Gesture YOLOv5 (holographic rim-lit CV hand + reticle) */

const HAND_BONES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
];

// Anatomical base positions: Thumb CMC sits on the left side of the palm (not down at the wrist!)
const FINGER_BASES: [number, number, number, number][] = [
  [-0.22, -0.24, 0.05, 2.24],   // Thumb CMC
  [-0.2, -0.04, 0.025, 1.71],   // Index MCP
  [-0.065, 0.0, 0.01, 1.57],    // Middle MCP
  [0.075, -0.03, -0.01, 1.44],  // Ring MCP
  [0.205, -0.1, -0.025, 1.3],   // Pinky MCP
];

const PHALANX_LEN: [number, number, number][] = [
  [0.2, 0.15, 0.12],
  [0.25, 0.16, 0.12],
  [0.28, 0.18, 0.13],
  [0.25, 0.16, 0.12],
  [0.19, 0.13, 0.1],
];

const GESTURE_CURLS: [number, number, number, number, number][] = [
  [0.04, 0.03, 0.02, 0.04, 0.05], // Open Palm
  [0.82, 0.02, 0.02, 0.93, 0.95], // Peace / Two-Finger Volume
  [0.8, 0.02, 0.93, 0.95, 0.96],  // Index Point Brightness
  [0.02, 0.94, 0.95, 0.96, 0.97], // Thumbs-Up
];

const GESTURE_SPREADS: [number, number, number, number, number][] = [
  [0.05, 0.12, 0.01, -0.08, -0.17],
  [-0.42, 0.2, -0.14, -0.06, -0.12],
  [-0.4, 0.02, 0, -0.05, -0.1],
  [-0.38, 0.03, 0, -0.04, -0.08],
];

const handJoints = new Float32Array(21 * 3);
const handBounds = new Float32Array(4);
let handCacheTime = -1e9;
let handYawCos = 1;
let handYawSin = 0;
let handBobY = 0;

function updateHandKinematics(time: number) {
  if (time === handCacheTime) return;
  handCacheTime = time;

  const stepDur = 2.4;
  const wrapped = ((time % (stepDur * 4)) + stepDur * 4) % (stepDur * 4);
  const stage = Math.floor(wrapped / stepDur);
  const nextStage = (stage + 1) % 4;
  const s = smoothstep(0.04, 0.4, (wrapped % stepDur) / stepDur);

  const swayYaw = Math.sin(time * 0.9) * 0.16 + (stage === 2 ? Math.sin(time * 2.5) * 0.09 : 0);
  handYawCos = Math.cos(swayYaw);
  handYawSin = Math.sin(swayYaw);
  handBobY = Math.cos(time * 1.3) * 0.02;

  const setJ = (idx: number, lx: number, ly: number, lz: number) => {
    handJoints[idx * 3] = lx * handYawCos + lz * handYawSin;
    handJoints[idx * 3 + 1] = ly + handBobY;
    handJoints[idx * 3 + 2] = -lx * handYawSin + lz * handYawCos;
  };

  // Joint 0: Anatomical wrist center
  setJ(0, 0, -0.48, 0.01);

  for (let f = 0; f < 5; f += 1) {
    const curl = GESTURE_CURLS[stage][f] * (1 - s) + GESTURE_CURLS[nextStage][f] * s;
    const spread = GESTURE_SPREADS[stage][f] * (1 - s) + GESTURE_SPREADS[nextStage][f] * s;
    const base = FINGER_BASES[f];
    const lens = PHALANX_LEN[f];
    const jBase = 1 + f * 4;

    let x = base[0];
    let y = base[1];
    let z = base[2];
    setJ(jBase, x, y, z);

    if (f === 0) {
      const baseAng = base[3] + spread - curl * 1.42;
      for (let seg = 0; seg < 3; seg += 1) {
        const ang = baseAng - curl * seg * 0.42;
        const zFlex = curl * (0.36 + seg * 0.22);
        const cz = Math.cos(zFlex);
        x += Math.cos(ang) * cz * lens[seg];
        y += Math.sin(ang) * cz * lens[seg];
        z += Math.sin(zFlex) * lens[seg];
        setJ(jBase + 1 + seg, x, y, z);
      }
    } else {
      const theta = base[3] + spread;
      const ux = Math.cos(theta);
      const uy = Math.sin(theta);
      for (let seg = 0; seg < 3; seg += 1) {
        // Deep MCP (~108 deg) + PIP (~170 deg) + DIP (~186 deg) flexion so curled fingers fold cleanly below the knuckle ridge
        const flex = curl * (seg === 0 ? 1.88 : seg === 1 ? 2.96 : 3.24);
        const cf = Math.cos(flex);
        const sf = Math.sin(flex);
        const len = lens[seg];
        x += (ux * (1 - 0.7 * curl) * Math.max(0, cf) - x * 0.22 * curl) * len;
        y += uy * cf * (seg === 0 && cf > 0 ? 1 - 0.75 * curl : 1) * len;
        z += sf * (seg === 0 ? 0.5 : 0.24) * len;
        setJ(jBase + 1 + seg, x, y, z);
      }
    }
  }

  let minX = -0.18;
  let minY = -0.62;
  let maxX = 0.18;
  let maxY = 0.1;
  for (let j = 0; j < 21; j += 1) {
    const jx = handJoints[j * 3];
    const jy = handJoints[j * 3 + 1];
    if (jx < minX) minX = jx;
    if (jy < minY) minY = jy;
    if (jx > maxX) maxX = jx;
    if (jy > maxY) maxY = jy;
  }
  handBounds[0] = minX - 0.1;
  handBounds[1] = minY - 0.07;
  handBounds[2] = maxX + 0.1;
  handBounds[3] = maxY + 0.09;
}

function evalHand(shape: Shape, i: number, time: number, out: Float32Array) {
  updateHandKinematics(time);
  const anim = shape.anim!;
  const k = anim.kind[i];
  const i3 = i * 3;

  if (k === 1) {
    // Slender holographic finger contour rings + internal bone filaments
    const bIdx = Math.round(anim.param[i3]);
    const u = anim.param[i3 + 1];
    const phi = anim.param[i3 + 2];
    const [ja, jb] = HAND_BONES[bIdx];
    const ax = handJoints[ja * 3];
    const ay = handJoints[ja * 3 + 1];
    const az = handJoints[ja * 3 + 2];
    const dx = handJoints[jb * 3] - ax;
    const dy = handJoints[jb * 3 + 1] - ay;
    const dz = handJoints[jb * 3 + 2] - az;
    const rad = shape.pos[i3];
    let px = -dy;
    let py = dx;
    const plen = Math.hypot(px, py) || 1;
    px /= plen;
    py /= plen;
    out[0] = ax + dx * u + px * Math.cos(phi) * rad;
    out[1] = ay + dy * u + py * Math.cos(phi) * rad;
    out[2] = az + dz * u + Math.sin(phi) * rad;
    return;
  }
  if (k === 2) {
    // Contoured 3D anatomical palm + wide wrist cuff rings (rotates rigidly with hand sway)
    const lx = shape.pos[i3];
    const ly = shape.pos[i3 + 1];
    const lz = shape.pos[i3 + 2];
    out[0] = lx * handYawCos + lz * handYawSin;
    out[1] = ly + handBobY;
    out[2] = -lx * handYawSin + lz * handYawCos;
    return;
  }
  if (k === 3) {
    // Jewel-sharp 21 joint landmarks (no giant white fingertip blowout)
    const j = Math.round(anim.param[i3]);
    out[0] = handJoints[j * 3] + shape.pos[i3];
    out[1] = handJoints[j * 3 + 1] + shape.pos[i3 + 1];
    out[2] = handJoints[j * 3 + 2] + shape.pos[i3 + 2] + 0.015;
    return;
  }
  // k === 4: Sleek L-corner bracket YOLOv5 reticle tracking the live hand bounds
  const corner = Math.round(anim.param[i3]); // 0..3 corners, or 4 for subtle guide ticks
  const arm = anim.param[i3 + 1]; // < 0 horizontal arm, >= 0 vertical arm
  const t = anim.param[i3 + 2]; // 0..1 along bracket arm
  const x0 = handBounds[0];
  const y0 = handBounds[1];
  const x1 = handBounds[2];
  const y1 = handBounds[3];
  const bw = Math.max(0.2, x1 - x0);
  const bh = Math.max(0.2, y1 - y0);
  if (corner < 4) {
    const cx = corner % 2 === 0 ? x0 : x1;
    const cy = corner < 2 ? y1 : y0;
    const sx = corner % 2 === 0 ? 1 : -1;
    const sy = corner < 2 ? -1 : 1;
    const lenX = bw * 0.23;
    const lenY = bh * 0.23;
    out[0] = arm < 0 ? cx + sx * t * lenX : cx;
    out[1] = arm < 0 ? cy : cy + sy * t * lenY;
  } else {
    // Subtle mid-edge reticle tick marks
    const side = Math.floor(t * 4) % 4;
    const u = (t * 4) % 1;
    const span = (u - 0.5) * 0.14;
    out[0] = side < 2 ? (x0 + x1) * 0.5 + span * bw : side === 2 ? x0 : x1;
    out[1] = side < 2 ? (side === 0 ? y1 : y0) : (y0 + y1) * 0.5 + span * bh;
  }
  out[2] = 0.04;
}

export function buildHand(count: number, rand: Rand): Shape {
  const shape = emptyShape(count);
  const anim = makeAnim(count, evalHand);
  shape.anim = anim;
  updateHandKinematics(0);

  const nFingers = Math.floor(count * 0.48);
  const nPalm = Math.floor(count * 0.28);
  const nJoints = Math.floor(count * 0.05);
  const nReticle = Math.floor(count * 0.13);

  let i = 0;
  // 1. Slender holographic phalanges (only actual finger segments bIdx % 4 !== 0, plus thumb bone 1..3; palm handles metacarpals!)
  const fingerBones = [1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15, 17, 18, 19];
  for (; i < nFingers; i += 1) {
    const bIdx = fingerBones[i % fingerBones.length];
    const seg = (bIdx % 4) - 1; // 0, 1, 2
    const isThumb = bIdx < 4;
    const baseR = (isThumb ? 0.032 : 0.028) - seg * 0.0045;
    const isWire = rand() < 0.15;
    // Concentric holographic contour rings along each phalanx so joints & gaps read razor-sharp!
    const ringSlot = Math.floor(rand() * 7) / 6;
    const u = isWire ? rand() : Math.min(0.96, Math.max(0.04, ringSlot + (rand() - 0.5) * 0.06));
    anim.kind[i] = 1;
    anim.param[i * 3] = bIdx;
    anim.param[i * 3 + 1] = u;
    anim.param[i * 3 + 2] = rand() * TAU;
    put(shape, i, isWire ? 0.002 : baseR, 0, 0, isWire ? [1, 0.58, 0.24] : [0.5, 0.8, 0.98], isWire ? 0.44 : 0.48 + rand() * 0.15);
  }

  // 2. Contoured 3D Palm Shell + Thenar Thumb Mound + Holographic Wrist Cuff Rings
  for (; i < nFingers + nPalm; i += 1) {
    anim.kind[i] = 2;
    const pick = rand();
    let lx: number;
    let ly: number;
    let lz: number;
    let rgb: [number, number, number];
    if (pick < 0.22) {
      // 3 crisp elliptical wrist cuff scan rings (y = -0.62 .. -0.50)
      const ring = i % 3;
      const th = rand() * Math.PI * 2;
      const rx = 0.14 + ring * 0.01;
      lx = Math.cos(th) * rx;
      ly = -0.62 + ring * 0.055 + gaussian(rand) * 0.003;
      lz = Math.sin(th) * 0.068;
      rgb = ring === 2 ? [1, 0.56, 0.24] : [0.46, 0.74, 0.94];
    } else {
      // Rounded trapezoidal 3D palm contour (ribbing lines + outer silhouette shell)
      const v = Math.floor(rand() * 11) / 10; // quantized horizontal scan ribs across the palm!
      const halfW = 0.15 + v * 0.075;
      const topArch = -0.02 - ((rand() * 2 - 1) ** 2) * 0.07;
      ly = -0.49 + v * (0.47 + topArch * 0.4) + (rand() - 0.5) * 0.012;
      const th = rand() * Math.PI * 2;
      // Left side bulges slightly at lower-mid v for the natural thenar thumb muscle
      const thumbBulge = Math.cos(th) < 0 ? Math.sin(v * Math.PI) * 0.055 : 0;
      lx = Math.cos(th) * (halfW + thumbBulge) - thumbBulge * 0.35;
      lz = Math.sin(th) * (0.062 - v * 0.014);
      const rim = Math.abs(Math.cos(th));
      rgb = [0.42 + rim * 0.22, 0.68 + rim * 0.2, 0.9 + rim * 0.08];
    }
    put(shape, i, lx, ly, lz, rgb, 0.46 + rand() * 0.14);
  }

  for (; i < nFingers + nPalm + nJoints; i += 1) {
    const th = rand() * TAU;
    anim.kind[i] = 3;
    anim.param[i * 3] = i % 21;
    put(shape, i, Math.cos(th) * 0.013, Math.sin(th) * 0.013, 0, [1, 0.52, 0.18], 0.52 + rand() * 0.14);
  }

  for (; i < nFingers + nPalm + nJoints + nReticle; i += 1) {
    const isTick = rand() < 0.16;
    anim.kind[i] = 4;
    anim.param[i * 3] = isTick ? 4 : i % 4;
    anim.param[i * 3 + 1] = (i >> 2) % 2 === 0 ? -1 : 1;
    anim.param[i * 3 + 2] = rand();
    put(shape, i, 0, 0, 0, [0.48, 0.92, 0.64], isTick ? 0.44 : 0.58 + rand() * 0.14);
  }
  for (; i < count; i += 1) dust(shape, i, rand);

  shape.anchors.handTop = [0, 0.78, 0];
  shape.anchors.handBot = [0, -0.78, 0];
  return shape;
}

/* ------------------------------------------------------------- permutation */

export function makePermutation(count: number, rand: Rand): Uint32Array {
  const perm = new Uint32Array(count);
  for (let i = 0; i < count; i += 1) perm[i] = i;
  for (let i = count - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const t = perm[i];
    perm[i] = perm[j];
    perm[j] = t;
  }
  return perm;
}

export function permuteArray<T extends Float32Array | Int16Array | Uint8Array>(
  src: T,
  perm: Uint32Array,
  stride: number,
): T {
  const out = new (src.constructor as { new (n: number): T })(src.length);
  for (let i = 0; i < perm.length; i += 1) {
    const from = i * stride;
    const to = perm[i] * stride;
    for (let s = 0; s < stride; s += 1) out[to + s] = src[from + s];
  }
  return out;
}

export function permuteShape(shape: Shape, perm: Uint32Array): Shape {
  shape.pos = permuteArray(shape.pos, perm, 3);
  shape.col = permuteArray(shape.col, perm, 4);
  if (shape.anim) {
    shape.anim = {
      ...shape.anim,
      kind: permuteArray(shape.anim.kind, perm, 1),
      param: permuteArray(shape.anim.param, perm, 3),
    };
  }
  return shape;
}
