# The Southern Wilds before their next build (28 December 2026)

Three patches. The layout one was tried with the layout tool on a copy: 3 places, 3 clean, 0 WRONG. The two C# ones are not compiled.
Nothing here was seen in Unity.

| Fault | What it is | Mend |
| --- | --- | --- |
| 1. Walking Grove, crest | Its trees stood 1.7 to 4.6 m from three of today's ways | `lands-c-wilds-before-the-build.patch`: the crest is now 7732/-6124, 138 m to the north-west, on the highest ground near it (12 m); no tree within 90 m of a way |
| 2. Notice board at Cordhaven | The villages put boards and wells by the road and do not ask whether today's way to a seat runs there | `things-off-the-kept-ways.patch`: `Roadside` asks `Kept` as well. Another land changes only where such a thing stands in a kept way today |
| 3. Upperleaf | All three stops are on **one lane, and all of it is walked**, up to the foot of the lift. The lift then goes up from there. The lane began in the house at 8060/-5108, and ran through the great roots of two trees | The layout patch: it begins on the road at 8051/-5107, goes round the house and round the trees 14 m or more from their middles, and ends before the lift at 8528/-5436.5 |
| 4. Tents of the Long Grass | **Nothing stands in the door.** It is 0.5 m from the edge of its tile. The check opens only tiles with a room in them, so it had no ground beyond ("ground none" at 1.2 m). In the game that tile is there | `room-check-next-tile.patch`: tiles within 14 m of a door are opened too. Some "ground none" lines of other lands may go with it |
| 5. Broken Oath Cove, two houses | **The room is sound**: the same house passes everywhere else, with a sill of 0.28 to 0.53 m. These two have a sill of 0.66 m, because the ground falls to the water under them and they had no level floor. The body sticks at the first step, not at the seat | The layout patch: a level floor for each, 0.7 m high and 6.3 m wide. Nothing in the kit |
| 6. Boardwalk at 8527.8/-3389.5 | The expansion looks at it | |

Not on the list, seen in the same report: the `pirateHulk` at 8352/-6731. All its places are reached; one only cannot get more than 8.7 m
from its door, for it lies in the water. It wants a look, as the Marsh's buildings in the water do.
