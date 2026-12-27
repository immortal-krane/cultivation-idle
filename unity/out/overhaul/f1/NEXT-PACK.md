# For the pack after F1 (packed when the coordinator arranges it; full data build)

In this order, cleared by cleanup-1-4 and pushed in 12b3da7b (prep/faults/, end of F-ORDER.md): bark-mend, camera-turn, mist-out.

Checks, asked by prep-code:
1. `rooms -only shopPoorB,countryStore`, then once more with `-nohigh`. F1: 33 of 46 failed. About 33 again: camera-turn and camera-high both come off.
2. In that log the line "looking about on the spot"; missing = no room had space to try it.
3. Cost in quiet: the worst single picture while walking and turning towards a wall in a small room, with and without `-noturn`.
4. `bark` again. The part `mist` is gone.
What fails goes to prep-code with its line.

Not tried in F1: standing under a low crown (plumBlossom) with the camera high, pitch about 60, with and without `_CutBark`.

Also, from the coordinator (26 Dec, checked by them): the player's map draws Azure's roads from an old file. Editor `LandMap.cs` line 52 reads `../out/azureFoothills-roads.txt` (17 Dec); the first land writes `../out/roads.txt` (24 Dec). Only the path changes: `var file = "../out/" + (id == "azureFoothills" ? "" : id + "-") + "roads.txt";` (the rest of steam-lore's LandMap.cs, 7330bb70, stays out). Then in main's Unity, before the pack: "Ascendant Dao/World/Draw the map"; picture of Azure's map before and after; commit the changed map files by name.

When: after the expansion has closed its Unity and F1's round is through; the coordinator gives the word.

Asked by the coordinator after the before and after sheet (26 Dec, late):
- **Violent rain and dust storm stronger** (`downpour.patch`, see below once it is reviewed): light and ordinary rain stay as in F1. Checks: `lastlands -only rain -shots`: pictures of light, ordinary and violent, each violent one also as it was in F1 (`-soft`), and the cost in quiet with and without (the check measures both itself).
- **Menu small print** (Fresh eyes 4, the rest; F-ORDER.md): with it the furnace's pill names, which press against the top edge of their buttons while "Enough for 32" sits at the bottom edge ("Calm Qi Pill", old and new look alike; `look/menu-close.jpg`), and "For breakthroughs and storms", whose first line leaves its button at the top. Not drafted.
- **The dark clump before the player** (`look/clump.jpg`): a real bush, not a piece of a crown. The window through leaves (Through.hlsl) cuts what stands before the player only down to about their knees (`_ThroughLow`: "grass and bushes at their feet" stay), so a bush of knee height and more loses its top and shows its dark inside with a flat edge. By reading, not proven; old, not from F1. For prep-code to decide: leave a low bush whole, or take it away whole.

Disk: the picture folders the quiet half still has to write (rooms-each, under, sites and the like) are links to F:/AscendantDao-packs/f1-work. Never delete them through the link.

From prep-code (27 Dec), cleared by cleanup-1-4. After mist-out, in this order (prep/faults/, end of F-ORDER.md):
- **whole-bush**: the dark clump. A bush that hides the player goes whole, one aside or low stays whole. Check: `lastlands -only bush -shots`; old way `-cutbush`. Changes Snowy.shader, Through.hlsl and six bush materials.
- **button-room**: the buttons with two lines. Check: `lastlands -only buttons -shots`, with a cultivator who has a furnace or a forge (else it fails). By eye: the map with a gamepad, its filter buttons on one line each.
- **downpour** goes last, after button-room; all six were tried in this order in a scratch folder and apply. Read, mended and cleared by cleanup-1-4 on 27 Dec.
- **"bush Leaves_TwistedTree.mat" is changed but not in git, so another checkout lacks it** (coordinator, 27 Dec; the owner is asked). It keeps its older change (79 lines, nobody's here) and whole-bush adds its lines on disk only; never stage it. Its state before the patch: `prep/faults/bush Leaves_TwistedTree.before-whole-bush.mat`, on this PC only. whole-bush's other files, the five clean bush materials too, are committed by name.
- 27 Dec: whole-bush and button-room are cleared, mended and pushed (ce89e29a). Read the pack's log for a Snowy error first. `buttons` needs a cultivator with a furnace and a forge. By eye once: the map with a gamepad, each filter button on one line. Fails go to prep-code with their line.
