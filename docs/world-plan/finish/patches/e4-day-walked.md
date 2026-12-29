# One day of one person, followed on foot

A check only: `LastLandsTour.DayWalked.cs`. **Nothing in the game changes.** Compiled outside Unity, 0 errors; **not run in the game**. It stands alone.

`followed` (`e3-more-checks`) sets the clock hour by hour and puts everybody where that hour has them, so the ways between were never seen. Here the clock runs by itself, from half past four until the person is home at night, and nobody is put anywhere. The check follows some metres behind a worker of the Foothills who has a door, a day's work and a walk to it: out at the door, to work, off to eat or to a neighbour if they go, back, in at the door.

It fails when they come out or go in elsewhere than at their own door, leap in sight, are not drawn while they walk, or are not home at the end.

**To play:** `-only daywalked -shots`, on any save, up to fifteen minutes. The pictures `lastlands-daywalked-01` on show the day in order; the `LOOK` line gives the hours.
