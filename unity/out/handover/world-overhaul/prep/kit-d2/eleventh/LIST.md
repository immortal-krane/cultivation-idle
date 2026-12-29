# For Thursday: what structures hands to the expansion

State on 28 December, late evening: **scripts and patches are written; no model is built yet.** Blender waits for the owner to be done playing. Nothing here has been compiled in Unity or looked at.
When the models are there, this list gets the file names and `take.mjs` a run. Last call: Tuesday 29 December, 18:00.

## Kit sets, new (`art/blender/steamkit/`, each `build.py -- --set <name>`, each with a sheet of its own)
| Set | Pieces | Patch |
| --- | --- | --- |
| `aged` | 49 `worn<House>` (moss: Soul Valley, Coast, Isles, Jungle, Fens, Wilds, farmhouses, water towns), 48 `dry<House>` (dust and lost plaster: Kunlun, Mirage Sands, Battlefield, Frostpeak, Cloudpiercer, the dust villages, plain town houses), 8 `signPost…` (Gourd, Cloth, Sword, Cup, Pot, Coin, Fish, Lantern) | `aged-houses-and-signs` |
| `mouths` | 9 `mineMouth_<land>`, `oreHeap` in Frost, Black, Gold, Jade, `oreCart` in Rust, Frost, Black, Gold, Jade | `mine-mouths` |
| `oddments` | `lastWordCuts`, `bannerSideA`, `bannerSideB`, `pavilionTorn`, `riceRack` (3 x 1.1 m), `eelTrap` (1.3 x 0.55 m) | none: plan lines below; the last two are in the land plans already |

## Changed
- `caves` set: four lanterns in the Battlefield's tunnels (L3018). Only a pack.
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
