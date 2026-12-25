"""The Mortal stage: linen undershirt, frayed wrap, trousers, cloth belt, rope belt, leg bindings, shoes. dress(f) -> dict of separate objects."""
from cloth import *
from drape import drape, even, flat, sag, upsample
RAD = math.pi / 180
def crease(P, seed, f, n=16):
    """soft valleys with sharper ridges, -1..1"""
    a = noise(P, seed, f, n); b = noise(P, seed + 77, np.asarray(f) * 1.7, n); return (1 - 2 * np.sqrt(a * a + .02) / 1.25) * .7 + (1 - 2 * np.sqrt(b * b + .02) / 1.25) * .3
def ring(s, tab, y, th, n=2.35):
    """points on a measured outline. th in radians, 0 = front, + = wearer's left"""
    hw, mid, hd = s.section(tab, y); a, c = np.sin(th), np.cos(th); r = (np.abs(a) ** n + np.abs(c) ** n) ** (-1 / n); return np.stack(np.broadcast_arrays(hw * a * r, mid - hd * c * r, s.Z(y)), -1)
def radial(P, s, mid=None): d = P.copy(); d[..., 2] = 0; d[..., 1] -= 0 if mid is None else mid; return d / np.linalg.norm(d, axis=-1, keepdims=True).clip(1e-9)
def resample(P, step):
    P = np.asarray(P, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1))]; m = max(4, int(L[-1] / step)); u = np.linspace(0, L[-1], m); return pc(np.c_[L, P], u)
def frames(P, up=None):
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True).clip(1e-9); A = np.zeros_like(P); a = np.array([0, 0, 1.]) if abs(T[0, 2]) < .8 else np.array([0, 1., 0]); a = a if up is None else np.asarray(up, float)
    for i in range(len(P)): a = a - T[i] * (a @ T[i]); a /= max(np.linalg.norm(a), 1e-9); A[i] = a
    return T, A, np.cross(T, A)
def tube(P, r, k=8, taper=None):
    """round tube along P. r: radius, or one per point"""
    T, A, B = frames(P); th = np.arange(k) / k * 2 * math.pi; r = np.broadcast_to(r, len(P)); V = P[:, None] + (A[:, None] * np.cos(th)[None, :, None] + B[:, None] * np.sin(th)[None, :, None]) * r[:, None, None]; i = np.arange(len(P) * k).reshape(len(P), k); j = np.roll(i, -1, 1)
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; uv = np.stack(np.broadcast_arrays(L[:, None], th[None] * r.mean(), 2 * math.pi * r.mean()), -1); return V.reshape(-1, 3), np.c_[i[:-1].ravel(), i[1:].ravel(), j[1:].ravel(), j[:-1].ravel()], uv.reshape(-1, 3)      # third number: once round, so the last strip closes the right way
def join(parts):
    V, F, U, n = [], [], [], 0
    for v, f, u in parts: V.append(v); F.append(f + n); U.append(u); n += len(v)
    return np.concatenate(V), np.concatenate(F), np.concatenate(U)
def rope(P, r, pitch=.021, plies=3, k=8):
    P = resample(P, .0016); T, A, B = frames(P); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; out = []
    for i in range(plies): a = (L / pitch * 2 * math.pi + i * 2 * math.pi / plies)[:, None]; out.append(tube(P + (A * np.cos(a) + B * np.sin(a)) * r * .52, r * .56, k))
    return join(out)
def braid(P, w, r, out, pitch=.036):
    """a flat three-strand plait along P; out = which way its face looks"""
    P = resample(P, .0018); T, _, _ = frames(P); N = np.broadcast_to(np.asarray(out, float), P.shape); N = N - T * (N * T).sum(1, keepdims=True); N /= np.linalg.norm(N, axis=1, keepdims=True); X = np.cross(T, N); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; o = []
    for i in range(3):
        a = L / pitch * 2 * math.pi + i * 2 * math.pi / 3; Q = P + X * (np.sin(a) * w)[:, None] + N * (np.sin(2 * a) * r * .62)[:, None]
        for j in range(2): b = L / .012 * 2 * math.pi + j * math.pi; t, aa, bb = frames(Q); o.append(tube(Q + (aa * np.cos(b)[:, None] + bb * np.sin(b)[:, None]) * r * .42, r * .66, 7))
    return join(o)
def threads(rng, n, top, spread, length, r, wave=.004, down=(0, 0, -1)):
    o = []
    for _ in range(n):
        q = rng.normal(size=2) * .5; q /= max(1, np.linalg.norm(q)); L = length * rng.uniform(.72, 1.05); t = np.linspace(0, 1, 8)[:, None]; a = np.array([q[0], q[1], 0]); P = np.asarray(top) + a * spread * (.35 + .65 * ss(0, .5, t)) + np.array(down) * L * t + np.sin(t * rng.uniform(3, 8) + rng.uniform(0, 6)) * np.array([rng.normal(), rng.normal(), 0]) * wave * t; o.append(tube(P, r * np.linspace(1, .6, 8), 5))
    return join(o)
def band3(s, pts, tree):
    """a path given as front-view px (and side-view px near the neck) laid on the cloth: points and outward normals"""
    p = np.array([(a, b) for a, b, _ in pts], float); u = np.arange(len(pts)); q = np.linspace(0, len(pts) - 1, 220); xy = pc(np.c_[u, p], q); X, Z = s.X(xy[:, 0]), s.Z(xy[:, 1]); k = [i for i, a in enumerate(pts) if a[2] is not None]; Y = np.zeros(len(q)); d = np.interp(q, k, s.Y([pts[i][2] for i in k])); nb = k[-1]
    N = np.zeros((len(q), 3))
    for i in range(len(q)):
        h = tree.ray_cast(Vector((X[i], -1, Z[i])), Vector((0, 1, 0))); w = float(ss(nb, nb + 1.1, q[i])); y0 = h[0].y if h[0] else d[i]; Y[i] = d[i] * (1 - w) + y0 * w; n = np.array(h[1]) if h[0] else np.array([0, -1, 0]); c = np.array([X[i], d[i] - s.Y(1245), .0]); c /= max(np.linalg.norm(c), 1e-9); c[2] = .30 + .75 * abs(c[0]); N[i] = c * (1 - w) + (n if n[1] < 0 else -n) * w
    P = np.c_[X, Y, Z]
    for _ in range(70): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4; N[1:-1] = (N[:-2] + 2 * N[1:-1] + N[2:]) / 4
    N /= np.linalg.norm(N, axis=1, keepdims=True); return P, N
def side(P, N, away):
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); S = np.cross(T, N)
    for _ in range(25): S[1:-1] = (S[:-2] + 2 * S[1:-1] + S[2:]) / 4
    S /= np.linalg.norm(S, axis=1, keepdims=True); return S * away
def signed(V, P, S):
    """how far V lies on the S side of the path"""
    o = np.empty(len(V))
    for i in range(0, len(V), 4000): d = V[i:i + 4000, None] - P[None]; j = (d ** 2).sum(-1).argmin(1); o[i:i + 4000] = ((V[i:i + 4000] - P[j]) * S[j]).sum(1)
    return o
def tail_path(s, pts): return np.c_[s.X([p[0] for p in pts]), s.Y([p[2] for p in pts]), s.Z([p[1] for p in pts])]
# ---------------------------------------------------------------- the pieces
def long_folds(s, X, F, y, arm, t, ph, wl):
    """the few long folds the sheet draws: down the chest and back from the shoulder to the belt, and along the upper sleeve. Real shape, millimetres deep"""
    c = s.c; n = vnorm(X, F); th = np.arctan2(X[:, 0], -(X[:, 1] - s.section(c['torso'], np.clip(s.y(X), 96, 200))[1])) / RAD; o = np.zeros(len(X)); wrap = lambda d, p: (d + p / 2) % p - p / 2
    ridge = lambda d, w: np.exp(-(d / w) ** 2) - .5 * np.exp(-((d - 1.8 * w) / (1.2 * w)) ** 2) - .5 * np.exp(-((d + 1.8 * w) / (1.2 * w)) ** 2)
    # middle in degrees round the body at the belt (0 = front, + = wearer's left), how far it leans by the shoulder, depth mm, half width in degrees, where it starts and is full (share of the way down)
    for i, (a, lean, dep, w, y0, y1) in enumerate([(-58, -10, 2.4, 4.6, .10, .45), (-41, 7, 1.7, 3.6, .35, .75), (9, 14, 1.6, 3.4, .40, .80), (23, 6, 2.6, 4.4, .06, .40), (38, 9, 1.9, 3.8, .30, .70), (55, 2, 2.6, 4.8, .12, .50), (76, -8, 2.0, 4.6, .45, .80), (-80, 6, 2.0, 4.6, .45, .80), (122, 8, 2.2, 5., .25, .7), (146, -6, 2.4, 5., .10, .5), (171, 4, 1.8, 4.2, .40, .8), (-160, -5, 2.4, 5., .12, .5), (-137, 6, 2.0, 4.6, .3, .7), (-114, -8, 2.2, 5., .35, .8)]):
        q = np.clip((y - 100) / (wl - 100), 0, 1.1); m = a + lean * (1 - q) + 1.6 * np.sin(q * 5.2 + i * 1.9); o += (1 - arm) * dep * ridge(wrap(th - m, 360), w * (1.25 - .35 * q)) * ss(y0, y1, q) * (1 - .35 * ss(.92, 1.02, q))
    sx = np.sign(X[:, 0])
    for i, (a, turn, dep, w, t0, t1, t2) in enumerate([(.55, .35, 2.4, .17, .10, .30, .85), (1.35, -.25, 2.0, .15, .22, .42, .85), (2.5, .3, 2.2, .18, .12, .35, .8), (-.35, .2, 1.8, .16, .30, .5, .9), (-1.25, -.3, 2.4, .18, .10, .34, .85), (-2.2, .25, 2.0, .16, .2, .45, .8)]): o += arm * dep * ridge(wrap(ph - a - turn * t - .09 * np.sin(t * 9 + i * 2 + sx), 2 * math.pi), w) * ss(t0, t1, t) * (1 - ss(t2 - .3, t2, t))
    return n * (o * np.where(arm > .5, 1.7, 1.9) / 1000)[:, None]
def wrap_top(s, M):
    c, f = s.c, s.f; V, J = s.V, f.J; y = s.y(V); arm = {}; sl = np.array(c['sleeve'], float); names = list(s.names); wa = np.zeros(len(V))
    for p in ('Left', 'Right'): k = [i for i, n in enumerate(names) if n.startswith(p) and n[len(p):].startswith(('Arm', 'ForeArm', 'Hand'))]; arm[p] = s.W[:, k].sum(1); wa += arm[p]
    hole = lambda yy: np.interp(yy, [q[0] for q in c['hole']], [q[1] for q in c['hole']])
    keep = (y > 78) & (y < c['waist'] + 13)
    gx_ = np.abs(V[:, 0]) - np.abs(s.X(hole(y) + c['ax'])); on = np.where(y > c['hole'][-1][0], ss(.4, .6, wa), ss(-.030, .008, gx_))       # beyond the armhole: only there does the cloth belong to the arm
    for p in arm: arm[p] = arm[p] * on
    wa = wa * on
    # torso
    th = np.arctan2(V[:, 0], -(V[:, 1] - s.section(c['torso'], y)[1])); T = ring(s, c['torso'], np.clip(y, 96, 210), th, 2.5); T[:, 2] = V[:, 2]; w = ss(104, 128, y)[:, None]; N = s.N; B = V + N * .007 + np.array([0, 0, 1.]) * (.0150 * ss(.15, .7, N[:, 2]) * ss(90, 98, y))[:, None]; B = B * (1 - w) + T * w
    # sleeves, round the arm's own axis
    t_all = np.full(len(V), -1.); phi = np.zeros(len(V)); Rr = np.ones(len(V))
    for p in ('Left', 'Right'):
        a, b, h = J[p + 'Arm'], J[p + 'ForeArm'], J[p + 'Hand']; m = arm[p] > .02; Q = V[m]; u1, u2 = b - a, h - b; l1, l2 = np.linalg.norm(u1), np.linalg.norm(u2); u1 /= l1; u2 /= l2; t1 = (Q - a) @ u1 / l1; t2 = (Q - b) @ u2 / l2; bl = ss(.9, 1.1, np.where(t1 < 1, t1, 1 + np.maximum(t2, 0)))[:, None]; t = np.where(t1 < 1, t1, 1 + np.maximum(t2, 0)); ax = np.where(t1[:, None] < 1, a + np.outer(t1 * l1, u1), b + np.outer(np.maximum(t2, 0) * l2, u2)); u = u1 * (1 - bl) + u2 * bl; u /= np.linalg.norm(u, axis=1, keepdims=True); d = Q - ax; d -= u * (d * u).sum(1, keepdims=True); d /= np.linalg.norm(d, axis=1, keepdims=True).clip(1e-9)
        sx = 1 if p == 'Left' else -1; e1 = np.array([sx, 0, 0]) - u * (u[:, :1] * sx); e1 /= np.linalg.norm(e1, axis=1, keepdims=True); e2 = np.cross(u, e1) * sx; ph = np.arctan2((d * e2).sum(1), (d * e1).sum(1)); r = pc(sl, t)[:, 0] / 1000
        fold = ss(.5, .8, t) * (1 - ss(1.1, 1.16, t)); wav = np.sin((t * 21 + 1.2 * np.sin(ph + .5) + .5 * np.sin(2 * ph + 2) + (0 if sx > 0 else 1.3))); r += fold * (.0062 * wav + .003 * np.sin(t * 37 + 2.2 * np.sin(ph - 1))) + (1 - fold) * ss(.05, .3, t) * .0032 * noise(np.c_[np.cos(ph) * 1.2, np.sin(ph) * 1.2, t * 1.1], 5 + (sx > 0), 1.6)
        A = ax + d * r[:, None]; k = ss(.25, .85, arm[p][m])[:, None]; B[m] = B[m] * (1 - k) + A * k; t_all[m] = np.where(arm[p][m] > .2, t, -1); phi[m] = ph; Rr[m] = r
    use = keep & (t_all < c['cuff'][0] + .12); F = s.F[use[s.F].all(1)]; u, F = np.unique(F, return_inverse=True); F = F.reshape(-1, 3); X = B[u]; yy = y[u]; w = 1 - ss(.35, .6, t_all[u]); X = relax(X, F, 40, .5, w); X = relax(X, F, 6)
    # settle: an even mesh, a little more linen round the body and along the arm than the outline needs, and gravity
    X0, F0, u0 = X, F, u; X, F, I_, B_ = even(X, F, .0066); mix = lambda v: (v[I_].T * B_.T).sum(-2).T if v.ndim == 1 else (v[I_] * B_[..., None]).sum(1); yy = mix(yy); W = mix(s.W[u0]); wa_ = mix(wa[u0]); t_ = t_all[u0]; t_ = np.where((t_[I_] < 0).any(1), t_[I_].max(1), mix(t_)); ph_ = phi[u0]; ph_ = np.arctan2(mix(np.sin(ph_)), mix(np.cos(ph_)))
    for _ in range(4): X = X + relax(s.out(X, .0085) - X, F, 6)
    X = s.out(X, .0075); arm_ = np.where(s.y(X) > c['hole'][-1][0], (wa_ > .5) * 1., ss(-.010, .040, np.abs(X[:, 0]) - np.abs(s.X(hole(s.y(X)) + c['ax'])))); wl, cf = c['waist'], c['cuff'][0]
    pin = np.full(len(X), .03); pin = np.maximum(pin, ss(wl - 5, wl + 1, yy) * (arm_ < .3)); pin = np.maximum(pin, ss(cf - .02, cf + .05, t_) * (arm_ > .9)); pin = np.maximum(pin, (1 - ss(98, 108, yy)) * (arm_ < .5))
    ext = lambda P: P + [(P[-1][0] + (P[-1][0] - P[-2][0]) * .4, P[-1][1] + (P[-1][1] - P[-2][1]) * .4, None)]; t0_ = BVHTree.FromPolygons([Vector(v) for v in X], F.tolist()); fr_ = X[:, 1] < s.Y(c['pax'] - 6)
    band_near = np.full(len(X), 9.)
    for q_, sg in ((c['top'], 1), (c['under'], -1)):
        A_, N_ = band3(s, ext(q_), t0_); S_ = side(A_, N_, 1); S_ *= np.sign((S_[60:160] * [sg, 0, -.6]).sum()); g_ = np.abs(signed(X, A_, S_)); near_ = np.sqrt(((X[:, None, ::2] - A_[None, ::6, ::2]) ** 2).sum(-1)).min(1); band_near = np.minimum(band_near, np.where(fr_, near_ / (c['band'] * s.mm), 9.)); pin = np.maximum(pin, .85 * (1 - ss(1.0, 1.9, np.minimum(g_, 9) / (c['band'] * s.mm))) * (near_ < .05) * fr_ * (arm_ < .5))
    tor = 1 - arm_; R = X * [1, 1, 1.01]; k = 1 + (.034 if s.male else .038) * tor * ss(104, wl - 30, yy); R[:, :2] *= k[:, None]
    for p in ('Left', 'Right'):
        a, h = J[p + 'Arm'], J[p + 'Hand']; ua = h - a; Ln = np.linalg.norm(ua); ua /= Ln; q = (X - a) @ ua / Ln; dd = X - a - np.outer(q * Ln, ua); m = arm_ * (X[:, 0] * a[0] > 0); R += (np.outer(np.maximum(q - .30, 0) * Ln * (.20 if s.male else .22), ua) + dd * .03) * m[:, None]
    Xd = X; X = drape(X, F, pin, [(s.V, s.F, .004)], rest=R, frames=34, bend=.25); D_ = X - Xd; D_ = D_ - .9 * relax(D_, F, 160); so_ = relax(D_, F, 26); low_ = ss(wl - 26, wl - 6, yy); fa_ = np.where(arm_ > .5, ss(.42, .75, t_), .12 + .45 * low_)[:, None]; fa_ = relax(np.repeat(fa_, 3, 1), F, 30); X = Xd + so_ * (.34 + .66 * fa_) + (D_ - so_) * (.06 + .94 * fa_); X = X + long_folds(s, X, F, yy, arm_, t_, ph_, wl) * ss(1.2, 3.2, band_near)[:, None]; th = np.arctan2(X[:, 0], -(X[:, 1] - s.section(c['torso'], np.clip(s.y(X), 96, 200))[1])); n = vnorm(X, F); d = ((X - relax(X, F, 40)) * n).sum(1); d -= np.median(d); dirt = np.clip(-d / .010, 0, .5); worn = np.clip(d / .009, 0, 1) ** 1.5 * .45; wau, tu, phu = wa_, t_, ph_
    X = X + relax(s.out(X, .0025) - X, F, 2); tree = BVHTree.FromPolygons([Vector(v) for v in X], F.tolist())
    # neckline paths
    ext = lambda P: P + [(P[-1][0] + (P[-1][0] - P[-2][0]) * .4, P[-1][1] + (P[-1][1] - P[-2][1]) * .4, None)]
    Pt, Nt = band3(s, ext(c['top']), tree); Pu, Nu = band3(s, ext(c['under']), tree); St = side(Pt, Nt, 1); St *= np.sign((St[60:160] * [1, 0, -.6]).sum()); Su = side(Pu, Nu, 1); Su *= np.sign((Su[60:160] * [-1, 0, -.6]).sum())
    gt, gu = signed(X, Pt, St), signed(X, Pu, Su); bk = (np.cos(th) < .1) & (s.y(X) > 101); gt[bk] = .05; gu[bk] = .05; hx = np.abs(s.X(hole(s.y(X)) + c['ax'])); gh = hx - np.abs(X[:, 0]); gh = np.where(s.y(X) > c['hole'][-1][0], np.where(wau > .5, -.05, .05), gh)
    per = 2 * math.pi * .155; uvt = np.c_[th / (2 * math.pi) * per, X[:, 2]]; uvs = np.c_[phu * .062, tu * .27]; band = c['band'] * s.mm; edge = np.exp(-(gh / .006) ** 2)
    A = np.c_[X, W, uvt, uvs, gt, gu, gh, edge, th, np.cos(th), dirt, worn, np.sin(phu), np.cos(phu)]; nw = W.shape[1]; k = 3 + nw
    def piece(name, g, uvi, thick=.0024, gap=None, per=None):
        a, fc = A, F
        for q in g: a, fc = clip(a, fc, q(a))
        P = a[:, :3]
        if gap is not None: P = P + vnorm(P, fc) * gap(a)[:, None]
        o = s.add(name, P, fc, a[:, k + uvi:k + uvi + 2], M['linen'], a[:, 3:k], thick, 1, dict(shade=np.clip(a[:, k + 7] * .6 + a[:, k + 10], 0, 1), worn=a[:, k + 11])); q = a[fc]
        if uvi == 0: flat(o, np.where(q[:, :, k + 9].mean(1) > 0, 1, 2) if name == 'wrap_body' else np.ones(len(q)), P[:, 2])
        else: g_ = np.arctan2(q[:, :, k + 12].mean(1), q[:, :, k + 13].mean(1)); flat(o, np.where(np.abs(g_) > 1.57, np.sign(g_), 0), -a[:, k + 3])
        return o
    G = lambda i: (lambda a: a[:, k + i]); low = lambda a: a[:, 2] - s.Z(c['waist'] - .4)
    piece('wrap_body', [lambda a: np.maximum(a[:, k + 5], a[:, k + 4] - .012), G(6), low], 0)
    pth = np.array([(q[0], q[1]) for q in c['top'] if q[1] > 108], float)      # on the wearer's right the front panel ends at its own collar: no scrap of it on the far shoulder
    piece('wrap_front', [G(4), G(6), low, lambda a: a[:, k + 9] + .17, lambda a: np.maximum(a[:, 0], a[:, 0] - s.X(np.interp(s.y(a[:, :3]), pth[:, 1], pth[:, 0]) - 4.))], 0, gap=lambda a: .0004 + .0042 * ss(0, .5, 1.75 - a[:, k + 8]) * ss(0, .03, a[:, k + 6]) * ss(99, 112, s.y(a[:, :3])))
    piece('sleeves', [lambda a: -a[:, k + 6] + .006], 2)
    # welted seams: round each armhole and down the middle of the back
    pv = s.parts['sleeves'].data; q = np.empty(len(pv.vertices) * 3); pv.vertices.foreach_get('co', q); q = q.reshape(-1, 3); e_ = np.sort(np.concatenate([(f_ := np.array([p_.vertices[:] for p_ in pv.polygons]))[:, [0, 1]], f_[:, [1, 2]], f_[:, [2, 0]]]), 1); e_, n_ = np.unique(e_, axis=0, return_counts=True); rim = np.unique(e_[n_ == 1]); seams = []; skd = KDTree(len(X)); [skd.insert(v, i) for i, v in enumerate(X)]; skd.balance(); NX = vnorm(X, F)
    for sx in (1, -1):
        r_ = q[rim]; r_ = r_[(r_[:, 0] * sx > 0) & (np.abs(np.abs(r_[:, 0]) - np.abs(s.X(hole(s.y(r_)) + c['ax'])) - .0) < .012)]; m_ = r_.mean(0); an = np.arctan2(r_[:, 2] - m_[2], r_[:, 1] - m_[1]); g_ = np.linspace(-math.pi, math.pi, 73)[:-1]; w_ = np.exp(-((an[None] - g_[:, None] + math.pi) % (2 * math.pi) - math.pi) ** 2 / .004); P_ = (w_ @ r_) / w_.sum(1, keepdims=True).clip(1e-9); P_ = P_[w_.sum(1) > .5]
        for _ in range(3): P_ = (np.roll(P_, 1, 0) + 2 * P_ + np.roll(P_, -1, 0)) / 4
        P_ = np.r_[P_, P_[:1]]; P_ = resample(P_, .004); P_ = P_ + NX[[skd.find(v)[1] for v in P_]] * .0016; seams.append(tube(P_, .0019, 8))
    zz = np.linspace(s.Z(100), s.Z(c['waist'] - 2), 90); P_ = [tree.ray_cast(Vector((0, .6, z_)), Vector((0, -1, 0)))[0] for z_ in zz]; P_ = np.array([v for v in P_ if v is not None]); P_[:, 1] += .0004; seams.append(tube(P_, .0015, 6))
    V_, F_, U_ = join(seams); s.add('wrap_seams', V_, F_, U_, M['linen'], None, 0, 1, dict(shade=np.full(len(V_), .25), worn=np.full(len(V_), .35)))
    # collar bands: a folded strip with a rounded edge, standing at the neck
    Pc, Nc, Sc = (np.concatenate([a[:0:-1], b]) for a, b in ((Pu, Pt), (Nu, Nt), (Su, St))); mid = len(Pu) - 1      # one band: up from under the front panel, round the neck, down over it
    for q in (Pc, Nc, Sc):
        for _ in range(12): q[mid - 30:mid + 30] = (q[mid - 31:mid + 29] + 2 * q[mid - 30:mid + 30] + q[mid - 29:mid + 31]) / 4
    Nc /= np.linalg.norm(Nc, axis=1, keepdims=True); Sc /= np.linalg.norm(Sc, axis=1, keepdims=True); far = np.abs(np.arange(len(Pc)) - mid) / mid; over = ss(-.25, .1, (np.arange(len(Pc)) - mid) / mid)
    def strip(name, hw, l_under, l_over, thick, mat, inset, sink, m=11):
        v = np.linspace(-1, 1, m); lift = l_under * (1 - over) + l_over * over - sink * ss(.55, .72, far) * (1 - over) + thick * .5; ins = inset[0] * (1 - over) + inset[1] * over; Q = Pc[:, None] + Sc[:, None] * (v[None, :, None] * hw + ins[:, None, None]); w = ss(.30, .60, far)[:, None]; w = np.maximum(w, ss(-.1, .9, v)[None] * .95)
        for a in range(len(Pc)):
            for b in range(m):
                h = tree.find_nearest(Vector(Q[a, b])); n_ = np.array(h[1]); n_ = n_ if n_ @ Nc[a] > 0 else -n_; Q[a, b] = (Q[a, b] + Nc[a] * lift[a]) * (1 - w[a, b]) + (np.array(h[0]) + n_ * lift[a]) * w[a, b]
        if name == 'shirt_collar': Q -= Nc[:, None] * (.0035 * ss(-.35, .25, v))[None, :, None]
        if name == 'collar': Q -= Nc[:, None] * (.0038 * ss(.15, 1, -v)[None, :, None] * over[:, None, None] * ss(.08, .3, far)[:, None, None])
        for _ in range(14): Q[1:-1] = (Q[:-2] + 2 * Q[1:-1] + Q[2:]) / 4
        L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Pc, axis=0), axis=1))]; O = s.out(Q.reshape(-1, 3), .0018 if name == 'shirt_collar' else .0062).reshape(Q.shape); D = O - Q; dl_ = np.linalg.norm(D, axis=-1, keepdims=True); D = D * np.minimum(1, .022 / dl_.clip(1e-6))
        for _ in range(12): D[1:-1] = (D[:-2] + 2 * D[1:-1] + D[2:]) / 4; D[:, 1:-1] = (D[:, :-2] + 2 * D[:, 1:-1] + D[:, 2:]) / 4
        Q = Q + D
        if name == 'collar':
            ov = np.where(over > .6)[0]; C2 = s.out(Q[ov].reshape(-1, 3), .0046, tree).reshape(len(ov), m, 3) - Q[ov]; C2 *= np.minimum(1, .016 / np.linalg.norm(C2, axis=-1, keepdims=True).clip(1e-6))
            for _ in range(4): C2[1:-1] = np.where(np.linalg.norm(C2[1:-1], axis=-1, keepdims=True) < 1e-5, (C2[:-2] + C2[2:]) / 2, C2[1:-1])
            Q[ov] += C2
        if name == 'collar':      # its lower end goes in under the belt with the rest of the front
            R_ = Q.reshape(-1, 3).copy(); y_ = s.y(R_); ax_ = s.section(c['torso'], np.clip(y_, 96, 210))[1]; th_ = np.arctan2(R_[:, 0], -(R_[:, 1] - ax_)); T_ = ring(s, c['torso'], np.clip(y_, 96, 210), th_, 2.5); rad = np.hypot(R_[:, 0], R_[:, 1] - ax_); lim = np.hypot(T_[:, 0], T_[:, 1] - ax_) + .0045; f_ = np.where(np.repeat(over, m) > .5, ss(c['waist'] - 9, c['waist'] - 3, y_), 0) * np.clip(1 - lim / rad.clip(1e-6), 0, 1)
            R_[:, 0] *= 1 - f_; R_[:, 1] = ax_ + (R_[:, 1] - ax_) * (1 - f_); Q = R_.reshape(Q.shape); print('COLLAR END in by mm', round(float((f_ * rad).max() * 1000), 1), flush=True)
        cutoff = slice(14, -48) if name == 'shirt_collar' else slice(12, -13 if s.male else -24); Q = Q[cutoff]; V = Q.reshape(-1, 3); s.add(name, V, grid(Q), np.stack(np.broadcast_arrays(L[cutoff][:, None], v[None] * hw), -1).reshape(-1, 2), mat, None, thick, 1)
    strip('collar', band, .0024, .0060, .0034, M['band'], (0, 0), .010)
    a, b = c['shirt']; strip('shirt_collar', band * .8, -.0012, .0034, .0018, M['shirt'], (-b * .38 * s.mm, -a * .38 * s.mm), .008)
    s.neck = (Pt, Nt, St, Pu, Nu, Su); return tree
def cuffs(s, M):
    """the sleeve turned back twice: three overlapping rolls round the forearm"""
    t0, t1, R = s.c['cuff']; J = s.f.J
    for p in ('Left', 'Right'):
        a, b, h = J[p + 'Arm'], J[p + 'ForeArm'], J[p + 'Hand']; u = (h - b); L = np.linalg.norm(u); u /= L; sx = 1 if p == 'Left' else -1; e1 = np.array([sx, 0, 0]) - u * u[0] * sx; e1 /= np.linalg.norm(e1); e2 = np.cross(u, e1) * sx; th = np.linspace(0, 2 * math.pi, 145)[:-1]; m = 46; q = np.linspace(0, 1, m)
        # profile: down the outside in soft rolls, round the lip and back up inside
        out = q < .8; z = np.where(out, q / .8, 1 - (q - .8) / .2 * .45); rr = np.where(out, 1 - .10 * np.exp(-((q / .8) / .07) ** 2) + .035 * np.sin(q / .8 * 3 * math.pi * 2 - 1.2), 1) - np.where(out, .06 * ss(.55, .8, q), .06 + .16 * ss(.8, .9, q))
        Q = np.empty((m, len(th), 3)); sk = .12 * np.cos(th - .4) + .05 * np.sin(2 * th + sx)
        for i in range(m):
            ro = R / 1000 * (rr[i] + (.030 * np.sin(z[i] * 19 + 2.1 * np.sin(th + sx) + 1.3 * np.sin(2 * th)) + .018 * np.sin(3 * th + z[i] * 9 + sx)) * (1 if out[i] else .3)); g = (t0 - 1) + (t1 - t0) * (z[i] + sk * (.5 + .5 * z[i])); Q[i] = b + np.outer(g * L, u) + (np.outer(np.cos(th), e1) * .96 + np.outer(np.sin(th), e2) * 1.05) * ro[:, None]
        V = s.out(Q.reshape(-1, 3), .0045); uv = np.stack(np.broadcast_arrays(th[None] * R / 1000, q[:, None] * .09), -1).reshape(-1, 2); s.add('cuff_' + p[0], V, grid(Q, True), uv, M['linen'], None, .003, 1, dict(shade=np.repeat(np.where(out, .35 * np.exp(-((np.sin(q / .8 * 3 * math.pi * 2 - 1.2) + 1) / .35) ** 2), .6), len(th))), period=np.full(len(V), 2 * math.pi * R / 1000))
def fold1(th, seed, n, w):
    """soft random folds round the body"""
    r = np.random.default_rng(seed); o = 0
    for i in range(n): c = (i + r.uniform(-.3, .3)) / n * 2 * math.pi - math.pi; d = (th - c + math.pi) % (2 * math.pi) - math.pi; o = o + r.uniform(.5, 1.2) * np.exp(-(d / (w * r.uniform(.6, 1.3))) ** 2)
    return o
def skirt(s, M):
    c = s.c; rng = s.rng; top = c['skirt'][0][0]; fr = []; under = []; laid = []
    for name, lift, seed in (('B', .000, 21), ('C', .0005, 23), ('A', .0045, 22)):
        a0, a1 = c[name]['a']; hem = np.array(c[name]['hem'], float); r0 = 50 * s.mm; nc = int(abs(a1 - a0) * RAD * r0 / .0028); nr = 120; th = np.linspace(a0, a1, nc); hy = np.interp(th, hem[:, 0], hem[:, 1]); x = th * RAD * r0; jag = 1.5 * noise(x[:, None], seed, 260) * .5 + 1.1 * noise(x[:, None], seed + 1, 700) * .5
        for _ in range(int(abs(a1 - a0) / 16)): q = rng.uniform(a0, a1); jag -= rng.uniform(1.5, 5) * np.exp(-((th - q) / rng.uniform(.5, 1.3)) ** 2)
        hy = hy + jag; v = np.linspace(0, 1, nr)[:, None]; Y = top + (hy - top) * v; t = np.broadcast_to(th * RAD, Y.shape); k = ss(top + 4, top + 70, Y); fo = fold1(t + .05 * np.sin(Y * .03 + seed), seed, 15, .085) - .55; ga = fold1(t, seed + 5, 34, .03) - .5; e = 1 - np.minimum(ss(a0, a0 + 5, th), ss(a1, a1 - 5, th))
        P = ring(s, c['skirt'], Y, t, 2.2); n = radial(P, s); P = P + n * (lift + .0040 * ga * (1 - ss(top + 14, top + 50, Y)) + .0050 * fo * k)[..., None]; gp = .0045 + lift
        for _ in range(4):
            O = s.out(s.out(P.reshape(-1, 3), .006), gp + .002, s.legs).reshape(P.shape); D = (O - P) * ss(.055, .10, np.abs(P[..., :1]))
            for _ in range(10): D[1:-1] = (D[:-2] + 2 * D[1:-1] + D[2:]) / 4; D[:, 1:-1] = (D[:, :-2] + 2 * D[:, 1:-1] + D[:, 2:]) / 4
            P = P + D
        # settle a coarser sheet of the same cut: gathered under the belt, freer below, its lower edge kept near the drawn outline
        nr_, nc_ = 46, max(24, int(nc * .0028 / .0062)); ir, ic = np.linspace(0, nr - 1, nr_), np.linspace(0, nc - 1, nc_); C_ = upsample(P, nr_, nc_) if False else P[np.round(ir).astype(int)][:, np.round(ic).astype(int)]; vv = np.broadcast_to(np.linspace(0, 1, nr_)[:, None], (nr_, nc_)); wide = 1 + .10 * (1 - ss(0, .45, vv)) + .07; th_ = th[np.round(ic).astype(int)] * RAD; mid_ = C_.mean((0, 1)); R_ = C_.copy(); ax_ = np.array([0, float(s.section(c['skirt'], top + 40)[1])]); R_[..., :2] = ax_ + (C_[..., :2] - ax_) * wide[..., None]; R_[..., 2] = C_[:1, :, 2] + (C_[..., 2] - C_[:1, :, 2]) * 1.01
        pn = np.maximum(1 - ss(.02, .075, vv), .012 + .02 * ss(.8, 1, vv)); G_ = grid(C_); Fq = np.concatenate([G_[:, [0, 1, 2]], G_[:, [0, 2, 3]]]); bod = [(s.V, s.F, .004), (*s.legs_, .002)] + under
        for tr in laid:      # it must start clear of the panels already hung, or it catches in them
            U_ = s.out(C_.reshape(-1, 3), .0075, tr).reshape(C_.shape) - C_
            for _ in range(3): U_[1:-1] = np.maximum(np.abs(U_[1:-1]), np.abs(U_[:-2] + 2 * U_[1:-1] + U_[2:]) / 4) * np.sign(U_[:-2] + 2 * U_[1:-1] + U_[2:])
            C_ = C_ + U_
        D_ = drape(C_.reshape(-1, 3), Fq, pn.ravel(), bod, rest=R_.reshape(-1, 3), frames=36, bend=.6).reshape(C_.shape); E_ = D_ - C_; E_ = E_ - .92 * sag(E_, 60) * [1, 1, 1.05]; E_ = E_ * (.12 + .88 * np.minimum(ss(0, .20, np.abs(th_ - a0 * RAD)), ss(0, .20, np.abs(a1 * RAD - th_))))[None, :, None]; D_ = C_ + E_; under.append((D_.reshape(-1, 3), Fq, .003)); P = P + upsample(E_, nr, nc); P = P + n * (.003 * ss(.88, 1, v) * noise(x[:, None], seed + 3, 60))[..., None]
        for tr in laid:
            D = s.out(P.reshape(-1, 3), .0042, tr).reshape(P.shape) - P; D *= np.minimum(1, .016 / np.linalg.norm(D, axis=-1, keepdims=True).clip(1e-6))
            for _ in range(5): D[1:-1] = (D[:-2] + 2 * D[1:-1] + D[2:]) / 4; D[:, 1:-1] = (D[:, :-2] + 2 * D[:, 1:-1] + D[:, 2:]) / 4
            P = P + D
        G4 = grid(P[::2, ::2]); laid.append(BVHTree.FromPolygons([Vector(q_) for q_ in P[::2, ::2].reshape(-1, 3)], G4.tolist()))
        fo = np.zeros(P.shape[:2]); sm = P.copy()
        for _ in range(60): sm[1:-1] = (sm[:-2] + 2 * sm[1:-1] + sm[2:]) / 4; sm[:, 1:-1] = (sm[:, :-2] + 2 * sm[:, 1:-1] + sm[:, 2:]) / 4
        fo = ((P - sm) * n).sum(-1) / .0035 + .15
        V = P.reshape(-1, 3); q = np.abs(V[:, 0]) > .10; V[q] = s.out(V[q], gp * .8, s.legs); uv = np.stack(np.broadcast_arrays(x[None], s.Z(Y)), -1).reshape(-1, 2); hemd = (hy - Y) * s.mm; sh = .42 * np.exp(-(hemd / .006) ** 2) + .35 * np.exp(-((hemd - .024) / .0011) ** 2) + .30 * np.exp(-((hemd - .034) / .0011) ** 2); sh = np.maximum(sh, .35 * np.exp(-((np.minimum(th - a0, a1 - th) * RAD * r0 - .008) / .0011) ** 2)); sh = np.maximum(sh, .5 * (1 - ss(top + 6, top + 16, Y))); sh = np.clip(sh + np.clip(.42 - fo, 0, .6) * .30 * k + .22 * ss(.55, 1, v) + .10 * noise(np.stack([t, Y * .02], -1).reshape(-1, 2), seed + 2, 5).reshape(Y.shape), 0, .9)
        s.add('skirt_' + name, V, grid(P), uv, M['skirt'], None, .0024, 1, dict(shade=sh.ravel(), worn=(np.clip(fo - .15, 0, 1) * .5 * k * (1 - .5 * v)).ravel())); Q = V.reshape(P.shape)
        for _ in range(int(abs(a1 - a0) * 1.5)):
            i = rng.integers(2, nc - 2); L = rng.uniform(.004, .020) * (1.8 if rng.random() < .12 else 1); d = rng.normal(size=3) * [.35, .35, .1] + [0, 0, -1]; z = np.linspace(0, 1, 6)[:, None]; fr.append(tube(Q[-1, i] + [0, 0, .004] + d * L * z + np.sin(z * 4 + rng.uniform(0, 6)) * rng.normal(size=3) * .0012, .00042, 4))
    V, F, U = join(fr); s.add('hem_threads', V, F, U, M['thread'], None, 0)
def trousers(s, M):
    c = s.c; leg = [(a, b, 0, d) for a, b, _, d in c['leg']]; y0, y1 = leg[0][0], leg[-1][0]; th = np.linspace(0, 2 * math.pi, 181)[:-1]; ys = np.concatenate([np.linspace(y0, 360, 70, False), np.linspace(360, y1, 60)]); T = pc(leg, ys); C = pc(c['legc'], ys)
    LV, LF = [], []
    for p, sx in (('L', 1), ('R', -1)):
        Q = np.empty((len(ys), len(th), 3))
        for i, y in enumerate(ys):
            hw, hd = T[i, 0], T[i, 2]; g = ss(365, 392, y); n = 2.25; a, b = np.sin(th), np.cos(th); r = (np.abs(a) ** n + np.abs(b) ** n) ** (-1 / n)
            f = .9 * ss(300, 350, y) * (1 - g) * noise(np.c_[a * 1.1, b * 1.1, np.full(len(th), y * .012)], 31 + sx, 1.7) + (2.0 * g * (1 - ss(391, 396, y))) * (np.sin(th * 7 + 1.5 * np.sin(2 * th + sx) + y * .05) * .8 + .5 * np.sin(th * 13 + sx * 2)) + 1.0 * ss(368, 384, y) * (1 - ss(388, 395, y)) * np.sin(y * .55 + 2 * np.sin(th + sx) + np.sin(3 * th))
            inn = max(C[i, 0] - hw + 1, 0) * (1 - ss(340, 357, y)); x = C[i, 0] + (hw + f + np.where(a < 0, inn, 0)) * a * r; x = np.maximum(x, .2) if y < 352 else x; Q[i] = np.c_[sx * x * s.mm, s.Y(C[i, 1]) - (hd + f) * b * r * s.mm, np.full(len(th), s.Z(y))]
        F = grid(Q, True); F = F if sx > 0 else F[:, ::-1]; V = s.out(Q.reshape(-1, 3), .003); nr_, nc_ = 44, 64; Q3 = V.reshape(Q.shape); i0 = int(np.searchsorted(ys, 278)); ir = np.round(np.linspace(i0, len(ys) - 1, nr_)).astype(int); ic = np.round(np.linspace(0, len(th), nc_, endpoint=False)).astype(int); C_ = Q3[ir][:, ic]; yy_ = ys[ir][:, None] * np.ones(nc_); G_ = grid(C_, True); G_ = G_ if sx > 0 else G_[:, ::-1]; Fq = np.concatenate([G_[:, [0, 1, 2]], G_[:, [0, 2, 3]]]); mx = C_.mean(1, keepdims=True); R_ = mx + (C_ - mx) * [1.09, 1.09, 1]; R_[..., 2] = C_[..., 2] - np.maximum(yy_ - 300, 0) * s.mm * .075; pn = np.maximum(np.maximum(1 - ss(279, 292, yy_), ss(389, 393, yy_)), .03); pn = np.maximum(pn, (np.abs(C_[..., 0]) < .004) * 1.)
        D_ = drape(C_.reshape(-1, 3), Fq, pn.ravel(), [(s.V, s.F, .002)], rest=R_.reshape(-1, 3), frames=36, bend=.5).reshape(C_.shape); E_ = D_ - C_; E_ = E_ - .85 * sag(E_, 40, True); E_ = np.concatenate([E_[:, -3:], E_, E_[:, :4]], 1); a_ = np.r_[ic[-3:] - len(th), ic, ic[:4] + len(th)]; E1 = np.stack([pc(np.c_[a_, E_[i]], np.arange(len(th))) for i in range(nr_)]); E2 = np.stack([pc(np.c_[ir, E1[:, j]], np.arange(len(ys))) for j in range(len(th))], 1); E2[:i0] = 0; V = V + E2.reshape(-1, 3); x_ = V.reshape(Q.shape); mc = x_.mean(1, keepdims=True); V = (x_ + (mc - x_) * [1, 1, 0] * (.10 * ss(391, 396, ys))[:, None, None]).reshape(-1, 3); x_ = V.reshape(Q.shape); sm = x_.copy()
        for _ in range(40): sm = (np.roll(sm, 1, 1) + 2 * sm + np.roll(sm, -1, 1)) / 4; sm[1:-1] = (sm[:-2] + 2 * sm[1:-1] + sm[2:]) / 4
        N3 = vnorm(V, np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])); dd = ((x_ - sm).reshape(-1, 3) * N3).sum(1); wo = np.clip(dd / .005, 0, 1) ** 1.5 * .5; dk = np.clip(-dd / .006, 0, .5); LV.append(V); LF.append(F + (0 if sx > 0 else len(V))); 0 and ss(300, 340, s.y(V)) * (1 - ss(388, 396, s.y(V))); sh = .55 * np.exp(-((th - math.pi / 2) * .1 / .0016) ** 2)[None] * np.ones(len(ys))[:, None]; s.add('trousers_' + p, V, F, np.stack(np.broadcast_arrays(th[None] * .11, s.Z(ys)[:, None]), -1).reshape(-1, 2), M['dark'], None, .0024, 1, dict(shade=np.clip(sh.ravel() + dk, 0, 1), worn=wo), period=np.full(len(V), 2 * math.pi * .11))
    legs_tree(s, LV, LF)
def legs_tree(s, V, F): F = np.concatenate(F); V = np.concatenate(V); F = F[(np.abs(V[F][:, :, 0]) > .014).any(1)]; s.legs = BVHTree.FromPolygons([Vector(v) for v in V], F.tolist()); s.legs_ = (V, F); n = s.legs.find_nearest(Vector((0, -1, s.Z(300)))); assert n[1].y < 0, 'trousers inside out'
def bindings(s, M):
    c = s.c; w = c['wrap']; cc = c['wrapc']; y0, y1 = w[0][0], w[-1][0]
    def pt(y, th, sx, off):
        R = pc(w, y); C = pc(cc, y); return np.stack([sx * (C[..., 0] + (R[..., 0] + off) * np.sin(th)) * s.mm, s.Y(C[..., 1]) - (R[..., 1] + off) * np.cos(th) * s.mm, s.Z(y)], -1)
    for p, sx in (('L', 1), ('R', -1)):
        th = np.linspace(0, 2 * math.pi, 145)[:-1]; ys = np.linspace(y0, y1, 200); Y, T = np.meshgrid(ys, th, indexing='ij'); ph = (Y - y0) / 8.5 + .55 * np.sin(T + sx) + .16 * np.sin(3 * T) + .30 * noise(np.stack([np.sin(T), np.cos(T), Y * .07], -1).reshape(-1, 3), 47, 1.4).reshape(Y.shape); lay = ph % 1; wr = crease(np.stack([np.sin(T) * .6, np.cos(T) * .6, Y * .09], -1).reshape(-1, 3), 43 + sx, np.array([2.2, 2.2, 3.6])).reshape(Y.shape); Q = pt(Y, T, sx, -1.15 + .60 * (1 - lay) * ss(0, .10, lay) + .30 * wr)
        s.add('binding_' + p, Q.reshape(-1, 3), grid(Q, True) if sx > 0 else grid(Q, True)[:, ::-1], np.stack([T * .055, s.Z(Y)], -1).reshape(-1, 2), M['bind'], None, .0018, 0, dict(shade=np.clip(.10 + .75 * np.exp(-(lay / .10) ** 2) + .4 * np.exp(-((1 - lay) / .06) ** 2) + np.clip(-wr * .5, 0, .4), 0, 1).ravel(), worn=np.clip(wr * .35, 0, .4).ravel()), period=np.full(Q.size // 3, 2 * math.pi * .055)); parts = []; shades = []; worns = []
        def strip(yc, a, hw, off, k, le):
            """a flat strip of cloth along a path round the leg, pulled tight: long creases, rolled edges"""
            v = np.linspace(-1, 1, 15); m = len(a); z = np.linspace(0, 1, m)[:, None]; q2 = np.stack([z * le + 0 * v[None], v[None] * .5 + 0 * z], -1).reshape(-1, 2); w = hw * (1 + .16 * noise(z * le, 50 + k, 1.6))[:, None]; Y = np.clip(yc[:, None] + v[None] * w, y0 - 1, y1 + 3); r = crease(q2, 60 + k, np.array([1.1, 8.])).reshape(m, 15); r2 = noise(q2, 61 + k, np.array([5., 9.])).reshape(m, 15); o = off[:, None] + .26 * r + .10 * r2 + .30 * (np.abs(v[None]) ** 4) * (1 - .5 * np.abs(v[None]) ** 12) - .55 * ss(.93, 1, np.abs(v[None])); Q = pt(Y, np.broadcast_to(a[:, None], Y.shape), sx, o); parts.append((Q.reshape(-1, 3), grid(Q), np.stack(np.broadcast_arrays(z * le * .055, v[None] * hw * s.mm), -1).reshape(-1, 2))); shades.append(np.clip(.85 * np.abs(v[None]) ** 8 + np.clip(-r * .55, 0, .5), 0, 1).ravel()); worns.append(np.clip(r * .4, 0, .45).ravel())
        span = y1 - y0 - 10; turns = 2.85; k = 0
        for dr in (1, -1):
            for st in (0, 1):
                z = np.linspace(0, 1, 460); a = dr * (z * turns * 2 * math.pi + math.pi / 2) + st * math.pi + .12 * dr + .10 * np.sin(z * 17 + k + sx); yc = y0 + 3 + span * (z + .55 * np.sin(2 * a) * dr / (2 * turns * 2 * math.pi)) + .9 * np.sin(z * 13 + 2.1 * k + sx); strip(np.clip(yc, y0 + 1.5, y1 - 2), a, 2.05, .20 + .33 * (dr > 0) + .22 * np.sin(a + st * 2 + (dr > 0) * math.pi), k, 2 * math.pi * turns); k += 1
        for yc_, tl, n_ in ((y0 + 2.6, .5, 1.15), (y1 - 9.5, 1.4, 1.2), (y1 - 6.0, 1.0, 1.1)): a = np.linspace(0, n_ * 2 * math.pi, 220) + 2 * sx; strip(yc_ + tl * np.sin(a + sx), a, 2.3, np.full(220, .62) + .25 * np.linspace(0, 1, 220), k, 2 * math.pi * n_); k += 1
        V, F, U = join(parts); s.add('strips_' + p, V, F, U, M['strip'], None, .0016, 0, dict(shade=np.concatenate(shades), worn=np.concatenate(worns)))
def belt(s, M):
    c = s.c; b = c['belt']; ys = np.linspace(b[0][0], b[-1][0], 60); th = np.linspace(-math.pi, math.pi, 241)[:-1]; Y, T = np.meshgrid(ys, th, indexing='ij'); v = (Y - ys[0]) / (ys[-1] - ys[0]); ph = v * 4 * 2 * math.pi + 1.1 * np.sin(T * 2 + .5) + .6 * np.sin(T * 5); f = .0036 * np.sin(ph) + .0017 * np.sin(ph * 2.3 + T * 3); P = ring(s, b, Y, T, 2.3); P = P + radial(P, s) * (f - .003 * (1 - np.sin(np.pi * np.clip(v, 0, 1)) ** .4))[..., None]; s.add('belt', s.out(P.reshape(-1, 3), .0085), grid(P, True), np.stack([T * .14, s.Z(Y)], -1).reshape(-1, 2), M['belt'], None, .003, 1, dict(shade=(.55 * ss(.2, 1, -np.sin(ph))).ravel()), period=np.full(P.size // 3, 2 * math.pi * .14))
    R = c['rope']; r = R['r'] * s.mm; o = []
    for i, t in enumerate(R['turns']):
        a = np.array(t, float); u = np.linspace(0, len(a) - 1, 400); q = pc(np.c_[np.arange(len(a)), a], u); P = ring(s, b, q[:, 1], q[:, 0] * RAD, 2.3); o.append(rope(P + radial(P, s) * (r * (1.15 + .5 * (i == 1) * ss(0, 60, q[:, 0]) * (1 - ss(60, 130, q[:, 0]))))[..., None] if False else P + radial(P, s) * (r * 1.15 + np.where((i == 1) & (np.abs(q[:, 0] - 25) < 40), r * .7, 0))[:, None], r))
    kx, ky, kp = R['knot']; K = lambda pts: np.array([(s.X(kx + a), s.Y(kp + d), s.Z(ky + e)) for a, e, d in pts])
    o.append(rope(K([(3, 1, -3), (0, -1, 1), (-6, -5, 1.5), (-12, -3, 0), (-13.5, 3, 0), (-9, 6, .5), (-3, 3, 2.5), (1, 0, 3)]), r)); o.append(rope(K([(-2, 1, 0), (3, -2, 2.5), (8, -1, 2.5), (13, 3, 1.5), (13.5, 8, 1), (9, 10, 1.5), (4, 6, 2), (0, 2, 2)]), r)); a = np.linspace(-.3, 2 * math.pi + .5, 24); o.append(rope(K([(-1 + 2.2 * math.sin(q) * .6 + 1.2 * (q / 6), -6.8 * math.cos(q) * .95 + .4, 1.2 + 4.2 * math.sin(q * 1. + .0)) for q in a]), r * 1.05)); o.append(rope(K([(-4, -6, 1), (-1, -7, 4), (3, -4, 5), (3, 2, 5), (-1, 5, 4), (-5, 6, 2)]), r))
    fr = []
    for i, t in enumerate(R['tails']):
        P = tail_path(s, t); L = R['tassel'][i] * s.mm; bra = (not s.male) or i == 1; P = resample(P, .002); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; cut = d[-1] - L; body = P[d <= cut]; e = body[-1]; o.append(braid(body, r * .95, r * .62, (0, -1, 0)) if bra else rope(body, r)); tie = [e + [math.cos(q) * r * 1.0, math.sin(q) * r * 1.0, -.002 - q * .0009] for q in np.linspace(0, 6 * math.pi, 60)]; fr.append(tube(np.array(tie), .0011, 6)); fr.append(threads(s.rng, 80, e - [0, 0, .001], r * 2.0, L * .97, .00085, .005, (P[-1] - e) / np.linalg.norm(P[-1] - e)))
    V, F, U = join(o); s.add('rope_belt', V, F, U, M['rope'], None, 0); V, F, U = join(fr); s.add('rope_tassels', V, F, U, M['rope'], None, 0)
def shoes(s, M):
    """slip-on cloth shoes built in the order a cobbler would: stitched sole with a low heel, upper with a real opening, heel piece, raised toe cap, pale band over the instep, piping along every joint"""
    c = s.c['shoe']; H, T0 = c['heel'], c['toe']; L = T0 - H; bell = lambda d, w: np.exp(-(d / w) ** 2)
    zs = lambda u: 5.3 - 2.0 * ss(.24, .46, u) + 1.7 * np.clip((u - .80) / .2, 0, 1) ** 2      # top of the sole, px over the ground
    zb = lambda u: 1.35 * ss(.272, .284, u) * (1 - ss(.42, .60, u)) + 1.7 * np.clip((u - .78) / .22, 0, 1) ** 2      # its underside: heel block, waist, a little spring at the toe
    cap = lambda v: .655 - .175 * np.abs(v) ** 1.35; heelp = lambda v: .115 + .165 * ss(.42, 1, np.abs(v)) ** .8      # where the toe cap and the heel piece end, on the way from ridge (v 0) to sole (v 1)
    halfw = lambda u: np.maximum(pc(c['half'], np.clip(u, 0, 1))[..., 0] * np.sqrt(np.clip(1 - np.clip((u - .80) / .20, 0, 1) ** 2.6, 0, 1)) * np.sqrt(np.clip(1 - np.clip((.06 - u) / .06, 0, 1) ** 2, 0, 1)), .02)
    for p, sx in (('L', 1), ('R', -1)):
        a = c['turn'] * RAD; xc = c['c']; mid = .45; seed = 70 + sx
        def world(u, x, z):       # u along the foot 0..1, x sideways px (outward +), z px over the ground
            l = (u - mid) * L; bend = -2.0 * np.sin(np.pi * np.clip(u, 0, 1)) ** 2 + 1.0 * u; X = xc + (x + bend) * math.cos(a) + l * math.sin(a); Yp = H + mid * L + l * math.cos(a) - (x + bend) * math.sin(a) * .6; return np.stack(np.broadcast_arrays(sx * X * s.mm, s.Y(Yp), z * s.mm), -1)
        def form(u, v):
            """a point of the upper: v -1..1 from the inner side of the sole over the ridge to the outer side"""
            u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float)); w = halfw(u); top = s.c['sole'] - pc(c['top'], np.clip(u, 0, 1))[..., 0]; z0 = zs(u) - .4; q = v * math.pi / 2; n = 2.15 + .35 * ss(.62, .85, u) - .25 * bell(u - .48, .12); r = (np.abs(np.sin(q)) ** n + np.abs(np.cos(q)) ** n) ** (-1 / n); sn, cs = np.sin(q) * r, np.cos(q) * r; hh = np.maximum(top - z0, .1); x = w * sn * (1 + .055 * np.sin(math.pi * np.clip(cs, 0, 1)) - .035); du = .030 * cs ** 1.5 * (1 - u) ** 12 - .022 * cs ** 2 * u ** 14
            return world(u + du, x, z0 + hh * cs)
        nu, nv = 230, 121; e = np.linspace(0, 1, nu); u = e - .075 * np.sin(2 * math.pi * e); v = np.linspace(-1, 1, nv); U, V = np.meshgrid(u, v, indexing='ij'); av = np.abs(V); P0 = form(U, V); N0 = np.cross(np.gradient(P0, axis=0), np.gradient(P0, axis=1)); N0 /= np.linalg.norm(N0, axis=-1, keepdims=True).clip(1e-12); N0 *= np.sign((N0[nu // 2, nv // 2] * [0, 0, 1]).sum())
        for _ in range(6): N0[1:-1] = (N0[:-2] + 2 * N0[1:-1] + N0[2:]) / 4; N0[:, 1:-1] = (N0[:, :-2] + 2 * N0[:, 1:-1] + N0[:, 2:]) / 4
        for q_, sg in ((0, 1), (-1, -1)): N0[q_] = (N0[q_] + N0[q_][::-1] * [1, 1, 1]) / 2; N0[q_] /= np.linalg.norm(N0[q_], axis=-1, keepdims=True).clip(1e-9)
        def skin_(u_, v_, lift=0.):
            """the same, lift px off the surface"""
            u_, v_, lf = np.broadcast_arrays(np.asarray(u_, float), np.asarray(v_, float), np.asarray(lift, float)); a_ = np.interp(u_, u, np.arange(nu)).clip(0, nu - 1.001); b_ = np.interp(v_, v, np.arange(nv)).clip(0, nv - 1.001); i_, j_ = a_.astype(int), b_.astype(int); fa, fb = (a_ - i_)[..., None], (b_ - j_)[..., None]; G = lambda A: (A[i_, j_] * (1 - fa) + A[i_ + 1, j_] * fa) * (1 - fb) + (A[i_, j_ + 1] * (1 - fa) + A[i_ + 1, j_ + 1] * fa) * fb; return G(P0) + G(N0) * lf[..., None] * s.mm
        lay = .42 * ss(-.004, .004, U - cap(V)) + .40 * ss(-.004, .004, heelp(V) - U); q3 = np.stack([U * 3.2, V * 1.1], -1).reshape(-1, 2); wr = (crease(q3, seed, np.array([9., 3.4])) * .11 + crease(q3, seed + 5, np.array([22., 8.])) * .05).reshape(U.shape); vamp = bell(U - .60, .10) * (1 - ss(.55, .95, av)); flex = .10 * vamp * np.sin(U * 175 + 2.2 * np.sin(V * 3) + sx); lift = lay + wr * ss(0, .1, U) + flex - (.14 if s.male else 0.) * bell(V, .030) * ss(.70, .74, U) * (1 - ss(.93, .99, U)) + .10 * noise(q3, seed + 9, 30).reshape(U.shape); lift = lay + (lift - lay) * (1 - .85 * ss(.84, .95, U))
        P = P0 + N0 * lift[..., None] * s.mm; vo = .76 * np.sqrt(np.clip(1 - ((U - .265) / .225) ** 2, 0, 1)) * (1 - .10 * ss(.1, .4, U)); hole = av < vo; F = grid(P); mask = hole.ravel()[F].all(1); F = F[~mask]; F = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]); F = F if sx > 0 else F[:, ::-1]
        sh = .75 * bell(U - cap(V) + .006, .006) + .75 * bell(U - heelp(V) - .006, .006) + .55 * (1 - ss(0, .10, 1 - av)) + (.30 if s.male else 0.) * bell(V, .035) * ss(.70, .74, U) + np.clip(-(wr + flex) * 1.6, 0, .4); wo = np.clip(.55 * bell(U - cap(V) - .010, .008) + .5 * bell(U - heelp(V) + .010, .008) + np.clip((wr + flex) * 1.5, 0, .45) + .25 * bell(U - .93, .06), 0, .8); used = np.unique(F); ix = np.full(P.shape[0] * P.shape[1], -1); ix[used] = np.arange(len(used)); uv = np.stack([U * .27, V * .085], -1).reshape(-1, 2)
        o_s = s.add('shoe_' + p, P.reshape(-1, 3)[used], ix[F], uv[used], M['shoe'], None, .0022, 0, dict(shade=np.clip(sh, 0, .95).ravel()[used], worn=wo.ravel()[used])); fu, fv = U.ravel()[F].mean(1), V.ravel()[F].mean(1); flat(o_s, np.where(fu > cap(fv), 1, np.where(fu < heelp(fv), 2, 3)), -P.reshape(-1, 3)[used][:, 1])
        # pale band laid over the instep, its lower ends caught in the side seam
        k = np.linspace(0, 1, 40); vv = np.linspace(-.60, .60, 90); K, W = np.meshgrid(k, vv, indexing='ij'); aw = np.abs(W) / .6; u1 = .475 - .115 * aw ** 1.2; u2 = cap(W) + .012 - .02 * aw; uu = u1 + (u2 - u1) * K; rim = np.minimum(np.minimum(K, 1 - K) * .18, (.60 - np.abs(W)) * .5); Q = skin_(uu, W, .30 + .30 * ss(0, .010, rim) + .10 * crease(np.stack([uu * 3, W], -1).reshape(-1, 2), seed + 20, np.array([16., 5.])).reshape(K.shape) + .10 * np.sin(K * 21 + 1.5 * np.sin(W * 4)))
        s.add('shoe_band_' + p, Q.reshape(-1, 3), grid(Q) if sx > 0 else grid(Q)[:, ::-1], np.stack([K * .06, W * .09], -1).reshape(-1, 2), M['strap'], None, .0016, 0, dict(shade=np.clip(.55 * bell(rim - .012, .004) + .35 * (1 - ss(0, .006, rim)), 0, 1).ravel(), worn=(.4 * bell(rim - .004, .004)).ravel())); pipe = []
        t = np.linspace(-1, 1, 90); pipe.append(tube(skin_(cap(t), t, .30), .0013, 7)); pipe.append(tube(np.concatenate([skin_(heelp(t), t, .25)[(np.abs(t) > .50) & (t < 0)]]), .0013, 7)); pipe.append(tube(skin_(heelp(t), t, .25)[(np.abs(t) > .50) & (t > 0)], .0013, 7))
        for sg in (1, -1): w1 = np.linspace(heelp(.62), .475 - .115 + .02, 24); pipe.append(tube(skin_(w1, sg * (.60 + .03 * np.sin((w1 - .2) * 9)), .22), .0011, 6))
        o_ = np.linspace(0, 2 * math.pi, 161); uo = .265 - .225 * np.cos(o_); vo_ = .76 * np.abs(np.sin(o_)) * (1 - .10 * ss(.1, .4, uo)) * np.sign(np.sin(o_)); rimp = skin_(np.clip(uo, .004, 1), vo_, .10); pipe.append(tube(rimp, .0026, 9)); V_, F_, U_ = join(pipe); s.add('shoe_piping_' + p, V_, F_, U_, M['pale'], None, 0, 0, dict(shade=np.full(len(V_), .08)))
        # sole: outsole, groove, welt
        n = 420; q = np.linspace(0, 2 * math.pi, n + 1)[:-1]; us = .5 - .507 * np.cos(q); uc = np.clip(us, 0, 1); h2 = pc(c['half'], uc)[:, 0] * np.sqrt(np.clip(1 - np.abs(2 * us - 1).clip(0, 1.02) ** 9, 0, 1)) ; sd_ = np.sign(np.sin(q)) * np.minimum(1, np.abs(np.sin(q)) * 3.2) ** .5; rough = .16 * noise(np.c_[np.cos(q), np.sin(q)], seed + 30, 34) + .10 * noise(np.c_[np.cos(q), np.sin(q)], seed + 31, 90); rows, shd = [], []
        for k_, g, sd in ((0, -1.6, .5), (0, -.2, .5), (.10, .55, .25), (.34, .85, 0), (.60, .80, 0), (.66, .45, .9), (.72, .45, .9), (.78, .85, 0), (.95, .90, 0), (1., .55, .1), (1., -.9, .5)): b_, t_ = zb(us), zs(us); rows.append(world(us, sd_ * (h2 + g + rough * (.1 < k_ < 1)), b_ + (t_ - b_) * k_ + .10 * rough * (k_ > .9))); shd.append(np.full(n, sd))
        Q = np.array(rows); F = grid(Q, True); F = F if sx > 0 else F[:, ::-1]; m_ = n // 2; cp = np.c_[np.arange(0, m_ - 1), np.arange(1, m_), n - 1 - np.arange(1, m_), n - 1 - np.arange(0, m_ - 1)]; F = np.concatenate([F, cp if sx > 0 else cp[:, ::-1], (cp + 10 * n)[:, ::-1] if sx > 0 else cp + 10 * n]); s.add('sole_' + p, Q.reshape(-1, 3), F, np.stack(np.broadcast_arrays((q * .1)[None], np.arange(11)[:, None] * .003), -1).reshape(-1, 2), M['sole'], None, 0, 0, dict(shade=np.concatenate(shd), worn=np.clip(np.tile(rough, 11) * 1.5, 0, .5)), period=np.full(Q.size // 3, 2 * math.pi * .1))
        st = []
        for i in range(96):
            t = i / 96 * 2 * math.pi; tt = t + np.array([0, .02, .04])
            if np.ptp(np.sign(np.sin(tt))): continue
            us_ = .5 - .5 * np.cos(tt); h = pc(c['half'], us_)[:, 0] * np.sqrt(np.clip(1 - np.abs(2 * us_ - 1) ** 9, 0, 1)); st.append(tube(world(us_, np.sign(np.sin(tt)) * (h + .62), zs(us_) + .12), .0007, 5))
        if not s.male:
            for d_ in (1, -1):
                for u0 in (.455, .495, .53): w1 = np.linspace(-.40, .40, 40); st.append(tube(skin_(u0 + .022 * d_ * w1 / .40, w1, .85 + .25 * np.sin(w1 * 8 + d_)), .0013, 7))
        V_, F_, U_ = join(st); s.add('shoe_stitch_' + p, V_, F_, U_, M['thread'], None, 0)
def materials(sex):
    m = sex == 'male'; g = (.330, .245, .196) if m else (.362, .270, .218); dim = .70; k = lambda c, f: tuple(min(.8, x * f) for x in c); g = k(g, dim * (.88 if m else .95)); bd = k((.27, .185, .128), (.72 if m else 1.02) * dim)
    return dict(linen=linen('linen', k(g, 1.02 if m else .97), crease=0., mottle=.45), skirt=linen('linen_skirt', k(g, .74 if m else .92), crease=0.), band=linen('linen_band', k(g, .84), rows=(-.021, .021, -.0185)), shirt=linen('linen_cream', (.56, .47, .385), .75, .0012), dark=linen('linen_charcoal', k((.061, .0465, .0405), .74 if m else .88), .55, .0015, sheen=.04), belt=linen('linen_belt', k((.140, .098, .072), (1.85 if m else 1.09) * dim), .6), bind=linen('linen_binding', k(bd, .9), .62), strip=linen('linen_strip', k(bd, 1.2), .62), rope=linen('hemp', (.158, .102, .063), .45, .0009, sheen=.1, ridge=.2), thread=linen('thread', (.23, .175, .13), .7, .001, ridge=.2), shoe=linen('cloth_shoe', k((.135, .094, .068), .98 if m else 1.9), .6, .0014), pale=linen('linen_pale', (.300, .225, .165), .7, .0014), strap=linen('linen_strap', (.40, .305, .228) if m else k((.135, .094, .068), 1.95), .7, .0014), sole=linen('sole', (.200, .145, .103) if m else (.225, .163, .117), .6, .0016))
def follow(s):
    """Skirt, rope ends and upper trousers share one smooth rule: hips at the belt, thighs below the hip joint, left passing gently into right. What lies in layers moves in layers."""
    hy = float(s.y(s.f.J['LeftUpLeg'][None])[0]); im = [s.names.index(n) for n in ('Hips', 'LeftUpLeg', 'RightUpLeg')]
    for n, o in s.parts.items():
        if not n.startswith(('skirt_', 'hem_', 'trousers_', 'rope_')): continue
        V = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', V); V = V.reshape(-1, 3); y = s.y(V); leg = ss(hy - 16, hy + 30, y); side = ss(-.065, .065, V[:, 0]); W = np.zeros((len(V), len(s.names))); W[:, im[0]] = 1 - leg; W[:, im[1]] = leg * side; W[:, im[2]] = leg * (1 - side)
        if n.startswith('trousers_'): K = np.array([s.W[s.kd.find(v)[1]] for v in V]); me_, no = ('Left', 'Right') if V[:, 0].mean() > 0 else ('Right', 'Left'); [(K.__setitem__((slice(None), s.names.index(q_)), K[:, s.names.index(q_)] + K[:, s.names.index(no + q_[len(me_):])]), K.__setitem__((slice(None), s.names.index(no + q_[len(me_):])), 0.)) for q_ in s.names if q_.startswith(me_)]; k = ss(292, 336, y)[:, None]; W = W * (1 - k) + K * k; W /= W.sum(1, keepdims=True)
        o.vertex_groups.clear()
        for j in np.where(W.max(0) > .01)[0]:
            g = o.vertex_groups.new(name=s.names[j]); r = np.round(W[:, j], 2)
            for q in np.unique(r[r > .009]): g.add(np.where(r == q)[0].tolist(), float(q), 'REPLACE')
def hide(s):
    """skin that the clothes cover is masked, never deleted: switch the modifier off to see the whole body"""
    y = s.y(s.V); names = s.names; arm = np.zeros(len(y)); far = np.zeros(len(y))
    for i, n in enumerate(names):
        if 'Arm' in n or 'Hand' in n: arm += s.W[:, i]
        if 'ForeArm' in n or 'Hand' in n: far += s.W[:, i]
    J = s.f.J['LeftForeArm']; h = s.f.J['LeftHand']; u = (h - J); L = np.linalg.norm(u); t = (np.abs(s.V[:, 0]) - J[0]) * u[0] / L + (s.V[:, 1] - J[1]) * u[1] / L + (s.V[:, 2] - J[2]) * u[2] / L; lim = (s.c['cuff'][0] - 1 + .15) * L; nk = s.f.J['Neck'][1]; m = np.where(arm > .5, t < lim, (y > 122) | ((y > 99) & (s.V[:, 1] > nk + .02)) | ((y > 101) & (np.abs(s.V[:, 0]) > .085))); m &= ~((far > .5) & (t >= lim)); o = getattr(s.f, 'body', None)
    if o is None: return
    g = o.vertex_groups.new(name='under_clothes'); g.add(np.where(m)[0].tolist(), 1, 'REPLACE'); q = o.modifiers.new('hide under clothes', 'MASK'); q.vertex_group = g.name; q.invert_vertex_group = True
def dress(f, only=None):
    s = Tailor(f); M = materials(f.sex); s.M = M
    for n, g in (('wrap', wrap_top), ('cuffs', cuffs), ('trousers', trousers), ('skirt', skirt), ('bindings', bindings), ('belt', belt), ('shoes', shoes)):
        if only is None or n in only: g(s, M)
    follow(s); hide(s); return s
