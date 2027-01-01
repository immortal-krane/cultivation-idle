# after-e9-diving

Compiled outside Unity on 1 January, 0 errors, all seven after-e9 patches of that night together (shaders are only read). Not seen in the game.

G21 (E007.r1 E186.r1 E257.1b E272.1b; CO10 and IS10 wait for it too). Swimming on a cavern's water was in the code already ("swim" with "inside").
New is going under. A swimmer goes down while the key that takes a flyer down is held (C), and comes up by themself when it is let go, quicker with Space. Nobody can drown.
While the camera is under, a dim green film lies on the picture (`-nofilm`). Nothing in the save, no words, no sound.

**It does nothing until a place's plan says so:** a row of "waters" needs `"swim": true, "dive": true`. No row has that today. To be set by whoever owns the layouts,
and tried in the cavern itself:
- E007 `roofsBelow` and E186: the water must stand over 1.15 m deep where one is to swim. Today it rises to 0.5 m at `roofsBelow`.
- E257, E272: the rooms below need a way in from the water and no wall across it.
- CO10 needs a sill in the cavern first, IS10 its rooms.

To look at: whether the sheet of water is seen from below, and whether the camera stays with them under it.
