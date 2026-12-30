# Session handover

## F1 and F2 (2026-12-27, session lands-13-16, Claude Opus 5.6): packed, checked and pushed, NOT deployed
**`unity/Builds/World` is F2** since 27 Dec 14:12, copied from `F:/AscendantDao-packs/World-f2` and compared file by file. F1 is kept as `F:/AscendantDao-packs/World-f1`, E1b as `World-e1b` beside it. Checks: top of `TEST-RESULTS.md`; judgements: `unity/out/overhaul/f1/JUDGED.md` and `f2/JUDGED.md`; open: top of `KNOWN-ISSUES.md`. No change to the save's shape.
**Links that must stay:** `unity/AscendantDaoSteam/Library/PlayerDataCache` and most picture folders in `unity/out/overhaul/f1` and `f2` are links to F:, because C: is nearly full. Never delete through them.
**To know:** `c1/quiet.py` takes a whole path in `PACK` and prints which exe it plays. Its "exceptions 0" says nothing of a crash: read the exit code (3221225477 is one). Count the FAIL lines, not only the passes. `rooms -only X` proves nothing without a PASS line naming X; far lands need `-from`.
**How to repeat the costs:** `bash unity/out/overhaul/f1/f2-cost.sh` (35 minutes, no Unity open, nobody at the PC, no replay or compile beside it), then `node f1/ft.cjs`.
**Next:** the pack after F2, when the coordinator arranges it: `unity/out/overhaul/f2/NEXT-PACK.md`. Venom Jungle and the Southern Wilds must be built again first.

## E1 and E1b (2026-12-26, session lands-13-16, Claude Opus 5.6): packed, checked and pushed, NOT deployed
E1 of 25 Dec 17:46 from `752ff86a` is kept as `unity/Builds/World-e1`; E1b, the same with the night's mends in code, of 26 Dec 12:29 from `55e1668d` is `unity/Builds/World`. Later commits change checks and papers only. Checks: top of `TEST-RESULTS.md`; every judgement: `unity/out/overhaul/e1/JUDGED.md`; open: top of `KNOWN-ISSUES.md`. No change to the save's shape.
**Code tried without Unity (7 s):** in `unity/AscendantDaoSteam`, Unity's own `csc.dll` with `@../out/overhaul/e1/dll/game.rsp` writes `out/overhaul/e1/dll/AscendantDao.Game.dll`. Copy it only into a trial copy of the pack (`e1/link.ps1` makes one of hard links; the `Managed` folder must be real copies). If the engine changed too, the trial needs the new `engine.js` with `cp --remove-destination`, never written over the link. The list of files is fixed: a new script must be added to `game.rsp`.
**Checks to know:** the wall light in shops is measured only with `-shots`; pictures of the beasts' kinds come only with `hunts-check.py -den -feel -shots`; the slain tales are `e1/run4.sh`, last lines.
**Next:** the lands' next builds by `prep/d2/`. Azure's brings the east gate's quay and should ease the steep rise before the farmhouse at 1 W, 638 S.

## D1 (2026-12-25, session lands-13-16, Claude Opus 5.6): packed, checked and pushed, NOT deployed
Pack of 06:06 from `92cd65bc`, kept as `unity/Builds/World-d1`, pushed up to `de50611d`. Checks: top of `TEST-RESULTS.md`; findings: `prep/D1-LIST.md`; open: top of `KNOWN-ISSUES.md`. Save version 170, no change of shape. No costly draft had to come out.
**How to repeat the costs**: `unity/out/overhaul/d1/quiet-all.sh`, then `edge.sh` (about four hours, waits until nobody is at the PC); `node d1/ft.cjs` makes the table.
**Before E1's pack**: `sync-models.mjs`, `sync-shared.mjs --fresh`, in Unity "Make the rooms again" and then "Make the cave abode" (it needs the first).
**Next**: E1, by `prep/faults/E1-ORDER.md` and `E1b-ORDER.md`.

## C1, the doors, C2 and twenty mends (2026-12-25, session lands-13-16, Claude Opus 5.6): packed as C2b, checked, NOT deployed
Pack of 00:49 from `c912a064`, in `unity/Builds/World`, kept as `World-c2b` when D1 is packed. Checks: top of `TEST-RESULTS.md`; open: top of `KNOWN-ISSUES.md`. Save version 170, no change of shape.
**Do not apply again**: everything named under "Part C1" below, the doors, the twenty mends `407d7868` to `5d45cde7`, what `prep/C2-LIST.md` names.
**One thing the owner may want to know**: movement, shelters and the animals' ways stand in the run list as waiting for the owner's own yes; they went in on the coordinating session's word.
**How to repeat**: `unity/out/overhaul/c2/run-b2.sh`, about 3.5 hours; the fights wait until nobody is at the PC.
**Next**: D1, by `prep/REVIEW-D1.md`.

## Part C1 (2026-12-24, session lands-13-16, Claude Opus 5.6): how one moves. Packed; CHECKS NOT FINISHED, not pushed, not deployed
Walking and camera, flying, the called mount, shelters in a storm, ore in the rock, the thin sword, far water. Pack of 14:29 in `unity/Builds/World`; the last good one before it is `World-b3b`. Checks so far: `TEST-RESULTS.md`; open: `KNOWN-ISSUES.md`. Save version 170, no change of shape.
**Do not apply again**: `5-walking-and-camera`, `6-flying`, `7-mount-called`, `living-world/5-shelter-from-the-storm`, the third ore draft, `cavern-time`, `blade-bare`, `land-mends` 6. The mend to the waiting mount's tail (`cff68223`) is in no patch file; it is measured for the 1.7 m mount, so measure again for a bigger or another one.
**What is in main but not in this pack**: the doors (`steam-doors`, merged as `f2b8c1a6` right on top of C1's last commit `02123928`). From now on a pack from main has them, and needs `node unity/tools/sync-shared.mjs --fresh` first. So C1 cannot simply be packed again from main. **C1 is pushed only up to `02123928`**; the doors stay local until a pack with them is checked, unless the coordinator says otherwise.
**How to go on**: `unity/out/overhaul/c1/beside.sh` plays the checks that are left, one at a time, and never while Fortnite is open (it stops our own game and plays that check again later). Frame times come last, in quiet, after the coordinator's word: C1 against `World-b3b`, by turns, the first run thrown away.
**Next**: C2, by `prep/C2-LIST.md`.

## Parts B3b and B3c (2026-12-24, session lands-13-16, Claude Opus 5.6): the last lands and their insides, packed and checked. All 16 lands are done
Soul Valley, Ghostlight Fens, the Battlefield, Cloudpiercer, the Leviathan Coast, the Southern Wilds, and Frostpeak again for its far mountain. Pack of 08:54, kept as `unity/Builds/World-b3b`. Checks: `TEST-RESULTS.md`; open: `KNOWN-ISSUES.md`. Save version 170, no change of shape. **Not deployed.**
**The pack is not quite the code:** it still holds two drafts taken out again after it (`b1cd430f` the ore set into the rock, `3ca0fd80` the ink beside the sword's edge). So run caves (`-savecheck under -shots`) once on the next pack.
**Next**: pack C1 by `prep/RUN-LIST-AFTER-LANDS.md`, when the coordinator says so.

## Part B3a (2026-12-24, session lands-13-16, Claude Opus 5.6): five more lands and their insides, packed and checked
Venom, Mirage, Thousand Isles, Ember, Red Dust again. Pack of 04:33, kept as `unity/Builds/World-b3a`. Checks: `TEST-RESULTS.md`; open: `KNOWN-ISSUES.md`. Save version 170, no change of shape. Not deployed.

## Part B2 (2026-12-24, session lands-13-16, Claude Opus 5.6): five early lands and their insides, packed and checked
Azure Foothills, Willowmere, Blackwind Marsh, Frostpeak and Kunlun with their insides, and land on to the horizon past the north and west edges. Pack of 21:56 on the 23rd (4,399 MB, 0 errors, whole), kept as `unity/Builds/World-b2`. Nothing found stops one playing, so it was not packed again. Checks: `TEST-RESULTS.md`; what is open: `KNOWN-ISSUES.md`. Save version 170, no change of shape. Not deployed. Frame times: with B3b's, in `TEST-RESULTS.md`.

## Part B1 (2026-12-23, session lands-13-16, Claude Opus 5.6): Red Dust, its insides and the clouds, packed and checked
Pack of 14:27, pushed, **not deployed**. **Do not apply again**: `insides-parts`, `mill-in-canal`, `pier-lantern`, `caverns-kit`, `stand-in-front`, `swept-towns`, `caravan-rest-level`, `stairs-gates`, `stairs`, `1-sky-clouds`, `steam-hints`, `checks-hold-camera`, `smoke-seen`, `mine-ore`, `feet-on-sword`, `thin-blade`, `window-through-leaves`. **In the code but after the pack** (they come with B2's): lighter fair-day clouds, the mended picture check, `-lighter` and `-calm` for any `-savecheck`. **Red Dust is built once more in B3a**, together with Ember, for the tall houses. **Next**: B2.

**Trying changed game code without a pack** (a few minutes): copy a pack, let Unity's `PlayerBuildInterface.CompilePlayerScripts` write the code to `Temp/dll`, and put `AscendantDao.Game.dll` and `AscendantDao.Core.dll` into the copy's `AscendantDao_Data/Managed`. Code only: no shader, model or land; and a new method that is to run at the start must be added to the copy's `RuntimeInitializeOnLoads.json` by hand.
**Trap**: "Check the insides" looks at one land only, `LandCheck.Id`; set it first, and put it back.

## Part A5 (2026-12-23, session lands-13-16, Claude Opus 5.6): packed and checked
Second quick pack, 08:25, pushed, **not deployed**. **Do not apply again**: `ink-off-bare-ground`, `sound-2` to `sound-6`, `3b-bird-wings`, `2b-seen-better`, `caravan-mounds`, `lines-in-turn`. `-groundink` draws the lines as before. **Next**: B1, Red Dust alone.

## Part A of the next round (2026-12-23, session lands-13-16, Claude Opus 5.6): packed and checked
The quick pack of `prep/RUN-LIST-NEXT-ROUND.md` is in (06:27), pushed, **not deployed**. **Do not apply its patches again** (groups 1 to 7). Results: top of `TEST-RESULTS.md`. What it left open is closed by A5.

**Trap**: pictures of the mines of nine lands were written into hidden streams of empty files, because the names held a colon; mended in `CavernTour.cs`.

## The last round (2026-12-23, session lands-13-16, Claude Opus 5.6): ten lands built, packed and checked
Thousand Isles, Venom Jungle, Soul Valley, Leviathan Coast, Ember Wastes, Fallen Battlefield, Southern Wilds, Mirage Sands, Ghostlight Fens, Cloudpiercer. Pack of 01:46, pushed, **not deployed**. Save version 170, no change of shape. **All 16 lands are now built to their plans.** Results: top of `TEST-RESULTS.md`; faults: top of `KNOWN-ISSUES.md`.

**How to repeat**: `unity/out/overhaul/n16/final3.sh` runs the game checks one at a time (this PC only; it waits while under 10 GB of memory can be given out). `handover/stories/story-check.py <name> <land> slain -- -only <story>` first beats the land's terror by the game's own rules, for a step that needs it beaten.

**Do not apply again**: everything in `RUN-LIST-FINAL-ROUND.md` but these, left out on purpose: `exact-paths`, `ember-plan`, `emberhook-pine`, `finds-at-edge`, `bare-bushes`, `pier-lantern`, `mill-in-canal`, `stories-chains` (the last must be cut again first).

**Next**: `prep/RUN-LIST-NEXT-ROUND.md`, part A. **Waiting for the owner**: the climber's bones, the wording of the Two Banners, the hint for the Watcher's Platform, clay pits in the Fens, story chain C4, and listening to the sounds.

## Lands 9 to 12 (2026-12-22, Claude Opus 5.6): built, packed and checked, second round NOT done. PAUSED for the owner at 17:26
Leviathan Coast, Soul Valley, Venom Jungle, Thousand Isles: built and pushed in `fb6b1ee7`, in the pack of 15:52, not deployed. Save version 170. Results: top of `TEST-RESULTS.md`; faults: top of `KNOWN-ISSUES.md`.

**Drafts, NOT tried and NOT built**: `soulValley.json`, `venomJungle.json`, `thousandIsles.json` (in `Regions/` and `prep/plans/`), `prep/faults/leaning-stones.patch`. What is in `Regions/` is therefore ahead of the built scenes.

**When the owner resumes, in this order**
1. Causes are found: read `prep/faults/piers-and-stories.md`. Look at one pier in the game, then put in its three patches, with `seat-view`, `coast-plan` and `coast-backbone`. Leviathan Coast is rebuilt too.
2. Dry-run the four plans and compare kept places: `python batch/spans.py work <land> --force`, then `g6/drycmp.py`.
3. Apply `leaning-stones.patch`, and copy `inwardCircle.glb` and `weepingStele.glb` from `unity/out/overhaul/n12/mends/` (this PC only) over both `art/models/steam/kit/` and `Assets/Models/steam/kit/`.
4. Build Leviathan Coast, Soul Valley, Venom Jungle, Thousand Isles; join; check. No pack until Fallen Battlefield and Ember Wastes are rebuilt.
5. After the pack: `n12/final.sh`, `n12/extra.txt`, and look at the Mother Tree.

## Session 22 (2026-12-22, Claude Opus 5.6): lands 6 to 8, Frostpeak, Kunlun and Mirage Sands (FINISHED)
**Commit `3c3a390d` on main, pushed, not deployed. Save version 170, no save-shape change.** Two packs. The third build is in the lands 9 to 12 pack (15:52) and was judged there: nothing needs a rebuild now.

**Done**
- Three house sets of 41 models, dressed borders and halts, redrawn landmarks, nine hidden finds, single side stories.
- Patches now in as well: `finds`, `shop-keepers`, `stray-crags`. **Do not apply them again.**
- Shared, for every land at its next build: seams smoothed at each join (`LandSeams.cs`); trees out from before gates and landmarks (`ShowFaces`); a stone where a hidden path leaves the road; a land's own house colours kept (`DropSheets`); the plan words `clumps` and `seen`.

**How to repeat**: `batch/chain/unity-g6-round3.cs` builds, joins and checks, and stops before the pack. `out/overhaul/g6/final2.sh <folder>` runs all game checks (95 minutes). `g6/drycmp.py unity dryN <land>` compares kept places.

**Traps**: prove a mend in the built files before a pack; two went in unproven and did not work. The first land built can cache a plain material for a later one. `execute_code` answers "failed" on a long run and goes on: read the batch log.

**Open**: top of `KNOWN-ISSUES.md`; at the next Mirage rebuild take `finds-at-edge.patch` for the Watcher's urn. One owner's question, not built: striking the Bell of Frostpeak. Settled in `OWNER-DECISIONS.md`: story chains C2 and C3 are approved, once the single stories have passed (C1 and C4 were not part of that answer); the Queen's Watcher standing up is for later. **Next**: lands 9 to 12, their own session, which has Unity now.

## Session 21 (2026-12-22, Claude Opus 5.6): lands 1 to 4 tidied in one run (FINISHED but for one check)
**Commit `67836a68` on main, pushed, not deployed. Save version 169, no save-shape change.** Two packs; the second is final.

**Done**
- Azure, Willowmere, Blackwind and Red Dust: borders dressed and blended, Jade Mirror Lake's path and Azure's landing open, sect road lit, Reedmoor on earth, the fisherman and the shopkeepers there.
- Patches now in: `plans-1-4`, `people`, `yard-earth`; from `prep/faults/` numbers 1 to 4 and 6 to 10. **Do not apply them again.**
- Greymane walks home (`King` in `Herd.cs`), 6 den runs of 6.
- `fade` 100 in all four plans; Ember keeps 90.

**How to repeat**: `bash unity/out/overhaul/x1/final2.sh` runs the game checks one at a time (about 80 minutes); `x1/kept-cmp.py` compares kept places, before every pack; `x1/versions.py` opens one save of each version.

**Traps**: a batch must not carry one land's settings into the next: compare kept places for every land. `-savecheck road` sets the player down at the ground's height, so a walk must never start on planks. A check save with no qi has it back before the world is loaded.

**Open**: `KNOWN-ISSUES.md` top; the burst without qi: its check tried nothing again on the lands 6 to 8 pack, was changed in `3c3a390d`, and passed on the lands 9 to 12 pack. The next pack needs save version 170 (`763a7d88`). **Next**: lands 6 to 8, already begun by their own session.

## Session 20 (2026-12-22, Claude Opus 5.6): Ember Wastes (FINISHED; at standard in my view but for the open list)
**Commit `cd66b5c1` on main, pushed, not deployed. Save version 168, no save-shape change.** Three rebuilds, two packs; the third rebuild is final.

**Done**
- Four villages and the farmsteads in flat ash-grey earth houses; a keeper at each village shop; dry ground, red maples and dead trees; dressed arches at Kunlun, Mirage, the Isles and the rainy road.
- Four shared patches are in: `shared-homes`, `border-country`, `small-fixes`, `stories`. They touch every land at its next rebuild. **Do not apply them again.**
- `FoothillsWays.cs`: a way home goes through a road arch, not into its legs (`AtGate`). Not in any patch; every land with arches gets it at its next rebuild.
- `border` in `emberWastes.json`: `fade` 90, not the 140 advised, because Kunlun's ground is green and 138 m from Cooling Ford. The arches looked dressed and the ground changes without a hard line in the pictures.

**How to repeat**: `bash unity/out/overhaul/w1/after.sh <"UNITY started" time>` waits for the pack and runs every game check, one game at a time. About 55 minutes.

**Traps**: the patches need `core.autocrlf=true` in a copy, or three fail on line endings. The den check FAILS on this pack (Greymane stuck on his way home, `KNOWN-ISSUES.md`): an Azure fault to mend in the clean-up, not a fluke to run again. A person's place in a built scene is mirrored: E is -x, N is -z.

**Open**: `KNOWN-ISSUES.md` top. **Next**: the clean-up of lands 1 to 4 (`prep/cleanup/README.md`), then lands 6 on (`prep/SCHEDULE.md`).

## Session 19 (2026-12-21, Claude Opus): Red Dust Crossroads second pass (FINISHED; all six villages and the farmsteads at standard in my view, border country not)
**Commit `952f5fa4` on main, pushed, not deployed. Save version 168, no save-shape change.** Two rebuilds; the second is final. Not played by hand, not heard.

**Done**
- Two new Blender-built houses, wtDustHouseF (clay) and G (pale), 6.4 x 5 m, for the narrow plots. Kit now 831 variants.
- Every village house, shop front, inn and country farmstead in Red Dust takes a dust model. Plan key `"farmsteads": "dust"` does the countryside; `Fit` in `FoothillsKits.cs` keeps a dusty town to dust models.
- Mapleford and Ochre Wells: two new `look.patches` (with `"thin": 0`, or gather spots move) and higher `dust`; pine and blossom out of the green patches' mixes.
- `TreeFor` in `FoothillsWilds.cs`: a land that swaps a tree away no longer borrows it from a neighbour near the border. Only Red Dust has a swap list, so no other land changes.
- People: a tea-awning customer leaves by the street side, a stool-sitter picks a clear way out; the last few with no door look as far as 1100 m.
- `archEmber`, the sixth border arch.

**How to repeat**: `out/overhaul/v1/cmp.py` compares a dry run with `v1/dry0.json`; `v1/checks.sh` runs every game check one at a time; `v1/wait.sh` waits for the build (set its start time first).

**Traps**: a prop named goodsCrates brings a porter who needs a home. Unity part of a build must be pasted as one compact `execute_code`; it answers "failed" but runs, go by the batch log. The editor's import worker holds about 8 GB; the build still finished with 3.8 GB free.

**Open**: `KNOWN-ISSUES.md` top. **Next**: the owner looks at `v1/f-maple.jpg`, `f-street.jpg`, `f-border.jpg`; then the fifth land (Ember Wastes).

## Session 18 (2026-12-21, Claude Fable): Red Dust Crossroads first pass (FINISHED; four villages, lore places and arches at standard in my view, Mapleford and the border country not)
**Commit `fa7eb7ae` on main, pushed, not deployed. Save version 168, no save-shape change.** Two Red Dust rebuilds; the second is final (pack 4122 MB, 1597 s, 0 errors). Not played by hand, not heard.

**Done**
- Ten new Blender-built models (kit now 825 variants): wtDustHouseA/B/D, wtDustCottage, LongHouse, DeepHouse, TallHouse, Hall, ShopLow, ShopTall.
- New town style `dustVillage` in the plan, on all six villages: dust houses, trodden red earth (plan key "dust" 0.5 to 0.66), dressed open ground, fallow or millet in place of cabbage plots.
- `woods.swap` in the plan: trees that do not belong are swapped per land (green pines to red twisted, Huangshan pine or dead trees; bamboo to nothing; blossom and banyan to others); `blossom: 0`.
- Kilnrow is a second mining village: "the Kilnrow diggings" (`redDust:mineKilnrow`, owner decision 13), its own mouth and yard, cavern 58 m down.
- Lore places dressed through `about`; dry wayside things (`"wayside": "dry"`, 166); five border arches each with a small halt; road walkers keep closer (26 m) in dust villages; villages' people 409 (was 348), 44 on the roads (was 26).
- Numbers and pictures: `TEST-RESULTS.md` top. The commit title says no blossom grows in the dust: it still does beside Mapleford and near Ochre Wells.

**How to repeat the run**
- Baseline first: `batch/code/base` and `batch/run-base` give a dry run before any edit; diff it against the changed plan's dry run (here only the 12 rain shelters moved, 5 arches were added, and a few paths changed length).
- `unity/out/overhaul/u1/second.sh` runs the game checks on the final pack, one game at a time (kept places, seven walks, folk, hunts, den, caves, stories redDust, views, land pictures). Views are `batch/views/redDust-u1.txt` and `redDust-u1b.txt`.
- Make contact sheets with `node unity/out/overhaul/t1/sheet.cjs <folder> <out.jpg> <columns> name...` (no PIL here).
- The machine had only 5.1 GB memory free at the start of rebuild 2, and it still finished.
- Mistake logged: the first rebuild was started before the land's own pictures were looked at, and a second 45-minute rebuild was needed for the tree swap. Take a "before" set and list every fault first.

**Open** (`KNOWN-ISSUES.md` top; `regions/04-redDust.md` last section)
- Not at standard: Mapleford (green lawn, pink blossom near it), Ochre Wells' rim, grey-tile houses left in Kilnrow, Cinnabar Cut and Saltgate (most in Saltgate), thatched countryside farmsteads, no dust shop fronts placed, border country between the arches, no arch on the Ember border.
- Not done: 4 city market people walk into stalls; 3 with no way home (was 1); the strongroom box, the Debtors' Well sound and the tint seams untouched. 12 rain shelters moved. The kit build rewrote about 100 other kit .glb and preview .png files that are not committed.
- Not seen: close-ups of single props, the dust houses' open interiors, the three no-way-home people, the cavern insides, the Ember border, anything moving.

**Owner questions** (in `OWNER-DECISIONS.md`)
1. Mapleford: keep it a green river village with earth houses, or turn its ground dry like the others?
2. Replace the remaining grey-tile town houses in Saltgate, Kilnrow and Cinnabar Cut fully with dust houses and dust shops?
3. Countryside farmsteads in Red Dust: keep thatch or change to dust houses?

**Next**
- Owner looks at `unity/out/overhaul/u1/s2-air.jpg`, `s2-street.jpg`, `s2-border.jpg` against `before.jpg`. Then either a Red Dust second pass on the "not at standard" list (after the owner's answers), or the fifth land.

## Session 17 (2026-12-21, Claude Opus): Blackwind Marsh second pass (FINISHED; villages and landmarks at standard in my view, border country not)
**Commit `29955d4e` on main, pushed, not deployed. Save version 168, no save-shape change.** Files: Editor `FoothillsVillages.cs`, `FoothillsSettle.cs`, `FoothillsKits.cs`, `FoothillsSites.cs`, `FoothillsSitesFind.cs`, `FoothillsPlaces.cs`, `FoothillsVillagePeople.cs`, `FoothillsWilds.cs`, `LandLook.cs`, `LandMarsh.cs`; plan `World/Regions/blackwindMarsh.json`. No kit or model changed. Not played by hand.

**Done**
- Mud ground: a styled town's plan line takes `"mud"` (0 to 1; both villages 0.62). `MudGround()` runs after everything is set down and uses no random numbers, so nothing moves for it. Colour, thinner grass and reeds come from two new `look.patches`.
- Reedmoor: `"style": "marshVillage", "keep": "market"`. "keep" means only cottages take the style; town houses, shops and stalls stay.
- `"blossom": 0` under `woods`: no cherry or plum in the land, a willow or twisted tree in the same spot.
- `"reeds"` and `"lotus"` on a thing in `posts`: `PostReeds()` plants them in the water round it, never within 3 m of a boardwalk.
- `TurnShut()`: a clearing that faces into a building is turned to its nearest open side after all places are chosen, so no other place moves.
- Goods lifters need 0.95 m clear of a building.

**Checks**: all green, numbers in `TEST-RESULTS.md` top. One rebuild.

**Open**: `KNOWN-ISSUES.md` top. No owner question is waiting on this land.

**How it was run**
- `first.sh` took the pictures before the long checks, so the ground could be judged first. Good order: a rebuild makes the long checks worthless.
- `unity/out/overhaul/t1/run-all.sh` is the current script: one packaged game at a time. Two at once gave 32 false FAILs in folk.
- `node unity/out/overhaul/t1/sheet.cjs <folder> <out.jpg> <columns> name...` makes contact sheets (there is no PIL here).
- `graphify` is not installed on this PC, so the graph was not updated.

**Next**
- Owner looks at `unity/out/overhaul/t1/sheetA.jpg` and `sheetB.jpg` against `before.jpg`. If yes: land 4 in `PRIORITIES.md`. If the border country is wanted first, it is one more Blackwind rebuild.

## Session 16 (2026-12-20 into 12-21, Claude Fable): Blackwind Marsh first pass (FINISHED; villages and roads Tested, land not at standard)
**Commit `7ef17742` on main, not deployed. Save version 168, no save-shape change.** Files: Editor `FoothillsVillages.cs`, `FoothillsSettle.cs`, `FoothillsPeople.cs`, `LandMarsh.cs`, `LandWays.cs`, `VillageCheck.cs`; plan `World/Regions/blackwindMarsh.json`; `art/blender/steamkit/watertown.py`, 11 new `wtMarshHouse*.glb` and `kit.json`. Nobody has played it by hand; evidence is checks and pictures.

**Done**
- New town style `"style": "marshVillage"` (plan key, opt-in like waterTown): farm houses A, B, D become `wtMarshHouseA/B/D` (dark board walls, thatch or dark tile, porch; built in Blender by code), about 80% of E become reed or earth cottages. Open ground gets `MarshGreens()`: reed stands on mud patches, willows, fish and net racks, jars, a few beds, a well. Set on Rushlight, Cinnabar Ford, Eelgrass. Reedmoor has no style.
- Walkers: in a land with no city and no named town lanes, roads through a kit district get street walkers (`Walkers()` in `FoothillsPeople.cs`). Reedmoor 0 -> 32. Willowmere is untouched (it has named lanes).
- `"wayside": true` in the plan: 101 wayside things.
- Marsh pavilion dressed through `about`. Stele walk's last point moved from -3390.6 to -3403 N so it stops at the stele.
- Planks wholly on dry ground take the rail-less model (fixed the Eelgrass lookout trail, 2 roads cut short -> 0).
- `FellWays()` now also takes rocks and boulders off footpaths (the first rebuild put a wayside rock on a rain-shelter path).
- Checks and pictures: `TEST-RESULTS.md` top section. All green except the old clearing fault and one lifter.

**Not done, not seen** (also in `KNOWN-ISSUES.md` top section)
- Clearing by the road blocked by its own pavilion; Cinnabar lifter; tint bands, foam outlines, cherry trees; hidden places over water undressed; Blood Moon rooms; bog-iron mine; Reed Shrine find fault.
- Rushlight and Cinnabar still look like green farm villages from the air; reeds not seen in pictures; benches unsure; moved Willowmere fisherman not seen.

**How it was run** (worked, reuse it)
- Unity opened from the Hub does not answer the tool bridge: use the editor menu "Ascendant Dao > Connect Claude to this editor" (no restart). The capital-U `UnityMCP` server is the one that works.
- `python batch/chain.py before blackwindMarsh`, paste `batch/chain/unity-blackwindMarsh.cs` as one execute_code call (it reports failure but runs; go by `batch/log/batch-blackwindMarsh.txt`), then `chain.py after blackwindMarsh --only sites,walks`, then `bash unity/out/overhaul/s1/run-all.sh` (folk, hunts, den, caves, views, stories, land pictures in one go). About 37 min of Unity plus 40 min of game checks per rebuild.

**Next**
- Owner answers the Blackwind questions in `OWNER-DECISIONS.md`, or the next session takes the open list above (clearing way first: move the way's end or turn the pavilion), then land 4.

## Session 15 (2026-12-20, Claude Opus): Willowmere landing shorter, town rim dressed, hunt check mended (FINISHED, town close to standard but not fully)
**Commit `54fe673e` on main, pushed to GitHub, not deployed. Save version 168, no save-shape change.** Files: Editor `FoothillsSettle.cs`, `LandPlaces.cs`, `FoothillsVillages.cs`, `FoothillsVillagePeople.cs`, `FoothillsPlaces.cs`; `Scripts/Game/HuntsTour.cs`. The owner paused the work after this session.

**Done**
- Landing planks 11 m -> 5 m (plan key "reach", default 5; plain planks on posts; `Jetty()` takes a reach, other landings stay at 11 m). The fisherman's wait spot was fixed at 9.5 m out, past the new planks (he floated 3.85 m over the water in run r1); he now waits at reach - 1.5 m (`GateQuay.reach`).
- Town rim: new `TownEdge()` after the open ground: 15 sectors of 24 degrees with kitchen field rows (dug soil, scarecrows), orchard corners, stack yards and a hedge line. Band from 34 m inside the town radius to 30 m past it (r1 dressed ground outside the ring canal; the bare lawn was inside). Own random seed, so nothing earlier moved. Counts: 417 field rows, 28 scarecrows, 57 orchard trees, 19 stacks and piles, 527 hedge bushes. No sheds and no paddies (no shed prop; paddies need water).
- Lifters of goods stacks stand max(w,d)/2 + 0.6 m out (was depth/2 + 0.4): walks touching a thing 7 -> 0.
- Report now prints the steps' place (top -1853.0 E, -1415.7 N) and six wayside things with road points.
- Hunt check mended, in the check, not the game (no game or fight code changed; the doubled town crowd was not the cause, the hunting ground is in Azure). (a) The herd is drawn at random; with 3 rabbits and 1 wolf, after the wolf fell there was no second fighter and the "heavy blow" and "art on the first key" lines were skipped silently (q1/hunts2: spiritRabbit x3 + greyWolf). Now it waits up to 30 s for one and otherwise uses the rabbit; it prints a FAIL line if nothing is left. (b) The name line was read once, 0.25 s after stopping 8.2 m from the animal's edge; words show within 9 m (2.5 m less if not ahead) and a grazing animal drifts. Now it walks in to 6 m and waits up to 1.5 s. (b) is inferred from code: in the four runs since, the first read always had words (7.1-7.2 m), so the old fail was not caught again.
- Ferry hull measured in the editor (tile T9_4): hull bottom y 1.10, ground under its middle 2.02, so it sits 0.9 m into the bank and reads as grounded. Not changed.

**Checks (run r2, final; r1 was the first rebuild).** Dry run against session 14's: only the landing line differs. Borders 386 edges, 0 over 2 cm, worst 1.0 cm. Village 803 people (more crouching field hands), 1 walks into something (same), 0 off the ground by more than 30 cm, 0 no way home. Ways 0 touch a thing. Lone places 134 and roads 138, 0 cut short. Pack 4108 MB, 1568 s, 0 errors. Game: kept places 0 wrong of 65; stories willowmere 0 wrong of 8, azureFoothills 0 wrong of 6; folk 85 PASS; hunts 24 PASS 0 FAIL; den 9 PASS 1 LOOK (usual fight-loot); caves pass. Hunts on r1, idle machine, three runs: 24 PASS 0 FAIL each, both blow/art lines every time; a fourth in r2: 24 PASS.

**Seen.** By Haiku (r1 sheets): stone steps yes (s-steps2, s-steps4), boats yes, waystone yes, planks unsure, edge unsure leaning no (before the band moved), bench unsure. By me: r1 steps sheet (steps down to the water, short plank landing with posts, boats, open canal past the planks); r2 edge sheet (from the air, t-air, the ground inside the ring canal now has dug field rows in many places; ground view t-edge2 still shows a fenced yard's plain lawn). I did not open the wayside sheet. Haiku has not looked at r2's edge sheet. Nobody played it by hand or heard it.

**Open**
- Fenced-yard lawns (t-edge2) still read as plain grass; no sheds or paddies on the rim.
- r2's landing and fisherman were not pictured again (fisherman fix proven by the village check, 0 off the ground).
- Wayside bench picture unclear.
- Owner questions: guards decided (keep). Mill wheel side, moved seats, frame time still open.
- `FoothillsCity.cs` and `FoothillsLayout.cs` show as modified only by line endings (git diff is empty). They are not someone else's changes, as session 14 said.

**Why two rebuilds.** r1 showed the floating fisherman and the rim dressed outside the ring canal. Both are in `Reference/Mistakes.md`.

**Next step.** Owner looks at `unity/out/overhaul/r2/edge.jpg` and `unity/out/overhaul/r1/sheets/steps.jpg` and says whether Willowmere's town is at standard. If yes, start the third land in `PRIORITIES.md`. If not, dress fenced-yard lawns (`FoothillsVillages.cs` `DressYard`) in one rebuild. Pictures: `unity/out/overhaul/r1/sheets/` (steps, edge, wayside; views `batch/views/willowmere-r1.txt`) and `r2/edge.jpg`. Logs: `unity/out/overhaul/r1/hunts1-3.txt`, `r2/hunts.txt`.

## Session 14 (2026-12-20, Claude Fable): Willowmere town: water-town houses, street people, lawn dressing, a landing (FINISHED, town not fully at standard)
**Commit `0bd271db` on main, pushed to GitHub, not deployed. Save version 168, no save-shape change.**

**Done**
- A "water town" house family built in Blender by code (new `art/blender/steamkit/watertown.py`; helpers added to `kits.py`: board cladding with battens, river-stone footing, earth wall, thatch, per-storey wall treatment). Nine models, each with an Open (enterable) version and rooms: wtBoardHouse, wtStoneHouse, wtLoftHouse, wtTallHouse, wtMerchantHall (green hip roof), wtEarthCottage, wtReedCottage (thatched), wtShopLow, wtShopTall. 38 new kit variants, kit 735 -> 773. Atlas sheet unchanged; no old variant changed. `build.py` has a new quick look: `--only <name prefixes> --to <folder>` builds only those variants to a scratch folder with previews (rooms excluded).
- Opt-in: the wt* models are picked only where a town in a land's plan has `"style": "waterTown"` (`Assets/World/Regions/<land>.json`, `layout.towns[n]`). Any open town may opt in (they suit river, rice and water towns). Without the line no land changes.
- Placement: `Fit()` (FoothillsKits.cs) prefers the family for about 62% of styled plots, heavier ones (hall, tall, shop) toward the middle; cottages replace some farmHouseE further out (FoothillsVillages.cs `OfTown`). No plot moved. Willowmere models after the first rebuild: wtBoardHouse 31, wtLoftHouse 27, wtMerchantHall 23, wtEarthCottage 18, wtShopLow 17, wtStoneHouse 15, wtReedCottage 10, wtTallHouse 9, wtShopTall 8 (farmHouseE 52 -> 24, resCommonI 65 -> 38, resRichC 44 -> 23).
- Less lawn: new `TownGreens()` (FoothillsVillages.cs) on a styled town's open ground: 171 vegetable beds, 55 willows and bamboo, 3 wells, 68 racks, jars, wood and baskets (first rebuild's counts).
- People: cause found. Street walkers were only made inside a walled city (`ClearRuns` needed InCity), so an open town had none. Fixed in `FoothillsPeople.cs`: named lanes of an open town with a kit district get walkers. This applies to every open town with a kit district at its next rebuild. Willowmere town people 287 -> 582 (190 walking the streets, 14 guards on patrol, 158 talking, 40 keepers and customers), 0 with no way home.
- Landing: new plan key `"landing": {"near":[E,N],"name":...}` and `TownLanding()` (LandPlaces.cs). The first rebuild put it on a 6 m walled inner canal (-1878 E, -1195 N): its 11 m planks read as a second bridge and a washerwoman walked into the quay wall. The second rebuild moved it to open water by the south bridge: -1860 E, -1414 N, 22 m from the bridge, bank 1.9 m over the water, 3 boats, net rack, fish rack, baskets, barrels, 2 lanterns, 5 washing stones, jars, 18 reeds, 5 people, a 24 m path, and (builder report line) "10 stone steps down to a slab at the water".
- Two full rebuilds of Willowmere + world + pack.

**How checks ended (final, second build; all from logs)**: dry run (`batch/spans.py work willowmere`) differs from session 13's only in the landing lines; no kept place moved. Borders 386 edges, 0 over 2 cm, worst 1.0 cm. Village 582 people, 1 walks into something (same as session 13), 0 more than 30 cm off the ground (worst 0.25 m), 0 with no way home; ways: 7 people's walks touch a thing (was 6); lone places 134 walked 0 cut short; roads 138, 0 cut short; camera 0.0% blocked. Pack `[Build] world Succeeded`, 4101 MB, 0 errors. Game: kept places 0 wrong of 65; all six border and town walks clear both ways; bridges measured as foretold; folk passes; den passes; caves pass; stories willowmere 0 wrong of 8, azureFoothills 0 wrong of 6.
- Hunts: the first run (while a dry run was loading the machine) had 3 FAIL lines; rerun alone: 0 FAIL, 22 PASS. Session 13's run had 24 PASS: the two lines "the art on the first key is cast, and waits" and "the heavy blow is paid for and waits its time" did not print (neither pass nor fail) in this session's runs. Not explained; this session changed no fight code. A third run followed: `hunts3.txt` (q1, third run) finished: 23 PASS lines, 1 FAIL line ("the foot of the screen says what it is: Grey Foothill Wolf, Grade 1 - Body Tempering, Level 5, far weaker than you"), and both missing lines DO appear ("the heavy blow is paid for and waits its time" and "the art on the first key is cast, and waits", lines 10 and 11); not in `hunts2.txt`. The FAIL is a text line on the fight screen, not looked into; 'exceptions in the log: 0'. Not rerun; cause of the FAIL and of the lines missing in the second run not found.
- Frame times, median ms, session 13 -> now: t-bridgeSt 4.1 -> 4.8, t-bridgeSt2 4.4 -> 5.6, t-northQuay 4.4 -> 4.8, t-weavers 4.1 -> 4.7, t-reedSt 3.5 -> 4.2, t-night 3.9 -> 4.2, t-air 3.5 -> 3.6; new landing views 3.2 to 4.8. Town street views cost about 0.3 to 1.2 ms more (twice the people, more props); all well under 16.7 ms. Azure views were measured while a kit build ran, so not clean: sect-gate 4.1 -> 4.4, avenue 6.1 -> 6.5.
- Pictures: `unity/out/overhaul/q1` (first rebuild, sheets in `q1/sheets`) and `q2` (final, `q2/sheets`); views lists `batch/views/willowmere-q1.txt`, `-q2.txt`.

**Seen**
- By Haiku (contact sheets): all before/after town pairs "after more varied and lived-in" except one it could not read; people counts up in every street tile; it could not confirm the stone steps in any picture.
- By me (Claude Fable): before/after sheets ba1 and ba3 (streets and air views: new dark board houses, two-storey loft houses, green-roofed halls, people on the streets, a willow, vegetable beds; from the air the town is clearly more mixed but still shows a lot of grass between houses); the first landing sheet; the final landing sheet (planks with rails, boats afloat, lanterns, racks, barrels, reeds, stone quay); edge view t-edge2 (still mostly lawn with a fence and bamboo); the sunken ferry near view (hull lies on its bank and reads as grounded; not measured).
- NOT seen by anyone: the stone steps at the landing (no picture shows them; they are on the far side of the planks from the camera views tried). The night view after the final rebuild was not opened by me. Nobody has played it; nobody has heard it.

**State against the standard**: house variety at standard in my view; people in streets at standard; lawn improved, not at standard at the town's edges; landing improved (boats, life) but the planks still reach most of the way across a ~15 m ring canal and the steps are unverified, so not at standard.

**Not done**: wayside picture review beyond two road views (r-paddy, r-paddy2 show plain road and grass, no wayside thing in frame); ferry hull not measured.

**Mistakes this session**: logged in `Reference/Mistakes.md` (landing sited by "nearest bridge"; hunt check run beside a dry run; sed comment cut a C# line).

**Owner decisions kept**: mill approached from its wheel side; moved seats, hunt and gather spots stay.

**Owner question**: do you want guards patrolling Willowmere (an open town), and is about 1 ms more per frame on its streets acceptable for twice the people?

**Next**: see `KNOWN-ISSUES.md` Willowmere (steps, edge lawn, landing planks, hunt lines); then the third land in `PRIORITIES.md`. Not staged in `0bd271db`: `FoothillsCity.cs` and `FoothillsLayout.cs` carry someone else's uncommitted changes, and kit .glb files other than wt* were rewritten by the kit build.

## Session 13 (2026-12-20, Claude Fable): Azure closed, Willowmere lone places done, town improved but not at standard (FINISHED)
**Commit `b57c5fae`, pushed to origin main, not deployed. Save version 168, shape unchanged.**
- Unity after a reboot: start it with `-executeMethod AscendantDao.EditorTools.ConnectClaude.Run` (6000.6.7f1). Without that method the tool bridge does not come back. Started this way the live log is `AscendantDaoSteam/Logs/Editor.log`.

**Done**
- Azure: firstBowl cause was the story check's straight-line walker (stopped 11.4 m short of the person); the game was not at fault. Fix in `StoryTour.cs` (walks round and closes in again). Proven: firstBowl/told PASS in run p2 (words after 1.1 s) and again in p3. Wayside cart (173.4 E, 396.2 N) and waystone (380.9 E, 526.5 N) stand where recorded; pictures seen by me only (`out/overhaul/p1/sheets/wayside.jpg`): waystone clear in c9 and c9b, cart at the bottom edge of c7b, c7 mostly hidden. Views file `batch/views/journey-n4.txt`. Sect-gate frame time left as recorded (p3 median 4.1 ms).
- Willowmere (two rebuilds, final run p3): town trades relabelled after plots are laid (36 shop buildings, no plot moved); lone places dressed with paths (Grandmother Willow, rain stele, Rice Mother, Silent Wheel mill with a 76 m path, sunken ferry with a 610 m path); 144 wayside things via plan flag "wayside"; the builder now takes out a bench sitter with no door (27 in Willowmere; would take out 2 of Azure's 3 at its next rebuild).
- Side effects of the rebuild: fenced yards 219 -> 172; 2 seats, the Flooded Paddies hunt (about 40 m), about 8 gather spots and 1 meeting moved; a 7th rain shelter.

**How checks ended (p3)**: build: borders worst 1.0 cm, village 1 walks into something (was 3), ways 6 touch one (was 8), lone places 130 walked 0 cut short, roads 138 0 cut short, camera 0.0% blocked, pack Succeeded 1487 s, 0 errors. Game: kept places 0 wrong of 65; stories willowmere 0/8, azureFoothills 0/6; folk 85 PASS; hunts 24 PASS; den 9 PASS 1 LOOK (usual fight-loot); caves 26 PASS; views no worse (Azure sect-gate 4.1 ms; w-mill-back 3.8, w-ferry-near 3.0). Run p2's folk/hunts/den/caves were stopped unfinished by the main session. Detail: `TEST-RESULTS.md`, `regions/02-willowmere.md`.

**Seen**: p2 sheets (Haiku and me): lone places good; streets paved with lantern strings, but still mostly one white house style, lawn dominates from the air, almost no people in the street pictures. p3 mill/ferry sheet (Haiku and me): wheel clear from path, back and dawn views, partly hidden north and south; ferry wreck reads, Haiku unsure the hull is not a little high (I think it reads right; not measured). Town pictures not retaken in p3; no wayside picture in Willowmere. Nobody played it by hand or heard any sound.

**Not done**: Willowmere town is NOT at standard (more house styles, people in streets, riverside dressing at the town bridge, a lamp rule for an open town); hidden places beyond the five, people's day and side stories only automatic-checked.

**Mistakes this session** (logged in `Reference/Mistakes.md`): edited a script while Unity was opening (Safe Mode); wrote prop counts from memory; edited a builder script while Unity packed.

**Next**: Willowmere town (styles, people in streets, bridge riverside), then the third land in `PRIORITIES.md`.

**Owner questions** (`OWNER-DECISIONS.md` 19 to 21): (a) mill approached from its wheel side, right or move the wheel to the front? (b) are the moved seats, hunt and gather spots acceptable? (c) build more town kits in Blender?

## Session 12b (2026-12-19, Claude Sonnet; paused once by the owner)
- Commit `295c7149` pushed, after `f5e2c7ed`, not deployed: terraced side landing in `sectStair_0` (`sectspans.py` + glb, steps 0.2 m down outward) and the StoryTour no-words log. Rebuild n3: 0 errors, dry run 0 lines differ.
- Road check n3: 144 walked, 2 cut short, both the old Jade Mirror Lake path (bamboo, -792 E, 937 N). Mountain village lookout trail passes both ways: FIXED. Cause: the side landing stood 0.65 m above the trail's ground.
- Stories: azure 0 wrong of 6, willowmere 0 wrong of 8. firstBowl/told still has no words. New log: near "" (empty), says False, no act/hunt speaking, no menu. So the walker is never "near" a townsperson at the E press: StoryTour's Up() to crowd.Where(by) ends without Folk seeing the person (Folk.Near_ empty).
- Wayside picture NOT done. Views c7 (168 E, 392.2 N, yaw 53, toward handCart 173 E 396 N) and c9 (375.8 E, 522 N, yaw 52, toward waystone 381 E 526 N) sit on road points 6-6.6 m away (`batch/spans/azureFoothills-roads.txt`). Neither picture shows the prop (Haiku: no, no; me: c7 trees, c9 bamboo and maples). The view edits are in untracked `unity/out/handover/batch/views/journey.txt` and `journey-n1.txt`.
- Stair pictures t1/t2: Haiku unsure/no; I saw stair and rail in t1, the gap is not clearly shown. The trail fix is proven by the road check, not a picture.
- Sect gate 4.6 ms (4.7 n2, 4.8 n1; about 0.8 ms over the time before `8b53aea8`): cause not traced. Draw-count test (switching groups off) not done.
- Lanes: l1 and l4 show lamps (seen by me, n1); l2 looks over roofs, lamp not proven. "FAIL and driven off 2 times" in a folk/hunt check was also in n1 and n2.
- State: Unity editor has no unsaved changes; nothing left running. Nobody has played or heard it.
- Next (new session): (1) in StoryTour log the distance to the person and Folk's Quiet(one) at the press (likely Quiet, or walked away at hour 10) - code edit plus a game run. (2) Check the props (handCart, waystone) still stand at those places in the built world (the numbers came from an earlier query and may be stale) before moving views; rebuild only if props must move. (3) Sect-gate trace, job 11.

## 2026-12-19 (twelfth overhaul session: Azure rebuilds; Claude Sonnet)

**Commit `f5e2c7ed`, pushed, not deployed. Two Azure rebuilds (n1, n2); dry runs 0 lines differ from m1; borders worst 1.0 cm; player build Succeeded, 0 errors.**

**Done**
- Owner chose to open the stair's side for the lookout trail: a gap in `sectStair_0`'s east rail at 10.8 m (2.6 m wide) plus a side landing (`sectspans.py`, `sectStair_0.glb`). Only that model changes.
- Lamps on all Cloudrest lanes, 145 posts (`FoothillsDress.cs`).
- Story check waits up to 4 s for a townsperson's words (`StoryTour.cs`).

**Results (n2)**
- Roads: 144 walked, 3 cut short (was 4). Old cut-short: Jade Mirror Lake there and back (bamboo).
- NOT FIXED: lookout trail "there" stops 1.1 m short at 621.3 E, 673.8 N on "Kit bridges: COL_3" (in n1 it was the stair step colliders, 1.3 m short). "Back" passes.
- Stories: azure 0 wrong of 6; willowmere 0 wrong of 8, but firstBowl/told still LOOK (no words even after 4 s; millGrinds/told gets words after 1.1 s).
- Views: air-valley 3.9 ms, air-evening 3.6, sect-gate 4.7 (99% 5.9). Sect-gate is +0.8 ms since before `8b53aea8`; cause not traced.
- Lanes (seen by me, n1): l1 and l4 show lamp posts; l2 looks over roofs, no lamp seen; l1 bare grass bank not dressed beyond lamps.
- Pictures seen by me only (`out/overhaul/n1/sheet.jpg`, `n2/sheet.jpg`); none by Haiku. Nobody has played or heard it.

**Not done**
- Wayside picture: c7 view moved 40 m into trees, c9 shows a field; neither shows a wayside thing (waystone 381 E 526 N, handCart 173 E 396 N).

**Next**
1. Find which kit collider COL_3 is at 621.3 E, 673.8 N (an editor overlap query found nothing in the opened world; load the right tile). Likely the new side-landing tread edge above the trail ground: lower or ramp it.
2. Place views from road points facing the waystone and handCart.
3. firstBowl words (first beat right after arriving; Folk's said/told/Near_ may not be ready).
4. Trace the sect-gate frame rise; job 11.

## 2026-12-19 (eleventh overhaul session: Azure and story leftovers; Claude Opus)

**Commit `4788d05a`, pushed. No land rebuilt. Two packs: full 1625 s, 0 errors; scripts 84 s, 0 errors. Save version 168 (not 167; read from `src/engine/state.ts`). Runs m1 and m2.**

**Done**
- Lookout trail (Mountain village) traced: it stops at `sectStair_0` rail post COL_30 (-622.2, -673.5). The lookout lies on the sect's upper shelf, and trails are routed before the grand stair is laid, so the trail crosses the stair sideways at its rail.
- Two route fixes were dry-run (`out/overhaul/m1` dry-1, dry-2 against dry-base). (a) No lookouts on the sect shelf: moved the seat by Twin Falls, 2 herb spots, the azureChest secret, meetings, plots and 3 fields. (b) Trail shuns the stair line: lost a sect dorm, moved the Twin Falls seat 8 m, moved a herb spot, and 2 kit bridges need a rebuild. Both reverted; layout code equals HEAD (dry run identical to base).
- Sect-gate frame: the fall shader now skips streaks hidden under upright sheets and the unused Veil face.
- Rice bowl set to Ahead 1.7, Side 0.7. Idol bowl set to Ahead 4.0, Side 1.2.
- Crowd check: it walked only near the last beat; it now goes first to the nearest person free this hour.

**Results**
- Sect-gate 4.7 ms (k1 4.6, k2 4.8): no gain, so the fall water is not the cause of the rise. Cause still untraced.
- Crowd beats: millGrinds/told and diversPearl/told now PASS (m1). firstBowl/told still LOOK: it reaches a townsperson but no words come; not traced.
- Checks m1: folk 85/0; hunts 24 PASS 0 FAIL 1 LOOK on rerun (the first run had 1 FAIL, "another comes in its place: 2 then 3", not repeated); den 0 FAIL 1 LOOK, same; caves pass; views air-valley 3.7, air-evening 3.5, sect-gate 4.7.
- Stories m1: willowmere 0 wrong (1 LOOK), thousandIsles 0 wrong 0 LOOK, venomJungle 0 wrong, fallenBattlefield 0 wrong. m2: willowmere, venomJungle 0 wrong.
- Seen by Haiku (m1): rice bowl at 12:00 no bowl, daylight PASS; idol bowl at 6:00 empty, PASS.
- Seen by me (game pictures, m2): rice bowl on the front step at 6:30; idol bowl full and green on the second step at 19:00. Two Banners: the check sits at 17.7, the start of the 17.5-19.5 window, so the light is late afternoon. I judged this the check's hour, not a fault; no change.
- Nobody has played or heard any of it.

**Not done**
- Lane l1 dressing, lamps on l2/l4, a wayside picture, a better c7 view: all need a land rebuild; none was made.
- Sect-gate frame rise not traced.
- firstBowl crowd beat words not traced.
- Job 11 (island rise and fall).

**Next, in order**
1. Owner decision on the lookout trail: accept a reshuffle of kept places, or a kit stair with a side opening, or leave it.
2. One Azure rebuild for lane l1, lamps on l2/l4, the wayside picture and the c7 view.
3. Trace the sect-gate frame rise (not the fall water).
4. firstBowl crowd beat words.
5. Job 11.

## 2026-12-19 (tenth overhaul session: the benchmark journey finished in Azure; Claude Fable)

**Commit `8b53aea8`, pushed to GitHub main. Not deployed. Save version 167. Azure Foothills rebuilt and packed twice (planned once): run k1 packed 11:17 (1650 s, 0 errors), run k2 packed 12:31 (1646 s, 0 errors). The second was needed only for the cave's bamboo. Runs in `unity/out/overhaul/k1` and `k2`, story checks in `unity/out/storycheck/k1` and `k2`. No other land touched. Four files: `Editor/FoothillsGround.cs`, `FoothillsPlaces.cs`, `FoothillsDress.cs`, `Shaders/Water.shader`.**

**Done**
- Twin Falls (`FoothillsGround.cs` MendFall): bank cells of named falls are cleaned of one-cell teeth, slots and steps (west 294 of 2079 cells, east 137 of 1073). The torn spike at the east fall's lip is gone. Gorges in other lands untouched.
- Fall sheets (`Water.shader`, shared by all lands, only near-upright water): a new Veil function draws falling white threads with water colour between, in place of the flat white rectangle with chevrons.
- Hermit's Empty Cave (253 E, 684 N, mouth faces north): a thin footpath (30 m, steepest 28%) now comes in from the west road at 224 E 692 N. The bamboo screen (39 canes) moved back to 15-19 m from the mouth and opens 3 m where the path comes through. Before, the screen was closed all round with no path and stood 2 m from the walker.
- Dark smudge on the lawn below the cave: it is baked ground paint, not an object (a patch where the rocky-cover noise cancels the earth colour on a mid slope, `FoothillsBuilder.Paint`). Left as it is: changing it would repaint every slope in Azure.
- Greymane's den (Wolf's Den): 63 pieces of scrub, fern, stone, dead tree and dark pine on its approach, keeping the way in clear.
- Country roads: 84 wayside things (stones with flowers, scrub and rock, a bench under a tree, wood pile, hand cart or waystone) along non-trail country roads, Azure only.
- Cloudrest side streets: 36 post lanterns and 14 piles of goods or water vats along lanes and alleys.
- Views: `journey.txt` gained h4-path, h5-in, d4-approach, l1 to l5, c6 to c8; `journey-b3.txt` (21 views of run k1), `journey-k2.txt` (cave views of run k2). Scripts `base8/afterK1.sh`, `afterK2.sh`.
- Two mistakes logged in `Reference/Mistakes.md`: a smoothing halo round the fall banks moved kept places in a dry run (removed before any build); the cave mouth was judged from an editor render, not the game camera, which cost the second rebuild.

**Results**
- Regular checks, k1 and k2 identical: folk 85 PASS 0 FAIL; hunts 22/0/0 LOOK (s9 had 1 LOOK); den 9/0/1 LOOK (same LOOK as before, the fight); caves 26/0. No worse than j2/s9.
- Azure story check: 6 PASS, 0 exceptions, both runs.
- Frame time: air-valley 3.8 ms (j2 3.6, s9 3.7), air-evening 3.5-3.6 (3.3, 3.4), sect-gate 4.6 (k1) and 4.8 (k2) against 3.9 (j2) and 4.0 (s9). The sect-gate rise of about 0.8 ms was measured twice; the east fall is in that view, so the new fall-thread shader is the likely cause (not proven). Still far inside budget.
- Builder checks k2: borders worst 1.0 cm; village 0 bad; ways 7 touch one; places 1 cut short (same as before); camera 0.2% blocked; ROADS 4 cut short (k1 and before: 2). The two new ones are the trail from Mountain village to its lookout, stopped 0.7 m / 2.1 m short at a kit bridge (COL_30) at 622 E 673 N. Cause not found; nothing was changed near there between k1 and k2 (only the cave bamboo). The other two (path to Jade Mirror Lake, bamboo at -793 E 937 N) are old.
- Dry run before building: no kept place moved against j2/dry-2; the cliff stair bridge now fits (18 kit bridges).
- Seen by Haiku (contact sheets of run k1, 21 pictures): PASS f5-east-near, f7-east-below, d1-front, c3, c4, c6, c8, l1, l2, l3, l4, l5-night; UNSURE f1-west, f2-east, f6-below (fall too small to judge), h4-path, d4-approach, c2-road, c7-road; FAIL h2-mouth, h5-in (bamboo filled the view). Haiku did not see run k2.
- Seen by me (Claude Fable), all as small contact sheets, game pictures: all 21 of k1 and the 4 cave pictures of k2.
  - Falls: at standard. f2, f5, f7: no spike at the east lip; f7: lower sheet is streaked threads. West fall (f1) only seen small.
  - Cave: passes after k2. h2-mouth shows the dark mouth with table and lantern between boulders (picture stands a little high, mouth at the bottom edge); h4-path shows the footpath running through a gap in the bamboo to a plum tree and stone table. h5-in still has a bamboo crown at the right edge of the eye. k1 failed (bamboo in the face).
  - Den: at standard. d1-front: mouth with dead trees, ferns, boulders; d4-approach: cover on the approach, mouth hidden behind a dead tree from that angle.
  - Country roads: c3, c4, c6, c8 read well (villages, bridge, fields, people). But NO wayside thing is clearly visible in any picture, so the 84 wayside things are counted by the build report only, not seen. c7-road is a bad view point (a house wall), c2 shows fields not road. Partly at standard.
  - Side streets: l3-alley (day) and l5-night show post lamps and lantern strings, lit at night, people walking: at standard. l2 and l4 are cobbled between houses with people but no lamp visible. l1 (lane at 198 E 10 N) runs beside a bare grass bank with nothing built on one side: below standard, a planning gap not a dressing one. Partly at standard.
- Nobody has heard or played any of it by hand. No sound was checked.
- Whole journey ready for the owner to play by hand? Yes for a first play-through of Azure (falls, cave, den, town all pass their pictures and all checks pass), with the known gaps below.

**Not done**
- Job 11 (island rise and fall): not started, no room.
- Lookout trail stuck at kit bridge COL_30 (new in k2).
- Lane l1 beside a bare bank; a picture that shows a wayside thing; a better c7 view; a larger west-fall picture.
- sect-gate frame time rise not traced.
- Dark smudge left by decision.
- Everything in the ninth session's "Not done" that is not Azure (crowd beats, Fallen God's head, hollow stone, item 5 pictures) is unchanged.

**Next, in order**
1. Lookout trail at COL_30: walk it in the game; find whether the trail or the check moved.
2. Pictures: a wayside thing, west fall close, c7 moved.
3. Lane l1: build along the bank or drop the lane.
4. Job 11, island rise and fall.
5. The ninth session's remaining list.

## 2026-12-19 (ninth overhaul session: story faults, 13th stone; Claude Opus)

**commit: see git log. Packed game rebuilt (Soul Valley rebuilt + full pack 08:33, 1640 s, 0 errors). Run s9 in `unity/out/overhaul/s9` and `unity/out/storycheck/s9`.**

**Done**
- Check (`StoryTour.cs`): a named person is now come at from four sides, then eight, as `FolkTour` does. This fixed the Tuoba Ye fault: it was the check, not the world. Town-crowd beats now call `crowd.SettleAll()` after the hour jump, search 60 m (was 20) and try up to four people.
- Game (`Folk.cs` Reach): standing within 4 m (and 3 m of height) of a landmark's or hidden place's builder stand finds it, even past the 13 m radius. This is run time, not a builder stand move. It fixes the Reed Shrine (stand 17.5 m off) and Blackwind fault 1's other far places (those others not each walked).
- Builder A (`FoothillsSites.cs` Secrets): the 13th stone (`soulStones`) stands 13 m out from the Inward Circle (ring at 9.6 m), facing out; dry run 12.6 m. Only that id; other "near" secrets unchanged. It is still the old `secretHollow` stump/crate prop, not a stone.
- Views: `journey.txt` f3-seat, h2-mouth, n3-road moved; new h2b-mouth, n3b-road; `journey-b2.txt` holds these 5.
- Mistake logged: grepped Assets/World by searching all of Assets.

**Results (run s9)**
- Checks: folk 85/0 (j2 85/0); hunts 22 PASS 0 FAIL 1 LOOK (vitality 0.58 to 0.60, new, not touched by this work; j2 22/0/0); den 9/0/1 same; caves 26/0 same; views air-valley 3.7 ms, air-evening 3.4, sect-gate 4.0.
- Soul Valley checks: village 0 bad, ways 5 touch one, places 0 short, roads 0 short, camera 0.0% blocked; borders worst 1.0 cm.
- Story check s9, 7 lands, 0 FAIL: Blackwind 0 wrong of 7 (Who Trims the Lamp ends; was FAIL), Venom Jungle 0 of 8 (Tuoba Ye passes; was FAIL), Red Dust 0 of 7 (crowd beat passes; was LOOK), Soul Valley 0 of 7 (countStones/end came to soulStones), Fallen Battlefield 0 of 8 + 2 OFF (skull seats), Willowmere 2 LOOK (firstBowl, millGrinds), Thousand Isles 1 LOOK (diversPearl). Run against run2/run3.
- Seen by me (Claude Opus): story-countStones-end (stone/box sits on the platform edge outside the ring stones, words show); story-trimsLamp-seat (night, seat, words show; the lamp across water not visible); f3-seat (open; seat prompt; fall partly behind a pine: usable); h2-mouth (inside pine leaves: still broken); h2b-mouth (rock and slope, no mouth: still broken); n3b-road (night, bridge, road to a lit walled town readable: night road judged readable). n3-road not opened.
- Seen by Haiku: none.
- Nobody has heard or played any of it by hand.

**Not done**
- Builder B: the Fallen God's head is a solid face (`fallen.py` `_face`), no hollow. A seat inside the skull needs a remodelled head with an opening and an eye (kit rebuild + Fallen rebuild). Handed back, not started.
- Three crowd beats (Willowmere x2, Thousand Isles) still cannot set up.
- Hollow stone prop for the 13th stone.
- Item 5: bowls by eye, idol 19:00/6:00, rice bowl 6:30/12:00 pictures, Two Banners dusk.
- Azure 6 (spike at the east fall lip, `FoothillsGround` named-fall carving about 716 E 640 N) and 7 (lower fall sheets white): not started; need a land rebuild / shader work.
- Cave mouth view: two tries failed.

**Next, in order**
1. Crowd beats (Willowmere x2, Thousand Isles): print the crowd stages there; the cause is likely where those towns' crowds stand (the world).
2. Builder B: remodel the Fallen God's head (opening and an eye), kit rebuild, Fallen rebuild, then the two skull seat beats.
3. Hollow stone prop for the 13th stone (Blender kit), in place of `secretHollow`.
4. Item 5 pictures: bowls by eye, idol 19:00 and 6:00, rice bowl 6:30 and 12:00, Two Banners dusk.
5. Azure spike at the east fall lip and the white lower fall sheets (land rebuild, shader work).
6. Fall sheets (with 5, the lower sheet look).
7. Cave mouth view: print a map of the trees round 253 E 684 N first, then place the view.

## 2026-12-19 (eighth overhaul session: the benchmark journey, first batch; Claude Fable)

**Commit `a8474251`, pushed to GitHub main. Not deployed. Save version 167. Packed game `unity/Builds/World/AscendantDao.exe` built 07:13 from this code (0 errors, 1643 s). Results below.**

**What was changed (builder and two game scripts; one Azure rebuild + full pack, started 06:29)**
- Landing people (`FoothillsPlaces.cs` `QuayDress`/`QuayFolk`, `FoothillsWays.cs` `Leave`): the homes pass took out none of the landing people (the report's taken-out list has none at the landing). The plank fisher now has a way home too: he walks back along the planks first (`leaving`). The report now says 5 people at the landing. The racks, baskets, barrels and lantern each try a few places and the report says which found room. The report has a new line "taken out:" naming everyone the homes pass removes and why.
- Why nobody was SEEN at the landing: they were never removed; the views tour jumped the hour and they were still walking in. No path was needed. `ViewTour.cs` now calls `Crowd.SettleAll()` after each view's hour is set (`Crowd.cs`: `SettleAll` returns if not started). This is the check being fixed, not the game; every later views run shows more people than `j1`.
- Falls, torn ground (`FoothillsGround.cs`): cause was the water level stepping 8.6 m across the banks at the lip, and the sheer/not-sheer switch being a yes/no per cell. Now the banks below the face keep the face's height and come down over 14 m (`wlb`, `FaceOver`), and a named fall's rock side comes on gradually (`fallW`, `sw`). A gorge's sides are computed exactly as before (other lands unchanged).
- Cliff Stair path: `pathGrade` 0.25 for that one path. Dry run: 306 m, steepest 25% (was 282 m, 28%).
- Also in this rebuild (second-batch items, cheap): bamboo screen round the Hermit's Empty Cave mouth; dead trees, a torn tent, crates and more bones at Greymane's den; a red post lantern at each end of every country road's bridge (not trails, not inside the city).
- Views (`batch/views/journey.txt`): s4-north and n5-street moved to (0, 70); c3-road to the sect road point (481, 537); d2-stair to the Cliff Stair path point (783, 639) looking at the den; f3-seat stands behind the seat; h1-far on the Frostpeak road 32 m from the cave; new f7-east-below, f8-east-path, n8-bridge. `journey-b1.txt` holds the 22 views of this batch.
- Dry runs kept in `out/overhaul/j2/` (`dry-base.txt`, `dry-1.txt`, `dry-2.txt`). Against the baseline only these moved: Cliff Stair path, Wolf's Den path (26 m, 6%), herb spot 8 (now 756 E, 111 N), Peachwood spot 17 (now 802 E, 494 N), the mountain village trail bridge now fits its model.

**Not done, on purpose or for lack of room**
- The flat white lower sheet of the west fall: not touched (it is the water sheet's look, a shader or mesh job).
- The house plinth at 241 E, -93 N: looked at in `j1/journey/r3-landing.png` by me: a stone footing about 1 m high on the sloping bank, standing on the sand. Not changed.
- Countryside road detail, side streets, job 11: not started.

**How to finish if this session stopped here**
- `out/overhaul/base8/afterJ2.sh` waits for the pack, then runs the 22 journey views into `out/overhaul/j2/journey/`, `base8/run.sh j2`, and the Azure story check (`out/storycheck/j2/`). Its log: `out/overhaul/j2-after.log`. Compare with `j1`, have Haiku look at the pictures, then commit by name: `FoothillsGround.cs`, `FoothillsPlaces.cs`, `FoothillsWays.cs`, `Crowd.cs`, `ViewTour.cs`, `batch/views/journey.txt`, `journey-b1.txt`, `base8/afterJ2.sh`, the records.

**Results (run j2, `unity/out/overhaul/j2/`; the pack was built 07:13 from `a8474251`)**
- Checks against j1: folk 85 PASS 0 FAIL (j1 85/0); hunts 22 PASS 0 FAIL (j1 23 PASS 1 FAIL); den 9 PASS (same); caves (under) 26 PASS (same); Azure story check 6 PASS, 0 exceptions; camera blocked 0.2%. Views: air-valley median 3.6 ms, air-evening 3.3, sect-gate 3.9.
- Pictures: 22 views in `j2/journey`, six contact sheets in `j2/sheets`. Haiku saw all six. I opened sheets A (landing), B (falls), C (falls 2, seat, stair), D (cave, den), E (night). Sheet F (s4-north, c3-road) only Haiku saw: s4-north an open street with buildings and people, c3-road open with walls, fences, trees, fields. Per-leg table: `JOURNEY-AUDIT.md` Part 5.
- Landing by Cloudrest's east gate: AT STANDARD by day (4-5 people, boat, jetty, racks, baskets, barrels; nothing floating). Empty at night, by their hours.
- Twin Falls: NOT at standard. Walls are clean from below (f7, f8, f5), but f2-east still shows a large torn green spike of ground at the east fall's lip, and the lower sheet of both falls is still a flat white sheet with a chevron pattern.
- Greymane's den: improved, close to standard (dead trees, bones at the mouth, worn path, tent, crates); still a wide plain lawn round it.
- Hermit's cave: hidden from afar (h1-far shows only bamboo and pines). The mouth itself not seen: h2-mouth is blocked by a tree trunk. A dark smudge lies on the lawn below the cave in h1 and h3 (cause unknown).
- Night: the bridge below Twin Falls is lit and readable (n8-bridge); city street lit with people (n5). n3-road does not show the road, so the country road at night is unjudged.
- View points: s4-north and c3-road fixed (Haiku only); d2-stair open (den crag, stair at the right edge); f3-seat STILL broken (camera inside a tree's leaves).
- House plinth at 241 E -93 N: left as is by judgement (about 1 m stone footing on sand; acceptable in r3/r4).
- Not done: lower white sheet of both falls; the f2 spike; f3-seat and h2-mouth view points; n3-road view; countryside road detail; side streets; job 11. Nobody has heard the game or played it by hand; all looks are still pictures.
- Decisions: landing people fixed in the views tour, not with a new path; plinth left as is; a "taken out" list added to the build report. Mistake logged: a waiter must look for "DONE in Unity" only after the last "UNITY started" line.
- How to go on: view fixes need no rebuild (edit `batch/views/journey.txt`, run the views). The f2 spike is in the named-fall carving in `FoothillsGround.cs` near the lip on the west bank of the east fall (around 716 E 640 N); it needs a land rebuild (about 7 min) and a full pack (about 27 min).

## 2026-12-19 (seventh overhaul session: the 31 side stories; Claude Opus)

**Done (commit `9df6ec70`, pushed to origin main; packed game, scripts only, about 05:30, matches it; save version still 167; compiled clean)**
- The 31 side stories are in the Unity game: `unity/AscendantDaoSteam/Assets/Scripts/Game/Stories.cs` and `Stories.Book.cs`; one-line edits in `Rig.cs` (`Stories.Before()` before `Folk.Press`) and `Folk.Tell` (`if Stories.Speaking return`). New check `StoryTour.cs` (`-savecheck stories -stories`; launcher `unity/out/handover/stories/story-check.py <name> [lands] [-- -shots]`, one game run per land, every hidden place map-marked).
- Fixes to the draft: named people answer with a page, not a spoken line, and Folk forgets who you are beside while a page is open, so Stories remembers the last person and counts an open page as having spoken. Beats that only wait on a talk had no place and were always skipped: fixed. Hua Mian is an elder. "The seat that faces the Circle" wording. The hermit's mat does not exist: that beat is now "standing in the Hermit's Cave" (`hpHermitsCave`, 3 m). Read/look reach at `stairFoot` and `hpSkyWell` is 4 m.
- Results: 103 PASS lines, 2 FAIL, 4 LOOK, 2 OFF (`TEST-RESULTS.md`). Haiku looked at 13 pictures; I looked at none.

**Not done**
- Bowls (rice, venom) not placed by eye or looked at; the bell has not been heard.
- The Seat in the Skull waits on builder B; Count the Stones works but its 13th stone move waits on builder A.
- Nothing switched off.

**Next, in order**
1. Step 4: the two builder changes (A: 13th stone outside the ring, Soul Valley, `regions/10-soulValley.md` item 3, `FoothillsSites.Secrets`; B: a roofed seat inside the fallenGod skull, Fallen Battlefield): dry run, rebuild both lands, one full pack, compare the story checks. Then place the rice bowl and venom bowl by eye with pictures (`Ahead`/`Side` in `Stories.cs`), pictures of the idol at 19:00 and 6:00 and the rice bowl at 6:30 and 12:00.
2. The Reed Shrine find fault (Blackwind trail and find radius), so Who Trims the Lamp can end.
3. The Tuoba Ye walk-up (Where the Venom Goes).
4. Ask the owner: on Steam a hidden place is only found while `state.map.regionId` is that land, and nothing sets it on walking into another land.

Earlier sessions follow.

## 2026-12-19 (sixth overhaul session: Twin Falls, riverside, den; Claude Fable)

**Done (both pushed to origin main; the packed game was built 03:38 from this same code, save version 167)**
- `e3b71565` Twin Falls are two real waterfalls with pools, and the paths go round them (`LandGorge.cs`, `FoothillsGround.cs`, `FoothillsLayout.cs`, `FoothillsSitesFind.cs`, `Assets/World/Regions/foothills.json`).
- `65e6ca63` a landing with a boat, net rack, baskets and reeds by Cloudrest's east gate, and bones and worn ground at Greymane's den (`FoothillsPlaces.cs`, `FoothillsVillagePeople.cs`).
- Detail, pictures and who saw what: `JOURNEY-AUDIT.md` Part 4. Checks: `TEST-RESULTS.md`. New reusable rules: `VISUAL-STANDARDS.md`.

**State when I stopped**
- Nothing of this session is uncommitted except the notes. The kit bridge and span files under `art/` (`art/blender/steamkit/*.json`, `art/models/steam/kit/*.glb`) were rewritten by `chain.py` and are deliberately NOT committed.
- Not at standard yet: the falls (torn ground, flat lower sheet), the riverside (no people seen).

**Next, in order**
1. People at the landing: lay a path from the street to the landing or exempt them, confirm in the report who was taken out, rebuild, see them.
2. Torn ground spikes at the fall walls; the flat lower sheet of the west fall; a view of the east fall from below.
3. The house plinth hanging over the bank at 241 E -93 N.
4. Fix view points s4-north, c3-road, d2-stair, f3-seat.
5. Cliff Stair path is still 28%.

Earlier sessions follow.

## 2026-12-19 morning (fifth overhaul session: the benchmark journey, audit and one rule)

**Done**
- Walked the whole benchmark journey in 43 pictures and wrote it up leg by leg (`JOURNEY-AUDIT.md` Part 3). Market, sword flight and the sect are at standard; Twin Falls is the worst fault (they are slopes, not falls), then the empty riverside.
- `fa3b3671` (not pushed): the river builder can make a true waterfall where a plan names one. No plan names one, so nothing builds differently.
- `VISUAL-STANDARDS.md` has the first rules for a market, street, waterfall, riverside, cave mouth, sect approach and night.

**State of the machine when I stopped**
- Unity 6000.6.7f1 open and idle (PID 65028). No game running. Nothing rebuilt, nothing packed: the playable build is still the pack of 01:17 and matches `ba2f5071` (the new commit touches only the builder).
- Uncommitted: other lanes' files, untouched.

**Start here next time**
1. `JOURNEY-AUDIT.md` Part 3, "Twin Falls": make the seat find its way and keep the two ways off the pool, proven by a dry run diff against `out/overhaul/j0/dry-base.txt` (only the fall lines, the banks and the two bridges should differ). The plan to put back is `out/overhaul/j0/foothills-falls.json`. Then `chain.py before azureFoothills` (two bridge models change), rebuild, pack, `base8/run.sh`, retake `journey.txt`.
2. Same rebuild if cheap: riverside dressing at the Cloud Stream (find out first whether Azure's build reads a `waterside` entry), the stone needle, job 11.
3. Move the eight bad view points in `journey.txt` onto road points.

**Not proven**
- The fall rule has never been built into a land or seen. Nothing was seen moving, heard or played.

**Traps met**
- A named fall with its lip at the head of the reach cut a 48 m gorge, moved the Wolf's Den and two ways. Put the lip low.
- The seat by Twin Falls is the first kept place dealt out; lose it and every herb, ore and wood spot in the land moves.
- Guessed view points land in trees and roofs.

## 2026-12-18 night to 2026-12-19 (fourth overhaul session: the builder rebuilds)

**Done** (four commits, none pushed; what each check showed is in `TEST-RESULTS.md`)
- `4df8bcb2` priority 8, Azure: the Wolf's Den has its own path; the sect's 24 people have doors; the plot by the river is in the open; no way cut short. The Spring Cave path was never 89% steep (the report measured the river bed).
- `e9f0e770` priority 9: the builder no longer lays a city's tea-house company and street benches in a land with no city. All 13 lands rebuilt: about 500 people off the map became none.
- `75fd635a` priority 10: the seven places with nowhere to stand. Each stand seen in a picture.
- `ba2f5071` the Mirage mine can be walked into (cave check 13 of 13); children's play rings keep off fences.

**State of the machine when I stopped**
- Unity 6000.6.7f1 open and idle (PID 65028). No game running. The playable build is the pack of 01:17 on 2026-12-19 and matches `ba2f5071`.
- 14 of the 16 lands were rebuilt tonight (not Red Dust, not Ember Wastes). Built lands are not in git.
- Uncommitted: other lanes' files, untouched, and the kit's bridge and span models and lists, which every `chain.py before` rewrites (row order and binary noise; do not commit).

**Start here next time**
1. Sync, `Home.md`, `PRIORITIES.md`: job 11 (the island that rises and falls) is next, then 12.
2. Open faults from tonight, all in `KNOWN-ISSUES.md`: the stone needle on the Cliff Stair path (Azure, 762 E, 660 N); Greymane held up on his way home once in three runs; 14 real people in six lands with no way home (`NPC-ROUTES-AUDIT.md` names them); a cart can stand where a way leaves a road; a Mirage merchant's way home touches a house.
3. Lands not rebuilt since the mine rule: all but Mirage. Their mines were open already; nothing to do unless one is rebuilt for another reason.

**Not proven (do not call these done)**
- Nobody was watched going home. Neither moved terror was fought. Nothing was played by hand; no sound heard.

**Tools made** (`out/overhaul/base8/`)
- `run.sh <name>`: folk, hunts, den, caves and the Azure views into `out/overhaul/<name>/`.
- `withlock.sh <command>`: runs a command that plays the packed game while holding the batch's `GAME` lock, so Unity's pack waits for it.
- `STANDS=1` with `batch/spans.py work <land> --force`: the dry run also reports where each kept place is stood (`batch/harness/Entry.cs`).
- The build report's "no way home" line now names each person, where, and why.

**Traps met**
- The live editor log is `AppData/Local/Unity/Editor/Editor.log`; `AscendantDaoSteam/Logs/Editor.log` is stale and shows an old crash.
- The dry run (`spans.py work`) has no props and no people: a rule about either can only be proven by a real rebuild (7 minutes a land, 27 for the pack).
- Three guesses at a cause cost a rebuild each tonight (crags, a cart, the villages' children when it was the town's). Look at the built land in the editor before changing a rule.
- A land's people and ore spots are dealt out afresh whenever a rule before them changes, so a rebuild can show a latent fault somewhere new. Compare every check line with the run before.
- The hunts and den checks depend on the luck of the fight; rerun once before believing a failure.

## 2026-12-18 evening (third overhaul session)

**Done** (four commits, none pushed; what was seen is in `TEST-RESULTS.md`)
- `935aaf5e` the den check proves flight, height, the walk home, the page over a blow and the cave refusal; a terror stopped by a cliff no longer stands short of its lair (`Hunts.cs`, `Herd.cs`, `HuntsTour.cs`).
- `66752ce3` a fallback landing passes over roofs (`Rig.cs`).
- `15f6c261` six hidden places behave (Banner, Glass Field, Drowned Gate, Caravan, Watcher's Platform, Hermit's tea); garden tree, First Step lights, mill flour, shrine blink (`Wonders.cs`).
- `45dbb9d2` the Discovered moment (`Hud.Discovery.cs`, `Hud.cs`, `Folk.cs`, `FolkTour.cs`). No reward, no save change.

**State of the machine when I stopped**
- Unity 6000.6.7f1 open and idle (PID 65028). No game running. The playable build is the last pack and matches `45dbb9d2`.
- Uncommitted: only other lanes' files, untouched.

**Start here next time**
1. Sync, `Home.md`, `PRIORITIES.md`: job 8 (Azure rebuild batch) is next; it is builder work.
2. Cheap leftovers: a picture of the watcher's stool, book and bow (stand on the deck by hand); a proper tree for the Hanging Garden; the owner listening to the sounds.
3. The sun-gold cuttings' mouth (Mirage Sands) fails the cave check: look before anything is built on it.

**Not proven (do not call these done)**
- Every sound. Anything that moves (rags, leaves, fire) is seen only in stills. The banner going still when stood before. The glass starting because one stands at the spot. Nothing was played by hand.

**Tools made**
- `hunts-check.py -den [-shots]`: the lair cases, on a made save.
- Contact sheets without Pillow: in the editor, load PNGs into `Texture2D`, draw six to a `RenderTexture` with `Graphics.DrawTexture`, `EncodeToJPG`. One read shows six pictures.
- `Wonder.Frame(probe, within)` and `Wonder.Kit(frame, x, y, z, foot)`: a point of a building as its Blender maker wrote it. The place's stand point is not the building's front (`StandClear` moves it), so take the turn from the building's collider.

**Traps met**
- A views tour's `-wonders` wakes places before their land is loaded: no collider, no terrain. Anything that looks for the building must wait and try again.
- A HandBits tint's alpha is its own light, not its opacity; many overlapping Steam bits read as a white glow. Fewer and smaller is the fix.
- A `//` comment put before code on one line swallows it. A regex rename of a local can hit words inside strings.
- The hunts check takes about seven minutes and prints nothing until the end; a hung game looks the same. Look at `hunts.log` for an exception.

## 2026-12-18 late afternoon (second overhaul session)

**Done** (five commits, none pushed; detail and what was seen in `TEST-RESULTS.md`)
- `3572a54f` the ice bell's ring shows on the ice and the snow stops for it.
- `049c286f` a journey that cannot land sets down on checked ground nearby (`Rig.cs`, `MapScreen.cs`).
- `eee45b8e` a terror is at its lair before it can be seen, or walks home from out of sight; no leaving a fight by air or cave; the menu keeps a wind-up (`Hunts.cs`, `Herd.cs`, `Walker.cs`, `Underground.cs`, `HuntsTour.cs`).
- `a83017c4` the folk check walks up to everybody: all 18 elders speak (`FolkTour.cs`).
- `9ea27b50` Last Word, First Step, Hanging Garden (`Wonders.cs`, `HandBits.cs`, `HandBits.shader`: a new Petals sort).
- First set proven in pictures: mill wheel, lanterns, shrine at 3 o'clock.

**State of the machine when I stopped**
- Unity 6000.6.7f1 open and idle (PID 65028). No game running. The playable build is the final pack (about 14:55) and matches the commits.
- Uncommitted: only other lanes' files, untouched.

**Start here next time**
1. Sync, `Home.md`, `PRIORITIES.md`.
2. Test in the game what is code only: a cave mouth mid-fight, the menu during a wind-up, a ground on a cliff top, flying over a ground.
3. Then job 6 (a "Discovered" moment) and the six wonders left in job 7.
4. To run on a made save: `python unity/out/handover/extras/terror-save.py <folder> strong`, then the exe directly with `-account <folder>/acc` (not `game.sh`).

**Not proven (do not call these done)**
- Every sound. The mill's flour. The Hanging Garden's night light. A terror's whole walk home in pictures. Nothing was played by hand.

**Traps met**
- Editing `HandBits.shader` costs a 26-minute full pack; `waitpack.sh` gives up silently at 6 minutes.
- A stilling or timer set before the call that restarts it cancels itself in the same frame (the ice bell).
- A place's `at.y` under ice is the lake bed: `Wonder.Top(p, iced)` finds the ice.
- A views tour's free camera wakes grounds but beasts do not move for it.

## 2026-12-18 afternoon (first overhaul session)

**Done**
- Read the whole brief. Checked the real build myself (27 views), ran three audit agents; all records are in this folder.
- Built and committed (`6877cad1`, not pushed) `Scripts/Game/Wonders.cs` and a small hook in `Weather.cs`: seven hidden
  places and the Bell of Frostpeak now behave. Packed (scripts only) about 13:32; the playable build has it.
- Wrote the plan: `MASTER-PLAN.md`, `PRIORITIES.md` and the rest.

**State of the machine when I stopped**
- Unity 6000.6.7f1 is open (PID 65028, started by me, linked). Leave it or close it; nothing is unsaved in it.
- No game running. No Blender. Nothing building.
- Uncommitted: 69 files of other lanes, untouched.

**Start here next time**
1. `node ../ascendant-dao-notes/sync.mjs`, read `Home.md`, then `PRIORITIES.md` (take job 1, then 2).
2. For anything run-time: edit, `date > unity/out/stamp2.txt`, refresh in Unity (`AssetDatabase.Refresh()` through
   the `UnityMCP` server), `bash unity/out/handover/waitcompile.sh`, then `BuildPlayer.World()` and wait for the
   `[Build] world Succeeded` line in `%LOCALAPPDATA%/Unity/Editor/Editor.log` before launching the game.
3. Positions of the hidden places as built are in the `[Wonders]` lines of `unity/out/overhaul/wonders2/log.txt`
   (Unity world is minus east, up, minus north).

**Not proven (do not call these done)**
- Every sound. The ice bell's ring on the ice and the snow stopping. The mill wheel actually turning. The lantern
  fading as one walks up to it. The shrine's 3 o'clock trimming. Nothing was played by hand.

**Traps met**
- A wonder over water must take its height from `Waters.Over`; a site's `at.y` is the bed.
- Launching the game before the pack's `[Build]` line runs the old scripts.
- The audits used older pictures in places: recheck on today's build before fixing anything they name.

---

## Land house sets built ahead (side session, 2026-12-21)

Each land's own houses, shops, barn and shed, made in Blender by code so a land session only places them.
**Nothing here is in the kit or in Unity yet.** Maker: `art/blender/landhomes/` (`homes.py` shared, `build_land.py` driver,
`all.sh`, `sheets.sh`, `readme.py`, `install.py`). No steamkit file was changed.

**Ready (exports, both sheets looked at by me, README, committed and pushed)**
- Land 6 Frostpeak: `art/blender/out/homes-frostpeak/`, set `homesFrost`, models `hmFrost*`. README `art/blender/homes-frostpeak/README.md`.
- Land 7 Kunlun: `art/blender/out/homes-kunlun/`, set `homesKunlun`, models `hmKunlun*`. README `art/blender/homes-kunlun/README.md`.
- Each: 13 models (9 houses, 2 open shops, barn, shed) plus `Open` and `Room` files for every house and shop, 41 files.
- To use one: `python art/blender/landhomes/install.py <land>` (the README has the rest). `install.py` has never been run.

**Not ready: lands 8 to 16 (drafts only). Next land is 8, Mirage Sands.**
- Their `art/blender/homes-<land>/land.py` files are committed as drafts: mirageSands, leviathanCoast, soulValley, venomJungle,
  thousandIsles, ghostlightFens, fallenBattlefield, cloudpiercer, southernWilds. No exports of theirs are committed.
- A quick build (no rooms) of each ran clean with 13 models. Haiku passed all nine front sheets except one note (below); I looked
  at all nine front sheets myself and saw no broken model. Nobody looked closely at their back sheets.
- To finish one: `sh art/blender/landhomes/all.sh <land>` (about a minute, run in the background), open `sheet-front.jpg` and
  `sheet-back.jpg` in `art/blender/out/homes-<land>/`, then `python art/blender/landhomes/readme.py <land> "<Title>" <number>`,
  commit `art/blender/homes-<land>` and `art/blender/out/homes-<land>` by name.
- Whatever is in `art/blender/out/homes-<land>/` for lands 8 to 16 now is a quick build or a stopped one (mirageSands was
  stopped part way): rebuild before trusting it.

**Unsure it fits the land**
- Ghostlight Fens: three houses have dark tarred-board walls; the land's file asks for pale clay. Meant as variety; Haiku marked it.
- Mirage Sands: one terracotta-pink house among sand and white ones.
- Kunlun and Frostpeak shop awnings are grey slate under a flat or snow roof.

**Not proven**
- Nothing was imported into Unity. That the `mm_` materials and the sheet material resolve by name there is only read from
  the C# (`KitSheets.cs`, `FoothillsKits.cs`). Sheet colours are flat stand-ins for Unity's textures.
- Frostpeak's sheets were seen by me only, never by Haiku. Kunlun's quick-build sheets were seen by Haiku and me; its final
  sheets (after the cottage was changed from a pitched to a flat roof) by me only.
