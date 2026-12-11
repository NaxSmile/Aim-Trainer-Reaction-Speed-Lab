import { isInsideCircle } from '../engine/geometry';
import { nearestOffset, type Offset } from '../stats/misses';
import type { Settings } from '../storage/settings';

const COLUMNS = 5;
const ROWS = 4;
const TARGET_COUNT = 3;

/**
 * Targets are stored as grid cell numbers, not pixels,
 * so they stay in place when the window is resized mid-round.
 */
export class Gridshot {
  hits = 0;
  shots = 0;
  misses: Offset[] = [];
  private cells: number[] = [];
  private readonly settings: Settings;

  constructor(settings: Settings) {
    this.settings = settings;
  }

  reset(): void {
    this.hits = 0;
    this.shots = 0;
    this.misses = [];
    this.cells = [];
    while (this.cells.length < TARGET_COUNT) this.cells.push(this.freeCell());
  }

  /** Registers one shot and returns whether it hit. */
  shoot(x: number, y: number, width: number, height: number): boolean {
    this.shots++;

    const index = this.cells.findIndex((cell) => {
      const target = this.position(cell, width, height);
      return isInsideCircle(x, y, target.x, target.y, target.radius);
    });
    if (index === -1) {
      const targets = this.cells.map((cell) => this.position(cell, width, height));
      this.misses.push(nearestOffset(x, y, targets, targets[0].radius));
      return false;
    }

    this.hits++;
    // The hit cell is still listed here, so the new target cannot reappear in it.
    this.cells[index] = this.freeCell();
    return true;
  }

  draw(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.fillStyle = this.settings.accent;
    for (const cell of this.cells) {
      const { x, y, radius } = this.position(cell, width, height);
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private position(cell: number, width: number, height: number) {
    const spacing = Math.min(width / (COLUMNS + 2), height / (ROWS + 2), 120);
    const column = cell % COLUMNS;
    const row = Math.floor(cell / COLUMNS);

    return {
      x: width / 2 + (column - (COLUMNS - 1) / 2) * spacing,
      y: height / 2 + (row - (ROWS - 1) / 2) * spacing,
      radius: Math.min(this.settings.targetRadius, spacing * 0.3),
    };
  }

  private freeCell(): number {
    const free: number[] = [];
    for (let cell = 0; cell < COLUMNS * ROWS; cell++) {
      if (!this.cells.includes(cell)) free.push(cell);
    }
    return free[Math.floor(Math.random() * free.length)];
  }
}
