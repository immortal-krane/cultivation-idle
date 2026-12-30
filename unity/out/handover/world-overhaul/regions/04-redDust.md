# 04 Red Dust Crossroads (`redDust`)

Status (2026-12-22, session 21, run x1, commit `67836a68`): tidied with lands 1 to 4: the border country and the green roads, keepers at the three village shops, the porter clear of his barrels. Kept places 0 wrong of 74, 0 ways cut short, 0 walks touching a thing. Not played by hand. Detail: `SESSION-HANDOVER.md` session 21.

## For the next rebuild, made 2026-12-22, not in Unity
- **Kilnrow's own cavern.** `blender --background --factory-startup --python art/blender/steamkit/build.py -- --set caves` (about 10 seconds), then `prep/finds.patch` (it looks for `cavern_kilnrow` behind that one mouth and changes
  no other), then "Make the rooms again" in Unity, then rebuild the land. Without the model the mouth opens on the Foothills' mine as today. Then run the caves check again: the way down has a new shape. Picture: `prep/structures/mine-kilnrow.jpg`.
- **Its hidden finds**, `redDustBones`, `redDustUrn` and `customsChest`: `prep/finds.md`.

## Work order (2026-12-19)
Source marks: "seen" = on the 2026-12-18 build; "older, recheck in game" = from pictures or reports before the 2026-12-18 pack, or not seen today. Rebuild = the land must be rebuilt (about 7.5 min plus join and pack); run-time = script and pack only (about 80 s). This land was not rebuilt on 2026-12-18 night.

Faults, most noticed first (fault; source; kind; rebuild; shares with):
1. Far trees draw as flat translucent blue-green squares on the Ember road (redDust-to-emberWastes-emberUp). VISUAL-AUDIT, KNOWN-ISSUES lists it under the audits (older picture, recheck in game). Shader (distant tree impostor) or builder. Rebuild no if the shader; yes if the builder. Shares with 3.
2. Kilnrow's mine is a second-class mouth: titled "mineMouth", no map mark, no save id, no levelled floor, no yard of carts. CAVES-AUDIT (code, proven; the mouth in game not seen). Builder (make the mine point a list per village, give each its own kept place; keep `redDust:mine` for Cinnabar Cut so saves do not move). Rebuild yes. Save: one new kept-place id; see QUESTION in the quest draft.
3. The Old Customs House shows one arch, the same as redArch0; the salt tower shows scrub, no tower; the caravan yard and the Debtors' Well have a house wall filling the frame. VISUAL-AUDIT (older, recheck in game; the frames may be the camera). Builder. Rebuild yes. Shares with 2, 4.
4. Mapleford and Ochre Wells are lush green villages in a dust land; red maples sprinkled evenly everywhere; the city is a perfect ring from the air. VISUAL-AUDIT (older, recheck in game). Builder. Rebuild yes. Shares with 3.
5. Hard red-to-green tint seams on the borders (blackwind, fens). VISUAL-AUDIT (older, recheck in game). Shader or builder. Shares with Blackwind's fault 3.
6. One old woman at 3363 E, -1818 N has no way home. NPC-ROUTES-AUDIT (before the rebuild; this land was not rebuilt). Builder (a hut or door). Rebuild yes. Shares with 2.
7. Four market people walk into stalls and the tea awning (village-check, 4 in the city, 1 at Ochre Wells); 21 camera looks blocked. Older, recheck in game. Builder. Rebuild yes. Shares with 2.
8. The Customs strongroom box stands on the floor where the lore says under it; the gutted watchtower path is 26% steep (8 m); the lair is come to from 6.5 m. Reports (older, recheck in game). Builder. Rebuild yes. Shares with 2.
9. The Debtors' Well: coins to the brim and glints seen; the falling coin's sound not heard. TEST-RESULTS (seen, sound not heard). Run-time. Rebuild no.
Session 18 (2026-12-21, run u1, commit `fa7eb7ae`, two rebuilds), item by item:
- 1 Ember road squares: not touched, not looked at; still open.
- 2 Kilnrow's mine: DONE. "the Kilnrow diggings" (`redDust:mineKilnrow`, owner decision 13) has its own mouth, yard and cavern 58 m down; caves check 28 PASS. Both mouths with yards seen in pictures.
- 3 Customs House, salt tower, caravan yards, Debtors' Well: dressed (`about` items) and seen in pictures: both caravan yards, the customs ruin with its crane, the leaning tower with a tent, the well beside a house, the awning, the banners, the milestone. Done in pictures; the strongroom and the well's sound are not.
- 4 Mapleford and Ochre Wells: PARTLY. Six villages now use the `dustVillage` style (see Session 18 status below). Mapleford still sits on green lawn and pink blossom still stands beside it and near Ochre Wells; Ochre Wells is red inside and green at its rim.
- 5 Tint seams: no hard seam seen in the 12 border pictures; not measured, not changed.
- 6 Old woman at 3363 E, -1818 N: not checked by name. The builder report now says 3 people with no way home (a farmer at 1573 E, -624 N; porters at 2888 E, -932 N and 3886 E, -307 N).
- 7 Market people: still 4 in the city (teaAwning, stallL, stallC, stallO), 0 elsewhere (Ochre Wells now 0). Camera 20 of 21168 blocked.
- 8 Strongroom box, watchtower path (26%), lair at 6.5 m: not touched.
- 9 Debtors' Well sound: not touched, not heard.
Fixed, not open: item 2 only (and item 3 in pictures). Labels "Cloudrest" and "the Willowmere road has no bridge" in the report are harmless (code and stale rule).

At standard:
- Red Dust City: the drum-tower avenue, the walled aerial and the Caravan Banners at the red gate stay as they are (they are strong); the Old Customs House reads as a customs house, with the arch the door of a toll.
- The Milestone of All Roads is the place a traveller stops at the crossroads, with worn ground round it.
- The Debtors' Well east of the walls: coins, tallies, a sound as one falls; a place with a few people's leavings round it, not bare ground.
- Kilnrow and Cinnabar Cut are both real mining villages with a yard, a lamp, and a titled mouth.
- Villages in the dust look dry: fewer green fields, red maples in groups at water.

Suggested order:
1. Rebuild A (one rebuild): faults 2, 3, 4, 6, 7, 8 (all builder). Take the Kilnrow save id with it.
2. Pack only: fault 1 if it is the shader; fault 9 and any quest script.
3. Owner choice first: fault 2's new kept place name and id.


Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/redDust-report.txt` 12-17 14:37 (before pack)
- `unity/out/redDust-place-check.txt` 12-17 15:14 (before pack)
- `unity/out/redDust-road-check.txt` 12-17 15:16 (before pack)
- `unity/out/redDust-way-check.txt` 12-17 15:12 (before pack)
- `unity/out/redDust-village-check.txt` 12-17 15:12 (before pack)
- `unity/out/redDust-camera-check.txt` 12-17 15:16 (before pack)
- `unity/out/redDust-place-ways.txt` 12-17 14:27 (before pack)
- `unity/out/redDust-road-ways.txt` 12-17 14:37 (before pack)
- plan `Assets/World/Regions/redDust.json` 12-17 13:36 (before pack)
- in-game kept-place check: `batch-...-sites-redDust/savecheck-sites.txt` 12-17 15:51: "redDust: 0 wrong of 74"

Held by: no sect. Neighbours (src/data/map.ts): azureFoothills, blackwindMarsh, frostpeak, kunlun, emberWastes, fallenBattlefield. Tiles: 200 (mortal-world-report.txt).

## Settlements
- town of arrival: Red Dust City at [2320, -1152] (plan `town`)
- Red Dust City, kind `city`, at [2320, -1152], radius 262; levelled to 34 m, from 34 m in the rough world, eased over 90 m; people (village-check) 729
- Ochre Wells, kind `farming`, at [1640, -690], radius 62; levelled to 34 m, from 37 m in the rough world, eased over 80 m; people (village-check) 48
- Mapleford, kind `farming`, at [2600, 60], radius 64; levelled to 8 m, from 6 m in the rough world, eased over 70 m; people (village-check) 51
- Kilnrow, kind `mining`, at [2340, -1950], radius 56; levelled to 28 m, from 29 m in the rough world, eased over 80 m; people (village-check) 34
- Cinnabar Cut, kind `mining`, at [1380, -1640], radius 54; levelled to 31 m, from 31 m in the rough world, eased over 80 m; people (village-check) 33
- Saltgate, kind `merchant`, at [3540, -1000], radius 66; levelled to 35 m, from 39 m in the rough world, eased over 80 m; people (village-check) 51
- Caravan Rest, kind `hunter`, at [3285, -1800], radius 50; levelled to 30 m, from 31 m in the rough world, eased over 80 m; people (village-check) 37
- report: "Ochre Wells: strung along its road (72 m from the middle), a back street on the higher side"
- report: "Mapleford: strung along its road (39 m from the middle), a back street on the higher side"
- report: "Caravan Rest: strung along its road (51 m from the middle), a back street on the higher side"
- report: "Kilnrow: a shrine at its heart"
- report: "Cinnabar Cut: a shrine at its heart"
- report: "Saltgate: a shrine at its heart"
- report: "Footprints: the city, 779 buildings (market stalls among them) in 161 walled compounds and along the streets, 759 pieces of yard wall (the masterplan's count: about 227)"
- report: "outside the wall: 142 buildings in the gate and bridge suburbs"
- report: "in all: 1072 footprints, 102 pieces of city wall and towers"
- report: "villages and farms: 97 fenced yards, 77 fields and orchards, 19 farmsteads, 2 hillside of rice terraces"
- city buildings (report `city:` lines): caravan yards 4, courtyard homes 41, gatehouses 6, inns 17, market stalls 96, shops 154, terraced houses 230, terraced workshops 119, the auction house 1, wall pieces 78, what stands in the middle 1, workshops 14
- insides: Caravan Rest: 12 of 15 buildings can be gone into; scenery: countryStore 3 | Cinnabar Cut: 16 of 17 buildings can be gone into; scenery: countryStore 1 | farms, roads and gate suburbs: 154 of 154 buildings can be gone into | Kilnrow: 18 of 19 buildings can be gone into; scenery: countryStore 1 | Mapleford: 24 of 28 buildings can be gone into; scenery: countryStore 4 | Ochre Wells: 22 of 26 buildings can be gone into; scenery: countryStore 4 | Saltgate: 32 of 32 buildings can be gone into | the sect: 0 of 0 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 630 of 630 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: The Milestone of All Roads (milestoneOfRoads) at 2292 E, -1200 N, 34 m
- landmark: The Caravan Banners (caravanBanners) at 2551 E, -1280 N, 34 m
- landmark: The Old Customs House (oldCustomsHouse) at 3205 E, -1087 N, 35 m
- secret: The customs strongroom (customsChest) at 3210 E, -1084 N, 35 m
- secret: A caravan master (redDustBones) at 2575 E, -1829 N, 35 m, 230 m from a road
- secret: A smuggler’s jar (redDustUrn) at 4120 E, -1646 N, 39 m, 570 m from a road
- hidden: The Debtors’ Well (hpDebtorsWell) at 1986 E, -1400 N, 31 m
- lone-place models (16, report "The lone places:"): the Milestone of All Roads, the Caravan Banners, the Old Customs House, the Debtors' Well, the gutted watchtower on the old salt road, the arches above the plain, the arches above the plain, a broken arch, the arches of the old road south, the arches of the old road south, a broken arch, a broken arch, the last arch before the cinders, the caravan yard at Saltgate, the caravan yard at the wells, the carriers' shade

## Terror, hunting grounds, king
- lair: Red Ledger, the Bandit Lord (terror_redDust) at 3503 E, -1992 N, 33 m
- hunt: The Caravan Road (caravanRoad) at 3022 E, -1045 N, 32 m, 82 m from a road
- hunt: The Toll Fort (tollFort) at 3008 E, -1415 N, 33 m, 84 m from a road
- king: the king's clearing on The Toll Fort (tollFortKing) at 3063 E, -1375 N, 32 m, 142 m from a road
- plan hunts: caravanRoad, tollFort

## Caves and mines
- report: "the mine: 2231 E, -2027 N"
- report: "the mine: 1472 E, -1586 N"
- report: "cavernMine lies behind the cinnabar diggings, 64 m down"
- report: "cavernMine lies behind mineMouth, 34 m down"

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): none checked

## Activities (kept places)
- report: "The kept places: 5 fish, 3 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 14 meeting, 13 ore, 5 seat, 3 secret, 12 shelter, 8 wood; high land is over 36 m, hill land over 31 m (found in 24 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 5, bench 0, fish 5, land 3, herb 3, ore 13, wood 8, meeting 14, shelter 12; reserved in all 74
- herb: Spirit Grass x2, Earth Marrow Root
- ore: Cold Iron x6, Spirit Copper x2, Minor Spirit Vein x2, Spirit Cinnabar x2, Spirit Jade
- wood: Blood Maple x6, Ironwood x2
- seat (5): the seat that looks down on the green (2689 E, -396 N, 182 m off road); the seat among the red maples (1673 E, -337 N, 212 m off road); the seat by the Dust River (4040 E, -925 N, 144 m off road); the seat where the sand begins (3477 E, -1855 N, 70 m off road); the seat under the old arches (2329 E, -1751 N, 42 m off road)
- fish (5): the bank below Mapleford (3670 E, 107 N, 470 m off road); the bank at the Dust River crossing (4119 E, -875 N, 204 m off road); the bank above the Kunlun bridge (3846 E, -430 N, 76 m off road); the red bank (3936 E, -1196 N, 170 m off road); the pool at the wells (3377 E, -1699 N, 60 m off road)
- land (3): the plot at Ochre Wells (1737 E, -637 N, 50 m off road); the plot by Mapleford (2546 E, -96 N, 22 m off road); the plot outside the north gate (2328 E, -579 N, 52 m off road)
- workbench (outdoor `bench` sites): 0

## Roads, borders, bridges
- report: "Borders: 6 roads run on into their neighbours' own"
- report: "Roads: 80 (22.1 km), 4 bridges"
- report: "rain shelters: 12; out on the roads a roof is 73 m away on the whole, 373 m at the most, over 250 m along 2% of them"
- report: "Borders: 49 tile edges brought to their neighbours' ground, 15.7 ha moved, the most by 176 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 2.4% of the square"
- report: "Steepest-rising tile: T-6_-2, 147 m from its lowest to its highest point"
- main roads (name, length, steepest): the Foothills road 1302m 8%; the Frostpeak road 1122m 8%; the Frostpeak road 1196m 17%; the Kunlun road 1366m 8%; the Kunlun road 846m 17%; the Ember road 1158m 8%; the Ember road 1478m 17%; the Battlefield road 1220m 13%; the Blackwind road 2012m 13%; the old salt road 1218m 17%
- report: "bridge on frostpeakUp at (3240 E, 990 N), 48 m"
- report: "bridge on kunlunUp at (3804 E, -372 N), 50 m"
- report: "bridge on emberUp at (3973 E, -1022 N), 29 m"
- report: "bridge on emberUp at (4001 E, -1029 N), 40 m"
- report: "bridge suburb: the Willowmere road has no bridge"
- report: "a gate over the old salt road at 2960 E, -1479 N"
- plan gate: road `salt` at [2960, -1480] model `tollFort`
- walk `redDust-frostpeak-frostpeakUp`: clear both ways (`chain1-after.txt`)
- walk `redDust-town`: clear both ways (`chain2-after.txt`)
- walk `redDust-emberWastes-kunlunUp`: clear both ways (`chain2-after.txt`)
- walk `redDust-emberWastes-emberUp`: clear both ways (`chain2-after.txt`)
- walk `redDust-blackwindMarsh-blackwind`: clear both ways (`chain2-after.txt`)

## People
- report: "The villages' people: 348 (112 in the fields, 101 at work in the yards, 13 at the stalls, 0 at the gates, 96 neighbours and children, 26 walking the roads)"
- report: "homes: 1010 people with a door of their own among 474 (199 more sit too high over the street), on average 51 m away, at most 151 m; 1 with no way home (they leave out of sight; found by each look: 959, 1005, 1010); 37 taken out of corners nobody could have walked into; 163 steps round things in the way, 5 with no room to"
- report: "People: 756 in Cloudrest (197 keepers and customers, 0 at doors, 20 guards, 10 on benches, 22 at the tea seller's and the herb trays, 53 at wells, beds and goods, 122 talking, 21 children, 265 walking the streets, 14 guards on patrol, 32 going round the stalls, 0 on the road to the sect)"
- village-check Red Dust City: 729 people, 4 walk into something, 0 >30 cm off ground (worst 0.26 m), 0 no way home
- village-check Ochre Wells: 48 people, 1 walk into something, 0 >30 cm off ground (worst 0.11 m), 0 no way home; 0/19 country houses blocked; camera 0 of 712 looks blocked (0.0%)
- village-check Mapleford: 51 people, 0 walk into something, 0 >30 cm off ground (worst 0.05 m), 0 no way home; 0/24 country houses blocked; camera 4 of 1240 looks blocked (0.3%)
- village-check Kilnrow: 34 people, 0 walk into something, 0 >30 cm off ground (worst 0.07 m), 0 no way home; 0/18 country houses blocked; camera 0 of 888 looks blocked (0.0%)
- village-check Cinnabar Cut: 33 people, 0 walk into something, 0 >30 cm off ground (worst 0.17 m), 0 no way home; 0/16 country houses blocked; camera 0 of 872 looks blocked (0.0%)
- village-check Saltgate: 51 people, 0 walk into something, 0 >30 cm off ground (worst 0.11 m), 0 no way home; 0/17 country houses blocked; camera 4 of 1280 looks blocked (0.3%)
- village-check Caravan Rest: 37 people, 0 walk into something, 0 >30 cm off ground (worst 0.10 m), 0 no way home; 0/12 country houses blocked; camera 2 of 664 looks blocked (0.3%)
- way-check: "Walks: 1404 of 1067 people past 261 things; 0 people's walks touch one."

## Outstanding problems recorded
- place-check: "Lone places: 150 ways walked, 0 cut short"
- road-check: "Roads: 128 ways walked, 0 cut short"
- village-check: "into Street props: teaAwning/COL_0: person 228 (stallholder, Chat) home at 2343.0 E -1144.0 N"
- village-check: "into Kit buildings: stallL/COL_0: person 235 (townswoman, SitTalk) home at 2348.2 E -1145.9 N"
- village-check: "into Kit buildings: stallC/COL_0: person 244 (merchant, SitTalk) home at 2287.7 E -1147.2 N"
- village-check: "into Kit buildings: stallO/COL_0: person 248 (townsman, Sit) home at 2291.7 E -1146.1 N"
- village-check: "into Kit buildings: resCommonIOpen/COL_0: person 848 (farmer, Lift) home at 1683.0 E -676.0 N"
- camera-check: "Camera: 2664 places, 21312 looks, 2552 shapes. Blocked before 602 (2.8%), now 21 (0.1%). Nearer than 1.2 m 0.2%, on average 5.1 m back of 5.5."
- report (steep path > 25%): "the path to the gutted watchtower on the old salt road, from 3492 E, -1981 N: 8 m, steepest 26%, 0 bridges"
- report: "The Old Customs House is come to from 7.0 m off, 180 degrees round: there is no room nearer"
- report: "Red Ledger, the Bandit Lord is come to from 6.5 m off, 90 degrees round: there is no room nearer"
- report: "The customs strongroom is come to from 5.0 m off, 45 degrees round: there is no room nearer"

## Assessment (from the code and reports)
- Wheel city of 779 buildings, 630 of 630 enterable, plus 142 suburb buildings. Only 1 person with no way home, and 37 removed from unreachable corners. This is the land where the people system works best.
- Report labels are wrong: "in Cloudrest 630 of 630" and "People: 756 in Cloudrest" describe Red Dust City; the word Cloudrest is hard-coded (FoothillsPeople.cs 95, FoothillsRooms.cs 115). Harmless, but it misleads anyone reading the reports.
- "bridge suburb: the Willowmere road has no bridge": Red Dust is not a neighbour of Willowmere in src/data/map.ts, so this line looks like a stale suburb rule, not a missing bridge.
- Four market people walk into stalls and the tea awning in the city (village-check); camera 21 blocked looks.
- Two caverns (two `mining` villages, Kilnrow and Cinnabar Cut). The second is titled "mineMouth" instead of a name, so the player sees the model name: "cavernMine lies behind mineMouth, 34 m down".

## Session 18 status (2026-12-21, run u1, commit `fa7eb7ae`, not deployed, save 168)
Not played by hand, not heard. The numbers above in "Settlements" and "People" are from before this session; the final numbers are in `TEST-RESULTS.md` (eighteenth session): villages 409 people (was 348), 44 walking the roads (was 26), Red Dust City 721, 1078 homes with a door, 3 with no way home (was 1).
- Built: ten new house and shop models (wtDustHouseA, B, D, wtDustCottage, LongHouse, DeepHouse, TallHouse, Hall, ShopLow, ShopTall), built in Blender by code. All six villages use a new `dustVillage` style: flat earth houses, trodden red earth in the village (plan key "dust" 0.5 to 0.66), open ground dressed with jars, vats, pots, hitch rails, crates, wood piles, barrels, hay, hand carts, baskets, wells and red twisted or dead trees. Plan `woods.swap` swaps green pines, bamboo, blossom and banyan for trees that belong; `blossom: 0`. Dry wayside things on the roads (166). Five red stone arches with a small halt where the roads leave the land (Foothills road, below the Frostpeak climb, Kunlun road, Battlefield road, last arch before the marsh). Road walkers keep closer (26 m) in dust villages.
- At standard in pictures and checks (first pass, in my view): Kilnrow, Cinnabar Cut, Saltgate and Caravan Rest villages (Saltgate with the most grey-tile houses left); the lore places' dressing; Kilnrow's second mine; the five border arches.
- NOT at standard: Mapleford (green lawn, pink blossom near it); Ochre Wells' rim (green); a few grey-tile kit houses in Kilnrow, Cinnabar Cut and Saltgate (most in Saltgate); the countryside farmsteads are still thatched farmhouses (farmHouse A to E 33 in all, minerB 12, minerC 3); no dust shop front was placed (0 of ShopLow and ShopTall); border country is better only at the five arches, the ground between them is as before; the Ember border has no arch; green pines still line the Azure border road (not checked which land they belong to).
- Not seen: close-ups of single props, the dust houses' open interiors, the three no-way-home people, the cavern insides, the Ember border, anything moving. Haiku saw pink blossom at maple-air and "teal conifers" at Caravan Rest; I saw the blossom is real, and the teal trees are broad oasis trees (not conifers).
- Not done: 4 city market people still walk into stalls; 3 with no way home (was 1); the customs strongroom box, the Debtors' Well coin sound and the tint seams are untouched; 12 rain shelters moved in the dry run.
- Note: the commit title says no blossom grows in the dust; pink blossom trees still stand beside Mapleford and near Ochre Wells.

Status then: Session 18 first pass done (pictures and checks green; four villages at standard, Mapleford and Ochre Wells' rim not). Earlier: Reviewed from reports and plans only.

## Session 19 status (2026-12-21, run v1, commit `952f5fa4`, not deployed, save 168)
Not played by hand, not heard. This replaces session 18's "NOT at standard" and "Not done" lists; numbers in `TEST-RESULTS.md` (nineteenth session).
- At standard in pictures and checks, in my view: all six villages (Mapleford and Ochre Wells' rim now dry, no grey-tile or thatched dwelling anywhere, 5 dust shop fronts), the countryside farmsteads, the six border arches (Ember added), the lore places' dressing, both mines.
- NOT at standard: border country between the arches; the Foothills and Frostpeak roads still run through green lawn.
- People: 0 with no way home, 0 walk into stalls; 1 porter brushes his own barrels at 2325 E, -1055 N.
- Moved: wood spots 6 and 14, ore spot 20, rain shelters 3, 5, 6, 8.
- Not seen: the two new houses' insides, anything moving. Untouched: strongroom box, Debtors' Well sound, tint seams, far trees as flat squares on the Ember road.

Status: Session 19 second pass done.

## Where it stands, 29 December 2026

**What changed since the last section above:**
- Red Dust was built with its new places and new banner colours; all 1,113 houses stand where they did (TREE f812b144, MAIN 95b01cd4).
- Red Dust City keeps its auction house; the debates got a family house (TREE b09cb30d).
- The 31 entries were judged row by row (TREE f19c3d6e).
- The plan on paper: gate trade posts, night bazaar, money changers, stronghold, smugglers' passage (prep/d2/redDust.md, MAIN 9dbf189d).
- The land patch finds room for two money changer fronts and nine things; one bazaar stall was left out (TREE patches/land-README.md).
- World-e3 is to build Red Dust again, with a real house for the punishment hall that was a city gate (TREE docs/world-plan/finish/SECOND-PLAY.md). World-e3 is being built and nobody has seen it.
- Mine yards get this land's own stone, for World-e3 (SECOND-PLAY.md).
- Report numbers are from TREE/unity/out, written in the night of 29 December for the lands of World-e2 (packed 05:14, Sessions/2026-12-29.md). 1,157 people with a door, 14 without a way home at night, most near 1850 E, 695 N. Without room: 1 building, 4 things (redDust-report.txt). Checks of 29 December: nobody walks into anything; 0 of 212 road walks and 0 of 156 place walks cut short (redDust-village-check.txt, -road-check.txt, -place-check.txt).

**Seen in the game:** (ledger rows marked done; pictures are still pictures, nothing heard)
- City and six villages in pictures made before the new places: unity/out/batch-redDust-views-redDust/ (L1751 to L1762).
- Each road out has its own goods (steam-lore e1/plan-rows redDust-1, -8 to -14; L1770, L1780), loading ramp (L1785), cloths over a lane (L2129).
- Money changer and night bazaar (e2/plan-again, e2/plan-front; L1788, L1796).
- Debtors' Well with glinting coins (e1/next-rows hid-well, F077); Kilnrow mine mouth (f1/under/under-redDust-mineKilnrow-mouth.png, F087).
- Debt and toll keeper stories pass (f1/qi-redDust.txt.log, F075, F088).
- Expansion places open their pages in World-e2: 108 PASS, 1 FAIL (TREE/unity/out/e2/play-redDust-10/places-tour.txt; the fail set the tester down in the Battlefield).

**Still open:** (best first)
- L0060: the land review has not been played
- L1813.2: smugglers passage under customs, look inside
- L1813.3: the door that opens only from below
- L1813.1: hidden ledgers to find, owner first
- L1826: bandits at the gutted tower fire
- L1801: auction house inside, during an auction
- L1791: two guards at the stores, build
- L1792: caravan beasts standing in the yards
- L5386: teal banners at gates and tower
- L5388: no lotus in desert river, check
- L5394: pink blossom inside the city walls
- L5375: rubble at bridge end wedge
- L1520: porters seen actually unloading goods
- L1823: escorting a caravan with wagons beside
- L1819: a caravan carrying forged materials
- L1822: recovering stolen merchant seals
- L1821: the missing customs official story
- L1824: how Red Ledger controls the old road
- F083: coins in the well, parts left
- L3535: walk the stairs of tall houses

Also open for this land, by what closes them (ledger/OPEN-BY-WHAT-CLOSES.md):
- a run that exists: F080.3 F081.5 F081.9 F090.1 F090.3 L1795 L5393
- the owner: L3481 L3679
- paper: L3982
- a kit piece or land: L5439 L1803
- shared with three or more lands: L1493 L4638 L5572

**Work order:**
1. Code: way home for the 14, patch way-home-far-out, then World-e3's build (L0037 nearest). Code, land build.
2. Look: passage, banners, lotus, blossom, bridge end, mine mouth (L1813.2, L1813.3, L5386, L5388, L5394, L5375, L5572). A look.
3. Run: auction, caravan beasts, porters (L1801, L1792, L1520). A run.
4. Code: walkers, bandits and guards (L1826, L1791, L1803). Code and one plan line.
5. The owner: customs official, Red Ledger, ledgers (L1821, L1824, L1813.1). Owner.
6. Walk the land review and stairs (L0060, L3535). The owner.
