"""The Blood Moon Palace's moon gate (docs/map-sheets/blackwind-marsh.md, number 2): a great ring of
stone you walk through, set in a short length of the palace wall, about 16 m from end to end.

The ring is cut level with the ground where you walk, its inner face red lacquer, a gilt band round
its outer edge, a small tiled roof over its crown, and a red lantern either side of the way through.
The front faces -Y; the way through runs along Y.
"""
import math

import kit
import parts as P
import palace as B

R_IN, R_OUT, CZ, DEPTH = 4.2, 6.6, 3.6, 2.4


def arc(r, n):
    """Points round a circle about (0, CZ), from where it meets the ground on one side, over the top, to the other."""
    a0 = math.asin(max(-1.0, -CZ / r))
    a1 = math.pi - a0
    return [(r * math.cos(a0 + (a1 - a0) * t / n), CZ + r * math.sin(a0 + (a1 - a0) * t / n)) for t in range(n + 1)]


def ring(m, mat_face, mat_in, mat_out, r_in, r_out, y0, y1, n=40):
    inner, outer = arc(r_in, n), arc(r_out, n)
    verts, faces = [], []
    for y in (y0, y1):
        for (xi, zi), (xo, zo) in zip(inner, outer):
            verts += [(xi, y, zi), (xo, y, zo)]
    k = n + 1
    for i in range(n):
        a, b = 2 * i, 2 * (i + 1)
        faces.append((a, b, b + 1, a + 1))                      # front face
        faces.append((2 * k + a, 2 * k + a + 1, 2 * k + b + 1, 2 * k + b))  # back face
    m.add(verts, faces, mat_face, smooth=False)
    # The inner face (the vault you walk under) and the outer face.
    for idx, mat in ((0, mat_in), (1, mat_out)):
        vs, fs = [], []
        pts = inner if idx == 0 else outer
        for y in (y0, y1):
            for x, z in pts:
                vs.append((x, y, z))
        for i in range(n):
            fs.append((i, i + 1, k + i + 1, k + i))
        m.add(vs, fs, mat, smooth=True, hint=(lambda c: (-c[0], 0, -(c[2] - CZ))) if idx == 0 else (lambda c: (c[0], 0, c[2] - CZ)))


def build():
    m = kit.Model('moonGate')
    M = B.mats()
    y0, y1 = -DEPTH / 2, DEPTH / 2
    ring(m, M['stoneFlat'], M['lacquer'], M['stone'], R_IN, R_OUT, y0, y1)
    # A gilt band proud of each face, round the ring's outer edge.
    for y in (y0 - 0.06, y1 - 0.02):
        ring(m, M['gold'], M['gold'], M['gold'], R_OUT - 0.35, R_OUT, y, y + 0.08, n=40)
    # The wall either side, to the gate's ends, with a tiled cap.
    wall_h = 5.2
    for sx in (-1, 1):
        x0, x1 = sx * (R_OUT - 0.8), sx * 8.0
        lo, hi = min(x0, x1), max(x0, x1)
        m.box((lo, -0.8, 0), (hi, 0.8, wall_h), M['plaster'], skip=('bottom',))
        m.box((lo, -0.85, 0), (hi, 0.85, 0.9), M['stoneFlat'], skip=('bottom',))
        P.roof(m, ((hi - lo) / 2 + 0.2, 1.4), ((hi - lo) / 2 + 0.2, 0), wall_h - 0.1, wall_h + 0.7, M['tiles'], sides='FB', at=((lo + hi) / 2, 0), lift=0.2, row_gap=0.6, tile_r=0.09, tile_len=0.8, lapped=False, horns=False)
        B.eave_lanterns(m, [(sx * (R_OUT + 0.5), y0 - 0.9)], 3.4)
        m.box((sx * (R_OUT + 0.5) - 0.06, y0 - 0.95, 3.6), (sx * (R_OUT + 0.5) + 0.06, y0 - 0.05, 3.72), M['black']['Y'])
    # A small roof over the ring's crown, and a gilt finial.
    crown = CZ + R_OUT
    P.roof(m, (2.6, 1.9), (1.4, 0), crown - 0.15, crown + 1.1, M['tiles'], at=(0, 0), lift=0.3, row_gap=0.6, tile_r=0.09, tile_len=0.8, lapped=False, horn=1.2)
    B.finial(m, M, crown + 1.15, height=1.0)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
