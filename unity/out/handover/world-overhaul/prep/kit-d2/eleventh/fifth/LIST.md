# Fifth wave, 29 December: the last kit rows, for World-e4

Seen in Blender only (`quiet-1.jpg`, `quiet-2.jpg`; `ribs.jpg` is drawn on paper, the ribs with their sand). The fires look grey there: Unity gives them their colour. **Nothing has been in Unity or seen in the game.**

1. `python <main>/unity/out/handover/world-overhaul/prep/kit-d2/eleventh/fifth/take.py <your checkout> --write` (10 new models with their own sheet `steamKit_quiet`, new rows at the end of `kit.json`, and `ribSands` under its old name; without `--write` it only tells).
2. Patch `kit-quiet` in `docs/world-plan/finish/patches/`: the kit code, to keep it in step. No C#.
3. Import the ten and `ribSands`. The lands' places come from lands-6-8. Fronts look to -Y, metres, zero is the ground.

| Row | Piece | Size | Wants |
|---|---|---|---|
| L4186 | `cliffHamlet`: six shut houses on three shelves, steps between | 50 x 35, 21.5 high, zero in the middle | a cliff or steep slope behind (its back is bare rock); its foot is at y -14.5 and its steps begin at x -15, y -15.5, on level ground out to y -18. Cloudpiercer or Kunlun |
| L2754 | `wellGrotto`: a pool under the Well Into the Sky | 19.4 x 17.4, 9.6 high, zero in the middle | the needle's foot, back in the slope, mouth free. Cloudpiercer |
| L3372 | `bookPavilion`: a room behind a bookcase; part of the model, no code | 11.6 x 11 | level, front free. Kunlun or Azure |
| L1244 | `tamersFloor`: a wooden boar on a formation, four bowls of real fire | 9.4 x 9.4 | level. The Myriad Beast sect in Venom |
| L1992 | `matRing`: eight mats round a stone | 5.8 | its middle 7.1 m straight before the Frozen Sage's middle, turned the same way as he is: then a worn mat lies on the seat of the patch `seat-at-the-sage` (4.7 m). It wants free, level ground out to 10 m |
| L4327 | `mealLeft`, `swordByGrave`, `brokenCircle`: silent scenes | 3.2 x 2.4, 2.6 x 2.4, 8.6 | one a land, off the road |
| L2926 | `paleSlabs`: 62 of them make a crane, 122 x 101 m, read from the air | 6.5 x 1.5 | nearly level open ground. Places: `node crane.mjs <east> <north> <turn>` |
| L3369 | `bonesAtChess`: two skeletons at a board | 1.4 x 3 | **HELD.** In the kit, but place it only when the coordinator says so |
| L2228 | `ribSands`: long cracks and grey-green stains higher up the ribs | as before | import only, no land build |

On paper (a walker 0.6 m wide, steps of 0.4 m at most, against the collision boxes) one reaches every shelf of the hamlet, the room behind the books, all round the pool and the boar.

## Already there, or only to be placed

- F206, L2947 (the second way in at Willowmere), L4199.3 (the ancestral hall), L2474 (the junk's models; sailing is code): nothing to build.
- L2501: the Pearl Palace is in the kit and comes with the Isles' next build. I found no picture of it in the game yet.
- L2499: `pirateRock` and `pirateVillage` at 8410, 2826 S. Its people and words wait for the owner.
- L1974: `guideRopePost` with `ropeLength`.

## Stays open

- L1996.1, a cavern beneath a frozen lake: Blue Throat answers a part; the rest is a new cavern with a name.
- L2760, a floating rock: the owner has to approve it (L3787).

The models wait in main's `art/blender/out/fifth-wave` (this PC only, not in git).

## Four more rows lands-6-8 asked about

- L5443, rice steps: nothing to build. The plan line `"riceBanks": "mud"` does it, and Azure, Blackwind and Willowmere have it. A picture from the foot is missing.
- L5439, Gorgehead's mine: e2's pictures `under-soulValley-mine-4` to `-7-stand` show the rock lit where e1 was black. The player is still dark, but clear to see.
- L5604 (the same plaster marks on every wall) and L2071 (a hanging passage past a colonnade): nobody has them.
