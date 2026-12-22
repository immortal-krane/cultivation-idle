# 11 Myriad Venom Jungle: ready to build, 2026-12-21

Plan: `prep/plans/venomJungle.json` (today's plan, edited). Views: `prep/views/venomJungle.txt`, 30.
**Dry run without Unity, 2026-12-21**, of an earlier version. **This version was never run:** two tries on 12-22 waited 13 hours in all and found no gap between Unity and the game. Changed since that run: ground laid back beside two deep road cuttings (`mounds`), the arrival, and the pieces at the three halts (`78f8b92e`, 12-22 11:47). So every count below is **expected** for this plan, and the mounds may move some kept places. **Do step 3 here before the build, and read the mirage road's steepness near 4975 E, -5289 N.** Checked by script on the ground of that run: nothing set round a place in this newest plan is on a road, in water or in a house.
**Nothing was built in Unity or seen in the game.** Marks: **measured** = that dry run, **expected** = not run, **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.
**Checked by script, 2026-12-21** (no Unity): the plan parses, every model is in the kit or the set, no arch, halt, seat or walk stands in water, nothing set round a place is on a road, in water or in a house, and no house's middle lies in another. **Plot outlines:** one barn and farmhouse touch by 0.7 m near 4987 E, -4965 N in Fernwater. Those plots are today's, not new. Outlines used older ground (12-18 and 12-19).
`shared-homes`, `border-country`, `small-fixes` and `stories` are **already in the project** (by `ember-finish`, uncommitted until Ember is done). Do not apply them again.

## Run it, in this order
The two-line "not whole in the kit" fix **is in** `batch/harness/ready.py` (looked at, 2026-12-22): nothing to do for it.

From the repo root:
```bash
python art/blender/landhomes/install.py venomJungle
cp unity/out/handover/world-overhaul/prep/views/venomJungle.txt unity/out/handover/batch/views/venomJungle.txt
```
1. **House set.** `install.py` copies 41 models and `steamKit_homesJungle.png` (2048) into `art/models/steam/kit/`, `homesJungle.json` into its `sets/`, and joins `kit.json`. It must print `joined steamKit_homesJungle 41 models`. It refuses a set that is not whole and then copies nothing.
2. **Kit export.** The `wildwood` set, which the Southern Wilds use too (Blender, about 10 s). Nothing to run by hand: step 5 does it.

From `unity/out/handover`:
```bash
python batch/spans.py work venomJungle --force
mkdir -p ../overhaul/x-venomJungle && cp batch/run-now/unity/out/venomJungle.json ../overhaul/x-venomJungle/dry0.json
cp world-overhaul/prep/plans/venomJungle.json ../../AscendantDaoSteam/Assets/World/Regions/venomJungle.json
python batch/spans.py work venomJungle --force
```
3. **Two dry runs**, 1 to 2 minutes and about 1 GB each, no Unity: first today's plan, saved as `dry0.json`, then the new plan. Never beside a pack or the game. It writes `batch/run-now/unity/out/venomJungle.json`, `-report.txt`, `-road-ways.txt`, `-place-ways.txt`. Compare the two with a copy of `unity/out/overhaul/v1/cmp.py` (change its two file names in line 2).
4. **The second report should say** (measured on the 12-21 version, **expected** for this one):
   - Roads 25, bridges 3, the same as the first run. Nineleaf 46, Fernwater 18, Mistpen 16, Saltvine 16, countryside 6: all placed.
   - `a gate over` 6 times (was 2). New: 2993,-4428, 5591,-4119, 4659,-4002 and 5066,-4012. The 3 halts have a line each.
   - Kept places: 3 fish, 12 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 17 meeting, 2 ore, 6 seat, 3 secret, 12 shelter, 10 wood. Same counts.
   - In **Unity's** report, not the dry run (expected): `models used` names `hmJungle…` and no `cabin…`, `resCommon…` or `resRich…`. No `no kit model fits`, no `with no model`.
   - Paths to the idol, both far pens and the gorge pavilion: 24% each (were 27 to 28).
```bash
python batch/chain.py before venomJungle
```
5. **Before Unity.** Builds the bridges' models and the land's own set in Blender, then writes `batch/chain/unity-venomJungle.cs`. Lands 9 to 12 are group B in `SCHEDULE.md`, one join and one pack: `python batch/chain.py before leviathanCoast,soulValley,venomJungle,thousandIsles`, after the dry runs of all four.
6. **Unity.** Run that file's text as ONE `execute_code` call (codedom, safety_checks false). The call may answer "failed" and still run: go by `batch/log/batch-venomJungle.txt`, lines after this run's `UNITY started`, to `DONE in Unity`. It builds the land (about 12 min, the longest of the four), joins the world (about 3 min), checks, packs (about 27 min).
7. **After**, in the background: `python batch/chain.py after venomJungle`. Kept places, border and town walks, pictures, contact sheets; summary in `batch/log/batch-venomJungle-summary.txt`.
8. **Stories**, when nothing else runs: `python stories/story-check.py venomJungle1 venomJungle`.

## Checks
**Expected, not measured**: these need Unity. They must hold in the land's report and check files (`unity/out/venomJungle-*-check.txt`):
- Place check: 158 ways, 0 cut short. Road check: 124 ways, 0 cut short. Way check: 0 walks touch a thing.
- Village check: 0, 0, 0. Read the report's `homes:` line as well: **7 with no way home** last time, though the village check said 0.
- Border check: 0 steps over 2 cm.
- Stories: `grandchildren`, `wentDeep` both finish, 0 exceptions.

## Pictures and what each must show
| Views | Must show |
| --- | --- |
| `camp-st1`, `camp-st2`, `camp-st3`, `camp-night` | stilt houses with palm roofs, trodden earth, herb racks; no log cabins; no post in the air or buried |
| `fern-st1`, `fern-quay` | no tiled town houses, no lawn; muddy ground |
| `mist-st1`, `mist-st2`, `penA` | broad-leaf trees, no firs; hay, water and carts by the pens |
| `salt-st1`, `salt-st2` | garden ground; the set |
| `b-battle`, `b-mirage`, `b-war-west`, `b-war-east`, `b-battle-back`, `b-mirage-back` | a reed gate square over the road; thicker growth at the line |
| `war-halt` | the halt beside the old war road |
| `mother`, `hollow`, `nest`, `garden`, `idol` | the thing one came to see, not hidden by trees |
| `pools` | the pools stand out from dark, thin ground |
| `vineGate`, `sectHall`, `gorgeLookout` | bowls, lamps, mossy stones; none in the way |
| `country1` to `country3` | no pink trees anywhere; palms and fan palm groves |

## Faults
Pictures: `batch-thousandIsles-…-frostpeak-views-venomJungle/`, 2026-12-18 08:12, and `overhaul/verify1/venomJungle-hangingGarden.png`. The land was rebuilt later (report 12-18 22:17), so look again first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| nearly all, worst in gorge, penA, longestBridge | pink cherry trees all through a jungle | no blossom; palms, twisted trees, willow by water |
| arrive, street, town, mistpen | log cabins in rows, like the north | `homesJungle` in all four towns and the farms |
| mistpen, town, perch1 | tall fir trees | planted firs become broad-leaf trees |
| fernwater, saltvine | Azure's town houses, tiled roofs, lawns | `homesJungle`, muddier ground |
| venomPools | the pools are the same yellow-green as the meadow round them, so they vanish | dark, thin, reedy ground, so the pools show |
| hollowTree, motherTree, mothersNest, hangingGarden | trees hide the thing one came to see | a thinner clearing before each, and before the Coiled Idol |
| coiledIdol, vineGate, penA | alone on lawn | bowls, lamps, mossy stones; hay, water and carts by the pens |
| the four border views | nothing marks a border | arches, halts, `border` entry |
| hangingGarden | it is not a garden up in a tree | **not cured**: waits on the owner's model |

Good, leave alone: the canopy, the gorge and falls, the tree houses, the idol itself.

## What the plan changes
- **Ground:** village patches for Nineleaf, Fernwater, Mistpen, Saltvine; darker pools; duller sea shelf; five clearings (`thin` 0.25 to 0.35).
- **Trees:** `blossom` 0 and a swap list; groves are fan palms (`woods.grove`), not willows. Bamboo stays: it belongs here. `wayside: "green"`.
- **Houses:** `homesJungle` everywhere, with `mud` 0.3 to 0.45, hide racks, herb trays, baskets.
- **Arches** (`reedGate`): battlefield road (2992, -4428), desert road (5590, -4120), and both ends of the old war road (4660, -4002 and 5066, -4010). The two inner gates stay.
- **Halts:** `haltBattle`, `haltMirage`, `haltWar`, added last in `places`.
- **Paths** to the idol, both far pens and the gorge pavilion: `grade` 0.24 (were 27 to 28%).
- **Moved off a path or road:** a lamp by the gorge pavilion, a palm by the pavilion where the trail ends, the waystones at `haltMirage` and `haltWar`, and `haltWar`'s hitch rail.

## House set: made, 2026-12-21
Whole: 41 models in `art/blender/out/homes-venomJungle/`, looked at from front and back (`sheet-front.jpg`, `sheet-back.jpg`). **Not installed, not seen in Unity.** Bamboo and mat walls on stilts, olive palm thatch, creepers. The plan's old `colours` stay; the set names neither colour.
Watch: the houses stand on stilts, and the ground here steps. Look for floating or buried posts.

## A room for the hall of Myriad Beast Mountain: made, 2026-12-22
In the plan, place `mbHall`: add `"use": "beastHall"` after its `"model"`. The kit must hold the new rooms first: today's shared kit rebuilt since 2026-12-22 (`grep -c "beastHall" art/models/steam/kit/kit.json` is not 0). Without it the hall opens on its old room and the report says `insides: no room for`. Built after Frostpeak or Soul Valley it is there already. Picture: last row of `structures/halls-new.jpg`.

## Other recorded faults
- **Seven people still have no way home** (report 12-18 22:17): six crouched at beds round 5070 E, -4960 N, one shut in at 4483 E, -6608 N. `village-check` says 0 for the villages, so trust the report's own `homes:` line. The new houses change both spots; if any are left, it is the people rule in the builder.
- "A road to the Southern Wilds may be missing" (item 12): **not a fault.** The Southern Wilds' plan has no road to here either. The four crossings are the battlefield, the desert and the two ends of the war road.
- The Mother Tree's gift is a small stump under a 74 m tree, searched from 21 m away. Code (`FoothillsSites.Secrets`), not in the plan.
- No copper diggings: a mine mouth needs a mining village. **My recommendation: drop the name, do not build one.**

## Side stories
- **In the project:** `grandchildren`, `wentDeep` (6 beats). The lair `terror_venomJungle` is a real kept place (7154 E, -5058 N), as the draft asks to confirm.
- Waits: `lookUp`, on the hanging garden tree (owner decision 17, later). **My recommendation: keep waiting.**
- Owner: outdoor benches for beast taming. **My recommendation: not in this pass.**

## Sharing a pack
Nothing stops it. It shares the `wildwood` set with the Southern Wilds, so those two in one batch export it once. Its borders to Mirage Sands and the Fallen Battlefield are only whole once those are built with their own `border` entry.

## Hidden finds of its own: made, 2026-12-22
`jungleBones`, `jungleHollow`, `jungleUrn` each have their own model, whole and searched. Put in once for all lands before this one is built, as `finds.md` says; without it the old five pieces stay and nothing breaks.

## Unproven
Everything in Unity. Most of all: the stilts on stepped ground, and the seven people.
