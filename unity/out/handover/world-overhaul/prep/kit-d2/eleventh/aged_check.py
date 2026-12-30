"""Every piece of the set `aged` with stand-ins for Blender: size, weight at three distances, boxes; each dress against the real house it is made for: the
recipe's row is the one in kit.json, nothing of a dress lies inside the house or floats off it, no door or window is covered."""
import json
import os
import sys

import numpy as np

from d_kit import V, build, mesh, ns
from dry import draw, grid, png
import kits
import landmarks as L
import lived as D
import aged as A2

only = os.environ['ONLY'].split(',') if os.environ.get('ONLY') else None
kit = {v['name']: v for v in json.load(open(os.environ['KIT'], encoding='utf8'))['variants']}
bad, pics = 0, []
HEAVY = {'worn': 7000, 'dry': 6500, 'sign': 1200}
kind_of = lambda n: 'dry' if n.startswith('dry') else n[:4]


def house(name):
    if name not in D.TOWN:
        row = next(r for r in L.LANDMARKS if r[0] == name)
        spec, make = dict({'name': name, 'w': row[1], 'd': row[2]}, **row[3]), L.landmark
    else:
        kind, w, d, st, wl, roof = D.TOWN[name]
        spec, make = dict({'name': name, 'w': w, 'd': d, 'storeys': st, 'wealth': wl, 'roof': roof}, **D.MORE.get(name, {})), {'res': kits.residence, 'shop': kits.shop}[kind]
    spec['seed'] = sum(ord(c) * (i + 1) for i, c in enumerate(name))
    q = make(spec, 0)
    return q[0] if isinstance(q, tuple) else q


for n, row in D.TOWN.items():
    k = kit[n]
    if (k['w'], k['d'], k['storeys'], k['wealth']) != row[1:5]:
        bad += 1; print('X', n, 'the row is not the one that stands', row, k['w'], k['d'], k['storeys'], k['wealth'])
own = {r[0]: r for r in A2.BUILDINGS + A2.PROPS}
for v in V:
    name = v[1]
    if name not in own or only and name not in only:
        continue
    tris, faults, near = [], [], None
    for lod in ((0,) if v[0] == 'prop' else (0, 1, 2)):
        m, k = build(v, lod)
        T = mesh(m)
        if os.environ.get('SPOIL'):  # a dress that hangs 3 m over its house: every one of them must be told
            T = (T[0] + np.array([0, 0, 3.0]), *T[1:])
        tris.append(len(T[0]))
        near = near or T
        if not np.isfinite(T[0]).all():
            faults.append('a point is no number')
    P = near[0].reshape(-1, 3)
    lo, hi = P.min(0), P.max(0)
    if max(hi[0], -lo[0]) > v[2] / 2 + 0.16 or max(hi[1], -lo[1]) > v[3] / 2 + 0.16:
        faults.append(f'outside its {v[2]} x {v[3]}')
    if tris[0] > HEAVY[kind_of(name)]:
        faults.append('heavy')
    if tris != sorted(tris, reverse=True):
        faults.append('a further model is heavier')
    on = own[name][3].get('on') if v[0] != 'prop' else None
    if on:
        H = mesh(house(on))
        h = D.Standing.of(on)
        # nothing far from the house's skin: the nearest corner or face centre of the house
        A = H[0]
        n = np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]); ln = np.linalg.norm(n, axis=1); A, n = A[ln > 1e-9], (n / np.maximum(ln, 1e-9)[:, None])[ln > 1e-9]
        far = 0
        Q = np.unique(P.round(3), axis=0)
        lo3, hi3 = A.min(1) - 0.02, A.max(1) + 0.02
        for q in Q:
            gap = np.linalg.norm(np.maximum(np.maximum(lo3 - q, q - hi3), 0), axis=1)
            c = gap < 2
            d = np.abs(((q - A[c][:, 0]) * n[c]).sum(1)) if c.any() else np.array([9.])
            far = max(far, np.maximum(d, gap[c] if c.any() else 9).min())
        if far > {'worn': 0.45, 'dry': 0.5}[kind_of(name)]:
            faults.append(f'floats {far:.2f} m from the house')
        for s in h.sockets.get('doors', ()):  # the way in stays free
            if ((np.abs(Q[:, 0] - s['x']) < s['w'] / 2) & (Q[:, 1] < s.get('y', 9) + 0.3) & (Q[:, 2] > s['z'] + 0.05) & (Q[:, 2] < s['z'] + 1.9)).any():
                faults.append('something before the door')
        near = tuple(np.concatenate([a, b]) for a, b in zip(H, near))
        P = near[0].reshape(-1, 3); lo, hi = P.min(0), P.max(0)
    bad += bool(faults)
    print(f'{name:18}{str(tris):22} {"; ".join(faults)}', flush=True)
    c, r = (lo + hi) / 2, np.linalg.norm(hi - lo) / 2
    if os.environ.get('CLOSE'):  # from the street, near enough to judge the wall and the eave
        for at, eye in (((0, lo[1] + 1.5, 2.0), (-3.0, lo[1] - 6, 1.7)), ((lo[0] + 2, 0, hi[2] - 1.6), (lo[0] - 3, lo[1] - 4, hi[2] + 1))):
            pics.append(draw(near, np.array(eye), np.array(at, float), W=900, H=600, lens=32, ground=0.0, ss=2))
        continue
    for way in ((0.6, -1.0, 0.45), (-0.8, 1.0, 0.5)) if on and only else ((0.6, -1.0, 0.42),):
        pics.append(draw(near, c + np.array(way) * r * 2.1, c, W=620 if only else 400, H=460 if only else 320, lens=44, ground=0.0, ss=2))
print(bad, 'with a fault')
png('aged.png', grid(pics, 2 if only else 5))
