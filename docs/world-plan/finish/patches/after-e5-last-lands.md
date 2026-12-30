# The common beasts of the last two lands take longer to fall (c71), for the pack after World-e5

**The owner said yes, as proposed, on 29 December 2026.** Figures and measurement: `../LAST-LANDS-PROPOSAL.md`. By ex-shared. **Not in World-e5:** it is a patch until that pack stands. `git apply --check` passes; not tested yet.

- **What it does:** each of the eight gets a figure of its own beside "bulk", called `stamina`, for vitality alone. Cloud Crane, Summit Snow Leopard, Failed Ascendant and Shadow-Striped Tiger x 1.25; Canopy Weaver and Walking Elder Tree x 1.75; Cliff Ape and Ancient Tusker x 2.
- **What stays:** their bite, stones, path experience and drops for a kill, the kings, the terrors, and what requests, orders, finds and caches pay. The new test `src/data/lastLands.test.ts` holds all of it in plain figures.
- **Files:** `src/data/combat.ts` and the test. No C#, no new land. The engine is built again for the pack. The save keeps its shape: a beast's vitality is never saved, only what is left in a fight under way.

## What else reads their vitality

| Where | What happens |
|---|---|
| A fight, at the page or away | The next beast has the new vitality. One already being fought in a save falls at the old figure |
| Time away | The same fight in steps of a quarter of a second, so it follows by itself |
| Hunting by hand | The bar and the shortest time a kill may take follow by themselves |
| The page of a beast | Shows the new vitality, and its Combat Power rises with it |
| Holding back against a weaker foe | Reads the beast's power: one of a higher realm holds back a little less |
| The Sealed Reliquary | One of its four foes, the Failed Ascendant, has a quarter more. **Still to be run** |
| Arts that cut by a share of vitality | They follow by themselves |
| A weapon's strongest foe | Of two beasts of one rank the tougher counts; only a line of words |
| A realm of one's own making | Can hold beasts one has slain, so these eight are tougher there too |
| The secret realms, raids and the world's calamities | None of the eight is in them; nothing moves |
| The price of the teleport array, a founder's or universe's prices | Reckoned from what a kill pays, so they stay |

**The ranked ascent needs care at the website's ship.** The server plays each season again with its own copy of the game (`scripts/build-ranked-engine.mjs`). The two are told apart by the version number alone, and that may stay the same. If the page gets the new beasts and the server does not, a season player's page shows other kills in these two lands than the server counts, and the server's count wins. So the ship that brings this to the website also builds and deploys that copy, or waits for the next season. That is the owner's step.

**It reaches the website by itself** as soon as `steam-lore` is merged into `main` and shipped. Whoever ships then uses the line below.

## Draft for the website's release notes (the owner reads it first)

> **Tougher beasts in Cloudpiercer Peaks and the Southern Wilds.** The eight common beasts there have more vitality: a quarter more for the Cloud Crane, Summit Snow Leopard, Failed Ascendant and Shadow-Striped Tiger, three quarters more for the Canopy Weaver and Walking Elder Tree, and twice as much for the Cliff Ape and Ancient Tusker. They hit no harder and each kill pays the same, but each takes longer to fall, so hunting there brings less an hour than before: about a fifth less from the first four for a well-geared cultivator and more than that for a newcomer, and about half as much from the other four. The bosses are unchanged.

## To run, on my turn

```
npx vitest run scripts/last-lands-report.test.ts --mode lastlands --maxWorkers=1 -t "vault and away"
npm test -- src/data/lastLands.test.ts src/data/worldMap.test.ts src/engine/hunt.test.ts src/engine/beastHunt.test.ts src/engine/wilds.test.ts src/engine/roads.test.ts src/engine/combatPage.test.ts src/steam/hunts.test.ts --maxWorkers=1
```
