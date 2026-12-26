"""save: builds every room and the pieces the outside look named, and keeps what the game goes by. judge <old>: compares with the same from before."""
import json
import os
import pickle
import sys

import numpy as np

WHAT, OLD = sys.argv[1], sys.argv[-1]
from d_kit import V, build, mesh  # noqa: E402
from dry import draw, grid, png  # noqa: E402

KIT = json.load(open(os.environ['KIT']))
SHEET = set(KIT['materials'])
NAMED = ('artifactForge', 'goodsJars')
out, look = {}, {}
for v in V:
    if v[0] == 'room' or v[1] in NAMED:
        for lod in ((0, 1, 2) if v[1] == 'artifactForge' else (0,)):
            m, k = build(v, lod)
            T = mesh(m)
            P = T[0].reshape(-1, 3)
            out[v[1], lod] = dict(n=len(T[0]), lo=P.min(0), hi=P.max(0), goes={q: k.get(q) for q in ('cols', 'boxes', 'spots', 'lights', 'use', 'doors')}, mats={q.name for q in m.mats}, sum=float(np.abs(P).sum()), ok=bool(np.isfinite(P).all()))
            if v[1] in ('artifactForge', 'goodsJars', 'auctionHouseRoom0', 'teahouseRoom0', 'sectHallRoom0', 'sectDormGreenRoom0'):
                look[v[1], lod] = T
if WHAT == 'save':
    pickle.dump((out, look), open('saved.pkl', 'wb'))
    print('built', len(out))
    sys.exit()
old, before = pickle.load(open(OLD, 'rb'))
bad, touched = 0, []
assert set(old) == set(out)
for n, a in out.items():
    b, faults = old[n], []
    if json.dumps(a['goes']) != json.dumps(b['goes']):
        faults.append('what one bumps into, or where people stand, is not as it was')
    if a['mats'] - SHEET:
        faults.append(f'colours the shared sheet has not: {sorted(a["mats"] - SHEET)}')
    if not a['ok']:
        faults.append('a point is no number')
    if (b['lo'] - a['lo'] > 0.02).any() or (a['hi'] - b['hi'] > 0.02).any():
        faults.append(f'it reaches further than it did: {a["lo"].round(2)} {a["hi"].round(2)} from {b["lo"].round(2)} {b["hi"].round(2)}')
    if a['n'] != b['n'] or abs(a['sum'] - b['sum']) > 1e-3:
        touched.append(n)
        if a['n'] > max(35000, b['n']) or a['n'] > b['n'] * 1.9:
            faults.append('heavy')
        print(f'{n[0]:26}{n[1]} {b["n"]:6} -> {a["n"]:6}  {"; ".join(faults)}')
    elif faults:
        print(n, faults)
    bad += bool(faults)
print(len(out), 'built,', len(touched), 'changed,', bad, 'with a fault')
