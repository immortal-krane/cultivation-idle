# Review: three drafts for Mirage Sands (`75da5f87`)
By `cleanup-1-4`, 2026-12-23. By reading, and by trying the patches on a throwaway index. Nothing was compiled, built or run.

| Draft | Verdict |
| --- | --- |
| `lantern-strings` | **cleared by reading** |
| `caravan-mounds` | **cleared by reading**, as mended in `b9688dd4`. The first draft had a statement swallowed by a comment |
| `mirage-ferns-and-yard` | **cleared by reading**, for Mirage's rebuild |

All three go on today's files together, after `fen-lights` and `sound-2-actions`.

## `caravan-mounds`
**Mended in `b9688dd4`, read again:** the comment stands on its own line and the sizes are back; the lean stops at 20 degrees; no ground is refused that was allowed before. It still goes on after `fen-lights` and `sound-2-actions`.

**What was wrong in the first draft.** In `Wonders.cs` the new comment "// with the slope, so that no edge of its sand stands clear" was put in the middle of the line. All that follows it is now comment too, and that is `t.localScale = …`. It still compiles, so nothing would warn: all twelve staves would be exactly the same size. Put the comment at the end of the line, or on a line of its own.

Right as it is:
- **The triangles face outwards**, all three kinds, the same way round as `Turned`.
- **No dark ring at the edge.** The skirt does bend the shading of the outermost corners, but on level ground those lie under the sand: the heaps come out of it at about 0.82 and 0.76 of their width.
- The stave's foot stays in the sand (0.2 m, under a heap 0.34 m high). The bell's place follows the lean, and will follow the size once that is mended.

**To look at:** ground up to 37 degrees is allowed, and the piece leans 20 at most. The skirt hides the difference up to a slope of about 33 degrees. On steeper ground the lower edge of a heap could stand up to some 12 cm clear.

## `lantern-strings`
- **The geometry is right.** Both crossings were worked out again by hand, with their signs. At the usual camera (6.5 m back, 16 degrees) a string at 3 m goes just after the player has passed under it and comes back once the camera has. With the camera low and looking up, strings overhead stay.
- **The finished tiles have what it looks for.** Two of Mirage's tiles hold 25 strings, under the root "Street props", each one renderer. Nothing in the game's code moves or renames that root.
- **They cast no shadow**: `Join` switches it off. So nothing on the ground changes, as the comment says.
- **Cost: next to nothing.** At most 35 strings in one tile of the four lands counted (Willowmere); a few sums each a frame, no new memory. Nobody else switches these renderers, and Unity's own fast drawing mode, which could have ignored the switch, is off in both settings.
- **To look at:** the whole string goes, also its lanterns at the sides of the street. In a wide street that may show as a blink. Walk the bazaar, then turn the camera on the spot under a string.

## `mirage-ferns-and-yard`
**A first "colours" line does three things:**
1. The one red becomes sandy brown, near by and far off. It lies on one square of `redland`, on none of the shared sheet. Of the six models that wear it near by, only the caravanserai is in Mirage's plan, twice. The other five are Red Dust's red walls and towers.
2. Mirage gets **its own copies** of the shared sheet and of every set it uses, though nothing else on them changes. That is how eleven other lands work. It costs some memory and download, so read both after the pack.
3. The windows' evening light must know the new copies. It does: each land's are gathered when the lands are joined. So **the lands must be joined again after Mirage**, as the round does anyway.

The rooms inside keep the shared colours, as the author says.

**"bare" at 0.27** catches what it should: the ash strip (0.25), Potters' Shade (0.2), Ninewells and Palm Gate (0.12), Saltferry (0.1). The oasis (0.65), the jungle's edge (0.4), the coast and Green Edge (0.35) keep their plants, but for a rim where they run out into sand. The dice are thrown as before, so trees, bushes and all else stay where they are.

**For whoever builds:** new `.mat` files will appear (Mirage's copies, and `stoneFoundation_b08256`). Do not stage them.

# A fourth: `saltferry-level` (`97749784`)
Read 2026-12-23, by reading and by working out the coast road's last steps on level ground. Nothing was dry-run or built.

**Verdict: cleared for the dry run**, as mended in `6dd55200` and read again: the coast road has its point at `[7976, -2784]`, the code is as it was, and with `mirage-ferns-and-yard` the plan differs from today's in the five places meant and nowhere else. The dry run must show the street near north to south, at about 8005 E.

What was said of the first draft:

**1. Other lands: nothing changes.** No plan has "swept" or "back". Without "swept" the list stays empty and the dune sum is the same, figure for figure. `Spare` counts its cells the same way as `Dunes`.

**2. The side is right, the direction is not.** `line` takes the street's direction from the last steps of the nearest road, here the coast road, before it is smoothed. Today the dunes bend that end to run nearly north to south. Without them it takes the short way from 7950, -2750 to 7976, -2800, south-east. Worked out on the code's 4 m grid, the street would then lie **20 to 45 degrees aslant**, not along 8005 E. At the worst its north end lies on the coast road itself.
- **Way out, in the plan only:** one more point at the end of the coast road, `[7976, -2784]` before `[7976, -2800]`. The last steps then run straight south, and the street stays within about 18 degrees of north to south, its middle at 8004 to 8005 E.

**3. Near Saltferry nothing in the game names the old street.** The one story beat there asks for a townsperson within 200 m of the town's middle. The pier, the ferry and the start of the ferry lane are fixed points of the plan. The passengers' shade (111 m) and the caravan yard (148 m) are looked for on the ground, so they may shift a little. The two view lines must be moved, as the author says.

**But further off something does change.** All towns and farms are laid with one set of dice, in the plan's order, and Saltferry will throw them a different number of times. So **Green Edge, which comes after it, and the ten farmsteads all over Mirage are laid afresh too.** What is looked for after the houses (lone places, plots, herbs, seats) may have to make way. In the dry run:
- lay the new report beside today's `mirageSands-report.txt`: "The lone places" and "The kept places". Whatever has moved far is judged by eye; the plot for sale at Green Edge above all;
- Green Edge 18 of 18, and the countryside no fewer than today;
- `green-st1` and `green-st2` moved as well, if its street has.

**4. 75 m, running out over 40, is enough.** Houses stand at most 78 m from the middle, in the corners of the town's strip, and the street ends at 63. At 85 m, the far side of such a house, 15% of a dune is left: some 0.3 m, which the house's own pad evens out.

It goes on with `mirage-ferns-and-yard`, and the plan still reads with both.

## A fifth: `swept-towns` and `caravan-rest-level` (`58323d96`)
By `cleanup-1-4`, 2026-12-23. By reading, and by comparing the author's saved dry run again. Nothing compiled, built or seen in the game here.

**Verdict: both cleared for B1's dry run.** Build Red Dust only if that dry run agrees with `batch/x-rest`. (The first comparison was made on a trial with other road points and did not count. The trial of 04:33 was compared again: its plan and its code are those of the patch, letter for letter.) **Later the same day:** tried again by lands-6-8 with part A in. I compared the files: `batch/x-rest-a1` has the same kept places, places, roads and buildings as `x-rest`, and its plan is the patch's. B1 is now compared with `x-rest-a1`.

- **Fit:** both go on, in this order, and `saltferry-level` after them. Mirage's plan is the same as reviewed before. The code is what `saltferry-level` held, plus "along".
- **Other lands:** nothing changes where a plan does not use the new words. All other "line" towns take the same way as before. Every plan the builder reads has its sites (Azure is built from `foothills.json`).
- **The kept places:** of 74, only one fishing bank (197 m) and 24 gathering spots, meetings and shelters move. No landmark, lair, hunt, seat, secret or plot. Of 22 places only the carriers' shade moves, 49 m.
- **The town:** worst house 0.74 m off its way, 12 of 12 stand, the watchtower too. Shade, street and road keep 10 m from each other.
- **The salt road** strays at most 3.0 m from the built one and lies at most 1.8 m higher or lower, as `AFTER-16-LANDS.md` says.
- **What the trial did not have on:** `stairs-gates`, `insides-great`, `giant-roots`, `3-land-beyond`, and the kit with the new insides. All but the last patch may be on before Red Dust is built. That is why the dry run must be compared once more, with everything on.
- **`stand-in-front` and git's own copy:** line endings, as guessed. The patch and the working file have Windows endings, git's copy does not. It goes on the working files; leave it.
- **To look at:** the shade's western end, about 3320 E, -1768 N. Its jars and hitching rail stand 1 to 2 m from a shed and a house corner.

# Each mine shows its own ore: `mine-ore.patch` (`54a67b7a`)
By `cleanup-1-4`, 2026-12-23. By reading, and by running the draft's lump rule in a script of my own over the five models as they are in the project today. Not compiled by anybody, not run. **Verdict: cleared. Compile it before the pack.** One small mend is advised.

- **The rule finds the ore.** Shared mine 149 lumps (52 copper, 52 iron, 18 jade, 27 in carts and heaps), Gorgehead 75, the trenches 80, Kunlun's quarry 8 (its carts, left alone, since it has no seam). The loose rock lies in lumps too, but under the cave's own rock paint, which the draft passes over. The ore is in the first part of each model, so only that part is searched.
- **One piece is not ore.** In the black-iron trenches the 80th lump is the iron rim of the old shield at the foundation (2.2 E, 48 N of the cavern's own frame): a ring of fourteen sides also has 56 faces. It would be painted as black ore with a few light faces. Hardly to be seen, but the write-up says "nothing else". **Mend:** ask also for 30 different corners. A lump of rock has 30 (four rings of seven and two tips), the rim 42.
- **Every ore in the table is one its land gives** (held against `src/data/explore.ts` by script), and every one has its colours.
- **Readable in the pack:** the importer leaves the meshes readable (`UploadMeshData(false)` in glTFast's `MeshGenerator` too, not only for packed models), and the rooms use those meshes as they are. Still not proven in a pack. If it is wrong nothing breaks: the mine stays as it is and the cave tour says FAIL.
- **The order is right:** the seams are made before `Show` lists the cavern's parts, so they are hidden and shown with it. What stops the player is a shape of its own and does not change.
- **The ink will now go round the ore:** its paint has the pass the outlines are drawn from.
- **A short hitch** is possible the first time one comes near a mine (some 25,000 points gone through and up to 50,000 made). It happens at the mouth, before the fade. Read the longest frame there.
- **Kilnrow** has clay and no ore, and is left alone, rightly.

**After the pack:** the author's list in `faults.md`. I would look at Ember first: glowing scorch iron on dark red rock is the nearest thing left to the old fault.

# Willowmere's quays: `quay-stone.patch` (`85630052`)
By `cleanup-1-4`, 2026-12-23. By reading, and by measuring the author's two saved runs with my own sums; I did not run the builder again. **Verdict: YES, for B2, before Willowmere's dry run.** It fits today's files, also with `rock-specks`, `cloudrest-five` and `grass-trial`. Not built or seen in Unity.

**The three questions**
1. **Things that hang over the stone: less than feared, for goods and lamps.** The pressing keeps 1.9 m away from each of them (`Blocked` asks `dress` too), so their ground stays. The dry run has none of them, so **the real build presses less than its numbers say**, and grass may stay over the stone round some lamp posts. At the landing that does no harm: with its lamps, barrels, jars and baskets put in by sum, no ground stands over the stone there. Even with nothing pressed anywhere, the raised stone alone leaves 195 of 14,210 points over 15 cm (69 cm at the most, by the water mill). People, who are not in `dress`, can still stand up to 14 cm off, as the author says.
2. **Bridge ends: enough.** From a road up to the stone it is never over 30 cm, which is what the player can step (24 cm at the most, by 1656 W, -1289 N; was 19). Four of the 50 closed gaps lie on a road, and are within that. The ground beside a road falls by up to 0.7 m in a metre, under the 40 degrees one can walk.
3. **Once for each land: right.** `Field()` makes a new array for each land, and the old one is held, so it cannot be mistaken for the next. The first tile asks after all ground, houses and roads are laid. Nothing changes the ground after that.

**Worse than before, and accepted:** the stone now stands more than 30 cm over the ground behind it along 231 pieces of 1,421 (was 97 of 1,371). One cannot step up there from the town's side; one goes round. The longest is about 40 m, by the town canal, ending near 1748 W, -1207 N. Elsewhere it is 12 m or less.

**Borders:** the pressed ground lies between 1592 and 2093 W, 933 and 1432 S, all in and round the town. No border is touched.

**After the build:** the report's new line should say somewhat under 2,776 m2. Look at `land-willow`, `land-willow-air`, both canal mouths, the water mill (2052 W, -1086 N) and a lamp post on the quay. Walk both ends of each bridge, and the 40 m by the town canal from the town's side: if it feels like a wall, the bank behind it wants raising, later.
