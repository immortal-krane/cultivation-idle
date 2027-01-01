# after-e8-sage-in-his-tree: one can walk to the Root Sage, and he sits inside his tree

By lands-13-16, 1 January. For the next build of the Southern Wilds. Only the plan: no code, no words, no model, nothing of a save.

**What was wrong (E344), read out of the land as built:**

- The tree stands at 9497/-4647 on a levelled floor at 91.5 m. Cliffs lie round it: no way on foot was found within 160 m. (By flight one comes up.)
- The sage and all he has (edge, bark, root, cup) are 32 to 42 m away at the foot of that hill, about 60 to 64 m high, on ground of 27 to 76 degrees. He says he sits inside the tree, and the tree cannot be reached from him.
- The walk of the check stuck for another reason: its last piece is a straight line, and a banyan stands on it at 9575.2/-4594.6. Another trunk stands on its very end. That is the check's fault, not the land's.

**The mend.** The whole place moves 75 m east, to the foot of the hill, where the wood is almost level:

| | before | now |
| --- | --- | --- |
| the tree | 9497/-4647, 91.5 m | 9572/-4650, 61.3 m |
| levelled floor | radius 25, eased over 16 | 9580/-4646, radius 28, eased over 12 |
| the sage | on the slope | inside the tree, looking out of its opening, morning and evening |
| who sits with him | on the slope | 2.3 m before him, inside |
| the door of bark | on the slope | at the edge of the opening |
| root, cup and the marks of the later stories | on the slope | before the opening, 13 to 23 m from the middle |
| edge of the noise | on the slope | 28 m out, where one comes from |

**Worked out, not built and not seen:** the ground there is 58.7 to 64.7 m high, dry, with nothing built within 50 m. The tree's own walls: every spot is free, and a body of 0.4 m gets from the edge to the seat before the sage. From the road's side a way of 54 m with 0.9 m room leads to the floor.

**With it, in this order:**

1. `after-e8-two-walks.patch`: the check's ways to this place and to the Outer Quarter as they are after both builds. Take it only when both lands are built anew.
2. `node scripts/ship-map.mjs`: the mark on the map moves too, or a case of `mapMarks.test.ts` fails. The engine has to be built for it.
3. If `scripts/spots-layout.py` writes this land anew, this is lost and must be put in again.

**Usable today:** `play-places-hand.json` has a free way for the walk in World-e8 as it is (67 m, round the trunks). It proves only that one comes to the foot of the hill. **Do not close E344.play with it:** the tree cannot be reached there.

**To look at after the build:** the tree from the edge of the noise by day; the sage inside, no root through him or through who sits before him; the sides of the floor toward the hill in the west; `--only rootSagesTree`.

**Not run:** the unit tests that read the plans, and `ship-map.mjs`.
