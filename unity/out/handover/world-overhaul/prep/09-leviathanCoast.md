# 9 Leviathan Coast: ready to build, 2026-12-21

Plan: `prep/plans/leviathanCoast.json` (today's plan, edited). Views: `prep/views/leviathanCoast.txt`, 41.
**Dry run without Unity, 2026-12-22 05:02**, with all six seats found. **The plan changed after that run** (`78f8b92e`, 12-22 11:47): other pieces at the four halts, and trees kept clear of both harbour towers and the Tide Bell. The counts below are measured on the plan before that, and **expected** for this one. Checked by script on the ground of that run: nothing set round a place in this newest plan is on a road, in water or in a house.
**Nothing was built in Unity or seen in the game.** Marks: **measured** = that dry run, **expected** = not run, **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.
**Checked by script, 2026-12-21** (no Unity): the plan parses, every model is in the kit or the set, no arch, halt, seat or walk stands in water, nothing set round a place is on a road, in water or in a house, and no house's middle lies in another. **Plot outlines:** two pairs touch, by 0.8 m at most, near 9807 E, 362 N in Tidewatch. Those plots are today's, not new. Outlines used older ground (12-18 and 12-19).
`shared-homes`, `border-country`, `small-fixes` and `stories` are **already in the project** (by `ember-finish`, uncommitted until Ember is done). Do not apply them again.

## Run it, in this order
The two-line "not whole in the kit" fix **is in** `batch/harness/ready.py` (looked at, 2026-12-22): nothing to do for it.

From the repo root:
```bash
python art/blender/landhomes/install.py leviathanCoast
cp unity/out/handover/world-overhaul/prep/views/leviathanCoast.txt unity/out/handover/batch/views/leviathanCoast.txt
```
1. **House set.** `install.py` copies 41 models and `steamKit_homesCoast.png` (2048) into `art/models/steam/kit/`, `homesCoast.json` into its `sets/`, and joins `kit.json`. It must print `joined steamKit_homesCoast 41 models`. It refuses a set that is not whole and then copies nothing.
2. **Kit export.** The `coast` set (Blender, about 10 s). Nothing to run by hand: step 5 does it.

From `unity/out/handover`:
```bash
python batch/spans.py work leviathanCoast --force
mkdir -p ../overhaul/x-leviathanCoast && cp batch/run-now/unity/out/leviathanCoast.json ../overhaul/x-leviathanCoast/dry0.json
cp world-overhaul/prep/plans/leviathanCoast.json ../../AscendantDaoSteam/Assets/World/Regions/leviathanCoast.json
python batch/spans.py work leviathanCoast --force
```
3. **Two dry runs**, 1 to 2 minutes and about 1 GB each, no Unity: first today's plan, saved as `dry0.json`, then the new plan. Never beside a pack or the game. It writes `batch/run-now/unity/out/leviathanCoast.json`, `-report.txt`, `-road-ways.txt`, `-place-ways.txt`. Compare the two with a copy of `unity/out/overhaul/v1/cmp.py` (change its two file names in line 2).
4. **The second report should say** (measured, unless marked):
   - Roads 25, bridges 5, the same as the first run. Tidewatch Harbour 93 of 96, Ribstead 18 of 18, Dewfield 18 of 18, Saltgrass 13 of 13, Stoneshelf 12 of 14, Gullwatch 13 of 13, countryside 12 of 12. The two missing at Stoneshelf gave their room to a new shop front. In all 186 footprints (was 188).
   - `a gate over` 6 times (was 4). New: Cloudpiercer 9802,1509 and south 8085,-379; the Kunlun one now at 9270,557. The 4 halts have a line each.
   - Kept places: 3 fish, 10 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 7 meeting, 6 ore, 6 seat, 3 secret, 10 shelter, 8 wood: 64, was 66. The sixth seat is `seatNorth`, at 10701 E, 1372 N; `seatFerry` is at 9160 E, -375 N. Two rain shelters go because the halts have roofs: a roof is 44 m away on average (was 45) and 154 m at most (was 166).
   - In **Unity's** report, not the dry run (expected): `ferns, low plants and flowers kept off bare ground: N`, with N over 0.
   - In **Unity's** report, not the dry run (expected): `models used` names `hmCoast…`. Town houses (`resCommon`, `resRich`) stay in Tidewatch only. No `no kit model fits`, no `with no model`.
   - Steepest on the paths: beach tower 28% (was 35), Sea Gate pavilion 32% (was 35), ridge pagoda 25% (was 34), slip 16% (was 12). The Saltgrass lookout trail is still 35%.
```bash
python batch/chain.py before leviathanCoast
```
5. **Before Unity.** Builds the bridges' models and the land's own set in Blender, then writes `batch/chain/unity-leviathanCoast.cs`. Lands 9 to 12 are group B in `SCHEDULE.md`, one join and one pack: `python batch/chain.py before leviathanCoast,soulValley,venomJungle,thousandIsles`, after the dry runs of all four.
6. **Unity.** Run that file's text as ONE `execute_code` call (codedom, safety_checks false). The call may answer "failed" and still run: go by `batch/log/batch-leviathanCoast.txt`, lines after this run's `UNITY started`, to `DONE in Unity`. It builds the land (about 5 min), joins the world (about 3 min), checks, packs (about 27 min).
7. **After**, in the background: `python batch/chain.py after leviathanCoast`. Kept places, border and town walks, pictures, contact sheets; summary in `batch/log/batch-leviathanCoast-summary.txt`.
8. **Stories**, when nothing else runs: `python stories/story-check.py leviathanCoast1 leviathanCoast`.

## Checks
**Expected, not measured**: these need Unity. They must hold in the land's report and check files (`unity/out/leviathanCoast-*-check.txt`):
- Place check: 130 ways, 0 cut short. Road check: 90 ways, 0 cut short. The Saltgrass lookout trail failed there twice in the last build (10581 E, 1663 N); the new mound should cure it.
- Village check: 0 walk into something, 0 off the ground, 0 with no way home. Way check: 6 walks touched a thing last time, all goods barrels; fewer is better.
- Border check: 0 steps over 2 cm.
- Stories: `beforeStorm`, `hunterBack`, `lowestTide` all finish, 0 exceptions.

## Pictures and what each must show
| Views | Must show |
| --- | --- |
| `town-air`, `quay`, `town-auction`, `town-net`, `town-night` | Tidewatch keeps its red harbour roofs and shops; tarred cottages at its edge; trodden ground, not lawn; lamps lit at night |
| `rib-air`, `rib-st1`, `rib-st2` | dark boards and stone on black shingle; no white farmhouse |
| `dew-air`, `dew-st1`, `salt-air`, `salt-st1`, `salt-st2` | the same set, dull salt grass, no bamboo, no blossom |
| `stone-air`, `stone-st1`, `stone-st2`, `gull-air`, `gull-st1`, `gull-st2` | no log cabins, no tall firs; bent pines |
| `wide`, `bones-air`, `bones`, `jaw`, `seat-bones` | black sand with **no** flowers, ferns or pink trees; the bones not hidden |
| `b-cloud`, `b-kunlun`, `b-south` and their `-back` | a rib arch square over the road, both feet on the ground; the halt near it; trees and stones, not bare lawn |
| `ferry-halt` | the halt by the ferry road, not on it |
| `slip`, `towerBeach`, `pagoda`, `seaPavilion`, `drownedGate`, `bell` | things stand round each, none in the way or in the air |
| `salt-trail` | the lookout stands on the rise over the black beach, on the village's own side of the river (the old trail waded the river's mouth on four little bridges and stuck at one) |
| `country1` to `country3` | farms in the set; roadsides with stones and benches, no flowers |

## Faults
Pictures: `batch-azureFoothills-…-southernWilds-views-leviathanCoast/`, 2026-12-18 02:12. The land was rebuilt later (report 12-18 19:56), so look again before calling any of these open.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| ribstead, dewfield, saltgrass, gullwatch, stoneshelf, tidewatchPier | bright green lawn in every village | five village ground patches and a duller sea green for the land |
| wide, bones, dewfield, saltgrass, greatJaw, both border views | pink blossom everywhere, even on the black sand | no blossom; pines, twisted trees, a few dead ones |
| ribstead, dewfield, saltgrass | Azure's white farmhouses | `homesCoast` |
| gullwatch, stoneshelf | log cabins and tall firs; miners' houses | `homesCoast`; planted firs become bent pines |
| saltgrass, dewfield | bamboo clumps | planted bamboo off |
| to-cloudpiercer, to-kunlun, to-kunlun-southRoad | bare lawn and one rain shelter; nothing says a border | a rib gate and a sailors' halt at each |
| shipSlip, northTower, seaGate, ridgePagoda | each stands on empty ground | things round 11 lone places |
| greatJaw, tailBones, bones | flowers and ferns growing on black sand | `woods.bare` 0.2: nothing soft grows where the ground is that bare |
| town, street | like houses in rows, grass streets | dust 0.3 and quay things; the round lagoon stays |
| drownedGate, seaGate, wide | thick hard foam lines | **not cured**: water shader, all lands |

Good, leave alone: arrival, pier, waterfall, sea stacks, the bones.

## What the plan changes
- **Ground:** grass `6f9547` to `72835a`, blades 0.85 to 0.7. Patches: Tidewatch, Ribstead (black shingle), Saltgrass (salt meadow, some reed), Stoneshelf, Gullwatch. The farm patch is duller and loses its blossom.
- **Trees:** `woods.blossom` 0 and a swap list. Groves are now bent pines and lone trees twisted ones (`grove`, `lone`); before, a land without blossom got willows. `wayside: "dry"`: benches, rocks, waystones by the roads, no flowers.
- **Houses:** `homesCoast` in all six towns and the farms. Tidewatch has `keep: "market"`, so its town houses, shops and red harbour roofs stay.
- **Arches:** new at the Cloudpiercer and south road borders. The Kunlun one moves out from 9360,528 to the border at 9270,557.
- **Border country:** a `border` entry (pines, stones, scrub; ground fades over 120 m).
- **Halts:** `haltCloud`, `haltKunlun`, `haltSouth`, `haltFerry`, added last in `places` so earlier places keep their dice. Only props that bring no person.
- **Paths:** beach tower (35%), Sea Gate pavilion (35%) and ridge pagoda (34%) get `grade` 0.24, the shipwright's slip 0.16. All four were found.
- **Saltgrass lookout trail**, cut short at 10581 E, 1663 N: the mound did not cure it: the bridge's end stopped short of the bank. The plan now names the lookout, on the village's own side of the river (`"lookout"` on the site).
- **Moved off paths and slopes:** a lamp, bench, rock and pine by the ridge pagoda, the beach tower's tent, the waystones at `haltCloud` and `haltFerry`, and `haltFerry`'s baskets. They would have been left out without a word, or hung over a drop.
- **Seats held in place:** `seatFerry` where it stands today (9161, -372). `seatNorth` moves from 10559,1570 to 10696,1375, 74 m from the slip: the slip's path now runs over the old spot.

## House set: made, 2026-12-21
Whole: 41 models in `art/blender/out/homes-leviathanCoast/`, looked at from front and back (`sheet-front.jpg`, `sheet-back.jpg`). **Not installed, not seen in Unity.** Tarred boards, sea-grey stone, slate weighted with stones, floats. Roof edges are now tarred timber (they came out orange), and the roof stones show. No `colours` were added: the set carries the look.

## Letters on the Drowned Gate: made, 2026-12-22
Nothing to do: step 5 builds the `coast` set, and the letters are in it. Look at `drownedGate` once by day and once at night; what it should look like: `structures/gate-letters-glass-marks.jpg`.

## Other recorded faults
- One Ribstead person walks into `resRichCOpen` (10552 E, 1162 N). The new houses change this street, so check again.
- Six lifters brush goods barrels. Session 15's wider lifter gap should cure it; not proven here.
- Three Morning Dew Lotus spots found no shallows. Left alone.

## Side stories
- **In the project:** `beforeStorm`, `hunterBack`, `lowestTide` (9 beats). The bell sight in `lowestTide` is optional and not made.
- **Chains C2 and C3: the owner said yes, 2026-12-22**, once the single stories have passed their check. Typed, not applied: `prep/stories-queue.patch`, then `prep/stories-chains.patch`, both after `stories-13-16` and `stories-models`; see `stories-chains.md`. This land gets `bellsTide` and `ledgerDebtHarbour`.

## Sharing a pack
Nothing stops it. The arches and planting at the Kunlun and Cloudpiercer borders are only whole once those two lands are built with their own `border` entry.

## Hidden finds of its own: made, 2026-12-22
`coastBones`, `coastChest`, `coastUrn` each have their own model, whole and searched. Put in once for all lands before this one is built, as `finds.md` says; without it the old five pieces stay and nothing breaks.

## Unproven
Everything in Unity. Most of all: the lookout trail, 21 Tidewatch houses that are stretched to fit their plots, and the gentler paths.
