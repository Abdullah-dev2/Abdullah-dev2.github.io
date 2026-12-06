import { describe, expect, it, vi } from 'vitest';
import { soundEngine } from '../src/lib/audio';
import {
  prefersReducedMotion,
  registerMotionPlugins,
  createLenisController,
} from '../src/lib/motion';
import {
  canUseWebGL,
  getClampedDpr,
  observeElementVisibility,
} from '../src/lib/webgl';

describe('Core motion, audio, and WebGL helpers', () => {
  it('starts soundEngine muted by default, guards non-finite stage chimes, and toggles cleanly', () => {
    soundEngine.setEnabled(false);
    expect(soundEngine.isEnabled()).toBe(false);
    expect(() => soundEngine.playTick()).not.toThrow();
    expect(() => soundEngine.playStageChime(1)).not.toThrow();
    expect(() => soundEngine.playStageChime(NaN)).not.toThrow();
    expect(() => soundEngine.playStageChime(Infinity)).not.toThrow();
    expect(soundEngine.toggle()).toBe(true);
    expect(soundEngine.isEnabled()).toBe(true);
    expect(() => soundEngine.playConfirm()).not.toThrow();
    expect(() => soundEngine.playStageChime(2)).not.toThrow();

    const createOscillator = vi.fn(() => ({
      type: 'sine',
      frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    }));
    const createGain = vi.fn(() => ({
      gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      connect: vi.fn(),
    }));
    const originalAudioContext = window.AudioContext;
    Object.defineProperty(window, 'AudioContext', {
      configurable: true,
      writable: true,
      value: vi.fn(() => ({
        state: 'running',
        currentTime: 0,
        destination: {},
        resume: vi.fn().mockResolvedValue(undefined),
        createOscillator,
        createGain,
      })),
    });

    try {
      soundEngine.setEnabled(false);
      soundEngine.setEnabled(true);
      createOscillator.mockClear();
      soundEngine.playStageChime(NaN);
      soundEngine.playStageChime(Infinity);
      soundEngine.playStageChime(-Infinity);
      expect(createOscillator).not.toHaveBeenCalled();

      soundEngine.playStageChime(3);
      expect(createOscillator).toHaveBeenCalledTimes(1);
    } finally {
      soundEngine.setEnabled(false);
      Object.defineProperty(window, 'AudioContext', {
        configurable: true,
        writable: true,
        value: originalAudioContext,
      });
    }
  });

  it('registers GSAP plugins idempotently and disables Lenis under prefersReducedMotion', () => {
    expect(() => {
      registerMotionPlugins();
      registerMotionPlugins();
    }).not.toThrow();

    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: vi.fn().mockReturnValue({
        matches: true,
        media: '(prefers-reduced-motion: reduce)',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      } as MediaQueryList),
    });

    try {
      expect(prefersReducedMotion()).toBe(true);
      expect(createLenisController()).toBeNull();
    } finally {
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: originalMatchMedia,
      });
    }

    expect(prefersReducedMotion()).toBe(false);
    const controller = createLenisController();
    expect(controller).not.toBeNull();
    expect(() => controller?.destroy()).not.toThrow();
  });

  it('clamps devicePixelRatio, probes WebGL2 with immediate context release, and observes visibility', () => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 3, configurable: true });
    expect(getClampedDpr(2)).toBe(2);
    Object.defineProperty(window, 'devicePixelRatio', { value: 1.5, configurable: true });
    expect(getClampedDpr(2)).toBe(1.5);

    const loseContext = vi.fn();
    const getExtension = vi.fn(() => ({ loseContext }));
    const getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation(((type: string) =>
        type === 'webgl2' ? ({ getExtension } as unknown as WebGL2RenderingContext) : null) as never);

    try {
      expect(canUseWebGL()).toBe(true);
      expect(getContextSpy).toHaveBeenCalledWith('webgl2', {
        failIfMajorPerformanceCaveat: false,
      });
      expect(getExtension).toHaveBeenCalledWith('WEBGL_lose_context');
      expect(loseContext).toHaveBeenCalledTimes(1);
    } finally {
      getContextSpy.mockRestore();
    }

    expect(typeof canUseWebGL()).toBe('boolean');

    const el = document.createElement('div');
    const onChange = vi.fn();
    const cleanup = observeElementVisibility(el, onChange);
    expect(typeof cleanup).toBe('function');
    expect(() => cleanup()).not.toThrow();
  });
});
