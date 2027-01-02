# e10-isles-rock-village: people live in the hollow rock (Thousand Isles, IS1)

Goes on after the 81 of `set-10.txt`, then `after-yes-door-and-root` (both change doorSpot.ts and types.ts). **Once every patch is on, run `node scripts/ship-spots.mjs` and `node scripts/ship-map.mjs`**: the two files they write are not in this patch.

**What the player finds.** Six people in the rock, in figures the game has: the keeper of the shed, the net mender, the cook, the lookout, the old hand and the captain. No enemies, no reward, save shape unchanged. The keeper sells minnow, perch, a fish dish, a healing pill, wooden parts and a lantern at the usual prices, and speaks over the counter. The map says "the village in the rock". All lines are the owner's, compared by script.

**How.** `looks` and `sold` are new, optional words of a person with a counter. School.cs lets people stand on a floor over the sea. School.Edge.cs: the border to Mirage Sands runs through the rock, so its people also stay there when one is on the Mirage side of it. check-world.mjs: a rock set down by hand that is now lived in (`"lived": true`) is the place itself, not a neighbour of it.

**Left as it is.** The gate's line comes once per sitting (nothing new is saved). There is no rope, oil or salt to sell, so the keeper only talks of them, and the counter only sells. The old hand sits on the floor. The short line under each name ("Lives in the village in the rock.", "Trades in ordinary goods at ordinary prices.") is not the owner's wording for a label; the second is taken from their rule.

**To look at:** all six stand on the ledges, not under or over them; the gate's line; the keeper's three lines at the counter; one mark on the map and not two; walk from the gate to the back and see that nobody vanishes at the border; load a save made inside the rock; come in over the water from the south.
