import { describe, expect, it } from 'vitest';
import { cmPer360, pixelsPerCount } from '../src/engine/sensitivity';

describe('sensitivity', () => {
  it('works out the distance for a full turn', () => {
    expect(cmPer360('valorant', 0.35, 800)).toBeCloseTo(46.65, 1);
    expect(cmPer360('cs2', 1, 800)).toBeCloseTo(51.95, 1);
  });

  it('moves the crosshair in proportion to sensitivity', () => {
    expect(pixelsPerCount('valorant', 0.35, 1080)).toBeCloseTo(0.327, 2);
    expect(pixelsPerCount('valorant', 0.7, 1080)).toBeCloseTo(2 * pixelsPerCount('valorant', 0.35, 1080));
  });
});
