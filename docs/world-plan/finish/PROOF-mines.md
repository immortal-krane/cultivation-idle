# Proof list for the three mines (card c69)

The owner keeps all three: Kunlun's quarry (the Ramstone diggings), the Battlefield's tunnels (the black-iron trenches) and the Gorgehead jade workings. Before the approach is copied, each must show five things: a route of its own, landmarks, ore, a safe way out, and a second visit after the ore is taken. Written 29 December from the code, the caves' plans and World-e3's pictures. **Nothing here has been run in World-e4 yet.** The owner's own verdict is pending and no run replaces it.

**Written since, for World-e5:** the check of run B (`patches/e5-mines-walked`), the seam that looks worked (`patches/e5-worked-seams`) and the tool for the accounts (`mines-account.mjs`). Kunlun's vein is asked of structures. None of it is compiled or seen yet. In World-e4 nothing is played for this card: the check covers it.

## Where each stands before World-e4

| | Kunlun, 7199 E, 988 N | Battlefield, 659 E, 3403 S | Gorgehead, -1520 E, 2246 N |
| --- | --- | --- | --- |
| Route of its own | planned: a round through square halls on three heights | planned: a fork, two tunnels round a fall, both to the wall's foot | planned: down a cleft by the stream, back through a gallery |
| | **never walked by a check** | **never walked by a check** | **never walked by a check** |
| Landmarks | 4 read and lit in e3: pillar, hanging stone, year wall, chisels | 4 read and lit in e3: fall, basket, brushwood, table | 3 read and lit in e3: gap, jar, stream |
| Ore | **none, by the code:** its two faces are quarry stone | 3 places of black iron, mining level 25; **not tried** | 3 places of spirit jade, mining level 16; **not tried** |
| Safe way out | the last steps walked in e3, out at the mouth | the same | the same |
| Second visit | nothing to take, so nothing to come back to | **never tried** | **never tried** |

The check `under` said PASS for all three in World-e3 and that is less than it sounds:

- It sets the cultivator down at each spot. It walks only in at the mouth and the last steps out, so no route is proven.
- Its cultivator had too low a mining level, and in Kunlun the save counted them in another land. At a seam it reads "Not yet. Mining level 25" and goes on without a word. No ore was ever taken.
- It never comes back.

## What I expect to fail

1. **Kunlun has no ore.** `MineOre.Of` gives nothing for `ramstone`, on purpose. One may only look a stone up at the face.
   *Mend:* a small vein of black iron in the lower hall, by `c.vein(..., 'blackIron', ...)` in `cave_kunlun.py`. The code already knows that name and the land has that ore above. It needs that one cave model again and an import: no land build, no words, no save. The quarry faces stay. Structures makes it.
2. **A seam that has been worked looks as full as before.** Only the outcrops above sink when they are picked (`GatherNode`). Nothing in `MineOre` asks `Acts.Bare`.
   *Mend:* the lumps of a worked seam shrink into their bed and grow back with the vein, three days later. Script only, nothing saved: the save knows it already.
3. **All seams of one mine are the same vein**, and the same as one outcrop far away in the open (`Acts.Seam` takes the land's first vein of that ore). Take one and all are taken, for three days. To be judged when seen. With mend 2 all three would shrink at once, which at least tells the truth.

## Runs

Every run is on a throwaway "(test)" account, one a land: a copy of `unity/out/e3/sittings/<land>`, with the save counting them in that land and mining at level 30. Not started before the coordinator says that World-e4 stands.

**A. With World-e4 as it is.** No new code.

```
AscendantDao.exe -savecheck under -account <account of the land> -out unity/out/e4/mines/<land>-first -shots
AscendantDao.exe -savecheck under -account <the same account> -out unity/out/e4/mines/<land>-again -shots
```

It goes through all 22 undergrounds each time, 19 minutes in World-e3, so six runs are about two hours. It proves the ore (the pick is swung at each seam) and shows the seams a second time after a new start. It cannot prove a route.

**B. With a check of its own**, `-savecheck lastlands -only mines` (written, `patches/e5-mines-walked`). Script only, so it needs a pack but no land. For each mine, on foot all the way:

1. From the nearest road to the mouth: 66 m in Kunlun, 31 m on the Battlefield, 22 m at Gorgehead.
2. The route below, point after point. Fails where they stick for four seconds, fall more than 1.5 m or leave the floor.
3. At each seam: asked for, worked until something is in the bag; what and how much is written down. Then the seam once more: what the game says now.
4. From the far end back to daylight on foot, by the other way where there is one. Then once more off the path, at the places below, to see that nobody is shut in.
5. Out, saved, the game closed. A second start on the same save: in again, the seams looked at and tried. A third with three days gone by (`test-account.mjs next`): grown back.

B is done and A is skipped (agreed with the coordinator, 29 December): B proves all that A does, and only in the three mines. A is the fallback if no pack takes the check.

### Routes to walk

Points in the cave's own metres: sideways as the kit counts it, ahead from the mouth, height. From the caves' plans, not tried. The check walks them with a few more points, round the carts and the miners.

| Mine | On the way in | Back | Off the path |
| --- | --- | --- | --- |
| Kunlun | mouth (0, 2, 0), hall (0, 14, 0), past the pillar (9.5, 20, 0), stair down (9.5, 28, 0) to (9.5, 36, -3), lower hall (6.5, 45, -3) | (-9.5, 50, -3), the long stair up to (-9.5, 34, 2.4), gallery (-18, 34, 2.4), masons' room (-23.5, 31, 2.4), upper bench (-18, 21, 2.4), its steps down (-10, 14, 0), mouth | down from the bench edges at (-15.8, 20) and (-11.8, 20); the lower hall's bench (14, 45, -1.8) |
| Battlefield | mouth, (1.2, 7.5, -0.2), (-1.2, 14, -0.6), fork (0, 20.5, -1), east (6.5, 23.5, -1.2), seams (10.6, 32, -1.8), (9, 39.5, -2.2), wall (0, 41.5, -2.4) | bunk room (0, 36.5, -2.2) and back to the wall, west (-8, 38.5, -2.6), (-11, 30.5, -2.2), (-7, 23, -1.4), fork, mouth | the fall from both sides (0, 25, -1.2) and (0, 33.5, -2.2) |
| Gorgehead | mouth, (0, 12, 0), along the west path to (-2.5, 24, 0), (-1.5, 40, -1.8), spring (1.5, 45.6, -2) | gallery (9, 43, -1.7), (13, 35, -0.9), the opening (6, 30.4, -0.55), (12.2, 25, -0.1), (7.6, 14.6, 0), (0, 8.6, 0), mouth | into the stream's bed below the spring and out at its head; against the rail at (-0.5, 30) and (5, 30.4) |

## Pictures, each looked at in full size

`under-<land>-mine-...` names what A writes; B writes one at every point of the way (`lastlands-mines-<land>-way<nn>`) and two at every seam, before and after.

| What | Kunlun | Battlefield | Gorgehead | Good when |
| --- | --- | --- | --- | --- |
| Mouth, from the road and from 7 m | horned lintel, day | tunnel mouth, day | mouth, day | one knows the land by it, no bright moss (`dry-mine-stones`, in e4) |
| First look inside | hall from (0, 13) | tunnel from (0, 3) | cleft from (0, 13) | the three cannot be taken for one another |
| Where the way parts | hall, stair and bench in one view | fork from (0, 18) | path and gallery mouth from (0, 10) | one sees where one can go |
| Landmarks | pillar, hanging stone, year wall | fall, props at the wall, bunk room | gap in the graves, spring, opening on the cleft | lit, seen from the way without searching |
| Ore, before | the two faces | the seam by the basket | the seam at (13, 35) | seen as ore from 5 m |
| Ore, just taken, and on the second visit | none today | the same view | the same view | it looks taken |
| Darkest place | long stair | west tunnel between its lamps | gallery bend at (12.6, 33.8) | the way and the cultivator can be made out (L5439 for Gorgehead) |
| Way out | from the hall | from the fork | from the cleft | the two red lanterns tell the way: red hangs nowhere else below |

A mine passes when all five things are proven by a run and somebody has looked at its pictures. The approach is copied to no other land (L2837, L1908) before all three pass.
