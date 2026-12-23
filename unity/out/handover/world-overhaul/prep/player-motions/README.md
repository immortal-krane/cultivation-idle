# The player's motions: what can be mended with what the game owns

Drafted 2026-12-23 by the models session, for today's two players and for the new bodies. **Nothing is applied, and nothing has been seen in the game.** The owner asked to "fix the current player actions". No clip was downloaded; the website's players and the files in `art/models` stay as they are.

## What the player gets

| Patch | Today | After |
| --- | --- | --- |
| `1-walk-and-run` | The feet slide at every step. The run is a sprint made for 9.7 m/s, played at 6.2 | The run is the townsfolk's jog. The walk has a longer, quicker step. A foot that is down stays where it was put. A walk becomes a run on the same foot. **The player travels exactly as fast as before** |
| `2-idle-jobs` | One standing clip also serves falling, landing, speaking and flying, and the sword drops to rest after a cut | A drop of more than about 2.5 m has its own motion, and landing too; running down a steep hill does not count. The hands move when they speak to somebody. On the flying sword the knees give and the arms balance. After the last cut comes the owner's own way back (`SwordRecover1` to `4`), which a step, a cut, a burst or a dodge breaks off at once |
| `3-check` | | `-savecheck gaits`: the numbers and the picture strips |

## Clips used, and their licences

| Clip | From | Licence | Changed? |
| --- | --- | --- | --- |
| The jog (`Run` of `townsfolk/discipleMale.glb`, `Jog_Fwd_Loop`) | Quaternius, Universal Animation Library | CC0 (`scripts/blender/motions/retarget.py`, line 1) | Put on the player's bones by turns only, then the feet planted. In the Steam copy alone |
| `Walk`, `JumpAir`, `JumpLand`, `Talk` | the same library, in the player's file already | CC0 | The walk's legs, in the Steam copy alone. The rest as they are |
| `SwordRecover1` to `4` | the owner's Mixamo clips, in the player's file already | allowed in a game; never as loose files | **No key is touched.** Each begins exactly where its cut ends (0 degrees apart, both bodies) |

## How the jog gets onto the player

`unity/tools/player-gaits.mjs`, called by `sync-models.mjs` for the two players. No Blender. The disciple's figure carries the jog and the same library walk as the player, so the walk they share gives the turn between each pair of bones (it agrees within 0.8 degrees). No key is thinned. The foot's speed is measured on the body it is given, so **a new body gets its own timing** with nothing to set.

`Walker.cs` then plays the clip at ground speed over the model's own size.

## Proved, without the game

`python check.py`, all PASS:
- The three go on, on copies of today's files: after life in the world, the fights and the border; without the border or before it; with home; after the fights alone; and with the fireflies and the small birds, before or after them.
- How far a planted foot slides, metres a second, over the ground. The "before" is at today's playing speed, on the clips as they lie in the file:

| Body | Walk before | after | Run before | after |
| --- | --- | --- | --- | --- |
| Today's man | 1.74 | 0.01 | 2.92 | 0.13 |
| Today's woman | 1.75 | 0.09 | 2.63 | 0.16 |
| New man (draft) | 1.84 | 0.10 | 2.11 | 0.20 |
| New woman (draft) | 1.83 | 0.13 | 2.02 | 0.13 |

- No seam where a loop begins again, no leg that snaps between two keys, the sword at the belt (it moves less than in today's run), and the other 40 clips and the masters unchanged.

Besides: all the game's scripts, with these and the patches before them, were compiled in a private folder with Unity's own compiler: 0 errors. The patched copy step was run into a private folder: 2 copied, and the second time 0. Strips of the walk and the run on the four bodies were drawn from the files and looked at: `unity/out/models/gaits/strip-all-four.jpg` (this PC only).

## Not proved

- **Anything in Unity or the game.** The flying pose, the falling, the speaking and the way back have only been read and compiled.
- 2.4 m/s is fast for a walk: about 170 steps a minute. If it looks hurried, the real cure is a slower walking speed, and that is the owner's choice. `LONGER` in the tool trades a longer step for deeper knees.
- The hem in the wider step, and the new bodies' skirt on the flying sword.

## Putting them in

1. After `living-world/1-people-mind` and `fights-and-movement` 1 to 4, in this order. They need the first of the fights. `sky-and-beyond/2-soft-edge`, the fireflies and the small birds may go on before or after.
2. **Then `node unity/tools/sync-models.mjs --players-only`, before the pack.** It must say 2 copied. Without it the old clips would play at the new pace.
3. `node --test unity/tools/player-gaits.test.mjs unity/tools/player-surface.test.mjs`.
4. Unity reads the two models again: 0 errors. Then the pack. No land is rebuilt.

To take them out: `git apply -R`, last first, and run the copy step again: the older script date does not count, so delete `Assets/Models/player-male.gltf` and `player-female.gltf` first (they are copies, git ignores them).

## The check in the packaged game (about 5 min, est.)

`bash unity/out/handover/game.sh gaits -savecheck gaits -shots`

For the man and the woman, on a level 24 m:
- A planted foot slides under 0.4 m/s in the walk and 1.0 in the run, measured on the feet as drawn. The limits are wider than the numbers above because a frame lasts longer than a key.
- A fall of 5 m plays `JumpAir`, then `JumpLand`, then rest. Speaking plays `Talk`, then rest.
- A cut left alone plays its way back, and a step breaks it off.
- On the sword the knee is bent 25 to 80 degrees and the ankle is just over the blade.
- Strips of eight from the side: walk, run, fall, way back, flight. **Look at:** feet through the ground, the hem, knees that point sideways, the sword at the hip, the trailing arm on the sword.

Then `hunts` once more with `-feel`, because the way back follows every last cut; and by hand: run down a steep slope (nobody should "fall"), run and stop, walk into a run.

## Left alone, on purpose

- Waiting for the owner on `motions.html`: the cultivating seat, the sword stance, walking and running with the sword drawn, every new clip.
- Mining, chopping and hammering share one heavy blow, and the crafts have only led arms: nothing the game owns fits better.
- Riding: `Mount.cs` already poses the rider.
