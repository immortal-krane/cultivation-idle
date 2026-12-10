"""Loose sleeves that hang and trail: a sleeve bone along each forearm, the sleeve's loose cloth
weighted to it, and in every clip the bone turned round the arm so the cloth hangs beneath it
whichever way the forearm rolls (swinging there as a weight would, with the arm's own movement and,
walking or running, the air), and drawn back toward the elbow as the forearm comes level or rises,
so the cuff gathers behind the wrist and the hand is seen.

blender --background --python scripts/blender/motions/sleeves.py -- <figure.glb> <out.glb> [--gather 0.38] [--at-rest 0.18] [--narrow 0.45] [--narrow-up 0.3]

(The settings below, for a figure whose sleeves are cut otherwise: the female player's wide square
sleeves take less gathering and narrowing than bell sleeves before they crumple.)

Run last, on the finished figure (after the sword clips, scripts/blender/swordplay/build.py, and the
library's, retarget.py): it keys every clip the file has.

Why: the robes came from Meshy with the sleeves skinned to the forearm, the hand and partly the
thigh, so a raised arm lifted the whole sleeve like a flag, a rolled forearm turned the bell of the
sleeve to face the front like a plate, and the cuff hung over the hand as it took the sword.
"""
import bpy, sys, os, math
from mathutils import Vector, Quaternion, kdtree

args = sys.argv[sys.argv.index('--') + 1:]
src, out = args[0], args[1]
opt = {args[i][2:]: float(args[i + 1]) for i in range(2, len(args) - 1) if args[i].startswith('--')}

# How the cloth swings round the arm: how quickly a swing dies away (per second), the steps worked
# between two frames, and how far below the arm the swinging weight hangs (metres, 1.70 m figure).
DAMPING = 6.0
STEPS = 6
DROP = 0.22
# How much of the way the cloth turns to hang beneath the arm (1 all of it; the rest keeps the turn
# the forearm gives it).
FOLLOW = 0.85
# Drawn back toward the elbow as the forearm comes level or rises: slid back along the forearm by at
# most this much of the forearm's length (shortening it instead squashes the bell of the sleeve into
# a flat plate), and how quickly it gathers and falls (per second).
GATHER = opt.get('gather', 0.38)
# Always a little gathered, so even at rest the cuff stops short of the hand; and in the sword's
# clips (and the unarmed strikes) held right back, as a swordsman keeps his sleeves off his hands.
# The clips that start from rest or end in it ease between the two over their first or last frames.
AT_REST = opt.get('at-rest', 0.18)
WORKING = ('Sword', 'Attack', 'Slash', 'Heavy', 'Cast', 'Lift', 'Kneel')
FROM_REST = {'SwordDraw': 6, 'SwordDrawCut': 5, 'SwordMoon': 7, 'SwordMoonSlant': 7}
TO_REST = {'SwordSheathe': 9}
# And drawn in round the arm as it gathers, so the bell of the sleeve hugs the forearm instead of
# standing out round it like a dish (how much narrower when fully gathered).
NARROW = opt.get('narrow', 0.45)
# And more again with the forearm raised, when the cloth would fall down the arm to the elbow.
NARROW_UP = opt.get('narrow-up', 0.3)
GATHER_RATE = 12.0
# Walking and running, the air pushes the cloth back (metres per second squared, against gravity's 9.8).
WIND = {'Walk': 4.0, 'Run': 11.0, 'Stroll': 3.0, 'Swim': 3.0}
# The clips that loop: their first frame must follow their last, so they are run through twice.
LOOPS = ('Idle', 'Stand', 'Walk', 'Run', 'Swim', 'Tread', 'Talk', 'JumpAir', 'SwordReady', 'Wait', 'Stroll', 'Kneel')

bpy.ops.wm.read_factory_settings(use_empty=True)
# Read with each bone as the file has it, so what is not touched here (the sword sockets) goes out as it came in.
bpy.ops.import_scene.gltf(filepath=src, bone_heuristic='BLENDER')
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
body = max((o for o in bpy.data.objects if o.type == 'MESH' and o.find_armature() == arm), key=lambda o: len(o.data.vertices))
A = arm.matrix_world.copy()
Ai = A.inverted()
height = (A @ arm.data.bones['head_end'].head_local).z if 'head_end' in arm.data.bones else 1.7
k = height / 1.70
SIDES = ('Right', 'Left')
HAND_PARTS = ('Hand', 'Thumb', 'Index', 'Middle', 'Ring', 'Pinky')


def smooth(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


# ── The bones: from the elbow along the forearm, Z toward where the cloth hangs at rest ──────────
bpy.context.view_layer.objects.active = arm
arm.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
eb = arm.data.edit_bones
down = (Ai.to_3x3() @ Vector((0, 0, -1))).normalized()
for s in SIDES:
    name = f'{s}Sleeve'
    if name in eb:
        eb.remove(eb[name])
    elbow, wrist = eb[f'{s}ForeArm'].head.copy(), eb[f'{s}Hand'].head.copy()
    b = eb.new(name)
    b.head = elbow
    b.tail = wrist
    b.align_roll(down)
    b.parent = eb[f'{s}ForeArm']
    b.use_connect = False
    b.use_deform = True
bpy.ops.object.mode_set(mode='OBJECT')

# ── The weights ──────────────────────────────────────────────────────────────────────────────────
for s in SIDES:
    name = f'{s}Sleeve'
    if name in body.vertex_groups:
        body.vertex_groups.remove(body.vertex_groups[name])
    body.vertex_groups.new(name=name)
gi = {g.index: g.name for g in body.vertex_groups}
Mb = Ai @ body.matrix_world
moved = 0
# The skin, read from the base colour as the rig reads it: it keeps its own weights.
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'swordplay'))
from rig import skin_vertices  # noqa: E402
skin = skin_vertices(body) or set()
# The few points of a hand the colour misses (a crease, a nail) are skin if most of their
# neighbours are.
nbr = {}
for e in body.data.edges:
    i, j = e.vertices
    nbr.setdefault(i, []).append(j)
    nbr.setdefault(j, []).append(i)
skin |= {i for i, ns in nbr.items() if i not in skin and sum(j in skin for j in ns) * 2 > len(ns)}
# Cloth lying on the hand's skin (the cuff round the wrist) moves as that skin does, then as the
# forearm, and only a few centimetres off it as the sleeve does: else the wrist bent through the
# cuff as the hand turned, or the seam tore into spikes. Measured in space, not along the mesh's
# edges, so every layer over the cuff does alike.
SEAM = 0.04 * k
Mw = body.matrix_world   # in metres (the armature's own space is in centimetres)


def hand_skin(s):
    """Side `s`'s hand, its skin mostly on the hand and the fingers: a search tree of its points, and
    each one's weights."""
    hand = {g.index for g in body.vertex_groups if g.name.startswith(s) and g.name[len(s):].startswith(HAND_PARTS)}
    pts = [v for v in body.data.vertices if v.index in skin and sum(g.weight for g in v.groups if g.group in hand) >= 0.25]
    if not pts:
        return None, []
    kd = kdtree.KDTree(len(pts))
    for i, v in enumerate(pts):
        kd.insert(Mw @ v.co, i)
    kd.balance()
    # Cloth follows the hand, never a finger.
    to_hand = lambda n: f'{s}Hand' if n.startswith(s) and n[len(s):].startswith(HAND_PARTS) else n
    out = []
    for v in pts:
        w = {}
        for g in v.groups:
            if g.weight > 0:
                n = to_hand(gi[g.group])
                w[n] = w.get(n, 0.0) + g.weight
        out.append(w)
    return kd, out


def along(t):
    """How the cloth over an arm follows it, by how far along the forearm it lies (t: 0 at the
    elbow, 1 at the wrist; the upper arm below 0): the upper arm, the forearm and the sleeve bone."""
    up = 1.0 - smooth(-0.15, 0.2, t)
    sl = smooth(0.0, 0.35, t)
    return up, max(0.0, 1.0 - up - sl), sl


for s in SIDES:
    near_hand, hand_w = hand_skin(s)
    elbow = arm.data.bones[f'{s}ForeArm'].head_local
    wrist = arm.data.bones[f'{s}Hand'].head_local
    axis = wrist - elbow
    L = axis.length
    a = axis.normalized()
    for v in body.data.vertices:
        if v.index in skin:
            continue
        w = {gi[g.group]: g.weight for g in v.groups if g.weight > 0 and not gi[g.group].endswith('Sleeve')}
        tot = sum(w.values()) or 1.0
        arm_share = sum(x for n, x in w.items() if n.startswith(s) and ('Arm' in n or n[len(s):].startswith(HAND_PARTS))) / tot
        if arm_share < 0.3:
            continue
        p = Mb @ v.co
        t = (p - elbow).dot(a) / L
        # Every layer of a sleeve (the lining, the outer cloth, the hem past the wrist) follows the arm
        # by how far along it lies, not by how far out from it: weighted by their distance from the arm,
        # the outer cloth slid, turned and narrowed with the sleeve bone while the lining under it kept
        # to the forearm, and showed through it as holes. Blended in from the upper arm (where the
        # cloth keeps Meshy's weights), and only as far as the cloth follows the arm at all (the skirt
        # where the hands hang against it follows the legs).
        c = smooth(-0.45, -0.15, t) * smooth(0.6, 0.9, arm_share)
        if c <= 0.01:
            continue
        up, fore, sl = along(t)
        _, j, d = near_hand.find(Mw @ v.co) if near_hand else (None, None, 1e9)
        # Off the hand, the forearm takes the cuff before the sleeve does (the sleeve slides and
        # turns away from the wrist; going straight from the hand to it stretched the cuff thin).
        held = smooth(0.5 * SEAM, 2 * SEAM, d)
        fore += sl * (1 - held)
        sl *= held
        new = {}
        for n, x in w.items():
            # Not the wrist: as the hand turns to take the hilt, a hem weighted to it is dragged out flat.
            n = f'{s}ForeArm' if n == f'{s}Hand' else n
            new[n] = new.get(n, 0.0) + x / tot * (1 - c)
        for n, x in ((f'{s}Arm', up), (f'{s}ForeArm', fore), (f'{s}Sleeve', sl)):
            new[n] = new.get(n, 0.0) + x * c
        fade = smooth(0.0, SEAM, d)
        if fade < 1.0:
            under = hand_w[j]
            tot_u = sum(under.values()) or 1.0
            new = {n: x * fade for n, x in new.items()}
            for n, x in under.items():
                new[n] = new.get(n, 0.0) + x / tot_u * (1 - fade)
        # The game takes four bones a point at most: keep the four strongest, whole.
        new = dict(sorted(new.items(), key=lambda kv: -kv[1])[:4])
        tot_n = sum(new.values()) or 1.0
        new = {n: x / tot_n for n, x in new.items()}
        for g in list(v.groups):
            body.vertex_groups[gi[g.group]].remove([v.index])
        for n, x in new.items():
            if x > 0.002:
                body.vertex_groups[n].add([v.index], x, 'REPLACE')
        moved += 1
print('SLEEVE weights', moved)

# ── The swing, clip by clip ──────────────────────────────────────────────────────────────────────
scene = bpy.context.scene
arm.animation_data_create()
fps = scene.render.fps
dt = 1.0 / fps / STEPS
damp = math.exp(-DAMPING * dt)
back = Vector((0, 1, 0))   # the figure faces -Y: the air comes from ahead


def flat(v, a):
    """v with its part along a taken out."""
    return v - a * v.dot(a)


def frame(s):
    """The sleeve bone's root, the forearm's line and the way its Z points with no turn of its own, in the world."""
    pb = arm.pose.bones[f'{s}Sleeve']
    M0 = pb.matrix @ pb.matrix_basis.inverted()
    root = A @ M0.translation
    a = (A.to_3x3() @ M0.to_3x3().col[1]).normalized()
    z = (A.to_3x3() @ M0.to_3x3().col[2]).normalized()
    return root, a, z, M0


def working(base, f, f0, f1):
    """How far a clip holds the sleeves back for the hands' work, frame by frame."""
    if not base.startswith(WORKING):
        return 0.0
    if base in FROM_REST:
        return AT_REST + (GATHER - AT_REST) * smooth(f0, f0 + FROM_REST[base], f)
    if base in TO_REST:
        return AT_REST + (GATHER - AT_REST) * (1 - smooth(f1 - TO_REST[base], f1, f))
    return GATHER


def signed(u, v, a):
    return math.atan2(a.dot(u.cross(v)), u.dot(v))


def use(act):
    arm.animation_data.action = act
    if hasattr(arm.animation_data, 'action_slot') and act.slots:
        arm.animation_data.action_slot = act.slots[0]


def hang_turn(s):
    """How far the sleeve bone turns, as it stands now, for its cloth to hang straight down."""
    root, a, z, _ = frame(s)
    d = flat(Vector((0, 0, -1)), a)
    if d.length < 1e-3:
        return 0.0
    level = min(1.0, math.sqrt(max(0.0, 1 - a.z * a.z)) / 0.35)
    return signed(flat(z, a), d, a) * FOLLOW * level


# The cloth as it was modelled already hangs right with the arms at rest: measured from the first
# frame of Idle, each turn is the cloth's swing away from that, not a turn of the whole sleeve to
# re-hang it (which twisted the lower sleeve against the upper and tore the cloth between them).
idle = next((x for x in bpy.data.actions if x.name.split('.')[0] == 'Idle'), None)
rest_turn = {s: 0.0 for s in SIDES}
if idle:
    use(idle)
    scene.frame_set(int(round(idle.frame_range[0])))
    rest_turn = {s: hang_turn(s) for s in SIDES}
print('REST TURN', {s: round(math.degrees(x)) for s, x in rest_turn.items()})

for act in list(bpy.data.actions):
    arm.animation_data.action = act
    if hasattr(arm.animation_data, 'action_slot') and act.slots:
        arm.animation_data.action_slot = act.slots[0]
    base = act.name.split('.')[0]
    for pb in arm.pose.bones:
        if pb.name.endswith('Sleeve'):
            pb.rotation_mode = 'QUATERNION'
            pb.rotation_quaternion = (1, 0, 0, 0)
            pb.scale = (1, 1, 1)
            pb.location = (0, 0, 0)
    f0, f1 = (int(round(x)) for x in act.frame_range)
    span = list(range(f0, f1 + 1))
    loop = base in LOOPS
    acc = Vector((0, 0, -9.8)) + back * WIND.get(base, 0.0)
    drop = DROP * k
    track = {}
    for f in span:
        scene.frame_set(f)
        track[f] = {s: frame(s)[:3] for s in SIDES}
    # A weight hanging from the forearm's middle, free to swing round it: start it hanging, then run
    # the clip (twice for a loop, keeping the second pass).
    state, gathered = {}, {}
    for s in SIDES:
        root, a, z = track[f0][s]
        hang = flat(acc, a)
        hang = hang.normalized() if hang.length > 1e-3 else z
        p = root + hang * drop
        state[s] = [p.copy(), p.copy()]
        gathered[s] = 0.0
    passes = [f0] * int(fps * 1.0) + span * (2 if loop else 1)
    result = {}
    prev = f0
    for i, f in enumerate(passes):
        last = i >= len(passes) - len(span)
        for s in SIDES:
            r0, a0, _ = track[prev][s]
            r1, a1, z1 = track[f][s]
            p, pp = state[s]
            for j in range(STEPS):
                u = (j + 1) / STEPS
                root = r0.lerp(r1, u)
                a = a0.lerp(a1, u).normalized()
                v = (p - pp) * damp
                pp = p
                p = p + v + acc * dt * dt
                # Held at its distance from the arm, round it (not along it).
                d = flat(p - root, a)
                d = d.normalized() if d.length > 1e-6 else flat(z1, a).normalized()
                p = root + d * drop
            state[s] = [p, pp]
            want = max(AT_REST, GATHER * smooth(-0.75, 0.15, a1.z), working(base, f, f0, f1))
            gathered[s] += (want - gathered[s]) * (1 - math.exp(-GATHER_RATE / fps))
            if last:
                d = flat(p - r1, a1)
                # How much there is to hang by: none with the forearm straight up or down.
                level = min(1.0, math.sqrt(max(0.0, 1 - a1.z * a1.z)) / 0.35)
                result[(s, f)] = (signed(flat(z1, a1), d, a1) * FOLLOW * level - rest_turn[s], gathered[s], smooth(0.2, 0.8, a1.z))
        prev = f
    for f in span:
        scene.frame_set(f)
        for s in SIDES:
            pb = arm.pose.bones[f'{s}Sleeve']
            turn, g, up = result[(s, f)]
            # Turned about its own length (the forearm), and shortened toward the elbow.
            pb.rotation_quaternion = Quaternion((0, 1, 0), turn)
            n = 1.0 - NARROW * g / GATHER - NARROW_UP * up
            pb.scale = (n, 1.0, n)
            pb.location = (0.0, -g * pb.bone.length, 0.0)
            pb.keyframe_insert('rotation_quaternion', frame=f)
            pb.keyframe_insert('scale', frame=f)
            pb.keyframe_insert('location', frame=f)
    print('SWUNG', act.name, f0, f1, 'loop' if loop else '')

arm.animation_data.action = None
for pb in arm.pose.bones:
    pb.location = (0, 0, 0)
    pb.rotation_quaternion = (1, 0, 0, 0)
    pb.scale = (1, 1, 1)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_active_scene=True, export_animations=True, export_animation_mode='ACTIONS',
                          export_yup=True, export_force_sampling=True, export_def_bones=False, export_optimize_animation_size=True)
print('WROTE', out, os.path.getsize(out))
