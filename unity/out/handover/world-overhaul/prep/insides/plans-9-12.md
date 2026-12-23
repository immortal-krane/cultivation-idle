# Rooms for the Pearl Palace, the divers' houses and the halls in the trees
By the lands 9 to 12 session, 2026-12-22. **Plans on paper first; the palace, the divers' house and the Mother Tree are now drafted in code too (last part). Nothing built or seen in Blender.** Sizes are read from the kit's own code. The drawings are beside this file; `python plans-9-12.py` draws them again and walks a body 0.7 m wide from the way in to every room. All are reached. Stairs are drawn as solid blocks: climbing them is not tested.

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
Three rooms on one deck, each with its own front door: family room 6.8 x 6, drying room 5.6 x 4.8, gear room 4.8 x 3.2. One model stands three times (house, drying house, boat house), but the room models go by the building's name, so all three get the same furniture.
- The drawn doors are 1.05 x 1.85 m. A body is 1.8 m tall: open them 1.2 x 1.95 (see the last part). The gear room's eave hangs at about 1.95 m, so look at it first.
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
1. **Answered: yes** (the coordinator, 2026-12-22, for the insides that follow the last round). The question was: may the tree houses and the two daughter halls have a side door?** "Same outside" forbids it, and without it 12 houses and 2 halls cannot be gone into on foot. The unused front doors would stay as they look.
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

## Fitted to the kit's rules (`../insides-great-kit.md`)
A draft there, not compiled, so names may change. Doors that were 1.1 m wide are now 1.2, and the paper walk was run again: every room is reached.

| Building | Its insides (one room model each) | Doors from outside: x, y, z, w, h, face, step |
| --- | --- | --- |
| `pearlPalace` | 0 `hall`: audience hall, petition room, robing room | 0, -7.1, 1.8, 3.07, 3.3, front, 2.0 |
| | 1 `office`, joined: weighing room and vault | in from the back corridor at -11.1, 4.26 |
| | 2 `guard`, joined: back corridor and stair hall | in from the hall at 4.4, 4.26 |
| | 3 `quarters`, joined: the upper floor | in at the stair's head, about 9.4, 3.0, 8.0 |
| `diversHouse` | 0 family room | -4.6, -1.4, 1.7, 1.2, 1.95, front, 1.8 |
| | 1 drying room | 4.8, -0.2, 1.7, 1.2, 1.95, front, 1.2 |
| | 2 gear room | 3.6, -6.0, 1.7, 1.2, 1.95, front, 0.9 (the rail is 1.4 m off) |
| `motherTree` | 0 great hall and loft | 0, -10.84, 8.4, 1.47, 2.4, front, 1.8 |
| | 1, 2 side halls | +-7.6, 1.76, 8.4, 1.9, 1.95, front, 1.8 |
| | 3, 4 watch rooms, **if a side door is allowed** | +-26.56, -3.8, 7.5, 1.2, 2.2, toward the bridge (270 east, 90 west), 1.8 |
| `perchA`, `perchB` | 0 the one room, **if a side door is allowed** | 2.54, -2.6, 4.6 or 3.8, 1.2, 2.2, face 90, 1.8 |

- **Low doors: answered.** 1.95 m clear from floor to solid lintel, with no sill, is allowed (a body needs about 1.84). So the divers' doors and the Mother Tree's side halls are opened to 1.95; the drawn 1.85 and 1.9 are too tight.
- **The gear room's ceiling** goes to 2.4 m, or the camera sits only 1.5 m behind the head. By the roof's sums there is room: its curve is about 2.5 m up at the inner face of the front wall, and higher further in. That leaves about 0.1 m for the thatch: look at it in Blender.
- **Hallways.** The palace's two corridors are 2.5 and 2.6 m wide, over the 2 m asked.
- **`cutOff`: answered** (it was called `apart`). Said per place in the land's plan: `"cutOff": "no walk to it", "cutOffReach": 7.5` on `diversHouse2` only. 7.5 m is from the middle of the house to the front edge of its deck. Not in the live plan yet: it goes in with the great insides. Listed in `../insides-all.md`.
- Each room model needs one place at least, and people upstairs are put there unseen: one clerk at the scales, one guard in the stair hall, one attendant upstairs is enough to begin with.

## Drafted in code (2026-12-22)
`in_pearlPalace.py`, `in_diversHouse.py`, `in_motherTree.py`, with their views, on the shared parts. **Tried without Blender only.** Where these differ from the plans above, the code is right.

| Building | Wings | Triangles in the rooms | People, lamps | Paper walk |
| --- | --- | --- | --- | --- |
| Palace | 2 | 16,034 and 8,874 | 13, 23 | every place, both floors |
| Divers' house | 3 | 1,968, 2,016 and 1,112 | 3, 3 | every place |
| Mother Tree | 5 | 5,614, 2,048, 944, 786 and 786 | 6, 7 | every place, the loft too |
| `perchA` | 1 | 2,254 | 1, 1 | every place |
| `perchB` | 1 | 1,668 | 1, 1 | every place |

- The palace is two wings (a floor each), not four: the Furnace Palace does the same with a floor of that size, and it is within the limits.
- The family room has two beds, so that one can walk between them.
- The seat in the audience hall is empty on purpose: nobody has said who rules there.

**Tried again with the mended tool (`6f04d481`), which starts on the ground.** The palace is clean, from its steps to the upper floor.
- **Divers' house:** the front line of drying fish shut off the back of the room. It is shorter now and every corner is reached. The deck stands in water, so nobody comes to it from the ground: that is said in `HOUSE.apart`. The land's boardwalk is what must reach it.
- **Mother Tree: it needs `../faults/tree-rails.patch`.** With that, one walks from the ground up the stair to every room and the loft. Without it nobody gets to the great hall's door.

**The round decks have holes, in the game as it is now.** By the kit's numbers the solid floor under a round deck is four rectangles. On the Mother Tree about 25 square metres of the planks one can walk on have nothing under them, and about 1.4 to 2.3 on each small deck. The way past the great hall's front corners is one such place. The rail also has gaps one can slip through. The patch fills the floor and closes the rail; what is drawn does not change. Worked out from the code, tried only on paper, not seen in the game. It adds 136 stopping boxes to the Mother Tree. Shared kit code: for structures to take in or refuse.

**Side doors, drafted.** The two lesser halls have theirs toward the bridge, the 12 tree houses on their right side (+x), each 1.2 x 1.95 m through the middle of that side's lattice. The drawn front doors stay shut, as they look now. The higher tree houses hold a cook with herbs drying, the lower ones a weaver, so the two kinds differ. **All of these need `tree-rails.patch` too.** They are not for the last round.

**To look at in Blender:** the thatch over the gear room's 2.4 m ceiling; the edges of the two stair openings; the paper in the lattices; the palace floor; what is left of the lattice either side of each new side door.

## Second lot: small buildings by the water, 2026-12-22
Drafted in code (`in_<name>.py`), walked and looked at in stand-in pictures. **Nothing built or seen in Blender or the game.** Every place and corner is reached in all nine.

| Building | Rooms | Triangles | To know |
| --- | --- | --- | --- |
| `pirateHulk` | the pirates' hall in her hold, 4.8 x 12, and a plunder store forward | 3,414 | Her sides slope, so the hall is as wide as she is at the floor, and the way in is 1.8 m deep. The deck stays shut |
| `tideTower` | stove and stores below; beds, a table and the watch above | 3,675 and 1,724 | **Its door is drawn 1.2 m up with nothing before it.** The open model gets five steps, 1.5 m out, about 0.9 m past its 9 x 9 plot. The gallery with the fire is not reached |
| `seawardGate` | a watchman's cell in one foot, lamp oil in the other, 1.8 x 6.7 each | 552 and 3,304 | The recipe speaks of a landward door and draws none: these two are new. The arch stays open. No stair fits to the lamp room |
| `stiltHouseA`, `stiltHouseB` | one room each: one bed, or two beds and a table | 2,378 and 2,384 | Ceiling 2.12 m. They stand in six lands. The walk starts on the gangway: where it meets the shore is the land's doing |
| `reedHut` | one room | 1,866 | Ceiling 2.12 m. The eave before the door hangs at about 1.6 m, as today: one's head goes through the thatch |
| `junk`, `junkRed`, `junkReefed` | the skipper's cabin; jars, cloth or baskets on the shelves | 1,768 to 3,448 | 2.1 m high, one step down from the deck. At anchor: one flies there |

- `saltTower` and `brideShrine` are left open. One walks into both, and their terrors need the floor.
- Lamps in low rooms hang over beds, desks and stoves, not where one walks (`REVIEW-INSIDES.md`, 9). The divers' gear room and the Mother Tree's loft are mended the same way.
- The Pearl Palace's front pillars moved 1.2 m back, off the line of the side doorways, so that people pass them.
- **For the reviewer to say yes or no:** the tide tower's steps and the seaward gate's two doors are not on the closed models.
- **To look at in Blender:** the reed hut's eave and lintel under the thatch; dark strips beside the hulk's door; the hull's planks where the junk's cabin cuts them.
