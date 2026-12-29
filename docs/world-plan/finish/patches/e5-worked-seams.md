# A worked seam looks worked, and grows back (card c69)

- **Files:** `MineOre.cs`, `Acts.cs`, `HandMesh.cs`, and a new `SeamNode.cs`. Script only: a pack, no land, no model, no words. **The save is not touched:** it has always known which veins were picked.
- **What is new:** once a vein has been worked in a mine, the lumps of its seam stand back into the rock, so that little more than the dark holes they came out of and their bed is seen. They come out again when the vein is whole, three days later. It is the same rule and the same word of the engine's as an outcrop above (`GatherNode`), and it is seen as one steps away, as there.
- **Where:** in every land's mine, not only the three. A seam a miner stands at is not the player's and never changes. What lies in carts and heaps never changes.
- **As today:** all seams of one ore in a mine are one vein, so they go in together. Left so on purpose, to be judged when seen.
- **Before anything is worked** the mine should look exactly as today: the same lumps, beds and colours, made in the same order. Only the number of meshes grows, by one for each seam.
- **Off:** `-fullseams`.
- **Needs:** nothing. Goes on before or after `e5-mines-walked`.
- **Look at:** the check's pictures `lastlands-mines-<land>-0-seam<n>-before` and `-after`, full size. The lumps go 0.13 m back, those that grow in points 0.26 m: is it plain that they were taken?
- **Proven:** it goes on steam-lore's tip. The engine's side, in World-e3's own engine on a test save: a black-iron vein gave 4, was then told as "whole again in 3 days", and was whole three days on.
- **Not proven:** not compiled and never seen. Nothing may be compiled here before World-e4 stands.
