# Cobalt Theodolite

Cobalt Theodolite is a lightweight 2D mining and engineering game built with vanilla JavaScript and the HTML Canvas API. Survey the mine with theodolite stations, align transit scopes, connect the relays with laser viaducts, and route cobalt to the required output chutes.

## Run the game

There is no package installation or build step.

1. Open `index.html` in a current desktop browser, or serve this folder over HTTP:

   ```powershell
   py -m http.server 8000
   ```

2. Visit [http://localhost:8000](http://localhost:8000).
3. Use a current browser with Canvas 2D and Web Audio support. Audio starts after the first interaction, as required by browser autoplay policies.

The game uses procedural graphics and synthesized sound by default, so external assets are not required. Optional asset replacement guidance is in [assets/README.md](assets/README.md).

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Select a theodolite station |
| `A` / `D` or Left / Right arrows | Aim the selected transit scope |
| `E` or `F` | Build a viaduct between aligned stations |
| `Space` | Secure the ore feed during a magnetic-tremor warning in shafts 02-03 |
| `Escape` or `P` | Pause or return to the tactical menu |
| `F3` or `B` | Toggle diagnostics |

Follow the on-screen tutorial and objective list. Later shafts require ore to be delivered to every listed chute quota; a lost chunk cannot be recovered.

## Project layout

- `index.html`, `style.css`, `game.js` - page, interface, and application wiring.
- `js/engine/` - input, rendering, physics, state, and shared environment systems.
- `js/game/` - theodolite connections, ore transport, tremors, and tutorial systems.
- `js/levels/` - level data and progression/rendering integration.
- `tests/` - standalone Node.js tests using built-in modules.
- `assets/` - optional custom-art and audio guidance.

Scripts are loaded directly by `index.html` in dependency order. Keep new classic-script files in that order; no bundler or runtime package dependencies are used.

## Run tests

Install Node.js, then run all standalone tests from the repository root in PowerShell:

```powershell
Get-ChildItem .\tests\*.test.js | ForEach-Object {
    node $_.FullName
    if ($LASTEXITCODE -ne 0) { throw "Test failed: $($_.Name)" }
}
```

For a syntax-only check of the application entry points:

```powershell
node --check .\game.js
node --check .\js\game\OreTransportSystem.js
```

## Save data and current scope

Unlocked shafts are stored in the browser's local storage for the current site/profile. Clearing that site's storage resets campaign unlocks. The current campaign contains three shafts; touch controls and a fourth shaft are not included.
