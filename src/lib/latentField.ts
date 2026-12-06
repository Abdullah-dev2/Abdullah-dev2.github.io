/**
 * Signal network: one particle system that tells the whole story.
 *
 * Points start as noise and converge into a layered network whose layers are
 * a real build pipeline (data → embeddings → models → evaluation →
 * production). As the visitor scrolls, the same points rebuild into a scene
 * for each layer (see scenes.ts): bilingual words, meaning clusters, the
 * SeaZera fish, bars drawn to scale and a live request stream, then return
 * to the network. Points scatter and glow under the pointer, and hovering a
 * layer of the hero network lights it up.
 * Plain WebGL 1 with CPU physics; no dependencies.
 */

import {
  buildBars,
  buildClusters,
  buildFish,
  buildFlow,
  buildNetwork,
  buildTokens,
  flowPoint,
  flowWrapped,
  HALO_ID,
  LAYER_GAP,
  mulberry32,
  type NetworkLayer,
  type Shape,
  type Token,
} from './scenes';

export type { NetworkLayer, Token } from './scenes';

export interface LatentLayout {
  /** Scene centre in clip space (-1..1). */
  cx: number;
  cy: number;
  /** Clip-space height of 2 model units (2 = full canvas height). */
  height: number;
}

/** A DOM label pinned to a named point of one or more scenes. */
export interface StageLabel {
  el: HTMLElement;
  /** Stages whose scene carries this label. */
  stages: number[];
  anchor: string;
  /** Hero layer index: enables hover dimming and anti-collision rows. */
  layer?: number;
}

export interface LatentFieldConfig {
  canvas: HTMLCanvasElement;
  count: number;
  reducedMotion: boolean;
  layers: NetworkLayer[];
  tokens: Token[];
  labels: StageLabel[];
  layout: (cssWidth: number, cssHeight: number) => LatentLayout;
  onFocus?: (layer: number) => void;
  onContextLost?: () => void;
}

export interface LatentField {
  readonly count: number;
  /** Continuous journey position: 0 = hero network … STAGE_COUNT - 1 = outro. */
  setStage(stage: number): void;
  setActive(active: boolean): void;
  destroy(): void;
}

/** Hero, data, embeddings, models, evaluation, production, outro. */
export const STAGE_COUNT = 7;

const FOV = (32 * Math.PI) / 180;
const CAM_Z = 4.2;
const MAX_LAYERS = 6;

const VERT = `
attribute vec4 aDyn;
attribute vec2 aMix;
attribute vec4 aColA;
attribute vec4 aColB;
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
uniform float uNetA;
uniform float uNetB;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec3 p = uRot * (aDyn.xyz * uScale);
  float zc = max(uCamZ - p.z, 0.1);
  vec2 xy = vec2(p.x * uF / uAspect, p.y * uF) + uOffset * zc;
  gl_Position = vec4(xy, 0.0, zc);
  float persp = uCamZ / zc;
  float heat = aDyn.w;
  float formed = aMix.x;
  float t = aMix.y;
  vec4 col = mix(aColA, aColB, t);
  float net = mix(uNetA, uNetB, t);

  // aMeta.x: layer id (nodes 0..5), 10 + source layer (edges), 30 (halo)
  // aMeta.y: 1 for nodes; aMeta.z: position along the network (for the pulse)
  int id = int(aMeta.x + 0.5);
  bool isHalo = id >= ${HALO_ID};
  float focus = 0.0;
  for (int i = 0; i < ${MAX_LAYERS}; i++) {
    if (id < 10 && i == id) focus = uFocus[i];
    if (id >= 10 && id < ${HALO_ID} && (i == id - 10 || i == id - 9)) focus = max(focus, uFocus[i] * 0.8);
  }
  focus *= net;
  float pulse = isHalo ? 0.0 : exp(-pow((aMeta.z - uWave) * 2.4, 2.0)) * formed * net;
  float node = aMeta.y * net;
  float dim = 1.0 - uAnyFocus * net * 0.6 * (1.0 - focus);

  gl_PointSize = uPointPx * persp * col.w * (1.0 + heat * 0.8 + focus * 0.3 + pulse * (0.5 + node * 0.5));
  vec3 base = mix(vec3(0.4, 0.39, 0.37), col.rgb, formed) * (0.85 + focus * 0.45);
  vec3 lit = mix(base, vec3(1.0, 0.55, 0.28), pulse * 0.85);
  vec3 hot = mix(vec3(1.0, 0.38, 0.12), vec3(1.0, 0.88, 0.7), heat * heat);
  vColor = mix(lit, hot, smoothstep(0.1, 0.85, heat));
  float depthFade = clamp(1.25 - (zc - uCamZ) * 0.35, 0.2, 1.0);
  float a = mix(0.26, 0.42 - node * 0.1, formed) * (1.0 + pulse * 0.9);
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

/** Maps a label's alignment to the CSS translate applied after positioning. */
function alignTransform(align: string | undefined): string {
  switch (align) {
    case 'center':
      return 'translate(-50%, -50%)';
    case 'above':
      return 'translate(-50%, -100%)';
    case 'left-top':
      return 'translate(0, -100%)';
    case 'right-top':
      return 'translate(-100%, -100%)';
    default:
      return 'translate(-50%, 0)';
  }
}

export function createLatentField(config: LatentFieldConfig): LatentField {
  const { canvas, count, reducedMotion, layers, tokens, labels, layout, onFocus, onContextLost } = config;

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
  const net = buildNetwork(count, layers, rand);
  const { noise, meta, delay, seed, layerX } = net;
  const K = Math.min(layers.length, MAX_LAYERS);

  // Scenes per stage; the outro reuses the hero network. Others build lazily.
  const shapes: (Shape | null)[] = [net.shape, null, null, null, null, null, net.shape];
  let tokenOwner: Int16Array | null = null;
  const sceneRand = mulberry32(77031);
  const ensureShape = (k: number): Shape => {
    const existing = shapes[k];
    if (existing) return existing;
    let built: Shape;
    switch (k) {
      case 1: {
        const t = buildTokens(count, tokens, sceneRand);
        tokenOwner = t.owner;
        built = t.shape;
        break;
      }
      case 2:
        ensureShape(1);
        built = buildClusters(count, tokens, tokenOwner ?? new Int16Array(count).fill(-1), sceneRand);
        break;
      case 3:
        built = buildFish(count, sceneRand);
        break;
      case 4:
        built = buildBars(count, sceneRand);
        break;
      case 5:
        built = buildFlow(count, sceneRand);
        break;
      default:
        built = net.shape;
    }
    shapes[k] = built;
    return built;
  };

  const pos = new Float32Array(noise);
  const vel = new Float32Array(count * 3);
  const heat = new Float32Array(count);
  const dynData = new Float32Array(count * 6);
  const tmpA = new Float32Array(3);
  const tmpB = new Float32Array(3);

  const metaBuf = gl.createBuffer();
  const colABuf = gl.createBuffer();
  const colBBuf = gl.createBuffer();
  const dynBuf = gl.createBuffer();

  gl.bindBuffer(gl.ARRAY_BUFFER, metaBuf);
  gl.bufferData(gl.ARRAY_BUFFER, meta, gl.STATIC_DRAW);
  const aMeta = gl.getAttribLocation(program, 'aMeta');
  gl.enableVertexAttribArray(aMeta);
  gl.vertexAttribPointer(aMeta, 3, gl.FLOAT, false, 12, 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, colABuf);
  gl.bufferData(gl.ARRAY_BUFFER, net.shape.col, gl.DYNAMIC_DRAW);
  const aColA = gl.getAttribLocation(program, 'aColA');
  gl.enableVertexAttribArray(aColA);
  gl.vertexAttribPointer(aColA, 4, gl.FLOAT, false, 16, 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, colBBuf);
  gl.bufferData(gl.ARRAY_BUFFER, net.shape.col, gl.DYNAMIC_DRAW);
  const aColB = gl.getAttribLocation(program, 'aColB');
  gl.enableVertexAttribArray(aColB);
  gl.vertexAttribPointer(aColB, 4, gl.FLOAT, false, 16, 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
  gl.bufferData(gl.ARRAY_BUFFER, dynData, gl.DYNAMIC_DRAW);
  const aDyn = gl.getAttribLocation(program, 'aDyn');
  const aMix = gl.getAttribLocation(program, 'aMix');
  gl.enableVertexAttribArray(aDyn);
  gl.vertexAttribPointer(aDyn, 4, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(aMix);
  gl.vertexAttribPointer(aMix, 2, gl.FLOAT, false, 24, 16);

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
    netA: gl.getUniformLocation(program, 'uNetA'),
    netB: gl.getUniformLocation(program, 'uNetB'),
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
  let scaleNow = 1;
  let aspect = 1;

  let pointerX = 0;
  let pointerY = 0;
  let pointerInside = false;
  let pointerKind: 'mouse' | 'touch' = 'mouse';
  let lastPointerModel: [number, number] | null = null;
  let pendingBurst: [number, number] | null = null;
  let yaw = 0;
  let pitch = 0;
  let stageTarget = 0;
  let stageSmooth = 0;
  let stageSeeded = false;
  let pairA = -1;
  let pairB = -1;
  const focus = new Float32Array(MAX_LAYERS);
  let focused = -1;
  let anyFocus = 0;

  let elapsed = reducedMotion ? 30 : 0;
  let clock = reducedMotion ? 4 : 0;
  let prevClock = clock;
  let last = 0;
  let raf = 0;
  let active = true;
  let destroyed = false;
  const rot = new Float32Array(9);

  const aligns = labels.map((l) => alignTransform(l.el.dataset.align));
  const layerLabels = labels.filter((l) => l.layer !== undefined);
  const labelScreen = new Float32Array(K * 2);
  const layerScreen = new Float32Array(K * 2);
  const labelW = new Float32Array(K);
  // Once hero labels would touch at any point of the sway, they alternate rows until the next resize.
  let labelsCrowded = false;
  let staggerPx = 0;
  const measureLabels = () => {
    for (const l of layerLabels) if (l.layer! < K) labelW[l.layer!] = l.el.offsetWidth;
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
    scaleNow = scale;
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
    return [(ox + t * rx) / scaleNow, (oy + t * ry) / scaleNow];
  };

  const project = (x: number, y: number, z: number): [number, number, number] => {
    const px = (rot[0] * x + rot[3] * y + rot[6] * z) * scaleNow;
    const py = (rot[1] * x + rot[4] * y + rot[7] * z) * scaleNow;
    const pz = (rot[2] * x + rot[5] * y + rot[8] * z) * scaleNow;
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
    prevClock = clock;
    if (!reducedMotion) {
      const wall = Math.min(rawDt, 0.25);
      elapsed += wall;
      clock += wall;
    }

    // Journey position and the pair of scenes it sits between.
    const sMax = STAGE_COUNT - 1;
    if (reducedMotion) stageSmooth = Math.round(stageTarget);
    else stageSmooth += (stageTarget - stageSmooth) * Math.min(1, 0.14 * steps);
    const s = Math.min(sMax, Math.max(0, stageSmooth));
    const a = Math.min(sMax, Math.floor(s));
    const b = Math.min(sMax, a + 1);
    // Each scene holds while its chapter text is near the centre, then morphs.
    const blend = a === b || reducedMotion ? 0 : smoothstep(0.28, 0.72, s - a);
    const A = ensureShape(a);
    const B = ensureShape(b);
    if (a !== pairA || b !== pairB) {
      pairA = a;
      pairB = b;
      gl.bindBuffer(gl.ARRAY_BUFFER, colABuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, A.col);
      gl.bindBuffer(gl.ARRAY_BUFFER, colBBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, B.col);
      gl.uniform1f(u.netA, A.network ? 1 : 0);
      gl.uniform1f(u.netB, B.network ? 1 : 0);
    }
    const wA = 1 - blend;
    const wB = blend;
    const netness = (A.network ? wA : 0) + (B.network ? wB : 0);
    const arcG = Math.sin(Math.PI * blend);

    // Slow orbit plus pointer parallax; calmer for text and charts.
    const orbit = 0.1 + 0.22 * netness;
    let yawTarget = Math.sin(clock * 0.16) * orbit;
    let pitchTarget = 0.04 + 0.08 * netness + Math.sin(clock * 0.11) * (0.02 + 0.04 * netness);
    const rect = canvas.getBoundingClientRect();
    let pnx = 0;
    let pny = 0;
    if (pointerInside) {
      pnx = ((pointerX - rect.left) / rect.width) * 2 - 1;
      pny = 1 - ((pointerY - rect.top) / rect.height) * 2;
    }
    if (pointerInside && pointerKind === 'mouse' && !reducedMotion) {
      const par = 0.45 + 0.55 * netness;
      yawTarget += Math.max(-0.35, Math.min(0.35, (pnx - lay.cx) * 0.4)) * par;
      pitchTarget += Math.max(-0.2, Math.min(0.2, -(pny - lay.cy) * 0.22)) * par;
    }
    const ease = Math.min(1, 0.04 * steps);
    yaw += (yawTarget - yaw) * ease;
    pitch += (pitchTarget - pitch) * ease;
    setRotation();

    // A small camera push while travelling between scenes.
    scaleNow = scale * (1 + 0.16 * arcG);

    // Hero layer labels sit under each column; hover focus picks the nearest column.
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
    const nextFocus = nearestD < unitPx * LAYER_GAP * 0.5 && elapsed > 2.6 && s < 0.2 ? nearest : -1;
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

    let burstX = 0;
    let burstY = 0;
    let burst = false;
    if (pendingBurst) {
      burstX = pendingBurst[0];
      burstY = pendingBurst[1];
      burst = true;
      pendingBurst = null;
    }

    const k = 0.035 * steps;
    const damp = Math.pow(0.89, steps);
    const heatDecay = Math.pow(0.94, steps);
    const fade = reducedMotion ? 1 : smoothstep(0, 1.0, elapsed);
    const drift = clock * 0.6;
    const aFlow = Boolean(A.flow);
    const bFlow = Boolean(B.flow);
    const Apos = A.pos;
    const Bpos = B.pos;

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      const raw = (elapsed - 0.6 - delay[i] * 1.05) / 1.6;
      const m = reducedMotion ? 1 : easeInOutCubic(Math.min(1, Math.max(0, raw)));
      const t = blend === 0 ? 0 : easeInOutCubic(Math.min(1, Math.max(0, blend * 1.6 - delay[i] * 0.6)));

      let ax: number;
      let ay: number;
      let az: number;
      if (aFlow) {
        flowPoint(A, i, clock, tmpA);
        ax = tmpA[0];
        ay = tmpA[1];
        az = tmpA[2];
      } else {
        ax = Apos[i3];
        ay = Apos[i3 + 1];
        az = Apos[i3 + 2];
      }
      let tx = ax;
      let ty = ay;
      let tz = az;
      if (t > 0) {
        let bx: number;
        let by: number;
        let bz: number;
        if (bFlow) {
          flowPoint(B, i, clock, tmpB);
          bx = tmpB[0];
          by = tmpB[1];
          bz = tmpB[2];
        } else {
          bx = Bpos[i3];
          by = Bpos[i3 + 1];
          bz = Bpos[i3 + 2];
        }
        tx += (bx - ax) * t;
        ty += (by - ay) * t;
        tz += (bz - az) * t;
        // Travel along an arc through the cloud, partly towards the viewer.
        const arc = Math.sin(Math.PI * t) * 0.3;
        tx += noise[i3] * arc * 0.6;
        ty += noise[i3 + 1] * arc * 0.6;
        tz += noise[i3 + 2] * arc * 0.6 + arc * (seed[i] - 0.3) * 1.2;
      }

      // Intro: everything first condenses out of the noise cloud.
      const nx0 = noise[i3];
      const ny0 = noise[i3 + 1];
      const nz0 = noise[i3 + 2];
      tx = nx0 + (tx - nx0) * m;
      ty = ny0 + (ty - ny0) * m;
      tz = nz0 + (tz - nz0) * m;

      // Gentle Brownian shimmer so every scene feels alive.
      const ph = seed[i] * 40;
      const amp = 0.003 + (1 - m) * 0.03;
      tx += Math.sin(drift + ph) * amp;
      ty += Math.cos(drift * 0.9 + ph * 1.3) * amp;
      tz += Math.sin(drift * 1.1 + ph * 0.7) * amp;

      const o = i * 6;
      if (reducedMotion) {
        dynData[o] = tx;
        dynData[o + 1] = ty;
        dynData[o + 2] = tz;
        dynData[o + 3] = 0;
        dynData[o + 4] = 1;
        dynData[o + 5] = 0;
        continue;
      }

      // Flow packets wrap from one end of their lane to the other: jump, don't fly.
      if ((aFlow && t < 0.05 && flowWrapped(A, i, prevClock, clock)) || (bFlow && t > 0.95 && flowWrapped(B, i, prevClock, clock))) {
        pos[i3] = tx;
        pos[i3 + 1] = ty;
        pos[i3 + 2] = tz;
        vel[i3] = 0;
        vel[i3 + 1] = 0;
        vel[i3 + 2] = 0;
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
        const dx = pos[i3] - burstX;
        const dy = pos[i3 + 1] - burstY;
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

      // Packets in the request stream move on purpose: keep them cool.
      const flowW = (aFlow ? 1 - t : 0) + (bFlow ? t : 0);
      const speed = Math.abs(vx) + Math.abs(vy) + Math.abs(vz);
      const h = Math.max(heat[i] * heatDecay, Math.min(1, speed * 14 * (1 - 0.85 * flowW)));
      heat[i] = h;

      dynData[o] = pos[i3];
      dynData[o + 1] = pos[i3 + 1];
      dynData[o + 2] = pos[i3 + 2];
      dynData[o + 3] = h;
      dynData[o + 4] = m * (1 - 0.55 * Math.sin(Math.PI * t));
      dynData[o + 5] = t;
    }

    // Labels: each follows its anchor in whichever of its scenes is showing.
    const intro = reducedMotion ? 1 : smoothstep(1.8, 2.8, elapsed);
    if (!labelsCrowded && netness > 0.5) {
      // Scale today's gaps to the widest yaw the sway reaches, so the decision is made once.
      const worst = Math.cos(0.42) / Math.max(0.5, Math.cos(yaw));
      for (let l = 0; l + 1 < K; l += 1) {
        const gap = Math.abs(labelScreen[(l + 1) * 2] - labelScreen[l * 2]) * worst;
        if (gap < (labelW[l] + labelW[l + 1]) / 2 + 10) labelsCrowded = true;
      }
    }
    const staggerTarget = labelsCrowded ? 18 : 0;
    staggerPx = reducedMotion ? staggerTarget : staggerPx + (staggerTarget - staggerPx) * Math.min(1, 0.12 * steps);

    for (let j = 0; j < labels.length; j += 1) {
      const label = labels[j];
      let weight = 0;
      let stage = -1;
      for (const st of label.stages) {
        const w = st === a ? wA + (a === b ? wB : 0) : st === b ? wB : 0;
        if (w > weight) {
          weight = w;
          stage = st;
        }
      }
      const anchor = stage >= 0 ? shapes[stage]?.anchors[label.anchor] : undefined;
      if (!anchor || weight < 0.01) {
        if (label.el.style.opacity !== '0') label.el.style.opacity = '0';
        continue;
      }
      let o = smoothstep(0.55, 0.95, weight) * intro;
      let sx: number;
      let sy: number;
      if (label.layer !== undefined && label.layer < K) {
        const l = label.layer;
        if (anyFocus > 0.02) o *= 0.45 + 0.55 * focus[l];
        sx = labelScreen[l * 2];
        sy = labelScreen[l * 2 + 1] + (l % 2 === 1 ? staggerPx : 0);
      } else {
        [sx, sy] = project(anchor[0], anchor[1], anchor[2]);
      }
      label.el.style.opacity = o.toFixed(3);
      label.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) ${aligns[j]}`;
    }

    gl.uniformMatrix3fv(u.rot, false, rot);
    gl.uniform1f(u.scale, scaleNow);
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

  // Build the remaining scenes one at a time once the web fonts are in,
  // so the hero's first frames stay smooth.
  const timers: number[] = [];
  const buildLater = (k: number) => {
    if (destroyed || k >= STAGE_COUNT - 1) return;
    ensureShape(k);
    timers.push(window.setTimeout(() => buildLater(k + 1), 140));
  };
  const fontsReady = document.fonts?.ready ?? Promise.resolve();
  fontsReady.then(() => {
    if (destroyed) return;
    measureLabels();
    timers.push(window.setTimeout(() => buildLater(1), 900));
  });

  setRotation();
  resize();
  if (!reducedMotion) raf = requestAnimationFrame(frame);

  return {
    count,
    setStage(stage: number) {
      const next = Math.min(STAGE_COUNT - 1, Math.max(0, stage));
      if (!stageSeeded) {
        // Arriving mid-page: start in place instead of flying through every scene.
        stageSmooth = next;
        stageSeeded = true;
      }
      const changed = Math.round(next) !== Math.round(stageTarget);
      stageTarget = next;
      if (reducedMotion && changed && !destroyed) frame(performance.now());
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
      timers.forEach((id) => window.clearTimeout(id));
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
      gl.deleteBuffer(metaBuf);
      gl.deleteBuffer(colABuf);
      gl.deleteBuffer(colBBuf);
      gl.deleteBuffer(dynBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
