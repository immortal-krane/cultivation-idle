# e10: the Fens, the Battlefield, Cloudpiercer, the Marsh and the Wilds

Written 1 January 2027 for the lines FE1-5, BA1-2, CL2-5, MA6-7, WD3-6 and G8 of BUILD-LEFT.md. **Nothing here is built, compiled or seen in the game.** No row closes on it before the big run.

## Order

Each land is built once. Put these in first, in this order, then the new ones:

1. `after-e9-cloudpiercer-once-more`, `after-e9-straw-army`, `after-e9-drum-cult-punt` (and, if they come along, `after-e9-even-shores`, `after-e9-low-plants`: they fit beside these)
2. `e10-reed-beds` (one C# file, `LandStands.cs`; the Fens and the Marsh need it. Without it an entry with `"line"` has no `half` and the build stops)
3. `e10-fens`, `e10-battlefield`, `e10-cloudpiercer`, `e10-marsh`, `e10-wilds`, in any order

**Wait for the kit** (PIECES.md must say BUILT): `whiteShrine` (Fens), `shieldWall`, `strawRankRed`, `strawRankBlue`, `strawSoldierRed`, `strawSoldierBlue` (Battlefield), `pebblesC`, `ruinedMonkHall` (Cloudpiercer), `stiltTree`, `rootMatA`, `rootMatB`, `vineRockA`, `vineRockB` (Wilds). A land built sooner leaves them out and says "NOT IN THE KIT" in its report; then it needs a second build. The Marsh waits for no piece.

## What changes

| Line | Mend | Measured on the land as built |
|---|---|---|
| FE1 | Unbroken beds on both sides of the Brides' Causeway (2,300 clumps, 4 to 15 m from its middle) and along the shore south of Paleford (1,100). In water only | the bank is dry to 6-9 m each side, water after that |
| FE2 | 27 torn red cloths and fallen lanterns along the whole causeway, 70 m apart at Lampwick, 20 m at the bride | each on dry, level ground, 2.4 m from the middle, clear of everything |
| FE3 | Five `whiteShrine` by the causeway | the same |
| FE4 | South of Tallow End's vats: a long vat, a boiling vat, two wax pans, four more candle racks | level (0.1 m), nothing solid there. Whether a field lies there is not known: they look for free ground themselves, 16 m round |
| FE5 | By the Hall of Level Water: a leaning pagoda, three half-sunk homes, and a causeway from the south bank that stops short of the hall | water 1.6 to 7 m deep |
| BA1 | 16 heaps of earth, 4 to 9 m high, each another size, and 16 cracked slabs and split boulders on the rim round the Fallen God | the rim was a level ring, 51 m high. Kept clear: the furrow from the north-east, the mourners' camp, the way to his head |
| BA2 | Seven lengths of `shieldWall` in one row, 12 m before the General's line, open before his arch | ground free; it falls up to 1 m along a length, so the build levels it |
| BA4 | `e10-straw-hosts` (after `after-e9-straw-army`): the thirty ranks as two hosts of fifteen, one block red, one blue, and the ten men that go down in the colour of the block they stand in | nobody moves; only the pieces change |
| CL1 | In `e10-cloudpiercer`: `ruinedMonkHall` for the gilded hall of the monastery under the cloud, at the same place. The bell in the yard goes, because the new hall has the fallen bell in it | 21 x 15.5 m; the level floor reaches 24 m, its far corner lies at 22.4 m; the gate, lantern, bench, rubble and broken walls stand clear of it |
| CL2 | Three temples hung on the rock face west of Stillrain Monastery, and one over the Frostpeak road by Pinegate | back edge at the height of the rock, 5 to 6 m of air under the front, rock 7 to 12 m higher behind |
| CL3 | Before the Hall Above the Cloud: swept earth, a paved way from the stair's head, a row of slabs, six lanterns, no tree | level at 260 m. The Man on the Last Step keeps his place. `swordCourt` was not used: it is a ruin |
| CL4 | Roofs on the second and fourth landings in place of benches; bare rock and no firs from the third landing up | both landings level and free |
| CL5 | 16 big boulders with loose stones at the feet of steep rock along the three roads | 25 to 57 m from the road, where the ground jumps 16 to 24 m |
| MA6 | A boardwalk over the wet 30 m before the Outer Quarter, -2838/-3254 to -2806/-3253.6. From there one goes on over firm ground to the boards without rails at -2782/-3259 (`after-e8-quarter-rail`, in the plan already) | measured on the built Marsh on 1 January, 03:42: wet sedge under it, both ends on firm ground. It first ran on to -2778.6/-3255; there it went through the railing of the pavilion, so it stops before |
| MA7 | The eight beds in open water five times as thick, without gaps | measured: open water, 2 m deep, with a strip of bank in five of them, where nothing grows |
| G8 | Reeds round the marsh bones (-23.6/-3897.8) | the find stays where it is |
| WD3 | The old wood gets broad trees and twisted ones, no palms; two `stiltTree`, ten root mats | they look for free ground themselves |
| VJ8 | `"lawn": 0.1` beside `"floor"`: earth, not grass, under wide-standing trees too. **Does nothing without the C# in `e10-jungle-temple-court`**; before that patch the word is passed over | read in the code |
| VJ9 | Creeper over 27 rock edges within 32 m of a road or lane (11 `vineRockA`, 16 `vineRockB`) | on the Wilds as built for World-e9, 1 January, 04:10: each edge runs straight for the width of the piece, flat behind, 3.4 m down (A) or 2.2 m (B) within 2 m, nothing solid near. **Ruins are not done:** on a broken wall a piece would have to hang at the wall's height, which this list has no word for |
| WD4 | A headland at 10655/-5155, 22 m higher, that falls into the sea | there is a cliff of 15 m there today. The Order of the Long Rope lies 90 m north of it |
| WD5 | Trodden ways of the herds: Herder's Count to the Tents, the Walking Grove and the river, and under the Watcher's Platform | paint only, no height changes |
| WD6 | A red grove round an old stilt tree at 9130/-5388, past the Last Red Cord; no path leads there | slope of 6 m in 40 |

## Checked

On a scratch copy with every patch in: they apply in the order above, and `npx vitest run src/steam/checks --maxWorkers=4` passes, 536 of 536 in 26 files. Every name of a piece is in the kit, but for the thirteen above.

## The last open things (1 January, later)

Patches to put in after `set-10.txt`, in this order:

1. `e10-straw-hosts` (BA4; was written, but is not in `set-10.txt`)
2. `e10-battlefield-front` (BA3, BA10)
3. `e10-practice-posts-row` (one line in `HouseKinds.cs`, **not compiled**; also fits after `e10-bath-basin` and `e10-notices-and-hunters`)
4. `e10-cloudsaddle-view` (CL11)
5. `e10-wilds-small-finds` (WD10)

Only after the owner's yes: `after-yes-hung-temple-names`, four new names for the hung temples. `e10-cloudpiercer` now gives them names the game already has (Stillrain Monastery three times, Pinegate once).

| Line | What is in |
|---|---|
| BA3, BA10 | Shield walls, a burnt strip and open views at the front; small finds: cups, a banner, a nest in a sword's guard on a broken wall |
| CL11 | `cloudPavilion` on the east rim at 9010/2812, trees cleared from the market's east end to it and over the edge; a pair of boots on the Long Stair's second landing; a cup on a new stone seat on its last landing |
| WD10 | A red thread tied round a root at 9151/-4559 |

**Checked:** on a copy with all of `set-10.txt`, `e10-straw-hosts`, `e10-bath-basin`, `e10-notices-and-hunters` and these in, every patch applies; `npx vitest run src/steam/checks --maxWorkers=2` passes, 620 of 620 in 34 files; `node unity/tools/house-kinds.mjs` finds all 15,471 places right (one was wrong before).

**Not written:**

- CL6: this land's plan has no falls, so there is nothing to change safely.
- CL8: 1240 is a place in a picture, not on the map. The big test has to find the cliff.
- VJ9, the ruins' half: creeper on a broken wall must hang at the wall's height, which the plan cannot give.
- CL11: the clouds show from the pavilion and the east end, not from the market itself, because houses block every line. The kite: the only one belongs to another story and lies flat. One worn broom: only bundles of three and six exist.
- WD10: no piece for a child's hand print beside a bear's, a ladder rung in a bee tree, or an antler with bells.
- BA10: the nest sits in a sword, not a helmet; the banner is two poles back to back, not sewn; no cup lies upside down; no piece for swords grown into a tree or for the mended drum.

**To look at in the big test:** does the cup stand on the seat, do the boots stand on the landing, does the thread go round the root, and does the nest sit in the sword's guard?

## What to look at after the build

- The report: "NO ROOM", "NOT IN THE KIT", "no open water", "stands in".
- **WD4 first, as a layout without a build:** the table also lifts the sea floor at the shore, so the coast may move out by some 20 m.
- CL2: do the temples' backs touch rock, and do no planks go through it? Nobody can walk to them; they are there to be seen.
- CL5 on the north side of a road: a boulder that found no room is left out.
- BA1: do the heaps read as thrown-up earth, or as sixteen hills?
- FE1: frames per second on the causeway. About 160 clumps stand within 20 m, where the real model is drawn.

## Left open

- **The reeds' paleness (FE1).** One colour serves all lands. A pale kind would be the 41st in the table of wild plants, and from the 41st on the sheets of far pictures are twice as big in every land.
- **MA5, water under the Gate over the Water.** The islet is heaped up by the layout of the place. Measured now: level at 1 m, water 2 m deep round it. Its people walk and stand on the open ground between the houses, and four of its houses come down to that ground by their own steps, so water there needs new walks, new steps and new places for its people. Not worth it before the big run. The stage at its shore is mended (`e10-stages-above-water`).
- **MA7's black pool** is prep-code's (the water).
- **CL6, falls that turn to mist.** The plan of this land has no falls at all (`courses` is empty). Not written.
- **CL8, the upright cut near 1240.** "1240" is a place in a picture, not on the map. Somebody has to find the cliff in the game first.
- **CL7** needs no mend, only to be walked. **BA6** is done: the ground there is smooth.
- **G9** is in the plan already: every village of these five lands has its landmark (`loose.stand`; Redcord Watch its stockade towers, Lampwick its lantern tree).
- **G11** waits for the count of the last build.
