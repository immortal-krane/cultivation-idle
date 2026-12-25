"""build(sex): the whole bare figure in metres, soles at 0: sculpted body scaled to the sheet, fitted head, eyes, skin."""
from person import *
import rig
SHEET = dict(male=dict(mm=3.975, sole=495, chin=88, g=.91), female=dict(mm=3.94, sole=492, chin=80, g=.97)); SHOE = 14
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
class Fig: pass
def slim(f, mm, sole):
    """the sheet's narrowest outlines (belt, skirt) limit the body underneath, room left for the cloth"""
    from cloth import CUT, pc
    c = CUT[f.sex]; V = f.V; names, I, W = f.wt; tor = np.zeros(len(V))
    for i, n in enumerate(names):
        if n in ('Hips', 'Spine', 'Spine1', 'Spine2', 'LeftUpLeg', 'RightUpLeg', 'LeftShoulder', 'RightShoulder'): tor += (W * (I == i)).sum(1)
    y = sole - V[:, 2] * 1000 / mm; b0 = c['belt'][0][0]; T = [q for q in c['torso'] if 125 <= q[0] < b0 - 5] + [(q[0], q[1] - 1.2, q[2] + 1, q[3] - 1) for q in c['belt']] + [q for q in c['skirt'] if q[0] > c['belt'][-1][0] + 5]; g = pc(T, y); room = np.interp(y, [120, b0 - 8, b0, b0 + 25, b0 + 60, 330], [2.5, 3, 2.2, 3, 5, 7]); k = tor * ss(118, 130, y) * (1 - ss(275, 300, y)); X = V[:, 0] * 1000 / mm; P = c['pax'] - V[:, 1] * 1000 / mm; rows = np.arange(118, 302, 2.); m = tor > .6; top = []
    for r in rows: q = m & (np.abs(y - r) < 1.6); top.append((np.abs(X[q]).max(), P[q].min(), P[q].max()))
    t = pc(np.c_[rows, np.array(top)], y); sx = np.minimum(1, (g[:, 0] - room) / t[:, 0]); lo = np.maximum(t[:, 1], g[:, 1] + room); hi = np.minimum(t[:, 2], g[:, 2] - room); P2 = lo + (P - t[:, 1]) / (t[:, 2] - t[:, 1]) * (hi - lo); print('SLIM', f.sex, 'least width kept', round(float(sx[k > .5].min()), 2), 'depth', round(float(((hi - lo) / (t[:, 2] - t[:, 1]))[k > .5].min()), 2)); V[:, 0] *= 1 + (sx - 1) * k; V[:, 1] = -((P + (P2 - P) * k) - c['pax']) * mm / 1000
def shape(sex):
    f = Fig(); f.sex = sex; f.d = d = base(sex); W, info = head(sex, d); f.info = info; f.W = W; s = SHEET[sex]; B = d['V'] * 1000; e = info['e0']; m = MARK[sex]
    zc = (520 - m['prof']['menton'][1]) * .25; chin = e[2] + zc; f.b = b = ((s['sole'] - s['chin']) * s['mm'] - SHOE) / chin; g = s['g']; f.g = g; M = B * b
    # the neck joins: its middle, 45 mm under the chin, is in the same place on both
    mid = np.where((np.abs(B[:, 0]) < 1.5) & (np.abs(B[:, 2] - chin + 45) < 3))[0]; my = lambda A: (A[mid, 1].min() + A[mid, 1].max()) / 2
    T = np.array([0, my(M) - my(W * g) - (9 if sex == 'male' else 0), chin * b - (REF[sex]['eye_y'] - REF[sex]['prof']['menton'][1]) * info['k'] * g]); f.T = T
    w = ss(chin - 105, chin - 25, B[:, 2])[:, None]; far = np.abs(B[:, 0]) > 130; w[far] = 0; f.V = (M * (1 - w) + (W * g + T) * w) / 1000; f.V[:, 2] += SHOE / 1000; f.T = T + [0, 0, SHOE]
    f.V, f.J, f.P, mv, f.wt = rig.warp(sex, f.V, b, s['sole'], s['mm']); f.T = f.T + mv * 1000
    f.X = lambda P: (np.asarray(P) * f.g + f.T) / 1000      # head space (mm) to the world (m)
    slim(f, s['mm'], s['sole']); from cloth import relax, tris; zc_ = f.X((0, 0, (REF[sex]['eye_y'] - REF[sex]['prof']['menton'][1]) * info['k']))[2]; q = f.V[:, 2] - zc_; f.V = relax(f.V, tris(d['loops'], d['starts']), 40, .5, ss(-.150, -.120, q) * (1 - ss(-.045, -.018, q)) * (np.abs(f.V[:, 0]) < .09))
    print('BODY', sex, 'scale', round(b, 3), 'top of skull', f.V[:, 2].max().round(3)); return f
def normals(V, ls, st):
    n = np.zeros_like(V); a, b, c = V[ls[st]], V[ls[st + 1]], V[ls[st + 2]]; fn = np.cross(b - a, c - a)
    for i in range(3): np.add.at(n, ls[st + i], fn)
    np.add.at(n, ls[np.minimum(st + 3, len(ls) - 1)], fn); return n / np.linalg.norm(n, axis=1, keepdims=True).clip(1e-12)
def eyes(f):
    from eyes import eye_material
    i = f.info; R = i['R']; out = []; m = eye_material('eye', i['eye'], R, iris_r=5.9 if f.sex == 'male' else 6.5, colour=((.008, .004, .002), (.034, .016, .007)))
    for sx in (1, -1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=64, radius=1); o = bpy.context.object; o.name = 'eye.' + ('L' if sx > 0 else 'R'); me = o.data; P = co(me)[:, [0, 2, 1]] * [1, -1, 1]; me.flip_normals() if False else None
        q = np.hypot(P[:, 0], P[:, 2]) * R; fr = P[:, 1] < 0; bulge = np.where(fr, 1.0 * np.sqrt(np.clip(1 - (q / 6.4) ** 2, 0, 1)), 0); P = P * R; P[:, 1] -= bulge
        a = me.attributes.new('eye_uv', 'FLOAT_VECTOR', 'POINT'); uv = np.c_[P[:, 0] * sx, P[:, 2], 0 * q]; uv[~fr] = (20, 0, 0); a.data.foreach_set('vector', uv.astype(np.float32).ravel())
        me.vertices.foreach_set('co', f.X(P + i['eye'] * [sx, 1, 1]).astype(np.float32).ravel()); me.shade_smooth(); me.update(); me.materials.append(m); out.append(o)
    return out
def build(sex):
    f = shape(sex); f.body = mesh('body', f.d, f.V); f.N = normals(f.V, f.d['loops'], f.d['starts']); f.eyes = eyes(f)
    import skin; skin.dress(f); return f
