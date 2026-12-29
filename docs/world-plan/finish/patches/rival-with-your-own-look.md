# Rival with your own look (row E117.r1)

**HELD: do not put it in yet.** Nothing in the engine asks for the look "self". The mirror hall would have to be fought by hand first, and that is a question for the owner (E117.r1).

**Not switched on by this patch alone.** A bout whose look is `self` wears the player's own figure, clothes, blade and scabbard. Nothing
sends that look yet. The mirror hall's rungs (`soulValley:lampMirror.floor`) have no look at all, so today its bouts are read on a page:
there is no figure there, neither a stranger's nor yours.

Still to do, engine side (not written):
- `src/data/steamWorks.ts`: `Rung.look` also takes `'self'`.
- `src/steam/spots/more/soulValleySect.ts`: `look: 'self'` on the eight rungs of the mirror floor, then make the shipped works file again.
- Owner's call first: this turns those eight bouts from page bouts into bouts fought by hand.
- Run the tests that play that ladder; a press now answers with a bout, not a result.

- Files: `unity/AscendantDaoSteam/Assets/Scripts/Game/FriendlyBout.cs`. Other bouts are as before.
- Off: `-noownrival` (an outer disciple stands in).
- Look at (once switched on): the rival is you, sword sheathed at its hip, draws and fights, stands on the ground; your own figure and
  sword are untouched during and after; both the man's and the woman's figure.
- Neither compiled nor seen.
