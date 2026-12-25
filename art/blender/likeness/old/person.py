"""make(sex) -> dict of objects: the MakeHuman base bent to the measured head, with eyes, teeth, tongue."""
import glob, json, numpy as np
from lib import *
from refs import *
MACRO = dict(male=dict(gender=1.0, age=.5, muscle=.66, weight=.47, height=.62, proportions=.9), female=dict(gender=0.0, age=.5, muscle=.52, weight=.44, height=.62, proportions=.9, cupsize=.45, firmness=.6))
RACE = dict(male=dict(asian=.6, caucasian=.4, african=0.), female=dict(asian=.7, caucasian=.3, african=0.))

def mq(a, b, c=6.): return np.sqrt(((a[:, None] - b[None]) ** 2).sum(-1) + c * c)
def rbf(src, dst, pts, lam=.6, c=9.):
    """scalar offsets known at src (mm) spread smoothly to pts"""
    n = len(src); A = -mq(src, src, c); A[np.arange(n), np.arange(n)] += lam
    P = np.c_[np.ones(n), src / 100]; M = np.block([[A, P], [P.T, np.zeros((4, 4))]])
    w = np.linalg.solve(M, np.r_[dst, np.zeros(4)])
    out = np.empty(len(pts))
    for i in range(0, len(pts), 4000): q = pts[i:i + 4000]; out[i:i + 4000] = -mq(q, src, c) @ w[:n] + np.c_[np.ones(len(q)), q / 100] @ w[n:]
    return out
def curve(pairs, f):
    x, y = np.array(pairs).T; m = np.gradient(y, x); i = np.clip(np.searchsorted(x, f) - 1, 0, len(x) - 2); h = x[i + 1] - x[i]; t = (f - x[i]) / h
    return (2*t**3-3*t**2+1)*y[i] + (t**3-2*t**2+t)*h*m[i] + (-2*t**3+3*t**2)*y[i+1] + (t**3-t**2)*h*m[i+1]

SMOOTH = 8
RIDGE = 260.   # how strongly the library's shapes are held back; low values make old, lumpy faces
def shapes():
    """MakeHuman's own face shapes, left and right joined: name -> (vertices, offsets in mm, Blender axes)"""
    import gzip, os; out = {}; root = BASE + '/mpfb-src/data/targets/'
    skip = ('ear-', 'asym', 'head-age', 'eye-bag-height', 'trans-in', 'trans-out', 'neck-', 'head-trans', 'head-angle', 'double')
    for d in ('cheek', 'chin', 'eyebrows', 'eyes', 'forehead', 'head', 'mouth', 'nose'):
        for f in sorted(os.listdir(root + d)):
            nm = f.split('.')[0]
            if not f.endswith('.gz') or (any(q in nm for q in skip) and 'eye-trans' not in nm): continue
            key = nm[2:] if nm[:2] in ('l-', 'r-') else nm
            for ln in gzip.open(root + d + '/' + f, 'rt'):
                q = ln.split()
                if len(q) == 4 and q[0].isdigit(): x, y, z = map(float, q[1:]); out.setdefault(key, {})[int(q[0])] = (x * 100, -z * 100, y * 100)
    return {k: (np.array(list(v)), np.array(list(v.values()))) for k, v in out.items()}
def nnls(A, y, ridge, hi, it=6000):
    """least squares, every weight between 0 and hi, with a pull towards 0"""
    G = A.T @ A + np.diag(ridge); g = A.T @ y; L = np.linalg.eigvalsh(G)[-1]; w = np.zeros(len(g)); v = w.copy(); t = 1.
    for _ in range(it): n = np.clip(v - (G @ v - g) / L, 0, hi); t2 = (1 + math.sqrt(1 + 4 * t * t)) / 2; v = n + (t - 1) / t2 * (n - w); w, t = n, t2
    return w

def head_fit(b, sex, report=True):
    r = REF[sex]; k = r['k']; me = b.data; n = len(me.vertices)
    V = np.empty(n * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3) * 1000   # mm
    raw = V.copy(); gname = {g.index: g.name for g in b.vertex_groups}
    member = {}
    for v in me.vertices:
        for g in v.groups: member.setdefault(gname[g.group], []).append(v.index)
    body = np.array(member['body']); top = V[body, 2].max()
    le = np.array(member['helper-l-eye']); re_ = np.array(member['helper-r-eye']); ec = (V[le].max(0) + V[le].min(0)) / 2; er = (V[le].max(0) - V[le].min(0)).max() / 2
    z0 = ec[2]; Z = lambda y: z0 + (r['eye_y'] - y) * k
    thr = MID['throat']; p0 = r['prof']['throat'][0] - (-V[thr, 1]) / k; F = lambda x: -(x - p0) * k      # Blender y
    cons = {0: [], 1: [], 2: []}      # axis -> (vertex, target)
    def put(i, x=None, y=None, z=None):
        for a, t in enumerate((x, y, z)):
            if t is not None: cons[a].append((i, t))
    for nm, i in MID.items(): px, py = r['prof'][nm]; put(i, 0, F(px), Z(py) if nm not in ('stom', 'uplip', 'lowlip') else None)
    for nm, i in FMID.items(): put(i, None, None, Z(r['front'][nm][1]))
    for nm, i in SIDE.items(): hx, py = r['front'][nm]; put(i, hx * k, None, Z(py))
    put(SIDE['corner'], y=F(r['cornerF'])); put(SIDE['alar'], y=F(r['alarF']))
    # eyes: ball first, lids lie on it
    R = 12.2 if sex == 'male' else 11.9; c = np.array([r['iris'] * k, F(r['cornea']) + R, Z(r['eye_y'])])
    x0, x1 = r['inner'] * k, r['outer'] * k; X0, X1 = V[INNER, 0], V[OUTER, 0]
    def on(x, z, gap): d = R * R - (x - c[0]) ** 2 - (z - c[2]) ** 2; return c[1] - math.sqrt(max(d, (R * .35) ** 2)) - gap
    for ids, cv in ((UP, r['upper']), (LOW, r['lower'])):
        for i in ids:
            f = float(np.clip((V[i, 0] - X0) / (X1 - X0), 0, 1)); x = x0 + f * (x1 - x0); z = Z(float(curve(cv, f)) + (r['lid'][0] if ids is UP else -r['lid'][1]) * math.sin(math.pi * f) ** .6); put(i, x, on(x, z, 1.1), z)
    z = Z(r['upper'][0][1]); put(INNER, x0, on(x0 + 3, z, .6), z); z = Z(r['upper'][-1][1]); put(OUTER, x1, on(x1 - 1.5, z, .8), z)
    E_ = r['ear']
    for nm, i in EAR.items(): px, py = E_[nm]; put(i, None, F(px), Z(py))
    put(EAROUT, r['earout'][0] * k, None, Z(r['earout'][1])); put(EAR['lobe'], x=r['lobex'] * k); put(EAR['front'], x=(r['contour'][0][1] + 5) * k)
    # face outline seen from the front: widest skin vertex at each height of the raw head
    ears = set(member['ears']); raws = [(REFY, V[MID[m], 2]) for m, REFY in ((m, r['prof'][m][1]) for m in ('nasion', 'subn', 'stom', 'mental', 'menton'))]
    ys, zs = np.array(sorted(raws)).T
    cand = np.array([i for i in body if i not in ears and V[i, 0] > 5 and V[i, 2] > V[MID['menton'], 2] - 5 and -V[i, 1] > -V[EAR['front'], 1] - 8])
    used = []
    for y, hw in r['contour']:
        zz = float(np.interp(y, ys, zs)) if y >= ys[0] else V[132, 2] + (ys[0] - y) * k
        near = cand[(np.abs(V[cand, 2] - zz) < 5.5) & (-V[cand, 1] > np.interp(y, [330, 341, 361, 380, 397], [50, 66, 80, 100, 114]))]; i = int(near[np.argmax(V[near, 0])])
        if i not in used: used.append(i); put(i, hw * k, None, Z(y))
    # the flesh beside the centre line goes forward or back with it, or the nose turns into a blade
    front = np.array([i for i in body if 2.5 < V[i, 0] < 13 and -V[i, 1] > 95])
    have = {i for i, _ in cons[1]}
    for nm in ('f1', 'f2', 'f3', 'glab', 'nasion', 'b1', 'b2', 'b3', 'tip', 'infra', 'subn', 'phil', 'uplip', 'lowlip', 'mental', 'pog', 'men0'):
        m = MID[nm]; dy = F(r['prof'][nm][0]) - V[m, 1]
        for want, w in ((4, 1.), (8, .93), (12, .8)):
            q = front[np.argmin((np.abs(V[front, 2] - V[m, 2]) * 1.5 + np.abs(V[front, 0] - want) * 2 - (-V[front, 1]) * .15))]; q = int(q)
            if q not in have: have.add(q); put(q, y=V[q, 1] + dy * w)
    # skull and neck
    def nearest(p, pool=body): return int(pool[np.argmin(((V[pool] - p) ** 2).sum(1))])
    mid = body[np.abs(V[body, 0]) < .5]; crown = int(mid[np.argmax(V[mid, 2])]); occ = int(mid[np.argmax(np.where(V[mid, 2] > top - 170, V[mid, 1], -1e9))])
    put(crown, 0, None, z0 + r['crown']); put(occ, 0, F(r['prof']['glab'][0]) + r['length'], Z(r['eye_y']) + 18)
    sk = body[(V[body, 2] > z0 + 25)]; s = int(sk[np.argmax(V[sk, 0])]); put(s, r['cran'], None, z0 + 45)
    lo = body[V[body, 2] < top - 320]; rng = np.random.default_rng(2); lo = lo[V[lo, 2] > top - 480]; anchors = rng.choice(lo, 90, replace=False)
    pts = np.array(sorted({i for a in cons.values() for i, _ in a}))
    nz = V[MID['menton'], 2]
    for drop, add in ((22, 0), (34, 1.5)):
        nk = body[(np.abs(V[body, 2] - (nz - drop)) < 6) & (V[body, 0] < 78)]; ni = int(nk[np.argmax(V[nk, 0])]); put(ni, r['neck'][0] * k + add)
    # 1. the library's shapes, chosen together to come as near the measures as they can; 2. the bend for the rest
    sh = shapes(); names = list(sh); rows, want, wt = [], [], []
    U = np.zeros((len(names), n, 3), np.float32)
    for q, nm in enumerate(names): U[q, sh[nm][0]] = sh[nm][1]
    for a in range(3):
        for i, t in dict(reversed(cons[a])).items(): rows.append(U[:, i, a]); want.append(t - V[i, a]); wt.append(1.)
    Am = np.array(rows, np.float64); y = np.array(want); mv = np.c_[Am, np.repeat(np.eye(3), [len(dict(cons[a])) for a in range(3)], axis=0)]
    ne = len(names); sg = np.r_[np.arange(ne), ne + np.arange(3), ne + np.arange(3)]; Af = np.c_[mv, -mv[:, ne:]]
    w = nnls(Af, y, np.r_[np.full(ne, RIDGE), np.full(6, .5)], np.r_[np.full(ne, .55), np.full(6, 40.)])
    V = V + np.tensordot(w[:ne], U, 1).astype(float); shift = w[ne:ne + 3] - w[ne + 3:]
    left = y - Af @ w; print('SHAPES', sex, 'before', round(float(np.abs(y).mean()), 2), 'mm, after shapes', round(float(np.abs(left).mean()), 2), 'mm; used', sorted([(round(float(x), 2), nm) for x, nm in zip(w, names) if x > .15], reverse=True)[:14])
    U = None
    # 2. the bend: solve, spread through the skin, measure what is left, and again, so that smoothing never costs the outline
    res = {}; E = np.empty(len(me.edges) * 2, np.int64); me.edges.foreach_get('vertices', E); E = E.reshape(-1, 2); deg = np.bincount(E.ravel(), minlength=n)[:, None].clip(1)
    for a in range(3): ids = {}; [ids.setdefault(i, t) for i, t in cons[a]]; res[a] = (list(ids), [ids[i] for i in ids])
    Q = V.copy()
    for turn in range(7):
        D = np.zeros((n, 3))
        for a in range(3):
            S, T_ = [], []
            for i, t in zip(*res[a]):
                S.append(V[i]); T_.append(t - Q[i, a])
                if abs(V[i, 0]) > .5: S.append(V[i] * [-1, 1, 1]); T_.append((t - Q[i, a]) * (-1 if a == 0 else 1))
            S = np.array(S + list(V[anchors])); T_ = np.array(T_ + [0] * len(anchors)); keep = np.unique(S.round(2), axis=0, return_index=True)[1]; D[:, a] = rbf(S[keep], T_[keep], V)
        for _ in range(max(2, SMOOTH - turn)):
            A = np.zeros((n, 3)); np.add.at(A, E[:, 0], D[E[:, 1]]); np.add.at(A, E[:, 1], D[E[:, 0]]); D += (A / deg - D) * .6
        Q += D
    D = Q - V
    fall = np.clip((V[:, 2] - (top - 400)) / 110, 0, 1); fall = fall * fall * (3 - 2 * fall)
    W = V + D * fall[:, None]
    for ids, sx in ((le, 1), (re_, -1)):
        o = (V[ids].max(0) + V[ids].min(0)) / 2; W[ids] = (V[ids] - o) * (R / er) + c * [sx, 1, 1]
    # keep skin outside the balls
    for sx in (1, -1):
        d = W[body] - c * [sx, 1, 1]; l = np.linalg.norm(d, axis=1); bad = (l < R + .45) & (l > 3) & (d[:, 1] < -2)
        W[body[bad]] = c * [sx, 1, 1] + d[bad] / l[bad, None] * (R + .45)
    me.vertices.foreach_set('co', (W / 1000).ravel()); me.update()
    if report:
        hw = 2 * r['contour'][1][1] * k; err = [(abs(W[i, a] - t), a, i) for a in res for i, t in zip(*res[a])]; e = np.array([x[0] for x in err])
        print(f'FIT {sex}: {len(e)} measures, mean {e.mean():.2f} mm, worst {e.max():.2f} mm = {100*e.max()/hw:.2f}% of head width; worst five', [(round(x[0], 2), 'xyz'[x[1]], int(x[2])) for x in sorted(err)[-5:]])
    return dict(eye=c, R=R, z0=z0, p0=p0, k=k)

def make(sex, assets=True):
    H, T, O, R = mpfb(); d = T.get_default_macro_info_dict(); d.update(MACRO[sex]); d['race'] = RACE[sex]
    b = H.create_human(macro_detail_dict=d); T.bake_targets(b); info = head_fit(b, sex); got = dict(body=b, info=info)
    if assets:
        for kind, f in (('Eyes', 'eyes/high-poly/high-poly.mhclo'), ('Teeth', 'teeth/teeth_base/teeth_base.mhclo'), ('Tongue', 'tongue/tongue01/tongue01.mhclo')):
            got[kind.lower()] = H.add_mhclo_asset(MH + '/' + f, b, asset_type=kind, subdiv_levels=1)
        import eyes; eyes.dress_eyes(got['eyes'], info)
        import skin; skin.dress(b, sex, glob.glob(f'{MH}/skins/young_asian_{sex}/*.png')[0], info)
    b.modifiers.new('sub', 'SUBSURF').render_levels = 2
    return got
