# Where the 22 props go

Approved by the owner 2026-11-28. All three releases are built (towns, cities and villages; farms
and the wilds; places of cultivation), see "as built" below. The stone lions are the one thing left
out, until the lion is remade.

The props were made in Blender (`art/blender/props/`, one recipe each, game files in
`art/blender/out/props/`). This is the plan for standing them in the walk. It follows on from
`docs/NEW-BUILDINGS-PLACEMENT.md`.

## The rules the plan follows

- **By rule, not by list.** A prop goes wherever its rule fits ("wine jars beside every
  restaurant"), so every settlement is dressed the same way and a new town gets its props for free.
- **Against a wall, out of the way.** Props stand beside buildings and at corners, never in a
  street, a doorway or a path somebody walks. The tests that caught the well and the arch (nothing
  built on anything, nobody walked through a wall, the way through town open) cover props too.
- **A few per place.** No settlement gets more than six kinds. Players found the game had too much
  on screen; props are background, not something to read.
- **Nothing to learn, nothing to click.** Props are scenery. They add no text, no prompt and no
  gathering spot.
- **Their own colours everywhere.** Wood, stone and bronze are not repainted for each town.

## Release 1: towns, cities and villages

| Where | What stands there |
| --- | --- |
| Just inside the south gate of a town or city; by a village's arch | A notice board |
| Beside the door of every restaurant | Wine jars |
| Beside every inn | Barrels, and a hand cart |
| At two outer corners of every market | Crates and grain sacks |
| Beside a city's market | A trader's goods laid out (cities only) |
| Beside every apothecary | A herb drying rack |
| Beside every smithy | A firewood stack |
| In front of a town's shrine, and of Cloudsaddle's temple | An incense burner |
| In a village with no well pavilion, beside the lane | The plain well |
| In a village, beside one hut | A firewood stack and a wheelbarrow |

Wine shops get nothing more: they have their own jars.

## Release 2: farms and the wilds

| Where | What stands there |
| --- | --- |
| The three terrace farms in the Azure Foothills | A scarecrow in front of each, beehives beside its yard wall |
| A terrace channel in the Azure Foothills | The water wheel, if a spot beside running water passes the checks; left out if none does |
| The five blank steles out in the wilds (Frostpeak, Willowmere, Red Dust, Thousand Isles, Cloudpiercer) | Drawn as the new stele on its tortoise |

The Stele of the Nine Serpents and the Weeping Stele keep the look they have now: one has its
serpents and the other its water, and the new model has neither.

## Release 3: places of cultivation

| Where | What stands there |
| --- | --- |
| Every sect's courtyard | Three practice dummies and a weapon rack to the sides, an incense burner before the main hall |
| The sword courtyard in the Azure Foothills | Practice dummies and a weapon rack |
| The wayside shrines of Soul Valley and the Fallen Battlefield | The cracked bell in its frame |
| Your own sect, by what it specialises in | Body: the stone bath. Seclusion: the reflecting basin. Sword: dummies and a rack. Pill: a herb rack. An incense burner before the hall whichever it is. |
| Each sect's gate, and the steps of a city's great hall | A pair of stone lions, **once the lion is remade** (see below) |

## The stone lion

The lion built in Blender is plain and blocky. The mane, the snarl and the carved plinth in the
reference picture need a sculpted model. The plan leaves the lions out until one is made with Meshy
from `art/model-refs/props/stoneLion.png` (about 15 credits, the owner's call).

## How it is built

- A prop is a new kind of piece that names its model, as a swapped house does. It ships in
  `art/models/buildings/` with the buildings, because the same code draws it.
- Until its model has loaded a prop is not drawn at all: a stand-in box would only be noise.
- The big ones are solid (cart, well, racks, notice board, bell, bath); a jar or a sack is too.
- Each rule is a few lines beside the code that lays the thing it stands by (`site.ts`).

## Three releases, each checked before the next

Each release: the layout tests, `npm run verify`, the frame-time test before and after, a walk
through the changed places with pictures, then the owner decides whether it ships.

## Release 1 as built (2026-11-28)

- **The notice board stands outside the gate**, beside where you arrive, facing the road: by a
  village's arch, to the right of a town's south gate, beside a city's gatehouse. Inside the gate
  it was jammed between the gate's pillars and the first building's steps.
- **Wine jars stand to the left of a restaurant's door.** Its host stands to the right.
- **Market goods stand behind the east stalls** (crates south, sacks north), and a city's trader's
  wares behind the south-west one. Nothing stands behind the north-west stall: the stallholder does.
- **Villages get no crates or sacks:** their huts crowd the stalls. They get the board, the plain
  well (where there is no pavilion), firewood against the last hut on the west side with a
  wheelbarrow beside it, and wine jars where there is a restaurant.
- **Cloudsaddle's temple gets no incense burner:** its model has one on its platform already.
- **The six-kind cap is real.** Where the rules ask for more (Kingsrest Lodge, Tidewatch Harbour,
  the cities), the kinds are kept in this order: notice board, wine jars, crates, incense burner,
  grain sacks, village well, barrels, herb rack, firewood, hand cart, wheelbarrow, trader's wares.
  So an inn's hand cart, a smithy's firewood and a city's trader's wares are often the ones left out.
- **The plain well ships as `villageWell`**, so it is not confused with the well pavilion.
- **In the code:** `dress()`, `PROP_SIZE`, `PROP_ORDER` and `PROP_KINDS` in `src/world3d/site.ts`;
  `prop` is a new kind of piece; `PROPS` in `buildingModels.ts` sizes and colours them. To add a
  rule, add a line to `dress()` and a size to `PROP_SIZE`, and copy the model to
  `art/models/buildings/`.
- **Frame rate, Cloudrest, fuller drawing** (`docs/FRAME_TIME_REPORT.md`): 8.7 ms a frame before
  and after (94 a second before, 92 after); the slowest one frame in twenty went from 19 ms to
  25 ms on the one run. Lighter drawing unchanged.
- **Seen in the walk:** Cloudrest (board, wine jars, crates, herb rack, incense burner) and
  Willowmere (firewood, wheelbarrow). **Not looked at:** a city, the plain well in place, the
  barrels and hand cart by an inn. They pass the same tests.
- Pictures: `art/blender/previews/props/cloudrest-*.jpg`, `willowmere-firewood-wheelbarrow.jpg`.

## Release 2 as built (2026-11-29)

- **The farms:** each of the three terrace farms has a scarecrow a few steps in front of its yard
  wall and to the right of the gate, and beehives on a bench along the yard's side wall. Both stand
  on the ground levelled for the farm.
- **The water wheel found its place:** over a terrace channel east of Cloudrest. A channel is a
  metre wide, the width between the wheel's rims, so the wheel runs in the channel with a support
  on each bank. It stands on the channel's bed, 55 cm below the banks, and its hub was lowered in
  the model so the rims dip into the 14 cm of water. The code picks the stretch of channel nearest
  the town that runs straight and level and is clear of everything built and of the roads.
- **The steles:** the five blank ones (Frostpeak, Willowmere, Red Dust, Thousand Isles,
  Cloudpiercer) are drawn by the new stele, about a third bigger than built so it stands as tall
  as the old one. The Stele of the Nine Serpents and the Weeping Stele are unchanged.
- **Dark in shade.** A stele's shaded side went nearly black in rain. (Fixed for every prop in
  release 3, which also found the real cause: see "Props take more of the sky's light" below.)
- **These do not count towards a settlement's six kinds:** they stand out in the wilds.
- **In the code:** after the farms in `siteFor()` (`src/world3d/site.ts`); `layLandmark()` for the
  steles; the four models are in `PROPS` in `buildingModels.ts`.
- **Frame rate, Azure Foothills:** no cost. Three runs in the same hour, fuller drawing: 9.5 ms and
  9.8 ms a frame with these props, 10.2 ms with them switched off for a control run. (All three
  are slower than the 8.7 ms measured an hour earlier: the machine had slowed down, which is why
  the control was run.)
- **Seen in the walk:** the water wheel, a farm's scarecrow, Willowmere's stele. **Not looked at:**
  the beehives up close, the other four steles.
- Pictures: `art/blender/previews/props/foothills-water-wheel.jpg`, `foothills-scarecrow.jpg`,
  `willowmere-stele.jpg`.

## Release 3 as built (2026-11-29)

- **Every sect's courtyard:** three practice dummies, each in front of one of the disciples who
  drill there, so they have something to strike at (the fourth drills in the open). A weapon rack
  at the south end of the east hall. That includes the sect in a land with no town (Soul Valley's).
- **Two incense burners, not one:** either side of the main hall's steps. The middle is taken: the
  hall's door, its head and its elders stand there.
- **The sword courtyard:** three dummies down its west side and a weapon rack before the east
  gallery. The middle is left open.
- **The wayside shrines** of Soul Valley and the Fallen Battlefield: the cracked bell in its frame
  beside the shrine, on the side you arrive from.
- **Your own sect:** a burner either side of the main hall's steps, and on the east of the front
  court (the Spirit Vein has the west) what its specialty practises with. Sword: three dummies and
  a rack in a row. Pill: two herb racks. Body: the stone bath. Seclusion: the reflecting basin.
  Talisman: nothing more.
- **No stone lions**, as planned, until the lion is remade.
- **The stone bath is lighter than its picture.** The picture's dark grey stone was a black shape
  in the walk; it is now a mid grey (`art/blender/props/stoneBath.py`).
- **Props take more of the sky's light.** The black shaded sides were not the shade painted into
  the models. The walk's sky light is set for pale walls, and bare wood, stone and bronze are much
  darker, so a prop's side away from the sun was nearly black: the bath and the weapon rack were
  silhouettes from the north. Every prop (releases 1 and 2 and the steles too) now takes four times
  the sky light a building does (`skyLightOf` in `buildingModels.ts`). The dark-walled buildings
  built in Blender were checked and lifted afterwards: `docs/NEW-BUILDINGS-PLACEMENT.md`, "Shade
  check".
- **These do not count towards a settlement's six kinds.**
- **In the code:** `sectProps()` and `DRILL_SPOTS` (shared with `people.ts`, so a dummy stays in
  front of its disciple) in `src/world3d/site.ts`; the courtyard and the wayside shrine in
  `siteFor()`; the specialty in `ownSectSite()`.
- **Frame rate, Azure Foothills, fuller drawing:** no cost. Two runs minutes apart: 10.2 ms a frame
  (75 a second) with these props, 10.2 ms (77 a second) with them switched off for a control. The
  run before the work measured 8.9 ms and the first run after it 11.5 ms: the machine slows over a
  long session and after a Blender bake, as in release 2, so only the pair run together counts.
- **Seen in the walk:** the foothills sect (dummies, rack, burners), the sword courtyard, Soul
  Valley's bell, and your own sect as a body, seclusion, sword and pill sect. **Not looked at:**
  the other sects, the Fallen Battlefield's bell, a talisman sect, anything in the Upper Lands.
- Pictures: `art/blender/previews/props/sect-*.jpg`, `sword-courtyard.jpg`,
  `soul-valley-cracked-bell.jpg`, `own-sect-*.jpg`.

## What to watch

- **Frame rate.** A prop is light (150 to 1,800 triangles), but every new kind is two more draws a
  frame. Release 1 adds up to six kinds to a town. The four new buildings cost Cloudrest about 8%;
  if the props cost it more than another 5%, the release is trimmed to the four kinds that show
  most (notice board, wine jars, crates, incense burner).
- **The Upper Lands** get their props by the same rules, but nobody can walk there yet, so they
  cannot be seen or checked in the walk.
- **Details that differ from the pictures:** the incense burner has no lid, the bell's crack is a
  plain dark line, the stele's cloud top is three rounded lumps. Most props were built from their
  written descriptions; only four of the 22 pictures were opened.
