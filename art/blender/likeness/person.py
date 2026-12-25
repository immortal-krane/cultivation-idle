"""head(sex) bends the sculpted base head to the measured reference with one smooth map; the sculptor's own forms stay.
Head space: mm, middle x 0, eye centre y 0 / z 0, front is -y, at the scale of PlayerConcepts/Details."""
import numpy as np
from base import *
from refs import *
from marks import MARK
from mathutils.bvhtree import BVHTree
SOFT = 14.; LAM = dict(x=.6, y=.6, z=.6)
def curve(pairs, f):
    x, y = np.array(pairs, float).T; m = np.gradient(y, x); i = np.clip(np.searchsorted(x, f) - 1, 0, len(x) - 2); h = x[i + 1] - x[i]; t = (f - x[i]) / h
    return (2*t**3-3*t**2+1)*y[i] + (t**3-2*t**2+t)*h*m[i] + (-2*t**3+3*t**2)*y[i+1] + (t**3-t**2)*h*m[i+1]
def ker(a, b): return -np.sqrt(((a[:, None] - b[None]) ** 2).sum(-1) + SOFT ** 2)
def fit(S, T, lam):
    n = len(S); P = np.c_[np.ones(n), S / 100]; A = ker(S, S); A[np.arange(n), np.arange(n)] += lam
    w = np.linalg.solve(np.block([[A, P], [P.T, np.zeros((4, 4))]]), np.r_[T, np.zeros(4)]); return lambda q: ker(q, S) @ w[:n] + np.c_[np.ones(len(q)), q / 100] @ w[n:]
def head(sex, d):
    r, m = REF[sex], MARK[sex]; k = r['k']; e = (d['eyeL'] + d['eyeR'] * [-1, 1, 1]) / 2 * 1000; V = d['V'] * 1000 - [0, e[1], e[2]]
    ls, st = d['loops'], d['starts']; hv = V[:, 2] > -230; ends = np.r_[st[1:], len(ls)]; polys = [ls[a:b].tolist() for a, b in zip(st, ends) if hv[ls[a:b]].all()]; tree = BVHTree.FromPolygons([Vector(v) for v in V], polys)
    bx = lambda px: -(px - 600) * .25 + 75; bz = lambda y: (520 - y) * .25; rf = lambda px: -(px - r['cornea']) * k - 13.; rz = lambda y: (r['eye_y'] - y) * k
    def ray(o, v): h = tree.ray_cast(Vector(o), Vector(v)); return np.array(h[0]) if h[0] else None
    C = {0: [], 1: [], 2: []}; log = []
    def put(p, x=None, y=None, z=None, nm=''):
        for a, t in enumerate((x, y, z)):
            if t is not None: C[a].append((np.array(p, float), t, .03 if nm in ('upper', 'lower') else .15 if nm in ('stom', 'corner', 'uplip', 'lowlip') else .5)); log.append((nm, a, np.array(p, float), t))
    for nm, (px, y) in m['prof'].items():
        a, b = r['prof'][nm]; soft = nm in ('uplip', 'lowlip', 'stom'); put((0, bx(px), bz(y)), 0, rf(a), None if soft else rz(b), nm)
    for nm, (hx, y) in m['front'].items():
        p = ray((hx * .25, -200, bz(y)), (0, 1, 0)); a, b = r['front'][nm]; put(p, a * k, None, rz(b), nm)
        if nm == 'corner': put(p, y=rf(r['cornerF']), nm=nm)
        if nm == 'alar': put(p, y=rf(r['alarF']), nm=nm)
    R0, R = 12., 12.2 if sex == 'male' else 11.9; c = np.array([r['iris'] * k, 0, 0]); c0 = np.array([e[0], 0, 0])
    def on(x, z, q, rad): return -np.sqrt(max(rad ** 2 - (x - q[0]) ** 2 - (z - q[2]) ** 2, (rad * .3) ** 2)) - .7
    for nm in ('upper', 'lower'):
        M = np.array(m[nm], float); u = (M[:, 0] - M[0, 0]) / (M[-1, 0] - M[0, 0])
        for (hx, y), f in zip(M, u):
            x, z = hx * .25, bz(y); X = (r['inner'] - 1.5 + f * (r['outer'] - r['inner'] + 4)) * k; Z = rz(float(curve(r[nm], f)) + (r['lids'][0] if nm == 'upper' else -r['lids'][1]) * np.sin(np.pi * f) ** .5); put((x, on(x, z, c0, R0), z), X, on(X, Z, c, R), Z, nm)
    # face outline from the front: temples and cheeks at the widest point before the ear, jaw from the points read by eye
    Y0 = np.array(sorted((r['prof'][q][1], bz(m['prof'][q][1])) for q in ('glab', 'nasion', 'tip', 'subn', 'stom', 'mental', 'menton'))).T; ef = bx(m['ear']['front'][0])
    for y, hw in r['contour']:
        if y > r['jaw0']: continue
        z = float(np.interp(y, Y0[0], Y0[1])); q = np.where((np.abs(V[:, 2] - z) < 1.6) & (V[:, 1] < ef - 9) & (V[:, 1] > -130) & (V[:, 0] > 0))[0]; i = q[np.argmax(V[q, 0])]; put(V[i], hw * k, None, rz(y), 'side')
    J = np.array(r['contour']).T
    for y, hx, by in m['jaw']:
        p = ray((hx * .25, -200, bz(by)), (0, 1, 0)); put(p, float(np.interp(y, J[0], J[1])) * k, None, rz(y), 'jaw')
    for nm, (px, y) in m['ear'].items():
        p = ray((200, bx(px) + (1.2 if nm != 'back' else -1.2), bz(y) + (-1.2 if nm == 'top' else 1.2 if nm == 'lobe' else 0)), (-1, 0, 0)); a, b = r['ear'][nm]; put(p, None, rf(a), rz(b), 'ear ' + nm)
        if nm == 'lobe': put(p, x=r['lobex'] * k, nm='lobe')
    q = np.where((V[:, 1] > ef - 30) & (np.abs(V[:, 2]) < 45))[0]; i = q[np.argmax(V[q, 0])]; put(V[i], r['earout'][0] * k, nm='earout')
    # skull and neck
    mid = np.where((np.abs(V[:, 0]) < 1.2) & (V[:, 2] > -60))[0]; i = mid[np.argmax(V[mid, 2])]; put(V[i], 0, None, r['crown'], 'crown'); i = mid[np.argmax(V[mid, 1])]; put(V[i], 0, rf(r['prof']['glab'][0]) + r['length'], 18 if sex == 'male' else 20, 'occiput')
    q = np.where(np.abs(V[:, 2] - 48) < 2)[0]; i = q[np.argmax(V[q, 0])]; put(V[i], r['cran'], nm='skull side')
    zn = bz(m['prof']['menton'][1]); D = {}
    for drop in (26, 50):
        q = np.where((np.abs(V[:, 2] - (zn - drop)) < 2) & (np.abs(V[:, 0]) < 85))[0]; i = q[np.argmax(V[q, 0])]; z = rz(r['prof']['menton'][1]) - drop; put(V[i], (r['neck'][0] + (0 if drop < 30 else 3)) * k, None, z, 'neck')
        n = q[np.abs(V[q, 0]) < 1.5]; f, b = n[np.argmin(V[n, 1])], n[np.argmax(V[n, 1])]; put(V[f], 0, rf(r['neckF'][0]) + (2 if drop > 30 else 0), z, 'throat'); put(V[b], 0, rf(r['neckF'][1]) + (6 if drop > 30 else 0), z, 'nape')
    top = V[:, 2] > -260; Q = V[top]
    def bend():
        W = V.copy(); err = []
        for a in range(3):
            S = np.array([c_[0] for c_ in C[a]]); T = np.array([c_[1] for c_ in C[a]]); lm = np.array([c_[2] for c_ in C[a]]) * (2 if a == 1 else 1); side = np.abs(S[:, 0]) > .5; M = S[side] * [-1, 1, 1]; S2 = np.r_[S, M]; lm = np.r_[lm, lm[side]]; T2 = np.r_[T, T[side] * (-1 if a == 0 else 1)] - S2[:, a]
            keep = np.unique(S2.round(1), axis=0, return_index=True)[1]; g = fit(S2[keep], T2[keep], lm[keep]); W[top, a] = Q[:, a] + np.concatenate([g(Q[i:i + 4000]) for i in range(0, len(Q), 4000)])
            res = S[:, a] + g(S) - T; err += [(abs(x), 'xyz'[a], l[0]) for x, l in zip(res, [l for l in log if l[1] == a])]
        return W, err
    W, err = bend()
    for hx, y, px in r['late']:      # points known only once the face is roughly in place: how far round the head the brow ends lie
        i = np.argmin((W[:, 0] - hx * k) ** 2 + (W[:, 2] - rz(y)) ** 2 + (W[:, 1] > 60) * 1e6); put(V[i], hx * k, rf(px), rz(y), 'brow end')
    W, err = bend()
    hw = 2 * max(q[1] for q in r['contour']) * k; er = np.array([x[0] for x in err]); print(f'FIT {sex}: {len(er)} marks, mean {er.mean():.2f} mm, worst {er.max():.2f} mm = {100 * er.max() / hw:.1f}% of face width;', [(round(float(a), 2), b, c_) for a, b, c_ in sorted(err)[-6:]])
    # skin never inside the balls
    for sx in (1, -1):
        o = c * [sx, 1, 1]; v = W - o; l = np.linalg.norm(v, axis=1); bad = (l < R + .35) & (v[:, 1] < 0) & (l > 2); W[bad] = o + v[bad] / l[bad, None] * (R + .35)
    return W, dict(eye=c, R=R, k=k, e0=e, p0=r['cornea'] - 13 / k, z0=0., eye_y=r['eye_y'])
