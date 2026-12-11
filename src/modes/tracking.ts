import { isInsideCircle } from '../engine/geometry';
import type { Settings } from '../storage/settings';
import type { Outcome, RoundGame } from './timedRound';

const SPEED = 220; // CSS pixels per second
const MIN_TURN_MS = 400;
const MAX_TURN_MS = 1200;

/** Scores the share of the round the pointer spends on a moving target. */
export class Tracking implements RoundGame {
  x = 0;
  y = 0;
  private angle = 0;
  private turnInMs = 0;
  private onTargetMs = 0;
  private trackedMs = 0;
  private pointer: { x: number; y: number } | null = null;
  private readonly settings: Settings;

  constructor(settings: Settings) {
    this.settings = settings;
  }

  /** Larger than a click target, since it has to be followed. */
  get radius(): number {
    return this.settings.targetRadius * 1.5;
  }

  reset(width: number, height: number): void {
    this.x = width / 2;
    this.y = height / 2;
    this.onTargetMs = 0;
    this.trackedMs = 0;
    this.turn();
  }

  press(): void {
    // Tracking is scored by position, so clicks do nothing.
  }

  move(point: { x: number; y: number } | null): void {
    this.pointer = point;
  }

  update(stepMs: number, width: number, height: number): void {
    this.turnInMs -= stepMs;
    if (this.turnInMs <= 0) this.turn();

    // Distance = speed × time, so the target moves equally fast on any monitor.
    const distance = (SPEED * stepMs) / 1000;
    let dx = Math.cos(this.angle);
    let dy = Math.sin(this.angle);
    // Bounce off the walls.
    if ((this.x <= this.radius && dx < 0) || (this.x >= width - this.radius && dx > 0)) dx = -dx;
    if ((this.y <= this.radius && dy < 0) || (this.y >= height - this.radius && dy > 0)) dy = -dy;
    this.angle = Math.atan2(dy, dx);

    this.x = Math.min(width - this.radius, Math.max(this.radius, this.x + dx * distance));
    this.y = Math.min(height - this.radius, Math.max(this.radius, this.y + dy * distance));

    this.trackedMs += stepMs;
    if (this.isOnTarget()) this.onTargetMs += stepMs;
  }

  stats(_elapsedMs: number, live: boolean) {
    const share = this.trackedMs ? this.onTargetMs / this.trackedMs : 0;
    return [
      { label: 'On target', value: live ? `${(this.onTargetMs / 1000).toFixed(1)}s` : '—' },
      { label: 'Tracking', value: live ? `${Math.round(share * 100)}%` : '—' },
      { label: 'Status', value: live ? (this.isOnTarget() ? 'On' : 'Off') : '—' },
    ];
  }

  readonly segmentTitle = 'On target over the round';

  progress(): number {
    return this.onTargetMs;
  }

  segment(gained: number, segmentMs: number) {
    const share = Math.min(100, (gained / segmentMs) * 100);
    return { value: share, text: `${Math.round(share)}%` };
  }

  outcome(roundMs: number): Outcome {
    const share = Math.min(1, this.onTargetMs / roundMs);
    return {
      value: this.onTargetMs === 0 ? null : share * 100,
      accuracy: share,
      rows: [
        { label: 'On target', value: `${(this.onTargetMs / 1000).toFixed(1)}s` },
        { label: 'Round', value: `${roundMs / 1000}s` },
      ],
    };
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.settings.accent;
    ctx.fill();
    // A white ring confirms that the pointer is on the target.
    if (this.isOnTarget()) {
      ctx.strokeStyle = '#eceef0';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  private isOnTarget(): boolean {
    return !!this.pointer && isInsideCircle(this.pointer.x, this.pointer.y, this.x, this.y, this.radius);
  }

  private turn(): void {
    this.angle = Math.random() * Math.PI * 2;
    this.turnInMs = MIN_TURN_MS + Math.random() * (MAX_TURN_MS - MIN_TURN_MS);
  }
}
