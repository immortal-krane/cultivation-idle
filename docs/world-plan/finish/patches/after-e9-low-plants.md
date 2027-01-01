# Low plants over the borders, and no bush before a landmark (G2, G1; rows L1310 L1304)
Files: `LandLook.cs` (`LowHere`), `FoothillsWilds.cs`. Needs the lands built again.
G2: trees already mix 110 m each side of a border. Now ferns, bushes and flowers go by the neighbour's rules in some places there (where its ground is bare, whether bushes are dry or green), so both lands mix over some 200 m. Reach of the plants' own dice is the same number of throws.
G1: bushes within 12 m of the stand of a landmark, on the side one looks to, come out at the end. Nothing else moves for that.
Switch for the builder: start Unity with `-oldlow`, or in an open editor `UnityEditor.SessionState.SetBool("-oldlow", true)`, and the land is built as before. The report says how many bushes came out. Tried first on azureFoothills alone: `views-all-lands-azure.txt`.
Counted in the built lands: one bush alone stands before a landmark (lighthouseStele, Thousand Isles), none in azureFoothills. So G1 is all but nothing, and this land cannot show it.
Look at: a border from a road and away from one; one landmark a land from its stand.
