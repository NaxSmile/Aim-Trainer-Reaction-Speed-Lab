import { isInsideCircle } from '../engine/geometry';
import { nearestOffset, type Offset } from '../stats/misses';
import type { Settings } from '../storage/settings';
import type { TargetGame } from './clickGame';

/**
 * Alternates between a centre target and an outer one, so every flick
 * starts from the same place. Only the outer target is scored.
 */
export class Flick implements TargetGame {
  hits = 0;
  shots = 0;
  hitTimes: number[] = [];

  // Offset from the centre, each axis from -1 to 1. Null means the centre target is up.
  private offset: { x: number; y: number } | null = null;
  private shownAt = 0;
  misses: Offset[] = [];
  private readonly settings: Settings;

  constructor(settings: Settings) {
    this.settings = settings;
  }

  reset(): void {
    this.hits = 0;
    this.shots = 0;
    this.hitTimes = [];
    this.misses = [];
    this.offset = null;
  }

  shoot(x: number, y: number, width: number, height: number, time: number): boolean {
    const target = this.position(width, height);
    const hit = isInsideCircle(x, y, target.x, target.y, this.settings.targetRadius);

    if (!this.offset) {
      // Clicking the centre arms the next flick; it is not scored.
      if (hit) {
        this.offset = this.randomOffset();
        this.shownAt = time;
      }
      return false;
    }

    this.shots++;
    if (!hit) {
      this.misses.push(nearestOffset(x, y, [target], this.settings.targetRadius));
      return false;
    }

    this.hits++;
    this.hitTimes.push(time - this.shownAt);
    this.offset = null;
    return true;
  }

  draw(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const { x, y } = this.position(width, height);
    ctx.beginPath();
    ctx.arc(x, y, this.settings.targetRadius, 0, Math.PI * 2);
    if (this.offset) {
      ctx.fillStyle = this.settings.accent;
      ctx.fill();
    } else {
      // Outline only, so the centre is easy to tell apart from a real target.
      ctx.strokeStyle = '#8b929c';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  private position(width: number, height: number) {
    const offset = this.offset ?? { x: 0, y: 0 };
    return {
      x: width / 2 + offset.x * width * 0.4,
      y: height / 2 + offset.y * height * 0.35,
    };
  }

  private randomOffset(): { x: number; y: number } {
    let x = 0;
    let y = 0;
    // Retry until the target is far enough out to need a real flick.
    while (Math.hypot(x, y) < 0.4) {
      x = Math.random() * 2 - 1;
      y = Math.random() * 2 - 1;
    }
    return { x, y };
  }
}
