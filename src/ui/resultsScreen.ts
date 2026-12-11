import type { Summary } from '../modes/controller';
import { compareWithBest, METRICS } from '../stats/metrics';
import { missTendency } from '../stats/misses';
import { loadHistory, type Store } from '../storage/history';
import { variantOf, type Settings } from '../storage/settings';
import { barChart } from './barChart';
import { drawMissMap } from './missMap';

const RECENT_RUNS = 8;

export function createResultsScreen(panel: HTMLElement, store: Store, settings: Settings, onRestart: () => void) {
  panel.innerHTML = `
    <div class="summary">
      <p class="label metric"></p>
      <p class="score"></p>
      <p class="verdict"></p>
      <dl></dl>
      <button type="button"><kbd>R</kbd>Play again</button>
    </div>
    <div class="details">
      <div class="charts"></div>
      <figure class="map"><canvas></canvas><figcaption></figcaption></figure>
    </div>`;
  const find = (selector: string) => panel.querySelector<HTMLElement>(selector)!;
  find('button').addEventListener('click', onRestart);

  /** Recent runs under the same conditions, with the one just played highlighted. */
  function recentRuns({ mode, value }: Summary) {
    const metric = METRICS[mode];
    const runs = loadHistory(store)
      .filter((r) => r.mode === mode && r.variant === variantOf(mode, settings))
      .slice(-RECENT_RUNS);
    if (runs.length < 2) return null;

    return barChart({
      title: 'Recent runs',
      bars: runs.map((run, i) => ({
        label: String(i + 1),
        value: run.value,
        text: metric.format(run.value).replace(' ms', ''),
        highlight: value !== null && i === runs.length - 1,
      })),
    });
  }

  return {
    get isOpen(): boolean {
      return !panel.hidden;
    },
    show(summary: Summary): void {
      const { mode, value, previousBest, rows, misses, chart } = summary;
      const metric = METRICS[mode];
      find('.metric').textContent = metric.label;
      find('.score').textContent = value === null ? '—' : metric.format(value);
      find('.verdict').textContent =
        value === null ? 'Nothing scored, so nothing was saved.' : compareWithBest(metric, value, previousBest);
      find('dl').replaceChildren(
        ...rows.map(({ label, value }) => {
          const row = document.createElement('div');
          const term = document.createElement('dt');
          const detail = document.createElement('dd');
          term.textContent = label;
          detail.textContent = value;
          row.append(term, detail);
          return row;
        }),
      );

      const charts = [chart ? barChart(chart) : null, recentRuns(summary)].filter((c) => c !== null);
      find('.charts').replaceChildren(...charts);

      find('.map').hidden = !misses;
      if (misses) {
        drawMissMap(panel.querySelector('canvas')!, misses, settings.accent);
        find('.map figcaption').textContent = missTendency(misses);
      }
      panel.hidden = false;
    },
    close(): void {
      panel.hidden = true;
    },
  };
}
