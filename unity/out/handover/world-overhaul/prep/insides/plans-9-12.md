# Rooms for the Pearl Palace, the divers' houses and the halls in the trees
By the lands 9 to 12 session, 2026-12-22. **Plans on paper: no kit code, nothing built or seen in Blender.** Sizes are read from the kit's own code. The drawings are beside this file; `python plans-9-12.py` draws them again and walks a body 0.7 m wide from the way in to every room. All are reached. Stairs are drawn as solid blocks: climbing them is not tested.

None of these is open today. The palace's `"use": "throne"` finds no open palace, and that room was drawn for a hall 8 m wider, so it cannot be used as it is.

## The Pearl Palace (`pearlPalace.svg`)
Way through: the great stair, the middle doors, the audience hall, a door either side of the seat, the back corridor, the stair, the upper corridor.

| Floor | Room | Size, m | What is in it |
| --- | --- | --- | --- |
| Ground, 4.8 high | Audience hall | 11 x 11 | seat on three steps with a screen behind, four pillars, banners |
| | Petition room | 7.2 x 5.4 | benches for those who wait, a clerk's table |
| | Robing room | 7.2 x 5.4 | robe chests, a mirror and table |
| | Weighing room | 3.4 x 5.5 | scales, drawers of graded pearls |
| | Pearl vault | 3.5 x 5.5 | no window, one door, from the weighing room; chests, one lamp |
| | Stair hall | 7.2 x 5.5 | a stair in two flights, 1.25 m wide |
| | Back corridor | 25.8 x 2.5 | the long lattice on its back wall |
| Upper, 2.8 high | Pearl room | 9.7 x 8.4 | low table, zither, a raised seat under the front lattice |
| | Bedroom | 6.3 x 8.4 | bed, chests; doors to the corridor and the Pearl room |
| | Attendants, linen | 3.1 x 8.4, 2.9 x 4 | two beds, shelves |
| | Upper corridor | 22.8 x 2.6 | the back lattice, the stair's rail |

- Inner walls meet the outer walls at posts, so none cuts a window.
- The upper floor lies at 8.0 m, in the timber band under the upper lattices. The windows start 1.5 m above it; the raised seat is there so that one can look out.
- The ground ceiling, the timber band and the upper roof's timbers are solid slabs in the closed model. The open one needs a stair opening through them.
- The back doors stay shut, as they look now.

## The divers' house (`diversHouse.svg`)
Three rooms on one deck, each with its own front door: family room 6.8 x 6, drying room 5.6 x 4.8, gear room 4.8 x 3.2. One model stands three times (house, drying house, boat house), so three sets of furniture would let each be itself.
- The drawn doors are 1.05 x 1.85 m. A body is 1.8 m tall: open them 1.1 x 1.95. The gear room's eave hangs at about 1.95 m, so look at it first.
- **The boardwalks do not reach the decks**, by the plan's own numbers: 2.5 m short at the house, 3.5 m at the boat house. Draft: `../faults/divers-walk.patch` (goes after `pier-landings`; Isles rebuild; not tried).
- The drying house has no walk at all: one flies there.

## The Mother Tree (`motherTree.svg`)
- **Great hall**, 8.7 x 4.9, front door as drawn: hearth, healing mats, shelves, a stair along the back wall to a **loft**, 6.5 x 3.3, about 2.1 m clear under its timbers. If it feels low in Blender, leave the loft shut.
- **Two side halls**, 2.9 x 2.9, front doors as drawn: herbs drying, and a small shrine.
- **Two daughter trees**, 3.3 x 2.5, a watch room each. Their front doors are 1.8 m high, the height of a body, with 0.7 m between door and rail. They need another door, on the side of the rope bridge.

## The houses in the trees (`perchA-and-perchB.svg`, 12 of them)
One room, 4.7 x 3.3: bed, stove, chest.
- **The drawn front door cannot be reached.** The stair comes up behind, and the deck's rail touches both front corners (`perch-as-it-is-drawn-now.svg`). The plan puts a door in the side wall instead, where there are 2 m of deck.

## Also found
The rails of all these round decks stop a body only at spots about 2.4 m apart (`_deck` in `wildwood.py`), so a player can walk through the rail and fall. Read in the code, not seen. The mend is one long box a side in place of each short one; it is shared kit code, so not mine to make.

## Needed before kit code
1. **A yes or no: may the tree houses and the two daughter halls have a side door?** "Same outside" forbids it, and without it 12 houses and 2 halls cannot be gone into on foot. The unused front doors would stay as they look.
2. From structures: walls with a door between rooms, a stair in two flights with a landing, a stair along the long side, a floor with an opening, a roof's timbers with an opening, and one open model with several front doors.
3. From prep-code: kept places and story spots in or by these buildings. Known here: the Mother Tree is a kept place, stood at outside; the divers' landing is on the first house's deck.
4. In Unity: does the camera behave in rooms 2.1 to 2.8 m high, and who may be put in these rooms.

## What stands there: answered (point 3 above)
From prep-code's `../insides-what-stands-there.md`, 2026-12-22. Measured from the built lands, not seen in the game.
- Palace, divers' houses, tree houses: nothing stands in them. The plans above stay as drawn.
- Mother Tree: its find (-4.8, -2.8, at the ground) and its kept place (0, 23.5, behind) are clear of the hall on the deck. Leave the foot of the tree and the stair alone.
- Later buildings: `ruinedYamen` has a lair on its middle, so no solid ceiling or upper floor there. `emptyArmoury` has no roof and is walked into already. `lakePagoda`, `pirateHulk`, `tideTower` and `peakPagoda` are free.
- **One difference:** the table says a tree house's trunk goes through the back of the house. By the recipe it does not: the trunk is that wide (y -1) only at the ground. From the deck to the house's ceiling its front is at y -0.10 to 0.26, and the back wall is at y -0.70, so 0.6 m or more is free. The whole room can be used. To be looked at in Blender.
- Keep every `<name>Open` out of the real kit until the shared code is in: the game picks up those it finds.
