/**
 * Context attributes for the particle canvas. `failIfMajorPerformanceCaveat`
 * refuses software-only WebGL: without a real GPU the engine draws the same
 * points with Canvas 2D instead (see fieldRenderer.ts), which is cheaper.
 */
export const GL_ATTRS: WebGLContextAttributes = {
  alpha: true,
  antialias: false,
  premultipliedAlpha: true,
  powerPreference: 'low-power',
  failIfMajorPerformanceCaveat: true,
};

/**
 * Whether this browser can draw the particles at all: WebGL or Canvas 2D,
 * which every browser that runs this page's JavaScript has. Only a failed
 * engine (or no JavaScript) leaves the page with the DOM name and the SVG
 * network.
 */
export function canDrawParticles(): boolean {
  if (typeof window === 'undefined') return false;
  return typeof (window as Window & { HTMLCanvasElement?: unknown }).HTMLCanvasElement !== 'undefined';
}
