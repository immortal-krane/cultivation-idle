# Priorities (the next jobs, in order)

Updated 2026-12-20 (session 13). Job 22 (firstBowl): cause found, it is the story check's straight-line walker, stopped 11.4 m short of the person; fix in `StoryTour.cs`, proven: firstBowl/told PASS in run p2 (words after 1.1 s) and again in run p3. Job 20 (wayside picture) done: waystone clearly seen beside the sect road, hand cart seen only at the frame edge (c7b); no prop moved, no Azure rebuild. Job 21 (sect-gate frame rise) left as recorded, cause not traced, far inside budget. Next land is Willowmere (in progress this session). Nobody has played Azure by hand or heard any sound.

Updated 2026-12-20 (session 13, end, `b57c5fae`): Willowmere is IN PROGRESS. Lone places are at standard by checks and pictures (Grandmother Willow, rain stele, Rice Mother, Silent Wheel mill, sunken ferry). The town improved (36 shop buildings, named lanes, 144 wayside things) but is NOT at standard. Left: more house styles (owner question), people visible in the streets, riverside dressing at the town bridge, a lamp rule for an open town, a wayside picture, hidden places and side stories reworked beyond the checks. Then the third land in this file's order. Job 22 (firstBowl) is closed: proven in p2 and p3.

Updated 2026-12-19 (session 6). Take the first one not done (now: 12, the five items under it, in order; then 11, the island that rises and falls; 1 to 10 are done as far as code, checks and pictures go). Each names where its detail is.

Updated 2026-12-19 (session 10, runs k1 and k2, `8b53aea8`): the Azure journey items are done or partly done. Job 11 (island rise and fall) is not started.

Updated 2026-12-19 (session 12b, `295c7149`): job 19 (lookout trail) FIXED by the terraced side landing; road check passes both ways. Open: firstBowl distance/Quiet log, wayside prop check (c7, c9), sect-gate trace, job 11.

| # | Job | State |
| --- | --- | --- |
| 12b | Falls: torn spike at the east lip, flat white lower sheet | Done: spike gone (bank cleaning), sheet is streaked threads (Veil shader). Seen in pictures; west fall only seen small |
| 12d | View points: h2-mouth, f3-seat, n3-road | Cave views done: h2-mouth, h4-path pass in k2; h5-in still has a bamboo crown at the edge |
| 12f | Cave mouth, den | Done: footpath and moved bamboo (cave); 63 pieces at the den. Both seen |
| 12g | Countryside road detail, side streets | Partly done: 84 wayside things (not seen in any picture); 36 post lanterns and 14 goods piles (seen, l3 and l5 good). Lane l1 beside a bare bank is below standard |
| 19 | Lookout trail from Mountain village stops 0.7 m / 2.1 m short at kit bridge COL_30 (622 E 673 N) | Session 11: traced (trail crosses the grand stair sideways at its rail). Both fixes reshuffle kept places and were reverted. Waits on the owner: accept a reshuffle, a kit stair with a side opening, or leave |
| 20 | Pictures: a wayside thing, west fall close, c7 moved; lane l1 | Next: one Azure rebuild for lane l1, lamps on l2/l4, the wayside picture, the c7 view (session 11 made none) |
| 21 | Sect-gate frame rise (4.7 ms, was 3.9) | Next: trace it. Not the fall water (session 11: shader change gave no gain) |
| 22 | firstBowl crowd beat: reaches a townsperson but no words come | Next: trace the words |
| 11 | Thousand Isles: the island rises and falls | Not started |

Updated 2026-12-19 (session 7, side stories): the 31 side stories are in the game (`9df6ec70`). Jobs 13 to 17 below come first, in order.

| # | Job | Kind | Detail | State |
| --- | --- | --- | --- | --- |
| 13 | Step 4: builder changes A (13th stone outside the ring, Soul Valley) and B (roofed seat in the fallenGod skull): dry run, rebuild both lands, one full pack, compare the story checks | builder | `KNOWN-ISSUES.md` side stories | Next |
| 14 | Place the rice bowl and venom bowl by eye with pictures (idol at 19:00 and 6:00, rice bowl at 6:30 and 12:00) | run-time | `Stories.cs` RiceBowl/VenomBowl | Next |
| 15 | Reed Shrine find fault (Blackwind trail and find radius) so Who Trims the Lamp can end | builder | `regions/` Blackwind | Done (session 9, run time) |
| 16 | Walk up to Tuoba Ye (Where the Venom Goes) | check or builder | `KNOWN-ISSUES.md` | Next |
| 17 | Owner question: set the map region when you walk into another land on Steam | owner | `KNOWN-ISSUES.md` | Waiting on the owner |

Updated 2026-12-19 (session 9, run s9): jobs 15 and 16 are done (the Reed Shrine is found at run time by standing within 4 m of its stand; the Tuoba Ye fault was the check). Job 13 is half done: builder A is in (the 13th stone stands outside the ring) but it is still the old stump/crate prop. What is left, in order:

| # | Job | Kind | Detail | State |
| --- | --- | --- | --- | --- |
| 18 | Three crowd beats that cannot set up (Willowmere x2, Thousand Isles): print the crowd stages in those towns | check or builder | `KNOWN-ISSUES.md` | Session 11: the check now goes to the nearest free person first; millGrinds and diversPearl pass. firstBowl still LOOK (no words come) |
| 13b | Builder B: remodel the Fallen God's head with an opening and an eye (the head is solid, `fallen.py` `_face`), kit rebuild + Fallen rebuild | builder | `KNOWN-ISSUES.md` | **Model done in Blender 2026-12-21** (`prep/14-fallenBattlefield.md`, `prep/stories-models.md`); kit rebuild, the seat patch and the Fallen rebuild are left |
| 13c | Hollow stone prop for the 13th stone (Blender kit) instead of `secretHollow` | builder | `regions/10-soulValley.md` item 3 | Next |
| 14 | Item 5: bowls by eye, idol 19:00 and 6:00, rice bowl 6:30 and 12:00 pictures, Two Banners dusk | run-time | `Stories.cs` RiceBowl/VenomBowl | Done in session 11: rice bowl Ahead 1.7 Side 0.7 (seen on the front step at 6:30); idol bowl Ahead 4.0 Side 1.2 (seen full at 19:00). Two Banners: the dusk light is right; the check sits at 17.7, the start of the window |
| 12b | Azure spike at the east fall lip and the white lower fall sheets | builder | `JOURNEY-AUDIT.md` Part 5 | Not started (land rebuild, shader work) |
| 12d | Cave mouth view (h2-mouth still broken): print a map of trees round 253 E 684 N first | views | `JOURNEY-AUDIT.md` | Next. f3-seat is open; the night road is readable |
| 15, 16 | Reed Shrine find; Tuoba Ye | | | Done in run s9 |
| 17 | Owner question: map region on Steam | owner | `KNOWN-ISSUES.md` | Waiting on the owner |

Earlier list (session 6):

| # | Job | Kind | Detail | State |
| --- | --- | --- | --- | --- |
| 1 | Finish the Wonders first set: prove the ice bell's ring and the stilled snow in a picture; see the mill's flour; have the owner hear the sounds | run-time | `TEST-RESULTS.md` | Seen in the game (ring, stilled snow, wheel, lanterns, shrine). Flour seen as a haze at the door. Left: sounds not heard by the owner |
| 2 | `Rig.Return` fallback: land only on checked footing, with retries (array travel spends stones before it can fail) | run-time | `JOURNEY-AUDIT.md`, `COMBAT-AUDIT.md` | Done `049c286f`, seen in the game |
| 3 | Elders' empty lines: make the folk check walk in to 2.7 m; confirm in game that all 18 elders speak | check | `NPCS.md` | Done `a83017c4`: all 18 elders speak |
| 4 | Terror appearance rules: no pop-in while watched, none through a ridge or from flight; wake by path distance | run-time | `COMBAT-AUDIT.md` 1(a) | Done `eee45b8e`. Proven by the den check and pictured (`935aaf5e`): flight, height, the walk home. The walk found and fixed a terror stopped by a cliff |
| 5 | Fleeing a fight by flight or cave; the menu resetting a beast's wind-up | run-time | `COMBAT-AUDIT.md` | Done `eee45b8e`. All proven by the den check (`935aaf5e`): fly key, cave refusal (pictured), the menu over a blow |
| 6 | A "Discovered" moment for landmarks and hidden places (no reward, no save change) | run-time | `INTERACTIONS.md` | Done `45dbb9d2`, proven by the folk check and seen in the game |
| 7 | Wonders second set: Glass Field visions, Drowned Gate, Last Word, Hanging Garden, Banner, First Step, Caravan, Watcher's Platform, Hermit's tea | run-time | `SECRETS.md` | All nine built (`9ea27b50`, `15f6c261`). Seen in pictures except: the watcher's stool, book and bow; movement and sound everywhere. The garden's tree is blocky |
| 8 | Azure rebuild batch: Greymane's own path, Spring Cave path (89% steep), the 24 sect people's homes, cut-short paths | builder | `regions/01-azureFoothills.md` | Done `4df8bcb2`. Tested on the pack: 0 ways cut short, kept places 0 wrong of 75, Spring Cave path walked; den path seen. Sect homes by report and Unity check only. Open: a stone needle on the Cliff Stair path (`KNOWN-ISSUES.md`) |
| 9 | Stop the builder placing people at the missing city (about 500 unseen people in 13 lands) | builder | `NPC-ROUTES-AUDIT.md` | Done `e9f0e770`. All 13 lands rebuilt: about 500 people off the map became 0; 10 real people still have no way home and are named in the reports (`NPC-ROUTES-AUDIT.md`) |
| 10 | Seven places with nowhere to stand (two terrors, five places) | builder | `FEATURE-INVENTORY.md` | Done `75fd635a`. Tested (kept places 0 wrong in the four lands) and each of the seven stands seen in a picture. Neither terror fought at its new stand |
| 10b | The sun-gold cuttings' mouth (Mirage Sands) failed the cave check | builder | `TEST-RESULTS.md` | Done `ba2f5071`. Tested (cave check 13 of 13) and seen in pictures |
| 11 | Thousand Isles: the island rises and falls (non-static model) | builder | `MASTER-PLAN.md` stage 1 | Proposed |
| 12 | The benchmark journey | both | `JOURNEY-AUDIT.md` Part 3 | Started 2026-12-19: walked and audited in 43 pictures. Market, flight and sect at standard; Twin Falls (worst), riverside, cave, den not. A true-waterfall rule is built (`fa3b3671`) but not used: naming the falls moved a trail, a path and the seat. Next: fix those three in a dry run, then name the falls, rebuild, pack, look; then the riverside |

| 12a | People at the riverside landing | builder | `JOURNEY-AUDIT.md` Part 5 | Done `a8474251`: they were never taken out; the views tour now settles the hour. Seen by day, at standard |
| 12b | Falls: torn ground at the fall walls, flat lower sheet, a view from below | builder | `JOURNEY-AUDIT.md` Part 5 | Part done: walls clean from below, views f7/f8 added. Left: the torn spike at the east fall's lip (f2-east, `FoothillsGround.cs` near 716 E 640 N, needs land rebuild + pack) and the flat white lower sheet of both falls |
| 12c | The house plinth at 241 E -93 N | builder | `KNOWN-ISSUES.md` | Left as is by judgement (acceptable in pictures) |
| 12d | Fix view points s4-north, c3-road, d2-stair, f3-seat | views | `batch/views/journey.txt` | Part done: s4-north, c3-road, d2-stair fixed. Left: f3-seat (camera in a tree), h2-mouth (tree trunk), n3-road (no road shown) |
| 12e | Cliff Stair path 28% (limit 25%) | builder | `JOURNEY-AUDIT.md` Part 5 | Done `a8474251`: 306 m, steepest 25% |
| 12f | Batch 1 extras: bamboo at the Hermit's cave, den dressed, lanterns at 8 country bridges | builder | `JOURNEY-AUDIT.md` Part 5 | Done `a8474251`. Cave mouth itself not yet seen |
| 12g | Still to do on the journey: countryside road detail, side streets, night country road | builder | `JOURNEY-AUDIT.md` Part 5 | Next |

Session 6 finished: Twin Falls named and closed to ways (`e3b71565`), the riverside landing and the den's trodden ground and bones (`65e6ca63`). Both pushed.

Waiting on the owner: see `OWNER-DECISIONS.md`.

Session 12 (`f5e2c7ed`): stair side opened and lane lamps done. Next: fix the lookout trail's last 1.1 m at COL_3 (side landing edge), wayside views from road points, firstBowl words, sect-gate frame rise, job 11.
