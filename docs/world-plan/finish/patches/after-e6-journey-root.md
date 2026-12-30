# after-e6-journey-root: the sect journey no longer fails by a roll of the root

- **What:** `journeys.test.ts`, "C. a sect, 20 steps", makes a cultivator with a random root. With a Heavenly Root (weight 2 of 100) the sect lets them in as Inner Disciple, as `entranceRank` in `src/data/sects.ts` says, and four steps of the test expect less. The game is right. The journey now holds a Human Root.
- **Proof** (30 December): with the root held at each of the six grades only `heavenly` fails; the others pass.
- **Files:** that one test. No switch, nothing to look at in the game, no words, nothing in the save.
- **Belongs** in any set after World-e6. It is not needed for the pack.
