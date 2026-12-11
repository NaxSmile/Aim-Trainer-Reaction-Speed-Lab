import { describe, expect, it } from 'vitest';
import { addResult, clearMode, loadHistory, type Result, type Store } from '../src/storage/history';

function fakeStore(initial?: string): Store {
  let saved = initial ?? null;
  return {
    getItem: () => saved,
    setItem: (_key, value) => {
      saved = value;
    },
  };
}

const result = (mode: Result['mode'], value: number): Result => ({ mode, value, at: 1, accuracy: null, variant: '' });

describe('history', () => {
  it('ignores damaged data', () => {
    expect(loadHistory(fakeStore('not json'))).toEqual([]);
    expect(loadHistory(fakeStore('[null, 5]'))).toEqual([]);
  });

  it('keeps the newest 100 results per mode', () => {
    const store = fakeStore();
    addResult(store, result('flick', 1));
    for (let i = 0; i < 105; i++) addResult(store, result('gridshot', i));

    const all = loadHistory(store);
    expect(all.filter((r) => r.mode === 'gridshot')).toHaveLength(100);
    expect(all.filter((r) => r.mode === 'flick')).toHaveLength(1);
    expect(all.at(-1)?.value).toBe(104);
  });

  it('clears one mode only', () => {
    const store = fakeStore();
    addResult(store, result('flick', 1));
    addResult(store, result('reaction', 2));
    clearMode(store, 'flick');
    expect(loadHistory(store).map((r) => r.mode)).toEqual(['reaction']);
  });
});
