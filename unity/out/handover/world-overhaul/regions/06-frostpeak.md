# 06 Frostpeak Range (`frostpeak`)

## State after session 22 (2026-12-22, runs g6a and g6b, third build after them)
Built three times. The third build is in the lands 9 to 12 pack: kept places right, changed places looked at. Everything under this section is older (2026-12-19) and is kept for reference.
- Frostmarch Hold (163 people), Pinewatch 58, Coldforge 49, Warmwater 42, Snowmelt 57: dark log houses of its own (`homesFrost`, 41 models), reed roofs under whole snow, tiles in pads of snow, both by height, so Snowmelt's roofs are bare.
- You arrive on the lake road, by a stone walk of square corners over the ice (12 bends, 88 m). The bell keepers' hall stands above the town with a path of its own.
- Borders dressed on every road, the ground fading over; the Cloudpiercer gate stands clear.
- Three hidden finds of its own: frostHollow, frostCairn, frostUrn.
- Kept places 75, none moved between the two builds. Striking the Bell is NOT built (owner's question).
- Left: a hide rack by Warmwater's spring (meant); ferns and green bushes in the snow; summer clothes; one person's walk home finds no way round something at 4079 E, 2856 N.
- Left as well: no marker stone at the Blank Stele's path; `frostUrn` in its wood not seen, and not walked to.

## Work order (2026-12-19)
Kinds: B = builder (needs the land rebuilt unless said), R = run-time (a pack, no land rebuild). "Recheck" = from older pictures or reports before the 2026-12-18 pack, or not seen today.

Faults, most noticed first:
1. The Bell of Frostpeak path is 122 m at 45%, the steepest on the land; monks stand 27 m in front of the bell; the bell temple was never pictured whole. Source: report "steep path" line, FEATURE-INVENTORY. B, rebuild yes (with 2, 3). Recheck in game.
2. The `bellTemple` view shows a cliff. KNOWN-ISSUES: a stale view point, the bell moved; the bell itself is fine. The ice bell ring is FIXED (`3572a54f`). Not a world fault: fix the view file only. R/none.
3. Heavenly Thunder has no hall to go into: the bell keepers' hall is a lone-place model, 0 of 0 sect halls enterable, no bench or room. Source: FEATURE-INVENTORY, region file. B, rebuild yes (with 1).
4. The longest bridge sits in pine tops; the way in is crowded. VISUAL-AUDIT (B8, older pictures); KNOWN-ISSUES says the view had to step back out of trees. B (clear zone round bridge ends) plus camera, rebuild yes. Recheck.
5. The bell hall roofs show brown mottled snow. VISUAL-AUDIT B8. B (material/prop), rebuild yes. Recheck.
6. Snowmelt is a village with no snow; icePagoda behind a pine; cliffPavilionWest all trees; westTerrace jammed against a cliff. VISUAL-AUDIT B8. B, rebuild yes. Recheck.
7. Ten lone-place paths over 25% (lake walk 37%, Thunder-Split Pine 35%, ice cave 39%). Region file. B, rebuild yes, shares with 1. Not seen on foot.
8. The three secrets use shared props: a stump for the cracks of the pine, a generic cairn, a jar on the surface for "buried in snow"; no talismans in the cracks. SECRETS.md. B (new prop) or R (look change once found). Rebuild yes for new props.
9. The Frozen Sage's breath on clear nights, the Thunder-Split Pine's talismans and the bell's one ring do nothing. SECRETS.md note 3. R (a small component by hour/weather), no rebuild.
10. Whitefang's lair (ice cave above the last cairn) is a model only: nothing inside. The lair stands 6 m off with no room nearer. CAVES-AUDIT. B, rebuild yes. Earlier savecheck "moved 4052 m" is from older pictures; recheck (game check 07:07 said 0 wrong of 75).
11. Frostmarch Hold: 10 people carry goods through barrels, one 0.40 m inside and 0.32 m off the ground; a step 0.05 m too high at 3987 E, 3023 N. Region file (pre-pack, recheck). B, rebuild yes. Mistakes log: look at the built town first, name the exact thing.
12. Soundscape: fewer birds, no night insects; no wind bed for the high pass. SYSTEMS-AUDIT. R, no rebuild.
Fixed, not open: the 42 phantom people with no way home (`e9f0e770`); ice bell ring (`3572a54f`).

At standard:
- Frostmarch Hold on its frozen lake: the lake, the gate and the hold read as one place; no goods through barrels; people walk to doors.
- The bell temple on its shoulder: a path a walker can climb, the hall in front with the monks at the bell, and the bell seen whole from the approach.
- The Bell Under the Ice: found from the shore, tilted in the ice, rings once with the wind (and the snow holds for the note).
- The Frozen Sage and the Thunder-Split Pine: the sage is breathing on the ice at night; the pine has talismans wedged in the cracks.
- The ice cave over the last cairn has a mouth to look into; the terror can be met in front of it.

Suggested order: (a) one rebuild for 1, 3, 4, 5, 6, 7, 10, 11 (all builder, one land); the new secret props (8) ride the same rebuild only if the prop exists by then. (b) One pack, no rebuild, for 9 and 12. Fix 2 in the views file at any time.

Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/frostpeak-report.txt` 12-18 06:02 (before pack)
- `unity/out/frostpeak-place-check.txt` 12-18 06:27 (before pack)
- `unity/out/frostpeak-road-check.txt` 12-18 06:29 (before pack)
- `unity/out/frostpeak-way-check.txt` 12-18 06:24 (before pack)
- `unity/out/frostpeak-village-check.txt` 12-18 06:24 (before pack)
- `unity/out/frostpeak-camera-check.txt` 12-18 06:29 (before pack)
- `unity/out/frostpeak-place-ways.txt` 12-18 05:55 (before pack)
- `unity/out/frostpeak-road-ways.txt` 12-18 06:02 (before pack)
- plan `Assets/World/Regions/frostpeak.json` 12-18 05:02 (before pack)
- in-game kept-place check: `batch-...-sites-frostpeak/savecheck-sites.txt` 12-18 07:07: "frostpeak: 0 wrong of 75"

Held by: Heavenly Thunder Monastery (heavenlyThunder). Neighbours (src/data/map.ts): soulValley, redDust, kunlun, cloudpiercer, azureFoothills. Tiles: 221 (mortal-world-report.txt).

## Settlements
- town of arrival: Frostmarch Hold at [4070, 2825] (plan `town`)
- Frostmarch Hold, kind `merchant`, at [4070, 2825], radius 108; levelled to 143 m, from 170 m in the rough world, eased over 105 m; people (village-check) 112
- Pinewatch, kind `hunter`, at [1700, 2400], radius 52; levelled to 160 m, from 160 m in the rough world, eased over 80 m; people (village-check) 45
- Coldforge, kind `mining`, at [2800, 2565], radius 54; levelled to 157 m, from 157 m in the rough world, eased over 80 m; people (village-check) 32
- Warmwater, kind `hunter`, at [4985, 2800], radius 52; levelled to 208 m, from 212 m in the rough world, eased over 85 m; people (village-check) 38
- Snowmelt, kind `farming`, at [3720, 1450], radius 56; levelled to 48 m, from 48 m in the rough world, eased over 90 m; people (village-check) 61
- report: "Pinewatch: strung along its road (16 m from the middle), a back street on the higher side"
- report: "Warmwater: strung along its road (18 m from the middle), a back street on the higher side"
- report: "Snowmelt: strung along its road (108 m from the middle), a back street on the higher side"
- report: "Frostmarch Hold: a shrine at its heart"
- report: "Coldforge: a shrine at its heart"
- report: "in all: 176 footprints, 0 pieces of city wall and towers"
- report: "villages and farms: 85 fenced yards, 58 fields and orchards, 22 farmsteads, 1 hillside of rice terraces"
- insides: Coldforge: 18 of 19 buildings can be gone into; scenery: countryStore 1 | farms, roads and gate suburbs: 21 of 21 buildings can be gone into | Frostmarch Hold: 90 of 90 buildings can be gone into | Pinewatch: 16 of 19 buildings can be gone into; scenery: countryStore 3 | Snowmelt: 16 of 20 buildings can be gone into; scenery: countryStore 4 | Warmwater: 14 of 17 buildings can be gone into; scenery: countryStore 3 | the sect: 0 of 0 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 0 of 0 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: The Frozen Sage (frozenSage) at 2489 E, 2552 N, 152 m
- landmark: The Thunder-Split Pine (thunderSplitPine) at 1051 E, 2185 N, 186 m
- landmark: The Blank Stele (skyStele) at 3289 E, 2714 N, 220 m
- secret: A talisman that did not fail (frostHollow) at 1045 E, 2185 N, 186 m
- secret: An ice-walker’s cairn (frostCairn) at 5006 E, 2725 N, 207 m, 50 m from a road
- secret: A jar in the snow (frostUrn) at 3470 E, 811 N, 7 m, 332 m from a road
- hidden: The Bell Under the Ice (hpFrozenBell) at 4215 E, 2640 N, 125 m
- lone-place models (16, report "The lone places:"): the pavilion on the ice, the Bell Under the Ice, the Bell of Frostpeak, the west star terrace, the east star terrace, the bell keepers' hall, the pagoda over the falls, the west cliff pavilion, the pavilion by the icefall, the Frozen Sage, the Thunder-Split Pine, the Blank Stele, the ice cave above the last cairn, the Warmwater spring, the hunters' spring, the spring below the pass

## Terror, hunting grounds, king
- lair: Whitefang of the High Pass (terror_frostpeak) at 3036 E, 2698 N, 187 m
- hunt: The Wolf Pass (wolfPass) at 2603 E, 2516 N, 146 m, 62 m from a road
- hunt: The Wyrm’s Shelf (wyrmShelf) at 5349 E, 2698 N, 192 m, 74 m from a road
- king: the king's clearing on The Wyrm’s Shelf (wyrmShelfKing) at 5442 E, 2711 N, 171 m, 54 m from a road
- plan hunts: wolfPass, wyrmShelf

## Caves and mines
- report: "the mine: 2707 E, 2682 N"
- report: "cavernMine lies behind the Coldforge frost-jade mine, 218 m down"

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): luoQingtian, baiLuoxue; Heavenly Thunder: kongJue (head), jingYuan, moGang (bell temple monks)

## Activities (kept places)
- report: "The kept places: 5 fish, 9 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 15 meeting, 5 ore, 5 seat, 3 secret, 12 shelter, 10 wood; high land is over 202 m, hill land over 136 m (found in 42 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 5, bench 0, fish 5, land 3, herb 9, ore 5, wood 10, meeting 15, shelter 12; reserved in all 75
- herb: Frost Soul Orchid x6, Thunderstruck Wood Bark, Thousand-Year Snow Lotus, Starlight Dew Grass
- ore: Frost Jade, Thunder Crystal, Starsilver Ore, Moonsilver, Eternal Frost Iron
- wood: Frost Pine x6, Cloud Pine, Lightning-Struck Jujube, Heaven-Reaching Pine, Moon Laurel
- seat (5): the seat under the bell (4272 E, 2928 N, 44 m off road); the seat by the frozen lake (4009 E, 2411 N, 72 m off road); the seat among the snow pines (2175 E, 2642 N, 38 m off road); the seat by the long falls (3316 E, 1243 N, 88 m off road); the seat at the top of the pass (3167 E, 2638 N, 50 m off road)
- fish (5): the bank below the lake (3651 E, 2040 N, 44 m off road); the long valley bank (3526 E, 1837 N, 200 m off road); the pine bank (348 E, 1579 N, 100 m off road); the gorge bank (3955 E, 2349 N, 70 m off road); the bank under the falls (3225 E, 1139 N, 106 m off road)
- land (3): the plot by Snowmelt (3264 E, 1067 N, 16 m off road); the plot in the long valley (3557 E, 1864 N, 176 m off road); the plot by Pinewatch (1624 E, 2608 N, 20 m off road)
- workbench (outdoor `bench` sites): 0

## Roads, borders, bridges
- report: "Borders: 5 roads run on into their neighbours' own"
- report: "Roads: 23 (19.7 km), 7 bridges"
- report: "rain shelters: 12; out on the roads a roof is 79 m away on the whole, 373 m at the most, over 250 m along 2% of them"
- report: "Borders: 51 tile edges brought to their neighbours' ground, 19.1 ha moved, the most by 567 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 41.0% of the square"
- report: "Steepest-rising tile: T-10_-14, 669 m from its lowest to its highest point"
- main roads (name, length, steepest): the Foothills road 5192m 17%; the Wailing Souls road 3498m 17%; the Red Dust road 2728m 17%; the Kunlun road 1660m 17%; the Cloudpiercer road 2150m 17%; the way up to the bell 312m 22%; the river lane 676m 22%; the way to the east terrace 646m 22%
- report: "a gate over the Foothills road at 607 E, 1898 N"
- report: "a gate over the Foothills road at 3559 E, 2783 N"
- report: "a gate over the Red Dust road at 3836 E, 2017 N"
- report: "a gate over the Kunlun road at 4882 E, 2290 N"
- report: "a gate over the Cloudpiercer road at 5492 E, 2746 N"
- report: "a gate over the way up to the bell at 4070 E, 2886 N"
- plan gate: road `azure` at [620, 1905] model `frostGate`
- plan gate: road `azure` at [3560, 2780] model `frostGate`
- plan gate: road `redDust` at [3850, 2020] model `frostGate`
- plan gate: road `kunlun` at [4880, 2290] model `frostGate`
- plan gate: road `cloudpiercer` at [5480, 2768] model `frostGate`
- plan gate: road `bell` at [3985, 2990] model `frostGate`
- walk `frostpeak-soulValley-soul`: clear both ways (`chain-after2.txt`)
- walk `frostpeak-redDust-redDust`: clear both ways (`chain-after4.txt`)
- walk `frostpeak-kunlun-kunlun`: clear both ways (`chain-after4.txt`)
- walk `frostpeak-cloudpiercer-cloudpiercer`: clear both ways (`chain-after4.txt`)
- walk `frostpeak-town`: clear both ways (`chain-after4.txt`)
- walk `frostpeak-azureFoothills-azure`: clear both ways (`chain-after4.txt`)

## People
- report: "The villages' people: 310 (72 in the fields, 114 at work in the yards, 11 at the stalls, 0 at the gates, 80 neighbours and children, 33 walking the roads)"
- report: "homes: 328 people with a door of their own among 140 (35 more sit too high over the street), on average 36 m away, at most 195 m; 42 with no way home (they leave out of sight; found by each look: 282, 321, 328); 20 taken out of corners nobody could have walked into; 42 steps round things in the way, 5 with no room to"
- report: "People: 81 in Cloudrest (15 keepers and customers, 0 at doors, 0 guards, 18 on benches, 22 at the tea seller's and the herb trays, 2 at wells, beds and goods, 0 talking, 24 children, 0 walking the streets, 0 guards on patrol, 0 going round the stalls, 0 on the road to the sect)"
- village-check Frostmarch Hold: 112 people, 1 walk into something, 1 >30 cm off ground (worst 0.32 m), 0 no way home; 0/30 country houses blocked; camera 12 of 2680 looks blocked (0.4%)
- village-check Pinewatch: 45 people, 0 walk into something, 0 >30 cm off ground (worst 0.14 m), 0 no way home; 0/16 country houses blocked; camera 0 of 912 looks blocked (0.0%)
- village-check Coldforge: 32 people, 0 walk into something, 0 >30 cm off ground (worst 0.08 m), 0 no way home; 0/18 country houses blocked; camera 0 of 720 looks blocked (0.0%)
- village-check Warmwater: 38 people, 0 walk into something, 0 >30 cm off ground (worst 0.12 m), 0 no way home; 0/13 country houses blocked; camera 0 of 640 looks blocked (0.0%)
- village-check Snowmelt: 61 people, 0 walk into something, 0 >30 cm off ground (worst 0.11 m), 0 no way home; 0/15 country houses blocked; camera 3 of 752 looks blocked (0.4%)
- way-check: "Walks: 415 of 371 people past 90 things; 10 people's walks touch one."

## Outstanding problems recorded
- place-check: "Lone places: 168 ways walked, 0 cut short"
- road-check: "Roads: 162 ways walked, 0 cut short"
- way-check: 10 people's walks touch a prop (goodsBarrels x10); first: "person 152 (townswoman, Lift) home: goodsBarrels at (-4070.4, 142.8, -2857.0), middle of the body 0.21 m from it at (-4071.1, 143.2, -2857.5), way of  ..."
- way-check: "THROUGH person 157 (farmer, Lift) home: goodsBarrels at (-4096.2, 142.5, -2813.1), middle of the body -0.40 m from it at (-4096.4, 143.0, -2813.0), way of 19"
- village-check: "into Street props: Street props/goodsBarrels: person 157 (farmer, Lift) home at 4096.4 E 2813.1 N"
- village-check: "off the ground by 0.32: person 157 (farmer, Lift) home at 4096.5 E 2813.2 N"
- camera-check: "Camera: 822 places, 6576 looks, 390 shapes. Blocked before 98 (1.5%), now 4 (0.1%). Nearer than 1.2 m 0.2%, on average 5.1 m back of 5.5."
- report (steep path > 25%): "the path to the lake walk, from 4059 E, 2761 N: 38 m, steepest 37%, 0 bridges"
- report (steep path > 25%): "the path to the Bell of Frostpeak, from 4139 E, 2909 N: 122 m, steepest 45%, 0 bridges"
- report (steep path > 25%): "the path to the west star terrace, from 3903 E, 2949 N: 26 m, steepest 30%, 0 bridges"
- report (steep path > 25%): "the path to the east star terrace, from 4574 E, 2945 N: 30 m, steepest 28%, 0 bridges"
- report (steep path > 25%): "the path to the west cliff pavilion, from 3811 E, 2783 N: 106 m, steepest 29%, 0 bridges"
- report (steep path > 25%): "the path to the pavilion by the icefall, from 4264 E, 2871 N: 24 m, steepest 32%, 0 bridges"
- report (steep path > 25%): "the path to the Thunder-Split Pine, from 1060 E, 2199 N: 18 m, steepest 35%, 0 bridges"
- report (steep path > 25%): "the path to the Blank Stele, from 3316 E, 2688 N: 68 m, steepest 31%, 0 bridges"
- report (steep path > 25%): "the path to the ice cave above the last cairn, from 3041 E, 2686 N: 6 m, steepest 39%, 0 bridges"
- report (steep path > 25%): "the path to the spring below the pass, from 3902 E, 2108 N: 104 m, steepest 27%, 0 bridges"
- report: "ways settled so a foot holds all along them: 4044 m2 moved, by up to 5.8 m (at 3987 E, 3012 N), in 1500 turns; 2 m2 of it built up along the water; a step 0.05 m too high is left at 3987 E, 3023 N"
- report: "Whitefang of the High Pass is come to from 6.0 m off, 180 degrees round: there is no room nearer"
- report: "walks set right on the finished ground: 67 points raised or lowered, 8 moved round something, 4 with no way round, 0 given another round (person 157 going home at 4096 E 2813 N; person 157 going home at 4096 E 2813 N; person 160 g ..."

## Assessment (from the code and reports)
- The "42 with no way home" on the report's `homes:` line are almost certainly the phantom "Cloudrest" townsfolk this land does not have: with no city in the plan, `NoCity()` (Editor/FoothillsCity.cs 97-101) parks the market square at 1,000,000 m, and `MarketDress()` (FoothillsMarket.cs 111-121) and the square's benches (StreetTrees, FoothillsGarden.cs 322-340) are still placed round it; `Seated`/`TeaCompany`/`Working` (FoothillsPeople.cs 276-332) then stand people there. `People:` line: 18 on benches + 22 at the tea seller's + 2 at wells = 42. Nobody can walk 1,000 km to a door, they are neither InCity nor InCountry so `Leave()` keeps them, and they ship in the Crowd with an empty `home`. They are never drawn (Crowd shows people within 70 m). Every settlement in village-check shows 0 with no way home. See NPC-ROUTES-AUDIT.md.
- 41.0% of the land is over 40 degrees, the steepest land. Ten lone-place paths are over 25%; "the path to the Bell of Frostpeak ... 122 m, steepest 45%" is the bell temple path the SUMMARY lists as unproven (monks 27 m in front of the bell, no picture of the bell).
- Frostmarch Hold: 10 people carry goods through barrels, one ("THROUGH person 157") 0.40 m inside a barrel and 0.32 m off the ground.
- Heavenly Thunder sect: no enterable halls; the bell keepers' hall is a lone-place model. Elders kongJue, jingYuan, moGang pass the folk check.
- A step 0.05 m too high is left on a settled way at 3987 E, 3023 N.

Status: Reviewed (from reports and plans only; not seen in game)

## Rebuilt 2026-12-18 night (priorities 9 and 10)
Status: **Tested** by the builder's report, Unity's checks and the game's kept-place and border walks (pack: 23:22). Nobody was watched going home.
- People with no way home: 42 -> 0. The 42 were the tea-house company and street-bench sitters of a city this land does not have, kept at a point off the map (`e9f0e770`).
- Unity: ways 168, 0 cut short; roads 162, 0; 1 person walks into something (as before). Game: kept places 0 wrong of 75.

## Where it stands, 29 December 2026

**What changed since the last section above:**
- Frostpeak was built with its new places and everything of today stands where it did (TREE 7004b22a, 587876ae).
- The bell keeps today's knoll, lane and footpath; the plan to move them was taken out (TREE e470dfb8, patches/land-README.md).
- One can walk to the bell foundry and its great bell in Frostmarch (TREE 7167c92c).
- Rooms to find behind Whitefang's ice cave (TREE d8c55d18, MAIN e9b0c19b).
- Snow has wind ridges and ripples (MAIN 9450a91a, bbcc1628).
- The land patch adds four kneeling stones before the Frozen Sage and finds room for drifts and benches (TREE patches/land-README.md).
- Frost on three houses' windows is ready for World-e3 (MAIN e2ee9784, TREE 54855171); Frostpeak itself is not built again for it. World-e3 is being built and nobody has seen it.
- Report numbers are from TREE/unity/out, written in the night of 29 December for the lands of World-e2 (packed 05:14, Sessions/2026-12-29.md). 469 people with a door, 0 without a way home. Without room: 1 building, 8 things (frostpeak-report.txt). Checks of 29 December: 1 person in Frostmarch walks into something; 2 of 314 road walks cut short, both just before steps (frostpeak-village-check.txt, -road-check.txt; TREE docs/world-plan/finish/SECOND-PLAY.md). Two rooms were found wrong: cloudPagoda and scriptureTower (SECOND-PLAY.md).

**Seen in the game:** (ledger rows marked done; pictures are still pictures, nothing heard)
- The great bell from level ground (steam-lore e1/night-extra/bell-level-eye.png, L1209).
- Icicles, snowed lean-tos and shutters (e1/plan-rows frostpeak-10, -7; L1964, L1976); drifts and an ice arch (e2/plan-front, e2/plan-again; L1949.2, L1962, L1966).
- Cairns, fire pits, avalanche scar, jade yard (e1/plan-rows; L1973, L1971, L1975, L1978).
- Five stories and the bell tale pass (f1/qi-frostpeak.txt.log, F107, L1990.3).
- Mountains fade in layers (unity/out/overhaul/b3b/views-frostpeak/wide.png, L1309).
- Expansion places open their pages in World-e2: 121 PASS, 0 FAIL (TREE/unity/out/e2/play-frostpeak-10/places-tour.txt). The ice room has pictures from an earlier run (TREE/unity/out/e1/lairs/).

**Still open:** (best first)
- L0064: the land review has not been played
- L1212: walk to the bell and strike it
- L1969: frosted windows wait for their pictures
- L1207: last bit to the bell stays steep
- L1210: bell temple view sits wrong, move view
- L1277: same view faces a cliff
- L1214.2: lantern and way up to the bell
- L1992: a seat at the Frozen Sage
- L1974: posts and rope along the bell path
- L1980: inns warm against the cold street
- L1996.1: ice cave beneath the frozen lake
- L1996.2: hidden warm chamber behind the springs
- L1953: steep paint and bank by the town
- L1965: frozen stream edge saws from the air
- L1967: steam over the warm spring
- L2001: the smith seeking jade, in story
- L2002: someone trying to understand the Sage
- L2003: a monk asking about the two bells
- L2004: rescue across Wolf Pass not played
- L2005: words at the damaged cairns

Also open for this land, by what closes them (ledger/OPEN-BY-WHAT-CLOSES.md):
- a run that exists: L0047 F112.2 F112.5 F113.1 F117.2 F117.3 F120.1 L3135 L3299
- close with their parts: F111 F118 F120
- the owner: F120.2 L1218 L3264 L3348 L3483 L3681 L3786 L3793
- one picture: L5615

**Work order:**
1. Look: windows, drifts, stones at the Sage, bell from the lane (L1969, L1992, L1214.2, L1967). A look.
2. Code: the two cut road walks, the two wrong rooms, the walker in Frostmarch. Code, then a build.
3. Land build: move the bell view, ropes, bank and ice edges (L1210, L1277, L1974, L1953, L1965). A land build.
4. Code: a seat at the Sage and warmth at inns (L1992, L1980). Code.
5. The owner: the Frostpeak story words (L2001 to L2005, F120.2). Owner.
6. Walk the review and strike the bell; the owner listens (L0064, L1212, L1218). The owner.
