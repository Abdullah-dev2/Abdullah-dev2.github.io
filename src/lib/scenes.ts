/**
 * Deterministic hero neural-network particle geometry.
 *
 * Builds the 5-layer pipeline network (data -> embeddings -> models ->
 * evaluation -> production) with glowing node spheres, dotted inter-layer
 * edges, and a faint ambient halo.
 */

export type Vec3 = [number, number, number];
export type Rand = () => number;

export interface NetworkLayer {
  nodes: number;
  color: [number, number, number];
}

export interface Shape {
  /** count x 3 target positions. */
  pos: Float32Array;
  /** count x 4: r, g, b, size multiplier. */
  col: Float32Array;
  anchors: Record<string, Vec3>;
}

export interface NetworkBuild {
  shape: Shape;
  /** Starting cloud for the intro condensation. */
  noise: Float32Array;
  /** count x 3: layer id, node flag, position along the network. */
  meta: Float32Array;
  /** 0..1 per-particle stagger, roughly left to right. */
  delay: Float32Array;
  seed: Float32Array;
  layerX: number[];
}

export const LAYER_GAP = 0.62;
export const HALO_ID = 30;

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

function put(
  shape: Shape,
  i: number,
  x: number,
  y: number,
  z: number,
  rgb: readonly number[],
  size: number
) {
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

/** The hero network: glowing nodes, dotted edges and a faint halo. */
export function buildNetwork(count: number, layers: NetworkLayer[], rand: Rand): NetworkBuild {
  const L = layers.length;
  const layerX = layers.map((_, l) => (l - (L - 1) / 2) * LAYER_GAP);
  const nodes = layers.map((layer, l) => {
    const n = layer.nodes;
    const span = 0.36 + n * 0.1;
    return Array.from({ length: n }, (_, j) => {
      const t = n === 1 ? 0.5 : j / (n - 1);
      return {
        x: layerX[l],
        y: (0.5 - t) * span * 2,
        z: Math.sin((j + l * 0.5) * 2.1) * 0.18,
        layer: l,
      };
    });
  });

  const edges: { a: (typeof nodes)[0][0]; b: (typeof nodes)[0][0]; layer: number }[] = [];
  for (let l = 0; l < L - 1; l += 1) {
    for (const a of nodes[l]) {
      for (const b of nodes[l + 1]) {
        edges.push({ a, b, layer: l });
      }
    }
  }
  const flatNodes = nodes.flat();

  const shape: Shape = {
    pos: new Float32Array(count * 3),
    col: new Float32Array(count * 4),
    anchors: {},
  };
  const noise = new Float32Array(count * 3);
  const meta = new Float32Array(count * 3);
  const delay = new Float32Array(count);
  const seed = new Float32Array(count);

  const haloCount = Math.floor(count * 0.05);
  const nodeCount = Math.floor(count * 0.44);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    let x: number;
    let y: number;
    let z: number;
    let rgb: number[];
    let size: number;

    if (i < haloCount) {
      const u = rand() * 2 - 1;
      const phi = rand() * Math.PI * 2;
      const rad = 1.0 + Math.pow(rand(), 0.6) * 1.1;
      const sq = Math.sqrt(1 - u * u);
      x = rad * sq * Math.cos(phi) * 1.3;
      y = rad * u * 0.75;
      z = rad * sq * Math.sin(phi) * 0.8;
      rgb = [0.5, 0.48, 0.45];
      meta[i3] = HALO_ID;
      meta[i3 + 1] = 0;
      meta[i3 + 2] = -9;
      size = 0.45 + rand() * 0.4;
    } else if (i < haloCount + nodeCount) {
      const node = flatNodes[(i - haloCount) % flatNodes.length];
      const c = layers[node.layer].color;
      if (rand() < 0.55) {
        x = node.x + gaussian(rand) * 0.024;
        y = node.y + gaussian(rand) * 0.024;
        z = node.z + gaussian(rand) * 0.024;
      } else {
        const u = rand() * 2 - 1;
        const phi = rand() * Math.PI * 2;
        const sq = Math.sqrt(1 - u * u);
        const rad = 0.062 + gaussian(rand) * 0.004;
        x = node.x + rad * sq * Math.cos(phi);
        y = node.y + rad * u;
        z = node.z + rad * sq * Math.sin(phi);
      }
      const v = 0.85 + rand() * 0.25;
      rgb = [Math.min(1, c[0] * v), Math.min(1, c[1] * v), Math.min(1, c[2] * v)];
      meta[i3] = node.layer;
      meta[i3 + 1] = 1;
      meta[i3 + 2] = node.layer;
      size = 0.75 + rand() * 0.5;
    } else {
      const e = edges[Math.floor(rand() * edges.length)];
      const t = rand();
      x = e.a.x + (e.b.x - e.a.x) * t + gaussian(rand) * 0.003;
      y = e.a.y + (e.b.y - e.a.y) * t + gaussian(rand) * 0.003;
      z = e.a.z + (e.b.z - e.a.z) * t + gaussian(rand) * 0.003;
      const ca = layers[e.layer].color;
      const cb = layers[e.layer + 1].color;
      rgb = [0, 1, 2].map((k) => (ca[k] * (1 - t) + cb[k] * t) * 0.5);
      meta[i3] = 10 + e.layer;
      meta[i3 + 1] = 0;
      meta[i3 + 2] = e.layer + t;
      size = 0.5 + rand() * 0.15;
    }

    put(shape, i, x, y, z, rgb, size);

    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const rad = Math.cbrt(rand()) * 1.7;
    const sq = Math.sqrt(1 - u * u);
    noise[i3] = rad * sq * Math.cos(phi) * 1.25;
    noise[i3 + 1] = rad * u * 0.85;
    noise[i3 + 2] = rad * sq * Math.sin(phi);

    seed[i] = rand();
    const lx = (x - layerX[0]) / (layerX[L - 1] - layerX[0] || 1);
    delay[i] = Math.min(1, (rand() * 0.55 + Math.min(1, Math.max(0, lx)) * 0.5) / 1.05);
  }

  for (let l = 0; l < L; l += 1) {
    shape.anchors[`layer-${l}`] = [layerX[l], -1.14, 0];
    shape.anchors[`layer-center-${l}`] = [layerX[l], 0, 0];
  }

  return { shape, noise, meta, delay, seed, layerX };
}
