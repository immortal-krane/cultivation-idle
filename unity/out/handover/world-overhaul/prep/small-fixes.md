# small-fixes.patch

Four shared fixes in the builder. Written on paper 2026-12-21. It compiles with the others in a copy (0 errors). **Nothing is applied, built or run.** Read: the
code, the git history, the reports in `unity/out`. Proven: only that `git apply --check` accepts it.

## Order

From the repo root, all four in one go (each also applies alone; no two touch the same lines):

    git apply --check unity/out/handover/world-overhaul/prep/shared-homes.patch unity/out/handover/world-overhaul/prep/border-country.patch unity/out/handover/world-overhaul/prep/small-fixes.patch unity/out/handover/world-overhaul/prep/stories.patch

Then the same without `--check`. A fifth patch, `stories-13-16.patch`, goes on last, **by itself, after `stories`**: it changes the same
file, so checking both in one line reports a false failure. After it come `stories-models` and `model-seats` (`stories-models.md`). Git writes touched files back with Windows line endings (`core.autocrlf`); four of the
files here are plain LF in the checkout now. `git diff` shows no difference from that.

## What it does

| # | Fix | Where | Cause, read in the code | Moves placed things? |
| --- | --- | --- | --- | --- |
| 1 | The fisherman at the end of the planks is back | `FoothillsPlaces.cs` `QuayFolk` | Commit `54fe673e` put a comment in front of `AddPerson(...)` on the same line, so it never ran. The next line then gave the way home to the person before him | People at the landing only. He takes 5 throws again, so the washerwoman after him gets other looks and hours, and folk numbers after him go up by one. No building, plant or seat moves |
| 2 | No tree stands in a plan's own path | `FoothillsGarden.cs` new `FellRoads()` | `FellWays` clears only the ways to doors and places. "The path to Jade Mirror Lake" is a road of the plan, and the hermit's hut plants 9 bamboos without looking at roads. `road-check.txt` 97: stuck at -793, 937.5, "Plants: bamboo" | No throw. It runs after the wild woods, so they grow as before. Only the trees taken out change; people's ways next to them may be found a little differently |
| 3 | `woods.grove`, `woods.lone` | `FoothillsWilds.cs`, `LandLook.cs` | Groves were fixed to cherry, or willow where `blossom` is 0; trees alone on low open ground were fixed to banyan | Without the keys: the same throws, the same trees. With a key: that land's wild trees come out partly different, because another trunk leaves another gap. Kept places stay: the wild woods are planned after them |
| 4 | `woods.bare` | same two files | Ferns, low plants and flowers never asked how much grass stands | Without the key: nothing changes. With it: only those plants go; the same number is thrown, so the rest stays where it is |

Fix 2 also covers any plan road called "the path to ..." or "the way to ...": Fallen Battlefield (3), Frostpeak (east
terrace), Soul Valley (the Circle), Southern Wilds (the stump), and the path to the rice terraces. A planted tree within
1.1 m of the middle of one of those goes too. That is meant.

## The new plan keys

In `"woods"`. All optional. **No plan has them yet**; until they are pasted, fixes 3 and 4 do nothing.

- `"grove": {"kind": "...", "height": [low, high]}`: what stands in groves on low ground. Height left out: 5 to 7.5.
- `"lone": {"kind": "...", "height": [low, high]}`: the tree alone in the open, below 70 m. Height left out: 8 to 11.
- `"kind": ""` in either: no tree of its own, the wood's mix stays.
- `"bare": 0.1`: no ferns, low plants or wild flowers where `blades` (with patches) is under this, nor above `look.snow`.
  Bushes, stones, reeds and `wayside` planting are not touched.

A kind that does not exist stops the build with "no wild kind". Kinds: greenPine, greenPineTall, greenPineDark,
huangshanPine, roundLeaf, roundLeafTall, twisted, twistedTall, blossom, banyan, deadTree, bamboo, willow, plumBlossom,
redTwisted, seaPalm, datePalm, fanPalm, jungleGiant.

To paste, beside the land's `"mix"`. "Sheet" = the land sheet asks for it; "mine" = my suggestion, judge it by eye.

| Land | Paste | From |
| --- | --- | --- |
| Mirage Sands | `"grove": {"kind": "datePalm", "height": [6, 10]}, "lone": {"kind": "datePalm", "height": [6, 9]}, "bare": 0.1` | need: sheet; numbers mine |
| Leviathan Coast | `"grove": {"kind": "huangshanPine", "height": [5, 8]}, "lone": {"kind": "twisted", "height": [5, 8]}, "bare": 0.2` | need: sheet; kinds mine. 0.2 clears only the black sand |
| Soul Valley | `"grove": {"kind": "plumBlossom", "height": [4.5, 7]}, "lone": {"kind": "deadTree", "height": [5, 8]}, "bare": 0.6` | flowers: sheet; trees mine. 0.6 spares the green country |
| Venom Jungle | `"grove": {"kind": "fanPalm", "height": [2.5, 4.5]}` | sheet; banyans belong here |
| Thousand Isles | `"grove": {"kind": "seaPalm", "height": [7, 11]}` | sheet |
| Frostpeak | `"grove": {"kind": "greenPine", "height": [6, 10]}, "lone": {"kind": "greenPine", "height": [8, 12]}, "bare": 0.05` | mine: no willow or banyan in the cold; 0.05 clears only the ground above the snow line |
| Kunlun | `"grove": {"kind": "huangshanPine", "height": [5, 8]}, "lone": {"kind": "huangshanPine", "height": [6, 10]}` | mine |
| Ember Wastes | `"grove": {"kind": "deadTree", "height": [4, 7]}, "lone": {"kind": "redTwisted", "height": [5, 8]}, "bare": 0.1` | mine; its plan has uncommitted work, so ask first |

## How to check after a build

1. Build one land that has none of the keys, before pasting any (Willowmere). Its line "The wild land: ..." should
   give the same counts as its last report. If other work went in since, build once without this patch to compare.
2. Willowmere's report, "at the landing by the east gate": 5 people, not 4. Look: a man at the end of the planks, facing
   the water, 6:30 to 18:00.
3. Azure: "trees felled for the plan's own paths" is in the report, and the road check no longer says STUCK at -793, 937.5.
4. After pasting keys: "ferns, low plants and flowers kept off bare ground: N" is in the report. Look at Mirage's
   halfBuriedGate and windowRock, Leviathan's greatJaw and bones, Soul Valley's lastWord. If N is over 0 but flowers still
   show there, they are planted by `wayside` or `floor` in `border`, not wild.

## Left out, and why

| Asked for | Why not here |
| --- | --- |
| First Step's footprint, Mirage's red rocks, a mirror for the still pool, the thirteenth stone, the lighthouse, bare boards on the pearl quay, a figurehead, the garden in the tree | Blender models |
| Foam lines at the shore | The water shader is shared by every land; needs eyes on it |
| Wailing, hum and bell sounds | Sounds, and the owner's choice |
| The Isles' island that rises and falls | A moving object; needs the editor |
| Worn earth in Willowmere's yards | Same function as `shared-homes.patch`, and deals the yards anew |
| Mother Tree's gift found from 21 m | Changes how a secret is searched; needs measuring in play |
| Seven Venom people with no way home, two in Ember who walk into things | Cause not found by reading |
| Azure's landing step, the lake walk, Glasswind's blocked way, Saltgrass's trail | Need measuring on the built ground |
| Frozen Bell's standing place 64 m off, the bell keepers' hall | A plan or layout choice, not a small fix. The bell can be found from the shore by the code |
| Ember's gold trim, Azure's lantern and needle | Need eyes, small effect |
