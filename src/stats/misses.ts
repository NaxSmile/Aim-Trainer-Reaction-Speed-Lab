/** A shot's position relative to a target centre, measured in target radii. */
export interface Offset {
  x: number;
  y: number;
}

/** Offset of a shot from whichever target it was closest to. */
export function nearestOffset(x: number, y: number, targets: readonly Offset[], radius: number): Offset {
  const offsets = targets.map((t) => ({ x: (x - t.x) / radius, y: (y - t.y) / radius }));
  return offsets.reduce((a, b) => (Math.hypot(b.x, b.y) < Math.hypot(a.x, a.y) ? b : a));
}

/** Describes the average direction of the misses. */
export function missTendency(misses: readonly Offset[]): string {
  if (misses.length < 5) return 'Too few misses to show a pattern.';

  // Using direction only, so one wild click cannot decide the result.
  let x = 0;
  let y = 0;
  for (const miss of misses) {
    const length = Math.hypot(miss.x, miss.y) || 1;
    x += miss.x / length / misses.length;
    y += miss.y / length / misses.length;
  }

  const words: string[] = [];
  if (Math.abs(y) > 0.3) words.push(y < 0 ? 'high' : 'low');
  if (Math.abs(x) > 0.3) words.push(x < 0 ? 'left' : 'right');
  return words.length ? `You tend to miss ${words.join(' and ')}.` : 'No clear direction to your misses.';
}
