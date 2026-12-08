# Kunlun Highlands: map sheet and proposed layout

A Foundation land, drawn 2026-12-08 with the rest of the mortal world's sheets. This is the first
approval: the layout seen from above, beside the map, before anything is built. **Nothing in the
game has changed for it yet.**

- `kunlun-1-map.jpg`: the region cut from the world map, everything on it numbered.
- `kunlun-2-today.jpg`: the walk as it is now, from above.
- `kunlun-3-proposed.png`: the layout traced from the map. Its numbers match the map sheet. Yellow
  dots are places a player already knows; green dots are the gathering spots; red dashed outlines
  are today's buildings that have to move.
- `kunlun-today-and-proposed.jpg`: the last two side by side.

## What the map shows, and where each thing goes

The painting looks north: the fallen sect's fortress across the back, its great arch in the middle,
a meadow of fallen stones in front, cliffs at the bottom dropping toward the Ember Wastes.

| No. | On the map | In the proposed layout |
| --- | --- | --- |
| 1 | A great stone keep under a pagoda roof | The fallen sect's keep, behind the wall, north of the arch |
| 2 | A hall with an arched door, to the left | The arched hall, west of the keep |
| 3 | A small tower with a pagoda roof | A pagoda tower east of the keep |
| 4 | A great stone arch, broken at the top | The Gate of the Fallen Sect, where it stands today, set in the wall |
| 5 | The wall running east, with towers and a stair | The fortress wall across the north, broken in places, with four towers |
| 6 | A waterfall behind the wall | Falls off the heights at the back into a pool |
| 7 | Fallen stones and pillars on the grass | Ruins strewn across the meadow between the arch and the camp |
| 8 | A small gatehouse with low walls, left | Ramstone Camp's gate, made from the ruins, on its west side |
| 9 | A red banner on a pole | The banner over the Broken Halls, at the wall's east end |
| 10 | Paths winding across the meadow | The roads out, as today |
| 11 | Cliffs at the front | The meadow's south edge, past the walk's edge |

## The large buildings

| No. | Building | Size |
| --- | --- | --- |
| 1 | The keep | About 16 m square and 30 m tall, a pagoda roof on its top |
| 2 | The arched hall | About 16 m by 12 m and 14 m tall, an arched door |
| 3 | The pagoda tower | About 7 m square and 16 m tall |
| 4 | The great arch | About 14 m wide and 12 m tall, broken at the top |
| 5 | The wall tower | About 7 m square and 12 m tall, battlements |

Today Kunlun is open meadow round Ramstone Camp, a village of huts with a market and a teahouse.
The Gate of the Fallen Sect stands alone to the north; there is no fortress, no wall and no water.

## What changes for the player

- **The fallen sect's fortress stands across the north:** its wall broken in places, four towers,
  the keep, the arched hall and the pagoda tower behind it, the great arch where the Gate stands.
  You walk through the arch into the ruined grounds; the keep and halls are shut ruins to look at.
- **Ruins across the meadow** between the arch and the camp, and falls off the heights behind.
- **Ramstone Camp stays as it is,** with a gate on its west side made from the ruins.

## Places players know

- **Stay:** the teleport array, the Gate of the Fallen Sect (it becomes the wall's arch), the
  Sword-Planted Cliff, the Westwind Bell, the camp and its market, both hunting grounds (the Ram
  Pastures in front of the wall, the Broken Halls at its east end), all five road stones and all
  three secrets. You arrive where you do today.
- **Move:** one ore spot that sits on the wall line, a few metres; one snow lodge behind the wall,
  about 12 m north.

## Choices made to fit the walk

- **The wall has gaps** where the Cloudpiercer road and the paths cross it, as a ruin would.
- **The cliffs at the front are the walk's southern edge,** not a drop inside it.

## What it needs built

- **In the land:** the heights behind the wall, the falls and pool, the ruins.
- **In Blender:** the keep, the arched hall, the pagoda tower, the great arch, a wall tower, and
  fallen-stone pieces (broken pillars, a toppled block, rubble).
- **Reused:** the camp's huts, stalls and teahouse; the wall.

## Changed after your notes

This replaces the layout above where they differ; the picture shows the new one.

- **The castle stands on a plateau,** 8 m above the meadow, its edge a cliff. The curtain wall
  sits back from the edge in the west and runs along the edge itself in the east, out to the east
  bastion (4) with the falls (8) dropping off the same edge beside it into a pool.
- **The Great Gate is where the Gate of the Fallen Sect stands today,** its two gate towers (5)
  standing forward of the wall on the plateau's lip.
- **A ramp climbs from Ramstone Camp** up the plateau edge to the gate (10). The Cloudpiercer road
  leaves through a breach in the east wall, where its road stone stands today.
- **The Stone Keep (1) stands on a raised stone base,** 34 m square and 3 m high, the keep 24 m
  square and 40 m tall on it; the Elders' Hall (2) beside it; the west postern (6) in the west
  wall.
- **Moves:** the ore spot on the plateau edge, about 10 m south onto the meadow; the snow lodge,
  under the new east wall, about 14 m north into the castle yard.
- **First walk (gold):** A Ramstone Camp → B Plateau ramp → C Great arched gate → D Castle yard →
  E Stone Keep.

## To approve

Is this your map? If something should sit elsewhere, say which number and where.

## Built (2026-12-08)

![Kunlun as built](kunlun-built.jpg)

- **The plateau:** the land behind the wall stands 8 m over the meadow, a cliff on its south edge
  the width of the walk. The Highland Falls drop off its east end beside the East Bastion into a pool.
- **The ramp:** from Ramstone Camp north, level across the meadow, then up the plateau's face to the
  Gate of the Fallen Sect, level for its last 10 m so the gate stands flat.
- **The castle:** the Stone Keep on its base at the back, the Elders' Hall west of it, the pagoda
  east, two gate towers either side of the gate, wall towers along the curtain, the west postern and
  the East Bastion. The curtain wall runs three storeys high, with gaps for the gate, the
  Cloudpiercer road and the open north as a ruin would have.
- **The ruins:** fifteen broken pillars, toppled blocks and rubble heaps across the meadow and the
  Broken Halls.
- **New models (Blender, in `art/blender/`):** the keep, the Elders' Hall, the pagoda, the wall
  tower, the bastion, and the three fallen-stone pieces (`props/`). Shared colours in `kunlunfort.py`.

Where it differs from the proposal:

- **The north-west corner is pulled in** about 10 m so its tower stays inside the walk.
- **Two gathering spots moved further than "a few metres"**: the herb by the old keep site about
  4 m, and the ore spot on the ramp's line about 10 m east, off the ramp.
- **The snow lodge** moved behind the wall to z -98, as drawn.
