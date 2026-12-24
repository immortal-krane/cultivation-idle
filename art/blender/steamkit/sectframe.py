"""How the sects' later houses are put together (lampsect2.py, starsect.py, bloodsect.py, azuremore.py): one description of a house,
its walls storey by storey, from which both the outside (`raised`) and the rooms (`Nest`) are made, so that the two always fit.

  shape(...)   where the walls stand, how high each storey is, what it stands on, how its roofs go
  raised(...)  draws it: what it stands on, its storeys, eaves and roofs. What makes it that one house is added by its own recipe
  Nest(...)    its rooms: a door, a floor a wing, straight stairs along the back and the front wall by turns
               (insides.py cuts them out of the closed house), and the way from the door to every place somebody may be

All heights from the ground, front to -y. The parts are landmarks.py's and lampsect.py's. Nothing here is a building."""
import heapq
import math
import random
from types import SimpleNamespace as NS

import numpy as np
from mathutils import Matrix, Vector

import kit
import lampsect as LS
import landmarks as L
import parts as P
from insides import WALLS, House, roof_end, storey_windows
from lamprooms import use  # noqa: F401  (what one can use has a name, a verb, a place and where one stands to it)

SLOPE = math.tan(math.radians(37.6))
DOOR = (1.9, 2.5)


def shape(w, d, floors, g=0.6, base='terrace', at=(0.0, 0.0), stair=3.0, roof=None, z0=-1.2, door=DOOR, walk=None, ramp=False):
    """floors: a dict each: half (half width, half depth), bays, h, and for all but the last skirt (reach, rise) of the roof round the
    next. roof: reach, rise, and landmarks._hip's own words. base: 'terrace', 'deck' (posts over water, its top at g - 0.32),
    'collar' (on a needle of rock). walk: how far out posts stand round the lowest storey, under its eaves."""
    return NS(w=w, d=d, floors=[dict({'win': (0.62, 0.46), 'r': 0.15}, **f) for f in floors], g=g, base=base, at=at, stair=stair, roof=dict({'reach': 1.4, 'rise': 2.2}, **(roof or {})),
              z0=z0, door=door, walk=walk, ramp=ramp)


def levels(sh):
    """Each storey's numbers: where its walls begin outside (z), and its room's floor and ceiling (floor, top)."""
    out, z, last = [], sh.g, None
    for f in sh.floors:
        hx, hy = f['half']
        if last:
            same = last['half'] == f['half']
            z = z + last['h'] if same else roof_end(z + last['h'], last['half'][1], *last['skirt'], top=hy)
        floor = sh.g if not last else z + 0.03 if last['half'] == f['half'] else z - 0.4
        cy = sh.at[1]
        out.append(NS(z=z, h=f['h'], half=(hx, hy), bays=f.get('bays', (1, 1)), win=f['win'], floor=floor, top=z + f['h'] - 0.4, x=hx - 0.26, y0=cy - hy + 0.26, y1=cy + hy - 0.26))
        last = f
    return out


def slits(f, v, at=(0.0, 0.0), door=None):
    """The narrow lights of a storey of stone, as insides.storey_windows gives a timber one's. f['slits']: how many a side
    (front and back, left and right), and each one's width and height. High up: nobody looks in."""
    out, (cx, cy), (hx, hy), (nx, ny, w, h) = [], at, v.half, f.get('slits') or (0, 0, 0, 0)
    z = v.z + v.h * 0.66
    for i in range(nx):
        x = cx - hx + 2 * hx * (i + 0.5) / nx
        for side, y, face in (('F', cy - hy + 0.05, 0), ('B', cy + hy - 0.05, 180)):
            if not (door == side and abs(x) < 1.7):
                out.append([x, y, z, w, h, face])
    for j in range(ny):
        out += [[x, cy - hy + 2 * hy * (j + 0.5) / ny, z, w, h, face] for x, face in ((cx + hx - 0.05, 90), (cx - hx + 0.05, -90))]
    return out


# -- the outside ------------------------------------------------------------------------------------------------

def block(m, look, S, sh, f, v, lod, door=None):
    """A storey of stone: a heavier foot, corners of dressed blocks, a band on top, and narrow lights."""
    (cx, cy), (hx, hy), z, h = sh.at, v.half, v.z, v.h
    m.box((cx - hx + 0.06, cy - hy + 0.06, z), (cx + hx - 0.06, cy + hy - 0.06, z + h), f.get('mat') or S.face, skip=('bottom',))
    w, dh = sh.door
    for x0, x1 in ((cx - hx - 0.06, -w / 2 - 0.34), (w / 2 + 0.34, cx + hx + 0.06)) if door else ((cx - hx - 0.06, cx + hx + 0.06),):
        m.box((x0, cy - hy - 0.06, z), (x1, cy - hy + 0.1, z + 0.5), S.base, skip=('bottom',))
    m.box((cx - hx - 0.06, cy + hy - 0.1, z), (cx + hx + 0.06, cy + hy + 0.06, z + 0.5), S.base, skip=('bottom',))
    for s in (-1, 1):
        a, b = sorted((cx + s * (hx - 0.1), cx + s * (hx + 0.06)))
        m.box((a, cy - hy + 0.1, z), (b, cy + hy - 0.1, z + 0.5), S.base, skip=('bottom',))
    m.box((cx - hx - 0.1, cy - hy - 0.1, z + h - 0.62), (cx + hx + 0.1, cy + hy + 0.1, z + h - 0.3), S.dressed)
    if lod == 0:  # corners: long and short, by turns
        n = max(2, int((h - 1.2) / 0.42))
        for k in range(n):
            z0, long = z + 0.5 + (h - 1.12) * k / n, 0.62 if k % 2 else 0.4
            for sx in (-1, 1):
                for sy in (-1, 1):
                    a, b = sorted((cx + sx * (hx - long), cx + sx * (hx - 0.02)))
                    c, d = sorted((cy + sy * (hy - (1.02 - long)), cy + sy * (hy - 0.02)))
                    m.box((a, c, z0 + 0.012), (b, d, z0 + (h - 1.12) / n), S.dressed, skip=('bottom', 'top'))
    if door:
        y = cy - hy
        P.panel(m, look.door, (0, y + 0.05, z + dh / 2 + 0.05), w, dh, depth=0.08)
    if door and not f.get('breach'):  # breach: no door, only a hole, whose edges the house's own recipe breaks
        for s in (-1, 1):
            a, b = sorted((s * (w / 2 + 0.1), s * (w / 2 + 0.36)))
            m.box((a, y - 0.12, z), (b, y + 0.1, z + dh + 0.1), S.dressed, skip=('bottom',))
        m.box((-w / 2 - 0.5, y - 0.16, z + dh + 0.1), (w / 2 + 0.5, y + 0.1, z + dh + 0.46), S.dressed)
        for s in (-1, 1):
            m.box((s * (w / 2 + 0.05) - 0.05, y - 0.05, z), (s * (w / 2 + 0.05) + 0.05, y + 0.08, z + dh + 0.1), look.frame['Z'], skip=('bottom',))
    for x, y, zc, ww, wh, face in slits(f, v, sh.at, door):
        P.panel(m, look.window, (x, y, zc), ww, wh, face=face, depth=0.03)


def collar(m, S, look, w, d, lod, cols, rail=True, way=1.6, deep=7.0):
    """The stone that grips the flat top of a needle, a walk round it with a rail, open only where the bridge comes in. As needleHouse."""
    m.taper((0, 0), -deep, -0.25, (w - 2.6, d - 2.6), (w - 0.2, d - 0.2), S.base, skip=('bottom', 'top'))
    m.box((-w / 2, -d / 2, -0.25), (w / 2, d / 2, 0), S.dressed)
    cols.append(((-w / 2, -d / 2, -deep), (w / 2, d / 2, 0)))
    if lod < 2:
        n = max(2, round(w / 2.6))
        for i in range(n):
            x = -w / 2 + 0.7 + (w - 1.4) * i / (n - 1)
            for s in (-1, 1):
                m.strut((x, s * (d / 2 - 0.35), -0.3), (x * 0.86, s * (d / 2 - 1.15), -2.6), 0.18, 0.18, look.frame['Z'])
    e, f = w / 2 - 0.2, d / 2 - 0.2
    for p, q in (((-e, -f), (-way, -f)), ((way, -f), (e, -f)), ((-e, f), (e, f)), ((-e, -f), (-e, f)), ((e, -f), (e, f))) if rail else ():
        if lod == 0:
            P.railing(m, p, q, 0, look.frame, height=0.95, post=0.06)
        elif lod == 1:
            m.box((min(p[0], q[0]) - 0.05, min(p[1], q[1]) - 0.05, 0.85), (max(p[0], q[0]) + 0.05, max(p[1], q[1]) + 0.05, 0.97), look.frame['X'])
        cols.append(((min(p[0], q[0]) - 0.08, min(p[1], q[1]) - 0.08, 0), (max(p[0], q[0]) + 0.08, max(p[1], q[1]) + 0.08, 1.05)))


def points(m, S, w, d, g, cols, lod, stair, z0=-1.2, reach=0.3):
    """A terrace with a corner thrown out of the middle of each side, as if a second one lay under it an eighth of a turn round: eight
    points, for the eight directions. The front one is cut off, and the stair goes down from there."""
    for face, a, b in ((0, d / 2, w / 2), (90, w / 2, d / 2), (180, d / 2, w / 2), (-90, w / 2, d / 2)):
        half = b * 0.62
        out = half * 0.72
        cut = (stair / 2 + 0.5) / half if face == 0 else 0.0
        M = kit.rot_z(face)
        q = -a - out * (1 - cut)
        ring = [(-half, -a + 0.02), (-half * cut, q), (half * cut, q), (half, -a + 0.02)] if cut else [(-half, -a + 0.02), (0, -a - out), (half, -a + 0.02)]
        n = len(ring)
        for z1, z2, mat, grow in ((z0, g - 0.17, S.face, 0.0), (g - 0.17, g - 0.008, S.dressed, 0.1)) if lod < 2 else ((z0, g - 0.01, S.face, 0.0),):
            r = [(x * (1 + grow / half), y - (grow if y < -a else 0)) for x, y in ring]
            v = [(x, y, z) for z in (z1, z2) for x, y in r]
            m.add(v, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], mat, smooth=False, M=M, hint=lambda c, M=M, a=a: Vector((c.x, c.y, 0)))
            m.add(v[n:], [tuple(range(n))], mat, smooth=False, M=M, hint=(0, 0, 1))
        steps = 7
        for k in range(steps):  # boxes, broad to narrow
            y1, y0 = -a - (-a - q) * k / steps, -a - (-a - q) * (k + 1) / steps
            x = half * (1 - (-a - (y0 + y1) / 2) / out)
            c = [M @ Vector(p) for p in ((-x, y0, z0), (x, y1, g - 0.008))]
            cols.append((tuple(min(c[0][i], c[1][i]) for i in range(3)), tuple(max(c[0][i], c[1][i]) for i in range(3))))
        if face == 0:
            L._stair(m, S, 0, q, stair, g, lod, cols)


def sill(m, S, cx, y, w, z, cols, lod, step=0.16, n=2):
    """Broad steps before a door that stands a little over its deck: `n` of them down from z, the first one's edge at y."""
    for k in range(n if lod < 2 else 0):
        lo, hi = (cx - w / 2, y - 0.34 * (k + 1), z - step * n), (cx + w / 2, y - 0.34 * k + 0.01, z - step * (k + 1) + 0.004 * k)
        if k < n - 1:
            m.box(lo, hi, S.dressed, skip=('bottom',))
            cols.append((lo, hi))


def raised(spec, lod, sh, look, S, door='F'):
    """What a house stands on, its storeys and its roofs. Gives all that its own recipe goes on with."""
    m, rnd, cols, lv = kit.Model(L._name(spec, lod)), random.Random(spec['seed']), [], levels(sh)
    w, d, g, (cx, cy) = sh.w, sh.d, sh.g, sh.at
    if sh.base == 'terrace':
        L._terrace(m, S, w, d, g, cols, lod, z0=sh.z0)
        if sh.stair:
            L._stair(m, S, 0, -d / 2, sh.stair, g, lod, cols, ramp=sh.ramp)
    elif sh.base == 'star':
        points(m, S, w, d, g, cols, lod, sh.stair, z0=sh.z0)
        L._terrace(m, S, w, d, g, cols, lod, z0=sh.z0)
    elif sh.base == 'collar':
        collar(m, S, look, w, d, lod, cols)
        hx, hy = lv[0].half
        L._terrace(m, S, 2 * hx + 1.7, 2 * hy + 1.7, g, cols, lod, z0=-0.2)
        L._stair(m, S, 0, -hy - 0.85, 2.2, g, lod, cols, skirt=0.2)
    elif sh.base == 'deck':
        import mire
        deck = g - 0.32
        mire._deck(m, cols, (-w / 2, -d / 2), (w / 2, d / 2), deck, lod, rail=spec.get('rail', 'FBLR'), gaps=spec.get('gaps', [('F', -1.7, 1.7)]), every=3.6)
        hx, hy = lv[0].half
        lo, hi = (cx - hx - 0.45, cy - hy - 0.45, deck), (cx + hx + 0.45, cy + hy + 0.45, g)
        m.box(lo, hi, S.base, skip=('bottom',))
        cols.append((lo, hi))
        sill(m, S, 0, cy - hy - 0.45, 2.8, g, cols, lod)
    last = len(lv) - 1
    for k, v in enumerate(lv):
        hx, hy = v.half
        rock = sh.floors[k].get('stone')
        if rock:
            block(m, look, S, sh, sh.floors[k], v, lod, door if k == 0 else None)
        else:
            xs, ys = LS._storey(m, look, S, sh.at, v.half, *v.bays, v.z, v.h, lod, door=door if k == 0 else None, r=sh.floors[k]['r'], win=v.win)
        cols.append(((cx - hx, cy - hy, v.z - (0.6 if k else 0)), (cx + hx, cy + hy, v.z + v.h)))
        if k < last and 'skirt' not in sh.floors[k]:  # the next storey stands straight on this one
            continue
        zt, reach, rise = v.z + v.h, *(sh.floors[k]['skirt'] if k < last else (sh.roof['reach'], sh.roof['rise']))
        if k == 0 and sh.walk:
            px, py = L._posts(m, look, S, sh.at, (hx + sh.walk, hy + sh.walk), v.bays[0] if lod < 2 else 1, v.bays[1] if lod < 2 else 1, g, zt - 0.6, 0.15, lod)
            cols += [((x - 0.17, y - 0.17, g), (x + 0.17, y + 0.17, zt - 0.6)) for x, y in [(x, y) for x in px for y in (py[0], py[-1])] + [(x, y) for x in (px[0], px[-1]) for y in py[1:-1]]]
            L._eaves(m, look, px, py, zt - 0.6, lod, n=2, reach=0.55)
        elif not rock:
            L._eaves(m, look, xs, ys, zt - (0.42 if k < last and lv[k + 1].half == v.half else 0), lod, n=2, reach=0.46)  # short, or their tips come up through a flat skirt roof
        if k < last:
            LS._hip(m, look, sh.at, v.half, zt, reach, rise, lod, top=lv[k + 1].half, lift=0.4, horn=1.0)
            continue
        more = {a: b for a, b in sh.roof.items() if a not in ('reach', 'rise')}
        end = LS._hip(m, look, sh.at, v.half, zt, reach, rise, lod, **dict({'lift': 0.42, 'horn': 1.05}, **more)) if sh.roof.get('top') != 'none' else zt
    return NS(m=m, look=look, S=S, rnd=rnd, cols=cols, lv=lv, end=end, lod=lod, g=g, front=cy - lv[0].half[1], things=[], sh=sh, spec=spec)


def done(b, top=None, **more):
    return L._out(b.m, b.cols, b.end if top is None else top, **dict({'things': b.things} if b.things else {}, **more))


# .. what stands about a house, and what the years did to it

def solid(b, lo, hi):
    b.cols.append((tuple(lo), tuple(hi)))


def patches(b, n, face='FBLR', shade=0.88, mat=None):
    """Plaster mended with what was at hand: thin uneven squares low on the walls."""
    if b.lod:
        return
    v, cy = b.lv[0], b.sh.at[1]
    what = mat or P.flat(P.shade(getattr(b.look, 'plain', LS.ASH), shade))
    for _ in range(n):
        side = b.rnd.choice(face)
        hx, hy = v.half
        nx = v.bays[0] if side in 'FB' else v.bays[1]
        long = hx if side in 'FB' else hy
        bay = 2 * long / nx
        i = b.rnd.randrange(nx)
        if side == 'F' and i == nx // 2:
            continue
        u, w, h = -long + bay * (i + 0.5) + b.rnd.uniform(-0.2, 0.2) * bay, b.rnd.uniform(0.25, 0.5), b.rnd.uniform(0.12, 0.28)
        z = v.z + v.h * 0.48 - v.h * v.win[1] / 2 - 0.3 - h
        if z < v.z + 0.06:
            z, h = v.z + 0.06, 0.14
        M = {'F': Matrix.Translation((0, cy - hy + 0.06, 0)), 'B': Matrix.Translation((0, cy + hy - 0.06, 0)) @ kit.rot_z(180),
             'R': Matrix.Translation((hx - 0.06, cy, 0)) @ kit.rot_z(90), 'L': Matrix.Translation((-hx + 0.06, cy, 0)) @ kit.rot_z(-90)}[side]
        b.m.box((u - w / 2, -0.014, z), (u + w / 2, 0.0, z + h), what, M=M, skip=('back',))


def jars(b, spots, scale=0.9, body='#4a4658', lid='#8d8794'):
    for x, y, z in spots:
        if b.lod < 2:
            P.jar(b.m, (x, y, z), scale=scale, body=body, lid=lid)
        solid(b, (x - 0.3 * scale, y - 0.3 * scale, z), (x + 0.3 * scale, y + 0.3 * scale, z + 0.65 * scale))


def logs(b, x0, x1, y0, y1, z, rows=3, r=0.075):
    """Split wood stacked along x against a wall."""
    n = max(2, int((x1 - x0) / (2 * r + 0.015)))
    if b.lod == 0:
        for k in range(rows):
            for i in range(n - (k % 2)):
                x, s = x0 + r + (i + 0.5 * (k % 2)) * (x1 - x0 - 2 * r) / max(1, n - 1), b.rnd.uniform(-0.05, 0.05)
                P.pole(b.m, (x, y0 + s, z + r + k * r * 1.8), (x, y1 + s, z + r + k * r * 1.8), r * b.rnd.uniform(0.85, 1.0), P.timber(LS.WOOD)['Y'], n=6)
    elif b.lod == 1:
        b.m.box((x0, y0, z), (x1, y1, z + rows * r * 1.8), P.timber(LS.WOOD)['Y'], skip=('bottom',))
    solid(b, (x0, y0, z), (x1, y1, z + rows * r * 1.8 + 0.05))


def bench(b, x, y, z, w=1.8, face=0):
    wood = b.look.wood
    M = Matrix.Translation((x, y, z)) @ kit.rot_z(face)
    if b.lod < 2:
        b.m.box((-w / 2, -0.19, 0.4), (w / 2, 0.19, 0.47), wood['X'], M=M)
        for s in (-1, 1):
            b.m.box((s * (w / 2 - 0.2) - 0.05, -0.15, 0), (s * (w / 2 - 0.2) + 0.05, 0.15, 0.4), wood['Z'], M=M, skip=('bottom', 'top'))
    lo, hi = LS._turned(M, (-w / 2, -0.19, 0), (w / 2, 0.19, 0.47))
    solid(b, lo, hi)


def broom(b, x, y, z, lean=0.16):
    """Leaning on a wall behind it (+y)."""
    if b.lod:
        return
    P.pole(b.m, (x, y, z + 0.35), (x + 0.05, y + lean, z + 1.5), 0.018, b.look.wood['Z'], n=5)
    b.m.lathe([(0.03, 0.42), (0.07, 0.3), (0.13, 0), (0, 0)], P.flat(LS.REED), n=8, M=Matrix.Translation((x, y, z + 0.01)), smooth=False)


def chimney(b, x, y, z0, z1, w=0.9, cap=True, stone=None, col0=None):
    """A square stack of stone that narrows, a lip near its top, and four short legs under a slate against the rain."""
    m, S = b.m, b.S
    m.taper((x, y), z0, z1, (w, w), (w * 0.72, w * 0.72), stone or S.face, skip=('bottom',))
    if b.lod < 2:
        m.box((x - w * 0.46, y - w * 0.46, z1 - 0.32), (x + w * 0.46, y + w * 0.46, z1 - 0.14), S.dressed)
        m.box((x - w * 0.25, y - w * 0.25, z1), (x + w * 0.25, y + w * 0.25, z1 + 0.02), P.flat('#241f22', name='sootMouth'), skip=('bottom',))
    if cap:
        for sx in (-1, 1):
            for sy in (-1, 1) if b.lod < 2 else ():
                m.box((x + sx * w * 0.3 - 0.05, y + sy * w * 0.3 - 0.05, z1), (x + sx * w * 0.3 + 0.05, y + sy * w * 0.3 + 0.05, z1 + 0.36), S.dressed, skip=('bottom', 'top'))
        m.taper((x, y), z1 + 0.36, z1 + 0.62, (w * 1.25, w * 1.25), (w * 0.3, w * 0.3), b.look.roof(1)['tile'])
    solid(b, (x - w / 2, y - w / 2, z0 if col0 is None else col0), (x + w / 2, y + w / 2, z1))


def ladder(b, foot, top, w=0.42):
    if b.lod == 0:
        P.ladder(b.m, foot, top, w, b.look.wood, rungs=max(4, round((Vector(top) - Vector(foot)).length / 0.32)), rail=0.05)


def louvre(b, half, z=None, high=1.0, rise=1.0, reach=0.8, lit=None, slats=4):
    """A long lantern on the ridge that lets smoke, steam or light through: slats all round, a roof of its own. Gives its top."""
    m, look, (cx, cy), (hx, hy) = b.m, b.look, b.sh.at, half
    z = b.end if z is None else z
    m.box((cx - hx, cy - hy, z - 0.4), (cx + hx, cy + hy, z + high), lit or P.flat(P.shade(getattr(look, 'tilehex', LS.TILE), 0.6)), skip=('bottom',))
    if b.lod < 2:
        n = max(2, round(2 * hx / 1.2))
        for i in range(n + 1):
            x = cx - hx + 2 * hx * i / n
            for s in (-1, 1):
                m.box((x - 0.07, cy + s * hy - 0.07, z), (x + 0.07, cy + s * hy + 0.07, z + high), look.frame['Z'], skip=('bottom', 'top'))
        step = (high - 0.2) / slats
        for k in range(slats):
            for s in (-1, 1):
                q = z + 0.12 + step * k
                m.box((cx - hx, cy + s * (hy + 0.03) - 0.05, q), (cx + hx, cy + s * (hy + 0.03) + 0.05, q + 0.05), look.wood['X'])
                m.box((cx + s * (hx + 0.03) - 0.05, cy - hy, q), (cx + s * (hx + 0.03) + 0.05, cy + hy, q + 0.05), look.wood['Y'])
    end = LS._hip(m, look, (cx, cy), half, z + high, reach, rise, b.lod, lift=0.3, horn=0.8)
    solid(b, (cx - hx, cy - hy, z - 0.4), (cx + hx, cy + hy, end))
    b.end = end
    return end


def loft(b, half, high=2.3, bays=(3, 2), rail=True, reach=1.1, rise=1.7, r=0.12, **more):
    """An open upper storey: a floor, posts and a rail, and its roof. Gives (its floor, its beam's underside)."""
    m, look, (cx, cy), (hx, hy), z = b.m, b.look, b.sh.at, half, b.end
    m.box((cx - hx - 0.18, cy - hy - 0.18, z - 0.3), (cx + hx + 0.18, cy + hy + 0.18, z + 0.08), look.wood['X'], skip=('bottom',))
    xs, ys = L._posts(m, look, b.S, b.sh.at, half, *(bays if b.lod < 2 else (1, 1)), z + 0.08, z + high, r, b.lod, feet=False)
    if rail:
        for p, q in (((-hx, -hy), (hx, -hy)), ((-hx, hy), (hx, hy)), ((-hx, -hy), (-hx, hy)), ((hx, -hy), (hx, hy))):
            p, q = (p[0] + cx, p[1] + cy), (q[0] + cx, q[1] + cy)
            if b.lod == 0:
                P.railing(m, p, q, z + 0.08, look.frame, height=0.75, posts=max(2, round(math.dist(p, q) / 1.6)), post=0.05)
            elif b.lod == 1:
                m.box((min(p[0], q[0]) - 0.04, min(p[1], q[1]) - 0.04, z + 0.7), (max(p[0], q[0]) + 0.04, max(p[1], q[1]) + 0.04, z + 0.8), look.frame['X'])
    solid(b, (cx - hx - 0.2, cy - hy - 0.2, z - 0.3), (cx + hx + 0.2, cy + hy + 0.2, z + high))
    L._eaves(m, look, xs, ys, z + high, b.lod, n=2, reach=0.45)
    b.end = LS._hip(m, look, b.sh.at, half, z + high, reach, rise, b.lod, **dict({'lift': 0.35, 'horn': 0.9}, **more))
    return z + 0.08, z + high - 0.42


def papers(b, x0, x1, y, z, hexes, w=0.34, long=0.8, gap=0.12, along='x'):
    """Sheets hung to dry from a pole; from farther off one length of them."""
    if b.lod == 2:
        return
    pole = b.look.wood['X']
    M = Matrix.Translation((0, y, 0)) if along == 'x' else Matrix.Translation((y, 0, 0)) @ kit.rot_z(90)
    b.m.box((x0, -0.02, z - 0.02), (x1, 0.02, z + 0.02), pole, M=M)
    if b.lod == 1:
        b.m.box((x0 + 0.1, -0.01, z - long), (x1 - 0.1, 0.01, z - 0.02), G_dot(hexes[0]), M=M, skip=('top',))
        return
    n = max(1, int((x1 - x0 - 0.1) / (w + gap)))
    for i in range(n):
        x = x0 + (x1 - x0) * (i + 0.5) / n
        if b.rnd.random() < 0.12:
            continue
        down = long * b.rnd.uniform(0.9, 1.05)
        b.m.box((x - w / 2, -0.006, z - down), (x + w / 2, 0.006, z - 0.02), G_dot(hexes[(i * 7 + int(x0 * 3)) % len(hexes)]), M=M, skip=('top',))


def G_dot(h):
    import gathering
    return gathering.dot(h)


def sign(b, z, w=1.9, h=0.44, out=0.12):
    """A board over the door, blank: what it says is not written."""
    P.panel(b.m, b.look.sign, (0, b.front - out, z), w, h)


def lamps(b, xs, y, z, r=0.18, lit=True):
    for x in xs:
        LS._hanging(b.m, (x, y, z), r, lit, b.lod)


def figure(m, M, wood, dark, s=1.0, arms=((-0.9, 0.25), (0.9, 0.25)), legs=(0.04, -0.04), n=8):
    """A jointed wooden body, faceless, 1.65 m tall at s 1: ball joints, a chest of staves. arms: how far each is lifted (radians
    from hanging) and how far bent. Its foot at the origin of M, or hung by its neck above it."""
    N = M @ Matrix.Scale(s, 4)
    P.ball(m, N @ Vector((0, 0, 1.53)), 0.12 * s, wood['Z'], n=n, rings=6)
    P.pole(m, N @ Vector((0, 0, 1.33)), N @ Vector((0, 0, 1.45)), 0.04 * s, dark['Z'], n=6)
    m.taper((0, 0), 1.02, 1.35, (0.26, 0.18), (0.42, 0.22), wood['Z'], M=N)
    m.taper((0, 0), 0.82, 1.0, (0.32, 0.2), (0.24, 0.17), wood['Z'], M=N)
    for k, side in enumerate((-1, 1)):
        lift, bent = arms[k]
        a = Vector((side * 0.26, 0, 1.3))
        e = a + Vector((math.sin(lift) * 0.27, -0.04, -math.cos(lift) * 0.27))
        h = e + Vector((math.sin(lift * 1.15) * 0.1, -math.sin(bent) * 0.26, -math.cos(bent) * 0.22))
        q = Vector((side * 0.1, 0, 0.8))
        c = q + Vector((side * 0.02, -legs[k] * 2, -0.36))
        f = Vector((c.x, legs[k], 0.07))
        for p, r in ((a, 0.06), (e, 0.045), (h, 0.045), (q, 0.06), (c, 0.055)):
            P.ball(m, N @ p, r * s, dark['Z'], n=6, rings=4)
        for p0, p1, r in ((a, e, 0.045), (e, h, 0.038), (q, c, 0.06), (c, f, 0.048)):
            P.pole(m, N @ p0, N @ p1, r * s, wood['Z'], n=6)
        m.box((c.x - 0.05, legs[k] - 0.16, 0), (c.x + 0.05, legs[k] + 0.07, 0.07), dark['Y'], M=N)


def stand(spec, lod, look, S, g=0.5, tiers=4, z0=-1.2, on=0.0):
    """Where one sits to watch: benches in steps, an aisle of half steps up the middle, a wall behind and a roof over all.
    on: the ground or the deck it stands on; z0: how far its stone goes down."""
    m, rnd, cols, things, (w, d) = kit.Model(L._name(spec, lod)), random.Random(spec['seed']), [], [], (spec['w'], spec['d'])
    x, y0, y1, up = w / 2 - 0.5, -d / 2 + 0.7, d / 2 - 0.6, 0.45
    m.box((-w / 2, -d / 2, z0), (w / 2, d / 2, g), S.face, skip=('bottom',))
    m.box((-w / 2 - 0.08, -d / 2 - 0.08, g - 0.14), (w / 2 + 0.08, d / 2 + 0.08, g + 0.02), S.dressed)
    cols.append(((-w / 2 - 0.08, -d / 2 - 0.08, z0), (w / 2 + 0.08, d / 2 + 0.08, g + 0.02)))
    for k in range(3 if lod < 2 else 0):
        lo, hi = (-0.9, -d / 2 - 0.08 - 0.34 * (k + 1), max(z0, on - 0.6)), (0.9, -d / 2 - 0.07 - 0.34 * k, on + (g - on) * (3 - k) / 4)
        m.box(lo, hi, S.dressed, skip=('bottom',))
        cols.append((lo, hi))
    step = (y1 - y0 - 0.3) / tiers
    for k in range(tiers):
        a, z = y0 + 0.3 + step * k, g + up * (k + 1)
        for s in (-1, 1):
            lo, hi = sorted((s * 0.7, s * x))
            m.box((lo, a, g + 0.02), (hi, y1, z), S.base, skip=('bottom', 'back'))
            m.box((lo - 0.02, a - 0.05, z), (hi + 0.02, a + 0.42, z + 0.06), look.wood['X'], skip=('bottom',))
            cols.append(((lo, a - 0.05, g), (hi, y1, z + 0.06)))
            if k < 3:
                things.append(LS._thing(f'seat{k}{"L" if s < 0 else "R"}', 'sit', (s * x * 0.5, a + 0.18, z + 0.06), (s * x * 0.5, a + 0.18, z + 0.06), 0))
        for j in (0, 1):  # two steps to a tier
            q = a - 0.05 + step * j / 2 - (0.0 if k else 0.18 * (1 - j))
            lo, hi = (-0.7, q, g + 0.02), (0.7, y1, g + up * (k + (j + 1) / 2))
            m.box(lo, hi, S.dressed, skip=('bottom', 'back'))
            cols.append((lo, hi))
    top = g + up * tiers
    m.box((-x, y1, g), (x, y1 + 0.2, top + 2.0), look.wall, skip=('bottom',))
    cols.append(((-x, y1, g), (x, y1 + 0.2, top + 2.0)))
    n = max(2, round(2 * x / 3.2))
    xs, h = [-x + 2 * x * i / n for i in range(n + 1)], top + 2.5
    for q in xs:
        for y in (y0 - 0.1, y1 + 0.1):
            m.box((q - 0.11, y - 0.11, g), (q + 0.11, y + 0.11, h), look.frame['Z'], skip=('bottom', 'top'))
        cols.append(((q - 0.12, y0 - 0.22, g), (q + 0.12, y0 + 0.02, h)))
    for y in (y0 - 0.1, y1 + 0.1):
        m.box((-x - 0.3, y - 0.1, h - 0.3), (x + 0.3, y + 0.1, h), look.frame['X'])
    L._eaves(m, look, xs, [y0 - 0.1, y1 + 0.1], h, lod, n=2, reach=0.5)
    end = LS._hip(m, look, (0, (y0 + y1) / 2), (x, (y1 - y0) / 2 + 0.1), h, 1.0, 1.7, lod, lift=0.35, horn=0.95)
    return NS(m=m, look=look, S=S, rnd=rnd, cols=cols, lod=lod, g=g, end=end, things=things, spec=spec, xs=xs, beam=h - 0.3, y0=y0)


# -- the inside ---------------------------------------------------------------------------------------------------

class Nest(House):
    """The rooms of a house given by `shape`, one storey a wing, lowest first; `uses` says what each is for and how many are open.
    stairs: for each flight ('back' or 'front', +1 or -1: the end of its head, and where its head is, or None for the wall)."""
    def __init__(self, name, set_, sh, uses, frame='timber2a2528', stairs=(), wall=WALLS, dado=None, floor='wood', hours=None, kind='', leaf='', step=1.0, apart=''):
        super().__init__(name, set_, frame=frame)
        self.sh, self.kind, self.lv, self.flights, self.tint = sh, kind, levels(sh)[:len(uses)], [], wall
        self.starts = []
        if apart:
            self.apart = apart
        cy, n = sh.at[1], len(uses)
        for k, v in enumerate(self.lv):
            f, side = sh.floors[k], 'F' if k == 0 else None
            self.windows += slits(f, v, sh.at, side) if f.get('stone') else storey_windows(v.half, *v.bays, v.z, v.h, door=side, win=v.win, at=(0, cy))
        for k in range(n - 1):
            self.flights.append(self._flight(k, *(stairs[k] if k < len(stairs) else (('back', 'front')[k % 2], (-1, 1)[k % 2], None))))
        for k, v in enumerate(self.lv):
            up, down = self.flights[k] if k < n - 1 else None, self.flights[k - 1] if k else None
            self.wing(uses[k], entry=down.entry if k else None, hours=hours)
            if k == 0:
                self.way_in(0.0, cy - v.half[1], v.floor, *sh.door, step=step, leaf=leaf)
                self.starts.append((0.0, v.y0 + 1.7))
            else:
                self.starts.append(down.entry[:2])
            self.space(-v.x, v.x, v.y0, v.y1, v.floor, v.top, wall=wall, dado=dado, floor=floor if k == 0 else 'wood', wells=[down.hole] if down else (), shafts=[up.hole] if up else ())
            if down:
                self.slab(-v.x, v.x, v.y0, v.y1, v.floor, holes=[down.hole])
                self.rails_round(*down.hole, v.floor, 'R' if down.dir > 0 else 'L')
            if up:
                self.shaft(*up.hole, v.top, self.lv[k + 1].floor, wall=wall)
                self.stairs('x', up.lane, up.foot, up.head, v.floor, self.lv[k + 1].floor, rails=up.rails)
        self.furnish = [self._furnished(k) for k in range(n)]
        self.fits = [None] * n

    def _flight(self, k, side, way, head):
        a, b = self.lv[k], self.lv[k + 1]
        high = b.floor - a.floor
        long = high / SLOPE
        head = way * (b.x - 1.05) if head is None else head
        foot = head - way * long
        if abs(foot) > a.x - 0.55:
            raise RuntimeError(f'{self.name}: no room for the stair from floor {k}: its foot at {foot:.2f}, the room ends at {a.x:.2f}')
        if side == 'back':
            q = min(a.y1, b.y1)
            lane, rails = (q - 1.25, q - 0.02), (-1,) if a.y1 - q < 0.05 else (-1, 1)
        else:
            q = max(a.y0, b.y0)
            lane, rails = (q + 0.02, q + 1.25), (1,) if q - a.y0 < 0.05 else (-1, 1)
        low = max(0.02, (a.top - a.floor - 2.46) * long / high)
        e = foot + way * low
        return NS(lane=lane, rails=rails, foot=foot, head=head, dir=way, hole=(min(e, head), max(e, head), *lane), entry=(head + way * 0.55, sum(lane) / 2, b.floor))

    def on(self, k):
        """What is called next on the thing given back is built on floor k, whichever was begun last."""
        me = self

        class One:
            def __getattr__(_, name):
                def go(*a, **more):
                    whole, me.wings = me.wings, me.wings[:k + 1]
                    try:
                        return getattr(me, name)(*a, **more)
                    finally:
                        me.wings = whole
                return go
        return One()

    def _furnished(self, k):
        def go(h, r):
            r.things = []
            self.fits[k](h, r, self.lv[k])
            self._ways(r, k)
        return go

    def opened(self, spec, lod=0):
        m, sk = super().opened(spec, lod)
        for q in sk.get('insides', ()) if self.kind else ():
            q['kind'] = self.kind
        return m, sk

    # .. from the door to every place, found on the finished room

    def _ways(self, r, k, cell=0.15, body=0.4):
        v = self.lv[k]
        z, boxes = v.floor, []
        for lo, hi, *_ in [((c[0], c[1], c[2]), (c[3], c[4], c[5])) for c in r.cols] + self.cols:
            if lo[2] < z + 1.75 and hi[2] > z + 0.32:
                boxes.append((lo[0], lo[1], hi[0], hi[1]))
        if k:
            q = self.flights[k - 1].hole
            boxes.append((q[0], q[2], q[1], q[3]))
        nx, ny = int(2 * v.x / cell) + 1, int((v.y1 - v.y0) / cell) + 1
        X, Y = np.meshgrid(-v.x + cell * np.arange(nx), v.y0 + cell * np.arange(ny), indexing='ij')
        gap = np.minimum.reduce([X + v.x, v.x - X, Y - v.y0, v.y1 - Y])
        B = np.array(boxes, float) if boxes else np.zeros((0, 4))

        def clear(x, y):
            if not len(B):
                return 9.0
            return float(np.hypot(np.maximum(np.maximum(B[:, 0] - x, x - B[:, 2]), 0), np.maximum(np.maximum(B[:, 1] - y, y - B[:, 3]), 0)).min())
        for b in boxes:
            gap = np.minimum(gap, np.hypot(np.maximum(np.maximum(b[0] - X, X - b[2]), 0), np.maximum(np.maximum(b[1] - Y, Y - b[3]), 0)))
        free = gap > body
        if k == 0:  # the open leaves stand inward at both sides of the door
            free &= ~((np.abs(X) > self.sh.door[0] / 2 - 0.2) & (np.abs(X) < self.sh.door[0] / 2 + 0.4) & (Y < v.y0 + self.sh.door[0] / 2 + 0.3))
        s = self.starts[k]
        dist = np.where(free, np.hypot(X - s[0], Y - s[1]), 99)
        first = np.unravel_index(int(dist.argmin()), dist.shape)
        if dist[first] > 0.6:
            print(f'WAYS {self.name} room {k}: nobody gets in, {dist[first]:.2f} from the start')
        cost, back, heap = {first: 0.0}, {}, [(0.0, first)]
        while heap:
            c, a = heapq.heappop(heap)
            if c > cost[a]:
                continue
            for i, j, q in ((1, 0, 1), (-1, 0, 1), (0, 1, 1), (0, -1, 1), (1, 1, 1.414), (1, -1, 1.414), (-1, 1, 1.414), (-1, -1, 1.414)):
                b = (a[0] + i, a[1] + j)
                if 0 <= b[0] < nx and 0 <= b[1] < ny and free[b] and c + q < cost.get(b, 1e9):
                    cost[b], back[b] = c + q, a
                    heapq.heappush(heap, (c + q, b))
        there = np.array(list(cost))
        at = np.stack([-v.x + cell * there[:, 0], v.y0 + cell * there[:, 1]], 1)

        def near(x, y):
            q = np.hypot(at[:, 0] - x, at[:, 1] - y)
            i = int(q.argmin())
            return float(q[i]), tuple(int(c) for c in there[i]), (float(at[i][0]), float(at[i][1]))

        def seen(p, q):
            n = max(2, int(math.dist(p, q) / 0.05))
            for i in range(n + 1):
                x, y = p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n
                if clear(x, y) < body - 0.005 or min(x + v.x, v.x - x, y - v.y0, v.y1 - y) < body - 0.16:
                    return False
                if k == 0 and self.sh.door[0] / 2 - 0.2 < abs(x) < self.sh.door[0] / 2 + 0.4 and y < v.y0 + self.sh.door[0] / 2 + 0.3:
                    return False
            return True
        for sp in r.spots:
            if sp['way']:
                continue
            far, c, p = near(sp['x'], sp['y'])
            if far > (1.5 if sp['act'] == 'sleep' else 0.95):
                print(f"WAYS {self.name} room {k}: {sp['act']} at {sp['x']}, {sp['y']} is {far:.2f} from where a body gets")
            line = [p]
            while c in back:
                c = back[c]
                line.append((-v.x + cell * c[0], v.y0 + cell * c[1]))
            line.reverse()
            pts, i = [line[0]], 0
            while i < len(line) - 1:
                j = next((j for j in range(len(line) - 1, i, -1) if seen(line[i], line[j])), i + 1)
                pts.append(line[j])
                i = j
            pts = ([(0.0, v.y0 + 0.5)] if k == 0 else []) + pts
            sp['way'] = [round(float(q), 3) for p in pts for q in p]
        for t in r.things:
            far, _, p = near(*t['stand'][:2])
            if clear(*t['stand'][:2]) < 0.36 or far > 0.3:
                if far > 0.6:
                    print(f"WAYS {self.name} room {k}: one cannot stand at {t['id']}: {far:.2f} away, {t['stand']}")
                t['stand'][:2] = [round(p[0], 3), round(p[1], 3)]


def seat(r, look):
    r.spots[-1]['look'] = look
