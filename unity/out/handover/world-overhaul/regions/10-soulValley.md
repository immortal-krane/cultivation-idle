# 10 Valley of Wailing Souls (`soulValley`)

## Work order (2026-12-19)
Faults, most noticed first. B = builder, R = run-time script. "Rebuild" = needs a land rebuild. Pictures named are from the B8 pack of 12-18 08:12 (before the final pack) unless said.
1. Plumbank is a green farm patch with a hard seam at its edge. Plan/builder (farm tint blend). B. Rebuild yes. Share with 2. Older pictures, recheck in game.
2. The Frostpeak border has a hard snow/grass edge. Generator (biome blend width). B. Rebuild yes. Share with 1 and the same fix in the other lands. Older pictures, recheck in game.
3. The thirteenth stone is a tree-stump prop 5.5 m from the Circle's middle, inside the ring. The lore says a hollow stone OUTSIDE the ring, facing out. `FoothillsSites.Secrets`. B. Rebuild yes. Share with 4. PART FIXED in run s9 (session 9): the stone's stand is now 13 m out from the Circle (ring at 9.6 m), facing out; the Count the Stones end beat comes to it. Still the old stump/crate prop (`secretHollow`), not a hollow stone: needs a Blender prop.
4. The Pool Without a Reflection shows nothing at all. The lore says it shows the sky and stones, not you. Model `stillPool` (soul.py). B. Rebuild yes (or a model swap only, no rebuild if the kit is re-exported). Recheck in game.
5. No wailing anywhere, though three places name it (Weeping Stele, the quiet cairn "where the wailing stops", the valley). `Soundscape.cs:89-92` only has fewer birds here. R. Rebuild no.
6. The Nine Star hall and star-chart terrace are lone models: no rooms, no formation desk. Their elders (xuanJi, linShou, huaMian) do talk. B. Rebuild yes. Large, owner choice.
7. The quiet cairn and the master's kit are the generic cairn and a plain jar. The kit lore says array flags planted in a half-finished pattern. Prop `soul.py`/`gathering.py`. B + owner model. Rebuild yes.
8. Camera at emptyArmoury sits in dead branches (a view point, not a world fault). Views file. R. Rebuild no. Older pictures, recheck in game.
9. 20.3% of the square is over 40 degrees. The path to the Circle's west pavilion is 130 m, steepest 28%. Four kept places are come to from 7.5 to 16.5 m off (Circle 16.5, Pool 8.0, Magistrate 7.5, thirteenth stone 12.0). B. Rebuild yes. From the 12-18 05:46 report: recheck in game.
10. Rain shelters: 12 in the land, a roof 377 m away at the worst on the roads. B. Rebuild yes. From the old report.
11. An old man crouches into a water vat (-2365 E, 806 N) and a guard into a woodpile (-1570 E, 1160 N); 5 walks touch barrels/sacks. B. Rebuild yes. From 06:16 checks, recheck in game.
12. A fishing bank (`fish_soulValley_3`) had no room and was dropped. Only 3 fish are kept. B. Rebuild yes. Share with 3.
Fixed (do not list as open): 33 people with no way home (`e9f0e770`, now 0). Seven places with nowhere to stand (`75fd635a`, none of them here). Kept places 0 wrong of 71.

At standard
- Lantern Rest reads as a valley town: lavender ground, karst, no grid of copies, a shrine at its heart you can sit by.
- The Circle: twelve leaning stones with names carved inside, a thirteenth hollow stone standing outside it and facing away; you can walk to the middle.
- The Pool shows the sky and the stones round it, and not the player. The Weeping Stele runs wet and the wailing grows as you come close.
- The Stone of the Last Word is a stone with room left on it, found on the slope the mourners do not climb.
- The Weeping Magistrate's yamen is a place you feel before you see it, with the Hall of Empty Armour near.

Suggested order
- Rebuild A (one Soul Valley rebuild): 1, 2, 3, 4, 7, 9, 10, 11, 12. All builder or plan.
- No rebuild: 5 (sound), 8 (views), and the story scripts in the quest draft.
- Owner decision first: 6.

Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/soulValley-report.txt` 12-18 05:46 (before pack)
- `unity/out/soulValley-place-check.txt` 12-18 06:18 (before pack)
- `unity/out/soulValley-road-check.txt` 12-18 06:19 (before pack)
- `unity/out/soulValley-way-check.txt` 12-18 06:16 (before pack)
- `unity/out/soulValley-village-check.txt` 12-18 06:16 (before pack)
- `unity/out/soulValley-camera-check.txt` 12-18 06:19 (before pack)
- `unity/out/soulValley-place-ways.txt` 12-18 05:39 (before pack)
- `unity/out/soulValley-road-ways.txt` 12-18 05:46 (before pack)
- plan `Assets/World/Regions/soulValley.json` 12-18 05:02 (before pack)
- in-game kept-place check: `batch-...-sites-soulValley/savecheck-sites.txt` 12-18 07:04: "soulValley: 0 wrong of 71"

Held by: Nine Star Formation Pavilion (nineStar). Neighbours (src/data/map.ts): willowmere, azureFoothills, frostpeak. Tiles: 190 (mortal-world-report.txt).

## Settlements
- town of arrival: Lantern Rest at [-2608, 1960] (plan `town`)
- Lantern Rest, kind `merchant`, at [-2608, 1960], radius 110; levelled to 56 m, from 55 m in the rough world, eased over 90 m; people (village-check) 114
- Gorgehead, kind `mining`, at [-1640, 2190], radius 55; levelled to 58 m, from 77 m in the rough world, eased over 70 m; people (village-check) 38
- Plumbank, kind `farming`, at [-2390, 800], radius 62; levelled to 12 m, from 8 m in the rough world, eased over 90 m; people (village-check) 50
- Lampfold, kind `hunter`, at [-1560, 1170], radius 52; levelled to 42 m, from 32 m in the rough world, eased over 80 m; people (village-check) 43
- report: "Gorgehead: strung along its road (3 m from the middle), a back street on the higher side"
- report: "Plumbank: strung along its road (13 m from the middle), a back street on the higher side"
- report: "Lantern Rest: a shrine at its heart"
- report: "Lampfold: a shrine at its heart"
- report: "in all: 162 footprints, 0 pieces of city wall and towers"
- report: "villages and farms: 86 fenced yards, 57 fields and orchards, 15 farmsteads, 1 hillside of rice terraces"
- insides: farms, roads and gate suburbs: 13 of 13 buildings can be gone into | Gorgehead: 14 of 15 buildings can be gone into; scenery: countryStore 1 | Lampfold: 12 of 15 buildings can be gone into; scenery: countryStore 3 | Lantern Rest: 97 of 97 buildings can be gone into | Plumbank: 20 of 24 buildings can be gone into; scenery: countryStore 4 | the sect: 0 of 0 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 0 of 0 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: The Circle That Faces Inward (inwardCircle) at -2788 E, 2185 N, 65 m
- landmark: The Pool Without a Reflection (reflectionlessPool) at -2984 E, 1784 N, 59 m
- landmark: The Weeping Stele (weepingStele) at -2513 E, 2252 N, 62 m
- secret: The thirteenth stone (soulStones) at -2790 E, 2180 N, 65 m
- secret: The quiet cairn (soulCairn) at -330 E, 2501 N, 97 m, 210 m from a road
- secret: A formation master’s kit (soulUrn) at -1986 E, 3109 N, 60 m, 244 m from a road
- hidden: The Stone of the Last Word (hpLastWord) at -1107 E, 1962 N, 59 m
- lone-place models (12, report "The lone places:"): the Circle That Faces Inward, the Pool Without a Reflection, the Weeping Stele, the Stone of the Last Word, the ruined yamen, the Hall of Empty Armour, the pavilion over the gorge, the Circle's east pavilion, the Circle's west pavilion, the Nine Star Formation Pavilion, the Nine Star star-chart terrace, the Nine Star hall

## Terror, hunting grounds, king
- lair: The Weeping Magistrate (terror_soulValley) at -3150 E, 2150 N, 59 m
- hunt: The Weeping Hollow (weepingHollow) at -2491 E, 2677 N, 58 m, 74 m from a road
- hunt: The Hall of Empty Armour (emptyArmoury) at -1036 E, 2596 N, 57 m, 120 m from a road
- king: the king's clearing on The Hall of Empty Armour (emptyArmouryKing) at -1014 E, 2657 N, 58 m, 176 m from a road
- plan hunts: weepingHollow, emptyArmoury

## Caves and mines
- report: "the mine: -1520 E, 2246 N"
- report: "cavernMine lies behind the Gorgehead jade workings, 88 m down"

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): shenYue, gengWuyou; Nine Star: xuanJi (head), linShou, huaMian (new hall)

## Activities (kept places)
- report: "The kept places: 3 fish, 9 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 13 meeting, 10 ore, 5 seat, 3 secret, 12 shelter, 5 wood; high land is over 61 m, hill land over 58 m (found in 15 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 5, bench 0, fish 3, land 3, herb 9, ore 10, wood 5, meeting 13, shelter 12; reserved in all 71
- herb: Soul-Calming Orchid x6, Earth Marrow Root, Moonshadow Grass, Bodhi Enlightenment Leaf
- ore: Spirit Jade x6, Earth Marrow Crystal, Minor Spirit Vein, Primordial Earth Crystal, Chaos Crystal
- wood: Cloud Pine, Ghost Willow, Soul-Nurturing Wood, Jianmu Branch, Immortal Bodhi Wood
- seat (5): the seat over the gorge (-2022 E, 2083 N, 48 m off road); the seat that faces the Circle (-2771 E, 2199 N, 36 m off road); the seat among the plum trees (-2392 E, 278 N, 194 m off road); the seat on the violet bank (-2424 E, 516 N, 230 m off road); the seat under the needles (-1143 E, 2172 N, 76 m off road)
- fish (3): the bank under the falls (-2287 E, 682 N, 28 m off road); the violet bank (-2204 E, 1040 N, 166 m off road); the plum bank (-2397 E, 473 N, 154 m off road)
- land (3): the plot by Plumbank (-2203 E, 767 N, 122 m off road); the plot under the needles (-2899 E, 1779 N, 74 m off road); the plot on the quiet side (-1081 E, 2301 N, 54 m off road)
- workbench (outdoor `bench` sites): 0
- report: "no room for the long bank (fish_soulValley_3): 0 places would do, 0 tried for a way there"

## Roads, borders, bridges
- report: "Borders: 3 roads run on into their neighbours' own"
- report: "Roads: 18 (10.6 km), 3 bridges"
- report: "rain shelters: 12; out on the roads a roof is 67 m away on the whole, 377 m at the most, over 250 m along 1% of them"
- report: "Borders: 31 tile edges brought to their neighbours' ground, 13.9 ha moved, the most by 112 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 20.3% of the square"
- report: "Steepest-rising tile: T2_-13, 309 m from its lowest to its highest point"
- main roads (name, length, steepest): the Willowmere road 1984m 13%; the Azure Foothills road 1932m 13%; the Frostpeak road 2690m 17%; the way to the Circle 200m 22%; the needle road 2032m 22%
- report: "a gate over the Frostpeak road at -1880 E, 2159 N"
- report: "a gate over the Willowmere road at -2358 E, 1149 N"
- report: "a gate over the Azure Foothills road at -1776 E, 1491 N"
- plan gate: road `frostpeak` at [-1850, 2172] model `soulGate`
- plan gate: road `willowmere` at [-2330, 1180] model `soulGate`
- plan gate: road `azure` at [-1800, 1330] model `soulGate`
- walk `soulValley-town`: clear both ways (`chain-after4.txt`)
- walk `soulValley-willowmere-willowmere`: clear both ways (`chain-after4.txt`)
- walk `soulValley-azureFoothills-azure`: clear both ways (`chain-after4.txt`)
- walk `soulValley-frostpeak-frostpeak`: clear both ways (`chain-after4.txt`)

## People
- report: "The villages' people: 265 (75 in the fields, 77 at work in the yards, 11 at the stalls, 0 at the gates, 64 neighbours and children, 38 walking the roads)"
- report: "homes: 297 people with a door of their own among 108 (48 more sit too high over the street), on average 38 m away, at most 125 m; 33 with no way home (they leave out of sight; found by each look: 270, 296, 297); 5 taken out of corners nobody could have walked into; 61 steps round things in the way, 3 with no room to"
- report: "People: 73 in Cloudrest (16 keepers and customers, 0 at doors, 0 guards, 11 on benches, 22 at the tea seller's and the herb trays, 0 at wells, beds and goods, 0 talking, 24 children, 0 walking the streets, 0 guards on patrol, 0 going round the stalls, 0 on the road to the sect)"
- village-check Lantern Rest: 114 people, 0 walk into something, 0 >30 cm off ground (worst 0.11 m), 0 no way home; 0/30 country houses blocked; camera 12 of 2896 looks blocked (0.4%)
- village-check Gorgehead: 38 people, 0 walk into something, 0 >30 cm off ground (worst 0.10 m), 0 no way home; 0/14 country houses blocked; camera 0 of 856 looks blocked (0.0%)
- village-check Plumbank: 50 people, 1 walk into something, 0 >30 cm off ground (worst 0.12 m), 0 no way home; 0/19 country houses blocked; camera 3 of 960 looks blocked (0.3%)
- village-check Lampfold: 43 people, 1 walk into something, 0 >30 cm off ground (worst 0.09 m), 0 no way home; 0/12 country houses blocked; camera 2 of 824 looks blocked (0.2%)
- way-check: "Walks: 383 of 333 people past 121 things; 5 people's walks touch one."

## Outstanding problems recorded
- place-check: "Lone places: 144 ways walked, 0 cut short"
- road-check: "Roads: 90 ways walked, 0 cut short"
- way-check: 5 people's walks touch a prop (goodsBarrels x4, goodsCartSacks x1); first: "person 2 (merchant, Keep) home: goodsCartSacks at (2612.9, 55.5, -1969.0), middle of the body 0.20 m from it at (2614.1, 56.3, -1968.9), way of 47"
- village-check: "into Street props: waterVat/COL_0: person 184 (oldMan, Crouch) home at -2365.0 E 805.9 N"
- village-check: "into Street props: woodPile/COL_0: person 192 (guard, Crouch) home at -1569.6 E 1160.5 N"
- camera-check: "Camera: 950 places, 7600 looks, 384 shapes. Blocked before 101 (1.3%), now 2 (0.0%). Nearer than 1.2 m 0.1%, on average 5.2 m back of 5.5."
- report (steep path > 25%): "the path to the Circle's west pavilion, from -2768 E, 2162 N: 130 m, steepest 28%, 0 bridges"
- report: "The Circle That Faces Inward is come to from 16.5 m off, 90 degrees round: there is no room nearer"
- report: "The Pool Without a Reflection is come to from 8.0 m off, 90 degrees round: there is no room nearer"
- report: "The Weeping Magistrate is come to from 7.5 m off, 180 degrees round: there is no room nearer"
- report: "The thirteenth stone is come to from 12.0 m off, 30 degrees round: there is no room nearer"
- report: "walks set right on the finished ground: 39 points raised or lowered, 13 moved round something, 4 with no way round, 0 given another round (person 184 going home at -2365 E 806 N; person 184 going home at -2365 E 806 N; person 192  ..."

## Assessment (from the code and reports)
- The "33 with no way home" on the report's `homes:` line are almost certainly the phantom "Cloudrest" townsfolk this land does not have: with no city in the plan, `NoCity()` (Editor/FoothillsCity.cs 97-101) parks the market square at 1,000,000 m, and `MarketDress()` (FoothillsMarket.cs 111-121) and the square's benches (StreetTrees, FoothillsGarden.cs 322-340) are still placed round it; `Seated`/`TeaCompany`/`Working` (FoothillsPeople.cs 276-332) then stand people there. `People:` line: 11 on benches + 22 at the tea seller's + 0 at wells = 33. Nobody can walk 1,000 km to a door, they are neither InCity nor InCountry so `Leave()` keeps them, and they ship in the Crowd with an empty `home`. They are never drawn (Crowd shows people within 70 m). Every settlement in village-check shows 0 with no way home. See NPC-ROUTES-AUDIT.md.
- The Nine Star hall and star-chart terrace (new 12-18) are lone-place models, with no rooms and no formation desk. Its elders pass the folk check.
- An old man and a guard crouch into a water vat and a woodpile (village-check); "4 with no way round" on the walks set on the finished ground.
- 20.3% unclimbable. Four kept places are approached from 7.5-16.5 m off.
- "no room for the long bank (fish_soulValley_N)": one planned fishing bank was dropped (the report lists 3 fish).

Status: Reviewed (from reports and plans only; not seen in game)

## Rebuilt 2026-12-18 night (priorities 9 and 10)
Status: **Tested** by the builder's report, Unity's checks and the game's kept-place and border walks (pack: 21:07). Nobody was watched going home.
- People with no way home: 33 -> 0. The 33 were the tea-house company and street-bench sitters of a city this land does not have, kept at a point off the map (`e9f0e770`).
- Unity: ways 144, 0 cut short; roads 90, 0. Game: kept places 0 wrong of 71.

## Second look, on paper (2026-12-22)
The faults of `SECOND-LOOK-6-8.md` looked for in this land's prepared plan (`prep/plans/soulValley.json`) and views, before its first build. Measured on the last dry run by script; nothing built, nothing seen in game.
- Halts: every halt had the same six pieces. Each now has its own set, at spots already measured clear of the road (racks, wood piles, fires and crates left out: near a village those bring a worker).
- Water walks: no zigzag stone walk in this land. Hidden finds: each has a view from 3 m off, a little to one side.
- **Two gates half buried, moved on the plan:** the inner Willowmere gate to -2379.4, 1171.3 (bank 0.6 m, was 4.2) and the Frostpeak gate to -298.4, 2304.8 (about 1.2 m, was 3.0; 42 m from the edge of the land). Views moved with them. The Azure gate has a 2.3 m bank on one side: look at `b-azure`.
- **Arrival:** the player stood in a fence. Now -2608.5, 1940.9, looking up the lane to the red pavilion.
- The valley's trees stand in groups with open ground between (`clumps` 0.42 over the whole land).
- The thirteenth stone is `find_soulStones` (`prep/finds.md`): do not add the older `secretStone` line as well.
- Look at in the first pictures: whether trees hide the Circle's own face (no `clear` there: it would move where later things go).

## Built and played by the checks, 2026-12-22 (`fb6b1ee7`, pack of 15:52)
Status: **Tested.** Ash houses of its own, dressed borders and halts.
- Kept places 0 wrong of 71, stories 0 wrong of 15. All 36 pictures seen by me.
- Second round, **draft, not tried or built**: no green bushes or firs on dead ground; the Circle's stones made whole.

## The last round (2026-12-23, run n16a)
Built 2026-12-23, in the pack of 01:46, pushed, not deployed. Unity and game checks: `TEST-RESULTS.md`, top. Pictures seen by me and, blind, by a sub-agent: no broken place.
- The Circle's stones are whole. Stories pass.
- Open: two purple smears of rock paint at the Green Gate (`prep/faults/rock-specks.patch`); the armoury ruin's side wall is one plain grey face (`armoury-walls.patch`); the long bank has no shelter.

## Where it stands, 29 December 2026

Short paths: O/ = `unity/out/overhaul/` (main folder), T/ = `unity/out/` in the `world-save` tree. "Tour" means `places-tour.txt`: the check sets a test cultivator down at a place and runs its activities. It proves neither a walk there nor how it looks.

**What changed since the last section above:**
- The soul sect's buildings are drawn for the first time and keep their look (d240704a, f4b92e48).
- New places got people and activities, drafts (5f64af2b); daily work told differently (6e30ff5c); different asks in different places (be3d0e6d).
- Entry now asks Foundation (8221fa63, ccd57e0b). Pale lights along the funeral road are a draft (82147d10). The room under the Circle waits for the owner (53a73eb8).
- Built and then built again, with water under the mill wheel (f40cb3cd, e3b3713d, 6c059252); mends ready for two lanes, the tower steps and a sunken tent (e3436934).
- The 28 Dec plan (prep/d2/soulValley.md): paving and stumps at the Circle, bamboo grove to the Stele, fallen armoury store, magistrate's seat, offerings.
- Land patch of 28 Dec: bowls and an empty chair by Lantern Rest's doors, four other things (L2308).
- The 46 entries judged row by row (6a98ab49). Cuts over cuts on the Last Word for the next pack (2aeaacb4, 29 Dec).

**Today's numbers** (T/soulValley-report.txt, written this morning; it may be of the build being made now): 180 houses on town and country paths. 300 village people; 475 have a door, 5 have no way home, four of them waiting at about -3700 E, 1770 N (L1139 says 0: read again). 90 taken out of closed corners. Placed: 1 hidden place and 3 secrets. No line on roads cut short. Many "stands in" lines for the star hedge, the needle rungs and the star tower on its lane: not judged.

**Seen in the game** (checks and pictures; no motion or sound judged):
- Towns and the kept landmarks are pictured (L2265-L2274, L2297; O/b3b/views-soulValley/, O/f1/sites/).
- Listed stories pass every beat (F160, L2328; O/f1/qi-soulValley.txt.log).
- The Nine Star floor lights and turns when somebody comes (L1225; O/g2-play/starfloor.txt.log). The Pool keeps no reflection of the player (L2314; O/e1/wonders.txt.log).
- Bowls set out at doors at dusk (L2308; T/e2/plan-front/). The Magistrate stands at his lair (L2276; O/g2-play/lairs-soulValley.txt.log).
- Tour in World-e2: 189 pass, 1 fails (Lantern Vixen Wood), 53 to look at (T/e2/play-soulValley-10/places-tour.txt).
- Gorgehead jade workings and the Soul Kilns pass underground (T/e2/under.log).
- The terror has its own way of fighting, a second one every third blow, and it is in a played pack (L3487, marked done at 07:28 today; code HerdWays.cs, commit 73c6b066).
- Anything built only in the 29 December packs: World-e3 is being built and nobody has seen it.

**Still open** (best first; ledger/OPEN-BY-WHAT-CLOSES.md says what closes each group):
- L2324: room under the Circle, waits for the owner
- L2320: words layered on the Last Word, look at e3
- L2335 F164: ruined yamen as a real place for the fight
- L2282 L2284 L2286: Circle and pool surroundings need a picture
- L2299 L2303 L2296: armoury, paper offerings, funeral road: one picture each
- L2302 L3685: bamboo whisper and far voices, owner listens
- L2298 L2305 L2306 F165: garden of the dead, cliff path, quiet cells
- F166.1 F166.3 F166.4 F166.5 F168 L2310.1: lights, spirit fragments, turning diagrams
- L2329 L2330 L2331 L2333 F170 L3381: stories still to write and hear
- L1412 L5439: camp light and the black jade mine
- L2927 L2989 L3793: foot-only places, caves, sword realm
- L0072 L3988: owner's play; this file

**Work order:**
1. Look: Circle, pool, armoury, offerings, yamen on the new build (L2282-L2303, L2335). Look.
2. Read the 5 with no way home, the Vixen Wood landing and the star hedge lines (L1139). Plan, land build.
3. Look at the Last Word cuts (L2320). Look on World-e3.
4. Write the armoury, formation and missing-name stories (L2329-L2333). Code; owner reads the words.
5. Light in the jade mine (L5439). Kit and land build.
6. Ask about the room under the Circle (L2324). Owner.
