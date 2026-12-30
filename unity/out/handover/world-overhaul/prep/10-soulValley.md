# 10 Valley of Wailing Souls: ready to build, 2026-12-21

Plan: `prep/plans/soulValley.json` (today's plan, edited). Views: `prep/views/soulValley.txt`, 27.
**Dry run without Unity, 2026-12-22 01:18**. **The plan changed after that run** (`78f8b92e`, 12-22 11:47): the inner Willowmere gate, the Frostpeak gate and the arrival moved, other pieces at the three halts, and trees in groups. The counts below are measured on the plan before that, and **expected** for this one. Checked by script on the ground of that run: nothing set round a place in this newest plan is on a road, in water or in a house.
**Nothing was built in Unity or seen in the game.** Marks: **measured** = that dry run, **expected** = not run, **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.
**Checked by script, 2026-12-21** (no Unity): the plan parses, every model is in the kit or the set, no arch, halt, seat or walk stands in water, nothing set round a place is on a road, in water or in a house, and no house's middle lies in another. **Plot outlines:** five pairs of Lantern Rest plots do at their edges, the worst by 2.8 m near -2581 E, 2042 N and 2.4 m near -2573 E, 2058 N; look there for a wall inside a wall. Those plots are today's, not new. Outlines used older ground (12-18 and 12-19).
`shared-homes`, `border-country`, `small-fixes` and `stories` are **already in the project** (by `ember-finish`, uncommitted until Ember is done). Do not apply them again.

## Run it, in this order
The two-line "not whole in the kit" fix **is in** `batch/harness/ready.py` (looked at, 2026-12-22): nothing to do for it.

From the repo root:
```bash
python art/blender/landhomes/install.py soulValley
cp unity/out/handover/world-overhaul/prep/views/soulValley.txt unity/out/handover/batch/views/soulValley.txt
```
1. **House set.** `install.py` copies 41 models and `steamKit_homesSoul.png` (2048) into `art/models/steam/kit/`, `homesSoul.json` into its `sets/`, and joins `kit.json`. It must print `joined steamKit_homesSoul 41 models`. It refuses a set that is not whole and then copies nothing.
2. **Kit export.** This land has no set of its own, so **the whole of today's kit is rebuilt, 4 to 8 minutes**. That also brings in `secretStone` (`art/models/steam/kit/secretStone.glb`), which is not in the kit yet. Nothing to run by hand: step 5 does it.
   **Before the dry runs: the thirteenth stone. The owner said yes, 2026-12-22.** The building session adds it; not in the project yet: in `FoothillsSites.cs`, straight after line 267 (`s.prop = "secret" + …`), add
   ```csharp
                if (s != null && id == "soulStones") s.prop = "secretStone"; // a hollow stone like the twelve
   ```
   Without it the stump stays; nothing breaks. With it, the kit must be rebuilt first (step 5), or the prop has no model; the dry runs, which come before it, may say so.

From `unity/out/handover`:
```bash
python batch/spans.py work soulValley --force
mkdir -p ../overhaul/x-soulValley && cp batch/run-now/unity/out/soulValley.json ../overhaul/x-soulValley/dry0.json
cp world-overhaul/prep/plans/soulValley.json ../../AscendantDaoSteam/Assets/World/Regions/soulValley.json
python batch/spans.py work soulValley --force
```
3. **Two dry runs**, 1 to 2 minutes and about 1 GB each, no Unity: first today's plan, saved as `dry0.json`, then the new plan. Never beside a pack or the game. It writes `batch/run-now/unity/out/soulValley.json`, `-report.txt`, `-road-ways.txt`, `-place-ways.txt`. Compare the two with a copy of `unity/out/overhaul/v1/cmp.py` (change its two file names in line 2).
4. **The second report should say** (measured, unless marked):
   - Roads 18, bridges 3, the same as the first run. Lantern Rest 96, Gorgehead 14, Plumbank 18, Lampfold 12, countryside 18: all placed.
   - `a gate over` 6 times (was 3). Two of the three inner gates stand where they did; the inner Willowmere one is moved to about -2379,1171 (**expected**). New: Azure -1313,1178, Willowmere -2209,306, Frostpeak about -298,2305 (**expected**; the run had it at -337,2287, half buried). The 3 halts have a line each.
   - Kept places: 3 fish, 9 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 13 meeting, 10 ore, 5 seat, 3 secret, 12 shelter, 5 wood. Same counts; some herbs, wood and clearings stand elsewhere.
   - The path to the Circle's west pavilion: 22% (was 28).
   - `no room for the long bank` is there today as well.
   - In **Unity's** report, not the dry run (expected): `ferns, low plants and flowers kept off bare ground: N`, with N large: most of this land is bare.
   - In **Unity's** report, not the dry run (expected): `models used` names `hmSoul…`. Town houses stay in Lantern Rest only. No `no kit model fits`, no `with no model`.
```bash
python batch/chain.py before soulValley
```
5. **Before Unity.** Builds the bridges' models and the land's own set in Blender, then writes `batch/chain/unity-soulValley.cs`. Lands 9 to 12 are group B in `SCHEDULE.md`, one join and one pack: `python batch/chain.py before leviathanCoast,soulValley,venomJungle,thousandIsles`, after the dry runs of all four.
6. **Unity.** Run that file's text as ONE `execute_code` call (codedom, safety_checks false). The call may answer "failed" and still run: go by `batch/log/batch-soulValley.txt`, lines after this run's `UNITY started`, to `DONE in Unity`. It builds the land (about 7 min), joins the world (about 3 min), checks, packs (about 27 min).
7. **After**, in the background: `python batch/chain.py after soulValley`. Kept places, border and town walks, pictures, contact sheets; summary in `batch/log/batch-soulValley-summary.txt`.
8. **Stories**, when nothing else runs: `python stories/story-check.py soulValley1 soulValley`.

## Checks
**Expected, not measured**: these need Unity. They must hold in the land's report and check files (`unity/out/soulValley-*-check.txt`):
- Place check: 144 ways, 0 cut short. Road check: 90 ways, 0 cut short.
- Village check: 0, 0, 0. Way check: 5 walks touched a thing last time; look for the water vat (-2365 E, 806 N) and the woodpile (-1570 E, 1160 N) by name.
- Border check: 0 steps over 2 cm.
- Stories: `moonPool`, `lastWord` both finish, 0 exceptions.

## Pictures and what each must show
| Views | Must show |
| --- | --- |
| `lantern-st1`, `lantern-st2`, `lantern-night` | town houses kept, cottages in ash plaster and slate, lamps and jars on open ground; pale lanterns at night |
| `gorge-st1`, `gorge-st2` | no straw roofs; grey dust |
| `plum-st1`, `plum-st2` | no neon green, no thatch, no bamboo |
| `lamp-st1`, `lamp-st2` | no log cabins, no tall firs; ash ground, dead trees |
| `b-azure`, `b-willow`, `b-frost` and their `-back` | the soul gate square over the road with both feet on levelled ground (the hill is steep at Azure and Frostpeak: look for a cut bank); the halt near |
| `green-edge`, `green-edge2` | green turns to violet over a distance, with no line |
| `circle`, `circleWest` | the ring of stones clear; plums, not pink cherries; no bright ferns |
| `pool` | the pool is still a flat dark disc: known, not cured |
| `stele`, `yamen`, `nineStar`, `quietCairn` | no flowers on dead ground |
| `armoury` | the hall itself, for the first time; not a tree |
| `country1`, `country2` | farms in the set; no cherry groves |

## Faults
Pictures: `batch-thousandIsles-…-frostpeak-views-soulValley/`, 2026-12-18 08:12. The land was rebuilt later (report 12-19 07:58), so look again first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| plumbank | neon green, yellow thatch, bamboo: a piece of Azure | duller green inside a wide in-between patch, trodden ground, `homesSoul`, planted bamboo off |
| to-willowmere | bare green lawn at the border | arch, halt, softer green |
| lampfold | log cabins, tall green firs, bright fields | `homesSoul`, ash ground; planted firs become dead trees |
| gorgeHead | straw roofs and small firs on violet ground | `homesSoul`, grey jade dust |
| wide, town, inwardCircle, lastWord | pale pink cherries among the plums | planted cherries become plums; wild groves too (`woods.grove`) |
| lastWord, ruinedYamen, inwardCircle | bright green ferns and flowers on dead ground | roadside ones go (`wayside: "dry"`); wild ones go where the ground is bare (`woods.bare` 0.6) |
| street, town | Lantern Rest is rows of like houses | cottages take the set, lamps and jars on open ground |
| stillPool | the pool is a flat dark disc | **not cured**: model, see below |
| to-frostpeak | snow meets grass on one line | arch, halt, and the `border` fade. The fade turns the ground's colour; whether it also softens the snow line is unproven |
| emptyArmoury | the camera is inside a dead tree | a new view point; the hall itself has not been seen |

No picture of the Azure border, the Nine Star halls or the thirteenth stone: they have not been seen by me.
Good, leave alone: violet ground, stone needles, the Circle, the great bridge, the stele.

## What the plan changes
- **Ground:** the main violet stays. Five patches: a wide blend, the green country, Plumbank, Gorgehead, Lampfold.
- **Trees:** plum and dead trees stay the land's look, so `blossom` is **not** set to 0: that would turn planted plums into willows. A swap list does the work, with plum groves and dead lone trees (`grove`, `lone`). Frostpeak's tall and dark firs are still borrowed at its border, on purpose, so the two woods mix.
- **Houses:** `homesSoul` in four towns and the farms; Lantern Rest has `keep: "market"`.
- **Arches:** `soulGate` near each border: Azure (-1313, 1178), Willowmere (-2214, 310), Frostpeak (-298, 2305). Two inner gates stay; the inner Willowmere one moves to -2379, 1171.
- **Border country:** a `border` entry (dead trees, plums, stones; ground fades over 160 m).
- **Halts:** `haltAzure`, `haltWillow`, `haltFrost`, added last in `places`.
- **Lone places:** things round the Circle, Last Word, Empty Armour, the three pavilions and two Nine Star halls. The Circle's own ring is left clear.
- **Moved off the path or road:** a lamp by the Circle's west pavilion, `haltAzure`'s dead tree, `haltWillow`'s waystone.
- **Seat held in place:** `seatNeedles`, at -1429,2366, within 12 m of where it stands today.
- **Path** to the Circle's west pavilion: `grade` 0.22 (was 28%).

## House set: made, 2026-12-21
Whole: 41 models in `art/blender/out/homes-soulValley/`, looked at from front and back (`sheet-front.jpg`, `sheet-back.jpg`). **Not installed, not seen in Unity.** Ash plaster, black timber, violet slate, pale lanterns, yellow charms. Roof edges and shutters are dark. The plan's old `colours` list stays; none of its colours is one the set names, so I expect no double tint (unproven).

## A room for the Nine Star hall: made, 2026-12-22
In the plan, place `nsHall`: add `"use": "starHall"` after its `"model"`. The kit must hold the new rooms first: today's shared kit rebuilt since 2026-12-22 (`grep -c "starHall" art/models/steam/kit/kit.json` is not 0). Without it the hall opens on its old room and the report says `insides: no room for`. This land rebuilds that kit itself. Picture: fourth row of `structures/halls-new.jpg`.

## Other recorded faults
- An old man crouches into a water vat (-2365 E, 806 N) and a guard into a woodpile (-1570 E, 1160 N). Both are in villages whose houses change; check again.
- Lifters brush barrels in Lantern Rest; session 15's wider gap should cure it.
- The Frostpeak road reads 25% at its steepest against a limit of 17% (report 12-19). Worth a look; not changed.

## Not in the plan
1. **Thirteenth stone:** `secretStone` is made (2.4 x 1.7 m, 4.4 m tall) and needs the one code line above. **Decided: yes.**
2. **The Pool:** needs a mirror surface in `stillPool` that shows sky and stones and never the player. The words of the story do not wait for it.
3. **Wailing sound** near the stele: `Soundscape.cs`, no rebuild.

## Side stories
- **In the project:** `moonPool`, `lastWord` (8 beats). The wailing sight is optional.
- Owner: whether the Nine Star halls get rooms. **My recommendation: not now**; the elders already talk.
- The seat named "among the plum trees" stands at -2392 E, 278 N now, not where the draft says. Stories go by name, so this is only a note.

## Sharing a pack
It can share one, but it is the slow one before Unity: today's whole kit is rebuilt. Put it in the same batch as another land that needs that anyway. The Azure and Willowmere borders are only whole once those two are rebuilt with their own `border` entry (clean-up of lands 1 to 4), and Frostpeak's with its own build.

## Hidden finds of its own: made, 2026-12-22
`soulCairn`, `soulStones`, `soulUrn` each have their own model, whole and searched. Put in once for all lands before this one is built, as `finds.md` says; without it the old five pieces stay and nothing breaks. **With `finds.patch`, leave out the `secretStone` line in step 2:** it would put back the plain stump copy over `find_soulStones`.

## Unproven
Everything in Unity. Most of all: how much stays green once `bare` is 0.6, and 25 Lantern Rest houses that are stretched to fit their plots.
