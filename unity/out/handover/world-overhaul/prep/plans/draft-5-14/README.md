# Drafts for Ember Wastes (5) and Fallen Battlefield (14)

2026-12-22, `lands-13-16`. Read against the three second looks and measured on the last dry runs' ground. **Not dry-run, not built, not seen.** The live plans are unchanged. Made by `unity/out/overhaul/n16/drafts.py`.

## Fallen Battlefield: `fallenBattlefield.json`
| Found | Mend |
| --- | --- |
| "The seat over the fallen god" looks 81 degrees away from him. He is 349 m off and no hill is in the way | held where it is, turned to face him |
| "The seat where the sand begins" looks 67 degrees away from the standing banner, 180 m off, also clear | the same |
| The halts on the Red Dust and jungle roads stand 13 m from the war arch; tent, rail or fire would be between its legs, about 7 m from its middle | searched for within 14 m of their spot, so at least 23 m from the arch |
| Seven halts with one and the same set (tent, rail, weapon rack, fire) | four kinds: soldiers' (2), mourners' with lanterns and a bench (2), iron miners' (1), wreckage and spears (2) |
| Up to five waystones may land on the road's edge, and would be left out without a word | set beside the shrine |

Good as it is: arrival (nothing within 14 m, the view into the camp open), all seven gates, dead trees in groups, no find deep inside a landmark but the unrusted sword. That one is 5.5 m from the middle of the Sword Grave, and `finds-at-edge` should bring it out: **look for it**.

**Choice B: `fallenBattlefield-paths.json`**, with `faults/exact-paths.patch`. No path leads to the Sword Grave (415 m from a road), the Last Banner (251), the General's hill (445), the Generals' Mound (480) or the standing banner (193). Every wonder in Ember has one. This adds footpaths. It may move war pieces, seats and gathering spots, so the dry run decides.

## Ember Wastes: `emberWastes.json`
Holds `ember-plan`, `emberhook-pine` and the two rooms of the Hundred Pills already. Do not apply those two patches as well.

| Found | Mend |
| --- | --- |
| The gate at "the edge of the ash" was planned inside Slagfoot. No spot passed the rules, so it ended against a house at (5103, -849), 118 m off. Likely why somebody crouches into it | (4935, -882), west of the village, 24 m from the halt; every rule passes there |
| The Colossus is looked at from **behind**, 10.5 m off. He is 26 m tall | from the front, 14 m off, where the path ends; trees cleared further out. His head is still about 60 degrees up: the whole of him is seen while walking up |
| The First Furnace is looked at from its side | from the front, 16.5 m off |
| "The seat over the fire" faces south, away from it. From there 69% of the crater floor can be seen | held, turned to the crater |
| Five halts with one set | four kinds: travellers' (2), ore (1), traders' (1), bare with two benches (1) |
| Green bushes and ferns on ash | `"bushes": 0`, `"bare": 0.2` |
| Trees sprinkled evenly | `"clumps": 0.45` on three patches |

Not mended here: four smelters alike and without smoke; blank grey side walls; the ragged edge of Cinderforge's square; the paving under the warm stones.
