import {
  CategoryScale,
  Chart,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import type { ModeId } from '../modes/modes';
import { GAMES } from '../engine/sensitivity';
import { METRICS } from '../stats/metrics';
import { best } from '../stats/score';
import { clearMode, loadHistory, type Store } from '../storage/history';
import { TARGET_SIZES, variantOf, type Settings } from '../storage/settings';

// Registering only what a line chart needs keeps the download small.
Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip);

export function createHistoryPanel(panel: HTMLElement, store: Store, settings: Settings) {
  panel.innerHTML = `
    <header><h2></h2><button type="button">Clear</button></header>
    <p></p>
    <div class="chart"><canvas></canvas></div>`;
  const title = panel.querySelector('h2')!;
  const summary = panel.querySelector('p')!;
  const clearButton = panel.querySelector('button')!;
  const chartBox = panel.querySelector<HTMLElement>('.chart')!;
  const canvas = panel.querySelector('canvas')!;

  let chart: Chart | undefined;
  let current: ModeId = 'reaction';

  function render(): void {
    const metric = METRICS[current];
    const results = loadHistory(store).filter((r) => r.mode === current && r.variant === variantOf(current, settings));
    const values = results.map((r) => r.value);
    const record = best(values, metric.lowerIsBetter);

    const size = TARGET_SIZES.find((s) => s.value === settings.targetRadius)!.label;
    const aim = settings.game === 'off' ? 'cursor' : GAMES[settings.game].label;
    const conditions = current === 'reaction' ? '' : ` (${settings.roundSeconds}s, ${size.toLowerCase()} targets, ${aim})`;
    title.textContent = metric.title + conditions;
    summary.textContent =
      record === null
        ? 'No results yet. Finish a round to see it here.'
        : `Best ${metric.format(record)} · Latest ${metric.format(values[values.length - 1])} · Saved: ${values.length}`;
    chartBox.hidden = clearButton.hidden = record === null;

    chart?.destroy();
    chart = undefined;
    if (record === null) return;

    chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: results.map((_, i) => String(i + 1)),
        datasets: [{ data: values, borderColor: settings.accent, backgroundColor: settings.accent, borderWidth: 1.5 }],
      },
      options: {
        animation: false,
        maintainAspectRatio: false,
        plugins: { tooltip: { callbacks: { label: (item) => metric.format(values[item.dataIndex]) } } },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#8b929c' } },
          y: { grid: { color: '#2b3037' }, ticks: { color: '#8b929c' } },
        },
      },
    });
  }

  clearButton.addEventListener('click', () => {
    if (!window.confirm('Delete the history shown here?')) return;
    clearMode(store, current, variantOf(current, settings));
    render();
  });

  return {
    get isOpen(): boolean {
      return !panel.hidden;
    },
    open(mode: ModeId): void {
      current = mode;
      panel.hidden = false;
      render();
    },
    close(): void {
      panel.hidden = true;
    },
  };
}
