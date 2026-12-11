export type DrawFn = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;

/**
 * Keeps the canvas sharp at any window size and screen density.
 * The draw callback works in CSS pixels, the same units as mouse events.
 * Returns a function that redraws the canvas on demand.
 */
export function setupCanvas(canvas: HTMLCanvasElement, draw: DrawFn): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not supported in this browser.');

  const redraw = (): void => {
    const { clientWidth: width, clientHeight: height } = canvas;
    ctx.clearRect(0, 0, width, height);
    draw(ctx, width, height);
  };

  const resize = (): void => {
    const ratio = window.devicePixelRatio || 1;

    // The backing store uses physical pixels; changing its size also resets the context.
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    redraw();
  };

  new ResizeObserver(resize).observe(canvas);
  return redraw;
}
