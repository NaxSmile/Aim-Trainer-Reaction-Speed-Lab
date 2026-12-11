import { playHit, playMiss } from '../audio/sound';
import { median } from '../stats/score';
import type { Settings } from '../storage/settings';
import { showIntro, type Controller, type View } from './controller';

const TRIALS = 5;
const MIN_WAIT_MS = 1500;
const MAX_WAIT_MS = 4000;

type Phase = 'idle' | 'waiting' | 'signal' | 'paused' | 'done';

export function createReaction(view: View, settings: Settings): Controller {
  let phase: Phase = 'idle';
  let times: number[] = [];
  let signalDueAt = 0;
  let shownAt = 0;
  let frame = 0;

  const ms = (value: number | null | undefined): string => (value == null ? '—' : `${Math.round(value)} ms`);

  function showStats(): void {
    view.stats([
      { label: 'Trials', value: `${times.length} / ${TRIALS}` },
      { label: 'Last', value: ms(times.at(-1)) },
      { label: 'Median', value: ms(median(times)) },
      { label: 'Best', value: times.length ? ms(Math.min(...times)) : '—' },
    ]);
  }

  // Waits frame by frame, so the signal is drawn and timestamped in the same frame.
  function waitForSignal(frameTime: number): void {
    if (frameTime < signalDueAt) {
      frame = requestAnimationFrame(waitForSignal);
      return;
    }
    phase = 'signal';
    shownAt = frameTime;
    view.prompt(null);
    view.redraw();
  }

  function arm(): void {
    cancelAnimationFrame(frame);
    phase = 'waiting';
    signalDueAt = performance.now() + MIN_WAIT_MS + Math.random() * (MAX_WAIT_MS - MIN_WAIT_MS);
    view.playing(true);
    view.prompt({ title: 'Wait', text: 'Click when the screen changes color.' });
    view.redraw();
    frame = requestAnimationFrame(waitForSignal);
  }

  function rest(next: Phase): void {
    cancelAnimationFrame(frame);
    phase = next;
    view.playing(false);
    view.redraw();
  }

  function start(): void {
    times = [];
    showStats();
    arm();
  }

  function finish(): void {
    const value = median(times)!;
    const previousBest = view.record({ mode: 'reaction', value, accuracy: null });
    rest('done');
    view.prompt(null);
    view.results({
      mode: 'reaction',
      value,
      previousBest,
      rows: [
        { label: 'Fastest', value: ms(Math.min(...times)) },
        { label: 'Slowest', value: ms(Math.max(...times)) },
      ],
      chart: {
        title: 'Time per trial (ms)',
        bars: times.map((time, i) => ({ label: String(i + 1), value: time, text: String(Math.round(time)) })),
      },
    });
  }

  return {
    press(_x, _y, time) {
      if (phase === 'idle' || phase === 'done') return start();
      if (phase === 'paused') return arm();

      const reaction = time - shownAt;
      if (phase === 'waiting' || reaction < 0) {
        playMiss();
        rest('paused');
        view.prompt({ title: 'Too early', text: 'Click to retry this trial.' });
        return;
      }

      playHit();
      times.push(reaction);
      showStats();
      if (times.length === TRIALS) return finish();
      rest('paused');
      view.prompt({ title: ms(reaction), text: 'Click for the next trial.' });
    },
    start,
    reset() {
      times = [];
      rest('idle');
      showStats();
      showIntro(view, 'reaction');
    },
    draw(ctx, width, height) {
      if (phase !== 'signal') return;
      ctx.fillStyle = settings.accent;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#121417';
      ctx.font = "600 64px 'IBM Plex Mono', monospace";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('CLICK', width / 2, height / 2);
    },
  };
}
