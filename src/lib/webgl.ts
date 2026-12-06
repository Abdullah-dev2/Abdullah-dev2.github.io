export function getClampedDpr(max = 2): number {
  if (typeof window === 'undefined') return 1;
  const raw = window.devicePixelRatio || 1;
  return Math.min(Math.max(raw, 1), max);
}

export function canUseWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function observeElementVisibility(
  element: Element,
  onChange: (isVisible: boolean) => void,
  rootMargin = '120px'
): () => void {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    onChange(true);
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (entry) {
        onChange(entry.isIntersecting);
      }
    },
    { rootMargin, threshold: 0.01 }
  );

  observer.observe(element);
  return () => observer.disconnect();
}
