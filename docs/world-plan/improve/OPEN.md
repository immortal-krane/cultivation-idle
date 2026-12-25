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

**The four wrong insides in Azure:** only one of them was tried on both sides: farmHouseC at -105/-680 passed in the overhaul's own round (D1), where somebody walked in and out; ours finds one bed of six that cannot be reached. The inn, shopCommonA and shopPoorB at our places are not in D1's log. Main's last room check (24 December) is of another land and does not have these houses. shopPoorB at 131/75 was wrong on main too on 16 December, with the same four of six places, so that one is an old fault. The other three are to be looked at when Azure is built.

**The 37 sect buildings without a room to stand:** the Foot of the Stair 2, the Three Shelves 2, the Inner Court 17, Sword Peak 2, Artifact Peak and its bridges 4, Trial Peak 3, Supreme Peak 2, the Seclusion Terrace 5. They are not built at all, so no door stands shut. **They are nothing lost:** they are buildings the expansion asks for beyond today's (`DistrictHouses`). Compared with main's build of 24 December 20:08, the sect's thirteen parts have the same buildings, 144 on both sides, and both lack the same two (a summitPavilion on Supreme Peak, a sectDormGreen on Trial Peak): that is main's own old gap. No group of buildings has fewer than main; the town has 273 on both sides, only other kinds of house among them. Why there was no room is not known peak by peak: the next build says it in its report (built on, road or water, too steep, or too near to something).

**Houses other than today's:** Cloudrest and Willowmere were built with houses dealt anew. Of today's 1,349 buildings in Azure 222 stood as another kind and 3 were gone from their spot; of Willowmere's 533, 24 and 198, since the lanes to the new places were laid before the houses and shifted the dealing. Both are mended on paper (BUILD-ORDER.md, "Fewer houses alike"); not built yet. **Look after the build:** `python unity/tools/houses-today.py <land>` must say nearly none outside Reed Landing; the three in Azure's country (908/155, 920/147, 1051/284) may have another reason.

**Rooms as caves:** a cave gives no stones and no things, only what one understands there and a day's lesson in mining or beast taming. All of that is had once by a cultivator (the lessons once a day) over all caves together, so the cave behind the fall and the mill cellar add nothing to what a land gives. `src/steam/rooms/caves.test.ts` holds it: a second cave, and saving and opening again, give nothing twice.

