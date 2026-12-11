# Twin Blades (Action G0313 Core)

A single-screen 2D HTML5 Canvas & JavaScript action game focused on **controlling two attack directions independently**.

## Core Mechanic — Twin Blades (Action G0313 Core)

Wield two blades simultaneously and aim/strike in **two independent directions** at once:

- **Left Blade (Crimson Fang):** `W / A / S / D` (supports 8 directions including diagonals) or **Left Mouse Button**
- **Right Blade (Azure Gale):** `Arrow Keys (↑ / ↓ / ← / →)` or `I / J / K / L` (supports 8 directions including diagonals) or **Right Mouse Button**
- **Dual Strike (Current Aim):** `Space`
- **Pause / Restart / Mute:** `P` or `ESC` to pause, `R` (or HUD **Restart**) to restart, `M` to toggle audio

## Levels

1. **Level 1 — Static Sanctum (Two-Step Layout):**
   - **Step 1:** Teaches independent control of the Crimson Blade and Azure Blade against static crystal obstacles.
   - **Step 2:** Presents paired static dual-seal obstacles at two independent angles to practice simultaneous directional control.
2. **Level 2 — Astral Crossfire (Dual Targets & Dynamic Hazards):**
   - Introduces **dual simultaneous targets** that must be shattered together from independent angles, alongside **dynamic hazards** (approaching dark bolts and shielded mines) requiring directional precision.

## Project Structure

- `index.html` — Single-screen canvas shell, HUD, and overlays
- `css/style.css` — Responsive HUD, blade state indicators, and win/lose screens
- `js/input.js` — Independent dual-direction keyboard & mouse input handler
- `js/audio.js` — Procedural Web Audio API sound effects
- `js/collision.js` — Directional blade-arc and sprite collision detection
- `js/particles.js` — Slash trails, sparks, shockwaves, and floating combat text
- `js/player.js` — Twin Blades warrior renderer and dual independent blade controllers
- `js/entities.js` — Static obstacles, dual-seal barriers, simultaneous targets, and dynamic hazards
- `js/levels.js` — Level 1 and Level 2 layouts, waves, and spawn choreography
- `js/ui.js` — Score/timer/HP HUD state tracking, restart, and win/lose screens
- `js/engine.js` — Main 2D game loop, state machine, and win/lose evaluation
- `js/main.js` — Application bootstrap
- `archive-dark-fantasy/` — Archived earlier prototype files

## Running the Game

Open `index.html` in any modern browser or serve the workspace root with a local static server.
