// Short synthesized tones, so the project needs no audio files.
let context: AudioContext | null = null;
let muted = false;
let volume = 0.5;

function tone(frequency: number, duration: number): void {
  if (muted || volume === 0) return;
  // Browsers only allow audio after a click or key press, so create it on first use.
  context ??= new AudioContext({ latencyHint: 'interactive' });
  void context.resume();

  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;

  oscillator.type = 'triangle';
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.3 * volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration); // fade out without a pop

  oscillator.connect(gain).connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

export const playHit = (): void => tone(880, 0.06);
export const playMiss = (): void => tone(180, 0.09);

export function setVolume(level: number): void {
  volume = level;
}

export function toggleMute(): boolean {
  muted = !muted;
  return muted;
}
