# The next round: a quick pack, then the insides

Written 2026-12-23, 01:30, brought up to date 04:45, by `cleanup-1-4`, on paper. The owner: "okay keep on going the overhaul." The pack of 01:46 is done and nearly checked. **Part A starts when `lands-13-16` has finished its last walks and frame times** (about 05:30, *est.*); that session holds Unity and may close and open it (the owner's word, 01:49).
Times are from the logs of 21 to 23 December. *Est.* marks a guess. Part A's drafts were cleared by reading; none has run in the game.

**In short**

| Part | What the player gets | Machine time, *est.* | Done by, if nothing stops it | Done by, if a third more is lost |
| --- | --- | --- | --- | --- |
| **A. First quick pack**, no land rebuilt | people who run from rain and danger, blows one can feel, small birds and fireflies, smoke, lights, crafts in more lands, mines in their own rock, land sounds, a border nobody falls off, two story chains | 6 h | 23rd, 11:30 | 13:30 |
| **A5. Second quick pack**, no land rebuilt | no black lines on bare ground; sounds for deeds, beasts, people and places | 2 h 15 | 13:45 | 16:30 |
| **B1. Red Dust alone**, the trial of the great insides, and the three caverns; the clouds | the Tower of Six Roads and Kilnrow's mine to walk into, a level Caravan Rest, clouds one can fly through | 2 h 45 | 16:30 | 20:15 |
| **B2. The five other early lands**; the land beyond the border | the last 45 granaries, the mill in the water, Cloudrest, the Blood Moon halls, the grass trial | 6 h 45 | 23:15 | 24th, 05:15 |
| **B3a. Venom, Mirage, Thousand Isles, Ember** | the Mother Tree, the Buried Court, the Pearl Palace and the Furnace Palace to walk into; Saltferry level | 5 h | 24th, 04:15 | 12:00 |
| **B3b. Soul Valley, Fens, Battlefield** | no purple smears, the armoury's walls, the lamp hall, the tents, two terrors and the Fallen God come to from the front | 3 h 30 | 07:45 | 16:30 |
| **B3c. Cloudpiercer, Coast, Southern Wilds** | the hermitage, the tide tower, pagodas, stilt houses | 3 h 15 | 11:00 | 21:00 |

**About 29 h 30 of work in the 42 h 30 from 05:30 on the 23rd to the end of the 24th.** So by the numbers all of B3 fits, with 13 h over for the owner's playing, for mending and for what goes wrong. **Count on everything up to B3a; B3b is likely; B3c only if it stays quiet.**

**What sets the pace now is Unity and the game, one at a time:** seven packs of 26 to 50 minutes, some 2 h 30 of building lands, and the checks in the packaged game (about 20 minutes a land last night). Blender no longer does: all 39 insides are built and seen. The weekly usage was reset at about 01:46 and limits nothing here.

**Every run ends in a good pack, so one can stop after each.**
- Before each pack: copy the last good `unity/Builds/World` beside itself (4.3 GB; 93 GB are free).
- After each pack, first of all: `node unity/out/handover/world-overhaul/prep/faults/joined.cjs unity/Builds/World/AscendantDao_Data/data.unity3d` must say "torn: none".
- **Start no run that cannot be packed and checked by 22:00 on the 24th.** Latest starts: B3a 17:00, B3b 18:30, B3c 18:45.
- If a run goes wrong late, the pack before it is the game. Nothing half done goes in.

The table "What may run side by side" in `RUN-LIST-FINAL-ROUND.md` still holds: one Blender, one Unity, one game; no Blender while Unity builds or packs or the game is checked. Under 1.5 GB of free memory: stop.

## What was still to be drafted

| What | Needed for | State, 04:45 | If it is not ready |
| --- | --- | --- | --- |
| **`stories-chains`**, cut again (`3230e93c`), and `stories-chains-check` | A, group 7 | **drafted and cleared by reading**: the words are the old ones, both go on after `story-check-quay`. `lan-story-save` is in the live check already | |
| **The 16 places come to from behind**: `faults/stand-in-front` | on at the start of B1, after `crafts-elsewhere`. B1 Red Dust; B2 Frostpeak, Kunlun; B3 Mirage, Fens, Battlefield, Southern Wilds, Soul Valley | drafted and cleared (`REVIEW-CHEAP-WINS.md`, last section). 13 places move to the front, three great trees stay | |
| **The grass trial's code**: `faults/grass-trial` (`514ad763`), living-world | B2, Azure | drafted and **cleared by reading** (`REVIEW-GRASS.md`). It goes on with or without the ink draft | left out; see "The grass trial" |
| **Cloudrest's five**: `faults/cloudrest-five`, prep-code | B2, before Azure's dry run, and only after `insides-great` | drafted and **cleared for the dry run** (`REVIEW-INSIDES.md`, 18) | the five stay shut |

Each needs a reader who did not write it.

---

# Part A. The quick pack

**Also in this pack, cleared since** (what each needs: "Room for what is being drafted"): `2-soft-edge` first of all; fireflies and small birds after group 2 (`BirdsPaving.Run` once); `fire-light` and `lantern-strings` with group 4; `giant-roots` (one tree in Blender); `story-check-quay` before `stories`. They add about an hour, *est.*

## A0. Before anything (20 min)
1. Tonight's results are in `TEST-RESULTS.md`, and what they found is mended or written down. A fault that needs a pack rides in this one.
2. No game and no other session in the editor. Unity compiles with 0 errors **before** the first patch.
3. Copy `unity/Builds/World` beside itself once it has passed (4.2 GB). That is the way back.
4. Take the "before" pictures of a fight, a street in the rain and the ten mines from tonight's pack.

**The torn Mother Tree, before group 1** (`faults/too-big-to-join.patch`, in `KitStreet.cs`, read and cleared by `cleanup-1-4`, not compiled; its lines stand in the live file since 04:40):
1. The cause is proven from the pack of 01:46 (`1458178b`): the joined mesh of her nearest level, 73,838 points, has short point numbers, and just its last two parts have run over. Of 3,151 joined meshes hers is the only one.
2. Her saved tile is mended by hand, 2026-12-23: `Built/venomJungle/Tiles/T-18_22.unity`, `motherTree_LOD0` has lost Batching Static alone. The builder does the same when Venom is built again.
3. After the pack: `node unity/out/handover/world-overhaul/prep/faults/joined.cjs unity/Builds/World/AscendantDao_Data/data.unity3d` must say "torn: none". Then a close picture under her deck (story `barefoot`, last step).
4. **The new insides were counted, 04:40** (1,854 models in the private copy). Past 65,535 points: `motherTreeOpen` 75,714, which the same mend covers, and `cavern_soulValley` 75,283, which is safe, as caverns are never joined. Close below: `furnacePalaceOpen` 61,954. Count again if one of them is built anew.

## A1. The patches, group by group (45 min, *est.*)
Put in one group, let Unity compile, read the console: 0 errors. Then the next. Commit after each good group.

| Group | Patches in `prep/`, in order | What proves it, after the pack |
| --- | --- | --- |
| **1. Door code** | `faults/insides-great` | Nothing should change yet, as no model in the kit asks for it. In the editor: "Check the insides" gives the same count as before, and a dry run of Red Dust the same buildings, props and plants. After the pack: "folk" passes |
| **2. Life in the world** | `living-world/1-people-mind` | `bash unity/out/handover/game.sh life -savecheck life -shots`, then `weather`, `folk`, `stories`, `hunts`. Pictures: before; sword drawn; 1, 3 and 6 s after the cut; after; rain. Look for sliding feet and people through each other. By hand: land among people; lead a beast to a road. A LOOK line about shopkeepers is expected (eight in Azure) |
| **3. Fights** | `fights-and-movement/1-feel-of-blows`, `2-kinds-draw-back`, `3-night-figures`, `4-check` | `python unity/out/handover/hunts/hunts-check.py -den -feel -shots`; then as it was, with `-den`, with `-perch`. Pictures: the eight ways of drawing back and striking, noon and night. Look for glowing robes, a stuck blade, a beast in the air. Read every LOOK line, above all "no answer in the middle of a step aside" |
| **3b. The player's motions**, cleared by reading (`b48c9588`, `REVIEW-PLAYER-MOTIONS.md`) | `player-motions/1-walk-and-run`, `2-idle-jobs`, `3-check` | `node --test unity/tools/player-gaits.test.mjs unity/tools/player-surface.test.mjs`. **Before the pack: `node unity/tools/sync-models.mjs --players-only`, which must say 2 copied**; let Unity read the two models, 0 errors. After it: `bash unity/out/handover/game.sh gaits -savecheck gaits -shots`. Look at the strips: feet through the ground, the hem, the knees and the trailing arm on the sword. By hand: run down a steep hill (no falling pose), drop some 3 m from a wall (there is one), stop, walk into a run. The `-feel` hunt of group 3 comes after these, once for both |
| **4. Cheap wins** | `cheap-wins/roof-smoke`, `fen-lights`, `noon-tomb`, `boat-leaves` | `cheap-wins/plan.md`, "Checks". Pictures: Frostpeak and Cloudrest at 7, 14 and 18; the Fens at 21; the tomb at 10, 11:15, 12, 13:10 and 21; all ten landings. Measure the frame in which a boat looks for its berth |
| **5. Caves and crafts** | `caves-and-crafts/mine-rock-by-land`, `crafts-elsewhere`, `star-terrace-name`, `sit-in-caves` | `npm test -- src/steam/places.test.ts -t "star terrace beyond the Foothills"`: 1 passed. `python unity/out/handover/acts/acts-check.py -only elsewhere -shots`: seven PASS. `AscendantDao.exe -savecheck under -shots`: all PASS. All ten mines at full size; Frostpeak and Mirage may be too bright |
| **6. Land sounds** | `home-and-sound/sound-1-lands` | `node check-voices.mjs` before the pack. Frame time at a border and at the first beach. In and out of a house and a cave. **Then the owner listens**: no session can hear it |
| **7. Story chains C2, C3**. The single stories passed: Frostpeak, Leviathan, Fens (`n16a`), Red Dust (`x1f`) | `stories-chains`, then `stories-chains-check`, both with plain `git apply` | `python stories/story-check.py chains frostpeak leviathanCoast ghostlightFens redDust`: six new beats PASS, the old ones still pass |

**Tried on copies of today's files, 2026-12-23:** groups 1 to 6 go on in this order, and the kit patches of part B after them.

**Taking a group out:** 2, 3, 4, 5 and 6 each come out alone (`git apply -R`, last patch first); 3b comes out before 3, and its two copied models are made again (its README). **Group 1 does not**, once group 5 is in: take 5 out, then 1, and put 5 back; it fits without 1.

**Why the door code goes in now,** although it belongs to part B:
- It must go in before group 5. The other way round it no longer fits and would have to be cut again.
- A fault in it shows a pack earlier, with no land hanging on it.
- If it does not compile within half an hour, leave it out and go on. It must then be cut again before B1.

**Left out: home**, both patches. A player could reach the unfinished hall: "Go home" is a button on the cultivation card, and the hall is plain boxes. Leaving out only the button would ship 71 MB of models for nothing one can see. It goes in when the hall is built in Blender.

## A2. The engine, then the pack (45 min)
1. `node unity/tools/sync-shared.mjs --fresh`. `star-terrace-name` changes the engine; without this the game keeps the old one.
2. The pack: about 31 min.

## A3. The checks, one game at a time (about 2 h 45, *est.*)

| Order | Check | Time |
| --- | --- | --- |
| 1 | An older save, opened from a copy | 5 |
| 2 | `life`, then `weather`, `folk`, `stories`, `hunts` | 45 |
| 3 | The four hunts runs | 35 |
| 3b | The player's motions | 5 |
| 4 | Crafts, then under the ground | 20 |
| 5 | Cheap wins | 35 |
| 6 | Frame times, with nothing else running: Cloudrest at 18:00, a fight at night, Pearlhaven's piers, a border, a beach | 20 |

No walks and no kept places: no land moved.

## A4. Look, mend, record (45 min)
Every picture at full size. If one group is bad, take it out and pack again (31 min) rather than hold back the rest. Commit and push. **Show the owner:** a fight, a street in the rain, one mine before and after; and ask them to listen.

# Part A5. The second quick pack (about 2 h 15, *est.*)
The ink draft must be the only thing in its pack that changes the picture (but for the butterflies and birds of `2b-seen-better` and the caravan's mounds: these are small, and in both of the ink's runs). Sounds change nothing one sees, so they share it, and one pack is saved.
1. `ink-off-bare-ground`; `sound-2` to `sound-6` with their files (the ignore rule first, `git check-ignore`), `3b-bird-wings`, then `living-world/2b-seen-better`, `caravan-mounds`, and `lines-in-turn` (`6a6033fa`, plain `git apply`, anywhere in the order). 15 min. The mounds are seen at the buried caravan alone: judge the ink elsewhere.
2. The pack, 26 to 50 min.
3. Checks, 45 min: `views/ink.txt` twice; flicker and frame time against part A's pack. A town, a hunt's start and the sea for the sounds. **If the frame is slower, take the measure again with the sound off** before the ink is blamed. Then the story lines: `python unity/out/handover/stories/story-check.py a5-turns turns -- -shots` (about 3 min), and the four chain lands as in part A, group 7. Then `bash unity/out/handover/game.sh smalllife -savecheck smalllife -shots` and the same with `birds`, a few minutes: look at `smalllife-1-noon` first, then the near ones.
4. Look, record, 20 min. **The owner sees both sets of hills, and listens.**

If the ink is not liked or flickers, take it out; the sounds stay.

---

# Part B. The insides

**"Check the insides" looks at one land only**, the one in `LandCheck.Id`, and from the menu that is always the Azure Foothills. For every other land set `LandCheck.Id` first and back afterwards, or it says nothing about the land just built (found in B1).

## Which lands need it
Read from tonight's reports. Every land has something waiting, but not equally much.

| Land | Build | Granaries | Great insides | Also |
| --- | --- | --- | --- | --- |
| **B1** Red Dust | 12 | 13 | Tower of Six Roads, customs house, caravanserai, red gate | Kilnrow's own mine; the Old Customs House stood behind |
| **B2** Azure Foothills | 10 | 10 | city gate, drum tower, ward bell tower, wall towers | Cloudrest's five; the grass trial |
| Willowmere | 9.5 | 12 | canal mill, lake pagoda, stilt houses | the wheel in the water |
| Blackwind Marsh | 7 | 4 | Blood Moon hall and tower, pavilion, reed hut, stilt houses | lanterns that hang on their arms (`pier-lantern`) |
| Frostpeak | 10 | 11 | bell temple | Whitefang |
| Kunlun | 7 | 8 | | Gate of the Fallen Sect, Sword-Planted Cliff, Hollow Swordsman |
| **B3** Mirage Sands | 9.6 | done | buried court, sun pagoda, caravanserai, peak pagoda | Half-Buried Gate, Queen's Watcher, Caravan That Arrived, Thirst That Walks |
| Ember Wastes | 9.6 | done | Furnace Palace, cinder gate, red gate, caravanserai | nothing else: **the rebuild is only for these insides** |
| Thousand Isles | 6.6 | done | Pearl Palace, divers' house, both pagodas, hulk, junks, stilt houses | |
| Venom Jungle | 11 | done | Mother Tree, two perches, stilt houses | |
| Ghostlight Fens | 9.2 | done | lamp hall, seaward gate, reed hut, stilt houses | Bride of the Lanterns |
| Fallen Battlefield | 10.3 | done | camp pavilion, two tents | the Fallen God |
| Leviathan Coast | 6.9 | done | tide tower, peak pagoda | |
| Cloudpiercer | 9.4 | done | cliff hermitage, peak pagoda | |
| Southern Wilds | 9.5 | done | stilt houses | Beast Ancestor's Idol |
| Soul Valley | 9.3 | done | none | the Weeping Magistrate; `rock-specks`, `armoury-walls` |

**Truly needed:** the six of B1 and B2: granaries, the mill, Cloudrest, the Blood Moon halls. **Worth it most:** Venom, Mirage, the Isles, Ember. **Then:** Soul Valley (no inside, but two faults plain to see and a terror), the Fens, the Battlefield. **Can wait:** Cloudpiercer, the Coast, Southern Wilds.

**Not a rebuild:** the three caverns. "Make the rooms again" and a pack are enough.

## B0. Blender: about 1 h 15 left in all, *est.*
All 39 insides, the three caverns, the buried court and the armoury ruin are built in a private copy, pictured and cleared (`REVIEW-INSIDES.md`, 16 and 17). **None is in the real kit yet.** That is what is left: about half an hour of building and as much of looking, spread over the runs. The shared kit takes 8 min, a set 10 to 60 s, by last night's logs.

| Before | Build in the real kit |
| --- | --- |
| **A** | `trees.py -- jungleGiant` (`giant-roots`): a few minutes |
| **B1** | shared, `redland`, `caves`: `crossTower`, `customsHouse`, `caravanserai`, `redGate`, `redCornerTower` |
| **B2** | shared, `mire`, `mills` and the sets of: `bloodHall`, `bloodTower`, `reedmoorPavilion`, `canalMill`, `cityGateGrand`, `drumTower`, `wardBellTower`, `bellTemple`, `lakePagoda`, `cityWallTower`, `cityCornerTower`, `stiltHouseA`, `stiltHouseB`, `reedHut`, `waterMill` |
| **B3a** | `pearlPalace`, `diversHouse`, `pirateHulk`, the three junks, `motherTree`, `perchA`, `perchB` (with `tree-rails`, which is in, and `faults/mother-lanterns`, to be put on first), `buriedCourt`, `sunPagoda`, `peakPagoda`, `furnacePalace`, `cinderGate` |
| **B3b** | `emptyArmoury`, `lampHall`, `seawardGate`, the three tents |
| **B3c** | `tideTower`, `cliffHermitage` |

- **Do not build it all at once,** though it would fit in a quarter of an hour. A new model belongs in the kit only when its lands are built in the same run: `bellTemple` before B2 would leave an unseen block on its stair.
- Compare the kit with a copy from before: only the models named may differ. The log must say "SHEET kept as it was".
- The private copy `art/blender/out/_all` stays until B3 is in.

A building that is not passed when its land's turn comes stays as it is today, and goes on the list for later. **Do not hold a land for one tower.** The three junks may show nothing at first: the door code does not cover boats.

## B1. Red Dust alone: the trial (about 2 h 45 with the clouds, *est.*)
**Done 2026-12-23, pack of 14:27** (`SESSION-HANDOVER.md`, top). It took from about 09:30 to 16:05. Do not apply its patches again. In B2, look first at the clouds on a fair day over Frostpeak (`b1/clouds.txt`), at the frame times once more in peace, and run any view list with `-lighter` too.
The door code runs for the first time here, so one land carries it before five do.

| Step | Time |
| --- | --- |
| `insides-parts`, then `mill-in-canal`, `pier-lantern`, `caverns-kit`. `stand-in-front`. Then `faults/swept-towns`, `faults/caravan-rest-level` | 5 |
| Kit: copy `insides.py`, the **passed** `in_*.py` and the four `cave_*.py`; build the shared kit, Red Dust's sets and `caves`. The log must say "SHEET kept as it was". Compare the kit with a copy from before: only new models may differ | 15 |
| Dry run **with every patch on that Red Dust will be built with**; compare the kept places with `batch/x-rest-a1` (`cmp.py` there shows how; made with part A in, but without `stairs-gates`, `giant-roots` and the new kit models). **Red Dust's places are sensitive: any change to its plan or to the builder after this means the dry run again.** Above all `redDustUrn`, `land_redDust_0`, `customsHouse`, `terror_redDust`, `seatArches`. If one of them moves, take `caravan-rest-level` off, run it again and build without it; `swept-towns` may stay | 4, and 2 for each further run |
| "Make the rooms again"; "Check the caverns" | 5, *est.* |
| Build 12, join 5, checks 5 | 22 |
| "Check the insides". Note how long the tower takes | 5 to 10, *est.* |
| Pack | 31 to 50 |
| Game: `under`; the tour through the tower (every stair, every wing); the kept places; up and down one granary by hand; Kilnrow's mine | 30, *est.* |

- **`1-sky-clouds` rides in this pack.** Only Red Dust changes, so measure the clouds' frame time and look at them over any other land, against A5's pack (checks 6 to 8, about 15 min). They come out alone if they cost too much.
- **`faults/steam-hints` (as eased in `279c05fe`) rides in this pack** (hints that point the right way; B2 if it is too late). No land needs it. After it: `npm test -- src/steam/words.test.ts` (2 passed), then **`node unity/tools/sync-shared.mjs --fresh` before the pack**. Run that test again after the builds of B1, B2 and each B3: it reads the new reports.
- **`mine-rock-by-land` must be in** (group 5), or the new caverns have the wrong rock.
- **Rebuilt for the first time since `rice-water`, `plum-blossom`, `long-carts` and others went in.** So the six early lands change in more than the insides. Expect moved field hands and new plums; a moved **kept place** is a fault.
- **`faults.md`, 45, asks for the packaged tour on the first great building before a second goes in.** Red Dust has four. If the tower fails, the other three wait with it, and only this one land is built again.
- **Stop here if** the tower cannot be walked, the view goes through its walls, or people stand in its doors. The later lands then get their granaries, places and mill, but no great insides.

## B2. The five other early lands (about 6 h 45, *est.*)

| Step | Time |
| --- | --- |
| The patches, one at a time, compiled: `faults/cloudrest-five`, `faults/quay-stone`, `faults/grass-trial` (the standing spots are in since B1) | 15 |
| Kit: the sets of the passed buildings and `--set mills`; look at each | 30 |
| Dry runs of all five, two at a time; compare | 15 |
| Build: Blackwind 7, Willowmere 9.5, Frostpeak 10, Kunlun 7, Azure 10 | 44 |
| Join 6, borders 1, checks 20, "Check the insides" 20 | 47 |
| Pack | 31 to 50 |
| Game: kept places 8, stories 20, pictures 25, town walks 20, tour of the insides 30, folk and hunts 20, the grass 10 | 133 |
| Look, mend, record | 60 |

**`3-land-beyond` goes in with this join** (no land built for it): checks 4 and 5, and the frame time at the northern edge against B1's pack.
**Must hold:** borders 0 steps over 2 cm; no kept place moved, but for the mill (7 m, the owner's wish) and the turned standing spots; 0 people without a way home; "Check the insides" 643 of 643 in Cloudrest; Willowmere's report says "its wheel dips", 0.5 to 1.4 m.
**Cloudrest's five:** Azure's report says "its door given room" four times, and neither "NOT FOUND" nor "NO YARD WALL". Read "Check the insides" **before the pack**: if one of the five fails there, shut that house again as `faults/faults.md` says at its end, and build Azure once more (10 min). Then look at `resRichC`'s eaves and steps, and at the cut end of the wall by `shopCommonA`.
**The turned spots** change where finds, terrors and paths begin: run those three checks for each land that has one, and look at each place from where one now stands. The report must say "0 degrees round" for it. **The five terrors** (Whitefang, the Hollow Swordsman, the Thirst, the Bride, the Magistrate) now wait in front of their lairs, three of them right at the path's end: walk the path up, fight there, and get away again. Look twice at Whitefang, the Sword-Planted Cliff and the Beast Ancestor's Idol: the ground falls about 1 m just past the spot.
**Drop first if time is short:** Kunlun, then Frostpeak.

### The grass trial
It costs least here. The Azure Foothills must be built for Cloudrest anyway, so it adds no build and no pack: about 15 minutes to put in and 10 for the pictures. With the start option `-turf 0`, one pack gives both rounds of the eight spots in `views/turf.txt`.
- **The order** (`ground-trial.md`, box at the top): apply `faults/grass-trial`; commit `unity/.gitignore` with it; `git check-ignore` answers for all three paths; `node unity/tools/turf.mjs`; build Azure, whose report must say "Grass trial: ... is on the ground round Cloudrest"; the pack; then the views with `-turf 0` and `-turf 0.5`, into two folders.
- **Before every commit, both must print nothing:** `git ls-files unity/AscendantDaoSteam/Assets/World/Bought` and `git ls-files unity/out/poliigon`.
- Every ground pixel pays a little with `-turf 0` too: hold `turf-far-land` against B1's pack.
- Only round Cloudrest. The owner has not agreed to more, and decides from the pictures.
- If anything in it fails, set its strength to 0 and go on. It must not delay the round.

## B3. The later lands (about 11 h 45 for all ten, *est.*)
Three runs, each with its own join, checks and pack, best lands first. Within a run, build in the order given, so that a stop leaves out the least.

| Run | Lands, in order | What a player gains | Before the dry runs | Build | In all, *est.* |
| --- | --- | --- | --- | --- | --- |
| **B3a** | Venom, Mirage, Thousand Isles, Ember, **and Red Dust again** (agreed with lands-13-16, 2026-12-23: `faults/tall-houses-dust` goes on before the kit build, and its two lands must be built together; Red Dust's building time is not in the hours here) | the four greatest insides; the Furnace Palace cannot even be climbed to today; Saltferry level, no ferns on sand, lamps in the jungle | `jungle-lamps`; `saltferry-level`, `mirage-ferns-and-yard`; `isles-halt-and-diver` | 37 | 5 h |
| **B3b** | Soul Valley, Fens, Battlefield | two faults plain to see at the Green Gate and the armoury; the lamp hall; the Magistrate, the Bride and the Fallen God from the front | `rock-specks`, `armoury-walls` | 29 | 3 h 30 |
| **B3c** | Cloudpiercer, Coast, Southern Wilds | one or two small insides each; the Beast Ancestor's Idol from the front | | 26 | 3 h 15 |

- How B3a's 5 h are made up, in minutes: patches and dry runs 25, kit 15, build 37, join 5, checks 20, "Check the insides" 15, pack 31 to 50, game 90, look and mend 45 to 60.
- **If B3b can start before 15:00 on the 24th and all has gone well, run it together with B3c:** one pack less, about an hour saved. Otherwise keep them apart.
- After B3a: `barefoot` under the Mother Tree's deck once more, inside her too.
- The Coast is last on purpose: the steps in Tidewatch's street have no draft yet (`AFTER-16-LANDS.md`), so it must be built again for them anyway.
- `buriedCourt` is a cavern with a set of its own (`insides-all.md`, "Putting a cleared building in the kit").
- Measure `cutOffReach` for the divers' drying house and Cloudpiercer's three far pagodas, or the check calls them shut.
- Mirage: the tomb's sand must still lie on the door's side when the Thirst That Walks is come to from the front.
- What does not fit is the first work after the 25th. The game is whole without it.

---

# Room for what is being drafted
The pack-only drafts tried together, and their order: `PACK-ONLY-TOGETHER.md`.
None of this holds up part A. Each goes in when it is drafted, read by somebody else and cleared; its author says what it needs.

| What | Who | State, 2026-12-23 | Where it may go |
| --- | --- | --- | --- |
| **Fireflies and butterflies**, `living-world/2-fireflies-butterflies` | living-world | cleared by reading; the owner is being told | part A, a group of its own after group 2, if the owner has nothing against it. Pack only. Check: `-savecheck smalllife -shots`, 4 to 8 min |
| **Small birds**, `living-world/3-small-birds` (owner: "Yes, make them") | living-world | cleared by reading (`b9b584d6`) | part A, together with the fireflies. Pack only, but first run `BirdsPaving.Run` once in the editor and read `unity/out/birds-paving.txt`. Check: `-savecheck birds -shots`, 4 to 8 min |
| **Sounds for deeds, beasts, people and places**, `sound-2` to `sound-6` | lands-9-12 | cleared by reading (`d6201d99`) | part A5, together with the ink. Pack only, with `sounds/Assets` copied in **after** `sound-2` is on: that patch holds the ignore rule for the 25 Park Service cuts. Check it with `git check-ignore`. Measure a town and a hunt's start. The owner listens |
| **Their wings**, `living-world/3b-bird-wings` | living-world | cleared by reading (`399402ad`) | part A5, after `home-and-sound/sound-2-actions`. Pack only. The owner listens |
| **Butterflies one can see, darker birds**, `living-world/2b-seen-better` | living-world | cleared by reading (`REVIEW-LIVING-WORLD.md`); as of `78e91ca7`; **not compiled by anybody: compile before the pack**, not run | part A5, after `3b-bird-wings`. Pack only. Can be taken out alone. When judging the ink, leave small moving things in meadows and markets out of it. **The owner sees the noon picture**: a butterfly is now wider than a sparrow is long |
| **Stairs that need fixing** (owner), `stairs.patch` (kit) and `stairs-gates.patch` (Unity), **both or neither**; table in `stairs.md` | structures | cleared by reading: `REVIEW-STAIRS.md`. The owner asked for all stairs to be checked: done on paper, no new fault (`bb3a1147`), nor with a body as big as the player (`6e1b0588`). Also walk in the game: the Cloud Pagoda's upper stair, 0.19 m over the head by numbers | `stairs.patch` with the kit patches at the start of B1, before Blender; `stairs-gates.patch` after `insides-great`, before Red Dust is built. The reports should say steps at 11 gates in Red Dust, 8 in Azure, 5 in Ember. Build the shared kit (`compoundGate`, `compoundGateRich`, `bellTemple`, `waterMill`, `silentMill`) and the sets `redland`, `mire`, `ember`; these models may differ from the copy, no others. Lands: Red Dust in B1; Azure, Willowmere, Blackwind, Frostpeak in B2; Ember in B3. **No land only for this.** `bellTemple` goes in the kit with B2, or a pack made between has an unseen block on its stair. The Furnace Palace and the caravanserai are mended only by their insides: put those off, and the palace cannot be climbed to. **Picture in the game after the checks** (`stairs.md`, last part): Azure's two stair bridges up to the supreme hall; the scripture tower's stair to its top floor (0.26 m over the head); rails and looks in general; the stone edges of the bridges `emberUp2` and `kunlunUp` in Red Dust |
| **A border nobody falls off**, `sky-and-beyond/2-soft-edge` | lands-6-8 | cleared by reading (`a1cdcf2d`) | **part A, early.** Pack only. By the code one can walk off the world's last tile today and fall. Checks 1 to 3 of `sky-and-beyond.md` |
| **Hints that point the right way** (owner: "Steam only"), `faults/steam-hints` | prep-code | cleared by reading (`REVIEW-STEAM-HINTS.md`); its tests passed on a copy, its C# words compiled outside Unity (`PACK-ONLY-TOGETHER.md`), never run | B1's pack, else B2's. Plain `git apply`, `sync-shared.mjs --fresh`, pack. No land built for it. Can be taken out alone |
| **Clouds one can fly through** (owner), `sky-and-beyond/1-sky-clouds` | lands-6-8 | cleared by reading | B1's pack, measured away from Red Dust, so that its frame time is still measured alone. Pack only. Checks 6 to 8 |
| **No black lines on bare ground**, `faults/ink-off-bare-ground` | prep-code | cleared by reading (`REVIEW-INK.md`); never run, frame time only guessed | part A5, with the sounds but with nothing else that changes the picture. Pack only, all lands. First look whether houses and people still have their outlines, at High and at Lighter. Then `views/ink.txt` twice, the second time with `-groundink`. Frame time and flicker against the pack before. **The owner sees both sets**: hills lose their line against the sky too |
| **Story lines each have their turn**, `faults/lines-in-turn` | prep-code | cleared by reading, as mended in `6a6033fa` (`REVIEW-LINES-IN-TURN.md`); compiled outside Unity by its author, never run | part A5. Pack only. If its check fails, take it out alone: nothing else in the pack leans on it. `python unity/out/handover/stories/story-check.py a5-turns turns -- -shots`, about 3 min, then the four chain lands |
| **The land beyond the border**, to be seen and not entered (owner), `sky-and-beyond/3-land-beyond` | lands-6-8 | cleared by reading (`a1cdcf2d`); up to some 1,000,000 triangles, so measure the frame time at the northern edge | B2's join. No land rebuilt for it. Checks 4 and 5 |
| **Camp fires that light the ground**, `faults/fire-light` | lands-9-12 | cleared by reading, as mended in `bf206947` (`REVIEW-FAULTS-9-12.md`) | part A, with group 4. Pack only. `camp-night` |
| **The giants' roots go into the ground**, `faults/giant-roots` | lands-9-12 | cleared by reading (`REVIEW-FAULTS-9-12.md`); look at Blender's picture of the tree first | part A if Blender is free for one tree: `trees.py -- jungleGiant`, `sync-models.mjs`, then the pack. Both halves together. `cut-pens` |
| **Two story checks**, `faults/story-check-quay` (pack) and `faults/lan-story-save` (no pack) | lands-9-12 | both cleared by reading, the quay as mended in `bf206947` (`REVIEW-FAULTS-9-12.md`) | part A, before `stories` is run. `lan-story-save` can be used at once |
| **Netmend's halt and the lost diver**, `faults/isles-halt-and-diver` | lands-9-12 | cleared for the dry run (`REVIEW-FAULTS-9-12.md`): halt and diver both in the report, the diver at least 80 m from Grandfather Reef | B3a, before the Isles' dry run |
| **Lamps in the jungle's villages**, `faults/jungle-lamps` | lands-9-12 | cleared by reading (`REVIEW-FAULTS-9-12.md`) | B3a, before Venom's dry run; leave it out if `fire-light` is enough |
| **No purple smears of rock on Soul Valley's sand**, `faults/rock-specks` | lands-9-12 | cleared by reading (`REVIEW-FAULTS-9-12.md`, "Two more") | B3b, before Soul Valley's dry run. `green-gate-back` |
| **The armoury ruin's plain walls**, `faults/armoury-walls` (kit) | lands-9-12, built by structures | cleared by reading, as mended in `cbdab28b` (`REVIEW-FAULTS-9-12.md`, "Two more"); Blender's picture looked at, no fault | `emptyArmoury` with structures' next build in Blender, `sync-models.mjs`, before Soul Valley's build in B3b. `armoury`, and walk up to it from afar: the plaster is missing in the far model |
| **Lanterns that hide the head**, `faults/lantern-strings` | lands-6-8 | cleared by reading (`REVIEW-FAULTS-6-8.md`) | part A, with group 4. Pack only, all lands. `bazaar-st1` and `bazaar-st2`; walk the bazaar and turn the camera under a string |
| **Round heaps at the buried caravan**, `faults/caravan-mounds` | lands-6-8 | cleared by reading, as mended in `b9688dd4` (`REVIEW-FAULTS-6-8.md`) | part A5, after `fen-lights` and `sound-2-actions`. Pack only. `caravan`, at noon and at 18; `facesOasis/caravan` must still pass |
| **No ferns on bare sand, no red caravan yards**, `faults/mirage-ferns-and-yard` | lands-6-8 | cleared by reading (`REVIEW-FAULTS-6-8.md`) | B3a, before Mirage's dry run. The lands must be joined after it. `b-ember`, `yard`, `well1`; read memory and download size |
| **Caravan Rest's street level with its houses**, `faults/swept-towns` (code), then `faults/caravan-rest-level` (Red Dust's plan) | lands-6-8 | both cleared for the dry run, compared with the right trial (`REVIEW-FAULTS-6-8.md`, "A fifth") | B1, after `stand-in-front`, before the dry run. After the build: `village` on Red Dust with 0 blocked fronts and 0 with no way home; walk the old salt road from end to end; `rest-air`, `rest-low`, `rest-st1`, `rest-st2` moved onto the new street (`AFTER-16-LANDS.md`); the carriers' shade at its western end, near 3320 E, -1768 N |
| **Saltferry's street level with its houses**, `faults/saltferry-level` | lands-6-8 | cleared for the dry run, as mended in `6dd55200` (`REVIEW-FAULTS-6-8.md`, "A fourth") | B3a. **Needs `faults/swept-towns` on first** (on since B1; the patch now holds Mirage's plan alone). Before Mirage's dry run. The street must run near north to south at about 8005 E. Green Edge and the ten farmsteads are laid afresh too: lay the new report beside today's. Then `village` on Mirage, `salt-st1`, `salt-st2`, `saltferry-air`, `greenEdge-air` |
| **Willowmere's quays without grass through the paving**, `faults/quay-stone` | lands-6-8 | **cleared** (`85630052`; `REVIEW-FAULTS-6-8.md`, at the end); compiled in the dry-run harness, never built | **B2, before Willowmere's dry run.** Before or after `rock-specks`. No kit build; comes out alone. The report says "quays: the ground pressed down", somewhat under 2,776 m2. `land-willow`, `land-willow-air`, both canal mouths, the water mill; walk both ends of each bridge, and the 40 m of the town canal by 1748 W, -1207 N from the town's side |
| **Upstairs in the narrow tall houses**, `faults/tall-houses` (kit), 104 houses and 9 shops | structures | **cleared by reading** (`c88e416a`; `REVIEW-SECOND-LOOK-FAULTS.md`, at the end); never built in Blender | **B2, before the dry runs:** the shared kit for Willowmere, Blackwind and Azure, and the sets of Frostpeak and Kunlun (`build_land.py`, `install.py`). **Every other land's own set only just before that land is built** (B3a to B3c): a built land keeps the old opening in its upper floor, so a turned stair would end under a solid ceiling. **The patch is in two parts now (`40c49501`): `tall-houses.patch` goes in for B2. `tall-houses-dust.patch` (`wtDustTallHouse`, and the check in `kits.py`) stays out.** Steps for Kunlun and Frostpeak: `faults.md`, with `tall-houses-check.py` before `install.py`. The dust part goes in only when Red Dust and Ember are built in the same go: the stair one sees comes with the room, the one that holds with the land, so in a land not built again they would stand on opposite sides. Building Ember alone is not enough: **so B3a builds Red Dust again as well** (agreed with lands-13-16). Until then Red Dust's 3 and Ember's 5 stay as today: upstairs out of reach |
| **The insides check begins in the right spot**, `faults/room-check-start` (editor only) | structures | **cleared by reading** (same commit and place); **not compiled by anybody**: whoever puts it on compiles it first | with the next "Check the insides"; on Red Dust's houses found wrong first ("Check again", `LandCheck.Id` set). Nothing in the game |

What each of the drafts from `faults/` mends, and why: `AFTER-16-LANDS.md`, lands 6 to 8 and lands 9 to 12.

# Faults seen in the pictures of A1, A5 and B1
From `SECOND-LOOK-A1-A5.md`, 2026-12-23. Drafters named by the coordinating session. **None holds up B1, and no land is rebuilt for one of these alone.** Only what says so below is drafted and cleared. A cleared draft that needs only a pack goes into the next pack not yet begun.

**The order to put them on: `PACK-ONLY-TOGETHER.md`** (living-world, `4b40f91e`). Fourteen waiting pack-only drafts, these among them, go on together in its order and compile with 0 errors, game, editor code and packed game, in a copy outside the repo. So do B1's set alone and B2's without the tiger and the turning view. "If it compiles before that pack begins" below is met by this, for the C#. **Shaders are not proven: after the import of `smoke-seen`, `window-through-leaves`, `ink-off-knolls` or `grass-trial`, read Unity's console before packing.** If a draft or a script has changed since, run its `together.cjs` again (about 3 minutes; it is a compile, so not while the owner plays).

| | What the player sees | Who drafts | Where it may go, once cleared |
| --- | --- | --- | --- |
| 1 | A fight seen from inside a tree (looked at by me too: `hunts-fight` is trunk and leaves, neither player nor wolf). The check must also fail when they are not in view | prep-code | **Drafted and cleared by reading** (`faults/window-through-leaves`, `REVIEW-SECOND-LOOK-FAULTS.md`); compiled outside Unity. B2's pack, or B1's if it compiles before that pack begins. Pack only; comes out alone. **First the hunts check with `-nowindow`: `fight` must FAIL there, else its new check is not to be trusted. If the beast happened to stand clear of the tree, run it again.** Then hunts and folk with `-shots`. Time the same wood with and without `-nowindow`, in both settings. Commit the two `.meta` files Unity writes |
| 2 | Lantern strings that end in the air, lanterns sunk in roofs, at the Mother Tree | lands-9-12 | **Drafted and cleared by reading** (`faults/mother-lanterns`, `REVIEW-SECOND-LOOK-FAULTS.md`, at the end); its paper check passes, never built in Blender. **B3a: put it on before structures builds `motherTree`, `perchA`, `perchB`, closed and open**, then sync-models, then Venom. She still needs `too-big-to-join` |
| 3 | The player floats over the flying sword | models | **Drafted and cleared by reading** (`faults/feet-on-sword` as mended in `b8edda5d`, `REVIEW-SWORD-FAULTS.md`); compiled in a private copy. B2's pack, or B1's if it compiles before that pack begins. Pack only; comes out alone. `-savecheck gaits -shots`: "both feet on the blade" for both bodies; look at stepping on and off |
| 4 | Black lines left on grass crests (looked at by me too: `story-beforeStorm-wait`, a line round the seat's knoll and one down the slope) | prep-code | **Drafted and cleared by reading** (`faults/ink-off-knolls`, `REVIEW-SECOND-LOOK-FAULTS.md`); compiled outside Unity. B2's pack, not B1's: there the clouds are judged. Pack only; comes out alone. `views/ink.txt`; `cliffPavilion`, `swords` and one cliff with a sloping top must keep their line |
| 5 | The thin drawn sword breaks into squares | models | **Drafted and cleared by reading** (`faults/thin-blade` as mended in `b8edda5d`, `REVIEW-SWORD-FAULTS.md`); compiled in a private copy. B2's pack, or B1's if it compiles before that pack begins. Pack only; comes out alone. `gaits-*-way-back-0` to `-3`, once at night and once on the lighter setting |
| 6 | The tiger stands in people, door frames and the player | prep-code | **Third draft (`640c898d`) cleared by reading** (`faults/tiger-keeps-clear`, `REVIEW-SECOND-LOOK-FAULTS.md`, at the end), never run. **B2's pack**, in any order with the others. The folk and craft checks end with a line about it: look at a FAIL, and at any "nowhere else" above 0 |
| 7 | The player hides the person spoken to | prep-code | **Drafted and cleared by reading** (`faults/seen-when-speaking`, `REVIEW-SECOND-LOOK-FAULTS.md`); compiled outside Unity. **The owner said yes (2026-12-23), and the mended draft is cleared (`b0adfb50`; made anew for today's files in `960ffb30`, the same lines): B2's pack**, on after `window-through-leaves` and off before it. Nobody touches the mouse during the folk check. Then by hand in the game: move the mouse slowly while somebody begins to speak, and speak with somebody as a beast comes. Pack only; comes out alone. If no: only the check's own side view is kept |
| 8 | Every mine has the same ore colours; red ore on red rock | lands-6-8 | **Drafted and cleared by reading** (`faults/mine-ore` as mended in `ff9e8b8d`, `REVIEW-FAULTS-6-8.md`, at the end); compiled outside Unity (`PACK-ONLY-TOGETHER.md`). B2's pack, or B1's if it compiles before that pack begins. Pack only; comes out alone. The cave tour with pictures (`-savecheck under -shots`): each mine names its ores, FAIL if the seams did not change. Read the longest frame at a mouth |
| 9 | Chimney smoke cannot be seen as smoke | living-world | **Drafted and cleared by reading** (`living-world/smoke-seen`, `REVIEW-LIVING-WORLD.md`, at the end); its C# compiled outside Unity (`PACK-ONLY-TOGETHER.md`), **its shader by nobody: read Unity's console after the import**. B2's pack. B1's only if it compiles before that pack begins, and then the clouds are measured with `-nosmoke`. Pack only; comes out alone. `views/smoke.txt` twice, the second time with `-nosmoke`; look at noon first |
| 10 | Falling snow whitens nothing | nobody | **Not a fault: left out on purpose.** `docs/STEAM-BUILDING-KITS.md`, "Weather": "Snow does not lie yet". Snow that lies is the cold lands' own, by height. By the weather rule (`src/world3d/sky.ts`) it snows only in Frostpeak, Kunlun and Cloudpiercer; the bare street in the picture is Cloudrest, where the check forced it. Letting it settle would be new work, for later and only if the owner wants it |
| 11 | Not the player's: **the checks obey the mouse**. In A5's mine pictures the view tips down to heads and floor, and the check still says PASS | models | **Drafted and cleared by reading** (`faults/checks-hold-camera`, `7910e847`; review in `REVIEW-SWORD-FAULTS.md`, at the end); compiled in a private copy. B1's pack if that has not begun, else B2's: **with `mine-ore` or before it**, whose proof is those pictures. Pack only; comes out alone. Proof: `-savecheck under -shots` with the mouse moved about looks straight ahead. **Until it is in: nobody touches the mouse while a check with pictures runs, not in another window either.** Once it is in, the mouse may move, but nobody clicks in the game or types |
| 12 | After a jump to another land the old weather stays for a while: snow on Red Dust's desert. Small | living-world | **Drafted and cleared by reading** (`faults/weather-at-once`, `70429af5`; `REVIEW-SECOND-LOOK-FAULTS.md`, at the end); compiled outside Unity, never run. **B2's pack.** Needs B1's clouds in (`SkyClouds.cs`): if they are taken out, leave out that part of it. Pack only; comes out alone. `-savecheck weather -shots`: its last two lines and `weather-jump.png`. By hand: an array out of rain, listening; a ferry; a border on foot in bad weather, which must stay soft |
| 13 | The stream in Soul Valley's jade mine shines pale blue in the dark (B1's pictures, `SECOND-LOOK-B1.md`; looked at by me too); the Spring Cave's pool does the same | prep-code | **Drafted and cleared by reading** (`faults/dark-cave-water`, `960ffb30`; `REVIEW-SECOND-LOOK-FAULTS.md`, at the end); compiled outside Unity, shader too, never seen. The caves' water mirrored the day's sky; it gets a dark material of its own, ponds stay as they are. B2's pack if that has not begun, else B3a's; B2 does not wait for it. Pack only; comes out alone. **First `-savecheck under -skywater`: each cavern with water must FAIL.** Then without it and with `-shots`: `under-soulValley-mine-0-arrive`, `under-springCave-1-meditate`, `-3-pool`. Read Unity's console after the import |
| 14 | Kilnrow's mine hall (Red Dust) is too dark to make out its bricks, and the player is a black figure (looked at by me too) | structures | **Drafted and cleared by reading** (`faults/mine-lamps`, `dea57bbb`; `REVIEW-SECOND-LOOK-FAULTS.md`, at the end; steps and proof in `faults.md`), never built in Blender. The caves set writes `kit.json`: not at the same time as another kit build or an `install.py`. **No land needs building:** the lamps are in the cavern's own room (`caves.py`, `c.hang`; made into `Rooms/cavern_kilnrow`). So `build.py --set caves`, `sync-models.mjs`, "Make the rooms again", pack. One lamp more is not enough: three more, and one hung nearer the bricks. B2's kit build if cleared before it begins, else B3a's; B2 does not wait for it |
| 15 | One end of Red Dust's longest bridge hangs over its bank (`redDust-longestBridge`, left; looked at by me too). Small, the same on 17 December | nobody | Not drafted. Needs Red Dust built, so not in this round. **When Red Dust is built again, together with `tall-houses-dust.patch`,** which waits for the same |
| 16 | The town gates (Cloudrest, Red Dust, Cinderforge): the arch's stones end in mid-wall, the board is blank, white slots beside the towers. The grey lantern in the Red Gate is **no fault**: it hangs behind the name panel in the pictures | structures | **Drafted and cleared by reading** (`faults/city-gates`, `6e88419b`; `REVIEW-SECOND-LOOK-FAULTS.md`, at the end; steps and proof in `faults.md`), never built in Blender. Kit and a pack, no land for it. **B3a, not B2:** the shared kit and `--set redland`, **before Mirage, Ember and Red Dust are built** (Mirage uses the red set too, and comes second in B3a). Cloudrest gets it without being built again |

**Seen with 11 and 12, for later:** the carts and heaps *outside* the mine mouths hold the same blue-green ore in every land. `mine-ore` does not reach them: it changes only the mine's own room. They are kit models that stand in the land itself (`country.py`, `_seam`), so another colour for each land needs the kit and the lands built. Not in this round.

Butterflies are closed: the owner said "Yes, keep them". The second look's words on them stand as an observation only.

# Waiting on the owner: not in this round
- **Listening:** the land sounds of group 6 may be in the pack, but are not finished until heard. The 25 nature recordings (`unity/out/sounds/listen.html`): keep or drop each.
- **The mill's words.** With the wheel in the water, "A mill whose wheel turns without water" is no longer true, here and on the website. Ready lines: `faults.md`, 43. The mill can be built before they choose, but the words will be wrong until then.
- Willowmere's moved seats and extra house styles.
- The lines for a dead terror's land; the words of new meetings.
- Polydex models; grass or any bought ground beyond Cloudrest.
- Uploading to itch; Steam's approval.

**Not ready, for other reasons:** home (its hall); `exact-paths` (it moves paths in four other lands).

## If the time is less

| Time left | Do |
| --- | --- |
| 6 h | Part A |
| 2 h | groups 2 and 3 of part A, the pack, and their own checks |
| 2 h 15 after A | A5 |
| 3 h after A5 | B1 |
| 8 h after A5 | B1, then B2 without Kunlun and Frostpeak |
| 12 h after B2 | B3a, B3b, B3c; less, in that order |
