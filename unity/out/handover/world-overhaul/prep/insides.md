# The insides that were still shut: the granary, and what else the reports list

Drafted by `structures`, 2026-12-22, on paper while the owner played. **Nothing here has been built in Blender or compiled in Unity.**
Checked in plain Python only. **Reviewed by reading by `cleanup-1-4` (`REVIEW-FINAL-ROUND.md`, fourth review): cleared with its one mend, 13, which is in.** For the last round, `RUN-LIST-FINAL-ROUND.md` step 1b.

## What is shut, 141 of 4,523

| How many | What | Answer |
| --- | --- | --- |
| 135 | the raised granary `countryStore`, in all 16 lands (77 in the ten lands of this round, 58 in the other six) | **drafted here** |
| 5 | houses in Cloudrest: `resCommonI`, `resPoorC`, `resRichC`, `shopCommonA`, `shopPoorB` | stay shut. One has houses on every side; the other four are on the builder's list of doors a body cannot get to (a neighbour's wall or a cliff). Their rooms exist and are used in every other house of the kind |
| 1 | Ember's city restaurant | **no room is drafted: the coordinator decides.** It is an old model from the web game, with no way in. See below |

**The "no room for" lines need no new room.** Those buildings can be entered today; every room they want is already in the kit. Only a word was missing in the plans:

| Land | Building | Word | What changes for the player |
| --- | --- | --- | --- |
| Ember | `hpHall`, `hpHerbs` | `pillHall`, `herbHall` | already in Ember's draft plan of step 3. The pill hall and herb hall in place of ordinary rooms |
| Venom | `mbHall` | `beastHall` | the beast tamers' hall in place of an ordinary one |
| Venom | `mbDorm` | `dorm` | nothing: it has its right room already, the line only goes from the report |
| Soul Valley | `nsPavilion` | `scriptures` | nothing: the same |

Not counted by the reports at all: barns and sheds (open in front, one walks in), watch towers, shrines and the memorial arch. The Blood Moon halls and new mines stay as the owner settled them.

**The restaurant.** Two ways, both later or by the coordinator's word:
1. In Ember's plan, `{"what": "restaurant", "at": 120}` becomes `{"what": "inn", "at": 120}`. The builder gives both the same plot and size (18 by 14 m), so no house should move, and the inn has its rooms. But the city then has no restaurant, and the place "the city's restaurant", which a player can find and which is kept in the save, would be gone. Not advised without a yes; not in a patch here.
2. A restaurant of our own in the kit, open and with a kitchen and tables. A building and a room from nothing: a job of its own.

## The open granary

Picture, drawn without Blender: `structures/granary-draft.jpg` (above: today's, the open one, the open one from the right; below: its room).

- Two new models, `countryStoreOpen` and `countryStoreRoom0`. The game takes them by their names. **`countryStore` itself comes out the same to the last point** (all three levels compared with today's code).
- **The way up fits, no clash.** Steps stand in the ladder's place and end 2.76 m from the middle; the ladder ends at 2.80. They rise at 38.5 degrees, and the walker climbs 40. It fits because the sill is one step (20 cm) under the floor, so the last step up is inside, 0.95 m past the front of the wall. There the walker's head is clear of the lintel (mended after the review: it was 0.70 m, and still partly under it).
- The ground is levelled to 3 m from the middle, so the steps stand on level ground. Past that a slope may be steep; the check of step 5 shows it.
- Doorway 1.10 by 2.00 m, 1.93 m to the ceiling inside; the walker is 1.80 m.
- Inside: two plank bins of grain, tied sacks, a hanging balance with its pan and weight, square measures, tallies on the wall, a ladder to the loft (to look at, not to climb), a cats' way in with a bowl, one lamp.
- Nobody lives in it. It is open from 5 to 22, as the halls are. One "stand" place is there so that the check walks in.
- All its colours are on the shared sheet.

**Checked:** both build without error; outer size the same as today's (5.33 m wide, 5.20 m high, front 4 cm shorter); every colour on the sheet; 2,210 / 1,400 / 1,188 triangles outside (today 2,046 / 1,198 / 1,188) and 2,336 in the room; a copy of the room check's own search walks from the ground to the middle of the room, also with a body 5 cm thicker.
**Not checked:** Blender's build, the pictures, Unity, the real walker, the door leaves, the camera.

## Files

| File | What | Goes in |
| --- | --- | --- |
| `insides-kit.patch` | `granary.py` (new), a few lines in `country.py` and `rooms.py` | before the kit is built |
| `insides-door.patch` | three lines in `FoothillsRooms.cs`: the granary's two leaves are of plank, not the halls' lattice | stage B. Can be left out: then it has lattice doors |
| `insides-plans.patch` | the words for Venom and Soul Valley | stage A. After `jungle-gate-plan` and `story-seats` it still goes on (tried) |
| `insides-take.py` | takes the two new models out of a private copy into the kit, and nothing else | step 3 below. Tried on made-up kits only |

## Steps

1. `git apply` the three patches (`rooms.py` and `country.py` are shared: see that nobody else has them open).
2. **Build in a copy, not over the real kit,** as a whole build writes every shared model again. Make an empty folder `art/blender/out/_granary`, copy `art/blender/steamkit` into it as `steamkit`, and `art/models/steam/kit/kit.json` into it as `out/kit.json`. Then, with 5 GB free:
   `blender --background --factory-startup --python art/blender/out/_granary/steamkit/build.py -- --rooms`
   (the last whole build took 4 minutes, plus the pictures of every room). The log must say **`SHEET kept as it was; 0 colours would have moved`** or at least `SHEET kept as it was`.
3. `python unity/out/handover/world-overhaul/prep/insides-take.py art/blender/out/_granary/out`, read what it says, then the same with `--do`. It stops by itself if the sheet moved or the closed granary changed.
4. **Look at** `countryStoreOpen.png` and `countryStoreRoom0_0.png` in the copy's `steamkit/out`: the steps meet the sill and the stone; no gap at the let-down floor; the cats' hole is dark, not blank; sacks and bins stand on the floor; the balance hangs clear of the stand; the ladder meets the hatch.
5. **Rebuild:** any land that is to have open granaries, all 16 in the end. In this round the ten, which are rebuilt anyway. The other six keep shut ones and lose nothing. Then the report has no `countryStore` under "scenery", no "no room for" line, and **Check the insides** (not "Check again the insides found wrong", which skips every granary) says `ok` for each `countryStore`. A `WRONG` one stands on a slope too steep to reach: write down which.
6. In the game: walk up into one, turn round inside, walk out and down. Watch the camera (the room is 2.9 m wide, the smallest there is), that the door leaves do not cut through the floor (30 cm to spare on paper), that no villager walks through the steps, and that no granary stands within 2.7 m of a road, where a rider would be set down.
7. Delete `art/blender/out/_granary` when all is well.
