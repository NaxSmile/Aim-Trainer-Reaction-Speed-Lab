import { MODES, type ModeId } from '../modes/modes';
import { METRICS, type Metric } from '../stats/metrics';
import { summarize } from '../stats/progress';
import { loadHistory, type Store } from '../storage/history';
import { variantOf, type Settings } from '../storage/settings';

function describeChange(metric: Metric, change: number | null): string {
  if (change === null) return 'Needs 10 runs';
  if (change === 0) return 'No change';
  return `${metric.format(Math.abs(change))} ${change > 0 ? 'better' : 'worse'}`;
}

/** All modes side by side. Selecting a row plays that mode. */
export function createProgressPage(panel: HTMLElement, store: Store, settings: Settings, onPick: (id: ModeId) => void) {
  function render(): void {
    const history = loadHistory(store);
    panel.innerHTML = `
      <header>
        <h2>Progress</h2>
        <p>Total saved runs: ${history.length}. The table covers your current settings.</p>
      </header>
      <div class="table">
        <div class="line head label">
          <span>Mode</span><span>Runs</span><span>Best</span><span>Average</span><span>Last 5</span><span>Last 5 vs previous 5</span>
        </div>
      </div>`;

    for (const mode of MODES) {
      const metric = METRICS[mode.id];
      const values = history
        .filter((r) => r.mode === mode.id && r.variant === variantOf(mode.id, settings))
        .map((r) => r.value);
      const progress = summarize(values, metric.lowerIsBetter);
      const show = (v: number | null): string => (v === null ? '—' : metric.format(v));

      const line = document.createElement('button');
      line.type = 'button';
      line.className = 'line';
      line.innerHTML = `
        <strong>${mode.label}</strong>
        <span>${progress.runs}</span>
        <span>${show(progress.best)}</span>
        <span>${show(progress.average)}</span>
        <span>${show(progress.recent)}</span>
        <span class="${(progress.change ?? 0) > 0 ? 'up' : ''}">${describeChange(metric, progress.change)}</span>`;
      line.addEventListener('click', () => onPick(mode.id));
      panel.querySelector('.table')!.append(line);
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
