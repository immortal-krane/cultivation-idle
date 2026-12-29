# shown-things-at-places.patch

Small things that the words tell of and that nobody saw. They are made in the client at places and marks that stand already, so **no land has to be built for it**.
**Applies** to the tip of `steam-lore` (`git apply --check`, 28 December). **Compiles** outside Unity together with the overhaul set (prep-code, 28 December). **Not seen.** Switch off: start with `-noshown`.

Files: new `School.Shown.cs` (how) and `School.Shown.Things.cs` (the table: which place, which thing, when); hooks of one or two lines in `School.cs` (Update, Rest), `School.Moves.cs` (Stir), `School.Adrift.cs` (SkyHere), `Weather.cs` (Ask), `Breeze.cs` (Send).
The Fens patch also touches `School.Adrift.cs` and over-07 touches `Weather.cs`, both in other functions.
After it, run `node scripts/ship-spots.mjs`: two places have new lasting changes without words (`peatCut` in the Fens, `trench1` to `trench3` in Soul Valley). Without them only the peat turves after the day itself and the trench are missing.

| Row | Place | Look at |
| --- | --- | --- |
| E273.r1 | Market of the Snuffed Lamp | one's own lamp in the hand: warm, dark inside, pale green on the way home |
| E284.r1 | Grandfather Peat's Farm | three cuts, each filling as one digs, and the turves beside them |
| E280.1d | Unlit Quarter | each knot of the wall: a tap on its side of the ear and a short tremble of the pad (none with the calm setting) |
| E251.r1 | Where the Wind Is Black | the kite on its string; the gust that comes over the reeds |
| E255.1 | Other Lampwick | after 20: the town in the water, seen only from the shore, the third from the bridge dark |
| E283.r1 | Reed Walkers | thicker mist toward the middle of the line |
| E301.r1 | the Fifth Bell's door | still air while the door is held |
| E310.r1 | Underfall | the workers' hand signs in the spray |
| E324.r1 | Washing Stone | 20 to 5: one shirt moves on its hook in still air |
| E143.1a | Red Snow | 5 to 9: four stains, each darker. Frame time too |
| E046.3, E046.o1 | Hunter's Rest | the sand strip: hoof, paw, hare, boot, another each day. It is not the print of today's lot |
| E084.r1 | Lantern Vixen Wood | from 19: walk to a false light, it goes out for a minute |
| E088.r2 | Spade Camp | the trench is a hand deeper with each tier |
| E090.r2 | Wickhouse | burnt beams beside the shed |
| E215.r1 | Hundred Drips | every three seconds a drop and a ring in the puddle. Which one is out of step is still told |
| E219.1 | Glowing Rain | fallen trunks with glowing caps |
| E363.1a | Ember Vents | six cones smoke one after another |
| E420.r1 | the Dune That Runs | the sand carries one down slowly during the run (not with the calm setting) |
| E430.1d | Green Edge | a green bed after the tenth turn |
| E432.r1 | Ninewells | every sixth day 18 to 23: two shadows on the sheet |
| E442.r1 | Nine Posts | the wind leans on one in the jump (not with the calm setting) |
| E443.r1 | Ten Thousand Wings | 260 birds rise together when one runs. Frame time too |
| E341.3 | Drum Holes | the drop, the ring and the sand that jumps on the beat |
| E054.r1 | the Compass That Will Not Settle | a needle on a peg at the inlay; the one in the hand does not turn |
| E066.2 | the Map Mender's Roof | tiles in the colours of the lands, none floating |
| E006.2 | Shrine of the Whisker | after the still night: a pale gleam in the whisker comes along to where one stands |
| E307.1a | Brine Spring | a small salt pool at one of three spots, another each day |

Everywhere: nothing floats, nothing stands in a wall, and nothing stays behind when one goes away and comes back.
