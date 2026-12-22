# 8 Mirage Sands: prepared on paper, 2026-12-21

Plan: `plans/mirageSands.json` (today's plan, edited; roads, sites, mounds, hunts, seats, plots and the order of the places are unchanged). Views: `views/mirageSands.txt`, 45.
**Nothing was built, dry run or seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.

**Do first, in this order:**
1. Apply `shared-homes.patch`.
2. `python art/blender/landhomes/install.py mirageSands`. The set is whole (41 models, made and looked at 2026-12-21).
3. Put the new red rocks in the kit: `blender --background --factory-startup --python art/blender/steamkit/build.py -- --set dunes` (about 10 seconds), then let Unity import.

## Faults
Pictures: `batch-thousandIsles-…-frostpeak-views-mirageSands/mirageSands--sheet0..4.jpg`, 2026-12-18 08:04. They may be older than the current build: take the `before` set first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| crag1, crag2, windowRock | red rocks are round brick towers in stripes; crag2 shows a gap of sky through the middle | **redrawn in Blender 2026-12-21**, see below; they come with `--set dunes` |
| town, arrive, palmgate, saltferry | white plaster and dark tile houses in rows on bright lawn | mud-brick cottages, swept sand between houses |
| pottersShade, greenEdge | Azure farm villages: thatch, bamboo, lawn | `homesMirage`, red clay ground at Potters' Shade, dry worked earth at Green Edge |
| glasswind | stone houses, green pines and bamboo on sand; bright green fields | `homesMirage`, no pines or bamboo, millet or fallow fields |
| nearly every picture | pink blossom in the desert | no blossom; date palms |
| dunes, redRocks | scrub sprinkled evenly over every dune | far fewer trees on the dunes, mostly dead ones and palms |
| crag1, windowRock, halfBuriedGate, queensWatcher | flowers and ferns growing on sand | **not cured**: code (`FoothillsWilds.cs` 197 to 219). The Leviathan sheet asks for the same small fix |
| courtFace, kingsDial, windowRock | lone green banyans on sand | planted ones become palms. Wild ones on low open ground are code, and stay |
| to-emberWastes, -coast, -venomJungle, -jungle, -southernWilds | nothing marks a border; the three southern ones are lawn | old columns and a halt on each |
| `overhaul/w1/before/w-border-mirage-air.png` (21 Dec 18:27, from the Ember side) | plain sand, one maple, yellow flowers | the Ember side now has its own arch; this side gets columns 109 m from the line |
| kingsDial, tombMouth, halfBuriedGate, windowRock | each stands alone on bare sand | stones, dead trees, jars, benches, waystones |
| queensWatcher | she lies on her back | **not cured**: a new model, the owner's call |

Good, leave alone: the lake, the island pagoda, the shape of the dunes, the Buried Court, the dial and the gate themselves.

## What the plan changes
- **Towns:** `homesMirage` in all six and on the farms. Ninewells has `keep: "market"`: its shops and town houses stay, its cottages change. 140 houses from 11 models alone would be a new grid of copies. **The grid of streets itself does not change.**
- **Ground:** six town patches of sand and clay, a duller oasis and southern strip, and thinner dunes.
- **Trees:** `woods.blossom` 0, bamboo off, and pines, banyans and maples that were planted become date palms.
- **Borders:** five halts at old columns (`haltEmber`, `haltCoast`, `haltField`, `haltWilds`, `haltJungle`). The kit has **no arch in this land's own stone**. I used its columns rather than Red Dust's red arch, so the two lands do not look alike. A sand-coloured arch would be a small Blender job later.
- **Wayside:** `"dry"`: water jars, benches, stones, carts, no flowers.
- **Dressing:** 25 lone places: the great ruins, both caravan yards, both shades, the pagoda and the wells.
- **The fourth well** had no room within 44 m (read). It may now look 90 m round.

## The red rocks: redrawn, 2026-12-21
Done in `art/blender/steamkit/dunes.py` and looked at in Blender (`structures/changed.jpg`), not in Unity. Names, sizes and walls are as they were. The Buried Court's cliff changed with them. What was asked:
In `art/blender/steamkit/dunes.py`, `_beds()` paints two of the three beds with `P.stone(...)`, which draws blocks and joints: that is the brick. Each bed is also a straight-sided ring, which makes the drum.
- Paint them with `P.flat(..., depth=0.3)` like the top bed.
- In `_crag()`, let the edge differ from bed to bed, lean the beds a little, let each one overlap the next by 0.3 m (closes the gap in crag2), and break the flat top.
- Keep the names `redCragA`, `redCragB`, `redCragC`, `rockWindow` and their sizes, so the plan and the walls stay right.
- The Buried Court's cliff uses the same code and changes too. Look at it as well.

## Paths and people
- Gentler `grade`, 0.22, for the Half-Buried Gate (320 m at 27%), the Saltferry yard and the coast pagoda (both 29%). If the report finds no way, put it back.
- **Not in the plan, needs measuring in the editor:** the lake walk stops 2.7 m short at 6516 E, -3511 N. The Glasswind back street is blocked at its first step by a prop at 6027 E, -2278 N. Its houses and yard things all change, so the prop may go by itself. Look in the way check first.
- The merchant at 6615 E, -3835 N and the porter at 6166 E, -2762 N (no door within 480 m): people are dealt out afresh. Check the report for new ones.

## Border country (paste in after `border-country.patch` is applied; not in the plan, because today's builder does not read it)
```json
"border": {"thick": 0.5, "reach": 130, "fade": 100, "floor": ["rock1", "rock2"], "trees": 0.3, "stones": 0.45,
  "with": {"venomJungle": {"thick": 1.1, "trees": 0.55, "stones": 0.15, "floor": ["bushWild", "fern", "plant"]}, "southernWilds": {"thick": 1.1, "trees": 0.55, "stones": 0.15, "floor": ["bushWild", "fern", "plant"]}}}
```

## Side stories
- **Ready:** `sameWell`. **Ready, one check:** `noonTomb`, if the game finds the lair by the name `terror_mirageSands`.
- **Needs one number changed:** `facesOasis`. Its `lintel` beat asks the player to press within 4 m of the gate's middle. The report says the nearest standing ground is 11.5 m off, so the beat may never offer. Measure under the lintel first; otherwise use `within = 13f`.
- **Owner's question:** should the Queen's Watcher stand, as her lore says? My recommendation: later, as already answered in decision 17. No story here needs it.

## Check after the dry run
Dry run today's plan and this one, then compare kept places, seats, hunts, wood spots and path lengths. Look first at `town-air`, `bazaar-st1`, `glass-st1`, `dunes`, `window`, the `b-` views.

## Unproven
Everything in Unity. Most of all: mud-brick cottages beside the old tiled town houses at Ninewells, whether thinner dunes leave the wood spots enough trees, and room for 20 m columns near each road.
