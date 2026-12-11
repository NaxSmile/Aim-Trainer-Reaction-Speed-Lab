import './styles/main.css';
import { playHit, setVolume, toggleMute } from './audio/sound';
import { setupCanvas } from './engine/canvas';
import { createHitEffects } from './engine/effects';
import { createInput } from './engine/input';
import type { Controller, View } from './modes/controller';
import { createClickGame } from './modes/clickGame';
import { Flick } from './modes/flick';
import { Gridshot } from './modes/gridshot';
import type { ModeId } from './modes/modes';
import { Precision } from './modes/precision';
import { createReaction } from './modes/reaction';
import { createTimedRound, type RoundGame } from './modes/timedRound';
import { Tracking } from './modes/tracking';
import { METRICS } from './stats/metrics';
import { best } from './stats/score';
import { addResult, loadHistory } from './storage/history';
import { loadSettings, saveSettings, variantOf, type Settings } from './storage/settings';
import { crosshairCursor } from './ui/crosshair';
import { createHomeScreen } from './ui/home';
import { createHistoryPanel } from './ui/historyPanel';
import { createProgressPage } from './ui/progressPage';
import { createModeMenu } from './ui/menu';
import { createResultsScreen } from './ui/resultsScreen';
import { createSettingsPanel } from './ui/settingsPanel';

function getElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element #${id}`);
  return element as T;
}

const canvas = getElement<HTMLCanvasElement>('arena-canvas');
const prompt = getElement('prompt');
const statsBar = getElement('stats');

let active: Controller | undefined;
let activeMode: ModeId = 'reaction';

// One shared object: the settings panel edits it and the game modes read it.
const settings = loadSettings(localStorage);
const historyPanel = createHistoryPanel(getElement('history'), localStorage, settings);
const settingsPanel = createSettingsPanel(getElement('settings'), settings, changeSetting);
const homeScreen = createHomeScreen(getElement('home'), localStorage, settings, (id) => selectMode(id));
const progressPage = createProgressPage(getElement('progress'), localStorage, settings, (id) => selectMode(id));
const resultsScreen = createResultsScreen(getElement('results'), localStorage, settings, restart);
const redraw: () => void = setupCanvas(canvas, (ctx, width, height) => {
  active?.draw(ctx, width, height);
  // Only during play, so no ring lingers behind a menu.
  if (document.body.classList.contains('playing')) effects.draw(ctx);
  input.draw(ctx);
});

const effects = createHitEffects(() => redraw(), () => settings.accent);
const onHit = effects.add;

const input = createInput(canvas, settings, {
  press: (x, y, time) => active?.press(x, y, time, canvas.clientWidth, canvas.clientHeight),
  move: (point) => active?.move?.(point),
  redraw: () => redraw(),
  lockLost() {
    // Losing the mouse mid-round ends it. Between rounds there is nothing to stop.
    if (document.body.classList.contains('playing')) backToStart();
  },
});

const view: View = {
  redraw,
  size: () => ({ width: canvas.clientWidth, height: canvas.clientHeight }),
  prompt(message) {
    prompt.hidden = !message;
    if (!message) return;
    prompt.querySelector('h2')!.textContent = message.title;
    prompt.querySelector('p')!.textContent = message.text;
  },
  stats(items) {
    // Cells are created once and then only their text changes, as this runs every frame.
    while (statsBar.children.length < items.length) {
      statsBar.append(document.createElement('div'));
      statsBar.lastElementChild!.append(document.createElement('span'), document.createElement('strong'));
    }
    items.forEach((item, i) => {
      const [label, value] = statsBar.children[i].children;
      label.textContent = item.label;
      value.textContent = item.value;
    });
  },
  playing: (isPlaying) => document.body.classList.toggle('playing', isPlaying),
  results(summary) {
    input.release(); // the player needs the cursor back
    resultsScreen.show(summary);
  },
  record(result) {
    const variant = variantOf(result.mode, settings);
    const earlier = loadHistory(localStorage).filter((r) => r.mode === result.mode && r.variant === variant);
    addResult(localStorage, { ...result, variant, at: Date.now() });
    return best(earlier.map((r) => r.value), METRICS[result.mode].lowerIsBetter);
  },
};

const timed = (mode: ModeId, game: RoundGame): Controller => createTimedRound(mode, game, view, settings);

const controllers: Record<ModeId, Controller> = {
  reaction: createReaction(view, settings),
  gridshot: timed('gridshot', createClickGame(new Gridshot(settings), 'rate', onHit)),
  flick: timed('flick', createClickGame(new Flick(settings), 'time', onHit)),
  precision: timed('precision', createClickGame(new Precision(settings), 'rate', onHit)),
  tracking: timed('tracking', new Tracking(settings)),
};

function applySettings(): void {
  document.documentElement.style.setProperty('--accent', settings.accent);
  canvas.style.cursor = crosshairCursor(settings.crosshair, settings.accent);
  setVolume(settings.volume);
  document.body.classList.toggle('game-aim', settings.game !== 'off');
}

function changeSetting(key: keyof Settings): void {
  applySettings();
  saveSettings(localStorage, settings);
  active?.reset();
  if (key === 'volume') playHit(); // lets the player hear the new level
}

async function restart(): Promise<void> {
  if (settings.game !== 'off' && !(await input.lock())) return;
  resultsScreen.close();
  active?.start();
}

function backToStart(): void {
  resultsScreen.close();
  active?.reset();
  input.release();
}

const soundButton = getElement<HTMLButtonElement>('sound-toggle');
function switchSound(): void {
  soundButton.innerHTML = `<kbd>M</kbd>Sound ${toggleMute() ? 'off' : 'on'}`;
}
soundButton.addEventListener('click', switchSound);

const historyButton = getElement<HTMLButtonElement>('history-toggle');
function showHistory(show: boolean): void {
  historyButton.setAttribute('aria-pressed', String(show));
  if (!show) {
    historyPanel.close();
    return;
  }
  showSettings(false);
  closePages();
  backToStart(); // a round must not run behind the panel
  historyPanel.open(activeMode);
}
historyButton.addEventListener('click', () => showHistory(!historyPanel.isOpen));

const settingsButton = getElement<HTMLButtonElement>('settings-toggle');
function showSettings(show: boolean): void {
  settingsButton.setAttribute('aria-pressed', String(show));
  if (!show) {
    settingsPanel.close();
    return;
  }
  showHistory(false);
  closePages();
  backToStart();
  settingsPanel.open();
}
settingsButton.addEventListener('click', () => showSettings(!settingsPanel.isOpen));

function closePages(): void {
  homeScreen.close();
  progressPage.close();
}

/** Home and progress replace the arena. */
function showPage(page: { open(): void }): void {
  showHistory(false);
  showSettings(false);
  closePages();
  backToStart();
  page.open();
}
const showHome = (): void => showPage(homeScreen);
getElement('home').addEventListener('click', (event) => {
  if ((event.target as HTMLElement).closest('#progress-button')) showPage(progressPage);
});
getElement('home-button').addEventListener('click', showHome);

window.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  if (event.target instanceof HTMLInputElement && event.target.type === 'number') return;
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (historyPanel.isOpen) showHistory(false);
    else if (settingsPanel.isOpen) showSettings(false);
    else if (progressPage.isOpen) showHome();
    else backToStart();
  }
  if (key === 'r' && resultsScreen.isOpen) void restart();
  if (key === 'h') showHistory(!historyPanel.isOpen);
  if (key === 's') showSettings(!settingsPanel.isOpen);
  if (key === 'm') switchSound();
  if (key === '0') showHome();
  if (key === 'p') showPage(progressPage);
});

applySettings();
const selectMode = createModeMenu(getElement('mode-menu'), (mode) => {
  closePages();
  const next = controllers[mode.id];
  // Pressing the current mode's key again must not end a round.
  if (next === active) return;

  showHistory(false);
  showSettings(false);
  backToStart();
  activeMode = mode.id;
  active = next;
  active.reset();
});
showHome();
