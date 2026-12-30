# Do the hints point the right way?

Written 2026-12-22, and brought up to date the same evening with the lands as built. Paper check only: nothing was changed, built or walked.

**Since the first version:** 15 of the 16 lands are now measured as built. Every "expected" place was where the plan said. **No verdict and no ready line changed.** Only the Battlefield of Fallen Gods still waits for its rebuild.

## The short answer
- **Hidden places: 11 of 16 hints point the wrong way on Steam**, 1 is half right, 4 are right. Four of the 11 are wrong on the website too.
- **Townsfolk and monster text: 4 lines are wrong**, 3 of them in both games.
- **Secrets: 1 text is wrong on Steam and 2 are loose.** Landmarks have no hint, so nothing to fix.
- **Side stories: 2 lines are wrong and 1 is doubtful.** Every other story line with a direction is right.
- **Do not change the Watcher's Platform to "West".** On the website the tree really is east. The line below is true in both games.

Every shared line below has no compass word in it, or one that is true in both games. So one change mends Steam and leaves the website right.

## How it was checked
- **Steam, 15 lands: built.** The newest build reports, `unity/out/<land>-report.txt`, of 21 and 22 December.
- **Steam, Battlefield of Fallen Gods (14): expected.** Its report is of 18 December, before its new plan. A rebuild can still move its places.
- Ghostlight Fens, Cloudpiercer and the Southern Wilds are built but not yet in a pack, so nobody has seen them in the game.
- Second-round plans for Soul Valley, Venom Jungle and the Thousand Isles are drafted and not built. If those lands are built again, look at their lines once more.
- **Website:** its own layout code was run for all 16 lands, and the places read from it.
- Directions are from the middle of the land's main town. On the website a land is only about 240 m wide, so its distances are small.

## 1. Hidden places (`src/data/hiddenPlaces.ts`, shared)
Players read this line when a treasure map marks the place.

| Line | Place | It says | Steam | Website | New line for both games |
| --- | --- | --- | --- | --- | --- |
| 37 | Shrine in the Reeds | Far into the reeds, west, where the frogs go quiet. | south-south-west, 410 m | **north** (wrong too) | Deep in the reeds, where the frogs go quiet. |
| 40 | Glass Field | East and far, where the sand was melted into a mirror. | south-south-west, 1.5 km | **north-north-east** (wrong too) | Far out, where the sand was melted into a mirror. |
| 43 | Bell Under the Ice | Up on the western shoulder, where the wind rings. | south-east, 240 m, in the lake | west-south-west, right | Down in the old ice, where the wind rings. |
| 49 | Stone of the Last Word | North-east, on the slope the mourners do not climb. | due east, 1.5 km | north-north-east, near enough | On the slope the mourners do not climb. |
| 52 | Hanging Garden | West, under the tallest canopy, look up. | **east**, 2 km | **south-south-west** (wrong too) | Under the tallest canopy. Look up. |
| 58 | Miller's Silent Wheel | Up the western brook, past where the willows end. | north-east, 330 m | west, right | Outside the town, past where the willows end. |
| 61 | Debtors' Well | East of the walls, where the city throws what it does not want. | south-west, 420 m | **north** (wrong too) | Outside the walls, where the city throws what it does not want. |
| 64 | First Step | North, the highest ledge of the ruins, toward the sky. | east, 1.2 km | north-north-west, right | The highest ledge of the ruins, toward the sky. |
| 70 | Island That Breathes | East, the smallest island, which is not always there. | south-south-east, 1.4 km | south-east, near enough | South and east, the smallest island, which is not always there. |
| 76 | Well Into the Sky | North, on the saddle, where the clouds are below you. | east-north-east, 530 m | north-north-west, right | On the saddle, where the clouds are below you. |
| 79 | Watcher's Platform | East, the oldest tree the hunters will not cut. | west-north-west, 840 m | east, right | The oldest tree the hunters will not cut. |

**Half right, line 34, the Hermit's Empty Cave:** "Behind the sect, west of the plateau, where the cloud sits lowest." West is right in both games. On Steam it is not behind the sect: it lies between the town and the sect (north-north-east of town, 730 m).
New line: "West of the sect, where the cloud sits lowest."

**Right in both, leave alone:** the Drowned Gate (46), the Banner That Will Not Fall (55), the Caravan That Arrived (67), the Bridge of Lanterns (73). As built: the Gate is east-north-east, 1 km, the Caravan north-west, 1.9 km, and the Bridge west, 1.5 km. The banner stands east-south-east today, and should stand east once land 14 is rebuilt (expected).

### If you want Steam to keep a direction
Four of these are over a kilometre away, so a compass word helps there. These lines are **Steam only**. They need a small addition in `src/steam/`, because the text now comes straight from the shared file.
- Glass Field: "South and far, where the sand was melted into a mirror."
- Stone of the Last Word: "East, on the slope the mourners do not climb."
- Hanging Garden: "East and far, under the tallest canopy. Look up."
- First Step: "East, the highest ledge of the ruins, toward the sky."

## 2. Townsfolk and monsters (shared)

| File and line | It says | Where it really is | New line for both games |
| --- | --- | --- | --- |
| `src/world3d/talk.ts:170` | A herbalist went up the cliffs east of town with a rope I would not hang washing on. | Hua Lian. Steam: west-north-west, 970 m. Website: east, right. | A herbalist went up the cliffs outside town with a rope I would not hang washing on. |
| `src/world3d/talk.ts:177` | The Palace on the hill buys what nobody else will sell. Do not ask what for. | Blood Moon Palace. Low ground by the water on Steam (2.7 m up), an island on the website. No hill in either. | The Palace on the water buys what nobody else will sell. Do not ask what for. |
| `src/world3d/talk.ts:233` | The Toll King says he keeps the west road safe. From whom, nobody has ever asked him. | The Toll Fort. Steam: east-south-east, 740 m. Website: south-south-east. | The Toll King says he keeps the toll road safe. From whom, nobody has ever asked him. |
| `src/data/combat.ts:1030` | He took the old fort on the west road and charged for passing it. | The same fort. | He took the old fort on the trade road and charged for passing it. |

The rest of that `combat.ts` line stays as it is. Every other townsfolk line with a direction or a distance is about the weather, or fits.

## 3. Secrets (`src/data/explore.ts`, shared)

| Line | Secret | It says | The trouble | New line for both games |
| --- | --- | --- | --- | --- |
| 554 | Grave robber's stash (found text) | In the reeds at the oasis edge, a robber's bundle: ... | **Wrong on Steam:** it is on the east shore, 1.9 km from the oasis. Right on the website. | In the reeds at the water's edge, a robber's bundle: ... |
| 604 | Climber without the stair (hint) | ... and climbed the cliffs beside it instead. | Loose. Steam: 1.5 km from the stair. Website: the far side of the land. | Someone thought the stair was for the patient, and went up the cliffs their own way instead. |
| 515 | Smuggler's jar (hint) | Smugglers watched the city gates from a hill outside the walls, ... | Loose on Steam: the hill is 1.9 km from the city. | Smugglers watched the roads from a hill outside the walls, ... |

"..." means the rest of the line does not change.

**The hunter past the last cord:** settled. The land is built, and his bones now lie 860 m south of the last cord, on the far side of it from the town. The hint needs no change.

## 4. Side stories (`unity/AscendantDaoSteam/Assets/Scripts/Game/Stories.Book.cs`, Steam only)

| Line | It says | The trouble | New line |
| --- | --- | --- | --- |
| 64 | Owe a dead man, and you walk out past the east gate. | The well is south-west, and the city has **no east gate**. Its gates are north, north-east, south-east, south, south-west and north-west. | Owe the city and you pay the city. Owe a dead man, and you walk out past the southwest gate. |
| 50 | There is a lamp in the reeds past the lookout. | Mu Chengfeng stands 100 m from the shrine. It is north-west of him, and no lookout is that way. | There is a lamp in the reeds, a little north-west of here. At the third hour it goes out, and then it does not. |
| 362 | From here you can see both banners at once. | **Doubtful.** The other banner is about 2.7 km away. Look from the seat once land 14 is built. | If it cannot be seen: "Two banners, one standing and one down. Nobody alive saw both, the day they were carried." |

**The other story lines with a direction were measured again on the built lands, and all are right.** That is lands 6 to 13, 15 and 16. The two lines of land 14 that point somewhere are still expected.

**Drafted stories (`prep/stories*.patch`): no wrong directions found.** The Watcher's Book says "west of here", which is right on Steam. `QUEST-DRAFTS.md:563` still says "east": that is the old draft, do not copy it back.

## 5. Could not be settled on paper
- **The Queen's Watcher** (`explore.ts:542`, `Stories.Book.cs:169`): the urn should be "at her back". By the numbers it lies 5 m from her middle, nearer her front. Look at it in the game.
- **The Rice Mother** (`explore.ts:485`): the bowls are "behind her". The report does not say which way she faces.
- **The fallen god** (`Stories.Book.cs:354`): "his head toward the sea". The report does not say where his head lies.

## What is left to do
1. The owner says yes or no to the shared lines. They change the website too, at its next release.
2. After that they are plain text swaps. No save changes and no land has to be rebuilt.
3. Steam needs its shared code packed again, and then a new pack, before the new lines show.
4. After land 14 is rebuilt, check the banner (55), the "both banners" line and where the fallen god's head lies.
5. If Soul Valley, Venom Jungle or the Thousand Isles are built again, check the Stone of the Last Word, the Hanging Garden and the Island That Breathes once more.
