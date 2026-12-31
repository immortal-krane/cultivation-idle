# SET 7: what World-e7 would hold, if it is made

World-e7 is made only if real faults or missing pieces need it. The list (`set-7.txt`) closes Thursday 31 December, 15:00; new Blender pieces are named by 9:00. It goes on top of set 6.

| Patch | What a player would notice | Before it goes in |
|---|---|---|
| `after-e6-feet-in-step` (living-world) | feet no longer slide under people walking to and fro | compile; play `-only feetwalk -shots -turns` and once `-noturns` (must FAIL): slide 0.2 to 0.35, limit 0.4; then `turnsplay` |
| `after-e6-ways-clear` (living-world; made anew without He Miao, whose way is mended in set 6) | nobody's way goes through walls, stalls or steps (156 of 486 did) | after World-e6's lands are built and before the patch: `node docs/world-plan/finish/ways-clear.mjs --spots <patched spots>` must say 0 wrong and 0 wrong ("16 in low steps" is known); compile it again, for its second making has a new part in `School.Ways.cs`; the engine is built again for `mapShipped.ts` |
| `after-e6-off-the-stair` (ex-lands-1) | nothing a trade puts in a house stands on its stair; no page is lost | compile with the whole game (only parts compiled so far); walk the Mourners' Inn -3209/2154 and the needle house -3130/2843 up and down, and round its free-standing board; look at one house with a stair in another land. No land built |
| `after-e6-flat-chips` (living-world) | no dark blue rims round the chips in a plastered wall by night | `resCommonG` upstairs by night with and without `-chiprims`, and by day: still a wall and not card |
| `after-e6-journey-root` (prep-code) | nothing: the sect test no longer fails when it draws a Heavenly Root | done: 8 of 8, five times |
| `after-e6-tour-clues` (prep-code) | nothing: the tour guesses by the clue and uses kept things | Mirage Sands and Thousand Isles with `-play -rounds 6 -answers guess-answers.json` |
| `after-e6-dry-room` (the expansion) | one can walk to the lamp in the Roofs Below without being put outside | played in the test copy; again after the pack: `-savecheck under -only willowmere:roofsBelow` |
| `after-e6-crabs-together` (the expansion) | the four crabs under the dyke stand by the fourth step | the same with `willowmere:sluiceUnderTheDyke`; no line "has no spot called" in the log |
| `after-e6-two-caves` (the expansion) | nothing: the check goes into the cells and the round room too | done in the test copy, all PASS |

If both are proven, `TurnsByItself = true` in `School.cs` turns walking by turns on. The order of play is in `WALKERS-PLAY-ORDER.md`: runs 1 to 5 with `-turns` in World-e6, 6 to 10 in World-e7.

Five models of structures (`twelfth-list`): the line of spears on the Battlefield has broken ones, the slag heaps no longer look like small blue tents, the tent of the sick has come down at one end, the mound of the Tomb of Eleven Swords is broken earth with a ragged foot, the way into the hollow tree's hall is a dark gap between roots and its floor runs into the wood. Import only, no land built. After World-e6 is packed: apply `prep/faults/twelfth-list.patch` (main, 18a444b4), then `twelfth-list-mound.patch` and `twelfth-list-tree.patch` beside it (main, b149ddf8), run `take.mjs` of the `kit-twelfth` folder (coordinator's side-session notes) on `art/models/steam/kit`, import the five; look at tent-sick, slag-heaps, one line of spears the Tomb of Eleven Swords and hollow-tree-door. `stillPool` stays as it is.

**Compiled on 30 December, 23:51 to 23:57 (prep-code), beside the long run:** the three of `set-7.txt` and, not on it yet, `after-e6-flat-chips` (no blue rims round chips in a plastered wall), `after-e6-journey-root` (a test) and `after-e6-tour-clues` (a check), on 85c5483e. One error, mended: `after-e6-ways-clear` called something `Under`, a name `School` has already; it is `UnderFoot` now. Then 0 errors: Core 37 files, game 432, editor 111, pack 432 (tree 74a9a253823c96f7718babe253064f6f4989db7d). Core.Tests: 815 passed. The five journeys: 8 of 8, five times. The tests that read the lands' plans: 21 files, 2,513 passed. `ship-map` leaves `mapShipped.ts` as the patch has it. Nothing of it is played yet.

**Compiled with World-e6's code on 30 December (prep-code, efbe3a81): six patches, 0 errors, Core.Tests 815, 2,513 tests of the plans.** `ways-clear.mjs` on World-e6's lands as built, with the patched plans: with a name 191 ways, 0 wrong; without a name 270 ways, **1 wrong**: Moth Market in the Venom Jungle, townsman 11, through `teaAwning` at 6248.1/-5958.8 for 0.3 m. Living-world mends it before the patch goes in.
