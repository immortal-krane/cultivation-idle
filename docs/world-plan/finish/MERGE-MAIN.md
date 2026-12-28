# Merging main into the expansion: what comes with it

**Done on 28 December 2026** (a55aa754, main up to b1d9007a). Compiles and opens in Unity; not yet played. Still to do after the lands are built: the three road files, and saving on the Island That Breathes.

Counted on 28 December 2026 at 13:24 between `eafc41d2` (steam-lore) and `2464a674` (main): 129 commits, 49 of them in the Unity project.
None touches `src/` or `shared/`. Most of the rest are patches, ledgers and notes. Tried with `git merge-tree` (nothing was merged).

## Twelve files that conflict

| File | Look at |
| --- | --- |
| `Scripts/Game/Crowd.cs`, `Crowd.Trades.cs` | f83410a8 (bystanders), 5bbdd7f7 (two guards at a gate) |
| `Scripts/Game/Folk.cs`, `Folk.Day.cs` | 5052b8c5 (belongings of the named) |
| `Scripts/Game/Walker.cs` | 71583604 (the Island That Breathes) |
| `Scripts/Game/Waters.cs`, `Shaders/Crag.shader` | 68169da3 (dark wet edge of rivers and lakes) |
| `Shaders/Water.shader` | b5453521, 2de00c01, a874480f (surf and coral) |
| `Scripts/Game/CavernTour.cs`, `ViewTour.cs` | b757094e, c294a0a7, 043be03e, fd9ec2b2 (checks) |
| `art/models/steam/kit/kit.json`, `sets/goods.json`, `caravanseraiRoom0.glb` | do not join by hand: build the kit again |

## What changes how it looks

043be03e trees sway (its materials too), b5453521 no surf in ponds, 2de00c01 surf in stretches, a874480f coral, 68169da3 wet banks, 8ef9c56a mud,
7040e582 wheel ruts, 302d3dbd stones on steep rock, ef65e128 grass patches, 9450a91a snow ridges, ddb32e2e moss on rock, f1fe29bf footprints,
fd9ec2b2 a switch for each paint, 85e517fe darker words, 7b0207b5 and c7da5275 button print, 00d67482 the map's paper.

## What changes how it behaves

18e97f99 and a9f33bc7 camera in small rooms, 3a752cb3 a beast's blows, 10b900bc hunting ground stays awake, 0320d185 swimmers met in the water,
dabd8d49 beasts keep apart, 5fbd4a99 wind-up before a strike, f2852c48 an art that needs somebody, 71583604 the Island That Breathes (also
`SaveKeeper.cs` and `Rig.cs`), 5bbdd7f7 guards at a gate.

New in the world: 047cb5d1 and 55862fae walkers, c15859d1 divers, 8ada0665 the bow at dawn, 8e3051d8 pens, 5052b8c5 belongings, f83410a8 bystanders,
532043e9 flat stones, c8907dbd round stone, 70e94c15 pale flower, ad466a0f falling star, cdf43bb2 nine lights, d84b276a dark back, b8d7a96a tiger.

## Look twice

- 047cb5d1, 55862fae and 7040e582 bring files made from the lands as main has them (`TownRoads.txt`, `ShelterRoads.txt`, `RoadLines.bytes`).
  Where a road runs otherwise on steam-lore, they must be made again.
- 71583604 touches `SaveKeeper.cs`, as 06962e49 here does (saving on board). Try saving on the island after the merge.
- After the merge ex-shared runs the shared tests.
