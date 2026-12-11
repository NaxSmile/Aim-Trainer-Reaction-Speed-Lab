import { best } from './score';

const GROUP = 5;

export interface Progress {
  runs: number;
  best: number | null;
  average: number | null;
  /** Average of the latest 5 runs. */
  recent: number | null;
  /** Latest 5 against the 5 before them. Positive means improvement. Null until 10 runs. */
  change: number | null;
}

const mean = (values: readonly number[]): number | null =>
  values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null;

/** values are in the order they were played. */
export function summarize(values: readonly number[], lowerIsBetter: boolean): Progress {
  const recent = mean(values.slice(-GROUP));
  let change: number | null = null;
  if (values.length >= GROUP * 2) {
    const earlier = mean(values.slice(-GROUP * 2, -GROUP))!;
    change = lowerIsBetter ? earlier - recent! : recent! - earlier;
  }
  return { runs: values.length, best: best(values, lowerIsBetter), average: mean(values), recent, change };
}
