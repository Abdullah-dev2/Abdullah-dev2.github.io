/**
 * Explorable hero network: one particle system, many scenes. WebGL draws it;
 * without WebGL, Canvas 2D draws the same points (see fieldRenderer.ts).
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

import { createRenderer, MAX_LAYERS, pickBackend, type FrameParams } from './fieldRenderer';
import {
  buildNetwork,
  flowPoint,
  flowWrapped,
  LAYER_GAP,
  makePermutation,
  mulberry32,
  permuteArray,
  permuteShape,
  smoothstep,
  type NetworkLayer,
  type Shape,
  type Token,
} from './networkScene';

export type { NetworkLayer, Token } from './networkScene';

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
  tokens?: Token[];
  labels?: SceneLabel[];
  layout: (cssWidth: number, cssHeight: number) => LatentLayout;
  /** Optional arena rectangle in canvas-relative CSS px for clamping floating scene labels. */
  bounds?: () => { left: number; top: number; right: number; bottom: number } | null;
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
  /** 0 = 6-layer network hub, 1..8 = project 3D sculptures. */
  setScene(scene: number): void;
  /** Highlights one network column (-1 clears). */
  setFocus(layer: number): void;
  /** Sends one bright signal through the network, input to output. */
  fire(): void;
  /** Flickers the input layer (one keystroke). */
  ping(): void;
  /** A brighter signal and a soft burst from the centre. */
  celebrate(): void;
  /** 0 = the name, 1 = the network and project scenes (driven by scroll). */
  setMorph(value: number): void;
  /** 0 = full stage brightness, 1 = softened ambient backdrop behind lower sections. */
  setAmbient(value: number): void;
  /** Asks `layout` again and glides the scenes to the new place. */
  relayout(): void;
  /** Projected CSS coordinates of each layer column on the canvas. */
  getColumnPositions(): { x: number; y: number }[];
  destroy(): void;
}

/** 6-layer network hub (0) + 8 living project sculptures (1..8). */
export const SCENE_COUNT = 9;

const FOV = (32 * Math.PI) / 180;
const CAM_Z = 4.2;
const GOVERNOR_WINDOW = 90;
const GOVERNOR_LIMIT_MS = 22;
const TRANSITION_S = 1.3;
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

/**
 * Canvas 2D draws on the CPU, so it gets fewer points (drawn larger, see
 * createRenderer): a slow machine without a GPU still keeps every frame short.
 */
function pickCpuParticleCount(): number {
  const width = typeof window === 'undefined' ? 1440 : window.innerWidth;
  if (width < 768) return 2600;
  if (width < 1024) return 3200;
  return 4000;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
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

const INTERACTIVE = 'a, button, input, label, textarea, select, dialog, [popover], header, footer, #about, #contact, [data-panel]';
/** Clicks on reading text scatter the points but do not move on. */
const TEXTY = 'p, h2, h3, dl, li';

export function createLatentField(config: LatentFieldConfig): LatentField {
  const { canvas, reducedMotion, layers, layout, bounds, onFocus, onSelect, onAdvance, onIntro, onNameReady, onContextLost } =
    config;
  const labels = config.labels ?? [];
  const backend = pickBackend(canvas);
  const fullCount = config.count ?? pickParticleCount();
  const count = backend.kind === '2d' ? Math.min(fullCount, pickCpuParticleCount()) : fullCount;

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

  type BuilderFn = (c: number, r: () => number) => Shape;
  let projectBuilders: BuilderFn[] | null = null;
  let buildersPromise: Promise<void> | null = null;
  let pendingScene: number | null = null;

  const shapes: (Shape | null)[] = Array.from({ length: SCENE_COUNT }, (_, idx) => (idx === 0 ? netShape : null));
  const loadBuilders = () => {
    if (projectBuilders || buildersPromise) return buildersPromise ?? Promise.resolve();
    buildersPromise = import('./scenes')
      .then((mod) => {
        if (destroyed) return;
        projectBuilders = mod.PROJECT_BUILDERS;
        if (pendingScene !== null && pendingScene > 0) {
          const target = pendingScene;
          pendingScene = null;
          applyScene(target);
        }
      })
      .catch(() => undefined);
    return buildersPromise;
  };
  const ensureShape = (k: number): Shape => {
    const existing = shapes[k];
    if (existing) return existing;
    const fn = k > 0 && projectBuilders ? projectBuilders[k - 1] : undefined;
    if (!fn) {
      if (k > 0) void loadBuilders();
      return netShape;
    }
    const shape = permuteShape(fn(count, mulberry32(77031 + k * 997)), perm);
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

  const renderer = createRenderer(backend, canvas, meta, count, Math.sqrt(fullCount / count));
  renderer.setColors(netShape.col, netShape.col);

  const f = 1 / Math.tan(FOV / 2);

  let rectLeft = 0;
  let rectTop = 0;
  let cssW = 1;
  let cssH = 1;
  let prevCssW = 0;
  let nameDirty = false;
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
  let ambient = 0;
  let ambientTarget = 0;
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
  /** Frame values for the renderer (one object, updated in place). */
  const params: FrameParams = {
    rot,
    scale: 1,
    camZ: CAM_Z,
    f,
    aspect: 1,
    cx: 0,
    cy: 0,
    pointPx: 1,
    fade: 0,
    wave: -9,
    gain: 1,
    ping: 0,
    focus,
    anyFocus: 0,
    netA: 1,
    netB: 1,
    nameSize: 1,
    nameAlpha: 1,
  };
  const aligns = labels.map((l) => alignTransform(l.el.dataset.align));
  const labelW = new Float32Array(labels.length);
  const labelH = new Float32Array(labels.length);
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
    renderer.setColors(A.col, B.col);
    params.netA = A.network ? 1 : 0;
    params.netB = B.network ? 1 : 0;
  };

  /** Scale, point size and offset for the current `lay`. */
  const applyLayout = () => {
    scale = (lay.height * CAM_Z) / (2 * f);
    const unitPx = (lay.height / 2) * cssH;
    pointPx = Math.max(1.8, unitPx * 0.0125) * dpr;
    params.pointPx = pointPx;
    params.cx = lay.cx;
    params.cy = lay.cy;
    // Letters read best with points proportional to font size; calm alpha on small phones
    // so 6,000 additive points never over-saturate into glowing blobs.
    if (nameFontPx > 0) {
      const mobileName = cssW < 640;
      const namePx = (mobileName ? Math.max(nameFontPx * 0.026, 1.84) : Math.max(nameFontPx * 0.025, 2.25)) * dpr;
      params.nameSize = Math.min(2.0, Math.max(0.55, namePx / pointPx));
      params.nameAlpha = mobileName ? 1 : nameFontPx < 100 ? 0.96 : 1;
    }
  };

  const measureLabels = () => {
    for (let j = 0; j < labels.length; j += 1) {
      labelW[j] = labels[j].el.offsetWidth || 0;
      labelH[j] = labels[j].el.offsetHeight || 0;
    }
  };

  const resize = () => {
    syncRect();
    const widthChanged = Math.abs(cssW - prevCssW) > 1;
    prevCssW = cssW;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.resize(cssW, cssH, dpr);
    layTarget = layout(cssW, cssH);
    lay = { ...layTarget };
    aspect = cssW / cssH;
    applyLayout();
    measureLabels();
    scaleNow = scale;
    params.aspect = aspect;
    if (namePos) {
      // Avoid re-sampling mid-scroll when only the mobile browser bar changes height.
      if (widthChanged || morph < 0.08) {
        if (buildName() && morph < 0.05 && introDone && namePos) {
          pos.set(namePos);
          vel.fill(0);
        }
        nameDirty = false;
      } else {
        nameDirty = true;
      }
    }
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
    const dustQuota = Math.floor(count * 0.008);
    const inkQuota = Math.max(1, count - dustQuota);
    for (let k = 0; k < count; k += 1) {
      // Write through `perm` so stratified pixel coverage stays uniform even if
      // the frame governor halves `activeCount`.
      const i = perm[k];
      const i3 = i * 3;
      let px: number;
      let py: number;
      let z: number;
      if (k < dustQuota) {
        // Subtle specks in the depth behind so the canvas feels alive without speckling copy.
        px = r() * cssW;
        py = r() * cssH;
        z = -1.0 - r() * 1.1;
      } else {
        const slot = k - dustQuota;
        const idx = ink[Math.min(n - 1, Math.floor(((slot + r()) / inkQuota) * n))];
        px = x0 + (idx % w) + r();
        py = y0 + Math.floor(idx / w) + r();
        z = (r() - 0.5) * 0.012;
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
    if (!settledNetwork() || elapsed < 1.6 || morph < 0.98 || ambient > 0.35) return -1;
    const unitPx = (lay.height / 2) * cssH;
    const colGap = K > 1 ? Math.abs(layerX[1] - layerX[0]) : LAYER_GAP;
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
    return nearestD < unitPx * colGap * 0.52 ? nearest : -1;
  };

  const schedule = () => {
    if (destroyed || instant() || !visible || !pageVisible) return;
    if (raf === 0) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };

  const renderFrame = (now: number, singleShot = false, draw = true) => {
    if (destroyed) return;
    const frameT0 = performance.now();
    const rawMs = last === 0 ? 16.67 : now - last;
    last = now;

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
    if (nameDirty && namePos && morph < 0.08) {
      buildName();
      nameDirty = false;
    }
    if (instant()) ambient = ambientTarget;
    else {
      ambient += (ambientTarget - ambient) * Math.min(1, 0.12 * steps);
      if (Math.abs(ambientTarget - ambient) < 0.0005) ambient = ambientTarget;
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

      // Glide to a new layout (relayout), e.g. as the stage scrolls into its sticky frame.
      if (lay.cx !== layTarget.cx || lay.cy !== layTarget.cy || lay.height !== layTarget.height) {
        const le = instant() || singleShot ? 1 : Math.min(1, 0.24 * steps);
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
    // while they cross-fade); once formed it tilts very gently so edges never clip.
    const calm = 1 - nameG * (introDone ? 0.92 : 1);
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
      if (typeof document !== 'undefined') {
        document.body.style.cursor = hoverFocus >= 0 ? 'pointer' : '';
      }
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
    const aFlow = Boolean(A.anim);
    const bFlow = Boolean(B.anim);
    const Apos = A.pos;
    const Bpos = B.pos;
    const still = instant();

    const nm = namePos;
    const morphing = nm !== null && morph < 1;

    for (let i = 0; i < activeCount; i += 1) {
      const i3 = i * 3;
      const raw = (elapsed - 0.15 - (nm ? nameDelay[i] : delay[i]) * 0.75) / 1.1;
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
      const p = still ? 1 : Math.min(1, Math.max(0, (elapsed - 0.15) / 1.85));
      onIntro?.(p);
      if (p >= 1) introDone = true;
    }

    // Labels follow their anchor in whichever of their scenes is showing,
    // clamped inside the canvas so narrow screens never clip edge labels.
    const intro =
      (still ? 1 : smoothstep(1.1, 1.9, elapsed)) *
      (namePos ? smoothstep(0.8, 1, morph) : 1) *
      (1 - smoothstep(0.15, 0.55, ambient));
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
      if (labelW[j] === 0) {
        labelW[j] = label.el.offsetWidth || 0;
        labelH[j] = label.el.offsetHeight || 0;
      }
      const [rawX, rawY] = project(anchor[0], anchor[1], anchor[2]);
      const lw = labelW[j];
      const lh = labelH[j];
      const align = label.el.dataset.align;
      const b = bounds?.();
      const bLeft = b ? Math.max(0, b.left) : 0;
      const bTop = b ? Math.max(0, b.top) : 0;
      const bRight = b ? Math.min(cssW, b.right) : cssW;
      const bBottom = b ? Math.min(cssH, b.bottom) : cssH;
      const padX = 8;
      const padY = 6;
      let sx = rawX;
      let sy = rawY;
      if (lw > 0) {
        if (align === 'left-top') sx = Math.min(bRight - padX - lw, Math.max(bLeft + padX, rawX));
        else if (align === 'right-top') sx = Math.min(bRight - padX, Math.max(bLeft + padX + lw, rawX));
        else {
          const half = lw * 0.5;
          sx = Math.min(bRight - padX - half, Math.max(bLeft + padX + half, rawX));
        }
      }
      if (lh > 0) {
        if (align === 'above' || align === 'left-top' || align === 'right-top') {
          sy = Math.min(bBottom - padY, Math.max(bTop + padY + lh, rawY));
        } else if (align === 'center') {
          const halfH = lh * 0.5;
          sy = Math.min(bBottom - padY - halfH, Math.max(bTop + padY + halfH, rawY));
        } else {
          sy = Math.min(bBottom - padY - lh, Math.max(bTop + padY, rawY));
        }
      }
      label.el.style.opacity = o.toFixed(3);
      label.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) ${aligns[j]}`;
    }

    params.scale = scaleNow;
    params.fade = fade * (1 - 0.72 * ambient);
    params.wave = wave;
    params.gain = gain;
    params.ping = still ? 0 : Math.min(1, pingLevel);
    params.anyFocus = anyFocus;
    if (draw) renderer.draw(params, dynData, activeCount);

    // Measure real CPU/draw time (plus extreme <15fps cadence) so 30Hz Low Power Mode never freezes.
    if (!singleShot && !reducedMotion && rawMs < 250) {
      const workMs = performance.now() - frameT0;
      govFrames += 1;
      govSumMs += Math.max(workMs, rawMs > 68 ? rawMs * 0.45 : 0);
      if (govFrames >= GOVERNOR_WINDOW) {
        const meanMs = govSumMs / govFrames;
        govFrames = 0;
        govSumMs = 0;
        if (meanMs > GOVERNOR_LIMIT_MS) {
          if (!govHalved) {
            govHalved = true;
            activeCount = Math.max(1500, Math.floor(activeCount / 2));
          } else if (meanMs > 30) {
            frozen = true;
          }
        }
      }
    }
  };

  // Canvas 2D runs as a two-task pipeline so no single task holds the main
  // thread for a whole frame: the animation frame draws the step computed
  // last time, then a message task right after it runs the next step (physics
  // and labels). Both land in the next frame, so labels stay in step.
  const split = renderer.kind === '2d' && typeof MessageChannel !== 'undefined';
  let stepped = false;
  let stepAt = 0;
  const channel = split ? new MessageChannel() : null;
  if (channel) {
    channel.port1.onmessage = () => {
      if (destroyed) return;
      renderFrame(stepAt, false, false);
      stepped = true;
    };
  }

  const tick = (now: number) => {
    raf = 0;
    if (channel) {
      if (stepped) renderer.draw(params, dynData, activeCount);
      stepped = false;
      stepAt = now;
      channel.port2.postMessage(0);
    } else {
      renderFrame(now, false);
    }
    if (!instant() && visible && pageVisible && !destroyed) {
      raf = requestAnimationFrame(tick);
    }
  };

  const inCanvas = (x: number, y: number) =>
    x >= rectLeft && x <= rectLeft + cssW && y >= rectTop && y <= rectTop + cssH;

  const isUiOverlay = (target: Element | null) => {
    if (target?.closest?.(INTERACTIVE)) return true;
    if (typeof document === 'undefined') return false;
    try {
      return Boolean(document.querySelector('dialog[open], [popover]:popover-open'));
    } catch {
      return Boolean(document.querySelector('dialog[open]'));
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    pointerKind = 'mouse';
    pointerX = e.clientX;
    pointerY = e.clientY;
    pointerInside = !isUiOverlay(e.target as Element | null) && inCanvas(e.clientX, e.clientY);
  };

  /** A click or tap: scatter from the point, then open a column or move on. */
  const tapAt = (x: number, y: number, target: Element | null, isTouch = false) => {
    if (ambient > 0.35) return;
    prebuild?.();
    if (!instant()) {
      const m = pointerToModel(x, y);
      if (m) pendingBurst = [m[0], m[1], isTouch ? 0.22 : 0.16];
    }
    const col = columnAt(x, y);
    if (col >= 0) {
      onSelect?.(col);
      return;
    }
    // On touch screens, tapping the hero name scatters particles in place
    // instead of unexpectedly scroll-jumping the visitor away from the hero.
    if (isTouch && morph < 0.5) return;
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
      tapAt(pointerX, pointerY, target, true);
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

  const unsubs: (() => void)[] = [];
  const listen = (t: EventTarget, ev: string, fn: EventListenerOrEventListenerObject, passive = false) => {
    t.addEventListener(ev, fn, passive ? { passive: true } : undefined);
    unsubs.push(() => t.removeEventListener(ev, fn));
  };
  listen(window, 'resize', resize, true);
  listen(window, 'scroll', syncRect, true);
  listen(window, 'pointermove', onPointerMove as EventListener, true);
  listen(window, 'pointerdown', onPointerDown as EventListener, true);
  listen(window, 'pointerup', onPointerUp as EventListener, true);
  listen(document, 'pointerout', onPointerOut as EventListener, true);
  listen(window, 'touchstart', onTouchStart as EventListener, true);
  listen(window, 'touchmove', onTouchMove as EventListener, true);
  listen(window, 'touchend', onTouchEnd as EventListener, true);
  listen(document, 'visibilitychange', onVisibility);
  listen(canvas, 'webglcontextlost', onLost);

  // The other scenes are built one per idle slot once the visitor starts
  // moving towards the network (scroll or tap), or after a while: the intro
  // and the page's start-up stay free of long tasks, and by the time a layer
  // opens its scene is usually ready (it is built on demand otherwise).
  const timers: number[] = [];
  const idleWin = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  const whenIdle = (cb: () => void) => {
    if (typeof idleWin.requestIdleCallback === 'function') idleWin.requestIdleCallback(cb, { timeout: 1500 });
    else timers.push(window.setTimeout(cb, 60));
  };
  const buildLater = (k: number) => {
    if (destroyed || k >= SCENE_COUNT) return;
    ensureShape(k);
    timers.push(window.setTimeout(() => whenIdle(() => buildLater(k + 1)), 120));
  };
  let prebuild: (() => void) | null = null;
  const fontSet = typeof document !== 'undefined' ? document.fonts : undefined;
  const fontsReady = fontSet
    ? Promise.all([
        fontSet.load('500 150px "JetBrains Mono Variable"', 'serum').catch(() => []),
        fontSet.load('500 150px "Noto Sans Arabic"', 'سيروم').catch(() => []),
      ]).then(() => fontSet.ready)
    : Promise.resolve();
  let prebuildStarted = false;
  prebuild = () => {
    if (prebuildStarted || destroyed) return;
    prebuildStarted = true;
    void Promise.all([fontsReady, loadBuilders()]).then(() => {
      if (!destroyed) whenIdle(() => buildLater(1));
    });
  };
  if (reducedMotion) prebuild();
  else timers.push(window.setTimeout(() => prebuild?.(), 8000));

  setRotation();
  resize();

  // The name waits for its font, then the intro condenses straight into it.
  if (hasName) {
    const lines = config.name?.() ?? null;
    const loads =
      fontSet && lines
        ? Promise.all(lines.map((line) => fontSet.load(line.font, line.text).catch(() => [])))
        : Promise.resolve([]);
    // A task of its own, so the engine's start-up and the name's sampling
    // never add up to one long task.
    void loads.then(() => new Promise<void>((done) => window.setTimeout(done, 0))).then(() => {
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

  const applyScene = (scene: number) => {
    const next = Math.min(SCENE_COUNT - 1, Math.max(0, Math.round(scene)));
    if (destroyed) return;
    if (next > 0 && !projectBuilders) {
      pendingScene = next;
      void loadBuilders();
      return;
    }
    pendingScene = null;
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
  };

  return {
    get count() {
      return activeCount;
    },
    setScene(scene: number) {
      applyScene(scene);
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
    getColumnPositions() {
      return Array.from({ length: K }, (_, l) => ({ x: colScreen[l * 2], y: colScreen[l * 2 + 1] }));
    },
    setMorph(value: number) {
      const next = Math.min(1, Math.max(0, value));
      if (destroyed || next === morphTarget) return;
      if (next > 0.02) prebuild?.();
      morphTarget = next;
      if (instant()) renderFrame(performance.now(), true);
      else schedule();
    },
    setAmbient(value: number) {
      const next = Math.min(1, Math.max(0, value));
      if (destroyed || next === ambientTarget) return;
      ambientTarget = next;
      if (instant()) renderFrame(performance.now(), true);
      else schedule();
    },
    destroy() {
      destroyed = true;
      if (typeof document !== 'undefined') document.body.style.cursor = '';
      if (raf) cancelAnimationFrame(raf);
      channel?.port1.close();
      timers.forEach((id) => window.clearTimeout(id));
      ro?.disconnect();
      io?.disconnect();
      unsubs.forEach((fn) => fn());
      renderer.destroy();
    },
  };
}
