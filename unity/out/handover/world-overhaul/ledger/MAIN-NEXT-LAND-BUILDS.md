# What main's next land builds must take from steam-lore

Found by the expansion while it built its lands (27 Dec 2026). Not for a pack on its own: each goes in when that land is next built in main.

- **Azure Foothills**: the balustrade of `bridge_avenueEW` stands across the mouth of the east gate's quay, so nobody reaches the guardroom door. Take the "quay" line in `bridges.py`, `bridge_avenueEW.glb` and its entry in `kit.json`. Walked end to end in the editor on steam-lore: 17 of 17 points.
- **Mirage Sands**: ridges a metre wide and up to about 6 m high at the lake's far shore (6484 E, -3441 N). **Do not take `EvenStart`: tried on main's own plan, it moves sixteen of today's houses, up to a kilometre.** Take `RidgesNow` (`LandGorge.cs`, called from `lanesDue` in `FoothillsLayout.cs`), which evens the ridges out after the houses stand. All 331 of 331 houses stayed in the layout tried. Count them after the build.
- River islands and marsh shores have sheer, saw-toothed edges in most lands. No mend yet.
- **Azure Foothills, forge**: the kit's brown brick is cut less deep and the forge's light stands 1.5 m before the coals, so the joints no longer seem to glow at night (`0fdc7650`).
- **Every land with hot pools or a works' chimney**: steam and smoke were looked for in three lands only. The mend in `0fdc7650` looks through nine. Compare with main's own code before taking it over.
- **The land with the Hanging Garden**: one meets it from the side, before a bare rock wall. Turn the way in, or plant the wall. The dark misty patch on the rock beside the waterfall is there without F1's water too: cause not known (F1's judgement).
- **Giant trees**: smooth brown without bark; new bark is being made in Blender (structures, 27 Dec).
- **Every d2 plan with shelves, hollows, dunes or valleys**: lay them after the houses (`"after": true`), or houses of today are dealt anew. In the Isles two shelves would have moved 94 houses in three villages. Main needs the code for `after` from steam-lore before it uses such a plan.

From F1's place pictures (prep-6-8, 27 Dec; `out/overhaul/f1/look/PLACES-REST.md`):

- **Leviathan Coast, Thousand Isles, Willowmere**: `Hunts()` in `FoothillsSites.cs` keeps every hunting ground and king's place 12 m or more from water and never asks for water nearby, so the shark, the carp and the leviathan stand on dry land. A ground whose beasts swim should score nearness to deep water, and its king's place should lie at the bank. Coral Shallows came out 270 m from where it was planned. The patch `swimmers-in-water` helps only where water is within reach.
- **Venom Jungle, the Frog Pools**: the ground's middle has no pool; the four venom pools are 24 to 80 m off. Move the ground among them, or one pool to it.
- **Venom Jungle, Red Dust, Ember Wastes, Frostpeak**: earth or snow comes up through the floors of road shelters (venomJungle_8, redDust_0 and _2, emberWastes_4 and _9, frostpeak_0 and _9; perhaps more). Level the ground under every shelter, or raise the floor.
- **Blackwind Marsh**: a tree grows through shelter_blackwindMarsh_1. Keep plants out of a shelter's footprint.
- **Frostpeak, Blackwind Marsh, Leviathan Coast, three finds**: frostUrn belongs in snow, marshBones in reeds, coastBones in sight of the shore. Their hints say so.
- **Red Dust**: the arrival at milestoneOfRoads puts the lens inside a stall.
- **Every land with a Cloud Pine to gather from** (kit): its leaves are great flat plates, far cruder than the pines beside it. **Mirage Sands**: broad green trees and a jungle trunk stand on open sand. **Bare shores** (Leviathan Coast, the Isles): the fine cracked pebble pattern looks like another game beside the painted grass.
