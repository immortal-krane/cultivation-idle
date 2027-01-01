# after-e8-quarter-rail: one can step on to the boardwalk of the Outer Quarter from the road's side

By lands-13-16, 1 January. For the next build of Blackwind Marsh. Only the plan and one way of the check: no code, no model, nothing of a save.

**What was wrong (E258, `moonPiles`).** The walk stopped at -2782.2/-3256.7. Read out of the land as built: whoever comes from the west walks between the railing of the boardwalk and the floor of the pavilion at -2781/-3239. At the end of the railing the two meet, and the gap is shut half a metre before the boards can be stepped on. The boardwalk itself is whole: it goes down to the ground at -2778/-3255 and up again. One can get into the quarter today, but only round the north side of that pavilion.

**The mend.** The one length with the railing that ends there (-2782.2/-3259.2) becomes `boardwalkOpen`, the same boards without rails. The plan has a word for it (`swap`, LandStands.cs). The check's short way over the boards is in `after-e8-two-walks.patch`.

**Worked out on the built land's own walls and floors** (`solids.mjs`, a body of 0.36 m): as built no way in from the west within 30 m round; without this railing 90 m, with 0.9 m room all along. **Not built, not seen.**

**Already in, without a build:** the way of the check in `play-places-hand.json` goes round the north now (118 m, 0.9 m room). So E258 can be walked in World-e8 as it is: write the plan anew (`node docs/world-plan/finish/play-places.mjs plan`) and run `--only moonPiles`.

**To look at after the build:** the report's line `the boardwalk: boardwalkOpen at -2782 E, -3259 N`, without "OFF THE WALK"; then `--only moonPiles` again.
