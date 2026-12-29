# The house tour presses E before the things of a house

`Scripts/Game/RoomTour.cs` only. A check, no part of the game.

**Why.** No check opened a page inside a house, so World-e2's blank buttons there were found by a test outside the game only.

**What is new.** `-pages`: before every thing of the house E is pressed. PASS: its page opens and every button has words. FAIL: no page, or a button without a word. LOOK: no side of the thing to stand at. With `-shots` up to six pictures a house, `room-<model>-<n>-page-<thing>.png`. Without `-pages` the tour does what it did.

**Run** in World-e3, for the two houses that were the city gate, by the numbers their lands' reports give:

    AscendantDao.exe -savecheck rooms -from <east,north> -only "<model> at <east> E" -shots -pages -account <new folder> -out <folder>

**State.** Applies to the tip of `steam-lore`, 29 December. Not compiled: Unity's land checks are running. Not run.
