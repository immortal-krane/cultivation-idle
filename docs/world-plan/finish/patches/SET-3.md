# The set for World-e3 (mends only)

Gathered by prep-code, 29 December 2026, until 18:00. Order: `set-3.txt`. Made against `3b4de7f7`.

**Proven:** all of them together go on that tip and compile outside Unity (game, editor and pack: 0 errors). **Not proven:** nothing here has run in the game.

| Patch | Files | Off | Look at | Needs |
| --- | --- | --- | --- | --- |
| `people-7-strangers` | Bystanders.Strange.cs, LastLandsTour.Strange.cs (new), Bystanders.More.cs | `-nostrangers` | `-only strange`, then `-only bytheway` and `-only bystanders` again | only a pack |
| `people-8-jungle-voices` | JungleVoices.cs, LastLandsTour.JungleVoices.cs (new) | `-nojunglevoices` | `-only junglevoices`; wants an ear | only a pack |
| `way-home-far-out` | FoothillsWays.cs, one number | take it off | the report's line on people without a way home; Venom Jungle first, 23 before | the land built again |

## Mends from the play of World-e2

Read from `SECOND-PLAY.md` as it grows. So far one fault with a mend: `way-home-far-out`, above. Fewer people in four lands is left as it is (coordinator).
