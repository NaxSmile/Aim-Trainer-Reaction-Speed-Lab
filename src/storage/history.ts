import type { ModeId } from '../modes/modes';

export interface Result {
  mode: ModeId;
  at: number; // epoch milliseconds
  value: number; // the mode's headline number, see METRICS
  accuracy: number | null; // 0 to 1
  variant: string; // the conditions it was played under, see variantOf
}

const KEY = 'aim-lab:history:v1';
const LIMIT_PER_MODE = 100;

/** The two localStorage methods used here, so tests can pass a fake. */
export type Store = Pick<Storage, 'getItem' | 'setItem'>;

function isResult(item: unknown): item is Result {
  const r = item as Result | null;
  return !!r && typeof r.mode === 'string' && Number.isFinite(r.at) && Number.isFinite(r.value);
}

/** Never throws: blocked or damaged storage just means an empty history. */
export function loadHistory(store: Store): Result[] {
  try {
    const data: unknown = JSON.parse(store.getItem(KEY) ?? '[]');
    if (!Array.isArray(data)) return [];
    // Results saved before settings existed were played with the default conditions.
    return data.filter(isResult).map((r) => ({ ...r, variant: r.variant ?? (r.mode === 'reaction' ? '' : '30s-r16') }));
  } catch {
    return [];
  }
}

function write(store: Store, results: Result[]): void {
  try {
    store.setItem(KEY, JSON.stringify(results));
  } catch {
    // Storage is full or blocked. The game still works without history.
  }
}

export function addResult(store: Store, result: Result): void {
  const all = loadHistory(store);
  const matches = (r: Result): boolean => r.mode === result.mode && r.variant === result.variant;
  const group = [...all.filter(matches), result].slice(-LIMIT_PER_MODE);
  write(store, [...all.filter((r) => !matches(r)), ...group]);
}

export function clearMode(store: Store, mode: ModeId, variant?: string): void {
  write(
    store,
    loadHistory(store).filter((r) => r.mode !== mode || (variant !== undefined && r.variant !== variant)),
  );
}
