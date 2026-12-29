# Five dark spots get a light, the hermit's wedge goes, the wolf gets a proper bed

- **Files:** `caverns.py`, `cave_fallenBattlefield.py`, `cave_soulValley.py` in `art/blender/steamkit/`. The four models are built: `take.py` (second/LIST.md in main) brings them. The patch only keeps the code in step.
- **Needs:** a new import of `cavernDen`, `cavernHermit`, `cavern_fallenBattlefield`, `cavern_soulValley`, and their four rooms made anew. No land, no new sheet. Standing places and boxes are the same, and no old light is gone.
- **What is new:**
  - Wolf's den and Soul Kilns (one model), hermit's cave: a crack in the roof over the first steps lets daylight in, so it is dark there at night.
  - Battlefield mine: a lantern by the fall. Soul Valley mine: a lantern in the opening on the cleft. Both hang beside the way.
  - Hermit's cave: the pale wedge was wall lying almost flat. It wears the floor's colour now, with stones along it.
  - Wolf's bed: a hollow of old straw and brushwood with an untidy rim, in place of the flat disc.
- **Also in the patch:** `far_lamps` in `cave_fallenBattlefield.py`. Its four lamps came with the first set as a finished model; the code for them was only in main.
- **Look at:** the views `den-0-arrive`, `den-1-lair`, `hermitCave-0-arrive`, `soulKilns-0-arrive`, `fallenBattlefield-mine-read-fall`, `soulValley-mine-read-stream`, by day. Please see that a wolf lying in the bed does not sink into the straw (the rim is about 0.35 m high).
- **Off:** leave the four models out. Nothing else hangs on them.
