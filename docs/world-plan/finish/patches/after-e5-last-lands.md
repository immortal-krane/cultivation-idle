# The common beasts of the last two lands take longer to fall (c71), for the pack after World-e5

**The owner said yes, as proposed, on 29 December 2026.** Figures and measurement: `../LAST-LANDS-PROPOSAL.md`. By ex-shared. **Not in World-e5:** it is a patch until that pack stands. **Tested on 29 December** on a copy of `steam-lore` with the patch in: see the end. Not seen in the pack.

- **What it does:** each of the eight gets a figure of its own beside "bulk", called `stamina`, for vitality alone. Cloud Crane, Summit Snow Leopard, Failed Ascendant and Shadow-Striped Tiger x 1.25; Canopy Weaver and Walking Elder Tree x 1.75; Cliff Ape and Ancient Tusker x 2.
- **What stays:** their bite, stones, path experience and drops for a kill, the kings, the terrors, and what requests, orders, finds and caches pay. The new test `src/data/lastLands.test.ts` holds all of it in plain figures.
- **Files:** `src/data/combat.ts`, the test, and the eight kill rates in `docs/BALANCE_REPORT.md`, measured again as that report does it: the rule that a day’s jobs pay less than four minutes of hunting reads them. No C#, no new land. The engine is built again for the pack. The save keeps its shape: a beast's vitality is never saved, only what is left in a fight under way.

## What else reads their vitality

| Where | What happens |
|---|---|
| A fight, at the page or away | The next beast has the new vitality. One already being fought in a save falls at the old figure |
| Time away | The same fight in steps of a quarter of a second, so it follows by itself |
| Hunting by hand | The bar and the shortest time a kill may take follow by themselves |
| The page of a beast | Shows the new vitality, and its Combat Power rises with it |
| Holding back against a weaker foe | Reads the beast's power: one of a higher realm holds back a little less |
| The Sealed Reliquary | One of its four foes, the Failed Ascendant, has a quarter more. Run twelve times before and after: nobody’s result changes, and a run is up to about 40 seconds longer or shorter |
| Arts that cut by a share of vitality | They follow by themselves |
| A weapon's strongest foe | Of two beasts of one rank the tougher counts; only a line of words |
| A realm of one's own making | Can hold beasts one has slain, so these eight are tougher there too |
| The secret realms, raids and the world's calamities | None of the eight is in them; nothing moves |
| The price of the teleport array, a founder's or universe's prices | Reckoned from what a kill pays, so they stay |

**The ranked ascent needs care at the website's ship.** The server plays each season again with its own copy of the game (`scripts/build-ranked-engine.mjs`). The two are told apart by the version number alone, and that may stay the same. If the page gets the new beasts and the server does not, a season player's page shows other kills in these two lands than the server counts, and the server's count wins. So the ship that brings this to the website also builds and deploys that copy, or waits for the next season. That is the owner's step.

**It reaches the website by itself** as soon as `steam-lore` is merged into `main` and shipped. Whoever ships then uses the line below.

## Draft for the website's release notes (the owner reads it first)

> **Tougher beasts in Cloudpiercer Peaks and the Southern Wilds.** The eight common beasts there have more vitality: a quarter more for the Cloud Crane, Summit Snow Leopard, Failed Ascendant and Shadow-Striped Tiger, three quarters more for the Canopy Weaver and Walking Elder Tree, and twice as much for the Cliff Ape and Ancient Tusker. They hit no harder and each kill pays the same, but each takes longer to fall, so hunting there brings less an hour than before: about a fifth less from the first four for a well-geared cultivator and more than that for a newcomer, and about half as much from the other four. The bosses are unchanged.

## Tested

- **The new test:** 3 of 3 with the change; without it the vitality case fails, as it should.
- **Fights, hunts, wilds, vaults, the combat page, the map:** 73 of 73 in 8 files, the new test among them.
- **What a day's jobs and deliveries pay:** 53 of 53, also with the new kill rates.
- **Replays, the ranked ascent, armour, realms and content:** 93 of 94. The one that fails looks for picture files that this checkout does not have, and fails without the change too.
- **An hour's hunt by one who is leaving:** Ancient Tusker 188 kills before, 97 after; away 190 and 94. Cloud Crane 219 and 178, away the same. So time away follows.
- **The Sealed Reliquary:** all twelve runs, before and after, get past the Failed Ascendant and end at its guardian, the Keeper of the Last Relic. It beats plain gear of the realm even at the last stage. That was so before and is not touched.
- **Not tested:** the engine built for the pack, a hunt by hand in the pack, and the website itself.

```
npm test -- src/data/lastLands.test.ts src/steam/checks/economy.test.ts src/engine/roads.test.ts src/engine/hunt.test.ts --maxWorkers=1
```
