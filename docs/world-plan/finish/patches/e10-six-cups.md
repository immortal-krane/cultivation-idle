# e10-six-cups: the Listener's six cups (SV11, E099.2)

Goes on after the 81 of `set-10.txt`. No C#, no new model, no new sound, no reward, save shape unchanged.

**What the player finds.** Behind the house of the Listener on the North Lip the wall of cups runs on to the south:
three more cup shelves, the last one standing on benches. Along it are six cups, each with its own name and its own line,
all with the button "Put your ear to it". The words are the owner's approved ones, compared by script.

**Where.** Walking away from the old shelf: a mended cup, the lowest cup, a very small cup, a cup with a worn rim,
a cup with a web across it, the highest cup. They are 0.8 to 1.2 m apart. Each is offered alone within at least 35 cm of its spot.
The old ones (the wall, the saucer of sand, the stool, the slate) still answer at their own spots.

**Changed:** `src/steam/spots/more/soulValley.ts` (six things), `shared/world/spots/soulValley.json` (six spots),
`Assets/World/Regions/soulValley.json` (one new set of stands, "the wall of cups": 3 shelves, 2 benches, 6 cups),
`src/steam/checks/namedSoulValley.test.ts` (three cases).

**After applying:** `node scripts/ship-spots.mjs` and `node scripts/ship-map.mjs`; what they write is not in the patch.
Running `scripts/spots-layout` for Soul Valley again would drop the six spots.

**Only in words:** the web, the mending and the worn rim. The kit has no cup with any of them: five are the small bronze cup
`rainCupFree`, the very small one is `teaCup`. All six stand in places the shelf model leaves empty.

**To look at in the big test:** each cup is offered by itself on a walk along the wall; the shelves stand level and do not float;
the last shelf rests on its benches; the cups stand on their boards and do not sink in.
