# A land's own houses: one way to ask for them (lands 6 to 16)

Patch: `shared-homes.patch`. It passes `git apply --check` against the working tree of 21 December. It compiles with Unity's own compiler in a copy (2026-12-21). **Nothing has been applied or built.**

## What it does
- A plan can name its land's house set. Towns and farms then use that set's houses, shop fronts, inn, barns and sheds.
- It adds one file, `Assets/Editor/FoothillsHomes.cs`, and small hooks in `FoothillsVillages.cs`, `FoothillsKits.cs`, `FoothillsSettle.cs`, `LandBuild.cs` and `VillageCheck.cs`.
- The build stops with a clear message, before the land's old build is deleted, if the set a plan names is missing or half built.
- `install.py` had three faults, all fixed in the patch:
  - it copied half-built sets. Nine of the eleven are (13 files, no rooms, no open houses), and a town built from one would have empty plots, because the builder only uses a house that has an open twin;
  - it could write Windows line endings into `kit.json`;
  - it failed with a Python error when nothing was built.
- `steamkit/build.py` lists the eleven sets, so a later kit build does not drop them. One not installed yet is passed over.

## The plan keys
```json
"layout": {
  "farmsteads": "homesFrost",
  "towns": [ { "site": "frostmarchHold", "style": "homesFrost", "dust": 0.3,
               "things": ["woodPile", "waterVat"], "trees": ["trees/deadTree"] } ]
}
```
| Key | Means |
| --- | --- |
| town `style` | the set's own name: every house of the town comes from it |
| `farmsteads` | the same for the farms out in the country, with their barns and sheds |
| `dust` or `mud`, 0 to 1 | bares the town's ground. The same key as before. From 0.6 its cabbage fields become millet or fallow |
| `keep`: `"market"` | cottages take the set; town houses and shops stay as they are |
| `things` | kit pieces for the open ground. Left out: wood, jars, vats, barrels, a cart, hay |
| `trees` | trees for the open ground, 18 at most. Left out: none |

| Land | Set | Built whole? |
| --- | --- | --- |
| 6 Frostpeak | `homesFrost` | yes, 41 models |
| 7 Kunlun | `homesKunlun` | yes, 41 models |
| 8 Mirage Sands | `homesMirage` | yes, 41 models |
| Leviathan Coast | `homesCoast` | yes, 41 models |
| Soul Valley | `homesSoul` | yes, 41 models |
| Venom Jungle | `homesJungle` | yes, 41 models |
| Thousand Isles | `homesIsles` | yes, 41 models |
| Ghostlight Fens | `homesFens` | yes, 41 models |
| Fallen Battlefield | `homesField` | yes, 41 models |
| Cloudpiercer | `homesCloud` | yes, 41 models |
| Southern Wilds | `homesWilds` | yes, 41 models |

## Order of steps
Wait until the owner has stopped playing and the editor is idle.
1. From the repo root: `git apply --check unity/out/handover/world-overhaul/prep/shared-homes.patch`, then `git apply` it.
2. Let Unity compile, and read the console. It compiled in a copy outside the editor, 0 errors, no new warnings.
3. **Before installing any set**, rebuild or dry run one finished land (Red Dust is best: it uses the most of the changed code) and compare its counts with the last report. They should be the same.
4. All eleven sets are whole (2026-12-21). Pictures: `sheet-front.jpg` and `sheet-back.jpg` in each `art/blender/out/homes-<land>/`.
5. `python art/blender/landhomes/install.py <land>`. It prints "joined steamKit_homesX 41 models", or refuses and copies nothing.
6. Put the prepared plan in `Assets/World/Regions/` and build that land.
7. In the report look for "shop fronts on its streets" and "the open ground among the land's own houses", and for "with no model", which should not appear.
8. After installing a set, repeat step 3's count once. This proves the new models stay out of other lands.

## What could go wrong
- **Install without the patch.** The old `Fit` does not know the new names, so Frostpeak's log houses would turn up in every land built afterwards. Apply the patch first, always.
- **The border-country patch may touch the same files.** Apply one, then run `git apply --check` on the other.
- **Odd plots.** As in a dust village, a plot too large or too small for all eleven houses gets none. The report counts these as missed.
- **Things in front of doors.** Some houses have a bench, jars or firewood modelled against the front wall. The builder allows only 45 cm there, so people may brush them. Look at a Cottage and a LongHouse front.
- **Food stores.** The sets have no store, so the farms' old `countryStore` stays.
- **Walkers.** A dust village puts more people on its streets. That is still for dust villages only (`FoothillsVillagePeople.cs` has another session's unsaved work, so the patch leaves it alone).
- **The kit test street** picks from every model, so it will show the new houses. It is only a test scene.

## Unproven
- That other lands do not move. By reading: every new line runs only for a `homes…` style, and no dice are thrown elsewhere.
- How any set looks in Unity: colours, snow on the roofs, rooms and doors.
- The install check itself was tried on all eleven folders without copying: Frostpeak and Kunlun passed, the other nine were refused then because they were half built. They are whole now.
