import {
  ACCENTS,
  AIM_STYLES,
  CROSSHAIRS,
  ROUND_LENGTHS,
  TARGET_SIZES,
  type Settings,
} from '../storage/settings';
import { createMouseSettings } from './mouseSettings';
import { drawPreview } from './preview';

type ChoiceKey = 'game' | 'targetRadius' | 'roundSeconds' | 'accent' | 'crosshair';

const GROUPS: { key: ChoiceKey; label: string; options: readonly { value: number | string; label: string }[] }[] = [
  { key: 'game', label: 'Aim style', options: AIM_STYLES },
  { key: 'targetRadius', label: 'Target size', options: TARGET_SIZES },
  { key: 'roundSeconds', label: 'Round length', options: ROUND_LENGTHS },
  { key: 'accent', label: 'Accent color', options: ACCENTS },
  { key: 'crosshair', label: 'Crosshair', options: CROSSHAIRS },
];

/** Edits the settings object in place and reports each change. */
export function createSettingsPanel(panel: HTMLElement, settings: Settings, onChange: (key: keyof Settings) => void) {
  const form = document.createElement('div');
  form.className = 'form';
  const preview = document.createElement('figure');
  preview.innerHTML = `<figcaption class="label">Preview, actual size</figcaption><canvas></canvas>`;
  const canvas = preview.querySelector('canvas')!;
  panel.append(form, preview);

  function changed(key: keyof Settings): void {
    onChange(key); // applies the setting first, so the preview shows the new value
    drawPreview(canvas, settings);
  }

  const mouse = createMouseSettings(settings, () => changed('sensitivity'));

  for (const group of GROUPS) {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `<span class="label">${group.label}</span><div class="choices"></div>`;
    const choices = row.querySelector('.choices')!;

    const buttons = group.options.map((option) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = option.label;
      button.setAttribute('aria-pressed', String(settings[group.key] === option.value));
      button.addEventListener('click', () => {
        Object.assign(settings, { [group.key]: option.value });
        buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
        mouse.refresh();
        changed(group.key);
      });
      choices.append(button);
      return button;
    });
    form.append(row);
    if (group.key === 'game') form.append(mouse.element);
  }

  const volume = document.createElement('label');
  volume.className = 'row';
  volume.innerHTML = `<span class="label">Volume</span><input type="range" min="0" max="1" step="0.05" />`;
  const slider = volume.querySelector('input')!;
  slider.value = String(settings.volume);
  slider.addEventListener('change', () => {
    settings.volume = Number(slider.value);
    changed('volume');
  });
  form.append(volume);

  const note = document.createElement('p');
  note.textContent = 'Scores are saved separately for each aim style, target size and round length.';
  form.append(note);

  return {
    get isOpen(): boolean {
      return !panel.hidden;
    },
    open(): void {
      panel.hidden = false;
      drawPreview(canvas, settings); // the canvas has a size only while visible
    },
    close(): void {
      panel.hidden = true;
    },
  };
}
