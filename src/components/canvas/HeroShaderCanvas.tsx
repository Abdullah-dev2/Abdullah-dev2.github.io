import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion } from '../../lib/motion';
import { getClampedDpr, observeElementVisibility } from '../../lib/webgl';

export interface HeroShaderCanvasProps {
  className?: string;
}

const PALETTE = {
  obsidian: 0x07080a,
  graphite: 0x161920,
  bone: 0xf4f0e8,
  signal: 0xff5c1a,
  telemetry: 0xc8ff3d,
} as const;

const SIMPLEX_FIELD_GLSL = /* glsl */ `
vec3 mod289(vec3 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 mod289(vec4 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 permute(vec4 x) {
  return mod289(((x * 34.0) + 1.0) * x);
}

vec4 taylorInvSqrt(vec4 r) {
  return 1.79284291400159 - 0.85373472095314 * r;
}

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(
    permute(
      permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
      i.y + vec4(0.0, i1.y, i2.y, 1.0)
    ) +
    i.x + vec4(0.0, i1.x, i2.x, 1.0)
  );

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float sampleFieldHeight(
  vec2 planeXy,
  float timeVal,
  vec2 pointerNdc,
  float pointerVel,
  float scrollVal,
  out float rippleEnergy
) {
  float macro = snoise(vec3(planeXy * 0.34 + vec2(0.0, scrollVal * 0.45), timeVal * 0.13)) * 0.68;
  float ridge = snoise(vec3(planeXy * 0.78 + vec2(3.4, -1.8), timeVal * 0.21)) * 0.25;
  float micro = snoise(vec3(planeXy * 1.55 - vec2(1.9, 2.7), timeVal * 0.30)) * 0.08;

  vec2 pointerTarget = vec2(pointerNdc.x * 5.2, pointerNdc.y * 3.3);
  vec2 delta = planeXy - pointerTarget;
  float dist2 = dot(delta, delta);
  float dist = sqrt(dist2);
  float gaussian = exp(-dist2 * 0.42);
  float wave = sin(dist * 4.8 - timeVal * 3.6);
  float velBoost = 0.14 + clamp(pointerVel, 0.0, 1.4) * 0.28;

  rippleEnergy = gaussian * (0.45 + 0.55 * abs(wave));
  float rippleDisp = gaussian * wave * velBoost;

  return macro + ridge + micro + rippleDisp;
}
`;

const FIELD_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform vec2 uPointer;
uniform float uPointerVelocity;
uniform float uScroll;

varying vec2 vUv;
varying vec3 vViewPos;
varying float vElevation;
varying float vRipple;

${SIMPLEX_FIELD_GLSL}

void main() {
  float ripple = 0.0;
  float elevation = sampleFieldHeight(
    position.xy,
    uTime,
    uPointer,
    uPointerVelocity,
    uScroll,
    ripple
  );

  vec3 displaced = position;
  displaced.z += elevation;

  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  vUv = uv;
  vViewPos = mvPosition.xyz;
  vElevation = elevation;
  vRipple = ripple;

  gl_Position = projectionMatrix * mvPosition;
}
`;

const FIELD_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uObsidian;
uniform vec3 uGraphite;
uniform vec3 uBone;
uniform vec3 uSignal;
uniform vec3 uTelemetry;
uniform float uOpacity;

varying vec2 vUv;
varying vec3 vViewPos;
varying float vElevation;
varying float vRipple;

void main() {
  vec3 dpdx = dFdx(vViewPos);
  vec3 dpdy = dFdy(vViewPos);
  vec3 crossN = cross(dpdx, dpdy);
  float crossLen = length(crossN);
  vec3 viewNormal = crossLen > 0.00001 ? crossN / crossLen : vec3(0.0, 0.0, 1.0);
  if (!gl_FrontFacing) {
    viewNormal = -viewNormal;
  }

  vec3 viewDir = normalize(-vViewPos);
  float ndotv = clamp(dot(viewDir, viewNormal), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 2.8);

  vec3 keyLightDir = normalize(vec3(0.42, 0.72, 0.54));
  float keyDiff = clamp(dot(viewNormal, keyLightDir), 0.0, 1.0);

  float normHeight = clamp(vElevation * 0.5 + 0.48, 0.0, 1.0);
  vec3 baseColor = mix(
    uObsidian,
    uGraphite,
    smoothstep(0.14, 0.86, normHeight) * 0.85 + keyDiff * 0.34
  );

  // Subtle metallic rim catchlight in view space
  baseColor += uGraphite * fresnel * 0.62 + uBone * pow(fresnel, 2.1) * 0.07;

  // Anti-aliased topographic contour isolines
  float freqMain = 10.5;
  float isoMain = abs(fract(vElevation * freqMain - 0.5) - 0.5) / max(fwidth(vElevation * freqMain), 0.0005);
  float contourMain = 1.0 - smoothstep(0.0, 1.35, isoMain);

  float freqSub = 21.0;
  float isoSub = abs(fract(vElevation * freqSub - 0.5) - 0.5) / max(fwidth(vElevation * freqSub), 0.0005);
  float contourSub = (1.0 - smoothstep(0.0, 1.05, isoSub)) * 0.24;

  float ridgeEnergy = smoothstep(0.08, 0.78, vElevation);
  float crestEnergy = smoothstep(0.56, 0.96, vElevation);
  float rippleGlow = clamp(vRipple, 0.0, 1.0);

  vec3 isoHue = mix(uBone * 0.28, uSignal, clamp(ridgeEnergy * 0.92 + rippleGlow * 0.65, 0.0, 1.0));
  isoHue = mix(isoHue, uTelemetry, clamp(crestEnergy * 0.68 + rippleGlow * 0.22, 0.0, 0.82));

  vec3 color = baseColor;
  color += isoHue * contourMain * (0.42 + ridgeEnergy * 0.68 + rippleGlow * 0.48);
  color += mix(uGraphite, uSignal, ridgeEnergy * 0.55) * contourSub;
  color += uSignal * fresnel * (0.16 + rippleGlow * 0.26);
  color += uTelemetry * crestEnergy * fresnel * 0.18;

  // Asymmetric mask: keep left editorial zone low-glare so display type stays sharp
  float edgeX = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.84, 1.0, vUv.x));
  float edgeY = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));
  float editorialMask = mix(0.28, 1.0, smoothstep(0.06, 0.56, vUv.x));
  float alpha = edgeX * edgeY * editorialMask * uOpacity;

  gl_FragColor = vec4(color, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const POINTS_VERTEX_SHADER = /* glsl */ `
attribute float aSeed;
attribute float aScale;
attribute float aColorMix;

uniform float uTime;
uniform vec2 uPointer;
uniform float uPointerVelocity;
uniform float uScroll;
uniform float uPixelRatio;

varying float vColorMix;
varying float vAlpha;

${SIMPLEX_FIELD_GLSL}

void main() {
  float ripple = 0.0;
  float fieldHeight = sampleFieldHeight(
    position.xy,
    uTime,
    uPointer,
    uPointerVelocity,
    uScroll,
    ripple
  );

  vec3 nodePos = position;
  nodePos.z = fieldHeight + 0.22 + sin(uTime * 0.75 + aSeed * 6.2831) * 0.14 + ripple * 0.28;

  vec4 mvPosition = modelViewMatrix * vec4(nodePos, 1.0);
  gl_PointSize = aScale * uPixelRatio * (19.0 / max(-mvPosition.z, 1.0));

  float radialMask = 1.0 - smoothstep(4.2, 6.4, length(position.xy * vec2(0.82, 1.15)));
  float leftCalm = mix(0.25, 1.0, smoothstep(-5.5, 1.2, position.x));
  vColorMix = aColorMix;
  vAlpha = radialMask * leftCalm * (0.55 + ripple * 0.45);

  gl_Position = projectionMatrix * mvPosition;
}
`;

const POINTS_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uBone;
uniform vec3 uSignal;
uniform vec3 uTelemetry;
uniform float uOpacity;

varying float vColorMix;
varying float vAlpha;

void main() {
  float dist = length(gl_PointCoord - vec2(0.5));
  if (dist > 0.5) discard;

  float core = 1.0 - smoothstep(0.12, 0.5, dist);
  vec3 color = uBone;
  if (vColorMix > 1.5) {
    color = uTelemetry;
  } else if (vColorMix > 0.5) {
    color = uSignal;
  }

  gl_FragColor = vec4(color, core * vAlpha * uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function buildParticleGeometry(count: number, width: number, height: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const scales = new Float32Array(count);
  const colorMix = new Float32Array(count);

  const goldenRatio = 0.61803398875;

  for (let i = 0; i < count; i += 1) {
    // Low-discrepancy stratified sequence for balanced architectural distribution
    const u = ((i + 0.5) / count + ((i * goldenRatio) % 1) * 0.18) % 1;
    const v = (i * goldenRatio) % 1;
    const x = (u - 0.5) * width * 0.92;
    const y = (v - 0.5) * height * 0.9;

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = 0;

    seeds[i] = (i * 0.371) % 1;
    scales[i] = 1.35 + ((i * 7) % 5) * 0.32;

    if (i % 9 === 0) {
      colorMix[i] = 2.0; // Telemetry Lime accent node
    } else if (i % 4 === 0) {
      colorMix[i] = 1.0; // Signal Vermilion node
    } else {
      colorMix[i] = 0.0; // Warm Bone node
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));
  return geometry;
}

/**
 * Architectural CSS + geometric SVG contour backdrop rendered inside Suspense,
 * ErrorBoundary, when WebGL is unsupported, or under `prefers-reduced-motion`.
 */
export function HeroFallbackSurface({ className = '' }: HeroShaderCanvasProps) {
  return (
    <div
      data-testid="hero-fallback-surface"
      aria-hidden="true"
      className={[
        'pointer-events-none absolute inset-0 overflow-hidden bg-void',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(64% 58% at 74% 46%, rgba(255, 92, 26, 0.11) 0%, rgba(22, 25, 32, 0.55) 48%, rgba(7, 8, 10, 0.98) 100%)',
        }}
      />
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-80"
      >
        <g stroke="#F4F0E8" strokeOpacity="0.08" strokeWidth="1">
          <ellipse cx="1010" cy="430" rx="560" ry="270" transform="rotate(-14 1010 430)" />
          <ellipse cx="1010" cy="430" rx="470" ry="222" transform="rotate(-14 1010 430)" />
          <ellipse cx="1010" cy="430" rx="385" ry="178" transform="rotate(-14 1010 430)" />
          <ellipse cx="1010" cy="430" rx="300" ry="136" transform="rotate(-14 1010 430)" />
        </g>
        <g stroke="#FF5C1A" strokeOpacity="0.34" strokeWidth="1.2">
          <ellipse cx="1020" cy="422" rx="220" ry="98" transform="rotate(-14 1020 422)" />
          <ellipse cx="1026" cy="416" rx="142" ry="62" transform="rotate(-14 1026 416)" />
        </g>
        <ellipse
          cx="1032"
          cy="412"
          rx="68"
          ry="29"
          transform="rotate(-14 1032 412)"
          stroke="#C8FF3D"
          strokeOpacity="0.38"
          strokeWidth="1.1"
        />
        <g stroke="#F4F0E8" strokeOpacity="0.07" strokeWidth="1">
          <line x1="1020" y1="90" x2="1020" y2="760" />
          <line x1="420" y1="425" x2="1380" y2="425" />
        </g>
      </svg>
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(7, 8, 10, 0.94) 0%, rgba(7, 8, 10, 0.72) 45%, rgba(7, 8, 10, 0.25) 100%)',
        }}
      />
    </div>
  );
}

/**
 * Interactive 3D Simplex-noise topological field and floating data constellation.
 * Pauses offscreen via IntersectionObserver, clamps DPR <= 2, uses performance.now(),
 * handles webglcontextlost, and disposes all GPU resources cleanly on unmount.
 */
export default function HeroShaderCanvas({ className = '' }: HeroShaderCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReducedMotion()) {
      setFallbackMode(true);
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    let isDisposed = false;
    let isContextLost = false;
    let isVisible = true;
    let rafId: number | null = null;

    const initialWidth = container.clientWidth || window.innerWidth || 1280;
    const initialHeight = container.clientHeight || window.innerHeight || 720;
    const clampedDpr = getClampedDpr(2);

    renderer.setPixelRatio(clampedDpr);
    renderer.setSize(initialWidth, initialHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(PALETTE.obsidian, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      initialWidth / Math.max(1, initialHeight),
      0.1,
      80
    );
    camera.position.set(0, 1.35, 5.4);
    camera.lookAt(0.2, -0.15, 0);

    const fieldGroup = new THREE.Group();
    fieldGroup.position.set(0.68, -0.3, -0.2);
    fieldGroup.rotation.set(-Math.PI * 0.34, 0.08, -0.14);
    scene.add(fieldGroup);

    const sharedUniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.18, 0.05) },
      uPointerVelocity: { value: 0 },
      uScroll: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: { value: clampedDpr },
      uObsidian: { value: new THREE.Color(PALETTE.obsidian) },
      uGraphite: { value: new THREE.Color(PALETTE.graphite) },
      uBone: { value: new THREE.Color(PALETTE.bone) },
      uSignal: { value: new THREE.Color(PALETTE.signal) },
      uTelemetry: { value: new THREE.Color(PALETTE.telemetry) },
    };

    const planeWidth = 13.5;
    const planeHeight = 8.2;
    const planeGeometry = new THREE.PlaneGeometry(planeWidth, planeHeight, 112, 72);
    const planeMaterial = new THREE.ShaderMaterial({
      uniforms: sharedUniforms,
      vertexShader: FIELD_VERTEX_SHADER,
      fragmentShader: FIELD_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const planeMesh = new THREE.Mesh(planeGeometry, planeMaterial);
    fieldGroup.add(planeMesh);

    const pointsGeometry = buildParticleGeometry(160, planeWidth, planeHeight);
    const pointsMaterial = new THREE.ShaderMaterial({
      uniforms: sharedUniforms,
      vertexShader: POINTS_VERTEX_SHADER,
      fragmentShader: POINTS_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pointsMesh = new THREE.Points(pointsGeometry, pointsMaterial);
    fieldGroup.add(pointsMesh);

    const targetPointer = new THREE.Vector2(0.18, 0.05);
    const currentPointer = new THREE.Vector2(0.18, 0.05);
    let targetVelocity = 0;
    let currentVelocity = 0;
    let targetScroll = 0;
    let currentScroll = 0;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const nx = (event.clientX / w) * 2 - 1;
      const ny = -((event.clientY / h) * 2 - 1);
      const dx = nx - targetPointer.x;
      const dy = ny - targetPointer.y;
      const speed = Math.min(1.4, Math.hypot(dx, dy) * 8.5);
      targetPointer.set(nx, ny);
      targetVelocity = Math.max(targetVelocity, speed);
    };

    const handleScroll = () => {
      const vh = window.innerHeight || 1;
      targetScroll = Math.max(0, Math.min(1, window.scrollY / vh));
    };

    const updateSize = () => {
      if (!renderer || isDisposed) return;
      const width = container.clientWidth || window.innerWidth || 1;
      const height = container.clientHeight || window.innerHeight || 1;
      const nextDpr = getClampedDpr(2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(width, height, false);
      sharedUniforms.uPixelRatio.value = nextDpr;
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      isContextLost = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      setFallbackMode(true);
    };

    const startTime = performance.now();
    let lastFrameTime = startTime;

    const renderFrame = (now: number) => {
      if (isDisposed || isContextLost || !isVisible || !renderer) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) * 0.001));
      lastFrameTime = now;
      const elapsed = (now - startTime) * 0.001;
      const lerpAlpha = 1 - Math.exp(-dt * 6.5);

      currentPointer.lerp(targetPointer, lerpAlpha);
      currentVelocity += (targetVelocity - currentVelocity) * lerpAlpha;
      targetVelocity *= Math.exp(-dt * 4.2);
      currentScroll += (targetScroll - currentScroll) * lerpAlpha;

      sharedUniforms.uTime.value = elapsed;
      sharedUniforms.uPointer.value.copy(currentPointer);
      sharedUniforms.uPointerVelocity.value = currentVelocity;
      sharedUniforms.uScroll.value = currentScroll;
      sharedUniforms.uOpacity.value = Math.min(1, 0.25 + elapsed / 0.55);

      fieldGroup.rotation.x = -Math.PI * 0.34 + currentScroll * 0.16;
      fieldGroup.rotation.y = 0.08 + currentPointer.x * 0.05;
      fieldGroup.position.y = -0.3 - currentScroll * 0.38;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (
        isDisposed ||
        isContextLost ||
        !isVisible ||
        document.visibilityState === 'hidden' ||
        rafId !== null
      ) {
        return;
      }
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleDocumentVisibility = () => {
      if (document.visibilityState === 'hidden') {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const stopVisibilityObserver = observeElementVisibility(container, (visible) => {
      isVisible = visible;
      if (visible) {
        startLoop();
      } else {
        stopLoop();
      }
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updateSize())
        : null;
    resizeObserver?.observe(container);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateSize);
    document.addEventListener('visibilitychange', handleDocumentVisibility);
    canvas.addEventListener('webglcontextlost', handleContextLost);

    handleScroll();
    // Draw initial frame synchronously so the canvas renders immediately without waiting
    sharedUniforms.uOpacity.value = 0.25;
    renderer.render(scene, camera);
    setWebglReady(true);
    startLoop();

    return () => {
      isDisposed = true;
      stopLoop();
      stopVisibilityObserver();
      resizeObserver?.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateSize);
      document.removeEventListener('visibilitychange', handleDocumentVisibility);
      canvas.removeEventListener('webglcontextlost', handleContextLost);

      planeGeometry.dispose();
      planeMaterial.dispose();
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      renderer?.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (fallbackMode) {
    return <HeroFallbackSurface className={className} />;
  }

  return (
    <div
      data-testid="hero-shader-canvas"
      aria-hidden="true"
      className={['pointer-events-none absolute inset-0 overflow-hidden', className]
        .filter(Boolean)
        .join(' ')}
    >
      {!webglReady ? <HeroFallbackSurface /> : null}
      <div ref={containerRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
