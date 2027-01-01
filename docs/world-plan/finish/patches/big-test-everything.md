# big-test-everything: the check that stands before everybody and clicks everything

**For the pack of the big test (`unity/out/big-test` on main). Compiled outside Unity on 1 January with the sources of this checkout: 0 errors. Never run. Not reviewed yet.**

One new file, `LastLandsTour.Everything.cs`. A check only: without `-savecheck lastlands -only everything -land <land>` nothing of it does anything. Nothing a player sees is changed, nor the save's shape.

- It needs `LastLandsTour.Errands.cs` (ErrandPage, LentWords) and `RoomTour.StateOf`, as they are in World-e8-check.
- It can be tried in a copy of a pack, as World-e8-check was made, before anything is built.
- To look at first in a review: a task is called done only when the save's own count of its parts says so (`-parts`, written by plan.py); a task that cannot be gone on with is put down in the window, and only if the window has no button for it by the engine, which is written down; `EvMarkOn` sets somebody down near a mark and walks the last metres, or sets them on it when the way is shut, which is written down as a fault.
- Not known: how long a click takes with the save read after each (reckoned at 2.8 seconds), and whether the left mouse button sent in a friendly bout is enough to end one.
