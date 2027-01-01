# Two small new pieces for World-e10: hornPost and beastHoop

Asked by ex-lands-2. Built in Blender on 1 January and looked at there beside a person. **Not yet seen in the game.**

- **The models:** the sessions' shared notes, folder `kit-for-e10`. `node take.mjs <.../art/models/steam/kit>` copies two .glb and adds their rows to `kit.json` and to `sets/highland.json` and `sets/twolands.json`. No sheet and no other row changes.
- **The recipes:** `horn-post-beast-hoop.patch` (`highland.py`, `twolands.py`), for steam-lore.
- **When:** apply, take, import, **then** build Kunlun and the Venom Jungle. Lands that name them before that report "no model".

| Piece | For | Size | Solid | Triangles near |
|---|---|---|---|---|
| `hornPost` | Hornfold, Kunlun (E309.play) | 1.2 x 1.2 m, stone 1.6 m high, horns to 1.75 m, looking to the model's front (-y) | foot and stone | 256 |
| `beastHoop` | the Beast Track, Venom Jungle (E223.1a) | 3.6 m wide (x), 0.8 m deep (y); one runs through along y; opening 2.2 m, lower edge 0.3 m up | the two posts only | 452 |

`check_kit`: 2 read, 0 wrong.

**Found on the way, not mended:** the whole set `twolands` cannot be built from steam-lore's recipes. `camphor` hands a plain colour to `wildwood._bole`, which wants a bark (`AttributeError: 'Material' object has no attribute 'tube'`). In my trial copy I wrapped it in `rind.Smooth`, which keeps the old look; its row came out the same as today's. That is not in the patch, because whether `twolands` and `beastsect` get `Smooth` has not been answered. The models in the kit are not touched by this.

**Off:** the two .glb and their rows.
