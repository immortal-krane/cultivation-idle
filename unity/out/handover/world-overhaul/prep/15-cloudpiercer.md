# 15 Cloudpiercer Peaks: ready to build, 2026-12-21

Plan: `prep/plans/cloudpiercer.json` (today's plan, edited). Views: `prep/views/cloudpiercer.txt`, 38.
**Not built and not seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.
**Checked by script, 2026-12-21** (no Unity): the plan parses; every model is in the kit or the set; the four patches below go on one after another in a copy; no arch, halt or seat stands in water, in a house or off the land's own tiles; no arch's foot is on another road; nothing set round a place is in water, in a house, on a road or on a path. **Plot outlines:** one pair touches by 1.1 m at (8459, 3031), the stele at the foot of the Long Stair and the ground beside it; that is today's. This used the ground of the last dry run (12-18), so places the new plan moves are checked on the old ground.
**Dry run: passes** (another session's private copy, 2026-12-21, 23:12 to 23:28, with every house set in place; results read 12-22). Every house of every town placed, roads and bridges as today, no building on a road, no cabin or old farmhouse left. **Changed after that run, not yet run again:** the waystones of the Kunlun and sea halts; the first reached onto the road.
`shared-homes`, `border-country`, `small-fixes` and `stories` are **already in the project**. Do not apply them again.

## Run it, in this order
**The dry run's own fix is in:** `batch/harness/ready.py` already has the two lines from `prep/SCHEDULE.md` ("First"). Do not add them again.

From the repo root:
```bash
python art/blender/landhomes/install.py cloudpiercer
cp unity/out/handover/world-overhaul/prep/views/cloudpiercer.txt unity/out/handover/batch/views/cloudpiercer.txt
```
1. **House set.** `install.py` copies 41 models and `steamKit_homesCloud.png` (2048) into `art/models/steam/kit/`, `homesCloud.json` into its `sets/`, and joins `kit.json`. It must print `joined steamKit_homesCloud 41 models`. It refuses a set that is not whole and then copies nothing.
2. **Kit export.** The `cloudland` set (Blender, about 10 s). Nothing to run by hand: step 5 does it, because this land has ten sky bridges and stairs. It writes the set's `.glb` files and `steamKit_cloudland.png` into `art/models/steam/kit/` and its part of `kit.json`. By hand: `blender --background --factory-startup --python art/blender/steamkit/build.py -- --set cloudland`.
   **Code patches,** once for the group, from the repo root, in this order (skip one when `git apply --check -R` on it passes: it is in already):
```bash
git apply unity/out/handover/world-overhaul/prep/stories-13-16.patch
git apply unity/out/handover/world-overhaul/prep/stories-models.patch
git apply unity/out/handover/world-overhaul/prep/model-seats.patch
git apply unity/out/handover/world-overhaul/prep/seat-face.patch
```
From `unity/out/handover`:
```bash
python batch/spans.py work cloudpiercer --force
mkdir -p ../overhaul/x-cloudpiercer && cp batch/run-now/unity/out/cloudpiercer.json ../overhaul/x-cloudpiercer/dry0.json
cp world-overhaul/prep/plans/cloudpiercer.json ../../AscendantDaoSteam/Assets/World/Regions/cloudpiercer.json
python batch/spans.py work cloudpiercer --force
```
3. **Two dry runs**, 1 to 2 minutes and about 1 GB each, no Unity: first today's plan, saved as `dry0.json`, then the new plan. Never beside a pack or the game. They write `batch/run-now/unity/out/cloudpiercer.json`, `-report.txt`, `-road-ways.txt`, `-place-ways.txt`. Compare the two with a copy of `unity/out/overhaul/v1/cmp.py` (change its two file names in line 2).
4. **Expect in the second report:**
   - Roads 19 on the report's line (23 in the JSON), bridges 0, sky bridges and stairs 10: the same as the first run. Cloudsaddle 84, Pinegate 14, Saddlefields 20, Starsilver Rest 14, Seaward 12, countryside 24: all placed.
   - `a gate over` 8 times (was 5): three new arches. 23 places (was 20): the three halts.
   - Kept places: 4 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 10 meeting, 10 ore, 5 seat, 3 secret, **5 shelter (was 8)**, 10 wood: 58 in all, was 61. The three shelters are **not lost by a fault**: the builder adds one only where the nearest roof is over 150 m off, and now no stretch is lonely enough. A roof is 44 m away on the whole (was 50) and 157 m at the worst (was 179). It prints one `no room for a rain shelter`; that is this. Other counts as today; meetings and gathering spots do move.
   - `the pavilion over the east cloud` stands at (8941, 2659), 110 m up, with a path of 110 m at 3% from (8887, 2558), no points under a building. It was 742 m at 28%.
   - The king of the Long Stair moves 93 m, to (8654, 2937).
   - `models used` names `hmCloud…` in every town; `resCommon…` and `resRich…` stay in Cloudsaddle only. No `cabin…`, no `no kit model fits`, no `with no model`.
```bash
python batch/chain.py before ghostlightFens,fallenBattlefield,cloudpiercer,southernWilds
```
5. **Before Unity**, about 8 min for the four. It dry runs each land, builds the bridges' models and the lands' own sets in Blender, then writes `batch/chain/unity-<batch>.cs`; it prints the name. For this land alone, give only `cloudpiercer`.
6. **Unity.** Run that file's text as ONE `execute_code` call (codedom, safety_checks false). The call may answer "failed" and still run: go by `batch/log/batch-<batch>.txt`, lines after this run's `UNITY started`, to `DONE in Unity`. This land takes 5 to 7 min; the join 3, the pack 27.
7. **After**, in the background: `python batch/chain.py after ghostlightFens,fallenBattlefield,cloudpiercer,southernWilds`. Kept places, border and town walks, pictures, contact sheets; summary in `batch/log/batch-<batch>-summary.txt`.
8. **Stories**, when nothing else runs: `python stories/story-check.py c1 cloudpiercer`. Results in `unity/out/storycheck/c1/cloudpiercer/`.

## Checks
Must hold in the land's report and check files (`unity/out/cloudpiercer-*-check.txt`):
- Place check: 130 ways, 2 cut short last time, both the pavilion over the east cloud. Must be 0 now. Road check: 78 ways, 0 cut short.
- Village check: 0 walk into something, 0 off the ground, 0 with no way home. Read the report's `homes:` line too: the village check has said 0 when it did not.
- Border check: 0 steps over 2 cm.
- One person was shut in at Pinegate, (6614, 2637): look for that spot in `homes:`.
- Way check: 4 walks touched goods barrels in Cloudsaddle; no more than that. Camera: 1 blocked.
- Stories: `noStair`, `stairBreaker`, `cupAtStair` finish, 0 exceptions. `after` needs a won fight: LOOK in a tour is expected.

## Pictures and what each must show
Take the old land once first, for a before and after: `prep/fresh-pictures-13-16.md`.

| Views | Must show |
| --- | --- |
| `seaward-air`, `longStair`, `cloudSea`, `wide` | whole pine woods: **no** black squares, **no** dark red smears. Look at these four first |
| `town-air`, `arrive`, `saddle-st1`, `saddle-st2`, `saddle-night` | slate-blue roofs, white and cedar cottages among them, trodden ground, no acid yellow |
| `pine-air`, `pine-st1`, `pine-st2`, `sea-st1` | no log cabins; mountain pines |
| `fields-air`, `fields-st1`, `star-air`, `star-st1` | no brown and black Azure houses, no bamboo, no round green trees; thin grass |
| `b-frost`, `b-kunlun`, `b-sea` and their `-back` | a cloud gate square over the road, both feet on the ground, the halt beside it; no straight line between lawn and snow |
| `stairFoot`, `monastery`, `skyHall`, `pineBridge`, `wellBridge` | as good as today; nothing on the stair |
| `upstruck`, `hermitage`, `pavilionA` | things stand round each, none on the path |
| `pavilionB-road` | the pavilion 110 m up its path, its front toward the road |
| `seatEdge`, `seatSea`, `seatPines`, `country1` to `country3` | open views, no pink trees |

## The black blocks and red smears: cause proven, fixed on 12-17
Nothing is wrong in the shader and **no patch is needed**.
- **Cause (read, and it fits the times).** On 12-17 at 08:44 `proof/applystream.py` made `TileStreamer.cs` unload a land's tree pictures (`Resources.UnloadAsset`) when the player left it. The far-tree material went on pointing at that memory, so far trees wore whatever came there next: black squares, dark red pieces.
- **Fix (read).** `fix5.py`, 12-17 13:36, committed as `28732210`: `Wilds.Own` hands over only its list, never the pictures, and Unity's own clean-up does the rest. Both are still so today (`Wilds.cs:66`, `TileStreamer.cs:130`).
- **Proof (seen).** The same view point, `cloudpiercer-seaward`: black blocks on 12-17 13:16, clean pine woods on 12-18 12:53 (`unity/out/overhaul/verify1/`). `cloudSea` is clean too (`unity/out/n2-views/`, 12-17 14:02).
- **Still to look at:** `longStair` and `wide`, which were not taken again.
- If blocks ever come back: look for new `UnloadAsset` calls first, not at `WildFar.shader`.
- Likely the same thing, **unproven**: the see-through squares once seen by Red Dust's Ember road.
- `structures.md`, `WHEN-NOT-PLAYING.md`, `KNOWN-ISSUES.md` and `VISUAL-AUDIT.md` still list the fault as open.

## Faults
Pictures: `unity/out/batch-azureFoothills-frostpeak-cloudpiercer-…-blackwindMarsh-views-cloudpiercer/`, 2026-12-17 13:33. The land was rebuilt later (report 12-18 21:45), so look again first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| arrive, town, saddlefields | acid-yellow grass with a hard straight edge | a duller straw colour, trodden ground in the town |
| starsilver, town, wide | one flat bright lawn across the saddle | thin mountain grass, short grass on the ledges, spoil in the village |
| pinegate, seaward | log cabins like Frostpeak's | `homesCloud` |
| starsilver, saddlefields | brown and black Azure houses, bamboo, round green trees | the same set; pines instead |
| arrive, street, town | Cloudsaddle's roofs are black, brown and bottle green | slate-blue tiles (`colours`), white and cedar cottages among them |
| to-leviathanCoast, saddlefields, cloudPavilionA, wide | pink blossom among the pines | no blossom |
| to-frostpeak | green lawn meets snow in a straight line | grey-green ground toward it, `border` entry with rock and dark fir |
| the three border views | nothing marks a border | arches and halts |
| upstruckStone, hermitage | alone on lawn | lanterns, a bench, rocks; wood and water at the hut |
| cloudSeaPine, skyHall | from beside, the summits look like thin floating plates | **not cured**: these eyes hung in the air off the edge. The new views stand on the bridges |

Good, leave alone: the needles, the Long Stair with its gates, the chain bridges, the gold-roofed halls and pagodas, the street at dusk.

## What the plan changes
- **Ground:** duller base, nine new patches (saddle, ledges, three borders, four villages).
- **Trees:** `blossom` 0, no bamboo, a swap list to mountain pine and fir. Groves and lone wild trees are mountain pines (`grove`, `lone`). `wayside: "green"`.
- **Houses:** `homesCloud` in all five towns and on the farms. Cloudsaddle has `keep: "market"`: 84 houses from 11 models would repeat, so its town houses and shops stay with blue-grey roofs. Delete that key to make it all white and cedar.
- **Arches:** `cloudGate` at the three borders: Frostpeak (5937, 2758), Kunlun (8202, 1584), the coast (9753, 1587). The five gates further in stay.
- **Halts:** `haltFrost`, `haltKunlun`, `haltSea`, added last in `places`.
- **The pavilion over the east cloud** stands at 49 m, below the top of the cloud (92 m), at the end of 742 m of 28% path that runs into its own back wall. It moves up to (8941, 2659), 110 m from the road, facing it. **Unproven:** that the cloud is in view from there.
- **Dressed:** Upstruck Stone, the hermit's hut, both cloud pavilions.

## Other recorded faults
- **Paths:** 130 place ways, 2 cut short, both the pavilion above. Roads: 78, 0.
- **One person shut in** at Pinegate, (6614, 2637). The new houses change that yard; check the `homes:` line.
- **Four people's walks brush goods barrels** in Cloudsaddle. Builder rule, not in the plan.
- **The gate for the Foot of the Long Stair** was asked for at (8482, 3000) and stands at (8488, 2929), in the middle of the town, because the builder walks a gate back from houses. Look at it after the build.
- One rain shelter found no room. Noted only.
- The Cloud-Sea Pine sits on the Foothills' stone kerb. A needle of its own is kit work.

## Side stories
Typed in `stories-13-16.patch`. They compile; none was played. More: `stories-13-16.md`.

| Story | State |
| --- | --- |
| The Climber Without the Stair | typed with the changed lines; **waits on the owner's word** |
| The Stair-Breaker's Foot | ready; the lair is at (8461, 3197) and the stair passes 30 m from it, so 35 m fires on the way up |

## House set: made
Whole: 41 models in `art/blender/out/homes-cloudpiercer/`, looked at from front and back in Blender. **Not installed, not seen in Unity.** The tile is the quieter `#5b7590`, and the two square roofs have no gilt balls.

## Sharing a pack
Group C of `prep/SCHEDULE.md`: lands 13 to 16, one join and one pack, about 1 h 20 to a playable game and 2 h 45 to all checks done. It shares no border with the other three; its neighbours are Frostpeak, Kunlun and the Leviathan Coast.

## For the owner
Nothing here blocks the build. One question is **open and left as it is**: The Climber Without the Stair. The bones lie at (8926, 1598), 1.4 km south of the stair, where the old draft said "west of the stair". **My recommendation: leave the bones and keep the changed lines, which are what the patch has typed.** If the bones should move to the cliff instead, put the drafted lines back (`stories-13-16.md`).

## Hidden finds of its own: made, 2026-12-22
`peakBones`, `peakCairn`, `peakUrn` each have their own model, whole and searched. Put in once for all lands before this one is built, as `finds.md` says; without it the old five pieces stay and nothing breaks.

## Unproven
- That the cloud is in view from the moved pavilion.
- That `longStair` and `wide` are free of smears today: they have not been taken again since the fix.
- That anybody stands at the foot of the stair for The Stair-Breaker's Foot.
- `cupAtStair` (already in the game) asks 4.0 m, and one stands exactly 4.0 m from the middle. If it fails, give it 5 m.

## Dry run of the plan as it is now, 2026-12-22 15:42
By the session that builds the land, with all patches in the project (**do not apply any**). Newer than every count above: passes as it was: 58 kept places, the pavilion over the east cloud at 110 m and 3%, all halts clear of the roads. Not built yet.
