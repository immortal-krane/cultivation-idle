# One short form a group (29 December 2026)

Part 1 is for groups that are built (L3997): what was wrong, how it was seen, what was made, on which part of the game, how it was tested, pictures before and after, cost, what is left.
Part 2 is for what is still open (L4506): what it waits on, when it is good enough, how that is seen. Row numbers and tests in full: `rows.json`, `../TEST-RESULTS.md`, `../PERFORMANCE.md`.
"No pair" means nobody took a before and an after from one spot. Costs are the 29 places in quiet on the main PC. Sound was heard by nobody.

## Part 1: built

| Group | What was wrong, and how it was seen | What was made; the system it sits on | Tested | Before and after | Cost | Left |
| --- | --- | --- | --- | --- | --- | --- |
| How one moves (C1, C2b) | stiff walking, camera and landing; `moves` with the old movement fails every new line | walking, camera, flying, called mount; `Rig`, `Mount` | `moves` 42/0 on C2b, 48/0 on F2 | no pair; the check plays both ways | with all of C2b: 4.64 ms against 4.58 | bank and full street untried; how it feels is the owner's |
| Doors into the engine (C2) | trade, requests, teahouse and sects only on the website | one page a person or place; `src/steam/door*.ts` | `doors` 53/0, `doors-folk` 132/0 | none before | as above | words to be read; by hand |
| Insides of houses (B2 to C2b) | doors that did not open; camera in the wall | a room behind each kind of door; `RoomPlan`, `RoomTour` | 197/8 on C2b, 347/10 on F1, 330/17 on F2: camera too near for a moment | no pair | not timed indoors | the camera's new turn brought nothing and goes out |
| Lands of 24 December (B3) | gaps, cut roads, places out of reach | sixteen lands built again; `steamworld`, the plans | 1,094 sites, 1,034 ways and 738 roads walked in the editor | `overhaul/before-after/pairs-1..3.jpg` (18 to 24 December) | b3b is the base line, 4.58 ms | many built again on 28 December |
| Herds and small animals (C2b, D1) | empty grounds; beasts all alike by day and night | grazing, sleep, small ones; `Herd` | `herdlife` 14/0 | no pair | with and without: the same | none drinks; no water in reach |
| Shelter and weather (C1, F2) | people stood in the rain; storms read as fog | shelters, heavier rain and dust; `Weather`; the check is `ShelterTour` | 15 and 15; counter-check fails as it must; weather 18/0 | rain on F2 beside F1 in `f2/JUDGED.md` | 0.1 to 0.2 ms at most | rain wets paving alone, not cloth |
| Terrors: lairs, ways of fighting, what comes after (D1 to G1) | Kunlun's could not be met; one blow for all | warning before a blow, ways by kind, a tale and an empty lair after; `Hunts`, `HerdWays`, `BlowRings` | all sixteen met and fought on E1; `gone` in 16 lands; paid once | `e1/before-after`: Kunlun's pillar | all of D1 against C2b: 4.63 ms and 4.54 | Grandfather Reef not felled in that run; feel is by hand |
| Stories (C2b to F1) | two lines never passed | waits for the slain terror; `Stories` | all pass in 16 lands on E1b | none: words | none | to be read by the owner |
| The home hall (E1) | the home was a page | a hall one walks in and arranges; `Abode` | `home` 94/0 on E1; again on F1 | none before | not timed alone | other rooms, garden, visitors |
| Light (D1, E1, F2) | burnt walls and shop lanterns; 24.0 at 20:00 | light from the lantern's own place; `LanternSet`, `DayLight` | shop walls 2.4 to 8.0, 9 allowed; doors at dusk f2 | f2/cloud-door and fens-door beside b3b | 0.09 ms at most | three milder places (L5580) |
| Mines, caves and lairs (D1 to e1) | flat ore, short holes, two lairs without an inside | loops, side rooms, ice cave, noon tomb; `CaveLamps`, `CaveWater` | `under`, `lairs` 0 wrong | `e1/before-after`: the stream in Soul Valley's mine | mines set up in 0.2 to 56 ms | light at the mouths is grainy |
| Water (C2b, F1) | zigzags on lava and ice falls; still sea | calmer sheets, sea by hour and storm, bow waves; `Waters`, `StirredWater` | `f1/f-water-1`, pictures in `c2b/water` | no pair | mirror pool 1.1 ms, there only | far water from 200 m |

**Nothing that worked was taken away (L4036).** Compared 29 December from D1 to E1, F2, World-e2 and `steam-lore` of today: kinds of check 36, 38, 38, 39, 39, none lost; pages the game can open 45, 46, 46, 202, 203 files, none lost; game scripts 190, 195, 220, 370, 376, none lost; places of the lands 258 by name in F2, World-e2 and today, none lost. A count says that it is there, not that it works: that is the rounds' work.

## Part 2: open, by what closes it

| Group in OPEN-BY-WHAT-CLOSES | Waits on | Good enough when | Seen by |
| --- | --- | --- | --- |
| One picture | World-e3 and its tour | the thing is in the picture without being looked for, stands on the ground and fits its land | one still a row, opened at full size by somebody who did not build it |
| A run that exists | World-e3 | no FAIL that is the game's; for a place also: reached on foot, its line said, its one action done | the log, and one picture of each |
| A run nobody had written | `prep/checks/e3-more-checks.patch` in a pack | the route walked end to end, nothing stuck over 3 s, no picture inside a wall | the log and a picture every hundred metres |
| Code only | prep-code or living-world; call Wednesday 14:00 | its own check passes and fails with the change off; frame times no more than 0.1 ms worse at its place | the check both ways, one picture |
| A kit piece or a land | structures or lands-6-8; layouts Wednesday 14:00, set closed 16:00 | the piece within its triangles; the land builds with 0 errors; no kept place moved; roads and ways not cut | the build's report, `sites` in that land, one picture by day and one at dusk |
| The owner: words | play-guide's sheet | the owner said yes, or changed them | the answer, in OWNER-DECISIONS |
| The owner: listening, by hand | World-e3 on the owner's PC | the owner says so; no log can | the answer |
| Quiet | nobody at the PC, no other Unity | middle under 8 ms, no single picture over 33 ms, no place more than 0.1 ms slower than the pack before | three runs by turns, a cold one thrown away |
| Not before Thursday | the reason stands with it | as its kind above | as its kind above |
