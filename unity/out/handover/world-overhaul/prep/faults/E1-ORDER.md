# E1: the mends after D1, on paper (prep-code, 2026-12-25)

Put on after the home's three patches and `lairs/lairs-unity`, in this order. All are in `prep/faults/`.
**Proven:** they go on in this order, game, editor and pack compile with all of them in, each one comes out alone and the rest still compiles, and all out again gives today's files (`together.cjs`: ALL PASS). An earlier FAIL for `terror-deep-water` was the tool's own: it took the word "terror" in the folder's name for an error; mended.
**Not proven:** nothing was run in the game. Every cause marked "read" comes from the code and the built ground, not from a run.

| # | Patch | Cause | Check that shows it | Look at |
|---|---|---|---|---|
| 1 | `map-mends` | Compass: after a start it took the spot where one is set down, the map takes the place's middle (read, sure). Map: marks, not names, lay half under the buttons; they are no longer drawn there, except the chosen one | `map`: new lines "after a start the mark of a ... is where it was", one for each kind of place; the old "under the heading, the help or the filters" lines now count marks too | map near, map world |
| 2 | `terror-deep-water` | The water was refused when it lay more than 8 m from the lair, up or down. The Coast's lair is 13.4 m under it, the Reef's 9.0 m (read, sure) | `stir -only leviathanCoast` and `thousandIsles`: "deep water by the lair" | the water moving |
| 3 | `boats-way-out` | See below | `wonders -only boats`: the whole way must now be tried, not only 100 m | the boats at night, both lands |
| 4 | `reed-furrow` | One stands on a dry strip about 2 m deep with water behind it as well; the search began in that water and gave up (read) | `prints`: "when it burns again", "for one who comes at nine" | the furrow starts at the water |
| 5 | `smith-at-forge` | The smith is in the crowd's data, 6 to 17 h. They looked for their forge once, while its ground was still coming in, found none and never looked again (read, likely). Now they wait for the ground. The check's picture was also taken from behind the furnace | `life` (trades); its first line now also says whether the forge was looked for, whether it was real and how far the anvil is | life-forge-0 |
| 6 | `summit-line` | The line spoke of cloud below; there is a meadow. Words: `summit-line.words.md` | `lastlands -only summit`: new line, no "cloud" in it | summit |
| 7 | `jar-lamp` | The nearest lamp hangs about 5 m from the broken jar. A small paper lantern now stands beside it, by code, no kit build | `under`: the jar must have a lamp within 3 m; `-darkjar` leaves it out and must FAIL. All "read" pictures are now taken from the side | under-redDust-mineKilnrow-read-sherds |
| 8 | `checks-e1` | Checks only, see below | | |

## The boats
- **Isles:** 136 m out the ground's tiles end and the open sea begins. The check for water found no tile and said "blocked". Now no tile counts as open sea.
- **Coast:** a bar of sand really shuts Tidewatch's harbour, 184 to 200 m out, just before the Sea Gate (its bed is at -0.4 to +0.1 m, a boat needs 0.7 m). There is no way round it. So the boats now lie outside the Sea Gate and go out from there. The log says so once. Beyond, the tiles end as at the Isles.
- `tidewatch-channel` (the land's plan, not code) digs a channel 16 m wide through the bar. **Only with the next build of the Coast.** After it the boats lie at the pier again by themselves; the check's LOOK line says which it is.

## For structures
`pool-kerb` changes only `art/blender/steamkit/fens.py`: the kerb's twelve long boxes left holes as wide as a step; now 72 small ones. `node pool-kerb-check.cjs <fens.py>`: today's script FAILS (8076 of 54000 points open), the mended one PASSES (0). In the game: `lastlands -only pool`, "walked ... degrees round it".

## The checks (`checks-e1`)
- **angry-wood:** stops with FAIL when the wood was never angry, so "quiet again" can no longer pass for nothing. It needs a save that has made the journey: `node keep/lair-save.cjs <engine.js> <new.json> southernWilds`, as `hunts/lairs-check.py` does it.
- **woods-kept:** at the end of `moves` trees are counted in the Southern Wilds too.
- **pool-mirror:** the limit of 60 stays; the picture is read at half its size, not a quarter (23 points then, about 90 now by reckoning).
- **named-days:** who checks stands 8 m off, away from every way the person goes.
- **far-swords, flocks, beasts:** the camera moves to the nearest clear place; if there is none it says LOOK.
- **ground-paint shore, steam-low:** new places in `prep/views/e1-mends.txt`.

Left alone as asked: the Foothills fight, the far lantern.
