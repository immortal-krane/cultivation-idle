"""The ancient guqin on its low table: a long black-lacquered zither, slightly arched, seven silk strings,
mother-of-pearl dots down its side and a red tassel, on a plain dark table."""
from mathutils import Matrix

import kit
import fparts as F
import parts as P

W, D = 1.4, 0.6


def build():
    m = kit.Model('guqin')
    table, lacquer, crack = F.mat(F.WOOD), F.mat('#1f1613', scale=6), F.mat('#3a2a22')
    # The table: a top, two slab legs with a foot rail each.
    top = 0.36
    m.box((-W / 2, -D / 2, top - 0.05), (W / 2, D / 2, top), table)
    for sx in (-1, 1):
        x = sx * (W / 2 - 0.12)
        m.box((x - 0.04, -D / 2 + 0.05, 0.05), (x + 0.04, D / 2 - 0.05, top - 0.05), table, skip=('top',))
        m.box((x - 0.07, -D / 2 + 0.02, 0), (x + 0.07, D / 2 - 0.02, 0.06), table)
    # The qin: an arched board, wider at the head (+X), seen by its outline from above.
    n = 14
    L = 1.26
    verts, faces = [], []
    for i in range(n + 1):
        t = i / n
        x = -L / 2 + t * L
        half = 0.07 + 0.04 * t + (0.012 if 0.75 < t < 0.9 else 0)
        z = top + 0.02 + 0.03 * (1 - (2 * t - 1) ** 2)
        for y, dz in ((-half, 0), (-half * 0.7, 0.02), (half * 0.7, 0.02), (half, 0)):
            verts.append((x, y, z + dz))
        for y in (half, -half):
            verts.append((x, y, top + 0.005))
    row = 6
    for i in range(n):
        a, b = i * row, (i + 1) * row
        for k in range(row):
            faces.append((a + k, a + (k + 1) % row, b + (k + 1) % row, b + k))
    faces.append(tuple(range(row))[::-1])
    faces.append(tuple(n * row + k for k in range(row)))
    m.add(verts, faces, lacquer, smooth=False)
    # Seven strings from the bridge to the tail, and the thirteen dots.
    silk = F.mat('#e9dcc0', scale=10)
    for k in range(7):
        y = -0.045 + k * 0.015
        m.box((-L / 2 + 0.04, y - 0.003, top + 0.067), (L / 2 - 0.08, y + 0.003, top + 0.073), silk)
    pearl = F.mat('#f2efe6', scale=10)
    for k in range(13):
        x = -L / 2 + 0.15 + k * 0.075
        m.box((x - 0.008, 0.07, top + 0.06), (x + 0.008, 0.086, top + 0.066), pearl)
    m.box((L / 2 - 0.1, -0.1, top + 0.05), (L / 2 - 0.07, 0.1, top + 0.08), crack)
    # Tuning pegs and a red tassel hanging off the head.
    for k in range(4):
        P.pole(m, (L / 2 - 0.05, -0.04 + k * 0.027, top + 0.005), (L / 2 - 0.05, -0.04 + k * 0.027, top - 0.05), 0.008, crack, n=5)
    red = F.mat(F.RED)
    m.tube([((L / 2 - 0.02, 0.05, top + 0.03), 0.012), ((L / 2 + 0.01, 0.08, top - 0.04), 0.01), ((L / 2 + 0.01, 0.08, top - 0.18), 0.03)], red, n=6, cap_end=True)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
