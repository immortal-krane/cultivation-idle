# Loads that travel

**Rows:** E058.r1, E308.1e, E327.1 (partly), E278.1 (partly).

**Files:** new `Game/School.Carts.cs` (and its `.meta`); one line, `Carts();`, in `School.Update`. Checked with `git apply --check` with and without
`shown-things-at-places.patch`. There is no line in `School.Rest`: the loads hang under School and clear themselves when the land changes, so
the other patch's line there is left alone.

**What is out, and when**

| Load | While in hand | Where it goes |
| --- | --- | --- |
| Wagon and ox (water buffalo) | `redDust:ironAbacusHall.escort` | From the yard round the task's places, then the lane and the Frostpeak road to Mapleford |
| Sledge with a stone | `kunlun:townRamstone.sledge` | The eight points on the sea road |
| Handcart with sacks | `fallenBattlefield:letterCart.road` | The task's four stones, at whichever stop the cart is |
| The built barrow | `ghostlightFens:barrowThatFloats.line` | Two metres to and fro on its anchor line, at its first mooring |

A cart goes at 1.3 m a second, waits when you are more than 12 m behind it, and stays where it arrives (or is left) until you are 150 m off.

**Not solved**
- E327.1: the letter cart does not travel between its four stops (they are hundreds of metres apart and no task walks that way). The delivery
  requests are untouched. The task's stones lie within about 25 m, so this is a short round, and the built letter cart still stands at the stop.
- E278.1: the barrow drifts a little and is seen to; it is not ridden or steered. The steering is a page, and the barrow with its door and
  cavern cannot be carried between moorings (`Editor/LandDrift.cs`).
- E308.1e: the sledge starts 44 m past the last mark of the task, so it is seen from there and goes down when you walk with it. It is not
  ridden, and there is no cart going down besides it.

**Switch off:** start with `-nocarts`.

**To look at (nothing here has been compiled or seen):**
- Carts have no collider, and go straight between points: watch for walls, houses, trees and water on the escort's way, above all round the hall.
- The ox: its size, its place before the wagon, and whether it walks. Without the body the wagon goes alone.
- Wheels do not turn.
- The sledge on the sea road's slope: it stays level.
- The barrow: that the object is found by its name, that it stops when you step on it, and that its rudder and grass marks can still be reached.
