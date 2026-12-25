"""The Mid stage: ivory collar, pine robe crossed under an open vest, stiff winged cape, bell sleeves that run out into long gauze, tight bracers, a silver and jade buckle,
panelled skirt with the drawn dragons or cranes in raised silver, tall boots. Cut in the sheet's pose like the Early clothes, then carried back to the shared rest."""
from early import *
import early
from cut_mid import CUT_M
REGM = dict(male=dict(mid_front=(186, 232), mid_back=(196, 810), mid_sleeve=(1240, 132), mid_bracer=(1252, 186)), female=dict(mid_front=(212, 262), mid_back=(226, 836), mid_sleeve=(1224, 142), mid_bracer=(1238, 192)))
BELL = dict(male=(1.32, .34, .3, 1.02), female=(1.47, .34, .7, 1.08))      # the sleeve's opening: t at its highest, how much lower it hangs opposite, which way it opens; where the elbow tuck lies
END = 1.86
def poly(P):
    """signed distance to a closed outline in px, + inside"""
    P = np.array(P, float); A, B = P, np.roll(P, -1, 0)
    def f(x, y):
        q = np.stack([x.ravel(), y.ravel()], 1); d = np.full(len(q), 1e9); ins = np.zeros(len(q), bool)
        for a, b in zip(A, B):
            e = b - a; t = np.clip(((q - a) @ e) / (e @ e), 0, 1); d = np.minimum(d, np.linalg.norm(q - a - t[:, None] * e, axis=1)); c = (a[1] > q[:, 1]) != (b[1] > q[:, 1]); ins ^= c & (q[:, 0] < (b[0] - a[0]) * (q[:, 1] - a[1]) / (b[1] - a[1] + 1e-12) + a[0])
        return np.where(ins, d, -d).reshape(x.shape)
    return f
def grow(a, n): return a if n == 0 else np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a)
def strokes(L, place, mm, lift=.0012, tall=.55, both=None):
    """traced lines (points, width px) sewn as raised cords where place(x, y) puts them"""
    o = []
    for p, w in L:
        q = trace(p, 18)
        for g in ((1,) if both is None else (1, -1)): x = q[:, 0] if g > 0 else 2 * both - q[:, 0]; P, N = place(x, q[:, 1]); k = np.isfinite(P).all(1); (k.sum() > 6) and o.append(cord(P[k], N[k], w * mm / 2, lift, tall))
    return o
def cords(s, name, L, mat, W=None): V, F, U = join(L); return s.add(name, V, F, U, mat, None if W is None else W(len(V)), 0)
def solid(s, *w):
    """weights that are the same for a whole hard piece"""
    r = np.zeros(len(s.names)); [r.__setitem__(s.names.index(n), k) for n, k in w]; return lambda n: np.tile(r, (n, 1))
def tree_of(o): V = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', V); return BVHTree.FromPolygons([Vector(v) for v in V.reshape(-1, 3)], [p.vertices[:] for p in o.data.polygons])
def sprig(k):
    """one curling sprig of the collar's embroidery in a unit cell: along 0..1, across -1..1"""
    g = 1 if k % 2 else -1; return [([(0, -.55 * g), (.22, -.1 * g), (.45, .42 * g), (.68, .50 * g), (.78, .16 * g), (.64, -.06 * g), (.54, .14 * g)], 1.), ([(.30, .12 * g), (.40, -.35 * g), (.58, -.56 * g), (.72, -.40 * g)], .75), ([(.66, .5 * g), (.84, .46 * g), (.98, .10 * g)], .7)]
def scroll(k):
    """the running cloud scroll of the cuffs: a long stem rises and rolls into a curl, a leaf behind it, the next one grows out of its foot"""
    return [([(-.10, -.78), (.12, -.62), (.27, -.10), (.38, .48), (.58, .80), (.82, .62), (.88, .16), (.72, -.10), (.56, .08), (.60, .36), (.72, .32)], 1.15), ([(.24, -.20), (.18, .22), (.05, .56), (-.10, .72)], .95), ([(.30, .14), (.20, .52), (.24, .84)], .7), ([(.12, -.62), (.34, -.80), (.58, -.66), (.78, -.40), (.96, -.30)], .95), ([(.46, -.72), (.60, -.44), (.56, -.24)], .7)]
def vine(Q, n, idx, across, step, w, mm, motif=None):
    """sprigs one after another down a band. Q: its points, n: normals, idx: the part of its length used"""
    a, b = idx; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q[a:b, Q.shape[1] // 2], axis=0), axis=1))]; m = Q.shape[1] - 1; k = max(1, int(round(L[-1] / step))); o = []
    def place(l, v): i = a + np.interp(l, L, np.arange(len(L))); i = np.clip(i, a, b - 1.01); j = np.clip((v * across + 1) / 2 * m, 0, m - .01); i0, j0 = i.astype(int), j.astype(int); x, y = (i - i0)[:, None], (j - j0)[:, None]; g = lambda A: (A[i0, j0] * (1 - x) + A[i0 + 1, j0] * x) * (1 - y) + (A[i0, j0 + 1] * (1 - x) + A[i0 + 1, j0 + 1] * x) * y; return g(Q), g(n)
    for i in range(k):
        for p, t in (motif or sprig)(i): q = trace([((c + i) * 10, d * 10) for c, d in p], 14) / 10; P, N = place(q[:, 0] * L[-1] / k, q[:, 1]); o.append(cord(P, N, w * t * mm / 2, .0024, .6))
    return o
def bodice(s, M):
    """vest, robe and sleeves are one settled cloth, cut apart: the vest open over the crossed robe, the ivory collar one layer further in"""
    c, f = s.c, s.f; V, J = s.V, f.J; y = s.y(V); names = list(s.names); sl = np.array(c['sleeve'], float); arm = {}; wa = np.zeros(len(V)); wl, cf = c['waist'], END; ylast = c['hole'][-1][0]
    for p in ('Left', 'Right'): k = [i for i, n in enumerate(names) if n.startswith(p) and n[len(p):].startswith(('Arm', 'ForeArm', 'Hand'))]; arm[p] = s.W[:, k].sum(1); wa += arm[p]
    hole = lambda yy: np.interp(yy, [q[0] for q in c['hole']], [q[1] for q in c['hole']]); on = np.where(y > ylast, ss(.4, .6, wa), ss(-.030, .008, np.abs(V[:, 0]) - np.abs(s.X(hole(y) + c['ax']))))
    for p in arm: arm[p] = arm[p] * on
    wa = wa * on; keep = (y > 76) & ((y < wl + 13) | (wa > .5)); th = np.arctan2(V[:, 0], -(V[:, 1] - s.section(c['torso'], y)[1])); T = ring(s, c['torso'], np.clip(y, 92, 210), th, 2.5); T[:, 2] = V[:, 2]; w = ss(102, 126, y)[:, None]; N = s.N; B = V + N * .007 + np.array([0, 0, 1.]) * ((.0185 if s.male else .0085) * ss(.15, .7, N[:, 2]) * ss(88, 96, y))[:, None]; B = B * (1 - w) + T * w; t_all = np.full(len(V), -1.); phi = np.zeros(len(V))
    for p in ('Left', 'Right'):
        a, b, h = J[p + 'Arm'], J[p + 'ForeArm'], J[p + 'Hand']; m = arm[p] > .02; Q = V[m]; u1, u2 = b - a, h - b; l1, l2 = np.linalg.norm(u1), np.linalg.norm(u2); u1 /= l1; u2 /= l2; t1 = (Q - a) @ u1 / l1; t2 = (Q - b) @ u2 / l2; t = np.where(t1 < 1, t1, 1 + np.maximum(t2, 0)); bl = ss(.9, 1.1, t)[:, None]; ax = np.where(t1[:, None] < 1, a + np.outer(t1 * l1, u1), b + np.outer(np.maximum(t2, 0) * l2, u2)) + core(s, p, t); u = u1 * (1 - bl) + u2 * bl; u /= np.linalg.norm(u, axis=1, keepdims=True); d = Q - ax; d -= u * (d * u).sum(1, keepdims=True); d /= np.linalg.norm(d, axis=1, keepdims=True).clip(1e-9)
        sx = 1 if p == 'Left' else -1; e1 = np.array([sx, 0, 0]) - u * (u[:, :1] * sx); e1 /= np.linalg.norm(e1, axis=1, keepdims=True); e2 = np.cross(u, e1) * sx; ph = np.arctan2((d * e2).sum(1), (d * e1).sum(1)); r = pc(sl, t)[:, 0] / 1000; el = np.exp(-((t - .98) / .24) ** 2); r += el * (.0022 * np.sin(t * 19 + 1.2 * np.sin(ph + .5) + .5 * np.sin(2 * ph + 2) + (0 if sx > 0 else 1.3)) + .001 * np.sin(t * 33 + 2.2 * np.sin(ph - 1)))
        A = ax + d * r[:, None]; k = ss(.25, .85, arm[p][m])[:, None]; B[m] = B[m] * (1 - k) + A * k; t_all[m] = np.where(arm[p][m] > .2, t, -1); phi[m] = ph
    use = keep & (t_all < cf + .10); F = s.F[use[s.F].all(1)]; u, F = np.unique(F, return_inverse=True); F = F.reshape(-1, 3); X = B[u]; yy = y[u]; w = 1 - ss(.35, .6, t_all[u]); X = relax(X, F, 40, .5, w); X = relax(X, F, 6)
    X0, F0, u0 = X, F, u; X, F, I_, B_ = even(X, F, .0066); mix = lambda v: (v[I_].T * B_.T).sum(-2).T if v.ndim == 1 else (v[I_] * B_[..., None]).sum(1); yy = mix(yy); W = mix(s.W[u0]); wa_ = mix(wa[u0]); t_ = t_all[u0]; t_ = np.where((t_[I_] < 0).any(1), t_[I_].max(1), mix(t_)); ph_ = phi[u0]; ph_ = np.arctan2(mix(np.sin(ph_)), mix(np.cos(ph_)))
    for _ in range(4): X = X + relax(s.out(X, .0085) - X, F, 6)
    X = s.out(X, .0075); arm_ = np.where(s.y(X) > ylast, (wa_ > .5) * 1., ss(-.010, .040, np.abs(X[:, 0]) - np.abs(s.X(hole(s.y(X)) + c['ax'])))); pin = np.full(len(X), .03); pin = np.maximum(pin, ss(wl - 5, wl + 1, yy) * (arm_ < .3)); pin = np.maximum(pin, ss(cf - .14, cf - .04, t_) * (arm_ > .9)); pin = np.maximum(pin, (1 - ss(96, 106, yy)) * (arm_ < .5))
    h0, h1, hp, tk = BELL[s.sex]; rimd = h0 + h1 * (1 - np.cos(ph_ - hp)) / 2 - t_; rimk = np.exp(-(rimd / .16) ** 2) * (arm_ > .9); pin = np.maximum(pin, .8 * rimk)
    t0 = BVHTree.FromPolygons([Vector(v) for v in X], F.tolist()); fr = X[:, 1] < s.Y(c['neck']); band_near = np.full(len(X), 9.)
    for q_ in (c['coat'], flip(s, c['coat'])): A_, _ = lay(s, q_, t0); near = np.sqrt(((X[:, None, ::2] - A_[None, ::6, ::2]) ** 2).sum(-1)).min(1); band_near = np.minimum(band_near, np.where(fr, near / (c['band'] * s.mm), 9.)); pin = np.maximum(pin, .85 * (1 - ss(1.0, 2.2, near / (c['band'] * s.mm))) * fr * (arm_ < .5))
    tor = 1 - arm_; R = X * [1, 1, 1.01]; R[:, :2] *= (1 + .034 * tor * ss(104, wl - 26, yy))[:, None]
    for p in ('Left', 'Right'): a, h = J[p + 'Arm'], J[p + 'Hand']; ua = h - a; Ln = np.linalg.norm(ua); ua /= Ln; q = (X - a) @ ua / Ln; dd = X - a - np.outer(q * Ln, ua); m = arm_ * (X[:, 0] * a[0] > 0); R += (np.outer(np.clip(q - .26, 0, .40) * Ln * .30, ua) + dd * .03 * (1 - ss(.6, .8, q))[:, None]) * m[:, None]
    Xd = X; X = drape(X, F, pin, [(s.V, s.F, .004)], rest=R, frames=34, bend=.35); D_ = X - Xd; D_ = D_ - .9 * relax(D_, F, 160); so = relax(D_, F, 22); low = ss(wl - 24, wl - 6, yy); fa = np.where(arm_ > .5, .62 * ss(.35, .7, t_) * (1 - .8 * ss(1.35, 1.65, t_)), .10 + (.45 if s.male else .08) * low)[:, None]; fa = relax(np.repeat(fa, 3, 1), F, 30); X = Xd + so * (.30 + .70 * fa) + (D_ - so) * (.05 + .95 * fa); X = X + (.62 if s.male else .42) * long_folds(s, X, F, yy, arm_ * (1 - ss(1.3, 1.6, t_)), t_, ph_, wl) * ss(1.2, 3.4, band_near)[:, None]
    if not s.male:      # the coat falls straight from the bust to the sash, it does not cup it
        a_ = np.arctan2(X[:, 0], -(X[:, 1] - s.section(c['torso'], np.clip(s.y(X), 96, 200))[1])); y_ = np.clip(s.y(X), 96, 200); T_ = ring(s, c['torso'], y_, a_, 2.55); m_ = s.section(c['torso'], y_)[1]; r0_ = np.hypot(X[:, 0], X[:, 1] - m_); r1_ = np.hypot(T_[:, 0], T_[:, 1] - m_); g_ = np.maximum(r1_ - r0_, 0) * ss(116, 128, y_) * (1 - ss(wl - 3, wl + 2, y_)) * (1 - arm_) * ss(-.1, .35, np.cos(a_)); g_ = relax(np.repeat(g_[:, None], 3, 1), F, 12)[:, 0]; d_ = np.c_[X[:, 0], X[:, 1] - m_] / r0_[:, None].clip(1e-6); X[:, :2] += d_ * g_[:, None]
    X = X + relax(s.out(X, .0045) - X, F, 2); n = vnorm(X, F); d = ((X - relax(X, F, 40)) * n).sum(1); d -= np.median(d); dirt = np.clip(-d / .012, 0, .6); worn = np.clip(d / .009, 0, 1) ** 1.3 * .35; th = np.arctan2(X[:, 0], -(X[:, 1] - s.section(c['torso'], np.clip(s.y(X), 96, 200))[1])); tree = BVHTree.FromPolygons([Vector(v) for v in X], F.tolist()); s.coat_tree = tree; yx = s.y(X)
    X = X + (relax(X, F, 60) - X) * (.85 * rimk)[:, None]; n = vnorm(X, F); tu = tk + .22 * (1 - np.cos(ph_ - .15)) / 2; X = X + n * (.0085 * np.exp(-(np.clip(tu - t_, 0, 9) / .10) ** 2) * ss(-.030, .006, tu - t_) * (arm_ > .9) * ss(-1.2, .3, np.cos(ph_ - .15)))[:, None]; n = vnorm(X, F); tree = BVHTree.FromPolygons([Vector(v) for v in X], F.tolist()); s.coat_tree = tree
    def both(key): A_, B_ = lay(s, c[key], tree), lay(s, flip(s, c[key]), tree); return A_, B_
    (PL, NL), (PR, NR) = both('coat'); (RL, ML), (RR, MR) = both('robe'); (PT, NT), (PU, NU) = both('shirt')
    def toward(P, N, d): S = side(P, N, 1); return S * np.sign((S[60:160] * d).sum())
    SL, SR = toward(PL, NL, [1, 0, -.3]), toward(PR, NR, [-1, 0, -.3]); TL, TR = toward(RL, ML, [1, 0, -.6]), toward(RR, MR, [-1, 0, -.6]); ST, SU = toward(PT, NT, [1, 0, -.6]), toward(PU, NU, [-1, 0, -.6]); bk = (np.cos(th) < .1) & (yx > 101); gf = np.where(X[:, 0] > 0, signed(X, PL, SL), signed(X, PR, SR)); wide = (np.abs(X[:, 0]) > .085) & (yx > wl - 45); print('SIDE', s.sex, 'side points given back to the coat', int((wide & (gf < 0)).sum())); gf = np.where(wide, np.abs(gf).clip(.02), gf); G_ = [gf] + [signed(X, a, b) for a, b in ((RL, TL), (RR, TR), (PT, ST), (PU, SU))]; [g_.__setitem__(bk, .05) for g_ in G_]
    gh = np.abs(s.X(hole(yx) + c['ax'])) - np.abs(X[:, 0]); gh = np.where(yx > ylast, np.where(wa_ > .5, -.05, .05), gh); edge = np.exp(-(gh / .006) ** 2); per = 2 * math.pi * .155; nw = W.shape[1]; k = 3 + nw; gc = h0 + h1 * (1 - np.cos(ph_ - hp)) / 2 - t_; s.sleeve_ = (h0, h1, hp)
    A = np.c_[X, W, th / (2 * math.pi) * per, X[:, 2], ph_ * .062, t_ * .27, np.stack(G_, 1), gh, edge, dirt, worn, np.cos(th), np.sin(ph_), np.cos(ph_), t_, gc]; C = {q: i + 4 for i, q in enumerate(('gf', 'rt', 'ru', 'gt', 'gu', 'gh', 'edge', 'dirt', 'worn', 'cos', 'sph', 'cph', 't', 'gc'))}; g = lambda a, q: a[:, k + C[q]]; mm = s.mm
    def piece(name, cuts, sleeve, mat, move=None, thick=.0024, calm=0, inner=False):
        a, fc = A, F
        if calm: a = a.copy(); a[:, :3] = relax(a[:, :3], fc, calm)
        for q in cuts: a, fc = clip(a, fc, q(a))
        P = a[:, :3]; nn = vnorm(P, fc); shd = np.clip(g(a, 'edge') * .35 * (not inner) + g(a, 'dirt'), 0, 1)
        if move is not None: P = move(a, P, nn, fc)
        o = s.add(name, P, fc, a[:, k + 2 * sleeve:k + 2 * sleeve + 2], mat, a[:, 3:k], thick, 0 if inner else 1, dict(shade=shd, worn=g(a, 'worn'))); q = a[fc]
        if inner: return o
        if not sleeve: flat(o, np.where(q[:, :, k + C['cos']].mean(1) > 0, 1, 2), P[:, 2])
        else: z = np.arctan2(q[:, :, k + C['sph']].mean(1), q[:, :, k + C['cph']].mean(1)); flat(o, np.where(np.abs(z) > 1.57, np.sign(z), 0), -g(a, 't'))
        return o
    def cap(a, P, nn, fc): return P + nn * (.0040 - .0075 * ss(wl - 3, wl + 1.5, s.y(P)))[:, None]
    def sunk(d):
        def mv(a, P, nn, fc): Q = P + nn * d; return Q + relax(s.out(Q, .0014) - Q, fc, 1)
        return mv
    lowc = lambda a: a[:, 2] - s.Z(wl + 6); body = lambda a: g(a, 'gh') + .004
    piece('coat_body', [lambda a: g(a, 'gf'), lambda a: g(a, 'gh') + .010, lowc], 0, M['silk'], cap, .0030); s.vest_tree = tree_of(s.parts['coat_body']); piece('coat_sleeves', [lambda a: -g(a, 'gh') + .006, lambda a: np.where(g(a, 't') > .5, g(a, 'gc'), .5)], 1, M['silk']); s.sleeve_tree = tree_of(s.parts['coat_sleeves'])
    near = lambda a: .034 - g(a, 'gf'); fronty = lambda a: g(a, 'cos') + .10; seen = lambda a: .026 - np.maximum(g(a, 'rt'), g(a, 'ru'))
    piece('robe_under', [lambda a: g(a, 'ru'), near, fronty, lowc], 0, M['silk'], sunk(-.0034), .0014, 12, True); piece('robe_front', [lambda a: g(a, 'rt'), near, fronty, lowc], 0, M['silk'], sunk(-.0014), .0014, 12, True)
    piece('shirt_under', [lambda a: g(a, 'gu'), seen, fronty, lowc], 0, M['ivory'], sunk(-.0100), .0012, 26, True); piece('shirt_front', [lambda a: g(a, 'gt'), seen, fronty, lowc], 0, M['ivory'], sunk(-.0082), .0012, 26, True)
    edge_ = lambda Q, n_, v_, up: (lambda i: (lambda a_, z: Q[:, a_] * (1 - z) + Q[:, min(a_ + 1, Q.shape[1] - 1)] * z + n_[:, a_] * up)(int(i), i - int(i)))((v_ + 1) / 2 * (Q.shape[1] - 1))
    # the vest's front edge: a narrow band between two lines of piping
    Q, n_ = strip(s, 'coat_band', three(0, 0, (PR, PL), (NR, NL), (SR, SL)), c['band'] * mm, .0058, .0030, M['band'], tree, .0085); L = [tube(edge_(Q, n_, v_, .0020), r_, 7) for v_, r_ in ((-.90, .0015), (.10, .0008), (.90, .0012))]
    # the robe's wide collar, sewn with silver sprigs, piped both sides
    pth = three(0, 0, (RR, RL), (MR, ML), (TR, TL)); q_ = np.arange(len(pth[0])) - (len(RR) - 1); ov = ss(-.10, .15, q_ / len(RR)); Q, n_ = strip(s, 'robe_band', pth, c['rband'] * mm, -.0022 * (1 - ov) + .0004 * ov, .0026, M['band'], tree, .0046, tuck=True); m_ = len(Q) // 2
    V_, F_, U_ = join(L + [tube(edge_(Q, n_, v_, .0017), r_, 7) for v_, r_ in ((-.95, .0014), (-.72, .0008), (.93, .0014))]); s.add('coat_trim', V_, F_, U_, M['trim'], None, 0)
    cords(s, 'emb_robe', vine(Q, n_, (int(m_ * .30), int(m_ * .86)), .56, .047, 1.0, mm) + vine(Q[::-1], n_[::-1], (int(m_ * .30), int(m_ * .97)), .56, .047, 1.0, mm), M['satin'])
    pth = three(0, 0, (PU, PT), (NU, NT), (SU, ST)); q_ = np.arange(len(pth[0])) - (len(PU) - 1); ov = ss(-.10, .15, q_ / len(PU)); strip(s, 'shirt_band', pth, c['shband'] * mm, -.0082 * (1 - ov) - .0058 * ov, .0022, M['ivoryband'], tree, .0020, roll=.0014, tuck=False, cut=slice(20, -4))
    zz = np.linspace(s.Z(103), s.Z(wl - 1), 90); P_ = [s.vest_tree.ray_cast(Vector((0, .6, z_)), Vector((0, -1, 0)))[0] for z_ in zz]; V_, F_, U_ = tube(np.array([v for v in P_ if v is not None]), .0010, 6); s.add('coat_seams', V_, F_, U_, M['silkplain'], None, 0, 1)
    # the bell: double piping round its opening, the drawn scrolls above it
    tr, em = [], []; REG.update(REGM[s.sex]); a = np.linspace(-math.pi, math.pi, 145)
    for p in ('Left', 'Right'):
        L2 = np.linalg.norm(J[p + 'Hand'] - J[p + 'ForeArm']); sx = 1 if p == 'Left' else -1
        for b_, r_ in ((.45, .0017), (1.9, .0010)): t1 = h0 + h1 * (1 - np.cos(a - hp)) / 2 - b_ * mm / L2; P_, N_, _ = armpt(s, p, t1, a, s.sleeve_tree); mid_ = np.median(np.stack([np.roll(P_, k_, 0) for k_ in range(-8, 9)]), 0); snag = np.linalg.norm(P_ - mid_, axis=1) > .0045; snag = snag | np.roll(snag, 1) | np.roll(snag, -1); P_[snag] = np.stack([np.interp(np.where(snag)[0], np.where(~snag)[0], P_[~snag][:, k_], period=len(P_) - 1) for k_ in range(3)], 1); [(P_.__setitem__(slice(None), (np.roll(P_, 1, 0) + 2 * P_ + np.roll(P_, -1, 0)) / 4)) for _ in range(5)]; tr.append(tube(P_ + N_ * .0016, r_, 8))
        J_ = s.f.J      # a thread that misses the sleeve must not land on the waist behind it, nor on the other arm
        def at(x, y, t_=s.sleeve_tree):
            P_, N_ = np.zeros((x.size, 3)), np.tile([sx, 0., 0.], (x.size, 1)); face_ = np.zeros(x.size)
            for i, (a_, b_) in enumerate(zip(x.ravel(), y.ravel())):
                h = t_.ray_cast(Vector((sx, s.Y(a_), s.Z(b_))), Vector((-sx, 0, 0)))
                if h[0] is None or h[0].x * sx < max(.07, float(np.interp(s.Z(b_), [J_[p + 'Hand'][2], J_[p + 'ForeArm'][2], J_[p + 'Arm'][2]], [abs(J_[p + k_][0]) for k_ in ('Hand', 'ForeArm', 'Arm')])) - .058): P_[i] = (np.nan,) * 3; continue
                P_[i] = h[0]; nn = np.array(h[1]); face_[i] = nn[0] * sx; N_[i] = nn if nn[0] * sx > 0 else -nn
            seen_ = ~np.isnan(P_[:, 0]); P_[seen_ & (face_ * np.sign(np.median(face_[seen_]) if seen_.any() else 1) < 0)] = np.nan      # the inside of the far wall, seen through the open cuff, is no place for a stitch
            bad = np.isnan(P_[:, 0])
            if bad.any() and not bad.all(): P_[bad] = P_[~bad][((np.c_[s.Y(x.ravel()[bad]), s.Z(y.ravel()[bad])][:, None] - P_[~bad][None, :, 1:]) ** 2).sum(-1).argmin(1)]
            return P_, N_
        em += strokes([(q_, w_ * 1.55) for q_, w_ in c['sleeveemb'] if max(y_ for _, y_ in q_) < c['bandtop'] + 1], at, mm, .0016, .55)
        # a full band of scrolls round the opening, above its gold edge
        av = np.linspace(-math.pi, math.pi, 289); K, KN = [], []
        for d_ in np.linspace(3.2, 16.5, 11):
            t1 = h0 + h1 * (1 - np.cos(av - hp)) / 2 - d_ * mm / L2; P_, N_, _ = armpt(s, p, t1, av, s.sleeve_tree); mid_ = np.median(np.stack([np.roll(P_[:-1], k_, 0) for k_ in range(-9, 10)]), 0); mid_ = np.r_[mid_, mid_[:1]]; snag = np.linalg.norm(P_ - mid_, axis=1) > .0050; P_[snag] = mid_[snag]; [(P_.__setitem__(slice(None), np.r_[(lambda z: (np.roll(z, 1, 0) + 2 * z + np.roll(z, -1, 0)) / 4)(P_[:-1]), P_[:1]])) for _ in range(3)]; K.append(P_); KN.append(N_)
        em += vine(np.stack(K, 1), np.stack(KN, 1), (0, 289), .95, .066, 1.7, mm, scroll)
    V_, F_, U_ = join(tr); s.add('coat_trim_cuffs', V_, F_, U_, M['trim'], None, 0); cords(s, 'emb_sleeves', em, M['bright'])
def ang(s, tab, y, x):
    """degrees round the body, 0 = front, where the outline is x px from the axis on its front half"""
    t = np.linspace(-90, 90, 721) * RAD; o = []
    for a, b in zip(np.atleast_1d(y), np.atleast_1d(x)): q = ring(s, tab, np.full(721, float(a)), t, 2.2)[:, 0] / s.mm; o.append(np.interp(b, q, t / RAD))
    return np.array(o)
def cape(s, M):
    """a stiff wing over each shoulder: an edge drawn all round, a slight swell between, scrolls and three lines of piping"""
    c = s.c; mm = s.mm; O, I = (np.array(c['cape'][k], float) for k in ('out', 'inn')); na, nw = 161, 41; u = np.linspace(0, 8, na); g = lambda T: (lambda q: np.c_[s.X(q[:, 0]), s.Y(q[:, 2]), s.Z(q[:, 1])])(pc(np.c_[np.arange(9), T], u)); O, I = g(O), g(I); w = np.linspace(0, 1, nw); Q = I[:, None] * (1 - w[None, :, None]) + O[:, None] * w[None, :, None]; G = grid(Q)
    nrm = lambda Q: (lambda n: n * np.sign(n[na // 2, nw // 2, 2]))(vnorm(Q.reshape(-1, 3), np.concatenate([G[:, [0, 1, 2]], G[:, [0, 2, 3]]])).reshape(Q.shape)); N = nrm(Q); wd = np.linalg.norm(O - I, axis=1); Q = Q + N * (.10 * np.minimum(wd, .09)[:, None] * np.sin(w * np.pi)[None])[..., None]
    for tr_, gap in ((s.vest_tree, .0075), (s.sleeve_tree, .0060)):
        D = np.zeros(Q.shape[:2])
        for i in range(na):
            for j in range(nw):
                h = tr_.find_nearest(Vector(Q[i, j]), .06)
                if h[0] is None: continue
                n_ = np.array(h[1]); n_ = n_ if n_ @ N[i, j] > 0 else -n_; D[i, j] = max(0, gap - (Q[i, j] - np.array(h[0])) @ n_)
        D = np.minimum(D, .035)
        for _ in range(3): q = np.pad(D, 1, mode='edge'); D = np.max([q[1:-1, 1:-1], q[:-2, 1:-1], q[2:, 1:-1], q[1:-1, :-2], q[1:-1, 2:]], 0)
        for _ in range(30): q = np.pad(D, 1, mode='edge'); D = (q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:]) / 4
        Q = Q + N * D[..., None]
    N = nrm(Q); print('CAPE lifted off the shoulder mm', round(float(np.abs(D).max() * 1000), 1)); h = na // 2 + 1; Ei, Eo = (pc(np.c_[np.arange(5), np.array(t, float)], np.linspace(0, 4 * (h - 1) / (na // 2), h).clip(0, 4)) for t in c['capeedge']); fx, fy = (Ei[:, None, k] * (1 - w) + Eo[:, None, k] * w for k in (0, 1)); kt = KDTree(fx.size); [kt.insert((a, b, 0), i) for i, (a, b) in enumerate(zip(fx.ravel(), fy.ravel()))]; kt.balance()
    arc = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q.mean(1), axis=0), axis=1))]; tr, em = [], []
    for sx, p in ((-1, 'R'), (1, 'L')):
        m = np.array([-sx, 1, 1.]); K = Q * m; KN = N * m; F = G if sx < 0 else G[:, ::-1]; S_ = 'Left' if sx > 0 else 'Right'; W = np.zeros((K.size // 3, len(s.names))); far = np.broadcast_to(w, (na, nw)).ravel(); W[:, s.names.index('Spine2')] = .75 - .45 * far; W[:, s.names.index(S_ + 'Shoulder')] = .25 + .30 * far; W[:, s.names.index(S_ + 'Arm')] = .15 * far
        s.add('cape_' + p, K.reshape(-1, 3), F, np.stack(np.broadcast_arrays(arc[:, None], w[None] * wd[:, None]), -1).reshape(-1, 2), M['cape'], W, .0040, 1, dict(shade=np.zeros(K.size // 3))); idx = lambda i, j: (lambda i0, j0: (lambda x, y, T: (T[i0, j0] * (1 - x) + T[i0 + 1, j0] * x) * (1 - y) + (T[i0, j0 + 1] * (1 - x) + T[i0 + 1, j0 + 1] * x) * y))(np.clip(i.astype(int), 0, na - 2), np.clip(j.astype(int), 0, nw - 2))
        def pick(i, j, T): i, j = np.clip(i, 0, na - 1.001), np.clip(j, 0, nw - 1.001); i0, j0 = i.astype(int), j.astype(int); x, y = (i - i0)[:, None], (j - j0)[:, None]; return (T[i0, j0] * (1 - x) + T[i0 + 1, j0] * x) * (1 - y) + (T[i0, j0 + 1] * (1 - x) + T[i0 + 1, j0 + 1] * x) * y
        i = np.linspace(0, na - 1, 260); wi = np.interp(i, np.arange(na), wd) / mm
        for d_, r_, out_ in ((.55, .0028, 1), (2.3, .0014, 1), (.45, .0017, 0), (1.7, .0009, 0)): j = np.clip(d_ / wi, 0, .5); j = (1 - j if out_ else j) * (nw - 1); tr.append(tube(pick(i, j, K) + pick(i, j, KN) * .0030, r_, 8))
        j = np.linspace(0, nw - 1, 12)
        for e_ in (0, na - 1): tr.append(tube(pick(np.full(12, e_), j, K) + pick(np.full(12, e_), j, KN) * .0030, .0019, 8))
        for back_ in (False, True):
            def place(x, y):
                kk = [kt.find_n((a, b, 0), 4) for a, b in zip(x, y)]; ij = np.array([np.average([(k_[1] // nw, k_[1] % nw) for k_ in r], axis=0, weights=[1 / (k_[2] + .02) for k_ in r]) for r in kk]); ij[:, 1] = np.clip(ij[:, 1], 4, nw - 1 - 3.6 / np.maximum(np.interp(ij[:, 0], np.arange(na), wd) / mm, 5) * nw)
                for _ in range(6): ij[1:-1] = (ij[:-2] + 2 * ij[1:-1] + ij[2:]) / 4
                a = na - 1 - ij[:, 0] if back_ else ij[:, 0]; return pick(a, ij[:, 1], K), pick(a, ij[:, 1], KN)
            em += strokes([(q, w_ * .46) for q, w_ in c['capescroll']], place, mm, .0024, .62)
    W1 = None; V, F, U = join(tr); s.add('cape_trim', V, F, U, M['trim'], None, 0); cords(s, 'cape_emb', em, M['bright'])
    for n_ in ('cape_trim', 'cape_emb'):      # the thread moves exactly as the cloth under it does
        o = s.parts[n_]; q = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', q); q = q.reshape(-1, 3); far = np.array([(kt2 := 0) or 0]) if False else None; K = np.abs(q[:, 0]); lo, hi = np.abs(I[:, 0]).min(), np.abs(O[:, 0]).max(); far = np.clip((K - .11) / (hi - .11), 0, 1); W = np.zeros((len(q), len(s.names)))
        for sx, S_ in ((1, 'Left'), (-1, 'Right')): m = q[:, 0] * sx > 0; W[m, s.names.index('Spine2')] = .75 - .45 * far[m]; W[m, s.names.index(S_ + 'Shoulder')] = .25 + .30 * far[m]; W[m, s.names.index(S_ + 'Arm')] = .15 * far[m]
        s.capew = True; weigh(s, o, W)
    # the same rule for the cloth, so nothing slides over anything
    for p in 'LR': o = s.parts['cape_' + p]; q = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', q); q = q.reshape(-1, 3); far = np.clip((np.abs(q[:, 0]) - .11) / (np.abs(O[:, 0]).max() - .11), 0, 1); S_ = 'Left' if p == 'L' else 'Right'; W = np.zeros((len(q), len(s.names))); W[:, s.names.index('Spine2')] = .75 - .45 * far; W[:, s.names.index(S_ + 'Shoulder')] = .25 + .30 * far; W[:, s.names.index(S_ + 'Arm')] = .15 * far; weigh(s, o, W)
    ft = tree_of(s.parts['cape_R']); th_ = []
    for x, y0, xp, y1, y2 in c['drops']:      # his two cords with little tassels
        z = np.linspace(y0, y1, 40); P = np.stack([s.X(np.full(40, x)), np.zeros(40), s.Z(z)], 1); h_ = [s.vest_tree.ray_cast(Vector((a, -1, b)), Vector((0, 1, 0))) for a, _, b in P]; P[:, 1] = [h[0].y if h[0] else s.Y(xp) for h in h_]; P[:, 1] = np.minimum(P[:, 1], np.interp(z, [y0, y0 + 6], [P[0, 1], P[:, 1].max()])) - .0032
        for _ in range(10): P[1:-1, 1] = (P[:-2, 1] + 2 * P[1:-1, 1] + P[2:, 1]) / 4
        e = P[-1].copy(); e[1] -= .003; th_ += [tube(P, .0011, 7), lathe(e, [(0, .0008), (.0015, .0038), (.004, .0052), (.007, .0036), (.0085, .0022), (.0105, .0040), (.0125, .0040), (.0140, .0024)], mm)]; tassel(s, 'tassel_' + ('R' if x < c['ax'] else 'L'), e - [0, 0, .0135], (y2 - y1) * mm - .0135, .0036, .0068, M, 40, solid(s, ('Spine1', 1.)))
    if th_: V, F, U = join(th_); s.add('cape_drops', V, F, U, M['silver'], solid(s, ('Spine1', 1.))(len(V)), 0)
def weigh(s, o, W):
    o.vertex_groups.clear(); W = W / W.sum(1, keepdims=True).clip(1e-9)
    for j in np.where(W.max(0) > .01)[0]:
        g = o.vertex_groups.new(name=s.names[j]); r = np.round(W[:, j], 2)
        for q in np.unique(r[r > .009]): g.add(np.where(r == q)[0].tolist(), float(q), 'REPLACE')
def lathe(o, prof, mm, k=20, flat_=1.):
    """a small turned piece hanging down from o: (how far down, radius)"""
    p = np.array(prof); a = np.linspace(0, 2 * math.pi, k + 1)[:-1]; q = np.r_[[[p[0, 0], .00005]], p, [[p[-1, 0], .00005]]]; Q = np.stack([np.c_[o[0] + r * np.sin(a), o[1] - r * np.cos(a) * flat_, np.full(k, o[2] - d)] for d, r in q]); return Q.reshape(-1, 3), grid(Q, True), np.c_[np.stack(np.broadcast_arrays(a[None] * .004, q[:, :1]), -1).reshape(-1, 2), np.full(Q.size // 3, 2 * math.pi * .004)][:, [1, 0, 2]]
def tassel(s, name, o, L, r0, r1, M, n, W, lean=None):
    """silk threads: a fluted body and, round it, single threads"""
    a = np.linspace(0, 2 * math.pi, 97)[:-1]; z = np.linspace(0, 1, 40); rr = r0 + (r1 - r0) * z ** .8; Q = np.stack([np.c_[o[0] + np.sin(a) * r * (1 + .07 * np.sin(a * 17 + 3 * v) * min(1, v * 6)), o[1] - np.cos(a) * r * .8 * (1 + .07 * np.sin(a * 17 + 3 * v) * min(1, v * 6)) + (lean(v * L) if lean else 0), np.full(96, o[2] - v * L * .985)] for v, r in zip(z, rr)]); Q = np.concatenate([Q, np.repeat(Q[-1:].mean(1, keepdims=True), 96, 1)]); s.add(name, Q.reshape(-1, 3), grid(Q, True), np.stack(np.broadcast_arrays(a[None] * r1, np.r_[z, 1][:, None] * L), -1).reshape(-1, 2), M['thread'], W(Q.size // 3), 0, 1, dict(shade=np.repeat(np.r_[.5 * np.exp(-(z / .06) ** 2), .8], 96)), period=np.full(Q.size // 3, 2 * math.pi * r1)); g = np.random.default_rng(7); T = []
    for i in range(n): b = g.random() * 6.283; k = g.uniform(.97, 1.08); v = np.linspace(.01, g.uniform(.95, 1.03), 14); r = (r0 + (r1 - r0) * v ** .8) * k; w = b + .25 * np.sin(v * 3 + g.random() * 6) * v; T.append(tube(np.c_[o[0] + np.sin(w) * r, o[1] - np.cos(w) * r * .8 + (np.array([lean(q * L) for q in v]) if lean else 0), o[2] - v * L], .00035, 4))
    V, F, U = join(T); s.add(name + '_threads', V, F, U, M['thread'], W(len(V)), 0)
def bracers(s, M):
    """a tight silk sleeve to the wrist, drawn scrolls on its outer side, an ivory cuff"""
    c = s.c; J = s.f.J; R = np.array(c['bracer'], float); t0, t1, ri = c['ivory']; em, tr = [], []; REG.update(REGM[s.sex])
    for p in ('Left', 'Right'):
        b, h = J[p + 'ForeArm'], J[p + 'Hand']; u = h - b; L = np.linalg.norm(u); u /= L; sx = 1 if p == 'Left' else -1; e1 = np.array([sx, 0, 0]) - u * u[0] * sx; e1 /= np.linalg.norm(e1); e2 = np.cross(u, e1) * sx; th = np.linspace(0, 2 * math.pi, 145)[:-1]
        def tube_(t, r, k): mid_ = core(s, p, t); return (b + mid_ + np.outer((t - 1) * L, u))[:, None] + (np.cos(th)[None] * r[:, None] * .97)[..., None] * e1 + (np.sin(th)[None] * r[:, None] * 1.03)[..., None] * e2
        def clear(Q, t, gap):
            base = (b + core(s, p, t) + np.outer((t - 1) * L, u))[:, None]; O = np.linalg.norm(s.out(Q.reshape(-1, 3), gap).reshape(Q.shape) - Q, axis=-1)
            for _ in range(10): O[1:-1] = (O[:-2] + 2 * O[1:-1] + O[2:]) / 4; O = (np.roll(O, 1, 1) + 2 * O + np.roll(O, -1, 1)) / 4
            return Q + O[..., None] * 1.1 * (Q - base) / np.linalg.norm(Q - base, axis=-1, keepdims=True)
        t = np.linspace(1.06, t1, 90); r = np.interp(t, R[:, 0], R[:, 1]) / 1000 + .0011 * noise(np.c_[t * 11, t * 0], 5 + sx, 1.) * (1 - ss(1.7, 1.85, t)); Q = clear(tube_(t, r, 0), t, .0030); Fg = grid(Q, True); Fg = Fg if sx < 0 else Fg[:, ::-1]; s.add('bracer_' + p[0], Q.reshape(-1, 3), Fg, np.stack(np.broadcast_arrays(th[None] * .034, ((t - 1) * L)[:, None]), -1).reshape(-1, 2), M['bracer'], None, .0018, 1, dict(shade=np.repeat(.5 * (1 - ss(1.30, 1.42, t)), 144)), period=np.full(Q.size // 3, 2 * math.pi * .034)); bt = BVHTree.FromPolygons([Vector(v) for v in Q.reshape(-1, 3)], Fg.tolist())
        tc = np.linspace(t0 - .006, t1 + .004, 14); v = np.linspace(-1, 1, 14); Q = clear(tube_(tc, np.full(14, ri / 1000) + .0019 * np.sqrt(np.clip(1 - v ** 4, 0, 1)), 0), tc, .0050); s.add('cuff_' + p[0], Q.reshape(-1, 3), Fg[:13 * 144], np.stack(np.broadcast_arrays(th[None] * .032, ((tc - 1) * L)[:, None]), -1).reshape(-1, 2), M['ivory'], None, .0016, 1, dict(shade=np.zeros(14 * 144)), period=np.full(14 * 144, 2 * math.pi * .032))
        a = np.linspace(0, 2 * math.pi, 97)
        for t_, r_ in ((t0 - .02, .0013), (t0 - .055, .0008)): P, N, _ = armpt(s, p, np.full(97, t_), a, bt, .08); tr.append(tube(P + N * .0014, r_, 7))
        # the drawn bracer is close-covered with scrolls finer than the sheet can show: two rows run all round it, the upper one hanging, the lower one growing
        av = np.linspace(-math.pi, math.pi, 260)
        for t_a, t_b in ((1.40, 1.632), (1.866, 1.642)):
            K, KN = [], []
            for t_ in np.linspace(t_a, t_b, 9): P, N, _ = armpt(s, p, np.full(260, t_), av, bt, .08); K.append(P); KN.append(N)
            em += vine(np.stack(K, 1), np.stack(KN, 1), (0, 260), .95, .050, 1.5, s.mm, scroll)
    V, F, U = join(tr); s.add('bracer_trim', V, F, U, M['trim'], None, 0); cords(s, 'bracer_emb', em, M['bright'])
def body_of(A):
    """the whole embroidered figure, its grey scales and all: faint thread counts, small dark gaps are closed"""
    M = np.clip((np.clip(A, 0, 1) + .02) ** .55 * 1.02, 0, 1); O = [(i, j) for i in range(-3, 4) for j in range(-3, 4) if i * i + j * j <= 10]; D = np.max([np.roll(M, o, (0, 1)) for o in O], 0); M = np.maximum(M, np.min([np.roll(D, o, (0, 1)) for o in O], 0))
    for _ in range(3): M[1:-1] = (M[:-2] + 2 * M[1:-1] + M[2:]) / 4; M[:, 1:-1] = (M[:, :-2] + 2 * M[:, 1:-1] + M[:, 2:]) / 4
    return M
# his two dragons, traced by eye from the sheet enlarged nine times: body = middle line and half width, the rest = curls, claws and clouds as separate sewn cords
DRAGON = dict(
    R=dict(body=[(231, 256, .9), (236.5, 260, 2.6), (242.5, 265.5, 4.2), (247.6, 273, 5.2), (244, 280.4, 5.1), (236, 284, 4.8), (227, 287.6, 5.2), (221, 294.6, 5.8), (222.4, 302.4, 5.7), (229.4, 308.2, 5.3), (237, 313, 5.6), (242.6, 320, 6.0), (243.8, 328.4, 6.4), (240.6, 336.4, 6.4), (233, 342, 6.1), (225, 346, 5.2), (220, 351.4, 4.0), (220.6, 358, 3.0), (223.6, 364, 2.8), (221.4, 370.6, 2.8), (214.6, 373.8, 2.6), (208.6, 371.4, 1.6)], scale=2.7,
        curls=[([(236.4, 257), (233, 250), (232, 242.6)], 2.0), ([(239.4, 259), (236.6, 252.6), (236, 246), (240, 239)], 2.0), ([(235.4, 259), (232.4, 253), (230.8, 246.6)], 1.6), ([(231, 254.6), (234.4, 261.5), (238.4, 268)], 1.5), ([(240.4, 254.4), (244.4, 260), (250, 263), (253.6, 269)], 1.4),
               ([(214, 338), (211.6, 347), (214, 355), (219.4, 360.6), (226.8, 363.2), (233, 362.8), (236.2, 365.8), (235, 370), (230.4, 371.2)], 2.8), ([(225, 359), (232.2, 359.6), (236.4, 363.4)], 1.7), ([(217, 334), (210.2, 334.2), (207.2, 338.2), (209, 341.8), (214, 340)], 1.4), ([(220, 328.6), (222.6, 328.6), (223.4, 331.4), (222, 334.6), (217.8, 339), (214, 344.4)], 2.0), ([(210, 325), (211.8, 329), (215, 331.8), (217, 336)], 1.7), ([(210, 344), (206.6, 346.6), (208.4, 351), (208, 355)], 1.5), ([(213, 356), (215, 361), (218, 364.6)], 1.5),
               ([(201.4, 373.2), (206, 367.8), (212, 366.6), (218, 369)], 2.5), ([(209.6, 372.6), (205.4, 377), (204, 383), (199.4, 385)], 2.6), ([(201.6, 364.4), (204, 361.6), (205.8, 365)], 1.1), ([(224.4, 373), (228.4, 375), (232.4, 377.8)], 1.7), ([(197.2, 388), (196.2, 385), (200, 381.6), (204, 379.6)], 2.0), ([(202.2, 387.6), (207.8, 391), (213.6, 392.6)], 2.0), ([(206, 388), (210, 388.4), (213, 390.6)], 1.3), ([(217.8, 391.4), (222.2, 393.8), (226.6, 395)], 1.9),
               ([(234.4, 393.6), (229.4, 391.2), (228.4, 387), (232.2, 383.2), (237.8, 382.6), (243.6, 385.4), (247.4, 387)], 3.2), ([(234, 388.2), (239, 389.8), (242.2, 393.8), (240.8, 398), (236.6, 399.8), (231.6, 399.8)], 2.6), ([(244, 383.6), (243.8, 379.4), (246.2, 376.2), (248.4, 378.2)], 2.1), ([(247.6, 388.4), (248, 391.8), (244.4, 399.2), (239, 401.6)], 1.8), ([(242.6, 397), (246.6, 401), (248.4, 405.6)], 1.8)]),
    L=dict(body=[(303.6, 286, .7), (303.8, 293.6, 1.5), (306, 300.2, 2.2), (310.2, 306, 2.9), (313, 313.4, 3.5), (311.8, 320.4, 3.5), (307.6, 323.4, 2.9), (309.4, 328.8, 2.9), (312.2, 335, 3.0), (309.6, 341.6, 3.7), (304.6, 347.6, 4.5), (304, 355, 4.9), (309.6, 361, 4.8), (317, 361, 4.2), (322.2, 365.4, 3.9), (323, 371.6, 3.3), (321.8, 377, 1.8)], scale=2.1,
        curls=[([(298.6, 274), (300.6, 280), (300.2, 285), (303.2, 290)], 1.2), ([(299, 282.6), (302, 287), (303.4, 292)], 1.2), ([(307.4, 296.2), (309, 299), (306.4, 301.4)], 1.4), ([(306, 302), (312, 305.6), (316, 311)], 1.3), ([(302, 305), (305, 310), (308.6, 315), (307, 318.4)], 1.4), ([(300.4, 329), (303.4, 326.6), (306.4, 325.4)], 1.9), ([(303.4, 329), (305.6, 334), (306.4, 340)], 1.4), ([(311, 325), (316, 327), (318.4, 331), (317.4, 336)], 1.7),
               ([(305.4, 338.6), (299.6, 342), (296.6, 347)], 2.0), ([(298.6, 346), (297, 352), (298, 358), (301, 362)], 2.2), ([(301, 360), (302.6, 366), (305.4, 369)], 1.8), ([(306, 367.4), (312, 367), (317.6, 370.6)], 1.6), ([(313.4, 356.4), (317, 354.4), (321, 357), (325.6, 362)], 2.2), ([(323, 349), (321.6, 354)], 1.0), ([(311, 370.4), (311, 374.6), (307.4, 377.6)], 1.4), ([(325.4, 377.4), (326.2, 374), (329, 373), (330.8, 376), (329.8, 380)], 1.8), ([(328.6, 366), (327.4, 371)], 1.4),
               ([(295.4, 382.4), (299, 378.6), (304, 378), (307.4, 381), (305, 385.6), (300.4, 386)], 2.6), ([(302.4, 391.4), (306.4, 389), (311, 385.6), (316, 382.4), (322, 381.6), (326.6, 382.6)], 2.6), ([(306.4, 387), (308, 390.4), (304.6, 394)], 1.8), ([(289, 347), (291.4, 352), (290.6, 358), (292.6, 364)], 1.7), ([(290.4, 370), (293, 374), (291, 380), (292.6, 386), (297, 387)], 1.9), ([(293.4, 389), (292.4, 395), (294.8, 399.6), (298.4, 399.4)], 1.9), ([(297.6, 389), (297, 394)], 1.6)]))
# her two cranes, traced the same way: neck and body padded without scales, every feather and scroll its own cord
CRANE = dict(
    R=dict(plain=1, fat=1.18, scale=2., body=[(256.4, 282.6, .7), (255.3, 286.6, 1.5), (256.2, 293, 1.35), (259.4, 299.2, 1.5), (263.6, 303.8, 2.1), (265.4, 309.4, 2.9), (263.4, 315.6, 4.4), (258.6, 320, 4.7), (252.4, 322, 3.2), (246.6, 324.8, 1.0)],
        curls=[([(262.4, 273), (259, 279), (256.2, 284.6)], 1.1), ([(257.4, 277), (254.6, 282), (254.2, 287)], 1.1), ([(243.4, 283.6), (245, 292), (249.6, 299), (255.4, 302.6), (256.8, 308.6)], 2.1), ([(240.6, 287), (243, 295), (248, 302), (254.6, 308.4)], 1.8), ([(240.6, 295.6), (245, 302), (254.4, 310)], 1.8), ([(240.4, 301.6), (246, 306.6), (255, 311.6)], 1.8), ([(241.4, 306), (247, 310), (255.4, 313.2)], 1.8), ([(243, 310.6), (248.6, 313), (256, 314.8)], 1.8), ([(246, 314.6), (251, 316), (257.6, 316.6)], 1.8), ([(249.6, 301), (253, 305), (256, 310.6)], 1.6),
               ([(237, 322.8), (245, 319.6), (254, 317.8)], 1.5), ([(234.6, 330), (238, 325.6), (246, 321.6), (254, 319.8)], 2.0), ([(233, 340), (235, 333), (241, 327.4), (250, 322.4)], 2.3), ([(236, 337), (241, 331), (247, 326.4), (253, 323)], 2.0), ([(246.6, 331.6), (249.6, 327), (254, 323.6)], 1.6), ([(243.4, 338), (245.6, 333), (247.4, 328.4)], 1.0), ([(255, 326.4), (260, 324.4), (265, 320.4)], 1.4), ([(231.8, 336), (231.2, 343), (234, 349.4), (240, 348.4), (245, 350), (246, 354), (242, 356.4)], 2.1), ([(233.4, 339), (233, 343.6), (236, 347)], 1.8), ([(231.6, 350.4), (231, 356)], 1.4),
               ([(237, 352), (240.6, 353.4), (243, 356)], 2.0), ([(234, 363), (238, 358), (245, 357), (253, 358.4), (259.4, 354), (262, 347.6), (259.4, 343.6), (257.4, 346.4)], 2.6), ([(236, 365.6), (239.6, 361.6), (245, 360.4), (250, 361.6), (257, 361.4), (262.4, 355), (264.4, 348)], 2.4), ([(266, 338.6), (265.6, 344), (266.6, 350), (264.8, 358), (260, 363.6), (253, 365.6), (246.4, 365)], 2.4), ([(261, 367.4), (264.6, 362)], 1.4), ([(239, 364.6), (242, 369.6), (248, 374), (252.6, 377.8), (254.6, 374.4), (252, 372)], 2.0), ([(236, 367), (241, 373), (245.4, 376.4), (243, 380), (236.4, 380.4), (231, 384), (232.4, 387)], 2.6), ([(246.6, 367), (250, 372.6), (250.4, 377.6), (245, 382), (238.6, 383)], 2.2),
               ([(228.4, 377.6), (233, 374.6), (239, 375.4), (241.4, 372)], 2.2), ([(228.4, 371.6), (231.2, 370.8)], 1.6), ([(224, 394), (225.4, 388.4), (229.6, 385)], 1.8), ([(228.4, 387), (229.6, 392), (235, 393), (241, 391), (246, 395), (251, 396), (255, 394)], 2.4), ([(239, 394), (241, 396.4)], 1.3), ([(250, 398), (254, 399.8), (259, 397.8)], 2.6), ([(253.6, 393), (251.4, 389), (254.6, 386.4), (260, 387.8), (264, 385), (263, 380.8), (266, 376)], 2.4), ([(256, 390.6), (261, 392), (264, 396), (264, 401), (260, 402.4), (262.6, 405), (265, 402)], 2.2)]),
    L=dict(plain=1, fat=1.18, scale=2., body=[(309.8, 296, .8), (310, 303.6, 1.3), (309.9, 310.6, 1.8), (307.4, 317.4, 1.9), (303.5, 323.8, 2.1), (302, 329.4, 2.7), (303.8, 335, 4.1), (308.8, 340, 4.6), (313.6, 342, 3.2), (318.6, 344, 1.0)],
        curls=[([(307.6, 283.4), (308.2, 290), (309.8, 297.6)], 1.2), ([(311.8, 289), (310.6, 294), (310, 299)], 1.1), ([(306.6, 293.6), (308.8, 298.6)], 1.1), ([(312.4, 295), (310.6, 300)], 1.0), ([(307.4, 304.4), (308.6, 309.4)], 1.4), ([(320.6, 301), (321.6, 308), (318.6, 315.4), (312, 321), (310.6, 328), (307.4, 332)], 2.1), ([(325, 305), (324.6, 312), (319, 319), (312.8, 326)], 1.8), ([(326.6, 316), (322, 321), (313.6, 328)], 1.8), ([(325.6, 323.6), (320, 326), (313, 330)], 1.8), ([(323.6, 329), (318, 330), (311.6, 332)], 1.8), ([(321, 334.8), (316, 334.4), (310, 334)], 1.8), ([(314, 321.6), (312.6, 326), (310, 331)], 1.6),
               ([(330, 344), (322, 339), (312, 336)], 1.5), ([(332, 351), (326, 346), (317, 341), (311, 338.6)], 2.0), ([(334.4, 360), (330.6, 353), (322, 346), (314, 341.4)], 2.0), ([(334.4, 362), (334, 370.6), (327.4, 373.6), (324.6, 378)], 2.5), ([(314, 344.6), (321, 349), (327.6, 355), (330, 361), (327, 366), (320.6, 369), (318.2, 374), (318.8, 378)], 2.8), ([(318, 344.4), (326, 350), (332, 358), (332.2, 365), (327, 369.8), (322.8, 373), (322, 378)], 2.1), ([(313.4, 345), (316, 349), (317.8, 352.6)], 1.2), ([(305, 341), (309, 345.4), (313, 347.2)], 1.3),
               ([(302.6, 362), (303.4, 368), (304.6, 377)], 1.4), ([(303.8, 369), (306, 365.4), (309.4, 365.4), (310, 367.6)], 2.0), ([(310.4, 370), (307.6, 372.4), (309.4, 377), (313.4, 381.4), (320, 382.6), (326, 383.4)], 2.6), ([(311, 374.6), (316, 378.4), (323, 378.8), (329, 382.6), (331.2, 387)], 2.6), ([(329.6, 378), (331.4, 380.6)], 1.6), ([(324, 361.6), (325.6, 364)], 1.2), ([(306, 381.6), (304.6, 386), (306.6, 391)], 2.4), ([(314, 392), (311.4, 389), (308, 392), (306, 398), (306, 403), (309.4, 402), (308.4, 397), (311.6, 392.4)], 2.2), ([(313, 396), (318, 397.6), (322, 394), (325.6, 389), (329, 388)], 2.6), ([(325, 391), (330, 394), (332, 390), (332.4, 385), (336, 382.8), (339.6, 385.6)], 2.2), ([(335, 389.6), (338.4, 390), (341, 394)], 2.0), ([(318, 387), (319.4, 389)], 1.4)]))
def dragon(s, T, place):
    """a raised, padded body with overlapping scales, a spiny fringe down both sides, and its curls as separate cords"""
    mm = s.mm; B = np.array(T['body'], float); d = np.r_[0, np.cumsum(np.hypot(np.diff(B[:, 0]), np.diff(B[:, 1])))]; n = int(d[-1] / .22); l = np.linspace(0, d[-1], n); C = pc(np.c_[d, B], l); g = np.gradient(C[:, :2], axis=0); g /= np.linalg.norm(g, axis=1, keepdims=True); sd = np.c_[-g[:, 1], g[:, 0]]; m = 29; w = np.linspace(-1, 1, m); hw = C[:, 2:3]
    x, y = C[:, :1] + sd[:, :1] * hw * w, C[:, 1:2] + sd[:, 1:] * hw * w; P, N = place(x.ravel(), y.ravel()); P, N = P.reshape(n, m, 3), N.reshape(n, m, 3)
    for A in (P, N):
        for _ in range(5): A[1:-1] = (A[:-2] + 2 * A[1:-1] + A[2:]) / 4; A[:, 1:-1] = (A[:, :-2] + 2 * A[:, 1:-1] + A[:, 2:]) / 4
    N /= np.linalg.norm(N, axis=-1, keepdims=True); Ls = T['scale']; k = np.maximum(1, hw / Ls * 1.15); a = np.arcsin(w) / (np.pi / 2) * k; q = np.floor(a + .5); b = a - q; f = np.mod(l[:, None] / Ls + .5 * np.mod(q, 2) - .50 * (2 * b) ** 2, 1); dome = np.sqrt(np.clip(1 - w ** 2, 0, 1)); big = ss(1.2, 3., hw) * (0. if T.get('plain') else 1.); sc = (1 - f) * ss(0, .10, f) * dome ** .5 * big
    H = (.0006 + dome * hw * mm * T.get('tall', .30) + .00125 * sc) * np.ones((n, 1)); H[:, [0, -1]] = -.0008; H[[0, -1]] = -.0008; V = P + N * H[..., None]; shade = np.clip((1.0 * (1 - ss(.0, .28, f)) + .42 * f) * big * dome ** .4 + .55 * (1 - ss(0, .40, 1 - np.abs(w))), 0, 1) * np.ones((n, 1)); F = grid(V); V_, N_ = V.reshape(-1, 3), N.reshape(-1, 3); fn = np.cross(V_[F[:, 1]] - V_[F[:, 0]], V_[F[:, 2]] - V_[F[:, 0]]); F = F if (fn * N_[F[:, 0]]).sum() > 0 else F[:, ::-1]
    out = [(V.reshape(-1, 3), F, np.stack(np.broadcast_arrays(l[:, None] * mm, w * hw * mm), -1).reshape(-1, 2), shade.ravel())]; L = [(p_, w_ * T.get('fat', 1.38)) for p_, w_ in T['curls']]; rim = lambda j, o: C[:, :2] + sd * hw * j * o
    for j in () if T.get('plain') else (-1, 1):
        R = rim(j, 1.02); L.append(([tuple(v) for v in R[int(n * .06):int(n * .90)][::14]], .95))
        for i in range(int(n * .08), int(n * .86), T.get('step', 17)):      # the fringe: barbs that lean back along the body
            h = min(1., hw[i, 0] / 5) * (3.3 if (i // T.get('step', 17)) % 2 else 2.4) * T.get('spike', 1.); ln = T.get('lean', -1.); r0 = R[i]; b1 = r0 + sd[i] * j * h * .45 + ln * g[i] * h * .35; b2 = r0 + sd[i] * j * h * .75 + ln * g[i] * h * 1.15; L.append(([tuple(r0), tuple(b1), tuple(b2)], T.get('barb', .95)))
    return out + [(*c[:3], np.zeros(len(c[0]))) for c in strokes(L, place, mm, .0010, .62)]
def drawn(s, r, fr, turned, key, blend=.45, made=None):
    """a sheet's whole embroidered field carried onto its panel, the field's own edges on the panel's edges"""
    xs, xi, hm = np.array(fr['slit'], float)[:, ::-1], np.array(fr['inn'], float)[:, ::-1], np.array(fr['hem'], float); qq = np.linspace(0, 1, len(r.q)); lo = int(len(r.P) * .5); x = r.P[lo:, :, 0]; x = x[:, ::-1] if turned else x; x = (x[:, :1] - x) / (x[:, :1] - x[:, -1:]); g = np.linspace(0, 1, 201); f_ = np.polyval(np.polyfit(np.tile(qq, len(x)), x.ravel(), 3), g); f_ = np.maximum.accumulate((f_ - f_[0]) / (f_[-1] - f_[0])) + g * 1e-6; pr = lambda a: np.interp(a, f_, g); ex = lambda T, y: T[0, 0] + (T[-1, 0] - T[0, 0]) * (y - T[0, 1]) / (T[-1, 1] - T[0, 1]); dy = 0. if key == 'mid_front' else s.c['sheet']['back'][1] - s.c['sole']
    def place(x, y):
        a = np.clip((x - ex(xs, y)) / (ex(xi, y) - ex(xs, y)), 0, 1); yy = y - dy; hq = np.interp(x, *(lambda h: (h[np.argsort(h[:, 0])][:, 0], h[np.argsort(h[:, 0])][:, 1]))(hm)) - dy; q = blend * pr(a) + (1 - blend) * a; q = 1 - q if turned else q; return on(r, q, (yy - r.top) / (hq - r.top))
    if made: return dragon(s, made, place)
    top = fr['top']; f = poly([(ex(xs, top), top), tuple(xs[-1]), tuple(xi[-1]), (ex(xi, top), top)]); A = np.array([tuple(xs[-1]), tuple(xi[-1]), (ex(xs, top), top), (ex(xi, top), top)]); return stitched(s, key, (A[:, 0].min(), A[:, 0].max(), A[:, 1].min(), A[:, 1].max()), place, lambda x, y: .5 + (f(x, y) - 3.4) * .7, tall=.0030, lift=.0014, step=.25 if s.male else .24, shape=body_of)
def line(s, r, left, d, y0, lift=0.):
    """one sewn line down an edge, d px in"""
    v = np.linspace((y0 - r.top) / ((r.hh[0] if left else r.hh[-1]) - r.top), .985, 90); i = np.clip((v * (len(r.arc) - 1)).astype(int), 0, len(r.arc) - 1); q = np.array([np.interp(d * s.mm if left else r.arc[k, -1] - d * s.mm, r.arc[k], r.q) for k in i]); return on(r, q, v)
def skirts(s, M):
    c = s.c; s.laid = []; S = c['skirt']; tuck_ = lambda T: [(T[0][0], T[0][1] - 1.8, T[0][2] + 1.8, T[0][3] - 1.8), (T[0][0] + 4, T[0][1] + .2, T[0][2] - .2, T[0][3] - .6)] + T[1:]; S, low = tuck_(S), tuck_(c['low']); top = S[0][0]; wide = [(y, a * (1 + .055 * float(ss(top + 6, top + 70, y))), b, d) for y, a, b, d in S]; d1, rt = c['trim']; rt *= s.mm; tr, thin, em = [], [], []; REG.update(REGM[s.sex]); flat_ = lambda a: [(0, a), (999, a)]
    k0, k1 = ang(s, low, 412, c['cut'][1] - c['ax'])[0], ang(s, low, 412, c['cut'][0] - c['ax'])[0]; ys = lambda T: [(y, a) for a, y in T]
    # gauze petticoat, pleated under skirt, plain middle length: each a layer further out
    pt = [q for q in low if q[0] < 330] + [q for q in low if q[0] >= 330] + [(446, low[-1][1] + .3, low[-1][2], low[-1][3])]; r = panel(s, 'petti', pt, flat_(72), flat_(288), [(a_, c['petti'] - (4 if min(a_ - 72, 288 - a_) < 20 else 0) + 2.2 * math.sin(a_ * .19) + 1.6 * math.sin(a_ * .43 + 1)) for a_ in range(72, 289, 9)], -.0110, 61, M['gauze2'], amp=.003, gather=.002, wave=lambda q, v: .0050 * ss(.05, .5, v) * np.sin(q * 2 * math.pi * 13 + .8 * np.sin(q * 25)), sim=False); thin.append(border(s, r, '', 0, .35, 300))
    un = sorted([(a, y) for a, y in c['under']] + [(360 - a, y) for a, y in c['under'][1:]]); r = panel(s, 'under', low, flat_(k0), flat_(360 + k1), [(max(k0, min(360 + k1, a)), y) for a, y in un], -.0070, 51, M['silk'], amp=.0025, wave=lambda q, v: .0046 * ss(.04, .45, v) * np.tanh(2.2 * np.sin(q * 2 * math.pi * 19 + .6 * np.sin(q * 31))), sim=False); thin.append(border(s, r, 'ab', .4, .5, 330))
    was_ = list(s.laid); r = panel(s, 'in', low, flat_(k1 - 7), flat_(k0 + 7), [(k1 - 7, 423 if s.male else 426), (0, 420 if s.male else 423), (k0 + 7, 423 if s.male else 426)], -.0130, 53, M['silk'], n=5, amp=.0025, wave=lambda q, v: .0050 * ss(.04, .45, v) * np.tanh(2. * np.sin(q * 2 * math.pi * 5.5 + .5 * np.sin(q * 9))), sim=False); r.P = r.P + [0, .012, 0]; thin.append(border(s, r, '', 0, .5, 330)); s.laid[:] = was_; o_ = s.parts['skirt_in']; import bmesh; bm_ = bmesh.new(); bm_.from_mesh(o_.data); bmesh.ops.delete(bm_, geom=[v_ for v_ in bm_.verts if v_.co.z > s.Z(c['mid']['hem'] - 9)], context='VERTS'); bmesh.ops.translate(bm_, verts=bm_.verts[:], vec=(0, .012, 0)); bm_.to_mesh(o_.data); bm_.free()      # only the strip below the middle panel's hem is kept; the pleats go on across the front, or the skirt's dark inside shows between the boots
    m0, m1 = (ang(s, low, 380, x - c['ax'])[0] for x in c['mid']['a']); r = panel(s, 'mid', low, flat_(m0 - 6), flat_(m1 + 6), [(m0 - 6, c['mid']['hem']), (m1 + 6, c['mid']['hem'])], -.0010, 58, M['silkmid'], n=5, amp=.0026, gather=.0020, sim=False); thin += [border(s, r, '', 0, h_, 300) for h_ in (.5, 5.2)]
    # back: two halves, one seam
    bo = c['back']; a_ = lambda y, x: 180 - ang(s, S, y, x)[0]; e0 = [(y, a_(y, x)) for y, x in bo['out']]; hem = [(a_(y, x), y) for x, y in bo['hem']]; rb = panel(s, 'back', S, e0, [(y, 360 - a) for y, a in e0], hem + [(360 - a, y) for a, y in hem[-2::-1]], .0010, 54, M['silkback'], n=12, amp=.0058, gather=.0055, damp=.93, stiff=.6)
    for d_, h_, r_ in ((d1, 1.2, 1), (2.7, 3.0, .7)): tr.append((border(s, rb, 'ab', d_, h_, 232), r_))
    for p, sx, key in (('R', -1, 'right'), ('L', 1, 'left')):
        q = c[key]; X_ = lambda T: [(y, ang(s, wide, y, x - c['ax'])[0]) for y, x in T]; ie, se = X_(q['inn']), X_(q['out']); hm = [(ang(s, wide, y, x - c['ax'])[0], y) for x, y in q['hem']]; r = panel(s, 'front_' + p, wide, se if sx < 0 else ie, ie if sx < 0 else se, hm, .0040, 56 + sx, M['silk'], n=9, amp=.0016 if s.male else .0036, gather=.0010 if s.male else .0040, **(dict(sim=False, wave=lambda q, v: .0034 * ss(.02, .6, v) * np.sin(2 * math.pi * 2.2 * q + .6 + .8 * v)) if s.male else {}), damp=.94, stiff=.85); s.__dict__.setdefault('fronts', {})[p] = r
        for d_, h_, r_ in ((d1, 1.2, 1), (2.7, 3.0, .7)): tr.append((border(s, r, 'ab', d_, h_, top + 3), r_))
        if s.male and sx > 0: tr.append((line(s, r, True, 7.2, top + 3), .6))
        q_ = drawn(s, r, c['frames'][p], sx > 0, 'mid_front', made=(DRAGON if s.male else CRANE)[p]); em += q_
    for turned in (False, True): b = Panel(); m = len(rb.q) // 2 + 1; k = slice(None, m) if not turned else slice(-m, None); b.P, b.N, b.Y, b.hh, b.top = rb.P[:, k], rb.N[:, k], rb.Y[:, k], rb.hh[k], rb.top; b.arc = rb.arc[:, k] - rb.arc[:, k][:, :1]; b.q = np.linspace(0, 1, m); em.append(drawn(s, b, c['frames']['BR' if turned else 'BL'], turned, 'mid_back'))
    z = np.linspace(.03, .995, 120); P, N = on(rb, np.full(120, .5), z); V, F, U = tube(P + N * .0006, .0011, 6); s.add('skirt_seam', V, F, U, M['silkplain'], None, 0)
    V, F, U = join([tube(P + N * .0018, rt * r_, 8) for (P, N), r_ in tr]); s.add('skirt_trim', V, F, U, M['trim'], None, 0); V, F, U = join([tube(P + N * .0010, .0010, 6) for P, N in thin]); s.add('skirt_hems', V, F, U, M['goldthread'], None, 0); sew(s, 'skirt_emb', em, M['satin'])
def peplum(s, M):
    """her short overskirt: two layers a side, each swept back from the buckle to the hip"""
    c = s.c; S = [(y, a + 1.0, b - .6, d + 1.0) for y, a, b, d in c['skirt']]; tr = []; em = []; top = S[0][0]
    for k, (pts, lift) in enumerate(zip(c['peplum'][::-1], (.0085, .0135)) if False else zip(c['peplum'], (.0085, .0140))):
        a = np.array(pts, float); dg = np.array([ang(s, S, y, min(x, .985 * pc(S, y)[0]))[0] for x, y in a]); end = 112.; dg = np.maximum.accumulate(dg + np.arange(len(dg)) * .01)
        for p, sx in (('L', 1), ('R', -1)):
            a0, a1 = dg[0], end; hem = [(d, y) for d, y in zip(dg, a[:, 1])] + [(end, a[-1, 1] + (6 if k == 0 else 4))]; r = panel(s, f'pep{k}_{p}', S, flat2(sx * a0) if sx > 0 else flat2(-a1), flat2(sx * a1) if sx > 0 else flat2(-a0), [(sx * d, y) for d, y in hem], lift, 71 + k * 3 + sx, M['silk'], n=9, amp=.0035, gather=.0045, sim=False)
            for h_, r_ in ((.9, .0016), (2.2, .0009), (6.2, .0009)) if k == 0 else ((.8, .0014), (3.4, .0009)): P, N = border(s, r, '', 0, h_, top + 2); tr.append(tube(P + N * .0018, r_, 7))
            if k == 0:      # a leaf spray inside the banded edge
                q = np.linspace(.16, .74, 90); rows = [on(r, q, (np.interp(q, r.q, r.hh) - h_ - r.top) / (np.interp(q, r.q, r.hh) - r.top)) for h_ in np.linspace(3.0, 9.5, 7)]; em += vine(np.stack([x[0] for x in rows], 1), np.stack([x[1] for x in rows], 1), (1, 89), .8, .062, 1.1, s.mm)
    V, F, U = join(tr); s.add('skirt_pep_trim', V, F, U, M['trim'], None, 0); cords(s, 'skirt_pep_emb', em, M['satin'])
def flat2(a): return [(0, a), (999, a)]
def belt(s, M):
    """three bands with piping between; on it the pierced silver buckle round a jade"""
    c = s.c; mm = s.mm; b = c['belt']; L = c['lines']; ys = np.linspace(b[0][0], b[-1][0], 70); th = np.linspace(-math.pi, math.pi, 289)[:-1]; Y, T = np.meshgrid(ys, th, indexing='ij'); mid = ss(L[1] - .4, L[1] + .4, Y) * (1 - ss(L[2] - .4, L[2] + .4, Y)); P = ring(s, b, Y, T, 2.3); P = P + radial(P, s) * (.0026 + .0022 * mid)[..., None]; D = s.out(s.out(P.reshape(-1, 3), .0085), .0040, s.vest_tree).reshape(P.shape) - P; D *= np.minimum(1, .014 / np.linalg.norm(D, axis=-1, keepdims=True).clip(1e-6))      # never dragged out to a sleeve
    for _ in range(16): D[1:-1] = (D[:-2] + 2 * D[1:-1] + D[2:]) / 4; D = (np.roll(D, 1, 1) + 2 * D + np.roll(D, -1, 1)) / 4
    P = P + D * 1.1; hip = solid(s, ('Hips', 1.)); s.add('belt', P.reshape(-1, 3), grid(P, True), np.stack([T * .14, s.Z(Y)], -1).reshape(-1, 2), M['sash'], None, .003, 1, dict(shade=(.5 * np.exp(-((Y - L[1]) / .5) ** 2) + .5 * np.exp(-((Y - L[2]) / .5) ** 2)).ravel()), period=np.full(P.size // 3, 2 * math.pi * .14)); t = BVHTree.FromPolygons([Vector(x) for x in P.reshape(-1, 3)], grid(P, True).tolist()); T_ = np.linspace(-math.pi, math.pi, 260)
    def hit(q_): n_ = radial(q_[None], s)[0]; h_ = [t.ray_cast(Vector(a_ + b2 * .04), Vector(-b2)) for a_, b2 in zip(q_, n_)]; return np.array([np.array(h[0]) if h[0] else a_ for h, a_ in zip(h_, q_)]), n_
    row = lambda y_: (lambda f_, i_: np.concatenate([P[i_] * (1 - f_) + P[i_ + 1] * f_] * 2)[:len(th) + 1])((y_ - ys[0]) / (ys[1] - ys[0]) % 1, min(len(ys) - 2, max(0, int((y_ - ys[0]) / (ys[1] - ys[0])))))
    pipe = []
    for y_, r_ in [(b[0][0] + .5, .0017), (L[0] + 1.0, .0009), (L[1], .0014), (L[2], .0014), (L[3] - 1., .0009), (b[-1][0] - .5, .0019)]: q = row(y_); pipe.append(tube(q + radial(q[None], s)[0] * .0014, r_, 7))
    V, F, U = join(pipe); s.add('belt_trim', V, F, U, M['trim'], None, 0); my = (L[1] + L[2]) / 2; hh = (L[2] - L[1]) / 2 * .62; K, KN = [], []
    for v_ in np.linspace(-1, 1, 7): q, n_ = hit(ring(s, b, np.full(260, my + v_ * hh), T_, 2.3)); K.append(q); KN.append(n_)
    cords(s, 'belt_emb', vine(np.stack(K, 1), np.stack(KN, 1), (2, 258), .95, .036, .8, mm), M['satin'])
    q = c['buckle']; cx, cy = q['c']; ax_, ay = q['at']; kx = q['k'][0] if np.ndim(q['k']) else q['k']; ky = q['k'][1]; rj = np.array(q['jade'], float) * [1.10, .95]; base = t.ray_cast(Vector((s.X(ax_), -1, s.Z(ay))), Vector((0, 1, 0)))[0]; o = np.array(base); tk_ = [t] + [tree_of(s.parts[n_]) for n_ in ('skirt_mid', 'skirt_front_L', 'skirt_front_R', 'skirt_pep0_L', 'skirt_pep0_R', 'skirt_pep1_L', 'skirt_pep1_R', 'coat_trim', 'belt_trim') if n_ in s.parts]; gx = np.linspace(-.13, .13, 53); zs_ = np.linspace(ay - 9, ay + 13, 12); by = np.array([min([h[0].y for tt in tk_ for z_ in zs_ for h in [tt.ray_cast(Vector((o[0] + x_, -1, s.Z(z_))), Vector((0, 1, 0)))] if h[0]] or [o[1]]) for x_ in gx]); by = np.minimum(by, np.interp(gx, gx, np.convolve(np.pad(by, 6, mode='edge'), np.ones(13) / 13, 'valid'))); k_ = np.polyfit(gx, by, 4); by2 = np.polyval(k_, gx); by2 -= max(0, (by2 - by)[np.abs(gx) < .09].max()); o[1] = np.interp(0, gx, by2); bend = lambda x: np.interp(x, gx, by2) - o[1]
    def spot(x, y, up): x_ = x / kx * mm; return np.stack(np.broadcast_arrays(o[0] + x_, o[1] - up + bend(x_), s.Z(ay + (y - cy) / ky)), -1)
    sil = []; G_ = np.random.default_rng(4)
    for i, (p, w) in enumerate(q['lines']):
        for g in (1, -1):
            if g < 0 and max(abs(a) for a, _ in p) == 0: continue
            z = trace(p, 18); u = np.linspace(0, 1, len(z)); lift = .0030 + .0016 * (i % 3) + .0012 * np.sin(u * 3.1 + i); P = spot(g * z[:, 0], z[:, 1], lift); N = np.tile([0, -1., 0], (len(P), 1)); wd = w / kx * mm / 2 * 2.9; W_ = wd * (.62 + .38 * np.sin(np.pi * np.clip(u * 1.1, 0, 1)) ** .6); sil.append(tube(P, W_, 10))
            for e_ in (0, -1): sil.append(ball(P[e_], W_[e_] * 1.25))
    fi = np.linspace(0, 2 * math.pi, 145)
    for k_, r_, up in ((1.10, .0026, .0056), (1.24, .0014, .0042)): sil.append(tube(spot(np.cos(fi) * rj[0] * k_, cy + np.sin(fi) * rj[1] * k_, up), r_, 10))
    a = fi[:-1]; k = np.linspace(0, 1, 30); pl = spot(np.cos(a)[None] * rj[0] * 1.15 * k[:, None], cy + np.sin(a)[None] * rj[1] * 1.15 * k[:, None], .0026); sil.append((pl.reshape(-1, 3), grid(pl, True), np.zeros((pl.size // 3, 3)) + [0, 0, 1.]))
    V, F, U = join(sil); s.add('buckle', V, F, U, M['silver'], hip(len(V)), 0); dm = q['deep']; J_ = spot(np.cos(a)[None] * rj[0] * 1.05 * k[:, None], cy + np.sin(a)[None] * rj[1] * 1.05 * k[:, None], .0030 + (dm - .0030) * np.sqrt(np.clip(1 - k ** 2.3, 0, 1))[:, None]); s.add('buckle_jade', J_.reshape(-1, 3), grid(J_, True)[:, ::-1], np.stack([J_[..., 0], J_[..., 2]], -1).reshape(-1, 2), M['jade'], hip(J_.size // 3), 0, 1, dict(shade=np.zeros(J_.size // 3)))
    # the pendant hangs from the buckle's point, just off the skirt
    e = c['pendant']; X0 = s.X(e['x']); F_ = [v for v in (getattr(s, 'fronts', None) or {}).values()]; tr_ = tree_of(s.parts['skirt_mid']) if 'skirt_mid' in s.parts else None; tall = []
    def off(y, gap=.010):
        ds = [h[0].y for n_ in ('skirt_mid', 'skirt_front_L', 'skirt_front_R') if n_ in s.parts for x_ in (-.02, -.01, 0, .01, .02) for h in [s.hang.setdefault(n_, tree_of(s.parts[n_])).ray_cast(Vector((X0 + x_, -1, s.Z(y))), Vector((0, 1, 0)))] if h[0]]; return min([o[1] - .004] + [d - gap for d in ds])
    s.hang = {}; yy = np.linspace(e['knot'][0] - 6, e['tassel'][1], 40); dd = np.minimum.accumulate(np.array([off(y) for y in yy])); at = lambda y: float(np.interp(y, yy, dd)); pt = lambda x, y, up=0: np.array([X0 + x * mm, at(y) - up, s.Z(y)]); m = []; ky_, kr, kind = e['knot']; j0, j1, jw = e['jade']; bot = ay + (max(y for p, _ in q['lines'] for _, y in p) - cy) / ky
    m.append(tube(np.stack([pt(0, y) for y in np.linspace(bot - .5, ky_ - kr * .6, 8)]), .0009, 7)); fi = np.linspace(0, 2 * math.pi, 65)
    if kind == 'four':
        for a_ in range(4): cx_, cy_ = .52 * kr * math.cos(a_ * math.pi / 2), .52 * kr * math.sin(a_ * math.pi / 2); m.append(tube(np.stack([pt(cx_ + .52 * kr * math.cos(f), ky_ + cy_ + .52 * kr * math.sin(f), .0006 * (a_ % 2)) for f in fi]), .0013, 8))
    else: m.append(tube(np.stack([pt(kr * .8 * math.cos(f), ky_ + kr * .8 * math.sin(f)) for f in fi]), .0019, 9))
    m.append(tube(np.stack([pt(0, y) for y in np.linspace(ky_ + kr * .9, j0, 6)]), .0010, 7)); m.append(ball(pt(0, (ky_ + kr + j0) / 2 + .6), .0024)); jc = (j0 + j1) / 2; jh = (j1 - j0) / 2; n_ = 12. if s.male else 4.5; dirs = lambda f: (np.abs(np.cos(f)) ** 6 + np.abs(np.sin(f)) ** 6) ** (-1 / 6)
    if s.male: out_ = np.array([(jw * math.cos(f) * dirs(f), jh * math.sin(f) * dirs(f)) for f in fi]); cut_ = np.maximum(np.abs(out_[:, 0]) / jw + np.abs(out_[:, 1]) / jh * 1. - 1.72, 0); out_ *= (1 - cut_ * .45)[:, None]
    else: h_ = [(-jw, -jh * .62), (-jw * .45, -jh), (jw * .45, -jh), (jw, -jh * .62), (jw, jh * .62), (jw * .45, jh), (-jw * .45, jh), (-jw, jh * .62), (-jw, -jh * .62)]; out_ = resample(np.c_[np.concatenate([np.linspace(h_[i], h_[i + 1], 9)[:-1] for i in range(8)]), np.zeros(64)], 1e-9 + .001)[:, :2] if False else np.concatenate([np.linspace(h_[i], h_[i + 1], 9)[:-1] for i in range(8)] + [np.array(h_[-1:])])
    if not s.male: out_ = out_[::-1]
    m.append(tube(np.stack([pt(x, jc + y, .0004) for x, y in out_]), .0015, 9)); k = np.linspace(0, 1, 22); body_ = np.stack([np.stack([pt(x * k_ * .97, jc + y * k_ * .97, .0008 + .0042 * math.sqrt(max(0, 1 - k_ ** 5))) for x, y in out_[:-1]]) for k_ in k]); uu = np.stack([pt_ for pt_ in np.meshgrid(np.arange(len(out_) - 1), k)], -1)
    xx = (body_[..., 0] - X0) / mm; zz = (body_[..., 2] - s.Z(jc)) / mm; car = np.minimum(np.abs(np.hypot(xx, zz - 3.4) - 2.0), np.minimum(np.abs(np.hypot(xx - .4, zz + 1.6) - 2.6), np.abs(xx - 1.6 * np.sin(zz * .55)))); body_[..., 1] += .0009 * np.exp(-(car / .35) ** 2) * (np.abs(xx) < jw * .75) * (np.abs(zz) < jh * .8); s.add('pendant_jade', body_.reshape(-1, 3), grid(body_, True), np.stack([body_[..., 0], body_[..., 2]], -1).reshape(-1, 2), M['jade2'], hip(body_.size // 3), 0, 1, dict(shade=np.zeros(body_.size // 3)))
    bd = e['bead']; m.append(tube(np.stack([pt(0, y) for y in np.linspace(j1, bd, 6)]), .0009, 7)); m.append(ball(pt(0, (j1 + bd) / 2 - .8), .0026)); t0, t1, w0, w1 = e['tassel']; lp = lambda c_, r_: lathe(c_, [(0, .002), (.0012, r_ * .72), (.004, r_), (.0075, r_ * 1.02), (.0105, r_ * .7), (.0125, r_ * .62), (.0145, r_ * .8)], mm)
    V, F, U = lp(pt(0, bd - 1.6), 3.1 * mm); s.add('pendant_bead', V, F, U, M['pearl'], hip(len(V)), 0, 1); tp = pt(0, t0); tassel(s, 'pendant_tassel', tp, (t1 - t0) * mm, w0 * mm, w1 * mm, M, 150, hip, lambda d: at(t0 + d / mm) - tp[1] - .004)
    for x, y0, y1 in e.get('strings', ()):      # hers: beads on two short chains
        q_ = lambda y: np.array([s.X(x), at(y) + .002, s.Z(y)]); n_ = 9
        for i in range(n_): y = y0 + (y1 - 9 - y0) * i / (n_ - 1); c_ = q_(y); a_ = np.linspace(0, 2 * math.pi, 17); m.append(tube(c_ + np.stack([np.cos(a_) * .0024 * (i % 2 == 0), -np.cos(a_) * .0024 * (i % 2 == 1), np.sin(a_) * .0046], -1), .0009, 6))
        gm = [lathe(q_(y1 - 8.4), [(0, .001), (.0008, .0036), (.0042, .0050), (.0078, .0036), (.0086, .001)], mm), lathe(q_(y1 - 4.6), [(0, .0008), (.002, .0021), (.007, .0033), (.012, .0022), (.0145, .0008)], mm)]; m += [ball(q_(y1 - 9), .0020), ball(q_(y1 - 5.4), .0022)]; V, F, U = join(gm); s.add('pendant_gems_' + ('R' if x < c['ax'] else 'L'), V, F, U, M['jade2'], hip(len(V)), 0, 1)
    V, F, U = join(m); s.add('pendant_silver', V, F, U, M['silver'], hip(len(V)), 0)
    # the arm hangs beside her waist: the belt must follow the trunk, never the nearest forearm
    armb = sum(s.W[:, i] for i, n in enumerate(s.names) if 'Arm' in n or 'Hand' in n or 'Shoulder' in n); ok = np.where(armb < .02)[0]; kt = KDTree(len(ok)); [kt.insert(s.V[i], int(i)) for i in ok]; kt.balance()
    for n_ in ('belt', 'belt_trim', 'belt_emb'):
        if n_ in s.parts: P_ = np.empty(len(s.parts[n_].data.vertices) * 3); s.parts[n_].data.vertices.foreach_get('co', P_); weigh(s, s.parts[n_], np.array([s.W[kt.find(x)[1]] for x in P_.reshape(-1, 3)]))
def ball(c, r, k=12): a = np.linspace(0, 2 * math.pi, k + 1)[:-1]; z = np.linspace(0, math.pi, 9); Q = np.stack([np.c_[c[0] + r * max(math.sin(q), .02) * np.sin(a), c[1] - r * max(math.sin(q), .02) * np.cos(a), np.full(k, c[2] + r * math.cos(q))] for q in z]); return Q.reshape(-1, 3), grid(Q, True), np.c_[np.stack(np.broadcast_arrays(a[None] * r, z[:, None] * r), -1).reshape(-1, 2), np.full(k * 9, 2 * math.pi * r)][:, [1, 0, 2]]
# the gold edge of every leaf as the side view draws it: from high in front, down and back to a rounded tip, then turned under. px along the profile, height, how far out between the inner line (0) and the outline (1)
# one gauze leaf: (its gold edge in the right profile, x y; the last figure = how far the edge has turned outward again behind the skirt), how many layers further in
LEAF = dict(
    female=(([(1262, 199, 0), (1272, 211, 0), (1279, 232, 0), (1268, 273, 0), (1247, 298, 0), (1220, 317, 0), (1207, 331, .06), (1206, 340, .34), (1210, 350, .68), (1214, 360, .94)], 0.),
            ([(1264, 232, 0), (1269, 268, 0), (1268, 303, 0), (1260, 330, 0), (1240, 352, 0), (1217, 365, 0), (1205, 378, .10), (1207, 391, .44), (1214, 402, .76), (1221, 412, .96)], 1.),
            ([(1273, 300, 0), (1271, 383, 0), (1267, 415, 0), (1250, 428, 0), (1222, 442, 0), (1207, 451, .20), (1203, 461, .52)], 2.),
            ([(1262, 214, 0), (1240, 246, 0), (1230, 267, 0), (1217, 285, 0), (1203, 300, .05), (1198, 316, .34), (1198, 340, .72)], 2.6),
            ([(1240, 300, 0), (1222, 345, 0), (1217, 357, 0), (1200, 367, 0), (1186, 380, .08), (1182, 392, .34), (1189, 406, .70)], 3.4),
            ([(1262, 262, 0), (1252, 318, 0), (1236, 352, 0), (1212, 395, 0), (1205, 420, 0), (1190, 432, .10), (1182, 444, .36), (1181, 456, .62)], 4.2)),
    male=(([(1258, 196, 0), (1253, 212, 0), (1248, 245, 0), (1237, 279, 0), (1217, 295, .02), (1213, 308, .36), (1217, 320, .70), (1222, 332, .94)], 0.),
          ([(1276, 215, 0), (1273, 273, 0), (1272, 304, 0), (1261, 329, 0), (1237, 345, 0), (1214, 357, .05), (1210, 367, .42), (1216, 380, .80)], 1.),
          ([(1279, 270, 0), (1278, 362, 0), (1276, 385, 0), (1250, 391, 0), (1228, 399, 0), (1209, 409, .10), (1207, 418, .46), (1214, 431, .84)], 2.),
          ([(1256, 210, 0), (1240, 232, 0), (1228, 268, 0), (1206, 304, .04), (1199, 322, .40), (1201, 338, .74)], 2.6),
          ([(1240, 296, 0), (1212, 362, 0), (1191, 377, .04), (1183, 386, .32), (1187, 398, .66), (1194, 406, .84)], 3.4),
          ([(1272, 330, 0), (1270, 426, 0), (1250, 431, 0), (1233, 438, 0), (1215, 443, 0), (1203, 441, .10), (1191, 436, .34), (1184, 426, .60)], 4.)))
def veil(s, M):
    """gauze falling from the wide sleeve in separate leaves. Each hangs from the cuff round behind the arm, wraps the back of the skirt, then turns outward again; every leaf has its own drawn gold edge and folds that sharpen toward it"""
    c = s.c; q = c['veil']; col = lambda k, y: pc(q[k], np.clip(y, q[k][0][0], q[k][-1][0]))[..., 0]; nv = 84; v = np.linspace(0, 1, nv)[:, None]; J = s.f.J; avoid = [(s.sleeve_tree, .003), (s.skin, .009)] + [(tree_of(s.parts[n_]), .008) for n_ in ('skirt_back', 'skirt_under') if n_ in s.parts]
    sm = lambda A, n: np.stack([np.convolve(np.pad(a_, n, mode='edge'), np.hanning(2 * n + 3)[1:-1] / np.hanning(2 * n + 3).sum(), 'valid') for a_ in np.atleast_2d(A.T)], -1)
    for p, sx in (('L', 1), ('R', -1)):
        S_ = 'Left' if sx > 0 else 'Right'; aj, hj = J[S_ + 'ForeArm'], J[S_ + 'Hand']; far = hj + (hj - aj) * .75; yl = s.y(np.array([aj, hj, far])); la = np.abs(np.array([aj, hj, far])[:, 0]) / s.mm; pj = c['pax'] - np.array([aj, hj, far])[:, 1] / s.mm; cloth, edge, ws, we, sh, cr, lu, lv = [], [], [], [], [], [], [], []
        for n_, (T, deep) in enumerate(LEAF[s.sex]):
            T = np.array(T, float); fr, bk, ou, nn = (col(k_, T[:, 1]) for k_ in ('fr', 'bk', 'out', 'inn')); b = np.clip((fr - T[:, 0]) / (fr - bk), 0, 1); lt = nn + 4 + (ou - nn - 4) * (1 - b ** 2.1) ** (1 / 2.1); u_ = np.r_[0, np.cumsum(np.hypot(np.diff(T[:, 0]), np.diff(T[:, 1])))]; u_ /= u_[-1]; lt = lt - (lt - nn - 12) * (1 - ss(0, .46, u_)) * (.9 if n_ else 0); lt = lt + (ou * .97 - lt) * T[:, 2] - deep * 2.0; T = np.c_[T, lt]
            d = np.r_[0, np.cumsum(np.sqrt((np.diff(T[:, [0, 1, 3]], axis=0) ** 2).sum(1)))]; L_ = d[-1]; nu = int(L_ * .92); E = pc(np.c_[d, T], np.linspace(0, L_, nu)); g = np.linspace(0, 1, nu); rng = np.random.default_rng(40 + n_ + (7 if p == 'R' else 0)); h = rng.random(8) * 6.28; lat = E[:, 3]
            a = np.maximum.accumulate(np.clip((1284 - E[:, 0]) / 92., 0, 1)); a = a + (g > g[a.argmax()]) * 0; a = sm(a[:, None], 9)[:, 0]; t0 = .42 + .98 * (1 - a) ** 1.15; ph = -math.pi / 2 - .75 * a + .25 * E[:, 2]; ph = ph - (.9 * (1 - ss(0, .46, g)) if n_ else 0); A, N, _ = armpt(s, S_, t0, ph, s.sleeve_tree)
            for _ in range(10): A[1:-1] = (A[:-2] + 2 * A[1:-1] + A[2:]) / 4
            A = A + N * .003; Ax, Ap, Ay = np.abs(A[:, 0]) / s.mm, c['pax'] - A[:, 1] / s.mm, s.y(A); E[:, :2] = E[:, :2] if n_ else np.c_[Ap, Ay] + (E[:, :2] - np.c_[Ap, Ay]) * ss(0, .13, g)[:, None]; lat = lat if n_ else Ax + (lat - Ax) * ss(0, .13, g); Ey = np.maximum(E[:, 1], Ay + (4 if n_ else .3)); drop = ss(10, 70, Ey - Ay)
            # each thread falls nearly straight, then runs out to its place on the edge
            b0, b1, b2 = (1 - v) ** 2, 2 * v * (1 - v), v ** 2; X = b0 * Ax + b1 * (Ax * .50 + lat * .50) + b2 * lat; Pp = b0 * Ap + b1 * (Ap * .55 + E[:, 0] * .45) + b2 * E[:, 0]; Y = b0 * Ay + b1 * (Ay * .48 + Ey * .52) + b2 * Ey
            tn = np.gradient(sm(np.c_[lat, E[:, 0]], 14), axis=0); tn = sm(tn / np.linalg.norm(tn, axis=1, keepdims=True).clip(1e-6), 10); tn /= np.linalg.norm(tn, axis=1, keepdims=True).clip(1e-6); nx, npp = -tn[:, 1], tn[:, 0]      # straight out of the leaf, seen from above
            f_ = ss(.06, .62, v) * (1 - .30 * ss(.85, 1, v)) * drop * np.sin(np.pi * np.clip(g * 1.06 - .03, 0, 1)) ** .35; w_ = np.sin(2 * np.pi * L_ / 36. * g + h[0] + 1.5 * np.sin(5 * g + h[1]) + 1.1 * np.sin(2.6 * v + h[4]) * (.5 + g)); w2 = np.sin(2 * np.pi * L_ / 15. * g + h[2] + 1.6 * np.sin(8 * g + h[5]) + 3.2 * v * np.sin(6 * g + h[3])); calm = 1 - .72 * ss(.70, 1, v); calm2 = 1 - ss(.55, .97, v)
            fold = (4.2 * np.sign(w_) * np.abs(w_) ** .8 * calm + 1.5 * w2 * calm2) * f_; X = X + fold * nx; Pp = Pp + fold * npp
            crest = ((ss(.90, 1, np.abs(w_)) * (.62 + .38 * np.sin(5 * v + 17 * g + h[7])) + .5 * ss(.93, 1, np.abs(w2)) * ss(-.3, .8, np.sin(4 * v + 23 * g + h[1]))) * ss(.05, .35, v) * (.4 + .6 * drop)).clip(0, 1)
            lim = np.interp(Y, yl, la) - 14. - deep; fr_ = ss(-17, -11, Pp - np.interp(Y, yl, pj)) * ss(yl[0] + 14, yl[0] + 26, Y) * (1 - ss(yl[2] - 2, yl[2] + 16, Y)); X = X - np.maximum(X - lim, 0) * fr_; Q = np.stack([sx * X * s.mm, s.Y(Pp), s.Z(Y)], -1)
            for tr_, gap in avoid:
                D = s.out(Q.reshape(-1, 3), gap + deep * -.0006, tr_).reshape(Q.shape) - Q; D *= np.minimum(1, .03 / np.linalg.norm(D, axis=-1, keepdims=True).clip(1e-6))
                for _ in range(12): D[1:-1] = (D[:-2] + 2 * D[1:-1] + D[2:]) / 4; D[:, 1:-1] = (D[:, :-2] + 2 * D[:, 1:-1] + D[:, 2:]) / 4
                Q = Q + D * 1.15
            for _ in range(3):      # a fold of the sleeve may not come through the gauze at the elbow
                D = s.out(Q.reshape(-1, 3), .0045, s.sleeve_tree).reshape(Q.shape) - Q; D *= np.minimum(1, .012 / np.linalg.norm(D, axis=-1, keepdims=True).clip(1e-6)); E_ = D.copy(); E_[1:-1] = (D[:-2] + 2 * D[1:-1] + D[2:]) / 4; E_[:, 1:-1] = (E_[:, :-2] + 2 * E_[:, 1:-1] + E_[:, 2:]) / 4; Q = Q + E_ * 1.2
            K = np.array([s.W[s.kd.find(x)[1]] for x in A]); K[:, [i for i, m_ in enumerate(s.names) if not m_.startswith(S_)]] = 0; K /= K.sum(1, keepdims=True).clip(1e-9); K = np.stack([np.convolve(np.pad(k_, 6, mode='edge'), np.ones(13) / 13, 'valid') for k_ in K.T], 1); low_ = .62 * ss(s.y(aj[None])[0] + 5, 440, Y); W = K[None] * (1 - low_[..., None]); W[..., s.names.index('Hips')] += low_
            ar = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q[-1], axis=0), axis=1))]; cloth.append((Q.reshape(-1, 3), grid(Q), np.stack(np.broadcast_arrays(ar[None] + n_ * .31, s.Z(Y)), -1).reshape(-1, 2))); ws.append(W.reshape(-1, len(s.names))); sh.append(np.broadcast_to(.30 * (1 - ss(0, .10, v)), Y.shape).ravel()); cr.append(np.broadcast_to(crest, Y.shape).ravel()); lu.append(np.broadcast_to(n_ + .02 + .96 * g, Y.shape).ravel()); lv.append(np.broadcast_to(v, Y.shape).ravel())
            i0 = int(nv * (.05 if n_ == 0 else .5)); lead = n_ == 0; path = np.concatenate([Q[i0:-1, 0], Q[-1]]) if lead else Q[-1]; wi = np.concatenate([W[i0:-1, 0], W[-1]]) if lead else W[-1]; edge.append(tube(path, np.interp(np.linspace(0, 1, len(path)), [0, .06, .85, 1], [.0016, .0033, .0033, .0020]), 6)); we.append(np.repeat(wi, 6, 0))
        V, F, U = join(cloth); s.add('veil_' + p, V, F, U, M['gauze'], np.concatenate(ws), 0, 1, dict(shade=np.concatenate(sh), crease=np.concatenate(cr), leaf_u=np.concatenate(lu), leaf_v=np.concatenate(lv))); V, F, U = join(edge); s.add('veil_edge_' + p, V, F, U, M['goldthread'], np.concatenate(we), 0)
def boot_emb(s, M):
    """silver stems up the front and the back of each boot, scrolls over the foot"""
    c = s.c; mm = s.mm; b = c['boot']; em = []; stem = [([(0, 453), (.3, 444), (-.2, 434), (.2, 420), (0, 400)], 1.0), ([(0, 449), (4, 446), (7.6, 441.5), (6.6, 438), (3, 438.4), (.6, 441)], .9), ([(0, 437), (3.6, 434), (7.4, 431), (9.4, 429)], .8), ([(0, 434), (2.6, 429), (3.4, 424), (2.2, 420)], .8), ([(0, 424), (4, 420), (7, 415), (5.6, 411), (3, 413)], .8), ([(1, 453), (5, 452), (9, 455)], .8)]
    foot = [([(.0, .50), (.3, .56), (1.6, .62), (3.6, .665), (5.4, .70)], 1.0), ([(.6, .57), (3.4, .57), (5.4, .60), (4.6, .635), (3.2, .625)], .9), ([(0, .60), (.5, .67), (.2, .74), (0, .78)], 1.0), ([(.2, .75), (2.6, .765), (5.2, .80), (6.8, .85), (6.2, .89), (5, .87)], 1.0), ([(5.4, .70), (6.6, .73), (6.2, .77), (4.8, .755)], .8), ([(0, .82), (1.4, .86), (0, .92)], 1.1)]; sc_ = c['shaftc']; a = b['turn'] * RAD; Lb = b['toe'] - b['heel']
    for p, sx in (('L', 1), ('R', -1)):
        tr = tree_of(s.parts['boot_' + p])
        def cast(o, d): h = [tr.ray_cast(Vector(x), Vector(y)) for x, y in zip(o, d)]; P = np.array([np.array(q[0]) if q[0] else (np.nan,) * 3 for q in h]); N = np.array([(lambda n, y: n if n @ y < 0 else -n)(np.array(q[1]), y) if q[0] else -y for q, y in zip(h, d)]); return P, N
        for g, fa in ((-1, 1), (1, -1)):
            def shaft_(x, y): C1 = pc(sc_, np.clip(y, sc_[0][0], sc_[-1][0])); an = x / 13.; cx, cy = sx * C1[:, 0] * mm, s.Y(C1[:, 1]); d = np.stack([np.sin(an) * sx, g * np.cos(an), 0 * an], -1); return cast(np.stack([cx, cy, s.Z(y)], -1) + d * .12, -d)
            em += strokes([(q, w * 1.5) for q, w in stem], shaft_, mm, .0010, .45, both=0)
        def foot_(x, u): u_ = .45 - .45 * 0; l = (u - .45) * Lb; X = b['c'] + (x - 1.6 * np.sin(np.pi * np.clip(u, 0, 1)) ** 2 + u) * math.cos(a) + l * math.sin(a); Yp = b['heel'] + .45 * Lb + l * math.cos(a) - x * math.sin(a) * .6; o = np.stack([sx * X * mm, s.Y(Yp), np.full(len(x), .13)], -1); return cast(o, np.tile([0, 0, -1.], (len(x), 1)))
        em += strokes([([(x * 3., u * 100) for x, u in q], w * 1.4) for q, w in foot], lambda x, u: foot_(x / 3., (.575 + (u / 100 - .5) * .84) if s.male else u / 100), mm, .0010, .5, both=0)
    cords(s, 'boot_emb', em, M['satin'])
def thread_(name, col):
    """fine gold silk rolled into the edge of the gauze: light goes round and through it"""
    k = Nodes(name); p = k.n('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = (*col, 1); p.inputs['Roughness'].default_value = .5; p.inputs['Specular IOR Level'].default_value = .35; p.inputs['Sheen Weight'].default_value = .3; tl = k.n('ShaderNodeBsdfTranslucent'); tl.inputs[0].default_value = (*col, 1); m = k.n('ShaderNodeMixShader'); m.inputs[0].default_value = .3; k.t.links.new(p.outputs[0], m.inputs[1]); k.t.links.new(tl.outputs[0], m.inputs[2]); k.t.links.new(m.outputs[0], k.n('ShaderNodeOutputMaterial').inputs[0]); return k.m
def gauze(name, col, alpha, line=.5):
    """thin silk gauze: half open weave, denser where it turns edge on"""
    k = Nodes(name); k.uv(); lw = k.n('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .35; f = 2 * math.pi / .0016; wv = k.M('MULTIPLY', k.M('SINE', k.M('MULTIPLY', k.u, f)), k.M('SINE', k.M('MULTIPLY', k.v, f))); soft = k.tex(60, 1.2, 1., 3); al = k.M('MINIMUM', k.M('ADD', k.M('ADD', alpha, k.M('MULTIPLY', lw.outputs['Facing'], .55)), k.M('ADD', k.M('MULTIPLY', wv, .05), k.M('ADD', k.M('MULTIPLY', k.M('SUBTRACT', soft, .5), line * .6), k.M('MULTIPLY', k.attr('crease'), .42)))), .97)
    g = k.mix(k.span(soft, .3, .7), tuple(x * .85 for x in col), tuple(min(1, x * 1.15) for x in col)); g = k.mix(k.M('MULTIPLY', k.attr('crease'), .8), g, tuple(min(.92, x * 1.45) for x in col)); g = k.mix(k.attr('shade'), g, (.35, .4, .37), 'MULTIPLY'); p = k.n('ShaderNodeBsdfPrincipled'); k.put(g, p.inputs['Base Color']); p.inputs['Roughness'].default_value = .55; p.inputs['Specular IOR Level'].default_value = .2; p.inputs['Sheen Weight'].default_value = .25; tl = k.n('ShaderNodeBsdfTranslucent'); k.put(g, tl.inputs[0]); m1 = k.n('ShaderNodeMixShader'); m1.inputs[0].default_value = .5; k.t.links.new(p.outputs[0], m1.inputs[1]); k.t.links.new(tl.outputs[0], m1.inputs[2]); tp = k.n('ShaderNodeBsdfTransparent'); m2 = k.n('ShaderNodeMixShader'); k.put(al, m2.inputs[0]); k.t.links.new(tp.outputs[0], m2.inputs[1]); k.t.links.new(m1.outputs[0], m2.inputs[2]); k.t.links.new(m2.outputs[0], k.n('ShaderNodeOutputMaterial').inputs[0]); return k.m
def jade_(name, dark, pale):
    k = Nodes(name); c = k.n('ShaderNodeNewGeometry'); ns = k.n('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 85.; ns.inputs['Detail'].default_value = 5; ns.inputs['Distortion'].default_value = 1.6; k.t.links.new(c.outputs['Position'], ns.inputs['Vector']); g = k.mix(k.span(ns.outputs[0], .34, .66, 0., 1., True), dark, pale); return k.done(k.worn(g, 1.2, .006, .35), None, Roughness=.16, Specular_IOR_Level=.6, Subsurface_Weight=.25, Subsurface_Scale=.004, Coat_Weight=.5)
def cloths(sex):
    m = sex == 'male'; k = lambda c, f: tuple(min(.85, x * f) for x in c); g = (.0425, .0505, .0415) if m else (.0535, .0580, .0515); li = k(g, 2.6); iv = (.60, .505, .425); sv = (.61, .545, .455)
    return dict(silk=silk('silk_pine', g, li, 1.), silkmid=silk('silk_pine_mid', k(g, 1.44 if m else 1.56), li, 1.), silkback=silk('silk_pine_back', k(g, 1.60 if m else 2.15), li, 1.5), silkplain=silk('silk_seam', k(g, .8), li, .0), band=silk('silk_band', k(g, .8), li, .5), cape=silk('silk_cape', k(g, .85), li, .8), bracer=silk('silk_bracer', k(g, .72), li, .5), sash=silk('silk_sash', k(g, .55), li, .5), ivory=linen('linen_ivory', k(iv, .97), .92, .0008, mottle=.12, ridge=.5), ivoryband=linen('linen_ivory_band', iv, .92, .0008, mottle=.10, ridge=.5, rows=(-.0125,)), dark=linen('linen_black', (.0150, .0140, .0128), .6, .0014, sheen=.04, mottle=1.1),
        trim=satin('piping', k(sv, 1.0)), satin=satin('satin_silver', sv), bright=satin('satin_bright', k(sv, 1.17 if m else 1.36)), goldthread=thread_('gold_thread', (.95, .84, .66)), thread=satin('tassel_silk', (.66, .575, .49)), leather=leather('boot_leather', (.0190, .0160, .0138)), sole=leather('boot_sole', (.0125, .0104, .0090), .6), welt=leather('welt_thread', (.06, .052, .044), .7), jade=jade_('jade_buckle', (.10, .25, .17) if m else (.19, .36, .28), (.27, .42, .30) if m else (.34, .50, .40)), jade2=jade_('jade_pendant', (.10, .26, .18) if m else (.15, .32, .25), (.26, .42, .31)), silver=metal('silver', (.66, .60, .52), .30), pearl=leather('pearl', (.60, .55, .48), .25), gauze=gauze('gauze', (.61, .635, .59) if m else (.78, .80, .77), .20 if m else .19, 1.0), gauze2=gauze('gauze_petticoat', (.27, .295, .255), .55))
def cover(s):
    """skin the clothes hide is masked, never deleted"""
    y = s.y(s.V); W = s.W; arm = sum(W[:, i] for i, n in enumerate(s.names) if 'Arm' in n or 'Hand' in n); J = s.f.J; t = np.full(len(y), 9.)
    for p, sx in (('Left', 1), ('Right', -1)): u = J[p + 'Hand'] - J[p + 'ForeArm']; m = s.V[:, 0] * sx > 0; t[m] = 1 + (s.V[m] - J[p + 'ForeArm']) @ u / (u @ u)
    nk = J['Neck'][1]; m = np.where(arm > .5, t < s.c['ivory'][1] - .05, (y > 122) | ((y > 103) & (s.V[:, 1] > nk + .02)) | ((y > 104) & (np.abs(s.V[:, 0]) > .085))); b = getattr(s.f, 'body', None)
    if b is None: return
    g = b.vertex_groups.new(name='under_clothes'); g.add(np.where(m)[0].tolist(), 1, 'REPLACE'); q = b.modifiers.new('hide under clothes', 'MASK'); q.vertex_group = g.name; q.invert_vertex_group = True
def belted(s):
    """belt and the robe's lower end turn with the hips, fading above into each piece's own weights"""
    top = s.c['belt'][0][0]; hip = s.names.index('Hips')
    for n, o in s.parts.items():
        if not n.startswith(('belt', 'coat_body', 'coat_band', 'coat_trim', 'coat_seams', 'shirt_', 'robe_', 'emb_robe')) or n == 'coat_trim_cuffs': continue
        V = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', V); y = s.y(V.reshape(-1, 3)); k = np.ones(len(y)) if n.startswith('belt') else ss(top - 34, top + 2, y); W = np.zeros((len(y), len(s.names))); ix = [s.names.index(g.name) for g in o.vertex_groups]
        for v in o.data.vertices:
            for g in v.groups: W[v.index, ix[g.group]] = g.weight
        W = W / W.sum(1, keepdims=True).clip(1e-6) * (1 - k[:, None]); W[:, hip] += k; weigh(s, o, W)
ORDER = (('coat', bodice), ('bracers', bracers), ('trousers', pants), ('skirt', skirts), ('peplum', peplum), ('cape', cape), ('belt', belt), ('boots', boots), ('bootemb', boot_emb), ('veil', veil))
def dress(f, only=None, rest=True):
    c = CUT_M[f.sex]; f.stand = p = Pose(f, c['pose']); V0, J0 = f.V, f.J; W = full(f); f.V = p.go(V0, W, f.wt[0]); f.J = p.J; s = Tailor(f); s.sex = f.sex; s.c = c; s.mm = c['mm'] / 1000; s.M = M = cloths(f.sex)
    for n, g in ORDER:
        t0 = time.time(); go_ = (only is None or n in only) and not (n == 'peplum' and s.male); go_ and g(s, M); go_ and print('  MADE', f.sex, n, round(time.time() - t0, 1), flush=True)
    follow(s); belted(s)
    if rest:
        for o in s.parts.values():
            n = len(o.data.vertices); w = np.zeros((n, len(s.names))); ix = [s.names.index(g.name) for g in o.vertex_groups]
            for v in o.data.vertices:
                for g in v.groups: w[v.index, ix[g.group]] = g.weight
            q = np.empty(n * 3); o.data.vertices.foreach_get('co', q); o.data.vertices.foreach_set('co', p.back(q.reshape(-1, 3), w, s.names).astype(np.float32).ravel()); o.data.update()
    cover(s)
    if rest: f.V, f.J = V0, J0
    return s
