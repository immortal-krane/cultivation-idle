# The insides that were still shut: the granary, and what else the reports list

Drafted by `structures`, 2026-12-22, on paper while the owner played. **Nothing here has been built in Blender or compiled in Unity.**
Checked in plain Python only. **Reviewed by reading by `cleanup-1-4` (`REVIEW-FINAL-ROUND.md`, fourth review): cleared with its one mend, 13, which is in.** For the last round, `RUN-LIST-FINAL-ROUND.md` step 1b.

## What is shut, 141 of 4,523

| How many | What | Answer |
| --- | --- | --- |
| 135 | the raised granary `countryStore`, in all 16 lands (77 in the ten lands of this round, 58 in the other six) | **drafted here** |
| 5 | houses in Cloudrest: `resCommonI`, `resPoorC`, `resRichC`, `shopCommonA`, `shopPoorB` | stay shut. One has houses on every side; the other four are on the builder's list of doors a body cannot get to (a neighbour's wall or a cliff). Their rooms exist and are used in every other house of the kind |
| 1 | Ember's city restaurant | **drafted, read, and mended.** See "Ember's restaurant" at the end |

**The "no room for" lines need no new room.** Those buildings can be entered today; every room they want is already in the kit. Only a word was missing in the plans:

| Land | Building | Word | What changes for the player |
| --- | --- | --- | --- |
| Ember | `hpHall`, `hpHerbs` | `pillHall`, `herbHall` | already in Ember's draft plan of step 3. The pill hall and herb hall in place of ordinary rooms |
| Venom | `mbHall` | `beastHall` | the beast tamers' hall in place of an ordinary one |
| Venom | `mbDorm` | `dorm` | nothing: it has its right room already, the line only goes from the report |
| Soul Valley | `nsPavilion` | `scriptures` | nothing: the same |

Not counted by the reports at all: barns and sheds (open in front, one walks in), watch towers, shrines and the memorial arch. New mines stay as the owner settled them. The Blood Moon halls get insides after all (owner, 2026-12-22).

**The restaurant.** Decided by the coordinator (2026-12-22): a restaurant of the kit's own, on the same plot, with the same place name and key. Not an inn.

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

---

## Ember's restaurant

Drafted by `structures`, 2026-12-22, on paper. **Not built in Blender, not compiled, not walked in the game. Reviewed by reading by `cleanup-1-4`; its three small mends (how far in guests turn aside, and the red door frame 3 cm further out) are in the patch.** It joins this round only if `cleanup-1-4` clears it before the kit is built. Otherwise it goes to the later rebuild, with Willowmere's mill and the other six lands' granaries. Leaving it out breaks nothing: the restaurant then stays the closed model it is today.

Picture, drawn without Blender: `structures/restaurant-draft.jpg` (colours flat, windows blank; Blender's will have the lattice).

**What the player gets**
- **The same house as today,** line for line the web game's: red pillars on stone feet, door curtains, red lanterns, a low plank screen, grey tiles. The open front has become a porch with a real wall and door behind it. It is known as a restaurant by its cooking: a range with steamers and a row of wine jars on the porch, and a kitchen chimney. No lettering.
- **Its style is the one Ember's city already wears.** The city's houses are the shared kit's (the plan's `"style": "red"` only picks the wall and gate models), so the plaster, timber and tiles are theirs.
- **Inside:** five tables with food on them, a screen, a counter with wine shelves and the day's slips behind it, and a kitchen with two ranges, a water vat, a pass with steamers and a chopping block, and ducks and hams on a rail.
- **People:** a keeper at the counter, a cook at one range, up to seven guests who come and go. The second range is free, and is the place where the player can cook, as in the teahouse. Open 7 to 23.

**What does not move:** the plot (18 by 14 m), its place and front, the name and the saved key all come from the plan and from the old model's name `restaurant`, and neither is touched. No plan patch. The builder finds the new house by its name, `restaurantOpen`, as it finds the teahouse's.

| File | What | Goes in |
| --- | --- | --- |
| `restaurant-kit.patch` | `eatery.py` (new), three lines in `rooms.py` | after `insides-kit`, before the kit is built |
| `restaurant-door.patch` | `FoothillsRooms.cs`: its size, hours and kind of people. `Household.cs`: the keeper and the cook come from the room | after `insides-door`, in stage B. **Must go in before any land is built with the new models in the kit:** without it the builder stops on a missing size |
| `insides-take.py` | now takes the restaurant's two models too, if the copy has them | as before |

**Checked, in plain Python**
- Both build without error. Every colour is on the shared sheet.
- 4,912 / 2,598 / 74 triangles outside, 12,918 in the room (the teahouse: 6,410 / 6,410 / 40 and 18,748).
- 14.6 by 13.9 m with roof and steps, so inside the plot; 9.7 m high with the chimney (today's plot says 9.6).
- A copy of the room check's own search walks from the street, up the four steps, to all ten places, also with a body 5 cm thicker. Every guest's own way in is clear of the furniture.
- The four patches go on in the order `insides-kit`, `insides-door`, `restaurant-kit`, `restaurant-door`. `insides-take.py` was tried with and without the restaurant, on made-up kits.

**Not checked:** Blender, Unity, the real walker, the camera, the door leaves, the four patches among the round's others.

**Steps, on top of the granary's**
1. Step 1: also `restaurant-kit`, then `restaurant-door`.
2. Steps 2 and 3 as they are: one build gives both pairs. `insides-take.py` must name four models.
3. Step 4: also look at `restaurantOpen.png` and `restaurantRoom0_0.png`. The front wall meets the tiles; the chimney comes out of the roof behind the ridge; curtains hang clear of the lanterns; plates and steamers stand on the tables and not in them; nothing flickers round the door.
4. Step 5: rebuild **Ember**. The report then has no "still scenery in the city: restaurant 1", and Check the insides says `ok` for `restaurant`.
5. In the game: go up the steps and in, sit at a table, cook at the free range, look for the keeper and the cook, come out. The city's restaurant must still be found under its old name, and a save where it was already found must still know it.
6. **Cloudrest and Red Dust** ask for the same restaurant in their plans. They get the open one at their next rebuild, with the same check.
