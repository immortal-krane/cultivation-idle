# Clouds to fly through, and land beyond the border: plan and first drafts

2026-12-23, lands-6-8. The owner asked for both, in the coordinator's session. On paper only: three patches in `sky-and-beyond/`, **none applied, compiled or seen**.

## What is there today

**The border on foot is open, and that is a fault in the game now.** Nothing holds a walker or a rider at the last tile. The ground's colliders end there, so by the code they fall, and nothing sets them back. It concerns about 24 km of border: 15.6 km in the north, 7 to 9 km in the west and 2.3 km in the south, wherever that border is dry. In flight they stop dead, and cannot even slide along it.

**Trees stand in the sea.** The map stops in the middle of dry land in the north and west. The regions' woods go on for up to 896 m past it, but no ground was ever laid there. I counted 107,000 trees in the built lands, from Soul Valley (44,000) to the Fens (3,800), on ground that is not drawn, with the sea's sheet under them.

| Stretch | What one sees beyond it now | What it should be |
| --- | --- | --- |
| North: Soul Valley, 3.8 km | a strip of sand 48 to 64 m wide, then sea with trees in it | wood, then dark hills |
| North: Frostpeak, 6.4 km | the ground drops 200 m to that strip | wood below, then snow ranges |
| North: Cloudpiercer, 5.1 km | the strip, trees in the sea | wooded mountains |
| West: Soul Valley, 3.6 km | the same | dark hills |
| West: Willowmere, 2.3 km | canals and fields cut off at a line | pools and fields, then low hills |
| West: Blackwind and the Fens, 3.6 km | the same | marsh and low wood |
| West: the Fens' last kilometre; east; most of the south | open sea, running on 9 km | as it is |
| South: Southern Wilds, 2 km | about 100 m of ground, then a real coast and the sea | as it is |

Ember, Mirage, Red Dust and the other desert lands do not touch the outer border, so no desert is needed.

## First release

**1. Clouds** (`1-sky-clouds.patch`: new `SkyClouds.cs` and `SkyCloud.shader`; two lines in `DayLight.cs`; one word in `CloudSea.shader`)
- Heaps of soft puffs, 170 to 330 m over the ground, drifting with the wind the grass has. More under a closing sky, few over sand and ash, lower and thicker round high peaks.
- They take the hour's own light. Storm clouds are darker below.
- **Going in:** the air whitens over about a second, shreds go by, sound softens. One still sees about 250 m, so a mountain is never hit unseen.
- **No hard edges:** a puff fades where rock stands in it, and lets go before it touches the eye. Clouds gather and thin; none appears at once.
- **Calm camera** (the setting there is): sight stays at about 430 m, and no shreds.
- **Lighter drawing:** 11 puffs to a cloud instead of 20, and 1.7 km instead of 2.7.
- On foot on a high road, a cloud only thickens the air a little: sight closes at about 1 km. Under a roof it does nothing.
- The seas of cloud are now drawn just after the water, before these. Otherwise a sea far below would be painted over a cloud in front of it.

**2. A soft edge** (`2-soft-edge.patch`: `Walker.cs`, `TileStreamer.cs`, new `Outskirts.cs`)
- In flight they are slowed over the last 110 m and come to rest 5 m from the end. On foot and riding it is 6 m and 2.5 m. They can always go along the border or back.
- After pushing for a second, one line, at most every 90 s: "No path leads on from here. Beyond is wild land." or "There is only open water that way."
- Whoever gets past it anyway, falling or in flight, is set back where they last stood.
- The same slowing holds wherever flight already ended at open sea inside the world. No place that could be reached is closed, except the last 5 m of a tile in the air and 2.5 m on foot.

**3. The land beyond** (`3-land-beyond.patch`: new `LandBeyond.cs`, four lines in `FoothillsFar.cs`)
- 6 km of ground past the northern and western edge. The haze closes at 4.6 km (5.1 at sunset), so its end cannot be seen.
- For the first 860 m it is the very ground those trees were planted on, so they stand on it at last. Then it rises into the ranges and hills in the table.
- Where trees stand it is drawn as finely as the far land inside: a point every 8 m where the ground is folded, every 16 m where it is even.
- Canals cut off by the map break up into pools instead of running on as straight as a ruler.
- The sand strip along the edge takes the colour of the land behind it.
- Nothing there can be stood on, and nothing has a name.

## What each needs

| Patch | Needs |
| --- | --- |
| 1, 2 | a pack |
| 3 | the lands joined again, then a pack. **No land rebuilt** |

**Patch 2 should go in even if the others wait**, since it closes the hole. Patch 3 fits any round that joins the lands anyway.

## Cost (worked out, not measured)

Budget: no view over 8 ms in the middle, worst frame under 33 ms (`PERFORMANCE.md`; views there took 2 to 5.6 ms).

| Patch | Drawing | Processor and memory |
| --- | --- | --- |
| 1 | 1 draw, up to about 1,100 soft squares. **Large ones overlap when one flies among them: this is the one to measure**, on the laptop above all | up to about 80 squares of sky looked at and the puffs sorted, each frame |
| 2 | none | a few lookups a frame |
| 3 | at most about 1,000,000 triangles in all (nearly all the north is steep, so expect close to that), perhaps a quarter in view, some 50 more draws at the northern edge. The report gives the true figure | made at the join; the meshes stay in memory, an estimated 40 MB |

If clouds cost too much: fewer puffs (`Full`), then a shorter reach. `-noclouds` leaves them out, for comparing.

## Putting them on

Any order: no two share a file. On a throwaway index of HEAD they go on and come off again and leave it as it was. They also go on after `insides-great`, home and sound, `1-people-mind`, `3-night-figures` and the cheap wins. They fit today's working tree.

## Checks

1. **Edge on foot (first):** walk, run and ride straight at the border in Soul Valley, Frostpeak, Cloudpiercer, Willowmere and the Wilds, and into a corner. No fall, the figure stands still, sliding along works, the line shows once.
2. **Edge in flight:** the same at full speed, slantwise, and while landing. Then fly out from Pearlhaven and between isles: no place reached before may be out of reach. Go down into a cavern near a border and walk about.
3. **Finds and stories within 10 m of a border:** each can still be reached.
4. **Views:** `sky-and-beyond/views.txt`, before and after. Look for trees that float or are buried, above all in the three `meet-` views: there each land planted its trees knowing only its own tiles, and steep ground may come out at another height, a seam at the old edge, straight lines, water lying on hills, an end to the land.
5. **The join's report** has a line "Beyond the edge", and the Far line's own figures are as before.
6. **Clouds:** fly through ten, into a mountain's side and over the top; at 7:00, 12:00, 18:00, 22:00; clear, rain, storm, snow, dust. No flicker, no square edge, sound comes back, the ground ahead is seen at 200 m. Fly over Cloudpiercer's sea of cloud with a cloud between. Look at smoke, steam and the sword's light in front of a cloud.
7. **Calm camera on**, and the Lighter setting: the gentler and lighter forms.
8. **Frame time** among clouds, over them, and at Frostpeak's northern edge, both settings, on this PC and the laptop.

## For whoever reviews

Reviewed in `REVIEW-SKY-AND-BEYOND.md`. Mended after it: flyers past the border are set back, the ground under trees is finer, and clouds on foot are fainter and none under a roof.

- `PastEdge` must return its height unchanged for the first 860 m except where water was, or the trees float. Trees reach 896 m past the last tile, which is 832 m (north) and 848 m (west) past the map.
- Shader: puffs are read from a buffer by the vertex's number (`RenderPrimitives`). Nothing else in the game does this yet, so the compile and the first look are the real test.
- `Turned` also slows the figure's legs, so nobody runs on the spot.
- Steam under a sea of cloud may now show through it, because of the new drawing order.

## Later, not drafted

- Shadows of clouds on the land; rain that falls only from them.
- Real tree pictures past 900 m, where the woods are only painted on the ground.
- A few bare rocks far out at sea. The open sea is good as it is.
- Mist along the border on foot, if the stop still feels like a wall.
