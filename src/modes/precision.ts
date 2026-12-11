import { isInsideCircle } from '../engine/geometry';
import { nearestOffset, type Offset } from '../stats/misses';
import type { Settings } from '../storage/settings';
import type { TargetGame } from './clickGame';

/** One target at half the usual size, somewhere new after every hit. */
export class Precision implements TargetGame {
  hits = 0;
  shots = 0;
  misses: Offset[] = [];

  // Position as a share of the arena (0 to 1), so resizing keeps it in place.
  private spot = { x: 0.5, y: 0.5 };
  private readonly settings: Settings;

  constructor(settings: Settings) {
    this.settings = settings;
  }

  reset(): void {
    this.hits = 0;
    this.shots = 0;
    this.misses = [];
    this.move();
  }

  shoot(x: number, y: number, width: number, height: number): boolean {
    this.shots++;
    const target = this.position(width, height);
    const radius = this.settings.targetRadius / 2;

    if (!isInsideCircle(x, y, target.x, target.y, radius)) {
      this.misses.push(nearestOffset(x, y, [target], radius));
      return false;
    }
    this.hits++;
    this.move();
    return true;
  }

  draw(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const { x, y } = this.position(width, height);
    ctx.fillStyle = this.settings.accent;
    ctx.beginPath();
    ctx.arc(x, y, this.settings.targetRadius / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  private position(width: number, height: number) {
    return { x: this.spot.x * width, y: this.spot.y * height };
  }

  private move(): void {
    // The middle 70% keeps targets away from the edges.
    this.spot = { x: 0.15 + Math.random() * 0.7, y: 0.15 + Math.random() * 0.7 };
  }
}
