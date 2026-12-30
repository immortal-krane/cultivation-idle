# 11 Myriad Venom Jungle (`venomJungle`)

## Work order (2026-12-19)
Faults, most noticed first. B = builder, R = run-time script. "Rebuild" = needs a land rebuild. Pictures named are from the B8 pack of 12-18 08:12 unless said.
1. Landmarks are swallowed by canopy: hollowTree, motherTree, mothersNest, hangingGarden, the pens, longestBridge views are leaf-filled. Site clearings in the generator. B. Rebuild yes. Share with 2 and 4. Older pictures, recheck in game.
2. The Mother Tree's gift (`jungleHollow`) is a stump 5.5 m from the middle of a 74 m tree, searched from 21.5 m away at nothing visible. `FoothillsSites.Secrets`. B. Rebuild yes. Share with 1. Recheck in game.
3. Seven people still have no way home: six crouched at the vegetable beds round 5070 E, -4960 N, one at 4483 E, -6608 N (as of the 23:22 pack). B (the people rule). Rebuild yes. Share with 1.
4. The Hanging Garden is a hollow under a hill with wisteria. The lore says a garden grown in one tree's branches. Its flowering tree is blocky and wants a proper model (KNOWN-ISSUES). Owner model. Rebuild no if the kit is swapped. Never seen whole in one picture.
5. No "green-copper diggings" though the plan names them: no mine or cavern, only 2 ore spots (Spirit Jade, Violet Gold). A mine mouth is made only for a mining village. B + plan. Rebuild yes. Large.
6. The venom pools are a flat meadow with small rings; the town is a grid of the same houses. B (kit/generator). Rebuild yes. Older pictures, recheck in game.
7. The idol's bowl is the same every morning and there is no crack to the jar behind (`jungleUrn`). R (hour change on the bowl) plus a small prop. Rebuild no for R.
8. The jungle sounds like the Foothills: no insect or frog bed (`SYSTEMS-AUDIT`, `Soundscape.cs`). R. Rebuild no.
9. Steep paths over 25%: the Coiled Idol path 322 m (28%), the far pens 168 m and 50 m, the gorge pavilion 352 m. B. Rebuild yes. Old report, recheck in game.
10. Rain shelters are far apart: a roof 98 m away on average, over 250 m along 5% of the roads. B. Rebuild yes.
11. The beast pens and the Myriad Beast hall are lone models; beast taming has no outdoor bench here (benches exist only in Azure). Owner decision.
12. A road to the Southern Wilds border may be missing (the report names 4 border roads here, the Wilds names 1). Not proven. B. Rebuild yes if true.
Fixed (do not list as open): 41 of 48 people with no way home (now 7; `e9f0e770`). Kept places 0 wrong of 75.

At standard
- Nineleaf Camp shows the hunter's trade: pens above it, a shrine at its heart, houses that differ.
- The Mother Tree can be seen from the road: a clearing, a bare-foot path, a secret you can reach at the roots.
- The Coiled Idol: a serpent with a woman's face, a bowl at its foot, a jar behind that you can find.
- The Hanging Garden is up in one tree's branches and you have to look up for it.
- The Vine-Eaten Gate has its name unreadable and a gap where a page was cut out.
- Nine-Sting Grandmother's hollow tree can be felt as a place before the fight.

Suggested order
- Rebuild A (one Venom rebuild): 1, 2, 3, 9, 10 and 12 if true; 6 with it if a kit swap is ready.
- Rebuild B later (large): 5 with the plan edit.
- No rebuild: 7, 8 (run-time); 4 when the owner's model is ready.
- Owner decision first: 5 and 11.

Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/venomJungle-report.txt` 12-18 05:54 (before pack)
- `unity/out/venomJungle-place-check.txt` 12-18 06:22 (before pack)
- `unity/out/venomJungle-road-check.txt` 12-18 06:24 (before pack)
- `unity/out/venomJungle-way-check.txt` 12-18 06:19 (before pack)
- `unity/out/venomJungle-village-check.txt` 12-18 06:19 (before pack)
- `unity/out/venomJungle-camera-check.txt` 12-18 06:24 (before pack)
- `unity/out/venomJungle-place-ways.txt` 12-18 05:47 (before pack)
- `unity/out/venomJungle-road-ways.txt` 12-18 05:54 (before pack)
- plan `Assets/World/Regions/venomJungle.json` 12-18 05:02 (before pack)
- in-game kept-place check: `batch-...-sites-venomJungle/savecheck-sites.txt` 12-18 07:05: "venomJungle: 0 wrong of 76"

Held by: Myriad Beast Mountain (myriadBeast). Neighbours (src/data/map.ts): fallenBattlefield, mirageSands, southernWilds. Tiles: 246 (mortal-world-report.txt).

## Settlements
- town of arrival: Nineleaf Camp at [4800, -5392] (plan `town`)
- Nineleaf Camp, kind `hunter`, at [4800, -5392], radius 96; levelled to 63 m, from 59 m in the rough world, eased over 60 m; people (village-check) 100
- Fernwater, kind `riverside`, at [4975, -5010], radius 48; levelled to 19.5 m, from 22 m in the rough world, eased over 34 m; people (village-check) 32
- Mistpen, kind `hunter`, at [6180, -5200], radius 58; levelled to 62 m, from 70 m in the rough world, eased over 60 m; people (village-check) 45
- Saltvine, kind `farming`, at [4560, -6590], radius 50; levelled to 9 m, from 15 m in the rough world, eased over 60 m; people (village-check) 43
- report: "Saltvine: strung along its road (43 m from the middle), a back street on the higher side"
- report: "Nineleaf Camp: a shrine at its heart"
- report: "Mistpen: a shrine at its heart"
- report: "in all: 107 footprints, 0 pieces of city wall and towers"
- report: "villages and farms: 60 fenced yards, 37 fields and orchards, 6 farmsteads, 1 hillside of rice terraces"
- insides: farms, roads and gate suburbs: 4 of 4 buildings can be gone into | Fernwater: 18 of 18 buildings can be gone into | Mistpen: 16 of 19 buildings can be gone into; scenery: countryStore 3 | Nineleaf Camp: 46 of 49 buildings can be gone into; scenery: countryStore 3 | Saltvine: 18 of 22 buildings can be gone into; scenery: countryStore 4 | the sect: 0 of 0 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 0 of 0 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: The Mother Tree (motherTree) at 4400 E, -5655 N, 73 m
- landmark: The Coiled Idol (coiledIdol) at 3946 E, -5314 N, 77 m
- landmark: The Vine-Eaten Gate (vineEatenGate) at 3578 E, -4953 N, 62 m
- secret: Where the venom goes (jungleUrn) at 3941 E, -5315 N, 77 m
- secret: The Mother Tree’s gift (jungleHollow) at 4405 E, -5653 N, 73 m
- secret: A body cultivator (jungleBones) at 2360 E, -6554 N, 7 m, 788 m from a road
- hidden: The Hanging Garden (hpHangedGarden) at 6792 E, -5652 N, 62 m
- lone-place models (34, report "The lone places:"): the Mother Tree, the Mother's Nest, the Hanging Garden, the hollow tree, the Coiled Idol, the Vine-Eaten Gate, the beast pens above the camp, the great pen, the far pens, the far pens, a venom pool, a venom pool, a venom pool, a venom pool, the pavilion above the gorge, the pavilion at the river's mouth, the pavilion where the trail ends, an arch the wood has not closed yet, the pavilion over the shore, a house in the trees, a house in the trees, a house in the trees, a house in the trees, a house in the trees, a house in the trees, a house in the trees, a house in the trees, a house in the trees, a house in the trees, a house in the trees, a house in the trees, the hall of Myriad Beast Mountain, the Myriad Beast kennels, the Myriad Beast dormitory

## Terror, hunting grounds, king
- lair: Nine-Sting Grandmother (terror_venomJungle) at 7154 E, -5058 N, 66 m
- hunt: The Frog Pools (frogPools) at 3912 E, -5687 N, 58 m, 74 m from a road
- hunt: The Mother’s Nest (mothersNest) at 4588 E, -6198 N, 68 m, 78 m from a road
- king: the king's clearing on The Mother’s Nest (mothersNestKing) at 4515 E, -6143 N, 59 m, 156 m from a road
- plan hunts: frogPools, mothersNest

## Caves and mines
- NO cavern built: the report has no "lies behind" line. Plan `mines` [[5560, -5010]], `mineName` "the green-copper diggings"; a mine mouth is only raised for a settlement of kind `mining` (Editor/FoothillsVillages.cs 221-226) and this land has none.

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): tuobaYe, lanRuoxi; Myriad Beast: baTieshan (head), ningXiu, shanHu (new hall)

## Activities (kept places)
- report: "The kept places: 3 fish, 12 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 17 meeting, 2 ore, 6 seat, 3 secret, 12 shelter, 10 wood; high land is over 79 m, hill land over 64 m (found in 15 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 6, bench 0, fish 3, land 3, herb 12, ore 2, wood 10, meeting 17, shelter 12; reserved in all 76
- herb: Jade Ginseng x6, Crimson Bloodvine x2, Thunderstruck Wood Bark x2, Purple Cloud Lingzhi, Nine-Leaf Spirit Clover
- ore: Spirit Jade, Violet Gold Ore
- wood: Ironwood x6, Spirit Wood x2, Purple Bamboo, Golden-Silk Nanmu
- seat (6): the seat facing the Mother Tree (4514 E, -5536 N, 40 m off road); the seat over the gorge (5370 E, -5245 N, 118 m off road); the seat under the wisteria (4480 E, -5360 N, 36 m off road); the seat where the jungle stops (4554 E, -6688 N, 74 m off road); the seat above the pens (6231 E, -5083 N, 66 m off road); the seat by the Dust River (2986 E, -4639 N, 120 m off road)
- fish (3): the bank at Fernwater (5028 E, -4922 N, 18 m off road); the pool under the falls (5147 E, -4619 N, 58 m off road); the beach below Saltvine (4406 E, -6602 N, 40 m off road)
- land (3): the plot above the camp (4724 E, -5350 N, 26 m off road); the plot at Saltvine (4267 E, -6626 N, 48 m off road); the plot at Mistpen (6460 E, -5439 N, 46 m off road)
- workbench (outdoor `bench` sites): 0

## Roads, borders, bridges
- report: "Borders: 4 roads run on into their neighbours' own"
- report: "Roads: 25 (15.0 km), 3 bridges"
- report: "rain shelters: 12; out on the roads a roof is 98 m away on the whole, 363 m at the most, over 250 m along 5% of them"
- report: "Borders: 59 tile edges brought to their neighbours' ground, 15.3 ha moved, the most by 355 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 5.4% of the square"
- report: "Steepest-rising tile: T-20_21, 95 m from its lowest to its highest point"
- main roads (name, length, steepest): the old war road 2328m 13%; the desert road 1690m 13%; the old war road 536m 4%; the Mother Tree's road 406m 13%; the frog-catchers' trail 886m 17%; the Saltvine road 1330m 17%; the shelf road 1772m 13%; the trail down to the sea 1134m 17%; the pen road 1380m 17%; the garden trail 740m 17%; the trail nobody keeps up 834m 22%
- report: "a gate over the old war road at 4560 E, -5361 N"
- report: "a gate over the Mother Tree's road at 4590 E, -5566 N"
- plan gate: road `battlefield` at [4560, -5360] model `reedGate`
- plan gate: road `mother` at [4590, -5566] model `reedGate`
- walk `venomJungle-fallenBattlefield-battlefield`: clear both ways (`chain-after4.txt`)
- walk `venomJungle-mirageSands-mirage`: clear both ways (`chain-after2.txt`)
- walk `venomJungle-fallenBattlefield-warRoad`: clear both ways (`chain-after4.txt`)
- walk `venomJungle-mirageSands-warRoad`: clear both ways (`chain-after2.txt`)
- walk `venomJungle-town`: clear both ways (`chain-after4.txt`)

## People
- report: "The villages' people: 259 (60 in the fields, 108 at work in the yards, 7 at the stalls, 0 at the gates, 64 neighbours and children, 20 walking the roads)"
- report: "homes: 254 people with a door of their own among 92 (10 more sit too high over the street), on average 34 m away, at most 79 m; 48 with no way home (they leave out of sight; found by each look: 210, 253, 254); 21 taken out of corners nobody could have walked into; 38 steps round things in the way, 2 with no room to"
- report: "People: 64 in Cloudrest (0 keepers and customers, 0 at doors, 0 guards, 19 on benches, 22 at the tea seller's and the herb trays, 1 at wells, beds and goods, 0 talking, 22 children, 0 walking the streets, 0 guards on patrol, 0 going round the stalls, 0 on the road to the sect)"
- village-check Nineleaf Camp: 100 people, 0 walk into something, 0 >30 cm off ground (worst 0.09 m), 0 no way home; 0/46 country houses blocked; camera 5 of 1856 looks blocked (0.3%)
- village-check Fernwater: 32 people, 0 walk into something, 0 >30 cm off ground (worst 0.08 m), 0 no way home; 0/7 country houses blocked; camera 1 of 832 looks blocked (0.1%)
- village-check Mistpen: 45 people, 0 walk into something, 0 >30 cm off ground (worst 0.07 m), 0 no way home; 0/16 country houses blocked; camera 1 of 536 looks blocked (0.2%)
- village-check Saltvine: 43 people, 0 walk into something, 0 >30 cm off ground (worst 0.09 m), 0 no way home; 0/15 country houses blocked; camera 0 of 760 looks blocked (0.0%)
- way-check: "Walks: 320 of 302 people past 38 things; 0 people's walks touch one."

## Outstanding problems recorded
- place-check: "Lone places: 160 ways walked, 0 cut short"
- road-check: "Roads: 124 ways walked, 0 cut short"
- camera-check: "Camera: 512 places, 4096 looks, 359 shapes. Blocked before 99 (2.4%), now 2 (0.0%). Nearer than 1.2 m 0.1%, on average 5.3 m back of 5.5."
- report (steep path > 25%): "the path to the Coiled Idol, from 4160 E, -5160 N: 322 m, steepest 28%, 0 bridges"
- report (steep path > 25%): "the path to the far pens, from 6120 E, -5173 N: 168 m, steepest 27%, 0 bridges"
- report (steep path > 25%): "the path to the far pens, from 6012 E, -5219 N: 50 m, steepest 28%, 0 bridges"
- report (steep path > 25%): "the path to the pavilion above the gorge, from 5639 E, -4910 N: 352 m, steepest 28%, 0 bridges"
- report: "The Mother Tree is come to from 23.5 m off, 180 degrees round: there is no room nearer"
- report: "The Coiled Idol is come to from 7.0 m off, 90 degrees round: there is no room nearer"
- report: "The Hanging Garden is come to from 12.5 m off, 180 degrees round: there is no room nearer"
- report: "Nine-Sting Grandmother is come to from 17.5 m off, 90 degrees round: there is no room nearer"
- report: "Where the venom goes is come to from 3.0 m off, 15 degrees round: there is no room nearer"
- report: "The Mother Tree’s gift is come to from 21.5 m off, 60 degrees round: there is no room nearer"

## Assessment (from the code and reports)
- The "48 with no way home" on the report's `homes:` line are almost certainly the phantom "Cloudrest" townsfolk this land does not have: with no city in the plan, `NoCity()` (Editor/FoothillsCity.cs 97-101) parks the market square at 1,000,000 m, and `MarketDress()` (FoothillsMarket.cs 111-121) and the square's benches (StreetTrees, FoothillsGarden.cs 322-340) are still placed round it; `Seated`/`TeaCompany`/`Working` (FoothillsPeople.cs 276-332) then stand people there. `People:` line: 19 on benches + 22 at the tea seller's + 1 at wells = 42. Nobody can walk 1,000 km to a door, they are neither InCity nor InCountry so `Leave()` keeps them, and they ship in the Crowd with an empty `home`. They are never drawn (Crowd shows people within 70 m). Every settlement in village-check shows 0 with no way home. See NPC-ROUTES-AUDIT.md. Here the report says 48, six more than the phantom pattern. Those six are not in any settlement circle either (village-check shows 0 in all four), so they are outside villages, probably on roads or at work in the wilds.
- Largest land (246 tiles), with 12 herb and 10 wood but only 2 ore. No mine or cavern although the plan names "the green-copper diggings".
- The Myriad Beast hall, kennels and dormitory (new 12-18) are lone-place models; the beast yard is not a beast-taming bench (that bench exists only in Azure).
- No road named for the Southern Wilds border in either land's road list. Venom's report says "Borders: 4 roads run on into their neighbours' own" and Southern Wilds' says only 1.
- Rain-shelter cover is poor: a roof 98 m away on average, over 250 m along 5% of roads. Six places are approached from 3-23.5 m off.

Status: Reviewed (from reports and plans only; not seen in game)

## Rebuilt 2026-12-18 night (priorities 9 and 10)
Status: **Tested** by the builder's report, Unity's checks and the game's kept-place and border walks (pack: 23:22). Nobody was watched going home.
- People with no way home: 48 -> 7. The 41 gone were the tea-house company and street-bench sitters of a city this land does not have, kept at a point off the map (`e9f0e770`).
- Unity: ways 158, 0 cut short; roads 124, 0. Game: kept places 0 wrong of 75. Seven people still have no way home: six crouched at the vegetable beds round 5070 E, -4960 N, one at 4483 E, -6608 N.

## Second look, on paper (2026-12-22)
The faults of `SECOND-LOOK-6-8.md` looked for in this land's prepared plan (`prep/plans/venomJungle.json`) and views, before its first build. Measured on the last dry run by script; nothing built, nothing seen in game.
- Halts: every halt had the same six pieces. Each now has its own set, at spots already measured clear of the road (racks, wood piles, fires and crates left out: near a village those bring a worker).
- Water walks: no zigzag stone walk in this land. Hidden finds: each has a view from 3 m off, a little to one side.
- **Two road cuttings 4 to 5 m deep, sides laid back with `mounds`:** the mirage road out of Nineleaf (4934 to 4971 E) and the pens road (6066 to 6080 E). Tried on the old ground: the banks 9 m out come down from about 4 m to between 0.1 and 2 m. The mirage road is steeper near 4975, -5289: read the road check there.
- **Arrival:** a plain gap between houses. Now 4788.4, -5395, looking at the camp's pavilion.
- Gates: clear, but measured only on the 2026-12-18 dry run, as are the arrival and the cuttings. The three halts have never been measured: check them, and the finds' views, against the next dry run.

## Built and played by the checks, 2026-12-22 (`fb6b1ee7`, pack of 15:52)
Status: **Tested.** Palm-roofed houses of its own, dressed borders and halts.
- Kept places 0 wrong of 76, stories 1 wrong of 15 (`tamerSouthLan`, not settled). All 37 pictures seen by me.
- Second round, **draft, not tried or built**: the Mother Tree whole, its gift and the idol's jar in sight, trees cleared before the nest, the garden, the pools and the bones.

## The last round (2026-12-23, run n16a)
Built 2026-12-23, in the pack of 01:46, pushed, not deployed. Unity and game checks: `TEST-RESULTS.md`, top. Pictures seen by me and, blind, by a sub-agent: no broken place but the one below.
- **The Mother Tree is still drawn torn**: sheets of stretched wood under her deck, seen from close by.
- Open: giant roots end in flat grey plates (`giant-roots.patch`); the camp is dark at night (`jungle-lamps.patch`, `fire-light.patch`).

## Where it stands, 29 December 2026

Short paths: O/ = `unity/out/overhaul/` (main folder), T/ = `unity/out/` in the `world-save` tree. "Tour" means `places-tour.txt`: the check sets a test cultivator down at a place and runs its activities. It proves neither a walk there nor how it looks.

**What changed since the last section above:**
- Different asks by place and daily work told differently (6e30ff5c, f2463aca); 40 entries improved and new places given people (7e9d1e2c, 872227c1), drafts.
- The Mother Tree can be walked into, not then checked (714fe28c); her lanterns were cleared (c8ed66f8).
- Every house of the jungle stands where it stood, forges have fire (1cc7a671).
- Built anew with walls between yards, softer grass edges and bark on the giants (67bd7d74); lanes and boardwalks walk to their ends (578ac74b); built again with everything in place (30d087fa).
- The 28 Dec plan (prep/d2/venomJungle.md): lane to the outside-door tomb, fallen trunks, camp fires, crown on the hollow tree, orchids, clear approaches.
- A way under the Mother Tree is built (3a8a9ee4, 95b01cd4).
- Land patch of 28 Dec: one fire basket. The Frog Pools patch is held for a yes (land-README.md).

**Today's numbers** (T/venomJungle-report.txt, written this morning; it may be of the build being made now): 129 houses on town and country paths. 322 village people; 421 have a door, 23 have no way home (most are waiting or at stalls far from any door), 55 taken out. That is much worse than the 4 of L1140. Placed: the Hanging Garden and 3 secrets. No line on roads cut short. Many "stands in" lines round High Loosetop (decks, bridges, houses, one on its own lane): not judged.

**Seen in the game** (checks and pictures; no motion or sound judged):
- Four towns, the Mother Tree, idol and gate are pictured (L2347-L2355; O/b3a/views-venomJungle/).
- Listed stories pass (F176, L2417, L2418; O/f1/qi-venomJungle.txt.log). Beasts in the Myriad Beast pens live a day (L1226; O/g1-play/pens.txt.log).
- Hollow tree over the wood, orchids, the trail of signs, camp lamps at night (L2368, L2384, L2419, L1418; T/e2/plan-front/, T/e2/plan-again/).
- Grandmother stands at her lair (L2358; O/g2-play/lairs-venomJungle.txt.log).
- Tour in World-e2: 153 pass, 1 fails (an envoy's tomb set down in the Battlefield), 64 to look at (T/e2/play-venomJungle-10/places-tour.txt).
- The hollow root is shut before its find; meeting the find failed only because the check had not travelled there (T/e2/under.log). Nobody has walked the room under the Mother Tree.
- The terror has its own way of fighting, a second one every third blow, and it is in a played pack (L3488, marked done at 07:28 today; code HerdWays.cs, commit 73c6b066).
- Anything built only in the 29 December packs: World-e3 is being built and nobody has seen it.

**Still open** (best first; ledger/OPEN-BY-WHAT-CLOSES.md says what closes each group):
- L2406: room under Mother Tree built, never walked
- L1140: 23 people with no way home now
- L2421: her lair large enough for the lore
- L2408 L2364: gate lane and clear approaches, need pictures
- L2383 L2385 L2386 F182 F182.2 F182.3 F182.4 F182.5: glowing caps, insects, frogs, beasts
- L2356 L2378 L2381 L1353: Hanging Garden, raised paths, falls, vines
- L2402: garden up in the tree, not yet built
- L2351: Frog Pools, held for the owner's yes
- L2366: big pink blooms in the foreground
- F181.5 F181.6 F183 F188 F191.1 F191.2 L3227: daily life, temple gate, antidote, taming
- L2414 L2415 L2416 F190 F190.1: antidote, lost beast, poisoned water stories
- L5612 L5580: tower stair and dim house walls
- L0074 L3686 L3989: owner's play, ear; this file

**Work order:**
1. Read where the 23 cannot get home and give doors or paths (L1140). Plan, land build.
2. Walk under the Mother Tree with the jungle open (L2406). A check run; no new build.
3. Look at the High Loosetop "stands in" lines before anything else is added there. Look.
4. Pictures: gate lane, approaches, Hanging Garden, caps, frogs (L2408, L2364, L2356, L2383, L2386). Look.
5. Write the three poison stories (L2414-L2416). Code; owner reads.
6. Ask about the Frog Pools (L2351). Owner.
