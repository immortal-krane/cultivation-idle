# after-e7-turn-in-time: in a house the view turns past a jamb before it is in their hair

**Written on 1 January, for the houses where the cultivator is not drawn on going in. Compiled: 0 errors. NOT PLAYED, AND NOT KNOWN TO MEND THEM. Play it before it goes on a list.**

- **The fault:** the cross tower in Red Dust (inside 2, 0.3 s), the divers' house (inside 1, 0.5 s) and thirteen loft houses in Willowmere (up to 0.7 s, by the coordinator's count; their log was not found by me).
- **One cause, read in the code:** the view has two ways out of a tight door. The stoop looks 0.4 s ahead. The turn to the side looked only at where they stand, so it began when the view was too near already, and at 160 degrees a second it needs a quarter of a second to come round.
- **The mend:** in a house the turn looks 0.4 s ahead too. That look stops short of a wall, or the view would turn for everyone who walks up to one.
- **What it cannot mend:** a wall flat behind them. The view turns 42 degrees at most, and with a wall at a body's width behind that gives about half a metre. More turn would take half a second and feel like a jolt. If the lofts are of this kind, the corner by the stove has to give way in the house itself.
- **Cost:** one more look for room at every picture while they walk in a house, and up to six more where it is tight. The first look cost 0.16 ms in one round. Measure it with `-lookcost`.
- **Files:** `Scripts/Game/FollowCamera.cs`. **Switch:** `-lateturn` gives today's view. No words, nothing in the save, no land built.
- **Play:** the rooms check on the cross tower, the divers' house and three loft houses, with and without `-lateturn`: the seconds must fall. Then walk up to a wall and along one in a wide room by hand: the view must not swing. If it does, or the seconds stay, leave it out.
