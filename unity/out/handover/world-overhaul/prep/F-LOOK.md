# What still lacks a look (round F, brought up to F1 on 27 December 2026)

Everything here runs on F2, `F:/AscendantDao-packs/World-f2`, unless it says otherwise. **One game at a time, and not before the coordinator says so:** F2's own round still plays. Every other open row of the ledger waits for a build, a pack, paper or the owner, not for a look.
Run from the repository's top folder in Git Bash. Each command plays one game behind other windows, on a throwaway save. Results go to `unity/out/overhaul/f/<name>/`.

```bash
export PACK=F:/AscendantDao-packs/World-f2 FRONT=0; V="$(cygpath -m "$PWD")/unity/out/handover/world-overhaul/prep/views/f-look.txt"
Q="python unity/out/overhaul/c1/quiet.py"; H=unity/out/handover
```

## A. One sitting, nobody needed (A1 is most of it)

| | Command | Settles |
| --- | --- | --- |
| A1 | played on F1 | All 1,079 places pass and have their picture in `f1/sites`; every fourth was looked at. Open, **no game needed:** the other pictures (L4518), the seats' signs (L3421), the beasts never seen (L3466), the 16 lands side by side (L3908), the 48 secrets beside their hints (L2907) |
| A2 | played on F1 | Passes; no picture shows a young or a night beast: F (L3161, L3163) |
| A3 | `$Q tour overhaul/f/rooms -savecheck rooms -from 8690,-2500,2.2 -only diversHouse -shots`, then `-from 2350,-3790 -only campPavilion,campTent -shots` (without `-from` only Azure's doors are there and nothing is played) | Waits in `f1/f2-far.sh`: L5541, L5542, L5631, then L0039. After it, from the right land: `hmCloudHouseF`, `hmFensHouseD` at dusk (L5580) |
| A4 | played on F1 | Points that must move are in F |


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
| C1 | `FRONT=1 $Q run $H/hunts/lairs-check.py --lairs soulValley,venomJungle,thousandIsles,leviathanCoast -shots` (nobody at the PC) | Pictures of the Magistrate, the Grandmother, the Reef and the Tide themselves: L2276, L2358, L2444, L2192; great beasts by night in L3446 |
| C2 | `for s in "1280 720" "2560 1440"; do set -- $s; D="$(cygpath -m "$PWD")/unity/out/overhaul/f/size-$1"; mkdir -p "$D"; "$PACK/AscendantDao.exe" -screen-width $1 -screen-height $2 -screen-fullscreen 0 -testcultivator -account "$D/acc" -out "$D" -logFile "$D/log.txt" -savecheck moves -shots; done` | The words on the screen at two more sizes: L3630, L3637, L3641 (map and pages, and text at 1.6, by hand in E) |
| C3 | played on F1 (`f1/calm`) | Clouds and storm in the calm view are seen; thunder there is by hand, E (L3579) |
| C4 | played on F1 | All terror stories pass, L0038 waits only for the stove (L2888) |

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

- **Added after F1:** a storm in the calm view: it must roll and never lighten (L3579); flying in over the full street, slowing down (L3572).

## F. A stand, a walk or a short watch on F2

**Views: written.** `out/overhaul/f1/f2-look.sh` plays `prep/views/f-look-2.txt` (single places) and `prep/views/f-look-lands.txt` (all 16 lands, three hours, two weathers) on World-f2 by itself after "== F2 ROOMS DONE". The points come from plans and older lists; none was played yet, so look at the first pictures before judging a row. L1904: these show the crater only, not that a mark starts it.
- Points of A4 that must move: Mirage and the Isles inland from the air (L2456), the mount's prints after 10 m in snow and prints in sand (L1968, L4654), 6 m before the reed gate at 4:30 (L2236), two in the Venom Jungle (L1281), Frostpeak's pavilion (L1951), a rise through a cloud and under a roof (L3570, L3554), a young and a night beast (L3161, L3163), the pool where a fall lands (L1382).
- Azure: L1511, L1513, L1514, L1516. Willowmere: L1601, L1603, L1616, L1618, L1624, L1686. Marsh: L1699, L1702. Ember: L1864, L1875, L1876, L1881, L1886. Fens: L2564. Battlefield: L2665. Cloudpiercer: L2706, L2752. Wilds: L2833.
- All lands: L1338, L3828, L3887, L3891, L3906, L4005, L4143, L4163 (film), L4171, L4446, L4449, L4456.

**Ready checks:** `$Q tour overhaul/f/herd-willow -savecheck herdlife -land willowmere` (L3159); the story check once more for L1650.

**Walks, a person or a driven game on a test save:** the 16 field reviews (L0054, L0056, L0058, L0060, L0062, L0064, L0066, L0068, L0070, L0072, L0074, L0076, L0078, L0080, L0082, L0084); the Cloudrest journey with its stops (L3851, L3855, L3856, L3857, L3859, L3860, L3862, L3864, L3865, L3867, L3868, L4119); Reedmoor to Rushlight (L1714), town to hall in Cloudpiercer (L2746.1), all border roads (L3902), every bridge (L4445), ten stories without help (L4453).
**Saves and times:** L3834, L3911, L4034; L4006, L4268, L4274, L4402, L4403, L4485.

## No game needed

- Contrast of the words on the screen (L3638): a script over five of E1's pictures (`e1/map-pics`, `e1/moves`, `e1/hunts-pics`).
