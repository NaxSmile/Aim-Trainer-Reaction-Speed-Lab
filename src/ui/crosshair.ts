/**
 * Builds a CSS cursor value. The operating system draws the cursor itself,
 * so a custom crosshair adds no lag.
 */
export function crosshairCursor(style: string, color: string): string {
  if (style === 'system') return 'crosshair';

  const shape =
    style === 'dot'
      ? `<circle cx="16" cy="16" r="3" fill="${color}" stroke="black"/>`
      : `<path d="M16 5v8M16 19v8M5 16h8M19 16h8" stroke="black" stroke-width="4"/>` +
        `<path d="M16 6v6M16 20v6M6 16h6M20 16h6" stroke="${color}" stroke-width="2"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32">${shape}</svg>`;

  // "16 16" is the click point: the middle of the image.
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 16 16, crosshair`;
}
