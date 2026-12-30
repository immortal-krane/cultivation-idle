# after-e5-shore-below: the Green Eye's ledge leads down to its own lake

By prep-code, 30 December, at the expansion's wish. **C# only: no land, no engine, nothing in the save, no new words.** It goes on after `after-e5-lent-work` and `after-e5-lent-play` (it changes that check too), and comes out alone.

**The fault:** at `venomJungle:greenEye.ledge` one stands 5.4 m above a lake 14 m off. A bench looks for water within 6 m and on the same level, found none, and the compass showed the bank below Saltvine.

**The mend:** before the compass shows a bank of the land, the way down is looked for: over ground and stairs a walker can take (40 degrees at the most), up to 20 m off, to the first dry spot that lies 2 m or more below them, with water a cast can reach and no more than 1.2 m under their feet.
- The compass then points there under the place's own name: "The Green Eye lies below you here.", and "You have come to The Green Eye." within 5.5 m. Both lines are the compass's own.
- At the shore the foot of the screen says "Fish here", as at any bank. It is the same bank of the land as before (`fish_venomJungle_2`): the same page, level, tool, time and yield, counted as one with it.
- The spot is forgotten once they are 40 m from it, leave the land or ask for other work.
- Work never begins up on the ledge.

**The compass needed a change:** for any mark it says "You have come to ..." and drops it within 25 m, unless the height differs by 8 m. A shore 14 m off would have been dropped at once. For this one mark the reach is 5.5 m and the height 2 m. All other marks are as before.

**The jetty and the pier:** a shore on their level, or less than 2 m below, is not looked at, so they are led as today. If water lies further down within 20 m and can be walked to, they would now be led there instead. Please look at both once.

**Files:** `LentWork.cs`, `Acts.cs` (one line), `Compass.cs`, `LastLandsTour.LentPlay.cs`.

**Proven:** compiled outside Unity on all 31 of `set-6.txt`: Core 37, game 427, editor 111, pack 427 files, no error. **Not played by me**, and no test covers it: that the way is found needs the built land.

**To play:** `-only lentplay -lent "venomJungle:greenEye.ledge|<its fishing button>" -shots`. The check now walks the way that was found, on foot, and fishes there. It says how many steps it is, what the compass shows, and stops with "m short" if the body cannot get down. Then the jetty and the pier again.

**Look at:** the time of the first press (the search is done once, in one frame); whether "Fish here" shows at the shore, or whether something of the place's own (`shore`, `wetLedge`) takes the key there.
