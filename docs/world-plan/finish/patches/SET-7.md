# SET 7: what World-e7 would hold, if it is made

World-e7 is made only if real faults or missing pieces need it. The list (`set-7.txt`) closes Thursday 31 December, 15:00; new Blender pieces are named by 9:00. It goes on top of set 6.

| Patch | What a player would notice | Before it goes in |
|---|---|---|
| `after-e6-feet-in-step` (living-world) | feet no longer slide under people walking to and fro | compile; play `-only feetwalk -shots -turns` and once `-noturns` (must FAIL): slide 0.2 to 0.35, limit 0.4; then `turnsplay` |
| `after-e6-ways-clear` (living-world; made anew without He Miao, whose way is mended in set 6) | nobody's way goes through walls, stalls or steps (156 of 486 did) | after World-e6's lands are built and before the patch: `node docs/world-plan/finish/ways-clear.mjs --spots <patched spots>` must say 0 wrong and 0 wrong ("16 in low steps" is known); compile it again, for its second making has a new part in `School.Ways.cs`; the engine is built again for `mapShipped.ts` |
| `after-e6-off-the-stair` (ex-lands-1) | nothing a trade puts in a house stands on its stair; no page is lost | compile with the whole game (only parts compiled so far); walk the Mourners' Inn -3209/2154 and the needle house -3130/2843 up and down, and round its free-standing board; look at one house with a stair in another land. No land built |

If both are proven, `TurnsByItself = true` in `School.cs` turns walking by turns on. The order of play is in `WALKERS-PLAY-ORDER.md`: runs 1 to 5 with `-turns` in World-e6, 6 to 10 in World-e7.

Five models of structures (`twelfth-list`): the line of spears on the Battlefield has broken ones, the slag heaps no longer look like small blue tents, the tent of the sick has come down at one end, the mound of the Tomb of Eleven Swords is broken earth with a ragged foot, the way into the hollow tree's hall is a dark gap between roots and its floor runs into the wood. Import only, no land built. After World-e6 is packed: apply `prep/faults/twelfth-list.patch` (main, 18a444b4), then `twelfth-list-mound.patch` and `twelfth-list-tree.patch` beside it (main, b149ddf8), run `take.mjs` of the `kit-twelfth` folder (coordinator's side-session notes) on `art/models/steam/kit`, import the five; look at tent-sick, slag-heaps, one line of spears the Tomb of Eleven Swords and hollow-tree-door. `stillPool` stays as it is.
