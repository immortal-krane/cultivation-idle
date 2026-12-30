# Five looks for the first building round (second-look-1-5)

Order: `water-stirs`, `sway`, `midges`, `heat-shimmer`, `wet-footprints`. They stand on number 27 of `../REVIEW-D1.md` (537b20dc) and go on there in any order. `water-stirs` and `wet-footprints` were cut again for it: only their line in `SaveCheck.cs` moved. **Nothing here has been seen in the game, and no time has been measured.** All five are looks and sounds only: saves, rewards, prices, pace and fights are untouched, and there are no new words.

**Tried:** on a copy with numbers 1 to 27: all five on, and each of the five taken out alone, 0 errors each time (game, editor and pack). Before that `together.cjs` with numbers 1 to 7: ALL PASS. Every changed shader compiles with `../land-mends/shader-check.py`; that tries two variants of each pass, so read Unity's console after the import.

| Patch | What the player sees | Check | Without it |
| --- | --- | --- | --- |
| `water-stirs` | Before Mud-Jaw, Old Sunken-Eye, the Tide That Remembers and Grandfather Reef: rings on the deep water nearest the lair, it draws back, boils, comes back and lies still. 21 s, once for each coming, with a low rumble | `-savecheck stir -shots` | `-nostir` |
| `sway` | Strung lanterns, post lanterns and shop banners swing in the wind within 33 m, more in a storm | `-savecheck sway -shots [-only <land>]` | `-nosway` |
| `midges` | Loose dark swarms over still water in the Marsh, the Fens, Willowmere and the Jungle, from six until nine in the evening, none in rain; they part for whoever walks through | `-savecheck smalllife -shots` (last lines) | `-nomidges` |
| `heat-shimmer` | The air trembles over the Ember Wastes' lava, and embers rise from it | `-savecheck heat -shots` | `-noheat` |
| `wet-footprints` | Eight wet footprints on the lamp shrine's stone and a boat's furrow on the bank, from three until noon, paler as the morning goes | `-savecheck prints -shots` | none: at most nine marks in a draw that is there already |

## To look at in the first pictures
- **water-stirs:** whether the bare bed shows at a shallow bank. In deep water only the rings and the white water will tell. The spot is looked for up to 52 m from the lair and may lie out of a good view; the check says how far.
- **sway:** that nothing jumps when a piece begins to swing at 35 m, and that the paper is lit as before. Pieces in the snowy lands whose hanging parts wear the snow shader stay still, and so do the small market pennants.
- **midges:** whether they are seen at all: each is 2 cm across.
- **heat-shimmer:** the picture behind it is kept at half size, so the air may look soft instead of trembling. It is off with the calm camera and on Lighter.
- **wet-footprints:** whether all eight lie on the stone. Lighter leaves no marks at all, as before.

## Using the stirring water elsewhere
`StirredWater.Here.Begin(at, radius, pull)`, with `at` on the water, in metres. `Here` is null with `-nostir`. One spot at a time in the whole world; false where there is no water, or some stirs already.

## Left out, with the reason
- **The Widow's bursting vents:** wait for the owner.
- **Heat over furnace mouths:** the lava comes first; the furnaces are found another way.
- **Ten stories of lands 1 to 5:** new lore, not among the 31 approved. Their words are in `stories-1-5.words.md`.
