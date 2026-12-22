# 7 Kunlun: ready to build, 2026-12-21

> **BUILT 2026-12-22, session 22.** What it is now: `../regions/07-kunlun.md`, top. The rest of this sheet is the plan as it was before the build; do not follow it again.

Plan: `plans/kunlun.json` (today's plan, edited). Views: `views/kunlun.txt`, 40.
**Not built or seen in the game. The dry run was done, with today's code and this plan**, in a private copy. Marks: **seen** = in a picture, **read** = from a report or code, **dry run** = the builder's own layout without Unity, **unproven** = needs the build.
**Checked in the dry run:** whole outlines of all 226 buildings and structures against each other, the roads and the water: 0 overlaps, 0 on a road, 0 in water. Everything set round a place finds room. Every model is in the kit or the house set.
`shared-homes`, `border-country`, `small-fixes` and `stories` are **already in the project** (uncommitted until Ember is done). Do not apply them again. The plan now has its `border` entry and its grove trees.

## Run it, in this order
Lands 6, 7 and 8 are one group with one join and one pack: see `SCHEDULE.md`. The commands below are for this land's share.
**First of all**, once for all lands: the two-line fix to `batch/harness/ready.py` in `SCHEDULE.md`. Without it steps 3 and 4 stop with "not whole in the kit".

From the repo root (Git Bash):
```bash
python art/blender/landhomes/install.py kunlun
cp unity/out/handover/world-overhaul/prep/views/kunlun.txt unity/out/handover/batch/views/kunlun.txt
```
1. **House set.** Copies 41 models and `steamKit_homesKunlun.png` into `art/models/steam/kit/`, `homesKunlun.json` into its `sets/`, and joins `kit.json`. Must print `joined steamKit_homesKunlun 41 models`. A set that is not whole is refused and nothing is copied.
2. **Kit export.** Nothing by hand. Kunlun has one sect stair, so step 4 rebuilds the `highland` set in Blender by itself, about 10 seconds, **and the redrawn First Step comes with it**. To see it earlier: `"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --factory-startup --python C:/Users/keife/Project/cultivation-idle/art/blender/steamkit/build.py -- --set highland`. It writes that set's `.glb` files, `steamKit_highland` and their rows in `kit.json`.

From `unity/out/handover`:
```bash
python batch/spans.py work kunlun --force
mkdir -p ../overhaul/x-kunlun && cp batch/run-now/unity/out/kunlun.json ../overhaul/x-kunlun/dry0.json
cp world-overhaul/prep/plans/kunlun.json ../../AscendantDaoSteam/Assets/World/Regions/kunlun.json
python batch/spans.py work kunlun --force
```
3. **Two dry runs**, today's plan and the new one, about 1 GB each. The second must say:
   - `a gate over` 11 times (was 5), 0 bridges, 1 sect stair, 85 fenced yards, 48 fields, 15 farmsteads.
   - Five halts, each with its own line. `cutBlocks: 7`, `hmKunlunBarn: 7`, `hmKunlunShed: 13`, `thatched, log and stone houses: 119`. Shop fronts: Ramstone 1, the rest 0.
   - Paths: Westwind Bell 710 m at 22% (was 496 m at 28%), Sword-Planted Cliff 438 m at 22% (was 370 at 29%), first vows 314 m at 22% (was 306 at 28%).
   - No line `a step 0.07 m too high`: the new bell path cures it.
   - Kept places: 1 fish, 3 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 8 meeting, 18 ore, 5 seat, 3 secret, 12 shelter, 3 wood: the same counts.
   - Only 8 rain shelters move, and the seat over the quarry by 12 m. The plan holds that seat with `within: 12`; without it the king and two spots moved too.
4. **Before, build, after**, for the group:
```bash
python batch/chain.py before frostpeak,kunlun,mirageSands
```
Then the text of `batch/chain/unity-frostpeak-kunlun-mirageSands.cs` as ONE `execute_code` call (codedom, safety_checks false), and straight after, in the background:
```bash
python batch/chain.py after frostpeak,kunlun,mirageSands
```
5. **Folk, hunts, den, caves**, with Unity idle: `bash unity/out/overhaul/base8/run.sh <run name>` from the repo root. Then the stories: `python stories/story-check.py <run name> kunlun` from `unity/out/handover`.

## Checks
| Check | Last build | Must hold now |
| --- | --- | --- |
| village | 92 people, 0 into something, 0 off the ground, 0 with no way home | the same |
| way | 0 people touch a thing | 0 |
| place | 132 ways, 0 cut short | 0 cut short; three paths are new |
| road | 106 ways, 0 cut short | 0 cut short |
| camera | 0.0% blocked | under 0.5% |
| border | 386 edges, 0 over 2 cm | the same |
| kept places in the game | 0 wrong of 64 | 0 wrong of 64 |
| walks | - | clear both ways |

## Pictures and what each must show
Look at these before any others. Compare with the old sets named under Faults.

| Views | Must show |
| --- | --- |
| `town-air`, `camp-st1`, `camp-st2`, `arrive` | flat-roofed stone houses on trodden ground, carts and ore between. **Do they read as copies?** 74 houses from 11 models; if so add `"keep": "market"` |
| `horn-…`, `fall-…`, `sea-…`, `hornfold-air`, `seafoot-air` | the same stone houses, each village by its things; no bamboo, blossom or lawn |
| `quarry-air`, `crane`, `masons` | bare stone dust on floor and benches, few trees, the crane clear |
| `step` | **one footprint, heel and sole, toes toward the drop**, not two round hollows; bench and lanterns beside it, none on it |
| `bell`, `swords` | nothing in front of either; the bell hangs in its arch |
| `gate`, `hall`, `vows`, `lesson`, `court` | fallen stones, dead trees and lanterns on poorer ground; nothing in the air |
| the seven `b-` pairs | a horn gate square over the road, a halt near it, no bright lawn; ashy ground toward Ember |
| `wide`, `archRoad`, `cliffPavilion` | pale grey-yellow grass, not mustard; no pink |

## Faults
Pictures: `batch-mirageSands-…-kunlun-views-kunlun/kunlun--sheet0..4.jpg`, 2026-12-17 19:01. Older than the other two lands', and the land may have been built since. Take the `before` set first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| town, arrive | Ramstone: some 60 grey houses of two or three kinds, evenly set, on bright yellow grass | `homesKunlun`, dust 0.62, its own trodden ground, ore and carts between houses |
| hornfold | Azure's thatched village on green lawn; bamboo, blossom | `homesKunlun`, grazed ground, hay and troughs |
| underfall | log cabins on green lawn | `homesKunlun`, wet earth, pines |
| seafoot | white plaster and a green-roofed inn on yellow grass | `homesKunlun`, a carters' yard |
| nearly every picture | pink blossom, thickest on the plateau | no blossom; bent pines, twisted and dead trees |
| archNorth, brokenHall, fallenGate, craneFloor, wide | mustard yellow grass everywhere | paler and greyer grass, `a79f68`, a little shorter |
| craneFloor, quarry | grass and trees on a working quarry's floor and benches | stone dust, no grass, far fewer trees |
| firstStep | two slabs and two posts on bare grass | bench, waystone, two lanterns, pine, dead tree, stones |
| fallenGate, brokenHall, swordCourt, archNorth | ruins on plain lawn | fallen stones, dead trees, lanterns; poorer ground for the whole sect |
| swordCliff, westwindBell | a pine stands in front | cleared 14 m round |
| westwindBell | the bell is partly behind that pine: something hangs in the arch | the old "no bell" fault looks **wrong**; confirm with view `bell` |
| all border views | no arch or halt; to-frostpeak, to-cloudpiercer and to-ember are bright lawn | horn gates and halts, below |
| `overhaul/w1/before/w-border-kunlun-air.png` (21 Dec 18:26, from the Ember side) | grey ash runs up to a farm and blossom trees | an ashy patch on this side |
| swordCourt | a wall in the lens | camera only: new view point |

Good, leave alone: the great stair, both falls, the quarry's shape, the far spires.

## What the plan changes
- **Towns:** `homesKunlun` in all four and on the farms. Ramstone has 74 houses from 11 models. The set's own colours vary, but **repetition there is the main risk**. If it shows, add `"keep": "market"`.
- **Ground:** duller grass for the land, and nine new patches: Ramstone, the quarry, the sect, Hornfold, Underfall, Seafoot, and the Red Dust, Ember and south-cliff borders.
- **Gates:** horn gates at every border: Red Dust, Ember (moved out from 6620, 570), Frostpeak, Cloudpiercer, the sea road, and both ends of the road under the cliffs. The other inner gates stay.
- **Halts:** `haltDust`, `haltEmber`, `haltFrost`, `haltCloud`, `haltSea`: cut stone waiting for a cart, tent, hitching rail, waystone, bench, water. The cliff road is only 342 m long, so its pavilion becomes the one halt for both ends.
- **Wayside:** `"dry"`: no flowers, no fern.
- **Dressing:** 20 of the 22 lone places. The two piles of cut stone in the quarry are left as they are.

## Paths and people
- Gentler `grade`, 0.22, for the Westwind Bell, the Sword-Planted Cliff and the hall of the first vows. All three find their way in the dry run. The bell's is 214 m longer.
- Person 162 walks home into a cabin wall at 5629 E, 1734 N in Underfall. All its houses change, so this one goes; look for new ones.
- The step 0.07 m too high at 7825 E, 1110 N is gone in the dry run.

## Not in the plan
- **The First Step in today's game is not a footprint.** Its lore, and the story `wentRound`, say a footprint facing up. The model has two round worn hollows (`first_step` in `art/blender/steamkit/highland.py`, the `lathe` line). **Redrawn 2026-12-21:** one footprint, heel and sole, toes toward the drop. Same name. Not in the kit yet: see step 2.
- The secrets are the shared props; the swords do not hum; the bell does not ring. All need code or models.

## Side stories
- **Ready:** `swordsHum`, `bellPutDown` (both read well without their sounds). `wentRound` is ready too, now that the footprint is drawn.
- **Owner's yes needed:** C1 (one line at the Sword Cliff), and the bells chain C2, which starts from this land's bell. My recommendation: yes to both, after the single stories.
- **Not yet:** C4 (the same cup) needs a cup prop at the First Step. My recommendation: leave it out for now.

## Hidden finds of its own: made, 2026-12-22
`kunlunBones`, `kunlunCairn`, `kunlunHollow` each have their own model, whole and searched. Put in once for all lands before this one is built, as `finds.md` says; without it the old five pieces stay and nothing breaks.

## Unproven
Everything in Unity. Most of all: 74 houses not reading as copies, the grass colour, the border planting (the dry run has no plants), and gates 57 to 66 m from the border on the Frostpeak and sea roads, where the ground's colours are already mixing.
