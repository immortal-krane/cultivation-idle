# SET 7: what World-e7 would hold, if it is made

World-e7 is made only if real faults or missing pieces need it. The list (`set-7.txt`) closes Thursday 31 December, 15:00; new Blender pieces are named by 9:00. It goes on top of set 6.

| Patch | What a player would notice | Before it goes in |
|---|---|---|
| `after-e6-feet-in-step` (living-world) | feet no longer slide under people walking to and fro | compile; play `-only feetwalk -shots -turns` and once `-noturns` (must FAIL): slide 0.2 to 0.35, limit 0.4; then `turnsplay` |
| `after-e6-ways-clear` (living-world; made anew without He Miao, whose way is mended in set 6) | nobody's way goes through walls, stalls or steps (156 of 486 did) | after World-e6's lands are built and before the patch: `node docs/world-plan/finish/ways-clear.mjs --spots <patched spots>` must say 0 wrong and 0 wrong ("16 in low steps" is known); compile it again, for its second making has a new part in `School.Ways.cs`; the engine is built again for `mapShipped.ts` |

If both are proven, `TurnsByItself = true` in `School.cs` turns walking by turns on. The order of play is in `WALKERS-PLAY-ORDER.md`: runs 1 to 5 with `-turns` in World-e6, 6 to 10 in World-e7.

Four models of structures (main: `prep/kit-d2/twelfth/LIST.md`): import only, an hour with neither Unity nor the game in use, before Thursday noon.
