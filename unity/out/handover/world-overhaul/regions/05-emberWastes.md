# 05 Ember Wastes (`emberWastes`)

## State after session 20 (2026-12-22, run w1)
Finished, checked in the packaged game, looked at. Everything under this section is older (2026-12-18) and is kept for reference.
- Villages: Slagfoot, Cooling Ford, Emberhook and Saltash are flat ash-grey earth houses (`dustVillage`); 52, 54, 52 and 45 people; a keeper at the shop in Slagfoot (5040 E, -872 N), Cooling Ford (4621 E, 80 N) and Saltash (6584 E, -1889 N).
- Of the work order below: 1 (Glass Crater on pale ash), 2 (the Kunlun bridge ends at an open gate, seen) and 3 (Cooling Ford dried, the Widow's crater dressed) are done. 7: one person still walks into a house at 5958 E, -553 N. Not worked on: 4, 5, 6, 8, 9, 10.
- Kept places 62 (rain shelters 10, were 12; `meeting_emberWastes_4` now at 7043 E, -1470 N).
- Eight road gates, five of them near a halt; `border` in the plan with `fade` 90.
- Stories: 5 side stories, 17 checks, all pass.
- Open: top of `KNOWN-ISSUES.md`.

## Work order (2026-12-19)
Source marks: "seen" = on the 2026-12-18 build; "older, recheck in game" = from pictures or reports before the 2026-12-18 pack, or not seen today. Rebuild = the land must be rebuilt (about 7.5 min plus join and pack); run-time = script and pack only (about 80 s). The land was last built 2026-12-18 08:31 (before the pack).

Faults, most noticed first (fault; source; kind; rebuild; shares with):
1. The Glass Crater (and so its smaller twin, the Glass Field) stands on green meadow with spikes: the lore says black glass. VISUAL-AUDIT (older, recheck in game; the Glass Field's fire vision was seen on 2026-12-18). Builder (ground under the crater and field) plus prop. Rebuild yes. Shares with 3.
2. The longest bridge (bridge on the Kunlun road, 60 m) runs into Cinderforge's red wall; no bridge is visible from its middle. VISUAL-AUDIT (picture 09:36, older, recheck in game: walk the bridge). Plan change (move the bridge or open a gate). Rebuild yes. Shares with 1.
3. Cooling Ford is lush green farmland in a volcanic land; the same black obsidian spike prop repeats across 19 needle places and the widow's crater. VISUAL-AUDIT (older, recheck in game). Builder. Rebuild yes. Shares with 1.
4. Steep paths: the old smelter 37%, the Ash Colossus 30%, the pavilion over the fire 28%, the smelter on the crater's edge 26%; 14.2% of the land cannot be climbed. Report (before the pack, recheck in game). Builder (path grade). Rebuild yes. Shares with 1.
5. The Hundred Pills hall, furnace and herb hall are models, no rooms, and the furnace is not an alchemy station. FEATURE-INVENTORY. Builder (a room or a bench). Large; owner choice (see QUESTION).
6. Three rivals of the Hundred Pills (Mo Qingyu, Bai Yunxiu, Xiao Linglong) have no place to stand and are never drawn. NPCS.md. Run-time (rows in Folk.Stands). Rebuild no.
7. A few people walk into things: 2 into redCornerTower, 2 walks touch a prop, "4 with no way round" for walks on the finished ground (person 196 at 6041 E, -607 N). Report (older, recheck in game). Builder. Rebuild yes. Shares with 1.
8. Rain shelters farthest apart of any land (a roof 440 m away at most, over 250 m along 5% of the roads). Report. Builder. Rebuild yes. Shares with 4.
9. The land sounds like the Foothills: no fire or wind bed. SYSTEMS-AUDIT. Run-time (a per-land ambience table). Rebuild no.
10. Lore not shown: the Furnace of the First Pill is cold (no glow or smoke), the crater has no shimmer at night, the sect's yearly measuring of the Ash Colossus is not shown. SECRETS (older, recheck in game; Glass Field wonder done). Run-time. Rebuild no.
Fixed, not open: the Glass Field wonder (visions and fire, seen 2026-12-18); 0 people with no way home.

At standard:
- Cinderforge: the wheel city under red brick, still the best view; the bridge arrives at a gate, not a wall.
- Glass Crater and Glass Field: black glass on pale ash, blades leaning out, glints at night.
- The Ash Colossus: a seated giant with a path round it and stakes at its foot.
- The Furnace of the First Pill: tall, cracked, warm at night; a stash at its foot.
- The Cinder Widow's lair: a dark crater edge you can stand at, with room to see her come.

Suggested order:
1. Rebuild A (one rebuild): faults 1, 2 (plan change), 3, 4, 7, 8.
2. Run-time pack (alone or with any pack): faults 6, 9, 10 and the quest scripts.
3. Owner choice: fault 5.


Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/emberWastes-report.txt` 12-18 08:31 (before pack)
- `unity/out/emberWastes-place-check.txt` 12-18 08:41 (before pack)
- `unity/out/emberWastes-road-check.txt` 12-18 08:41 (before pack)
- `unity/out/emberWastes-way-check.txt` 12-18 08:39 (before pack)
- `unity/out/emberWastes-village-check.txt` 12-18 08:39 (before pack)
- `unity/out/emberWastes-camera-check.txt` 12-18 08:42 (before pack)
- `unity/out/emberWastes-place-ways.txt` 12-18 08:24 (before pack)
- `unity/out/emberWastes-road-ways.txt` 12-18 08:31 (before pack)
- plan `Assets/World/Regions/emberWastes.json` 12-18 05:02 (before pack)
- in-game kept-place check: `batch-...-sites-emberWastes/savecheck-sites.txt` 12-18 09:11: "emberWastes: 0 wrong of 64"

Held by: Hundred Pills Valley (hundredPills). Neighbours (src/data/map.ts): redDust, kunlun, mirageSands, leviathanCoast, thousandIsles. Tiles: 100 (mortal-world-report.txt).

## Settlements
- town of arrival: Cinderforge City at [6075, -505] (plan `town`)
- Cinderforge City, kind `city`, at [6075, -505], radius 178; levelled to 118 m, from 117 m in the rough world, eased over 22 m; people (village-check) 674
- Slagfoot, kind `mining`, at [5055, -870], radius 58; levelled to 38 m, from 39 m in the rough world, eased over 80 m; people (village-check) 42
- Cooling Ford, kind `farming`, at [4640, 118], radius 50; levelled to 8 m, from 8 m in the rough world, eased over 60 m; people (village-check) 43
- Emberhook, kind `hunter`, at [6100, -1700], radius 50; levelled to 29 m, from 31 m in the rough world, eased over 80 m; people (village-check) 56
- Saltash, kind `merchant`, at [6610, -1880], radius 46; levelled to 11 m, from 9 m in the rough world, eased over 70 m; people (village-check) 32
- report: "Cooling Ford: strung along its road (112 m from the middle), a back street on the higher side"
- report: "Emberhook: strung along its road (9 m from the middle), a back street on the higher side"
- report: "Saltash: strung along its road (29 m from the middle), a back street on the higher side"
- report: "Slagfoot: a shrine at its heart"
- report: "Footprints: the city, 402 buildings (market stalls among them) in 72 walled compounds and along the streets, 363 pieces of yard wall (the masterplan's count: about 227)"
- report: "outside the wall: 29 buildings in the gate and bridge suburbs"
- report: "in all: 512 footprints, 69 pieces of city wall and towers"
- report: "villages and farms: 52 fenced yards, 41 fields and orchards, 8 farmsteads, 0 hillside of rice terraces"
- city buildings (report `city:` lines): caravan yards 1, courtyard homes 13, gatehouses 3, inns 2, market stalls 80, shops 76, terraced houses 135, terraced workshops 56, the restaurant 1, wall pieces 51, what stands in the middle 1, workshops 4
- insides: Cooling Ford: 14 of 18 buildings can be gone into; scenery: countryStore 4 | Emberhook: 14 of 17 buildings can be gone into; scenery: countryStore 3 | farms, roads and gate suburbs: 35 of 35 buildings can be gone into | Saltash: 15 of 15 buildings can be gone into | Slagfoot: 24 of 25 buildings can be gone into; scenery: countryStore 1 | the sect: 0 of 0 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 303 of 304 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: The Glass Crater (glassCrater) at 7355 E, -638 N, 22 m
- landmark: The Ash Colossus (ashColossus) at 6190 E, -788 N, 122 m
- landmark: Furnace of the First Pill (firstFurnace) at 6106 E, 88 N, 177 m
- secret: A stash under the furnace (emberChest) at 6101 E, 87 N, 177 m
- secret: A prospector (emberBones) at 7681 E, -766 N, 9 m, 236 m from a road
- secret: A surveyor’s cairn (emberCairn) at 6306 E, -1120 N, 253 m, 440 m from a road
- hidden: The Glass Field (hpGlassField) at 5443 E, -1897 N, 7 m
- lone-place models (38, report "The lone places:"): the black needles, the black needles, the black needles, the black needles, the black needles, the black needles, the black needles, the black needles, the black needles, the black needles, the black needles, the black needles, the black needles, the black needles, the black needles, the black needles, the black needles, the black needles, the black needles, the Ash Colossus, the Furnace of the First Pill, the Glass Crater, the Glass Field, the crater where the earth-fire breaks the surface, the smelter on the crater's edge, the old smelter, the pavilion over the fire, the glass-blowers' old furnace, the Slagfoot smelter, a vent, a vent, a small vent, a small vent, a vent, a small vent, the hall of Hundred Pills Valley, the Hundred Pills' furnace, the Hundred Pills' herb hall

## Terror, hunting grounds, king
- lair: The Cinder Widow (terror_emberWastes) at 7020 E, -1693 N, 8 m
- hunt: The Scorpion Flats (scorpionFlats) at 5300 E, -1462 N, 29 m, 478 m from a road
- hunt: The Salamander Vents (salamanderVents) at 5503 E, -1707 N, 14 m, 170 m from a road
- king: the king's clearing on The Salamander Vents (salamanderVentsKing) at 5388 E, -1737 N, 8 m, 158 m from a road
- plan hunts: scorpionFlats, salamanderVents

## Caves and mines
- report: "the mine: 5194 E, -798 N"
- report: "cavernMine lies behind the scorch-iron diggings, 136 m down"

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): anQiyue; Hundred Pills: wenShuyi (head), gaoBai, peiRuolan (new hall, 12-18)

## Activities (kept places)
- report: "The kept places: 2 fish, 9 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 7 meeting, 11 ore, 5 seat, 3 secret, 12 shelter, 4 wood; high land is over 242 m, hill land over 91 m (found in 11 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 5, bench 0, fish 2, land 3, herb 9, ore 11, wood 4, meeting 7, shelter 12; reserved in all 64
- herb: Flame Heart Lily x6, Earth Marrow Root, Ember Root Ginseng, Sunfire Chrysanthemum
- ore: Scorch Iron x6, Black Meteoric Iron, Earth Marrow Crystal, Spirit Cinnabar, Divine Sun Gold, Star-Core Ore
- wood: Ember Wood x2, Phoenix Parasol Wood, Phoenix Wutong Heartwood
- seat (5): the seat over the fire (6284 E, -1035 N, 386 m off road); the seat at the top of the south pass (6324 E, -1214 N, 508 m off road); the seat in the scorched wood (5386 E, -718 N, 60 m off road); the seat by the cool river (4823 E, 23 N, 100 m off road); the seat on the ash plain (6675 E, -1684 N, 76 m off road)
- fish (2): the bank at Cooling Ford (4843 E, 31 N, 94 m off road); the bank under the ash hills (5045 E, 208 N, 182 m off road)
- land (3): the plot at Cooling Ford (4851 E, 81 N, 36 m off road); the plot under the ash (4902 E, -818 N, 54 m off road); the plot on the rainy side (6396 E, -1941 N, 60 m off road)
- workbench (outdoor `bench` sites): 0

## Roads, borders, bridges
- report: "Borders: 7 roads run on into their neighbours' own"
- report: "Roads: 50 (13.6 km), 3 bridges"
- report: "rain shelters: 12; out on the roads a roof is 71 m away on the whole, 440 m at the most, over 250 m along 5% of them"
- report: "Borders: 55 tile edges brought to their neighbours' ground, 20.4 ha moved, the most by 244 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 14.2% of the square"
- report: "Steepest-rising tile: T-21_0, 247 m from its lowest to its highest point"
- main roads (name, length, steepest): the Red Dust road 1210m 17%; the Kunlun road 976m 17%; the Mirage road 1466m 17%; the island road 1352m 13%; the road on the rainy side 1380m 13%; the road under the Kunlun cliffs 694m 13%; the climb to the crater's rim 1280m 22%; the road round the mountain 394m 13%; the lane to Cooling Ford 86m 13%
- report: "bridge on redDust at (5868 E, -504 N), 59 m"
- report: "bridge on kunlun at (6053 E, -300 N), 60 m"
- report: "bridge on mirage at (6075 E, -697 N), 57 m"
- report: "bridge suburb: the Willowmere road has no bridge"
- report: "a gate over the Red Dust road at 5705 E, -576 N"
- report: "a gate over the Kunlun road at 6058 E, -58 N"
- report: "a gate over the Mirage road at 6072 E, -1044 N"
- report: "a gate over the Red Dust road at 5103 E, -849 N"
- plan gate: road `redDust` at [5700, -576] model `cinderGate`
- plan gate: road `kunlun` at [6062, -60] model `cinderGate`
- plan gate: road `mirage` at [6078, -1040] model `cinderGate`
- plan gate: road `redDust` at [4990, -884] model `cinderGate`
- walk `emberWastes-town`: clear both ways (`chain-after5.txt`)
- walk `emberWastes-redDust-redDust`: clear both ways (`chain-after5.txt`)
- walk `emberWastes-kunlun-kunlun`: clear both ways (`chain-after5.txt`)
- walk `emberWastes-mirageSands-mirage`: clear both ways (`chain-after5.txt`)
- walk `emberWastes-mirageSands-isles`: clear both ways (`chain-after5.txt`)
- walk `emberWastes-kunlun-rainy`: clear both ways (`chain-after5.txt`)
- walk `emberWastes-kunlun-kunlunRedDust`: clear both ways (`chain-after5.txt`)
- walk `emberWastes-redDust-kunlunRedDust`: clear both ways (`chain-after5.txt`)

## People
- report: "The villages' people: 207 (44 in the fields, 72 at work in the yards, 11 at the stalls, 0 at the gates, 64 neighbours and children, 16 walking the roads)"
- report: "homes: 841 people with a door of their own among 215 (61 more sit too high over the street), on average 44 m away, at most 241 m; 0 with no way home (they leave out of sight; found by each look: 693, 833, 841); 36 taken out of corners nobody could have walked into; 110 steps round things in the way, 12 with no room to"
- report: "People: 710 in Cloudrest (163 keepers and customers, 1 at doors, 0 guards, 0 on benches, 28 at the tea seller's and the herb trays, 26 at wells, beds and goods, 194 talking, 25 children, 261 walking the streets, 12 guards on patrol, 0 going round the stalls, 0 on the road to the sect)"
- village-check Cinderforge City: 674 people, 2 walk into something, 0 >30 cm off ground (worst 0.25 m), 0 no way home
- village-check Slagfoot: 42 people, 0 walk into something, 0 >30 cm off ground (worst 0.13 m), 0 no way home; 0/24 country houses blocked; camera 0 of 880 looks blocked (0.0%)
- village-check Cooling Ford: 43 people, 0 walk into something, 0 >30 cm off ground (worst 0.09 m), 0 no way home; 0/13 country houses blocked; camera 1 of 512 looks blocked (0.2%)
- village-check Emberhook: 56 people, 0 walk into something, 0 >30 cm off ground (worst 0.08 m), 0 no way home; 0/13 country houses blocked; camera 1 of 1088 looks blocked (0.1%)
- village-check Saltash: 32 people, 0 walk into something, 0 >30 cm off ground (worst 0.10 m), 0 no way home; 0/2 country houses blocked; camera 7 of 632 looks blocked (1.1%)
- way-check: "Walks: 1170 of 881 people past 305 things; 2 people's walks touch one."

## Outstanding problems recorded
- place-check: "Lone places: 138 ways walked, 0 cut short"
- road-check: "Roads: 88 ways walked, 0 cut short"
- way-check: 2 people's walks touch a prop (goodsBarrels x1, postLanternRed_LOD0 x1); first: "person 13 (merchant, Keep) home: goodsBarrels at (-6111.1, 117.9, 499.4), middle of the body 0.20 m from it at (-6109.9, 118.4, 499.5), way of 31"
- village-check: "into Kit buildings: redCornerTower/COL_0: person 328 (fisherman, Chat) home at 5921.0 E -463.0 N"
- village-check: "into Kit buildings: redCornerTower/COL_0: person 333 (townswoman, Chat) home at 5961.0 E -393.0 N"
- camera-check: "Camera: 2993 places, 23944 looks, 1255 shapes. Blocked before 733 (3.1%), now 53 (0.2%). Nearer than 1.2 m 0.2%, on average 5.0 m back of 5.5."
- report (steep path > 25%): "the path to the Ash Colossus, from 6109 E, -802 N: 84 m, steepest 30%, 0 bridges"
- report (steep path > 25%): "the path to the smelter on the crater's edge, from 5760 E, -570 N: 46 m, steepest 26%, 0 bridges"
- report (steep path > 25%): "the path to the old smelter, from 6109 E, -802 N: 122 m, steepest 37%, 0 bridges"
- report (steep path > 25%): "the path to the pavilion over the fire, from 6542 E, -755 N: 146 m, steepest 28%, 0 bridges"
- report: "The Glass Crater is come to from 23.5 m off, 90 degrees round: there is no room nearer"
- report: "The Ash Colossus is come to from 10.5 m off, 180 degrees round: there is no room nearer"
- report: "Furnace of the First Pill is come to from 12.5 m off, 90 degrees round: there is no room nearer"
- report: "The Glass Field is come to from 12.5 m off, 90 degrees round: there is no room nearer"
- report: "The Cinder Widow is come to from 13.0 m off, 90 degrees round: there is no room nearer"
- report: "A stash under the furnace is come to from 8.0 m off, 15 degrees round: there is no room nearer"
- report: "walks set right on the finished ground: 257 points raised or lowered, 34 moved round something, 4 with no way round, 0 given another round (person 196 going home at 6041 E -607 N; person 196 going home at 6041 E -607 N; person 734 ..."

## Assessment (from the code and reports)
- Wheel city Cinderforge (674 people); 0 with no way home. The city absorbs the market square, so no phantom townsfolk here.
- The Hundred Pills hall, furnace and herb hall (new 12-18) are lone-place models. "insides: the sect: 0 of 0", and the kept places have no `bench`, so the sect furnace is scenery, not a working alchemy station. Its three elders pass the folk check.
- Four paths are steeper than 25% (old smelter 37%, Ash Colossus 30%); six kept places are approached from 8-23 m off.
- Unclimbable ground 14.2%; the longest stretch without a rain shelter of any land (a roof 440 m away at most, over 250 m along 5% of roads; 71 m on average).
- "4 with no way round" on the walks set on the finished ground: person 196 and others go home through something.

Status: Reviewed (from reports and plans only; not seen in game)

## The last round (2026-12-23, run n16a)
Built 2026-12-23, in the pack of 01:46, pushed, not deployed. Unity and game checks: `TEST-RESULTS.md`, top. Pictures seen by me and, blind, by a sub-agent: no broken place.
- Stories pass. The Ash Colossus, the First Furnace, the glass crater and the border pairs are right.
- The restaurant has its inside; seen from outside, not yet sat in.
- Open: no room was found for 10 shelters. The chest at the First Furnace passes its check but no picture shows it.

## Where it stands, 29 December 2026

**What changed since the last section above:**
- Ember was built again: four homes became homes and every door in Cinderforge can be reached (TREE 204494bb, d16d6954).
- A caller opens the city's auction, and two shy cats hide until they trust you (TREE 2c51f90d).
- The land was judged line by line (TREE 49813d63).
- A pale flower opens beside whoever stands still (MAIN 70e94c15).
- The plan on paper: smithies, slag channels, coal bays, a way into the cold furnace (prep/d2/emberWastes.md).
- The land patch adds burnt ground under the Glass Field and keeps trees off the lava's edge (TREE patches/land-README.md).
- World-e3 is to give the silent cells a real house, not the city gate, and mend the steps to Twin Basin Baths (TREE docs/world-plan/finish/SECOND-PLAY.md). World-e3 is being built and nobody has seen it.
- Report numbers are from TREE/unity/out, written in the night of 29 December for the lands of World-e2 (packed 05:14, Sessions/2026-12-29.md). 948 people with a door, 2 without a way home. Things without room: 1 (emberWastes-report.txt). Checks of 29 December: nobody walks into anything; 7 of 198 road walks cut short, mostly the lane to Twin Basin Baths (SECOND-PLAY.md), and 1 of 170 place walks (emberWastes-road-check.txt, -place-check.txt).

**Seen in the game:** (ledger rows marked done; pictures are still pictures, nothing heard)
- City and villages in pictures made before the new places: unity/out/batch-emberWastes-views-emberWastes/ (L1838 to L1848).
- City in its crater, glow by night (f2/look2/ember-rim.png, ember-night.png; L1864, L1886).
- Warm spring with a bench (steam-lore e1/plan-rows emberWastes-5, L1877).
- Stories pass, five of them (f1/qi-emberWastes.txt.log, F092).
- Shops close at night and open at noon (f2/lands-noon, lands-midnight; L3122).
- Expansion places open their pages in World-e2: 121 PASS, 0 FAIL (TREE/unity/out/e2/play-emberWastes-10/places-tour.txt).

**Still open:** (best first)
- L0062: the land review has not been played
- L1906: cold furnace under Colossus: look inside
- F102: furnace and cavern under the Colossus
- L1873: slag cooling channels, built; take picture
- L1872: somebody working at the forging yard anvil
- L1874: more and larger slag heaps
- L1858: glass growing from dark burnt ground
- L1881: wider cracks, red and green bushes
- L1302: road from the air, one view
- L1849: Hundred Pills Valley close picture
- L1888: the Valley as an alchemy compound
- L1224: real fire in the furnaces
- L1876: nothing scorched on the street houses
- L1280: longest bridge view faces a wall
- L1895: disciples tending the fires, by day
- L1912: pill furnace fragments, owner first
- L1914: injured smith story not written
- L1915: who made the two marks
- L1917: signs of the Widow through vents

Also open for this land, by what closes them (ledger/OPEN-BY-WHAT-CLOSES.md):
- a run that exists: F097.10
- close with an expansion row: L3049
- the owner: L3482 L3680

**Work order:**
1. Look: furnace, channels, glass ground, lava edge, Valley (L1906, L1873, L1858, L1849, L1888). A look.
2. Code: the smith at the anvil (L1872). Code.
3. Land build: the last cut lane, slag heaps, ground cracks, bridge view (L1874, L1881, L1280). A land build.
4. Look by day for disciples and streets (L1895, L1302). A look.
5. The owner: furnace fragments, smith, marks, Widow signs (L1912, L1914, L1915, L1917). Owner.
6. Walk the land review (L0062). The owner.
