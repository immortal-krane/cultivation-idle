"""plies.py female: the middle line and thickness of every cord in her Early plaits, for the light model (game.py). Writes <sex>-plies.npz"""
import sys; from lib import *; from body import *; import numpy as np, groom, early_hair, high_hair
sex = sys.argv[-1]; clean(); f = build(sex); f.HN = f.N; E = (high_hair.High if STAGE == 'high' else early_hair.Early)(f); got = {}; coil = E.coil
def keep(q, k, bun, tie, ax, rng): got['dome'] = (tie - ax * 1 * E.U, ax); return coil(q, k, bun, tie, ax, rng)
E.coil = keep; groom.groom(f, E); d = {}; world = lambda A: np.stack([f.X(A[0]), f.X(A[0] + A[1]) - f.X(A[0]), f.X(A[0] + A[2]) - f.X(A[0])]); n = len(E.plies); print('PLIES', sex, n)
for i, A in enumerate(E.plies): d[('bun' if A.shape[1] == 3000 else 'side') + str(i)] = world(A)
t, ax = got['dome']; a1 = np.array([1., 0, 0]); a2 = np.cross(ax, a1); o = f.X(t); d['dome'] = np.stack([o, f.X(t + a1 * 1.13 * 15.5 * E.U) - o, f.X(t + a2 * 15.5 * E.U) - o, f.X(t + ax * (16 * .68 if STAGE == 'high' else 16) * E.U) - o]); np.savez(f'{OUT}/{sex}/{STAGE}/{sex}-plies.npz', **d); print('PLIES saved', {k: v.shape for k, v in d.items()})
