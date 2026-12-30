# The owner's walk, stops w-9 to w-16, w-H and w-I, in World-e4

By lands-13-16, 29 December. The points are the owner's (section 4 of the answers, adopted in the coordinator's chat). **Nothing here has been played in World-e4 yet.** "By the code" means read in steam-lore d7897f7d, not seen. **The owner's verdict stays pending on every card, whatever these runs say.** prep-6-8 has the other stops.

## What is run

| Run | Who | What | About |
| --- | --- | --- | --- |
| `stops-e4-stops-9-16` | second PC | 57 views, some of them short films: `prep/views/e4-stops-9-16.txt` | 15 min |
| `road-stop-stairClimb` | second PC | the whole Long Stair at a run, up and down, a picture each 25 m: `prep/routes/stops-9-16.txt`. The older route `longStair` ends at the foot of the stair and climbs nothing | 5 min |
| `last-isle` | second PC | how far the island rises, that it carries whoever stands on it | 4 min |
| `last-skywell` | second PC, in `patches` | the shaft of the well, by day and night | |
| `last-lowmist` | main PC (expansion) | low mist, its cost | |
| sound | a person | the drum, the chime, the island's breath | |

All of the second PC's stand in `bash play.sh stops`, its first part. lands-13-16 judges the pictures and fills in the last column.

## Stop by stop

| Stop | The owner's point | What must be seen or measured | Known on paper | Only a person can say | Result in World-e4 |
| --- | --- | --- | --- | --- | --- |
| **w-9** Drowned Gate | the shell pattern is noticed from a natural landing | the two signs stand out in `w9-land-29`, `-wsw`, `-low` and on the last pictures of `w9-fly`; in `w9-near` they are clear | Seen in F2 from 6 m: clear, pale on dark stone. From the beach, 29 m off, never judged. They are about 1.6 m high, on the side that faces the beach | whether they notice by themselves | |
| | the solution is not disclosed | no line says that the shells are writing before one has looked | By the code: Du Zhanhun says "read what it still says", and the line about old characters comes only when one looks at low tide. That line says **lintel**; the shells are on the **piers** | whether that is too much | |
| **w-10** Lantern Rest | thin, local low mist by the water | mist over the violet river at night, none in the street | **Fails by the code:** on a clear night there is none. It lies only round sunrise and on misty days. The town has no water; the river is 540 m east | whether it is wanted in the town too | |
| | faces, lanterns, steps and roads stay readable | `w10-street`, `-2`, `-3`; and `w10-street-mist`, the same place on a misty night | | | |
| | grief and beauty | | | all of it | |
| **w-11** Mother Tree | scale, roots and approach reveal her | she stands over the crowns in `w11-camp` or `-air`; grows in `w11-run`; roots fill `w11-roots` | 73 m high. No look from the camp was ever taken | "as great as she should be" | |
| | no canopy hides the entrance | the hollow is seen from the way in `w11-75`, `-roots`, `-hollow` | A way under her is built. A tour could not enter: its cultivator had not made the journey | | |
| **w-12** Island That Breathes | the breath is seen against a steady horizon, the camera still | in `w12-breath` the island's foot moves against the sea line, which stays on the same pixel | By the code: 1.6 m from low to high in 14 s; 67 m off that is about 1.4 degrees, some 20 to 25 pixels of 1080. `w12-lotus` (263 m) will hardly show it | strange in a good way | |
| **w-13** Bridge of Lanterns | low mist in patches | mist on the fen at night | **Fails by the code**, as w-10 | | |
| | the next light and unsafe edges stay visible | `w13-end` shows at least three lights in a row, `w13-edge` the end of the boards; both also in mist | | | |
| | the chime draws one beyond the bridge | | By the code it sounds from the brightest light out there, 18 to 40 s apart, after dark, within 80 m | hears it, turns to it | |
| **w-14** Fallen God | the body is legible from the air | head, ribs, knee and hand can be named in `w14-fly`, `w14-air` | 148 m long; the raised knee is a piece of its own | "as huge as he should be" | |
| | the hand overwhelms on the ground, with things of known size | in `w14-hand-near` the hand goes past the picture's edge; a person and something man-made stand in it | A court is built at the hand. What stands there for size is to be looked at | | |
| **w-15** Cloudpiercer | changing views on the climb | the five `-out` pictures differ, none looks into rock or a roof's back | Five landings, 140 to 260 m; benches at 110, 170, 230, roofs at 140 and 200 | "a climb worth making" | |
| | a convincing sky in the well | `last-skywell`; `w15-well-noon` and `-midnight` | A shaft was put in; it is noon down there at every hour, on purpose | believes it | |
| | stopping and returning are practical | `road-stop-stairClimb`: PASS there and back, never stuck. About 500 m: 80 s at a run, 3.5 minutes at a walk, reckoned | One may also fly off from any landing | | |
| **w-16** Watcher's Platform | the drum is timed to the approach | the first beat comes while one still comes nearer | **Fails by the code:** it beats when one is within 17 m on the ground plan. Fast flight covers that in 0.6 s; on foot one stands still at 14.5 m | hears it as they come up | |
| | the platform rewards with a readable book | the open book in `w16-book-a`, `-b`; then "Read the watcher's book" is offered and gives its page | By the code: a page of the story, after the platform is found. The first pass over the prompt is `tasks-southernWilds` | worth the way | |
| | the value of each detour | the table below | | feels worth finding | |
| **w-H** Controller | movement, look, strike, camera speed at different frame rates, prompts | **UNTESTED: nobody here has a controller.** A pretended one in a check is no proof | By the code: every action has a button, the camera's turn is measured by time and not by pictures (down to 20 a second), prompts change with the last thing pressed | all of it | untested |
| **w-I** The whole game | a real player's word; where they lingered, got lost, felt repetition, wanted more | nothing to run | **Never taken from numbers**: no time, task count or pass says yes | all of it | pending |

## Mends that are known already

| Fails | Mend | Who makes it |
| --- | --- | --- |
| w-10, w-13: no mist after dark | In `DayLight.cs`: on clear nights let `Low` rise to about 0.45 after dusk in the Valley and the Fens, and only there; it stays on water and in patches. Then the night pictures again, with and without. Only if its cost is under 0.1 ms: that waits for `last-lowmist` | living-world (wrote the mist); in with World-e5, by the expansion |
| w-16: the drum comes too late | In `Wonders.cs`, WatchersPlatform: let it beat from as far off as one covers in about 3 s (17 m on foot, up to 90 m in fast flight), still once a visit. The far limit for the next beat (24 m now) must go up with it | living-world, or prep-code if it is full; the same way in |
| w-9: "lintel" and piers do not match | Say "piers" in the line. **It is a line the owner may have to see**: ask first | coordinator |

Anything else that fails in the pictures gets its row here after the runs.

## The hidden finds of these eight lands, by how far they lie from a road

The value of a detour is for the walker. What can be said on paper is its length; the reward is seen in the sittings.

| Land | Finds |
| --- | --- |
| Leviathan Coast | sea chest 128 m, the jaw's guard near the road, the hunter 276 m |
| Soul Valley | thirteenth stone near, quiet cairn 210 m, the kit 244 m |
| Venom Jungle | where the venom goes near, the Mother Tree's gift near, **a body cultivator 788 m** |
| Thousand Isles | pirate's chest 216 m, founders' jar near, diver 120 m |
| Ghostlight Fens | reliquary near, hollow near, traveller 156 m |
| Fallen Battlefield | the sword near, paymaster's chest 234 m, **the cairn 528 m** |
| Cloudpiercer | monks' jar near, pilgrims' cairn 292 m, **the climber 716 m** |
| Southern Wilds | hoard near, **the hunter 476 m, the egg box 492 m** |

The five in bold are over 400 m from a road: look there first for a detour that is too long for what it gives. "Near" means that the land's report gives no distance.
