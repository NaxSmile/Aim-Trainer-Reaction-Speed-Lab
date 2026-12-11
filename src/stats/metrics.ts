import type { ModeId } from '../modes/modes';

export interface Metric {
  title: string;
  label: string;
  lowerIsBetter: boolean;
  format(value: number): string;
}

const ms = (value: number): string => `${Math.round(value)} ms`;

/** The one number each mode is ranked by. */
export const METRICS: Record<ModeId, Metric> = {
  reaction: { title: 'Reaction: median per set', label: 'Median reaction', lowerIsBetter: true, format: ms },
  gridshot: { title: 'Gridshot: targets per second', label: 'Targets per second', lowerIsBetter: false, format: (v) => v.toFixed(2) },
  precision: { title: 'Precision: targets per second', label: 'Targets per second', lowerIsBetter: false, format: (v) => v.toFixed(2) },
  tracking: { title: 'Tracking: time on target', label: 'Time on target', lowerIsBetter: false, format: (v) => `${v.toFixed(1)}%` },
  flick: { title: 'Flick: median time per round', label: 'Median flick', lowerIsBetter: true, format: ms },
};

/** Describes a score against the best one saved before it. */
export function compareWithBest(metric: Metric, value: number, previous: number | null): string {
  if (previous === null) return 'First saved result';
  const gain = metric.lowerIsBetter ? previous - value : value - previous;
  if (gain > 0) return `New personal best, ${metric.format(gain)} better`;
  if (gain === 0) return 'Matched your personal best';
  return `${metric.format(-gain)} off your best of ${metric.format(previous)}`;
}
