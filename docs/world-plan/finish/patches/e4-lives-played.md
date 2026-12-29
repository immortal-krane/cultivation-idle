# A hunt, a storm, one death and the next life, played through; and the mount beside a fight

Checks only: `LastLandsTour.HuntPlayed.cs`, `LastLandsTour.LifeWheel.cs`, `LastLandsTour.MountStands.cs`, and `unity/tools/test-lives.cjs`, which makes the cultivators. **Nothing in the game changes.** Compiled outside Unity, 0 errors; **not run in the game**. It does not need `e3-more-checks`.

**Only ever on a throwaway cultivator.** Every one of these asks for `THROWAWAY.txt` in the folder of `-account`, which only the tool writes, and does nothing without it (the first half of `mountstands` ends no life and runs on any save).

First the cultivators, about five minutes, into a new folder:

```
node unity/tools/test-lives.cjs unity/AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js unity/out/lives shared/fixtures/late-game-two-lives.json
```

Then one start of the game for each line, `-savecheck lastlands -shots -account unity/out/lives/<account> -only <check>`. Copy an account before a second run: a run changes it.

| Check | Account | Rows | What it does |
| --- | --- | --- | --- |
| `huntplayed` | hunter | L3452 L3453 L3459 L3460 | struck in the middle of a step aside; the great blow as a beast draws back; a kill, in four pictures and its words; brought down by a king, carried back, and hunting again |
| `huntplaces` | hunter | L3457 L3458 L3545 | looks for a bridge, a stair and the thickest wood in or beside the grounds of the Foothills and Willowmere, sets one of the ground's beasts there and fights: who is seen, what stands before the eye, whether it finds a way |
| `huntnight` | hunter | L3446 L3447 | a crab, an ancient tusker and a pale bride close by, at ten in the morning and eleven at night |
| `mountstands` | hunter | L3593 L3595 | beside a fight; and left waiting where nobody's way goes by |
| `storm` | storm-stands, storm-breaks | L3411 | heaven's lightning at Core Formation, stood through and not |
| `lifeend` | oldage | L3413 | years spent: what is said, and what can still be pressed |
| `nextlife` | next | L3413 | the same cultivator after the website's wheel, to be born here |

**Two of these will fail, and rightly** (tried with the game's own engine outside it; the game's code was read for the rest):

- `lifeend`: the end of a life is one line that passes at the top of the screen. After it no page says that the life is over or where the next begins, and by one press the dead go on cultivating.
- `nextlife`: whoever has stepped on the wheel at the website and opens Steam before being born there gets no birth here. The engine calls itself ready with nobody in it.

A mend needs words for the player, so it is not in here.

Whether a fight is a good one is for whoever judges the pictures. A `LOOK` line says what was not to be had (no bridge near a ground, for one); that is no pass.
