/** Share of shots that hit, from 0 to 1. Null until a shot is fired. */
export function accuracy(hits: number, shots: number): number | null {
  return shots === 0 ? null : hits / shots;
}

export function targetsPerSecond(hits: number, elapsedMs: number): number {
  return elapsedMs <= 0 ? 0 : hits / (elapsedMs / 1000);
}

/** Middle value, which one unusually slow attempt cannot drag around. */
export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** The best of a list. Times are better when lower, rates when higher. */
export function best(values: readonly number[], lowerIsBetter: boolean): number | null {
  if (values.length === 0) return null;
  return lowerIsBetter ? Math.min(...values) : Math.max(...values);
}
