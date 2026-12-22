# stories-13-16.patch

11 side stories for lands 13 to 16, and one for land 12 that was waiting on Pearl Quay's boards. Typed into
`Assets/Scripts/Game/Stories.Book.cs` (50 entries before, 63 after: `tamerSouthLan` is Lan Ruoxi's closing word, kept as its own
entry because she stands in Venom Jungle). Written 2026-12-21. Single side stories only; nothing of the main story is in them.

**Order: after `stories.patch`; then `stories-models.patch` and `model-seats.patch` (`stories-models.md`).** It changes the same file and does not apply without it. Apply
them one after another; `git apply --check` with both named in one line reports a false failure, because it cannot check a file
twice.

**Checked:** compiles with the other four patches, 0 errors, no new warnings (Unity's own compiler, in a copy; the editor was not
opened). All five go onto today's code one after another. **Not checked:** nothing has been played.

## What is in

| Land | Story | Changed from `QUEST-DRAFTS.md` | Waits on |
| --- | --- | --- | --- |
| 12 | `unpaintedBoards` | reach of `bare` 6 to 8 m, from the quay's middle | the new `pearlQuay` in the kit (`build.py --set isles`). The quay is found from the shore, 21 m off: the player then walks out onto the boards |
| 13 | `followLights` | the lights go **east along the shore**, not south | the land's new plan (the seat on the south shore moves). The lights are words only |
| 13 | `areYouHim` | nothing | a look in play: she may attack before the 12 m question shows |
| 14 | `unrustedSword` | nothing | nothing |
| 14 | `generalStands` | nothing | a won fight, to see `laid`. He may wake before `night` shows |
| 14 | `standardBearer` | "West of the wood, up by the Generals' Mound, a small heap of stones." | nothing |
| 15 | `noStair` | he "went to find his own way up. We never saw him come down."; the glint is "South-west, under the cliffs" | **the owner's word**: sheet 15, question 1. If they would rather move the bones to the cliff, put the drafted lines back |
| 15 | `stairBreaker` | the last line names no climbers: "The stair goes up into the cloud, and nobody is thrown back down it today." | a won fight, to see `after` |
| 16 | `watchersBook` | the tree is **west** of Redcord; reach of `read` 6 to 17 m | the book being seen on the deck. The game's own hint still says "East" (shared with the web game; the owner decides) |
| 16 | `tamerSouth`, `tamerSouthLan` | nothing | nothing |
| 16 | `faceOnIdol` | "Fresh meat in the baskets at its feet." | the land's new plan, which puts the baskets there |
| 16 | `elderGiven` | nothing | the land's new plan (the seat before the Elder moves) |

## Look at again after the fresh pictures

Lands 13 to 16 get a fresh look before they are built. These lines say something about what is seen, so read them beside the
new pictures: `shore` (does the seat see the shore run east?), `wood` (is the cairn uphill and west of the seat?), `sea` (are there
cliffs to the south-west?), `idol` (are the baskets there?), `tree` (hunters' knots on the bark: none are modelled), `landing`
(scuffs on the edge: none are modelled).

## Left out

| What | Why |
| --- | --- |
| `faceLooksUp` (13) | was waiting on the drowned town; typed since in `stories-models.patch`, reach 13 m |
| New words for `twoBanners` (14) | owner's question 1 on sheet 14 |
| Chains C1 to C5 | owner |

## How to check after a build

Play each land with the story tour (`-stories`), then `python unity/out/handover/stories/story-check.py <run> <land>`. Beats added:
Venom 1, Isles 3, Fens 5, Field 9, Cloudpiercer 5, Southern Wilds 12. `laid` and `after` need the land's terror slain first, and
`lan` needs `wildsChest` opened: LOOK on those three is expected in a tour.
