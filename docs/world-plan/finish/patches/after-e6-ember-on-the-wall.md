# Ember: the scorpions of Emberhook sit on the walls (after-e6-ember-on-the-wall)

For World-e7, **only together with a new build of the Ember Wastes** (31 December, ex-lands-2). It goes on after all of `set-7.txt`; it goes on the tip without set 7 too. It also changes one line of the game, in `School.Beasts.cs`.

**What was wrong** (E386.r1): five small scorpions lay on the open street by night, though everybody there says they sit on the walls. The plan said `lies`. The game knows `clings` and turns such a beast upright against a wall, but it always put it down on the ground: no place had used it yet.

| | Was | Now |
|---|---|---|
| two near the lamp with green glass | on the ground, 6104.64/-1693.72 | on the wall beside the lamp, 1.6 and 2.05 m up |
| three by the baskets | on the ground, 6083.36/-1712.47 | on the wall of the house behind the baskets, 1.6 to 2.1 m up |
| `Floor` in `School.Beasts.cs` | `clings` came down on the ground | `clings` with an `up` is so far over the foot of the wall |

They sit on the plaster, between the posts and the windows, measured on the drawn house and not only on its box. No words, no save, no new model.

**Left as it is: the Pill Terraces (E362.r1).** They rise about 5 m over 90 m. Higher steps would lift the ground under the houses and ways that stand on it, and that could not be shown to be harmless in time.

**Proven, on a copy with all of set 7:** the new `src/steam/checks/emberWalls.test.ts`, 6 of 6; the tests that read the plans, 25 files with one worker, all passed (both patches on); `ways-clear.mjs emberWastes`: 15 ways with a name and 14 without, 0 wrong.

**Not proven:** the changed line is **not compiled**, and nothing has been built or seen. If the build moves one of the two houses, the test says so only when its two walls are measured again.

**To look at after the build:** Emberhook between 19 and 5 o'clock, the wall at 6101.8/-1694 from the east and the wall at 6083/-1708.8 from the south: heads up, bellies to the wall, neither in it nor before it.
