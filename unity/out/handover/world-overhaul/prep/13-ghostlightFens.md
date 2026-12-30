# 13 Ghostlight Fens: ready to build, 2026-12-21

Plan: `prep/plans/ghostlightFens.json` (today's plan, edited). Views: `prep/views/ghostlightFens.txt`, 45.
**Not built and not seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.
**Checked by script, 2026-12-21** (no Unity): the plan parses; every model is in the kit or the set; the four patches below go on one after another in a copy; no arch, halt or seat stands in water, in a house or off the land's own tiles; no arch's foot is on another road; nothing set round a place is in water, in a house, on a road or on a path. No two house plots touch. This used the ground of the last dry run (12-18), so places the new plan moves are checked on the old ground.
**Dry run: passes with the plan of `44c467a5`** (a private copy with all four patches, 2026-12-22, 05:03; every house set in place). Every house of every town placed (26, 15, 17, 12, and 9 in the country), roads and bridges as today, 12 rain shelters. The shore halt now stands at (979, -6451), 43 m east of the older run's spot and nearer the road, so its waystone reached onto the road. **Moved after that run:** that waystone, tent, rail and vat, now all 2 m or more off the road's edge, measured on that run's own roads.
`shared-homes`, `border-country`, `small-fixes` and `stories` are **already in the project**. Do not apply them again.

## Run it, in this order
**The dry run's own fix is in:** `batch/harness/ready.py` already has the two lines from `prep/SCHEDULE.md` ("First"). Do not add them again.

From the repo root:
```bash
python art/blender/landhomes/install.py ghostlightFens
cp unity/out/handover/world-overhaul/prep/views/ghostlightFens.txt unity/out/handover/batch/views/ghostlightFens.txt
```
1. **House set.** `install.py` copies 41 models and `steamKit_homesFens.png` (2048) into `art/models/steam/kit/`, `homesFens.json` into its `sets/`, and joins `kit.json`. It must print `joined steamKit_homesFens 41 models`. It refuses a set that is not whole and then copies nothing.
2. **Kit export.** The `fens` set (Blender, about 10 s). Nothing to run by hand: step 5 does it, because this land has nine bridges. It writes the set's `.glb` files and `steamKit_fens.png` into `art/models/steam/kit/` and its part of `kit.json`. It brings two redrawn pieces: the seaward gate with a second stair on its sea side, and the small lit town under the Pool of Lights. By hand: `blender --background --factory-startup --python art/blender/steamkit/build.py -- --set fens`.
   **Code patches,** once for the group, from the repo root, in this order (skip one when `git apply --check -R` on it passes: it is in already):
```bash
git apply unity/out/handover/world-overhaul/prep/stories-13-16.patch
git apply unity/out/handover/world-overhaul/prep/stories-models.patch
git apply unity/out/handover/world-overhaul/prep/model-seats.patch
git apply unity/out/handover/world-overhaul/prep/seat-face.patch
```
From `unity/out/handover`:
```bash
python batch/spans.py work ghostlightFens --force
mkdir -p ../overhaul/x-ghostlightFens && cp batch/run-now/unity/out/ghostlightFens.json ../overhaul/x-ghostlightFens/dry0.json
cp world-overhaul/prep/plans/ghostlightFens.json ../../AscendantDaoSteam/Assets/World/Regions/ghostlightFens.json
python batch/spans.py work ghostlightFens --force
```
3. **Two dry runs**, 1 to 2 minutes and about 1 GB each, no Unity: first today's plan, saved as `dry0.json`, then the new plan. Never beside a pack or the game. They write `batch/run-now/unity/out/ghostlightFens.json`, `-report.txt`, `-road-ways.txt`, `-place-ways.txt`. Compare the two with a copy of `unity/out/overhaul/v1/cmp.py` (change its two file names in line 2).
4. **Expect in the second report:**
   - Roads 22 on the report's line (24 with the sect's), bridges 9: the same as the first run. Lampwick 26, Paleford 15, Tallow End 17, Last Light 12, countryside 9: all placed.
   - `a gate over` 7 times (was 3): four new arches. 14 places (was 10): the four halts.
   - Kept places: 3 fish, 13 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 10 meeting, 3 ore, 6 seat, 3 secret, 12 shelter, 8 wood. Same counts as today. Shelters, meetings and gathering spots do move, some by kilometres: that is the search finding new room, not a fault.
   - `the seat on the south shore` is near (-458, -6526) and faces the sea (south-west). It moves 660 m **on purpose**: do not hold it where it was.
   - A roof is 59 m away on the roads on the whole (was 63).
   - `models used` names `hmFens…`, no `farmHouse…` and no `resRich…`. No `no kit model fits`, no `with no model`.
```bash
python batch/chain.py before ghostlightFens,fallenBattlefield,cloudpiercer,southernWilds
```
5. **Before Unity**, about 8 min for the four. It dry runs each land, builds the bridges' models and the lands' own sets in Blender, then writes `batch/chain/unity-<batch>.cs`; it prints the name. For this land alone, give only `ghostlightFens`.
6. **Unity.** Run that file's text as ONE `execute_code` call (codedom, safety_checks false). The call may answer "failed" and still run: go by `batch/log/batch-<batch>.txt`, lines after this run's `UNITY started`, to `DONE in Unity`. This land takes 5 to 7 min; the join 3, the pack 27.
7. **After**, in the background: `python batch/chain.py after ghostlightFens,fallenBattlefield,cloudpiercer,southernWilds`. Kept places, border and town walks, pictures, contact sheets; summary in `batch/log/batch-<batch>-summary.txt`.
8. **Stories**, when nothing else runs: `python stories/story-check.py c1 ghostlightFens`. Results in `unity/out/storycheck/c1/ghostlightFens/`.

## Checks
Must hold in the land's report and check files (`unity/out/ghostlightFens-*-check.txt`):
- Place check: 154 ways, 4 cut short last time. Road check: 90 ways, 2 cut short. Every one is in the table of path faults below; each should be gone, or be explained.
- Village check: 0 walk into something, 0 off the ground, 0 with no way home. Read the report's `homes:` line too: the village check has said 0 when it did not.
- Border check: 0 steps over 2 cm.
- Way check: 0 walks touch a thing. Camera: 0 blocked.
- Stories: `followLights`, `areYouHim`, `faceLooksUp` finish, 0 exceptions.
- `pool-night` while standing still: a frame in 16 ms or less, as today.

## Pictures and what each must show
Take the old land once first, for a before and after: `prep/fresh-pictures-13-16.md`.

| Views | Must show |
| --- | --- |
| `lamp-air`, `lamp-st1`, `lamp-front`, `lamp-night`, `lampHall`, `southLane` | grey and pale-clay houses on trodden silt, no Azure tile, no bare brown mud; lamps lit at night |
| `pale-air`, `pale-st1`, `pale-st2`, `tallow-air`, `tallow-st1`, `tallow-st2`, `last-air`, `last-st1`, `last-st2` | the same set; dull ground, no bamboo, no firs, no lawn; nets at Last Light, hay and jars at Tallow End |
| `b-marsh`, `b-south`, `b-tallow`, `b-shore` and their `-back` | an arch square over the road, both feet on the ground, the halt beside it and not in the lane; no hard line of colour |
| `wide`, `causeway-air`, `mudflats` | **no** pink trees; mud islets with thin grass and reeds |
| `shrine`, `shrine-night`, `ringEast` | grass, lanterns and dead trees round the shrine, not a bare disc; the ring open |
| `pool`, `pool-night` | at night a small lit town under the water, one figure looking up |
| `lanternBridge`, `lanternBridge-night`, `tree`, `tree-night` | as good as today; nothing in front of them |
| `bride`, `seawardNorth`, `seawardSouth` | a stair on **both** sides of the gate |
| `seaPavilion`, `tallowRest`, `seat-trees`, `seat-arches` | things stand round each, none in the way or in the air |
| `country1` to `country3` | farms in the set, no blossom |

## Faults
Pictures: `unity/out/batch-ghostlightFens-views-ghostlightFens/`, 2026-12-18 11:30. The land was rebuilt later (report 12-18 20:14), so look again first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| arrive, town | Lampwick is Azure's thatch and tile houses on bare brown mud, with green trees and bamboo | `homesFens`, trodden silt, reeds, willows |
| paleford, tallowEnd, lastLight | bright lawn, Azure houses, bamboo, firs | the same set in all three and on the farms, duller ground, no firs or bamboo |
| causeway, wide, lanternTree, all the `to-` views | pink blossom all over a ghost marsh | no blossom; willow, twisted and dead trees |
| causeway, wide | flat brown slabs of mud in the water | a silt patch with grass and thin reeds |
| brideShrine | stands on a bare brown disc | grass, reeds, lanterns, dead trees and willows round it |
| seawardGate | lawn, blossom, dark banyans | duller bank, no planted banyans; lanterns, a bench, reeds |
| to-fallenBattlefield, southShore | bright green stops at a hard red line | duller green on this side, dead trees and stones past the edge (`border`) |
| the border views | nothing marks a border | arches and halts |
| seaPavilion | alone on lawn | lantern, jars, a willow, reeds |
| poolOfLights | lights show, but no drowned town | a small lit town, made in Blender; it comes with step 5 |

Good, leave alone: the Lamp Hall and street at dusk, the lit lantern bridge, the Sunken Shrine, the ring from the air, the long causeway.

## What the plan changes
- **Ground:** grey-green grass and paler silt everywhere; new patches for the four villages, the mud islets and the bride's island. `thin` stays 0 in the new ones, so gathering spots should not move.
- **Trees:** `blossom` 0, a swap list, more dead trees. `wayside: "green"`. Groves are willow and lone wild trees are dead ones (`grove`, `lone`), so the stray green banyans go.
- **Houses:** `homesFens` everywhere, `mud` 0.3 to 0.35, nets and fish racks in Lampwick and Last Light, hay and tallow jars in Tallow End.
- **Arches:** `reedGate` on the river road (-2102, -4635), the road under the marsh (-1063, -4717) and the tallow road (470, -5466); `paleArch` on the shore lane (989, -6454). `paleArch` is too narrow for the three wider roads. The two inner gates by Paleford and the bride's road stay.
- **Halts:** `haltMarsh`, `haltSouth`, `haltTallow`, `haltShore`, added last in `places`.
- **Lone places dressed:** lantern tree, bride's shrine, seaward gate, sea, shore and tallow pavilions.
- **The south shore seat** now looks for a spot by (-400, -6500). Today it stands at (-622, -6005), north of Last Light, facing the fen and not the sea.

## Path faults on record (read, 2026-12-18)
| Where | Cause | Cure |
| --- | --- | --- |
| white causeway, east side, stuck at (-3050, -5512) | the broken columns stand on its line | in the plan: columns moved to (-3039, -5521) |
| the bride's way, stuck at (-920, -6213) | the arch stands on the junction | in the plan: arch moved to (-862, -6195) |
| the bride's way, stuck coming back at (-907, -6302) | the seaward gate has a stair on its north side only | a second stair on the sea side, made in Blender; it comes with step 5 |
| Lampwick's south lane, stuck at (-2180, -5151) | not known | look in the dry run; the new houses change that wall |
| the lantern bridge, stopped at 27.5 m, found from 20.5 m | one stands at the wrong side | in the plan: turned to the end of the causeway, `stand` 19.9. **Unproven** |
| the lamp-maker's hollow, stops 11 m short | `FoothillsSites.Secrets` | code, not in the plan |

Steepest road 21% (Lampwick and tallow roads, by the tallow arch). Noted only.

## Side stories
Typed in `stories-13-16.patch` and `stories-models.patch`. They compile; none was played. More: `stories-13-16.md`, `stories-models.md`.

| Story | State |
| --- | --- |
| Do Not Follow the Lights | ready, once the seat is seen on the south shore |
| Are You Him? | ready; the lair is at (-905, -6459), stood at from 9 m, and `no` asks 12 m |
| The Face That Looks Up | ready to try: needs the lit town and the clearer water |
| Chain C2, the fen bells | waits on the owner |

## House set: made
Whole: 41 models in `art/blender/out/homes-ghostlightFens/`, looked at from front and back in Blender. **Not installed, not seen in Unity.** `HouseD` and `LongHouse` are pale clay; tar stays on the lower walls of `TallHouse` and `ShopTall`, the barn and the shed.

## Sharing a pack
Group C of `prep/SCHEDULE.md`: lands 13 to 16, one join and one pack, about 1 h 20 to a playable game and 2 h 45 to all checks done. The border with Blackwind Marsh (two roads) and the Fallen Battlefield (two) is walked in the same round.

## For the owner
Nothing here blocks the build.
1. The writing mentions pale-clay pits; there are none. **My recommendation: build none; the ore spot does the job.**
2. Chain C2, the fen bells? **My recommendation: yes, after the single stories work.**

## Hidden finds of its own: made, 2026-12-22
`fenBones`, `fenHollow`, `fenUrn` each have their own model, whole and searched. Put in once for all lands before this one is built, as `finds.md` says; without it the old five pieces stay and nothing breaks.

## Unproven
- That the drowned town is seen from the ring at night. By the game's own water formula over a Blender picture, `"clear": 5` shows windows and people; it clears all the still water of this land, so look at the rest of the fen too.
- The lantern bridge found from its new side.
- The bride may attack before the 12 m question of Are You Him? shows.
- Frame time on the west marsh with more reeds.

## Dry run of the plan as it is now, 2026-12-22 15:42
By the session that builds the land, with all patches in the project (**do not apply any**). Newer than every count above: both inner gates by Paleford moved to level ground, at (-2069, -4769) and (-736, -4905); they had a drop of 3 m beside them. No kept place moved for it. Halts, arches and everything round the lone places clear of roads, water and houses. Not built yet.
