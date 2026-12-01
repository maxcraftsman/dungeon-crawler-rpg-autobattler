# Digital Ruins — Milestone 01

HTML5 Canvas + native JavaScript ES modules, no dependencies. Run `npm start` with Node.js 22, then open http://127.0.0.1:8000. No Python or npm install required. Stop with Ctrl+C. Run `npm test` to verify generation.

## Architecture
- config / random: configuration and seeded PRNG
- maze: randomized DFS on logical lattice + optional connections
- rooms: rectangles integrated without removing existing walkable tiles, 1–4 entrances
- validator: BFS and geometry checks
- generator: data only, retries up to 20 times
- renderer / app: Canvas visualization and debugging

Seed 0 selects a random seed; replay using the displayed seed. Current milestone is map generation, not a complete RPG. Room count can be below randomly selected target but remains within configured range. Corridor width is one tile; additional maze profiles, door objects, movement, fog, events, multiple floors and combat are deferred. GitHub Pages requires repository settings to enable deployment from main root.
