import { MODES, type ModeId } from '../modes/modes';
import { METRICS } from '../stats/metrics';
import { best } from '../stats/score';
import { loadHistory, type Store } from '../storage/history';
import { variantOf, type Settings } from '../storage/settings';

const TREND_POINTS = 20;

/** A small line of recent results. Pure SVG, so it needs no chart library. */
function trendLine(values: number[]): string {
  if (values.length < 2) return '<p class="empty">Play twice to see a trend</p>';
  const low = Math.min(...values);
  const range = Math.max(...values) - low || 1;
  const points = values
    .map((v, i) => `${((i / (values.length - 1)) * 100).toFixed(1)},${(28 - ((v - low) / range) * 26).toFixed(1)}`)
    .join(' ');
  return `<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points}" /></svg>`;
}

export function createHomeScreen(panel: HTMLElement, store: Store, settings: Settings, onPick: (id: ModeId) => void) {
  function render(): void {
    const history = loadHistory(store);

    panel.innerHTML = `
      <header>
        <img src="${import.meta.env.BASE_URL}logo.png" alt="" width="88" height="88" />
        <div><h2>Select a drill</h2><p>Press 1 to 5. Results stay in this browser.</p></div>
        <button type="button" id="progress-button"><kbd>P</kbd>Progress</button>
      </header>
      <div class="cards"></div>`;

    for (const mode of MODES) {
      const metric = METRICS[mode.id];
      const values = history
        .filter((r) => r.mode === mode.id && r.variant === variantOf(mode.id, settings))
        .map((r) => r.value);
      const record = best(values, metric.lowerIsBetter);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'card';
      card.innerHTML = `
        <span class="number">0${mode.key}</span>
        <strong class="name">${mode.label}</strong>
        <span class="about">${mode.hint}</span>
        <span class="label">${metric.label}, best</span>
        <span class="record">${record === null ? '—' : metric.format(record)}</span>
        <div class="trend">${trendLine(values.slice(-TREND_POINTS))}</div>
        <span class="runs">Runs: ${values.length}</span>`;
      card.addEventListener('click', () => onPick(mode.id));
      panel.querySelector('.cards')!.append(card);
    }
  }

  return {
    get isOpen(): boolean {
      return !panel.hidden;
    },
    open(): void {
      render();
      panel.hidden = false;
      document.body.classList.add('home');
    },
    close(): void {
      panel.hidden = true;
      document.body.classList.remove('home');
    },
  };
}
