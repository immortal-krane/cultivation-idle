"""Builds a swordsman: readies the figure (rig.py), bakes the sword clips (moves.py), and exports it.
Also exports the jian and scabbard (gear.py), and the clips' timing for the game.

blender --background --python scripts/blender/swordplay/build.py -- <source.glb> <out.glb> [--gear <dir>] [--timing <file.json>] [--only Clip,Clip] [--preview <dir>]

Run it on the figure as it was with its old sword, which tells it where the belt is: the players'
and the disciples' are kept in art/archive/before-swordplay-2026-12-01/ (outside git, as all of
art/archive is). Never on its own output. A new swordsman from Meshy goes in as it comes.

The players stand at rest in the motion library's idle, so they are built in five steps (B is
Blender, LIB the library's UAL1_Standard.glb, SRC the archived figure):

  1. B ... build.py -- SRC a.glb                                    (the sword clips, plain idle)
  2. B ... motions/retarget.py -- LIB a.glb idle.glb --set player --only Idle
  3. B ... build.py -- SRC c.glb --idle idle.glb [--timing src/world3d/swordClips.json]
     (the clips again, now starting from and ending in the library's idle; the timing once)
  4. B ... motions/retarget.py -- LIB c.glb d.glb --set player      (the library's clips)
  5. B ... motions/sleeves.py -- d.glb art/models/<player>.glb      (the loose sleeves; the female's
     wide square sleeves with --gather 0.25 --narrow 0.1 --narrow-up 0.05 --at-rest 0; any slide at rest tears her upper sleeve)

then npm run art. The disciples go through 1 into art/models/townsfolk/, then retarget.py (its
townsfolk set). --gear art/models/gear exports the shared sword, once.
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


def take_idle(path):
    """The idle the clips start from and end in, taken from another file of this figure (--idle):
    the players' is the motion library's, put on by scripts/blender/motions/retarget.py. Copied bone
    by bone as each bone is moved from its rest, so a bone's roll in either file does not matter."""
    before = set(bpy.data.objects)
    acts_before = set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    other = next(o for o in new if o.type == 'ARMATURE')
    act = next(a for a in bpy.data.actions if a not in acts_before and a.name.split('.')[0] == 'Idle')
    other.animation_data_create()
    other.animation_data.action = act
    if hasattr(other.animation_data, 'action_slot') and act.slots:
        other.animation_data.action_slot = act.slots[0]
    bpy.context.scene.frame_set(0)
    bpy.context.view_layer.update()
    # Each bone's move from its rest, in the world (the two files' armatures may stand differently).
    Ao = other.matrix_world
    moved = {pb.name: Ao @ pb.matrix @ pb.bone.matrix_local.inverted() @ Ao.inverted() for pb in other.pose.bones}
    for o in new:
        bpy.data.objects.remove(o)
    for a in list(bpy.data.actions):
        if a not in acts_before or a.name.split('.')[0] == 'Idle':
            bpy.data.actions.remove(a)
    was = arm.data.pose_position
    arm.data.pose_position = 'POSE'
    idle = bpy.data.actions.new('Idle')
    arm.animation_data_create()
    arm.animation_data.action = idle
    for pb in arm.pose.bones:
        pb.rotation_mode = 'QUATERNION'
        pb.location = (0, 0, 0); pb.rotation_quaternion = (1, 0, 0, 0)
    depth = lambda pb: len(pb.parent_recursive)
    for d in range(max(depth(pb) for pb in arm.pose.bones) + 1):
        for pb in arm.pose.bones:
            if depth(pb) == d and pb.name in moved:
                pb.matrix = arm.matrix_world.inverted() @ moved[pb.name] @ arm.matrix_world @ pb.bone.matrix_local
        bpy.context.view_layer.update()
    for pb in arm.pose.bones:
        if pb.name in moved:
            for f in (0, 1):
                pb.keyframe_insert('rotation_quaternion', frame=f)
                pb.keyframe_insert('location', frame=f)
    arm.data.pose_position = was
    bpy.context.view_layer.update()
    print('IDLE from', path, len(moved), 'bones')


if 'idle' in opt:
    take_idle(opt['idle'])
if 'gear' in opt:
    gear.build(opt['gear'])
fig = anim.Figure(arm, body, info)
fig.find_hilt_elbow()
fig.fit_left_hold(moves.best_aim(fig), moves.fig_slide(fig))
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
    print('CLIP', name, frames, 'short', round(fig.shortfall, 3), 'seen', fig.seen_wrist, 'wrist', round(math.degrees(fig.worst_twist)), 'bend', round(math.degrees(fig.worst_bend)), 'held', fig.clamped, 'plan', [round(math.degrees(min(x, 2 * math.pi - x)), 0) for x in (swords[i].to_quaternion().rotation_difference(swords[i + 1].to_quaternion()).angle for i in range(len(swords) - 1))], 'jump', [round(math.degrees(min(x, 2 * math.pi - x)), 0) for x in (fig.hand_q[i].rotation_difference(fig.hand_q[i + 1]).angle for i in range(len(fig.hand_q) - 1))], 'off', max(min(x, 360 - x) for x in fig.blade_off), [min(x, 360 - x) for x in fig.blade_off][:40], fig.short_frames[:12])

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
