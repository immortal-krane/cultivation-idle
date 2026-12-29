# 01 Azure Cloud Foothills (`azureFoothills`)

## Work order (2026-12-19)
Built from `KNOWN-ISSUES.md` only: what it still lists open for Azure. Another session is rebuilding Azure now.
1. A stone needle stands on the footpath to the Cliff Stair (about 762 E, 660 N), 20 m west of where the den path leaves it; the walker stops once and goes round | KNOWN-ISSUES, `p8views/stair-rock.png` | builder (crag rule, cause not found) | yes | 2.
2. Greymane held up on his way home once in three den-check runs (4 m in 25 s, then stood 30 m from his place); the rerun passed. May be the dead trees and boulders by the den's new path | KNOWN-ISSUES | builder or run-time (cause not found) | yes if it is the ground | 1.
3. 3 valley folk with no way home: an old man and a townswoman on the bench by the Spring Cave (-886 E, 1142 N), a farmer at -360 E, 1127 N | KNOWN-ISSUES line "14 real people in six lands", NPC-ROUTES-AUDIT | builder | yes | 1. Not marked fixed; recheck in game.
4. Secrets share five generic props; azureCairn is 0.9 m and the urn stands 5.5 m out from the pine, not among its roots | KNOWN-ISSUES, SECRETS.md | builder (new props) | yes | 1.
5. Some places are found from too far off (the Sword-Testing Stone is come to from 8 m) | KNOWN-ISSUES "13 places", SECRETS.md | builder (stands) | yes | 1.
6. Old "X found." toast and the new Discovered moment both show | KNOWN-ISSUES | run-time | no | none.
7. Terrors pop in between 45 and 70 m and wake through ridges (Greymane included) | KNOWN-ISSUES combat line | run-time | no | none. Recheck in game.
Fixed (do not reopen): Greymane's den has its own path (`4df8bcb2`); the sect's 24 have doors (`4df8bcb2`); the seven places with nowhere to stand (`75fd635a`); the Spring Cave path was never 89%.
At standard:
- Cloudrest is a walled city with the sect above it; every road in is open, and the Cliff Stair path has nothing on it.
- The Pine, the Steps, the Stone and the hermit's cave each read as the thing their lore says, with something to look at.
- The five outdoor benches and the field are the player's first hands-on place and stay clear of people and props.
- Greymane's den is reached by its own path; the wolf waits where the stand is and walks home when the fight ends.
Suggested order: fix 1, 2 and 3 in this rebuild together; 4 and 5 can ride with them if the builder is open. 6 and 7 are run-time and do not need a rebuild.

Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/azureFoothills-report.txt` 12-17 21:38 (before pack)
- `unity/out/place-check.txt` 12-17 23:04 (before pack)
- `unity/out/road-check.txt` 12-17 23:06 (before pack)
- `unity/out/way-check.txt` 12-17 23:02 (before pack)
- `unity/out/village-check.txt` 12-17 23:01 (before pack)
- `unity/out/camera-check.txt` 12-17 23:06 (before pack)
- `unity/out/place-ways.txt` 12-17 21:28 (before pack)
- `unity/out/road-ways.txt` 12-17 21:38 (before pack)
- plan `Assets/World/Regions/foothills.json` 12-16 13:09 (before pack)
- in-game kept-place check: `batch-...-sites-azureFoothills/savecheck-sites.txt` 12-18 00:35: "azureFoothills: 0 wrong of 75"

Held by: Azure Cloud Sword Sect (azureCloud). Neighbours (src/data/map.ts): willowmere, soulValley, redDust, blackwindMarsh, frostpeak. Tiles: 100 (mortal-world-report.txt).

## Settlements
- town of arrival: Cloudrest City at [0, 0] (plan `town`)
- Cloudrest City, kind `city`, at box [-270, -230, 270, 230], radius -; levelled to 36 m (south) to 48 m (north), from 43 m in the rough world, eased over 170 m; people (village-check) 1005
- Riverside town, kind `riverside`, at [-540, -220], radius 95; levelled to 16 m, from 12 m in the rough world, eased over 120 m; people (village-check) 59
- Merchant town, kind `merchant`, at [640, -40], radius 95; levelled to 42 m, from 55 m in the rough world, eased over 170 m; people (village-check) 60
- Farming village, kind `farming`, at [-20, -640], radius 85; levelled to 27 m, from 25 m in the rough world, eased over 130 m; people (village-check) 63
- Hunter village, kind `hunter`, at [-760, 640], radius 70; levelled to 55 m, from 33 m in the rough world, eased over 120 m; people (village-check) 49
- Mountain village, kind `mountainVillage`, at [470, 520], radius 70; levelled to 46 m, from 44 m in the rough world, eased over 110 m; people (village-check) 54
- Mining hamlet, kind `mining`, at [1060, 320], radius 55; levelled to 50 m, from 52 m in the rough world, eased over 100 m; people (village-check) 34
- report: "Mining hamlet: strung along its road (6 m from the middle), a back street on the higher side"
- report: "Farming village: a shrine at its heart, by the bridge"
- report: "Footprints: the city, 923 buildings (market stalls among them) in 120 walled compounds and along the streets, 516 pieces of yard wall (the masterplan's count: about 227)"
- report: "outside the wall: 125 buildings in the gate and bridge suburbs"
- report: "in all: 1382 footprints, 182 pieces of city wall and towers"
- report: "villages and farms: 109 fenced yards, 77 fields and orchards, 23 farmsteads, 1 hillside of rice terraces"
- city buildings (report `city:` lines): arena halls 10, barracks 4, caravan yard 3, courtyard homes 31, courtyards inside the blocks 17, cultivators' halls 9, drum tower 1, gatehouses 4, government halls 8, inns 11, market stalls 199, noble estates 10, pagoda 1, post station and stables 3, shops 246, teleportation array 1, terraced houses 90, terraced workshops 34, the auction house 1, the teahouse 1, wall bastions 11, wall pieces 92, ward landmarks 15, water gates 8, workshop fronts 36, workshops 7
- insides: Farming village: 24 of 28 buildings can be gone into; scenery: countryStore 4 | farms, roads and gate suburbs: 144 of 144 buildings can be gone into | Hunter village: 19 of 22 buildings can be gone into; scenery: countryStore 3 | Merchant town: 39 of 39 buildings can be gone into | Mining hamlet: 12 of 13 buildings can be gone into; scenery: countryStore 1 | Mountain village: 20 of 22 buildings can be gone into; scenery: countryStore 2 | Riverside town: 42 of 42 buildings can be gone into | the sect: 81 of 81 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 637 of 642 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: The Sword-Testing Stone (swordTestingStone) at 1108 E, 1326 N, 182 m
- landmark: The First Patriarch’s Pine (patriarchPine) at 656 E, 855 N, 88 m
- landmark: Cloud-Washing Steps (cloudWashingSteps) at 603 E, 1309 N, 86 m
- secret: An outer disciple’s cairn (azureCairn) at -1162 E, 171 N, 56 m, 524 m from a road
- secret: An urn among the roots (azureUrn) at 658 E, 860 N, 88 m
- secret: A fisherman’s box (azureChest) at 666 E, 445 N, 36 m, 164 m from a road
- hidden: The Hermit’s Empty Cave (hpHermitsCave) at 253 E, 684 N, 40 m
- lone-place models (14, report "The lone places:"): the Jade Mirror Pavilion, the Heaven-Worship Altar, First Patriarch's Pine, the Pine on the Knoll, the Spring Cave, the Hermit's Empty Cave, the Wolf's Den, the Sealed Door, a hermit's hut, a hermit's hut, a hermit's hut, the robbers' camp off the Soul Valley road, the robbers' camp off the Blackwind road, the ferry

## Terror, hunting grounds, king
- lair: Greymane, the Wolf Who Waits (terror_azureFoothills) at 776 E, 670 N, 41 m
- hunt: The Lower Terraces (lowerTerraces) at -328 E, -795 N, 34 m, 216 m from a road
- hunt: Moonshadow Ridge (moonshadowRidge) at -380 E, 86 N, 44 m, 144 m from a road
- king: the king's clearing on Moonshadow Ridge (moonshadowRidgeKing) at -334 E, 69 N, 46 m, 108 m from a road
- plan hunts: lowerTerraces, moonshadowRidge

## Caves and mines
- report: "the mine: 1185 E, 418 N"
- report: "cavernSpring lies behind the Spring Cave, 50 m down"
- report: "cavernDen lies behind the Wolf's Den, 67 m down"
- report: "cavernHermit lies behind the Hermit's Empty Cave, 65 m down"
- report: "cavernMine lies behind the Foothills mine, 70 m down"

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): yunQingxuan, huaLian, linTian, guWenshu, meiQingshan; sect: luChangfeng (head), qiuLan, fangYuqing (elders)
- report: "sect tier, the sect entrance: levelled at 50 m, 140 by 90 m (the ground there was 53 m)"
- report: "sect tier, the outer sect, lower shelf: levelled at 64 m, 190 by 84 m (the ground there was 67 m)"
- report: "sect tier, the outer sect, middle shelf: levelled at 76 m, 184 by 88 m (the ground there was 73 m)"
- report: "sect tier, the outer sect, upper shelf: levelled at 88 m, 160 by 84 m (the ground there was 70 m)"
- report: "sect tier, the inner sect: levelled at 110 m, 176 by 112 m (the ground there was 102 m)"
- report: "sect tier, the inner sect, upper court: levelled at 128 m, 124 by 80 m (the ground there was 83 m)"
- report: "sect, entrance: 9 of 9"
- report: "sect, outerLow: 11 of 13 (no room for sectDorm sectDorm)"
- report: "sect, outerMid: 14 of 14"
- report: "sect, outerHigh: 13 of 13"
- report: "sect, inner: 15 of 15"
- report: "sect, innerHigh: 10 of 10"
- report: "sect, supreme: 13 of 14 (no room for summitPavilion)"
- report: "sect, sword: 8 of 8"
- report: "sect, alchemy: 8 of 8"
- report: "sect, beast: 7 of 7"
- report: "sect, trial: 6 of 7 (no room for sectDormGreen)"
- report: "sect, artifact: 7 of 7"
- report: "sect, abandoned: 5 of 5"

## Activities (kept places)
- report: "The kept places: 5 bench, 5 fish, 10 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 7 meeting, 4 ore, 9 seat, 3 secret, 11 shelter, 10 wood; high land is over 51 m, hill land over 43 m (found in 14 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 9, bench 5, fish 5, land 3, herb 10, ore 4, wood 10, meeting 7, shelter 11; reserved in all 75
- herb: Spirit Grass x6, Morning Dew Lotus, Jade Ginseng, Immortal Peach Blossom, Heavenly Dao Grass
- ore: Spirit Copper, Cold Iron, Spirit Jade, Sky-Mending Stone
- wood: Spirit Wood x6, Cloud Pine, Peachwood, World Tree Heartwood, Primeval Jianmu Core
- seat (9): the seat under the Pine on the Knoll (534 E, -455 N); the First Patriarch's seat (648 E, 852 N); the seat by Twin Falls (688 E, 625 N, 40 m off road); the overlook at Jade Mirror Lake (-1080 E, 1196 N, 208 m off road); the seat in the bamboo (-149 E, -489 N, 84 m off road); the seat above the clouds (-634 E, 1043 N, 318 m off road); the bend in the Azure River (-579 E, 323 N, 52 m off road); the seat among the stone needles (-800 E, 532 N, 62 m off road); the hill over the southern fields (-50 E, -848 N, 118 m off road)
- fish (5): the lakeside bank (-1055 E, 1268 N, 266 m off road); the lower river bank (-570 E, -318 N, 18 m off road); the river bank below the bridges (-583 E, 92 N, 16 m off road); the stream bank (132 E, -370 N, 10 m off road); the upper river bank (-53 E, 1299 N, 344 m off road)
- land (3): the plot by the river (59 E, -285 N, 12 m off road); the plot under the hills (433 E, -325 N, 44 m off road); the plot in the pines (-291 E, 384 N, 12 m off road)
- bench (5): the furnace court (743 E, 1308 N); the artifact forge (685 E, 1083 N); the beast yard (1158 E, 1038 N); the Heaven-Worship Altar (617 E, 575 N); the puppet workshop (711 E, 1074 N)
- workbench (outdoor `bench` sites): 5
- report: "no room for a rain shelter (shelter_azureFoothills_11): 0 places would do, 0 tried for a way there"

## Roads, borders, bridges
- report: "Borders: 5 roads run on into their neighbours' own"
- report: "Roads: 105 (24.1 km), 15 bridges"
- report: "rain shelters: 11; out on the roads a roof is 53 m away on the whole, 352 m at the most, over 250 m along 2% of them"
- report: "Borders: 40 tile edges brought to their neighbours' ground, 8.7 ha moved, the most by 577 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 3.9% of the square"
- report: "Steepest-rising tile: T-4_-6, 264 m from its lowest to its highest point"
- main roads (name, length, steepest): the Willowmere road 1814m 8%; the Red Dust road 1494m 8%; the Blackwind road 1082m 13%; the Soul Valley road 2048m 13%; the Frostpeak road 1528m 17%; the sect road 478m 17%; the farming village to the merchant town 950m 13%; the merchant town to the mountain village 718m 13%; the mining road 598m 13%; the hunter village to the riverside town 1008m 13%; the path to Jade Mirror Lake 550m 20%; the north-south avenue 364m 8%; the east-west avenue 552m 33%; the north gate's street 24m 8%
- report: "bridge on willowmere at (-947 E, -585 N), 59 m"
- report: "bridge on blackwind at (41 E, -541 N), 38 m"
- report: "bridge on soulValley at (-528 E, 471 N), 38 m"
- report: "bridge on frostpeak at (248 E, 1490 N), 33 m"
- report: "bridge on sectRoad at (573 E, 656 N), 20 m"
- report: "bridge on riversideFarm at (-68 E, -662 N), 35 m"
- report: "bridge on merchantMountain at (533 E, 379 N), 28 m"
- report: "bridge on hunterRiverside at (-573 E, 27 N), 16 m"
- report: "bridge on hunterRiverside at (-538 E, -124 N), 44 m"
- report: "bridge on avenueEW at (254 E, 0 N), 40 m"
- report: "bridge on cityEW0 at (196 E, -216 N), 48 m"
- report: "bridge on cityEW1 at (217 E, -120 N), 38 m"
- report: "bridge on cityNS4 at (256 E, -42 N), 73 m"
- report: "bridge on cityNS4 at (256 E, 46 N), 81 m"
- report: "bridge on mountainVillageTrail at (594 E, 754 N), 16 m"
- report: "bridge suburb at (-947 E, -585 N): 20 buildings, 2 landings"
- walk `azureFoothills-willowmere-willowmere`: clear both ways (`chain-after2.txt`)
- walk `azureFoothills-redDust-redDust`: clear both ways (`chain-after2.txt`)
- walk `azureFoothills-willowmere-blackwind`: clear both ways (`chain-after2.txt`)
- walk `azureFoothills-soulValley-soulValley`: clear both ways (`chain-after2.txt`)
- walk `azureFoothills-frostpeak-frostpeak`: clear both ways (`chain-after2.txt`)

## People
- report: "The villages' people: 394 (101 in the fields, 97 at work in the yards, 19 at the stalls, 6 at the gates, 96 neighbours and children, 75 walking the roads)"
- report: "homes: 1546 people with a door of their own among 565 (215 more sit too high over the street), on average 64 m away, at most 325 m; 27 with no way home (they leave out of sight; found by each look: 1408, 1510, 1546); 23 taken out of corners nobody could have walked into; 318 steps round things in the way, 22 with no room to"
- report: "People: 1020 in Cloudrest (376 keepers and customers, 1 at doors, 26 guards, 22 on benches, 22 at the tea seller's and the herb trays, 42 at wells, beds and goods, 112 talking, 22 children, 282 walking the streets, 14 guards on patrol, 84 going round the stalls, 17 on the road to the sect)"
- village-check Riverside: 59 people, 0 walk into something, 0 >30 cm off ground (worst 0.13 m), 0 no way home; 0/31 country houses blocked; camera 4 of 2056 looks blocked (0.2%)
- village-check Merchant: 60 people, 0 walk into something, 0 >30 cm off ground (worst 0.12 m), 0 no way home; 0/14 country houses blocked; camera 5 of 2424 looks blocked (0.2%)
- village-check Farming: 63 people, 0 walk into something, 0 >30 cm off ground (worst 0.11 m), 0 no way home; 0/22 country houses blocked; camera 1 of 1696 looks blocked (0.1%)
- village-check Hunter: 49 people, 0 walk into something, 0 >30 cm off ground (worst 0.10 m), 0 no way home; 0/19 country houses blocked; camera 2 of 1872 looks blocked (0.1%)
- village-check Mountain: 54 people, 0 walk into something, 0 >30 cm off ground (worst 0.11 m), 0 no way home; 0/14 country houses blocked; camera 4 of 1256 looks blocked (0.3%)
- village-check Mining: 34 people, 0 walk into something, 0 >30 cm off ground (worst 0.11 m), 0 no way home; 0/12 country houses blocked; camera 0 of 768 looks blocked (0.0%)
- village-check Cloudrest: 1005 people, 1 walk into something, 1 >30 cm off ground (worst 0.31 m), 0 no way home
- village-check Sect: 268 people, 0 walk into something, 0 >30 cm off ground (worst 0.21 m), 24 no way home
- way-check: "Walks: 2138 of 1657 people past 526 things; 2 people's walks touch one."

## Rebuilt 2026-12-18 night (priority 8, commit `4df8bcb2`)
Status: **Tested** in the packaged game for the paths and kept places; **Visually verified** for the den path, the plot and the Spring Cave bridge; the sect homes are proven by the builder's report and Unity's check only (nobody was followed home).
- Wolf's Den: "the path to the Wolf's Den, from 792 E, 655 N: 18 m, steepest 4%, 0 bridges". Seen from above and from the path.
- Spring Cave path: reported 27% (the deck, not the river bed). Walked both ways in the game, never stuck.
- place-check now "Lone places: 166 ways walked, 0 cut short"; road-check "Roads: 146 ways walked, 0 cut short". The Spirit Jade waystone stepped aside ("1 waystones stepped aside, 0 taken away"); the Mountain village lookout trail "sets off 4 m on, clear of a house"; the plot by the river moved to -236 E, -502 N, open meadow.
- People: "3 with no way home" (was 27), all valley folk: an old man and a townswoman on the bench by the Spring Cave at -886 E, 1142 N ("no door with room within 480 m"), a farmer at -360 E, 1127 N. village-check: "Sect: 267 people ... 0 with no way home".
- One herb spot moved with the new path: Immortal Peach Blossom (spot_azureFoothills_13) from 833 E, 807 N to 1214 E, 984 N. Same spot id, same herb.
- Still wrong: a stone needle stands on the path to the Cliff Stair at about 762 E, 660 N (picture `out/overhaul/afterA/p8views/stair-rock.png`). It was there before. The walker in the game is stopped once and goes round. Cause not found: it is not kept out by the crag rule (5 m clear of any road), and a second rule tried on crag placement left nothing out, so it was taken back.
- The lines below are the state before this rebuild.

## Outstanding problems recorded (before the 2026-12-18 night rebuild)
- place-check: "Lone places: 164 ways walked, 4 cut short"
- place-check: "STUCK  the way to Spirit Jade, there: can go no further, 0.6 m short of the next point (Plants: waystone), at -541.0 E, 268.7 N, 10.0 m"
- place-check: "STUCK  the way to Spirit Jade, back: can go no further, 0.6 m short of the next point (Plants: waystone), at -540.9 E, 268.7 N, 10.0 m"
- place-check: "STUCK  the way to the plot by the river, there: can go no further, 1.7 m short of the next point (Kit buildings: COL_7), at 67.4 E, -265.2 N, 36.7 m"
- place-check: "STUCK  the way to the plot by the river, back: can go no further, 2.3 m short of the next point (Kit buildings: COL_4), at 66.5 E, -267.0 N, 37.4 m"
- road-check: "Roads: 146 ways walked, 1 cut short"
- road-check: "STUCK  the trail from Mountain village to its lookout from 510 E, 560 N, back: can go no further, 0.9 m short of the next point (Kit buildings: COL_0), at 510.4 E, 560.1 N, 45.8 m"
- way-check: 2 people's walks touch a prop (postLanternRed_LOD0 x1, goodsBarrels x1); first: "person 1440 (washerwoman, Lift) home: postLanternRed_LOD0 at (566.1, 10.3, 247.9), middle of the body 0.08 m from it at (566.3, 10.3, 247.8), way of 4 ..."
- village-check: "off the ground by 0.31: person 416 (oldWoman, Sit) home at 76.2 E 169.9 N"
- village-check: "into Street props: teaAwning/COL_0: person 426 (stallholder, Chat) home at 23.0 E 8.0 N"
- village-check: 24 "no way home: person ..." lines (look, act): swordMale Meditate x4, sectElder Stroll x3, sectElder Meditate x2, discipleMale Chat x2, discipleMale Walk x2, swordMale Walk x2, discipleFemale Walk x2, swordFemale Guard x1, discipleMale Meditate x1, swordFemale Meditate x1, sectElder Chat x1, discipleFemale Chat x1, swordMale Chat x1, swordMale Stroll x1
- camera-check: "Camera: 2328 places, 18624 looks, 3007 shapes. Blocked before 2127 (11.4%), now 35 (0.2%). Nearer than 1.2 m 0.9%, on average 4.8 m back of 5.5."
- report: "ward Silk Ward (home): hall left out (no room)"
- report (steep path > 25%): "the path to the Cloud-Washing Steps, from 288 E, 1384 N: 476 m, steepest 28%, 0 bridges"
- report (steep path > 25%): "the path to the Cliff Stair, from 637 E, 691 N: 214 m, steepest 28%, 1 bridges"
- report (steep path > 25%): "the path to the lake walk, from 200 E, 1536 N: 1164 m, steepest 29%, 0 bridges"
- report (steep path > 25%): "the path to the Pine on the Knoll, from 384 E, -187 N: 340 m, steepest 28%, 0 bridges"
- report (steep path > 25%): "the path to the Spring Cave, from -906 E, 1132 N: 20 m, steepest 89%, 1 bridges"
- report (steep path > 25%): "the path to the ferry's one bank, from -618 E, 233 N: 40 m, steepest 29%, 0 bridges"
- report (steep path > 25%): "the path to the ferry's other bank, from -496 E, 464 N: 196 m, steepest 28%, 1 bridges"
- report: "The Sword-Testing Stone is come to from 8.0 m off, 90 degrees round: there is no room nearer"
- report: "walks set right on the finished ground: 1434 points raised or lowered, 119 moved round something, 11 with no way round, 0 given another round (person 416 going home at 76 E 170 N; person 1023 going home at 740 E 1302 N; person 102 ..."

## Assessment (from the code and reports)
- The land is built from `foothills.json` (12-16 13:09). `Regions/azureFoothills.json` (12-11 17:54) is an old stub with no sites, places, hunts or roads; nothing in this file comes from it.
- The only land with a walled city (Cloudrest, box plan), a full sect (83 of 83 halls enterable, 12 sect places) and outdoor workbenches (5 `bench` sites). It also has the most caverns (4: spring, den, hermit, mine).
- People: 27 with no way home. village-check (12-17 23:01, after this report) puts 24 of them in the Sect (sword disciples, elders and disciples meditating, chatting, walking near 900 E, 1200 N) and none in Cloudrest or the villages; the other 3 are outside every checked circle. These 24 are real, visible people: they stand at their posts at every hour and only vanish when unseen (Crowd.cs 176, 202).
- Seven lone-place paths are steeper than the 25% trail limit, worst "the path to the Spring Cave ... 20 m, steepest 89%". The SUMMARY says the Greymane fight is unproven because "The test walk stuck against the Cliff Stair 34 m below the den"; the Cliff Stair path is 28%.
- Camera was the worst of all lands before fixes (11.4% of looks blocked) and is now 0.2% (35 looks).
- `ward Silk Ward (home): hall left out (no room)`: one city hall is missing from the plan.

Status: Reviewed (from reports and plans only; not seen in game)


Status (2026-12-22, session 21, run x1, commit `67836a68`): tidied with lands 1 to 4: the border country, the path to Jade Mirror Lake, the landing by the east gate (walked there and back), 23 lanterns on the road to the sect, two people given a way home, Greymane home in 6 den runs of 6. Items 2 and 3 of the work order: 2 closed, 3 closed but for one old woman at -362 E, 1127 N. Open: a farmer in Cloudrest walks into a house's stone foot. Not played by hand. Detail: `SESSION-HANDOVER.md` session 21.
## Session 6 (2026-12-19): Twin Falls, riverside landing, den
- Twin Falls: two true falls (west 5.6 m at 582 E 707 N, pool 16 m; east 8.6 m at 720 E 672 N, pool 20 m). Reach closed to ways, not bridged. Lookout trail 236 m, 25%, bridge 21 m at 561 E 626 N; Cliff Stair path 282 m, 28% (still over 25%); altar path 126 m; seat by Twin Falls at 687 E 603 N sees 136 m. Sect dorms 23. Plan `foothills.json` carries the falls; without them: `out/overhaul/j0/foothills-nofalls.json`. Defects: torn ground at the walls, flat lower sheet.
- Landing: built by `CityLanding()` at 241 E, -93 N (93 m from the avenue bridge). Four people built, none seen yet. A house beside it stands on a grey plinth over the bank.
- Den: trodden ground before the mouth, three bone piles. Den check passes in full.
- Details: `../JOURNEY-AUDIT.md` Part 4.

## Session 13 (2026-12-20): last two checks
- firstBowl (Willowmere story "The First Bowl"): run p1 (`unity/out/storycheck/p1/willowmere`, pack 87 s, 0 errors) logged person 20 at 11.4 m off, 0.1 m below, drawn, at Work, free for a word, nobody beside the walker, hour 10.0. Cause: the story check walker steers in a straight line and is stopped short, so it presses talk 11.4 m away. The check is at fault, not the game. Fix in `StoryTour.cs`: if the walker ends more than 2.2 m from the person, set it 1.4 m beside them and step up again. Proven: firstBowl/told PASS in run p2 (words after 1.1 s) and again in run p3.
- Wayside things: the hand cart (173.4 E, 396.2 N) and waystone (380.9 E, 526.5 N) were read from the built Azure tiles in the editor and stand where recorded. An editor query of the built tiles lists 31 hand carts and 22 waystones in the whole land (village carts and ferry waystones included, so not all are wayside things); the build report counts 84 wayside things. The old views c7/c9 failed because an eye view sits about 5 m up and looked level. New views: `unity/out/handover/batch/views/journey-n4.txt`; pictures `unity/out/overhaul/p1/journey/`; sheet `unity/out/overhaul/p1/sheets/wayside.jpg`.
- Seen by me (Claude Fable), not by Haiku: c9-waystone and c9b-waystone show the waystone clearly beside the sect road (a small roofed stone post on the verge). c7b-cart shows the cart with baskets at the bottom edge of the frame. c7-cart has the cart mostly hidden behind the cultivator. Waystone clearly seen; cart seen only at the frame edge. No prop moved, no Azure rebuild.
- Sect-gate frame time (about 0.8 ms rise, 4.6 to 4.8 ms): left as recorded, cause not traced, far inside budget.

Status: Tested by checks and pictures; not played by hand, no sound heard.

### What the owner still has to walk by hand
- The benchmark journey: market, streets, landing by the east gate, country roads with wayside things, Twin Falls from below, the Hermit's Cave by its footpath, Greymane's den and the fight, sword flight, the sect stair and the lookout trail through the stair's side opening, night in town and on the road.
- Listen to every sound (none has been heard).
- The six Azure side-story beats.

## Where it stands, 29 December 2026

**What changed since the last section above:**
- Azure was built again with today's houses in place: smithies, night stalls and new lanes (TREE 9981e2ad, fdca3fe3, 92d01d29, c691ffa1).
- The plan of 25 December is on paper in prep/d2/azureFoothills.md; most of its rows are in the lands of 28 December (TREE patches/land-README.md).
- The last land patch added the smithy, a night stall and five things that had had no room; a road shrine and two stalls were left out (patches/land-README.md).
- The Ashen Wanderers' camp leaves the riverside path free, and the lane to the Elders' Court goes round the pill hall (TREE de132329).
- The 26 places of the land were judged row by row (TREE a35cf980).
- A trodden way now leads out of the east gate and the step in the hill is gone (MAIN 47be81cc, TREE 8ecfab94). The carts, trough and benches inside that gate were moved again and need a build (TREE docs/world-plan/finish/SECOND-PLAY.md).
- Two mine lamps, the mine board and the Hermit's floor are mended for World-e3 (MAIN 4fa7a0f3, TREE b0068631). World-e3 is being built and nobody has seen it.
- Report numbers are from TREE/unity/out, written in the night of 29 December for the lands of World-e2 (packed 05:14, Sessions/2026-12-29.md). 1,638 people with a door, 0 without a way home. Buildings and landings without room: 3; things: 1; the summit pavilion and one rain shelter found no place (azureFoothills-report.txt). Village check: nobody walks into anything, nobody without a way home. Road and place checks: 0 of 164 cut short, but that file is from 28 December 11:06, before the report (village-check.txt, road-check.txt, place-check.txt).

**Seen in the game:** (ledger rows marked done; pictures are still pictures, nothing heard)
- The four caves and the mine: unity/out/overhaul/f1/under.txt.log, f1/under/under-hermitCave-read-sky.png (F020, F031, L1478 to L1481).
- City life: children at play (steam-lore e1/next-rows-expansion, L1524), night stalls (e1/plan-rows foothills-4, L1530), tea awnings (L1509), river stages (L1510), yard behind the market (L1532).
- Smiths' quarter and the auction front (steam-lore e2/plan-again, e2/plan-front; L1507, L1515). The way to Greymane and the small finds beside it (e2/plan-front; L1556, L1559, L1555).
- Cup story passes (f1/qi-azureFoothills.txt.log, F018). A boar stands between you and its young (e2/herdlife-azure, L3161).
- All 24 expansion places tried open their pages in World-e2: 144 PASS, 0 FAIL (TREE/unity/out/e2/play-azureFoothills-10/places-tour.txt). This is a test tour, not play by hand.

**Still open:** (best first)
- L0054: nobody has played the whole land review yet
- L0043: walk the full Cloudrest benchmark route by hand
- L3851: one unbroken day and night journey from the market
- L1536: walk city to sect stair by day and dusk
- L1489: gate carts and benches moved; need a build
- L1534: fish rack out of city wall; needs build
- L1506: the herb lane still shows no herb shop
- L1491: roof colours repeat too much seen from above
- L1551: passage behind the falls: enter it by hand
- L1495: a clear view of the falls from seats
- L1511: picture inside one wealthy courtyard at dusk
- L1512: poorer alleys need one picture on foot
- L1513: cultivator district yard stands empty, needs picture
- L1514: nobody trains on the training ground
- L3863: meet Greymane from the road and fight
- L1568: small finds round the Pine wait for words
- L1564: the fisherman story waits for the owner
- L1566: the tea seller who knows the cup
- L1130: a house way still needs a build
- L4444: one house at 109 E 69 S sticks
- L3859: the owner judges river and falls water
- L3860: can Twin Falls be found without map

Also open for this land, by what closes them (ledger/OPEN-BY-WHAT-CLOSES.md):
- a run not yet written: L0037 F030 L1159 L1160 L1173 L3858 L4441 L1895
- close with their parts: F022 F029 F033 F038 F270 L1501 L1548 F268 L1151
- a run that exists: F029.1 L1384 L2906 L2909 L2991 L3046 L3057 L3067 L3410 L5584 L1412 L5393
- a kit piece or land: L1304 L1305 L1310 L1327 L1334 L4327 L5604 L0036 L1151.4 L1377 L2947 L4186 L4199.3
- after Thursday: L1332
- code only: L1411 L5580
- one picture: L1471 L1508 L1516 L3224 L1333
- the owner: L1565 L2950 L3005 L3478 L3676 L3693 L3861 L4697 L3322 L4061
- close with an expansion row: L2928 L2946 L2989 L2995
- quiet frame times: L3735
- paper: L3866 L3979 L3884
- shared with three or more lands: L1299 L1328 L1523 L5443 L1493 L4638

**Work order:**
1. Look: take World-e3's pictures of the lamps, mine board, Hermit floor and gate yard (L5393, L5584, L1489). A look.
2. Code, one pack: the guards, trainers and smith who are only places today (L1514, L1523). Code.
3. Look: the views still missing in the city (L1471, L1511, L1512, L1513, L1516, L1508). A look.
4. Land build: herb shop front, roof colours, stuck house, falls view (L1506, L1491, L4444, L0036, L1495). A land build.
5. The owner: stories of the Pine, fisherman, tea seller and merchants (L1564, L1565, L1566, L1568, L4697). Owner.
6. Walk: one day and night journey and Greymane from the road (L3851, L1536, L3863, L0054). The owner or a walk run.
