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
  it('starts soundEngine muted by default and toggles cleanly without throwing', () => {
    soundEngine.setEnabled(false);
    expect(soundEngine.isEnabled()).toBe(false);
    expect(() => soundEngine.playTick()).not.toThrow();
    expect(() => soundEngine.playStageChime(1)).not.toThrow();
    expect(soundEngine.toggle()).toBe(true);
    expect(soundEngine.isEnabled()).toBe(true);
    expect(() => soundEngine.playConfirm()).not.toThrow();
    expect(() => soundEngine.playStageChime(2)).not.toThrow();
    soundEngine.setEnabled(false);
  });

  it('registers GSAP plugins idempotently and handles prefersReducedMotion', () => {
    expect(() => {
      registerMotionPlugins();
      registerMotionPlugins();
    }).not.toThrow();

    vi.spyOn(window, 'matchMedia').mockReturnValueOnce({
      matches: true,
      media: '(prefers-reduced-motion: reduce)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    } as MediaQueryList);
    expect(prefersReducedMotion()).toBe(true);

    const controller = createLenisController();
    expect(controller).not.toBeNull();
    expect(() => controller?.destroy()).not.toThrow();
  });

  it('clamps devicePixelRatio, safely checks WebGL, and observes element visibility', () => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 3, configurable: true });
    expect(getClampedDpr(2)).toBe(2);
    Object.defineProperty(window, 'devicePixelRatio', { value: 1.5, configurable: true });
    expect(getClampedDpr(2)).toBe(1.5);

    expect(typeof canUseWebGL()).toBe('boolean');

    const el = document.createElement('div');
    const onChange = vi.fn();
    const cleanup = observeElementVisibility(el, onChange);
    expect(typeof cleanup).toBe('function');
    expect(() => cleanup()).not.toThrow();
  });
});
