# The owner's yes to the words, for World-e5

By prep-code, 29 December 2026, evening. The owner answered every card of `WHAT-WAITS-FOR-YOU.html`. This is what goes in, in four patches, in this order. **Compiled and tested on 29 December, not run in the game**; see `SET-5.md`. Number 37 passes now, and so do both exact boundaries, short orders and the hour that runs out while the page is open (c65, still shut).

| Patch | What | Changes |
| --- | --- | --- |
| `e5-take-back-one-rule` | c65, one rule for taking an order back. **The gate stays shut** (`takeBack` is not in `READ`) until the owner has read the changed lines | `commission.ts`, `order.ts`, their tests, the sheet |
| `e5-words-with-a-yes` | 51 groups by name, the orchard's own line (c52), number 37 mended (c11), the two bare caves (c64) | the three lists, `landsA.ts`, `landsBD.ts`, `Stories.Below.cs`, the sheets |
| `e5-false-map` | c37, The Map with One Lie | `Stories.Book.cs` |
| `e5-watchers-book` | c5, the Watcher's book | `Stories.Book.cs`, `Stories.cs` |

Afterwards, once: `node scripts/ship-spots.mjs`, then the engine is built again. No land is built for it. `sect-last-day` (c35) is held and is not here. c4, c7, c13, c14, c24, c32, c66 and c67 are for later.

## What changed in words

- **The orchard:** "For the wood nobody has ever cut one." is now "No tree here is felled for timber." Nothing else there. The second line that the page for the owner spoke of, "We do not cut here", stands nowhere in the game's text, so there was nothing else to bring in line.
- **Number 37:** what one learns about strong beasts was a topic that nobody ever asked about. Steward Bo Shan now says the same words, unchanged, once the question has been asked at the door.

## The owner's limits, against the code

Held by the code as read: one lesson a day in each craft and for the body, wherever it is taken; one blessing a day over all shrines; the furnace is paid once a day, says first until when, and is free to whoever is known; books show the whole price and cannot be bought twice; a pledge shows both prices and that it is lost with this life, and refuses what is bound to the soul; season dishes take nothing before the order; supper from the sixth day, 17:00 to 21:00; the merchant's own cart and prices; the stable, the rider's words and the bone gate go in together.

To know:

- **c40, vinegar to order, is held together with c65** and is not in the list: the owner asked for its cancellation terms, and those are c65's lines. With the yes to them both go in: `node docs/world-plan/finish/say-yes.mjs takeBack vinegarToOrder --write`.
- **c19, the box in the vault:** nothing of the player's own goes into it. It is a scene, and what they keep is a key.
- **c26:** a den names all the hunting grounds of the land and whose lair is there, as the game does elsewhere. It opens nothing on the map.

**Friendly bout (c27):** each of the five refusals has its own line and does not count as a bout; the name is that of the rung one chose. Read only.

**To see in the game:** the seat at Goosewater against water and camera (c25); the way from the inn to the sluice (c33); the things in the Great Jaw and in the wreck's hold within reach (c64); the posts and leaving them (c23); the harbour bell's bare rock (c37); the way back to the platform (c5).
