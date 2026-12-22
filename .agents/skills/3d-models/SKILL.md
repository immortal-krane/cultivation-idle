---
name: 3d-models
description: How Ascendant Dao's 3D models are made (buildings and props in Blender by code, people and creatures with Meshy, the players from Mixamo) and shipped into the game - the settings, the 6 MB .glb limit, and where the game loads each model. Use when generating, choosing, importing or shipping a 3D model (player, cast, building, monster).
---

# 3D models

The rules in CLAUDE.md still apply: 2D art is the owner's, and every Meshy generation spends the
owner's credits, so say what will be made and roughly what it costs before starting.

- **Buildings and props are built in Blender by code**, not Meshy: one recipe per model in
  `art/blender/` (props in `art/blender/props/`) on `kit.py` and `parts.py`, made with
  `studio.make('<name>', size=2048, export=True)`. Masters land in `art/blender/out/`; copy one into
  `art/models/buildings/` when the game should use it. The Steam game's kit is in `art/blender/steamkit/`.
- **People and creatures come from Meshy**, from the owner's reference pictures. Those pictures
  (`art/model-refs/`) are not in git: if they are not on this PC, ask the owner. When models are
  still to make, `npm run prompts` lists them with their settings in `art/OTHER-ART-PROMPTS.txt`.
- Ask Meshy for low-poly, game-ready models (`smart-topology`, a set polycount). A model must be a `.glb`
  under 6 MB or `npm run art` refuses it. Meshy downloads to `meshy_output/` (ignored by git); the
  chosen model is copied into `art/models/`, then `npm run art` ships it.
- The game loads the player models, the cast (`art/models/cast/`), the buildings
  (`art/models/buildings/`) and the monsters (`art/models/monsters/<monsterId>.glb`), each used as
  soon as it ships (`src/world3d/playerModel.ts`, `buildingModels.ts`, `HuntScene.tsx`). Until then
  the game draws its own. Monsters without bones are moved in code (`beastMotion.ts`).
- **The players are the owner's own Meshy models rigged in Mixamo**, with the owner's sword clips used
  as downloaded. Never alter a keyframe, and never run the old sword build on them. Rebuild with
  `scripts/blender/swordplay/mixamo_clips.py`, then `scripts/blender/motions/retarget.py --set player
  --figure mixamo`, then `scripts/blender/swordplay/mixamo_timing.py`; the head of the first script
  explains the clips.
- The disciples are finished by `scripts/blender/swordplay/build.py`: finger bones, sword sockets,
  sword clips, and the shared jian and scabbard in `art/models/gear/`. Run it on the figure as it was
  with its old sword, never on its own output, then `npm run art`. Those originals were kept in
  `art/archive/before-swordplay-2026-12-01/`, outside git, so they may not be on this PC.
  `--preview <dir>` renders the clips with the sword placed as the game places it.
- Run Blender in the background (`blender --background --python ...`): the owner's Blender window often
  holds unsaved work.
- A new swordsman (a cast member with a sword) goes through the same build: it finds the old sword
  (cut-out or moulded into the mesh) to place the belt, and fits the draw to that figure's reach.
