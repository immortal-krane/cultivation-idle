# after-e9-small-ways

Compiled outside Unity on 1 January, 0 errors, all seven after-e9 patches of that night together (shaders are only read). Not seen in the game.

| Row | What changes | As it was | Check |
|---|---|---|---|
| G30 L3621 | a shut land whose name found no room on the map goes a little to one side, so "Opens at" stands under each | `-narrownames` | `last-mapyoung` |
| G31 L3589 | a called mount that was set down once and is stuck there is set down nearer (5 or 6 m) | `-farmount` | `last-mountways` |
| G31 L3534 | whoever walks slantwise at a bank too steep to climb goes along it | `-heldonbank` | `last-bodyways` |

Causes are read from the code, not seen in the game. Not in it: the narrow lane (L0893), and the camera in the wall on two stairs (L3550): both want looking at first.
