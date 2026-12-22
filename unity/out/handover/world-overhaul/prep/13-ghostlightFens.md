# 13 Ghostlight Fens: prepared on paper, 2026-12-21

Plan to use: `prep/plans/ghostlightFens.json`. Views: `prep/views/ghostlightFens.txt`, 45.
**Nothing was built, dry run or seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.

Do first: apply `shared-homes.patch` and `border-country.patch`, then `python art/blender/landhomes/install.py ghostlightFens` (the set `homesFens` is whole, 41 models). The plan names that set; without it the build stops.

## Faults
Pictures: `unity/out/batch-ghostlightFens-views-ghostlightFens/`, 2026-12-18 11:30. The land was rebuilt later (report 12-18 20:14), so look again first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| arrive, town | Lampwick is Azure's thatch and tile houses on bare brown mud, with green trees and bamboo | `homesFens`, trodden silt, reeds, willows |
| paleford, tallowEnd, lastLight | bright lawn, Azure houses, bamboo, firs | the same set in all three and on the farms, duller ground, no firs or bamboo |
| causeway, wide, lanternTree, all the `to-` views | pink blossom all over a ghost marsh | no blossom; willow, twisted and dead trees |
| causeway, wide | flat brown slabs of mud in the water | a silt patch with grass and thin reeds |
| brideShrine | stands on a bare brown disc | grass, reeds, lanterns, dead trees and willows round it |
| seawardGate | lawn, blossom, dark banyans | duller bank, no planted banyans; lanterns, a bench, reeds |
| to-fallenBattlefield, southShore | bright green stops at a hard red line | duller green on this side, dead trees and stones past the edge (`border`) |
| the border views | nothing marks a border | arches and halts |
| seaPavilion | alone on lawn | lantern, jars, a willow, reeds |
| poolOfLights | lights show, but no drowned town | **made in Blender 2026-12-21**: a small lit town on the bottom (`build.py -- --set fens`), not seen in Unity |

Good, leave alone: the Lamp Hall and street at dusk, the lit lantern bridge, the Sunken Shrine, the ring from the air, the long causeway.

## What the plan changes
- **Ground:** grey-green grass and paler silt everywhere; new patches for the four villages, the mud islets and the bride's island. `thin` stays 0 in the new ones, so gathering spots should not move.
- **Trees:** `blossom` 0, a swap list, more dead trees. `wayside: "green"`. A stray wild banyan can still appear (fixed in code, `FoothillsWilds.cs:181`).
- **Houses:** `homesFens` everywhere, `mud` 0.3 to 0.35, nets and fish racks in Lampwick and Last Light, hay and tallow jars in Tallow End.
- **Arches:** `reedGate` on the river road (-2102, -4635), the road under the marsh (-1063, -4717) and the tallow road (470, -5466); `paleArch` on the shore lane (989, -6454). `paleArch` is too narrow for the three wider roads. The two inner gates by Paleford and the bride's road stay.
- **Halts:** `haltMarsh`, `haltSouth`, `haltTallow`, `haltShore`, added last in `places`.
- **Lone places dressed:** lantern tree, bride's shrine, seaward gate, sea, shore and tallow pavilions.
- **The south shore seat** now looks for a spot by (-400, -6500). Today it stands at (-622, -6005), north of Last Light, facing the fen and not the sea.

## Path faults on record (read, 2026-12-18)
| Where | Cause | Cure |
| --- | --- | --- |
| white causeway, east side, stuck at (-3050, -5512) | the broken columns stand on its line | in the plan: columns moved to (-3039, -5521) |
| the bride's way, stuck at (-920, -6213) | the arch stands on the junction | in the plan: arch moved to (-862, -6195) |
| the bride's way, stuck coming back at (-907, -6302) | the seaward gate has a stair on its north side only | **done in Blender 2026-12-21**: a second stair on the sea side; comes with `build.py -- --set fens` |
| Lampwick's south lane, stuck at (-2180, -5151) | not known | look in the dry run; the new houses change that wall |
| the lantern bridge, stopped at 27.5 m, found from 20.5 m | one stands at the wrong side | in the plan: turned to the end of the causeway, `stand` 19.9. **Unproven** |
| the lamp-maker's hollow, stops 11 m short | `FoothillsSites.Secrets` | code, not in the plan |

Steepest road 21% (Lampwick and tallow roads, by the tallow arch). Noted only.

## House set: made, 2026-12-21
Whole: 41 models in `art/blender/out/homes-ghostlightFens/`, looked at from front and back (`sheet-front.jpg`, `sheet-back.jpg`). **Not installed, not seen in Unity.** `HouseD` and `LongHouse` are now pale clay as asked; tar stays on the lower walls of `TallHouse` and `ShopTall`, the barn and the shed.

## Side stories
Typed in `stories-13-16.patch` (2026-12-21, compiles, not played): `followLights`, `areYouHim`. What each one waits on is in `stories-13-16.md`.

| Story | State |
| --- | --- |
| Do Not Follow the Lights | **Ready with this plan**, once the seat is seen on the south shore. Not ready on today's land. |
| Are You Him? | **Ready to type.** The lair is a real site at (-905, -6459), stood at from 9 m, and `no` asks 12 m. **Unproven:** the bride may already be attacking at that range. |
| The Face That Looks Up | **Ready to try**: the town is built, and the story is typed in `stories-models.patch` with a reach of 13 m. It needs the clearer water below to be seen. |
| Chain C2, the fen bells | **Waits** on the owner. |

Owner questions:
1. The drowned town: **answered yes and built, 2026-12-21.** The plan now has `"clear": 5` in `water`, which works once `model-seats.patch` is in. By the game's own
   water formula, worked out over a Blender picture at night: at today's 2.5 only the lamps along the roofs show; at 5 the windows, the people and the one looking
   up show. It makes all the still water of this land clearer, so look at the rest of the fen too.
2. The writing mentions pale-clay pits; there are none. **My recommendation: do not build one; the ore spot does the job.**
3. Chain C2? **My recommendation: yes, after the single stories work.**

## Check after the dry run
- Four arches stand on their roads, each with its halt beside it and nothing in the lane.
- 0 people with no way home; the two "cut short" ways are gone, or only the gate's back stair is left.
- The seat on the south shore is south of (-342, -6300) and sees the sea.
- Gathering spots number the same as before. Reeds: watch the frame time on the west marsh.
