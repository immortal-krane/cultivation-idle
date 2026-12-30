# after-e5-lone-traders: the ten traders of the Soul Valley and the Battlefield sell again

30 December. **The engine has to be built (TypeScript only); no C#, no land.** Nothing new in the save, no new words. It fits the checkout as it lay at `9cf1d36d`.

**Files:** `src/steam/loneTrader.ts` (new), `src/steam/doorSpot.ts`, `src/steam/doorSpot.test.ts`. Nothing outside `src/steam`: the website's engine is not touched.

**Reworked by prep-code, 30 December, at the expansion's wish.** The first version added a public action to `Game` that took a list of goods from its caller, and `rankedArgs.ts` is made from those actions. Now the goods are read from the trader's own list in the place's data, and the buying goes through `Game.world`, as a day's hire does. A ranked player cannot send `world` (it is not on the list, and a test says so).

**The fault:** "See what is on the counter" asked for the land's town and its market. The Soul Valley and the Fallen Battlefield have no town, so all their traders say "Nobody in this land keeps a market." for ever: eight in the valley (Bao, Sheng, Shan Yulan, the stationer, the cook of the House of Dou, Mo Wen, Chu Yan, Qiu Niang), two on the Battlefield (Ke at Quarrel's End Ford, the sixth at Pickers' Row).

**The mend:** in a land without a town a trader sells what stands on their own list, as far as every plain town sells it too, at a town's ordinary prices (2.2 times what a thing sells for). They keep their own hours. Lands with a town stay as they are, prices and hours too.

**The coordinator's conditions, 30 December:**
- **The website and ranked play:** nothing outside `src/steam` changes, and nothing outside it loads anything from there. A page of the season still cannot send `world` (tested).
- **Four goods stay off their counters**, with the line that stood there before ("None to be had in this land now."):
  - Soul-Calming Incense (Bao, Chu Yan), Talisman Paper (Shan Yulan), Ironwood (Qiu Niang): only cities sell them, no town does.
  - The Hemp Robe (Ke): bought for 7. At the Dao of Destruction's Unity it sells for 5, and one sale of gear in five leaves a Refining Stone worth up to 19, so about 8.7 comes back.
- **No gain:** a test tries every good of the ten at the highest sale there is (every craft's hallmark, +60% on gear, the refining stone, the auction house after its cut) for somebody famed in that land. The price here never falls: fame, courtesy, feasts and titles do not touch it. The nearest are the Iron Sword and the Ash Shaft Spear: 55 paid, 49.8 back.
- **Stock and limits:** a town's market has no stock that runs out and no daily limit, so they have none either. Its limits on realm, price and craft are the same shelf's. Every good is in every town of that rank for the same price.
- **Words:** none new.

**After crafting, for the owner (nothing decided):** all recipes, the pieces of the Steam crafts and everything made to order were gone through. One case:

| Step | Bought | Comes to | Sells for |
| --- | --- | --- | --- |
| Stream Minnow Soup (Cuisine 5, 6 s) | 3 Silver Stream Minnow from Ke, 21 | 109 with 1 Jade-Scale Carp, 88 in a town (Ke has none) | 2 soups: plain 66, Fine 106, Exquisite 166, Masterwork 264, Heaven-Made 430, before a hallmark's 15% |

So it pays from Exquisite on. A plain one pays too for a cook who keeps the materials often (at most four times in five: 22 on average). All 17 markets sell minnows today, cities for 6, so the traders open nothing new here. Made to order, 34 orders use one of these goods and none pays, even when it comes out better than asked. Ingots and papers can also be "worked in" to better a craft; that is the same in every town.

**Tested again** on set 6 and `after-e5-lent-work`: 530 tests in 19 files (the counters, the checks of the whole world, markets, crafts, unions, ranked play), 529 pass. The first version ran with 254 in 16 files. The stationer is there only on the day of the big sheets, so his counter was not opened; his goods were tried.

- **The one that fails was there before:** `rankedArgs.test.ts`, "the list is the one the game's types make now". It fails the same way in this checkout without any patch: `Game.world` is not in the list. Do not simply run `npm run ranked-args`: that would write `world: [{}]` into it and so let a page send it. Before this branch joins the website, `world` should be shut to pages by name.
- **Types:** no error in these files. Two are left, both for `supabase/` files that the test copy does not hold.

**An engine to play:** `F:/AscendantDao-expansion/engine-e5-lone-traders/engine.js` (sha256 begins `8e7f7103`), World-e5's commit 010ca306 with this mend only. Built without the mend, the same way gives World-e5's own engine.js line for line, the build date apart.

**To play:** `asks` for the Soul Valley and the Battlefield again; no `SHUT ... serve:trade` may be left. Rows that wait: E097.2, E101.1e, E103.1d, E106.1e, E122.1b, E123.1b, E128.2b.

**Seen on the way, not mended:** in the markets of today, website too, the same robe trick already works at that Unity: a Hemp Robe for 7 (6 in a city) brings about 8.7 back, and an Iron Sword for 48 in a city about 49.8. A stone or two for each sale, so no hurry.
