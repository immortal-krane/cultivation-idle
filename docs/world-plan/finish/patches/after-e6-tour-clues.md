# The tour reads the clue of a guess, and uses what it kept

- **Kind:** check only. It changes `PlacesTour.cs` and nothing that a player meets.
- **Rows it helps to prove:** E414.2d, E414.2e, E438.1a, E438.1b, E438.1c, E438.1f, E441.2c, and E414.2b (the library lies behind the same first guess).
- **What it does:**
  1. A guess is pressed by the clue that stands on its page. The right answer changes with the day, so the tour is given a list of clues: `-answers guess-answers.json`. The list is made by `node docs/world-plan/finish/guess-answers.mjs <where to write it>`, 204 tasks. Without `-answers` it guesses at random, as before; so does `ghostlightFens:candleCellar.lodger`, which shows no clue.
  2. With `-play` it presses "Use what you kept" and "Show what you kept". The sea door of the Tide-Lock Tomb opens to nothing else. PASS when the button is gone afterwards.
- **Off switch:** none needed; only `-places -play` uses it.
- **Before it goes in:** compile. No land built, no engine built, no import.
- **In the game afterwards:** the Mirage Sands and the Thousand Isles with `-play -rounds 6 -answers guess-answers.json`. `yongsha.tower`, `lashedMarket.faces` and `tideLockTomb.levels` should come to their end. The list must be made from the same `shipped.ts` as the pack.
- **Tried:** the patch applies to World-e5's code as it stands on steam-lore. Not compiled, not run in the game.
