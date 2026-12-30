# Moss on the ordinary trees (L2376)

- **Files:** new `Bark.hlsl`; `Snowy.shader` (two lines), `FoothillsPlants.cs` (one line).
- **What is new:** the green pines, round-leaf trees, twisted trees and the dead tree get moss on their north side in green lands, and bark that is lighter and darker in patches everywhere. The same rule as the moss on rock (`Moss.hlsl`), gone from 90 m.
- **How it comes in:** the plants' materials say that they are bark (`_DetailNormalMapScale` 2). They are written when a land's plants are made, so it comes with any land's build; none is needed for it alone.
- **To switch off:** with the moss on rock (`Paint.cs`, `moss`).
- **NOT COMPILED.** No Unity was free to me. Look at the shader's errors first, then at a wood in Azure, one in the Red Dust (no moss there), and the frame time in a dense wood.
- **Not in it:** tall pine, Cloud Pine, banyan and plum blossom are one picture for trunk and crown.
