"""Every model of the full build as it was at a commit and as it is now. save (PART=k/n: only that part of the models, kept in all.k.pkl; the stand-ins never let go of memory, so each part is a run of its own), then judge <old>: which ones changed, in shape or in what the game goes by."""
import json
import os
import pickle
import sys

import numpy as np

WHAT, OLD = sys.argv[1], sys.argv[-1]
from d_kit import V, build, mesh  # noqa: E402

SHEET = set(json.load(open(os.environ['KIT']))['materials'])
k, n = (int(q) for q in os.environ.get('PART', '0/1').split('/'))
out = {}
for v in V[k::n] if WHAT == 'save' else ():
    for lod in range(3):
        m, goes = build(v, lod)
        T = mesh(m)[0]
        out[v[1], lod] = (len(T), float(np.abs(T).sum()), T.reshape(-1, 3).min(0).round(3).tolist(), T.reshape(-1, 3).max(0).round(3).tolist(),
                          json.dumps({q: goes.get(q) for q in ('cols', 'boxes', 'spots', 'lights', 'use', 'doors', 'storeys')}, default=str), sorted(q.name for q in m.mats))
if WHAT == 'save':
    pickle.dump(out, open(f'all.{k}.pkl', 'wb')); sys.exit()
old = {}
for k in range(n):
    out.update(pickle.load(open(f'all.{k}.pkl', 'rb'))); old.update(pickle.load(open(f'{OLD}/all.{k}.pkl', 'rb')))
print(len(old), 'before,', len(out), 'now; new:', sorted({n for n, _ in out} - {n for n, _ in old}), 'gone:', sorted({n for n, _ in old} - {n for n, _ in out}))
said = {}
for n, a in out.items():
    b = old.get(n)
    if set(a[5]) - SHEET and not (b and set(b[5]) - SHEET):
        said.setdefault(n[0], []).append(f'lod {n[1]}: colours the shared sheet has not: {sorted(set(a[5]) - SHEET)}')
    if b and (a[0] != b[0] or abs(a[1] - b[1]) > 1e-3 or a[4] != b[4]):
        said.setdefault(n[0], []).append(f'lod {n[1]}: {b[0]} -> {a[0]}' + ('' if a[4] == b[4] else ', and what the game goes by') + ('' if a[2:4] == b[2:4] else ', and its size'))
for n, w in sorted(said.items()):
    print(n, '; '.join(w))
print(len(said), 'models are not as they were')
