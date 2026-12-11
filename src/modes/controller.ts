import type { BarChartData } from '../ui/barChart';
import type { Offset } from '../stats/misses';
import type { Result } from '../storage/history';
import { MODES, type ModeId } from './modes';

export interface Stat {
  label: string;
  value: string;
}

export interface Summary {
  mode: ModeId;
  /** Null when nothing was scored. */
  value: number | null;
  previousBest: number | null;
  rows: Stat[];
  /** Only for target modes. */
  misses?: Offset[];
  /** How the run went over time. */
  chart?: BarChartData;
}

/** What a mode is allowed to change on screen. */
export interface View {
  redraw(): void;
  /** Arena size in CSS pixels. */
  size(): { width: number; height: number };
  /** Centred message over the arena. Null hides it. */
  prompt(message: { title: string; text: string } | null): void;
  stats(items: Stat[]): void;
  /** Fades the menus while the player is aiming. */
  playing(active: boolean): void;
  results(summary: Summary): void;
  /** Saves a score and returns the best one saved before it. */
  record(result: Omit<Result, 'at' | 'variant'>): number | null;
}

/** What main.ts needs from every mode. */
export interface Controller {
  /** time is the event's DOMHighResTimeStamp, on the same clock as performance.now(). */
  press(x: number, y: number, time: number, width: number, height: number): void;
  /** Pointer position, or null when it leaves the arena. */
  move?(point: { x: number; y: number } | null): void;
  /** Begins a fresh round or set. */
  start(): void;
  /** Ends whatever is running and returns to the start screen. */
  reset(): void;
  draw(ctx: CanvasRenderingContext2D, width: number, height: number): void;
}

export function showIntro(view: View, id: ModeId): void {
  const mode = MODES.find((m) => m.id === id)!;
  view.prompt({ title: mode.label, text: `${mode.hint} Click to start.` });
}
