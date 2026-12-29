# Second wave, 28 December, midnight: for the Wednesday pack

All built in Blender and seen in pictures beside this list. Nothing has been in Unity.

1. `python <main>/unity/out/handover/world-overhaul/prep/kit-d2/eleventh/second/take.py <your checkout> --write` (77 models and sheets; without `--write` it only tells). Two rows change besides the shops': the tomb, and four lamps in `sappersTown` that stand 15 cm further off the wall, as your own code has had it.
2. Patches in `docs/world-plan/finish/patches/`, each with its note: `tomb-riddle-to-walk`, `shop-landings`, `dugout-dry-earth`, `moss-on-bark` (not compiled), `young-trees-four-lands` (only with those lands' builds).
3. Make anew: the rooms of all 28 caverns of set `undergrounds`, in one go, and the 38 rooms of tall shops. No land.
4. The dugouts of the pickers' row have a roof of dry red-brown earth with straw (`dugoutA`, `B`, `C` and the sheet `steamKit_wildsouth.png`). Only a new import.
5. Script only, nothing to import: patch `wildsouth-builds-again`. The whole set of 118 models builds again; the great trees come out the same as the finished ones, so none is replaced.
6. Added on 29 December: light in five dark spots, the hermit's wedge and the wolf's bed (`cavernDen`, `cavernHermit`, `cavern_fallenBattlefield`, `cavern_soulValley`; patch `light-in-five-caves`; picture `caves-before-after.jpg`). Import, and make these four rooms anew. No land.
7. Script only, not compiled: patch `cellar-mouth`, so that the Candle Cellar reads as a cellar (picture `cellar-mouth.jpg`). Nothing to import.

The models wait in main's `art/blender/out/second-wave` (76 MB, this PC only, not in git). They can be built again from the patches: `build.py -- --set undergrounds`, `build.py`, and `landhomes/build_land.py -- --land <land>`.
