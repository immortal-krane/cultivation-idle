# 12 The Thousand Isles: ready to build, 2026-12-21

Plan: `prep/plans/thousandIsles.json` (today's plan, edited). Views: `prep/views/thousandIsles.txt`, 27.
**Dry run without Unity, 2026-12-22 01:18**. **The plan changed after that run** (`78f8b92e`, 12-22 11:47): other pieces at the three halts, and trees kept clear of the palace, the lotus pavilion, the harbour bell and the lighthouse stele. The counts below are measured on the plan before that, and **expected** for this one. Checked by script on the ground of that run: nothing set round a place in this newest plan is on a road, in water or in a house.
**Nothing was built in Unity or seen in the game.** Marks: **measured** = that dry run, **expected** = not run, **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.
**Checked by script, 2026-12-21** (no Unity): the plan parses, every model is in the kit or the set, no arch, halt, seat or walk stands in water, nothing set round a place is on a road, in water or in a house, and no house's middle lies in another. **Plot outlines:** two pairs touch, by 0.9 m near 9160 E, -2054 N and 0.4 m near 9109 E, -2080 N in Pearlhaven. Those plots are today's, not new. Outlines used older ground (12-18 and 12-19).
`shared-homes`, `border-country`, `small-fixes` and `stories` are **already in the project** (by `ember-finish`, uncommitted until Ember is done). Do not apply them again.

## Run it, in this order
The two-line "not whole in the kit" fix **is in** `batch/harness/ready.py` (looked at, 2026-12-22): nothing to do for it.

From the repo root:
```bash
python art/blender/landhomes/install.py thousandIsles
cp unity/out/handover/world-overhaul/prep/views/thousandIsles.txt unity/out/handover/batch/views/thousandIsles.txt
```
1. **House set.** `install.py` copies 41 models and `steamKit_homesIsles.png` (2048) into `art/models/steam/kit/`, `homesIsles.json` into its `sets/`, and joins `kit.json`. It must print `joined steamKit_homesIsles 41 models`. It refuses a set that is not whole and then copies nothing.
2. **Kit export.** The `isles` set (Blender, about 10 s). It brings the quay with its bare boards, both repainted lighthouses and the wreck with its figurehead. Nothing to run by hand: step 5 does it.
   **Before Unity, the rising island:** `git apply` `prep/faults/island-breathes.patch` (see "Job 11").
   For the two newest stories, from the repo root and before Unity: `git apply` first `prep/stories-13-16.patch`, then `prep/stories-models.patch` (full paths under `unity/out/handover/world-overhaul/`). Skip either if another land's session has put it in already: `git apply --check -R <patch>` passing means it is in.

From `unity/out/handover`:
```bash
python batch/spans.py work thousandIsles --force
mkdir -p ../overhaul/x-thousandIsles && cp batch/run-now/unity/out/thousandIsles.json ../overhaul/x-thousandIsles/dry0.json
cp world-overhaul/prep/plans/thousandIsles.json ../../AscendantDaoSteam/Assets/World/Regions/thousandIsles.json
python batch/spans.py work thousandIsles --force
```
3. **Two dry runs**, 1 to 2 minutes and about 1 GB each, no Unity: first today's plan, saved as `dry0.json`, then the new plan. Never beside a pack or the game. It writes `batch/run-now/unity/out/thousandIsles.json`, `-report.txt`, `-road-ways.txt`, `-place-ways.txt`. Compare the two with a copy of `unity/out/overhaul/v1/cmp.py` (change its two file names in line 2).
4. **The second report should say** (measured, unless marked):
   - Roads 22, bridges 4, boardwalks 4 (236 m, was 251), the same as the first run otherwise. Pearlhaven 100, Goldsteps 18, Netmend 15, Lotus Ring 12, countryside 14: all placed.
   - `a gate over` 3 times (was 0). They stand at 9069,-2208, 9481,-2262 and 9771,-3121. The 3 halts have a line each.
   - Kept places: 3 fish, 9 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 3 meeting, 10 ore, **7 seat** (was 6), 3 secret, 5 wood. Herbs, ore and wood may stand elsewhere: they are dealt after the seats.
   - `the seat across from the island` at 9705 E, -3287 N, facing east to the island. **If its line is missing, stop**: `islandBreathes` cannot end without it.
   - In **Unity's** report, not the dry run (expected): `models used` names `hmIsles…` and no `resCommon…` or `resRich…`. No `no kit model fits`, no `with no model`.
```bash
python batch/chain.py before thousandIsles
```
5. **Before Unity.** Builds the bridges' models and the land's own set in Blender, then writes `batch/chain/unity-thousandIsles.cs`. Lands 9 to 12 are group B in `SCHEDULE.md`, one join and one pack: `python batch/chain.py before leviathanCoast,soulValley,venomJungle,thousandIsles`, after the dry runs of all four.
6. **Unity.** Run that file's text as ONE `execute_code` call (codedom, safety_checks false). The call may answer "failed" and still run: go by `batch/log/batch-thousandIsles.txt`, lines after this run's `UNITY started`, to `DONE in Unity`. It builds the land (about 7 min), joins the world (about 3 min), checks, packs (about 27 min).
7. **After**, in the background: `python batch/chain.py after thousandIsles`. Kept places, border and town walks, pictures, contact sheets; summary in `batch/log/batch-thousandIsles-summary.txt`.
8. **Stories**, when nothing else runs: `python stories/story-check.py thousandIsles1 thousandIsles`.

## Checks
**Expected, not measured**: these need Unity. They must hold in the land's report and check files (`unity/out/thousandIsles-*-check.txt`):
- Place check: 102 ways, 0 cut short. The divers' walk failed there last time (8705 E, -2512 N). Road check: 62 ways, 0 cut short.
- Village check: 0, 0, 0. Way check: 1 walk touched a thing last time.
- Border check: 0 steps over 2 cm.
- Stories: `islandBreathes`, `unpaintedBoards`, `touchNose` finish, 0 exceptions. The tour cannot swim: if `touchNose` alone stops at the wreck, fly there by hand before calling it a fault.

## Pictures and what each must show
| Views | Must show |
| --- | --- |
| `town-net`, `town-pearl`, `town-palace`, `town-night` | white and shell-pink houses on sand, not a hundred mainland ones; some shops left |
| `town-quay` | the quay's old paint with four bare boards |
| `gold-st1`, `gold-st2`, `net-st1`, `net-st2`, `ring-st1`, `ring-st2` | no brown farmhouses, no neon grass, no bamboo |
| `arch-west`, `arch-east`, `arch-ring` | a pale arch square over the road, both feet on dry ground |
| `halt-north`, `halt-net` | the halt beside the road; Netmend's is close to a house (6 m), so look for crowding |
| `country1` | sea palms, no cherries |
| `stair`, `bell`, `eastPagoda`, `northPav`, `cove` | lamps and seats round them; nothing in the way |
| `divers` | the walk ends on boards over water, with no gap |
| `isle-from-lotus-seat`, `isle-near`, `coral-seat` | the island reads as a turtle |
| `seat-breath` | the new seat faces the island over open water |

Not in the list: a lighthouse close by and the wreck's bow. Take both by hand; I have no safe standing point for them.

## Faults
Pictures: `batch-thousandIsles-…-frostpeak-views-thousandIsles/`, 2026-12-18 08:12, and `overhaul/verify1/thousandIsles-hpTurtleIsle.png`. The land was rebuilt later (report 12-18 23:33), so look again first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| town, street, arrive | Pearlhaven is a hundred mainland houses in rows on bright lawn | `homesIsles` for the whole town, shell-sand ground |
| goldsteps, netmend, lotusRing | brown Azure farmhouses, neon grass | `homesIsles`, sand patches |
| ring, harbour, pearlPalace, lighthouseStele | pink cherries on tropical islands | no blossom; more sea palms |
| lotusRing, hpTurtleIsle, netmend | clumps of bamboo | planted bamboo becomes fan palm |
| pirateHulk | a boat-shaped box alone on sand | camp, flag, weapon rack, stores. The model is unchanged |
| pagodaEast, pavilions, stele | nothing round them | lamps, seats, palms |
| lighthouses | European red and white stripes | **repainted 2026-12-21**: bare coral-stone foot, limewash, thin sea-green bands, green cap; comes with `--set isles` |
| coral, harbour, lotusPavilion | thick white foam lines | **not cured**: water shader, all lands |

Good, leave alone: the harbour shape, palace and stair, limestone stacks, divers' houses, boats.

## What the plan changes
- **Trees:** groves are sea palms (`woods.grove`), not willows.
- **Ground:** duller grass; patches for all four towns; the ring island sandier.
- **Houses:** `homesIsles` in every town and the farms. Pearlhaven has **no** `keep: "market"`: with it, its merchant houses would all stay as they are. If shops look too few, add it back.
- **No road leaves this land, so no border arches and no `border` entry.** Instead, a pale stone arch where the west and east roads leave Pearlhaven and one off the ring boat. Halts at Netmend, on the north shore, and at the ring boat, added last in `places`.
- **Divers' walk**, stuck at 8705 E, -2512 N. **Cause found:** the land's last built tile ends at 8704 E, and the walk was planned to 8719, so its last boards were never laid. It now ends at 8702. My first guess, the corner, was wrong.
- **Pagoda path:** `grade` 0.24 (was 28%).
- **One new seat**, `seatBreath`, "the seat across from the island", at 9705 E, -3287 N, on the sand bar 69 m from the island and facing it. My first point left it up to 60 m to wander, where the nearest water could have turned it away from the island.
- **A low mound** at 9680,-3238 joins that sand bar to the ring island. Without it about 16 m of water cut the seat off, and the dry run found no room for it.
- **Moved:** the west arch, from 9040 E to 9069 E, -2208 N: one foot stood in water. Off paths and out of a house: two lamps and a palm by the east pagoda, the north pagoda's bench, the east pavilion's palm, `haltNetmend`'s tent, `haltRing`'s waystone.

## House set: made, 2026-12-21
Whole: 41 models in `art/blender/out/homes-thousandIsles/`, looked at from front and back (`sheet-front.jpg`, `sheet-back.jpg`). **Not installed, not seen in Unity.** White and shell-pink walls, pale thatch, turquoise glaze and doors. Roof edges are sun-bleached timber.

## Job 11: the island that rises and falls
**The owner said yes, 2026-12-22: build it with this land. The code is written: do not write it again.**
It is `prep/faults/island-breathes.patch` (section 5 of `prep/faults/faults.md`), not applied yet. It must be in **before this land is built**, since the builder puts the movement on the island. From the repo root:
```bash
git apply unity/out/handover/world-overhaul/prep/faults/island-breathes.patch
```
Unity makes `Breathing.cs.meta` on import: commit it too. Then this land's rebuild and a pack; it needs no rebuild of its own.

**Against what this sheet asked for** (read in the code, not seen)
| Asked | In the patch |
| --- | --- |
| `Breathing.cs`: 0.4 m up and down, in time with the rings and the sound | yes. The timing now lives in `Breathing.cs`, and `Wonders.cs` reads it from there |
| the builder leaves the island out of the static pieces | yes, another way than the mill wheel: it stays in its tile's scene, is made not static and moves by itself (`FoothillsKits.cs`) |
| the player is carried | yes, and a waiting mount too. Not while flying |
| no still copy in the far view | nothing needed: the far view is ground only, and I found no other place that puts the island down |

**It lacks nothing this sheet needs.** No person or prop is planned on the island. Anything put there later would not move with it.

**Checked, 2026-12-22, in a copy:** it applies to today's files by itself, and also last after `stories-13-16`, `stories-models`, `model-seats`, `stories-queue` and `stories-chains` (`stories` is already in). All together, the game and builder code compile with Unity's own compiler, 0 errors. Nothing was built or played.

**Check in the game**
- Watch two breaths from the seat across from it: the rings, the sound and the island keep time, and there is only one island.
- Fly on. Stand, walk, jump down and save, a full breath each: no jitter, no sinking feet, no hovering mount, nobody dropped or pushed through.
- Open the save made on it. It may be up to 0.8 m out, which the set-down allows for.
- No gap opens at its edge. Its shape reaches 4 m under water, so none should.
- Coming to the shore 62 m off still finds the place, and `islandBreathes` still ends.
- It costs no frame time from the harbour.

**Size:** I would **not** make it bigger. In the 12-18 picture from Lotus Ring it reads clearly as a turtle. The complaint of a "tiny green dot" is from further off.

## Other recorded faults
- No rain shelters: harmless. A roof is 28 m away on average, 131 m at most (measured).
- Ferry landings: never tried in the game. Needs a play check, no plan change.
- A melon cart may block a Spirit Jade spot (9628 E, -3159 N): look after the build.
- No jade cutting. **My recommendation: drop the name.**

## Side stories
- `islandBreathes` (3 beats): **in the project.** Its last beat uses the new seat, which only this plan has. Until this land is rebuilt the story cannot be finished.
- `unpaintedBoards`: **ready.** The quay now has 38 deck boards in old paint with four left bare (`build.py -- --set isles`), and the story is typed in `stories-13-16.patch`.
- `touchNose`: **ready to try.** The owner said yes; the wreck (`pearlWreck`) has a dragon figurehead with a bright nose just under the water, and a divers' stage beside it (`build.py -- --set isles`). Typed in `stories-models.patch`. The stage stands in 5 m of water, 21 m from shore: one flies there, unless a boardwalk is laid. Its middle is at about (9521, -3011); see `stories-models.md`.

## Sharing a pack
Nothing stops it: no land border, its own set. Job 11 is decided: `faults/island-breathes.patch` must be in before this land's build.

## Decided by the owner, 2026-12-22
1. The island rises and falls (job 11), in this build: **yes**. Written: `faults/island-breathes.patch`.
2. The wreck's stage is reached only by flying **for now**. A boardwalk can be laid later with one line in the plan.

## Hidden finds of its own: made, 2026-12-22
`isleBones`, `isleChest`, `isleUrn` each have their own model, whole and searched. Put in once for all lands before this one is built, as `finds.md` says; without it the old five pieces stay and nothing breaks.

## Unproven
Everything in Unity. Most of all: whether Pearlhaven has enough shops, 20 of its houses that are stretched to fit, and the halt on the north shore, where the ground is steep.
