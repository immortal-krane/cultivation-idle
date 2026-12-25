"""Skeleton of the sculpted bodies with the game's bone names, skin weights, and the move from the sculpt's build to the sheet's."""
from base import *
from mathutils.kdtree import KDTree
from mathutils import Matrix, Quaternion
# joints read by eye off 2 mm-per-px grid renders: (front x, y, profile x)
J2 = dict(
 male=dict(Hips=(437.5, 440, 450), Spine=(437.5, 395, 445), Spine1=(437.5, 345, 445), Spine2=(437.5, 290, 440), Neck=(437.5, 165, 446), Head=(437.5, 118, 455), HeadTop_End=(437.5, 20, 455), Shoulder=(452, 178, 455), Arm=(535, 197, 437), ForeArm=(580, 314, 432), Hand=(628, 427, 483), UpLeg=(486, 452, 450), Leg=(510, 645, 430), Foot=(524, 822, 405), ToeBase=(548, 853, 470), Toe_End=(560, 860, 500)),
 female=dict(Hips=(437.5, 440, 448), Spine=(437.5, 395, 450), Spine1=(437.5, 345, 455), Spine2=(437.5, 290, 452), Neck=(437.5, 180, 448), Head=(437.5, 132, 455), HeadTop_End=(437.5, 42, 455), Shoulder=(450, 192, 455), Arm=(520, 208, 432), ForeArm=(545, 328, 420), Hand=(607, 440, 475), UpLeg=(483, 455, 445), Leg=(489, 640, 427), Foot=(499, 822, 405), ToeBase=(515, 853, 470), Toe_End=(522, 858, 500)))
# fingers off two square-on close-ups, 0.25 mm per px: (x in the -75 deg view, x in the 15 deg view, y)
FN = ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky')
FJ = dict(
 male=dict(c=(.40154, -.10286, .71185), Thumb=[(432, 352, 312), (305, 367, 380), (223, 404, 473), (164, 426, 532)], Index=[(390, 548, 484), (325, 612, 626), (283, 623, 715), (253, 610, 790)], Middle=[(465, 560, 514), (410, 635, 693), (372, 642, 805), (350, 638, 882)], Ring=[(536, 530, 536), (511, 583, 708), (484, 583, 820), (469, 575, 901)], Pinky=[(614, 478, 574), (633, 508, 715), (648, 516, 797), (656, 523, 872)]),
 female=dict(c=(.37831, -.06486, .69557), Thumb=[(435, 325, 309), (301, 370, 387), (212, 422, 473), (159, 459, 529)], Index=[(390, 541, 492), (323, 616, 633), (279, 645, 723), (249, 660, 797)], Middle=[(460, 534, 522), (417, 623, 700), (387, 656, 820), (368, 672, 894)], Ring=[(540, 511, 536), (525, 563, 708), (498, 593, 820), (483, 611, 902)], Pinky=[(607, 459, 574), (632, 496, 715), (641, 519, 790), (644, 534, 864)]))
PARENT = dict(Spine='Hips', Spine1='Spine', Spine2='Spine1', Neck='Spine2', Head='Neck', HeadTop_End='Head', Shoulder='Spine2', Arm='Shoulder', ForeArm='Arm', Hand='ForeArm', UpLeg='Hips', Leg='UpLeg', Foot='Leg', ToeBase='Foot', Toe_End='ToeBase')
MIDL = ('Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'HeadTop_End')
def joints(sex):
    J = {}; P = {}; a = math.radians
    for n, (x, y, p) in J2[sex].items():
        v = np.array([(x - 437.5) * .002, -(p - 437.5) * .002, .85 - (y - 437.5) * .002])
        for s, pre in ((1, 'Left'), (-1, 'Right')) if n not in MIDL else ((1, ''),): J[pre + n] = v * [s, 1, 1] if pre else v; q = PARENT.get(n); P[pre + n] = None if q is None else q if q in MIDL else pre + q
    F = FJ[sex]; c = F['c']; r1 = np.array([math.cos(a(-75)), -math.sin(a(-75)), 0]); r2 = np.array([math.cos(a(15)), -math.sin(a(15)), 0])
    for f in FN:
        for i, (u, w, y) in enumerate(F[f]):
            v = np.array([c[0], c[1], 0]) + r1 * (u - 480) * .00025 + r2 * (w - 480) * .00025; v[2] = c[2] + .11 - (y - 480) * .00025
            for s, pre in ((1, 'Left'), (-1, 'Right')): J[f'{pre}Hand{f}{i + 1}'] = v * [s, 1, 1]; P[f'{pre}Hand{f}{i + 1}'] = f'{pre}Hand{f}{i}' if i else pre + 'Hand'
    return J, P
TAIL = dict(Hips='Spine', Spine='Spine1', Spine1='Spine2', Spine2='Neck', Neck='Head', Head='HeadTop_End', Shoulder='Arm', Arm='ForeArm', ForeArm='Hand', Hand='HandMiddle1', UpLeg='Leg', Leg='Foot', Foot='ToeBase', ToeBase='Toe_End')
def tail(n):
    for pre in ('Left', 'Right'):
        if n.startswith(pre):
            m = n[len(pre):]
            if m in TAIL: return pre + TAIL[m]
            if m.startswith('Hand') and m[-1] in '123': return n[:-1] + str(int(n[-1]) + 1)
            return None
    return TAIL.get(n)
def armature(name, J, P):
    a = bpy.data.armatures.new(name); o = bpy.data.objects.new(name, a); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT')
    for n in J:
        b = a.edit_bones.new(n); b.head = J[n]; t = tail(n); b.tail = J[t] if t else Vector(J[n]) + (Vector(J[n]) - Vector(J[P[n]])).normalized() * .02; b.use_deform = t is not None
    for n in J:
        if P[n]: a.edit_bones[n].parent = a.edit_bones[P[n]]
    bpy.ops.object.mode_set(mode='OBJECT'); return o
def weights(sex):
    """bone heat on the 42k mesh, carried to the 169k one: names, index[n,4], weight[n,4]"""
    sex = 'male'      # one mesh layout for both sculpts, so one set of weights (bone heat fails on hers)
    f = f'{CACHE}/w_{sex}.npz'
    if os.path.exists(f): z = np.load(f); return [str(x) for x in z['names']], z['i'], z['w']
    J, P = joints(sex); d = base(sex, 1); o = mesh('w', d); a = armature('w', J, P); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); a.select_set(True); bpy.context.view_layer.objects.active = a; bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    names = [n for n in J if tail(n)]; M = np.zeros((len(d['V']), len(names))); ix = {g.index: names.index(g.name) for g in o.vertex_groups if g.name in names}
    for v in o.data.vertices:
        for g in v.groups:
            if g.group in ix: M[v.index, ix[g.group]] = g.weight
    print('WEIGHTS', sex, 'unweighted', int((M.sum(1) < .01).sum())); kd = KDTree(len(M)); [kd.insert(v, i) for i, v in enumerate(d['V'])]; kd.balance(); V = base(sex)['V']; W = np.zeros((len(V), len(names)))
    for i, v in enumerate(V):
        h = kd.find_n(v, 4); q = np.array([1 / (x[2] + 1e-5) for x in h]); W[i] = (M[[x[1] for x in h]] * q[:, None]).sum(0) / q.sum()
    # eyes' sockets, mouth and everything above the jaw belong to the head
    z = V[:, 2]; hd = np.clip((z - (J['Head'][2] - .012)) / .03, 0, 1) * (np.abs(V[:, 0]) < .13); k = names.index('Head'); W *= (1 - hd)[:, None]; W[:, k] += hd * 1.; W[W.sum(1) < 1e-4, names.index('Spine2')] = 1
    i = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, i, 1); w /= w.sum(1, keepdims=True); np.savez(f, names=names, i=i, w=w); bpy.data.objects.remove(o); bpy.data.objects.remove(a); return names, i, w
# where the sheets put the joints: (half width px, y px or None to keep the sculpt's height, profile x px), thickness (sideways, depth) at each joint
AIM = dict(
 male=dict(ax=257, pax=1262, Hips=(0, None, 1262), Spine=(0, None, 1255.5), Spine1=(0, None, 1255), Spine2=(0, None, 1250), Neck=(0, None, 1249.5), Head=(0, None, 1254.7), Shoulder=(5.5, None, 1249), Arm=(39.5, 118.5, 1245), ForeArm=(61.8, 173, 1249), Hand=(86, 232, 1270), tip=(94, 280, 1284), UpLeg=(23, None, 1262), Leg=(34, None, 1249), Foot=(37, None, 1241.5), ToeBase=(43, None, 1273)),
 female=dict(ax=255, pax=1256, Hips=(0, None, 1252.7), Spine=(0, None, 1253), Spine1=(0, None, 1253.5), Spine2=(0, None, 1251.5), Neck=(0, None, 1248), Head=(0, None, 1252.7), Shoulder=(5, None, 1249), Arm=(35.5, 114.5, 1241), ForeArm=(53.8, 166, 1246.5), Hand=(87.5, 228, 1262), tip=(103, 276, 1270), UpLeg=(21.5, None, 1252.7), Leg=(32, None, 1244.6), Foot=(34, None, 1238), ToeBase=(39, None, 1271)))
THICK = dict(
 male=dict(Hips=(.80, .86), Spine=(.86, .80), Spine1=(.88, .80), Spine2=(.78, .87), Neck=(1.13, 1.0), Shoulder=(.85, .85), Arm=(.80, .80), ForeArm=(.97, .95), Hand=(1.0, 1.0), UpLeg=(.80, .84), Leg=(.80, .80), Foot=(.92, .92), ToeBase=(.92, .92)),
 female=dict(Hips=(.76, .86), Spine=(.78, .80), Spine1=(.80, .80), Spine2=(.90, .84), Neck=(1.13, .99), Shoulder=(.88, .88), Arm=(.84, .84), ForeArm=(1.0, .98), Hand=(1.0, 1.0), UpLeg=(.78, .82), Leg=(.86, .86), Foot=(.94, .94), ToeBase=(.92, .92)))
def key(n): return n[4:] if n.startswith('Left') else n[5:] if n.startswith('Right') else n
def rot(a, b): return np.array(Vector(a).rotation_difference(Vector(b)).to_matrix())
def warp(sex, V, b, sole, mm):
    """V: the scaled figure (m). Returns moved points, new joints, parents, and how the head moved."""
    names, I, W = weights(sex); J, P = joints(sex); A = AIM[sex]; J = {n: v * b + [0, 0, .014] for n, v in J.items()}; N = {}; soley = sole
    for n in J:
        k = key(n); s = -1 if n.startswith('Right') else 1
        if k in A: hx, y, p = A[k]; N[n] = np.array([s * hx * mm / 1000, -(p - A['pax']) * mm / 1000, J[n][2] if y is None else (soley - y) * mm / 1000])
    N['HeadTop_End'] = J['HeadTop_End'] + N['Head'] - J['Head']; T = {}
    for n in names:
        t = tail(n); k = key(n); h0, t0 = J[n], J[t]; th = THICK[sex]
        if k == 'Head': T[n] = (h0, N[n], np.eye(3), None, None, None, None); continue
        if k.startswith('Hand') and k != 'Hand': continue
        if k == 'Hand': s = -1 if n.startswith('Right') else 1; hx, y, p = A['tip']; tip = np.array([s * hx * mm / 1000, -(p - A['pax']) * mm / 1000, (soley - y) * mm / 1000]); t1 = N[n] + (tip - N[n]) * .5; tp0 = J[n[:-4] + 'HandMiddle4']; R = rot(tp0 - h0, tip - N[n]); g = np.linalg.norm(tip - N[n]) / np.linalg.norm(tp0 - h0); T[n] = (h0, N[n], R * min(1.0, g), None, None, None, None); continue
        if k == 'ToeBase': pre = n[:-7]; T[n] = (h0, N[n], np.eye(3) * [.92, .92, 1], None, None, None, None); continue
        k2 = key(t) if key(t) in th else k; T[n] = (h0, N[n], rot(t0 - h0, N[t] - N[n]), t0, N[t], th[k], th[k2])
    for n in names:
        k = key(n)
        if k.startswith('Hand') and k != 'Hand': T[n] = T[n[:n.index('Hand')] + 'Hand']
    def move(n, Q):
        h0, h1, R, t0, t1, a, c = T[n]
        if t0 is None: return h1 + (Q - h0) @ R.T
        ax = t0 - h0; L = np.linalg.norm(ax); u = ax / L; s = (Q - h0) @ u; f = np.clip(s / L, 0, 1)[:, None]; side = Q - h0 - s[:, None] * u; th = np.array(a) * (1 - f) + np.array(c) * f; side = side * np.c_[th[:, 0], th[:, 1], th.mean(1)]; ax1 = t1 - h1; g = np.linalg.norm(ax1) / L
        q = np.where((s < 0) | (s > L), np.where(s < 0, s, L * g + (s - L)), s * g); return h1 + (q[:, None] * u + side) @ R.T
    # relaxed hands: fingers drawn together and curled a little towards the palm
    K = {n: move(n[:n.index('Hand')] + 'Hand', J[n][None])[0] for n in J if 'Hand' in n and key(n) != 'Hand'}; POST = {}; u = lambda a: a / np.linalg.norm(a)
    for pre in ('Left', 'Right'):
        w0 = N[pre + 'Hand']; p = lambda f, i: K[f'{pre}Hand{f}{i}']; mid = u(p('Middle', 1) - w0) * .5 + u(p('Middle', 3) - p('Middle', 1)) * .5; nn = u(np.cross(p('Index', 1) - w0, p('Pinky', 1) - w0)); nn = nn * np.sign(((u(p('Middle', 4) - p('Middle', 3)) - u(p('Middle', 2) - p('Middle', 1))) @ nn) or 1)
        for f, tog, fan, curl in (('Index', .85, .05, (3, 9, 6)), ('Middle', .85, 0, (5, 11, 8)), ('Ring', .85, -.05, (8, 14, 9)), ('Pinky', .85, -.11, (10, 16, 10)), ('Thumb', .35, 0, (6, 8, 8))):
            d0 = u(p(f, 2) - p(f, 1)); inp = u(d0 - nn * (d0 @ nn)); side_ = u(np.cross(nn, mid)); side_ = side_ * np.sign((p('Index', 1) - p('Pinky', 1)) @ side_); aim = u(u(mid - nn * (mid @ nn)) + side_ * fan) if f != 'Thumb' else u(mid - nn * (mid @ nn)); R = rot(inp, u(inp * (1 - tog) + aim * tog)); t = p(f, 1) - R @ p(f, 1)
            for i in (1, 2, 3): c = R @ p(f, i) + t; d1 = u(R @ (p(f, i + 1) - p(f, i))); ax = Vector(np.cross(d1, nn)).normalized(); q = np.array(Matrix.Rotation(math.radians(curl[i - 1]), 3, ax)); R = q @ R; t = q @ t + c - q @ c; POST[f'{pre}Hand{f}{i}'] = (R, t)
    mv0 = move
    def move(n, Q):
        q = mv0(n, Q); return q @ POST[n][0].T + POST[n][1] if n in POST else q
    O = np.zeros_like(V)
    for i, n in enumerate(names):
        m = (I == i); r = m.any(1)
        if r.any(): O[r] += (W[r] * m[r]).sum(1)[:, None] * move(n, V[r])
    NJ = {}
    for n in J:
        k = key(n)
        if n in N: NJ[n] = N[n]
        elif k.startswith('Hand'): NJ[n] = move(P[n] if n[-1] != '1' else n[:n.index('Hand')] + 'Hand', J[n][None])[0]
        else: NJ[n] = move(P[n], J[n][None])[0]
    return O, NJ, P, N['Head'] - J['Head'], (names, I, W)
