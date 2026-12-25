# After the last land: what goes in next

Written 2026-12-24 by `cleanup-1-4`, on paper, for the time after B3c. No Unity, Blender or game was used. Times marked *est.* are guesses from the logs of 21 to 23 December.

## In short
- **Almost every reviewed draft is in the code already.** Of the 146 drafts on this PC, two still go in with the lands (B3b), two wait (home), one must not go in as it is. The rest are in, or a newer draft took their place. How this was checked: at the end.
- **So the next pack waits for drafts, not for machine time.** Fights releases 2 to 7, life in the world 4 to 8 and all the land mends below are not written yet.
- **Three packs are enough:** C1 how one moves, C2 beasts and land mends, C3 the home. About 11 to 13 hours of machine time in all, *est.*, without the drafting.
- **Something can fill C1 at once:** "Doors first" (branch `steam-doors`) is written and approved. It is cleared as of `e00129b8`, by reading (C1, "The doors"). It wants the owner's yes to the merge, and a pack.

| Pack | What the player gets | Lands built | Ready today | Machine time, *est.* |
| --- | --- | --- | --- | --- |
| **C1** | easier walking, flying that feels like flying, a mount that comes when called; the towns' shops, sects and books open | none | walking, flying, the mount and the doors | 4 h 30 |
| **C2** | animals that drink and take fright, beasts that fight each in their own way, the faults the lands still have | Azure, Blackwind, Leviathan Coast | nothing | 5 h |
| **C3** | "Go home" to a hall one can furnish | none, but Blender for the hall | drafts to be cut again | 2 h 30, and the hall |

**If nothing of C1 is cleared when B3c's checks end:** pack the doors alone. If the owner says no to an item, it drops out and its pack goes on without it.

## What is left of the reviewed drafts

| Draft | Owner | Reviewed | Needs | Where |
| --- | --- | --- | --- | --- |
| `faults/rock-specks`, `faults/armoury-walls` | a fault, no question | cleared | Soul Valley built; the second also Blender (`emptyArmoury`) | **B3b, not here.** Both still fit |
| `faults/ore-in-the-rock` (third draft), `faults/cavern-time` | a fault, no question | cleared as of `23010e49` | pack only | **The next pack.** Then `-savecheck under -shots`: "set up in" for the shared mine, and the six ore pictures named in `faults.md`. |
| `faults/blade-bare` (the last try at the thin sword) | a fault, no question | cleared as of `ec84b74a`, by reading | pack only | **C1.** Then the `gaits` pictures `way-back-0` to `-2` and `-7`, and the flight pictures. Look for one calm pale line; for the dark line blinking as the sword turns; and for a thin blade washed out before low mist at dawn. If it fails, the fault stays as a known small one |
| `home-and-sound/home-1-engine` | **not asked by name** | cleared | pack only | C3. Fits today's files and the doors branch |
| `home-and-sound/home-2-unity` | **not asked by name** | cleared as it was | the hall in Blender, then a pack | C3. **No longer fits:** `Rig.cs` today, and `Cultivation.cs` and `EngineHost.cs` too once the doors are in. To be cut again after them, and read again |
| `faults/exact-paths` | no question | **not cleared** | a word of its own, then a land | Leave out. As it is, it would move paths in four other lands |

## What is still to be written
"Not by name": the owner chose "Life in the world" first and did not strike off fights and flying. `OWNER-DECISIONS.md` says itself that this is a yes to no single patch.

| What | Owner | State | Needs | Files it will change | Pack |
| --- | --- | --- | --- | --- | --- |
| Fights 3, walking and camera | not by name | **drafted and cleared** (`5-walking-and-camera`) | pack | `Walker`, `Rig`, `FollowCamera` | C1 |
| Fights 4, flying | not by name | **drafted and cleared** (`6-flying`) | pack | `Walker`, `SwordFlight`, `Trail`, `FollowCamera`, `Soundscape` | C1 |
| Fights 5, the mount comes when called | not by name | **drafted and cleared** (`7-mount-called`, as of `6045795f`). One line added while packing, so that its tail does not sink into the ground while it waits (`BeastMotion.cs`, not in the patch file): cleared too. It is measured for this model at 1.7 m only. After the pack, look at the picture "waits" for a crease under the tail | pack | `Mount`, `Rig`, `Herd`'s road-finding, `BeastMotion` | C1 |
| Doors first (`steam-doors`, `e00129b8`) | **yes** (`docs/world-plan/progress.md` on that branch) | written; its page tests passed and it compiled, by its own notes. Its Unity side read by me 24 Dec: **cleared** (C1, "The doors"). Never used in a packed game | merge, new `engine.js`, pack | `Cultivation`, `Doorway`, `EngineHost`, `Folk`, `Household`, `MapScreen`, `SaveCheck`, new `DoorTour`; `src/steam`; 13 files in `src/ui` | C1, last |
| Life 5, people wait out a storm in the shelters | not by name (question 2 below) | **drafted and cleared** (`living-world/5-shelter-from-the-storm`, as of `d3ea3ecb`). It adds one to three people at each of 161 shelters. Never run in the game | pack, and the road list below | `Crowd`, new `Crowd.Road`, `ShelterTour`, `SaveCheck`; `Resources/ShelterRoads.txt` | C1, after fights 3 (`SaveCheck` needs it first) |
| The shelter check's false alarm at the bench (`faults/shelter-check-seat`) | not needed: only the check changes | **drafted and cleared** 24 Dec, by reading. Never run. On C1's pack the check said FAIL ("0.93 m under the ground") in Azure and Red Dust, for somebody getting up from the solid bench. After the pack: `-savecheck shelter`, also with `-land redDust`, must have no "off the ground" FAIL; then once with `-stayout` | pack | `Crowd.Road`, `ShelterTour` | C2 |
| Life 4, animals drink, start, creep up, sleep | not by name (question 2 below) | **drafted and cleared** (`living-world/4-animals`, as of `c6410442`). Never run in the game. Check: `-savecheck herdlife -shots`, and `-land willowmere` for water, then `-dullherd`, where every (new) line must say FAIL; then the four hunts runs. Fights 6, if it comes, goes in first, and this is cut again | pack | `Herd`, new `Herd.Life`, `HerdLifeTour`, `Beast`, `SoundBeasts`, `SaveCheck` | C2 |
| Fights 6, kinds fight by different rules; terrors' habits | **question open** | not drafted | pack; five clips for second blows | `Herd`, `Beast`, `Hunts` | C2, only on a yes |
| Fights 2, a land remembers its terror | **reads the words first** | not drafted | pack | `Stories.Book`, `Hunts` | C2 |
| Life 6 to 8, meetings, caravans, small secrets | words and models first | not drafted | pack, models | new files, `Wonders` | after C3 |
| Fights 7, companions | question open | not drafted | after the mount has proved itself | not known | after C3 |
| Caverns for the six other mines | **yes, if the first three are liked** | not drawn | Blender, "Make the rooms again", pack | `caves.py` | with any pack, two or three at a time |

### Land mends
**Eight are drafted** (`land-mends.md`; 1 to 7 as of `fe3df869`), read by me 24 December. Nothing of them was seen in Unity.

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
- **Later drafts.** `home-2-unity` must be cut again after it (C3). Fights 2 and life 4 and 5 touch none of its files.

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

# C3. The home
Only on the owner's yes, and only when the hall is built in Blender: today it is plain boxes. After the doors, whose menu already has a page for the home, so "Go home" belongs there and not in a second place.
1. `home-2-unity` cut again on the files with the doors in, and read again. `home-1-engine` as it is.
2. The hall in Blender, looked at, then "Make the cave abode"; `unity/out/abode-hall.txt` names no kind without a model.
3. `sync-models.mjs`, `sync-shared.mjs --fresh`, pack. **Compare the pack's size:** the furniture is some 69 MB of masters.
4. The ten checks in `home-and-sound.md`, on a test account, a controller among them. Measure the frame in which the hall comes in.

---

# Waiting for the owner
In plain words, the most useful answers first. Nothing here holds up the lands.

| | Question | My advice |
| --- | --- | --- |
| 1 | May walking, flying and your mount be made better next? Runs start and stop softly, the sword dives and climbs, the mount comes when you call. No fight gets harder. | **Yes.** It fills the first pack after the lands |
| 2 | May animals drink, sleep and take fright, and may people wait out a storm in the roadside shelters? Two things you would notice: a few new walkers on the roads by the shelters, and in a hunt the shy animals near one you strike run off too (today only from 7 m). | **Yes.** It is the next part of "Life in the world" |
| 3 | May different beasts fight in different ways? A boar charges, wolves circle, a snake strikes fast. | **Yes**, with the same damage over a minute, measured before and after |
| 4 | A terror's page names a habit ("every 12s it hardens") that the fight by hand does not have. Add it, or take the words off? | **Add it**, after 3. Those fights get harder |
| 5 | May I write one line for each of the 14 lands whose people say nothing when their terror is dead? You read them before they go in. | **Yes** |
| 6 | May you go home to a hall you can furnish, from anywhere, as on the website? It needs a hall built in Blender. | **Yes**, after the shops and sects open |
| 7 | Flying is free for everybody today. You decided on the 23rd that it is to be earned. At which realm, and from when? | Keep it free until the world is finished. The realm can wait until then |
| 8 | Do you like the three new mines (Kunlun's quarry, the war tunnels, the jade cleft)? If so, six more can get their own inside. | **Yes, go on**, two or three at a time |
| 9 | Will you listen to the sounds? Nobody has. The 25 nature recordings have a page with keep and drop: `unity/out/sounds/listen.html`. There is no music, but a Music slider. | Listen when you like. Hide the slider until there is music |
| 10 | The grass trial round Cloudrest: go on with bought ground? | **No.** In the first look at its pictures there is hardly any difference |
| 11 | Three small texts. The mill's wheel now stands in water, but the words say "without water" (the website too). Feng Xiao says the far banner lies down, but it stands. The climber's bones lie 1.4 km from the stair, and the lines were changed to fit. | Mill: "A mill whose wheel turns in still water." Banner: say that it stands. Climber: keep as it is |
| 12 | Ducks, gulls and a goose (about 45 Meshy credits for one try), and work motions for townspeople (you pick them: `unity/out/models/motions.html`). | Later, after C2. They are the most missed things in the towns and on the coast |

**Can be closed, unless they mind:** Willowmere's moved seats and its house styles (new ones were built since). **Left for later by their own word:** the Watcher standing up, the garden in a tree, rooms behind the ice cave and the tomb.

---

# How the drafts were checked
- Each patch was tried both ways with `git apply --check` on today's files. Most come off cleanly, so they are in. For those that do neither, the added lines were looked up in the live files: nearly all are there, and a later draft changed the rest.
- `stories-queue`, `poor-windows` and `cart-in-way` were replaced by `lines-in-turn`, `poor-windows-wood` and `long-carts`. `ember-plan` went in through Ember's own plan, with other places.
- **In the code is not the same as seen in the game.** B3a's drafts are in the files, and their lands are not built yet. B2's checks were still running when this was written.
