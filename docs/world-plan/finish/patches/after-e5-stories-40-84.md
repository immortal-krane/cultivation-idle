# The small stories 40 to 84, for the pack after World-e5

Patch: `after-e5-stories-40-84.patch`. It applies to `steam-lore` before and after the World-e5 story patches. The owner said yes to every
line on 29 December 2026. The numbers 57 and 80 have no words, and 84 is the way in which 67 is played: 42 pieces, 154 lines.
**Written and read by the checker only: not compiled, not played.** Nothing is paid, asked for or kept in the save.

| File | What |
| --- | --- |
| `Stories.Second.cs` | the 42 pieces. 1 to 39 go into `Stories.First.cs`; `Book` in `Stories.cs` then needs `all.AddRange(First)` |
| `Stories.cs` | the shared hook: several `needs`, `unless` and `after`; `not` (one thing or the other); `later` (hours gone by); `on` (another land); `things`; `then`; `waits` |
| `StoryTour.cs`, `story-check.py` | go to a beat's own land, let the hours pass, see that the other choice stays shut (`-other` plays it), and write WAIT for what is shut |
| `unity/tools/stories.mjs` | checks names, places, seats and people without Unity; `--words <file>` holds each line against the owner's answers |

What somebody says in a small story waits for the next talk while another line is still to be told, so nobody says three things in a row.

## Open: 19 pieces
40, 41, 42, 46, 48, 49, 50, 51, 56 (without the chair), 59, 61, 62, 63, 66, 68, 71, 81, 82, 83.

Runs, one land at a time: `python unity/out/handover/stories/story-check.py <name> mirageSands` and so on for `leviathanCoast`, `soulValley`,
`venomJungle`, `ghostlightFens`, `cloudpiercer`, `southernWilds`, `azureFoothills` (68 goes on through five lands) and `kunlun` (71 goes on to
Azure). 62 and 63 need the land's terror beaten: `slain cloudpiercer`, `slain southernWilds`. 50 needs it alive, so `soulValley` without `slain`.
To be seen in the first run: whether the engine lets people be met in a land the save has not travelled to (68).

## Shut until the thing stands: 23 pieces, and the chair of 56
A position marked * is only a proposal. Whoever builds the thing takes out the `waits` words and puts the real position in.

| No. | Thing | Land | Where (east, north) | Beat |
| --- | --- | --- | --- | --- |
| 45 | the stern (`wreckStern` is in the kit) with a goose carved on it; the plan has `wreckBow` | leviathanCoast | 10676, 563 | `patientGoose/stern` |
| 44 | weed in the Tide Bell that goes away | leviathanCoast | 10868, 1060 | `clearingBell/weed` |
| 47 | a small flag that stands up when it is set | soulValley | -1986, 3109 | `lastFlag/set` |
| 52 | a tame beast of today, sitting by the pool under the falls | venomJungle | 5147, -4619 | `sheMovedOver/pool` |
| 53 | a green thread in the water at Fernwater, and a pool above it that this stream runs from | venomJungle | 5058, -5131; pool * | `tastesOfMud/water`, `gap` |
| 54 | a tide post with marks, and its old hole two steps up the beach | thousandIsles | 8806, -2000 * | `rudeToIt/post` |
| 55 | a lantern with one open side, and a brush, on a bench in the lamp hall | ghostlightFens | -2268, -5116 | `nearlyReady/bench` |
| 56 | a plain chair turned to the water, on worn boards (a closed sedan chair on stone stands there) | ghostlightFens | -905, -6459 | `leftEarly/chair` |
| 58 | names cut at three landings, a chisel at the fourth | cloudpiercer | 8572, 3078; 8486, 3120; 8574, 3162; 8490, 3204 | `roomForName` |
| 60 | the pine bridge with one plank out, and whole | cloudpiercer | 8783, 3279 | `outOfHabit/plank` |
| 64 | a nest with eggs in the reeds | southernWilds | 7935, -6470 * | `begunToKnock/nest` |
| 65 | a cut stump with a thorned shoot | southernWilds | 7845, -4935 * | `countedTrees/stump` |
| 67 | a pit, and a fence with two loose lengths, at the plot at Reedmere | southernWilds | 8133, -6405 *; 8145, -6413 * | `pathFirst/pit`, `fence` |
| 69 | two cups of tea | kunlun; cloudpiercer | 8261, 1031; 8942, 3181 | `sameCup` |
| 70 | Pedlar Fan with a barrow, in another land every few days (a person of today's models, and code) | six lands | open | `pedlar|fan` |
| 74 | a singer (a person of today's models) | redDust | open | `singer|redDust` |
| 75 | one gravestone without letters at the edge of Banner's Rest | fallenBattlefield | 2431, -3850 * | `beenTold` |
| 76 | a book on a bookstall | redDust | 2392, -1230 * | `everybodyKnows` |
| 77 | Kettlefold: six houses, a board, four or five people | kunlun | 5731, 520 * | `kettlefold`; its line on Core Formation also needs a way to ask the realm |
| 78 | no new thing: the builder's list of where burners, chess boards, notice boards and graves stand | any | list `Things` | `withOnesHands` |
| 79 | the ruined temple, its smoke, the way down, the room, the one who sits there | azureFoothills | the ridge over Cloudrest, open | `cameFor` |
| 43 | a low sound, three times | leviathanCoast | 10693, 1374 | the owner has to hear it |
| 72, 44, 73 | a note for the Tide Bell; for 73 one for each of the four bells | four lands | the bells | the owner has to hear them |

Better with, and open without: five shallow holes at the Half-Buried Gate and footprints in the tomb's mouth (40), a list, a seal and a sheet on
the yamen's desk (48, 50), three small plants (51), a folded bag at the hut (59), a blue thread on an umbrella (61), ten marks in the stone (62),
a stick and a page among the roots (63).

A choice made and a thing mended last until the game is closed: the save has no place for them.
