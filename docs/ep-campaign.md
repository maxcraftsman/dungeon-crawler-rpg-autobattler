# EP — Operation Null Reactor

Experimental, self-contained finite campaign using Digital Ruins' existing canvas, dungeon generator, 50 active creatures, deterministic battle engine and save infrastructure. The original infinite sandbox remains available at /?classic=1, with its original save key. EP uses digital-ruins.ep.v1 and is the default entry point.

## Loop
Five seeded sectors. Each starts at base camp, with full HP/MP, fuel and consumables. A gold-marked guardian at the exit ends the sector upon victory and advances the campaign. Ordinary encounters, fuel, scrap, artifacts and traps are distributed through reachable room cells. Every battle awards XP to survivors; every three XP gives a level, capped at six, with evolution labels at levels three and five. New species D/C/B are recruited automatically; A/S require a gift during the encounter. Guardians cannot be recruited. Normal encounters use the original tier rarity weights, renormalized for unlocked tiers (D/C in sector 1; D/C/B/A in sector 2; all tiers thereafter). Each sector has its own palette and dominant elements. Battles against new A/S creatures pause automatically if a gift is available. Up to six selected creatures, recruits fill free slots. Defeat, fuel depletion and voluntary extraction retain loot and XP; the sector can be retried on a deterministic alternate map.

At camp, improve tank and vision, permanently increase the consumables issued per expedition, choose formation and fuse two creatures. Fusion consumes the donor, buffs the core and inherits its last donor's elemental spell. Aquand cannot be consumed. Repair kits heal living creatures by 50% and revive defeated creatures at 35%. Fuel traps cost 12–24 fuel unless a shield charge is available. The final guardian unlocks a victory screen and a new campaign. New game accepts a seed and retains best expedition time.

## Controls
WASD/arrows, E for secret doors, mouse hover for auto-battle forecast, route scanner showing next direction and distance. Auto combat is default; pause and single-action step, target-lowest, force physical, force magic or guard stance are optional. Guard reduces outgoing physical damage to 65% and incoming damage to 60%. Speed x4 is optional.

## Pacing
Target: about 30 minutes for an attentive first successful run, five 32x32 domains, roughly 5–9 regular encounters per domain plus a guardian; most are optional. 85 ms movement animation, 160 ms combat action delay. The target is a design estimate, not a measured human playthrough. Retries may exceed it. The recorded time counts completed expeditions, not camp or offline time. No hard real-time limit. Original art, creature names and world rather than copyrighted Digimon assets. This is a compressed adaptation, not a faithful reproduction of all systems in Digimon World 2. Known limitations: no mid-expedition resume, no individual command queues, no multi-floor domain or animation assets beyond the existing canvas, no music. Automated tests include actual route/combat bots across five seeds; human playtesting remains required.

## Run
npm start
npm test
npm run test:browser

## Viewport layout
The game uses a single viewport without document scrolling. Camp workshop, supplies, fusion, artifacts and catalog are switchable tabs; long lists and battle history use pages, not scroll containers. The map is a square fitted to remaining space. Small windows scale the full interface proportionally from a 1200×760 design viewport (landscape is recommended on phones). Dungeon Lab is separate and retains its own layout. Browser smoke checks actual screens at 1366×768, 1280×720, 1024×600, 1920×1080 and 390×844.

## Adaptive enemy levels
Before every expedition, the rounded arithmetic mean of the selected party's creature levels is captured as L (1–6). Reserve creatures do not affect difficulty. Ordinary enemies are generated at seeded levels in [max(1,L−2), max(1,L−1)]; guardian escorts are max(1,L−1), guardian leader is L (final guardian L+1, capped at 6). No fixed sector-level baseline remains. Sector enemy counts, rarity weights, themes and boss stat bonuses are unchanged. The profile is frozen until the expedition ends: XP, recruitment and casualties never rescale existing enemies. Retrying or entering a new sector computes a fresh profile. New recruits retain their generated level in both active slots and reserve. Camp shows the next expedition's predicted levels; exploration HUD and hover forecast show generated levels. Classic sandbox is unchanged.

Adaptive campaign playtests use earned scrap for supply and vehicle upgrades, fusion from reserve creatures, and focus tactics on guardians, just as a player can.

## Solo start
Every new EP run starts with only Aquand Lv.1, 10 HP, 10 MP; existing saved campaigns are not reset. Sector one reserves two nearby distinct D-tier Fire encounters selected deterministically from the regular catalog (physical damage at most 2 at Lv.1), at the normal adaptive level. Water has an elemental advantage against Fire. Unrelated encounters and traps are excluded from the approach; the scanner points to these recruits until the party has three members, then points to the exit. Winning recruits them at full HP/MP via existing recruitment. No free recruits, enemy stat nerfs, or battle rule exceptions. Sector one still has single enemies and later sectors retain their scaling and encounter counts. Starting with Aquand only is tested on 100 seeds by walking to and resolving both encounters; full-campaign bots also start solo.

## Vehicle capacity and recruitment
EP starts with three vehicle slots and one creature. Upgrade the creature compartment at camp to 4, 5 and 6 slots for 80, 150 and 230 Scrap respectively. Selection, launch, automatic joining and the HUD share that limit. Legacy EP saves with larger selected formations receive the minimum capacity necessary to preserve them; new saves start at rank zero. Classic is unchanged. Captured species beyond the capacity are saved to the collection immediately and queued for an optional replacement decision before movement or another battle. The player can replace any current slot (including defeated creatures) with the new recruit at its generated level and full HP/MP, or leave it in reserve. Replaced creatures retain their XP/fusion and collection membership. Multiple recruits are handled one at a time; the choice is persisted before expedition state changes. The test bot buys capacity upgrades and skips optional replacements.
