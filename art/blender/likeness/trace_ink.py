"""Trace the gold sewing on his ivory panel off the High sheet: darker, yellower lines than the silk round them, thinned to their middles and followed into strokes (sheet px).
bash run.sh trace_ink.py  ->  ink_high.py (INK = [(points, width px)])"""
import bpy, numpy as np, os
HERE = os.path.dirname(os.path.abspath(__file__)); im = bpy.data.images.load(os.path.join(HERE, '../../../ModelReferences/PlayerConcepts/Stages/male-04-high.png')); w, h = im.size; A = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1, :, :3]
x0, x1, y0, y1, K = 236, 278, 202, 406, 5; C = A[y0:y1, x0:x1]
def blur(Z, s): r = int(3 * s + 1); k = np.exp(-(np.arange(-r, r + 1) / s) ** 2 / 2); k /= k.sum(); Z = np.apply_along_axis(lambda a: np.convolve(np.pad(a, r, mode='edge'), k, 'valid'), 0, Z); return np.apply_along_axis(lambda a: np.convolve(np.pad(a, r, mode='edge'), k, 'valid'), 1, Z)
def up(Z):      # smooth enlargement
    n, m = Z.shape; yi, xi = np.arange(n * K) / K - .5 + .5 / K, np.arange(m * K) / K - .5 + .5 / K; Z = np.stack([np.interp(yi, np.arange(n), Z[:, j]) for j in range(m)], 1); Z = np.stack([np.interp(xi, np.arange(m), r) for r in Z]); return blur(Z, K * .45)
ink = 1.2 * (C[..., 0] - C[..., 2]) - .55 * C.mean(-1); D = up(ink); D = D - blur(D, K * 2.2); Y, X = np.meshgrid(y0 + np.arange(D.shape[0]) / K, x0 + np.arange(D.shape[1]) / K, indexing='ij')
L = np.interp(Y, [204, 296, 300, 338, 342, 400], [254.5, 253.4, 252.6, 253.6, 243.4, 240.8]); R = np.interp(Y, [204, 255, 300, 345, 400], [261.6, 264.4, 267., 269.2, 271.6]); ok = (X > L) & (X < R) & (Y > 206) & (Y < 398)
B = (D > np.percentile(D[ok], 61)) & ok
def thin(B):
    B = np.pad(B, 1).astype(np.uint8)
    while True:
        n0 = B.sum()
        for st in (0, 1):
            P = [np.roll(B, s, (0, 1)) for s in ((1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1), (0, 1), (1, 1))]; N = sum(p.astype(int) for p in P); T = sum(((P[i] == 0) & (P[(i + 1) % 8] == 1)).astype(int) for i in range(8)); a, b = (P[0] * P[2] * P[4], P[2] * P[4] * P[6]) if st == 0 else (P[0] * P[2] * P[6], P[0] * P[4] * P[6]); B = np.where((B == 1) & (N >= 2) & (N <= 6) & (T == 1) & (a == 0) & (b == 0), 0, B)
        if B.sum() == n0: return B[1:-1, 1:-1].astype(bool)
T = thin(B); S = {tuple(p) for p in np.argwhere(T)}; nb = lambda p: [(p[0] + a, p[1] + b) for a, b in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)) if (p[0] + a, p[1] + b) in S]; out = []
while S:
    p = min(S, key=lambda q: (len(nb(q)) != 1, q)); path = [p]; S.discard(p); d = None
    while True:
        q = nb(path[-1])
        if not q: break
        if len(path) > 4: d = np.subtract(path[-1], path[-5]); q.sort(key=lambda z: -np.dot(np.subtract(z, path[-1]), d) / np.hypot(*np.subtract(z, path[-1])))
        path.append(q[0]); [S.discard(z) for z in q]
    if len(path) < 1.5 * K: continue
    P = np.array(path, float)
    for _ in range(10): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
    P = P[np.unique(np.r_[np.arange(0, len(P), 5), len(P) - 1])]; out.append(([(round(float(x0 + x / K), 2), round(float(y0 + y / K), 2)) for y, x in P], round(.95 + min(.6, len(path) / 120), 2)))
open(os.path.join(HERE, 'ink_high.py'), 'w', newline='\n').write('"""Gold sewing on his ivory panel, followed off Stages/male-04-high.png by trace_ink.py (sheet px, width px)."""\nINK = ' + repr(out) + '\n'); print('INK', len(out), 'strokes', round(sum(np.linalg.norm(np.diff(np.array(p), axis=0), axis=1).sum() for p, _ in out)), 'px long')
