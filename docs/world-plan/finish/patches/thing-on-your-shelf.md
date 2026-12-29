# Things on your shelf (row E469.4b)

In the cave abode's hall, a board on the side wall holds a small thing for each keepsake put on the shelf: a cup, box, roll, jar or
stone, by its name. At most eight show, oldest first; the shelf page still lists them all. No shelf when nothing is on it. It stops
nobody. Only the cave abode: town houses are not touched.

- Files: `Game/Abode.cs`, `Game/AbodeHome.cs`, `src/steam/abode.ts` (the home answer also names what is on the shelf, so the engine
  has to be built again). No patch in this folder touches them.
- Off: `-noshelf`.
- Look at: go home with a keepsake on the shelf. The place is chosen from the room's size alone (side wall, 1.55 m up), so see that the
  board is on the wall, not in it or floating, is not across a window, and is not through tall furniture you set there. With none, no board.
- Something put on the shelf while at home shows after the next arranging, or the next time you go home.
- Neither compiled nor seen; the engine line is not type checked or tested.
