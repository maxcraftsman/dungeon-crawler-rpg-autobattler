# Milestone 03 — Combat foundation

> Historical implementation log. Later v0.3.1/v0.3.2 sections supersede earlier single-unit restrictions. Current source of navigation: [PROJECT.md](../PROJECT.md); open decisions: [backlog](../backlog/game-design.md).

Sources: project conversation excerpts and existing docs/creature_catalog.md, scripts/creature_generator.py and JSON data. Full neighboring conversation history was not available. The integration uses the existing 50 active creatures and keeps all 270 catalog templates unchanged.

## Implemented
- Trigger: cardinal adjacent walkable cell with a living monster; closed doors prevent the encounter. Movement is blocked during battle.
- Physical: Damage + PhysicalBaseDamage + ItemBonus; magic: ceil((Level / 2 × BaseDamage + ItemBonus) × ElementMultiplier). Elements and 2 / 0.5 / 1 multipliers from generator.
- Initiative descending each round; seeded tie-breaking. Dead units do not act.
- Survivor HP recovery: ceil(MaxHP × 0.2), capped at MaxHP. MP = MaxMP. No resurrection.
- Rarity weights D/C/B/A/S = 60/25/10/4/1; hidden Value stays out of UI.
- Monster generation uses independent seeded random per tile, so existing loot distribution remains deterministic.
- Aquand's approved stats from catalog: level 1, BABY, Dragon/Water, HP 10, MP 10, initiative 6.

## Provisional, not claimed approved
- Aquand's missing damage and spell: D-like dragon, Damage 2, physical base 1, Water Pulse (base 6, MP cost 6).
- 1v1 only; both sides automatically choose the available spell only when expected damage strictly exceeds physical damage; otherwise use physical. Ties in initiative resolve per round via seeded RNG.
- Both combatants start at level 1 in this milestone; no XP, evolution, items, or multi-unit party yet. Recruitment and camp selection implemented in v0.3.1.
- Defeat ends the expedition, with all previously collected resources saved and no extra penalty. The selected creature is restored for a new expedition, not revived during a battle.
- No extra combat fuel cost or battle reward; existing scrap and artifacts remain the expedition rewards. Victory removes the encountered monster. Adjacent monsters can trigger consecutive duels.
- Fuel depletion on movement takes precedence; no battle if expedition has ended.

## v0.3.1 — confirmed follow-up
- Hover forecast on visible uncollected monsters uses the same deterministic seed, battle engine and current HP/MP. No game state is changed.
- Victory grants the defeated template when the player continues from the result. Persist the collection before committing the victory; failure is retryable.
- Camp allows selecting an owned creature; selection survives reload and each expedition starts with its full HP/MP.
- One collection entry per template (no duplicate instances), Aquand always owned. Old v1 saves load with Aquand as default. These duplicate and restoration policies are provisional defaults.

## v0.3.2 — parties (supersedes 1v1 and single selection)
- Both sides: maximum six units. Floor 1: exactly one opponent per encounter. Provisional seeded group size on later floors: 1–min(floor,6); creature level still 1.
- Initiative descending for all living participants each round; seeded shuffle of ties, original 1v1 tie rule preserved. Target first living opponent in formation. A side loses when all members reach zero HP.
- Victory grants all new unique enemy templates in one atomic save. Recruits enter free expedition slots with full HP/MP before any next encounter; overflow stays in collection. Already owned templates are not recruited again. Fallen units remain in their slots until camp; no revival during expedition.
- Camp allows 1–6 owned templates with saved order. Auto-recruitment does not overwrite camp preset. Legacy single selection migrates into a one-member preset.
- Forecast and UI reflect whole teams; first-floor maps retain primary creature identities.
