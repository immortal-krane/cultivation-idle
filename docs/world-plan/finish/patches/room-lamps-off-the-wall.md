# Lamps in a room burn no white patch on its wall

`DayLight.cs`, `RoomPlan.cs`. Rows L5580, L4456, and L1416 (code half). Client only: no land build, nothing in the save, no words.

**Why.** The white patches at dusk on Cloudrest's corner tower, the seaward gate and the Mother Tree do not come from the lanterns at the doors: those were mended before, and the pictures of the Cloud and Fens houses are right. They come from the lamps inside. Such a lamp hangs a hand's breadth from the wall at strength 4.5, so the wall beside it gets many times what the paper round the flame does.

**What is new.** A room's lamp is treated as a door lantern is: its light stands up to a metre out from the wall, and gives no more than the wall can take. Two lamps are looked at in one call and each only once, so a room with many lamps costs nothing noticeable. Caves are left as they are: their lamps are placed by hand.

**Switch.** `-lampsbywalls` plays as before.

**Check.** `-savecheck lastlands -only roomlamps -shots` (in `e4-checks.patch`), about 6 minutes. With `-lampsbywalls` it must fail.

**Look at.** The three places above at 20:00, before and after: the white patch is gone, and no room has become dark.

**Not solved.** The lamps cast no shadows, so their light still comes through a thin wall, weaker than before. L1416 stays open until the kit half is in.

**State.** Compiled outside Unity on f3fc6fe3, alongside the other patches for World-e4. Not seen in the game.
