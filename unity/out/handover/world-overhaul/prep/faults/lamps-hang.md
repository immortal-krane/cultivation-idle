# Lanterns that hang on nothing

`lands-9-12`, 2026-12-23. Found on paper with `lamps-hang.sh` (no Blender, no Unity), which builds each kit model near and at middle distance and fails if a lantern touches nothing that holds it, or stands in a roof or a bough. **Only the Mother Tree and the two tree houses are mended (`mother-lanterns.patch`). The rest is a list, nothing drafted.**

**The same string as at the Mother Tree** (a cord of fixed length that starts over the lamp and stops in the air) is drawn in one other model: **the Hanging Garden, Venom too**, two lamps.

**Lanterns under an eave that do not reach it.** Not the same code, the same slip: each is set at a height by hand. The gap is from the lantern's hook to the roof over it.

| Land | Models | Gap |
| --- | --- | --- |
| Venom | `hollowTree` (one, in the trunk's mouth) | about 1.3 m or more |
| Southern Wilds | `stockadeGate` 1.5 m, `stockadeTower` 0.4 m | |
| Mirage | `buriedCourt` 1.4 m, `sunPagoda` 0.4 m | |
| Cloudpiercer, Coast, Mirage, Isles | `peakPagoda` | 0.3 m |
| Cloudpiercer | `cloudPavilion` 0.5 m, `cliffHermitage` 0.6 m | |
| Red Dust | `crossTower` | 1.1 m below, 0.3 m above |
| Marsh | `reedmoorPavilion` 0.9 m, `fishMarket` 0.4 to 0.7 m | |
| Isles | `harbourBell` 0.7 m, `diversHouse` 0.4 m | |
| Fens | `seawardGate` 0.9 m, `brideShrine` 0.8 m, `lampHall` up to 0.6 m | |
| Soul Valley, Frostpeak | `soulGate` 0.6 m, `starTerrace` 0.4 m, `icePavilion` 0.5 m, `bellTemple` 2.5 m | |
| Shared | `compoundGate` and `compoundGateRich` 0.9 m, `drumTowerBase` 0.9 m; stalls, towers, stilt houses, dormitory, road shelter under 0.25 m | |
| Shared | lamps in most ordinary rooms: their cord stops 0.2 m under the ceiling | |

- Measured, not looked at in the game. Which of them a player notices is not judged: the large gaps first.
- Not judged: `lanternBridge` and `ferryBoat`, whose lamps look as if they stand on a post's end. The lands' own houses (`homes...`) are not in this check.
- Lamps strung across streets and market aisles are placed by Unity from front to front, not by the kit. Not checked here.
