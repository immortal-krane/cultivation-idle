# Leviathan Coast: map sheet and proposed layout

A Foundation land, drawn 2026-12-08 with the rest of the mortal world's sheets. This is the first
approval: the layout seen from above, beside the map, before anything is built. **Nothing in the
game has changed for it yet.**

- `leviathan-coast-1-map.jpg`: the region cut from the world map, everything on it numbered.
- `leviathan-coast-2-today.jpg`: the walk as it is now, from above.
- `leviathan-coast-3-proposed.png`: the layout traced from the map. Its numbers match the map
  sheet. Yellow dots are places a player already knows; green dots are the gathering spots; red
  dashed outlines are today's buildings that have to move.
- `leviathan-coast-today-and-proposed.jpg`: the last two side by side.

## What the map shows, and where each thing goes

The painting looks north: green heights and a high waterfall at the top left, a harbour town of
temple roofs on a cliff headland, the open sea to the right with sea stacks and boats, and a
leviathan's skeleton lying along the bottom.

| No. | On the map | In the proposed layout |
| --- | --- | --- |
| 1 | A giant skeleton, skull on land, its spine and tail running into the sea | The leviathan's bones along the south shore: the skull behind the Great Jaw, ribs arching over the beach, the tail rising from the water |
| 2 | Temple halls with tiered roofs on the cliff top | The sea temple, north-east of the town |
| 3 | A pagoda at the cliff's edge | The cliff pagoda, above the tide flats |
| 4 | A waterfall off the cliffs into the sea | The river falls off the cliff into the sea |
| 5 | Sea stacks standing in the water | Sea stacks offshore |
| 6 | Junks in the bay | Boats moored in the bay |
| 7 | A high waterfall off the heights | The high falls where the river comes off the heights, past the north-west edge |
| 9 | The harbour town on its headland | Tidewatch Harbour, as it is |

## The large buildings

| No. | Building | Size |
| --- | --- | --- |
| 1 | The leviathan skull | About 14 m by 10 m and 8 m tall; the Great Jaw is its lower jaw |
| 1 | A rib | About 16 m long, arching 10 m over the beach (five of them) |
| 2 | The sea temple | About 14 m by 12 m, three tiered roofs |
| 3 | The cliff pagoda | About 7 m square and 18 m tall |
| 5 | A sea stack | Rock pillars 7 to 14 m across, 15 to 25 m tall |

Today Leviathan Coast is Tidewatch Harbour on open grass, with the river across the north, the
pier on dry ground and the Great Jaw alone to the south. There is no sea in the walk.

## What changes for the player

- **The sea comes in from the east:** cliffs along the north shore, tide flats in front of the
  town where the pier stands, deep water past them with sea stacks and boats.
- **The leviathan lies on the south beach:** walk under its ribs from the Great Jaw to where its
  tail goes into the waves.
- **Temple roofs on the cliff top:** the sea temple and a pagoda looking over the flats.
- **The river ends in a waterfall** off the north cliffs into the sea.

## Places players know

- **Stay:** the town and its market, auction house and restaurant, the teleport array, Tidewatch
  Pier, the Great Jaw, the Tide Bell, both hunting grounds (the Tide Flats, the Drowning Reach),
  all three road stones, all three secrets and every gathering spot. You arrive where you do today.
- **Move:** nothing.

## Choices made to fit the walk

- **The shore runs wide of the town.** On the map the sea is at the town's feet; here the tide
  flats sit between, so the pier, the Tide Flats and the gathering spots out there stay where they
  are and stay walkable.
- **The skull sits behind the Great Jaw,** not at the map's far left, so the landmark stays put.
- **The high falls are past the walk's edge,** seen from the north.

## What it needs built

- **In the land:** the sea and its shore, the tide flats, the north cliffs and the falls, the
  beach.
- **In Blender:** the leviathan skull, a rib, a run of spine bones and the tail, the sea temple,
  the cliff pagoda, sea stacks.
- **Reused:** the town's buildings, the pier, the boats.

## Changed after your notes

This replaces the layout above where they differ; the picture shows the new one.

- **The leviathan lies offshore,** read as one animal: a skull about 38 m long in the shallows
  (eye socket and nostril showing), with the Great Jaw as its jawbone fallen on the beach; a rib
  cage that narrows from 36 m across to 15 m; and a spine that tapers out to the tail.
- **Three heights, drawn and in a side view:** the town and the Harbour Gate (2) on the cliff top
  (+12 m); a stair cut into the cliff face, two flights and a landing; the working quay at the
  cliff's foot (+2 m), with three long piers out across the tide flats to deep water.
- **The overlook (9) stands on the south headland,** on solid ground, looking across the water at
  the ribs side-on. The bone pier (10) leaves beside it for the Isles.
- **Two harbour pagodas (1)** on the cliff top, north and south of the town; Gatefall (4), the
  town's stream, drops off the cliff onto the quay.
- **The tide flats stay walkable at low tide,** so the Tide Flats, Tidewatch Pier and the
  gathering spots out there stay where they are.
- **First walk (gold):** A Inland road → B the Harbour Gate on the cliff top → C Harbour stair, in
  the face → D Working quay → E Skeleton overlook.

## To approve

Is this your map? If something should sit elsewhere, say which number and where.

## Built (2026-12-08)

![Leviathan Coast as built](leviathan-coast-built.jpg)

- **Three heights:** the town and everything west of the cliff stand 13 m over the water; the cliff
  runs from the south beach north past the town to the river's mouth; the quay at its foot is 2 m
  over the water and the tide flats a little lower, out to the sea in the east and south.
- **The Harbour Gate** at the head of the harbour stair, which goes down the cliff in two flights
  and a landing to the quay and Tidewatch Pier; the fisher's hut on the quay south of the stair's foot.
- **The quay** along the cliff's foot, and two long piers out across the flats to deep water.
- **The leviathan offshore:** the skull half sunk in the shallows west of the bones, then three runs
  of rib cage, each narrower than the last, and the tail going out into the waves. You can walk under
  the ribs. The Great Jaw stays on the beach as its jawbone.
- **The harbour pagodas:** the harbour master's north of the town, the sea god's south of it; the
  Skeleton Overlook on the headland looking at the ribs side-on; two sea stacks in the deep water.
- **New models (Blender, in `art/blender/`):** the Harbour Gate, the harbour pagoda, the overlook,
  and in `props/` the skull, the three rib runs, the tail and the two sea stacks. Shared colours in
  `harbour.py`.

Where it differs from the proposal:

- **No Gatefall and no bone pier yet.** A fall off this cliff needs the cliff falls rebuilt for a
  cliff that runs south to north; the bone pier had no deep water beside the overlook that was clear
  of the ribs.
- **The harbour master's pagoda** stands just north of the town rather than out by the river, which
  wets the ground there.
- **The high falls** come down the rim in the north-west, at the river's head.
- **The skeleton** lies a little further south-west than drawn, so all of it stays inside the walk.
- **No gathering spot, landmark or secret moved.**
