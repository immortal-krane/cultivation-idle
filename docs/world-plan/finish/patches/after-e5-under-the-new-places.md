# Down into the new places' own insides

A check only: no player's game comes to it. For the pack after World-e5. **Not compiled, not played.** On 30 December it fits the tip (be87c1e9), and no other patch of `set-6.txt` touches its files.

- **Why:** `-savecheck under` goes into the 22 mines and caves of the map. The insides of 29 new places (the city under Yongsha, the Water Under the Sand, the tombs) are no named places of the map, so it passes them by.
- **What:** `-savecheck under -only mirageSands:yongsha,mirageSands:waterUnderTheSand` finds each way down near where the ferry sets one down, walks in, stands by everything below, sees that a save made there is kept at the mouth, and walks out.
- **Files:** `CavernTour.cs` (four small changes), new `CavernTour.Below.cs`.
- **Off switch:** without `-only` the check is what it was. With it, no mines, no hollow root, and no asking for three things to look at, which only the mines have.
- **The account:** an inside that opens only after a task has to be open on it; if not, its line is a FAIL that says so.
- **Rows:** the 14 `.play` rows of `PLAY-PLACES.md` that lack nothing else; it also proves this part for 18 more.
- **Afterwards:** `play-places.mjs judge <folder> --below yongsha,waterUnderTheSand` with the names that passed.
