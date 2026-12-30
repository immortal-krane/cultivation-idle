# 07 Kunlun Highlands (`kunlun`)

## State after session 22 (2026-12-22, runs g6a and g6b, third build after them)
Built three times. The third build is in the lands 9 to 12 pack: kept places right, changed places looked at. Everything under this section is older (2026-12-19) and is kept for reference.
- Ramstone Camp (172 people), Hornfold 54, Underfall 53, Seafoot 34: flat stone houses with red parapets and horns over the doors (`homesKunlun`, 41 models); footings on slopes are laid stone, not blank slabs.
- The fallen sect reads as one ruin: gate with its name face down, halls, sword court, quarry with a crane and a bare floor, First Step, Westwind Bell.
- Borders dressed on every road, five carters' halts.
- Three hidden finds of its own: kunlunHollow, kunlunBones, kunlunCairn.
- Kept places 64, none moved between the two builds. Against 18 December four more moved than the sheet names: `seatFalls` 10 m, `spot_kunlun_0` 261 m, `_3` 1,619 m, `_19` 2,021 m; the old plan moves them too.
- Left: Seafoot's road lies in a trench (the road falls 17%, the houses stand level; making the village smaller or lower moved ores and hunts); the Vows and the Lesson are the same hall twice; Ramstone and Hornfold look much alike; two people's walks home find no way round something (7089 E, 887 N; 7035 E, 836 N).
- Left as well: a pine before one post of the cliff gate; saw teeth in Hornfold's rice water from the air; the road at `b-sea` lies between folded banks.

## Work order (2026-12-19)
Kinds: B = builder (needs the land rebuilt unless said), R = run-time (a pack, no land rebuild). "Recheck" = from older pictures or reports before the 2026-12-18 pack, or not seen today.

Faults, most noticed first:
1. The hidden First Step is two flat slabs and two posts on bare grass; the lore asks for a footprint in rock facing up. VISUAL-AUDIT BK (older), SECRETS.md. B (new kit model), rebuild yes. KNOWN-ISSUES also says the First Step stands on bare ground with nothing round it: seen today.
2. The Westwind Bell shows as an arch with no bell visible, and never rings. VISUAL-AUDIT BK (older pictures, recheck in game); SECRETS.md says a bell is hanging in an arch. B if the bell is missing, R for the ring.
3. Town is a grid of identical houses on yellow grass (Ramstone Camp). VISUAL-AUDIT (older). B (generator), rebuild yes. Large change; do last.
4. The crane floor, the Gate and other ruins stand on bare ground with nothing round them (KNOWN-ISSUES, seen today). B (ground dressing), rebuild yes, shares with 1.
5. Three paths over 25%: Westwind Bell 496 m at 28%, Sword-Planted Cliff 370 m at 29%, hall of the first vows 306 m at 28%. Region file. B, rebuild yes. Not seen on foot.
6. No mine tour has ever run for the Ramstone diggings (207 m down). CAVES-AUDIT. R (a tour check), no rebuild.
7. The kept-place check for this land is older than its last build. Region file says 0 wrong of 64 after the 12-18 night build; the lair and the cache "moved 8000 m" in older pictures. Recheck in game.
8. Person 162 (townsman, Keep) walks home into a cabin wall at 5629 E, 1734 N, "no way round" twice. Region file, before the pack. Recheck. B, rebuild yes.
9. The secrets use shared props: a tree stump for a wall cache, a 0.9 m cairn for "a tall cairn", a generic bones pile. SECRETS.md. B (new props), rebuild yes. Cache stands 5.5 m from the gate's middle inside the model.
10. The Gate, the Sword Cliff and the Hollow Swordsman's lair are reached from 6.5 to 17 m off; the swords never hum and the name board on the ground is unverified. Region file, SECRETS.md. R for the hum; check the board by eye.
11. 0 bridges, 19.6% of the ground too steep, 1 fishing bank (the pool under the long falls). Region file. Not faults to fix; do not add content to hide them.
12. The sword court view has a wall in the lens. VISUAL-AUDIT (older). Camera only.
Fixed, not open: the 42 phantom people with no way home (`e9f0e770`).

At standard:
- Ramstone Camp reads as a mining camp on the highland: streets that bend, the quarry and the diggings in view.
- The fallen sect's gate, courts and bell stand on dressed ground; the name board lies face down in the grass.
- The Sword-Planted Cliff has its hundred swords and a hum near it; the Westwind Bell is seen whole and can ring.
- The First Step is a footprint in a broad tread, facing up, with something round it.
- The Hollow Swordsman is met in front of his hall; a walker can reach the place and the swing.

Suggested order: (a) one rebuild for 1, 3 (if done), 4, 5, 8, 9. (b) One pack for 2 (ring), 6 (tour check), 10 (hum). 2's missing bell, if real, needs the rebuild. Do 7 first, before any change.

Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/kunlun-report.txt` 12-17 17:31 (before pack)
- `unity/out/kunlun-place-check.txt` 12-17 18:15 (before pack)
- `unity/out/kunlun-road-check.txt` 12-17 18:16 (before pack)
- `unity/out/kunlun-way-check.txt` 12-17 18:13 (before pack)
- `unity/out/kunlun-village-check.txt` 12-17 18:13 (before pack)
- `unity/out/kunlun-camera-check.txt` 12-17 18:16 (before pack)
- `unity/out/kunlun-place-ways.txt` 12-17 17:26 (before pack)
- `unity/out/kunlun-road-ways.txt` 12-17 17:31 (before pack)
- plan `Assets/World/Regions/kunlun.json` 12-17 08:09 (before pack)
- in-game kept-place check: `batch-...-sites-kunlun/savecheck-sites.txt` 12-17 12:30: "kunlun: 0 wrong of 64" **(older than the report: this land was rebuilt after its last in-game kept-place check)**

Held by: no sect. Neighbours (src/data/map.ts): redDust, frostpeak, cloudpiercer, leviathanCoast, emberWastes. Tiles: 111 (mortal-world-report.txt).

## Settlements
- town of arrival: Ramstone Camp at [7110, 890] (plan `town`)
- Ramstone Camp, kind `mining`, at [7110, 890], radius 92; levelled to 168 m, from 170 m in the rough world, eased over 70 m; people (village-check) 88
- Hornfold, kind `farming`, at [5870, 770], radius 56; levelled to 158 m, from 164 m in the rough world, eased over 75 m; people (village-check) 42
- Underfall, kind `hunter`, at [5650, 1705], radius 50; levelled to 17 m, from 19 m in the rough world, eased over 70 m; people (village-check) 43
- Seafoot, kind `merchant`, at [9050, 632], radius 46; levelled to 30 m, from 31 m in the rough world, eased over 70 m; people (village-check) 37
- report: "Underfall: strung along its road (7 m from the middle), a back street on the higher side"
- report: "Seafoot: strung along its road (0 m from the middle), a back street on the higher side"
- report: "Ramstone Camp: a shrine at its heart"
- report: "Hornfold: a shrine at its heart"
- report: "in all: 142 footprints, 0 pieces of city wall and towers"
- report: "villages and farms: 86 fenced yards, 46 fields and orchards, 15 farmsteads, 1 hillside of rice terraces"
- insides: farms, roads and gate suburbs: 14 of 14 buildings can be gone into | Hornfold: 19 of 23 buildings can be gone into; scenery: countryStore 4 | Ramstone Camp: 74 of 75 buildings can be gone into; scenery: countryStore 1 | Seafoot: 15 of 15 buildings can be gone into | Underfall: 14 of 17 buildings can be gone into; scenery: countryStore 3 | the sect: 0 of 0 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 0 of 0 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: The Gate of the Fallen Sect (kunlunGate) at 7990 E, 967 N, 203 m
- landmark: The Sword-Planted Cliff (swordCliff) at 7651 E, 1023 N, 195 m
- landmark: The Westwind Bell (westwindBell) at 7908 E, 1097 N, 203 m
- secret: The gatehouse cache (kunlunHollow) at 7985 E, 964 N, 203 m
- secret: A disciple who went round (kunlunBones) at 8737 E, 1515 N, 6 m, 576 m from a road
- secret: The miners’ cairn (kunlunCairn) at 7873 E, 947 N, 208 m, 100 m from a road
- hidden: The First Step (hpFirstStep) at 8261 E, 1031 N, 207 m
- lone-place models (22, report "The lone places:"): the Gate of the Fallen Sect, the sword court, the hall where the sword sect fell, the Westwind Bell, the Sword-Planted Cliff, the First Step, what is left of the west gallery, what is left of the east gallery, the hall of the first vows, the hall of the third lesson, an arch of the covered ways, an arch on the grass, the last arch before the drop, the pavilion under the south cliffs, an arch that came down with the cliff, an arch on the western grass, the arch the Ember road goes round, the quarry crane, the crane on the second bench, stone waiting for a cart, stone waiting for a cart, the masons' shed

## Terror, hunting grounds, king
- lair: The Hollow Swordsman (terror_kunlun) at 7993 E, 1094 N, 203 m
- hunt: The Ram Pastures (ramPastures) at 6681 E, 520 N, 136 m, 64 m from a road
- hunt: The Broken Halls (brokenHalls) at 8012 E, 995 N, 203 m, 52 m from a road
- king: the king's clearing on The Broken Halls (brokenHallsKing) at 8116 E, 1033 N, 202 m, 50 m from a road
- plan hunts: ramPastures, brokenHalls

## Caves and mines
- report: "the mine: 7199 E, 988 N"
- report: "cavernMine lies behind the Ramstone diggings, 207 m down"

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): none checked

## Activities (kept places)
- report: "The kept places: 1 fish, 3 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 8 meeting, 18 ore, 5 seat, 3 secret, 12 shelter, 3 wood; high land is over 206 m, hill land over 195 m (found in 24 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 5, bench 0, fish 1, land 3, herb 3, ore 18, wood 3, meeting 8, shelter 12; reserved in all 64
- herb: Frost Soul Orchid, Earth Marrow Root, Heavenly Dao Grass
- ore: Black Meteoric Iron x6, Earth Marrow Crystal x6, Violet Gold Ore, Starsilver Ore, Golden Essence Ore, Nether Iron, Star-Core Ore, Dao-Pattern Ore
- wood: Cloud Pine, Lightning-Struck Jujube, Iron-Blood Cypress
- seat (5): the seat where the bell can be heard (7514 E, 1326 N, 402 m off road); the seat at the eastern edge (8296 E, 898 N, 54 m off road); the seat under the long falls (5793 E, 1534 N, 182 m off road); the seat in the western grass (5731 E, 623 N, 46 m off road); the seat over the quarry (7828 E, 981 N, 122 m off road)
- fish (1): the pool under the long falls (5972 E, 1499 N, 94 m off road)
- land (3): the plot at Hornfold (6087 E, 802 N, 32 m off road); the plot above Ramstone (7409 E, 739 N, 16 m off road); the plot by Underfall (5776 E, 1659 N, 40 m off road)
- workbench (outdoor `bench` sites): 0

## Roads, borders, bridges
- report: "Borders: 7 roads run on into their neighbours' own"
- report: "Roads: 21 (11.8 km), 0 bridges"
- report: "rain shelters: 12; out on the roads a roof is 68 m away on the whole, 219 m at the most, over 250 m along 0% of them"
- report: "Borders: 68 tile edges brought to their neighbours' ground, 22.9 ha moved, the most by 773 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 19.6% of the square"
- report: "Steepest-rising tile: T-35_-6, 219 m from its lowest to its highest point"
- main roads (name, length, steepest): the Red Dust road 2776m 17%; the Ember road 844m 17%; the Frostpeak road 1982m 17%; the Cloudpiercer road 1296m 17%; the sea road 2214m 17%; the road under the cliffs 678m 5%; the old way round to the halls 368m 22%; the quarry track 138m 22%
- report: "a gate over the Red Dust road at 5199 E, 629 N"
- report: "a gate over the Ember road at 6621 E, 570 N"
- report: "a gate over the Frostpeak road at 6479 E, 1294 N"
- report: "a gate over the Cloudpiercer road at 7617 E, 1165 N"
- report: "a gate over the sea road at 8390 E, 747 N"
- plan gate: road `redDust` at [5200, 622] model `hornGate`
- plan gate: road `ember` at [6620, 570] model `hornGate`
- plan gate: road `frostpeak` at [6480, 1296] model `hornGate`
- plan gate: road `cloudpiercer` at [7616, 1168] model `hornGate`
- plan gate: road `leviathan` at [8390, 745] model `hornGate`
- walk `kunlun-frostpeak-frostpeak`: clear both ways (`chain1-after.txt`)
- walk `kunlun-town`: clear both ways (`chain2-after.txt`)
- walk `kunlun-emberWastes-redDust`: clear both ways (`chain2-after.txt`)
- walk `kunlun-emberWastes-ember`: clear both ways (`chain2-after.txt`)
- walk `kunlun-leviathanCoast-leviathan`: clear both ways (`chain2-after.txt`)
- walk `kunlun-emberWastes-underCliffs`: clear both ways (`chain2-after.txt`)
- walk `kunlun-leviathanCoast-underCliffs`: clear both ways (`chain2-after.txt`)

## People
- report: "The villages' people: 239 (51 in the fields, 82 at work in the yards, 11 at the stalls, 0 at the gates, 64 neighbours and children, 31 walking the roads)"
- report: "homes: 248 people with a door of their own among 125 (11 more sit too high over the street), on average 35 m away, at most 114 m; 42 with no way home (they leave out of sight; found by each look: 208, 240, 248); 10 taken out of corners nobody could have walked into; 42 steps round things in the way, 5 with no room to"
- report: "People: 62 in Cloudrest (0 keepers and customers, 0 at doors, 0 guards, 19 on benches, 22 at the tea seller's and the herb trays, 1 at wells, beds and goods, 0 talking, 20 children, 0 walking the streets, 0 guards on patrol, 0 going round the stalls, 0 on the road to the sect)"
- village-check Ramstone Camp: 88 people, 0 walk into something, 0 >30 cm off ground (worst 0.12 m), 0 no way home; 0/74 country houses blocked; camera 0 of 2648 looks blocked (0.0%)
- village-check Hornfold: 42 people, 0 walk into something, 0 >30 cm off ground (worst 0.08 m), 0 no way home; 0/17 country houses blocked; camera 7 of 816 looks blocked (0.9%)
- village-check Underfall: 43 people, 1 walk into something, 0 >30 cm off ground (worst 0.11 m), 0 no way home; 0/14 country houses blocked; camera 0 of 944 looks blocked (0.0%)
- village-check Seafoot: 37 people, 0 walk into something, 0 >30 cm off ground (worst 0.13 m), 0 no way home; 0/3 country houses blocked; camera 9 of 784 looks blocked (1.1%)
- way-check: "Walks: 323 of 291 people past 7 things; 0 people's walks touch one."

## Outstanding problems recorded
- place-check: "Lone places: 132 ways walked, 0 cut short"
- road-check: "Roads: 106 ways walked, 0 cut short"
- village-check: "into Kit buildings: cabinAOpen/COL_0: person 162 (townsman, Keep) home at 5628.6 E 1733.4 N"
- camera-check: "Camera: 866 places, 6928 looks, 282 shapes. Blocked before 39 (0.6%), now 0 (0.0%). Nearer than 1.2 m 0.0%, on average 5.3 m back of 5.5."
- report (steep path > 25%): "the path to the Westwind Bell, from 7838 E, 1284 N: 496 m, steepest 28%, 0 bridges"
- report (steep path > 25%): "the path to the Sword-Planted Cliff, from 7576 E, 1120 N: 370 m, steepest 29%, 0 bridges"
- report (steep path > 25%): "the path to the hall of the first vows, from 7956 E, 847 N: 306 m, steepest 28%, 0 bridges"
- report: "ways settled so a foot holds all along them: 1539 m2 moved, by up to 3.3 m (at 7831 E, 1104 N), in 1500 turns; a step 0.07 m too high is left at 7825 E, 1110 N"
- report: "The Gate of the Fallen Sect is come to from 7.5 m off, 180 degrees round: there is no room nearer"
- report: "The Sword-Planted Cliff is come to from 6.5 m off, 180 degrees round: there is no room nearer"
- report: "The Hollow Swordsman is come to from 17.0 m off, 180 degrees round: there is no room nearer"
- report: "The gatehouse cache is come to from 5.5 m off, 45 degrees round: there is no room nearer"
- report: "walks set right on the finished ground: 49 points raised or lowered, 5 moved round something, 2 with no way round, 0 given another round (person 162 going home at 5629 E 1734 N; person 162 going home at 5629 E 1734 N); 1 s to open ..."

## Assessment (from the code and reports)
- The "42 with no way home" on the report's `homes:` line are almost certainly the phantom "Cloudrest" townsfolk this land does not have: with no city in the plan, `NoCity()` (Editor/FoothillsCity.cs 97-101) parks the market square at 1,000,000 m, and `MarketDress()` (FoothillsMarket.cs 111-121) and the square's benches (StreetTrees, FoothillsGarden.cs 322-340) are still placed round it; `Seated`/`TeaCompany`/`Working` (FoothillsPeople.cs 276-332) then stand people there. `People:` line: 19 on benches + 22 at the tea seller's + 1 at wells = 42. Nobody can walk 1,000 km to a door, they are neither InCity nor InCountry so `Leave()` keeps them, and they ship in the Crowd with an empty `home`. They are never drawn (Crowd shows people within 70 m). Every settlement in village-check shows 0 with no way home. See NPC-ROUTES-AUDIT.md.
- The last in-game kept-place check (12-17 12:30) is five hours older than this build (report 17:31). Kunlun's placement after that rebuild has not been re-checked in game. The road, place, village and way checks (18:13-18:16) are current.
- Fallen-sect ruin on the 203 m plateau: three paths over 25% (Westwind Bell 28%, 496 m long). The lair (The Hollow Swordsman) is approached from 17 m off.
- 0 bridges and 19.6% unclimbable ground. Only 1 fishing bank and 3 herb spots, but 18 ore.
- Person 162 (townsman, Keep) walks home into a cabin wall at 5629 E, 1734 N, recorded twice as "no way round".

Status: Reviewed (from reports and plans only; not seen in game)

## Rebuilt 2026-12-18 night (priorities 9 and 10)
Status: **Tested** by the builder's report, Unity's checks and the game's kept-place and border walks (pack: 23:22). Nobody was watched going home.
- People with no way home: 42 -> 0. The 42 were the tea-house company and street-bench sitters of a city this land does not have, kept at a point off the map (`e9f0e770`).
- Unity: ways 132, 0 cut short; roads 106, 0. Game: kept places 0 wrong of 64.

## Where it stands, 29 December 2026

**What changed since the last section above:**
- Kunlun was built with its new places (TREE f40cb3cd, bd85bf83).
- Rams graze and masons work at Ramstone (TREE 56ea1af2).
- The land was judged wish by wish (TREE 040a9513).
- The terror can be met in its own hall (MAIN 705f9ded).
- The plan on paper: paving from gate to hall, fallen pillars, statues, racks, name niches, a plank walk (prep/d2/kunlun.md). Most are in the lands of 28 December (TREE patches/land-README.md).
- Its new places have people and activities, as drafts to read (TREE 1a5bef5b, 83b79c30).
- The land patch only finds room for a few things; not worth a build of its own (TREE patches/land-README.md). Kunlun is not among the lands for World-e3 (SECOND-PLAY.md).
- Report numbers are from TREE/unity/out, written in the night of 29 December for the lands of World-e2 (packed 05:14, Sessions/2026-12-29.md). 393 people with a door, 2 without a way home (7369 E, 190 N and 5071 E, 916 N). No room for one rain shelter (kunlun-report.txt). Checks of 28 December, older than the report: nobody walks into anything; 3 of 220 road walks and 1 of 150 place walks cut short (kunlun-village-check.txt, -road-check.txt, -place-check.txt).

**Seen in the game:** (ledger rows marked done; pictures are still pictures, nothing heard)
- Ruins joined by rubble, posts and paving (steam-lore e1/plan-rows kunlun-1 to -8; L2033, L2035, L2059).
- Fallen pillars, broken stair, sword racks, thrown statues, name niches, a stone ring (e1/plan-rows; L2046, L2048, L2050, L2053, L2055, L2082).
- The First Step answers with a ring and lights (e1/next-rows hid-step, F129).
- Stories pass, five of them (f1/qi-kunlun.txt.log, F122, L2076).
- Expansion places open their pages in World-e2: 69 PASS, 0 FAIL (TREE/unity/out/e2/play-kunlun-10/places-tour.txt).

**Still open:** (best first)
- L0066: the land review has not been played
- L2045: third lesson hall, one picture
- L2056: a long sword cut through rock
- L2071: plank walk out over the drop
- L2049: training grounds should look abandoned
- L2054: the mountain pass is not named
- L2057: wind worn words, owner writes them
- L2067: steps showing one at a time
- L2069: secret sword room under the court
- L2075: the sect's last day, held
- L2077: names of the forgotten sword masters
- L2078: why the Westwind Bell still stands
- L2080: the Hollow Swordsman's fate, two lines
- F128.2: displaced statues still in part
- F128.3: cliff memorials still in part
- F128.5: worn writing still in part
- L1497: judge in one played hour
- L2041: the whole land of fallen swords

Also open for this land, by what closes them (ledger/OPEN-BY-WHAT-CLOSES.md):
- close with their parts: F131 F132
- the owner: L3349 L3352 L3484 L3682
- a run that exists: L5387

**Work order:**
1. Look: hall, pillars, racks, rock cut (L2045, F128.2, F128.3, F128.5, L2049). A look.
2. The owner: yes or no on the last day, and the words (L2075, L2057, L2077, L2080, L2078). Owner.
3. Code, then build: the two without a way home and the cut walks. Code.
4. Land build when Kunlun is next built: plank walk, rock cut (L2071, L2056). A land build.
5. Later: stepping stones and sword room (L2067, L2069), after Thursday. Code and kit.
6. Walk the land review (L0066). The owner.
