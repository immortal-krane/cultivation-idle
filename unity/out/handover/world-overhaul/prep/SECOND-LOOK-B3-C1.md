# Second look at the pictures of B3b and C1 (24 December 2026)

By `second-look-1-5`. Pictures and reading only: no game, Unity, Blender or build. **Seen** = in a picture at full size. **Small** = only on a contact sheet. **Read** = in the code. **Guess** = neither. A still proves nothing about motion or sound.
Pictures are under `unity/out/overhaul/c1/` unless `b3b/` is named, and all end in `.png`. What `KNOWN-ISSUES.md` says already is left out.

## In short

- **Nothing seen that stops anyone playing.** No room is wholly black, and I saw no hole to the sky in one. I found no person standing in a bed or a table; one tiger stands in a counter.
- **Worst: in the evening, people of the house stand inside or right against the player** in at least 12 rooms at full size. How often a real player meets it is not known (see 1).
- **Next: the crafts.** The forge's fire is a flat orange board, the tiger stands in the teahouse counter, and two crafts lack their thing.
- **The rooms are furnished and sound**, but the same cracked plaster is in every land's houses.

## What was looked at

| | Count |
| --- | --- |
| Game pictures, both folders | about 3,225 |
| Seen small, on sheets | about 2,920. Most rooms 9 or 16 to a sheet; Cloudrest's and the crafts 25; caves 9 to 16; lands, weather and water 9; people and hunts 16; gaits 36 |
| Seen at full size | **124** (116 of C1, 8 of B3b) |
| Not seen at all | 305 repeats of 30 views from the frame-time runs (`b3b/f-*`), and 91 helper sheets and crops |

- **Rooms:** all day and dusk pictures seen small. Of the 111 kinds of house, 35 were seen **only small**, all of them country house kinds (Cloudpiercer 5, Coast 8, Fens 7, Plains 4, Soul Valley 5, Wilds 6). From each of those lands at least one other kind was seen full. All the city's, sects', camps' and towers' kinds were seen full.
- At 25 to a sheet, a small fault in a Cloudrest room can have been missed.

## Findings, worst first

"Minds" is my judgement of how much a player would mind.

### 1. People stand inside the player, or fill the screen, in the evening. Minds: much, if it happens in play

| Picture | Place | What is seen |
| --- | --- | --- |
| `rooms-each/room-govGreatHall-20-in-dusk` | Cloudrest, great hall | the magistrate stands in the player |
| `rooms-each/room-cityGateGrand-6-in-dusk`, `room-govOuterHall-22-in-dusk` | Cloudrest, gate and outer hall | a clerk, the same |
| `rooms-each/room-cityCornerTower-5-in-dusk`, `room-cityWallTower-7-in-dusk` | Cloudrest, wall towers | a guard in the player; a guard at the camera |
| `rooms-each/room-auctionHouse-0-in-dusk` | Cloudrest, auction house | the same |
| `rooms-each/room-sectHall-52-in-dusk`, `room-sectHallSide-54-in-dusk`, `-55-in-dusk` | the sect's halls | somebody in the player, or an elder right at the camera |
| `rooms-lampHall/room-stiltHouseB-3-in-dusk` | Ghostlight Fens | a back fills the screen |
| `rooms-divers2/room-diversHouse-0-in-dusk` | the Isles, divers' house | in the player |
| `rooms-camps/room-campTentPlain-1-in-dusk` | a camp tent | a face fills the screen |

Small, the same: `sectHall-53`, `sectHallSide-57`, `cityCornerTower-13`, `-14`, `-15`, `-17`, `cityGateGrand-19` to `-22`, `cityWallTower-23`, `-25`, `-28`, `-29`, `govGreatHall-128`, `govOuterHall-130`. By day, the player stands right against the cook in `rooms-lampHall/room-stiltHouseA-2-in`.

- **Cause (read):** `Household.cs`, `Change()` and `Walk()`. When the hour changes, people walk from the door straight to their evening place with their body switched off. The code asks whether the *camera* sees the place, never whether the *player* stands in it.
- **Partly the check's doing (read):** `RoomTour.cs` parks the player still, leaps the clock from 10:00 to 20:00 and takes the picture 1.5 seconds later. A player who walks about at normal speed meets this less. It can still happen: stand in the way at the hour they change.
- **Mend:** keep a step's distance from the player, or wait. Pack only.

### 2. Two disciples stand inside each other. Minds: much
`rooms-each/room-sectHallSide-58-in-dusk`, outer sect, a side hall. Same cause (read): nobody in `Household.cs` looks at the others on the way. I can't tell if they part again; watch it once.

### 3. The forge's and furnaces' fire is a flat orange board. Minds: much, it is a craft one looks at for long
`acts/acts-bench_forging-hand0` (Artifact Peak): the board stands proud of the bricks, and the player hammers at the board, not at the anvil. Also `acts/acts-bench_puppetry-hand0` and `acts/acts-bench_alchemy_hpFurnace-hand0` (Hundred Pills).
**File (read):** `art/blender/steamkit/sect.py`, line 359 (forge) and 261 (furnaces), one plain colour. `hotworks.py` already has coals and flames that could be used. Kit, then rebuild. Where the player stands at the forge is a separate, smaller mend.

### 4. The tiger stands in furniture and in the player. Minds: middling to much
- `acts/acts-stove_-asked` (Cloudrest's teahouse): it stands through counter, shelves and keeper; a paw pokes out of the front.
- `acts/acts-bench_alchemy_hpFurnace-hand0`: its tail and wing go through the player.
- `acts/acts-field-0-hand0`: it stands on the second plot.

**File (read):** `Companion.cs`. It only looks for the ground, not for walls or furniture. Mend: leave it at the door of a room, or have it lie down clear of the bench. Pack only.

### 5. Two crafts lack their thing, and the plots get lost. Minds: middling
- `acts/acts-bench_beastTaming-hand0` (Beast Peak): the words say to tip in the meal, but the player crouches on bare paving. No trough, no bowl.
- `acts/acts-bench_puppetry-hand0`: an empty little table on the grass before the workshop's steps, no puppet.
- `acts/acts-field-0-hand0`: two tiny plots, nearly hidden in high wild grass.

Mend: a trough, a half-made puppet, and grass kept away from the plots. Which file sets them was not looked up.

### 6. Every mine mouth is grey rock with blue-green ore. Minds: middling
`under/under-redDust-mine-mouth`: a cinnabar mine in a red desert has pale grey rock, teal ore in the carts and mossy green boulders. `under/under-cloudpiercer-mine-mouth`: starsilver, the same grey and teal. Small: the Ember, Mirage, Battlefield, Kilnrow and Kunlun mouths.
**File (read):** `country.py`, line 486 on, one ore colour for `oreHeap` and `oreCart`. Inside the caves `cave_parts.py` does recolour it. Mend: the same colouring outside. Kit, then rebuild.

### 7. Seven lands have the same mine. Minds: middling, from the second mine on
`under/under-frostpeak-mine-0-arrive` and `under/under-emberWastes-mine-0-arrive` are the same view but for the colour. Small: the Foothills, Cloudpiercer, the Coast, Mirage and Red Dust too. The nearest lantern is burnt white and its rod does not meet its hanger.
**File (guess):** `caverns.py` / `caves.py`. Mend: turn, mirror or dress some of them differently.

### 8. Door lanterns burn the wall white at dusk. Minds: middling, it is seen in many homes
`rooms-cloud/room-hmCloudHouseF-5-in-dusk` (Starsilver Rest), `rooms-fens/room-hmFensHouseD-9-in-dusk` (Lampwick), `rooms-soul/room-hmSoulHouseF-5-in-dusk`; milder in the Mother Tree, the seaward gate and Cloudrest's corner tower. The wall is brighter than the lantern itself.
**File (read; which of the two is a guess):** `RoomPlan.cs`, line 49 (room lamps rise to 4.5 in the evening), or the outdoor lights in `DayLight.cs`, line 57. Mend: less strength near a wall. Pack only.

### 9. The way into the small caves is rough. Minds: middling, it is the first thing one sees
`under/under-den-0-arrive` (Wolf's Den) and `under/under-hermitCave-0-arrive` (Hermit's Empty Cave): a pale blown wall, smeared slab edges, and a floor that ends in ragged corners with a pale wedge. `under/under-den-1-lair`: floor corners stick out at the wall's foot. Small: `under-springCave-0-arrive`.
**File (guess):** `caves.py`. This is not the known flat dark wall in the den.

### 10. Upstairs in Cloudrest's shops there is little to see. Minds: little to middling
`rooms-each/room-shopCommonB-62-up`, `room-shopPoorB-69-up`, `room-shopRichA-73-up`, and their `-up-night`: a big bare floor and bare walls at the head of the stairs. The rooms behind are not wholly empty: 69 shows a red chest. Small: 63 to 66, 70, 74, 75. In the Plains, `rooms-field/room-hmFieldShopTall-5-up-night` (Last Well) is bare and dark.
**Known family:** no. 22 in `SECOND-LOOK-B2.md` (tall shops). New here: Cloudrest's too. **File (read):** `rooms.py`, `shop()`.

### 11. The war camp has no light at night. Minds: middling
`b3b/last/camp-night` (Fallen Battlefield): no fire, no lantern, only shapes. (The known dark camp is Venom's, another place.) Mend: a few braziers.

### 12. The camp pavilion's awning comes through its wall. Minds: middling
`rooms-camps/room-campPavilion-0-in` and `-in-dusk`: cloth with its ochre trim stands into the tent on both sides of the door. **File:** `in_campPavilion.py`, or the pavilion's own piece (guess).

### 13. The stranger stands in the fish rack. Minds: middling, he is somebody to talk to
`folk-pics/folk-duZhanhun` (Tidewatch Harbour, Leviathan Coast), and the same in B3b. **File (read):** `Folk.cs`, line 34, his place. Mend: a step aside.

### 14. The Coast's foam is cut off in a straight line. Minds: little to middling
`water/coast-sea-noon`, `water/coast-sea-dusk`: foam lines stop dead straight across the inlet, and a thin U of mud stands round its mouth. **File (guess):** where two sheets of water meet, or `Water.shader`.

### 15. The same plaster everywhere. Minds: little each time, but it is in nearly every room
The same three cracks and the same peeled spots return along each wall and in every land; clearest in `rooms-each/room-shopCommonB-62-up-night`, `room-resCommonG-37-in` and `room-sectDormGreen-78-in`. Thin dead straight lines cross the walls above the doors where the picture begins again (`room-shopRichB-75-in`, `room-shopPoorC-71-in`). Some houses are mirror twins (`rooms-wilds/room-hmWildsHall-2-in`, `rooms-field/room-hmFieldHall-1-in`).
Mend: a second plaster picture, or fewer marks in the one there is.

### 16. Small things
| Picture | What is wrong |
| --- | --- |
| `rooms-each/room-sectHall-51-in`, `-52-in-dusk` | banner hangs to head height, runs into the red pillar and blocks the view (`sectrooms.py`, lines 79 to 83 and 334) |
| `rooms-each/room-sectDormGreen-78-in` | the swords stop short of the rack's second post, so they are held at one end only |
| `rooms-tide/room-tideTower-0-in` | the tower's ground floor holds only a stair, its treads ragged; the Mother Tree's stair too |
| `rooms-each/room-farmHouseA-12-in`, `room-minerA-24-in`, `rooms-coast/room-hmCoastLongHouse-9-in` | a slit to the outside beside the door post |
| `rooms-each/room-cabinA-1-in`, `room-cabinC-4-in` | three-cornered notches in the log door frame |
| `b3b/views-frostpeak/bell` | the place to stand at Frostmarch Hold's bell faces a snow bank, the bell is cut off (the bank itself is no. 20 in B2) |
| `water/fens-low` | a high walkway over a bare, dry sand hollow |
| `rooms-camps/room-campTentRed-2-in` | a dotted line of light along the cloth |

## Looked wrong small, is right at full size
- White bars at the head of stairs: a pale wall seen through open steps.
- Pale squares on dark roofs: stones that hold the roof down.
- Orange ground in `weather/weather-jump`: that is Red Dust, where the check had jumped to.
- Walkways that stop short of the Fens' lamp hall in `b3b/fens-look/village-high` (07:25): an older picture. In `b3b/views-ghostlightFens/lampHall` they reach it.
- White streaks in `rooms-wilds/room-hmWildsHouseD-4-in`: rain.

## Good
The cloud and peak pagodas, the hermitage, the scripture tower, the teahouse (but for the tiger), the bell tower, the inn's hall, the disciples' rooms, the storm and the snow.

## Not known
- **How often no. 1 and 2 happen in play.** Worth five minutes in the game: stand inside a hall's door as the evening begins, at the normal speed of the clock.
- `rooms-camps/room-campTentPlain-1-in`: a woman sits and I see no seat.
- `feel-pics/hunts-kind-Lift-back` shows only Cloudrest's gate, no beast. I don't know what it was meant to show.
- The upright bands in the sea far south (`water/jungle-south-high`, `wilds-south-high`) are still there: no. 26 in B2.
