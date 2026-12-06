import { fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('three', () => {
  const state = {
    renderers: [] as Array<{
      domElement: HTMLCanvasElement;
      render: () => void;
      dispose: () => void;
      forceContextLoss: () => void;
      setPixelRatio: () => void;
      setSize: () => void;
      setClearColor: () => void;
    }>,
    instancedMeshes: [] as Array<{
      dispose: () => void;
      visible: boolean;
    }>,
    standardMaterials: [] as Array<{
      color: number;
      transparent: boolean;
      opacity: number;
      visible: boolean;
      needsUpdate: boolean;
      emissiveIntensity: number;
      dispose: () => void;
    }>,
  };

  class MockColor {
    value: number;
    constructor(value = 0) {
      this.value = value;
    }
    copy(other: MockColor) {
      this.value = other.value;
      return this;
    }
    lerpColors(a: MockColor, _b: MockColor, _alpha: number) {
      this.value = a.value;
      return this;
    }
  }

  class MockVector2 {
    x: number;
    y: number;
    constructor(x = 0, y = 0) {
      this.x = x;
      this.y = y;
    }
    set(x: number, y: number) {
      this.x = x;
      this.y = y;
      return this;
    }
    copy(other: MockVector2) {
      this.x = other.x;
      this.y = other.y;
      return this;
    }
    lerp(target: MockVector2, alpha: number) {
      this.x += (target.x - this.x) * alpha;
      this.y += (target.y - this.y) * alpha;
      return this;
    }
  }

  class MockVector3 {
    x: number;
    y: number;
    z: number;
    constructor(x = 0, y = 0, z = 0) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
    set(x: number, y: number, z: number) {
      this.x = x;
      this.y = y;
      this.z = z;
      return this;
    }
    copy(other: MockVector3) {
      this.x = other.x;
      this.y = other.y;
      this.z = other.z;
      return this;
    }
  }

  class MockEuler {
    x = 0;
    y = 0;
    z = 0;
    set(x: number, y: number, z: number) {
      this.x = x;
      this.y = y;
      this.z = z;
      return this;
    }
    copy(other: MockEuler) {
      this.x = other.x;
      this.y = other.y;
      this.z = other.z;
      return this;
    }
  }

  class MockObject3D {
    position = new MockVector3();
    rotation = new MockEuler();
    scale = new MockVector3(1, 1, 1);
    matrix = {};
    visible = true;
    children: MockObject3D[] = [];
    add(...items: MockObject3D[]) {
      this.children.push(...items);
    }
    updateMatrix() {}
  }

  class MockGroup extends MockObject3D {}
  class MockScene extends MockObject3D {}

  class MockPerspectiveCamera extends MockObject3D {
    aspect = 1;
    constructor(_fov = 45, aspect = 1) {
      super();
      this.aspect = aspect;
    }
    lookAt() {}
    updateProjectionMatrix() {}
  }

  class MockBufferGeometry {
    dispose() {}
    setAttribute() {}
  }

  class MockBufferAttribute {}

  class MockShaderMaterial {
    uniforms: Record<string, unknown>;
    transparent = false;
    constructor(params: { uniforms?: Record<string, unknown>; transparent?: boolean } = {}) {
      this.uniforms = params.uniforms ?? {};
      this.transparent = Boolean(params.transparent);
    }
    dispose() {}
  }

  class MockMeshStandardMaterial {
    color: number;
    transparent: boolean;
    opacity: number;
    visible = true;
    needsUpdate = false;
    emissiveIntensity = 0;
    constructor(
      params: {
        color?: number;
        transparent?: boolean;
        opacity?: number;
        emissiveIntensity?: number;
      } = {}
    ) {
      this.color = params.color ?? 0;
      this.transparent = Boolean(params.transparent);
      this.opacity = params.opacity ?? 1;
      this.emissiveIntensity = params.emissiveIntensity ?? 0;
      state.standardMaterials.push(this);
    }
    dispose() {}
  }

  class MockLineBasicMaterial {
    color = new MockColor();
    transparent: boolean;
    opacity: number;
    constructor(params: { transparent?: boolean; opacity?: number } = {}) {
      this.transparent = Boolean(params.transparent);
      this.opacity = params.opacity ?? 1;
    }
    dispose() {}
  }

  class MockMeshBasicMaterial {
    transparent: boolean;
    opacity: number;
    constructor(params: { transparent?: boolean; opacity?: number } = {}) {
      this.transparent = Boolean(params.transparent);
      this.opacity = params.opacity ?? 1;
    }
    dispose() {}
  }

  class MockMesh extends MockObject3D {}
  class MockPoints extends MockObject3D {}
  class MockLineSegments extends MockObject3D {}

  class MockInstancedMesh extends MockObject3D {
    instanceMatrix = { needsUpdate: false };
    constructor() {
      super();
      state.instancedMeshes.push(this);
    }
    setMatrixAt() {}
    dispose() {}
  }

  class MockLight extends MockObject3D {
    intensity: number;
    constructor(_color?: number, intensity = 1) {
      super();
      this.intensity = intensity;
    }
  }

  class MockWebGLRenderer {
    domElement = document.createElement('canvas');
    toneMapping = 0;
    toneMappingExposure = 1;
    outputColorSpace = '';
    constructor() {
      state.renderers.push(this);
    }
    render() {}
    dispose() {}
    forceContextLoss() {}
    setPixelRatio() {}
    setSize() {}
    setClearColor() {}
  }

  return {
    __mockState: state,
    ACESFilmicToneMapping: 1,
    SRGBColorSpace: 'srgb',
    DoubleSide: 2,
    AdditiveBlending: 2,
    Color: MockColor,
    Vector2: MockVector2,
    Vector3: MockVector3,
    Object3D: MockObject3D,
    Group: MockGroup,
    Scene: MockScene,
    PerspectiveCamera: MockPerspectiveCamera,
    BufferGeometry: MockBufferGeometry,
    PlaneGeometry: MockBufferGeometry,
    BoxGeometry: MockBufferGeometry,
    CylinderGeometry: MockBufferGeometry,
    OctahedronGeometry: MockBufferGeometry,
    EdgesGeometry: MockBufferGeometry,
    BufferAttribute: MockBufferAttribute,
    Float32BufferAttribute: MockBufferAttribute,
    ShaderMaterial: MockShaderMaterial,
    MeshStandardMaterial: MockMeshStandardMaterial,
    LineBasicMaterial: MockLineBasicMaterial,
    MeshBasicMaterial: MockMeshBasicMaterial,
    Mesh: MockMesh,
    Points: MockPoints,
    LineSegments: MockLineSegments,
    InstancedMesh: MockInstancedMesh,
    HemisphereLight: MockLight,
    DirectionalLight: MockLight,
    PointLight: MockLight,
    WebGLRenderer: MockWebGLRenderer,
  };
});

import * as THREE from 'three';
import FitOut3DRoomCanvas from '../src/components/canvas/FitOut3DRoomCanvas';
import HeroShaderCanvas from '../src/components/canvas/HeroShaderCanvas';

const threeMockState = (
  THREE as unknown as {
    __mockState: {
      renderers: Array<{
        domElement: HTMLCanvasElement;
        render: () => void;
        dispose: () => void;
        forceContextLoss: () => void;
        setPixelRatio: () => void;
        setSize: () => void;
        setClearColor: () => void;
      }>;
      instancedMeshes: Array<{
        dispose: () => void;
        visible: boolean;
      }>;
      standardMaterials: Array<{
        color: number;
        transparent: boolean;
        opacity: number;
        visible: boolean;
        needsUpdate: boolean;
        emissiveIntensity: number;
        dispose: () => void;
      }>;
    };
  }
).__mockState;

function setReducedMotion(reduced: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? reduced : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('WebGL Canvas GPU Lifecycle & Reduced-Motion On-Demand Rendering', () => {
  beforeEach(() => {
    threeMockState.renderers.length = 0;
    threeMockState.instancedMeshes.length = 0;
    threeMockState.standardMaterials.length = 0;
    setReducedMotion(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    setReducedMotion(false);
  });

  it('disposes InstancedMeshes, keeps floor opaque, toggles solid transparency at stage >= 2, and skips rAF loop under reduced motion', () => {
    setReducedMotion(true);
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
    const renderSpy = vi.spyOn(THREE.WebGLRenderer.prototype, 'render');
    const disposeRendererSpy = vi.spyOn(THREE.WebGLRenderer.prototype, 'dispose');
    const forceLossSpy = vi.spyOn(THREE.WebGLRenderer.prototype, 'forceContextLoss');
    const instancedDisposeSpy = vi.spyOn(THREE.InstancedMesh.prototype, 'dispose');

    const { rerender, unmount } = render(<FitOut3DRoomCanvas stage={0} />);

    expect(threeMockState.renderers).toHaveLength(1);
    const renderer = threeMockState.renderers[0];

    // Reduced motion renders synchronously on mount with zero continuous rAF loop
    expect(rafSpy).not.toHaveBeenCalled();
    expect(renderSpy).toHaveBeenCalledTimes(1);

    // Floor slab material is opaque (never transparent: true)
    const floorMat = threeMockState.standardMaterials.find((m) => m.color === 0x10131a);
    expect(floorMat).toBeDefined();
    expect(floorMat?.transparent).toBe(false);

    // Stage 0 -> Stage 2 re-renders on demand and promotes solidMaterials to opaque pass
    rerender(<FitOut3DRoomCanvas stage={2} />);
    expect(rafSpy).not.toHaveBeenCalled();
    expect(renderSpy).toHaveBeenCalledTimes(2);

    const wallMat = threeMockState.standardMaterials.find((m) => m.color === 0x1b2029);
    expect(wallMat?.transparent).toBe(false);
    expect(wallMat?.needsUpdate).toBe(true);

    // Window resize and pointer drag re-render on demand
    fireEvent(window, new Event('resize'));
    expect(renderSpy).toHaveBeenCalledTimes(3);

    const pointerDownEvt = Object.assign(
      new MouseEvent('pointerdown', { bubbles: true, clientX: 100, clientY: 100 }),
      { pointerId: 1 }
    );
    const pointerMoveEvt = Object.assign(
      new MouseEvent('pointermove', { bubbles: true, clientX: 140, clientY: 110 }),
      { pointerId: 1 }
    );
    fireEvent(renderer.domElement, pointerDownEvt);
    fireEvent(renderer.domElement, pointerMoveEvt);
    expect(renderSpy).toHaveBeenCalledTimes(4);
    expect(rafSpy).not.toHaveBeenCalled();

    // Unmount disposes both InstancedMeshes, forces context loss once, and disposes renderer
    unmount();
    expect(threeMockState.instancedMeshes).toHaveLength(2);
    expect(instancedDisposeSpy).toHaveBeenCalledTimes(2);
    expect(forceLossSpy).toHaveBeenCalledTimes(1);
    expect(disposeRendererSpy).toHaveBeenCalledTimes(1);

    // Post-dispose webglcontextlost and resize do not trigger fallback state or re-render
    fireEvent(renderer.domElement, new Event('webglcontextlost'));
    fireEvent(window, new Event('resize'));
    expect(renderSpy).toHaveBeenCalledTimes(4);
  });

  it('calls forceContextLoss on HeroShaderCanvas unmount unless context was already lost', () => {
    const forceLossSpy = vi.spyOn(THREE.WebGLRenderer.prototype, 'forceContextLoss');
    const disposeRendererSpy = vi.spyOn(THREE.WebGLRenderer.prototype, 'dispose');
    const setSizeSpy = vi.spyOn(THREE.WebGLRenderer.prototype, 'setSize');

    const { unmount } = render(<HeroShaderCanvas />);
    expect(threeMockState.renderers).toHaveLength(1);

    unmount();
    expect(forceLossSpy).toHaveBeenCalledTimes(1);
    expect(disposeRendererSpy).toHaveBeenCalledTimes(1);

    forceLossSpy.mockClear();
    disposeRendererSpy.mockClear();
    setSizeSpy.mockClear();

    // Second instance loses context prior to unmount -> skip forceContextLoss() and ignore resize
    const second = render(<HeroShaderCanvas />);
    const secondRenderer = threeMockState.renderers[1];
    expect(setSizeSpy).toHaveBeenCalledTimes(1);

    fireEvent(secondRenderer.domElement, new Event('webglcontextlost'));
    fireEvent(window, new Event('resize'));
    expect(setSizeSpy).toHaveBeenCalledTimes(1);

    second.unmount();
    expect(forceLossSpy).not.toHaveBeenCalled();
    expect(disposeRendererSpy).toHaveBeenCalledTimes(1);
  });
});
