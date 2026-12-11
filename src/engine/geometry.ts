/** True when the point lies on or inside the circle. */
export function isInsideCircle(px: number, py: number, cx: number, cy: number, radius: number): boolean {
  const dx = px - cx;
  const dy = py - cy;
  // Comparing squared distances avoids a square root.
  return dx * dx + dy * dy <= radius * radius;
}
