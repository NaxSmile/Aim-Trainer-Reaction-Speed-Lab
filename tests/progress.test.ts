import { describe, expect, it } from 'vitest';
import { summarize } from '../src/stats/progress';

describe('progress', () => {
  it('handles a mode that was never played', () => {
    expect(summarize([], false)).toEqual({ runs: 0, best: null, average: null, recent: null, change: null });
  });

  it('treats a falling time and a rising rate as improvement', () => {
    const falling = [300, 300, 300, 300, 300, 250, 250, 250, 250, 250];
    expect(summarize(falling, true).change).toBe(50);
    expect(summarize(falling, false).change).toBe(-50);
  });

  it('waits for ten runs before comparing', () => {
    expect(summarize([1, 2, 3], false).change).toBeNull();
  });
});
