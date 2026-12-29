# The first set: 59 patches, one order (prep-code, 28 December 2026, 23:10)

For the expansion. The order is in `set-1.txt`, one name to a line.
**Proven:** all 55 go on in this order, on a copy of the tip (29201a0f) and on copies of the very files that lie in your checkout, uncommitted ones too. With all of them in, game, editor and pack compile outside Unity with 0 errors. `ship-spots.mjs` runs; the two engine files have no type fault; tests of the abode, the gate, the lands and the places: 1,891 passed. Every new piece that a land asks for is in the kit, once step 1 is done.
**Not yet:** nothing was run in the game. Unity has compiled no shader. `thing-on-your-shelf` has no test of its own.

## Steps
1. The kit: `node <main>/unity/out/handover/world-overhaul/prep/kit-d2/eleventh/take.mjs <your checkout> --write` (145 files; tried without `--write`), then `node unity/tools/sync-models.mjs`.
2. The patches, from the root of your checkout, in Git Bash:
   `for p in $(cat docs/world-plan/finish/patches/set-1.txt); do git apply --whitespace=nowarn docs/world-plan/finish/patches/$p.patch || { echo "stopped at $p"; break; }; done`
3. `node scripts/ship-spots.mjs`: four new lasting changes in `spots/shipped.ts` (`openBoards`, `peatCut`, `trench1` to `trench3`), nothing else. Then build the engine.
4. The layout tool for the Fens (needs its patch whole), Soul Valley, the Marsh, Willowmere and the Isles.
5. The rooms for `cavern_fallenBattlefield` and the three on its sheet, the lands, `node unity/tools/kit-links.mjs`, the pack.
6. **First thing in the log: eight shaders that changed and two new ones.** Changed: `GroundTerrain`, `Crag`, `Sway`, `SkyCloud`, `Sky`, `Cave`, `CaveWater`, `SmallLife`. New: `WellShaft`, `PondLife`. A pink surface or a missing one is one of these.

## What needs a land built
| Patch | Lands |
| --- | --- |
| `aged-houses-and-signs` | every land; each one built gets it, the others stay as they are |
| `mine-mouths` | Red Dust, Ember, Frostpeak, Kunlun, Mirage Sands, Coast, Soul Valley, Battlefield, Cloudpiercer |
| `land-<name>` | its own land. Worth a build for it: Frostpeak, Ember, Azure, Red Dust, Marsh, Soul Valley, Willowmere. The other six only along with another reason |
| `desert-trees` | Mirage Sands. **Not before step 1**: without the two trees that build has no such model |
| `lands-c-fens-procession-and-water` | the Fens: laid out again and built |
| `lands-a-c-last-people` | none for itself: only the layout tool. Its row for the Lung needs `cave-pools-and-climbs` |
| all others | **none**: they are in the next pack |

If time is short, build in this order: Frostpeak, Ember, Azure, Red Dust, Marsh, Soul Valley, Willowmere, Fens, Mirage Sands, then the rest.

## The order, how to switch off, what to look at
`over-01` to `over-25`: files, switches and checks stand in `over-README.md`. `people-1` to `people-6`: in `people-and-beasts.md`. The lands: in `land-README.md`. The others have a note of their own name.

| No. | Patch | Files | Off | Look at first |
| --- | --- | --- | --- | --- |
| 1-25 | `over-01` to `over-25` | `over-README.md` | each its own switch there | `over-24`: does Crag.shader compile? `over-12`: is the turn at a door a jolt? `over-07` at 23:00: can the beast be made out? `over-15`: too dark? |
| 26 | `lands-c-fens-procession-and-water` | School.Adrift.cs, Errand.cs, spots-layout.py, the Fens' layout, ghostlightFens.ts | leave it out | forty paper people: do they face the way they walk, and what do forty lights cost? Is the way in by boat free? |
| 27 | `shown-things-at-places` | School.cs, School.Moves.cs, School.Adrift.cs, Weather.cs, Breeze.cs, two new | `-noshown` | 27 places, listed in its note; frame time at Red Snow and Ten Thousand Wings |
| 28 | `cave-pools-and-climbs` | School.Waters.cs, CaveWater.cs, CaveWater.shader | `-highpools`, `-deadwater` | the three old pools as before; the Lung's ledges dry |
| 29 | `thing-on-your-shelf` | Abode.cs, AbodeHome.cs, abode.ts | `-noshelf` | go home with a keepsake on the shelf: is the board on the wall, not in it? |
| 30 | `counter-people-open-their-page` | Folk.cs, Household.cs, Doorway.cs, RoomThings.cs | `-nohallkeepers` | face somebody behind a sect hall's counter; then turn away: the furniture answers |
| 31 | `rams-give-way` | School.Beasts.cs | `-norams` | does a ram go through a wall or a house? |
| 32 | `carts-that-travel` | School.cs, School.Carts.cs (new) | `-nocarts` | the escort's wagon: walls, trees and water on its way |
| 33-38 | `people-1` to `people-6` | `people-and-beasts.md` | each its own switch there | `people-2`: does the mount's neck fold? `people-6`: does the old frog sit on its stone? |
| 39 | `aged-houses-and-signs` | LandStands.cs | `"lived": false` in a land | the pole before a shop's awning; is the way to the counter free? |
| 40 | `mine-mouths` | LandStands.cs, FoothillsKits.cs, GreatInsides.cs, FoothillsVillagePeople.cs, LandMends.cs | leave it out | into and out of each of the nine mines |
| 41-53 | the thirteen `land-*` (Ember's also FoothillsWilds.cs, LandLava.cs) | each its land's plan | leave that one out | "NO ROOM FOR" in the report; Ember: "taken from the lava's edge", 0 or many hundreds is wrong |
| 54 | `desert-trees` | FoothillsWilds.cs, FoothillsPlants.cs, Mirage Sands' plan | leave it out | the western dunes, near and from 100 m |
| 55 | `lands-a-c-last-people` | four layouts | leave the row out | 10 h on the Palace Island: six elders on dry ground |
| 56 | `tour-plays-tasks` (came at 23:30; tried last, compiled with the 55) | PlacesTour.cs (a check only) | without `-play` it is as before | `-savecheck places -land <land> -play -pages -shots -hour 10`, with a new account each time: it plays the tasks, which the tour passed by until now |
| 57 | `places-over-a-border` (compiled with all the others) | School.cs, School.Edge.cs (new) | `-noedges` | Dust Devils' Parliament, 3033/-2314, coming from the north: the pan still answers; walk on south, and the Battlefield's places come in |
| 58 | `not-under-the-raft` (compiled with all the others) | Rig.cs | `-underboats` | set down at `blackwindMarsh:poisonEatersRaft` and `blackwindMarsh:eelLanternMarket`: on dry ground; and at one cavern under a lake: still inside it |
| 59 | `mouths-let-one-in` (compiled with all the others). **Put it in before the lands are built:** LandStands.cs mends the shop doors on mirrored houses only in lands built after it | MouthGround.cs (new), Underground.cs, CavernTour.cs, RoomDress.cs, UpperDress.cs, LandStands.cs | `-deepmouths` (the mouths alone) | `under` once more: all five mouths let one in, and one walks out without being taken in again; no warning of a negative scale with `/Room/` in it |

## Two in one file
No two change the same lines. **Any one patch can be left out and the rest still goes on** (tried for each of the 55), but for three pairs: without `over-06` leave out `over-24`; without `over-09`, `over-15`; without `over-10`, `over-18`. The compile was only done with all in.

## Left out on purpose
- **Waits for the owner:** `rival-with-your-own-look`, `land-venomJungle-pools-HELD`.
- **In the tree already:** `friendly-bout-*`, `shared-*`, `room-check-*`, `things-off-the-kept-ways`, and the `lands-*` patches of the first batch.
- **Second wave (Tuesday):** `people-7-strangers`, `people-8-jungle-voices`.
- **Structures' plan lines** (`lastWordCuts`, the Battlefield's banners and torn pavilion): in no patch; their spots in the Battlefield are not measured.
