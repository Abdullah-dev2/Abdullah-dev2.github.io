/**
 * Journey position from section centres: exactly i while the viewport centre
 * sits on section i's centre, linear in between, clamped at both ends.
 */
export function stageFromCenters(viewCenter: number, centers: number[]): number {
  if (centers.length === 0) return 0;
  if (viewCenter <= centers[0]) return 0;
  for (let i = 0; i < centers.length - 1; i += 1) {
    const a = centers[i];
    const b = centers[i + 1];
    if (viewCenter <= b) return i + (viewCenter - a) / Math.max(1, b - a);
  }
  return centers.length - 1;
}
