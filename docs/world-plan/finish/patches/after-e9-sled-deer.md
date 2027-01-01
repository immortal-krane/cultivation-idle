# after-e9-sled-deer: two deer before the Sled of the Little Bells, and no tree in it (E152, Frostpeak)

**What was wrong:** the sled has no deer. At three of its four stops (the pond, the inn, the steps) trees stand in the sled, its track or where the deer belong; at the inn a trunk stands 0.6 m from a deer.

**The mend**
- Two stags (`whiteStag`, which the game has already, 1.5 m and 1.45 m high to the antlers) stand where the kit's sled has its two places for deer, 3.5 m before it and 1.1 m apart. They move and turn with it from stop to stop (reckoned for all four). This is in the plans only: new plans in the pack are enough.
- Three clearings of 22 m by the builder's own rule (`clumps`), as at the Tents of the Long Grass. All that the sled puts down lies in the inner part, which is bare for certain. This needs Frostpeak built; until then the deer at the inn and the pond stand among the trunks. The stop in the wood is free already and keeps its trees.

**Good to know:** the deer stand still. They do not run along while somebody rides the sled, and there is no harness between them and it.

**Files:** `shared/world/spots/frostpeak.json` and its source `scripts/spots-layout/frostpeak.json`, `Assets/World/Regions/frostpeak.json`, and a new test `src/steam/checks/sledDeer.test.ts`.

**Tried on a copy of the tip with World-e9's patches in:** `sledDeer`, `standing`, `laid`, `ways` pass. **Not built, not seen.**

**To look at after:** the sled at each of its four stops by day, from the side.
