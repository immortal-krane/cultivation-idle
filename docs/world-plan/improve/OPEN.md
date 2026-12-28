# Open points while the 472 entries are built

Found by the helpers, to be settled before the handover. A line goes when it is done.

- Dustwheel's rail is 10 m too deep (record 83's neighbours, two ways out).
- Red Dust: some marks of a course stand at other places (Bittersweet Vale, melon, letters). Does the layout allow it?
- Houses: the client is written (HOUSES.md); whoever works in a converted house looks like family and has no title.
- After every approval: `node scripts/ship-spots.mjs`, then `node scripts/ship-map.mjs`, then the engine is packed again.
- Houses: a shop has no stock of its own (only which of the market's tables opens first), nothing wears out and so nothing is repaired.
- Azure: the way to the Terrace is cut off and wants a stair near [1240,1165]; seven judging games in one land may be one or two too many.
- Azure, to point out to the owner when they read it (new lore): why Lu Changfeng does not draw; the empty nail among the portraits; a false story about the Spur that the elders let stand.
- Sound: 40 named people share 7 voices; no recordings of a loom, saw, potter's wheel or brush; the Music slider moves nothing; a wolf warns and attacks in one breath.
- Cloudpiercer, for the layout: flagged ground at Lowcloud Landing and the Star Needle, steps up to the Man on the Last Step. The storm below on guest day is drawn there by the client.
- Venom Jungle: 15 eyes and 10 kept animals are many for one land; Green Ear, Verdigris Cut and the Camp on Stilts need a way in, the Green Eye its pond; two stalls of the Moth Market sell herbs that the land's day market does not.
- Frostpeak, for the layout: ways in at 130, 146, 147, 151, 159; the Blue Throat's cave. The course test cannot play a course for a sect only. For the owner: the umbrella man asks for seven snowy days, which may be long.
- Blackwind: karma from choices is frequent in the palace (count it over all lands); the boat with no oars carries one way only; walking patrols, crocodiles, crowds and stakes that break are the client's.
- Kunlun, to point out to the owner (new lore): the man on the cliff left the West Door open; the first layer only hints at it.
- Compare the days with the lands' own: `classRace` and `pearlMorning` against the School of Nine Sails and the towns of the Isles.
- For the owner: 453’s race is decided by skill and choices, not steered; no pearl exists as an item; Shen Gui at the Great Lamp says "We have not finished asking".
- Not goods in the game yet: driftwood, salt, shore weeds, amber, eels, goose eggs, flour.
- People: each sect's shares of the day (`SectDay.cs`) are a reading of `sects.ts`, for the owner to look at; no loom out of doors and no movement for work on a boat.
- Blender is done for now (25 Dec, 06:06): the five sets are built and looked at, near and far, and the Sand Reader’s three rooms from inside. None has been seen in Unity.
- Southern Wilds: the oyster water is missing in the world; harbour day has no market of its own.
- Chess (24 Dec): the engine and the table are written and joined (`BoardTable.cs`, `Folk.cs`), never seen in Unity. How strong the six are against a person nobody knows. Red Dust’s Ah Chang and Ah Duan could have a board too.
- Two boats: Gong of the Isles gives one only to whoever has none, and makes any other better. My decision, for the owner to read.
- Windmane Flats: the herd cannot be seen until the game has a body for a horse. For the owner: one horse made with Meshy (credits) would also serve the stud, the ring, wagons and caravans.
- Every price in a door page now stands under the name of the goods. Seen by tests only.
- When a town is built again many houses and doors move: run the insides’ check and the layouts once more (BUILD-ORDER.md).
- Asked for and left out with a reason ("On purpose:" in the records), the larger ones for the owner to know: fights inside houses and halls, sharp or serious bouts at places (only friendly ones), several houses of one's own, a mentor by name in halls, freight in one's own boat, steering a race, pearls, water, salt and flour as goods, blessings with a bonus for a time, shops with a stock of their own.
- The records' `left` lines now begin with "Unity:" (look), "Code:" (missing), "Layout:" (a row) or "Owner:" (theirs).
- **Approved by the owner in this session, 25 December 2026:** "Yes to all. I approve places, days, rumours and interiors, and use Unity between the overhaul's turns." So all five `APPROVED*` lists are filled, land by land with tests after each; Unity when the overhaul's coordinator says the editor is free, after UNITY-FIRST.md. Not covered: merging into main, deploying, Meshy. Packs that write saves 171 or 172 are played with test cultivators only.

## Found on 25 December

- **The eighteen small orders have their spots now** (`shared/world/order-spots.json`, 25 Dec), with every step of their 15 errands, and so have the Returning Lamp’s people; on paper, not seen in Unity. They are not on the map, since a mark there needs words. Smaller than `sects.md` wished: White Reed 6 houses of 10, Winter Seal 3 of 11, Broken Oar 6 of 12, the others in LAYOUT-FIXES.md. Two Scales’ parcel “to the next land” ends at the last stretch of the road, because the game looks for an errand’s steps only in the land one is in. Stone Ox’s high farms are not built: the load goes from a barn in Hornfold. The Weeping Stele’s text (`lamp.stele`) has no place near it, and the sect’s history (`lamp.history`) has nobody who tells it, since Shen Gui stands there with other words.

## Found in Unity, first turn (25 December: Azure Foothills and Willowmere built and played)

- Azure: 37 buildings of the sect's districts found no room (azureGuestHouse, sectDorm, sectHall, sectHallSide, scriptureTower and others). Look at the shelves, then ask for fewer or for more ground.
- Azure, insides with a place nobody can reach: farmHouseC (-105/-680, a bed), inn (102/13, a stool), shopCommonA (-8/-55, seats), shopPoorB (131/75, standing places).
- Willowmere: Hoofmarsh Stud's returned calves and the Rain Cup Spring's polite disciples name no model, so nothing is put down. Low roofs under the lake (`roofsBelow`): no dry ground to come in by.
- Willowmere, `ninePaddleLanding`: Qian Shan and the race board have no spot in sight from the way in.
- The two orders in Willowmere have houses, beds and people in the land; the play-through says the engine tells nothing of them as places. Expected (an order is no place), so the check should skip them.
- The map draws rough roads for Azure when `unity/out/azureFoothills-roads.txt` is missing.
- Willowmere: Yu's Bee Cliff shows a large green slab at its back; the goose drover has no geese in sight; the path at Willow Staff Hall fades in the grass.
- Mended, and to watch in every land after these: a wild grove before a new place's door (`OpenSpots`), and a place that is a road or a meadow and lies in a wood (`openGround` in the land's plan).

### Mended on paper after the first pictures (25 December, afternoon)

**None of this has been seen in Unity yet.** Each line says what to look at when Azure and Willowmere are built again.

1. The Tipsy Heron, outside: its great house is now the game's `inn` (14.4 x 8.6, two storeys), so it no longer looks like Willow Staff Hall; a cup on an iron arm hangs beside its door as the sign. `WornGround` (LandSpots.cs) wears the ground bare from the end of a new place's lane to its doors and before each door, in every land. **Look:** that the inn stands, that the sign hangs on the wall and not in the air (its place is reckoned, not measured), and that the footpaths of the other places look right.
2. The Tipsy Heron, inside: the inn's room has a counter, tables, stairs and beds, and is lived in as an inn (a keeper, guests from morning till late). **Look:** a picture at eight in the evening.
3. Willow Staff Hall: bare ground from the gate past the posts to the door, round the eight posts, and before the hall (`worn` in the land's plan).
4. The goose drover: eight geese beside him, from eight in the evening till midnight, when he is there. **Look:** by night. By day neither he nor his geese are there, so a picture by day shows the meadow only.
5. Yu's Bee Cliff: the slab was the back of our own model `hiveCliff`, one flat green sheet from the top edge to the ground. Its back is now rock in broken steps, green on top. Built again in Blender on 25 December (`--set twolands --keep-sheet`; no other model of the set changed): two broken steps, grass only where it lies flat, the hives where they were, and what stops the player follows the steps. **Still to do:** to be seen in the land.
6. Heronwatch, the white patch: the likely cause is shore foam on a shelf. Between the left houses the bed lies level, at about half a metre under the water, and there the line of surf turned the whole shelf white at once. The levelled pads under the houses there are at the same height as the bed was before, so they are not the cause. `Water.shader` now draws surf only where the bed leans; `-oldsurf`, or the global `_SurfOnShelves` at 1, brings the old surf back for the same view. If ordinary beaches (one in Azure or Willowmere, one on the Coast) lose their foam, the rule stays off and the shelf is mended instead. **Look:** the same picture again, and an ordinary beach, which must keep its surf.
7. "Merchant town", "Riverside town" and "Mountain village" are main's own names of today (`foothills.json`), not ours and not placeholders.

**The four wrong insides in Azure (built 26 December):** shopCommonA and shopPoorB pass by themselves, now that the houses stand as today. The inn at 102/13: nobody got between the stools and the counter to the last table (0.54 m, a body needs 0.74); the two tables on that side are narrower now. farmHouseC at -105/-680: a bench stood half before the bedroom's doorway; it stands further in. **One is left:** resCommonE at 109/-69 (row L0036 of the overhaul's list), whose steps catch the check at their very edge; two of its four places are walked to through the same door, so one gets in.

**The 37 sect buildings without a room to stand:** the Foot of the Stair 2, the Three Shelves 2, the Inner Court 17, Sword Peak 2, Artifact Peak and its bridges 4, Trial Peak 3, Supreme Peak 2, the Seclusion Terrace 5. They are not built at all, so no door stands shut. **They are nothing lost:** they are buildings the expansion asks for beyond today's (`DistrictHouses`). Compared with main's build of 24 December 20:08, the sect's thirteen parts have the same buildings, 144 on both sides, and both lack the same two (a summitPavilion on Supreme Peak, a sectDormGreen on Trial Peak): that is main's own old gap. No group of buildings has fewer than main; the town has 273 on both sides, only other kinds of house among them. Why, from the report of 26 December (each place tried, in percent): on the peaks it is the slope (Sword 75, Artifact 75, Trial 78, Supreme 74 to 77, the Seclusion Terrace 95 too steep); at the Three Shelves 63 too steep and 26 too near to something; at the Foot of the Stair 32 and 44; in the Inner Court 32 to 43 too steep and 45 to 56 too near to what stands. **To choose:** ask for fewer in the Inner Court (17 of the 37) and let the peaks be, or level more ground, which changes the peaks' look.

**Houses other than today's: none in Azure (26 December).** All 1,349 of today's buildings stand on their spot, of the same kind, not mirrored; 48 new ones beside them. The last three (a farm with its barn at 909/155, a store at 1051/284) had moved because the mining road chose its way over ground a new place had levelled; today's roads now go by today's ground, and the new lanes are laid after today's houses, lone places and footpaths (NewLanes.cs).

**No room in Azure for what the plan puts down:** one smithy of four (167 W 81 S: it would stand across a neighbour's wall), three night stalls of ten (30/-64, 87/-64, 76/-59: yard walls), one road shrine of two (226/-126: it lies in the water), five things. The rest stands, 11 of them up to a metre from their spot.

**Rooms as caves:** a cave gives no stones and no things, only what one understands there and a day's lesson in mining or beast taming. All of that is had once by a cultivator (the lessons once a day) over all caves together, so the cave behind the fall and the mill cellar add nothing to what a land gives. `src/steam/rooms/caves.test.ts` holds it: a second cave, and saving and opening again, give nothing twice.

## Willowmere built and played (26 December, 07:41)

Everything below was seen in Unity's editor. None of it has been in a packed game.

- **Houses:** all 533 of today's stand on their spot. Eight in Reed Landing are of another kind, as asked: three `resCommonI` became `wtLoftHouse`, three `resCommonC` became `wtBoardHouse`, one `resCommonG` became `wtTallHouse`, one `farmHouseE` became `wtReedCottage`. 110 new buildings stand beside them.
- **Checks:** 164 ways to places and 204 roads walked, none cut short; 546 open buildings, every place in them reached; no step at a border; no walk through a thing; nobody in the villages, the town or the staff hall without a way home. Play checks: 67 passed, 0 failed, 6 to look at (all expected but the two below).
- **People:** Willowmere town has 738 people about where today's game has 796. Not explained in full: 52 were taken out of corners nobody can walk into, against 27 today. The five villages have 281, against 274. In the whole land 1,105 people have a door of their own (today 1,129), and two on the lake at -2975/-181 have none and leave out of sight.
- **Open:** Heronwatch's bank (about -3431/-180) is a spit of level ground that drops 1.6 to 2 m sheer into the lake in one-metre steps, so its edge shows as a zigzag from above. No plan of a new place lays it. The cause is not known.
- **Open:** `ninePaddleLanding`: Qian Shan and the race board still have no spot in sight from the way in.
- **Settled, 26 December:** the water-town houses stay in Reed Landing. The owner saw the before and after pictures and typed "Yes, keep them" to the coordinating session (`OWNER-DECISIONS.md`). Reed Landing only: the town and the other villages keep the houses of today. For the record: Reed Landing's change shows from the water and hardly on its main street, for 36 of its 44 buildings are as they were.
- **Azure Foothills was not built again** after the last builder changes (yards of places built round a court are worn bare and kept free of trees; a lane's first point moves off a farm or a fence). Its results stand for the build of 02:03, and its play checks for the one before that.
- **Not looked at closely:** the drover's geese by night, the willow hollow and the mill cellar, the two stages. The Coast is not built in this copy.

## Mended on paper after the first two lands (26 December, morning). Written and compiled; none of it seen in Unity yet

1. **Tree in the smithy (`azure-smithy-1`).** The yards were planted before the smithy was set into one. `OffNewGround` (`LandMends.cs`) now fells yard trees and bushes on the ground of every new building, in all lands. Each build counts them in `unity/out/<land>-mends-check.txt`: new buildings must show 0.
2. **Heronwatch's bank.** The step is the carving of the lake (`FoothillsGround.cs`, `Water`): it raises the shore to 0.3 m over the water, and where the land under the lake already lay deep, the next metre was 1.5 to 2 m under. No new place makes it. **Today's game has the same**, height for height (read from both builds' ground files). At the height of the sea: Willowmere 119 stretches of 40 m, Blackwind 179, Ghostlight 83, Red Dust 28, Venom and the Isles 27 each, the Battlefield 24, the Coast 16, and fewer elsewhere; Azure's 21 are partly its gorge. The bed now goes down at 0.45 m a metre from the bank (`Foreshore`), over about 4 m at Heronwatch. The same check file lists shores that still drop sheer.
3. **The fall's boulders.** They wear the cliff's own rock now (`own_cliffRock`, `Crag.shader`). Only `fallMouth.glb` changed.
4. **The Tipsy Heron.** Twenty groups of jars, not seven, round five buildings: three stay, each at a wall. A layout can say `"fewer"`.
5. **Red and orange dots at Reed Landing.** Flowers and flower clumps at their true size, about 0.7 m across (measured against the houses in the picture). The far version is not enlarged. Nothing changed.
6. **Willowmere town's 58 people.** 50 are missing in the village part, 8 in the city part. The town's rim had 417 field rows and has 332, because new yards took their ground, and half of all beds have a gardener: 60 bed workers fewer, 5 sellers more, 5 others more. The plan now says `"rimBeds": 417`, and what is lacking is dug farther out. The 8 in the city part are 6 people talking, 1 walking and 1 seated; **why is not known yet**. Besides, whoever works where no one can walk in is given the nearest free spot for the same work (`Resite`), instead of being taken out. People on benches far from any house still go, as in today's game. **To count after the build.**
7. **Nine Paddle Landing.** Qian's first spot and the race board were on the steep edge of the bank. Both are on level ground now, and the board has a board to be seen (`wtNoticeBoard`).
8. **Not mended:** resCommonE at 109/-69. The check's body catches on the corner of the plinth outside; the cause has to be seen in Unity.

**The next two lands: Venom Jungle, then Ghostlight Fens** (`BUILD-ORDER.md`). Their plan patches are on, and `light-isle` with its check for Ghostlight. The layouts run dry with nothing changed: Ghostlight 17 clean and 4 flagged; Venom 25 clean, the few others flagged as before (steep ground at the sect); nothing impossible. All pieces they ask for are in the kit. Today's houses: Venom 157, Ghostlight 143 (`unity/out/keep/<land>-today.txt`).

## The first four lands, finished in the editor (27 December, 04:00)

Azure Foothills, Willowmere, Venom Jungle and Ghostlight Fens stand with everything mended, and the world is joined from them. **Not tried in a packed game.**

| Land | Today's houses | New | Ways to places | Roads | Insides | Villagers (today) |
| --- | --- | --- | --- | --- | --- | --- |
| Azure Foothills | 1,349 of 1,349 | 48 | 170, none cut short | 164, none | 1,091, none wrong | 443 (399), sect 263 (265) |
| Willowmere | 533 of 533, eight of another kind at Reed Landing | 110 | 164, none | 204, none | 546, none wrong | 775 (742) |
| Venom Jungle | 157 of 157 | 149 | 172, none | 268, none | 261, none wrong | 321 (278) |
| Ghostlight Fens | 143 of 143 | 73 | 240, none | 166, none | 153, none wrong | 249 (258) |

- **Played** with a test cultivator, all four in one go: 385 passed, none failed. Pictures: `F:/AscendantDao-expansion/pictures/after-9` (`views`, `views2`, `views3`, `play`).
- **Cloudrest's east gate:** the bridge's own balustrade stood across the mouth of the new quay, so the guardroom's stair door could not be reached. `bridge_avenueEW` has an opening there now (`bridges.py`, "quay"). Walked from the bridge to the guardroom and back, and out through the gate. **Main has the same bridge and the same quay: its next Azure build needs this too.**
- **A person or thing whose spot had become a steep bank was never there** (Elder Qu, two things at the Last Dry Bed, and three more). `School.Beside` puts them on the level floor beside it.
- **The two lanes from Venom Jungle** to Rustwater and the Envoy's Tomb crossed a corner of the Battlefield. New lanes keep to their own land now and go all the way. The Envoy's lane runs beside the flat stand-in ground until the Battlefield is built.
- **Open, small:** four mountain houses in Venom Jungle are too steep for a mount (5679/-6116, 5671/-6127, 5665/-6137, 7467/-5618), fine on foot. One fire basket has no room (4810.7/-5353.5). The basket is left out; the things that had no model have what they need (below).
- **Open, small:** the light island. It comes up, holds and goes as it should (13 of 16). Two of the three others are the check's: it takes for granted that no beast waits on the rock. The third: a beast left on the rock does not bring the island up when one comes back by day from another land; the beast comes to its rider instead, so nobody is left.
- **Elder Qu's evening spot** (5653/-6134) is at 68 m, under the yard. Not walked from the yard.
- River islands and marsh shores have the same sheer edges in today's game.

## After the coordinator's look (27 December, morning). Written, compiled and tried outside Unity; not seen in Unity

1. **The green sheet beside the Envoy's lane** is the border: the view stands 1 m from it (2048 E), and all that lies to its left is the flat stand-in for the Battlefield, not built here yet. It goes when the Battlefield is built; look again then.
2. **The gully before Elder Qu's doors:** new level floors at different heights lay side by side. A stone wall now parts them, with steps where the floors would be cut off (`TerraceEdge.cs`, `LandTerraces.cs`). The Ninth Jar House's front row is on one level, with two flights up. So is the yard of the Last Dry Bed. The same code serves all lands: Venom Jungle gets walls at 14 places, the Fens at 3, Willowmere at Heronwatch.
   At the beast kennels and the beast track one floor each was still cut off on foot. Mended by height: the kennels and the bird loft stand level with their yard (61 m), the seats are raised to 57 m and the trial ring let down to 58.5 m, with two flights of steps. Tried on today's ground with the new floors laid on it: nobody is cut off.
3. **Ground in ridges.** Where a floor's rows fell on exactly half a metre, the builder skipped every second one: ridges a metre wide and up to 8 m high, at the beasts' places in Venom Jungle most of all, and very likely Heronwatch's zigzag bank. Mended (`EvenStart`). **Main's Mirage Sands has it at the lake's far shore (6484 E, -3441 N)** and needs `LandGorge.cs` and `NewLanes.cs` from here at its next build.
4. **Seven bare places of the Fens** have what belongs to them, each something else: 671 things with the sedge, at most 17,000 triangles a place, and reeds in the shallows.

All four want one more build of Venom Jungle, the Fens and Willowmere. What comes next: `NEXT-TWO.md`.

**Accepted by the coordinator on 27 December.** It also asked, and this is how it stands (written and compiled, not seen in Unity):

- **The forge at night.** The bricks' joints did not glow by themselves: the light stood inside the mouth, level with the wall, and caught only the edges of deeply cut bricks. It stands 1.5 m before the coals now (`FoothillsLight.cs`), and the brown brick is cut less than half as deep (`FoothillsKits.cs`). Every hearth and chimney of that brick changes a little with it.
- **The five things without a model** need none. The jar in the Green Ear goes by a rule of its own, and the two polite disciples are people of the place. The crane beside the hide and the three calves have the bodies of the wild ones (`Resting.cs`), and the high steam on the longest night is the hot pools' own.
- **Hot pools and works' chimneys** steamed and smoked in three lands only: `Hearths.cs` looked nowhere else. The Fens' seven pools and two kilns and Venom Jungle's smelter would have stood cold; so would those of Red Dust, the Blackwind Marsh, the Soul Valley and the Leviathan Coast. All nine lands are looked through now.
- **Left out, by its word:** the fire basket in Venom Jungle that has no room.

**The hard edge of the tall grass** (B4), drafted: over the last three metres or so before bare ground, a road, a house or water the grass gets shorter and thinner, and its line is ragged (`Core/GrassEdge.cs`, `GrassTile` in `FoothillsPlants.cs`). Cost: two more kinds of tuft in the terrain, of the same mesh and material, so up to two more draws for a 32 m square that has an edge; no more tufts than before (3 in 100 fewer beside a road and a yard). Paths narrower than about six metres between two roads have low grass throughout. Look at it in Mirage Sands and the Thousand Isles first, by day and close to the ground; if it is good it goes into every later build.

**To look at, at the next build of each land**

- Mirage Sands and Thousand Isles: the grass edge at a lane, a house and a shore, and the frame's cost beside today's.
- Azure Foothills: the `az-forge` views at night.
- Venom Jungle: the Ninth Jar yard; and Elder Qu's walk to the evening place without stopping at the new wall.
- The Fens: steam over the Warm Pan by day and by night, and high on the longest night; the crane with the crooked toe beside the hide.
- Willowmere: the three calves at the Hoofmarsh; a picture of the mill's cellar.
- The Battlefield: look at `vj-envoy-lane` again once it is built.

Built again on 27 December; both are still so.

- **One town house by the east gate** (`resCommonA`, 287 E, 38 N) has a doorstep too steep for a mount: 0.75 m in a metre. Every farm door is mended (build of 26 December, 21:40). In Willowmere the same at one `wtReedCottage` (-3628 E, -2176 N), 0.84 m.

## Mirage Sands and the Thousand Isles (27 December, 05:20 to 09:05)

Built, joined, checked and seen in the editor with a test cultivator; not in a packed game.

| | Mirage Sands | Thousand Isles |
| --- | --- | --- |
| Houses of today on their spot | 331 of 331 | 225 of 225 |
| New houses | 12 | 60 |
| Roads cut short | 0 of 160 | 0 of 72 |
| Lone places cut short | 0 of 140 | 1 of 130 |
| Ground in ridges | 2 spots of 1 m² | 83 and 21 m² under water by the quay, the same in today's game; eight spots of 1 or 2 m² |

- [ ] Isles: the way back from the Minor Spirit Vein stops 0.9 m short, at 10274 E, −3470 N.
- [ ] Isles: 12 things of the plan found no room (the report names them); 3 people have no way home.
- [ ] Isles: `diversHouse` has nobody inside who can be checked from the door (three rooms), `hmIslesHall` at 9225 E, −2081 N has two stone lanterns before the door. Not looked at yet whether today's are the same.
- [ ] Mirage: in three red tents the sand touches the floor (1 cm at most). Sun Pagoda: only 9.5 m of open ground before its door.
- [ ] Isles: the water shows a straight edge at −1536 N and at 9984 E. Beyond lies a land that is still the rough sheet here. Look again when it is built.
- The round of play: 93 of 94 passed. The one is the Late Boat, a boat at sea, where standing in water is right.

**Accepted by the coordinator (27 December). For these two lands' next build, not a build of their own, in this order:**

- [ ] The rooms marked WRONG at the divers' house, the isles hall and the Sun Pagoda, against today's game (main's divers' huts have been walked in and out).
- [ ] The three people without a way home, the 1 cm of sand in the red tents, the ore vein's way back.
- [ ] A dark blue patch with a hard edge on the pagoda's beach (`ti-pagoda-air`, `ti-pagoda-stair`): a hole in the shallows, a basin, or the seam at −1536 N?
- [ ] The straight edge at Nine Sails (`ti-ninesails-air`): prove that it is the seam, then put it on the list of the land that closes it.
- [ ] The pearl stair stands loose in the water: let it reach the sand, or say why not. *(27 December: the stages of the Pearl Stair, the Unlit Steps and the Quiet Oar slide 3.4 m in to the sand, on paper; seen after the next build.)*
- [ ] The dry river bed reads as dunes: cracked mud, rounded stones, a dead boat or roots along the banks.
- [ ] Mirage: the bright green bushes on the dunes. Dry, grey-green or straw-coloured away from water; green only near it.
- [ ] Mirage from the air: fine even stripes over all dunes (`ms-dunes-air`). If the ground picture repeats, break it up at a distance.
- The mends for the Sands (dry bushes, ripples in fields, a deeper bed with stones, roots and ribs) are in the code and in the plan since 27 December, 11:20; compiled, not built and not seen.

## Venom Jungle, the Fens and Willowmere built anew (27 December, 09:12 to 11:10)

With the walls, the ridges, the dressing, the soft grass edge and the giant trees' bark. Seen in the editor, not in a packed game.

| | Venom | Fens | Willowmere |
| --- | --- | --- | --- |
| Houses of today on their spot | 157 of 157 | 143 of 143 | 533 of 533 (8 at Reed Landing in the water-town kind) |
| New houses | 149 | 73 | 110 |
| Roads cut short | 1 of 268 | 0 of 166 | 0 of 200 |
| Lone places cut short | 0 of 172 | 0 of 240 | 0 of 162 |

The round of play: 263 passed, none failed. Seen: the Ninth Jar's yard with its walls and steps, Elder Qu's evening spot, the mill's cellar by its stair, three calves at the Hoofmarsh, the forge on Artifact Peak at night, the hollow tree and the Mother Tree with bark.

- Nobody with a day of their own walks across in view: they stand at the next place once nobody looks (`School.Live`). So Elder Qu cannot stop at the wall.
- Venom's 583 spots of ridged ground are today's own rock: 557 spots there, 549 by the same count here (`tools/ridges.mjs`). The one new patch, 25 m² at 4650 E, −5270 N, is the bank of the sunken way through the head's court.
- [ ] Nine Paddle Landing: the third cottage's door has a step of 1.2 m for a mount. Three floors are levelled in `scripts/spots-layout/willowmere.json`; they come with Willowmere's next build.
- [ ] Venom: the lane to the Leech Doctors, coming back, stops 3 m before its end at 7287 E, −5249 N. The upper house there has a drop of 12 m before it for a mount. 23 people have no way home.
- [ ] Venom: `stiltHouseB` at 4453 E, −5090 N has the mark WRONG in the rooms' check.
- [ ] The Fens: 33 things of the plan found no room, nearly all of them reeds.

**Accepted from the pictures by the coordinator (27 December). For the next build of these three lands, nothing urgent:**

- [ ] The grey-green smudge with a soft edge on the south side of the giant willow's mound (`wm-willow-front-s`, `wm-willow-air`). It was there in the round before; perhaps the rock colour of a steep slope. Find out.
- [ ] The stream below the stilt camp turns into a flat white sheet with a straight edge where it meets the blue water (`vj-stilt-camp-air`). Look from the ground too.
- [ ] The stone path on the hill of the Fens' market begins and ends in bare ground (`gf-market-boards-air`).
- [ ] Grass edge at the hall and the stud: a few short tufts in the bare strip, if the cost allows.
- [ ] The heap of sand hard against the grass beside the tomb (`vj-tomb`): meant or not?
- [ ] The three calves: play the deed that brings them once. So far their showing was only switched on by hand.
- [x] The new grass edge timed in quiet, twice (27 December, 12:18, editor, 1094 x 647, High): medians 4.5 to 6.8 ms at the six spots, none clearly dearer. Not the packed game's numbers.
- Build lands one at a time while a packaged game runs beside: free memory fell to 1.6 GB, the line is 1.5.

## Layouts tried for the next two lands (27 December, before any build)

- Leviathan Coast: 258 of today's 258 houses stay. Four things find no room (oars and driftwood at the Broken Oar, a salt pan at 10464 E, 1584 N, a sail frame at 9927 E, 292 N).
- Blackwind Marsh: it stopped at three places of the Blood Moon palace whose own walk had one point; the layout and the builder skip such a walk now. Then 3 of 156 houses moved (lone stilt houses drawn by lot, "waterside"). The cause: the marsh's water was made with the new lanes and the new things on posts, and the lane to the Stake Field dried a bank. The water comes from today's roads and posts only now (`LandMarsh.cs`), and all 156 stay. Five mangroves stand farther west since.
- Found beside it: six of the Stake Field's eight patches and a long hall of the palace island found no room. The patches may lie edge to edge now, the hall stands 8 m farther south.
- Rule: a new thing on posts stays out of the circles of the plan's "waterside".
- Mirage Sands with the new ripples: 331 of 331. The ripples of the two wide dune fields are drawn anew only after the villages stand (`LandPatches.cs`).

## Finds hidden in their landmark (found by lands-13-16, 27 December)

- [ ] In every land but the first one built in a Unity session, `FindsAtTheEdge` looks among the land before's things and leaves a find's model inside its landmark. The reports fit: the line "its model stands at the edge" is in the Leviathan Coast and Venom Jungle (first of their session) and in no other. The mend is in the code since 27 December, 15:05 (`ForgetSquares()` at its start, `FoothillsSites.cs`; compiled, not built). Blackwind Marsh, Mirage Sands, the Thousand Isles, the Fens, Willowmere and Azure Foothills need their next build with it.

## Leviathan Coast and Blackwind Marsh, first build; Sands and Isles again (27 December, 13:06 to 14:49)

| | Coast | Marsh | Sands | Isles |
| --- | --- | --- | --- | --- |
| Houses of today on their spot | 258 of 258 | 156 of 156 | 331 of 331 | 225 of 225 |
| New houses | 35 | 82 | 12 | 60 |
| Roads cut short | 1 of 130 | 7 of 208 | 0 of 160 | 0 of 72 |
| Lone places cut short | 4 of 158 | 5 of 314 | 2 of 140 | 1 of 130 |
| Borders with a step | 0 of 86 for all | | | |

For the next build of these lands:

- [ ] Coast: the lane to The Man Who Owes a Boat stops at a house at 10577 E, 1667 N. Standing Water's boardwalk stops 0.5 m short at 10534 E, 1868 N. The way to Ironwood has crates in it at 10671 E, 567 N.
- [ ] Coast: the Broken Oar's cottage at 10891 E, 2270 N had its door 1.5 m over the street: its floor is 0.9 m lower and the one before it 0.6 m higher now, on paper. Look at the junk on the hill (10278 E, 600 N) and `resCommonF` at 9886 E, 320 N.
- [ ] Marsh: lanes that stopped at a boardwalk's rail or a house: the Rope Shrine's and the Boat With No Oars' get a plank way down, the Basking Banks' and Nine Shade's go round what stood in their way. On paper.
- [ ] Marsh: the palace's west round is shut by the long hall that moved south (-2542 E, -3297 to -3320 N). It needs another spot. The boardwalks at -2520 E, -3290 N and at -2711 E, -3268 N stop at a house.
- [ ] Marsh: nobody gets into two houses of the Cold Row (doors 0.9 and 1.7 m up): level floors are laid under both, on paper. Stubborn Hollow's `wtMarshHouseA` at -1532 E, -2531 N stands on level ground and still cannot be walked: look in Unity. Eelmarket's `wtMarshHouseD` at -1452 E, -3889 N is one of today's houses.
- The Marsh's other rooms marked WRONG (towers, stilt houses, reed huts, pavilions) can be walked in full; they stand over water, and the check misses a way in from a street. Not compared with today's game: main has no such list for the Marsh.
- [ ] Sands: `a man who followed the second oasis`, a prop in the way at 7522 E, -2682 N.

Round of play: 282 passed, 4 "on dry ground" (the night market, the raft and the Late Boat float, as meant; the fishing woman is the next point), 2 to look at. Pictures: `F:\AscendantDao-expansion\pictures\after-12\` (coast.jpg, marsh.jpg, sands-isles.jpg).

Seen in the pictures:

- [x] The landing stages of the Pearl Stair, the Unlit Steps and the Quiet Oar reach the sand.
- [x] The palace's long hall in the west moved again (-2557 E, -3306 N, on paper): today's west round runs where it stood.
- [x] Coast: the fishing woman stands on top of her sea stack, 12 m up, as meant; the check's "not on dry ground" is right and no fault. A picture from near is still wanted.
- [x] Coast: Standing Water's boardwalks lie inland along its lane (10470 to 10530 E), so none shows at the tide posts.
- [ ] Coast: the ship on the hill is hidden by trees from the south (10272 E, 608 N).
- [ ] Sands: the dry bed still hardly reads as a bed: the mud shows only on its east bank. The ripples from the air are softer, but still stripes.
- [ ] Isles: the dark blue patch at the pagoda's beach is still there.

**The coordinator on these four (27 December).** Coast, Sands and Isles are accepted. The Marsh is accepted in looks and stays open until the long hall is off the west round and rebuilt; it goes first in the next turn.

- [ ] The sand heap in green lands (`bm-tomb`, `vj-tomb`, the Barrow That Floats): a second look of the piece is built, earth under grass and grey stone (`tombMouthTurf`, set `turfed`), and the Marsh, the Jungle and the Fens wear it (`wears` in their plans). Not seen in Unity.
- [ ] Coast, Third Tide Cave: eleven rocks behind and beside it, on paper. The black square at its foot: look from near.
- [ ] Coast, Sheltered Garden: the rest of its ring stands, plainly fallen in places, with 34 flowering bushes inside, on paper. Nothing within three metres of a mark or a bed.
- [ ] Coast: ship on the hill: two clear views through the trees, on paper. Blue fire burns only after a storm and the boat is built by the deed, so those two views showed what is right. Marsh, the lotus: it stands there; nine clumps of leaves more and a clear view from its lane, on paper.
- [ ] Marsh, Rope Shrine: looks pale and half see-through in the water. From near.
- [ ] Sands' bed: five heaps where it turns, and grey mud painted by the metre (`soil` of a patch): the colours lie on a grid too coarse for thirteen metres, which is why it never showed. In code and plan, not built.
- [ ] Isles: the dark blue patch: found. The beach runs into a square of sea that no land owns, where only the coarse sheet lies; the straight edge at 9984 E is the same. Main has both. The Isles take the two squares now (`seaSquares`, `tools/shore-cuts.mjs` finds such places). **Try the layout for today's houses before the build.**
- The hard zigzag foam at the shore is known in main as well.

## Stopped here, 27 Dec 2026, about 21:00 (the owner paused)

- Unity was closed in the middle of Blackwind Marsh's build: its folder in `World/Built` is half made. Build it again before anything else opens it.
- Trials 55, all 13 lands beside today's game. Clean: Blackwind Marsh, Leviathan Coast, and Kunlun but for the carters' halt (4 m).
- Mended on paper, not tried again yet: Mirage Sands (wells 8 and 9, a meeting place), Ghostlight Fens, Willowmere, Venom Jungle (a tree house), Azure Foothills (the ferry, `ferryAt`), Thousand Isles (the shark's ground by the boardwalk), Ember Wastes (a sleeping hall moved, a lane bent), Soul Valley (two lanes bent).
- Not mended: Red Dust (82 houses of today elsewhere) and Frostpeak (203). The yards of the new places are levelled before today's roads are laid. The change is written and not put in: `unity/out/keep/latesites.mjs` (run from the worktree's root, then compile, then trials 56). After it look again at Ember's house at 6135/-1727, its smelter and small vent, Frostpeak's clearing 0, its plot by Pinewatch and its springs, Red Dust's caravan yard and carriers' shade.
- Azure's Peachwood (spot 17) is still open; the next trial prints the true reason.
- Ember's Folk points 6334/-1631 and 6304/-1627 lie in the pill court: look at them.
- The places' tests, `ship-spots.mjs` and `ship-map.mjs` were not run after today's lane changes.

- Cloudpiercer, before its build: move `stairFoot` from [8466, 3040] to [8470, 3045] (the stele stands in the stair; found on main, 43906993). After each build run main's `unity/tools/exact-overlaps.mjs`.

## 28 Dec 2026, just after midnight

- Built again and beside today's game with nothing lost: Blackwind Marsh, Leviathan Coast, Mirage Sands, Thousand Isles, Ghostlight Fens, Willowmere, Venom Jungle. None of them is walked in play yet.
- Red Dust's 82 houses: the cause is the gentler foot of a river island at 3990/-1040, beside which the Ember road is bridged. The mend waits for the builds to end; it is not proven.
- The Coral Shallows find no ground for the shark (0 of 657 spots): they stay where they are today.
- Meant to differ from today: Kunlun's hall of the third lesson (another front) and the Goldsteps boat (at a pier). Try the boat both ways.
- Red Dust's kit sheet changes: no new `redland` files into Unity before Red Dust is built.
- Main builds no lands any more, so its builder mends belong in these builds. Check them against cleanup-1-4's list.
- Mirage's field fences cut into five of the nine wells. `RailsOutOfPlaces` leaves those stretches out; compiled, not tried. Build Mirage again, then `exact-overlaps.mjs --all`.
- The shark's sixth patch (`shark-by-what-stands`) is in, not tried. Good line: "The Coral Shallows moved 22 to 45 m". Then build the Isles again.
- Cloudpiercer's `stairFoot` stands at 8470/3045 in the plan now, not built.
- Frostpeak's bell has its lane round the temple and its wider knoll again (main's plan patch). If the trial moves a house of today, take the knoll back.
- 28 Dec, 01:25. Red Dust's houses: proven in trial 60, all 1,113 stay; it was the river island. The caravan yard and Ember's Slagfoot smelter are pinned now; both lands need a trial.
- Frostpeak: the wider knoll dealt 203 houses anew, so knoll and lane are today's. A late lane, `bellRound`, leads round the temple to its doors; needs a trial. If it fails, today's steep footpath stays.
- Azure: a trunk lay across today's way to the Peachwood; moved 4 m. Needs a trial. `sectStair` and `sectSpan` are missing from every trial list and come with the build.
- The shark has water at 9323/-2173 in the trial, 0.59 m deep, 0.11 m more than it needs. Look at it there.
- Close and open Unity after every four lands: it and its helper grew to 18 GB.
- 28 Dec, 01:45, trials 61: Azure, Red Dust and Ember Wastes are clean and may be built (Azure's ferry footpath starts 3 m from today's).
- Frostpeak: `bellRound` failed (254 m long, and it pushed the bell keepers' hall 27 m), so it is out again. L1207 stays open: the last bit to the bell is today's 45% footpath. The three lengths of wall under the wider knoll (L1953) are out too, they would stand across that path; the two lanterns stand at the end of today's lane. Needs one more trial.
- 28 Dec, 02:25. Built with nothing of today lost: Thousand Isles (the shark by its water), Mirage Sands (no fence in a well, 0 of 68 places touch something), and for the first time Kunlun and Soul Valley. None walked in play. Left: Azure, Ember Wastes, Frostpeak (after a trial), then Red Dust last, once its new kit sheet (`redland`) is there.
- 28 Dec, 03:35. Azure is built, all of today in place (one ferry footpath starts 3 m on). Ember is built but must be built again: four homes in Cinderforge (6112/-406, 6121/-589, 6036/-593, 6171/-548) turned from the smithies set before their doors and became shops; `Shut` in FoothillsKits.cs lets no new thing turn a house of today now. Look at those four doors after the build ("on foot from the streets" in the report).
- Trials 64: Frostpeak, Fallen Battlefield and Ember are clean. The Battlefield, Cloudpiercer and the Southern Wilds have their places and main's plan patches on.
- Cloudpiercer: Nine Gaps' lane keeps 28 m from a Thunder Crystal now. Southern Wilds: four houses of Broken Oath Cove make room for the way to a tamer's egg box, no yard near Reedmere's plot (`plotsFree`), and the Tents of Long Grass moved 85 m inland, for their main tent lay beyond the edge of the world. Both lands need one more trial.
- Footpaths: `lone-today.mjs` only looked where a path begins. `unity/tools/paths-today.mjs` compares length and steepness too: 2 of 108 were worse. Both hold today's own line now (`"way"` in the plan): the bell keepers' hall in Frostpeak (142 m with a climb nobody can walk, for 90 m flat) and the Pool Without a Reflection in Soul Valley (524 m for 380 m). **Soul Valley must be built again for it.**
- Ember's smithies (28 Dec, on paper): two of the four stood right before a home's door (6121/-589 and 6171/-548 could not be reached on foot in trial 64). They moved to the yards behind, where the gate and the door lie on the other side: 6115.7/-611.1 and 6155.2/-541.6. The next trial must say 304 of 304 doors, as today, and no house "on every side of".
- Willowmere once more, in the last round of builds: main's `mill-race.patch` is in (`MillRaces`, LandPlaces.cs; compiled, not built). It lets the wheel at -2005/-1000, which stands in sand, down into the water. After the build the report must say about "dips 1.0 m into the water, 31 m2 dug under it, clears the ground by 0.10 m" (under 0 is wrong) and "left as it is" for the mill at -2041/-1083; compare people's number and spots with today too; views willow-wheel-mill-a-1 and -2 from main's prep/views/g-look.txt. A new sheer stretch of shore under the mill's floor is expected. The same method also looks at the water mill of the Lamp Orchids in Soul Valley (-3667/1786): read its line "mill wheel at" after that build, and look at the wheel.
- Red Dust's new banner colours are ready (structures, 28 Dec): main's `unity/out/handover/world-overhaul/prep/kit-d2/tenth/redland-new/`. Only when Red Dust is built, all together: 24 .glb and `steamKit_redland.png` to `art/models/steam/kit/`, `redland.json` to its `sets/`, and the 24 rows of `kit-rows.json` in place of the rows of the same names in our kit.json, nothing else. Sizes, doors and floors are as today's (their comparison).
- New kit pieces (structures, main 93b5d022): from main `unity/out/handover/world-overhaul/prep/kit-d2/tenth/take.mjs <this checkout>` lists, `--write` takes 57 files and 52 rows; `--redland` only Red Dust's set, and only for its build (replaces the copying by hand above). Before the five lands not built yet. Venom Jungle needs one more build with them and `{"what": "rootDoor", "at": [0, 5.3], "up": 0}` in motherTree's "about", or nobody gets into the room under the Mother Tree. Azure gains by a new build; Willowmere, Soul Valley and the Coast only with one they get anyway. `land-mines-sights` must be in the same pack. No `"lived": true` in Red Dust, Ember, Mirage, Frostpeak until structures says so (moss on dry and snowy roofs). Trial every land again after the files are in: sizes may move houses.
- **The last round, agreed with the coordinator (28 Dec, 04:45):** take the 57 files, then a trial of each land, then build Frostpeak, Fallen Battlefield, Ember, Soul Valley, (restart) Venom, Willowmere, Red Dust (`--redland` just before), Cloudpiercer, (restart) Southern Wilds, and Azure as the very last. Before Azure: copy tonight's accepted build (`WorldBuilt/azureFoothills`) beside it on F:; if anything of today moves or a check fails, put it back. The Coast stays as built. An hour before the join, tell the coordinator what else would want a land built. Willowmere: people compared too, no sand behind the wheel.
- Correction from structures (28 Dec, before 05:45): the `worn...` models are made once more; `lived-houses`, `mother-hidden-room` and both `room-life` patches must not be applied until they write (mended in main 79efbe32, not compiled). No `"lived"` until then; run `take.mjs` again afterwards. Free: `land-mines-sights` with the five mines, and `--redland`. So Venom goes to the end of the round, beside Azure, and waits for their word.
- **New order of the last round** (so that the lands with most to gain from `"lived"` come late): Fallen Battlefield, Frostpeak, Red Dust, Cloudpiercer, (restart) Southern Wilds, Willowmere, Ember, Soul Valley, (restart) Venom, Azure. Kit files before the first trial. `"lived"` only in lands built after structures names the commit.
- 28 Dec, 05:10: all four patches are on (compiled, 0 errors), the kit files are in, `"lived"` stands in Frostpeak, Ember, Cloudpiercer and Red Dust, the rootDoor in Venom. Soul Valley, Willowmere and Azure get `"lived"` only after structures writes that the new moss is in, then `take.mjs --write` again. In each report look for "lived in:". If a patch shows a fault in Unity, take it out and tell structures. In the pack: `-savecheck under` twice on one account that has the Venom Jungle open.
- 28 Dec, 06:05, trials 65: the Battlefield, Frostpeak, Red Dust and Cloudpiercer hold every house, kept place and footpath of today (stairFoot 6 m and peakUrn 3 m are meant). Cloudpiercer's lane to the Needle Roost wound down a cliff with a step nobody can take (7160/2335); it goes down the gorge east of it now, about 600 m shorter: one more trial.
- To walk in Frostpeak: "floors NOBODY COMES TO": the Bell Quarter's five terraces (143 to 211 m high, no lane between them), Listening Blade Retreat, the Monks' Garden, the Abbot's Court. Can one get to what there is to do on them without flying? If not, they need steps.
- 28 Dec, 06:25, trials of the other five: all of today's houses, footpaths and kept places hold (Ember 304 of 304 doors, Willowmere's wheel dips 1.0 m and clears the ground by 0.10 m), but for the tamer's egg box in the Southern Wilds: a house floor of Broken Oath Cove cut a step across the last metres of today's way. The floor is 1.2 m higher now; one more trial.
- Soul Valley's water mill at the Orchid Terraces (-3667/1786) stands dry ("NO WATER for it"). Look at it on the walk: a leat, or its wheel at rest with a reason.
- The new moss is accepted (main 75f5a507). At the restart after four builds, with Unity closed: `take.mjs --write` again (12 files), `prep/faults/root-check-waits.patch`, `"lived": true` in Soul Valley, Willowmere and Azure. Then read "lived in:" in each report: about 105 mossy houses in Azure, 22 in Willowmere, 11 in Soul Valley, no more than one in three in a street. On the walk: does one see the way in each of the five mines?
- 28 Dec, 06:40: **the Fallen Battlefield is built** (13 minutes): 81 of 81 houses of the same kind on their spots, 76 kept places, 114 lone places, 5 footpaths as today; 168 people (157 today); 9 of its people stand far from any door (tea sellers at 399 to 418 E, 2793 N). To walk; `vj-envoy-lane` to look at.
- 28 Dec, 06:55: **Frostpeak is built** (16 minutes): 226 of 226 houses of the same kind on their spots, 75 kept places, 45 lone places, 14 footpaths as today (the bell keepers' hall: 88 m at 3%); 348 people (339 today), all with a way home; "lived in": 6 ridges with beasts, 3 awnings. To walk.
- 28 Dec, 07:14: **Red Dust is built** (18 minutes) with its new banner colours: 1,113 of 1,113 houses of the same kind on their spots, 74 kept places, 35 lone places, 7 footpaths, 631 of 631 town doors as today; 413 village people (389 today); "lived in": 18 ridges with beasts, 104 awnings, 12 crafts by the door. 14 people have no way home. No room for one stall of the night bazaar and six small things (named in the report). To walk.
- 28 Dec, 07:24: **Cloudpiercer is built** (10 minutes): 228 of 228 houses of the same kind on their spots, 58 kept places (stairFoot 6 m and peakUrn 3 m on are meant), 35 lone places, 4 footpaths as today; 346 people (334 today), all with a way home; 9 ridges with beasts, 2 awnings. To walk, the gorge to the Needle Roost first. Accepted Azure build kept at `F:\AscendantDao-expansion\keep\azureFoothills-accepted`.
- 28 Dec, 07:43: **the Southern Wilds are built** (12 minutes), with the new bark sheet: 122 of 122 houses of the same kind on their spots, 72 kept places (the egg box among them), 66 lone places, 6 footpaths as today. All 16 lands have been built once now. To walk: the tree villages Upperleaf and Long Rope Clans (their houses stand on decks in the crowns), the wood's frame time.
- Before each pack, and once after the last land build (Azure): from main `node unity/tools/kit-links.mjs .claude/worktrees/world-save` (a minute, no Unity). It must end with PASS. LOST, OTHER or SHAPE: the lines to structures; BOXES: tell the coordinator. After Azure, structures wants a gap of about two minutes of Blender for the tall houses of eight lands.
- 28 Dec, 08:00: **Willowmere is built again** (18 minutes): 533 houses on their spots (8 at Reed Landing of another kind on purpose), 65 kept places, 14 lone places, 7 footpaths as today; the wheel at -2005/-1000 dips 1.0 m, 31 m2 dug, clears the ground by 0.10 m; people as in the build before (775 in the villages, 1188 with a home, 2 without; today 742 and 1129). "lived in": 28 mossy houses (22 expected), 16 ridges, 7 awnings, 2 crafts. To look at: sand behind the wheel; no more than one mossy roof in three in a street.
- 28 Dec, 08:16: **Ember Wastes is built again** (15 minutes): 547 of 547 houses of the same kind on their spots (the four homes are homes), 304 of 304 town doors on foot, 62 kept places, 68 lone places, 11 footpaths as today; 6 ridges with beasts, 37 awnings; 4 people have no way home. To walk: the pill court's steps against the elders' hall (6333/-1614).
- 28 Dec, 08:30: **Soul Valley is built again**: 204 of 204 houses of the same kind on their spots, 71 kept places, 28 lone places, 7 footpaths as today (the still pool's at its own length); 300 village people (256 today), 7 without a way home; 6 mossy houses, 12 ridges with beasts, 1 awning. Azure's trial with the new kit: 1,349 houses, footpaths and 646 of 646 doors as today (the 21 stairs and spans of the sects come only with a build).
- 28 Dec, 08:55: **Venom Jungle is built again** (18 minutes): 157 of 157 houses of the same kind on their spots, 80 kept places, 54 lone places, 11 footpaths as today; 322 village people (278 today), 23 without a way home (4 today). To walk: the Mother Tree's open door (its post reaches 1.1 m into the tree, on purpose); no room was found for one fire basket in the tamers' camp.
- 28 Dec, 09:02: **two mends laid out, not yet tried in Unity.** (1) *The mill at the Orchid Terraces* gets a pool of its own under the wheel (`orchidMillPool`, about 10 m across, 1 m deep, spring-fed). The bucket of "Rain, by appointment" is now filled there and carried 95 m to the ladder at the southern shade house; before, none of the three steps lay where the words say. The trial must say "mill wheel ... dips 0.7 m". (2) *The Bell Quarter*: its two star terraces came down from 201 and 211 m to the level shoulder beside the temple's own lane (4257 and 4287 / 2912, 172 m), the small house to the cliff's foot (4032/2931); a 20 m path leads up to the hall and 51 m of steps to the foundry (new wish `"stairs"` in `scripts/spots-layout.py`). The bell temple, today's houses and the temple's lane keep their places in the plan; the trial must show it. Still to walk: Listening Blade Retreat, the Monks' Garden, the Abbot's Court.
- 28 Dec, 09:08: **the Azure Foothills are built again** (12 minutes): 1,349 of 1,349 houses of the same kind on their spots, 646 of 646 town doors on foot, 78 kept places, 42 of 43 lone places and footpaths on their spots and the ferry's far-bank path begins 3 m off (as before), 10 footpaths no longer or steeper; 443 village people (399 today), all with a way home; 95 mossy houses, 50 ridges with beasts, 135 awnings. The copy of the accepted build is not needed.
- 28 Dec, 09:10: **code in, compiled outside Unity, not run:** the rooms behind Whitefang's ice cave (Frostpeak) and the noon tomb (Mirage Sands), whose ways in are opened while the game runs (`Lairs.cs`, from main's `prep/lairs`; no land is built for them). In the pack: `-savecheck lairs -shots` (must begin "0 wrong", four PASS), `-savecheck hunts -lair frostpeak` and `-lair mirageSands`. And a haystack that stands in a great building's stone foot moves to clear ground (`HayOffStone`, LandMends.cs): Frostpeak's next report says whether there was one at 4130/2955.
- When main is merged into steam-lore, its 043be03e (whole trees that sway: shaders, materials, game code) must come along. Left out on purpose: roof beasts and awnings for the Coast and the Marsh, `ward-roofs` (Azure).
- 28 Dec, 10:11: **Soul Valley is built with the mill's pool**: the wheel at -3667/1786 dips 0.7 m into 93 m2 of water; 204 of 204 houses of the same kind on their spots, 71 kept places, 28 lone places, 7 footpaths as today; 300 village people, 7 without a way home. To look at: the pool from the lane, the wheel turning in it; the bucket's walk to the shade house's ladder. Floors nobody comes to on foot, still to walk: the Soul Kilns (2), the Needle Ladder, the Garden of Seventy Gates (2), the Master's Tower, the Court of Names (2), the Court of the Great Lamp (3).
- 28 Dec, 10:22: the Bell Quarter's first mend (terraces by the temple's lane, stairs up the cliff) failed its trials: it pushed today's seat under the bell 17 m aside, one terrace stood on today's path to the pavilion by the icefall, and the stairs left a step of 0.4 m in the temple's own way. Now the foundry with the great bell, both star terraces and one bell house stand on the open field at Frostmarch's southwest edge (3981-4044 / 2781-2807), the second hall beside the first at the cliff's foot, and nothing needs stairs. Mistress Jin stands before her foundry. In its third trial.
- 28 Dec, 10:34: the Bell Quarter's fourth trial is clean: the foundry at 4013/2786, the star terraces at 3982/2783 and 3956/2780, the bell house at 3996/2803, the second hall at 4032/2930. 226 houses, 75 kept places, 45 lone places and 14 footpaths as today; no floor of the quarter is out of reach on foot. Being built. **The layout script's ground files are of 24 December**: it does not know every house of today. Before a building is set by hand in a town: `node docs/world-plan/improve/tools/hit.mjs <land> <place> unity/out/keep/tried<NN>-<land>.txt`, which reads the last trial's own houses.
- 28 Dec, 10:48: **Frostpeak is built with the Bell Quarter on level ground** (14 minutes): 226 of 226 houses of the same kind on their spots, 75 kept places, 45 lone places, 14 footpaths as today; 370 village people (339 today), all with a way home; no haystack stood in the bell temple's foot. `kit-links` over all 16 lands, 92,647 links: PASS. All land builds are done. Now the join, its borders, and the checks of ways and rooms (`checks74-*`, `*-rooms74.txt`).
