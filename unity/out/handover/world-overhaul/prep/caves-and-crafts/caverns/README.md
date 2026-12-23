# Three new caverns, on paper

Drafts of the first three in `../../caves-and-crafts.md`, part 3 (the owner said yes to these three; more only if they are liked).

| File | What lies behind the mouth | Loop | Side chamber | Light |
| --- | --- | --- | --- | --- |
| `cave_kunlun.py` | The Ramstone quarry: two square halls with pillars left standing, and benches. A finished gate pillar with a ram's horn lies on its rollers, never fetched | down by the stair, back by the gallery | the masons' room, a stroke on the wall for every year | daylight down shafts |
| `cave_fallenBattlefield.py` | The war tunnels: low and crooked, the main way fallen in. The foot of the old wall still stands on its props, brushwood ready beneath | west way and east way round the fall | the bunk room behind the fall, bowls on the table | few lamps, dark between |
| `cave_soulValley.py` | The jade cleft: tall and narrow, a path with a rope rail, a stream below | path and jade gallery, with an opening from one on the other | burial niches, seen through a gap in the wall the diggers built; lamps left before it | green dimness, one shaft |

In each, two red lanterns hang beside the way out. `cave_parts.py` holds what they share.

## Going in
1. Copy the four `cave_*.py` into `art/blender/steamkit/` and put `../caverns-kit.patch` on (`caves.py`, `build.py`).
2. `build.py --set caves`. The set's colour sheet is laid out afresh, so Kilnrow's cavern is built again in the same run. Its shape does not change.
3. In Unity: `mine-rock-by-land.patch` (it looks for `cavern_<land>` first), "Make the rooms again", a pack. No land is built again.
4. "Check the caverns", then `-savecheck under -shots`.

## Checked
`sh try_cave.sh <land> [look]` builds a cavern in a private copy without Blender and walks it: every place reached with a way back, both ways round the loop each walked with the other shut and the miners at their places (they are solid by day), a miner's back free where the game's check stands the player, no unlit floor, no hole in the rock.

| | Triangles | Floor | Lowest roof | Wrong |
| --- | --- | --- | --- | --- |
| Quarry | 11,328 | 843 m² | 2.3 m | 0 |
| War tunnels | 26,184 | 308 m² | 1.9 m, at the edges | 0 |
| Jade cleft | 31,346 | 353 m² | 1.9 m, at the edges | 0 |

The patch fits today's HEAD, and with it the set gives all four caverns, each rock in a colour Unity's cave rock knows.

## Not checked, and worth a look
- No Blender, no Unity, nothing seen in the game. The pictures (`<land>.png`) are a plain paper drawing without the rock's own pattern.
- **The quarry's walls are very plain in the drawing.** Whether the rock's pattern is enough must be seen in the game.
- The camera in the war tunnels, the lowest of the three.
- The jade cleft has 18 tiny folded faces (0.45 m² in all, mostly high up); Kilnrow's has 11 (0.43 m²). They may show as thin dark lines.

## Saves and gathering
The mouth, the arriving place and the leaving place are where they were. **The ore marks inside are not where the shared mine has them**, as each cavern has another shape. Nothing in the game reads those marks: gathering uses the places outside, which are not touched, and saves are made at the mouth.
