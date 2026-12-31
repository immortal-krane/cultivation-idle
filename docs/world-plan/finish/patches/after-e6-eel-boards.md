# The Eel Lantern Market has boards at every stop, and its people stand on them

**Fault (World-e6, `unity/out/e6/eel-stops/eel-stakes-a` to `-d`):** the market lies at Eelgrass, off the Stake Field, behind Reedmoor Landing and below the Dry Boot, three days each. Its boards are built at Eelgrass only. At the other three stops there are the boats and lamps, and all 22 people stand on the bed, 0.4 to 2.4 m under water. In `eel-stakes-c.png` they can be seen faintly under the water between the two rows. A cultivator meets this on nine days of twelve.

**Mend, in code only; no land built:** the game lays the boards itself at those three stops.
- A lane 53 m long between the two rows of boats, a hand's breadth under their decks, so one steps from it onto any boat; a passage through the far row (the traveller stands there), a board beside the last boat, and boards behind the row for two of the green lamps. A plank is short where a boat's oar goes down through it.
- A gangway at each stop: 17.5 m at the stakes, to where one wades knee-deep, then 25 m of wading to dry land; 7 m to the shore at the landing; 3.5 m at the Dry Boot.
- Whoever and whatever belongs to the market (people, walkers, marks, things) has its floor at the height of the boards. Nobody has an `up` of their own; one line in `School.Level` does it for all of them, and only while the boards are laid.
- Whoever is brought there is set down on the end of the lane, looking along it.
- The boards are taken up when the market moves on, but not from under somebody who still stands on them.

**Files:** new `School.Decks.cs` and `LastLandsTour.EelBoards.cs` (each with its `.meta`); two lines in `School.cs` (`Update`, `Level`), two in `School.Roams.cs` (`Roams`, `WaysInto`). `Level` and `Roams` are changed by no other patch of the set. No save, no words, no reward, no price, no plan, no land. Goes on after all of `set-7.txt`.

**Switch:** `-noboards`: as before.

**If a land is built later** with boards of its own at these stops, take this out, or there will be two on top of each other.

## How to look at each stop

The stop hangs on the cultivator's days (`worldSec / 1440`, whole days), three days each, over and over: days 0-2 stakes, 3-5 eelgrass, 6-8 landing, 9-11 boot, 12-14 stakes again. An account is moved on when it is opened, by the time since it was saved: 2.5 days for an hour, 60 at most. The fresh test account opens on day 60, which is the stakes again, so it only ever showed those.

So there is a switch to look with: **`-eelstop stakes`, `landing`, `boot` or `eelgrass`** puts the market there on any day, with any account. Only the game is told, not the engine: what the newswoman says of the next stop then belongs to the account's own day. Nothing of it is saved.

1. **The check, all three stops in one run, any account that may enter the Marsh:** `-savecheck lastlands -only eelboards`. At each stop: one is set down on the boards; everybody who is out at 21 h stands 0.2 to 0.8 m over the water; somebody answers the key; one walks down the gangway and up again. Pictures `eel-<stop>-lane`, `-speaks`, `-gangway`. With `-noboards` it must fail at every stop: please run that once too.
2. **The twelve pictures of `eel-stops` again**, the same list, once for each stop with `-eelstop <stop>`.

To look at in them: the planks lie under the bows and not through them; the oars of the far row come down through the gaps in the edge (if one goes through a plank instead, only the picture is wrong, say so and I turn the gap to the other side); nobody stands inside a boat's roof; the boards are not much brighter than the boats at night. And at `eelgrass` everything is as it was.

**Put right on 31 December:** all seven with a name, not only the judge and the man in the last boat, come together one night in four (`comes: { oneIn: 4, with: 'judge' }`). On the other three nights the market has its crowd of 15 and nobody to speak to; that is how the place was written, and this patch changes nothing in it. Their nights from day 57: 57, 62, 67, 68, 73, 78, 82, 85, 88, 95, 98, 101, 104, 111, 114, 117, 123, 124, 129, 134, 139, 140, 145, 150, 155, 156, 160, 167, 170.

**`after-e6-eel-boards-check.patch`** (one file, the check alone; the game is the same with or without it): the first check failed with "nobody with a name to speak to" because its accounts opened on days 60, 159 and 120, none of them one of these nights. Now it has the seven come on any night to see where they stand, and asks for an answer to the key only on one of their nights; otherwise it says LOOK. To see that too, take a copy of `unity/out/e4/sittings/redDust` (opens on day 150, with 18 minutes of that day left).

## What was tried, and what was not

- `node docs/world-plan/finish/eel-boards.mjs` reads the numbers out of the C# (or this patch) and measures them against the plan, the bed, the water, the boats and the buildings: at all three stops the 22 people and all their ways are on boards or decks, all marks and things too, nothing stands in the boards or the gangways, and dry land is reached by wading. With the passage taken out and a gangway turned it says WRONG.
- Applies after `set-7.txt` as it stood at `dc73a22e9` (16 patches).
- **Not compiled and not played**, as the rule for this PC has it. What it costs a frame is not measured either. By the code: one comparison a frame, and one piece of about 14,000 corners made once when one comes within 260 m.
