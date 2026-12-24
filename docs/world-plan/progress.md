# World expansion: where each piece stands

The plan is [STEAM-WORLD-EXPANSION-PLAN.html](../STEAM-WORLD-EXPANSION-PLAN.html). The owner approved Phase 1, "Doors first", on 2026-12-24: connect what already stands, no new buildings.

A piece is **done** only when it was used in the packed game and its save opened on the website. "Engine" means the page exists and its tests pass. "Unity" means the client can reach it, compiled but not yet played.

| Door | Reached by | Engine | Unity | Used in the packed game |
| --- | --- | --- | --- | --- |
| Market | Whoever keeps a stall, or a shop's counter indoors | Yes | Yes | No |
| Town doctor | The market's page, when wounded | Yes | Yes | No |
| Restaurant | The host at the door or the counter | Yes | Yes | No |
| Teahouse and rumours | The tea master | Yes | Yes | No |
| Town request board | A guard. The boards themselves have no prompt yet | Yes | Yes | No |
| Joining a sect, missions, rank, treasury, leaving | An elder of the sect | Yes | Yes | No |
| Scripture Pavilion, tournaments | An elder of your sect | Yes | Yes | No |
| Storage ring, gear, scrolls | Cultivation menu, "What is yours" | Yes | Yes | No |
| Manual and arts | The same | Yes | Yes | No |
| Home, Beast Pen | The same | Yes | Yes | No |
| Ten books | The same | Yes | Yes | No |

The check for the packed game is `unity/out/handover/doors/doors-check.py` (`-savecheck doors`, `DoorTour.cs`).

## Left out for now

- A prompt at the notice boards: their places are not known to the running game, so the lands must be built again for it.
- An inn's keeper and the auction house only talk.
- A fifth art slot shows on the arts page, but the hand fight has four.
- Books on shelves in rooms: today they are read from the menu.

## Waiting for the owner

New soul sect, new lore for sects and books, new caves and mines, when building may start, new figures, a save change, exclusive progress in paid lands, a travel journal, the Soul Valley's realm.
