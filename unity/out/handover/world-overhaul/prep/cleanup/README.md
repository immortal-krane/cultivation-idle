# Clean-up of lands 1 to 4: ready to apply, build and check

**All of it is in the project, built and checked since 2026-12-22 (`67836a68`). Do not apply it again.** `fade` ended at 100 in all four.

Written 2026-12-21, about 23:00, on paper. The items are in `../cleanup-1-4.md`.
Start only when Ember Wastes is finished and committed, and Unity is idle.

| File | What |
| --- | --- |
| `plans-1-4.patch` | every "Yes" row that is a plan change: `border` in the four plans, Reedmoor's mud and ground patch, Red Dust's two patches |
| `people.patch` | three walk faults from the "Rides along" rows (`FoothillsPeople.cs`, `FoothillsWays.cs`) |
| `yard-earth.patch` | Willowmere's rim yards worn to earth (`FoothillsVillages.cs` and one plan key). Optional |
| `cmp.py`, `base/` | compares a new dry run with the one each land was last built from. `base/` was saved before the next dry run overwrites it; it is on this PC only |
| `views.txt` | the picture points |
| `after.sh` | all checks of the packaged game, one at a time |

**Fixes A and B are already in the working files**: `small-fixes.patch` has both (the fisherman in `FoothillsPlaces.cs`, `FellRoads()` in
`FoothillsGarden.cs`). They are not written again here. The shop keepers (`FoothillsVillagePeople.cs`) are in too.

**The `woods.*` step is empty.** `small-fixes.md` has no `grove`, `lone` or `bare` line for any of these four lands (its lines are for lands 5 to 12).
So Willowmere builds without them, as asked. Red Dust and Blackwind still put willows in low groves and a banyan alone in the open; no replacement has been chosen.

## How the values were chosen
All are starting values from the plans, the pictures and a count on paper. None has been tried.

| Land | Value | Why |
| --- | --- | --- |
| all | `border`, as in `../border-country.md` | `thick` 1 gives about 150 to 260 groups a land. More where the ground was barest (Red Dust 1.3), less where it is farmland (Willowmere 0.8). Stones toward the dry lands, reeds in the marsh |
| all | `fade` 100 to 160 | wider where the colours differ most. Ember was given **90** by its own session, not the 140 suggested. Look at Ember's border pictures first: if 90 looks right there, use 90 to 100 here too |
| Blackwind | Reedmoor `mud` 0.5 | less than the 0.62 of Rushlight and Cinnabar Ford: it is the larger, trading town |
| Blackwind | Reedmoor's ground patch | Rushlight's colours and blades. `half` 150 x 140 covers its radius of 66 m and the mud's 44 m beyond, since a patch is full only to about two thirds of its size. No `reeds` or `mix`, so its trees stay |
| Red Dust | the two green patches | halfway from their green to the land's own a27c4e; blades down to 0.6 and 0.65 (the land has 0.45); `roundLeaf` 3 to 1 |
| Willowmere | `yardEarth` 0.6 | about half of a yard bare, most along the house |

`fade` and colours can be changed later with a join and a pack. `thick`, `mud`, `blades`, tree shares and `yardEarth` need the land rebuilt.

## The "Rides along" rows
| Row | Verdict |
| --- | --- |
| Red Dust 3, porter and barrels | **Cause found in the code, in `people.patch`.** The porter works in the city, where `Working()` puts a lifter 0.95 m from the pile. The earlier fix was in `YardWork()`, which skips cities, so it never reached this one. The barrels reach 0.75 m, so the porter starts inside their 0.27 m of room, and `StepRound` then leaves that pile out of the way home. Now 1.04 m, still on the shop's walk (1.7 m deep) |
| Azure 5, five sect people and a lantern | **Cause found, in `people.patch`.** `Travellers()` lays their walk 0.7 m from the middle of the sect road and never looks at what stands there; the lantern is 1.3 m from it. Their walk now goes through `StepRound`, as ways home do |
| Azure 5, the washerwoman and the porter | Left. The porter's stand is already further out in newer code; the washerwoman's cause is not found |
| Azure 6, a porter 1 m off the ground (194 E 60 S) | **Likely cause, in `people.patch`.** A lifter gets the pile's height, and the dry run shows the bank there changing by about 1 m within 1 m. Now the other side of the pile, or the ground |
| Azure 6, the other two off the ground, two who walk into something | Left. 0.31 and 0.32 m, just over the check's 0.30; no cause found for the walkers |
| Azure 7, three with no way home | Left: newer code already takes such sitters out. Read the `homes:` line, not the village check |
| Azure 2, the landing's step | Left. The bank there drops about 0.5 m at the water's edge; needs measuring in the editor if the place check still names it |
| Willowmere 4, porter into the boarding house | Left: the rule that keeps lifters 0.95 m from a building (12-21) is newer than Willowmere's build (12-20) |
| Willowmere 4, townswoman at Reed Landing | Left, cause not found |
| Willowmere 2, rim yards | `yard-earth.patch`. Paint and blades only, no dice. That these are `plots` yards is read from the code and the picture |

The three causes in `people.patch` come from reading the code and the dry grids, not from watching those people. A cause named that way was wrong once
for this same porter and cost a rebuild, so after Red Dust and Azure are built look at those people in the check before trusting it.

`people.patch` throws no extra dice itself, but a lifter who stands elsewhere can turn away the next person placed near, and those after may then be dealt
afresh. No building, plant, seat or kept place can move. It changes shared code, so later lands get it too.

## The run
Commands are for Git Bash, from `C:/Users/keife/Project/cultivation-idle`. In PowerShell put quotes round the list of lands. Each step only if the one before it is right.

**1. Before** (Ember's finished pack still in place, no build running): the same pictures, to compare with.
```
P=C:/Users/keife/Project/cultivation-idle/unity/out/handover/world-overhaul/prep/cleanup
bash unity/out/handover/game.sh overhaul/x1/before -savecheck views -views $P/views.txt
```
Look at Ember's own border pictures and settle `fade`.

**2. Apply**, then let Unity compile and read the console.
```
git apply --check $P/plans-1-4.patch $P/people.patch $P/yard-earth.patch
git apply $P/plans-1-4.patch $P/people.patch $P/yard-earth.patch
```
Leave out `yard-earth.patch` if Willowmere should stay as it is; the other two do not need it.

**3. Dry runs** (1 to 2 minutes a land, no Unity work; memory should be free):
```
cd unity/out/handover
python batch/spans.py work redDust blackwindMarsh azureFoothills willowmere
python world-overhaul/prep/cleanup/cmp.py redDust blackwindMarsh azureFoothills willowmere
```
Hold: `kept`, `places`, `bridges`, `gates`, `spans` and `edges` all "same". If something moved, stop and read the report lines under it: Azure has had no
rebuild since 12-19, so all shared code since then arrives at once. A dry run has no plants, props or people, so it shows nothing of the borders, mud or walks.

**4. The kit and the Unity text** (Blender builds three sets; allow 5 to 10 minutes):
```
python batch/chain.py before redDust,blackwindMarsh,azureFoothills,willowmere
```
Ends with `READY for Unity`. Let Unity import the kit. Four lands go through one join and one pack because they are one batch: the text builds each land in
turn, joins once, checks each land, then packs once.

**5. Build**: run the text of `batch/chain/unity-redDust-blackwindMarsh-azureFoothills-willowmere.cs` as ONE `execute_code` call (codedom, safety_checks false).
It answers "failed" but runs. The log is `batch/log/batch-redDust-blackwindMarsh-azureFoothills-willowmere.txt`. Straight after it, in the background:
```
bash world-overhaul/prep/cleanup/after.sh
```
- About 80 minutes in Unity: 8 to 10 a land, 3 the join, about 3 a land for checks, 27 the pack. Then the game checks.
- The pack follows the checks in the same call. To read the checks first, hold the game lock, which Unity waits for before packing (up to 120 minutes).
  Start this in the background when the join begins, and make the file `go` when the checks are good (read from the scripts, not tried):
  `mkdir -p ../overhaul/x1; rm -f ../overhaul/x1/go; bash ../overhaul/base8/withlock.sh bash -c 'until [ -f out/overhaul/x1/go ]; do sleep 5; done'`
- If Unity dies part way, run the **same text** again: lands built since `before` are kept. Running `before` again would build all four again.
- A land that fails is left out of the world and named `FAILED land`: then the pack is not to be used.

**6. Read the Unity checks** (`unity/out/<land>-…-check.txt`; Azure's have no land name):
| Where | Must show |
| --- | --- |
| border check | 0 with a step over 2 cm |
| all four, place and road | 0 cut short. Before: Azure 1 place (landing), 2 road (Jade Mirror Lake); the others 0 |
| all four, way | Before: Azure 7, Willowmere 0, Blackwind 0, Red Dust 1. Azure's lantern at 560 E 655 N and Red Dust's porter gone |
| all four, village | nobody new walking into something. Before: Cloudrest 2 and 3 off the ground, Willowmere 1, Reed Landing 1, the rest 0 |
| reports | "The border country: ..." with groups for each neighbour; Azure "trees felled for the plan's own paths"; the landing by the east gate **5 people** in Azure and in Willowmere (was 4); Reedmoor's mud line; "Willowmere's yards: ..." |
| reports, `homes:` | people with no way home. Before: Azure 3, the others 0 |

**7. The game checks** are what `after.sh` runs: kept places of the four lands, 20 walks (over the borders and through three towns), the pictures, folk,
hunts, den, caves, Azure's views, and the stories of lands 1 to 5. A surprising FAIL is run again alone once before it is believed.

**8. The pictures** are in `unity/out/overhaul/x1/land`; lay them beside `x1/before`.
| Pictures | Must show |
| --- | --- |
| `x-A-B` (32: each border road from both sides) | trees, scrub or stones beside the road, none on it; the colour turning slowly. The far side of Ember, Frostpeak, Soul Valley, the Fens and the Battlefield is dressed only if that land has the key |
| `xa-…` (6, from the air) | no ruled colour line; Red Dust's two green roads dry, not lawn |
| `reed-…` | Reedmoor on mud and rough grass, like Rushlight; quay and market still clear |
| `land-azure`, `land-azure-s`, `land-willow`, `land-willow-air` | **a fisherman standing at the end of the planks**, not in the air. The count is not enough |
| `kiln-shop`, `cinn-shop`, `salt-shop` | somebody behind each counter |
| `jade-path` | no bamboo in the path |
| `sect-lantern`, `dust-porter` | the lantern still there; the porter on the shop's walk beside the barrels, not in them. New points, so they may need aiming |
| `t-edge2`, `t-air` | worn earth in the fenced yards, with tufts; the town not turned brown |

Contact sheet: `cd unity/out/overhaul; node t1/sheet.cjs x1/land x1/borders.jpg 4 x-dust-azure x-azure-dust ...`

**9. Commit** the four plans, the three scripts, the kit files and built lands this run changed, by name.

## Checked, and not
- Checked 2026-12-21 at about 22:50, on the working files as they were then: the three patches pass `git apply --check` together, and go on one after another
  in a copy; the four plans parse; that copy compiles with Unity's own compiler, 0 errors, and the same 24 and 8 warnings as without them.
- `cmp.py` ran on the bases alone, `after.sh` only through a syntax check, `chain.py` and `spans.py` were read, not run (only the list of walks was worked out).
- If Ember's session edits one of these files later, run the `--check` again.
- Not known: how any of it looks, the frame time at the borders, and whether the three walk faults are really gone.
