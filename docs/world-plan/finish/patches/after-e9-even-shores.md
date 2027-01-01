# Shores without saw teeth (G3, FR4; rows L1332 L4448 L1965)
Files: `LandMends.cs` (`EvenShores`), one call in `FoothillsWilds.cs`. Needs the lands built again.
Cause: a lake's edge drops 0.65 m from one metre to the next, so the waterline went round each square of the ground. The edge of ice is the same line.
Mend: once everything is planned and planted, the height over the water is evened out within 3 m of the line. Wild plants there go up or down with the ground; nothing else moves. Roads, houses, yards, fields, kept places, gorges, falls, lava and ditches are left out, so their shores keep today's line.
Measured on a made-up lake with the builder's own edge rule: the line strays 0.10 m from a true curve, before 0.24 m. The edge moves some 0.3 m outwards. Not seen in the game.
Switch for the builder: start Unity with `-oldshores`, or in an open editor `UnityEditor.SessionState.SetBool("-oldshores", true)`, and the land is built as before. The report says "shores evened: … m2", or that they are as they were. Tried first on azureFoothills alone: `views-all-lands-azure.txt`.
Look at: a lake's edge from 5 m and from a hill; Frostpeak's lake ice; nothing floating or sunk at the water (reeds, lotus, stones).
