/**
 * Safely tests whether a WebGL2 context (required by Three.js 0.176) can be created,
 * immediately releasing the throwaway probe context so GPU context slots are never leaked.
 */
export function canUseWebGL(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', {
      failIfMajorPerformanceCaveat: false,
    }) as WebGL2RenderingContext | null;
    if (!gl) {
      return false;
    }
    gl.getExtension?.('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * Clamps window.devicePixelRatio to protect fill-rate on high-DPI displays.
 */
export function getClampedDpr(max = 2): number {
  if (typeof window === 'undefined') {
    return 1;
  }
  const dpr = window.devicePixelRatio || 1;
  return Math.min(Math.max(dpr, 1), max);
}

/**
 * Observes whether an element intersects the viewport so offscreen WebGL loops pause cleanly.
 */
export function observeElementVisibility(
  element: Element,
  onChange: (visible: boolean) => void
): () => void {
  if (
    typeof window === 'undefined' ||
    typeof IntersectionObserver === 'undefined'
  ) {
    onChange(true);
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === element) {
          onChange(entry.isIntersecting);
        }
      }
    },
    { threshold: 0.01 }
  );

  observer.observe(element);

  return () => {
    observer.disconnect();
  };
}
