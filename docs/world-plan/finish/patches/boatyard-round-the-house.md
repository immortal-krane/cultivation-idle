# What stands round the boatyard at Tidewatch (card c81)

Patch: `boatyard-round-the-house.patch`, by structures, for World-e5, together with `e5-boatyard.patch` (the house and its bench).
Only `World/Regions/leviathanCoast.json` changes: one more set under `stands`. No code, no new model, no new words, nothing saved.
**Nothing of it is built or seen.** `git apply --check` passes, alone and after `e5-boatyard.patch`.

| What | Where, from the house |
| --- | --- |
| `boatBuild3`, a boat half planked | along the north-east end, 0.7 m from the wall, bow to the quay |
| `boatBench` | at the boat's stern, against the same wall |
| `ropeDrum` | between the bow and the quay |
| two `litterBark` | chips on the way past the boat, flat |
| two `woodPile`, `chopBlock`, `goodsBarrels` | behind the house, away from the quay |

There is no pot of pitch: the kit has none that says so.

**The way past:** 3.0 m between the boat and the next house at the narrowest, by main's layout of 24 December. Fences and small things are not in that number.

**The front door** should be on the quay side: the builder turns a house to the side with the most road just outside it (`Front`, `FoothillsKits.cs`), and only the quay lies that close in the layout. If the built house has it in the back wall or the north-east end, take out what stands before it.

**The boat answers.** The game already knows a `boatBuild3` outside as the yard's hull ("The boat on the slip"), so the hull is there even if the small one finds no place in the room.

After the build, read in the Coast's report:
1. `houses: leviathanCoast:boatyard is the ...` says about 9923 E, 278 N. If it is another house, leave this patch out.
2. `set down by the plan`: none of the nine under NO ROOM.

Then look: from the quay, from the pier, and once round the house on foot; and press at the boat.

To switch off: take the set "the boatyard at Tidewatch" out of `stands` and build the Coast again.
