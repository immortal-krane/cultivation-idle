# 15 Cloudpiercer Peaks (`cloudpiercer`)

## Work order (2026-12-19)
Faults, what a player notices first. Format: fault | source | kind | land rebuild | shares a rebuild with.
1. Black stepped blocks fill the far background behind Seaward | VISUAL-AUDIT #1 | builder/shader (distant tree cards) | maybe (shader only if it is the material) | none. Older pictures, recheck in game, also after streaming ends.
2. Summit plateaus are thin floating slabs (Cloud-Sea Pine, Hall Above the Cloud seen from the side) | VISUAL-AUDIT #6 | builder (rock skirt under plateaus) | yes | 4. Older pictures, recheck in game.
3. Dark maroon flat smears float over the fields | VISUAL-AUDIT #7 | builder/shader (prop cards) | maybe | 1. Older pictures, recheck in game.
4. Path to the pavilion over the east cloud is cut short both ways at a kit building (9174 E, 2747 N, 49.5 m); 742 m, steepest 28% | place-check, still "2 cut short" after the 12-18 night rebuild | builder | yes | 2.
5. The Foot of the Long Stair, savecheck "moved 8980 m" in a report, though the kept-place check says 0 wrong of 61 | VISUAL-AUDIT closing note vs region file | run-time or check | no | none. The two disagree: recheck in game first.
6. Cloud-Sea Pine is the Foothills' kerb and seat on level ground, not a pine on a needle of rock over cloud | SECRETS.md | builder (a needle of rock) | yes | 2.
7. Secrets use generic props (peakCairn 0.9 m, peakBones generic) | SECRETS.md, KNOWN-ISSUES | builder (new props) | yes | 2, 4.
8. The stele at the Foot of the Long Stair carries its line but it cannot be read there | SECRETS.md | run-time (a read verb) | no | none.
9. Hidden Well Into the Sky: the painted sky stays noon at night | SECRETS.md | builder (material) | no | none.
10. A townswoman is shut in at 6614 E, 2637 N; barrels touch four walks (goodsBarrels) | NPC-ROUTES-AUDIT, way-check, before pack | builder | yes | 4.
11. Starsilver Rest lookout trail was cut short once before the rebuild; the rebuild shows 0 | road-check | none | none (recheck on the next rebuild).
12. Camera views only: hermitage inside a pine, longestBridge behind a pillar, monastery a bare rock stair | VISUAL-AUDIT | views file | no | none.
13. 26.9% of the ground is too steep to walk; no fishing bank; 4 herb spots | region report | design, not a fault | n/a.
Fixed (do not reopen): 42 people with no way home, now 1 (`e9f0e770`); roads 78 ways, 0 cut short.
At standard:
- Cloudsaddle's long stair rises out of cloud: a stele that can be read, a tea jar beside it, the Stair-Breaker's mesa above.
- Summits sit on rock, not on slabs; a flyer sees stone under them.
- The Cloud-Sea Pine stands on its needle with nothing under it but cloud.
- Every pavilion path can be walked, and the pagodas nobody has a bridge to read as meant, from far.
Suggested order: one land rebuild for 2, 4, 6, 7, 10 (builder). Check 1 and 3 first in game; if shader only, no rebuild. 5, 8 in run-time.

Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/cloudpiercer-report.txt` 12-17 14:26 (before pack)
- `unity/out/cloudpiercer-place-check.txt` 12-17 15:10 (before pack)
- `unity/out/cloudpiercer-road-check.txt` 12-17 15:11 (before pack)
- `unity/out/cloudpiercer-way-check.txt` 12-17 15:09 (before pack)
- `unity/out/cloudpiercer-village-check.txt` 12-17 15:09 (before pack)
- `unity/out/cloudpiercer-camera-check.txt` 12-17 15:11 (before pack)
- `unity/out/cloudpiercer-place-ways.txt` 12-17 14:21 (before pack)
- `unity/out/cloudpiercer-road-ways.txt` 12-17 14:26 (before pack)
- plan `Assets/World/Regions/cloudpiercer.json` 12-17 13:36 (before pack)
- in-game kept-place check: `batch-...-sites-cloudpiercer/savecheck-sites.txt` 12-17 15:49: "cloudpiercer: 0 wrong of 61"

Held by: no sect. Neighbours (src/data/map.ts): frostpeak, kunlun, leviathanCoast. Tiles: 149 (mortal-world-report.txt).

## Settlements
- town of arrival: Cloudsaddle at [8480, 2915] (plan `town`)
- Cloudsaddle, kind `merchant`, at [8480, 2915], radius 104; levelled to 110 m, from 110 m in the rough world, eased over 80 m; people (village-check) 110
- Pinegate, kind `hunter`, at [6690, 2640], radius 50; levelled to 110 m, from 113 m in the rough world, eased over 70 m; people (village-check) 38
- Saddlefields, kind `farming`, at [8520, 2640], radius 62; levelled to 110 m, from 114 m in the rough world, eased over 70 m; people (village-check) 54
- Starsilver Rest, kind `mining`, at [7740, 2790], radius 46; levelled to 110 m, from 110 m in the rough world, eased over 70 m; people (village-check) 36
- Seaward, kind `hunter`, at [9470, 2130], radius 44; levelled to 84 m, from 101 m in the rough world, eased over 80 m; people (village-check) 40
- report: "Pinegate: strung along its road (36 m from the middle), a back street on the higher side"
- report: "Saddlefields: strung along its road (65 m from the middle), a back street on the higher side"
- report: "Seaward: strung along its road (80 m from the middle), a back street on the higher side"
- report: "Cloudsaddle: a shrine at its heart"
- report: "Starsilver Rest: a shrine at its heart"
- report: "in all: 184 footprints, 0 pieces of city wall and towers"
- report: "villages and farms: 92 fenced yards, 59 fields and orchards, 20 farmsteads, 1 hillside of rice terraces"
- insides: Cloudsaddle: 85 of 85 buildings can be gone into | farms, roads and gate suburbs: 19 of 19 buildings can be gone into | Pinegate: 14 of 17 buildings can be gone into; scenery: countryStore 3 | Saddlefields: 21 of 25 buildings can be gone into; scenery: countryStore 4 | Seaward: 12 of 15 buildings can be gone into; scenery: countryStore 3 | Starsilver Rest: 14 of 15 buildings can be gone into; scenery: countryStore 1 | the sect: 0 of 0 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 0 of 0 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: The Foot of the Long Stair (stairFoot) at 8466 E, 3040 N, 110 m
- landmark: The Cloud-Sea Pine (cloudSeaPine) at 8849 E, 3267 N, 266 m
- landmark: The Upstruck Stone (upstruckStone) at 9031 E, 3050 N, 111 m
- secret: The pilgrims’ cairn (peakCairn) at 7815 E, 2365 N, 118 m, 292 m from a road
- secret: A climber without the stair (peakBones) at 8926 E, 1598 N, 8 m, 716 m from a road
- secret: The monks’ jar (peakUrn) at 8462 E, 3044 N, 110 m
- hidden: The Well Into the Sky (hpSkyWell) at 8942 E, 3181 N, 258 m
- lone-place models (20, report "The lone places:"): the Hall Above the Cloud, the monks' west hall, the monks' east hall, the pagoda of the west pillars, the pavilion between the bridges, the pavilion on the first pillar, the Cloud-Sea Pine, the Well Into the Sky, the Foot of the Long Stair, the last landing below the summit, the Upstruck Stone, the hermit's hut over the drop, the cloud-watching pavilion, the pavilion over the east cloud, a pagoda nobody has a bridge to, a pagoda nobody has a bridge to, a pagoda nobody has a bridge to, a pagoda nobody has a bridge to, a pagoda nobody has a bridge to, a pagoda nobody has a bridge to

## Terror, hunting grounds, king
- lair: The Stair-Breaker (terror_cloudpiercer) at 8461 E, 3197 N, 230 m
- hunt: The Cloud-Sea Ledges (cloudLedges) at 9009 E, 2766 N, 110 m, 182 m from a road
- hunt: The Long Stair (longStair) at 8579 E, 3021 N, 110 m, 142 m from a road
- king: the king's clearing on The Long Stair (longStairKing) at 8686 E, 3024 N, 110 m, 302 m from a road
- plan hunts: cloudLedges, longStair

## Caves and mines
- report: "the mine: 7787 E, 2836 N"
- report: "cavernMine lies behind the Starsilver mine, 181 m down"

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): none checked

## Activities (kept places)
- report: "The kept places: 4 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 10 meeting, 10 ore, 5 seat, 3 secret, 8 shelter, 10 wood; high land is over 117 m, hill land over 110 m (found in 13 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 5, bench 0, fish 0, land 3, herb 4, ore 10, wood 10, meeting 10, shelter 8; reserved in all 61
- herb: Thousand-Year Snow Lotus, Starlight Dew Grass, Thunderstruck Wood Bark, Cloudsea Lingzhi
- ore: Thunder Crystal x6, Starsilver Ore, Moonsilver, Eternal Frost Iron, Cloudsea Silver
- wood: Frost Pine x6, Heaven-Reaching Pine, Lightning-Struck Jujube, Moon Laurel, Cloudsea Pine Heartwood
- seat (5): the seat at the edge of the cloud (8852 E, 3094 N, 168 m off road); the seat under the Long Stair (8207 E, 2845 N, 42 m off road); the seat in the mountain pines (7094 E, 2924 N, 174 m off road); the seat where the road goes down (8371 E, 2582 N, 70 m off road); the seat that sees the sea (9393 E, 2018 N, 92 m off road)
- land (3): the plot below the stair (8425 E, 2744 N, 22 m off road); the plot at Saddlefields (8402 E, 2661 N, 36 m off road); the plot by Pinegate (6649 E, 2729 N, 52 m off road)
- workbench (outdoor `bench` sites): 0
- report: "no room for a rain shelter (shelter_cloudpiercer_8): 0 places would do, 0 tried for a way there"

## Roads, borders, bridges
- report: "Borders: 3 roads run on into their neighbours' own"
- report: "Roads: 19 (8.1 km), 0 bridges"
- report: "rain shelters: 8; out on the roads a roof is 50 m away on the whole, 179 m at the most, over 250 m along 0% of them"
- report: "Borders: 33 tile edges brought to their neighbours' ground, 10.4 ha moved, the most by 38 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 26.9% of the square"
- report: "Steepest-rising tile: T-29_-8, 551 m from its lowest to its highest point"
- main roads (name, length, steepest): the Frostpeak road 2734m 17%; the Kunlun road 1514m 17%; the road down to the sea 1966m 17%; the road to the Long Stair 118m 7%
- report: "a gate over the Frostpeak road at 6501 E, 2672 N"
- report: "a gate over the Frostpeak road at 7601 E, 2820 N"
- report: "a gate over the Kunlun road at 8425 E, 2500 N"
- report: "a gate over the road down to the sea at 9103 E, 2332 N"
- report: "a gate over the road to the Long Stair at 8488 E, 2929 N"
- plan gate: road `frost` at [6500, 2688] model `cloudGate`
- plan gate: road `frost` at [7600, 2826] model `cloudGate`
- plan gate: road `kunlun` at [8440, 2500] model `cloudGate`
- plan gate: road `sea` at [9120, 2340] model `cloudGate`
- plan gate: road `stairRoad` at [8482, 3000] model `cloudGate`
- walk `cloudpiercer-kunlun-kunlun`: clear both ways (`chain2-after.txt`)
- walk `cloudpiercer-town`: clear both ways (`chain2-after.txt`)
- walk `cloudpiercer-leviathanCoast-sea`: clear both ways (`chain2-after.txt`)

## People
- report: "The villages' people: 317 (91 in the fields, 98 at work in the yards, 11 at the stalls, 0 at the gates, 80 neighbours and children, 37 walking the roads)"
- report: "homes: 341 people with a door of their own among 133 (32 more sit too high over the street), on average 37 m away, at most 131 m; 42 with no way home (they leave out of sight; found by each look: 320, 336, 341); 11 taken out of corners nobody could have walked into; 65 steps round things in the way, 7 with no room to"
- report: "People: 80 in Cloudrest (15 keepers and customers, 0 at doors, 0 guards, 18 on benches, 22 at the tea seller's and the herb trays, 3 at wells, beds and goods, 0 talking, 22 children, 0 walking the streets, 0 guards on patrol, 0 going round the stalls, 0 on the road to the sect)"
- village-check Cloudsaddle: 110 people, 0 walk into something, 0 >30 cm off ground (worst 0.09 m), 0 no way home; 0/32 country houses blocked; camera 15 of 2976 looks blocked (0.5%)
- village-check Pinegate: 38 people, 0 walk into something, 0 >30 cm off ground (worst 0.12 m), 0 no way home; 0/13 country houses blocked; camera 2 of 824 looks blocked (0.2%)
- village-check Saddlefields: 54 people, 0 walk into something, 0 >30 cm off ground (worst 0.10 m), 0 no way home; 0/21 country houses blocked; camera 2 of 888 looks blocked (0.2%)
- village-check Starsilver Rest: 36 people, 0 walk into something, 0 >30 cm off ground (worst 0.08 m), 0 no way home; 0/14 country houses blocked; camera 0 of 456 looks blocked (0.0%)
- village-check Seaward: 40 people, 0 walk into something, 0 >30 cm off ground (worst 0.08 m), 0 no way home; 0/12 country houses blocked; camera 1 of 568 looks blocked (0.2%)
- way-check: "Walks: 430 of 386 people past 132 things; 4 people's walks touch one."

## Outstanding problems recorded
- place-check: "Lone places: 130 ways walked, 2 cut short"
- place-check: "STUCK  the path to the pavilion over the east cloud, there: can go no further, 0.7 m short of the next point (Kit buildings: COL_8), at 9174.2 E, 2747.5 N, 49.5 m"
- place-check: "STUCK  the path to the pavilion over the east cloud, back: can go no further, 1.0 m short of the next point (Kit buildings: COL_9), at 9173.9 E, 2748.9 N, 49.3 m"
- road-check: "Roads: 78 ways walked, 1 cut short"
- road-check: "STUCK  the trail from Starsilver Rest to its lookout from 7758 E, 2822 N, there: can go no further, 0.7 m short of the next point (Kit buildings: COL_0), at 7779.2 E, 2839.7 N, 110.3 m"
- way-check: 4 people's walks touch a prop (goodsBarrels x4); first: "person 172 (porter, Lift) home: goodsBarrels at (-8408.3, 110.0, -2906.7), middle of the body 0.21 m from it at (-8408.1, 110.5, -2907.6), way of 18"
- camera-check: "Camera: 1039 places, 8312 looks, 520 shapes. Blocked before 66 (0.8%), now 1 (0.0%). Nearer than 1.2 m 0.1%, on average 5.3 m back of 5.5."
- report (steep path > 25%): "the path to the pavilion over the east cloud, from 8986 E, 2487 N: 742 m, steepest 28%, 0 bridges, 3 of its points under a building"
- report: "The Foot of the Long Stair is come to from 4.0 m off, 90 degrees round: there is no room nearer"
- report: "The Upstruck Stone is come to from 7.0 m off, 90 degrees round: there is no room nearer"
- report: "The Stair-Breaker is come to from 6.0 m off, 90 degrees round: there is no room nearer"

## Assessment (from the code and reports)
- The "42 with no way home" on the report's `homes:` line are almost certainly the phantom "Cloudrest" townsfolk this land does not have: with no city in the plan, `NoCity()` (Editor/FoothillsCity.cs 97-101) parks the market square at 1,000,000 m, and `MarketDress()` (FoothillsMarket.cs 111-121) and the square's benches (StreetTrees, FoothillsGarden.cs 322-340) are still placed round it; `Seated`/`TeaCompany`/`Working` (FoothillsPeople.cs 276-332) then stand people there. `People:` line: 18 on benches + 22 at the tea seller's + 3 at wells = 43. Nobody can walk 1,000 km to a door, they are neither InCity nor InCountry so `Leave()` keeps them, and they ship in the Crowd with an empty `home`. They are never drawn (Crowd shows people within 70 m). Every settlement in village-check shows 0 with no way home. See NPC-ROUTES-AUDIT.md. (one found a door).
- 26.9% unclimbable, 0 bridges, 3 border roads. "the path to the pavilion over the east cloud ... 742 m, steepest 28%, 0 bridges, 3 of its points under a building" and the place-check is stuck on it both ways at a kit building.
- Starsilver Rest lookout trail blocked at a kit building (one way).
- The mine is the deepest cavern of the mainland after Frostpeak and Kunlun ("181 m down").
- Only 4 herb spots and no fishing bank at all.

Status: Reviewed (from reports and plans only; not seen in game)

## Rebuilt 2026-12-18 night (priorities 9 and 10)
Status: **Tested** by the builder's report, Unity's checks and the game's kept-place and border walks (pack: 23:22). Nobody was watched going home.
- People with no way home: 42 -> 1. The 41 gone were the tea-house company and street-bench sitters of a city this land does not have, kept at a point off the map (`e9f0e770`).
- Unity: ways 130, 2 cut short (as before); roads 78, 0 cut short (was 1). Game: kept places 0 wrong of 61. One townswoman crouched at 6614 E, 2637 N is shut in.

## The last round (2026-12-23, run n16a)
Built 2026-12-23, in the pack of 01:46, pushed, not deployed. Unity and game checks: `TEST-RESULTS.md`, top. Pictures seen by me and, blind, by a sub-agent: no broken place.
- The stairs, the hermitage and the terrace house are right. The step after the Stair-Breaker: see "The four steps" in `TEST-RESULTS.md`.
- Three rain shelters fewer than before are meant: 58 kept places.
- Open: the terrace foot squeezes past a farmhouse corner (8488 E, 2557 N); a fir stands in the view of the sky hall; 5 shelters found no room; the climber's bones wait for the owner.

## Where it stands, 29 December 2026

Short paths: O/ = `unity/out/overhaul/` (main folder), T/ = `unity/out/` in the `world-save` tree. "Tour" means `places-tour.txt`: the check sets a test cultivator down at a place and runs its activities. It proves neither a walk there nor how it looks.

**What changed since the last section above:**
- 18 new places got people and 89 activities (1a5bef5b); 27 entries improved (77b9b22b); daily work told differently (5061d725). Drafts.
- Banks of cloud between the needles were read (3428f2c2).
- Built with its new places, everything of today kept (8cc33a1e); judged line by line (2ab3aeb9).
- The 28 Dec plan (prep/d2/cloudpiercer.md): benches and roofs on the Long Stair, hanging temple, monastery under the cloud, alighting stones, fallen stone and pines.
- Its sea view was closed by the first pack, with four other rows (19cb8621).
- No land patch was needed (land-README.md). Falling water lost its slanted bands (ee8d74ca, 29 Dec).

**Today's numbers** (T/cloudpiercer-report.txt, written this morning; it may be of the build being made now): 194 houses on town and country paths. 340 village people; 475 have a door, none without a way home, 10 taken out. Placed: the Well Into the Sky and 3 secrets. No line on roads cut short.

**Seen in the game** (checks and pictures; no motion or sound judged):
- Towns, stair, foot, stone, pillars and cloud are pictured (L2691-L2731; O/b3b/views-cloudpiercer/, O/f1/sites/).
- Listed stories pass (F237, L2764, L2765; O/f1/qi-cloudpiercer.txt.log). The Stair-Breaker falls once (L2702; O/f1/keep.txt.log).
- Mist among the needles at dawn (L2729; O/e1/lastlands/). A high door is reached at dusk (L1158; O/f3-play/dusk.txt.log).
- Tour in World-e2: all pass, 126, with 44 to look at (T/e2/play-cloudpiercer-10/places-tour.txt).
- Starsilver mine and the Leopard's Three Doors pass underground (T/e2/under.log).
- Stair rests, hanging temple and monastery: in the built plan by the report only; no picture seen by me.
- Anything built only in the 29 December packs: World-e3 is being built and nobody has seen it.

**Still open** (best first; ledger/OPEN-BY-WHAT-CLOSES.md says what closes each group):
- L2744.1 L2744.2 L2744.3 L2742 F244: rests and roofs on the Long Stair
- L2734 L2756: hanging temple and monastery under cloud
- L2715 L2758 L2714 L2713 L1274: landing stones, fallen rock, the hall seen
- L2744.4 L2744.5 F244.2: names on the stair stones, owner's words
- L2738 L2733 L2718: falls into cloud, hermitages, the mountain's drama
- F248 F248.2 F249 L2766 L2769: jar, offering, why the guard stands
- L2754 L2760 L3787 L4186: under the peak, floating island, cliff village
- F242.4 F244.1 F248.1 L3581 L2927: new places answer part; flight-only sights
- L1151.4 L5580 L4456: close homes on paper; dim house walls
- L0082 L3690 L3993: owner's play, ear; this file

**Work order:**
1. Pictures of the stair rests, temple, monastery and six stones (L2744.1-3, L2734, L2756, L2758). Look.
2. Close L1151.4 from today's report. Paper.
3. The guard's reason and the hermit's offering (L2766, L2769). Code; owner reads.
4. Names on the stones (L2744.4, L2744.5). Owner, then a pack.
5. Island over the Upstruck Stone or a cliff village (L2760, L4186). Owner's yes, kit, land build.
