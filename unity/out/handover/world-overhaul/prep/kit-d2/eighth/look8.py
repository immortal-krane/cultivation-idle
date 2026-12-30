"""Pictures of the rebuilt forge and rooms on paper; run in try.sh's folder `new` after it. Each: which model, from where, to where, lens."""
import os
import pickle

import numpy as np

from d_kit import V, build, mesh  # noqa: E402  (names its colours)
from dry import draw, grid, png  # noqa: E402

look = pickle.load(open('saved.pkl', 'rb'))[1]
fire = None
if os.path.exists('fire.pkl'):
    fire = pickle.load(open('fire.pkl', 'rb'))
F = look['artifactForge', 0]
if fire:
    T = fire[0] + np.array((2.7, 1.24, 0.9))
    F = tuple(np.concatenate([a, b]) for a, b in zip(F, (T, *fire[1:])))
lamp = [(2.7, 0.9, 1.6, 7, (1, .6, .3), 1.6), (-2, -2, 3.6, 10, (1, .85, .65), 1.3), (1, -4, 3.8, 12, (.9, .95, 1), 1.0)]
IN = dict(sunp=0, ambient=(.34, .34, .36), W=700, H=520)
pics = [draw(F, (4.0, -3.2, 2.3), (1.3, 0.8, 1.1), lens=26, lights=lamp, **IN), draw(F, (2.5, -1.6, 1.7), (2.75, 1.6, 1.35), lens=30, lights=lamp, **IN), draw(look['artifactForge', 0], (3.3, -0.7, 1.7), (2.7, 1.8, 1.35), lens=30, lights=lamp, **IN),
        draw(F, (1.4, -1.9, 1.9), (0.15, -0.2, 0.95), lens=38, lights=lamp, **IN), draw(F, (-1.6, 0.6, 1.9), (-2.0, 3.8, 1.25), lens=24, lights=lamp, **IN), draw(F, (-3.2, -2.6, 2.2), (-4.9, 0, 0.7), lens=30, lights=lamp, **IN)]
R = dict(sunp=0, ambient=(.5, .5, .52), W=700, H=520)
A = look['auctionHouseRoom0', 0]
c = A[0].reshape(-1, 3).max(0)
json_ = lambda n, *v: draw(look[n, 0], *v[:2], lens=v[2], lights=[(v[0][0], v[0][1], v[0][2] + 0.6, 9, (1, .9, .75), 0.9)], **R)  # noqa: E731
HAVE = {n[0]: (x[0].reshape(-1, 3).min(0).round(2), x[0].reshape(-1, 3).max(0).round(2)) for n, x in look.items() if n[1] == 0}
for n, q in HAVE.items():
    print(n, *q)
b, z = c[1], 0
from dry import np as _  # noqa: E402,F401
row = {v[1]: v for v in V}
up = A[0].reshape(-1, 3).min(0)[2]
pics += [json_('auctionHouseRoom0', (0.6, b - 4.2, up + 2.7), (2.6, b - 1.3, up + 1.0), 32), json_('auctionHouseRoom0', (-1.6, b - 4.0, up + 2.5), (-2.9, b - 1.3, up + 0.95), 34), json_('auctionHouseRoom0', (-7.2, b - 3.2, up + 2.0), (-9.6, b - 0.5, up + 0.4), 30)]
q = look['teahouseRoom0', 0][0].reshape(-1, 3)
f = q.min(0)[2]
pics += [json_('teahouseRoom0', (-0.6, q.max(0)[1] - 3.6, f + 2.3), (-1.4, q.max(0)[1] - 0.3, f + 1.2), 26)]
q = look['sectHallRoom0', 0][0].reshape(-1, 3)
pics += [json_('sectHallRoom0', (0, q.min(0)[1] + 0.6, q.min(0)[2] + 2.0), (4.8, q.max(0)[1] - 2.0, q.min(0)[2] + 1.7), 20)]
q = look['sectDormGreenRoom0', 0][0].reshape(-1, 3)
rack = next(k for k in [0])
pics += [json_('sectDormGreenRoom0', (0, q.min(0)[1] + 0.7, q.min(0)[2] + 2.0), (3.0, q.max(0)[1], q.min(0)[2] + 0.9), 18)]
png('look8.png', grid(pics, 3))
