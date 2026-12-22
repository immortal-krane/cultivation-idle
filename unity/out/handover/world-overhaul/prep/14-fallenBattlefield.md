# 14 Fallen Battlefield: ready to build, 2026-12-21

Plan: `prep/plans/fallenBattlefield.json` (today's plan, edited). Views: `prep/views/fallenBattlefield.txt`, 42.
**Not built and not seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.
**Checked by script, 2026-12-21** (no Unity): the plan parses; every model is in the kit or the set; the four patches below go on one after another in a copy; no arch, halt or seat stands in water, in a house or off the land's own tiles; no arch's foot is on another road; nothing set round a place is in water, in a house, on a road or on a path. No two house plots touch. This used the ground of the last dry run (12-18), so places the new plan moves are checked on the old ground.
**Dry run: passes** (another session's private copy, 2026-12-21, 23:12 to 23:28, with every house set in place; results read 12-22). Every house of every town placed, roads and bridges as today, no building on a road, no cabin or old farmhouse left. **Changed after that run, not yet run again:** the waystones of three halts and the tent and fire of the shore halt, which reached onto the road's edge and would have been left out without a word; and `seatCreek`, held at (917, -3101), where it is today, because it had moved 718 m by itself.
`shared-homes`, `border-country`, `small-fixes` and `stories` are **already in the project**. Do not apply them again.

## Run it, in this order
**The dry run's own fix is in:** `batch/harness/ready.py` already has the two lines from `prep/SCHEDULE.md` ("First"). Do not add them again.

From the repo root:
```bash
python art/blender/landhomes/install.py fallenBattlefield
cp unity/out/handover/world-overhaul/prep/views/fallenBattlefield.txt unity/out/handover/batch/views/fallenBattlefield.txt
```
1. **House set.** `install.py` copies 41 models and `steamKit_homesField.png` (2048) into `art/models/steam/kit/`, `homesField.json` into its `sets/`, and joins `kit.json`. It must print `joined steamKit_homesField 41 models`. It refuses a set that is not whole and then copies nothing.
2. **Kit export.** The `fallen` set (Blender, about 10 s). Nothing to run by hand: step 5 does it, because this land has four bridges. It writes the set's `.glb` files and `steamKit_fallen.png` into `art/models/steam/kit/` and its part of `kit.json`. It brings the hollow skull of the Fallen God, with its stair and shelf. By hand: `blender --background --factory-startup --python art/blender/steamkit/build.py -- --set fallen`.
   **Code patches,** once for the group, from the repo root, in this order (skip one when `git apply --check -R` on it passes: it is in already):
```bash
git apply unity/out/handover/world-overhaul/prep/stories-13-16.patch
git apply unity/out/handover/world-overhaul/prep/stories-models.patch
git apply unity/out/handover/world-overhaul/prep/model-seats.patch
git apply unity/out/handover/world-overhaul/prep/seat-face.patch
```
From `unity/out/handover`:
```bash
python batch/spans.py work fallenBattlefield --force
mkdir -p ../overhaul/x-fallenBattlefield && cp batch/run-now/unity/out/fallenBattlefield.json ../overhaul/x-fallenBattlefield/dry0.json
cp world-overhaul/prep/plans/fallenBattlefield.json ../../AscendantDaoSteam/Assets/World/Regions/fallenBattlefield.json
python batch/spans.py work fallenBattlefield --force
```
3. **Two dry runs**, 1 to 2 minutes and about 1 GB each, no Unity: first today's plan, saved as `dry0.json`, then the new plan. Never beside a pack or the game. They write `batch/run-now/unity/out/fallenBattlefield.json`, `-report.txt`, `-road-ways.txt`, `-place-ways.txt`. Compare the two with a copy of `unity/out/overhaul/v1/cmp.py` (change its two file names in line 2).
4. **Expect in the second report:**
   - Roads 18 on the report's line (23 in the JSON), bridges 4: the same as the first run. Banner's Rest 18, The Iron Line 14, Last Well 13, countryside 5: all placed.
   - `a gate over` 7 times (was 4), all `warArch`; no `cinderGate`. 102 places (was 95): the seven halts.
   - Kept places: 4 fish, 5 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 11 meeting, 17 ore, 6 seat (7 with the skull's, once `model-seats.patch` is in), 3 secret, 12 shelter, 2 wood. Same counts as today. Shelters, meetings and gathering spots do move, some by kilometres: that is the search finding new room, not a fault.
   - The war pieces: 88 before, 88 after, none on a road. The Banner That Will Not Fall is near (3916, -3770), 713 m from where it was. **On purpose**: do not hold it. `the seat on Ash Creek` stays at (917, -3101).
   - A roof is 91 m away on the roads on the whole (was 101), but 559 m at the worst (was 429).
   - The hunting ground of the Revenant Lines moves 200 m.
   - `models used` names `hmField…`, no `cabin…`, no `farmHouse…`. No `no kit model fits`, no `with no model`.
```bash
python batch/chain.py before ghostlightFens,fallenBattlefield,cloudpiercer,southernWilds
```
5. **Before Unity**, about 8 min for the four. It dry runs each land, builds the bridges' models and the lands' own sets in Blender, then writes `batch/chain/unity-<batch>.cs`; it prints the name. For this land alone, give only `fallenBattlefield`.
6. **Unity.** Run that file's text as ONE `execute_code` call (codedom, safety_checks false). The call may answer "failed" and still run: go by `batch/log/batch-<batch>.txt`, lines after this run's `UNITY started`, to `DONE in Unity`. This land takes about 6 min; the join 3, the pack 27.
7. **After**, in the background: `python batch/chain.py after ghostlightFens,fallenBattlefield,cloudpiercer,southernWilds`. Kept places, border and town walks, pictures, contact sheets; summary in `batch/log/batch-<batch>-summary.txt`.
8. **Stories**, when nothing else runs: `python stories/story-check.py c1 fallenBattlefield`. Results in `unity/out/storycheck/c1/fallenBattlefield/`.

## Checks
Must hold in the land's report and check files (`unity/out/fallenBattlefield-*-check.txt`):
- Place check: 140 ways, 0 cut short. Road check: 118 ways, 0 cut short. **Clean today; keep it so.** The new numbers are higher by the ways to the halts.
- Village check: 0 walk into something, 0 off the ground, 0 with no way home. Read the report's `homes:` line too: the village check has said 0 when it did not.
- Border check: 0 steps over 2 cm.
- Way check: 0 walks touch a thing. Camera: 0 blocked.
- Stories: `unrustedSword`, `generalStands`, `standardBearer`, `twoBanners` and the two beats of The Seat in the Skull finish, 0 exceptions. `laid` needs a won fight: LOOK in a tour is expected.

## Pictures and what each must show
Take the old land once first, for a before and after: `prep/fresh-pictures-13-16.md`.

| Views | Must show |
| --- | --- |
| `godAir`, `red-air`, `wide` | at least three ground colours, not one flat orange-red; no pink trees, no dark green banyans |
| `town-air`, `arrive`, `rest-st1`, `rest-st2`, `rest-night` | a camp town in dark timber, trodden ground, weapon racks; no log cabins, firs or cabbages |
| `iron-air`, `iron-st1`, `iron-st2`, `well-air`, `well-st1`, `well-st2` | the same set; dead trees, no green ones |
| the seven `b-` views and their `-back` | a war arch square over the road, both feet on the ground; the halt beside it; colour changes slowly, not in a band |
| `fallenGod`, `godHand`, `godFace` | the way in under the ear, on the side of the open hand; a lamp on the shelf behind the broken eye |
| `swordGrave` | the swords in the open, lanterns and spears beside them |
| `lastBanner`, `generalsSeat`, `generalsSeat-night`, `generalsMound`, `cairn` | nothing hides them; the cairn is uphill and west of the wood |
| `seatSand-banner` | the standing banner, about 180 m off, on red ground with sand behind |
| `seatScarlet`, `country1` to `country3` | thin dry grass, dead trees, no blossom |

## Faults
Pictures: `unity/out/batch-fallenBattlefield-thousandIsles-views-fallenBattlefield/`, 2026-12-17 21:05. The land was rebuilt later (report 12-18 20:08), so look again first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| godAir, red, godCourt, ironLine, town, wide | one bright flat orange-red to the horizon | duller base, and thirteen new patches: ash, churned clay, straw, black diggings, scorched hill |
| arrive, town, street | Banner's Rest is a log-cabin village among green firs, with cabbages | `homesField`, trodden camp ground, dead trees, weapon racks |
| ironLine, lastWell | Azure and northern houses, firs, green trees | the same set and planting |
| swordGrave | red bushes and trees stand in front of the swords | a clearing round it, lanterns and spears beside it |
| brokenBanner | a small banner on a green meadow under pink trees | moved to the last red ground before the sand, dead tree, spears, stones |
| generalsMound, lastBanner, longestBridge, war53, wide | pink blossom on a battlefield | no blossom |
| lastBanner, godAir, red | dark green banyans dotted over the red | no planted banyans; the wild ones become dead trees (`lone`) |
| to-blackwindMarsh, -fens, to-ghostlightFens | bright lawn meets red in a band | green made duller and faded wider, `border` entry |
| to-redDust | mustard-yellow field between two red lands | the Red Dust's own grass colour |
| the seven border views | nothing marks a border | arches and halts |

Good, leave alone: the god and his court, the ring of walls, the mourners' tents, the general's black banner, the timber bridge.

## What the plan changes
- **Ground:** as above. The three village patches keep the grass thin and the earth trodden.
- **Trees:** `blossom` 0, a swap list, more dead trees and fewer red ones. `wayside: "dry"`. Groves are low red twisted trees and lone ones dead (`grove`, `lone`). `bare` 0.15: no ferns or flowers on the barest ground.
- **Houses:** `homesField` everywhere, `dust` 0.45 to 0.55.
- **Arches:** `warArch` on all seven roads out, 30 to 55 m inside the border: marsh (46, -3428), Red Dust (2358, -2611), jungle (2958, -4239), Mirage (4553, -3992), Fens (303, -4725), under the battlefield (552, -5482), shore path (1065, -6438). The four old `cinderGate`s were Emberwaste's gates and stood 260 to 860 m inside; they go.
- **Halts:** seven, `haltMarsh` to `haltFensShore`, added last in `places`.
- **The Banner That Will Not Fall** moves from (3321, -4162) to near (3950, -3720). Its own hint says "east, past the last of the swords", and Feng Xiao says "where the sand starts". The seat where the sand begins (3772, -3661) then looks at it, 190 m off. Moving it can shift the war pieces placed after it; compare the lists.
- **Dressed:** Sword Grave, Last Banner, Generals' Mound.

## Other recorded faults
- Paths: 140 place ways and 118 roads, 0 cut short. People: 0 with no way home. Camera: 0 blocked. **Clean; keep it so.**
- Red Dust road 17% where the limit is 13%. Noted only.
- Stand-offs: the god 38.5 m, the Sword Grave 13.5 m, the unrusted sword 9 m, the General 7.5 m. Look at the first after the build: that is far to "find" it from.
- Least rain cover of any land, a roof every 101 m on average. The halts are shrines, and whether they count as cover is **unproven**.
- **The skull is hollow now** (made in Blender, owner said yes; it comes with step 5; not seen in Unity). The way in is under the ear on the side of his open hand; a
  stair goes up inside to a shelf 6.8 m over the ground, with a mat, a lamp and a roof, looking out through the broken eye over the field. Both stuck beats of The
  Seat in the Skull need the seat itself, by name. That is `model-seats.patch` and one key in this land's plan, already there:
  `"seat": {"id": "seatSkull", "name": "the seat in the skull", "at": [-57.6, 3.3], "up": 6.8}` on `fallenGod`. How to check it: `stories-models.md`.
- The three secrets use the shared props. Kit work.

## Side stories
Typed in `stories-13-16.patch`. They compile; none was played. More: `stories-13-16.md`.

| Story | State |
| --- | --- |
| The Unrusted Sword | ready; all four beats go by finding or talking |
| What the General Would Not Lie Down For | ready; stood at from 7.5 m, the beat asks 45 m |
| The Standard-Bearer's Grave | ready, with the changed line: "West of the wood, up by the Generals' Mound, a small heap of stones." The cairn is at (696, -3948), the seat at (919, -3973) |
| The Seat in the Skull (built) | needs `model-seats.patch` and the hollow skull |
| Two Banners (built) | left as it is; see "For the owner" |

## House set: made
Whole: 41 models in `art/blender/out/homes-fallenBattlefield/`, looked at from front and back in Blender. **Not installed, not seen in Unity.** The roof edges are dark old timber, and the roof stones are real stones lying on the slope.

## Sharing a pack
Group C of `prep/SCHEDULE.md`: lands 13 to 16, one join and one pack, about 1 h 20 to a playable game and 2 h 45 to all checks done. Its borders with the Fens are inside the group, so they are walked once for both.

## For the owner
Nothing here blocks the build. One question is **open and left as it is**: the words of Two Banners. Feng Xiao says the far banner "is lying down"; the model stands. **My recommendation: change the words to match the standing banner.** Feng Xiao: "There is another one, east, where the sand starts. It has no business standing." The find: "Cut through at the knee, and still up. Two armies, and the field kept both."

## Hidden finds of its own: made, 2026-12-22
`fieldCairn`, `fieldChest`, `fieldSword` each have their own model, whole and searched. Put in once for all lands before this one is built, as `finds.md` says; without it the old five pieces stay and nothing breaks.

## Unproven
- The walk up inside the skull and the seat on its shelf, 6.8 m up: `stories-models.md` says how to check it.
- That the seat where the sand begins, which faces 60 degrees, shows the banner at 127 without turning the camera.
- The General may wake before the `night` line shows.

## Dry run of the plan as it is now, 2026-12-22 15:42
By the session that builds the land, with all patches in the project (**do not apply any**). Newer than every count above: one arrives at (2440, -3880) facing 60, looking into the camp; the old spot had a house 4 m off. `clumps` on six open patches, so dead trees stand in groups. No kept place moved for it. `seatCreek` lands at (914, -3095), `seatSkull` is there. Not built yet.
