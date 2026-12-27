# What still lacks a look (round F, 26 December 2026)

Everything here runs on `Builds/World` (E1b) unless it says otherwise. **Do not start before the coordinator says so.** Every other open row of the ledger waits for a build, a pack, paper or the owner, not for a look.
Run from the repository's top folder in Git Bash. Each command plays one game behind other windows, on a throwaway save. Results go to `unity/out/overhaul/f/<name>/`.

```bash
export PACK=World FRONT=0; V="$(cygpath -m "$PWD")/unity/out/handover/world-overhaul/prep/views/f-look.txt"
Q="python unity/out/overhaul/c1/quiet.py"; H=unity/out/handover
```

## A. One sitting, nobody needed (A1 is most of it)

| | Command | Settles |
| --- | --- | --- |
| A1 | `$Q tour overhaul/f/sites -savecheck sites -shots` | A picture of all 1,094 places, each seat with its signs (reckoned from the tour's own waits: about an hour and a half). L1275, L1276, L2269, L2351, L2438, L3421, L3442 (grounds), L3466, L3908 |
| A2 | `$Q tour overhaul/f/herd-wilds -savecheck herdlife -land southernWilds -shots` | Night kinds, young ones: L3161, L3163 |
| A3 | `$Q tour overhaul/f/rooms -savecheck rooms -from 8690,-2500,2.2 -only diversHouse -shots`, then `-from 2350,-3790 -only campPavilion,campTent -shots` (without `-from` only Azure's doors are there and nothing is played) | The two kinds of room not among E1's at dusk, and the woman's seat: L5541, L5542, L5631, then L0039 |
| A4 | `$Q tour overhaul/f/views -savecheck views -views "$V"` | 32 views: sand from 60 to 400 m (L2456), coral (L2466), ice (L1965), prints in snow (L1968), the sword court (L2047), the lintel at 4:30 (L2236), tall green (L3552, L1281), flight over the full street, into cloud and past a cliff (L3570, L3572, L3554), a breath of the island (L2493), Frostpeak's bridge, pavilion and terrace (L1278, L1951) |

The view points in `f-look.txt` are taken from the land plans and older lists; none was tried. If one stands in a tree, move it and play that one again with `-only <name>`.

## B. The check itself must learn it first (code, so with the next pack)

| What the check lacks | Rows |
| --- | --- |
| `LifeTour`: stand beside the keeper's hands, not before the table | L1521 |
| `ActsTour`, `CavernTour`: one picture at the stroke, from the side | L3220, L3240 |
| `HuntsTour`: one picture 0.1 s after the blow lands | L3449, L3450 |
| `HuntsTour`: fight each land's king once | L3442, L0047 |
| `StirTour`: come near the lair and wait, nothing told, until the water stirs | L1739 |
| `LongTour`: a house, a talk and a fight at every stop | L4461 |

## C. A save or a screen of its own

| | Command | Settles |
| --- | --- | --- |
| C1 | `FRONT=1 $Q run $H/hunts/lairs-check.py --lairs soulValley,venomJungle,thousandIsles -shots` (nobody at the PC) | Pictures of the Magistrate, the Grandmother and the Reef: L2276, L2358, L2444; great beasts by night in L3446 |
| C2 | `for s in "1280 720" "2560 1440"; do set -- $s; D="$(cygpath -m "$PWD")/unity/out/overhaul/f/size-$1"; mkdir -p "$D"; unity/Builds/World/AscendantDao.exe -screen-width $1 -screen-height $2 -screen-fullscreen 0 -testcultivator -account "$D/acc" -out "$D" -logFile "$D/log.txt" -savecheck moves -shots; done` | The words on the screen at two more sizes: L3630, L3637, L3641 (map and pages, and text at 1.6, by hand in E) |
| C3 | `$Q tour overhaul/f/calm -savecheck lastlands -only clouds -calm -shots` then `$Q tour overhaul/f/calm-weather -savecheck weather -calm -shots` | Clouds and storms in the calm view: L3579 |
| C4 | `$Q run $H/stories/story-check.py f-tales southernWilds ghostlightFens -- -shots` | The Wilds' and the Fens' tales once more: L0038 |

## D. In quiet: no other program at work, nobody at the PC

| | Command | Settles |
| --- | --- | --- |
| D1 | `$Q tour overhaul/f/stream -autotest -bench stream -regions 3` | A flight at 30 m/s over the nearest three lands and home, picture times and memory: L3760, L0098, L3745; towns coming in: L3739, L3740 (by eye while it runs) |
| D2 | `$Q tour overhaul/f/woods -autotest -bench wilds -census`, then again as `woods-nodense` with `-try nodense` and as `woods-noink` with `-try noink` | Draw calls by the forest, thick grass and the ink by themselves: L3735, L3748, L3747 |
| D3 | `$Q tour overhaul/f/market -autotest -bench soak -seconds 120` | The market street by itself: L3741 |

The benches were read in the code (`Bench*.cs`), not tried on this pack; their numbers land in `frametimes.md` in the run's folder.

## E. By hand, a person at the keys (on a test save, never the owner's)

- **A walk, about an hour.** Cloudrest's narrowest lane in the evening, five minutes (L1160, L0893, L0894, L3538); a stall with a buyer beside the seller (L0895); up and down a tower's stair, a bank, steps, porches, a wood (L3533 to L3537, L3546, L3547, L3550, L3553); each of the three sects from the nearest town (L1242); the bell from Frostmarch Hold, sit and strike (L1212, L1214.3); people coming home in Azure and Venom (L0037).
- **The mount and the sword.** Called over a bridge, on a slope, at a cave's mouth, near a fight, left waiting (L3589, L3591, L3593 to L3595); speed, turning, a landing on each ground (L3567, L3568, L3573).
- **A fight.** In a thick wood, on a bridge, a wound in the middle of a step aside, a burst, one death and the way back, what a kill gives (L3449, L3452, L3453, L3457 to L3460); one tribulation and the next life (L3411, L3413).
- **Pages.** Tab on "What is yours", the filters at text 1.6 (L0888); a sect that has submitted (L0889); the map with a young cultivator and after a walk over a border (L3621, L3628); several lines at once, two prompts at once, four beasts and a page of help (L3643 to L3645). An error on a page and a missing shared file must be provoked (L0890, L0900).
- **Roads.** From the nearest road to each of the 16 lairs (L1188); a ferry from each landing (L2485.1); the journey of Part 17.3 on foot (L0043).
- **Long play and feeling:** L3316, L3389, L3912. A real pad and mouse are the owner's: L3639, L3640.

## No game needed

- Contrast of the words on the screen (L3638): a script over five of E1's pictures (`e1/map-pics`, `e1/moves`, `e1/hunts-pics`).
