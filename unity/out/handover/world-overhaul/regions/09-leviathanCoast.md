# 09 Leviathan Coast (`leviathanCoast`)

## Work order (2026-12-19)
Kinds: B = builder (needs the land rebuilt unless said), R = run-time (a pack, no land rebuild). "Recheck" = from older pictures or reports before the 2026-12-18 pack, or not seen today.

Faults, most noticed first:
1. The town is a perfectly round stamped lagoon with a dark ring, and a grid of houses. VISUAL-AUDIT B12 (older pictures, recheck). B (generator), rebuild yes. Large; do last.
2. The trail from Saltgrass to its lookout is cut short at 10581 E, 1663 N, both ways (a collider "c", then the ground mesh). KNOWN-ISSUES: still open, as before the rebuild. B, rebuild yes.
3. The Tide Bell never rings (no weather hook); lore says it rings before a storm with nobody near. SECRETS.md. R, no rebuild.
4. The Tide That Remembers is met on the black beach 90 m from its sea stacks; seen at its stand, not fought. KNOWN-ISSUES. R/check: fight it and picture the approach. No rebuild unless the fight fails.
5. Tidewatch Pier and the Drowned Gate: nowhere to stand, FIXED (`75fd635a`, each seen). Open: the pier has no names cut in the planks; the gate has no barnacle characters and no low tide. SECRETS.md. B (decals/props) for names, R for tide.
6. The shipyard slip has a loose water puddle on flat black sand; the ridge pagoda is all foliage; the black-sand beaches are flat. VISUAL-AUDIT B12 (older). B, rebuild yes. Recheck.
7. Six people at Tidewatch Harbour carry goods through barrels; one walks into a house at Ribstead (10552 E, 1162 N). Region file (pre-pack, recheck). B, rebuild yes.
8. Three paths at 34 to 35%: the pavilion over the Sea Gate (392 m), the beach tower, the ridge pagoda. Region file. B, rebuild yes. Not seen on foot.
9. The sea chest is a small red box that opens at one press; the lore says it gives on the third try. The Great Jaw is called the leviathan's skull in the kit while the lore says it is not the leviathan. SECRETS.md. R for the chest; B for the name only.
10. One mine is built (the dragonvein cuttings, 116 m down) of two planned; it was never toured. CAVES-AUDIT. R (tour check), no rebuild.
11. The sounds are the Foothills' (no surf). SYSTEMS-AUDIT. R, no rebuild.
12. Fixed, not open: the 39 phantom people with no way home (`e9f0e770`).

At standard:
- Tidewatch Harbour: a working harbour of piers, crates and boats; planks with names; the Debt Collector and the Ledger visible at the quay.
- The black beach, the ribs, the Great Jaw and the Tide Bell read as a graveyard of something large; sea sound under it.
- The Drowned Gate stands in the surf with its characters; the Tide Bell hangs and rings.
- The Tide That Remembers is met on the beach with room to fight and a place to retreat.
- The Saltgrass lookout trail is walked end to end without stopping.

Suggested order: (a) one rebuild for 2, 6, 7, 8 and the pier names in 5. (b) One pack for 3, 9 (chest), 11, 4's check, 10's tour. (c) 1 as its own rebuild if the owner wants it.

Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/leviathanCoast-report.txt` 12-17 22:04 (before pack)
- `unity/out/leviathanCoast-place-check.txt` 12-17 23:17 (before pack)
- `unity/out/leviathanCoast-road-check.txt` 12-17 23:19 (before pack)
- `unity/out/leviathanCoast-way-check.txt` 12-17 23:15 (before pack)
- `unity/out/leviathanCoast-village-check.txt` 12-17 23:15 (before pack)
- `unity/out/leviathanCoast-camera-check.txt` 12-17 23:19 (before pack)
- `unity/out/leviathanCoast-place-ways.txt` 12-17 22:00 (before pack)
- `unity/out/leviathanCoast-road-ways.txt` 12-17 22:04 (before pack)
- plan `Assets/World/Regions/leviathanCoast.json` 12-17 21:06 (before pack)
- in-game kept-place check: `batch-...-sites-leviathanCoast/savecheck-sites.txt` 12-18 00:40: "leviathanCoast: 0 wrong of 66"

Held by: no sect. Neighbours (src/data/map.ts): cloudpiercer, kunlun, thousandIsles, emberWastes. Tiles: 80 (mortal-world-report.txt).

## Settlements
- town of arrival: Tidewatch Harbour at [9867.9, 320.5] (plan `town`)
- Tidewatch Harbour, kind `merchant`, at [9864.8, 323.0], radius 102; levelled to 4.2 m, from 25 m in the rough world, eased over 40 m; people (village-check) 93
- Ribstead, kind `merchant`, at [10540, 1135], radius 46; levelled to 8.5 m, from 8 m in the rough world, eased over 50 m; people (village-check) 38
- Dewfield, kind `farming`, at [10150, 1420], radius 50; levelled to 8 m, from 8 m in the rough world, eased over 55 m; people (village-check) 40
- Saltgrass, kind `riverside`, at [10405, 1520], radius 40; levelled to 7.5 m, from 9 m in the rough world, eased over 45 m; people (village-check) 34
- Stoneshelf, kind `mining`, at [9436, 462], radius 42; levelled to 42 m, from 50 m in the rough world, eased over 60 m; people (village-check) 37
- Gullwatch, kind `hunter`, at [9735, -165], radius 42; levelled to 13 m, from 12 m in the rough world, eased over 60 m; people (village-check) 40
- report: "Ribstead: strung along its road (11 m from the middle), a back street on the higher side"
- report: "Saltgrass: strung along its road (326 m from the middle), a back street on the higher side"
- report: "Stoneshelf: strung along its road (48 m from the middle), a back street on the higher side"
- report: "Gullwatch: strung along its road (17 m from the middle), a back street on the higher side"
- report: "Dewfield: a shrine at its heart"
- report: "in all: 188 footprints, 0 pieces of city wall and towers"
- report: "villages and farms: 93 fenced yards, 55 fields and orchards, 10 farmsteads, 1 hillside of rice terraces"
- insides: Dewfield: 18 of 22 buildings can be gone into; scenery: countryStore 4 | farms, roads and gate suburbs: 9 of 9 buildings can be gone into | Gullwatch: 13 of 16 buildings can be gone into; scenery: countryStore 3 | Ribstead: 19 of 19 buildings can be gone into | Saltgrass: 13 of 13 buildings can be gone into | Stoneshelf: 14 of 15 buildings can be gone into; scenery: countryStore 1 | Tidewatch Harbour: 95 of 95 buildings can be gone into | the sect: 0 of 0 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 0 of 0 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: Tidewatch Pier (tidewatchPier) at 9959 E, 250 N, -2 m
- landmark: The Great Jaw (leviathanJaw) at 10728 E, 790 N, 2 m
- landmark: The Tide Bell (tideBell) at 10868 E, 1060 N, 1 m
- secret: A sea chest (coastChest) at 10174 E, 168 N, 0 m, 128 m from a road
- secret: What the jaw was guarding (coastUrn) at 10724 E, 786 N, 2 m
- secret: A hunter who made it back (coastBones) at 8466 E, -321 N, 43 m, 276 m from a road
- hidden: The Drowned Gate (hpDrownedGate) at 10838 E, 700 N, -6 m
- lone-place models (21, report "The lone places:"): Tidewatch Pier, the Sea Gate, a fishing pier, a fishing pier, a fishing pier, a fishing pier, the Drowned Gate, the stacks over the trench, the Pearlhaven boat's pier, the pavilion over the Isles' water, the north tide tower, the south tide tower, the leviathan's ribs, the Great Jaw, the leviathan's tail, the Tide Bell, the shipwright's slip, the beach tower, the ferry tower, the pavilion over the Sea Gate, the pagoda on the ridge

## Terror, hunting grounds, king
- lair: The Tide That Remembers (terror_leviathanCoast) at 10905 E, 905 N, -13 m
- hunt: The Tide Flats (tideFlats) at 10768 E, 1168 N, 1 m, 190 m from a road
- hunt: The Drowning Reach (drowningReach) at 10631 E, 608 N, 5 m, 130 m from a road
- king: the king's clearing on The Drowning Reach (drowningReachKing) at 10703 E, 623 N, 2 m, 116 m from a road
- plan hunts: tideFlats, drowningReach

## Caves and mines
- report: "the mine: 9454 E, 523 N"
- report: "cavernMine lies behind the dragonvein cuttings, 116 m down"

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): shangYinniang, duZhanhun

## Activities (kept places)
- report: "The kept places: 3 fish, 10 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 7 meeting, 6 ore, 6 seat, 3 secret, 12 shelter, 8 wood; high land is over 78 m, hill land over 56 m (found in 12 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 6, bench 0, fish 3, land 3, herb 10, ore 6, wood 8, meeting 7, shelter 12; reserved in all 66
- herb: Morning Dew Lotus x6, Dragon Blood Grass x2, Blood Jade Ginseng, Primordial Ginseng
- ore: Minor Spirit Vein x2, Golden Essence Ore, Spirit Jade, Dragonvein Jade, Dao-Pattern Ore
- wood: Ironwood x6, Dragon’s Blood Tree, Fusang Wood
- seat (6): the seat facing the bones (10594 E, 1024 N, 46 m off road); the seat by the falls (9702 E, 1405 N, 162 m off road); the seat over the harbour (10269 E, 200 N, 54 m off road); the seat in the cliff pines (9523 E, -85 N, 134 m off road); the seat on the north shore (10559 E, 1570 N, 64 m off road); the seat above the ferry (9161 E, -372 N, 318 m off road)
- fish (3): the bank under the falls (9544 E, 1352 N, 306 m off road); the bank at Saltgrass (10410 E, 1626 N, 76 m off road); the black sand (10787 E, 796 N, 124 m off road)
- land (3): the plot at Dewfield (9906 E, 1425 N, 12 m off road); the plot behind Ribstead (10743 E, 892 N, 46 m off road); the plot over the ferry (9560 E, -431 N, 22 m off road)
- workbench (outdoor `bench` sites): 0

## Roads, borders, bridges
- report: "Borders: 3 roads run on into their neighbours' own"
- report: "Roads: 25 (10.1 km), 5 bridges"
- report: "rain shelters: 12; out on the roads a roof is 45 m away on the whole, 166 m at the most, over 250 m along 0% of them"
- report: "Borders: 39 tile edges brought to their neighbours' ground, 14.7 ha moved, the most by 300 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 7.7% of the square"
- report: "Steepest-rising tile: T-38_-4, 201 m from its lowest to its highest point"
- main roads (name, length, steepest): the Harbour Quay 186m 13%; the Cloudpiercer road 1344m 17%; the Kunlun road 1098m 17%; the ferry road 1294m 13%; the beach road 1072m 13%; the road under the hills 1464m 13%; the farm lane 536m 6%
- report: "a gate over the Cloudpiercer road at 9964 E, 942 N"
- report: "a gate over the Kunlun road at 9363 E, 523 N"
- report: "a gate over the beach road at 10651 E, 984 N"
- report: "a gate over the ferry road at 9401 E, -547 N"
- plan gate: road `cloudpiercer` at [9966, 940] model `ribGate`
- plan gate: road `kunlun` at [9360, 528] model `ribGate`
- plan gate: road `beach` at [10652, 985] model `ribGate`
- plan gate: road `isles` at [9390, -556] model `ribGate`
- walk `leviathanCoast-town`: clear both ways (`chain-after2.txt`)
- walk `leviathanCoast-cloudpiercer-cloudpiercer`: clear both ways (`chain-after2.txt`)
- walk `leviathanCoast-kunlun-kunlun`: clear both ways (`chain-after2.txt`)
- walk `leviathanCoast-kunlun-southRoad`: clear both ways (`chain-after2.txt`)

## People
- report: "The villages' people: 307 (71 in the fields, 90 at work in the yards, 25 at the stalls, 0 at the gates, 96 neighbours and children, 25 walking the roads)"
- report: "homes: 339 people with a door of their own among 133 (47 more sit too high over the street), on average 39 m away, at most 128 m; 39 with no way home (they leave out of sight; found by each look: 290, 333, 339); 5 taken out of corners nobody could have walked into; 58 steps round things in the way, 12 with no room to"
- report: "People: 79 in Cloudrest (2 keepers and customers, 0 at doors, 0 guards, 17 on benches, 22 at the tea seller's and the herb trays, 1 at wells, beds and goods, 20 talking, 17 children, 0 walking the streets, 0 guards on patrol, 0 going round the stalls, 0 on the road to the sect)"
- village-check Tidewatch Harbour: 93 people, 0 walk into something, 0 >30 cm off ground (worst 0.14 m), 0 no way home; 0/33 country houses blocked; camera 4 of 1424 looks blocked (0.3%)
- village-check Ribstead: 38 people, 1 walk into something, 0 >30 cm off ground (worst 0.11 m), 0 no way home; 0/4 country houses blocked; camera 10 of 872 looks blocked (1.1%)
- village-check Dewfield: 40 people, 0 walk into something, 0 >30 cm off ground (worst 0.09 m), 0 no way home; 0/16 country houses blocked; camera 0 of 760 looks blocked (0.0%)
- village-check Saltgrass: 34 people, 0 walk into something, 0 >30 cm off ground (worst 0.12 m), 0 no way home; 0/6 country houses blocked; camera 4 of 536 looks blocked (0.7%)
- village-check Stoneshelf: 37 people, 0 walk into something, 0 >30 cm off ground (worst 0.10 m), 0 no way home; 0/14 country houses blocked; camera 0 of 560 looks blocked (0.0%)
- village-check Gullwatch: 40 people, 0 walk into something, 0 >30 cm off ground (worst 0.09 m), 0 no way home; 0/12 country houses blocked; camera 2 of 864 looks blocked (0.2%)
- way-check: "Walks: 417 of 381 people past 112 things; 6 people's walks touch one."

## Outstanding problems recorded
- place-check: "Lone places: 130 ways walked, 0 cut short"
- road-check: "Roads: 90 ways walked, 2 cut short"
- road-check: "STUCK  the trail from Saltgrass to its lookout from 10409 E, 1552 N, there: can go no further, 0.7 m short of the next point (Colliders: c), at 10581.1 E, 1663.1 N, 1.0 m"
- road-check: "STUCK  the trail from Saltgrass to its lookout from 10409 E, 1552 N, back: can go no further, 1.3 m short of the next point (Ground -42,-7: Ground -42,-7), at 10582.4 E, 1661.0 N, 1.2 m"
- way-check: 6 people's walks touch a prop (goodsBarrels x6); first: "person 157 (farmer, Lift) home: goodsBarrels at (-9884.3, 4.2, -308.9), middle of the body 0.21 m from it at (-9883.6, 4.7, -309.4), way of 24"
- village-check: "into Kit buildings: resRichCOpen/COL_0: person 172 (townswoman, Lift) home at 10552.0 E 1162.0 N"
- camera-check: "Camera: 351 places, 2808 looks, 453 shapes. Blocked before 36 (1.3%), now 0 (0.0%). Nearer than 1.2 m 0.4%, on average 5.3 m back of 5.5."
- report (steep path > 25%): "the path to the beach tower, from 10650 E, 720 N: 84 m, steepest 35%, 0 bridges"
- report (steep path > 25%): "the path to the pavilion over the Sea Gate, from 10000 E, 354 N: 392 m, steepest 35%, 0 bridges"
- report (steep path > 25%): "the path to the pagoda on the ridge, from 10346 E, 985 N: 150 m, steepest 34%, 0 bridges"
- report: "Tidewatch Pier: NOWHERE TO STAND at it"
- report: "The Great Jaw is come to from 9.0 m off, 90 degrees round: there is no room nearer"
- report: "The Drowned Gate: NOWHERE TO STAND at it"
- report: "The Tide That Remembers: NOWHERE TO STAND at it"
- report: "What the jaw was guarding is come to from 4.5 m off, 15 degrees round: there is no room nearer"

## Assessment (from the code and reports)
- The "39 with no way home" on the report's `homes:` line are almost certainly the phantom "Cloudrest" townsfolk this land does not have: with no city in the plan, `NoCity()` (Editor/FoothillsCity.cs 97-101) parks the market square at 1,000,000 m, and `MarketDress()` (FoothillsMarket.cs 111-121) and the square's benches (StreetTrees, FoothillsGarden.cs 322-340) are still placed round it; `Seated`/`TeaCompany`/`Working` (FoothillsPeople.cs 276-332) then stand people there. `People:` line: 17 on benches + 22 at the tea seller's + 1 at wells = 40. Nobody can walk 1,000 km to a door, they are neither InCity nor InCountry so `Leave()` keeps them, and they ship in the Crowd with an empty `home`. They are never drawn (Crowd shows people within 70 m). Every settlement in village-check shows 0 with no way home. See NPC-ROUTES-AUDIT.md. (one of the 40 evidently found a door).
- Three NOWHERE TO STAND: Tidewatch Pier, The Drowned Gate, and the terror The Tide That Remembers (lair at -13 m, in the sea). Unless the hunt or terror code brings its own approach, the player has no proven spot to face this terror.
- Saltgrass lookout trail blocked both ways (a collider, then the ground mesh). Three paths are 34-35%.
- Six people walk through barrels at Tidewatch Harbour; one walks into a house at Ribstead.
- Smallest land (80 tiles); the plan lists two mine points but one mine village is built, so there is one cavern, behind "the dragonvein cuttings".

Status: Reviewed (from reports and plans only; not seen in game)

## Rebuilt 2026-12-18 night (priorities 9 and 10)
Status: **Tested** by the builder's report, Unity's checks and the game's kept-place and border walks (pack: 21:07). Nobody was watched going home.
- People with no way home: 39 -> 0. The 39 were the tea-house company and street-bench sitters of a city this land does not have, kept at a point off the map (`e9f0e770`).
- Unity: ways 130, 0 cut short; roads 90, 2 cut short (the Saltgrass lookout trail, as before). Game: kept places 0 wrong of 66.
- The Tide That Remembers is met on the black beach 90 m from its sea stacks; the Drowned Gate from the beach 28 m off; Tidewatch Pier on its planks (`75fd635a`). Each seen in a picture; the terror not fought.

## Second look, on paper (2026-12-22)
The faults of `SECOND-LOOK-6-8.md` looked for in this land's prepared plan (`prep/plans/leviathanCoast.json`) and views, before its first build. Measured on the last dry run by script; nothing built, nothing seen in game.
- Halts: every halt had the same six pieces. Each now has its own set, at spots already measured clear of the road (racks, wood piles, fires and crates left out: near a village those bring a worker).
- Water walks: no zigzag stone walk in this land. Hidden finds: each has a view from 3 m off, a little to one side.
- Gates: all six stand clear (banks under 2 m at 9 m). No border trench. The Stoneshelf lookout trail runs 38 m through a slot up to 5.4 m deep: left, with a view (`stoneshelf-slot`) to judge it.
- Trees come out from before the two harbour towers and the Tide Bell (`clear`). The black sand's trees stand in groups (`clumps` 0.45).
- Arrival: pier and boats in the old picture, good, not changed.

## Built and played by the checks, 2026-12-22 (`fb6b1ee7`, pack of 15:52)
Status: **Tested, with one fault open.** Own houses, dressed borders and halts; the Saltgrass trail no longer sticks.
- Kept places 1 wrong of 62: Tidewatch Pier, 3 of 3 runs. Stories 2 wrong of 20, both from the pier. All 49 pictures seen by me.
- To be rebuilt in the second round, for the pier (`prep/faults/piers-and-stories.md`). Its other faults are at the top of `KNOWN-ISSUES.md`.

## The last round (2026-12-23, run n16a)
Built 2026-12-23, in the pack of 01:46, pushed, not deployed. Unity and game checks: `TEST-RESULTS.md`, top. Pictures seen by me and, blind, by a sub-agent: no broken place.
- Tidewatch Pier passes: one stands on the pier, not in the sea.
- Open: no room for 10 shelters; trees stand before two old camera points.

## Where it stands, 29 December 2026

Short paths: O/ = `unity/out/overhaul/` (main folder), T/ = `unity/out/` in the `world-save` tree. "Tour" means `places-tour.txt`: the check sets a test cultivator down at a place and runs its activities. It proves neither a walk there nor how it looks.

**What changed since the last section above:**
- 216 new models went into the kit, the Coast among them (a05ddb0c, 24 Dec).
- The new places got their people and activities, as drafts (17bc2d78); daily work there is told differently each day (ec9d045e).
- Tidewatch's street loses its steps in the next build (9ff26280). The sea fort, wreck and cave pieces are on paper and in the kit (163b284f, 4ad2c466).
- Built with all new places on 27 Dec (f7209498), then again with everything of today in place on 28 Dec (5c60897c).
- The 28 Dec plan (prep/d2/leviathanCoast.md): channel through the harbour bar, shrine of driftwood, hulls, cave under the Great Jaw, salt works, rib huts, sea roof.
- Pearl diver, gulls and walker drafts (e6d62138, ccac7dd7). The Coast's terror gets round a wall again (882d410f).
- Land patch of 28 Dec (finish/patches/land-README.md): only one to four things that had no room; called not worth a build of its own.
- A second PC list judged the land line by line (3dee9f2d). All sixteen built with the first set, falling water without slanted bands (ee8d74ca, 29 Dec).

**Today's numbers** (T/leviathanCoast-report.txt, written this morning; it may be of the build being made now): 215 houses on town and country paths. 349 village people; 415 have a door of their own, 2 have no way home (Ledger L1138 says 0: read again). 19 were taken out of closed corners. Placed: 1 hidden place and 3 secrets. The report has no line on roads cut short. One "stands in": the Jaw cave inside the Great Jaw, as planned.

**Seen in the game** (checks and pictures; no motion or sound judged):
- The towns, landmarks and coast pieces have pictures (ledger L2180-L2192, L2219, L2222, L2232; O/b3b/views-leviathanCoast/).
- Wreck lines, rock pools, huts, carver, raft, salt works and roof pictured in e1 (L2198, L2210-L2225; T/e1/plan-rows/).
- Every beat of the listed stories passes (F148, L2251; O/f1/qi-leviathanCoast.txt.log). Boats go out and come home (L2214; O/e1/boats.txt.log).
- The Tide wakes, walks home and warns by a ring (L2192; O/g2-play/lairs-leviathanCoast.txt.log).
- Tour of the new places in World-e2: 87 pass, 1 fails (the Woman Who Fishes has no dry ground), 28 to look at (T/e2/play-leviathanCoast-10/places-tour.txt).
- Dragonvein cuttings pass underground; the cave under the Jaw FAILS for having fewer than three things to look at (T/e2/under.log).
- The terror has its own way of fighting, a second one every third blow, and it is in a played pack (L3486, marked done at 07:28 today; code HerdWays.cs, commit 73c6b066).
- Anything built only in the 29 December packs: World-e3 is being built and nobody has seen it.

**Still open** (best first; ledger/OPEN-BY-WHAT-CLOSES.md says what closes each group):
- L2240: Jaw cave built, check fails: too little inside
- L2211: driftwood shrine under the ribs, needs a picture
- L2206 F152 F153: bones as the thing remembered: shrine, weathering, cave
- L2228: ribs need age and stain, kit then build
- L2250: fleet wreck: third hull and something to read
- L2202 L2215: harbour work to see: loads, lit tower, shipwrights
- F156 F156.1 F156.3 L2238 L2238.1 L2238.2: drowned street under water and a way down
- L2217 L2226 L2253: fish racks, gulls, the sea stirring at the lair
- F154 F154.1 F154.2 F154.6 L2220 F153.3: trades and smugglers, part answered by the new places
- F158 F158.1 F158.2 F158.3 F157 L2246 L2247 L2249: the leviathan tales still to write
- L1377 L1385 F015 L1446 L5601: water edge, wet rock, foam lines, bleaching
- L5612 L5613 L5598: tower stair and house slits after rebuild
- L0070 L3684 L3880 L4658: owner's play, ear, town's identity, a ferry ridden
- L3987: this file: brought up today, paper row

**Work order:**
1. Look: one picture each of the 28 Dec pieces (L2211, L2228, L2206, L2217). Look, on World-e3 or f3.
2. Put three or more things to look at in the Jaw cave, rerun the under check (L2240). Code and kit, land build only if the room changes.
3. Fix the Woman Who Fishes' landing and read the 2 with no way home (L1138). Plan line, land build.
4. Make Tidewatch read as a harbour: carried loads, lit tower, slip (L2202, L2215, L3880). Land build and a pack.
5. Write the fleet and fisher tales (L2246, L2247, L2249, L2250). Code; owner reads the words.
6. Owner's own play of the land and listening (L0070, L3684). Owner.
