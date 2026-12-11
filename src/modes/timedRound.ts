import type { Offset } from '../stats/misses';
import type { Settings } from '../storage/settings';
import { showIntro, type Controller, type Stat, type View } from './controller';
import type { ModeId } from './modes';

const COUNT_FROM = 3;
const COUNT_STEP_MS = 700;
const SEGMENTS = 6; // the round is split into this many parts for the results chart
const MAX_STEP_MS = 100; // a stalled frame must not teleport a moving target

export interface Outcome {
  /** Null when nothing was scored. */
  value: number | null;
  accuracy: number | null;
  rows: Stat[];
  misses?: Offset[];
}

/** The rules of one timed mode. The clock and countdown live in createTimedRound. */
export interface RoundGame {
  reset(width: number, height: number): void;
  press(x: number, y: number, time: number, width: number, height: number): void;
  /** For modes that follow the pointer. Null means it left the arena. */
  move?(point: { x: number; y: number } | null): void;
  /** For modes where something moves. */
  update?(stepMs: number, width: number, height: number): void;
  stats(elapsedMs: number, live: boolean): Stat[];
  /** A running total, such as hits so far. */
  progress(): number;
  /** Describes how much the total grew during one segment. */
  segment(gained: number, segmentMs: number): { value: number; text: string };
  segmentTitle: string;
  outcome(roundMs: number): Outcome;
  draw(ctx: CanvasRenderingContext2D, width: number, height: number): void;
}

export function createTimedRound(mode: ModeId, game: RoundGame, view: View, settings: Settings): Controller {
  let running = false;
  let counting = false;
  let countStartedAt = 0;
  let shownCount = 0;
  let startedAt = 0;
  let previousFrameAt = 0;
  let frame = 0;
  let roundMs = settings.roundSeconds * 1000;
  let marks: number[] = []; // running total at the end of each segment

  function markSegments(elapsedMs: number): void {
    while (marks.length < SEGMENTS && elapsedMs >= ((marks.length + 1) * roundMs) / SEGMENTS) {
      marks.push(game.progress());
    }
  }

  function segmentChart() {
    const segmentMs = roundMs / SEGMENTS;
    return {
      title: game.segmentTitle,
      bars: marks.map((total, i) => ({
        label: `${Math.round(((i + 1) * segmentMs) / 100) / 10}s`,
        ...game.segment(total - (marks[i - 1] ?? 0), segmentMs),
      })),
    };
  }

  function showStats(elapsedMs: number): void {
    view.stats([
      { label: 'Time left', value: `${((roundMs - elapsedMs) / 1000).toFixed(1)}s` },
      ...game.stats(elapsedMs, running),
    ]);
  }

  function halt(): void {
    running = false;
    counting = false;
    cancelAnimationFrame(frame);
    view.playing(false);
    view.redraw();
  }

  function finish(): void {
    showStats(roundMs);
    markSegments(roundMs);
    const { value, accuracy, rows, misses } = game.outcome(roundMs);
    const previousBest = value === null ? null : view.record({ mode, value, accuracy });
    halt();
    view.results({ mode, value, previousBest, rows, misses, chart: segmentChart() });
  }

  // Runs once per display frame; time comes from the clock, not from counting frames.
  function tick(): void {
    const now = performance.now();
    const elapsed = now - startedAt;
    if (elapsed >= roundMs) {
      finish();
      return;
    }
    if (game.update) {
      const { width, height } = view.size();
      game.update(Math.min(now - previousFrameAt, MAX_STEP_MS), width, height);
      view.redraw();
    }
    previousFrameAt = now;
    markSegments(elapsed);
    showStats(elapsed);
    frame = requestAnimationFrame(tick);
  }

  function countdown(): void {
    const left = COUNT_FROM - Math.floor((performance.now() - countStartedAt) / COUNT_STEP_MS);
    if (left <= 0) {
      begin();
      return;
    }
    if (left !== shownCount) {
      shownCount = left;
      view.prompt({ title: String(left), text: 'Get ready' });
    }
    frame = requestAnimationFrame(countdown);
  }

  function start(): void {
    halt();
    const { width, height } = view.size();
    game.reset(width, height);
    marks = [];
    roundMs = settings.roundSeconds * 1000;
    counting = true;
    countStartedAt = performance.now();
    shownCount = 0;
    view.playing(true);
    showStats(0);
    countdown();
  }

  function begin(): void {
    counting = false;
    running = true;
    startedAt = previousFrameAt = performance.now();
    view.prompt(null);
    showStats(0);
    view.redraw();
    frame = requestAnimationFrame(tick);
  }

  return {
    press(x, y, time, width, height) {
      game.move?.({ x, y });
      if (counting) return; // shots before the start do not count
      if (!running) {
        start();
        return;
      }
      if (performance.now() - startedAt >= roundMs) {
        finish();
        return;
      }
      game.press(x, y, time, width, height);
      view.redraw();
    },
    move: (point) => game.move?.(point),
    start,
    reset() {
      halt();
      roundMs = settings.roundSeconds * 1000;
      showStats(0);
      showIntro(view, mode);
    },
    draw(ctx, width, height) {
      if (running) game.draw(ctx, width, height);
    },
  };
}
