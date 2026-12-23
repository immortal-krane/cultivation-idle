# The waiting pack-only drafts, tried together
For `lands-13-16`, by living-world, 2026-12-23, 09:52. Tried in a copy outside the repo with Unity's own compiler and its last lists. **Unity, the game and the working files were not touched, and nothing here has been seen in the game.**

**All five go on in this order, plain `git apply`, on the files of 09:45.** Game, editor code and packed game: 0 errors. Each comes out alone (`git apply -R`) and the rest still compiles, 0 errors. With all taken out, the files are today's again, byte for byte.

| | Draft | Files | Cleared | Compiled | What must be seen |
| --- | --- | --- | --- | --- | --- |
| 1 | `faults/steam-hints` (`1e4799ba`) | `Stories.Book.cs`; `src/steam`: `engine.ts`, `folk.ts`, `words.ts`, two tests | yes | C# yes. **The website's code and its tests: not run here** | `npm test -- src/steam/words.test.ts` (2 passed), then **`node unity/tools/sync-shared.mjs --fresh` before the pack** |
| 2 | `living-world/smoke-seen` (`3e330550`) | `Hearths.cs`, `Smoke.shader` | yes | C# yes. **Shader: not proven** | Unity's console after the import: no shader error. `views/smoke.txt` twice, the second time with `-nosmoke`; noon first |
| 3 | `faults/mine-ore` (`ff9e8b8d`) | `MineOre.cs` (new), `Underground.cs`, `CavernTour.cs` | yes | yes, no shader in it | `-savecheck under -shots`: each mine names its ores. Ember first. The longest frame at a mouth |
| 4 | `faults/feet-on-sword` (`b8edda5d`) | `SwordFlight.cs`, `GaitTour.cs` | yes | yes, no shader in it | `-savecheck gaits -shots`: "both feet on the blade" for both bodies; the landing |
| 5 | `faults/thin-blade` (`b8edda5d`) | `BladeLook.cs` (new), `Walker.cs` | yes | yes, no shader in it, but it draws the steel again after the ink: only a picture proves that | `gaits-*-way-back-0` to `-3`, once at night, once on the lighter setting |

If Unity makes other `.meta` files than the patches bring, keep the patches' own.

**B2's own three go on after them** (`faults/cloudrest-five`, `faults/grass-trial`, `sky-and-beyond/3-land-beyond`, in that order): 0 errors, and each comes out alone too. The grass trial's shader is not proven, and its bought pictures were not part of this. These three belong to B2, not to B1.

**Not here yet:** prep-code's mends for faults 1, 4, 6 and 7, and lands-9-12's lantern check. None was in the folder at 09:52. `faults/mother-lanterns` changes only a Blender script, so there is nothing to compile.

**Run it again** when a draft is added or a script changes (about 3 minutes for five; it waits when under 5 GB of memory is free). The folder must be new and outside the repo:

`node unity/out/handover/world-overhaul/prep/together.cjs <folder> faults/steam-hints living-world/smoke-seen faults/mine-ore faults/feet-on-sword faults/thin-blade`

It first tries a copy broken on purpose, which must fail; the last line must say ALL PASS.
