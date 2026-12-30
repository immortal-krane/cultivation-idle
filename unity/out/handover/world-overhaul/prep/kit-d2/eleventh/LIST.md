# For Thursday: what structures hands to the expansion

State on 28 December, 23:05: **all built in Blender and looked at in pictures** (the .jpg files beside this list). Nothing has been in Unity yet; the three patches are not compiled.

## To take, in this order
1. `node <main>/unity/out/handover/world-overhaul/prep/kit-d2/eleventh/take.mjs <your checkout> --write`: 145 files (129 new models, the four caverns of set `caves`, five trees, sheets and set lists). Without `--write` it only tells. Every other row of kit.json stays as it is.
2. `node unity/tools/sync-models.mjs` in your checkout, for the trees.
3. The patches `aged-houses-and-signs`, `mine-mouths`, `desert-trees` in `docs/world-plan/finish/patches/`, each with its note. The last only after step 2.
4. The rooms made anew for `cavern_fallenBattlefield` (and the three that share its sheet), then every land's one build.
5. `node unity/tools/kit-links.mjs`.

## Kit sets, new (`art/blender/steamkit/`, each `build.py -- --set <name>`, each with a sheet of its own)
| Set | Pieces | Patch |
| --- | --- | --- |
| `aged` | 49 `worn<House>` (moss: Soul Valley, Coast, Isles, Jungle, Fens, Wilds, farmhouses, water towns), 48 `dry<House>` (dust and lost plaster: Kunlun, Mirage Sands, Battlefield, Frostpeak, Cloudpiercer, the dust villages, plain town houses), 8 `signPost…` (Gourd, Cloth, Sword, Cup, Pot, Coin, Fish, Lantern) | `aged-houses-and-signs` |
| `mouths` | 9 `mineMouth_<land>`, `oreHeap` in Frost, Black, Gold, Jade, `oreCart` in Rust, Frost, Black, Gold, Jade | `mine-mouths` |
| `oddments` | `lastWordCuts`, `bannerSideA`, `bannerSideB`, `pavilionTorn`, `riceRack` (3 x 1.1 m), `eelTrap` (1.3 x 0.55 m) | none: plan lines below; the last two are in the land plans already |

## Changed
- `caves` set: four lanterns in the Battlefield's tunnels (L3018). No land build: its room, then a pack.
- Trees (`trees.py`): bark and moss on `willow`, `plumTree`, `jungleGiant`, same size and same points. Only a pack near by; pictures from far with the next build.
- Trees (`trees2.py`): `saxaul`, `desertPoplar` for patch `desert-trees`; `saplingGreen` is written and used by nothing.

## Plan lines
- Soul Valley: `{"what":"lastWordCuts","at":[-1250,1900],"on":"lastWordStone","within":120}`
- Fallen Battlefield, `stands`: `bannerSideB` at (3571,-3266) and (3571,-3300), face 270; `bannerSideA` near war54 (1871,-3957); `pavilionTorn` near the Sword Grave (2060,-3130) on level ground. The spots are from the plan, not measured.

## No house, door, box or footprint changes. Every land needs its one build for the houses.
## Built long ago and used by no land (for whoever writes layouts)
`snowDriftB`, `snowDriftCorner`, `ditchBend`, `ditchEnd`, `wtDampHouse`, `wtDampCottage`, `wtDampShop`, `terraceFoot`, `wallMarks`, `frostDressLong`, `lotJade`, `lotSword`, `lotTripod`, `lotCasket`, `lotScrolls`, `lotSilks`, `lotPacked`, `showTable`, `boulderMossA/B/C`, `doorHealer`. The six wall signs (`signGourd` and others) are replaced by the signs on poles.

## After Thursday
- L2376, the rest: bark of the ordinary trees and of the Fens' dead tree. They are not made by our code.
- L3908, a better Cloud Pine: the present one is a Meshy model; one made by code needs the owner's word.
- L1362, saplings with a shape of their own at wood edges: a 41st kind of plant doubles both far sheets.
- L5440, the landing upstairs in tall shops: beds, table, chest, altar and lamps are there, the landing itself is bare. It is one place in `rooms.py`, but every shop is on a sheet it shares with its town, so all those sheets would be made anew.
- Waiting for the owner: skeletons (L3369), chimes (L4419.2), the floating rock (L2760, L3787), the rooms of QUESTIONS 11 and 13.
