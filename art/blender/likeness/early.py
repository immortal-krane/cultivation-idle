"""The Early stage: crossed ivory shirt, pine silk coat to the knee with raised cloud embroidery, wrapped sash with a jade clasp, wrapped wrists, dark trousers, leather boots.
Cut on the shared body stood in the sheet's own pose, then carried back to the shared rest pose, so every stage hangs on one body and one skeleton."""
from mortal import *
from cut_early import CUT_E
import time
from lib import HERE
def trace(pts, per=14):
    """a smooth curve through traced points, round at every turn"""
    p = np.array(pts, float); q = np.r_[[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]]; o = []
    for i in range(len(p) - 1): a, b, c, d = q[i:i + 4]; t = np.linspace(0, 1, per, False)[:, None]; k = np.linalg.norm(c - b); m0, m1 = [(v / max(np.linalg.norm(v), 1e-9)) * k * 1.05 for v in ((c - a), (d - b))]; o.append((2 * t ** 3 - 3 * t ** 2 + 1) * b + (t ** 3 - 2 * t ** 2 + t) * m0 + (3 * t ** 2 - 2 * t ** 3) * c + (t ** 3 - t ** 2) * m1)
    P = np.concatenate(o + [p[-1:]]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(12, int(L[-1] / .3)); u = np.linspace(0, L[-1], n); P = np.stack([np.interp(u, L, P[:, i]) for i in (0, 1)], 1)
    for _ in range(26): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
    return P
def turn(a, b): return np.array(Vector(a).rotation_difference(Vector(b)).to_matrix())
class Pose:
    """the shared skeleton turned to the sheet's arms and feet: bone -> (R, t), rest point to posed point"""
    def __init__(p, f, q):
        J = f.J; p.J0 = J; p.M = {}; eye = np.eye(3); r = math.radians
        for S, sx in (('Left', 1), ('Right', -1)):
            at = J[S + 'Arm']; R = eye; o0, o1 = J[S + 'Arm'], J[S + 'Arm']
            for n, nxt, a in ((S + 'Arm', S + 'ForeArm', q['arm']), (S + 'ForeArm', S + 'Hand', q['fore']), (S + 'Hand', S + 'HandMiddle4', q['hand'])):
                d = R @ (J[nxt] - J[n]); h = math.hypot(d[0], d[2]); R = turn(d, (sx * h * math.sin(r(a)), d[1], -h * math.cos(r(a)))) @ R; o0 = J[n]; p.M[n] = (R, o1 - R @ o0); o1 = R @ J[nxt] + p.M[n][1]
            RH, tH = p.M[S + 'Hand']; mid = RH @ (J[S + 'HandMiddle1'] - J[S + 'Hand']); mid /= np.linalg.norm(mid)
            for k in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):      # the fingers open towards the line of the hand
                R, o1 = RH, RH @ J[f'{S}Hand{k}1'] + tH
                for i in (1, 2, 3, 4):
                    n = f'{S}Hand{k}{i}'; nx = f'{S}Hand{k}{i + 1}'
                    if n not in J: break
                    if nx in J and k != 'Thumb': d = RH @ (J[nx] - J[n]); L = np.linalg.norm(d); R = turn(d, d / L * (1 - q.get('open', .5)) + mid * q.get('open', .5)) @ RH
                    p.M[n] = (R, o1 - R @ J[n]); o1 = R @ J[nx] + p.M[n][1] if nx in J else o1
            a = r(q['leg']) * sx; R = np.array([[math.cos(a), 0, -math.sin(a)], [0, 1, 0], [math.sin(a), 0, math.cos(a)]]); h = J[S + 'UpLeg']; p.M[S + 'UpLeg'] = p.M[S + 'Leg'] = (R, h - R @ h); ft = R @ J[S + 'Foot'] + h - R @ h; ft[2] = J[S + 'Foot'][2]
            for n in (S + 'Foot', S + 'ToeBase', S + 'Toe_End'): p.M[n] = (eye, ft - J[S + 'Foot'])
        p.J = {n: p.of(n)[0] @ v + p.of(n)[1] for n, v in J.items()}
    def of(p, n): return p.M.get(n, (np.eye(3), np.zeros(3)))
    def mix(p, W, names): R = np.stack([p.of(n)[0] for n in names]); t = np.stack([p.of(n)[1] for n in names]); W = W / W.sum(1, keepdims=True).clip(1e-9); return np.einsum('ij,jkl->ikl', W, R), W @ t
    def go(p, V, W, names): R, t = p.mix(W, names); return np.einsum('ikl,il->ik', R, V) + t
    def back(p, V, W, names): R, t = p.mix(W, names); return np.linalg.solve(R, (V - t)[..., None])[..., 0]
    def stand(p, a):
        """the same turn on the armature's pose bones; clearing the pose gives the shared rest again"""
        from mathutils import Matrix
        for b in a.data.bones:
            if b.name in p.M: R, t = p.M[b.name]; m = Matrix([[*R[i], t[i]] for i in range(3)] + [[0, 0, 0, 1]]); a.pose.bones[b.name].matrix = m @ b.matrix_local; bpy.context.view_layer.update()
def full(f): W = np.zeros((len(f.V), len(f.wt[0])), np.float32); np.put_along_axis(W, f.wt[1].astype(int), f.wt[2].astype(np.float32), 1); return W
def lay(s, pts, tree):
    """a path given as front px, y and (near the neck) profile px, laid on the cloth"""
    p = np.array([(a, b) for a, b, _ in pts], float); u = np.arange(len(pts)); q = np.linspace(0, len(pts) - 1, 220); xy = pc(np.c_[u, p], q); X, Z = s.X(xy[:, 0]), s.Z(xy[:, 1]); k = [i for i, a in enumerate(pts) if a[2] is not None]; d = np.interp(q, k, s.Y([pts[i][2] for i in k])); nb = k[-1]; Y = np.zeros(len(q)); N = np.zeros((len(q), 3)); mid = s.Y(s.c['neck'])
    for i in range(len(q)):
        h = tree.ray_cast(Vector((X[i], -1, Z[i])), Vector((0, 1, 0))); w = float(ss(nb, nb + 1.1, q[i])); Y[i] = d[i] * (1 - w) + (h[0].y if h[0] else d[i]) * w; n = np.array(h[1]) if h[0] else np.array([0, -1, 0]); c = np.array([X[i], d[i] - mid, 0.]); c /= max(np.linalg.norm(c), 1e-9); c[2] = .30 + .75 * abs(c[0]); N[i] = c * (1 - w) + (n if n[1] < 0 else -n) * w
    P = np.c_[X, Y, Z]
    for _ in range(70): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4; N[1:-1] = (N[:-2] + 2 * N[1:-1] + N[2:]) / 4
    return P, N / np.linalg.norm(N, axis=1, keepdims=True)
def flip(s, pts): return [(2 * s.c['ax'] - a, b, d) for a, b, d in pts]
def three(a, b, P, N, S):
    """two half paths, both starting at the back of the neck, as one: up one front, round the neck, down the other"""
    o = []
    for q0, q1 in ((P[0], P[1]), (N[0], N[1]), (S[0], S[1])):
        q = np.concatenate([q0[:0:-1], q1]); m = len(q0) - 1
        for _ in range(12): q[m - 30:m + 30] = (q[m - 31:m + 29] + 2 * q[m - 30:m + 30] + q[m - 29:m + 31]) / 4
        o.append(q)
    o[1] /= np.linalg.norm(o[1], axis=1, keepdims=True); o[2] /= np.linalg.norm(o[2], axis=1, keepdims=True); return o
def strip(s, name, path, hw, lift, thick, mat, tree, clear=.006, m=11, cut=slice(None), tuck=True, roll=0., shade=0.):
    """a folded band along a path: it stands round the neck and lies on the cloth further down"""
    P, N, S = path; mid = len(P) // 2; far = np.abs(np.arange(len(P)) - mid) / mid; v = np.linspace(-1, 1, m); lift = np.broadcast_to(lift, len(P)) + thick * .5; Q = P[:, None] + S[:, None] * (v[None, :, None] * hw); w = np.maximum(ss(.30, .60, far)[:, None], ss(-.1, .9, v)[None] * .95)
    for a in range(len(P)):
        for b in range(m): h = tree.find_nearest(Vector(Q[a, b])); n_ = np.array(h[1]); n_ = n_ if n_ @ N[a] > 0 else -n_; Q[a, b] = (Q[a, b] + N[a] * lift[a]) * (1 - w[a, b]) + (np.array(h[0]) + n_ * lift[a]) * w[a, b]
    if roll: Q -= N[:, None] * (roll * ss(-.35, .25, v))[None, :, None]
    for _ in range(14): Q[1:-1] = (Q[:-2] + 2 * Q[1:-1] + Q[2:]) / 4
    D = s.out(Q.reshape(-1, 3), clear).reshape(Q.shape) - Q; D = D * np.minimum(1, .022 / np.linalg.norm(D, axis=-1, keepdims=True).clip(1e-6))
    for _ in range(12): D[1:-1] = (D[:-2] + 2 * D[1:-1] + D[2:]) / 4; D[:, 1:-1] = (D[:, :-2] + 2 * D[:, 1:-1] + D[:, 2:]) / 4
    Q = Q + D
    if tuck:      # its ends go in under the sash
        c = s.c; R = Q.reshape(-1, 3).copy(); y = s.y(R); ax = s.section(c['torso'], np.clip(y, 96, 210))[1]; T = ring(s, c['torso'], np.clip(y, 96, 210), np.arctan2(R[:, 0], -(R[:, 1] - ax)), 2.5); rad = np.hypot(R[:, 0], R[:, 1] - ax); lim = np.hypot(T[:, 0], T[:, 1] - ax) + .0025; f = ss(c['waist'] - 8, c['waist'] - 2, y) * np.clip(1 - lim / rad.clip(1e-6), 0, 1); R[:, 0] *= 1 - f; R[:, 1] = ax + (R[:, 1] - ax) * (1 - f); Q = R.reshape(Q.shape)
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; Q = Q[cut]; V = Q.reshape(-1, 3); s.add(name, V, grid(Q), np.stack(np.broadcast_arrays(L[cut][:, None], v[None] * hw), -1).reshape(-1, 2), mat, None, thick, 1, dict(shade=np.full(len(V), shade))); G = grid(Q); n = vnorm(V, np.concatenate([G[:, [0, 1, 2]], G[:, [0, 2, 3]]])).reshape(Q.shape); n *= np.sign((n * N[cut][:, None]).sum(-1).mean() or 1); return Q, n
def core(s, p, t):
    """how far the middle of the arm lies from the line between its joints: the game's joints sit off centre"""
    if not hasattr(s, 'core_'): s.core_ = {}
    if p not in s.core_:
        J = s.f.J; a, b, h = J[p + 'Arm'], J[p + 'ForeArm'], J[p + 'Hand']; k = [i for i, n in enumerate(s.names) if n.startswith(p) and n[len(p):].startswith(('Arm', 'ForeArm', 'Hand'))]; Q = s.V[s.W[:, k].sum(1) > .6]; tt, off = [], []
        for g in np.arange(.40, 2.03, .06):
            c, u = (a + (b - a) * g, (b - a)) if g < 1 else (b + (h - b) * (g - 1), (h - b)); L = np.linalg.norm(u); u = u / L; w = (np.abs((Q - c) @ u) < .012) & (np.linalg.norm(Q - c, axis=1) < .11); q = Q[w] - c; q = q - np.outer(q @ u, u); e1 = np.cross(u, [0, 1., 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(u, e1); x, y = q @ e1, q @ e2; tt.append(g); off.append(e1 * (x.min() + x.max()) / 2 + e2 * (y.min() + y.max()) / 2)
        off = np.array(off)
        for _ in range(4): off[1:-1] = (off[:-2] + 2 * off[1:-1] + off[2:]) / 4
        s.core_[p] = (np.r_[.1, tt], np.r_[[np.zeros(3)], off]); print('CORE', p, 'mm off the joints', np.round(np.linalg.norm(off, axis=1)[::4] * 1000, 1))
    T, O = s.core_[p]; return np.stack([np.interp(t, T, O[:, i]) for i in range(3)], -1)
def armpt(s, p, t, ph, tree, r1=.2):
    """a point of the sleeve: t along the arm (1 elbow, 2 wrist), ph round it"""
    J = s.f.J; a, b, h = J[p + 'Arm'], J[p + 'ForeArm'], J[p + 'Hand']; u1, u2 = b - a, h - b; l1, l2 = np.linalg.norm(u1), np.linalg.norm(u2); u1, u2 = u1 / l1, u2 / l2; sx = 1 if p == 'Left' else -1; O, N = np.zeros((len(t), 3)), np.zeros((len(t), 3)); mid_ = core(s, p, np.asarray(t, float))
    for i, (ti, fi) in enumerate(zip(t, ph)):
        bl = float(ss(.9, 1.1, ti)); u = u1 * (1 - bl) + u2 * bl; u /= np.linalg.norm(u); e1 = np.array([sx, 0, 0]) - u * u[0] * sx; e1 /= np.linalg.norm(e1); e2 = np.cross(u, e1) * sx; c = (a + u1 * l1 * ti if ti < 1 else b + u2 * l2 * (ti - 1)) + mid_[i]; d = e1 * math.cos(fi) + e2 * math.sin(fi); q = c + d * r1; k = tree.ray_cast(Vector(q), Vector(-d), r1 * .98); O[i] = np.array(k[0]) if k[0] else c + d * .04; n = np.array(k[1]) if k[0] else d; N[i] = n if n @ d > 0 else -n
    return O, N, sx
def bodice(s, M):
    """coat body and sleeves as one settled cloth, then cut: open front, armholes, cuffs; the ivory shirt is the same surface one layer further in"""
    c, f = s.c, s.f; V, J = s.V, f.J; y = s.y(V); names = list(s.names); sl = np.array(c['sleeve'], float); arm = {}; wa = np.zeros(len(V)); wl, cf = c['waist'], c['cuff']; ylast = c['hole'][-1][0]
    for p in ('Left', 'Right'): k = [i for i, n in enumerate(names) if n.startswith(p) and n[len(p):].startswith(('Arm', 'ForeArm', 'Hand'))]; arm[p] = s.W[:, k].sum(1); wa += arm[p]
    hole = lambda yy: np.interp(yy, [q[0] for q in c['hole']], [q[1] for q in c['hole']]); on = np.where(y > ylast, ss(.4, .6, wa), ss(-.030, .008, np.abs(V[:, 0]) - np.abs(s.X(hole(y) + c['ax']))))
    for p in arm: arm[p] = arm[p] * on
    wa = wa * on; keep = (y > 76) & ((y < wl + 13) | (wa > .5)); th = np.arctan2(V[:, 0], -(V[:, 1] - s.section(c['torso'], y)[1])); T = ring(s, c['torso'], np.clip(y, 92, 210), th, 2.5); T[:, 2] = V[:, 2]; w = ss(102, 126, y)[:, None]; N = s.N; B = V + N * .007 + np.array([0, 0, 1.]) * ((.0185 if s.male else .0085) * ss(.15, .7, N[:, 2]) * ss(88, 96, y))[:, None]; B = B * (1 - w) + T * w; t_all = np.full(len(V), -1.); phi = np.zeros(len(V))
    for p in ('Left', 'Right'):
        a, b, h = J[p + 'Arm'], J[p + 'ForeArm'], J[p + 'Hand']; m = arm[p] > .02; Q = V[m]; u1, u2 = b - a, h - b; l1, l2 = np.linalg.norm(u1), np.linalg.norm(u2); u1 /= l1; u2 /= l2; t1 = (Q - a) @ u1 / l1; t2 = (Q - b) @ u2 / l2; t = np.where(t1 < 1, t1, 1 + np.maximum(t2, 0)); bl = ss(.9, 1.1, t)[:, None]; ax = np.where(t1[:, None] < 1, a + np.outer(t1 * l1, u1), b + np.outer(np.maximum(t2, 0) * l2, u2)) + core(s, p, t); u = u1 * (1 - bl) + u2 * bl; u /= np.linalg.norm(u, axis=1, keepdims=True); d = Q - ax; d -= u * (d * u).sum(1, keepdims=True); d /= np.linalg.norm(d, axis=1, keepdims=True).clip(1e-9)
        sx = 1 if p == 'Left' else -1; e1 = np.array([sx, 0, 0]) - u * (u[:, :1] * sx); e1 /= np.linalg.norm(e1, axis=1, keepdims=True); e2 = np.cross(u, e1) * sx; ph = np.arctan2((d * e2).sum(1), (d * e1).sum(1)); r = pc(sl, t)[:, 0] / 1000; el = np.exp(-((t - .98) / .24) ** 2); r += el * (.0040 * np.sin(t * 19 + 1.2 * np.sin(ph + .5) + .5 * np.sin(2 * ph + 2) + (0 if sx > 0 else 1.3)) + .002 * np.sin(t * 33 + 2.2 * np.sin(ph - 1)))
        A = ax + d * r[:, None]; k = ss(.25, .85, arm[p][m])[:, None]; B[m] = B[m] * (1 - k) + A * k; t_all[m] = np.where(arm[p][m] > .2, t, -1); phi[m] = ph
    use = keep & (t_all < cf + .10); F = s.F[use[s.F].all(1)]; u, F = np.unique(F, return_inverse=True); F = F.reshape(-1, 3); X = B[u]; yy = y[u]; w = 1 - ss(.35, .6, t_all[u]); X = relax(X, F, 40, .5, w); X = relax(X, F, 6)
    X0, F0, u0 = X, F, u; X, F, I_, B_ = even(X, F, .0066); mix = lambda v: (v[I_].T * B_.T).sum(-2).T if v.ndim == 1 else (v[I_] * B_[..., None]).sum(1); yy = mix(yy); W = mix(s.W[u0]); wa_ = mix(wa[u0]); t_ = t_all[u0]; t_ = np.where((t_[I_] < 0).any(1), t_[I_].max(1), mix(t_)); ph_ = phi[u0]; ph_ = np.arctan2(mix(np.sin(ph_)), mix(np.cos(ph_)))
    for _ in range(4): X = X + relax(s.out(X, .0085) - X, F, 6)
    X = s.out(X, .0075); arm_ = np.where(s.y(X) > ylast, (wa_ > .5) * 1., ss(-.010, .040, np.abs(X[:, 0]) - np.abs(s.X(hole(s.y(X)) + c['ax'])))); pin = np.full(len(X), .03); pin = np.maximum(pin, ss(wl - 5, wl + 1, yy) * (arm_ < .3)); pin = np.maximum(pin, ss(1.25, 1.55, t_) * (arm_ > .9) * .5); pin = np.maximum(pin, ss(cf - .14, cf - .04, t_) * (arm_ > .9)); pin = np.maximum(pin, (1 - ss(96, 106, yy)) * (arm_ < .5))
    t0 = BVHTree.FromPolygons([Vector(v) for v in X], F.tolist()); fr = X[:, 1] < s.Y(c['neck']); band_near = np.full(len(X), 9.)
    for q_ in (c['coat'], flip(s, c['coat'])): A_, _ = lay(s, q_, t0); near = np.sqrt(((X[:, None, ::2] - A_[None, ::6, ::2]) ** 2).sum(-1)).min(1); band_near = np.minimum(band_near, np.where(fr, near / (c['band'] * s.mm), 9.)); pin = np.maximum(pin, .85 * (1 - ss(1.0, 2.2, near / (c['band'] * s.mm))) * fr * (arm_ < .5))
    tor = 1 - arm_; R = X * [1, 1, 1.01]; R[:, :2] *= (1 + .034 * tor * ss(104, wl - 26, yy))[:, None]
    for p in ('Left', 'Right'): a, h = J[p + 'Arm'], J[p + 'Hand']; ua = h - a; Ln = np.linalg.norm(ua); ua /= Ln; q = (X - a) @ ua / Ln; dd = X - a - np.outer(q * Ln, ua); m = arm_ * (X[:, 0] * a[0] > 0); R += (np.outer(np.clip(q - .26, 0, .40) * Ln * .30, ua) + dd * .03 * (1 - ss(.6, .8, q))[:, None]) * m[:, None]
    Xd = X; X = drape(X, F, pin, [(s.V, s.F, .004)], rest=R, frames=34, bend=.35); D_ = X - Xd; D_ = D_ - .9 * relax(D_, F, 160); so = relax(D_, F, 22); low = ss(wl - 24, wl - 6, yy); fa = np.where(arm_ > .5, ss(.35, .7, t_) * (1 - .8 * ss(1.35, 1.65, t_)), .10 + (.45 if s.male else .08) * low)[:, None]; fa = relax(np.repeat(fa, 3, 1), F, 30); X = Xd + so * (.30 + .70 * fa) + (D_ - so) * (.05 + .95 * fa); X = X + (.62 if s.male else .42) * long_folds(s, X, F, yy, arm_ * (1 - ss(1.3, 1.6, t_)), t_, ph_, wl) * ss(1.2, 3.4, band_near)[:, None]
    if not s.male:      # the coat falls straight from the bust to the sash, it does not cup it
        a_ = np.arctan2(X[:, 0], -(X[:, 1] - s.section(c['torso'], np.clip(s.y(X), 96, 200))[1])); y_ = np.clip(s.y(X), 96, 200); T_ = ring(s, c['torso'], y_, a_, 2.55); m_ = s.section(c['torso'], y_)[1]; r0_ = np.hypot(X[:, 0], X[:, 1] - m_); r1_ = np.hypot(T_[:, 0], T_[:, 1] - m_); g_ = np.maximum(r1_ - r0_, 0) * ss(116, 128, y_) * (1 - ss(wl - 3, wl + 2, y_)) * (1 - arm_) * ss(-.1, .35, np.cos(a_)); g_ = relax(np.repeat(g_[:, None], 3, 1), F, 12)[:, 0]; d_ = np.c_[X[:, 0], X[:, 1] - m_] / r0_[:, None].clip(1e-6); X[:, :2] += d_ * g_[:, None]
    X = X + relax(s.out(X, .0045) - X, F, 2); n = vnorm(X, F); d = ((X - relax(X, F, 40)) * n).sum(1); d -= np.median(d); dirt = np.clip(-d / .012, 0, .6); worn = np.clip(d / .009, 0, 1) ** 1.3 * .35; th = np.arctan2(X[:, 0], -(X[:, 1] - s.section(c['torso'], np.clip(s.y(X), 96, 200))[1])); tree = BVHTree.FromPolygons([Vector(v) for v in X], F.tolist()); s.coat_tree = tree; yx = s.y(X)
    PL, NL = lay(s, c['coat'], tree); PR, NR = lay(s, flip(s, c['coat']), tree); SL, SR = side(PL, NL, 1), side(PR, NR, 1); SL *= np.sign((SL[60:160] * [1, 0, -.3]).sum()); SR *= np.sign((SR[60:160] * [-1, 0, -.3]).sum()); gf = np.where(X[:, 0] > 0, signed(X, PL, SL), signed(X, PR, SR)); bk = (np.cos(th) < .1) & (yx > 101); gf[bk] = .05
    PT, NT = lay(s, c['shirt'], tree); PU, NU = lay(s, flip(s, c['shirt'])[:-3], tree); ST, SU = side(PT, NT, 1), side(PU, NU, 1); ST *= np.sign((ST[60:160] * [1, 0, -.6]).sum()); SU *= np.sign((SU[60:160] * [-1, 0, -.6]).sum()); gt, gu = signed(X, PT, ST), signed(X, PU, SU); gt[bk] = .05; gu[bk] = .05
    gh = np.abs(s.X(hole(yx) + c['ax'])) - np.abs(X[:, 0]); gh = np.where(yx > ylast, np.where(wa_ > .5, -.05, .05), gh); edge = np.exp(-(gh / .006) ** 2); per = 2 * math.pi * .155; nw = W.shape[1]; k = 3 + nw
    A = np.c_[X, W, th / (2 * math.pi) * per, X[:, 2], ph_ * .062, t_ * .27, gf, gt, gu, gh, edge, dirt, worn, np.cos(th), np.sin(ph_), np.cos(ph_), t_]; C = dict(gf=4, gt=5, gu=6, gh=7, edge=8, dirt=9, worn=10, cos=11, sph=12, cph=13, t=14); g = lambda a, n: a[:, k + C[n]]
    def piece(name, cuts, sleeve, mat, move=None, thick=.0024):
        a, fc = A, F
        if name.startswith('shirt'):
            a = a.copy(); a[:, :3] = relax(a[:, :3], fc, 26)
            for q in cuts: a, fc = clip(a, fc, q(a))
            for _ in (0, 1): e_ = np.sort(np.concatenate([fc[:, [0, 1]], fc[:, [1, 2]], fc[:, [2, 0]]]), 1); u_, i_ = np.unique(e_, axis=0, return_inverse=True); i_ = i_.reshape(3, -1) + len(a); a = np.concatenate([a, a[u_].mean(1)]); fc = np.concatenate([np.c_[fc[:, 0], i_[0], i_[2]], np.c_[fc[:, 1], i_[1], i_[0]], np.c_[fc[:, 2], i_[2], i_[1]], i_.T])
            a[:, :3] = relax(a[:, :3], fc, 10); cuts = ()
        for q in cuts: a, fc = clip(a, fc, q(a))
        P = a[:, :3]; nn = vnorm(P, fc); shd = np.clip(g(a, 'edge') * .35 + g(a, 'dirt'), 0, 1); key = {'shirt_under': 'gu', 'shirt_front': 'gt'}.get(name)
        if key: e_ = g(a, key) / mm; shd = sum(.55 * np.exp(-((e_ - d_ + .1) / .45) ** 2) for d_, _ in pl) + .25 * g(a, 'dirt')
        if move is not None: P = move(a, P, nn, fc)
        o = s.add(name, P, fc, a[:, k + 2 * sleeve:k + 2 * sleeve + 2], mat, a[:, 3:k], thick, 0 if key else 1, dict(shade=np.clip(shd, 0, 1), worn=g(a, 'worn'))); q = a[fc]
        if key: return o
        if not sleeve: flat(o, np.where(q[:, :, k + C['cos']].mean(1) > 0, 1, 2) if name == 'coat_body' else np.ones(len(q)), P[:, 2])
        else: z = np.arctan2(q[:, :, k + C['sph']].mean(1), q[:, :, k + C['cph']].mean(1)); flat(o, np.where(np.abs(z) > 1.57, np.sign(z), 0), -g(a, 't'))
        return o
    def cap(a, P, nn, fc): e = g(a, 'gh'); o = (.0085 if s.male else .0014) * (1 - ss(-.010, .016, e)) * ss(.0, .5, 1 - ss(wl - 40, wl - 14, s.y(P))); o = o - .0055 * ss(wl - 2.5, wl + 1.5, s.y(P)); return P + nn * o[:, None]
    lowc = lambda a: a[:, 2] - s.Z(wl + 6); piece('coat_body', [lambda a: g(a, 'gf'), lambda a: g(a, 'gh') + (.010 if s.male else .003), lowc], 0, M['silk'], cap, .0032); piece('coat_sleeves', [lambda a: -g(a, 'gh') + .006, lambda a: np.where(g(a, 't') > .5, cf - g(a, 't'), .5)], 1, M['silk'])
    pl = c['pleat']; mm = s.mm
    pl = [(a_, b_ * 1.15) for a_, b_ in pl]
    def folds(deep, key):
        def mv(a, P, nn, fc):
            e = g(a, key) / mm; o = np.full(len(P), deep); low_ = ss(wl - 34, wl - 4, s.y(P))
            for d, h in pl: o = o - h * ss(d - .5, d + .25, e) * (1 - ss(d + 1.5, d + 7, e)) + h * .7 * np.exp(-((e - d + 1.) / .9) ** 2)
            o = o + .0011 * low_ * np.sin(P[:, 0] / mm * 1.9 + e * .25) + .0005 * np.sin(e * 1.5 + s.y(P) * .06); Q = P + nn * o[:, None]; return Q + relax(s.out(Q, .0016) - Q, fc, 1)
        return mv
    inside_ = lambda a: .034 - g(a, 'gf'); fronty = lambda a: g(a, 'cos') + .10
    piece('shirt_under', [lambda a: g(a, 'gu'), inside_, fronty, lowc], 0, M['ivory'], folds(-.0088, 'gu'), .0016); piece('shirt_front', [lambda a: g(a, 'gt'), inside_, fronty, lowc], 0, M['ivory'], folds(-.0048, 'gt'), .0016)
    # bands
    pth = three(0, 0, (PR, PL), (NR, NL), (SR, SL)); Q, n_ = strip(s, 'coat_band', pth, c['band'] * mm, .0022, .0036, M['band'], tree, .0085); tr = []
    for v_, r_ in ((.80, .0011), (-.93, .0010)) if s.male else ((.72, .0014), (-.93, .0010)): i = (v_ + 1) / 2 * (Q.shape[1] - 1); a_ = int(i); z = i - a_; q = Q[:, a_] * (1 - z) + Q[:, min(a_ + 1, Q.shape[1] - 1)] * z + n_[:, a_] * .0022; tr.append(tube(q, r_, 7))
    V_, F_, U_ = join(tr); s.add('coat_trim', V_, F_, U_, M['trim'], None, 0)
    pth = three(0, 0, (PU, PT), (NU, NT), (SU, ST)); q_ = np.arange(len(pth[0])) - (len(PU) - 1); ov = ss(-.10, .15, q_ / len(PU)); strip(s, 'shirt_band', pth, c['shband'] * mm, -.0068 * (1 - ov) - .0036 * ov, .0024, M['ivoryband'], tree, .0022, roll=.0016, tuck=False, cut=slice(20, -4))
    # seams: raised piping round each armhole and down the back
    pv = s.parts['coat_sleeves'].data; q = np.empty(len(pv.vertices) * 3); pv.vertices.foreach_get('co', q); q = q.reshape(-1, 3); f_ = np.array([p_.vertices[:] for p_ in pv.polygons]); e_, n2 = np.unique(np.sort(np.concatenate([f_[:, [0, 1]], f_[:, [1, 2]], f_[:, [2, 0]]]), 1), axis=0, return_counts=True); rim = np.unique(e_[n2 == 1]); seams = []
    for sx in (1, -1):
        r_ = q[rim]; r_ = r_[(r_[:, 0] * sx > 0) & (np.abs(np.abs(r_[:, 0]) - np.abs(s.X(hole(s.y(r_)) + c['ax']))) < .012) & (s.y(r_) < ylast + 14)]; m_ = r_.mean(0); an = np.arctan2(r_[:, 2] - m_[2], r_[:, 1] - m_[1]); g_ = np.linspace(-math.pi, math.pi, 73)[:-1]; w_ = np.exp(-((an[None] - g_[:, None] + math.pi) % (2 * math.pi) - math.pi) ** 2 / .004); P_ = (w_ @ r_) / w_.sum(1, keepdims=True).clip(1e-9); P_ = P_[w_.sum(1) > .5]
        for _ in range(3): P_ = (np.roll(P_, 1, 0) + 2 * P_ + np.roll(P_, -1, 0)) / 4
        P_ = resample(np.r_[P_, P_[:1]], .004); P_ = np.array([(lambda h: np.array(h[0]) + np.array(h[1]) * .0010)(tree.find_nearest(Vector(v))) for v in P_]); seams.append(tube(P_, .0016, 8))
    zz = np.linspace(s.Z(100 if s.male else 97), s.Z(wl - 1), 90); P_ = [tree.ray_cast(Vector((0, .6, z_)), Vector((0, -1, 0)))[0] for z_ in zz]; P_ = np.array([v for v in P_ if v is not None]); P_[:, 1] += .0002; seams.append(tube(P_, .0010, 6)); V_, F_, U_ = join(seams); s.add('coat_seams', V_, F_, U_, M['silkplain'], None, 0, 1)
    # cuffs: two lines of piping and the clouds
    tr, em = [], []; cx, cy = c['cuffc']; sa, ca = c['cuffd']
    for p in ('Left', 'Right'):
        L2 = np.linalg.norm(J[p + 'Hand'] - J[p + 'ForeArm']); a = np.linspace(0, 2 * math.pi, 97)
        for back_, r_ in ((.7, .0012), (2.0, .0009)): P_, N_, sx = armpt(s, p, np.full(97, cf - back_ * mm / L2), a, tree); tr.append(tube(P_ + N_ * .0016, r_, 7))
        sx = 1 if p == 'Left' else -1; u = (J[p + 'Hand'] - J[p + 'ForeArm']) / L2; e1 = np.array([sx, 0, 0]) - u * u[0] * sx; e1 /= np.linalg.norm(e1); e2 = np.cross(u, e1) * sx; f0 = math.atan2(-e2[1], -e1[1]); sg = np.sign(f0)
        for half in (0, math.pi):
            ac_ = lambda x, y: ((x - cx) * ca + (y - cy) * sa) * 1.12 * mm / .0445; ng = beside(c['cemb']); em.append(stitched(s, 'cufff', (cx - 14, cx + 28, cy - 40, cy + 6), lambda x, y: armpt(s, p, cf - ((x - cx) * sa - (y - cy) * ca) * mm / L2, f0 + half + (1 if not half else -1) * sg * ac_(x, y), tree)[:2], lambda x, y: np.minimum(ng(x, y), .5 + 3 * (.86 - np.abs(ac_(x, y))))))
        # the outer side of the cuff, as the profile draws it
        ce = J[p + 'ForeArm'] + u * L2 * (cf - 1) + core(s, p, np.array([cf]))[0]; kx, ky = c['cuffp']
        def at(x, y):
            P_, N_, g_ = np.zeros((x.size, 3)), np.tile([sx, 0., 0.], (x.size, 1)), np.full(x.size, -9.)
            for i, (a_, b_) in enumerate(zip(x.ravel(), y.ravel())):
                h = tree.ray_cast(Vector((sx, ce[1] - (a_ - kx) * mm, ce[2] - (b_ - ky) * mm)), Vector((-sx, 0, 0)))
                if h[0]: P_[i] = h[0]; nn = np.array(h[1]); N_[i] = nn if nn[0] * sx > 0 else -nn; w_ = P_[i] - ce; al = -(w_ @ u) / mm; w_ = w_ - u * (w_ @ u); g_[i] = min(.5 + .5 * (al - 4.4), .5 + .5 * (27 - al), .5 + 3.5 * ((w_ @ e1) / np.linalg.norm(w_) - .66))
            return P_, N_, g_
        em.append(stitched(s, 'cuffs', (kx - 32, kx + 16, ky - 36, ky + 8), lambda x, y: at(x, y)[:2], lambda x, y: at(x, y)[2].reshape(x.shape), step=.3))
    V_, F_, U_ = join(tr); s.add('coat_trim_cuffs', V_, F_, U_, M['trim'], None, 0); sew(s, 'emb_cuffs', em, M['satin'])
def cord(P, N, w, lift=.0014, tall=.52, m=11):
    """one stroke of raised satin stitch: a tapered, rounded cord with two sunk lines, sewn down on the cloth"""
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; k = max(8, int(L[-1] / .0014)); u = np.linspace(0, L[-1], k); P, N = pc(np.c_[L + np.arange(len(L)) * 1e-9, P], u), pc(np.c_[L + np.arange(len(L)) * 1e-9, N], u)
    for _ in range(6): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4; N[1:-1] = (N[:-2] + 2 * N[1:-1] + N[2:]) / 4
    N /= np.linalg.norm(N, axis=1, keepdims=True); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True).clip(1e-9); B = np.cross(N, T); B /= np.linalg.norm(B, axis=1, keepdims=True).clip(1e-9); z = u / L[-1]; W = w * (.30 + .70 * ss(0, .30, z)) * (.42 + .58 * ss(0, .22, 1 - z)) * np.sqrt(np.clip(np.minimum(u, L[-1] - u) / (w * .8), .02, 1)); a = np.linspace(-1, 1, m); h = np.sqrt(np.clip(1 - np.abs(a) ** 2.4, 0, 1)); h = h - .17 * np.exp(-((np.abs(a) - .36) / .13) ** 2)
    V = P[:, None] + B[:, None] * (a[None] * W[:, None])[..., None] + N[:, None] * (lift - .0022 + (h[None] * W[:, None] * tall + .0022 * np.minimum(1, h * 3)[None]))[..., None]; return V.reshape(-1, 3), grid(V), np.stack(np.broadcast_arrays(u[:, None], a[None] * w), -1).reshape(-1, 2)
def wraps(s, M):
    """linen wound round each wrist, edge over edge"""
    c = s.c; J = s.f.J; t0, t1 = c['cuff'] - .07, 2.17 if s.male else 2.12; r0, r1 = (.0345, .0305) if s.male else (.0325, .0280)
    for p in ('Left', 'Right'):
        b, h = J[p + 'ForeArm'], J[p + 'Hand']; u = h - b; L = np.linalg.norm(u); u /= L; sx = 1 if p == 'Left' else -1; e1 = np.array([sx, 0, 0]) - u * u[0] * sx; e1 /= np.linalg.norm(e1); e2 = np.cross(u, e1) * sx; th = np.linspace(0, 2 * math.pi, 145)[:-1]; z = np.linspace(0, 1, 130); Z, T = np.meshgrid(z, th, indexing='ij'); q = Z * 7.2 + .55 * np.sin(T + sx) + .22 * np.sin(2 * T + 1) + .16 * noise(np.stack([np.sin(T), np.cos(T), Z * 3], -1).reshape(-1, 3), 9 + sx, 1.6).reshape(Z.shape); ly = q % 1; r = r0 + (r1 - r0) * Z + .0021 * (1 - ly) * ss(0, .07, ly) + .0006 * np.sin(ly * 9 + 3 * T); g = (t0 - 1 + (t1 - t0) * Z + .035 * np.sin(T + .6) * Z) * L; mid_ = core(s, p, 1 + g / L)
        Q = b + mid_ + g[..., None] * u + (np.cos(T) * r * .97)[..., None] * e1 + (np.sin(T) * r * 1.03)[..., None] * e2; tail_ = ss(.965, 1, Z); Q = Q - ((np.cos(T) * .0022 * tail_)[..., None] * e1 + (np.sin(T) * .0022 * tail_)[..., None] * e2); base = b + mid_ + g[..., None] * u; O = s.out(Q.reshape(-1, 3), .0022).reshape(Q.shape) - Q; O[..., :] = np.linalg.norm(O, axis=-1, keepdims=True) * (Q - base) / np.linalg.norm(Q - base, axis=-1, keepdims=True)
        for _ in range(16): O[1:-1] = (O[:-2] + 2 * O[1:-1] + O[2:]) / 4; O = (np.roll(O, 1, 1) + 2 * O + np.roll(O, -1, 1)) / 4
        Q = Q + O * 1.15; s.add('wrist_' + p[0], Q.reshape(-1, 3), grid(Q, True) if sx < 0 else grid(Q, True)[:, ::-1], np.stack([T * .033, Z * (t1 - t0) * L], -1).reshape(-1, 2), M['wristwrap'], None, .0018, 1, dict(shade=np.clip(.60 * np.exp(-(ly / .10) ** 2) + .35 * np.exp(-((1 - ly) / .07) ** 2), 0, 1).ravel()), period=np.full(Q.size // 3, 2 * math.pi * .033))
class Panel: pass
def panel(s, name, tab, a0, a1, hem, lift, seed, mat, n=11, amp=.0045, gather=.0035, wave=None, damp=.88, seam=None, sim=True, stiff=None):
    """one hanging piece of cloth. a0, a1: its two edges as (y, degrees round the body); hem: (degrees, y)"""
    c = s.c; top = tab[0][0]; hd = np.array(hem, float); hd = hd[np.argsort(hd[:, 0])]; e0, e1 = np.array(a0, float), np.array(a1, float); A0 = lambda y: np.interp(y, e0[:, 0], e0[:, 1]); A1 = lambda y: np.interp(y, e1[:, 0], e1[:, 1]); nc = int(abs(A1(999) - A0(999)) * RAD * .235 / .0034); nr = 120; q = np.linspace(0, 1, nc); hh = pc(hd, A0(999) + (A1(999) - A0(999)) * q)[:, 0] if len(hd) > 1 else np.full(nc, hd[0, 1]); v = np.linspace(0, 1, nr)[:, None]; Y = top + (hh - top) * v; t = (A0(Y) + (A1(Y) - A0(Y)) * q) * RAD; k = ss(top + 5, top + 75, Y); fo = fold1(t + .04 * np.sin(Y * .03 + seed), seed, n, .11) - .55; ga = fold1(t, seed + 5, 30, .036) - .5
    P = ring(s, tab, Y, t, 2.2); nn = radial(P, s); lift = lift + (.15 - 1) * max(lift + .004, 0) * (1 - ss(top + 1, top + 14, Y)); gather = gather * (.25 + .75 * ss(top + 2, top + 9, Y)); P = P + nn * (lift + gather * ga * (1 - ss(top + 14, top + 50, Y)) + amp * fo * k + (wave(q, v) if wave else 0))[..., None]
    def tent(d, k=13):
        """a hanging length bridges what stands out behind it: the largest push nearby, eased off"""
        d = np.maximum(d, 0)
        for ax_ in (0, 1): pad = np.pad(d, [(k, k) if i == ax_ else (0, 0) for i in (0, 1)], mode='edge'); d = np.max([np.roll(pad, j, ax_) for j in range(-k, k + 1)], 0); d = d[k:-k] if ax_ == 0 else d[:, k:-k]
        for _ in range(60): q_ = np.pad(d, 1, mode='edge'); d = (q_[:-2, 1:-1] + q_[2:, 1:-1] + q_[1:-1, :-2] + q_[1:-1, 2:]) / 4
        return d[..., None]
    if not sim: O = s.out(s.out(P.reshape(-1, 3), .006), .0075, s.legs).reshape(P.shape); P = P + nn * tent(((O - P) * nn).sum(-1))
    for _ in range(4 if sim else 0):
        O = s.out(s.out(P.reshape(-1, 3), .006), .0065, s.legs).reshape(P.shape); D = O - P
        for _ in range(10): D[1:-1] = (D[:-2] + 2 * D[1:-1] + D[2:]) / 4; D[:, 1:-1] = (D[:, :-2] + 2 * D[:, 1:-1] + D[:, 2:]) / 4
        P = P + D
    nr_, nc_ = 46, max(12, int(nc * .55)); ir, ic = np.linspace(0, nr - 1, nr_), np.linspace(0, nc - 1, nc_); C = P[np.round(ir).astype(int)][:, np.round(ic).astype(int)]; vv = np.broadcast_to(np.linspace(0, 1, nr_)[:, None], (nr_, nc_)); wide = 1 + .10 * (1 - ss(0, .45, vv)) + .06; ax = np.array([0, float(s.section(tab, top + 40)[1])]); R = C.copy(); R[..., :2] = ax + (C[..., :2] - ax) * wide[..., None]; R[..., 2] = C[:1, :, 2] + (C[..., 2] - C[:1, :, 2]) * 1.01; pn = np.maximum(1 - ss(.02, .075, vv), .012 + .02 * ss(.8, 1, vv)); G = grid(C); Fq = np.concatenate([G[:, [0, 1, 2]], G[:, [0, 2, 3]]])
    clr = lambda P_, gap, tr, most: (lambda D: D * np.minimum(1, most / np.linalg.norm(D, axis=-1, keepdims=True).clip(1e-6)))(s.out(P_.reshape(-1, 3), gap, tr).reshape(P_.shape) - P_)
    near = [(tr, sh) for tr, sh, rng_ in s.laid if any(rng_[0] + k_ < t.max() + .1 and rng_[1] + k_ > t.min() - .1 for k_ in (-2 * math.pi, 0, 2 * math.pi))]
    D_ = C
    for q_, b_ in ((6, .8), (9, .7), (7, 1.1), (12, .5)) if sim else ():      # a start the solver cannot settle comes back unmoved: try again a little softer or finer
        try: D_ = drape(C.reshape(-1, 3), Fq, pn.ravel(), [(s.V, s.F, .004), (*s.legs_, .002)], rest=R.reshape(-1, 3), frames=36, bend=b_, quality=q_).reshape(C.shape)
        except AssertionError: D_ = C
        if np.abs(D_ - C).max() > 1e-4: break
        print('  AGAIN', name, flush=True)
        np.savez(f'C:/Users/keife/Project/art-tools/human-base/drape-cache/stuck_{s.f.sex}_{name}.npz', C=C, R=R, pn=pn, F=Fq, bv=s.V, bf=s.F, lv=s.legs_[0], lf=s.legs_[1])
    E = (D_ - C) * (1. if s.male else .5); E = E - .92 * sag(E, 60) * [1, 1, 1.05]; ed = np.minimum(np.arange(nc_), np.arange(nc_)[::-1]) / nc_ * abs(A1(999) - A0(999)) * RAD; E = E * ((1 - damp) + damp * ss(0, .22, ed))[None, :, None]; P = P + upsample(E, nr, nc)
    for tr, _ in near:
        if not sim: D = clr(P, .0050, tr, .03); P = P + nn * tent((D * nn).sum(-1)); continue
        D = clr(P, .0040, tr, .022)
        for _ in range(5): D[1:-1] = (D[:-2] + 2 * D[1:-1] + D[2:]) / 4; D[:, 1:-1] = (D[:, :-2] + 2 * D[:, 1:-1] + D[:, 2:]) / 4
        P = P + D * 1.1
    G4 = grid(P[::2, ::2]); q2 = P[::2, ::2].reshape(-1, 3); s.laid.append((BVHTree.FromPolygons([Vector(x) for x in q2], G4.tolist()), (D_.reshape(-1, 3), Fq, .003), (float(t.min()), float(t.max())))); sm = P.copy()
    for _ in range(60): sm[1:-1] = (sm[:-2] + 2 * sm[1:-1] + sm[2:]) / 4; sm[:, 1:-1] = (sm[:, :-2] + 2 * sm[:, 1:-1] + sm[:, 2:]) / 4
    if stiff is not None: w_ = stiff * ss(278, 312, Y) * (ss(24, 40, np.abs(t) / RAD) if name.startswith('front') else 1.); P = P + (sm - P) * w_[..., None]      # the sewn clouds stiffen the cloth under them
    if sim:      # a faced edge hangs in one clean line, and the cloth lies calm where the belt holds it
        if not s.male: P = P + (sm - P) * (.75 * (1 - ss(top + 8, top + 30, Y)))[..., None]
        a_ = np.concatenate([np.zeros((nr, 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=-1), 1)], 1)
        for side, d_ in ((0, a_), (-1, a_[:, -1:] - a_)):
            c0 = P[:, side].copy(); c1 = c0.copy()
            for _ in range(900): c1[1:-1] = (c1[:-2] + 2 * c1[1:-1] + c1[2:]) / 4
            P = P + (c1 - c0)[:, None] * (np.exp(-(d_ / .03) ** 2) * ss(top + 10, top + 34, Y))[..., None]
    fo = ((P - sm) * nn).sum(-1) / .0035; arc = np.concatenate([np.zeros((nr, 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=-1), 1)], 1); arc0 = arc[-1] - arc[-1].mean(); sh = .45 * (1 - ss(top + 5, top + 15, Y)) + np.clip(-fo, 0, 1.4) * .45
    if seam is not None: sh = np.maximum(sh, .5 * np.exp(-(((hh - Y) - seam) * s.mm / .0011) ** 2))
    s.add('skirt_' + name, P.reshape(-1, 3), grid(P), np.stack(np.broadcast_arrays(arc0[None], s.Z(Y)), -1).reshape(-1, 2), mat, None, .0026, 1, dict(shade=np.clip(sh, 0, .85).ravel(), worn=(np.clip(fo, 0, 1.2) * .30).ravel())); G = grid(P); N = vnorm(P.reshape(-1, 3), np.concatenate([G[:, [0, 1, 2]], G[:, [0, 2, 3]]])).reshape(P.shape); N *= np.sign((N * nn).sum(-1).mean()); r = Panel(); r.P, r.N, r.Y, r.hh, r.q, r.top, r.arc = P, N, Y, hh, q, top, arc; return r
def on(r, q, v):
    """a point of the panel and which way it faces, q across, v down"""
    n, m = r.P.shape[:2]; a, b = np.clip(v, 0, 1) * (n - 1.001), np.clip(q, 0, 1) * (m - 1.001); i, j = a.astype(int), b.astype(int); x, y = (a - i)[:, None], (b - j)[:, None]; g = lambda A: (A[i, j] * (1 - x) + A[i + 1, j] * x) * (1 - y) + (A[i, j + 1] * (1 - x) + A[i + 1, j + 1] * x) * y; return g(r.P), g(r.N)
def border(s, r, edges, d, dh, y0):
    """a line sewn along the open edges and the hem, d px in from the edge, dh px over the hem"""
    mm = s.mm; m = len(r.q); vs = lambda q, h: (np.interp(q, r.q, r.hh) - h - r.top) / (np.interp(q, r.q, r.hh) - r.top)
    def col(v, left): i = np.clip((v * (len(r.arc) - 1)).astype(int), 0, len(r.arc) - 1); return np.array([np.interp(d * mm if left else r.arc[k, -1] - d * mm, r.arc[k], r.q) for k in i])
    q, v = [], []; h0, h1 = 0., 1.
    if 'a' in edges: z = np.linspace((y0 - r.top) / (r.hh[0] - r.top), vs(np.zeros(1), dh)[0], 70); q.append(col(z, True)); v.append(z); h0 = q[-1][-1]
    z1 = np.linspace((y0 - r.top) / (r.hh[-1] - r.top), vs(np.ones(1), dh)[0], 70); c1 = col(z1, False); h1 = c1[-1] if 'b' in edges else 1.
    h = np.linspace(h0, h1, 160)[1:-1]; q.append(h); v.append(vs(h, dh))
    if 'b' in edges: q.append(c1[::-1]); v.append(z1[::-1])
    return on(r, np.concatenate(q), np.concatenate(v))
REG = dict(front=(184, 298), back=(184, 814), cufff=(136, 150), cuffs=(1230, 150)); INK = {}
def ink(s, key):
    """the drawn embroidery, cut out of the sheet by emb.mjs: 0 cloth, 1 thread, six dots to a px"""
    n = f'{s.sex}_{key}'
    if n not in INK: im = bpy.data.images.load(f'{HERE}/emb/{n}.png'); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); INK[n] = a.reshape(h, w, 4)[::-1, :, 0].copy(); bpy.data.images.remove(im)
    return INK[n]
def blobs(M):
    """how large the connected piece is that each cell belongs to"""
    h, w = M.shape; f = M.ravel().tolist(); out = np.zeros(h * w); seen = [False] * (h * w)
    for a in range(h * w):
        if not f[a] or seen[a]: continue
        q = [a]; seen[a] = True
        for p in q:
            x = p % w
            for t in ((p - 1) if x else -1, (p + 1) if x < w - 1 else -1, p - w, p + w):
                if 0 <= t < h * w and f[t] and not seen[t]: seen[t] = True; q.append(t)
        out[q] = len(q)
    return out.reshape(h, w)
def stitched(s, key, box, place, gate=None, dy=0., tall=.0021, lift=.0012, step=.25, shape=None):
    """raised satin embroidery with the drawing's own outline. box: x0, x1, y0, y1 in the sheet; gate(x, y): how sure this spot belongs here, .5 is the edge; place(x, y): the cloth there and its normal"""
    A = ink(s, key); ox, oy = REG[key]; oy += dy; H_, W_ = A.shape; B = A.copy()
    for _ in range(9): B[1:-1] = (B[:-2] + 2 * B[1:-1] + B[2:]) / 4; B[:, 1:-1] = (B[:, :-2] + 2 * B[:, 1:-1] + B[:, 2:]) / 4
    def look(T, x, y): u, v = ((x - ox) * 6 - .5).clip(0, W_ - 1.01), ((y - oy) * 6 - .5).clip(0, H_ - 1.01); i, j = v.astype(int), u.astype(int); p, q = v - i, u - j; return (T[i, j] * (1 - q) + T[i, j + 1] * q) * (1 - p) + (T[i + 1, j] * (1 - q) + T[i + 1, j + 1] * q) * p
    x, y = np.meshgrid(np.arange(box[0], box[1], step), np.arange(box[2], box[3], step)); Sh = A + .45 * (A - B) - .03 if shape is None else shape(A); f = lambda x, y: np.minimum(look(Sh, x, y), gate(x, y) if gate else 9.) - .5; v = f(x, y); n, m = v.shape; ins = v > 0; ins = ins | (blobs(~ins) < 2.6 / step ** 2) & ~ins      # pinholes are closed
    v = np.where(ins, np.maximum(v, .02), v); c = ins[:-1, :-1] | ins[1:, :-1] | ins[:-1, 1:] | ins[1:, 1:]
    c &= blobs(c) > 3.2 / step ** 2      # crumbs of thread go
    ii, jj = np.where(c); I = np.arange(n * m).reshape(n, m); F = np.c_[I[ii, jj], I[ii + 1, jj], I[ii + 1, jj + 1], I[ii, jj + 1]]
    if not len(F): return None
    us, F = np.unique(F, return_inverse=True); F = F.reshape(-1, 4); x, y, v = x.ravel()[us], y.ravel()[us], v.ravel()[us]; x0, y0 = x.copy(), y.copy(); rim = v <= 0; e = .08
    for _ in range(5): w = f(x, y); gx, gy = (f(x + e, y) - f(x - e, y)) / (2 * e), (f(x, y + e) - f(x, y - e)) / (2 * e); g2 = np.maximum(gx ** 2 + gy ** 2, .02); x = np.where(rim, x - .8 * w * gx / g2, x).clip(x0 - 1.1 * step, x0 + 1.1 * step); y = np.where(rim, y - .8 * w * gy / g2, y).clip(y0 - 1.1 * step, y0 + 1.1 * step)
    E = np.unique(np.sort(np.concatenate([F[:, [i, (i + 1) % 4]] for i in range(4)]), 1), axis=0); nv = len(x); Er = E[rim[E].all(1)]
    def ease(T, e, lam, n):
        d_ = np.bincount(e.ravel(), minlength=nv).clip(1)[:, None]; has = np.bincount(e.ravel(), minlength=nv)[:, None] > 0
        for _ in range(n): a = np.zeros_like(T); np.add.at(a, e[:, 0], T[e[:, 1]]); np.add.at(a, e[:, 1], T[e[:, 0]]); T = np.where(has, T + lam * (a / d_ - T), T)
        return T
    xy = np.c_[x, y]; r_ = ease(xy, Er, .5, 7); xy = np.where(rim[:, None], r_, xy); t_ = ease(xy, E, .5, 2); xy = np.where(rim[:, None], xy, t_); x, y = xy.T
    from mathutils.kdtree import KDTree
    k = KDTree(int(rim.sum())); [k.insert((a, b, 0), i) for i, (a, b) in enumerate(zip(x[rim], y[rim]))]; k.balance(); d = np.array([k.find((a, b, 0))[2] for a, b in zip(x, y)]); d[rim] = 0; L, Lm = look(A, x, y), look(B, x, y); dome = np.sqrt(np.clip(1 - (1 - np.minimum(d / 1.25, 1)) ** 2, 0, 1)); dip = np.clip((Lm - L + .01) / .12, 0, 1) * ss(.35, .9, d); P, N = place(x, y); N = ease(N, E, .6, 14); N /= np.linalg.norm(N, axis=1, keepdims=True).clip(1e-9); P = ease(P, E, .5, 5); V = P + N * ease(np.where(rim, -.0006, lift + tall * dome - .0016 * dip)[:, None], E, .4, 1)
    a_, b_, c_ = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; F = F[:, ::-1] if (np.cross(b_ - a_, c_ - a_) * N[F[:, 0]]).sum() < 0 else F; return V, F, np.c_[x * .8 + y * .6, y * .8 - x * .6] * s.mm, np.clip(dip * .9 + .30 * (1 - ss(0, .5, d)) + (0 if shape is None else .62 * (1 - ss(.25, .80, L))), 0, 1)
def beside(S, slack=2.3):
    """only the strokes traced for this panel, not the piping or the cloth beside them"""
    P = np.concatenate([np.c_[trace(p), np.full(len(trace(p)), w)] for p, w in S]); return lambda x, y: .5 + .5 * (slack + (P[None, :, 2] - np.hypot(x.ravel()[:, None] - P[None, :, 0], y.ravel()[:, None] - P[None, :, 1])).max(1)).reshape(x.shape) if x.size < 4000 else np.concatenate([near_(P, a, b, slack) for a, b in zip(np.array_split(x.ravel(), x.size // 3000 + 1), np.array_split(y.ravel(), x.size // 3000 + 1))]).reshape(x.shape)
def near_(P, x, y, slack): return .5 + .5 * (slack + (P[None, :, 2] - np.hypot(x[:, None] - P[None, :, 0], y[:, None] - P[None, :, 1])).max(1))
def clouds(s, r, S, fr, turned, blend=.45, y_off=0., key='front'):
    """the drawn clouds carried onto a panel. Its outer edge in the drawing is the panel's outer edge; between, half way between straight projection and true width of the cloth"""
    xs, xi = np.array(fr['slit'], float), np.array(fr['inn'], float); qq = np.linspace(0, 1, len(r.q)); lo = int(len(r.P) * .55); x = np.abs(r.P[lo:, :, 0])
    if turned: x = x[:, ::-1]
    x = (x[:, :1] - x) / (x[:, :1] - x[:, -1:]); g = np.linspace(0, 1, 201); f_ = np.polyval(np.polyfit(np.tile(qq, len(x)), x.ravel(), 3), g); f_ = np.maximum.accumulate((f_ - f_[0]) / (f_[-1] - f_[0])) + g * 1e-6; pr = lambda a: np.interp(a, f_, g)      # one smooth projection for the whole hem, or every fold bends the strokes
    def place(x, y):
        ex = lambda T: T[0, 1] + (T[-1, 1] - T[0, 1]) * (y - T[0, 0]) / (T[-1, 0] - T[0, 0]); a = np.clip((x - ex(xs)) / (ex(xi) - ex(xs)), 0, 1.); b_ = blend + (1 - blend) * a; q = (1 - b_) * np.clip((x - ex(xs)) * s.mm * 1.12 / np.interp(y + y_off, r.Y[:, 0], r.arc[:, -1]), 0, 1) + b_ * pr(a); q = 1 - q if turned else q
        return on(r, q, (y + y_off - r.top) / (np.interp(q, r.q, r.hh) - r.top))
    p = np.concatenate([np.array(p_) for p_, _ in S]); lim = max(fr['inn'][0][1], fr['inn'][-1][1]) - (0 if key == 'back' else 2.2); return [stitched(s, key, (p[:, 0].min() - 4, min(p[:, 0].max() + 4, lim), p[:, 1].min() - 4, p[:, 1].max() + 4), place, beside(S), dy=-512. + (s.c['sheet']['front'][1] - s.c['sheet']['back'][1] + 512.) if key == 'back' else 0.)]
def sew(s, name, L, mat):
    L = [q for q in L if q is not None]; V, F, U = join([q[:3] for q in L]); s.add(name, V, F, U, mat, None, 0, 0, dict(shade=np.concatenate([q[3] for q in L])))
def skirts(s, M):
    c = s.c; s.laid = []; S, G = c['skirt'], c['gore']; neg = lambda T: [(y, -a) for y, a in T]; em, tr = [], []; d, rt = c['trim'][0], .0013 if s.male else .0015; dh = c['hemtrim']; fr, bk, go, inn, un = c['front'], c['back'], c['gores'], c['inner'], c['under']; w = lambda a: [(0, a), (999, a)]
    r = panel(s, 'under', S, w(un['a'][0]), w(un['a'][1]), un['hem'], -.0165, 51, M['silk'], amp=.0015, sim=False); half = lambda q0, q1: Panel(); tr.append(border(s, r, '', d, dh, 300))
    for p, sx in (('L', 1), ('R', -1)) if s.male else (): a0, a1 = go['a']; h = go['hem']; r_ = panel(s, 'gore_' + p, G, w(sx * a0) if sx > 0 else w(-a1), w(sx * a1) if sx > 0 else w(-a0), [(sx * a, y) for a, y in h], -.010, 52 + sx, M['silk'], n=5, amp=.0015, sim=False); tr.append(border(s, r_, 'ab' if s.male else '', d, dh, 262 if s.male else 240))
    back0 = [(y, a) for y, a in bk['slit']]; back1 = [(y, 360 - a) for y, a in bk['slit']]; hem = bk['hem'] + [(360 - a, y) for a, y in bk['hem'][-2::-1]]; rb = panel(s, 'back', S, back0, back1, hem, .0010, 54, M['silk'], n=14 if s.male else 8, amp=.0065 if s.male else .0036, gather=.0055 if s.male else .0040, damp=.93, stiff=.6); tr.append(border(s, rb, 'ab', d, dh, 262 if s.male else 236))
    # the ivory length: his falls almost flat, hers in box pleats
    wave = (lambda q, v: .0045 * ss(.05, .5, v) * np.sin(q * 6 * math.pi + .6) + .002 * (1 - ss(.02, .2, v)) * np.sin(q * 60)) if s.male else (lambda q, v: .0042 * ss(-.05, .35, v) * np.tanh(2.6 * np.sin(q * 9.5 * math.pi + 1.1)))
    panel(s, 'inner', S, w(inn['a'][0]), w(inn['a'][1]), [(-90, inn['hem']), (90, inn['hem'])], -.0060, 55, M['ivory'], n=8, amp=.002, gather=.0025, wave=wave, seam=8.5 if s.male else None, sim=False)
    for p, sx in (('L', 1), ('R', -1)):
        ie = [(y, (l if sx > 0 else rr)) for y, rr, l in fr['inner']]; se = [(y, sx * a) for y, a in fr['slit']]; r_ = panel(s, 'front_' + p, S, ie if sx > 0 else se, se if sx > 0 else ie, [(sx * a, y) for a, y in fr['hem']], .0045, 56 + sx, M['silk'], n=13 if s.male else 8, amp=.0070 if s.male else .0042, gather=.0060 if s.male else .0042, damp=.93, stiff=.75); tr.append(border(s, r_, 'ab', d, dh, c['skirt'][0][0] + 3)); em += clouds(s, r_, c['emb'], c['frame'], sx > 0)
    # back: half a drawing each side of the seam. The far half is the same panel read the other way
    for flip_ in (False, True):
        b = Panel(); m = len(rb.q) // 2 + 1; k = slice(None, m) if not flip_ else slice(-m, None); b.P, b.N, b.Y, b.hh, b.top = rb.P[:, k], rb.N[:, k], rb.Y[:, k], rb.hh[k], rb.top; b.arc = rb.arc[:, k] - rb.arc[:, k][:, :1]; b.q = np.linspace(0, 1, m); em += clouds(s, b, c['bemb'], c['bframe'], flip_, key='back')
        u = Panel(); m = len(r.q) // 2 + 1; k = slice(None, m) if flip_ else slice(-m, None); u.P, u.N, u.Y, u.hh, u.top = r.P[:, k], r.N[:, k], r.Y[:, k], r.hh[k], r.top; u.arc = r.arc[:, k] - r.arc[:, k][:, :1]; u.q = np.linspace(0, 1, m); em += clouds(s, u, [(p_, w_) for p_, w_ in c['bemb'] if min(x for x, _ in p_) > 212], dict(slit=[(300, 219), (372, 215)], inn=c['bframe']['inn']), not flip_, 0., -2., 'back')
    z = np.linspace(.03, .995, 120); P, N = on(rb, np.full(120, .5), z); V, F, U = join([tube(P + N * .0006, .0011, 6)]); s.add('skirt_seam', V, F, U, M['silkplain'], None, 0)
    V, F, U = join([tube(P + N * .0018, rt, 7) for P, N in tr]); s.add('skirt_trim', V, F, U, M['trim'], None, 0); sew(s, 'skirt_clouds', em, M['satin'])
def pants(s, M):
    c = s.c; hy = c['hemy']; dy = hy - 394; leg = [(a, b, 0, d) for a, b, _, d in c['leg']]; y0, y1 = leg[0][0], leg[-1][0]; th = np.linspace(0, 2 * math.pi, 181)[:-1]; ys = np.concatenate([np.linspace(y0, 360, 60, False), np.linspace(360, y1, 80)]); T = pc(leg, ys); C = pc(c['legc'], ys); LV, LF = [], []
    for p, sx in (('L', 1), ('R', -1)):
        Q = np.empty((len(ys), len(th), 3)); a, b = np.sin(th), np.cos(th); r = (np.abs(a) ** 2.25 + np.abs(b) ** 2.25) ** (-1 / 2.25)
        for i, y in enumerate(ys):
            hw, hd = T[i, 0], T[i, 2]; g = ss(hy - 26, hy - 3, y); f = .7 * ss(300, 350, y) * (1 - g) * noise(np.c_[a * 1.1, b * 1.1, np.full(len(th), y * .012)], 31 + sx, 1.7) + (1.5 if s.male else 1.15) * g * (1 - ss(hy - 2, hy + 2, y)) * (np.sin(th * 6 + 1.5 * np.sin(2 * th + sx) + y * .05) * .7 + .5 * np.sin(th * 13 + sx * 2 + 2 * np.sin(th * 2))); inn = max(C[i, 0] - hw + 1, 0) * (1 - ss(335, 352, y)); x = C[i, 0] + (hw + f + np.where(a < 0, inn, 0)) * a * r; x = np.maximum(x, .2) if y < 347 else x; Q[i] = np.c_[sx * x * s.mm, s.Y(C[i, 1]) - (hd + f) * b * r * s.mm, np.full(len(th), s.Z(y))]
        F = grid(Q, True); F = F if sx > 0 else F[:, ::-1]; V = s.out(Q.reshape(-1, 3), .003); nr_, nc_ = 44, 64; Q3 = V.reshape(Q.shape); i0 = int(np.searchsorted(ys, 300)); ir = np.round(np.linspace(i0, len(ys) - 1, nr_)).astype(int); ic = np.round(np.linspace(0, len(th), nc_, endpoint=False)).astype(int); C_ = Q3[ir][:, ic]; yy = ys[ir][:, None] * np.ones(nc_); G = grid(C_, True); G = G if sx > 0 else G[:, ::-1]; Fq = np.concatenate([G[:, [0, 1, 2]], G[:, [0, 2, 3]]]); mx = C_.mean(1, keepdims=True); R = mx + (C_ - mx) * [1.07, 1.07, 1]; R[..., 2] = C_[..., 2] - np.maximum(yy - 330, 0) * s.mm * .06; pn = np.maximum(np.maximum(1 - ss(301, 314, yy), ss(hy - 4, hy, yy)), .03); pn = np.maximum(pn, (np.abs(C_[..., 0]) < .004) * 1.)
        D = drape(C_.reshape(-1, 3), Fq, pn.ravel(), [(s.V, s.F, .002)], rest=R.reshape(-1, 3), frames=36, bend=.6).reshape(C_.shape); E = D - C_; E = E - .85 * sag(E, 40, True); E = np.concatenate([E[:, -3:], E, E[:, :4]], 1); a_ = np.r_[ic[-3:] - len(th), ic, ic[:4] + len(th)]; E1 = np.stack([pc(np.c_[a_, E[i]], np.arange(len(th))) for i in range(nr_)]); E2 = np.stack([pc(np.c_[ir, E1[:, j]], np.arange(len(ys))) for j in range(len(th))], 1); E2[:i0] = 0; V = V + E2.reshape(-1, 3); x_ = V.reshape(Q.shape); sm = x_.copy()
        for _ in range(40): sm = (np.roll(sm, 1, 1) + 2 * sm + np.roll(sm, -1, 1)) / 4; sm[1:-1] = (sm[:-2] + 2 * sm[1:-1] + sm[2:]) / 4
        dd = ((x_ - sm).reshape(-1, 3) * vnorm(V, np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]))).sum(1); LV.append(V); LF.append(F + (0 if sx > 0 else len(V))); sh = .5 * np.exp(-((th - math.pi / 2) * .1 / .0014) ** 2)[None] * np.ones(len(ys))[:, None]; s.add('trousers_' + p, V, F, np.stack(np.broadcast_arrays(th[None] * .10, s.Z(ys)[:, None]), -1).reshape(-1, 2), M['dark'], None, .0024, 1, dict(shade=np.clip(sh.ravel() + np.clip(-dd / .006, 0, .45), 0, 1), worn=np.clip(dd / .005, 0, 1) ** 1.5 * .4), period=np.full(len(V), 2 * math.pi * .10))
    legs_tree(s, LV, LF)
def sash(s, M):
    """one long cloth wound several times: flat edges above and below, soft folds crossing between"""
    c = s.c; b = c['belt']; ys = np.linspace(b[0][0], b[-1][0], 76); th = np.linspace(-math.pi, math.pi, 289)[:-1]; Y, T = np.meshgrid(ys, th, indexing='ij'); v = (Y - ys[0]) / (ys[-1] - ys[0]); mid = ss(.16, .22, v) * (1 - ss(.78, .84, v)); ph = v * 3.6 + .30 * np.sin(T * 2 + .7) * mid + .22 * np.sin(T - 1.1) * mid + .10 * np.sin(5 * T) * mid; ly = ph % 1; f = .0026 * (1 - ly) * ss(0, .12, ly) * mid + .0030 * (ss(-.01, .03, v) * (1 - ss(.15, .175, v)) + ss(.815, .84, v) * (1 - ss(.97, 1.01, v))) + .0008 * np.sin(ph * 11 + T * 3) * mid; P = ring(s, b, Y, T, 2.3); P = P + radial(P, s) * (f + (.0012 if s.male else .0002))[..., None]; D_ = s.out(s.out(P.reshape(-1, 3), .0085), .0032, s.coat_tree).reshape(P.shape) - P
    for _ in range(16): D_[1:-1] = (D_[:-2] + 2 * D_[1:-1] + D_[2:]) / 4; D_ = (np.roll(D_, 1, 1) + 2 * D_ + np.roll(D_, -1, 1)) / 4
    V = (P + D_ * 1.1).reshape(-1, 3)
    s.add('belt', V, grid(P, True), np.stack([T * .14, s.Z(Y)], -1).reshape(-1, 2), M['sash'], None, .003, 1, dict(shade=np.clip(.65 * np.exp(-(ly / .10) ** 2) * mid + .5 * np.exp(-((v - .185) / .018) ** 2) + .5 * np.exp(-((v - .805) / .018) ** 2), 0, .8).ravel(), worn=(.25 * np.exp(-((ly - .2) / .12) ** 2) * mid).ravel()), period=np.full(P.size // 3, 2 * math.pi * .14)); t = BVHTree.FromPolygons([Vector(x) for x in V], grid(P, True).tolist())
    if not s.male:      # two thin cords cross behind the clasp and again at the back
        T_ = np.linspace(-math.pi, math.pi, 260); L_ = []
        for g_ in (1, -1): y_ = 174.4 - g_ * 3.0 * np.sin(T_) + .25 * np.sin(5 * T_); q_ = ring(s, b, y_[None], T_[None], 2.3)[0]; n_ = radial(q_[None], s)[0]; h_ = [t.ray_cast(Vector(a_ + b2 * .03), Vector(-b2)) for a_, b2 in zip(q_, n_)]; L_.append(tube(np.array([np.array(h[0]) + b2 * .0008 if h[0] else a_ for h, a_, b2 in zip(h_, q_, n_)]), .0012, 7))
        V_, F_, U_ = join(L_); s.add('belt_cords', V_, F_, U_, M['cordage'], None, 0)
    # the clasp: a carved jade cloud in a gold rim
    q = c['clasp']; L = np.array(q['lobes'], float); fi = np.linspace(0, 2 * math.pi, 241)[:-1]; dirs = np.c_[np.cos(fi), np.sin(fi)]; rr = np.linspace(0, 14, 1400); inn = np.zeros((240, 1400), bool)
    for x, y, r in L: inn |= (dirs[:, :1] * rr - x) ** 2 + (dirs[:, 1:] * rr - y) ** 2 < r * r
    R = np.array([rr[np.where(a)[0].max()] for a in inn])
    for _ in range(2): R = (np.roll(R, 1) + 6 * R + np.roll(R, -1)) / 8
    h0 = t.ray_cast(Vector((s.X(c['ax'] + q['x']), -1, s.Z(q['y']))), Vector((0, 1, 0))); o = np.array(h0[0]); m = 26; k = np.linspace(0, 1, m); K, A = np.meshgrid(k, fi, indexing='ij'); X = K * R * np.cos(A); Zp = K * R * np.sin(A); dome = np.sqrt(np.clip(1 - K ** 3.2, 0, 1)); hgt = 1.15 * dome
    for i, (x, y, r) in enumerate(L):      # each lobe swells and carries a carved curl
        d = np.hypot(X - x, Zp - y) / r; an = np.arctan2(Zp - y, X - x); hgt += .95 * np.clip(1 - d ** 2, 0, 1) * dome; g = np.abs(((d * 1.25 + an / (2 * math.pi) * (1 if i % 2 else -1)) % 1) - .5); hgt -= .24 * np.exp(-((.5 - g) / .11) ** 2) * (d < .92) * (d > .18) * dome
    bend = lambda x: .5 * (x * s.mm) ** 2 / .105; mk = lambda X, Zp, H: np.stack([o[0] + X * s.mm, o[1] - .0040 - H * s.mm + bend(X), o[2] - Zp * s.mm], -1); Q = mk(X, Zp, hgt); hip = np.zeros(len(s.names)); hip[s.names.index('Spine')] = 1.; W1 = lambda n: np.tile(hip, (n, 1)); s.add('clasp_jade', Q.reshape(-1, 3), grid(Q, True)[:, ::-1], np.stack([X, Zp], -1).reshape(-1, 2) * s.mm, M['jade'], W1(Q.size // 3), 0, 0, dict(shade=np.zeros(Q.size // 3)))
    rows = [(1.02, -1.2), (1.045, .05), (1.03, .35), (.995, .42), (.965, .30), (.95, -.2)]; Q = np.stack([mk(R * np.cos(fi) * a + (a - 1) * 0, R * np.sin(fi) * a, np.full(240, h)) for a, h in rows]); s.add('clasp_rim', Q.reshape(-1, 3), grid(Q, True), np.stack(np.broadcast_arrays(fi[None] * .03, np.arange(len(rows))[:, None] * .002), -1).reshape(-1, 2), M['gold'], W1(Q.size // 3), 0, 1, period=np.full(Q.size // 3, 2 * math.pi * .03))
def boots(s, M):
    """leather boots: one skin over shaft and foot, slouched at the ankle, with seams, a stacked heel and a welted sole"""
    c = s.c['boot']; H, T0 = c['heel'], c['toe']; L = T0 - H; so = s.c['sole']; mm = s.mm; mid = .45; bell = lambda d, w: np.exp(-(d / w) ** 2)
    hl = .285 if s.male else .325; zs = lambda u: 9.2 - 4.7 * ss(.18, .52, u) + 2.6 * np.clip((u - .76) / .24, 0, 1) ** 1.8; zb = lambda u: 2.9 * ss(hl, hl + .006, u) * (1 - ss(hl + .07, hl + .24, u)) + 3.6 * np.clip((u - .76) / .24, 0, 1) ** 1.8
    halfw = lambda u: np.maximum(pc(c['half'], np.clip(u, 0, 1))[..., 0] * np.sqrt(np.clip(1 - np.clip((u - .80) / .20, 0, 1) ** 2.6, 0, 1)) * np.sqrt(np.clip(1 - np.clip((.07 - u) / .07, 0, 1) ** 2, 0, 1)), .02)
    for p, sx in (('L', 1), ('R', -1)):
        a = c['turn'] * RAD; seed = 70 + sx
        def world(u, x, z): l = (u - mid) * L; X = c['c'] + (x - 1.6 * np.sin(np.pi * np.clip(u, 0, 1)) ** 2 + u) * math.cos(a) + l * math.sin(a); Yp = H + mid * L + l * math.cos(a) - x * math.sin(a) * .6; return np.stack(np.broadcast_arrays(sx * X * mm, s.Y(Yp), z * mm), -1)
        def form(u, v):
            u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float)); w = halfw(u); top = so - pc(c['top'], np.clip(u, 0, 1))[..., 0]; z0 = zs(u) - 1.; q = v * math.pi / 2; n = 2.2 + .35 * ss(.62, .85, u) - .3 * bell(u - .5, .12); r = (np.abs(np.sin(q)) ** n + np.abs(np.cos(q)) ** n) ** (-1 / n); return world(u - .02 * np.clip(np.cos(q), 0, 1) ** 2 * u ** 14, w * np.sin(q) * r, z0 + np.maximum(top - z0, .1) * np.cos(q) * r)
        e = np.linspace(0, 1, 120); u = e - .075 * np.sin(2 * math.pi * e); v = np.linspace(-1, 1, 61); A = form(u[:, None], v[None]); n = 61; bot = A[:, [0, -1]].copy(); FV = A.reshape(-1, 3); Ff = grid(A); i = np.arange(120 * n).reshape(120, n); cl = np.c_[i[:-1, 0], i[1:, 0], i[1:, -1], i[:-1, -1]][:, ::-1]; Ff = np.concatenate([Ff, cl]); Ff = np.concatenate([Ff[:, [0, 1, 2]], Ff[:, [0, 2, 3]]])
        sh, sc_ = s.c['shaft'], s.c['shaftc']; ys = np.linspace(sh[0][0], sh[-1][0], 60); th = np.linspace(0, 2 * math.pi, 97)[:-1]; T, C = pc(sh, ys), pc(sc_, ys); Q = np.stack([np.c_[sx * (C[i, 0] + T[i, 0] * np.sin(th)) * mm, s.Y(C[i, 1]) - T[i, 1] * np.cos(th) * mm, np.full(96, s.Z(ys[i]))] for i in range(60)]); SV = np.concatenate([Q.reshape(-1, 3), Q[:1].mean(1), Q[-1:].mean(1)]); g = grid(Q, True); m0, m1 = 5760, 5761; r0, r1 = np.arange(96), np.arange(96) + 59 * 96; SF = np.concatenate([g[:, [0, 1, 2]], g[:, [0, 2, 3]], np.c_[np.roll(r0, -1), r0, np.full(96, m0)], np.c_[r1, np.roll(r1, -1), np.full(96, m1)]])
        import bmesh; objs = []
        for V_, F_ in ((FV, Ff), (SV, SF)):
            me = bpy.data.meshes.new('b'); me.from_pydata(V_.tolist(), [], F_.tolist()); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if len(e.link_faces) == 1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(o); objs.append(o)
        o = objs[0]; m = o.modifiers.new('u', 'BOOLEAN'); m.operation = 'UNION'; m.object = objs[1]; m.solver = 'EXACT'; m = o.modifiers.new('v', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .0021; bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.calc_loop_triangles(); F = np.array([t.vertices[:] for t in me.loop_triangles]); V = np.array([v.co for v in me.vertices]); [bpy.data.objects.remove(q) for q in objs]; assert len(V) > 5000, 'boot did not close'
        yy = s.y(V); V = relax(V, F, 22, .5, .35 + .65 * bell(yy - 462, 9)); V = relax(V, F, 4); cx = sx * np.interp(yy, [q[0] for q in sc_], [q[1] for q in sc_]) * mm; cy = s.Y(np.interp(yy, [q[0] for q in sc_], [q[2] for q in sc_])); fi = np.arctan2((V[:, 0] - cx) * sx, -(V[:, 1] - cy)); N = vnorm(V, F); on_ = ss(438, 446, yy) * (1 - ss(464, 470, yy)); w = 0; cr = 0
        for k_, (y0, amp, lean, wd, a0, sp) in enumerate([(444.5, .55, 2.2, 1.5, .2, 1.2), (449, .85, -2.8, 1.5, -.4, 1.3), (452.5, .95, 2.4, 1.4, .8, 1.5), (456.5, 1.0, -2.0, 1.5, 0., 1.7), (460.5, .85, 1.6, 1.4, -.8, 1.5), (464.5, .55, -1.2, 1.4, .4, 1.4)]):
            for q_, back_ in ((a0, 1.), (a0 + math.pi, .8)): da = (fi - q_ + math.pi) % (2 * math.pi) - math.pi; e_ = yy - (y0 + lean * np.sin(fi + k_) + .8 * np.sin(2 * fi + k_)); on2 = np.exp(-(da / sp) ** 2) * back_ * amp; w = w + on2 * (bell(e_, wd) - .8 * bell(e_ - 2.1, wd * .8)); cr = cr + on2 * bell(e_ - 2.1, wd * .8)
        w, cr = w * s.c['boot'].get('slouch', 1.), cr * s.c['boot'].get('slouch', 1.)
        ub = ((-V[:, 1] / mm + s.c['pax']) - H) / L; vamp = bell(ub - .66, .055) * (yy > 463) * np.sin(ub * 150 + 2 * np.sin(fi * 2)) * .16; hemtop = .35 * bell(yy - 426.5, .5) * -1 + .25 * ss(426.8, 427.4, yy) * 0; d = w * on_ + vamp + hemtop + .10 * noise(V / mm, seed, .22); V = V + N * (d * mm)[:, None]; mdn = V[F].mean(1); Nf = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); Nf /= np.linalg.norm(Nf, axis=1, keepdims=True).clip(1e-12); F = F[~(((mdn[:, 2] < 8.0 * mm) & (Nf[:, 2] < -.6)) | ((s.y(mdn) < sh[0][0] + 1.0) & (Nf[:, 2] > .6)))]; us, F = np.unique(F, return_inverse=True); F = F.reshape(-1, 3); V = V[us]
        o = s.add('boot_' + p, V, F, np.c_[V[:, 1], V[:, 2]], M['leather'], None, 0, 0, dict(shade=np.clip(cr[us] * .55 * on_[us], 0, .7), worn=np.clip(w[us] * on_[us] * .35 + .5 * bell(ub[us] - .90, .07) * (yy[us] > 468), 0, .6))); lat = (V[:, 0] - cx[us]) * sx - (-(V[:, 1] - cy[us])).clip(0) * math.tan(a); flat(o, np.where(lat[F].mean(1) > 0, 1, 2), V[:, 2], ('ANGLE_BASED',)); tr = BVHTree.FromPolygons([Vector(v) for v in V], F.tolist()); st = []
        def on_boot(P_, lift): return np.array([(lambda h: np.array(h[0]) + np.array(h[1]) * lift)(tr.find_nearest(Vector(v))) for v in P_])
        for sg in (1, -1):      # heel counter, the vamp's edge over the instep
            z = np.linspace(0, 1, 40); st.append(tube(on_boot(form(.03 + .25 * z ** .8, sg * (.25 + .75 * z ** 1.3)), .0004), .0010, 6)); st.append(tube(on_boot(form(.34 + .24 * (1 - z) ** 1.4, sg * (.97 * z)), .0004), .0010, 6))
        t2 = np.linspace(0, 2 * math.pi, 97)
        for y_, r_ in ((s.c['hemy'] + 2.4, .0011), (s.c['hemy'] + 4.2, .0008)): T1, C1 = pc(sh, y_), pc(sc_, y_); st.append(tube(on_boot(np.c_[sx * (C1[0] + T1[0] * np.sin(t2)) * mm, s.Y(C1[1]) - T1[1] * np.cos(t2) * mm, np.full(97, s.Z(y_))], .0004), r_, 6))
        z = np.linspace(s.c['hemy'], 466, 60); C1, T1 = pc(sc_, z), pc(sh, z); st.append(tube(on_boot(np.c_[sx * C1[:, 0] * mm, s.Y(C1[:, 1] - T1[:, 1] - 1), s.Z(z)], .0004), .0010, 6)); V_, F_, U_ = join(st); s.add('boot_seams_' + p, V_, F_, U_, M['leather'], None, 0, 0, dict(shade=np.full(len(V_), .35)))
        n = 420; q = np.linspace(0, 2 * math.pi, n + 1)[:-1]; us_ = .5 - .5 * np.cos(q); h2 = pc(c['half'], us_)[:, 0] * np.sqrt(np.clip(1 - np.abs(2 * us_ - 1) ** np.where(us_ > .5, 2.7, 3.6), 0, 1)) * np.sign(np.sin(q)); tl, tx = np.roll(us_, -1) * L - np.roll(us_, 1) * L, np.roll(h2, -1) - np.roll(h2, 1); tn = np.hypot(tl, tx).clip(1e-9); nl, nx = -tx / tn, tl / tn; flip = np.sign((nx * h2).sum()); nl, nx = nl * flip, nx * flip      # the welt stands out square to the outline, all round
        ro = .05 * noise(np.c_[np.cos(q), np.sin(q)], seed + 30, 34); rows, shd = [], []
        for k_, g_, sd_ in ((0, -1.4, .3), (0, .20, .3), (.06, .42, 0), (.50, .42, 0), (.55, .30, .6), (.60, .42, 0), (.70, .36, 0), (.76, .44, 0), (.90, .46, 0), (1., .34, 0), (1.06, -.1, .5), (1.04, -1.2, .6)): b_, t_ = zb(us_), zs(us_); g2 = g_ + ro * (0 < k_ < 1) + .35 * np.abs(nl); rows.append(world(us_ + nl * g2 / L, h2 + nx * g2, b_ + (t_ - b_) * k_)); shd.append(np.full(n, sd_))
        Q = np.array(rows); F = grid(Q, True); F = F if sx > 0 else F[:, ::-1]; m_ = n // 2; cp = np.c_[np.arange(0, m_ - 1), np.arange(1, m_), n - 1 - np.arange(1, m_), n - 1 - np.arange(0, m_ - 1)]; F = np.concatenate([F, cp if sx > 0 else cp[:, ::-1], (cp + 11 * n)[:, ::-1] if sx > 0 else cp + 11 * n]); s.add('sole_' + p, Q.reshape(-1, 3), F, np.stack(np.broadcast_arrays((q * .1)[None], np.arange(12)[:, None] * .003), -1).reshape(-1, 2), M['sole'], None, 0, 0, dict(shade=np.concatenate(shd), worn=np.full(Q.size // 3, .08)), period=np.full(Q.size // 3, 2 * math.pi * .1)); st = []
        for i in range(110):
            tt = i / 110 * 2 * math.pi + np.array([0, .018, .036])
            if np.ptp(np.sign(np.sin(tt))): continue
            u_ = .5 - .5 * np.cos(tt); h = pc(c['half'], u_)[:, 0] * np.sqrt(np.clip(1 - np.abs(2 * u_ - 1) ** np.where(u_ > .5, 2.7, 3.6), 0, 1)); st.append(tube(world(u_, np.sign(np.sin(tt)) * (h + .50), zs(u_) + .04), .0006, 5))
        V_, F_, U_ = join(st); s.add('boot_stitch_' + p, V_, F_, U_, M['welt'], None, 0)
# ---------------------------------------------------------------- materials
class Nodes:
    def __init__(k, name): k.m = m = bpy.data.materials.new(name); m.use_nodes = True; k.t = m.node_tree; k.t.nodes.clear()
    def n(k, kind, **q):
        x = k.t.nodes.new(kind); [setattr(x, a, b) for a, b in q.items()]; return x
    def put(k, v, sock):
        if isinstance(v, (int, float)): sock.default_value = v
        elif isinstance(v, tuple): sock.default_value = (*v, 1) if len(v) == 3 and len(sock.default_value) == 4 else v
        else: k.t.links.new(v, sock)
    def M(k, op, *a):
        x = k.n('ShaderNodeMath', operation=op); [k.put(v, x.inputs[i]) for i, v in enumerate(a)]; return x.outputs[0]
    def mix(k, f, a, b, how='MIX'): x = k.n('ShaderNodeMix', data_type='RGBA', blend_type=how); k.put(f, x.inputs[0]); k.put(a, x.inputs[6]); k.put(b, x.inputs[7]); return x.outputs[2]
    def span(k, v, a, b, c=0., d=1., smooth=False): x = k.n('ShaderNodeMapRange'); x.interpolation_type = 'SMOOTHSTEP' if smooth else 'LINEAR'; k.put(v, x.inputs[0]); [k.put(q, x.inputs[i + 1]) for i, q in enumerate((float(a), float(b), float(c), float(d)))]; return x.outputs[0]
    def attr(k, n): return k.n('ShaderNodeAttribute', attribute_name=n).outputs['Fac']
    def uv(k): sp = k.n('ShaderNodeSeparateXYZ'); k.t.links.new(k.n('ShaderNodeUVMap', uv_map='UVMap').outputs[0], sp.inputs[0]); k.u, k.v = sp.outputs[0], sp.outputs[1]
    def tex(k, sx, sy, scale, det=3, warp=0.): c = k.n('ShaderNodeCombineXYZ'); k.put(k.M('MULTIPLY', k.u, float(sx)), c.inputs[0]); k.put(k.M('MULTIPLY', k.v, float(sy)), c.inputs[1]); q = k.n('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = scale; q.inputs['Detail'].default_value = det; q.inputs['Distortion'].default_value = warp; k.t.links.new(c.outputs[0], q.inputs['Vector']); return q.outputs[0]
    def curls(k, scale):
        """woven cloud curls: a small spiral in every cell, running out into the next"""
        c = k.n('ShaderNodeCombineXYZ'); k.put(k.M('ADD', k.u, k.M('MULTIPLY', k.M('SUBTRACT', k.tex(1, 1, 22, 2), .5), .022)), c.inputs[0]); k.put(k.M('ADD', k.v, k.M('MULTIPLY', k.M('SUBTRACT', k.tex(1.07, .93, 25, 2), .5), .022)), c.inputs[1]); v = k.n('ShaderNodeTexVoronoi'); v.voronoi_dimensions = '2D'; v.inputs['Scale'].default_value = scale; v.inputs['Randomness'].default_value = .8; k.t.links.new(c.outputs[0], v.inputs['Vector']); d = k.n('ShaderNodeVectorMath', operation='SUBTRACT'); k.t.links.new(c.outputs[0], d.inputs[0]); k.t.links.new(v.outputs['Position'], d.inputs[1]); sp = k.n('ShaderNodeSeparateXYZ'); k.t.links.new(d.outputs[0], sp.inputs[0]); sc = k.n('ShaderNodeSeparateXYZ'); k.t.links.new(v.outputs['Color'], sc.inputs[0]); an = k.M('ARCTAN2', sp.outputs[1], sp.outputs[0]); r = k.M('SQRT', k.M('ADD', k.M('MULTIPLY', sp.outputs[0], sp.outputs[0]), k.M('MULTIPLY', sp.outputs[1], sp.outputs[1]))); sg = k.M('SUBTRACT', k.M('MULTIPLY', k.M('GREATER_THAN', sc.outputs[0], .5), 2.), 1.); w = k.M('SINE', k.M('ADD', k.M('ADD', k.M('MULTIPLY', r, 2 * math.pi / .0080), k.M('MULTIPLY', an, sg)), k.M('MULTIPLY', sc.outputs[1], 6.28))); return k.span(w, .35, .95, 0., 1., True)
    def worn(k, col, ridge=.5, dist=.035, floor=.35):
        ao = k.n('ShaderNodeAmbientOcclusion', samples=8); ao.inputs['Distance'].default_value = dist; a = k.span(ao.outputs['AO'], .45, .99, floor, 1.); b = k.span(k.n('ShaderNodeNewGeometry').outputs['Pointiness'], .465, .535, 1 - .30 * ridge, 1 + .45 * ridge); x = k.n('ShaderNodeVectorMath', operation='SCALE'); k.put(col, x.inputs[0]); k.put(k.M('MULTIPLY', a, b), x.inputs['Scale']); return x.outputs[0]
    def bump(k, h, dist, strength, before=None):
        b = k.n('ShaderNodeBump'); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist; k.put(h, b.inputs['Height'])
        if before: k.t.links.new(before, b.inputs['Normal'])
        return b.outputs[0]
    def done(k, col, normal=None, **q):
        p = k.n('ShaderNodeBsdfPrincipled'); k.put(col, p.inputs['Base Color'])
        for a, v in q.items(): k.put(v, p.inputs[a.replace('_', ' ')])
        if normal: k.t.links.new(normal, p.inputs['Normal'])
        k.t.links.new(p.outputs[0], k.n('ShaderNodeOutputMaterial').inputs[0]); return k.m
def silk(name, base, line, pattern=1., tone=.55):
    """pine silk with a cloud pattern woven in: thin curling lines a shade lighter than the ground"""
    k = Nodes(name); k.uv(); ln = k.curls(19.); pat = k.M('MULTIPLY', ln, k.span(k.tex(1, 1, 55, 3), .46, .62, .04, 1., True)); big = k.tex(1, 1, 5, 4); fine = k.tex(260, 14, 1., 3); fine2 = k.tex(14, 260, 1., 3); tn = k.M('ADD', k.M('MULTIPLY', k.M('SUBTRACT', big, .5), tone * 2.2), k.M('MULTIPLY', k.M('SUBTRACT', k.M('ADD', fine, fine2), 1.), .8)); g = k.mix(k.M('ADD', tn, .5), tuple(x * .48 for x in base), tuple(x * 1.55 for x in base)); g = k.mix(k.M('MULTIPLY', pat, .44 * pattern), g, line); g = k.mix(k.attr('shade'), g, (.30, .32, .30), 'MULTIPLY'); g = k.mix(k.M('MULTIPLY', k.attr('worn'), .55), g, tuple(min(1, x * 2.2) for x in line))
    f = 2 * math.pi / .0011; weave = k.M('MULTIPLY', k.M('SINE', k.M('MULTIPLY', k.u, f)), k.M('SINE', k.M('MULTIPLY', k.v, f))); h = k.M('ADD', k.M('MULTIPLY', weave, .35), k.M('MULTIPLY', pat, 1.1 * pattern)); nm = k.bump(h, .0006, .55, k.bump(k.tex(1, 1, 40, 3), .003, .35)); return k.done(k.worn(g, .75), nm, Roughness=k.M('SUBTRACT', .66, k.M('MULTIPLY', pat, .16)), Specular_IOR_Level=.07, Sheen_Weight=.0, Sheen_Roughness=.4)
def satin(name, col):
    """embroidery thread: every stitch runs across the stroke"""
    k = Nodes(name); k.uv(); w = k.M('ADD', k.u, k.M('MULTIPLY', k.v, .35)); st = k.M('SINE', k.M('MULTIPLY', w, 2 * math.pi / .00085)); t = k.M('ADD', k.M('MULTIPLY', st, .10), k.M('ADD', .5, k.M('MULTIPLY', k.M('SUBTRACT', k.tex(900, 40, 1., 2), .5), .9))); g = k.mix(t, tuple(x * .70 for x in col), tuple(min(1, x * 1.22) for x in col)); g = k.mix(k.attr('shade'), g, (.42, .33, .27), 'MULTIPLY'); return k.done(k.worn(g, .8, .008, .30), k.bump(st, .0003, .5), Roughness=.46, Specular_IOR_Level=.4, Sheen_Weight=.15)
def leather(name, col, rough=.44):
    k = Nodes(name); c = k.n('ShaderNodeNewGeometry'); v = k.n('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 620.; k.t.links.new(c.outputs['Position'], v.inputs['Vector']); ns = k.n('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 26.; ns.inputs['Detail'].default_value = 5; k.t.links.new(c.outputs['Position'], ns.inputs['Vector']); g = k.mix(ns.outputs[0], tuple(x * .6 for x in col), tuple(x * 1.5 for x in col)); g = k.mix(k.attr('shade'), g, (.25, .24, .23), 'MULTIPLY'); g = k.mix(k.M('MULTIPLY', k.attr('worn'), .5), g, tuple(min(1, x * 3.2 + .01) for x in col)); nm = k.bump(v.outputs['Distance'], .0004, .35, k.bump(ns.outputs[0], .0025, .35)); return k.done(k.worn(g, .5, .02), nm, Roughness=k.span(ns.outputs[0], .3, .7, rough - .08, rough + .12), Specular_IOR_Level=.5)
def jade():
    k = Nodes('jade'); c = k.n('ShaderNodeNewGeometry'); ns = k.n('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 70.; ns.inputs['Detail'].default_value = 4; k.t.links.new(c.outputs['Position'], ns.inputs['Vector']); g = k.mix(k.span(ns.outputs[0], .35, .65), (.33, .40, .31), (.60, .64, .53)); return k.done(k.worn(g, 1.2, .006, .35), None, Roughness=.26, Specular_IOR_Level=.6, Subsurface_Weight=.25, Subsurface_Scale=.004, Coat_Weight=.3)
def metal(name, col, rough=.30): k = Nodes(name); return k.done(k.worn(col, .9, .006, .4), None, Metallic=1., Roughness=rough)
def cloths(sex):
    m = sex == 'male'; k = lambda c, f: tuple(min(.85, x * f) for x in c); g = (.0195, .0300, .0232) if m else (.0330, .0500, .0365); li = k(g, 2.8); iv = (.60, .505, .425)
    return dict(silk=silk('silk_pine', g, li, .8 if not m else 1.), silkplain=silk('silk_seam', k(g, .8), li, .0), band=silk('silk_band', k(g, 1.15), li, .9), sash=silk('silk_sash', k(g, .95), li, .25), ivory=linen('linen_ivory', k(iv, .97), .92, .0008, mottle=.12, ridge=.5), ivoryband=linen('linen_ivory_band', iv, .92, .0008, mottle=.10, ridge=.5, rows=(-.0125,)), wristwrap=linen('linen_wrap', k(iv, 1.05), .78, .0014, mottle=.4), dark=linen('linen_black', (.0150, .0140, .0128) if m else (.0245, .0236, .0213), .6, .0014, sheen=.04, mottle=1.1), trim=satin('piping', k(CUT_E[sex]['trimc'], 1.35)), cordage=satin('belt_cord', (.13, .125, .095)), satin=satin('satin_ivory', (.50, .425, .345)), leather=leather('boot_leather', (.0165, .0138, .0118)), sole=leather('boot_sole', (.0110, .0092, .0080), .6), welt=leather('welt_thread', (.06, .052, .044), .7), jade=jade(), gold=metal('gold', (.56, .47, .31), .40))
def cover(s):
    """skin the clothes hide is masked, never deleted"""
    y = s.y(s.V); W = s.W; arm = sum(W[:, i] for i, n in enumerate(s.names) if 'Arm' in n or 'Hand' in n); J = s.f.J; t = np.full(len(y), 9.)
    for p, sx in (('Left', 1), ('Right', -1)): u = J[p + 'Hand'] - J[p + 'ForeArm']; L2 = u @ u; m = s.V[:, 0] * sx > 0; t[m] = 1 + (s.V[m] - J[p + 'ForeArm']) @ u / L2
    o = -6 if not s.male else 0; nk = J['Neck'][1]; m = np.where(arm > .5, t < (2.06 if s.male else 2.02), (y > 122 + 1.5 * o) | ((y > 99 + o) & (s.V[:, 1] > nk + .02)) | ((y > 101 + o) & (np.abs(s.V[:, 0]) > .085))); b = getattr(s.f, 'body', None)
    if b is None: return
    g = b.vertex_groups.new(name='under_clothes'); g.add(np.where(m)[0].tolist(), 1, 'REPLACE'); q = b.modifiers.new('hide under clothes', 'MASK'); q.vertex_group = g.name; q.invert_vertex_group = True
def belted(s):
    """belt, clasp and the robe's lower end turn with the hips, as the skirt does, so no gap opens between them; above the belt this fades into each piece's own weights"""
    top = s.c['belt'][0][0]; hip = s.names.index('Hips')
    for n, o in s.parts.items():
        if not n.startswith(('belt', 'clasp', 'coat_body', 'coat_band', 'coat_trim', 'coat_seams', 'shirt_')) or n == 'coat_trim_cuffs': continue
        V = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', V); y = s.y(V.reshape(-1, 3)); k = np.ones(len(y)) if n.startswith(('belt', 'clasp')) else ss(top - 34, top + 2, y); W = np.zeros((len(y), len(s.names))); ix = [s.names.index(g.name) for g in o.vertex_groups]
        for v in o.data.vertices:
            for g in v.groups: W[v.index, ix[g.group]] = g.weight
        W = W / W.sum(1, keepdims=True).clip(1e-6) * (1 - k[:, None]); W[:, hip] += k; o.vertex_groups.clear()
        for j in np.where(W.max(0) > .01)[0]:
            g = o.vertex_groups.new(name=s.names[j]); r = np.round(W[:, j], 2)
            for q in np.unique(r[r > .009]): g.add(np.where(r == q)[0].tolist(), float(q), 'REPLACE')
def dress(f, only=None, rest=True):
    """rest: the finished clothes are carried back to the shared rest pose; f.stand puts the skeleton in the sheet's"""
    c = CUT_E[f.sex]; f.stand = p = Pose(f, c['pose']); V0, J0 = f.V, f.J; W = full(f); f.V = p.go(V0, W, f.wt[0]); f.J = p.J; s = Tailor(f); s.sex = f.sex; s.c = c; s.mm = c['mm'] / 1000; s.M = M = cloths(f.sex)
    for n, g in (('coat', bodice), ('wraps', wraps), ('trousers', pants), ('skirt', skirts), ('sash', sash), ('boots', boots)):
        t0 = time.time(); (only is None or n in only) and g(s, M); print('  MADE', f.sex, n, round(time.time() - t0, 1), flush=True)
    follow(s); belted(s); cover(s)
    if rest:
        for o in s.parts.values():
            n = len(o.data.vertices); w = np.zeros((n, len(s.names))); ix = [s.names.index(g.name) for g in o.vertex_groups]
            for v in o.data.vertices:
                for g in v.groups: w[v.index, ix[g.group]] = g.weight
            q = np.empty(n * 3); o.data.vertices.foreach_get('co', q); o.data.vertices.foreach_set('co', p.back(q.reshape(-1, 3), w, s.names).astype(np.float32).ravel()); o.data.update()
        f.V, f.J = V0, J0
    return s
