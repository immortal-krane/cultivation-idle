# e10-jungle-halls-and-hoops: each hall of the Strangler Court shows what it was, and the Beast Track has its rings (VJ3, VJ4; E204.1a, E223.1a)

**The Strangler Court.** Seven more halls get a thing that matches the game's own words; the kitchens have their small hearth already. Each stands on free, level ground, measured in the built land, one to three steps from where one presses.

| Hall | Piece | Where, facing | New |
|---|---|---|---|
| throne | `courtThrone` | 2217.79/-4606.58, 40 | yes |
| wash house | `courtBasins` | 2228.38/-4643.99, 30 | yes |
| records | `courtShelves` | 2250.06/-4595.02, 310 | yes |
| outer court | `pavingBroken` | 2257.57/-4593.06, 320 | no |
| music | `courtPlayers` | 2216.36/-4617.08, 320 | yes |
| the uncle's | `courtDoors` | 2239.27/-4587.07, 50 | yes |
| queue | `courtPictures` | 2237.73/-4621.8, 240 | yes |

The spot of the wash house moves to its basins, 2229.58/-4641.91.

**The Beast Track.** Seven `beastHoop`, each 1.3 m past a ring mark and across the way to the next, so that whoever stands at the mark has the hoop before them.

**Needs first:** `beastHoop` (made, `kit-for-e10`) and the six `court...` pieces (asked of structures on 1 January, **not made yet**). Until a piece is there the land reports "no model" for it. Then the Venom Jungle built, and new plans in the pack.

**Files:** `shared/world/spots/venomJungle.json`, `src/steam/mapShipped.ts`, `src/steam/checks/junglePieces.test.ts`. The plan is changed by hand: if `spots-layout.py` writes the Jungle again, put these in again.

**Tried on a copy:** `junglePieces`, `standing`, `laid`, `ways` pass. **Not built, not seen.**

**Known:** round the first two rings the ground is 17 to 24 degrees steep, so those hoops stand on a slope.

**To look at after:** each hall from where one presses; the seven hoops from the finishing post, and one run of "The Rings".
