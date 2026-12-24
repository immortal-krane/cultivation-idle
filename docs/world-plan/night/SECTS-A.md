# Sects A: the buildings the kit lacked

Hundred Pills Valley, Myriad Beast Mountain and Heavenly Thunder Monastery, from `../sects.md`. Forty-two buildings and thirteen props, made by code in `art/blender/steamkit/`, with twenty-three houses one can enter by a door and twenty-eight rooms in them.

Sizes are width x depth x height in metres and include the foundation below the ground (about 1.2 m). Triangles are near / middle / far. Rooms are listed one by one with their triangles.

## Hundred Pills Valley

Told apart by: furnace chimneys, the tall furnace tower, green tile on red earth walls, stepped herb beds.

Sheet: `SECTS-A-pills.jpg`. Files: `pillsect.py`, `pillrooms.py`, `in_pillsect.py`; models `art/models/steam/kit/pill*.glb`, `steamKit_pillsect.png`, `sets/pillsect.json`.

| Piece | Size (m) | Triangles | Rooms | For |
|---|---|---|---|---|
| `pillFurnaceHouseA` | 15.3 x 13.8 x 13.1 | 9,264 / 5,333 / 202 | 1 (8,236) | furnace house, Thousand Furnaces (8 with B) |
| `pillFurnaceHouseB` | 15.3 x 13.8 x 13.1 | 9,264 / 5,333 / 202 | 1 (8,148) | the same house, other goods inside; its furnace is the warm one nobody lit |
| `pillFurnaceTower` | 20.3 x 21.7 x 25.2 | 17,470 / 9,628 / 848 | 3 (14,232, 7,218, 4,390) | the three-floor furnace tower; third floor Core |
| `pillDryingHouse` | 18.3 x 12.8 x 10.0 | 10,852 / 5,931 / 238 | 1 (15,082) | drying house, Herb Terraces (4); a recipe is scratched under a rack |
| `pillShadeHouse` | 17.4 x 8.8 x 5.4 | 14,858 / 1,850 / 638 | none | shade house (4); open, walk in |
| `pillTerraceA` | 18.0 x 9.3 x 5.5 | 18,112 / 1,210 / 222 | none | terrace wall with beds, herbs |
| `pillTerraceB` | 18.0 x 9.3 x 5.1 | 15,942 / 1,194 / 326 | none | terrace wall with beds, steps through it |
| `pillSickHouse` | 24.3 x 17.7 x 14.3 | 13,144 / 7,538 / 514 | 2 (9,398, 5,368) | sick house for the poor, by the gate |
| `pillTestingHall` | 17.3 x 18.6 x 13.5 | 9,030 / 5,809 / 442 | 1 (8,654) | testing hall, with the poison shelf |
| `pillWeighingHouse` | 12.7 x 12.8 x 10.1 | 6,986 / 5,125 / 344 | 1 (6,588) | weighing house, buyers' yard |
| `pillMarketHall` | 28.1 x 14.4 x 10.6 | 13,918 / 8,040 / 538 | none | pill market; open, walk in |
| `pillAshHouse` | 9.0 x 10.8 x 7.8 | 1,840 / 775 / 226 | none | ash house |
| `pillFlameVault` | 20.1 x 14.9 x 12.5 | 3,276 / 1,791 / 800 | 1 (2,072) | vault house, Elder; the earth fire |
| `pillFlameGate` | 9.5 x 3.2 x 8.3 | 2,378 / 1,652 / 296 | none | the warded gate before the vault |
| `pillValleyGate` | 22.1 x 6.0 x 11.8 | 4,588 / 3,054 / 472 | none | the sect's gate |
| `pillDryingRack` | 2.2 x 0.9 x 1.8 | 1,072 | none | prop |
| `pillAshBarrow` | 0.9 x 2.3 x 1.0 | 316 | none | prop |
| `pillYardFurnace` | 0.9 x 0.9 x 1.3 | 370 | none | prop |
| `pillFuelStack` | 3.5 x 1.6 x 2.2 | 1,908 | none | prop |

**Covered by what the kit has already:** Gate yard: guest hall `sectHallSideGreen`, inn, stable, guard houses from the kit. Outer court: dormitories `sectDormGreen`, refectory, mission and lecture halls `sectHallGreen` and `sectHallSideGreen`, stores and bath from the kit. Thousand Furnaces: the hall (`sectHall`) and `alchemyFurnace` (standing); fuel stores are kit stores with `pillFuelStack` outside; cooling rooms are kit stores. Herb Terraces: the herb hall (`sectHallSide`, standing), seed house and keepers' huts from the kit. Inner and elders' courts: `sectDormGreen`, `scriptureTowerGreen`, `sectPavilionGreen`, `sectHallGreen`.

## Myriad Beast Mountain

Told apart by: living trees through the roofs, the net dome of the aviary, tusks and skulls, pens of round logs, thatch.

Sheet: `SECTS-A-beast.jpg`. Files: `beastsect.py`, `beastrooms.py`, `in_beastsect.py`; models `art/models/steam/kit/beast*.glb`, `steamKit_beastsect.png`, `sets/beastsect.json`.

| Piece | Size (m) | Triangles | Rooms | For |
|---|---|---|---|---|
| `beastTreeHouse` | 18.3 x 25.1 x 23.2 | 10,568 / 6,894 / 1,217 | 1 (2,652) | tree house, inner court (9) |
| `beastAviary` | 19.7 x 23.2 x 20.7 | 17,116 / 7,939 / 1,691 | none | aviary; open, walk in |
| `beastBirdLoft` | 13.3 x 13.7 x 16.4 | 10,994 / 7,294 / 404 | 2 (3,969, 5,289) | bird loft (2) |
| `beastJarHall` | 16.3 x 14.4 x 8.0 | 11,225 / 5,816 / 656 | 1 (16,434) | gu jar hall (3), Inner |
| `beastSerpentHouse` | 21.3 x 13.4 x 9.9 | 10,616 / 6,590 / 290 | 1 (6,748) | serpent house |
| `beastInfirmary` | 23.3 x 17.1 x 11.8 | 7,846 / 4,910 / 250 | 1 (8,058) | beast infirmary |
| `beastKennels` | 20.4 x 8.2 x 7.1 | 3,512 / 2,156 / 384 | none | kennels (6); the pen with a name on it and no beast |
| `beastTamingRing` | 21.7 x 22.1 x 5.7 | 9,329 / 4,230 / 860 | none | taming ring |
| `beastTrialPen` | 19.7 x 20.6 x 10.5 | 10,913 / 5,834 / 1,050 | none | trial pen |
| `beastTrackStand` | 25.4 x 10.3 x 13.0 | 5,332 / 3,904 / 578 | none | the stand at the riding track |
| `beastCoreMarket` | 23.7 x 17.4 x 17.8 | 11,979 / 8,691 / 1,161 | none | core market, trade yard; open |
| `beastMountainGate` | 29.8 x 16.4 x 20.6 | 10,624 / 7,028 / 2,110 | none | the gate, 6 m clear; the python's trunk |
| `beastDragonNest` | 14.0 x 25.0 x 15.4 | 4,750 / 2,198 / 531 | none | nest platform, Dragon Perch (2) |
| `beastPerchWatch` | 15.6 x 16.3 x 12.8 | 8,038 / 4,098 / 642 | 1 (2,126) | watch house, Dragon Perch, Elder |
| `beastFireBasket` | 0.8 x 0.9 x 2.3 | 947 | none | prop |
| `beastLogTrough` | 2.2 x 0.7 x 0.5 | 108 | none | prop |
| `beastHayRack` | 2.3 x 1.2 x 1.6 | 660 | none | prop |
| `beastGuJar` | 0.9 x 0.9 x 1.2 | 522 | none | prop |
| `beastHideFrame` | 2.1 x 0.9 x 2.1 | 236 | none | prop |

**Covered by what the kit has already:** The hall (`sectHallGreen`), `beastYard`, `perchA` and `perchB` (standing). Outer camp: the stilt houses for dormitories, `sectHallGreen` and `sectHallSideGreen` for refectory, mission and lecture halls, stores and bath from the kit. Byres are `beastPen`; feed stores, tack house, keepers' houses, venom workshops and antidote house are kit houses. Shrine and quiet houses `sectPavilionGreen`.

## Heavenly Thunder Monastery

Told apart by: iron rods above every main roof, grey block walls, straight black slate, a bell at every corner, no paint.

Sheet: `SECTS-A-thunder.jpg`. Files: `thundersect.py`, `thunderrooms.py`, `in_thundersect.py`; models `art/models/steam/kit/thunder*.glb`, `steamKit_thundersect.png`, `sets/thundersect.json`.

| Piece | Size (m) | Triangles | Rooms | For |
|---|---|---|---|---|
| `thunderStairGate` | 21.2 x 5.2 x 18.8 | 7,060 / 5,166 / 548 | none | the gate at the foot of the stair, 6 m clear, nine bells |
| `thunderCellHouse` | 21.3 x 11.6 x 7.9 | 4,274 / 3,554 / 538 | 1 (6,002) | cell house (19 in all) |
| `thunderSilentCells` | 21.3 x 11.6 x 7.9 | 4,344 / 3,624 / 548 | 1 (6,564) | the cell house with the monk who has not spoken in thirty years |
| `thunderIronHall` | 27.3 x 24.0 x 19.1 | 9,532 / 7,904 / 956 | 2 (5,326, 4,936) | the Iron Hall, body training |
| `thunderWeightHouse` | 16.3 x 14.1 x 7.7 | 5,210 / 4,230 / 592 | 1 (3,000) | weight house |
| `thunderColdPool` | 16.7 x 15.4 x 7.4 | 4,229 / 3,519 / 610 | 1 (1,368) | cold pool house |
| `thunderRoofedYard` | 20.3 x 16.0 x 11.1 | 6,370 / 5,466 / 596 | none | roofed yard (2); also the shelter on Thunder Terrace |
| `thunderPostShed` | 15.3 x 10.0 x 9.4 | 7,711 / 5,655 / 786 | none | post shed |
| `thunderBellFoundry` | 24.2 x 17.9 x 14.6 | 7,906 / 5,504 / 1,112 | 1 (4,468) | bell foundry |
| `thunderChantHall` | 22.3 x 20.7 x 15.8 | 10,348 / 8,220 / 1,116 | 1 (7,892) | chant hall |
| `thunderBellHouse` | 10.3 x 12.1 x 14.4 | 4,146 / 3,332 / 628 | 1 (1,192) | bell house (2) |
| `thunderRodTerrace` | 22.8 x 24.0 x 19.0 | 6,048 / 3,636 / 686 | none | rod terrace, the highest ground, Core |
| `thunderStormWatch` | 11.3 x 11.8 x 13.0 | 4,914 / 4,002 / 384 | 1 (2,259) | watch house, Thunder Terrace |
| `thunderIronRod` | 0.7 x 0.7 x 5.4 | 280 | none | prop |
| `thunderStairBell` | 0.6 x 1.2 x 3.0 | 420 | none | prop: one for every hundred steps of the stair |
| `thunderStrikingPost` | 0.9 x 0.8 x 2.1 | 217 | none | prop |
| `thunderStoneLocks` | 2.2 x 0.4 x 0.8 | 126 | none | prop |

**Covered by what the kit has already:** `bellTemple`, the keepers' hall (`sectHall`) and `starTerrace` (standing). Guest, mission and lecture halls, refectories and sutra hall `sectHall` and `sectHallSide`; scripture pavilion `scriptureTower`; quiet and garden houses `sectPavilion`; abbot's hall and ancestors' hall `sectHall`; elders' houses `sectDorm`; inn, kitchens, stores, bath, infirmary and smithy from the kit. Those with red lacquer will want a grey and black variant, as the green ones were made: not done here.

## To know when placing them

- **Hooks:** one line each in `build.py` (`SETS[...]`). The rooms are found through the `in_*.py` files.
- **Shared with others:** the walls and roofs are put together by `sectframe.py`, which was another helper's file. It must be kept with these.
- **Rooms are not exported yet.** They are built by the full kit build, in the shared kit. `<name>Open.glb` (the house with its door open) is exported.
- **Extra marks on the models:** `things` (what can be used, where, and where to stand), `smoke` (where smoke leaves; the number is its colour), `perches` (beasts), `rods` (rod tips, for lightning), `passages` (gates). The game does not read `rods` or `perches` yet.
- **Marks that need code or words:** the using of these things (a race, a trial of a pill, a storm sat through) is not in the game. Boards and slabs are blank or carry strokes only.
- **Snow, water and fire** are plain colours: the game adds what moves.
- **Checked:** every piece looked at from the front, most from close by and behind, some farther off; every room from above; every enterable house walked on paper from the door to each place. **Not checked:** nothing has been seen in Unity, nor beside its terrain, nor at 200 m in the game.
