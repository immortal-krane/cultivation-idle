# after-e9-junks-sail: three trading junks of the Thousand Isles go to sea and come back

**Written 1 January. Game code compiled outside Unity with no errors, together with all fifty on `set-10.txt` at `733f6634c`. The one line in the Editor's code was not compiled. NOT PLAYED, and no picture yet.** Line IS7, L2474.

**It needs the Thousand Isles built again**, and the shared rooms and pieces with them: the build makes the model that sails (`Pieces/junk`, `Pieces/junkRed`).

| Junk | leaves | bound for | turns home | home about |
| --- | --- | --- | --- | --- |
| red, Pearlhaven (9178 E, -2222 N) | 6.5 h | the roads under Goldsteps, 815 m | 13 h | 17.3 h |
| Goldsteps (9840 E, -2200 N) | 8 h | the Lotus Ring, 829 m | 14 h | 18.3 h |
| by the cove (8685 E, -2383 N) | 9.5 h | the roads off Pearlhaven, 336 m | 15.5 h | 17.3 h |

- Those three are taken out of `afloat` in the land's plan; the other seven stay. At night the harbours look as before.
- Where each is follows from the hour alone. Nothing is saved or asked of the engine, and nobody can go aboard. They are not solid. Two people stand on deck while one is under way and near.
- **The ways** were laid on the sea bed of the last dry run on this PC (24 December): 2.6 m of water or more, 14 m to each side, clear of what stood there then. Anything put into that sea since is not known to them; the check tries the ways again on the real ground.
- **In a world where the three are still built**, they do not sail, and the log says so.
- **Cost:** three models of 1,791 triangles, in the Thousand Isles only.
- **Files:** `Regions/thousandIsles.json` (three lines out), `Editor/HouseDeal.cs` (one line), new `TradeJunks.cs`, `LastLandsTour.Junks.cs`. **Switch:** `-nojunks`.
- **Check:** `-only junks -shots`; with `-nojunks` it must say FAIL. It tries the red one's hours; the other two only for their ways, as far as their ground is in.
- **Look at** `lastlands-junks-moored`, `-sailing`, `-leaves`: does it go bow first; do the two stand on the deck and not in it; does it pass through a fishing boat (both leave Pearlhaven to the south early in the morning).
