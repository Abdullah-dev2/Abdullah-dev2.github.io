/**
 * Explorable hero network: one WebGL 1 particle system, many scenes.
 *
 * Points condense out of noise into a five-layer network whose layers are a
 * real build pipeline (data → embeddings → models → evaluation → production).
 * When the visitor opens a layer, the same points rebuild into that layer's
 * scene (see scenes.ts): bilingual words, meaning clusters, the SeaZera fish,
 * bars drawn to scale and a live request stream. The visitor sets the pace.
 *
 * - 10,000 particles on desktop (6,000 on <= 4 cores / <= 4 GB, fewer on
 *   narrow screens); powerPreference 'low-power'; DPR clamped at 2
 * - cached canvas rect, pauses off-screen and when the tab is hidden
 * - frame governor: halves the draw count if mean frame time > 22 ms over
 *   90 frames, then freezes on static frames if still slow. Every scene is
 *   shuffled with one permutation, so any prefix is a uniform sample.
 * - signal pulses: an ambient sweep, `fire()` for a question travelling
 *   through the layers, `ping()` for each keystroke into the input layer
 * - pointer: parallax, a gentle swirl, click a column to open it, click empty
 *   space to burst the points
 * - name: the points can first assemble into the visitor-facing DOM name (same
 *   pixels, sampled from the real font), then `setMorph()` carries them from
 *   the name into the network as the page scrolls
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
  makePermutation,
  mulberry32,
  permuteArray,
  permuteShape,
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

/** A DOM label pinned to a named anchor of one or more scenes. */
export interface SceneLabel {
  el: HTMLElement;
  scenes: number[];
  anchor: string;
  /** Network column index: the label dims when another column is focused. */
  layer?: number;
}

/** One rendered line of the DOM name, in canvas-relative CSS px. */
export interface NameLine {
  text: string;
  /** Left edge and line box (top, height) of the rendered line. */
  left: number;
  top: number;
  height: number;
  /** CSS font shorthand, e.g. '800 190px "Bricolage Grotesque Variable"'. */
  font: string;
  /** Letter spacing in CSS px. */
  letterSpacing: number;
}

export interface LatentFieldConfig {
  canvas: HTMLCanvasElement;
  count?: number;
  reducedMotion: boolean;
  layers: NetworkLayer[];
  tokens: Token[];
  labels?: SceneLabel[];
  layout: (cssWidth: number, cssHeight: number) => LatentLayout;
  /** Column under the pointer while the network is showing (-1 = none). */
  onFocus?: (layer: number) => void;
  /** A network column was clicked or tapped. */
  onSelect?: (layer: number) => void;
  /** The particles were clicked or tapped anywhere else (not on text). */
  onAdvance?: () => void;
  /** Intro formation progress, 0..1; called until it reaches 1. */
  onIntro?: (progress: number) => void;
  /** Measures the DOM name the points first assemble into (omit: no name). */
  name?: () => NameLine[] | null;
  /** The particle name is built (true) or could not be (false). */
  onNameReady?: (built: boolean) => void;
  onContextLost?: () => void;
}

export interface LatentField {
  readonly count: number;
  /** 0 = network, 1..5 = the scene for pipeline layer (scene - 1). */
  setScene(scene: number): void;
  /** Highlights one network column (-1 clears). */
  setFocus(layer: number): void;
  /** Sends one bright signal through the network, input to output. */
  fire(): void;
  /** Flickers the input layer (one keystroke). */
  ping(): void;
  /** A brighter signal and a soft burst from the centre. */
  celebrate(): void;
  /** 0 = the name, 1 = the network and its scenes (driven by scroll). */
  setMorph(value: number): void;
  /** Asks `layout` again and glides the scenes to the new place. */
  relayout(): void;
  destroy(): void;
}

/** Network + one scene per pipeline layer. */
export const SCENE_COUNT = 6;

const FOV = (32 * Math.PI) / 180;
const CAM_Z = 4.2;
const MAX_LAYERS = 6;
const GOVERNOR_WINDOW = 90;
const GOVERNOR_LIMIT_MS = 22;
const TRANSITION_S = 1.9;
const FIRE_S = 1.5;

export function pickParticleCount(): number {
  if (typeof navigator === 'undefined') return 10000;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  let n = cores <= 4 || memory <= 4 ? 6000 : 10000;
  const width = typeof window === 'undefined' ? 1440 : window.innerWidth;
  if (width < 768) n = Math.min(n, 6000);
  else if (width < 1024) n = Math.min(n, 7000);
  return n;
}

const VERT = `
attribute vec4 aDyn;
attribute vec3 aMix;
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
uniform float uGain;
uniform float uPing;
uniform float uFocus[${MAX_LAYERS}];
uniform float uAnyFocus;
uniform float uNetA;
uniform float uNetB;
uniform vec4 uNameCol;
uniform float uNameSize;
uniform float uNameAlpha;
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
  float named = aMix.z;
  vec4 col = mix(mix(aColA, aColB, t), uNameCol, named);
  float net = mix(uNetA, uNetB, t) * (1.0 - named);

  // aMeta.x: layer id (nodes 0..5), 10 + source layer (edges), ${HALO_ID} (halo)
  // aMeta.y: 1 for nodes; aMeta.z: position along the network (for the pulse)
  int id = int(aMeta.x + 0.5);
  bool isHalo = id >= ${HALO_ID};
  float focus = 0.0;
  for (int i = 0; i < ${MAX_LAYERS}; i++) {
    if (id < 10 && i == id) focus = uFocus[i];
    if (id >= 10 && id < ${HALO_ID} && (i == id - 10 || i == id - 9)) focus = max(focus, uFocus[i] * 0.8);
  }
  focus *= net;
  float pulse = isHalo ? 0.0 : exp(-pow((aMeta.z - uWave) * 2.4, 2.0)) * formed * net * uGain;
  float ping = (id == 0 ? uPing : (id == 10 ? uPing * 0.45 : 0.0)) * net;
  float node = aMeta.y * net;
  float dim = 1.0 - uAnyFocus * net * 0.6 * (1.0 - focus);

  gl_PointSize = uPointPx * persp * col.w * mix(1.0, uNameSize, named) * (1.0 + heat * 0.8 + focus * 0.32 + ping * 0.5 + pulse * (0.5 + node * 0.5));
  vec3 base = mix(vec3(0.4, 0.39, 0.37), col.rgb, formed) * (0.86 + focus * 0.46 + ping * 0.7);
  vec3 lit = mix(base, vec3(1.0, 0.55, 0.28), min(1.0, pulse * 0.85));
  vec3 hot = mix(vec3(1.0, 0.38, 0.12), vec3(1.0, 0.88, 0.7), heat * heat);
  vColor = mix(lit, hot, smoothstep(0.1, 0.85, heat));
  float depthFade = clamp(1.25 - (zc - uCamZ) * 0.35, 0.2, 1.0);
  float a = mix(0.27, 0.45 - node * 0.08, formed) * (1.0 + min(1.6, pulse) * 0.9 + ping * 0.8);
  vAlpha = uFade * dim * depthFade * a * mix(1.0, uNameAlpha, named);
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

/** Maps a label's data-align to the CSS translate applied after positioning. */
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

const INTERACTIVE = 'a, button, input, label, textarea, select, [data-panel]';
/** Clicks on reading text scatter the points but do not move on. */
const TEXTY = 'p, h2, h3, dl, li';

export function createLatentField(config: LatentFieldConfig): LatentField {
  const { canvas, reducedMotion, layers, tokens, layout, onFocus, onSelect, onAdvance, onIntro, onNameReady, onContextLost } =
    config;
  const labels = config.labels ?? [];
  const count = config.count ?? pickParticleCount();

  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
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
  const perm = makePermutation(count, mulberry32(4242));
  const built = buildNetwork(count, layers, rand);
  built.shape.network = true;
  const netShape = permuteShape(built.shape, perm);
  const noise = permuteArray(built.noise, perm, 3);
  const meta = permuteArray(built.meta, perm, 3);
  const delay = permuteArray(built.delay, perm, 1);
  const seed = permuteArray(built.seed, perm, 1);
  const { layerX } = built;
  const K = Math.min(layers.length, MAX_LAYERS);

  // Scene 0 is the network; the rest build lazily (text needs fonts).
  const shapes: (Shape | null)[] = [netShape, null, null, null, null, null];
  let tokenOwner: Int16Array | null = null;
  const sceneRand = mulberry32(77031);
  const ensureShape = (k: number): Shape => {
    const existing = shapes[k];
    if (existing) return existing;
    let shape: Shape;
    switch (k) {
      case 1: {
        const t = buildTokens(count, tokens, sceneRand);
        tokenOwner = permuteArray(t.owner, perm, 1);
        shape = permuteShape(t.shape, perm);
        break;
      }
      case 2:
        ensureShape(1);
        // Built from the already-permuted owners, so it needs no permutation.
        shape = buildClusters(count, tokens, tokenOwner ?? new Int16Array(count).fill(-1), sceneRand);
        break;
      case 3:
        shape = permuteShape(buildFish(count, sceneRand), perm);
        break;
      case 4:
        shape = permuteShape(buildBars(count, sceneRand), perm);
        break;
      case 5:
        shape = permuteShape(buildFlow(count, sceneRand), perm);
        break;
      default:
        shape = netShape;
    }
    shapes[k] = shape;
    return shape;
  };

  let activeCount = count;
  const pos = new Float32Array(noise);
  const vel = new Float32Array(count * 3);
  const heat = new Float32Array(count);
  const dynData = new Float32Array(count * 7);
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
  gl.bufferData(gl.ARRAY_BUFFER, netShape.col, gl.DYNAMIC_DRAW);
  const aColA = gl.getAttribLocation(program, 'aColA');
  gl.enableVertexAttribArray(aColA);
  gl.vertexAttribPointer(aColA, 4, gl.FLOAT, false, 16, 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, colBBuf);
  gl.bufferData(gl.ARRAY_BUFFER, netShape.col, gl.DYNAMIC_DRAW);
  const aColB = gl.getAttribLocation(program, 'aColB');
  gl.enableVertexAttribArray(aColB);
  gl.vertexAttribPointer(aColB, 4, gl.FLOAT, false, 16, 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
  gl.bufferData(gl.ARRAY_BUFFER, dynData, gl.DYNAMIC_DRAW);
  const aDyn = gl.getAttribLocation(program, 'aDyn');
  const aMix = gl.getAttribLocation(program, 'aMix');
  gl.enableVertexAttribArray(aDyn);
  gl.vertexAttribPointer(aDyn, 4, gl.FLOAT, false, 28, 0);
  gl.enableVertexAttribArray(aMix);
  gl.vertexAttribPointer(aMix, 3, gl.FLOAT, false, 28, 16);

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
    gain: gl.getUniformLocation(program, 'uGain'),
    ping: gl.getUniformLocation(program, 'uPing'),
    focus: gl.getUniformLocation(program, 'uFocus'),
    anyFocus: gl.getUniformLocation(program, 'uAnyFocus'),
    netA: gl.getUniformLocation(program, 'uNetA'),
    netB: gl.getUniformLocation(program, 'uNetB'),
    nameCol: gl.getUniformLocation(program, 'uNameCol'),
    nameSize: gl.getUniformLocation(program, 'uNameSize'),
    nameAlpha: gl.getUniformLocation(program, 'uNameAlpha'),
  };

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  // Additive: dense cores bloom, sparse filaments stay delicate.
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);
  gl.uniform1f(u.netA, 1);
  gl.uniform1f(u.netB, 1);
  // Warm paper white, the site's foreground colour.
  gl.uniform4f(u.nameCol, 0.93, 0.9, 0.86, 1);
  gl.uniform1f(u.nameSize, 1);
  gl.uniform1f(u.nameAlpha, 1);

  const f = 1 / Math.tan(FOV / 2);

  let rectLeft = 0;
  let rectTop = 0;
  let cssW = 1;
  let cssH = 1;
  let dpr = 1;
  let aspect = 1;
  let lay: LatentLayout = { cx: 0, cy: 0, height: 1.4 };
  let layTarget: LatentLayout = lay;
  let pointPx = 1;
  let nameFontPx = 0;
  let scale = 1;
  let scaleNow = 1;

  let pointerX = 0;
  let pointerY = 0;
  let pointerInside = false;
  let pointerKind: 'mouse' | 'touch' = 'mouse';
  let lastPointerModel: [number, number] | null = null;
  let pendingBurst: [number, number, number] | null = null;
  let yaw = 0;
  let pitch = 0.1;

  // Scene transition: A → B while blend runs 0..1; A === B when settled.
  let sceneA = 0;
  let sceneB = 0;
  let blend = 0;

  // Name → network morph. Without a name source the network shows at once.
  const hasName = typeof config.name === 'function';
  let namePos: Float32Array | null = null;
  const nameDelay = new Float32Array(count);
  let morph = hasName ? 0 : 1;
  let morphTarget = morph;
  let introStarted = !hasName;

  const focus = new Float32Array(MAX_LAYERS);
  let externalFocus = -1;
  let hoverFocus = -1;
  let reportedFocus = -1;
  let anyFocus = 0;

  let fireAt = -99;
  let fireGain = 0;
  let pingLevel = 0;

  let elapsed = reducedMotion ? 30 : 0;
  let clock = reducedMotion ? 4 : 0;
  let prevClock = clock;
  let introDone = false;
  let last = 0;
  let raf = 0;
  let visible = true;
  let pageVisible = typeof document === 'undefined' ? true : document.visibilityState !== 'hidden';
  let frozen = false;
  let destroyed = false;

  let govFrames = 0;
  let govSumMs = 0;
  let govHalved = false;

  const rot = new Float32Array(9);
  const aligns = labels.map((l) => alignTransform(l.el.dataset.align));
  const colScreen = new Float32Array(K * 2);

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

  const syncRect = () => {
    const rect = canvas.getBoundingClientRect();
    rectLeft = rect.left;
    rectTop = rect.top;
    cssW = Math.max(1, rect.width);
    cssH = Math.max(1, rect.height);
  };

  const instant = () => reducedMotion || frozen;

  const uploadPair = () => {
    const A = ensureShape(sceneA);
    const B = ensureShape(sceneB);
    gl.bindBuffer(gl.ARRAY_BUFFER, colABuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, A.col);
    gl.bindBuffer(gl.ARRAY_BUFFER, colBBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, B.col);
    gl.uniform1f(u.netA, A.network ? 1 : 0);
    gl.uniform1f(u.netB, B.network ? 1 : 0);
  };

  /** Scale, point size and offset for the current `lay`. */
  const applyLayout = () => {
    scale = (lay.height * CAM_Z) / (2 * f);
    const unitPx = (lay.height / 2) * cssH;
    pointPx = Math.max(1.8, unitPx * 0.0125) * dpr;
    gl.uniform1f(u.pointPx, pointPx);
    gl.uniform2f(u.offset, lay.cx, lay.cy);
    // Letters read best with points about 2.8% of the font size.
    if (nameFontPx > 0) {
      // Small names (phones) get fuller, brighter points so the letters read
      // as solid shapes rather than static.
      const namePx = Math.max(nameFontPx * 0.028, 3.2) * dpr;
      gl.uniform1f(u.nameSize, Math.min(2.4, Math.max(0.6, namePx / pointPx)));
      gl.uniform1f(u.nameAlpha, nameFontPx < 120 ? 1.35 : 1);
    }
  };

  const resize = () => {
    syncRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(cssW * dpr);
    const h = Math.round(cssH * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    layTarget = layout(cssW, cssH);
    lay = { ...layTarget };
    aspect = cssW / cssH;
    applyLayout();
    scaleNow = scale;
    gl.uniform1f(u.scale, scale);
    gl.uniform1f(u.camZ, CAM_Z);
    gl.uniform1f(u.f, f);
    gl.uniform1f(u.aspect, aspect);
    if (namePos) buildName();
    if (instant()) renderFrame(performance.now(), true);
  };

  /**
   * Draws the DOM name's lines into an offscreen canvas with the same font,
   * size and position, then drops each point on a random inked pixel and
   * maps it back through the projection onto the z = 0 plane.
   */
  const nameCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  const buildName = (): boolean => {
    const lines = config.name?.();
    const ctx = nameCanvas?.getContext('2d', { willReadFrequently: true });
    if (!lines || lines.length === 0 || !nameCanvas || !ctx) return false;
    const spaced = typeof (ctx as { letterSpacing?: unknown }).letterSpacing === 'string';
    const setFont = (line: NameLine) => {
      ctx.font = line.font;
      if (spaced) ctx.letterSpacing = `${line.letterSpacing}px`;
    };
    const widthOf = (line: NameLine) => {
      setFont(line);
      const w = ctx.measureText(line.text).width;
      return spaced ? w : w + line.letterSpacing * Math.max(0, line.text.length - 1);
    };
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const line of lines) {
      x0 = Math.min(x0, line.left);
      y0 = Math.min(y0, line.top);
      x1 = Math.max(x1, line.left + widthOf(line));
      y1 = Math.max(y1, line.top + line.height);
    }
    const pad = 8;
    x0 = Math.floor(x0 - pad);
    y0 = Math.floor(y0 - pad);
    const w = Math.ceil(x1 + pad - x0);
    const h = Math.ceil(y1 + pad - y0);
    if (w < 8 || h < 8 || w * h > 4_000_000) return false;
    nameCanvas.width = w;
    nameCanvas.height = h;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'alphabetic';
    for (const line of lines) {
      setFont(line);
      const m = ctx.measureText(line.text);
      const size = parseFloat(/(\d+(?:\.\d+)?)px/.exec(line.font)?.[1] ?? '16');
      const ascent = m.fontBoundingBoxAscent ?? size * 0.92;
      const descent = m.fontBoundingBoxDescent ?? size * 0.24;
      // CSS centres the font's content box in the line box (half-leading).
      const baseline = line.top + (line.height - (ascent + descent)) / 2 + ascent - y0;
      if (spaced) {
        ctx.fillText(line.text, line.left - x0, baseline);
      } else {
        let x = line.left - x0;
        for (const ch of line.text) {
          ctx.fillText(ch, x, baseline);
          x += ctx.measureText(ch).width + line.letterSpacing;
        }
      }
    }
    const data = ctx.getImageData(0, 0, w, h).data;
    const ink = new Int32Array(w * h);
    let n = 0;
    for (let p = 0, q = 3; p < w * h; p += 1, q += 4) {
      if (data[q] > 128) ink[n++] = p;
    }
    if (n < 64) return false;
    nameFontPx = parseFloat(/(\d+(?:\.\d+)?)px/.exec(lines[0].font)?.[1] ?? '0');
    applyLayout();

    const out = namePos ?? new Float32Array(count * 3);
    const r = mulberry32(9091);
    const unit = CAM_Z / (f * scale);
    const spanX = Math.max(1, x1 - x0);
    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      let px: number;
      let py: number;
      let z: number;
      if (r() < 0.015) {
        // A few specks in the depth behind, so the screen never feels dead.
        px = r() * cssW;
        py = r() * cssH;
        z = -0.6 - r() * 1.2;
      } else {
        const idx = ink[Math.floor(r() * n)];
        px = x0 + (idx % w) + r();
        py = y0 + Math.floor(idx / w) + r();
        z = (r() - 0.5) * 0.015;
      }
      const ndx = (px / cssW) * 2 - 1;
      const ndy = 1 - (py / cssH) * 2;
      out[i3] = (ndx - lay.cx) * aspect * unit;
      out[i3 + 1] = (ndy - lay.cy) * unit;
      out[i3 + 2] = z;
      // Letters peel away left to right.
      nameDelay[i] = Math.min(1, Math.max(0, (px - x0) / spanX)) * 0.72 + r() * 0.28;
    }
    namePos = out;
    return true;
  };

  /** Pointer (client px) → model-space point on the z = 0 plane. */
  const pointerToModel = (clientX: number, clientY: number): [number, number] | null => {
    const nx = ((clientX - rectLeft) / cssW) * 2 - 1 - lay.cx;
    const ny = 1 - ((clientY - rectTop) / cssH) * 2 - lay.cy;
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

  const project = (x: number, y: number, z: number): [number, number] => {
    const px = (rot[0] * x + rot[3] * y + rot[6] * z) * scaleNow;
    const py = (rot[1] * x + rot[4] * y + rot[7] * z) * scaleNow;
    const pz = (rot[2] * x + rot[5] * y + rot[8] * z) * scaleNow;
    const zc = Math.max(CAM_Z - pz, 0.1);
    const ndx = (px * f) / (aspect * zc) + lay.cx;
    const ndy = (py * f) / zc + lay.cy;
    return [((ndx + 1) / 2) * cssW, ((1 - ndy) / 2) * cssH];
  };

  const settledNetwork = () => sceneA === 0 && sceneB === 0;

  /** Network column under a client point, or -1. Uses last frame's projection. */
  const columnAt = (clientX: number, clientY: number): number => {
    if (!settledNetwork() || elapsed < 1.6 || morph < 0.98) return -1;
    const unitPx = (lay.height / 2) * cssH;
    let nearest = -1;
    let nearestD = Infinity;
    for (let l = 0; l < K; l += 1) {
      const dx = Math.abs(clientX - rectLeft - colScreen[l * 2]);
      const dy = Math.abs(clientY - rectTop - colScreen[l * 2 + 1]);
      if (dy < unitPx * 1.1 && dx < nearestD) {
        nearestD = dx;
        nearest = l;
      }
    }
    return nearestD < unitPx * LAYER_GAP * 0.5 ? nearest : -1;
  };

  const schedule = () => {
    if (destroyed || instant() || !visible || !pageVisible) return;
    if (raf === 0) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };

  const renderFrame = (now: number, singleShot = false) => {
    if (destroyed) return;
    const rawMs = last === 0 ? 16.67 : now - last;
    last = now;

    if (!singleShot && !reducedMotion && rawMs < 250) {
      govFrames += 1;
      govSumMs += rawMs;
      if (govFrames >= GOVERNOR_WINDOW) {
        const meanMs = govSumMs / govFrames;
        govFrames = 0;
        govSumMs = 0;
        if (meanMs > GOVERNOR_LIMIT_MS) {
          if (!govHalved) {
            govHalved = true;
            activeCount = Math.max(1500, Math.floor(activeCount / 2));
          } else {
            frozen = true;
          }
        }
      }
    }

    // Physics uses a clamped step; timelines use wall time so the intro and
    // transitions still finish on a slow or throttled device.
    const rawDt = rawMs / 1000;
    const dt = Math.min(rawDt, 0.05);
    const steps = dt * 60;
    const wall = Math.min(rawDt, 0.25);
    prevClock = clock;
    if (!instant() && introStarted) {
      elapsed += wall;
      clock += wall;
    }

    // Scroll drives the morph; ease towards it so a jumpy wheel still glides.
    if (!namePos) morph = morphTarget;
    else if (instant()) morph = morphTarget >= 0.5 ? 1 : 0;
    else {
      morph += (morphTarget - morph) * Math.min(1, 0.16 * steps);
      if (Math.abs(morphTarget - morph) < 0.0005) morph = morphTarget;
    }
    const nameG = namePos ? 1 - smoothstep(0, 0.6, morph) : 0;

    // Scene transition progress.
    if (sceneA !== sceneB) {
      blend = instant() ? 1 : blend + wall / TRANSITION_S;
      if (blend >= 1) {
        sceneA = sceneB;
        blend = 0;
        uploadPair();
      }
    }
    const A = ensureShape(sceneA);
    const B = ensureShape(sceneB);
    const moving = sceneA !== sceneB;
    const bl = moving ? blend : 0;
    const wA = moving ? 1 - bl : 1;
    const wB = moving ? bl : 0;
    const netness = (A.network ? wA : 0) + (B.network ? wB : 0);
    const arcG = Math.sin(Math.PI * bl);
    // Scatter, then form: the whole scene bursts outwards together, then
    // every point converges on its place in the next one.
    const scatter = moving ? Math.pow(Math.sin(Math.PI * Math.min(1, bl * 1.15)), 1.4) * 0.62 : 0;

    // Glide to a new layout (relayout), e.g. when a phone's panel opens.
    if (lay.cx !== layTarget.cx || lay.cy !== layTarget.cy || lay.height !== layTarget.height) {
      const le = instant() || singleShot ? 1 : Math.min(1, 0.08 * steps);
      lay.cx += (layTarget.cx - lay.cx) * le;
      lay.cy += (layTarget.cy - lay.cy) * le;
      lay.height += (layTarget.height - lay.height) * le;
      if (
        Math.abs(layTarget.cx - lay.cx) < 1e-4 &&
        Math.abs(layTarget.cy - lay.cy) < 1e-4 &&
        Math.abs(layTarget.height - lay.height) < 1e-4
      ) {
        lay = { ...layTarget };
      }
      applyLayout();
    }

    // Slow orbit plus pointer parallax; calmer for text and charts.
    const orbit = 0.1 + 0.16 * netness;
    let yawTarget = Math.sin(clock * 0.16) * orbit;
    let pitchTarget = 0.05 + 0.05 * netness + Math.sin(clock * 0.11) * (0.02 + 0.03 * netness);
    if (pointerInside && pointerKind === 'mouse' && !instant()) {
      const pnx = ((pointerX - rectLeft) / cssW) * 2 - 1;
      const pny = 1 - ((pointerY - rectTop) / cssH) * 2;
      const par = 0.45 + 0.55 * netness;
      yawTarget += Math.max(-0.28, Math.min(0.28, (pnx - lay.cx) * 0.34)) * par;
      pitchTarget += Math.max(-0.16, Math.min(0.16, -(pny - lay.cy) * 0.18)) * par;
    }
    // The name faces the viewer square on (it must line up with the DOM text
    // while they cross-fade); once formed it may tilt a little with the pointer.
    const calm = 1 - nameG * (introDone ? 0.8 : 1);
    yawTarget *= calm;
    pitchTarget *= calm;
    const ease = instant() || singleShot ? 1 : Math.min(1, 0.04 * steps);
    yaw += (yawTarget - yaw) * ease;
    pitch += (pitchTarget - pitch) * ease;
    setRotation();

    // A small camera push while travelling between scenes.
    scaleNow = scale * (1 + 0.14 * arcG + (namePos ? 0.06 * Math.sin(Math.PI * morph) : 0));

    for (let l = 0; l < K; l += 1) {
      const [cx, cy] = project(layerX[l], 0, 0);
      colScreen[l * 2] = cx;
      colScreen[l * 2 + 1] = cy;
    }
    hoverFocus = pointerInside && pointerKind === 'mouse' ? columnAt(pointerX, pointerY) : -1;
    canvas.style.cursor = hoverFocus >= 0 ? 'pointer' : '';
    if (hoverFocus !== reportedFocus) {
      reportedFocus = hoverFocus;
      onFocus?.(hoverFocus);
    }
    const effectiveFocus = externalFocus >= 0 ? externalFocus : hoverFocus;
    const fEase = instant() || singleShot ? 1 : Math.min(1, 0.12 * steps);
    for (let l = 0; l < MAX_LAYERS; l += 1) {
      focus[l] += ((l === effectiveFocus ? 1 : 0) - focus[l]) * fEase;
    }
    anyFocus += ((effectiveFocus >= 0 ? 1 : 0) - anyFocus) * fEase;

    // Signal: an ambient sweep every few seconds, or one bright fired pulse.
    let wave = -9;
    let gain = 1;
    const sinceFire = clock - fireAt;
    if (!instant()) {
      if (sinceFire >= 0 && sinceFire < FIRE_S) {
        wave = (sinceFire / FIRE_S) * (K + 1.6) - 1;
        gain = fireGain;
      } else if (elapsed > 2.2) {
        wave = (((elapsed - 2.2) * 1.45) % (K + 3.2)) - 1;
      }
    }
    pingLevel *= Math.pow(0.9, steps);

    // Pointer swirl in model space.
    let mx = 0;
    let my = 0;
    let force = 0;
    const radius = 0.24;
    if (pointerInside && !instant()) {
      const m = pointerToModel(pointerX, pointerY);
      if (m) {
        mx = m[0];
        my = m[1];
        let speed = 0;
        if (lastPointerModel) {
          speed = Math.hypot(mx - lastPointerModel[0], my - lastPointerModel[1]) / Math.max(steps, 0.5);
        }
        lastPointerModel = m;
        force = (0.0014 + Math.min(speed, 0.14) * 0.12) * steps;
      }
    } else {
      lastPointerModel = null;
    }
    const r2 = radius * radius;

    let burstX = 0;
    let burstY = 0;
    let burstK = 0;
    if (pendingBurst) {
      [burstX, burstY, burstK] = pendingBurst;
      pendingBurst = null;
    }

    const k = 0.036 * steps;
    const damp = Math.pow(0.89, steps);
    const heatDecay = Math.pow(0.94, steps);
    const fade = reducedMotion ? 1 : smoothstep(0, 0.9, elapsed);
    const drift = clock * 0.6;
    const aFlow = Boolean(A.flow);
    const bFlow = Boolean(B.flow);
    const Apos = A.pos;
    const Bpos = B.pos;
    const still = instant();

    const nm = namePos;
    const morphing = nm !== null && morph < 1;

    for (let i = 0; i < activeCount; i += 1) {
      const i3 = i * 3;
      const raw = (elapsed - 0.35 - (nm ? nameDelay[i] : delay[i]) * 0.95) / 1.45;
      const m = still ? 1 : easeInOutCubic(Math.min(1, Math.max(0, raw)));
      const t = !moving ? 0 : easeInOutCubic(Math.min(1, Math.max(0, bl * 1.6 - delay[i] * 0.6)));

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
      }
      if (moving) {
        // Out through the cloud, partly towards the viewer, and back in.
        const arc = Math.sin(Math.PI * t) * 0.2 + scatter;
        tx += noise[i3] * arc * 0.62;
        ty += noise[i3 + 1] * arc * 0.62;
        tz += noise[i3 + 2] * arc * 0.62 + arc * (seed[i] - 0.3) * 1.3;
      }

      // Name → network: each point flies from its letter to its place in the
      // scene, through the cloud, in a left-to-right wave.
      let named = 0;
      if (morphing) {
        const u = still ? morph : easeInOutCubic(Math.min(1, Math.max(0, morph * 1.6 - nameDelay[i] * 0.6)));
        if (u < 1) {
          const qx = nm[i3];
          const qy = nm[i3 + 1];
          const qz = nm[i3 + 2];
          tx = qx + (tx - qx) * u;
          ty = qy + (ty - qy) * u;
          tz = qz + (tz - qz) * u;
          const arc = Math.sin(Math.PI * u) * 0.42;
          tx += noise[i3] * arc * 0.5;
          ty += noise[i3 + 1] * arc * 0.5;
          tz += noise[i3 + 2] * arc * 0.5 + arc * (seed[i] - 0.3) * 1.4;
          named = 1 - u;
        }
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
      const amp = 0.003 + (1 - m) * 0.025;
      tx += Math.sin(drift + ph) * amp;
      ty += Math.cos(drift * 0.9 + ph * 1.3) * amp;
      tz += Math.sin(drift * 1.1 + ph * 0.7) * amp;

      const o = i * 7;
      if (still) {
        pos[i3] = tx;
        pos[i3 + 1] = ty;
        pos[i3 + 2] = tz;
        dynData[o] = tx;
        dynData[o + 1] = ty;
        dynData[o + 2] = tz;
        dynData[o + 3] = 0;
        dynData[o + 4] = 1;
        dynData[o + 5] = 0;
        dynData[o + 6] = named;
        continue;
      }

      // Flow packets wrap from one end of their lane to the other: jump, don't fly.
      if (
        (aFlow && t < 0.05 && flowWrapped(A, i, prevClock, clock)) ||
        (bFlow && t > 0.95 && flowWrapped(B, i, prevClock, clock))
      ) {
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

      if (burstK > 0) {
        const dx = pos[i3] - burstX;
        const dy = pos[i3 + 1] - burstY;
        const d = Math.sqrt(dx * dx + dy * dy) + 1e-5;
        if (d < 0.9) {
          let fall = 1 - d / 0.9;
          fall = fall * fall * burstK;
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
      dynData[o + 6] = named;
    }

    // Intro progress for the HUD.
    if (!introDone) {
      const p = still ? 1 : Math.min(1, Math.max(0, (elapsed - 0.35) / 2.4));
      onIntro?.(p);
      if (p >= 1) introDone = true;
    }

    // Labels follow their anchor in whichever of their scenes is showing.
    const intro = (still ? 1 : smoothstep(1.4, 2.4, elapsed)) * (namePos ? smoothstep(0.8, 1, morph) : 1);
    const fadeA = moving ? 1 - smoothstep(0, 0.3, bl) : 1;
    const fadeB = moving ? smoothstep(0.7, 1, bl) : 0;
    for (let j = 0; j < labels.length; j += 1) {
      const label = labels[j];
      let weight = 0;
      let scene = -1;
      for (const s of label.scenes) {
        const w = s === sceneB && moving ? fadeB : s === sceneA ? fadeA : 0;
        if (w > weight) {
          weight = w;
          scene = s;
        }
      }
      const anchor = scene >= 0 ? shapes[scene]?.anchors[label.anchor] : undefined;
      if (!anchor || weight < 0.01) {
        if (label.el.style.opacity !== '0') label.el.style.opacity = '0';
        continue;
      }
      let o = weight * intro;
      if (label.layer !== undefined && anyFocus > 0.02) o *= 0.4 + 0.6 * focus[label.layer];
      const [sx, sy] = project(anchor[0], anchor[1], anchor[2]);
      label.el.style.opacity = o.toFixed(3);
      label.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) ${aligns[j]}`;
    }

    gl.uniformMatrix3fv(u.rot, false, rot);
    gl.uniform1f(u.scale, scaleNow);
    gl.uniform1f(u.fade, fade);
    gl.uniform1f(u.wave, wave);
    gl.uniform1f(u.gain, gain);
    gl.uniform1f(u.ping, still ? 0 : Math.min(1, pingLevel));
    gl.uniform1fv(u.focus, focus);
    gl.uniform1f(u.anyFocus, anyFocus);
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, dynData.subarray(0, activeCount * 7));
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, activeCount);
  };

  const tick = (now: number) => {
    raf = 0;
    renderFrame(now, false);
    if (!instant() && visible && pageVisible && !destroyed) {
      raf = requestAnimationFrame(tick);
    }
  };

  const inCanvas = (x: number, y: number) =>
    x >= rectLeft && x <= rectLeft + cssW && y >= rectTop && y <= rectTop + cssH;

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    pointerKind = 'mouse';
    pointerX = e.clientX;
    pointerY = e.clientY;
    pointerInside = inCanvas(e.clientX, e.clientY);
  };

  /** A click: scatter from the point, then open a column or move on. */
  const tapAt = (x: number, y: number, target: Element | null) => {
    if (!instant()) {
      const m = pointerToModel(x, y);
      if (m) pendingBurst = [m[0], m[1], 0.16];
    }
    const col = columnAt(x, y);
    if (col >= 0) {
      onSelect?.(col);
      return;
    }
    if (!target?.closest?.(TEXTY)) onAdvance?.();
  };

  // Mouse: act on release, and only for a click (not a drag or a text selection).
  let down: { x: number; y: number; t: number; target: Element | null } | null = null;
  const onPointerDown = (e: PointerEvent) => {
    down = null;
    if (e.pointerType === 'touch' || e.button !== 0) return;
    if (!inCanvas(e.clientX, e.clientY)) return;
    const target = e.target as Element | null;
    if (target?.closest?.(INTERACTIVE)) return;
    down = { x: e.clientX, y: e.clientY, t: performance.now(), target };
  };
  const onPointerUp = (e: PointerEvent) => {
    const d = down;
    down = null;
    if (!d || e.pointerType === 'touch') return;
    if (performance.now() - d.t > 450 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return;
    if (!inCanvas(e.clientX, e.clientY)) return;
    if ((window.getSelection?.()?.toString() ?? '').length > 0) return;
    tapAt(e.clientX, e.clientY, d.target);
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
    const target = e.target as Element | null;
    if (
      touchStart &&
      !target?.closest?.(INTERACTIVE) &&
      performance.now() - touchStart.t < 280 &&
      Math.hypot(pointerX - touchStart.x, pointerY - touchStart.y) < 10 &&
      inCanvas(pointerX, pointerY)
    ) {
      tapAt(pointerX, pointerY, target);
    }
    touchStart = null;
    pointerInside = false;
  };

  const onVisibility = () => {
    pageVisible = document.visibilityState !== 'hidden';
    if (!pageVisible && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (pageVisible) {
      schedule();
    }
  };

  const onLost = (e: Event) => {
    e.preventDefault();
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    destroyed = true;
    onContextLost?.();
  };

  let ro: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(resize);
    ro.observe(canvas);
  }

  let io: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        visible = Boolean(entry && entry.intersectionRatio >= 0.1);
        if (!visible && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        } else if (visible) {
          syncRect();
          schedule();
        }
      },
      { threshold: [0, 0.1, 0.5] }
    );
    io.observe(canvas);
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', syncRect, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  document.addEventListener('pointerout', onPointerOut, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('webglcontextlost', onLost);

  // Build the other scenes one at a time once the fonts the words use are in,
  // so the intro's first frames stay smooth and the first click never stalls.
  const timers: number[] = [];
  const buildLater = (k: number) => {
    if (destroyed || k >= SCENE_COUNT) return;
    ensureShape(k);
    timers.push(window.setTimeout(() => buildLater(k + 1), 120));
  };
  const fontSet = typeof document !== 'undefined' ? document.fonts : undefined;
  const fontsReady = fontSet
    ? Promise.all([
        fontSet.load('500 150px "JetBrains Mono Variable"', 'serum').catch(() => []),
        fontSet.load('500 150px "Noto Sans Arabic"', 'سيروم').catch(() => []),
      ]).then(() => fontSet.ready)
    : Promise.resolve();
  void fontsReady.then(() => {
    if (destroyed) return;
    timers.push(window.setTimeout(() => buildLater(1), reducedMotion ? 0 : 1200));
  });

  setRotation();
  resize();

  // The name waits for its font, then the intro condenses straight into it.
  if (hasName) {
    const lines = config.name?.() ?? null;
    const loads =
      fontSet && lines
        ? Promise.all(lines.map((line) => fontSet.load(line.font, line.text).catch(() => [])))
        : Promise.resolve([]);
    void loads.then(() => {
      if (destroyed) return;
      const built = buildName();
      if (!built) {
        namePos = null;
        morph = 1;
        morphTarget = 1;
      }
      introStarted = true;
      onNameReady?.(built);
      if (instant()) renderFrame(performance.now(), true);
      else schedule();
    });
  }

  if (instant()) {
    renderFrame(performance.now(), true);
  } else {
    schedule();
  }

  return {
    get count() {
      return activeCount;
    },
    setScene(scene: number) {
      const next = Math.min(SCENE_COUNT - 1, Math.max(0, Math.round(scene)));
      if (destroyed) return;
      const settled = sceneA === sceneB;
      if (settled && next === sceneA) return;
      if (!settled && next === sceneB) return;
      // Interrupted mid-flight: continue from whichever scene dominates.
      const from = settled ? sceneA : blend >= 0.5 ? sceneB : sceneA;
      sceneA = from;
      sceneB = next;
      blend = 0;
      if (from === next || instant()) sceneA = next;
      uploadPair();
      if (instant()) renderFrame(performance.now(), true);
      else schedule();
    },
    setFocus(layer: number) {
      externalFocus = layer >= 0 && layer < K ? layer : -1;
      if (instant()) renderFrame(performance.now(), true);
    },
    fire() {
      if (instant()) return;
      fireAt = clock;
      fireGain = 2.2;
      pingLevel = 1;
    },
    ping() {
      if (instant()) return;
      pingLevel = Math.min(1.4, pingLevel + 0.55);
    },
    celebrate() {
      if (instant()) return;
      fireAt = clock;
      fireGain = 3;
      pendingBurst = [0, 0, 0.07];
    },
    relayout() {
      if (destroyed) return;
      layTarget = layout(cssW, cssH);
      if (instant()) renderFrame(performance.now(), true);
      else schedule();
    },
    setMorph(value: number) {
      const next = Math.min(1, Math.max(0, value));
      if (destroyed || next === morphTarget) return;
      morphTarget = next;
      if (instant()) renderFrame(performance.now(), true);
      else schedule();
    },
    destroy() {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', syncRect);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerout', onPointerOut);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onLost);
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
