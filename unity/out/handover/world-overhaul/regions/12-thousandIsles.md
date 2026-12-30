# 12 The Thousand Isles (`thousandIsles`)

## Work order (2026-12-19)
Faults, most noticed first. B = builder, R = run-time script. "Rebuild" = needs a land rebuild. Pictures named are from the B8 pack of 12-18 08:12 unless said.
1. The Island That Breathes is a tiny green dot far off and does not move. Known issue, seen today. Model scale and a rise-and-fall script. B + R. Rebuild yes for the size; R alone no. Share the scale with 4.
2. Zero rain shelters, and four of the meeting clearings had "no room" (3 of the planned meetings kept). `shelter_thousandIsles_0` and `meeting_*`. B. Rebuild yes.
3. The divers' walk falls at 8705 E, -2512 N (the one lone-place way still cut short after the rebuild). B. Rebuild yes. Share with 2.
4. A melon cart may stand in the way to a Spirit Jade spot (9628 E, -3159 N). Seen once, likely cause named but not proven; a rule tried took nothing out and was taken back. Can come back on any rebuild: look at the built land first. B. Rebuild yes (only to check).
5. Pearl Quay and the Wreck Pool are come to from the shore 21 m off, inside the water; the Wreck Pool's find radius is 18 m. The savecheck passes; nobody has stood there. R check. Rebuild no. Recheck in game.
6. Ferry landings between the isles and the mainland were never exercised (JOURNEY-AUDIT). R check. Rebuild no.
7. No "jade cutting" though the plan names it: no mine, only Spirit Jade ore spots. B + plan. Rebuild yes. Large.
8. The pirate hulk is a boxy house-boat; palm leaves fill the lens at the south pavilion; the lighthouses are generic. B/kit. Rebuild yes. Older pictures, recheck in game.
9. Wreck Pool is half a ship (lore: a figurehead under clear water); Pearl Quay is a stone mole (lore: painted boards, unpainted boards for lost boats). Kit models. Owner models.
10. One merchant's way home touches a barrel (-9300 E, 2064 N in the old report). B. Rebuild yes. Old report, recheck in game.
11. The sea has no sound of its own: no surf or gull bed (`SYSTEMS-AUDIT`). R. Rebuild no.
Fixed (do not list as open): 33 people with no way home (`e9f0e770`, now 0). `pearlQuay` and `wreckPool` landmark positions (0 wrong of 50 after the rebuild).

At standard
- Pearl Quay reads as the longest quay: boards in many colours, a few boards left bare, a pearl at its end.
- Pearlhaven is a harbour town with boats in it, the harbour bell rung when you strike it.
- The Lighthouse Stele is a tall slab on the high rock, cut with many different characters.
- The Island That Breathes is the right size to notice, and you can see it lift and settle.
- Grandfather Reef is an island that is not on the map until it is in front of you.

Suggested order
- Rebuild A (one Isles rebuild): 1 (size), 2, 3, 4 (look first), 8, 10.
- No rebuild: 1 (motion), 5, 6, 11, and the story scripts.
- Owner decision first: 7, 9.

Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/thousandIsles-report.txt` 12-18 03:53 (before pack)
- `unity/out/thousandIsles-place-check.txt` 12-18 06:07 (before pack)
- `unity/out/thousandIsles-road-check.txt` 12-18 06:08 (before pack)
- `unity/out/thousandIsles-way-check.txt` 12-18 06:06 (before pack)
- `unity/out/thousandIsles-village-check.txt` 12-18 06:06 (before pack)
- `unity/out/thousandIsles-camera-check.txt` 12-18 06:08 (before pack)
- `unity/out/thousandIsles-place-ways.txt` 12-18 03:48 (before pack)
- `unity/out/thousandIsles-road-ways.txt` 12-18 03:53 (before pack)
- plan `Assets/World/Regions/thousandIsles.json` 12-17 21:06 (before pack)
- in-game kept-place check: `batch-...-sites-thousandIsles/savecheck-sites.txt` 12-18 06:58: "thousandIsles: 0 wrong of 50"

Held by: no sect. Neighbours (src/data/map.ts): leviathanCoast, southernWilds, emberWastes, mirageSands. Tiles: 92 (mortal-world-report.txt).

## Settlements
- town of arrival: Pearlhaven at [9202, -2003] (plan `town`)
- Pearlhaven, kind `merchant`, at [9202, -2003], radius 108; levelled to 3.6 m, from 7 m in the rough world, eased over 40 m; people (village-check) 161
- Goldsteps, kind `farming`, at [9655, -2105], radius 44; levelled to 6.5 m, from 2 m in the rough world, eased over 50 m; people (village-check) 38
- Netmend, kind `riverside`, at [8835, -2010], radius 40; levelled to 7 m, from 0 m in the rough world, eased over 45 m; people (village-check) 36
- Lotus Ring, kind `farming`, at [9660, -3158], radius 38; levelled to 7 m, from 1 m in the rough world, eased over 45 m; people (village-check) 32
- report: "Goldsteps: strung along its road (5 m from the middle), a back street on the higher side"
- report: "Netmend: strung along its road (13 m from the middle), a back street on the higher side"
- report: "Lotus Ring: a shrine at its heart"
- report: "in all: 164 footprints, 0 pieces of city wall and towers"
- report: "villages and farms: 79 fenced yards, 68 fields and orchards, 16 farmsteads, 2 hillside of rice terraces"
- insides: farms, roads and gate suburbs: 15 of 15 buildings can be gone into | Goldsteps: 19 of 23 buildings can be gone into; scenery: countryStore 4 | Lotus Ring: 12 of 16 buildings can be gone into; scenery: countryStore 4 | Netmend: 15 of 15 buildings can be gone into | Pearlhaven: 100 of 100 buildings can be gone into | the sect: 0 of 0 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 0 of 0 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: Pearl Quay (pearlQuay) at 9205 E, -2136 N, -2 m
- landmark: The Lighthouse Stele (lighthouseStele) at 9480 E, -2010 N, 104 m
- landmark: The Wreck Pool (wreckPool) at 9530 E, -3020 N, -5 m
- secret: A pirate’s sea chest (isleChest) at 9811 E, -2915 N, 1 m, 216 m from a road
- secret: The founders’ jar (isleUrn) at 9475 E, -2011 N, 104 m
- secret: A diver on the reef (isleBones) at 8460 E, -2501 N, 0 m, 120 m from a road
- hidden: The Island That Breathes (hpTurtleIsle) at 9774 E, -3294 N, -12 m
- lone-place models (23, report "The lone places:"): Pearl Quay, the Leviathan boat's pier, the desert boat's pier, the cove boat's pier, the pier in the cove, the ring island's pier, the pearl divers' house, the divers' drying house, the divers' boat house, the Wreck Pool, the Island That Breathes, Grandfather Reef, the pavilion in the ring, the Pearl Palace, the harbour bell, the Lighthouse Stele, the pirates' hall, the pagoda over the steps, the pagoda on the north isle, the pavilion on the east isle, the pavilion on the south-east isle, the pavilion on the south isle, the pavilion on the north sand

## Terror, hunting grounds, king
- lair: Grandfather Reef (terror_thousandIsles) at 9118 E, -3026 N, -9 m
- hunt: The Coral Shallows (coralShallows) at 9326 E, -2138 N, 2 m, 56 m from a road
- hunt: The Pirate Cove (pirateCove) at 8346 E, -2680 N, 2 m, 66 m from a road
- king: the king's clearing on The Pirate Cove (pirateCoveKing) at 8299 E, -2671 N, 1 m, 106 m from a road
- plan hunts: coralShallows, pirateCove

## Caves and mines
- NO cavern built: the report has no "lies behind" line. Plan `mines` [[9420, -1760]], `mineName` "the jade cutting"; a mine mouth is only raised for a settlement of kind `mining` (Editor/FoothillsVillages.cs 221-226) and this land has none.

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): none checked

## Activities (kept places)
- report: "The kept places: 3 fish, 9 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 3 meeting, 10 ore, 6 seat, 3 secret, 5 wood; high land is over 50 m, hill land over 9 m (found in 8 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 6, bench 0, fish 3, land 3, herb 9, ore 10, wood 5, meeting 3, shelter 0; reserved in all 50
- herb: Morning Dew Lotus x6, Dragon Blood Grass x2, Blood Jade Ginseng
- ore: Spirit Jade x6, Minor Spirit Vein x2, Dragonvein Jade x2
- wood: Ironwood x2, Dragon’s Blood Tree x2, Fusang Wood
- seat (6): the seat over the harbour (8898 E, -1950 N, 56 m off road); the seat on the north sand (9179 E, -1614 N, 54 m off road); the seat above the rice steps (9543 E, -1776 N, 48 m off road); the seat by the lotus pool (9534 E, -3187 N, 98 m off road); the seat facing the mainland (8836 E, -1719 N, 40 m off road); the seat by the coral (9377 E, -2331 N, 46 m off road)
- fish (3): the bank on the Crescent Quay (8800 E, -1949 N, 16 m off road); the bank at Netmend (9069 E, -1690 N, 24 m off road); the bank in the ring (9556 E, -3032 N, 40 m off road)
- land (3): the plot over the north sand (9057 E, -1733 N, 12 m off road); the plot at Goldsteps (9347 E, -2197 N, 82 m off road); the plot on the ring island (9775 E, -3086 N, 22 m off road)
- workbench (outdoor `bench` sites): 0
- report: "no room for a clearing by the road (meeting_thousandIsles_2): 0 places would do, 0 tried for a way there"
- report: "no room for a clearing by the road (meeting_thousandIsles_4): 1 places would do, 1 tried for a way there"
- report: "no room for a clearing by the road (meeting_thousandIsles_5): 0 places would do, 0 tried for a way there"
- report: "no room for a clearing by the road (meeting_thousandIsles_6): 0 places would do, 0 tried for a way there"
- report: "no room for a rain shelter (shelter_thousandIsles_0): 0 places would do, 0 tried for a way there"

## Roads, borders, bridges
- report: "Roads: 22 (5.5 km), 4 bridges"
- report: "rain shelters: 0; out on the roads a roof is 30 m away on the whole, 155 m at the most, over 250 m along 0% of them"
- report: "Borders: 28 tile edges brought to their neighbours' ground, 9.2 ha moved, the most by 73 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 2.5% of the square"
- report: "Steepest-rising tile: T-38_7, 151 m from its lowest to its highest point"
- main roads (name, length, steepest): the Crescent Quay 132m 13%; the west road 1038m 13%; the east road 546m 13%; the north shore road 1004m 13%; the path in the cove 158m 22%; the ring road 304m 22%
- walk `thousandIsles-town`: clear both ways (`chain-after4.txt`)

## People
- report: "The villages' people: 231 (73 in the fields, 62 at work in the yards, 18 at the stalls, 0 at the gates, 64 neighbours and children, 14 walking the roads)"
- report: "homes: 328 people with a door of their own among 111 (50 more sit too high over the street), on average 36 m away, at most 117 m; 33 with no way home (they leave out of sight; found by each look: 303, 328, 328); 12 taken out of corners nobody could have walked into; 37 steps round things in the way, 2 with no room to"
- report: "People: 143 in Cloudrest (16 keepers and customers, 0 at doors, 0 guards, 11 on benches, 22 at the tea seller's and the herb trays, 1 at wells, beds and goods, 72 talking, 21 children, 0 walking the streets, 0 guards on patrol, 0 going round the stalls, 0 on the road to the sect)"
- village-check Pearlhaven: 161 people, 0 walk into something, 0 >30 cm off ground (worst 0.18 m), 0 no way home; 0/30 country houses blocked; camera 19 of 1584 looks blocked (1.2%)
- village-check Goldsteps: 38 people, 0 walk into something, 0 >30 cm off ground (worst 0.13 m), 0 no way home; 0/15 country houses blocked; camera 1 of 728 looks blocked (0.1%)
- village-check Netmend: 36 people, 0 walk into something, 0 >30 cm off ground (worst 0.10 m), 0 no way home; 0/9 country houses blocked; camera 5 of 640 looks blocked (0.8%)
- village-check Lotus Ring: 32 people, 0 walk into something, 0 >30 cm off ground (worst 0.12 m), 0 no way home; 0/11 country houses blocked; camera 2 of 600 looks blocked (0.3%)
- way-check: "Walks: 387 of 362 people past 254 things; 1 people's walks touch one."

## Outstanding problems recorded
- place-check: "Lone places: 102 ways walked, 1 cut short"
- place-check: "STUCK  the divers' walk, there: falls, at 8705.2 E, -2512.0 N, 0.2 m"
- road-check: "Roads: 62 ways walked, 0 cut short"
- way-check: 1 people's walks touch a prop (goodsBarrels x1); first: "person 221 (merchant, Lift) home: goodsBarrels at (-9299.9, 4.2, 2064.5), middle of the body 0.21 m from it at (-9300.4, 4.7, 2063.7), way of 29"
- camera-check: "Camera: 236 places, 1888 looks, 710 shapes. Blocked before 43 (2.3%), now 0 (0.0%). Nearer than 1.2 m 2.2%, on average 5.2 m back of 5.5."
- report (steep path > 25%): "the path to the pagoda over the steps, from 9624 E, -1840 N: 34 m, steepest 28%, 0 bridges"
- report: "The Lighthouse Stele is come to from 6.0 m off, 90 degrees round: there is no room nearer"

## Assessment (from the code and reports)
- The "33 with no way home" on the report's `homes:` line are almost certainly the phantom "Cloudrest" townsfolk this land does not have: with no city in the plan, `NoCity()` (Editor/FoothillsCity.cs 97-101) parks the market square at 1,000,000 m, and `MarketDress()` (FoothillsMarket.cs 111-121) and the square's benches (StreetTrees, FoothillsGarden.cs 322-340) are still placed round it; `Seated`/`TeaCompany`/`Working` (FoothillsPeople.cs 276-332) then stand people there. `People:` line: 11 on benches + 22 at the tea seller's + 1 at wells = 34. Nobody can walk 1,000 km to a door, they are neither InCity nor InCountry so `Leave()` keeps them, and they ship in the Crowd with an empty `home`. They are never drawn (Crowd shows people within 70 m). Every settlement in village-check shows 0 with no way home. See NPC-ROUTES-AUDIT.md. (one found a door).
- 0 rain shelters and only 3 of the planned meeting clearings ("no room for a clearing by the road" four times). Isles have no road borders; their links are boat piers (Leviathan, desert and cove boats).
- No mine or cavern although the plan names "the jade cutting".
- Earlier in-game check (chain-after2, 02:12) had "FAIL landmark pearlQuay moved 9434.6 m aside" and "FAIL landmark wreckPool moved 9977.9 m aside". The 06:58 check after the rebuild is 0 wrong of 50.
- The divers' walk "falls" (place-check).

Status: Reviewed (from reports and plans only; not seen in game)

## Rebuilt 2026-12-18 night (priorities 9 and 10)
Status: **Tested** by the builder's report, Unity's checks and the game's kept-place and border walks (pack: the last but one, 00:36 on 2026-12-19). Nobody was watched going home.
- People with no way home: 33 -> 0. The 33 were the tea-house company and street-bench sitters of a city this land does not have, kept at a point off the map (`e9f0e770`).
- Unity: ways 102, 1 cut short (the divers' walk falls at 8705 E, -2512 N, as before); roads 62, 0. Game: kept places 0 wrong of 50. On the rebuild before this one a melon cart stood in the way to a Spirit Jade spot; see `KNOWN-ISSUES.md`.

## Second look, on paper (2026-12-22)
The faults of `SECOND-LOOK-6-8.md` looked for in this land's prepared plan (`prep/plans/thousandIsles.json`) and views, before its first build. Measured on the last dry run by script; nothing built, nothing seen in game.
- Halts: every halt had the same six pieces. Each now has its own set, at spots already measured clear of the road (racks, wood piles, fires and crates left out: near a village those bring a worker).
- Water walks: no zigzag stone walk in this land. Hidden finds: each has a view from 3 m off, a little to one side.
- Gates and roads: clear, no trench. The divers' boards turn a square corner at 8690, -2512: view `divers-turn`.
- Trees come out from before the palace, the lotus pavilion, the harbour bell and the lighthouse stele (`clear`). The ring island's trees stand in groups (`clumps` 0.38).
- Arrival: the street up to the palace, very good in the old picture, not changed.

## Built and played by the checks, 2026-12-22 (`fb6b1ee7`, pack of 15:52)
Status: **Tested.** White and shell-pink houses, coral arches, the island that rises and falls (its story passes).
- Kept places 0 wrong of 51, stories 2 wrong of 14 (`unpaintedBoards/bare`, `touchNose/night`: never offered). All 32 pictures seen by me.
- Second round, **draft, not tried or built**: a clear forecourt before the palace steps, Netmend's halt out of the crowd. The divers' walk's corner is not settled.

## The last round (2026-12-23, run n16a)
Built 2026-12-23, in the pack of 01:46, pushed, not deployed. Unity and game checks: `TEST-RESULTS.md`, top. Pictures seen by me and, blind, by a sub-agent: no broken place.
- The divers' boardwalk meets at its corner and the rice water lies flat.
- Open: the lost diver lies on a hill and Netmend's halt is cramped (`isles-halt-and-diver.patch`); 4 clearings and shelters found no room.

## Where it stands, 29 December 2026

Short paths: O/ = `unity/out/overhaul/` (main folder), T/ = `unity/out/` in the `world-save` tree. "Tour" means `places-tour.txt`: the check sets a test cultivator down at a place and runs its activities. It proves neither a walk there nor how it looks.

**What changed since the last section above:**
- New places got people and activities (17bc2d78) and daily work told differently (ec9d045e), drafts; different asks by place (f2463aca).
- Grandfather Reef can shake once rebuilt (49882f17). Stair, fort, wreck way and pirate village pieces made (4ad2c466, f72fd91c).
- Built with all new places, every house of today kept its spot (884c006b); built again 28 Dec (5c60897c).
- The 28 Dec plan (prep/d2/thousandIsles.md): boat to the wreck, cliff pagoda and stair, wreck holds, sea fort, shallow wreck, two meeting yards.
- Reef shark: left in place, then 25 good spots found and a patch written (f9fd104d, b26ddeae). Three landing stages reach sand (7a4c11c1); beach no longer cut off (9846f5fb).
- Pearl divers dive and are watched, also in deep water (c15859d1, 4ec1c5b0, 65f7308e); coral keeps its colours (a874480f).
- Land patch of 28 Dec: only one to four things that had no room.

**Today's numbers** (T/thousandIsles-report.txt, written this morning; it may be of the build being made now): 190 houses on town and country paths. 248 village people; 439 have a door, 2 have no way home (L1141 says 0), 36 taken out. No room for 3 things (two named: a paddle and a race pennant). Placed: the living island and 3 secrets. No line on roads cut short.

**Seen in the game** (checks and pictures; no motion or sound judged):
- Towns, palace, shallows, cove and island are pictured (L2433-L2443; O/b3a/views-thousandIsles/).
- Listed stories pass (F193, L2506; O/f1/qi-thousandIsles.txt.log). Fishing boats go out and home (L2475; O/e1/boats.txt.log).
- The island breathes and carries whoever stands on it (O/g1-play/isle.txt.log). Harbour bell answers a press (O/g2-play/harbourbell.txt.log).
- Pools, wreck, barnacles, reefs and fish seen (L2224, L2469, L2223, L2466, L2478; T/e1/plan-rows/).
- Tour in World-e2: 49 pass, 2 fail (Keelrest set down in Ember Wastes; the late boat), 13 to look at (T/e2/play-thousandIsles-10/places-tour.txt).
- The wreck's holds are now walked into but FAIL for fewer than three things to look at (T/e2/under.log).
- The terror has its own way of fighting, a second one every third blow, and it is in a played pack (L3489, marked done at 07:28 today; code HerdWays.cs, commit 73c6b066).
- Anything built only in the 29 December packs: World-e3 is being built and nobody has seen it.

**Still open** (best first; ledger/OPEN-BY-WHAT-CLOSES.md says what closes each group):
- L2497: wreck holds open, too little to see
- L2487 L2485.3: reaching places by boat without a sword
- L2472 L2471: cliff pagoda and sea fort, need pictures
- L2499: pirate village in a hollow rock
- L2465: divers at work seen from the side
- L2454 L2470 F198: pirate hulk and camp with people round it
- L2452 L2477 L2226: empty water: boats, birds, fish
- L2512 L3442: Reef's surprise and where the shark hunts
- F197 F199 F199.1 F199.3 F199.4 F199.6 F199.7 F198.1: isles' trades and places, part answered
- L2450 L2464 L2467 L2473 L2508 F201 F209.2: meeting places, lagoon, treasure, unnamed island
- L2505 L2509 F207 F200.1: false map, strange tide, bowing fishermen, ferry
- L0036 L0076 L3687 L3990: doors, owner's play, ear; this file

**Work order:**
1. Fill the wreck holds to three or more sights and rerun the under check (L2497). Kit and code; build if the room changes.
2. Mend Keelrest and late-boat tour failures and the 2 with no way home (L1141). Plan and code.
3. Pictures: pagoda, fort, hulk camp, divers, boat to the wreck (L2472, L2471, L2454, L2465, L2487). Look.
4. Birds and boats on empty water, shark in its lagoon (L2452, L3442). Code, land build for the shark.
5. Pirate village (L2499): words to the owner, then kit and land build. Owner first.
6. False map and tide stories (L2505, L2509). Code; owner reads.
