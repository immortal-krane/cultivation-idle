# A friendly bout that is fought, not read

Three patches of 28 December 2026. All are in: the engine with `4a7781c5`, the client and the Moon Duel with `158aaf18`, where one missing `using` was added. Do not apply them again.

| Patch | Whose | What |
| --- | --- | --- |
| `friendly-bout-engine.patch` | ex-shared | a rung may have a `look`; choosing how to meet them then answers with `bout` instead of deciding |
| `friendly-bout-client.patch` | the expansion | `FriendlyBout.cs` (new), hooks in `Folk.cs`, two numbers and a switch in `Sparring.cs`, one line in `Walker.cs` |
| `friendly-bout-moon-duel.patch` | lands-c, once the first is in | `look` on the first six rungs of the Moon Duel in Blackwind Marsh |

**What the player gets.** At the Moon Duel one asks for a bout and picks who and how, as now. The page closes, that disciple steps up four metres away, and one draws and fights. Then the page says what it says now, and pays what it pays now: once for each rung, five bouts a day, nothing for losing. Old Mo Dao stays a page: only `discipleMale` and `discipleFemale` have the sword's movements, and he is an old man.

**How many blows.** Out of the two numbers the page used: how good they are (`edge`) and whether the way was right. Little Kui the right way: two blows for him, seven for you. Mistress Bi the wrong way: six for her, three for you.

**Leaving.** Walking off after the first blow is losing. Never drawing for 45 seconds, or walking away before it began, is no bout. Closing the game in the middle leaves nothing behind.

**Other lands** need only `look` on a rung whose person is a disciple. No townsman, elder, wrestler or animal can be fought so. Kunlun's yard (sticks), the Pang ring (blunt spears) and the belts of the Southern Wilds stay pages: there is no body or movement for them.

**For ex-shared to weigh.** The page asks how strong the player is; the hand does not. A clever hand can climb sooner. It gives nothing twice, so the harm is a rung reached early.

## Checked

Engine: `spar.test.ts` and `ladder.test.ts` on a copy, 12 of 12, two of them new; the types of the changed files are clean. All three pass `git apply --check`.

**Compiled, not seen in the game.** To look at in Unity: the rival stands and does not slide; the blade is in their hand; two blows end Little Kui; one can walk again after losing; the sword of the player is not lost; the Moon Duel's stage has four metres of level floor.

New words, for `WORDS.md`: see `friendlyBout` there.

**The ground at the Moon Duel.** From the stand where one asks (-2241/-3224) it rises 0.2 m in four metres to the west and to the north, and nothing stands there; to the south it falls into the water. The client tries 4.2 m first, then 3.2 and 2.4, all round. Reckoned from the last dry run (24 December), not seen.
