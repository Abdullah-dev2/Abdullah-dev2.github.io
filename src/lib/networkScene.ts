/**
 * Core particle geometry primitives & Scene 0 (the 6-layer pipeline network).
 * Kept separate from the 8 project 3D sculptures (scenes.ts) so the hero particle
 * engine boots fast and stays well under the initial engine bundle budget.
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
export const TAU = Math.PI * 2;
export const wrappedAt = (ph: number, prev: number, t: number, sp: number) => (ph + t * sp) % 1 < (ph + prev * sp) % 1;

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

export function gaussian(rand: Rand): number {
  const u = Math.max(1e-6, rand());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

export function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export function rotY(x: number, z: number, a: number): [number, number] {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [x * c + z * s, -x * s + z * c];
}

export function emptyShape(count: number): Shape {
  return { pos: new Float32Array(count * 3), col: new Float32Array(count * 4), anchors: {} };
}

export function makeAnim(count: number, evalFn: AnimSpec['eval'], wrapped?: AnimSpec['wrapped']): AnimSpec {
  return { kind: new Uint8Array(count), param: new Float32Array(count * 3), eval: evalFn, wrapped };
}

export function put(shape: Shape, i: number, x: number, y: number, z: number, rgb: readonly number[], size: number) {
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

export function dust(shape: Shape, i: number, rand: Rand, rgb: readonly number[] = [0.3, 0.29, 0.27]) {
  put(shape, i, (rand() * 2 - 1) * 1.4, (rand() * 2 - 1) * 0.9, (rand() * 2 - 1) * 0.7, rgb, 0.32 + rand() * 0.2);
}

export function spherePt(rand: Rand, rFill: number, rShell: number, fillP = 0.5): Vec3 {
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

export function makeCanvas(w: number, h: number): CanvasRenderingContext2D | null {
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

export function maskOf(ctx: CanvasRenderingContext2D, threshold = 110): Int32Array {
  const { width, height } = ctx.canvas;
  const data = ctx.getImageData(0, 0, width, height).data;
  let n = 0;
  for (let p = 3; p < data.length; p += 4) if (data[p] > threshold) n += 1;
  const out = new Int32Array(n);
  let k = 0;
  for (let p = 0, idx = 0; p < data.length; p += 4, idx += 1) if (data[p + 3] > threshold) out[k++] = idx;
  return out;
}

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
