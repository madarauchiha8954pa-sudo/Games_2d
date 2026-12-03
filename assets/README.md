# Cobalt Theodolite - Assets Directory

## Overview
The **Cobalt Theodolite** engine features a dual-mode asset pipeline managed by `AssetManager.js`:

1. **Immediate Procedural Fallback (Zero Setup / Offline / file:// protocol)**:
   - On initialization, `AssetManager` procedurally generates 2D pixel-art style canvases for:
     - `miner` (Player sprite with helmet and headlamp)
     - `cobalt_ore` (Luminescent crystalline cobalt vein)
     - `rock_tile` (Solid mine cavern wall)
     - `dirt_tile` (Subterranean tunnel background)
     - `hazard_crystal` (Jagged crystal spikes)
     - `minecart` (Industrial cobalt ore hauler)
     - `exit_portal` (Shaft elevator transition beacon)
   - Procedural Web Audio API sound synthesizer generates retro 8-bit sound effects:
     - `mine_strike`
     - `cobalt_collect`
     - `level_transition`
     - `ui_click`
   - This ensures the project runs immediately with full visual and audio feedback when opened directly in any browser without needing external image downloads or running into CORS issues on `file://`.

2. **Custom External Assets**:
   - To replace procedural textures with custom artwork or audio, load them via `assetManager.loadImage(key, 'assets/images/<filename>.png')`.
   - Recommended folder layout:
     ```
     assets/
     ├── images/
     │   ├── miner.png
     │   ├── cobalt_ore.png
     │   ├── rock_tile.png
     │   └── exit_portal.png
     └── audio/
         ├── mine.wav
         └── ambient_mine.mp3
     ```
