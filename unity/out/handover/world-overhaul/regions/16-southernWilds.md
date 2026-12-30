# 16 The Southern Wilds (`southernWilds`)

## Work order (2026-12-19)
Faults, what a player notices first. Format: fault | source | kind | land rebuild | shares a rebuild with.
1. Views full of leaves; the Elder of All Trees, the Beast Ancestor's Idol and the eldest stump are swallowed by canopy | VISUAL-AUDIT #9 | builder (clear planting round landmarks) | yes | 2, 3. Older pictures, recheck in game.
2. Red tint band across the lawn on the road to Fallen Battlefield | VISUAL-AUDIT #10 | builder (blend width) | yes | 1. Older pictures, recheck in game.
3. Towns are grids of identical houses (Redcord Watch, Cordhaven, Reedmere) | VISUAL-AUDIT | builder (house variety) | yes | 1. Older pictures, recheck in game.
4. The hunters' hoard prop sits 5.5 m from the middle of the Elder's 80 m model, searched from 20.5 m off | SECRETS.md, KNOWN-ISSUES (secrets inside landmarks) | builder (stand at the arch) | yes | 1.
5. "The old amber pits" are named in the plan but nothing is built: no mine, no ore | CAVES-AUDIT, FEATURE-INVENTORY | builder (a mining hamlet, or drop the name) | yes | 6. Owner decides, see the draft file.
6. Steep paths: Last Red Cord 33%, Beast Ancestor's Idol 28%, two pavilion paths 26 to 29% | region report, before pack | builder | yes | 1.
7. Landmarks come to from far: Elder 22.5 m, hoard 20.5 m, Watcher's Platform 14.5 m, Antler-Crown 18.5 m | region report, before pack | builder (stands) | yes | 4.
8. Secrets are generic props: wildsBones has no red cord, wildsChest a small red box | SECRETS.md | builder (a red cord model already exists in the lone places) | yes | 4.
9. Bells at the Last Red Cord never ring; the Watcher's drum is silent; stool, bow and book are placed by the log but not seen in a picture | SECRETS.md, KNOWN-ISSUES | run-time (a ring verb) | no | none.
10. One porter at 8796 E, -4055 N has no way home; one barrel touches a walk | NPC-ROUTES-AUDIT, way-check | builder | yes | 1.
11. Rain cover is poor: a roof 100 m away on average, 284 m at most | region report | builder | yes | 1.
12. Walking in from Venom Jungle or the Thousand Isles is not evidenced (only the Mirage road border walk is) | region file | check | no | none.
Fixed (do not reopen): 42 people with no way home, now 1 (`e9f0e770`); ways 136 and roads 112, 0 cut short.
At standard:
- Redcord Watch is a stockade town of hunters with trophies and cords, not a grid; its gate faces the trackers' road.
- The Elder of All Trees is seen standing clear of the canopy, with a hoard hollow you can walk to between its roots.
- The Watcher's Platform has its stool, bow and book, readable from the deck.
- The Last Red Cord's bells ring when you touch them; a red cord is tied where the hunter past it died.
Suggested order: one land rebuild for 1, 2, 3, 4, 6, 7, 8, 10, 11. Do 5 only if the owner picks a mine. 9 in run-time.

Sources (modification time; the playable build was packed 2026-12-18 11:18):
- `unity/out/southernWilds-report.txt` 12-17 22:57 (before pack)
- `unity/out/southernWilds-place-check.txt` 12-17 23:39 (before pack)
- `unity/out/southernWilds-road-check.txt` 12-17 23:41 (before pack)
- `unity/out/southernWilds-way-check.txt` 12-17 23:36 (before pack)
- `unity/out/southernWilds-village-check.txt` 12-17 23:36 (before pack)
- `unity/out/southernWilds-camera-check.txt` 12-17 23:42 (before pack)
- `unity/out/southernWilds-place-ways.txt` 12-17 22:47 (before pack)
- `unity/out/southernWilds-road-ways.txt` 12-17 22:57 (before pack)
- plan `Assets/World/Regions/southernWilds.json` 12-17 21:06 (before pack)
- in-game kept-place check: `batch-...-sites-southernWilds/savecheck-sites.txt` 12-18 00:46: "southernWilds: 0 wrong of 68"

Held by: no sect. Neighbours (src/data/map.ts): venomJungle, mirageSands, thousandIsles. Tiles: 132 (mortal-world-report.txt).

## Settlements
- town of arrival: Redcord Watch at [9030, -4912] (plan `town`)
- Redcord Watch, kind `hunter`, at [9030, -4912], radius 110; levelled to 54 m, from 60 m in the rough world, eased over 50 m; people (village-check) 106
- Cordhaven, kind `riverside`, at [10560, -4830], radius 50; levelled to 6 m, from 26 m in the rough world, eased over 50 m; people (village-check) 36
- Reedmere, kind `farming`, at [8200, -6480], radius 54; levelled to 6 m, from 7 m in the rough world, eased over 40 m; people (village-check) 43
- report: "Reedmere: strung along its road (75 m from the middle), a back street on the higher side"
- report: "Redcord Watch: a shrine at its heart"
- report: "in all: 83 footprints, 0 pieces of city wall and towers"
- report: "villages and farms: 48 fenced yards, 36 fields and orchards, 6 farmsteads, 1 hillside of rice terraces"
- insides: Cordhaven: 12 of 12 buildings can be gone into | farms, roads and gate suburbs: 6 of 6 buildings can be gone into | Redcord Watch: 44 of 47 buildings can be gone into; scenery: countryStore 3 | Reedmere: 18 of 22 buildings can be gone into; scenery: countryStore 4 | the sect: 0 of 0 halls, dormitories and towers can be gone into | 47 kinds of building have rooms; in Cloudrest 0 of 0 buildings can be gone into

## Lone places, landmarks, secrets, hidden place
- landmark: The Last Red Cord (lastRedCord) at 9146 E, -5248 N, 47 m
- landmark: The Elder of All Trees (elderOfTrees) at 9560 E, -5236 N, 57 m
- landmark: The Beast Ancestor’s Idol (beastAncestorIdol) at 8101 E, -5564 N, 18 m
- secret: The hunters’ hoard (wildsHollow) at 9565 E, -5234 N, 57 m
- secret: The hunter past the last cord (wildsBones) at 8484 E, -3490 N, 5 m, 476 m from a road
- secret: A tamer’s egg box (wildsChest) at 8378 E, -6787 N, 1 m, 492 m from a road
- hidden: The Watcher’s Platform (hpWatchersPlatform) at 8230 E, -4650 N, 48 m
- lone-place models (55, report "The lone places:"): the Elder of All Trees, the ring in the Giants' Hollow, the stump of the eldest tree, the Watcher's Platform, the Last Red Cord, the Beast Ancestor's Idol, a red cord, a red cord, a red cord, a red cord, the pavilion over the north sea, the pavilion on the north bay, the pavilion under the cape, the pavilion over the gorge, the pavilion on the cape, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Redcord Watch's stockade, Re ...

## Terror, hunting grounds, king
- lair: Antler-Crown, the Old Wood’s Anger (terror_southernWilds) at 7795 E, -4965 N, 46 m
- hunt: The Hunters’ Trails (huntersTrails) at 9170 E, -5475 N, 63 m, 68 m from a road
- hunt: The Giants’ Hollow (giantsHollow) at 9626 E, -5902 N, 4 m, 72 m from a road
- king: the king's clearing on The Giants’ Hollow (giantsHollowKing) at 9688 E, -5882 N, 4 m, 122 m from a road
- plan hunts: huntersTrails, giantsHollow

## Caves and mines
- NO cavern built: the report has no "lies behind" line. Plan `mines` [[8540, -5180]], `mineName` "the old amber pits"; a mine mouth is only raised for a settlement of kind `mining` (Editor/FoothillsVillages.cs 221-226) and this land has none.

## Sect and named people
- named people (folk-check11.txt 12-18 11:52, after pack; all PASS at 0.0 m): none checked

## Activities (kept places)
- report: "The kept places: 3 fish, 14 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 9 meeting, 6 seat, 3 secret, 12 shelter, 10 wood; high land is over 65 m, hill land over 48 m (found in 15 s)"
- totals: landmark 3, hidden 1, lair 1, king 1, hunt 2, secret 3, seat 6, bench 0, fish 3, land 3, herb 14, ore 0, wood 10, meeting 9, shelter 12; reserved in all 68
- herb: Jade Ginseng x6, Purple Cloud Lingzhi x2, Nine-Leaf Spirit Clover x2, Thunderstruck Wood Bark x2, Coiling Dragon Root x2
- wood: Golden-Silk Nanmu x6, Ironwood x2, Dragon’s Blood Tree, Iron-Blood Cypress
- seat (6): the seat before the Elder (9597 E, -5033 N, 40 m off road); the seat with the sea on three sides (10475 E, -5230 N, 206 m off road); the seat over the gorge (8960 E, -5068 N, 82 m off road); the seat in the reeds (7943 E, -6433 N, 158 m off road); the seat above the Giants' Hollow (9445 E, -5786 N, 166 m off road); the seat under the beach palms (10382 E, -4776 N, 84 m off road)
- fish (3): the beach at Cordhaven (10430 E, -4557 N, 116 m off road); the reed water (8150 E, -6596 N, 82 m off road); the gorge under the watch (8891 E, -4764 N, 80 m off road)
- land (3): the plot outside the sea gate (8991 E, -4691 N, 24 m off road); the plot at Reedmere (8503 E, -6491 N, 28 m off road); the plot above the beach (10275 E, -4515 N, 36 m off road)
- workbench (outdoor `bench` sites): 0

## Roads, borders, bridges
- report: "Borders: 1 roads run on into their neighbours' own"
- report: "Roads: 18 (13.6 km), 1 bridges"
- report: "rain shelters: 12; out on the roads a roof is 100 m away on the whole, 284 m at the most, over 250 m along 1% of them"
- report: "Borders: 29 tile edges brought to their neighbours' ground, 8.2 ha moved, the most by 40 cm"
- report: "Ground over 40 degrees (a walker cannot climb it): 3.3% of the square"
- report: "Steepest-rising tile: T-39_18, 91 m from its lowest to its highest point"
- main roads (name, length, steepest): the desert road 2054m 13%; the harbour road 1748m 13%; the trackers' road 1284m 17%; the north shore path 2508m 22%; the path round the cape 1862m 22%; the reed road 2520m 17%; the watcher's path 216m 22%; the path to the stump 182m 22%
- report: "a gate over the desert road at 9021 E, -4806 N"
- report: "a gate over the harbour road at 9141 E, -4927 N"
- report: "a gate over the trackers' road at 9032 E, -5024 N"
- plan gate: road `mirage` at [9030.0, -4818.0] model `stockadeGate`
- plan gate: road `harbour` at [9122.6, -4928.3] model `stockadeGate`
- plan gate: road `hollow` at [9030.0, -5006.0] model `stockadeGate`
- walk `southernWilds-mirageSands-mirage`: clear both ways (`chain-after2.txt`)
- walk `southernWilds-town`: clear both ways (`chain-after2.txt`)

## People
- report: "The villages' people: 194 (49 in the fields, 71 at work in the yards, 7 at the stalls, 0 at the gates, 48 neighbours and children, 19 walking the roads)"
- report: "homes: 209 people with a door of their own among 76 (4 more sit too high over the street), on average 37 m away, at most 115 m; 42 with no way home (they leave out of sight; found by each look: 191, 207, 209); 10 taken out of corners nobody could have walked into; 43 steps round things in the way"
- report: "People: 67 in Cloudrest (0 keepers and customers, 0 at doors, 0 guards, 19 on benches, 22 at the tea seller's and the herb trays, 1 at wells, beds and goods, 0 talking, 25 children, 0 walking the streets, 0 guards on patrol, 0 going round the stalls, 0 on the road to the sect)"
- village-check Redcord Watch: 106 people, 0 walk into something, 0 >30 cm off ground (worst 0.11 m), 0 no way home; 0/44 country houses blocked; camera 2 of 2280 looks blocked (0.1%)
- village-check Cordhaven: 36 people, 0 walk into something, 0 >30 cm off ground (worst 0.10 m), 0 no way home; 0/6 country houses blocked; camera 0 of 600 looks blocked (0.0%)
- village-check Reedmere: 43 people, 0 walk into something, 0 >30 cm off ground (worst 0.12 m), 0 no way home; 0/16 country houses blocked; camera 2 of 824 looks blocked (0.2%)
- way-check: "Walks: 271 of 251 people past 14 things; 1 people's walks touch one."

## Outstanding problems recorded
- place-check: "Lone places: 136 ways walked, 0 cut short"
- road-check: "Roads: 112 ways walked, 0 cut short"
- way-check: 1 people's walks touch a prop (goodsBarrels x1); first: "person 157 (townsman, Lift) home: goodsBarrels at (-8992.8, 54.1, 4954.7), middle of the body 0.21 m from it at (-8993.7, 54.6, 4954.7), way of 25"
- camera-check: "Camera: 620 places, 4960 looks, 284 shapes. Blocked before 103 (2.1%), now 0 (0.0%). Nearer than 1.2 m 1.0%, on average 5.3 m back of 5.5."
- report (steep path > 25%): "the path to the Last Red Cord, from 9053 E, -5213 N: 102 m, steepest 33%, 0 bridges"
- report (steep path > 25%): "the path to the Beast Ancestor's Idol, from 8059 E, -5560 N: 64 m, steepest 28%, 0 bridges"
- report (steep path > 25%): "the path to the pavilion over the north sea, from 9449 E, -4039 N: 20 m, steepest 29%, 0 bridges"
- report (steep path > 25%): "the path to the pavilion over the gorge, from 8179 E, -4620 N: 500 m, steepest 26%, 0 bridges"
- report: "The Elder of All Trees is come to from 22.5 m off, 180 degrees round: there is no room nearer"
- report: "The Beast Ancestor’s Idol is come to from 6.0 m off, 180 degrees round: there is no room nearer"
- report: "The Watcher’s Platform is come to from 14.5 m off, 90 degrees round: there is no room nearer"
- report: "Antler-Crown, the Old Wood’s Anger is come to from 18.5 m off, 90 degrees round: there is no room nearer"
- report: "The hunters’ hoard is come to from 20.5 m off, 60 degrees round: there is no room nearer"

## Assessment (from the code and reports)
- The "42 with no way home" on the report's `homes:` line are almost certainly the phantom "Cloudrest" townsfolk this land does not have: with no city in the plan, `NoCity()` (Editor/FoothillsCity.cs 97-101) parks the market square at 1,000,000 m, and `MarketDress()` (FoothillsMarket.cs 111-121) and the square's benches (StreetTrees, FoothillsGarden.cs 322-340) are still placed round it; `Seated`/`TeaCompany`/`Working` (FoothillsPeople.cs 276-332) then stand people there. `People:` line: 19 on benches + 22 at the tea seller's + 1 at wells = 42. Nobody can walk 1,000 km to a door, they are neither InCity nor InCountry so `Leave()` keeps them, and they ship in the Crowd with an empty `home`. They are never drawn (Crowd shows people within 70 m). Every settlement in village-check shows 0 with no way home. See NPC-ROUTES-AUDIT.md.
- Only one road runs on into a neighbour ("Borders: 1 roads run on into their neighbours' own"): the desert road to Mirage Sands. No road is named for Venom Jungle or the Thousand Isles, so walking in from the Jungle is not evidenced. The border walks recorded are only `southernWilds-mirageSands-mirage` and the town walk.
- No ore at all, and no mine or cavern although the plan names "the old amber pits".
- Four paths over 25% (the Last Red Cord 33%); five places, the terror Antler-Crown among them, are approached from 6-22.5 m off.
- Rain-shelter cover is poor (a roof 100 m away on average).

Status: Reviewed (from reports and plans only; not seen in game)

## Rebuilt 2026-12-18 night (priorities 9 and 10)
Status: **Tested** by the builder's report, Unity's checks and the game's kept-place and border walks (pack: 23:22). Nobody was watched going home.
- People with no way home: 42 -> 1. The 41 gone were the tea-house company and street-bench sitters of a city this land does not have, kept at a point off the map (`e9f0e770`).
- Unity: ways 136, 0 cut short; roads 112, 0. Game: kept places 0 wrong of 68. One porter at 8796 E, -4055 N has no way home.

## The last round (2026-12-23, run n16a)
Built 2026-12-23, in the pack of 01:46, pushed, not deployed. Unity and game checks: `TEST-RESULTS.md`, top. Pictures seen by me and, blind, by a sub-agent: no broken place.
- Pink trees and log cabins are gone; the Elder of All Trees is right.
- Open: the hint for the Watcher's Platform waits for the owner, since the web game shares it.

## Where it stands, 29 December 2026

Short paths: O/ = `unity/out/overhaul/` (main folder), T/ = `unity/out/` in the `world-save` tree. "Tour" means `places-tour.txt`: the check sets a test cultivator down at a place and runs its activities. It proves neither a walk there nor how it looks.

**What changed since the last section above:**
- Wilds pieces cleared on paper: trunks that cross streams, no waystone before the idol (1f452bd2, 0cf6f01c). People and 126 activities with two other lands, drafts (73d5e779, 70cbe4b0).
- Blocked ways and two unenterable houses mended on paper (cbacb3b1); built, the last land, everything of today kept (7b450d80); judged wish by wish (5f350b55).
- The 28 Dec plan (prep/d2/southernWilds.md): views to ring, cord and idol, older wood, fallen giants, mended stockade, grove, cord altars, root rings, beach wrack.
- Whoever reads the tiger's tracks and turns finds it behind (b8d7a96a); a patch so it can be met (9b140264, 29 Dec).
- Built at all 16 with the first set (ee8d74ca). No land patch was needed (land-README.md).

**Today's numbers** (T/southernWilds-report.txt, written this morning; it may be of the build being made now): 98 houses on town and country paths. 240 village people; 289 have a door, none without a way home, 9 taken out. Placed: the Watcher's Platform and 3 secrets. No line on roads cut short. Many "stands in" lines at Long Rope Clans and Upperleaf (decks, houses, lanes): not judged.

**Seen in the game** (checks and pictures; no motion or sound judged):
- Towns, cord, Elder, idol and platform are pictured (L2783-L2791, L2798; O/b3b/views-southernWilds/).
- Listed stories pass (F251, L2849; O/f1/qi-southernWilds.txt.log). Antler-Crown falls once (L2792; O/f1/keep.txt.log).
- Gold leaves come down round the platform (F253; T/e1/again/).
- Tour in World-e2: all pass, 103, with 21 to look at (T/e2/play-southernWilds-10/places-tour.txt).
- The tiger that knows it is followed FAILED in g1: no spot to watch its tracks from (O/g1-play/clever.txt.log).
- Fallen giants, grove, altars and the new wood mix: in the built plan by the report only; no picture seen by me.
- The terror has its own way of fighting, a second one every third blow, and it is in a played pack (L3493, marked done at 07:28 today; code HerdWays.cs, commit 73c6b066).
- Anything built only in the 29 December packs: World-e3 is being built and nobody has seen it.

**Still open** (best first; ledger/OPEN-BY-WHAT-CLOSES.md says what closes each group):
- L2796 L2819 L1282: ring, cord and idol seen from road
- L2814 L2812 L2820 L2839 F257 L2806: giants, hollow trunks, altars, hidden grove
- L2800 L2827 L2827.4 L2813: older wood, not Venom; mossy boulders
- L2848: the clever tiger, check run again
- L2841: idol that answers one's companion
- L2833 F258.1 F258.2 L2835.1 L2835.2: the Watcher's book and bow
- L2847 L2850 L2852 F262: watcher's fate, the oldest stump
- L2802.1 L2811 L1361: stockade, thick roots: one picture
- L2837: low cave under the Elder, owner's yes
- F256 F256.3 F256.7 F256.9 F259.1 L2822 L3791 L3046: clearings, tree houses, hunter's hut
- L3159 L3163: beasts drinking and night beasts to show
- L4444 L0036: one house still hard to enter
- L0084 L3691 L3994: owner's play, ear; this file

**Work order:**
1. Look at the Long Rope Clans and Upperleaf "stands in" lines and both villages. Look; land build if wrong.
2. Pictures of views, giants, grove, altars (L2796-L2839). Look.
3. Run the tiger check with its patch (L2848). A run on the next pack.
4. Watcher's page and stump lines (L2835.1, L2847, L2852). Code; owner reads.
5. Idol that answers the companion, played (L2841). Pack and a check.
6. Cave under the Elder (L2837). Owner, then kit and land build.
