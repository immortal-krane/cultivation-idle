"""The Giant's Helm on the Fallen Battlefield (docs/map-sheets/fallen-battlefield.md, "Changed after
your notes", 1): the fallen giant's helm, 60 m across and about 20 m tall, lying in the north-west
with its face to the south. Its visor is an opening 16 m wide you walk into, onto the floor of a hall
inside the helm, under ribs of the helm's own iron.

Weathered bronze gone green, dark iron bands and rivets, a crest over the crown, cheek guards at
the front. The shell is two skins, outside and in, framed where the visor cuts through them. The
face (the visor) is to -Y. The game stands what you bump into round its rim and leaves the visor
open (site.ts, HELM).
"""
import math

import kit
import parts as P

BRONZE, BRONZE_DARK, IRON, RUST = '#5f6b4c', '#434c38', '#34363a', '#7a5638'
A, B, H = 30.0, 18.0, 20.0
WALL = 1.2
VISOR_W, VISOR_H = 8.0, 6.5


def mats():
    return {
        'bronze': P.flat(BRONZE, name='helmBronze', scale=4, depth=0.14),
        'dark': P.flat(BRONZE_DARK, name='helmBronzeDark', scale=4, depth=0.14),
        'iron': P.flat(IRON, name='helmIron', scale=5, depth=0.1),
        'rust': P.flat(RUST, name='helmRust', scale=5, depth=0.12),
    }


def in_visor(x, y, z):
    return y < 0 and abs(x) < VISOR_W + 0.6 and z < VISOR_H + 0.4


def skin(m, mat, a, b, h, inward):
    """One skin of the helm's shell: a half ellipsoid, leaving out the faces the visor cuts."""
    na, ne = 120, 14
    verts = []
    for j in range(ne + 1):
        e = (math.pi / 2) * j / ne
        for i in range(na):
            t = 2 * math.pi * i / na
            verts.append((a * math.cos(e) * math.cos(t), b * math.cos(e) * math.sin(t), h * math.sin(e)))
    faces = []
    for j in range(ne):
        for i in range(na):
            k = (i + 1) % na
            f = (j * na + i, j * na + k, (j + 1) * na + k, (j + 1) * na + i)
            cx = sum(verts[v][0] for v in f) / 4
            cy = sum(verts[v][1] for v in f) / 4
            cz = sum(verts[v][2] for v in f) / 4
            if not in_visor(cx, cy, cz):
                faces.append(f if not inward else tuple(reversed(f)))
    out = 1 if not inward else -1
    m.add(verts, faces, mat, smooth=True, hint=lambda c: out * c.normalized() if c.length else c)


def y_at(a, b, h, x, z):
    """How far forward the skin is at x across and z up, on the front (-Y)."""
    q = 1 - (x / a) ** 2 - (z / h) ** 2
    return -b * math.sqrt(max(q, 0))


def build():
    m = kit.Model('giantHelm')
    M = mats()
    skin(m, M['bronze'], A, B, H, False)
    skin(m, M['dark'], A - WALL, B - WALL, H - WALL, True)
    # The visor's frame: a jamb each side and a lintel over it, through both skins, and a nose guard
    # down the lintel's middle.
    y_out = y_at(A, B, H, VISOR_W + 1.0, VISOR_H) - 0.6
    y_in = y_at(A - WALL, B - WALL, H - WALL, VISOR_W, 0) + 0.8
    for s in (-1, 1):
        lo, hi = sorted((s * VISOR_W, s * (VISOR_W + 1.4)))
        m.box((lo, y_out, 0), (hi, y_in, VISOR_H + 0.2), M['iron'], skip=('bottom',))
    m.box((-VISOR_W - 1.4, y_out, VISOR_H), (VISOR_W + 1.4, y_in, VISOR_H + 1.6), M['iron'])
    m.box((-0.9, y_at(A, B, H, 0, VISOR_H + 3) - 0.4, VISOR_H + 1.6), (0.9, y_at(A, B, H, 0, VISOR_H + 3) + 1.2, VISOR_H + 6.5), M['iron'])
    # The brim: an iron band round the foot of the helm, broken by the visor.
    n = 96
    for i in range(n):
        t0, t1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        x0, y0 = (A + 0.3) * math.cos(t0), (B + 0.3) * math.sin(t0)
        x1, y1 = (A + 0.3) * math.cos(t1), (B + 0.3) * math.sin(t1)
        if in_visor((x0 + x1) / 2, (y0 + y1) / 2, 0.5):
            continue
        m.strut((x0, y0, 0.9), (x1, y1, 0.9), 1.6, 0.8, M['iron'])
    # The crest, over the crown from front to back, and iron bands either side of it.
    crest = [((0, -B * math.cos(math.radians(a)), (H + 1.2) * math.sin(math.radians(a))), 0.6 + 0.8 * math.sin(math.radians(a))) for a in range(25, 156, 10)]
    m.tube(crest, M['rust'], n=6, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
    for s in (-1, 1):
        band = []
        for a in range(10, 171, 10):
            e = math.radians(a)
            x = s * 5.5
            y = -(B + 0.15) * math.cos(e)
            z = math.sqrt(max(0, 1 - (x / A) ** 2 - (y / B) ** 2)) * H + 0.15
            band.append(((x, y, z), 0.45))
        m.tube(band, M['iron'], n=5, side_ref=(1, 0, 0))
    # Rivets along the brim and up the bands.
    for i in range(0, n, 3):
        t = 2 * math.pi * i / n
        x, y = (A + 0.75) * math.cos(t), (B + 0.75) * math.sin(t)
        if not in_visor(x, y, 1.0):
            P.ball(m, (x, y, 1.0), 0.35, M['rust'], n=6, rings=3)
    # The cheek guards, flaring out at the front corners beside the visor.
    for s in (-1, 1):
        x0 = s * (VISOR_W + 5)
        m.tube([((x0, y_at(A, B, H, x0, 9) - 0.2, 9), 1.0), ((s * (VISOR_W + 6.5), y_at(A, B, H, s * (VISOR_W + 6.5), 4) - 1.6, 4), 1.5),
                ((s * (VISOR_W + 7.5), y_at(A, B, H, s * (VISOR_W + 7.5), 1.3) - 2.8, 1.3), 1.2)], M['dark'], n=6, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    # Inside, the hall of the helm: three iron ribs arching over it from side to side.
    for y in (-8.0, 0.0, 8.0):
        rib = []
        for a in range(0, 181, 15):
            e = math.radians(a)
            x = (A - WALL - 0.5) * math.cos(e)
            q = 1 - (x / (A - WALL)) ** 2 - (y / (B - WALL)) ** 2
            z = max(0.6, math.sqrt(max(q, 0)) * (H - WALL) - 0.5)
            rib.append(((x, y, z), 0.5))
        m.tube(rib, M['iron'], n=5, side_ref=(0, 1, 0))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
