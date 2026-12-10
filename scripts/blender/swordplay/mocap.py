"""Fits a motion-captured draw and sheathe to a swordsman's own sword, in place of build.py's.

blender --background --python scripts/blender/swordplay/mocap.py -- <figure.glb> <out.glb> --timing <swordClips.json>

The figure comes from retarget.py --rig mixamo with three clips added (Mixamo's, downloaded
without skin; see the asset library's LICENSE.txt):
  MocapDraw1    Draw Sword 1: from standing, the right hand across to the hilt at the left hip
  MocapDraw2    Draw Sword 2: the blade out, up and round to a guard
  MocapSheathe  Sheath Sword 1: from a guard, the blade across the body and home

The capture gives the body (the weight going over, a step, the hips turning); the hands are ours:
- The right hand closes into a fist round the grip and keeps its wrist straight, the forearm in line
  with the back of the hand, the whole time it holds the sword (only the ready stance's own wrist,
  at the very end of the draw and the start of the sheathe, is build.py's). While it holds the hilt
  at the scabbard, the palm's socket (SwordHand) is exactly on the belt's (SwordHip), and the blade
  leaves, or goes home, along the scabbard's own line, all of it.
- The left hand does one thing: it takes the scabbard just below the mouth before the right hand
  draws, holds it while the blade comes out (turning it a little, and drawing it back a little, so
  the right arm can pull the blade clear with its wrist straight: the least that will do), then lets
  go and hangs at the side in a fist. The sheathe: the fist at the side takes the scabbard before the
  point reaches the mouth, holds it while the blade goes home, and lets go into the idle.
The draw starts from the idle and ends in the ready stance, the sheathe the other way round. The new
SwordDraw and SwordSheathe replace build.py's, and their events in the timing file (grip, clear;
mouth, seat, release) are rewritten.
"""
import bpy, sys, os, json, math
from mathutils import Matrix, Vector, Quaternion

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gear  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:]
src, out_path = args[0], args[1]
opt = {args[i][2:]: args[i + 1] for i in range(2, len(args) - 1) if args[i].startswith('--')}
timing = json.load(open(opt['timing']))

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=src, bone_heuristic='BLENDER')
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
scene = bpy.context.scene
pbs = arm.pose.bones
for pb in pbs:
    pb.rotation_mode = 'QUATERNION'
# Fitting poses only the bones: the meshes are left out of each update (put back for the export).
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
for o in meshes:
    o.hide_viewport = True

# How far the hand travels along the scabbard's line: the blade's length (the point then at the
# mouth) and a little more, clear of it. In the armature's own units (its space is in centimetres:
# the armature is scaled by 0.01).
UNIT = arm.matrix_world.to_scale()[0]
SLIDE = (float(os.environ.get('MOCAP_BLADE', gear.BLADE_LEN)) + 0.05) / UNIT   # MOCAP_BLADE: try another length
FINGERS = ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky')
SIDES = ('Right', 'Left')
FING = {s: [pb.name for pb in pbs if pb.name.startswith(s) and pb.name[len(s):].startswith(FINGERS)] for s in SIDES}
# The grip, the same in every palm: build.py set each figure's SwordHand from its old moulded sword,
# and the disciples' came out turned (the blade up to 40 degrees off across the palm), so no wrist
# could aim it cleanly. Here it is set from the hand's own knuckles and palm, as the male player's
# sits (measured on him: the frame in the knuckle-line / thumb-side / palm-normal basis, and the
# grip's centre in knuckle lengths from the wrist).
GRIP_ROT = Matrix(((0.8973, 0.4348, 0.0758), (-0.4395, 0.8645, 0.244), (-0.0405, 0.2523, -0.9668)))
GRIP_AT = Vector((0.907, -0.0879, 0.1281))


def regrip():
    B = arm.data.bones
    hL = B['RightHand'].matrix_local
    h = hL.inverted()
    mid = sum((B[f'Right{f}1'].head_local for f in ('Index', 'Middle', 'Ring', 'Pinky')), Vector()) / 4
    k = (h @ mid).normalized()
    w = (h @ B['RightIndex1'].head_local) - (h @ B['RightPinky1'].head_local)
    w = (w - k * w.dot(k)).normalized()
    # The palm's normal by the hand's own handedness (index to little finger), as on him: not by the
    # thumb, which on one disciple rests a little behind the palm.
    n = k.cross(w).normalized() * (1 if GRIP_ROT.determinant() > 0 else -1)
    K = Matrix((k, w, n))
    R3 = K.transposed() @ GRIP_ROT
    assert R3.determinant() > 0.99, R3.determinant()
    M = hL @ (Matrix.Translation(K.transposed() @ (GRIP_AT * (h @ mid).length)) @ R3.to_4x4())
    old = B['SwordHand'].matrix_local.copy()
    turn = math.degrees(old.to_quaternion().rotation_difference(M.to_quaternion()).angle)
    moved = (old.translation - M.translation).length * UNIT * 100
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm.data.edit_bones['SwordHand']
    length = eb.length
    eb.matrix = M
    eb.length = length
    bpy.ops.object.mode_set(mode='OBJECT')
    print('GRIP the sword in the palm turned %.0f degrees and moved %.1f cm to the common grip' % (turn, moved))


regrip()

# And the scabbard hung the same on every belt: turned (and rolled about its length) as it hangs on
# the male player, against the hips' own axes, where each figure's own belt has it.
HANG = Matrix(((0.6143, 0.3162, 0.723), (-0.2941, -0.7585, 0.5816), (0.7322, -0.5699, -0.3729)))


def rehang():
    B = arm.data.bones
    old = B['SwordHip'].matrix_local.copy()
    M = Matrix.Translation(old.translation) @ (B['Hips'].matrix_local.to_3x3() @ HANG).to_4x4()
    turn = math.degrees(old.to_quaternion().rotation_difference(M.to_quaternion()).angle)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm.data.edit_bones['SwordHip']
    length = eb.length
    eb.matrix = M
    eb.length = length
    bpy.ops.object.mode_set(mode='OBJECT')
    print('HANG the scabbard on the belt turned %.0f degrees to hang as his' % turn)


rehang()
# The palm's socket against the hand, fixed: the hand that puts it on the belt's socket.
rel = arm.data.bones['RightHand'].matrix_local.inverted() @ arm.data.bones['SwordHand'].matrix_local
hand_on = lambda sock: sock @ rel.inverted()


def smooth(a, b, x):
    if b == a:
        return 1.0 if x >= b else 0.0
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def update():
    bpy.context.view_layer.update()


def set_frame(pb, M):
    """Put bone `pb` at frame M (armature space): its turn and place only. Rounding builds a little
    scale into M; left in, it compounds from frame to frame."""
    pb.matrix = M
    pb.scale = (1, 1, 1)


def play(name, f):
    act = bpy.data.actions[name]
    arm.animation_data.action = act
    if act.slots:
        arm.animation_data.action_slot = act.slots[0]
    scene.frame_set(int(f))
    return {pb.name: (pb.location.copy(), pb.rotation_quaternion.copy()) for pb in pbs}


def length(name):
    a = bpy.data.actions[name]
    return int(round(a.frame_range[1] - a.frame_range[0]))


def mix(a, b, w):
    """Pose a toward pose b by w (each bone's turn, and the hips' place)."""
    if w <= 0:
        return a
    return {n: (a[n][0].lerp(b[n][0], w), a[n][1].slerp(b[n][1], w)) for n in a}


def put(pose):
    arm.animation_data.action = None
    for n, (loc, q) in pose.items():
        pbs[n].location = loc
        pbs[n].rotation_quaternion = q
        pbs[n].scale = (1, 1, 1)
    update()


def blendm(A, B, t):
    """A frame toward another: place and turn (no scale)."""
    if t <= 0:
        return A.copy()
    if t >= 1:
        return B.copy()
    return Matrix.LocRotScale(A.translation.lerp(B.translation, t), A.to_quaternion().slerp(B.to_quaternion(), t), None)


def turn_to(name, child, want):
    """Swing bone `name` (armature space) about its head so its child's head lies toward `want`."""
    pb = pbs[name]
    h = pb.head.copy()
    now = pbs[child].head - h
    R = now.rotation_difference(want - h).to_matrix().to_4x4()
    set_frame(pb, Matrix.Translation(h) @ R @ Matrix.Translation(-h) @ pb.matrix)
    update()


# The knuckles from the wrist, in each hand bone's own frame: a straight wrist has the forearm on
# that line (as probe_wrist and the review measure it: the four knuckles' middle).
def _knuckles(s):
    h = arm.data.bones[f'{s}Hand'].matrix_local
    mid = sum((arm.data.bones[f'{s}{f}1'].head_local for f in ('Index', 'Middle', 'Ring', 'Pinky')), Vector()) / 4
    return (h.inverted() @ mid).normalized()


KNUCKLES = {s: _knuckles(s) for s in SIDES}


def _palm(s):
    """The hand's width (index to little finger) and its palm side, in the hand bone's own frame."""
    B = arm.data.bones
    h = B[f'{s}Hand'].matrix_local.inverted()
    k = KNUCKLES[s]
    w = (h @ B[f'{s}Index1'].head_local) - (h @ B[f'{s}Pinky1'].head_local)
    w = (w - k * w.dot(k)).normalized()
    n = k.cross(w).normalized()
    if n.dot(h @ B[f'{s}Thumb2'].head_local) < 0:
        n = -n
    return n, w


PALM = {s: _palm(s) for s in SIDES}


def angles(s, fore, R):
    """The wrist's fold toward the palm (+) or back (-) and tilt toward the thumb (+) or the little
    finger (-), degrees, for the forearm's line `fore` and the hand turned as R (as probe_wrist)."""
    k = (R @ KNUCKLES[s]).normalized()
    p, w = (R @ PALM[s][0]).normalized(), (R @ PALM[s][1]).normalized()
    f = fore.normalized()
    return math.degrees(math.atan2(-f.dot(p), f.dot(k))), math.degrees(math.atan2(-f.dot(w), f.dot(k)))


def strain(fold, tilt):
    """How badly a wrist so bent reads: any fold shows; a hand holding a sword tilts toward the little
    finger freely to about 30 degrees, toward the thumb hardly at all."""
    return abs(fold) + 0.3 * abs(tilt) + 1.5 * max(0.0, tilt - 10) + 1.5 * max(0.0, -tilt - 30)
DOWN = (arm.matrix_world.inverted().to_3x3() @ Vector((0, 0, -1))).normalized()
WING = 70.0          # degrees from hanging the elbow may rise freely
last_elbow = {}


def roll(parent, child):
    """How far bone `child` is rolled against `parent` from how it rests, about the forearm's line
    (degrees): the rigs have no twist bones, so a roll past TWIST wrings the skin at that joint."""
    B = arm.data.bones
    rest = B[parent].matrix_local.to_3x3().inverted() @ B[child].matrix_local.to_3x3()
    Pm = pbs[parent].matrix.to_3x3().normalized()
    pose = Pm.inverted() @ pbs[child].matrix.to_3x3().normalized()
    q = (pose @ rest.inverted()).to_quaternion()
    fore = child if child.endswith('ForeArm') else parent
    axis = Pm.inverted() @ (pbs[fore].tail - pbs[fore].head).normalized()
    t = math.degrees(2 * math.atan2(Vector((q.x, q.y, q.z)).dot(axis), q.w))
    return (t + 180) % 360 - 180


def twist(s):
    """The hand's roll against the forearm (the wrist's)."""
    return roll(f'{s}ForeArm', f'{s}Hand')


def share_roll(s):
    """A hand rolled against its forearm: the forearm takes half (it turns along its length, as a
    real one does), the wrist keeps the rest, the hand still where and as it was."""
    t = twist(s)
    if abs(t) < 2:
        return
    fa, hb = pbs[f'{s}ForeArm'], pbs[f'{s}Hand']
    H = hb.matrix.copy()
    axis = (hb.head - fa.head).normalized()
    M = fa.matrix.copy()
    for phi in (t / 2, -t / 2):
        R = Quaternion(axis, math.radians(phi)).to_matrix()
        set_frame(fa, Matrix.Translation(M.translation) @ (R @ M.to_3x3().normalized()).to_4x4())
        update()
        set_frame(hb, Matrix.Translation(hb.head) @ H.to_3x3().normalized().to_4x4())
        update()
        if abs(twist(s)) < abs(t) * 0.75:
            return
    set_frame(fa, M)
    update()
    set_frame(hb, H)
    update()


TWIST = 45


def bend(s):
    """How badly the wrist is bent as it stands (strain, the twist past TWIST counted in), and its
    fold and tilt."""
    fold, tilt = angles(s, pbs[f'{s}Hand'].head - pbs[f'{s}ForeArm'].head, pbs[f'{s}Hand'].matrix.to_3x3().normalized())
    # Counted from the rest pose: the skin is bound there, so that is what it wrings against.
    wrung = max(0.0, abs(twist(s)) - TWIST) + max(0.0, abs(roll(f'{s}Arm', f'{s}ForeArm')) - TWIST)
    return strain(fold, tilt) + 1.5 * wrung, fold, tilt


def straighten(s, w):
    """Turn the hand (about the wrist, the least turn) into line with the forearm, by w."""
    if w <= 0:
        return
    pb = pbs[f'{s}Hand']
    fore = pb.head - pbs[f'{s}ForeArm'].head
    k = pb.matrix.to_3x3().normalized() @ KNUCKLES[s]
    q = Quaternion().slerp(k.rotation_difference(fore), w)
    h = pb.head.copy()
    set_frame(pb, Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ pb.matrix)
    update()


# Bones that carry the shoulder to where the arm can hold the hand with the wrist straight: nearest
# first, each at most this far (degrees) from where the pose had it.
CARRY = {'Right': (('RightShoulder', 40), ('Spine02', 15), ('Spine01', 20), ('Spine', 25)),
         'Left': (('LeftShoulder', 30),)}
ARM = {s: (f'{s}Arm', f'{s}ForeArm', f'{s}Hand') + tuple(n for n, _ in CARRY[s]) for s in SIDES}


def carry(s, target):
    """Turn the collarbone and the spine (about their heads) to bring the shoulder an upper arm's
    length from the elbow a straight wrist wants (the forearm's length back from the hand, along the
    knuckles' line), as a swordsman's chest turns and his shoulder goes with the hand."""
    a = (pbs[f'{s}ForeArm'].head - pbs[f'{s}Arm'].head).length
    b = (pbs[f'{s}Hand'].head - pbs[f'{s}ForeArm'].head).length
    k = (target.to_3x3().normalized() @ KNUCKLES[s]).normalized()
    E = target.translation - k * b
    was = {n: pbs[n].rotation_quaternion.copy() for n, _ in CARRY[s]}
    for _ in range(6):
        S = pbs[f'{s}Arm'].head.copy()
        if (S - E).length < 1e-6:
            return
        want = E + (S - E).normalized() * a
        if (want - S).length < 0.2:
            return
        for name, most in CARRY[s]:
            pb = pbs[name]
            h = pb.head.copy()
            S = pbs[f'{s}Arm'].head.copy()
            if (S - h).length < 1e-6 or (want - h).length < 1e-6:
                continue
            q = (S - h).rotation_difference(want - h)
            set_frame(pb, Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ pb.matrix)
            d = math.degrees(was[name].rotation_difference(pb.rotation_quaternion).angle)
            if d > most:
                pb.rotation_quaternion = was[name].slerp(pb.rotation_quaternion.copy(), most / d)
            update()


DBG = [] if os.environ.get('MOCAP_DEBUG') else None


def frame_of(y_l, h_l, y_w, h_w):
    """The turn that takes a bone's own line y_l and axis h_l to y_w and h_w (each made square to its line)."""
    h_l = (h_l - y_l * h_l.dot(y_l)).normalized()
    h_w = (h_w - y_w * h_w.dot(y_w)).normalized()
    L = Matrix((y_l, h_l, y_l.cross(h_l))).transposed()
    W = Matrix((y_w, h_w, y_w.cross(h_w))).transposed()
    return W @ L.transposed()


def wrist_roll(s, F3, R3):
    """The hand turned as R3 against a forearm framed F3: its roll about the forearm's line, degrees."""
    q = ((F3.inverted() @ R3) @ HAND_REST[s].inverted()).to_quaternion()
    return (math.degrees(2 * math.atan2(q.y, q.w)) + 180) % 360 - 180


def hinge_arm(s, S, E, Tn, R3):
    """Upper arm and forearm framed for the elbow at E as a hinge, and the forearm then turned along
    its length (as a real one turns) by half the roll the hand needs, the wrist keeping the rest.
    Returns (upper, forearm, roll left at the wrist)."""
    u, f = (E - S).normalized(), (Tn - E).normalized()
    n = u.cross(f)
    if n.length < 1e-4:   # straight: keep the hinge where the arm has it now
        n = pbs[f'{s}Arm'].matrix.to_3x3().normalized() @ HINGE[s]
    n.normalize()
    U3 = frame_of(Y_L, HINGE[s], u, n)
    F3 = frame_of(Y_L, HINGE_F[s], f, n)
    t = wrist_roll(s, F3, R3)
    best = (abs(t), F3, t)
    for phi in (t / 2, -t / 2):
        G = F3 @ Matrix.Rotation(math.radians(phi), 3, 'Y')
        t2 = wrist_roll(s, G, R3)
        if abs(t2) < best[0]:
            best = (abs(t2), G, t2)
    return U3, best[1], best[2], t


ROLL = 60   # the whole roll (forearm and wrist together) the hand may need before it counts as strain


def reach(s, target):
    """Bend arm `s` to put its hand at `target` (armature space), turned as `target` is. Of the
    elbows that can, the one that keeps the wrist straightest, the elbow not winged out, near where
    it was. Returns how far short the hand falls (armature units)."""
    carry(s, target)
    S = pbs[f'{s}Arm'].head.copy()
    E0 = pbs[f'{s}ForeArm'].head.copy()
    a = (E0 - S).length
    b = (pbs[f'{s}Hand'].head - E0).length
    T = target.translation
    d = min((T - S).length, (a + b) * 0.999)
    u = (T - S).normalized()
    if a * d < 1e-9:
        raise RuntimeError(f'reach {s}: upper arm {a}, ' + ' '.join(f'{n}:{tuple(round(x, 3) for x in pbs[n].rotation_quaternion)}/{tuple(round(x, 3) for x in pbs[n].scale)}' for n in ARM[s]))
    cos_a = (a * a + d * d - b * b) / (2 * a * d)
    A = math.acos(max(-1.0, min(1.0, cos_a)))
    C, r = S + u * (a * math.cos(A)), a * math.sin(A)
    v1 = u.orthogonal().normalized()
    v2 = u.cross(v1).normalized()
    R = target.to_3x3().normalized()
    Tn = S + u * d
    best = None
    for i in range(72):
        th = 2 * math.pi * i / 72
        E = C + r * (math.cos(th) * v1 + math.sin(th) * v2)
        bent = strain(*angles(s, Tn - E, R)) + 1.0 * max(0.0, abs(hinge_arm(s, S, E, Tn, R)[3]) - ROLL)
        raised = math.degrees((E - S).angle(DOWN, 0.0))
        cost = bent + 1.5 * max(0.0, raised - WING) + 0.3 * (E - E0).length / max(a, 1e-6) * 57.3
        if s in last_elbow:
            cost += 0.15 * (E - last_elbow[s]).length / max(a, 1e-6) * 57.3
        if best is None or cost < best[0]:
            best = (cost, E)
    E = best[1]
    if DBG is not None and s == 'Right':
        DBG.append('reach %.2f strain %.0f (%.0f/%.0f) ring r %.1f' % (d / (a + b), best[0], *angles(s, Tn - E, R), r))
    last_elbow[s] = E.copy()
    U3, F3, _, _ = hinge_arm(s, S, E, Tn, R)
    set_frame(pbs[f'{s}Arm'], Matrix.Translation(S) @ U3.to_4x4())
    update()
    set_frame(pbs[f'{s}ForeArm'], Matrix.Translation(pbs[f'{s}ForeArm'].head) @ F3.to_4x4())
    update()
    set_frame(pbs[f'{s}Hand'], Matrix.Translation(pbs[f'{s}Hand'].head) @ R.to_4x4())
    update()
    return max(0.0, (T - S).length - (a + b) * 0.999)


def hold_arm(s, target, w):
    """Arm `s` to `target` by w (from the pose it has). Returns how far short it falls."""
    if w <= 0:
        return 0.0
    free = {n: pbs[n].rotation_quaternion.copy() for n in ARM[s]}
    miss = reach(s, target)
    if w < 1:
        for n, q in free.items():
            pbs[n].rotation_quaternion = q.slerp(pbs[n].rotation_quaternion.copy(), w)
        update()
    return miss


# ── What the new clips meet ──────────────────────────────────────────────────────────────────────
IDLE = play('Idle' if 'Idle' in bpy.data.actions else 'Stand', 0)   # disciples stand, players idle
put(IDLE)
L_IDLE = pbs['Hips'].matrix.inverted() @ pbs['LeftHand'].matrix
READY = play('SwordReady', 0)
put(READY)
# The elbow is a hinge: the axis it bends about, in the upper arm's own frame, read off the ready
# stance (both elbows well bent there), and the same axis in the forearm's frame (as the two rest).
Y_L = Vector((0, 1, 0))
HINGE, HINGE_F, HAND_REST = {}, {}, {}
for _s in SIDES:
    _U = pbs[f'{_s}Arm'].matrix.to_3x3().normalized()
    _f = (_U.inverted() @ (pbs[f'{_s}Hand'].head - pbs[f'{_s}ForeArm'].head)).normalized()
    assert math.degrees(Y_L.angle(_f)) > 20, (_s, 'elbow too straight in the ready stance to read its hinge')
    HINGE[_s] = Y_L.cross(_f).normalized()
    _B = arm.data.bones
    _Rr = _B[f'{_s}Arm'].matrix_local.to_3x3().inverted() @ _B[f'{_s}ForeArm'].matrix_local.to_3x3()
    HINGE_F[_s] = (_Rr.inverted() @ HINGE[_s]).normalized()
    HAND_REST[_s] = _B[f'{_s}ForeArm'].matrix_local.to_3x3().inverted() @ _B[f'{_s}Hand'].matrix_local.to_3x3()
    print('HINGE', _s, 'upper', tuple(round(v, 2) for v in HINGE[_s]), 'fore', tuple(round(v, 2) for v in HINGE_F[_s]))
# The free left hand at the side, closed, as the ready stance holds it (build.py: moves.ready_pose).
L_SIDE = pbs['Hips'].matrix.inverted() @ pbs['LeftHand'].matrix
# The sword hand's fist, made the same on every figure: each finger curled joint by joint toward the
# palm about the knuckle line (the ready stance's own fingers are not one fist from rig to rig: on one
# disciple its index and little finger hang nearly straight), and the thumb laid across them.
CURL = {'Index': (62, 95, 55), 'Middle': (70, 100, 60), 'Ring': (75, 100, 60), 'Pinky': (82, 100, 60)}


def make_fist(s):
    put(READY)
    hand = pbs[f'{s}Hand']
    mid = sum((pbs[f'{s}{f}1'].head for f in CURL), Vector()) / 4
    k = (mid - hand.head).normalized()
    w = pbs[f'{s}Index1'].head - pbs[f'{s}Pinky1'].head
    w = (w - k * w.dot(k)).normalized()
    p = w.cross(k)
    tip = pbs[f'{s}Middle3'].tail - pbs[f'{s}Middle3'].head
    if tip.dot(p) < 0:   # the palm's side: where the ready stance curls its middle finger
        p = -p
    axis = k.cross(p)
    for f, angles_ in CURL.items():
        chain = [pbs[f'{s}{f}{i}'] for i in (1, 2, 3) if f'{s}{f}{i}' in pbs]
        for b in chain:
            b.rotation_quaternion = Quaternion()
        update()
        # Side by side first: each finger turned in the palm's plane off any spread it rests with.
        b = chain[0]
        d = (chain[1].head - b.head).normalized()
        flat = (d - w * d.dot(w)).normalized()
        h = b.head.copy()
        set_frame(b, Matrix.Translation(h) @ d.rotation_difference(flat).to_matrix().to_4x4() @ Matrix.Translation(-h) @ b.matrix)
        update()
        for b, deg in zip(chain, angles_):
            R = Matrix.Rotation(math.radians(deg), 4, axis)
            h = b.head.copy()
            set_frame(b, Matrix.Translation(h) @ R @ Matrix.Translation(-h) @ b.matrix)
            update()
    # The thumb across the outside of the curled fingers, its tip by the index and middle fingers'
    # middle joints (its own chain from rest, aimed there, the end bent a little to lie close).
    thumb = [pbs[f'{s}Thumb{i}'] for i in (1, 2, 3) if f'{s}Thumb{i}' in pbs]
    for b in thumb:
        b.rotation_quaternion = Quaternion()
    update()
    # (bone tails are not to be trusted in these rigs, the last of a chain least: heads only)
    aim = (pbs[f'{s}Index2'].head + pbs[f'{s}Index3'].head) / 2
    h = thumb[0].head.copy()

    def thumb_tip():   # the last joint on along the line of the two before it (the last bone's own axis lies)
        last, prev = thumb[-1], thumb[-2]
        return last.head + (last.head - prev.head) * 0.8
    tipv = thumb_tip() - h
    set_frame(thumb[0], Matrix.Translation(h) @ tipv.rotation_difference(aim - h).to_matrix().to_4x4() @ Matrix.Translation(-h) @ thumb[0].matrix)
    update()
    for b in thumb[1:]:
        hb = b.head.copy()
        dy = (b.head - thumb[thumb.index(b) - 1].head).normalized()
        ax = dy.cross(p).normalized()
        R = Matrix.Rotation(math.radians(15), 4, ax)
        if (R.to_3x3() @ dy).dot(p) < dy.dot(p):
            R = Matrix.Rotation(math.radians(-15), 4, ax)
        set_frame(b, Matrix.Translation(hb) @ R @ Matrix.Translation(-hb) @ b.matrix)
        update()
    gap = (thumb_tip() - aim).length * UNIT * 100
    out = {n: pbs[n].rotation_quaternion.copy() for n in FING[s]}
    print('THUMB tip %.1f cm from the fingers' % gap)
    curl = {f: math.degrees(k.angle(pbs[f'{s}{f}3'].matrix.to_3x3().col[1])) for f in CURL if f'{s}{f}3' in pbs}
    print('FIST', s, ' '.join('%s %.0f' % kv for kv in curl.items()))
    return out


FIST = {'Right': make_fist('Right')}


def seat_grip():
    """The grip through the fist: the socket moved square to its line until that line runs through
    the middle of the curled fingers (as made above, so every figure's sword sits in its hand alike)."""
    global rel
    put(READY)
    for n, q in FIST['Right'].items():
        pbs[n].rotation_quaternion = q
    update()
    Hp = pbs['RightHand'].matrix
    c = sum((pbs[f'Right{x}{i}'].head for x in CURL for i in (1, 2, 3) if f'Right{x}{i}' in pbs), Vector())
    c = Hp.inverted() @ (c / sum(1 for x in CURL for i in (1, 2, 3) if f'Right{x}{i}' in pbs))
    o, y = rel.translation, rel.to_3x3().col[1].normalized()
    q = o + y * (c - o).dot(y)
    shift = c - q
    B = arm.data.bones
    M = B['RightHand'].matrix_local @ Matrix.Translation(shift) @ rel
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm.data.edit_bones['SwordHand']
    length = eb.length
    eb.matrix = M
    eb.length = length
    bpy.ops.object.mode_set(mode='OBJECT')
    rel = arm.data.bones['RightHand'].matrix_local.inverted() @ arm.data.bones['SwordHand'].matrix_local
    print('SEAT the grip moved %.1f cm into the fist' % (shift.length * UNIT * 100))


seat_grip()
B_DRAW = timing['clips']['SwordDraw']
B_SHEATHE = timing['clips']['SwordSheathe']
OPEN = {n: IDLE[n][1].copy() for n in FING['Left']}

# The left hand closes round the scabbard as the right closes round the grip: the right fist,
# mirrored across the body. MIRROR[b] turns a right bone's frame, reflected, into its left twin's:
# each bone along the mirror of its twin, about its own length as its twin is at rest (the rig is
# not quite symmetric: a thumb's rest roll differs some 45 degrees side to side).
Mx = Matrix.Scale(-1, 4, (1, 0, 0))
Sx = Matrix.Scale(-1, 4, (1, 0, 0))
_B = arm.data.bones


def _mirror(b):
    D = (Mx @ _B[b].matrix_local).inverted() @ _B['Left' + b[5:]].matrix_local
    R = (Sx @ D).to_quaternion()
    return Sx @ Quaternion((R.w, 0, R.y, 0)).normalized().to_matrix().to_4x4()


MIRROR = {b: _mirror(b) for b in ['RightHand'] + FING['Right']}
put(READY)
for _n, _q in FIST['Right'].items():
    pbs[_n].rotation_quaternion = _q
update()
_PR = pbs['RightHand'].matrix.copy()
set_frame(pbs['LeftHand'], Mx @ _PR @ MIRROR['RightHand'])
update()
for b in FING['Right']:   # parents first: the armature lists them so
    L = pbs['Left' + b[5:]]
    set_frame(L, Matrix.Translation(L.head) @ (Mx @ pbs[b].matrix @ MIRROR[b]).to_3x3().normalized().to_4x4())
    L.location = (0, 0, 0)
    update()
_err = max((pbs['Left' + b[5:]].tail - pbs['Left' + b[5:]].head).normalized().angle(Mx.to_3x3() @ (pbs[b].tail - pbs[b].head)) for b in FING['Right'])
_err = math.degrees(_err)
# The fingers round the scabbard, and the mirrored grip in the left hand's frame (the socket's line
# through the fist, out of the thumb side).
HOLD = {'Left' + b[5:]: pbs['Left' + b[5:]].rotation_quaternion.copy() for b in FING['Right']}
REL_L = pbs['LeftHand'].matrix.inverted() @ (Mx @ (_PR @ rel) @ Mx)
# Seated as the right: the scabbard's line through the middle of the left fist's curled fingers (the
# rig is not quite symmetric, so the mirror alone leaves it a couple of centimetres off).
_c = sum((pbs[f'Left{x}{i}'].head for x in CURL for i in (1, 2, 3) if f'Left{x}{i}' in pbs), Vector())
_c = pbs['LeftHand'].matrix.inverted() @ (_c / sum(1 for x in CURL for i in (1, 2, 3) if f'Left{x}{i}' in pbs))
_o, _y = REL_L.translation, REL_L.to_3x3().col[1].normalized()
_shift = _c - (_o + _y * (_c - _o).dot(_y))
REL_L = Matrix.Translation(_shift) @ REL_L
print('SEAT the scabbard moved %.1f cm into the left fist' % (_shift.length * UNIT * 100))
print('MIRROR left fist from the right: every finger bone within %.1f degrees of its mirror' % _err)
FIST['Left'] = dict(HOLD)
# Where on the scabbard: just below the mouth's bronze fitting, at its top, the thumb toward the
# mouth (the fist turned end for end from the grip's, whose thumb is toward the blade).
HOLD_Y = (gear.GUARD_Y + gear.GUARD_H + 0.002 + 0.07) / UNIT
L_HOLD = Matrix.Translation((0, HOLD_Y, 0)) @ Matrix.Rotation(math.pi, 4, 'Z') @ REL_L.inverted()


def fingers(pose, s, q, w):
    if w > 0:
        for n in FING[s]:
            pose[n] = (pose[n][0], pose[n][1].slerp(q[n], w))


def frames_of(name):
    return [play(name, f) for f in range(length(name) + 1)]


# ── The scabbard ─────────────────────────────────────────────────────────────────────────────────
# Where the scabbard is presented from: each figure wears its own a little differently (one
# disciple's hangs forward of the hip, point to the front); the left hand first brings it to the line
# the players' hangs on, point down and back (world, the figure facing -Y), then turns it from there.
# The scabbard as it hangs on the male player, against his hips (their bone's own axes): its whole
# frame, not only its line, since a scabbard rolled about its length turns the hilt, and the hand on
# it, with it (the disciples' hang rolled by up to 180 degrees from his).
CANON = Matrix(((0.6143, 0.3162, 0.723), (-0.2941, -0.7585, 0.5816), (0.7322, -0.5699, -0.3729)))
put(IDLE)
_Mh = pbs['Hips'].matrix.to_3x3().normalized()
_own = _Mh.inverted() @ pbs['SwordHip'].matrix.to_3x3().normalized()
PRESENT = (CANON @ _own.inverted()).to_quaternion()
print('PRESENT the scabbard turned %.0f degrees to the common line' % math.degrees(PRESENT.angle))
# And where its hilt is presented: each figure's belt sits a little differently (the disciples' lower,
# or further round the hip), so the left hand brings the hilt to where the players' sits, from the
# hips (their bone's own axes), scaled by the figure's size (hips to head).
_bones = arm.data.bones
_H = _bones['Hips'].matrix_local.inverted()
_size = (_H @ _bones['Head'].head_local).length / 40.9
BELT_SHIFT = (Vector((7.0, 13.2, 17.7)) * _size - _H @ _bones['SwordHip'].head_local) if os.environ.get('MOCAP_BELT') else Vector()   # off: it did not help
print('BELT the hilt brought %.1f cm to the common belt' % (BELT_SHIFT.length * UNIT * 100))


def scabbard(state):
    """The left hand's work on the scabbard: brought to the common line by `w` (PRESENT), turned
    about the hilt (yaw about the hips' up, pitch about their side, degrees) and drawn back along its
    own line (armature units)."""
    yaw, pitch, back, w = state
    if abs(yaw) + abs(pitch) + abs(back) + abs(w) < 1e-6:
        return
    Mh = pbs['Hips'].matrix.to_3x3().normalized()
    P = Quaternion().slerp(PRESENT, w)
    P = (Mh.to_4x4() @ P.to_matrix().to_4x4() @ Mh.inverted().to_4x4()).to_quaternion()
    R = Quaternion(Mh.col[1], math.radians(yaw)) @ Quaternion(Mh.col[0], math.radians(pitch)) @ P
    M0 = pbs['SwordHip'].matrix.copy()
    o = M0.translation.copy()
    M = Matrix.Translation(o + Mh @ (BELT_SHIFT * w)) @ R.to_matrix().to_4x4() @ Matrix.Translation(-o) @ M0
    set_frame(pbs['SwordHip'], Matrix.Translation(M.to_3x3().col[1].normalized() * back) @ M)
    update()


def hip():
    return pbs['SwordHip'].matrix.copy()


# Which side of the scabbard the left hand closes round: degrees about its line from build.py's hold.
HOLD_TURN = [0]
# Which way its thumb points along the scabbard: to the mouth (1), or to the tip (0).
HOLD_UP = [1]


def l_hold():
    flip = Matrix.Rotation(math.pi, 4, 'Z') if HOLD_UP[0] else Matrix()
    return Matrix.Rotation(math.radians(HOLD_TURN[0]), 4, 'Y') @ Matrix.Translation((0, HOLD_Y, 0)) @ flip @ REL_L.inverted()


def lerp3(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def scale3(a, k):
    return tuple(x * k for x in a)


def try_plan(poses, frames, slide, state):
    """Worst right wrist, worst left wrist (strain) and how far either hand falls short, the
    scabbard as `state(f)` has it: frames is (those the right hand holds the hilt, those the left
    holds the scabbard)."""
    last_elbow.clear()
    rw = lw = short = 0.0
    right, left = frames
    W = arm.matrix_world.to_3x3().normalized()
    for f in sorted(set(right) | set(left)):
        put(poses[f])
        scabbard(state(f))
        if f in right:
            short = max(short, reach('Right', hand_on(hip() @ Matrix.Translation((0, -slide[f], 0)))))
            # The scabbard pointed up steeper than STEEP (the blade then drawn overhead) counts as strain.
            up = math.degrees(math.asin(max(-1.0, min(1.0, -(W @ hip().to_3x3().col[1]).normalized().z))))
            rw = max(rw, bend('Right')[0] + 1.5 * max(0.0, up - STEEP))
        if f in left:
            short = max(short, reach('Left', hip() @ l_hold()))
            lw = max(lw, bend('Left')[0])
    return rw, lw, short


def search(label, poses, frames, slide, use, coarse, fine, extra):
    """Of the settings `coarse` (then `fine(best)`), the one whose wrists are least strained over
    `frames` (with `extra(setting)` for how much the left hand has to do): `use(setting)` gives the
    scabbard's state by frame and sets the hold."""
    def run(c):
        r = (*try_plan(poses, frames, slide, use(c)), c)
        if os.environ.get('MOCAP_SEARCHLOG'):
            print('TRY', label, c, 'right %.0f left %.0f short %.1f' % (r[0], r[1], r[2] * UNIT * 100))
        return r

    def score(r):
        return r[0] + r[1] + 20 * r[2] + extra(r[3])

    tried = [run(c) for c in coarse]
    tried += [run(c) for c in fine(min(tried, key=score)[3])]
    tried.sort(key=score)
    for r in tried[:3]:
        print('AIM', label, r[3], 'right wrist %.0f, left %.0f, short %.1f cm' % (r[0], r[1], r[2] * UNIT * 100))
    best = tried[0]
    use(best[3])
    return best[3]


# The most the left hand turns the scabbard (degrees, each way) and draws it back (armature units):
# it holds the scabbard where it hangs, near enough; it does not wave it about.
TURN, BACK = int(os.environ.get('MOCAP_TURN', 40)), 50   # MOCAP_TURN: a figure whose scabbard needs more
# Up to this steep (degrees above level) the blade comes out across the body; steeper, it goes up
# over the head, which a sword worn at the hip does not.
MINBACK = int(os.environ.get('MOCAP_MINBACK', 0))   # how far the left hand must draw the scabbard back at least
STEEP = 55


def plan_scabbard(label, poses, slide, held_frames, pull_frames, profile):
    """How the left hand turns the scabbard: `hold` its turn while the right hand is on the hilt at
    the belt (and where the left hand takes it: which side, which way its thumb points), then `out`
    its turn and how far it is drawn back with the blade at the mouth. profile(hold, out) gives the
    state by frame."""
    if os.environ.get('MOCAP_PLAN'):   # a fixed plan, to look at one (hold yaw, pitch; out yaw, pitch, back; round; thumb up)
        v = [float(x) for x in os.environ['MOCAP_PLAN'].split(',')]
        HOLD_TURN[0], HOLD_UP[0] = v[5], int(v[6])
        return profile((v[0], v[1], 0, 1), (v[2], v[3], v[4], 1))

    def near(b, i, d, step):
        return range(b[i] - d, b[i] + d + 1, step)

    def use_hold(c):
        HOLD_TURN[0], HOLD_UP[0] = c[2], c[3]
        return profile((c[0], c[1], 0, 1), (c[0], c[1], 0, 1))
    hold = search(label + ' hold', poses, held_frames, slide, use_hold,
                  [(y, p, r, u) for y in range(-TURN, TURN + 1, 20) for p in range(-TURN, TURN + 1, 20) for r in range(-180, 180, 30) for u in (1, 0)],
                  lambda b: [(y, p, r, b[3]) for y in near(b, 0, 10, 5) if abs(y) <= TURN for p in near(b, 1, 10, 5) if abs(p) <= TURN
                             for r in near(b, 2, 20, 10)],
                  lambda c: 0.2 * (abs(c[0]) + abs(c[1])) + (0 if c[3] else 8))
    hold3, up = (hold[0], hold[1], 0, 1), hold[3]
    both = (sorted(set(held_frames[0]) | set(pull_frames[0])), sorted(set(held_frames[1]) | set(pull_frames[1])))

    def use_out(c):
        HOLD_TURN[0], HOLD_UP[0] = c[3], up
        return profile(hold3, (*c[:3], 1))
    out = search(label + ' out', poses, both, slide, use_out,
                 [(y, p, b, hold[2]) for y in range(-TURN, TURN + 1, 20) for p in range(-TURN, TURN + 1, 20) for b in range(MINBACK, BACK + 1, 10)],
                 lambda b: [(y, p, k, r) for y in near(b, 0, 10, 5) if abs(y) <= TURN for p in near(b, 1, 10, 5) if abs(p) <= TURN
                            for k in near(b, 2, 6, 3) if MINBACK <= k <= BACK for r in near(b, 3, 20, 10)],
                 lambda c: 0.2 * (abs(c[0]) + abs(c[1])) + 0.2 * c[2])
    # Then how the left hand takes the scabbard for that draw: all the way round it, either way up
    # (one hold for the clip), and the turn once more for that hold.
    def use_grip(c):
        HOLD_TURN[0], HOLD_UP[0] = c[0], c[1]
        return profile(hold3, (*out[:3], 1))
    grip = search(label + ' grip', poses, both, slide, use_grip,
                  [(r, u) for r in range(-180, 180, 30) for u in (1, 0)],
                  lambda b: [(r, b[1]) for r in near(b, 0, 20, 5)],
                  lambda c: 0.2 * (abs(out[0]) + abs(out[1])) + 0.2 * out[2] + (0 if c[1] else 8))
    up = grip[1]
    out = search(label + ' again', poses, both, slide, use_out, [(*out[:3], grip[0])],
                 lambda b: [(y, p, k, b[3]) for y in near(b, 0, 10, 5) if abs(y) <= TURN for p in near(b, 1, 10, 5) if abs(p) <= TURN
                            for k in near(b, 2, 6, 3) if MINBACK <= k <= BACK],
                 lambda c: 0.2 * (abs(c[0]) + abs(c[1])) + 0.2 * c[2])
    print('SCABBARD', label, 'hold', hold3, 'out', out[:3], 'left hand round', out[3], 'thumb to the', 'mouth' if up else 'tip')
    return profile(hold3, (*out[:3], 1))


# ── Baking ───────────────────────────────────────────────────────────────────────────────────────
def bake(name, poses, p):
    """Key clip `name` from `poses` and the plan `p`, per frame:
    lock       how much the right hand keeps to the hilt
    slide      how far along the scabbard's line it is (armature units)
    grip       how closed the right fingers are (toward the fist)
    straight   how straight the right wrist is kept where the hand is not on the hilt
    scab       the scabbard's state (turn and draw back), by frame (a function)
    left       (target frame, how far the arm goes to it), the left hand's place (a function)
    lstraight  how straight the left wrist is kept where the hand holds nothing
    lfingers   the left fingers' turns, by bone
    """
    baked = []
    worst = 0.0
    last_elbow.clear()
    for f, pose in enumerate(poses):
        pose = dict(pose)
        fingers(pose, 'Right', FIST['Right'], p['grip'][f])
        for n, q in p['lfingers'](f, pose).items():
            pose[n] = (pose[n][0], q)
        put(pose)
        straighten('Right', p['straight'][f])
        scabbard(p['scab'](f))
        lock = p['lock'][f]
        if lock > 0:
            # Coming onto the hilt and leaving it, the hand goes between its own place (the wrist in
            # line) and the hilt's, and the arm is bent to it there.
            want = hand_on(hip() @ Matrix.Translation((0, -p['slide'][f], 0)))
            hold_arm('Right', blendm(pbs['RightHand'].matrix.copy(), want, lock), min(1.0, 3 * lock))
            if lock < 1:
                straighten('Right', (1 - lock) * p['straight'][f])
        target, w = p['left'](f)
        hold_arm('Left', target, w)
        if DBG:
            print('DEBUG right', name, f, ' | '.join(DBG[-2:]))
            DBG.clear()
        if os.environ.get('MOCAP_DEBUG'):
            print('DEBUG left', name, f, 'off %.1f cm' % ((pbs['LeftHand'].matrix.translation - target.translation).length * UNIT * 100),
                  'to scabbard %.1f cm' % ((pbs['LeftHand'].matrix.translation - (hip() @ l_hold()).translation).length * UNIT * 100),
                  'ik %.2f' % w, 'index2 %.0f' % math.degrees(pbs['LeftIndex2'].rotation_quaternion.angle), 'hold index2 %.0f' % math.degrees(HOLD['LeftIndex2'].angle))
        straighten('Left', p['lstraight'][f])
        if p['lock'][f] >= 0.999:
            want = hip() @ Matrix.Translation((0, -p['slide'][f], 0))
            worst = max(worst, (pbs['SwordHand'].matrix.translation - want.translation).length * UNIT)
        baked.append({pb.name: (pb.location.copy(), pb.rotation_quaternion.copy()) for pb in pbs})
    # Keyed straight into the new clip's curves (keying the live pose would let the clip play over it).
    if name in bpy.data.actions:
        bpy.data.actions.remove(bpy.data.actions[name])
    act = bpy.data.actions.new(name)
    act.use_fake_user = True
    arm.animation_data.action = act
    for pb in pbs:
        paths = [('rotation_quaternion', 4, 1)] + ([('location', 3, 0)] if pb.name in ('Hips', 'SwordHip') else [])
        for prop, k, which in paths:
            for i in range(k):
                fc = act.fcurve_ensure_for_datablock(arm, f'pose.bones["{pb.name}"].{prop}', index=i)
                fc.keyframe_points.add(len(baked))
                for f, pose in enumerate(baked):
                    fc.keyframe_points[f].co = (f, pose[pb.name][which][i])
                    fc.keyframe_points[f].interpolation = 'LINEAR'
                fc.update()
    arm.animation_data.action = None
    print('BAKED', name, len(poses), 'frames; hand off the hilt while held, at worst', f'{worst * 100:.1f} cm')
    return baked


def wrists(name, baked, frames):
    """The worst bends, for the log: the right wrist over `frames` (where it holds the sword), the
    left over the whole clip, each as (strain, fold, tilt) and the frame."""
    r = l = (0.0, 0.0, 0.0, 0)
    tw = [0.0, 0.0]
    for f, pose in enumerate(baked):
        put(pose)
        if f in frames:
            r = max(r, (*bend('Right'), f))
        l = max(l, (*bend('Left'), f))
        tw = [max(tw[0], abs(twist('Right')), abs(roll('RightArm', 'RightForeArm'))) if f in frames else tw[0],
              max(tw[1], abs(twist('Left')), abs(roll('LeftArm', 'LeftForeArm')))]
    print('WRISTS', name, 'right %.0f (fold %+.0f tilt %+.0f, f%d), left %.0f (fold %+.0f tilt %+.0f, f%d)' % (*r, *l),
          'twist right %.0f left %.0f' % tuple(tw))


# What build.py's own draw does best, it keeps: while the hand is on the hilt and the blade travels
# its line, the chest and the sword arm lean toward build.py's pose (its body was turned for the
# pull), timed to the capture; the legs, the hips and everything before and after stay captured.
UPPER = ('Spine02', 'Spine01', 'Spine', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand')


def overlay(poses, ours, spans, weight):
    """Each pose's upper body toward clip `ours`, at the frame `spans` maps it to (pairs of
    (our frame, its frame), linear between), by `weight`."""
    own = frames_of(ours)
    out = []
    for f, p in enumerate(poses):
        w = weight[f]
        if w <= 0:
            out.append(p)
            continue
        (a0, b0), (a1, b1) = spans
        g = b0 + (b1 - b0) * min(1.0, max(0.0, (f - a0) / max(1, a1 - a0)))
        lo = int(math.floor(g))
        hi = min(lo + 1, len(own) - 1)
        q = mix(own[lo], own[hi], g - lo)
        p = dict(p)
        for n in UPPER:
            p[n] = (p[n][0], p[n][1].slerp(q[n][1], w))
        out.append(p)
    return out


def left_hand(anchors, ik):
    """The left hand's place by frame: `anchors` is [(frame, where)], where is 'idle', 'side' (both
    kept to the hips) or 'hold' (on the scabbard), eased from one to the next; `ik(f)` how far the
    arm goes there from the pose's own."""
    def where(kind):
        if kind == 'hold':
            return hip() @ l_hold()
        return pbs['Hips'].matrix @ (L_IDLE if kind == 'idle' else L_SIDE)

    def at(f):
        for (fa, a), (fb, b) in zip(anchors, anchors[1:]):
            if fa <= f <= fb:
                return blendm(where(a), where(b), smooth(fa, fb, f)), ik(f)
        return where(anchors[-1][1] if f > anchors[-1][0] else anchors[0][1]), ik(f)
    return at


def left_fingers(keys):
    """The left fingers by frame: `keys` is [(frame, which)], which is 'own' (the pose's), 'open'
    (the idle's), 'fist' or 'hold' (round the scabbard), eased from one to the next; going from
    holding to a fist (or the reverse) the hand opens a little between, letting go."""
    def get(kind, pose):
        if kind == 'own':
            return {n: pose[n][1] for n in FING['Left']}
        return {'open': OPEN, 'fist': FIST['Left'], 'hold': HOLD}[kind]

    def at(f, pose):
        for (fa, a), (fb, b) in zip(keys, keys[1:]):
            if fa <= f <= fb:
                t = smooth(fa, fb, f)
                A, B = get(a, pose), get(b, pose)
                out = {n: A[n].slerp(B[n], t) for n in FING['Left']}
                if {a, b} == {'hold', 'fist'}:
                    out = {n: out[n].slerp(OPEN[n], 0.5 * math.sin(math.pi * t)) for n in FING['Left']}
                return out
        return get(keys[-1][1] if f > keys[-1][0] else keys[0][1], pose)
    return at


# ── The draw ─────────────────────────────────────────────────────────────────────────────────────
d1, d2 = frames_of('MocapDraw1'), frames_of('MocapDraw2')
# The captured hand comes to the hilt at TOUCH: there it takes hold; two frames' beat, then the pull.
# Fixed, not measured per figure: one timing file serves every swordsman (the players and the
# disciples), so every one's draw keeps the same frames.
TOUCH, SEAT = 9, 21
touch = TOUCH
cut = min(len(d1) - 1, touch + 2)
# The capture turns its hips some 45 degrees into the guard as the blade comes out, which swings our
# scabbard (on the hips) off the line the hand pulls along: the body is held where its pull begins
# while the blade travels (PULL frames), and turns once the blade is clear.
PULL = 7
d2 = [mix(d2[0], d2[1], k / PULL) for k in range(PULL)] + d2[1:]
SEAM = 3
poses = d1[:cut + 1] + [mix(d2[f], d1[cut], 1 - smooth(-1, SEAM, f)) for f in range(len(d2))]
n = len(poses)
pull0 = cut + 1
clear = pull0 + PULL
poses = [mix(mix(p, IDLE, 1 - smooth(-1, 3, f)), READY, smooth(n - 7, n - 1, f)) for f, p in enumerate(poses)]
poses = overlay(poses, 'SwordDraw', ((touch, B_DRAW['grip']), (clear, B_DRAW['clear'])),
                [smooth(touch - 4, touch, f) * (1 - smooth(clear, clear + 5, f)) for f in range(n)])
# The left hand: up from the side to the scabbard as the right goes to the hilt; holds it through the
# pull and while it swings back to hang; lets go and hangs at the side, a fist.
grab, let_go = touch - 3, clear + 2
plan = dict(
    lock=[smooth(touch - 4, touch, f) * (1 - smooth(clear, clear + 4, f)) for f in range(n)],
    slide=[SLIDE * smooth(pull0, clear, f) for f in range(n)],
    grip=[smooth(touch - 3, touch, f) * (1 - smooth(n - 7, n - 1, f)) for f in range(n)],
    straight=[smooth(0, 3, f) * (1 - smooth(n - 7, n - 1, f)) for f in range(n)],
    left=left_hand([(1, 'idle'), (grab, 'hold'), (let_go, 'hold'), (let_go + 5, 'side')],
                   lambda f: smooth(0, 2, f) * (1 - smooth(n - 4, n - 1, f))),
    lfingers=left_fingers([(1, 'own'), (grab, 'hold'), (let_go, 'hold'), (let_go + 5, 'fist')]),
    lstraight=[smooth(0, 2, f) * (1 - smooth(grab - 2, grab, f)) + smooth(let_go, let_go + 2, f) * (1 - smooth(n - 4, n - 1, f))
               for f in range(n)],
)


def draw_profile(hold, out):
    # Turned to present the hilt as the left hand takes it; on round and drawn back as the blade
    # comes out; let go back to hang once it is clear.
    return lambda f: scale3(lerp3(hold, out, smooth(pull0, clear, f)), smooth(grab, touch, f) * (1 - smooth(clear, let_go + 3, f)))


plan['scab'] = plan_scabbard('draw', poses, plan['slide'], (range(touch, pull0 + 1), range(grab, pull0 + 1)),
                             (range(pull0, clear + 1), range(pull0, let_go + 1)), draw_profile)
baked = bake('SwordDraw', poses, plan)
wrists('draw', baked, [f for f in range(n) if plan['grip'][f] >= 0.999 and plan['straight'][f] >= 0.999])
timing['clips']['SwordDraw'] = dict(frames=n - 1, seconds=round((n - 1) / scene.render.fps, 4), grip=touch, clear=clear)

# ── The sheathe ──────────────────────────────────────────────────────────────────────────────────
sh = frames_of('MocapSheathe')
n = len(sh)
seat = SEAT
mouth = seat - 6
release = seat
poses = [mix(mix(p, READY, 1 - smooth(-1, 5, f)), IDLE, smooth(n - 5, n - 1, f)) for f, p in enumerate(sh)]
# build.py's sheathe brings the body round from its first frames, well before the point reaches the
# mouth: its whole run up to the seat is laid over the capture's last stretch.
poses = overlay(poses, 'SwordSheathe', ((mouth - 7, 1), (seat, B_SHEATHE['seat'])),
                [smooth(mouth - 9, mouth - 6, f) * (1 - smooth(seat + 2, seat + 7, f)) for f in range(n)])
# The left hand: a fist at the side until it takes the scabbard, before the point comes to the mouth;
# holds it while the blade goes home; lets go into the idle.
grab, let_go = mouth - 3, seat + 2
plan = dict(
    lock=[smooth(mouth - 5, mouth, f) * (1 - smooth(seat, seat + 3, f)) for f in range(n)],
    slide=[SLIDE * (1 - smooth(mouth, seat, f)) for f in range(n)],
    grip=[1 - smooth(release, release + 5, f) for f in range(n)],
    straight=[smooth(0, 5, f) * (1 - smooth(n - 5, n - 1, f)) for f in range(n)],
    left=left_hand([(0, 'side'), (grab - 5, 'side'), (grab, 'hold'), (let_go, 'hold'), (let_go + 5, 'idle')],
                   lambda f: smooth(0, 2, f) * (1 - smooth(n - 4, n - 1, f))),
    lfingers=left_fingers([(0, 'fist'), (grab - 5, 'fist'), (grab, 'hold'), (let_go, 'hold'), (let_go + 5, 'open'), (n - 5, 'own')]),
    lstraight=[smooth(0, 3, f) * (1 - smooth(grab - 2, grab, f)) + smooth(let_go, let_go + 2, f) * (1 - smooth(n - 4, n - 1, f))
               for f in range(n)],
)


def sheathe_profile(hold, out):
    # Taken and turned to meet the point as it comes to the mouth; round to hang as the blade goes
    # home, the hand on the hilt at the belt; let go.
    return lambda f: scale3(lerp3(out, hold, smooth(mouth, seat, f)), smooth(grab, mouth, f) * (1 - smooth(let_go, let_go + 3, f)))


plan['scab'] = plan_scabbard('sheathe', poses, plan['slide'], (range(seat - 1, seat + 1), [grab] + list(range(seat - 1, let_go + 1))),
                             (range(mouth, seat - 1), range(grab, seat - 1)), sheathe_profile)
baked = bake('SwordSheathe', poses, plan)
wrists('sheathe', baked, [f for f in range(n) if plan['grip'][f] >= 0.999 and plan['straight'][f] >= 0.999])
timing['clips']['SwordSheathe'] = dict(frames=n - 1, seconds=round((n - 1) / scene.render.fps, 4), release=release, seat=seat, mouth=mouth)

# The sword hand a fist in every clip that has the sword in it (build.py's own clips closed it as each
# figure's ready stance did, open on some): throughout, or from as it takes the hilt in those that
# draw it. Draw and sheathe, baked above, close it already.
def close_hand(side, name, start=None):
    act = bpy.data.actions[name]
    n = length(name)
    poses = [play(name, f) for f in range(n + 1)]
    arm.animation_data.action = act
    for b in FING[side]:
        path = f'pose.bones["{b}"].rotation_quaternion'
        for i in range(4):
            fc = act.fcurve_ensure_for_datablock(arm, path, index=i)
            fc.keyframe_points.clear()
            fc.keyframe_points.add(n + 1)
            for f in range(n + 1):
                w = 1.0 if start is None else smooth(start - 3, start, f)
                q = poses[f][b][1].slerp(FIST[side][b], w)
                fc.keyframe_points[f].co = (f, q[i])
                fc.keyframe_points[f].interpolation = 'LINEAR'
            fc.update()
    arm.animation_data.action = None


for name, clip in timing['clips'].items():
    if name in ('SwordDraw', 'SwordSheathe') or name not in bpy.data.actions:
        continue
    # The sword hand from as it takes the hilt; the free hand a fist too while the sword is out
    # (from as the blade clears, in the clips that draw it).
    close_hand('Right', name, clip.get('grip'))
    close_hand('Left', name, clip.get('clear'))
print('FISTS both hands closed in', len(timing['clips']) - 2, 'more clips')

for name in ('MocapDraw1', 'MocapDraw2', 'MocapSheathe'):
    bpy.data.actions.remove(bpy.data.actions[name])
for pb in pbs:
    pb.location = (0, 0, 0)
    pb.rotation_quaternion = (1, 0, 0, 0)
for o in meshes:
    o.hide_viewport = False
json.dump(timing, open(opt['timing'], 'w'), indent=2)
bpy.ops.export_scene.gltf(filepath=out_path, export_format='GLB', use_active_scene=True, export_animations=True, export_animation_mode='ACTIONS',
                          export_yup=True, export_force_sampling=True, export_def_bones=False, export_optimize_animation_size=True)
print('WROTE', out_path, os.path.getsize(out_path))
