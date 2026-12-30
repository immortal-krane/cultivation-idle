# Test results

Newest first. "Seen" means I looked at the picture from the packaged game. Sound is never proven by a picture.

## 2026-12-27, round F: packs F1 of 26 Dec 17:49 and F2 of 27 Dec 05:20 (Claude Opus 5.6)
F1 is the code of `527c168b`, F2 that of `e771dc52`: 2,359 scenes, 3,165 joined meshes, 0 errors, none torn. Save version 170. Not deployed. All judgements, with who saw what: `unity/out/overhaul/f1/JUDGED.md` and `f2/JUDGED.md`. Many runs had the expansion's Unity beside them; the costs had not.
- **F1, the whole round:** stories, tales of the slain terrors in 16 lands (110/2, both known), thirteen lairs (182/7, known kinds), 1,079 places, folk 154/0, moves 48/0, doors 53/0, journey 40/0, rooms 347/10 (the camera too near for a moment). Nothing new wrong.
- **F2, what F1 does not have:** a bush or a trunk before the player is no longer cut open, violent rain and dust storms read as such, buttons have room round their words. Weather 18/0, moves 48/0, gaits 16/0, shelter 15/0, doors 53/0, map 31/0, last lands 78/4 (three known; a low bush at 95% where 96 is asked, whole by eye). War camps 77/0, divers' huts 18/3.
- **The camera in small rooms:** the new turn and rise bring nothing: 34 of 46 doors fail with them, 33 on F1; over all kinds of room 17 against 10. They come off in the next pack.
- **Costs in quiet**, F2 and F1 by turns, 29 places, three runs each: 4.59 and 4.62 ms; no place more than 0.1 slower. Violent rain 0.1 to 0.2 ms at the most.
- **A crash, on F1:** once, 27 Dec 12:08, right after a far jump. The jump was made 160 times more on F1 and F2 without one.
- **Pictures:** F1's 1,365 and F2's usual ones first seen by a sub-agent, the flagged ones by me; the 1,267 of the ledger's picture run by the prep session for Frostpeak, on sheets, some large. Nothing stops F2.
- **Not checked:** sounds; anything by hand; the map with a gamepad; walking and turning in a small room for its cost; herds close by (no beast in the four pictures); six places of the acts, whose pictures are F1's (enchanting -656 -706, formations -591 -637 and -683 -791, talismans -608 -716 and -646 -709, stove -631 -743).

## 2026-12-26, part E1 and its mends E1b, packs of 25 Dec 17:46 and 26 Dec 12:29 (Claude Opus 5.6)
E1 from `752ff86a` (kept as `Builds/World-e1`), E1b from `55e1668d` (in `Builds/World`): 2,359 scenes, 0 errors, whole. Only code differs, the data file is the same byte for byte, so E1's judgements of lands and models hold for E1b. Not deployed. All judgements, with who saw what: `unity/out/overhaul/e1/JUDGED.md`. Most runs from 12:33 on had the expansion's Unity beside them.
- **The usual round on E1:** no exception. Home hall 94/0, sites 1,094/0, folk 154/0, moves 48/0, doors 59/0, journey 40/0, doors with townspeople 150/0. Rooms: the camera too near in 8 houses, 7 of them D1's. Acts: one FAIL as on D1, the check's own walk away from a stove.
- **Stories:** 361 lines pass. The 38 that failed waited for a slain terror; played again on E1b with it slain first: **all of them pass in 16 lands**, among them `generalStands/laid` and `stairBreaker/after`, which had never passed. Two others fail there, rightly: they are told while the terror lives, and passed so before.
- **Lairs, 15 lands:** no fault of the game left. The five long terrors strike or give up at somebody on a block; none leaves a safe place to hit it from.
- **Kunlun's terror** could never be met. On E1b it comes in its yard, falls (264 strikes, 155 s), is paid once and stays dead.
- **Venom by hand** 0.5 to 0.42% a time: about 30% of vitality a minute net before, 6 to 8 now (worked out from the engine, not felt by a person).
- **Shop lanterns at 20:00:** 24.0 and 9.1 before, 2.4 to 8.0 now (9 allowed). Asking a light takes at most 0.09 ms; once 0.18 beside the other Unity.
- **Frame times** (29 places, three runs each by turns, nobody at the PC): 4.69 ms against D1's 4.71; no place more than 0.1 slower. Shadows cost 0.09 to 0.59 ms in 28 views.
- **Seen by me, before and after** (`e1/before-after/`): the stream in Soul Valley's mine, the sky at the home hall's door at three hours, Kunlun's pillar. Most other pictures were first seen by a sub-agent.
- **Not checked:** sounds; anything by hand; a home with a lantern by its door; the steam in the `steam-low` view (its place shows none); pictures of the slain tales (none were taken).

## 2026-12-25, part D1, the big round of small changes, pack of 06:06 (Claude Opus 5.6)
Packed from `92cd65bc`: 4,362 MB, 0 errors, whole. Pushed up to `de50611d`, not deployed. Kept as `Builds/World-d1`. Results in `unity/out/overhaul/d1/`; what each draft showed and what went back is in `prep/D1-LIST.md`, not repeated here.
- **The usual round** (07:50 to 11:28) and hunts, keep once more: no exception. Two stories fail as known (`generalStands/laid`, `stairBreaker/after`). Doors with townspeople: one FAIL, Shang Yinniang stays 4.5 m off. Rooms: the camera too near in 6 houses, all among C2b's 8. Sites 1 wrong of 1,094. Lairs 1 wrong of 54, and the terrors' fights in 15 lands were not proven by it, because the check's save opened a page; with the mended save `keep` has 0 wrong of 16.
- **Two hours** (14:01 to 16:01, nothing beside it): 89 stays in 16 lands, nothing thrown, +31 MB an hour in the middle land, a picture takes 1.02 times as long at the end (worst Venom Jungle, 1.64). 5 stays did not reach their cave. No houses, fights or talk in it.
- **Frame times** (`d1/ft-table.txt`; the same 29 places, by turns, three runs each, a cold one thrown away, nobody at the PC): 4.63 ms against C2b's 4.54; 99 of 100 pictures under 5.68 against 5.49. 0.4 to 0.5 ms slower by the middle run at the Soul Valley arrival, Mirage's lamp, the Battlefield's rest and the Wilds' watch, most of it gone in the third turn. One picture of 59 ms at the Soul Valley arrival, in one run of three.
- **Forest edge** (`d1/e-*`, in the woods and flying over them, three runs each): the same as C2b to 0.1 ms, with and without the ground paint, with and without the new way of finding trees. A third place, `edge-run`, ended inside a house and shows nothing about woods.
- **Each costly draft:** the mirror pool 1.1 ms, at the pool only (limit about 2). Drifting sand 0.0 over 15 places. Boats, gulls, funeral lights, falling stars, cloud banks, pool lights 0.1 or less. Lamps and heat: the two timings with them differ as much as with and without. A hunting ground with and without its small ones: the same. Benches have no switch, so only the comparison with C2b counts for them.
- **Not checked:** sounds; anything by hand; what D1-LIST names as "proves nothing yet".

## 2026-12-25, parts C1, the doors, C2 and the twenty mends together, pack C2b of 00:49 (Claude Opus 5.6)
How one moves; the doors (trade, requests, teahouse, sects); three lands built again; shelters, animals, water; twenty mends (`407d7868` to `5d45cde7`) and the Keeper of Legacies (`b95fbb35`). Packed from `c912a064`: 4,361 MB, 0 errors, 3,164 joined meshes, none torn. Not deployed. Results in `unity/out/overhaul/c2b/` (a run is `<name>.txt.log`); what C2 itself showed is in `unity/out/overhaul/c2/`. No other game ran beside any check, and no exception stood in any run's log.
**This settles C1's unfinished list below**, but for the parts named under "Not checked".
- **Movement** (`moves`) 42 pass, 0 fail, five of the mends among them. With the new movement off (`moves-plain2`) every new line fails, as it must. Not tried: sliding along a bank, slowing low over a full street.
- **Doors** (`doors`) 46 pass, 1 FAIL "a guard stands in the town": the check, which stares at the empty place. With the check mended (`doors3`, a copy of the pack in which only two checks differ) 53 pass, 0 fail, and a quick second press no longer answers the next page. With townspeople (`doors-folk`) 132 pass, 0 fail.
- **Rooms** (`rooms-gate`, `-hillside`, `-bloodTower`, `-tidewatch`, `-wilds`, `-each`: a door of every kind) 197 pass, 8 FAIL, all of one kind: the camera is too near to show the cultivator for 0.2 to 0.6 s. The line is stricter than it was (0.15 s). Where an older run can be compared it is no worse: country store 1.1 s before, now 0.2; tall dust house 0.6 to 0.7, now 0.6; cross tower 0.3 both. See `KNOWN-ISSUES.md`.
- **Town life** (`life`) 10 pass, 1 FAIL: of five people two walked through the waiting mount. Better is drafted for D1 (`round-the-mount-2`).
- **Animals** (`herdlife`) 14, and in the Fens (`herdlife-toads`) 7 with one FAIL that is no fault, since nothing there lies down. In the Foothills a rabbit lies asleep at eleven at night. **No animal will be seen drinking:** the grounds with water in reach hold only swimmers and people (`c2/water-probe.txt`).
- **Shelters** 15 in the Foothills and 15 in Red Dust. `shelter-out` is the counter-check with the shelters switched off: its five new lines fail, as they must.
- **Stories:** 20 runs, four lands as a mortal and all 16 at Qi Refining. Two FAIL, `generalStands/laid` and `stairBreaker/after`, which wait for a slain terror; both came on C1's pack with the terror slain first.
- **People** 136, **weather** 17, **gaits** 16, **map** 13 of 13, **older saves** 9, **fights** 29, **the terror's lair** 10, **its perch** 17: all pass. **Walks** in Willowmere and Kunlun, towns and borders: clear both ways.
- **Crafts** 25 of 26: the same stove as since B3a. One "goes on after they walk away"; read, not proven: the tester is stopped by the kitchen's own walls and never gets away.
- **Lighter picture and calm view:** two view runs, written as numbers and pictures.
- **Frame times** (`c2b/ft.txt`; 29 places, a window of 1600 by 900 on the main PC, nobody at it and nothing else working, against `World-b3b` by turns, three runs each, one cold run thrown away): 4.64 ms on average against 4.58; 99 of 100 pictures under 5.70 against 5.55. Steadily slower by 0.3 ms: Pearl Quay in the Isles, the arrival in Soul Valley, the saddle in Cloudpiercer. Worst single frame about 33 ms against 31. No slower PC was tried. The doorway camera was not timed indoors by itself.
- **Seen by me, on sheets:** doors, movement, life, animals, shelters, map, fights, lair, people, weather, every fifth picture of rooms and crafts; water, lava and ice at full size. The lava's and the ice falls' fine zigzags are gone. **No sub-agent looked at C2b's pictures.**
- **Not checked:** sounds; anything by hand; mounting in a lane between two houses; "What is yours" closed with Tab; the map's filters at large text; the words of a sect that submits, and an error on a page (tests only, not seen in the game); the mines again (30 pass on C1's pack, their code unchanged since).

## 2026-12-24, part C1, how one moves, run c1, pack of 14:29 (Claude Opus 5.6). NOT FINISHED
Walking and camera, flying, the called mount, shelters, ore, the thin sword, far water. 0 errors, 3,154 joined meshes, whole. Not pushed, not deployed. The doors are not in this pack. Results in `unity/out/overhaul/c1/`.
- **Movement** 35 pass, 0 fail. With the new movement off (`-plainmoves`) every new line fails, as it must. Not tried: sliding along a bank (none within 230 m of the start), slowing low over a full street.
- **Flying** (`fly`) writes values, not PASS or FAIL, and takes no pictures; judged by me: up to 142.7 m, no drift while hovering, 468 m along, landed on its feet, rides afterwards, nothing in the log.
- **Shelters** in the Foothills and Red Dust: 14 pass and one FAIL each, "0.93 m under the ground". A fault of the new check, not of the game: the sitter is set 0.04 m under the floor, the solid bench and rail reach 0.89 m over it, and the check stops leaving a sitter out as soon as they begin to get up. No picture of that moment. With the shelters off (`-stayout`) every new line fails, as it must.
- **Mines and caves** 30 pass; the shared mine is set up in 56 ms, the others in 0.2 to 28 ms (210 to 290 in the first ore draft). **Gaits** 16 of 16. **Older saves** 9 of 9.
- **Fights** 27 pass, one FAIL: "the use key draws the sword beside an animal". A second wolf struck at that moment, and a flinch blocks the key, as before C1. To be played again. The terror's lair 10, its perch 17, the feel of the blows 13, all pass.
- **Town life** 10, **weather** 17, **people** 136, all pass. **Crafts** 25 of 26, the same stove as since B2.
- **Rooms:** 291 pass, none failed, in and around Cloudrest, by the alphabet from the auction house to `resCommonE`. I stopped that run myself: it had been started through all 967 doors. One door of every kind, and the later lands' houses, are still to be walked.
- **Stories:** 13 lands, 225 lines, none wrong. The Battlefield 20 and Cloudpiercer 14 pass, one FAIL each (`generalStands/laid`, `stairBreaker/after`), the lines that wait for a slain terror, as in B3b. To be played again with it slain.
- **Far water,** 17 pictures seen by me: right from low down and over the Fens from 110 m, two spots still wrong from 200 m up; see `KNOWN-ISSUES.md`.
- **Seen by me:** movement, shelters, ore, sword and water, on sheets, the doubtful ones at full size. The waiting mount's tail lies on the ground; where it joins the body somebody stood before it.
- **Still to do:** the Wilds' stories, the two lines with the terror slain, border and town walks of four lands, the rooms above, two view runs, the fight again, frame times, a sub-agent's look at the pictures.
- **No other game ran beside any check so far.** The run was cut at 17:38, before the owner's game.
- **Not checked:** sounds. Nothing played by hand.

## 2026-12-24, parts B3b and B3c, the last lands, run b3b, pack of 08:54 (Claude Opus 5.6)
Soul Valley, Ghostlight Fens, the Battlefield, Cloudpiercer, the Leviathan Coast, the Southern Wilds, and Frostpeak again, with their insides, all lands joined. 4,359 MB, 0 errors, whole. Not deployed. Results in `unity/out/overhaul/b3b/`, notes in its `to-record.md`.
**This pack still holds two drafts that are out of the code again:** the ore set into the rock and the ink beside the sword's edge. Its caves and sword pictures are not those of the code in main.
- **The new insides, walked in the game:** 21 walks, all pass but one line. At a cottage in the Wilds (10522 E, 4794 S) the test could not mount: its horse stood by a neighbour's door, where the game lets nobody ride. By design.
- **Mines and caves** 15 of 15, the Buried Court too. **Gaits** 16 of 16. **People** 135 of 135. **Older saves** 9 of 9. **Crafts** 25 of 26, the same stove as in B2.
- **Fights** 27 pass, one FAIL: "15% of the serpent in view". The serpent stands straight behind the player, whose body hides it, in a wood with no door near. The same picture had 22% in B3a, before the doors' code. The spot, not the code.
- **Kept places** in the game: 477 in the seven lands, 0 wrong. **Walks** in the editor: 1,034 lone ways and 738 roads, 0 cut short.
- **Stories:** Soul Valley 19, Fens 18, Coast 27, Wilds 20, Frostpeak 19, none wrong. The Battlefield 20 and Cloudpiercer 14 pass, one FAIL each (`generalStands/laid`, `stairBreaker/after`): these lines wait for the land's terror to be slain, and this check cannot fight. Played again with the terror slain first by the engine's own blows (`story-check.py b3b-slain slain ...`), both lines come; the lines that belong to a living terror then stay away, as they should, which that run calls a FAIL. 0 exceptions in every run.
- **Seen by me, on sheets:** the rooms of all great buildings and about half the houses, 37 views, all 284 land pictures, 48 of stories, every sixth of the 203 craft pictures. **Seen by a sub-agent:** 74 land pictures at full size, 21 findings, none that stops play.
- **Frame times** (`b3b/ft.txt`; 29 places, a window of 1600 by 900 on the main PC, nothing else running, the packs by turns, three runs each compared, one cold run thrown away): 4.50 ms on average against 4.41 in B3a's pack and 4.43 in `World-b1b` (one run). No place's middle time is over 6.5 ms. Steadily slower by some 0.3 to 0.5 ms: flying over the first town, the market by night and from the west, the sect gate. Without the thick grass 4.46. The worst single frame is about 30 ms, in the old pack too. This settles the times left open since B2. No slower PC was tried.
- **Counter-check:** with the see-through door leaves off (`-leaves`) three house types of Soul Valley fail, the player hidden for 0.6 to 1.3 s, as they must. In that run one could also walk into a cottage at 23:00 (1211 W, 2242 N); see `KNOWN-ISSUES.md`.
- **Not checked:** sounds. Nothing played by hand.

## 2026-12-24, part B3a, five more lands, run b3a, pack of 04:33 (Claude Opus 5.6)
Venom Jungle, Mirage Sands, Thousand Isles, Ember Wastes and Red Dust built again with their insides, all lands joined. 4,359 MB, 0 errors, whole. Not deployed. Results in `unity/out/overhaul/b3a/`, notes in its `findings.md`.
- **The new insides, walked in the game:** the Mother Tree's hall and three flights, the Sun Pagoda, the Pearl Palace, the pirate hulk, the lake and peak pagodas, the Furnace Palace, all six Cinder Gates, the inns, the houses of Mirage, the Isles and Red Dust: all pass. The three ward bell towers pass now. The Mother Tree's four small rooms were not walked (the test refused them by a rule of its own); the editor walked all six places there. The divers' house was not reached: that run began in the water.
- One cottage in the Isles failed "shut at 23:00": somebody stood by its door, which waits for people by design.
- **Mines and caves:** 15 places, 1 called wrong: at the Buried Court the test set the player into the wall behind the clerk. The court is sound; the test is mended.
- **Fights** 27 pass, one picture called "22% in view": the serpent is plainly to be seen beside a bush. **People** 136 of 136. **Older saves** 9 of 9. **Crafts** 25 of 26, the same stove as in B2.
- **Stories:** Venom 19, Mirage 21, Isles 18, Ember 21, Red Dust 12, none wrong. 0 exceptions.
- **Seen by me:** 130 pictures of rooms, 158 views, 53 of people, 70 of mines, on sheets. **Seen by a sub-agent:** nine sheets and 76 pictures at full size, 12 findings. One can stop play for a moment: an open door leaf hides the player in small houses. Mended for the next pack.
- **Not checked:** frame times (they come with the last pack's, all four packs by turns). Sounds. Nothing played by hand.

## 2026-12-24, part B2, five early lands, run b2, pack of 21:56 on the 23rd (Claude Opus 5.6)
Azure, Willowmere, Blackwind, Frostpeak and Kunlun built again with their insides, all lands joined. Pushed, not deployed. Results in `unity/out/overhaul/b2/`, notes in its `findings.md`.
- **The new insides, walked in the game:** all pass but two. The three ward bell towers stop the walker 0.5 m short, at the clerk's stool. Riding up to the cloud pagoda's door stops 5.1 m short.
- **Mines and caves:** 28 of 28. With the old water 10 of them fail, as they must.
- **Weather** 17 of 17, none falls indoors. **Fights** 28 of 28; without the see-through leaves the one in the wood fails, as it must. **People** 136 of 136, the tiger never stands in anybody. **Older saves** 9 of 9.
- **Stories:** Azure 10, Willowmere 12, Blackwind 11, Frostpeak 19, Kunlun 18, all pass. Walks over all borders clear. Azure's 75 kept places 0 wrong. 0 exceptions.
- **Crafts:** 25 of 26. At the teahouse stove the test's walker backed into the stool behind it and so never left the stove. That is the test's way out, not the player's. A first run with the wrong save ("16 wrong") counts for nothing.
- **Seen by me:** some 400 pictures on sheets, the doubtful ones at full size. **Seen by a sub-agent:** all 24 sheets and 46 pictures at full size, 20 findings, none that stops one playing.
- **Not checked:** frame times against the pack before (with B3a's). The story pictures of four lands were overwritten and not seen. Sounds. Nothing played by hand.

## 2026-12-23, part B1, Red Dust and its insides, run b1, packs of 12:36 and 14:27 (Claude Opus 5.6)
Red Dust built three times (the last at 13:23), all lands joined, three new caverns. Save version 170. Pushed, not deployed. Results in `unity/out/overhaul/b1/`. The good pack is the second: 4,310 MB, 0 errors.
- **Unity:** borders 386 edges, 0 over 2 cm. 728 people, 0 stuck, 0 without a way home, worst 0.17 m off the ground. Ways 278, 0 cut short. The view is blocked in 21 of 21,152 looks.
- **The great insides, walked in the game:** the Tower of Six Roads (16 flights, up and down, from both rooms), Red Gate (9 flights), the caravanserai, the customs house and the corner tower: 0 wrong. **In the first pack nobody could come down the tower's long stair;** its opening was made longer, and it passes now. Both town gates pass with their new steps.
- **Red Dust's 30 houses that "Check the insides" calls WRONG:** the player walked all 30 in A5's pack (in, to one place or up the stair, out). 27 are fine. **Three are broken: the tall dust houses at 1683 -681, 3541 -1029 and 3545 -1015, whose stair stops the player about 1.5 m up.** Old, not from this part. Not walked: every bed and seat.
- Kept places 0 wrong of 74. Walks to the neighbours and through the town clear. Stories 0 wrong of 12. Fights 24 PASS with and without the window through leaves. Named people 100 PASS. Mines and caves 14 of 14, each naming its ore (first pack). Older saves 9, steps 16 (feet on the flying sword's blade to 0.0 cm). 0 exceptions.
- **A check that was worthless until now:** "the picture shows it" (from `window-through-leaves`) called everybody hidden, always. The haze lay over its own test pictures. Mended after the pack and tried with the new code in a copy of it: the player 98 to 100% seen in all eight pictures. It has not yet been tried on somebody truly hidden. It also stopped for good when a beast left with its herd; mended likewise.
- **The clouds:** one can fly into them, they wrap Frostpeak's tops, and Cloudpiercer's sea of cloud is as it was in A5's pack. **On a fair day some are dark like smoke** (Frostpeak by day, and toward the morning sun). Lightened once, not enough; a stronger mend is in the code, in no pack yet.
- **Frame times: not settled.** The owner's bakes came and went in every run, and even A5's old pack ran about 1 ms slower than this morning. Four turns of seven places, this pack against A5's, the best of each: +0.2 ms in the middle, worst +0.8 (Thousand Isles, the palace), 2.8 to 6.7 ms. The clouds by themselves about 0.1 ms. To be measured again in peace.
- `-autotest -lighter` has not worked since the prototype's route went out of the game (A5's pack fails the same way), so **no pack before this one has been checked with the lighter drawing**. Any `-savecheck` now takes `-lighter` and `-calm`. Tried with the new code in a copy of this pack, 20 places each: nothing wrong to be seen with the lighter drawing (mostly 0.5 to 2 ms faster; one turn) nor with the calm camera.
- Pictures **seen by me**: the great rooms, gates, 27 views of Red Dust, the mines, smoke with and without, clouds, fights, the flying sword. **Seen by sub-agents, blind**: 31 of mines, 15 of smoke, 26 of Red Dust, 3 of stories; then 46 of clouds, 12 of the great rooms, 13 of the gates. What they found: `KNOWN-ISSUES.md`.
- **The drawn sword (`thin-blade`): not proven where it was wrong, seen edge-on.** With its side to the viewer the blade is whole in the second pack, one unbroken light blade (`hunts-nowindow2/hunts-art.png`, `hunts-burst.png`). No second-pack picture shows it edge-on. The first pack's does (`gaits/gaits-female-way-back-0.png`): the row of squares is gone, but the ink beside the thin line is broken into dashes.
- **The feet on the flying sword (`feet-on-sword`): not proven in the second pack**, which has no picture of flight. In the first pack both boots of both players stand on the blade (`gaits/gaits-male-flight-3.png`, `gaits-female-flight-3.png`; 0.0 cm off).
- **The ores in the mines (`mine-ore`): not proven in the second pack**, which has no picture inside a mine. In the first pack the colours are right: starsilver pale (`under/under-cloudpiercer-mine-1-ore.png`), sun gold yellow (`under-mirageSands-mine-1-ore.png`), black iron dark on a pale bed (`under-fallenBattlefield-mine-1-ore.png`). The lumps still have no ink round them and look stuck on the wall.
- **The three above, seen again in B2's pack (23 December, 21:56; `unity/out/overhaul/b2/`), looked at 24 December:**
  - **The drawn sword, edge-on: still wrong.** The blade is one light line, but the ink beside it is still in dashes, on both players (`gaits/gaits-female-way-back-0.png`, `gaits-male-way-back-0.png`). From its flat side it is right (`-way-back-7`). Mend drafted: `prep/faults/blade-line.patch`, a pack only.
  - **The feet on the flying sword: proven.** Both boots of both players stand on the blade in all 16 pictures (`gaits/gaits-male-flight-0` to `-7`, `gaits-female-flight-0` to `-7`).
  - **The ores: the colours are proven, the lumps still look stuck on.** Each mine shows its own ore, but the beds stand off the wall like slabs and no line runs round anything (`under/under-cloudpiercer-mine-1-ore.png`, `-2-ore`, `under-frostpeak-mine-1-ore.png`, `under-mirageSands-mine-2-ore.png`). Mend drafted: `prep/faults/ore-in-the-rock.patch`, a pack only.
- **The two mends for these, seen in the pack of 24 December, 08:54 (`unity/out/overhaul/b3b/`):**
  - **`blade-line`: not good, and out again (`3ca0fd80`).** Edge-on the dark line is still in dashes, much as in B2 (`gaits/gaits-female-way-back-0.png`, `gaits-male-way-back-0.png`). The flying sword is not harmed. The fault stays open.
  - **`ore-in-the-rock`, first draft: the look is good.** The ore lies in the rock in all nine mines that have it (41 pictures; the other four of the 45 are Ramstone and Kilnrow, which it does not touch). Two small flaws: a few flat lumps lie bare, with no bed (`under/under-mine-3-ore.png`, above the middle), and on a few small lumps the dark line lies over the ore (`under-soulValley-mine-1-ore.png`; `under-mine-4-ore.png`, right). Flicker cannot be told from single pictures. This draft is out again for its cost; the third draft is not yet seen in the game.
- Not played by hand, not heard. The pictures of 53 named people were looked at on a sheet: often the player stands before the person spoken to (`seen-when-speaking`, B2). Not tried: going up and down a granary by hand.

## 2026-12-23, part A5 of the next round, run a5, pack of 08:25 (Claude Opus 5.6)
No land rebuilt. Commits `a496af34` to `61502f50`, pushed, not deployed; save version 170. Results in `unity/out/overhaul/a5/`. Pack 4,297 MB, 0 errors, joined meshes: torn none.
- **Lines on bare ground gone**: 18 views with and without (`ink-new`, `ink-old`), 6 of hills (`hills-new`, `hills-old`). Outlines of houses, trees, rocks and people stay. Far hills look the same; at walking height a bare hill loses its thin rim against the sky. Walks over ice, paving, Ember's street and four borders: no flicker in the still pictures. The owner has been sent both sets.
- **The three faults of part A are proven mended**: named people 91 PASS (Gao Bai too); Thousand Isles 18 of 18, the bare boards on Pearl Quay too; the feel of a blow 13 PASS, 0 FAIL, against Greymane (a blow answered in the middle of a step aside did not come up, so that is untried).
- Stories of five lands 96 PASS, the Battlefield's 11 PASS (lines in turn). Crafts 10, small life 10, birds 9, hunts 24, people and danger 10, older saves 9, under the ground 28. 0 FAIL, 0 exceptions.
- Frame times, 29 points, two runs against part A's pack: +0.02 ms in the middle, worst rise 0.4 ms (market stalls), worst single frame 30.8.
- Pictures **seen by me**, on sheets: lines, flicker, hills, the caravan's round heaps, small life, birds, hunts and a part of the feel. A sub-agent looked at parts A and A5 later: `prep/SECOND-LOOK-A1-A5.md`.
- The sounds: 711 recordings play without an error, **nobody has listened to them**. Not played by hand.

## 2026-12-23, part A of the next round, run a1, pack of 06:27 (Claude Opus 5.6)
No land rebuilt. Commits `afc05d8d` to `83b74d6c`, pushed, not deployed; save version 170. Results in `unity/out/overhaul/a1/`. Pack 4,293 MB, 0 errors, joined meshes: torn none.
- Small life 10 PASS, birds 9, older saves 9, people and danger 10, weather 15, hunts 24, den 10, perch 15, steps 14, crafts in other lands 10, under the ground 28. 0 exceptions.
- Stories of Frostpeak, Leviathan Coast, the Fens, Red Dust and Venom Jungle: 0 wrong.
- **Named people: 1 FAIL, a real fault of this pack.** Gao Bai in Ember could not be spoken to: the new furnace beside them took the line. Mended in the code, in no pack yet.
- **Thousand Isles: 1 FAIL, a real fault, older than this pack.** On Pearl Quay the screen says "Look at the bare boards" but the key took the boat. Mended in the code, in no pack yet.
- **The feel of a blow: 8 PASS, 5 FAIL, not proven.** The check fought beasts that fall in one or two blows and had 2 and 0 blows to judge by. It now fights Greymane; to be run on the next pack.
- Frame times, 29 points twice (`frames1`, `frames2`): the second run is 0 to 0.2 ms over the last round's (Soul's plum street 0.6), 2.9 to 6.0 ms, worst frame 30.9. The first run had other work beside it. 37 more points in `pics.log`: 2.3 to 6.4 ms, worst 35.5 over Cloudrest at dusk.
- Pictures **seen by me**, on contact sheets, some at full size: small life, birds, weather (33), people and danger, rain in three towns before and after, smoke, the noon tomb at six hours, ten boat landings, the jungle's giants, the crafts, the stories, the steps of the female player, fights and den, and ten mines before and after. **The Mother Tree is whole close under her deck.** No sub-agent has looked at any of them.
- Not seen: a beast of the "Lift" kind drawing back (it stands hidden behind the player in the picture); the male player's steps up close.
- Not played by hand, not heard.

## 2026-12-23, the last round, ten lands, run n16a, pack of 01:46 (Claude Opus 5.6)
Thousand Isles, Venom Jungle, Soul Valley, Leviathan Coast, Ember Wastes, Fallen Battlefield, Southern Wilds, Mirage Sands, Ghostlight Fens and Cloudpiercer built again. Save version 170, no change of shape. Pushed, not deployed. Results in `unity/out/overhaul/n16a/`.
- Unity: borders 386 edges, 0 over 2 cm. In the ten lands 0 people walk into something and 0 roads are cut short. Insides: 78 rooms newly reached; Azure 12 of 1,027 buildings still wrong. Rice water flat. Pack 4,293 MB, 0 errors.
- Kept places: **658, 0 wrong**, Tidewatch Pier and the piers among them.
- **Stories, 11 lands: 165 PASS, 4 not.** None was a fault of the story; what became of the four is in "The four steps" below.
- Hidden finds, caves and the rest: faults 4 PASS, folk 91, hunts 24, den 10, under the ground 28, older saves 9, shared names 15, map 16. 0 FAIL, 0 exceptions.
- Perch 8 PASS, but **Greymane never came to somebody on a perch**, so nothing was tried with it. The wolf and the serpent do give up and go home whole.
- Walks: 46 over the borders and through the towns, all clear both ways. In the ten towns 0 people without a way home, worst 0.25 m off the ground.
- **The four steps, each played again on the same pack, all now proven:** `tamerSouthLan/lan` (the save has found the tamer's box); `unpaintedBoards/bare` (one stands on Pearl Quay and is offered "Look at the bare boards", seen by me; the check's own walk misses the quay until `faults/story-check-quay` is packed); `generalStands/laid` and `stairBreaker/after` (`n16c-general`, `n16c-stair`: the terror is first beaten by the engine's own blows, 17 and 11, with a cultivator made strong for it). This proves the steps after the kill. It proves neither the feel of those fights nor that one can find the lair.
- Frame times, nothing else running, 29 points twice (`n16a/frames1`, `frames2`), 1600x900, High, median ms: Azure air-valley 4.3 and 3.8, air-evening 3.6 and 3.5, sect-gate 4.3 and 4.4, market 5.0 to 5.9, market at night 5.0; the ten lands 2.8 to 5.8 (Ember arrival the heaviest). 99% under 7.2. Worst single frame 30.7 (market stalls).
- Pictures **seen by me**: 393 of the ten lands, 42 of finds, 25 of caves, 79 of folk, hunts and the den. **Seen by sub-agents**, blind: the 393. They found small faults that I had passed over (`KNOWN-ISSUES.md`).
- Also seen by me: 77 pictures of the stories, which showed **the Mother Tree still torn** (`KNOWN-ISSUES.md`), and Pearl Quay.
- Seen by nobody: Ember's chest and Mirage's urn (the camera stood in the landmark; both pass the kept-places check).
- Not played by hand, not heard.

## 2026-12-22, lands 9 to 12, run n12a, pack of 15:52 (Claude Opus 5.6)
Build commit `fb6b1ee7`, pushed, not deployed; save version 170, shape unchanged. Order: Leviathan, Soul Valley, Venom, Isles. Results in `unity/out/overhaul/n12a/`.
- Unity: borders 386 edges, 0 over 2 cm. Village, way, place and road checks 0 faults, 0 cut short. The view is blocked in 2, 3, 3, 4 looks. Pack 4224 MB, 0 errors.
- Kept places: **1 wrong of 62**, 0 of 71, 0 of 76, 0 of 51. 14 walks clear both ways. 0 exceptions in every run.
- **FAIL: Tidewatch Pier**, 3 of 3 in this pack (the run and two more): asked to stand on the pier, the game puts the character in the water beside it, 35.0 m off. Older builds passed. Cause not known. Its picture: `n12a/pier/`.
- **Stories: 58 PASS, 5 FAIL** (2 wrong of 20, 0 of 15, 1 of 15, 2 of 14). `blankPlanks/pier` and `/dusk` follow from the pier. `unpaintedBoards/bare` and `touchNose/night` were never offered at the Pearl Quay and the wreck. `tamerSouthLan/lan` needs a find in the Southern Wilds; whether the check or the story is at fault is not known.
- Folk 89 PASS. Hunts 24. Den 10. Under the ground 28. Faults 4, the burst without qi among them. Shared names 15. Map 16. 0 FAIL in all of these.
- Pictures **seen by me** at full size: 154 of the lands, 24 of the hidden finds, 12 of the people met (`n12a/SEEN-BY-ME.md`). **Seen by sub-agents**, blind: the first 178 (`n12a/SEEN-BY-SUBAGENTS.md`); another session looked too (`SECOND-LOOK-9-12.md`).
- Not looked at: the pictures of the den, the caves, the stories, night and weather, and of the hunts. Frame times were taken while Unity was at work and do not count. Not played by hand, not heard.

## 2026-12-22, the third build of lands 6 to 8 in the lands 9 to 12 pack (15:52), run by that session, judged by session 22 (Claude Opus 5.6)
- Kept places: 0 wrong of 75, 64, 66. Faults check 4 PASS, the burst without qi among them. Folk 89 PASS, 0 FAIL. 0 errors in the logs of these runs.
- Pictures **seen by me** at full size: all 43 (18 of what changed, 18 of the hidden finds, 4 of Azure, 3 of the sect). What they show is at the top of `KNOWN-ISSUES.md`. No sub-agent has looked at them.
- Two mends did nothing or missed: the rice terraces (compared side by side with the second build) and the stele's marker stone (looked up in the built scenes).
- Not run again on this pack: the stories and the walks of lands 6 to 8. They passed on the second build, and no kept place moved since.

## 2026-12-22 twenty-second session, lands 6 to 8, runs g6a and g6b, two packs, then a third build (Claude Opus 5.6)
Commit `3c3a390d`, pushed, not deployed; save version 170, shape unchanged by this work. **Game numbers are from the second build and pack. Unity numbers are from the third build, which is in no pack yet.** Order: Frostpeak, Kunlun, Mirage.
- Third build, Unity: built in 9.7, 6.6, 6.6 min, joined 4.0, checks 11. Borders 386 edges, 0 over 2 cm, worst 1.0 cm. Roads 162, 106, 112 and lone places 168, 132, 140 walked, 0 cut short. Walks 562, 499, 729, 0 touch a thing. In every town and village 0 walk into something, 0 without a way home, 0 more than 30 cm off the ground (worst 0.21 m).
- Kept places, second against third build: 75, 64, 66, none moved, gone or new. Dry run and build agree.
- Read in the built files: Frostpeak's house material uses `Snowy.shader` and its tiles use that material; no empty materials in Kunlun or Mirage. Trees out 34, 17, 12,921 (were 28, 13, 12,916). Path stones 1, 3, 5.
- Second pack 11:22:39, 31 min. Game, one at a time: kept places 0 wrong of 75, 64, 66. 19 walks clear. Folk 89 PASS. Hunts 24. Den 10. Caves 28. Stories 45 in the three lands. Shared names 15, map 16. 0 exceptions, 0 FAIL but one.
- **1 FAIL: the burst without qi** (faults check, 3 PASS): nothing was tried, the save had qi enough. A fault of the check, changed since, not proven.
- First pack (10:11): the same numbers but stories 44 PASS 1 FAIL (`sameWell/ferry`) and the same burst FAIL. The story one was a fault of the check and passes now.
- Pictures of the second pack, **seen by me** at full size: all 125 of the lands (39, 41, 45) and 16 of night and weather. **Seen by a sub-agent** who did not know the plan: the same 125; each called its land close but not ready, and named the faults mended in the third build. 18 pictures of hidden finds missed their subject.
- Not checked: the third build in the packaged game; the hidden finds; played by hand; heard.

## 2026-12-22 twenty-first session, lands 1 to 4 run x1, two packs (Claude Opus 5.6)
Commit `67836a68`, pushed, not deployed; save version 169 (from the web release), shape unchanged by this work. Every number is from the final build and pack, from logs, unless marked "first". Final pack 05:53:41, 4128 MB, 1799 s, 0 errors. First pack 03:29:12, 4127 MB, 1632 s, 0 errors.
- Azure was rebuilt for the final pack; Red Dust, Blackwind and Willowmere are the builds of the first.
- Kept places against the version before: 74, 69, 75, 65, none moved, none gone, none new. (The first four-land build moved 77: one land's woods settings carried into the next. Mended in `LandBuild.cs`, `Take`.)
- Borders 386 edges, 0 over 2 cm, worst 1.0 cm. Lone places 150, 172, 170, 134 walked, 0 cut short. Roads 128, 80, 144, 138, 0 cut short. (Order: Red Dust, Blackwind, Azure, Willowmere.)
- Walks touching a thing: 0 in all four. No way home: Azure 1, others 0. Walk into something: Cloudrest 1 of 1012, Reed Landing 1. More than 30 cm off the ground: Cloudrest 1 (0.31 m).
- Border country, trees, boulders, small things: Red Dust 193, 47, 662; Blackwind 242, 53, 918; Azure 126, 20, 336; Willowmere 129, 11, 465.
- Saves: a made-up version 168 and a version 169 cultivator each open, are walked, save as 169 and open again where they were left. 0 exceptions.
- Game, one at a time: kept places 0 wrong of 74, 69, 75, 65. Twenty walks clear both ways. Folk 89 PASS 0 FAIL. Hunts 24, caves 28, shared names 15, map 16, perch 15 PASS, each 0 FAIL. Stories 0 wrong of 6, 8, 7, 7, 17 (with Ember). 0 exceptions.
- **Greymane's den: 6 runs of 6 passed**, 10 PASS each; home in 9 to 16 s, and he fell in 116 to 150 s.
- Azure's landing: walked from the bank onto the planks and back as one trip, twice, 0 stuck. The first form of this check **FAILED** on the way back: it set the player down on the riverbed under the planks, a fault of the check.
- Faults check: 3 PASS, **1 FAIL**: the burst without qi was not tried, because the qi came back faster than the check spent it. Not proven in the game.
- First pack only: 1 den run of 1 FAILED (Greymane, mended since); one caves run 1 FAIL (Hermit's Empty Cave, 4.5 m from its mouth), the next two 0; one walk crashed at its start and passed when run again.
- Frame times, median ms: sect-gate 4.3, night on the sect road 4.1 to 4.4, night from the air 3.1; the 53 land views 2.4 to 5.5. Taken while Unity was building another land.
- `npm test -- src/steam/folk.test.ts src/steam/roundtrip.test.ts src/steam/places.test.ts` on the merged code: 46 of 47. The one that failed ("the first pill", an uncommitted draft of another session) passes 2 times in 3: a brew can spoil.
- Pictures: `unity/out/overhaul/x1/f/land` (53), sheets `x1/z1.jpg`, `z2.jpg`, fights `z3.jpg`, night `s-night.jpg`. Seen by me at sheet size. Not played by hand, not heard.

## 2026-12-22 twentieth session, Ember Wastes run w1, third rebuild (Claude Opus 5.6)
Commit: see `SESSION-HANDOVER.md`. Not deployed; save version 168, shape unchanged. Every number is from the final build, from logs. Pack done 2026-12-21 23:26:55, 4127 MB, 1767 s, 0 errors.
- Patches `shared-homes`, `border-country`, `small-fixes`, `stories`: applied, compiled, 0 errors. Red Dust dry run before and after: every output file the same.
- Ember dry run, old plan against new: every output file the same (roads, buildings, gates, kept places). It does not show props, trees or people.
- Build: land 8.2 min, joined 3.5 min; borders 386 edges, 0 over 2 cm, worst 1.0 cm. Lone places 134, 0 cut short. Roads 88, 0 cut short. Camera 56 of 24320 looks blocked (0.2%).
- People: Cinderforge 682, **1 walks into something**; Slagfoot 52, Cooling Ford 54, Emberhook 52, Saltash 45: 0. Ways 1250 walks of 936 people past 346 things, **3 touch one**. 901 with a door, 0 with no way home (report and check agree), the farthest walk home 291 m.
- Builder report: border country 348 trees, 144 boulders, 1494 small things; villages' people 240; 78 wayside things; shop fronts Slagfoot 1, Cooling Ford 1, Saltash 1, Emberhook 0.
- Kept places against the version before the Ember work (`w1/dry0`): 9 of 64 differ (one meeting, five shelters moved or renumbered, two shelters gone).
- Game (packaged, fresh accounts, one game at a time): kept places 0 wrong of 62. Eight walks clear both ways. Folk 85 PASS 0 FAIL. Hunts 24 PASS 0 FAIL. Caves 28 PASS 0 FAIL. Stories azureFoothills 0 wrong of 6, willowmere 0 of 8, blackwindMarsh 0 of 7, redDust 0 of 7, emberWastes 0 of 17. 0 exceptions.
- Den: first run 5 PASS, **1 FAIL**, 4 LOOK (`w1/den-first.txt`): Greymane did not get home, and 67 strikes left him at full health. The same failure as 2026-12-19.
  Run again three times in full: **FAIL each time** (18, 31 and 13 m short; `w1/den-second.txt`, `den-third.txt`, `den-fourth.txt`). In the second and fourth he fell, and "with it dead, the same mouth takes them in" FAILED too (in the second the Settings page stood open, cause not known; in the fourth they walked against the cave's side). Eight short runs that stop after the walk home: 6 home in 12 to 17 s, 2 stuck. **The den check does not pass on this pack.** Not one of the marks set for Ember; open in `KNOWN-ISSUES.md`.
- Frame times, median ms: Ember's 59 views 2.4 to 5.6; Azure air-valley 3.8, air-evening 3.5, sect-gate 4.4 (3.6, 3.4, 4.0 in session 19).
- Pictures: `unity/out/overhaul/w1/land` (59), sheets `w1/a-*.jpg`, first rebuild beside this one `w1/cmp1.jpg`. Views `batch/views/emberWastes-w1.txt`.
- Seen by me: all seven sheets at sheet size, the Hundred Pills hall at full size. Gold trim is still gold there. Not played by hand, not heard.

## 2026-12-21 nineteenth session, Red Dust Crossroads run v1, two rebuilds (Claude Opus)
Commit `952f5fa4`, pushed, not deployed; save version 168, shape unchanged. The second rebuild is the final build and every number is from it, from logs, unless marked "first". Final pack 08:44:26, 4123 MB, 1596 s, 0 errors.
- Dry runs (`batch/spans.py work redDust --force`, `out/overhaul/v1/cmp.py` against `v1/dry0.json`): 67 of 74 kept places unmoved. Moved: wood spot 6 (now 970 E, -1623 N), wood spot 14 (2923 E, 147 N), ore spot 20 (3062 E, -710 N), rain shelters 3, 5, 6, 8. One new place, `archEmber` (4651 E, -940 N). Gates and bridges the same. Yards 96 -> 97, fields 77 -> 78, carriers' shade path 42 m -> 34 m.
- Build: land 12.0 min, joined 2.7 min; borders 386 edges, 0 over 2 cm, worst 1.0 cm. Red Dust City 729 people, 0 walk into something (was 4), 0 more than 30 cm off the ground (worst 0.26 m), 0 no way home. Ochre Wells 61, Mapleford 62, Kilnrow 39, Cinnabar Cut 40, Saltgate 60, Caravan Rest 45 people: each 0 walk into something, 0 no way home, 0 blocked fronts of 19, 24, 17, 15, 20, 12 country houses. Ways 1497 walks of 1142 people past 320 things, **1 touches one** (was 0): porter 287 lifting at 2325 E, -1055 N comes within 1 cm of his own barrels. Lone places 150 walked, 0 cut short. Roads 128, 0 cut short. Camera 20 of 21152 looks blocked (0.1%).
- Builder report: homes 1082 people with a door among 473, 0 with no way home (was 3); the farthest walk home is now 706 m; 40 taken out of corners. Villages' people 407, 44 walking the roads. 164 wayside things.
- Models placed: wtDustCottage 23, HouseA 25, B 22, D 19, F 12, G 21, LongHouse 6, DeepHouse 3, TallHouse 3, Hall 3, ShopLow 5 (Kilnrow 1, Cinnabar Cut 1, Saltgate 3), ShopTall 0. Thatched farmhouses, cabins and miners' huts left: 0.
- First rebuild (07:48:37, replaced): the same but for a porter at the Ember arch with no way home, and green pines lent by the Foothills near the Azure border. The rule meant to cure the brushing porter did not.
- Game (packaged, fresh accounts, one game at a time, final pack): kept places and walks: 0 wrong of 74; seven border and town walks clear both ways. Folk 85 PASS 0 FAIL. Hunts 24 PASS 0 FAIL. Den 9 PASS 1 LOOK (the usual fight-loot LOOK). Caves 28 PASS 0 FAIL. Stories azureFoothills 0 wrong of 6, willowmere 0 of 8, blackwindMarsh 0 of 7, redDust 0 of 7, 0 exceptions.
- Frame times, median ms: Azure air-valley 3.6, air-evening 3.4, sect-gate 4.0. Red Dust's 37 views 2.3 to 4.7.
- Pictures: `unity/out/overhaul/v1/land2` (37), sheets `v1/f-maple.jpg`, `f-street.jpg`, `f-close.jpg`, `f-border.jpg`; the first rebuild is `v1/land`, `s1-*.jpg`. Views `batch/views/redDust-v1.txt`.
- Seen by Haiku (full size): all but three (it skipped maple-night, tea and b-frost). Dry ground and no pink blossom in all seven Mapleford and Ochre Wells pictures; people in all street pictures; goods in all three shop fronts; textures clean; nothing floating, sunk or pink. It called farm2, farm3 and farm-terr thatched: wrong, farm3 opened at full size is an ochre-tiled roof and farm2 is flat. It was unsure of the dark roofs in eight village pictures: they are the red-pillared shrine pavilions. It called the arches tan brick, not red: true, the lit side is tan. Far conifers at maple-far, ochre-rim, b-azure-back and b-azure-air: opened by me, the wood beyond the border. close-props2 is a street, not a close-up.
- Seen by me (all four sheets at sheet size, one crop): Mapleford and Ochre Wells stand on dry tan and red ground among red maples, no lawn or blossom in or beside them; green country begins again well north of Mapleford. Every dwelling in Kilnrow, Cinnabar Cut and Saltgate is a flat earth house or an ochre-tiled one; the shrine pavilions keep blue-grey roofs and the barns, sheds and granaries their grey boards. Shop fronts show counters and goods, but no keeper was seen behind the three pictured. Farmsteads are dust houses in fenced yards. The Ember arch stands on the plain with tent and rail. On the Azure road no green pine stands on Red Dust's side; those behind the arch to the northwest are the Foothills' own wood. The road to Azure and the one to Frostpeak still run through green lawn.
- Not seen: open interiors of the two new houses, the city market people themselves moving, the brushing porter, anything at walking speed. close-house1 to 3 look at roofs and upper walls, not doorsteps.
- Not played by hand, not heard.

## 2026-12-21 eighteenth session, Red Dust Crossroads run u1, two rebuilds (Claude Fable)
Commit `fa7eb7ae`, pushed, not deployed; save version 168, shape unchanged. Two Red Dust rebuilds; the second is the final build and every number below is from it unless marked "first". All numbers from logs. Final pack 05:54:39, 4122 MB, 1597 s, 0 errors.
- Dry runs (`batch/code/base` + `batch/run-base`, the baseline before any edit, against the changed plan): only the 12 rain shelters moved, 5 arches added, yards 97 -> 96, door paths 300 -> 299, carriers' shade path 34 m -> 42 m. No other kept place moved. The second round against the first: no difference.
- Build: land 12.0 min, joined 2.7 min; borders 386 edges, 0 over 2 cm, worst 1.0 cm. Red Dust City 721 people, 4 walk into something (the same four market people at teaAwning, stallL, stallC, stallO as before the session), 0 more than 30 cm off the ground (worst 0.26 m), 0 no way home. Ochre Wells 64, Mapleford 57, Kilnrow 40, Cinnabar Cut 42, Saltgate 66, Caravan Rest 40 people: each 0 walk into something, 0 no way home, 0 blocked fronts of 19, 24, 18, 16, 17, 12 country houses. Ways 1493 walks of 1139 people past 327 things, 0 touch. Lone places 150 walked, 0 cut short. Roads 128, 0 cut short. Camera 20 of 21168 looks blocked (0.1%).
- Builder report: homes 1078 people with a door among 474; 3 with no way home (a farmer at 1573 E, -624 N shut in; porters at 2888 E, -932 N and 3886 E, -307 N; it was 1 before the session), they leave out of sight; 44 taken out of corners. Villages' people 409 (348 before), 44 walking the roads (26 before). 166 wayside things (first rebuild's count).
- Models placed: wtDustCottage 14, HouseA 13, HouseB 13, HouseD 39, LongHouse 3, DeepHouse 2, TallHouse 2, Hall 1. No dust shop was placed (0 wtDustShopLow, 0 wtDustShopTall). Still standing in villages: minerB 12, minerC 3, farmHouseA 12, B 6, C 3, D 3, E 9 (most are countryside farmsteads, which keep thatched farmhouses).
- First rebuild (pack 04:42, replaced): same check results except village counts 60, 56, 39, 42, 61, 42 and ways 1480 walks past 310 things. Its dust dressing was too thin (9, 16, 7, 7, 19, 0 things per village) and green pines, bamboo and blossom still stood in the villages, hence rebuild 2.
- Game (packaged, fresh accounts, one game at a time, on the final pack): kept places 0 wrong of 74. Seven walks (azure, frostpeakUp, kunlunUp, emberUp, battlefield, blackwind, town) clear both ways, exit 0, 0 errors. Folk 85 PASS 0 FAIL. Hunts 24 PASS 0 FAIL. Den 9 PASS 1 LOOK (the usual fight-loot LOOK). Caves 28 PASS 0 FAIL (was 26; includes "The Kilnrow diggings: in, past 10 places, and out"). Stories redDust 0 wrong of 7, 0 exceptions (only redDust was run this session).
- Frame times, median ms: Azure air-valley 3.6, air-evening 3.4, sect-gate 4.0. Red Dust's 59 views about 2.4 to 3.5.
- Pictures: final `unity/out/overhaul/u1/land2` (36) and `u1/places2` (22); sheets `u1/s2-air.jpg`, `s2-street.jpg`, `s2-border.jpg`, `s2-places.jpg`; `u1/before.jpg` is the land before the session; first rebuild `u1/land`, `u1/places`, `sheetA` to `sheetD.jpg`. Views `batch/views/redDust-u1.txt`, `redDust-u1b.txt`.
- Seen by Haiku (the four final sheets, at sheet size): bare red earth or sand between houses in every village picture except Mapleford (green lawn in maple-air, maple-low, maple-st1, maple-st2); people in all 12 street pictures; nothing floating, sunk, pink or black; lit lamps in both night pictures; arches in b-azure-back, b-kunlun, b-field-back, b-marsh, with the camp dressing clear at field and marsh. It failed: pink blossom trees at maple-air; "teal conifer-like" trees at Caravan Rest; the tower view too close to its wall. Unsure on roof kind and small props in most air pictures; dark grey tile roofs noted in Kilnrow, Cinnabar Cut and Saltgate.
- Seen by me (all four final sheets at sheet size, and all four first-rebuild sheets): I agree on Mapleford. It still sits on green lawn with earth streets (its "dust" 0.5 loses to the green river-country look), and pink blossom trees still stand beside it and near Ochre Wells, so the commit title's "no blossom grows in the dust" is not true there. Ochre Wells is red inside, green at its rim. Kilnrow, Cinnabar Cut and Saltgate read as dry earth villages with flat earth houses, things on the ground and people; a few grey-tile kit houses remain in each (most in Saltgate). Caravan Rest's teal trees are broad oasis trees, not conifers; the rest-low camera sits inside one. Green pines no longer stand inside the villages, but green pines still line the Azure border road (b-azure, b-azure-back; I did not check which land they belong to). The north and west borders (Azure, Frostpeak) are green grass with ordinary woods; the east and south are dry. No hard colour seam in the 12 border pictures. Both mine mouths with their yards seen; both caravan yards, the customs ruin with its crane, the leaning tower with a tent, a well beside a house, the awning, the banners and the milestone in its market square seen.
- Not seen: close-ups of single props, the dust houses' open interiors (Open and Room variants), the three no-way-home people, the cavern insides (checked by the cave check only), the Ember border (no arch was added there), anything at walking speed.
- Not played by hand, not heard.

## 2026-12-21 seventeenth session, Blackwind Marsh run t1, one rebuild (Claude Opus)
Commit `29955d4e`, pushed, not deployed; save version 168, shape unchanged. One Blackwind rebuild; every number is from it, from logs. After the pack one comment was moved in `LandLook.cs` (no code; it compiles).
- Dry runs (`batch/spans.py work blackwindMarsh --force`): six, five of them spent on the clearing's path. The last one: that clearing turned 60 degrees, no other place, plot or road moved.
- Build: land 6.8 min, joined 2.5 min; borders 386 edges, 0 over 2 cm, worst 1.0 cm. Reedmoor 118 people, Rushlight 43, Cinnabar Ford 44, Eelgrass 38: 0 walk into something (was 1), 0 more than 30 cm off the ground, 0 no way home. Ways 394 walks, 0 touch a thing. Lone places 172 walked, 0 cut short (was 2). Roads 80, 0 cut short. Camera: 2 of 5184 looks blocked (0.0%). Pack done 02:42:58, 26 min.
- Builder report: wtMarshHouseA 9, B 10, D 10 (was 2, 6, 5), wtEarthCottage 4, wtReedCottage 3; reed stands 32 in Reedmoor (new), 42, 69, 17 in the others; mud more than half bare on 7,329 of 21,908 square metres at Rushlight and 7,543 of 19,420 at Cinnabar Ford (about a third, the fading rim counted); 317 reeds and 29 lotus patches round 5 things on posts; 101 wayside things.
- Game (packaged, fresh accounts): kept places 0 wrong of 69; all seven border and town walks clear both ways; stories blackwindMarsh 0 wrong of 7, willowmere 0 of 8, azureFoothills 0 of 6, 0 exceptions; hunts 24 PASS 0 FAIL 0 LOOK; den 9 PASS 1 LOOK (the usual fight-loot LOOK); caves 26 PASS 0 FAIL; folk 85 PASS 0 FAIL.
- Folk was run twice. Beside the story check, two game windows at once: 55 PASS 32 FAIL (use key, words, buttons; kept as `t1/folk-beside-stories.txt`). Alone on the same build: 85 PASS 0 FAIL. The fault was in how I ran it; `run-all.sh` runs one at a time again.
- Frame times, median ms: Azure air-valley 3.6, air-evening 3.3, sect-gate 4.0. Blackwind's 25 views 2.2 to 4.7 (village streets 3.6 to 4.7, airs 3.5 to 4.7). Willowmere fisherman views 5.1 and 5.6.
- Pictures: `unity/out/overhaul/t1/land` (27) and `t1/land2` (9, aimed again); sheets `t1/sheetA.jpg` (villages), `sheetB.jpg`, `sheetC.jpg`, `sheetD.jpg`; `before.jpg` is session 16's three airs. Views `batch/views/blackwindMarsh-t1.txt`, `-t1b.txt`.
- Seen by Haiku (all 27 of `land`, full size): bare dark earth between the houses in all eight Rushlight and Cinnabar pictures; dark board houses and people in Reedmoor's streets; reeds and lotus in the water at the Reed Shrine, Drowned Shrine, Oath Willow and stele; nothing floating or half in a wall except two unsures (the red-sailed junk in reed-air, the stele's carved arcs). It failed: no reeds seen in the villages; pink trees far off in rush-air, cinn-low, border-field, border-south; a thin pale rim round the islets; a colour change at border-south. Not shown to Haiku: `land2`.
- Seen by me: all four sheets, and close crops of rush-air, cinn-low, cinn-air, islets and w-fisher1. Against Haiku: the reeds are there (stands with brown heads in cinn-low and all through cinn-air; Haiku took them for shrubs). The islets' rim is a thin broken wash line, not the old hard ring. Border-south's green fades into the Red Dust red over a stretch of ground, no hard edge. The far pink trees I take to be the neighbours' (the builder now plants none in the marsh); not measured. Two wayside benches with sitters are seen (bench1-w, bench2-w). Willowmere's two fishermen stand on dry ground behind the fish rack and the net. The cut path now ends at the clearing beside the pavilion (clearing-top).
- Not seen: the Cinnabar goods lifter himself (roofs in the way; proven by the village check only). The junk and the stele arcs were not looked at closer; neither was changed.
- Not played by hand, not heard.

## 2026-12-20 sixteenth session, Blackwind Marsh run s1, two rebuilds (Claude Fable)
Commit `7ef17742`, save version 168, shape unchanged, not deployed. Two Blackwind rebuilds; the second is the final build and every game number below is from it unless marked "first". All numbers from logs.
- Dry run (`batch/spans.py work blackwindMarsh`) against a baseline taken before any edit: only "boardwalks: 22, 2760 m -> 2748 m" differs (the stele walk now stops short of the stele); no kept place moved.
- Build (final): land 6.7 min; borders 386 edges, 0 over 2 cm, worst 1.0 cm. Village: Reedmoor 117 people, 0 walk into something; Cinnabar Ford 1 walks into something (a goods lifter into wtMerchantHallOpen, person 157; was 2 before this session); 0 more than 30 cm off the ground; 0 no way home. Ways: 396 walks, 0 touch a thing. Lone places 172 walked, 2 cut short (both the old "clearing by the road" fault at -801.6 E, -2716.3 N; was 4). Roads 80 walked, 0 cut short (was 2: the Eelgrass lookout trail). Camera 0.0% blocked. Pack `[Build] world Succeeded`, 4110 MB, 1526 s, 0 errors (00:02:55).
- First rebuild only: lone places 4 cut short, because a wayside rock stood on the path to a rain shelter at -956 E, -3377.8 N. Fixed in `LandWays.cs` (stones cleared from footpaths like trees); final report "stones taken out of the ways: 1".
- Builder report (final): 101 wayside things; marsh villages 42, 69 and 17 reed stands; villages' people 232; homes 300 with a door, 0 no way home; 32 walking Reedmoor's streets (was 0); models wtMarshHouseA 2, B 6, D 5 (first-rebuild count).
- Game (packaged, final): kept places 0 wrong of 69; all seven border and town walks clear both ways; stories blackwindMarsh 0 wrong of 7, willowmere 0 wrong of 8, azureFoothills 0 wrong of 6, 0 exceptions; folk 85 PASS 0 FAIL; hunts 24 PASS 0 FAIL 0 LOOK; den 9 PASS 1 LOOK (the usual fight-loot LOOK); caves 26 PASS 0 FAIL.
- Frame times, median ms: Azure air-valley 3.7, air-evening 3.4, sect-gate 4.1. Blackwind's 21 views 2.6 to 4.8 (streets 3.7 to 4.8, airs 3.6 to 4.8, pavilion and waysides 2.6 to 3.1). Willowmere w-landing 4.2, w-landing2 4.0, w-planks-air 4.6.
- Pictures: final `unity/out/overhaul/s1/land` (24), sheets `s1/sheets/villages.jpg` and `places-wayside.jpg`; first rebuild `s1/land-first`, `s1/sheets-first`. Views `batch/views/blackwindMarsh-s1.txt`.
- Seen by Haiku (final sheets, small tiles): dark board and thatch houses, not white farmhouses, in Rushlight and Reedmoor; Cinnabar "dark timber with white lattice, tiled" (unsure); people on the ground in Cinnabar and Reedmoor streets, unsure in Rushlight and Eelgrass; nothing floating, sunk, pink or black anywhere; reeds or racks not clearly seen in any street tile; rush-air and cinn-air read as green farm villages with lawn, eel-air and reed-air as marsh; night lamps lit; pavilion dressed and lit at night, on wide bare mud in pav1; plank walk reaches the stele; eel-trail "no planks visible"; way-bench1 and 2 unsure (no clear bench); way-stone1 and 2 a stone marker by the road; Willowmere landing steps yes, a boat in w-landing2, no people but the player in either landing view.
- Seen by me: both final sheets and both first-rebuild village and places sheets. I agree with Haiku on every line above except: eel-trail does cross a low rail-less plank run (dark strip left of the pavilion); people are in every street tile (small in Eelgrass); a small bench stands behind the player in way-bench1, not clear enough to call seen; Willowmere's landing shows two boats under the bridge side and the stone steps. I did not see the moved fisherman in either landing view. rush-st2 has a lantern post right against the camera (view placement, not a fault).
- Not played by hand, not heard.

## 2026-12-20 fifteenth session, Willowmere runs r1 and r2 (Claude Opus)
Commit `54fe673e`, pushed, not deployed; save version 168, shape unchanged. Two Willowmere rebuilds; r2 is the final run. All numbers from logs.
- Dry run (`batch/spans.py work willowmere`) against session 14's: only the landing line differs ("planks 5 m"); no kept place moved.
- Build r2: borders 386 edges, 0 over 2 cm, worst 1.0 cm. Village 803 people (695 in r1, 582 in session 14), 1 walks into something (same), 0 more than 30 cm off the ground (worst 0.25 m), 0 no way home. Ways: 0 people's walks touch a thing (was 7). Lone places 134 walked 0 cut short; roads 138 0 cut short; camera 0.0% blocked. Player pack Succeeded 4108 MB, 1568 s, 0 errors.
- Game (packaged, r2): kept places 0 wrong of 65; six border and town walks clear; stories willowmere 0 wrong of 8 (firstBowl and millGrinds PASS), azureFoothills 0 wrong of 6; folk 85 PASS; hunts 24 PASS 0 FAIL; den 9 PASS 1 LOOK (the usual fight-loot LOOK); caves pass.
- Hunts after the check was mended: r1 pack, machine idle, three runs in a row, 24 PASS 0 FAIL 0 LOOK 0 exceptions each, both blow/art lines every time (herds: rabbit,wolf,rabbit,wolf / wolf,rabbit,wolf,wolf / rabbit,serpent,wolf,rabbit); a fourth run in r2: 24 PASS 0 FAIL. Logs `unity/out/overhaul/r1/hunts1-3.txt`, `r2/hunts.txt`. Cause was in the check (random herd with no second fighter; name line read once at the edge of the 9 m word range); see `SESSION-HANDOVER.md` session 15.
- Frame times, median ms: views air-valley 3.6, air-evening 3.3, sect-gate 3.9; Willowmere t-edge2 4.9, t-air 4.1.
- Ferry hull measured in the editor (tile T9_4): bottom y 1.10, ground under middle 2.02, so 0.9 m into the bank.
- Pictures: r1 `unity/out/overhaul/r1/sheets/steps.jpg`, `edge.jpg`, `wayside.jpg` (views `batch/views/willowmere-r1.txt`); r2 `unity/out/overhaul/r2/edge.jpg` (t-edge2, t-air).
- Seen by Haiku (r1 sheets): stone steps yes, boats yes, waystone yes; planks, bench unsure; edge unsure leaning no (before the band moved). Seen by me: r1 steps sheet, r1 edge sheet (no change inside the ring), r2 edge sheet (t-air shows dug field rows inside the ring canal; t-edge2 fenced yard lawn unchanged). Not opened by me: the wayside sheet. Not looked at by Haiku: the r2 edge sheet. Not pictured again: r2's landing and fisherman.
- Not played by hand, not heard.

## 2026-12-20 fourteenth session, Willowmere runs q1 and q2 (Claude Fable)
Commit `0bd271db`, pushed, not deployed; save version 168, shape unchanged. Two Willowmere rebuilds; q2 is the final run. All numbers from logs.
- Dry run (`batch/spans.py work willowmere`): only the landing lines differ from session 13's dry run; no kept place moved.
- Build: borders 386 edges, 0 over 2 cm, worst 1.0 cm (same as before). Village 582 people, 1 walks into something (was 1), 0 more than 30 cm off the ground (worst 0.25 m), 0 with no way home. Ways: 7 people's walks touch a thing (was 6; goodsBarrels). Lone places 134 walked, 0 cut short; roads 138, 0 cut short; camera 0.0% blocked. Pack `[Build] world Succeeded`, 4101 MB, 0 errors.
- Game (packaged): kept places 0 wrong of 65; all six border and town walks clear both ways; bridges measured as foretold; folk passes; den passes; caves pass; stories willowmere 0 wrong of 8, azureFoothills 0 wrong of 6.
- Hunts: first run (while a dry run was loading the machine) 3 FAIL; rerun alone 0 FAIL, 22 PASS. Session 13's run had 24 PASS: the lines "the art on the first key is cast, and waits" and "the heavy blow is paid for and waits its time" did not print (neither pass nor fail) in this session's runs; not explained, no fight code changed. Third run: `hunts3.txt` (q1, third run) finished: 23 PASS lines, 1 FAIL line ("the foot of the screen says what it is: Grey Foothill Wolf, Grade 1 - Body Tempering, Level 5, far weaker than you"), and both missing lines DO appear ("the heavy blow is paid for and waits its time" and "the art on the first key is cast, and waits", lines 10 and 11); not in `hunts2.txt`. The FAIL is a text line on the fight screen, not looked into; 'exceptions in the log: 0'. Earlier files: `hunts.txt` (first run), `hunts2.txt` (rerun).
- Frame times, median ms, session 13 -> now: t-bridgeSt 4.1 -> 4.8, t-bridgeSt2 4.4 -> 5.6, t-northQuay 4.4 -> 4.8, t-weavers 4.1 -> 4.7, t-reedSt 3.5 -> 4.2, t-night 3.9 -> 4.2, t-air 3.5 -> 3.6; new landing views 3.2 to 4.8. Azure (measured while a kit build ran, not a clean number): sect-gate 4.1 -> 4.4, avenue 6.1 -> 6.5. All well under 16.7 ms.
- Pictures: `unity/out/overhaul/q1` (first rebuild; sheets in `q1/sheets`) and `q2` (final; `q2/sheets`); views `batch/views/willowmere-q1.txt`, `-q2.txt`.
- Seen by Haiku (contact sheets): all before/after town pairs "after more varied and lived-in" except one it could not read; people counts up in every street tile; it could not confirm the stone steps in any picture.
- Seen by me: before/after sheets ba1 and ba3, first landing sheet, final landing sheet, edge view t-edge2, sunken ferry near view (reads as grounded; not measured). NOT seen by anyone: the stone steps at the landing; the night view after the final rebuild was not opened by me.
- Not played by hand, not heard.

## 2026-12-20 thirteenth session, Willowmere runs p2 and p3 (Claude Fable)
Commit `b57c5fae`, pushed, not deployed; save version 168, shape unchanged. Run p1 was a scripts-only pack (87 s). Two Willowmere rebuilds; p3 is the final run.
- Run p2 (after rebuild 1): same borders and story results as p3 (firstBowl/told PASS, words after 1.1 s). Its folk, hunts, den and caves checks were stopped unfinished by the main session, so they are not results.
- Run p3 build (land build 8.6 min): borders 386 edges, 0 over 2 cm, worst 1.0 cm; village 287 people, 1 walks into something (was 3 before the session); ways: 6 touch one (was 8); lone places 130 walked, 0 cut short; roads 138, 0 cut short; camera 0.0% blocked; pack Succeeded 1487 s, 0 errors.
- Run p3 game (packaged game, fresh account): kept places 0 wrong of 65; border and town walks clear both ways; stories willowmere 0 wrong of 8, azureFoothills 0 wrong of 6, firstBowl/told PASS again; folk 85 PASS 0 FAIL; hunts 24 PASS 0 FAIL 0 LOOK; den 9 PASS 0 FAIL 1 LOOK (the usual fight-loot look); caves 26 PASS 0 FAIL.
- Views p3 (frame time): Azure air-valley 3.6 ms, air-evening 3.3, sect-gate 4.1 (median; left as recorded), fly-peaks 3.3, no worse than before. Willowmere w-mill-back 3.8 ms, w-ferry-near 3.0 ms.
- Pictures, seen by Haiku and by me: p2 sheets `unity/out/overhaul/p2/sheets/places.jpg`, `streets.jpg`, `town.jpg`; p3 sheet `unity/out/overhaul/p3/sheets/mill-ferry.jpg` (7 views). Detail in `regions/02-willowmere.md`. Town and street pictures were not retaken in p3 (nothing there changed between the rebuilds). No wayside picture in Willowmere.
- Not played by hand, not heard.

## 2026-12-20 thirteenth session (Claude Fable)
Run p1: Willowmere story check (`unity/out/storycheck/p1/willowmere`), pack 87 s, 0 errors.
- Stories: willowmere 0 wrong of 8; firstBowl/told still LOOK. At the talk press the walker was 11.4 m from person 20 (0.1 m below, drawn, at Work, free for a word, beside -1, hour 10.0): the check's straight-line walker stops short. Check's fault, not the game's. Fix in `StoryTour.cs` (set the walker 1.4 m beside the person if more than 2.2 m off); Proven: firstBowl/told PASS in run p2 (words after 1.1 s) and again in run p3.
- Wayside views (`journey-n4.txt`; pictures `unity/out/overhaul/p1/journey/`, sheet `unity/out/overhaul/p1/sheets/wayside.jpg`): seen by me, not by Haiku. c9 and c9b show the waystone beside the sect road; c7b shows the cart with baskets at the bottom edge; c7 has the cart mostly behind the cultivator. Props read in the editor stand where recorded (hand cart 173.4 E 396.2 N, waystone 380.9 E 526.5 N). The old c7/c9 failed because the eye view sits about 5 m up and looked level.
- Sect-gate frame time about 0.8 ms rise (4.6 to 4.8 ms): left as recorded, not traced.
- Not heard, not played by hand.

## 2026-12-19 twelfth session, part b (Claude Sonnet)
Commit `295c7149` (pushed). Rebuild n3: 0 errors, dry run 0 lines differ.
- Roads: 144 walked, 2 cut short (both old Jade Mirror Lake path). Lookout trail passes both ways.
- Stories: azure 0 wrong of 6; willowmere 0 wrong of 8; firstBowl/told no words (near "", says False).
- Views: sect-gate 4.6 ms (n2 4.7, n1 4.8). Wayside c7/c9: prop not shown (Haiku no, no; me trees, bamboo). Stair t1/t2: Haiku unsure/no; me saw stair and rail, gap unclear.
- Lanes l1, l4 lamps seen (n1); l2 not proven. Not heard, not played.

## 2026-12-19 eleventh overhaul session: Azure and story leftovers (Claude Opus)
Commit `4788d05a` (pushed). Save 168. No land rebuilt. Runs m1 and m2.

| Run | What | Result |
| --- | --- | --- |
| m1 | Scripts pack (84 s, 0 errors); full pack 1625 s, 0 errors | folk 85/0; hunts 24 PASS 0 FAIL 1 LOOK on rerun (first run 1 FAIL "another comes in its place: 2 then 3", not repeated); den 0 FAIL 1 LOOK (same); caves pass; views air-valley 3.7 ms, air-evening 3.5, sect-gate 4.7 (no gain). Stories: willowmere 0 wrong (1 LOOK), thousandIsles 0 wrong 0 LOOK, venomJungle 0 wrong, fallenBattlefield 0 wrong. millGrinds/told and diversPearl/told now PASS; firstBowl/told still LOOK |
| m2 | Stories after the bowl changes | willowmere 0 wrong, venomJungle 0 wrong |
| Dry runs | `out/overhaul/m1` dry-1, dry-2 against dry-base | Lookout trail fixes both reshuffled kept places; reverted, layout equals HEAD |

Seen by Haiku (m1): rice bowl 12:00 no bowl, daylight PASS; idol 6:00 empty PASS.
Seen by me (m2, game pictures): rice bowl on the front step at 6:30; idol bowl full and green on the second step at 19:00. Two Banners: the check sits at 17.7, the start of the 17.5-19.5 window, so the light is late afternoon; judged the check's hour, not a fault.
Not heard, not played by hand.

## 2026-12-19 tenth overhaul session: Azure journey finished (Claude Fable)
Commit `8b53aea8` (pushed, not deployed). Save 167. Runs `unity/out/overhaul/k1` and `k2`, story checks `unity/out/storycheck/k1` and `k2`. No other land touched.

| Run | What | Result |
| --- | --- | --- |
| k1 | Azure rebuilt + full pack 11:17 (1650 s, 0 errors) | folk 85/0; hunts 22/0/0 LOOK (s9: 1 LOOK); den 9/0/1 LOOK (same); caves 26/0; Azure stories 6 PASS, 0 exceptions. Frame time: air-valley 3.8 ms, air-evening 3.5, sect-gate 4.6 (j2 3.6 / 3.3 / 3.9) |
| k2 | Azure rebuilt + full pack 12:31 (1646 s, 0 errors); second build only for the cave bamboo | Same checks as k1. air-evening 3.6, sect-gate 4.8. Builder: borders worst 1.0 cm; village 0 bad; ways 7 touch one; places 1 cut short (same); camera 0.2% blocked; ROADS 4 cut short (was 2): lookout trail at kit bridge COL_30 (622 E 673 N) 0.7 m / 2.1 m short, cause not found |
| Dry run (before building) | against j2/dry-2 | No kept place moved; cliff stair bridge fits (18 kit bridges) |

Seen by Haiku (k1, 21 pictures): PASS f5-east-near, f7-east-below, d1-front, c3, c4, c6, c8, l1 to l4, l5-night; UNSURE f1-west, f2-east, f6-below, h4-path, d4-approach, c2-road, c7-road; FAIL h2-mouth, h5-in. Haiku did not see k2.
Seen by me (Claude Fable): all 21 of k1 and the 4 cave pictures of k2 (small contact sheets). Details in `JOURNEY-AUDIT.md` Part 6. Passes: falls, cave (after k2), den, l3, l5. Not at standard: l1; no wayside thing visible anywhere.
Not heard, not played by hand. Sound not checked.

## 2026-12-19 ninth overhaul session: story faults, 13th stone (Claude Opus)
Commit: see git log. Soul Valley rebuilt + full pack 08:33 (1640 s, 0 errors). Pictures and logs: `unity/out/overhaul/s9`, `unity/out/storycheck/s9`. Run s9 against `j2` (regular checks) and against story check `run2`/`run3`.

| Run | What | Result |
| --- | --- | --- |
| `overhaul/s9` against `j2` | folk, hunts, den, caves, views | folk 85/0 (j2 85/0); hunts 22 PASS 0 FAIL 1 LOOK (vitality 0.58 to 0.60, new, not touched by this work; j2 22/0/0); den 9/0/1 same; caves 26/0 same; views air-valley 3.7 ms, air-evening 3.4, sect-gate 4.0 |
| Soul Valley checks | village, ways, places, roads, camera, borders | village 0 bad, ways 5 touch one, places 0 short, roads 0 short, camera 0.0% blocked; borders worst 1.0 cm |
| `storycheck/s9` against `run2`/`run3` | 7 lands | 0 FAIL. Blackwind 0 wrong of 7 (Who Trims the Lamp ends; was FAIL). Venom Jungle 0 of 8 (Tuoba Ye passes; was FAIL). Red Dust 0 of 7 (crowd beat passes; was LOOK). Soul Valley 0 of 7 (countStones/end came to soulStones). Fallen Battlefield 0 of 8 + 2 OFF (skull seats). Willowmere 2 LOOK (firstBowl, millGrinds). Thousand Isles 1 LOOK (diversPearl) |
| Pictures seen by me (Claude Opus) | story-countStones-end, story-trimsLamp-seat, f3-seat, h2-mouth, h2b-mouth, n3b-road | countStones-end: stone/box sits on the platform edge outside the ring stones, words show. trimsLamp-seat: night, seat, words show; the lamp across the water not visible. f3-seat: open, seat prompt, fall partly behind a pine, usable. h2-mouth: inside pine leaves, still broken. h2b-mouth: rock and slope, no mouth, still broken. n3b-road: night, bridge, road to a lit walled town readable, so the night road is judged readable. n3-road not opened |
| Pictures seen by Haiku | none | |

Not tested: the 13th stone is still the old stump/crate prop; the cave mouth is unseen; nobody has heard or played any of it by hand.

## 2026-12-19 seventh overhaul session: the 31 side stories (Claude Opus)
Commit `9df6ec70` (pushed). Packed game (scripts only, about 05:30) matches it. Save version still 167. Compiled clean. Pictures are under `unity/out/storycheck/run2` (six lands) and `run3` (ten lands); the check is `-savecheck stories -stories`, launcher `unity/out/handover/stories/story-check.py`.

| Run | What | Result |
| --- | --- | --- |
| `storycheck/run2`, `run3` (last run per land) | one game run per land, save standing in that land, every hidden place map-marked | 103 PASS lines in all (65 in run3, 38 in run2; each count includes one "started with -stories" line per land). 2 FAIL: Who Trims the Lamp, seat beat (the Reed Shrine hidden place is never found at its built stand: builder fault already listed, Blackwind 1 and 2); Where the Venom Goes, Tuoba Ye beat (the tour could not walk up to him; the story's other beats pass). 4 LOOK: town-crowd talk beats in Willowmere (2), Red Dust, Thousand Isles, where nobody of the crowd stood still. 2 OFF: The Seat in the Skull seat beats, waiting on builder change B. |
| Pictures | 13 story pictures looked at by Haiku (run2: cupStillWarm-sit, huaLianRope-needles, downTheWell-edge, glassRemembers-seat, twoBanners-dusk, serviceHours-seat, nameFaceDown-board, blankPlanks-dusk, herShoulder-seat, countStones-circle, cutYourOwn-steps, barefoot-seat, tollKeeper-end) | All show the story's words, player visible, no black screen. One unsure: twoBanners-dusk looks more like day than evening. Seen by me (Claude Opus): none. |
| Regular checks (`out/overhaul/s1` against `j1`) | folk, hunts, den, caves, Azure views | folk 85 PASS / 0 FAIL (same); hunts 23 PASS / 0 FAIL (j1 had 1 luck FAIL); den 9 PASS (same); caves 26 PASS (same); Azure views taken, frame times alike (median 3.3 to 4.1 ms). 0 exceptions in every log. |

Not tested: the rice bowl and venom bowl were never looked at (their beats fire: venomGoes dusk 18.2, dawn 5.2, firstBowl dawn 6.2, serviceHours 20.7); the shrine bell has not been heard; the idol at 19:00 and 6:00 and the rice bowl at 6:30 and 12:00 have no pictures. Not seen moving, not heard.

## 2026-12-18 late afternoon: second overhaul session (final pack about 14:55, scripts only; world data still 11:18)
Commits, none pushed: `3572a54f` ice bell, `049c286f` safe landing, `eee45b8e` terror and no fleeing, `a83017c4` folk check, `9ea27b50` three more wonders.
Pictures are under `unity/out/overhaul/<run>`; views files in `evidence/`. No sound was heard by anybody.

| Run | What | Result |
| --- | --- | --- |
| `job1a` (`wonders-views4.txt`) | first set, before fixes | Seen: the mill wheel turns (two pictures 2.4 s apart, paddles moved). Lanterns: lights lead on at 25 m, the first is gone at 5 m with the next bright. Shrine: lit 02:54, out after 03:00 for four pictures, lit again. One dark picture when the wonder woke again as its water tile arrived (a blink, not fixed). Ice bell: nothing seen (fault) |
| `job1c` | ice bell after the fix | Seen: dark teal ring spreading on the ice by day and by night; snow falling in pictures 5 to 12 and absent 0 to 4 and 13 to 17, with the note |
| `rig-fix-a`, `rig-after2` | `-savecheck plain -to` at bad places | Before: set down at the start, 1.9 km off. After: "near where they were going" at 6.17 m on the ground; an off-map point gives "where they last stood firm". A point 12 m up over a roof lands on the roof (older behaviour, the roof passes the standing check) |
| `terror2` (`terror-views.txt`, lair-found throwaway save) | walking to Greymane's den from 165 m | Log: ground wakes at 165 m, Greymane placed 159 m off, unseen. Seen standing at the den mouth at 60 m and 30 m, already there |
| `terror3` (`terror-views2.txt`) | free camera 14 m from the den as it wakes | Log: comes home from 55 m, out of sight. In 36 s of pictures it never pops in and never arrives: a free camera is not a walker afoot, so the herd holds still. Not a proof of arrival |
| `terror4` (folk tour on the lair-found save) | a real walker in the den | PASS "the terror comes home from out of sight: first stood 32 m off". Its walk in to the den was not pictured |
| `job7a`, `job7b`, `job7c` (`wonders-views6/7/8.txt`) | Last Word, First Step, Hanging Garden | Seen: motes gathering at the stone with a glow by night. First Step: gold glow at the tread, a ring on it, a spark above and beyond, then small lights going up (small on screen). Garden: pale petals falling by day and at dusk after being made larger; the violet light was not made out, and no flowering tree is seen above them (the place is a mound among trees) |
| `python unity/out/handover/hunts/hunts-check.py -shots` | final pack | 24 PASS, 0 FAIL, 0 exceptions, incl. "the fly key does not lift them out of the fight". An earlier run had one FAIL "a step aside goes 2.3 m" (wants 2.5 to 6); it passed this time, so it is flaky |
| `python unity/out/handover/folk/folk-check.py -shots` | final pack less one message edit | 81 PASS, 0 FAIL, 0 exceptions; all 18 elders "has a word to say". LOOK: guWenshu cannot be walked up to (3.6 m off). LOOK "no terror came" was the check's own save (lair not found, 40 kills short); the check now says so |

Not tested in the game: a cave mouth refusing entry mid-fight (code only); the menu no longer restarting a wind-up (code only); the height rule and no waking from flight (code only); the map's "way is blocked" line.

## 2026-12-18 afternoon: the Wonders build (scripts packed about 13:32, world data still 11:18)
Command: `bash unity/out/handover/game.sh overhaul/<run> -wonders -savecheck views -views unity/out/handover/world-overhaul/evidence/<file>`
(`-wonders` wakes every wonder in a loaded land and makes the ice bell ring every 16 s, for the checks only.)

| Run | Views file | Result |
| --- | --- | --- |
| `out/overhaul/wonders1` | `wonders-views.txt` (15 views) | exit 0, 0 errors, medians 2.0 to 3.5 ms, worst 23 ms |
| `out/overhaul/wonders2` | `wonders-views2.txt` (11 views) | exit 0, 0 errors |
| `out/overhaul/wonders4` | `wonders-views3.txt` (8 views) | exit 0, 0 errors, on the final pack |
(`wonders3` ran on the pack before the last one: ignore it.)

| Thing | Seen | Not seen or not proven |
| --- | --- | --- |
| Debtors' Well | Coins to the brim, a glint (`wonders2/well-stand.png`, `well-close.png`) | The falling coin's sound |
| Well Into the Sky | Blue glow and rising mist by night, lit stones (`wonders1/skywell-night.png`) | The draught's sound |
| Shrine in the Reeds | Warm lamp light on the statue, a flame at the bowl (`wonders2/shrine-near.png`) | The 3 o'clock trimming |
| Bridge of Lanterns | Pale lights leading on over the water with reflections (`wonders1/lantern-night.png`, `lantern-end.png`) | That the nearest fades as one walks up; the chime |
| Island That Breathes | Pale rings on the sea by the shell (`wonders2/turtle-near.png`) | Any rise and fall (not built); the breath sound |
| Bell Under the Ice | Teal light and drifting motes at night (`wonders2/icebell-near.png`) | The ring on the ice (six day views, none caught it); the snow stopping (no snow was falling); the note |
| Miller's Silent Wheel | The wheel on the back wall (`wonders1/mill-back.png`); a pale puff at the door (`wonders4/mill-door.png`) | That the wheel turns (one still picture); the grinding |
| Bell of Frostpeak tolling | Nothing | All of it: sound only |

Found and fixed on the way: lamps placed at the lake bed sat under the ice and inside the shrine's base (now placed from the
water's height); a wonder that woke before its water tile arrived kept the wrong height (now wakes afresh).

## 2026-12-18 midday: verification of the 11:46 build
`out/overhaul/verify1` (22 views) and `verify2` (5 views): exit 0, 0 errors. What was seen is in `CURRENT-STATE.md`.

## 2026-12-18 evening (third overhaul session): fight rules, small faults, Discovered, six hidden places
Final pack 16:2x, at commit `45dbb9d2`. No sound was heard by anybody. Nothing was played by hand.

### The den check (`python unity/out/handover/hunts/hunts-check.py -den -shots`, out `unity/out/huntscheck-den`)
New: a made save with the lair found (`extras/terror-save.cjs ... strong`). Second run, after the fix: all PASS, 0 exceptions.

| Case | Result |
| --- | --- |
| Flown from 280 m to 5 m of the den, 49 m over it | Nothing wakes |
| On foot, 14 m from the lair | It wakes |
| Greymane's walk home | 45 m on its feet in 14 s, longest step 0.06 m, stands 7 m from its place. Seen walking in `hunts-walk-home-3.png` |
| Cultivation page held 3.5 s over a blow | The blow waits and lands 0.55 s after the page shuts |
| 1.5 s in the mouth of the Wolf's Den with Greymane on them | Not taken in. The refusal line is seen in `hunts-cave-refused.png` |
| The same mouth with it dead | Taken in |
| 150 m off on the flat and 47 m above (237 m counted) | Nothing wakes; 100 m on its own level wakes it |

The first run failed "walks home": the terror walked 18 m and stood 36 m short, behind a cliff. Fixed in `935aaf5e`.
Two other first-run lines were my check's own misjudgements (fixed in the check, not in the game).

### The main hunts check (`hunts-check.py -shots`), on the final pack but one
24 PASS, 0 FAIL, 1 LOOK (vitality after standing back, as before), 0 exceptions.
"a step aside goes 4.5 m (behind them 3.9 m were clear, so they turned their back to 6.0)": see Known issues for what this shows.
One earlier run hung: a quarry went with its herd while the check walked up to it, and the check stopped on a null. Guarded in the check.

### The folk check (`folk-check.py -shots`, out `unity/out/folkcheck`), on the pack before the last two tweaks
85 PASS, 0 FAIL, 0 LOOK, 0 exceptions. Gu Wenshu is walked up to (seen: `folk-guWenshu.png`, the speak line shows).
Discovered: shown once at the Sword-Testing Stone, not again on coming back, the cairn names itself, the save unchanged.
Seen: `folk-landmark.png` ("DISCOVERED / The Sword-Testing Stone", a ring of light on the ground, motes).
After that picture the ring was made fainter (it was heavy); the fainter ring has not been pictured.

### Roof landing (`game.sh overhaul/roof-after -savecheck plain -to -1614.5,-994.7,30`)
Set down on the grass at 6.28 m, 5.0 m from the point; the mill roof there is at 12.15 m. The same point was not run before the fix.

### Pictures (`out/overhaul/five-close`, `five-close2`, `five-close3`, `five-close4`, `tea`; views files `evidence/five-*.txt`; all exit 0, 0 exceptions)
| Thing | Seen | Not seen or not proven |
| --- | --- | --- |
| Banner That Will Not Fall | Dark red and gold rags hanging from the bar and finial (`five-close2/banner-rags-00.png`, `banner-gap.png`) | That they move and then go still (stills only); the creak; the night light in the gap |
| Glass Field | A small ring across the glass, a burst of gold-orange fire, an orange ring running out (`five-close3/glass-fire-08..11.png`) | The standing flame of "the other one" by day; that standing at the spot starts it (the pictures used `-wonders`); the roar |
| Drowned Gate | The gate character in barnacles on both great piers, pale rings at the pier feet (`five-close/gate-pier-00.png`, `gate-wide-*.png`) | The spray; the surf sound. No tide, so no "second board at low water" |
| Caravan That Arrived | Mounds with leaning staves in two files past the wagons (`five-close2/caravan-along-00.png`) | The bells (small on screen); the sand puffs; the sound |
| Watcher's Platform | Gold leaves coming down under the tree by day and night; the drum; the deck lit warm at night (`five-close/watcher-below-*.png`, `five-close2/deck-night.png`) | The stool, book and bow: the log says they stand on the deck 8.6 m up, but four tries at a picture all ended under the roof. The drum beat and page |
| Hermit's tea | The cup on its stone with a small warm light (`tea/under-hermitCave-1-meditate.png`) | The steam (too faint to tell in that picture) |
| Hanging Garden | Leaf masses and violet blossom over the mound, petals falling; blossom keeps a soft light at night (`five-close4/garden-west.png`, `garden-west-n.png`) | The whole tree in one picture (jungle in the way from every side tried); trunk, deck and ladder |
| First Step | A sparkle of light in the air a pace on; a warm light at the print at night (`five-close/firststep-day-02.png`, `firststep-night-*.png`) | The rings on the rock in the frames looked at |
| Mill's flour | A pale haze at the door (`five-close4/mill-near-00.png`) | The dusting on the step as separate from the haze |
| Shrine lamp at waking | Lit in all eight pictures 0.7 s apart from arrival (`five-close3/shrine-wake-*.png`) | That the water tile arrived inside those pictures: the blink is not proven gone, only not seen |

### The cave check (`game.sh overhaul/tea -savecheck under -shots`)
12 PASS, 1 FAIL: "The sun-gold cuttings: walked to (0.6, 0.0, 6.7) of its mouth and was not taken in" (Mirage Sands).
The walker did not move from where it was put, so something stands in the mouth. Not touched: see Known issues.


## 2026-12-18 evening: before the builder rebuilds (priorities 8 to 10)

### The state before any rebuild (pack of `45dbb9d2`; results in `out/overhaul/base8/`, run by `base8/run.sh`)
| Check | Result |
| --- | --- |
| Folk (`folk-check.py -shots`) | 85 PASS, 0 FAIL, 0 exceptions |
| Hunts (`hunts-check.py -shots`) | 22 PASS, 0 FAIL, 0 exceptions |
| Den (`hunts-check.py -den -shots`) | all PASS, 1 LOOK (the fight's numbers), 0 exceptions |
| Caves (`-savecheck under -shots`) | 12 PASS, 1 FAIL (the sun-gold cuttings, as before) |
| Azure views, 23 points (`batch/views/azureFoothills.txt`) | medians 3.2 to 6.2 ms; 99% under 3.8 to 7.9 ms; worst single frame 30.4 ms (market-stalls) |

### Seen before the rebuilds (`base8/p8views`, `base8/p10views`)
- Spring Cave path: a red arched bridge over the lake's outlet straight to the cave mouth. It looks walkable. The "89%" was the report measuring the river bed's profile, not the deck.
- Wolf's Den: the Cliff Stair path passes about 17 m from the mouth; no path of its own.
- The plot by the river: a lawn hemmed by a row of houses outside the south wall; a workshop stands where one would stand at it.
- Tidewatch Pier: the stand is on the planks under the pier's shed. Sunken Shrine: on its steps. Both good as they are.
- Pool of Lights: the stand is in the pool, the cultivator under water. Drowned Gate and The Tide That Remembers: the stand is on the sea bed (4 m and 14 m down). Old Sunken-Eye: in the marsh water by the drowned roof, 8 m past the boardwalk's end. Fallen God: under the ribs, inside the body.
- Built lands looked into in the editor: Willowmere 37 and Venom 42 people stand 1,000 km off (bench sitters, tea company, the square's workers), all with no way home; Venom's other 6 and Red Dust's 1 are real people at vegetable beds.


## 2026-12-18 night: after the builder rebuilds (priorities 8, 9, 10)

Three packs: 18:20 (Azure, Leviathan), 21:07 (Azure, Willowmere, Soul Valley, Leviathan, Blackwind, Fallen Battlefield, Fens), and the last (Frostpeak, Cloudpiercer, Kunlun, Thousand Isles, Mirage, Venom, Southern Wilds; see the end of this section). Results in `out/overhaul/after8/`, `out/overhaul/afterA/`, `out/overhaul/afterB/`; batch summaries in `out/handover/batch/log/batch-*-summary.txt`.

### The same checks as before, on the 21:07 pack (`afterA/`)
| Check | Before (`base8`) | After |
| --- | --- | --- |
| Folk | 85 PASS, 0 FAIL | 85 PASS, 0 FAIL, 0 exceptions |
| Hunts | 22 PASS, 0 FAIL | first run 18 PASS, 3 FAIL; rerun 24 PASS, 0 FAIL (see below) |
| Den | all PASS, 1 LOOK | 9 PASS, 0 FAIL, 1 LOOK |
| Caves | 12 mines and caves in and out, 1 FAIL (sun-gold cuttings) | the same (Mirage was not yet rebuilt in this pack) |
| Azure views, 23 points | medians 3.2 to 6.2 ms, worst frame 30.4 ms | medians 3.3 to 6.6 ms, worst frame 32.6 ms (market-stalls, as before) |

The hunts check's first run failed three lines ("a step aside goes 0.0 m", "another comes in its place: 0 then 0", "driven off 2 times"). In that run the ground's four animals were two serpents and two wolves, the test cultivator was left at 0.04 vitality by the first fight and was driven off by the second wolf, so the steps after it ran with nobody in the ground. The rerun (one wolf, two rabbits, a serpent) passed all 24. The mix of animals differs from run to run. Not a change of this work; the check wants a fixed mix or a stronger test cultivator.

### Checks in Unity after each rebuild (ways walked from the plan, people, camera)
| Land | Ways to places cut short | Roads cut short | People with no way home (report) | Kept places wrong in the game |
| --- | --- | --- | --- | --- |
| Azure Foothills | 4 -> 0 (166 walked) | 1 -> 0 (146) | 27 -> 3 | 0 of 75 |
| Willowmere | 0 -> 0 | 0 -> 0 | 37 -> 0 | 0 of 64 |
| Soul Valley | 0 -> 0 | 0 -> 0 | 33 -> 0 | 0 of 71 |
| Leviathan Coast | 0 -> 0 | 2 -> 2 (the Saltgrass lookout trail, as before) | 39 -> 0 | 0 of 66 |
| Blackwind Marsh | 4 -> 4 | 2 -> 2 | 38 -> 0 | 0 of 69 |
| Fallen Battlefield | 0 -> 0 | 0 -> 0 | 42 -> 0 | 0 of 71 |
| Ghostlight Fens | 4 -> 4 | 2 -> 2 | 38 -> 0 | 0 of 69 |

Borders: 386 shared tile edges, 0 with a step over 2 cm. All 28 border and town walks of the seven lands: clear both ways. Willowmere's people walking into something: 3 -> 1. Nothing got worse in any line compared.

### Priority 8, seen and walked (`after8/p8views`, `afterA/p8views`)
- Wolf's Den: a dirt footpath now leaves the Cliff Stair path and runs to the cave mouth (`den-above.png` before and after, `den-path.png`). Walked in the game by the road check: the new 18 m reach both ways, but the walk FAILS as a whole because the walker is stopped once by a stone needle that stands on the Cliff Stair path about 20 m west of the fork (`afterA/p8views/stair-rock.png`). The needle was there before this work. Known issue.
- Spring Cave path: walked both ways in the game, 0 times stuck (`afterA/walk-placespringCave`). The red bridge as before.
- The plot by the river: open meadow with its two boards, nothing built round it (`after8/p8views/plot-above.png`).
- Sect people: the build report's "no way home" line names 3 valley people and nobody of the sect; Unity's village check says "Sect: 267 people ... 0 with no way home" (was 24). Not looked at in a picture: nobody was followed home at dusk.

### Priority 10, each stand looked at (`afterA/p10views/*-stand.png`)
| Place | Before | Now |
| --- | --- | --- |
| Old Sunken-Eye (Blackwind) | in the marsh water | on the bank, facing the drowned roof 36 m off |
| The Tide That Remembers (Leviathan) | on the sea bed, 14 m down | on the black beach, the sea stacks 90 m out |
| The Drowned Gate | on the sea bed | on the beach before the gate, 28 m off |
| Tidewatch Pier | on its planks | on its planks (the first try moved it to the shore; the plan now says to stand on the pier) |
| The Fallen God | inside the body | on open ground beside it |
| The Sunken Shrine | on its steps | on its steps |
| The Pool of Lights | in the pool, under water | on the pool's stone ring, by its causeway |

Not played: neither terror was fought at its new stand. The hunts and den checks cover only Azure's.

### The second batch (Frostpeak, Cloudpiercer, Kunlun, Thousand Isles, Mirage, Venom, Southern Wilds), pack of 23:22
| Land | Ways to places cut short | Roads cut short | People who walk into something | No way home (report) | Kept places wrong in the game |
| --- | --- | --- | --- | --- | --- |
| Frostpeak | 0 -> 0 | 0 -> 0 | 1 -> 1 | 42 -> 0 | 0 of 75 |
| Cloudpiercer | 2 -> 2 | 1 -> 0 | 0 -> 0 | 42 -> 1 | 0 of 61 |
| Kunlun | 0 -> 0 | 0 -> 0 | 0 -> 0 | 42 -> 0 | 0 of 64 |
| Thousand Isles | 1 -> 3, then 1 after a second rebuild (below) | 0 -> 0 | 0 -> 0 | 33 -> 0 | 0 of 49 |
| Mirage Sands | 1 -> 1 | 2 -> 2 | 0 -> 4 (below) | 33 -> 1 | 0 of 66 |
| Venom Jungle | 0 -> 0 | 0 -> 0 | 0 -> 0 | 48 -> 7 | 0 of 75 |
| Southern Wilds | 0 -> 0 | 0 -> 0 | 0 -> 0 | 42 -> 1 | 0 of 68 |

Borders: 0 steps over 2 cm. All 25 border and town walks: clear both ways.

Two lines got worse and were gone into:
- Thousand Isles, "the way to Spirit Jade" stopped by a melon cart (9628 E, -3159 N). A rule I added for it (a long prop reaching across a way) took nothing out in either land, so it was a wrong guess and is taken back. On the next rebuild the land's ore spots came out elsewhere and the cart is not in a way: 1 cut short, the divers' walk, as before. The likely cause, not proven: a village's roadside cart within 3.5 m of where a way leaves the road is kept by `ClearWays` on purpose ("what a path leads to stays" is applied to both ends). Known issue.
- Mirage, Ninewells Oasis: three children whose play ring crosses a field fence (6563 E, -3934 N), and a merchant at 6615 E, -3835 N whose way home touches an open-fronted house. See the last rebuild below.

### The last rebuilds (Thousand Isles and Mirage at 23:26, Mirage alone at 00:38 on 2026-12-19)
- Thousand Isles: ways to places 102 walked, 1 cut short (the divers' walk, as before); village 0 walk into something; kept places 0 wrong of 50; its town walk clear.
- Mirage: the town's and the villages' play rings now keep 0.9 m off any fence. Village check: 4 walk into something -> 1 (the merchant; the three children are clear). Ways 140, 1 cut short; roads 112, 2 cut short (both as before).
- Mirage on the last pack: kept places 0 wrong of 66; six border and town walks clear both ways.
- The mine at Glasswind (the sun-gold cuttings): the yard fence that crossed its way in is gone (`out/overhaul/afterD/mirage/mine-above.png`, `mine-n.png`; before: `out/overhaul/after8` pictures of the same spot). The mouth stands open with its track, two ore carts and heaps beside it.

### The final pack (01:17 on 2026-12-19, matches commit `ba2f5071`), results in `out/overhaul/afterD/`
| Check | Result |
| --- | --- |
| Folk | 85 PASS, 0 FAIL, 0 exceptions |
| Hunts | 22 PASS, 0 FAIL, 0 exceptions |
| Den | first run 5 PASS, 1 FAIL, 4 LOOK; rerun 9 PASS, 0 FAIL, 1 LOOK (below) |
| Caves | all 13 mines and caves walked into and out of, 0 FAIL. The sun-gold cuttings pass for the first time |
| Azure views, 23 points | medians 3.2 to 6.2 ms, worst frame 29.4 ms (market-stalls) |

The den check's first run: "Greymane walks home: ... 4 m on its feet in 25 s ... and stands 30 m from its place" FAILED, and the fight after it did not touch him (67 strikes in 300 s, he stood at 1.00), so four later lines could not be tried. The rerun passed every line (35 m home in 11 s, the fight won in 125 s). On the 21:07 pack, with the same Azure land, it passed the first time. So: once in three runs since Azure was rebuilt, Greymane was held up on his way home. Not seen in a picture, cause not found. Known issue.

### What was not done or not seen
- Nothing was played by hand. No sound was heard.
- Nobody was watched going home at dusk in any land; the home numbers come from the builder's reports and Unity's checks.
- Neither moved terror (Old Sunken-Eye, The Tide That Remembers) was fought at its new stand.
- The den's path was walked only as part of a route that fails at the stone needle on the Cliff Stair path.
- Priority 11 (the island that rises and falls) was not started.

## 2026-12-19 (fifth overhaul session: the benchmark journey, audit only)
- Views run `journey.txt` on the pack matching `ba2f5071`: 43 pictures, exit 0, in `out/overhaul/j0/views/`; all looked at as stills (four to a sheet). Frame times in `savecheck-views.txt` (market at night median 5.9 ms).
- Dry runs of Azure (`spans.py work azureFoothills --force`, 68 s each): base, falls v1 (lip at the head: 28.5 m and 12.8 m; den moved, seat lost), falls v2 and v3 (lip lower: 8.6 m and 5.6 m; den stays; trail 39%, Cliff Stair path 37%, seat lost). Reports in `out/overhaul/j0/dry-*.txt`.
- After taking the falls out of the plan: dry run report identical to the base, 0 lines differ. Unity compiled the builder change with no error.
- Not run: folk, hunts, den, caves (`base8/run.sh`). Nothing was rebuilt or packed, so they would say what they said last night.

## 2026-12-19 (session 6: Twin Falls, riverside, den; run `out/overhaul/j1` against `out/overhaul/afterD`)
- Pack: Succeeded, 4096 MB, 0 errors. Built 03:38 from `65e6ca63`; save version still 167.
- Folk: same as before (all PASS, 0 exceptions).
- Hunts: all PASS on the rerun. The first run had one FAIL, "the foot of the screen says what it is", for the wolf; a single rerun passed it (`j1/hunts2.txt`). The Lower Terraces animals differ by luck.
- Den: better. Greymane walks home FAIL -> PASS, plus 3 more PASS lines.
- Caves: 26 PASS lines, identical.
- Azure views all taken; frame times alike (median 2.5 to 5.8 ms); eye points within a few metres.
- Camera check: blocked 0.2%.
- People: 398 villagers, 3 with no way home (oldMan and townswoman at -886 E 1142 N, townswoman at -786 E 943 N).
- Pictures in `out/overhaul/j1/journey/` (what was seen and by whom: `JOURNEY-AUDIT.md` Part 4).

## 2026-12-19 (session 8: batch 1 of the benchmark journey; run `out/overhaul/j2` against `j1`)
- Pack: built 07:13 from `a8474251`, 0 errors, 1643 s. Save version still 167.
- Folk: 85 PASS, 0 FAIL (j1 85/0).
- Hunts: 22 PASS, 0 FAIL (j1 23 PASS, 1 FAIL).
- Den: 9 PASS (same as j1).
- Caves (under): 26 PASS (same).
- Views: air-valley median 3.6 ms, air-evening 3.3, sect-gate 3.9.
- Azure story check: 6 PASS, 0 exceptions.
- Camera check: blocked 0.2%.
- Pictures: 22 views, six sheets in `out/overhaul/j2/sheets`; who saw what in `JOURNEY-AUDIT.md` Part 5.
- Not heard, not played by hand.

Session 12 (n2): roads 144 walked, 3 cut short (lookout trail there, 1.1 m short at COL_3; Jade Mirror Lake there and back). Stories azure 0 wrong of 6, willowmere 0 wrong of 8 (firstBowl/told LOOK). Views: air-valley 3.9 ms, air-evening 3.6, sect-gate 4.7 (99% 5.9). Dry runs 0 lines differ from m1; borders worst 1.0 cm; player build 0 errors. Pictures seen by me only; nobody has played or heard it.
