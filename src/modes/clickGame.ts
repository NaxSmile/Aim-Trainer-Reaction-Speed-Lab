import { playHit, playMiss } from '../audio/sound';
import type { Offset } from '../stats/misses';
import { accuracy, median, targetsPerSecond } from '../stats/score';
import type { RoundGame } from './timedRound';

/** A game where you score by clicking targets. */
export interface TargetGame {
  hits: number;
  shots: number;
  misses: Offset[];
  /** Optional: milliseconds taken for each hit. */
  hitTimes?: number[];
  reset(): void;
  shoot(x: number, y: number, width: number, height: number, time: number): boolean;
  draw(ctx: CanvasRenderingContext2D, width: number, height: number): void;
}

const percent = (ratio: number | null): string => (ratio === null ? '—' : `${Math.round(ratio * 100)}%`);

/** Adds sounds and scoring to a target game. rankBy picks the headline number. */
export function createClickGame(
  game: TargetGame,
  rankBy: 'rate' | 'time',
  onHit?: (x: number, y: number) => void,
): RoundGame {
  return {
    reset: () => game.reset(),
    press(x, y, time, width, height) {
      const shotsBefore = game.shots;
      const hit = game.shoot(x, y, width, height, time);
      if (hit) {
        playHit();
        onHit?.(x, y);
      } else if (game.shots > shotsBefore) {
        playMiss();
      }
    },
    stats(elapsedMs, live) {
      const flickTime = median(game.hitTimes ?? []);
      return [
        { label: 'Hits', value: live ? String(game.hits) : '—' },
        { label: 'Accuracy', value: live ? percent(accuracy(game.hits, game.shots)) : '—' },
        rankBy === 'time'
          ? { label: 'Median flick', value: live && flickTime !== null ? `${Math.round(flickTime)} ms` : '—' }
          : { label: 'Targets / s', value: live ? targetsPerSecond(game.hits, elapsedMs).toFixed(2) : '—' },
      ];
    },
    progress: () => game.hits,
    segment: (gained) => ({ value: gained, text: String(gained) }),
    segmentTitle: 'Hits over the round',
    outcome(roundMs) {
      const score = rankBy === 'time' ? median(game.hitTimes ?? []) : targetsPerSecond(game.hits, roundMs);
      const ratio = accuracy(game.hits, game.shots);
      return {
        value: game.hits === 0 ? null : score,
        accuracy: ratio,
        misses: [...game.misses],
        rows: [
          { label: 'Hits', value: String(game.hits) },
          { label: 'Misses', value: String(game.shots - game.hits) },
          { label: 'Accuracy', value: percent(ratio) },
        ],
      };
    },
    draw: (ctx, width, height) => game.draw(ctx, width, height),
  };
}
