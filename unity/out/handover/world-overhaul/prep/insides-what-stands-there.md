# What stands where a wall, a door or a floor would come

For the authors of the insides in `insides-all.md`, groups 2 and 3. Written 2026-12-22 by the Unity side.

**How it was measured:** read out of the built lands (every kept place, seat, find, lair, hunting ground, person, walker's round and thing within 6 m of each building), and from the solid boxes each recipe makes. **Nothing was looked at in the game.** The Fallen Battlefield was last built on 18 December, so its pavilions may move a few metres at the next build.

**The numbers are the model's own,** as you draw it: (x, y, z), front at minus y, z over the building's foot. All stand at scale 1, except the Sun Pagoda (its depth is 0.9 of the drawing).

## Three things first
1. **Put none of these in the real kit before the shared code is in.** The game already takes any `<name>Open` it finds in the kit, for nearly every landmark. A great building without a door in its sockets stops the whole build.
2. **Nothing here moves because a model opens.** The builder looks at the plot, not at the walls. So no find, seat or kept place is lost, as long as the plot stays the same size.
3. **Three buildings hold a terror: `saltTower`, `ruinedYamen`, `brideShrine`.** It appears within 6 m of the middle, on whatever solid a line from 30 m above meets first. **A solid ceiling, upper floor or roof there puts it on the roof.** Keep the middle open to the sky for solids (a drawn roof with no box is fine, as the bride's is today), and the floor clear for the fight.

## Group 2, the great ones

| Building | What stands there | What it means for the drawing |
| --- | --- | --- |
| `furnacePalace` (Ember) | Nothing on its terraces. At its right foot, z 0, the square's tea sellers: tables (20.2, 5.6) and (23.4, 4.8), sitters (20.8, 5.5), (23.3, 5.4), (20.5, -6.8), trays (18.5, -6.9), baskets (23.3, -7.4). A notice board at (-15.5, 5.6) | Those within 21 m of the middle are **inside the lower terrace's stone already**, a fault of today (below). No door in the right or left side of the lower terrace. The front stair (x -3.5 to 3.5, from y -24) is clear |
| `pearlPalace` (Isles) | Nothing | Free. The hall's walls stand at x 13.1, y 7.1; the floor is at z 1.8. Banners and pots stand before the front at y -19 to -20, off the stair |
| `crossTower` (Red Dust) | A notice board (-15.5, 5.6) and two people reading it (-15.9, 4.5), (-14.9, 4.6), just off the round foot | Free inside. Do not widen the foot. Four stairs come up, one on each side: the city walks round it, so one door is enough and the front one is best |
| `bellTemple` (Frostpeak) | Kong Jue at (6.1, -26.3) and Jing Yuan at (20.3, -17.7), both on the ground outside. A haystack (-16, -13), half in the lower terrace. **The bell is struck by hand on the upper terrace** (`ring-the-bell`): within 8 m of the middle, floor at z 7.2 | Leave the upper terrace, its floor and its stairs as they are. Rooms fit in the lower terrace, z 0 to 3.6: a door in its front to the **left** of the stair (x -4 to -14) is clear of Kong Jue. With 3.6 m from the ground to the terrace, the ceiling is about 3 m |
| `buriedCourt` (Mirage) | Nothing in the face or its arch. The hunting ground is before it to the right: middle (38.4, -24.7), 24 m round | The arched way (x -3 to 3, y -8 to 12) is free, and today ends at y 12 to 13 in solid rock. **Easiest is what the mines do already:** walk into the dark at the way's inner end and be in chambers far below, behind a short fade. Then the face stays exactly as it is, and the chambers are one `cavern` model, any size. No `Open` model is needed |
| `lampHall` (Ghostlight) | Nothing. On posts, in water; the walk meets the deck at the front | Free. Deck at z 1.6, today's house is one solid box (x 7.4, y 4.6). Keep the deck and its edge where the walk comes in |
| `reedmoorPavilion` (Blackwind) | Nothing | The open hall (floor z 1.9) stays open. Its solid core (x and y 1.9) is where a stair can go; the closed floor is z 5.8 and up, 10 by 10 m |
| `customsHouse` (Red Dust) | **Kept place** `oldCustomsHouse`: found from (0, 7.0), behind the back wall. **Find** `customsChest`, "the customs strongroom": the chest at (-4.8, -2.8), before the arch; searched from (-6.1, -7.6) | Leave x -6.5 to -3.5, y -8 to -1.6 clear: no wall, step or thing. Rooms fit on the counting-room side (x 0.6 to 8.6, y -3.8 to 5.4). The great balance is at (5, -5): the way in goes past it |
| `sunPagoda` (Mirage) | Nothing | Free. Floor z 1.5, ground floor 9.2 m square, floors at z 5.6, 8.5 and 11.5. On its own island; the stone walk comes in at the front |
| `caravanserai` (Red Dust 5, Mirage 2, Ember 1) | Nobody in any yard. Lamps outside the front wall at Cinderforge and Six Roads | Free. The gallery floor is z 3.3 and has no way up today. Eight are built, so its rooms cost the most memory of all: keep to one room model. The arch (x -2.4 to 2.4) must stay open for beasts |

## Group 3

| Building | What stands there | What it means |
| --- | --- | --- |
| `diversHouse` (Isles, 3) | Nothing | Free. Three huts on one deck (z 1.7): one building can have several doors |
| `artifactForge` (Azure, 2) | **A bench** in each (the forge; the puppet workshop): used from (0, -6.5), at the front edge. Two people working inside: (0.2, -1.2) at the anvil and (2.8, 0.1) crouched at the furnace | **It is an open shed: one walks in already.** Strike it off, or add only things against the walls. No wall or door across the front |
| `peakPagoda` (Cloudpiercer 4, Isles 2, Coast 1, Mirage 1) | Nothing but a stone lantern at the foot in two of them | Free. Ground floor 5.4 m square (z 0.9), the next 4.8 (z 4.0). Three of Cloudpiercer's have no bridge and are reached by flying |
| `lakePagoda` (Willowmere, Isles) | Nothing | The ground floor is an open hall already. Only the two closed floors want an inside, and a stair to them |
| `saltTower` (Red Dust) | **The lair of Red Ledger**, on the middle; come to from (-6.5, 0) | Rule 3. It is gutted and one walks in: a ledger, a bed and a chest against the walls would be enough. No upper floor over the middle |
| `tideTower` (Coast, 4) | Nothing | Free. 6.2 m square inside at most, floor z 1.2, one solid block up to 9.4 |
| `seawardGate` (Ghostlight) | Nothing in it | The arch (x -1.9 to 1.9) stays open. The recipe already draws a door on the side away from the sea |
| `brideShrine` (Ghostlight) | **The lair of the Bride**, on the middle; come to from (0, 9.0), behind | Rule 3. Its front is open already. Her chair (y -6.9 to -2.5) and the altar (y 2.6 to 3.8) leave the terror little room as it is: add no solid thing |
| `emptyArmoury` (Soul Valley) | Nothing | No roof; one walks in. By the list's own rule it stays open to the sky: strike it off |
| `ruinedYamen` (Soul Valley) | **The lair of the Weeping Magistrate**, on the middle; come to from (0, 7.5), behind | Rule 3. Half roofless, one walks in: strike it off, or only things by the walls |
| `campPavilion` (Battlefield, 6) | Nothing | Free. The great tent is x 4.4, y -3.1 to 5.5 |
| `pirateHulk` (Isles) | Nothing in it. The camp round it is 7 m and more away | Free. Today two solid boxes; the hull inside is about 8 by 18 m. The door is cut in her ribs: say which side in the sockets |
| `motherTree` (Venom) | **Kept place** `motherTree`: found from (0, 23.5), behind, where the stair starts. **Find** `jungleHollow` at (-4.8, -2.8, 0), among the roots at the ground | The hall is on the deck at z 8.4, well over both. Leave the foot of the tree and the stair behind alone |
| `perchA`, `perchB` (Venom, 6 each) | Nothing | Free, but small: the house is 5.2 by 3.8 m on the deck (z 4.6 and 3.8), 2.5 m high. The whole room can be used: the tree's bole stands behind it, at least 0.6 m clear of the back wall (y -0.7) |
| `cityGateGrand` (Azure 4), `redGate` (Red Dust 6, Ember 3) | The road goes through; a porter walks the west gate's way | The way (x -5 to 5, up to z 7.1) stays free. The room over it starts at z 10, so it needs a stair of 10 m: inside a bastion (x 7 to 18, y -5.9 to 5.9). The **city's side is plus y**: put that door at the back, not to the road |
| `cinderGate` (Ember 8; the Battlefield's 4 go at its next build) | The road. **At the arch at 5103 E, 849 S a town house stands inside the right tower** (7.3, 0), a fault of today | The way (x -3.8 to 3.8, up to z 6.3) stays free. Towers 4.4 by 5 m. These stand on roads and are the one kind placed without the door code. My patch covers them |
| `drumTower` (Azure) | Two guards on the stone deck it stands on, (2.4, 8.2) and (-2.4, -8.2), off the tower | The first floor is open on every side already, with the great drum in the middle (x 1.1, y 0.8). Only the lattice storey (z 4.7) wants an inside, and a stair to it |
| `wardBellTower` (Azure, 3) | Nothing. Bamboo and flowers grow round it from 6.2 m out | Free. 7.4 m square, floor z 1.2 |

No story spot and no seat lies in or against any of these. The stories only name the kept places above.

## The Blood Moon's halls (Blackwind)
Measured the same way, in the marsh as built on 22 December. All stand at scale 1, on the spots in the plan.

| Building | What stands there | What it means |
| --- | --- | --- |
| `bloodHall` | **Three named people on the front deck** (z 2.6), all facing the water: Ye Wushuang (4.1, -7.8), Zhao Yin (9.5, -7.2), Hong Lingxi (-9.5, -7.2). Walks come in at the front, left and right | The door at the front is free: the steps are x -3.2 to 3.2. Put nothing solid on the front deck |
| `bloodStage` | **Three named people on the planks** (z 2.6), facing the middle: Xue Wuhen (-4.3, 4.3), Qin Muyao (4.3, 4.3), Yan Hongluan (-4.3, -4.3). Walks come in on all four sides | Open to the sky. Leave it as it is |
| `bloodTower` (-2542, -3290) | Nothing. Walks at the front, left and right | Free |
| `bloodTower` (-2458, -3290) | Nothing. Walks at the front, left and right | Free |
| `bloodTower` (-2538, -3345) | Nothing. Walks at the back and right | Free. One goes round the deck, 1.8 m wide, to a door at the front |
| `bloodTower` (-2462, -3345) | Nothing. Walks at the back and left | The same |
| `bloodTower` (-2404, -3466), turned 45 degrees | Nothing. Walks at the left and right | The same |
| `bloodTower` (-2232, -3306) | Nothing. Walks at the left and right | The same |

- **Nobody there walks about or comes after the player.** The six are to talk to, and stand on one spot each. The land has no other townspeople or walkers within 330 m of the hall.
- **The six find their floor from 2.2 m above it,** within 5.6 m of their spot (`Folk.cs`). Rooms inside the closed walls do not disturb that. A new solid thing on their spot would push them aside.
- **Blood Moon disciples are fought elsewhere:** the hunting ground The Black Water, 24 m round (2754.7 W, 3453.2 S), is over 200 m from the nearest of these, and its king's clearing too. They give up long before.
- No lair, find, seat, kept place, meeting or story spot is on the decks or within 6 m.

## Two faults of today, found while measuring
- **Cinderforge's square:** the tea table (20.2, 5.6), the herb trays, two sitters and the notice board are placed for a small tower in the middle, so they stand inside the Furnace Palace's lower terrace.
- **Ember's arch at the edge of the ash:** the house in its tower, above. Three people live there.
