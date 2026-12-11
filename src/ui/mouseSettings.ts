import { lockPointer } from '../engine/input';
import { cmPer360, GAMES } from '../engine/sensitivity';
import type { Settings } from '../storage/settings';

/** Sensitivity, DPI and a raw input check. Shown only when a game is selected. */
export function createMouseSettings(settings: Settings, onChange: () => void) {
  const box = document.createElement('div');
  box.className = 'mouse';
  box.innerHTML = `
    <label class="row"><span class="label">In-game sensitivity</span><input name="sensitivity" type="number" min="0.001" max="100" step="0.001" /></label>
    <label class="row"><span class="label">Mouse DPI</span><input name="dpi" type="number" min="100" max="32000" step="50" /></label>
    <div class="row"><span class="label">Check input</span><button type="button">Test mouse</button></div>
    <p></p>`;
  const sensitivity = box.querySelector<HTMLInputElement>('[name="sensitivity"]')!;
  const dpi = box.querySelector<HTMLInputElement>('[name="dpi"]')!;
  const test = box.querySelector('button')!;
  const note = box.querySelector('p')!;

  function refresh(): void {
    const game = settings.game;
    box.hidden = game === 'off';
    if (game === 'off') return;
    sensitivity.value = String(settings.sensitivity[game]);
    dpi.value = String(settings.dpi);
    const distance = cmPer360(game, settings.sensitivity[game], settings.dpi);
    note.textContent = `${distance.toFixed(1)} cm per 360° in ${GAMES[game].label}. Keep browser zoom at 100%.`;
  }

  sensitivity.addEventListener('change', () => {
    const value = Number(sensitivity.value);
    if (settings.game !== 'off' && value >= 0.001 && value <= 100) settings.sensitivity[settings.game] = value;
    refresh();
    onChange();
  });
  dpi.addEventListener('change', () => {
    const value = Number(dpi.value);
    if (value >= 100 && value <= 32000) settings.dpi = value;
    refresh();
    onChange();
  });

  // Counts horizontal movement while locked. One inch of travel should read close to the DPI.
  test.addEventListener('click', async () => {
    const result = await lockPointer(test);
    if (result === 'failed') {
      note.textContent = 'The browser refused to capture the mouse. Wait a second and try again.';
      return;
    }
    let counts = 0;
    const warning = result === 'raw' ? '' : ' Raw input is unavailable, so OS acceleration may apply.';
    const show = (): void => {
      note.textContent = `Counts: ${Math.round(counts)}. Moving 1 inch right should read about ${settings.dpi}. Esc to finish.${warning}`;
    };
    const count = (event: MouseEvent): void => {
      counts += event.movementX;
      show();
    };
    const end = (): void => {
      if (document.pointerLockElement) return;
      document.removeEventListener('mousemove', count);
      document.removeEventListener('pointerlockchange', end);
    };
    document.addEventListener('mousemove', count);
    document.addEventListener('pointerlockchange', end);
    show();
  });

  refresh();
  return { element: box, refresh };
}
