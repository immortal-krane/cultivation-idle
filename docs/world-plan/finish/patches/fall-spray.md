# Spray at the foot of a fall (living-world, 29 December 2026)

`fall-spray.patch`, row L1383. New files only: `FallSpray.cs`, `LastLandsTour.FallSpray.cs`. No land build, no shader, nothing saved. Stands alone.

**Why none was seen:** it is not missing. The world's build sets its cards of spray at this fall; in the pictures `spray-near-*` one of them moves before the rock at the right. The others stand close against the fall, white before white, so only the hard line at the foot is seen.
**What it does:** for each card that stands there, one wider and thicker, a stride out over the pool, and drops that fly off the foot. At every fall that has such cards, within 85 m, at most 14 at once; drops within 34 m.
**Switch off:** `-nofallspray`. **Check:** `-only fallspray` (Foothills, 582.6 E, 680.9 N, at ten); it says the frame's time with and without.
**Look at:** `lastlands-fallspray-near` beside `-near-without`, and `-far` beside `-far-without`. Is the line at the foot soft now, and is it spray and not smoke? If too thick, make 0.78 in `FallSpray.Read` smaller.
**Proven:** compiles outside Unity, editor and pack, 0 errors, together with `people-1` to `people-8`. Not run or seen by anybody.
