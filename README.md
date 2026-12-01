# Digital Ruins — v0.3.2

Browser-based single-player top-down dungeon crawler / RPG autobattler. HTML5 Canvas, native ES modules, Node.js 22, no runtime npm dependencies.

## Quick start

```bash
npm start
```

Open http://127.0.0.1:8000/ for the game or http://127.0.0.1:8000/lab.html for Dungeon Lab. No npm install required. GitHub Pages can deploy the static game from main root.

## Current gameplay

Camp → choose 1–6 owned creatures → explore rooms and collect resources → automatic battles on cardinal adjacency → recruit defeated new species → advance automatically on exit tile E → return when fuel runs out or the whole party is defeated → upgrade the van. Fuel pickups may exceed tank capacity. Unlimited floors; one enemy per encounter on floor 1, up to six on later floors. Hover over a visible monster group for a deterministic combat forecast. New recruits immediately join available slots; excess stays in the persistent collection.

## Documentation

- [PROJECT.md](PROJECT.md) — current detailed project description, mechanics, architecture, data contracts, testing and known limitations (Russian).
- [llm.txt](llm.txt) — compact navigation and invariants for AI agents.
- [backlog/](backlog/README.md) — prioritized technical debt and open design decisions.
- [Creature catalog](docs/creature_catalog.md) — 50 active creatures, 270 total templates + Aquand.
- [Milestone 02](docs/milestone-02.md) and [Milestone 03](docs/milestone-03-combat.md) — historical implementation records and later amendments.

## Tests

```bash
npm test
```

```bash
npm run test:browser
```

The browser smoke test requires Chrome/Chromium (CHROME_BIN optional). Baseline v0.3.2: [42 passing tests and successful browser smoke](https://github.com/maxcraftsman/dungeon-crawler-rpg-autobattler/actions/runs/46748579784). See current Actions status for newer commits.

## Limits

Local permanent saves only; unfinished expeditions are not resumable, multi-tab concurrency is unsupported. Creature level remains 1; no equipment, XP, evolution, special boss mechanics or manual extraction. See PROJECT.md and backlog for details. Later explicit user decisions supersede old milestone documents. No claim is made that Milestone 03 is fully closed.
