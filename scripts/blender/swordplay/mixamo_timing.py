"""The sword timing of a finished Mixamo swordsman (mixamo_clips.py, then retarget.py), checked
against the model itself and completed with the clips the library gave it.

blender --background --python scripts/blender/swordplay/mixamo_timing.py -- <model.glb> <clips.json> <out.json>

Every clip's length is read back from the model. The guard and its end are the library's sword
idle, so the guard is set from its first frame; the parry and the riposte are its sword attack,
landing where the blade moves fastest; the parry is cut off six frames after it.
"""
import bpy, sys, json
from mathutils import Vector

glb, clips_json, out_json = sys.argv[sys.argv.index('--') + 1:]
T = json.load(open(clips_json))
FPS = T['fps']
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = FPS
bpy.ops.import_scene.gltf(filepath=glb)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
P = arm.pose.bones


def use(a):
    arm.animation_data.action = a
    if a.slots:
        arm.animation_data.action_slot = a.slots[0]


def tip():
    m = arm.matrix_world @ P['SwordHand'].matrix
    return m.translation + m.to_3x3().normalized().col[1] * 0.5


arm.animation_data_create()
for a in bpy.data.actions:
    n = round(a.frame_range[1] - a.frame_range[0]) + 1
    if not a.name.startswith('Sword'):
        continue
    c = T['clips'].setdefault(a.name, {})
    if 'frames' in c and c['frames'] != n:
        print('LENGTH', a.name, 'made', c['frames'], 'in the model', n)
    c['frames'], c['seconds'] = n, round(n / FPS, 4)
    if a.name in ('SwordParry', 'SwordRiposte'):
        use(a)
        f0 = int(a.frame_range[0])
        prev, best, at = None, -1, 0
        for f in range(f0, f0 + n):
            sc.frame_set(f)
            t = tip().copy()
            if prev is not None and (t - prev).length > best:
                best, at = (t - prev).length, f - f0
            prev = t
        c['contact' if a.name == 'SwordParry' else 'hit'] = at
        if a.name == 'SwordParry':
            # The parry ends soon after the blades meet: the guard can be raised again only once it
            # has (walker.ts), and the library's attack runs on far longer than a parry should.
            c['frames'] = min(n, at + 6)
            c['seconds'] = round(c['frames'] / FPS, 4)
    if a.name == 'SwordGuard':
        c['set'] = 1
missing = [n for n in ('SwordDraw', 'SwordSheathe', 'SwordReady', 'SwordDrawCut', 'SwordCut1', 'SwordCut2', 'SwordCut3', 'SwordCut4',
                       'SwordRecover1', 'SwordRecover2', 'SwordRecover3', 'SwordRecover4', 'SwordMoon', 'SwordMoonDrawn', 'SwordThrust',
                       'SwordGuard', 'SwordGuardEnd', 'SwordParry', 'SwordRiposte') if n not in bpy.data.actions]
print('MISSING', missing)
T['clips'] = dict(sorted(T['clips'].items()))
json.dump(T, open(out_json, 'w'), indent=2)
print('TIMING', {k: v for k, v in T['clips'].items() if k in ('SwordReady', 'SwordGuard', 'SwordParry', 'SwordRiposte', 'SwordDraw', 'SwordCut1')})
