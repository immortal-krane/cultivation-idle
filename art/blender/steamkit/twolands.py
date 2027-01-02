"""What the new places of the Azure Foothills, Willowmere and Red Dust need and no other kit has (docs/world-plan/TWO-LANDS-PLAN.md,
section 12, and shared/world/places.json): the climbing kiln and the potter's things, the bee cliff, the whisker in its case, the
roofs that stand out of the lake, woven bamboo houses, the camphor, boats and what a boat builder does to them, the brewer's vats,
the rope ferries, the Red Organ, the dry aqueduct and the race track.

A set of its own (`--set twolands`, sheet steamKit_twolands), so no model of another set is touched. wildsouth.py builds with the
helpers at the top of this file. Fronts to -Y, metres, heights from the ground; a boat's z 0 is the water.

`points` in a piece's sockets names what Unity needs of it: where a thing is, where one stands to it, which way one then looks (0: -y).
"""
import math
import random

from mathutils import Matrix, Vector

import country as C
import gathering as G
import hotworks as HW
import kit
import kits
import landmarks as L
import parts as P

UP = Vector((0, 0, 1))
OLD, PALE, DARK, MID = '#6e5236', '#a8855a', '#4a4136', '#8a6238'          # timbers
CANE, GREEN_CANE, ROPE = '#a89a5c', '#7f8f4a', '#b39a6a'                    # bamboo dry and green, rope
IRON, CLAY, BLUE, EARTH = '#3a3633', '#a5714f', '#3f6a8c', '#8f7a5c'
LIVE = '#f0c070'                                                          # a lamp that burns


# -- small tools, shared with wildsouth.py ---------------------------------------------------------------------

def begin(spec, lod):
    return kit.Model(L._name(spec, lod)), random.Random(spec['seed']), []


def T(x=0.0, y=0.0, z=0.0, a=0.0):
    return Matrix.Translation((x, y, z)) @ kit.rot_z(a)


def tilt(deg, axis='X'):
    return Matrix.Rotation(math.radians(deg), 4, axis)


def wood(hexcol):
    return P.timber(hexcol)


def dot(hexcol):
    return G.dot(hexcol)


def iron():
    return P.flat(IRON, name='hoopIron')


def rock(hexcol, tag='cragS'):
    return kit.painted(tag + hexcol.lstrip('#'), hexcol, scale=1.6, depth=0.2)


def water():
    return kit.painted('pondWater', '#35504a', scale=2, depth=0.05, rough=0.1)


def cloth(hexcol):
    return kit.painted('kitCloth' + hexcol.lstrip('#'), hexcol, scale=3, depth=0.08)


def bar(m, M, p, q, w, d, mat):
    m.strut(tuple(M @ Vector(p)), tuple(M @ Vector(q)), w, d, mat)


def rod(m, M, p, q, r, mat, n=6):
    P.pole(m, tuple(M @ Vector(p)), tuple(M @ Vector(q)), r, mat, n=n)


def drum(m, M, r, z0, z1, mat, n=12, r1=None):
    r1 = r if r1 is None else r1
    m.lathe([(0, z0), (r, z0), (r1, z1), (0, z1)], mat, n=n, M=M, sharp_rings=(1, 2))


def rope(m, pts, r=0.02, n=5, mat=None):
    m.tube([(tuple(p), r) for p in pts], mat or dot(ROPE), n=n, cap_start=True, cap_end=True, side_ref=(1, 0, 0) if abs(Vector(pts[-1]).z - Vector(pts[0]).z) > 0.7 * (Vector(pts[-1]) - Vector(pts[0])).length else (0, 0, 1))


def slack(p, q, sag, k=8):
    p, q = Vector(p), Vector(q)
    return [p.lerp(q, i / k) - UP * (4 * sag * (i / k) * (1 - i / k)) for i in range(k + 1)]


def two(m, v, f, mat, smooth=False, detail=None):
    """A thin sheet seen from both sides, its faces a hair apart."""
    m.add(v, f, mat, smooth=smooth, hint=None if len(f) == 0 else _face_hint(v, f, 1), detail=detail)
    m.add(v, f, mat, smooth=smooth, hint=_face_hint(v, f, -1), detail=detail)


def _face_hint(v, f, s):
    a, b, c = (Vector(v[i]) for i in f[0][:3])
    n = (b - a).cross(c - a) * s
    return tuple(n) if n.length > 1e-9 else (0, 0, s)


def bowl(m, M, r, mat, n=9, deep=0.55, inner=None):
    m.lathe([(0, 0), (r * 0.42, 0), (r * 0.8, r * deep * 0.55), (r, r * deep), (r * 0.93, r * deep), (r * 0.7, r * deep * 0.55), (0, r * 0.12)], mat, n=n, M=M)


def pot(m, M, r, h, mat, n=10, neck=0.55):
    m.lathe([(0, 0), (r * 0.6, 0), (r, h * 0.38), (r * 0.95, h * 0.62), (r * neck, h * 0.86), (r * neck * 1.2, h), (r * neck * 0.9, h), (r * neck * 0.8, h * 0.84), (0, h * 0.7)], mat, n=n, M=M)


def turned(M, lo, hi):
    pts = [M @ Vector((x, y, z)) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]
    return tuple(min(p[k] for p in pts) for k in range(3)), tuple(max(p[k] for p in pts) for k in range(3))


def solid(m, cols, lo, hi, mat, M=None, **more):
    m.box(lo, hi, mat, M=M, **more)
    cols.append(turned(M, lo, hi) if M else (tuple(lo), tuple(hi)))


def point(name, at, stand=None, face=0, **more):
    r = lambda v: [round(float(c), 3) for c in v]
    return dict({'name': name, 'at': r(at)}, **({'stand': r(stand), 'face': face} if stand else {}), **more)


def out(m, cols, top, points=(), **more):
    if points:
        more['points'] = list(points)
    return L._out(m, cols, top, **more)


def boulder(m, rnd, at, size, mat, n=8, foot=True):
    """A rock with flat, broken faces, its foot in the ground."""
    prof = [(1.0, -0.6 if foot else -0.95), (1.06, 0.0), (0.86, 0.5), (0.5, 0.86), (0, 0.98)]
    if not foot:
        prof = [(0, -1)] + prof
    verts, rings = [], []
    ph = [rnd.uniform(0.82, 1.14) for _ in range(n)]
    for r, z in prof:
        if r == 0:
            rings.append([len(verts)])
            verts.append((0, 0, z * size[2]))
            continue
        row = []
        for i in range(n):
            a = 2 * math.pi * (i + rnd.uniform(-0.18, 0.18)) / n
            q = r * ph[i] * rnd.uniform(0.92, 1.07)
            row.append(len(verts))
            verts.append((q * size[0] * math.cos(a), q * size[1] * math.sin(a), (z + rnd.uniform(-0.07, 0.07)) * size[2]))
        rings.append(row)
    faces = []
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n
            faces.append((a[i], a[j], b[0]) if len(b) == 1 else (a[0], b[j], b[i]) if len(a) == 1 else (a[i], a[j], b[j], b[i]))
    M = Matrix.Translation(at) @ kit.rot_z(rnd.uniform(0, 360))
    m.add(verts, faces, mat, smooth=False, M=M, hint=lambda c, o=Vector(at): c - o + UP * 0.05)


def wall(m, cols, M, a, b, t, z0, z1, holes, mat, chunk=0.0):
    """A wall along the X of `M` from a to b, its outside at y 0, `t` thick, with real openings: (x0, x1, z0, z1) each."""
    parts, x = [], a
    for hx0, hx1, hz0, hz1 in sorted(holes):
        parts.append((x, hx0, z0, z1))
        if hz0 > z0 + 0.02:
            parts.append((hx0, hx1, z0, hz0))
        if hz1 < z1 - 0.02:
            parts.append((hx0, hx1, hz1, z1))
        x = hx1
    parts.append((x, b, z0, z1))
    for xa, xb, za, zb in parts:
        if xb - xa < 0.01:
            continue
        m.box((xa, 0, za), (xb, t, zb), mat, M=M)
        n = max(1, math.ceil((xb - xa) / chunk)) if chunk else 1
        for k in range(n):
            cols.append(turned(M, (xa + (xb - xa) * k / n, 0, za), (xa + (xb - xa) * (k + 1) / n, t, zb)))


def cabin(m, cols, lod, at, z, turn, size, mat, frame, roofmats, door=(0.0, 1.1, 2.05), wins='LR', kind='hip', reach=0.7, rise=None, courses=3,
          lift=0.1, gable=None, t=0.1, sill=0.95, bars=True, win=(1.0, 0.8), top=None, solid_far=True):
    """A small house one can walk into: walls with thickness, a way in, windows, posts at its corners, a roof seen from below.
    The floor is the caller's. Gives (M, the ridge's height)."""
    w, d, h = size
    M = T(at[0], at[1], z, turn)
    rise = rise or 0.5 * (d / 2 + reach) + 0.3
    if lod == 2:
        m.box((-w / 2, -d / 2, 0), (w / 2, d / 2, h), mat, M=M, skip=('bottom', 'top'))
        if door:
            m.box((door[0] - door[1] / 2, -d / 2 - 0.02, 0), (door[0] + door[1] / 2, -d / 2, door[2]), dot('#2b2622'), M=M, skip=('bottom', 'back'))
    quarter = abs(turn / 90 - round(turn / 90)) < 1e-3
    for f, long, deep in ((0, w, d), (180, w, d), (90, d, w), (-90, d, w)):
        side = {0: 'F', 180: 'B', 90: 'R', -90: 'L'}[f]
        N, hl, holes = M @ kit.rot_z(f) @ T(0, -deep / 2), long / 2 - (t if f in (90, -90) else 0), []
        if f == 0 and door:
            holes.append((door[0] - door[1] / 2, door[0] + door[1] / 2, 0, door[2]))
            for s in (-1, 1):  # a window each side of the way in, where there is room
                x = door[0] + s * (door[1] / 2 + 0.35 + win[0] / 2)
                if 'F' in wins and abs(x) + win[0] / 2 < hl - 0.2:
                    holes.append((x - win[0] / 2, x + win[0] / 2, sill, sill + win[1]))
        elif side in wins:
            k = max(1, round(long / 3.6))
            for i in range(k):
                x = -long / 2 + long * (i + 0.5) / k
                holes.append((x - win[0] / 2, x + win[0] / 2, sill, sill + win[1]))
        if lod < 2:
            wall(m, cols, N, -hl, hl, t, 0, h, holes, mat, chunk=0 if quarter else 0.5)
        else:
            wall(kit.Model('none'), cols, N, -hl, hl, t, 0, h, holes, mat, chunk=0 if quarter else 0.5)
            continue
        for x0, x1, z0, z1 in holes:
            if z0 > 0.1:  # a window: its frame, and bars or a propped blind
                m.box((x0 - 0.07, -0.05, z0 - 0.08), (x1 + 0.07, t + 0.03, z0 + 0.01), frame['X'], M=N)
                m.box((x0 - 0.07, -0.04, z1 - 0.01), (x1 + 0.07, t + 0.02, z1 + 0.07), frame['X'], M=N)
                if lod == 0 and bars:
                    n = 5
                    for i in range(n):
                        x = x0 + (x1 - x0) * (i + 0.5) / n
                        m.box((x - 0.018, t * 0.35, z0), (x + 0.018, t * 0.65, z1), frame['Z'], M=N, skip=('top', 'bottom'))
            else:
                for x in (x0 - 0.05, x1 + 0.05):
                    m.box((x - 0.06, -0.05, 0), (x + 0.06, t + 0.03, z1 + 0.05), frame['Z'], M=N, skip=('bottom',))
                m.box((x0 - 0.18, -0.065, z1), (x1 + 0.18, t + 0.04, z1 + 0.13), frame['X'], M=N)
    if lod < 2:
        for sx in (-1, 1):
            for sy in (-1, 1):
                x, y = sx * (w / 2 - 0.05), sy * (d / 2 - 0.05)
                m.box((x - 0.09, y - 0.09, 0), (x + 0.09, y + 0.09, h), frame['Z'], M=M, skip=('bottom', 'top'))
        for sy in (-1, 1):
            m.box((-w / 2 - 0.12, sy * (d / 2 - 0.05) - 0.08, h - 0.02), (w / 2 + 0.12, sy * (d / 2 - 0.05) + 0.08, h + 0.14), frame['X'], M=M)
        for sx in (-1, 1):
            m.box((sx * (w / 2 - 0.05) - 0.075, -d / 2 - 0.1, h - 0.035), (sx * (w / 2 - 0.05) + 0.075, d / 2 + 0.1, h + 0.125), frame['Y'], M=M)
    ry, rx = d / 2 + reach, w / 2 + (reach if kind == 'hip' else 0.45)
    flat = top or ((max(0.15, rx - ry * 0.85), 0) if kind == 'hip' else (rx, 0))
    eave = P.eave_for(z + h + 0.12, d / 2, ry, rise)
    if lod == 2:
        far_roof(m, T(at[0], at[1], 0, turn), (rx, ry), flat, eave, eave + rise, roofmats['tile'])
        return M, eave + rise
    under = P.roof(m, (rx, ry), flat, eave, eave + rise, roofmats, sides='FBLR' if kind == 'hip' else 'FB', at=at, turn=turn, lift=lift, cover='courses',
                   courses=courses if lod == 0 else 1, horns=False)
    if kind != 'hip':
        for s in (-1, 1):
            P.gable(m, s * (w / 2 - 0.06), d / 2, z + h + 0.02, under, gable or mat, wood=frame if lod == 0 else None, face=s, M=T(at[0], at[1], 0, turn))
    return M, eave + rise


def far_roof(m, M, half, top, z0, z1, mat):
    """A roof from far off: two or four plain slopes, and its underside."""
    (a, b), (c, d) = half, top
    v = [(-a, -b, z0), (a, -b, z0), (a, b, z0), (-a, b, z0), (-c, -d, z1), (c, -d, z1), (c, d, z1), (-c, d, z1)]
    m.add(v, [(0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 5), (3, 0, 4, 7), (4, 5, 6, 7)], mat, smooth=False, M=M, hint=(0, 0, 1))
    m.add(v[:4], [(0, 1, 2, 3)], mat, smooth=False, M=M, hint=(0, 0, -1))


def thatch(hexcol='#8f8265'):
    return P.plain_mats(hexcol, name='kitThatch')


def tiles(hexcol='#45484a', wood_='#4a4136'):
    mats = P.tile_mats(hexcol, cap=P.shade(hexcol, 1.22), pan=P.shade(hexcol, 0.66), fascia=wood_, under=wood_)
    return dict(mats, pan=mats['tile'], pan_x=mats['tile'])


def table(m, cols, M, w=1.0, d=0.8, h=0.74, t=None, legs=0.035):
    t = t or wood(MID)
    m.box((-w / 2, -d / 2, h - 0.05), (w / 2, d / 2, h), t['X'], M=M)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * (w / 2 - 0.08), sy * (d / 2 - 0.08)
            m.box((x - legs, y - legs, 0), (x + legs, y + legs, h - 0.05), t['Z'], M=M, skip=('bottom', 'top'))
        m.box((sx * (w / 2 - 0.08) - 0.02, -d / 2 + 0.1, 0.16), (sx * (w / 2 - 0.08) + 0.02, d / 2 - 0.1, 0.21), t['Y'], M=M)
    cols.append(turned(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, h)))


def stool(m, M, t=None, r=0.17, h=0.44):
    t = t or wood(MID)
    drum(m, M, r, h - 0.05, h, t['X'], n=9)
    for a in (0.5, 2.6, 4.7):
        rod(m, M, (0.7 * r * math.cos(a), 0.7 * r * math.sin(a), h - 0.05), (1.05 * r * math.cos(a), 1.05 * r * math.sin(a), 0), 0.02, t['Z'], n=5)


def cot(m, cols, M, w=0.95, long=1.95, quilt='#5f6e7a', t=None):
    """A low bed, head to +y."""
    t = t or wood(OLD)
    for sx in (-1, 1):
        for y in (-long / 2 + 0.05, long / 2 - 0.05):
            m.box((sx * (w / 2 - 0.05) - 0.04, y - 0.04, 0), (sx * (w / 2 - 0.05) + 0.04, y + 0.04, 0.5 if y < 0 else 0.78), t['Z'], M=M, skip=('bottom',))
        m.box((sx * (w / 2 - 0.05) - 0.03, -long / 2 + 0.09, 0.24), (sx * (w / 2 - 0.05) + 0.03, long / 2 - 0.09, 0.36), t['Y'], M=M)
    m.box((-w / 2 + 0.09, long / 2 - 0.07, 0.3), (w / 2 - 0.09, long / 2 - 0.03, 0.72), t['X'], M=M)
    m.box((-w / 2 + 0.08, -long / 2 + 0.06, 0.28), (w / 2 - 0.08, long / 2 - 0.09, 0.42), cloth('#d8cdb2'), M=M)
    m.box((-w / 2 + 0.03, -long / 2 + 0.03, 0.36), (w / 2 - 0.03, long / 2 - 0.62, 0.49), cloth(quilt), M=M)
    m.box((-w / 4, long / 2 - 0.44, 0.42), (w / 4, long / 2 - 0.14, 0.52), cloth('#c2b28a'), M=M)
    cols.append(turned(M, (-w / 2, -long / 2, 0), (w / 2, long / 2, 0.5)))


def shelf(m, cols, M, w=1.2, h=1.7, d=0.34, levels=4, t=None):
    """Bare shelves, their back to +y. Gives the height of each board."""
    t = t or wood(MID)
    for sx in (-1, 1):
        for y in (-d / 2 + 0.03, d / 2 - 0.03):
            m.box((sx * (w / 2 - 0.03) - 0.03, y - 0.03, 0), (sx * (w / 2 - 0.03) + 0.03, y + 0.03, h), t['Z'], M=M, skip=('bottom',))
    at = [0.12 + (h - 0.2) * k / (levels - 1) for k in range(levels)]
    for z in at:
        m.box((-w / 2 + 0.02, -d / 2 - 0.015, z - 0.035), (w / 2 - 0.02, d / 2 + 0.01, z), t['X'], M=M)
    cols.append(turned(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, h)))
    return at


def leafy(m, rnd, at, r, mats, n=26, squash=0.6, size=0.3):
    """A small bush: a dark heart and leaves standing out of it."""
    P.ball(m, at, r * 0.7, mats[0], n=7, rings=4, squash=(1, 1, squash))
    for k in range(n):
        a, u = k * 2.399, 1 - 1.4 * (k + 0.5) / n
        f = math.sqrt(max(0, 1 - u * u))
        d = Vector((f * math.cos(a), f * math.sin(a), u * squash))
        G.leaf(m, tuple(Vector(at) + d * r * 0.55), (d.x, d.y, 0.001), size * rnd.uniform(0.8, 1.2), size * 0.36, mats[1 + k % (len(mats) - 1)], droop=0.6, rise=0.25 + 0.6 * max(0, u), parts=2)


# -- the Blue Bowl Kiln ---------------------------------------------------------------------------------------

def _brick():
    return P.stone(0.34, 0.12, hexcol='#96604a')


def _hump(m, y0, y1, z, rx, rz, mat, lod, soot=None):
    """One chamber's vault, along Y: fullest in the middle, its two ends closed."""
    n, k = (12, 8, 6)[lod], (6, 3, 2)[lod]
    rows = []
    for j in range(k + 1):
        u = j / k
        f = 0.84 + 0.16 * math.sin(math.pi * u) ** 0.6
        rows.append([(rx * f * math.cos(math.pi * i / n), y0 + (y1 - y0) * u, z + rz * f * math.sin(math.pi * i / n) ** 0.85 if 0 < i < n else z) for i in range(n + 1)])
    v = [p for r in rows for p in r]
    f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(k) for i in range(n)]
    m.add(v, f, mat, smooth=False, hint=lambda c: Vector((c.x, 0, c.z - z + 0.05)))
    m.add(rows[0], [tuple(range(n + 1))], mat, smooth=False, hint=(0, -1, 0))
    m.add(rows[-1], [tuple(range(n + 1))], mat, smooth=False, hint=(0, 1, 0))


def climb_kiln(spec, lod=0):
    """Seven chambers climbing the slope one behind the other, thirty metres from the fire mouth to the chimney, a path of steps up its
    right side with a door to every chamber, and roofs in three steps over the upper six. The third chamber stands open."""
    m, rnd, cols = begin(spec, lod)
    brick, foot, daub, t, d = _brick(), P.stone(0.6, 0.25, hexcol='#857a68'), P.flat(CLAY, name='kilnDaub'), wood(OLD), wood(DARK)
    dark, pts = P.flat('#2b2622', name='kilnBlack'), []
    N, step, start, z0, rise = 7, 3.7, -12.6, 0.4, 0.8
    # the fire box and its mouth, low and in front
    y = start
    m.box((-1.9, y - 1.9, -1.4), (1.9, y, z0), foot, skip=('bottom',))
    _hump(m, y - 1.6, y + 0.1, z0 - 0.1, 1.45, 1.45, brick, lod)
    for s in (-1, 1):
        m.box((s * 0.95 - 0.55, y - 2.3, -1.4), (s * 0.95 + 0.55, y - 1.55, 1.5), brick, skip=('bottom',))
    m.box((-1.5, y - 2.3, 1.12), (1.5, y - 1.55, 1.75), brick)
    m.box((-1.62, y - 2.4, 1.75), (1.62, y - 1.5, 1.88), P.flat('#7b786f'))
    m.box((-0.4, y - 1.7, -0.2), (0.4, y - 1.6, 1.12), dark)
    m.box((-0.4, y - 2.4, -1.4), (0.4, y - 1.6, 0.12), foot, skip=('bottom',))
    if lod == 0:  # soot over the mouth, and ash raked out before it
        m.box((-0.34, y - 2.315, 1.13), (0.34, y - 2.3, 1.62), dark, skip=('bottom',))
        m.lathe([(0.75, 0.0), (0.5, 0.1), (0, 0.17)], P.flat('#8d8880', name='kilnAsh'), n=9, smooth=False, M=T(0.1, y - 3.0) @ Matrix.Diagonal((1.2, 0.7, 1, 1)), hint=(0, 0, 1))
    cols.append(((-1.9, y - 2.3, -1.4), (1.9, y, 1.9)))
    pts.append(point('fire', (0, y - 1.95, 0.12), (0, y - 3.3, 0), 180))
    for k in range(N):
        a, z = start + step * k, z0 + rise * k
        b, big = a + step, 1.0 - 0.02 * k
        m.box((-2.15, a, -1.5 + rise * k * 0.8), (2.1, b, z), foot, skip=('bottom',))
        _hump(m, a + 0.04, b - 0.04, z, 1.78 * big, 1.95 * big, brick, lod)
        cols.append(((-1.8, a, -1.5), (1.8, b, z + 1.8)))
        # the path: three steps, then a landing before the door
        if lod < 2:
            for j in range(3):
                m.box((2.1, a + 0.32 * j, -1.6 + rise * k * 0.8), (3.35, a + 0.32 * (j + 1), z - rise * 0.75 + 0.2 * j), foot, skip=('bottom',))
        m.box((2.1, a + 0.96 if lod < 2 else a, -1.6 + rise * k * 0.8), (3.35, b, z), foot, skip=('bottom',))
        cols.append(((2.1, a + 0.96, -1.6), (3.35, b, z)))
        cols.append(((2.1, a - 0.02, z - rise), (3.35, a + 0.98, z), 'ramp'))
        yc = a + 2.35
        pts.append(point(f'chamber{k + 1}', (2.0, yc, z + 0.7), (2.8, yc, z), 270))
        if lod == 2:
            continue
        for s in (-1, 1):  # the door's porch
            m.box((1.2, yc + s * 0.52 - 0.12, z), (2.06, yc + s * 0.52 + 0.12, z + 1.3), brick, skip=('bottom',))
        m.box((1.0, yc - 0.7, z + 1.3), (2.12, yc + 0.7, z + 1.52), brick)
        if k != 2:  # bricked up, every brick numbered in the potter's head, and daubed
            m.box((1.6, yc - 0.4, z), (1.92, yc + 0.4, z + 1.3), daub, skip=('bottom',))
            if lod == 0:
                m.box((1.92, yc - 0.07, z + 0.75), (1.95, yc + 0.07, z + 0.89), dark)
                for j in range(3):
                    m.box((1.915, yc - 0.36 + 0.02 * (j % 2), z + 0.22 + 0.36 * j), (1.935, yc + 0.34, z + 0.235 + 0.36 * j), P.flat('#7a5038', name='kilnJoint'))
        else:
            m.box((1.72, yc - 0.4, z), (1.76, yc + 0.4, z + 1.3), dark)
            for j in range(3):
                zz = z + 0.06 + 0.42 * j
                m.box((1.76, yc - 0.4, zz - 0.05), (2.04, yc + 0.4, zz), daub)
                if lod == 0:
                    for i in range(3):
                        bowl(m, T(1.9, yc - 0.25 + 0.25 * i, zz), 0.105, P.flat((BLUE, '#4f7fa0', '#38566f')[(i + j) % 3], name='glaze' + 'ABC'[(i + j) % 3]), n=8, deep=0.7)
        if lod == 0:
            for s in (-1, 1):  # where sticks are thrown in, a clay plug in each
                for yy in (a + 0.75, b - 0.6):
                    M = Matrix.Translation((s * 1.02, yy, z + 1.52)) @ tilt(s * 35, 'Y')
                    drum(m, M, 0.13, -0.05, 0.16, daub, n=8, r1=0.09)
    # the chimney at the head
    y, z = start + step * N, z0 + rise * N
    m.box((-1.2, y, z - 3.2), (1.2, y + 1.7, z + 1.2), foot, skip=('bottom',))
    m.taper((0, y + 0.85), z + 1.2, z + 4.2, (1.7, 1.4), (1.25, 1.05), brick, skip=('bottom', 'top'))
    m.box((-0.75, y + 0.2, z + 4.2), (0.75, y + 1.5, z + 4.36), P.flat('#7b786f'))
    m.box((-0.45, y + 0.45, z + 4.3), (0.45, y + 1.25, z + 4.38), dark)
    cols.append(((-1.2, y, z - 3.2), (1.2, y + 1.7, z + 4.3)))
    # roofs in three steps
    straw = thatch()
    for k in range(3):
        a, b = start + step * (1 + 2 * k) + 0.25, start + step * (3 + 2 * k) - 0.1
        z, yc, half = z0 + rise * (1 + 2 * k), (start * 2 + step * (4 + 4 * k)) / 2, step - 0.15
        eave, cx = z + 3.0, 0.55
        ys = [yc - half + 0.35, yc, yc + half - 0.35]
        for s, x in ((-1, -2.45), (1, 3.55)):
            for j, yy in enumerate(ys if lod < 2 else (ys[0], ys[2])):
                low = -1.4 + rise * (1 + 2 * k) * 0.8
                m.box((x - 0.09, yy - 0.09, low), (x + 0.09, yy + 0.09, eave), t['Z'], skip=('bottom',))
                cols.append(((x - 0.09, yy - 0.09, low), (x + 0.09, yy + 0.09, eave)))
            m.box((x - 0.08, yc - half, eave - 0.1), (x + 0.08, yc + half, eave + 0.1), t['Y'])
        ridge = eave + 1.75
        if lod < 2:
            for yy in ys:  # trusses
                m.box((-2.6, yy - 0.07, eave - 0.12), (3.7, yy + 0.07, eave + 0.04), t['X'])
                m.box((cx - 0.07, yy - 0.06, eave + 0.04), (cx + 0.07, yy + 0.06, ridge - 0.06), t['Z'], skip=('bottom',))
                for s in (-1, 1):
                    m.strut((cx + s * 1.3, yy, eave), (cx, yy, ridge - 0.55), 0.08, 0.08, t['Z'])
        if lod == 2:
            far_roof(m, T(cx, yc, 0, 90), (half + 0.35, 3.75), (half + 0.35, 0), eave - 0.12, ridge + 0.1, straw['tile'])
            continue
        P.roof(m, (half + 0.35, 3.75), (half + 0.35, 0), eave - 0.12, ridge + 0.1, straw, sides='FB', at=(cx, yc), turn=90, lift=0.0, curve=1.12, cover='courses', courses=4 if lod == 0 else 1, horns=False)
    if lod == 0:  # pine to burn, split and dry along the left
        for a in (-11.9, -8.4):
            C._stack(m, -3.3, -2.35, a, a + 0.55, 0.0, 6)
            C._stack(m, -3.3, -2.35, a + 0.6, a + 1.15, 0.0, 5)
            cols.append(((-3.3, a, 0), (-2.35, a + 1.15, 0.95)))
    return out(m, cols, z0 + rise * N + 4.3, pts)


def kiln_fire(m, spec):
    """What burns in the mouth of the kiln (and the lime kiln): coals and tongues of flame, to be set at the point `fire`."""
    HW.flames(m, (0, 0, 0), 0.34, 0.75, seed=5)


def potter_wheel(m, spec):
    """A kick wheel in its frame, a bench across it, a bowl half thrown and a basin of slip."""
    t, d, wet, cols = wood(MID), wood(OLD), P.flat('#8f8f8a', name='clayWet'), []
    for sx in (-1, 1):
        for y in (-0.42, 0.5):
            m.box((sx * 0.52 - 0.045, y - 0.045, 0), (sx * 0.52 + 0.045, y + 0.045, 0.66 if y > 0 else 0.7), d['Z'], skip=('bottom',))
        m.box((sx * 0.52 - 0.035, -0.4, 0.1), (sx * 0.52 + 0.035, 0.48, 0.18), d['Y'])
        m.box((sx * 0.52 - 0.035, -0.4, 0.56), (sx * 0.52 + 0.035, 0.48, 0.64), d['Y'])
    m.box((-0.6, 0.34, 0.66), (0.6, 0.66, 0.72), t['X'])  # the seat
    m.box((-0.6, -0.5, 0.7), (0.6, -0.36, 0.75), t['X'])
    m.box((-0.5, -0.12, 0.08), (0.5, 0.0, 0.14), d['X'])
    drum(m, T(0, -0.06), 0.46, 0.17, 0.25, t['X'], n=18)       # the wheel one kicks
    rod(m, T(0, -0.06), (0, 0, 0.12), (0, 0, 0.72), 0.03, iron(), n=8)
    m.box((-0.5, -0.1, 0.52), (0.5, -0.02, 0.58), d['X'])
    drum(m, T(0, -0.06), 0.19, 0.72, 0.755, t['X'], n=16)      # the head
    m.lathe([(0, 0.755), (0.075, 0.755), (0.085, 0.8), (0.14, 0.88), (0.15, 0.93), (0.138, 0.93), (0.12, 0.88), (0.06, 0.8), (0, 0.79)], wet, n=16, M=T(0, -0.06))
    drum(m, T(-0.38, -0.43, 0.75), 0.1, 0, 0.09, P.flat(CLAY, name='kilnDaub'), n=10, r1=0.12)
    m.lathe([(0, 0.075), (0.112, 0.075)], wet, n=10, M=T(-0.38, -0.43, 0.75), hint=(0, 0, 1))
    P.ball(m, (0.36, -0.43, 0.8), 0.07, wet, n=8, rings=5, squash=(1.1, 0.9, 0.8))
    P.ball(m, (0.44, 0.02, 0.03), 0.13, wet, n=8, rings=5, squash=(1.2, 1, 0.75))


def glaze_bench(m, spec):
    """Four jars of glaze sunk in a bench, biscuit bowls upside down to dry, a ladle and brushes."""
    t, d, bis = wood(MID), wood(OLD), P.flat('#cdb08e', name='clayBiscuit')
    table(m, [], T(), 1.9, 0.72, 0.78, t, legs=0.045)
    for k, c in enumerate((BLUE, '#d9d2c0', '#5f7a55', '#6b4030')):
        M = T(-0.72 + 0.32 * k, 0.12, 0.78)
        m.lathe([(0, 0), (0.105, 0), (0.13, 0.1), (0.115, 0.2), (0.1, 0.2), (0.1, 0.15), (0, 0.15)], P.flat(CLAY, name='kilnDaub'), n=10, M=M)
        m.lathe([(0, 0.165), (0.103, 0.165)], P.flat(c, name='glazeWet' + str(k)), n=10, M=M, hint=(0, 0, 1))
    for i in range(5):
        M = T(0.42 + 0.23 * (i % 3) - (0.1 if i > 2 else 0), 0.12 - 0.24 * (i // 3), 0.78)
        m.lathe([(0.1, 0), (0.085, 0.035), (0.045, 0.066), (0.045, 0.078), (0, 0.078)], bis, n=10, M=M, hint=lambda c, o=M.translation: Vector((c.x - o.x, c.y - o.y, 0.05)))
    rod(m, T(-0.55, -0.2, 0.795), (0, 0, 0), (0.42, 0.05, 0), 0.012, d['X'], n=5)
    bowl(m, T(-0.62, -0.21, 0.785), 0.05, d['X'], n=8)
    for k in range(3):
        rod(m, T(0.0, -0.22 + 0.05 * k, 0.79), (0, 0, 0), (0.24, 0.02 * k, 0), 0.007, wood(CANE)['X'], n=5)
        drum(m, T(-0.05, -0.222 + 0.05 * k, 0.79) @ tilt(90, 'Y'), 0.011, 0, 0.05, dot('#3a3633'), n=5, r1=0.007)


def pot_rack(m, spec):
    """Drying racks: ware boards on pegs, bowls on them (`ware`: raw, or the spoiled things of forty years)."""
    rnd, t, d = random.Random(spec['seed']), wood(MID), wood(OLD)
    spoiled, w = spec.get('ware') == 'spoiled', spec['w'] / 2 - 0.05
    raw = [P.flat('#b9a58c', name='clayDry'), P.flat('#cdb08e', name='clayBiscuit')]
    blue = [P.flat(BLUE, name='glazeA'), P.flat('#4f7fa0', name='glazeB'), P.flat('#38566f', name='glazeC'), P.flat('#6b4030', name='glazeWet3'), raw[1]]
    at = shelf(m, [], T(), 2 * w, 1.75, 0.42, 4, d)
    for k, z in enumerate(at[:-1] if not spoiled else at):
        if not spoiled:
            m.box((-w - 0.12, -0.2, z), (w + 0.12, 0.2, z + 0.025), t['X'])
            z += 0.025
        x = -w + 0.16
        while x < w - 0.12:
            r = rnd.uniform(0.085, 0.12)
            if not spoiled:
                for y in (-0.1, 0.1):
                    if k % 2:
                        pot(m, T(x, y, z), r * 0.8, r * 2.1, raw[k % 2], n=8)
                    else:
                        bowl(m, T(x, y, z), r * 0.85, raw[k % 2], n=8, deep=0.8)
                x += 0.24
            else:  # each fell, ran, cracked or grew into its neighbour in its own way
                q = blue[rnd.randrange(5)]
                M = T(x, rnd.uniform(-0.05, 0.05), z - 0.004) @ kit.rot_z(rnd.uniform(0, 360)) @ tilt(rnd.uniform(3, 14)) @ Matrix.Diagonal((1, rnd.uniform(0.6, 0.95), rnd.uniform(0.7, 1.15), 1))
                (pot(m, M, r, r * rnd.uniform(1.6, 2.6), q, n=9, neck=rnd.uniform(0.4, 0.8)) if rnd.random() < 0.6 else bowl(m, M, r * 1.15, q, n=9, deep=0.8))
                x += rnd.uniform(0.24, 0.36)


def tread_pit(m, spec):
    """Where clay is trodden: a boarded pit with an uneven grey floor, footprints, a spade and a water jar."""
    rnd, t, wet = random.Random(spec['seed']), wood(OLD), P.flat('#8f8f8a', name='clayWet')
    w, d = 1.3, 0.95
    for s in (-1, 1):
        m.box((-w - 0.06, s * d - 0.05, -0.3), (w + 0.06, s * d + 0.05, 0.22), t['X'], skip=('bottom',))
        m.box((s * w - 0.05, -d + 0.05, -0.3), (s * w + 0.05, d - 0.05, 0.2), t['Y'], skip=('bottom',))
        for x in (-0.8, 0.5):
            m.box((x - 0.04, s * (d + 0.09) - 0.04, -0.3), (x + 0.04, s * (d + 0.09) + 0.04, 0.3), t['Z'], skip=('bottom',))
    nx, ny = 11, 8
    z = [[0.09 + rnd.uniform(-0.035, 0.035) + 0.05 * math.sin(i * 1.3 + j) for i in range(nx + 1)] for j in range(ny + 1)]
    for i, j in ((3, 3), (4, 5), (6, 3), (7, 5), (8, 3)):
        z[j][i] = z[j][i + 1] = 0.02
    m.add([(-w + 0.04 + (2 * w - 0.08) * i / nx, -d + 0.04 + (2 * d - 0.08) * j / ny, z[j][i]) for j in range(ny + 1) for i in range(nx + 1)],
          [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)], wet, smooth=False, hint=(0, 0, 1))
    P.ball(m, (0.75, 0.45, 0.14), 0.3, wet, n=9, rings=5, squash=(1.2, 0.9, 0.7))
    spade(m, T(0.62, 0.38, 0.22) @ tilt(-14) @ tilt(8, 'Y'))
    P.jar(m, (-w - 0.5, 0.3, 0), scale=0.75)


def spade(m, M):
    rod(m, M, (0, 0, 0.24), (0, 0, 1.12), 0.018, wood(MID)['Z'], n=6)
    m.box((-0.07, -0.016, 1.1), (0.07, 0.016, 1.14), wood(MID)['X'], M=M)
    m.box((-0.1, -0.012, 0.0), (0.1, 0.012, 0.28), iron(), M=M)
    m.box((-0.03, -0.02, 0.26), (0.03, 0.02, 0.4), iron(), M=M)


# -- the clay pits ---------------------------------------------------------------------------------------------

LAYERS = [(0.0, 0.55, '#6f7a80'), (0.55, 0.95, '#7f8a88'), (0.95, 1.35, '#b39a6a'), (1.35, 1.43, '#2f2a27'), (1.43, 1.95, '#8f7a5c'), (1.95, 2.12, '#8d8a80'), (2.12, 2.7, '#7c674c'), (2.7, 3.0, '#5b4a35')]


def clay_wall(spec, lod=0):
    """The cut face of the old pit, layer under layer: blue clay, river sand with shells in it, the black line of a fire, earth, a road's
    stones, earth again and this year's mud under grass. It bends round, with a ledge to stand on and a ladder."""
    m, rnd, cols = begin(spec, lod)
    n, R, half = (22, 11, 5)[lod], 7.5, 34
    ang = [math.radians(-90 - half + 2 * half * i / n) for i in range(n + 1)]
    jig = [rnd.uniform(-0.12, 0.12) for _ in ang]

    def at(i, z, back=0.0):
        r = R + 0.16 * z + jig[i] * (1 - z / 5) - back
        return Vector((r * math.cos(ang[i]), -(R - 1.2) - r * math.sin(ang[i]), z))
    for k, (a, b, c) in enumerate(LAYERS):
        mat, lip = P.flat(c, name=f'pitLayer{k}', bands=True), (0.0, 0.05, -0.05, -0.02, 0.03, 0.08, 0.0, 0.1)[k]
        wob = lambda i, z: 0 if z in (0.0, 3.0) else 0.06 * math.sin(i * 0.8 * 22 / n + round(z * 7))
        lo = [at(i, a + wob(i, a)) - Vector((0, lip, 0)) for i in range(n + 1)]
        hi = [at(i, b + wob(i, b)) - Vector((0, lip, 0)) for i in range(n + 1)]
        mid = [p.lerp(q, 0.5) - Vector((0, rnd.uniform(-0.03, 0.05), 0)) for p, q in zip(lo, hi)]
        rows = [lo, mid, hi] if lod == 0 and b - a > 0.2 else [lo, hi]
        v = [tuple(p) for r in rows for p in r]
        m.add(v, [(r * (n + 1) + i, r * (n + 1) + i + 1, (r + 1) * (n + 1) + i + 1, (r + 1) * (n + 1) + i) for r in range(len(rows) - 1) for i in range(n)], mat, smooth=False, hint=(0, -1, 0.1))
        ledge = [tuple(p) for p in hi] + [tuple(p + Vector((0, 0.35, 0.0))) for p in hi]
        m.add(ledge, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], mat, smooth=False, hint=(0, 0, 1))
    grass, soil = P.flat('#6f8a4e', name='southGrass', bands=True), P.flat('#7c674c', name='pitLayer6', bands=True)
    rim = [at(i, 3.0) - Vector((0, 0.12, 0)) for i in range(n + 1)]
    m.add([tuple(p + UP * 0.03) for p in rim] + [tuple(p + Vector((0, 1.6, 0.12))) for p in rim] + [(p.x * 1.05, p.y + 3.4, -0.3) for p in rim],
          [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)] + [(n + 1 + i, n + 2 + i, 2 * n + 3 + i, 2 * n + 2 + i) for i in range(n)], grass, smooth=False, hint=(0, 0.4, 1))
    for i, s in ((0, -1), (n, 1)):  # its two ends run into the bank
        p = [tuple(at(i, z)) for z in (0, 1.5, 3.0)]
        m.add(p + [tuple(rim[i] + Vector((0, 1.6, 0.12))), (rim[i].x * 1.05, rim[i].y + 3.4, -0.3)], [(0, 1, 2, 3, 4)], soil, smooth=False, hint=(s, 0, 0))
    for i in range(0, n, max(1, n // 8)):
        a, b = at(i, 0), at(min(n, i + max(1, n // 8)), 0)
        cols.append(((min(a.x, b.x), min(a.y, b.y) - 0.1, -0.3), (max(a.x, b.x), max(a.y, b.y) + 1.8, 3.0)))
    pts = [point('wall', (0, at(n // 2, 1.4).y, 1.4), (0, at(n // 2, 1.4).y - 1.3, 0), 180)]
    if lod == 0:
        shell, stone = dot('#d9d0bb'), dot('#8d8a80')
        for k in range(26):  # shells in the sand, the road's stones, roots under the grass
            i = rnd.randrange(1, n)
            p = at(i, rnd.uniform(1.02, 1.28)) - Vector((0, -0.02, 0))
            P.ball(m, tuple(p), rnd.uniform(0.025, 0.045), shell, n=6, rings=3, squash=(1.2, 0.8, 0.7))
        for i in range(1, n):
            p = at(i, 2.03) - Vector((0, 0.03, 0))
            P.ball(m, tuple(p), rnd.uniform(0.08, 0.12), stone, n=6, rings=4, squash=(1.5, 0.9, 0.7))
        for k in range(12):
            i = rnd.randrange(1, n)
            p = at(i, 2.95) - Vector((0, 0.1, 0))
            G.stalk(m, tuple(p), tuple(p + Vector((rnd.uniform(-0.1, 0.1), -0.05, -rnd.uniform(0.3, 0.7)))), 0.014, dot('#6a5240'))
        for k in range(16):
            i = rnd.randrange(0, n + 1)
            p = rim[i] + Vector((0, rnd.uniform(0.1, 0.9), 0.04))
            for j in range(4):
                G.leaf(m, tuple(p), G.turn(j * 1.6 + k), 0.24, 0.035, dot('#6f8a4e'), droop=0.7, rise=1.3, parts=2)
        P.ladder(m, (-2.9, at(4, 0).y - 1.1, 0), (-2.9, at(4, 2).y + 0.1, 3.1), 0.5, wood(MID), rungs=8)
        spade(m, T(1.7, at(16, 0).y - 0.35, 0) @ tilt(-16))
        P.basket(m, (2.3, at(16, 0).y - 0.7, 0), r=0.3, h=0.32)
        P.ball(m, (2.3, at(16, 0).y - 0.7, 0.26), 0.24, P.flat('#6f7a80', name='pitLayer0', bands=True), n=8, rings=4, squash=(1, 1, 0.5))
    return out(m, cols, 3.2, pts)


def lost_shelf(m, spec):
    """A shelf for what turned up: shoes that have lost their fellows, a lantern, a comb, a parcel in oiled cloth, a hat, a spoon."""
    rnd, t = random.Random(3), wood(OLD)
    at = shelf(m, [], T(), 2.2, 1.7, 0.36, 4, t)
    red, blue, tan = cloth('#8f3a2e'), cloth('#3f5873'), cloth('#c2b28a')
    for k in range(7):  # children's shoes, all for the left foot
        M = T(-0.9 + 0.28 * k, -0.02, at[1]) @ kit.rot_z(rnd.uniform(-9, 9))
        s = rnd.uniform(0.85, 1.05)
        m.add([(x * s, y * s, z * s) for x, y, z in ((-.045, .09, 0), (.045, .09, 0), (.05, -.06, 0), (.012, -.12, 0), (-.045, -.07, 0), (-.04, .09, .075), (.04, .09, .075), (.043, -.03, .06), (.01, -.1, .045), (-.038, -.04, .06))],
              [(0, 1, 2, 3, 4), (5, 6, 7, 8, 9), (0, 1, 6, 5), (1, 2, 7, 6), (2, 3, 8, 7), (3, 4, 9, 8), (4, 0, 5, 9)], (red, blue, tan)[k % 3], smooth=False, M=M)
        m.box((-0.022 * s, -0.02 * s, 0.05), (0.022 * s, 0.075 * s, 0.072 * s + 0.006), dot('#2b2622'), M=M)
    P.lantern(m, (-0.75, 0, at[2] + 0.52), r=0.12, paper='#c9bfa4')
    m.box((-0.45, -0.12, at[2] - 0.004), (-0.12, 0.1, at[2] + 0.1), tan)  # the parcel, and its string
    m.box((-0.3, -0.127, at[2] - 0.01), (-0.27, 0.107, at[2] + 0.107), dot(ROPE))
    m.lathe([(0.24, 0), (0.2, 0.03), (0, 0.17)], wood(CANE)['X'], n=12, smooth=False, M=T(0.35, 0, at[2]), hint=(0, 0, 1))
    m.box((0.72, -0.05, at[2]), (0.9, 0.02, at[2] + 0.015), wood(PALE)['X'])  # half a comb
    for k in range(8):
        m.box((0.725 + 0.021 * k, -0.11, at[2]), (0.735 + 0.021 * k, -0.05, at[2] + 0.012), wood(PALE)['X'])
    for k in range(5):
        pot(m, T(-0.85 + 0.36 * k, 0.03, at[0]), 0.1 + 0.02 * (k % 2), 0.26, P.flat((CLAY, '#7a5038')[k % 2], name=('kilnDaub', 'kilnJoint')[k % 2]), n=9)
    rod(m, T(0.85, 0, at[0]), (0, -0.1, 0.02), (0.1, 0.05, 0.3), 0.014, dot('#7a6a42'), n=5)
    P.sack(m, tan, w=0.3, h=0.3, M=T(-0.8, 0, at[3]))
    P.basket(m, (-0.3, 0, at[3]), r=0.16, h=0.18)
    m.box((0.1, -0.12, at[3]), (0.5, 0.12, at[3] + 0.16), wood(MID)['X'])
    m.box((0.09, -0.13, at[3] + 0.16), (0.51, 0.13, at[3] + 0.2), t['X'])


def clay_toys(m, spec):
    """Toys no longer than a hand, pressed by somebody with a good thumb: the goose, or its fellows, an ox, a dog, a carp and a boat."""
    c = P.flat('#8b98a0', name='toyClay')

    def ball(x, y, z, r, sq):
        P.ball(m, (x, y, z), r, c, n=9, rings=6, squash=sq)
    if spec['toy'] == 'goose':
        ball(0, 0, 0.034, 0.034, (0.8, 1.35, 0.95))
        m.tube([((0, -0.034, 0.045), 0.012), ((0, -0.05, 0.066), 0.0075), ((0, -0.05, 0.088), 0.0072), ((0, -0.054, 0.1), 0.011), ((0, -0.066, 0.1), 0.007), ((0, -0.079, 0.096), 0.004)], c, n=7, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
        m.lathe([(0.014, 0), (0, 0.03)], c, n=5, M=Matrix.Translation((0, 0.042, 0.04)) @ tilt(-65))
        return
    ball(-0.17, 0, 0.045, 0.034, (0.85, 1.35, 0.85))  # the ox
    ball(-0.17, -0.055, 0.055, 0.02, (0.9, 1.1, 0.95))
    for s in (-1, 1):
        m.tube([((-0.17 + s * 0.012, -0.055, 0.07), 0.005), ((-0.17 + s * 0.034, -0.06, 0.082), 0.003)], c, n=5, cap_end=True)
        for y in (-0.03, 0.03):
            rod(m, T(-0.17 + s * 0.016, y), (0, 0, 0.03), (0, 0, 0), 0.009, c, n=6)
            rod(m, T(-0.055 + s * 0.011, y * 0.8), (0, 0, 0.03), (0, 0, 0), 0.006, c, n=6)
    ball(-0.055, 0, 0.038, 0.022, (0.8, 1.5, 0.85))  # the dog
    ball(-0.055, -0.037, 0.058, 0.015, (0.9, 1.25, 0.9))
    m.tube([((-0.055, 0.03, 0.045), 0.005), ((-0.055, 0.045, 0.062), 0.004), ((-0.055, 0.036, 0.074), 0.003)], c, n=5, cap_end=True, side_ref=(1, 0, 0))
    ball(0.055, 0, 0.022, 0.024, (0.6, 1.8, 0.9))  # the carp
    m.add([(0.055, 0.036, 0.022), (0.055, 0.066, 0.046), (0.055, 0.058, 0.02), (0.055, 0.066, 0.002)], [(0, 1, 2, 3)], c, smooth=False, hint=(1, 0, 0))
    m.add([(0.0545, 0.036, 0.022), (0.0545, 0.066, 0.046), (0.0545, 0.058, 0.02), (0.0545, 0.066, 0.002)], [(0, 1, 2, 3)], c, smooth=False, hint=(-1, 0, 0))
    v = [(0.165 + x, y, z) for x, y, z in ((-.018, -.03, 0), (.018, -.03, 0), (.018, .03, 0), (-.018, .03, 0), (-.03, -.04, .026), (.03, -.04, .026), (.03, .045, .026), (-.03, .045, .026), (0, -.066, .036))]
    m.add(v, [(0, 1, 2, 3), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (4, 5, 6, 7)], c, smooth=False)
    m.box((0.153, 0.0, 0.026), (0.177, 0.03, 0.045), c)


# -- Yu's bee cliff ---------------------------------------------------------------------------------------------

def _hive(m, M, r, long, lod, rnd):
    """A hollow log lying down, its end a round door of boards with a slit for the bees; the end at -y."""
    t, d = wood(MID), wood(DARK)
    L_ = M @ tilt(90)
    n = 11 if lod == 0 else 7
    m.lathe([(0, -long), (r * 1.02, -long), (r, -long * 0.4), (r * 1.03, 0), (r * 0.86, 0), (r * 0.86, -0.05), (0, -0.05)], P.flat('#7c6a4e', name='hiveBark', bands=True), n=n, M=L_)
    drum(m, L_, r * 0.85, -0.06, -0.03, t['X'], n=n)
    if lod:
        return
    m.box((-r * 0.4, -0.036, -r * 0.62), (r * 0.4, -0.02, -r * 0.52), d['X'], M=M)
    m.box((-r * 0.8, -0.03, -0.03), (r * 0.8, 0.02, 0.03), d['X'], M=M)
    m.lathe([(r * 1.0, -0.12), (r * 1.06, -0.1), (r * 1.0, -0.07)], dot(ROPE), n=n, M=L_)


def hive_cliff(spec, lod=0):
    """A face of warm rock with thirty log hives let into three ledges, a flat stone over each against the rain, honey run down below
    some, pegs and a rope to climb by. South is its front."""
    m, rnd, cols = begin(spec, lod)
    stone, shade_, green = rock('#a3937a'), rock('#8a7c66'), P.flat('#6f8a4e', name='southGrass', bands=True)
    half, H = 6.0, 7.0
    nx, nz = (26, 14, 6)[lod], (14, 8, 4)[lod]
    ledges = [(1.25, 9), (2.95, 11), (4.65, 10)]

    def depth(x, z):
        d = 0.55 * math.sin(x * 0.9 + 0.7) + 0.3 * math.sin(x * 2.3 + z * 0.8) + 0.22 * z
        for zl, _ in ledges:
            if zl - 0.25 < z < zl + 0.75:
                d += 0.45
            elif zl - 0.75 < z <= zl - 0.25:
                d -= 0.2
        return d + 0.9 * max(0, abs(x) - half + 1.4) ** 1.6
    grid = []
    for j in range(nz + 1):
        z = -0.8 + (H + 0.8) * j / nz
        grid.append([Vector((-half - 0.6 + (2 * half + 1.2) * i / nx + rnd.uniform(-0.12, 0.12), depth(-half - 0.6 + (2 * half + 1.2) * i / nx, z) + rnd.uniform(-0.09, 0.09), z + (rnd.uniform(-0.12, 0.25) if j == nz else rnd.uniform(-0.08, 0.08)))) for i in range(nx + 1)])
    v = [tuple(p) for r in grid for p in r]
    quads = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)]
    m.add(v, [q for k, q in enumerate(quads) if (k * 7) % 5], stone, smooth=False, hint=(0, -1, 0.15))
    m.add(v, [q for k, q in enumerate(quads) if not (k * 7) % 5], shade_, smooth=False, hint=(0, -1, 0.15))
    # Its back: the same rock going down in two broken steps, with grass on the top and on whatever lies flat enough to hold it.
    # It has dice of its own, so that the hives on the face stand where they stood.
    dice, top = random.Random(675), grid[-1]
    nb = (9, 5, 3)[lod]
    way = [[(3.6, 0.87), (3.8, 0.71), (4.65, 0.66), (4.8, 0.5), (4.95, 0.37), (5.8, 0.32), (5.95, 0.18), (6.1, 0.03), (6.4, -0.114)],
           [(3.8, 0.71), (4.65, 0.66), (4.95, 0.37), (5.8, 0.32), (6.4, -0.114)], [(4.2, 0.67), (5.4, 0.34), (6.4, -0.114)]][lod]
    back = [[Vector((p.x * 0.98, p.y + 1.9, p.z + 0.15)) for p in top]]
    for j, (out_, up) in enumerate(way, 1):
        loose = 0 if j == nb else 1  # the foot stays under the ground
        back.append([Vector((p.x * (0.98 + 0.1 * j / nb) + dice.uniform(-0.14, 0.14) * loose,
                             (0.95 - 0.6 * j / nb) * (p.y - 1.5) + out_ + (0.35 * math.sin(p.x * 0.9 + 0.6) + 0.2 * math.sin(p.x * 2.3 + j)) * min(1, j / 2) + dice.uniform(-0.1, 0.1) * loose,
                             H * up + (0.55 * math.sin(p.x * 0.6 + 1.1) + 0.25 * math.sin(p.x * 1.7 + 0.4) + dice.uniform(-0.1, 0.1)) * loose)) for p in top])
    m.add([tuple(p) for p in top] + [tuple(p) for p in back[0]], [(i, i + 1, nx + 2 + i, nx + 1 + i) for i in range(nx)], green, smooth=False, hint=(0, 0.2, 1))
    bv, wear = [tuple(p) for r in back for p in r], {}
    for j in range(nb):
        for i in range(nx):
            p, q, r, s = back[j][i], back[j][i + 1], back[j + 1][i + 1], back[j + 1][i]
            flat = (r - p).cross(s - q).normalized().z  # below nought where it hangs over
            paint_ = green if flat > 0.66 else shade_ if math.sin(p.x * 1.1 + j * 1.9) + 0.5 * math.sin(p.x * 2.9 - j) > 0.75 else stone
            wear.setdefault(paint_, []).append((j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i))
    for paint_ in (stone, shade_, green):
        if paint_ in wear:
            m.add(bv, wear[paint_], paint_, smooth=False, hint=(0, 1, 0.3))
    for i, s in ((0, -1), (nx, 1)):
        edge = [tuple(grid[j][i]) for j in range(nz + 1)]
        m.add(edge + [tuple(r[i]) for r in back], [tuple(range(nz + 1 + nb + 1))], shade_, smooth=False, hint=(s, 0, 0))
    cols += [((-half, 0.3, -0.8), (half, 6.0, 2.2)), ((-half, 0.5, 2.2), (half, 4.9, 4.6)), ((-half, 0.9, 4.6), (half, 3.7, H - 0.3))]  # one a step
    pts, k = [], 0
    honey = P.flat('#c98a2e', name='honeyRun')
    for row, (z, n) in enumerate(ledges):
        for i in range(n):
            x = -half + 0.75 + (2 * half - 1.5) * i / (n - 1) + rnd.uniform(-0.14, 0.14)
            r, y = rnd.uniform(0.2, 0.26), depth(x, z + 0.25) - 0.42 + rnd.uniform(-0.06, 0.06)
            M = T(x, y, z + r, rnd.uniform(-7, 7))
            k += 1
            if lod == 2:
                m.box((-r, 0, -r), (r, 1.0, r), wood(MID)['X'], M=M)
                continue
            _hive(m, M, r, 1.25, lod, rnd)
            m.box((-r * 1.35, -0.16, r * 1.02), (r * 1.35, 1.0, r * 1.02 + 0.07), shade_, M=M @ tilt(rnd.uniform(-3, 3), 'Y'))  # its rain stone
            m.box((-r * 0.9, 0.1, -r - 0.1), (r * 0.9, 1.0, -r * 0.93), shade_, M=M)
            if lod == 0 and k % 6 == 1:  # honey, and stain where it ran for years
                m.box((-0.03, -0.045, -r * 1.9), (0.03, -0.031, -r * 0.6), honey, M=M)
            if row == 0 and i in (1, 4, 7):
                pts.append(point(f'hive{len(pts) + 1}', (x, y, z + r), (x, y - 0.9, 0), 180))
    if lod == 0:
        t = wood(OLD)
        for k in range(13):  # pegs to climb by, and the rope beside them
            z = 0.5 + 0.45 * k
            x = 2.25 + (0.18 if k % 2 else -0.18)
            rod(m, T(x, depth(x, z) + 0.3, z), (0, 0, 0), (0, -0.62, 0.05), 0.028, t['Y'], n=6)
        rope(m, [(2.75, depth(2.75, z) - 0.42, z) for z in (0.3, 1.6, 3.0, 4.4, 5.8, 6.9)], 0.022)
        for x, y, s in ((-4.6, -1.3, 0.5), (4.3, -0.9, 0.42), (5.4, -1.7, 0.3), (-5.6, -0.6, 0.7)):
            boulder(m, rnd, (x, y, 0.1), (s, s * 0.8, s * 0.8), stone)
        for k in range(24):  # flowers along the foot
            x = rnd.uniform(-half, half)
            p = Vector((x, depth(x, 0) - rnd.uniform(0.5, 1.3), 0))
            G.stalk(m, tuple(p), tuple(p + UP * 0.26), 0.008, dot('#6f8a4e'))
            G.petal_ring(m, tuple(p + UP * 0.26), 5, 0.07, 0.05, dot(('#d9b13f', '#e8e2d0', '#a27cc4')[k % 3]), 0.35)
    return out(m, cols, H + 0.4, pts)


def hive_bank(m, spec):
    """Three straw hives on a stone bench, their roofs of bark, a dish of water with stones in it for the bees."""
    rnd, straw, t = random.Random(9), P.flat('#b0925a', name='hiveStraw', bands=True), wood(OLD)
    grey = P.stone(0.6, 0.25, hexcol='#857a68')
    for x in (-1.15, 0, 1.15):
        m.box((x - 0.2, -0.24, -0.2), (x + 0.2, 0.24, 0.34), grey, skip=('bottom',))
    m.box((-1.7, -0.34, 0.34), (1.7, 0.34, 0.43), t['X'])
    for k, x in enumerate((-1.1, 0.02, 1.12)):
        M = T(x, 0, 0.43, rnd.uniform(-8, 8))
        prof = []
        for j in range(8):  # ropes of straw, one on another
            r = 0.29 * math.cos(math.radians(9 * j)) ** 0.8
            prof += [(r - 0.012, 0.065 * j), (r + 0.012, 0.065 * j + 0.033)]
        m.lathe([(0, 0)] + prof + [(0.12, 0.53), (0, 0.56)], straw, n=14, M=M)
        m.box((-0.055, -0.318, 0.021), (0.055, -0.2, 0.06), dot('#2b2622'), M=M)
        m.box((-0.12, -0.46, -0.01), (0.12, -0.25, 0.02), t['X'], M=M)
        m.lathe([(0.27, 0.45), (0.22, 0.52), (0, 0.72)], P.flat('#7c6a4e', name='hiveBark', bands=True), n=9, smooth=False, M=M, hint=(0, 0, 1))
        m.lathe([(0.265, 0.44), (0, 0.6)], P.flat('#7c6a4e', name='hiveBark', bands=True), n=9, smooth=False, M=M, hint=(0, 0, -1))
        rock_ = dot('#8d8a80')
        P.ball(m, (x, 0, 1.13), 0.09, rock_, n=7, rings=4, squash=(1.2, 1, 0.6))
    bowl(m, T(1.95, -0.3, 0), 0.24, P.flat(CLAY, name='kilnDaub'), n=12, deep=0.5)
    m.lathe([(0, 0.1), (0.205, 0.1)], water(), n=12, M=T(1.95, -0.3, 0), hint=(0, 0, 1))
    for a in (0.4, 2.2, 4.4):
        P.ball(m, (1.95 + 0.09 * math.cos(a), -0.3 + 0.09 * math.sin(a), 0.1), 0.05, dot('#8d8a80'), n=6, rings=4, squash=(1, 1, 0.7))


def press(m, spec):
    """A screw press: two posts, a beam with a wooden screw through it, a slatted tub, a spout and what it runs into. Honey or lees."""
    t, d, honey = wood(OLD), wood(MID), spec.get('press') == 'honey'
    for s in (-1, 1):
        m.box((s * 0.5 - 0.075, -0.075, 0), (s * 0.5 + 0.075, 0.075, 1.72), t['Z'], skip=('bottom',))
        m.box((s * 0.5 - 0.08, -0.45, -0.02), (s * 0.5 + 0.08, 0.45, 0.13), t['Y'], skip=('bottom',))
    m.box((-0.72, -0.1, 1.42), (0.72, 0.1, 1.62), t['X'])
    m.box((-0.5, -0.32, 0.36), (0.5, 0.36, 0.45), t['X'])
    for s in (-1, 1):
        m.box((-0.5, s * 0.3 - 0.03 + 0.02, 0.45), (0.5, s * 0.3 + 0.03 + 0.02, 0.51), t['X'])
    n = 14  # the tub: staves with gaps, two hoops
    for k in range(n):
        m.box((-0.045, 0.205, 0.45), (0.045, 0.235, 0.9), d['Z'], M=T(0, 0.02, 0, 360 * k / n), skip=('bottom',))
    drum(m, T(0, 0.02), 0.2, 0.45, 0.8, P.flat('#c98a2e', name='honeyRun') if honey else P.flat('#d9d0bb', name='ricePulp'), n=12)
    for z in (0.54, 0.8):
        m.lathe([(0.238, z - 0.02), (0.25, z - 0.02), (0.25, z + 0.02), (0.238, z + 0.02)], iron(), n=14, loop=True, M=T(0, 0.02))
    drum(m, T(0, 0.02), 0.19, 0.84, 0.92, t['X'], n=12)
    prof = [(0, 0.92)]
    for j in range(17):  # the screw's thread
        prof += [(0.055, 0.92 + 0.055 * j), (0.075, 0.92 + 0.055 * j + 0.027)]
    m.lathe(prof + [(0.055, 1.86), (0.09, 1.88), (0.09, 2.0), (0, 2.02)], d['Z'], n=9, M=T(0, 0.02), smooth=False)
    rod(m, T(0, 0.02, 1.94, 25), (-0.55, 0, 0), (0.55, 0, 0), 0.026, d['X'], n=6)
    m.box((-0.05, -0.52, 0.38), (0.05, -0.32, 0.42), d['Y'])
    m.box((-0.018, -0.525, 0.2), (0.018, -0.505, 0.4), P.flat('#c98a2e', name='honeyRun') if honey else dot('#d9d0bb'))
    pot(m, T(0, -0.56, 0), 0.16, 0.26, P.flat(CLAY, name='kilnDaub'), n=11, neck=0.8)


def wax_pan(m, spec):
    """A small brazier with a pan of melting wax, moulds of candles and seals beside it, and the smoker."""
    t, wax, br = wood(MID), P.flat('#d6b25a', name='beeWax'), kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5)
    m.lathe([(0, 0.12), (0.2, 0.12), (0.26, 0.34), (0.24, 0.34), (0.18, 0.16), (0, 0.16)], P.flat(CLAY, name='kilnDaub'), n=12)
    for a in (0.5, 2.6, 4.7):
        rod(m, T(), (0.17 * math.cos(a), 0.17 * math.sin(a), 0.14), (0.22 * math.cos(a), 0.22 * math.sin(a), 0), 0.03, P.flat(CLAY, name='kilnDaub'), n=6)
    m.lathe([(0, 0.24), (0.17, 0.24)], HW.coals(), n=12, hint=(0, 0, 1))
    m.lathe([(0, 0.35), (0.22, 0.35), (0.27, 0.43), (0.25, 0.43), (0.21, 0.37), (0, 0.37)], iron(), n=14)
    m.lathe([(0, 0.405), (0.232, 0.405)], wax, n=14, hint=(0, 0, 1))
    rod(m, T(), (0.25, 0, 0.42), (0.6, 0.05, 0.47), 0.016, iron(), n=6)
    table(m, [], T(-0.85, 0.05), 0.8, 0.5, 0.45, t)
    for k in range(5):
        drum(m, T(-1.13 + 0.1 * k, 0.16, 0.45), 0.022, 0, 0.19 - 0.02 * (k % 2), wax, n=7)
        rod(m, T(-1.13 + 0.1 * k, 0.16, 0.45), (0, 0, 0.16), (0.004, 0, 0.225), 0.003, dot('#2b2622'), n=3)
    for k in range(3):
        drum(m, T(-1.08 + 0.17 * k, -0.06, 0.45), 0.06, 0, 0.035, wax, n=10)
    M = T(-0.6, -0.02, 0.45, 30)  # the smoker: a pot with a spout and a leather bellows
    m.lathe([(0, 0), (0.06, 0), (0.065, 0.12), (0.03, 0.17), (0, 0.175)], br, n=10, M=M)
    rod(m, M, (0, -0.02, 0.14), (0, -0.13, 0.2), 0.014, br, n=6)
    m.box((-0.05, 0.065, 0.02), (0.05, 0.12, 0.13), dot('#6b4030'), M=M)


# -- the lake: the whisker, and the roofs that stand out of it ----------------------------------------------------------

def whisker_case(spec, lod=0):
    """One whisker of something under the lake, nine metres of it and as thick as a leg at its root, lying in a long case on a stone
    plinth: bronze corners, a glass back and lid, its front panes a piece of their own (`whiskerGlass`). A bar for hands is worn bright."""
    m, rnd, cols = begin(spec, lod)
    S, br, t = P.stone(0.9, 0.3, hexcol='#7b8078'), kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5), wood('#5a3a30')
    half, d, z0, z1 = 4.5, 0.62, 0.95, 2.1
    solid(m, cols, (-half - 0.45, -d - 0.45, -0.5), (half + 0.45, d + 0.45, 0.22), S, skip=('bottom',))
    m.box((-half - 0.1, -d - 0.1, 0.22), (half + 0.1, d + 0.1, 0.34), P.flat('#8b9088', name='caseTrim'))
    m.box((-half, -d, 0.34), (half, d, 0.8), S)
    m.box((-half - 0.12, -d - 0.12, 0.8), (half + 0.12, d + 0.12, z0), t['X'])
    cols.append(((-half - 0.1, -d - 0.1, 0.2), (half + 0.1, d + 0.1, z1)))
    glass, bed = HW.glass('#a9c4bd'), cloth('#31424e')
    m.box((-half + 0.05, -d + 0.05, z0), (half - 0.05, d - 0.05, z0 + 0.05), bed, skip=('bottom',))
    m.box((-half + 0.03, d - 0.05, z0), (half - 0.03, d - 0.03, z1), glass)
    for s in (-1, 1):
        m.box((s * (half - 0.04) - 0.01, -d + 0.03, z0), (s * (half - 0.04) + 0.01, d - 0.05, z1), glass)
    posts = [-half + 0.03 + (2 * half - 0.06) * k / 5 for k in range(6)]
    for x in posts:
        for y in (-d + 0.03, d - 0.03):
            m.box((x - 0.035, y - 0.035, z0), (x + 0.035, y + 0.035, z1), br, skip=('bottom',))
        if lod == 0:
            m.box((x - 0.03, -d + 0.05, z1 - 0.01), (x + 0.03, d - 0.05, z1 + 0.05), br)
    for y in (-d + 0.03, d - 0.03):
        m.box((-half - 0.03, y - 0.045, z1 - 0.01), (half + 0.03, y + 0.045, z1 + 0.075), br)
        m.box((-half - 0.02, y - 0.05, z0), (half + 0.02, y + 0.05, z0 + 0.06), br)
    # the whisker: root to the right, one long bend and a curl at the tip, laid on five rests
    horn, tip = P.flat('#c9b27a', name='whisker', bands=True), P.flat('#e6d9ae', name='whiskerTip')
    way = []
    for k in range(27):
        u = k / 26
        x = 4.05 - 8.3 * u + (0.35 * max(0, u - 0.86) / 0.14)
        way.append(((x, 0.26 * math.sin(u * 7.4) - 0.05, z0 + 0.32 + 0.13 * math.sin(u * 9.0) + 0.55 * max(0, u - 0.8) ** 1.2 * 2), 0.115 * (1 - u) ** 0.75 + 0.01))
    if lod:
        way = way[::3 if lod == 1 else 6] + [way[-1]]
    m.tube(way[:len(way) * 2 // 3 + 1], horn, n=(12, 7, 5)[lod], cap_start=True)
    m.tube(way[len(way) * 2 // 3:], tip, n=(10, 6, 5)[lod], cap_end=True)
    if lod < 2:
        for k in (0.04, 0.24, 0.44, 0.62):
            p, r = way[int(k * (len(way) - 1))]
            m.box((p[0] - 0.05, p[1] - 0.24, z0 + 0.05), (p[0] + 0.05, p[1] + 0.24, p[2] - r * 0.72), t['Y'])
    if lod == 0:
        for k in range(1, 5):  # rings it grew by
            p, r = way[k * 2]
            q = way[k * 2 + 1][0]
            m.tube([(p, r * 1.0), (tuple(Vector(p).lerp(Vector(q), 0.12)), r * 1.09), (tuple(Vector(p).lerp(Vector(q), 0.3)), r * 1.0)], horn, n=12)
        rod(m, T(), (-half, -d - 0.3, 0.86), (half, -d - 0.3, 0.86), 0.028, P.flat(P.BRASS, name='kitGilt'), n=8)  # touched for luck
        for x in (-half + 0.1, -1.5, 1.5, half - 0.1):
            rod(m, T(), (x, -d - 0.3, 0.86), (x, -d - 0.05, 0.86), 0.022, br, n=6)
        for x in (-2.2, 0, 2.2):  # bowls for what boat crews bring
            bowl(m, T(x, -d - 0.28, 0.22), 0.13, P.flat(BLUE, name='glazeA'), n=10)
            P.ball(m, (x, -d - 0.28, 0.275), 0.09, dot('#e8e2d0'), n=7, rings=4, squash=(1, 1, 0.55))
    return out(m, cols, z1 + 0.1, [point('whisker', (0, 0, 1.3), (0, -1.9, 0), 180), point('glass', (0, 0, 0))])


def whisker_glass(m, spec):
    """The case's front and lid, for a clear material: Unity may leave it out."""
    glass = HW.glass('#cfe0da')
    for k in range(5):
        a, b = -4.47 + 1.788 * k + 0.04, -4.47 + 1.788 * (k + 1) - 0.04
        m.box((a, -0.595, 1.01), (b, -0.585, 2.09), glass)
        m.box((a, -0.545, 2.105), (b, 0.545, 2.115), glass)


def _sunk_roof(m, rnd, cols, lod, w, d, ridge, low, tile, hole=None, mesh=None):
    """A tiled roof whose eaves lie under the water: ridge along X, slopes from `ridge` down to `low`; `hole` (side, x0, x1, u0, u1) is
    where the tiles are gone and the rafters show. Gives what one stands on."""
    ny, nx = (7, 4, 2)[lod], (max(6, round(w / 0.9)), 6, 3)[lod]
    mats = [P.flat(tile, name='sunkTile' + tile[1:], bands=True), P.flat(P.shade(tile, 0.82), name='sunkTileB' + tile[1:], bands=True), P.flat('#5f7350', name='sunkMoss', bands=True), P.flat('#4b5a49', name='sunkWeed', bands=True)]
    wv, wf, H = [], [], ridge - low
    sagx = lambda x: -0.16 * math.cos(math.pi * x / w) - 0.05 * math.sin(x * 1.7)

    def at(s, x, u):  # u 0 at the ridge, 1 at the low edge
        return Vector((x, s * d * (u ** 0.92), ridge - H * (1 - (1 - u) ** 1.25) + sagx(x) * (1 - u)))
    for s in (-1, 1):
        groups = {k: ([], []) for k in range(4)}
        for i in range(nx):
            for j in range(ny):
                x0, x1, u0, u1 = -w / 2 + w * i / nx, -w / 2 + w * (i + 1) / nx, j / ny, (j + 1) / ny
                if hole and s == hole[0] and x0 >= hole[1] - 0.01 and x1 <= hole[2] + 0.01 and u0 >= hole[3] - 0.01 and u1 <= hole[4] + 0.01:
                    continue
                zc = at(s, (x0 + x1) / 2, (u0 + u1) / 2).z
                g = 3 if zc < -0.15 else 2 if rnd.random() < (0.5 if zc < 0.5 else 0.12) else rnd.choice((0, 0, 1))
                step = 0.05 if lod == 0 else 0.0
                p = [at(s, x0, u0) + UP * step, at(s, x1, u0) + UP * step, at(s, x1, u1) + UP * 1.6 * step, at(s, x0, u1) + UP * 1.6 * step]
                v, f = groups[g]
                b = len(v)
                v += [tuple(q) for q in p]
                f.append((b, b + 1, b + 2, b + 3))
                if lod == 0:  # the courses' edge
                    v += [tuple(p[2]), tuple(p[3]), tuple(p[3] - UP * 0.1), tuple(p[2] - UP * 0.1)]
                    f.append((b + 4, b + 5, b + 6, b + 7))
                b = len(wv)
                wv += [tuple(q) for q in p]
                wf.append((b, b + 1, b + 2, b + 3) if s < 0 else (b + 3, b + 2, b + 1, b))
        for g, (v, f) in groups.items():
            if f:
                m.add(v, f, mats[g], smooth=False, hint=lambda c, s=s: Vector((0, s, 0.8)))
        if lod < 2:  # rows of round tiles from ridge to water
            n = round(w / (0.42 if lod == 0 else 0.9))
            for i in range(n + 1):
                x = -w / 2 + 0.12 + (w - 0.24) * i / n
                runs = [(0.0, 1.0)]
                if hole and s == hole[0] and hole[1] < x < hole[2]:
                    runs = [(0.0, hole[3]), (hole[4], 1.0)]
                for u0, u1 in runs:
                    if u1 - u0 < 0.05:
                        continue
                    k = 4 if lod == 0 else 2
                    pts = [(tuple(at(s, x, u0 + (u1 - u0) * j / k) + UP * 0.07), 0.075) for j in range(k + 1)]
                    m.tube(pts, mats[1 if rnd.random() < 0.7 else 2], n=4 if lod == 0 else 3, half=True, smooth=lod == 0)
        # its underside, for whoever looks up through the hole
        und = [tuple(at(s, x, u) - UP * 0.08) for u in (0.02, 1) for x in (-w / 2, w / 2)]
        if not hole:
            m.add(und, [(0, 1, 3, 2)], wood(DARK)['X'], smooth=False, hint=(0, -s, -0.8))
    if hole and lod < 2:
        s, x0, x1, u0, u1 = hole
        d_ = wood(DARK)
        n = max(2, round((x1 - x0) / 0.55))
        for i in range(n + 1):  # rafters, one broken
            x, brk = x0 + (x1 - x0) * i / n, 0.45 if i == n - 1 else 1.0
            a, b = at(s, x, u0 - 0.03) - UP * 0.06, at(s, x, u0 + (u1 - u0) * brk + 0.02) - UP * 0.06
            m.strut(tuple(a), tuple(b), 0.09, 0.09, d_['Y'])
        for u in (u0 + (u1 - u0) * 0.33, u0 + (u1 - u0) * 0.7):
            m.strut(tuple(at(s, x0, u) - UP * 0.17), tuple(at(s, x1, u) - UP * 0.17), 0.1, 0.1, d_['X'])
    # the ridge, a course of plain tiles between two horned ends
    rmat = P.flat(P.shade(tile, 0.7), name='sunkRidge' + tile[1:])
    k = 8 if lod == 0 else 3
    m.tube([((-w / 2 - 0.15 + (w + 0.3) * i / k, 0, ridge + 0.14 + sagx(-w / 2 + w * i / k)), 0.19) for i in range(k + 1)], rmat, n=7 if lod == 0 else 4, cap_start=True, cap_end=True)
    for s in (-1, 1):
        x = s * w / 2
        m.tube([((x - s * 0.1, 0, ridge + 0.2), 0.2), ((x + s * 0.4, 0, ridge + 0.38), 0.17), ((x + s * 0.72, 0, ridge + 0.75), 0.11), ((x + s * 0.74, 0, ridge + 1.05), 0.03)], rmat, n=6 if lod == 0 else 4, cap_end=True)
        # the gable's boards, going down into the lake
        g = [tuple(at(q, x - s * 0.12, u) - UP * 0.05) for q in (-1, 1) for u in ((0, 0.5, 1) if q < 0 else (0.5, 1))]
        m.add([g[2], g[1], g[0], g[3], g[4]], [(0, 1, 2, 3, 4)], wood(DARK)['Z'], smooth=False, hint=(s, 0, 0))
        m.add([(p[0] - s * 0.1, p[1], p[2]) for p in (g[2], g[1], g[0], g[3], g[4])], [(0, 1, 2, 3, 4)], wood(DARK)['Z'], smooth=False, hint=(-s, 0, 0))
    if mesh is not None:
        mesh[0], mesh[1] = wv, wf
    return at


def roof_ridge(spec, lod=0):
    """A house's roof standing out of the lake, its eaves in green water: a place to moor at and walk along. `big`, `hole`, `lean`."""
    m, rnd, cols = begin(spec, lod)
    w, d, top, tile = spec['w'] - 1.6, spec['d'] / 2, spec['top'], spec['tile']
    mesh = [None, None]
    at = _sunk_roof(m, rnd, cols, lod, w, d, top, -3.2, tile, spec.get('hole'), mesh)
    if spec.get('lean'):
        lean = tilt(spec['lean'], 'Y')
        for v in m.bm.verts:
            v.co = lean @ v.co
        mesh[0] = [tuple(lean @ Vector(p)) for p in mesh[0]]
    x = -w * 0.32
    if lod < 2:  # a ring of rope and a mooring stake somebody drove
        p = Vector((x, 0, top + 0.1))
        rod(m, T(p.x, 0.2, p.z - 0.3), (0, 0, 0), (0.05, 0.1, 1.35), 0.055, wood(OLD)['Z'], n=6)
        m.lathe([(0.055, 0.42), (0.085, 0.46), (0.055, 0.5)], dot(ROPE), n=8, M=T(p.x + 0.02, 0.24, p.z - 0.05))
    if lod == 0:
        for k in range(9):  # weed and moss at the water's line
            s = rnd.choice((-1, 1))
            q = at(s, rnd.uniform(-w / 2 + 0.5, w / 2 - 0.5), 0.44 + 0.06 * rnd.random())
            leafy(m, rnd, tuple(q + UP * 0.03), 0.22, [P.flat('#4b5a49', name='sunkWeed', bands=True), P.flat('#5f7350', name='sunkMoss', bands=True), dot('#6f8a4e')], n=7, squash=0.4, size=0.22)
    pts = [point('moor', (x, 0.2, top + 0.6), (x + 0.6, 0, top + 0.2), 90)]
    return out(m, cols, top + 1.0, pts, mesh=tuple(mesh))


def dry_floor(spec, lod=0):
    """The one house whose upper floor stands clear of the lake: a room with two doors onto a narrow gallery, a bed, a kettle, a table laid
    for one with a second chair drawn out, a wall of writing, and a stair that goes down into green water. Its lower storey is below
    the lake, its walls whole. The lamp on the table is another piece (point `lamp`)."""
    m, rnd, cols = begin(spec, lod)
    frame, t, d_ = wood('#5a4634'), wood(OLD), wood(DARK)
    ash, wet = P.flat('#cfc7b2', name='lakePlaster'), P.flat('#7f8a72', name='lakePlasterWet', bands=True)
    w, d, f, h = 7.6, 5.6, 0.75, 2.55
    # below: the shop under the water
    hole = (1.55, 3.3, 0.55, 2.35)                       # where the stair goes down
    for a, b in (((-w / 2 + 0.25, -d / 2 + 0.25, -4.4), (w / 2 - 0.25, -d / 2 + 0.4, f - 0.45)), ((-w / 2 + 0.25, d / 2 - 0.4, -4.4), (w / 2 - 0.25, d / 2 - 0.25, f - 0.45)),
                 ((-w / 2 + 0.25, -d / 2 + 0.4, -4.4), (-w / 2 + 0.4, d / 2 - 0.4, f - 0.45)), ((w / 2 - 0.4, -d / 2 + 0.4, -4.4), (w / 2 - 0.25, d / 2 - 0.4, f - 0.45))):
        solid(m, cols, a, b, wet, skip=('bottom', 'top'))
    for x in (-w / 2 + 0.2, 0, w / 2 - 0.2):
        for y in (-d / 2 + 0.2, d / 2 - 0.2):
            m.box((x - 0.13, y - 0.13, -4.6), (x + 0.13, y + 0.13, f - 0.45), frame['Z'], skip=('bottom',))
    # the skirt of tiles between the storeys, half in the water
    sk = [P.flat('#4e5a5c', name='sunkTile4e5a5c', bands=True), P.flat('#4b5a49', name='sunkWeed', bands=True)]
    a, b, z0, z1 = (w / 2 + 1.0, d / 2 + 1.0), (w / 2 + 1.95, d / 2 + 1.95), f - 0.25, -0.35
    ring = lambda q, z: [(-q[0], -q[1], z), (q[0], -q[1], z), (q[0], q[1], z), (-q[0], q[1], z)]
    v = ring(a, z0) + ring(b, z1)
    m.add(v, [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], sk[0], smooth=False, hint=(0, 0, 1))
    m.add(v, [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], sk[1], smooth=False, hint=(0, 0, -1))
    if lod == 0:
        for s, axis, ln in ((-1, 'x', a[0]), (1, 'x', a[0]), (-1, 'y', a[1]), (1, 'y', a[1])):
            n = round(2 * ln / 0.42)
            for i in range(n + 1):
                q = (-ln + 2 * ln * i / n) * 0.985
                k = b[0] / a[0] if axis == 'x' else b[1] / a[1]
                p0, p1 = ((q, s * a[1], z0 + 0.03), (q * k, s * b[1], z1 + 0.03)) if axis == 'x' else ((s * a[0], q, z0 + 0.03), (s * b[0], q * k, z1 + 0.03))
                m.tube([(p0, 0.07), (p1, 0.07)], P.flat('#40494b', name='sunkTileB4e5a5c', bands=True), n=4, half=True)
    # the floor, boards with the stair's opening in them, and the gallery round it
    W, D = w / 2 + 1.05, d / 2 + 1.05
    kits.slab(m, (-W, -D, f - 0.14), (W, D, f), P.planked('#7c6448', 0.24) if lod < 2 else t['X'], hole=hole)
    m.box((-W, -D, f - 0.42), (W, -D + 0.2, f - 0.14), t['X'])
    m.box((-W, D - 0.2, f - 0.42), (W, D, f - 0.14), t['X'])
    for s in (-1, 1):
        m.box((min(s * W, s * (W - 0.2)), -D + 0.2, f - 0.42), (max(s * W, s * (W - 0.2)), D - 0.2, f - 0.14), t['Y'])
    for q in ((-W, -D, W, hole[2]), (-W, hole[3], W, D), (-W, hole[2], hole[0], hole[3]), (hole[1], hole[2], W, hole[3])):
        cols.append(((q[0], q[1], f - 0.3), (q[2], q[3], f)))
    # the room
    M, ridge = cabin(m, cols, lod, (0, 0), f, 0, (w, d, h), ash, frame, tiles('#4e5a5c'), door=(-1.2, 1.2, 2.05), wins='FL', reach=1.15, rise=1.9, lift=0.28, win=(1.15, 0.9))
    gap = None
    if lod < 2:
        for s in (-1, 1):  # rails of the gallery, the front one broken where boats lie
            P.railing(m, (s * (W - 0.12), -D + 0.12), (s * (W - 0.12), D - 0.12), f, t, height=0.75, posts=4)
        P.railing(m, (-W + 0.12, D - 0.12), (W - 0.12, D - 0.12), f, t, height=0.75, posts=5)
        P.railing(m, (0.6, -D + 0.12), (W - 0.12, -D + 0.12), f, t, height=0.75, posts=3)
        rod(m, T(-2.6, -D - 0.12, 0), (0, 0, -2.6), (0, 0, f + 0.8), 0.09, d_['Z'], n=7)
    for lo, hi in (((-W, -D, f), (-W + 0.2, D, f + 0.8)), ((W - 0.2, -D, f), (W, D, f + 0.8)), ((-W, D - 0.2, f), (W, D, f + 0.8)), ((0.6, -D, f), (W, -D + 0.2, f + 0.8))):
        cols.append((lo, hi))
    # the stair down
    n, run = 13, 0.27
    if lod < 2:
        for k in range(9):
            y = hole[2] + 0.1 + run * k * 0.75
            z = f - 0.22 * (k + 1)
            m.box((hole[0] + 0.08, y, z - 0.06), (hole[1] - 0.08, y + 0.3, z), P.planked('#7c6448', 0.24) if z > -0.1 else sk[1])
            cols.append(((hole[0], y, z - 0.2), (hole[1], y + 0.3, z)))
        for x in (hole[0] + 0.05, hole[1] - 0.05):
            m.strut((x, hole[2] + 0.05, f - 0.12), (x, hole[2] + 2.0, f - 2.2), 0.07, 0.22, frame['Y'])
        for x in (hole[0] - 0.06, hole[1] + 0.06):
            P.railing(m, (x, hole[2]), (x, hole[3]), f, t, height=0.8, posts=2)
            cols.append(((x - 0.06, hole[2], f), (x + 0.06, hole[3], f + 0.85)))
        m.add([(hole[0], hole[2], 0.02), (hole[1], hole[2], 0.02), (hole[1], hole[3], 0.02), (hole[0], hole[3], 0.02)], [(0, 1, 2, 3)], water(), smooth=False, hint=(0, 0, 1))
        table(m, cols, T(-1.3, 0.55, f), 1.15, 0.8, 0.74, t)
        cot(m, cols, T(-3.1, 1.55, f), quilt='#4f6a6e')
    if lod == 0:
        F = T(0, 0, f)
        bowl(m, T(-1.3, 0.3, f + 0.74), 0.075, P.flat(BLUE, name='glazeA'), n=9)
        for dx in (0.1, 0.125):
            rod(m, T(-1.3 + dx, 0.28, f + 0.747), (0, -0.09, 0), (0, 0.1, 0), 0.005, d_['Y'], n=4)
        for x, y, a in ((-1.3, -0.1, 180), (-0.25, 0.75, 55)):  # two chairs, the second pulled out
            N = T(x, y, f, a)
            m.box((-0.21, -0.2, 0.4), (0.21, 0.2, 0.44), t['X'], M=N)
            for sx in (-1, 1):
                m.box((sx * 0.18 - 0.022, -0.18, 0), (sx * 0.18 + 0.022, -0.136, 0.4), t['Z'], M=N)
                m.box((sx * 0.18 - 0.022, 0.146, 0), (sx * 0.18 + 0.022, 0.19, 0.95), t['Z'], M=N)
            for zz in (0.62, 0.86):
                m.box((-0.16, 0.155, zz), (0.16, 0.18, zz + 0.07), t['X'], M=N)
        # a clay stove and the kettle
        N = T(-2.9, -1.9, f)
        m.lathe([(0, 0), (0.24, 0), (0.27, 0.36), (0.2, 0.36), (0.18, 0.28), (0, 0.28)], P.flat(CLAY, name='kilnDaub'), n=12, M=N)
        m.lathe([(0, 0.36), (0.13, 0.36), (0.17, 0.46), (0.12, 0.56), (0.04, 0.58), (0.03, 0.62), (0, 0.62)], iron(), n=12, M=N)
        rod(m, N, (0.14, 0, 0.47), (0.25, 0, 0.56), 0.02, iron(), n=6)
        m.tube([((-3.0, -1.9, f + 0.54), 0.01), ((-2.9, -1.9, f + 0.74), 0.01), ((-2.8, -1.9, f + 0.54), 0.01)], iron(), n=5, side_ref=(0, 1, 0))
        # the wall of writing: lines of strokes, no words, thinning out to nothing
        ink = dot('#2b2622')
        for c in range(17):
            x, z = -2.2 + 0.2 * c, f + 2.05
            while z > f + (0.6 if c < 14 else 1.5):
                ln = rnd.uniform(0.05, 0.13)
                if rnd.random() < 0.88:
                    m.add([(x - 0.022, 2.647, z - ln), (x + 0.022, 2.647, z - ln), (x + 0.03, 2.647, z), (x - 0.014, 2.647, z)], [(0, 1, 2, 3)], ink, smooth=False, hint=(0, -1, 0))
                z -= ln + 0.035
        m.box((-2.45, 2.648, f + 0.45), (1.25, 2.655, f + 2.2), P.flat('#e2d9c2', name='writingPaper'))
        shelf(m, [], T(3.35, -1.6, f, -90), 1.4, 1.3, 0.28, 3, t)
        for k in range(6):
            m.box((3.24, -2.15 + 0.17 * k, f + 0.12), (3.46, -2.04 + 0.17 * k, f + 0.32 + 0.03 * (k % 3)), cloth(('#3f5873', '#7a3b34', '#c2b28a')[k % 3]))
        P.jar(m, (3.3, -0.4, f), scale=0.6)
    pts = [point('lamp', (-1.62, 0.7, f + 0.74), (-1.3, -0.2, f), 0), point('chair', (-0.25, 0.75, f), (-0.25, 0.75, f), 55), point('bed', (-3.1, 1.55, f), (-2.3, 1.55, f), 90),
           point('writing', (-0.6, 2.6, f + 1.3), (-0.6, 1.9, f), 180), point('kettle', (-2.9, -1.9, f + 0.5), (-2.3, -1.6, f), 90), point('stair', (2.4, 1.0, f), (1.0, 1.4, f), 270),
           point('moor', (-2.6, -D - 0.12, 0.6), (-2.0, -D + 0.5, f), 0)]
    return out(m, cols, ridge, pts)


def oil_lamp(m, spec):
    """A small oil lamp with a paper shade that somebody lights, or has blown out."""
    lit = spec['lit']
    m.lathe([(0, 0), (0.075, 0), (0.05, 0.02), (0.018, 0.04), (0.018, 0.13), (0.06, 0.15), (0.075, 0.18), (0, 0.17)], kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5), n=12)
    m.lathe([(0.06, 0.17), (0.085, 0.27), (0.055, 0.38)], G.lit(LIVE) if lit else dot('#cfc7b2'), n=10, hint=lambda c: Vector((c.x, c.y, 0)))
    m.lathe([(0.052, 0.375), (0.085, 0.27), (0.057, 0.175)], G.lit(LIVE) if lit else dot('#cfc7b2'), n=10, hint=lambda c: Vector((-c.x, -c.y, 0)))


# -- Whistling Canes ---------------------------------------------------------------------------------------------

def _weave(tone='#b79d5e'):
    return kit.decal('caneWeave' + tone[1:], tone, P.weave(tone, n=10))


def cane_house(spec, lod=0):
    """A house woven of split bamboo between whole canes, on short legs, under a shaggy roof of bamboo leaf; two steps up, a porch, blinds
    that prop open, and one room inside. `rooms`: a family's, the weaver's, or bare for whoever is given it, with a garden bed."""
    m, rnd, cols = begin(spec, lod)
    cane, pale, green = P.flat(CANE, name='caneX', bands=False), wood('#c0ab6c'), P.flat(GREEN_CANE, name='caneGreen')
    w, d, f, h, porch = spec['w'] - 1.6, spec['d'] - 3.0, 0.7, 2.35, 1.5
    y0, y1 = -d / 2 + porch / 2, d / 2 + porch / 2                              # the room; its porch is in front of it
    tone = _weave(spec.get('tone', '#b79d5e'))
    nx, ny = max(3, round(w / 1.25)), max(2, round(d / 1.25))
    # legs, each in a stone cup
    for i in range(0, nx + 1, 1 if lod == 0 else nx):
        for y in (y0 - porch + 0.1, y0, (y0 + y1) / 2, y1):
            x = -w / 2 + w * i / nx
            if lod < 2 or i in (0, nx):
                rod(m, T(x, y), (0, 0, -0.5), (0, 0, f - 0.1), 0.075, cane, n=(8, 5, 4)[lod])
            if lod == 0:
                m.taper((x, y), -0.3, 0.1, (0.36, 0.36), (0.26, 0.26), dot('#8d8a80'), skip=('bottom',))
    m.box((-w / 2 - 0.12, y0 - porch - 0.05, f - 0.12), (w / 2 + 0.12, y1 + 0.12, f), P.planked('#a08a55', 0.11))
    cols.append(((-w / 2 - 0.12, y0 - porch - 0.05, f - 0.3), (w / 2 + 0.12, y1 + 0.12, f)))
    for y in (y0 - porch + 0.1, y0, y1):
        rod(m, T(), (-w / 2 - 0.25, y, f - 0.19), (w / 2 + 0.25, y, f - 0.19), 0.07, cane, n=(8, 5, 4)[lod])
    door = nx // 2 if not spec.get('left') else 0
    # the walls: a cane at every bay, a woven mat between
    def side(M, long, n, kinds, ends=True):
        for i in range(0 if ends else 1, n + 1 if ends else n):
            x = -long / 2 + long * i / n
            if lod < 2 or i in (0, n):
                rod(m, M, (x, 0, 0), (x, 0, h + 0.05), 0.058, cane, n=(8, 5, 4)[lod])
        for z in ((h, 0.06), (0.05, 0.05)) if lod < 2 else ((h, 0.06),):
            if z[0] < 1 and 'd' in kinds:
                for i, k in enumerate(kinds):
                    if k != 'd':
                        rod(m, M, (-long / 2 + long * i / n, 0, z[0]), (-long / 2 + long * (i + 1) / n, 0, z[0]), z[1], cane, n=(7, 5, 4)[lod])
            else:
                rod(m, M, (-long / 2 - 0.15, 0, z[0]), (long / 2 + 0.15, 0, z[0]), z[1], cane, n=(7, 5, 4)[lod])
        step = long / n
        for i, k in enumerate(kinds):
            x = -long / 2 + step * (i + 0.5)
            if k == 'd':
                rod(m, M, (x - step / 2, 0, 2.06), (x + step / 2, 0, 2.06), 0.045, cane, n=6)
                spans = [(2.06, h)]
            elif k == 'o':
                spans = [(0.05, 0.95), (1.8, h)]
                if lod == 0:
                    for z in (0.95, 1.8):
                        rod(m, M, (x - step / 2, 0, z), (x + step / 2, 0, z), 0.035, cane, n=6)
                    B = M @ T(x, -0.05, 1.8) @ tilt(-52)  # the blind, propped out on a stick
                    m.box((-step / 2 + 0.07, -0.012, -0.84), (step / 2 - 0.07, 0.012, 0), P.planked('#a08a55', 0.11), M=B)
                    q = B @ Vector((step / 2 - 0.15, 0, -0.8))
                    P.pole(m, tuple(q), tuple(M @ Vector((x + step / 2 - 0.15, 0, 1.0))), 0.014, green, n=5)
            else:
                spans = [(0.05, h)]
            for za, zb in spans:
                c = [M @ Vector(p) for p in ((x - step / 2, 0, za), (x + step / 2, 0, za), (x + step / 2, 0, zb), (x - step / 2, 0, zb))]
                nrm = (c[1] - c[0]).cross(c[3] - c[0]).normalized()
                k_ = (zb - za) / step
                for s in (1, -1):
                    m.add([tuple(p + nrm * 0.012 * s) for p in c], [(0, 1, 2, 3)], tone, smooth=False, hint=tuple(nrm * s), detail=[(0, 0), (1, 0), (1, min(1, k_ * 0.55)), (0, min(1, k_ * 0.55))])
                if k != 'd':
                    pass
            if k != 'd':
                cols.append(turned(M, (x - step / 2, -0.06, 0), (x + step / 2, 0.06, h)))
    front = ['w'] * nx
    front[door] = 'd'
    if nx > 3:
        front[-1 if door == 0 else 0] = 'o'
        if door:
            front[-1] = 'o'
    side(T(0, y0, f), w, nx, front)
    side(T(0, y1, f, 180), w, nx, ['w' if i % 2 == 0 else 'o' for i in range(nx)])
    side(T(-w / 2, (y0 + y1) / 2, f, -90), d, ny, ['w'] + ['o'] * (ny > 1) + ['w'] * (ny - 2), ends=False)
    side(T(w / 2, (y0 + y1) / 2, f, 90), d, ny, ['w'] + ['o'] * (ny > 1) + ['w'] * (ny - 2), ends=False)
    # the roof
    mats = P.plain_mats('#8f8a55', name='caneThatch', depth=0.35)
    rx, ry, cy = w / 2 + 0.85, d / 2 + porch * 0.62 + 0.75, (y0 + y1) / 2 - porch * 0.45
    rise, wall_ = 0.62 * ry, d / 2 + porch * 0.45
    eave = P.eave_for(f + h + 0.06, wall_, ry, rise, top=0, curve=1.2)
    if lod == 2:
        far_roof(m, T(0, cy), (rx, ry), (rx * 0.62, 0), eave, eave + rise, mats['tile'])
    else:
        P.roof(m, (rx, ry), (rx * 0.62, 0), eave, eave + rise, mats, at=(0, cy), lift=0.12, curve=1.2, cover='courses', courses=4 if lod == 0 else 2, horns=False)
        ridge = eave + rise
        for s in (-1, 1):  # crossed canes over the ridge's ends
            for q in (-1, 1):
                rod(m, T(s * rx * 0.58, cy), (0, q * 0.42, ridge - 0.3), (0, -q * 0.3, ridge + 0.42), 0.045, cane, n=6)
        rod(m, T(0, cy), (-rx * 0.66, 0, ridge + 0.05), (rx * 0.66, 0, ridge + 0.05), 0.07, cane, n=6)
    for i in (0, nx) if lod else (0, door, door + 1, nx) if door else (0, 1, nx):
        x = -w / 2 + w * i / nx
        rod(m, T(x, y0 - porch + 0.1), (0, 0, f), (0, 0, f + h - 0.28), 0.06, cane, n=(8, 5, 4)[lod])
        cols.append(((x - 0.07, y0 - porch + 0.03, f), (x + 0.07, y0 - porch + 0.17, f + h)))
    rod(m, T(0, y0 - porch + 0.1), (-w / 2 - 0.25, 0, f + h - 0.3), (w / 2 + 0.25, 0, f + h - 0.3), 0.055, cane, n=(8, 5, 4)[lod])
    xd = -w / 2 + w * (door + 0.5) / nx
    for k in range(2):  # two steps, split logs
        z, y = f - 0.23 * (k + 1), y0 - porch - 0.05 - 0.3 * (k + 0.5)
        m.box((xd - 0.55, y - 0.16, z - 0.08), (xd + 0.55, y + 0.16, z), pale['X'])
        cols.append(((xd - 0.55, y - 0.16, -0.3), (xd + 0.55, y + 0.16, z)))
        if lod == 0:
            for s in (-1, 1):
                rod(m, T(xd + s * 0.42, y), (0, 0, -0.2), (0, 0, z - 0.08), 0.045, cane, n=6)
    if lod == 0:  # rails of the porch
        for s in (-1, 1):
            for z in (0.4, 0.78):
                rod(m, T(s * w / 2, 0, f), (0, y0 - porch + 0.1, z), (0, y0, z), 0.032, green if z < 0.5 else cane, n=6)
        for i in range(nx):
            if i != door:
                x = -w / 2 + w * i / nx
                for z in (0.4, 0.78):
                    rod(m, T(x, y0 - porch + 0.1, f), (0, 0, z), (w / nx, 0, z), 0.032, cane, n=6)
        # chimes of green cane under the eave, no two the same length: the wood whistles, and so do they
        for k in range(5):
            x = xd + 1.1 + 0.09 * k
            rod(m, T(x, y0 - porch + 0.1, f + h - 0.36), (0, 0, 0), (0, 0, -0.16), 0.004, dot(ROPE), n=3)
            rod(m, T(x, y0 - porch + 0.1, f + h - 0.52), (0, 0, 0), (0, 0, -0.18 - 0.05 * k), 0.02, green, n=6)
    cols.append(((-w / 2 - 0.06, y0 - porch + 0.04, f), (-w / 2 + 0.06, y0, f + 0.85)))
    cols.append(((w / 2 - 0.06, y0 - porch + 0.04, f), (w / 2 + 0.06, y0, f + 0.85)))
    kind, yb = spec.get('rooms'), y1 - 0.65
    pts = [point('door', (xd, y0, f), (xd, y0 - 0.8, f), 180)]
    t = {k: P.flat('#a08a55', name='caneBoard') for k in 'XYZ'}
    if kind != 'own' and lod < 2:
        cot(m, cols, T(-w / 2 + 0.75, y1 - 1.15, f), quilt='#6f7f4c', t=t)
        pts.append(point('bed', (-w / 2 + 0.75, y1 - 1.15, f + 0.5), (-w / 2 + 1.6, y1 - 1.15, f), 90))
    if kind == 'family' and lod == 0:
        table(m, cols, T(w / 2 - 1.1, y1 - 1.1, f), 0.9, 0.9, 0.36, t)
        for a in (0, 90, 180):
            N = T(w / 2 - 1.1, y1 - 1.1, f, a)
            m.box((-0.2, -0.92, 0.0), (0.2, -0.54, 0.05), cloth('#8a7a4a'), M=N)
        bowl(m, T(w / 2 - 1.0, y1 - 1.0, f + 0.36), 0.12, t['X'], n=10)
        P.basket(m, (w / 2 - 0.45, y0 + 0.5, f), r=0.24, h=0.34)
        P.basket(m, (w / 2 - 0.95, y0 + 0.4, f), r=0.18, h=0.24)
        m.lathe([(0, 0), (0.24, 0), (0.27, 0.36), (0.2, 0.36), (0.18, 0.28), (0, 0.28)], P.flat(CLAY, name='kilnDaub'), n=12, M=T(-w / 2 + 0.5, y0 + 0.5, f))
        pot(m, T(-w / 2 + 0.5, y0 + 0.5, f + 0.33), 0.19, 0.24, iron(), n=10, neck=0.8)
    if kind == 'weaver' and lod == 0:
        for k in range(3):  # mats rolled and stood in the corner
            drum(m, T(w / 2 - 0.4 - 0.27 * k, yb + 0.3, f) @ tilt(5), 0.11, 0, 1.1 + 0.2 * k, P.flat('#b79d5e', name='caneRoll'), n=9)
        for k in range(4):
            P.basket(m, (w / 2 - 0.5, y0 + 0.5 + 0.0 * k, f + 0.2 * k), r=0.27, h=0.24)
        weave_frame(m, {'M': T(0.25, y0 + 1.7, f, 180)})
        pts.append(point('frame', (0.25, y0 + 1.7, f + 0.8), (0.25, y0 + 0.9, f), 180))
    if kind == 'own':  # bare, swept, and a bed dug for a garden beside the steps
        if lod == 0:
            drum(m, T(w / 2 - 0.35, yb + 0.35, f) @ tilt(6), 0.1, 0, 1.2, P.flat('#b79d5e', name='caneRoll'), n=9)
            m.lathe([(0, 0), (0.24, 0), (0.27, 0.36), (0.2, 0.36), (0.18, 0.28), (0, 0.28)], P.flat(CLAY, name='kilnDaub'), n=12, M=T(-w / 2 + 0.5, y0 + 0.5, f))
        gx0, gx1, gy0, gy1 = w / 2 - 1.6, w / 2 + 0.6, y0 - porch - 1.35, y0 - porch - 0.35
        soil = P.flat('#4f3f30', name='gardenSoil')
        m.box((gx0, gy0, -0.25), (gx1, gy1, 0.14), soil, skip=('bottom',))
        for y in (gy0, gy1):
            rod(m, T(), (gx0 - 0.1, y, 0.12), (gx1 + 0.1, y, 0.12), 0.055, green, n=(7, 5, 4)[lod])
        for x in (gx0, gx1):
            rod(m, T(), (x, gy0 - 0.05, 0.13), (x, gy1 + 0.05, 0.13), 0.05, green, n=(7, 5, 4)[lod])
        if lod == 0:
            for j in range(3):
                m.box((gx0 + 0.12, gy0 + 0.2 + 0.3 * j - 0.07, 0.13), (gx1 - 0.12, gy0 + 0.2 + 0.3 * j + 0.07, 0.2), soil, skip=('bottom',))
        pts += [point('garden', ((gx0 + gx1) / 2, (gy0 + gy1) / 2, 0.15), ((gx0 + gx1) / 2, gy0 - 0.6, 0), 180), point('room', (0, (y0 + y1) / 2, f), (0, (y0 + y1) / 2, f), 0)]
        cols.append(((gx0, gy0, -0.2), (gx1, gy1, 0.15)))
    return out(m, cols, eave + rise + 0.4, pts)


def weave_frame(m, spec):
    """The weavers' frame: uprights of cane, splints hung down it, half a mat done from the foot up, more splints soaking in a trough."""
    M, cane = spec.get('M') or T(), P.flat(CANE, name='caneX')
    for s in (-1, 1):
        rod(m, M, (s * 0.72, 0, 0), (s * 0.72, 0, 1.75), 0.04, cane)
        rod(m, M, (s * 0.72, -0.35, 0.03), (s * 0.72, 0.35, 0.03), 0.045, cane)
        rod(m, M, (s * 0.72, 0.33, 0.05), (s * 0.72, 0.02, 0.8), 0.025, cane)
    for z in (0.3, 1.66):
        rod(m, M, (-0.85, 0, z), (0.85, 0, z), 0.04, cane)
    tone, z1 = _weave(), 0.98
    for s in (1, -1):
        m.add([(-0.6, -0.02 * s, 0.32), (0.6, -0.02 * s, 0.32), (0.6, -0.02 * s, z1), (-0.6, -0.02 * s, z1)], [(0, 1, 2, 3)], tone, smooth=False, hint=(0, -s, 0), M=M, detail=[(0, 0), (1, 0), (1, 0.55), (0, 0.55)])
    for k in range(20):
        x = -0.58 + 1.16 * k / 19
        m.box((x - 0.016, -0.012, z1 - 0.02), (x + 0.016, 0.012, 1.68), P.flat(('#b79d5e', '#c0ab6c')[k % 2], name=('caneRoll', 'splintPale')[k % 2]), M=M)
    m.box((-0.75, -0.035, 1.0), (0.75, 0.035, 1.03), wood(OLD)['X'], M=M)
    m.box((-0.62, -0.72, 0.0), (0.42, -0.45, 0.16), wood(OLD)['X'], M=M)
    m.box((-0.58, -0.68, 0.161), (0.38, -0.49, 0.165), water(), M=M)
    for k in range(5):
        rod(m, M, (-0.68, -0.66 + 0.035 * k, 0.17), (0.62, -0.64 + 0.03 * k, 0.21), 0.012, P.flat('#c0ab6c', name='splintPale'), n=4)


def flute_bench(m, spec):
    """The flute maker's bench: canes from knee-high to a finger long, a saw, a reamer, three finished flutes in a rest, the tuning post."""
    cane, green, t = P.flat(CANE, name='caneX'), P.flat(GREEN_CANE, name='caneGreen'), wood(OLD)
    table(m, [], T(), 1.6, 0.6, 0.62, t)
    for k in range(3):
        z = 0.67 + 0.07 * k
        rod(m, T(), (-0.7, 0.2, z), (-0.05 - 0.09 * k, 0.2, z), 0.014, cane, n=7)
        for j in range(6):
            m.box((-0.58 + 0.065 * j, 0.181, z - 0.006), (-0.57 + 0.065 * j, 0.187, z + 0.006), dot('#2b2622'))
    for x in (-0.62, -0.24):
        m.box((x - 0.02, 0.16, 0.62), (x + 0.02, 0.24, 0.86), t['Z'])
    for k in range(5):
        rod(m, T(0.15 + 0.045 * k, 0.0, 0.638), (0, -0.2, 0), (0, 0.12 - 0.05 * k, 0), 0.017, green if k % 2 else cane, n=6)
    m.box((-0.5, -0.22, 0.62), (-0.1, -0.18, 0.68), t['X'])  # a clamp, and the saw in it
    m.box((-0.42, -0.26, 0.69), (0.0, -0.255, 0.76), iron())
    rod(m, T(), (0.0, -0.2575, 0.72), (0.12, -0.2575, 0.74), 0.018, t['X'], n=6)
    m.box((-0.42, -0.2595, 0.665), (-0.38, -0.2, 0.7), t['X'])
    rod(m, T(0.5, -0.1, 0.632), (0, 0, 0), (0.2, 0.12, 0), 0.008, iron(), n=5)
    # the tuning post: one cane, split and notched, that gives the true note when it is struck
    rod(m, T(1.15, 0), (0, 0, -0.3), (0, 0, 1.55), 0.07, green, n=9)
    for z in (0.35, 0.75, 1.15, 1.45):
        m.lathe([(0.07, z - 0.02), (0.08, z), (0.07, z + 0.02)], green, n=9, M=T(1.15, 0))
    m.box((1.135, -0.078, 0.85), (1.165, -0.05, 1.05), dot('#2b2622'))
    rod(m, T(1.3, -0.12, 0), (0, 0, 0.95), (-0.13, 0.12, 1.4), 0.006, dot(ROPE), n=3)
    rod(m, T(1.3, -0.12, 0), (0, 0, 0.72), (0, 0, 0.96), 0.018, t['Z'], n=6)
    stool(m, T(-0.15, -0.68), wood(MID))


def dry_fire(m, spec):
    """Canes hung over a long low fire to dry and straighten: a clay trough, coals, two cane stands."""
    cane, green, cl = P.flat(CANE, name='caneX'), P.flat(GREEN_CANE, name='caneGreen'), P.flat(CLAY, name='kilnDaub')
    for s in (-1, 1):
        m.box((-1.2, s * 0.26 - 0.06, -0.1), (1.2, s * 0.26 + 0.06, 0.3), cl, skip=('bottom',))
        m.box((s * 1.2 - 0.06, -0.2, -0.1), (s * 1.2 + 0.06, 0.2, 0.3), cl, skip=('bottom',))
        for y in (-1, 1):
            rod(m, T(s * 1.45), (0, y * 0.4, 0), (0, -y * 0.09, 1.2), 0.035, cane)
    m.box((-1.14, -0.2, 0.0), (1.14, 0.2, 0.1), HW.coals(), skip=('bottom',))
    rnd = random.Random(4)
    for k in range(7):
        y = -0.24 + 0.08 * k
        rod(m, T(), (-1.75 + rnd.uniform(0, 0.25), y, 1.0 + 0.055 * (k % 2)), (1.75 - rnd.uniform(0, 0.25), y, 1.0 + 0.055 * (k % 2)), 0.028, green if k < 4 else cane, n=7)
    for s in (-1, 1):
        rod(m, T(s * 1.45), (0, -0.34, 0.95), (0, 0.34, 0.95), 0.025, cane)


def bean_jar(m, spec):
    """What the village votes with: a tall jar with a mouth no wider than a hand, a bowl of white beans, a bowl of black, on a low stand."""
    t = wood(OLD)
    table(m, [], T(), 0.95, 0.42, 0.42, t)
    pot(m, T(0, 0.02, 0.42), 0.16, 0.42, P.flat('#38566f', name='glazeC'), n=14, neck=0.36)
    rnd = random.Random(2)
    for s, c in ((-1, '#e8e2d0'), (1, '#2b2622')):
        bowl(m, T(s * 0.32, 0, 0.42), 0.11, P.flat('#cdb08e', name='clayBiscuit'), n=11)
        P.ball(m, (s * 0.32, 0, 0.45), 0.075, dot(c), n=8, rings=4, squash=(1, 1, 0.45))
        for k in range(9):
            a, q = k * 2.4, 0.055 * math.sqrt(k / 9)
            P.ball(m, (s * 0.32 + q * math.cos(a), q * math.sin(a), 0.481), 0.012, dot(c), n=5, rings=3, squash=(1.3, 1, 0.8), M=None)


# -- the camphor ---------------------------------------------------------------------------------------------------

def camphor(spec, lod=0):
    """One camphor as wide as a village, its crown sixty metres across and lower than it is wide: a bole nine people could not ring, boughs
    as thick as trees resting their elbows near the ground, steps worn in the roots, a place on the bark polished by hands."""
    import wildwood as W
    m, rnd, cols = begin(spec, lod)
    bark, worn = P.flat('#6e5f4b', name='camphorBark', bands=True), P.flat('#a48a64', name='camphorWorn', bands=True)
    leaf = [P.flat(c, name='camphorLeaf%d' % k) for k, c in enumerate(('#47663a', '#5b7d45', '#7a9a55'))]
    spine = [(0, 0, -1.2), (0, 0, 1.6), (0.35, 0.2, 5.0), (0.1, 0.6, 8.5), (-0.5, 0.4, 12.5), (0.1, 0.2, 16.0)]
    radii = [5.6, 3.7, 3.1, 3.0, 2.0, 1.0]
    W._bole(m, cols, spine, radii, bark, lod)
    W._roots(m, cols, rnd, (0, 0), 4.4, (13, 11, 8)[lod], 15.0, 4.2, bark, lod, skip=((-math.pi / 2, 0.5),))
    n = 11
    for k in range(n):  # great boughs, each long, low, bent, forked, with its heaps of leaves
        a = 2 * math.pi * k / n + rnd.uniform(-0.12, 0.12)
        low = k % 3 == 0
        far = rnd.uniform(23.5, 26.0) if low else rnd.uniform(17.5, 23.5)
        z0, z1 = (5.6, 8.4) if low else (7.5 + (k % 4) * 0.9, 13.5 + (k % 3) * 1.6)
        c, s = math.cos(a), math.sin(a)
        sway = rnd.uniform(-0.16, 0.16)
        pts, thick = [], 1.25 if low else 1.05
        for u in (0, 0.2, 0.42, 0.65, 0.86, 1.0):
            q, b = far * u, a + sway * math.sin(u * 4.2)
            dip = -1.7 * math.sin(math.pi * min(1, u * 1.25)) if low else 0.9 * math.sin(math.pi * u)
            pts.append(((q * math.cos(b) + spine[2][0], q * math.sin(b) + spine[2][1], z0 + (z1 - z0) * u ** 1.3 + dip), thick * (1 - 0.8 * u)))
        m.tube(pts, bark, n=(9, 6, 4)[lod], smooth=True, cap_end=True)
        if k == 9:  # over the front side, where a shoe was thrown up and stayed
            shoe = Vector(pts[4][0]) + UP * (pts[4][1] * 0.9)
        if low:
            p = Vector(pts[3][0])
            cols.append(((p.x - 0.7, p.y - 0.7, p.z - 0.6), (p.x + 0.7, p.y + 0.7, p.z + 0.5)))
        heaps = ((1.0, 0, 5.0), (0.78, 1, 4.6), (0.72, -1, 4.4), (0.46, 0, 4.2)) if lod < 2 else ((1.0, 0, 5.4), (0.62, 0, 6.4))
        for u, side, r in heaps:
            i = min(4, int(u * 5))
            p = Vector(pts[-1][0]) if u == 1.0 else Vector(pts[i][0]).lerp(Vector(pts[i + 1][0]), u * 5 - i)
            e = p + Vector((-s * side * 5.4, c * side * 5.4, 1.9 + rnd.uniform(-0.4, 0.8)))
            if side and lod < 2:
                m.tube([(tuple(p), 0.36), (tuple(p.lerp(e, 0.5) + UP * 0.4), 0.24), (tuple(e), 0.1)], bark, n=5 if lod == 0 else 3)
            W._crown(m, rnd, e, r * rnd.uniform(0.92, 1.1), leaf, lod)
    for k in range(9 if lod < 2 else 4):  # the top of it
        a, q = k * 2.399, 2.6 + 9.5 * math.sqrt(k / 9)
        e = Vector((q * math.cos(a), q * math.sin(a), 19.6 - 0.032 * q * q + rnd.uniform(-0.6, 0.6)))
        if lod < 2:
            m.tube([((spine[4][0], spine[4][1], 12.0), 0.8), (tuple(Vector((0, 0, 14.5)).lerp(e, 0.55)), 0.4), (tuple(e), 0.12)], bark, n=6 if lod == 0 else 4)
        W._crown(m, rnd, e, rnd.uniform(5.0, 5.8) * (1 if lod < 2 else 1.35), leaf, lod)
    # steps worn in the roots on the front side, and the worn place at a hand's height
    for k in range(5):
        lo, hi = (-1.3 + 0.12 * k, -8.2 + 0.72 * k, -0.6), (1.2 - 0.1 * k, -7.4 + 0.72 * k, 0.2 + 0.24 * k)
        solid(m, cols, lo, hi, worn, skip=('bottom',)) if lod == 2 else m.taper(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2), lo[2], hi[2], (hi[0] - lo[0] + 0.5, 1.15), (hi[0] - lo[0], 0.82), worn, skip=('bottom',))
        if lod < 2:
            cols.append((lo, hi))
    f = 1.16
    solid(m, cols, (-1.0, -4.62, -0.6), (1.0, -2.6, f + 0.0), worn, skip=('bottom',))
    if lod < 2:
        P.ball(m, (0.1, -3.22, f + 1.35), 0.42, worn, n=12, rings=7, squash=(0.95, 0.35, 1.25))
    pts = [point('bark', (0.1, -3.4, f + 1.35), (0.1, -4.1, f), 180), point('root', (3.9, -6.2, 0.6), (3.9, -7.4, 0), 180), point('shoe', tuple(shoe), (shoe.x, shoe.y, 0), 180), point('branches', (-11.0, -9.0, 0), (-11.0, -10.2, 0), 180)]
    return out(m, cols, 25.0, pts)


def fallen_wood(m, spec):
    """What a storm brought down from the camphor: one bough and its leaves, to be taken."""
    rnd, bark = random.Random(spec['seed']), P.flat('#6e5f4b', name='camphorBark', bands=True)
    leaf = [P.flat(c, name='camphorLeaf%d' % k) for k, c in enumerate(('#47663a', '#5b7d45', '#7a9a55'))]
    m.tube([((-1.5, 0.1, 0.13), 0.17), ((-0.6, 0, 0.2), 0.14), ((0.4, 0.12, 0.16), 0.11), ((1.4, -0.05, 0.3), 0.06), ((2.0, 0.1, 0.42), 0.025)], bark, n=8, cap_start=True, cap_end=True)
    m.lathe([(0, 0.004), (0.15, 0.004)], P.flat('#c79a6a', name='camphorHeart'), n=8, M=Matrix.Translation((-1.5, 0.1, 0.13)) @ tilt(-90, 'Y'), hint=(0, 0, 1))
    for a, b, r in (((-0.2, 0.05, 0.19), (0.5, 0.95, 0.2), 0.06), ((0.5, 0.1, 0.16), (1.1, -0.8, 0.22), 0.05), ((1.0, 0.02, 0.24), (1.6, 0.7, 0.35), 0.04)):
        m.tube([(a, r), (tuple(Vector(a).lerp(Vector(b), 0.5) + UP * 0.1), r * 0.7), (b, r * 0.3)], bark, n=5, cap_end=True)
        leafy(m, rnd, b, 0.36, leaf, n=22, squash=0.55, size=0.26)
    leafy(m, rnd, (1.95, 0.1, 0.4), 0.42, leaf, n=26, squash=0.6, size=0.28)


def bride_shoe(m, spec):
    """One red shoe, sewn for a wedding and never fetched down."""
    red, sole = cloth('#a8322a'), dot('#e8e2d0')
    base = [(-.036, .115), (.036, .115), (.041, .02), (.038, -.07), (.02, -.125), (0, -.15), (-.02, -.125), (-.035, -.07), (-.034, .02)]
    n = len(base)
    v = [(x, y, 0) for x, y in base] + [(x * 1.03, y * 1.01, 0.014) for x, y in base]
    m.add(v, [tuple(range(n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n, 2 * n))], sole, smooth=False)
    top = [(x * 0.92, y * (0.95 if y > 0 else 0.9), 0.064 if y > 0.05 else 0.05 if y > -0.03 else 0.04 if y > -0.11 else 0.062) for x, y in base]
    m.add([(x, y, 0.013) for x, y in base] + top, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], red, smooth=False, hint=lambda c: Vector((c.x, c.y, 0.02)))
    m.add([(x, y, 0.013) for x, y in base] + top, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], red, smooth=False, hint=lambda c: Vector((-c.x, -c.y, 0)))
    m.add([top[2], top[3], top[4], top[5], top[6], top[7], top[8]], [(0, 1, 6), (1, 5, 6), (1, 2, 5), (2, 4, 5), (2, 3, 4)], red, smooth=False, hint=(0, 0, 1))
    P.ball(m, (0, -0.125, 0.066), 0.014, P.flat(P.BRASS, name='kitGilt'), n=7, rings=4)


# -- boats -----------------------------------------------------------------------------------------------------------
# One shape for all of them: `u` runs from the bow (-1, at -y) to the stern (1), `v` from the keel to the gunwale.

class Lines:
    def __init__(self, long, beam, draft=0.28, free=0.46, bow=0.5, stern=0.22, transom=0.5, up=0.0):
        self.l, self.b, self.d, self.f, self.bow, self.st, self.tr, self.up = long, beam, draft, free, bow, stern, transom, up

    def half(self, u):
        return self.b / 2 * ((1 - (-u) ** 2.3) ** 0.75 if u < 0 else 1 - (1 - self.tr) * u ** 2.4)

    def keel(self, u):
        return self.up - self.d + ((-u) ** 3.2 * (self.d + 0.4 * self.f) if u < 0 else u ** 3 * self.d * 0.75)

    def sheer(self, u):
        return self.up + self.f + (self.bow * (-u) ** 2.4 if u < 0 else self.st * u ** 2.4)

    def at(self, u, v, s=1, more=0.0):
        k = self.keel(u)
        return Vector((s * (self.half(u) * v ** 0.52 + more), u * self.l / 2, k + (self.sheer(u) - k) * v ** 1.3))

    def width(self, u, z):
        """Half the inside width at a height."""
        k = self.keel(u)
        q = (z - k) / (self.sheer(u) - k)
        return 0.0 if q <= 0 else self.half(u) * min(1, q ** (1 / 1.3)) ** 0.52


def hull(m, B, lod, mats, inner, strakes=6, upto=None, n=None, lap=0.012, gun=None, tail=True):
    """Planks lapped one over the next, seen from outside and in, a transom, a rail round the top."""
    n, strakes_, upto = n or (16, 9, 6)[lod], (strakes, 3, 2)[lod], upto
    done = strakes_ if upto is None else round(strakes_ * upto)
    us = [-1 + 2 * i / n for i in range(n + 1)]
    for s in (-1, 1):
        for k in range(done):
            v0, v1 = k / strakes_, (k + 1) / strakes_
            mat = mats[(k * 2 + (s > 0)) % len(mats)]
            low = [B.at(u, v0, s, lap if k else 0) - UP * (lap if k else 0) for u in us]
            top = [B.at(u, v1, s) for u in us]
            quads = [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)]
            m.add([tuple(p) for p in low + top], quads, mat, smooth=lod == 0, hint=lambda c, s=s: Vector((s, 0, -0.35)))
            m.add([(p.x - s * 0.028, p.y, p.z) for p in low + top], quads, inner, smooth=lod == 0, hint=lambda c, s=s: Vector((-s, 0, 0.35)))
    if tail and done:
        vs = [j / 6 * done / strakes_ for j in range(7)]
        ring = [tuple(B.at(1, v, 1)) for v in vs] + [tuple(B.at(1, v, -1)) for v in reversed(vs[1:])]
        m.add(ring, [tuple(range(len(ring)))], mats[0], smooth=False, hint=(0, 1, 0))
        m.add([(x * 0.97, y - 0.04, z) for x, y, z in ring], [tuple(range(len(ring)))], inner, smooth=False, hint=(0, -1, 0))
    if gun and done == strakes_:
        for s in (-1, 1):
            m.tube([(tuple(B.at(u, 1, s, -0.012) + UP * 0.012), 0.036) for u in us], gun, n=4, cap_start=True, cap_end=True, smooth=False)
        m.strut(tuple(B.at(1, 1, 1) + UP * 0.012), tuple(B.at(1, 1, -1) + UP * 0.012), 0.07, 0.06, gun)


def backbone(m, B, lod, mat, post=0.13):
    us = [-1 + 0.25 * i for i in range(9)] if lod < 2 else [-1, -0.5, 0.5, 1]
    pts = [Vector((0, u * B.l / 2, B.keel(u) - 0.035)) for u in us]
    for p, q in zip(pts, pts[1:]):
        m.strut(tuple(p), tuple(q), 0.075, 0.11, mat)
    a = Vector((0, -B.l / 2 - 0.02, B.keel(-1) - 0.08))
    m.strut(tuple(a), (0, -B.l / 2 - 0.13, B.sheer(-1) + post), 0.065, 0.085, mat)


def ribs(m, B, us, mat, to=1.0, skip=()):
    for u in us:
        for s in (-1, 1):
            pts = [B.at(u, v * to, s, -0.05) for v in (0.0, 0.08, 0.25, 0.5, 0.75, 1.0)]
            for p, q in zip(pts, pts[1:]):
                m.strut(tuple(p), tuple(q), 0.05, 0.045, mat)


def boards(m, B, z, u0, u1, mat, n=10):
    """Floor boards across the whole hull at one height, so no water shows inside."""
    us = [u0 + (u1 - u0) * i / n for i in range(n + 1)]
    v = [(s * max(0.0, B.width(u, z) - 0.005), u * B.l / 2, z) for s in (-1, 1) for u in us]
    m.add(v, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], mat, smooth=False, hint=(0, 0, 1))


def thwart(m, B, u, z, mat, wide=0.24):
    w = B.width(u, z) - 0.03
    m.box((-w, u * B.l / 2 - wide / 2, z - 0.035), (w, u * B.l / 2 + wide / 2, z), mat)


def boat_cols(B, z):
    cols = [((-B.b * 0.36, -B.l * 0.36, z - 0.3), (B.b * 0.36, B.l * 0.47, z))]
    for u0, u1 in ((-0.95, -0.7), (-0.7, -0.3), (-0.3, 0.4), (0.4, 1.0)):
        w = max(B.half(u0), B.half(u1))
        for s in (-1, 1):
            a, b = s * w, s * (w - 0.1)
            cols.append(((min(a, b), u0 * B.l / 2, z - 0.2), (max(a, b), u1 * B.l / 2, B.sheer(0) + 0.02)))
    cols.append(((-B.half(1), B.l / 2 - 0.08, z - 0.2), (B.half(1), B.l / 2 + 0.05, B.sheer(1))))
    return cols


OWN = Lines(5.2, 1.55, transom=0.62)


def lake_boat(spec, lod=0):
    """The boat one owns on the lake: five metres of lapped planks, room for one and what one has caught. The sail, the fish tank, the
    lantern and the oars are pieces of their own that stand at the boat's own origin, so each goes where the boat goes."""
    m, rnd, cols = begin(spec, lod)
    B, t, d = OWN, wood(MID), wood(OLD)
    plank = [P.flat(c, name='boatPlank' + str(k), bands=True) for k, c in enumerate(('#7c5f40', '#87694a', '#735638'))]
    hull(m, B, lod, plank, P.flat('#8d7252', name='boatInner', bands=True), gun=d['Y'])
    backbone(m, B, lod, d['Y'])
    boards(m, B, 0.055, -0.86, 0.99, P.planked('#94785a', 0.16))
    if lod < 2:
        ribs(m, B, (-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72) if lod == 0 else (-0.5, 0, 0.5), d['Z'])
        for u in (-0.42, 0.18, 0.66):
            thwart(m, B, u, 0.33, t['X'])
        m.box((-0.09, -0.42 * 2.6 - 0.1, 0.33), (0.09, -0.42 * 2.6 + 0.1, 0.37), d['X'])  # where the mast is stepped
    if lod == 0:
        for s in (-1, 1):  # oar pins, a ring at the bow, a coil and a bailer
            p = B.at(0.02, 1, s)
            for dy in (-0.05, 0.05):
                rod(m, T(p.x - s * 0.01, p.y + dy, p.z), (0, 0, -0.02), (0, 0, 0.12), 0.012, d['Z'], n=5)
        m.lathe([(0.17, 0), (0.2, 0.03), (0.17, 0.06), (0.14, 0.03)], dot(ROPE), n=12, loop=True, M=T(0.0, -1.75, 0.09))
        m.lathe([(0.15, 0), (0.18, 0.03), (0.15, 0.06), (0.12, 0.03)], dot(ROPE), n=12, loop=True, M=T(0.02, -1.76, 0.14))
        rope(m, [(0.1, -1.85, 0.18), (0.03, -2.2, 0.4), (0.0, -2.6, 0.75)], 0.012)
        bowl(m, T(0.35, 1.3, 0.055), 0.11, wood(PALE)['X'], n=9, deep=0.8)
        m.box((-0.42, 1.72, 0.055), (0.42, 2.2, 0.36), t['X'])  # a locker in the stern
        m.box((-0.44, 1.7, 0.36), (0.44, 2.22, 0.39), d['X'])
        m.box((-0.05, 1.69, 0.27), (0.05, 1.72, 0.35), iron())
    pts = [point('mast', (0, -1.09, 0.35)), point('tank', (0, 0.0, 0.055)), point('lantern', (0, -2.7, 1.2)), point('seat', (0, 0.47, 0.33), (0, 0.47, 0.055), 180), point('moor', (0, -2.62, 0.85)), point('locker', (0, 1.95, 0.4), (0, 1.3, 0.055), 180)]
    return out(m, boat_cols(B, 0.055), 1.2, pts)


def boat_part(m, spec):
    """The boat's three changes and its oars, each at the boat's origin: `sail`, `tank`, `lantern`, `oars`."""
    t, d, br, part = wood(MID), wood(OLD), kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5), spec['part']
    if part == 'sail':
        y = -1.09
        rod(m, T(0, y), (0, 0, 0.06), (0, 0, 3.7), 0.05, d['Z'], n=9)
        m.lathe([(0.05, 0.4), (0.09, 0.42), (0.05, 0.47)], dot(ROPE), n=9, M=T(0, y))
        v, nx, nz = [], 6, 6                                  # a battened lugsail of patched brown cloth, bellied a little
        lo, hi = (Vector((0.07, y - 0.35, 0.95)), Vector((0.07, y + 1.75, 0.8))), (Vector((0.07, y - 0.5, 3.0)), Vector((0.07, y + 1.05, 3.75)))
        at = lambda i, j: lo[0].lerp(lo[1], i / nx).lerp(hi[0].lerp(hi[1], i / nx), j / nz) + Vector((0.2 * math.sin(math.pi * i / nx) * (0.6 + 0.4 * math.sin(math.pi * j / nz)), 0, 0))
        a, b = cloth('#a8623c'), cloth('#8c4f33')
        for j in range(nz):
            for i in range(nx):
                q = [tuple(at(i + di, j + dj)) for di, dj in ((0, 0), (1, 0), (1, 1), (0, 1))]
                two(m, q, [(0, 1, 2, 3)], b if (i, j) in ((1, 1), (4, 3)) else a)
        for j in range(nz + 1):
            for i in range(0, nx, 1):
                P.pole(m, tuple(at(i, j)), tuple(at(i + 1, j)), 0.022 if j in (0, nz) else 0.013, wood(CANE)['Y'], n=5)
        rope(m, [tuple(at(nx, 0)), (0.25, 1.1, 0.75), (0.45, 1.5, 0.5)], 0.01)
        rope(m, [(0, y, 3.6), (0.0, -2.62, 0.95)], 0.009)
    elif part == 'tank':
        for s in (-1, 1):  # a well of planks, open on top, with water and what swims in it
            m.box((s * 0.42 - 0.025, -0.4, 0.057), (s * 0.42 + 0.025, 0.24, 0.5), t['Y'], skip=('bottom',))
            y = -0.08 + s * 0.34
            m.box((-0.395, y - 0.025, 0.057), (0.395, y + 0.025, 0.5), t['X'], skip=('bottom',))
            for z in (0.14, 0.43):
                m.box((-0.46, -0.08 + s * 0.375 - 0.008, z - 0.02), (0.46, -0.08 + s * 0.375 + 0.008, z + 0.02), iron())
        m.box((-0.4, -0.4, 0.38), (0.4, 0.24, 0.4), water(), skip=('bottom',))
        for x, y, a in ((-0.15, -0.15, 20), (0.16, 0.05, 200), (0.05, -0.28, 95)):
            P.ball(m, (0, 0, 0), 0.05, dot('#b06a3a' if a == 200 else '#8fa0a6'), n=7, rings=4, squash=(0.5, 1.9, 0.5), M=T(x, y, 0.405, a))
        m.box((-0.44, 0.02, 0.5), (0.44, 0.26, 0.525), t['X'])
    elif part == 'lantern':
        rod(m, T(0, -2.5), (0, 0, 0.3), (0, -0.28, 1.95), 0.028, d['Z'], n=7)
        rod(m, T(0, -2.78), (0, 0.03, 1.9), (0, -0.38, 1.98), 0.018, d['Y'], n=6)
        rod(m, T(0, -3.12), (0, 0, 1.97), (0, 0, 1.84), 0.006, iron(), n=4)
        M = T(0, -3.12, 1.42)
        m.lathe([(0.1, 0), (0.12, 0.02), (0.12, 0.04), (0, 0.04)], br, n=8, M=M)
        m.lathe([(0.1, 0.04), (0.125, 0.19), (0.1, 0.34)], G.lit(LIVE), n=8, M=M)
        m.lathe([(0, 0.44), (0.05, 0.42), (0.16, 0.34), (0.14, 0.33), (0, 0.33)], br, n=8, M=M)
        for k in range(4):
            a = math.pi / 4 + k * math.pi / 2
            rod(m, M, (0.132 * math.cos(a), 0.132 * math.sin(a), 0.03), (0.132 * math.cos(a), 0.132 * math.sin(a), 0.34), 0.007, br, n=4)
    else:
        for s in (-1, 1):  # at rest across their pins, blades aft
            a, b = Vector((s * 0.42, 0.75, 0.62)), Vector((s * 1.02, -1.0, 0.5))
            M = T(s * 0.79, 0.052, 0.545)
            P.pole(m, (s * 0.52, 0.95, 0.63), (s * 1.12, -1.05, 0.47), 0.02, wood(PALE)['Y'], n=7)
            e, q = Vector((s * 1.12, -1.05, 0.47)), Vector((s * 1.27, -1.55, 0.43))
            m.strut(tuple(e), tuple(q), 0.13, 0.018, wood(PALE)['Y'])


BUILT = Lines(5.6, 1.6, transom=0.6, up=0.98)


def boat_build(spec, lod=0):
    """A boat on the stocks at a boat builder's: 1 the keel and stem, 2 the ribs, 3 planked by half, 4 planked and caulked, 5 painted and
    ready to go. The planks are whatever wood the sea or the neighbours had."""
    m, rnd, cols = begin(spec, lod)
    B, t, d, k = BUILT, wood(MID), wood(OLD), spec['state']
    raw = [P.flat(c, name='newPlank' + str(i), bands=True) for i, c in enumerate(('#b98f5c', '#a37a4a', '#8a7a62', '#c4a070', '#7c5f40'))]
    blue = [P.flat(c, name='boatPaint' + str(i), bands=True) for i, c in enumerate(('#3f6a7c', '#456f80', '#3a6273'))]
    for y in (-1.6, 0, 1.6):  # stocks
        for s in (-1, 1):
            m.strut((s * 0.55, y, 0), (s * 0.12, y, B.keel(y / 2.8) - 0.09), 0.1, 0.1, d['Z'])
        m.box((-0.36, y - 0.06, B.keel(y / 2.8) - 0.21), (0.36, y + 0.06, B.keel(y / 2.8) - 0.085), d['X'])
        m.box((-0.75, y - 0.09, -0.06), (0.75, y + 0.09, 0.05), d['X'])
        if k >= 3 and lod < 2:  # props against the sides
            for s in (-1, 1):
                p = B.at(y / 2.8, 0.62, s, 0.02)
                m.strut((s * 1.25, y + 0.05, 0), tuple(p), 0.06, 0.06, d['Z'])
    backbone(m, B, lod, raw[0] if k < 5 else d['Y'])
    if k == 1:
        for i, y in enumerate((-1.2, 0.4)):  # planks to come, on the ground
            m.box((1.1 + 0.1 * i, -2.1, 0.0 + 0.055 * i), (1.42 + 0.1 * i, 1.9, 0.045 + 0.055 * i), raw[1 + i])
    us = [-0.8 + 0.2 * i for i in range(10)] if lod == 0 else [-0.75, -0.25, 0.25, 0.8]
    if k >= 2 and lod < 2:
        ribs(m, B, us, raw[3], to=1.0)
        if k == 2:  # two ribbons bent round them to keep the line
            for v in (0.55, 0.97):
                for s in (-1, 1):
                    pts = [B.at(u, v, s, 0.0) for u in [-0.98 + 0.196 * i for i in range(11)]]
                    m.tube([(tuple(p), 0.02) for p in pts], raw[3], n=4, smooth=False, cap_start=True, cap_end=True)
        if k == 2:
            m.box((-B.half(1), B.l / 2 - 0.05, B.keel(1)), (B.half(1), B.l / 2, B.sheer(1) - 0.02), raw[1])
    elif k == 2:
        ribs(m, B, us, raw[3])
    if k == 3:
        hull(m, B, lod, raw, raw[1], upto=0.5)
    if k >= 4:
        hull(m, B, lod, raw if k == 4 else blue, raw[1], gun=raw[3] if k == 4 else P.flat('#d9cfb4', name='boatWhite'))
        z = B.up + 0.055
        boards(m, B, z, -0.86, 0.99, P.planked('#94785a', 0.16))
        if lod < 2:
            for u in (-0.42, 0.18, 0.66):
                thwart(m, B, u, B.up + 0.33, raw[0])
    if lod == 0:
        if k == 4:  # caulking: a pot of pitch, oakum in the seams, a mallet left on the thwart
            m.lathe([(0, 0), (0.14, 0), (0.18, 0.12), (0.16, 0.22), (0.14, 0.22), (0.14, 0.17), (0, 0.17)], iron(), n=10, M=T(1.35, -0.6, 0.12))
            for a in range(3):
                b = a * 2.09
                rod(m, T(1.35, -0.6), (0.13 * math.cos(b), 0.13 * math.sin(b), 0.14), (0.19 * math.cos(b), 0.19 * math.sin(b), 0), 0.012, iron(), n=4)
            rod(m, T(0.2, 0.5, B.up + 0.35), (0, 0, 0), (0.24, 0.05, 0), 0.014, d['X'], n=5)
            m.box((0.2 - 0.04, 0.46, B.up + 0.33), (0.2 + 0.04, 0.6, B.up + 0.41), d['Y'])
        if k == 5:  # an eye at each side of the bow, and a wreath of red cloth on the stem
            for s in (-1, 1):
                p, q = B.at(-0.72, 0.8, s, 0.016), B.at(-0.78, 0.8, s, 0.016)
                N = Vector((s, -0.75, 0.05)).normalized()
                M = Matrix.Translation(p) @ N.to_track_quat('Z', 'Y').to_matrix().to_4x4()
                drum(m, M, 0.085, -0.03, 0.02, P.flat('#d9cfb4', name='boatWhite'), n=10)
                drum(m, M, 0.04, 0.0, 0.028, dot('#2b2622'), n=8)
            m.lathe([(0.09, -0.04), (0.12, 0), (0.09, 0.04)], cloth('#a8322a'), n=8, M=T(0, -B.l / 2 - 0.09, B.sheer(-1) + 0.12))
        for x, y in ((1.5, 1.4), (-1.35, -0.7)):  # shavings
            m.lathe([(0.3, 0), (0.2, 0.05), (0, 0.09)], P.flat('#d0b07c', name='shavings'), n=8, smooth=False, M=T(x, y), hint=(0, 0, 1))
    cols.append(((-0.75, -B.l / 2 if k > 1 else -1.8, 0), (0.75, B.l / 2 if k > 1 else 1.8, B.up + (0.5 if k > 1 else -0.1))))
    return out(m, cols, B.sheer(-1) + 0.3, [point('work', (0.8, 0, 1.2), (1.9, 0, 0), 270)])


RACER = Lines(12.0, 1.5, draft=0.2, free=0.4, bow=0.55, stern=0.5, transom=0.1)


def paddle_boat(spec, lod=0):
    """The long boat of the paddle races: twelve metres, nine benches, a place for whoever steers, a painted band, a carved bird's head on
    a boat of one side of the lake and a fish on the other's."""
    m, rnd, cols = begin(spec, lod)
    B, t, d = RACER, wood(MID), wood(OLD)
    paint, band = P.flat(spec['paint'], name='racer' + spec['paint'][1:], bands=True), P.flat('#d9cfb4', name='boatWhite')
    hull(m, B, lod, [paint], P.flat('#8d7252', name='boatInner', bands=True), n=(22, 12, 8)[lod], strakes=5, gun=band)
    backbone(m, B, lod, d['Y'], post=0.1)
    boards(m, B, 0.05, -0.9, 0.99, P.planked('#94785a', 0.16), n=14)
    pts = []
    for k in range(9):
        u = -0.66 + 0.155 * k
        if lod < 2:
            thwart(m, B, u, 0.3, t['X'], 0.22)
        s = 1 if k % 2 else -1
        pts.append(point(f'seat{k + 1}', (0, u * 6, 0.3), (s * 0.3, u * 6 + 0.05, 0.05), 0))
    if lod == 0:
        ribs(m, B, [-0.74 + 0.155 * k for k in range(11)], d['Z'])
    h = Vector((0, -6.1, B.sheer(-1) + 0.05))
    n = (8, 6, 4)[lod]
    gilt = P.flat(P.BRASS, name='kitGilt')
    if spec['head'] == 'heron':
        m.tube([(tuple(h - UP * 0.3 + Vector((0, 0.05, 0))), 0.1), (tuple(h + Vector((0, -0.12, 0.25))), 0.085), (tuple(h + Vector((0, -0.05, 0.6))), 0.06), (tuple(h + Vector((0, -0.1, 0.8))), 0.09), (tuple(h + Vector((0, -0.28, 0.84))), 0.06), (tuple(h + Vector((0, -0.8, 0.74))), 0.012)], band, n=n, cap_end=True, side_ref=(1, 0, 0))
        if lod == 0:
            m.tube([(tuple(h + Vector((0, -0.05, 0.86))), 0.035), (tuple(h + Vector((0, 0.2, 0.93))), 0.025), (tuple(h + Vector((0, 0.42, 0.88))), 0.006)], paint, n=5, side_ref=(1, 0, 0))
            for s in (-1, 1):
                P.ball(m, (s * 0.08, h.y - 0.13, h.z + 0.83), 0.022, dot('#2b2622'), n=6, rings=4)
    else:
        m.tube([(tuple(h - UP * 0.3 + Vector((0, 0.05, 0))), 0.1), (tuple(h + Vector((0, -0.08, 0.2))), 0.13), (tuple(h + Vector((0, -0.3, 0.42))), 0.15), (tuple(h + Vector((0, -0.58, 0.5))), 0.09), (tuple(h + Vector((0, -0.6, 0.5))), 0.045)], paint, n=n, cap_end=True, side_ref=(1, 0, 0))
        if lod == 0:
            for s in (-1, 1):
                P.ball(m, (s * 0.12, h.y - 0.34, h.z + 0.48), 0.035, gilt, n=7, rings=4)
                m.tube([((s * 0.08, h.y - 0.52, h.z + 0.48), 0.012), ((s * 0.24, h.y - 0.66, h.z + 0.36), 0.008), ((s * 0.3, h.y - 0.62, h.z + 0.2), 0.003)], gilt, n=4, cap_end=True)
            two(m, [(0, h.y - 0.1, h.z + 0.32), (0, h.y + 0.25, h.z + 0.55), (0, h.y + 0.1, h.z + 0.1)], [(0, 1, 2)], gilt)
    if lod == 0:  # the steering oar, and a small drum before the steersman
        P.pole(m, (0.3, 4.9, 0.85), (0.62, 6.6, -0.15), 0.03, t['Y'], n=7)
        m.strut((0.6, 6.5, -0.09), (0.74, 7.2, -0.5), 0.17, 0.025, t['Y'])
        drum(m, T(0, 4.35, 0.05), 0.2, 0, 0.32, cloth('#a8322a'), n=12, r1=0.2)
        drum(m, T(0, 4.35, 0.05), 0.205, 0.31, 0.345, dot('#e8e2d0'), n=12)
        for z in (0.05, 0.26):
            m.lathe([(0.2, z), (0.215, z + 0.02), (0.2, z + 0.04)], gilt, n=12, M=T(0, 4.35, 0.05))
    pts.append(point('steer', (0, 5.0, 0.3), (0, 4.9, 0.05), 0))
    return out(m, boat_cols(B, 0.05), 1.8, pts)


def lake_thing(m, spec):
    """Small things of the lake, by `thing`."""
    t, d, what, cane = wood(MID), wood(OLD), spec['thing'], P.flat(CANE, name='caneX')
    rnd = random.Random(7)
    if what == 'paddle':
        rod(m, T(), (0, 0, 0), (0, 0, 0.95), 0.017, wood(PALE)['Z'], n=7)
        rod(m, T(), (-0.055, 0, 0.955), (0.055, 0, 0.955), 0.017, wood(PALE)['X'], n=6)
        v = [(-0.02, 0.0), (-0.085, -0.14), (-0.1, -0.42), (-0.06, -0.52), (0.06, -0.52), (0.1, -0.42), (0.085, -0.14), (0.02, 0.0)]
        m.add([(x, -0.01, z + 0.03) for x, z in v] + [(x, 0.01, z + 0.03) for x, z in v], [tuple(range(8)), tuple(range(8, 16))] + [(i, (i + 1) % 8, 8 + (i + 1) % 8, 8 + i) for i in range(8)], wood(PALE)['Z'], smooth=False)
    elif what == 'pennant':
        rod(m, T(), (0, 0, -0.9), (0, 0, 3.4), 0.035, cane, n=7)
        P.ball(m, (0, 0, 3.44), 0.06, P.flat(P.BRASS, name='kitGilt'), n=8, rings=5)
        n = 6
        top = [(0.03 + 1.7 * i / n, 0.12 * math.sin(i * 1.4), 3.3 - 0.12 * i / n) for i in range(n + 1)]
        bot = [(0.03 + 1.7 * i / n, 0.12 * math.sin(i * 1.4) + 0.02, 2.55 + 0.6 * i / n) for i in range(n + 1)]
        two(m, top + bot, [(n + 1 + i, n + 2 + i, i + 1, i) for i in range(n)], cloth(spec['dye']), smooth=False)
    elif what == 'crabPot':
        mat = P.flat('#5f5233', name='potShade')
        prof = [(0.32, 0.0), (0.36, 0.12), (0.34, 0.26), (0.22, 0.38), (0.11, 0.42)]
        m.lathe(prof, mat, n=14, hint=lambda c: Vector((c.x, c.y, 0.05)))
        m.lathe(prof, mat, n=14, hint=lambda c: Vector((-c.x, -c.y, 0)))
        m.lathe([(0.11, 0.42), (0.09, 0.3)], mat, n=14, hint=lambda c: Vector((-c.x, -c.y, 0.2)))
        m.lathe([(0, 0.02), (0.31, 0.02)], mat, n=14, hint=(0, 0, 1))
        for r, z in ((0.33, 0.01), (0.352, 0.07), (0.365, 0.13), (0.358, 0.2), (0.345, 0.265), (0.285, 0.33), (0.23, 0.385), (0.115, 0.425)):
            m.lathe([(r - 0.012, z), (r, z - 0.012), (r + 0.012, z), (r, z + 0.012)], cane, n=14, loop=True)
        for k in range(14):
            a = 2 * math.pi * k / 14
            m.tube([((1.02 * r * math.cos(a), 1.02 * r * math.sin(a), z), 0.011) for r, z in prof], cane, n=4)
        rope(m, [(0.115, 0, 0.43), (0.05, 0.02, 0.58), (-0.115, 0, 0.43)], 0.009)
        rope(m, [(0.0, 0.01, 0.57), (0.25, -0.1, 0.45), (0.45, -0.2, 0.02), (0.6, -0.05, 0.012), (0.5, 0.15, 0.012)], 0.01)
        P.ball(m, (0.05, 0.05, 0.05), 0.05, dot('#8d8a80'), n=6, rings=4)
    elif what == 'float':
        P.ball(m, (0, 0, 0.02), 0.13, P.flat('#c08a3e', name='gourd'), n=10, rings=7, squash=(1, 1, 0.9))
        P.ball(m, (0, 0, 0.17), 0.07, P.flat('#c08a3e', name='gourd'), n=9, rings=6)
        rod(m, T(), (0, 0, 0.2), (0.02, 0, 0.62), 0.008, cane, n=5)
        two(m, [(0.02, 0, 0.6), (0.2, 0.02, 0.53), (0.016, 0, 0.45)], [(0, 1, 2)], cloth('#a8322a'))
        rope(m, [(0, 0, -0.08), (0.05, 0.02, -0.6), (0.02, 0, -1.4)], 0.008)
    elif what == 'paperBoat':
        paper = P.flat('#e2d9c2', name='writingPaper')
        v = [(0, -0.16, 0.05), (0, 0.16, 0.05), (-0.055, -0.05, 0.05), (0.055, -0.05, 0.05), (-0.055, 0.05, 0.05), (0.055, 0.05, 0.05), (0, -0.06, 0), (0, 0.06, 0), (0, 0, 0.1)]
        for s, a, b in ((-1, 2, 4), (1, 3, 5)):
            two(m, [v[k] for k in (0, a, 6)], [(0, 1, 2)], paper)
            two(m, [v[k] for k in (a, b, 7, 6)], [(0, 1, 2, 3)], paper)
            two(m, [v[k] for k in (b, 1, 7)], [(0, 1, 2)], paper)
        two(m, [(0, -0.07, 0.012), (0, 0.07, 0.012), (0, 0, 0.115)], [(0, 1, 2)], paper)
        drum(m, T(0.025, 0.0, 0.01), 0.012, 0, 0.05, P.flat('#d6b25a', name='beeWax'), n=6)
        m.lathe([(0, 0.055), (0.007, 0.068), (0, 0.092)], HW.flame(), n=5, M=T(0.025, 0.0, 0.01))
    elif what == 'bellPost':
        rod(m, T(), (0, 0, -3.2), (0.03, 0, 2.5), 0.12, d['Z'], n=8)
        rod(m, T(0.35, 0.2), (0, 0, -3.2), (-0.27, -0.16, 1.2), 0.08, d['Z'], n=7)
        m.box((-0.12, -0.05, 2.28), (0.85, 0.05, 2.4), d['X'])
        m.strut((0.04, 0, 1.75), (0.5, 0, 2.3), 0.07, 0.07, d['Z'])
        L._bell(m, (0.7, 0, 1.75), 0.17)
        rod(m, T(0.7), (0, 0, 2.02), (0, 0, 2.3), 0.012, iron(), n=5)
        rope(m, [(0.7, 0, 1.78), (0.7, 0.0, 1.2)], 0.01)
        m.lathe([(0.13, 0.0), (0.145, 0.12), (0.13, 0.35)], P.flat('#5f7350', name='sunkMoss', bands=True), n=8)
        P.ball(m, (0.03, 0, 2.52), 0.13, d['Z'], n=8, rings=4, squash=(1, 1, 0.4))
    elif what == 'raftGarden':
        for k in range(9):  # bundled canes under, a mat of roots, black soil
            x = -1.6 + 0.4 * k
            rod(m, T(x), (0, -1.5, -0.04), (0, 1.5, -0.04), 0.2, cane, n=8)
        for y in (-1.1, 1.1):
            rod(m, T(0, y), (-1.85, 0, 0.17), (1.85, 0, 0.17), 0.05, d['X'], n=6)
        m.box((-1.62, -1.02, 0.1), (1.62, 1.02, 0.28), P.flat('#4f3f30', name='gardenSoil'))
        greens = [P.flat('#4a6a34', name='gardenDark'), dot('#6f8a4e'), dot('#8fae5a')]
        for i in range(5):
            for j in range(3):
                x, y = -1.3 + 0.65 * i + rnd.uniform(-0.06, 0.06), -0.68 + 0.68 * j
                if j == 1:
                    leafy(m, rnd, (x, y, 0.36), 0.2, greens, n=12, squash=0.6, size=0.2)
                    if i % 2:
                        P.ball(m, (x + 0.2, y - 0.1, 0.35), 0.1, P.flat('#c08a3e', name='gourd'), n=8, rings=5, squash=(1.1, 1.1, 0.8))
                else:
                    for q in range(6):
                        a = q * 1.05 + i
                        G.leaf(m, (x, y, 0.27), (math.cos(a), math.sin(a), 0), 0.32, 0.07, greens[1 + q % 2], droop=0.45, rise=1.0, parts=2)
        rod(m, T(1.75, 1.3), (0, 0, -1.6), (0, 0, 1.3), 0.04, cane, n=6)
        rope(m, [(1.72, 1.28, 0.25), (1.6, 1.2, 0.2)], 0.03)
    elif what == 'boatBench':
        table(m, [], T(), 2.2, 0.6, 0.78, d, legs=0.05)
        m.box((-0.9, -0.12, 0.78), (0.75, 0.03, 0.83), P.flat('#b98f5c', name='newPlank0', bands=True))
        m.box((-0.15, -0.09, 0.83), (0.2, 0.0, 0.9), t['X'])  # a plane
        m.strut((0.05, -0.045, 0.88), (0.0, -0.045, 0.99), 0.03, 0.05, t['Z'])
        rod(m, T(0.62, 0.16, 0.8), (0, 0, 0), (0.32, 0.05, 0.0), 0.014, t['X'], n=5)
        m.box((0.58, 0.09, 0.78), (0.66, 0.24, 0.85), t['Y'])
        for k in range(3):
            rod(m, T(-0.95 + 0.12 * k, 0.17, 0.79), (0, 0, 0), (0.03, -0.2, 0), 0.01, iron(), n=5)
        m.lathe([(0.12, 0), (0.15, 0.03), (0.12, 0.06), (0.09, 0.03)], P.flat('#a89a7a', name='oakum'), n=10, loop=True, M=T(0.95, -0.12, 0.78))
        m.lathe([(0.35, 0), (0.24, 0.06), (0, 0.11)], P.flat('#d0b07c', name='shavings'), n=9, smooth=False, M=T(-0.3, -0.6), hint=(0, 0, 1))
        for k in range(4):
            m.box((-0.95, 0.02 - 0.1 * (k % 2), 0.215 + 0.045 * k), (0.95, 0.2 - 0.1 * (k % 2), 0.255 + 0.045 * k), P.flat(('#a37a4a', '#c4a070')[k % 2], name=('newPlank1', 'newPlank3')[k % 2], bands=True))


def smoke_house(spec, lod=0):
    """A tall narrow hut of black boards where the lake's fish are smoked: gaps under its roof, one side open on racks of fish."""
    m, rnd, cols = begin(spec, lod)
    d = wood('#4a4038')
    solid(m, cols, (-1.35, -1.25, -0.4), (1.35, 1.25, 0.18), P.stone(0.5, 0.2, hexcol='#6f6a62'), skip=('bottom',))
    M, top = cabin(m, cols, lod, (0, 0), 0.18, 0, (2.4, 2.2, 2.7), P.planked('#5a4a3c', 0.2), d, tiles('#4a443e'), door=(0.0, 1.5, 2.2), wins='', kind='gable', reach=0.5, rise=1.25, lift=0.0)
    m.box((-0.55, -0.4, 0.18), (0.55, 0.6, 0.3), HW.coals(), skip=('bottom',))
    if lod < 2:
        fish = P.flat('#b98a4e', name='smokedFish')
        for z in (1.35, 1.95, 2.5):
            for y in (-0.55, 0.0, 0.55):
                rod(m, T(0, y), (-1.1, 0, z), (1.1, 0, z), 0.022, d['X'], n=5)
                if lod == 0:
                    for k in range(7):
                        x = -0.85 + 0.28 * k
                        P.ball(m, (x, y, z - 0.17), 0.16, fish, n=6, rings=5, squash=(0.36, 0.16, 1))
                        m.add([(x, y - 0.004, z - 0.3), (x - 0.05, y - 0.004, z - 0.4), (x + 0.05, y - 0.004, z - 0.4)], [(0, 1, 2)], fish, smooth=False, hint=(0, -1, 0))
        m.box((-0.5, -0.45, top - 0.05), (0.5, 0.45, top + 0.35), P.planked('#5a4a3c', 0.2), skip=('bottom',))
        m.box((-0.65, -0.6, top + 0.35), (0.65, 0.6, top + 0.42), d['X'])
    return out(m, cols, top + 0.4, [point('smoke', (0, 0, top + 0.5)), point('fire', (0, 0.1, 0.3), (0, -1.9, 0), 180)])


# -- the lake's villages: scales, rope, wine, lime, a house raised by its neighbours ------------------------------------------

def great_scales(spec, lod=0):
    """The scales by a lock, tall enough to weigh a boat's cargo or a person against sacks: a post, a beam, two hung platforms."""
    m, rnd, cols = begin(spec, lod)
    t, d, S, br = wood(MID), wood(OLD), P.stone(0.7, 0.25, hexcol='#7b8078'), kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5)
    solid(m, cols, (-0.75, -0.6, -0.4), (0.75, 0.6, 0.25), S, skip=('bottom',))
    m.taper((0, 0), 0.25, 3.5, (0.34, 0.3), (0.24, 0.22), d['Z'], skip=('bottom',))
    cols.append(((-0.17, -0.15, 0), (0.17, 0.15, 3.5)))
    for s in (-1, 1):
        m.strut((s * 0.62, 0, 0.25), (s * 0.12, 0, 1.45), 0.12, 0.12, d['Z'])
        m.strut((0, s * 0.5, 0.25), (0, s * 0.1, 1.3), 0.12, 0.12, d['Z'])
        m.box((-0.07, s * 0.16 - 0.03, 3.3), (0.07, s * 0.16 + 0.03, 3.95), d['Z'])
    rod(m, T(), (0, -0.22, 3.8), (0, 0.22, 3.8), 0.035, br, n=8)
    ends = [Vector((-2.05, 0, 3.72)), Vector((2.05, 0, 3.88))]   # one side is a little heavier
    m.strut(tuple(ends[0]), (0, 0, 3.8), 0.13, 0.18, t['X'])
    m.strut((0, 0, 3.8), tuple(ends[1]), 0.13, 0.18, t['X'])
    m.strut((0, -0.24, 3.9), (0.03, -0.24, 3.42), 0.02, 0.03, br)  # the pointer
    for i, e in enumerate(ends):
        z = e.z - 2.95
        m.box((e.x - 0.75, -0.75, z - 0.07), (e.x + 0.75, 0.75, z), P.planked('#94785a', 0.16))
        cols.append(((e.x - 0.75, -0.75, z - 0.12), (e.x + 0.75, 0.75, z)))
        for sx in (-1, 1):
            m.box((e.x + sx * 0.75 - 0.04, -0.79, z - 0.1), (e.x + sx * 0.75 + 0.04, 0.79, z + 0.03), d['Y'])
            for sy in (-1, 1):
                rod(m, T(), (e.x + sx * 0.72, sy * 0.72, z), (e.x, 0, e.z - 0.35), 0.016, dot(ROPE), n=(5, 4, 3)[lod])
        rod(m, T(), (e.x, 0, e.z - 0.38), (e.x, 0, e.z), 0.03, br, n=6)
        if lod == 0 and i == 0:
            for k in range(4):
                P.sack(m, cloth('#c2b28a'), w=0.4, h=0.42, M=T(e.x - 0.25 + 0.48 * (k % 2), -0.25 + 0.5 * (k // 2), z, 20 * k))
    if lod == 0:  # the weights, by size
        for k in range(4):
            r = 0.17 - 0.03 * k
            m.lathe([(0, 0), (r, 0), (r, r * 0.9), (r * 0.4, r * 1.2), (r * 0.4, r * 1.5), (0, r * 1.5)], iron(), n=8, M=T(-0.5 + 0.34 * k, -0.42, 0.25))
    return out(m, cols, 4.1, [point('pan', (2.05, 0, 0.93), (2.05, -1.5, 0), 180), point('weights', (-0.2, -0.42, 0.35), (-0.2, -1.2, 0), 180)])


def rope_walk(spec, lod=0):
    """Where rope is laid: a wheel with four hooks at one end, a sledge with one at the other, fourteen metres of strands between,
    held off the ground by combs."""
    m, rnd, cols = begin(spec, lod)
    t, d = wood(MID), wood(OLD)
    for s in (-1, 1):  # the head
        m.box((-6.9 - 0.06, s * 0.5 - 0.06, 0), (-6.9 + 0.06, s * 0.5 + 0.06, 1.7), d['Z'], skip=('bottom',))
        m.strut((-7.7, s * 0.5, 0), (-6.95, s * 0.5, 1.2), 0.1, 0.1, d['Z'])
    for z in (0.55, 1.62):
        m.box((-6.95, -0.62, z), (-6.85, 0.62, z + 0.14), d['Y'])
    P.wheel(m, Matrix.Translation((-7.1, 0, 1.1)) @ tilt(90, 'Y'), 0.5, t['X'], spokes=6 if lod == 0 else 4, t=0.07, rim=0.09, hub=0.09)
    cols.append(((-7.6, -0.6, 0), (-6.8, 0.6, 1.7)))
    hooks = [(-0.3, 1.0), (-0.1, 1.2), (0.1, 1.0), (0.3, 1.2)]
    for y, z in hooks:
        rod(m, T(), (-7.0, y, z), (-6.62, y, z), 0.018, iron(), n=5)
    m.box((6.3, -0.4, 0.06), (7.5, 0.4, 0.2), t['X'])  # the sledge, drawn in as the rope twists short
    for s in (-1, 1):
        m.box((6.1, s * 0.34 - 0.05, -0.02), (7.7, s * 0.34 + 0.05, 0.08), d['X'])
    m.box((6.75, -0.07, 0.2), (6.9, 0.07, 1.25), d['Z'])
    m.strut((7.4, 0, 0.2), (6.85, 0, 1.0), 0.09, 0.09, d['Z'])
    cols.append(((6.1, -0.4, 0), (7.7, 0.4, 1.2)))
    if lod < 2:
        for x in (6.95, 7.2):
            boulder(m, rnd, (x + 0.1, 0.22 if x < 7 else -0.2, 0.3), (0.17, 0.15, 0.14), dot('#8d8a80'), n=6, foot=False)
    combs = (-3.8, -0.2, 3.2)
    for x in combs:
        for s in (-1, 1):
            m.strut((x, s * 0.42, 0), (x, s * 0.36, 0.98), 0.06, 0.06, d['Z'])
        m.box((x - 0.04, -0.44, 0.9), (x + 0.04, 0.44, 0.97), d['Y'])
        for k in range(5 if lod == 0 else 0):
            rod(m, T(x, -0.36 + 0.18 * k), (0, 0, 0.96), (0, 0, 1.12), 0.012, d['Z'], n=4)
    top = Vector((4.9, 0, 1.05))  # where the strands become a rope
    for y, z in hooks:
        a = Vector((-6.62, y, z))
        rope(m, [a] + [Vector((x, y * (1 - (x + 7) / 13), 1.0)) for x in combs] + [top], 0.014, n=(5, 4, 3)[lod])
    drum(m, Matrix.Translation(top) @ tilt(90, 'Y'), 0.1, -0.14, 0.12, t['X'], n=8, r1=0.05)
    rope(m, [top, (6.0, 0, 1.03), (6.78, 0, 1.08)], 0.034, n=(7, 5, 4)[lod])
    if lod == 0:
        for k in range(3):  # finished coils and bales of hemp
            for j in range(4 - k):
                m.lathe([(0.3, 0), (0.35, 0.045), (0.3, 0.09), (0.25, 0.045)], dot(ROPE), n=12, loop=True, M=T(-5.2 + 0.85 * k, 1.15, 0.085 * j))
        for k in range(3):
            m.box((-2.4 + 0.75 * k, 0.95, 0), (-1.75 + 0.75 * k, 1.45, 0.5 + 0.05 * k), P.flat('#c2ad78', name='hemp', bands=True), skip=('bottom',))
            m.box((-2.12 + 0.75 * k, 0.94, 0), (-2.07 + 0.75 * k, 1.46, 0.51 + 0.05 * k), dot(ROPE), skip=('bottom',))
    return out(m, cols, 1.8, [point('wheel', (-7.1, 0, 1.1), (-7.9, 0, 0), 90), point('top', tuple(top), (4.9, -0.9, 0), 180)])


def brew_vat(m, spec):
    """A vat of staves as tall as a shoulder, mash working in it, a paddle across, steps up its side and a tap at its foot."""
    t, d = wood(MID), wood(OLD)
    r0, r1, h, n = 0.95, 1.1, 1.35, 22
    for k in range(3):
        a = 2 * math.pi * k / 3 + 0.5
        m.box((math.cos(a) * 0.62 - 0.14, math.sin(a) * 0.62 - 0.14, -0.1), (math.cos(a) * 0.62 + 0.14, math.sin(a) * 0.62 + 0.14, 0.16), dot('#8d8a80'), skip=('bottom',))
    prof = [(0, 0.14), (r0, 0.14), (r1, 0.14 + h), (r1 - 0.06, 0.14 + h), (r1 - 0.075, h - 0.05)]
    m.lathe(prof[:4], d['Z'], n=n, smooth=False)
    m.lathe(prof[3:5], d['Z'], n=n, smooth=False, hint=lambda c: Vector((-c.x, -c.y, 0)))
    m.lathe([(r1 - 0.07, h - 0.05), (0, h - 0.02)], P.flat('#d9d0bb', name='ricePulp'), n=n, hint=(0, 0, 1))
    for z in (0.3, 0.8, 1.32):
        r = r0 + (r1 - r0) * (z - 0.14) / h
        m.lathe([(r - 0.005, z - 0.03), (r + 0.018, z - 0.03), (r + 0.024, z + 0.03), (r - 0.005, z + 0.03)], P.flat(CANE, name='caneX'), n=n)
    rnd = random.Random(6)
    for k in range(16):
        a, q = k * 2.4, 0.85 * math.sqrt((k + 0.5) / 16)
        P.ball(m, (q * math.cos(a), q * math.sin(a), h - 0.035), rnd.uniform(0.03, 0.07), P.flat('#eee6d2', name='froth'), n=6, rings=3, squash=(1, 1, 0.6))
    rod(m, T(), (-0.3, 0.25, h - 0.3), (0.62, -0.95, h + 0.75), 0.026, t['Z'], n=6)
    for k in range(3):  # steps
        z = 0.3 + 0.3 * k
        m.box((-1.55 + 0.17 * k, -0.35, z - 0.05), (-1.27 + 0.17 * k, 0.35, z), t['Y'])
    for s in (-1, 1):
        m.strut((-1.62, s * 0.33, 0), (-1.02, s * 0.33, 1.1), 0.05, 0.12, d['Z'])
    rod(m, T(), (0, -0.92, 0.27), (0, -1.12, 0.26), 0.035, t['Y'], n=7)
    rod(m, T(), (0, -1.07, 0.27), (0, -1.07, 0.38), 0.014, t['Z'], n=5)
    pot(m, T(0, -1.2, 0), 0.13, 0.2, P.flat(CLAY, name='kilnDaub'), n=9, neck=0.8)


JARS = ('#7a4a36', '#5a4436', '#8a6248')


def cellar_shelf(m, spec):
    """A rack of sealed jars lying down in the dark, a slip of paper on some, one place empty."""
    t, d, rnd = wood(MID), wood(OLD), random.Random(12)
    for x in (-1.45, -0.5, 0.5, 1.45):
        for y in (-0.3, 0.3):
            m.box((x - 0.05, y - 0.05, 0), (x + 0.05, y + 0.05, 1.95), d['Z'], skip=('bottom',))
    jars = [P.flat(c, name='jar' + str(i)) for i, c in enumerate(JARS)]
    for k in range(3):
        z = 0.2 + 0.6 * k
        for y in (-0.22, 0.24):
            m.box((-1.5, y - 0.04, z - 0.07), (1.5, y + 0.04, z), t['X'])
        for i in range(6):
            if (k, i) == (1, 3):
                continue
            x = -1.2 + 0.48 * i
            M = T(x, 0.36, z + 0.19) @ tilt(90) @ kit.rot_z(rnd.uniform(0, 60))
            m.lathe([(0, 0), (0.13, 0), (0.2, 0.14), (0.2, 0.36), (0.1, 0.52), (0.11, 0.58), (0, 0.6)], jars[rnd.randrange(3)], n=10, M=M)
            m.lathe([(0.105, 0.52), (0.125, 0.6), (0, 0.64)], cloth('#a8322a' if rnd.random() < 0.3 else '#c2b28a'), n=8, M=M)
            if i % 2:
                m.box((x - 0.045, -0.08, z + 0.36), (x + 0.045, 0.02, z + 0.398), P.flat('#e2d9c2', name='writingPaper'))


def old_jars(m, spec):
    """Three great jars, shoulder high, their lids tied under clay: the years somebody is still waiting for."""
    rnd = random.Random(5)
    for x, y, s, c in ((-0.85, 0.1, 1.0, 0), (0.15, 0.25, 1.12, 1), (0.95, -0.05, 0.88, 2)):
        N = T(x, y, -0.12) @ Matrix.Diagonal((s, s, s, 1))
        M = N @ kit.rot_z(rnd.uniform(0, 90))
        m.lathe([(0, 0), (0.28, 0), (0.44, 0.35), (0.48, 0.65), (0.4, 0.95), (0.24, 1.12), (0.27, 1.18), (0, 1.18)], P.flat(JARS[c], name='jar' + str(c)), n=16, M=M)
        m.lathe([(0.29, 1.08), (0.3, 1.17), (0.2, 1.27), (0, 1.3)], P.flat('#a48e6a', name='sealClay'), n=12, M=M)
        m.lathe([(0.3, 1.09), (0.322, 1.12), (0.3, 1.15)], dot(ROPE), n=12, M=M)
        m.box((-0.1, -0.49, 0.55), (0.1, -0.44, 0.85), cloth('#a8322a'), M=N)


def lime_kiln(spec, lod=0):
    """An old lime kiln built into the bank and overgrown: a round tower of rubble with a mouth one stoops into, scorched inside, and
    shut from outside by a barred door (another piece, at the point `door`)."""
    m, rnd, cols = begin(spec, lod)
    S, dark, moss = P.stone(0.55, 0.28, hexcol='#8b8474'), P.flat('#2b2622', name='kilnBlack'), P.flat('#5f7350', name='sunkMoss', bands=True)
    n, H = (20, 14, 8)[lod], 4.4
    rad = lambda z: 2.7 - 0.13 * z + (0.12 * math.sin(z * 2))
    # the drum, open at the front between two angles for the mouth
    zs = [-0.5, 0.0, 0.95, 1.9, 2.4, 3.4, H] if lod < 2 else [-0.5, 1.9, H]
    gap = 0.34
    ang = [-math.pi / 2 + gap + (2 * math.pi - 2 * gap) * i / n for i in range(n + 1)]
    ring = lambda r, z, a: (r * math.cos(a), r * math.sin(a), z)
    v = [ring(rad(z), z, a) for z in zs for a in ang]
    m.add(v, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(len(zs) - 1) for i in range(n)], S, smooth=False, hint=lambda c: Vector((c.x, c.y, 0)))
    top = [z for z in zs if z >= 1.9]
    x0, k = rad(1.9) * math.sin(gap), len(top)
    v = [ring(rad(z), z, -math.pi / 2 + a) for a in (-gap, 0, gap) for z in top]
    m.add(v, [(c * k + j, (c + 1) * k + j, (c + 1) * k + j + 1, c * k + j + 1) for c in range(2) for j in range(k - 1)], S, smooth=False, hint=(0, -1, 0))
    ri = 1.55  # the inside: a scorched shaft, open to the sky at its top; its front facets are left out for the mouth
    q = (16, 12, 8)[lod]
    prof = [(ri, 0.02), (ri, 1.9), (0.9, 3.6), (0.8, H - 0.3)]
    v = [ring(r, z, -math.pi / 2 + math.pi / q + 2 * math.pi * i / q) for r, z in prof for i in range(q)]
    m.add(v, [(j * q + i, j * q + (i + 1) % q, (j + 1) * q + (i + 1) % q, (j + 1) * q + i) for j in range(3) for i in range(q) if j or i != q - 1], dark, smooth=False, hint=lambda c: Vector((-c.x, -c.y, 0)))
    m.add(v[:q], [tuple(range(q))], dark, smooth=False, hint=(0, 0, 1))
    yf, yb = -rad(1) * math.cos(gap), -1.3
    for s in (-1, 1):  # the passage's cheeks, its lintel
        a, b = sorted((s * (x0 + 0.02), s * (x0 - 0.22)))
        m.box((a, yf - 0.12, -0.5), (b, yb, 1.75), S, skip=('bottom',))
        a, b = sorted((s * (x0 - 0.22), s * 2.2))
        cols.append(((a, yf, -0.5), (b, -0.9, H)))
    m.box((-x0 - 0.3, yf - 0.2, 1.62), (x0 + 0.3, yb, 2.02), P.flat('#7b786f'))
    m.box((-x0 + 0.2, yf - 0.1, -0.4), (x0 - 0.2, yb + 0.2, 0.03), S, skip=('bottom',))
    cols += [((-2.4, 1.3, -0.5), (2.4, 2.6, H)), ((-2.6, -0.9, -0.5), (-1.45, 1.4, H)), ((1.45, -0.9, -0.5), (2.6, 1.4, H)), ((-x0, yf - 0.1, 1.62), (x0, yb, H)), ((-1.5, yf, -0.4), (1.5, 1.4, 0.03))]
    m.lathe([(rad(H), H), (rad(H) + 0.12, H + 0.08), (rad(H) + 0.05, H + 0.3), (0.85, H + 0.25), (0.8, H - 0.3)], P.flat('#7b786f'), n=n, smooth=False)
    # the bank it leans in, and what grows on it
    green = P.flat('#6f8a4e', name='southGrass', bands=True)
    bank = []
    for q_, z in ((2.3, 3.3), (3.6, 2.9), (5.2, 1.4), (6.6, -0.4)):
        for i in range(9):
            a = math.radians(12 + 156 * i / 8)
            bank.append((q_ * math.cos(a) * 1.08, q_ * math.sin(a), z * (1 if 1 < i < 7 else 0.45) + rnd.uniform(-0.12, 0.12) - (0.0 if 0 < i < 8 else 0.9)))
    m.add(bank, [(j * 9 + i, j * 9 + i + 1, (j + 1) * 9 + i + 1, (j + 1) * 9 + i) for j in range(3) for i in range(8)], green, smooth=False, hint=(0, 0, 1))
    cols.append(((-3.4, 1.5, -0.5), (3.4, 4.2, 2.2)))
    if lod == 0:
        for k in range(9):
            a, z = rnd.uniform(-2.6, -0.5), rnd.uniform(1.8, 4.3)
            if abs(a + math.pi / 2) < 0.4 and z < 2.6:
                continue
            p = Vector(ring(rad(z) + 0.03, z, a))
            for j in range(4):
                e = p - UP * (0.28 * j) + Vector((0.1 * math.sin(j + k), 0, 0))
                G.leaf(m, tuple(e), (math.cos(a) + 0.5 * math.sin(j * 2.0), math.sin(a), 0), 0.24, 0.13, dot('#6f8a4e') if j % 2 else moss, droop=1.0, rise=0.2, parts=2)
        m.lathe([(0.8, 0.0), (0.45, 0.14), (0, 0.22)], P.flat('#d9d5c8', name='lime'), n=9, smooth=False, M=T(1.7, yf - 0.9), hint=(0, 0, 1))
        for x, y, r in ((-1.6, yf - 0.6, 0.26), (-1.1, yf - 1.1, 0.18), (2.5, yf - 0.4, 0.3)):
            boulder(m, rnd, (x, y, 0.05), (r, r * 0.8, r * 0.7), dot('#8d8a80'), n=6)
    return out(m, cols, H + 0.3, [point('door', (-0.66, yf - 0.18, 0.03), (0, yf - 1.2, 0), 180), point('inside', (0, 0, 0.03), (0, 0, 0.03), 0)])


def lime_door(m, spec):
    """The lime kiln's door: thick boards, a bar across it on the outside, a slot low down. It hangs at its left edge (x 0)."""
    d, t = wood(OLD), P.planked('#6e5236', 0.2)
    m.box((0.0, -0.05, 0.04), (1.32, 0.05, 1.58), t)
    for z in (0.25, 1.2):
        m.box((0.03, -0.1, z), (1.29, -0.05, z + 0.13), d['X'])
        m.box((-0.03, -0.112, z + 0.02), (0.5, -0.065, z + 0.11), iron())
    m.box((-0.12, -0.2, 0.72), (1.46, -0.1, 0.86), d['X'])  # the bar
    for x in (0.2, 1.12):
        m.box((x - 0.05, -0.22, 0.68), (x + 0.05, -0.05, 0.72), iron())
        m.box((x - 0.05, -0.23, 0.68), (x + 0.05, -0.2, 0.9), iron())
    m.box((0.5, -0.056, 0.08), (0.82, -0.05, 0.2), dot('#2b2622'))


def raise_house(spec, lod=0):
    """The house that Low Water puts up in a day: 1 posts standing on their stones, two of them held by ropes; 2 beams and rafters, no
    roof; 3 done, thatched, a lamp in it and a table laid."""
    m, rnd, cols = begin(spec, lod)
    k, new, t = spec['state'], {a: P.flat('#b98f5c', name='newPlank0', bands=True) for a in 'XYZ'}, wood(OLD)
    w, d, h, f = 6.4, 4.6, 2.5, 0.35
    foot = P.stone(0.5, 0.2, hexcol='#857a68')
    xs, ys = (-w / 2, -w / 6, w / 6, w / 2), (-d / 2, d / 2)
    solid(m, cols, (-w / 2 - 0.3, -d / 2 - 0.3, -0.5), (w / 2 + 0.3, d / 2 + 0.3, f), foot, skip=('bottom',))
    solid(m, cols, (-0.75, -d / 2 - 0.75, -0.4), (0.75, -d / 2 - 0.3, 0.17), foot, skip=('bottom',))
    pts = [point('post', (w / 2, -d / 2, 1.4), (w / 2 + 0.2, -d / 2 - 1.5, 0), 180), point('door', (0, -d / 2, f), (0, -d / 2 - 1.3, 0), 180), point('inside', (0, 0, f), (0, 0, f), 0)]
    if k < 3:
        for x in xs:
            for y in ys:
                solid(m, cols, (x - 0.1, y - 0.1, f), (x + 0.1, y + 0.1, f + h), new['Z'], skip=('bottom',))
        for y in ys:
            if k == 2 or y > 0:
                m.box((-w / 2 - 0.35, y - 0.08, f + h - 0.02), (w / 2 + 0.35, y + 0.08, f + h + 0.18), new['X'])
        ridge = f + h + 0.18 + 1.75
        if k == 2:
            for x in xs:
                m.box((x - 0.075, -d / 2 - 0.3, f + h + 0.1), (x + 0.075, d / 2 + 0.3, f + h + 0.28), new['Y'])
                m.box((x - 0.07, -0.07, f + h + 0.28), (x + 0.07, 0.07, ridge - 0.1), new['Z'], skip=('bottom',))
            m.box((-w / 2 - 0.45, -0.08, ridge - 0.12), (w / 2 + 0.45, 0.08, ridge + 0.06), new['X'])
            n = (9, 7, 4)[lod]
            for i in range(n):
                x = -w / 2 - 0.3 + (w + 0.6) * i / (n - 1)
                for s in (-1, 1):
                    if (i, s) != (n - 2, -1):  # that one is still on somebody's shoulder
                        m.strut((x, s * (d / 2 + 0.65), f + h - 0.13), (x, s * 0.02, ridge + 0.03), 0.09, 0.09, new['Y'])
            for s in (-1, 1):
                for q in ((0.35, 0.7) if lod == 0 else ()):
                    y, z = s * (d / 2 + 0.65) * (1 - q), f + h - 0.13 + (ridge + 0.16 - f - h) * q + 0.07
                    m.box((-w / 2 - 0.4, y - 0.04, z - 0.02), (w / 2 + 0.4, y + 0.04, z + 0.03), new['X'])
        if lod < 2:
            if k == 1:  # the corner posts are held by ropes to stakes until the beam is on
                for x, sx in ((-w / 2, -1), (w / 2, 1)):
                    for e in ((x + sx * 2.0, -d / 2 - 1.6), (x + sx * 2.2, -d / 2 + 0.6)):
                        rope(m, [(x, -d / 2, f + h - 0.35), (e[0], e[1], 0.22)], 0.014)
                        rod(m, T(e[0], e[1]), (-sx * 0.05, 0, -0.2), (sx * 0.05, 0, 0.35), 0.03, t['Z'], n=5)
                m.box((-w / 2 - 0.35, -d / 2 - 1.2, 0.12), (w / 2 + 0.35, -d / 2 - 1.04, 0.32), new['X'])  # the beam, waiting on two blocks
                for x in (-2.0, 2.0):
                    m.box((x - 0.12, -d / 2 - 1.3, 0), (x + 0.12, -d / 2 - 0.94, 0.12), t['Y'], skip=('bottom',))
                P.ladder(m, (w / 2 - 0.2, d / 2 + 0.95, 0), (w / 2 - 0.2, d / 2 + 0.15, f + h + 0.1), 0.45, t, rungs=8)
            else:
                P.ladder(m, (-w / 2 + 0.6, -d / 2 - 1.1, 0), (-w / 2 + 0.6, -d / 2 - 0.15, f + h + 0.3), 0.45, t, rungs=8)
            for i in range(4):  # cut wood lying ready
                m.box((w / 2 + 0.9 + 0.14 * i, -1.6, 0.0), (w / 2 + 1.02 + 0.14 * i, 1.8, 0.11), new['Y'], skip=('bottom',))
            m.lathe([(0.45, 0), (0.3, 0.09), (0, 0.15)], P.flat('#d0b07c', name='shavings'), n=9, smooth=False, M=T(-w / 2 - 0.9, 1.2), hint=(0, 0, 1))
        return out(m, cols, f + h + 0.2 if k == 1 else ridge + 0.2, pts)
    M, ridge = cabin(m, cols, lod, (0, 0), f, 0, (w, d, h), P.flat('#d8cbb0', name='newPlaster'), new, thatch('#b39c5e'), door=(0.0, 1.15, 2.05), wins='FLR', kind='gable', reach=0.7, rise=1.75, lift=0.0, courses=4)
    if lod == 0:
        table(m, cols, T(1.5, 0.8, f), 1.2, 0.8, 0.74)
        for x in (0.7, 2.3):
            stool(m, T(x, 0.8, f))
        cot(m, cols, T(-2.45, 1.1, f), quilt='#7a4a3a')
        for i in range(4):  # a bowl from every neighbour, none of them alike
            bowl(m, T(1.1 + 0.27 * i, 0.72 + 0.16 * (i % 2), f + 0.74), 0.07 + 0.01 * (i % 2), P.flat((BLUE, '#d9d2c0', CLAY, '#6b4030')[i], name=('glazeA', 'boatWhite', 'kilnDaub', 'glazeWet3')[i]), n=8)
        m.lathe([(0, 0), (0.28, 0), (0.31, 0.45), (0.24, 0.45), (0.2, 0.34), (0, 0.34)], P.flat(CLAY, name='kilnDaub'), n=12, M=T(-1.0, 1.75, f))
    if lod < 2:  # the lamp under the ridge, and red paper over the door
        P.ball(m, (0.6, 0, f + h - 0.45), 0.17, G.lit(LIVE), n=9, rings=6, squash=(1, 1, 1.15))
        rod(m, T(0.6), (0, 0, f + h - 0.27), (0, 0, ridge - 0.4), 0.008, dot(ROPE), n=4)
        m.box((-0.62, -d / 2 - 0.09, f + 2.26), (0.62, -d / 2 - 0.07, f + 2.46), cloth('#a8322a'))
    pts.append(point('lamp', (0.6, 0, f + h - 0.45)))
    return out(m, cols, ridge, pts)


def land_thing(m, spec):
    """Small things of the lake's shore and the roads round it, by `thing`."""
    t, d, what = wood(MID), wood(OLD), spec['thing']
    if what == 'longTable':
        top = P.planked('#94785a', 0.22)
        for k in range(3):  # three boards of three households, not quite one height
            x, z = -2.5 + 2.5 * k, 0.74 + 0.012 * (k % 2)
            m.box((x - 1.24, -0.42, z - 0.05), (x + 1.24, 0.42, z), top)
            for sx in (-0.95, 0.95):
                for sy in (-1, 1):
                    m.strut((x + sx, sy * 0.4, 0), (x + sx, sy * 0.16, z - 0.05), 0.06, 0.06, d['Z'])
                m.box((x + sx - 0.03, -0.3, 0.3), (x + sx + 0.03, 0.3, 0.36), d['Y'])
            for s in (-1, 1):
                m.box((x - 1.2, s * 0.85 - 0.14, 0.41), (x + 1.2, s * 0.85 + 0.14, 0.45), t['X'])
                for sx in (-0.95, 0.95):
                    m.box((x + sx - 0.03, s * 0.85 - 0.11, 0), (x + sx + 0.03, s * 0.85 + 0.11, 0.41), d['Z'], skip=('bottom', 'top'))
        glaze = [P.flat(BLUE, name='glazeA'), P.flat('#d9cfb4', name='boatWhite'), P.flat(CLAY, name='kilnDaub')]
        for k in range(12):
            x, s = -3.3 + 0.6 * k, 1 if k % 2 else -1
            bowl(m, T(x, s * 0.27, 0.745), 0.075, glaze[k % 3], n=8)
        for x, r in ((-2.2, 0.2), (0.1, 0.24), (2.4, 0.2)):
            bowl(m, T(x, 0, 0.745), r, glaze[1], n=12, deep=0.4)
            P.ball(m, (x, 0, 0.79), r * 0.72, dot('#b98a4e'), n=8, rings=4, squash=(1, 1, 0.45))
        for x in (-1.0, 1.35):
            pot(m, T(x, 0.02, 0.745), 0.085, 0.24, glaze[2], n=9, neck=0.45)
    elif what == 'gooseCart':
        iro, cane = iron(), P.flat(CANE, name='caneX')
        for s in (-1, 1):
            P.wheel(m, Matrix.Translation((s * 0.68, 0.15, 0.5)) @ tilt(90, 'Y'), 0.5, t['X'], spokes=8, t=0.06, rim=0.07, hub=0.08, tyre=iro)
            m.strut((s * 0.42, 1.05, 0.72), (s * 0.42, -1.75, 0.92), 0.06, 0.07, d['Y'])
            m.box((s * 0.42 - 0.03, -0.85, 0), (s * 0.42 + 0.03, -0.79, 0.85), d['Z'], skip=('bottom',))
        rod(m, T(0, 0.15), (-0.72, 0, 0.5), (0.72, 0, 0.5), 0.035, d['X'], n=7)
        for s in (-1, 1):
            m.box((s * 0.42 - 0.04, 0.09, 0.5), (s * 0.42 + 0.04, 0.21, 0.77), d['Z'])
        m.box((-0.52, -0.75, 0.79), (0.52, 1.05, 0.85), P.planked('#94785a', 0.16))
        rod(m, T(), (-0.42, -1.7, 0.92), (0.42, -1.7, 0.92), 0.028, d['X'], n=6)
        for k, y in enumerate((-0.32, 0.6)):  # two wicker coops, one open and empty
            lo, hi = 0.87, 1.45
            for z in (lo, hi):
                for a, b in (((-0.45, y - 0.4), (0.45, y - 0.4)), ((-0.45, y + 0.4), (0.45, y + 0.4)), ((-0.45, y - 0.4), (-0.45, y + 0.4)), ((0.45, y - 0.4), (0.45, y + 0.4))):
                    rod(m, T(), (a[0], a[1], z), (b[0], b[1], z), 0.02, cane, n=5)
            for i in range(9):
                x = -0.45 + 0.9 * i / 8
                for yy in (y - 0.4, y + 0.4):
                    if not (k == 0 and yy < y and 2 < i < 6):
                        rod(m, T(), (x, yy, lo), (x, yy, hi), 0.011, cane, n=4)
                if 0 < i < 8:
                    for x_ in (-0.45, 0.45):
                        rod(m, T(), (x_, y - 0.4 + 0.1 * i, lo), (x_, y - 0.4 + 0.1 * i, hi), 0.011, cane, n=4)
                    rod(m, T(), (x, y - 0.4, hi), (x, y + 0.4, hi), 0.011, cane, n=4)
            m.box((-0.43, y - 0.38, 0.85), (0.43, y + 0.38, 0.9), P.flat('#c2ad78', name='hemp', bands=True), skip=('bottom',))
        P.sack(m, cloth('#c2b28a'), w=0.34, h=0.36, M=T(0, 0.55, 1.46))
        rod(m, T(0.5, 1.0), (0, 0, 0.8), (0.05, 0.15, 2.3), 0.016, cane, n=6)  # the drover's pole, a rag on it for the geese to follow
        two(m, [(0.548, 1.14, 2.25), (0.553, 1.55, 2.12), (0.545, 1.12, 1.95)], [(0, 1, 2)], cloth('#d8cdb2'))
    elif what in ('rainCup', 'rainCupFree'):
        grey, br = P.flat('#8d8a80', name='springStone'), kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5)

        def cup(M):
            m.lathe([(0, 0), (0.03, 0), (0.05, 0.03), (0.06, 0.09), (0.053, 0.09), (0.042, 0.03), (0, 0.014)], br, n=12, M=M)
            m.lathe([(0.0605, 0.078), (0.066, 0.084), (0.0605, 0.09)], br, n=12, M=M)

        def link(p, a, r=0.021):
            m.lathe([(r - 0.005, 0), (r, -0.005), (r + 0.005, 0), (r, 0.005)], iron(), n=8, loop=True, M=Matrix.Translation(p) @ kit.rot_z(a) @ tilt(90))
        if what == 'rainCup':
            m.taper((0, 0.12), -0.4, 1.05, (0.4, 0.34), (0.3, 0.26), grey, skip=('bottom',))
            m.lathe([(0.21, 1.05), (0.23, 1.1), (0.12, 1.2), (0, 1.22)], grey, n=8, smooth=False, M=T(0, 0.12))
            m.taper((0, -0.16), -0.4, 0.5, (0.42, 0.36), (0.38, 0.32), grey, skip=('bottom',))  # a ledge the cup stands on
            m.box((-0.03, -0.075, 0.84), (0.03, 0.03, 0.9), iron())
            p, q = Vector((0, -0.075, 0.86)), Vector((0.075, -0.17, 0.56))
            for k in range(14):
                u = k / 13
                link(tuple(p.lerp(q, u) - UP * (0.35 * u * (1 - u))), 90 * (k % 2) + 20)
            cup(T(0.02, -0.18, 0.5))
        else:
            cup(T())
            for k in range(3):
                link((0.075 + 0.028 * k, -0.02, 0.026 if k else 0.05), 90 * (k % 2))
    elif what == 'crossingLantern':
        m.taper((0, 0), -0.4, 0.3, (0.6, 0.6), (0.46, 0.46), P.stone(0.4, 0.2, hexcol='#7b8078'), skip=('bottom',))
        m.box((-0.07, -0.07, 0.3), (0.07, 0.07, 2.35), d['Z'], skip=('bottom',))
        m.box((-0.24, -0.24, 2.35), (0.24, 0.24, 2.4), d['X'])
        glow = G.lit(LIVE) if spec['lit'] else P.flat('#cfc7b2', name='lakePlaster')
        m.box((-0.17, -0.17, 2.4), (0.17, 0.17, 2.86), glow, skip=('bottom', 'top'))
        for sx in (-1, 1):
            for sy in (-1, 1):
                m.box((sx * 0.185 - 0.02, sy * 0.185 - 0.02, 2.4), (sx * 0.185 + 0.02, sy * 0.185 + 0.02, 2.88), d['Z'], skip=('bottom',))
            m.box((sx * 0.185 - 0.012, -0.165, 2.6), (sx * 0.185 + 0.012, 0.165, 2.625), d['Y'])
            m.box((-0.165, sx * 0.185 - 0.012, 2.6), (0.165, sx * 0.185 + 0.012, 2.625), d['X'])
        far_roof(m, T(), (0.42, 0.42), (0.05, 0.05), 2.86, 3.14, tiles('#45484a')['tile'])
        P.ball(m, (0, 0, 3.16), 0.06, d['Z'], n=7, rings=4)


# -- Red Dust: the rope ferries -------------------------------------------------------------------------------------

def rope_ferry(spec, lod=0):
    """A flat ferry hauled along a rope: ramps at both ends (it runs along x), rails, two posts with wheels the rope runs over on its
    upstream side (y+). The east bank's is painted, with an awning and a bell; the west bank's is patched with whatever there was."""
    m, rnd, cols = begin(spec, lod)
    rich = spec['side'] == 'east'
    d, t = wood('#5a3a2c' if rich else '#6e5a42'), wood('#8f6a42' if rich else '#8a7658')
    side, fresh = P.flat('#8f3a2e' if rich else '#7c6a52', name='ferry' + ('East' if rich else 'West'), bands=True), P.flat('#b98f5c', name='newPlank0', bands=True)
    hx, hy, z = 4.2, 1.9, 0.42
    for s in (-1, 1):  # hull sides, turned up at the ends
        prof = [(-hx - 0.7, z), (-hx, -0.28), (hx, -0.28), (hx + 0.7, z)]
        m.add([(x, s * hy, q) for x, q in prof], [(0, 1, 2, 3)], side, smooth=False, hint=(0, s, 0))
        a, b = sorted((s * hy, s * (hy + 0.07)))
        m.box((-hx - 0.72, a, z - 0.1), (hx + 0.72, b, z + 0.05), d['X'])
        m.add([(s * (hx + 0.7), -hy, z), (s * (hx + 0.7), hy, z), (s * hx, hy, -0.28), (s * hx, -hy, -0.28)], [(0, 1, 2, 3)], side, smooth=False, hint=(s, 0, -0.5))
    m.add([(-hx, -hy, -0.28), (hx, -hy, -0.28), (hx, hy, -0.28), (-hx, hy, -0.28)], [(0, 1, 2, 3)], side, smooth=False, hint=(0, 0, -1))
    n = (17, 9, 1)[lod]
    for k in range(n):  # the deck's planks across, some new
        x0, x1 = -hx - 0.7 + (2 * hx + 1.4) * k / n, -hx - 0.7 + (2 * hx + 1.4) * (k + 1) / n
        mat = t['Y'] if rich or rnd.random() < 0.65 else fresh
        m.box((x0 + 0.012, -hy, z - 0.06), (x1 - 0.012, hy, z + (0 if rich else rnd.uniform(-0.006, 0.012))), mat, skip=('bottom',))
    cols.append(((-hx - 0.7, -hy, -0.28), (hx + 0.7, hy, z)))
    for s in (-1, 1):  # ramps let down on the landing
        M = Matrix.Translation((s * (hx + 0.72), 0, z - 0.02)) @ kit.rot_z(0 if s > 0 else 180) @ tilt(7, 'Y')
        m.box((0.0, -1.35, -0.06), (1.35, 1.35, 0.0), t['X'], M=M)
        for y in (-1.1, 0, 1.1):
            m.box((0.03, y - 0.06, -0.12), (1.3, y + 0.06, -0.06), d['X'], M=M)
        a, b = sorted((s * (hx + 0.7), s * (hx + 2.05)))
        cols.append(((a, -1.35, z - 0.35), (b, 1.35, z - 0.02), 'rampx' if s < 0 else 'rampx-'))
        if lod == 0:
            for y in (-1.3, 1.3):
                rope(m, [tuple(M @ Vector((1.25, y, 0.02))), (s * (hx - 0.1), y * 1.4, z + 0.93)], 0.016)
    for s in (-1, 1):  # rails
        for x in (-hx + 0.1, -hx / 3, hx / 3, hx - 0.1):
            m.box((x - 0.05, s * (hy - 0.08) - 0.05, z), (x + 0.05, s * (hy - 0.08) + 0.05, z + 0.98), d['Z'], skip=('bottom',))
        for q in (0.5, 0.95):
            m.box((-hx, s * (hy - 0.08) - 0.035, z + q - 0.04), (hx, s * (hy - 0.08) + 0.035, z + q + 0.04), (t if rich or q > 0.6 else d)['X'])
        a, b = sorted((s * hy, s * (hy - 0.16)))
        cols.append(((-hx, a, z), (hx, b, z + 1.0)))
    wheel_at = []
    for x in (-2.6, 2.6):  # posts with the wheels the rope runs on, at 2.35 over the water
        m.box((x - 0.08, hy - 0.02, z - 0.3), (x + 0.08, hy + 0.14, 2.62), d['Z'])
        rod(m, T(x, hy + 0.14, 2.24), (0, 0, 0), (0, 0.26, 0), 0.03, iron(), n=6)
        m.lathe([(0.03, -0.05), (0.13, -0.05), (0.09, 0.0), (0.13, 0.05), (0.03, 0.05)], t['X'], n=(12, 8, 5)[lod], M=Matrix.Translation((x, hy + 0.27, 2.24)) @ tilt(90), smooth=False)
        wheel_at.append((x, hy + 0.27, 2.35))
    if rich:
        red, pale_ = cloth('#9c3027'), cloth('#d8cdb2')
        for x in (-1.5, 1.5):
            for y in (-hy + 0.22, hy - 0.22):
                m.box((x - 0.045, y - 0.045, z), (x + 0.045, y + 0.045, z + 2.05), d['Z'], skip=('bottom',))
            m.box((x - 0.04, -hy + 0.02, z + 1.94), (x + 0.04, hy - 0.02, z + 2.02), d['Y'])
            m.box((x - 0.04, -0.04, z + 2.02), (x + 0.04, 0.04, z + 2.48), d['Z'])
        k = 6 if lod == 0 else 2
        for i in range(k):  # the awning, striped
            a, b = -1.75 + 3.5 * i / k, -1.75 + 3.5 * (i + 1) / k
            v = [(a, -hy, z + 2.02), (b, -hy, z + 2.02), (b, 0, z + 2.5), (a, 0, z + 2.5), (b, hy, z + 2.02), (a, hy, z + 2.02)]
            two(m, v[:4], [(0, 1, 2, 3)], red if i % 2 else pale_)
            two(m, [v[3], v[2], v[4], v[5]], [(0, 1, 2, 3)], red if i % 2 else pale_)
            for y in (-hy, hy):
                two(m, [(a, y, z + 2.02), (b, y, z + 2.02), ((a + b) / 2, y, z + 1.78)], [(0, 1, 2)], red if i % 2 else pale_)
        if lod == 0:
            m.box((hx - 0.4, -hy + 0.04, z + 0.9), (hx - 0.3, -hy + 0.12, z + 1.75), d['Z'])
            m.box((hx - 0.38, -hy + 0.06, z + 1.7), (hx - 0.32, -hy + 0.4, z + 1.76), d['Y'])
            L._bell(m, (hx - 0.35, -hy + 0.34, z + 1.32), 0.1)
    elif lod == 0:
        m.box((-1.0, -hy - 0.032, -0.02), (0.2, -hy, 0.3), fresh)
        m.box((1.7, -hy - 0.032, 0.02), (2.5, -hy, 0.3), P.flat('#8a7a62', name='newPlank2', bands=True))
        P.sack(m, cloth('#c2b28a'), w=0.45, h=0.5, M=T(-2.9, -1.3, z))
        P.crate(m, (-2.4, -1.65, z), (-1.75, -1.05, z + 0.55), P.planked('#94785a', 0.16), d['X'])
        pot(m, T(-1.4, -1.35, z), 0.2, 0.5, P.flat(CLAY, name='kilnDaub'), n=10)
    if lod == 0:
        m.lathe([(0.22, 0), (0.27, 0.04), (0.22, 0.08), (0.17, 0.04)], dot(ROPE), n=12, loop=True, M=T(3.4, -1.2, z))
    pts = [point('ropeW', wheel_at[0]), point('ropeE', wheel_at[1]), point('haul', (0, hy + 0.1, 1.7), (0, hy - 0.6, z), 180), point('deck', (0, 0, z), (0, 0, z), 90)]
    return out(m, cols, 3.0, pts)


def ferry_post(spec, lod=0):
    """Where the ferry's rope comes ashore: two leaning legs and a crosspiece, stones heaped on its foot, a drum to wind the slack on.
    The rope leaves towards +x, 1.75 over the ground: the frame stands on a bank 0.6 over the water."""
    m, rnd, cols = begin(spec, lod)
    d, t, S = wood('#5a4634'), wood(MID), P.stone(0.6, 0.28, hexcol='#94684a')
    solid(m, cols, (-1.5, -1.1, -0.9), (0.5, 1.1, 0.35), S, skip=('bottom',))
    for s in (-1, 1):
        m.strut((-0.1, s * 0.75, 0.3), (0, s * 0.2, 2.6), 0.18, 0.18, d['Z'])
        m.strut((-1.25, s * 0.6, 0.3), (-0.05, s * 0.22, 2.2), 0.13, 0.13, d['Z'])
        m.box((-1.07, s * 0.46 - 0.05, 0.35), (-0.93, s * 0.46 + 0.05, 1.12), d['Z'], skip=('bottom',))
    m.box((-0.12, -0.5, 2.3), (0.12, 0.5, 2.5), d['Y'])
    cols.append(((-1.2, -0.75, 0.3), (0.15, 0.75, 2.5)))
    m.lathe([(0.03, -0.08), (0.17, -0.08), (0.12, 0), (0.17, 0.08), (0.03, 0.08)], t['X'], n=(12, 8, 5)[lod], M=Matrix.Translation((0.0, 0, 1.63)) @ tilt(90), smooth=False)
    rod(m, T(), (0, -0.45, 1.63), (0, 0.45, 1.63), 0.04, iron(), n=6)
    rod(m, T(), (-1.0, -0.76, 0.95), (-1.0, 0.7, 0.95), 0.05, d['Y'], n=7)
    drum(m, Matrix.Translation((-1.0, 0, 0.95)) @ tilt(90), 0.17, -0.36, 0.36, dot(ROPE), n=(12, 8, 5)[lod])
    for k in range(4 if lod < 2 else 0):
        a = k * math.pi / 2 + 0.3
        rod(m, T(-1.0, -0.72, 0.95), (0, 0, 0), (0.5 * math.cos(a), 0, 0.5 * math.sin(a)), 0.024, t['Z'], n=5)
    rope(m, [(-1.0, 0, 1.12), (0.0, 0, 1.77), (0.5, 0, 1.75)], 0.034, n=(6, 5, 4)[lod])
    if lod < 2:
        for x, y, q in ((-1.3, 0.85, 0.24), (-0.6, -0.95, 0.24), (0.25, 0.9, 0.22), (-1.4, -0.75, 0.2)):
            boulder(m, rnd, (x, y, 0.45), (q, q, q * 0.75), rock('#94684a'), n=7, foot=False)
    return out(m, cols, 2.7, [point('rope', (0.5, 0, 1.75)), point('crank', (-1.0, -0.72, 0.95), (-1.0, -1.7, 0), 180)])


def dust_thing(m, spec):
    """Things of Red Dust, by `thing`."""
    what, d, t = spec['thing'], wood(OLD), wood(MID)
    if what == 'ferryRope':  # ten metres of it along x, straight, so that lengths join
        m.tube([((-5 + 10 * k / 8, 0.0, 0.0), 0.034) for k in range(9)], dot(ROPE), n=6)
        for k in range(24):  # the lay of its strands
            x = -4.9 + 0.42 * k
            m.tube([((x + 0.04 * j, 0.035 * math.cos(a), 0.035 * math.sin(a)), 0.008) for j, a in enumerate((0.2, 1.4, 2.6, 3.8))], dot('#8f7a52'), n=3)
    elif what == 'tugRope':  # lying on the ground, a red rag at the middle
        pts = [(-8 + 16 * k / 24, 0.12 * math.sin(k * 0.9), 0.045) for k in range(25)]
        rope(m, pts, 0.045, n=7)
        for s in (-1, 1):
            m.lathe([(0.34, 0), (0.385, 0.045), (0.34, 0.09), (0.295, 0.045)], dot(ROPE), n=14, loop=True, M=T(s * 8.34, 0.05 * s))
        m.lathe([(0.05, -0.12), (0.062, 0), (0.05, 0.12)], cloth('#a8322a'), n=8, M=Matrix.Translation(pts[12]) @ tilt(90, 'Y'))
        two(m, [(0.0, -0.05, 0.08), (0.1, -0.5, 0.012), (-0.12, -0.42, 0.012)], [(0, 1, 2)], cloth('#a8322a'))
    elif what == 'organPlug':  # clay rammed into a pipe's mouth, one metre across: scale it to the mouth
        clay = P.flat('#9a5a40', name='plugClay')
        m.lathe([(0, -0.3), (0.5, -0.3), (0.49, 0.0), (0.38, 0.08), (0, 0.12)], clay, n=10, M=Matrix.Translation((0, 0, 0.5)) @ tilt(90), smooth=False)
        for k in range(5):  # the hands that pressed it
            a = k * 1.25 + 0.4
            P.ball(m, (0.24 * math.cos(a), -0.09, 0.5 + 0.24 * math.sin(a)), 0.08, clay, n=7, rings=4, squash=(1, 0.5, 1))
    elif what == 'raceRail':  # three metres of rail beside the track; posts at -1.5 and 0, the next length brings the next post
        for x in (-1.5, 0.0):
            m.box((x - 0.06, -0.06, -0.4), (x + 0.06, 0.06, 1.08), d['Z'], skip=('bottom',))
            m.lathe([(0.05, -0.03), (0.075, 0), (0.05, 0.03)], dot(ROPE), n=7, M=Matrix.Translation((x, -0.085, 0.985)) @ tilt(90, 'Y'))
        for z in (0.55, 0.98):
            rod(m, T(), (-1.62, -0.085, z), (1.5, -0.085, z + 0.01), 0.045, t['X'], n=6)
    elif what == 'turnPost':
        m.taper((0, 0), -0.4, 0.55, (0.9, 0.9), (0.62, 0.62), P.stone(0.4, 0.2, hexcol='#94684a'), skip=('bottom',))
        rod(m, T(), (0, 0, 0.5), (0, 0, 4.2), 0.09, d['Z'], n=8)
        for k in range(5):
            m.lathe([(0.093, 0.7 + 0.7 * k), (0.093, 1.05 + 0.7 * k)], P.flat(('#a8322a', '#d9cfb4')[k % 2], name=('turnRed', 'boatWhite')[k % 2]), n=8)
        P.wheel(m, Matrix.Translation((0, 0, 4.25)) @ tilt(90), 0.55, t['X'], spokes=6, t=0.06, rim=0.07, hub=0.09)
        for k in range(8):
            a = k * math.pi / 4
            x, y = 0.53 * math.cos(a), 0.53 * math.sin(a)
            two(m, [(x - 0.06, y, 4.24), (x + 0.06, y, 4.24), (x + 0.05, y + 0.03, 3.6 - 0.1 * (k % 2)), (x - 0.05, y + 0.03, 3.6 - 0.1 * (k % 2))], [(0, 1, 2, 3)], cloth(('#a8322a', '#d9a53a')[k % 2]))
    elif what == 'beastHoop':  # on a beast track: a striped ring between two short posts, wide enough for a big beast to go through
        R, r, mid, n = 1.18, 0.07, 1.55, 24
        at = lambda k, q, u: ((R + q * math.cos(u)) * math.cos(2 * math.pi * k / n), q * math.sin(u), mid + (R + q * math.cos(u)) * math.sin(2 * math.pi * k / n))
        for k in range(n):
            ring = [at(k + e, r, j * math.pi / 3) for e in (0, 1) for j in range(6)]
            o = Vector(at(k + 0.5, 0, 0))
            m.add(ring, [(j, (j + 1) % 6, 6 + (j + 1) % 6, 6 + j) for j in range(6)], P.flat(('#a8322a', '#d9cfb4')[k // 2 % 2], name=('turnRed', 'boatWhite')[k // 2 % 2]), smooth=False, hint=lambda c, o=o: Vector(c) - o)
        for s in (-1, 1):
            m.taper((s * 1.45, 0), -0.4, 0.3, (0.6, 0.6), (0.42, 0.42), P.stone(0.4, 0.2, hexcol='#94684a'), skip=('bottom',))
            rod(m, T(), (s * 1.45, 0, 0.25), (s * 1.45, 0, 2.0), 0.08, d['Z'], n=8)
            for z in (1.2, 1.9):  # two pegs hold the ring
                x = math.sqrt(R * R - (z - mid) ** 2)
                rod(m, T(), (s * (x - 0.05), 0, z), (s * 1.56, 0, z), 0.045, t['X'], n=6)
            two(m, [(s * 1.45, -0.09, 1.98), (s * 1.45, 0.09, 1.98), (s * 1.75, 0.05, 1.5), (s * 1.72, -0.05, 1.45)], [(0, 1, 2, 3)], cloth(('#a8322a', '#d9a53a')[s > 0]))
    elif what == 'aqueductWater':
        m.box((-6.0, -0.645, -0.05), (6.0, 0.645, 0.0), water(), skip=('bottom', 'left', 'right'))


# -- the Red Organ ------------------------------------------------------------------------------------------------------

def wind_organ(spec, lod=0):
    """A red cliff that the wind has cut into forty pipes, ninety metres of them, tall and short as they came: every one hollow, with its
    mouth near the foot and its top open to the sky. One can sit inside the largest. An old tune is scratched beside it."""
    m, rnd, cols = begin(spec, lod)
    tones = [P.flat(c, name='organ%d' % k, bands=True) for k, c in enumerate(('#a85a3e', '#9a4f38', '#b76a48'))]
    dark, rim = P.flat('#4a2a22', name='organDeep'), P.flat('#c98360', name='organRim')
    n, N, pts, x, order = (12, 8, 6)[lod], 40, [], 0.0, []
    line = lambda q: 5.5 * math.cos(q / 30) - 5.5 + 1.2 * math.sin(q / 7)   # how the cliff's face runs, seen from above
    for k in range(N):
        r = 2.35 if k == 22 else rnd.uniform(0.72, 1.42)
        order.append((k, x + r * 0.93, r))
        x += 2 * r * 0.93
    scale = 89.0 / x
    for k, x, r in order:
        big, r = k == 22, r * scale
        x = x * scale - 44.5
        env = 1 - 0.45 * (abs(x) / 45) ** 2
        H = 25.5 if big else max(6.5, env * (rnd.uniform(11, 21) if k % 3 else rnd.uniform(18, 24)) * (0.75 + 0.25 * r))
        y = line(x) + rnd.uniform(-0.5, 0.35) - (0.9 if big else 0)
        mz0 = 0.12 if big else rnd.uniform(0.75, 1.15)
        mz1 = 2.6 if big else mz0 + r * rnd.uniform(0.85, 1.25)
        wide = big and n == 12                                      # the mouth takes one facet of the front, or two of the largest
        ph = -math.pi / 2 if wide else -math.pi / 2 - math.pi / n
        lo, skip = (-1, {0, n - 1}) if wide else (0, {0})
        mat = tones[k % 3]
        zs = [-1.2, mz0, mz1] + [mz1 + (H - mz1) * u for u in ((0.3, 0.62, 0.86, 1.0) if lod == 0 else (0.55, 1.0) if lod == 1 else (1.0,))]
        wob = [1.1 - 0.2 * max(0, z) / H + rnd.uniform(-0.055, 0.075) + (0.16 * (1 - z / 3) if z < 3 else 0) for z in zs]
        lean, low, last = rnd.uniform(-0.03, 0.03), rnd.uniform(-0.8, 0.8), len(zs) - 1

        def at(q, j, i, wall_=False):
            a, z = ph + 2 * math.pi * i / n, zs[j]
            q *= wob[j] if wall_ else 1
            return (x + lean * z + q * math.cos(a), y + q * 0.96 * math.sin(a), z + (low * math.cos(2 * math.pi * i / n) if j == last else 0))
        for part, q in ((True, r), (False, r * 0.74)):
            v = [at(q, j, i, part) for j in range(last + 1) for i in range(n)]
            f, fr = [], []
            for j in range(last):
                if not part and j == 0:
                    continue
                for i in range(n):
                    if j == 1 and i in skip:
                        continue
                    (fr if part and (i * 5 + j * 3 + k) % 7 == 0 else f).append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
            hint = lambda c, s=1 if part else -1, x=x, y=y: Vector((c.x - x, c.y - y, 0)) * s
            m.add(v, f, mat if part else dark, smooth=False, hint=hint)
            if fr:
                m.add(v, fr, tones[(k + 1) % 3], smooth=False, hint=hint)
        m.add([at(r, last, i, True) for i in range(n)] + [at(r * 0.74, last, i) for i in range(n)], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], rim, smooth=False, hint=(0, 0, 1))
        for j, up in ((1, 1), (2, -1)):  # the mouth's sill and head, its cheeks, a floor
            for i in range(lo, 1):
                m.add([at(r, j, i, True), at(r, j, i + 1, True), at(r * 0.74, j, i + 1), at(r * 0.74, j, i)], [(0, 1, 2, 3)], rim, smooth=False, hint=(0, 0, up))
        for i in (lo, 1):
            q = [at(r, 1, i, True), at(r, 2, i, True), at(r * 0.74, 2, i), at(r * 0.74, 1, i)]
            m.add(q, [(0, 1, 2, 3)], rim, smooth=False, hint=(x - q[0][0], 0, 0))
        m.add([at(r * 0.74, 1, i) for i in range(n)], [tuple(range(n))], tones[0] if big else dark, smooth=False, hint=(0, 0, 1))
        front, zc = y - r * 0.96, (mz0 + mz1) / 2
        pts.append(point('largest' if big else f'pipe{k + 1:02d}', (x, front, zc), (x, front - 1.3, 0), 180, across=round(2 * r * math.sin(math.pi / n) * (1.93 if wide else 1), 2), tall=round(mz1 - mz0, 2)))
        if big:
            pts += [point('seat', (x, y + 0.5, mz0), (x, y + 0.4, mz0), 0), point('tune', (x + 3.7, front - 0.4, 1.2), (x + 3.7, front - 1.6, 0), 180)]
            for s in (-1, 1):
                a, b = sorted((x + s * r, x + s * 1.15))
                cols.append(((a, y - r, -1.2), (b, y + r, 9)))
            cols += [((x - r, y + r * 0.74, -1.2), (x + r, y + r + 1, 9)), ((x - 1.7, y - r, -1.2), (x + 1.7, y + r, mz0))]
        else:
            cols.append(((x - r * 0.95, y - r * 0.9, -1.2), (x + r * 0.95, y + r, min(H, 9))))
    # the mass behind them: rock in bands, lower than the pipes, falling away to the plain
    bn, rows = (30, 16, 8)[lod], []
    for j, (back, top) in enumerate(((0.35, 0.74), (3.2, 0.82), (8.0, 0.6), (13.0, 0.26), (18.0, -0.05))):
        row = []
        for i in range(bn + 1):
            q = -46.5 + 93 * i / bn
            e = 1 - 0.55 * (abs(q) / 46.5) ** 2.4
            row.append((q * (1 - 0.02 * j), line(q) + back + rnd.uniform(-0.4, 0.4), 22 * top * e + (rnd.uniform(-2.2, 1.6) if j < 2 else rnd.uniform(-0.9, 0.9) if j < 4 else 0) - (1.2 if i in (0, bn) or j == 4 else 0)))
        rows.append(row)
    v = [p for r_ in rows for p in r_]
    f = [(j * (bn + 1) + i, j * (bn + 1) + i + 1, (j + 1) * (bn + 1) + i + 1, (j + 1) * (bn + 1) + i) for j in range(4) for i in range(bn)]
    m.add(v, [q for k, q in enumerate(f) if k % 3], tones[1], smooth=False, hint=(0, 0.25, 1))
    m.add(v, [q for k, q in enumerate(f) if not k % 3], tones[2], smooth=False, hint=(0, 0.25, 1))
    m.add([(p[0], p[1], -1.2) for p in rows[0]] + rows[0], [(i, i + 1, bn + 2 + i, bn + 1 + i) for i in range(bn)], dark, smooth=False, hint=(0, -1, 0))
    for i, s in ((0, -1), (bn, 1)):
        e = [r_[i] for r_ in rows]
        m.add([(e[0][0], e[0][1], -1.2)] + e + [(e[-1][0], e[-1][1], -1.3)], [tuple(range(7))], tones[1], smooth=False, hint=(s, 0, 0))
    for i in range(6):
        a, b = -46 + 92 * i / 6, -46 + 92 * (i + 1) / 6
        cols.append(((a, min(line(a), line(b)) + 1.4, -1.2), (b, max(line(a), line(b)) + 12, 7)))
    if lod < 2:  # what has fallen, along the foot
        c = 16 if lod == 0 else 7
        for k in range(c):
            q, s = -42 + 84 * (k + rnd.random() * 0.6) / c, rnd.uniform(0.35, 1.0)
            boulder(m, rnd, (q, line(q) - rnd.uniform(2.9, 4.6), 0.05), (s, s * 0.8, s * 0.7), tones[k % 3], n=7)
    if lod == 0:  # the tune: seven strokes and a line, cut into a flat stone standing by the largest pipe
        q = [p for p in pts if p['name'] == 'tune'][0]['at']
        m.box((q[0] - 0.95, q[1], -0.6), (q[0] + 0.95, q[1] + 0.35, 2.0), rim, skip=('bottom',))
        for k, z in enumerate((0.8, 1.25, 1.0, 1.5, 1.25, 1.0, 0.8)):
            m.box((q[0] - 0.62 + 0.2 * k, q[1] - 0.012, z), (q[0] - 0.54 + 0.2 * k, q[1] + 0.05, z + 0.22), dark)
        m.box((q[0] - 0.75, q[1] - 0.012, 0.56), (q[0] + 0.75, q[1] + 0.05, 0.6), dark)
    return out(m, cols, 27.0, pts)


# -- the Dry Aqueduct -----------------------------------------------------------------------------------------------------
# Lengths of twelve metres along x that join end to end. The channel's floor is at 5.4 on arches, at 1.0 where sand has buried it.

def _channel(m, cols, x0, x1, z, stone, cap):
    m.box((x0, -1.05, z - 0.4), (x1, 1.05, z), stone)
    for s in (-1, 1):
        a, b = sorted((s * 0.65, s * 1.05))
        m.box((x0, a, z), (x1, b, z + 0.75), stone, skip=('bottom',))
        cols.append(((x0, a, z), (x1, b, z + 0.9)))
        a, b = sorted((s * 0.58, s * 1.16))
        m.box((x0, a, z + 0.75), (x1, b, z + 0.9), cap)
    cols.append(((x0, -1.05, z - 0.4), (x1, 1.05, z)))


def aqueduct(spec, lod=0):
    """The dry channel: `arches` two spans of it high over the plain, `low` half buried in sand, `break` with six metres of it fallen,
    `mended` with those six in new stone and clay."""
    m, rnd, cols = begin(spec, lod)
    how, side = spec['how'], ('bottom', 'left', 'right', 'front', 'back')
    stone, cap, new = P.stone(0.8, 0.4, hexcol='#a58466'), P.flat('#8f7256', name='channelCap', bands=True), P.stone(0.6, 0.3, hexcol='#c4a584')
    sand, silt, clay = P.flat('#c79a6e', name='dustSand', bands=True), P.flat('#9a7458', name='channelSilt', bands=True), P.flat('#9a5a40', name='plugClay')
    pts = []
    if how == 'arches':
        z, hw, k, r, sp = 5.4, 0.95, (10, 6, 4)[lod], 2.1, 2.55
        for c in (-3.0, 3.0):  # one span each: pier halves, an arch between them, the wall over it
            for s in (-1, 1):
                a, b = sorted((c + s * r, c + s * 3.0))
                m.box((a, -hw, -1.0), (b, hw, sp), stone, skip=('bottom', 'top'))
                cols.append(((a, -hw, -1.0), (b, hw, z)))
                a, b = sorted((c + s * (r - 0.1), c + s * 3.0))
                m.box((a, -hw - 0.1, sp - 0.22), (b, hw + 0.1, sp), cap)
            arc = [(c + r * math.cos(math.pi * i / k), sp + r * math.sin(math.pi * i / k)) for i in range(k + 1)]
            for s in (-1, 1):
                for (xa, za), (xb, zb) in zip(arc, arc[1:]):
                    m.add([(xa, s * hw, za), (xb, s * hw, zb), (xb, s * hw, z - 0.4), (xa, s * hw, z - 0.4)], [(0, 1, 2, 3)], stone, smooth=False, hint=(0, s, 0))
                for e in (-1, 1):
                    a, b = sorted((c + e * r, c + e * 3.0))
                    m.add([(a, s * hw, sp), (b, s * hw, sp), (b, s * hw, z - 0.4), (a, s * hw, z - 0.4)], [(0, 1, 2, 3)], stone, smooth=False, hint=(0, s, 0))
                if lod == 0:  # the arch's own stones, standing a little proud
                    q = lambda p, u: (c + (p[0] - c) * u, s * (hw + 0.05), sp + (p[1] - sp) * u)
                    for p0, p1 in zip(arc, arc[1:]):
                        i0, i1, o0, o1 = q(p0, 1.0), q(p1, 1.0), q(p0, 1.17), q(p1, 1.17)
                        m.add([i0, i1, o1, o0], [(0, 1, 2, 3)], cap, smooth=False, hint=(0, s, 0))
                        for e0, e1, up in ((o0, o1, 1), (i0, i1, -1)):
                            m.add([e0, e1, (e1[0], s * hw, e1[2]), (e0[0], s * hw, e0[2])], [(0, 1, 2, 3)], cap, smooth=False, hint=(up * ((p0[0] + p1[0]) / 2 - c), 0, up))
            for (xa, za), (xb, zb) in zip(arc, arc[1:]):
                m.add([(xa, -hw, za), (xb, -hw, zb), (xb, hw, zb), (xa, hw, za)], [(0, 1, 2, 3)], cap, smooth=False, hint=(c - (xa + xb) / 2, 0, sp - (za + zb) / 2 - 0.01))
        for s in (-1, 1):
            m.add([(s * 6, -hw, sp), (s * 6, hw, sp), (s * 6, hw, z - 0.4), (s * 6, -hw, z - 0.4)], [(0, 1, 2, 3)], stone, smooth=False, hint=(s, 0, 0))
        cols.append(((-6, -hw, 4.65), (6, hw, 5.0)))
        _channel(m, cols, -6, 6, z, stone, cap)
        m.box((-6, -0.65, z), (6, 0.65, z + 0.07), silt, skip=side)
        top = z + 0.9
    else:
        z = 1.0
        spans = [(-6, 6, 0)] if how == 'low' else [(-6, -3.0, 0), (3.0, 6, 0)] + ([(-3.0, 3.0, 1)] if how == 'mended' else [])
        for a, b, fresh in spans:
            m.box((a, -1.0, -1.0), (b, 1.0, z - 0.4), new if fresh else stone, skip=('bottom', 'top'))
            cols.append(((a, -1.0, -1.0), (b, 1.0, z)))
            _channel(m, cols, a, b, z, new if fresh else stone, P.flat('#b99a78', name='channelCapNew', bands=True) if fresh else cap)
            m.box((a, -0.65, z), (b, 0.65, z + (0.03 if fresh else 0.07)), clay if fresh else silt, skip=side)
        if how == 'break':
            for s in (-1, 1):  # torn ends, stepped
                for k in range(3):
                    a, b = sorted((s * 3.0, s * (3.0 - 0.33 * (k + 1))))
                    solid(m, cols, (a, -0.97 + 0.12 * k, -1.0), (b, 0.9 - 0.2 * k, 0.55 - 0.32 * k), stone, skip=('bottom',))
            if lod < 2:
                for k in range(11):  # blocks that fell, good enough to use again
                    s = rnd.choice((-1, 1))
                    M = T(rnd.uniform(-2.4, 2.4), s * rnd.uniform(0.2, 2.6), rnd.uniform(0.02, 0.14), rnd.uniform(0, 180)) @ tilt(rnd.uniform(-20, 20))
                    m.box((-0.4, -0.22, -0.2), (0.4, 0.22, 0.2), cap if k % 3 else stone, M=M)
            pts.append(point('mend', (0, 0, 0.6), (0, -2.2, 0), 180))
        elif how == 'mended' and lod == 0:  # clay squeezed out of the joints
            for s in (-1, 1):
                for q in (-1, 1):
                    a, b = sorted((q * 0.63, q * 1.07))
                    m.box((s * 3.0 - 0.05, a, z - 0.42), (s * 3.0 + 0.05, b, z + 0.74), clay)
        n = (12, 6, 3)[lod]
        for s in (-1, 1):  # sand drifted against it
            hi, lo = [], []
            for i in range(n + 1):
                x = -6 + 12 * i / n
                e = 0 if i in (0, n) else 0.25 if how == 'break' and abs(x) < 3.4 else 1
                hi.append((x, s * 0.99, 0.1 + 0.45 * (0.5 + 0.5 * math.sin(x * 1.1 + s)) * e))
                lo.append((x, s * (2.6 + 0.5 * math.sin(x * 1.7)), -0.12))
            m.add(hi + lo, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], sand, smooth=False, hint=(0, 0, 1))
        top = z + 0.9
    pts.append(point('channel', (0, 0, (5.4 if how == 'arches' else 1.0) + 0.3)))
    return out(m, cols, top, pts)


# -- Dustwheel Circle -------------------------------------------------------------------------------------------------------

def race_stand(spec, lod=0):
    """Ten metres of benches in five steps under striped cloth, stairs up the middle."""
    m, rnd, cols = begin(spec, lod)
    d, t, red, pale_ = wood(OLD), wood(MID), cloth('#a8502e'), cloth('#d8c39a')
    w, rows, run, rise, y0 = 5.0, 5, 0.85, 0.42, -2.1
    for k in range(rows):
        z, y = 0.45 + rise * k, y0 + run * k
        for a, b in ((-w, -0.6), (0.6, w)):
            m.box((a, y, z - 0.07), (b, y + run * 0.98, z), t['X'])                # the footboard, and the bench on it
            m.box((a, y + run * 0.55, z + 0.36), (b, y + run * 0.9, z + 0.42), P.planked('#94785a', 0.16))
            if lod == 0:
                for i in range(4):
                    x = a + 0.3 + (b - a - 0.6) * i / 3
                    m.box((x - 0.04, y + run * 0.6, z), (x + 0.04, y + run * 0.85, z + 0.36), d['Z'], skip=('bottom', 'top'))
        m.box((-0.6, y, z - 0.07), (0.6, y + run * 0.98, z), t['X'])
        if lod < 2 and k < rows - 1:
            m.box((-0.58, y + run * 0.5, z), (0.58, y + run * 0.98, z + rise / 2), t['X'], skip=('bottom',))
        cols.append(((-w, y, 0), (w, y + run, z)))
        if k < rows - 1:
            cols.append(((-0.58, y + run * 0.5, z), (0.58, y + run, z + rise / 2)))
    solid(m, cols, (-0.58, y0 - 0.35, -0.1), (0.58, y0, 0.22), t['X'], skip=('bottom',))
    yb = y0 + run * rows - 0.1
    for x in (-w + 0.06, -1.7, 1.7, w - 0.06):  # frames
        m.box((x - 0.07, y0 + 0.05, -0.2), (x + 0.07, y0 + 0.19, 0.4), d['Z'], skip=('bottom',))
        m.strut((x, y0 + 0.1, 0.3), (x, yb, 0.27 + rise * (rows - 0.4)), 0.1, 0.14, d['Y'])
        for k in (2, 4):
            m.box((x - 0.07, y0 + run * k + 0.4, -0.2), (x + 0.07, y0 + run * k + 0.54, 0.36 + rise * k), d['Z'], skip=('bottom',))
        m.box((x - 0.06, yb - 0.06, -0.2), (x + 0.06, yb + 0.06, 5.0), d['Z'], skip=('bottom',))
        m.box((x - 0.06, y0 + 0.55, 0.3), (x + 0.06, y0 + 0.67, 4.18), d['Z'])
        m.strut((x, y0 - 0.1, 3.98), (x, yb + 0.45, 5.12), 0.08, 0.1, d['Y'])
        cols.append(((x - 0.06, y0 + 0.55, 0), (x + 0.06, y0 + 0.67, 4.2)))
    for z in (2.35, 3.1):
        m.box((-w, yb + 0.06, z), (w, yb + 0.12, z + 0.12), t['X'])
    cols.append(((-w, yb, 0), (w, yb + 0.15, 3.3)))
    n = (12, 6, 3)[lod]
    for i in range(n):  # the cloth, in stripes
        a, b = -w - 0.15 + (2 * w + 0.3) * i / n, -w - 0.15 + (2 * w + 0.3) * (i + 1) / n
        dye = red if i % 2 else pale_
        v = [(a, y0 - 0.15, 4.04), (b, y0 - 0.15, 4.04), (b, yb + 0.5, 5.21), (a, yb + 0.5, 5.21)]
        two(m, v, [(0, 1, 2, 3)], dye)
        two(m, [v[0], v[1], (b, y0 - 0.17, 3.74), ((a + b) / 2, y0 - 0.17, 3.6), (a, y0 - 0.17, 3.74)], [(0, 1, 2, 3, 4)], dye)
    pts = [point(f'row{k + 1}', (2.6, y0 + run * (k + 0.72), 0.87 + rise * k), (2.6, y0 + run * k + 0.25, 0.45 + rise * k), 0) for k in range(rows)]
    return out(m, cols, 5.3, pts)


def race_gate(spec, lod=0):
    """The start of the ring: two posts and a beam with a great wheel on it, streamers, and the place of the rope that drops (`bar`)."""
    m, rnd, cols = begin(spec, lod)
    red, d = wood('#8f3a2e'), wood(OLD)
    for s in (-1, 1):
        solid(m, cols, (s * 4.6 - 0.5, -0.5, -0.4), (s * 4.6 + 0.5, 0.5, 0.4), P.stone(0.5, 0.2, hexcol='#94684a'), skip=('bottom',))
        m.taper((s * 4.6, 0), 0.4, 5.3, (0.36, 0.36), (0.28, 0.28), red['Z'], skip=('bottom',))
        cols.append(((s * 4.6 - 0.18, -0.18, 0), (s * 4.6 + 0.18, 0.18, 5.3)))
        m.strut((s * 4.6, 0, 3.6), (s * 3.75, 0, 4.3), 0.14, 0.14, red['Z'])
    m.box((-5.5, -0.16, 4.75), (5.5, 0.16, 5.07), red['X'])
    m.box((-5.0, -0.13, 4.25), (5.0, 0.13, 4.4), red['X'])
    P.wheel(m, Matrix.Translation((0, 0, 5.8)) @ tilt(90), 0.85, d['X'], spokes=(10, 6, 4)[lod], t=0.12, rim=0.12, hub=0.16)
    for x in ((-3.2, -1.6, 0, 1.6, 3.2) if lod < 2 else ()):
        for k, dx in enumerate((-0.22, 0.0, 0.22)):
            q = 0.9 + 0.25 * ((k + int(x)) % 3)
            two(m, [(x + dx - 0.09, -0.17, 4.78), (x + dx + 0.09, -0.17, 4.78), (x + dx + 0.07, -0.2, 4.74 - q), (x + dx - 0.07, -0.2, 4.74 - q)], [(0, 1, 2, 3)], cloth(('#a8322a', '#d9a53a', '#d8cdb2')[k]))
    return out(m, cols, 6.7, [point('bar', (-4.38, 0, 1.0), (-5.6, -0.6, 0), 270)])


# -- small things that Red Dust's words name ----------------------------------------------------------------------------

def robed(m, M, h, mat, wide=1.0, hat=None, arms='sleeves', n=10, face=None, head=None):
    """A standing figure in a long robe, of clay or stone: skirt, chest, sleeves that meet in front, a head. `h`: to its crown."""
    q = h / 1.75
    S = M @ Matrix.Diagonal((q * wide, q * wide * 0.78, q, 1))
    m.lathe([(0, 0), (0.33, 0), (0.29, 0.1), (0.24, 0.55), (0.21, 0.95), (0.25, 1.22), (0.235, 1.36), (0.1, 1.46), (0.075, 1.53)], mat, n=n, M=S)
    for k in range(5):  # folds of the skirt
        a = math.radians(-90 + (k - 2) * 26)
        m.tube([(tuple(S @ Vector((0.315 * math.cos(a), 0.315 * math.sin(a), 0.04))), 0.024 * q), (tuple(S @ Vector((0.215 * math.cos(a), 0.215 * math.sin(a), 0.86))), 0.012 * q)], mat, n=5)
    P.ball(m, tuple(M @ Vector((0, 0, 1.6 * q))), 0.115 * q, head or mat, n=9, rings=6, squash=(0.92, 1, 1.2))
    P.ball(m, tuple(M @ Vector((0, 0.03 * q, 1.75 * q))), 0.05 * q, head or mat, n=7, rings=4)
    m.box((-0.012 * q, -0.128 * q, 1.575 * q), (0.012 * q, -0.1 * q, 1.625 * q), head or mat, M=M)
    if arms == 'sleeves':
        for s in (-1, 1):
            m.tube([(tuple(S @ Vector((s * 0.22, 0, 1.33))), 0.075 * q), (tuple(S @ Vector((s * 0.33, -0.05, 1.03))), 0.095 * q), (tuple(S @ Vector((s * 0.05, -0.36, 0.98))), 0.1 * q)], mat, n=7, cap_end=True)
        for s in (-1, 1):  # the hands, one over the other
            P.ball(m, tuple(S @ Vector((s * 0.022, -0.45, 1.0 + 0.03 * s))), 0.05 * q, head or mat, n=7, rings=4, squash=(1.3, 1, 0.6))
    if hat:
        m.lathe([(0.3 * q, -0.02), (0.05 * q, 0.13 * q), (0, 0.14 * q)], hat, n=11, M=M @ T(0, 0, 1.68 * q))
        m.lathe([(0, 0.0), (0.3 * q, -0.021)], hat, n=11, M=M @ T(0, 0, 1.68 * q), hint=(0, 0, -1))
    return S


def dust_small(m, spec):
    """Small things of Red Dust that its people talk about, by `thing`."""
    what, d, t, rnd = spec['thing'], wood(OLD), wood(MID), random.Random(4)
    if what == 'saints':  # one fat, one thin, one a woman, and the same hands on each
        clay, stone = P.flat('#b07a58', name='saintClay', bands=True), P.stone(0.5, 0.22, hexcol='#94684a')
        m.box((-1.75, -0.45, -0.1), (1.75, 0.5, 0.42), stone, skip=('bottom',))
        m.box((-1.85, -0.52, 0.42), (1.85, 0.57, 0.52), P.flat('#a5714f'))
        for x, wide, h, tone in ((-1.1, 1.38, 1.62, '#b07a58'), (0.0, 0.76, 1.98, '#a56d4a'), (1.1, 0.95, 1.75, '#bd8a68')):
            robed(m, T(x, 0, 0.52), h, P.flat(tone, name='saint' + tone[1:], bands=True), wide=wide)
        P.ball(m, (1.1, 0.07, 0.52 + 1.62 * 1.0), 0.13, P.flat('#bd8a68', name='saintbd8a68', bands=True), n=8, rings=5, squash=(1.15, 0.8, 1))
        for x in (-1.45, -0.7, 0.45, 1.5):  # coins left at their feet
            m.lathe([(0, 0), (0.028, 0), (0.028, 0.008), (0, 0.008)], P.flat('#8a6a2c', name='oldCoin'), n=8, M=T(x, -0.35 + 0.1 * rnd.random(), 0.52))
    elif what == 'tollGate':  # red wood, one bar, no wall
        red = P.timber('#9a3a2c')
        for s in (-1, 1):
            m.box((s * 1.75 - 0.14, -0.14, 0.0), (s * 1.75 + 0.14, 0.14, 3.1), red['Z'], skip=('bottom',))
            m.box((s * 1.75 - 0.24, -0.24, -0.4), (s * 1.75 + 0.24, 0.24, 0.24), P.flat('#94684a'), skip=('bottom',))
        m.box((-2.3, -0.12, 2.62), (2.3, 0.12, 2.86), red['X'])
        m.box((-2.75, -0.2, 3.1), (2.75, 0.2, 3.3), red['X'])
        m.box((-2.6, -0.28, 3.3), (2.6, 0.28, 3.38), P.flat('#4a4136'))
        m.box((-0.75, -0.17, 2.36), (0.75, -0.125, 2.6), P.flat('#e6dcc2'))
        m.box((-1.62, -0.235, 1.02), (1.86, -0.145, 1.13), t['X'])       # the bar, on two iron hooks
        for s in (-1, 1):
            m.box((s * 1.68 - 0.03, -0.25, 0.98), (s * 1.68 + 0.03, -0.14, 1.02), iron())
        m.box((1.55, -0.42, 0.0), (1.95, -0.2, 0.72), d['Z'], skip=('bottom',))  # the box for coins
        m.box((1.5, -0.46, 0.72), (2.0, -0.16, 0.77), d['X'])
        m.box((1.68, -0.36, 0.7701), (1.82, -0.33, 0.775), dot('#2b2622'), skip=('bottom',))
    elif what == 'scarecrow':  # twice a man's height, in a good coat, its back to the house
        straw, coat, dark = P.flat('#b59a5a', name='strawA', bands=True), cloth('#3f4a5f'), cloth('#2f3648')
        rod(m, T(), (0, 0.06, -0.5), (0, 0, 3.0), 0.07, d['Z'], n=7)
        rod(m, T(), (-1.45, 0, 2.52), (1.45, 0, 2.56), 0.05, d['X'], n=6)
        m.lathe([(0.0, 0.78), (0.62, 0.8), (0.5, 1.2), (0.4, 1.75), (0.46, 2.3), (0.36, 2.62), (0.14, 2.78), (0, 2.8)], coat, n=12, M=Matrix.Diagonal((1, 0.68, 1, 1)))
        m.box((-0.03, -0.44, 0.95), (0.03, -0.25, 1.7), dark)
        for z in (1.35, 1.65, 1.95, 2.25):  # buttons
            P.ball(m, (0.06, -0.31, z), 0.035, P.flat('#8a6a2c', name='oldCoin'), n=6, rings=3)
        m.lathe([(0.43, 1.6), (0.445, 1.66), (0.43, 1.72)], P.flat('#8a3a30'), n=12, M=Matrix.Diagonal((1, 0.68, 1, 1)))
        for s in (-1, 1):
            m.tube([((s * 0.25, 0, 2.52), 0.17), ((s * 0.85, 0, 2.5), 0.155), ((s * 1.32, 0, 2.42), 0.19)], coat, n=8, cap_end=True, side_ref=(0, 1, 0))
            for k in range(9):  # straw at the cuffs
                a = k * 0.7
                m.taper((s * 1.32, 0), 0, 0.3, (0.03, 0.03), (0.008, 0.008), straw, M=T(0, 0, 2.42) @ Matrix.Translation((s * 1.32, 0.12 * math.cos(a), 0.12 * math.sin(a))) @ tilt(s * (90 + 14 * math.sin(a)), 'Y') @ Matrix.Translation((-s * 1.32, 0, 0)))
        for k in range(18):  # and under the coat
            a = k * 0.35
            m.strut((0.46 * math.cos(a), 0.32 * math.sin(a), 0.9), (0.56 * math.cos(a), 0.4 * math.sin(a), 0.5 + 0.1 * math.sin(k * 2.2)), 0.05, 0.02, straw)
        P.ball(m, (0, 0, 3.02), 0.28, cloth('#d8cdb2'), n=11, rings=7, squash=(0.95, 0.95, 1.1))
        m.lathe([(0.62, 3.14), (0.6, 3.17), (0.24, 3.2), (0.2, 3.5), (0, 3.54)], P.flat('#a08a5c', name='weave0'), n=13, hint=lambda c: Vector((c.x, c.y, 0.3)))
        m.lathe([(0.0, 3.13), (0.62, 3.14)], P.flat('#a08a5c', name='weave0'), n=13, hint=(0, 0, -1))
    elif what == 'mapLine':  # nine maps pegged out to dry
        for s in (-1, 1):
            rod(m, T(), (s * 4.3, 0, -0.4), (s * 4.36, 0, 2.15), 0.05, d['Z'], n=7)
            rod(m, T(), (s * 5.2, 0, 0.02), (s * 4.36, 0, 2.05), 0.014, dot(ROPE), n=4)
        line = slack((-4.36, 0, 2.06), (4.36, 0, 2.06), 0.22, 18)
        rope(m, line, 0.012, n=4)
        inks = ('#4f6f8a', '#8a4a34', '#5f7a4a')
        for k in range(9):
            x = -3.6 + 0.9 * k
            z = 2.06 - 0.88 * (1 - (x / 4.36) ** 2) * 0.25 - 0.012
            w, h = 0.32 + 0.05 * (k % 3), 0.62 + 0.1 * ((k * 5) % 3)
            M = T(x, 0, z) @ tilt((-4, 6, 3, -7, 5)[k % 5])
            v = [(-w, 0, 0), (w, 0, 0), (w, 0.02, -h * 0.5), (-w, 0.02, -h * 0.5), (-w * 0.98, -0.05, -h), (w * 0.98, -0.03, -h)]
            two(m, [tuple(M @ Vector(p)) for p in v], [(0, 1, 2, 3), (3, 2, 5, 4)], P.flat(('#e6dcc2', '#dccfa8', '#e0d4b8')[k % 3], name=('mapA', 'mapB', 'mapC')[k % 3]))
            for j in range(4):  # coast, river, road and a hill or two
                y0 = -0.1 - j * h * 0.21
                a, b = (-w * 0.8, y0), (w * (0.1 + 0.2 * ((j + k) % 4)), y0 - 0.05 * ((j * k) % 3))
                m.strut(tuple(M @ Vector((a[0], -0.026, a[1]))), tuple(M @ Vector((b[0], -0.026, b[1]))), 0.018, 0.004, P.flat(inks[(j + k) % 3], name='mapInk' + 'ABC'[(j + k) % 3]))
            for s in (-0.7, 0.7):
                m.box((x + s * w - 0.012, -0.018, z - 0.05), (x + s * w + 0.012, 0.018, z + 0.05), t['Z'])
    elif what == 'farGlass':  # a telescope on three legs, pointed a little down
        brass, dark = P.flat('#a88a4a', name='oldBrass'), P.flat('#5a3a2c', name='glassLeather')
        for a in (90, 210, 330):
            c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
            m.strut((0.05 * c, 0.05 * s, 1.22), (0.44 * c, 0.44 * s, 0), 0.035, 0.05, t['Z'])
            m.strut((0.27 * c, 0.27 * s, 0.52), (0, 0, 0.6), 0.02, 0.02, t['X'])
        drum(m, T(), 0.07, 1.18, 1.28, brass, n=10)
        M = Matrix.Translation((0, 0, 1.38)) @ tilt(94)
        for r, a, b, mat in ((0.062, -0.72, 0.2, dark), (0.05, 0.2, 0.52, brass), (0.038, 0.52, 0.78, brass)):  # its far end looks to -y
            m.lathe([(0, -b), (r, -b), (r, -a), (0, -a)], mat, n=12, M=M)
        for z, r in ((0.72, 0.075), (-0.2, 0.068), (-0.52, 0.056), (-0.78, 0.05)):
            m.lathe([(0.03, z - 0.02), (r, z - 0.02), (r, z + 0.02), (0.03, z + 0.02)], brass, n=12, M=M)
        m.lathe([(0, 0.742), (0.055, 0.735)], P.flat('#6f8f8a', name='lensGlass'), n=12, M=M, hint=lambda c: M.to_3x3() @ Vector((0, 0, 1)))
        rod(m, M, (0, 0.06, 0.0), (0, 0.12, 0.0), 0.03, brass, n=7)
    elif what == 'hat':  # a carrier's hat on the clay, a blue flower in its band
        hat = P.flat('#d8d2bf', name='bleachedHat', bands=True)
        m.lathe([(0.4, 0.015), (0.36, 0.045), (0.15, 0.09), (0.12, 0.2), (0.06, 0.24), (0, 0.245)], hat, n=16, M=tilt(3))
        m.lathe([(0, 0.02), (0.4, 0.013)], hat, n=16, hint=(0, 0, -1), M=tilt(3))
        m.lathe([(0.151, 0.092), (0.14, 0.13)], dot('#5a4636'), n=16, M=tilt(3))
        for k in range(5):
            a = k * 1.257
            P.ball(m, (0.05 + 0.02 * math.cos(a), -0.155, 0.125 + 0.02 * math.sin(a)), 0.014, P.flat('#4f6f9a', name='blueFlower'), n=5, rings=3, squash=(1, 0.5, 1))
        P.ball(m, (0.05, -0.162, 0.125), 0.009, dot('#d9b84a'), n=5, rings=3)
    elif what == 'fordPole':  # a notch for every flood, and a heart
        rod(m, T(), (0, 0, -2.0), (0.06, 0, 4.4), 0.11, d['Z'], n=10)
        for k, z in enumerate((0.55, 0.85, 1.0, 1.4, 1.52, 1.95, 2.3, 2.42, 2.9, 3.35)):
            x = 0.06 * (z + 2) / 6.4
            m.box((x - 0.07, -0.122, z - 0.012), (x + 0.07, -0.09, z + 0.012), dot('#2b2622'))
        for s in (-1, 1):
            m.strut((0.036, -0.112, 1.65), (0.036 + s * 0.05, -0.107, 1.74), 0.03, 0.012, P.flat('#a8322a', name='heartRed'))
            m.strut((0.036 + s * 0.05, -0.107, 1.74), (0.036 + s * 0.012, -0.112, 1.755), 0.03, 0.012, P.flat('#a8322a', name='heartRed'))
        for k in range(3):
            m.lathe([(0.113, 3.6 + 0.24 * k), (0.113, 3.72 + 0.24 * k)], P.flat('#d9cfb4', name='boatWhite'), n=10, M=T(0.055))
        for k in range(7):  # what the river hung on it
            a = k * 0.9
            two(m, [(0.02 + 0.11 * math.cos(a), 0.11 * math.sin(a), 0.42), (0.02 + 0.12 * math.cos(a + 0.4), 0.12 * math.sin(a + 0.4), 0.42), (0.05 + 0.15 * math.cos(a + 0.2), 0.15 * math.sin(a + 0.2) + 0.1, -0.05)], [(0, 1, 2)], dot('#5d6b3a'))
    elif what == 'roseJar':  # two would be needed to lift it; a poor rose grows in it
        pot(m, T(), 0.52, 1.05, P.flat('#5a4436', name='vinegarJar', bands=True), n=18, neck=0.62)
        m.lathe([(0, 0.93), (0.3, 0.92)], P.flat('#5a4a3a', name='jarEarth'), n=12, hint=(0, 0, 1))
        stem, leafs, petal = dot('#5a4a34'), P.flat('#5f7a42', name='roseLeaf'), P.flat('#b0485a', name='rosePetal')
        for a, h, r in ((0.3, 0.62, 0.26), (2.2, 0.42, 0.3), (4.0, 0.85, 0.12), (5.3, 0.36, 0.34)):
            tip = (r * math.cos(a), r * math.sin(a), 0.93 + h)
            m.tube([((0.04 * math.cos(a), 0.04 * math.sin(a), 0.9), 0.014), ((r * 0.4 * math.cos(a + 0.4), r * 0.4 * math.sin(a + 0.4), 0.93 + h * 0.55), 0.011), (tip, 0.006)], stem, n=5)
            for k in range(6):
                u, b = 0.35 + 0.12 * k, a + 2.4 * k
                G.leaf(m, (tip[0] * u, tip[1] * u, 0.93 + h * u), (math.cos(b), math.sin(b), 0.001), 0.12, 0.05, leafs, droop=0.5, rise=0.3, parts=2)
        for x, y, z in ((0.12 * math.cos(4.0), 0.12 * math.sin(4.0), 1.79), (0.26 * math.cos(0.3), 0.26 * math.sin(0.3), 1.56)):
            for k in range(6):
                P.ball(m, (x + 0.028 * math.cos(k * 1.05), y + 0.028 * math.sin(k * 1.05), z), 0.026, petal, n=6, rings=4, squash=(1, 1, 0.9))
            P.ball(m, (x, y, z + 0.012), 0.024, P.flat('#8f3448', name='roseHeart'), n=6, rings=4)
    elif what == 'coinBowl':
        bowl(m, T(), 0.17, P.flat('#5f6f78', name='coinBowl'), n=14, deep=0.5)
        for k in range(26):
            a, q = k * 2.4, 0.105 * math.sqrt(k / 26)
            m.lathe([(0.004, 0), (0.014, 0), (0.014, 0.003), (0.004, 0.003)], P.flat('#4a3f2f', name='thinCoin'), n=7, M=T(q * math.cos(a), q * math.sin(a), 0.035 + 0.02 * (1 - k / 26) + 0.002 * (k % 5)) @ tilt(20 * math.sin(k * 1.7)) @ tilt(20 * math.cos(k * 2.9), 'Y'))
    elif what == 'priestStone':  # the honest thieves' court: a stool, a bell without a clapper, a wig of sheep's wool, a list
        m.lathe([(1.2, -0.4), (1.27, 0.15), (1.12, 0.52), (1.0, 0.6), (0, 0.6)], rock('#94684a'), n=9, smooth=False, M=T(0, 0.2, 0, 13) @ Matrix.Diagonal((1.05, 0.72, 1, 1)))
        stool(m, T(0.1, -1.1, 0), t)
        L._bell(m, (-0.55, 0.2, 0.876), 0.12)
        for k in range(16):
            a, q = k * 2.4, 0.13 * math.sqrt(k / 16)
            P.ball(m, (0.05 + q * math.cos(a), 0.2 + q * math.sin(a), 0.69 - q * 0.5), 0.05, P.flat('#dedad0', name='sheepWool'), n=6, rings=4)
        for k in range(2):
            m.box((0.45 + 0.05 * k, 0.05 + 0.06 * k, 0.6 + 0.006 * k), (0.72 + 0.05 * k, 0.4 + 0.06 * k, 0.604 + 0.006 * k), P.flat('#e6dcc2', name='mapA'))


# -- the list ----------------------------------------------------------------------------------------------------
# BUILDINGS: name, w, d, its own. Three levels of detail each. PROPS: name, w, d, its own, the boxes that stop you. One level each.

L.RECIPES.update({'climbKiln': climb_kiln, 'clayWall': clay_wall, 'hiveCliff': hive_cliff, 'whiskerCase': whisker_case, 'roofRidge': roof_ridge, 'dryFloor': dry_floor,
                  'caneHouse': cane_house, 'camphor': camphor,
                  'lakeBoat': lake_boat, 'boatBuild': boat_build, 'paddleBoat': paddle_boat, 'smokeHouse': smoke_house,
                  'greatScales': great_scales, 'ropeWalk': rope_walk, 'limeKiln': lime_kiln, 'raiseHouse': raise_house, 'ropeFerry': rope_ferry, 'ferryPost': ferry_post,
                  'windOrgan': wind_organ, 'aqueduct': aqueduct, 'raceStand': race_stand, 'raceGate': race_gate})
kits.PROPS.update({'kilnFire': kiln_fire, 'potterWheel': potter_wheel, 'glazeBench': glaze_bench, 'potRack': pot_rack, 'treadPit': tread_pit, 'lostShelf': lost_shelf,
                   'clayToys': clay_toys, 'hiveBank': hive_bank, 'screwPress': press, 'waxPan': wax_pan, 'whiskerGlass': whisker_glass, 'oilLamp': oil_lamp, 'weaveFrame': weave_frame, 'fluteBench': flute_bench, 'dryFire': dry_fire,
                   'beanJar': bean_jar, 'fallenWood': fallen_wood, 'brideShoe': bride_shoe,
                   'boatPart': boat_part, 'lakeThing': lake_thing,
                   'brewVat': brew_vat, 'cellarShelf': cellar_shelf, 'oldJars': old_jars, 'limeDoor': lime_door, 'landThing': land_thing, 'dustThing': dust_thing,
                   'dustSmall': dust_small})

BUILDINGS = [
    ('climbKiln', 7.5, 30.5, {'land': 'climbKiln'}),
    ('clayPitWall', 9.0, 5.0, {'land': 'clayWall'}),
    ('hiveCliff', 13.0, 7.0, {'land': 'hiveCliff'}),
    ('whiskerCase', 9.9, 2.2, {'land': 'whiskerCase'}),
    ('lakeRoofA', 14.6, 10.0, {'land': 'roofRidge', 'top': 2.6, 'tile': '#4e5a5c'}),
    ('lakeRoofB', 11.6, 8.4, {'land': 'roofRidge', 'top': 1.9, 'tile': '#5a4c41', 'hole': (-1, -1.25, 2.5, 1 / 7, 3 / 7)}),
    ('lakeRoofC', 9.6, 8.0, {'land': 'roofRidge', 'top': 2.1, 'tile': '#45484a', 'lean': 9}),
    ('lakeDryFloor', 11.5, 9.5, {'land': 'dryFloor'}),
    ('caneHouseA', 7.2, 7.2, {'land': 'caneHouse', 'rooms': 'family'}),
    ('caneHouseB', 9.2, 7.6, {'land': 'caneHouse', 'rooms': 'weaver', 'tone': '#c0ab6c'}),
    ('caneHouseOwn', 7.0, 6.8, {'land': 'caneHouse', 'rooms': 'own', 'left': True}),
    ('camphorTree', 60.0, 60.0, {'land': 'camphor'}),
    ('lakeBoat', 1.7, 5.4, {'land': 'lakeBoat'}),
    ('boatBuild1', 3.0, 6.0, {'land': 'boatBuild', 'state': 1}),
    ('boatBuild2', 3.0, 6.0, {'land': 'boatBuild', 'state': 2}),
    ('boatBuild3', 3.0, 6.0, {'land': 'boatBuild', 'state': 3}),
    ('boatBuild4', 3.0, 6.0, {'land': 'boatBuild', 'state': 4}),
    ('boatBuild5', 3.0, 6.0, {'land': 'boatBuild', 'state': 5}),
    ('paddleBoatRed', 1.6, 13.5, {'land': 'paddleBoat', 'paint': '#9c3027', 'head': 'heron'}),
    ('paddleBoatGreen', 1.6, 13.5, {'land': 'paddleBoat', 'paint': '#3f6a58', 'head': 'carp'}),
    ('smokeHouse', 3.4, 3.2, {'land': 'smokeHouse'}),
    ('greatScales', 5.7, 1.6, {'land': 'greatScales'}),
    ('ropeWalk', 15.5, 2.8, {'land': 'ropeWalk'}),
    ('limeKilnOld', 13.0, 10.0, {'land': 'limeKiln'}),
    ('raiseHouse1', 10.0, 7.0, {'land': 'raiseHouse', 'state': 1}),
    ('raiseHouse2', 9.0, 7.0, {'land': 'raiseHouse', 'state': 2}),
    ('raiseHouse3', 7.8, 6.4, {'land': 'raiseHouse', 'state': 3}),
    ('twinFerryEast', 12.5, 4.4, {'land': 'ropeFerry', 'side': 'east'}),
    ('twinFerryWest', 12.5, 4.4, {'land': 'ropeFerry', 'side': 'west'}),
    ('twinFerryPost', 2.6, 2.4, {'land': 'ferryPost'}),
    ('windOrgan', 93.0, 26.0, {'land': 'windOrgan'}),
    ('aqueductArches', 12.0, 2.4, {'land': 'aqueduct', 'how': 'arches'}),
    ('aqueductLow', 12.0, 6.0, {'land': 'aqueduct', 'how': 'low'}),
    ('aqueductBreak', 12.0, 6.0, {'land': 'aqueduct', 'how': 'break'}),
    ('aqueductMended', 12.0, 6.0, {'land': 'aqueduct', 'how': 'mended'}),
    ('raceStand', 10.4, 5.4, {'land': 'raceStand'}),
    ('raceGate', 11.0, 1.2, {'land': 'raceGate'}),
]
PROPS = [
    ('kilnFire', 0.8, 0.8, {'prop': 'kilnFire'}, []),
    ('potterWheel', 1.2, 1.2, {'prop': 'potterWheel'}, [((-0.6, -0.55, 0), (0.6, 0.35, 0.75))]),
    ('glazeBench', 2.0, 0.8, {'prop': 'glazeBench'}, [((-0.95, -0.36, 0), (0.95, 0.36, 1.0))]),
    ('potRack', 1.9, 0.5, {'prop': 'potRack', 'ware': 'raw'}, [((-1.0, -0.22, 0), (1.0, 0.22, 1.75))]),
    ('spoiledShelf', 1.9, 0.5, {'prop': 'potRack', 'ware': 'spoiled'}, [((-0.95, -0.22, 0), (0.95, 0.22, 1.75))]),
    ('treadPit', 2.8, 2.1, {'prop': 'treadPit'}, []),
    ('lostShelf', 2.3, 0.5, {'prop': 'lostShelf'}, [((-1.1, -0.2, 0), (1.1, 0.2, 1.7))]),
    ('clayGoose', 0.1, 0.15, {'prop': 'clayToys', 'toy': 'goose'}, []),
    ('clayToys', 0.5, 0.15, {'prop': 'clayToys', 'toy': 'four'}, []),
    ('hiveBank', 3.6, 0.9, {'prop': 'hiveBank'}, [((-1.7, -0.34, 0), (1.7, 0.34, 1.0))]),
    ('honeyPress', 1.5, 1.2, {'prop': 'screwPress', 'press': 'honey'}, [((-0.6, -0.4, 0), (0.6, 0.4, 1.7))]),
    ('waxPan', 1.9, 0.8, {'prop': 'waxPan'}, [((-1.25, -0.27, 0), (0.27, 0.32, 0.45))]),
    ('whiskerGlass', 9.0, 1.2, {'prop': 'whiskerGlass'}, []),
    ('oilLampLit', 0.2, 0.2, {'prop': 'oilLamp', 'lit': True}, []),
    ('oilLampOut', 0.2, 0.2, {'prop': 'oilLamp', 'lit': False}, []),
    ('weaveFrame', 1.8, 1.2, {'prop': 'weaveFrame'}, [((-0.8, -0.35, 0), (0.8, 0.35, 1.7))]),
    ('fluteBench', 2.2, 1.0, {'prop': 'fluteBench'}, [((-0.8, -0.3, 0), (0.8, 0.3, 0.7)), ((1.05, -0.1, 0), (1.25, 0.1, 1.55))]),
    ('caneDryFire', 3.6, 0.9, {'prop': 'dryFire'}, [((-1.5, -0.35, 0), (1.5, 0.35, 1.1))]),
    ('beanJar', 1.0, 0.5, {'prop': 'beanJar'}, [((-0.48, -0.21, 0), (0.48, 0.21, 0.6))]),
    ('camphorBough', 4.0, 2.2, {'prop': 'fallenWood'}, []),
    ('brideShoe', 0.1, 0.3, {'prop': 'brideShoe'}, []),
    ('lakeBoatSail', 0.6, 2.6, {'prop': 'boatPart', 'part': 'sail'}, []),
    ('lakeBoatTank', 1.0, 0.8, {'prop': 'boatPart', 'part': 'tank'}, []),
    ('lakeBoatLantern', 0.3, 0.9, {'prop': 'boatPart', 'part': 'lantern'}, []),
    ('lakeBoatOars', 2.6, 2.6, {'prop': 'boatPart', 'part': 'oars'}, []),
    ('lakePaddle', 0.2, 0.1, {'prop': 'lakeThing', 'thing': 'paddle'}, []),
    ('racePennantRed', 1.9, 0.4, {'prop': 'lakeThing', 'thing': 'pennant', 'dye': '#9c3027'}, []),
    ('racePennantGreen', 1.9, 0.4, {'prop': 'lakeThing', 'thing': 'pennant', 'dye': '#3f6a58'}, []),
    ('crabPot', 1.0, 0.8, {'prop': 'lakeThing', 'thing': 'crabPot'}, []),
    ('crabFloat', 0.4, 0.3, {'prop': 'lakeThing', 'thing': 'float'}, []),
    ('paperBoat', 0.2, 0.4, {'prop': 'lakeThing', 'thing': 'paperBoat'}, []),
    ('lakeBellPost', 1.2, 0.6, {'prop': 'lakeThing', 'thing': 'bellPost'}, [((-0.15, -0.15, -3), (0.2, 0.15, 2.4))]),
    ('raftGarden', 3.8, 3.2, {'prop': 'lakeThing', 'thing': 'raftGarden'}, [((-1.8, -1.5, -0.2), (1.8, 1.5, 0.28))]),
    ('boatBench', 2.4, 1.2, {'prop': 'lakeThing', 'thing': 'boatBench'}, [((-1.1, -0.3, 0), (1.1, 0.3, 0.8))]),
    ('brewVat', 2.8, 2.6, {'prop': 'brewVat'}, [((-1.05, -1.05, 0), (1.05, 1.05, 1.5)), ((-1.6, -0.35, 0), (-1.0, 0.35, 0.8))]),
    ('winePress', 1.5, 1.2, {'prop': 'screwPress', 'press': 'wine'}, [((-0.6, -0.4, 0), (0.6, 0.4, 1.7))]),
    ('cellarShelf', 3.0, 0.8, {'prop': 'cellarShelf'}, [((-1.5, -0.35, 0), (1.5, 0.38, 1.95))]),
    ('oldJars', 2.8, 1.3, {'prop': 'oldJars'}, [((-1.35, -0.45, 0), (1.35, 0.7, 1.2))]),
    ('limeKilnDoor', 1.6, 0.3, {'prop': 'limeDoor'}, [((0, -0.2, 0), (1.32, 0.05, 1.6))]),
    ('longTable', 7.6, 2.1, {'prop': 'landThing', 'thing': 'longTable'}, [((-3.74, -0.42, 0), (3.74, 0.42, 0.75)), ((-3.7, -1.0, 0), (3.7, -0.71, 0.45)), ((-3.7, 0.71, 0), (3.7, 1.0, 0.45))]),
    ('gooseCart', 1.6, 2.9, {'prop': 'landThing', 'thing': 'gooseCart'}, [((-0.75, -0.8, 0), (0.75, 1.1, 1.45))]),
    ('rainCup', 0.5, 0.7, {'prop': 'landThing', 'thing': 'rainCup'}, [((-0.21, -0.34, 0), (0.21, 0.29, 1.1))]),
    ('rainCupFree', 0.2, 0.2, {'prop': 'landThing', 'thing': 'rainCupFree'}, []),
    ('crossingLanternLit', 0.9, 0.9, {'prop': 'landThing', 'thing': 'crossingLantern', 'lit': True}, [((-0.28, -0.28, 0), (0.28, 0.28, 2.4))]),
    ('crossingLanternOut', 0.9, 0.9, {'prop': 'landThing', 'thing': 'crossingLantern', 'lit': False}, [((-0.28, -0.28, 0), (0.28, 0.28, 2.4))]),
    ('twinFerryRope', 10.0, 0.1, {'prop': 'dustThing', 'thing': 'ferryRope'}, []),
    ('tugRope', 17.6, 0.9, {'prop': 'dustThing', 'thing': 'tugRope'}, []),
    ('organPlug', 1.0, 0.5, {'prop': 'dustThing', 'thing': 'organPlug'}, []),
    ('aqueductWater', 12.0, 1.3, {'prop': 'dustThing', 'thing': 'aqueductWater'}, []),
    ('raceRail', 3.0, 0.3, {'prop': 'dustThing', 'thing': 'raceRail'}, [((-1.56, -0.13, 0), (1.5, 0.06, 1.05))]),
    ('beastHoop', 3.6, 0.8, {'prop': 'dustThing', 'thing': 'beastHoop'}, [((-1.66, -0.21, 0), (-1.28, 0.21, 2.0)), ((1.28, -0.21, 0), (1.66, 0.21, 2.0))]),
    ('raceTurnPost', 1.2, 1.2, {'prop': 'dustThing', 'thing': 'turnPost'}, [((-0.4, -0.4, 0), (0.4, 0.4, 4.2))]),
    ('saintsOfClay', 3.7, 1.1, {'prop': 'dustSmall', 'thing': 'saints'}, [((-1.85, -0.5, 0), (1.85, 0.55, 2.3))]),
    ('tollGateField', 5.5, 0.7, {'prop': 'dustSmall', 'thing': 'tollGate'}, [((-1.95, -0.25, 0), (-1.5, 0.25, 3.0)), ((1.5, -0.45, 0), (2.0, 0.25, 3.0)), ((-1.6, -0.24, 0.9), (1.6, -0.14, 1.2))]),
    ('scarecrowBig', 3.1, 1.3, {'prop': 'dustSmall', 'thing': 'scarecrow'}, [((-0.35, -0.3, 0), (0.35, 0.3, 3.4))]),
    ('mapWashingLine', 10.4, 0.3, {'prop': 'dustSmall', 'thing': 'mapLine'}, [((-4.45, -0.08, 0), (-4.25, 0.08, 2.2)), ((4.25, -0.08, 0), (4.45, 0.08, 2.2))]),
    ('farGlass', 0.9, 1.6, {'prop': 'dustSmall', 'thing': 'farGlass'}, [((-0.3, -0.3, 0), (0.3, 0.3, 1.45))]),
    ('hatOnClay', 0.8, 0.8, {'prop': 'dustSmall', 'thing': 'hat'}, []),
    ('fordMarkPole', 0.4, 0.4, {'prop': 'dustSmall', 'thing': 'fordPole'}, [((-0.12, -0.12, -2), (0.2, 0.12, 4.4))]),
    ('roseJar', 1.1, 1.1, {'prop': 'dustSmall', 'thing': 'roseJar'}, [((-0.45, -0.45, 0), (0.45, 0.45, 1.05))]),
    ('oldCoinBowl', 0.4, 0.4, {'prop': 'dustSmall', 'thing': 'coinBowl'}, []),
    ('apologyStone', 2.6, 2.4, {'prop': 'dustSmall', 'thing': 'priestStone'}, [((-1.1, -0.45, 0), (1.1, 0.85, 0.6))]),
]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
