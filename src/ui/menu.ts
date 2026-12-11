import { MODES, type Mode, type ModeId } from '../modes/modes';

/** Builds the mode buttons and reports every selection through onSelect. */
export function createModeMenu(container: HTMLElement, onSelect: (mode: Mode) => void): (id: ModeId) => void {
  const buttons = MODES.map((mode) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = `<kbd>${mode.key}</kbd>${mode.label}`;
    button.addEventListener('click', () => select(mode));
    container.append(button);
    return button;
  });

  function select(mode: Mode): void {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(MODES[i].id === mode.id));
    });
    onSelect(mode);
  }

  window.addEventListener('keydown', (event) => {
    // Leave browser shortcuts such as Ctrl+1 alone.
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // Digits typed into a settings field are not shortcuts.
    if (event.target instanceof HTMLInputElement && event.target.type === 'number') return;
    const mode = MODES.find((m) => m.key === event.key);
    if (mode) select(mode);
  });

  select(MODES[0]);
  return (id) => select(MODES.find((m) => m.id === id)!);
}
