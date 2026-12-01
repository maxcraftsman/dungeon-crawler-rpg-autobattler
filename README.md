# Digital Ruins — Milestone 02

Browser-based top-down expedition game. HTML5 Canvas, native ES modules, zero dependencies. Use Node.js 22: `npm start` → http://127.0.0.1:8000. `npm test` runs all automated tests. No npm install required. GitHub Pages: enable deployment from main root.

## Game
Camp → start expedition → explore with WASD/arrows → collect fuel, scrap and artifacts → automatic return at zero fuel → results → upgrades. E opens a discovered door; monsters are inert. Exit advances to the next floor only when a configured next floor exists; no manual extraction. Lab remains available at /lab.html.

## Architecture
- generator / maze / rooms / validator: existing geometry engine
- random / event-placer / game-config: deterministic population and balancing
- movement / vision / resource-manager / fuel-system: simulation
- expedition-manager / save-manager / upgrade-manager: lifecycle and permanent state
- game-renderer / game: Canvas rendering and UI

## Implementation decisions and limits
- 40×40, one-tile corridors, one floor by default (floorCount configurable); additional maze profiles and variable corridor width are pending.
- Fuel is full at expedition start; movement costs one, then pickup resolves, then depletion is checked. Fuel found counts raw quantity, no camp fuel storage.
- Secret rooms require one entrance; adjacent approach discovers door, E opens it. No combat or trap effects. Boss not configured.
- Object density 7.5%, fuel 10–30, scrap 5–25, six example artifacts, L4 upgrade costs 800/1200: provisional balance.
- Save v1 stores permanent data and last results only. Active expeditions are not resumable after reload. Storage errors retain pending rewards in memory; corrupt saves are not overwritten. Multi-tab concurrency is not supported.
- Debug lab continues to display geometry only.
