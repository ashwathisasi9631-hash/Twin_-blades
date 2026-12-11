# TWIN BLADES — 2D Dark Fantasy Action Adventure

A pure 2D action-adventure browser game built with **HTML5**, **CSS3**, **JavaScript**, and the **HTML5 Canvas 2D API**.

## Project Structure

- `index.html` — Game shell, HUD, and menus
- `css/style.css` — Dark fantasy black/red/white UI theme
- `assets/emblem.svg` — Twin Blades crest emblem & icon
- `js/main.js` — Application entry point
- `js/engine.js` — Main 2D game loop, wave manager, camera, and state machine
- `js/player.js` — Female dual-sword warrior physics, twin-blade combo combat, and special energy attack
- `js/animations.js` — Detailed anime-inspired 2D character artwork and animation poses
- `js/enemies.js` — 10 unique enemy types with AI, health bars, defeat animations, and artwork
- `js/bosses.js` — Level 4 Mini-Boss (*Lord Malakor*) & Level 5 Final Boss (*Vaelgor, The Demon King*)
- `js/levels.js` — Exactly five unique levels with parallax 2D backgrounds and platforms
- `js/collision.js` — 2D AABB & melee hitbox collision detection
- `js/input.js` — Keyboard & mouse input controller
- `js/particles.js` — Sword arcs, red lightning bolts, hit sparks, shockwaves, and damage numbers
- `js/audio.js` — Procedural Web Audio API dark fantasy music & sound effects
- `js/ui.js` — Menus, HUD updates, audio sliders, and `localStorage` level progression

## Controls

- **A / D** — Move Left / Right
- **W** — Jump (press again mid-air to Double Jump)
- **Left Mouse Button** — First Blade Attack (*Crimson Fang*)
- **Right Mouse Button** — Second Blade Attack (*Ivory Gale*)
- **Space** — Special Dual-Blade Attack (*Twin Tempest*, requires 50+ Blade Energy)
- **ESC** — Pause / Resume Game

*Tip: Alternating Left Click and Right Click triggers a **Cross-Slash Combo** with bonus damage and red lightning!*

## How to Run

1. Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox), **or**
2. Serve the project folder with any static HTTP server and open it in your browser.
