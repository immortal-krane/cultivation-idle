# after-e5-lone-traders: the ten traders of the Soul Valley and the Battlefield sell again

30 December. **The engine has to be built (TypeScript only); no C#, no land.** Nothing new in the save, no new words. It fits the checkout as it lay at `9cf1d36d`.

**Files:** `src/data/settlements.ts` (one type), `src/engine/systems/settlement.ts`, `src/engine/game.ts`, `src/steam/doorSpot.ts`, `src/steam/doorSpot.test.ts`.

**The fault:** "See what is on the counter" asked for the land's town and its market. The Soul Valley and the Fallen Battlefield have no town, so all their traders say "Nobody in this land keeps a market." for ever: eight in the valley (Bao, Sheng, Shan Yulan, the stationer, the cook of the House of Dou, Mo Wen, Chu Yan, Qiu Niang), two on the Battlefield (Ke at Quarrel's End Ford, the sixth at Pickers' Row).

**The mend:** in a land without a town a trader sells what stands on their own list, at a town's ordinary prices (2.2 times what a thing sells for, so nothing can be bought and sold again for gain). They keep their own hours. Lands with a town stay as they are, prices and hours too.

**Tested** in a scratch copy: `npx vitest run src/steam/doorSpot.test.ts --maxWorkers=1`, 22 passed. The new case opens every such counter, finds every good on sale and buys one. The stationer is there only on the day of the big sheets, so his was not opened. Not type-checked, not played.

**To play:** `asks` for the Soul Valley and the Battlefield again; no `SHUT ... serve:trade` may be left. Rows that wait: E097.2, E101.1e, E103.1d, E106.1e, E122.1b, E123.1b, E128.2b.
