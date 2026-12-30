# 08 Mirage Sands (`mirageSands`)

## State after session 22 (2026-12-22, runs g6a and g6b, third build after them)
Built three times. The third build is in the lands 9 to 12 pack: kept places right, changed places looked at. Everything under this section is older (2026-12-19) and is kept for reference.
- Ninewells Oasis (289 people), Palm Gate 46, Potters' Shade 43, Glasswind 34, Saltferry 34, Green Edge 42: mud brick with domes and awnings (`homesMirage`, 41 models). In the first pack Ninewells was still mostly tiled town houses; `"keep": "market"` was the cause and is gone.
- The dunes are open sand with trees in clumps (`"clumps": 0.62`, a new word in a patch: trees between the clumps are taken last, so no kept place moves).
- Landmarks redrawn: Queen's Watcher (lying), King's Dial, half-buried gate, Nine Wells, buried court and caravan, noon tomb, rock window, sun pagoda.
- The pagoda is reached by a square stone walk (8 bends, 60 m). Green borders fade over a long way, now drier.
- Three hidden finds of its own: sandUrn, sandBones, sandChest.
- Kept places 66, none moved between the two builds.
- Left: sand columns stand at nine places; the caravan's sand mounds are flat facets; the flat shore by sandChest is a one-metre staircase (`FoothillsGround.cs`, SeaWater, every coast); two people's walks home find no way round something (6632 E, -3820 N; 6496 E, -3909 N). The Queen's Watcher standing up: later (`OWNER-DECISIONS.md`, 17).
- The Buried Court's door is open to view. Left as well: `sandUrn` stands inside the Watcher and cannot be seen; trees beside the border columns; saw teeth in the rice water by Ninewells.

## Work order (2026-12-19)
Kinds: B = builder (needs the land rebuilt unless said), R = run-time (a pack, no land rebuild). "Recheck" = from older pictures or reports before the 2026-12-18 pack, or not seen today.

Faults, most noticed first:
1. Crags and the window rock are stacked brick drums, not rock. VISUAL-AUDIT B8 (older pictures, recheck). Needs a new Blender prop; B, rebuild yes.
2. The town is a green grid of identical houses in the desert, and the wide view is half jungle. VISUAL-AUDIT B8 (older). B (generator), rebuild yes. Large; do last.
3. The Queen's Watcher lies on her back; the lore says standing with a raised hand. Her urn stands 5.5 m from the middle of a 74 m model and is searched from 15.5 m off. SECRETS.md. B (new model), rebuild yes. Large; owner's call whether to remodel.
4. Glasswind back street is cut short at its first step by a street prop, 10 m from the mine. Region file, KNOWN-ISSUES (still open, as before the rebuild). B, rebuild yes.
5. The lake walk is stuck 2.7 m short at 6516 E, -3511 N on the ground mesh. Region file (as before the rebuild). B, rebuild yes, shares with 4.
6. A merchant (Lift) at 6615 E, -3835 N walks home into an open-fronted house; a porter at 6166 E, -2762 N has no way home. KNOWN-ISSUES, rebuild note. B, rebuild yes.
7. The Caravan That Arrived shows wagons with no camels or drivers; the Dead King's shadows at midnight and the Queen's gaze are not done. SECRETS.md. B (props) for the first, R for the others.
8. The tomb that shows at noon (the terror's lair) is a model only: nothing to go into. CAVES-AUDIT. B, rebuild yes. The terror is reached from 11.5 m off.
9. Six kept places, the terror among them, are reached from 7.5 to 17.5 m off; four paths over 25% (Half-Buried Gate 320 m at 27%). Region file. Not seen on foot.
10. The list of the nine wells has no "fourth well" (first, second, third, fifth to ninth). Region file lone places. Recheck in game, it may be the town well.
11. Desert scrub is sprinkled evenly; 0 bridges; the sounds are the Foothills' (no desert wind bed). VISUAL-AUDIT (older), SYSTEMS-AUDIT. R for the sound, B for the scrub.
12. The sun-gold cuttings were cut off by a neighbour's fence: FIXED (`ba2f5071`). Children's rings now keep off fences. The 32 phantom people with no way home: FIXED (`e9f0e770`).
No named person lives here; the region has no sect.

At standard:
- Ninewells Oasis: a green town round water in a hard desert; the wells, the palms and the caravan yards each look like themselves, and no row of copied houses.
- The dunes read as sand, wind and rock that is rock; the crags are not drums.
- The Queen's Watcher is a huge woman you can look back at from her shoulder; her urn lies in the sand at her back, where you can see it.
- The Half-Buried Gate, the Dial and the Buried Caravan have sand round them and something that moves or tells the hour.
- The tomb mouth at noon is a mouth you can stand in front of and look into.

Suggested order: (a) one rebuild for 4, 5, 6, 8, 1, and 7's props. (b) 3 and 2 as their own rebuilds, if the owner wants them. (c) One pack for the desert wind bed, the Dial and the Watcher's gaze (7, 11).

Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/mirageSands-report.txt` 12-18 04:13 (before pack)
- `unity/out/mirageSands-place-check.txt` 12-18 06:14 (before pack)
- `unity/out/mirageSands-road-check.txt` 12-18 06:15 (before pack)
- `unity/out/mirageSands-way-check.txt` 12-18 06:13 (before pack)
- `unity/out/mirageSands-village-check.txt` 12-18 06:13 (before pack)
- `unity/out/mirageSands-camera-check.txt` 12-18 06:16 (before pack)
- `unity/out/mirageSands-place-ways.txt` 12-18 04:08 (before pack)
- `unity/out/mirageSands-road-ways.txt` 12-18 04:13 (before pack)
- plan `Assets/World/Regions/mirageSands.json` 12-17 05:38 (before pack)
- in-game kept-place check: `batch-...-sites-mirageSands/savecheck-sites.txt` 12-18 07:02: "mirageSands: 0 wrong of 66"

Held by: no sect. Neighbours (src/data/map.ts): emberWastes, fallenBattlefield, venomJungle, southernWilds, thousandIsles. Tiles: 116 (mortal-world-report.txt).

## Settlements
- town of arrival: Ninewells Oasis at [6518.0, -3836.0] (plan `town`)
- Ninewells Oasis, kind `merchant`, at [6518.0, -3836.0], radius 112; levelled to 4.4 m, from 17 m in the rough world, eased over 60 m; people (village-check) 165
- Palm Gate, kind `merchant`, at [6286.9, -3579.8], radius 50; levelled to 5 m, from 15 m in the rough world, eased over 55 m; people (village-check) 41
- Potters' Shade, kind `farming`, at [6739.1, -3553.0], radius 46; levelled to 5 m, from 10 m in the rough world, eased over 50 m; people (village-check) 41
- Glasswind, kind `mining`, at [5990, -2230], radius 44; levelled to 12 m, from 10 m in the rough world, eased over 60 m; people (village-check) 32
- Saltferry, kind `merchant`, at [7985, -2830], radius 46; levelled to 14 m, from 10 m in the rough world, eased over 60 m; people (village-check) 35
- Green Edge, kind `farming`, at [6180, -4000], radius 50; levelled to 9 m, from 16 m in the rough world, eased over 60 m; people (village-check) 47
- report: "Glasswind: strung along its road (137 m from the middle), a back street on the higher side"
- report: "Saltferry: strung along its road (39 m from the middle), a back street on the higher side"
- report: "Green Edge: strung along its road (104 m from the middle), a back street on the higher side"
- report: "Palm Gate: a shrine at its heart"
- report: "Potters' Shade: a shrine at its heart"
- report: "in all: 252 footprints, 0 pieces of city wall and towers"
- report: "villages and farms: 90 fenced yards, 68 fields and orchards, 13 farmsteads, 2 hillside of rice terraces"
- insides: farms, roads and gate suburbs: 9 of 9 buildings can be gone into | Glasswind: 14 of 15 buildings can be gone into; scenery: countryStore 1 | Green Edge: 18 of 22 buildings can be gone into; scenery: countryStore 4 | Ninewells Oasis: 142 of 142 buildings can be gone into | Palm Gate: 27 of 27 buildings can be gone into | Potters' Shade: 21 of 25 buildings can be gone into; scenery: countryStore 4 | Saltferry: 19 of 19 buildings can be gone into | the sect: 0 of 0 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 0 of 0 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: The Half-Buried Gate (halfBuriedGate) at 5503 E, -3674 N, 40 m
- landmark: The Queen’s Watcher (sandQueenStatue) at 7480 E, -3120 N, 27 m
- landmark: The Dead King’s Sundial (deadKingsDial) at 7060 E, -2560 N, 25 m
- secret: The watcher’s offering (sandUrn) at 7475 E, -3121 N, 27 m
- secret: A man who followed the second oasis (sandBones) at 7316 E, -2470 N, 37 m, 422 m from a road
- secret: A grave robber’s stash (sandChest) at 8269 E, -3033 N, 0 m, 268 m from a road
- hidden: The Caravan That Arrived (hpBuriedCaravan) at 5060 E, -2660 N, 27 m
- lone-place models (69, report "The lone places:"): the Sun Pagoda, the Pearlhaven boat's pier, the Buried Court, the Queen's Watcher, the Dead King's Sundial, the Caravan That Arrived, the Half-Buried Gate, the tomb that shows at noon, the window in the rock, columns in the sand, columns in the sand, columns in the sand, columns in the sand, the caravan yard at Palm Gate, the caravan yard at Saltferry, the carriers' shade, the ferry passengers' shade, the pagoda above the coast, the first well, the second well, the third well, the fifth well, the sixth well, the seventh well, the eighth well, the ninth well, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red rock, red r ...

## Terror, hunting grounds, king
- lair: The Thirst That Walks (terror_mirageSands) at 5408 E, -3386 N, 37 m
- hunt: The Glass Dunes (glassDunes) at 6600 E, -2881 N, 35 m, 456 m from a road
- hunt: The Buried Court (buriedCourt) at 6096 E, -2954 N, 26 m, 54 m from a road
- king: the king's clearing on The Buried Court (buriedCourtKing) at 5993 E, -2959 N, 26 m, 80 m from a road
- plan hunts: glassDunes, buriedCourt

## Caves and mines
- report: "the mine: 6022 E, -2287 N"
- report: "cavernMine lies behind the sun-gold cuttings, 83 m down"

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): none checked

## Activities (kept places)
- report: "The kept places: 2 fish, 10 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 8 meeting, 11 ore, 6 seat, 3 secret, 12 shelter, 3 wood; high land is over 41 m, hill land over 30 m (found in 15 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 6, bench 0, fish 2, land 3, herb 10, ore 11, wood 3, meeting 8, shelter 12; reserved in all 66
- herb: Flame Heart Lily x6, Ember Root Ginseng x2, Sunfire Chrysanthemum x2
- ore: Spirit Cinnabar x6, Scorch Iron x2, Golden Essence Ore x2, Divine Sun Gold
- wood: Phoenix Parasol Wood x2, Phoenix Wutong Heartwood
- seat (6): the seat facing the gold pagoda (6463 E, -3509 N, 54 m off road); the seat on the high dune (6340 E, -3220 N, 162 m off road); the seat at the watcher's shoulder (7635 E, -3084 N, 364 m off road); the seat under the date palms (6762 E, -3711 N, 80 m off road); the seat above the island boats (7835 E, -2744 N, 68 m off road); the seat where the green begins (6026 E, -3870 N, 38 m off road)
- fish (2): the bank under the palms (6518 E, -3713 N, 54 m off road); the beach at Saltferry (8016 E, -2682 N, 82 m off road)
- land (3): the plot at Potters' Shade (7093 E, -3857 N, 48 m off road); the plot at Green Edge (5846 E, -3945 N, 36 m off road); the plot by Palm Gate (6549 E, -3473 N, 12 m off road)
- workbench (outdoor `bench` sites): 0

## Roads, borders, bridges
- report: "Borders: 5 roads run on into their neighbours' own"
- report: "Roads: 33 (11.5 km), 0 bridges"
- report: "rain shelters: 12; out on the roads a roof is 58 m away on the whole, 217 m at the most, over 250 m along 0% of them"
- report: "Borders: 49 tile edges brought to their neighbours' ground, 17.3 ha moved, the most by 355 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 0.7% of the square"
- report: "Steepest-rising tile: T-27_13, 51 m from its lowest to its highest point"
- main roads (name, length, steepest): the Lake Walk 342m 13%; the west shore 340m 13%; the east shore 340m 13%; the Ember road 1694m 13%; the old war road 1438m 13%; the jungle road 232m 13%; the road to the Southern Wilds 1146m 13%; the Saltferry road 1424m 13%; the coast road 1012m 13%; the ferry lane 124m 22%; the robbers' track 156m 22%
- report: "a gate over the Ember road at 6226 E, -3300 N"
- plan gate: road `ember` at [6222, -3300] model `tollFort`
- walk `mirageSands-venomJungle-battlefield`: clear both ways (`chain-after4.txt`)
- walk `mirageSands-venomJungle-jungle`: clear both ways (`chain-after4.txt`)
- walk `mirageSands-southernWilds-wilds`: clear both ways (`chain-after4.txt`)
- walk `mirageSands-town`: clear both ways (`chain-after4.txt`)

## People
- report: "The villages' people: 325 (95 in the fields, 80 at work in the yards, 31 at the stalls, 0 at the gates, 96 neighbours and children, 23 walking the roads)"
- report: "homes: 428 people with a door of their own among 160 (90 more sit too high over the street), on average 37 m away, at most 99 m; 33 with no way home (they leave out of sight; found by each look: 384, 418, 428); 3 taken out of corners nobody could have walked into; 71 steps round things in the way, 10 with no room to"
- report: "People: 141 in Cloudrest (16 keepers and customers, 0 at doors, 0 guards, 11 on benches, 22 at the tea seller's and the herb trays, 1 at wells, beds and goods, 70 talking, 21 children, 0 walking the streets, 0 guards on patrol, 0 going round the stalls, 0 on the road to the sect)"
- village-check Ninewells Oasis: 165 people, 0 walk into something, 0 >30 cm off ground (worst 0.11 m), 0 no way home; 0/48 country houses blocked; camera 14 of 1832 looks blocked (0.8%)
- village-check Palm Gate: 41 people, 0 walk into something, 0 >30 cm off ground (worst 0.11 m), 0 no way home; 0/9 country houses blocked; camera 6 of 864 looks blocked (0.7%)
- village-check Potters' Shade: 41 people, 0 walk into something, 0 >30 cm off ground (worst 0.09 m), 0 no way home; 0/20 country houses blocked; camera 3 of 488 looks blocked (0.6%)
- village-check Glasswind: 32 people, 0 walk into something, 0 >30 cm off ground (worst 0.08 m), 0 no way home; 0/13 country houses blocked; camera 0 of 480 looks blocked (0.0%)
- village-check Saltferry: 35 people, 0 walk into something, 0 >30 cm off ground (worst 0.10 m), 0 no way home; 0/6 country houses blocked; camera 5 of 752 looks blocked (0.7%)
- village-check Green Edge: 47 people, 0 walk into something, 0 >30 cm off ground (worst 0.06 m), 0 no way home; 0/17 country houses blocked; camera 2 of 720 looks blocked (0.3%)
- way-check: "Walks: 508 of 463 people past 306 things; 4 people's walks touch one."

## Outstanding problems recorded
- place-check: "Lone places: 140 ways walked, 1 cut short"
- place-check: "STUCK  the lake walk, there: can go no further, 2.7 m short of the next point (Ground -26,13: Ground -26,13), at 6516.3 E, -3511.1 N, 0.6 m"
- road-check: "Roads: 112 ways walked, 2 cut short"
- road-check: "STUCK  the back street in Glasswind from 6027 E, -2278 N, there: can go no further, 2.2 m short of the next point (Street props: COL_0), at 6027.3 E, -2278.1 N, 12.5 m"
- road-check: "STUCK  the back street in Glasswind from 6027 E, -2278 N, back: can go no further, 1.2 m short of the next point (Street props: COL_0), at 6026.7 E, -2276.8 N, 12.4 m"
- way-check: 4 people's walks touch a prop (goodsBarrels x4); first: "person 236 (townswoman, Lift) home: goodsBarrels at (-6511.1, 4.2, 3861.7), middle of the body 0.21 m from it at (-6511.9, 4.6, 3861.8), way of 18"
- camera-check: "Camera: 346 places, 2768 looks, 906 shapes. Blocked before 31 (1.1%), now 0 (0.0%). Nearer than 1.2 m 0.4%, on average 5.2 m back of 5.5."
- report (steep path > 25%): "the path to the lake walk, from 6529 E, -3452 N: 66 m, steepest 28%, 0 bridges"
- report (steep path > 25%): "the path to the Half-Buried Gate, from 5467 E, -3988 N: 320 m, steepest 27%, 0 bridges"
- report (steep path > 25%): "the path to the caravan yard at Saltferry, from 8000 E, -2982 N: 38 m, steepest 29%, 0 bridges"
- report (steep path > 25%): "the path to the pagoda above the coast, from 7961 E, -3392 N: 96 m, steepest 29%, 0 bridges"
- report: "The Half-Buried Gate is come to from 11.5 m off, 180 degrees round: there is no room nearer"
- report: "The Queen’s Watcher is come to from 17.5 m off, 180 degrees round: there is no room nearer"
- report: "The Dead King’s Sundial is come to from 13.0 m off, 90 degrees round: there is no room nearer"
- report: "The Caravan That Arrived is come to from 7.5 m off, 180 degrees round: there is no room nearer"
- report: "The Thirst That Walks is come to from 11.5 m off, 180 degrees round: there is no room nearer"
- report: "The watcher’s offering is come to from 15.5 m off, 60 degrees round: there is no room nearer"

## Assessment (from the code and reports)
- The "33 with no way home" on the report's `homes:` line are almost certainly the phantom "Cloudrest" townsfolk this land does not have: with no city in the plan, `NoCity()` (Editor/FoothillsCity.cs 97-101) parks the market square at 1,000,000 m, and `MarketDress()` (FoothillsMarket.cs 111-121) and the square's benches (StreetTrees, FoothillsGarden.cs 322-340) are still placed round it; `Seated`/`TeaCompany`/`Working` (FoothillsPeople.cs 276-332) then stand people there. `People:` line: 11 on benches + 22 at the tea seller's + 1 at wells = 34. Nobody can walk 1,000 km to a door, they are neither InCity nor InCountry so `Leave()` keeps them, and they ship in the Crowd with an empty `home`. They are never drawn (Crowd shows people within 70 m). Every settlement in village-check shows 0 with no way home. See NPC-ROUTES-AUDIT.md. (one found a door).
- Lake walk stuck on the ground mesh; the Glasswind back street is blocked by a street prop both ways.
- Six kept places, the terror among them, are approached from 7.5-17.5 m off; four paths are over 25%.
- 0 bridges; only 1 plan gate.
- The kept-place check (07:02) is after the rebuild (04:13).

Status: Reviewed (from reports and plans only; not seen in game)

## Rebuilt 2026-12-18 night (priorities 9 and 10)
Status: **Tested** by the builder's report, Unity's checks and the game's kept-place and border walks (pack: the last, 2026-12-19). Nobody was watched going home.
- People with no way home: 33 -> 1. The 32 gone were the tea-house company and street-bench sitters of a city this land does not have, kept at a point off the map (`e9f0e770`).
- Unity: ways 140, 1 cut short (the lake walk, as before); roads 112, 2 cut short (the back street in Glasswind at the mine, as before); people walking into something 0 -> 1 (a merchant at 6615 E, -3835 N whose way home touches an open-fronted house). Game: kept places 0 wrong of 66. One porter at 6166 E, -2762 N has no way home.
- Children's play rings in the town and the villages keep off fences (three children ran through a field fence on the first rebuild). The mine at Glasswind: see `TEST-RESULTS.md`.

## The last round (2026-12-23, run n16a)
Built 2026-12-23, in the pack of 01:46, pushed, not deployed. Unity and game checks: `TEST-RESULTS.md`, top. Pictures seen by me and, blind, by a sub-agent: no broken place.
- Stories pass. The five border pairs blend; dunes, columns and the buried court are right.
- Open: Saltferry's street lies about a metre lower than the houses on one side (`prep/faults/saltferry-level.patch`); hard sand heaps, lantern strings and the red yard have drafts too. The urn at the Queen's Watcher passes its check but no picture shows it.

## Where it stands, 29 December 2026

**What changed since the last section above:**
- Mirage was built again with everything of today in its place and its wells clear of fences (TREE 5c60897c, f40cb3cd).
- Dry trees and palms stand at the edges, footprints mark the dunes (MAIN 72210ecb, f1fe29bf, TREE 24927b44).
- Ridges must be evened after the houses stand, or houses move (MAIN 610e73b3).
- The land was judged line by line (TREE f3f25652); the field at Green Edge waits for the layout (TREE 56a18a38).
- The plan on paper: taller dunes, a hidden valley, awnings, water domes, salt pans, caravan remains (prep/d2/mirageSands.md); most are in the lands of 28 December (TREE patches/land-README.md).
- The watcher's bow and sun-bleached timber are ready for World-e3 (MAIN f439c06b, TREE 54855171, 8a729390); Mirage is not built again for it. World-e3 is being built and nobody has seen it.
- Report numbers are from TREE/unity/out, written in the night of 29 December for the lands of World-e2 (packed 05:14, Sessions/2026-12-29.md). 557 people with a door, 0 without a way home. Things without room: 1 (mirageSands-report.txt). Checks of 28 December, older than the report: nobody walks into anything; 0 road and place walks cut short (mirageSands-village-check.txt, -road-check.txt, -place-check.txt).

**Seen in the game:** (ledger rows marked done; pictures are still pictures, nothing heard)
- Buried ruins in a line, watchtower, water dome, salt pans, caravan yard (steam-lore e1/plan-rows mirageSands-6 to -16; L2114, L2127, L2130, L2132, L2135).
- Buried wagons, a dry bed, a walled valley with palms (e1/plan-rows; L2147, L2126, L2166).
- Pieces of the caravan alone in the sand (e2/plan-front, L2149); wheel tracks (unity/out/overhaul/g1/look/paint1.jpg, L2128).
- Sundial shadow and the story at noon and midnight (L2153, L2157.3); mirage stories pass (f1/qi-mirageSands.txt.log, F134).
- Expansion places open their pages in World-e2: 50 PASS, 0 FAIL (TREE/unity/out/e2/play-mirageSands-10/places-tour.txt).

**Still open:** (best first)
- L0068: the land review has not been played
- L2122: big sweeping dunes, built; take picture
- L2123: wind shaped ridges, take picture
- L2141: the oasis should look precious
- L2134: districts half buried above ground
- L2168: buried dungeon rooms and collapse count
- L2139: a purpose for each well
- L2155: shadow should open a passage, owner
- L2165: why the Watcher faces away
- L2112: scattered stones in the land's yellow
- L2456: square wet edge along the shore
- L3908: desert trees for visual cohesion
- L3058: a secret meeting room
- L3372: a bookshelf that opens
- L1446: bleached houses need their pictures
- F138.5: a caravan yard in Ninewells or Palmgate
- F139.3: shade parts still open
- F140.2: salt flats parts still open

Also open for this land, by what closes them (ledger/OPEN-BY-WHAT-CLOSES.md):
- close with their parts: F138 F139 F140 F143 F294 F268
- the owner: F139.6 L3485 L3683
- close with an expansion row: F140.5 F140.6 L2944 L2992 L2994 L3788
- a run that exists: F146
- a kit piece or land: L1151.4

**Work order:**
1. Look: dunes, ridges, oasis, trees, shore (L2122, L2123, L2141, L3908, L2456). A look.
2. Run: the court and district rooms (L2168, L2134, L3058). A run that exists.
3. World-e3 pictures: bow and bleached houses (L1446). A look.
4. The owner: wells, Watcher line, shadow passage (L2139, L2165, L2155). Owner.
5. Land build when Mirage is next built: stone colour, bookshelf, yard (L2112, L3372, F138.5). A land build.
6. Walk the land review (L0068). The owner.
