# Modular character rig audit

14 December 2026 · 4b669980 · [Character plan](MODULAR-CHARACTERS.md)

Use one joint naming and hierarchy specification. Keep separate bind data and fitted parts for each body. Start the Blender proof on a copy of one master and preserve both originals.

## Direct GLB measurements

| Measurement | Male | Female |
| --- | ---: | ---: |
| File size in bytes | 4,912,268 | 5,211,588 |
| Mesh-space height in metres | 1.9000 | 1.9010 |
| Rest neck height above origin in metres | 0.6048 | 0.6433 |
| Rest head height above origin in metres | 0.6777 | 0.7133 |
| Joint entries with positive vertex weights | 52 of 67 | 52 of 67 |

Each master has one mesh, one primitive, one material, one skin and 40,000 triangles. Neither exposes separate clothing, head or hair slots.

A read-only Node and Three.js inspection compared full joint paths in skin order and sorted target paths and properties per animation. All 67 paths and all 42 clip names and target sets match. Both include Walk, Run and Kneel. Neither lists a meditation loop. Matching targets alone cannot establish identical motion.

All 67 local rest matrices and all 67 inverse bind matrices differ between bodies at an absolute element tolerance of 0.00001. Within each file, every world rest matrix multiplied by its inverse bind matrix matches identity within 0.000001. Vertex weight sums are within 0.000001 of one. Both Body nodes have the same 90-degree X rotation. Preserve the skin's coordinate frame during import and avoid applying that rotation twice.

The female neck joint sits 3.85 cm higher and 2.46 cm farther along Z. Uniform scaling alone will not align these seams. Fit each neck ring to its own body and verify weights and normals during head turns. Check the shoulders and sleeves during walking and the lap and cuffs while seated. Visual fit, clip playback and runtime performance remain untested.

## Master SHA-256

- art/models/player-male.glb — 5BEAB57B5BC90D8F07F865CE44361B5DD16E723D6AA0CD37220D840800501801
- art/models/player-female.glb — B1BF0F3FB842C79797D51602380FABAA91C6CE4980AA9FB7A58021B570BFCF9D

## Male Blender reference v1

[Open the reference](../art/modular/male-v1/male-reference.blend) · [Joint data](../art/modular/male-v1/skeleton.json)

Blender 5.3.1 imported the original male GLB with the BLENDER bone heuristic. The file opens in Rest Position with the original dressed Body, packed texture and Swordsman armature. Preserve the object transforms, joint order, parent links and bone rolls. The JSON stores matrices by row in metres, with rest matrices in armature space. Use a separate working copy for fitting. The original rest pose defines the bind. Pose the rig temporarily for fitting if necessary.

To preview motion, select Swordsman, switch Armature Data → Skeleton to Pose Position, then choose Walk in the Action Editor and play frames 0–32. The imported NLA tracks are muted. Leave the reference unchanged.

All 67 joint names, parents and indices matched. The largest absolute error in rest times source inverse bind was 0.00000242 or less. Reopening the saved file confirmed the texture, rig link and 42 actions. Sampling the start, midpoint and end of each action at the nearest frame gave finite mesh coordinates. Idle, Walk, Run and Kneel moved the mesh. Visual review and export round-trip testing remain open.
