"""Readies a Meshy-rigged figure (the players, the disciples) to carry the separate jian.

- Finds where its sword hangs now (the old cut-out Jian of the players, or the sword moulded into a
  townsperson's mesh) and takes that as the belt's place for the new scabbard: each figure keeps its
  own look.
- Removes the old sword parts (the Jian, JianInHand and Scabbard meshes, or the moulded islands).
- Adds finger bones to both hands, a thumb of two and the four fingers as one chain of three, and
  weights the hand's mesh to them, so a hand can visibly close round a grip.
- Adds two socket bones that deform nothing: SwordHand in the right palm and SwordHip at the belt.
  Their frame is the sword's (gear.py), so the game puts the sword's frame on one or the other.
"""
import bpy, bmesh, math
from collections import defaultdict
from mathutils import Vector, Matrix

SIDES = ('Right', 'Left')


def load(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=path)
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    for pb in arm.pose.bones:
        pb.custom_shape = None
    arm.data.pose_position = 'REST'
    bpy.context.view_layer.update()
    return arm, bpy.data.objects['char1']


def frame(origin, y, x_hint):
    """A right-handed frame at `origin` with Y along `y` and X as near `x_hint` as it can be."""
    Y = y.normalized()
    X = (x_hint - Y * x_hint.dot(Y)).normalized()
    Z = X.cross(Y)
    M = Matrix((X, Y, Z)).transposed().to_4x4()
    M.translation = origin
    return M


def widest(points, origin, Y):
    t = Y.orthogonal().normalized(); u = Y.cross(t)
    best = None
    for k in range(36):
        a = k * math.pi / 36
        d = (t * math.cos(a) + u * math.sin(a)).normalized()
        s = max((p - origin).dot(d) for p in points) - min((p - origin).dot(d) for p in points)
        if best is None or s > best[0]:
            best = (s, d)
    return best[1]


def old_hip_frame(arm):
    """The players: the frame of the old Jian at the hip, from its grip and its farthest steel point."""
    o = bpy.data.objects['Jian']
    W = arm.matrix_world  # its mesh is in the armature's space, its own transform the identity
    me = o.data
    mats = [m.name.split('.')[0] for m in me.materials]
    by = defaultdict(list)
    for p in me.polygons:
        for i in p.vertices:
            by[mats[p.material_index]].append(W @ me.vertices[i].co)
    grip = by['Grip']
    G = sum(grip, Vector()) / len(grip)
    tip = max(by['Steel'], key=lambda p: (p - G).length)
    Y = (tip - G).normalized()
    X = widest(by['Steel'], G, Y)
    return frame(G, Y, X)


# The draw, as moves.py makes it (kept in step by hand): how far the sword travels out before its
# point clears the mouth, and how far the left hand may draw the scabbard back meanwhile.
PULL = 0.80
SLIDES = (0.12, 0.24, 0.36, 0.48)


def straightest(sh, Lu, Lf, H):
    """The least the wrist can bend with the hand at H (its frame; Y toward the fingers), the elbow
    anywhere round the line from the shoulder `sh`: the forearm keeps a fixed angle to that line."""
    w = H.translation
    D = (w - sh).length
    if D > Lu + Lf:
        return 180.0
    cb = max(-1.0, min(1.0, (D * D + Lf * Lf - Lu * Lu) / (2 * D * Lf)))
    return math.degrees(max(0.0, (w - sh).angle(H.to_3x3().col[1]) - math.acos(cb)))


def roll_for_reach(arm, hip, sock):
    """The sword's turn about its own length in the scabbard, so that the right hand, closing on the
    hilt as its grip holds a sword (SwordHand, `sock`), lies along the forearm both on the hilt and
    all along the draw, instead of folding back against it. The old sword hung with its edges one way
    or another as Meshy happened to make it; the grip puts the edge toward the knuckles, so that turn
    alone decided which way the hand pointed at the hilt (folded back 120 degrees and more). Each turn
    is tried against the lines the draw could take (up and across the chest, the scabbard drawn back
    some way), keeping its best; moves.best_aim then chooses the line itself."""
    A = arm.matrix_world
    B = arm.data.bones
    hand = A @ B['RightHand'].matrix_local
    sh = A @ B['RightArm'].head_local
    Lu = (A @ B['RightForeArm'].head_local - sh).length
    Lf = (A @ B['RightHand'].head_local - A @ B['RightForeArm'].head_local).length
    h = ((A @ B['head_end'].head_local).z if 'head_end' in B else 1.7) / 1.7
    from_sock = sock.inverted() @ hand
    o = hip.translation
    tried = []
    for k in range(36):
        a = math.radians(k * 10)
        S0 = hip @ Matrix.Rotation(a, 4, 'Y')
        grip = straightest(sh, Lu, Lf, S0 @ from_sock)
        pull = 180.0
        for yaw_deg in range(180, 270, 15):
            for up_deg in range(15, 76, 10):
                yaw, up = math.radians(yaw_deg), math.radians(up_deg)
                d = Vector((math.cos(yaw) * math.cos(up), math.sin(yaw) * math.cos(up), math.sin(up)))
                q = (-(S0.to_3x3().col[1])).rotation_difference(d)
                Sa = Matrix.Translation(o) @ q.to_matrix().to_4x4() @ Matrix.Translation(-o) @ S0
                for slide in SLIDES:
                    worst = 0.0
                    for i in range(9):
                        t = PULL * h * i / 8
                        S = Matrix.Translation(Sa.to_3x3().col[1] * slide * h * i / 8) @ Sa @ Matrix.Translation((0, -t, 0))
                        worst = max(worst, straightest(sh, Lu, Lf, S @ from_sock))
                    pull = min(pull, worst)
        # The worst of the two first; between near equals, the one straighter at the hilt as well.
        tried.append((max(grip, pull) + 0.25 * (grip + pull), grip, pull, a))
    best = min(tried)
    print('ROLL sword in the scabbard %.0f deg: wrist at the hilt %.0f, along the draw %.0f (unturned: %.0f, %.0f)' % (
        math.degrees(best[3]), best[1], best[2], tried[0][1], tried[0][2]))
    return hip @ Matrix.Rotation(best[3], 4, 'Y')


def islands(o, only_hips=True):
    me = o.data
    gname = {g.index: g.name for g in o.vertex_groups}
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    parent = list(range(len(bm.verts)))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]; x = parent[x]
        return x
    key = {}
    for v in bm.verts:
        k = tuple(round(c, 5) for c in v.co)
        if k in key:
            parent[find(v.index)] = find(key[k])
        else:
            key[k] = v.index
    for e in bm.edges:
        a, b = e.verts; parent[find(a.index)] = find(b.index)
    groups = defaultdict(list)
    for v in bm.verts:
        groups[find(v.index)].append(v.index)
    bm.free()
    out = []
    for vs in groups.values():
        if len(vs) < 20:
            continue
        if only_hips and not all(all(gname[g.group] == 'Hips' for g in me.vertices[i].groups if g.weight > 0.01) for i in vs):
            continue
        out.append(vs)
    out.sort(key=len, reverse=True)
    return out


def moulded_sword(body, side_x):
    """A townsperson's sword moulded into the mesh: the long thin Hips-only islands on the `side_x`
    side. Returns (vertex indices, frame at the grip) or (None, None)."""
    W = body.matrix_world
    me = body.data
    found = []
    gname = {g.index: g.name for g in body.vertex_groups}
    for vs in islands(body, only_hips=False):
        if len(vs) > 3000:
            continue
        # Hung from the belt: weighted to the hips and that side's thigh, nothing else much.
        w = defaultdict(float)
        for i in vs:
            for g in me.vertices[i].groups:
                w[gname[g.group]] += g.weight
        belt = w['Hips'] + w['LeftUpLeg' if side_x > 0 else 'RightUpLeg']
        # 0.6, not 0.7: a sword hung high on the belt takes some of the lower spine too (the 2026-12-07
        # player-male's took 69% hips and thigh, 14% spine).
        if belt < 0.6 * sum(w.values()):
            continue
        pts = [W @ me.vertices[i].co for i in vs]
        c = sum(pts, Vector()) / len(pts)
        if c.x * side_x < 0.10:
            continue
        lo = Vector([min(p[i] for p in pts) for i in range(3)])
        hi = Vector([max(p[i] for p in pts) for i in range(3)])
        found.append((vs, pts, c, (hi - lo).length))
    if not found:
        return None, None
    # The scabbard: the longest piece. Its top end (higher) is the mouth; the hilt goes on past it.
    vs0, pts0, c0, _ = max(found, key=lambda f: f[3])
    far = max(pts0, key=lambda p: (p - c0).length)
    a = far; b = max(pts0, key=lambda p: (p - a).length)
    top, bottom = (a, b) if a.z > b.z else (b, a)
    Y = (bottom - top).normalized()          # toward the tip
    # Every piece lying along that line (the hilt, guard, fittings) goes with it.
    take = []
    for vs, pts, c, size in found:
        d = c - top
        off = (d - Y * d.dot(Y)).length
        # Above the mouth a hilt may lean off the line (the 2026-12-07 discipleMale's by 5 cm); below
        # it, the sash and its knot lie close by, so the line is kept tight there.
        if (off < 0.04 and -0.3 < d.dot(Y) < 1.0) or (off < 0.08 and -0.3 < d.dot(Y) < 0):
            take += vs
    # The hilt is whatever lies above the mouth; the grip's middle is the middle of that.
    every = [W @ me.vertices[i].co for i in take]
    above = [p for p in every if (p - top).dot(Y) < -0.01]
    hilt_end = min(every, key=lambda p: (p - top).dot(Y))
    G = (top + hilt_end) / 2 if above else top - Y * 0.08
    X = widest(pts0, c0, Y)
    return take, frame(G, Y, X)


def remove_vertices(body, indices):
    me = body.data
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.verts[i] for i in set(indices)], context='VERTS')
    bm.to_mesh(me); bm.free()


def skin_vertices(body):
    """The points of the body painted as skin, read from its base colour: skin is bright and warm (red
    well above blue, a little above green); the robes are white, green or black, and gold trim is
    warm but dark. Where two parts meet at a point, the point is skin if most of its corners are."""
    me = body.data
    img = None
    for m in me.materials:
        if m and m.node_tree:
            img = next((n.image for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image), None)
            if img:
                break
    if img is None or not me.uv_layers:
        return None
    W, H = img.size
    px = img.pixels[:]
    uv = me.uv_layers.active.data
    votes = defaultdict(lambda: [0, 0])
    for li, loop in enumerate(me.loops):
        u, v = uv[li].uv
        x = min(W - 1, max(0, int((u % 1.0) * W)))
        y = min(H - 1, max(0, int((v % 1.0) * H)))
        k = (y * W + x) * 4
        r, g, b = px[k], px[k + 1], px[k + 2]
        is_skin = r > 0.55 and 0.1 < r - b < 0.4 and r - g > 0.06 and g - b > 0.02
        votes[loop.vertex_index][0 if is_skin else 1] += 1
    return {i for i, (s, c) in votes.items() if s > c}


def hand_layout(arm, body, side, force_sign=None):
    """The hand in its bone's frame (centimetres): where the knuckles are, which side the palm and
    thumb are, and the finger and thumb points."""
    hb = arm.data.bones[side + 'Hand']
    H = arm.matrix_world @ hb.matrix_local
    Hi = H.inverted()
    W = body.matrix_world
    gi = body.vertex_groups[side + 'Hand'].index
    pts = {}
    for v in body.data.vertices:
        w = sum(g.weight for g in v.groups if g.group == gi)
        if w > 0.05:
            pts[v.index] = (Hi @ (W @ v.co), w)
    ys = [p.y for p, _ in pts.values()]
    ymax = max(ys)
    knuckle = 0.72 * ymax
    fing = [p for p, _ in pts.values() if p.y > knuckle + 0.06 * ymax]
    fx = sum(p.x for p in fing) / len(fing)
    fz = sum(p.z for p in fing) / len(fing)
    palm = [p for p, _ in pts.values() if 0.3 * ymax < p.y < knuckle]
    lo = min(p.x for p in palm) - fx
    hi = max(p.x for p in palm) - fx
    thumb_sign = -1 if -lo > hi else 1           # the side the thumb sticks out (and the palm faces)
    confidence = abs(-lo - hi)
    if force_sign is not None:
        thumb_sign = force_sign
    half = min(abs(min(p.x for p in fing) - fx), abs(max(p.x for p in fing) - fx)) + 0.3
    # The thumb: past the palm on that side, and near the hand (not a sleeve weighted to it).
    thumb = [p for p, _ in pts.values() if p.y < knuckle + 0.02 * ymax and (p.x - fx) * thumb_sign > half + 0.6
             and Vector((p.x - fx, p.y - 0.5 * knuckle, p.z - fz)).length < 0.75 * ymax]
    if len(thumb) < 5:
        thumb = [p for p, _ in pts.values() if p.y < knuckle and (p.x - fx) * thumb_sign > half] or palm
    tz = sum(p.z for p in thumb) / len(thumb)
    ttip = max(thumb, key=lambda p: (p.x - fx) * thumb_sign * 0.6 + p.y)
    return dict(H=H, ymax=ymax, knuckle=knuckle, fx=fx, fz=fz, sign=thumb_sign, half=half, tz=tz, ttip=ttip, pts=pts, thumb=thumb, confidence=confidence)


def smooth(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)


FINGERS = ('Index', 'Middle', 'Ring', 'Pinky')


def finger_bands(L):
    """The four fingers across the hand's width (its Z, in cm): each finger's middle across the
    hand, its middle through its thickness, and how far its tip reaches. Found by sorting the
    points past the knuckles into four groups across the width, the index on the thumb's side."""
    kn, ymax = L['knuckle'], L['ymax']
    pts = [p for p, _ in L['pts'].values() if p.y > kn + 0.05 * ymax]
    zs = sorted(p.z for p in pts)
    centres = [zs[int(len(zs) * q)] for q in (0.12, 0.37, 0.63, 0.88)]
    for _ in range(12):
        groups = [[] for _ in centres]
        for p in pts:
            groups[min(range(4), key=lambda k: abs(p.z - centres[k]))].append(p)
        centres = [sum(q.z for q in g) / len(g) if g else c for g, c in zip(groups, centres)]
    bands = [dict(z=c, x=sum(q.x for q in g) / len(g), tip=max(q.y for q in g)) for c, g in zip(centres, groups)]
    # The index finger is the one nearest the thumb.
    bands.sort(key=lambda f: abs(f['z'] - L['tz']))
    spacing = max(0.6, (max(centres) - min(centres)) / 3)
    return dict(zip(FINGERS, bands)), spacing


def add_hand_bones(arm, body, side, L):
    """A thumb of two bones and each finger of three under the hand, weighted. Their local Z is
    the hand's width axis, so a finger curls by a turn about its Z."""
    A = arm.matrix_world
    Ai = A.inverted()
    H = L['H']
    s, ymax, kn, fx = L['sign'], L['ymax'], L['knuckle'], L['fx']
    to_arm = lambda p: Ai @ (H @ p)
    zaxis = (Ai.to_3x3() @ H.to_3x3() @ Vector((0, 0, 1))).normalized()
    bands, spacing = finger_bands(L)
    L['bands'] = bands
    y1 = kn + 0.035 * ymax
    joints = {}
    for f, band in bands.items():
        tip = max(band['tip'], y1 + 0.15 * ymax)
        n = tip - y1
        ys = (y1, y1 + 0.45 * n, y1 + 0.75 * n, tip)
        joints[f] = ys
    L['joints'] = joints
    t0 = Vector((fx + s * (L['half'] + 0.4), 0.28 * ymax, L['tz']))
    tt = L['ttip']
    tm = t0.lerp(tt, 0.5)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm.data.edit_bones
    hand = eb[side + 'Hand']
    chain = []
    for f, band in bands.items():
        ys = joints[f]
        for k in range(3):
            chain.append((f'{side}{f}{k + 1}', (band['x'], ys[k], band['z']), (band['x'], ys[k + 1], band['z'])))
    chain += [(f'{side}Thumb1', tuple(t0), tuple(tm)), (f'{side}Thumb2', tuple(tm), tuple(tt))]
    made = {}
    for name, h, t in chain:
        b = eb.new(name)
        b.head = to_arm(Vector(h)); b.tail = to_arm(Vector(t))
        b.align_roll(zaxis)
        b.use_deform = True
        made[name] = b
    for f in FINGERS:
        made[f'{side}{f}1'].parent = hand
        for k in (2, 3):
            made[f'{side}{f}{k}'].parent = made[f'{side}{f}{k - 1}']
            made[f'{side}{f}{k}'].use_connect = True
    made[f'{side}Thumb1'].parent = hand
    made[f'{side}Thumb2'].parent = made[f'{side}Thumb1']; made[f'{side}Thumb2'].use_connect = True
    bpy.ops.object.mode_set(mode='OBJECT')

    # Weights: what was the hand's is shared out among the fingers (by where each point lies across
    # the hand) and along each finger (by how far out it is), and the thumb.
    groups = {n: body.vertex_groups.new(name=n) for n, _, _ in chain}
    hg = body.vertex_groups[side + 'Hand']
    sigma = spacing * 0.42
    # The hand's skin is the hand's alone. Meshy left the heel of the hand and the thumb's root partly
    # on the forearm (up to three quarters), and a hand hanging at the thigh partly on the leg, so a
    # turned wrist or a closed thumb tore a thumb point from its neighbour into a long spike. Skin
    # past the wrist (by its colour, skin_vertices) gives all its weight to the hand, shared out
    # below; at the wrist itself it blends into the forearm. (Cloth has already left the hand.)
    gname = {g.index: g.name for g in body.vertex_groups}
    me = body.data
    painted = L.get('skin')
    taken = 0
    for i, (p, w) in list(L['pts'].items()):
        if painted is not None:
            is_skin = i in painted
        else:
            is_skin = math.hypot(p.x - fx, p.z - L['fz']) < 0.5 * ymax
        skin = smooth(0.0, 0.15 * ymax, p.y) if is_skin else 0.0
        if skin <= 0.0:
            continue
        moved = 0.0
        for g in list(me.vertices[i].groups):
            n = gname[g.group]
            if n == side + 'Hand' or g.weight <= 0.0:
                continue
            m = g.weight * skin
            moved += m
            if g.weight - m > 1e-3:
                body.vertex_groups[n].add([i], g.weight - m, 'REPLACE')
            else:
                body.vertex_groups[n].remove([i])
        if moved > 0.0:
            L['pts'][i] = (p, w + moved)
            hg.add([i], w + moved, 'REPLACE')
            taken += 1
    print('SKIN', side, taken)
    for i, (p, w) in L['pts'].items():
        thumbish = smooth(L['half'] - 0.2, L['half'] + 0.9, (p.x - fx) * s) * (1 - smooth(kn - 0.02 * ymax, kn + 0.04 * ymax, p.y))
        thumbish *= smooth(0.18 * ymax, 0.32 * ymax, p.y)
        near = {f: math.exp(-((p.z - band['z']) / sigma) ** 2) for f, band in bands.items()}
        tot_near = sum(near.values()) or 1.0
        out = smooth(kn - 0.02 * ymax, kn + 0.05 * ymax, p.y) * (1 - thumbish)
        share = {side + 'Hand': (1 - out) * (1 - thumbish)}
        for f, band in bands.items():
            ys = joints[f]
            f2 = smooth(ys[1] - 0.025 * ymax, ys[1] + 0.015 * ymax, p.y)
            f3 = smooth(ys[2] - 0.025 * ymax, ys[2] + 0.015 * ymax, p.y)
            k = out * near[f] / tot_near
            share[f'{side}{f}1'] = k * (1 - f2)
            share[f'{side}{f}2'] = k * f2 * (1 - f3)
            share[f'{side}{f}3'] = k * f2 * f3
        along = smooth(0.0, 1.0, (p - t0).dot((tt - t0).normalized()) / max(1e-6, (tm - t0).length))
        share[f'{side}Thumb1'] = thumbish * (1 - along)
        share[f'{side}Thumb2'] = thumbish * along
        tot = sum(share.values())
        for n, v in share.items():
            g = hg if n == side + 'Hand' else groups[n]
            if v / tot > 1e-3:
                g.add([i], w * v / tot, 'REPLACE')
            elif n == side + 'Hand':
                g.remove([i])


def hand_socket(arm, L):
    """SwordHand: across the right palm, resting against it, just behind the knuckle row so the
    fingers wrap from their roots; the blade out past the thumb (toward the index finger)."""
    H = L['H']
    s, ymax, kn, fz = L['sign'], L['ymax'], L['knuckle'], L['fz']
    # The palm's face on the palm side, under the knuckle row.
    # Measured on the fingers' roots just past the knuckles: further back, the thumb's base sticks
    # out on the same side and would push the handle off the palm.
    row = [p for p, _ in L['pts'].values() if kn < p.y < kn + 0.06 * ymax and abs(p.z - fz) < 0.2 * ymax]
    xs = sorted(p.x * s for p in row)
    palm_x = xs[int(len(xs) * 0.9)] * s
    # The grip's radius, in the hand's centimetres (the hand bone carries the armature's 0.01 scale).
    r = GRIP_RADIUS * 100
    c = Vector((palm_x + s * (r + 0.15), kn + 0.01 * ymax, fz))
    blade = Vector((0, 0, 1 if L['tz'] > L['fz'] else -1))
    # The handle runs diagonally across the palm, from the index finger's root to the heel of the
    # hand: so the blade can carry on along the forearm in a thrust with the wrist inside its limits.
    blade = (blade + Vector((0, 0.8, 0))).normalized()
    edge = Vector((0, 1, 0))
    local = frame(c, blade, edge)
    Hn = H.normalized()
    M = Hn @ local
    M.translation = H @ c
    return M


# The jian's grip (gear.py: about 1.35 by 1.1 cm across its cord) and the scabbard's waist below the
# mouth, where the left hand holds it, in metres.
GRIP_RADIUS = 0.0125
GUARD_FROM_MIDDLE = 0.064
SCABBARD_RADIUS = 0.019
# Half a finger's thickness, roughly, so a finger's middle line sits this far outside the surface.
FINGER_HALF = 0.0075


def fit_grip(arm, side, socket, radius):
    """Each finger's curl and the thumb's turn that close that hand round a round handle of
    `radius` lying along the socket's Y: every finger's joints and tip as near the handle's surface
    as they can be, none inside it; the thumb over the fingers, short of the guard. Measured on the
    figure's own posed hand, so a long or a short hand fits its own way. Returns
    {bone: (axis, angle)} for a full grip; less of a grip is less of each angle."""
    from mathutils import Quaternion
    pb = arm.pose.bones
    A = arm.matrix_world
    for b in pb:
        b.rotation_mode = 'QUATERNION'
        b.rotation_quaternion = (1, 0, 0, 0)
        b.location = (0, 0, 0)
    arm.data.pose_position = 'POSE'
    bpy.context.view_layer.update()
    S = A @ pb[socket].matrix
    origin = S.translation
    axis = S.to_3x3().col[1].normalized()

    def off(p):
        d = p - origin
        return (d - axis * d.dot(axis)).length, d.dot(axis) / max(1e-9, A.to_scale()[0] * 0 + 1)

    sg = 1
    out = {}
    want = radius + FINGER_HALF
    sign = None
    for f in FINGERS:
        names = [f'{side}{f}{k}' for k in (1, 2, 3)]
        best = None
        for sgn in ((1, -1) if sign is None else (sign,)):
            for i in range(0, 46):
                c = i * 0.05
                angles = (c, c * 1.1, c * 0.85)
                for n, a in zip(names, angles):
                    pb[n].rotation_quaternion = Quaternion((0, 0, 1), sgn * a)
                bpy.context.view_layer.update()
                pts = [(A @ pb[names[1]].matrix).translation, (A @ pb[names[2]].matrix).translation, A @ pb[names[2]].tail]
                err = 0.0
                for p in pts:
                    d, _ = off(p)
                    err += (d - want) ** 2 + (60 * (radius + 0.002 - d)) ** 2 * (d < radius + 0.002)
                if best is None or err < best[0]:
                    best = (err, sgn, angles)
        sign = best[1]
        for n, a in zip(names, best[2]):
            pb[n].rotation_quaternion = Quaternion((0, 0, 1), best[1] * a)
            out[n] = ((0, 0, best[1]), a)
    bpy.context.view_layer.update()
    # The thumb: over the curled fingers, its tip on the handle's far side, kept off the guard.
    guard = 0.064
    t1, t2 = pb[f'{side}Thumb1'], pb[f'{side}Thumb2']
    best = None
    for ax in range(-8, 9):
        for az in range(-8, 9):
            q1 = Quaternion((1, 0, 0), ax * 0.12) @ Quaternion((0, 0, 1), az * 0.12)
            t1.rotation_quaternion = q1
            t2.rotation_quaternion = Quaternion((1, 0, 0), ax * 0.08)
            bpy.context.view_layer.update()
            tip = A @ t2.tail
            mid = A @ t2.head
            d, along = off(tip)
            dm, _ = off(mid)
            err = (d - want) ** 2 + 0.5 * (dm - want) ** 2
            err += (60 * (radius + 0.002 - d)) ** 2 * (d < radius + 0.002) + (60 * (radius - dm)) ** 2 * (dm < radius)
            # Below the guard: along the blade from the grip's middle, short of where the guard starts.
            if along > guard - 0.012:
                err += (40 * (along - guard + 0.012)) ** 2
            if best is None or err < best[0]:
                best = (err, q1.copy(), Quaternion((1, 0, 0), ax * 0.08))
    for name, q in ((t1.name, best[1]), (t2.name, best[2])):
        axis_, angle = q.to_axis_angle()
        out[name] = (tuple(axis_), angle)
    for b in pb:
        b.rotation_quaternion = (1, 0, 0, 0)
    arm.data.pose_position = 'REST'
    bpy.context.view_layer.update()
    return out


def remove_bone(arm, name):
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    arm.data.edit_bones.remove(arm.data.edit_bones[name])
    bpy.ops.object.mode_set(mode='OBJECT')


def fist_hollow(arm, side, socket, grip):
    """The socket's frame moved onto the hollow of the hand closed by `grip`: each finger's middle
    joints and tip lie on a circle round the handle, so the handle's line runs through those
    circles' centres. Keeps the socket's turn about its line and its place along it. Returns
    (frame in the world, how far its line moved, metres)."""
    from mathutils import Quaternion
    pb = arm.pose.bones
    A = arm.matrix_world
    arm.data.pose_position = 'POSE'
    for b in pb:
        b.rotation_mode = 'QUATERNION'
        b.rotation_quaternion = (1, 0, 0, 0)
    for n, (ax, ang) in grip.items():
        pb[n].rotation_quaternion = Quaternion(Vector(ax), ang)
    bpy.context.view_layer.update()
    S = A @ pb[socket].matrix
    S = Matrix.Translation(S.translation) @ S.to_quaternion().to_matrix().to_4x4()
    o, R = S.translation, S.to_3x3()
    X, Y, Z = R.col[0], R.col[1], R.col[2]
    centres = []
    # The index finger's middle along the handle (for the right hand: just under the guard).
    idx = [(A @ pb[f'{side}Index{k}'].matrix).translation for k in (1, 2, 3)]
    along_index = sum((p - o).dot(Y) for p in idx) / 3
    for f in FINGERS:
        names = [f'{side}{f}{k}' for k in (1, 2, 3)]
        pts = [(A @ pb[names[1]].matrix).translation, (A @ pb[names[2]].matrix).translation, A @ pb[names[2]].tail]
        q = [Vector(((p - o).dot(X), (p - o).dot(Z))) for p in pts]
        # The circle through the three points, in the plane square to the handle.
        (ax_, ay), (bx, by), (cx, cy) = q
        d = 2 * (ax_ * (by - cy) + bx * (cy - ay) + cx * (ay - by))
        if abs(d) < 1e-9:
            continue
        ux = ((ax_ ** 2 + ay ** 2) * (by - cy) + (bx ** 2 + by ** 2) * (cy - ay) + (cx ** 2 + cy ** 2) * (ay - by)) / d
        uy = ((ax_ ** 2 + ay ** 2) * (cx - bx) + (bx ** 2 + by ** 2) * (ax_ - cx) + (cx ** 2 + cy ** 2) * (bx - ax_)) / d
        centres.append(Vector((ux, uy)))
    for b in pb:
        b.rotation_quaternion = (1, 0, 0, 0)
    arm.data.pose_position = 'REST'
    bpy.context.view_layer.update()
    if not centres:
        return S, 0.0
    c = sum(centres, Vector((0, 0))) / len(centres)
    # Half the way each time: the fingers are fitted again round the new line before the next.
    move = X * c.x * 0.6 + Z * c.y * 0.6
    if side == 'Right':
        # The guard (about 6.4 cm out from the grip's middle) a finger's half-width past the index.
        move += Y * (along_index - (GUARD_FROM_MIDDLE - 0.016)) * 0.6
    M = S.copy()
    M.translation = o + move
    return M, move.length


def add_socket(arm, name, parent, M):
    """A bone that deforms nothing, whose rest frame is M (world), under `parent`."""
    A = arm.matrix_world
    local = A.inverted() @ M
    loc, rot, _ = local.decompose()
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    b = arm.data.edit_bones.new(name)
    b.matrix = Matrix.Translation(loc) @ rot.to_matrix().to_4x4()
    b.length = 10.0
    b.matrix = Matrix.Translation(loc) @ rot.to_matrix().to_4x4()
    b.parent = arm.data.edit_bones[parent]
    b.use_deform = False
    bpy.ops.object.mode_set(mode='OBJECT')


def prepare(path):
    """Loads a figure and readies it. Returns (armature, body, info)."""
    arm, body = load(path)
    info = {}
    if 'Jian' in bpy.data.objects:
        hip = old_hip_frame(arm)
        for n in ('Jian', 'JianInHand', 'Scabbard'):
            o = bpy.data.objects.get(n)
            if o:
                bpy.data.objects.remove(o)
        info['hip_from'] = 'old Jian'
    else:
        take, hip = moulded_sword(body, side_x=1)
        if take:
            remove_vertices(body, take)
            info['hip_from'] = f'moulded sword ({len(take)} points removed)'
        else:
            info['hip_from'] = 'none'
            hb = arm.data.bones['Hips']
            o = arm.matrix_world @ hb.head_local
            hip = frame(o + Vector((0.12, -0.15, 0.0)), Vector((0.12, 0.55, -0.83)), Vector((0, 0, 1)))
    # The hands are mirror images: the thumb's side is read from whichever hand shows it more
    # clearly, and the other hand takes the mirror of it.
    skin = skin_vertices(body)
    info['skin_points'] = len(skin) if skin is not None else None
    first = {side: hand_layout(arm, body, side) for side in SIDES}
    for L in first.values():
        L['skin'] = skin
    sure = max(SIDES, key=lambda s: first[s]['confidence'])
    other = 'Left' if sure == 'Right' else 'Right'
    layouts = {sure: first[sure], other: hand_layout(arm, body, other, force_sign=-first[sure]['sign'])}
    layouts[other]['skin'] = skin
    for side in SIDES:
        add_hand_bones(arm, body, side, layouts[side])
    sock = hand_socket(arm, layouts['Right'])
    hip = roll_for_reach(arm, hip, sock)
    add_socket(arm, 'SwordHip', 'Hips', hip)
    add_socket(arm, 'SwordHand', 'RightHand', sock)
    # The left hand's grip, for holding the scabbard (or, one day, something in the other hand).
    add_socket(arm, 'GripLeft', 'LeftHand', hand_socket(arm, layouts['Left']))
    bpy.context.view_layer.update()
    # Each hand's own grip, fitted finger by finger: the right round the jian's grip, the left
    # round the scabbard.
    # The handle's line is then moved into the hollow the curled fingers close round (a guess at
    # the palm's face can leave it beside the fist), and the fingers fitted again round it.
    info['grip'] = {}
    info['moved'] = {}
    for side, sock, parent, radius in (('Right', 'SwordHand', 'RightHand', GRIP_RADIUS), ('Left', 'GripLeft', 'LeftHand', SCABBARD_RADIUS)):
        moved = []
        for _ in range(4):
            grip = fit_grip(arm, side, sock, radius)
            M, shift = fist_hollow(arm, side, sock, grip)
            moved.append(round(shift * 100, 2))
            if shift < 0.001:
                break
            remove_bone(arm, sock)
            add_socket(arm, sock, parent, M)
            bpy.context.view_layer.update()
        info['grip'][side] = fit_grip(arm, side, sock, radius)
        info['moved'][side] = moved
    info.update({side: {k: (round(v, 3) if isinstance(v, float) else v) for k, v in L.items() if k in ('ymax', 'knuckle', 'fx', 'fz', 'sign', 'half', 'tz')} for side, L in layouts.items()})
    info['grip_report'] = {side: {n: round(a, 2) for n, (_, a) in g.items()} for side, g in info['grip'].items()}
    return arm, body, info
