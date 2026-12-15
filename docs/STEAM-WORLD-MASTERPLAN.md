# The Steam Mortal World: masterplan

Approved by the owner on 2026-12-11, with the owner's adjustments folded in. Steam (Unity) only: the
website's walk stays exactly as it is. The references are the owner's pictures in `art/steam-world/`:
`00 Mortal World.png` for the whole world and one picture per region (`01` to `16`). The Azure
Foothills is built first and is the quality bar every later region must meet.

## 1. Scale

- **16 m of ground per step of the world map**, whose width is 1,000 steps. The Mortal World is about
  16 × 10.7 km, about a quarter of it sea. One continuous ground on one grid of 256 m tiles;
  each region is an area traced from the map, not a square.
- The origin is Cloudrest's central plaza, the Foothills' pin. Coordinates are metres, x east and
  z south, as the rest of the Steam world (Unity x = -x).
- Travel, at today's speeds (walk 2.4 m/s, run 6.2 m/s, riding 1.8 × a run, sword flight 30 m/s at
  first and faster with cultivation):

| Trip | Walk | Run | Ride | Fly |
| --- | --- | --- | --- | --- |
| 2 km | 13 min 53 s | 5 min 23 s | 2 min 59 s | 1 min 7 s |
| Across the Foothills, 2.56 km | 17 min 47 s | 6 min 53 s | 3 min 49 s | 1 min 25 s |
| The world west to east, 16 km | 1 h 51 min | 43 min | 24 min | 8 min 53 s |

  The measured distances along the roads are in the world report (`unity/out/world-map-report.txt`)
  once the rough world is built, and are reviewed before detailed building starts.

## 2. Foundations

1. **Borders.** Everything that crosses a border is defined once in the world data and both regions
   build to it: a road crossing (point, height, width), a river crossing (point, water level), and
   ranges that span two regions belong to the world. A 128 m wild strip along each border is the
   default, not a rule: border villages, checkpoints, inns and trading posts may stand in it where
   they fit.
2. **Realm restrictions** (open, decided before borders are final). Players can fly, so a guard post
   on a road is not enough. Proposal: a region whose website `realmReq` the player has not reached is
   ringed by a wall of hostile qi at its border (pressure, then damage, then a push back to the last
   safe place), the same on foot, mounted or flying; roads show a guard post and a warning before it.
3. **Streaming.** Each 256 m tile holds its own ground, buildings and plants. Full detail within
   about 770 m is a test target, not a promise: dense cities may need a smaller ring on the 780M.
   Beyond it, a coarse ground for the whole world and one stand-in per district and sect are always
   shown. A tile must load in under about 4 s; in flight the game loads further ahead in the
   direction of travel.
4. **Building standard.** 0.5 m grid, bays about 3.6 m; storey 3.2 m (houses), 4 m and up (halls);
   doors 1.1 × 2.3 m single, 2.2 × 3 m double; steps 16 cm rise, 32 cm tread; ramps no steeper than
   1 in 6; railings 1 m; ceilings at least 2.6 m; alleys at least 2 m; bridges 2.5 m on foot, 4 m for
   carts. A test tile with the player, a townsperson and a mount proves doors, stairs and the camera.
5. **Interiors.** Unique rooms where you do something (auction, restaurant, teahouse, Teleportation
   Hall, working sect halls, the abode); shared room types for the rest (one- and two-room house,
   inn common room, shop, workshop, tower stair, temple hall) dressed from the furniture models;
   closed doors otherwise. About 25% enterable at first, with room to raise it. Buildings open with no
   loading; mines, caves and secret realms load as places of their own behind a short fade.
6. **Navigation.** Walking as today's walker (0.3 m steps, slopes to 40°, wading at half speed).
   Mounts on roads and open ground; dismount at stairs and doors. Flight ceiling about 120 m above
   the ground; the city and the sect's upper peaks closed to flight, with landing spots, and
   higher-ranking disciples may earn leave to fly within the sect. Walking maps per tile for four
   sizes (person, cart, small beast, large beast), linked across stairs and bridges. Fast-travel
   arrival spots kept clear.
7. **Gameplay spaces.** Reserved as tagged areas before towns are laid out: the website's Foothills
   places (7 exploring spots, 2 hunting grounds, 1 hidden place, 1 terror), boss arenas, dungeon
   entrances, gathering spots by land, roadside encounters, secrets. Anything Steam-only that gives
   rewards goes through the shared engine, so it stays fair with the website (see the Steam plan's
   DLC fairness). What fills each space is decided with the owner.
8. **Performance.** Floor machine: the 780M at 1600 × 900, **60 fps minimum (16.7 ms), 90 fps
   preferred (11.1 ms)**; the RX 9060 XT shows the top end. No frame over 50 ms while tiles load.
   Starting budgets, to be proven on real hardware: about 2,000 draw calls and 3 million triangles on
   screen; up to 8,000 triangles a house, 30,000 a landmark, 60,000 a great sect hall; one shared
   2048 texture per building kit; about 50,000 plants on screen, trees flat beyond 250 m; one sun, up
   to 8 real lights near you, shadows to about 120 m; ground to about 4 km, building stand-ins to
   2 km, the sect always; the world's memory under 2 GB.
9. **Living world** (reserved now, built later). Day and night, weather and seasons read from the
   shared engine, so both editions agree; plants that change with the season.
10. **People.** Homes, workplaces, gathering places and the routes between them reserved for future
    schedules.
11. **Room to grow.** Space left for more settlements, sects, player-owned land and places not yet
    found.

## 3. The Azure Foothills

A 2.56 km square, 10 × 10 tiles: 1,280 m east and west of the plaza, 1,536 m north and 1,024 m
south. Positions below are metres east and north of the plaza.

| Place | Where | Height | Buildings |
| --- | --- | --- | --- |
| Cloudrest City, walled | walls about 540 × 460 m round the plaza | 8 m at the south gate, 20 m in the north | about 227 |
| Azure Cloud Sword Sect | gate (620, 640), summit (920, 1220) | 45 to 235 m | about 132 |
| Riverside town | (-540, -220), the Willowmere crossing | 5 m | about 42 |
| Merchant town (the Red Dust waystation grown) | (640, -40) | 6 m | about 38 |
| Farming village | (-20, -640) | 4 m | about 22 |
| Hunter village | (-760, 640), Soul Valley road, by the spire forest | 70 m | about 19 |
| Mountain village | (470, 520), foot of the sect road | 30 m | about 20 |
| Mining hamlet | (1060, 320), under the eastern crags | 35 m | about 12 |
| Countryside | scattered | | about 32 |
| **Total** | | | **about 544** |

- **Road exits**, from the world map: Red Dust east-southeast (low on the east side), Willowmere
  west-southwest, Soul Valley the north-west corner, Blackwind the south side west of the middle,
  Frostpeak north over the pass then north-east, about 250 m east of the city, clear of the sect.
  Kunlun is a far skyline with no road (the website has none).
- **Kept from layers 1 to 3:** the river (pushed about 200 m west), its bridges (found by the
  builder), the fisher's hut (into the riverside town), the waystation (core of the merchant town,
  tea errand kept), the farmhouse, scarecrow and beehives (centre of the farming village), the pass
  shrine (up at the new pass).
- **The website's 22 named places keep their names:** market, auction, restaurant, teahouse and
  Teleportation Array in the city; Twin Falls flank the sect's grand stair; the Cliff Stair, First
  Patriarch's Pine, Sword Courtyard, Sword-Testing Stone and Pine on the Knoll on the sect mountain;
  the Cloud-Washing Steps become the stair to an abandoned sect on a north-west spur; the Lower
  Terraces and three terrace farmhouses at the farming village's rice terraces; Moonshadow Ridge
  between the city and the riverside town; the five road ends at the border waystones.
- **Terrain:** the Frostpeak range along the north (250 to 400 m, snow above 230 m, pass about 140 m);
  the sect massif of seven peaks with ravines, sheer faces as rock models over the ground; the
  eastern crags over the mining hamlet; the Soul Valley spire forest in the north-west; countryside
  0 to 60 m, hills 60 to 120 m, ridge noise and an erosion pass instead of cones; the Azure River,
  Cloud Stream (sect falls to the south wetlands), the wetlands along the south edge toward
  Blackwind, Jade Mirror Lake in a hidden valley, a sect tarn, about six falls.
- **The sect**, climbing: entrance (40-60 m, 10 buildings), grand stair between Twin Falls, outer sect
  (70-100 m, 40), inner sect (110-150 m, 26), Alchemy, Beast, Sword, Artifact and Trial peaks
  (130-180 m, 32), Supreme Peak (200-250 m, 14), about 10 gatehouses and cliff pavilions between.
  Grey tile below, green glaze in the inner sect, gold glaze on white stone at the summit.
- **The city's districts:** government north-middle on the highest ground (8), noble estates
  north-east by Cloud Stream (16), cultivation north-west with the arena (12), merchant round the
  plaza and down the south avenue (22), crafting south-west by the west gate (18), hospitality along
  the east-west avenue (14), travel and defence (19), ordinary homes through every quarter (118).
  Homes and estates are 61%.
- **Roads:** imperial 8 m (Red Dust, Willowmere), avenues 10 m, town streets 5-6 m, country roads 4 m
  (Blackwind, Soul Valley), mountain roads 4-5 m with switchbacks (Frostpeak, the sect), ceremonial
  stairs 6-10 m, lanes and trails 1-3 m; roads between the towns so nobody must cross the city.
  Limits: 1 in 12 imperial, 1 in 8 country, 1 in 6 mountain.
- **World features:** caves behind Twin Falls and the lake's outlet fall; the abandoned sect; caravans
  on the trade roads; hermits in the countryside; beast territories in the wild ground and the
  hunter village's forests; the mine as an underground place; one sealed secret realm (its contents
  wait on the story); bandit camps off the Soul Valley and Blackwind roads; a ferry down the Azure
  River toward Willowmere; the Heaven-Worship Altar and the Pine on the Knoll as sacred places.
- **Models:** about 40 of today's reused, about 75 new in Blender kits (common houses, shops and
  workshops, noble and government halls, city walls, sect halls in three tiers, about 14 landmarks,
  docks, warehouses, retaining walls, stairs, fences). Shared texture sheets per kit.
- **Saves:** no save version change. Named spots resolve to their new places; a free road position
  that now lands in a building snaps to the nearest road, or to the nearest named spot if more than
  50 m off. The website is untouched.

## 4. The other regions

Each gets its own masterplan from its picture when its turn comes. Identities to keep apart from
their neighbours: Red Dust's red eight-sided city with radial streets against Cloudrest's grey walls
and grown streets; the three mountain sects (Azure Cloud's green terraces and falls, Frostpeak's ice
falls and great bell, Cloudpiercer's pillars in a sea of cloud with rope bridges).

| Region | What stands out in its picture |
| --- | --- |
| Valley of Wailing Souls | violet falls into a chasm, a ring of standing stones, an arch-bridge gate |
| Frostpeak Range | the bell temple, ice falls, a frozen-lake town, hot springs |
| Cloudpiercer Peaks | a zigzag stair through the clouds, pillar peaks and rope bridges |
| Willowmere Plains | lake and canals, waterwheels, paddies, reed marsh and boardwalks |
| Red Dust Crossroads | the eight-sided walled city, the road to the fallen god |
| Kunlun Highlands | a plateau of ruined arches and bells, a cliff quarry and mining town, a harbour |
| Leviathan Coast | the skeleton on a black beach, a sea-gate fortress, sea caves |
| Ember Wastes | a black fortress in a lava caldera, kilns, sulphur pools |
| Blackwind Marsh | a stilt-house sect, fish pens, mangroves |
| Battlefield of Fallen Gods | the giant fallen statue, ruined forts, a memorial court |
| The Thousand Isles | a harbour town in a bay with a bell tower, lighthouses, pearl farms |
| Ghostlight Fens | sunken white arches, lantern boardwalks, a stilt village |
| Mirage Sands | an oasis town, a lion-guarded tomb, a buried statue |
| Myriad Venom Jungle | treehouse temples on giant trees, beast pens, poison pools |
| The Southern Wilds | giant banyans, a fortified harbour camp |

## 5. Build order

1. **The whole Mortal World as rough ground:** coast, ranges, plateaus, rivers, every region's
   outline, every border crossing, and a map drawn from the data to compare with the painting, with
   the travel distances. Reviewed before detailed building.
2. **Foundations:** the building standard, the test tile, streaming, a first measurement.
3. **The Foothills' ground at full detail.** The Blender kits start alongside.
4. **Roads, rivers, bridges and passes.**
5. **Building outlines for every settlement, and the reserved gameplay spaces.**
6. **The sect and the city.**
7. **The towns, villages and countryside.**
8. **Forests, plants and details.**
9. **Interiors, people and gameplay.**
10. **Performance testing and fixes** (frame time also measured after steps 2, 3, 6 and 7).
11. **The other 15 regions,** one at a time, against the Foothills' bar.

## 6. Where it stands

- **Step 1, rough world: built 2026-12-11, for the owner's review.** `Assets/World/mortal.json` (traced
  from the painting: coast, 16 lands, the Ember caldera, 14 islands, 2 lakes, 6 rivers, 14 painted
  passes, 4 harbours, the 16 towns) and `Assets/Editor/MortalWorld.cs` (menu Ascendant Dao/World/Build
  rough Mortal World, about 13 s). It writes `unity/out/world-map.png`, `world-map-overlay.png` (over
  the painting), labelled copies of both, `world-map-report.txt` (areas, the 33 roads' lengths,
  steepest stretch, border crossings, times) and a 3D scene `Assets/World/Built/Rough/`. Land 137 km2;
  highest ground 889 m (Frostpeak). Only the Thousand Isles need ferries.
- **Second terrain pass, 2026-12-11** (the owner's review: keep the size, positions and layout; reshape):
  mountains are built from ridgelines and named summits, so each massif stands apart with valleys,
  saddles, ribs and long foothills (Frostpeak 986 m; Bell massif, lake and falls over the town);
  each mountain region has its own form (Frostpeak alpine ridges, Cloudpiercer flat-topped pillars,
  Soul Valley needles, Kunlun a stepped mesa with canyons, the sect seven peaks). The sect's mountain
  group is reserved: Supreme Peak 235 m at (912, 1216), six lesser peaks, four ravines, a tarn, level
  tiers for the entrance (50 m), outer (85), inner (130) and peak tops, Twin Falls by the grand
  stair, and Cloud Stream from its ravine past the city's north-east. Rivers bend, widen downstream,
  sit in valleys with gentle banks, take tributaries (14 rivers and streams), fall (7 falls of 10 m
  or more), and have fords; new lakes at Frostpeak, Jade Mirror and the sect. The Thousand Isles are
  a harbour isle, a lagoon isle, middling isles with karst towers, islet chains and sea stacks.
  Desert, plateau, marsh and volcano blend out over ragged edges; the volcano is uneven, breached to
  the south-south-west, with lava gullies and an ash apron. Roads refuse ground over 40 degrees: none
  of the 33 needs a stair, the steepest is 19 degrees (bridge approaches aside). The Frostpeak road now
  leaves the city north, west of the sect, as section 3 says.
- **Step 2, foundations, for the Foothills: built and measured 2026-12-11.**
  `Assets/Editor/FoothillsBuilder.cs` (menu Ascendant Dao/World/Build the Foothills and the test tile,
  about 40 s) makes the Foothills' square as 100 tiles of 256 m, each its own scene with ground at 1 m
  (the rough world smoothed, with a fine grain; ground 5 to 237 m), and `Foothills.unity`, always
  loaded: a coarse ground for the whole world, the sun, the cultivator and a mount, and the streamer
  (`Scripts/Game/TileStreamer.cs`) that loads tiles within 770 m, nearest first, and further ahead in
  flight. `TestTile.unity` is laid out to the building standard: a house (3.6 m bays, 3.2 m storey,
  1.1 x 2.3 m door), a hall (4 m storey, 2.2 x 3 m door), a stair of 16 by 32 cm, a ramp of 1 in 6,
  1 m railings, a 2 m alley, and bridges of 2.5 and 4 m, with the cultivator, a townsperson and a
  mount (the qiongqi stands in; `Mount.cs`, `NoRide.cs`, `Rig.cs`). Riding is a trot, and 11.16 m/s
  with the run key; doors and stairs set the rider down and refuse a mount in front of them.
  People are 1.8 m here, so a 2.3 m door clears them (the web walk's figures are 2.35 m).
  Measured on the main PC (RX 9060 XT, 1600 x 900, High; `unity/Builds/World`, `-bench testtile`
  and `-bench foothills`): every way through the test tile passed on foot and mounted; the ground
  under the cultivator was in after 8 ms and the 770 m ring (44 tiles) in 0.2 s; over a run and a
  2.5 minute flight at 30 m/s, 124 tile loads, median under 0.01 s, slowest 0.22 s (target 4 s),
  at most 51 tiles in; no frame over 50 ms, worst 10 ms; at most 613 draw calls, 0.8 million
  triangles, 399 MB. This is bare ground: buildings and plants will raise every figure, and the 780M
  has not been measured yet.
- **Step 3, the Foothills' ground at full detail: built and measured 2026-12-11.**
  `Assets/World/Regions/foothills.json` holds the settings; `Assets/Editor/FoothillsGround.cs` makes
  the ground (same menu, about 45 s). The rough shape at 4 m gets ridges worked into the hills, then
  an erosion pass (160,000 rain drops cut gullies of up to 6 m and lay silt in the hollows), then the
  city and towns are levelled and eased into the land, then at 1 m a fine grain, then the water.
  Rivers come from the rough world (`Built/Rough/water.json`, written by `MortalWorld.cs`): each is
  carved to a water level that only falls downstream and sits under its banks, with a bed, banks that
  widen out of a deep cut, and a low lip so the water never spills. Twenty falls of 3 m or more come
  out of it, most on the Twin Falls and Spire Brook. Lakes get rounded, wandering shores; on a slope a
  lake sits on a shelf, cut in above and built up below. Each tile carries its own water surface.
  Nothing changes within 96 m of the square's edge, so it still meets the coarse ground beyond.
  Ground a walker can't climb (over 40 degrees) is down from 8.3% to 4.3% of the square.
  **Heights differ from the table in section 3.** The approved rough world put the plaza at 43 m, not
  8 to 20 m, so the site heights follow the ground and the rivers rather than the table: city 36 m at
  the south gate to 48 m in the north; riverside town 16 m (the Azure River runs at 14 m beside it,
  and through its west side); merchant town 42 m; farming village 27 m (Cloud Stream at 24 m runs
  through it); hunter village 55 m; mountain village 46 m (below the sect gate at 50 m); mining
  hamlet 50 m. Jade Mirror Lake stands at 31 m and the sect tarn at 148 m.
  Measured on the main PC (same build and bench): every way through the test tile passed; the
  Foothills run and flight had 124 tile loads, slowest 0.22 s, no frame over 50 ms (worst 12.5 ms),
  at most 636 draw calls, 0.9 million triangles, 405 MB. The world build is 211 MB.
  Not done in step 3: the ground still has four plain tinted textures (the real ground art waits on
  the owner), and the Blender kits have not started.
- **The layout pass (owner's review of step 3): built and measured 2026-12-11.** The dark lines on
  the ground were the ink outline on low crests: its threshold now rises with distance, so near hills
  stay clean while far silhouettes keep their line (`Assets/Shaders/Ink.shader`; the web's ink is
  unchanged). Rivers got wandering banks, meanders, bends round the town middles, gravel beaches on
  inner bends, seven small islands and a water shader with ripples and depth colour; Jade Mirror Lake
  has a wandering shore and an island. The sect is reshaped: separate towers with cliffs and crags,
  the supreme summit with a spire to 291 m, ravines between the halls, six tiers on the climb.
  Then `Assets/Editor/FoothillsLayout.cs` lays the layout from `foothills.json` ("roads", "layout"):
  14 roads between places, each routed round slopes, water and the city, given an even profile under
  its grade and a level bed (all keep their grade: 8% imperial, 13% country, 17% mountain); the city's
  grid of streets and walls with four gates and towers; each town's own streets; 14 bridges; the grand
  stair marked up the sect. 530 temporary buildings (boxes with pitched roofs, to the building
  standard, each on a levelled pad): Cloudrest 227, Riverside 42, Merchant 38, Farming 22, Hunter 19,
  Mountain village 20, Mining 12, the sect 127 across tiers and peaks, the countryside 23 of the 32
  wanted (the roads run out of room away from the towns). City districts by position (government
  north, nobles north-east, cultivators north-west with the arena left open, merchants round the
  plaza, crafts south-west, inns along the east-west avenue). Build about 55 s.
  Measured on the main PC: test tile all PASS (worst 9.9 ms); Foothills 124 loads, slowest 0.22 s,
  no frame over 50 ms (worst 30 ms while the first ring fills), at most 995 draw calls, 1.05 million
  triangles, 409 MB.
- **The second layout pass (owner's review: "looks like a modern housing development"): built and
  measured 2026-12-12.** `Assets/Editor/FoothillsCity.cs` replaces the city grid. Ring road and five
  main streets; each of the 16 wards has its own lanes that wander (noise along their line) and
  staggered 2 m alleys, spaced by district (noble 96 m, cultivation 72, home 52, craft 40). Shops and
  inns face the main streets in strips 16 m deep; behind them walled courtyard compounds (main house at
  the back, side wings, a gate, walls 2.4 m; nobles two courts and a garden pavilion, walls 3 m), first
  in rows along the lanes, then a fill pass that sets more into the leftover ground, each facing the
  nearest lane, so blocks fill unevenly as a grown city. The government compound (gate, outer hall,
  great hall on a podium, rear hall, walls 5 m), a paved central market (156 stalls in rows, a drum
  tower, the auction house, restaurant and teahouse, shops round all four sides), the arena with a ring
  of halls, the pagoda, the Teleportation Array, barracks, post station and caravan yard. Gatehouses
  over the four gates. Counts: 886 city buildings in 129 walled compounds, 499 pieces of yard wall,
  72 courtyard homes, 10 noble estates, 9 cultivators' halls, 32 workshops, 209 shops, 11 inns.
  Elsewhere: house paths from doors to roads, a trail from each town to a lookout shrine, 32 of 32
  farmsteads in the countryside, river bridges with abutments and piers, gentler levees. Sect: tower
  faces broken into strata ledges; Supreme Hall on a stepped podium with a forecourt, halls facing down
  the climb; four chain sky bridges between terraces with gate pavilions (the Supreme Peak stands too
  high above its neighbours for one, 39-43%, so it keeps its stair). Everything in a tile is merged into
  one mesh per material. Build about 59 s.
  Measured on the main PC (RX 9060 XT): test tile 29 PASS (worst 9.8 ms); Foothills worst 10.8 ms
  (was 30), no frame over 50 ms, at most 772 draw calls (was 995), 0.98 million triangles, 397 MB.
- **The settlement pass from the Watabou references (owner approved all seven): built and measured
  2026-12-12.** `Assets/Editor/FoothillsSettle.cs`; details in `docs/WATABOU-REFERENCES.md`. Gate
  suburbs (103 buildings along the five roads out), a bridge suburb on the Willowmere road (18 and two
  landings), leaning and cross-cutting lanes in the common wards, terraced rows (106) beside courtyard
  homes (38 on the lanes, 17 inside the blocks), 16 named wards each with a landmark, the towns reshaped
  at the same counts (Riverside on its bank with a landing, Mining along its road, the Mountain village
  walled, the Farming village round its bridge), and 11 wall towers. City 898 buildings; 1344 in all.
  Measured on the main PC: test tile 29 PASS; Foothills worst 11.2 ms, no frame over 50 ms, at most
  829 draw calls, 1.22 million triangles, 397 MB.
- **Fixes after the owner's review of the settlement pass, 2026-12-12.** The sect places all 127
  buildings (Supreme Peak 14 of 14, the abandoned sect 5 of 5): after the random tries, a pass combs each
  terrace in a grid with halls a little smaller each round. All seven sky bridges stand: links too steep
  to sag on chains (32-50%) become stair bridges with 16 cm steps and a landing every 20 steps (Supreme
  to Sword 136 m, 363 steps; Supreme to Alchemy 173 m, 425 steps), and Sword to Beast found a clear
  chain line 40-50 m aside (270 m, 6%). The cultivator started on the roof of the plaza's middle building
  and the bench ran at a slant into houses (54 m in 20 s); it now starts on the east-west avenue at
  (12 E, 0 N) facing east and runs down it: 124 m in 20 s. Test tile 29 PASS; Foothills two runs, worst
  98 ms once (one frame) then 13.4 ms, at most 871 draw calls, 1.17 million triangles, 404 MB.
- Still rough: hills inside each region are noise, not shaped from the region's picture; some region
  borders follow land outlines in straight runs; lava, snow and water are tint only.

## 7. Open

- The 780M laptop measurement of `-bench foothills` and `-bench testtile` (copy `unity/Builds/World`).
- A riding pose for the rider (the rider stands on the beast's back), and a real mount model.

- Done 2026-12-15: Jade Mirror Lake's outlet is a shaped waterfall, the country bridges have models, and the
  lone places of section 3 stand (see "The lone places" in `STEAM-BUILDING-KITS.md`). Still to come in the
  square: insides of buildings and caves, monsters, gathering, people to talk to, weather.
- The site heights in section 3 don't match the approved rough ground (see step 3): keep the new
  heights, or lower the rough world round Cloudrest?
- The Frostpeak range isn't inside the square in the approved rough layout, though section 3 puts
  it along the north edge.
- Cloud Stream runs inside the city's east edge (behind the wall, under two street bridges): keep it
  as the noble quarter's stream, or move the wall?
- The distant mountains outside the square are still cones from the rough world.
- The temporary buildings are not batched: draw calls rose from 636 to 995. The Blender kits should
  share materials and be combined per tile.
- Realm restrictions with flight (proposal in 2.2), before borders are final.
- The free Steam release moves later than `docs/STEAM-UNITY-PLAN.md` expects.
- The region pictures in `art/steam-world/` (74 MB) are not committed yet; the other paintings in
  `art/world/` are.
- 2026-12-12, the kit market district: the district round the plaza (-140..140 E, -120..120 N) is drawn from the Blender kits and the web game's whole models: 508 of 510 footprints (FoothillsKits.cs). Stalls stand back to back facing their aisles; roofs in four tiles with higher corners; heights vary a few percent. Streets inside the wall follow their ground. Bench: worst 15.9 ms, 1260 draw calls, 3.63 M triangles, 565 MB.
