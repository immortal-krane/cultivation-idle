# Sects B: the buildings the kit lacked

Returning Lamp Soul Sect, Nine Star Formation Pavilion, Blood Moon Palace and what Azure Cloud Sword still missed, from `../sects.md`. Made by code in `art/blender/steamkit/`.

Sizes are width x depth of the footprint and the height above the ground (for Blood Moon above the water), in metres. Triangles are near / middle / far. In the room column: how many floors one can walk, and the triangles of each. A floor may hold two or three rooms behind partitions.

## Returning Lamp Soul Sect, stages 2 to 5

Told apart by: ash plaster between black timbers, violet slate, and lamps and rings set on the ridges. Stage 1 set the look and this keeps it.

Sheet: `SECTS-B-lamp.jpg`. Files: `lampsect2.py`, `lamprooms2.py`, `in_lampsect2.py`; models in `art/models/steam/kit/`, `steamKit_lampsect2.png`, `sets/lampsect2.json`.

| Piece | Size (m) | Triangles | Rooms | For |
|---|---|---|---|---|
| `lampFoundry` | 17.0 x 14.0 x 11.0 | 11,056 / 5,806 / 218 | 1 (10,276) | lamp foundry, craft quarter; furnace, and a store of finished lamps |
| `lampPaperHouse` | 12.5 x 11.5 x 9.1 | 9,428 / 5,624 / 192 | 1 (3,550) | paper and talisman house, craft quarter |
| `lampPuppetHouse` | 12.5 x 11.5 x 8.0 | 7,370 / 5,632 / 162 | 1 (6,248) | puppet workshop, craft quarter |
| `lampEnchantHouse` | 12.5 x 11.5 x 9.2 | 5,997 / 3,636 / 304 | 1 (6,603) | enchanting house, craft quarter |
| `lampDryShed` | 10.5 x 4.6 x 4.9 | 3,518 / 3,012 / 290 | none | drying shed, craft quarter (4); open, walk in |
| `lampBath` | 18.0 x 13.5 x 8.6 | 10,970 / 5,132 / 134 | 1 (5,234) | bath, outer and inner court; washing room and tubs |
| `soulLecture` | 23.0 x 18.5 x 12.1 | 13,278 / 6,958 / 296 | 1 (12,354) | soul lecture hall, inner court |
| `dreamHall` | 20.0 x 13.5 x 7.8 | 6,902 / 4,046 / 150 | 1 (6,537) | dream hall, inner court; the sleepers and the desk room |
| `quietCell` | 6.6 x 7.4 x 5.1 | 2,370 / 1,998 / 198 | 1 (693) | quiet cell (6); also the trial cells (4) |
| `mirrorHall` | 17.0 x 19.0 x 11.1 | 10,736 / 7,174 / 1,128 | 1 (2,852) | mirror hall, trial ground |
| `lampStand` | 13.0 x 5.4 x 6.6 | 4,156 / 2,804 / 388 | none | stand by the trial ring; open |
| `needleLookout` | 9.0 x 9.0 x 7.5 | 5,394 / 3,412 / 248 | none | lookout pavilion on a needle (4) |
| `needleBell` | 9.4 x 10.0 x 10.4 | 6,682 / 4,068 / 362 | 1 (1,018) | bell tower, needle court |
| `lampCouncil` | 27.0 x 21.0 x 14.3 | 15,446 / 9,026 / 412 | 2 (10,954, 6,368) | council hall, and above it the residence; also the elders' meeting hall |
| `founderShrine` | 8.4 x 8.4 x 8.8 | 3,749 / 2,692 / 272 | none | founder's shrine; blank, it names nobody |
| `wardTower` | 9.6 x 10.2 x 15.8 | 5,792 / 2,768 / 486 | 1 (1,492) | ward tower, quiet ward (4) |
| `sealedHall` | 16.5 x 14.5 x 8.4 | 7,062 / 4,066 / 524 | 1 (4,263) | sealed hall, quiet ward (3) |

**Covered by what the kit has already:** stage 1 in `lampsect.py`; dormitories and small houses: `sectDorm` and the valley's own `hmSoul` houses; halls, treasury, infirmary: `sectHall`, `sectHallSide`; scripture pavilion: `scriptureTower`; trial ring: `trialRing`; pavilions: `soulPavilion`, `sectPavilion`; the stele: `weepingStele`; the old ground: `ruinHall`, `ruinHut`, `ruinedYamen`; mill, granary, stores, stable: the country kit.

The Lamp Well is not drawn: `sects.md` says to ask first. The old sect stays nameless: no emblem, no letter, no hint of who did it.

## Nine Star Formation Pavilion

Told apart by: white stone on eight-pointed terraces, deep blue tile, bronze spheres on every roof, a dome with a great tube.

Sheet: `SECTS-B-star.jpg`. Files: `starsect.py`, `starrooms.py`, `in_starsect.py`; models in `art/models/steam/kit/`, `steamKit_starsect.png`, `sets/starsect.json`.

| Piece | Size (m) | Triangles | Rooms | For |
|---|---|---|---|---|
| `starGate` | 11.0 x 3.8 x 6.5 | 6,358 / 2,196 / 674 | none | the true gate, north bowl; one walks through it |
| `starGateFalse` | 11.0 x 3.8 x 6.5 | 8,022 / 2,460 / 698 | none | false gate (3): the same ring with an array for a door |
| `starGateHouse` | 11.4 x 11.2 x 6.8 | 4,507 / 2,902 / 369 | 1 (1,563) | gate house |
| `starTower` | 17.6 x 17.6 x 18.8 | 4,404 / 1,850 / 1,065 | 3 (2,487, 4,561, 3,918) | star tower, pavilion terraces |
| `instrumentHouse` | 20.6 x 19.3 x 9.6 | 7,996 / 3,683 / 500 | 1 (7,324) | instrument house; the great tube looks out of its dome |
| `chartHall` | 29.6 x 26.8 x 16.4 | 17,380 / 7,960 / 877 | 2 (9,844, 11,396) | chart hall; above, the archive |
| `starHedge` | 6.0 x 1.5 x 3.0 | 1,474 / 232 / 10 | none | maze hedge, straight, 6 m |
| `starHedgeCorner` | 6.0 x 6.0 x 3.0 | 1,574 / 250 / 20 | none | maze hedge, corner |
| `starHedgeEnd` | 3.0 x 1.5 x 3.8 | 1,200 / 268 / 108 | none | maze hedge, end |
| `starHedgeGate` | 6.0 x 1.5 x 3.9 | 1,538 / 458 / 108 | none | maze hedge, round gate |
| `heartPavilion` | 9.6 x 9.6 x 7.7 | 7,720 / 2,330 / 531 | none | heart pavilion of the Seventy Gates garden |
| `starFlagHouse` | 17.7 x 17.0 x 11.3 | 5,600 / 3,424 / 267 | 1 (3,170) | flag workshop, array works |
| `starDiscFoundry` | 17.7 x 17.0 x 9.0 | 10,800 / 4,016 / 645 | 1 (4,310) | disc foundry, array works |
| `starPuppetHouse` | 17.7 x 17.0 x 7.3 | 7,414 / 4,188 / 537 | 1 (4,296) | puppet workshop, array works |
| `starTestGround` | 17.0 x 17.0 x 2.6 | 2,654 / 1,308 / 675 | none | test ground (2) |
| `masterTower` | 19.7 x 19.7 x 19.7 | 9,748 / 7,112 / 878 | 2 (4,650, 3,376) | the Master's tower; behind her screen a closed door nobody can open |

**Covered by what the kit has already:** `starTerrace`, `soulPavilion`, and `sectHallSide` with the star hall inside (standing); dormitories, refectory, kitchen, bath, stores: `sectDorm`, `sectHall`, `sectHallSide` and the country kit; garden pavilions: `sectPavilion`; scripture pavilion: `scriptureTower`; elders' houses: Lantern Rest's houses.

## Blood Moon Palace

Told apart by: black walls and red posts on piles over black water, long horned eaves, red moons and red lamps. Every deck is 2.6 m over the water, where the land's boardwalk comes in.

Sheet: `SECTS-B-blood.jpg`. Files: `bloodsect.py`, `bloodrooms.py`, `in_bloodsect.py`; models in `art/models/steam/kit/`, `steamKit_bloodsect.png`, `sets/bloodsect.json`.

| Piece | Size (m) | Triangles | Rooms | For |
|---|---|---|---|---|
| `bloodGate` | 14.4 x 5.6 x 13.5 | 9,162 / 6,518 / 478 | none | the gate over the water; a red moon hangs in it |
| `causewayHouse` | 12.4 x 10.6 x 12.3 | 10,251 / 5,877 / 367 | 1 (3,176) | causeway house (2), and with its stair to the boats the ferry house |
| `captivesDock` | 13.0 x 9.0 x 8.8 | 4,012 / 1,494 / 365 | none | the captives' dock; the pen stands open and empty |
| `bloodLongHall` | 22.4 x 13.0 x 10.6 | 10,876 / 4,720 / 220 | 1 (5,342) | one shell for refectory, mission hall, lecture hall and guest hall |
| `poolHouse` | 20.0 x 15.4 x 12.2 | 12,772 / 7,206 / 220 | 1 (5,704) | the Crimson Pool's house |
| `bloodCell` | 7.6 x 8.4 x 8.9 | 5,406 / 2,416 / 254 | 1 (890) | bath cell (3) |
| `bloodWorkshop` | 12.8 x 11.4 x 12.1 | 8,234 / 4,630 / 344 | 1 (8,384) | blood workshop |
| `soulTower` | 13.6 x 13.6 x 21.9 | 21,332 / 9,874 / 384 | 4 (2,629, 6,749, 4,205, 3,962) | the Soul Tower; warders, lanterns, the binding ring, and the closed top (Elder) |
| `lanternHall` | 17.0 x 13.0 x 13.5 | 17,880 / 6,152 / 248 | 1 (9,492) | lantern hall (2) |
| `bindingWorkshop` | 12.8 x 11.4 x 10.9 | 8,526 / 4,554 / 320 | 1 (4,104) | binding workshop |
| `duelStand` | 13.0 x 11.2 x 9.2 | 4,988 / 2,896 / 518 | none | stand by the duel stage (2) |
| `bloodResidence` | 21.0 x 17.0 x 15.0 | 15,332 / 7,292 / 380 | 2 (7,106, 3,612) | Ye Wushuang's residence |
| `bloodShrine` | 8.4 x 9.6 x 11.1 | 6,405 / 4,013 / 278 | none | ancestors' shrine, and the shrine at the pool; its slab is blank |

**Covered by what the kit has already:** hall, towers, oath stage: `bloodHall`, `bloodTower`, `bloodStage` (standing; the towers serve as guard towers too); dormitories, keepers', warders' and elders' houses: `stiltHouseA`, `stiltHouseB`; causeways: the boardwalk set, with its red rail; scripture pavilion, treasury, weapon house: `bloodTower`, `bloodHall`.

No mine and no cave. Nobody is in the pen, on the dock or in the lanterns.

## Azure Cloud Sword

What it still misses. White walls and red posts as before; gold on the summit, blue-grey at the entrance, green on the seclusion terrace.

Sheet: `SECTS-B-azure.jpg`. Files: `azuremore.py`, `azurerooms.py`, `in_azuremore.py`; models in `art/models/steam/kit/`, `steamKit_azuremore.png`, `sets/azuremore.json`.

| Piece | Size (m) | Triangles | Rooms | For |
|---|---|---|---|---|
| `pastHeadsHall` | 20.0 x 21.0 x 18.4 | 10,724 / 7,034 / 556 | 1 (6,630) | hall of past heads, Supreme Peak |
| `azureGuestHouse` | 18.0 x 15.0 x 11.2 | 10,611 / 6,496 / 190 | 2 (5,110, 3,984) | guest house of the east foot (2) |
| `errandBoard` | 5.6 x 2.2 x 3.8 | 2,326 / 1,582 / 122 | none | the errand board the outer sect lacks |
| `rankStone` | 5.6 x 3.6 x 5.2 | 1,606 / 1,138 / 186 | none | the stone the ranks are cut in; strokes, no letters |
| `seclusionHouse` | 8.8 x 10.8 x 5.6 | 3,489 / 2,970 / 282 | 1 (2,328) | seclusion house (4 of the 5) |
| `seclusionHouseSealed` | 8.8 x 10.8 x 5.6 | 5,659 / 2,930 / 282 | 1 (4,275) | the fifth, its door bricked from inside; one gets in by a gap behind, which is the model's front |

**Covered by what the kit has already:** all else in its table is built already; guard posts and gates: `innerGate`, `mountainGate`, `compoundGate`; the drum for the dawn drill: `drumTower`; bell: `wardBellTower`; the ring: `trialRing`.

## What is left

- The rooms are code, not models yet. A set export does not write them; the next full kit build does, through the four `in_` files.
- Stage 1 of the Lamp sect (`lampsect.py`) is still code that waits for its own export.
- Each house carries named places to use (`things`: read, bathe, work, look). Unity does not read them yet.
- No land places any of these buildings yet, and none has been seen in the game.
- What the rooms suggest (the empty scabbard, the last lantern, the swords of past heads) is set dressing. The owner should look at it before words are written on it.

## Checked

Every piece was looked at in its finished sheet, front and back, and every room from above. The walk test reached every place in every house except the space behind the Master's closed door, which is meant. For the houses on piles and on needles the walk test starts on the deck, because the way there is the land's boardwalk or bridge. No model, sheet or `kit.json` that stood before was changed.
