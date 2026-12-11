import { GAMES, type GameId } from '../engine/sensitivity';
import type { ModeId } from '../modes/modes';
import type { Store } from './history';

export const TARGET_SIZES = [
  { value: 12, label: 'Small' },
  { value: 16, label: 'Head' },
  { value: 22, label: 'Large' },
] as const;
export const ROUND_LENGTHS = [
  { value: 15, label: '15s' },
  { value: 30, label: '30s' },
  { value: 60, label: '60s' },
] as const;
export const ACCENTS = [
  { value: '#19e6f0', label: 'Cyan' },
  { value: '#ff7a1a', label: 'Orange' },
  { value: '#7bd66f', label: 'Green' },
  { value: '#ff6b5e', label: 'Red' },
] as const;
export const CROSSHAIRS = [
  { value: 'system', label: 'System' },
  { value: 'cross', label: 'Cross' },
  { value: 'dot', label: 'Dot' },
] as const;

export const AIM_STYLES = [
  { value: 'off', label: 'Cursor' },
  ...(Object.keys(GAMES) as GameId[]).map((id) => ({ value: id, label: GAMES[id].label })),
];

export interface Settings {
  targetRadius: number; // CSS pixels
  roundSeconds: number;
  accent: string;
  crosshair: string;
  volume: number; // 0 to 1
  game: GameId | 'off'; // 'off' uses the normal cursor
  sensitivity: Record<GameId, number>; // as typed in each game
  dpi: number;
}

export const DEFAULTS: Settings = {
  targetRadius: 16,
  roundSeconds: 30,
  accent: '#19e6f0',
  crosshair: 'cross',
  volume: 0.5,
  game: 'off',
  sensitivity: { valorant: 0.35, cs2: 1.25, apex: 1.5, overwatch: 5 },
  dpi: 800,
};

const KEY = 'aim-lab:settings:v1';

/** Each saved value is checked, so old or hand-edited data cannot break the game. */
export function loadSettings(store: Store): Settings {
  let saved: Partial<Settings> = {};
  try {
    saved = JSON.parse(store.getItem(KEY) ?? '{}') ?? {};
  } catch {
    // Damaged or blocked storage: use the defaults.
  }

  const pick = <T>(options: readonly { value: T }[], value: unknown, fallback: T): T =>
    options.some((option) => option.value === value) ? (value as T) : fallback;
  const volume = Number(saved.volume ?? DEFAULTS.volume);
  const inRange = (value: unknown, min: number, max: number, fallback: number): number =>
    typeof value === 'number' && value >= min && value <= max ? value : fallback;
  const sensitivity = { ...DEFAULTS.sensitivity };
  for (const id of Object.keys(GAMES) as GameId[]) {
    sensitivity[id] = inRange(saved.sensitivity?.[id], 0.001, 100, DEFAULTS.sensitivity[id]);
  }

  return {
    targetRadius: pick<number>(TARGET_SIZES, saved.targetRadius, DEFAULTS.targetRadius),
    roundSeconds: pick<number>(ROUND_LENGTHS, saved.roundSeconds, DEFAULTS.roundSeconds),
    accent: pick<string>(ACCENTS, saved.accent, DEFAULTS.accent),
    crosshair: pick<string>(CROSSHAIRS, saved.crosshair, DEFAULTS.crosshair),
    volume: volume >= 0 && volume <= 1 ? volume : DEFAULTS.volume,
    game: pick<string>(AIM_STYLES, saved.game, DEFAULTS.game) as Settings['game'],
    sensitivity,
    dpi: inRange(saved.dpi, 100, 32000, DEFAULTS.dpi),
  };
}

export function saveSettings(store: Store, settings: Settings): void {
  try {
    store.setItem(KEY, JSON.stringify(settings));
  } catch {
    // The settings still apply until the page is closed.
  }
}

/** Scores are only compared with others played under the same conditions. */
export function variantOf(mode: ModeId, settings: Settings): string {
  if (mode === 'reaction') return '';
  const aim = settings.game === 'off' ? '' : `-${settings.game}`;
  return `${settings.roundSeconds}s-r${settings.targetRadius}${aim}`;
}
