# The sects: audit and overhaul plan (2026-12-24)

How to read this. "E" and "N" are metres on the world map. "Entered" means the build report counts a way in; it does not mean somebody walked in. Building counts come from the last build report of each land, with its date. The world is still being rebuilt: Azure, Blackwind and Frostpeak were built and packed on 2026-12-23 and are **not yet checked in the game**; the counts for Ember, Venom and Soul Valley are from 2026-12-22, **before the B3 build of 2026-12-24**. Everything under "proposed" is a proposal. Nothing here was played by me.

## What a sect is in the game today

The engine (the website's rules, which are also the Steam game's rules) has a deep sect system. **The Steam game reaches none of it.** `src/steam/engine.ts` offers cultivating, breakthrough, Dao, places and crafts, hunts and talking to people. I searched `src/steam` and the Unity scripts for joining, promotion, missions, buying, tournaments, studying and founding, and found nothing. A player can join on the website and bring that save, but cannot act on it in the world.

| Mechanic | In the engine | On Steam | Tied to a place? |
|---|---|---|---|
| Joining (from Qi Refining; karma limits; your root sets your first rank) | yes, `systems/sect.ts` `joinSect` | no | no |
| Nine ranks, Servant to Sect Ancestor | yes, `data/sects.ts` | no | no |
| Promotion, by contribution or by a trial against an elder | yes, `promote`, `rankTrial` | no | no |
| Contribution and monthly stipend | yes | no | no |
| Missions: 5 slots, some perilous | yes | no. Azure has a mission room: scenery only | no |
| Library: the sect's shelf, and the nine-floor Scripture Pavilion | yes, `buySectItem`, `studyScripture`, `upgradePavilion` | no. Azure's scripture towers are scenery | no |
| Treasury | yes, `buySectItem` | no. Azure's treasury room is scenery | no |
| Tournaments: daily, weekly, monthly | yes, `runTournament` | no. Azure has a trial ring; you cannot fight there | no |
| Sect war (5 battles a day) and diplomacy | yes, `sectWar.ts`, `diplomacy.ts` | no | no |
| Sect halls and hall work (groups of players) | yes, needs the server | no | no |
| Your own sect: nine halls, disciples, errands | yes, `ownSect.ts`, `sectLife.ts` (Nascent Soul, 50,000 stones) | no | no |
| Elders | 18, three lines each | **yes**: all 18 speak (folk check, 2026-12-23) | yes, at their seats, 6:00 to 20:00 |
| Tasks from elders | **no such thing** beyond missions and rank trials | no | no |
| Rivals | 20 | **partly**: 6 are drawn (Azure 3, Blood Moon 3); 14 have no place (`NPCS.md`) | partly |
| Crafts at a sect's benches | yes | **yes** at Azure, the Hundred Pills' furnace, the Myriad Beast kennels, the Nine Star terrace and hall, Frostpeak's star terraces | yes |

**What follows from this:** more buildings alone will not make a sect. The first job for every sect is one bridge from the world to the engine: a gate that joins, a board that gives missions, a shelf that sells, an elder who promotes, a ring that runs the tournament. Built once, it serves all six.

## Every seat today

| Sect | Land and place | Creed | Alignment | Strength | Buildings standing | Can be entered | People | What can be done there | Missing |
|---|---|---|---|---|---|---|---|---|---|
| Azure Cloud Sword | Azure Foothills, 624 E 640 N up to Supreme Peak 928 E 1216 N | One sword, one heart, one Dao. | righteous | heads from Spirit Severing up to Great Ascension, elders from Nascent Soul; they grow with the player (all six alike) | **130 of 132** planned (report 12-23) | 82 of 82 halls, dormitories and towers | 265, plus 3 elders, 3 rivals | 5 outdoor crafts, 3 indoor desks, a kitchen stove, talk | joining, missions, shelves, fights |
| Hundred Pills | Ember Wastes, 6333 E 1614 S | Every life is a recipe. | neutral | as above | **3**: hall, furnace, herb hall (12-22) | 2 have rooms in the plan; walking into each: not established | 3 elders | alchemy at the furnace, talk | all of a sect but its hall |
| Myriad Beast | Venom Jungle, 4632 E 5157 S | The beast does not lie. | neutral | as above | **3**: hall, kennels, dormitory (12-22) | not established (`KNOWN-ISSUES` once listed rooms missing here) | 3 elders | beast taming at the kennels, talk | the same |
| Heavenly Thunder | Frostpeak, 4150 E 2960 N | Endure heaven, and heaven yields. | righteous | as above | **2 and 2 open terraces**: bell temple, bell keepers' hall (12-23) | temple has 2 insides; its plan has a prayer hall, gallery and eleven rooms | 3 elders | divination on the terraces, talk; "Ring the bell" is in the scripts (`Wonders.cs`, no reward), played or not: not established | the same |
| Nine Star | Soul Valley, 2710 W 2316 N | Heaven and earth are an array. | neutral | as above | **3**: pavilion, star terrace, hall (12-22) | 1 (the hall) | 3 elders | divination, formations, talk | the same |
| Blood Moon | Blackwind Marsh, 2500 W 3290 S | Take, or be taken. | demonic | as above | **8**: hall, six towers, oath stage (12-23) | 7 | 3 elders, 3 rivals | talk; the oath stage is scenery | the same |

- **One sect is at the scale the owner asked for; five are three to eight buildings.** "Only a few buildings" is true of all five, not only of the valley.
- The builder rule that fills a sect with disciples exists for Azure alone. The other five have no disciples placed by any sect rule.
- Below, "S" and "W" are the same as minus N and minus E in the data files.

## Azure Cloud Sword Sect

**Now:** 130 buildings of 132, on tiers, with 489 steps of grand stair, 5 sky bridges and 2 stair bridges. It looks like a great sect. It does not act like one: no board, shelf, ring or gate does anything.

**Proposed: 140** (supreme). Ground is nearly full (28% of the mountain is too steep), so add eight, not fifty, and spend the work on what the rooms do.

**Ground to grow into:** the east foot, 1200 to 1700 E, 900 to 1500 N (8 to 96 m, 67% gentle, no marks). The north side is too steep (53% cliff).

| District | Buildings | Count | Who lives there | What the player does | Rank |
|---|---|---|---|---|---|
| Entrance, 624 E 640 N | as built (9), and a guest court on the east foot: 2 guest houses | 11 | gate guards, guests | join; ask for a rank | anyone |
| Outer sect, three shelves, up to 88 m | as built: 13, 14, 13 | 40 | servants, outer disciples | missions, refectory, drill, daily tournament | Servant, Outer |
| Inner sect and upper court, 110 to 128 m | as built: 15, 10 | 25 | inner disciples | library floors 1 to 6, desks, lectures | Inner |
| Supreme Peak, 928 E 1216 N | as built (13), and the hall of past heads (1) | 14 | head, elders | rank trials, treasury, Sect ancestors' shelf | Core, Elder |
| Sword Peak | as built | 8 | Qiu Lan's disciples | sword practice, weekly tournament | Inner |
| Alchemy, Beast and Artifact Peaks | as built: 8, 7, 7 | 22 | craftsmen | the crafts that work today | Outer |
| Trial Peak | as built | 6 | wardens | tournaments, trial of rank | Outer |
| Abandoned spur, 464 E 1344 N | as built, hidden | 5 | nobody | a search, a read | none |
| Seclusion terrace (new, east foot) | 5 small seclusion houses | 5 | elders in seclusion | long sitting, one's own room as Elder | Core |
| Two more that the report counts but does not name by district | as built | 2 | | | |
| Not placed, "no room" on 12-23 | 1 summit pavilion, 1 dormitory | 2 | | | |

- **Look:** white walls, blue roofs, cloud terraces, a stair that is a climb. Keep it.
- **It alone has:** the sky bridges, the Sword Stone, a different peak for each craft.
- **Its own activities:** walk the Sword Stone and `read` it; the stair at dawn with the drill; a bout on Sword Peak (engine: tournaments); flight closed over the upper peaks until rank allows it (already in the masterplan).
- **People:** shown 265; stated 4,000.
- **Restricted:** Supreme Peak's inner halls (Elder), treasury (Core), seclusion terrace (Core). A guard speaks and turns you back; doors have no locks today.
- **Secrets:** the abandoned spur; one empty seclusion house with its door bricked from inside.
- **Models:** all from the kit; new: a hall of past heads.
- **Systems:** the shared sect bridge. Build it here first: the rooms already stand.

## Hundred Pills Valley

**Now:** hall, furnace, herb hall and a court on 27 m of ground. The report of 12-22 says no road reaches it that anyone travels.

**Proposed: 78** (major). Pills are what every other sect buys, so it needs a market side and a sick side. Its south shelf is the best building ground of the six.

**Ground:** 6150 to 6750 E, 1550 to 1800 S (15 to 41 m, 94% gentle), then the south shelf down to 2150 S (99% gentle). The hamlets Emberhook and Saltash stand at its two ends: they become the sect's foot villages. North of it the slope climbs to 200 m and a third is cliff: terraces only.

| District | Buildings | Count | Who lives there | What the player does | Rank |
|---|---|---|---|---|---|
| Gate and buyers' yard | gate, guest hall, pill market, inn, stable, 2 guard houses, sick house for the poor, weighing house | 9 | porters, patients, traders | buy, sell, join, help the sick house | anyone |
| Outer court | 12 dormitories, refectory, kitchen, bath, mission hall, lecture hall, 3 stores | 20 | servants, outer disciples | missions (deliver pills) | Servant |
| Thousand Furnaces | hall and furnace (standing), 8 furnace houses, 2 fuel stores, 2 cooling rooms, ash house, the three-floor furnace tower | 16 | Gao Bai's pill makers | alchemy; the third floor is the hard one | Outer; third floor Core |
| Herb Terraces | herb hall (standing), 4 drying houses, seed house, 4 shade houses, 2 keepers' huts | 12 | Pei Ruolan's growers | gather, farm, study a herb | Outer |
| Inner court | 8 houses, scripture pavilion, testing hall, refectory, quiet house | 12 | inner disciples | recipes, library, testing a pill | Inner |
| Elders' court | council hall, 3 residences, treasury, shrine | 6 | Wen Shuyi, elders | rank trial, treasury | Core |
| Flame vault, in the hot slope | warded gate, vault house, watch house | 3 | two keepers | the earth fire seed and salamander flame from its shelf | Elder |

- **Look:** red earth walls, green tile, a chimney on every roof, smoke of three colours by day.
- **It alone has:** the sick house, the testing hall, the flame vault.
- **Its own activities:** brew at a furnace house (works today); test an unknown pill (engine: poison and `study.ts`); tend a furnace through a night (engine: craft queue, new watch scene); treat patients (new; pays contribution as a mission); race two pill makers (new, on the crafting result).
- **People:** shown 150; stated 1,800.
- **Restricted:** third floor, flame vault, the poison shelf in the testing hall.
- **Secrets:** a furnace that is warm though nobody has lit it in years; a recipe scratched under a drying rack (hidden recipes exist in the engine).
- **Models:** reuse pillHall, herbHall, alchemyFurnace, sectDorm. New: furnace house, chimney tower, drying house, sick house, terrace wall with beds.
- **Systems:** the sect bridge; patients.

## Myriad Beast Mountain

**Now:** hall, kennels, dormitory on a 61 m shelf, 216 m from the path.

**Proposed: 84** (major). Beasts need yards; the ground is wide.

**Ground:** 4300 to 5000 E, 4750 to 5500 S (36 to 74 m, 97% gentle); and west to 3900 E if wanted (99% gentle, one mark, the Coiled Idol). Keep clear of Nineleaf Camp, its pens and Fernwater inside the same square.

| District | Buildings | Count | Who lives there | What the player does | Rank |
|---|---|---|---|---|---|
| Gate and trade yard | gate, guest hall, core market, inn, 2 guard houses, stable | 7 | guards, and the python | join, sell cores | anyone |
| Outer camp, on stilts | 12 dormitories (1 standing), cookhouse, refectory, bath, mission hall, lecture hall, 3 stores | 20 | servants, outer disciples | hunt missions | Servant |
| Kennels and yards | 6 kennels (1 standing), 2 bird lofts, aviary, serpent house, 2 byres, 2 feed stores, 3 keepers' houses | 17 | Shan Hu's keepers | feed, groom, tame | Outer |
| Taming rings and track | ring, track stand, trial pen, tack house, beast infirmary, pavilion | 6 | trainers | ride, race, treat a beast | Outer |
| Gu Caves quarter | gate house, 3 jar halls, 2 venom workshops, antidote house, 2 keepers' houses, shrine | 10 | Ning Xiu's disciples | poison and gu | Inner |
| Inner court, in the trees | 9 tree houses, scripture pavilion, 2 quiet houses, refectory, healing hall | 14 | inner disciples | library, pacts | Inner |
| Head's court | hall (standing), 3 elders' houses, treasury, ancestors' shrine | 6 | Ba Tieshan, elders | rank trial | Core |
| Dragon Perch | perch, watch house, 2 nest platforms | 4 | one old watcher | climb and look; nothing lands there today | Elder |

- **Look:** logs, bone, hide and living trees; no straight street; fires in iron baskets.
- **It alone has:** a track, a beast infirmary, tree houses, jar halls.
- **Its own activities:** taming at the kennels (works today); feeding for purity (engine: beast evolution); a race (new); gu keeping (engine: `gu.ts`); a night watch over a sick beast (new).
- **People:** shown 130 and 60 beasts; stated 1,500 and "more beasts than people".
- **Restricted:** jar halls, Dragon Perch.
- **Secrets:** a pen with a name on it and no beast; what the python guards when it is not at the gate.
- **Models:** reuse beastHall, beastYard, stilt houses, perches. New: tree house, aviary, bird loft, jar hall. Beasts that need new models or motion are the owner's to make or to order.
- **Conflict:** the "Gu Caves" are named by an elder but no cave exists. On 12-19 and 12-22 the owner approved **no new mines**, Venom included. A cave under a sect would be a new question; the plan above uses buildings and does not need one.

## Heavenly Thunder Monastery

**Now:** a big bell temple with rooms, the bell keepers' hall, two star terraces and a gate, 312 m of way, beside a waterfall 625 m high.

**Proposed: 62** (established). A mountain monastery of monks, small on purpose: half the upper ground is cliff.

**Ground:** the lower bowl, 3700 to 4250 E, 2350 to 2750 N (103 to 152 m, 82% gentle), below the temple. The upper shelf keeps only the bell.

| District | Buildings | Count | Who lives there | What the player does | Rank |
|---|---|---|---|---|---|
| Foot of the stair | gate, guest hall, pilgrims' inn, kitchen, 2 stores, porters' house, infirmary | 8 | pilgrims, porters | join, eat, begin the climb | anyone |
| Novices' court | 10 cell houses, refectory, kitchen, bath, lecture hall, mission hall, store | 16 | novices | missions, dawn sweeping | Servant |
| Iron Hall | the hall, 2 roofed yards, post shed, weight house, cold pool house, smithy, 2 cell houses | 9 | Mo Gang's monks | body training | Outer |
| Bell quarter | temple, keepers' hall, 2 star terraces (all standing), bell foundry, sutra hall, chant hall, 2 bell houses | 9 | Jing Yuan's keepers | strike the bell, chant, divination | Outer |
| Monks' inner court | 7 cell houses, scripture pavilion, refectory, 2 quiet houses, garden house | 12 | full monks | library, sitting | Inner |
| Abbot's court | abbot's hall, 2 elders' houses, treasury, ancestors' hall | 5 | Kong Jue | rank trial | Core |
| Thunder Terrace, the highest | rod terrace, shelter, watch house | 3 | one monk in storms | sit through a storm | Core |

- **Look:** grey stone, dark iron, snow, bells everywhere. The day goes by the bell.
- **It alone has:** the stair (Mo Gang says nine hundred steps: count the built ones, make it true), the cold pool, the rods.
- **Its own activities:** run the stair (new, timed, no pay); ring the bell (approved 12-22, no reward, already in `Wonders.cs`); body tempering in the Iron Hall (engine: body road); sit under lightning (engine: tribulation and body road; new place); a day kept by the bell (owner's own plan line, `docs/STEAM-UNITY-PLAN.md`).
- **People:** shown 110; stated 600.
- **Restricted:** Thunder Terrace, the ancestors' hall.
- **Secrets:** the Bell Under the Ice (exists, hidden); a cell whose monk has not spoken in thirty years.
- **Models:** reuse bellTemple, bellHall, starTerrace. New: cell house, weight house, rod terrace, bell foundry.
- **Rivals:** its four rivals have no place to stand: put them in the Iron Hall and bell quarter.

## Nine Star Formation Pavilion

**Now:** pavilion, star terrace, hall on a mound 46 m across, on the road out of Lantern Rest.

**Proposed: 56** (established). "No army has ever found it": it should be small, secret and strange, never the valley's great sect.

**Ground:** the terraces round 2710 W 2316 N are tight (49% gentle), so keep the head there and put the rest in the north bowl, 2330 to 1700 W, 2820 to 3330 N (88% gentle, no marks). The road from Lantern Rest already ends there, at 2230 W 3180 N.

| District | Buildings | Count | Who lives there | What the player does | Rank |
|---|---|---|---|---|---|
| Hidden gate, north bowl | 3 false gates, 1 true gate, gate house | 5 | a gatekeeper who is not there | find the true gate | anyone |
| Pavilion terraces | pavilion, star terrace, hall (standing), star tower, instrument house, chart hall, 2 side pavilions | 8 | Lin Shou's readers | divination, formations | Outer |
| Disciples' court | 10 dormitories, refectory, kitchen, bath, mission hall, lecture hall, 2 stores | 17 | servants, outer disciples | missions | Servant |
| Seventy Gates garden | 6 pavilions, gardener's house, tool house, heart pavilion | 9 | Hua Mian | walk the maze | Outer; heart Core |
| Array works | flag workshop, disc foundry, puppet workshop, 2 test grounds, store, 2 craftsmen's houses | 8 | Cheng Yuanzhi, Luo Jiyuan | formations, puppetry | Inner |
| Library court | scripture pavilion, archive, 3 inner houses, quiet house | 6 | inner disciples | library | Inner |
| The Master's court | her tower, 2 elders' houses | 3 | Xuan Ji, not out in a century | rank trial | Core |

- **Look:** pale stone, bronze spheres, lines cut in every floor; buildings turned to the stars, not to the street.
- **It alone has:** false gates, the maze, floors that are arrays.
- **Its own activities:** the maze that changes by the day (new); setting flags in the right order (engine: `formations.ts`; new scene); reading the sky at night (divination, works today); the Circle's thirteenth stone (story chain already written in `QUESTS.md`).
- **People:** shown 90; stated 500.
- **Restricted:** heart of the garden, archive, the Master's tower.
- **Secrets:** one false gate is not false on one night of the year.
- **Models:** reuse starTerrace, starHall, soulPavilion. New: false gate, hedge maze set, star tower.

## Blood Moon Palace

**Now:** a hall, six towers and the oath stage, on planks over black water.

**Proposed: 74** (major). Feared, rich, and on hard ground.

**Ground:** 3000 to 2150 W, 3000 to 3650 S: dead flat at water level, only 39% dry. All of it stands on piles. If more is wanted: west to 3700 W (one empty square, the nearest gap centre is 3440 W 3472 S).

| District | Buildings | Count | Who lives there | What the player does | Rank |
|---|---|---|---|---|---|
| Gate over the water | gate, 2 causeway houses, 2 guard towers, guest hall, ferry house, captives' dock | 8 | guards, ferrymen | join (karma), be refused | anyone |
| Palace island | hall, 6 towers, oath stage (standing), 2 side halls | 10 | the palace guard | take the oath | Outer |
| Outer quarter, on piles | 14 dormitories, refectory, kitchen, bath, mission hall, lecture hall, 3 stores | 22 | servants, outer disciples | missions, thefts, debts | Servant |
| Crimson Pool | pool house, 3 bath cells, blood workshop, 2 keepers' houses, shrine | 8 | Hong Lingxi's disciples | blood arts, body road | Inner |
| Soul Tower | tower, 2 lantern halls, binding workshop, 2 warders' houses | 6 | Zhao Yin's warders | soul arts | Inner; top Elder |
| Duel ground | stage, 2 stands, weapon house, infirmary | 5 | champions | tournaments, duels | Outer |
| Inner court | 6 houses, scripture pavilion, 2 quiet houses, refectory | 10 | inner disciples | library | Inner |
| Ye Wushuang's court | residence, 2 elders' houses, treasury, ancestors' shrine | 5 | the head | rank trial | Core |

- **Look:** black lacquer, red lamps, still water that doubles everything.
- **It alone has:** the oath stage, the Crimson Pool, the Soul Tower. The elders speak of the last two; neither exists in the world yet.
- **Its own activities:** swear on the oath stage (new; the Oath Willow already ties oath-breakers' names); duels (tournaments); the Black Water hunt (exists nearby); free a lantern, or do not (new, karma).
- **People:** shown 120; stated 1,200, and prisoners.
- **Restricted:** top of the Soul Tower, the captives' dock.
- **Secrets:** a lantern with a name that is also cut on the Weeping Stele in Soul Valley.
- **Models:** reuse bloodHall, bloodTower, stilt houses. New: pool house, Soul Tower, causeway house.
- **Owner's rule kept:** no mine or cave here (decision 14). Rooms in the halls: yes (12-22, reversing 12-19).

## Valley of Wailing Souls

### The key question

In the game this name is a **land**, not a sect. The sect in it is the Nine Star Formation Pavilion, with three buildings. So the owner's picture (a great soul sect with too few buildings) does not match anything that exists.

But the lore leaves the place open. `src/data/combat.ts` line 1251 says: *"A valley where a sect was massacred. Its dead never left."* I found that sect named nowhere in the game's data or the handover papers. A soul sect here would answer a question the game already asks.

| | (a) A great soul sect as a place, not joinable at first | (b) A seventh joinable sect | (c) Nine Star carries it |
|---|---|---|---|
| Player gets | a full sect to walk, work and learn in, as a guest | the same, with ranks and a rival set | a bigger Nine Star |
| Engine | none to stand it up; small additions for each new activity | new entries in `sects.ts`, `sectElders.ts`, `rivals.ts`, `sectGear.ts`, `sectWar.ts`, `supremeArts.ts`, `treasures.ts`, `lineage.ts`; one land has one holder in `map.ts` | none |
| Saves | none | sect regard in saves must take a seventh sect: likely a new save version and migration | none |
| Website | nothing | sect page, diplomacy, war week and talk all speak of "the old six"; three elders' portraits (owner's art) | nothing |
| Balance | none | the soul arts' shelf and rank bonus need balance runs | none |
| Harm | two sects in one land must be explained | dilutes Blood Moon, which owns soul arts today | ruins "no army has ever found it" |

**Recommendation: (a), built so that (b) can follow.** Leave ranks out until the shared sect bridge works for the six sects that already have ranks. Then ask again.

Things to say aloud:
- The data says of the valley: "Nobody lives in it" (`map.ts`) and gives it no market on purpose (`settlements.ts`). The Steam world already has Lantern Rest and three hamlets there. A great sect goes further. Its answer in the story of the place: outsiders do not know. The map and the website would keep their words until the owner changes them.
- It is 168 buildings that must be found first. The map should show mist there, then the sect once you have been.
- Decision 16 (12-19) left out new written lore that could compete with the main story. The history below names nobody guilty, on purpose. **The owner must read it before any of it enters the game.**

### The Returning Lamp Soul Sect

Name: no clash found in `src/data`. (Spare: Wailing Valley Soul Sect, plainer and closer to the owner's words.) It fits what stands there: Lantern Rest "keeps the lamps on the road", Lampfold, "the last lamp before the snow".

**In one line:** they bring the dead home, one name and one lamp at a time.

**History (proposed)**
- An age ago a sect of the soul arts held this valley. In one night it was killed. Nobody alive says by whom; the Lamp says only "we have not finished asking".
- A few disciples were away on the road. They came back to a valley where the qi ran backwards and the dead walked. They lit one lamp for the first name they could remember.
- They have carved names ever since. The Weeping Stele is theirs. It is not done.
- Nine Star came later to study the backward qi. The two made a bargain: Nine Star's mist hides the Lamp's valley, and the Lamp keeps the dead off Nine Star's doors.
- Against Blood Moon they hold an old anger: Blood Moon keeps souls in lanterns as goods. The Lamp lights lanterns so that souls can leave.
- Alignment: neutral, leaning kind, not soft. Some of its own think the dead should be used, not freed.

**Where.** Two separate looks at the ground chose the same basin. Heights are the rough ones. The basin west of the ruined yamen, **3980 to 3180 W, 1700 to 2880 N**. The floor is level at 55 m; the core, 3850 to 3250 W by 2400 to 2760 N, is 89% gentle and has **no map mark**. Stone needles stand to the north, west and south. **The east side is open floor** between 2400 and 2700 N: a wall, the gate line or the mist has to close it. The highest near point is a needle at 3325 W 2825 N, 185 m, 130 m over the floor. A knoll 15 m high stands in the middle, at 3550 W 2560 N. The Soul-Calming Orchid's kept place (3458 W 2445 N) lies inside and stays. The rough heights are 16 m apart: the fine ground must be measured before building.

**Entrance and silhouette.** The road leaves the Nine Star path at 2800 W 2160 N, passes the ruined yamen (3150 W 2150 N) and goes in between two needles near 3230 W 2215 N (a tight gap: measure it first). Unlit lamps line it; they light as you walk, and go dark behind you. You hear the wailing stop. Then the basin opens: a ring of black needles with lit windows in them, chains between, and on the knoll one tall hall with a lamp in its roof that never goes out. From far off: a glow in the mist where no town is marked.

**Districts: 168 buildings** (supreme on the owner's scale, because it is the one place the owner named, and the basin holds it).

| District | Where | Buildings | Count | Who lives there | What the player does | Opens at |
|---|---|---|---|---|---|---|
| 1. Lamp Road and gate | 3200 W 2200 N | gate, 2 gatehouses, guest hall, mourners' inn, tea house, lamp-oil shop, stable, 4 porters' houses, registry, shrine | 14 | porters, mourners, a registrar | give a name to be looked for; rest; ask | anyone |
| 2. Outer court | 3700 to 3250 W, 2225 to 2400 N | 18 dormitories, refectory, 2 kitchens, bath, washhouse, mission hall, lecture hall, outer treasury, infirmary, drill hall, discipline office, 4 stores, well house | 34 | servants, young lampbearers | errands, lectures, have the soul steadied | guest |
| 3. Court of Names, on the knoll | 3550 W 2560 N | Hall of Names, 4 lamp galleries, bell house, copyists' hall, 2 side shrines | 9 | copyists, the bell ringer | read names, light a lamp, sit | guest |
| 4. Inner court | 3850 to 3650 W, 2400 to 2650 N | 14 houses, soul lecture hall, dream hall, 6 quiet cells, scripture pavilion, desk hall, bath, refectory | 26 | inner disciples | library, soul sitting | Core Formation, or later the rank Inner |
| 5. Craft quarter | 3400 to 3250 W, 2450 to 2600 N | incense house, lamp foundry, paper and talisman house, puppet workshop, enchanting house, 4 drying sheds, 5 craftsmen's houses, store | 15 | incense makers, lampwrights | five crafts at benches | guest |
| 6. Orchid terraces | 3925 to 3550 W, 1700 to 1870 N | steward's house, 4 shade houses, 4 field huts, 6 farmhouses, mill, granary | 17 | farmers, families | gather orchids, farm | anyone |
| 7. Trial ground | 3650 to 3475 W, 2650 to 2800 N | ring pavilion, mirror hall, 4 trial cells, stand, infirmary | 8 | wardens | duels, soul trials | Core Formation |
| 8. Needle court | on the needles, chain bridges between | 7 elders' houses, 3 guard houses, 4 lookout pavilions, meeting hall, bell tower | 16 | elders | climb, look out, be taught | Nascent Soul |
| 9. Head's court | foot of the great needle, 3400 W 2760 N | council hall, residence, founder's shrine, treasury, 2 audience pavilions, guard house | 7 | the head | audience | Nascent Soul, by summons |
| 10. Quiet ward | 3775 to 3550 W, 2820 to 2880 N | 3 sealed halls, 3 keepers' houses, 4 ward towers | 10 | six keepers, and what they keep | carry food to the door; later, go in | Spirit Severing |
| 11. The old ground | 3700 to 3475 W, 1950 to 2150 N | 8 ruined halls, 3 shrines, a keeper's hut | 12 | one old woman | search, read, meet the dead at night | anyone by day |

14 + 34 + 9 + 26 + 15 + 17 + 8 + 16 + 7 + 10 + 12 = **168**.

**The underground: the Lamp Well.** Under the Hall of Names a stair goes down round a shaft with a lamp in each niche, three rings deep: the named, the half-named, the unnamed. At the bottom is a door the Lamp guards from this side: the back of the Tomb of the Ghost King, a dungeon the game already puts "beneath the Valley". This is a cave, not a mine, but on 12-22 the owner said no mines beyond the approved places. **Ask before drawing it.** Without it the lamp galleries hold the niches above ground and nothing else changes.

**Restricted places**

| Place | Who stops you | How it opens |
|---|---|---|
| Needle court | a guard at each chain bridge | Nascent Soul, or an elder's word |
| Quiet ward | wards that hum; a keeper who says no | Spirit Severing, after the food errand seven times |
| Third ring of the Lamp Well | the bell ringer | after you have brought home ten names |
| Treasury | the discipline office | only if option (b) is ever built |

**A day in the life**

| Hour | What happens |
|---|---|
| 4 | the night walkers come home with their lamps; the registrar writes what they found |
| 6 | the small bell; sweeping; the names read aloud from the hall steps |
| 8 | lecture in the outer court; incense smoke starts |
| 10 to 15 | crafts, fields, copying, drill |
| 16 | mourners are led up from the gate to light a lamp |
| 18 | supper in silence, then talk |
| 20 | every lamp in the galleries is filled; the great lamp is turned |
| 22 | the large bell; the night walkers leave, one lamp each, no voices |
| midnight | the wailing comes to the edge of the basin and stops there |

**Activities.** The soul road and dungeons are in the engine but **not in the Steam bridge** today (I found neither in `src/steam/engine.ts`). "Bridge" below means that link must be made.

| # | Activity | Where | Rests on |
|---|---|---|---|
| 1 | Sit for soul force, plain or deep | lamp galleries, quiet cells | soul road, `sitForce`, `setSoulDeep`; bridge |
| 2 | Stand a soul trial | trial cells | `attemptSoulTrial`; bridge |
| 3 | Light Soul-Calming Incense | any gallery | `lightIncense`; bridge |
| 4 | Have a shaken or torn soul mended | infirmary | `steadySoul`, `mendSoul`; bridge |
| 5 | Brew the incense and refine Soul Essence | incense house | alchemy recipes that exist; craft benches work on Steam |
| 6 | Talismans, forging, enchanting, puppetry | craft quarter | existing crafts; new benches |
| 7 | Gather orchids | terraces, 3458 W 2445 N | existing gathering place |
| 8 | Hunt the violent dead for Soul Essence | old ground, road | existing hunts of the valley |
| 9 | Go down to the Ghost King | Lamp Well door | existing dungeon; bridge |
| 10 | Send the soul out to scout | lookout pavilions | `scoutWithSoul`; bridge |
| 11 | Read the names, the Stele and the sect's books | Hall of Names, library | verb `read`, approved 12-19; the texts need the owner's yes |
| 12 | Ring the evening bell | bell house | verb `ring`, approved, no pay |
| 13 | Duel in the ring | trial ground | tournament and duel code; bridge |
| 14 | Errands from the mission hall | outer court | **new** for a sect you have not joined |
| 15 | Night walk: follow a lost soul with a lamp and lead it to the hall without speaking | valley roads | **new**; the heart of the place |
| 16 | Find a name: match a relic from the wild to a missing line on the Stele | whole valley | **new**, on the existing search |
| 17 | Face yourself in the mirror hall | trial ground | **new** scene on the duel code |

Pay stays as the engine pays today. New activities give a line in the book, regard and access, not faster growth, until a balance run says otherwise.

**People** (names checked, no clash). Shown 220; stated 3,000 living.

| Who | Part | One thing about them |
|---|---|---|
| Shen Gui | head, "the Last Lamp" | knows every name on the Stele and will not say how many are missing |
| Mu Shiyin | elder of the copyists | has carved one name wrong and is looking for which |
| Tao Yexing | elder of the night walkers | thinks the strongest dead should be made to serve |
| He Anran | incense master | cannot smell |
| Su Wan | registrar at the gate | asks your name twice |
| Ji Hanshuang | keeper of the quiet ward | speaks through the door to her own teacher |
| the old woman of the ruins | nobody's elder | leaves out two bowls |

New faces need portraits (owner) and either existing bodies or the owner's yes on new ones (decision 6).

**Secrets**
- One gallery lamp burns with no name under it.
- The quiet ward's third hall is sealed from the inside.
- A row of dormitory beds is made every evening for disciples dead an age.
- Mu Shiyin's wrong name can be found; it is on the Stone of the Last Word too.
- From the great needle, at midnight, all the lamps of the valley make one written character.

**Sound and light.** Outside, the wailing (one looped sound is already planned for the Stele). Inside, none: wind in chains, small bells, a broom. That quiet is the reward for finding it. Light: violet haze and dark slate from the land's own colours, against warm lamps, the warmest light in the valley. Lamps by the hundred must be glow, not real lights, or the frame time will suffer.

**What opens when**

| You are | Opens |
|---|---|
| any realm | gate, farms, ruins by day, Court of Names |
| Foundation | errands, craft benches, the Ghost King's door (his tomb is Foundation) |
| Core Formation (the soul road opens here) | inner court, sitting, soul trials |
| Nascent Soul | needle court, scouting by soul, audience |
| Spirit Severing | quiet ward |
| Body Integration (when the soul reaches Soul Lamp) | the great lamp may be turned by your hand |

The valley itself asks Core Formation (`realmReq` 3) and has danger 4. Whether Steam holds weaker players out: not established.

**Stages**

| Stage | What | Buildings | Running total |
|---|---|---|---|
| 1 | gate, outer court, Court of Names: a place worth finding | 14 + 34 + 9 | 57 |
| 2 | craft quarter, terraces, trial ground: things to do | 15 + 17 + 8 | 97 |
| 3 | inner court and the soul road's bridge | 26 | 123 |
| 4 | needles, head's court | 16 + 7 | 146 |
| 5 | quiet ward, old ground, Lamp Well if allowed | 10 + 12 | 168 |

**Models.** Reuse: sectDorm, sectHall, sectHallSide, sectPavilion, scriptureTower, trialRing, artifactForge, starTerrace, soulPavilion, soulGate, weepingStele, ruinHall, ruinHut, the valley's house kit (ash plaster, black timber, violet slate). New: Hall of Names with the roof lamp, lamp gallery with niches, chain bridge, needle house, ward tower, mirror hall, incense house, road lamp that lights, shade house. The sect builder now builds only Azure: it must learn to take a plan for any sect. That one piece of work serves all seven.

## Smaller sects, clans and other orders

Names were checked against `src/data`; none is used. All are places and people first, none joinable. **The land words are rough; ground is not measured except where a gap is named.** Positions with figures are gap centres from `gaps.txt`. Descriptions are new lore and need the owner's yes.

| # | Order | Kind | Land and place | Size | In one line | Only it offers | Game system |
|---|---|---|---|---|---|---|---|
| 1 | Straw Raft Society | wanderers' association | Azure Foothills, inside Cloudrest | 6 | cultivators with no sect who share news | a board of rumours from every land | wanderers, sect-free errands (new) |
| 2 | Long Bench Academy | academy | Azure Foothills, east of the road near 1840 E 656 N | 18 | examinations for clerks who will never fly | written trials, a public library | `read`, study |
| 3 | White Reed Healers | medicine | Willowmere, north-west near 3056 W 208 S | 10 | treat anyone, ask nothing, remember everyone | curing injuries before their time | injuries, alchemy |
| 4 | Barley Bell Temple | Buddhist | Willowmere, between Millrace and Paddyford | 12 | monks who farm | karma worked off in the fields | karma, farming |
| 5 | Cold Kiln Brotherhood | artifact refining | Red Dust, south of Kilnrow | 9 | refiners who never heat a blade twice | remaking a broken piece | forging, refinement |
| 6 | Two Scales Trading House | merchant family | Red Dust, Caravan Rest, with a desk in Cloudrest | 8 | one scale for goods, one for promises | contracts to carry goods between lands | trading, caravans |
| 7 | Winter Seal Hermitage | ice | Frostpeak, far west near 592 E 2768 N | 11 | each member is asleep half the year | seclusion in ice | seclusion |
| 8 | Crooked Pine Hermits | mountain hermits | Kunlun, high south slope near 5200 E 944 N | 5 huts | seven hermits who do not get on | a different lesson from each | elders' lines, study |
| 9 | Stone Ox Hall | body | Kunlun, near Hornfold | 14 | porters who became fighters | carrying trials up the mountain | body road |
| 10 | Storm Kite Lineage | lightning | Cloudpiercer, north-east near 10576 E 2576 N | 10 | fly kites into storms to learn thunder | charged thread and thunder iron | weather, forging |
| 11 | Plain Cloud Hall | Daoist | Cloudpiercer, above Pinegate | 13 | does as little as it can, well | talking over a Dao you are stuck on | Dao insight |
| 12 | Broken Oar Covenant | ocean | Leviathan Coast, north point near 10960 E 2384 N | 12 | crews who lost a ship to the same beast | sea hunts with a crew | hunts, fishing |
| 13 | Blue Thread Divers. **Left out:** joined with the House of the Quiet Oar, on the same islet | ocean, women's lineage | Thousand Isles, the west islet near 8272 E 1552 S | 7 | tie a thread to the shore and go down | breath-holding dives | fishing, treasure finds |
| 14 | Red Ladle School | fire | Ember Wastes, high shelf near 5680 E 1264 S | 9 | cooks and fire cultivators; they say it is one craft | flame control by cooking | cuisine, alchemy |
| 15 | The Well-Keepers. **Left out:** the Red Awning People of the same land do this work | desert tribe | Mirage Sands, west near 4528 E 3184 S | 15 tents | own no land, only the wells | guiding across sand, hidden wells | travel, exploration |
| 16 | Amber Leech School. **Left out:** its ground stays wild; the Leech Doctors and the Ninth Jar House do this | poison | Venom Jungle, west near 1936 E 5296 S | 12 | cure with poison, for a price | building up resistance | poison, resistance |
| 17 | Long Rope Clans | forest climbers | Southern Wilds, trees round Cordhaven | 16 | a village that never touches the ground | rope ways and climbing | gathering, woodcutting |
| 18 | Broken Halberd Watch. **Left out:** the Order of the Level Grave does this, better | oath-bound soldiers | Fallen Battlefield, north near 1360 E 2704 S | 11 | still guard a war that ended | old weapon forms, burying the fallen | techniques, karma |
| 19 | Vermilion Ink Shrine | talisman | Ghostlight Fens, near Paleford | 8 | every wall is a written charm | writing at night by ghost light | talismans, calligraphy |
| 20 | Sunken Drum Cult | demonic, small | Ghostlight Fens, far south-west near 2192 W 6256 S | 9, half under water | beat a drum the drowned can hear | bargains that cost karma | karma, hunts |
| 21 | Nightwater Family | hidden clan | Soul Valley, in the violet gorge below Gorgehead | 6, in the rock face | nine generations, one door, no visitors | a marriage or debt that lets you in | clan, relations |
| 22 | Paper Knife House | assassins | Blackwind Marsh, above a shop in Eelgrass | 3 | you never meet the same one twice | removing a price from your head | karma, rivals |

Twenty-two were drawn; 18 stay after they were laid beside the land chapters. Their caves, if any, are natural hollows above ground; none asks for a mine.

## Ranks and doors

The ranks exist (`src/data/sects.ts`). No door in the world has a lock today: a guard who speaks and stands in the way is enough and suits a sect better.

| Rank (contribution, realm asked) | Opens in every sect |
|---|---|
| Guest, no rank | gate, guest hall, market, inn, shrines, open courts |
| Servant (0) | outer court, refectory, mission board, daily tournament, library floors 1 and 2 |
| Outer Disciple (200) | own bed in a dormitory, craft halls, drill, library floors 3 and 4 |
| Inner Disciple (1,000, Qi Refining) | inner court, weekly tournament, floors 5 and 6, the sect's special ground |
| Core Disciple (5,000, Foundation) | head's hall, inner treasury shelf, monthly tournament, floors 7 and 8, quiet houses |
| Elder (25,000, Core Formation) | own house, ninth floor, sealed vaults, flight over the peaks |
| Grand Elder (120,000, Nascent Soul) | the council table (the trial for this rank and above is against the head) |
| Supreme Elder (350,000, Body Integration) | the founder's shrine and its inheritance (engine: 150,000 contribution) |
| Sect Protector (750,000, index 10) | keeper of the restricted ground: you let others in |
| Sect Ancestor (1,300,000, index 13) | your own tablet or statue in the ancestors' hall |

Library floors, tournaments, treasury and inheritance follow the engine's own rules (`pavilionRankRequired`, `TOURNAMENTS`). The rest is proposed.

## Order of work, and earlier answers that touch it

1. The shared sect bridge at Azure, where the rooms already stand.
2. Teach the sect builder to take a plan for any sect, with disciples.
3. Hundred Pills, then Blood Moon or Myriad Beast.
4. The soul sect's stage 1, if the owner says yes to option (a).

| Earlier answer | What it means here |
|---|---|
| `STEAM-UNITY-PLAN.md`: which halls each sect has "is to be drawn up and approved per sect" | this paper is that draft; each sect needs its own yes |
| 12-22: insides for every building, larger ones with hallways | the counts above are heavy: about 510 new buildings (340 without the soul sect), many with rooms. A few plans per sect must be shared |
| 12-19 (14) and 12-22: no new mines | Lamp Well and Gu Caves are new questions |
| 12-19 (16): no new lore that competes with the main story | every history and book here waits for the owner |
| 12-19 (6): new people and creatures are the owner's to make or order | sect crowds use the disciples that exist |
| `STEAM-WORLD-MASTERPLAN.md`, "Room to grow"; own sects for players | the valley's south plain, the Azure lowlands and the south-west gaps are left free here |

## Not established

- Whether any of the rooms built on 12-23 and 12-24 can be walked into; no check has run on them.
- Fine slope at any of the sites (rough heights only, 16 m apart).
- Frame time with 60 to 170 more buildings in a seat. Azure's is fine (about 4.3 ms at its gate) and is the only measure.
- Whether the Steam game keeps a weak player out of a land.
- The stated numbers of people are proposals; the game gives none.
