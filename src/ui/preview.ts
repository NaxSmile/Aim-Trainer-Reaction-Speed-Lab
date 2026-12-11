import { drawCrosshair } from '../engine/input';
import type { Settings } from '../storage/settings';

/** Shows a target and crosshair at their real on-screen size. */
export function drawPreview(canvas: HTMLCanvasElement, settings: Settings): void {
  const ratio = window.devicePixelRatio || 1;
  const { clientWidth: width, clientHeight: height } = canvas;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  ctx.fillStyle = settings.accent;
  ctx.beginPath();
  ctx.arc(width * 0.62, height * 0.42, settings.targetRadius, 0, Math.PI * 2);
  ctx.fill();

  drawCrosshair(ctx, width * 0.36, height * 0.62, settings.crosshair, settings.accent);
}
