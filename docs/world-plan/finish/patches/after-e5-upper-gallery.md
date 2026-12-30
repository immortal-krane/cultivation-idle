# after-e5-upper-gallery: "Take a lamp, and go in" stands at a mine

By ex-lands-1, 30 December. **No C#, no new piece, no new words, nothing in the save.** It fits the tip of `steam-lore` alone; no other patch in this folder touches the map's list or the test.

**The fault:** the upper gallery of Cinnabar Cut (`redDust:townCinnabarCut.gallery`) stood at 1391.6 E, -1631.6 N, at the corner of a brick house.

**The new place: 1476.1 E, -1589.1 N**, 97 m from the old one. The village has a mine already, "the cinnabar diggings": a timbered mouth in the hillside with its middle at 1472.5 E, -1585.6 N, looking south-east (133 degrees). The gallery is now asked for in the lane before it, 5 m out from the middle.

| Asked | Found in World-e5's own built land |
| --- | --- |
| Rock, and something to go into | `mineMouth_redDust`, its back in the slope |
| Reachable on foot | The Blackwind road runs from the village to the end of the lane. The road there was walked both ways in the build's check, without a stop. The last 9 m are straight and empty |
| Clear of things | Nearest: the lamp post and an ore cart, each 2.9 m from the spot to its middle; the ore heaps 5 m and more; no house in the yard |
| Ground to stand on | The mouth, the lamp, the carts and the heaps there all stand between 29.56 and 29.70 m, so it is nearly level |
| Awake when one comes | 109 m from the middle of the village; the game wakes a place from 200 m |

**How it plays:** the words come up on the way into the mine. One can press E, or walk on into the cavern as before. Whoever comes out is put down 3.4 m from the spot, and it answers within 2.2 m, so it does not ask at once.

**The same as before:** the id, the page, the condition (wash your hands first), the work at the old face, its times and pay. Foreman Kang, the cut and the air chimney stay in the village.

## Files

- `shared/world/spots/redDust.json`: the spot (the land's build reads it).
- `scripts/spots-layout/redDust.json`: the same by hand, so a new layout keeps it.
- `src/steam/mapShipped.ts`: the same for the map, so **the engine has to be built** too.
- `src/steam/checks/laid.test.ts`: three cases.

## Proven, and not

- `npx vitest run src/steam/checks/laid.test.ts`, in a copy: the case for the place fails on the old spot (89 m beside the lane) and passes on the new one; all 20 pass.
- **Types not checked, `mapMarks.test.ts` not run** (it compares the map's list with the layouts): the game was running, so only one test file was. Both belong to the compile.
- **Not seen in the game.** The new land must still say "the mine: 1472 E, -1586 N" in `redDust-report.txt`. If that line has moved, the gallery has to move with it.
- `spots-layout.py` was not run. When it next lays out Red Dust it will count the gallery and may ask for a reach of 110 for the village (now 54). Keep 54.

## What to play

Red Dust built again, then `lentplay` for `redDust:townCinnabarCut.gallery` once more. Look at: the mouth in the first picture; the pick at rock and not at the lamp post or the cart; then walk into the mine and out, and see that it does not ask by itself.
