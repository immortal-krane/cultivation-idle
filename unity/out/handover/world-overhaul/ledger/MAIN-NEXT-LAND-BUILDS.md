# What main's next land builds must take from steam-lore

Found by the expansion while it built its lands (27 Dec 2026). Not for a pack on its own: each goes in when that land is next built in main.

- **Azure Foothills**: the balustrade of `bridge_avenueEW` stands across the mouth of the east gate's quay, so nobody reaches the guardroom door. Take the "quay" line in `bridges.py`, `bridge_avenueEW.glb` and its entry in `kit.json`. Walked end to end in the editor on steam-lore: 17 of 17 points.
- **Mirage Sands**: ridges a metre wide and up to about 6 m high at the lake's far shore (6484 E, -3441 N), wherever a floor's rows fall on exactly half a metre. Take `EvenStart` from `LandGorge.cs` and `NewLanes.cs`. Count today's houses there afterwards.
- River islands and marsh shores have sheer, saw-toothed edges in most lands. No mend yet.
- **Azure Foothills, forge**: the kit's brown brick is cut less deep and the forge's light stands 1.5 m before the coals, so the joints no longer seem to glow at night (`0fdc7650`).
- **Every land with hot pools or a works' chimney**: steam and smoke were looked for in three lands only. The mend in `0fdc7650` looks through nine. Compare with main's own code before taking it over.
- **The land with the Hanging Garden**: one meets it from the side, before a bare rock wall. Turn the way in, or plant the wall. The dark misty patch on the rock beside the waterfall is there without F1's water too: cause not known (F1's judgement).
- **Giant trees**: smooth brown without bark; new bark is being made in Blender (structures, 27 Dec).
