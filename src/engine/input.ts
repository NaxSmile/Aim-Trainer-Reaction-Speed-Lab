import type { Settings } from '../storage/settings';
import { pixelsPerCount } from './sensitivity';

export interface Point {
  x: number;
  y: number;
}

interface Handlers {
  press(x: number, y: number, time: number): void;
  move(point: Point | null): void;
  redraw(): void;
  /** The browser released the mouse, for example because the player pressed Esc. */
  lockLost(): void;
}

export function drawCrosshair(ctx: CanvasRenderingContext2D, x: number, y: number, style: string, color: string): void {
  const path = new Path2D();
  if (style === 'dot') {
    path.arc(x, y, 3, 0, Math.PI * 2);
  } else {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      path.moveTo(x + dx * 4, y + dy * 4);
      path.lineTo(x + dx * 10, y + dy * 10);
    }
  }
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#000';
  ctx.stroke(path);
  ctx.lineWidth = 2;
  ctx.strokeStyle = color;
  ctx.stroke(path);
  if (style === 'dot') {
    ctx.fillStyle = color;
    ctx.fill(path);
  }
}

/** Asks for raw movement, without the operating system's mouse acceleration. */
export async function lockPointer(element: HTMLElement): Promise<'raw' | 'adjusted' | 'failed'> {
  try {
    await element.requestPointerLock({ unadjustedMovement: true });
    return 'raw';
  } catch {
    try {
      await element.requestPointerLock(); // some browsers and systems have no raw input
      return 'adjusted';
    } catch {
      return 'failed';
    }
  }
}

/**
 * One source of aim for every mode. With no game selected it reports the normal cursor.
 * With a game selected it locks the mouse and moves its own crosshair at that game's sensitivity.
 */
export function createInput(canvas: HTMLCanvasElement, settings: Settings, handlers: Handlers) {
  const crosshair: Point = { x: 0, y: 0 };
  let frameRequested = false;

  const isLocked = (): boolean => document.pointerLockElement === canvas;

  // Redraw at most once per frame, however often the mouse reports.
  function scheduleRedraw(): void {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(() => {
      frameRequested = false;
      handlers.redraw();
    });
  }

  async function lock(): Promise<boolean> {
    if (isLocked()) return true;
    return (await lockPointer(canvas)) !== 'failed';
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    if (settings.game === 'off') {
      handlers.press(event.offsetX, event.offsetY, event.timeStamp);
    } else if (isLocked()) {
      handlers.press(crosshair.x, crosshair.y, event.timeStamp);
    } else {
      void lock(); // the first click only captures the mouse
    }
  });

  canvas.addEventListener('mousemove', (event) => {
    if (settings.game === 'off') {
      handlers.move({ x: event.offsetX, y: event.offsetY });
      return;
    }
    if (!isLocked()) return;

    const scale = pixelsPerCount(settings.game, settings.sensitivity[settings.game], window.screen.height);
    crosshair.x = Math.min(canvas.clientWidth, Math.max(0, crosshair.x + event.movementX * scale));
    crosshair.y = Math.min(canvas.clientHeight, Math.max(0, crosshair.y + event.movementY * scale));
    handlers.move(crosshair);
    scheduleRedraw();
  });

  canvas.addEventListener('pointerleave', () => {
    if (!isLocked()) handlers.move(null);
  });

  let wasLocked = false;
  document.addEventListener('pointerlockchange', () => {
    document.body.classList.toggle('locked', isLocked());
    if (isLocked()) {
      wasLocked = true;
      crosshair.x = canvas.clientWidth / 2;
      crosshair.y = canvas.clientHeight / 2;
      handlers.move(crosshair);
    } else if (wasLocked) {
      wasLocked = false;
      handlers.lockLost();
    }
    handlers.redraw();
  });

  return {
    lock,
    release(): void {
      if (isLocked()) document.exitPointerLock();
    },
    /** The locked mouse has no system cursor, so draw one. */
    draw(ctx: CanvasRenderingContext2D): void {
      if (isLocked()) drawCrosshair(ctx, crosshair.x, crosshair.y, settings.crosshair, settings.accent);
    },
  };
}
