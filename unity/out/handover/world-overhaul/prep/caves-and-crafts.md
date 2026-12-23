# Caves that are not all alike, and crafts beyond the Foothills

Written 2026-12-22 by `lands-6-8`, on paper. Nothing is applied, built or seen. The patches are in `prep/caves-and-crafts/`.
Read against today's code, kit and built lands, not the audits of 18 December.

**In short.** Ten mines outside the Foothills show the Foothills mine's inside. One patch gives all ten their land's own rock and lamplight with the next pack, and lets each get a cavern of its own later **without rebuilding any land**. Another patch opens six places in four lands where a craft can be done, and a table in the Nine Star hall, also with only a pack. No new mine, no new mouth, no change to the save, to what is earned or to how fast.

## 1. The caverns there are

| Mouth | Land | What is inside today |
| --- | --- | --- |
| The Foothills mine | Azure Foothills | `cavernMine`: hall with a hoist, copper west, iron east, jade below by a pool |
| The Spring Cave, the Wolf's Den, the Hermit's Empty Cave | Azure Foothills | each its own |
| Starsilver mine | Cloudpiercer | the Foothills mine again |
| Scorch-iron diggings | Ember Wastes | again |
| Black-iron trenches | Fallen Battlefield | again |
| Coldforge frost-jade mine | Frostpeak | again |
| Ramstone diggings | Kunlun | again |
| Dragonvein cuttings | Leviathan Coast | again |
| Sun-gold cuttings | Mirage Sands | again |
| Gorgehead jade workings | Soul Valley | again |
| Cinnabar diggings | Red Dust | again |
| Kilnrow diggings | Red Dust | again **today**. Its own (`cavern_kilnrow`) is made, and shows once Red Dust is rebuilt |

So nine main mines and, for now, Kilnrow share one shape, one grey rock, one copper seam and one orange light.
The Buried Court (Mirage, `cavernCourt`) is drafted elsewhere and is not counted here.

## 2. Step one: each land's own rock and light (pack only)
**Patch `mine-rock-by-land`.** The shared mine is coloured as it loads: wall, floor, lamplight, how wet, how mossy.

| Land | Rock | Light | Wet, moss |
| --- | --- | --- | --- |
| Ember | burnt brown | deep orange | dry, none |
| Red Dust | red | as today | dry, none |
| Mirage | sand yellow | pale gold | bone dry, none |
| Kunlun | pale tan | as today | a little of both |
| Frostpeak | blue grey | near white | wet, none |
| Cloudpiercer | violet grey | pale | some, hardly any |
| Soul Valley | green | soft | wet, mossy |
| Leviathan Coast | sea grey | soft | dripping, mossy |
| Fallen Battlefield | ash brown | dull orange | dry, none |

**What it does not do:** the shape, the timbers and the seams stay as they are. Copper is still copper colour in the frost-jade mine. It is a first step, not the answer.

**It also opens the door for step two.** A mine first looks for `cavern_<land>`, for example `cavern_frostpeak`, and takes the shared one only if there is none. So a new cavern needs Blender, "Make the rooms again" and a pack, and no land build. It takes its rock, floor, damp, moss and lamplight from the same table in the patch, so rock of a second colour inside it would be painted over.
**One exception:** make no `cavern_redDust` before Red Dust is rebuilt. Until then both its mouths ask for the same thing, and Kilnrow would show the cinnabar cavern.

## 3. Step two: a shape and a history for each (Blender by code, then "Make the rooms again" and a pack)
All go into the `caves` set, which has its own colour sheet: the shared kit is not built again and nothing that stands changes. The mouths stay. Each keeps places to stand for ore and miners, so the household and the checks work as they are. **People come only where the plan has `stand` places with the look `miner`:** without one a new cavern is empty.

Rules for all: a loop, so nobody walks the same way back; one side chamber one can miss; one thing seen from the hall that says where one is; daylight or a marked way at the exit. The histories are small ones about the people who dug there. None touches the main story.

Cheapest first:

| # | Mine | Shape | Light | What happened here | Side chamber | New to make |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **Ramstone** (Kunlun) | a quarry underground: square halls, big pillars left standing, stepped benches | daylight down two shafts | whole gate pillars were cut here; one lies finished and was never fetched | the masons' marks: a wall with a line for every year | nothing: flat hewn walls exist in `court.py` |
| 2 | **Black-iron trenches** (Battlefield) | low and crooked; the main way has fallen in, one goes round it | few lamps, long dark between | it was a sap under a wall before it was a mine; the diggers still find spearheads | a bunk room behind the fall, bowls still on the table | fallen timbers, from `sets` and `rubble` |
| 3 | **Gorgehead jade** (Soul Valley) | a tall narrow cleft, a path along one wall, a stream below | green dimness, one shaft | the diggers broke into an old burial place, walled it up again, and leave lamps there | the niches, seen through a gap in the new wall | niches (as in `court.py`), small lamps |
| 4 | **Sun-gold** (Mirage) | wind-smooth passages, sand lying in drifts, a salt floor | bright sand under one hole in the roof | an old lake dried here; the gold lies in its last shore | a salt room, white all round | salt crystals: `spikes` turned upward, white |
| 5 | **Dragonvein** (Leviathan Coast) | sawn steps down to sea water; the lowest level is drowned | blue from the water | the tide took the lower level in one night; the tools are still in sight under the water | a dry shelf with a boat brought in and never out | a boat, from the kit |
| 6 | **Starsilver** (Cloudpiercer) | a deep round shaft with a stair winding down it, galleries off it | a single round of sky far above | they dug towards a fallen star and stopped when the sound changed | a hollow full of crystal | crystals with a faint shine; the longest stair to check |
| 7 | **Coldforge** (Frostpeak) | a grey mine that breaks into a cave of ice | cold white through the ice | a forge that is worked with no fire; its anvil stands in the ice | the blue room: a frozen fall, floor to roof | a wall of clear ice: a new look for the cave rock |
| 8 | **Scorch-iron** (Ember) | round lava tubes, one over the other | red from below | the first diggers followed the tube when it was still warm | a bridge of stone over a red crack | glowing cracks: `Lava.shader` indoors, never tried |
| 9 | **Cinnabar** (Red Dust) | red vaults, low arches, no timber | lamps in niches | the pill makers' supply; a room is kept shut because of its air | seen through a grille: a still pool of quicksilver | a mirror-bright pool. **After Red Dust's rebuild only** |

**Cost of each, a guess from Kilnrow's:** 60 to 90 lines of recipe, seconds to build, and about an hour with looking and mending. 6 to 9 cost more because of the new surfaces.
Two or three at a time is better than nine: 1, 2 and 3 need no new surface and would show at once whether the way of working is right.

**Each new cavern must pass:** "Check the caverns" (every place walked to), pictures at full size, `-savecheck under` (in, past every place, out, a frame under 2 ms), and its rock colours need a line in the `CAVE` table of `build.py`.

### Caves without mines
- **Sitting down in a cave** (`sit-in-caves`, pack only): the Spring Cave's stone by the pool and the Hermit's mat were always marked as places to sit, and nothing can be done there. With the patch one sits and cultivates there as at any quiet seat. No bonus. Any later cavern with a sitting place gets it too.
- **The ice cave above the last cairn (Frostpeak) and the tomb that shows at noon (Mirage)** have a mouth but nothing behind it. Both are lairs: the terror fights outside. A room behind them needs hunting rules for underground, so it is not planned here.
- **Sound:** dripping, a far pick, wind at the mouth, by land. It can be made by code. Not drafted: the owner should hear it first.
- **A cave with two mouths** needs a second mouth on the map, and so a land build. Later, if at all.

## 4. Crafts beyond the Foothills
Today one can only cook in other lands (inns and teahouses). Every other craft means going back to the Foothills or opening the menu.

**Patch `crafts-elsewhere`, pack only.** The places stand already and the game knows them by name. No plan word and no land build is needed: a short list in `Acts.cs` says which named place is which craft's.

| Place | Land | Craft | Where one stands |
| --- | --- | --- | --- |
| The Hundred Pills' furnace | Ember | alchemy | before the great furnace |
| The Slagfoot smelter | Ember | forging | beside the runs of slag. The hearth and anvil are brought along, as wherever there is no forge |
| The Myriad Beast kennels | Venom Jungle | beast taming | before their gateway |
| The Nine Star star-chart terrace | Soul Valley | divination | up on the terrace, before the bronze sphere |
| The west and east star terraces | Frostpeak | divination | the same |
| The Nine Star hall | Soul Valley | formations | the free end of the map table; the disciple keeps the other |

**What a player gains:** the same recipes, times, costs and results as at home, by hand, where they are. After gathering in Ember one brews in Ember. A sect of pill makers is a place to make pills, not only to look at. Nothing is earned faster than from the menu.
**What it needs:** code only. The engine already takes a bench anywhere: it asks only which craft.

**Patch `star-terrace-name`** (engine, `src/steam/places.ts`, with a test): without it the prompt on a star terrace says "The Heaven-Worship Altar", which is the Foothills' own altar.

**Looked at and left out:**
- The Hundred Pills hall and the Myriad Beast hall: they would only double the furnace and the kennels a minute's walk away.
- The first furnace and the old smelters in Ember: landmarks and ruins. One line each if wanted.
- The smithies in the gate suburbs of Red Dust: houses with no forge in them. They would need a room first.
- Talismans, enchanting and puppetry: no place outside the Foothills looks like one. A side hall with `"use": "armoury"` in a land's plan would give enchanting with no code, but needs that land built again.
- The bell keepers' hall has a stove, but its cook stands at it, and inns cook already.

## 5. The patches

| Patch | Changes | Order |
| --- | --- | --- |
| `crafts-elsewhere` | `Acts.cs`, `ActsTour.cs` | any |
| `star-terrace-name` | `places.ts`, `places.test.ts` | with the one above. The engine must be put into the game before the pack, as always |
| `mine-rock-by-land` | `Underground.cs`, `CavernTour.cs` | any |
| `sit-in-caves` | `Acts.cs`, `CavernTour.cs` | **after `crafts-elsewhere`** |
| `dry-mines-quiet` | one line of `Soundscape.cs` | **after `mine-rock-by-land` and `home-and-sound/sound-1-lands`**. Without it the dry mines (Mirage, Ember, Red Dust, Battlefield) drip |

**Tried:** on throwaway indexes of today's HEAD all four go on in this order and come out again, both with `insides-great` in first and without it. The first three also fit the working files as they are now.
**Mended after `REVIEW-CAVES-AND-CRAFTS.md`:** the check now compares the rock's land with the mine's own, and `mine-rock-by-land` goes on before or after the home patches. The four and home and sound were tried in both orders, with and without `insides-great`, and `dry-mines-quiet` last.
**Not tried:** no compile, no test run, nothing seen in the game. The standing places come from the drawings and the built lands' positions, not from walking there.

### Checks
1. After applying: Unity's console, 0 errors.
2. `npm test -- src/steam/places.test.ts -t "star terrace beyond the Foothills"`: 1 passed.
3. After the pack: `python unity/out/handover/acts/acts-check.py -only elsewhere -shots`. Seven lines must say PASS. It says FAIL by name if there is no floor, if something stands in the way, or if the craft is not offered. Look at the pictures: is the kneeling figure clear of the sphere, and the smith clear of the slag?
4. `AscendantDao.exe -savecheck under -shots`: every line PASS, with the cavern's name. A mine in another land's rock says FAIL and names both lands. Azure's four must read as before. **Look at all ten mines at full size**: the colours were chosen on paper, and Frostpeak and Mirage are the likeliest to be too bright.
5. The Spring Cave and the Hermit's cave are asked to be sat in, in the same check.

**Likeliest faults:** people of the sect standing where one is to work, or the smelter's ground falling away at its side. No kept place (seat, spot, find) lies within 40 m of any of the six, by today's reports, so none can take the prompt.

## 6. For the owner

| Question | What I would do |
| --- | --- |
| Give each land's mine its own rock colour and light now? | Yes. A pack is all it costs |
| Build caverns 1 to 3 (quarry, war tunnels, jade cleft) first, and go on if they are liked? | Yes. No new mines, only new insides for old ones |
| Let the crafts be done at these places in Ember, Venom Jungle, Soul Valley and Frostpeak? | Yes |
| May one sit on the Hermit's mat? Somebody may have left it a moment ago | Yes: sitting there is the best thing to do in that cave |
| Rooms behind the ice cave and the tomb? | Not now. They need fighting underground |

No new mines are planned for Blackwind, Venom, the Isles, the Fens or the Southern Wilds, as decided (`OWNER-DECISIONS.md`, 14).
