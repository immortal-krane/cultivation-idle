| 4 Small things | `starArray` | Formation sects, teleport arrays | Done || 4 Small things | `swordMonument` | Sword sects | Done || 4 Small things | `cauldron` | Pill sects | Done || 4 Small things | `boat` | Harbours | Done || 4 Small things | `chimney` | Forges in the wastes | Done || 4 Small things | `waystone` | Roads and unbuilt plots | Done || 4 Small things | `lantern` | Every street and sect path | Done |# Remaking the Meshy buildings in Blender

Asked for by the owner 2026-11-29: the 20 buildings made with Meshy are to be built in Blender the
way the 16 newer ones were (`docs/NEW-BUILDINGS-PLACEMENT.md`), so a town is one style. The pilot
(the town house) and all four releases (the homes, the venues, the halls and gates, the small
things) are built and in the game on this machine: all 20 are remade.

## How a remake is done

- **From the same picture.** Each is built from the reference picture its Meshy model was made
  from (`art/model-refs/buildings/<name>.png`), as a recipe in `art/blender/<name>.py`.
- **Under the same name.** The new file replaces `art/models/buildings/<name>.glb`, so every place
  that building stands changes at once and nothing in the layout moves.
- **The Meshy file is kept** in `art/archive/meshy-buildings/`. Copying it back over the new one and
  running `npm run art` undoes a swap.
- **Painted in the foothills' colours**, so the game repaints it for each town as it does now. Its
  bare timber and brass stay their own colour everywhere (`PAINTED_OF` in `buildingModels.ts`).
- **What must be measured again on each new model:** where its name board hangs, what glows, how
  far its eaves reach, how high its stone footing is. The table says which apply.

## The 20, in the order to build them

| Release | Building | Stands | Extra work beyond the model |
| --- | --- | --- | --- |
| Pilot | `house` | Every tiled town and city | Done |
| 1 Homes | `hut` | Villages, and thatch towns' houses and venues | Done |
| 1 Homes | `stiltHut` | The marsh village | Done |
| 2 Venues | `teahouse` | Towns and cities | Done |
| 2 Venues | `restaurant` | Towns and cities | Done |
| 2 Venues | `auction` | Towns and cities | Done |
| 2 Venues | `stall` | Every market | Done |
| 2 Venues | `shrine` | Towns, wayside shrines | Done |
| 3 Halls | `hall` | Great halls, every sect's halls | Done |
| 3 Halls | `pagoda` | Cities and sects | Done |
| 3 Halls | `gate` | Town and sect gates | Done |
| 3 Halls | `gatehouse` | City gates | Done |
| 3 Halls | `bellTower` | Sects whose sign is a bell | Done |
| 4 Small things | `lantern` | Every street and sect path | Its paper glows at night |
| 4 Small things | `waystone` | Roads and unbuilt plots | Name panel on its face |
| 4 Small things | `chimney` | Forges in the wastes | Its fire glows |
| 4 Small things | `boat` | Harbours | Floats; lies along its berth |
| 4 Small things | `cauldron` | Pill sects | Fire and elixir glow |
| 4 Small things | `swordMonument` | Sword sects | Steel stays steel |
| 4 Small things | `starArray` | Formation sects, teleport arrays | Crystals and inlay glow |

Each release is checked before the next, as the placement releases were: the layout tests,
`npm run verify`, the frame-time test before and after, a walk through one town in the foothills'
colours and one in another town's, with pictures.

## The pilot: the town house (2026-11-29)

- **Built** from `house.png`: one storey on a block platform with two steps, plaster walls in a
  red frame of round pillars on stone feet, a plank double door between two red lattice windows,
  windows in the side and back walls, a grey tiled roof hipped at both ends.
- **Against the picture:** no small gable at each end of the ridge, plainer brackets, and the roof
  ornaments are the simple horns the other Blender roofs have.
- **Against the Meshy house:** taller in the wall and smaller in the roof, redder (the Meshy one's
  pillars came out pale), sharper windows and door. The Meshy roof is broader and rougher.
- **In the game:** it takes each town's colours (seen in Red Dust City: red roof, sandy walls,
  sandy stone, its door left as wood). Houses that are already another model (apothecary,
  shophouse, inn and the rest) are not touched.
- **Size:** 8,500 triangles (the Meshy one 7,200); 328 KB shipped.
- **Not measured:** frame rate. It is one model for another of about the same weight; the
  frame-time test is run per release, starting with release 1.
- **Seen in the walk:** Cloudrest (sunlit front, shaded front) and Red Dust City. Not looked at:
  any other town, or a snow town's white roof on it.
- Pictures: `art/blender/previews/house-in-cloudrest-meshy.jpg`, `house-in-cloudrest-blender.jpg`,
  `house-in-red-dust-blender.jpg`, `house-1.png`.

## Release 1 as built: the homes (2026-11-29)

- **The hut** (`art/blender/hut.py`): mud walls in a dark timber frame on a footing of stone
  blocks, a plank door at one end of the front, a barred window with a bench under it, thatch laid
  in courses with a gable at each end and a log lashed along the ridge. 1,800 triangles (the Meshy
  one 7,500), 178 KB shipped (was 597 KB).
- **The stilt hut** (`art/blender/stiltHut.py`): a plank hut under thatch at the back of a deck on
  six braced posts, a rail round the deck with two nets hung on it, a ladder up the front. 3,100
  triangles (the Meshy one 7,700), 221 KB shipped (was 537 KB).
- **Walls a little taller than the pictures**, on both. A venue's name board hangs between the
  door's lintel and the eaves, and the player looks down from above the eaves: with the pictures'
  low thatch the top half of the name was hidden.
- **Shorter eaves than the pictures**, for the same reason, and so a hut fits its plot beside the
  market stalls.
- **The marsh's thatch is now the marsh's colour.** The Meshy stilt hut's roof came out nearly
  white there; the new one is repainted the dark reed colour the marsh's style asks for.
- **The stilt hut takes more sky light** (three times, as the other dark-walled buildings do): on
  the shaded side of the lane it was a black shape.
- **Against the pictures:** the thatch is clean courses, not ragged straw; no rope bindings on the
  deck rail; the nets are flat panels.
- **In the code** (`src/world3d/buildingModels.ts`): where the name board hangs (`SIGN_AT`), how far
  each reaches past its plot (`EAVES_OF`), how much of the stilt hut is its footing (`PLINTH_OF`)
  and its sky light (`SKY_LIGHT_OF`) were all measured again.
- **Frame rate, Willowmere, fuller drawing:** no cost. Two runs minutes apart: 11.4 ms a frame (77
  a second) with the new huts, 11.3 ms (74 a second) with the Meshy ones put back for a control.
- **Seen in the walk:** Willowmere (the restaurant with its name, a plain hut's gable) and Reedmoor
  Landing (the teahouse on stilts with its name, a plain one in shade). **Not looked at:** a thatch
  town's bigger houses drawn as huts, or any other village.
- Pictures: `art/blender/previews/hut-in-willowmere-*.jpg`, `stilt-hut-in-marsh-*.jpg`.

## Release 2 as built: the venues (2026-11-29)

- **The teahouse** (`teahouse.py`): two storeys, lattice doors folded open on the tea room, a tiled
  roof skirting the ground floor with the name board standing on its front edge, a railed balcony,
  paper lanterns under both eaves, a hipped roof. 11,700 triangles, 400 KB shipped (was 653 KB).
- **The restaurant** (`restaurant.py`): open to the street behind four red pillars on carved feet,
  cream door curtains, a low plank screen across the end bays, a stove with its steamer and two
  tables inside, a gabled roof. 7,200 triangles, 297 KB (was 648 KB).
- **The auction house** (`auction.py`): two storeys on a high stone terrace with a broad stair,
  round red pillars banded in gold, studded doors, the dark gilt-framed name board on the lower
  roof, gilded ornaments on the ridge. 14,600 triangles, the heaviest building in the game now;
  444 KB (was 658 KB). It stands once in a town.
- **The market stall** (`stall.py`): a plank counter between four posts under a cloth awning, laid
  with baskets of goods and three jars. 1,800 triangles, 161 KB (was 547 KB).
- **The shrine** (`shrine.py`): four red posts on a paved platform under a tiled roof with a stone
  finial, a stone altar and a bronze censer whose incense glows. 3,900 triangles, 247 KB (was
  570 KB).
- **The stall's awning is a sheet, flared at its edge, not a slab with a hanging fringe.** The game
  takes a model's roof to be its sloping faces and lets neighbouring faces outvote one another
  (`paintParts`), so a thin slab's four upright edges made its top count as timber and every stall
  kept the same green cloth. As a sheet of many faces each stall takes its own colour again. The
  scalloped fringe in the picture is a plain flared strip for the same reason.
- **The restaurant's lanterns hang at the outer pillars,** not beside the door as in the picture:
  the name hangs across the middle bay and a lantern covered its last letter.
- **Against the pictures:** fewer brackets and carvings everywhere; the teahouse and auction house
  roofs have no small gable at the ridge ends and the auction house has no front gable; the stall's
  goods are baskets with a rounded heap, not separate roots and dates.
- **In the code** (`src/world3d/buildingModels.ts`): each name board's place (`SIGN_AT`), the
  shrine's incense (`GLOW_OF`), and a paint rule each for the teahouse, restaurant and auction
  house (`PAINTED_OF`: the dark of an open doorway, the stove and the board stay as painted).
- **Frame rate, Cloudrest, fuller drawing:** no cost. 10.8 ms a frame (71 a second) with the new
  venues, 11.2 ms (70 a second) with the Meshy ones put back for a control. (The first run after
  the walk had been open read 12.3 ms; the run after the control did not, so it was the machine.)
- **Seen in the walk:** Cloudrest (all five, the three names, four stalls in three cloth colours,
  the incense alight) and Red Dust City (the teahouse and auction house in its colours). **Not
  looked at:** the restaurant and shrine in another town's colours, a wayside shrine, a city's
  bigger market, the auction house from close in the sun (it faces west and was in shade).
- Pictures: `art/blender/previews/venues-*.jpg`.

## Release 3 as built: the halls and gates (2026-11-29)

- **The hall** (`hall.py`): two storeys on a stone terrace with a broad stair, a row of round red
  pillars before the ground floor, studded doors, a tiled roof skirting the ground floor, a railed
  gallery, the dark gilt-framed name board on the upper wall, a great hipped roof with stone beasts
  on its ridge. 11,600 triangles, 393 KB shipped (was 581 KB). A sect has three.
- **The pagoda** (`pagoda.py`): five storeys on a stone terrace, a tiled roof and a red rail round
  each, a gilt bell at every corner, a gilt finial of stacked globes. 15,600 triangles, now the
  heaviest building in the game (the Meshy one 7,700); 465 KB.
- **The gate** (`gate.py`): four round red pillars on tall stone pedestals under three tiled
  roofs, bands of pale stone between them, a pale panel in a gilt frame for the name, a sect's
  emblem above the ridge. 5,300 triangles, 280 KB.
- **The gatehouse** (`gatehouse.py`): a round stone arch between two towers with battlements, a
  length of wall running off from each, studded doors standing open in the passage, a timber hall
  with a hipped roof over the arch. 5,700 triangles, 311 KB.
- **The bell tower** (`bellTower.py`): four round red pillars on a paved platform under a tiled
  roof, a great bronze bell hung from the frame, the red striking log slung beside it, a low rail
  on three sides. 5,300 triangles, 260 KB.
- **The gate's outer pillars stand on the two posts you bump into;** the inner pair are set 4.6 m
  apart so the street passes between them. You can still walk through the inner pedestals, as you
  could with the Meshy gate: nothing in the layout makes them solid.
- **The gatehouse is built to the size it stands at:** the way through is 6.2 m between the towers
  you bump into, and all its stone is below the line where its timber hall begins, because the
  game repaints stone above that line as plaster (`PLINTH_OF`).
- **The hall's name board hangs lower than in the picture,** on the upper wall above the gallery,
  not up under the eaves where the roof would hide it.
- **Against the pictures:** no dragons on the hall's ridge (plain stone horns), no carving on the
  gate's stone bands or pedestals, the pagoda's rails are a top rail and posts with no balusters,
  the bell is banded but not cast with patterns, fewer brackets everywhere.
- **In the code** (`src/world3d/buildingModels.ts`): the hall's and gate's name boards (`SIGN_AT`),
  how the gate and gatehouse stand on their pieces (`EAVES_OF`), where the gatehouse's stone ends
  (`PLINTH_OF`), and a paint rule each (`PAINTED_OF`).
- **Frame rate, Azure Foothills, fuller drawing** (the route passes the sect): no cost that shows.
  Three runs back to back: 9.3 ms a frame (87 a second) with the new ones, 10.2 ms (77) with the
  Meshy ones put back, 10.4 ms (73) with the new ones again. The machine slows a little from run
  to run, and the Meshy run falls between the two.
- **Seen in the walk:** the Azure Cloud sect (gate with its name and emblem, main hall with its
  name, side halls, pagoda) in the sect's blue; Cloudrest's town gate; Red Dust City's gatehouse
  in its sandy stone and red tiles; the bell tower at Frostpeak's monastery under its yellow roof.
  **Not looked at:** a town's great hall, a city's pagoda, walking through a gatehouse's passage,
  your own sect, anything in the Upper Lands.
- Pictures: `art/blender/previews/halls-*.jpg`.

## Release 4 as built (2026-11-29)

The seven small things. Together 6,800 triangles and 1.15 MB shipped, where the Meshy seven were
30,800 triangles and 2.9 MB.

- **The lantern** (`lantern.py`): a square red-brown post on a stone foot, an arm with a brace
  reaching over the street, a square paper lantern under a little slate roof. Its paper is painted
  in the one colour the game lights at night (`GLOWING_PAINT_OF.lantern`), and its stone foot is
  kept dark so it does not glow with it. 198 triangles, 113 KB (the Meshy one was 2,632).
- **The waystone** (`waystone.py`): a stone tablet on three steps, a framed blank panel on its face
  and back, four corbels, a small tiled roof with upturned corners. Painted in the greys its paint
  rule names, so only its roof takes a place's colour. 1,768 triangles, 164 KB.
- **The chimney** (`chimney.py`): a tapering brick stack on a square brick base with a stone
  buttress at each corner, a stone band, a sooty stepped head round an open mouth, and a stone
  arch in the front with fire-lit brick behind it. 228 triangles, 198 KB.
- **The boat** (`boat.py`): a river junk of dark planks, pointed at the bow and raised at the
  stern, a rail round an open deck, a cabin aft under an arched mat roof, a rudder, and a mast with
  a cloth sail on eight bamboo battens. 576 triangles, 244 KB.
- **The cauldron** (`cauldron.py`): a round bronze cauldron on three feet over a round stone dais
  of two steps, a green band between raised rings, a thick rim, a curled handle each side.
  1,960 triangles, 170 KB.
- **The sword monument** (`swordMonument.py`): a steel sword point down in four stone steps with
  a block at each corner, a gilt guard with upturned ends, a dark green grip, a faceted jade
  pommel. 470 triangles, 102 KB.
- **The star array** (`starArray.py`): a round stone platform of two steps, an eight-pointed star
  and its rings inlaid in blue, eight eight-sided pillars with a blue crystal in each. The
  crystals and the inlay are painted in the blue the game lights. 1,600 triangles, 165 KB.
- **The boat was kept in Blender after all.** The first build had its sail flat along the hull and
  read thin beside the Meshy boat's full sail. The sail is now bigger and swung 24 degrees across
  the boat, and the two read alike at the pier. It is built bow first, so it no longer needs
  turning (`TURN_OF` is empty).
- **The waystone's stone is paler than its picture** (`#aeaba6`), and it takes a stone prop's shade
  light. Its face is turned from the sun most of the day, and mid-grey stone there was a black
  slab, as the Meshy one's was. It now reads as grey stone in the foothills.
- **In the dim lands a face turned from the sun is still near black,** for these and for every
  building: the Ember Wastes' and Soul Valley's sky gives almost no light. Not changed here.
- **A small roof needs small horns:** `P.roof(..., horn=0.4)` scales the upturned ridge ends,
  which are sized for a building and looked like antlers on a 2 m roof.
- **Against the pictures:** no carved cloud at the waystone's head; no soot streaks down the
  chimney's stack; no ropes or rigging on the boat; the cauldron's band is plain, its feet are
  plain rounded feet and its dais is uncarved; the sword's guard has no scrollwork and its steps
  no key-fret; the star array's pillars are plain.
- **In the code** (`src/world3d/buildingModels.ts`): the waystone's name (`SIGN_AT` 0.5, 0.05);
  how the lantern and waystone stand (`EAVES_OF` [0.3, 0.94] and [0.64, 0.5]); the chimney's embers
  and the cauldron's elixir and fire (`GLOW_OF`); the boat's turn removed; shade light
  (`SKY_LIGHT_OF`: chimney, cauldron, boat 3; sword, star array 2; waystone 4).
- **Frame rate, Azure Foothills, fuller drawing** (the route passes the lanterns, the sect's sword
  and the waystones): no cost that shows. Three runs back to back: 12.8 ms a frame (the settling
  run, straight after the pane had been open), 11.7 ms (68 a second) with the Meshy ones put back,
  11.1 ms (70) with the new ones. Lighter drawing: 8.4, 8.7 and 9.1 ms, which is the machine
  wandering, not the models.
- **Seen in the walk:** lanterns by day and lit at night in Cloudrest and along three sect paths;
  the sword at the Azure Cloud sect; the cauldron at Hundred Pills Valley with its elixir and fire
  glowing; the star array at the Nine Star pavilion by day and night; the four forge chimneys at
  Cinderforge City, embers at the mouth and the hearth glowing by day and night; the boats at
  Tidewatch Pier; waystones in the foothills, the Ember Wastes and Soul Valley with their names.
  **Not looked at:** your own sect (its guardian formation, its sword or cauldron, the waystones on
  its unbuilt plots), a walled city's lanterns, Pearl Quay's boats, anything in the Upper Lands.
  The teleportation array is still drawn from shapes, as before: it has a name and the model has
  no place for one.
- Pictures: `art/blender/previews/small-*.jpg`, with before pictures of the lantern, the sword, the
  waystone and the boats. There are no before pictures of the chimney, the cauldron or the star array.

## What to watch

- **Less carving.** Building by code gives clean shapes and drawn windows; Meshy gave rough but
  rich surfaces. Roof ornaments, brackets and carved boards will be plainer on every one.
- **Two styles until it is finished.** Between releases a town has remade homes beside Meshy
  venues. Release 1 and 2 together cover almost everything in a town's streets.
- **The hard ones.** The pagoda (a roof to every storey), the gate (name and emblem),
  the gatehouse (you walk through it) and the boat (curved hull) needed the most care. The boat
  came out well enough to keep; the stone lion is still one for Meshy.
- **Everything measured on a Meshy model is measured again** on its remake, or a name board hangs
  in the air or a glow sits beside its lantern.
