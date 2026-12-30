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
The last leg of a `lair-` walk is a straight line from the road to the lair, and the roads are from lists older than World-e4: a FAIL there says where to look, not that
a player is stopped (read for World-e4 in [lair-tree-and-throne.md](../faults/lair-tree-and-throne.md); the mend to apply is `lair-tree-and-throne-2.patch`). To prove a lair can be come to: `-savecheck sites -only terror_ -from 20`.
The times are reckoned, not measured.

# Checks for the owner's walk, for World-e5 (29 December 2026)

`walk-checks.patch`: two new parts of `LastLandsTour`, in two new files. Check code only. Compiled outside Unity against the game's own files (0 errors); never played.

| Run | About | What it proves |
| --- | --- | --- |
| `-savecheck lastlands -only threeshops -shots`, on the save of `doors-check.py --save` | 4 min | one thing bought in each of three different shops of Cloudrest: another sort each time, the purse falls by the price, one more is held |
| `-savecheck lastlands -only sidecaves -shots`, on a save that has been in Willowmere and Ember | 5 min | the cave behind the great fall, the cellar of the silent mill and the cold furnace are walked into and out of; floor, echo, frame times. `-savecheck under` leaves these three out |

The routes `walk-…` (`../routes/walk-e4.txt`) come from the same `make-routes.mjs`: `WALK=1 node make-routes.mjs <folder>` writes only them. What each is for: `../../ledger/STOPS-A-8.md`.

# The room lamps and the Sage's seat, mended, for World-e5 (29 December 2026)

`new-lights.patch`: changes `LastLandsTour.NewLights.cs` only. Check code: both failures in World-e4 were the check's, not the game's. Compiled
outside Unity against the game's own files (player settings, 0 errors); not played yet.

| Run | What was wrong | Now |
| --- | --- | --- |
| `-only sageseat -shots` | S was tapped for a tenth of a second; one is free after walking 1.1 m away. The use key does nothing at a seat, on purpose | S is held until they are free, 5 s at most, and the distance is said |
| `-only roomlamps -shots` | a door's place was read in its building's own frame, so they stood at the middle of the world, where no such room could come in; the Coast and the Jungle had no door "near" for the same reason | the door's place in the world; houses and halls by turns, up to four kinds a land; a land where none could be looked at FAILS by name |

The towers on a city wall cannot be entered: their deck is over the wall and nothing climbs to it (the builder says so of each, `cutOff`). They are left out and counted.
With `-lampsbywalls` the lamps must FAIL, with `-nosageseat` there is no seat, as before.

# The pages of things in houses, mended, for World-e5 (29 December 2026)

`rooms-journey.patch`: changes `RoomTour.cs` only (`-savecheck rooms -pages`). Check code. Compiled outside Unity against the game's own files (player settings,
0 errors); not played yet.

"E opens no page" in every house of World-e4 was the check's fault. The tour set them down in Red Dust and in the Ember Wastes, but in the save they were still in the
Azure Foothills. In a land they have not travelled to a thing answers only "You have not made the journey to ...", on purpose. Asked of World-e4's own engine with the
two saves of those runs (`rooms-cells`, `rooms-punishment`): before the journey 16 of 16 things gave those words and no page, after it 16 of 16 gave a page, the
rules, the bench and the cell of both houses among them.

Now the tour makes the journey by array first, waits for the line of the thing itself before it presses, says when somebody of the house has the key there (LOOK), and
a FAIL gives the words that came in place of a page. The array costs spirit stones: a poor account gets a LOOK with the reason.

`pages-despite-camera.patch` (29 December, goes on after `rooms-journey` or without it): `-savecheck rooms -pages` left out the things of every house in which anything
else was wrong. So in World-e4 no thing was tried in nine houses of Red Dust, the house of punishment (2533 E, -1064 N) among them: the camera had failed there.
Now a fault of the view no longer leaves them out. A house where they were stopped on the way in still does. `RoomTour.cs` only; compiled, not played.
