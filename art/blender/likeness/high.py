"""The High stage. Him: ivory brocade collars under an open pine coat, two winged shoulder plates over a guard of scales, jade bracers, gold dragon buckle, two jade tablets, gold dragons on every panel, gauze from the hips.
Her: gold openwork shoulders, ivory feathers over long gauze leaves, jade lotus belt, a skirt that fades from pine to pale jade. Cut in the sheet's pose, carried back to the shared rest."""
from early import *
import early, mid
from mid import poly, grow, strokes, cords, solid, tree_of, sprig, scroll, vine, ang, lathe, tassel, ball, dragon, drawn, line, weigh, flat2, boot_emb, thread_, gauze, jade_
from cut_high import CUT_H
def bodice(s, M):
    """coat and sleeves are one settled cloth, cut apart: his open over two crossed ivory collars, hers crossed left over right with one ivory collar inside"""
    c, f = s.c, s.f; V, J = s.V, f.J; y = s.y(V); names = list(s.names); sl = np.array(c['sleeve'], float); arm = {}; wa = np.zeros(len(V)); wl, cf = c['waist'], c['cuff']; ylast = c['hole'][-1][0]
    for p in ('Left', 'Right'): k = [i for i, n in enumerate(names) if n.startswith(p) and n[len(p):].startswith(('Arm', 'ForeArm', 'Hand'))]; arm[p] = s.W[:, k].sum(1); wa += arm[p]
    hole = lambda yy: np.interp(yy, [q[0] for q in c['hole']], [q[1] for q in c['hole']]); on = np.where(y > ylast, ss(.4, .6, wa), ss(-.030, .008, np.abs(V[:, 0]) - np.abs(s.X(hole(y) + c['ax']))))
    for p in arm: arm[p] = arm[p] * on
    wa = wa * on; keep = (y > 76) & ((y < wl + 13) | (wa > .5)); th = np.arctan2(V[:, 0], -(V[:, 1] - s.section(c['torso'], y)[1])); T = ring(s, c['torso'], np.clip(y, 92, 210), th, 2.5); T[:, 2] = V[:, 2]; w = ss(102, 126, y)[:, None]; N = s.N; B = V + N * .007 + np.array([0, 0, 1.]) * ((.0185 if s.male else .0085) * ss(.15, .7, N[:, 2]) * ss(88, 96, y))[:, None]; B = B * (1 - w) + T * w; t_all = np.full(len(V), -1.); phi = np.zeros(len(V))
    for p in ('Left', 'Right'):
        a, b, h = J[p + 'Arm'], J[p + 'ForeArm'], J[p + 'Hand']; m = arm[p] > .02; Q = V[m]; u1, u2 = b - a, h - b; l1, l2 = np.linalg.norm(u1), np.linalg.norm(u2); u1 /= l1; u2 /= l2; t1 = (Q - a) @ u1 / l1; t2 = (Q - b) @ u2 / l2; t = np.where(t1 < 1, t1, 1 + np.maximum(t2, 0)); bl = ss(.9, 1.1, t)[:, None]; ax = np.where(t1[:, None] < 1, a + np.outer(t1 * l1, u1), b + np.outer(np.maximum(t2, 0) * l2, u2)) + core(s, p, t); u = u1 * (1 - bl) + u2 * bl; u /= np.linalg.norm(u, axis=1, keepdims=True); d = Q - ax; d -= u * (d * u).sum(1, keepdims=True); d /= np.linalg.norm(d, axis=1, keepdims=True).clip(1e-9)
        sx = 1 if p == 'Left' else -1; e1 = np.array([sx, 0, 0]) - u * (u[:, :1] * sx); e1 /= np.linalg.norm(e1, axis=1, keepdims=True); e2 = np.cross(u, e1) * sx; ph = np.arctan2((d * e2).sum(1), (d * e1).sum(1)); r = pc(sl, t)[:, 0] / 1000; el = np.exp(-((t - .98) / .24) ** 2); r += el * (.0022 * np.sin(t * 19 + 1.2 * np.sin(ph + .5) + .5 * np.sin(2 * ph + 2) + (0 if sx > 0 else 1.3)) + .001 * np.sin(t * 33 + 2.2 * np.sin(ph - 1)))
        A = ax + d * r[:, None]; k = ss(.25, .85, arm[p][m])[:, None]; B[m] = B[m] * (1 - k) + A * k; t_all[m] = np.where(arm[p][m] > .2, t, -1); phi[m] = ph
    use = keep & (t_all < cf + .10); F = s.F[use[s.F].all(1)]; u, F = np.unique(F, return_inverse=True); F = F.reshape(-1, 3); X = B[u]; yy = y[u]; w = 1 - ss(.35, .6, t_all[u]); X = relax(X, F, 40, .5, w); X = relax(X, F, 6)
    X0, F0, u0 = X, F, u; X, F, I_, B_ = even(X, F, .0065); mix = lambda v: (v[I_].T * B_.T).sum(-2).T if v.ndim == 1 else (v[I_] * B_[..., None]).sum(1); yy = mix(yy); W = mix(s.W[u0]); wa_ = mix(wa[u0]); t_ = t_all[u0]; t_ = np.where((t_[I_] < 0).any(1), t_[I_].max(1), mix(t_)); ph_ = phi[u0]; ph_ = np.arctan2(mix(np.sin(ph_)), mix(np.cos(ph_)))
    for _ in range(4): X = X + relax(s.out(X, .0085) - X, F, 6)
    X = s.out(X, .0075); arm_ = np.where(s.y(X) > ylast, (wa_ > .5) * 1., ss(-.010, .040, np.abs(X[:, 0]) - np.abs(s.X(hole(s.y(X)) + c['ax'])))); pin = np.full(len(X), .03); pin = np.maximum(pin, ss(wl - 5, wl + 1, yy) * (arm_ < .3)); pin = np.maximum(pin, ss(cf - .14, cf - .04, t_) * (arm_ > .9)); pin = np.maximum(pin, (1 - ss(96, 106, yy)) * (arm_ < .5))
    h0, h1, hp, tk = cf, 0., .3, 1.06; rimd = h0 + h1 * (1 - np.cos(ph_ - hp)) / 2 - t_; rimk = np.exp(-(rimd / .16) ** 2) * (arm_ > .9); pin = np.maximum(pin, .8 * rimk)
    t0 = BVHTree.FromPolygons([Vector(v) for v in X], F.tolist()); fr = X[:, 1] < s.Y(c['neck']); band_near = np.full(len(X), 9.)
    for q_ in (c['coat'], flip(s, c['coat'])): A_, _ = lay(s, q_, t0); near = np.sqrt(((X[:, None, ::2] - A_[None, ::6, ::2]) ** 2).sum(-1)).min(1); band_near = np.minimum(band_near, np.where(fr, near / (c['band'] * s.mm), 9.)); pin = np.maximum(pin, .85 * (1 - ss(1.0, 2.2, near / (c['band'] * s.mm))) * fr * (arm_ < .5))
    tor = 1 - arm_; R = X * [1, 1, 1.01]; R[:, :2] *= (1 + .034 * tor * ss(104, wl - 26, yy))[:, None]
    for p in ('Left', 'Right'): a, h = J[p + 'Arm'], J[p + 'Hand']; ua = h - a; Ln = np.linalg.norm(ua); ua /= Ln; q = (X - a) @ ua / Ln; dd = X - a - np.outer(q * Ln, ua); m = arm_ * (X[:, 0] * a[0] > 0); R += (np.outer(np.clip(q - .26, 0, .40) * Ln * .30, ua) + dd * .03 * (1 - ss(.6, .8, q))[:, None]) * m[:, None]
    Xd = X; X = drape(X, F, pin, [(s.V, s.F, .004)], rest=R, frames=34, bend=.35); D_ = X - Xd; D_ = D_ - .9 * relax(D_, F, 160); so = relax(D_, F, 22); low = ss(wl - 24, wl - 6, yy); fa = np.where(arm_ > .5, (.95 if s.male else .5) * ss(.35, .7, t_) * (1 - .8 * ss(1.35, 1.65, t_)), .10 + (.45 if s.male else .08) * low)[:, None]; fa = relax(np.repeat(fa, 3, 1), F, 30); X = Xd + so * (.30 + .70 * fa) + (D_ - so) * (.05 + .95 * fa); X = X + (.62 if s.male else .42) * long_folds(s, X, F, yy, arm_ * (1 - ss(1.3, 1.6, t_)), t_, ph_, wl) * ss(1.2, 3.4, band_near)[:, None]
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
    piece('coat_body', [lambda a: g(a, 'gf'), lambda a: g(a, 'gh') + .006, lowc], 0, M['silk'], cap, .0030); s.vest_tree = tree_of(s.parts['coat_body']); piece('coat_sleeves', [lambda a: -g(a, 'gh') + .006, lambda a: np.where(g(a, 't') > .5, g(a, 'gc'), .5)], 1, M['silk']); s.sleeve_tree = tree_of(s.parts['coat_sleeves'])
    near = lambda a: .013 - g(a, 'gf'); fronty = lambda a: g(a, 'cos') + .10; seen = lambda a: .026 - np.maximum(g(a, 'rt'), g(a, 'ru'))
    if s.male: piece('robe_under', [lambda a: g(a, 'ru'), near, fronty, lowc], 0, M['brocade'], sunk(-.0034), .0014, 12, True); piece('robe_front', [lambda a: g(a, 'rt'), near, fronty, lowc], 0, M['brocade'], sunk(-.0014), .0014, 12, True)
    piece('shirt_under', [lambda a: g(a, 'gu'), seen, fronty, lowc], 0, M['ivory'], sunk(-.0100), .0012, 26, True); piece('shirt_front', [lambda a: g(a, 'gt'), seen, fronty, lowc], 0, M['ivory'], sunk(-.0082), .0012, 26, True)
    edge_ = lambda Q, n_, v_, up: (lambda i: (lambda a_, z: Q[:, a_] * (1 - z) + Q[:, min(a_ + 1, Q.shape[1] - 1)] * z + n_[:, a_] * up)(int(i), i - int(i)))((v_ + 1) / 2 * (Q.shape[1] - 1))
    # his lapel: plain dark silk between two gold cords; hers is the wide embroidered collar below
    L = []; em = []
    if s.male:
        Q, n_ = strip(s, 'coat_band', three(0, 0, (PR, PL), (NR, NL), (SR, SL)), c['band'] * mm, .0050, .0030, M['band'], tree, .0085); L += [tube(edge_(Q, n_, v_, .0020), r_, 7) for v_, r_ in ((-.93, .0015), (.94, .0011))]
    pth = three(0, 0, (RR, RL), (MR, ML), (TR, TL)); q_ = np.arange(len(pth[0])) - (len(RR) - 1); ov = ss(-.10, .15, q_ / len(RR)); dn, up = ((-.0022, .0004) if s.male else (.0050, .0076)); Q, n_ = strip(s, 'robe_band', pth, c['rband'] * mm, dn * (1 - ov) + up * ov, .0026, M['brocadeband' if s.male else 'band2'], tree, .0046 if s.male else .0085, tuck=True, cut=slice(None) if s.male else slice(int(.36 * len(RR)), None)); m_ = len(Q) // 2; nr_ = len(Q) - len(RL)
    L += [tube(edge_(Q, n_, v_, .0015), r_, 7) for v_, r_ in (((-.95, .0009), (-.28, .0006), (.95, .0010)) if s.male else ((-.95, .0014), (.95, .0014), (.80, .0007)))]
    if not s.male: em += vine(Q, n_, (3, int(nr_ * .82)), .62, .040, .9, mm, scroll) + vine(Q[::-1], n_[::-1], (int(len(RL) * .10), int(len(RL) * .92)), .62, .040, .9, mm, scroll)
    V_, F_, U_ = join(L); s.add('coat_trim', V_, F_, U_, M['trim'], None, 0); (em and cords(s, 'emb_robe', em, M['satin']))
    pth = three(0, 0, (PU, PT), (NU, NT), (SU, ST)); q_ = np.arange(len(pth[0])) - (len(PU) - 1); ov = ss(-.10, .15, q_ / len(PU)); strip(s, 'shirt_band', pth, c['shband'] * mm, -.0082 * (1 - ov) - .0058 * ov, .0022, M['ivoryband'], tree, .0020, roll=.0014, tuck=False, cut=slice(20, -4))
    zz = np.linspace(s.Z(103), s.Z(wl - 1), 90); P_ = [s.vest_tree.ray_cast(Vector((0, .6, z_)), Vector((0, -1, 0)))[0] for z_ in zz]; V_, F_, U_ = tube(np.array([v for v in P_ if v is not None]), .0010, 6); s.add('coat_seams', V_, F_, U_, M['silkplain'], None, 0, 1)
    # gold cords: down the chest beside the lapel, round each armhole, up the sleeve
    tr = []; hit = lambda x, y, d=(0, 1, 0), t_=None: (t_ or s.vest_tree).ray_cast(Vector((x, -d[1], s.Z(y))), Vector(d))
    if 'seamline' in c:
        q = trace(c['seamline'], 14)
        for sx in (1, -1):
            for off_ in (0, 1.6): h_ = [hit(sx * (a_ - c['ax'] + off_) * mm, b_) for a_, b_ in q]; P_ = np.array([np.array(h[0]) + np.array([0, -.0012, 0]) for h in h_ if h[0]]); [(P_.__setitem__(slice(1, -1), (P_[:-2] + 2 * P_[1:-1] + P_[2:]) / 4)) for _ in range(6)]; tr.append(tube(P_, .0010 if off_ else .0014, 7))
    pv = s.parts['coat_sleeves'].data; q = np.empty(len(pv.vertices) * 3); pv.vertices.foreach_get('co', q); q = q.reshape(-1, 3); f_ = np.array([p_.vertices[:] for p_ in pv.polygons]); e_, n2 = np.unique(np.sort(np.concatenate([f_[:, [0, 1]], f_[:, [1, 2]], f_[:, [2, 0]]]), 1), axis=0, return_counts=True); rim = np.unique(e_[n2 == 1])
    for sx in (1, -1):
        r_ = q[rim]; r_ = r_[(r_[:, 0] * sx > 0) & (np.abs(np.abs(r_[:, 0]) - np.abs(s.X(hole(s.y(r_)) + c['ax']))) < .012) & (s.y(r_) < ylast + 14)]; m2 = r_.mean(0); an = np.arctan2(r_[:, 2] - m2[2], r_[:, 1] - m2[1]); g_ = np.linspace(-math.pi, math.pi, 73)[:-1]; w_ = np.exp(-((an[None] - g_[:, None] + math.pi) % (2 * math.pi) - math.pi) ** 2 / .004); P_ = (w_ @ r_) / w_.sum(1, keepdims=True).clip(1e-9); P_ = P_[w_.sum(1) > .5]
        for _ in range(3): P_ = (np.roll(P_, 1, 0) + 2 * P_ + np.roll(P_, -1, 0)) / 4
        P_ = resample(np.r_[P_, P_[:1]], .004); P_ = np.array([(lambda h: np.array(h[0]) + np.array(h[1]) * .0016)(tree.find_nearest(Vector(v))) for v in P_]); tr.append(tube(P_, .0015, 8))
    for p in ('Left', 'Right') if s.male else ():      # gold cords that run down the sleeve and turn back over the elbow
        for sg in (1, -1):
            for pts, w_ in (([(.62, 1.0), (.76, .86), (.90, .62), (1.02, .30), (1.12, .12)], .0011), ([(.80, .80), (.77, .52), (.83, .30), (.90, .34)], .0009), ([(.92, .60), (.98, .86), (1.08, 1.0), (1.18, .9)], .0009)): q_ = trace([(a_ * 100, b_ * 40) for a_, b_ in pts], 16); O_, N_, _ = armpt(s, p, q_[:, 0] / 100, sg * q_[:, 1] / 40, s.sleeve_tree); P_ = O_ + N_ * .0012; [P_.__setitem__(slice(1, -1), (P_[:-2] + 2 * P_[1:-1] + P_[2:]) / 4) for _ in range(5)]; tr.append(tube(P_, w_, 7))
    V_, F_, U_ = join(tr); s.add('coat_trim_seams', V_, F_, U_, M['trim'], None, 0)
def pick(i, j, T):
    na, nw = T.shape[:2]; i, j = np.clip(i, 0, na - 1.001), np.clip(j, 0, nw - 1.001); i0, j0 = i.astype(int), j.astype(int); x, y = (i - i0)[:, None], (j - j0)[:, None]; return (T[i0, j0] * (1 - x) + T[i0 + 1, j0] * x) * (1 - y) + (T[i0, j0 + 1] * (1 - x) + T[i0 + 1, j0 + 1] * x) * y
def mat_(o, k): return o
def sheet_of(s, out, inn, swell, keep, na=161, nw=41):
    """a stiff surface between two drawn edges (front x, y, profile x), swollen between them and kept clear of what lies under it"""
    n = len(out); u = np.linspace(0, n - 1, na); g = lambda T: (lambda q: np.c_[s.X(q[:, 0]), s.Y(q[:, 2]), s.Z(q[:, 1])])(pc(np.c_[np.arange(n), np.array(T, float)], u)); O, I = g(out), g(inn); w = np.linspace(0, 1, nw); Q = I[:, None] * (1 - w[None, :, None]) + O[:, None] * w[None, :, None]; G = grid(Q); T3 = np.concatenate([G[:, [0, 1, 2]], G[:, [0, 2, 3]]])
    def nrm(Q): n_ = vnorm(Q.reshape(-1, 3), T3).reshape(Q.shape); return n_ * (1 if n_[na // 2, nw // 2] @ np.array([-1, 0, .6]) > 0 else -1)
    N = nrm(Q); wd = np.linalg.norm(O - I, axis=1); Q = Q + N * (swell * np.minimum(wd, .09)[:, None] * np.sin(w * np.pi)[None])[..., None]
    for tr_, gap in keep:
        D = np.zeros(Q.shape[:2])
        for i in range(na):
            for j in range(nw):
                h = tr_.find_nearest(Vector(Q[i, j]), .06)
                if h[0] is None: continue
                n_ = np.array(h[1]); n_ = n_ if n_ @ N[i, j] > 0 else -n_; D[i, j] = max(0, gap - (Q[i, j] - np.array(h[0])) @ n_)
        D = np.minimum(D, .03)
        for _ in range(3): q = np.pad(D, 1, mode='edge'); D = np.max([q[1:-1, 1:-1], q[:-2, 1:-1], q[2:, 1:-1], q[1:-1, :-2], q[1:-1, 2:]], 0)
        for _ in range(30): q = np.pad(D, 1, mode='edge'); D = (q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:]) / 4
        Q = Q + N * D[..., None]
    return Q, nrm(Q), wd, w
def ride(s, V, p, lo=.10, hi=.29):
    """how the shoulder pieces move: one rule for plate, scales and thread, so nothing slides over anything"""
    far = np.clip((np.abs(V[:, 0]) - lo) / (hi - lo), 0, 1); S_ = 'Left' if p == 'L' else 'Right'; W = np.zeros((len(V), len(s.names))); W[:, s.names.index('Spine2')] = .75 - .60 * far; W[:, s.names.index(S_ + 'Shoulder')] = .25 + .15 * far; W[:, s.names.index(S_ + 'Arm')] = .45 * far; return W
def scale_(Lh, W_, n=13, m=9):
    """one overlapping scale, tip rounded to a soft point: along 0..1 (root to tip), across -1..1; returns (l, x, dome)"""
    a, b = np.meshgrid(np.linspace(0, 1, n), np.linspace(-1, 1, m), indexing='ij'); w = (1 - np.clip((a - .45) / .55, 0, 1) ** 2.1) ** .62; return a, b * w, (1 - b ** 2) * np.sin(np.pi * np.clip(a * .92 + .04, 0, 1)) ** .5, w
def armour(s, M):
    """two winged plates over each shoulder, a guard of scales under them"""
    c = s.c; mm = s.mm; keep = [(s.vest_tree, .0065), (s.sleeve_tree, .0060)]; tr, em, rims = {'L': [], 'R': []}, {'L': [], 'R': []}, {'L': [], 'R': []}
    gd = c['guard']; Qg, Ng, wg, w = sheet_of(s, gd['low'], gd['top'], .10, keep)
    for sx, p in ((-1, 'R'), (1, 'L')):
        m = np.array([-sx, 1, 1.]); K, KN = Qg * m, Ng * m; F = grid(K); F = F if sx < 0 else F[:, ::-1]; V = K.reshape(-1, 3); arc = np.r_[0, np.cumsum(np.linalg.norm(np.diff(K.mean(1), axis=0), axis=1))]; na, nw = K.shape[:2]
        s.add('plate_back_' + p, V - KN.reshape(-1, 3) * .001, F, np.stack(np.broadcast_arrays(arc[:, None], w[None] * wg[:, None]), -1).reshape(-1, 2), M['band'], ride(s, V, p), .0025, 1, dict(shade=np.full(len(V), .4)))
        ext = np.concatenate([K, K[:, -1:] + (K[:, -1:] - K[:, -4:-3]) * np.linspace(.5, 5, 8)[None, :, None]], 1); extN = np.concatenate([KN, np.repeat(KN[:, -1:], 8, 1)], 1); step = np.linalg.norm(K[:, -1] - K[:, -4], axis=1) / 3      # the lowest scales reach past the guard's edge
        SV, SG, RV = [], [], []; rows = 5
        for r in range(rows):
            nr = 7 + r; v0 = .02 + .86 * r / rows; 
            for q in range(nr):
                u = (q + .5 + .0 * (r % 2)) / nr; i0 = u * (na - 1); L_ = (.44 if r < rows - 1 else .47) * np.interp(i0, np.arange(na), wg); W_ = np.interp(i0, np.arange(na), np.gradient(arc)) * (na - 1) / nr * .66; a, b, dome, _ = scale_(1, 1); gi = np.gradient(arc).mean(); ii = i0 + b * W_ / gi + (u - .5) * 0; jj = v0 * (nw - 1) + a * L_ / np.interp(i0, np.arange(na), wg) * (nw - 1); jl = np.minimum(jj, nw - 1 + (jj - nw + 1) * 1.0); P = pick(ii.ravel(), jl.ravel(), ext).reshape(*a.shape, 3); N = pick(ii.ravel(), jl.ravel(), extN).reshape(*a.shape, 3); P = P + N * (.0016 + .0074 * a + .0056 * dome + .0022 * np.exp(-(b / .16) ** 2) * a + .0004 * (r % 2) + .0006 * (q % 2))[..., None]; P = np.where(np.linalg.norm(P - (P_ := s.out(P.reshape(-1, 3), .004, s.sleeve_tree).reshape(P.shape)), axis=-1, keepdims=True) < .02, P_, P); g_ = grid(P); g_ = g_ if sx < 0 else g_[:, ::-1]
                (SG if r >= rows - 2 else SV).append((P.reshape(-1, 3), g_, np.stack([b * W_, a * L_], -1).reshape(-1, 2), np.clip(1 - ss(.58, .97, a + .16 * (1 - np.abs(b)) ** 1.5) * (1 - .55 * ss(.55, .9, np.abs(b))) + .22 * np.sin(b * 11 + a * 2) * ss(.5, .8, a), 0, 1).ravel())); rim = np.concatenate([P[1:, 0], P[-1, 1:-1], P[:0:-1, -1]]); rims[p].append(tube(rim, .0031 if r < rows - 2 else .0034, 7)); pass
        for nm, L, mt in (('scales', SV, 'scale'), ('scales_low', SG, 'scalelow')): V, F, U = join([x[:3] for x in L]); s.add(f'plate_{nm}_{p}', V, F, U, M[mt], ride(s, V, p), .0012, 0, dict(shade=np.concatenate([x[3] for x in L])))
    under = None
    for k_, pl in reversed(list(enumerate(c['plate']))):
        gt = tree_of(s.parts['plate_scales_R']); Q, N, wd, w = sheet_of(s, pl['out'], pl['inn'], .07 if k_ == 0 else .05, keep + [(gt, .004)] + ([(under, .004)] if under else [])); na, nw = Q.shape[:2]
        for sx, p in ((-1, 'R'), (1, 'L')):
            m = np.array([-sx, 1, 1.]); K, KN = Q * m, N * m; F = grid(K); F = F if sx < 0 else F[:, ::-1]; V = K.reshape(-1, 3); arc = np.r_[0, np.cumsum(np.linalg.norm(np.diff(K.mean(1), axis=0), axis=1))]; o = s.add(f'plate_{k_}_{p}', V, F, np.stack(np.broadcast_arrays(arc[:, None], w[None] * wd[:, None]), -1).reshape(-1, 2), M['cape'], ride(s, V, p), .0045, 1, dict(shade=np.zeros(len(V))))
            i = np.linspace(0, na - 1, 260); wi = np.interp(i, np.arange(na), wd) / mm
            for d_, r_, out_ in ((.35, .0036, 1), (1.7, .0013, 1)) + (((.4, .0030, 0), (1.6, .0010, 0)) if k_ == 0 else ()): j = np.clip(d_ / wi, 0, .5); j = (1 - j if out_ else j) * (nw - 1); tr[p].append(tube(pick(i, j, K) + pick(i, j, KN) * .0032, r_ * np.interp(np.linspace(0, 1, 260), [0, .08, .92, 1], [.7, 1, 1, .7]), 9))
            if k_ == 0:
                for v0, v1, st, fl in ((.50, .90, .034, 1), (.10, .50, .034, -1)):
                    js = np.linspace(v0, v1, 9)[::fl] * (nw - 1); ii = np.linspace(8, na - 9, 200); em[p] += vine(np.stack([pick(ii, np.full(200, j), K) for j in js], 1), np.stack([pick(ii, np.full(200, j), KN) for j in js], 1), (1, 199), 1., st * .88, 1.45, mm, scroll)
            else: ii = np.linspace(10, na - 11, 160); js = np.linspace(.62, .90, 7) * (nw - 1); em[p] += vine(np.stack([pick(ii, np.full(160, j), K) for j in js], 1), np.stack([pick(ii, np.full(160, j), KN) for j in js], 1), (1, 159), .9, .030, 1., mm)
        if under is None: under = tree_of(s.parts[f'plate_{k_}_R'])
    ft = {p: tree_of(s.parts['plate_0_' + p]) for p in 'LR'}
    for p, sx in (('R', -1), ('L', 1)):      # a turned medallion where the plate closes over the chest, its knot, beads and tassel
        xm, ym = c['medal']; xm = -sx * 0 + (xm - c['ax']) * mm * (1 if sx < 0 else -1); h = ft[p].ray_cast(Vector((xm, -1, s.Z(ym))), Vector((0, 1, 0))); o = np.array(h[0] or s.vest_tree.ray_cast(Vector((xm, -1, s.Z(ym))), Vector((0, 1, 0)))[0]); t = np.linspace(0, 1, 90); L = [tube(o + np.stack([np.cos(t * 6.283) * .0145, 0 * t - .0045, np.sin(t * 6.283) * .0115], -1), .0024, 10)]; sp = np.linspace(.15, 1, 90); L.append(tube(o + np.stack([np.cos(sp * 13) * .0105 * sp * sx, 0 * sp - .0055 - .003 * (1 - sp), np.sin(sp * 13) * .0082 * sp], -1), .0016, 8)); L.append(ball(o + [0, -.006, 0], .0030))
        x, yk, yb, yt, th = c['clasp'][0 if sx < 0 else 1]; z = np.linspace(ym, yt, 50); X = (x - c['ax']) * mm; hh = [s.vest_tree.ray_cast(Vector((X, -1, s.Z(y_))), Vector((0, 1, 0))) for y_ in z]; Y = np.array([k[0].y if k[0] else np.nan for k in hh]); Y = np.where(np.isnan(Y), np.nanmin(Y), Y) - .006; Y = np.minimum(Y, np.interp(z, [ym, ym + 8], [o[1] - .003, 9]))
        for _ in range(8): Y[1:-1] = (Y[:-2] + 2 * Y[1:-1] + Y[2:]) / 4
        at = lambda dx, y, up=0: np.array([X + dx * mm, float(np.interp(y, z, Y)) - up, s.Z(y)]); fi = np.linspace(0, 2 * math.pi, 49); kr = 4.7
        for a_ in range(4): cx_, cy_ = .54 * kr * math.cos(a_ * math.pi / 2), .54 * kr * math.sin(a_ * math.pi / 2); L.append(tube(np.stack([at(cx_ + .52 * kr * math.cos(f), yk + cy_ + .52 * kr * math.sin(f), .0016 * (a_ % 2)) for f in fi]), .0019, 9))
        L.append(tube(np.stack([at(0, y) for y in np.linspace(ym + 2, yk - kr, 6)]), .0014, 8)); L.append(tube(np.stack([at(0, y) for y in np.linspace(yk + kr, yb, 12)]), .0009, 7)); L += [ball(at(0, y), r) for y, r in ((yk + kr + 1.2, .0028), (yk + kr + 3.2, .0036), (yb - 4.6, .0036), (yb - 2.6, .0026))]; cp = at(0, yb - 1.6); L.append(lathe(cp, [(0, .002), (.0014, .0060), (.004, .0078), (.0075, .0080), (.0105, .0060), (.0125, .0072), (.0145, .0066)], mm)); V, F, U = join(L); s.add('plate_clasp_' + p, V, F, U, M['gold'], solid(s, ('Spine2', .8), (('Left' if p == 'L' else 'Right') + 'Shoulder', .2))(len(V)), 0)
        V, F, U = ball(at(0, yk), .0040); s.add('plate_gem_' + p, V, F, U, M['jade2'], solid(s, ('Spine2', .8), (('Left' if p == 'L' else 'Right') + 'Shoulder', .2))(len(V)), 0, 1); tassel(s, 'tassel_' + p, cp - [0, 0, .013], (yt - yb + 1.6) * mm - .013, .0058, .0098, dict(thread=M[th]), 90, solid(s, ('Spine2', .8), (('Left' if p == 'L' else 'Right') + 'Shoulder', .2)))
        V, F, U = join(rims[p]); s.add('plate_rims_' + p, V, F, U, M['trim2'], ride(s, V, p), 0); V, F, U = join(tr[p]); s.add('plate_trim_' + p, V, F, U, M['gold'], ride(s, V, p), 0); V, F, U = join(em[p]); s.add('plate_emb_' + p, V, F, U, M['gold2'], ride(s, V, p), 0)
def bracers(s, M):
    """dark bracers with a flared rim over the elbow, two jades in gold frames, scrolls, an ivory edge at the wrist"""
    c = s.c; J = s.f.J; mm = s.mm; R = np.array(c['bracer'], float); t0, t1, ri = c['ivory']; REG.update(mid.REGM[s.sex]); em, tr = [], []
    for p in ('Left', 'Right'):
        b, h = J[p + 'ForeArm'], J[p + 'Hand']; u = h - b; L = np.linalg.norm(u); u /= L; sx = 1 if p == 'Left' else -1; e1 = np.array([sx, 0, 0]) - u * u[0] * sx; e1 /= np.linalg.norm(e1); e2 = np.cross(u, e1) * sx; th = np.linspace(0, 2 * math.pi, 145)[:-1]; tm, tv = c['rim']; ts = tm - tv * np.cos(th)      # the rim stands higher on the outer side
        t = ts[None] + (t1 - ts[None]) * np.linspace(0, 1, 90)[:, None]; r = np.interp(t, R[:, 0], R[:, 1]) / 1000; base = b + core(s, p, t.ravel()).reshape(*t.shape, 3) + (t - 1)[..., None] * L * u; Q = base + (np.cos(th) * r * .97)[..., None] * e1 + (np.sin(th) * r * 1.03)[..., None] * e2
        def clear(Q, base, gap, tree=None):
            O = np.linalg.norm(s.out(Q.reshape(-1, 3), gap, tree).reshape(Q.shape) - Q, axis=-1); O = np.minimum(O, .016)
            for _ in range(10): O[1:-1] = (O[:-2] + 2 * O[1:-1] + O[2:]) / 4; O = (np.roll(O, 1, 1) + 2 * O + np.roll(O, -1, 1)) / 4
            return Q + O[..., None] * 1.1 * (Q - base) / np.linalg.norm(Q - base, axis=-1, keepdims=True)
        Q = clear(Q, base, .0035); Fg = grid(Q, True); Fg = Fg if sx < 0 else Fg[:, ::-1]; s.add('bracer_' + p[0], Q.reshape(-1, 3), Fg, np.stack(np.broadcast_arrays(th[None] * .036, (t - 1) * L), -1).reshape(-1, 2), M['bracer'], None, .0030, 1, dict(shade=np.zeros(Q.size // 3)), period=np.full(Q.size // 3, 2 * math.pi * .036)); bt = BVHTree.FromPolygons([Vector(v) for v in Q.reshape(-1, 3)], Fg.tolist()); N = vnorm(Q.reshape(-1, 3), np.concatenate([Fg[:, [0, 1, 2]], Fg[:, [0, 2, 3]]])).reshape(Q.shape); N = N * np.sign((N * (Q - base)).sum(-1).mean()); wrap = lambda A: np.concatenate([A, A[:, :1]], 1); Qw, Nw = wrap(Q), wrap(N)
        ring_ = lambda i, up: Qw[i] + Nw[i] * up; tr += [tube(ring_(0, .0010), .0034, 9), tube(ring_(6, .0018), .0012, 7), tube(ring_(72, .0016), .0012, 7), tube(ring_(80, .0018), .0020, 8)]
        v = np.linspace(-1, 1, 12); tc = np.linspace(t0, t1 + .012, 12); bc = (b + core(s, p, tc) + np.outer((tc - 1) * L, u))[:, None]; rc = (ri / 1000 + .0012 * np.sqrt(np.clip(1 - v ** 4, 0, 1)))[:, None]; C = clear(bc + (np.cos(th)[None] * rc * .97)[..., None] * e1 + (np.sin(th)[None] * rc * 1.03)[..., None] * e2, bc, .0045); s.add('cuff_' + p[0], C.reshape(-1, 3), Fg[:11 * 144], np.stack(np.broadcast_arrays(th[None] * .032, ((tc - 1) * L)[:, None]), -1).reshape(-1, 2), M['ivory'], None, .0016, 1, dict(shade=np.zeros(12 * 144)), period=np.full(12 * 144, 2 * math.pi * .032)); tr.append(tube(wrap(C)[-2] + Nw[-1] * .0012, .0013, 7))
        fr, jw = [], []; tt = lambda y_: y_ * mm / L
        def face(t_, ph): O_, N_, _ = armpt(s, p, np.asarray(t_, float), np.asarray(ph, float), bt, .09); return O_, N_
        for tj, pj, ax_, ay_ in c['jades']:
            O_, N_ = face([tj], [pj]); o, n = O_[0], N_[0]; d1 = u - n * (u @ n); d1 /= np.linalg.norm(d1); d2 = np.cross(n, d1); a_ = np.linspace(0, 2 * math.pi, 73); lift = .0025; rad = .036; k = np.linspace(0, 1, 16); f_ = lambda kx, up: np.stack([o + d2 * (math.cos(q) * ax_ * mm * kx) + d1 * (math.sin(q) * ay_ * mm * kx) - n * ((math.cos(q) * ax_ * mm * kx) ** 2 / (2 * rad) * .8) + n * up for q in a_])
            G_ = np.stack([f_(kk, lift + .0085 * math.sqrt(max(0, 1 - kk ** 2.4))) for kk in k])[:, :-1]; jw.append((G_.reshape(-1, 3), grid(G_, True), np.stack([G_[..., 1], G_[..., 2]], -1).reshape(-1, 2))); fr += [tube(f_(1.06, .0035), .0030, 10), tube(f_(1.30, .0022), .0013, 8)]
            for q in range(10): a0 = q * 2 * math.pi / 10; z = np.linspace(0, 1, 14); fr.append(tube(np.stack([o + d2 * (math.cos(a0 + .5 * w_ - .25) * ax_ * mm * (1.14 + .34 * math.sin(math.pi * w_))) + d1 * (math.sin(a0 + .5 * w_ - .25) * ay_ * mm * (1.14 + .34 * math.sin(math.pi * w_))) - n * ((math.cos(a0) * ax_ * mm * 1.3) ** 2 / (2 * rad) * .8) + n * .0032 for w_ in z]), .0014, 7))
        pl = lambda t_, ph: face(t_, ph)
        if not s.male:      # a running scroll of leaves and curls from the wrist halfway up the forearm
            for o_ in (-2.09, 0., 2.09):
                for pts, w_ in (([(1.875, -.75), (1.82, -.30), (1.75, .10), (1.66, .10), (1.585, -.25), (1.55, .20), (1.59, .52), (1.64, .40), (1.625, .16)], 1.9), ([(1.82, -.30), (1.76, -.62), (1.69, -.52), (1.70, -.24), (1.735, -.30)], 1.5), ([(1.75, .10), (1.79, .52), (1.73, .82), (1.67, .62), (1.70, .44)], 1.5), ([(1.875, .55), (1.83, .82), (1.77, 1.02), (1.70, .98)], 1.4), ([(1.66, .10), (1.61, -.05), (1.53, -.45), (1.49, -.78)], 1.3), ([(1.585, -.25), (1.52, -.10), (1.46, .02)], 1.2), ([(1.875, -.05), (1.84, .22), (1.86, .46)], 1.2)):
                    q = trace([(a * 100, b_ * 30) for a, b_ in pts], 14); O_, N_ = pl(q[:, 0] / 100, .20 + o_ + q[:, 1] / 30); em.append(cord(O_, N_, w_ * mm / 2, .0016, .7))
        for sgn in (1, -1) if s.male else ():      # gold leaves that run from the rim round the jades to the wrist
            for pts, w_ in (([(1.23, .25), (1.33, .75), (1.47, 1.02), (1.62, .90), (1.74, .55), (1.88, .62)], 2.6), ([(1.25, 1.2), (1.38, 1.62), (1.55, 1.50), (1.70, 1.05), (1.86, 1.2)], 2.2), ([(1.36, .88), (1.30, 1.15), (1.36, 1.42), (1.44, 1.28), (1.40, 1.12)], 1.7), ([(1.58, 1.0), (1.63, 1.40), (1.72, 1.52), (1.76, 1.28), (1.70, 1.16)], 1.7), ([(1.30, 2.0), (1.45, 2.3), (1.62, 2.1), (1.80, 2.3)], 1.6), ([(1.52, 1.5), (1.58, 1.9), (1.68, 1.86), (1.66, 1.64)], 1.5), ([(1.27, .62), (1.31, .92), (1.38, .78), (1.34, .56)], 1.3), ([(1.42, 1.62), (1.36, 1.86), (1.43, 2.06), (1.50, 1.9)], 1.3), ([(1.70, 1.9), (1.76, 2.2), (1.84, 2.0), (1.80, 1.78)], 1.3), ([(1.78, .85), (1.83, 1.08), (1.88, .92)], 1.2), ([(1.48, .30), (1.53, .62), (1.60, .50)], 1.2)):
                q = trace([(a * 100, b_ * 30) for a, b_ in pts], 14); O_, N_ = pl(q[:, 0] / 100, .44 + sgn * q[:, 1] / 30); em.append(cord(O_, N_, w_ * mm / 2, .0016, .7))
        if not fr: continue
        V, F, U = join(fr); s.add('bracer_frame_' + p[0], V, F, U, M['gold'], None, 0); V, F, U = join(jw); s.add('bracer_jade_' + p[0], V, F, U, M['jadepale'], None, 0, 1)
    V, F, U = join(tr); s.add('bracer_trim', V, F, U, M['gold'], None, 0); cords(s, 'bracer_emb', em, M['midgold'] if s.male else M['hemgold'])
def hang(s, names, X0, gap=.008, half=4):
    """depth of a thing that hangs in front of the skirt at one place"""
    T = [tree_of(s.parts[n]) for n in names if n in s.parts]
    def f(y): ds = [h[0].y for t in T for d in np.linspace(-half, half, 5) * s.mm for h in [t.ray_cast(Vector((X0 + d, -1, s.Z(y))), Vector((0, 1, 0)))] if h[0]]; return min(ds) - gap if ds else np.nan
    return f
def trunk(s):
    # the arm hangs beside her waist: the belt must follow the trunk, never the nearest forearm
    armb = sum(s.W[:, i] for i, n in enumerate(s.names) if 'Arm' in n or 'Hand' in n or 'Shoulder' in n); ok = np.where(armb < .02)[0]; kt = KDTree(len(ok)); [kt.insert(s.V[i], int(i)) for i in ok]; kt.balance()
    for n_ in ('belt', 'belt_trim', 'belt_emb'):
        if n_ in s.parts: P_ = np.empty(len(s.parts[n_].data.vertices) * 3); s.parts[n_].data.vertices.foreach_get('co', P_); weigh(s, s.parts[n_], np.array([s.W[kt.find(x)[1]] for x in P_.reshape(-1, 3)]))
def belt(s, M):
    """three bands with gold piping between; on it the pierced gold buckle round a jade"""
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
    if not s.male: lotus_belt(s, M, t, hip); return trunk(s)
    q = c['buckle']; cx, cy = q['c']; ax_, ay = q['at']; kx = 1.14 * q['k'][0] if np.ndim(q['k']) else q['k']; ky = q['k'][1]; rj = np.array(q['jade'], float) * [1.10, .95]; base = t.ray_cast(Vector((s.X(ax_), -1, s.Z(ay))), Vector((0, 1, 0)))[0]; o = np.array(base); tk_ = [t] + [tree_of(s.parts[n_]) for n_ in ('skirt_mid', 'skirt_front_L', 'skirt_front_R', 'skirt_pep0_L', 'skirt_pep0_R', 'skirt_pep1_L', 'skirt_pep1_R', 'coat_trim', 'belt_trim') if n_ in s.parts]; gx = np.linspace(-.13, .13, 53); zs_ = np.linspace(ay - 9, ay + 13, 12); by = np.array([min([h[0].y for tt in tk_ for z_ in zs_ for h in [tt.ray_cast(Vector((o[0] + x_, -1, s.Z(z_))), Vector((0, 1, 0)))] if h[0]] or [o[1]]) for x_ in gx]); by = np.minimum(by, np.interp(gx, gx, np.convolve(np.pad(by, 6, mode='edge'), np.ones(13) / 13, 'valid'))); k_ = np.polyfit(gx, by, 4); by2 = np.polyval(k_, gx); by2 -= max(0, (by2 - by)[np.abs(gx) < .09].max()); o[1] = np.interp(0, gx, by2); bend = lambda x: np.interp(x, gx, by2) - o[1]
    def spot(x, y, up): x_ = x / kx * mm; return np.stack(np.broadcast_arrays(o[0] + x_, o[1] - up + bend(x_), s.Z(ay + (y - cy) / ky)), -1)
    sil = []; G_ = np.random.default_rng(4)
    for i, (p, w) in enumerate(q['lines']):
        for g in (1, -1):
            if g < 0 and max(abs(a) for a, _ in p) == 0: continue
            z = trace(p, 18); u = np.linspace(0, 1, len(z)); lift = .0030 + .0016 * (i % 3) + .0012 * np.sin(u * 3.1 + i); P = spot(g * z[:, 0], z[:, 1], lift); N = np.tile([0, -1., 0], (len(P), 1)); wd = w / kx * mm / 2 * 3.7; W_ = wd * (.62 + .38 * np.sin(np.pi * np.clip(u * 1.1, 0, 1)) ** .6); sil.append(tube(P, W_, 10))
            for e_ in (0, -1): sil.append(ball(P[e_], W_[e_] * 1.25))
            sil.append(tube(P + N * (W_ * .92)[:, None], W_ * .26, 7))      # a crest along every scroll
    fi = np.linspace(0, 2 * math.pi, 145)
    for k_, r_, up in ((1.10, .0026, .0056), (1.24, .0014, .0042)): sil.append(tube(spot(np.cos(fi) * rj[0] * k_, cy + np.sin(fi) * rj[1] * k_, up), r_, 10))
    a = fi[:-1]; k = np.linspace(0, 1, 30); pl = spot(np.cos(a)[None] * rj[0] * 1.15 * k[:, None], cy + np.sin(a)[None] * rj[1] * 1.15 * k[:, None], .0026); sil.append((pl.reshape(-1, 3), grid(pl, True), np.zeros((pl.size // 3, 3)) + [0, 0, 1.]))
    V, F, U = join(sil); s.add('buckle', V, F, U, M['gold'], hip(len(V)), 0); dm = q['deep']; J_ = spot(np.cos(a)[None] * rj[0] * 1.05 * k[:, None], cy + np.sin(a)[None] * rj[1] * 1.05 * k[:, None], .0030 + (dm - .0030) * np.sqrt(np.clip(1 - k ** 2.3, 0, 1))[:, None]); s.add('buckle_jade', J_.reshape(-1, 3), grid(J_, True)[:, ::-1], np.stack([J_[..., 0], J_[..., 2]], -1).reshape(-1, 2), M['jade'], hip(J_.size // 3), 0, 1, dict(shade=np.zeros(J_.size // 3)))
    trunk(s)
def beside(L, d, a=0., b=1.):
    """a second line running alongside each stroke, d px to its side, over a part of its length"""
    o = []
    for p, w in L:
        q = trace(p, 12); n = len(q); q = q[int(a * (n - 1)):int(b * (n - 1)) + 1]; g = np.gradient(q, axis=0); g /= np.linalg.norm(g, axis=1, keepdims=True).clip(1e-6); f = np.sin(np.pi * np.linspace(.12, .88, len(q)))[:, None]; q = q + np.c_[-g[:, 1], g[:, 0]] * d * f; o.append(([tuple(x) for x in q[::4]], w))
    return o
def uv3(a, b): a, b = np.broadcast_arrays(a, b); return np.stack([a, b, np.ones(a.shape)], -1).reshape(-1, 3)
def px(s, r, back=False):
    """sheet px of the front or back view on a panel that may run right round the side"""
    c = s.c; n, m = r.P.shape[:2]; xb, sb = c['sheet']['back']; dy = sb - c['sole'] if back else 0.; X = xb - r.P[:, :, 0] / s.mm if back else r.P[:, :, 0] / s.mm + c['ax']; D = r.P[:, :, 1] * (1 if back else -1); rows = []
    for i in range(n):
        k = np.abs(r.P[i, :, 0]).argmax(); a = np.arange(m)[:k + 1], np.arange(m)[k:]; j = max(a, key=lambda q: D[i, q].mean() if len(q) > 2 else -9); o = np.argsort(X[i, j]); rows.append((X[i, j][o], r.q[j][o]))
    def place(x, y):
        x, y = np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(y, float)) - dy; q = np.full(len(x), rows[n // 2][1].mean()); v = q * 0
        for _ in range(4):
            v = np.clip((y - r.top) / (np.interp(q, r.q, r.hh) - r.top), 0, .993); i = np.clip((v * (n - 1)).astype(int), 0, n - 1); q = np.array([np.interp(x[j], *rows[i[j]]) for j in range(len(x))])
        return on(r, q, v)
    return place
def sheer(s, names, y0, y1, back=1.):
    """where the silk thins to gauze on its way to the hem; the cloth itself becomes a single fine layer"""
    for n in names:
        o = s.parts[n]; me = o.data; q = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', q); a = me.attributes.get('sheer') or me.attributes.new('sheer', 'FLOAT', 'POINT'); a.data.foreach_set('value', (ss(y0, y1, s.y(q.reshape(-1, 3))) * (1 + (back - 1) * ss(-.03, .10, q[1::3]))).astype(np.float32)); o.modifiers['thickness'].thickness = .0009
def fadev(s, names, y0, y1, front=None):
    """how far down the dye each point lies, for the cloths that fade"""
    for n in names:
        me = s.parts[n].data; q = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', q); a = me.attributes.get('leaf_v') or me.attributes.new('leaf_v', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.clip((s.y(q.reshape(-1, 3)) - y0) / ((y1 if front is None else front + (y1 - front) * ss(-.03, .10, q[1::3])) - y0), 0, 1).astype(np.float32))
def gem(at, pts, dome, back=0., n=26, close=True):
    """a cut stone or a jade plate inside a drawn outline: at(x, y, up) puts sheet px in front of the cloth"""
    p = np.array(pts + pts[:1], float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; u = np.linspace(0, d[-1], 121)[:-1]; E = np.c_[np.interp(u, d, p[:, 0]), np.interp(u, d, p[:, 1])]; c = p[:-1].mean(0); k = np.linspace(0, 1, n); Q = np.stack([np.stack([at(*(c + (e - c) * kk), back + dome * (1 - kk ** 2.2) ** .6) for e in E]) for kk in k]); return (Q.reshape(-1, 3), grid(Q, True), uv3(Q[..., 0], Q[..., 2])), np.stack([at(*e, back + .0006) for e in np.r_[E, E[:1]]])
def inside(s, n, top, gap=.0045, most=.030):
    """an under layer never comes through the cloth worn over it: points that do are moved back in, the moved area eased so no step shows"""
    o = s.parts[n]; t = tree_of(s.parts[top]); q = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', q); V = q.reshape(-1, 3).copy(); D = np.zeros(len(V)); N = V - [0, .03, 0]; N[:, 2] = 0; N /= np.linalg.norm(N, axis=1, keepdims=True).clip(1e-9)
    for i, v in enumerate(V):
        n_ = Vector(N[i]); h = t.ray_cast(Vector(v) - n_ * most, n_, most * 2)
        if h[0] is not None: D[i] = min(most, max(0., gap + (Vector(v) - h[0]).dot(n_)))
    F = np.array([(f[0], f[k], f[k + 1]) for f in (p.vertices[:] for p in o.data.polygons) for k in range(1, len(f) - 1)]); e = D[:, None]
    for _ in range(12): e = np.maximum(relax(e, F, 1), D[:, None])
    o.data.vertices.foreach_set('co', (V - N * e).astype(np.float32).ravel()); o.data.update(); print('  INSIDE', n, 'under', top, 'moved', int((D > 0).sum()), 'of', len(V), 'most mm', round(float(D.max()) * 1000, 1), flush=True)
def her_skirts(s, M):
    from high_emb import CRANE
    c = s.c; mm = s.mm; s.laid = []; S = c['skirt']; low = c['low']; top = S[0][0]; xb, sb = c['sheet']['back']; dy = sb - c['sole']; beat = lambda q, k, ph: np.tanh(1.8 * np.sin(q * 2 * math.pi * k + .7 * np.sin(q * 23 + ph))); soft = lambda k, a, ph, lo=1., out_=0.: (lambda q, v: ss(.05, .80, v) * a * (np.where(beat(q, k, ph) > 0, 1., lo) * beat(q, k, ph) + out_ * ss(.7, 1, v) * np.sin(q * 2 * math.pi * k * 1.9 + 3 * q))); hem_ = lambda T, k, ph, a: (lambda d, y: [(x_, y_) for x_, y_ in zip(np.linspace(d[0], d[-1], 420), np.interp(np.linspace(d[0], d[-1], 420), d, y) + a * beat(np.linspace(0, 1, 420), k, ph) + .5 * a * np.sin(np.linspace(0, 1, 420) * 2 * math.pi * k * .37 + ph))])(*np.array(sorted(T), float).T); E_ = lambda tab, T: [(y, ang(s, tab, y, x - c['ax'])[0]) for y, x in T]; B_ = lambda tab, T: [(y - dy, 180 - ang(s, tab, y - dy, xb - x)[0]) for y, x in T]; d1, rt = c['trim']; rt *= mm; tr, thin, gold, iv = [], [], [], []
    pt = c['petti']; panel(s, 'petti', low, flat2(-180), flat2(180), hem_([(a, y - 5 * float(ss(90, 180, a))) for a, y in pt] + [(-a, y - 5 * float(ss(90, 180, a))) for a, y in pt[1:]], 17, 0, 1.9), -.0250, 51, M['chiffon'], amp=.0016, wave=soft(17, .0095, 0, .7), sim=False); q = c['main']; a = E_(low, q['a']); b = [(y, 360 + x) for y, x in E_(low, q['b'])]; hm = sorted([(max(x, a[-1][1]), y) for x, y in q['hem']] + [(min(360 - x, b[-1][1]), y) for x, y in q['hem'][:-1]]); s.laid = []; r = panel(s, 'main', low, a, b, hem_(hm, 15, 2, 3.2), -.0050, 52, M['silkmain'], amp=.0022, wave=soft(15, .0120, 2, .6, .22), sim=False); inside(s, 'skirt_petti', 'skirt_main'); thin.append((border(s, r, 'ab', .3, .5, top + 3), .0009))
    for q in c['strips']: s.laid = []; a, b = E_(low, q['a']), E_(low, q['b']); r = panel(s, 'strip' + ('R' if q['a'][0][1] < c['ax'] else 'L'), low, a, b, [(a[-1][1], q['hem'][0]), (b[-1][1], q['hem'][1])], .0010, 53, M['ribbon'], n=3, amp=.0005, gather=.0005, sim=False); thin.append((border(s, r, 'ab', .35, .5, top + 3), .0008)); q0, q1 = on(r, np.linspace(.08, .92, 9), np.full(9, .955)), on(r, np.linspace(.08, .92, 9), np.full(9, .90)); thin += [((q0[0], q0[1]), .0012), ((q1[0], q1[1]), .0008)]
    s.fronts = {}
    for p, sx in (('R', -1), ('L', 1)):
        s.laid = []; q = c['over'][p]; fe = E_(S, q['front']); be = [(y, sx * a) for y, a in [(y - dy, 180 - abs(ang(s, S, y - dy, xb - x)[0])) for y, x in q['back']]]; hm = [(ang(s, S, y, x - c['ax'])[0], y) for x, y in q['hemf']] + [(sx * 90, c['over']['side']), (sx * 112, c['over']['side'] + 1)] + [(sx * (180 - abs(ang(s, S, y - dy, xb - x)[0])), y - dy) for x, y in q['hemb']]; r = panel(s, 'over_' + p, S, be if sx < 0 else fe, fe if sx < 0 else be, hem_(hm, 5.2, .6, 1.4), .0085, 56 + sx, M['silkover'], n=9, amp=.0070, gather=.0050, sim=False, wave=lambda q, v: ss(.04, .6, v) * (lambda z_: .0125 * z_ * np.where(z_ > 0, 1., .55))(np.tanh(1.6 * np.sin(2 * math.pi * 5.2 * q + .6 + .7 * v + .8 * np.sin(4 * q)))) + .0045 * ss(.60, 1, v) * np.sin(2 * math.pi * 8.3 * q + 2 * v)); s.fronts[p] = r; tr += [(border(s, r, 'ab', .5, .8, top + 3), 1.), (border(s, r, 'ab', 1.9, 2.4, 300), .5)]; pf, pb = px(s, r), px(s, r, True); st = lambda L, pl, k, lift=.0010, tall=.6: [(*x[:3], np.zeros(len(x[0]))) for x in strokes([(p_, w_ * k) for p_, w_ in L], pl, mm, lift, tall)]
        if p == 'R': T = CRANE['R']; iv += dragon(s, dict(body=T['body'], curls=[], scale=2.2, plain=1), pf) + st(T['ivory'], pf, 1.65); gold += st(T['gold'], pf, 1.1, .0022) + st([x for x in beside(T['ivory'][1:8], 1.30, .08, .98)], pf, .52, .0026) + st([x for x in beside(T['ivory'][1:8], -1.30, .30, .98)], pf, .40, .0026) + st(T['ivory'][1:8], pf, .16, .0034) + st([([(228 - 3.2 * i_ + 1.5, 293 + 2.1 * i_), (226.5 - 3.2 * i_, 297.5 + 2.1 * i_), (223.5 - 3.2 * i_, 299.5 + 2.1 * i_)], .5) for i_ in range(6)], pf, 1., .0040)
        for L, pl in ((CRANE['cloud' + p], pf), (CRANE['back' + p], pb)): iv += st(L, pl, 1.12, .0006, .34); gold += st(beside(L, 1.7), pl, .66, .0018, .7) + st(beside(L, -1.7), pl, .66, .0018, .7) + st(beside(L, .4, .12, .9), pl, .26, .0030) + st(beside(L, 3.7, .2, .82), pl, .42, .0014)
        # a teal ribbon and two gold cords swept from the belt over the hip
        R_ = lambda x: c['ax'] + 1.4 + (c['ax'] + 1.4 - x) if sx > 0 else x; iv_ = [([(R_(x), y) for x, y in ((239, 182.6), (231, 188), (221, 198), (211, 212))], 5.2), ([(R_(x), y) for x, y in ((236, 182.6), (226, 186), (216, 194), (208, 205))], 3.2)]; V, F, U = join(laid_sash(s, iv_, pf, tree_of(s.parts['skirt_over_' + p]))); s.add('skirt_ribbon_' + p, V, F, U, M['teal_silk'], None, 0)
        for o_ in (0, 1.9): t_ = trace([(R_(x) + sx * o_ * .3, y + o_) for x, y in ((245, 185), (242.6, 200), (236, 215), (224, 228), (205, 238))], 14); P, N = pf(t_[:, 0], t_[:, 1]); tr.append(((P + N * .0024, N), 1.15))
    # the back: ivory swags, a gold knot with its drop, the long ribbon
    V, F, U = join([tube(P + N * .0014, rt * r_, 8) for (P, N), r_ in tr]); s.add('skirt_trim', V, F, U, M['hemgold'], None, 0); V, F, U = join([tube(P + N * .0008, r_, 6) for (P, N), r_ in thin]); s.add('skirt_hems', V, F, U, M['paleedge'], None, 0); sew(s, 'skirt_emb', gold, M['satin']); sew(s, 'skirt_emb_cloud', iv, M['cloudpale']); fadev(s, ['skirt_main'], 185, 436, 478); fadev(s, ['skirt_over_R', 'skirt_over_L'], 185, 402); sheer(s, ['skirt_main'], 380, 446, .45); sheer(s, ['skirt_over_R', 'skirt_over_L'], 330, 402); fadev(s, ['skirt_petti'], 185, 445)
def fall(s, names, X0, y0, y1, gap, back=False):
    """a smooth line in front of (or behind) the cloth from y0 to y1; gives at(dx px, y, up)"""
    T = [tree_of(s.parts[n]) for n in names if n in s.parts]; g = -1 if back else 1; z = np.linspace(y0, y1, 50); d = np.array([min([g * h[0].y for t in T for q in (-4, 0, 4) for h in [t.ray_cast(Vector((X0 + q * s.mm, -g, s.Z(y))), Vector((0, g, 0)))] if h[0]] or [np.nan]) for y in z]); d = np.where(np.isnan(d), np.nanmin(d), d); d = np.minimum.accumulate(d) - gap
    for _ in range(8): d[1:-1] = (d[:-2] + 2 * d[1:-1] + d[2:]) / 4
    return lambda dx, y, up=0.: np.array([X0 + dx * s.mm * g, g * (float(np.interp(y, z, d)) - up), s.Z(y)])
def drops(s, M):
    """what hangs from her belt: the long jade in front with its ribbon, beads at both sides, the knot behind"""
    c = s.c; mm = s.mm; hip = solid(s, ('Hips', 1.)); G, J, W, R = [], [], [], []; cl = ('skirt_petti', 'skirt_main', 'skirt_over_R', 'skirt_over_L', 'skirt_stripR', 'skirt_stripL', 'belt'); xc = 256.; at = fall(s, cl, float(s.X(xc)), 178, 416, .006); P_ = lambda a, x, y, r, up=.001: ball(a(x, y, up), r * mm); L_ = lambda a, pts, r, up=.001: tube(np.stack([a(x, y, up) for x, y in trace(pts, 12)]), r * mm, 8)
    def stone(a, pts, dome, rim, K): g, e = gem(a, pts, dome, .001); K.append(g); G.append(tube(e, rim * mm, 9))
    for g in (1, -1): G += [L_(at, [(0, 186), (g * 4, 189), (g * 8, 187), (g * 9.6, 191), (g * 6.6, 194), (g * 4.6, 191)], .62), L_(at, [(0, 190), (g * 3, 195), (g * 6.4, 197), (g * 6, 200.4), (g * 3, 200)], .6), L_(at, [(g * 1.2, 188), (g * 1.8, 196), (g * 2.4, 203), (0, 207)], .7)]
    stone(at, [(0, 207.6), (4.4, 213.4), (0, 219.6), (-4.4, 213.4)], .0045, .62, J); G += [P_(at, 0, y, r) for y, r in ((221.6, .9), (224.4, .7), (226.6, .9), (246, .8), (249, 1.1), (252, .8), (256, .7), (259.4, 1.1), (263, .8), (266, 1.1))]; W += [P_(at, 0, y, r) for y, r in ((230, 1.2), (233.4, 1.), (237, 1.3), (241, 1.), (243.6, .8))]; G.append(L_(at, [(0, 219), (0, 268)], .22)); J.append(P_(at, 0, 272, 1.9)); G.append(L_(at, [(-2.2, 275), (0, 273.6), (2.2, 275), (3.4, 278)], .55)); G.append(L_(at, [(2.2, 275), (0, 273.6), (-2.2, 275), (-3.4, 278)], .55))
    stone(at, [(0, 275.6), (3, 279), (4.6, 286), (7.4, 293), (4.6, 301), (0, 309.4), (-4.6, 301), (-7.4, 293), (-4.6, 286), (-3, 279)], .0060, .72, J); hw = lambda y: np.interp(y, [306, 312, 376, 388, 392, 402.6], [2.6, 3.6, 4.2, 7., 7., .3]); ys = np.linspace(306, 402.6, 90); v = np.linspace(-1, 1, 9); Q = np.stack([np.stack([at(hw(y) * b, y, -.0008 + .0012 * (1 - b * b)) for b in v]) for y in ys]); R.append((Q.reshape(-1, 3), grid(Q), uv3(v[None] * 4 * mm, ys[:, None] * mm))); G += [tube(np.stack([at(g * hw(y), y, .0004) for y in ys]), .40 * mm, 7) for g in (1, -1)] + [L_(at, [(0, 377), (g * 2, 384), (g * 1.2, 391), (0, 397)], .5) for g in (1, -1)] + [P_(at, 0, 405, .9), P_(at, 0, 411.6, .9)]; W.append(P_(at, 0, 408.4, 1.6))
    for x0, x1, y1, bead in ((237, 234.6, 254, 1), (270.6, 277.4, 232, 0)):
        a = fall(s, cl, float(s.X((x0 + x1) / 2)), 180, 260, .007); u = lambda y: (x0 - x1) / 2 * (1 - 2 * ss(182, y1, y)); G.append(L_(a, [(u(y), y) for y in np.linspace(182, y1, 9)], .22)); G += [P_(a, u(y), y, r) for y, r in ((184, 1.1), (187, .8), (198, .8), (207, .8), (210, 1.), (213, .8))]
        for y in (191.6, 202): e = [(u(y) + 2.2 * math.cos(q), y + 3. * math.sin(q)) for q in np.linspace(0, 6.283, 25)]; stone(a, e[:-1], .0030, .55, J)
        ys_ = np.arange(217, y1 - 6, 3.1); W += [P_(a, u(y), y, 1.15) for y in ys_]; G += [P_(a, u(y), y + 1.55, .5) for y in ys_]; e = [(u(y1) + w_, y1 - 6 + h_) for w_, h_ in ((0, -2.6), (1.5, 1), (1.3, 4.4), (0, 7), (-1.3, 4.4), (-1.5, 1))]; stone(a, e, .0030, .35, J)
    dy = c['sheet']['back'][1] - c['sole']; b = fall(s, cl, 0., 178, 424, .006, True); T = lambda L: [(x - 256, y - dy) for x, y in L]
    for g in (1, -1):
        for L, r in (([(256, 712), (249, 707), (244, 699), (248, 695), (254, 699), (256, 706)], .8), ([(256, 704), (246, 712), (243, 706), (238, 701), (233, 700)], .75), ([(256, 714), (249, 722), (250, 729), (256, 735)], .85), ([(256, 722), (252, 728), (247, 727), (247.6, 720), (253, 717)], .6), ([(256, 734), (252.6, 740), (256, 748)], .7), ([(262, 700), (252, 696), (244, 692)], .8)): G.append(L_(b, [(g * x, y) for x, y in T(L)], r))
    G.append(L_(b, T([(256, 700), (256, 756)]), .7)); G += [P_(b, 0, y - dy, r) for y, r in ((751, 1.1), (754, .8), (771, .9), (774, .7), (777, 1.))]; stone(b, T([(256, 756), (259.6, 760), (259, 765), (256, 769.6), (253, 765), (252.4, 760)]), .0045, .6, J); hb = lambda y: np.interp(y, [778, 790, 880, 905, 910, 922], [1.4, 2.2, 5.6, 8., 8., .3]); ys = np.linspace(778, 922, 110); Q = np.stack([np.stack([b(1.6 * ss(780, 922, y) + hb(y) * w_, y - dy, -.0008 + .0012 * (1 - w_ * w_)) for w_ in v]) for y in ys]); R.append((Q.reshape(-1, 3), grid(Q), uv3(v[None] * 4 * mm, ys[:, None] * mm))); G += [tube(np.stack([b(1.6 * ss(780, 922, y) + g * hb(y), y - dy, .0004) for y in ys]), .40 * mm, 7) for g in (1, -1)] + [P_(b, 1.6, y - dy, .9) for y in (924, 932)]; W.append(P_(b, 1.6, 928 - dy, 1.5))
    for n, l, m in (('gold', G, 'gold'), ('jade', J, 'jade2'), ('pearls', W, 'pearl'), ('ribbon', R, 'teal_silk')): V, F, U = join(l); s.add('pendant_' + n, V, F, U, M[m], hip(len(V)), 0)
    sashes = []; ed = []
    for A_, B_, n_ in (([(244, 694), (238.6, 740), (229, 788), (225, 818)], [(249, 694), (247.4, 742), (250, 786), (229, 826)], 0), ([(263, 694), (267, 740), (269, 800), (272, 846)], [(268, 694), (279, 748), (290, 806), (302, 868)], 1), ([(262, 694), (263, 730), (272, 766), (287, 800)], [(266, 694), (274, 730), (290, 765), (288, 806)], 2)):      # two gauze ends either side of the knot
        u = np.linspace(0, 1, 70); w_ = np.linspace(0, 1, 24); pc_ = lambda L: pc(np.c_[np.linspace(0, 1, 4), np.array(T(L))], u); A2, B2 = pc_(A_), pc_(B_); Q = np.stack([np.stack([b(*(A2[i] * (1 - k) + B2[i] * k), .0015 + .003 * n_ + .0062 * (1 + math.sin(k * 10 + 3.2 * u[i] + n_)) * u[i] ** .7 + .016 * ss(.72, 1, u[i]) * ss(.45, 1, k)) for k in w_]) for i in range(70)]); sashes.append((Q.reshape(-1, 3), grid(Q), np.stack(np.broadcast_arrays(w_[None] * .06 + n_ * .3, u[:, None] * .5), -1).reshape(-1, 2), dict(shade=np.zeros(Q.size // 3), crease=((.42 + .5 * np.exp(-((np.mod(w_ * 3.4, 1) - .5) / .14) ** 2))[None] * np.ones((70, 1))).ravel(), leaf_u=np.broadcast_to(7 + n_ + .02 + .96 * w_[None], (70, 24)).ravel(), leaf_v=(1.25 * (1 - ss(.10, .70, u))[:, None] * (1 - .5 * ss(.6, 1, np.abs(2 * w_ - 1)))[None]).clip(0, 1).ravel()))); ed.append(tube(np.concatenate([Q[8:, 0], Q[-1], Q[-2:8:-1, -1]]), .0016, 6))
    V, F, U = join([x[:3] for x in sashes]); s.add('veil_back', V, F, U, M['gauze'], skirtw(s, V), 0, 1, {k: np.concatenate([x[3][k] for x in sashes]) for k in sashes[0][3]}); V, F, U = join(ed); s.add('veil_edge_back', V, F, U, M['paleedge'], skirtw(s, V), 0)
    sw = []
    for p, g in (('L', 1), ('R', -1)): pb = px(s, s.fronts[p], True); sw += laid_sash(s, [([(256 - g * x, y) for x, y in ((13, 696), (17, 711), (28, 726), (47, 737))], 9.), ([(256 - g * x, y) for x, y in ((13, 694), (22, 704), (34, 716), (47, 727))], 5.)], pb, tree_of(s.parts['skirt_over_' + p]), .0036, .0026)
    V, F, U = join(sw); s.add('skirt_swag', V, F, U, M['ivorysilk'], None, 0)
def lotus_belt(s, M, t, hip):
    """gold filigree round the belt and the big jade lotus, every petal in its own gold rim; traced on Details/female-costume.png"""
    c = s.c; mm = s.mm; k = 4.97; X0 = float(s.X(256.4)); o = np.array(t.ray_cast(Vector((X0, -1, s.Z(170))), Vector((0, 1, 0)))[0]); gx = np.linspace(-.14, .14, 57); by = np.array([min([h[0].y for y in (160, 166, 172, 178) for h in [t.ray_cast(Vector((X0 + x, -1, s.Z(y))), Vector((0, 1, 0)))] if h[0]] or [np.nan]) for x in gx]); ok = ~np.isnan(by); by = np.interp(gx, gx[ok], by[ok]); at = lambda dx, y, up=0.: np.array([X0 + dx * mm, float(np.interp(dx * mm, gx, by)) - up, s.Z(y)]); D = lambda L: [((x - 1275) / k, 170 + (y - 370) / k) for x, y in L]; flip_ = lambda L: [(-x, y) for x, y in L]; G, J = [], []
    def leafs(base, tip, w, up0, up1, dome):
        b, e = np.array(D([base])[0]), np.array(D([tip])[0]); d = e - b; n = np.array([-d[1], d[0]]) / np.linalg.norm(d); w /= k; u = np.linspace(0, 1, 26); v = np.linspace(-1, 1, 15); wd = w * np.sin(np.pi * u ** .82) ** .72 * (1 - .25 * u ** 6); up = up0 + (up1 - up0) * u
        for m_ in ((1, -1) if abs(b[0]) + abs(e[0]) > .5 else (1,)):
            Q = np.stack([np.stack([at(m_ * (b + d * u[i] + n * wd[i] * a)[0], (b + d * u[i] + n * wd[i] * a)[1], up[i] + dome * (1 - a * a) * math.sin(math.pi * u[i]) ** .6 - .0006 * math.exp(-(a / .12) ** 2)) for a in v]) for i in range(26)]); F = grid(Q); J.append((Q.reshape(-1, 3), F if m_ < 0 else F[:, ::-1], uv3(Q[..., 0], Q[..., 2]))); G.append(tube(np.concatenate([Q[:, 0], Q[-2::-1, -1]]) + [0, -.0006, 0], .0017, 8))
    leafs((1273, 385), (1273, 312), 21, .006, .010, .004); leafs((1262, 388), (1222, 332), 16, .007, .012, .004); leafs((1262, 395), (1213, 424), 12, .007, .010, .003); leafs((1274, 396), (1274, 448), 18, .007, .010, .004); leafs((1262, 394), (1192, 366), 18, .010, .017, .004); leafs((1268, 388), (1246, 350), 10, .013, .018, .003)
    g_, e_ = gem(at, D([(1273, 342), (1284, 352), (1300, 362), (1301, 376), (1290, 390), (1274, 402), (1259, 390), (1248, 376), (1249, 362), (1262, 352)]), .0110, .0145); J.append(g_); G.append(tube(e_, .0018, 9)); back_ = [at(*q, .003) for q in D([(1235, 360), (1255, 325), (1274, 306), (1294, 325), (1314, 360), (1300, 392), (1274, 405), (1248, 392)])]
    for L, w in (([(1273, 299), (1262, 312), (1252, 326), (1244, 344)], 4.2), ([(1273, 299), (1267, 318), (1262, 336)], 3.), ([(1206, 313), (1209, 328), (1222, 340), (1236, 346)], 3.6), ([(1229, 317), (1230, 330), (1240, 340), (1248, 342)], 3.6), ([(1206, 313), (1220, 322), (1229, 336)], 2.6), ([(1200, 340), (1212, 342), (1222, 352)], 3.), ([(1140, 334), (1158, 329), (1178, 332), (1194, 340), (1206, 352)], 4.6), ([(1140, 340), (1156, 336), (1172, 340)], 2.6), ([(1152, 351), (1170, 354), (1188, 352), (1204, 358)], 3.), ([(1152, 351), (1156, 362), (1172, 362), (1184, 356)], 3.), ([(1144, 372), (1160, 368), (1172, 374), (1180, 384), (1194, 380), (1204, 372)], 3.6), ([(1144, 380), (1158, 390), (1172, 390), (1178, 380), (1172, 370), (1160, 374)], 3.2), ([(1184, 366), (1196, 364), (1204, 372), (1196, 380), (1184, 378), (1184, 366)], 2.6), ([(1184, 392), (1190, 402), (1204, 406), (1220, 400)], 3.6), ([(1206, 392), (1202, 398), (1210, 402), (1216, 396)], 2.6), ([(1142, 424), (1160, 416), (1182, 412), (1204, 414)], 4.6), ([(1142, 432), (1160, 424), (1184, 420), (1200, 424)], 3.4), ([(1244, 440), (1250, 430), (1262, 428), (1268, 440)], 3.), ([(1152, 392), (1150, 402), (1160, 408)], 2.4)):
        for q in (D(L), flip_(D(L))): G.append(tube(np.stack([at(x, y, .0040 + .0012 * (w > 3.4)) for x, y in trace(q, 14)]), w / k / 2 * mm * 1.6, 8))
    pj, pe = gem(at, D([(1187, 372), (1194, 366), (1201, 372), (1194, 378)]), .003, .005); J.append(pj); J.append(gem(at, flip_(D([(1187, 372), (1194, 366), (1201, 372), (1194, 378)])), .003, .005)[0]); V, F, U = join(G); s.add('buckle', V, F, U, M['gold'], hip(len(V)), 0); V, F, U = join(J); s.add('buckle_jade', V, F, U, M['jadepale'], hip(len(V)), 0, 1, dict(shade=np.zeros(len(V))))
def rosette(s, K, KN, sx, G, J):
    """pierced gold over one shoulder: a jade eye in a ring of petals, tapering scrolls turning out from it, long leaves whose tips break the outline. x px along the shoulder, y px from the neck side (-) out to the arm (+)"""
    mm = s.mm; st = (K[:, -1:] - K[:, -4:-3]) / 3; E = np.concatenate([K, K[:, -1:] + st * np.arange(1, 9)[None, :, None] - KN[:, -1:] * (np.arange(1, 9)[None, :, None] ** 2) * .00025], 1); EN = np.concatenate([KN, np.repeat(KN[:, -1:], 8, 1)], 1); na, nw = K.shape[:2]
    def at(x, y, up): x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); i, j = np.clip((.5 + x.ravel() / 41) * (na - 1), 0, na - 1.01), np.clip((.5 + y.ravel() / 34) * (nw - 1), 0, nw + 6.9); return (pick(i, j, E) + pick(i, j, EN) * np.broadcast_to(up, x.shape).reshape(-1, 1)).reshape(*x.shape, 3)
    def curl(pts, w, up=.0030, ends=(.35, .55), knob=True):
        for g in (1, -1):
            q = trace([(g * a, b) for a, b in pts], 14); z = np.linspace(0, 1, len(q)); r = w / 2 * mm * np.interp(z, [0, .35, .7, 1], [ends[0], 1., .85, ends[1]]); P = at(q[:, 0], q[:, 1], up + .0014 * np.sin(np.pi * z)); G.append(tube(P, r, 10)); G.append(tube(P + (at(q[:, 0], q[:, 1], 1.) - at(q[:, 0], q[:, 1], 0.)) * (r * .9)[:, None], r * .28, 6)); knob and G.append(ball(at(q[-1:, 0], q[-1:, 1], up + .001)[0], w * .62 * mm))
    def blade(b, e, w, up0=.0022, up1=.0060, bend=0.):
        for g in ((1, -1) if abs(b[0]) + abs(e[0]) > .2 else (1,)):
            u = np.linspace(0, 1, 20); v = np.linspace(-1, 1, 11); B, D = np.array([g * b[0], b[1]]), np.array([g * (e[0] - b[0]), e[1] - b[1]]); n = np.array([-D[1], D[0]]) / np.hypot(*D) * g; wd = w * np.sin(np.pi * u ** .75) ** .8; X = B + D * u[:, None] + n * (bend * np.sin(np.pi * u))[:, None]; Q = at(X[:, :1] + n[0] * wd[:, None] * v, X[:, 1:] + n[1] * wd[:, None] * v, up0 + (up1 - up0) * u[:, None] + w * mm * .55 * (1 - v ** 2) * np.sin(np.pi * u[:, None]) ** .5 - .0010 * np.exp(-(v / .14) ** 2) * np.sin(np.pi * u[:, None])); F = grid(Q); G.append((Q.reshape(-1, 3), F, uv3(Q[..., 0], Q[..., 2]))); G.append(tube(np.concatenate([Q[:, 0], Q[-2::-1, -1]]), .16 * w * mm + .0003, 7))
    # leaves first, then scrolls over them, then the flower
    for b, e, w, k in (((0, 10), (0, 19.6), 1.7, 0), ((3.4, 10), (4.8, 19.4), 1.5, .4), ((7, 9.4), (9.6, 18.4), 1.4, .5), ((10.4, 7.6), (14.2, 16), 1.3, .5), ((12.8, 4), (17.8, 11.4), 1.2, .5), ((0, -7), (0, -15.4), 1.4, 0), ((3.4, -6), (6.4, -14), 1.3, -.5), ((7.4, -4.4), (12, -10.6), 1.2, -.5), ((10.6, -1.6), (17.4, -4.4), 1.1, -.4), ((12, 2), (19, 3.4), 1.1, .3)): blade(b, e, w, bend=k)
    curl([(1.6, -2.6), (4.6, -3.6), (6.4, -1.0), (4.8, 1.0)], 1.2, .0056); curl([(13.6, 9.6), (17.2, 8.4), (18.4, 5), (16.2, 3.6)], 1.15, .0046); curl([(7.6, -5.6), (11.6, -9.4), (15, -7.4), (13.6, -4.6)], 1.15, .0044); curl([(3, 16.8), (6.4, 18.2), (10.4, 17.2), (11.6, 14.4)], 1.1, .0046)
    curl([(2.4, 7.4), (6.6, 10.6), (11.2, 9.4), (12.4, 5.2), (9.4, 3.2), (7.4, 5.4), (9, 7)], 1.55, .0046); curl([(3, -4), (6.4, -8.4), (11, -7.6), (11.8, -3.6), (9, -1.8), (7.2, -3.8)], 1.45, .0046); curl([(0, 12.6), (3.6, 14.6), (7.6, 13.4), (9.6, 15.6), (8, 17.4)], 1.3, .0052); curl([(0, -9.4), (2.6, -11.6), (5.8, -10.8), (5.4, -8.2)], 1.2, .0050); curl([(12, 2), (15.2, 4), (17.2, 1.8), (15.8, -.6), (14, .8)], 1.25, .0044); curl([(10.6, 11), (14.4, 11.6), (16.6, 8), (14.8, 6)], 1.2, .0040)
    th = np.linspace(0, 2 * math.pi, 61); c = (0, 1.6)
    for k in range(8):
        a = k * math.pi / 4 + .39; q = np.linspace(0, 2 * math.pi, 33); G.append(tube(at(c[0] + .70 * (5.3 * math.cos(a) + 2.0 * np.cos(q) * math.cos(a) - 1.75 * np.sin(q) * math.sin(a)), c[1] + 5.3 * math.sin(a) + 2.0 * np.cos(q) * math.sin(a) + 1.75 * np.sin(q) * math.cos(a), .0066), .62 * mm, 8)); G.append(ball(at(np.array([c[0] + .70 * 7.6 * math.cos(a + .39)]), np.array([c[1] + 7.6 * math.sin(a + .39)]), .0062)[0], .62 * mm))
    k = np.linspace(0, 1, 14)[:, None]; C = at(c[0] + 2.1 * k * np.cos(th[:-1]), c[1] + 2.5 * k * np.sin(th[:-1]), .0074 + .0062 * np.sqrt(np.clip(1 - k ** 2.4, 0, 1))); fc = grid(C, True); f0 = np.cross(C[6, 1] - C[6, 0], C[7, 0] - C[6, 0]) @ (at(0., 1.6, 1.) - at(0., 1.6, 0.)); J.append((C.reshape(-1, 3), fc if f0 < 0 else fc[:, ::-1], uv3(C[..., 1], C[..., 2]))); G.append(tube(at(c[0] + 2.3 * np.cos(th), c[1] + 2.8 * np.sin(th), .0076), .60 * mm, 9)); G.append(tube(at(c[0] + 2.8 * np.cos(th), c[1] + 3.5 * np.sin(th), .0066), .34 * mm, 7))
def her_shoulders(s, M):
    """pierced gold over each shoulder: arched bars with scrolls between; below it a jade shield in a gold frame, strings of beads before and behind"""
    c = s.c; mm = s.mm; ct = tree_of(s.parts['coat_sleeves']); keep = [(s.vest_tree, .0060), (ct, .0060)]; Q, N, wd, w = sheet_of(s, c['guard']['out'], c['guard']['inn'], .10, keep); na, nw = Q.shape[:2]; at = lambda i, j, K, KN, up: pick(np.asarray(i, float) * (na - 1), np.asarray(j, float) * (nw - 1), K) + pick(np.asarray(i, float) * (na - 1), np.asarray(j, float) * (nw - 1), KN) * np.reshape(up, (-1, 1))
    for sx, p in ((-1, 'R'), (1, 'L')):
        P_ = 'Left' if p == 'L' else 'Right'; m = np.array([-sx, 1, 1.]); K, KN = Q * m, N * m; G, J, B, W_ = [], [], [], []; u = np.linspace(0, 1, 260); bar = lambda f, r, up=.0020: G.append(tube(at(u, np.array([f(a) for a in u]), K, KN, up), r * (1 + .12 * np.sin(u * 60)), 10))
        rosette(s, K, KN, sx, G, J)
        V, F, U = join(G); s.add('plate_gold_' + p, V, F, U, M['gold'], ride(s, V, p), 0); V, F, U = join(J); s.add('plate_gem_' + p, V, F, U, M['jadepale'], ride(s, V, p), 0, 1)
        # the shield: lies on the outside of the upper arm, over the first feathers
        O, N_, _ = armpt(s, P_, np.array([.20]), np.array([-.05]), ct); o, n = O[0] + N_[0] * .021, N_[0]; u_ = s.f.J[P_ + 'ForeArm'] - s.f.J[P_ + 'Arm']; u_ = u_ / np.linalg.norm(u_); d1 = u_ - n * (u_ @ n); d1 /= np.linalg.norm(d1); d2 = np.array([0, -1., 0]); d2 -= d1 * (d1 @ d2); d2 -= n * (n @ d2); d2 /= np.linalg.norm(d2); lay_ = lambda x, y, up: o + d2 * x * mm + d1 * y * mm + n * (up - (x * mm) ** 2 / .095 - .010 * ss(4, 22, y))
        G, J = [], []; fr = [(0, 1.5), (4, -.5), (9, -2), (12.4, 1), (11.6, 5.4), (8.4, 9.6), (5.6, 14), (2.6, 17.4), (0, 21.6), (-2.6, 17.4), (-5.6, 14), (-8.4, 9.6), (-11.6, 5.4), (-12.4, 1), (-9, -2), (-4, -.5)]; pc_ = np.array(fr, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(np.r_[pc_, pc_[:1]], axis=0).T))]; q = np.linspace(0, d[-1], 141); E = np.c_[np.interp(q, d, np.r_[pc_[:, 0], 0]), np.interp(q, d, np.r_[pc_[:, 1], 1.5])]
        for _ in range(3): E[1:-1] = (E[:-2] + 2 * E[1:-1] + E[2:]) / 4
        cn = np.array([0, 7.]); kk = np.linspace(0, 1, 22); C = np.stack([np.stack([lay_(*(cn + (e - cn) * k_), .0008 + .0060 * (1 - k_ ** 2.6)) for e in E[:-1]]) for k_ in kk]); fc = grid(C, True); nn_ = np.cross(C[5, 1] - C[5, 0], C[6, 0] - C[5, 0]); fc = fc if nn_ @ n < 0 else fc[:, ::-1]; V = C.reshape(-1, 3); s.add('plate_leaf_' + p, V, fc, np.stack([V[:, 1], V[:, 2]], -1), M['enamel'], ride(s, V, p), 0, 1, dict(shade=(.4 * ss(.7, 1, np.repeat(kk, len(E) - 1))))); G += [tube(np.stack([lay_(*e, .0022) for e in E]), .0032, 10), tube(np.stack([lay_(*(cn + (e - cn) * .86), .0046) for e in E]), .0011, 7)]
        for g in (1, -1):
            for pts, r in (([(0, 19), (g * 1.6, 14), (g * 4.4, 9), (g * 7.6, 5.4), (g * 9.6, 1.6)], .0014), ([(0, 12), (g * 2.8, 7.6), (g * 3.4, 3.6), (g * 1.2, 1.6), (0, 4)], .0016), ([(g * 4.4, 9), (g * 7.4, 8.6), (g * 9.4, 5.6)], .0011)): G.append(tube(np.stack([lay_(x, y, .0072) for x, y in trace(pts, 12)]), r, 7))
        V, F, U = join(G); s.add('plate_leaf_rim_' + p, V, F, U, M['gold'], ride(s, V, p), 0)
        for i, y1 in ((.02, 139), (.98, 139)):
            q0 = at([i], [.9], K, KN, .003)[0]; ys = np.linspace(s.y(q0[None])[0], y1, 14); pts = np.stack([np.array([q0[0], q0[1] + (-.006 if i < .5 else .006) * min(1, (y - ys[0]) / 6), s.Z(y)]) for y in ys]); B.append(tube(pts, .0006, 6)); g = np.linspace(.06, 1, 9); e = np.stack([np.interp(g, np.linspace(0, 1, 14), pts[:, a]) for a in range(3)], -1); [((W_ if j_ in (2, 6) else B).append(ball(v_, .0054 if j_ in (2, 6) else .0040))) for j_, v_ in enumerate(e)]
        w_ = solid(s, ('Spine2', .5), (P_ + 'Shoulder', .35), (P_ + 'Arm', .15)); V, F, U = join(B); s.add('plate_beads_' + p, V, F, U, M['gold'], w_(len(V)), 0); V, F, U = join(W_); s.add('plate_pearls_' + p, V, F, U, M['jadepale'], w_(len(V)), 0)
def feathers(s, M):
    """ivory feathers in rows round the upper arm, slender and overlapping: the outer ones flare away from the arm, the front ones hang straight, the back ones sweep behind and grow long and sheer"""
    mm = s.mm; J = s.f.J; rng = np.random.default_rng(12); nt, nv = 24, 9; t = np.linspace(0, 1, nt); v = np.linspace(-1, 1, nv); ct = tree_of(s.parts['coat_sleeves']); names = s.names
    # along the arm, how many, length, half width, from and to round the arm (+ front, - back)
    ROWS = ((.21, 10, 20, 3.5, 1.7, -2.0), (.31, 11, 23, 3.8, 1.9, -2.1), (.42, 11, 26, 4.0, 2.0, -2.2), (.56, 11, 28, 4.1, 2.0, -2.2), (.70, 11, 30, 4.2, 2.0, -2.2), (.84, 11, 32, 4.3, 1.9, -2.2), (.98, 10, 33, 4.3, 1.5, -2.2), (1.13, 8, 35, 4.3, .80, -2.2), (1.30, 6, 37, 4.2, .20, -2.1))
    for p, sx in (('Left', 1), ('Right', -1)):
        a, b, h = J[p + 'Arm'], J[p + 'ForeArm'], J[p + 'Hand']; C, WG, E, WE, SH, LV = [], [], [], [], [], []; nr = len(ROWS)
        for r, (t0, n, L, wd, p0, p1) in enumerate(ROWS):
            for i in range(n):
                f = (i + (.5 if r % 2 else 0)) / (n - .5); ph = p0 + (p1 - p0) * f + rng.normal(0, .025); fr = float(ss(.35, 1.5, ph)); bk = float(ss(-.35, -1.7, ph)); O, N, _ = armpt(s, p, np.array([t0 + .06 * bk + rng.normal(0, .008)]), np.array([ph]), ct); o, nn = O[0], N[0]; k_ = r / (nr - 1)
                d = np.array([sx * (.47 * (1 - fr) * (1 - .55 * bk) + .13 * fr), .44 + .16 * bk + .14 * k_ - .46 * fr, -(.60 + .34 * fr + .12 * bk)]); d /= np.linalg.norm(d); d = d - nn * min(0., d @ nn) * .9; d /= np.linalg.norm(d); l_ = 1.04 * L * mm * (1 + .28 * bk * k_ + rng.normal(0, .06)) * (1 - .12 * fr)
                sd = np.cross(d, nn); sd /= np.linalg.norm(sd); up = np.cross(sd, d); up *= np.sign(up @ nn); sd = np.cross(d, up); tw = rng.normal(0, .10) + .10 * sx * (1 if i % 2 else -1); sd = sd * math.cos(tw) + up * math.sin(tw); flick = np.array([sx * .42, .12, .20]) * (1 - fr) * (1 - .6 * bk) + np.array([sx * .15, -.25, .10]) * fr
                q = o - d * .014 + np.outer(t * l_, d) + np.outer(.0024 + .0007 * (nr - r) + .0009 * (i % 2) + .0036 * t ** 1.5, up) + np.outer(.10 * l_ * t ** 2.4, flick); side_ = (1 if rng.random() > .5 else -1) * .05; q = q + np.outer(side_ * l_ * np.sin(np.pi * t) , sd)
                w_ = 1.10 * wd * mm * np.interp(t, [0, .08, .25, .50, .72, .88, .96, 1], [.45, .78, .98, 1, .92, .64, .30, .02]); asym = np.where(v < 0, .78, 1.10); rip = .10 * np.sin(11 * t + i * 1.7)[:, None] * np.abs(v) ** 2; Q = q[:, None] + (w_[:, None] * v * asym * (1 + rip))[..., None] * sd + (w_[:, None] * (-.34 * v ** 2 + .10 * np.sin(7 * t + i)[:, None] * v))[..., None] * up
                D_ = s.out(Q.reshape(-1, 3), .0024 + .0005 * (nr - r), ct).reshape(Q.shape) - Q; D_ *= np.minimum(1, .02 / np.linalg.norm(D_, axis=-1, keepdims=True).clip(1e-6))
                for _ in range(4): D_[1:-1] = (D_[:-2] + 2 * D_[1:-1] + D_[2:]) / 4; D_[:, 1:-1] = (D_[:, :-2] + 2 * D_[:, 1:-1] + D_[:, 2:]) / 4
                Q = Q + D_ * 1.1; q = Q[:, nv // 2]; F = grid(Q); W = np.zeros(len(names)); fa = float(ss(.85, 1.15, t0)); sh = .35 * (1 - float(ss(.1, .4, t0))); W[names.index(p + 'ForeArm')] = fa; W[names.index(p + 'Arm')] = (1 - fa) * (1 - sh); W[names.index(p + 'Shoulder')] = (1 - fa) * sh
                fn = np.cross(Q[9, 5] - Q[8, 5], Q[8, 6] - Q[8, 5]); F = F if fn @ up > 0 else F[:, ::-1]; C.append((Q.reshape(-1, 3), F, np.stack(np.broadcast_arrays((v * asym)[None] * wd * mm, t[:, None] * l_), -1).reshape(-1, 2))); SH.append(np.broadcast_to((.20 * (1 - ss(.0, .30, t)) + .06 * rng.random())[:, None], (nt, nv)).ravel()); LV.append(np.broadcast_to((ss(.35, 1., t) * (.35 + .65 * k_) + .25 * k_)[:, None], (nt, nv)).ravel()); WG.append(np.tile(W, (nt * nv, 1))); rim = np.concatenate([Q[4:, 0], Q[-1, 1:-1], Q[:3:-1, -1]]); e_ = [tube(rim, .00080, 5), tube(q[1:-1] + up * .0005, np.linspace(.0010, .0003, nt - 2), 5)]; E += e_; WE += [np.tile(W, (len(x[0]), 1)) for x in e_]
        V, F, U = join(C); s.add('feathers_' + p[0], V, F, U, M['feather'], np.concatenate(WG), 0, 1, dict(shade=np.concatenate(SH), leaf_v=np.clip(np.concatenate(LV), 0, 1))); V, F, U = join(E); s.add('feather_edges_' + p[0], V, F, U, M['shaft'], np.concatenate(WE), 0)
def sleeveveil(s, M):
    """her gauze: petals of cloth hung from under the arm in tiers round a loose falling tube, every one swept outwards and back to a soft tip, a pale thread along its edge"""
    c = s.c; mm = s.mm; T_ = c['tube']; avoid = [(tree_of(s.parts[n]), g) for n, g in (('skirt_over_L', .007), ('skirt_over_R', .007), ('skirt_main', .007)) if n in s.parts]; g = lambda k, y: pc(np.array(T_[k], float), np.clip(y, T_[k][0][0], T_[k][-1][0]))[..., 0]; R_ = 40.; nv, nu = 72, 43; b = np.linspace(0, 1, nv)[:, None]; a = np.linspace(-1, 1, nu)[None]
    shape = np.interp(b, [0, .12, .30, .50, .68, .82, .92, .97, 1], [.62, .70, .90, 1, .90, .60, .28, .13, .012])
    for p, sx in (('Left', 1), ('Right', -1)):
        C, G, WC, WG = [], [], [], []
        for n_, (tA, dt, pA, h0, h1, y1, wd, lay) in enumerate(c['petals']):
            rg = np.random.default_rng(300 + n_ + (40 if p == 'Right' else 0)); h = rg.random(6) * 6.28; k0 = 1 + rg.normal(0, .04); t = tA + dt * a[0]; O, N, _ = armpt(s, p, t, np.full(nu, pA), s.sleeve_tree); O = O + N * .002; A = np.c_[np.abs(O[:, 0]) / mm, c['pax'] - O[:, 1] / mm, s.y(O)]; y0 = A[:, 2].mean(); y1 = y1 + rg.normal(0, 2.)
            q = np.array([(h0 * RAD * R_, y0), (h0 * RAD * R_, y0 + (y1 - y0) * .42), ((h0 * .35 + h1 * .65 - 9 * np.sign(h0 - h1 + .01)) * RAD * R_, y0 + (y1 - y0) * .74), (h1 * RAD * R_, y1)]); cl = (1 - b) ** 3 * q[0] + 3 * b * (1 - b) ** 2 * q[1] + 3 * b ** 2 * (1 - b) * q[2] + b ** 3 * q[3]; tg = np.gradient(cl, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); nm = np.c_[-tg[:, 1], tg[:, 0]] * -1; cl = cl + nm * (wd * .46 * np.sin(2 * math.pi * (.95 * b + h[5] / 6.28)) * ss(.15, .5, b) * (1 - .6 * ss(.85, 1, b))); bulge = np.sign(h[3] - 3.14) * .22
            w = shape * wd * 1.16 * k0 * (1 + (.16 * np.sin(6.4 * b + h[0] + 1.7 * a) + .07 * np.sin(15 * b + h[4] + 2.5 * a)) * ss(.2, .5, b)) * (1 + bulge * np.sign(a) * np.abs(a) ** .5 * np.sin(2 * math.pi * b)); roll = np.clip(np.sin(7.4 * b + h[2] + 2.1 * np.sign(a)), 0, 1) * ss(.30, .5, b) * (1 - ss(.88, 1, b)); over_ = np.maximum(0, np.abs(a) - .74); a_ = a - np.sign(a) * 1.9 * over_ * roll; arc = cl[:, :1] + nm[:, :1] * a_ * w; y = cl[:, 1:] + nm[:, 1:] * a_ * w; th = arc / R_; env = ss(.08, .45, b) * (1 - .75 * ss(.80, 1, b)); fold = (2.5 * np.sin(2.7 * math.pi * a + h[1] + 1.3 * b + .8 * np.sin(3 * b + h[2])) + 1.1 * np.sin(6.1 * math.pi * a + h[3] + 2 * b)) * env; curl = (4.4 * a ** 2 * np.abs(a) * np.sin(4.4 * b + h[4] * .3) + 13. * over_ * roll + .9 * np.sin(15.3 * math.pi * a + 3 * np.sin(4 * b + h[0])) * (1 - .7 * b)) * env; off = lay * 1.7 + fold + curl + (2.5 + lay) * ss(.45, .95, b)
            ro, rd = (g('out', y) - g('inn', y)) / 2, (g('front', y) - g('back', y)) / 2; X = (g('out', y) + g('inn', y)) / 2 + (ro - 5 + off) * np.cos(th); D = (g('front', y) + g('back', y)) / 2 + (rd - 5 + off) * np.sin(th); m = ss(0, .42, b); X = A[:, 0] * (1 - m) + X * m; D = A[:, 1] * (1 - m) + D * m; Y = A[:, 2] * (1 - m) + y * m + 0; Q = np.stack([sx * X * mm, s.Y(D), s.Z(Y)], -1)
            for tr_, gap in avoid:
                E = s.out(Q.reshape(-1, 3), gap, tr_).reshape(Q.shape) - Q; E *= np.minimum(1, .04 / np.linalg.norm(E, axis=-1, keepdims=True).clip(1e-6))
                for _ in range(12): E[1:-1] = (E[:-2] + 2 * E[1:-1] + E[2:]) / 4; E[:, 1:-1] = (E[:, :-2] + 2 * E[:, 1:-1] + E[:, 2:]) / 4
                Q = Q + E * 1.15
            rim = ss(.55, 1, np.maximum(np.abs(a), ss(.82, 1, b) * 1.)); pl = ss(.55, 1., np.sin(15.3 * math.pi * a + 3 * np.sin(4 * b + h[0]))) * (.4 + .3 * np.sin(9 * b + 5 * a + h[1])); crest = (rim * .75 + .5 * ss(1.2, 3.2, fold) + .45 * pl + .5 * ss(0, .16, over_) * roll) * ss(.05, .3, b); ex = dict(shade=(.25 * (1 - ss(0, .12, b)) * np.ones(nu)).ravel(), crease=crest.clip(0, 1).ravel(), leaf_u=np.broadcast_to(n_ + .02 + .48 * (a + 1), Q.shape[:2]).ravel(), leaf_v=np.clip(.10 + .95 * ss(.10, .62, b) * (1 - .95 * rim) - .10 * (lay > 3), 0, 1).ravel()); uv = np.stack(np.broadcast_arrays(a * wd * mm + n_ * .31, s.Z(Y)), -1).reshape(-1, 2)
            K = np.array([s.W[s.kd.find(x)[1]] for x in O]); K[:, [i for i, m_ in enumerate(s.names) if not m_.startswith(p)]] = 0; K /= K.sum(1, keepdims=True).clip(1e-9); lo = .62 * ss(215, 440, Y); W = K[None] * (1 - lo[..., None]); W[..., s.names.index('Hips')] += lo; C.append((Q.reshape(-1, 3), grid(Q) if sx > 0 else grid(Q)[:, ::-1], uv, ex)); WC.append(W.reshape(-1, len(s.names))); i0 = int(nv * .16); ed = np.concatenate([Q[i0:-1, 0], Q[-1, nu // 2:nu // 2 + 1], Q[-2:i0 - 1:-1, -1]]); we = np.concatenate([W[i0:-1, 0], W[-1, nu // 2:nu // 2 + 1], W[-2:i0 - 1:-1, -1]]); G.append(tube(ed, np.interp(np.linspace(0, 1, len(ed)), [0, .12, .88, 1], [.0004, .0025, .0025, .0005]), 6)); WG.append(np.repeat(we, 6, 0))
            for f_ in (-.45, .05, .5): j = int((f_ + rg.normal(0, .05) + 1) / 2 * (nu - 1)); G.append(tube(Q[i0:-1, j], np.linspace(.0002, .0005, nv - 1 - i0), 5)); WG.append(np.repeat(W[i0:-1, j], 5, 0))
        V, F, U = join([x[:3] for x in C]); s.add('veil_' + p[0], V, F, U, M['gauze'], np.concatenate(WC), 0, 1, {k: np.concatenate([x[3][k] for x in C]) for k in C[0][3]}); V, F, U = join(G); s.add('veil_edge_' + p[0], V, F, U, M['paleedge'], np.concatenate(WG), 0)
def laid_sash(s, T, place, tree, gap=.0032, rip=.0012):
    """a flat ribbon lying smoothly over the folds: (points, width px) each; pushed clear of the cloth, then eased"""
    o = []
    for pts, w in T:
        q = trace(pts, 16); P, N = place(q[:, 0], q[:, 1]); k = np.isfinite(P).all(1); P, N = P[k], N[k]
        for _ in range(60): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4; N[1:-1] = (N[:-2] + 2 * N[1:-1] + N[2:]) / 4
        N /= np.linalg.norm(N, axis=1, keepdims=True); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True).clip(1e-9); B = np.cross(N, t); v = np.linspace(-1, 1, 11); z = np.linspace(0, 1, len(P))[:, None]; hw = w * s.mm / 2 * (.55 + .45 * ss(0, .35, z)); Q = P[:, None] + B[:, None] * (v[None] * hw)[..., None] + N[:, None] * (.003 + rip * np.sin((5 if rip < .002 else 9) * v + 2 * z))[..., None]
        for _ in range(4):
            E = s.out(Q.reshape(-1, 3), gap, tree).reshape(Q.shape) - Q
            for _ in range(6): E[1:-1] = (E[:-2] + 2 * E[1:-1] + E[2:]) / 4; E[:, 1:-1] = (E[:, :-2] + 2 * E[:, 1:-1] + E[:, 2:]) / 4
            Q = Q + E
        Q = Q + N[:, None] * .0022
        for _ in range(40): Q[1:-1] = (Q[:-2] + 2 * Q[1:-1] + Q[2:]) / 4
        if rip > .002: k_ = ss(.80, 1, z)[..., None]; mid_ = Q[:, 5:6]; Q = mid_ + (Q - mid_) * (1 - .6 * k_) - N[:, None] * .016 * k_      # a swag's far end goes in under the overskirt
        o.append((Q.reshape(-1, 3), grid(Q), np.stack(np.broadcast_arrays(v[None] * hw, z * .2), -1).reshape(-1, 2)))
    return o
def fade_silk(name, ramp, line, pattern=.8, thin=None):
    """silk dyed from pine at the belt to pale at the hem, the woven curls dying out with the dye"""
    k = Nodes(name); k.uv(); v = k.attr('leaf_v'); big = k.tex(1, 1, 6, 4); r = k.n('ShaderNodeValToRGB'); k.put(k.M('ADD', v, k.M('MULTIPLY', k.M('SUBTRACT', big, .5), .22)), r.inputs[0]); e = r.color_ramp.elements
    while len(e) < len(ramp): e.new(.5)
    for q, (p_, c_) in zip(e, ramp): q.position = p_; q.color = (*c_, 1)
    ln = k.curls(19.); pat = k.M('MULTIPLY', k.M('MULTIPLY', ln, k.span(k.tex(1, 1, 55, 3), .46, .62, .04, 1., True)), k.span(v, .35, .8, 1., 0., True)); fine = k.tex(260, 14, 1., 3); g = k.mix(k.M('MULTIPLY', k.M('SUBTRACT', fine, .3), .5), r.outputs[0], (.02, .03, .026), 'MULTIPLY'); g = k.mix(k.M('MULTIPLY', pat, .44 * pattern), r.outputs[0], line); g = k.mix(k.attr('shade'), g, (.30, .32, .30), 'MULTIPLY'); col, nm = k.worn(g, .7 if thin is None else .30), k.bump(k.M('ADD', k.M('MULTIPLY', fine, .5), k.M('MULTIPLY', pat, .5 * pattern)), .0004, .4)
    if thin is None: return k.done(col, nm, Roughness=.55, Specular_IOR_Level=.12, Sheen_Weight=.05)
    sh = k.attr('sheer'); al = k.M('MINIMUM', k.M('ADD', k.M('SUBTRACT', 1., k.M('MULTIPLY', sh, 1. - thin)), k.M('MULTIPLY', sh, k.M('MULTIPLY', k.M('SUBTRACT', k.tex(60, 1.2, 1., 3), .5), .5))), 1.); p = k.n('ShaderNodeBsdfPrincipled'); k.put(col, p.inputs['Base Color']); k.t.links.new(nm, p.inputs['Normal']); p.inputs['Roughness'].default_value = .55; p.inputs['Specular IOR Level'].default_value = .12; tl = k.n('ShaderNodeBsdfTranslucent'); k.put(g, tl.inputs[0]); m1 = k.n('ShaderNodeMixShader'); k.put(k.M('MULTIPLY', sh, .5), m1.inputs[0]); k.t.links.new(p.outputs[0], m1.inputs[1]); k.t.links.new(tl.outputs[0], m1.inputs[2]); tp = k.n('ShaderNodeBsdfTransparent'); m2 = k.n('ShaderNodeMixShader'); k.put(al, m2.inputs[0]); k.t.links.new(tp.outputs[0], m2.inputs[1]); k.t.links.new(m1.outputs[0], m2.inputs[2]); k.t.links.new(m2.outputs[0], k.n('ShaderNodeOutputMaterial').inputs[0]); return k.m
def feather_mat(name, col, far):
    """barbs running out and forward from the shaft; silk-thin, so light comes through, and paler jade and sheerer towards the long tips"""
    k = Nodes(name); k.uv(); slant = k.M('ADD', k.v, k.M('MULTIPLY', k.M('ABSOLUTE', k.u, 0.), -1.3)); b = k.M('SINE', k.M('MULTIPLY', slant, 2 * math.pi / .0017)); br = k.n('ShaderNodeCombineXYZ'); k.put(k.M('MULTIPLY', slant, 900.), br.inputs[0]); k.put(k.M('MULTIPLY', k.u, 40.), br.inputs[1]); ns = k.n('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.; ns.inputs['Detail'].default_value = 3; k.t.links.new(br.outputs[0], ns.inputs['Vector']); hair = ns.outputs[0]; v = k.attr('leaf_v'); base = k.mix(v, col, far); g = k.mix(k.span(hair, .30, .70), base, k.mix(.35, base, (.50, .45, .37))); g = k.mix(k.attr('shade'), g, (.50, .46, .40), 'MULTIPLY')
    p = k.n('ShaderNodeBsdfPrincipled'); k.put(k.worn(g, .45), p.inputs['Base Color']); p.inputs['Roughness'].default_value = .55; p.inputs['Specular IOR Level'].default_value = .25; p.inputs['Sheen Weight'].default_value = .25; k.put(g, p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = .10; k.t.links.new(k.bump(k.M('ADD', k.M('MULTIPLY', b, .4), hair), .0004, .5), p.inputs['Normal']); tl = k.n('ShaderNodeBsdfTranslucent'); k.put(g, tl.inputs[0]); m1 = k.n('ShaderNodeMixShader'); m1.inputs[0].default_value = .35; k.t.links.new(p.outputs[0], m1.inputs[1]); k.t.links.new(tl.outputs[0], m1.inputs[2]); tp = k.n('ShaderNodeBsdfTransparent'); m2 = k.n('ShaderNodeMixShader'); k.put(k.M('SUBTRACT', 1., k.M('MULTIPLY', k.span(v, .35, 1.), k.M('ADD', .22, k.M('MULTIPLY', hair, .30)))), m2.inputs[0]); k.t.links.new(tp.outputs[0], m2.inputs[1]); k.t.links.new(m1.outputs[0], m2.inputs[2]); k.t.links.new(m2.outputs[0], k.n('ShaderNodeOutputMaterial').inputs[0]); return k.m
def boot_scrolls(s, M):
    """broad gold scrolls on both sides of each boot, up its front and over the toe, laid on the leather"""
    from high_emb import BOOT
    c = s.c; mm = s.mm; T = BOOT[s.sex]; em = []; cx = lambda y: pc(np.array(c['shaftc'], float), np.clip(y, c['shaftc'][0][0], c['shaftc'][-1][0]))[:, 0]
    for p, sx in (('L', 1), ('R', -1)):
        tr = tree_of(s.parts['boot_' + p]); last = [None]
        def cast(o, d):
            P, N = [], []
            for x, y in zip(o, d):
                h = tr.ray_cast(Vector(x), Vector(y)); n = np.array(h[1]) if h[0] else y * np.nan; P.append(np.array(h[0]) if h[0] else y * np.nan); N.append(n if n @ y < 0 else -n)
            return np.array(P), np.array(N)
        for g in (1, -1):
            def side(x, y): X = cx(y) * sx * mm + g * sx * .10; return cast(np.stack([X, s.Y(x), s.Z(y)], -1), np.tile([-g * sx, 0, 0.], (len(x), 1)))
            em += strokes([(q, w * .92) for q, w in T['side']], side, mm, .0010, .5)
            if T['front']:
                def front(x, y): X = sx * (cx(np.minimum(y, 470)) + g * x + np.maximum(y - 462, 0) * .20) * mm; return cast(np.stack([X, np.full(len(x), -.25), s.Z(y)], -1), np.tile([0, 1., 0], (len(x), 1)))
                em += strokes([(q, w * .85) for q, w in T['front']], front, mm, .0010, .5)
    cords(s, 'boot_emb', em, M['bootgold'])
def boots_(s, M):
    boot_scrolls(s, M) if not s.male else (boot_emb(s, M), setattr(s.parts['boot_emb'], 'name', 'boot_stem'), s.parts.__setitem__('boot_stem', s.parts.pop('boot_emb')), boot_scrolls(s, M))
def pendants(s, M):
    if s.male:      # the narrow sash ends in an ivory cord and a gold headed tassel
        X_ = float(s.X(249.0)); g_ = hang(s, ('skirt_mid', 'skirt_sash'), X_, .004); zz = np.linspace(292, 338, 24); dd = np.array([g_(y) for y in zz]); dd = np.where(np.isnan(dd), np.nanmin(dd), dd); dd = np.minimum.accumulate(dd[::-1])[::-1]; pt = lambda y: np.array([X_, float(np.interp(y, zz, dd)), s.Z(y)]); W_ = solid(s, ('Hips', 1.)); V, F, U = join([tube(np.stack([pt(y) for y in np.linspace(293, 324, 14)]), .0012, 7), ball(pt(300), .0030), ball(pt(323), .0036)]); s.add('pendant_sash_cord', V, F, U, M['goldthread'], W_(len(V)), 0); tassel(s, 'pendant_sash_tassel', pt(324), 13.5 * s.mm, .0040, .0066, dict(thread=M['satinpale']), 60, W_)
    """two carved jade tablets on gold knots, one each side of the buckle"""
    c = s.c; mm = s.mm; hip = solid(s, ('Hips', 1.))
    for x, y0, yk, j0, j1, bd in c['pendants']:
        X = float(s.X(x)); f = hang(s, ('skirt_front_L', 'skirt_front_R', 'skirt_mid', 'belt'), X, .007); z = np.linspace(y0 - 3, bd + 6, 40); d = np.array([f(y) for y in z]); d = np.where(np.isnan(d), np.nanmin(d), d); d = np.minimum.accumulate(d)
        for _ in range(8): d[1:-1] = (d[:-2] + 2 * d[1:-1] + d[2:]) / 4
        at = lambda dx, y, up=0: np.array([X + dx * mm, float(np.interp(y, z, d)) - up, s.Z(y)]); m = []; fi = np.linspace(0, 2 * math.pi, 49); kr = 5.4; n_ = 7
        for i in range(n_): y = y0 - 1 + (yk - kr - y0 + 1) * i / (n_ - 1); m.append(tube(at(0, y) + np.stack([np.cos(fi) * .0026 * (i % 2 == 0), -np.cos(fi) * .0026 * (i % 2 == 1), np.sin(fi) * .0052], -1), .0011, 6))
        for a_ in range(4): cx_, cy_ = .54 * kr * math.cos(a_ * math.pi / 2), .54 * kr * math.sin(a_ * math.pi / 2); m.append(tube(np.stack([at(cx_ + .5 * kr * math.cos(q), yk + cy_ + .5 * kr * math.sin(q), .0018 * (a_ % 2)) for q in fi]), .0020, 9))
        m.append(ball(at(0, yk, .001), .0034)); m.append(tube(np.stack([at(0, y) for y in np.linspace(yk + kr, j0, 8)]), .0011, 7)); m += [ball(at(0, yk + kr + 2.4), .0030), ball(at(0, j0 - 2.4), .0042), ball(at(0, j0 - .4), .0030), ball(at(0, j1 + 1.2), .0042), ball(at(0, bd - 1.2), .0032)]
        jw, jh, jc = 5.2, (j1 - j0) / 2, (j0 + j1) / 2; dr = (np.abs(np.cos(fi)) ** 5 + np.abs(np.sin(fi)) ** 5) ** (-1 / 5); out_ = np.c_[jw * np.cos(fi) * dr, jh * np.sin(fi) * dr]; out_ *= (1 - np.maximum(np.abs(out_[:, 0]) / jw + np.abs(out_[:, 1]) / jh - 1.70, 0) * .4)[:, None]; m.append(tube(np.stack([at(x_, jc + y_, .0014) for x_, y_ in out_]), .0021, 9)); k = np.linspace(0, 1, 26); B = np.stack([np.stack([at(x_ * k_ * .97, jc + y_ * k_ * .97, .0016 + .0048 * math.sqrt(max(0, 1 - k_ ** 5))) for x_, y_ in out_[:-1]]) for k_ in k]); xx = (B[..., 0] - X) / mm; zz = (s.Z(jc) - B[..., 2]) / mm; car = np.minimum(np.abs(np.hypot(xx - .3, zz + 6.) - 2.4), np.minimum(np.abs(np.hypot(xx + .3, zz - 5.4) - 2.6), np.abs(xx - 2. * np.sin(zz * .5)))); B[..., 1] += .0011 * np.exp(-(car / .4) ** 2) * (np.abs(xx) < jw * .75) * (np.abs(zz) < jh * .82)
        nm = 'R' if x < c['ax'] else 'L'; s.add('pendant_jade_' + nm, B.reshape(-1, 3), grid(B, True), np.stack([B[..., 0], B[..., 2]], -1).reshape(-1, 2), M['jade2'], hip(B.size // 3), 0, 1, dict(shade=np.zeros(B.size // 3))); V, F, U = join(m); s.add('pendant_gold_' + nm, V, F, U, M['gold'], hip(len(V)), 0)
def frontpx(s, r, xc=None, k=(1., 1.), xf=None):
    """sheet px on a front panel. xc given: distances from that line are laid out flat on the cloth, k times as wide, so a figure keeps its build on a curved side"""
    c = s.c; n, m = r.P.shape[:2]; X = r.P[:, :, 0] / s.mm + c['ax']; A = r.arc / s.mm
    def place(x, y):
        x, y = np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(y, float)); q = np.full(len(x), .5); v = q * 0
        for _ in range(4):
            v = np.clip((y - r.top) / (np.interp(q, r.q, r.hh) - r.top), 0, .995); i = np.clip((v * (n - 1)).astype(int), 0, n - 1)
            for j in range(len(x)): row = X[i[j]]; q[j] = np.interp(x[j], row, r.q) if xc is None else np.interp(np.interp(np.interp(xc if xf is None else xf, row, r.q), r.q, A[i[j]]) + (x[j] - xc) * k[int(x[j] > xc)], A[i[j]], r.q)
        return on(r, q, v)
    return place
_d = lambda L: [([(228 + (x - 1523) * .1193, 270 + y * .1193) for x, y in p], w) for p, w in L]
MIDART = _d([([(1755, 440), (1790, 400), (1830, 345)], 1.), ([(1830, 345), (1820, 400), (1800, 440), (1835, 440)], 1.), ([(1835, 440), (1795, 500), (1835, 500), (1810, 550), (1840, 545)], 1.1), ([(1840, 590), (1800, 600), (1785, 630), (1810, 650), (1845, 635), (1835, 610)], 1.2), ([(1845, 650), (1815, 680), (1860, 700), (1825, 725), (1860, 755)], 1.1), ([(1735, 730), (1775, 700), (1810, 690)], .9), ([(1640, 745), (1665, 715), (1700, 735), (1695, 770), (1660, 780), (1645, 765), (1670, 750)], 1.3), ([(1640, 800), (1680, 790), (1720, 780), (1735, 805), (1715, 830)], 1.2), ([(1645, 830), (1690, 830), (1720, 860), (1745, 900)], 1.2), ([(1645, 870), (1680, 900), (1700, 935), (1725, 890), (1690, 860)], 1.2),
 ([(1755, 850), (1790, 880), (1800, 920)], 1.2), ([(1865, 800), (1830, 840), (1870, 860), (1820, 870)], 1.2), ([(1700, 1000), (1740, 1010), (1790, 960), (1840, 940), (1870, 910)], 1.4), ([(1700, 1000), (1720, 970), (1760, 965), (1800, 920), (1850, 905)], 1.3), ([(1640, 990), (1670, 1020), (1680, 1060), (1700, 1080)], 1.3), ([(1720, 1080), (1760, 1030), (1820, 1020), (1860, 980), (1880, 950)], 1.4), ([(1770, 1080), (1800, 1045), (1850, 1060), (1875, 1010)], 1.3), ([(1645, 1040), (1660, 1070)], 1.), ([(1790, 20), (1765, 60), (1800, 90), (1770, 130), (1800, 160)], .9), ([(1810, 130), (1770, 190), (1800, 220), (1760, 250), (1785, 290)], .9), ([(1740, 480), (1770, 470), (1790, 440)], .9), ([(1740, 520), (1765, 540), (1790, 520)], .9)])
def figure(s, T, place, gold, cloud):
    """one drawn beast: padded scaled body, padded head, its curls in gold, the clouds round it in ivory"""
    gold += dragon(s, T, place)
    for b in T.get('more', ()): gold += dragon(s, dict(body=b, curls=[], scale=2.4, plain=1, tall=T.get('htall', .16)), place)
    hb = T.get('hup', 0.)
    for key_, up_, sh_ in (('over', .0032 + hb, 0.), ('dark', .0036 + hb, 1.)): gold += [(*x[:3], np.full(len(x[0]), sh_)) for x in strokes([(p_, w_ * 1.3) for p_, w_ in T.get(key_, ())], place, s.mm, up_, .5)] if T.get(key_) else []
    cloud += [(*x[:3], np.full(len(x[0]), .45)) for x in strokes([(p_, w_ * 1.75) for p_, w_ in T['cloud']], place, s.mm, .0006, .22)] + [(*x[:3], np.zeros(len(x[0]))) for x in strokes([(p_, w_ * 1.05) for p_, w_ in T['cloud']], place, s.mm, .0016, .60)]; gold += [(*x[:3], np.zeros(len(x[0]))) for x in strokes([([(a_ + .9, b_ + 1.5) for a_, b_ in p_], .7) for p_, w_ in T['cloud'] if w_ > 2.3] + [x for x in beside(T['cloud'], 2.0)] and [(q_, .8) for q_, _ in beside(T['cloud'], 2.0) + beside(T['cloud'], -2.0)], place, s.mm, .0018, .6)]
def placer(s, r, fr, turned, back, blend=.45):
    """the sheet's own px on a panel: the drawn field's edges lie on the panel's edges (as mid.drawn does it)"""
    xs, xi, hm = np.array(fr['slit'], float)[:, ::-1], np.array(fr['inn'], float)[:, ::-1], np.array(fr['hem'], float); qq = np.linspace(0, 1, len(r.q)); lo = int(len(r.P) * .5); x = r.P[lo:, :, 0]; x = x[:, ::-1] if turned else x; x = (x[:, :1] - x) / (x[:, :1] - x[:, -1:]); g = np.linspace(0, 1, 201); f_ = np.polyval(np.polyfit(np.tile(qq, len(x)), x.ravel(), 5 if back else 3), g); f_ = np.maximum.accumulate((f_ - f_[0]) / (f_[-1] - f_[0])) + g * 1e-6; pr = lambda a: np.interp(a, f_, g); ex = lambda T, y: T[0, 0] + (T[-1, 0] - T[0, 0]) * (y - T[0, 1]) / (T[-1, 1] - T[0, 1]); dy = s.c['sheet']['back'][1] - s.c['sole'] if back else 0.; h = hm[np.argsort(hm[:, 0])]
    def place(x, y): a = np.clip((x - ex(xs, y)) / (ex(xi, y) - ex(xs, y)), 0, 1); hq = np.interp(x, h[:, 0], h[:, 1]) - dy; q = blend * pr(a) + (1 - blend) * a; q = 1 - q if turned else q; return on(r, q, (y - dy - r.top) / (hq - r.top))
    return place
def skirts(s, M):
    from high_emb import DRAGON_H
    c = s.c; s.laid = []; S = c['skirt']; tuck_ = lambda T: [(T[0][0], T[0][1] - 1.8, T[0][2] + 1.8, T[0][3] - 1.8), (T[0][0] + 4, T[0][1] + .2, T[0][2] - .2, T[0][3] - .6)] + T[1:]; S, low = tuck_(S), tuck_(c['low']); top = S[0][0]; d1, rt = c['trim']; rt *= s.mm; tr, thin, gold, cloud = [], [], [], []
    k0, k1 = ang(s, low, 412, c['cut'][1] - c['ax'])[0], ang(s, low, 412, c['cut'][0] - c['ax'])[0]; E_ = lambda tab, T: [(y, ang(s, tab, y, x - c['ax'])[0]) for y, x in T]; soft = lambda k, a, ph: (lambda q, v: a * ss(.04, .45, v) * np.tanh(2.2 * np.sin(q * 2 * math.pi * k + .6 * np.sin(q * 31 + ph))))
    un = sorted([(a, y) for a, y in c['under']] + [(360 - a, y) for a, y in c['under'][1:]]); r = panel(s, 'under', low, flat2(k0), flat2(360 + k1), [(max(k0, min(360 + k1, a)), y) for a, y in un], -.0070, 51, M['silkplain'], amp=.0025, wave=soft(13, .0085, 0), sim=False); thin.append(border(s, r, 'ab', .4, .9, 330))
    was_ = list(s.laid); r = panel(s, 'in', low, flat2(k1 - 7), flat2(k0 + 7), [(k1 - 7, 420), (0, 417.4), (k0 + 7, 420)], -.0130, 53, M['silkplain'], n=5, amp=.0025, wave=soft(4, .0060, 1), sim=False); s.laid[:] = was_; o_ = s.parts['skirt_in']; import bmesh; bm_ = bmesh.new(); bm_.from_mesh(o_.data); bmesh.ops.delete(bm_, geom=[v_ for v_ in bm_.verts if v_.co.z > s.Z(c['side']['hem'][1] - 12)], context='VERTS'); bmesh.ops.translate(bm_, verts=bm_.verts[:], vec=(0, .012, 0)); bm_.to_mesh(o_.data); bm_.free()
    # ivory: two plain side lengths, the brocade panel over them with its gold hem, the narrow green sash
    q = c['side']; a, b = E_(low, q['a']), E_(low, q['b']); panel(s, 'side', low, a, b, [(a[-1][1], q['hem'][0]), (0, 368), (b[-1][1], q['hem'][1])], -.0030, 59, M['taupe'], n=5, amp=.0030, wave=soft(3.5, .0032, 2), sim=False)
    q = c['mid']; a, b = E_(low, q['a']), E_(low, q['b']); r = panel(s, 'mid', low, a, b, [(a[-1][1], q['hem']), (b[-1][1], q['hem'])], .0010, 58, M['brocade'], n=5, amp=.0016, gather=.0020, sim=False); tr += [(border(s, r, 'ab', .5, .8, top + 3), .8), (border(s, r, 'ab', 1.7, 2.6, 300), .55)]; rm = r
    v_ = np.linspace(.06, .965, 260); cols = [on(rm, np.full(260, x_), v_) for x_ in np.linspace(.16, .84, 9)]; from ink_high import INK; em = strokes(INK + [(p_, w_ * 1.05) for p_, w_ in MIDART if p_[0][1] > 330], frontpx(s, rm), s.mm, .0007, .5)
    cords(s, 'skirt_emb_mid', em, M['midgold'])
    q = c['sash']; a, b = E_(low, q['a']), E_(low, q['b']); r = panel(s, 'sash', low, a, b, [(a[-1][1], q['hem']), (b[-1][1], q['hem'])], .0058, 60, M['sashgreen'], n=3, amp=.0006, gather=.0006, sim=False); thin.append(border(s, r, 'ab', .25, .4, top + 3))
    # back: one broad panel, pointed in the middle
    bo = c['back']; dy = c['sheet']['back'][1] - c['sole']; xb = c['sheet']['back'][0]; al = lambda y, x: 180 - ang(s, S, y - dy, xb - x)[0]; e0 = [(top, al(top + dy, bo['out'][0][1] + 6))] + [(y - dy, al(y, x)) for y, x in bo['out']]; e1 = [(top, al(top + dy, bo['inn'][0][1] - 6))] + [(y - dy, al(y, x)) for y, x in bo['inn']]; rb = panel(s, 'back', S, e0, e1, [(al(y, x), y - dy) for x, y in bo['hem']], .0010, 54, M['silkback'], n=9, amp=.0040, gather=.0045, sim=False, wave=lambda q, v: .0030 * ss(.02, .6, v) * np.sin(2 * math.pi * 3.2 * q + .4 + .9 * v))
    for d_, h_, r_ in ((d1, 1.3, 1.25), (2.9, 3.4, .8)): tr.append((border(s, rb, 'ab', d_, h_, top + 3), r_))
    figure(s, DRAGON_H['B'], placer(s, rb, c['frames']['B'], False, True), gold, cloud)
    for p, sx, key in (('R', -1, 'right'), ('L', 1, 'left')):
        q = c[key]; ie, se = E_(S, q['inn']), [(y, sx * a_) for y, a_ in q['deg']]; hm = [(sx * a_, y) for a_, y in q['corner']] + [(ang(s, S, y, x - c['ax'])[0], y) for x, y in q['hem']]; r = panel(s, 'front_' + p, S, se if sx < 0 else ie, ie if sx < 0 else se, hm, .0045, 56 + sx, M['silk'], n=9, amp=.0016, gather=.0012, sim=False, wave=lambda q, v: .0032 * ss(.02, .6, v) * np.sin(2 * math.pi * 2.1 * q + .6 + .8 * v)); s.__dict__.setdefault('fronts', {})[p] = r
        for d_, h_, r_ in ((d1, 1.3, 1.7), (2.9, 3.4, .8)): tr.append((border(s, r, 'ab', d_, h_, top + 3), r_))
        figure(s, DRAGON_H[p], frontpx(s, r, *((208.5, (1.50, 1.06), 207.) if sx < 0 else (303., (1.06, 1.50), 304.5))), gold, cloud)
        # the small winged flap over the hip
        t = c['tasset']; a0, a1 = t['a']; hm = [(sx * a_, y) for a_, y in t['hem']] + [(sx * a1, t['hem'][-1][1])]; r = panel(s, 'tasset_' + p, S, flat2(sx * a0) if sx > 0 else flat2(-a1), flat2(sx * a1) if sx > 0 else flat2(-a0), hm, .0135, 63 + sx, M['cape'], n=3, amp=.0004, gather=.0004, sim=False); s.laid.pop(); tr += [(border(s, r, 'ab', .3, .5, top + 1), 1.3), (border(s, r, 'ab', 1.8, 2.0, top + 1), .7)]; ww = np.linspace(.06, .94, 120); cols = [on(r, ww, np.full(120, x_)) for x_ in np.linspace(.20, .80, 7)]; gold += [(*x_, np.zeros(len(x_[0]))) for x_ in vine(np.stack([x_[0] for x_ in cols], 1), np.stack([x_[1] for x_ in cols], 1), (1, 119), .9, .030, 1.5, s.mm, scroll)]
    z = np.linspace(.03, .995, 120); V, F, U = join([tube(P + N * .0018, rt * r_, 8) for (P, N), r_ in tr]); s.add('skirt_trim', V, F, U, M['trim'], None, 0); V, F, U = join([tube(P + N * .0010, .0011, 6) for P, N in thin]); s.add('skirt_hems', V, F, U, M['goldthread'], None, 0); sew(s, 'skirt_emb', gold, M['gilt'] if s.male else M['satin']); sew(s, 'skirt_emb_cloud', cloud, M['cloud'])
def skirtw(s, V):
    y = s.y(V); hy = float(s.y(s.f.J['LeftUpLeg'][None])[0]); leg = ss(hy - 16, hy + 30, y); side = ss(-.065, .065, V[:, 0]); W = np.zeros((len(V), len(s.names))); W[:, s.names.index('Hips')] = 1 - leg; W[:, s.names.index('LeftUpLeg')] = leg * side; W[:, s.names.index('RightUpLeg')] = leg * (1 - side); return W
def leaf(s, T, E, n_, seed, avoid, sx, depth=4.2, nv=84, clear_=.010, hug=.36):
    """one leaf of gauze: every thread falls from its place on T to its place on the gold edge E. T, E: rows (px out from the axis, profile x, y)"""
    mm = s.mm; E = np.array(E, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(E, axis=0), axis=1))]; L_ = d[-1]; nu = max(40, int(L_ * .92)); g = np.linspace(0, 1, nu); E = pc(np.c_[d, E], g * L_); A = pc(np.c_[np.linspace(0, 1, len(T)), np.array(T, float)], g); v = np.linspace(0, 1, nv)[:, None]; h = np.random.default_rng(seed).random(8) * 6.28; b0, b1, b2 = (1 - v) ** 2, 2 * v * (1 - v), v ** 2; X = b0 * A[:, 0] + b1 * (A[:, 0] * (1 - hug) + E[:, 0] * hug) + b2 * E[:, 0]; Pp = b0 * A[:, 1] + b1 * (A[:, 1] * .55 + E[:, 1] * .45) + b2 * E[:, 1]; Y = b0 * A[:, 2] + b1 * (A[:, 2] * .48 + E[:, 2] * .52) + b2 * E[:, 2]; drop = ss(10, 70, E[:, 2] - A[:, 2])
    sm = lambda Z, k: np.stack([np.convolve(np.pad(a_, k, mode='edge'), np.hanning(2 * k + 3)[1:-1] / np.hanning(2 * k + 3).sum(), 'valid') for a_ in Z.T], -1); tn = np.gradient(sm(E[:, :2], 12), axis=0); tn = sm(tn / np.linalg.norm(tn, axis=1, keepdims=True).clip(1e-6), 10); tn /= np.linalg.norm(tn, axis=1, keepdims=True).clip(1e-6); nx, npp = -tn[:, 1], tn[:, 0]
    f_ = ss(.06, .62, v) * (1 - .30 * ss(.85, 1, v)) * drop * np.sin(np.pi * np.clip(g * 1.06 - .03, 0, 1)) ** .35; w_ = np.sin(2 * np.pi * L_ / 36. * g + h[0] + 1.5 * np.sin(5 * g + h[1]) + 1.1 * np.sin(2.6 * v + h[4]) * (.5 + g)); w2 = np.sin(2 * np.pi * L_ / 15. * g + h[2] + 1.6 * np.sin(8 * g + h[5]) + 3.2 * v * np.sin(6 * g + h[3])); fold = (depth * np.sign(w_) * np.abs(w_) ** .8 * (1 - .42 * ss(.70, 1, v)) + .36 * depth * w2 * (1 - ss(.55, .97, v))) * f_; X = X + fold * nx; Pp = Pp + fold * npp
    crest = ((ss(.90, 1, np.abs(w_)) * (.62 + .38 * np.sin(5 * v + 17 * g + h[7])) + .5 * ss(.93, 1, np.abs(w2)) * ss(-.3, .8, np.sin(4 * v + 23 * g + h[1]))) * ss(.05, .35, v) * (.4 + .6 * drop)).clip(0, 1); Q = np.stack([sx * X * mm, s.Y(Pp), s.Z(Y)], -1)
    for tr_, gap in avoid:
        D = s.out(Q.reshape(-1, 3), gap, tr_).reshape(Q.shape) - Q; D *= np.minimum(1, .03 / np.linalg.norm(D, axis=-1, keepdims=True).clip(1e-6))
        for _ in range(12): D[1:-1] = (D[:-2] + 2 * D[1:-1] + D[2:]) / 4; D[:, 1:-1] = (D[:, :-2] + 2 * D[:, 1:-1] + D[:, 2:]) / 4
        Q = Q + D * 1.15
    ar = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q[-1], axis=0), axis=1))]; ex = dict(shade=.30 * (1 - ss(0, .10, v)) * np.ones(nu), crease=crest * np.ones((nv, nu)), leaf_u=np.broadcast_to(n_ + .02 + .96 * g, Y.shape), leaf_v=np.broadcast_to(v, Y.shape)); uv = np.stack(np.broadcast_arrays(ar[None] + n_ * .31, s.Z(Y)), -1).reshape(-1, 2); i0 = int(nv * .5); path = np.concatenate([Q[i0:-1, 0], Q[-1], Q[-2:i0:-1, -1]]); return Q, uv, {k: x.ravel() for k, x in ex.items()}, (path, np.interp(np.linspace(0, 1, len(path)), [0, .06, .90, 1], [.0012, .0028, .0028, .0012]))
def veins(Q, k, seed):
    """shining threads drawn into the gauze: each runs down the cloth in short broken turns and forks"""
    rg = np.random.default_rng(seed); nv, nu = Q.shape[:2]; o = []
    def run(i, j, n, r):
        P = [(i, j)]; d = rg.normal(0, .5)
        for _ in range(n): d = .45 * d + rg.normal(0, .9); i += rg.uniform(3.2, 6.2); j += d * nu * .028; P.append((i, j))
        P = np.array(P); P = P[(P[:, 0] < nv - 1.5) & (P[:, 1] > .5) & (P[:, 1] < nu - 1.5)]
        if len(P) < 3: return P
        u = np.linspace(0, len(P) - 1, len(P) * 7); q = np.stack([np.interp(u, np.arange(len(P)), P[:, a]) for a in (0, 1)], -1); q[1:-1] = (q[:-2] + 2 * q[1:-1] + q[2:]) / 4; o.append(tube(pick(q[:, 0], q[:, 1], Q), r * np.interp(u / u[-1], [0, .2, .7, 1], [.3, 1, .8, .1]), 5)); return P
    for m in range(k):
        P = run(rg.uniform(.38, .62) * nv, (m + rg.uniform(.25, .75)) / k * nu, 9, .00085)
        for q in P[2:-1:2]: run(q[0], q[1], 3, .00055)
    return o
def hipveil(s, M):
    """his gauze: three leaves a side from under the belt, swept back round the skirt"""
    c = s.c; S = c['skirt']; ty = S[0][0] + 3; avoid = [(tree_of(s.parts[n]), g) for n, g in (('skirt_under', .009), ('skirt_back', .009), ('skirt_front_R', .009), ('skirt_front_L', .009), ('skirt_tasset_R', .004), ('skirt_tasset_L', .004)) if n in s.parts]
    for p, sx in (('L', 1), ('R', -1)):
        C, G, WG, VE = [], [], [], []
        for n_, E in enumerate(c['leaves']):
            a = np.linspace((52, 60, 70)[n_], (112, 118, 122)[n_], 9); q = ring(s, S, np.full(9, ty + 2 * n_), a * RAD, 2.2); q = q + radial(q, s) * (.010 - .002 * n_); T = np.c_[np.abs(q[:, 0]) / s.mm, c['pax'] - q[:, 1] / s.mm, s.y(q)]; Q, uv, ex, e = leaf(s, T, E, n_, 40 + n_ + (7 if p == 'R' else 0), avoid, sx); C.append((Q.reshape(-1, 3), grid(Q), uv, ex)); G.append(tube(*e, 6)); VE += veins(Q, 5, 90 + n_ + (9 if p == 'R' else 0))
        V, F, U = join([x[:3] for x in C]); s.add('veil_' + p, V, F, U, M['gauze'], skirtw(s, V), 0, 1, {k: np.concatenate([x[3][k] for x in C]) for k in C[0][3]}); V, F, U = join(G); s.add('veil_edge_' + p, V, F, U, M['goldthread'], skirtw(s, V), 0); V, F, U = join(VE); s.add('veil_vein_' + p, V, F, U, M['vein'], skirtw(s, V), 0)
def scale_mat(name, pale, dark):
    """lacquered shell: pale in the middle, dark where one scale goes under the next"""
    k = Nodes(name); c = k.n('ShaderNodeNewGeometry'); ns = k.n('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 70.; ns.inputs['Detail'].default_value = 5; k.t.links.new(c.outputs['Position'], ns.inputs['Vector']); g = k.mix(k.span(ns.outputs[0], .35, .65, 0., 1., True), tuple(x * .62 for x in pale), pale); g = k.mix(k.attr('shade'), g, dark); return k.done(k.worn(g, .8, .006, .4), k.bump(ns.outputs[0], .0008, .4), Roughness=.52, Specular_IOR_Level=.3, Coat_Weight=.06)
def gilt(name):
    """gilded thread on a padded beast: bright where it stands up, brown where one scale goes under the next"""
    k = Nodes(name); k.uv(); st = k.M('SINE', k.M('MULTIPLY', k.M('ADD', k.u, k.M('MULTIPLY', k.v, .35)), 2 * math.pi / .00085)); g = k.mix(k.tex(500, 40, 1., 2), (.58, .37, .16), (1., .77, .46)); gp = k.n('ShaderNodeNewGeometry'); sp = k.n('ShaderNodeSeparateXYZ'); k.t.links.new(gp.outputs['Position'], sp.inputs[0]); g = k.mix(k.span(sp.outputs[1], .0, .04, 0., 1., True), g, k.mix(k.tex(500, 40, 1., 2), (.78, .52, .25), (1., .86, .56)))      # the sheet draws the back dragon in a paler gold
    g = k.mix(k.span(k.attr('shade'), .05, .62), g, (.060, .030, .012)); return k.done(k.worn(g, 1., .006, .3), k.bump(st, .0003, .4), Roughness=.40, Metallic=.62, Specular_IOR_Level=.5)
def fade_gauze(name, ramp, al_):
    """gauze dyed from deep pine at the belt to pale jade at the hem, with drifting lighter streaks"""
    k = Nodes(name); k.uv(); lw = k.n('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .35; f = 2 * math.pi / .0016; v = k.attr('leaf_v'); wv = k.M('MULTIPLY', k.M('SINE', k.M('MULTIPLY', k.u, f)), k.M('SINE', k.M('MULTIPLY', k.v, f))); soft = k.tex(60, 1.2, 1., 3); big = k.tex(9, 5, 1., 5); r = k.n('ShaderNodeValToRGB'); k.put(k.M('ADD', v, k.M('MULTIPLY', k.M('SUBTRACT', big, .5), .55)), r.inputs[0]); e = r.color_ramp.elements
    while len(e) < len(ramp): e.new(.5)
    for q, (p_, c_) in zip(e, ramp): q.position = p_; q.color = (*c_, 1)
    a0 = k.M('ADD', al_[0], k.M('MULTIPLY', k.span(v, .25, .95, 0., 1., True), al_[2] - al_[0])); al = k.M('MINIMUM', k.M('ADD', k.M('ADD', a0, k.M('MULTIPLY', lw.outputs['Facing'], .40)), k.M('ADD', k.M('MULTIPLY', wv, .05), k.M('ADD', k.M('MULTIPLY', k.M('SUBTRACT', soft, .5), .4), k.M('MULTIPLY', k.attr('crease'), .35 if al_[0] > .6 else .55)))), .97); st = k.M('MULTIPLY', k.span(k.tex(26, 5, 1., 4), .56, .74, 0., .8, True), k.span(v, .35, .8, 0., .75, True)); pale = tuple(min(.95 if al_[0] < .6 else .85, x * 1.5) for x in ramp[-1][1])
    g = k.mix(k.M('MULTIPLY', k.attr('crease'), .55), r.outputs[0], pale); g = k.mix(st, g, pale); g = k.mix(k.attr('shade'), g, (.35, .4, .37) if al_[0] > .6 else (.62, .66, .62), 'MULTIPLY'); p = k.n('ShaderNodeBsdfPrincipled'); k.put(g, p.inputs['Base Color']); p.inputs['Roughness'].default_value = .5; p.inputs['Specular IOR Level'].default_value = .25; p.inputs['Sheen Weight'].default_value = .2; tl = k.n('ShaderNodeBsdfTranslucent'); k.put(g, tl.inputs[0]); m1 = k.n('ShaderNodeMixShader'); m1.inputs[0].default_value = .5; k.t.links.new(p.outputs[0], m1.inputs[1]); k.t.links.new(tl.outputs[0], m1.inputs[2]); tp = k.n('ShaderNodeBsdfTransparent'); m2 = k.n('ShaderNodeMixShader'); k.put(al, m2.inputs[0]); k.t.links.new(tp.outputs[0], m2.inputs[1]); k.t.links.new(m1.outputs[0], m2.inputs[2]); k.t.links.new(m2.outputs[0], k.n('ShaderNodeOutputMaterial').inputs[0]); return k.m
def pale_(name, col, glow=.10):
    """the fine rolled edge of the gauze: silk thread, neither metal nor shadowed"""
    k = Nodes(name); k.uv(); p = k.n('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = (*col, 1); p.inputs['Roughness'].default_value = .5; p.inputs['Specular IOR Level'].default_value = .3; p.inputs['Emission Color'].default_value = (*col, 1); p.inputs['Emission Strength'].default_value = glow; tl = k.n('ShaderNodeBsdfTranslucent'); tl.inputs[0].default_value = (*col, 1); m1 = k.n('ShaderNodeMixShader'); m1.inputs[0].default_value = .4; k.t.links.new(p.outputs[0], m1.inputs[1]); k.t.links.new(tl.outputs[0], m1.inputs[2]); k.t.links.new(m1.outputs[0], k.n('ShaderNodeOutputMaterial').inputs[0]); return k.m
def cloths(sex):
    m = sex == 'male'; k = lambda c, f: tuple(min(.85, x * f) for x in c); g = (.0165, .0255, .0215) if m else (.0290, .0440, .0350); li = k(g, 2.6 if m else 3.6); iv = (.60, .505, .425); gd = (.58, .40, .21)
    return dict(silk=silk('silk_pine', g, li, .8), silkmid=silk('silk_pine_mid', k(g, 1.3), li, .8), silkback=silk('silk_pine_back', k(g, 1.15), li, .8), silkplain=silk('silk_seam', k(g, .8), li, .0), band=silk('silk_band', k(g, 1.1), li, .4), band2=silk('silk_collar', k(g, 2.2), li, .5), cape=silk('silk_plate', k(g, .8), li, .8), bracer=silk('silk_bracer', k(g, .75), li, .6), sash=silk('silk_sash', k(g, .8), li, .6), sashgreen=silk('silk_ribbon', (.035, .080, .062), (.09, .16, .13), .3), ivory=linen('linen_ivory', k(iv, .97), .92, .0008, mottle=.12, ridge=.5), ivoryband=linen('linen_ivory_band', iv, .92, .0008, mottle=.10, ridge=.5, rows=(-.0125,)),
        brocade=fade_silk('silk_brocade', [(0, k(iv, 1.06)), (1, k(iv, 1.06))], (.74, .57, .36), .75), brocadeband=silk('silk_brocade_band', k(iv, 1.0), (.62, .44, .26), .55, .16), taupe=silk('silk_taupe', (.36, .30, .245), (.42, .33, .24), .25, .3), dark=linen('linen_black', (.0150, .0140, .0128), .6, .0014, sheen=.04, mottle=1.1),
        trim=satin('piping_gold', k(gd, .95)), trim2=metal('gold_rims', (.80, .58, .32), .40), satin=satin('satin_gold', gd), satinpale=satin('satin_gold_pale', (.58, .43, .27)), cloud=satin('satin_cloud', (.74, .66, .53)), cloudpale=satin('satin_cloud_pale', (.72, .63, .50)), midgold=satin('satin_gold_mid', (.50, .315, .14)), vein=pale_('gauze_vein', (.74, .80, .58), .12), bright=satin('satin_bright', k(gd, 1.15)), goldthread=thread_('gold_thread', (.84, .66, .40) if m else (.93, .85, .71)), thread=satin('tassel_ivory', (.62, .52, .40)), thread2=satin('tassel_green', (.33, .42, .30)), gilt=gilt('gilt_thread'), bootgold=metal('boot_gold', (.72, .52, .28), .46), gold=metal('gold', (.83, .60, .32), .30), gold2=metal('gold_thread_metal', (.94, .71, .42), .42),
        scale=scale_mat('scale_pearl', (.36, .34, .20), (.016, .036, .027)), scalelow=scale_mat('scale_gold', (.70, .50, .27), (.050, .044, .024)), leather=leather('boot_leather', (.0190, .0160, .0138) if m else (.020, .038, .029)), sole=leather('boot_sole', (.0125, .0104, .0090), .6), welt=leather('welt_thread', (.06, .052, .044), .7),
        jade=jade_('jade_buckle', (.07, .24, .16) if m else (.30, .44, .36), (.24, .44, .32) if m else (.50, .62, .52)), jade2=jade_('jade_pendant', (.12, .28, .20), (.32, .47, .36)), jadepale=jade_('jade_pale', (.26, .40, .32), (.52, .62, .52)), enamel=scale_mat('enamel_teal', (.13, .42, .37), (.03, .10, .09)), feather=feather_mat('feather', (1., .89, .73), (.93, .92, .79)), shaft=satin('feather_edge', (.72, .56, .34)), chiffon=fade_silk('silk_ivory', [(0, (.78, .67, .545)), (1, (.86, .75, .615))], (.95, .86, .73), 1.3), ivorysilk=silk('silk_swag', (.62, .57, .46), (.80, .74, .62), .1), ribbon=silk('silk_strip', (.055, .115, .115), (.10, .20, .19), .3), teal_silk=silk('silk_teal', (.045, .235, .215), (.12, .38, .34), .2), silkmain=fade_silk('silk_main', [(0, (.022, .046, .038)), (.36, (.035, .088, .074)), (.58, (.085, .200, .172)), (.74, (.25, .45, .38)), (.88, (.60, .70, .59)), (1, (.92, .87, .73))], (.09, .15, .12), thin=.42), silkover=fade_silk('silk_over', [(0, (.019, .036, .030)), (.45, (.026, .060, .051)), (.70, (.060, .145, .126)), (.86, (.17, .34, .295)), (1, (.46, .64, .56))], (.09, .16, .13), 1.1, thin=.40), silver=metal('silver', (.66, .60, .52), .30), pearl=leather('pearl', (.60, .55, .48), .25), gauze=fade_gauze('gauze', [(0, (.028, .100, .086)), (.42, (.055, .235, .200)), (.75, (.125, .400, .345)), (1, (.36, .62, .53))] if m else [(0, (.98, .93, .82)), (.40, (.93, .93, .83)), (.75, (.85, .90, .80)), (1, (.68, .82, .73))], (.88, .74, .50) if m else (.23, .19, .16)), paleedge=pale_('gauze_edge', (.98, .92, .78)), hemgold=pale_('hem_gold', (.86, .70, .46), .06), gauze2=gauze('gauze_under', (.40, .50, .43), .5))
def cover(s):
    """skin the clothes hide is masked, never deleted"""
    y = s.y(s.V); W = s.W; arm = sum(W[:, i] for i, n in enumerate(s.names) if 'Arm' in n or 'Hand' in n); J = s.f.J; t = np.full(len(y), 9.)
    for p, sx in (('Left', 1), ('Right', -1)): u = J[p + 'Hand'] - J[p + 'ForeArm']; m = s.V[:, 0] * sx > 0; t[m] = 1 + (s.V[m] - J[p + 'ForeArm']) @ u / (u @ u)
    nk = J['Neck'][1]; y_ = y + (0 if s.male else 10); m = np.where(arm > .5, t < s.c['ivory'][1] - .05, (y_ > 122) | ((y_ > 103) & (s.V[:, 1] > nk + .02)) | ((y_ > 104) & (np.abs(s.V[:, 0]) > .085))); b = getattr(s.f, 'body', None)
    if b is None: return
    g = b.vertex_groups.new(name='under_clothes'); g.add(np.where(m)[0].tolist(), 1, 'REPLACE'); q = b.modifiers.new('hide under clothes', 'MASK'); q.vertex_group = g.name; q.invert_vertex_group = True
def belted(s):
    """belt and the robe's lower end turn with the hips, fading above into each piece's own weights"""
    top = s.c['belt'][0][0]; hip = s.names.index('Hips')
    for n, o in s.parts.items():
        if not n.startswith(('belt', 'coat_body', 'coat_band', 'coat_trim', 'coat_seams', 'shirt_', 'robe_', 'emb_robe')) or n == 'coat_trim_cuffs': continue
        V = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', V); V = V.reshape(-1, 3); y = s.y(V); k = np.ones(len(y)) if n.startswith('belt') else ss(top - 34, top + 2, y) * ((np.abs(V[:, 0]) < .19) * 1.); W = np.zeros((len(y), len(s.names))); ix = [s.names.index(g.name) for g in o.vertex_groups]
        for v in o.data.vertices:
            for g in v.groups: W[v.index, ix[g.group]] = g.weight
        W = W / W.sum(1, keepdims=True).clip(1e-6) * (1 - k[:, None]); W[:, hip] += k; weigh(s, o, W)
def tuck_(s):
    """his crossed collars stay under what covers them: cloth nobody can see is left out, the rest is pressed below the layer above"""
    import bmesh; from mathutils.kdtree import KDTree
    P_ = s.parts; co = lambda o: (lambda q: (o.data.vertices.foreach_get('co', q), q.reshape(-1, 3).copy())[1])(np.empty(len(o.data.vertices) * 3)); moved = None
    for n, tops in (('robe_band', ('coat_body', 'coat_band')), ('robe_front', ('coat_body', 'coat_band', 'robe_band')), ('robe_under', ('coat_body', 'coat_band', 'robe_band')), ('shirt_band', ('coat_body', 'coat_band', 'robe_band')), ('shirt_front', ('coat_body', 'coat_band', 'robe_band', 'shirt_band')), ('shirt_under', ('coat_body', 'coat_band', 'robe_band', 'shirt_band'))):
        o = P_[n]; V = co(o); T = [tree_of(P_[t]) for t in tops]; new = V.copy(); cov = np.zeros(len(V), bool); low_ = 0
        for i, v in enumerate(V):
            v = Vector(v); h = s.skin.find_nearest(v); sk, nn = h[0], h[1]; best = None
            for t in T:
                r = t.ray_cast(v - nn * .016, nn, .040)
                if r[0] is not None: d = (r[0] - v).dot(nn); best = d if best is None else min(best, d)
            if best is not None:
                cov[i] = True
                if best < .0032: new[i] = np.array(v + nn * max(best - .0032, .0008 - (v - sk).dot(nn))); low_ += 1
        d_ = new - V; F_ = [p.vertices[:] for p in o.data.polygons]; tri = np.array([(f[0], f[k], f[k + 1]) for f in F_ for k in range(1, len(f) - 1)]); keep_ = relax(d_, tri, 3); d_ = np.where((np.linalg.norm(d_, axis=1) > np.linalg.norm(keep_, axis=1))[:, None], d_, keep_); o.data.vertices.foreach_set('co', (V + d_).astype(np.float32).ravel()); o.data.update()
        if n == 'robe_band': moved = (V, d_)
        op = np.where(~cov)[0]; kd = KDTree(max(1, len(op))); [kd.insert(Vector(V[i]), int(i)) for i in op]; kd.balance(); far = np.array([cov[i] and kd.find(Vector(V[i]))[2] > .010 for i in range(len(V))]) if len(op) else np.zeros(len(V), bool)
        b = bmesh.new(); b.from_mesh(o.data); b.verts.ensure_lookup_table(); gone = [f for f in b.faces if all(far[q.index] for q in f.verts)]; k = len(b.faces); bmesh.ops.delete(b, geom=gone, context='FACES'); b.to_mesh(o.data); b.free(); o.data.update(); print('  TUCK', n, 'points', len(V), 'covered', int(cov.sum()), 'pressed down', low_, 'most mm', round(float(np.linalg.norm(d_, axis=1).max()) * 1000, 1), 'hidden faces left out', len(gone), 'of', k, flush=True)
    o = P_['coat_trim']; V = co(o); kd = KDTree(len(moved[0])); [kd.insert(Vector(v), i) for i, v in enumerate(moved[0])]; kd.balance(); hit = [kd.find(Vector(v)) for v in V]; m = np.array([h[2] < .0042 for h in hit]); V[m] += moved[1][[h[1] for h in hit]][m]; o.data.vertices.foreach_set('co', V.astype(np.float32).ravel()); o.data.update()
ORDER = (('coat', bodice), ('bracers', bracers), ('trousers', pants), ('skirt', skirts), ('belt', belt), ('pendants', pendants), ('armour', armour), ('boots', boots), ('bootemb', lambda s, M: boots_(s, M)), ('veil', hipveil))
ORDER_F = (('coat', bodice), ('bracers', bracers), ('trousers', pants), ('skirt', her_skirts), ('belt', belt), ('pendants', drops), ('armour', her_shoulders), ('feathers', feathers), ('boots', boots), ('bootemb', lambda s, M: boots_(s, M)), ('veil', sleeveveil))
def dress(f, only=None, rest=True):
    c = CUT_H[f.sex]; f.stand = p = Pose(f, c['pose']); V0, J0 = f.V, f.J; W = full(f); f.V = p.go(V0, W, f.wt[0]); f.J = p.J; s = Tailor(f); s.sex = f.sex; s.c = c; s.mm = c['mm'] / 1000; s.M = M = cloths(f.sex)
    for q_ in ('gold', 'gold2', 'trim2'): [n_.inputs['Metallic'].__setattr__('default_value', .72) for n_ in M[q_].node_tree.nodes if n_.type == 'BSDF_PRINCIPLED']      # full metal only mirrors the dark room
   
    for n, g in ORDER if f.sex == 'male' else ORDER_F:
        t0 = time.time(); go_ = only is None or n in only; go_ and g(s, M); go_ and print('  MADE', f.sex, n, round(time.time() - t0, 1), flush=True)
    follow(s); belted(s)
    if s.male and 'robe_band' in s.parts: tuck_(s)
    if rest:
        for o in s.parts.values():
            n = len(o.data.vertices); w = np.zeros((n, len(s.names))); ix = [s.names.index(g.name) for g in o.vertex_groups]
            for v in o.data.vertices:
                for g in v.groups: w[v.index, ix[g.group]] = g.weight
            q = np.empty(n * 3); o.data.vertices.foreach_get('co', q); o.data.vertices.foreach_set('co', p.back(q.reshape(-1, 3), w, s.names).astype(np.float32).ravel()); o.data.update()
    cover(s)
    if rest: f.V, f.J = V0, J0
    return s
