# Five checks that did not exist (D1, by prep-6-8, 25 December)

**None has run in the game yet.** `closed-in-the-middle` is number 39 and `every-lair` number 40 in `../REVIEW-D1.md`, both cleared. `one-journey`,
`two-hours` and `shadow-cost` are cut on 1 to 40, go on in any order after them, and compile there outside Unity, alone and all three together. They change no play, no save shape and no words on the screen, and cost nothing in play: they wake only with `-savecheck`.
All run on throwaway saves they make themselves. Unity makes the `.meta` files of the three new scripts at its next opening.

| Patch | What it proves | How to run, from the repo root | Time (guess) | Rows |
| --- | --- | --- | --- | --- |
| `closed-in-the-middle` | The game closed in the middle of a terror's fight: where they stand, their wound, the terror whole again, no reward for half a fight; then won and closed at once: killed, counted and paid once, gone for good | `python unity/out/handover/keep/keep-check.py` (Greymane), `--lairs all` | 5 min a lair | L1193 |
| the same | Closed in a land walked into, opened again: same land, same spot, cultivation still counted at home | `keep-check.py --lands willowmere,redDust,frostpeak,thousandIsles`, or `--lands all` | 2 min a land | L1256 |
| `one-journey` | All 16 lands by the map in one go and home: standing free, ground solid, people and places in, price paid once, nothing thrown; and every wait in seconds, from the start of the program too | `python unity/out/handover/journey/journey-check.py -shots` | 10 to 15 min | L3898, L1257, loading times |
| `two-hours` | Round after round through all lands for two hours: does the game hold more memory or draw slower | `python unity/out/handover/journey/long-check.py`, in quiet | 2 h | L4461 |
| `every-lair` | Greymane's den and perch checks at the other fifteen lairs | `python unity/out/handover/hunts/lairs-check.py`, or `--lairs <land> --only den` | 10 min a lair | L1181, L1187, L1189, L1190 |
| `shadow-cost` | Milliseconds the shadows cost in each still view, with and without by turns | the usual views run with `-shadowcost` added, in quiet | 10 s more a view | L4479 |

- `every-lair` takes its saves from `lair-save.cjs`, which comes with `closed-in-the-middle`: put that one on first (the code compiles without it).
- All but `every-lair` and `shadow-cost` add one line to `SaveCheck.cs`, each at a place of its own.
- With `quiet.py run <script>` they behave like the other checks beside the owner's game.

## Proved without the game

On the packed engine alone, all 16 terrors: a fight saved in the middle and opened again finds the terror whole; the kill is counted once
and paid once; opened after that, the terror is gone. All 16 array prices agree with what is taken.

## What to know when reading the results

- Half a fight is **not** kept: the terror is whole again after a restart. That is what the engine does today; the check only holds it to that.
- `two-hours` fails when the middle land holds over 100 MB more for each hour between its second stay and its last, or draws 1.2 times slower. One land that has grown by over 200 MB is a LOOK with its name. Stays under 24 minutes apart are not compared; if too few lands get a third stay, give it `-minutes 160`.
- `two-hours` goes into caves, not into houses, fights or talk. `one-journey` sets no limit to a wait: it only measures.
- A line LOOK means the check could not bring the thing about. It is not a pass.
