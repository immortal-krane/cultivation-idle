# Technical limits, architecture and models

Written 2026-12-24, 00:30, on paper. Read-only: nothing was run in Unity, Blender or the game.

**The world is moving while this is written.** The newest pack is B2's (2026-12-23, 21:56). Five lands in it are new and **nobody had opened it when its record was written**. B3a, B3b and B3c (ten lands, and Red Dust again) are planned for 2026-12-24. Numbers carry their date for that reason.

"PC" is the main PC: Ryzen 7 5800X, RX 9060 XT 16 GB, 32 GB of memory. "Laptop" is the Radeon 780M.
"Read" = from a log or a file. "Reckoned" = worked out here from read numbers. "Guess" = nobody has measured it.

**In short**

1. The way the world loads already suits a larger world: only what is near is in memory. Thousands more buildings are possible in principle. How *dense* one spot may be is the open question, and it has not been measured.
2. The laptop and the Steam Deck have **never** been measured in this world. That is the first thing to do.
3. The dearest thing is not drawing. It is **building a land again**: 7 to 20 minutes each, two to three times, then a pack of 27 to 54 minutes and hours of checks, one at a time on one PC.
4. A rebuild can move kept places and finds. 700 places cannot be added safely until places are pinned.
5. Rooms are far ahead of what one can do in them: 4,522 ordinary buildings can be entered. What a room is *for* is missing as data.
6. Only Azure's sect is built by the sect builder (130 buildings, 82 of them to enter, 265 people). The other five are a handful of placed models each.

---

## How the world is made and loaded

### The steps

| Step | What it does | Where | Time read |
| --- | --- | --- | --- |
| Rough world | Coast, ranges, rivers, roads, who owns which tile | `Assets/World/mortal.json`, `MortalWorld.cs`, `Lands.cs` | about 13 s (2026-12-11) |
| Models | Blender scripts make the kit | `art/blender/steamkit/`, `art/blender/landhomes` | a land's set 10 to 60 s, shared kit 4 to 8 min (12-21 to 12-23) |
| Dry run | The builder's own code outside Unity: places, roads, bridges. No props, no people | `unity/out/handover/batch/` (not in git) | 1 to 2 min a land, about 1 GB each |
| Build a land | Ground, water, houses, plants, people, kept places; one scene a tile and one "heart" | `LandBuild.cs` `BuildLand`, the `Foothills*.cs` and `Land*.cs` files | table under "Time and cost" |
| Join | One always-loaded scene: player, sky, sea, far land, map, seams | `LandBuild.cs` `BuildWorld` | 2.5 to 5 min; **875 s on 12-23, 20:13** (314 s of it the far land) |
| Checks | Bodies walked along every way | `LandCheck.cs` | 2 to 6 min a land; "Check the insides" 6 to 22 min |
| Pack | The game one plays | `BuildPlayer.World` | 27 to 31 min; **54 min on 12-23** |

### What is data and what is code

| | Where | Note |
| --- | --- | --- |
| A land's plan: sites, towns, roads, places, seats, hunts, woods, borders, colours | `World/Regions/<land>.json`, 13 to 39 KB each | Good. A new village, landmark or road is data |
| What a land holds for the game (natives, landmarks, secrets, hunts) | `shared/world/world-sites.json`, made from `src/data/` | Good |
| Kit models with doors, beds, lamps, rooms | `kit.json`, written by Blender | Good |
| Azure's sect | `foothills.json` `sect`, read by `FoothillsSect.cs` and `FoothillsSectPeople.cs` | A real sect builder, used by one land |
| Where the named people stand | A table **in code**, `Folk.cs` `Stands`, one line each | Must become data before hundreds of people |
| Side stories (70 entries) | **In code**, `Stories.Book.cs` | Must become data |
| Wonders, who may use which room seat, craft scenes | In code: `Wonders.cs`, `Household.cs` `Looks`, `HandScenes.cs` | Craft scenes may stay code; the lists should not |

### Loading, near and far

- **Tiles.** 2,340 tiles of 256 m (100 in Azure, 80 to 246 a land). Each is a scene. They load one at a time, nearest first, within 770 m, and go at 930 m. In fast flight the game also looks 3 s ahead (`TileStreamer.cs`).
- **Hearts.** Each land's people, woods and kept places are one scene. It comes in 1,150 m before the land and goes at 1,500 m. **A heart holds every person of its land at once** (Azure 1,690).
- **Level of detail.** Kit models have three weights, at 16%, 4.5% and 0.8% of the picture's height. A town's buildings are joined into one mesh a material, a tile.
- **Far land.** One coarse mesh for each tile (2.51 million triangles in all, 2,752 pieces), 167 pieces beyond the edge. Seen to 4.6 km, camera to 8 km.
- **Hiding what is behind walls.** No baked occlusion was found in the builder's code. So a dense street is drawn through its own houses. **Whether this costs much is not measured.**
- **Instancing.** Kit materials allow it; grass and far woods are drawn in batches.
- **Insides.** The shell, floors and stairs are part of the building. The furnished room is a prefab that comes in as you walk up; its lamps and people wake within 12 to 14 m (`Doorway.cs`, `RoomPlan.cs`). A palace has several rooms ("wings") that come together. Caves lie far below their mouths.
- **People.** 9,903 in the reports' two main counts plus Azure's sect: 5,082 villagers, 4,556 in the main towns, 265 in the sect. Only the nearest are drawn: within 70 m, **at most 90, or 40 on Lighter** (`Crowd.cs`). The rest are a place along a path. They have hours, work, a way home and a door. They have no name, no memory and no needs.
- **Indoors** at most 12 people in a wing (`Household.cs`).
- **Beasts.** Only the ground you are at has a herd, 4 animals and the king (`Herd.cs`, `Hunts.cs`). Everywhere else there are none.
- **Save.** The engine (TypeScript, in the V8 machine, on its own thread) writes the whole save, version **170**. Unity writes one small record, `steam`: where you stand, and the places found (`SaveKeeper.cs`, `Core/Crossplay.cs`). Work at a place lasts only for the visit (`src/steam/places.ts`).

### Numbers

| What | Number | Date, PC | Source |
| --- | --- | --- | --- |
| Pack, 16 lands | 4,096 MB, then 4,310, now **4,399 MB**, nearly all in one file | 12-19, 12-23 14:27, 12-23 21:56 | `TEST-RESULTS.md`, `SESSION-HANDOVER.md` |
| Pack, Azure alone | 1,179 MB | 12-15 | `STEAM-BUILDING-KITS.md` |
| So one more land | about 200 MB | reckoned | |
| Memory used by the game | at most 963 MB, **Azure only** | 12-13, PC | `STEAM-BUILDING-KITS.md` |
| Draw calls, triangles | at most 4,577 and 6.0 million, **Azure only**; the first budget was 2,000 and 3 million | 12-13, PC | same; masterplan 2.8 |
| Frame, 29 places | 2.9 to 6.0 ms in the middle, worst single frame 30.9 | 12-23, part A, PC, High, 1600 x 900 | `TEST-RESULTS.md` |
| Same, a busier PC | up to 8.4 ms (`thousandIsles-town-palace`, `market-west`), worst single frame 58.7 | 12-23, B1, the owner's work running beside it | `b1/frames2.txt.log` |
| 20 furnished rooms in, against none | 4.3 against 4.1 ms by day | 12-16, PC | kits document |
| Twice the people in Willowmere's streets | +0.3 to 1.2 ms | 12-20, PC | `TEST-RESULTS.md` |
| Old small test town on the laptop | 9.1 to 11.1 ms, 6.9 on Lighter | before this world, laptop | `STEAM-UNITY-PLAN.md` |

### Never measured, or not established

- **The laptop and a Steam Deck, in this world.** Nothing at all.
- A street with the density planned here. A sect of 120 to 200 buildings outside Azure. Azure's own has one view that is watched, `sect-gate`: 3.9 to 4.8 ms in quiet (`KNOWN-ISSUES.md`), 7.4 on the busy PC of 12-23.
- Memory with all 16 lands built, and at a corner where three or four hearts are in together.
- Draw calls and triangles since the rooms and new houses went in.
- Frame times while walking or flying in today's world (the listed ones are standing views).
- B1's and B2's frame times in peace. B1's own record says "not settled". Another session is measuring now.
- What fills the 4.4 GB. No breakdown was found.
- The insides on Lighter, beyond 20 places tried once each.

---

## Limits that decide the plan

| # | Limit or risk | Evidence | What lifts it |
| --- | --- | --- | --- |
| 1 | **A rebuild can move kept places and finds.** They are searched for afresh each time with one chain of chance. One thing added early shifts what comes after | 77 places moved in one batch, 12-22: that cause, the woods of the land built before, is mended (`Mistakes.md`). But a changed plan still moves places: `KNOWN-ISSUES.md` lists Kunlun's, and Red Dust's rain shelters moved too | **Pin them.** After a good build, write each place's position into a file the builder reads first. Search only for new ids. Give each new place its own chance, from its own id. Do this before any expansion |
| 2 | **Land rebuilds are whole.** One new shrine costs a land, a join and a pack | `BuildLand` deletes and remakes the land's folder. `STEAM-MORTAL-BUILD-ORDER.md` asked for rebuilding only touched tiles; that does not exist | Rebuild by tile and by layer (ground; buildings; people and places). Ground and roads stay, buildings and people are done again. A large builder job, worth it before 700 places |
| 3 | **One editor, one game, one PC.** Two games at once gave 32 false faults | `Mistakes.md` 12-21; the owner's character bakes come first (decision, 12-23) | Work in batches: 3 or 4 lands a pack. Prepare on paper and in private Blender copies beside it. A second PC able to build would be the only real doubling |
| 4 | **Memory while building.** During B2's pack free memory fell to **0.1 GB**; the pack took 54 min instead of about 30 | `b2/pack-mem.txt`; Unity crashed once at about 13 GB on a four-land batch (`CURRENT-STATE.md`) | Nothing else running during packs; restart the editor before a pack; 64 GB of memory would help most. How much, not established |
| 5 | **Pack size and updates.** 4.4 GB in one file | above | New places reuse kits: from 12-19 to 12-23 the pack grew 0.3 GB while houses, rooms and sounds went in. New *ground* costs far more than new *buildings*. Before release, split into one bundle a land, so an update is not one huge file. How Steam patches today's file is not established |
| 6 | **Git.** The repository is 5.36 GB packed. A kit build rewrites .glb files that nobody meant to change | `git count-objects`, 12-24; `KNOWN-ISSUES.md` | Make the export byte-for-byte the same; commit only what changed; decide with the owner about large-file storage or a second repository. Cleaning history needs the owner |
| 7 | **Dense streets** are not hidden behind walls | no baked occlusion found; 4,577 draw calls in Azure alone | Measure first. Then: hiding by district, joining a whole courtyard into one far model, a smaller full-detail ring in towns |
| 8 | **Crowds: 90 drawn, 12 a wing** | `Crowd.cs`, `Household.cs` | A sect of 1,000 is honest if 1,000 *exist* by the hour and 90 are *drawn*. A cheap far figure (a flat picture or a baked pose) would allow a few hundred at a drill. Each land's crowd should also load by district, not all with the heart |
| 9 | **People live only as places on a path.** No needs, no memory, nothing learned | `Crowd.cs`: "no names and nothing to say yet" | A schedule read from the hour (below). It needs no simulation far away: ask where they should be now. Do not promise a living economy of 10,000 |
| 10 | **Colours and materials.** 26 colour sheets, 485 colours. A colour not on a sheet lays the sheet out afresh | `kit.json`; `insides-all.md`; 86 materials get wet (join report) | New kits use existing colours, or bring one sheet each. Set a cap: the shared sheet, the land's own, one for the sect |
| 11 | **A joined mesh over 65,535 points tears** | The Mother Tree, 73,838 points, two packs (`KNOWN-ISSUES.md`) | Mended for her; `joined.cjs` finds it after each pack. Add the same check before the pack. Keep great buildings under 60,000 triangles |
| 12 | **Ids are for ever.** Found places are saved by land and id; landmarks and secrets by id alone | `Core/Crossplay.cs` `Found`; `state.ts` `WalkState`; seven names were shared by two lands (closed 12-22) | New ids always `land:name`. Never rename or reuse. A list of used ids and a test |
| 13 | **24 gathering spots a land**, numbered, and the number is in the save | `src/data/explore.ts`, `SPOTS_PER_REGION` | Add new spots after the 24, never between. Better: named spots with their own ids |
| 14 | **The map.** 378 marks, 391 named places. With 700 more, names lie on names | join report, 12-23 | Three depths: land, district, street. Marks shown by size and by what is found. Search and filters. Unfound places stay off the map |
| 15 | **People for many roles.** 23 townsfolk figures for 9,903 people | `Models/people` | Coats, hats and things in the hand, by code. New bodies are the owner's or Meshy's |
| 16 | **Doors and rooms are still finding faults.** "Check the insides", 12-23: Azure 9 buildings wrong of 1,064, Frostpeak 6 of 190 | `b2/build2.txt` | Prove a new room kind once in the game before 100 stand in the world |
| 17 | **Checks grow with the world**, and one game runs at a time | 95 min of game checks for three lands (12-22) | Run what changed, one of each kind, and a random sample. All of it only before a release |
| 18 | **Nobody has played it by hand**, and nobody has listened to the sounds | nearly every record says so | The owner's time is a limit too. Plan short walks for them, one place at a time |

### Earlier answers of the owner this touches

These are not blocked, but the plan must say when it changes one (`OWNER-DECISIONS.md`):

| Earlier answer | Where the wish list goes against it |
| --- | --- |
| No new mines beyond the existing places (12-19, again 12-22) | "Caves and mines everywhere" needs a new yes |
| Rooms behind the ice cave and the tomb: not yet (12-22) | same |
| No traveller's journal; new lore could compete with the main story (12-19) | Hundreds of readable books. Ask for a rule on what books may tell |
| Thousand Isles' wreck stays reachable only by flying (12-22) | keep |
| Moments such as the stele and the bell pay nothing (12-19, 12-22) | "Every discovery rewards" must not change these |
| Small birds by code only; no other creature (12-23) | New animals need a yes |
| People and creatures: the owner makes them, or says yes to Meshy and a sum | any new figure |
| Bought ground pictures: only the trial round Cloudrest | keep |

---

## Architecture

### The rule that must not change

**The TypeScript engine alone decides progress, price, reward, unlock and permission.** Unity decides where things stand and how they look. The website plays the same save. So:

- **In the engine** (`src/data/`, `src/engine/`, and `src/steam/` for what only Steam shows): professions, services and their costs, knowledge, books that teach, permission, discoveries that pay, people one can befriend, events with a result.
- **In Unity's land data** (`World/Regions/*.json`): positions, buildings, layouts, seats, crowd people, schedules with no result, props.
- **The bridge is an id.** Unity says "I stand at `soulValley:starLibrary`, at the desk". The engine answers with a page and buttons. `places.ts` and `folk.ts` already work this way.

Keep long texts for Steam in `src/steam/`, not in the website's main script, which was 4.9 MB before it was split on 2026-12-14 (`PERFORMANCE-PLAN.md`).

### The shared definitions

| Thing | Exists | Missing | Lives in |
| --- | --- | --- | --- |
| **Place** | `places`, `sites`, `posts` in the plans; `NamedPlace` (`SaveKeeper.cs`); `Reserved` (`FoothillsSites.cs`) | One id for map, save, story and engine; pinned position; size; who holds it | Unity plan; id list in `shared/world/` |
| **Building type** | `kit.json`: size, doors, storeys, wealth, rooms | Its purpose, services and staff | New `shared/world/buildings.json` |
| **Building instance** | Made by chance at build; only landmarks have ids | A lasting id for those that matter | Unity plan |
| **Interior layout** | `RoomPlan.cs`, `rooms.py`, `insides.py`: seats, beds, lamps, ways | Named things to use; more than one layout for a house | Blender, into `kit.json` |
| **Object** | Kept-place props; wonders; doors | One "thing you can use" with an id and a verb | Type in shared data, position in the room |
| **Service** | Acts at benches (`places.ts`); venues on the website (`settlements.ts`: market, auction, restaurant, teahouse) | A list: buy, rest, heal, learn, read, train, store, repair | Engine |
| **Workstation** | 10 benches by craft (`places.ts` `BENCHES`), hand work (`HandWork.cs`) | The same bench indoors in any land; level of the bench | Engine rule, Unity spot |
| **Profession** | `skills.ts`, `professions.ts` | Which buildings, people and tools belong to it | Engine |
| **Person** | Crowd people (no name), 31 figures with a name (`Cast.cs`), elders, wanderers, companions in the engine | The middle: a named clerk or teacher with a job | Named: engine. Crowd: Unity |
| **Schedule** | From and until hours, one job, home (`Crowd.Person`) | Several jobs a day, days of the week, festivals | Unity; engine only if it changes what they offer |
| **Knowledge** | Codex, recipe insight, hidden recipes, `study.ts` | "Knows that..." as a fact other things can ask for | Engine |
| **Book** | Pavilion floors that teach (`pavilion.ts`), jade slips, manuals | **Readable text.** No system for it was found in the files read | Engine, `src/steam/books/` |
| **Permission** | Sect rank and contribution (`SectState`), land realm limits, opening hours | "Inner disciples only" on a door or shelf | Engine answers; `Doorway.cs` obeys |
| **Discovery** | Landmarks, secrets, hidden places, `steam.found` | Steps ("rumour, traced, opened"), kinds other than one-time | Engine |
| **Event** | Festivals, world bosses, opportunities, weather in the engine | A place and an hour in the world for them | Engine decides, Unity stages |
| **Lasting state** | `GameState`; `steam` record | A small general store: flag by id | see "Saves" |

### Small examples

```json
// Place, in a land's plan
{ "id": "soulValley:starLibrary", "type": "sectLibrary", "at": [2714, 2318], "pin": true,
  "of": "nineStar", "map": { "depth": 2, "known": "found" } }

// Building type, shared
{ "id": "sectLibrary", "purpose": "study", "models": ["scriptureTower", "scriptureTowerGreen"],
  "services": ["read", "borrow", "study"], "staff": { "librarian": 1, "copyist": 2 }, "hours": [6, 21] }

// Thing in a room, beside the seats in kit.json
{ "id": "shelfNorth", "verb": "read", "at": [2.1, 4.0, 0.0], "stand": [2.1, 3.1, 0.0], "face": 0 }

// Service, engine
{ "id": "borrow", "needs": [{ "sect": "nineStar", "rank": 2 }], "cost": { "contribution": 40 }, "does": "learnTechnique" }

// Book, engine
{ "id": "book:nineStar:wallsThatListen", "title": "On Walls That Listen", "shelf": "soulValley:starLibrary",
  "needs": [{ "rank": 1 }], "pages": ["..."], "teaches": { "fact": "innerGateWord" } }

// Person with a job, engine (words) and Unity (place)
{ "id": "nineStar:lampReader", "look": "scholar", "job": "librarian",
  "day": [[6, "starLibrary:desk"], [12, "refectory:seat"], [13, "starLibrary:desk"], [21, "home"]] }

// Discovery with steps, engine
{ "id": "soulValley:drownedStair", "steps": ["rumour", "seen", "opened"], "pays": "once" }

// Event, engine
{ "id": "nineStar:openLecture", "every": "7 days", "from": 9, "until": 11, "at": "soulValley:lectureYard" }
```

### Work in a building becomes the idle work that exists

1. Unity stands you at a workstation and sends its id, kind and craft (`EngineHost.By`, then `Work`).
2. `places.ts` starts the website's own action (`action: { type: 'skill', actionId }`, or a sit). Time, cost and result are the engine's.
3. The hands follow the engine's clock (`handsAt`, `HandWork.cs`) and never report anything back.
4. Walking off lays the work down; coming back takes it up; closing the game goes on as idle time does today.

A new activity should be a new entry in this list, never a new timer in Unity. Reading, listening to a lecture and sect duties fit it. If one needs a new *kind* of action, the website must know that kind too.

### Saves and the website

| Change | Save version |
| --- | --- |
| More buildings, people, rooms, books one only reads | No |
| New ids in lists that exist (`walk.landmarks`, `walk.secrets`, `roads.found`, `steam.found`) | No change of shape. **But** the website must have the new names before Steam writes them. What an older website does with an unknown name in the engine's lists is not established: write a test |
| A new list or field in `GameState` (books read, facts known, steps of a discovery, standing with a clerk) | **Yes:** raise `SAVE_VERSION`, a migration in `save.ts`, and ship the website first |
| A new field in the `steam` record | Kept by the website and by older clients (`CROSSPLAY-DESIGN.md`, checks 1b). For Steam-only looks with no value: a door seen open, a chest's lid |

- A Steam game older than the save opens it **read only** by design ("update the client").
- **One raise, not ten.** Design one general store once, for example `world: { facts: string[], read: string[], steps: Record<string, number> }`, and raise the version a single time. Set a size limit: 5,000 ids of 25 letters are about 125 KB in each save (reckoned).
- A moved building breaks nobody: `steam.place` falls back to the nearest known place.

### Room for playing with friends

From `STEAM-MULTIPLAYER-PLAN.md` (2026-12-23; nothing built; starts after the overhaul; four players, later eight).

| The architecture must | Why |
| --- | --- |
| Use the same id for a door, thing or person on every PC | Messages can only name what both games know. No counters made at run time |
| Work out crowds and schedules from the hour and a fixed number | Then nothing need be sent. The host sends hour, day and season |
| Keep "who asks" beside every use of a place | Two friends at one furnace: each has their own work. "One seat, one person" must be a look, not a rule |
| Keep doors, knowledge, books and permission **personal** | A friend may walk in behind you into a hall that is shut to them. Decide: they may look, but nothing serves them |
| Not hang rules on the one player shortcuts (`Here`, `Now`) in new code | The plan keeps them as "the player at this PC" |
| Leave drawing room | Eight riders are about 408,000 triangles and up to 360 draw calls; one or two townsfolk fewer for each friend |
| Never let an event depend on both being loaded in one land | Only ground near a player exists on that PC |
| Leave safe standing room before halls, and homes that can be visited later | Phases 3 and 4 |

**Conflict to settle:** an event "the world remembers" (a village saved) is one player's own save. Among friends it is seen as the host sees it, or each their own. The plan leaves this open.

### Adding content later without code

1. Move `Folk.Stands`, `Stories.Book` and the room looks into data.
2. A checker that reads all shared data and refuses unknown ids, a building without a purpose, a service without a person or a thing, a book without a shelf.
3. New building: model in the kit, a line in `buildings.json`, a line in the land's plan. New book: one file. New person: one line and their words.
4. Texts and people without a new position need only a pack. A change of position needs a land.

---

## Models we already have

Counted 2026-12-23/24 from `art/models/steam/kit/kit.json` and the model folders. The kit has **1,473 models** (1,480 files, 703 MB with its sheets). Unity's own copy has **1,437**; the other 36 are the insides waiting for B3a (Mother Tree, both palaces, pagodas, junks...).

### Buildings

| Family | Buildings | With rooms | Room layouts |
| --- | --- | --- | --- |
| Azure's town houses (`res`) | 16 | 14 | 23 |
| Azure's shops | 8 | 8 | 17 |
| Farm houses, cabins, miners' huts | 11 | 11 | 19 |
| Willowmere and shared (`wt`) | 9 | 9 | 20 |
| Marsh houses | 3 | 3 | 5 |
| Red Dust houses and shops | 12 | 12 | 23 |
| Eleven land sets of 13 (Frostpeak, Kunlun, Mirage, Coast, Soul, Jungle, Isles, Fens, Battlefield, Cloudpiercer, Wilds) | 143 | 121 (all but barn and shed) | 187 |
| Sect halls and dormitories (large hall, side hall, dormitory; grey and green) | 5 | 5 | 20 |
| Great halls, gates, towers, pagodas, palaces, ships, tree and stilt houses, inn, teahouse | 44 | 44 | 59 |
| **All** | | **227 kinds with rooms** | **373** |

- **194, 201, 214 or 227 kinds?** All four are right for their day: the build reports of 12-22 say 194, Red Dust's 201, B2's 214, and the kit now holds 227.
- **In the world:** 4,522 of 4,523 buildings in the reports' counts can be gone into.
- In the rooms: 972 places to sit, 929 beds, 414 to stand, 82 counters or desks to keep, 54 to meditate, and nine caverns with ore, herbs and lairs.
- **Few kinds of room do anything.** Crafts and a seat to sit and cultivate are at kept places; the furniture itself is mostly to look at.

### Everything else

| Family | Count | Notes |
| --- | --- | --- |
| Sect pieces | 8 stairs and gates named, 5 grand stairs, 16 sky bridges, yards, furnace, forge, trial ring, sword stone, herb trays, puppet bench | Grey, green and gold tiles |
| City wall, gates, towers | 3 families: grey (Cloudrest), red (Red Dust), stockade; plus the marsh, bamboo and frost gates | |
| Bridges | 84 lengths, made to measure for each crossing | A moved road needs a new one |
| Landmarks of the lands | about 190 pieces | Tables in `prep/structures.md` |
| Finds | 48, each whole and searched, and 6 older pieces | |
| Gathering plants, veins and trees | 76 | |
| Stalls 18, goods 11 | 29 | |
| Yard, street and field props | about 65 | |
| Caverns | 9 | mine, spring, den, hermit, Kilnrow, Kunlun, Battlefield, Soul, buried court |
| Furniture pieces in Blender | 40 recipes (`furniture.py`, `sectpieces.py`): beds, chests, shelves, stoves, desks, altars, counters, looms, cauldrons, sword racks, map tables | Not separate models: they are drawn into rooms |
| Workstations | 10 crafts have a bench and hand work | |
| Trees 21, small plants and stones 18 | 39 | Shared with the website |
| Townsfolk figures | 23 (20 grown, 3 young), several coats each, 14 motions | `Models/people` |
| Named figures | 36 made, 22 in the Steam game | 14 more to use at no cost |
| Monsters | 77 of 77, and 16 terrors that wear a lord's shape, larger | Many have no motions of their own and are bent by code |
| Spirit beasts | 22 | For companions |
| Player | 2 bodies, 42 motions each | about 32 kinds of work are named in `Motions.cs`; the owner's own motions for them are largely still to come, and until then code moves the arms |
| Effects | 33 shader files: water, falls, ice, lava, fire, steam, smoke, qi, clouds, blow rings, grass, snow | 16 wonders |
| Sounds | 730 files; 711 recordings played without error | Not listened to by anybody |

---

## Models to make

**Who:** *Blender* = by code, by us, no cost but time. *Meshy* = spends the owner's credits and needs their yes and a sum first. *Owner* = their own work. *Reuse* = there already. All counts are **guesses** for planning.

| Group | What | Who | Rough count |
| --- | --- | --- | --- |
| **Sect kits** | Shared first: stairs, terraces, walls, dormitories, refectory, bath house, storehouse, infirmary, punishment hall, guest court, lecture yard | Blender, on `sect.py` | 20 to 25 |
| Hundred Pills (alchemy) | furnace halls, drying lofts, herb terraces, fire well, pill vault | Blender | 15 to 20 |
| Myriad Beast | stables, aviary, hatchery, bone hall, tree lodges | Blender | 15 to 20 |
| Heavenly Thunder (monastery) | bell halls, monks' cells, lightning terraces, stupas | Blender | 15 to 20 |
| Nine Star (formations) | array platforms, observatory, puzzle court, star library | Blender | 15 to 20 |
| Blood Moon | hall, tower and stage exist; blood pools, cells, moon court, stilt quarters | Blender | 12 to 18 |
| Azure Cloud (sword) | nearly whole; sword tomb, armoury, elder's peak house | Blender | 5 to 8 |
| A great soul sect | Not one of the six. **Needs the owner's word that it should exist** | Blender | 20 to 25 |
| **Town buildings** | yamen, school, clinic, smithy, dye house, brewery, bath, courier, bank, guild halls, theatre, coffin maker | Blender | 25 to 35, then dressed by land |
| **House variations** | a wing, a yard, a second storey, a poor and a rich one | Blender | 2 to 4 a land |
| **Lone places** | hermit huts, shrines, watch posts, tombs, camps, ruins in three states | Blender | 40 to 60 |
| **Room kits** | the rooms of all the above; second layouts for common houses | Blender | 120 to 180 |
| **Furniture** | as things one can use, not only drawn in: book, shelf, letter, chest, bell, board, scroll | Blender | 40 to 60 |
| **Profession tools** | surgeon's, brewer's, tailor's, paper maker's, jade cutter's, courier's | Blender | 30 to 40 |
| **Cultivation things** | spirit pools, trial pillars, meditation stones, array plates, training dummies, scripture stones | Blender | 25 to 35 |
| **Props** | by land, to break sameness | Blender | 80 to 120 |
| **Plants** | herb gardens, sect trees, underwater, cave plants | Blender | 20 to 30 |
| **People** | robes of five sects, servants, beggar, noble, smith, physician, cook, bandit, more ages | Coats by code first (Blender); new bodies Meshy or owner | 12 to 20 bodies |
| **Creatures** | dog, cat, chicken, ox, horse or camel, crane, fish, deer | Meshy or owner; the website's beasts reused | 8 to 12 |
| **Motions, people** | sweep, carry, pray, write, read, teach, bow, eat, sleep, hammer | Owner | 15 to 20 |
| **Motions, player** | the work motions named in `Motions.cs`; then read, bow, drink, sit in a chair | Owner | about 32, and 6 to 8 |
| **Beast motions** | walk, strike, warn, lie down | Owner | not established |
| **Effects** | formation lines, sword light, pill fire, soul lights, wards on doors | Code | 10 to 15 |
| **Books and signs** | the text; and pictures, if any | Text by us, read by the owner. Pictures: owner only | not established |

---

## Time and cost

### Read from logs

| Unit | Time | Date |
| --- | --- | --- |
| Build one land, last build of each | 395 to 1,167 s: Isles 6.6 min, Coast 6.9, Kunlun 8.2, Ember 9.6, Venom 10.8, Azure **18.5**, Red Dust 18.7, Frostpeak **19.5** | 12-22 and 12-23 |
| All 16, added up | **10,929 s, 3 h 02 min** | reckoned from the reports |
| The same lands a day or two earlier | Frostpeak 9.7 min, Red Dust 12.0 | 12-21, 12-22 |
| Join | 4 to 5 min; 14.6 on 12-23 evening | |
| "Check the insides" | 22 min Azure, 6 Frostpeak (from the log's times) | 12-23 |
| Pack | 26 to 31 min; 54 on 12-23 with memory short | |
| A pack of scripts only | 80 to 84 s | 12-18, 12-19 |
| Game checks, three lands together | 95 min | 12-22 |
| Three lands, two rounds, to the last check | about 7 h | 12-22 |
| Red Dust alone with its first great insides | 09:30 to 16:05, two packs, three builds | 12-23 |
| Five lands with insides, first build to pack | about 16:50 to 21:57, before any check in the game | 12-23 |
| Eleven house sets (143 buildings, 451 models) | about one evening, 12-21; Frostpeak's in by 18:32, the rest by 22:15 | commit times |
| 40 great insides and the caverns | drafted 12-22, 19:11 to 20:58; built and seen in a private copy by 04:45. **Several sessions at once.** Then a day of stair mends | commit times |

**What the records teach:** no land was right on its first build. They took 2 to 3 builds, early ones 3 to 6 packs. Estimates for builds were passed by up to 100% when memory was short.

### What an expansion would need (reckoned, not measured)

| | Machine time |
| --- | --- |
| One round of all 16 lands: build 3 h, join 0.3, checks and insides 4, five packs 3, game checks 6 to 8 | **16 to 18 h** |
| Two rounds, which is what lands have needed | **32 to 36 h** |
| One great sect: its land built 3 times, in packs shared with two others, with game checks | 3 to 4 h |
| Seven sects | 20 to 28 h; less where they share the round of their land |
| A sect kit of 15 to 25 buildings with rooms, by one session | 1 to 2 days, **guess** |
| 700 places with a purpose, words and a check each, at 15 to 30 min | 175 to 350 h, **guess** |

- Machine time is the small part. Looking at pictures, mending and writing took as long again or longer.
- **Content is the largest cost by far.** Buildings come from kits; reasons to visit them do not.
- The owner's costs: Meshy credits for bodies and creatures; perhaps memory for the PC. No sum is established.
- If rebuilding by tile (limit 2) existed, a small change might cost minutes instead of a land. How many, nobody knows until it is tried.

### Order that saves the most

1. Finish B3 and its checks. Nothing below should start on a moving world.
2. Measure: the laptop, on High and Lighter, in five places. Memory, draw calls and frame time in the densest street and in Azure's sect.
3. Pin the places. Make a list of ids. Move people and stories into data.
4. Rebuild by layer or tile.
5. **One whole sect and one town quarter as the pattern**, played by the owner, before a second one is drawn.
6. Then lands in groups of three or four, each built once with everything it is to get.

---

## Testing

| Stage | How it is proven | Tool |
| --- | --- | --- |
| Before anything | Laptop and PC, same places, walking and flying too | `-savecheck frames`, `-savecheck views` with `-lighter`; `-bench stream`; `measure-here.cmd` |
| Ids and shared data | No id twice, none lost, none unknown; every building has a purpose | New unit test in `src/steam/`, beside `places.test.ts`, `folk.test.ts` |
| Pinned places | Reports before and after: not one kept place moved | `x1/kept-cmp.py`, `n16/`, `b2/cmp.py`; dry run `spans.py work <land>` |
| A new engine rule | A focused test; the save goes there and back | Vitest; `roundtrip.test.ts`; `engine-check.mjs`; `npm run crossplay` |
| A raised save version | One older save of each version opened; website and Steam both | `x1/versions.py`, `save-check.py` |
| A model | Triangles, colours, stairs, headroom on paper; then a picture, inside and out, by somebody who did not draw it | `insides/try.sh`, `look.py`, contact sheets |
| A land built | People, goods, ways, camera, seams | `LandCheck` (`VillageCheck`, `WayCheck`, `PlaceCheck`, `CameraCheck`), borders check |
| Insides | Every seat, bed and thing to use reached and left again | `RoomCheck` (one land at a time: set `LandCheck.Id`), `CavernCheck` |
| The pack | No torn mesh; size; it opens | `joined.cjs` |
| In the game | One mode a subject, one game at a time | `-savecheck`: `rooms`, `sites`, `road`, `folk`, `life`, `stories`, `acts`, `hunts`, `under`, `map`, `weather`, `fly`, `faults`, `smalllife`, `birds`, `gaits`, `new` |
| **Purpose** (new) | For each building with a service: walk in, use it, get what it promises, leave. A count per land: *stands / can be entered / does something* | A new mode, `services`, built on `acts` and `rooms` |
| Books and permission (new) | Every book opens and has text; a shut shelf stays shut for the wrong rank and opens for the right one | A new mode, or part of `services`; engine tests |
| Density | Worst place in each town and sect stays under 8 ms on the PC and 16.7 on the laptop | `frames`, run with nothing else going |
| With friends, later | Two copies: same door, person and hour on both | The multiplayer plan's proof |
| It is good | The owner walks one place for 20 minutes with no list | Nothing replaces this |

Two habits to keep from `Mistakes.md`: prove a mend on the built land before the pack, and look at the land's old pictures before the first rebuild. A picture proves only what is in it. "Seen", "entered" and "used" are three different claims.
