# Set down on the place's own side, for places with a way in of their own

For World-e4. One word in `Scripts/Game/School.Roams.cs`. Off switch: `-nodecks`, as before. Compiled outside Unity on 29 December (0 errors), **not run in the game**. No land build, nothing saved, no words.

- **The fault:** `venomJungle:envoysTomb` still sets one down in the Fallen Battlefield (World-e3, `round-venomJungle-1`), where nobody knows of it. `set-down-near-side` puts the spots on the place's own side first, but a place with ways in of its own left before that. `redDust:fordkeepersRest` and `willowmere:shrineOfTheWhisker` failed the same way in World-e3; `thousandIsles:keelrest` most likely does too.
- **The mend:** those ways are sorted too. If all of them lie over the border, one is set down at the place itself.
- **Look at:** `-places -only venomJungle:envoysTomb,redDust:fordkeepersRest,thousandIsles:keelrest,willowmere:shrineOfTheWhisker -shots`: each in its own land, on firm ground, and not inside the tomb's stone.
