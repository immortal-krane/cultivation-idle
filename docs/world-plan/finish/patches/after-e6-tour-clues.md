# after-e6-tour-clues: the tour of the places guesses by the clue, and uses what it kept

**Written on 30 December (asked for by ex-lands-3, found by ex-lands-2). NOT COMPILED, NOT PLAYED.** A check only: nothing a player sees changes. Not worth a pack of its own.

- **Guesses:** with `-answers <file>` the tour reads the clue on the page and presses the choice it means, as a player would. Without the file, or where no clue stands, it tries by chance as before. If the clue's choice is refused, that is a FAIL, for then the page misleads a player. The end line says how many presses were "by the clue".
- **Kept things:** with `-play` the button "Show what you kept" / "Use what you kept" is pressed wherever it is offered, once. That it is asked for again afterwards is a FAIL. The Tide-Lock Tomb and its six tasks lie behind one of these.
- **The answers:** `docs/world-plan/finish/guess-answers.json`, 204 tasks with 950 clues. Each clue was found word for word in `src/steam` (30 December). `ghostlightFens:candleCellar.lodger` has no clues. When a clue's words change, the file has to change too, or that guess is by chance again.
- **Files:** `Scripts/Game/PlacesTour.cs`. **Switch:** `-answers`; the kept things go with `-play`.
- **To play:** `-places -play -rounds 6 -answers docs/world-plan/finish/guess-answers.json -land thousandIsles`, on an account that has done `schoolOfNineSails.pilot`: the tomb's tasks must come up. Then the other lands with guesses never finished: Soul Valley 7, Azure 5, Battlefield 5, Red Dust 3.
