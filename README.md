# Digital Ruins — Milestone 02

Browser-based top-down expedition game. HTML5 Canvas, native ES modules, zero dependencies. Use Node.js 22: `npm start` → http://127.0.0.1:8000. `npm test` runs all automated tests. No npm install required. GitHub Pages: enable deployment from main root.

## Game
Camp → start expedition → explore with WASD/arrows → collect fuel, scrap and artifacts → automatic return at zero fuel → results → upgrades. E opens a discovered door; adjacent monsters start a deterministic automatic duel. Stepping on the green E exit automatically advances to the next procedurally generated floor, without a floor count limit. Fuel, scrap, artifacts and statistics carry over; zero fuel takes precedence over transition. No manual extraction. Lab remains available at /lab.html.

## Architecture
- generator / maze / rooms / validator: existing geometry engine
- random / event-placer / game-config: deterministic population and balancing
- movement / vision / resource-manager / fuel-system: simulation
- expedition-manager / save-manager / upgrade-manager: lifecycle and permanent state
- game-renderer / game: Canvas rendering and UI

## Implementation decisions and limits
- 40×40, one- or two-tile corridors (one by default), unlimited floors; width selectable in Dungeon Lab. Additional maze profiles are pending.
- Fuel is full at expedition start; movement costs one, then pickup resolves, then depletion is checked. Fuel pickups add their full quantity without a cap, including above nominal fuel capacity. Overflow carries between floors; capacity determines starting fuel only. Fuel found counts raw quantity, no camp fuel storage.
- Secret rooms require one entrance; adjacent approach discovers door, E opens it. No trap effects. Optional BOSS rooms can be configured through bossFloors; REST weights favor longer routes. Boss rooms have no special boss mechanics.
- Objects only in non-start rooms, never corridors; entering a room reveals its entire interior and the camera fits it. Scrap multiplier = 1 + 0.25 × (floor − 1), rounded per pickup; fuel and artifacts unchanged. Object density 7.5% of eligible room tiles, fuel 10–30, scrap 5–25, six example artifacts, L4 upgrade costs 800/1200: provisional balance.
- Save v1 stores permanent data and last results only. Active expeditions are not resumable after reload. Storage errors retain pending rewards in memory; corrupt saves are not overwritten. Multi-tab concurrency is not supported.
- Debug lab continues to display geometry only.

## QA
Run `npm test` for deterministic and lifecycle regression tests. Run `npm run test:browser` with Chromium or Chrome installed (`CHROME_BIN` can override the executable). See `docs/milestone-02.md` for the acceptance checklist and superseding rules.

## Milestone 03 — first combat integration
Existing active catalog: 50 creatures, full 270-template catalog retained. Aquand starts at HP 10, MP 10, initiative 6. Cardinal adjacency through an open path starts a 1v1 autobattle; movement pauses. Survivors recover ceil(20% max HP) and all MP. See `docs/milestone-03-combat.md` for confirmed formulas and provisional rules. Existing save format unchanged.

### v0.3.1 — recruitment and forecasts
Hover over a visible monster for the deterministic forecast from the current party HP/MP (same encounter seed and battle algorithm). Victory recruits a previously unowned template on continuing from the battle result; collection is saved immediately, even before expedition completion. Camp selection persists and starts each expedition at full HP/MP. Collection holds one entry per template (Aquand + 50 active creatures); repeated victories do not create duplicates. Old saves default to Aquand. No XP or multi-unit party yet.

### v0.3.2 — parties
Camp selection supports 1–6 unique owned templates. New recruits immediately fill free expedition slots at full HP/MP; excess recruits go to the permanent collection. First-floor encounters always contain one creature; subsequent floors have seeded group sizes 1–min(floor,6). All combatants use initiative, first living target in formation, survivor-only recovery. Dead members retain their slots until the next expedition; full party forecasts use the same battle engine. No duplicate owned templates. Camp selection persists, auto-joined recruits do not change the preset.
