# Why the walks to the lairs got stuck in World-e4 (30 December 2026)

Read from the logs, the pictures, the land reports and the models. Nothing was started. Nobody falls through the ground and nobody is stuck for good in any of the five.

| Land | What stopped the walk | Whose fault |
| --- | --- | --- |
| Azure | -25 m is no hole: 42 less 67 m is the cavern behind the Wolf's Den, 47 less 72 m the one behind the cave at the fall (the land report gives both depths). The walker ran into their mouths and was let in. The two black pictures are the fade. At 717 and 725 E it stood at either edge of the fall's pool, at the depth where wading ends. At 776 E it came at the den from the side; the den opens to the east | the walk: its road is from a list of 17 December, before the pool |
| Kunlun | the corner beside the hall's stair, half a metre from its first step | the walk: a straight line of 78 m from the road |
| Coast | the sea, at wading depth. The lair is a stack in the sea; one comes to it from the shore 90 m off (land report) | the walk. The checks' README said so before the run |
| Jungle | the door of the hollow tree. The boxes of its roots reach almost to its middle: 0.65 m is left between them, a body needs 0.78 | **the game**: a door that stands open and lets nobody in |
| Battlefield | the lowest step of the general's stone seat: 0.4 m. One walks up 0.3 m, and there is no leaping on foot | **the game**, small: two low steps nobody can walk up |

Both beasts are met and fought outside (17.5 m from the tree, 7.5 m from the seat), so no fight is lost by it.

## The mend: `lair-tree-and-throne-2.patch`, for the pack AFTER World-e5

**Not `lair-tree-and-throne.patch`, the first try: it left shards of root hanging in the hollow. Apply only the second** ([what changed](lair-tree-and-throne-2.md)). The solid parts and the seat are the same in both.

`git apply --ignore-whitespace`. Two recipes, `wildwood.py` (`hollow_tree`) and `fallen.py` (`generals_seat`). It wants the two models made again in Blender (`hollowTree`, `generalsSeat`) and then the Jungle and the Battlefield as any changed kit piece does.

- **The tree:** the roots' boxes are drawn back out of the hollow, the two sides of the door get a box of their own, and each root that showed inside slides back along itself into the wall. Outside it stays as it is.
- **The seat:** half a step before each of its two steps, not drawn.

**`after-e5-tree-hall.patch` needs this first.** Its way in lies 5.6 m behind the middle of the tree and its way out 2.5 m behind it, both inside those boxes: without the mend nobody gets in, and whoever is let out stands inside something solid. The black doorway is also hidden behind the roots today.

Proven on paper: the recipe's numbers give the 43 boxes of the model of today exactly; with the mend one can walk from outside to the black doorway (122 sq m of floor inside, 0 before), and the nearest wall inside at 1.6 m is 6.2 m off instead of 2.3. The patch fits steam-lore and main. **Not** made in Blender, not seen, not played.

Look at, once built: `-savecheck road -route ../routes/routes.txt -only lair-venomJungle -every 20`: in World-e4 it slid round the trunk to the door by itself and stopped there; now it should go in (its line is straight, so a FAIL outside the trunk would again be the walk). `lair-fallenBattlefield` ends in the middle of the seat, on its upper step, and should have no FAIL (the body touches the chair 4 cm before the very middle; the check counts one as there within 1.6 m).
