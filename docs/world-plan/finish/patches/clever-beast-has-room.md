# The beast that knows it is followed: room for it at last

For World-e4. One number in `Scripts/Game/CleverBeast.cs`. Off switch as before: `-noclever`. Compiled outside Unity on 29 December (0 errors), **not run in the game**. No land build, nothing saved, no words.

**The fault, my own.** `Beings.Room` tries a capsule whose lowest ball sits 0.65 m above the ground. The beast asked with a radius of 0.8 m, so the capsule always reached into the soil, and "no room" was the answer everywhere. In World-e3 (`last-clever`) all twelve stretches of four roads were refused, and not one of 1,440 spots got past this test. The stones that the last patch blamed were never reached.

**The mend.** 0.5 m, as the beast uses when it walks. Trees and stones within a metre still count against a spot.

**Look at.** `last-clever` again. The tests behind this one have never been reached in the game; if none of its spots has a clear view, the `[Clever beast]` lines will say so.
