import type { Offset } from '../stats/misses';

const SIZE = 150;
const RANGE = 4; // radii from the centre to the edge of the map

/** The circle is the target; each dot is one miss. Far misses sit on the rim. */
export function drawMissMap(canvas: HTMLCanvasElement, misses: readonly Offset[], accent: string): void {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = canvas.height = SIZE * ratio;
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const middle = SIZE / 2;
  const unit = (middle - 4) / RANGE;

  ctx.strokeStyle = '#272c31';
  ctx.beginPath();
  ctx.arc(middle, middle, middle - 4, 0, Math.PI * 2);
  ctx.moveTo(middle, 4);
  ctx.lineTo(middle, SIZE - 4);
  ctx.moveTo(4, middle);
  ctx.lineTo(SIZE - 4, middle);
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.beginPath();
  ctx.arc(middle, middle, unit, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#eceef0';
  for (const miss of misses) {
    const scale = Math.min(1, RANGE / Math.hypot(miss.x, miss.y));
    ctx.beginPath();
    ctx.arc(middle + miss.x * scale * unit, middle + miss.y * scale * unit, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
