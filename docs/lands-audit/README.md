# The lands audit: what was found (2026-12-14)

Steps 1 and 2 of [the plan](../LANDS-AUDIT-PLAN.md). **All fixed (2026-12-14, not yet released).** `npm run lands`
writes the sixteen reports again; this page is by hand.

| Land | In the water | Blocked way | Invisible wall | Floating | Walk-through |
| --- | --- | --- | --- | --- | --- |
| [Azure Foothills](azureFoothills.md) |  |  |  |  |  |
| [Willowmere](willowmere.md) |  |  |  |  |  |
| [Blackwind Marsh](blackwindMarsh.md) |  |  |  |  |  |
| [Red Dust Crossroads](redDust.md) |  |  |  |  |  |
| [Ember Wastes](emberWastes.md) |  |  |  |  |  |
| [Frostpeak](frostpeak.md) |  |  |  |  |  |
| [Kunlun Highlands](kunlun.md) |  |  |  |  |  |
| [Mirage Sands](mirageSands.md) |  |  |  |  |  |
| [Leviathan Coast](leviathanCoast.md) |  |  |  |  |  |
| [Valley of Wailing Souls](soulValley.md) |  |  |  |  |  |
| [Venom Jungle](venomJungle.md) |  |  |  |  |  |
| [Thousand Isles](thousandIsles.md) |  |  |  |  |  |
| [Ghostlight Fens](ghostlightFens.md) |  |  |  |  |  |
| [Cloudpiercer](cloudpiercer.md) |  |  |  |  |  |
| [Fallen Battlefield](fallenBattlefield.md) |  |  |  |  |  |
| [Southern Wilds](southernWilds.md) |  |  |  |  |  |
| **All** | **0** | **0** | **0** | **0** | **0** |

Nothing is shut in: every door, spot, landmark and hunting ground can be walked to. Nobody stands in a wall.

## What the faults are

1. **Flooded buildings.** FIXED: see [FLOOD-FIXES.md](FLOOD-FIXES.md). Before the fix: Houses stand up to 1.5 m deep, and an inn in Ember Wastes
   stands in the lava. The old test looks only at rivers and lakes, so it misses low ground under the flat
   sheet of water. The six wells in the Mirage Sands oasis are counted here and may be meant.
2. **Invisible walls.** FIXED: these models now stop you at their foot. Before the fix: the rock spires (Valley of Wailing Souls, Cloudpiercer) stop you up to 6 m from the
   stone; the sea stacks, the leviathan's skull and the giant hand do the same. The footprint is the
   model's widest part, high up, not its foot.
3. **Walk-through.** FIXED (273 spots). As found: porches, steps, stone bases and roots reach 1 m or more past the footprint, so you stand
   inside them. It is the same few models again and again (earth house, apothecary, fisher hut, wine shop,
   snow lodge), so one fix a model clears most of the list.
4. **Forest trees and rocks have no footprint at all**, in every land (read in the code: only built pieces and
   cliffs stop you). Not counted in the table. Whether trunks should stop you is the owner's call.
5. **Blocked ways.** FIXED (Ember's was no fault: its street ends at a tower). Before the fix: Blackwind's road meets the stilt huts; Ember's and Red Dust's roads narrow to 1.1-1.4 m.
6. **Floating.** FIXED. It was small: two war banners, a Willowmere field plot, two bridge ends, a granary, rubble.

Seen in the pictures only: in the small towns (Blackwind, Ghostlight, Kunlun, Southern Wilds) the gate's roof
hides half the view as you walk in, and trees often come between the camera and you. FIXED (stage 6 of the fix plan).

## What was not checked

- The tour's other views, the camera against walls, herds, the map sheets and pieces drawn by code were checked
  afterwards, in stage 7 of [the fix plan](../LANDS-FIX-PLAN.md).
- Walk-through depth is measured at knee to chest height. Anything under 1 m past the footprint is left out.
