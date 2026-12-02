import math
"""Builds a swordsman: readies the figure (rig.py), bakes the sword clips (moves.py), and exports it.
Also exports the jian and scabbard (gear.py), and the clips' timing for the game.

blender --background --python scripts/blender/swordplay/build.py -- <source.glb> <out.glb> [--gear <dir>] [--timing <file.json>] [--only Clip,Clip] [--preview <dir>]

Run it on the figure as it was with its old sword, which tells it where the belt is: the players'
and the disciples' are kept in art/archive/before-swordplay-2026-12-01/ (outside git, as all of
art/archive is). Never on its own output. A new swordsman from Meshy goes in as it comes.

  for m in player-male player-female; do blender --background --python scripts/blender/swordplay/build.py --       art/archive/before-swordplay-2026-12-01/$m.glb art/models/$m.glb; done
  (and the disciples into art/models/townsfolk/; once, with --gear art/models/gear --timing
   src/world3d/swordClips.json, for the shared sword and the clips' timing), then npm run art.
"""
import bpy, sys, os, json, importlib, math

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import rig, gear, anim, moves, forms  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:]
src, out = args[0], args[1]
opt = {args[i][2:]: args[i + 1] for i in range(2, len(args) - 1) if args[i].startswith('--')}

arm, body, info = rig.prepare(src)
print('RIG', json.dumps(info))
if 'gear' in opt:
    gear.build(opt['gear'])
fig = anim.Figure(arm, body, info)
only = set(opt['only'].split(',')) if 'only' in opt else None
timing = {}
baked = {}
for name, make in forms.CLIPS.items():
    if only and name not in only:
        continue
    frames, fn, events = make(fig)
    act, swords = fig.bake(name, frames, fn)
    timing[name] = dict(frames=frames, seconds=round(frames / anim.FPS, 4), **events)
    baked[name] = (act, events)
    print('CLIP', name, frames, 'short', round(fig.shortfall, 3), 'wrist', round(math.degrees(fig.worst_twist)), 'bend', round(math.degrees(fig.worst_bend)), 'held', fig.clamped, 'plan', [round(math.degrees(min(x, 2 * math.pi - x)), 0) for x in (swords[i].to_quaternion().rotation_difference(swords[i + 1].to_quaternion()).angle for i in range(len(swords) - 1))], 'jump', [round(math.degrees(min(x, 2 * math.pi - x)), 0) for x in (fig.hand_q[i].rotation_difference(fig.hand_q[i + 1]).angle for i in range(len(fig.hand_q) - 1))], 'off', max(min(x, 360 - x) for x in fig.blade_off), [min(x, 360 - x) for x in fig.blade_off][:40], fig.short_frames[:12])

if 'preview' in opt:
    import preview
    preview.clips(fig, baked, opt['preview'], gear.jian_mesh(), gear.scabbard_mesh(), views=opt.get('views', 'side,front,game').split(','), step=int(opt.get('step', '2')))

fig.remove_ik()
if 'timing' in opt:
    json.dump(dict(fps=anim.FPS, clips=timing), open(opt['timing'], 'w'), indent=2)

# The export: the figure and its clips, old and new.
for o in list(bpy.data.objects):
    if o.type not in ('ARMATURE', 'MESH') or o.name.startswith(('J', 'Sb', 'look')) and o.name != 'char1':
        if o.type != 'ARMATURE' and o.name not in ('char1', 'Icosphere'):
            bpy.data.objects.remove(o)
fig.assign(None)
arm.data.pose_position = 'POSE'
for pb in arm.pose.bones:
    pb.location = (0, 0, 0); pb.rotation_quaternion = (1, 0, 0, 0)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_active_scene=True, export_animations=True, export_animation_mode='ACTIONS',
                          export_yup=True, export_force_sampling=True, export_def_bones=False, export_optimize_animation_size=True)
print('WROTE', out, os.path.getsize(out))
