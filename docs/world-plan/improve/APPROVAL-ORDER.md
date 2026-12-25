# In which order to say yes

Whatever wants a topic, a book, goods, a deed or a place that has no yes yet is held back by itself, that piece alone, and comes by itself
on the day the other gets its yes (`src/steam/spots/close.ts`). So any order is safe. This one holds back least: 899 pieces, added up over
all the steps, against 1,657 in the order of the alphabet. It was found by taking the best next land each time; no swap of two neighbours
makes it better. Counted on 24 December 2026; it moves a little as the lands are written on.

| | Land | Waiting after it | Freed by it | Mostly for | Lands it waits for most | Alone |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Azure Foothills | 39 | 0 | goods (22): glass sand, bell tin, cane, reed | Willowmere, Kunlun, Red Dust | 39 |
| 2 | Willowmere | 29 | 20 | goods and crafts (11 each) | Ember Wastes, Red Dust, Thousand Isles | 41 |
| 3 | Blackwind Marsh | 42 | 3 | topics (13), goods (11) | Red Dust, Ember Wastes, Cloudpiercer | 44 |
| 4 | Thousand Isles | 56 | 3 | topics (21), deeds and goods (11 each) | Ember Wastes, Leviathan Coast, Red Dust | 53 |
| 5 | Leviathan Coast | 68 | 8 | crafts (20), topics (19), goods (17) | Red Dust, Cloudpiercer, Kunlun | 58 |
| 6 | Ember Wastes | 83 | 10 | crafts (29), goods (23), topics (20) | Red Dust, Fallen Battlefield, Cloudpiercer | 63 |
| 7 | Fallen Battlefield | 91 | 9 | crafts (29), topics (26), goods (23) | Red Dust, Soul Valley, Cloudpiercer | 48 |
| 8 | Mirage Sands | 97 | 12 | topics and crafts (30 each), goods (24) | Red Dust, Cloudpiercer, Kunlun | 66 |
| 9 | Soul Valley | 86 | 31 | topics (29), deeds (19) | Red Dust, Cloudpiercer, Southern Wilds | 182 |
| 10 | Cloudpiercer | 87 | 15 | topics (31), deeds (20) | Red Dust, Frostpeak, Kunlun | 69 |
| 11 | Frostpeak | 70 | 28 | topics (29), deeds (20) | Red Dust, Kunlun, Southern Wilds | 53 |
| 12 | Red Dust | 56 | 24 | topics (24), deeds (19) | Kunlun, Venom Jungle, Southern Wilds | 64 |
| 13 | Kunlun | 41 | 16 | topics (18), deeds (13) | Southern Wilds, Venom Jungle, Ghostlight Fens | 52 |
| 14 | Ghostlight Fens | 30 | 12 | topics (13), deeds (10) | Venom Jungle, Southern Wilds | 67 |
| 15 | Southern Wilds | 22 | 14 | deeds (9), topics (7) | Venom Jungle | 87 |
| 16 | Venom Jungle | 1 | 21 | one fault, below | none | 63 |
| 17 | The houses of the towns | 1 | 0 | the same fault | none | 63 |

"Alone": how many wait when that land has its yes and no other has. Each land is counted with both layers, its days and its hearsay. The
counts hold the eight pieces of the Tipsy Heron that wait in sight today, until something frees them.

- The Tipsy Heron ships as it was read, word for word, so nothing in it is held back. Eight pieces of it can be seen and not done: the leaf
  (it wants the notes of The Roofs Below), what Qiu says after it, and the six places on the shelf in the cellar (they want wax, a wine jar,
  honey and resin). Azure Foothills frees six of them and Willowmere the other two.
- The last one waits for nothing that has been written: the fourth thing that the tile maker of Kilnrow makes (FAULTS.md).
- One kind of house alone holds back one to eight pieces.

## What has to be read before a yes

Code cannot tell whether a sentence is a promise or only talk. `node scripts/ship-spots.mjs --check` prints every sentence that names a
place, a person or a book that is not in the game, after the notes. It finds whole names only: "the healer in the south" is not found. In
the order above there are 5 after the first land, never more than 10, and none after the sixteenth. After Azure Foothills alone:

- `yusBeeCliff.colonies.eaves` speaks of Nine Paddle Landing.
- `azureShelves.lastRound`, `.returned` and `.unsent` name the book "Letters That Were Not Sent".
- The farm wife of Weigh Day is "a woman with a goose", which is also somebody elsewhere: no promise.
