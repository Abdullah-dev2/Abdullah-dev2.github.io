/**
 * Context attributes for the particle canvas. Software-only WebGL is accepted
 * too: the particles show on every machine (and without WebGL at all, the
 * engine draws them with Canvas 2D; see fieldRenderer.ts).
 */
export const GL_ATTRS: WebGLContextAttributes = {
  alpha: true,
  antialias: false,
  premultipliedAlpha: true,
  powerPreference: 'low-power',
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
