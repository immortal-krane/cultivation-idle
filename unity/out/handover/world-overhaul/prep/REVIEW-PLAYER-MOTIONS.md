# Review: the player's motions (`0bd1d2eb`)

By `cleanup-1-4`, 2026-12-23. By reading, by measuring the two players' files, and by trying the patches on copies. Nothing compiled, built or seen by me.

**Verdict: all three cleared by reading, as mended in `b48c9588`.** Both mends below were read again and are right. The author also asks that the body truly sinks (4 m/s), which settles the case of one caught between two rocks. All seven orders tried on copies go on. Still open: how it looks in the game.

## The two mends, both done
**1. Running down a steep hill, they "fall" about twice a second** (`2-idle-jobs`, `Walker.cs`). The README says to try this by hand; the numbers say it will happen.
- Downhill the ground drops away faster than the 2 m/s a grounded body is pressed down with, so they leave it for a moment, again and again. When they meet it they fall at 2 x (6.2 x slope) - 2 m/s. That passes 8 from a slope of about **39 degrees**: 10.4 at 45, 12.8 at 50. The slope limit of 40 holds them only uphill.
- So `JumpAir` blends in for about 0.1 s in every 0.4 s, though they are at most 0.4 m (45 degrees) or 0.7 m (50) over the ground.
- *Way out:* begin a fall only if, besides `fallSpeed < Falling`, a ray finds nothing solid within 0.9 m under the feet. Keep it in a field until they are grounded, and let the landing ask that field, not the speed. One ray, and only while they drop that fast. A fall then starts to show from drops of some 2.5 m, not 1.6: say so in the README.
- It also helps where a body hangs between two rocks and never counts as grounded: today `fallSpeed` grows without end there, and they would flail for ever.

**2. `3-check` and `living-world/2-fireflies-butterflies` cannot both go on**, in either order: both add a line at the same place in `SaveCheck.cs`. `check.py` does not try the two.
- *Way out:* put the `gaits` line after the one for `frames`. Tried on copies: then all go on, with fireflies and birds before or after, the sounds, home, and the border first or last.

## What was asked
1. **`Figure.cs`, `Busy` false on the way back: holds.** I followed every use of `Busy`, `TargetClip` and `Once` in the game. A blow ends (`Done`) when its clip does, as before. The next cut, burst, art, dodge, flinch and sheathing each take over cleanly, and the way back never starts while they walk or work. The blink's stop of fights 1 ends with it.
2. **`SwordFlight.Bend`: right by the numbers.** The model faces the way the code takes for forward, so the knees bend forward and the arms go outward, not into the body. The knee comes to some 50 degrees, inside the check's 25 to 80. `Idle` moves the hips in every frame, so the sinking does not add up. How it looks: only a picture can say.
3. **The falling limit: mend 1.**

## Also looked at, no fault
- **`GroundBoots`** was made for the old run. Measured on both bodies: the new run meets the ground at the same height within 3 cm, and hops as high as the old one (soles up to 0.25 m, before 0.24).
- **Crafts that play `Walk` without a speed** (the last steps to a spot, the smith's step) move them at 2.4 and 2.2 m/s. The new walk suits that better than the old.
- **The fall in the check, with `-shots`:** its strip ended too near the end of the landing's clip; it is now 0.5 s, and that is enough.

## Order
After the fights: without fights 1, patch 2 does not go on. To take the fights out, take these out first. The border (`2-soft-edge`) may go on before or after.
