# AimLab

A browser aim trainer and reaction test, built with TypeScript and Canvas. No account, no install, and your results stay in your browser.

## Modes

| Key | Mode | What it measures |
|---|---|---|
| 1 | Reaction | Median time from signal to click, over 5 trials |
| 2 | Gridshot | Targets cleared per second |
| 3 | Flick | Median time from a centre click to hitting the target |
| 4 | Precision | Targets per second at half size |
| 5 | Tracking | Share of the round spent on a moving target |

## Features

- Home screen with your best score and recent trend for each mode
- Progress page comparing your latest runs with the ones before
- Results screen with performance over the round, recent runs and a miss map
- Target size, round length, accent color, crosshair and volume settings, with a live preview
- Pointer Lock aiming with sensitivity presets for Valorant, CS2, Apex and Overwatch
- History chart and personal best for each mode and set of conditions
- Synthesized sounds through the Web Audio API

## Run it locally

Needs Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev     # development server
npm test        # unit tests
npm run build   # production build in dist/
```

## Project structure

```text
src/
  engine/    canvas sizing, input, hit detection, sensitivity math
  modes/     one file per game, plus the shared round timer
  stats/     scoring, metrics, miss analysis
  storage/   settings and history in localStorage
  audio/     synthesized sounds
  ui/        menus, panels, chart
tests/       unit tests (Vitest)
```

## Engineering notes

- **Timing** uses `performance.now()`, event timestamps and `requestAnimationFrame`. The reaction signal is timestamped in the frame that draws it.
- **Input** registers on `pointerdown`, so a shot does not wait for the button to be released.
- **Movement** is scaled by elapsed time, so target speed does not depend on refresh rate.
- **One timer, many modes:** `timedRound.ts` owns the countdown and clock; each mode supplies only its rules.
- **Defensive storage:** saved data is validated, and damaged or blocked storage falls back to defaults.

## Privacy

There is no server, account or analytics. Scores and settings are stored in your browser's `localStorage`. The page loads its fonts from Google Fonts.

## Limitations

- Measured times include mouse, browser and monitor delay. Compare your own results on one setup, not across computers.
- Game sensitivity matching is approximate and may not feel identical in game. A flat canvas cannot reproduce a 3D camera, especially far from the centre.
- Raw mouse input is not available in every browser or operating system.
- Built for desktop with a mouse. Touch devices are not supported.
