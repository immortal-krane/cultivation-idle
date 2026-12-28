# Soul Valley: three ways and a tent

Patch: `lands-a-soul-valley-ways.patch` (`scripts/spots-layout/soulValley.json`, and one line of `scripts/spots-layout.py`).
Tried on a copy with `--only` for each of the four places: 0 WRONG lines, no house moved. The whole land was not laid out, and nothing has been seen in Unity.

1. **The Outer Court of the Lamp, The Lampwrights' Quarter.** Both lanes were straight lines through the inn and the end of the lamp gate.
   The Outer Court's lane now goes up the Lamp Road's own street and round the west end of the gate. There is rock behind the gate, so it cannot go through.
   The Lampwrights' lane now begins on that lane at -3242/2254, as other lanes there begin on a lane.
   The tightest spot is at -3182.8/2172, between a lamp post and the corner of the hall: about a metre to either side. Walk that one first.
   If the builder finds its own way round there and goes wrong, the lane wants `straight`.
2. **The Master's Tower.** The tall house was not in the way. The steps ended at 75 m, and the bank from there to the tower's floor at 88 m is too steep to walk.
   A second flight goes on from the same landing, up the gully west of the house, 10 m higher. On paper one then walks to the tower's door, both houses and Attendant Yu Shi.
   The changed line in `spots-layout.py` gives the second flight an id of its own (`starMasterSteps2`); without it both are called `starMasterSteps1`.
3. **Spade Camp.** `spadeCamp5` stays where it is and gets a level floor at 10.95 m, 5.5 m round.

Red Dust and Willowmere: nothing more from entries 1 to 129.
