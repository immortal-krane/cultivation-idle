# After the last land: what goes in next

Written 2026-12-24 by `cleanup-1-4`, on paper; "In short", C3 with what follows, and "Waiting for the owner" were written anew the same day at 22:45. Times marked *est.* are guesses, the others are read from that day's logs.

## In short
- **C1 is in the code and packed (14:29).** Walking, flying, the called mount, the shelters, ore, the thin sword, far water. Most of its checks passed; what it still owes is in `C2-LIST.md`.
- **C2 is in the code, three lands are built, and it is packed (22:03).** The doors, the animals, land mends 1 to 5, 7 and 8. **This pack has never been started.** Its round of checks is the next step, about 3 h 45 with its frame times.
- **Nothing after `62c5d4bc` is pushed:** 38 commits wait for those checks (counted at 22:45).
- **Next: C3**, the home and the fights. Both wait for the owner's yes. The plan with its times is under "C3".
- **For C2, `C2-LIST.md` is the newer page.** Where the two differ, it is right.

| Pack | What the player gets | Lands built | State | Machine time |
| --- | --- | --- | --- | --- |
| **C1** | easier walking, flying that feels like flying, a mount that comes when called, people who shelter from storms | none | packed, a few checks left | pack 26 min, checks about 2 h 45 so far |
| **C2** | shops, sects and books open; animals that drink and take fright; faults of three lands mended | Azure, Blackwind, Leviathan Coast | packed, not started once | lands and insides 1 h 31, pack 40 min, checks still to come |
| **C3** | "Go home" to a hall one can furnish; beasts that each fight in their own way | none | drafts being written, no yes yet | about 4 h 30, *est.*, see C3 |

## What is left of the reviewed drafts
**In since:** `ore-in-the-rock`, `cavern-time`, `blade-bare` (C1), `rock-specks` and `armoury-walls` (B3b): each comes off today's files cleanly. Do not apply them again. How the ore and the thin sword looked in the game: `TEST-RESULTS.md`, C1.

| Draft | Owner | Reviewed | Needs | Where |
| --- | --- | --- | --- | --- |
| 16 drafts in `faults/`, listed in `REVIEW-C2B.md` | mends | **cleared** 24 December, by reading | pack only | C2b, tonight. **Twenty by 23:20**, order at the end of `REVIEW-C2B.md` |
| `home-and-sound/home-1-engine` | **not asked by name** | cleared | pack only | C3. Fits today's main; **to cut again after C2b** (`engine.ts`, which `doors-mend-D` changes) |
| `home-and-sound/home-1b-button` | **not asked by name** | **cleared** 24 December, with its line for a mask, by reading | goes in with `home-2-unity` | C3. New, 24 December: "Go home" on the page "Your home" |
| `home-and-sound/home-2-unity` | **not asked by name** | both mends made and right, 24 December; **to cut again after C2b, with `home-1-engine`** (`Rig.cs`, `DoorTour.cs`, `engine.ts`) (`REVIEW-HOME-AND-SOUND.md`, at the end) | that line, the hall in Blender, then a pack | C3. **After `faults/doors-mend-A`,** which changes the same lines: cut again on it. Steps, sizes and checks: `home-and-sound/hall/PLAN.md` |
| `faults/exact-paths` | no question | **not cleared** | a word of its own, then a land | Leave out. As it is, it would move paths in four other lands |

## What is still to be written
**In the code since this table was made, not to be applied again:** fights 3, 4 and 5 and life 5 (C1); the doors, life 4 and the shelter check (C2). Still open: fights 6, fights 2, life 6 to 8, fights 7, the six mines.
"Not by name": the owner chose "Life in the world" first and did not strike off fights and flying. `OWNER-DECISIONS.md` says itself that this is a yes to no single patch.

| What | Owner | State | Needs | Files it will change | Pack |
| --- | --- | --- | --- | --- | --- |
| Fights 3, walking and camera | not by name | **drafted and cleared** (`5-walking-and-camera`) | pack | `Walker`, `Rig`, `FollowCamera` | C1 |
| Fights 4, flying | not by name | **drafted and cleared** (`6-flying`) | pack | `Walker`, `SwordFlight`, `Trail`, `FollowCamera`, `Soundscape` | C1 |
| Fights 5, the mount comes when called | not by name | **drafted and cleared** (`7-mount-called`, as of `6045795f`). One line added while packing, so that its tail does not sink into the ground while it waits (`BeastMotion.cs`, not in the patch file): cleared too. It is measured for this model at 1.7 m only. After the pack, look at the picture "waits" for a crease under the tail | pack | `Mount`, `Rig`, `Herd`'s road-finding, `BeastMotion` | C1 |
| Doors first (`steam-doors`, `e00129b8`) | **yes** (`docs/world-plan/progress.md` on that branch) | written; its page tests passed and it compiled, by its own notes. Its Unity side read by me 24 Dec: **cleared** (C1, "The doors"). Never used in a packed game | merge, new `engine.js`, pack | `Cultivation`, `Doorway`, `EngineHost`, `Folk`, `Household`, `MapScreen`, `SaveCheck`, new `DoorTour`; `src/steam`; 13 files in `src/ui` | C1, last |
| Life 5, people wait out a storm in the shelters | not by name ("Already in" below) | **drafted and cleared** (`living-world/5-shelter-from-the-storm`, as of `d3ea3ecb`). It adds one to three people at each of 161 shelters. Never run in the game | pack, and the road list below | `Crowd`, new `Crowd.Road`, `ShelterTour`, `SaveCheck`; `Resources/ShelterRoads.txt` | C1, after fights 3 (`SaveCheck` needs it first) |
| The shelter check's false alarm at the bench (`faults/shelter-check-seat`) | not needed: only the check changes | **drafted and cleared** 24 Dec, by reading. Never run. On C1's pack the check said FAIL ("0.93 m under the ground") in Azure and Red Dust, for somebody getting up from the solid bench. After the pack: `-savecheck shelter`, also with `-land redDust`, must have no "off the ground" FAIL; then once with `-stayout` | pack | `Crowd.Road`, `ShelterTour` | C2 |
| Life 4, animals drink, start, creep up, sleep | not by name ("Already in" below) | **drafted and cleared** (`living-world/4-animals`, as of `c6410442`). Never run in the game. Check: `-savecheck herdlife -shots`, and `-land willowmere` for water, then `-dullherd`, where every (new) line must say FAIL; then the four hunts runs. Fights 6, if it comes, goes in first, and this is cut again | pack | `Herd`, new `Herd.Life`, `HerdLifeTour`, `Beast`, `SoundBeasts`, `SaveCheck` | C2 |
| Fights 6, kinds fight by different rules; terrors' habits | **question open** | not drafted | pack; five clips for second blows | `Herd`, `Beast`, `Hunts` | C3, only on a yes |
| Fights 2, a land remembers its terror | **reads the words first** | not drafted | pack | `Stories.Book`, `Hunts` | C3 |
| Life 6 to 8, meetings, caravans, small secrets | words and models first | not drafted | pack, models | new files, `Wonders` | after C3 |
| Fights 7, companions | question open | not drafted | after the mount has proved itself | not known | after C3 |
| Caverns for the six other mines | **yes, if the first three are liked** | not drawn | Blender, "Make the rooms again", pack | `caves.py` | with any pack, two or three at a time |

### Land mends
**Eight are drafted** (`land-mends.md`; 1 to 7 as of `fe3df869`), read by me 24 December. **All eight are in the code since** (6 in C1, the others in C2) and the three lands are built. None but 6 was seen in the game yet.

| Draft | Needs | State |
| --- | --- | --- |
| 1 street heights | Azure | **cleared** as of `fe3df869`: no new sheer drop, by my own comparison of the dry runs. Ten houses are held back by what stands beside them; doors still over 1 m off their street: hillside 9 (was 15), Riverside 5 (was 7), listed in `land-mends.md` |
| 4 Tidewatch's streets | the Coast, and 1 | **cleared** with 1. Three houses still over 1 m off their street (15 before, the pier counted). One bank by 9961 E, 408 N is 2.2 m high, cut into the hill behind a house: look at it |
| 2 the gate's quay | Azure | cleared. Look at the gap between the gate's pier and the bridge's rail: 1.3 m |
| 3 the blood tower's walks | Blackwind | cleared |
| 5 bare banks on the rice steps | Azure, Blackwind | cleared; only pictures can say whether it looks right |
| 6 far water | pack only | cleared; it touches all water, so look at noon and dusk, high and low |
| 7 the room check says all four tries | nothing | cleared. The house at 109 E, 69 S is left as it is until this has run |
| 8 far water edges | pack only, after 6 | **cleared** as of `d194e40c`, by reading. Look first at `coast-sea-high` and `north-coast-high` at dusk (no straight edge, and the open sea as dark as the rest), then at `fens-wide-noon` for a line where the tiles end, and at far shores 2 to 3 km off. C1 or C2 is the coordinator's choice |

What the table below still asks for beyond these is not drafted.
From `KNOWN-ISSUES.md`, `AFTER-16-LANDS.md` and the first findings of B2's checks. No owner question in any. **A land is built again only for the first group.**

| Group | What | Needs |
| --- | --- | --- |
| **Worth a land** | Azure: the city hillside (16 houses, up to 6.6 m above or below their street), Riverside, the stair door of the east gate on the river bank, the house at 109 E, 69 S | Azure |
| | Blackwind: the blood tower at 2404 W, 3466 S, 2 to 3 m from both its boardwalks | Blackwind |
| | Leviathan Coast: the steps in Tidewatch's street (up to 4.1 m) | the Coast. **If drafted and cleared before B3c, it goes in there, and C2 builds one land less** |
| **Kit and a pack** | Lanterns that hang on nothing, large gaps first (`faults/lamps-hang.md`) | Blender, the sets named there |
| **A join, no land** | Willowmere's western lake: a straight edge between near and far water, seen from 300 m up | `FoothillsFar` or `LandBeyond` |
| **With that land's next build only** | Red Dust's longest bridge; Frostpeak's stretched paint at 3903 E, 2953 N; steps in Willowmere, Kunlun, Frostpeak, Wilds and Venom; ore carts outside the mines; people without a way home; Cloudpiercer's terrace foot; the one-metre steps on flat shores | |
| **Look first** | Goldsteps offers its boat in a field; the pagoda's door is 5.1 m out of reach on a mount; fine lines in ice falls and lava | the game, then perhaps code |

**Before Willowmere is built again,** ask the world expansion: its design (`TWO-LANDS-PLAN.md`, branch `steam-lore`, still with the owner) wants a new hall there first. One build can serve both. By `Home.md` its words are approved; building it in Unity is not (coordinator, 24 December).

**What the pictures of B3 find goes into this table**, in the same three groups.

---

# C1. How one moves, and the doors
**Done but for a few checks; the doors went into C2 instead.** Kept for its list of checks.

**Order:** fights 3, then 4, then 5; life 5; the doors last. Commit each by itself, so each can be taken out.

- 3, 4 and 5 share `Walker`, `Rig` and `FollowCamera`: each is cut on top of the one before. All must be cut on the live files, which B1 and B2 changed.
- The doors share only `SaveCheck.cs` with these, one line each, and they fit together (tried on a copy).
- **The session that wrote the doors does the merge**, and only once nobody has open work in those files. Do not merge `world-save` or `steam-lore`: save 171 must be live on the website first.

| Step | *Est.* |
| --- | --- |
| The drafts, one at a time, 0 errors after each | 30 min |
| **Try the movement without a pack** (`SESSION-HANDOVER.md`, "Trying changed game code without a pack"), in a copy of the last good one. Every check walks, so a fault here would spoil them all | 30 min |
| `-savecheck moves -shots`, then with `-plainmoves`: every (new) line must say FAIL there | 15 min |
| On the owner's yes, merge the doors, `node unity/tools/sync-shared.mjs --fresh`, their own tests | 30 min |
| With life 5: `node unity/tools/shelter-roads.mjs`, then the same with `--check` (PASS). **After the last land build and before every pack, C2 and C3 too:** the list of roads by the shelters is made from the builds' own reports | 1 min |
| Copy the last good pack, pack, `joined.cjs` says "torn: none" | 30 to 55 min |
| The checks below | 1 h 45 |
| Look, mend, record | 45 min |

**Checks**
1. An older save, from a copy.
2. `gaits -shots`: feet on the ground and on the sword. A step aside still goes its full length.
3. Hunts: plain, `-den`, `-perch`, `-den -feel`. Blows meet when and where they did. Nobody gets out of a fight by calling the mount or flying off.
4. The walks through towns and over borders, and the edge of the world on foot, mounted and in full flight. `soft-edge` lives in `Walker` too.
5. Landing on a pier, a roof, a slope, by a wall. A dive no faster than 30 m a second.
6. Folk, crafts, stories. The mount's own line stays at 0; "a slow hand on the mouse" passes. **Nobody touches the mouse.**
7. The doors: the list in "The doors" below.
8. With life 5: `-savecheck shelter -shots`, also with `-land redDust`, then with `-stayout`, where every (new) line must say FAIL; then `life` and `weather`.
9. `-calm`, `-lighter`, and the frame times against the last pack, nothing else running.
10. By hand: slide along a river bank, run and stop, fly along a cliff, call the mount in a town, and call it and then walk into a hunting ground: the call must end.

## The doors (branch `steam-doors`, tip `e00129b8`)
Read and tried on paper, 24 December. The merge is the owner's to allow. **`steam-lore` and `world-save` stay out.**

**What clashes**
- **Lines of code: nothing.** Git merges it into main (`714fe28c`) without a conflict, no uncommitted file here is touched by it, and it lies cleanly over the three movement drafts.
- **What it does: side stories that wait for a word. Mended in `5b91dd79`, cleared by reading.** A page of whoever the story waits for counts as their answer: townspeople (`1407e6e4`), and now the sects' elders (15 beats). One's own bag, opened beside them, does not. My own proposal, to let any page count, would have got that wrong.
- **The checks have a second save.** `story-check.py <name> qi` and `doors-check.py folk` play a cultivator at Qi Refining 7. Mended in `e00129b8`: only elders who were spoken to and opened no page make `StoryTour` say FAIL. The line about townspeople is only ever a LOOK, and 0 there is no fault, as a farmer never has a page. Neither run has been tried.
- **`StoryTour` closing the page hides nothing:** PASS still asks that the beat itself showed, and a page without its beat says FAIL. One rare false FAIL: a named person nearer than the townsperson answers instead. The page's own "Close" is not pressed there.
- **Later drafts.** `home-2-unity` was cut again after it (C3). Fights 2 and life 4 and 5 touch none of its files.

**Which pack: C1, as its last commit.** No land is built for it and the save keeps its shape (170 on both sides). If it is not allowed or not mended in time, C1 goes without it and it takes the next pack.

**How to merge, once allowed** (the session that wrote it, nobody else working in those files, nothing staged)
1. The page tests once more (448 passed at `5b91dd79`, by the author's word; only `StoryTour.cs` has changed since): `npm test -- src/steam/door src/steam/mapWords --maxWorkers=4`.
2. `git merge --no-ff steam-doors` on main. It also brings plans, checked data for new places and Blender code for the soul sect; nothing of these reaches the pack.
3. `node unity/tools/sync-shared.mjs --fresh`, which packs the new `engine.js`. Without it the doors do not open and the map has no filters. Then compile and pack.

**The website:** 13 files of `src/ui` change. By reading, words and small sums only moved into files that both read. They go live with the next `/ship-game`. **The branch has not been type-checked** (its own note of 24 December); that happens only there.

**Checks**
1. `python unity/out/handover/doors/doors-check.py --exe <the new pack> -shots`, about 4 minutes. It makes its own save. It covers a stall, a shop indoors, the teahouse, the request board, joining a sect and eleven own pages.
2. That save opened by the website's code: `npm run crossplay`.
3. `folk`, `stories`, `map`, `rooms`: these walk through what it changed. `stories` and `folk` on both saves, the mortal and the one in Qi Refining.
4. By hand, as no check covers it: the doctor, the auction, unions, merchants, festivals, the watch; the map's five filters, by keys 1 to 5 and on a controller; a story begun by talking to a guard.

**What the owner has said** (`docs/world-plan/progress.md` there, and `Decisions.md`)
- **Yes:** Phase 1, connect what already stands, no new buildings; write all that needs no Unity and check it in Unity afterwards; the six new books and the lore; sieges once a guard has been asked.
- **Wider than Phase 1's own list:** dungeons, the world boss, Gu, clans, a sect of one's own and more have pages too. Written under the second yes, but the owner has not been asked by name whether they open now. Say so when asking for the merge.
- **Still waiting, and none holds this up:** when building may start in Unity, new figures and their cost, exclusive progress in paid lands, a travel journal, the Soul Valley's realm. The words of the 258 new places are unread: they must not ship, and are not in this pack.

**Known gaps, not faults:** notice boards have no prompt; eleven lands have nobody to serve tea or food; no guard in Blackwind or the Fens; Soul Valley and the Battlefield do not trade.

# C2. Beasts, and the last land mends
**Packed 22:03, checks to come: go by `C2-LIST.md`.** Fights 2 and 6 are not in it, as there was no yes, and move to C3. So fights 6 now comes after life 4, not before.

**Order:** fights 6 (on a yes), then life 4, both in `Herd` and `Beast`; then fights 2; then the land mends. By the agreement in `fights-and-movement.md` the fights go first.
The land mends touch no script of these, so a fault can be told apart, and one pack serves both.

| Step | *Est.* |
| --- | --- |
| The drafts, compiled one at a time | 30 min |
| **Before fights 6 goes in: measure the fights as they are**, by hand and by the balance report. Without a "before" it cannot be judged | 20 min |
| Kit for the lanterns: "SHEET kept as it was", compared with a copy | 15 min |
| Dry runs, kept places compared | 10 min |
| Build Azure 10, Blackwind 7, Coast 7; join 6; checks 20; "Check the insides" 15 (**set `LandCheck.Id` for each land**) | 65 min |
| `node unity/tools/shelter-roads.mjs`, then `--check`: Azure, Blackwind and the Coast have new roads | 1 min |
| Copy, pack, "torn: none" | 30 to 55 min |
| Game checks | 1 h 30 |
| Look, mend, record | 45 min |

**Checks:** borders 0 over 2 cm; no kept place moved but those meant to; `village` in the three lands with 0 blocked fronts; the mended doors walked by hand; stories and finds of the three lands; the four hunts runs (**exactly 4 animals a ground**, a stalk never kills, a fight begins in one place); `life`, `weather`, `birds`; damage over a minute for each kind as before; frame times in a hunt and in Cloudrest.
**Without fights 6** the balance step falls away. **Without land drafts** C2 is a pack of beasts alone, about 3 hours, *est.*

# C3. The home and the fights
Written anew 24 December, 22:45. **Both halves wait for the owner's yes** (questions 1 to 4 below). Either can go in without the other, and neither builds a land or changes the save.

**What tonight's clock says**

| Step | Took | From |
| --- | --- | --- |
| Pack, no land built | 26 min | C1, 14:03 to 14:29 |
| Pack after lands were built | 40 min | C2, 21:23 to 22:03; the pack before it took 39 |
| One land built | 8 to 16 min | Coast 8, Blackwind 10, Azure 16 |
| Join, then borders and walks | 10 + 14 min | C2 |
| Insides, three lands | 32 min | Azure 23, Coast 5, Blackwind 3 |
| All 16 lands' stories | 41 min, and 10 for the Wilds beside Unity | C1 |
| Fights, four runs | 11 min | C1 |
| One full round of checks | 2 h 10 to 3 h | B3a, B3b |
| Frame times by turns | 25 min | `C2-LIST.md` |

**The steps**

| | Step | Time |
| --- | --- | --- |
| 1 | C2's checks have passed and it is pushed. **Not before:** otherwise nobody can tell whose fault a fault is | |
| 2 | Drafts cut on today's files and read by somebody else. Fights 6 is cut **on top of** the animals, which went in first. `home-2-unity` is cut again on top of the doors, with "Go home" on the home's own page (and `home-1b-button` with it); read; one line to cut again after C2b. Fights 6 is read too (`fights-and-movement/REVIEW-FIGHTS-6.md`), mended and **cleared** | on paper, tonight |
| 3 | The hall in Blender, and looked at. Its script is written and tried on paper, not in Blender (`home-and-sound/hall/PLAN.md`) | **not known**; no hall like it was timed |
| 4 | **Before fights 6 goes in, measure the fights as they are**, by hand and by the balance report. Without a "before" it cannot be judged | 20 min *est.* |
| 5 | Drafts in, one at a time, 0 errors after each; the movement tried in a copy without a pack | 40 min *est.* |
| 6 | `sync-models.mjs`, `sync-shared.mjs --fresh`, "Make the cave abode" (`unity/out/abode-hall.txt` names no kind without a model), `shelter-roads.mjs --check` | 15 min *est.* |
| 7 | Pack. **Compare its size:** the home should add about 60 MB | 26 to 40 min |
| 8 | Checks: older saves, the four fight runs against the "before", animals, doors, people, movement, stories; the home's checks in `home-and-sound/hall/PLAN.md`, a controller among them, on a test account | 1 h 30 *est.* |
| 9 | Frame times, in quiet, with the moment the hall comes in | 25 min |
| 10 | Look, mend, record | 45 min *est.* |

**About 4 h 30 of machine time, *est.*, without the hall.** If the hall is not ready, the fights go alone; if fights 6 gets a no, step 4 and the comparison in 8 fall away. Either way about 4 h, *est.* Small mends found in C2 go in here too, unless they stop one playing.

# After C3

| | What | Waits for | Time |
| --- | --- | --- | --- |
| C4 | Meetings on the road and small secrets (life 6 and 8); two or three more mines with an inside of their own | the owner reads the words; a yes to the mines; Blender for them | a pack without lands, about 3 h 30 *est.*, without Blender |
| W | **The world expansion's places, land by land** (`steam-lore`). Willow Staff Hall first, then the Tipsy Heron, both in Willowmere | the owner's word to begin in Unity ("pause before going into Unity"); saves 171 and 172 live on the website; the whole kit built once | **three lands in one round take about 6 h**, by C2's times: 1 h 30 building, 40 min pack, 3 h checks, 45 min looking. All 16 lands: five or six rounds, 30 to 36 h, spread over many days. The first round takes longer: that code has never run |
| Later | Companions (fights 7), caravans and injured travellers (life 7), ducks and gulls, music | the owner, models | not timed |
| Last | Flying is earned, and the Steam release | the realm (question 9); the Steam account, which still waits for approval | |

**C4 may go before or after the first round of W;** they share no land. Before Willowmere is built for anything, let it carry Willow Staff Hall too.
**All these times stand only while no other game is open:** every check stops when Fortnite is opened.

---

# Waiting for the owner
Brought up to date 24 December, 22:45. Only what is really open, the most useful answers first. Nothing here holds up tonight's checks: you let them go on at about 22:40, and they run whenever no other game is open.

| | Question | My advice | If you say no |
| --- | --- | --- | --- |
| 1 | **May different beasts fight in different ways?** A boar charges, wolves circle, a snake strikes fast. | **Yes, a few kinds first.** Each does the same damage over a minute as today, measured before and after | All go on fighting alike, and for question 2 I would then take the words off |
| 2 | **A terror's page names a habit ("every 12s it hardens") that the fight by hand does not have.** Add it, or take the words off? | **Add it**, once 1 is in. Those fights get harder | We take the words off the page in the Steam game, so that it promises nothing false |
| 3 | **May you go home to a hall you can furnish**, from anywhere, as on the website? | **Yes.** You see the hall in Blender before it goes in | The home stays on the website. Its furniture is safe and nothing is lost |
| 4 | **Will you read two lines for each of 14 lands**, for when their terror is dead? They are on one page: `prep/fights-and-movement/words-terrors.md`. | **Yes**, change what you like | Those lands go on saying nothing about it. Only the Battlefield and Cloudpiercer do |
| 5 | **May the world expansion begin in Unity after C3?** You said to pause before that. It also needs `/ship-game` from `steam-lore` first, so that the website knows the new saves. | **Yes, after C3**, with Willow Staff Hall alone, played by you before the next place | Everything stays safe on its own branch. The Steam world stays as it is now |
| 6 | **Do you like the three new mines** (Kunlun's quarry, the war tunnels, the jade cleft)? If so, six more can get their own inside. | **Yes, go on**, two or three at a time | The six keep the inside they share now |
| 7 | **Will you listen to the sounds?** No one has. The 25 nature recordings have a page with keep and drop: `unity/out/sounds/listen.html`. | **Yes, half an hour.** Nobody else here can hear | The recordings stay out. The sounds made by code stay in, unheard |
| 8 | **There is a Music slider but no music.** Hide it until there is some? | **Hide it** | It stays, and does nothing |
| 9 | **At which realm does one learn to fly, and from when?** You decided on the 23rd that it is earned. Today it is free for all. | Keep it free until the world is finished. Name the realm before release | It stays free until you name one |
| 10 | **The mill's wheel now stands in water, but the words say it "turns without water".** Change them? | **Yes, in the Steam game only:** "A mill whose wheel turns in still water." | The words contradict what one sees |
| 11 | **Feng Xiao says the far banner lies down, but it stands.** Change the words? | **Yes:** let Feng Xiao say that it stands. The closing line of that story, "one standing and one down", changes with it | One walks there and finds the story wrong |
| 12 | **Ducks, gulls and a goose from Meshy?** About 45 credits for one try. | **Later**, with the first lands of 5 | The canals and the coast stay without them |
| 13 | **Work motions for townspeople?** You pick them: `unity/out/models/motions.html`. No credits. | **When you have ten minutes** | People go on working with the motions they have |
| 14 | **The grass trial round Cloudrest: go on with bought ground?** | **No.** In its pictures there is hardly any difference | That is my advice too: it is closed |

**Already in, and you can still say no.** These went in under your "keep going until the whole overhaul is finished"; you were not asked about each. Each can come out alone, but needs a new pack.
- Walking and flying: one flies up to 4 parts in 10 slower low over a busy town. *If that feels like a brake, it is one line to take out.*
- The mount comes when you press the use key and nothing else is there to take it.
- One to three new walkers on the road by each of 161 shelters, who wait out a storm there.
- In a hunt, the shy animals near one you strike run off too.

**Answered or closed since the last list:** the doors, dungeons, world boss, Gu, clans and one's own sect among them (yes, 24 December); better walking, flying and mount; animals and shelters (both in, see above). The climber's bones: the lines were changed to fit, and stay unless you mind. Willowmere's moved seats and house styles: closed, new houses were built since. Clay pits in the Fens: none, the ore spot does the job.
**Left for later by your own word:** the Watcher standing up, rooms behind the ice cave and the tomb. **Never agreed, nobody works on them:** two more story chains, "The Sword That Never Rusted" and "The Same Cup".

---

# How the drafts were checked
- Each patch was tried both ways with `git apply --check` on today's files. Most come off cleanly, so they are in. For those that do neither, the added lines were looked up in the live files: nearly all are there, and a later draft changed the rest.
- `stories-queue`, `poor-windows` and `cart-in-way` were replaced by `lines-in-turn`, `poor-windows-wood` and `long-carts`. `ember-plan` went in through Ember's own plan, with other places.
- **In the code is not the same as seen in the game.** B3a's drafts are in the files, and their lands are not built yet. B2's checks were still running when this was written.
