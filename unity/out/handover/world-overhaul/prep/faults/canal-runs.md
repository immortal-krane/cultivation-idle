# The water of Willowmere's canals runs (for World-e5, with one build of Willowmere)

By prep-6-8, 29 December, on the coordinator's yes. **Written, not compiled and never run**: it is compiled when World-e4 stands. It applies to steam-lore 60a17bdd with `git apply --ignore-whitespace`.

**Why.** The canals are dug level, and the build gives a current only to water that slopes. The earlier pictures `water-flow` were taken of a river that has one, and even there the ripples alone told no direction. So this does three things:

1. **The water** of both canals goes along their line at 0.35 m a second, 0.2 to 0.3 where they meet and by the stone. In through the east arm, past the silent mill, through the town and round it, out by the west mill: the way the Azure River goes past both mouths. It is asked for in the plan (`"runs": 0.35`). It makes no sound: the ear begins at 0.4.
2. **Leaves** drift with it, a handful in each five metres (`CanalLeaves.cs`). `-noleaves` leaves them out.
3. **The mill wheels** of a land whose canals run turn the way the water by them goes, and no faster than it. The land's report says for each which way and how fast.

**Nothing else moves.** Of the 17 plans only Willowmere's has canals; without `runs` nothing changes, and the wheels of other lands stay as they are. In Willowmere water runs only within a canal's own width and at its height: tried by arithmetic on the real lines, the lake, level ground 8 m off and water 10 cm lower stay still.

**What to look at after the build**
- The report: two lines `canal … runs at 0.35 m a second`, and one line for each of three mill wheels. "no water runs by it" is a fault.
- `prep/views/walk-e4.txt`, the four films `willowmere-w2-…`, played again: leaves go west in the town, the lowest paddles go with them. No seam where two tiles meet, no leaf on the stone.
- Frame time in the town, with and without `-noleaves`.

**One thing it touches.** What makes the silent mill strange is still the owner's to say (L1603, L4069). One idea on paper was that the water there lies still. The owner now asks to see it flow at that very mill, so that idea falls away; the question itself stays open.
