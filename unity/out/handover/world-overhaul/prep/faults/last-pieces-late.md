# Yard gates one can open, and the way to the bed in the Cool Cellar: recipes

Built in Blender on 1 January, looked at there. **Not seen in the game.** The models come with the same `take.mjs` in `kit-for-e10` (the sessions' shared notes). Recipes: `last-pieces.patch`, `last-pieces-main-kit.patch`, then `last-pieces-late.patch`, for steam-lore.

**Yard gates (G39, E470.1c).** Nothing changes by itself: `compoundGate` and `compoundGateRich` stay as they are, leaves and all. New beside them:

| Model | What |
| --- | --- |
| `compoundGateBare`, `compoundGateRichBare` | the same gatehouse without its two leaves, same size, zero point and steps. Kit "yardgate", so that no town picks one by chance |
| `yardLeaf`, `yardLeafRich` | one leaf, 0.9 wide, 2.47 high, 0.06 thick, the old boards, a ring on each side. Hung at x = 0, reaching to +x, zero at its foot. Kit "yardleaf". It stops nobody by itself |

- **Hinges**, in the kit's measure (street at -y, yard at +y; Unity turns x round): (-0.9, 0.075) as the model is, and (0.9, 0.075) turned half round. Height: the gate's own `doors[0].z` + 0.02.
- **Shut:** both across the opening, they meet in the middle. **Open:** each turned 90 degrees into the yard (+y), there they lie along the passage walls. Nothing stands in their way.
- **For the code:** go on picking `compoundGate` as today (FoothillsKits.cs:82; FoothillsDress.cs:113 asks for kit "gate") and only draw `<name>Bare` with two leaves where the latch is set up. The way through is 1.8 wide and 2.5 high. As with the night gates, people of the town do not know of leaves: start them open, or let them open for anyone near.
- Without code: leave it. The gates stay open as they are now.

**The bed in the Cool Cellar (MI6).** The bed was never shut in. It is the cultivator's own sleeping place in a dream, the only one in a cavern, and its row had no way from the door. The row of `cavern_coolCellar` now has one of eight points, measured against all 55 blocks of the cavern with a body 0.6 m wide: free. The model is the same.
- Small thing for the code: `FoothillsRooms.cs:74` puts a cavern's way at height 0, and this floor lies at -4. Nobody walks it today, so nothing shows. Right would be, in place of `cavern ? 0f`: `cavern ? Mathf.Min(0f, s.act == "sleep" ? s.z - 0.2f : s.z)`. Not compiled.

**Also in the recipes:** a set's sheet may now stay (`--keep-sheet`) when a colour is no longer used; only a new colour stops the build.
