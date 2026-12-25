# E1, second part: four mends after D1's five causes (prep-code, 2026-12-25)

Cut on main as it is with E1's first part and Fights 6 in. Put on in this order; all in `prep/faults/`. **Proven:** they go on in this order, compile together and with each one left out (game, editor, pack), and come out again byte for byte (`together.cjs`: ALL PASS). **Nothing was run in the game.** No save, reward, damage, price or pace is touched, and no new words for the player.

| # | Patch | What it does | Check that shows it |
|---|---|---|---|
| 1 | `page-in-fight` | `keep` and `hunts` (`-den`, `-perch`, `-feel` too) FAIL with the page's title when one opens by itself in a fight, or within 30 m of a terror. It is then shut, so the rest can still be tried. The page the den check opens itself does not count | On a save with no `cycles = 50`: FAIL with a name. On the mended save: "no page opened by itself in the middle of a fight" |
| 2 | `terror-no-way` | After 20 s without a way in, a terror or king stands at its place when nothing of it would be in sight (nine places round its whole length at three heights, and by sun or moon its shadow too), its nearest end is 8 m or more from them and 2 m from the lens. Same ground test as today | `python hunts/lairs-check.py --lairs cloudpiercer --only den`: "is at its place ... nothing of it or its shadow was in the picture", judged by points all through what is drawn, not by the rule's own points. At any lair the same with `-noroad` added (as if no way in; the patch teaches the script that word): "came once their back was to its place" (LOOK if it came before the turn: something hides the place); without the patch it walks in, or the line is missing |
| 3 | `height-seats` | "height" from 15 m instead of 20 | `sites -land azureFoothills`: 3 kinds of ground, FAIL today |
| 4 | `lantern-heights` | Counts why nobody stands there; one log line for each land after a minute. The check stands at low places with heights in reach | `wonders -only far`: a LOOK line for each land with the counts; "in ... of 3 lands", 0 today |

## 2. What the log will settle
`[Hunts] nowhere out of sight yet ...` (every 30 s, as today) and the new `is at its place ... for no way in was found` now carry the counts: no ground, too near, in sight, cannot stand, **no way on foot**, and three for its own place. At Cloudpiercer, "cannot stand" against "no way on foot" answers ground or road. The checks now look at the lair for 25 s and then turn their back to it: whoever goes on staring at it from close by still waits, as must be if it is never to be seen to appear.

## 3. The count, from the game's own height grid (`World.unity`), kinds as D1's `sites` run said them
| Land | Seats | "height" today | at 15 m |
|---|---|---|---|
| Foothills | 9 | 0 | 4 (Knoll 18.6, South 17.8, Patriarch 17.2, Summit 15.8) |
| Kunlun | 5 | 3 | 4 (Quarry 17.6 is new) |
| Ember Wastes | 5 | 2 | 2 |
| Cloudpiercer | 5 | 1 | 1 |
| Southern Wilds | 6 | 0 | 1 (Cape 16.2) |
| Venom Jungle | 6 | 0 | 1 (Sea 16.3) |
| the ten others | | 0 | 0 |

More than half only in Kunlun, which is a mountain and was over half already. So the rule changes, and `SiteTour` keeps asking for 3.

## 4. Where the lantern check stands, and Frostpeak
Of 1,500 places tried by reckoning on the built ground (slope and hills in between counted; trees, rocks and houses not). The game tries 120 a minute.
| Land | Where one arrives | New place |
|---|---|---|
| Foothills | 0 | `seatRiver` 126 |
| Frostpeak | 39 | `seatLakeIce` 150 |
| Red Dust | 0 | `fish_redDust_2` 100 |

**Frostpeak, likely, not proven:** 39 in 1,500 is about three chances a minute before trees and rocks are asked. The weather was held clear, so it was not that. The LOOK line names the rest.
**For the owner's side, not changed:** in Red Dust none of the named places has more than 10 in 1,500, so a player there will hardly ever see the lantern. The height asked (14 m) is why.
