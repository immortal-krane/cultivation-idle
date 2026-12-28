"""Cloudrest's landmarks, from the same parts, colours and materials as the houses (kits.py): the city wall, its
water gate, towers and gates; the governor's gate, halls and great hall; the tall bell towers; the raised shrines;
and the last plain shapes of the wards (wells, kiln chimneys, dye yards, terraces, the Teleportation Array).

Each recipe takes (spec, lod) and gives (model, sockets); sockets['cols'] lists the boxes that stop you, which the
build takes out again before it writes kit.json. Front to -Y, as every kit: on the wall, -Y is outside the city.
Heights count from the ground at the model's place, and every base goes on below it (SKIRT) where ground may fall away.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import parts as P
import kits
import bridges

SKIRT = 11.0
WALL_DECK = 9.0      # the wall's walk, over the highest ground a piece stands on (foothills.json wall.height)
FACING, BASE, DRESSED = '#97938a', '#716d65', '#a6a196'   # wall face, its dark foot, bands and caps (LAND_STONE in build.py)
WHITE, WHITE_FACE = '#dedbd1', '#cbc8be'


RED_FACE, RED_BASE, RED_DRESSED = '#93432f', '#a08a6c', '#b99c74'


class Stones:
    def __init__(self, white=False, red=False):  # white: the sect's summit; red: the walls of Red Dust City
        self.face = P.stone(0.9, 0.34, hexcol=RED_FACE if red else WHITE_FACE if white else FACING)
        self.base = P.stone(1.2, 0.45, hexcol=RED_BASE if red else DRESSED if white else BASE)
        self.dressed = P.stone(1.6, 0.6, hexcol=RED_DRESSED if red else WHITE if white else DRESSED)
        self.dark = P.flat(RED_DRESSED if red else '#a9a69c' if white else P.STONE_DARK)


def _look(tile=None):
    look = kits.Look(2)
    look.tile = tile or P.TILE
    return look


def _name(spec, lod):
    return spec['name'] + ('' if lod == 0 else f'_LOD{lod}')


# -- shared shapes ------------------------------------------------------------------------------------

def _merlons(m, S, a, b, z, lod, out, t=0.45, high=0.85, tall=0.7):
    """A parapet from a to b (level, along X or Y), its outside towards `out`; `tall` 0 for the low one inside."""
    (ax, ay), (bx, by) = a, b
    along_x = abs(bx - ax) >= abs(by - ay)
    L = abs(bx - ax) if along_x else abs(by - ay)
    M = Matrix.Translation((min(ax, bx), ay, z)) if along_x else Matrix.Translation((ax, min(ay, by), z)) @ kit.rot_z(90)
    # Local: along +X from 0 to L, the wall's thickness inward from y 0.
    s = 1 if (out < 0 if along_x else out > 0) else -1
    y0, y1 = sorted((0, s * t))
    m.box((0, y0, 0), (L, y1, high), S.face, M=M, skip=('bottom',))
    if lod > 0:
        if tall and lod == 1:
            m.box((0, y0, high), (L, y1, high + tall * 0.55), S.face, M=M, skip=('bottom',))
        return
    if not tall:
        m.box((0, y0 - 0.05, high), (L, y1 + 0.05, high + 0.1), S.dark, M=M)
        return
    n = max(2, round(L / 1.8))
    step = L / n
    for i in range(n):
        x = (i + 0.5) * step
        w = step * 0.31
        m.box((x - w, y0, high), (x + w, y1, high + tall), S.face, M=M, skip=('bottom',))
        m.box((x - w - 0.05, y0 - 0.05, high + tall), (x + w + 0.05, y1 + 0.05, high + tall + 0.1), S.dark, M=M)


def _odd_stones(m, S, rnd, x0, x1, z0, z1, y_at, n, face=-1):
    """Single stones replaced over the years, a little proud of the face and of another shade."""
    for _ in range(n):
        x, z = rnd.uniform(x0 + 0.6, x1 - 0.6), rnd.uniform(z0 + 0.3, z1 - 0.3)
        w, h = rnd.uniform(0.3, 0.6), rnd.uniform(0.14, 0.24)
        y = y_at(z)
        lo, hi = sorted((y + face * 0.05, y - face * 0.12))
        m.box((x - w, lo, z - h), (x + w, hi, z + h), S.base if rnd.random() < 0.5 else S.dressed, skip=())


def _arch(m, S, span, spring, slab, y0, y1, lod, cx=0.0):
    """An arched way through along Y: the stone between the arch and `slab` over it on both faces, the vault, and a
    dressed band round each mouth."""
    n = 14 if lod == 0 else 7
    arc = [(cx + span * math.cos(math.pi * i / n), spring + span * math.sin(math.pi * i / n)) for i in range(n + 1)]
    for y, way in ((y0, -1), (y1, 1)):
        verts = [p for x, z in arc for p in ((x, y, z), (x, y, slab))]
        m.add(verts, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], S.face, smooth=False, hint=(0, way, 0))
    vault = [p for x, z in arc for p in ((x, y0, z), (x, y1, z))]
    m.add(vault, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], S.face, smooth=True, hint=lambda c: Vector((cx - c.x, 0, spring - c.z - 0.01)))
    if lod:
        return
    for y in (y0 - 0.07, y1 + 0.07):
        for i in range(n):
            (xa, za), (xb, zb) = arc[i], arc[i + 1]
            ln, ang = math.hypot(xb - xa, zb - za), math.atan2(zb - za, xb - xa)
            R = Matrix.Translation(((xa + xb) / 2, y, (za + zb) / 2)) @ Matrix.Rotation(-ang, 4, 'Y')
            m.box((-ln / 2 - 0.02, -0.14, -0.6), (ln / 2 + 0.02, 0.14, 0), S.dressed if i % 2 else S.dark, M=R)


def _hip(m, look, at, half, z, reach, rise, lod, top=None, lift=0.4, horn=1.2, pearl=False, ball=False, plate=True):
    """A hip roof on walls `half` (half width, half depth) whose top is at z. `top`: where the slopes end (half
    sizes): None for a full roof; a size for a skirt roof round an upper storey. `plate`: the timbers it lies on (a tower
    with a stair in it draws its own, with the stair's opening). Returns the height it ends at."""
    hx, hy = half
    rx, ry = hx + reach, hy + reach
    if top is None:
        top = (max(0.25, rx - ry * 0.92), 0.0) if rx - ry > 0.4 else (0.2, 0.2)
    if plate:
        m.box((at[0] - hx - 0.06, at[1] - hy - 0.06, z - 0.3), (at[0] + hx + 0.06, at[1] + hy + 0.06, z + 0.02), look.frame['X'])
    eave = P.eave_for(z, hy, ry, rise, top=top[1])
    P.roof(m, (rx, ry), top, eave, eave + rise, look.roof(1), sides='FBLR', at=at, lift=lift, cover='courses', courses=1,
           horns=True, lapped=False, horn=horn, ornate=lod < 2)
    zr = eave + rise
    if lod < 2 and ball:  # a gilt finial on a pointed roof
        gold = P.flat(P.BRASS, name='kitGilt')
        M = Matrix.Translation((at[0], at[1], zr - 0.05))
        m.lathe([(0, 0), (0.34, 0), (0.3, 0.16), (0.14, 0.24), (0.24, 0.42), (0.26, 0.56), (0.14, 0.74), (0.05, 0.86), (0, 1.15)], gold, n=10, M=M)
    if lod == 0 and pearl:
        m.box((at[0] - 0.3, at[1] - 0.2, zr), (at[0] + 0.3, at[1] + 0.2, zr + 0.35), look.roof(1)['ridge'])
        P.ball(m, (at[0], at[1], zr + 0.62), 0.28, P.flat(P.BRASS, name='kitGilt'), n=10, rings=6)
    return zr


def _posts(m, look, S, at, half, nx, ny, z0, z1, r, lod, feet=True):
    """Round lacquered posts round a rectangle, nx by ny bays, on stone feet, and the beam they carry."""
    hx, hy = half
    xs = [at[0] - hx + 2 * hx * i / nx for i in range(nx + 1)]
    ys = [at[1] - hy + 2 * hy * i / ny for i in range(ny + 1)]
    spots = [(x, y) for x in xs for y in (ys[0], ys[-1])] + [(x, y) for x in (xs[0], xs[-1]) for y in ys[1:-1]]
    for x, y in spots:
        if lod == 0:
            m.lathe([(0, z0), (r, z0), (r * 0.94, z1), (0, z1)], look.frame['Z'], n=10, sharp_rings=True, M=Matrix.Translation((x, y, 0)))
            if feet:
                P.foot(m, x, y, z0 - 0.01, S.dark, size=r * 1.15, height=0.24)
        else:
            m.box((x - r, y - r, z0), (x + r, y + r, z1), look.frame['Z'], skip=('bottom', 'top'))
    for y in (ys[0], ys[-1]):
        m.box((xs[0] - 0.2, y - r * 0.7, z1 - 0.42), (xs[-1] + 0.2, y + r * 0.7, z1), look.frame['X'])
    for x in (xs[0], xs[-1]):
        m.box((x - r * 0.7, ys[0] - 0.2, z1 - 0.43), (x + r * 0.7, ys[-1] + 0.2, z1 - 0.01), look.frame['Y'])
    return xs, ys


def _eaves(m, look, xs, ys, z, lod, n=3, reach=0.75):
    """Stepped brackets at each post, along the beam and out under the eave; nearest model only."""
    if lod:
        return
    for x in xs:
        for y, o in ((ys[0], -1), (ys[-1], 1)):
            m.box((x - 0.2, y - 0.2, z - 0.16), (x + 0.2, y + 0.2, z + 0.02), look.frame['Z'])
            P.brackets(m, x, y, z, look.frame, [(0, o)] + [(d, 0) for d in (-1, 1) if xs[0] - 0.01 <= x + d <= xs[-1] + 0.01], n=n, reach=reach)
    for y in ys[1:-1]:
        for x, o in ((xs[0], -1), (xs[-1], 1)):
            P.brackets(m, x, y, z, look.frame, [(o, 0), (0, 1), (0, -1)], n=n, reach=reach)


WALL = 0.2  # how thick the walls of a hall one can go into are


def _pane(m, look, centre, w, h, face=0, depth=0.04):
    """A lattice on a wall; a building one can go into keeps a list of them, for the paper inside (rooms.windows)."""
    P.panel(m, look.window, centre, w, h, face=face, depth=depth)
    if getattr(m, 'windows', None) is not None:
        m.windows.append([round(v, 3) for v in (*centre, w, h, face)])


def _walls(m, look, half, z0, z1, door=None, cy=0.0):
    """Four real walls, with a doorway (middle, width, height) in the front one; the boxes that stop you."""
    (x, y), t = half, WALL
    a, b = cy - y, cy + y
    out = [((-x, b - t, z0), (x, b, z1)), ((-x, a + t, z0), (-x + t, b - t, z1)), ((x - t, a + t, z0), (x, b - t, z1))]
    if door:
        dx, dw, dh = door
        out += [((-x, a, z0), (dx - dw / 2, a + t, z1)), ((dx + dw / 2, a, z0), (x, a + t, z1)), ((dx - dw / 2, a, z0 + dh), (dx + dw / 2, a + t, z1))]
        for s in (-1, 1):  # the frame it hangs in
            m.box((dx + s * dw / 2 - 0.07, a - 0.08, z0), (dx + s * dw / 2 + 0.07, a + t + 0.02, z0 + dh), look.frame['Z'])
        m.box((dx - dw / 2 - 0.12, a - 0.09, z0 + dh), (dx + dw / 2 + 0.12, a + t + 0.03, z0 + dh + 0.16), look.frame['X'])
    else:
        out.append(((-x, a, z0), (x, a + t, z1)))
    for lo, hi in out:
        m.box(lo, hi, look.wall)
    return out


def _inside(half, z0, z1, door, storeys, windows, cy=0.0):
    """What Unity needs of a hall one can go into: its doorway, its floors, its windows and how far its walls reach."""
    (x, y), (dx, dw, dh) = half, door
    box = dict(zip(('x0', 'y0', 'z0', 'x1', 'y1', 'z1'), (round(v, 3) for v in (-x, cy - y, z0, x, cy + y, z1))))
    return {'doors': [{'x': round(dx, 3), 'y': round(cy - y, 3), 'z': round(z0, 3), 'w': round(dw, 3), 'h': round(dh, 3)}],
            'storeys': [round(v, 3) for v in storeys], 'windows': windows, 'within': [box]}


def _storey(m, look, S, at, half, nx, ny, z, h, lod, door=None, r=0.16, win=(0.72, 0.5), solid=True, hollow=None):
    """One storey of a timber tower or gate hall: plaster between lacquered posts, a wide lattice in every bay.
    `door`: 'F' or 'B' puts a pair of doors in that side's middle bay. `hollow`: a list that takes its real walls' boxes,
    in place of one solid block (for a tower one can climb, at the origin)."""
    cx, cy = at
    hx, hy = half
    if hollow is not None:
        hollow += _walls(m, look, (hx - 0.06, hy - 0.06), z, z + h, (0.0, min(1.9, 2 * hx / nx * 0.8), min(2.5, h - 0.6)) if door else None)
    elif solid:
        m.box((cx - hx + 0.06, cy - hy + 0.06, z), (cx + hx - 0.06, cy + hy - 0.06, z + h), look.wall, skip=('bottom',))
    xs, ys = _posts(m, look, S, at, half, nx, ny, z, z + h, r, lod, feet=False)
    if not solid:
        return xs, ys
    bx, by = 2 * hx / nx, 2 * hy / ny
    ww, wh, zc = bx * win[0], h * win[1], z + h * 0.48
    for i in range(nx):
        x = xs[i] + bx / 2
        for side, y, face in (('F', cy - hy + 0.05, 0), ('B', cy + hy - 0.05, 180)):
            if door == side and i == nx // 2:
                dh = min(2.5, h - 0.6)
                if hollow is None:
                    P.panel(m, look.door, (x, y, z + dh / 2 + 0.05), min(1.9, bx * 0.8), dh, face=face, depth=0.08)
            else:
                _pane(m, look, (x, y, zc), ww, wh, face=face, depth=0.06)
    for j in range(ny):
        y = ys[j] + by / 2
        for x, face in ((cx + hx - 0.05, 90), (cx - hx + 0.05, -90)):
            _pane(m, look, (x, y, zc), by * win[0], wh, face=face, depth=0.06)
    if lod == 0:  # rails under and over the lattices
        for zz in (zc - wh / 2 - 0.1, zc + wh / 2 + 0.1):
            for side, y in (('F', ys[0]), ('B', ys[-1])):
                cut = (xs[nx // 2], xs[nx // 2 + 1]) if door == side else (xs[-1], xs[-1])
                for p, q in ((xs[0], cut[0]), (cut[1], xs[-1])):
                    if q - p > 0.1:
                        m.box((p, y - 0.09, zz - 0.07), (q, y + 0.09, zz + 0.07), look.frame['X'])
            for x in (xs[0], xs[-1]):
                m.box((x - 0.09, ys[0], zz - 0.07), (x + 0.09, ys[-1], zz + 0.07), look.frame['Y'])
    return xs, ys


def _balcony(m, look, at, half, z, lod, out=0.7, deck=True):
    """A walk with a rail round an upper storey."""
    hx, hy = half[0] + out, half[1] + out
    x0, x1, y0, y1 = at[0] - hx, at[0] + hx, at[1] - hy, at[1] + hy
    if deck:
        m.box((x0, y0, z - 0.16), (x1, y1, z), look.wood['X'])
    else:  # only outside the walls: the floor within has a stair's opening
        for lo, hi in (((x0, y0), (x1, y0 + out)), ((x0, y1 - out), (x1, y1)), ((x0, y0 + out), (x0 + out, y1 - out)), ((x1 - out, y0 + out), (x1, y1 - out))):
            m.box((*lo, z - 0.16), (*hi, z), look.wood['X'])
    if lod == 0:
        for a, b in (((x0, y0), (x1, y0)), ((x0, y1), (x1, y1)), ((x0, y0), (x0, y1)), ((x1, y0), (x1, y1))):
            P.railing(m, a, b, z, look.frame, height=0.8, posts=max(2, round((abs(a[0] - b[0]) + abs(a[1] - b[1])) / 2.2)))


def _balustrade(m, S, a, b, z, lod):
    """A stone balustrade: square posts with a cap, a solid panel and a rail between."""
    (ax, ay), (bx, by) = a, b
    L = math.hypot(bx - ax, by - ay)
    if L < 0.5:
        return
    M = Matrix.Translation((ax, ay, z)) @ kit.rot_z(math.degrees(math.atan2(by - ay, bx - ax)))
    m.box((0, -0.07, 0.04), (L, 0.07, 0.5), S.dressed, M=M)
    if lod:
        return
    m.box((0, -0.1, 0.66), (L, 0.1, 0.8), S.dressed, M=M)
    n = max(1, round(L / 2.0))
    for i in range(n + 1):
        x = L * i / n
        m.box((x - 0.13, -0.13, 0), (x + 0.13, 0.13, 0.95), S.dressed, M=M, skip=('bottom',))
        m.taper((x, 0), 0.95, 1.16, (0.34, 0.34), (0.12, 0.12), S.dark, M=M)


def _stair(m, S, cx, y, width, z, lod, cols, face=0, ramp=False, skirt=1.0):
    """A broad stone stair down from a terrace's edge, stone cheeks either side; a smooth carved slab up the middle of
    a grand one. Adds its own collision, a box a step."""
    n = max(1, math.ceil(z / 0.16) - 1)
    run, rise = 0.32, z / (n + 1)
    M = Matrix.Translation((cx, y, 0)) @ kit.rot_z(face)

    def both(lo, hi):  # a collision box turned with the stair (quarter turns only)
        c = [M @ Vector(p) for p in (lo, hi)]
        cols.append((tuple(min(c[0][k], c[1][k]) for k in range(3)), tuple(max(c[0][k], c[1][k]) for k in range(3))))

    if lod < 2:
        for i in range(n):
            lo, hi = (-width / 2, -(i + 1) * run, -skirt), (width / 2, -i * run + 0.01, z - (i + 1) * rise)
            m.box(lo, hi, S.dressed, M=M, skip=('bottom',))
            if lod == 0:
                both(lo, hi)
    for s in (-1, 1):
        x = s * (width / 2 + 0.22)
        if lod == 0:
            both((x - 0.22, -n * run - 0.1, -skirt), (x + 0.22, 0, z * 0.7))
        if lod < 2:  # the cheek: a sloping slab on a solid side
            v = [(x - 0.22, 0.02, -skirt), (x + 0.22, 0.02, -skirt), (x + 0.22, -n * run - 0.3, -skirt), (x - 0.22, -n * run - 0.3, -skirt),
                 (x - 0.22, 0.02, z + 0.16), (x + 0.22, 0.02, z + 0.16), (x + 0.22, -n * run - 0.3, 0.2), (x - 0.22, -n * run - 0.3, 0.2)]
            m.add(v, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], S.dark, smooth=False, M=M)
    if ramp and lod < 2:
        w = min(1.1, width * 0.12)
        v = [(-w, 0.02, z + 0.04), (w, 0.02, z + 0.04), (w, -n * run - 0.1, rise * 0.4), (-w, -n * run - 0.1, rise * 0.4)]
        m.add(v + [(x, yy, zz - 0.4) for x, yy, zz in v], [(0, 1, 2, 3), (0, 4, 7, 3), (1, 5, 6, 2), (2, 6, 7, 3)], S.dressed, smooth=False, M=M,
              hint=lambda c: Vector((c.x - cx, -0.2, 1)) if abs(c.x - cx) < w * 0.9 else Vector((c.x - cx, 0, 0)))


def _terrace(m, S, w, d, z, cols, lod, z0=-1.2, inset=0.0):
    """A stone terrace: dark foot, dressed body, a lip that throws a line of shadow."""
    x, y = w / 2 - inset, d / 2 - inset
    if lod < 2:
        m.box((-x - 0.14, -y - 0.14, z0), (x + 0.14, y + 0.14, min(0.22, z * 0.25)), S.base, skip=('bottom',))
        m.box((-x, -y, 0), (x, y, z - 0.16), S.face, skip=('bottom', 'top'))
        m.box((-x - 0.12, -y - 0.12, z - 0.16), (x + 0.12, y + 0.12, z), S.dressed)
    else:
        m.box((-x, -y, z0), (x, y, z), S.face, skip=('bottom',))
    if lod == 0:
        cols.append(((-x - 0.1, -y - 0.1, z0), (x + 0.1, y + 0.1, z)))


def _censer(m, at, s=1.0):
    """A bronze incense burner on three feet."""
    br = kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5)
    M = Matrix.Translation(at) @ Matrix.Scale(s, 4)
    for k in range(3):
        a = math.radians(90 + 120 * k)
        P.pole(m, M @ Vector((0.26 * math.cos(a), 0.26 * math.sin(a), 0)), M @ Vector((0.22 * math.cos(a), 0.22 * math.sin(a), 0.34)), 0.05 * s, br)
    m.lathe([(0, 0.3), (0.26, 0.32), (0.38, 0.48), (0.4, 0.66), (0.34, 0.8), (0.42, 0.86), (0.42, 0.92), (0.32, 0.92), (0.3, 0.84), (0, 0.84)], br, n=14, M=M)
    for sx in (-1, 1):
        m.box((sx * 0.4 - 0.04, -0.12, 0.86), (sx * 0.4 + 0.04, 0.12, 1.14), br, M=M)


def _bell(m, at, r=0.55):
    br = kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5)
    M = Matrix.Translation(at)
    h = r * 2.3
    m.lathe([(0.04, 0.25), (0.04, 0), (r * 0.5, -0.02), (r * 0.78, -h * 0.2), (r * 0.86, -h * 0.75), (r, -h), (r * 0.9, -h), (r * 0.74, -h * 0.7), (0, -h * 0.3)], br, n=14, M=M)
    m.lathe([(r * 0.84, -h * 0.55), (r * 0.91, -h * 0.57), (r * 0.91, -h * 0.62), (r * 0.85, -h * 0.64)], br, n=14, M=M)


def _cloth(m, x, y, z, w, h, face, cloth='#8f3a2e'):
    """A long banner hung flat on a wall from a bar."""
    fab = kit.painted('kitCloth' + cloth.lstrip('#'), cloth, scale=3, depth=0.08)
    edge = kit.painted('kitClothEdge' + P.shade(cloth, 0.6).lstrip('#'), P.shade(cloth, 0.6), scale=3, depth=0.08)
    M = Matrix.Translation((x, y, z)) @ kit.rot_z(face)
    m.box((-w / 2, -0.2, -h), (w / 2, -0.17, 0), fab, M=M)
    for zz in (0, -h - 0.14):
        m.box((-w / 2 - 0.03, -0.215, zz), (w / 2 + 0.03, -0.155, zz + 0.14), edge, M=M)
    m.box((-w / 2 - 0.2, -0.24, 0.12), (w / 2 + 0.2, -0.12, 0.22), P.timber(P.WOOD_DARK)['X'], M=M)


def _out(m, cols, top, **more):
    return m, dict({'doors': [], 'storeys': [0], 'bays': [1, 1], 'roofTop': round(top, 3), 'cols': cols}, **more)


# -- the city wall --------------------------------------------------------------------------------------

def city_wall(spec, lod=0):
    """One piece of the city wall: a dark battered foot, a lighter face leaning in, a dressed band, a walk behind a
    crenellated parapet (outside) and a low one (inside)."""
    S, m = Stones(red=spec.get('red', False)), kit.Model(_name(spec, lod))
    w, d, rnd, dk = spec['w'], spec['d'], random.Random(spec['seed']), WALL_DECK
    if lod == 2:
        m.taper((0, 0), -SKIRT, dk, (w, d + 1.4), (w, d + 0.2), S.face, skip=('bottom',))
        if spec.get('red'):  # a red wall stands on a pale foot, and keeps it however far off
            m.taper((0, 0), -SKIRT, 2.1, (w, d + 2.2), (w, d + 1.15), S.base, skip=('bottom',))
        for y0, y1, h in ((-d / 2, -d / 2 + 0.45, 1.3), (d / 2 - 0.3, d / 2, 0.8)):
            m.box((-w / 2, y0, dk), (w / 2, y1, dk + h), S.face, skip=('bottom',))
        return _out(m, None, dk)
    m.taper((0, 0), -SKIRT, 2.0, (w, d + 2.2), (w, d + 1.15), S.base, skip=('bottom',))
    m.taper((0, 0), 2.0, 2.18, (w, d + 1.3), (w, d + 1.0), S.dressed, skip=('bottom',))
    m.taper((0, 0), 2.1, dk - 0.5, (w, d + 0.9), (w, d + 0.1), S.face, skip=('bottom', 'top'))
    m.box((-w / 2, -d / 2 - 0.22, dk - 0.5), (w / 2, d / 2 + 0.22, dk - 0.22), S.dressed)
    m.box((-w / 2, -d / 2 - 0.08, dk - 0.22), (w / 2, d / 2 + 0.08, dk), S.face)
    _merlons(m, S, (-w / 2, -d / 2 - 0.08), (w / 2, -d / 2 - 0.08), dk, lod, -1)
    _merlons(m, S, (-w / 2, d / 2 + 0.08), (w / 2, d / 2 + 0.08), dk, lod, 1, t=0.32, high=0.75, tall=0)
    for s in (-1, 1):  # a buttress each side
        m.taper((0, s * (d / 2 + 0.35)), -SKIRT, dk - 0.5, (1.9, 2.2), (1.5, 0.7), S.face, skip=('bottom', 'top'))
        m.taper((0, s * (d / 2 + 0.5)), -SKIRT, 2.05, (2.2, 2.2), (2.0, 1.7), S.base, skip=('bottom',))
    if lod == 0:
        def y_at(z):
            return -(d / 2 + 0.45 - 0.4 * (z - 2.1) / (dk - 2.6))
        _odd_stones(m, S, rnd, -w / 2, w / 2, 2.3, dk - 0.6, y_at, 12)
        _odd_stones(m, S, rnd, -w / 2, w / 2, 2.3, dk - 0.6, lambda z: -y_at(z), 8, face=1)
        for x in (-w / 4, w / 4):  # stone spouts that drain the walk
            m.box((x - 0.12, -d / 2 - 0.85, dk - 0.24), (x + 0.12, -d / 2, dk - 0.06), S.dark)
    cols = [((-w / 2, -d / 2 - 0.75, -SKIRT), (w / 2, d / 2 + 0.75, dk)), ((-w / 2, -d / 2, dk), (w / 2, -d / 2 + 0.4, dk + 1.6)), ((-w / 2, d / 2 - 0.3, dk), (w / 2, d / 2, dk + 0.85))]
    return _out(m, cols, dk)


def water_gate(spec, lod=0):
    """The wall where a stream passes under it: a wide arch down into the water, closed by an iron grille."""
    S, m = Stones(), kit.Model(_name(spec, lod))
    w, d, dk, span, spring = spec['w'], spec['d'], WALL_DECK, spec['span'], 0.6
    slab, h = spring + span + 0.3, (d + 1.0) / 2
    for s in (-1, 1):
        xa, xb = sorted((s * span, s * w / 2))
        m.box((xa, -h, -SKIRT - 2), (xb, h, slab), S.face, skip=('bottom',))
        if lod < 2:
            m.box((xa if s > 0 else xa, -h - 0.2, -SKIRT - 2), (xb, h + 0.2, 0.5), S.base, skip=('bottom',))
    m.box((-w / 2, -h, slab), (w / 2, h, dk - 0.5), S.face)
    m.box((-w / 2, -h - 0.2, dk - 0.5), (w / 2, h + 0.2, dk - 0.22), S.dressed)
    m.box((-w / 2, -h, dk - 0.22), (w / 2, h, dk), S.face)
    if lod < 2:
        _arch(m, S, span, spring, slab, -h, h, lod)
        iron = P.flat('#3a3633', name='hoopIron')
        n = int(2 * span / 0.55)
        for i in range(1, n):
            x = -span + 2 * span * i / n
            m.box((x - 0.05, -0.05, -SKIRT), (x + 0.05, 0.05, spring + math.sqrt(span * span - x * x)), iron, skip=('bottom', 'top'))
        for z in (0.3, 1.8):
            m.box((-span, -0.08, z), (span, 0.08, z + 0.14), iron)
    _merlons(m, S, (-w / 2, -h), (w / 2, -h), dk, lod, -1)
    _merlons(m, S, (-w / 2, h), (w / 2, h), dk, lod, 1, t=0.32, high=0.75, tall=0)
    cols = [((min(s * span, s * w / 2), -h, -SKIRT - 2), (max(s * span, s * w / 2), h, dk)) for s in (-1, 1)]
    cols += [((-span, -h, slab - 1.0), (span, h, dk)), ((-span, -0.2, -SKIRT), (span, 0.2, slab))]
    return _out(m, cols, dk)


def wall_tower(spec, lod=0):
    """A tower on the wall: a battered stone body standing over the walk, a crenellated deck, and a timber watch house.
    'grand' (the corners) is taller, its house of two storeys."""
    S, look, m = Stones(red=spec.get('red', False)), _look(spec.get('tile')), kit.Model(_name(spec, lod))
    w, grand, rnd = spec['w'], spec['grand'], random.Random(spec['seed'])
    dk = WALL_DECK + (2.4 if grand else 1.5)
    h = w / 2
    if lod == 2:
        m.taper((0, 0), -SKIRT, dk, (w + 1.4, w + 1.4), (w, w), S.face, skip=('bottom',))
        if spec.get('red'):  # a red wall stands on a pale foot, and keeps it however far off
            m.taper((0, 0), -SKIRT, 2.5, (w + 2.2, w + 2.2), (w + 1.2, w + 1.2), S.base, skip=('bottom',))
        m.box((-h, -h, dk), (h, h, dk + 1.0), S.face, skip=('bottom',))
    else:
        m.taper((0, 0), -SKIRT, 2.4, (w + 2.2, w + 2.2), (w + 1.2, w + 1.2), S.base, skip=('bottom',))
        m.taper((0, 0), 2.4, 2.6, (w + 1.35, w + 1.35), (w + 1.1, w + 1.1), S.dressed, skip=('bottom',))
        m.taper((0, 0), 2.5, dk - 0.5, (w + 1.0, w + 1.0), (w + 0.1, w + 0.1), S.face, skip=('bottom', 'top'))
        m.box((-h - 0.3, -h - 0.3, dk - 0.5), (h + 0.3, h + 0.3, dk - 0.2), S.dressed)
        m.box((-h - 0.1, -h - 0.1, dk - 0.2), (h + 0.1, h + 0.1, dk), S.face)
        for a, b, out in (((-h, -h), (h, -h), -1), ((-h, h), (h, h), 1), ((-h, -h), (-h, h), -1), ((h, -h), (h, h), 1)):
            _merlons(m, S, a, b, dk, lod, out)
        if lod == 0:
            _odd_stones(m, S, rnd, -h, h, 2.8, dk - 0.8, lambda z: -(h + 0.5 - 0.45 * (z - 2.5) / (dk - 3)), 9)
            for x in (-w * 0.22, w * 0.22):  # arrow slits towards the country
                m.box((x - 0.14, -h - 0.42, 5.0), (x + 0.14, -h - 0.1, 6.6), P.flat('#2b2826', name='slitDark'))
                m.box((x - 0.3, -h - 0.45, 6.6), (x + 0.3, -h - 0.1, 6.85), S.dressed)
    a = w / 2 - (2.2 if grand else 2.1)
    z, hh = dk, (3.1 if grand else 2.9)
    if lod == 2:
        m.box((-a, -a, z), (a, a, z + hh), look.wall, skip=('bottom',))
    else:
        m.box((-a - 0.25, -a - 0.25, z), (a + 0.25, a + 0.25, z + 0.18), S.dressed)
        xs, ys = _storey(m, look, S, (0, 0), (a, a), 3 if grand else 2, 3 if grand else 2, z, hh, lod, door='B')
        _eaves(m, look, xs, ys, z + hh - 0.1, lod, n=2, reach=0.6)
    if grand:
        b = a - 0.85
        zz = _hip(m, look, (0, 0), (a, a), z + hh, 0.95, 0.95, lod, top=(b, b), lift=0.3, horn=0.9)
        m.box((-b, -b, zz - 0.6), (b, b, zz + 0.1), look.frame['X'], skip=('bottom',))
        if lod == 2:
            m.box((-b, -b, zz), (b, b, zz + 2.4), look.wall, skip=('bottom',))
        else:
            xs, ys = _storey(m, look, S, (0, 0), (b, b), 2, 2, zz, 2.4, lod, r=0.13)
            _eaves(m, look, xs, ys, zz + 2.3, lod, n=2, reach=0.5)
        top = _hip(m, look, (0, 0), (b, b), zz + 2.4, 1.0, 2.1, lod, ball=True)
    else:
        top = _hip(m, look, (0, 0), (a, a), z + hh, 0.95, 2.0, lod, ball=True)
    cols = [((-h - 0.5, -h - 0.5, -SKIRT), (h + 0.5, h + 0.5, dk)), ((-a, -a, dk), (a, a, top - 1.5))]
    return _out(m, cols, top)


def city_gate(spec, lod=0):
    """A gate of the city: one wide arched way through a mass of stone between two flanking bastions, a gate hall of
    two storeys over it and a watch house on each bastion. `w` 36 along the wall, the way 10 m wide and 7.4 m high."""
    S, look, m = Stones(red=spec.get('red', False)), _look(spec.get('tile')), kit.Model(_name(spec, lod))
    hw, hd, cd, side, span, spring, dk = spec['w'] / 2, spec['d'] / 2, 4.5, 7.0, 5.0, 2.4, 10.0
    slab, rnd = spring + span + 0.2, random.Random(spec['seed'])
    for s in (-1, 1):
        cx, bw = s * (side + hw) / 2, hw - side
        if lod == 2:
            m.box((min(s * span, s * hw), -hd, -3), (max(s * span, s * hw), hd, dk), S.face, skip=('bottom',))
            if spec.get('red'):
                m.taper((cx, 0), -3, 2.5, (bw + 1.6, 2 * hd + 1.6), (bw + 0.9, 2 * hd + 0.9), S.base, skip=('bottom',))
            continue
        m.taper((cx, 0), -3, 2.4, (bw + 1.6, 2 * hd + 1.6), (bw + 0.9, 2 * hd + 0.9), S.base, skip=('bottom',))
        m.taper((cx, 0), 2.4, 2.6, (bw + 1.05, 2 * hd + 1.05), (bw + 0.8, 2 * hd + 0.8), S.dressed, skip=('bottom',))
        m.taper((cx, 0), 2.5, dk - 0.5, (bw + 0.7, 2 * hd + 0.7), (bw, 2 * hd), S.face, skip=('bottom', 'top'))
        xa, xb = sorted((s * span, s * (side + 0.6)))
        m.box((xa, -cd, -3), (xb, cd, slab), S.face, skip=('bottom',))  # the way's side wall
        m.box((xa - (0.08 if s > 0 else 0), -cd - 0.1, -3), (xb + (0.08 if s < 0 else 0), cd + 0.1, 1.1), S.base, skip=('bottom',))
        x0, x1 = sorted((s * side, s * hw))
        m.box((x0 - 0.2, -hd - 0.25, dk - 0.5), (x1 + 0.2, hd + 0.25, dk - 0.2), S.dressed)
        m.box((x0, -hd - 0.05, dk - 0.2), (x1, hd + 0.05, dk), S.face)
        for y, out in ((-hd, -1), (hd, 1)):
            _merlons(m, S, (x0, y), (x1, y), dk, lod, out)
        _merlons(m, S, (s * hw, -hd), (s * hw, hd), dk, lod, s)
        if lod == 0:
            for face in (-1, 1):
                _odd_stones(m, S, rnd, x0, x1, 2.8, dk - 0.8, lambda z, f=face: f * (hd + 0.35 - 0.33 * (z - 2.5) / (dk - 3)), 8, face=face)
            for y, face in ((-hd - 0.05, 0), (hd + 0.05, 180)):
                _cloth(m, cx, y - (0.12 if face == 0 else -0.12), 8.3, 1.5, 4.6, face, spec.get('cloth', '#8f3a2e'))
    m.box((-side, -cd, slab), (side, cd, dk - 0.5), S.face)
    if lod < 2:
        m.box((-side, -cd - 0.2, dk - 0.5), (side, cd + 0.2, dk - 0.2), S.dressed)
        m.box((-side, -cd, dk - 0.2), (side, cd, dk), S.face)
        _arch(m, S, span, spring, slab, -cd, cd, lod)
        for y, out in ((-cd, -1), (cd, 1)):
            _merlons(m, S, (-side, y), (side, y), dk, lod, out)
        # The great leaves, studded, folded back along the way's walls.
        leaf = kit.decal('kitGateLeaf', P.RED_DARK, P.door(P.RED_DARK, leaves=1, planks=5, studs=True, w=256, h=320))
        for s in (-1, 1):
            P.panel(m, leaf, (s * (span - 0.11), 1.9, 2.75), 4.6, 5.3, face=-s * 90, depth=0.16, back=True)
    else:
        m.box((-side, -cd, dk - 0.5), (side, cd, dk), S.face)
    if lod == 0:
        for y in (-cd + 0.6, cd - 0.6):
            for x in (-2.9, 2.9):
                P.lantern(m, (x, y, spring + math.sqrt(span * span - x * x) + 0.02), r=0.5, paper=kits.LANTERN_RED)
    # The gate hall.
    a, b, z = (9.0, 3.3), (7.6, 2.3), dk + 0.35
    if lod < 2:
        m.box((-a[0] - 0.5, -a[1] - 0.5, dk), (a[0] + 0.5, a[1] + 0.5, z), S.dressed, skip=('bottom',))
        xs, ys = _storey(m, look, S, (0, 0), a, 5, 2, z, 3.4, lod, door='B', r=0.2)
        _eaves(m, look, xs, ys, z + 3.3, lod)
    else:
        m.box((-a[0], -a[1], dk), (a[0], a[1], z + 3.4), look.wall, skip=('bottom',))
    zz = _hip(m, look, (0, 0), a, z + 3.4, 1.15, 1.15, lod, top=b, lift=0.4)
    m.box((-b[0], -b[1], zz - 0.7), (b[0], b[1], zz + 0.1), look.frame['X'], skip=('bottom',))
    if lod < 2:
        xs, ys = _storey(m, look, S, (0, 0), b, 5, 2, zz, 2.7, lod, r=0.17)
        _eaves(m, look, xs, ys, zz + 2.6, lod, reach=0.65)
    else:
        m.box((-b[0], -b[1], zz), (b[0], b[1], zz + 2.7), look.wall, skip=('bottom',))
    top = _hip(m, look, (0, 0), b, zz + 2.7, 1.35, 2.5, lod, lift=0.5, horn=1.6, pearl=True)
    # A watch house on each bastion.
    for s in (-1, 1):
        at = (s * 14.1, 0)
        if lod < 2:
            m.box((at[0] - 2.2, -2.2, dk), (at[0] + 2.2, 2.2, dk + 0.18), S.dressed, skip=('bottom',))
            xs, ys = _storey(m, look, S, at, (1.95, 1.95), 2, 2, dk, 2.7, lod, r=0.13)
            _eaves(m, look, xs, ys, dk + 2.6, lod, n=2, reach=0.5)
        else:
            m.box((at[0] - 1.95, -1.95, dk), (at[0] + 1.95, 1.95, dk + 2.7), look.wall, skip=('bottom',))
        _hip(m, look, at, (1.95, 1.95), dk + 2.7, 0.8, 1.7, lod, horn=0.9, ball=True)
    if lod < 2:  # last, so that every colour is one the gate has had before: the lands already built keep their list of them
        for s in (-1, 1):
            for f in (-1, 1):  # the parapet's return, where the bastion stands a metre further out than the middle
                (xa, xb), (ya, yb) = sorted((s * (side - 0.18), s * (side + 0.12))), sorted((f * (cd - 0.02), f * (hd - 0.44)))
                m.box((xa, ya, dk - 0.2), (xb, yb, dk + 0.85), S.face, skip=('bottom',))
        for y, face in ((-cd, 0), (cd, 180)):
            _gate_board(m, look, y, 8.75, face)
    if lod == 0:
        _arch_feet(m, S, span, spring, -cd, cd, 1.1)
    cols = [((min(s * span, s * side), -cd, -3), (max(s * span, s * side), cd, dk)) for s in (-1, 1)]
    cols += [((min(s * side, s * hw), -hd - 0.4, -3), (max(s * side, s * hw), hd + 0.4, dk)) for s in (-1, 1)]
    cols += [((-span, -cd, slab - 0.5), (span, cd, dk)), ((-a[0], -a[1], dk), (a[0], a[1], zz + 2.7))]
    return _out(m, cols, top)


def _arch_feet(m, S, span, spring, y0, y1, foot):
    """What the dressed band round an arch stands on: its stones carried on down both sides of the mouth to the wall's foot, a
    broader one where the arch springs. Only of stones the band is made of."""
    n = max(1, round((spring - 0.3 - foot) / 0.5))
    step = (spring - 0.3 - foot) / n
    inner = span - 0.02  # not in the plane of the way's own wall: two colours in one plane flicker
    for y in (y0 - 0.07, y1 + 0.07):
        for s in (-1, 1):
            for i in range(n):
                xa, xb = sorted((s * inner, s * (span + 0.6)))
                m.box((xa, y - 0.14, foot + i * step), (xb, y + 0.14, foot + (i + 1) * step), S.dressed if i % 2 else S.dark)
            xa, xb = sorted((s * inner, s * (span + 0.72)))
            m.box((xa, y - 0.2, spring - 0.3), (xb, y + 0.2, spring + 0.02), S.dressed)


def _gate_board(m, look, y, z, face):
    """The board over a gate's arch, finished without a word on it (one model stands in more than one city): dark lacquer in a
    gilt frame, a gilt sun between gilt lozenges."""
    M = Matrix.Translation((0, y, z)) @ kit.rot_z(face)
    gilt, field = P.flat(P.BRASS, name='kitGilt'), look.roof(1)['under']
    a, b = 2.42, 0.66
    m.box((-a + 0.06, -0.16, -b + 0.06), (a - 0.06, 0.0, b - 0.06), field, M=M)
    for s in (-1, 1):
        m.box((-a, -0.24, s * (b - 0.06) - 0.06), (a, 0.0, s * (b - 0.06) + 0.06), gilt, M=M)
        m.box((s * (a - 0.06) - 0.06, -0.24, -b + 0.12), (s * (a - 0.06) + 0.06, 0.0, b - 0.12), gilt, M=M)
    flat = M @ Matrix.Rotation(math.pi / 2, 4, 'X')  # turned on an axis that looks out of the wall
    m.lathe([(0.2, 0.16), (0.2, 0.21), (0.3, 0.21), (0.3, 0.16)], gilt, n=16, M=flat, smooth=False)
    m.lathe([(0.12, 0.16), (0.09, 0.22), (0, 0.24)], gilt, n=12, M=flat)
    for s in (-1, 1):
        for cx, w, h in ((s * 1.05, 0.52, 0.2), (s * 1.78, 0.14, 0.14)):
            m.add([(cx - w, -0.16, 0), (cx, -0.16, -h), (cx + w, -0.16, 0), (cx, -0.16, h), (cx, -0.23, 0)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], gilt, smooth=False, hint=(0, -1, 0), M=M)


# -- the governor's compound ------------------------------------------------------------------------------

def great_hall(spec, lod=0):
    """A hall of state. `body` its posts' rectangle, on a terrace `w` by `d`: a pillared veranda all round, doors across
    the middle bays, lattices beside them, under one roof or ('double') two, green glazed unless `tile` says otherwise.
    `gallery`: a floor round three sides of it (cityhalls.gallery). `open`: the middle doors are a real doorway, into a hall with walls of its own (sectrooms.py furnishes it)."""
    S, look, m, cols = Stones(spec.get('white')), _look(spec.get('tile') or kits.GLAZE_GREEN), kit.Model(_name(spec, lod)), []
    w, d, (bw, bd), tiers, H, nx, ny = spec['w'], spec['d'], spec['body'], spec['tiers'], spec['post'], *spec['bays']
    tier, z = 0.9, 0.0
    edge = 0.0
    for t in range(tiers):
        z += tier
        _terrace(m, S, w, d, z, cols, lod, z0=-1.5 if t == 0 else z - tier, inset=edge)
        edge += 2.0
    edge -= 2.0
    X, Y = w / 2 - edge, d / 2 - edge
    sw = spec['stair']
    _stair(m, S, 0, -Y, sw, z, lod, cols, ramp=tiers > 1)
    _stair(m, S, 0, Y, 3.2, z, lod, cols, face=180)
    if lod < 2 and tiers > 1:
        g = sw / 2 + 0.5
        for a, b in (((-X + 0.2, -Y + 0.2), (-g, -Y + 0.2)), ((g, -Y + 0.2), (X - 0.2, -Y + 0.2)), ((-X + 0.2, Y - 0.2), (-2.1, Y - 0.2)), ((2.1, Y - 0.2), (X - 0.2, Y - 0.2)),
                     ((-X + 0.2, -Y + 0.2), (-X + 0.2, Y - 0.2)), ((X - 0.2, -Y + 0.2), (X - 0.2, Y - 0.2))):
            _balustrade(m, S, a, b, z, lod)
    hx, hy, v = bw / 2, bd / 2, 1.9
    ix, iy = hx - v, hy - v
    top = z + H
    opens = spec.get('open') and lod < 2
    m.windows = [] if opens else None
    way_in = (0.0, 2 * ix / nx * 0.82, min(3.3, H - 0.75))
    walls = []
    if lod < 2:
        xs, ys = _posts(m, look, S, (0, 0), (hx, hy), nx, ny, z, top, 0.24, lod)
        _eaves(m, look, xs, ys, top - 0.1, lod, reach=0.95)
        if opens:
            walls = _walls(m, look, (ix, iy), z, top + 0.3, way_in)
            if spec.get('gallery'):
                walls += cityhalls.gallery_cols(ix - WALL, -iy + WALL, iy - WALL, z)
        else:
            m.box((-ix, -iy, z), (ix, iy, top + 0.3), look.wall, skip=('bottom', 'top'))
        m.box((-hx, -hy, top - 0.08), (hx, hy, top), look.wood['X'])  # the veranda's ceiling
        bx = 2 * ix / nx
        doors = {i for i in range(nx) if abs(i - (nx - 1) / 2) <= 1.1}
        for i in range(nx + 1):
            for y in (-iy, iy):
                m.box((-ix + bx * i - 0.14, y - 0.12, z), (-ix + bx * i + 0.14, y + 0.12, top), look.frame['Z'], skip=('bottom', 'top'))
        for i in range(nx):
            x = -ix + bx * (i + 0.5)
            if i in doors:
                if not (opens and i == nx // 2):
                    P.panel(m, look.door, (x, -iy, z + 1.75), bx * 0.82, 3.3, depth=0.1)
                if H > 4.6:
                    _pane(m, look, (x, -iy, z + 3.4 + (H - 3.7) / 2), bx * 0.82, H - 4.0, depth=0.06)
            else:
                _pane(m, look, (x, -iy, z + H * 0.5), bx * 0.78, H * 0.52, depth=0.08)
                if lod == 0:  # the dado under the lattice
                    m.box((x - bx * 0.39, -iy - 0.1, z + 0.15), (x + bx * 0.39, -iy, z + H * 0.21), look.wood['X'])
            if i == nx // 2:
                P.panel(m, look.door, (x, iy, z + 1.5), min(bx * 0.82, 2.6), 2.8, face=180, depth=0.1)
            else:
                _pane(m, look, (x, iy, z + H * 0.5), bx * 0.7, H * 0.45, face=180, depth=0.08)
        by = 2 * iy / ny
        for j in range(ny):
            for s in (-1, 1):
                _pane(m, look, (s * ix, -iy + by * (j + 0.5), z + H * 0.5), by * 0.7, H * 0.45, face=s * 90, depth=0.08)
        if lod == 0:
            for x in (xs[nx // 2 - 1], xs[(nx + 1) // 2 + 1] if nx % 2 else xs[nx // 2 + 1]):
                P.lantern(m, (x, -hy - 0.55, top - 0.5), r=0.42, paper=kits.LANTERN_RED)
    else:
        m.box((-ix, -iy, z), (ix, iy, top + 0.3), look.wall, skip=('bottom', 'top'))
    if spec['double']:
        ux, uy = hx - 3.4, hy - 3.2
        zz = _hip(m, look, (0, 0), (hx, hy), top, 1.6, 2.3, lod, top=(ux, uy), lift=0.5, horn=1.5)
        m.box((-ux, -uy, zz - 1.0), (ux, uy, zz + 0.12), look.frame['X'], skip=('bottom',))
        uh = 2.3
        if lod < 2:
            xs, ys = _storey(m, look, S, (0, 0), (ux, uy), nx, max(2, ny - 1), zz, uh, lod, r=0.2, win=(0.78, 0.42))
            _eaves(m, look, xs, ys, zz + uh - 0.1, lod, reach=0.9)
            P.panel(m, look.sign, (0, -uy - 0.1, zz + uh * 0.5), 4.4, 1.5, depth=0.16)
        else:
            m.box((-ux, -uy, zz), (ux, uy, zz + uh), look.wall, skip=('bottom',))
        ridge = _hip(m, look, (0, 0), (ux, uy), zz + uh, 1.9, 4.4, lod, lift=0.7, horn=2.2, pearl=True)
    else:
        ridge = _hip(m, look, (0, 0), (hx, hy), top, 1.4, 3.4, lod, lift=0.5, horn=1.6, pearl=True)
        if lod < 2:
            P.panel(m, look.sign, (0, -hy - 0.22, top - 0.85), 2.8, 0.85, depth=0.1)
    if lod == 0:
        for s in (-1, 1):  # incense burners either side of the stair
            at = (s * (sw / 2 + 2.2), -Y + 1.2 if tiers > 1 else -Y + 0.9, z)
            if tiers > 1:
                _censer(m, at, 1.25)
                cols.append(((at[0] - 0.5, at[1] - 0.5, z), (at[0] + 0.5, at[1] + 0.5, z + 1.3)))
        cols += [*walls, ((-ix, -iy, top - 0.3), (ix, iy, top))] if opens else [((-ix, -iy, z), (ix, iy, top))]
        cols += [((x - 0.26, y - 0.26, z), (x + 0.26, y + 0.26, top)) for x in [-hx + 2 * hx * i / nx for i in range(nx + 1)] for y in (-hy, hy)]
    return _out(m, cols, ridge, **(_inside((ix, iy), z, top, way_in, [z, z + cityhalls.UP] if spec.get('gallery') else [z], m.windows) if opens else {}))


def hall_gate(spec, lod=0):
    """The governor's gate: five bays under one green roof, a gatekeeper's room at each end and three pairs of studded
    doors between them, standing open on the court."""
    S, look, m, cols = Stones(), _look(kits.GLAZE_GREEN), kit.Model(_name(spec, lod)), []
    w, d, ph, H = spec['w'], spec['d'], 0.45, 4.6
    hx, hy, top = w / 2 - 0.4, d / 2 - 0.8, ph + H
    _terrace(m, S, w, d, ph, cols, lod)
    _stair(m, S, 0, -d / 2, w * 0.6, ph, lod, cols)
    _stair(m, S, 0, d / 2, w * 0.6, ph, lod, cols, face=180)
    bx = 2 * hx / 5
    if lod == 2:
        for s in (-1, 1):
            xa, xb = sorted((s * bx * 1.5, s * hx))
            m.box((xa, -hy, ph), (xb, hy, top), look.wall, skip=('bottom',))
        m.box((-hx, -0.2, ph + 3.1), (hx, 0.2, top), look.wall)
    else:
        xs, ys = _posts(m, look, S, (0, 0), (hx, hy), 5, 2, ph, top, 0.22, lod)
        _eaves(m, look, xs, ys, top - 0.1, lod, reach=0.85)
        for s in (-1, 1):
            xa, xb = sorted((s * bx * 1.5, s * (hx - 0.05)))
            m.box((xa, -hy + 0.1, ph), (xb, hy - 0.1, top - 0.05), look.wall, skip=('bottom',))
            xc = (xa + xb) / 2
            for y, face in ((-hy + 0.1, 0), (hy - 0.1, 180)):
                P.panel(m, look.window, (xc, y, ph + H * 0.52), bx * 0.66, H * 0.42, face=face, depth=0.08)
            P.panel(m, look.window, (s * (hx - 0.05), 0, ph + H * 0.52), hy, H * 0.42, face=s * 90, depth=0.08)
        leaf = kit.decal('kitGateLeaf', P.RED_DARK, P.door(P.RED_DARK, leaves=1, planks=5, studs=True, w=256, h=320))
        dw, dh = bx * 0.72, 3.1
        for i in (-1, 0, 1):
            x = i * bx
            for s in (-1, 1):
                xa, xb = sorted((x + s * dw / 2, x + s * bx / 2))
                m.box((xa, -0.14, ph), (xb, 0.14, ph + dh), look.frame['Z'])
                P.panel(m, leaf, (x + s * (dw / 2 - 0.06), 0.14 + dw / 4, ph + dh / 2), dw / 2, dh - 0.05, face=-s * 90, depth=0.09, back=True)
        m.box((-1.5 * bx, -0.14, ph + dh), (1.5 * bx, 0.14, top - 0.4), look.wall)
        m.box((-1.5 * bx, -0.18, ph + dh), (1.5 * bx, 0.18, ph + dh + 0.24), look.frame['X'])
        P.panel(m, look.sign, (0, -hy - 0.22, top - 0.9), 3.0, 0.9, depth=0.1)
        if lod == 0:
            for x in (-bx * 1.5, bx * 1.5):
                P.lantern(m, (x, -hy - 0.5, top - 0.5), r=0.38, paper=kits.LANTERN_RED)
            for s in (-1, 1):  # drum stones either side of the middle door
                P.ball(m, (s * (bx / 2), -0.75, ph + 0.62), 0.5, S.dressed, n=12, squash=(0.45, 1, 1), rings=8)
                m.box((s * (bx / 2) - 0.3, -1.2, ph), (s * (bx / 2) + 0.3, -0.3, ph + 0.16), S.dark)
    if lod == 0:
        for s in (-1, 1):
            xa, xb = sorted((s * bx * 1.5, s * hx))
            cols.append(((xa, -hy, ph), (xb, hy, top)))
            for i in (-1, 0, 1):
                xa, xb = sorted((i * bx + s * dw / 2, i * bx + s * bx / 2))
                cols.append(((xa, -0.2, ph), (xb, 0.2 + dw / 2, top)))
    ridge = _hip(m, look, (0, 0), (hx, hy), top, 1.3, 2.9, lod, lift=0.45, horn=1.5, pearl=True)
    return _out(m, cols, ridge)


# -- the wards' own landmarks --------------------------------------------------------------------------------

def bell_tower(spec, lod=0):
    """A ward's tower on a stone terrace: two closed storeys with lattices, each under its own eaves, and an open belfry
    with a bronze bell under a pointed roof."""
    S, look, m, cols = Stones(), _look(), kit.Model(_name(spec, lod)), []
    z = 1.2
    _terrace(m, S, spec['w'], spec['d'], z, cols, lod)
    _stair(m, S, 0, -spec['d'] / 2, 2.6, z, lod, cols)
    a = 3.7
    base = z
    for s, h in enumerate((3.9, 3.3, 2.9)):
        half = (a, a)
        last = s == 2
        if lod == 2:
            m.box((-a, -a, z), (a, a, z + h), look.wall if not last else look.frame['Z'], skip=('bottom',))
        else:
            xs, ys = _storey(m, look, S, (0, 0), half, 3, 3, z, h, lod, door='F' if s == 0 else None, r=0.2 - 0.02 * s, solid=not last)
            _eaves(m, look, xs, ys, z + h - 0.32, lod, n=2, reach=0.5)
            if last and lod == 0:
                m.box((-a, -0.12, z + h - 0.55), (a, 0.12, z + h - 0.3), look.frame['X'])
                _bell(m, (0, 0, z + h - 0.8), 0.62)
        if last:
            top = _hip(m, look, (0, 0), half, z + h, 1.25, 2.9, lod, lift=0.5, horn=1.4, ball=True)
        else:
            b = a - 0.75
            zz = _hip(m, look, (0, 0), half, z + h, 1.1, 0.95, lod, top=(b + 0.25, b + 0.25), lift=0.35, horn=1.1)
            m.box((-b, -b, zz - 0.7), (b, b, zz + 0.1), look.frame['X'], skip=('bottom',))
            if lod < 2:
                _balcony(m, look, (0, 0), (b, b), zz + 0.16, lod, out=0.6)
            z, a = zz + 0.16, b
    if lod == 0:
        for x in (-1.5, 1.5):
            P.lantern(m, (x, -4.3, base + 3.5), r=0.3, paper=kits.LANTERN_RED)
        cols.append(((-3.7, -3.7, base), (3.7, 3.7, top - 3)))
    return _out(m, cols, top)


def shrine(spec, lod=0):
    """A raised shrine: an open pavilion of twelve lacquered posts on a terrace, two roofs to a gilt finial, and inside
    a spirit tablet on a stone altar with incense before it."""
    S, look, m, cols = Stones(spec.get('white')), _look(spec.get('tile') or (kits.GLAZE_GREEN if spec.get('green') else None)), kit.Model(_name(spec, lod)), []
    z, a, H = spec.get('rise', 0.9), spec['body'] / 2, 3.0
    _terrace(m, S, spec['w'], spec['d'], z, cols, lod)
    _stair(m, S, 0, -spec['d'] / 2, 2.4, z, lod, cols)
    if lod == 2:
        for x in (-a, a):
            for y in (-a, a):
                m.box((x - 0.15, y - 0.15, z), (x + 0.15, y + 0.15, z + H), look.frame['Z'], skip=('bottom', 'top'))
    else:
        xs, ys = _posts(m, look, S, (0, 0), (a, a), 3, 3, z, z + H, 0.15, lod)
        _eaves(m, look, xs, ys, z + H - 0.1, lod, n=2, reach=0.6)
        m.box((-a, -a, z + H - 0.06), (a, a, z + H), look.wood['X'])
        if lod == 0:
            for p, q in (((-a, -a), (-a, a)), ((a, -a), (a, a)), ((-a, a), (a, a)), ((-a, -a), (xs[1], -a)), ((xs[2], -a), (a, -a))):
                P.railing(m, p, q, z, look.frame, height=0.7, posts=1)
            # The altar, its tablet, and offerings.
            m.box((-1.0, a - 2.0, z), (1.0, a - 1.2, z + 0.85), S.dressed, skip=('bottom',))
            m.box((-1.12, a - 2.1, z + 0.85), (1.12, a - 1.1, z + 0.97), S.dark)
            tab = kit.decal('kitTablet', P.RED_DARK, P.board(P.RED_DARK))
            m.box((-0.5, a - 1.55, z + 0.97), (0.5, a - 1.25, z + 1.12), look.frame['X'])
            P.panel(m, tab, (0, a - 1.36, z + 1.72), 0.7, 1.2, depth=0.09, back=True)
            for x in (-0.75, 0.75):
                P.lantern(m, (x * 1.7, a - 1.4, z + H - 0.1), r=0.24, paper=kits.LANTERN_RED)
                P.jar(m, (x, a - 1.75, z + 0.97), scale=0.4, body='#3f4a52')
            for k in range(4):
                P.ball(m, (-0.21 + 0.14 * k, a - 1.85, z + 1.04), 0.075, P.flat(kits.FRUIT[k % 2]), n=6, rings=4)
            _censer(m, (0, a - 2.9, z), 0.75)
            cols.append(((-1.1, a - 2.1, z), (1.1, a - 1.1, z + 1.9)))
            cols.append(((-0.35, a - 3.25, z), (0.35, a - 2.55, z + 0.9)))
            for p0, p1 in (((-a - .1, -a), (-a + .1, a)), ((a - .1, -a), (a + .1, a)), ((-a, a - .1), (a, a + .1)), ((-a, -a - .1), (xs[1], -a + .1)), ((xs[2], -a - .1), (a, -a + .1))):
                cols.append(((p0[0], p0[1], z), (p1[0], p1[1], z + 0.8)))
    if spec.get('double', True):
        b = a * 0.62
        zz = _hip(m, look, (0, 0), (a, a), z + H, 1.0, 1.15, lod, top=(b, b), lift=0.4, horn=1.1)
        m.box((-b, -b, zz - 0.7), (b, b, zz + 0.75), look.frame['X'], skip=('bottom',))
        if lod < 2:
            for face in (0, 90, 180, 270):
                c = kit.rot_z(face) @ Vector((0, -b, zz + 0.36))
                P.panel(m, look.window, tuple(c), b * 1.6, 0.5, face=face, depth=0.05)
        top = _hip(m, look, (0, 0), (b, b), zz + 0.75, 1.05, 1.95, lod, lift=0.4, horn=1.1, ball=True)
    else:
        top = _hip(m, look, (0, 0), (a, a), z + H, 1.0, 2.2, lod, lift=0.4, horn=1.1, ball=True)
    return _out(m, cols, top)


def terrace(spec, lod=0):
    """A plain stone terrace with a stair: what the pagoda and the cultivators' hall stand on."""
    S, m, cols = Stones(), kit.Model(_name(spec, lod)), []
    _terrace(m, S, spec['w'], spec['d'], 1.2, cols, lod)
    _stair(m, S, 0, -spec['d'] / 2, 4.0, 1.2, lod, cols)
    if lod < 2:
        x, y, g = spec['w'] / 2 - 0.15, spec['d'] / 2 - 0.15, 2.45
        for a, b in (((-x, -y), (-g, -y)), ((g, -y), (x, -y)), ((-x, y), (x, y)), ((-x, -y), (-x, y)), ((x, -y), (x, y))):
            _balustrade(m, S, a, b, 1.2, lod)
    return _out(m, cols, 1.2)


def well(spec, lod=0):
    """A ward's well: a round stone curb on a flagged square, a tiled roof on four posts, the windlass and its bucket."""
    S, look, m = Stones(), kits.Look(1), kit.Model(_name(spec, lod))
    m.box((-2.6, -2.6, -0.6), (2.6, 2.6, 0.12), S.dressed, skip=('bottom',))
    m.lathe([(1.15, 0.1), (1.1, 0.75), (1.2, 0.78), (1.2, 0.92), (0.85, 0.92), (0.85, 0.2)], S.face, n=14 if lod == 0 else 8, smooth=False)
    m.lathe([(0.85, 0.35), (0, 0.35)], P.flat('#2e3b40', name='vatWater'), n=14 if lod == 0 else 8, hint=(0, 0, 1))
    xs, ys = _posts(m, look, S, (0, 0), (2.05, 2.05), 1, 1, 0.12, 2.7, 0.12, lod)
    if lod == 0:
        _eaves(m, look, xs, ys, 2.62, lod, n=2, reach=0.5)
        P.pole(m, (-2.0, 0, 1.75), (2.0, 0, 1.75), 0.09, look.wood['X'], n=8)
        for x in (-2.0, 2.0):
            m.box((x - 0.08, -0.08, 0.12), (x + 0.08, 0.08, 1.95), look.frame['Z'], skip=('bottom',))
        m.box((-0.02, -0.02, 1.15), (0.02, 0.02, 1.75), look.wood['Z'])
        m.lathe([(0, 0.94), (0.15, 0.94), (0.2, 1.22), (0.17, 1.22), (0.13, 1.0), (0, 1.0)], look.wood['Z'], n=10)
    top = _hip(m, look, (0, 0), (2.05, 2.05), 2.7, 0.75, 1.5, max(lod, 1), lift=0.3, horn=0.8)
    cols = [((-1.15, -1.15, 0), (1.15, 1.15, 0.95))] + [((x - 0.14, y - 0.14, 0), (x + 0.14, y + 0.14, 2.7)) for x in xs for y in ys]
    return _out(m, cols, top)


def chimney(spec, lod=0):
    """A kiln's chimney: a square stack of sooty brick in three steps, iron bands, a capped mouth."""
    S, m = Stones(), kit.Model(_name(spec, lod))
    brick = P.stone(0.5, 0.2, hexcol='#8a6a58', joint='#5a4a40')
    z, w = -1.0, spec['w']
    for top, w1 in ((1.2, w * 0.98), (6.5, w * 0.78), (13.2, w * 0.6)):
        m.taper((0, 0), z, top, (w, w), (w1, w1), brick if z > 0 else S.base, skip=('bottom',))
        if lod < 2:
            m.box((-w1 / 2 - 0.08, -w1 / 2 - 0.08, top - 0.12), (w1 / 2 + 0.08, w1 / 2 + 0.08, top + 0.1), S.dressed)
        z, w = top, w1 - 0.1
    m.box((-w / 2 - 0.16, -w / 2 - 0.16, 13.3), (w / 2 + 0.16, w / 2 + 0.16, 13.6), S.dressed)
    m.box((-w / 2 + 0.1, -w / 2 + 0.1, 13.6), (w / 2 - 0.1, w / 2 - 0.1, 14.0), P.flat('#2b2826', name='slitDark'))
    if lod == 0:
        iron = P.flat('#3a3633', name='hoopIron')
        for z, b in ((4.0, 2.36), (8.6, 1.82), (10.8, 1.66)):
            m.box((-b / 2, -b / 2, z), (b / 2, b / 2, z + 0.12), iron)
        P.panel(m, kit.decal('kitKilnDoor', P.WOOD_DARK, P.door(P.WOOD_DARK, leaves=1, planks=3, ring=True)), (0, -1.3, 0.62), 0.9, 1.15, depth=0.08)
    h = spec['w'] / 2
    return _out(m, [((-h, -h, -1), (h, h, 14))], 14.0)


def dye_rack(spec, lod=0):
    """A dyer's drying rack: a tall timber frame with lengths of fresh-dyed cloth hung over its rails."""
    look, m, rnd = kits.Look(1), kit.Model(_name(spec, lod)), random.Random(spec['seed'])
    L, wood = spec['w'] / 2, P.timber(P.WOOD_DARK)
    for x in (-L + 0.15, 0, L - 0.15):
        m.box((x - 0.09, -0.09, -0.5), (x + 0.09, 0.09, 4.5), wood['Z'], skip=('bottom',))
        if lod == 0:
            for s in (-1, 1):
                m.strut((x, s * 0.9, 0), (x, 0, 2.2), 0.08, 0.08, wood['Y'])
    for z in (4.35, 2.3):
        m.box((-L, -0.06, z), (L, 0.06, z + 0.12), wood['X'])
    for z, n, ln in ((4.48, 5, 3.5), (2.42, 4, 1.7)):
        for i in range(n):
            if z < 3 and i % 2:
                continue
            c = rnd.choice(('#7a3b34', '#3f5873', '#5d6b4a', '#a8864a'))
            fab = kit.painted('kitCloth' + c.lstrip('#'), c, scale=3, depth=0.08)
            x = -L + (i + 0.5) * 2 * L / n
            w, drop = L / n * rnd.uniform(0.72, 0.88), ln * rnd.uniform(0.75, 1)
            for s in (-1, 1):
                dd = drop * (1 if s < 0 else rnd.uniform(0.6, 0.95))
                k = 6 if lod == 0 else 1
                v = [(x - w + 2 * w * j / k, s * ((0.12 + (0.05 * math.sin(j * 2.1 + i) + 0.09 if q else 0)) if z > 3 else 0.075), z + 0.02 - dd * q) for q in (0, 1) for j in range(k + 1)]
                for h in (1, -1):
                    m.add(v, [(j, j + 1, k + 2 + j, k + 1 + j) for j in range(k)], fab, smooth=True, hint=(0, s * h, 0))
    return _out(m, [((x - 0.15, -0.3, 0), (x + 0.15, 0.3, 4.5)) for x in (-L + 0.15, 0, L - 0.15)], 4.5)


def dye_vat(spec, lod=0):
    """A coopered dyer's vat with dye in it and a stirring pole."""
    m, wood = kit.Model(_name(spec, lod)), P.timber(P.WOOD)
    n, dye = (16 if lod == 0 else 8), spec['dye']
    m.lathe([(1.05, -0.2), (1.15, 1.1), (1.04, 1.1), (1.0, 0.8)], wood['Z'], n=n, smooth=False)
    m.lathe([(1.02, 0.88), (0, 0.88)], kit.painted('dye' + dye.lstrip('#'), dye, scale=2, depth=0.06, rough=0.3), n=n, hint=(0, 0, 1))
    if lod == 0:
        iron = P.flat('#3a3633', name='hoopIron')
        for z, r in ((0.2, 1.085), (0.85, 1.135)):
            m.lathe([(r, z), (r + 0.025, z), (r + 0.025, z + 0.08), (r, z + 0.08)], iron, n=n, smooth=False, loop=True)
        P.pole(m, (0.25, 0.1, 0.5), (1.15, 0.75, 1.95), 0.035, wood['Z'])
    return _out(m, [((-0.95, -0.95, 0), (0.95, 0.95, 1.1))], 1.1)


def array(spec, lod=0):
    """The Teleportation Array: two round steps of dressed stone, rings and eight spokes of jade let into the floor, a
    jade heart, and four carved pillars at the corners of its square. The jade is lit from inside at evening."""
    S, m = Stones(), kit.Model(_name(spec, lod))
    n, r = (40 if lod == 0 else 20 if lod == 1 else 12), 9.0
    jade = kit.painted('lanternPaper8fc9b8', '#8fc9b8', scale=4, depth=0.12)
    m.lathe([(r + 0.1, -1.0), (r + 0.1, 0.4), (r - 0.02, 0.4)], S.base, n=n, smooth=False)
    m.lathe([(r, 0.4), (r - 0.6, 0.42), (r - 0.6, 0.8), (r - 1.2, 0.82), (r - 1.2, 1.2), (0, 1.2)], S.dressed, n=n, smooth=False)
    cols = [((-r * 0.71, -r * 0.71, -1), (r * 0.71, r * 0.71, 1.2))]
    if lod < 2:
        for ra, rb in ((6.6, 7.0), (4.2, 4.45), (1.5, 1.75)):
            m.lathe([(ra, 1.2), (ra, 1.225), (rb, 1.225), (rb, 1.2)], jade, n=n, smooth=False)
        for k in range(8):
            M = kit.rot_z(45 * k)
            m.box((1.75, -0.07, 1.19), (6.6, 0.07, 1.222), jade, M=M, skip=('bottom',))
            if lod == 0:  # a diamond of jade where each spoke meets the middle ring
                m.box((-0.3, -0.3, 1.19), (0.3, 0.3, 1.232), jade, M=M @ Matrix.Translation((5.5, 0, 0)) @ kit.rot_z(45), skip=('bottom',))
        m.lathe([(0.75, 1.2), (0.85, 1.5), (0.6, 1.75), (0, 1.78)], S.dark, n=12, smooth=False)
        P.ball(m, (0, 0, 2.35), 0.5, jade, n=14, rings=8)
    for k in range(4):
        M = kit.rot_z(45 + 90 * k)
        # Steps on the four sides, and the pillars at the four corners, 11 m out each way.
        x, y = (11 if k in (0, 3) else -11), (11 if k in (0, 1) else -11)
        m.box((x - 0.8, y - 0.8, -1), (x + 0.8, y + 0.8, 0.5), S.base, skip=('bottom',))
        m.taper((x, y), 0.5, 4.1, (1.15, 1.15), (0.85, 0.85), S.dressed, skip=('bottom',))
        m.box((x - 0.6, y - 0.6, 4.1), (x + 0.6, y + 0.6, 4.35), S.dark)
        if lod < 2:
            P.ball(m, (x, y, 4.72), 0.38, jade, n=10, rings=6)
        if lod == 0:
            for f in (0, 90, 180, 270):
                m.box((-0.12, -0.56, 1.1), (0.12, -0.4, 3.7), jade, M=Matrix.Translation((x, y, 0)) @ kit.rot_z(f))
        cols.append(((x - 0.75, y - 0.75, 0), (x + 0.75, y + 0.75, 4.4)))
    return _out(m, cols, 5.1)


RECIPES = {'cityWall': city_wall, 'waterGate': water_gate, 'wallTower': wall_tower, 'cityGate': city_gate, 'hall': great_hall, 'hallGate': hall_gate,
           'bellTower': bell_tower, 'shrine': shrine, 'terrace': terrace, 'well': well, 'chimney': chimney, 'dyeRack': dye_rack, 'dyeVat': dye_vat, 'array': array, 'bridge': bridges.bridge}

# name, w (along the front), d, and what the recipe needs. FoothillsLandmarks.cs puts each where the layout wants it.
LANDMARKS = [
    ('cityWall', 18.0, 5.0, {'land': 'cityWall'}),
    ('cityWaterGate', 18.0, 5.0, {'land': 'waterGate', 'span': 6.0}),
    ('cityWallTower', 9.9, 9.9, {'land': 'wallTower', 'grand': False}),
    ('cityCornerTower', 11.0, 11.0, {'land': 'wallTower', 'grand': True}),
    ('cityGateGrand', 36.0, 11.0, {'land': 'cityGate'}),
    ('govGreatHall', 50.0, 26.0, {'land': 'hall', 'body': (42.0, 18.0), 'tiers': 2, 'post': 5.2, 'bays': (9, 4), 'stair': 11.0, 'double': True}),
    ('govOuterHall', 32.0, 12.0, {'land': 'hall', 'body': (29.0, 9.6), 'tiers': 1, 'post': 4.4, 'bays': (7, 2), 'stair': 7.0, 'double': False}),
    ('govGate', 24.0, 8.0, {'land': 'hallGate'}),
    ('wardBellTower', 11.0, 11.0, {'land': 'bellTower'}),
    ('wardShrine', 9.0, 9.0, {'land': 'shrine', 'body': 6.0}),
    ('govPavilion', 6.0, 6.0, {'land': 'shrine', 'body': 4.4, 'rise': 0.5, 'double': False, 'green': True}),
    ('terraceSquare', 14.0, 14.0, {'land': 'terrace'}),
    ('terraceWide', 22.0, 14.0, {'land': 'terrace'}),
    ('wardWell', 5.2, 5.2, {'land': 'well'}),
    ('kilnChimney', 2.6, 2.6, {'land': 'chimney'}),
    ('dyeRack', 10.0, 0.4, {'land': 'dyeRack'}),
    ('dyeVatBlue', 2.4, 2.4, {'land': 'dyeVat', 'dye': '#33506b'}),
    ('dyeVatRed', 2.4, 2.4, {'land': 'dyeVat', 'dye': '#7a3029'}),
    ('teleportArray', 23.6, 23.6, {'land': 'array'}),
    *bridges.load(),
]

import sect  # noqa: E402  (the sect and the city's great buildings are built from the shapes above)
import cityhalls  # noqa: E402
RECIPES.update(sect.RECIPES, **cityhalls.RECIPES)
LANDMARKS += sect.MODELS + cityhalls.MODELS


def landmark(spec, lod=0):
    return RECIPES[spec['land']](spec, lod)
