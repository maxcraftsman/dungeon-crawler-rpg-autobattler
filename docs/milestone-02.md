# Milestone 02 — Expedition foundation, v0.2.2

> Historical record for v0.2.2. Current game includes combat and collection; see [PROJECT.md](../PROJECT.md), [Milestone 03](milestone-03-combat.md) and [backlog](../backlog/README.md).

The uploaded expedition specification is the baseline. Later explicit user decisions supersede conflicting clauses:
- all collectible items and monsters appear only inside rooms, never corridors; start room empty, exit tile reserved;
- entire current room visible from entry; corridor LOS and Manhattan radius unchanged;
- exit tile E advances automatically to a new unlimited floor; fuel, loot and cumulative stats carry over; depleted fuel ends expedition;
- scrap multiplier increases 25 percentage points per floor (provisional);
- fuel pickups never clamp to nominal capacity; capacity determines starting fuel; overflow remains usable and carries over;
- contrasting walls, corridors, rooms and fog.

## Acceptance checklist
- [x] Data-only seeded DFS and room geometry, bounded attempts, populated map validation.
- [x] Configurable one/two-cell corridor widths and room counts/sizes.
- [x] Movement, blocking walls/doors, orientation, smooth visual movement and one fuel per successful step.
- [x] Room reveal, LOS, fog, minimap; no hidden loot rendered.
- [x] Deterministic room-only loot, artifacts deduplicated, monsters inert.
- [x] Unlimited floors; zero fuel returns with full reward; completion idempotent.
- [x] Camp, results, upgrades, versioned permanent storage and corrupt-save protection.
- [x] Debug lab and automated regression suite.

## Deliberate exclusions and remaining technical debt
Combat, unit gameplay, HP, monster AI, manual extraction, artifact effects and camp fuel storage remain out of scope. Active expeditions are not resumable on reload; cross-tab concurrency not supported. Maze profiles beyond current hybrid DFS are deferred. Balancing values are preliminary. Runtime has no dependencies; browser smoke test requires locally installed Chrome/Chromium. See Actions for actual test results rather than treating this checklist as proof of a successful run.
