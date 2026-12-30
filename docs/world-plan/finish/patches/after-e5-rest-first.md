# after-e5-rest-first: two checks once more, after their second play in World-e5

Files: `LastLandsTour.HuntPlayed.cs`, `LastLandsTour.WatchDrum.cs`. **Goes after `after-e5-four-checks`, which it needs.** Checks only: nothing a player meets changes, so there is no switch.

**`huntplayed`.** Set down on the hunting ground with next to no vitality, they were driven off again and stood at the arrival, where no ground is awake: 300 s for nothing. Now they rest a minute at the arrival first, and if driven off all the same they rest and go back. It says how often. What it says when nobody was fought:
- FAIL, if nothing drove them off and yet no ground wakes, or nothing lives on it: that would be the game's fault.
- LOOK, "NOT TRIED", if only shy ones came or they were driven off each time. That proves nothing either way.

**`watchdrum`.** 4.3 s at 14 m a second, where 2 to 4 is asked. The limit stays. The check moves the walker by the length of one frame, and the drum measures that step by the length of the next. After one slow frame the walker looks several times as fast as they are, so the drum comes early. A player's own step and its measure lie in the same frame, so they should not meet this. Now every frame of the approach is a sixtieth of a second. That this is the cause is reckoned, not proved: if 14 m a second still says over 4 s, the drum's own reckoning is to be looked at.

**To play:** `-only huntplayed` (throwaway; some 2 minutes longer), `-only watchdrum`: about 3 s at each speed. With `-nodrumlead` it must still say FAIL.

Not compiled and not run by me.
