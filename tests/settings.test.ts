import { describe, expect, it } from 'vitest';
import { missTendency, nearestOffset } from '../src/stats/misses';
import { DEFAULTS, loadSettings, variantOf } from '../src/storage/settings';

const store = (saved: string | null) => ({ getItem: () => saved, setItem: () => {} });

describe('settings', () => {
  it('falls back to defaults for bad values', () => {
    expect(loadSettings(store('oops'))).toEqual(DEFAULTS);
    expect(loadSettings(store('{"targetRadius": 999, "volume": 5}'))).toEqual(DEFAULTS);
  });

  it('separates scores by round length and size, except reaction', () => {
    expect(variantOf('gridshot', DEFAULTS)).toBe('30s-r16');
    expect(variantOf('reaction', DEFAULTS)).toBe('');
  });
});

describe('miss map', () => {
  it('measures from the closest target, in radii', () => {
    const targets = [{ x: 0, y: 0 }, { x: 100, y: 0 }];
    expect(nearestOffset(80, 10, targets, 10)).toEqual({ x: -2, y: 1 });
  });

  it('names the usual direction', () => {
    const lowRight = Array.from({ length: 5 }, () => ({ x: 2, y: 2 }));
    expect(missTendency(lowRight)).toBe('You tend to miss low and right.');
    expect(missTendency(lowRight.slice(1))).toBe('Too few misses to show a pattern.');
  });
});
