# Mirage Sands and Thousand Isles: ready for their first build

27 December 2026. All of this is on paper: checked by script on the ground of today's game, **not built and not seen in Unity**. The plans of the overhaul for both lands are in
(`prep/d2/mirageSands.md`, `prep/d2/thousandIsles.md`, with the stands, stairs, dunes, fort and wreck they name), and the expansion is switched on in both.

## What the first four lands taught, and how these two stand to it

| Lesson | Looked for with | Mirage Sands | Thousand Isles |
| --- | --- | --- | --- |
| Houses of today stay | plan keys `"newFloors": "after"`, `"late": true` | both on | both on |
| Ground in ridges a metre wide (rounding in the builder) | mended in `LandGorge.cs`, `NewLanes.cs` (`EvenStart`) | would have hit 20 of the plan's 21 hills | mended with it |
| Level floors one above another, a raw bank between | `tools/terrace-try.mjs` | walls at the House of Unpoured Glass (94 m, two stairs), the Cool Cellar, the Court of Small Foxes, the diggers' camp | none needed |
| Somebody stands where it is steep, or where a wall goes | the same, its `MOVE` lines | 8 spots moved, none left | 1 spot moved, none left |
| Houses with wet feet | `tools/lessons.mjs` | none | two at the Quiet Oar were 0.2 m over the sea: they have a floor |
| Lanes that end off the land, or miss their boardwalk; flights that meet | the same | none | none |
| New places on bare ground | `tools/dress.mjs` | six places dressed, 129 things | eight places dressed, 187 things |
| A piece that is not in the kit | names against `kit.json` | nothing missing | nothing missing (the cliff stair is made after the first build, below) |

`tools/seams.mjs` first, always: it proves that the heights are read rightly. Before it was there, some tiles were read from the wrong byte, and a school on the shore seemed to lie under a mountain.

## Against part B of `FRESH-EYES.md`

1. The forge: neither land has one.
2. Goods and jars: both use the new goods and jars from the kit. Neither has an auction house or a teahouse today.
3. A bare wall on arrival: each dressed place has its people's own things at walls and doors. Pearlhaven, Ninewells and the other towns of today are not touched. **Look at the first picture from each way in.**
4. The hard edge between tall grass and bare ground: a mend is drafted (`Core/GrassEdge.cs`; see `OPEN.md`) and is tried in these two first. Look at Lotus Ring and the north shore.
5. Houses alike: a house of today keeps its kind (standing rule), so in Pearlhaven only wear and colour differ. Of the new villages the Quiet Oar has five of one model in eleven, Keelrest eight in 26. Not more than that.
6. Not for these two.

## In what order

1. Build Mirage Sands and Thousand Isles once. Read in each report: `NOT PUT DOWN`, `NO ROOM FOR`, `NO MODEL YET`, "Walls between floors" with `NOBODY COMES TO`, and "Ground in ridges a metre wide (must be 0)".
2. `sectspans.py` makes the cliff pagoda's stair from the measure the first build wrote (Blender, one piece). Then the Isles once more.
3. `houses-today.py` for both, then people and rows against today's. **In Mirage the hills change where they were ridged, so count its houses with care.**
4. Join, all checks, a play round, pictures.

## Look at these first

- Mirage: the high dunes and the shut valley (walk in and out by the same gap); the long wall at the glass monks; the three pits; the Sand Reader's way down; the far shore of the lake at 6484 E, -3441 N, ridged in today's game too.
- Isles: the pagoda's shelf and stair, the fort's fill, the planks and the hole in the wreck, the boat there and back, the islet heaped up for Keelrest, the beach of the lair's island (a straight dark ledge in today's game), the breathing island with nothing standing on it.

## How long

By the four lands that stand: a build of two lands and their checks took about 50 minutes (27 December, 01:05 to 02:00), the join with every check about 40 (02:46 to 03:27). Venom Jungle and the Fens together
took roughly nine hours from first build to clean checks, in two sittings, with Azure and Willowmere finished in the same time: most faults were found in Unity, and each meant a round.

| Step | Time |
| --- | --- |
| First build of both, with checks | 50 min |
| The cliff stair, the Isles again | 30 min |
| Two to four rounds of mends | 1 h 40 to 3 h 20 |
| Join and all checks | 40 min |
| Play round and pictures | 45 min |
| **Both lands** | **about 4½ to 6½ hours** |

Venom Jungle, the Fens and Willowmere have to be built once more for the walls, the ridges and the dressing: about 1½ hours more, best in the same turn, before the join.

The two lands after these: `AFTER-NEXT.md`.
