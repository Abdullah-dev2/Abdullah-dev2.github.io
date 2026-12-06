import { afterEach, describe, expect, it, vi } from 'vitest';
import { createLenisController, prefersReducedMotion } from '../src/lib/motion';
import { canUseWebGL, getClampedDpr, observeElementVisibility } from '../src/lib/webgl';

describe('Core motion and WebGL helpers', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns null from createLenisController when prefers-reduced-motion matches', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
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
    expect(createLenisController()).toBeNull();
  });

  it('clamps devicePixelRatio cleanly between 1 and max', () => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 3, configurable: true });
    expect(getClampedDpr(2)).toBe(2);
    Object.defineProperty(window, 'devicePixelRatio', { value: 1.5, configurable: true });
    expect(getClampedDpr(2)).toBe(1.5);
    Object.defineProperty(window, 'devicePixelRatio', { value: 0.5, configurable: true });
    expect(getClampedDpr(2)).toBe(1);
  });

  it('releases WebGL probe context cleanly when available', () => {
    const loseContext = vi.fn();
    const getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue({
        getExtension: vi.fn().mockReturnValue({ loseContext }),
      } as unknown as WebGL2RenderingContext);

    expect(canUseWebGL()).toBe(true);
    expect(loseContext).toHaveBeenCalledTimes(1);
    getContextSpy.mockRestore();

    const cleanup = observeElementVisibility(document.createElement('div'), vi.fn());
    expect(() => cleanup()).not.toThrow();
  });
});
