import { describe, expect, it } from 'vitest';
import { isInsideCircle } from '../src/engine/geometry';
import { accuracy, best, median, targetsPerSecond } from '../src/stats/score';

describe('scoring', () => {
  it('has no accuracy before the first shot', () => {
    expect(accuracy(0, 0)).toBeNull();
    expect(accuracy(3, 4)).toBe(0.75);
  });

  it('works out targets per second', () => {
    expect(targetsPerSecond(60, 30_000)).toBe(2);
    expect(targetsPerSecond(5, 0)).toBe(0);
  });

  it('takes the median without reordering the input', () => {
    const times = [300, 100, 200];
    expect(median(times)).toBe(200);
    expect(median([100, 200, 300, 400])).toBe(250);
    expect(times).toEqual([300, 100, 200]);
  });

  it('picks the lowest time or the highest rate', () => {
    expect(best([250, 200], true)).toBe(200);
    expect(best([2, 3], false)).toBe(3);
  });
});

describe('hit detection', () => {
  it('counts the edge as a hit', () => {
    expect(isInsideCircle(13, 14, 10, 10, 5)).toBe(true);
    expect(isInsideCircle(14, 14, 10, 10, 5)).toBe(false);
  });
});
