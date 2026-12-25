# The doors' mends: A, B and D

On paper only: nothing here has been seen in the game. There is no patch C: `founder-trial.patch` does that work.

**Order:** `doors-mend-A.patch`, `doors-mend-B.patch`, `founder-trial.patch`, `doors-mend-D.patch`. Each goes on alone on clean main (7b3faa95, 24 December), and all four go on in that order (`git apply --check`, then applied one after another). With all four on, Core, Game and Editor compile outside Unity without an error.

## A. Pages take no hurried press (Folk.cs, DoorTour.cs)

- A new page takes no answer for its first 0.35 s, by key, controller or mouse. Close, "Walk on" and Esc work at once.
- After a press, the button with the same name keeps the focus, else the first one gets it.
- A page closed while it waits for an answer stays closed. Its message is still shown.
- **The tour that broke off in the pack:** it read a button's name after the button was gone. The name is now taken before the press. Three more places like it are mended: the counter's house, the second "Give up a request", and the deeper press, which now looks for its button after the wait.
- The tour now writes `savecheck-doors-sofar.txt` line by line. An error in one part is a FAIL "... broke off", with the error in the log, and the tour goes on with the next part.
- Checked: compiled. The code that steps the parts was run outside Unity with a part that throws: a FAIL, and the next part ran.
- **To see in the game:** run `doors-check.py`. By hand: Enter, A and a click twice quickly on "Give up a request"; focus staying on "Buy 100"; Esc right after a purchase.

## B. Tab and the map's filters (Cultivation.cs, MapScreen.cs)

- Tab closes "What is yours", but not in the moment that opened it.
- The map's filters go in as many rows as they need, left of the place's card.
- Checked: compiled. The layout was worked out with the game's font for text from 80% to 160%, keyboard and controller, at 16:9, 16:10, 21:9 and 4:3: never off the screen or under the card.
- **To see in the game:** Tab on "What is yours"; the map at 160% with a controller and a card open.

## founder-trial.patch

- One thing it leaves out: a save that already holds an inheritance art is not told that the art is kept.

## D. A page that fails no longer stops the game (engine.ts, shims.ts)

- An error while a page is opened or a button pressed is caught and written whole to the client's log. The player reads "Something went wrong there, and nothing was changed. Please tell the developer.", the page closes, and time goes on.
- **The engine's log never reached the client.** The V8 engine has a silent console of its own, so the game's was never put in. It is now. Expect other engine warnings in the log that were there unseen before.

**What it means for the save.** Today an error ends the engine: whatever came after the last save is lost, but the save is whole. Catching it alone would be worse: half a press (paid, nothing got) would be saved within the minute. The ways round it:

| Way | Cost |
| --- | --- |
| Put the cultivator back as they were before the press (**chosen**) | A copy at every press: about 0.5 to 0.9 ms, 3.4 ms at worst, for a 75 to 81 KB state |
| Go back to the last save | Up to a minute of play |
| Stop, as today | The rest of the visit |

- Nothing ticks during a press, so only the press is undone, and a failed press asks for no save.
- Not covered: errors in ticking, hunting, the map or `reach`. They stop the engine as before.
- Checked: two new tests in `engine.test.ts` (an error after paying; an error on opening), seen to fail first. In the game's own V8 with two saves: state unchanged, ticking went on, whole error in the log. A copied state equals the original for three saves.
- **To see in the game:** nothing unless there is a fault. Then the log says "Exception in a press, which was undone", which `doors-check.py` counts.

- With all four on, the five focused tests pass. Two long tests (a page for every town; a save closed early) ran out of time once while the PC was busy. Run alone they pass, and take about as long with D as without it (33 to 45 s each).
