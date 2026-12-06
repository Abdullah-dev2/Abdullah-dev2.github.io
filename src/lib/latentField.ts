/**
 * Hero neural-network WebGL 1 particle engine.
 *
 * Scoped strictly to the hero 5-layer pipeline network:
 * - 10,000 particles on desktop (6,000 when <= 4 cores or <= 4 GB memory)
 * - powerPreference: 'low-power', DPR clamped at 2
 * - cached canvas rect (never reads getBoundingClientRect per frame)
 * - pauses off-screen (< 10% visible) and when document is hidden
 * - frame governor: halves particle count if mean frame time > 22 ms over 90 frames,
 *   and freezes on one static frame if still slow over the next 90 frames
 * - exposes setFocus(i) and getLabelPositions() for interactive column buttons
 */

import {
  buildNetwork,
  HALO_ID,
  LAYER_GAP,
  mulberry32,
  type NetworkLayer,
} from './scenes';

export type { NetworkLayer } from './scenes';

export interface LabelPosition {
  x: number;
  y: number;
}

export interface LatentFieldConfig {
  canvas: HTMLCanvasElement;
  count?: number;
  reducedMotion: boolean;
  layers: NetworkLayer[];
  onFocus?: (layer: number) => void;
  onPositions?: (positions: LabelPosition[]) => void;
  onContextLost?: () => void;
}

export interface LatentField {
  readonly count: number;
  setFocus(layer: number): void;
  getLabelPositions(): LabelPosition[];
  destroy(): void;
}

const FOV = (32 * Math.PI) / 180;
const CAM_Z = 4.2;
const MAX_LAYERS = 6;
const GOVERNOR_WINDOW = 90;
const GOVERNOR_LIMIT_MS = 22;

export function pickParticleCount(): number {
  if (typeof navigator === 'undefined') return 10000;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return cores <= 4 || memory <= 4 ? 6000 : 10000;
}

const VERT = `
attribute vec4 aDyn;
attribute float aFormed;
attribute vec4 aCol;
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
  float formed = aFormed;

  int id = int(aMeta.x + 0.5);
  bool isHalo = id >= ${HALO_ID};
  float focus = 0.0;
  for (int i = 0; i < ${MAX_LAYERS}; i++) {
    if (id < 10 && i == id) focus = uFocus[i];
    if (id >= 10 && id < ${HALO_ID} && (i == id - 10 || i == id - 9)) focus = max(focus, uFocus[i] * 0.8);
  }
  float pulse = isHalo ? 0.0 : exp(-pow((aMeta.z - uWave) * 2.4, 2.0)) * formed;
  float node = aMeta.y;
  float dim = 1.0 - uAnyFocus * 0.6 * (1.0 - focus);

  gl_PointSize = uPointPx * persp * aCol.w * (1.0 + heat * 0.8 + focus * 0.35 + pulse * (0.5 + node * 0.5));
  vec3 base = mix(vec3(0.4, 0.39, 0.37), aCol.rgb, formed) * (0.88 + focus * 0.48);
  vec3 lit = mix(base, vec3(1.0, 0.55, 0.28), pulse * 0.85);
  vec3 hot = mix(vec3(1.0, 0.38, 0.12), vec3(1.0, 0.88, 0.7), heat * heat);
  vColor = mix(lit, hot, smoothstep(0.1, 0.85, heat));
  float depthFade = clamp(1.25 - (zc - uCamZ) * 0.35, 0.2, 1.0);
  float a = mix(0.28, 0.46 - node * 0.08, formed) * (1.0 + pulse * 0.9);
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

export function createLatentField(config: LatentFieldConfig): LatentField {
  const { canvas, reducedMotion, layers, onFocus, onPositions, onContextLost } = config;
  const maxCount = config.count ?? pickParticleCount();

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
  const net = buildNetwork(maxCount, layers, rand);
  const { shape, noise, meta, delay, seed, layerX } = net;
  const K = Math.min(layers.length, MAX_LAYERS);

  let activeCount = maxCount;
  const pos = new Float32Array(noise);
  const vel = new Float32Array(maxCount * 3);
  const heat = new Float32Array(maxCount);
  const dynData = new Float32Array(maxCount * 5);

  const metaBuf = gl.createBuffer();
  const colBuf = gl.createBuffer();
  const dynBuf = gl.createBuffer();

  gl.bindBuffer(gl.ARRAY_BUFFER, metaBuf);
  gl.bufferData(gl.ARRAY_BUFFER, meta, gl.STATIC_DRAW);
  const aMeta = gl.getAttribLocation(program, 'aMeta');
  gl.enableVertexAttribArray(aMeta);
  gl.vertexAttribPointer(aMeta, 3, gl.FLOAT, false, 12, 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
  gl.bufferData(gl.ARRAY_BUFFER, shape.col, gl.STATIC_DRAW);
  const aCol = gl.getAttribLocation(program, 'aCol');
  gl.enableVertexAttribArray(aCol);
  gl.vertexAttribPointer(aCol, 4, gl.FLOAT, false, 16, 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
  gl.bufferData(gl.ARRAY_BUFFER, dynData, gl.DYNAMIC_DRAW);
  const aDyn = gl.getAttribLocation(program, 'aDyn');
  const aFormed = gl.getAttribLocation(program, 'aFormed');
  gl.enableVertexAttribArray(aDyn);
  gl.vertexAttribPointer(aDyn, 4, gl.FLOAT, false, 20, 0);
  gl.enableVertexAttribArray(aFormed);
  gl.vertexAttribPointer(aFormed, 1, gl.FLOAT, false, 20, 16);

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
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);

  const f = 1 / Math.tan(FOV / 2);

  let rectLeft = 0;
  let rectTop = 0;
  let cssW = 1;
  let cssH = 1;
  let dpr = 1;
  let aspect = 1;
  let scale = 1;
  const offsetX = 0;
  const offsetY = 0.08;
  let sceneHeight = 1.45;

  let pointerX = 0;
  let pointerY = 0;
  let pointerInside = false;
  let lastPointerModel: [number, number] | null = null;
  let yaw = 0;
  let pitch = 0.1;

  const focus = new Float32Array(MAX_LAYERS);
  let externalFocus = -1;
  let hoverFocus = -1;
  let reportedFocus = -1;
  let anyFocus = 0;

  let elapsed = reducedMotion ? 30 : 0;
  let clock = reducedMotion ? 4 : 0;
  let last = 0;
  let raf = 0;
  let visible = true;
  let pageVisible = typeof document === 'undefined' ? true : document.visibilityState !== 'hidden';
  let frozen = false;
  let destroyed = false;

  // Frame governor state
  let govFrames = 0;
  let govSumMs = 0;
  let govHalved = false;

  const rot = new Float32Array(9);
  const positions: LabelPosition[] = Array.from({ length: K }, () => ({ x: 0, y: 0 }));

  const setRotation = () => {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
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
    aspect = cssW / cssH;
    sceneHeight = Math.min(1.5, 1.15 * aspect);
    scale = (sceneHeight * CAM_Z) / (2 * f);
    const unitPx = (sceneHeight / 2) * cssH;
    gl.uniform1f(u.pointPx, Math.max(1.8, unitPx * 0.012) * dpr);
    gl.uniform1f(u.scale, scale);
    gl.uniform1f(u.camZ, CAM_Z);
    gl.uniform1f(u.f, f);
    gl.uniform1f(u.aspect, aspect);
    gl.uniform2f(u.offset, offsetX, offsetY);
    if (reducedMotion || frozen) {
      renderFrame(performance.now(), true);
    }
  };

  const pointerToModel = (clientX: number, clientY: number): [number, number] | null => {
    const nx = ((clientX - rectLeft) / cssW) * 2 - 1 - offsetX;
    const ny = 1 - ((clientY - rectTop) / cssH) * 2 - offsetY;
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

  const project = (x: number, y: number, z: number): [number, number] => {
    const px = (rot[0] * x + rot[3] * y + rot[6] * z) * scale;
    const py = (rot[1] * x + rot[4] * y + rot[7] * z) * scale;
    const pz = (rot[2] * x + rot[5] * y + rot[8] * z) * scale;
    const zc = Math.max(CAM_Z - pz, 0.1);
    const ndx = (px * f) / (aspect * zc) + offsetX;
    const ndy = (py * f) / zc + offsetY;
    return [((ndx + 1) / 2) * cssW, ((1 - ndy) / 2) * cssH];
  };

  const schedule = () => {
    if (destroyed || reducedMotion || frozen || !visible || !pageVisible) return;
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

    const rawDt = rawMs / 1000;
    const dt = Math.min(rawDt, 0.05);
    const steps = dt * 60;
    if (!reducedMotion && !frozen) {
      const wall = Math.min(rawDt, 0.25);
      elapsed += wall;
      clock += wall;
    }

    let yawTarget = Math.sin(clock * 0.16) * 0.24;
    let pitchTarget = 0.09 + Math.sin(clock * 0.11) * 0.05;
    if (pointerInside && !reducedMotion && !frozen) {
      const pnx = ((pointerX - rectLeft) / cssW) * 2 - 1;
      const pny = 1 - ((pointerY - rectTop) / cssH) * 2;
      yawTarget += Math.max(-0.28, Math.min(0.28, (pnx - offsetX) * 0.34));
      pitchTarget += Math.max(-0.16, Math.min(0.16, -(pny - offsetY) * 0.18));
    }
    const ease = reducedMotion || singleShot ? 1 : Math.min(1, 0.04 * steps);
    yaw += (yawTarget - yaw) * ease;
    pitch += (pitchTarget - pitch) * ease;
    setRotation();

    const unitPx = (sceneHeight / 2) * cssH;
    let nearest = -1;
    let nearestD = Infinity;
    for (let l = 0; l < K; l += 1) {
      const [lx, ly] = project(layerX[l], -1.12, 0);
      positions[l].x = lx;
      positions[l].y = ly;
      if (pointerInside) {
        const [cxs, cys] = project(layerX[l], 0, 0);
        const dx = Math.abs(pointerX - rectLeft - cxs);
        const dy = Math.abs(pointerY - rectTop - cys);
        if (dy < unitPx * 1.1 && dx < nearestD) {
          nearestD = dx;
          nearest = l;
        }
      }
    }
    hoverFocus = nearestD < unitPx * LAYER_GAP * 0.5 && elapsed > 1.8 ? nearest : -1;
    const effectiveFocus = externalFocus >= 0 ? externalFocus : hoverFocus;
    if (effectiveFocus !== reportedFocus) {
      reportedFocus = effectiveFocus;
      onFocus?.(reportedFocus);
    }

    const fEase = reducedMotion || singleShot ? 1 : Math.min(1, 0.12 * steps);
    for (let l = 0; l < MAX_LAYERS; l += 1) {
      focus[l] += ((l === effectiveFocus ? 1 : 0) - focus[l]) * fEase;
    }
    anyFocus += ((effectiveFocus >= 0 ? 1 : 0) - anyFocus) * fEase;

    const pulseClock = elapsed - 2.2;
    const wave = reducedMotion || frozen || pulseClock < 0 ? -9 : ((pulseClock * 1.45) % (K + 3.2)) - 1;

    let mx = 0;
    let my = 0;
    let force = 0;
    const radius = 0.24;
    if (pointerInside && !reducedMotion && !frozen) {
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

    const k = 0.036 * steps;
    const damp = Math.pow(0.89, steps);
    const heatDecay = Math.pow(0.94, steps);
    const fade = reducedMotion ? 1 : smoothstep(0, 0.9, elapsed);
    const drift = clock * 0.6;
    const targetPos = shape.pos;

    for (let i = 0; i < activeCount; i += 1) {
      const i3 = i * 3;
      const raw = (elapsed - 0.35 - delay[i] * 0.95) / 1.45;
      const m = reducedMotion || frozen ? 1 : easeInOutCubic(Math.min(1, Math.max(0, raw)));

      let tx = noise[i3] + (targetPos[i3] - noise[i3]) * m;
      let ty = noise[i3 + 1] + (targetPos[i3 + 1] - noise[i3 + 1]) * m;
      let tz = noise[i3 + 2] + (targetPos[i3 + 2] - noise[i3 + 2]) * m;

      const ph = seed[i] * 40;
      const amp = 0.003 + (1 - m) * 0.025;
      tx += Math.sin(drift + ph) * amp;
      ty += Math.cos(drift * 0.9 + ph * 1.3) * amp;
      tz += Math.sin(drift * 1.1 + ph * 0.7) * amp;

      const o = i * 5;
      if (reducedMotion || frozen) {
        dynData[o] = tx;
        dynData[o + 1] = ty;
        dynData[o + 2] = tz;
        dynData[o + 3] = 0;
        dynData[o + 4] = 1;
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

      dynData[o] = pos[i3];
      dynData[o + 1] = pos[i3 + 1];
      dynData[o + 2] = pos[i3 + 2];
      dynData[o + 3] = h;
      dynData[o + 4] = m;
    }

    onPositions?.(positions);

    gl.uniformMatrix3fv(u.rot, false, rot);
    gl.uniform1f(u.fade, fade);
    gl.uniform1f(u.wave, wave);
    gl.uniform1fv(u.focus, focus);
    gl.uniform1f(u.anyFocus, anyFocus);
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, dynData.subarray(0, activeCount * 5));
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, activeCount);
  };

  const tick = (now: number) => {
    raf = 0;
    renderFrame(now, false);
    if (!reducedMotion && !frozen && visible && pageVisible && !destroyed) {
      raf = requestAnimationFrame(tick);
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    pointerX = e.clientX;
    pointerY = e.clientY;
    pointerInside =
      e.clientX >= rectLeft &&
      e.clientX <= rectLeft + cssW &&
      e.clientY >= rectTop &&
      e.clientY <= rectTop + cssH;
  };

  const onPointerLeave = () => {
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
          schedule();
        }
      },
      { threshold: [0, 0.1, 0.5] }
    );
    io.observe(canvas);
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', syncRect, { passive: true });
  canvas.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('webglcontextlost', onLost);

  resize();
  if (reducedMotion) {
    renderFrame(performance.now(), true);
  } else {
    schedule();
  }

  return {
    get count() {
      return activeCount;
    },
    setFocus(layer: number) {
      externalFocus = layer >= 0 && layer < K ? layer : -1;
      if (reducedMotion || frozen) {
        renderFrame(performance.now(), true);
      }
    },
    getLabelPositions() {
      return positions.map((p) => ({ x: p.x, y: p.y }));
    },
    destroy() {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', syncRect);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onLost);
      gl.deleteBuffer(metaBuf);
      gl.deleteBuffer(colBuf);
      gl.deleteBuffer(dynBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
