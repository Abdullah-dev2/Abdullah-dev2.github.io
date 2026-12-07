/**
 * Draws the particle field. The engine (latentField.ts) runs the physics and
 * hands over, every frame, 7 floats per point plus a few frame values; a
 * renderer turns them into pixels.
 *
 * - WebGL: one draw call of additive point sprites (the default).
 * - Canvas 2D: the same maths on the CPU, for machines without a usable GPU
 *   (none, a blocklisted driver, WebGL turned off). Fewer, larger points are
 *   splatted additively into a small float buffer (0.4 to 0.6 buffer px per
 *   CSS px) and written with one putImageData; the browser scales the canvas
 *   up, which also softens the points. Same colours, sizes and glow, so the
 *   particles show on every machine.
 */

import { HALO_ID } from './networkScene';
import { GL_ATTRS } from './webgl';

export const MAX_LAYERS = 6;

/** What the point shader reads, besides the per-point data. */
export interface FrameParams {
  /** Column-major 3×3 rotation. */
  rot: Float32Array;
  scale: number;
  camZ: number;
  /** Focal length, 1 / tan(fov / 2). */
  f: number;
  aspect: number;
  /** Scene centre in clip space. */
  cx: number;
  cy: number;
  /** Base point size in device px. */
  pointPx: number;
  fade: number;
  wave: number;
  gain: number;
  ping: number;
  focus: Float32Array;
  anyFocus: number;
  netA: number;
  netB: number;
  nameSize: number;
  nameAlpha: number;
}

export interface FieldRenderer {
  readonly kind: 'webgl' | '2d';
  /** Colour (rgb) and size (w) per point of the two scenes being mixed. */
  setColors(a: Float32Array, b: Float32Array): void;
  /** Canvas size in CSS px and the device pixel ratio in use. */
  resize(cssW: number, cssH: number, dpr: number): void;
  /** `dyn`: x, y, z, heat, formed, t (A → B), named, per point. */
  draw(p: FrameParams, dyn: Float32Array, count: number): void;
  destroy(): void;
}

/** Warm paper white, the site's foreground colour (the name's points). */
const NAME_COL = [0.93, 0.9, 0.86] as const;

/**
 * WebGL on a real GPU, otherwise Canvas 2D. Software WebGL (SwiftShader,
 * which Chrome hands out when there is no usable GPU) is turned down on
 * purpose: it compiles shaders and rasterises every sprite on the CPU, on all
 * cores, and costs far more than the 2D path. A refused context leaves the
 * canvas free for the 2D context.
 */
export function pickBackend(canvas: HTMLCanvasElement): Backend {
  const gl = canvas.getContext('webgl', GL_ATTRS) as WebGLRenderingContext | null;
  if (gl) return { kind: 'webgl', gl };
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas context');
  return { kind: '2d', ctx };
}

export type Backend = { kind: 'webgl'; gl: WebGLRenderingContext } | { kind: '2d'; ctx: CanvasRenderingContext2D };

/**
 * @param sizeBoost 2D only: scales every point. The CPU path draws fewer
 *   points than WebGL; points sqrt(webglCount / count) times larger keep the
 *   same coverage and brightness.
 */
export function createRenderer(
  backend: Backend,
  canvas: HTMLCanvasElement,
  meta: Float32Array,
  count: number,
  sizeBoost = 1
): FieldRenderer {
  if (backend.kind === 'webgl') return createGLRenderer(backend.gl, canvas, meta, count);
  return create2DRenderer(backend.ctx, canvas, meta, count, sizeBoost);
}

const VERT = `attribute vec4 aDyn,aColA,aColB;attribute vec3 aMix,aMeta;
uniform mat3 uRot;uniform vec2 uOffset;uniform vec4 uNameCol;
uniform float uScale,uCamZ,uF,uAspect,uPointPx,uFade,uWave,uGain,uPing,uFocus[${MAX_LAYERS}],uAnyFocus,uNetA,uNetB,uNameSize,uNameAlpha;
varying vec3 vColor;varying float vAlpha;
void main(){
vec3 p=uRot*(aDyn.xyz*uScale);float zc=max(uCamZ-p.z,.1);
gl_Position=vec4(vec2(p.x*uF/uAspect,p.y*uF)+uOffset*zc,0.,zc);
float heat=aDyn.w,formed=aMix.x,t=aMix.y,named=aMix.z;
vec4 col=mix(mix(aColA,aColB,t),uNameCol,named);
float net=mix(uNetA,uNetB,t)*(1.-named),focus=0.;
int id=int(aMeta.x+.5);
for(int i=0;i<${MAX_LAYERS};i++){
if(id<10&&i==id)focus=uFocus[i];
if(id>=10&&id<${HALO_ID}&&(i==id-10||i==id-9))focus=max(focus,uFocus[i]*.8);
}
focus*=net;
float pulse=id>=${HALO_ID}?0.:exp(-pow((aMeta.z-uWave)*2.4,2.))*formed*net*uGain;
float ping=(id==0?uPing:(id==10?uPing*.45:0.))*net,node=aMeta.y*net;
float dim=1.-uAnyFocus*net*.6*(1.-focus);
gl_PointSize=uPointPx*(uCamZ/zc)*col.w*mix(1.,uNameSize,named)*(1.+heat*.8+focus*.32+ping*.5+pulse*(.5+node*.5));
vec3 base=mix(vec3(.4,.39,.37),col.rgb,formed)*(.86+focus*.46+ping*.7);
vec3 lit=mix(base,vec3(1.,.55,.28),min(1.,pulse*.85));
vColor=mix(lit,mix(vec3(1.,.38,.12),vec3(1.,.88,.7),heat*heat),smoothstep(.1,.85,heat));
float a=mix(.27,.45-node*.08,formed)*(1.+min(1.6,pulse)*.9+ping*.8);
vAlpha=uFade*dim*clamp(1.25-(zc-uCamZ)*.35,.2,1.)*a*mix(1.,uNameAlpha,named);
}`;

const FRAG = `precision mediump float;varying vec3 vColor;varying float vAlpha;
void main(){float a=smoothstep(.5,.05,length(gl_PointCoord-.5))*vAlpha;if(a<.004)discard;gl_FragColor=vec4(vColor*a,a);}`;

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

function createGLRenderer(
  gl: WebGLRenderingContext,
  canvas: HTMLCanvasElement,
  meta: Float32Array,
  count: number
): FieldRenderer {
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

  const mkBuf = (dataOrBytes: Float32Array | number, usage: number, attrs: [string, number, number, number][]) => {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, dataOrBytes as number, usage);
    for (const [name, sz, stride, off] of attrs) {
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, sz, gl.FLOAT, false, stride, off);
    }
    return buf;
  };
  const metaBuf = mkBuf(meta, gl.STATIC_DRAW, [['aMeta', 3, 12, 0]]);
  const colABuf = mkBuf(count * 16, gl.DYNAMIC_DRAW, [['aColA', 4, 16, 0]]);
  const colBBuf = mkBuf(count * 16, gl.DYNAMIC_DRAW, [['aColB', 4, 16, 0]]);
  const dynBuf = mkBuf(count * 28, gl.DYNAMIC_DRAW, [['aDyn', 4, 28, 0], ['aMix', 3, 28, 16]]);

  const loc = (n: string) => gl.getUniformLocation(program, n);
  const u = {
    rot: loc('uRot'), scale: loc('uScale'), camZ: loc('uCamZ'), f: loc('uF'),
    aspect: loc('uAspect'), offset: loc('uOffset'), pointPx: loc('uPointPx'),
    fade: loc('uFade'), wave: loc('uWave'), gain: loc('uGain'), ping: loc('uPing'),
    focus: loc('uFocus'), anyFocus: loc('uAnyFocus'), netA: loc('uNetA'), netB: loc('uNetB'),
    nameCol: loc('uNameCol'), nameSize: loc('uNameSize'), nameAlpha: loc('uNameAlpha'),
  };

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  // Additive: dense cores bloom, sparse filaments stay delicate.
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);
  gl.uniform4f(u.nameCol, NAME_COL[0], NAME_COL[1], NAME_COL[2], 1);

  return {
    kind: 'webgl',
    setColors(a, b) {
      gl.bindBuffer(gl.ARRAY_BUFFER, colABuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, a);
      gl.bindBuffer(gl.ARRAY_BUFFER, colBBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, b);
    },
    resize(cssW, cssH, dpr) {
      const w = Math.max(1, Math.round(cssW * dpr));
      const h = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    },
    draw(p, dyn, n) {
      const u1 = (l: WebGLUniformLocation | null, v: number) => gl.uniform1f(l, v);
      gl.uniformMatrix3fv(u.rot, false, p.rot);
      u1(u.scale, p.scale);
      u1(u.camZ, p.camZ);
      u1(u.f, p.f);
      u1(u.aspect, p.aspect);
      gl.uniform2f(u.offset, p.cx, p.cy);
      u1(u.pointPx, p.pointPx);
      u1(u.fade, p.fade);
      u1(u.wave, p.wave);
      u1(u.gain, p.gain);
      u1(u.ping, p.ping);
      gl.uniform1fv(u.focus, p.focus);
      u1(u.anyFocus, p.anyFocus);
      u1(u.netA, p.netA);
      u1(u.netB, p.netB);
      u1(u.nameSize, p.nameSize);
      u1(u.nameAlpha, p.nameAlpha);
      gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn.subarray(0, n * 7));
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, n);
    },
    destroy() {
      [metaBuf, colABuf, colBBuf, dynBuf].forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}

/**
 * Buffer resolution: at most 0.6 buffer px per CSS px and 200k buffer pixels
 * (about 0.4 per CSS px on a 1440×900 canvas). The browser's upscaling turns
 * each splat into a soft dot, like the sprite's falloff.
 */
const PIXEL_BUDGET = 200_000;
const MAX_SCALE = 0.6;
/** Area under the point sprite's falloff, per (point size)²: splats keep this energy. */
const SPRITE_ENERGY = 0.2694;
/** Below this size (buffer px) a point is one bilinear splat; above, a drawn disc. */
const SPLAT_BELOW = 2.6;
const LUT_SIZE = 64;

function create2DRenderer(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  meta: Float32Array,
  count: number,
  sizeBoost: number
): FieldRenderer {

  const ids = new Uint8Array(count);
  const node = new Float32Array(count);
  const along = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    ids[i] = Math.floor(meta[i * 3] + 0.5);
    node[i] = meta[i * 3 + 1];
    along[i] = meta[i * 3 + 2];
  }

  // Sprite falloff, smoothstep(0.5, 0.05, d), indexed by d² in [0, 0.25).
  const lut = new Float32Array(LUT_SIZE + 1);
  for (let k = 0; k <= LUT_SIZE; k += 1) {
    const d = Math.sqrt((k / LUT_SIZE) * 0.25);
    const t = Math.min(1, Math.max(0, (0.5 - d) / 0.45));
    lut[k] = t * t * (3 - 2 * t);
  }
  const lutScale = LUT_SIZE / 0.25;

  let colA: Float32Array = new Float32Array(count * 4);
  let colB: Float32Array = colA;
  let W = 1;
  let H = 1;
  let bs = 1;
  let dpr = 1;
  let acc = new Float32Array(4);
  let image: ImageData | null = null;
  // Rows touched last frame, so clearing and writing skip the empty bands.
  let rowMin = 0;
  let rowMax = -1;

  return {
    kind: '2d',
    setColors(a, b) {
      colA = a;
      colB = b;
    },
    resize(cssW, cssH, d) {
      dpr = d;
      bs = Math.min(MAX_SCALE, Math.sqrt(PIXEL_BUDGET / Math.max(1, cssW * cssH)));
      const w = Math.max(1, Math.round(cssW * bs));
      const h = Math.max(1, Math.round(cssH * bs));
      if (w === W && h === H && image) return;
      W = w;
      H = h;
      canvas.width = W;
      canvas.height = H;
      acc = new Float32Array(W * H * 4);
      image = ctx.createImageData(W, H);
      rowMin = 0;
      rowMax = H - 1;
    },
    draw(p, dyn, n) {
      if (!image) return;
      const data = image.data;
      const prevMin = rowMin;
      const prevMax = rowMax;
      if (prevMax >= prevMin) acc.fill(0, prevMin * W * 4, (prevMax + 1) * W * 4);
      let top = H;
      let bottom = -1;

      const { rot, scale, camZ, f, cx, cy, fade, wave, gain, focus, anyFocus, netA, netB, nameSize, nameAlpha } = p;
      const r0 = rot[0] * scale;
      const r1 = rot[1] * scale;
      const r2 = rot[2] * scale;
      const r3 = rot[3] * scale;
      const r4 = rot[4] * scale;
      const r5 = rot[5] * scale;
      const r6 = rot[6] * scale;
      const r7 = rot[7] * scale;
      const r8 = rot[8] * scale;
      const fx = f / p.aspect;
      const halfW = W / 2;
      const halfH = H / 2;
      // Device px → buffer px; WebGL never draws a point under 1 device px.
      const toBuf = bs / dpr;
      const sizeBase = p.pointPx * toBuf * sizeBoost;
      const minEnergy = toBuf * toBuf;
      const ping = p.ping;
      const W4 = W * 4;
      const ca = colA;
      const cb = colB;

      for (let i = 0; i < n; i += 1) {
        const o = i * 7;
        const x = dyn[o];
        const y = dyn[o + 1];
        const z = dyn[o + 2];
        const zc = Math.max(camZ - (r2 * x + r5 * y + r8 * z), 0.1);
        const izc = 1 / zc;
        const sx = ((r0 * x + r3 * y + r6 * z) * fx * izc + cx + 1) * halfW;
        const sy = (1 - ((r1 * x + r4 * y + r7 * z) * f * izc + cy)) * halfH;
        if (sx < -8 || sx > W + 8 || sy < -8 || sy > H + 8) continue;

        const heat = dyn[o + 3];
        const formed = dyn[o + 4];
        const t = dyn[o + 5];
        const named = dyn[o + 6];
        const c = i * 4;
        const it = 1 - t;
        const un = 1 - named;
        const net = (netA * it + netB * t) * un;

        const id = ids[i];
        let foc = 0;
        if (id < 10) {
          if (id < MAX_LAYERS) foc = focus[id];
        } else if (id < HALO_ID) {
          const l = id - 10;
          if (l < MAX_LAYERS) foc = focus[l] * 0.8;
          if (l + 1 < MAX_LAYERS) foc = Math.max(foc, focus[l + 1] * 0.8);
        }
        foc *= net;
        let pulse = 0;
        if (id < HALO_ID && gain > 0) {
          const q = (along[i] - wave) * 2.4;
          pulse = Math.exp(-q * q) * formed * net * gain;
        }
        const pg = (id === 0 ? ping : id === 10 ? ping * 0.45 : 0) * net;
        const nd = node[i] * net;
        const dim = 1 - anyFocus * net * 0.6 * (1 - foc);
        const depthFade = Math.min(1, Math.max(0.2, 1.25 - (zc - camZ) * 0.35));
        const a0 = (0.27 + (0.45 - nd * 0.08 - 0.27) * formed) * (1 + Math.min(1.6, pulse) * 0.9 + pg * 0.8);
        const alpha = fade * dim * depthFade * a0 * (un + nameAlpha * named);
        if (alpha < 0.004) continue;

        const w = (ca[c + 3] * it + cb[c + 3] * t) * un + named;
        const size =
          sizeBase *
          (camZ * izc) *
          w *
          (un + nameSize * named) *
          (1 + heat * 0.8 + foc * 0.32 + pg * 0.5 + pulse * (0.5 + nd * 0.5));

        // Colour: the shader's base → pulse → heat mix.
        const bright = 0.86 + foc * 0.46 + pg * 0.7;
        let red = (0.4 + ((ca[c] * it + cb[c] * t) * un + NAME_COL[0] * named - 0.4) * formed) * bright;
        let green = (0.39 + ((ca[c + 1] * it + cb[c + 1] * t) * un + NAME_COL[1] * named - 0.39) * formed) * bright;
        let blue = (0.37 + ((ca[c + 2] * it + cb[c + 2] * t) * un + NAME_COL[2] * named - 0.37) * formed) * bright;
        if (pulse > 0) {
          const m = Math.min(1, pulse * 0.85);
          red += (1 - red) * m;
          green += (0.55 - green) * m;
          blue += (0.28 - blue) * m;
        }
        if (heat > 0.1) {
          const hh = heat * heat;
          let m = Math.min(1, (heat - 0.1) / 0.75);
          m = m * m * (3 - 2 * m);
          red += (1 - red) * m;
          green += (0.38 + 0.5 * hh - green) * m;
          blue += (0.12 + 0.58 * hh - blue) * m;
        }

        if (size < SPLAT_BELOW) {
          // One bilinear splat that carries the sprite's energy.
          const e = alpha * Math.max(SPRITE_ENERGY * size * size, minEnergy);
          const gx = sx - 0.5;
          const gy = sy - 0.5;
          const ix = Math.floor(gx);
          const iy = Math.floor(gy);
          const tx = gx - ix;
          const ty = gy - iy;
          if (iy + 1 < 0 || iy >= H || ix + 1 < 0 || ix >= W) continue;
          if (iy < top) top = Math.max(0, iy);
          if (iy + 1 > bottom) bottom = Math.min(H - 1, iy + 1);
          for (let yy = 0; yy < 2; yy += 1) {
            const py = iy + yy;
            if (py < 0 || py >= H) continue;
            const wy = (yy === 0 ? 1 - ty : ty) * e;
            const row = py * W4;
            for (let xx = 0; xx < 2; xx += 1) {
              const px = ix + xx;
              if (px < 0 || px >= W) continue;
              const wgt = (xx === 0 ? 1 - tx : tx) * wy;
              const k = row + px * 4;
              acc[k] += red * wgt;
              acc[k + 1] += green * wgt;
              acc[k + 2] += blue * wgt;
              acc[k + 3] += wgt;
            }
          }
        } else {
          // A disc with the sprite's falloff.
          const r = size * 0.5;
          const x0 = Math.max(0, Math.ceil(sx - r - 0.5));
          const x1 = Math.min(W - 1, Math.floor(sx + r - 0.5));
          const y0 = Math.max(0, Math.ceil(sy - r - 0.5));
          const y1 = Math.min(H - 1, Math.floor(sy + r - 0.5));
          if (x0 > x1 || y0 > y1) continue;
          if (y0 < top) top = y0;
          if (y1 > bottom) bottom = y1;
          const inv = lutScale / (size * size);
          for (let py = y0; py <= y1; py += 1) {
            const dy = py + 0.5 - sy;
            const dy2 = dy * dy;
            const row = py * W4;
            for (let px = x0; px <= x1; px += 1) {
              const dx = px + 0.5 - sx;
              const q = (dx * dx + dy2) * inv;
              if (q >= LUT_SIZE) continue;
              const wgt = lut[q | 0] * alpha;
              const k = row + px * 4;
              acc[k] += red * wgt;
              acc[k + 1] += green * wgt;
              acc[k + 2] += blue * wgt;
              acc[k + 3] += wgt;
            }
          }
        }
      }

      // Write the rows drawn this frame or last frame (to clear them).
      const from = Math.min(top, prevMin);
      const to = Math.max(bottom, prevMax);
      for (let py = Math.max(0, from); py <= Math.min(H - 1, to); py += 1) {
        const end = (py + 1) * W4;
        for (let k = py * W4; k < end; k += 4) {
          const a = acc[k + 3];
          if (a < 0.002) {
            data[k + 3] = 0;
            continue;
          }
          // Premultiplied sums, clamped like an 8-bit framebuffer, written
          // back as straight colour.
          const s = a > 1 ? 255 : 255 / a;
          data[k] = acc[k] * s;
          data[k + 1] = acc[k + 1] * s;
          data[k + 2] = acc[k + 2] * s;
          data[k + 3] = a * 255;
        }
      }
      rowMin = top;
      rowMax = bottom;
      if (to >= from) {
        const y = Math.max(0, from);
        ctx.putImageData(image, 0, 0, 0, y, W, Math.min(H - 1, to) - y + 1);
      }
    },
    destroy() {
      image = null;
    },
  };
}
