# M10: The Auction House

Save version 13.

The auction hall is one of the oldest furniture pieces in the genre: a room full of cultivators with
more spirit stones than sense, a hidden reserve, and one thing on the block that somebody needs
badly. It is here because it does something no other system in this game does: **it asks you a
question you cannot answer with a number you already have.**

Everything else in Ascendant Dao resolves against a known threshold. You have the level or you do
not. Here you are guessing at another person's limit, and the only way to learn it is to pay.

## The schedule

- Opens every **7 in-game days**, stays open for **1 day**, then the doors shut.
- Miss it and you wait. That is the point: it is a reason to come back rather than a menu that is
  always there.
- The hall runs on the in-game calendar, so it opens while you are away and the board is waiting.
- Anything you left unsettled when the doors closed goes to whoever was standing highest.

## The board

Six lots, drawn without repeats from a pool filtered to your realm band. Items come from the game's
own catalogue, so anything added later can be listed without new systems. Roughly one lot in five is
a **Heaven and Earth Treasure**, which is what most people are actually there for.

Opening bids scale with realm, so the hall keeps pace with you rather than becoming a shop you have
outgrown.

## Bidding

Two to four bidders take an interest in each lot, drawn from a cast of eight. Each one arrives with:

- a **purse**, scaled to the realm band and rolled privately, and
- an **interest**, how stubbornly they will chase this particular lot.

Neither is shown to you. When you raise, the most interested bidder who can still afford it answers
immediately; one who has reached their limit drops out for good. So every raise buys information as
well as ground, and a rival who goes quiet is genuinely out.

**You pay only when the hammer falls.** Being outbid costs nothing, which means the risk is never
that you lose stones by bidding, only that you spend more than the thing is worth to you.

## Renown

Winning a lot in a full room is remembered. Renown raises the chance that somebody follows you home,
which is the counterweight to simply buying everything: the more visibly rich you are, the more
attention you attract.

## Consignment

Hand the house your surplus and it sells at the next auction for **2.2×** a shop's price, minus a
**12%** fee. You wait a week for the stones. Four slots.

This gives the hall a second reason to exist for a player with no money: it is the best price in the
game for the things you have too many of, at the cost of patience.

## Why this and not something else

The design brief was a long game with a lot of interaction, not one you speed through. The auction
serves that in three ways:

1. **It is periodic, not idle.** It creates a specific moment worth returning for.
2. **It is a decision under uncertainty**, which is the one kind of interaction the rest of the game
   does not already have.
3. **It is a sink.** Spirit stones accumulate faster than they are spent in a long idle game, and an
   auction absorbs any amount without inflating power directly, because you are bidding against
   scaling opponents rather than a fixed price list.

## Files

- `src/data/auction.ts`: schedule, lot pool, bidders, pricing and fee curves.
- `src/engine/systems/auction.ts`: opening, bidding, settlement, consignment.
- `src/ui/pages/AuctionPage.tsx`: the board, one card per lot, and consignment.
- State: `auction: AuctionState`. Save version 13; older saves start the clock on first load rather
  than owing a backlog of auctions.
