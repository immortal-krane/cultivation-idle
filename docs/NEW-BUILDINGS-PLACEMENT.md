# Where the sixteen new buildings go

Approved by the owner 2026-11-28. All three releases are built (Cloudrest and the farms, the other
climates, the cities): see "as built" below for what differs from the tables.

The sixteen buildings were made in Blender (`art/blender/`, one recipe each, game files in
`art/blender/out/`). This is the plan for standing them in the walk.

## The rules the plan follows

- **Swap, don't add.** Most new buildings take the place of a plain house or hut that is already
  there. The town keeps its size, its streets and its doors, and the frame rate barely moves,
  because one building is drawn in place of another.
- **A chosen few per place.** No settlement gets more than three new kinds. Every new kind costs a
  little speed (its own picture in video memory, two more draws a frame).
- **Shape gives the variety, the town gives the colour.** Town buildings are repainted in each
  town's colours, as the current ones are. The climate homes keep their own colours.
- **Looks only.** The apothecary, inn, wine shop and smithy are houses with a different face. You
  cannot go in or buy there. Their boards stay blank. (Making them real shops would be a new
  feature, not part of this.)
- **Nothing is lost.** Every venue, door, market and sect stays where it is.

## Who gets what

### Towns

| Town | Region | What changes |
| --- | --- | --- |
| Cloudrest Town | Azure Foothills | An apothecary and a pair of shophouses replace two houses. A well pavilion stands in the square. The three farmhouses out on the terraces become the new farmhouse with its yard. |
| Frostmarch Hold | Frostpeak | Snow lodges replace three houses. A smithy replaces one. |
| Tidewatch Harbour | Leviathan Coast | A fisher's hut stands beside the pier. An inn and a wine shop each replace a house. |
| Ninewells Oasis | Mirage Sands | Earth houses replace four houses. A well pavilion stands in the square. |
| Pearlhaven | Thousand Isles | A fisher's hut stands by Pearl Quay. A pair of shophouses replaces a house. |
| Cloudsaddle Monastery | Cloudpiercer | The mountain temple replaces the hall on the square. Snow lodges replace two houses. |
| Kingsrest Lodge | King's Hunt | An inn and a smithy each replace a house. A watchtower stands by the north gate. |

### Villages

| Village | Region | What changes |
| --- | --- | --- |
| Reedmoor Landing | Blackwind Marsh | A fisher's hut replaces one stilt hut. The rest stay on their stilts. |
| Nineleaf Camp | Venom Jungle | Bamboo stilt houses replace three huts. |
| Willowmere | Willowmere | Thatched cottages replace three huts. A granary stands behind the lane. |
| Ramstone Camp | Kunlun | Snow lodges replace three huts. |
| Lampwick | Ghostlight Fens | Thatched cottages replace two huts. A well pavilion stands in the lane. |
| Redcord Watch | Southern Wilds | Bamboo stilt houses replace three huts. A watchtower stands by the arch. |

### Cities

| City | Region | What changes |
| --- | --- | --- |
| Cinderforge City | Ember Wastes | Smithies replace two street houses. An inn replaces one. A watchtower stands inside the south gate. |
| Red Dust City | Red Dust | Earth houses replace the eight houses of the back rows. An inn and a wine shop each replace a street house. A memorial arch stands over the road outside the south gate. |
| Gatewatch City | Ascension Gate | A watchtower stands inside each gate. An inn and an apothecary each replace a street house. A memorial arch stands over the road outside the south gate. |
| The Jade Court Bazaar | Jade Court | Pairs of shophouses replace four street houses. A wine shop and an apothecary each replace one. A memorial arch stands over the road outside the south gate. |

Soul Valley and the Fallen Battlefield have no settlement and get nothing.

## How many of each

Inn 5, watchtower 5, well pavilion 3, apothecary 3, shophouse 3 places, wine shop 3, smithy 3,
snow lodge 3 places, fisher's hut 3, memorial arch 3, thatched cottage 2 places, earth house 2
places, bamboo house 2 places, farmhouse 1 region (three farms), granary 1, mountain temple 1.

## How it is built

- A house or hut slot can name the model that draws it. It stays a house to everything else in
  the game (bumping into it, people, tests), so a swap cannot break a town.
- The few buildings that are added, not swapped (wells, watchtowers, arches, the fisher's huts by
  the piers, the granary), are new pieces on clear ground, checked by the existing rule that
  nothing is built on top of anything else.
- A shophouse is narrow, so two stand side by side in one house's plot.
- Each model is told its size on its plot, where its stone base ends (for repainting), and, for
  the climate homes and the arch, the colours it is painted in.
- Until a model has loaded the game draws its own plain stand-in, as it does now.
- The game files move from `art/blender/out/` to `art/models/buildings/` only as each release
  uses them, so no deploy ships a building no town has.

## Three releases, each checked before the next

1. **Cloudrest and the farms.** The town every player sees first: apothecary, shophouses, well
   pavilion, the terrace farmhouses. This release also builds the swap itself. Frame-time test in
   the Azure Foothills before and after.
2. **The other climates.** The six villages, and Frostmarch Hold, Ninewells Oasis, Tidewatch
   Harbour, Pearlhaven and Cloudsaddle Monastery. Frame-time test in one village and one town.
3. **The cities and landmarks.** Kingsrest Lodge and the four cities: inns, wine shops, smithies,
   watchtowers, arches. Frame-time test in Red Dust City, the busiest.

Each release: `npm run verify`, the frame-time test, a walk through the changed places with
pictures for the owner, then the owner decides whether it ships.

## Release 1 as built (2026-11-28)

- **Cloudrest Town:** the apothecary stands south-east of the square (the second house plot on the
  east side), the pair of shophouses north-west of it, the well pavilion on the square's west side
  between the shrine and the first house.
- **The terraces:** the three farmhouses are the new farmhouse with its walled yard. Their level
  ground grew from 5.5 m to 7 m across to carry the yard.
- **In the code:** `TOWN_LOOK` and `IN_PAIRS` in `src/world3d/site.ts` say which plot is which
  model; a piece's `model` names what draws it; `well` is a new kind of piece; sizes are in
  `EAVES_OF` in `src/world3d/buildingModels.ts`. To give another town a building, add a line to
  `TOWN_LOOK` and copy the model from `art/blender/out/` to `art/models/buildings/`.
- **The shophouse was narrowed** (no eaves or ridge horns at its sides) so two stand wall to wall.
- **Frame rate, Azure Foothills, the owner's machine** (`docs/FRAME_TIME_REPORT.md`): fuller drawing
  8.6 ms a frame before (100 a second), 9.3 ms after (91 a second), the same on a second run; lighter
  drawing 6.4 ms before, 7.0 ms after. About 8% slower for four new kinds, above the 60 target.
- Pictures from the walk: `art/blender/previews/cloudrest-*.jpg` and `foothills-farmhouse.jpg`.

## Release 2 as built (2026-11-28)

Everything in the towns and villages tables above stands as listed, with these details:

- **Villages:** the new homes take the plots at the two ends of the lane, never the two middle
  ones. Those stand right beside the market's stalls, and a stilt house's ladder, a lodge's steps
  or a cottage's porch came down behind a stall there.
- **Lampwick's well** stands beside the lane, past the market, not at its head: the way north runs
  straight up the lane, and a test caught the well blocking it.
- **Inns** take the plot at the north end of the street on the west side, made wider for them.
- **The harbours' fishing huts** stand at the water's edge beside the pier's road, on a small
  landing of their own, door to the road and deck to the water.
- **Cloudsaddle's temple** stands where the hall stood, on a deeper plot, facing the square.
- **Repainting.** The town buildings are repainted for each town like the older ones, but keep
  their bare timber and brass by name (`PAINTED_OF`, `BARE` in `buildingModels.ts`). A snow lodge
  keeps its timber and stone and takes the town's roof, so it is white where the snow lies. The
  thatched cottage, bamboo house, earth house and fishing hut are never repainted.
- **In the code:** `TOWN_LOOK` has a line a settlement; `PLOT_OF` gives a model its own plot;
  `tower` is a new kind of piece.
- **Frame rate** (`docs/FRAME_TIME_REPORT.md`), fuller drawing: Frostmarch Hold 6.3 ms a frame
  before, 5.9 ms after; Willowmere 10.5 ms before, 10.1 ms after. No cost: the lodges and
  cottages are lighter than the houses they replace.
- **Seen in the walk:** Frostmarch Hold, Cloudsaddle Monastery, Tidewatch Harbour, Willowmere,
  Redcord Watch, Ninewells Oasis, Lampwick and Reedmoor Landing. **Not walked:** Pearlhaven,
  Nineleaf Camp and Ramstone Camp, which use the same models and plots and pass the same tests.
- Pictures: `art/blender/previews/` (frostmarch-*, cloudsaddle-*, tidewatch-*, willowmere-*,
  redcord-*, ninewells-*).

## Release 3 as built (2026-11-28)

- **Nobody can walk the Upper Lands yet** (`WorldPage.tsx`: the walk is off there). Gatewatch City,
  the Jade Court Bazaar and Kingsrest Lodge are laid out and pass every layout test, but no player,
  and nobody here, has seen them in the walk. They are there for when the Upper Lands walk opens.
- **The memorial arches stand inside the south gate**, over the main street between the first two
  rows of houses, not outside it. A player arrives two metres outside the gate facing the city, so
  an arch outside would stand behind them.
- **The arch's middle opening was widened** in the model. Townsfolk walk the street two abreast, and
  a test caught them walking into its pillars.
- **Watchtowers take a house's plot.** In Kingsrest the last plot by the north gate; in Cinderforge
  and Gatewatch a back-row plot in the corner inside the wall, because the plots beside a city's
  south gate are venues. Gatewatch has one by each gate (south-east and north-west corners).
- **Inns in a city** stand one row in from the gate, where there is room either side: the plot
  beside a gatehouse runs into its tower.
- **Cinderforge City:** a smithy either side of the square, an inn, a watchtower. **Red Dust City:**
  an inn, a wine shop, earth houses on all eight back-row plots, the arch.
- **In the code:** `back` and `arch` in `TOWN_LOOK`; `kind` in `PLOT_OF`; `paifang` is a new kind
  of piece, with four `post` pieces for its pillars.
- **Frame rate** (`docs/FRAME_TIME_REPORT.md`), Red Dust City, fuller drawing: 8.0 ms a frame before
  (112 a second), 8.3 ms after (111 a second). No real cost.
- **Seen in the walk:** Red Dust City and Cinderforge City.
- Pictures: `art/blender/previews/reddust-memorial-arch.jpg`, `cinderforge-smithy.jpg`.

## Shade check (2026-11-29)

The owner asked for the Blender-built buildings to be checked for the black shade the props had.

- **The cause** is the same as for the props (`docs/PROPS-PLACEMENT.md`, release 3): the walk's sky
  light is set for white plaster, so paint much darker than that is nearly black on the side away
  from the sun. It is not the shade painted into the models.
- **Eight take more sky light now** (`SKY_LIGHT_OF` in `src/world3d/buildingModels.ts`). Three
  times: the snow lodge, well pavilion, granary, fisher's hut, watchtower, thatch cottage and
  memorial arch, whose walls are logs, planks, stone or mud. Twice: the earth house.
- **Eight are unchanged:** the apothecary, shophouse, inn, wine shop, farmhouse, smithy, mountain
  temple and bamboo house. Their walls are plaster (or pale bamboo), and in shade they are as dark
  as the older buildings beside them, no darker.
- **The older (Meshy) buildings are untouched.**
- **How they were checked:** each model's paint was measured (the snow lodge and well pavilion are
  the darkest, under half as bright as an older house), then each kind was looked at from its
  shaded side in the walk. Seen before and after: the snow lodge and the earth house. Seen after
  only: the well pavilion, granary, thatch cottage, fisher's hut, watchtower, memorial arch.
- **Weather got in the way.** It was storming at Tidewatch Harbour and raining at Redcord Watch, so
  the fisher's hut, wine shop, inn and watchtower were judged in bad light. The watchtower's stone
  foot is still very dark in rain.
- **Frame rate** was not measured again: nothing new is drawn, only how bright the shade is.
- Pictures: `art/blender/previews/shade-*.jpg`.

## What to watch

- **Frame rate.** The Azure Foothills already run near 50 frames a second in the fuller drawing on
  the owner's machine, under the 60 target. Release 1 adds three kinds there. If the test shows a
  real drop, the well pavilion goes first (it is the only one that is an extra building).
- **The mountain temple** is the heaviest model (about 11,800 triangles). It stands once.
- **Two styles side by side.** New buildings are cleaner than the Meshy ones next to them. If that
  jars in the walk, the answer is to remake the old ones the same way, which is a later job.
