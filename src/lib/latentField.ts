/**
 * Signal network: an interactive 3D neural network drawn with points.
 *
 * Points start as noise and converge into a layered network whose layers are
 * a real build pipeline (data → embeddings → models → evaluation →
 * production). Edges are dotted point streams, signal pulses travel through
 * the layers, points scatter and glow under the pointer, hovering a layer
 * lights it up, and the network dissolves back into noise on scroll.
 * Plain WebGL 1 with CPU physics; no dependencies.
 */

export interface LatentLayout {
  /** Network centre in clip space (-1..1). */
  cx: number;
  cy: number;
  /** Clip-space height of 2 model units (2 = full canvas height). */
  height: number;
}

export interface NetworkLayer {
  nodes: number;
  color: [number, number, number];
}

export interface LatentFieldConfig {
  canvas: HTMLCanvasElement;
  count: number;
  reducedMotion: boolean;
  layers: NetworkLayer[];
  labels: HTMLElement[];
  layout: (cssWidth: number, cssHeight: number) => LatentLayout;
  onFocus?: (layer: number) => void;
  onContextLost?: () => void;
}

export interface LatentField {
  readonly count: number;
  setScrollProgress(progress: number): void;
  setActive(active: boolean): void;
  destroy(): void;
}

const FOV = (32 * Math.PI) / 180;
const CAM_Z = 4.2;
const MAX_LAYERS = 6;
const LAYER_GAP = 0.62;
const HALO_ID = 30;

const VERT = `
attribute vec4 aDyn;
attribute float aMorph;
attribute vec4 aColor;
attribute vec3 aMeta;
uniform mat3 uRot;
uniform float uScale;
uniform float uCamZ;
uniform float uF;
uniform float uAspect;
uniform vec2 uOffset;
uniform float uPointPx;
uniform float uFade;
uniform float uWave;
uniform float uFocus[${MAX_LAYERS}];
uniform float uAnyFocus;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec3 p = uRot * (aDyn.xyz * uScale);
  float zc = max(uCamZ - p.z, 0.1);
  vec2 xy = vec2(p.x * uF / uAspect, p.y * uF) + uOffset * zc;
  gl_Position = vec4(xy, 0.0, zc);
  float persp = uCamZ / zc;
  float heat = aDyn.w;

  // aMeta.x: layer id (nodes 0..5), 10 + source layer (edges), 30 (halo)
  // aMeta.y: 1 for nodes, 0 for edges and halo
  // aMeta.z: position along the network in layer units (for the pulse)
  int id = int(aMeta.x + 0.5);
  bool isHalo = id >= ${HALO_ID};
  float focus = 0.0;
  for (int i = 0; i < ${MAX_LAYERS}; i++) {
    if (id < 10 && i == id) focus = uFocus[i];
    if (id >= 10 && id < ${HALO_ID} && (i == id - 10 || i == id - 9)) focus = max(focus, uFocus[i] * 0.8);
  }
  float pulse = isHalo ? 0.0 : exp(-pow((aMeta.z - uWave) * 2.4, 2.0)) * aMorph;
  float node = aMeta.y;
  float dim = 1.0 - uAnyFocus * 0.6 * (1.0 - focus);

  gl_PointSize = uPointPx * persp * aColor.w * (1.0 + heat * 0.8 + focus * 0.3 + pulse * (0.5 + node * 0.5));
  vec3 base = mix(vec3(0.4, 0.39, 0.37), aColor.rgb, aMorph) * (0.85 + focus * 0.45);
  vec3 lit = mix(base, vec3(1.0, 0.55, 0.28), pulse * 0.85);
  vec3 hot = mix(vec3(1.0, 0.38, 0.12), vec3(1.0, 0.88, 0.7), heat * heat);
  vColor = mix(lit, hot, smoothstep(0.1, 0.85, heat));
  float depthFade = clamp(1.25 - (zc - uCamZ) * 0.35, 0.35, 1.0);
  float a = mix(0.26, 0.42 - node * 0.1, aMorph) * (1.0 + pulse * 0.9);
  vAlpha = uFade * dim * depthFade * a;
}
`;

const FRAG = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.05, d) * vAlpha;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vColor * a, a);
}
`;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('shader alloc failed');
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`shader compile failed: ${log ?? ''}`);
  }
  return shader;
}

interface Structure {
  home: Float32Array;
  noise: Float32Array;
  color: Float32Array;
  meta: Float32Array;
  size: Float32Array;
  delay: Float32Array;
  seed: Float32Array;
  layerX: number[];
}

/** Lays out the network: glowing nodes, dotted edges, a faint halo. */
function buildStructure(count: number, layers: NetworkLayer[], rand: () => number): Structure {
  const gauss = () => {
    const u = Math.max(1e-6, rand());
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
  };

  const L = layers.length;
  const layerX = layers.map((_, l) => (l - (L - 1) / 2) * LAYER_GAP);
  const nodes: { x: number; y: number; z: number; layer: number }[][] = layers.map((layer, l) => {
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
    for (const a of nodes[l]) for (const b of nodes[l + 1]) edges.push({ a, b, layer: l });
  }
  const flatNodes = nodes.flat();

  const home = new Float32Array(count * 3);
  const noise = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const meta = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const delay = new Float32Array(count);
  const seed = new Float32Array(count);

  const haloCount = Math.floor(count * 0.05);
  const nodeCount = Math.floor(count * 0.44);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    let x: number;
    let y: number;
    let z: number;
    let r: number;
    let g: number;
    let b: number;

    if (i < haloCount) {
      const u = rand() * 2 - 1;
      const phi = rand() * Math.PI * 2;
      const rad = 1.0 + Math.pow(rand(), 0.6) * 1.1;
      const sq = Math.sqrt(1 - u * u);
      x = rad * sq * Math.cos(phi) * 1.3;
      y = rad * u * 0.75;
      z = rad * sq * Math.sin(phi) * 0.8;
      r = 0.5;
      g = 0.48;
      b = 0.45;
      meta[i3] = HALO_ID;
      meta[i3 + 1] = 0;
      meta[i3 + 2] = -9;
      size[i] = 0.45 + rand() * 0.4;
    } else if (i < haloCount + nodeCount) {
      const node = flatNodes[(i - haloCount) % flatNodes.length];
      const c = layers[node.layer].color;
      // Bright core plus a crisp shell, so each node reads as an orb.
      if (rand() < 0.55) {
        x = node.x + gauss() * 0.024;
        y = node.y + gauss() * 0.024;
        z = node.z + gauss() * 0.024;
      } else {
        const u = rand() * 2 - 1;
        const phi = rand() * Math.PI * 2;
        const sq = Math.sqrt(1 - u * u);
        const rad = 0.062 + gauss() * 0.004;
        x = node.x + rad * sq * Math.cos(phi);
        y = node.y + rad * u;
        z = node.z + rad * sq * Math.sin(phi);
      }
      const v = 0.85 + rand() * 0.25;
      r = Math.min(1, c[0] * v);
      g = Math.min(1, c[1] * v);
      b = Math.min(1, c[2] * v);
      meta[i3] = node.layer;
      meta[i3 + 1] = 1;
      meta[i3 + 2] = node.layer;
      size[i] = 0.75 + rand() * 0.5;
    } else {
      const e = edges[Math.floor(rand() * edges.length)];
      const t = rand();
      x = e.a.x + (e.b.x - e.a.x) * t + gauss() * 0.003;
      y = e.a.y + (e.b.y - e.a.y) * t + gauss() * 0.003;
      z = e.a.z + (e.b.z - e.a.z) * t + gauss() * 0.003;
      const ca = layers[e.layer].color;
      const cb = layers[e.layer + 1].color;
      const fade = 0.5;
      r = (ca[0] * (1 - t) + cb[0] * t) * fade;
      g = (ca[1] * (1 - t) + cb[1] * t) * fade;
      b = (ca[2] * (1 - t) + cb[2] * t) * fade;
      meta[i3] = 10 + e.layer;
      meta[i3 + 1] = 0;
      meta[i3 + 2] = e.layer + t;
      size[i] = 0.5 + rand() * 0.15;
    }

    home[i3] = x;
    home[i3 + 1] = y;
    home[i3 + 2] = z;
    color[i3] = r;
    color[i3 + 1] = g;
    color[i3 + 2] = b;

    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const rad = Math.cbrt(rand()) * 1.7;
    const sq = Math.sqrt(1 - u * u);
    noise[i3] = rad * sq * Math.cos(phi) * 1.25;
    noise[i3 + 1] = rad * u * 0.85;
    noise[i3 + 2] = rad * sq * Math.sin(phi);

    seed[i] = rand();
    // Assemble roughly left to right, like data flowing in.
    const lx = (x - layerX[0]) / (layerX[L - 1] - layerX[0] || 1);
    delay[i] = rand() * 0.55 + Math.min(1, Math.max(0, lx)) * 0.5;
  }

  return { home, noise, color, meta, size, delay, seed, layerX };
}

export function createLatentField(config: LatentFieldConfig): LatentField {
  const { canvas, count, reducedMotion, layers, labels, layout, onFocus, onContextLost } = config;

  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
  }) as WebGLRenderingContext | null;
  if (!gl) throw new Error('webgl unavailable');

  const program = gl.createProgram();
  if (!program) throw new Error('program alloc failed');
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`program link failed: ${gl.getProgramInfoLog(program) ?? ''}`);
  }
  gl.useProgram(program);

  const rand = mulberry32(20260512);
  const { home, noise, color, meta, size, delay, seed, layerX } = buildStructure(count, layers, rand);
  const K = Math.min(layers.length, MAX_LAYERS);

  const pos = new Float32Array(noise);
  const vel = new Float32Array(count * 3);
  const heat = new Float32Array(count);
  const staticData = new Float32Array(count * 7);
  const dynData = new Float32Array(count * 5);

  for (let i = 0; i < count; i += 1) {
    const o = i * 7;
    staticData[o] = color[i * 3];
    staticData[o + 1] = color[i * 3 + 1];
    staticData[o + 2] = color[i * 3 + 2];
    staticData[o + 3] = size[i];
    staticData[o + 4] = meta[i * 3];
    staticData[o + 5] = meta[i * 3 + 1];
    staticData[o + 6] = meta[i * 3 + 2];
  }

  const staticBuf = gl.createBuffer();
  const dynBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, staticBuf);
  gl.bufferData(gl.ARRAY_BUFFER, staticData, gl.STATIC_DRAW);
  const aColor = gl.getAttribLocation(program, 'aColor');
  const aMeta = gl.getAttribLocation(program, 'aMeta');
  gl.enableVertexAttribArray(aColor);
  gl.vertexAttribPointer(aColor, 4, gl.FLOAT, false, 28, 0);
  gl.enableVertexAttribArray(aMeta);
  gl.vertexAttribPointer(aMeta, 3, gl.FLOAT, false, 28, 16);

  gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
  gl.bufferData(gl.ARRAY_BUFFER, dynData, gl.DYNAMIC_DRAW);
  const aDyn = gl.getAttribLocation(program, 'aDyn');
  const aMorph = gl.getAttribLocation(program, 'aMorph');
  gl.enableVertexAttribArray(aDyn);
  gl.vertexAttribPointer(aDyn, 4, gl.FLOAT, false, 20, 0);
  gl.enableVertexAttribArray(aMorph);
  gl.vertexAttribPointer(aMorph, 1, gl.FLOAT, false, 20, 16);

  const u = {
    rot: gl.getUniformLocation(program, 'uRot'),
    scale: gl.getUniformLocation(program, 'uScale'),
    camZ: gl.getUniformLocation(program, 'uCamZ'),
    f: gl.getUniformLocation(program, 'uF'),
    aspect: gl.getUniformLocation(program, 'uAspect'),
    offset: gl.getUniformLocation(program, 'uOffset'),
    pointPx: gl.getUniformLocation(program, 'uPointPx'),
    fade: gl.getUniformLocation(program, 'uFade'),
    wave: gl.getUniformLocation(program, 'uWave'),
    focus: gl.getUniformLocation(program, 'uFocus'),
    anyFocus: gl.getUniformLocation(program, 'uAnyFocus'),
  };

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  // Additive: dense cores bloom, sparse filaments stay delicate.
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);

  const f = 1 / Math.tan(FOV / 2);

  let cssW = 1;
  let cssH = 1;
  let dpr = 1;
  let lay: LatentLayout = { cx: 0, cy: 0, height: 1.6 };
  let scale = 1;
  let aspect = 1;

  let pointerX = 0;
  let pointerY = 0;
  let pointerInside = false;
  let pointerKind: 'mouse' | 'touch' = 'mouse';
  let lastPointerModel: [number, number] | null = null;
  let pendingBurst: [number, number] | null = null;
  let yaw = 0;
  let pitch = 0;
  let scroll = 0;
  let scrollSmooth = 0;
  const focus = new Float32Array(MAX_LAYERS);
  let focused = -1;
  let anyFocus = 0;

  let elapsed = reducedMotion ? 30 : 0;
  let clock = reducedMotion ? 4 : 0;
  let last = 0;
  let raf = 0;
  let active = true;
  let destroyed = false;
  const rot = new Float32Array(9);
  const labelScreen = new Float32Array(K * 2);
  const layerScreen = new Float32Array(K * 2);
  const labelW = new Float32Array(K);
  // Once labels would touch at any point of the sway, they alternate rows until the next resize.
  let labelsCrowded = false;
  let staggerPx = 0;
  const measureLabels = () => {
    for (let l = 0; l < labels.length && l < K; l += 1) labelW[l] = labels[l].offsetWidth;
    labelsCrowded = false;
  };

  const setRotation = () => {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    // R = Ry(yaw) * Rx(pitch), column-major.
    rot[0] = cy;
    rot[1] = 0;
    rot[2] = -sy;
    rot[3] = sy * sp;
    rot[4] = cp;
    rot[5] = cy * sp;
    rot[6] = sy * cp;
    rot[7] = -sp;
    rot[8] = cy * cp;
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    cssW = Math.max(1, rect.width);
    cssH = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(cssW * dpr);
    const h = Math.round(cssH * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    lay = layout(cssW, cssH);
    measureLabels();
    aspect = cssW / cssH;
    scale = (lay.height * CAM_Z) / (2 * f);
    const unitPx = (lay.height / 2) * cssH;
    gl.uniform1f(u.pointPx, Math.max(1.5, unitPx * 0.0105) * dpr);
    gl.uniform1f(u.scale, scale);
    gl.uniform1f(u.camZ, CAM_Z);
    gl.uniform1f(u.f, f);
    gl.uniform1f(u.aspect, aspect);
    gl.uniform2f(u.offset, lay.cx, lay.cy);
    if (reducedMotion) frame(performance.now());
  };

  /** Pointer (client px) → model-space point on the z = 0 plane. */
  const pointerToModel = (clientX: number, clientY: number): [number, number] | null => {
    const rect = canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1 - lay.cx;
    const ny = 1 - ((clientY - rect.top) / rect.height) * 2 - lay.cy;
    const dx = (nx * aspect) / f;
    const dy = ny / f;
    const dz = -1;
    const ox = rot[2] * CAM_Z;
    const oy = rot[5] * CAM_Z;
    const oz = rot[8] * CAM_Z;
    const rx = rot[0] * dx + rot[1] * dy + rot[2] * dz;
    const ry = rot[3] * dx + rot[4] * dy + rot[5] * dz;
    const rz = rot[6] * dx + rot[7] * dy + rot[8] * dz;
    if (Math.abs(rz) < 1e-5) return null;
    const t = -oz / rz;
    return [(ox + t * rx) / scale, (oy + t * ry) / scale];
  };

  const project = (x: number, y: number, z: number): [number, number, number] => {
    const px = (rot[0] * x + rot[3] * y + rot[6] * z) * scale;
    const py = (rot[1] * x + rot[4] * y + rot[7] * z) * scale;
    const pz = (rot[2] * x + rot[5] * y + rot[8] * z) * scale;
    const zc = Math.max(CAM_Z - pz, 0.1);
    const ndx = (px * f) / (aspect * zc) + lay.cx;
    const ndy = (py * f) / zc + lay.cy;
    return [((ndx + 1) / 2) * cssW, ((1 - ndy) / 2) * cssH, zc];
  };

  const frame = (now: number) => {
    if (destroyed) return;
    const rawDt = last === 0 ? 1 / 60 : (now - last) / 1000;
    last = now;
    // Physics uses a clamped step for stability; the timeline uses wall time
    // so the intro still finishes on a slow or throttled device.
    const dt = Math.min(rawDt, 0.05);
    const steps = dt * 60;
    if (!reducedMotion) {
      const wall = Math.min(rawDt, 0.25);
      elapsed += wall;
      clock += wall;
    }

    scrollSmooth += (scroll - scrollSmooth) * Math.min(1, 0.12 * steps);
    const sc = reducedMotion ? 0 : scrollSmooth;

    // Slow orbit plus pointer parallax.
    let yawTarget = Math.sin(clock * 0.16) * 0.32;
    let pitchTarget = 0.12 + Math.sin(clock * 0.11) * 0.06;
    const rect = canvas.getBoundingClientRect();
    let pnx = 0;
    let pny = 0;
    if (pointerInside) {
      pnx = ((pointerX - rect.left) / rect.width) * 2 - 1;
      pny = 1 - ((pointerY - rect.top) / rect.height) * 2;
    }
    if (pointerInside && pointerKind === 'mouse' && !reducedMotion) {
      yawTarget += Math.max(-0.35, Math.min(0.35, (pnx - lay.cx) * 0.4));
      pitchTarget += Math.max(-0.2, Math.min(0.2, -(pny - lay.cy) * 0.22));
    }
    const ease = Math.min(1, 0.04 * steps);
    yaw += (yawTarget - yaw) * ease;
    pitch += (pitchTarget - pitch) * ease;
    setRotation();

    // Layer labels sit under each column; hover focus picks the nearest column.
    const unitPx = (lay.height / 2) * cssH;
    let nearest = -1;
    let nearestD = Infinity;
    for (let l = 0; l < K; l += 1) {
      const [lx, ly] = project(layerX[l], -1.16, 0);
      labelScreen[l * 2] = lx;
      labelScreen[l * 2 + 1] = ly;
      const [cxs, cys] = project(layerX[l], 0, 0);
      layerScreen[l * 2] = cxs;
      layerScreen[l * 2 + 1] = cys;
      if (pointerInside && pointerKind === 'mouse') {
        const dx = Math.abs(pointerX - rect.left - cxs);
        const dy = Math.abs(pointerY - rect.top - cys);
        if (dy < unitPx * 1.05 && dx < nearestD) {
          nearestD = dx;
          nearest = l;
        }
      }
    }
    const nextFocus = nearestD < unitPx * LAYER_GAP * 0.5 && elapsed > 2.6 && sc < 0.2 ? nearest : -1;
    if (nextFocus !== focused) {
      focused = nextFocus;
      onFocus?.(focused);
    }
    const fEase = Math.min(1, 0.1 * steps);
    for (let l = 0; l < MAX_LAYERS; l += 1) {
      focus[l] += ((l === focused ? 1 : 0) - focus[l]) * fEase;
    }
    anyFocus += ((focused >= 0 ? 1 : 0) - anyFocus) * fEase;

    // Signal pulse: sweeps the layers every few seconds once assembled.
    const pulseClock = elapsed - 2.6;
    const wave = reducedMotion || pulseClock < 0 ? -9 : ((pulseClock * 1.5) % (K + 3.5)) - 1;

    // Pointer force in model space
    let mx = 0;
    let my = 0;
    let force = 0;
    const radius = 0.26;
    if (pointerInside && !reducedMotion) {
      const m = pointerToModel(pointerX, pointerY);
      if (m) {
        mx = m[0];
        my = m[1];
        let speed = 0;
        if (lastPointerModel) {
          speed = Math.hypot(mx - lastPointerModel[0], my - lastPointerModel[1]) / Math.max(steps, 0.5);
        }
        lastPointerModel = m;
        force = (0.0015 + Math.min(speed, 0.15) * 0.14) * steps;
      }
    } else {
      lastPointerModel = null;
    }
    const r2 = radius * radius;

    let bx = 0;
    let by = 0;
    let burst = false;
    if (pendingBurst) {
      bx = pendingBurst[0];
      by = pendingBurst[1];
      burst = true;
      pendingBurst = null;
    }

    const k = 0.035 * steps;
    const damp = Math.pow(0.89, steps);
    const heatDecay = Math.pow(0.94, steps);
    const fade = reducedMotion ? 1 : smoothstep(0, 1.0, elapsed) * (1 - sc * 0.4);
    const drift = clock * 0.6;

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      const raw = (elapsed - 0.6 - delay[i]) / 1.6;
      const m = reducedMotion ? 1 : easeInOutCubic(Math.min(1, Math.max(0, raw)));
      const s = sc === 0 ? 0 : easeInOutCubic(Math.min(1, Math.max(0, sc * 1.5 - delay[i] * 0.35)));
      const w = m * (1 - s);

      const nx0 = noise[i3];
      const ny0 = noise[i3 + 1];
      const nz0 = noise[i3 + 2];
      let tx = nx0 + (home[i3] - nx0) * w;
      let ty = ny0 + (home[i3 + 1] - ny0) * w;
      let tz = nz0 + (home[i3 + 2] - nz0) * w;

      // Gentle Brownian shimmer so the structure feels alive.
      const ph = seed[i] * 40;
      const amp = 0.003 + (1 - w) * 0.03;
      tx += Math.sin(drift + ph) * amp;
      ty += Math.cos(drift * 0.9 + ph * 1.3) * amp;
      tz += Math.sin(drift * 1.1 + ph * 0.7) * amp;

      if (reducedMotion) {
        dynData[i * 5] = tx;
        dynData[i * 5 + 1] = ty;
        dynData[i * 5 + 2] = tz;
        dynData[i * 5 + 3] = 0;
        dynData[i * 5 + 4] = 1;
        continue;
      }

      let vx = vel[i3] + (tx - pos[i3]) * k;
      let vy = vel[i3 + 1] + (ty - pos[i3 + 1]) * k;
      let vz = vel[i3 + 2] + (tz - pos[i3 + 2]) * k;

      if (force > 0) {
        const dx = pos[i3] - mx;
        const dy = pos[i3 + 1] - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < r2) {
          const d = Math.sqrt(d2) + 1e-5;
          let fall = 1 - d / radius;
          fall = fall * fall * force;
          const ux = dx / d;
          const uy = dy / d;
          vx += ux * fall - uy * fall * 0.6;
          vy += uy * fall + ux * fall * 0.6;
          vz += (seed[i] - 0.5) * fall * 1.4;
        }
      }

      if (burst) {
        const dx = pos[i3] - bx;
        const dy = pos[i3 + 1] - by;
        const d = Math.sqrt(dx * dx + dy * dy) + 1e-5;
        if (d < 0.9) {
          let fall = 1 - d / 0.9;
          fall = fall * fall * 0.13;
          vx += (dx / d) * fall;
          vy += (dy / d) * fall;
          vz += (seed[i] - 0.5) * fall * 1.6;
        }
      }

      vx *= damp;
      vy *= damp;
      vz *= damp;
      pos[i3] += vx * steps;
      pos[i3 + 1] += vy * steps;
      pos[i3 + 2] += vz * steps;
      vel[i3] = vx;
      vel[i3 + 1] = vy;
      vel[i3 + 2] = vz;

      const speed = Math.abs(vx) + Math.abs(vy) + Math.abs(vz);
      const h = Math.max(heat[i] * heatDecay, Math.min(1, speed * 14));
      heat[i] = h;

      const o = i * 5;
      dynData[o] = pos[i3];
      dynData[o + 1] = pos[i3 + 1];
      dynData[o + 2] = pos[i3 + 2];
      dynData[o + 3] = h;
      dynData[o + 4] = m * (1 - s * 0.6);
    }

    const labelBase = reducedMotion ? 1 : smoothstep(1.8, 2.8, elapsed) * (1 - smoothstep(0.05, 0.35, sc));
    if (!labelsCrowded) {
      // Scale today's gaps to the widest yaw the sway reaches, so the decision is made once.
      const worst = Math.cos(0.42) / Math.max(0.5, Math.cos(yaw));
      for (let l = 0; l + 1 < labels.length && l + 1 < K; l += 1) {
        const gap = Math.abs(labelScreen[(l + 1) * 2] - labelScreen[l * 2]) * worst;
        if (gap < (labelW[l] + labelW[l + 1]) / 2 + 10) labelsCrowded = true;
      }
    }
    const staggerTarget = labelsCrowded ? 18 : 0;
    staggerPx = reducedMotion ? staggerTarget : staggerPx + (staggerTarget - staggerPx) * Math.min(1, 0.12 * steps);
    for (let l = 0; l < labels.length && l < K; l += 1) {
      const el = labels[l];
      const o = labelBase * (anyFocus > 0.02 ? 0.45 + 0.55 * focus[l] : 1);
      el.style.opacity = o.toFixed(3);
      const stagger = l % 2 === 1 ? staggerPx : 0;
      el.style.transform = `translate3d(${labelScreen[l * 2].toFixed(1)}px, ${(labelScreen[l * 2 + 1] + stagger).toFixed(1)}px, 0) translate(-50%, 0)`;
    }

    gl.uniformMatrix3fv(u.rot, false, rot);
    gl.uniform1f(u.fade, fade);
    gl.uniform1f(u.wave, wave);
    gl.uniform1fv(u.focus, focus);
    gl.uniform1f(u.anyFocus, anyFocus);
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, dynData);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, count);

    if (!reducedMotion && active && !destroyed) {
      raf = requestAnimationFrame(frame);
    }
  };

  const inCanvas = (x: number, y: number) => {
    const rect = canvas.getBoundingClientRect();
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    pointerKind = 'mouse';
    pointerX = e.clientX;
    pointerY = e.clientY;
    pointerInside = inCanvas(e.clientX, e.clientY);
  };
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    if (!inCanvas(e.clientX, e.clientY)) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('a, button, input, label')) return;
    pendingBurst = pointerToModel(e.clientX, e.clientY);
  };
  const onPointerOut = (e: PointerEvent) => {
    if (!e.relatedTarget) pointerInside = false;
  };
  let touchStart: { x: number; y: number; t: number } | null = null;
  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    pointerKind = 'touch';
    pointerX = t.clientX;
    pointerY = t.clientY;
    pointerInside = inCanvas(t.clientX, t.clientY);
    touchStart = { x: t.clientX, y: t.clientY, t: performance.now() };
  };
  const onTouchMove = (e: TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    pointerX = t.clientX;
    pointerY = t.clientY;
    pointerInside = inCanvas(t.clientX, t.clientY);
  };
  const onTouchEnd = (e: TouchEvent) => {
    const target = e.target as HTMLElement | null;
    if (
      touchStart &&
      !target?.closest('a, button, input, label') &&
      performance.now() - touchStart.t < 280 &&
      Math.hypot(pointerX - touchStart.x, pointerY - touchStart.y) < 10 &&
      inCanvas(pointerX, pointerY)
    ) {
      pendingBurst = pointerToModel(pointerX, pointerY);
    }
    touchStart = null;
    pointerInside = false;
  };
  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (active && !reducedMotion && !destroyed) {
      last = 0;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    }
  };
  const onContextLostEvent = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    destroyed = true;
    onContextLost?.();
  };

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null;
  ro?.observe(canvas);
  window.addEventListener('resize', resize);
  canvas.addEventListener('webglcontextlost', onContextLostEvent);
  if (!reducedMotion) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointerout', onPointerOut, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
  }

  setRotation();
  resize();
  // Label widths change once the web fonts arrive.
  document.fonts?.ready.then(() => {
    if (!destroyed) measureLabels();
  });
  if (!reducedMotion) raf = requestAnimationFrame(frame);

  return {
    count,
    setScrollProgress(progress: number) {
      scroll = Math.min(1, Math.max(0, progress));
    },
    setActive(next: boolean) {
      if (next === active || reducedMotion) {
        active = next;
        return;
      }
      active = next;
      cancelAnimationFrame(raf);
      raf = 0;
      if (active && !destroyed) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', onContextLostEvent);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerout', onPointerOut);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteBuffer(staticBuf);
      gl.deleteBuffer(dynBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
