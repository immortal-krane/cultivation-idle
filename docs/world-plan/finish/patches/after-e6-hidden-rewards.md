# after-e6-hidden-rewards: what a deed puts down can be seen

By ex-lands-1, 31 December, for World-e7, last in `set-7.txt`. Nothing in the save, no new words, no new models of the kit. **No land has to be built.**

## What was wrong

A piece that comes by a deed is put down when its land is built. Of 928, these stood under the ground, inside a rock or in the bank; the town in the water was set on dry land, and the game then shows nothing.

| Row | What | Now |
| --- | --- | --- |
| E004.2 | the ferry's new rope (Willowmere) | drawn by the game: between two posts by the rope one lays a hand on, the middle lighter and with a splice, as the text has it |
| E057.2c | the leather over the groove (Red Dust, Twin Ropes) | drawn: the rock in midstream, which was never there, and on it the strip with blue and brown nails |
| E064.1 | the water of the Dry Aqueduct | 1.35 m higher, 0.28 m over the bed of the channel |
| E275.r1 | the floats of the three nets (Eelward) | on the nearest open water that holds the whole piece: 27, 26 and 16 m from where they were |
| E255.1 | the town in the water (Other Lampwick) | north-west of the bench, the way it looks: open water, 98% of it in sight from the shore. The text names no side |
| E095.r1 | the baskets (Soul Kilns) | in the yard by the hide rack, not in the rock |
| | the two cans (Lampwick) | drawn: the thirty-first pole, a can on each side |
| | the courier's bag (Undelivered Letters) | on the stone bench |
| | the lamp of the house to be raised (Driftrow) | on the wood pile |
| | the ribbon (Walking Grove), four stops | round the trunk of the nearest tree, a third larger |
| | the sled's tracks (Little Bells), eight pieces | lifted 0.07 to 0.25 m and laid as the ground falls |

E046.3 and E126.r1 need their lands built: `FAULTS.md`.

## How

- `Changed.Mended.cs` (new) and one line in `Changed.cs`: a list of place, piece, old spot, new spot. It moves only what still stands at the old spot, so a land built anew from the mended plans is left alone. `-nomended`: as it was.
- `shared/world/spots`: four lands' plans have the new spots for their next build. The channel's water, the ribbons and the tracks stay in the list, for a plan cannot tilt or enlarge a piece, and the water stands at the same spot as before.
- `School.Shown.Things.cs`: the rope, the rock with its leather, the pole and the town's new spot. The two old ropes and the old lamp stay in the ground, where nobody sees them.

## Tried, and not tried

- Each new spot read in the built lands (tiles of World-e6): above ground 91% to 100%, the first track at the steps 67% (the ground bends there), and in sight from two sides. The side tracks at the pond and the steps were reckoned the same way but not read back.
- The game's code compiles with this patch alone, 0 errors. After the seven others the set goes on without a reject; the whole set was not compiled here, for it needs `Core` compiled first.
- **Not seen in the game.** The four drawn things least of all: look at them first.
- Pictures: `views-e7-<land>.txt`, eight lands, two views a thing.
