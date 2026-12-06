/**
 * Particle scenes for the explorable hero network.
 *
 * Every scene is a set of per-particle targets (position, colour, size) in the
 * same model space as the hero network (x ≈ ±1.2, y ≈ ±0.95). The engine morphs
 * the same particles from one scene to the next when the visitor opens a layer.
 * Text and the SeaZera fish are sampled from an offscreen 2D canvas; the rest
 * is analytic. All scenes are deterministic for a given seed.
 */

export type Vec3 = [number, number, number];
export type Rand = () => number;

export interface NetworkLayer {
  nodes: number;
  color: [number, number, number];
}

export interface FlowSpec {
  /** 0 = static (use pos), 1 = inbound packet, 2 = outbound packet. */
  kind: Uint8Array;
  /** Per particle: lane y and z at the outer end. */
  lane: Float32Array;
  phase: Float32Array;
  /** Fraction of a lane crossed per second. */
  speed: number;
}

export interface Shape {
  /** count × 3 target positions. */
  pos: Float32Array;
  /** count × 4: r, g, b, size multiplier. */
  col: Float32Array;
  anchors: Record<string, Vec3>;
  network?: boolean;
  flow?: FlowSpec;
}

export interface Token {
  text: string;
  lang: 'en' | 'ar';
  /** Index of the meaning cluster this word belongs to. */
  concept: number;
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

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function emptyShape(count: number): Shape {
  return { pos: new Float32Array(count * 3), col: new Float32Array(count * 4), anchors: {} };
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

/** Faint background particles so no scene ever looks empty or cut out. */
function dust(shape: Shape, i: number, rand: Rand, rgb: readonly number[] = [0.34, 0.33, 0.31]) {
  const x = (rand() * 2 - 1) * 1.45;
  const y = (rand() * 2 - 1) * 0.95;
  const z = (rand() * 2 - 1) * 0.7;
  put(shape, i, x, y, z, rgb, 0.35 + rand() * 0.25);
}

/* ------------------------------------------------------------------ network */

export interface NetworkBuild {
  shape: Shape;
  /** Starting cloud for the intro. */
  noise: Float32Array;
  /** count × 3: layer id, node flag, position along the network. */
  meta: Float32Array;
  /** 0..1 per-particle stagger, roughly left to right. */
  delay: Float32Array;
  seed: Float32Array;
  layerX: number[];
}

/** The hero: glowing nodes, dotted edges and a faint halo. */
export function buildNetwork(count: number, layers: NetworkLayer[], rand: Rand): NetworkBuild {
  const L = layers.length;
  const layerX = layers.map((_, l) => (l - (L - 1) / 2) * LAYER_GAP);
  const nodes = layers.map((layer, l) => {
    const n = layer.nodes;
    const span = 0.36 + n * 0.1;
    return Array.from({ length: n }, (_, j) => {
      const t = n === 1 ? 0.5 : j / (n - 1);
      return { x: layerX[l], y: (0.5 - t) * span * 2, z: Math.sin((j + l * 0.5) * 2.1) * 0.18, layer: l };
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
    shape.anchors[`layer-${l}`] = [layerX[l], -1.16, 0];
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

/** Indices of pixels whose alpha is above the threshold. */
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

/* ------------------------------------------------------------------- words */

/** Where each token sits in the data scene: centre and glyph height in model units. */
const TOKEN_PLACES: Vec3[] = [
  [-0.6, 0.86, 0.14],
  [0.55, 0.86, -0.2],
  [0.4, 0.0, 0.22],
  [-0.62, -0.86, -0.1],
  [0.5, -0.86, 0.24],
  [-0.7, 0.0, -0.18],
  [-0.4, 0.43, 0.3],
  [0.9, 0.43, -0.26],
  [-0.18, -0.43, 0.08],
  [0.75, -0.43, -0.3],
];
const TOKEN_HEIGHTS = [0.24, 0.3, 0.22, 0.3, 0.2, 0.3, 0.19, 0.28, 0.24, 0.3];
/** Small in-plane tilts (radians): raw data is untidy. */
const TOKEN_TILTS = [-0.05, 0.04, 0.03, -0.04, 0.05, 0.06, -0.03, -0.06, 0.04, -0.02];
const FONT_PX = 150;

export interface TokenBuild {
  shape: Shape;
  /** Token index per particle, -1 for dust. */
  owner: Int16Array;
}

/** Bilingual product words scattered in depth: what real input looks like. */
export function buildTokens(count: number, tokens: Token[], rand: Rand): TokenBuild {
  const shape = emptyShape(count);
  const owner = new Int16Array(count).fill(-1);

  type Glyphs = { pixels: Int32Array; w: number; h: number; scale: number; cx: number; cy: number; cz: number; tilt: number };
  const glyphs: (Glyphs | null)[] = tokens.map((token, k) => {
    const font =
      token.lang === 'ar'
        ? `500 ${FONT_PX}px "Noto Sans Arabic", "Segoe UI", "Geeza Pro", Tahoma, sans-serif`
        : `500 ${FONT_PX}px "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace`;
    const probe = makeCanvas(8, 8);
    if (!probe) return null;
    probe.font = font;
    const pad = 12;
    const w = probe.measureText(token.text).width + pad * 2;
    const h = FONT_PX * 1.45;
    const ctx = makeCanvas(w, h);
    if (!ctx) return null;
    ctx.font = font;
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'middle';
    if (token.lang === 'ar') {
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.fillText(token.text, ctx.canvas.width - pad, h / 2);
    } else {
      ctx.textAlign = 'left';
      ctx.fillText(token.text, pad, h / 2);
    }
    const place = TOKEN_PLACES[k % TOKEN_PLACES.length];
    const scale = (TOKEN_HEIGHTS[k % TOKEN_HEIGHTS.length] ?? 0.2) / FONT_PX;
    const halfW = (ctx.canvas.width * scale) / 2;
    const cx = Math.max(-1.18 + halfW, Math.min(1.18 - halfW, place[0]));
    const tilt = TOKEN_TILTS[k % TOKEN_TILTS.length] ?? 0;
    return { pixels: maskOf(ctx), w: ctx.canvas.width, h: ctx.canvas.height, scale, cx, cy: place[1], cz: place[2], tilt };
  });

  const dustCount = Math.floor(count * 0.1);
  const weights = glyphs.map((g) => (g ? g.pixels.length * g.scale * g.scale : 0));
  const total = weights.reduce((a, b) => a + b, 0);

  let i = 0;
  for (; i < dustCount; i += 1) dust(shape, i, rand);
  if (total === 0) {
    for (; i < count; i += 1) dust(shape, i, rand);
    return { shape, owner };
  }
  const remaining = count - dustCount;
  const quotas = weights.map((w) => Math.floor((w / total) * remaining));
  quotas[0] += remaining - quotas.reduce((a, b) => a + b, 0);

  glyphs.forEach((g, k) => {
    if (!g) return;
    const token = tokens[k];
    const rgb = token.lang === 'en' ? [0.56, 0.68, 0.86] : [0.95, 0.91, 0.84];
    for (let q = 0; q < quotas[k] && i < count; q += 1, i += 1) {
      const p = g.pixels[Math.floor(rand() * g.pixels.length)];
      const px = (p % g.w) + rand() - 0.5;
      const py = Math.floor(p / g.w) + rand() - 0.5;
      const lx = (px - g.w / 2) * g.scale;
      const ly = -(py - g.h / 2) * g.scale;
      const cos = Math.cos(g.tilt);
      const sin = Math.sin(g.tilt);
      const x = g.cx + lx * cos - ly * sin;
      const y = g.cy + lx * sin + ly * cos;
      const z = g.cz + lx * 0.12 + gaussian(rand) * 0.006;
      put(shape, i, x, y, z, rgb, 0.55 + rand() * 0.2);
      owner[i] = k;
    }
  });
  for (; i < count; i += 1) dust(shape, i, rand);

  return { shape, owner };
}

/* ---------------------------------------------------------------- clusters */

const CLUSTER_CENTERS: Vec3[] = [
  [-0.72, 0.34, 0.16],
  [-0.46, -0.34, -0.22],
  [0.64, 0.36, -0.06],
  [0.62, -0.36, 0.26],
  [-0.02, 0.6, -0.32],
];
/** Lower clusters carry their label underneath so neighbours never collide. */
const CLUSTER_LABEL_BELOW = [false, true, false, true, false];

/**
 * The same words regrouped by meaning: each concept's English and Arabic
 * particles share one cluster in a vector space drawn as a floor grid.
 */
export function buildClusters(count: number, tokens: Token[], owner: Int16Array, rand: Rand): Shape {
  const shape = emptyShape(count);
  const floorY = -0.84;
  for (let i = 0; i < count; i += 1) {
    const k = owner[i];
    if (k >= 0) {
      const token = tokens[k];
      const c = CLUSTER_CENTERS[token.concept % CLUSTER_CENTERS.length];
      const lobe = token.lang === 'en' ? -0.035 : 0.035;
      let gx = gaussian(rand) * 0.088;
      let gy = gaussian(rand) * 0.088;
      let gz = gaussian(rand) * 0.088;
      const r = Math.hypot(gx, gy, gz);
      if (r > 0.22) {
        gx *= 0.22 / r;
        gy *= 0.22 / r;
        gz *= 0.22 / r;
      }
      const rgb = token.lang === 'en' ? [0.5, 0.64, 0.86] : [0.95, 0.88, 0.76];
      put(shape, i, c[0] + lobe + gx, c[1] + gy, c[2] + gz, rgb, 0.4 + rand() * 0.18);
    } else {
      // Vector-space floor grid and one vertical axis.
      const pick = rand();
      let x: number;
      let y = floorY;
      let z: number;
      if (pick < 0.45) {
        z = -0.6 + Math.floor(rand() * 5) * 0.3;
        x = (rand() * 2 - 1) * 1.1;
      } else if (pick < 0.9) {
        x = -1.1 + Math.floor(rand() * 9) * 0.275;
        z = (rand() * 2 - 1) * 0.6;
      } else {
        x = -1.1;
        z = -0.6;
        y = floorY + rand() * 1.7;
      }
      put(shape, i, x, y, z, [0.36, 0.36, 0.34], 0.42 + rand() * 0.1);
    }
  }
  CLUSTER_CENTERS.forEach((c, k) => {
    shape.anchors[`cluster-${k}`] = [c[0], c[1] + (CLUSTER_LABEL_BELOW[k] ? -0.27 : 0.27), c[2]];
  });
  return shape;
}

/* -------------------------------------------------------------------- fish */

const FISH_BODY =
  'M 102 146 C 122 102, 188 84, 286 84 C 368 84, 424 108, 452 136 L 452 148 C 424 178, 368 200, 286 200 C 188 200, 122 184, 102 146 Z';
const FISH_FINS = [
  'M 218 86 C 275 56, 355 58, 412 88 L 402 104 C 345 86, 275 84, 224 102 Z',
  'M 442 134 L 516 86 L 502 142 L 516 198 L 442 150 Z',
  'M 342 192 L 406 208 L 394 182 Z',
  'M 225 190 L 258 214 L 266 193 Z',
];
const FISH_LESIONS: [number, number][][] = [
  [[292, 138], [308, 123], [334, 122], [354, 133], [359, 152], [344, 167], [316, 170], [296, 158]],
  [[199, 149], [211, 139], [229, 142], [235, 156], [223, 167], [205, 164]],
  [[382, 126], [396, 120], [407, 130], [398, 141], [384, 137]],
];
const FISH_BOX = { x0: 92, y0: 62, x1: 526, y1: 222 };
const FISH_SCALE = 2.2 / (FISH_BOX.x1 - FISH_BOX.x0);
const FISH_CX = (FISH_BOX.x0 + FISH_BOX.x1) / 2;
const FISH_CY = (FISH_BOX.y0 + FISH_BOX.y1) / 2;

function fishToModel(px: number, py: number): [number, number] {
  return [(px - FISH_CX) * FISH_SCALE, -(py - FISH_CY) * FISH_SCALE];
}

/** SeaZera: the fish, a dashed detection box and the U-Net lesion mask. */
export function buildFish(count: number, rand: Rand): Shape {
  const shape = emptyShape(count);
  const R = 2; // raster scale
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
    for (const poly of FISH_LESIONS) {
      ctx.beginPath();
      poly.forEach(([x, y], j) => (j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();
    }
  });

  const fromMask = (mask: Int32Array): [number, number] | null => {
    if (mask.length === 0) return null;
    const p = mask[Math.floor(rand() * mask.length)];
    const px = ((p % W) + rand() - 0.5) / R;
    const py = (Math.floor(p / W) + rand() - 0.5) / R;
    return fishToModel(px, py);
  };

  const n = {
    body: Math.floor(count * 0.42),
    lesion: Math.floor(count * 0.1),
    outline: Math.floor(count * 0.12),
    fins: Math.floor(count * 0.1),
    box: Math.floor(count * 0.1),
  };
  const halfH = 0.3;
  const perimeter = 2 * (FISH_BOX.x1 - FISH_BOX.x0 + FISH_BOX.y1 - FISH_BOX.y0);

  for (let i = 0; i < count; i += 1) {
    let idx = i;
    if (idx < n.body) {
      const p = fromMask(body);
      if (!p) {
        dust(shape, i, rand);
        continue;
      }
      const t = Math.max(0, 1 - (p[1] / halfH) ** 2);
      const z = (rand() * 2 - 1) * 0.14 * Math.sqrt(t);
      const v = 0.85 + rand() * 0.25;
      put(shape, i, p[0], p[1], z, [0.55 * v, 0.65 * v, 0.76 * v], 0.55 + rand() * 0.2);
      continue;
    }
    idx -= n.body;
    if (idx < n.lesion) {
      const p = fromMask(lesions);
      if (!p) {
        dust(shape, i, rand);
        continue;
      }
      const hot = rand() < 0.6;
      put(shape, i, p[0], p[1], 0.07 + rand() * 0.05, hot ? [1, 0.42, 0.16] : [1, 0.62, 0.36], 0.65 + rand() * 0.25);
      continue;
    }
    idx -= n.lesion;
    if (idx < n.outline) {
      const p = fromMask(outline);
      if (!p) {
        dust(shape, i, rand);
        continue;
      }
      put(shape, i, p[0], p[1], gaussian(rand) * 0.01, [0.78, 0.82, 0.86], 0.5 + rand() * 0.15);
      continue;
    }
    idx -= n.outline;
    if (idx < n.fins) {
      const p = fromMask(fins);
      if (!p) {
        dust(shape, i, rand);
        continue;
      }
      put(shape, i, p[0], p[1], gaussian(rand) * 0.02, [0.5, 0.58, 0.67], 0.5 + rand() * 0.15);
      continue;
    }
    idx -= n.fins;
    if (idx < n.box) {
      // Dashed detection box: 5 on, 4 off, in SVG units.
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
      put(shape, i, x + gaussian(rand) * 0.002, y + gaussian(rand) * 0.002, 0, [0.5, 0.84, 0.6], 0.5 + rand() * 0.12);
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

/* -------------------------------------------------------------------- bars */

export const BAR_BASE = -0.62;
const BAR_MAX = 1.15;
const BAR_W = 0.24;
const BAR_D = 0.24;

/** Bars drawn to scale: LLM cost (council vs one model) and test count (before vs now). */
export function barSpecs(): { x: number; h: number; hot: boolean }[] {
  return [
    { x: -0.8, h: BAR_MAX, hot: false },
    { x: -0.44, h: BAR_MAX / 4.1, hot: true },
    { x: 0.44, h: (BAR_MAX * 479) / 2000, hot: false },
    { x: 0.8, h: BAR_MAX, hot: true },
  ];
}

export function buildBars(count: number, rand: Rand): Shape {
  const shape = emptyShape(count);
  const bars = barSpecs();
  const barTotal = Math.floor(count * 0.8);
  const baseTotal = Math.floor(count * 0.06);
  const heights = bars.map((b) => b.h + 0.15);
  const sumH = heights.reduce((a, b) => a + b, 0);

  let i = 0;
  bars.forEach((bar, k) => {
    const quota = Math.floor((heights[k] / sumH) * barTotal);
    const rgb = bar.hot ? [1, 0.42, 0.16] : [0.52, 0.51, 0.48];
    for (let q = 0; q < quota; q += 1, i += 1) {
      let x = (rand() - 0.5) * BAR_W;
      let y = rand() * bar.h;
      let z = (rand() - 0.5) * BAR_D;
      if (rand() < 0.7) {
        // Snap to a face so the edges read crisply.
        const face = Math.floor(rand() * 5);
        if (face === 0) x = -BAR_W / 2;
        else if (face === 1) x = BAR_W / 2;
        else if (face === 2) z = BAR_D / 2;
        else if (face === 3) z = -BAR_D / 2;
        else y = bar.h;
      }
      const bright = y > bar.h - 0.01 ? 1.15 : 1;
      put(
        shape,
        i,
        bar.x + x,
        BAR_BASE + y,
        z,
        rgb.map((c) => Math.min(1, c * bright)),
        0.55 + rand() * 0.2
      );
    }
  });
  for (let q = 0; q < baseTotal && i < count; q += 1, i += 1) {
    const x = (rand() * 2 - 1) * 1.15;
    put(shape, i, x, BAR_BASE - 0.005, (rand() - 0.5) * 0.02, [0.45, 0.44, 0.41], 0.45);
  }
  for (; i < count; i += 1) dust(shape, i, rand);

  bars.forEach((bar, k) => {
    shape.anchors[`bar-${k}`] = [bar.x, BAR_BASE + bar.h + 0.06, 0];
  });
  shape.anchors['group-a'] = [-0.62, BAR_BASE - 0.1, 0];
  shape.anchors['group-b'] = [0.62, BAR_BASE - 0.1, 0];
  return shape;
}

/* -------------------------------------------------------------------- flow */

const FLOW_RING = 0.34;
const FLOW_SPAN = 1.23;

/** Writes the moving position of flow particle i at time t (seconds) into out. */
export function flowPoint(shape: Shape, i: number, time: number, out: Float32Array) {
  const flow = shape.flow;
  const i3 = i * 3;
  if (!flow || flow.kind[i] === 0) {
    out[0] = shape.pos[i3];
    out[1] = shape.pos[i3 + 1];
    out[2] = shape.pos[i3 + 2];
    return;
  }
  let u = (flow.phase[i] + time * flow.speed) % 1;
  if (u < 0) u += 1;
  const inbound = flow.kind[i] === 1;
  const x = inbound ? -0.02 - FLOW_SPAN * (1 - u) : 0.02 + FLOW_SPAN * u;
  const c = Math.min(1, Math.abs(x) / (FLOW_SPAN + 0.02));
  const squeeze = 0.12 + 0.88 * Math.pow(c, 1.3);
  const edge = smoothstep(0.84, 1, c);
  out[0] = x;
  out[1] = flow.lane[i * 2] * squeeze;
  out[2] = flow.lane[i * 2 + 1] * squeeze - edge * 1.6;
}

/** Wrap check: true when particle i jumped from one end of its lane to the other. */
export function flowWrapped(shape: Shape, i: number, prevTime: number, time: number): boolean {
  const flow = shape.flow;
  if (!flow || flow.kind[i] === 0) return false;
  const a = (flow.phase[i] + prevTime * flow.speed) % 1;
  const b = (flow.phase[i] + time * flow.speed) % 1;
  return b < a;
}

/** Requests stream into a service ring and leave as answers. */
export function buildFlow(count: number, rand: Rand): Shape {
  const shape = emptyShape(count);
  const kind = new Uint8Array(count);
  const lane = new Float32Array(count * 2);
  const phase = new Float32Array(count);
  shape.flow = { kind, lane, phase, speed: 0.14 };

  const ringCount = Math.floor(count * 0.26);
  const streamCount = Math.floor(count * 0.56);
  const lanes = 9;
  const packets = 14;
  // Tilt the ring towards the viewer so it reads as a gate, not a line.
  const tilt = 1.0;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const tmp = new Float32Array(3);

  for (let i = 0; i < count; i += 1) {
    if (i < ringCount) {
      const th = rand() * Math.PI * 2;
      const ph = rand() * Math.PI * 2;
      const r = 0.026 + Math.abs(gaussian(rand)) * 0.006;
      const R = FLOW_RING + r * Math.cos(ph);
      const warm = rand() < 0.25;
      const x0 = r * Math.sin(ph);
      const z0 = R * Math.sin(th);
      put(
        shape,
        i,
        x0 * ct + z0 * st,
        R * Math.cos(th),
        -x0 * st + z0 * ct,
        warm ? [1, 0.55, 0.3] : [0.93, 0.9, 0.84],
        0.5 + rand() * 0.2
      );
    } else if (i < ringCount + streamCount) {
      const inbound = (i - ringCount) % 2 === 0;
      const j = Math.floor(rand() * lanes);
      const y0 = (j / (lanes - 1) - 0.5) * 1.25 + gaussian(rand) * 0.012;
      const z0 = (((j * 5) % lanes) / (lanes - 1) - 0.5) * 0.7 + gaussian(rand) * 0.012;
      kind[i] = inbound ? 1 : 2;
      lane[i * 2] = y0;
      lane[i * 2 + 1] = z0;
      const p = Math.floor(rand() * packets);
      phase[i] = (((p + gaussian(rand) * 0.16 + j * 0.37) / packets) % 1 + 1) % 1;
      flowPoint(shape, i, 0, tmp);
      put(shape, i, tmp[0], tmp[1], tmp[2], inbound ? [0.5, 0.64, 0.86] : [1, 0.5, 0.24], 0.45 + rand() * 0.15);
    } else {
      dust(shape, i, rand);
    }
  }
  shape.anchors.in = [-0.92, 0.62, 0];
  shape.anchors.out = [0.92, 0.62, 0];
  shape.anchors.service = [0, -FLOW_RING - 0.12, 0];
  return shape;
}

/* ------------------------------------------------------------- permutation */

/**
 * A fixed shuffle of particle indices. Scenes are built in logical order
 * (dust first, then glyphs, bodies, bars…); permuting every scene with the
 * same shuffle makes any prefix of the particle buffer a uniform sample of
 * every scene, so the frame governor can halve the draw count without
 * dropping whole words or bars.
 */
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

/** Reorders a per-particle array with `stride` values per particle: out[perm[i]] = src[i]. */
export function permuteArray<T extends Float32Array | Int16Array | Uint8Array>(src: T, perm: Uint32Array, stride: number): T {
  const out = new (src.constructor as { new (n: number): T })(src.length);
  for (let i = 0; i < perm.length; i += 1) {
    const from = i * stride;
    const to = perm[i] * stride;
    for (let s = 0; s < stride; s += 1) out[to + s] = src[from + s];
  }
  return out;
}

/** Permutes a scene in place (positions, colours and any flow lanes). */
export function permuteShape(shape: Shape, perm: Uint32Array): Shape {
  shape.pos = permuteArray(shape.pos, perm, 3);
  shape.col = permuteArray(shape.col, perm, 4);
  if (shape.flow) {
    shape.flow = {
      ...shape.flow,
      kind: permuteArray(shape.flow.kind, perm, 1),
      lane: permuteArray(shape.flow.lane, perm, 2),
      phase: permuteArray(shape.flow.phase, perm, 1),
    };
  }
  return shape;
}
