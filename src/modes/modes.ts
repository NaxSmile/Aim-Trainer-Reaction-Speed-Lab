export type ModeId = 'reaction' | 'gridshot' | 'flick' | 'precision' | 'tracking';

export interface Mode {
  id: ModeId;
  label: string;
  key: string; // keyboard shortcut
  hint: string;
}

export const MODES: readonly Mode[] = [
  { id: 'reaction', label: 'Reaction', key: '1', hint: 'Wait for the signal, then click.' },
  { id: 'gridshot', label: 'Gridshot', key: '2', hint: 'Clear targets as fast as you can.' },
  { id: 'flick', label: 'Flick', key: '3', hint: 'Return to centre, then snap to the target.' },
  { id: 'precision', label: 'Precision', key: '4', hint: 'One tiny target at a time. Place each shot.' },
  { id: 'tracking', label: 'Tracking', key: '5', hint: 'Keep your cursor on the moving target. No clicking needed.' },
];
