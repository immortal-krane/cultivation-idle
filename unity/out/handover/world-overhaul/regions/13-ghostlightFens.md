# 13 Ghostlight Fens (`ghostlightFens`)

## Work order (2026-12-19)
Faults, most noticed first. B = builder, R = run-time script. "Rebuild" = needs a land rebuild. Pictures marked "current" are from the 12-18 11:30 views, the pack the game now has.
1. Hard red ground-tint band at the borders to the Fallen Battlefield (and the south shore). Current pictures. Generator/shader (blend width). B. Rebuild yes. Share with 2.
2. The border to Blackwind Marsh (south) is a bare lawn with a path and the same rest pavilion. Current pictures. B. Rebuild yes.
3. The mudflats are flat brown patches lying on the water. Current pictures. B (decal on water). Rebuild yes.
4. Four lone-place or road ways are still cut short: the south lane of Lampwick at -2180 E, -5151 N (kit building); the white causeway east side at -3050 E, -5512 N; the bride's way at -920 E, -6213 N (road gate) and -907 E, -6302 N (kit building). They were "as before, not looked into" in the last rebuild. B. Rebuild yes. Look at the built land first (Mistakes: guessed causes).
5. The Pool of Lights shows no lights and no drowned town; the Sunken Shrine has no bell and no hours. Both are stood on and seen (fixed `75fd635a`), but nothing happens at either. R (sound, a glow). Rebuild no.
6. The Bridge of Lanterns is come to from 27.5 m off against a find radius of 20.5 m; the lanterns are lit by nobody and need a night glow. Not singled out in any picture. R check + material. Rebuild no. Recheck in game.
7. The Lantern Tree's secret is a separate stump 11 m off, not in its roots. B. Rebuild yes. Whether the tree is lit nightly is unverified.
8. The bride's shrine sits on a flat sand disc; the town and Tallow End use the same house set. Current pictures. B/kit. Rebuild yes.
9. The Bride's terror is come to from 9.0 m off, 180 degrees round. B. Rebuild yes.
10. No "pale-clay pits" though the plan names them: no mine. B + plan. Rebuild yes. Large.
11. The fens sound like the Foothills: no frog or marsh bed. R. Rebuild no.
Fixed (do not list as open): 38 people with no way home (`e9f0e770`, now 0). Sunken Shrine and Pool of Lights had nowhere to stand (`75fd635a`, each seen in a picture). The shrine's reliquary reach (`328cf17c`). Kept places 0 wrong of 69.

At standard
- Lampwick at dusk and night is the best light in the world; keep it. Lamps on the Lantern Tree glow, and there are always enough.
- The Sunken Shrine's roof shows above water, with a bell heard at the service hours on still nights.
- The Pool of Lights: black water, lights sinking, a lamp-lit town below with one face looking up.
- The Bridge of Lanterns ends in the middle of the fen; its lanterns burn with nobody to light them.
- The Bride's causeway is a long white walk you can finish on foot.

Suggested order
- Rebuild A (one Fens rebuild): 1, 2, 3, 4, 7, 8, 9.
- No rebuild: 5, 6, 11 (run-time) and the story scripts.
- Owner decision first: 10.

Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/ghostlightFens-report.txt` 12-18 10:47 (before pack)
- `unity/out/ghostlightFens-place-check.txt` 12-18 10:51 (before pack)
- `unity/out/ghostlightFens-road-check.txt` 12-18 10:52 (before pack)
- `unity/out/ghostlightFens-way-check.txt` 12-18 10:50 (before pack)
- `unity/out/ghostlightFens-village-check.txt` 12-18 10:50 (before pack)
- `unity/out/ghostlightFens-camera-check.txt` 12-18 10:52 (before pack)
- `unity/out/ghostlightFens-place-ways.txt` 12-18 10:42 (before pack)
- `unity/out/ghostlightFens-road-ways.txt` 12-18 10:47 (before pack)
- plan `Assets/World/Regions/ghostlightFens.json` 12-17 21:06 (before pack)
- in-game kept-place check: `batch-...-sites-ghostlightFens/savecheck-sites.txt` 12-18 11:20: "ghostlightFens: 0 wrong of 69"

Held by: no sect. Neighbours (src/data/map.ts): blackwindMarsh, fallenBattlefield. Tiles: 136 (mortal-world-report.txt).

## Settlements
- town of arrival: Lampwick at [-2124, -5120] (plan `town`)
- Lampwick, kind `riverside`, at [-2124, -5120], radius 62; levelled to 1.7 m, from 0 m in the rough world, eased over 16 m; people (village-check) 72
- Paleford, kind `merchant`, at [-1330, -4655], radius 46; levelled to 3.4 m, from 6 m in the rough world, eased over 40 m; people (village-check) 34
- Tallow End, kind `farming`, at [-150, -5300], radius 50; levelled to 9 m, from 9 m in the rough world, eased over 60 m; people (village-check) 38
- Last Light, kind `riverside`, at [-620, -6120], radius 40; levelled to 7 m, from 4 m in the rough world, eased over 50 m; people (village-check) 43
- report: "Paleford: strung along its road (71 m from the middle), a back street on the higher side"
- report: "Last Light: strung along its road (43 m from the middle), a back street on the higher side"
- report: "Tallow End: a shrine at its heart"
- report: "in all: 84 footprints, 0 pieces of city wall and towers"
- report: "villages and farms: 50 fenced yards, 45 fields and orchards, 8 farmsteads, 1 hillside of rice terraces"
- insides: farms, roads and gate suburbs: 8 of 8 buildings can be gone into | Lampwick: 26 of 26 buildings can be gone into | Last Light: 12 of 12 buildings can be gone into | Paleford: 16 of 16 buildings can be gone into | Tallow End: 17 of 21 buildings can be gone into; scenery: countryStore 4 | the sect: 0 of 0 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 0 of 0 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: The Sunken Shrine (sunkenShrine) at -3130 E, -5330 N, -2 m
- landmark: The Lantern Tree (lanternTree) at -3040 E, -4800 N, 2 m
- landmark: The Pool of Lights (poolOfLights) at -3108 E, -5452 N, -2 m
- secret: The shrine’s reliquary (fenUrn) at -3135 E, -5333 N, -2 m
- secret: The lamp-maker’s hollow (fenHollow) at -3040 E, -4806 N, 2 m
- secret: A traveller who followed a light (fenBones) at -13 E, -6556 N, 1 m, 156 m from a road
- hidden: The Bridge of Lanterns (hpLanternBridge) at -3560 E, -5360 N, -2 m
- lone-place models (10, report "The lone places:"): the lamp makers' hall, the Sunken Shrine, the Pool of Lights, the Bridge of Lanterns, the pavilion over the south sea, the lantern tree, the bride's shrine, the seaward gate, the pavilion on the south shore, the tallow carriers' rest

## Terror, hunting grounds, king
- lair: The Bride of the Lanterns (terror_ghostlightFens) at -905 E, -6459 N, 3 m
- hunt: The Drowned Shrines (drownedShrines) at -2748 E, -5662 N, 2 m, 68 m from a road
- hunt: The Bride’s Causeway (bridesCauseway) at -1571 E, -5993 N, 1 m, 102 m from a road
- king: the king's clearing on The Bride’s Causeway (bridesCausewayKing) at -1609 E, -6051 N, 1 m, 122 m from a road
- plan hunts: drownedShrines, bridesCauseway

## Caves and mines
- NO cavern built: the report has no "lies behind" line. Plan `mines` [[200, -5050]], `mineName` "the pale-clay pits"; a mine mouth is only raised for a settlement of kind `mining` (Editor/FoothillsVillages.cs 221-226) and this land has none.

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): none checked

## Activities (kept places)
- report: "The kept places: 3 fish, 13 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 10 meeting, 3 ore, 6 seat, 3 secret, 12 shelter, 8 wood; high land is over 10 m, hill land over 7 m (found in 7 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 6, bench 0, fish 3, land 3, herb 13, ore 3, wood 8, meeting 10, shelter 12; reserved in all 69
- herb: Moonshadow Grass x6, Soul-Calming Orchid x2, Crimson Bloodvine x2, Bodhi Enlightenment Leaf, Nine-Revolution Immortal Lotus, Primordial Ginseng
- ore: Minor Spirit Vein x2, Primordial Earth Crystal
- wood: Ghost Willow x6, Soul-Nurturing Wood, Immortal Bodhi Wood
- seat (6): the seat over the lamplit water (-2141 E, -4960 N, 70 m off road); the seat under the lanterns (-3054 E, -4753 N, 72 m off road); the seat facing the white arches (-3420 E, -5300 N, 40 m off road); the seat under the pale willows (-1770 E, -4632 N, 32 m off road); the seat on the south shore (-920 E, -6053 N, 156 m off road); the seat over the fields (-157 E, -5701 N, 70 m off road)
- fish (3): the bank at Lampwick (-2091 E, -4905 N, 110 m off road); the bank by Paleford (-1176 E, -4868 N, 50 m off road); the south shore (-410 E, -6544 N, 260 m off road)
- land (3): the plot at Tallow End (-253 E, -5595 N, 56 m off road); the plot at Paleford (-1057 E, -4650 N, 56 m off road); the plot at Last Light (-278 E, -5763 N, 12 m off road)
- workbench (outdoor `bench` sites): 0

## Roads, borders, bridges
- report: "Borders: 4 roads run on into their neighbours' own"
- report: "Roads: 22 (9.9 km), 9 bridges"
- report: "rain shelters: 12; out on the roads a roof is 63 m away on the whole, 234 m at the most, over 250 m along 0% of them"
- report: "Borders: 30 tile edges brought to their neighbours' ground, 5.1 ha moved, the most by 344 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 0.3% of the square"
- report: "Steepest-rising tile: T10_24, 54 m from its lowest to its highest point"
- main roads (name, length, steepest): the Lampwick road 472m 13%; the road under the marsh 1124m 13%; the tallow road 178m 13%; the tallow road 18m 13%; the tallow road 1660m 13%; the south shore road 1104m 10%; the bride's road 642m 6%; the path along the south sea 1736m 6%; the Brides' Causeway 1472m 22%; the bride's way 124m 17%
- report: "a gate over the Lampwick road at -2067 E, -4791 N"
- report: "a gate over the tallow road at -833 E, -4942 N"
- report: "a gate over the bride's road at -920 E, -6210 N"
- plan gate: road `marsh` at [-2062, -4790] model `reedGate`
- plan gate: road `tallow` at [-790, -4955] model `reedGate`
- plan gate: road `brides` at [-920, -6210] model `reedGate`
- walk `ghostlightFens-blackwindMarsh-marsh`: clear both ways (`chain-after7.txt`)
- walk `ghostlightFens-blackwindMarsh-south`: clear both ways (`chain-after7.txt`)
- walk `ghostlightFens-fallenBattlefield-tallow`: clear both ways (`chain-after7.txt`)
- walk `ghostlightFens-fallenBattlefield-southShore`: clear both ways (`chain-after7.txt`)
- walk `ghostlightFens-town`: clear both ways (`chain-after7.txt`)

## People
- report: "The villages' people: 227 (56 in the fields, 64 at work in the yards, 21 at the stalls, 0 at the gates, 64 neighbours and children, 22 walking the roads)"
- report: "homes: 233 people with a door of their own among 65 (14 more sit too high over the street), on average 39 m away, at most 136 m; 38 with no way home (they leave out of sight; found by each look: 202, 228, 233); 14 taken out of corners nobody could have walked into; 45 steps round things in the way"
- report: "People: 58 in Cloudrest (3 keepers and customers, 0 at doors, 0 guards, 15 on benches, 22 at the tea seller's and the herb trays, 1 at wells, beds and goods, 0 talking, 17 children, 0 walking the streets, 0 guards on patrol, 0 going round the stalls, 0 on the road to the sect)"
- village-check Lampwick: 72 people, 0 walk into something, 0 >30 cm off ground (worst 0.13 m), 0 no way home; 0/17 country houses blocked; camera 3 of 1632 looks blocked (0.2%)
- village-check Paleford: 34 people, 0 walk into something, 0 >30 cm off ground (worst 0.08 m), 0 no way home; 0/7 country houses blocked; camera 11 of 512 looks blocked (2.1%)
- village-check Tallow End: 38 people, 0 walk into something, 0 >30 cm off ground (worst 0.06 m), 0 no way home; 0/17 country houses blocked; camera 1 of 648 looks blocked (0.2%)
- village-check Last Light: 43 people, 0 walk into something, 0 >30 cm off ground (worst 0.05 m), 0 no way home; 0/7 country houses blocked; camera 3 of 752 looks blocked (0.4%)
- way-check: "Walks: 296 of 271 people past 71 things; 0 people's walks touch one."

## Outstanding problems recorded
- place-check: "Lone places: 154 ways walked, 4 cut short"
- place-check: "STUCK  the south lane of Lampwick, there: can go no further, 3.5 m short of the next point (Kit buildings: COL_1), at -2180.2 E, -5151.5 N, 1.7 m"
- place-check: "STUCK  the south lane of Lampwick, back: can go no further, 1.4 m short of the next point (Kit buildings: COL_1), at -2181.1 E, -5151.8 N, 1.7 m"
- place-check: "STUCK  the white causeway, its east side, there: can go no further, 1.0 m short of the next point (Kit buildings: COL_15), at -3050.1 E, -5511.7 N, 1.1 m"
- place-check: "STUCK  the white causeway, its east side, back: can go no further, 0.6 m short of the next point (Kit buildings: COL_15), at -3051.5 E, -5512.3 N, 1.1 m"
- road-check: "Roads: 90 ways walked, 2 cut short"
- road-check: "STUCK  the bride's way from -920 E, -6210 N, there: can go no further, 1.1 m short of the next point (Gates over the roads: COL_3), at -920.2 E, -6212.9 N, 7.1 m"
- road-check: "STUCK  the bride's way from -920 E, -6210 N, back: can go no further, 1.6 m short of the next point (Kit buildings: COL_0), at -906.8 E, -6302.3 N, 4.4 m"
- camera-check: "Camera: 523 places, 4184 looks, 181 shapes. Blocked before 18 (0.4%), now 0 (0.0%). Nearer than 1.2 m 0.2%, on average 5.3 m back of 5.5."
- report: "The Sunken Shrine: NOWHERE TO STAND at it"
- report: "The Lantern Tree is come to from 15.5 m off, 90 degrees round: there is no room nearer"
- report: "The Pool of Lights: NOWHERE TO STAND at it"
- report: "The Bridge of Lanterns is come to from 27.5 m off, 30 degrees round: there is no room nearer"
- report: "The Bride of the Lanterns is come to from 9.0 m off, 180 degrees round: there is no room nearer"
- report: "The lamp-maker’s hollow is come to from 11.0 m off, 30 degrees round: there is no room nearer"

## Assessment (from the code and reports)
- The "38 with no way home" on the report's `homes:` line are almost certainly the phantom "Cloudrest" townsfolk this land does not have: with no city in the plan, `NoCity()` (Editor/FoothillsCity.cs 97-101) parks the market square at 1,000,000 m, and `MarketDress()` (FoothillsMarket.cs 111-121) and the square's benches (StreetTrees, FoothillsGarden.cs 322-340) are still placed round it; `Seated`/`TeaCompany`/`Working` (FoothillsPeople.cs 276-332) then stand people there. `People:` line: 15 on benches + 22 at the tea seller's + 1 at wells = 38. Nobody can walk 1,000 km to a door, they are neither InCity nor InCountry so `Leave()` keeps them, and they ship in the Crowd with an empty `home`. They are never drawn (Crowd shows people within 70 m). Every settlement in village-check shows 0 with no way home. See NPC-ROUTES-AUDIT.md.
- Rebuilt last (report 10:47, Unity ended 11:18:47 in chain-after7) at the same minute the build was packed (11:18). Whether the pack has this final Fens build is not proven by the files; chain-after7's game checks (11:20-11:30) ran after it.
- Two NOWHERE TO STAND: The Sunken Shrine (landmark) and The Pool of Lights (hidden place). The Fens urn secret is reached from the shrine's step (commit 328cf17c) and the 11:20 check passes it ("0 wrong of 69", where fenUrn had failed 2.4 m aside until 10:37).
- Four lone-place walks cut short (Lampwick south lane; the white causeway east side) and the bride's way road walk blocked at a road gate and a kit building.
- No mine or cavern although the plan names "the pale-clay pits".

Status: Reviewed (from reports and plans only; not seen in game)

## Rebuilt 2026-12-18 night (priorities 9 and 10)
Status: **Tested** by the builder's report, Unity's checks and the game's kept-place and border walks (pack: 21:07). Nobody was watched going home.
- People with no way home: 38 -> 0. The 38 were the tea-house company and street-bench sitters of a city this land does not have, kept at a point off the map (`e9f0e770`).
- Unity: ways 154, 4 cut short; roads 90, 2 cut short (both as before, not looked into). Game: kept places 0 wrong of 69.
- The Sunken Shrine is stood on its steps and the Pool of Lights on its stone ring (`75fd635a`); the shrine's reliquary is taken from the steps. Each seen in a picture.

## The last round (2026-12-23, run n16a)
Built 2026-12-23, in the pack of 01:46, pushed, not deployed. Unity and game checks: `TEST-RESULTS.md`, top. Pictures seen by me and, blind, by a sub-agent: no broken place.
- Stories pass. The Sunken Shrine, the Bridge of Lanterns, the Pool of Lights and the lantern tree are right, by day and by night.
- The reliquary of the shrine passes its check and was seen from close by.
- Open: clay pits wait for the owner.

## Where it stands, 29 December 2026

Short paths: O/ = `unity/out/overhaul/` (main folder), T/ = `unity/out/` in the `world-save` tree. "Tour" means `places-tour.txt`: the check sets a test cultivator down at a place and runs its activities. It proves neither a walk there nor how it looks.

**What changed since the last section above:**
- Boardwalks of the water village reach every house, hall and far walks (df8f3a30). New places got people, drafts (73d5e779, 83b79c30); daily work told differently (6e30ff5c).
- The island that rises on some nights was written and cleared (7ec41630, 8fb1e170, 4cb45430, a4a7a9b9).
- Built anew with yard walls and softer grass (67bd7d74); lanes walk to their ends (578ac74b); seven bare places show who lives there (5541dc08); built again (7b7c548e).
- The 28 Dec plan (prep/d2/ghostlightFens.md): pale grass and reeds, four drowned houses, the island slabs, candle racks, decayed wedding red, paper yard.
- Pale grass seen in the first pack (d2b33672); wishes judged (46f3bf99); no dry ring round the water in the wet-bank draft (ebcdc7cb).
- Elders' rooms, wet rocks and more fireflies on paper (aadebf03). Land patch: one to four things with no room.

**Today's numbers** (T/ghostlightFens-report.txt, written this morning; it may be of the build being made now): 99 houses on town and country paths. 249 village people; 315 have a door, 3 have no way home at about -4200 E, -5840 N (L1142 says 0), 21 taken out. No room for 1 thing in the water and 46 on land, mostly reed clumps. The Candle Cellar has no dry ground to come in by. Placed: the Bridge of Lanterns and 3 secrets. One "stands in": the seaward gate on the bride's way.

**Seen in the game** (checks and pictures; no motion or sound judged):
- Towns, hall, shrines, tree, pool and bridge are pictured, some by night (L2524-L2533; O/b3b/views-ghostlightFens/).
- Listed stories pass (F211, L2592, L2593; O/f1/qi-ghostlightFens.txt.log). The Bride falls once (L2534; O/f1/keep.txt.log).
- Lights draw back from a walker (F221; T/e1/next-rows/). Lamps afloat by night (L2558; O/e1/lastlands.txt.log).
- Pale grasses (L2553; T/e1/places-ghostlightFens/). Water under the high walkway (L5616; T/e1/next-rows/).
- Tour in World-e2: all pass, 83, with 29 to look at (T/e2/play-ghostlightFens-10/places-tour.txt).
- Not proven: the rising island on the built land has no check log that I found.
- The terror has its own way of fighting, a second one every third blow, and it is in a played pack (L3490, marked done at 07:28 today; code HerdWays.cs, commit 73c6b066).
- Anything built only in the 29 December packs: World-e3 is being built and nobody has seen it.

**Still open** (best first; ledger/OPEN-BY-WHAT-CLOSES.md says what closes each group):
- L2577: the night island: built, check not run
- L2540 L2544 L2552 L2548: pale reeds, not like Blackwind, one picture
- L2556 L2557 L2560 L2561 L2598.1: workshops, wax, drowned homes, wedding red
- L2587 L2542: Pool of Lights by day and its kerb
- L2569: a night walk, Lampwick to the bridge
- F215 F215.6 F215.7 F216 F216.2 L2564: causeways, rooms, memorial boats, fireflies
- F219 F069 F069.2: where the lights lead; changing tracks
- L2598.2: the Bride's fight needs a picture and film
- L2581 L2583 L3790 F223.1: procession, ghost Lampwick, lanterns
- L2596 F222 F222.3 F222.4: the Bride's history still to write
- L3270 L3880: a table to eat at, Lampwick's look
- L5580 L4456: dim house walls at dusk
- L0078 L3688 L3352 L3991: owner's play, yes, ear; this file

**Work order:**
1. Run the island check on the built Fens (L2577). A look and a run; written, never run.
2. Pictures of the 28 Dec pieces and the reeds (L2540-L2561, L2598.1). Look.
3. Read the 46 pieces with no room, the Candle Cellar landing and the 3 with no way home (L1142). Plan, land build.
4. Make Lampwick read by day (L3880). Land build.
5. Two more Bride beats (L2596). Code; owner reads.
6. Somewhere the lights lead (F219). Owner's idea first, then code.
