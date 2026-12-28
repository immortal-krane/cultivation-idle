# The paper people walk, and the water in the Hall of Level Water goes down

For the expansion's session, for the Ghostlight Fens. One patch, 28 December 2026; `git apply --check` passes.

**The Paper Procession** (E286). A new kind of `drifts`, `paper`: forty flat people with a painted face and a lit lantern, made in code, no new body. They walk two and two along the shore, and rock from foot to foot. A `drifts` row may now say `during`: a task's id, and it is there only while that task is being done. So the shore stays empty on other nights, as the words say. During `paperProcession.walk` they walk 137 m along the marks; during `paperProcession.arrive` they go slowly up to the door, past the red rag.

**The Hall of Level Water** (E272). Until the sluices are open the water stands 28 cm higher, a hand under the gallery at 0.35 m. Afterwards it goes down by itself while one looks, and a strip of paper hangs at the gate pillar (`openBoards`). The lowest floors stay under water: they lie 3.4 m under the fen, and `waters` can add water and never take the land's own away.

**Order.** Apply, `ship-spots.mjs`, lay out the Fens again, build. The layout tool reads the game's code for its words, so it says "nobody reads `during`" and "nothing is called openBoards" only when the patch is half in.

**Checked.** Both lines of the walk are on dry ground from end to end in the last dry run of the Fens. **Not compiled, not seen.** Look at: do they face the way they walk, does the lantern hang in the hand, do they climb the bank at the start without floating, are forty lights cheap enough, does the extra water lie under the gallery and not over it, and can one still come in by boat.
