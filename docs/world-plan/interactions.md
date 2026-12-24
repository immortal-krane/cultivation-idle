# What a Steam player can do, and what the owner wants them to do

Written 2026-12-24 by reading the code and the records. Nothing was run, played, built or changed. Save version 170.

**How to read it.** "By record" names a test record that says it worked in a packed game. "In code only" means the code is there and no record of it in play was found. "Built" or "can be entered" says nothing about whether it does anything. "Not established" means I could not find out.
The newest records win: `TEST-RESULTS.md`, `KNOWN-ISSUES.md` and `SESSION-HANDOVER.md` in `unity/out/handover/world-overhaul/` (2026-12-22 and 23). `INTERACTIONS.md` and `FEATURE-INVENTORY.md` there are from 2026-12-18; where only they say a thing, the date is given.

**The short of it**
- The world is built and nearly every building can be entered. What is missing is something to do once inside.
- The website's engine runs whole inside the Steam game. It already holds shops, sales, teahouses, rumours, request boards, auctions, sects, missions, scriptures, exams, masters, doctors and seclusion. **None of these has a door on Steam** (`src/steam/*.ts` calls none of them).
- So the cheapest large gain is not new systems. It is a small door in `src/steam/` for each one, one shared page to show it, and a person or object in a room that already exists.
- Books are the one thing the owner wants that has no system at all.

---

## Where an earlier owner answer goes the other way

| Idea in this file | Earlier answer | What to do |
| --- | --- | --- |
| An old travel journal that leads to a place (journey B) | 2026-12-19, item 16: leave the traveller's journal chain out, as it could compete with the main story | Ask again before writing one. Single travel notes made from landmark texts already in the game are a smaller question |
| Side stories that pay, or are kept in the save | Approved as moments that pay nothing (items 7, 8, 15; Bell of Frostpeak: "no reward") | Keep them so. Paid work goes through boards and missions, which the engine already limits |
| New mines | Item 14 and the yes to caves and crafts: no mines beyond the places already named | No new mines |
| Rooms behind the ice cave and the tomb | 2026-12-22: "not yet" | Leave them |
| New lore and new lines | Short lines for existing people: yes. Each side story is agreed first | Books are new writing: ask once, with the first ten in hand |
| Which halls each sect has | `docs/STEAM-UNITY-PLAN.md`: to be drawn up and approved for each sect | Part 3 is a proposal for that approval |
| A place that pays more on Steam, or in a paid land | `docs/STEAM-UNITY-PLAN.md`: the same week gives the same progress on web, free Steam and paid Steam; a paid place's extra is looks only | Every door below uses the website's own rule and price, never a second payout |
| **The two plans disagree** | `docs/STEAM-MULTIPLAYER-PLAN.md`, part 10, no. 4: "Reserve permanent access, exclusive rewards and exclusive progression for owners". That is against the line above | The owner must say which holds |
| Betting stones | `STEAM-UNITY-PLAN.md`: betting Spirit Stones stays undecided | No gambling house until answered |
| Trade between players | Multiplayer plan: no unrestricted trading, only limited daily gifts | Keep every shop between player and game |
| Flying to distant places | Multiplayer plan, part 10, no. 5: flight is earned. Today F flies free, for looking round | Do not design a place that only flight reaches until flight is earned |
| Correcting website texts | 2026-12-23: the wrong hints are corrected on Steam only | Book texts that need a correction are corrected on Steam only too |

---

## What a Steam player can do today

**How the game runs.** `unity/README.md` lines 10 and 136 say there is no idle simulation. That is out of date. `Assets/Scripts/Game/EngineHost.cs` runs the website's engine on its own thread, ten times a second, and catches up time away. `src/steam/engine.ts` is the only door between the two.

| Action | Where | Script | Reaches the engine | State |
| --- | --- | --- | --- | --- |
| Make a cultivator (name, race, manual, path, root test) | Start | `Cultivation.cs`, `engine.ts` | Yes | In code; tests `src/steam/engine.test.ts` |
| Cultivate | Card (Tab), or on a seat | `Cultivation.cs`, `Acts.cs`, `places.ts` | Yes | By record (seats and caves: `TEST-RESULTS.md`, "under the ground 28") |
| Contemplate a Dao, break through a Dao | Card | `dao.ts` | Yes | In code; tests |
| Break through a stage or realm, with pills and the storm's odds | Card | `breakthrough.ts` | Yes | In code; tests |
| Gather herbs, ore, wood; fish | About 440 marked places (2026-12-18), more since | `Acts.cs`, `GatherNode.cs`, `HandWork.cs`, `places.ts` | Yes | By record |
| Farm | Your own beds in Azure Foothills only | `Fields.cs`, `placeFarm.ts` | Yes | In code; tests |
| Alchemy, forging, beast yard, divination, puppets | Open-air places in Azure; some of them also in Ember, Venom, Soul, Frostpeak (new 2026-12-23) | `Acts.cs` `Stations` | Yes | By record: "Crafts 10 PASS", A5 |
| Cooking | Stoves in inns and the teahouse, the sect's dining hall | `Acts.cs` `Workplace` | Yes | By record |
| Talismans, formations, glyphs | Desks in Azure sect halls; the Nine Star map table | `Acts.cs` `Workplace` | Yes | By record |
| Use what you made (pill, dish, tool, gear, talisman, glyph, array) | On the craft page only | `placeExtras.ts` | Yes | In code. **There is no bag page**: loot and finds cannot be looked through, used or worn elsewhere |
| Enter buildings | 4,382 of 4,523 counted 2026-12-22, landmarks since. By themselves, no knocking, no locks | `Doorway.cs`, `RoomPlan` | No | By record for Red Dust (B1). Five lands' new insides (B2) are **packed and not checked** |
| Sit, lie down, meditate indoors | Rooms | `RoomPlan`, `Acts.cs` | Meditating does | Sleep gives nothing |
| Speak to people | Wanderers, elders, some rivals, townsfolk | `Folk.cs`, `folk.ts` | Yes | By record ("Named people 100 PASS", B1) |
| Befriend a wanderer: spend time, give a gift | 16 wanderers | `folk.ts` | Yes | In code; tests |
| The day's traveller, with choices | A road | `folk.ts` | Yes: the website's opportunities | In code; tests |
| Buy anything, sell anything | Nowhere | none | No | **Missing** |
| Tea, meals, rumours, request board | Nowhere | none | No | **Missing** |
| Auction, travelling merchants, stone cutting | Nowhere | none | No | **Missing**. An auction already bid on in a website save settles in the engine, unseen |
| Join a sect, take a mission, promotion, scriptures, treasury, tournament | Nowhere | none | No | **Missing**. A member's save keeps the stipend running, unseen |
| Learn a manual or an art, choose arts for a fight | Nowhere | none | No | **Missing**. The four arts used are what the save already holds |
| Hunt, lords of the ground, land terrors | 32 grounds, 16 lairs | `Hunts.cs`, `Herd.cs`, `hunts.ts`, `terror.ts` | Yes | By record (hunts 24 PASS; den 10; a full terror fight proven for Greymane only) |
| Find landmarks, secrets, hidden places | 48, 48 and 16 | `Folk.cs`, `folk.ts` | Yes, once each | By record |
| Side stories | About 70, in all lands. Two run on from land to land (the bells; the ledger and the debt), in since 2026-12-23 | `Stories.cs`, `Stories.Book.cs` | No. Nothing paid, nothing saved | By record: 96 PASS in five lands, A5 |
| Weather, danger, small life | Everywhere | `Weather.cs`, `Crowd.cs`, `Birds.cs`, `Wonders.cs` | Weather yes | By record: people run from rain and danger, 10 PASS |
| Map, compass, travel | M | `MapScreen.cs`, `travel.ts` | Yes | By record (map 16 PASS). The compass goal is lost on restart |
| Ferries, mounts, flying | Piers; a mount left near you; F | `Ferry.cs`, `Mount.cs`, `SwordFlight.cs` | No | Boats and flight by record. The mount: in code, no record found in the newest results. Flying is a builder's tool |
| Home | Nowhere in the streamed world | `Abode.cs` (old town scene) | No | **Missing**. A draft exists: `prep/home-and-sound/home-1-engine.patch`, `home-2-unity.patch`, not applied |
| Quests page | Nowhere | none | No | **Missing**. Nothing tells a player what they have begun |
| Save | By itself: each minute, on a find, on leaving | `SaveKeeper.cs` | Yes | By record ("Older saves 9 PASS"). A folder on this PC; accounts are not built |
| Time away | On opening | `EngineHost.cs`, `Cultivation.Away` | Yes, 24 hours at most | In code; engine tests |
| Controller | Everything above | `Controls.cs` | n/a | In code. **No record of anyone playing with one**: not established. Pad buttons cannot be changed |

**How work is repeated and carried on**

| Question | Answer |
| --- | --- |
| Repeat | Work goes on by itself until the materials run out, then you rest. No "make ten" |
| Queue | The engine has a full queue (`src/engine/systems/activityQueue.ts`). A queue made on the website would run. Steam cannot see, add to or change it |
| Offline | What you were doing goes on for up to 24 hours. If you walked away from the work and began nothing else, the save says "meditate" |
| Two at once | One main activity at a time. Farm plots, eggs, puppets and arrays run beside it |
| Underground | Saves are made at the cave's mouth. No talk there |

---

## Building types

Rule for the columns. **Stands**: a building or place of that trade is in the world, not just a house it could be. **Room**: that building can be entered. **Works**: it gives the player something through the engine. **In save**: what must be remembered; "nothing new" means the save has it already.

Two facts shape the whole table:
- **Shop rooms already have a trade.** Every shop is dressed for cloth, herbs, pottery or mixed goods (`art/blender/steamkit/rooms.py`, lines 537 to 544). Stalls have twelve: produce, spices, jade, pottery, fabric, herbs, tea, talismans, fish, weapons, lanterns, steamed food (`market.py`, line 550 on). Keepers stand in them. So a herb shop needs no new model to become a pharmacy.
- **The engine has one market a land**, in 14 of the 16 lands (`src/data/settlements.ts`). Soul Valley (Lantern Rest) and the Fallen Battlefield (Banner's Rest) have towns with shops on Steam and **no market in the engine**, by a written choice. Several shops in one town must therefore be different shelves of one market.

| Type | Stands | Room | Works | Engine system (file) | Through a person | Alone | Needs | In save | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Pharmacy | Partly: herb shops and herb stalls in most towns | Yes | No | Market shelves (`systems/settlement.ts`), doctor (`aroundFights.ts` `seeDoctor`) | Keeper: buy, sell, ask where a herb grows | Look at the herb drawers | Coin | Nothing new | **Connect.** First wave. Herbs, healing pills and the doctor in one room |
| Alchemy shop | No | No | No | The same market, pills | Keeper | No | Coin | Nothing new | **Connect** as the pharmacy's second shelf. Not its own building, or two shops sell the same pills |
| Blacksmith | Partly: smelters in Ember, workshop rows in the cities, the Artifact Peak forge | Partly: the workshops, not the smelters | Partly: forging outdoors at two places | Forging (`skills.ts`, 479 recipes), market gear | Smith: buy, sell, talk of ore | Forge it yourself | Forging level, coin | Nothing new | **Connect.** One smithy in each town with a market, with an anvil inside |
| Armour workshop | No | No | No | Forging | Smith | At the same anvil | As above | Nothing new | **Extend** the smithy's shelf |
| Artifact shop | No | No | No | Treasures (`treasures.ts`), forging | No | No | High realm | Nothing new | **Not worth it.** The market's own rule keeps high goods off shelves; the auction is their shop |
| Talisman shop | Partly: talisman stalls | No | No | Talismans, 101 recipes; market | Stall keeper | Desk in the sect | Coin or level | Nothing new | **Connect** the stall |
| Formation shop | No | No | No | Formations, 37 recipes | At the auction or union | Array desk | Level | Nothing new | **Not worth it** alone. A shelf of the crafts union |
| General store | Yes: shops of mixed goods in most towns | Yes | No | Market | Keeper | No | Coin | Nothing new | **Connect.** First wave: the first counter to build. Also buys junk |
| Bookshop | No | No | No | None for books. Scrolls and manuals exist as items (426) | Scholar | Read at the shelf | Coin | Books owned | **New**, small. After the library, with the same pages |
| Library | Partly: scripture towers in Azure's two sects; Soul Valley's has no record of a room | Yes in Azure | No | Sect scriptures only | Keeper of the books | Yes | None to read | Books read | **New.** See "Books" |
| Inn | Yes: Azure 12, Red Dust 17, Ember 3, one to three in most other lands | Yes | Yes: the stove | Cooking works; no rest system | Host: a room, a meal, talk | Cook | Coin | Nothing new | **Extend.** A meal through `dine`. A bed: heal and pass to morning, no gain. Not "well rested" power |
| Restaurant | Yes: Cinderforge, one | Yes | Yes: its stove, in code (it counts as a teahouse, `FoothillsRooms.cs` line 156). No meals | `dine` (`settlement.ts`) in 11 mortal towns | Waiter | No | Coin | Nothing new | **Connect.** In towns without one, the inn serves the menu |
| Tea house | Yes: Cloudrest, one | Yes | Yes: the stove. No tea | `drinkTea`, `listenInTeahouse` in 9 mortal towns | Tea master: tea; guests: rumours | Sit | Coin; one rumour a game day | Nothing new | **Connect.** First wave: rumours send people out into the land |
| Tavern | No | No | No | None apart from tea and meals | No | No | n/a | n/a | **Not worth it.** The inn at evening is the tavern |
| Auction house | Yes: Cloudrest and Red Dust | Yes, with rostrum, boxes and gallery | No | `systems/auction.ts`; 5 mortal halls | Auctioneer | Bid from a seat, read the catalogue | Coin, the hall's day | Nothing new | **Connect.** Second wave. The room is ready; Cinderforge, Tidewatch and Pearlhaven have halls in the engine and none in the world |
| Bank | No | No | No | None. "Bank" in the code is the storage ring | No | No | n/a | n/a | **Not worth it.** The ring holds everything free; interest would be free stones |
| Pawnshop | No | No | No | Market sale, junk pedlar at half price | Pedlar | No | None | Nothing new | **Extend**: the general store buys junk. A pawn ticket adds a form and no choice |
| Appraisal pavilion | No | No | No | Rough stones (`finds.ts` `buyAndCut`, `lookInside`) | Stone seller | Look with your sense, then cut | Coin | Nothing new | **Connect** to the jade stalls. Unknown items to be appraised do not exist in the engine: do not add them |
| Tailor | Partly: cloth shops, dye yard in Cloudrest | Yes | No | Forged robes, market | Keeper | No | Coin | Nothing new | **Connect** as the shelf for robes. Clothes for looks: later, a cosmetic, with new models |
| Jewellery shop | Partly: jade stalls | No | No | Market rings and talismans | Stall keeper | No | Coin | Nothing new | **Connect** the stall |
| Beast shop | Partly: beast yards in Azure and Venom | No | Yes: feed, take along | Beasts (`beasts.ts`), Old Hu the menagerie cart (`merchants.ts`) sells eggs | Tamer; Old Hu when in the land | Feed | Beast Taming | Nothing new | **Connect** Old Hu as a cart that really travels |
| Stable | No | No | No | None. The mount is a stand-in | No | No | n/a | Which mount, later | **New**, later, with earned mounts |
| Marketplace | Yes: every town; 199 stalls in Cloudrest, 96 in Red Dust, 80 in Cinderforge | Open air | No | Market | Every keeper | No | Coin | Nothing new | **Connect.** Each stall opens the market at its own shelf |
| Merchant guild | No | No | No | Merchants with standing (`merchants.ts`) | Merchant | No | Coin | Nothing new | **Extend**: a room in the caravanserai where today's merchant sits |
| Adventurer hall | No | No | No | Request boards (`wilds.ts`) | Clerk | Board | Realm by land | Nothing new | **Not worth it.** It is the bounty office under another name, and not of this genre |
| Bounty office | No | No | No | `boardFor`, `takeRequest`, `deliverRequest`: a delivery, a cull and a grudge each game week in every town | Clerk to hand in | Read the board | Realm by land | Nothing new | **Connect.** First wave. A board by the government hall or market |
| City hall | Yes: Cloudrest's government hall and seven others | Yes, office with clerks | No | Invasions (`defendTown`), renown (`renown.ts`), festivals | Magistrate | Notices | None | Nothing new | **Connect**: your name in this land, the town's danger, the board outside |
| Guardhouse | Yes: 4 barracks in Cloudrest, gatehouses | Yes | No | Invasion warnings, land danger | Captain | No | None | Nothing new | **Connect**, cheap: what prowls near here, and the terror's tracks |
| Prison | No | No | No | None. Karma and infamy exist | No | No | n/a | n/a | **Not worth it.** Locking up a player takes time away for nothing. Infamy already shuts doors and raises prices |
| Hospital | Partly: infirmaries in the Azure sect, herb shops in towns | Yes in the sect | No | `seeDoctor` clears wounds for a fee; `treatInjury` | Physician | Take a pill | Coin | Nothing new | **Connect.** First wave, inside the pharmacy |
| Bathhouse | No building; 3 hot springs in Frostpeak | Open air | No | Medicinal bath (`takeBath`, Body Road) | Keeper | Sit in the spring | Body Road stage, materials | Nothing new | **Connect** the springs. A town bathhouse later |
| Training hall | Partly: yards in sects | Open air | No | None for solo drill. Mastery grows in fights | Instructor | Dummy | n/a | n/a | **Extend** later: friendly bouts. `Sparring.cs` has one that only a check starts |
| Martial academy | No | No | No | Would copy a sect | No | No | n/a | n/a | **Not worth it.** Sects are the academies |
| Temple | Yes: Bell Temple, Cloudpiercer's halls, many wayside shrines | Yes (new insides unchecked) | Partly: Heaven-Worship Altar in Azure | Festival rites (`festivals.ts`), karma, wall-facing | Monk | Incense, rites on their day | None | Nothing new | **Connect**: rites, and facing the wall to clean karma. Prayer must not hand out blessings daily |
| Fortune teller | Partly: altar in Azure, star terraces in Soul Valley and Frostpeak | Open air | Yes: readings | Divination (`castReading`) | A stall diviner | Yes | Divination level, stones | Nothing new | **Extend**: a diviner who reads for a fee what the player cannot yet |
| Post station | Partly: roadside halts in most lands, caravan yards | Partly | No | Travel by road, supplies | Station keeper | Map | Stones | Nothing new | **Connect**: supplies and road danger before a journey |
| Harbour | Yes: Tidewatch, Pearl Quay and others | Open air | Yes: ferries | Fishing, `ferry` | Boatman | Yes | None | Nothing new | Works. **Connect** the harbour's market shelf |
| Fishing hut | Partly: divers' houses, marsh huts, fish pens | Yes for some | Partly: fish at the water beside | Fishing: 10 fish, 5 waters, 9 baits | Fisher: bait, what bites | Fish | None | Nothing new | **Extend**: the fish book, bait, a fisher's word |
| Gambling house | No | No | No | Small ones exist: festival wagers, `betOnBout`, stone cutting | No | No | Coin | Daily limit | **Not worth it.** Undecided by the owner, and an age rating matter on Steam. Stone cutting gives the thrill already |
| Property office | No | No | No | Abode place and grounds (`abode.ts`: `relocate`, `expandGrounds`), 9 places | Clerk | Stake at the plot | Stones, realm | Abode has its place | **Extend.** 48 marked plots stand in the world with nothing to do. Start with viewing and moving there |
| Public square | Yes | Open air | No | Festivals, invasions | Crowd | Festival games | None | Nothing new | **Connect** with festivals |
| Carpenter | Partly: workshop rows | Yes | No | Furniture (`furniture.ts`, 41 kinds) | Carpenter | No | Stones, wood | Nothing new | **Connect** after the home is in |
| Stone mason | Partly: masons' shed and quarry in Kunlun | Partly | No | None but furniture | No | No | n/a | n/a | **Not worth it** as a shop. Scenery and stories |
| Brewery | No | No | No | Cooking has 49 recipes; no brewing | No | No | n/a | n/a | **Not worth it** now. A stall's wares at most |
| Bakery | Partly: steamed-food stalls | No | No | `dine`, cooking | Stall keeper | No | Coin | Nothing new | **Connect** the stall to the cheapest dishes |
| Butcher | No | No | No | Market sale of beast parts | Keeper | No | None | Nothing new | **Not worth it** alone. One stall that says it buys hides and meat |
| Pottery | Yes: pottery shops, Kilnrow, Potters' Shade | Yes | No | No pottery craft | Keeper | No | n/a | n/a | **Not worth it** as a craft. The shop sells furniture vases |
| Paper workshop | No | No | No | Talisman paper is a material | Keeper | No | Coin | Nothing new | **Not worth it** alone. A shelf at the stationer or library |
| Clothing shop | Yes: cloth shops | Yes | No | As the tailor | Keeper | No | Coin | Nothing new | **Connect**: one and the same as the tailor |
| Warehouse | Yes: raised granaries, about 135 | Not until B2 and later builds; that room is unchecked | No | None. The ring has no need of one | No | No | n/a | n/a | **Not worth it** as storage. Granaries suit deliveries and stories |
| Cultivator association | Partly: 9 cultivators' halls in Cloudrest | Yes, elders and disciples seated | No | Craft unions, 6 (`unions.ts`), Tally Exchange | Union clerk: join, exam, shelf | No | Joining fee, craft level | Nothing new | **Connect.** Second wave. Exams already pay and already have a yearly limit |
| Public garden | Partly: Hanging Garden, courtyards | Open air | No | Seats | Gardener | Sit | None | Nothing new | Scenery and a seat. No more |
| School | No | No | No | Glossary and lessons as text | Teacher | Read | None | Nothing new | **New**, small: a new player's guide in a real room. The scholar reads the glossary |
| Farm | Yes: villages in every land | Yes | Yes: your beds in Azure. Other fields are scenery | Farming, 25 crops | Farmer: seed, crop advice | Yes | Farming level | Nothing new | Works. **Extend**: farmers sell seed |
| Mine | Yes: 11 marked mines | Yes | Yes: ore | Mining | Miner | Yes | Mining level | Nothing new | Works. No more mines (owner) |
| Tea plantation | No: Cloudrest has a tea seller; the tea garden of the plan is not in the streamed world | No | No | The weekly tea errand (`commissions.ts`) | Garden keeper | Carry the tea | Sect week | A weekly receipt exists | **Connect.** The owner decided it on 2026-12-10; it lives only in the old test scene |
| Private home | Yes: thousands | Yes | No | Your own: the abode | Families do not speak indoors | Sit | None | Nothing new | **Connect** your own home first. Others: one line of talk indoors |

---

## Sect buildings

Azure Foothills is the only land with a full sect: 82 of 82 halls, dormitories and towers can be entered (`unity/out/azureFoothills-report.txt`). Their rooms are named in `Assets/Editor/FoothillsSect.cs` (`SectUses`). The other five sects have a handful of buildings each on the map marks. The room kinds are: mission, refectory, lecture, treasury, council, study, infirmary, armoury, meditation, talismans, pills, quarters, throne, dormitory, scriptures, and for the other sects pill hall, herb hall, bell hall, star hall, beast hall.

**Rule of the engine for all of them** (`src/engine/systems/sect.ts`): one sect at a time; Qi Refining to join; two sects ask good karma, one bad; leaving shuts that sect for good. Nine ranks, from Servant to Sect Ancestor (`src/data/sects.ts`).

| Building | Stands | Room | Works | Engine system | Through a person / alone | Needs | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mountain gate | Yes | Open | Partly: guard speaks | `joinRequirements` | Gatekeeper says what is asked | None | **Connect.** First wave |
| Recruitment | No | No | No | `joinSect` | Elder at the gate | Qi Refining, karma | **Connect** in the mission hall |
| Mission hall | Yes, Azure | Yes | No | `acceptMission`, `claimMission`, 5 at a time | Clerk / board | Member | **Connect.** First wave |
| Contribution hall | Yes: treasury room | Yes | No | `buySectItem` 'treasury', stipend | Treasurer | Rank, contribution | **Connect.** First wave |
| Disciplinary hall | No | No | No | Karma; Facing the Wall (`faceWall`) | Elder / the wall | Bad karma | **Connect** in a meditation hall, not a new building |
| Council | Yes | Yes | No | Sect wars, diplomacy: online, by server | Elders | Elder rank | Later. Needs accounts |
| Master's palace | Yes | Yes | No | Rank trial against the head | Head | Grand Elder up | **Connect** with promotion |
| Elder residences | Yes | Yes | Partly: elder's line of the day | `lineage.ts`: 19 masters are other people, not these elders | Elder | Rank | **Extend** |
| Treasury | Yes | Yes | No | As the contribution hall | Treasurer | Rank | Same room |
| Guest hall | No | No | No | None | No | n/a | Not worth it; scenery |
| Examination hall | No | No | No | The entry exam is one line of text; rank from the spirit root | Elder | None | **Extend**: play the test out on the lecture hall floor. The outcome stays the engine's |
| Scripture pavilion | Yes, Azure 2; Soul 1 (room not established) | Yes, Azure | No | 140 scriptures on 9 floors (`pavilion.ts`): 38 manuals, 102 arts; `studyScripture`, `upgradePavilion` | Keeper / shelves | Contribution, rank by floor | **Connect.** First wave, with the owner's climb from floor to floor |
| Restricted library | Partly: the upper floors | Yes | No | Same floors | As above | Rank 1 to 4 | Same system |
| Lecture hall | Yes | Yes, disciples sit | No | None | Elder's lecture / listen | Member | **New**, small: a lecture reads a text aloud. A set gain would be free power |
| Meditation hall | Yes | Yes | Partly: whether a free cushion counts as a seat here is not established | Cultivate | Alone | None | **Extend** if it does not yet |
| Seclusion chamber | No | No | No | `beginSeclusion`: 5 terms, 7 days to 10 years | Alone | Qi Refining; the page opens at Foundation Level 3 | **Connect.** Second wave |
| Enlightenment pavilion | No | No | No | Contemplate a Dao | Alone | Dao page open | **Connect** a seat that opens the Dao page |
| Breakthrough chamber | No | No | No | Breakthrough page works anywhere | Alone | Full stage | **Connect** as a fitting place. No better odds |
| Tribulation platform | No | No | No | `faceTribulationByHand` | Alone | Realm | Later, a strong moment |
| Inheritance hall | No | No | No | Sect inheritance at Supreme Elder (`SECT_INHERITANCE_RANK`), past lives | Elder | 150,000 contribution | Later |
| Ancestral hall | No | No | No | Graves of past lives (`finds.ts`), Qingming rite | Alone | A past life | **Connect** later |
| Spirit spring | Partly: Spring Cave | Yes | Yes: seat | Abode's Spirit Spring | Alone | None | Works |
| Personal cave | Partly: dormitories, none yours | Yes | No | The abode | Alone | None | **Connect** with "Go home" |
| Training yard | Yes | Open | No | None | Watch drills | None | Later: bouts |
| Sparring arena | Yes: Trial Peak ring | Open | No | `spar`, `challengeRival`, rank trial | Rival / instructor | Martial page (Qi Refining, Level 6) | **Connect.** Second wave, as a page at first |
| Competition arena | The same ring | Open | No | `runTournament`: outer, inner, elder | Herald | Rank, once a day, week or month | **Connect** |
| Body tempering hall | No | No | No | Body Road (`temper`, `takeBath`) | Elder / alone | Materials | **Connect** in the infirmary |
| Elemental and illusion chambers | No | No | No | None | n/a | n/a | Not worth it now |
| Trial tower | No | No | No | 28 dungeons, Dao trials | Alone | Realm | Later: a page at a sealed door |
| Flying sword platform | Partly: sky bridges, landings | Open | No | None: flight is not earned yet | n/a | n/a | Later, with flight |
| Alchemy hall | Yes, 2 rooms and the furnace court | Yes | Yes: the court outside | Alchemy | Elder / alone | Level | Works outside. **Extend** the rooms' cauldrons |
| Medicinal garden, spirit farm | Yes: your beds | Open | Yes | Farming | Alone | Level | Works |
| Refining and forging hall | Yes: Artifact Peak | Open | Yes | Forging | Alone | Level | Works |
| Formation hall | Yes: study rooms; Nine Star hall | Yes | Yes | Formations | Alone | Level | Works |
| Talisman hall | Yes | Yes | Yes | Talismans | Alone | Level | Works |
| Beast hall and nursery | Yes: Beast Peak; Venom's yard | Partly | Partly | Beasts | Alone | **Beast Pen, which Steam cannot build** | **Extend**: mend this first |
| Healing hall | Yes: infirmaries | Yes | No | `seeDoctor`, `treatInjury` | Physician | Stones | **Connect** |
| Poison hall | No | No | No | Gu (`gu.ts`) | Later | Beast Taming | Later, for Blood Moon or Myriad Beast |
| Spirit kitchen | Yes: dining hall | Yes | Yes: stove | Cooking | Alone | Level | Works |
| Appraisal | No | No | No | Stone cutting only | n/a | n/a | Not worth it in a sect |
| Scripture restoration | No | No | No | None. No damaged book exists | Scholar | n/a | **New**, later: see "Books" |
| Bloodline research | No | No | No | `awakenBloodline`, beast purity and evolution | Elder | Realm; purity | Later |
| Profession exams | No | No | No | Craft unions (`unions.ts`), not sects | Union clerk | Fee, level | **Connect** in the cultivators' halls |

---

## Objects in rooms

In a room: from the furniture list in `art/blender/steamkit/furniture.py`, `sectpieces.py`, `sectrooms.py`, `cityrooms.py`. "Usable" means the use key does something with it today.

| Object | In rooms | Usable | What it would do, by which system | When |
| --- | --- | --- | --- | --- |
| Bookshelf | Yes | No | Opens this room's list of books | First |
| Book | Only as part of a shelf | No | Opens a page of text | First |
| Desk | Yes | Partly: the talisman and array desks | Study desk (`startStudy`: learn a recipe from a made thing, 30 minutes) | Second |
| Bed | Yes | No: one can lie down | Pass to morning, heal. No other gain | First |
| Cushion | Yes | Partly: indoor seats marked "meditate" | Cultivate | First: make all of them do it |
| Furnace | Outdoors | Yes | Alchemy | Works |
| Cauldron | Yes, pill rooms | No | The same page as the furnace | First |
| Anvil | One place only that I found: the furnace palace in Ember | No | Forging | With the first smithy |
| Workbench | Outdoors | Yes: puppets, forge | Craft page | Works |
| Herb rack or drawers | Yes | No | A pharmacy's shelf; in a sect, a look | First |
| Chest | Yes | No. Secret chests outside pay once | At home: your ring. In others' homes: nothing, plainly shut | Second |
| Weapon rack | Yes | No | Your sword and gear page | Second |
| Training dummy | Not found in rooms | No | Try your arts, no gain | Later |
| Notice board | Yes, mission halls | No | Missions in a sect, requests in a town | First |
| Map table | Yes | Partly: the Nine Star table | Opens the map; formations | Second |
| Formation disc | At desks | Partly | Lay an array at home (works from the craft page) | Second |
| Incense burner | Yes | No | Festival rites; nothing on other days but a line | Later |
| Stone tablet | Yes, tablet wall and steles outside | Partly: story steles can be read | Reads a text | First |
| Well | Outdoors | Partly: stories | A look | Later |
| Cooking pot, stove | Yes | Yes in inns, teahouse, dining hall | Cooking | Works. Private homes: no |
| Tea table | Yes | Partly: stories let you sit | Tea and rumours | First |
| Fishing pier | Outdoors | Yes where a mark is | Fishing | Works |
| Spring | Outdoors | Partly: Spring Cave seat | Bath for the Body Road | Second |
| Instrument | No | No | None. A guqin exists as a prize for the abode | Not worth it now |
| Painting | Screens and banners | No | None | Look only |
| Locked door | No: every door opens | No | None. Upper library floors want one | Second |
| Wardrobe | Cabinet | No | Looks, once there are any | Later |
| Mirror | No | No | Change your look (made at birth) | Later; owner to say |
| Shop counter | Yes, in every shop | No | Buy and sell | First |
| Auction catalogue | The hall is there, no book | No | The lots of the day | Second |
| Writing tools | On desks | Partly: talisman desk | Copy an art into a slip (`writeSlip`, needs a Perfected art) | Second |
| Beast trough | Outdoors, as a wayside water trough | No | Feed (works from the yard's page) | Second |
| Incubator or nest | Yard | Partly | Eggs, if the abode has a Beast Pen | First: mend |
| Medicinal bath | No | No | `takeBath` | Second |
| Grinding stone | Mills | No | None | Look only |
| Smelter | Ember, outdoors | Yes at Slagfoot | Forging | Works at one; three more could |
| Loom | Yes, some homes | No | None | Look only |
| Garden plot | Azure | Yes | Farming | Works |
| Altar | Yes in homes; Azure outdoors | Outdoors yes | Divination; rites | Second for homes |
| Bell | Yes | No | Bell of Frostpeak: strike it, no reward (owner's yes, not built) | First, small |
| Seal | No | No | None | Not worth it |
| Seat, dining table | Yes | Partly: sit | Meals at an inn table | First |
| Vault | Treasury room | No | Treasury page | First |

---

## People

| What | Today |
| --- | --- |
| Named people in the world | 40 (`NPCS.md`): 16 wanderers, 6 of 20 rivals, 18 elders of the six sects. The last check of them passed (100 PASS, B1, 2026-12-23), with pictures of 53 people |
| Lands with none by the 2026-12-18 count | Willowmere, Red Dust, Kunlun, Mirage, Isles, Fens, Cloudpiercer, Southern Wilds. One each for the first two was approved 2026-12-19; whether they stand is not established |
| In the engine, not on Steam | 14 rivals, 6 hidden masters (each with a place already written in `src/data/finds.ts`), 19 masters who take a student (`src/data/lineage.ts`), 3 travelling merchants |
| Looks of ordinary people | Farmer, townsman and townswoman, old man and woman, scholar, merchant, stallholder, porter, guard, host, tea master, monk, auctioneer, elder, disciples, youths, children |
| Trades missing as a look | Smith, physician, cook, fisher, miner, boatman. Porters stand in for miners |
| What they say | Townsfolk, guards, keepers: one written line a real day, chosen by looks. Elders: three lines each, one a day. Wanderers: lines, plus time and gifts |
| What they sell | Nothing |
| Routines | Yes: work hours, home through their own door, meals and beds, talk in pairs, children's games, drill. New 2026-12-23: they run from rain and danger |
| Memory | Wanderers keep affinity in the save. Everybody else forgets you |
| Indoors | Families do not speak. Nobody speaks underground |

**What is missing**: a trade that does something, more than one line, an answer to a question, a reason to come back to the same person.

**A shape that fits what exists.** Data only, in a new file `src/data/worldPeople.ts`, so both editions can read it. The page is the one `folk.ts` already draws (title, text, notes, buttons).

| Field | Example | Comes from |
| --- | --- | --- |
| `id`, `name`, `land`, `door` | `cloudrest:herbs1`, Aunt Shen, Azure, the shop's door | The building's place, as kept places are named today |
| `trade` | pharmacy | Picks the engine door: market shelf, doctor, board, tea, scripture |
| `look`, `hours` | stallholder, 6:30 to 20:30 | `Crowd.cs`, `Doorway.cs`: keep their clock, do not add a second |
| `lines` | 3 to 6 short ones | New words, owner reads them |
| `knows` | `['item:dew_lotus', 'land:willowmere', 'terror']` | **Built from data**, not written: where a herb grows from the gather marks, the land's terror from `TERRORS`, landmarks from `LANDMARKS`. So an answer can never be wrong about the game |
| `asks` | a request kind | The town's board, so nothing is paid twice |
| `remembers` | nothing at first | Later one small list in the save, for named people only. `prep/living-world.md` advises waiting |

---

## Books

**What text exists already** (counted by loading `src/data`, 2026-12-24; words are the whole record's words, so a little high)

| Text | How many | Words | Shown on Steam today |
| --- | --- | --- | --- |
| Cultivation manuals (`manuals.ts`) | 54, 5 of them for a new cultivator | 1,060 | At birth only |
| Path scrolls (`pathManuals.ts`) | 29 | 75 | No |
| Scrolls and jade slips as items | 426, of which 355 teach an art | short | By name in finds |
| Arts (`TECHNIQUES`) | 1,653 | 28,500 | Names in a fight |
| Sect scriptures (`pavilion.ts`) | 140 | drawn from the two above | No |
| Daos | 84 | 1,180 | On the Dao page |
| Landmarks | 48 | 1,680 | When found |
| Secrets, with hints | 48 | 1,950 | Hints in talk, text when found |
| Hidden places | 16 | 610 | When found |
| Land terrors | 16 | 480 | At the lair |
| Beasts and monsters | 463 | 7,500 | Name only |
| Beast lore | 5 steps of knowledge by kills | 0 | No |
| Spirit beasts | 22 | 480 | In the yard |
| Opportunities and encounters | 113 | 10,000 | The roadside traveller's |
| Travellers | 7 with lines | 2,050 | Partly |
| Elders | 27, three lines each | 1,490 | 18 of them |
| Wanderers and companions | 36 | 1,420 | 16 |
| Disciples' stories | 6 backgrounds | 2,850 | No |
| Festivals, riddles | 9, 30 | 1,270 and 570 | No |
| Towns, sects | 17, 9 | 840 and 260 | No |
| Hidden recipes, lost recipes | 6, 5 | 290 | No |
| Hermits, hidden masters | 3, 6 | 420 | No |
| Fish, crops | 10, 25 | 200 | On their pages |
| Principles, glossary | 8, 7 | 320 | No |
| Update notes | 20 | not counted | No. Not a book |
| Main story | 161 beats | not opened | **Not to be used** |

About 30,000 words can stand on shelves without a word of new lore, leaving the arts aside. They are short entries, so a book is a collection of them with a page of introduction.

**A library without new power**

| Part | How |
| --- | --- |
| A book | A title, a kind, where it is kept, a rank, and pages. A page either names records ("the 3 landmarks of Frostpeak") or holds new words. New file `src/data/books.ts` |
| Shelves | A room's bookshelf shows the list of books kept there. One page style, 8 titles a page, as the craft page does |
| Catalogue | The keeper's desk lists every title and where it is kept. Titles not found yet show as "not in this library" |
| Read | Free, always, at the shelf. Reading gives **knowledge a player uses**, not numbers: where a herb grows, what a beast fears, which ruin has a hidden place |
| Study | Only for the scriptures the engine already sells: `studyScripture`, with its contribution price and rank |
| Borrow | A read book stays in your own "Books read" list and can be read again from the card. No return dates: a nuisance |
| Copy | An art you have Perfected can be written into a slip (`writeSlip`). Copying recipes is not needed: recipes open by level |
| Ranks | Ground floor for all; the sect's upper floors by the engine's own rule (rank 1 for floor 3, up to rank 4 for floor 9) |
| Damaged books | Later. New in the save. Recommend: found in a ruin, taken to a scholar, comes back as a readable book. No stats, no stones |
| In the save | One list of book ids read. It needs a new save version, so take it together with other needs. It could sit in Unity's own `steam` record at first and need none; the website would then not show it |
| Risk | A small gain "for each book read" would make players click through 30 pages unread. Do not |

**First titles.** All drawn from existing records; "new" says how much must be written. None touches the main story.

| # | Title | Kind | Kept | Drawn from | New words |
| --- | --- | --- | --- | --- | --- |
| 1 | Herbs of the Azure Foothills | Herbal | Cloudrest herb shop | Gather marks, item texts | Introduction |
| 2 | Herbs of Marsh and Fen | Herbal | Reedmoor, Lampwick | The same | Introduction |
| 3 | Herbs That Grow in Snow | Herbal | Frostmarch | The same | Introduction |
| 4 | Ores and Where They Sleep | Handbook | Ramstone, smithies | Ore marks, mines | Introduction |
| 5 | The Angler's Ten | Handbook | Tidewatch, fishing huts | `FISH`, waters, baits | Introduction |
| 6 | Seed and Season | Handbook | Willowmere | 25 crops, seasons | Introduction |
| 7 | The First Pill | Craft primer | Alchemy hall | Alchemy page's own rules | One page |
| 8 | Fire Under the Cauldron | Craft | Alchemy hall, upper floor | Heat and spoiling rules | One page |
| 9 | Hammer Before Sword | Craft primer | Artifact Peak | Forging rules | One page |
| 10 | A Clear Hand: Talismans | Craft primer | Talisman hall | Talisman rules | One page |
| 11 | Lines and Eyes of an Array | Craft primer | Study hall, Nine Star | Formation rules | One page |
| 12 | The Village Pot | Cookery | Inns | 49 dishes, liked dishes | None |
| 13 | What the Stars Allow | Divination | Star terraces | Readings | Introduction |
| 14 | Beasts of the Foothills | Bestiary | Beast hall | Monsters of the land, kills lore | None |
| 15 | Beasts of Marsh and Jungle | Bestiary | Myriad Beast hall | The same | None |
| 16 | On Feeding a Spirit Beast | Bestiary | Beast hall | 22 species, liked dishes, purity | Introduction |
| 17 | The Sixteen Terrors | Warning | Guardhouses | `TERRORS` | None |
| 18 | Stones That Speak | Travel | Cloudrest scripture tower | Landmarks, Azure to Cloudpiercer | None |
| 19 | South of the Red Dust | Travel | Red Dust | Landmarks of the southern lands | None |
| 20 | Rumours of Hidden Places | Travel | Teahouses | Hidden places' hints, Steam's corrected ones | None |
| 21 | Towns and What They Sell | Trade | Caravanserai | 14 mortal towns, specialities | None |
| 22 | The Six Great Sects | Record | Cloudrest hall | `SECTS`: motto, rules, entry | None |
| 23 | Sayings of the Elders | Record | Lecture halls | 18 elders' lines | None |
| 24 | The Eight Principles | Teaching | Meditation halls | `PRINCIPLES` | None |
| 25 | A Word for Every Term | Teaching | The school, Cloudrest | Glossary | More entries |
| 26 | Of Qi and Turbulence | Teaching | Lecture hall | Breakthrough page's rules | One page |
| 27 | The Greater Daos | Teaching | Scripture tower, floor 2 | `DAOS` | None |
| 28 | Nine Feasts of the Year | Customs | Temples | Festivals | None |
| 29 | Thirty Lantern Riddles | Customs | Teahouse | Riddles, **without answers** (the festival pays for them) | None |
| 30 | Behind the Sealed Door | Teaching | Seclusion hall | Seclusion terms and moments | Introduction |
| 31 | Three Hermits | Tales | Inns | `HERMITS` | None |
| 32 | Sword Manuals, a Catalogue | Catalogue | Scripture tower | Manuals: name, grade, element, where had | None |

---

## Wild places

| Place | State | System today | What is missing |
| --- | --- | --- | --- |
| Waterfall | Partly | Seats, stories; Cloud-Washing Steps | A cave behind one of them. No waterfall training in the engine |
| River | Works | Fishing, ferries | |
| Forest | Works | Herbs, wood, hunting grounds | Only for gathering and hunting |
| Mountain | Works | Landmarks, seats, ore | |
| Cave | Works | Seats in Spring Cave and the Hermit's cave, den, mines; three new caverns | Little to find in them |
| Ruin | Partly | Landmark once, stories | Nothing to search or restore |
| Graveyard | Partly | Sword Grave, Generals' Mound; look | Graves of your past lives exist in the engine (`openGrave`), no door |
| Spring | Partly | Sitting; hot springs in Frostpeak | Bath |
| Volcano | Partly | Ember crater, smelters, forging at Slagfoot | |
| Frozen lake | Partly | Bell Under the Ice, ice pavilion | Ice fishing: not established |
| Battlefield | Partly | Landmarks, stories, trenches mine | |
| Shrine | Partly | Shelter, stories | Rites on festival days |
| Spirit tree | Partly | Mother Tree, Elder of All Trees; the Root Sage is unwired | Hidden masters |
| Mine | Works | 11 marked mines with ore | |
| Beach | Works | Fishing, landmarks | |
| Desert | Partly | Wells, tomb at noon, stories | |
| Marsh | Works | Fishing, herbs, hunting | |
| Summit | Partly | Seats, clouds to fly through (dark on fair days, mended, in no checked pack) | A reason to climb: Man on the Last Step is unwired |
| Nest | Partly | Mother's Nest, a look | Eggs come only from fights |
| Formation | Partly | Inward Circle, a look | No formation can be opened by skill |
| Spirit vein | Missing | Engine has veins (`veins.ts`) and an abode Spirit Vein | Not shown anywhere |
| Crater | Partly | Glass Crater, landmark | |
| Camp | Partly | Two robbers' camps, war camps | Nothing happens there. No human foes on Steam |
| Clearings (160 on 2026-12-18) and 169 shelters | Partly | One traveller a day; people wait out rain in town only | Release 5 to 7 of `prep/living-world.md` |

---

## Economy, commissions, auctions, events

| System | In the engine | On Steam | Missing, and the risk |
| --- | --- | --- | --- |
| Markets | 17 towns, 14 of them mortal. Village, town and city differ in shelves and prices (`settlements.ts`, `settlement.ts`). No file named `marketEconomy` was found | Nothing | A page at a counter. **Risk**: prices follow the land the *save* stands in, not where the player walks. Someone who walked over a border would be sold the old land's goods. The counter must compare the two and ask for the journey first |
| Restaurants, teahouses | Meals and tea are one shared slot | Nothing | A page |
| Rumours | One a game day in each town; may be false; checked on arrival by journey (`checkRumours`) | Nothing | **Risk**: walking there on foot does not count as arriving. Say so, or let the walk count |
| Request boards | Three requests a town each game week | Nothing | A board page. Pays once by a list in the save |
| Travelling merchants | 3, with routes and held goods | Nothing | A cart in the right town |
| Auction | Rivals, tastes, consigning; 5 mortal halls. Bids only in the hall's own town | Nothing | Page first, played scene later. Price chains between crafting and auction were "not traced" in `docs/LOOPHOLE-AUDIT-2026-12-07.md` |
| Craft unions | 6, joining fee, yearly exam, own shelf | Nothing | Page |
| Commissions | One: the weekly tea errand | Only in the old test scene | Must share one weekly allowance (decided) before any second one pays |
| Festivals | 9, by the real calendar | Looks: not established | Rites, riddles, races as pages in the square |
| Invasions | Shut a town until retaken | Nothing | **Risk**: a shut shop on Steam needs to say why |
| World bosses, secret realms | 20 and 16, plus festival ones | Nothing | Page at a fitting gate, later |
| Weather | Affects cultivation and farming | Seen and felt | Works |
| Fame and infamy | Change prices, shut counters | Nothing shown | One line at the counter |
| Sect wars, shared halls | Need the server | Nothing | After accounts |

---

## The five journeys

Works: the player can really do that step. Partly: the place or person is there, or half of it works. Checked against the code; no one has played these journeys.

### A. Alchemy

| # | Step | State | Note |
| --- | --- | --- | --- |
| 1 | Enter town | Works | |
| 2 | Pharmacy | Partly | Herb shops can be entered |
| 3 | Talk | Partly | One line a day |
| 4 | Buy herbs | Missing | `buyFromMarket` waits |
| 5 | Ask about a rare ingredient | Missing | |
| 6 | Learn where it grows | Missing | Data exists: gather marks |
| 7 | Go to the forest | Works | |
| 8 | Gather | Works | |
| 9 | Return | Works | |
| 10 | Library | Partly | Azure's scripture towers can be entered |
| 11 | Read a recipe | Missing | |
| 12 | Copy it | Missing | Recipes open by level, so copying has nothing to give |
| 13 | Alchemy hall | Partly | Rooms do nothing; the furnace court beside them works |
| 14 | Rent a furnace | Missing | Use is free. Recommend leaving it free |
| 15 | Refine | Works | |
| 16 | Sell pills | Missing | `sellToMarket` waits |
| 17 | Return to the sect | Partly | One can walk in, not belong |
| 18 | Accept a mission needing those pills | Missing | Engine missions include deliveries |
| 19 | Hand in | Missing | |
| 20 | Earn contribution | Missing | |
| 21 | Exchange for a library floor | Missing | `upgradePavilion` waits |
| 22 | Study a technique | Missing | `studyScripture` waits |
| 23 | Practise | Partly | Arts already held can be used in hunts |
| 24 | Own quarters | Missing | |
| 25 | Seclusion | Missing | Sitting to cultivate works |

**5 of 25 steps work, 6 partly.** With a counter, a mission desk and a scripture page, 9 more would.

### B. Exploration

| # | Step | State | Note |
| --- | --- | --- | --- |
| 1 | Tea house | Partly | One can enter and cook, not drink tea |
| 2 | Rumour | Partly | Townsfolk drop hints to three secrets a land. Teahouse rumours wait |
| 3 | Library | Partly | Entered, nothing to read |
| 4 | Old travel journal | Missing | Owner left a journal chain out: ask again |
| 5 | Approximate location | Partly | From hints |
| 6 | Mountains | Works | |
| 7 | Ancient stair | Works | |
| 8 | Hidden formation | Partly | The Circle can be looked at |
| 9 | It needs formation knowledge | Missing | New: a lock that asks for a Formations level |
| 10 | Formation master | Missing | |
| 11 | Learn | Partly | Formations can be raised at an array desk |
| 12 | Return | Works | |
| 13 | Enter | Missing | |
| 14 | Investigate | Partly | Read and look, in stories |
| 15 | Damaged manuscript | Missing | |
| 16 | Restorer | Missing | |
| 17 | Restore | Missing | |
| 18 | Study | Missing | |
| 19 | A new opportunity | Partly | The day's traveller |
| 20 | Come back later | Partly | Hour and weather change what one sees |

**3 of 20 steps work, 9 partly.** This is the journey with the most that is truly new.

### C. Sect

| # | Step | State | Note |
| --- | --- | --- | --- |
| 1 | Find a sect | Works | Six |
| 2 | Gate | Works | |
| 3 | Gatekeeper | Partly | Guards speak a line, do not know the rules |
| 4 | Requirements | Missing | `joinRequirements` waits |
| 5 | Assessment | Missing | One line of text in the engine |
| 6 | Outer disciple | Missing | A good root starts higher |
| 7 | Quarters | Partly | Dormitories, no bed of yours |
| 8 | Lecture | Partly | The hall and its people are there |
| 9 | Scripture pavilion | Partly | Azure only |
| 10 | Manual | Missing | |
| 11 | Duties | Missing | |
| 12 | Gather | Works | |
| 13 | Train | Partly | Hunting only |
| 14 | Competition | Missing | `runTournament` waits |
| 15 | Contribution | Missing | |
| 16 | Elder | Partly | Speaks a line a day |
| 17 | Promotion | Missing | `promote`, `rankTrial` wait |
| 18 | Inner disciple | Missing | |
| 19 | Residence | Missing | New: none in the engine by rank |
| 20 | Core privileges | Missing | Shelves by rank exist |

**3 of 20 steps work, 6 partly.** Ten of the eleven missing steps have an engine command or rule already.

### D. Sword

| # | Step | State | Note |
| --- | --- | --- | --- |
| 1 | Rumour | Partly | Hints only |
| 2 | Sword sect | Works | Azure Cloud; the fallen one in Kunlun |
| 3 | Instructor | Partly | Drills are seen, nobody teaches. Master "The Hermit of Cold Pine Ridge" waits in `lineage.ts` |
| 4 | Practise | Partly | Only in a hunt |
| 5 | Manual | Missing | |
| 6 | Spar | Missing | `Sparring.cs` is started by a check only |
| 7 | Sword cliff | Works | Kunlun |
| 8 | Meditate | Works | From the card anywhere; a seat at the cliff itself: not established |
| 9 | Graveyard | Works | Sword Grave, Fallen Battlefield |
| 10 | Permission | Missing | |
| 11 | Recognition | Missing | |
| 12 | Trial | Missing | |
| 13 | Damaged sword | Missing | None exists |
| 14 | Restore | Missing | |
| 15 | Master it | Partly | Mastery of arts grows in fights |

**4 of 15 steps work, 4 partly.**

### E. Beasts

| # | Step | State | Note |
| --- | --- | --- | --- |
| 1 | Market | Partly | Walk through, buy nothing |
| 2 | Learn | Missing | |
| 3 | Supplies | Missing | Bait and feed can be made at a bench |
| 4 | Territory | Works | |
| 5 | Egg | Works | 24 beasts can drop one, some at about 1 or 2 in 100. In code; no record of one won on Steam |
| 6 | Specialist | Partly | People in the beast hall, no service |
| 7 | Bloodline | Missing | |
| 8 | Library research | Missing | |
| 9 | Materials | Works | |
| 10 | Nursery | Partly | The nest needs a Beast Pen at home. **Steam cannot build one**, so a cultivator made on Steam can never hatch an egg |
| 11 | Hatch | Partly | As above |
| 12 | Feed | Works | Three foods offered, favourite first |
| 13 | Train | Partly | It fights beside you, again only with a Beast Pen |
| 14 | Purity | Partly | Beast cores raise it in the engine; whether a core is among the three foods offered depends on the bag |
| 15 | Evolve | Missing | `evolveBeast` waits |

**4 of 15 steps work, 6 partly.**

**All five: 19 of 95 steps work, 31 partly, 45 missing.** The five things that would move most of them: a counter, a board and mission desk, joining a sect, a scripture page, a page for reading.

---

## Traps

| Rule | What a designer must respect |
| --- | --- |
| One save, two games | The save must open on the website. Any new field needs a higher `SAVE_VERSION` (170, `src/engine/state.ts`) and a step in `save.ts`, and the website must be shipped too. Unity's own `steam` record is the only free corner; never put progress there |
| One door | Every reward goes through the engine, by its own command. Unity must never add an item or a stone |
| Paid once | Finds use lists in the save (`reachLandmark`, `claimSecret`, `reachHiddenPlace`). A new payment needs its own list. Secrets can be claimed again in a new life on purpose |
| Two lands | The land the save stands in is not always the land walked in. Shops, boards, rumours, hunts and people ask the save |
| **Two clocks** | A day in the walk is 24 real minutes (`DayClock.cs`). A day in the engine is 4 (`DAY_REAL_SEC = 240`, `src/data/time.ts`). "One rumour a day" is one every 4 minutes. Seven days of seclusion are 28 minutes. Townsfolk change their line by the real date. Say on screen which day is meant |
| T key | Hurries the walk's clock 60 times. No reward may hang on the walk's hour while it is there |
| Away time | 24 hours at most, nothing for a clock put back. A new activity must be able to run with nobody there, or not be an activity |
| One activity | Reading or shopping must not stop cultivation. Seclusion refuses to start during other work |
| Page order | Pages open by realm: the World at Qi Refining, sect and martial at its Level 6, abode at Level 9, seclusion at Foundation Level 3 (`unlocks.ts`). A shop open on the first minute would jump the queue. Suggest: the counter opens with the World page, and says so before that |
| Market bands | A market never sells what high crafts need; crafting would print money. Do not widen a shelf because a room looks empty |
| Whole numbers | Buying takes whole quantities only: an old loophole (`LOOPHOLE-AUDIT-2026-12-07.md`). The Steam doors were written after that audit and are not in it |
| Festival riddles | They pay. A book must not hold the answers |
| Buildings | Shops keep hours and stream in near the player. A counter must answer for a door shut at night. Azure and four more lands are newly packed and unchecked: do not design on their new rooms until B2 is looked at |
| Too much at once | Players found the game too full of facts and colours. One page style, eight entries, one question at a time |

**Suggested order of work** (each uses what stands, and none needs a new save shape): 1. one page style and the general store's counter; 2. pharmacy with doctor, teahouse with rumours, town board; 3. joining, missions, treasury and scriptures in Azure; 4. bag page, learning a manual, choosing arts; 5. home with the Beast Pen; 6. reading, starting with ten titles. This fits the owner's answer of 2026-12-22 that "life in the world" comes before fights and flying.

**Not established**: play with a controller or on a Steam Deck; the insides of the five lands of part B2 in the game; whether Willowmere's and Red Dust's named people stand; seats in every meditation hall; the sound of anything; any of the five journeys played by a person.
