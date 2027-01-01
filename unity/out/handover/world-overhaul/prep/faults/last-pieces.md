# The last kit pieces for World-e10

Built in Blender on 1 January and looked at there. **Not yet seen in the game.** 82 models: 69 new, 13 changed under the same name.

- **The models:** the sessions' shared notes, folder `kit-for-e10`. `node take.mjs <.../art/models/steam/kit>` copies them (with `hornPost` and `beastHoop`, 84 in all), adds their rows, and brings two new sheets along: `steamKit_lastpieces` (4096) and `steamKit_lastcaves`, each with its `sets/*.json`. No sheet that is there changes, and no row that is not named. Running it twice does no harm.
- **Names, sizes, zero points:** `PIECES.md` beside it, each marked BUILT. Pictures: `pictures/all1.jpg` to `all6.jpg`.
- **The recipes:** `last-pieces.patch`, for steam-lore. It goes on with or without `horn-post-beast-hoop.patch`.
- **When:** take, import, **then** build the lands.

**Changed under the same name:** `leviathanRibs`, `sunkenShrine`, `campTentRed`, `campTentPlain`, `campPavilion` and their three `Open` ones, `hangingGarden`, `needleRungs`, `riceRack`, `pirateRock`, `cavern_kilnrow` (a second way out at the back).

**Watch out:** on `campTentRed`, `campPavilion` and the three `Open` ones the cloth colours come in another order. A land that was built before and is not built again would show red and cream swapped. Every land that has one must be built anew (or its tents set again).

**Checked:** `check_kit` on a copy of the expansion's kit: 82 read, 0 wrong, 26 to look at, all looked at and harmless. The rows of all other models stayed as they were. Not checked: the inside plans of the camp tents against their new cloth, and everything in the game.

**Not in it:**
- `last-pieces-main-kit.patch`: cabins (boards beside the doors) and room 3 of `resCommonI`. Recipes only. They need the whole main kit built, which is not done.
- `last-pieces-after-this-version.patch`: the tide-lock tomb without its door and the street's landing. **Do not apply for this version.** The other large rooms lie in `lastcaves.py`, where the line `NOW` keeps them out of the build.

**Off:** the new models, their rows and the two sheets; the 13 changed ones come back from git.
