# The beast that knows it is followed: stones no longer hide a tiger

`Scripts/Game/CleverBeast.cs`, `Wilds.cs` (one optional word), `LastLandsTour.CleverBeast.cs`. Compiled outside Unity with 0 errors, **not run in the game**. No land build, nothing saved, no words. Off switch as before: `-noclever`.

**The fault.** In World-e2 (`e2/last-clever`) it tried ten stretches of four roads and refused every spot: "no spot off it from where it could watch". So no player there meets it. The pictures show open grass beside the road.

**Likely cause, not proven.** The test for a clear view counts everything of the wilds with a trunk or a body, knee-high stones too. In that jungle stones lie everywhere.

**What it does.** For the view, only what stands 1.2 m high or more counts. After the spots at 20 to 30 m it tries some at 15 to 19 m. If a stretch still will not do, the log says how many spots failed for which reason.

**The check had a fault of mine:** a comment swallowed the line behind it, so it went on without a beast and wrote seven FAIL lines. Now it stops at the first.

**Look at.** `last-clever` again. If it still fails, the `[Clever beast]` lines say why.
