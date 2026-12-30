# 6 Frostpeak: ready to build, 2026-12-21

> **BUILT 2026-12-22, session 22.** What it is now: `../regions/06-frostpeak.md`, top. The rest of this sheet is the plan as it was before the build; do not follow it again.

Plan: `plans/frostpeak.json` (today's plan, edited). Views: `views/frostpeak.txt`, 38.
**Not built or seen in the game. The dry run was done, with today's code and this plan**, in a private copy. Marks: **seen** = in a picture, **read** = from a report or code, **dry run** = the builder's own layout without Unity, **unproven** = needs the build.
**Checked in the dry run:** whole outlines of all 263 buildings and structures against each other, the roads and the water: 0 overlaps, 0 on a road, only the Bell Under the Ice, which belongs there, in water. Everything set round a place finds room. Every model is in the kit or the house set.
`shared-homes`, `border-country`, `small-fixes` and `stories` are **already in the project** (uncommitted until Ember is done). Do not apply them again. The plan now has its `border` entry and its grove trees.

## Run it, in this order
Lands 6, 7 and 8 are one group with one join and one pack: see `SCHEDULE.md`. The commands below are for this land's share.
**First of all**, once for all lands: the two-line fix to `batch/harness/ready.py` in `SCHEDULE.md`. Without it steps 3 and 4 stop with "not whole in the kit".

From the repo root (Git Bash):
```bash
python art/blender/landhomes/install.py frostpeak
cp unity/out/handover/world-overhaul/prep/views/frostpeak.txt unity/out/handover/batch/views/frostpeak.txt
```
1. **House set.** Copies 41 models and `steamKit_homesFrost.png` into `art/models/steam/kit/`, `homesFrost.json` into its `sets/`, and joins `kit.json`. Must print `joined steamKit_homesFrost 41 models`. A set that is not whole is refused and nothing is copied.
2. **Kit export.** Nothing by hand. Frostpeak has 7 bridges, so step 4 rebuilds today's kit in Blender by itself, 4 to 8 minutes. None of its models was redrawn.

From `unity/out/handover`:
```bash
python batch/spans.py work frostpeak --force
mkdir -p ../overhaul/x-frostpeak && cp batch/run-now/unity/out/frostpeak.json ../overhaul/x-frostpeak/dry0.json
cp world-overhaul/prep/plans/frostpeak.json ../../AscendantDaoSteam/Assets/World/Regions/frostpeak.json
python batch/spans.py work frostpeak --force
```
3. **Two dry runs**, today's plan and the new one, about 1 GB each. The second must say:
   - `a gate over` 10 times (was 6), 7 bridges, 85 fenced yards, 57 fields, 22 farmsteads.
   - Five lines `the shrine on the road to ...`, and `waysideShrine: 5`.
   - `hmFrostBarn: 7`, `hmFrostShed: 18`, `thatched, log and stone houses: 111`. Shop fronts: Frostmarch 4, Coldforge 1, the rest 0.
   - Kept places: 5 fish, 9 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 15 meeting, 5 ore, 5 seat, 3 secret, 12 shelter, 10 wood: the same counts.
   - 23 of the 75 move: 5 wood and herb spots, 6 clearings, 8 shelters, the seat under the bell (16 m), and the three plots for sale (13, 127 and 265 m). Landmarks, secrets, the king, the den and the hunts stay.
   - A step 0.05 m too high is left at 3987 E, 3023 N: the same as today.
4. **Before, build, after**, for the group:
```bash
python batch/chain.py before frostpeak,kunlun,mirageSands
```
Then the text of `batch/chain/unity-frostpeak-kunlun-mirageSands.cs` as ONE `execute_code` call (codedom, safety_checks false), and straight after, in the background:
```bash
python batch/chain.py after frostpeak,kunlun,mirageSands
```
5. **Folk, hunts, den, caves**, with Unity idle: `bash unity/out/overhaul/base8/run.sh <run name>` from the repo root. Then the stories: `python stories/story-check.py <run name> frostpeak` from `unity/out/handover`.

## Checks
| Check | Last build | Must hold now |
| --- | --- | --- |
| village | 105 people, 1 walks into something, 1 over 30 cm off the ground, 0 with no way home | no more than that |
| way | 10 people touch goods barrels | fewer |
| place | 168 ways, 0 cut short | 0 cut short, with 5 more places |
| road | 162 ways, 0 cut short | 0 cut short |
| camera | 0.1% blocked | under 0.5% |
| border | 386 edges, 0 over 2 cm | the same |
| kept places in the game | 0 wrong of 75 | 0 wrong of 75 |
| walks | - | clear both ways |

## Pictures and what each must show
Look at these before any others. Compare with the old sets named under Faults.

| Views | Must show |
| --- | --- |
| `town-air`, `town-st1`, `town-st2`, `arrive` | slate and snow roofs without brown stains; timber cottages among the town houses; wood and jars between them, no wide blank snow |
| `pine-…`, `cold-…`, `warm-…` | each village different by its things; no bamboo; snow still lies, dust does not show through in brown patches |
| `melt-st1`, `melt-st2` | cold thin turf and pines. **Look at the roofs:** snow on them over green ground would be wrong |
| `b-azure`, `-soul`, `-dust`, `-kunlun`, `-cloud` and their `-back` | a red snow gate square over the road; the shrine halt near it, off the road; trees and stones, no lawn. At Kunlun the halt stands only 16 m from the gate: not crowded |
| `bell`, `bellHall`, `terraceW`, `terraceE` | lanterns and banners on the ground, none in the air; the hall seen past the house before it |
| `pagoda`, `pavilionW`, `pavilionFalls`, `iceWalk` | open view, no pine in front |
| `sage`, `splitPine`, `stele`, `iceCave` | stones, bench and dead trees round each |
| `springWarm`, `springPine`, `springLow` | water seen from the path, a path that reaches it |
| `wide` | no pink anywhere |

## Faults
Pictures: `batch-thousandIsles-…-frostpeak-views-frostpeak/frostpeak--sheet0..3.jpg`, 2026-12-18 08:12. The report they go with is 06:02 the same day. They may be older than the current build: take the `before` set first and strike out what is gone.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| town, bellHall, street | roofs mottled white and rust brown, like stains | roof tiles turned from brown to slate, so snow lies on grey. **Unproven** |
| town, street | white plaster houses, though the land's own note asks for warm timber; wide blank snow, no yards | cottages from `homesFrost`, plaster turned to warm clay, dust 0.4, wood and jars between the houses |
| pinewatch, coldforge, warmwater | one or two house kinds, evenly set, nothing between | `homesFrost`, each with its own things |
| snowmelt | green village of ochre thatch; nothing says Frostpeak | `homesFrost`, cold thin turf, pines |
| coldforge, bellHall, snowmelt | bamboo in the snow | planted bamboo off |
| arrive, frozenSage, longestBridge, all border views | pink blossom in and beside the snow | no blossom; pines and dead trees |
| street, arrive | a green banyan and broad-leaf trees in snow | swapped for pines |
| to-azure, -soul, -redDust, -kunlun, -cloudpiercer | nothing marks a border | a red snow gate and a shrine halt on all five roads |
| `overhaul/v1/land2/b-frost.png` (21 Dec 08:48, from Red Dust's side) | green lawn and a brown road, no hint of the mountain | this side gets its own ground, and planting and stones along the road (`border`) |
| to-cloudpiercer | the snow stops in a straight hard edge | **not cured**: the two lands' snow heights meet there. `fade` does not move snow |
| iceDen | a small heap of boulders on open snow | bigger rocks, pines and dead trees round it; still a small model |
| thunderPine, frozenSage | bare ground round both | stones, bench, waystone, lantern, dead trees |
| icePagoda, westTerrace, cliffPavilionWest | a pine right in front, or only pines | cleared 7 to 9 m round. **Unproven**: trees further off can still block |
| westTerrace | jammed against a cliff | **not cured**: the terrace's mound would have to move |
| longestBridge, bellTemple | pine tops; a cliff | stale view points; replaced |

Good, leave alone: the lake and its pavilion, the icefall, the distance, the Blank Stele.

## A room for the bell keepers: made, 2026-12-22
In the plan, place `bellHall`: change `"use": "lecture"` to `"use": "bellHall"` before the dry run. The kit must hold the new rooms first: today's shared kit rebuilt since 2026-12-22 (`grep -c "bellHall" art/models/steam/kit/kit.json` is not 0). Without it the hall opens on its old room and the report says `insides: no room for`. Step 4 rebuilds that kit, so nothing else is needed. Picture: third row of `structures/halls-new.jpg`.

## What the plan changes
- **Towns:** `homesFrost` in all five and on the farms. Frostmarch has `keep: "market"`, so its town houses and shops stay, recoloured: 110 houses from 11 models alone would repeat. To make it all timber, delete that one key.
- **Dust:** 0.4 at Frostmarch, Pinewatch and Warmwater, 0.55 at Coldforge, 0.6 at Snowmelt. From 0.6 fields turn to millet or fallow. The three snow towns keep their ploughed fields; raise them to 0.6 if those still look wrong.
- **Ground patches, four, all below the snow:** the foot of the Red Dust climb, the Kunlun side, the Foothills side, Snowmelt.
- **Gates:** five at the borders, 85 to 130 m in. The Cloudpiercer one moved out from 5480, 2768. The inner gates stay.
- **Halts:** `haltAzure`, `haltSoul`, `haltDust`, `haltKunlun`, `haltCloud`: a wayside shrine, tent, hitching rail, waystone, bench, water. Last in the list. No prop that brings a person.
- **Wayside:** `"dry"`: stones, dead trees, benches, waystones, no flowers. Its red maple becomes a pine through the swap list.
- **Dressing:** 12 lone places, the three springs included. The plum by the Frozen Sage is now a dead tree. If the owner wants one winter plum there, take `plumBlossom` out of the swap list; other planted plums come back too.

## Paths and people
- Seven places have a gentler `grade`. Dry run: west terrace 30 to 26%, east terrace 28 to 23%, west pavilion 29 to 25%, icefall pavilion 32 to 28%, Thunder-Split Pine 35 to 33%, ice cave 39 to 36%.
- **The bell's path stays 122 m at 45%, and the Blank Stele's 31%.** I tried a gentler grade: the bell gained 3 points and pushed its keepers' hall 27 m away and that hall's path to 24%; the stele got worse (41%). Taken out again. A real cure is stairs, which is code. The official way up to the bell (312 m, 22%) is fine.
- Lake walk (37%, 38 m) is not a planned path; the plan cannot change it.
- Ten people brush goods barrels in Frostmarch (152 at 4070 E, 2857 N; 157 at 4096 E, 2813 N). Session 15's wider gap may have cured it. Check one of them in the editor before blaming a rule.
- Step 0.05 m too high at 3987 E, 3023 N: small, and unchanged.
- Monks stand 27 m from the bell; the bell keepers' hall cannot be entered. **Not in the plan**: both are code.

## Side stories
- **Ready:** `sagesBreath`. `bellRingsOnce`: ready if the story check finds the Bell Under the Ice. It is come to from the shore 64 m off (dry run), the finding was cured in code since, not checked by me.
- **Owner's yes needed:** the bells chain (C2). My recommendation: yes, after the single stories.
- **Owner's open question 4:** may the player strike the Bell of Frostpeak? My recommendation: yes, with no reward.

## Hidden finds of its own: made, 2026-12-22
`frostCairn`, `frostHollow`, `frostUrn` each have their own model, whole and searched. Put in once for all lands before this one is built, as `finds.md` says; without it the old five pieces stay and nothing breaks.

## Unproven
Everything in Unity. Most of all: slate roofs curing the stains, snowy roofs over Snowmelt's green (it lies at 48 m, snow at 72), dust under snow, and how thick the border planting looks: the dry run has no plants.
