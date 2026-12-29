# More checks for World-e3 (29 December 2026)

`e3-more-checks.patch`: six new parts of `LastLandsTour` and four switches for the road check. Check code only: nothing the player meets
changes. Compiled outside Unity against the game's own files (player and editor settings, 0 errors); never played.
Put in with `git apply --ignore-whitespace e3-more-checks.patch`.

| Run | About | What it proves |
| --- | --- | --- |
| `-savecheck lastlands -only beastsheet -shots` | 6 min | every kind of beast alone in a picture beside the cultivator, its height over the ground |
| `-only ferryride` | 3 min | one boat out and back, four pictures as it leaves |
| `-only mountways` | 5 min | called over a bridge, ridden back over it, at a mine's mouth, on a slope, prints in snow |
| `-only bodyways` | 2 min | turning on the spot and at a run, standing across and up a slope, along a steep bank |
| `-only swordways` | 4 min | coming down on sand, snow, marsh and stone, a turn along a cliff, slowing over the city |
| `-only followed` | 8 min | seven kinds of work watched for five seconds each, one person's whole day, a town left at ten and met again at eight |
| `-savecheck road -route ../routes/routes.txt -only <name>` with `-every 40` (a picture each 40 m), `-hour 20`, `-oneway`, `-afoot` | by length | a walk along the real roads, where it gets stuck, the minutes |

Routes in `../routes/routes.txt` (made by `make-routes.mjs` from the builder's own lists; make them again if a land's roads change):
`sect`, `marsh`, `causeway`, `longStair`, 21 `road-<land>-<land>` (250 minutes one way at a run: spread them over spare time),
16 `lair-<land>` (under 2 minutes each). The lairs of the Coast and the Isles end in water: there "stuck" is no fault.
The times are reckoned, not measured.
