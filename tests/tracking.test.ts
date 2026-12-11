import { describe, expect, it } from 'vitest';
import { Tracking } from '../src/modes/tracking';
import { DEFAULTS } from '../src/storage/settings';

describe('tracking', () => {
  it('counts only the time spent on the target', () => {
    const game = new Tracking(DEFAULTS);
    game.reset(800, 600);

    for (let i = 0; i < 100; i++) {
      game.update(10, 800, 600);
    }
    expect(game.outcome(2000).value).toBeNull();

    for (let i = 0; i < 100; i++) {
      game.move({ x: game.x, y: game.y });
      game.update(10, 800, 600);
    }
    expect(game.outcome(2000).value).toBeCloseTo(50, 0);
  });

  it('keeps the target inside the arena', () => {
    const game = new Tracking(DEFAULTS);
    game.reset(300, 200);

    for (let i = 0; i < 2000; i++) {
      game.update(16, 300, 200);
      expect(game.x).toBeGreaterThanOrEqual(game.radius);
      expect(game.x).toBeLessThanOrEqual(300 - game.radius);
      expect(game.y).toBeGreaterThanOrEqual(game.radius);
      expect(game.y).toBeLessThanOrEqual(200 - game.radius);
    }
  });
});
