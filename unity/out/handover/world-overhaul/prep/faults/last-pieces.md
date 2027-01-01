# The last kit pieces for World-e10

Built in Blender on 1 January and looked at there. **Not yet seen in the game.** 82 models: 69 new, 13 changed under the same name. **Thirteen more came the same day** (below): the same `take.mjs` now brings 95.

- **The models:** the sessions' shared notes, folder `kit-for-e10`. `node take.mjs <.../art/models/steam/kit>` copies them (`hornPost` and `beastHoop` among them, 95 in all), adds their rows, and brings two new sheets along: `steamKit_lastpieces` (4096) and `steamKit_lastcaves`, each with its `sets/*.json`. No sheet that is there changes, and no row that is not named. Running it twice does no harm.
- **Names, sizes, zero points:** `PIECES.md` beside it, each marked BUILT. Pictures: `pictures/all1.jpg` to `all6.jpg`.
- **The recipes:** `last-pieces.patch`, for steam-lore. It goes on with or without `horn-post-beast-hoop.patch`.
- **When:** take, import, **then** build the lands.

**Changed under the same name:** `leviathanRibs`, `sunkenShrine`, `campTentRed`, `campTentPlain`, `campPavilion` and their three `Open` ones, `hangingGarden`, `needleRungs`, `riceRack`, `pirateRock`, `cavern_kilnrow` (a second way out at the back).

**Watch out:** on `campTentRed`, `campPavilion` and the three `Open` ones the cloth colours come in another order. A land that was built before and is not built again would show red and cream swapped. Every land that has one must be built anew (or its tents set again).

**Checked:** `check_kit` on a copy of the expansion's kit: 82 read, 0 wrong, 26 to look at, all looked at and harmless. The rows of all other models stayed as they were. Not checked: the inside plans of the camp tents against their new cloth, and everything in the game.

**The thirteen that came later on 1 January:**
- `cabinA`, `cabinB`, `cabinC` and their `Open` ones: a board up each side of the door over the cut ends of the logs. `resCommonIRoom3`: the table stands 0.15 m further from the front wall, so the near stool can be reached. Recipe `last-pieces-main-kit.patch`. The whole main kit was built for it; its sheet stayed as it was, and no other model of it is handed over.
- `cavern_tombOfTheTollSaint`, without the three clay saints, for `e10-saints-that-move`. Its recipe is in that patch (on steam-lore), not here.
- `cavern_coolCellar` (its row only) and four pieces for yard gates: `last-pieces-late.md`.
- Order of the recipes: `last-pieces`, `last-pieces-main-kit`, `last-pieces-late`.
- `check_kit` on a copy of the expansion's kit with all 95: 1,968 read, 10 wrong, none of the ten among the 95. The rows and models of all others stayed as they were. Use the `check_kit.mjs` of `last-pieces-late.patch`.
- Pictures: `pictures/late-cabins.jpg`, `late-gates.jpg`, `late-inn-and-tomb.jpg`.

**Not in it:**
- `last-pieces-after-this-version.patch`: the tide-lock tomb without its door and the street's landing. **Do not apply for this version.** The other large rooms lie in `lastcaves.py`, where the line `NOW` keeps them out of the build.

**Off:** the new models, their rows and the two sheets; the 13 changed ones come back from git.
