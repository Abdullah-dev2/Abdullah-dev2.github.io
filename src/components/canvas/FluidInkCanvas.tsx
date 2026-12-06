import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/motion';
import { getClampedDpr } from '../../lib/webgl';

export const FLUID_BLOOM_EVENT = 'portfolio:fluid-bloom';

export function triggerFluidBloom(x?: number, y?: number): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(FLUID_BLOOM_EVENT, {
      detail: { x, y },
    })
  );
}

// Daylight watercolor ink palette matching Crisp Studio Daylight + suit navy + tie burgundy whisper
const INK_PALETTE: [number, number, number][] = [
  [0.106, 0.302, 0.494], // #1B4D7E deep steel cobalt (primary)
  [0.145, 0.388, 0.922], // #2563EB bright royal cobalt
  [0.055, 0.545, 0.84],  // #0E8BD6 airy cerulean
  [0.22, 0.42, 0.68],    // #386BAD slate denim
  [0.49, 0.16, 0.24],    // #7D293E subtle burgundy whisper
];

interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  attach: (unit: number) => number;
}

interface DoubleFBO {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: FBO;
  write: FBO;
  swap: () => void;
}

const BASE_VERTEX = `
  precision highp float;
  attribute vec2 aPosition;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform vec2 texelSize;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const CLEAR_FRAG = `
  precision mediump float;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float value;
  void main() {
    gl_FragColor = value * texture2D(uTexture, vUv);
  }
`;

const SPLAT_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float aspectRatio;
  uniform vec3 color;
  uniform vec2 point;
  uniform float radius;
  void main() {
    vec2 p = vUv - point.xy;
    p.x *= aspectRatio;
    vec3 splat = exp(-dot(p, p) / radius) * color;
    vec3 base = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + splat, 1.0);
  }
`;

const ADVECTION_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 texelSize;
  uniform float dt;
  uniform float dissipation;
  void main() {
    vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
    vec4 result = texture2D(uSource, clamp(coord, vec2(0.001), vec2(0.999)));
    float decay = 1.0 + dissipation * dt;
    gl_FragColor = result / decay;
  }
`;

const DIVERGENCE_FRAG = `
  precision mediump float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;
    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) L = -C.x;
    if (vR.x > 1.0) R = -C.x;
    if (vT.y > 1.0) T = -C.y;
    if (vB.y < 0.0) B = -C.y;
    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`;

const CURL_FRAG = `
  precision mediump float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    float vorticity = R - L - T + B;
    gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
  }
`;

const VORTICITY_FRAG = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform float curl;
  uniform float dt;
  void main() {
    float L = texture2D(uCurl, vL).x;
    float R = texture2D(uCurl, vR).x;
    float T = texture2D(uCurl, vT).x;
    float B = texture2D(uCurl, vB).x;
    float C = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= curl * C;
    force.y *= -1.0;
    vec2 vel = texture2D(uVelocity, vUv).xy + force * dt;
    vel = clamp(vel, vec2(-900.0), vec2(900.0));
    gl_FragColor = vec4(vel, 0.0, 1.0);
  }
`;

const PRESSURE_FRAG = `
  precision mediump float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float divergence = texture2D(uDivergence, vUv).x;
    float pressure = (L + R + B + T - divergence) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`;

const GRAD_SUBTRACT_FRAG = `
  precision mediump float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

// Watercolor optical shading over warm gallery cotton paper (#F7F7F5)
const DISPLAY_FRAG = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uTexture;
  uniform vec3 uPaper;
  void main() {
    vec3 c = texture2D(uTexture, vUv).rgb;
    float lumC = max(c.r, max(c.g, c.b));
    float lumL = length(texture2D(uTexture, vL).rgb);
    float lumR = length(texture2D(uTexture, vR).rgb);
    float lumT = length(texture2D(uTexture, vT).rgb);
    float lumB = length(texture2D(uTexture, vB).rgb);

    // Subtle silk ripple specular highlight along pigment ridges
    float dx = lumR - lumL;
    float dy = lumT - lumB;
    float edgeHighlight = clamp(length(vec2(dx, dy)) * 1.45, 0.0, 0.22);

    // Normalize pigment hue while keeping density smooth & airy over white paper
    float density = 1.0 - exp(-lumC * 1.35);
    float alpha = clamp(density * 0.44, 0.0, 0.44);
    vec3 hue = lumC > 0.0005 ? clamp(c / lumC, 0.0, 1.0) : uPaper;

    // Slight watercolor pooling edge darkening + luminous top wash
    vec3 pigmented = mix(uPaper, mix(hue, vec3(0.92, 0.96, 1.0), edgeHighlight * 0.65), alpha);

    // Subtle soft ambient paper wash near upper right so rest state feels alive & sunlit
    float ambient = exp(-dot((vUv - vec2(0.76, 0.78)) * vec2(1.15, 1.35), (vUv - vec2(0.76, 0.78)) * vec2(1.15, 1.35)) * 2.1);
    float ambient2 = exp(-dot((vUv - vec2(0.16, 0.22)) * vec2(1.25, 1.25), (vUv - vec2(0.16, 0.22)) * vec2(1.25, 1.25)) * 2.4);
    vec3 washed = mix(pigmented, vec3(0.84, 0.90, 0.97), ambient * 0.24);
    washed = mix(washed, vec3(0.93, 0.89, 0.91), ambient2 * 0.14);

    gl_FragColor = vec4(washed, 1.0);
  }
`;

interface CompiledProgram {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
  shaders: WebGLShader[];
}

function compileShader(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  vsSource: string,
  fsSource: string
): CompiledProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, 'aPosition');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (info) {
      uniforms[info.name] = gl.getUniformLocation(program, info.name);
    }
  }
  return { program, uniforms, shaders: [vs, fs] };
}

function isRenderTargetSupported(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  internalFormat: number,
  format: number,
  type: number
): boolean {
  const tex = gl.createTexture();
  const fbo = gl.createFramebuffer();
  if (!tex || !fbo) {
    if (tex) gl.deleteTexture(tex);
    if (fbo) gl.deleteFramebuffer(fbo);
    return false;
  }
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(fbo);
  gl.deleteTexture(tex);
  return status === gl.FRAMEBUFFER_COMPLETE;
}

function initWebGLFluid(canvas: HTMLCanvasElement): (() => void) | null {
  const params: WebGLContextAttributes = {
    alpha: false,
    depth: false,
    stencil: false,
    antialias: false,
    preserveDrawingBuffer: false,
    powerPreference: 'default',
  };

  let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
  let isWebGL2 = false;

  try {
    const gl2 = canvas.getContext('webgl2', params) as WebGL2RenderingContext | null;
    if (gl2) {
      gl = gl2;
      isWebGL2 = true;
    } else {
      gl = canvas.getContext('webgl', params) as WebGLRenderingContext | null;
    }
  } catch {
    return null;
  }

  if (!gl) return null;

  let internalFormat: number;
  let format: number;
  let texType: number;
  let filtering: number;

  if (isWebGL2) {
    const gl2 = gl as WebGL2RenderingContext;
    const extColor = gl2.getExtension('EXT_color_buffer_float');
    const extHalfLinear = gl2.getExtension('OES_texture_half_float_linear');
    gl2.getExtension('OES_texture_float_linear');
    if (!extColor) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return null;
    }
    internalFormat = gl2.RGBA16F;
    format = gl2.RGBA;
    texType = gl2.HALF_FLOAT;
    filtering = extHalfLinear ? gl.LINEAR : gl.LINEAR;
  } else {
    const extHalf = gl.getExtension('OES_texture_half_float');
    const extHalfLinear = gl.getExtension('OES_texture_half_float_linear');
    if (!extHalf) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return null;
    }
    internalFormat = gl.RGBA;
    format = gl.RGBA;
    texType = extHalf.HALF_FLOAT_OES;
    filtering = extHalfLinear ? gl.LINEAR : gl.NEAREST;
  }

  if (!isRenderTargetSupported(gl, internalFormat, format, texType)) {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }

  const clearProg = createProgram(gl, BASE_VERTEX, CLEAR_FRAG);
  const splatProg = createProgram(gl, BASE_VERTEX, SPLAT_FRAG);
  const advectProg = createProgram(gl, BASE_VERTEX, ADVECTION_FRAG);
  const divProg = createProgram(gl, BASE_VERTEX, DIVERGENCE_FRAG);
  const curlProg = createProgram(gl, BASE_VERTEX, CURL_FRAG);
  const vortProg = createProgram(gl, BASE_VERTEX, VORTICITY_FRAG);
  const pressProg = createProgram(gl, BASE_VERTEX, PRESSURE_FRAG);
  const gradProg = createProgram(gl, BASE_VERTEX, GRAD_SUBTRACT_FRAG);
  const displayProg = createProgram(gl, BASE_VERTEX, DISPLAY_FRAG);

  const allProgs = [
    clearProg,
    splatProg,
    advectProg,
    divProg,
    curlProg,
    vortProg,
    pressProg,
    gradProg,
    displayProg,
  ];
  if (allProgs.some((p) => !p)) {
    allProgs.forEach((p) => {
      if (!p) return;
      p.shaders.forEach((s) => gl!.deleteShader(s));
      gl!.deleteProgram(p.program);
    });
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }

  const createdTextures: WebGLTexture[] = [];
  const createdFbos: WebGLFramebuffer[] = [];

  const createFBO = (w: number, h: number, filter: number): FBO => {
    gl!.activeTexture(gl!.TEXTURE0);
    const texture = gl!.createTexture()!;
    createdTextures.push(texture);
    gl!.bindTexture(gl!.TEXTURE_2D, texture);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, filter);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, filter);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, internalFormat, w, h, 0, format, texType, null);

    const fbo = gl!.createFramebuffer()!;
    createdFbos.push(fbo);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, fbo);
    gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, texture, 0);
    gl!.viewport(0, 0, w, h);
    gl!.clear(gl!.COLOR_BUFFER_BIT);

    return {
      texture,
      fbo,
      width: w,
      height: h,
      texelSizeX: 1 / w,
      texelSizeY: 1 / h,
      attach(unit: number) {
        gl!.activeTexture(gl!.TEXTURE0 + unit);
        gl!.bindTexture(gl!.TEXTURE_2D, texture);
        return unit;
      },
    };
  };

  const createDoubleFBO = (w: number, h: number, filter: number): DoubleFBO => {
    let fbo1 = createFBO(w, h, filter);
    let fbo2 = createFBO(w, h, filter);
    return {
      width: w,
      height: h,
      texelSizeX: fbo1.texelSizeX,
      texelSizeY: fbo1.texelSizeY,
      get read() {
        return fbo1;
      },
      get write() {
        return fbo2;
      },
      swap() {
        const tmp = fbo1;
        fbo1 = fbo2;
        fbo2 = tmp;
      },
    };
  };

  const quadBuffer = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, -1, 1, 1, 1, -1, -1, 1, 1, 1, -1]),
    gl.STATIC_DRAW
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const blit = (target: FBO | null) => {
    if (!target) {
      gl!.viewport(0, 0, gl!.drawingBufferWidth, gl!.drawingBufferHeight);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    } else {
      gl!.viewport(0, 0, target.width, target.height);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, target.fbo);
    }
    gl!.drawArrays(gl!.TRIANGLES, 0, 6);
  };

  const simW = 128;
  const simH = 128;
  const dyeW = 512;
  const dyeH = 512;

  const velocity = createDoubleFBO(simW, simH, filtering);
  const dye = createDoubleFBO(dyeW, dyeH, filtering);
  const divergence = createFBO(simW, simH, gl.NEAREST);
  const curlFbo = createFBO(simW, simH, gl.NEAREST);
  const pressure = createDoubleFBO(simW, simH, gl.NEAREST);

  const resize = () => {
    const dpr = getClampedDpr(1.5);
    const width = Math.max(1, Math.floor(window.innerWidth * dpr));
    const height = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  };
  resize();

  let paletteIndex = 0;
  let lastActivityAt = performance.now();
  let lastTime = performance.now();
  let rafId = 0;
  let isDisposed = false;
  let isContextLost = false;

  const nextColor = (): [number, number, number] => {
    const color = INK_PALETTE[paletteIndex % INK_PALETTE.length];
    paletteIndex += 1;
    return color;
  };

  const splat = (
    x: number,
    y: number,
    dx: number,
    dy: number,
    color: [number, number, number],
    radius = 0.0028
  ) => {
    if (isDisposed || isContextLost) return;
    const aspect = canvas.width / Math.max(1, canvas.height);

    gl!.useProgram(splatProg!.program);
    gl!.uniform1i(splatProg!.uniforms.uTarget, velocity.read.attach(0));
    gl!.uniform1f(splatProg!.uniforms.aspectRatio, aspect);
    gl!.uniform2f(splatProg!.uniforms.point, x, y);
    gl!.uniform3f(splatProg!.uniforms.color, dx, dy, 0.0);
    gl!.uniform1f(splatProg!.uniforms.radius, radius);
    blit(velocity.write);
    velocity.swap();

    gl!.uniform1i(splatProg!.uniforms.uTarget, dye.read.attach(0));
    gl!.uniform3f(splatProg!.uniforms.color, color[0], color[1], color[2]);
    gl!.uniform1f(splatProg!.uniforms.radius, radius * 1.45);
    blit(dye.write);
    dye.swap();

    lastActivityAt = performance.now();
    ensureRunning();
  };

  const spawnBloom = (nx: number, ny: number, strength = 220) => {
    const lobes = 5;
    const baseAngle = Math.random() * Math.PI * 2;
    const baseColor = nextColor();
    const secondColor = INK_PALETTE[(paletteIndex + 1) % INK_PALETTE.length];
    for (let i = 0; i < lobes; i++) {
      const angle = baseAngle + (i / lobes) * Math.PI * 2;
      const col = i % 2 === 0 ? baseColor : secondColor;
      splat(
        nx + Math.cos(angle) * 0.012,
        ny + Math.sin(angle) * 0.012,
        Math.cos(angle) * strength,
        Math.sin(angle) * strength,
        [col[0] * 0.9, col[1] * 0.9, col[2] * 0.9],
        0.0046
      );
    }
  };

  // Gentle opening silk ribbons so the daylight paper feels immediately alive
  const runOpeningSwirl = () => {
    const c1 = INK_PALETTE[0];
    const c2 = INK_PALETTE[2];
    const c3 = INK_PALETTE[1];
    splat(0.18, 0.72, 260, -110, [c1[0] * 1.15, c1[1] * 1.15, c1[2] * 1.15], 0.0085);
    splat(0.32, 0.64, 210, 140, [c2[0] * 1.1, c2[1] * 1.1, c2[2] * 1.1], 0.0075);
    splat(0.78, 0.34, -240, 130, [c3[0] * 1.05, c3[1] * 1.05, c3[2] * 1.05], 0.0085);
    splat(0.68, 0.76, -150, -160, [c2[0] * 0.95, c2[1] * 0.95, c2[2] * 0.95], 0.007);
  };

  let prevX: number | null = null;
  let prevY: number | null = null;
  let strokeColor = nextColor();
  let moveSteps = 0;

  const handlePointerMove = (event: PointerEvent) => {
    const nx = event.clientX / Math.max(1, window.innerWidth);
    const ny = 1 - event.clientY / Math.max(1, window.innerHeight);
    if (prevX === null || prevY === null) {
      prevX = nx;
      prevY = ny;
      return;
    }
    const dx = nx - prevX;
    const dy = ny - prevY;
    prevX = nx;
    prevY = ny;
    if (Math.abs(dx) + Math.abs(dy) < 0.0006) return;

    moveSteps += 1;
    if (moveSteps % 42 === 0) {
      strokeColor = nextColor();
    }

    const boost = 4600;
    const speed = Math.min(1.4, Math.hypot(dx, dy) * 32);
    splat(
      nx,
      ny,
      Math.max(-420, Math.min(420, dx * boost)),
      Math.max(-420, Math.min(420, dy * boost)),
      [
        strokeColor[0] * (0.45 + speed * 0.45),
        strokeColor[1] * (0.45 + speed * 0.45),
        strokeColor[2] * (0.45 + speed * 0.45),
      ],
      0.0032
    );
  };

  const handlePointerLeave = () => {
    prevX = null;
    prevY = null;
  };

  const handlePointerDown = (event: PointerEvent) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea, select, [role="dialog"]')) {
      return;
    }
    const nx = event.clientX / Math.max(1, window.innerWidth);
    const ny = 1 - event.clientY / Math.max(1, window.innerHeight);
    spawnBloom(nx, ny, 260);
  };

  const handleCustomBloom = (event: Event) => {
    const detail = (event as CustomEvent<{ x?: number; y?: number }>).detail;
    const nx = typeof detail?.x === 'number' ? detail.x : 0.25 + Math.random() * 0.52;
    const ny = typeof detail?.y === 'number' ? detail.y : 0.3 + Math.random() * 0.45;
    spawnBloom(nx, ny, 310);
  };

  const step = (dt: number) => {
    gl!.disable(gl!.BLEND);

    // Curl
    gl!.useProgram(curlProg!.program);
    gl!.uniform2f(curlProg!.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl!.uniform1i(curlProg!.uniforms.uVelocity, velocity.read.attach(0));
    blit(curlFbo);

    // Vorticity confinement for silk swirls
    gl!.useProgram(vortProg!.program);
    gl!.uniform2f(vortProg!.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl!.uniform1i(vortProg!.uniforms.uVelocity, velocity.read.attach(0));
    gl!.uniform1i(vortProg!.uniforms.uCurl, curlFbo.attach(1));
    gl!.uniform1f(vortProg!.uniforms.curl, 24.0);
    gl!.uniform1f(vortProg!.uniforms.dt, dt);
    blit(velocity.write);
    velocity.swap();

    // Divergence
    gl!.useProgram(divProg!.program);
    gl!.uniform2f(divProg!.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl!.uniform1i(divProg!.uniforms.uVelocity, velocity.read.attach(0));
    blit(divergence);

    // Pressure decay
    gl!.useProgram(clearProg!.program);
    gl!.uniform1i(clearProg!.uniforms.uTexture, pressure.read.attach(0));
    gl!.uniform1f(clearProg!.uniforms.value, 0.82);
    blit(pressure.write);
    pressure.swap();

    // Jacobi pressure projection
    gl!.useProgram(pressProg!.program);
    gl!.uniform2f(pressProg!.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl!.uniform1i(pressProg!.uniforms.uDivergence, divergence.attach(0));
    for (let i = 0; i < 14; i++) {
      gl!.uniform1i(pressProg!.uniforms.uPressure, pressure.read.attach(1));
      blit(pressure.write);
      pressure.swap();
    }

    // Gradient subtract
    gl!.useProgram(gradProg!.program);
    gl!.uniform2f(gradProg!.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl!.uniform1i(gradProg!.uniforms.uPressure, pressure.read.attach(0));
    gl!.uniform1i(gradProg!.uniforms.uVelocity, velocity.read.attach(1));
    blit(velocity.write);
    velocity.swap();

    // Velocity advection
    gl!.useProgram(advectProg!.program);
    gl!.uniform2f(advectProg!.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl!.uniform1i(advectProg!.uniforms.uVelocity, velocity.read.attach(0));
    gl!.uniform1i(advectProg!.uniforms.uSource, velocity.read.attach(0));
    gl!.uniform1f(advectProg!.uniforms.dt, dt);
    gl!.uniform1f(advectProg!.uniforms.dissipation, 0.55);
    blit(velocity.write);
    velocity.swap();

    // Dye advection (gentle fade back to clean studio paper)
    gl!.uniform2f(advectProg!.uniforms.texelSize, dye.texelSizeX, dye.texelSizeY);
    gl!.uniform1i(advectProg!.uniforms.uVelocity, velocity.read.attach(0));
    gl!.uniform1i(advectProg!.uniforms.uSource, dye.read.attach(1));
    gl!.uniform1f(advectProg!.uniforms.dissipation, 0.42);
    blit(dye.write);
    dye.swap();

    // Display onto paper #F7F7F5
    gl!.useProgram(displayProg!.program);
    gl!.uniform2f(displayProg!.uniforms.texelSize, dye.texelSizeX, dye.texelSizeY);
    gl!.uniform1i(displayProg!.uniforms.uTexture, dye.read.attach(0));
    gl!.uniform3f(displayProg!.uniforms.uPaper, 0.9686, 0.9686, 0.9608);
    blit(null);
  };

  const renderFrame = (now: number) => {
    rafId = 0;
    if (isDisposed || isContextLost || document.hidden) return;
    const dt = Math.min((now - lastTime) / 1000, 0.033);
    lastTime = now;

    step(dt);

    // Sleep cleanly after 11s of no interaction once pigment has softly dissolved
    if (now - lastActivityAt < 11000) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  };

  const ensureRunning = () => {
    if (isDisposed || isContextLost || document.hidden || rafId !== 0) return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(renderFrame);
  };

  const handleVisibility = () => {
    if (!document.hidden && performance.now() - lastActivityAt < 11000) {
      ensureRunning();
    } else if (document.hidden && rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const handleResize = () => {
    if (isDisposed || isContextLost) return;
    resize();
    lastActivityAt = performance.now();
    ensureRunning();
  };

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    if (isDisposed) return;
    isContextLost = true;
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  canvas.addEventListener('webglcontextlost', handleContextLost, false);
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
  window.addEventListener('pointerdown', handlePointerDown, { passive: true });
  window.addEventListener(FLUID_BLOOM_EVENT, handleCustomBloom);
  window.addEventListener('resize', handleResize, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);

  // Seed opening ribbons and pre-step a few frames so first paint immediately shows silky swirls
  runOpeningSwirl();
  for (let i = 0; i < 6; i++) {
    step(0.016);
  }
  ensureRunning();

  return () => {
    isDisposed = true;
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerleave', handlePointerLeave);
    window.removeEventListener('pointerdown', handlePointerDown);
    window.removeEventListener(FLUID_BLOOM_EVENT, handleCustomBloom);
    window.removeEventListener('resize', handleResize);
    document.removeEventListener('visibilitychange', handleVisibility);
    if (!isContextLost) {
      createdTextures.forEach((t) => gl!.deleteTexture(t));
      createdFbos.forEach((f) => gl!.deleteFramebuffer(f));
      gl!.deleteBuffer(quadBuffer);
      allProgs.forEach((p) => {
        if (!p) return;
        p.shaders.forEach((s) => gl!.deleteShader(s));
        gl!.deleteProgram(p.program);
      });
      gl!.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}

interface InkBlob {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  color: string;
}

function initCanvas2DFallback(canvas: HTMLCanvasElement): (() => void) | null {
  let ctx: CanvasRenderingContext2D | null = null;
  try {
    ctx = canvas.getContext('2d');
  } catch {
    return null;
  }
  if (!ctx) return null;

  const colors = [
    '27, 77, 126',
    '37, 99, 235',
    '14, 139, 214',
    '125, 41, 62',
  ];
  let colorIdx = 0;
  const blobs: InkBlob[] = [];
  let rafId = 0;
  let isDisposed = false;

  const resize = () => {
    const dpr = getClampedDpr(1.5);
    canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const spawn = (x: number, y: number, vx: number, vy: number, radius: number, alpha: number) => {
    blobs.push({
      x,
      y,
      vx,
      vy,
      radius,
      alpha,
      color: colors[colorIdx % colors.length],
    });
    if (blobs.length > 75) blobs.shift();
    colorIdx += 1;
    ensureRunning();
  };

  const render = () => {
    rafId = 0;
    if (isDisposed || document.hidden) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx!.fillStyle = '#F7F7F5';
    ctx!.fillRect(0, 0, w, h);

    for (let i = blobs.length - 1; i >= 0; i--) {
      const b = blobs[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vx *= 0.96;
      b.vy *= 0.96;
      b.radius += 0.9;
      b.alpha *= 0.978;

      if (b.alpha < 0.004) {
        blobs.splice(i, 1);
        continue;
      }

      const grad = ctx!.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.radius);
      grad.addColorStop(0, `rgba(${b.color}, ${b.alpha.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(${b.color}, ${(b.alpha * 0.35).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${b.color}, 0)`);
      ctx!.fillStyle = grad;
      ctx!.beginPath();
      ctx!.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx!.fill();
    }

    if (blobs.length > 0) {
      rafId = window.requestAnimationFrame(render);
    }
  };

  const ensureRunning = () => {
    if (isDisposed || document.hidden || rafId !== 0) return;
    rafId = window.requestAnimationFrame(render);
  };

  let lastX = window.innerWidth * 0.5;
  let lastY = window.innerHeight * 0.5;
  const onMove = (e: PointerEvent) => {
    const vx = (e.clientX - lastX) * 0.16;
    const vy = (e.clientY - lastY) * 0.16;
    lastX = e.clientX;
    lastY = e.clientY;
    spawn(e.clientX, e.clientY, vx, vy, 90, 0.16);
  };

  const onDown = (e: PointerEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea, select, [role="dialog"]')) return;
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.random() * 0.5;
      spawn(e.clientX, e.clientY, Math.cos(ang) * 3.4, Math.sin(ang) * 3.4, 120, 0.22);
    }
  };

  const onBloom = () => {
    const cx = window.innerWidth * (0.25 + Math.random() * 0.5);
    const cy = window.innerHeight * (0.25 + Math.random() * 0.45);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      spawn(cx, cy, Math.cos(ang) * 3.8, Math.sin(ang) * 3.8, 140, 0.22);
    }
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener(FLUID_BLOOM_EVENT, onBloom);
  window.addEventListener('resize', resize, { passive: true });

  // Soft initial watercolor blobs
  spawn(window.innerWidth * 0.22, window.innerHeight * 0.28, 1.8, 0.6, 220, 0.18);
  spawn(window.innerWidth * 0.78, window.innerHeight * 0.34, -1.4, 0.8, 250, 0.16);
  spawn(window.innerWidth * 0.64, window.innerHeight * 0.72, -1.2, -0.7, 210, 0.13);

  return () => {
    isDisposed = true;
    if (rafId !== 0) window.cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener(FLUID_BLOOM_EVENT, onBloom);
    window.removeEventListener('resize', resize);
  };
}

export function FluidInkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [staticFallback, setStaticFallback] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setStaticFallback(true);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const webglCleanup = initWebGLFluid(canvas);
    if (webglCleanup) {
      return webglCleanup;
    }

    const canvas2dCleanup = initCanvas2DFallback(canvas);
    if (canvas2dCleanup) {
      return canvas2dCleanup;
    }

    setStaticFallback(true);
    return undefined;
  }, []);

  if (staticFallback) {
    return (
      <div
        aria-hidden="true"
        data-testid="fluid-static-wash"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(60% 50% at 78% 18%, rgba(27, 77, 126, 0.11), transparent 70%), radial-gradient(48% 44% at 16% 78%, rgba(125, 41, 62, 0.06), transparent 70%), #F7F7F5',
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="fluid-ink-canvas"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
