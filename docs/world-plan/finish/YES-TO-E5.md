# From the owner's yes into World-e5

**The answers are here (29 December, evening).** What goes in, and what is held: `patches/e5-owner-answers.md`. The tables below are how each kind goes in; numbers 47 and 48 and all the rest named there have their yes, number 50 is held, number 3 waits until its changed lines are read, and 49, 51 to 61 and 62 to 79 come after World-e5.

By prep-code, 29 December 2026. The coordinator passes the answers on by Wednesday 30 December, 14:00; World-e5 is packed that evening. **Only what the owner has named goes in. No answer means it stays out**, and a changed line goes in as they wrote it.

## The 48 numbers of `TO-READ-EXPANSION.md`, and the two later sheets

```
node docs/world-plan/finish/say-yes.mjs 1-14,16-23            says what would change
node docs/world-plan/finish/say-yes.mjs 1-14,16-23 --write    changes the lists
node scripts/ship-spots.mjs
node scripts/ship-map.mjs
npm test -- src/steam/rooms/waiting.test.ts src/steam/spots/more/waiting src/steam/spots/gate.test.ts src/steam/checks/laid.test.ts src/steam/checks/reach.test.ts --maxWorkers=2
```

Then the engine is built again for the pack. No land build. The tool takes a starred number only when it is named by itself, as the page for the owner promises.

| Kind | Where the yes stands | How it goes in |
| --- | --- | --- |
| 1, 4, 6 to 16: houses | `APPROVED_ADDED`, `rooms/waiting.ts` | the tool |
| 2 `pledges` | `APPROVED_ADDED` **and** `READ`, `works/read.ts` | the tool does both |
| 3 `takeBack` | `READ` | the tool |
| 5, 17 to 26, 28 to 48: places | `APPROVED_WAITING`, `spots/list.ts` | the tool |
| **27 `friendlyBout`** | **no switch: these lines are in the game already**, see below | with a change: `FriendlyBout.cs` |
| `merchantAtTable`, `rareOre`, `denBeasts`, `sideChambers` (`WORDS-houses-2.md`) | `APPROVED_ADDED` | the tool, by name |
| `priceInSilk`, `theGoodColumn` (`WORDS-lands-c-2.md`) | `APPROVED_WAITING` | the tool, by name |
| the two caves with nothing to look at | `AllCaves = true` in `Stories.Below.cs` | a patch of one word |
| `sledOnTheSeaRoad` | a row of the layout | **needs Kunlun built again:** after Thursday |

**A changed line** ("8: write it like this") is changed where it stands: `src/steam/rooms/waiting.ts` for houses, `src/steam/spots/more/waiting/` for places, `works/order.ts` and `works/pledge.ts` for 3 and 2. The sheet is changed with it, so that both say the same.

**Tried on 29 December with every yes at once**, on a copy: it ships. 13 test files were run and one case failed. That is **number 37**: it teaches "How one leads a strong beast", and nobody ever asks about that. It does no harm. Before a yes to 37 goes in, somebody of Ba Tieshan's sect should get a use for it (new words), or the topic comes out of the group; the expansion decides. Not proven: nothing of it was seen in the game.

## Number 27: seven lines are in the game unread

The friendly bout at the Moon Duel has been in since 28 December (`158aaf18`), and its seven short lines came with the patch, not through a gate. The page for the owner says that none of the 48 is in the game yet. For this one that is not so.

- **Yes:** nothing to do.
- **Changed lines:** `FriendlyBout.cs`, a pack.
- **No, or no answer by Wednesday 14:00:** `look` is taken off the six rungs in `spots/more/blackwindMarshSect.ts`, then `ship-spots.mjs`. The Moon Duel is a page again, as it was. This is prepared by nobody else, so prep-code hands it in then.

## The first list, `unity/out/handover/world-overhaul/ledger/TO-READ.md` (main), parts 2 to 5

| Numbers | What | State | With a yes |
| --- | --- | --- | --- |
| 47 | The Map with One Lie | patch `prep/faults/false-map` | only a pack |
| 48 | The Watcher's book | patch `prep/faults/watchers-book` | only a pack |
| 50 | The Sect's Last Day | patch `prep/faults/sect-last-day`; our advice is to hold it beside the main story | only a pack |
| 51 | The village in the rock | rock and houses wait in `land2-thousandIsles`; its people and trader are not written | **the Isles built again:** after Thursday |
| 49 | The Shy Lamplighter | words only, no code | after Thursday |
| 52, 53, 55 to 58, 60, 61 | side stories | words only; data for `Stories.Book.cs` | prep-code writes them on Wednesday, best first, as far as time allows |
| 54, 59 | Who Sweeps the Steps; Nine in the Right Order | need leaves and nine spots made first | after Thursday |
| 62 to 79 | eighteen lines on the map | words only; `ship-map.mjs` leaves these orders out on purpose | prep-code writes it on Wednesday |

The three patches go on together, on top of World-e4's whole set, and compile outside Unity (0 errors).

## Order on Wednesday

1. **14:00** the answers are here. The tool, the changed lines, the tests above: under an hour.
2. The stories that are patches; then the map lines; then the side stories.
3. The mends from World-e4's play.
4. All of it together on the tip, compiled, as `SET-5.md` and `set-5.txt`, to the expansion.

What was handed in for World-e5 since World-e4's set was gathered goes into the same set. A patch that needs a land build is named there with its land; the coordinator and the expansion say whether that land is built once more.
