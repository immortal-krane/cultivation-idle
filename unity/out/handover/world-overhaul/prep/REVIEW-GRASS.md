# Review: the grass trial round Cloudrest (`faults/grass-trial.patch`, `514ad763`)

By `cleanup-1-4`, 2026-12-23, by reading. **Verdict: cleared for B2.** Nothing to mend in the patch. Not compiled, not run, not seen.

| Asked | Found |
| --- | --- |
| **Can a bought file reach GitHub?** | Not by the steps as written. The rule covers the folder and its `.meta`, no later line lifts it, and `turf.mjs` writes nothing until the rule is committed. What is made from the pictures (`Ground.mat`, the pack) lies in ignored folders. **One way is left: `git add -f`,** which this project uses every day for files under `unity/out`, and the raw photos lie there, in `unity/out/poliigon`. So the check before each commit asks for both folders (below) |
| **Does the shader compile?** | I see nothing that would stop it. `SnowNoise` is included before it, `sampler_Splat0` is there, both pictures are read with their own slopes, so the branches are allowed. The first layer is a made picture that repeats (`FoothillsBuilder.cs:175`). `_TurfHow` outside the material's block is right, as `_Wet` is |
| **Is the ground elsewhere the same?** | Yes. `BuildLand("azureFoothills")` alone gets the pictures; without them grey counts as 1 and "bump" as flat. The circle ends 380 m from Cloudrest's middle, which is the world's 0,0. The new `normalize` changes nothing: Unity's code hands over a normal of length 1 already |
| **Are the bumps the right way round?** | Yes. On flat ground the terrain's own axes are the world's x and z, which is how the picture is laid. The second read is turned back rightly: the vector stands before the matrix. They work only because the tiles are drawn instanced, which they are |
| **The views** | Right: the pitch goes straight into Unity's turn, where a positive number looks down |

**To do when it goes in**
1. Before every commit, both must print nothing: `git ls-files unity/AscendantDaoSteam/Assets/World/Bought` and `git ls-files unity/out/poliigon`. Today both do.
2. It goes on with or without `ink-off-bare-ground`, tried on a copy.
3. `turf-far-land` is held against B1's pack. The land beyond the border comes in the same pack as the grass, so a slower frame there may be either one's doing. Look at that before blaming the grass.
