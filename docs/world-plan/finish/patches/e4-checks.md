# Checks for World-e4's rows

`e4-checks.patch`. Checks only: nothing a player meets changes, no land build, nothing new in the save, no new words. New files beside the other tours, `EngineHost.FallNext` (it makes one press fail, and only a check calls it), a line in `SaveCheck.cs` for `noshared` and one in `JourneyTour.cs`.

**No row is done by this patch.** A row closes on the run in the game. A LOOK line is not a PASS: it says what was not tried, or gives a number or picture to judge.

Every `lastlands` part is run so, always on a throwaway save:
`AscendantDao.exe -savecheck lastlands -account <folder> -out <folder> -shots -only <part>`

| Part | Rows | Minutes, a guess | What a PASS proves | What it does not |
| --- | --- | --- | --- | --- |
| `tabcloses` | L0888 | 2 | Tab closes "What is yours" from the first page and one further in, and opens nothing with the same press | the filters at large letters |
| `submitted` | L0889 | 2 | the list, that sect's page, its founder's trial and the founders' arts say a sect has submitted; one that has not says nothing of it | that the ways into war and peace work |
| `pagefalls` | L0890 | 2 | a press that fails half way is undone, told in words, and cultivation goes on | |
| `lanes` | L0893 L0894 L3538 L1160 | 10 | mounting, passing the mount, the camera and the evening walk in the narrowest lanes | |
| `stallseller` | L0895 | 4 | the key means the seller one faces, not the buyer beside them | |
| `noshared` (a mode of its own, below) | L0900 | 1 | without its shared files the game starts and can be walked in | |
| `stairways` | L3535 L3537 L3550 | 25 | nobody is held on a flight, no jump in height, the camera in no wall | feet on the drawn steps, the view on a turn: pictures |
| `viewways` | L3546 L3547 L3553 L3538 | 25 | under a tree, eaves, low doors and on a mountain the camera neither leaps nor goes into anything | how leaves and roofs look: pictures |
| `duskfar` | L0037 L1160 | 35 | everybody with a path is home, sheltered or at night work by 23; a land put away and met again has nobody stuck or doubled; one far traveller goes on | |
| `promptlook` | L3247 L3643 L3644 | 15 | each kind of prompt is whole at 100, 125 and 160 % and lies over nothing; the key does what the line says | a story's own question, when none is up |
| `mapyoung` | L3621 L3628 | 5 | "Opens at" on closed lands, no journey there; walked over a border, the map says where one is still counted | |
| `uses` | L4268 L4270 L4452 | 90 to 120 for all lands | each use that offers the key leads to something, and no page is empty | hunts, lairs, caves, things inside houses, sound |
| `roomlamps` | L5580 | 8 | no lamp burns a white patch on a wall (`room-lamps-off-the-wall.patch`) | |
| `sageseat` | L1992 | 2 | one sits before the Sage, facing him (`seat-at-the-sage.patch`) | |

L0035 is the first six rows together. `-land a,b` keeps `uses` to some lands, `-land a` keeps `duskfar` to one.

**State.** Compiled outside Unity on f3fc6fe3, together with the three other patches of prep-code and the six of living-world for World-e4. Nothing has run in the game.

**Expect a FAIL today** in `promptlook`: a message told while another stands takes its place, so of three told within a second the first two are not readable. That is the game, not the check (L3643).

**Saves**
- `submitted`: `node unity/tools/own-sect-save.cjs <folder>`. It does for `tabcloses` and `pagefalls` too.
- `mapyoung`: `node unity/tools/young-save.cjs <the pack's engine.js> <folder>`.
- `uses`: a throwaway save, with `-journey`. Without it most lines outside the land one is counted in offer no key. It spends that save's spirit stones.
- `promptlook` presses the use key, so a throwaway save too.
- `noshared`: `AscendantDao.exe -savecheck noshared -shared <a folder that is not there> -out <folder>`. No save is opened.

**The same save closed, opened and on the web** (L3507 L3834 L3911 L4034 L4485)
`node unity/tools/keep-round.mjs --exe <AscendantDao.exe> --shots`, about 40 minutes, or `--only web` (10), `lands` (25), `cave` (5). It makes its own saves and writes `unity/out/keepround/result.txt`. The web part takes one find, one beast and one journey in the game, opens the save with the website's own code, asks for the same again, and opens it in the game once more: each counted once. Then the next life. The website's code is run without a browser.

**L3836** needs nothing new: `-savecheck sites -from <metres>` already walks in to every kept place.

**In the log.** `pagefalls` writes two lines with "Exception" on purpose.
