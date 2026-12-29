# At a place on open water one is set down on its deck

`Scripts/Game/School.Roams.cs`, one method. Off switch: `-nodecks`. Goes together with `not-under-the-raft`, which is already in. Compiled outside Unity with 0 errors, **not run in the game**. No land build, nothing saved.

**The fault, the game's.** At the Late Boat the player stood on the sea's bed, some 26 m down (`unity/out/e1/places-thousandIsles-2/`, "FAIL on dry ground"; the picture shows bare hills under water). The boat overhead counted as a roof. `not-under-the-raft` mends that half: the bed is refused. But then nothing is left to stand on, because the game looks for a floor only within a few metres of the bed.

**What it does.** Where a place on water too deep to wade has no way in of its own, the things to be done there are tried first, at the water's surface: a deck, a raft or a boat's boards. If nothing is there, all goes on as before. The boat that takes one to a place uses the same rule (`Crossing.cs`).

**Look at.** Set down at `thousandIsles:lateBoat`, `blackwindMarsh:poisonEatersRaft` and `blackwindMarsh:eelLanternMarket`: PASS "on dry ground", and in the picture the feet are on boards. If the Late Boat is there only in rain at dusk, at noon one lands elsewhere; then the check has to go there in rain at dusk.
