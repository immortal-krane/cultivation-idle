# 02 Willowmere Plains (`willowmere`)

Status (2026-12-22, session 21, run x1, commit `67836a68`): tidied with lands 1 to 4: the border country, the fisherman back on the planks, 57 rim yards worn to earth. Kept places 0 wrong of 65, 0 ways cut short, 0 people without a way home. Open: one person at Reed Landing walks into a house. Not played by hand. Detail: `SESSION-HANDOVER.md` session 21.

Status (2026-12-20, session 15, run r2, commit `54fe673e`): town close to standard, NOT fully. Landing planks 5 m (plan key "reach"); town rim dressed by `TownEdge()` (417 field rows, 28 scarecrows, 57 orchard trees, 19 stacks and piles, 527 hedge bushes; band 34 m inside the town radius to 30 m past it); lifters of goods stacks stand further out (walks touching a thing 7 -> 0); people 803; fisherman waits at reach - 1.5 m; ferry hull measured 0.9 m into the bank, grounded. Checks: borders worst 1.0 cm, kept places 0 wrong of 65, stories 0 wrong of 8, folk 85 PASS, hunts 24 PASS 0 FAIL. Seen: steps (Haiku and me, r1), boats, waystone (Haiku), field rows from the air (me, r2 t-air). Open: fenced-yard lawns still plain grass (t-edge2), no sheds or paddies, r2 landing not pictured, bench picture unclear. Guards kept by the owner. Detail: `SESSION-HANDOVER.md` session 15.

Status (2026-12-20, session 14, run q2, commit `0bd271db`): town much improved, NOT fully at standard. Water-town house family (9 models, `"style": "waterTown"` on the town in the plan; models used: wtBoardHouse 31, wtLoftHouse 27, wtMerchantHall 23, wtEarthCottage 18, wtShopLow 17, wtStoneHouse 15, wtReedCottage 10, wtTallHouse 9, wtShopTall 8 after the first rebuild). People in the town 287 -> 582 (190 walking the streets, 14 guards patrolling, 158 talking, 40 keepers and customers; 0 with no way home). Town greens on open ground (171 vegetable beds, 55 willows and bamboo, 3 wells, 68 racks, jars, wood and baskets, first rebuild's counts). Landing by the south bridge at -1860 E, -1414 N (22 m from the bridge; 3 boats, racks, lanterns, washing stones, reeds, 5 people, 24 m path, "10 stone steps down to a slab"). House variety and street people at standard in my view; edge lawn and the landing are not (planks long for a ~15 m canal; steps not seen in any picture). Checks (final): borders worst 1.0 cm; village 1 walks into something; 7 walks touch a thing; lone places 134 and roads 138, 0 cut short; kept places 0 wrong of 65; stories 0 wrong of 8. Frame time on town streets up about 0.3 to 1.2 ms. Detail: `SESSION-HANDOVER.md` session 14, `TEST-RESULTS.md`, `KNOWN-ISSUES.md`. The lines below are the older state (session 13) and the original work order.

Status (2026-12-20, session 13, run p3): IN PROGRESS. Lone places at standard by checks and pictures; town improved but NOT at standard (one white house style dominates, few visible people in the streets, no riverside dressing at the town bridge, no lane-lamp rule for an open town); hidden places beyond the five, people's day and side stories checked only by the automatic checks, not reworked. Nobody has played or heard any of it.

## Work order (2026-12-19)
Source marks: "seen" = on the 2026-12-18 build; "older, recheck in game" = from pictures or reports before the 2026-12-18 pack, or not seen today. Rebuild = the land must be rebuilt (about 7.5 min plus join and pack); run-time = script and pack only (about 80 s).

Faults, most noticed first (fault; source; kind; rebuild; shares with):
1. Town is a grid of identical white houses. VISUAL-AUDIT (B12 picture, older, recheck in game). Builder (town/house variety). Rebuild yes. Shares with fault 2 and 3.
2. The mill's wheel is on the back wall, none shows from the lane. KNOWN-ISSUES (seen) and OWNER-DECISIONS 3 (owner has not chosen: move the wheel or bend the lane). Builder. Rebuild yes. Shares with 1, 3.
3. Sunken ferry, Rain-Calling Stele and the roads are bare lawn with hard T-junctions. VISUAL-AUDIT (older, recheck in game). Builder (ground dressing, junction easing). Rebuild yes. Shares with 1, 2.
4. The Rice Mother and the lake walk are reached by a path of 28% (202 m and 12 m); the Rice Mother is come to from 4 m, "no room nearer". Report (before the pack, recheck in game). Builder (path grade, stand). Rebuild yes. Shares with 3.
5. The shepherd's lookout (willowCairn) and rain shelter 6 report "no room: 0 places would do". Report (before the pack; the kept-place check says 0 wrong of 64, so recheck whether they exist). Builder. Rebuild yes if missing.
6. Walkers touch props: 8 people's walks touch barrels or a lantern post; one person walks into resRichAOpen (3 down to 1 after the rebuild). way-check and village-check (older, recheck in game). Builder (prop clearance). Rebuild yes. Shares with 1.
7. The Silent Wheel: wheel seen turning in one pair of pictures, grinding and flour haze made but not heard or fully seen. TEST-RESULTS (seen for the wheel and haze; sound not heard). Run-time. Rebuild no.
8. No mine or cavern (the plan has a mine point and no name; no mining village). FEATURE-INVENTORY. Content gap, not a fault. Needs owner choice (see QUESTION in the quest draft).
9. Only 6 rain shelters (a roof is 41 m away on average): fine on the numbers. Report. Skip.
10. Report says "Cloudrest" for this land's counts. Harmless label (code). Skip.
Fixed, not open: 37 people with no way home (now 0, `e9f0e770`); borders and town walks clear both ways; kept places 0 wrong of 64.

At standard (what the main places should be done):
- Willowmere town: a market town of 285 people where streets differ (a mill street, a ferry street, a market square), not one repeated white house; the Rice Mother and Grandmother Willow read as old and loved, with ribbons and bowls.
- The Miller's Silent Wheel: from the lane the player sees the wheel turning dry over grass, hears it, sees flour at the door, and the wonder reads as strange, not as a house.
- Landmarks (Grandmother Willow, Rain-Calling Stele, Rice Mother) stand in worn ground with paths to them, not on bare lawn.
- The terror Mud-Jaw's bank and the sunken ferry read as one place: a wreck, reeds, a bank to stand on.
- No cave: the land is open water and paddies; that is its character unless the owner names a mine.

Suggested order:
1. Rebuild A (one rebuild): faults 1, 2 (after the owner picks), 3, 4, 5, 6. All builder, all this land.
2. Run-time pack (can go with any pack): fault 7 and any quest script from the draft.
3. Owner choices first: fault 2 (wheel or lane), fault 8 (a mine, yes or no).


Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/willowmere-report.txt` 12-17 22:30 (before pack)
- `unity/out/willowmere-place-check.txt` 12-17 23:28 (before pack)
- `unity/out/willowmere-road-check.txt` 12-17 23:30 (before pack)
- `unity/out/willowmere-way-check.txt` 12-17 23:26 (before pack)
- `unity/out/willowmere-village-check.txt` 12-17 23:26 (before pack)
- `unity/out/willowmere-camera-check.txt` 12-17 23:30 (before pack)
- `unity/out/willowmere-place-ways.txt` 12-17 22:18 (before pack)
- `unity/out/willowmere-road-ways.txt` 12-17 22:30 (before pack)
- plan `Assets/World/Regions/willowmere.json` 12-17 21:06 (before pack)
- in-game kept-place check: `batch-...-sites-willowmere/savecheck-sites.txt` 12-18 00:43: "willowmere: 0 wrong of 64"

Held by: no sect. Neighbours (src/data/map.ts): azureFoothills, soulValley, blackwindMarsh. Tiles: 150 (mortal-world-report.txt).

## Settlements
- town of arrival: Willowmere at [-1840, -1232] (plan `town`)
- Willowmere, kind `merchant`, at [-1840, -1232], radius 170; levelled to 7 m, from 6 m in the rough world, eased over 120 m; people (village-check) 285
- Reed Landing, kind `riverside`, at [-2690, -1400], radius 85; levelled to 2.4 m, from 7 m in the rough world, eased over 110 m; people (village-check) 66
- Paddyford, kind `farming`, at [-1060, -1780], radius 85; levelled to 7.5 m, from 6 m in the rough world, eased over 130 m; people (village-check) 59
- Dyke End, kind `farming`, at [-2000, -240], radius 70; levelled to 8 m, from 8 m in the rough world, eased over 110 m; people (village-check) 52
- Millrace, kind `riverside`, at [-1440, -950], radius 70; levelled to 8 m, from 6 m in the rough world, eased over 90 m; people (village-check) 51
- Goosewater, kind `farming`, at [-2050, -2050], radius 65; levelled to 7.5 m, from 7 m in the rough world, eased over 110 m; people (village-check) 53
- report: "Dyke End: strung along its road (0 m from the middle), a back street on the higher side"
- report: "Paddyford: a shrine at its heart"
- report: "Goosewater: a shrine at its heart"
- report: "in all: 449 footprints, 0 pieces of city wall and towers"
- report: "villages and farms: 219 fenced yards, 115 fields and orchards, 30 farmsteads, 0 hillside of rice terraces"
- insides: Dyke End: 18 of 22 buildings can be gone into; scenery: countryStore 4 | farms, roads and gate suburbs: 29 of 29 buildings can be gone into | Goosewater: 16 of 20 buildings can be gone into; scenery: countryStore 4 | Millrace: 20 of 20 buildings can be gone into | Paddyford: 27 of 31 buildings can be gone into; scenery: countryStore 4 | Reed Landing: 34 of 34 buildings can be gone into | Willowmere: 281 of 281 buildings can be gone into | the sect: 0 of 0 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 0 of 0 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: Grandmother Willow (grandmotherWillow) at -2194 E, -984 N, 7 m
- landmark: The Rain-Calling Stele (rainCallingStele) at -1501 E, -1966 N, 7 m
- landmark: The Rice Mother (riceMother) at -828 E, -1642 N, 3 m
- secret: The first bowl (willowUrn) at -826 E, -1637 N, 3 m
- secret: The miller’s strongbox (willowChest) at -2807 E, -107 N, 1 m, 680 m from a road
- secret: The shepherd’s lookout (willowCairn) at -1340 E, 180 N, 30 m
- hidden: The Miller’s Silent Wheel (hpMillersWheel) at -1611 E, -996 N, 6 m
- lone-place models (6, report "The lone places:"): the pagoda on the lake, Grandmother Willow, the Rain-Calling Stele, the Rice Mother, the Miller's Silent Wheel, the sunken ferry

## Terror, hunting grounds, king
- lair: Mud-Jaw, Eater of Ferries (terror_willowmere) at -2449 E, -1047 N, 2 m
- hunt: The Flooded Paddies (floodedPaddies) at -1343 E, -1730 N, 7 m, 120 m from a road
- hunt: The Willow Weir (willowWeir) at -1568 E, -730 N, 6 m, 54 m from a road
- king: the king's clearing on The Willow Weir (willowWeirKing) at -1610 E, -765 N, 6 m, 56 m from a road
- plan hunts: floodedPaddies, willowWeir

## Caves and mines
- NO cavern built: the report has no "lies behind" line. Plan `mines` [[-1300, -700]], `mineName` null; a mine mouth is only raised for a settlement of kind `mining` (Editor/FoothillsVillages.cs 221-226) and this land has none.

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): none checked

## Activities (kept places)
- report: "The kept places: 5 fish, 12 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 10 meeting, 2 ore, 5 seat, 3 secret, 6 shelter, 10 wood; high land is over 40 m, hill land over 8 m (found in 26 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 5, bench 0, fish 5, land 3, herb 12, ore 2, wood 10, meeting 10, shelter 6; reserved in all 64
- herb: Spirit Grass x6, Morning Dew Lotus x2, Jade Ginseng x2, Crimson Bloodvine x2
- ore: Spirit Copper x2
- wood: Peachwood x6, Spirit Wood x2, Purple Bamboo x2
- seat (5): the seat on the willow bank (-2347 E, -1113 N, 222 m off road); the seat by the great lake (-2880 E, -1586 N, 198 m off road); the seat on the old dyke (-1599 E, -1823 N, 58 m off road); the seat in the river wood (-1504 E, -286 N, 300 m off road); the seat above the paddies (-1280 E, -1354 N, 224 m off road)
- fish (5): the willow bank (-2383 E, -1050 N, 206 m off road); the lake shore (-2844 E, -1501 N, 112 m off road); the bank below the weir (-1849 E, -927 N, 30 m off road); the ford bank (-850 E, -1758 N, 130 m off road); the reed bank (-2160 E, -1061 N, 282 m off road)
- land (3): the plot by the willows (-1988 E, -910 N, 38 m off road); the plot among the paddies (-1599 E, -1997 N, 74 m off road); the plot by the lake (-2766 E, -1463 N, 28 m off road)
- workbench (outdoor `bench` sites): 0
- report: "no room for The shepherd’s lookout (willowCairn): 0 places would do, 0 tried for a way there"
- report: "no room for a rain shelter (shelter_willowmere_6): 0 places would do, 0 tried for a way there"

## Roads, borders, bridges
- report: "Borders: 4 roads run on into their neighbours' own"
- report: "Roads: 37 (14.2 km), 9 bridges"
- report: "rain shelters: 6; out on the roads a roof is 41 m away on the whole, 223 m at the most, over 250 m along 0% of them"
- report: "Borders: 51 tile edges brought to their neighbours' ground, 9.1 ha moved, the most by 70 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 0.1% of the square"
- report: "Steepest-rising tile: T5_-1, 30 m from its lowest to its highest point"
- main roads (name, length, steepest): the Azure Foothills road 1048m 8%; the Soul Valley road 1256m 4%; the Blackwind road 1162m 13%; the road from Cloudrest to Blackwind Marsh 1764m 13%; the lake road 824m 13%; the Paddyford road 832m 13%; the goose road 1406m 6%; the mill road 1374m 13%
- walk `willowmere-soulValley-soulValley`: clear both ways (`chain-after2.txt`)
- walk `willowmere-town`: clear both ways (`chain-after2.txt`)
- walk `willowmere-blackwindMarsh-blackwindTown`: clear both ways (`chain-after2.txt`)
- walk `willowmere-blackwindMarsh-blackwindFoothills`: clear both ways (`chain-after2.txt`)

## People
- report: "The villages' people: 483 (136 in the fields, 179 at work in the yards, 25 at the stalls, 0 at the gates, 96 neighbours and children, 47 walking the roads)"
- report: "homes: 648 people with a door of their own among 293 (131 more sit too high over the street), on average 35 m away, at most 146 m; 37 with no way home (they leave out of sight; found by each look: 588, 644, 648); 35 taken out of corners nobody could have walked into; 85 steps round things in the way, 2 with no room to"
- report: "People: 242 in Cloudrest (13 keepers and customers, 0 at doors, 0 guards, 13 on benches, 22 at the tea seller's and the herb trays, 2 at wells, beds and goods, 170 talking, 22 children, 0 walking the streets, 0 guards on patrol, 0 going round the stalls, 0 on the road to the sect)"
- village-check Willowmere: 285 people, 3 walk into something, 0 >30 cm off ground (worst 0.13 m), 0 no way home
- village-check Reed Landing: 66 people, 0 walk into something, 0 >30 cm off ground (worst 0.14 m), 0 no way home; 0/17 country houses blocked; camera 7 of 1440 looks blocked (0.5%)
- village-check Paddyford: 59 people, 0 walk into something, 0 >30 cm off ground (worst 0.07 m), 0 no way home; 0/25 country houses blocked; camera 4 of 1712 looks blocked (0.2%)
- village-check Dyke End: 52 people, 0 walk into something, 0 >30 cm off ground (worst 0.10 m), 0 no way home; 0/17 country houses blocked; camera 1 of 1192 looks blocked (0.1%)
- village-check Millrace: 51 people, 0 walk into something, 0 >30 cm off ground (worst 0.08 m), 0 no way home; 0/12 country houses blocked; camera 3 of 1272 looks blocked (0.2%)
- village-check Goosewater: 53 people, 0 walk into something, 0 >30 cm off ground (worst 0.07 m), 0 no way home; 0/16 country houses blocked; camera 3 of 1232 looks blocked (0.2%)
- way-check: "Walks: 753 of 690 people past 530 things; 8 people's walks touch one."

## Outstanding problems recorded
- place-check: "Lone places: 124 ways walked, 0 cut short"
- road-check: "Roads: 138 ways walked, 0 cut short"
- way-check: 8 people's walks touch a prop (goodsBarrels x7, postLanternRed_LOD0 x1); first: "person 381 (farmer, Lift) home: goodsBarrels at (1994.4, 7.1, 1281.8), middle of the body 0.21 m from it at (1993.5, 7.6, 1281.8), way of 27"
- village-check: "into Kit buildings: resRichAOpen/COL_0: person 150 (discipleFemale, Chat) home at -1855.0 E -1315.0 N"
- village-check: "into Kit buildings: resRichAOpen/COL_0: person 151 (townsman, Chat) home at -1854.0 E -1315.0 N"
- village-check: "into Kit buildings: resRichAOpen/COL_0: person 414 (farmer, Lift) home at -1868.0 E -1379.5 N"
- camera-check: "Camera: 44 places, 352 looks, 1130 shapes. Blocked before 7 (2.0%), now 0 (0.0%). Nearer than 1.2 m 0.9%, on average 5.1 m back of 5.5."
- report (steep path > 25%): "the path to the lake walk, from -2749 E, -1356 N: 12 m, steepest 28%, 0 bridges"
- report (steep path > 25%): "the path to the Rice Mother, from -766 E, -1458 N: 202 m, steepest 28%, 0 bridges"
- report: "The Rice Mother is come to from 4.0 m off, 0 degrees round: there is no room nearer"

## Assessment (from the code and reports)
- Largest open town (Willowmere, 285 people) but no walled city: `layout.city` is absent, so the land takes the phantom-square path. The "37 with no way home" on the report's `homes:` line are almost certainly the phantom "Cloudrest" townsfolk this land does not have: with no city in the plan, `NoCity()` (Editor/FoothillsCity.cs 97-101) parks the market square at 1,000,000 m, and `MarketDress()` (FoothillsMarket.cs 111-121) and the square's benches (StreetTrees, FoothillsGarden.cs 322-340) are still placed round it; `Seated`/`TeaCompany`/`Working` (FoothillsPeople.cs 276-332) then stand people there. `People:` line: 13 on benches + 22 at the tea seller's + 2 at wells = 37. Nobody can walk 1,000 km to a door, they are neither InCity nor InCountry so `Leave()` keeps them, and they ship in the Crowd with an empty `home`. They are never drawn (Crowd shows people within 70 m). Every settlement in village-check shows 0 with no way home. See NPC-ROUTES-AUDIT.md.
- No mine or cavern: plan `mines` [[-1300,-700]] and no `mineName`; no settlement is of kind `mining`.
- Only 6 rain shelters (most lands have 12); the report puts a roof 41 m away on average, so coverage is fine.
- Eight people walk through goods barrels or a lantern post on their way home (way-check). Three in Willowmere town walk into resRichAOpen (village-check).
- All border and town walks recorded clear both ways; the kept-place check (0 wrong of 64) is after the rebuild.

Status: Reviewed (from reports and plans only; not seen in game)

## Rebuilt 2026-12-18 night (priorities 9 and 10)
Status: **Tested** by the builder's report, Unity's checks and the game's kept-place and border walks (pack: 21:07). Nobody was watched going home.
- People with no way home: 37 -> 0. The 37 were the tea-house company and street-bench sitters of a city this land does not have, kept at a point off the map (`e9f0e770`).
- Unity: 124 ways to places, 0 cut short; roads 138, 0; people walking into something 3 -> 1. Game: kept places 0 wrong of 64.

## Session 13 (2026-12-20, commit `b57c5fae`, pushed, not deployed; save version 168, shape unchanged)
Two rebuilds; the final run is p3. Seen by Haiku and seen by me (the main session) are kept apart below.

Changes
1. Town houses along named lanes are relabelled shop, inn, craft or noble after the plots are laid, so no plot moved. 36 shop buildings now (shopCommonA 18, shopCommonB 14, shopRichA 3, shopRichB 1); farmHouseE 101 -> 52; the town is still 281 of 320.
2. Lone places dressed with paths: Grandmother Willow (bench, lantern, pot, flowers, reeds); rain stele (2 lanterns, bench, plum blossom, flowers, boulder); Rice Mother (path grade 28% -> 25%, 2 lanterns, sheaves, pot, flowers, reeds); Silent Wheel mill (new 76 m path at 6%, reached from the wheel side; quern, sheaves, hand cart, lamp, reeds); sunken ferry (new 610 m path, reeds, net rack, dead tree, boulder, red lamp).
3. Wayside things on Willowmere's roads through the plan flag "wayside": 144 things.
4. The builder now takes out a bench sitter with no door of their own (applies to every land at its next rebuild; would take out 2 of Azure's 3 such sitters). Willowmere: homes 660 with a door, 0 with no way home, 27 taken out. None of the old "14 people with no way home" lived in Willowmere; rebuild 1 briefly made 1 (an old woman on a new wayside bench), fixed in rebuild 2.

Side effects against the old land (dry run diff): fenced yards 219 -> 172; 2 seats moved (old dyke, above the paddies); Flooded Paddies hunt moved about 40 m; about 8 herb/ore/wood spots and 1 meeting moved; a 7th rain shelter; willowChest and the stele stayed.

Build checks (p3): land build 8.6 min; borders 386 edges, 0 over 2 cm, worst 1.0 cm; village 287 people, 1 walks into something (was 3 before the session); ways 6 touch one (was 8); lone places 130 walked, 0 cut short; roads 138, 0 cut short; camera 0.0% blocked; pack Succeeded 1487 s, 0 errors.

Game checks (p3, packaged game, fresh account): kept places 0 wrong of 65; border and town walks clear both ways; stories willowmere 0 wrong of 8 (firstBowl/told PASS, words after 1.1 s, also in p2), azureFoothills 0 wrong of 6; folk 85 PASS 0 FAIL; hunts 24 PASS 0 FAIL 0 LOOK; den 9 PASS 0 FAIL 1 LOOK (the usual fight-loot look); caves 26 PASS 0 FAIL. Willowmere views: w-mill-back 3.8 ms, w-ferry-near 3.0 ms. Run p2 (after rebuild 1) had the same borders and story results; its folk, hunts, den and caves checks were stopped unfinished by the main session. Run p1 was a scripts-only pack (87 s).

Pictures
- p2 sheets (`unity/out/overhaul/p2/sheets/places.jpg`, `streets.jpg`, `town.jpg`), seen by Haiku and by me: Rice Mother, stele and Grandmother Willow good; streets paved and built on both sides, lantern strings, some two-storey shop fronts, night street lit. But the town is still mostly one white house style, lawn dominates from the air, and almost no people are visible in the street pictures (one merchant).
- p3 sheet (`unity/out/overhaul/p3/sheets/mill-ferry.jpg`, 7 views), seen by Haiku and by me: the mill's wheel is clear from the path view, the back view and dawn; partly hidden from the north and south views. The ferry wreck reads at the water's edge with a path. Haiku was unsure the hull does not sit a little high on the bank; I think it reads as a wreck drawn up on the shore; not measured.
- Town and street pictures were not retaken in p3 (nothing there changed between rebuilds). No wayside picture was taken in Willowmere. Nobody has played any of this by hand and nobody has heard any sound.

Not done (next): more house styles for the town, people visible in the streets, riverside dressing at the town bridge, a lamp rule for an open town, a wayside picture; hidden places, people's day and side stories beyond the automatic checks.

Owner questions (also in OWNER-DECISIONS.md, 19 to 21): (a) the mill is approached from its wheel side so the wheel shows: right, or move the wheel to the front? (b) are the moved seats, hunt and gather spots acceptable? (c) the town needs more house styles: build more town kits in Blender?

## Where it stands, 29 December 2026

**What changed since the last section above:**
- Willow Staff Hall now stands in the land with its people and words (TREE 6cef4fff, 0b846573, a323cb99).
- The expansion's places were built with every house of today kept; the rice hill goes in after the villages (TREE 5e128748, 30d087fa).
- Only Reed Landing keeps the water-town houses, by the owner's word (TREE 041159e0, MAIN cd72f075).
- Both mill wheels now hang in water and old roofs have moss (TREE 34c39da9, MAIN bd462fce).
- Field ditches hold water and every road can be walked to its end (TREE 1d94fc1d).
- One can eat at Innkeeper Quan's in Goosewater, and an empty boat crosses on the ghost festival (TREE 13425fa8, 43d8ea9e).
- Two rice racks at Millrace are in the last land patch, and need the riceRack kit piece (TREE patches/land-README.md).
- The 26 places were judged row by row (TREE bf71a1c2).
- Report numbers are from TREE/unity/out, written in the night of 29 December for the lands of World-e2 (packed 05:14, Sessions/2026-12-29.md). 1,188 people with a door, 2 without a way home, at -2975 E, -181 N. No room for the shepherd's lookout or one rain shelter. The report also lists the props willowHedge and wtNoticeBoard as missing (willowmere-report.txt). Checks of 28 December: nobody walks into anything; 0 of 200 road walks and 2 of 174 place walks cut short (willowmere-village-check.txt, -road-check.txt, -place-check.txt).

**Seen in the game:** (ledger rows marked done; pictures are still pictures, nothing heard)
- Town, five villages and the landmarks, in pictures made before the new places: unity/out/batch-willowmere-views-willowmere/ (L1582 to L1593).
- Stages with boats and racks on river and lake (steam-lore e1/plan-rows willowmere-1 and -2, L1630).
- First Bowl and the mill story pass (f1/qi-willowmere.txt.log, F041, F054).
- Mud-Jaw falls once and stays fallen (f1/keep.txt.log, L1595).
- Expansion places open their pages in World-e2: 77 PASS, 1 FAIL (TREE/unity/out/e2/play-willowmere-10/places-tour.txt; the fail set the tester down in Soul Valley).

**Still open:** (best first)
- L0056: the whole land review has not been played
- L1594: the sunken ferry still lies on dry land
- L1655: make the wreck read as a ferry
- F058: same wreck: lower it into the water
- L1613: rice terraces built; take the picture
- L1614: irrigation ditches built; look at them
- L1615: sluice gates built; look at them
- F046.2: terrace and sluice picture still missing
- L1618: rice racks need the look
- L1638: follow the sound into the mill cellar
- L1642: Grandmother Willow roots and hollow, one picture
- L1599: fields and roads still need a picture
- L1601: some landmarks still look small or hidden
- L1605: farm layouts still look much alike
- L3882: give each village a purpose, on paper
- L1653: a farm infestation story is not written
- L1651: disappearing ferries need post, bell, words
- L1644: first bowl and strongbox story wording
- L5442: look at water shapes by longest bridge

Also open for this land, by what closes them (ledger/OPEN-BY-WHAT-CLOSES.md):
- close with their parts: F015 F057 L1609
- a run that exists: F046.3 F046.5 F049 F051.2 L1621 L1626 L1650 L3159 L3229 L3442 L5436
- close with an expansion row: F057.1
- the owner: L3269 L3271 L3479 L3677
- paper: L3980
- after Thursday: L4448
- one picture: L1333 L5448
- a kit piece or land: L4199.3 L5488
- shared with three or more lands: L1328 L5438 L1493 L4638

**Work order:**
1. Look: terraces, ditches, sluices, racks, mill cellar, willow hollow (L1613, L1614, L1615, F046.2, L1618, L1638, L1642). A look.
2. Land build: lower the sunken ferry, one plan line (L1594, L1655, F058). A land build; Willowmere is not among the six for World-e3.
3. Code or build: the two people without a way home and the missing hedge and board props (L0037 is the nearest row). Code, then build.
4. Paper: a purpose for each village (L3882, F049). Paper.
5. The owner: ferry, farm and first bowl words (L1651, L1653, L1644). Owner.
6. Walk the land review and find the one great way (L0056, L3883). The owner.
