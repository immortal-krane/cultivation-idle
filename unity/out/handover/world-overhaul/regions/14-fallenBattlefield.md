# 14 Battlefield of Fallen Gods (`fallenBattlefield`)

## Work order (2026-12-19)
Faults, what a player notices first. Format: fault | source | kind | land rebuild | shares a rebuild with.
1. The red ground is one flat colour from horizon to horizon | VISUAL-AUDIT #16 | builder (ground variation) | yes | 2, 3. Older pictures, recheck in game.
2. Hard red-to-green tint band at the borders with Blackwind and the Fens | VISUAL-AUDIT #10 | builder (blend width) | yes | 1. Older pictures, recheck in game.
3. The Banner That Will Not Fall (hpBrokenBanner, 3321 E, -4162 N) is small, on green meadow, easy to miss | VISUAL-AUDIT #15 | builder (plan spot + bigger prop) | yes | 1. Older pictures, recheck in game.
4. Banner's Rest reads as a log-cabin village with cherry trees, no war character | VISUAL-AUDIT land notes | builder (village kit and planting) | yes | 1, 7. Older pictures, recheck in game.
5. Sword Grave: red shrubs stand in front of the swords | VISUAL-AUDIT land notes | builder (plant rule near landmarks) | yes | 3. Older pictures, recheck in game.
6. The three secrets use the generic props (fieldSword a stump hollow, fieldChest a small red box, fieldCairn 0.9 m) | SECRETS.md, KNOWN-ISSUES "48 secrets share five props" | builder (new props) | yes | 3, 5.
7. Least rain cover of any land: a roof 101 m away on average, 429 m at most | region report, before the pack, not rechecked | builder (shelter spots) | yes | 4.
8. Places come to from far off: the General 7.5 m, fieldSword 9 m, Sword Grave 13.5 m | region report, before the pack (the Fallen God is fixed) | builder (stands) | yes | 6.
9. The Fallen God's skull has no room to sit in (lore says it shelters from rain) | SECRETS.md | builder (a `seat` site in the skull) | yes | 7.
10. Old "X found." toast and the new Discovered moment both show at landmarks | KNOWN-ISSUES, SECRETS.md note 5 | run-time | no | none.
11. Terrors pop in at 45 to 70 m and wake through ridges (the General included) | KNOWN-ISSUES combat line | run-time | no | none. Recheck in game.
Fixed (do not reopen): 42 people with no way home, now 0 (`e9f0e770`); the Fallen God has ground to stand on, seen in a picture (`75fd635a`).
Checks that were clean before the pack: ways 140 and roads 118, 0 cut short; kept places 0 wrong of 71.
At standard:
- The battlefield looks fought over: scorched, trampled and cratered ground in several reds, not one tint, softening into green at the borders.
- The Fallen God is the first thing seen from the road in: ribs like hall beams, a skull a person can walk into and sit under.
- The Sword Grave shows its swords clear of shrubs; the unrusted one can be found by looking, not only by the prompt.
- Both banners read from a distance; the hidden one stands on red ground, tall enough to notice.
- Banner's Rest and The Iron Line look like a camp town and a mining town of a war land, with roofs along the roads for the rain.
Suggested order: one land rebuild covers 1, 2, 3, 4, 5, 6, 7, 8, 9 (all builder). Do 10 and 11 in run-time code on their own.

Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/fallenBattlefield-report.txt` 12-17 16:45 (before pack)
- `unity/out/fallenBattlefield-place-check.txt` 12-17 17:47 (before pack)
- `unity/out/fallenBattlefield-road-check.txt` 12-17 17:48 (before pack)
- `unity/out/fallenBattlefield-way-check.txt` 12-17 17:45 (before pack)
- `unity/out/fallenBattlefield-village-check.txt` 12-17 17:45 (before pack)
- `unity/out/fallenBattlefield-camera-check.txt` 12-17 17:48 (before pack)
- `unity/out/fallenBattlefield-place-ways.txt` 12-17 16:39 (before pack)
- `unity/out/fallenBattlefield-road-ways.txt` 12-17 16:45 (before pack)
- plan `Assets/World/Regions/fallenBattlefield.json` 12-17 16:13 (before pack)
- in-game kept-place check: `batch-...-sites-fallenBattlefield/savecheck-sites.txt` 12-17 20:58: "fallenBattlefield: 0 wrong of 71"

Held by: no sect. Neighbours (src/data/map.ts): blackwindMarsh, redDust, mirageSands, venomJungle, ghostlightFens. Tiles: 163 (mortal-world-report.txt).

## Settlements
- town of arrival: Banner's Rest at [2490, -3850] (plan `town`)
- Banner's Rest, kind `hunter`, at [2490, -3850], radius 56; levelled to 46 m, from 47 m in the rough world, eased over 70 m; people (village-check) 73
- The Iron Line, kind `mining`, at [820, -3440], radius 48; levelled to 47 m, from 49 m in the rough world, eased over 70 m; people (village-check) 39
- Last Well, kind `merchant`, at [3860, -4005], radius 46; levelled to 44 m, from 45 m in the rough world, eased over 70 m; people (village-check) 35
- report: "The Iron Line: strung along its road (18 m from the middle), a back street on the higher side"
- report: "Last Well: strung along its road (38 m from the middle), a back street on the higher side"
- report: "Banner's Rest: a shrine at its heart"
- report: "in all: 54 footprints, 0 pieces of city wall and towers"
- report: "villages and farms: 36 fenced yards, 16 fields and orchards, 3 farmsteads, 0 hillside of rice terraces"
- insides: Banner's Rest: 18 of 21 buildings can be gone into; scenery: countryStore 3 | farms, roads and gate suburbs: 3 of 3 buildings can be gone into | Last Well: 14 of 14 buildings can be gone into | The Iron Line: 14 of 15 buildings can be gone into; scenery: countryStore 1 | the sect: 0 of 0 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 0 of 0 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: The Fallen God (fallenGod) at 1760 E, -3830 N, 46 m
- landmark: The Sword Grave (swordGrave) at 2060 E, -3130 N, 47 m
- landmark: The Last Banner (lastBanner) at 1120 E, -3880 N, 62 m
- secret: The sword that did not rust (fieldSword) at 2057 E, -3135 N, 47 m
- secret: A paymaster’s chest (fieldChest) at 3030 E, -3469 N, 2 m, 234 m from a road
- secret: The standard-bearer’s cairn (fieldCairn) at 696 E, -3948 N, 62 m, 528 m from a road
- hidden: The Banner That Will Not Fall (hpBrokenBanner) at 3321 E, -4162 N, 40 m
- lone-place models (95, report "The lone places:"): the Fallen God, the court at the god's hand, the Sword Grave, the Last Banner, the hill where his banner still stands, the Generals' Mound, the Banner That Will Not Fall, a gatehouse with no wall, the double arch, a piece of the old wall, a broken arch, a piece of the old wall, a broken arch, a piece of the old wall, a gatehouse with no wall, a broken arch, a piece of the old wall, the double arch, a broken arch, a gatehouse with no wall, a broken arch, the double arch, a piece of the old wall, a gatehouse with no wall, a broken arch, a piece of the old wall, the double arch, a gatehouse with no wall, a broken arch, a piece of the old wall, a broken arch, a siege bow, a siege bow, a siege bow, a siege bow, a siege bow, a siege bow, a siege bow, a line of spears, a line of spears, a line of spears, a line of spears, a line of spears, a line of spears, a line of spears, a line of spears, a ...

## Terror, hunting grounds, king
- lair: The General Who Would Not Lie Down (terror_fallenBattlefield) at 3720 E, -3180 N, 66 m
- hunt: The Revenant Lines (revenantLines) at 2191 E, -3330 N, 47 m, 348 m from a road
- hunt: The General’s Mound (generalsMound) at 627 E, -3889 N, 49 m, 460 m from a road
- king: the king's clearing on The General’s Mound (generalsMoundKing) at 632 E, -3837 N, 43 m, 416 m from a road
- plan hunts: revenantLines, generalsMound

## Caves and mines
- report: "the mine: 659 E, -3403 N"
- report: "cavernMine lies behind the black-iron trenches, 112 m down"

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): fengXiao, weiZhaoyan, qiaoWanqing

## Activities (kept places)
- report: "The kept places: 4 fish, 5 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 11 meeting, 17 ore, 6 seat, 3 secret, 12 shelter, 2 wood; high land is over 51 m, hill land over 45 m (found in 16 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 6, bench 0, fish 4, land 3, herb 5, ore 17, wood 2, meeting 11, shelter 12; reserved in all 71
- herb: Dragon Blood Grass x2, Soul-Calming Orchid, Coiling Dragon Root, Heavenly Tribulation Lotus
- ore: Black Meteoric Iron x6, Thunder Crystal x6, Golden Essence Ore, Nether Iron, Starfall Core Iron, Chaos Gold, Dao-Pattern Ore
- wood: Ember Wood, Iron-Blood Cypress
- seat (6): the seat over the fallen god (1960 E, -3968 N, 126 m off road); the seat at the gorge's edge (2815 E, -3695 N, 60 m off road); the seat in the scarlet wood (924 E, -3970 N, 486 m off road); the seat on Ash Creek (917 E, -3101 N, 188 m off road); the seat that faces the sea (1616 E, -6450 N, 218 m off road); the seat where the sand begins (4011 E, -3846 N, 138 m off road)
- fish (4): the bank on Ash Creek (2045 E, -3521 N, 28 m off road); the bank in the gorge (3180 E, -3368 N, 262 m off road); the bank under the jungle (2937 E, -4310 N, 18 m off road); the shore where the war ran out (1717 E, -6400 N, 296 m off road)
- land (3): the plot at Banner's Rest (2455 E, -3682 N, 42 m off road); the plot on the marsh side (67 E, -3394 N, 6 m off road); the plot at Last Well (3676 E, -3791 N, 52 m off road)
- workbench (outdoor `bench` sites): 0

## Roads, borders, bridges
- report: "Borders: 7 roads run on into their neighbours' own"
- report: "Roads: 18 (15.2 km), 4 bridges"
- report: "rain shelters: 12; out on the roads a roof is 101 m away on the whole, 429 m at the most, over 250 m along 4% of them"
- report: "Borders: 73 tile edges brought to their neighbours' ground, 18.6 ha moved, the most by 274 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 0.1% of the square"
- report: "Steepest-rising tile: T-14_12, 57 m from its lowest to its highest point"
- main roads (name, length, steepest): the battlefield road 2830m 13%; the Red Dust road 1388m 13%; the jungle road 824m 17%; the Mirage road 2410m 17%; the Fens road 2656m 13%; the mourners' road 1030m 13%; the road under the battlefield 1118m 13%; the path along the south sea 438m 7%; the way to the shore 1258m 7%; the way to the god's hand 202m 22%; the way to the god's face 206m 22%
- report: "a gate over the battlefield road at 330 E, -3342 N"
- report: "a gate over the Red Dust road at 2443 E, -2823 N"
- report: "a gate over the Fens road at 1117 E, -4556 N"
- report: "a gate over the Mirage road at 4196 E, -4036 N"
- plan gate: road `marsh` at [330, -3350] model `cinderGate`
- plan gate: road `redDust` at [2420, -2800] model `cinderGate`
- plan gate: road `fens` at [1120, -4560] model `cinderGate`
- plan gate: road `mirage` at [4200, -4046] model `cinderGate`

## People
- report: "The villages' people: 159 (26 in the fields, 63 at work in the yards, 9 at the stalls, 0 at the gates, 48 neighbours and children, 13 walking the roads)"
- report: "homes: 172 people with a door of their own among 43 (6 more sit too high over the street), on average 38 m away, at most 146 m; 42 with no way home (they leave out of sight; found by each look: 148, 162, 172); 6 taken out of corners nobody could have walked into; 24 steps round things in the way, 2 with no room to"
- report: "People: 62 in Cloudrest (0 keepers and customers, 0 at doors, 0 guards, 19 on benches, 22 at the tea seller's and the herb trays, 1 at wells, beds and goods, 0 talking, 20 children, 0 walking the streets, 0 guards on patrol, 0 going round the stalls, 0 on the road to the sect)"
- village-check Banner's Rest: 73 people, 0 walk into something, 0 >30 cm off ground (worst 0.08 m), 0 no way home; 0/18 country houses blocked; camera 1 of 1112 looks blocked (0.1%)
- village-check The Iron Line: 39 people, 0 walk into something, 0 >30 cm off ground (worst 0.08 m), 0 no way home; 0/14 country houses blocked; camera 0 of 816 looks blocked (0.0%)
- village-check Last Well: 35 people, 0 walk into something, 0 >30 cm off ground (worst 0.10 m), 0 no way home; 0/3 country houses blocked; camera 11 of 744 looks blocked (1.5%)
- way-check: "Walks: 223 of 215 people past 12 things; 0 people's walks touch one."

## Outstanding problems recorded
- place-check: "Lone places: 140 ways walked, 0 cut short"
- road-check: "Roads: 118 ways walked, 0 cut short"
- camera-check: "Camera: 336 places, 2688 looks, 139 shapes. Blocked before 39 (1.5%), now 0 (0.0%). Nearer than 1.2 m 0.2%, on average 5.4 m back of 5.5."
- report: "The Fallen God: NOWHERE TO STAND at it"
- report: "The Sword Grave is come to from 13.5 m off, 90 degrees round: there is no room nearer"
- report: "The General Who Would Not Lie Down is come to from 7.5 m off, 90 degrees round: there is no room nearer"
- report: "The sword that did not rust is come to from 9.0 m off, 15 degrees round: there is no room nearer"

## Assessment (from the code and reports)
- The "42 with no way home" on the report's `homes:` line are almost certainly the phantom "Cloudrest" townsfolk this land does not have: with no city in the plan, `NoCity()` (Editor/FoothillsCity.cs 97-101) parks the market square at 1,000,000 m, and `MarketDress()` (FoothillsMarket.cs 111-121) and the square's benches (StreetTrees, FoothillsGarden.cs 322-340) are still placed round it; `Seated`/`TeaCompany`/`Working` (FoothillsPeople.cs 276-332) then stand people there. `People:` line: 19 on benches + 22 at the tea seller's + 1 at wells = 42. Nobody can walk 1,000 km to a door, they are neither InCity nor InCountry so `Leave()` keeps them, and they ship in the Crowd with an empty `home`. They are never drawn (Crowd shows people within 70 m). Every settlement in village-check shows 0 with no way home. See NPC-ROUTES-AUDIT.md.
- The Fallen God (landmark) has "NOWHERE TO STAND at it". The terror The General Who Would Not Lie Down is approached from 7.5 m off.
- Worst rain-shelter cover of all lands: a roof 101 m away on average, 429 m at most.
- Otherwise the cleanest checks: 0 cut short on places and roads, 0 people walking into things.
- The most ore (17) of any land after Kunlun (18); only 2 wood.

Status: Reviewed (from reports and plans only; not seen in game)

## Rebuilt 2026-12-18 night (priorities 9 and 10)
Status: **Tested** by the builder's report, Unity's checks and the game's kept-place and border walks (pack: 21:07). Nobody was watched going home.
- People with no way home: 42 -> 0. The 42 were the tea-house company and street-bench sitters of a city this land does not have, kept at a point off the map (`e9f0e770`).
- Unity: ways 140, 0 cut short; roads 118, 0. Game: kept places 0 wrong of 71.
- The Fallen God is come to on open ground beside it, not from inside (`75fd635a`); seen in a picture.

## The last round (2026-12-23, run n16a)
Built 2026-12-23, in the pack of 01:46, pushed, not deployed. Unity and game checks: `TEST-RESULTS.md`, top. Pictures seen by me and, blind, by a sub-agent: no broken place.
- Red ground in several shades, green at the borders; the noon tomb, the Fallen God and the Sword Grave stand clear.
- Laying the general to rest: see "The four steps" in `TEST-RESULTS.md`.
- Open: the wording of the Two Banners waits for the owner.

## Where it stands, 29 December 2026

Short paths: O/ = `unity/out/overhaul/` (main folder), T/ = `unity/out/` in the `world-save` tree. "Tour" means `places-tour.txt`: the check sets a test cultivator down at a place and runs its activities. It proves neither a walk there nor how it looks.

**What changed since the last section above:**
- Ember, the Battlefield, Kunlun and Sands read through, daily guesses became things one does (ec1a958c, 20ff418f). People and 46 entries, drafts (73d5e779, 70cbe4b0).
- Ground paint drafted so the land is not one red (00fb7229). War camp tents can all be entered (c1308e22). The terror gets round a wall (882d410f).
- Built with its new places, everything of today in place (215ded41); judged wish by wish (35925adb).
- The 28 Dec plan (prep/d2/fallenBattlefield.md): the god's furrow and raised knee, blue tents east, trench, craters, shield walls, burnt camps and woods, a flower ring.
- Flower ring moved to a hollow with ground (58b72605); the lamp at the old wall hangs clear (c2eae03e). Both 29 Dec.
- A torn pavilion and four banners (2aeaacb4, 29 Dec). No land patch was needed (land-README.md).

**Today's numbers** (T/fallenBattlefield-report.txt, written this morning; it may be of the build being made now): 64 houses on town and country paths. 168 village people; 223 have a door, 9 have no way home, tea house people near 395 E, -2795 N (L1143 says 0), 36 taken out. Placed: the Banner That Will Not Fall and 3 secrets. No line on roads cut short. One "stands in": the god's knee overlaps the god and the court at his hand, as planned.

**Seen in the game** (checks and pictures; no motion or sound judged):
- Three towns and the six kept places are pictured (L2610-L2617; O/b3b/views-fallenBattlefield/, O/f1/sites/).
- Listed stories pass (F225, L2663, L2673, L2675; O/f1/qi-fallenBattlefield.txt.log).
- The General falls once and is paid once (L3491; O/e1/keep-World.report.txt).
- Each mine has its own light (L2978, L3018; T/e1/under/). Black-iron trenches pass underground (T/e2/under.log).
- Tour in World-e2: all pass, 67, with 21 to look at (T/e2/play-fallenBattlefield-10/places-tour.txt).
- Furrow, knee, trench, craters and camps: in the built plan by the report only. No picture seen by me. The torn pavilion: World-e3 is being built and nobody has seen it.
- Anything built only in the 29 December packs: World-e3 is being built and nobody has seen it.

**Still open** (best first; ledger/OPEN-BY-WHAT-CLOSES.md says what closes each group):
- L2655 L2653 L2627: furrow and raised knee, need the pictures
- L2636 L2646 L2635 L2640 L2641: trench, craters, shield walls, barricades
- L2638 L2639 L2647 L2661: burnt camps, hospital, burnt woods, flowers
- L2651 L2625 L2631: two armies readable on the ground
- L2667: unfinished game pavilion, look at e3
- L2642 L2643 L2645 L5592: command tents, memorials, broken arms, night fires
- L2679 L3003: ghost ranks behind the General; hidden training ground
- L3340 L3421: join the sword stories; own sign of qi
- L2644 L2659.1 L2993: graves, command chambers, fallen shafts
- L1412 L5387 L5572: camp light, lanterns before faces, mine mouth
- L0080 L3689 L3992: owner's play and ear; this file

**Work order:**
1. One wide view from the air and one per new piece (L2625-L2655). Look, on World-e3 or f3.
2. Ride into trench, craters and furrow and round the knee; foes must cross. Look.
3. Read the 9 with no way home (L1143). Plan, land build.
4. Night fires in the camps (L5592, L1412). Plan and pack.
5. Two beats joining the three swords (L3340). Code; owner reads.
