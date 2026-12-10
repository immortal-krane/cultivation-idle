"""The game's sword clips from the owner's Mixamo sword clips, played as they were made.

blender --background <Swordsman-mixamo.blend> --python scripts/blender/swordplay/mixamo_clips.py -- <out.glb> <timing.json>

The .blend holds one Mixamo-rigged figure (armature "Swordsman", mesh "Body") with the owner's
twelve clips as actions: SwordDraw (Withdrawing Sword), SwordSheathe (Sheath Sword 1) and ten
slashes, "Slash Inward 100" .. "Slash Outward 0", and the two socket bones SwordHand and SwordHip.
An action "SwordIdle" (the woman's file has one) becomes her SwordReady; leave SwordReady out of
retarget.py's --extra for her.

Nothing in a clip is reposed or retimed. A clip is cut to a stretch of frames, and pieces follow
one another, each joined to the next over a few frames. The game swings every 0.6 s, so a cut
starts at its gather, a quarter second or so before the blade gets there, not at the clip's own
first still frame; what follows the gather is the clip as made.

- SwordCut1, SwordCut3: Inward 50 from its gather; SwordCut2, SwordCut4: Outward 50. Their
  SwordRecover clips are the rest of the same slash, back to the stance.
- SwordDrawCut: the draw until the blade is clear, then Inward 50 from its gather.
- SwordMoon, SwordMoonSlant: the draw until clear, then Outward 100. ...Drawn: Outward 100 alone.
- SwordThrust: Inward 0 from its gather.
- SwordPlum: the five inward slashes in a row; SwordFlowing: the five outward; SwordMyriad: all
  ten, inward and outward in turn. The last of each runs on to the stance.

SwordHip is set from the draw: where the hand socket is in the frame the hand takes the hilt, so
the sword passes from belt to hand without a jump. The plain clips (walk, idle...) and the guard
come afterwards from the Quaternius library (scripts/blender/motions/retarget.py).
"""
import bpy, sys, os, json, math
from mathutils import Matrix, Vector, Quaternion

args = sys.argv[sys.argv.index('--') + 1:]
OUT_GLB, OUT_JSON = args[0], args[1]
FPS = 30
GATHER = 15        # frames from a cut's gather to its blade arriving (0.5 s)
FOLLOW = 8         # frames of follow-through a cut in a row keeps before the next one's gather
CUT_END = 6        # a basic cut's own clip ends this long after the blade arrives; its recover is the rest
JOIN = 4           # frames over which one piece turns into the next
BLADE = 0.55       # metres of blade and guard the hand must pull before the sword is clear

sc = bpy.context.scene
sc.render.fps = FPS
arm = bpy.data.objects['Swordsman']
body = bpy.data.objects['Body']
P = arm.pose.bones
SRC = {a.name: a for a in bpy.data.actions}
for _n, _a in SRC.items():
    _a.name = 'source ' + _n   # the game's names are for the clips made here
BONES = [b.name for b in arm.data.bones]


def use(act):
    arm.animation_data.action = act
    if act.slots:
        arm.animation_data.action_slot = act.slots[0]


def world(name):
    return arm.matrix_world @ P[name].matrix


def tip():
    m = world('SwordHand')
    return m.translation + m.to_3x3().normalized().col[1] * 0.5


def frames(act):
    return int(act.frame_range[0]), int(act.frame_range[1])


def blade_peak(act):
    """The frame the blade moves fastest: where it gets to."""
    use(act)
    f0, f1 = frames(act)
    best, at, prev = -1, f0, None
    for f in range(f0, f1 + 1):
        sc.frame_set(f)
        t = tip().copy()
        if prev is not None and (t - prev).length > best:
            best, at = (t - prev).length, f
        prev = t
    return at


# The draw: the hand takes the hilt where the hand socket comes nearest the belt socket as first
# placed (mxbuild), and the blade is clear once the hand has pulled it its length from there.
draw = SRC['SwordDraw']
use(draw)
d0, d1 = frames(draw)
near = []
for f in range(d0, d1 + 1):
    sc.frame_set(f)
    near.append(((world('SwordHand').translation - world('SwordHip').translation).length, f))
GRIP = min(near)[1]
sc.frame_set(GRIP)
grip_at = world('SwordHand').translation.copy()
HAND_AT_GRIP = world('SwordHand').copy()
HIPS_AT_GRIP = world('Hips').copy()
CLEAR = next((f for f in range(GRIP, d1 + 1) if (sc.frame_set(f) or True) and (world('SwordHand').translation - grip_at).length > BLADE), d1)

# The belt socket where the hand was at the grip, in the hips' frame: rest = hips rest @ that.
rel = HIPS_AT_GRIP.inverted() @ HAND_AT_GRIP
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='EDIT')
E = arm.data.edit_bones
hips_rest = E['Hips'].matrix.copy()
sh = E['SwordHip']
L = sh.length
m = hips_rest @ Matrix.LocRotScale(rel.translation / arm.matrix_world.to_scale()[0], rel.to_quaternion(), None)
sh.matrix = m
sh.length = L
bpy.ops.object.mode_set(mode='OBJECT')

sheathe = SRC['SwordSheathe']
use(sheathe)
s0, s1 = frames(sheathe)
near = []
for f in range(s0, s1 + 1):
    sc.frame_set(f)
    near.append(((world('SwordHand').translation - world('SwordHip').translation).length, f))
SEAT = min(near)[1]
sc.frame_set(SEAT)
seat_at = world('SwordHand').translation.copy()
MOUTH = max((f for f in range(s0, SEAT + 1) if (sc.frame_set(f) or True) and (world('SwordHand').translation - seat_at).length > BLADE), default=s0)
seat_gap = min(near)[0]

HIT = {n: blade_peak(a) for n, a in SRC.items() if n.startswith('Slash')}
print('EVENTS draw grip', GRIP, 'clear', CLEAR, '| sheathe mouth', MOUTH, 'seat', SEAT, 'gap %.3f m' % seat_gap)
print('EVENTS hits', HIT)


# Mixamo's clips carry the body some way above the model's own rest (its hips keyed from a floor
# of their own): all of them are lowered by one amount, so their feet stand where the rest pose's
# do, as the library's clips (and the game, which stands the model on its rest) have them.
def lowest_foot():
    return min((arm.matrix_world @ P[n].head).z for n in ('LeftToeBase', 'RightToeBase', 'LeftFoot', 'RightFoot'))


use(draw)
sc.frame_set(d0)
clip_floor = lowest_foot()
arm.animation_data.action = None
for pb in P:
    pb.matrix_basis = Matrix()
bpy.context.view_layer.update()
rest_floor = min((arm.matrix_world @ arm.data.bones[n].head_local).z for n in ('LeftToeBase', 'RightToeBase', 'LeftFoot', 'RightFoot'))
DROP = clip_floor - rest_floor
# A world drop, as the hips' own basis moves it (their rest frame in the armature, in the world).
_hips_rest = arm.matrix_world.to_3x3() @ arm.data.bones['Hips'].matrix_local.to_3x3()
LOWER = _hips_rest.inverted() @ Vector((0, 0, -DROP))
print('EVENTS clips stand %.3f m above the rest: lowered' % DROP)


def pose_of(act, f):
    """Every bone's basis at frame f of a source clip (held at its ends)."""
    use(act)
    a0, a1 = frames(act)
    sc.frame_set(max(a0, min(a1, f)))
    out = {n: (P[n].matrix_basis.to_translation(), P[n].matrix_basis.to_quaternion()) for n in BONES}
    out['Hips'] = (out['Hips'][0] + LOWER, out['Hips'][1])
    return out


def blend(a, b, w):
    out = {}
    for n in BONES:
        (la, qa), (lb, qb) = a[n], b[n]
        if qa.dot(qb) < 0:
            qb = -qb
        out[n] = (la.lerp(lb, w), qa.slerp(qb, w))
    return out


def bake(name, pieces):
    """pieces: [(source, first, last)], each run from first to last, joined over JOIN frames.
    Returns each piece's start frame in the new clip."""
    seq, starts = [], []
    for i, (src, a, b) in enumerate(pieces):
        act = SRC[src]
        own = [pose_of(act, f) for f in range(a, b + 1)]
        if seq and JOIN:
            # The last JOIN frames run on in the piece before (its clip continues) as this one comes in.
            prev_src, _, prev_b = pieces[i - 1]
            tail = [pose_of(SRC[prev_src], prev_b + k) for k in range(1, JOIN + 1)]
            for k in range(JOIN):
                own[k] = blend(tail[k], own[k], (k + 1) / (JOIN + 1))
        starts.append(len(seq))
        seq += own
    act = bpy.data.actions.new(name)
    act.use_fake_user = True
    use(act)
    for f, pose in enumerate(seq):
        for n in BONES:
            pb = P[n]
            pb.rotation_mode = 'QUATERNION'
            loc, q = pose[n]
            pb.location = loc
            pb.rotation_quaternion = q
            pb.keyframe_insert('rotation_quaternion', frame=f)
            if n == 'Hips':
                pb.keyframe_insert('location', frame=f)
    return act, starts, len(seq)


T = {'fps': FPS, 'clips': {}}


def put(name, pieces, **events):
    act, starts, n = bake(name, pieces)
    ev = {}
    for k, v in events.items():
        ev[k] = v(starts) if callable(v) else v
    T['clips'][name] = {'frames': n, 'seconds': round(n / FPS, 4), **ev}
    print('CLIP', name, n, 'frames', ev)
    return starts


def end(src):
    return frames(SRC[src])[1]


def cut(src):
    return HIT[src] - GATHER


# The draw and sheathe, whole.
put('SwordDraw', [('SwordDraw', d0, d1)], grip=GRIP - d0, clear=CLEAR - d0)
put('SwordSheathe', [('SwordSheathe', s0, s1)], mouth=MOUTH - s0, seat=SEAT - s0, release=SEAT - s0)

# The combo: In 50, Out 50, In 50, Out 50.
for i, src in enumerate(['Slash Inward 50', 'Slash Outward 50'] * 2, 1):
    put(f'SwordCut{i}', [(src, cut(src), HIT[src] + CUT_END)], hit=GATHER)
    put(f'SwordRecover{i}', [(src, HIT[src] + CUT_END, end(src))])

# From the belt: the draw until clear, then the cut or the sweep.
put('SwordDrawCut', [('SwordDraw', d0, CLEAR), ('Slash Inward 50', cut('Slash Inward 50'), end('Slash Inward 50'))],
    grip=GRIP - d0, clear=CLEAR - d0, hit=lambda s: s[1] + GATHER)
moon = 'Slash Outward 100'
for name in ('SwordMoon', 'SwordMoonSlant'):
    put(name, [('SwordDraw', d0, CLEAR), (moon, cut(moon), end(moon))],
        grip=GRIP - d0, clear=CLEAR - d0, hit=lambda s: s[1] + GATHER, fin=lambda s: s[1] + GATHER + 3)
for name in ('SwordMoonDrawn', 'SwordMoonSlantDrawn'):
    put(name, [(moon, cut(moon), end(moon))], hit=GATHER, fin=GATHER + 3)

# The thrust: Inward 0, the figure carried forward over the last of its gather.
th = 'Slash Inward 0'
put('SwordThrust', [(th, cut(th), end(th))], lunge_from=GATHER - 8, lunge_to=GATHER, hit=GATHER)


def row(name, srcs):
    pieces = [(s, cut(s), HIT[s] + FOLLOW) for s in srcs[:-1]] + [(srcs[-1], cut(srcs[-1]), end(srcs[-1]))]
    ev = {f'hit{i + 1}': (lambda s, i=i: s[i] + GATHER) for i in range(len(srcs))}
    put(name, pieces, **ev)


# Each way's five angles, steepest first (his outward set has 35 where hers has 25).
def angles(way):
    return sorted((n for n in SRC if n.startswith(f'Slash {way} ')), key=lambda n: -int(n.split()[-1]))


IN = angles('Inward')
OUTW = angles('Outward')
assert len(IN) == len(OUTW) == 5, (IN, OUTW)
row('SwordPlum', IN)
# A figure with a sword idle of its own (her "Sword Idle") stands ready in it, whole.
if 'SwordIdle' in SRC:
    put('SwordReady', [('SwordIdle', *frames(SRC['SwordIdle']))])
row('SwordFlowing', OUTW)
row('SwordMyriad', [x for pair in zip(IN, OUTW) for x in pair])

# Only the game's clips go out: the owner's twelve stay in their .blend.
for n, a in SRC.items():
    bpy.data.actions.remove(a)
for col in [c for c in bpy.data.collections if 'preview' in c.name.lower()]:
    for o in list(col.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.collections.remove(col)
arm.animation_data.action = None
for pb in P:
    pb.rotation_mode = 'QUATERNION'
    pb.location = (0, 0, 0)
    pb.rotation_quaternion = (1, 0, 0, 0)
    pb.scale = (1, 1, 1)
bpy.ops.export_scene.gltf(filepath=OUT_GLB, export_format='GLB', use_active_scene=True, export_animations=True,
                          export_animation_mode='ACTIONS', export_yup=True, export_force_sampling=True,
                          export_def_bones=False, export_optimize_animation_size=True,
                          export_image_format='JPEG', export_jpeg_quality=90)
with open(OUT_JSON, 'w') as fh:
    json.dump(T, fh, indent=2)
print('WROTE', OUT_GLB, os.path.getsize(OUT_GLB))
