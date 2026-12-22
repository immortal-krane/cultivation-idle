# Soul Valley: map sheet and proposed layout

A Foundation land, drawn 2026-12-08 with the rest of the mortal world's sheets. This is the first
approval: the layout seen from above, beside the map, before anything is built. **Nothing in the
game has changed for it yet.**

- `soul-valley-1-map.jpg`: the region cut from the world map, everything on it numbered.
- `soul-valley-2-today.jpg`: the walk as it is now, from above.
- `soul-valley-3-proposed.png`: the layout traced from the map. Its numbers match the map sheet.
  Yellow dots are places a player already knows; green dots are the gathering spots; red dashed
  outlines are today's buildings that have to move.
- `soul-valley-today-and-proposed.jpg`: the last two side by side.

## What the map shows, and where each thing goes

The painting looks north: a great gate glowing with soul-light at the head of the valley, stairs
down from it, a pagoda tower either side, purple light running in cracks down the slope among rock
spires and purple trees, and falls dropping to the green lowland at the bottom.

| No. | On the map | In the proposed layout |
| --- | --- | --- |
| 1 | A great gate with a glowing door | The soul gate: the Nine Star sect's front gate, rebuilt as the great gate |
| 2 | Stone stairs down from the gate | The stair from the gate down toward the shrine and the array, where it is today |
| 3 | Two pagoda towers either side | Two pagoda towers flanking the sect's front |
| 4 | A small lantern tower among the trees, right | A lantern tower on the slope east of the arrival |
| 5 | Purple light running in cracks down the slope | Soul-light in cracks across the upper valley, glowing at night (walkable) |
| 6 | Rock spires and purple trees | Rock spires round the valley's rim, purple trees across it |
| 7 | Falls dropping to the lowland | A low cliff across the south where the river falls, the road passing at its east end |
| 9 | A village at the bottom | Willowmere, past the walk's south edge |

## The large buildings

| No. | Building | Size |
| --- | --- | --- |
| 1 | The soul gate | About 20 m wide, 8 m deep and 16 m tall, a tiered roof, the door glowing |
| 3 | A pagoda tower | About 7 m square and 16 m tall, two roofs on a stone base |
| 4 | The lantern tower | About 5 m square and 9 m tall |
| 6 | A rock spire | Rock pillars 10 to 14 m across, 20 to 35 m tall |

Today Soul Valley is the Nine Star sect's walled compound in open grass, a few huts round the
wayside shrine and the river down the west side. There is no gate tower, no soul-light and no
falls.

## What changes for the player

- **The sect's gate is the great glowing gate from the map,** seen from where you arrive, with a
  pagoda tower either side.
- **Soul-light runs in cracks down the valley** from the gate, faint by day, bright at night.
- **Rock spires and purple trees** close the valley in.
- **The river falls over a low cliff** at the valley's south end; the Willowmere road passes
  beside the falls.

## Places players know

- **Stay:** the Nine Star sect and its pavilion, the wayside shrine, the teleport array, the
  Circle That Faces Inward, the Pool Without a Reflection, the Weeping Stele, both hunting grounds
  (the Weeping Hollow, the Hall of Empty Armour), all three road stones, all three secrets and every
  gathering spot. You arrive where you do today.
- **Move:** nothing.

## Choices made to fit the walk

- **The gate is the sect's own front gate,** not a second building in front of it.
- **The soul-light is in the ground's colour, not cut into it,** so nothing is blocked.
- **The falls sit on the river's existing course,** so the lake and the Weeping Hollow stay as
  they are.

## What it needs built

- **In the land:** the cliff and the falls, the soul-light cracks, the upper valley's colour, rock
  spires, purple trees.
- **In Blender:** the soul gate, a pagoda tower, the lantern tower, a rock spire.
- **Reused:** the sect's halls and walls, the huts, the stair.

## Changed after your notes

This replaces the layout above where they differ; the picture shows the new one. The sheet now
uses the stage 62 names: the Valley of Wailing Souls, the Gate of Wailing, the Star Halls.

- **The valley is narrow on the way in:** crags and blossom groves close round the approach from
  the falls to Pilgrims' Rest (9), close in again above the hamlet, then open out at the forecourt
  below the gate.
- **The Gate of Wailing (1) closes the long sightline:** the approach runs straight up the valley
  to it, and the West Star Hall (2) and East Star Hall (3) stand either side, so you see the gate
  between them all the way up. The Star Stair (4) climbs from the forecourt to the gate.
- **The ground lightning is drawn as jagged, glowing cracks** (dotted violet), never like a path;
  the walking paths are plain and solid.
- **The star-watching tower (5)** on the east slope.
- **First walk (gold):** A Valley approach → B Blossom trail → C Temple forecourt → D Violet gate →
  E Temple hall.
- **Moves:** nothing. (The Weeping Hollow already reaches the river today; that is unchanged.)

## To approve

Is this your map? If something should sit elsewhere, say which number and where.

## Built (2026-12-08)

![Soul Valley as built](soul-valley-built.jpg)

- **The valley's mouth:** a low cliff across the south, about 5 m, swinging south round the farms
  at either side; the valley floor behind it raised to one level. The Falls of the Valley Mouth drop
  off it beside the river into their pool; the Willowmere road comes down past them.
- **The Gate of Wailing** is the Nine Star sect's front gate now, at the head of the Star Stair, its
  door lit with soul-light. (It was not seen in the game until 2026-12-22: nothing said where its
  name and emblem hang, so the walk drew the shared gate instead. Fixed, with a test over every land.)
- **The West and East Star Halls** stand either side of the gate on terraces raised level with it,
  so you see the gate between them all the way up the approach.
- **The star-watching tower** on the east slope, its lantern room glowing.
- **Twelve rock spires:** six round the rim, four closing in round the approach below and above
  Pilgrims' Rest, two by the forecourt. Seven plum-blossom trees along the approach.
- **Twelve cracks of soul-light** across the valley, jagged and glowing violet. You walk over them;
  none is a path.
- **New models (Blender, in `art/blender/`):** the Gate of Wailing, the Star Hall, the star-watching
  tower, and in `props/` the two rock spires and the soul-light crack. Shared colours in `soulvale.py`.

Where it differs from the proposal:

- **One gathering spot moved about 9 m:** the herb north-west of the sect, where raising the valley
  floor left its old place on a slope.
- **The rim's old upward-flowing soul fall is gone:** a region's falls come either off its cliff or
  down its rim, and this valley's are now the falls at its mouth.
- **The cracks are painted bright, not lit:** they read as glowing by day; at night they do not give
  off light of their own.
