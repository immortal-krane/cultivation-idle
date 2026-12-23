"""Heights along a line through a kit model, drawn and solid: python profile.py <kit> <model> x0 y0 x1 y1 [step]"""
import sys
import numpy as np
import measure as M
import glob, os
kit, name = sys.argv[1:3]
x0, y0, x1, y1 = map(float, sys.argv[3:7])
step = float(sys.argv[7]) if len(sys.argv) > 7 else 0.25
d, s = [], []
for f in [kit + '/' + name + '.glb'] + (glob.glob(kit + '/' + name[:-4] + 'Room*.glb') if name.endswith('Open') else []):
    a, b = M.load(f)
    d += a; s += b
D = M.Field(np.concatenate([t for _, t in d])); H = M.Field(np.concatenate([t for _, t in s]) if s else np.zeros((0, 3, 3)))
n = int(np.hypot(x1 - x0, y1 - y0) / step + 0.5)
print(name)
for k in range(n + 1):
    x, y = x0 + (x1 - x0) * k / n + 0.003, y0 + (y1 - y0) * k / n + 0.003
    up = lambda F: ' '.join('%.2f%s' % (z, '' if q > 0.3 else 'v') for z, q in sorted(set(zip(*(v.round(2) for v in F.at(x, y))))))
    print('%6.2f %6.2f | drawn %-60s | solid %s' % (x, y, up(D)[:110], up(H)[:90]))
