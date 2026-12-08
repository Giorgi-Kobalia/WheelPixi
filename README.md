# WheelPixi

**Wheel of Fortune** — a clean, modular, fully responsive spinning wheel built with [Pixi.js](https://pixijs.com/) v7 and [Vite](https://vitejs.dev/).

Live demo: https://giorgi-kobalia.github.io/WheelPixi/

## Features

- **Configurable sectors (`4–16`)** — adjust the sector count live with automatic state persistence in `localStorage`
- **Two ways to spin** — trigger a random spin via the `Random` button, the center `SPIN` hub, or `Space`, or click any `Sector N` button to land directly on that sector
- **Smooth spin physics** — C¹-continuous acceleration and deceleration curve, spring-damped top pointer that reacts to passing pegs, winning-sector highlight, and subtle confetti celebration
- **Synthesized audio** — lightweight Web Audio API sound effects with a mute toggle (`M`) and no external audio files
- **Responsive across every screen**:
  - **Desktop & Ultrawide** — centered max-width layout with a spacious wheel stage and a right control dock
  - **Tablet Portrait** — stacked vertical layout with a 4-column sector grid below the wheel
  - **Mobile Portrait** — thumb-friendly bottom dock with horizontally scrollable snap-aligned sector chips and compact `320px` support
  - **Mobile Landscape** — compact side-by-side split with full wheel height and safe-area notch padding
  - **Aspect-ratio safe canvas** — `ResizeObserver`, `visualViewport`, and absolute canvas positioning prevent stretching or clipping on resize and orientation changes

## Tech Stack

- [Pixi.js](https://pixijs.com/) v7 — WebGL / Canvas rendering
- [Vite](https://vitejs.dev/) v5 — dev server and production bundler
- Vanilla ES Modules & modern CSS (`100dvh`, `safe-area-inset`, CSS Grid / Flexbox)

## Project Structure

```text
index.html
vite.config.js
.github/workflows/static.yml
src/
  main.js
  config/
    constants.js
  utils/
    colors.js
    math.js
  state/
    storage.js
    store.js
  audio/
    audioContext.js
    tones.js
    soundEngine.js
  pixi/
    WheelStage.js
    SpinController.js
    wheel/
      WheelView.js
      WheelRim.js
      WheelSectors.js
      CenterHub.js
      PointerPhysics.js
    effects/
      ConfettiSystem.js
  ui/
    UIController.js
    ControlsPanel.js
    SectorGrid.js
    StatusPill.js
  styles/
    main.css
    tokens.css
    base.css
    layout.css
    controls.css
    responsive.css
```

## Development

```bash
npm install
npm run dev
```

The dev server starts at `http://localhost:3000/`.

## Build & Preview

```bash
npm run build
npm run preview
```

Production assets are emitted to `dist/`.

## Deployment

Pushing to `main` runs [`.github/workflows/static.yml`](.github/workflows/static.yml), which installs dependencies with `npm ci`, builds `dist/` via `npm run build`, and deploys the static bundle to GitHub Pages.
