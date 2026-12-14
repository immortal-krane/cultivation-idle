"""Cloudrest's market: stalls of one trade each under cloth that hangs like cloth, and what stands about between them.

A stall's `form` is its cover: 'lean' (a sheet from the tall back posts to the low front ones), 'tent' (four
curved slopes to a short ridge), 'parasol' (a wide umbrella through the table) or 'thatch' (a plain lean-to).
Every form keeps the same counter along its front (y0 + 0.15 to 0.95, top at 0.86): the keeper, the customers,
the cloth laid over the wares at night and the collision boxes are all placed by it.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import parts as P

CREAM = '#d8cdb2'
BAMBOO = '#c2a366'


def cloth(hexcol):
    return kit.painted('kitCloth' + hexcol.lstrip('#'), hexcol, scale=3, depth=0.08)


def _sheet(m, mats, at, nu, nv, up=Vector((0, 0, 1))):
    """Cloth over the square (u, v) in 0..1, placed by `at`: seen from above and below, its `nu` strips in turn
    of each colour in `mats`."""
    for side in (1, -1):
        off = Vector((0, 0, 0.006 * side))
        for c, mat in enumerate(mats):
            verts, faces = [], []
            for i in range(c, nu, len(mats)):
                b = len(verts)
                for j in range(nv + 1):
                    for k in (0, 1):
                        verts.append(tuple(Vector(at((i + k) / nu, j / nv)) + off))
                faces += [(b + 2 * j, b + 2 * j + 1, b + 2 * j + 3, b + 2 * j + 2) for j in range(nv)]
            if faces:
                m.add(verts, faces, mat, hint=tuple(up * side))


def _valance(m, mats, a, b, out, drop=0.24, tab=0.3):
    """The scalloped edge hanging from a to b, each tongue in turn of each colour; `out` is the way it faces."""
    a, b, out = Vector(a), Vector(b), Vector(out).normalized()
    n = max(2, round((b - a).length / tab))
    for side in (1, -1):
        for c, mat in enumerate(mats):
            verts, faces = [], []
            for i in range(c, n, len(mats)):
                p, q = a.lerp(b, (i + 0.02) / n), a.lerp(b, (i + 0.98) / n)
                mid, o = (p + q) / 2, out * 0.006 * side
                down = Vector((0, 0, -1))
                k = len(verts)
                verts += [tuple(v + o) for v in (p, q, q + down * drop * 0.62, mid + down * drop + out * 0.02, p + down * drop * 0.62)]
                faces.append((k, k + 1, k + 2, k + 3, k + 4))
            if faces:
                m.add(verts, faces, mat, smooth=False, hint=tuple(out * side))


# -- covers ------------------------------------------------------------------------------------------

def _lean(m, spec, mats, wood, lod, w, d, h):
    reach = spec.get('reach', 0.5)
    hx, yf, yb = w / 2 + 0.18, -d / 2 - reach, d / 2 + 0.12
    zf, zb = h - 0.1 * reach - 0.02, h + 0.46

    def at(u, v):
        sag = 0.11 * math.sin(math.pi * v) * (0.45 + 0.55 * math.sin(math.pi * u)) + 0.05 * math.sin(math.pi * u) * (1 - v)
        return (-hx + 2 * hx * u, yf + (yb - yf) * v, zf + (zb - zf) * v + 0.03 - sag)
    nu = max(6, 2 * round(w / 0.62)) if lod == 0 else 4
    _sheet(m, mats if lod == 0 else mats[:1], at, nu, 5 if lod == 0 else 1)
    if lod == 0:
        _valance(m, mats, (-hx, yf, zf + 0.02), (hx, yf, zf + 0.02), (0, -1, 0))
    for x in (-w / 2 + 0.1, w / 2 - 0.1):
        for y, hh in ((-d / 2 + 0.1, h - 0.03), (d / 2 - 0.1, h + 0.4)):
            m.box((x - 0.05, y - 0.05, 0), (x + 0.05, y + 0.05, hh), wood['Z'], skip=('bottom',))
    if lod == 0:
        m.box((-w / 2 - 0.05, -d / 2 + 0.06, h - 0.1), (w / 2 + 0.05, -d / 2 + 0.13, h - 0.03), wood['X'])
        m.box((-w / 2 - 0.05, d / 2 - 0.14, h + 0.3), (w / 2 + 0.05, d / 2 - 0.07, h + 0.37), wood['X'])
    return h


def _tent(m, spec, mats, wood, lod, w, d, h):
    r = spec.get('reach', 0.35)
    hx, hy, rise = w / 2 + r, d / 2 + r, spec.get('rise', 0.95)
    ridge = max(0.08, hx - hy)
    corners = [(-hx, -hy), (hx, -hy), (hx, hy), (-hx, hy)]
    tops = [(-ridge, 0), (ridge, 0), (ridge, 0), (-ridge, 0)]
    for k in range(4):
        a, b, ta, tb = corners[k], corners[(k + 1) % 4], tops[k], tops[(k + 1) % 4]

        def at(u, v, a=a, b=b, ta=ta, tb=tb):
            e = (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)
            t = (ta[0] + (tb[0] - ta[0]) * u, ta[1] + (tb[1] - ta[1]) * u)
            dip = 0.07 * math.sin(math.pi * u) * (1 - v)
            return (e[0] + (t[0] - e[0]) * v, e[1] + (t[1] - e[1]) * v, h + rise * v ** 1.55 - dip)
        ln = math.hypot(b[0] - a[0], b[1] - a[1])
        _sheet(m, mats if lod == 0 else mats[:1], at, max(4, 2 * round(ln / 0.8)) if lod == 0 else 1, 5 if lod == 0 else 2)
        if lod == 0:
            _valance(m, mats, (*a, h), (*b, h), ((a[1] - b[1]) * -1, (b[0] - a[0]) * -1, 0))
    for x in (-w / 2 + 0.1, w / 2 - 0.1):
        for y in (-d / 2 + 0.1, d / 2 - 0.1):
            m.box((x - 0.05, y - 0.05, 0), (x + 0.05, y + 0.05, h + 0.12), wood['Z'], skip=('bottom',))
    if lod == 0:
        for x in {-ridge, ridge}:
            P.ball(m, (x, 0, h + rise + 0.04), 0.07, wood['Z'], n=6, rings=4)
    return h


def _parasol(m, spec, mats, wood, lod, w, d, h):
    cy, r, rise, n = -d / 2 + 0.75, spec.get('radius', 1.6), 0.55, 12
    for k in range(n):
        a0, a1 = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n

        def at(u, v, a0=a0, a1=a1):
            x0, y0, x1, y1 = math.cos(a0), math.sin(a0), math.cos(a1), math.sin(a1)
            rr = r * (1 - v * 0.985)
            return ((x0 + (x1 - x0) * u) * rr, cy + (y0 + (y1 - y0) * u) * rr, h + rise * (1 - (1 - v) ** 1.35))
        mat = mats[k % len(mats)]
        _sheet(m, [mat], at, 1, 3 if lod == 0 else 1)
        if lod == 0:
            _valance(m, [mat], (r * math.cos(a0), cy + r * math.sin(a0), h), (r * math.cos(a1), cy + r * math.sin(a1), h),
                     (math.cos((a0 + a1) / 2), math.sin((a0 + a1) / 2), 0), drop=0.16, tab=0.42)
    P.pole(m, (0, cy, 0), (0, cy, h + rise + 0.12), 0.045, wood['Z'], n=6)
    return h


def _thatch(m, spec, mats, wood, lod, w, d, h):
    reach = spec.get('reach', 0.5)
    P.roof(m, (w / 2 + 0.25, d + reach), (w / 2 + 0.25, 0), h + 0.02 - 0.12 * reach, h + 0.42, P.plain_mats('#a8925f', name='kitThatch'), sides='F',
           at=(0, d / 2), lift=0.0, cover='courses', courses=3 if lod == 0 else 1, horns=False)
    for x in (-w / 2 + 0.1, w / 2 - 0.1):
        for y, hh in ((-d / 2 + 0.1, h), (d / 2 - 0.1, h + 0.4)):
            m.box((x - 0.05, y - 0.05, 0), (x + 0.05, y + 0.05, hh), wood['Z'], skip=('bottom',))
    return h


COVERS = {'lean': _lean, 'tent': _tent, 'parasol': _parasol, 'thatch': _thatch}


# -- wares: each fills a counter from x0 to x1 about y at height z; `hang` is the rail at the front, `back` the back posts ---------

def _rail(m, wood, b, z):
    m.box((b['x0'], b['back'] - 0.03, z), (b['x1'], b['back'] + 0.03, z + 0.06), wood['X'])


def _shelf(m, wood, b, z):
    m.box((b['x0'], b['back'] - 0.2, z - 0.04), (b['x1'], b['back'] + 0.06, z), wood['X'])


def produce(m, rnd, b, wood):
    x = b['x0'] + 0.27
    while x < b['x1'] - 0.2:
        col = rnd.choice((('#a8483a', 0.07), ('#c27a3a', 0.075), ('#8a9a48', 0.09), ('#c9a24a', 0.07), ('#6f8a4a', 0.11), ('#7a3a4a', 0.06)))
        P.basket(m, (x, b['y'], b['z']), r=0.25, h=0.2, hexcol=rnd.choice(('#b88f4f', '#a6824a')))
        mat, r = P.flat(col[0]), col[1]
        for k in range(6):
            a = k * 1.256 + rnd.random() * 0.5
            rr = 0.13 if k < 5 else 0
            P.ball(m, (x + rr * math.cos(a), b['y'] + rr * math.sin(a), b['z'] + 0.21 + (0.07 if k == 5 else 0)), r, mat, n=6, rings=4)
        x += 0.54
    _shelf(m, wood, b, 1.0)
    x = b['x0'] + 0.25
    while x < b['x1'] - 0.2:
        P.ball(m, (x, b['back'] - 0.07, 1.11), 0.12, P.flat(rnd.choice(('#5f7a3f', '#7f8f4a', '#c27a3a'))), n=8, rings=5, squash=(1, 1, 0.9))
        x += 0.27


def fabric(m, rnd, b, wood):
    dyes = ['#74473f', '#4f5d6a', '#646b54', '#a08a5c', '#675560', '#c2b89f', '#84604a']
    rnd.shuffle(dyes)
    x, i = b['x0'] + 0.25, 0
    while x < b['x1'] - 0.2:
        for k in range(rnd.randint(2, 5)):
            m.box((x - 0.21, b['y'] - 0.2, b['z'] + k * 0.08), (x + 0.21, b['y'] + 0.22, b['z'] + (k + 1) * 0.08 - 0.008), P.flat(rnd.choice(dyes)))
        x += 0.5
    # Lengths of dyed cloth hung along the back, each with a little swing in it.
    z1 = b['h'] + 0.24
    _rail(m, wood, b, z1)
    x = b['x0'] + 0.05
    while x < b['x1'] - 0.4:
        wd, ln = rnd.uniform(0.4, 0.52), rnd.uniform(1.15, 1.5)
        ph = rnd.random() * 6
        strip(m, P.flat(dyes[i % len(dyes)]), x, x + wd, b['back'] - 0.03, z1 + 0.05, ln, ph)
        x += wd + 0.05
        i += 1


def strip(m, mat, x0, x1, y, top, ln, ph=0.0, n=4):
    """A length of cloth hanging from a rail, seen from both sides."""
    def at(u, v):
        return (x0 + (x1 - x0) * u, y + 0.035 * v * math.sin(ph + 3.2 * u + 2.5 * v), top - ln * v)
    for s in (1, -1):
        verts, faces = [], []
        for j in range(n + 1):
            for i in range(4):
                p = at(i / 3, j / n)
                verts.append((p[0], p[1] + 0.006 * s, p[2]))
        for j in range(n):
            for i in range(3):
                a = j * 4 + i
                faces.append((a, a + 1, a + 5, a + 4))
        m.add(verts, faces, mat, hint=(0, s, 0))


def steamers(m, rnd, b, wood):
    ring, lid = P.flat(BAMBOO, name='bambooRing'), P.flat('#a88a52', name='bambooLid')
    bun = P.flat('#e6dcc6')
    x = b['x0'] + 0.3
    while x < b['x1'] - 0.25:
        if rnd.random() < 0.68:
            n = rnd.randint(2, 5)
            for k in range(n):
                z = b['z'] + k * 0.125
                m.lathe([(0, z), (0.24, z), (0.24, z + 0.1), (0.225, z + 0.1), (0.225, z + 0.12), (0, z + 0.12)], ring, n=12, M=Matrix.Translation((x, b['y'], 0)), sharp_rings=True)
            z = b['z'] + n * 0.125
            if rnd.random() < 0.6:
                m.lathe([(0.25, z), (0.2, z + 0.06), (0.05, z + 0.09), (0, z + 0.09)], lid, n=12, M=Matrix.Translation((x, b['y'], 0)))
            else:
                for k in range(5):
                    a = k * 1.256
                    P.ball(m, (x + 0.12 * math.cos(a), b['y'] + 0.12 * math.sin(a), z + 0.02), 0.065, bun, n=6, rings=4, squash=(1, 1, 0.8))
        else:
            m.box((x - 0.24, b['y'] - 0.22, b['z']), (x + 0.24, b['y'] + 0.22, b['z'] + 0.05), wood['X'])
            for k in range(6):
                P.ball(m, (x - 0.14 + 0.14 * (k % 3), b['y'] - 0.08 + 0.17 * (k // 3), b['z'] + 0.09), 0.068, bun, n=6, rings=4, squash=(1, 1, 0.8))
        x += 0.55


def fish(m, rnd, b, wood):
    cols = ('#8a969a', '#6f7f86', '#a39a86')
    x = b['x0'] + 0.35
    while x < b['x1'] - 0.3:
        m.box((x - 0.3, b['y'] - 0.28, b['z']), (x + 0.3, b['y'] + 0.28, b['z'] + 0.07), P.flat('#b59a6a'))
        mat = P.flat(rnd.choice(cols))
        for k in range(4):
            _fish(m, mat, Matrix.Translation((x - 0.2 + 0.135 * k, b['y'] + rnd.uniform(-0.03, 0.03), b['z'] + 0.1)) @ Matrix.Rotation(rnd.uniform(-0.15, 0.15), 4, 'Z'))
        x += 0.66
    z1 = b['h'] + 0.1
    _rail(m, wood, b, z1)
    x = b['x0'] + 0.2
    while x < b['x1'] - 0.15:  # dried ones, hung by the tail
        _fish(m, P.flat('#9a7a52'), Matrix.Translation((x, b['back'], z1 - 0.24)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
        x += 0.24


def _fish(m, mat, M):
    P.ball(m, (0, 0, 0), 0.18, mat, n=6, rings=5, squash=(0.28, 1, 0.22), M=M)
    m.box((-0.01, 0.15, -0.05), (0.01, 0.25, 0.05), mat, M=M)


def talismans(m, rnd, b, wood):
    paper, red = P.flat('#d2b456'), P.flat('#8f3a2e')
    z1 = b['h'] - 0.13
    x = b['x0'] + 0.1
    while x < b['x1'] - 0.08:  # slips hung along the front rail, over the buyer's head
        ln = rnd.uniform(0.24, 0.32)
        m.box((x - 0.045, b['front'], z1 - ln), (x + 0.045, b['front'] + 0.006, z1), paper)
        m.box((x - 0.018, b['front'] - 0.004, z1 - ln + 0.05), (x + 0.018, b['front'] + 0.01, z1 - 0.06), red)
        x += 0.15
    x = b['x0'] + 0.2
    while x < b['x1'] - 0.15:
        if rnd.random() < 0.5:
            for k in range(3):
                P.pole(m, (x - 0.1 + 0.09 * k, b['y'] - 0.2, b['z'] + 0.04), (x - 0.1 + 0.09 * k, b['y'] + 0.2, b['z'] + 0.04), 0.038, P.flat(rnd.choice(('#d8cdb2', '#c9b48a', '#7f8f9a'))), n=6)
        else:
            m.box((x - 0.15, b['y'] - 0.18, b['z']), (x + 0.15, b['y'] + 0.12, b['z'] + 0.1), red)
            m.box((x - 0.1, b['y'] - 0.13, b['z'] + 0.1), (x + 0.1, b['y'] + 0.07, b['z'] + 0.13), paper)
        x += 0.42


def lanterns(m, rnd, b, wood):
    z1 = b['h'] - 0.05
    papers = ('#b8402e', '#e8d9b4')
    n = max(3, int((b['x1'] - b['x0']) / 0.55))
    for k in range(n):
        P.lantern(m, (b['x0'] + (b['x1'] - b['x0']) * (k + 0.5) / n, b['front'] + 0.35 * (k % 2), z1), r=0.13 + 0.05 * (k % 3), paper=papers[k % 2])
    x = b['x0'] + 0.25  # unlit ones on the table, folded flat or standing
    while x < b['x1'] - 0.2:
        col = P.flat(rnd.choice(('#a5432f', '#cdbf9c', '#b08a46')))
        P.ball(m, (x, b['y'], b['z'] + 0.14), 0.16, col, n=8, rings=5, squash=(1, 1, 0.85)) if rnd.random() < 0.6 else m.lathe([(0, b['z']), (0.17, b['z']), (0.17, b['z'] + 0.05), (0, b['z'] + 0.05)], col, n=10, M=Matrix.Translation((x, b['y'], 0)))
        x += 0.4


def _sword(m, M, rnd):
    sheath, gold = P.flat(rnd.choice(('#4a2f24', '#2f3a44', '#6b2f2a', '#38402f'))), P.flat('#a8843c')
    m.box((-0.03, -0.015, 0), (0.03, 0.015, 0.8), sheath, M=M)
    m.box((-0.07, -0.025, 0.8), (0.07, 0.025, 0.84), gold, M=M)
    m.box((-0.018, -0.018, 0.84), (0.018, 0.018, 1.05), P.flat('#3a2a22'), M=M)
    m.box((-0.03, -0.022, 1.05), (0.03, 0.022, 1.1), gold, M=M)


def weapons(m, rnd, b, wood):
    for z in (1.0, 1.65):
        m.box((b['x0'], b['back'] - 0.06, z), (b['x1'], b['back'] + 0.02, z + 0.06), wood['X'])
    x = b['x0'] + 0.15
    while x < b['x1'] - 0.1:
        _sword(m, Matrix.Translation((x, b['back'] - 0.1, 0.92)), rnd)
        x += 0.26
    x = b['x0'] + 0.15
    while x < b['x1'] - 0.1:  # more laid across the table
        _sword(m, Matrix.Translation((x, b['y'] + 0.38, b['z'] + 0.02)) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Scale(0.72, 4), rnd)
        x += 0.3


def tea(m, rnd, b, wood):
    x = b['x0'] + 0.15
    glaze = ('#5a6b5a', '#3f4a52', '#8a5a3a', '#7a6a4a')
    while x < b['x1'] - 0.1:
        if rnd.random() < 0.6:
            mat = P.flat(rnd.choice(glaze))
            m.lathe([(0, 0), (0.09, 0), (0.1, 0.04), (0.1, 0.2), (0.07, 0.24), (0.07, 0.28), (0, 0.28)], mat, n=8, M=Matrix.Translation((x, b['y'] + rnd.uniform(-0.12, 0.12), b['z'])))
            x += 0.25
        else:
            for k in range(rnd.randint(2, 4)):
                m.box((x - 0.08, b['y'] - 0.14, b['z'] + k * 0.06), (x + 0.12, b['y'] + 0.14, b['z'] + (k + 1) * 0.06 - 0.008), P.flat('#4a3a2c'))
            x += 0.32
    _shelf(m, wood, b, 1.1)
    _shelf(m, wood, b, 1.5)
    for z in (1.1, 1.5):
        x = b['x0'] + 0.14
        while x < b['x1'] - 0.1:
            m.lathe([(0, 0), (0.08, 0), (0.09, 0.15), (0.05, 0.19), (0, 0.2)], P.flat(rnd.choice(glaze)), n=7, M=Matrix.Translation((x, b['back'] - 0.08, z)))
            x += 0.22


def jade(m, rnd, b, wood):
    velvet, green = P.flat('#5a2a30'), [P.flat(c) for c in ('#7fa58a', '#5f8f78', '#a9bfa0')]
    x = b['x0'] + 0.25
    while x < b['x1'] - 0.2:
        m.box((x - 0.2, b['y'] - 0.22, b['z']), (x + 0.2, b['y'] + 0.22, b['z'] + 0.04), velvet)
        for k in range(6):
            p = (x - 0.12 + 0.12 * (k % 3), b['y'] - 0.1 + 0.2 * (k // 3), b['z'] + 0.04)
            g = rnd.choice(green)
            if rnd.random() < 0.5:
                m.lathe([(0.02, 0), (0.05, 0), (0.05, 0.016), (0.02, 0.016)], g, n=8, loop=True, M=Matrix.Translation(p))
            else:
                m.lathe([(0, 0), (0.035, 0), (0.02, 0.06), (0.03, 0.1), (0, 0.14)], g, n=6, M=Matrix.Translation(p))
        x += 0.46


def herbs(m, rnd, b, wood):
    greens = ('#6b7a4a', '#8a7a4a', '#5a6b42', '#7a5a3a')
    # The chest of little drawers a herbalist works from, behind; heaps and bundles in front.
    dark, knob = P.flat('#5a4030'), P.flat('#a8843c')
    zt = 1.62
    m.box((b['x0'] + 0.05, b['back'] - 0.2, 0.5), (b['x1'] - 0.05, b['back'] + 0.06, zt), dark)
    cols, rows = int((b['x1'] - b['x0'] - 0.1) / 0.28), 4
    for i in range(cols):
        for j in range(rows):
            cx, cz = b['x0'] + 0.05 + (i + 0.5) * (b['x1'] - b['x0'] - 0.1) / cols, 0.5 + (j + 0.5) * (zt - 0.5) / rows
            m.box((cx - 0.11, b['back'] - 0.215, cz - 0.11), (cx + 0.11, b['back'] - 0.2, cz + 0.11), P.flat('#7a5a40'))
            m.box((cx - 0.015, b['back'] - 0.235, cz - 0.015), (cx + 0.015, b['back'] - 0.215, cz + 0.015), knob)
    x = b['x0'] + 0.25
    while x < b['x1'] - 0.2:
        P.basket(m, (x, b['y'], b['z']), r=0.22, h=0.14, hexcol='#a6824a')
        m.lathe([(0.19, 0.1), (0.1, 0.2), (0, 0.24)], P.flat(rnd.choice(greens)), n=8, smooth=False, M=Matrix.Translation((x, b['y'], b['z'])))
        x += 0.48
    x = b['x0'] + 0.2
    while x < b['x1'] - 0.1:
        m.box((x - 0.05, b['front'] - 0.04, b['h'] - 0.5), (x + 0.05, b['front'] + 0.05, b['h'] - 0.1), P.flat(rnd.choice(greens)))
        x += 0.33


def spices(m, rnd, b, wood):
    x = b['x0'] + 0.26
    cols = ['#a8542e', '#c2913a', '#7a3226', '#8a7a4a', '#d0c3a0', '#5f4a34']
    rnd.shuffle(cols)
    i = 0
    cl = P.flat('#b7a57c')
    while x < b['x1'] - 0.2:
        M = Matrix.Translation((x, b['y'], b['z']))
        m.lathe([(0, 0), (0.2, 0), (0.23, 0.12), (0.22, 0.22), (0.25, 0.25), (0.22, 0.27), (0.2, 0.22)], cl, n=9, M=M)
        m.lathe([(0.21, 0.22), (0.1, 0.33), (0, 0.37)], P.flat(cols[i % len(cols)]), n=9, M=M)
        x += 0.5
        i += 1


def pottery(m, rnd, b, wood):
    def row(y, z, lo, hi):
        x = b['x0'] + 0.2
        while x < b['x1'] - 0.15:
            s = rnd.uniform(lo, hi)
            col = rnd.choice(('#5a2f24', '#3f5563', '#7a6a4a', '#8a3a2a', '#c4b899', '#52604e'))
            if rnd.random() < 0.3:
                mat = P.flat(col)
                for k in range(3):
                    m.lathe([(0.05, 0), (0.13, 0.07), (0.12, 0.07), (0.04, 0.015)], mat, n=9, M=Matrix.Translation((x, y, z + k * 0.035)))
                x += 0.3
            else:
                P.jar(m, (x, y, z), scale=s, body=col, lid=rnd.choice(('#a83a2a', '#5a2f24', '#c9bfa4')))
                x += 0.68 * s + 0.06
    row(b['y'], b['z'], 0.32, 0.62)
    _shelf(m, wood, b, 1.15)
    row(b['back'] - 0.08, 1.15, 0.24, 0.34)


WARES = {'produce': produce, 'fabric': fabric, 'steamers': steamers, 'fish': fish, 'talismans': talismans, 'lanterns': lanterns, 'weapons': weapons,
         'tea': tea, 'jade': jade, 'herbs': herbs, 'spices': spices, 'pottery': pottery}
# What the trade looks like from across the square: the colours of a few blocks on the table.
FAR = {'produce': ('#a8483a', '#8a9a48', '#c27a3a'), 'fabric': ('#7a3b34', '#3f5873', '#b08a46'), 'steamers': (BAMBOO, BAMBOO, '#e6dcc6'), 'fish': ('#8a969a', '#b59a6a', '#6f7f86'),
       'talismans': ('#d2b456', '#8f3a2e', '#d2b456'), 'lanterns': ('#a5432f', '#cdbf9c', '#a5432f'), 'weapons': ('#4a2f24', '#2f3a44', '#4a2f24'), 'tea': ('#5a6b5a', '#8a5a3a', '#4a3a2c'),
       'jade': ('#5a2a30', '#7fa58a', '#5a2a30'), 'herbs': ('#6b7a4a', '#8a7a4a', '#5a6b42'), 'spices': ('#a8542e', '#c2913a', '#7a3226'), 'pottery': ('#8a3a2a', '#3f5563', '#c4b899')}


def stall(spec, lod=0):
    """A market stall of one trade: its cover, a counter with its wares, perhaps a cloth down the front and a lantern."""
    rnd = random.Random(spec['seed'])
    w, d, h = spec['w'], spec['d'], spec.get('h', 2.35)
    wood = P.timber(P.WOOD if spec['wealth'] else P.WOOD_DARK)
    m = kit.Model(spec['name'] + ('' if lod == 0 else f'_LOD{lod}'))
    x0, x1, y0, y1 = -w / 2, w / 2, -d / 2, d / 2
    mats = [cloth(spec.get('cloth', '#b8a07a'))] + ([cloth(spec['stripe'])] if spec.get('stripe') else [])
    form = spec.get('form', 'lean')
    COVERS[form](m, spec, mats, wood, lod, w, d, h)
    m.box((x0 + 0.15, y0 + 0.15, 0.8), (x1 - 0.15, y0 + 0.95, 0.86), wood['X'])
    for x in (x0 + 0.25, x1 - 0.25) + ((0,) if w > 4 else ()):
        m.box((x - 0.04, y0 + 0.3, 0), (x + 0.04, y0 + 0.8, 0.8), wood['Z'], skip=('bottom',))
    if spec.get('skirt'):
        m.box((x0 + 0.16, y0 + 0.135, 0.12), (x1 - 0.16, y0 + 0.15, 0.82), cloth(spec['skirt']))
    wares = spec['wares']
    if lod == 0:
        box = {'x0': x0 + 0.2, 'x1': x1 - 0.2, 'y': y0 + 0.55, 'z': 0.86, 'h': h, 'front': y0 + 0.13, 'back': y1 - 0.12}
        WARES[wares](m, rnd, box, wood)
    else:
        cols, n = FAR[wares], max(3, round(w / 0.6))
        for k in range(n):
            x = x0 + 0.2 + (w - 0.4) * (k + 0.5) / n
            m.box((x - 0.2, y0 + 0.35, 0.86), (x + 0.2, y0 + 0.75, 1.08), P.flat(cols[k % 3]), skip=('bottom',))
    if spec.get('lamp') and lod == 0:
        lx = (x0 + 0.3) * (1 if spec['lamp'] == 'red' else -1)
        P.lantern(m, (lx, y0 - 0.06, h - 0.03), r=0.17, paper='#b8402e' if spec['lamp'] == 'red' else '#e8d9b4')
    return m, {'doors': [], 'storeys': [0], 'bays': [1, 1], 'roofTop': h + 0.5, 'form': form, 'eave': h}


# -- what stands between the stalls ---------------------------------------------------------------------

def _cart(m, spec):
    """A two-wheeled handcart resting on its shafts, loaded."""
    rnd = random.Random(spec['seed'])
    wood, boards = P.timber(P.WOOD), kit.painted('crateBoards' + P.WOOD_PALE.lstrip('#'), P.WOOD_PALE, scale=4, depth=0.12, grain='Z')
    T = Matrix.Translation((0, 0, 0.62)) @ Matrix.Rotation(math.radians(-5), 4, 'Y')
    m.box((-0.9, -0.42, 0), (0.9, 0.42, 0.06), boards, M=T)
    for y in (-0.42, 0.42):
        m.box((-0.9, y - 0.03, 0), (0.9, y + 0.03, 0.26), boards, M=T)
        m.box((-0.95, y - 0.035, -0.08), (2.0, y + 0.035, 0), wood['X'], M=T)  # the shafts run on past the bed
    m.box((-0.93, -0.42, 0), (-0.87, 0.42, 0.26), boards, M=T)
    iron = P.flat('#3a3633', name='hoopIron')
    for s in (-1, 1):
        W = Matrix.Translation((-0.1, s * 0.56, 0.45)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
        m.lathe([(0.38, -0.035), (0.45, -0.035), (0.45, 0.035), (0.38, 0.035)], wood['Z'], n=16, loop=True, smooth=False, M=W)
        m.lathe([(0, -0.07), (0.08, -0.07), (0.08, 0.07), (0, 0.07)], iron, n=8, M=W)
        for k in range(4):
            m.box((-0.02, -0.4, -0.018), (0.02, 0.4, 0.018), wood['Z'], M=W @ Matrix.Rotation(k * math.pi / 4, 4, 'Z'))
    for y in (-0.36, 0.36):
        m.box((0.78, y - 0.03, 0), (0.84, y + 0.03, 0.56), wood['Z'])  # its prop legs
    load = spec['load']
    if load == 'sacks':
        cl = kit.painted('sackc2b28a', '#c2b28a', scale=6, depth=0.15)
        for x, y, z, r in ((-0.55, -0.12, 0.1, 0.1), (0.02, 0.1, 0.07, -0.15), (0.52, -0.08, 0.04, 0.12)):
            P.sack(m, cl, w=0.52, h=0.62, M=Matrix.Translation((x, y, 0.62 + z)) @ Matrix.Rotation(r, 4, 'Y'))
        P.sack(m, cl, w=0.5, h=0.66, M=Matrix.Translation((-0.5, 0.1, 1.2)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
    elif load == 'melons':
        a, c = P.flat('#5f7a3f'), P.flat('#c27a3a')
        for k in range(15):
            lay = 0 if k < 10 else 1
            i = k if lay == 0 else k - 10
            x = -0.66 + (i % 5) * 0.33 + lay * 0.14
            y = (-0.18 + 0.36 * (i // 5)) if lay == 0 else 0
            P.ball(m, (x, y, 0.86 - 0.06 * x + lay * 0.22), 0.165, a if rnd.random() < 0.65 else c, n=8, rings=5, squash=(1, 1, 0.92))
    else:  # pots
        for k in range(8):
            P.jar(m, (-0.65 + (k % 4) * 0.42, -0.2 + 0.4 * (k // 4), 0.7 - 0.03 * (k % 4)), scale=rnd.uniform(0.6, 0.75), body=rnd.choice(('#5a2f24', '#3f5563', '#8a3a2a', '#7a6a4a')))


def _cloth_rack(m, spec):
    """Dyed lengths drying or on show over a frame of poles."""
    rnd = random.Random(spec['seed'])
    wood = P.timber(P.WOOD_DARK)
    for x in (-1.3, 1.3):
        for y in (-0.35, 0.35):
            m.strut((x, y, 0), (x, 0, 2.15), 0.06, 0.06, wood['Z'])
    P.pole(m, (-1.5, 0, 2.12), (1.5, 0, 2.12), 0.035, wood['X'])
    cols = spec['dyes']
    for k in range(5):
        x = -1.22 + k * 0.49
        for s, ln in ((-1, rnd.uniform(1.35, 1.7)), (1, rnd.uniform(1.0, 1.5))):
            strip(m, cloth(cols[k % len(cols)]), x, x + 0.44, s * 0.05, 2.16, ln, rnd.random() * 6, n=5)


def _baskets(m, spec):
    rnd = random.Random(spec['seed'])
    for x, y, n, r in ((-0.28, 0.05, 4, 0.27), (0.27, 0.12, 2, 0.25), (0.05, -0.32, 1, 0.24)):
        for k in range(n):
            P.basket(m, (x + rnd.uniform(-0.015, 0.015), y, k * 0.11), r=r, h=0.3, hexcol=rnd.choice(('#b88f4f', '#a6824a')))
    mat = P.flat('#8a9a48')
    for k in range(6):
        a = k * 1.05
        P.ball(m, (0.05 + 0.12 * math.cos(a), -0.32 + 0.12 * math.sin(a), 0.3), 0.075, mat, n=6, rings=4)


def _mat_wares(m, spec):
    """A pedlar's mat on the ground with pots and bowls set out on it."""
    rnd = random.Random(spec['seed'])
    m.box((-0.95, -0.6, 0.005), (0.95, 0.6, 0.03), kit.painted('reedMat', '#b59a62', scale=9, depth=0.2))
    for j, (lo, hi) in enumerate(((0.28, 0.4), (0.4, 0.55), (0.55, 0.8))):
        x = -0.72
        while x < 0.8:
            s = rnd.uniform(lo, hi)
            P.jar(m, (x, -0.38 + j * 0.36, 0.03), scale=s, body=rnd.choice(('#5a2f24', '#3f5563', '#8a3a2a', '#7a6a4a', '#c4b899')), lid=rnd.choice(('#a83a2a', '#c9bfa4')))
            x += 0.66 * s + 0.1


def _stove(m, spec):
    """A street cook's clay stove, a stack of steamers on it, firewood and a stool."""
    clay = kit.painted('jar8a5a3c', '#8a5a3c', scale=6, depth=0.14, rough=0.5)
    ring = P.flat(BAMBOO, name='bambooRing')
    m.lathe([(0, 0), (0.36, 0), (0.4, 0.1), (0.4, 0.55), (0.34, 0.62), (0, 0.62)], clay, n=12)
    glow = kit.painted('lanternPaperd8662c', '#d8662c', scale=7, depth=0.05)
    m.box((-0.13, -0.41, 0.12), (0.13, -0.36, 0.34), glow)  # the fire in its mouth
    for k in range(4):
        z = 0.62 + k * 0.14
        m.lathe([(0, z), (0.3, z), (0.3, z + 0.11), (0.28, z + 0.11), (0.28, z + 0.135), (0, z + 0.135)], ring, n=14, sharp_rings=True)
    m.lathe([(0.31, 1.18), (0.24, 1.26), (0.05, 1.3), (0, 1.3)], P.flat('#a88a52', name='bambooLid'), n=14)
    wood = P.timber(P.WOOD_DARK)
    for k in range(5):
        P.pole(m, (0.5 + 0.1 * (k % 3), -0.25, 0.05 + 0.09 * (k // 3)), (0.52 + 0.1 * (k % 3), 0.25, 0.05 + 0.09 * (k // 3)), 0.045, wood['Y'])
    m.box((-0.8, -0.16, 0.34), (-0.48, 0.16, 0.4), wood['X'])
    for x in (-0.76, -0.52):
        for y in (-0.12, 0.12):
            m.box((x - 0.02, y - 0.02, 0), (x + 0.02, y + 0.02, 0.34), wood['Z'])


def _pole(m, spec):
    """A tall pole at a row's end: lantern ropes tie to it, a pennant flies from it."""
    wood = P.timber(P.WOOD_DARK)
    P.foot(m, 0, 0, 0, P.stone(0.5, 0.25), size=0.12, height=0.2)
    P.pole(m, (0, 0, 0.15), (0, 0, 4.3), 0.055, wood['Z'], n=8)
    P.ball(m, (0, 0, 4.34), 0.08, wood['Z'], n=8, rings=4)
    c = cloth(spec['cloth'])
    for s in (1, -1):
        m.add([(0.05, 0.006 * s, 4.2), (0.05, 0.006 * s, 3.75), (0.5, 0.05 + 0.006 * s, 3.93), (0.95, 0.006 * s, 3.9), (0.5, 0.05 + 0.006 * s, 4.12)],
              [(0, 1, 2, 4), (4, 2, 3)], c, hint=(0, s, 0))


PROPS = {'cart': _cart, 'clothRack': _cloth_rack, 'baskets': _baskets, 'matWares': _mat_wares, 'stove': _stove, 'marketPole': _pole}

# name, w, d, wealth, what makes it itself
C = dict(red='#8f4a3c', rust='#a8643a', ochre='#b8954e', sage='#5d6b55', blue='#5f6e7a', plum='#7a4f5a', teal='#4f6470', linen='#c2b28a', cream=CREAM)
STALLS = [
    ('stallA', 3.0, 2.2, 0, dict(form='thatch', wares='produce')),
    ('stallB', 3.3, 2.3, 1, dict(form='lean', cloth=C['red'], stripe=CREAM, wares='spices', reach=0.6, lamp='red')),
    ('stallC', 2.6, 2.2, 1, dict(form='parasol', cloth=C['ochre'], stripe=C['red'], wares='jade', skirt=C['plum'], lamp='cream', radius=1.55)),
    ('stallD', 3.2, 2.4, 1, dict(form='lean', cloth=C['sage'], stripe=CREAM, wares='produce', reach=0.7, lamp='cream')),
    ('stallE', 3.0, 2.3, 1, dict(form='lean', cloth=C['blue'], wares='pottery', reach=0.5, h=2.45, lamp='red')),
    ('stallF', 3.4, 2.4, 1, dict(form='lean', cloth=C['linen'], wares='fabric', reach=0.8, h=2.45, skirt=C['teal'], lamp='red')),
    ('stallG', 3.2, 2.3, 1, dict(form='lean', cloth=C['teal'], wares='herbs', reach=0.5, h=2.4, lamp='cream')),
    ('stallH', 3.0, 2.3, 1, dict(form='tent', cloth=C['rust'], stripe=CREAM, wares='tea', lamp='cream', skirt=C['sage'])),
    ('stallI', 3.4, 2.4, 1, dict(form='tent', cloth=C['plum'], stripe=C['linen'], wares='talismans', skirt=C['ochre'], lamp='red')),
    ('stallJ', 3.1, 2.3, 0, dict(form='thatch', wares='fish', reach=0.6, lamp='cream')),
    ('stallK', 3.3, 2.4, 1, dict(form='lean', cloth=C['ochre'], wares='weapons', reach=0.4, h=2.5, lamp='red')),
    # narrow ones
    ('stallL', 2.5, 2.2, 1, dict(form='parasol', cloth=C['sage'], stripe=CREAM, wares='produce', lamp='red', radius=1.5)),
    ('stallM', 2.5, 2.2, 1, dict(form='lean', cloth=C['red'], wares='lanterns', reach=0.5, h=2.4)),
    ('stallN', 2.6, 2.2, 1, dict(form='tent', cloth=C['blue'], stripe=CREAM, wares='steamers', lamp='red', rise=0.8)),
    # wide ones
    ('stallO', 4.6, 2.4, 1, dict(form='tent', cloth=C['red'], stripe=CREAM, wares='steamers', lamp='red', rise=1.1, skirt=C['rust'])),
    ('stallP', 4.6, 2.4, 1, dict(form='lean', cloth=C['ochre'], stripe=C['linen'], wares='fabric', reach=0.8, h=2.5, lamp='cream')),
    ('stallQ', 4.5, 2.3, 1, dict(form='lean', cloth=C['sage'], wares='produce', reach=0.8, lamp='cream')),
    ('stallR', 4.6, 2.4, 1, dict(form='tent', cloth=C['teal'], stripe=C['linen'], wares='pottery', lamp='red', rise=1.1)),
]
MARKET_PROPS = [
    ('goodsCartSacks', 2.9, 1.3, {'prop': 'cart', 'load': 'sacks'}), ('goodsCartMelons', 2.9, 1.3, {'prop': 'cart', 'load': 'melons'}), ('goodsCartPots', 2.9, 1.3, {'prop': 'cart', 'load': 'pots'}),
    ('goodsRackWarm', 3.0, 0.8, {'prop': 'clothRack', 'dyes': ('#8f3a2e', '#b08a46', '#a8643a', CREAM)}), ('goodsRackCool', 3.0, 0.8, {'prop': 'clothRack', 'dyes': ('#3f5873', '#5f6e7a', '#7a4f5a', CREAM)}),
    ('goodsBaskets', 1.1, 1.0, {'prop': 'baskets'}), ('goodsMat', 1.9, 1.2, {'prop': 'matWares'}), ('goodsStove', 1.6, 0.9, {'prop': 'stove'}),
    ('marketPoleRed', 0.3, 0.3, {'prop': 'marketPole', 'cloth': '#8f3a2e'}), ('marketPoleOchre', 0.3, 0.3, {'prop': 'marketPole', 'cloth': '#b08a3a'}),
]
