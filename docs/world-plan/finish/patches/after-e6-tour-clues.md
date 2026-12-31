# after-e6-tour-clues: the tour reads the clue of a guess, and uses what it kept

**Written on 30 December. Compiled with World-e7's set, 0 errors. NOT PLAYED.** Found by ex-lands-2, asked for by ex-lands-3. Two sessions wrote it in the same minute; the code in the patch is prep-code's, this note has what both said.

- **Kind:** check only. It changes `PlacesTour.cs` and nothing that a player meets. Not worth a pack of its own.
- **Rows it helps to prove:** E414.2d, E414.2e, E438.1a, E438.1b, E438.1c, E438.1f, E441.2c, and E414.2b (the library lies behind the same first guess).
- **Guesses:** the right answer changes with the day, and its clue stands on the page. With `-answers guess-answers.json` the tour presses the choice that the clue means, as a player would. Without the file, or where no clue stands (`ghostlightFens:candleCellar.lodger`), it tries by chance as before. If the clue's choice is refused, that is a FAIL, for then the page misleads a player. The end line says how many presses were "by the clue".
- **Kept things:** with `-play` it presses "Use what you kept" and "Show what you kept" wherever they are offered. PASS when the button is gone afterwards, FAIL when it is still there. The sea door of the Tide-Lock Tomb opens to nothing else, and six tasks lie behind it. What opens by it is looked at again in the same hour.
- **The answers:** made by `node docs/world-plan/finish/guess-answers.mjs <where to write it>`, from the same `shipped.ts` as the pack: 204 tasks, 950 clues.
- **Before it goes in:** compile. No land built, no engine built, no import. **Switch:** none needed; only `-places -play` uses it.
- **In the game afterwards:** the Mirage Sands and the Thousand Isles with `-play -rounds 6 -answers guess-answers.json`. `yongsha.tower`, `lashedMarket.faces` and `tideLockTomb.levels` should come to their end. Then the lands with guesses never finished: Soul Valley 7, Azure 5, Battlefield 5, Red Dust 3.
