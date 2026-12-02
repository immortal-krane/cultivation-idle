---
name: 3d-models
description: How Ascendant Dao's 3D models are made with Meshy and shipped into the game - the owner's reference pictures, the model list and settings, the 6 MB .glb limit, and where the game loads each model. Use when generating, choosing, importing or shipping a 3D model (player, cast, building, monster).
---

# 3D models

The rules in CLAUDE.md still apply: 2D art is the owner's, and every Meshy generation spends the
owner's credits, so say what will be made and roughly what it costs before starting.

- The owner's reference pictures for Meshy are in `art/model-refs/` (`player/`, `cast/`,
  `buildings/`), each named after the model it becomes; the 3D model part of `art/OTHER-ART-PROMPTS.txt`
  lists every model still to make, its file name under `art/models/`, and the settings to use. The art build does not ship them.
- Ask for low-poly, game-ready models (`smart-topology`, a set polycount). A model must be a `.glb`
  under 6 MB or `npm run art` refuses it. Meshy downloads to `meshy_output/` (ignored by git); the
  chosen model is copied into `art/models/`, then `npm run art` ships it.
- The game loads the player models, the cast (`art/models/cast/`), the buildings
  (`art/models/buildings/`) and the monsters (`art/models/monsters/<monsterId>.glb`), each used as
  soon as it ships (`src/world3d/playerModel.ts`, `buildingModels.ts`, `HuntScene.tsx`). Until then
  the game draws its own. Monsters without bones are moved in code (`beastMotion.ts`).
- Swordsmen (the players, the disciples) are finished in Blender by `scripts/blender/swordplay/build.py`:
  finger bones, the sword sockets, every sword clip, and the shared jian and scabbard in
  `art/models/gear/`. Run it on the figure as it was with its old sword (the players' originals are in
  `art/archive/before-swordplay-2026-12-01/`), never on its own output, then `npm run art`. Run it with
  Blender in the background (`blender --background --python ...`): the owner's Blender window often
  holds unsaved work. `--preview <dir>` renders the clips with the sword placed as the game places it.
- A new swordsman (a cast member with a sword) goes through the same build: it finds the old sword
  (cut-out or moulded into the mesh) to place the belt, and fits the draw to that figure's reach.
