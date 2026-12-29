# Nobody is set down on the lake's bed under a raft

`Scripts/Game/Rig.cs`, one condition. Off switch: `-underboats`.

**The fault.** In the first pack's tour the player stood on the bed of the lake at the Poison Eaters' Raft, with the rafts overhead, and deep in the water at the Eel Lantern Market (`unity/out/e1/places-blackwindMarsh/`, both "FAIL on dry ground"). `Drowned` forgives deep water when something solid is overhead, meant for a cavern under a lake. A raft counts as that too. The same way in is used by a boat that takes somebody to a place (`Crossing.cs`).

**What it does.** Only something more than 2 m below the water's surface counts as a roof.

**What stays.** Neither place has a way in of its own, so where one lands now is what the game finds next: a deck, or the nearest dry ground. A spot on the deck laid out for each would be better.

**Look at.** Set down at `blackwindMarsh:poisonEatersRaft` and `blackwindMarsh:eelLanternMarket`: PASS "on dry ground". And one cavern that lies under a lake: still set down inside it.

**State.** Applies to the tip. **Not compiled, not run.**
