# after-e5-lone-traders: the ten traders of the Soul Valley and the Battlefield sell again

30 December. **The engine has to be built (TypeScript only); no C#, no land.** Nothing new in the save, no new words. It fits the checkout as it lay at `9cf1d36d`.

**Files:** `src/steam/loneTrader.ts` (new), `src/steam/doorSpot.ts`, `src/steam/doorSpot.test.ts`. Nothing outside `src/steam`: the website's engine is not touched.

**Reworked by prep-code, 30 December, at the expansion's wish.** The first version added a public action to `Game` that took a list of goods from its caller, and `rankedArgs.ts` is made from those actions. Now the goods are read from the trader's own list in the place's data, and the buying goes through `Game.world`, as a day's hire does. A ranked player cannot send `world` (it is not on the list, and a test says so).

**The fault:** "See what is on the counter" asked for the land's town and its market. The Soul Valley and the Fallen Battlefield have no town, so all their traders say "Nobody in this land keeps a market." for ever: eight in the valley (Bao, Sheng, Shan Yulan, the stationer, the cook of the House of Dou, Mo Wen, Chu Yan, Qiu Niang), two on the Battlefield (Ke at Quarrel's End Ford, the sixth at Pickers' Row).

**The mend:** in a land without a town a trader sells what stands on their own list, at a town's ordinary prices (2.2 times what a thing sells for, so nothing can be bought and sold again for gain). They keep their own hours. Lands with a town stay as they are, prices and hours too.

**Tested** with all 27 of `set-6.txt` and `after-e5-lent-work`: 254 tests in 16 files (the doors, settlements, economy, merchants, festivals, all ranked ones), 253 pass. The stationer is there only on the day of the big sheets, so his counter was not opened.

- **The one that fails was there before:** `rankedArgs.test.ts`, "the list is the one the game's types make now". It fails the same way in this checkout without any patch: `Game.world` is not in the list. Do not simply run `npm run ranked-args`: that would write `world: [{}]` into it and so let a page send it. Before this branch joins the website, `world` should be shut to pages by name.
- **Types:** no error in these files. Two are left, both for `supabase/` files that the test copy does not hold.

**An engine to play:** `F:/AscendantDao-expansion/engine-e5-lone-traders/engine.js` (sha256 begins `ac25cd37`), World-e5's commit 010ca306 with this mend only. Built without the mend, the same way gives World-e5's own engine.js line for line, the build date apart.

**To play:** `asks` for the Soul Valley and the Battlefield again; no `SHUT ... serve:trade` may be left. Rows that wait: E097.2, E101.1e, E103.1d, E106.1e, E122.1b, E123.1b, E128.2b.
