# Watabou references for the Steam settlements

Made 2026-12-12 with Watabou's Medieval Fantasy City Generator (v0.11.5) in the app's browser. These are
planning references only. Nothing in Unity or the world generator was changed, and Cloudrest's layout and
footprints are untouched. **The proposals at the end wait for the owner's approval.**

Pictures: `art/references/watabou/01-08*.jpg` (800 px screenshots of the map).

The browser pane could not save the generator's own PNG and JSON files to disk, so each layout's JSON was
exported and measured inside the page (numbers below). Every map comes back exactly from its link: open it,
right-click, Export as PNG, SVG or JSON.

## What the generator offers

- Right-click menu: New city, Warp (drag the streets about), Colours, Export as PNG / SVG / JSON,
  Generate, Settlement (names, buildings, population, permalink), Style.
- Generate panel: Small / Medium / Large, size, and the features citadel, inner castle, walls, river,
  coast, plaza, temple, shanty town, greens. Roads tab: how many roads leave the town.
- The link carries every setting: `size`, `seed`, `citadel`, `urban_castle`, `plaza`, `temple`, `walls`,
  `shantytown`, `coast`, `river`, `greens`, `gates`.
- JSON holds roads, walls, rivers, squares, fields, greens, trees, districts with names, and every
  building outline. Units are metres (checked against the map's scale bar).

## The eight references

Base link: `https://watabou.github.io/city-generator/` followed by the settings shown.

| # | Kind | Settings | Buildings | Inside / outside the wall | Notes |
| --- | --- | --- | --- | --- | --- |
| 1 | Walled capital | `?size=40&seed=8102&citadel=1&urban_castle=1&plaza=1&temple=1&walls=1&river=1&greens=1&gates=-1` | 1,090 | 915 / 175 | wall 2.8 km, 28 towers (one every 99 m); castle in its own small walled court in the middle; streets run from every gate to the plaza |
| 2 | Riverside trading town | `?size=26&seed=4417&plaza=1&temple=1&walls=1&shantytown=1&river=1&gates=-1` | 855 | 536 / 319 | river curls round the wall; a bridge suburb on the far bank; houses string out along every road outside the gates |
| 3 | Merchant port | `?size=22&seed=7731&plaza=1&walls=1&shantytown=1&coast=1&river=1&gates=-1` | 791 | 317 / 474 | the town has outgrown its wall toward the water: dock wards, piers, a ferry suburb |
| 4 | Farming village | `?size=10&seed=2209&temple=1&river=1&greens=1&gates=-1` | 75 | no wall | one cluster at the bridge, shrine in the middle, strip fields all round |
| 5 | Mountain village | `?size=12&seed=5180&citadel=1&temple=1&walls=1&gates=1` | 129 | 120 / 9 | one gate; the keep stands on a walled spur outside the town |
| 6 | Mining valley | `?size=14&seed=6603&shantytown=1&river=1&gates=-1` | 298 | no wall | a long thin town on both banks of a valley river, 700 m end to end |
| 7 | Organic residential | `?size=30&seed=9342&greens=1&gates=-1` | 470 | no wall | no plan at all: roads meet in the middle, houses thin out into ribbons, a village green |
| 8 | Market district | `?size=18&seed=3355&plaza=1&temple=1&walls=1&gates=4` | 337 | 268 / 69 | four gates, four streets meeting at the market; a smiths' suburb outside one gate |

Measured across all eight:
- **Buildings stand wall to wall.** The median gap to the nearest neighbour is 0 m; three in four gaps are
  under 1-3 m. Openings come from streets, alleys and courtyards inside blocks, not from space between
  houses.
- **Buildings cover about 60% of the ground inside a wall** (0.57 to 0.62 in every walled town).
- **Building outlines: median 20-24 m long and 12-15 m deep** (a building here is often a row of
  houses under one outline).
- **Squares are small:** 2,750 to 5,100 m², about 1-2% of the walled area.
- **Wall towers every 70-100 m.**
- **A good share of every walled town lives outside its wall**: 16% (capital) to 60% (port).
- **Every map has 4 to 10 named districts** of very different sizes, and the small ones (Castle, The
  Forge, Bone Docks, Four Temples) are the memorable ones.

## How Cloudrest and the towns compare

Cloudrest: walls about 540 × 460 m (about the size of reference 2), four avenues each way making 16 wards,
lanes in bands inside each ward, alleys between them, 886 buildings in 129 compounds and along the
streets.

- **The grid is right for a Chinese city, so keep it.** Watabou plans European towns: streets that wander
  from gate to market. A planned Chinese capital is a walled grid of wards, so the avenues and wards stay.
  What the references show is everything around the grid.
- **Nothing lives outside Cloudrest's wall.** Every walled reference has gate suburbs: houses, inns and
  workshops strung along the roads for 100-300 m beyond each gate, and a bridge suburb where a road crosses
  water. Today Cloudrest's wall ends at open country.
- **Inside the wards the lanes are parallel bands.** In the references, lanes bend and some cut across
  toward a gate or the market, so no two blocks are the same shape. Ours still repeat.
- **The common wards are looser than the references.** Commoner houses there are terraced, wall to wall.
  Ours stand on separate lots with gaps.
- **The towns are hamlet-sized** (12 to 42 buildings against 75 to 300 in the references). That is right
  for the game's scale and frame time. Their *shapes* can still learn from the references: the riverside
  town hugging its bend, the mining hamlet strung along its stream, the mountain village with one gate and
  a lookout or keep on a spur, the farming village clustered at its bridge.

## Proposed improvements (all seven approved 2026-12-12 and built; results below)

1. **Gate suburbs.** Along the road out of each Cloudrest gate, 150-250 m of roadside buildings
   thinning outward: relay inns, stables and caravan yards, tea stalls, a smithy, a roadside shrine.
   Built by the same lot code as the strips inside, facing the road. Small cost: about 60-120 buildings,
   all from the kits.
2. **A bridge suburb** where the Willowmere road crosses Azure River: a ferry landing, a few warehouses and
   a cluster of houses on the far bank.
3. **Bent and cross-cutting lanes inside the common and craft wards.** Keep the bands, but let one lane in
   each ward bend toward the nearest gate or the market, and vary band widths per ward, so blocks stop
   repeating. The avenues and ward edges do not move.
4. **Terraced rows in the common and craft wards.** Shops and houses along lanes share side walls (gap 0),
   with openings only at alleys and courtyard gates. This brings the cover inside the wall toward the
   references' 60% and reads as a busy city from the air. Noble and cultivator compounds keep their walled
   yards.
5. **Named districts with one landmark each.** Give the 16 wards names in the masterplan's spirit (for
   example the Dyers' Quarter, Lantern Row, the Scholars' Ward), each with one thing seen from the street:
   a dye-vat yard, a lantern arch, a bell tower. The minimap and the dialogue can then say where you are.
6. **Towns reshaped, same sizes.** Riverside town wrapped round its bend with a jetty; Mining hamlet as a
   line along its stream up the gorge; Mountain village behind one gate with its lookout on a spur;
   Farming village pulled tight round its bridge and shrine with strip fields outside. Building counts stay
   as they are.
7. **Wall towers every 80-100 m** on Cloudrest's wall, if it has fewer now (Chinese walls carry bastions
   at about that spacing).

Each one is a change to `FoothillsCity.cs` or the towns' recipe, checked as before: the footprint report,
the Foothills bench and test tile 29. Items 1, 2 and 6 add buildings, so they come after the kits are wired
into the builder.

## What was built (2026-12-12)

The owner approved all seven. Code: `Assets/Editor/FoothillsSettle.cs` (new), with small changes in
`FoothillsCity.cs` and `FoothillsLayout.cs`; settings in `foothills.json` (`layout.city.wards`,
`suburbs`, `bastionEvery`, each town's `form`). Cloudrest's grid, avenues, wall line and districts stay.

1. **Gate suburbs:** 103 buildings along the five roads out of the gates, 22 to 230 m out, thinning with
   distance: inns, stables, tea stalls, a smithy, homes and farms, one roadside shrine each (south 22,
   Soul Valley 24, Frostpeak 28, Willowmere 24, Red Dust 5: the river is close outside the east gate).
2. **Bridge suburb:** where the Willowmere road crosses the Azure River at (-947 E, -585 N), 18 buildings
   on both banks with warehouses, and two plank landings from the bank.
3. **Lanes:** in the home and craft wards the lanes lean and wander more, band widths vary per ward, and
   one cross lane cuts each ward from its inner corner.
4. **Terraced rows:** 77 terraced houses and 29 terraced workshops share side walls along the lanes,
   with yard fences behind. Walled courtyard homes stay beside them: 38 on the lanes and 17 more set
   inside the blocks, each reached by a footpath through a gap between rows.
5. **Named wards:** all 16 wards are named, each with its landmark (dye yard, well, bell tower, pavilion,
   shrine, chimney, hall), listed in `Assets/World/Built/Foothills/cloudrest-wards.json` for the minimap and dialogue.
6. **Towns:** Riverside has a waterfront street along 180 degrees of its bend and a landing; the Mining
   hamlet is strung along its road with a back street on the higher side; the Mountain village sits
   behind a low wall with gate towers on the main road; the Farming village is pulled round its bridge
   with a shrine at its heart. Counts unchanged: 42, 12, 20, 22. Strip fields are not drawn: there is no
   field system yet.
7. **Wall towers:** 11 towers stand out from the long sides, about every 90 m, besides the corners and
   gatehouses.

City: 898 buildings (was 886), ground under roofs about the same (23% of the walled area). In all
1344 footprints in the Foothills.

Measured on the main PC (RX 9060 XT, 1600 x 900, High): test tile 29 PASS, none failed; Foothills
worst frame 11.2 ms (was 10.8), none over 50 ms, at most 829 draw calls (was 772), 1.22 million
triangles, 397 MB. Top views: `unity/out/fh9-city-top.png`, `fh9-city-wide.png`, `fh9-riverside.png`,
`fh9-farming.png`, `fh9-mountain.png`, `fh9-mining.png`, `fh9-bridge-suburb.png`.

