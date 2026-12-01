# Digital Ruins — EP campaign

A finite, replayable experimental campaign inspired by Digimon World 2, using original Digital Ruins content. Start with one S-tier Cryocore in a one-slot vehicle; recruit creatures through battle and upgrade capacity to six. Five procedurally generated sectors, guardians, collection, evolution, fusion, tactics, consumables, upgrades, extraction and final victory. Target playtime about 30 minutes (design target; not a measured human playthrough).

Run `npm start` and open http://127.0.0.1:8000/. The classic infinite sandbox is available at http://127.0.0.1:8000/?classic=1 and Dungeon Lab at /lab.html. Saves are separate.

- [EP campaign rules and limitations](docs/ep-campaign.md)
- [Classic project reference](PROJECT.md)
- [AI navigation](llm.txt)
- [Creature catalog](docs/creature_catalog.md)

Run `npm test` and `npm run test:browser` (Chrome/Chromium required). Native ES modules, Node.js 22, no runtime npm dependencies.
