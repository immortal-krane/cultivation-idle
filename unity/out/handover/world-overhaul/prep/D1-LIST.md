# D1: what the checks send back

By lands-13-16, 25 December 2026, from the packed game D1 (06:06, `92cd65bc`). Logs and pictures: `unity/out/overhaul/d1/`. The usual round and the costs are done (at the end). "Read" means from code and logs by a Sonnet helper; "by me" means I looked at the lines or the picture myself. Mends go into the pack after D1.

## The game is wrong
| Draft | What the player sees | Cause | Mend | Sure? |
| --- | --- | --- | --- | --- |
| `map-on-paper` | After a restart a town's mark on the compass has jumped (Willowmere: 56 m) | `Compass.cs:57` reads the mark back at the place's arrival spot, not its middle | Take the middle, for each kind of mark | Line seen by me |
| `water-stirs` | The water never stirs for the terrors of Leviathan Coast and the Thousand Isles | `StirredWater.Room` refuses water more than 8 m above the lair, and both lairs lie deep | Measure from the water's top over the lair | Line seen by me; the lairs' depth read |
| `fishing-boats` | The boats stop 176 m and 128 m out | Something solid or shallow by 10127 E 89 N and 9166 E 2308 S | Name what is there, move the points of the way | Place from the log, cause not |
| `wet-footprints` | Prints, but no furrow of the boat | `Wonders.Bank`: its first sample behind the stand is wet | Search further back for dry ground | Read, likely |
| `trades` | No smith at the forge, no hammering | `Crowd.Trades.cs:132` looks once from 40 m, perhaps before the forge is there | Look only after `ReadyRound`, as `Folk.Day` does | No smith: seen by me. Cause is a guess |
| the Pool of Lights (kit, `fens.py:344`) | The kerb may have holes where it looks solid; the walker stuck at 12 degrees | Boxes of the kerb do not meet | More pieces, or let them overlap. The lights themselves kept up | Read, one walk settles it |

## The check is wrong, or proves nothing yet
| Draft | Why | To do |
| --- | --- | --- |
| `angry-wood` | The save had not made the journey, so no beast was there. Its "quiet again" PASS proves nothing either | A save that has |
| `woods-kept` | Flown over a city: no wild tree to count | Fly over a forest |
| `ground-paint`, shore | Both shore views stand 28 and 46 m up with no water | Views at the waterline |
| `pool-mirror` | "It can tell" wants 60 points, the figure is smaller (23) | Fit the limit; the 0-points PASS is weak until then |
| `named-days`, Shang Yinniang | Probably stops for the check's own cultivator, who stands within 4 m of the way | Stand aside |
| `far-swords`, flocks, beasts, `steam-low` | Camera against a beam, a trunk or in a pine | New places for the camera |
| `cave-sights` | The cultivator stands before the thing named | Camera from the side |

By design: `steam-*` in d1-views-off, and `steam-*` and `sand-*` "0.0%" in d1-views (the ground test runs on every view).

## Not known
- `far-lantern`: none in three lands, no reason said. The check has to count why each place is refused.
- `closed-in-the-middle`, the Foothills fight: 1,104 strikes, neither side hurt. Does the check fail to fight, or does no blow land? The hunts and lairs of the usual round will tell the second.
- The stove bench is not laid down: known since B3a.

## To look at (seen by me on sheets)
- `summit`: "the cloud is below you", over a meadow with no cloud in sight.
- `water-stirs` at the Fens: before, rings and drawn back look nearly the same; the shore has a hard white edge.
- Map: names and marks under the filter buttons.
- Red Dust's kiln mine: too dark to see the broken jar.
- `sit-anywhere`: on the teahouse stool they lean far over the table.
- `heat-shimmer`: no difference seen in stills (helper).
- No picture yet: door lanterns (3), the wells and the dial (33, 34), the mount outside a small house (2).

## The usual round (07:50 to 11:28, all of it played)
Versions, 4 mortal and 16 qi stories, doors-folk, shelter, gaits, sites, rooms, lighter, calm, hunts, den, lairs. No exception in any count read.
- **Blows land.** In the same pack Greymane falls after 256 strikes in 126 s (`den`), and a wolf after 38 (`hunts`). So the still fight of `closed-in-the-middle` is that check's own trouble, or its save's; it goes back to its author.
- **Stories:** only the two known fails, `generalStands/laid` and `stairBreaker/after`.
- **`shangYinniang`:** the same 4.5 m again.
- **`seats-by-ground`:** 1 wrong of 1,094. The Foothills' 9 seats have 2 kinds of ground and the check wants 3; REVIEW-D1 said nobody had counted. Lower the number for that land, or move a seat.
- **`lanterns-off-the-wall`:** one house still gets too much light on a wall, `shopRichA` at -129 E, -83 N, 20:00 (24, 9 is the most). Two pictures of that house type (seen by me on a sheet) show no white patch; whether one of them is that house is not looked up.
- **Rooms:** the camera is too near for 0.2 to 0.6 s in 6 houses; all six were in C2b's list of 8.
- **Hunts:** the pictures "fight" and "burst" fail. A serpent stands between the camera and the cultivator (seen by me). C2b passed both, so it is to be run once more.
- **Lairs (new check):** 1 wrong of 54. At Cloudpiercer the Stair-Breaker did not come: the log says "nowhere out of sight yet to come from", with the cultivator standing still on open ground 14 m off. Whoever waits there would wait on. To be settled: a further place to come from, or appear after a while.
- In several lands the lairs check says LOOK, "never drew back" or "did not come for them": fighting those terrors is not proven by it.

## The five open causes (a Sonnet helper read code, logs and saves; judged by me)
1. **The still Foothills fight and "never drew back" in the lairs: one cause, the check's save.** `keep/lair-save.cjs` sets no `stats.cycles` (`newborn.cjs` and `terror-save.cjs` set 50; seen by me). After three cycles a new page opens, no tour closes it, and with a page open neither side fights. So the fights with the terrors in 15 lands are **not proven yet**. Mend: `cycles = 50` in that save; both tours FAIL when a page is open in a fight.
2. **The Stair-Breaker** finds no way in: every place tried for 25 s was refused, by ground or road (which of the two is a guess). A player who stands near its place and looks at it would wait on. Mend: after 20 s without a way, let it stand at its place as soon as nobody sees that spot and they are at least 8 m off; count the refusals in the log.
3. **The Foothills' seats:** "height" asks 20 m above the ground round it; the Knoll has 18.6, the South seat 17.8, the Patriarch's 17.2, the Summit 15.8. Mend: 15 instead of 20, once it is counted that in the other lands not nearly every place becomes "height"; else let the check want 2.
4. **The far lantern:** where the check stands in the Foothills and Red Dust the highest ground in reach is 3.4 and 1.3 m over the eye, 14 are asked. Frostpeak has places enough and is refused later, not known why. Mend: a line that counts each refusal, and a standing place with heights in reach.

**Played again on D1 with the mended save (12:01, `d1/keep2.txt.log`): 0 wrong of 16.** Greymane falls, the wound is in the save when the game is closed in the middle, the bounty is paid once and it stays dead. So cause 1 is proven for the Foothills. The lairs are played again on E1 with the same save.

## The costs (12:36 to 16:23, in quiet): all hold, nothing comes out
| Draft | Limit | Measured |
| --- | --- | --- |
| All of D1 against C2b, 29 places | | +0.09 ms (99 of 100: +0.19) |
| `ground-paint` at the forest edge | 0.1 ms | 0.0 |
| `woods-kept` at the forest edge | | 0.0, flying too |
| `pool-mirror` | about 2 ms | 1.1, at the pool only |
| `cloud-banks` | 0.3 ms | not to be told from none |
| `sand-drift`, storm too | | 0.0 |
| small ones on a hunting ground | | 0.0 |

The two hours: passed. Numbers in `TEST-RESULTS.md`.
