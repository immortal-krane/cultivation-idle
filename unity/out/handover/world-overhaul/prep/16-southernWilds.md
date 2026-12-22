# 16 The Southern Wilds: ready to build, 2026-12-21

Plan: `prep/plans/southernWilds.json` (today's plan, edited). Views: `prep/views/southernWilds.txt`, 35.
**Not built and not seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.
**Checked by script, 2026-12-21** (no Unity): the plan parses; every model is in the kit or the set; the four patches below go on one after another in a copy; no arch, halt or seat stands in water, in a house or off the land's own tiles; no arch's foot is on another road; nothing set round a place is in water, in a house, on a road or on a path. **Plot outlines:** 29 pairs touch, by 0.2 m at most, all of them lengths of the stockade, which are meant to join. No two houses touch. This used the ground of the last dry run (12-18), so places the new plan moves are checked on the old ground.
**Dry run: passes** (another session's private copy, 2026-12-21, 23:12 to 23:28, with every house set in place; results read 12-22). Every house of every town placed, roads and bridges as today, no building on a road, no cabin or old farmhouse left. **Changed after that run, not yet run again:** the halt's waystone; `seatReeds`, held at (7908, -6453), where it is today, because The Lamp in the Reeds looks over the water from there; and `face` on `seatElder` (see below).
`shared-homes`, `border-country`, `small-fixes` and `stories` are **already in the project**. Do not apply them again.

## Run it, in this order
**The dry run's own fix is in:** `batch/harness/ready.py` already has the two lines from `prep/SCHEDULE.md` ("First"). Do not add them again.

From the repo root:
```bash
python art/blender/landhomes/install.py southernWilds
cp unity/out/handover/world-overhaul/prep/views/southernWilds.txt unity/out/handover/batch/views/southernWilds.txt
```
1. **House set.** `install.py` copies 41 models and `steamKit_homesWilds.png` (2048) into `art/models/steam/kit/`, `homesWilds.json` into its `sets/`, and joins `kit.json`. It must print `joined steamKit_homesWilds 41 models`. It refuses a set that is not whole and then copies nothing.
2. **Kit export.** The `wildwood` set, which Venom Jungle uses too (Blender, about 10 s). Nothing to run by hand: step 5 does it, because this land has a bridge. It writes the set's `.glb` files and `steamKit_wildwood.png` into `art/models/steam/kit/` and its part of `kit.json`. By hand: `blender --background --factory-startup --python art/blender/steamkit/build.py -- --set wildwood`.
   **Code patches,** once for the group, from the repo root, in this order (skip one when `git apply --check -R` on it passes: it is in already):
```bash
git apply unity/out/handover/world-overhaul/prep/stories-13-16.patch
git apply unity/out/handover/world-overhaul/prep/stories-models.patch
git apply unity/out/handover/world-overhaul/prep/model-seats.patch
git apply unity/out/handover/world-overhaul/prep/seat-face.patch
```
From `unity/out/handover`:
```bash
python batch/spans.py work southernWilds --force
mkdir -p ../overhaul/x-southernWilds && cp batch/run-now/unity/out/southernWilds.json ../overhaul/x-southernWilds/dry0.json
cp world-overhaul/prep/plans/southernWilds.json ../../AscendantDaoSteam/Assets/World/Regions/southernWilds.json
python batch/spans.py work southernWilds --force
```
3. **Two dry runs**, 1 to 2 minutes and about 1 GB each, no Unity: first today's plan, saved as `dry0.json`, then the new plan. Never beside a pack or the game. They write `batch/run-now/unity/out/southernWilds.json`, `-report.txt`, `-road-ways.txt`, `-place-ways.txt`. Compare the two with a copy of `unity/out/overhaul/v1/cmp.py` (change its two file names in line 2).
4. **Expect in the second report:**
   - Roads 18 on the report's line (24 in the JSON), bridge 1: the same as the first run. Redcord Watch 44, Cordhaven 12, Reedmere 18, countryside 5: all placed, and 5 of 5 stilt houses at the waterside.
   - `a gate over` 4 times (was 3). 56 places (was 55): the halt.
   - Kept places: 3 fish, 14 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 9 meeting, 6 seat, 3 secret, 12 shelter, 10 wood. Same counts as today. Shelters, meetings and gathering spots do move, some by kilometres: that is the search finding new room, not a fault.
   - Paths to the Last Red Cord, the idol, and the north, gorge and cape pavilions are all there: 25, 24, 26, 24 and 22% (were 33, 28, 29, 26 and 24).
   - `the seat before the Elder` with `seat-face.patch` faces the Elder at (9560, -5236). Without the patch it stood at (9579, -5167) and looked east-south-east, 75 degrees past her.
   - The hunter's bones (`wildsBones`) move from (8484, -3490) to about (9316, -6104), 870 m south of the last red cord. The hint and the story still fit: neither says which way or how far.
   - `models used` names `hmWilds…`, `stiltHouseA` 5, no `cabin…`, no `resCommon…`. No `no kit model fits`, no `with no model`.
```bash
python batch/chain.py before ghostlightFens,fallenBattlefield,cloudpiercer,southernWilds
```
5. **Before Unity**, about 8 min for the four. It dry runs each land, builds the bridges' models and the lands' own sets in Blender, then writes `batch/chain/unity-<batch>.cs`; it prints the name. For this land alone, give only `southernWilds`.
6. **Unity.** Run that file's text as ONE `execute_code` call (codedom, safety_checks false). The call may answer "failed" and still run: go by `batch/log/batch-<batch>.txt`, lines after this run's `UNITY started`, to `DONE in Unity`. This land takes 6 to 10 min; the join 3, the pack 27.
7. **After**, in the background: `python batch/chain.py after ghostlightFens,fallenBattlefield,cloudpiercer,southernWilds`. Kept places, border and town walks, pictures, contact sheets; summary in `batch/log/batch-<batch>-summary.txt`.
8. **Stories**, when nothing else runs: `python stories/story-check.py c1 southernWilds`. Results in `unity/out/storycheck/c1/southernWilds/`.

## Checks
Must hold in the land's report and check files (`unity/out/southernWilds-*-check.txt`):
- Place check: 136 ways, 0 cut short. Road check: 112 ways, 0 cut short. **Clean today; keep it so.**
- Village check: 0 walk into something, 0 off the ground, 0 with no way home. Read the report's `homes:` line too: the village check has said 0 when it did not.
- Border check: 0 steps over 2 cm.
- One porter had no way home last time, (8796, -4055), on the desert road. The plan does not cure it.
- Way check: 1 walk touched a thing; no more than that. Camera: 1 blocked, by a cabin at (9065, -4911); it should go with the cabins.
- Stories: `watchersBook`, `tamerSouth`, `faceOnIdol`, `elderGiven` finish, 0 exceptions. `lan` needs `wildsChest` opened: LOOK in a tour is expected.

## Pictures and what each must show
Take the old land once first, for a before and after: `prep/fresh-pictures-13-16.md`.

| Views | Must show |
| --- | --- |
| `town-air`, `arrive`, `watch-st1`, `watch-st2`, `watch-night` | hunters' houses under weathered thatch, hide racks, broad-leaf trees; no log cabins, no firs |
| `gateNorth`, `gateSea`, `gateHollow` | the stockade closed, each gate open on its road |
| `cord-air`, `cord-st1` | no white Azure houses, no bamboo; nets, fish racks, palms |
| `reed-air`, `reed-st1`, `fen-air` | the same set; dull ground; the five stilt houses still in the water |
| `b-mirage`, `b-mirage-back` | the stockade gate over the desert road, the halt beside it, dry grass and palms thinning to sand |
| `elder-road`, `seatElder-spot`, `gold-air` | the Elder's trunk in full from the road; leaf-litter gold, not acid yellow |
| `stump`, `idol`, `idol-dawn`, `watcher`, `redCord` | the thing one came to see, with no tree before it; baskets and jars at the idol's feet |
| `stoneRing` | as good as today |
| `pavNorth`, `pavGorge`, `pavCape` | things round each, none on the path |
| `seatCape`, `seatReeds`, `wide`, `country1` to `country5` | no pink trees anywhere |

## Faults
Pictures: `unity/out/batch-azureFoothills-emberWastes-…-venomJungle-southernWilds-views-southernWilds/`, 2026-12-18 02:12. The land was rebuilt later (report 12-18 22:24), so look again first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| elderOfTrees, eldestStump, beastIdol, watchersTree, lastRedCord | trees stand between the walker and the very thing | a clearing before each, on the side the path comes from |
| arrive, street, town | Redcord Watch is one log cabin 44 times, with fir trees | `homesWilds`, hide racks, weapon racks, broad-leaf trees and palms |
| cordhaven | Azure's white houses under black tile, bamboo, by a palm beach | the same set, nets and fish racks |
| reedmere, fen | bare lawn, plain thatched houses, bamboo | the same set, duller ground |
| elderOfTrees | acid-yellow grass under the gold trees | a duller leaf-litter gold |
| nearly all, worst in cordhaven, fen, reedmere | pink blossom through a jungle | no blossom |
| to-mirageSands | dense jungle right up to the sand; nothing marks the border | dry grass and palms for 250 m, arch, halt, `border` entry |
| bayPavilion | alone on lawn | lantern, hide rack, fan palm; all five pavilions get a little |

`stockade`, `elderFalls` and `cape` show only leaves because the eye hung inside treetops. That is the view list's fault, and they are left out of the new one.
Good, leave alone: the canopy, the falls, the stone ring, the timber bridge, the reed water, the stockade.

## What the plan changes
- **Ground:** duller base; nine new patches: the desert road, three towns, five clearings (`thin` 0.35 to 0.4).
- **Trees:** `blossom` 0, a swap list (firs to broad leaf, bamboo to fan palm). Groves are fan palms (`grove`); the lone wild banyans stay, they belong here. `wayside: "green"`.
- **Houses:** `homesWilds` in all three towns and on the farms, `mud` 0.25 to 0.4. The five stilt houses on the reed water stay.
- **Arch:** this land has **one** road out. A `stockadeGate` stands on it at (7722, -3965). The three gates of Redcord Watch stay.
- **Halt:** `haltMirage`, added last in `places`.
- **Paths:** `grade` 0.24 for the Last Red Cord (was 33%), the idol (28%), and the north, gorge and cape pavilions (24 to 29%). **Unproven:** the builder may find no gentler way.
- **The seat before the Elder** stands at (9597, -5033), across the road, in a wood, and sees 41 m. The Elder is 200 m away. It now looks for open ground by (9580, -5150), about 70 m from her. The dry run set it there but facing past her, so it has `face` in the plan and needs `seat-face.patch`.

## Other recorded faults
- Paths: 136 place ways and 112 roads, 0 cut short. **Clean; keep it so.**
- **One porter has no way home**, (8796, -4055), on the desert road: no door within 480 m. The plan does not cure it; if the new farms do not, it is the people rule in the builder.
- One camera spot touches a cabin at (9065, -4911). The new houses change it.
- Stand-offs: the Elder 22.5 m, the hoard 20.5 m, Antler-Crown 18.5 m, the Watcher's Platform 14.5 m. The hoard needs its place in the roots set in code (`FoothillsSites.Secrets`).
- The seat under the beach palms sees only 30 m. The name asks for palms, not a view, so left alone.
- Rain cover is thin, a roof every 100 m on average. One halt does not change that.
- "The old amber pits" are a name with no mine. Already settled as no underground content (`CAVES-AUDIT.md`).

## Side stories
Typed in `stories-13-16.patch`. They compile; none was played. More: `stories-13-16.md`.

| Story | State |
| --- | --- |
| The Watcher's Book | ready: the reach is 17 m and the tree is west |
| The Tamer Who Came South | ready; the box is at (8378, -6787), the seat at (7943, -6433) |
| The Face on the Idol | ready with this plan, which puts the baskets there |
| What the Elder Is Given | ready with `seat-face.patch`; look that the Elder is before one |

## House set: made
Whole: 41 models in `art/blender/out/homes-southernWilds/`, looked at from front and back in Blender. **Not installed, not seen in Unity.** The thatch is the weathered `#a98f52`.

## Sharing a pack
Group C of `prep/SCHEDULE.md`: lands 13 to 16, one join and one pack, about 1 h 20 to a playable game and 2 h 45 to all checks done. Its only road out goes to Mirage Sands, which is in group A.

## For the owner
Nothing here blocks the build. The game's own hint for the Watcher's Platform says "East, the oldest tree the hunters will not cut", but the tree is **west** of Redcord Watch. The new story says west. **My recommendation: change the hint too;** it is shared with the web game.

## Hidden finds of its own: made, 2026-12-22
`wildsBones`, `wildsChest`, `wildsHollow` each have their own model, whole and searched. Put in once for all lands before this one is built, as `finds.md` says; without it the old five pieces stay and nothing breaks.

## Unproven
- `seat-face.patch`: it goes on and compiles with the other three (2026-12-22), but the seat has not been run with it yet. It lets a seat in a plan say what it looks at. The plan is safe without it: the key is then not read.
- That the book is seen on the deck of the Watcher's Platform.

## Dry run of the plan as it is now, 2026-12-22 15:42
By the session that builds the land, with all patches in the project (**do not apply any**). Newer than every count above: one arrives at (8993, -4904) facing 105, along a street; the old spot looked at a house 14 m off. `wildsBones` had landed at (8201, -3639), near the desert, so `finds` holds it: (9307, -6092). `seatElder` stands at (9514, -5130) and faces the Elder, 115 m off. `seatReeds` 9 m from today. Not built yet.
