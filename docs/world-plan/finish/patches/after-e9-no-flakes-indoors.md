# after-e9-no-flakes-indoors: no more snowflakes in the rooms of Frostpeak

**Written 1 January. Compiled outside Unity with no errors, together with `set-10.txt` and my eight others. NOT PLAYED, and no picture yet.** Line FR12, L1980. Seen in `unity/out/e8/rooms-frost/room-hmFrostCottage-0-in-dusk.png` and `room-hmFrostHouseA-1-in-dusk.png`.

- **The cause:** it was never the weather. The qi that comes to somebody who cultivates is drawn by the ground they are on, as flakes of frost on snow, and nothing asked whether there is a roof. In the picture of the cottage the real snow is the small white dots outside the door.
- **Now** it comes as the small round lights when one is under a roof (the same test the camera uses). Out on the snow it stays flakes. What is earned does not change.
- **Files:** `QiSigns.cs`, new `LastLandsTour.RoomFlakes.cs`. **Switch:** `-flakesindoors`.
- **Check:** `-only roomflakes -shots`; with `-flakesindoors` it must say FAIL. **Look at** `lastlands-roomflakes-in` beside `-out`, and take the two rooms above again at dusk.
