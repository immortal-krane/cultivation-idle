# Flour and the Millrace Cake (c84), for the pack after World-e5

**The owner approved the two names, "Flour" and "Millrace Cake", on 29 December 2026.** By ex-shared. **Not in World-e5.** Not seen in the pack.

| Step | Where | In | Out |
|---|---|---|---|
| Grain | bought in Willowmere or grown, as now | | Spirit Rice, sells for 2 |
| Mill | the miller in every mill, and Miller Hao in Millrace, three hours | 6 Spirit Rice and 3 spirit stones | 4 Flour, sells for 2 |
| Cake | any beekeeper's bench, from Apprentice | 2 Flour, 1 Pale Honey | 1 Millrace Cake, sells for 6, heals 75 |

- **No money out of nothing.** Each step sells for no more than went into it, even when every order comes out better than asked and the auction house buys it all. `src/data/flour.test.ts` holds that.
- **The save keeps its shape (172).** Two new goods and one new piece of beekeeping; what has been made is noted where all pieces are.
- **The website sees none of it:** no recipe, no market, no restaurant.

## One change from the plan

`SIX-ANSWERS.md` put the cake among the kitchen's recipes. That list is shared with the website: its sects would ask for the cake and its pages would show it. So the cake is a piece of **beekeeping** instead, beside Honey Cakes and Honeyed Rice. Its honey comes from the hives in any case.
So the millstone's "Cook with what it has ground" still opens the plain kitchen, which has no cake. The words on the flour say who can use it.

## Words to be read (only the names have a yes)

- Flour: "Rice that has been between two stones. It gets into everything, and a beekeeper knows what to do with it."
- Millrace Cake: "Flat, sweet and heavy, as they bake it beside the wheel. You have to chew, and by then you feel better."
- The piece at the bench: "A Millrace cake".

## For whoever puts it in

- TypeScript only. The engine is built again for the pack.
- `src/steam/works/shipped.ts` is in the patch, with the same line in both drafts. `node scripts/ship-spots.mjs` should write the same; if other drafts have moved, run it and drop that part.
- `src/steam/rooms/houses.test.ts`: the rule that a house makes nothing cheaper than its own craft does now leaves flour out, because nobody can grind it by hand. The new test measures its price instead.

## Tried on 29 December

On a copy of `steam-lore` with this patch and `after-e5-round-room` in: the new test, the crafts, the made-to-order, the houses, the shipped copy and the rule against rounds that make money, 156 of 156 in 8 files. Whether everything can be reached, the words and the orders passed as well. The art test fails there with or without this patch, because the art files are not in the copy.

**Not run:** `src/steam/spots/more/waiting/waiting.test.ts` (it reads Unity files the copy lacked) and the typecheck. Run both when it goes in.
