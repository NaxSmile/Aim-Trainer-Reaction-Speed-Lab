const LIFE_MS = 180;

/** Short rings where a shot landed. Thin and brief, so they never hide the next target. */
export function createHitEffects(redraw: () => void, color: () => string) {
  const rings: { x: number; y: number; bornAt: number }[] = [];
  let animating = false;

  function animate(): void {
    // Rings are stored oldest first, so expired ones are always at the front.
    while (rings.length && performance.now() - rings[0].bornAt >= LIFE_MS) rings.shift();
    redraw();
    animating = rings.length > 0;
    if (animating) requestAnimationFrame(animate);
  }

  return {
    add(x: number, y: number): void {
      rings.push({ x, y, bornAt: performance.now() });
      if (animating) return;
      animating = true;
      requestAnimationFrame(animate);
    },
    draw(ctx: CanvasRenderingContext2D): void {
      ctx.save();
      ctx.strokeStyle = color();
      ctx.lineWidth = 1.5;
      for (const ring of rings) {
        const age = Math.min(1, (performance.now() - ring.bornAt) / LIFE_MS);
        ctx.globalAlpha = 1 - age;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, 6 + age * 22, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    },
  };
}
