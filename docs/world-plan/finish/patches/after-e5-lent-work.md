# after-e5-lent-work: the seventeen dead benches do something

By prep-code, 30 December. **C# only: the engine need not be built.** Nothing new in the save, no new words, no new pay. It fits after the whole of `set-6.txt`, with `after-e5-new-words-lent` or without.

**Files:** `LentWork.cs` (new, with its .meta), `Acts.cs`, `Folk.cs`, `HandScenes.cs`, `PlacesTour.Asks.cs` (the check), and the test `src/steam/works/benchOpens.test.ts` (new).

**The fault:** `Acts.Bench` knew only the nine crafts with a page of recipes. Mining, woodcutting, fishing and farming were dropped without a word.

| Craft | What a press does now |
| --- | --- |
| Mining (6), woodcutting (5) | Work begins where they stand, by the id of one of the land's **own** veins or trees: the nearest that they may work at. If they may work at none, the game says what the nearest asks for ("Not yet. ...") |
| Fishing (4) | If water lies within a cast, from where they stand or up to 6 m off, they turn to it and the bank's page of casts opens. If not, the land's nearest bank goes on the compass and its name is said. **A line is never let down on dry ground** |
| Farming (2) | The page of the player's own bed opens: a ripe one first, then an empty one. They kneel at a bed that stands there while they work |

**No second source.** The engine is asked about the land's own vein, tree or bed, by its id, so skill, level, time and yield are those of the ordinary spot. What comes away in the hand first is had once in three days, there and here together. A bed that grows something cannot be sown again. It ends when they walk away.

**One is hidden, and stays open in FAULTS.md:** "Fish it, by feel" at the Sunken Stream. Cloudpiercer has no bank to lead to. The button shows only if the game finds water there; its page keeps its other row. So that place may lose something it promises.

**Worth knowing:**
- "Work in the common field" (Farmer Xie) opens the player's own bed. There is no common field in the engine.
- Leading to a bank replaces the mark a player had put on the compass.
- Greeneye's ledge is some 30 m above its water, so there I expect the compass and not a cast.

## Proven, and not

- `npx vitest run src/steam/works/benchOpens.test.ts`: before the mend 19 failed, all seventeen among them; now 22 pass. It walks over every bench of every place, so a craft that opens nothing cannot come back.
- The test reads the C# lists and plays the engine. It does not run the C#.
- Compiled outside Unity with all 26 of `set-6.txt` and `after-e5-new-words-lent`: Core 37, game 425, editor 111, pack 425 files, 0 errors.
- **Not played in the game.** Whether water is found at Fernwater's jetty and Tidewatch's pier, and how the pick and the bed look there, only the game can show.

## What to play

| Craft | Place | The cultivator needs |
| --- | --- | --- |
| Fish | `venomJungle:townFernwater.jetty`, "Fish under the ferns"; if the compass answers, also `leviathanCoast:townTidewatch.pier` | Fishing open, level 1, some `bait_worms` |
| Mine | `redDust:townCinnabarCut.gallery`, "Practise at the old face" | Mining open; level 1 is enough for copper, 8 for cold iron |
| Wood | `azureFoothills:townCloudrest.mu`, "Cut up the elm for him", between 7 and 18 | Woodcutting open; level 1 for spirit wood |
| Farm | `fallenBattlefield:secondPlanting.heap`, "See to your fields from here" | Farming open, an empty bed, some `spirit_grass`. Reaping needs a ripe bed (Spirit Grass takes about 5 minutes) |

No tool has to be carried for any of them. Look at: the pick striking rock or the ground and not a person; the log in front and not on anybody's feet; the float on water; the bed gone after they stand up. Walk away in the middle once. Then go to the land's own vein of that ore: it must say it was picked by hand.
