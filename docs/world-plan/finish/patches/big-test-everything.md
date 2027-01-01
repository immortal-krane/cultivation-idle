# big-test-everything: the check that stands before everybody and clicks everything

**For the pack of the big test (`unity/out/big-test` on main). Reviewed by reading on 1 January (session "clean up lands 1 to 4") and mended in the patch itself; compiled again outside Unity after that, for the editor and for the pack: 0 errors. Never run.**

One new file, `LastLandsTour.Everything.cs`. A check only: without `-savecheck lastlands -only everything -land <land>` nothing of it does anything. Nothing a player sees is changed, nor the save's shape.

- It needs `LastLandsTour.Errands.cs` (ErrandPage, LentWords) and `RoomTour.StateOf`, as they are in World-e8-check.
- It can be tried in a copy of a pack, as World-e8-check was made, before anything is built.
- To look at first in a review: a task is called done only when the save's own count of its parts says so (`-parts`, written by plan.py); a task that cannot be gone on with is put down in the window, and only if the window has no button for it by the engine, which is written down; `EvMarkOn` sets somebody down near a mark and walks the last metres, or sets them on it when the way is shut, which is written down as a fault.
- Not known: how long a click takes with the save read after each (reckoned at 2.8 seconds), and whether the left mouse button sent in a friendly bout is enough to end one.

## What the review found and mended

It cannot loop for ever: every wait has an end, a task ends after five minutes or 120 steps, and what breaks off is written down as such.

Tasks:
- A task counts as done only if it really came into hand first. One that can be done again has its full count from before, so it must also run through without a stop and not end on a guess. The line now has `before` beside `steps`.
- No puzzle of turns could be solved: the page's own title is red too, so each right turn read as wrong. The save now says which turn was right (`known.doing.marks`).
- A task that broke off with the start was never tried again. Its buttons are now written to the clicked file only when it is done; `~task` there is one failed try, and after three it is left alone. One still in hand from a start that was killed is taken up again.
- A task that goes on another day is no failed try. It reads "it goes on another day: 1 of 2 parts are done".
- The hour a mark asked for is put back before they return to who gave the task. Marks under the ground are reached by the mine's own mouth, and the way back is the same.

People:
- Somebody whose page never opens was written nowhere. Now there is a `miss` line, also for those tried only once or twice when the rounds are over.
- Words of the one before could count as the next one's. They are waited out first.
- A name that is part of a longer name no longer answers for it.
- A change that came on the walk is not laid to the first click, and a button that was drawn anew no longer breaks the check off.

Good to know: a PASS after the last round may still say "the last of them still brought something new". A line `gone` is a button that went away before it could be clicked. `counted: yes` of a mark also shows when a part was set back to its start ("Too slow"); only the task's own line says whether it was done.
