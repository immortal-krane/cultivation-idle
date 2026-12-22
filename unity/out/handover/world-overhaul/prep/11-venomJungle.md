# 11 Myriad Venom Jungle: prepared on paper, 2026-12-21

Plan to use: `prep/plans/venomJungle.json`. Views: `prep/views/venomJungle.txt`, 30.
**Nothing was built, dry run or seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.

Do first: apply `shared-homes.patch` and `border-country.patch`, then `python art/blender/landhomes/install.py venomJungle` (the set `homesJungle` is whole, 41 models). The plan names that set; without it the build stops.

## Faults
Pictures: `batch-thousandIsles-…-frostpeak-views-venomJungle/`, 2026-12-18 08:12, and `overhaul/verify1/venomJungle-hangingGarden.png`. The land was rebuilt later (report 12-18 22:17), so look again first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| nearly all, worst in gorge, penA, longestBridge | pink cherry trees all through a jungle | no blossom; palms, twisted trees, willow by water |
| arrive, street, town, mistpen | log cabins in rows, like the north | `homesJungle` in all four towns and the farms |
| mistpen, town, perch1 | tall fir trees | planted firs become broad-leaf trees |
| fernwater, saltvine | Azure's town houses, tiled roofs, lawns | `homesJungle`, muddier ground |
| venomPools | the pools are the same yellow-green as the meadow round them, so they vanish | dark, thin, reedy ground, so the pools show |
| hollowTree, motherTree, mothersNest, hangingGarden | trees hide the thing one came to see | a thinner clearing before each, and before the Coiled Idol |
| coiledIdol, vineGate, penA | alone on lawn | bowls, lamps, mossy stones; hay, water and carts by the pens |
| the four border views | nothing marks a border | arches, halts, `border` entry |
| hangingGarden | it is not a garden up in a tree | **not cured**: waits on the owner's model |

Good, leave alone: the canopy, the gorge and falls, the tree houses, the idol itself.

## What the plan changes
- **Ground:** village patches for Nineleaf, Fernwater, Mistpen, Saltvine; darker pools; duller sea shelf; five clearings (`thin` 0.25 to 0.35).
- **Trees:** `blossom` 0 and a swap list. Bamboo stays: it belongs here. `wayside: "green"`.
- **Houses:** `homesJungle` everywhere, with `mud` 0.3 to 0.45, hide racks, herb trays, baskets.
- **Arches** (`reedGate`): battlefield road (2992, -4428), desert road (5590, -4120), and both ends of the old war road (4660, -4002 and 5066, -4010). The two inner gates stay.
- **Halts:** `haltBattle`, `haltMirage`, `haltWar`, added last in `places`.
- **Paths** to the idol, both far pens and the gorge pavilion: `grade` 0.24 (were 27 to 28%).

## House set: made, 2026-12-21
Whole: 41 models in `art/blender/out/homes-venomJungle/`, looked at from front and back (`sheet-front.jpg`, `sheet-back.jpg`). **Not installed, not seen in Unity.** Bamboo and mat walls on stilts, olive palm thatch, creepers. The plan's old `colours` stay; the set names neither colour.
Watch: the houses stand on stilts, and the ground here steps. Look for floating or buried posts.

## Other recorded faults
- **Seven people still have no way home** (report 12-18 22:17): six crouched at beds round 5070 E, -4960 N, one shut in at 4483 E, -6608 N. `village-check` says 0 for the villages, so trust the report's own `homes:` line. The new houses change both spots; if any are left, it is the people rule in the builder.
- "A road to the Southern Wilds may be missing" (item 12): **not a fault.** The Southern Wilds' plan has no road to here either. The four crossings are the battlefield, the desert and the two ends of the war road.
- The Mother Tree's gift is a small stump under a 74 m tree, searched from 21 m away. Code (`FoothillsSites.Secrets`), not in the plan.
- No copper diggings: a mine mouth needs a mining village. **My recommendation: drop the name, do not build one.**

## Shared code, not in the plan
The `woods.grove` key from sheet 9. Here it should be `fanPalm`; until then, groves are willow.

## Side stories
- Ready: `grandchildren`, `wentDeep`. The lair `terror_venomJungle` is a real kept place (7154 E, -5058 N), as the draft asks to confirm.
- Waits: `lookUp`, on the hanging garden tree (owner decision 17, later). **My recommendation: keep waiting.**
- Owner: outdoor benches for beast taming. **My recommendation: not in this pass.**
