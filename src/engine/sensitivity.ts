/**
 * yaw: degrees of camera turn per mouse count at sensitivity 1.
 * fov: horizontal field of view in degrees on a 16:9 screen.
 */
export const GAMES = {
  valorant: { label: 'Valorant', yaw: 0.07, fov: 103 },
  cs2: { label: 'CS2', yaw: 0.022, fov: 106.26 },
  apex: { label: 'Apex', yaw: 0.022, fov: 106.26 }, // in-game FOV setting 90
  overwatch: { label: 'Overwatch', yaw: 0.0066, fov: 103 },
} as const;

export type GameId = keyof typeof GAMES;

/**
 * How far the crosshair moves on screen for one mouse count.
 * Matches the game at the centre of the view; a flat page cannot copy a 3D camera at the edges.
 */
export function pixelsPerCount(game: GameId, sensitivity: number, screenHeight: number): number {
  const { yaw, fov } = GAMES[game];
  // Distance from the eye to a virtual screen that shows this field of view.
  const focalLength = (screenHeight * (16 / 9)) / 2 / Math.tan((fov * Math.PI) / 360);
  return focalLength * ((yaw * sensitivity * Math.PI) / 180);
}

/** Mouse travel needed for a full turn. */
export function cmPer360(game: GameId, sensitivity: number, dpi: number): number {
  return (360 / (GAMES[game].yaw * sensitivity) / dpi) * 2.54;
}
