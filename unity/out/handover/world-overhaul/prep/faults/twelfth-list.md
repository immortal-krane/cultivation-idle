# Four better models for World-e7: spearLine, slagHeap, tentSick, swordGrave

Of `prep/kit-d2/twelfth/LIST.md`. Built in Blender on 30 December, looked at there beside a person. **Not yet seen in the game.**

- **`twelfth-list.patch`** is the recipes (`fallen.py`, `yonder.py`, `hollows.py`). It fits steam-lore and main as they are today. **`twelfth-list-mound.patch`** goes on after it (`swordGrave`).
- **The built models** are in the sessions' shared notes, folder `kit-twelfth`: `node take.mjs <.../art/models/steam/kit>` puts four .glb and four rows (`kit.json` and the three `sets/*.json`) in place. No sheet and no other row changes. Then import. **No land is built.**

| Piece | Row | What is new | Triangles near |
|---|---|---|---|
| `spearLine` (Battlefield) | L2645 | 4 of its 13 spears snapped with splintered ends, one still hanging, three heads on the ground; 2 of 6 shields cloven; two snapped blades and a point; the backs of the leaning shields are closed | 1,606 -> 2,126 |
| `slagHeap` (Ember, 8) | L1874 | three rounded, lumpy, black-brown loads over one another, clinker at the foot, glass only in seven small shards | 852 -> 1,687 |
| `tentSick` (Battlefield) | L2639 | the right end down over a snapped pole, the back torn and patched, stains, two pallets turned over | 1,052 -> 2,952 |
| `swordGrave` (Tomb of Eleven Swords and wherever else it stands) | end of `FAULTS.md` | the mound is lumpy earth in three tones, its foot ragged with clods beyond it; every sword whole and where it was | 8,320 -> 14,074 |

Name, size, zero, turn and solid parts are the same (compared in the .glb files). `check_kit`: 4 read, 0 wrong; the four faces of the old `slagHeap` that were wound the wrong way are gone.

**Look at in the game:** `fallenBattlefield-e3-tent-sick`, `emberWastes-e3-slag-heaps`, any line of spears on the Battlefield, and the Tomb of Eleven Swords (as `lamp-soul/tombOfElevenSwords`).
- Whether the mound's foot now sits in the pale ground. It is ragged, but still another colour than the ground.
- Whether the slag's glass shows blue under the sky. It is far less of it, but the same material.
- The tent's fallen end keeps its old solid wall, 1.75 m high, though the cloth there is lower: nobody can walk over it.
- Whether anybody who lies on the third or fourth pallet looks right on the slats.

**Off:** the old four .glb and their rows.

**Left out:** `stillPool` (the same model stands at three other pools) and broken blades on `swordGrave` (the Tomb of Eleven Swords needs whole ones). The broken sword hill is kept in `kit-twelfth/aside`, for a grave of its own under a new name.
