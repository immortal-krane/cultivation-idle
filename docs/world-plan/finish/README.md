# The finish list of the world expansion

The owner's assignment of 28 December 2026: finish every approved outstanding thing in all 472 entries and all 16 lands, and prove it. The file itself (`Ascendant-Dao-Unity-Finish-Expansion-Claude.md`) and the audit beside it stay in the main project's root and out of git. What was asked in December stands word for word in `../improve/ASKED.md`.

**Every single ask has a row in `rows/`.** `improve/CHECKLIST.md` is made by a script and stays as it is: it says what was built. This list says what is proven.

| Rows | What |
| --- | --- |
| `E005.2` | the second sentence of entry 5; a sentence that asks for several things is `split` into E005.2a, b, c |
| `E005.o1` | something an earlier session left out "on purpose" |
| `E005.r1` | something the records call left to do |
| `E005.play` | the whole place played in the packed game |
| `S1245` | a line of the shared requirements (its line in ASKED.md) |
| `W07` | the wider plan and the audit's own findings |

`node docs/world-plan/finish/ledger.mjs` lists its commands: `show E005` gives the words, the record and the rows of one entry.

**States.** `open` nobody has judged it. `context` it asks for nothing (say why in `note`). `same` another row covers it (`ref`). `missing`, `partial`, `unverified`, with the next step in `next`. `ready` built and proven as far as is possible without the packed game (`evidence`), with what still proves it in `next`. `held` the owner said no or not yet, or must decide (`decision` names where). `done` only with `build` (which pack), `evidence` and `seen` (played by a check, picture at full size, heard by the owner).

**Later.** A row with `later` keeps its state and its evidence, but it is put off until after the finish: `count` shows it apart, and `later` lists them. Since 29 December: "sounds, after the expansion", by the owner's word that all sounds are made after the overhaul and the expansion. It stands only on rows where nothing but a new sound or somebody's ear is left. Where something else is open too, the row is not put off, and its `next` says which half does not wait.

## Rules

1. Look before you judge: the task data, the engine, the C#, and the newest report. A line in the code proves nothing seen; a passed neighbour proves nothing about this one.
2. Main's packs (F2, F3, G1) prove nothing about the expansion.
3. **"On purpose" is a session's decision, not the owner's.** For each `o` row: does it take away something the entry asked for? If the owner said it, `held` with the place. If it protects something the owner asked to protect (no chores, the budget of rewards, no unapproved asset, no main story), say which and how the ask is met another way. If it leaves an ask unmet and could be met without harm, it is `missing`: build it. If it is a real choice about design or economy, `held`, `decision=owner to choose`, with one plain question and a recommendation in `next`.
4. Never in return: endless rewards, a second currency of chores, things that wear out only to be repaired, new people or creature bodies, 2D art, Meshy, the main story, a new save shape without its migration.
5. New words the player reads wait for the owner. Collect them in `WORDS.md` here; put them behind the gate that is there.
6. One writer for each file in `rows/`. Commit it by name. `check` must say "no faults" first.
7. Read `Reference/Mistakes.md` in the main checkout first, and put its path in every helper's brief.
