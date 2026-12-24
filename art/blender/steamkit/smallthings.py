"""Two ways into the ground, and the small things many places share (docs/world-plan/night/MODELS-WAITING.md).

A set of its own (`--set smallthings`, sheet steamKit_smallthings). Fronts to -Y, metres, heights from the ground. What hangs on a wall
(WALL below) has its origin on the wall, in its own middle, and stands out from it toward -Y.

Nothing here is written on and nothing is a picture: where words go stand strokes, where the owner's picture goes stands a blank sheet.
"""
import math
import random

from mathutils import Matrix, Vector

import country as C
import kits
import landmarks as L
import parts as P
import places
import twolands as TL
import wildsouth as WS
from twolands import CANE, DARK, MID, OLD, PALE, ROPE, T, begin, cloth, dot, drum, iron, out, point, rod, rope, shelf, tilt, two, water, wood
from wildsouth import STRAW, flat

RED = '#a8322a'
INK, PAPER = '#3a3430', '#e2d8bf'


def kit_z(rad):
    return Matrix.Rotation(rad, 4, 'Z')


def paper(hexcol=PAPER):
    return flat('sheet' + hexcol.lstrip('#'), hexcol)


def strokes(m, M, w, h, rows, y=-0.002, fill=0.9, thick=0.009, seed=1):
    """Lines nobody can read, on a sheet that faces -y at `y`: from its top left corner."""
    for r in range(rows):
        x, z, k = -w / 2, h / 2 - h * (r + 0.5) / rows, 0
        end = w / 2 * (fill if (r + seed) % 4 else 0.1)
        while x < end:
            n = 0.35 * h / rows * (1.4 + ((k * 7 + r * 5 + seed) % 5) * 0.55)
            m.box((x, y - 0.002, z - thick / 2), (min(end, x + n) + 0.002, y + 0.002, z + thick / 2), dot(INK), M=M, skip=('back',))
            x += n + 0.02 * (w + 0.4)
            k += 1


# -- ways into the ground ---------------------------------------------------------------------------------------------

def cave_mouth(spec, lod=0):
    """A dark opening in a rock face, wide enough for two, rock at both sides and over it. One can step in under it; past that it is black.
    Point `door`: where one is taken in."""
    m, rnd, cols = begin(spec, lod)
    stone, g, H, n = C._rockmat(), 1.4, 2.75, (9, 9, 7)[lod]
    block = lambda at, size, k=7: places._block(m, rnd, at, size, stone, k)
    for s in (-1, 1):
        block((s * 2.75, 0.75, 1.3), (1.2, 1.5, 2.5))
        block((s * 3.5, 1.3, 0.55), (0.95, 1.5, 1.5 + 0.35 * (s > 0)), 6)
        block((s * 2.9, 3.1, 1.6), (1.45, 1.6, 2.7))
    block((-1.35, 0.75, 3.75), (1.75, 1.35, 0.95))
    block((1.4, 0.85, 3.85), (1.7, 1.35, 1.0))
    block((0.1, 2.3, 4.05), (2.3, 1.7, 1.15), 8)
    block((0, 4.3, 1.7), (3.1, 1.2, 2.5), 8)
    ys = (-0.45, 0.6, 1.7, 2.7, 3.3)
    rings = []
    for j, y in enumerate(ys):
        k, ring = (1.1, 1.0, 0.98, 0.84, 0.66)[j], []
        for i in range(n + 1):
            a = math.pi * i / n
            q = rnd.uniform(0.93, 1.06) if 0 < i < n else 1.0
            ring.append((-g * k * q * abs(math.cos(a)) ** 0.7 * (1 if math.cos(a) > 0 else -1), y, H * k * q * math.sin(a) ** 0.75 if 0 < i < n else -0.3))
        rings.append(ring)
    for j in range(len(ys) - 1):
        m.add(rings[j] + rings[j + 1], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], places._dark((0, 1, 2, 3)[j]), smooth=False, hint=lambda q: Vector((-q.x, 0, H * 0.4 - q.z)))
    m.add(rings[-1], [tuple(range(n + 1))], places._dark(3), smooth=False, hint=(0, -1, 0))
    m.add([(-g * 1.1, -0.9, 0.03), (g * 1.1, -0.9, 0.03), (g, 1.7, 0.03), (-g, 1.7, 0.03)], [(0, 1, 2, 3)], P.flat('#57503f', name='caveFloor'), smooth=False, hint=(0, 0, 1))
    m.add([(-g, 1.7, 0.03), (g, 1.7, 0.03), (g, 3.4, 0.03), (-g, 3.4, 0.03)], [(0, 1, 2, 3)], places._dark(3), smooth=False, hint=(0, 0, 1))
    if lod < 2:
        for x, y, r in ((-2.5, -1.1, 0.42), (-1.75, -1.0, 0.24), (2.2, -1.15, 0.36), (3.1, -0.9, 0.5), (-3.4, -0.7, 0.55), (1.6, -1.55, 0.17)):
            places._block(m, rnd, (x, y, r * 0.35), (r, r * 0.9, r * 0.85), stone, 5)
    if lod == 0:
        for x, y, r in ((-2.1, -0.75, 0.34), (2.75, -1.0, 0.42), (-3.0, -0.95, 0.3)):
            P.ball(m, (x, y, 0.08), r, P.flat('#5d6b45'), n=7, squash=(1, 0.7, 0.3), rings=4)
    cols += [((-4.1, -0.5, -0.5), (-1.35, 5.2, 4)), ((1.35, -0.5, -0.5), (4.1, 5.2, 4)), ((-1.35, 2.4, -0.5), (1.35, 5.2, 4)), ((-2.6, -0.3, 2.75), (2.6, 5.2, 4.8))]
    return out(m, cols, 5.0, [point('door', (0, 1.6, 1.2), (0, -1.6, 0), 0), point('deep', (0, 3.2, 1.0))])


def tunnel_mouth(spec, lod=0):
    """A hole in a bank, held by old timbers: up a trodden heap to its sill, then two steps down into the dark. The sill is 0.4 over the
    ground, so nothing of it lies under the field. Point `door` over the sill."""
    m, rnd, cols = begin(spec, lod)
    earth, turf, trod = flat('dugEarth', '#7f6d52', bands=True), flat('dugTurf', '#7a7f50', bands=True), flat('trodden', '#6f5d48', bands=True)
    t, dk, plank, black = wood(OLD), wood(DARK), P.planked('#6b5a46', 0.2), P.flat('#0b0b0c', name='caveDark3')
    g, h, sill, hw, high, n, kk = 0.85, 2.3, 0.4, 2.5, 3.3, (14, 10, 8)[lod], (4, 3, 2)[lod]
    v, at = [], {}
    for j in range(kk + 1):
        u = j / kk
        for i in range(n + 1):
            a = math.pi * i / n
            c, s = math.cos(a), math.sin(a)
            q = 1 + (0.05 * math.sin(i * 2.3 + j * 1.7) if 0 < i < n else 0)
            low = 1 - 0.14 * u ** 2.2
            at[i, j] = len(v)
            v.append((hw * math.copysign(abs(c) ** 0.7, c) * (1 - 0.12 * u ** 2) * q, 0.05 + 2.3 * u, high * low * s ** 0.7 * q if 0 < i < n else -0.4))
    m.add(v, [(at[i, j], at[i + 1, j], at[i + 1, j + 1], at[i, j + 1]) for j in range(kk) for i in range(n)], turf, smooth=True, hint=lambda c: Vector((c.x, 0.3, c.z + 0.3)))
    back = [v[at[i, kk]] for i in range(n + 1)]
    m.add(back + [(x * 0.94, y + 0.6 - 0.35 * max(0, z) / high, -0.4) for x, y, z in back], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], turf, smooth=True, hint=(0, 1, 0.3))
    mid = n // 2
    for idx, s in ((range(n, mid - 1, -1), -1), (range(0, mid + 1), 1)):
        m.add([v[at[i, 0]] for i in idx] + [(0, 0.05, h + 0.05), (s * (g + 0.05), 0.05, h + 0.05), (s * (g + 0.05), 0.05, -0.4)], [tuple(range(len(idx) + 3))], earth, smooth=False, hint=(0, -1, 0))
    # the heap one walks up, its cheeks, the sill, the two steps
    m.add([(-1.5, -2.0, -0.12), (1.5, -2.0, -0.12), (g + 0.25, -0.35, sill), (-g - 0.25, -0.35, sill), (g + 0.25, 0.1, sill), (-g - 0.25, 0.1, sill), (-1.9, -0.1, -0.12), (1.9, -0.1, -0.12)],
          [(0, 1, 2, 3), (3, 2, 4, 5), (0, 3, 6), (1, 7, 2), (3, 5, 6), (2, 7, 4)], trod, smooth=False, hint=lambda c: Vector((c.x * 0.4, 0, 1)))
    cols += [((-1.2, -1.75, -0.3), (1.2, -0.35, sill), 'ramp'), ((-g, -0.35, -0.3), (g, 0.12, sill)), ((-g, 0.12, -0.3), (g, 0.45, 0.21)), ((-g, 0.45, -0.3), (g, 2.6, 0.02))]
    m.box((-g, 0.0, 0.05), (g, 0.16, sill + 0.02), t['X'], skip=('bottom',))
    m.box((-g, 0.16, 0.0), (g, 0.41, 0.21), trod, skip=('bottom', 'front'))
    m.box((-g, 0.4, 0.0), (g, 0.5, 0.23), t['X'], skip=('bottom',))
    m.add([(-g, 0.5, 0.02), (g, 0.5, 0.02), (g, 1.6, 0.02), (-g, 1.6, 0.02)], [(0, 1, 2, 3)], trod, smooth=False, hint=(0, 0, 1))
    for s in (-1, 1):  # boards hold the sides; past the second frame there is no seeing
        m.add([(s * g, 0.05, 0), (s * g, 1.6, 0), (s * g, 1.6, h + 0.05), (s * g, 0.05, h + 0.05)], [(0, 1, 2, 3)], plank, smooth=False, hint=(-s, 0, 0))
        m.add([(s * g, 1.6, 0), (s * g, 2.1, 0), (s * g, 2.1, h + 0.05), (s * g, 1.6, h + 0.05)], [(0, 1, 2, 3)], black, smooth=False, hint=(-s, 0, 0))
    for y0, y1, what in ((0.05, 1.6, plank), (1.6, 2.1, black)):
        m.add([(-g, y0, h + 0.05), (g, y0, h + 0.05), (g, y1, h + 0.05), (-g, y1, h + 0.05)], [(0, 1, 2, 3)], what, smooth=False, hint=(0, 0, -1))
    m.add([(-g, 2.05, 0), (g, 2.05, 0), (g, 2.05, h + 0.05), (-g, 2.05, h + 0.05)], [(0, 1, 2, 3)], black, smooth=False, hint=(0, -1, 0))
    m.add([(-g, 1.6, 0.02), (g, 1.6, 0.02), (g, 2.1, 0.02), (-g, 2.1, 0.02)], [(0, 1, 2, 3)], black, smooth=False, hint=(0, 0, 1))
    for y, w in ((-0.02, 0.2), (1.15, 0.15))[:1 if lod == 2 else 2]:
        for s in (-1, 1):
            m.strut((s * (g + 0.02), y, -0.3), (s * (g - 0.06), y, h + 0.02), w, w, dk['Z'])
        m.strut((-g - (0.55 if y < 0 else 0), y, h + 0.06), (g + (0.6 if y < 0 else 0), y, h - 0.02), w * 1.15, w * 1.2, dk['X'])
    if lod < 2:
        m.strut((g - 0.1, -0.06, h - 0.6), (g - 0.55, -0.06, h - 0.04), 0.1, 0.1, t['X'])  # a brace somebody added later
        for k in range(5):  # boards over the beam hold the earth back
            x = -g - 0.35 + 0.44 * k
            m.box((x, -0.1, h + 0.14), (x + 0.4, 0.09, h + 0.36 + 0.07 * (k % 2)), plank)
        for x, y, r in ((-1.75, -0.5, 0.3), (1.6, -0.75, 0.24), (1.95, -0.3, 0.34)):
            TL.boulder(m, rnd, (x, y, 0.05), (r, r * 0.9, r * 0.7), C._rockmat(), n=6)
    if lod == 0:
        for k in range(9):
            a = 0.35 + 0.3 * k
            WS.tuft(m, (hw * 0.8 * math.cos(a), 0.7 + 0.25 * (k % 4), high * 0.93 * math.sin(a) ** 0.7), [flat('graveGrass0', '#7f8a4a')], n=5, h=0.3, seed=k)
        rod(m, T(), (-1.35, -0.12, 0.25), (-1.25, 0.03, 1.55), 0.022, wood(PALE)['Z'], n=6)  # a spade left leaning
        m.box((-0.1, -0.014, -0.3), (0.1, 0.014, 0.02), iron(), M=T(-1.355, -0.125, 0.27) @ tilt(-6))
    cols += [((-hw, 0.05, -0.3), (-g, 2.8, 2.4)), ((g, 0.05, -0.3), (hw, 2.8, 2.4)), ((-g, 1.75, 0), (g, 2.8, h)), ((-1.9, 0.0, h + 0.05), (1.9, 2.5, 3.1))]
    return out(m, cols, high, [point('door', (0, 0.9, 1.2), (0, -2.4, 0), 0), point('sill', (0, -0.1, sill))])


# -- larger things ------------------------------------------------------------------------------------------------------

def arrows_in_air(spec, lod=0):
    """Thirty arrows that stopped on their way, four metres square of them and from one to two and a half up, all bound for -y and a little
    down. Nothing to bump into. A wren's nest on three that are close together."""
    m, rnd, cols = begin(spec, lod)
    shaft, feather = wood(PALE)['Y'], [flat('arrowGrey', '#a8a49a'), flat('arrowRed', '#8a4a3a')]
    seat = [(0.35, 0.6, 1.62), (0.5, 0.52, 1.56), (0.43, 0.7, 1.52)]
    for k in range(30):
        x, y, z = seat[k] if k < 3 else (-1.9 + 3.8 * ((k * 0.618) % 1), -1.55 + 3.1 * ((k * 0.7549 + 0.2) % 1), 1.05 + 1.4 * ((k * 0.5698 + 0.4) % 1))
        M = T(x, y, z, rnd.uniform(-5, 5)) @ tilt(rnd.uniform(3, 13) if k > 2 else 4)
        if lod == 2:
            m.strut(tuple(M @ Vector((0, -0.42, 0))), tuple(M @ Vector((0, 0.42, 0))), 0.025, 0.025, shaft)
            continue
        m.tube([(tuple(M @ Vector((0, -0.38, 0))), 0.008), (tuple(M @ Vector((0, 0.42, 0))), 0.008)], shaft, n=(5, 3)[lod])
        m.add([(-0.02, -0.38, 0), (0.02, -0.38, 0), (0, -0.38, 0.012), (0, -0.38, -0.012), (0, -0.46, 0)], [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4)], iron(), smooth=False, M=M, hint=lambda c, o=M @ Vector((0, -0.4, 0)): c - o)
        for a in (0, 120, 240)[:3 if lod == 0 else 2]:
            R = M @ Matrix.Rotation(math.radians(a), 4, 'Y')
            two(m, [tuple(R @ Vector(p)) for p in ((0, 0.23, 0.007), (0, 0.41, 0.007), (0, 0.43, 0.042), (0, 0.29, 0.042))], [(0, 1, 2, 3)], feather[k % 4 == 1])
    if lod < 2:
        m.lathe([(0.0, -0.045), (0.07, -0.03), (0.1, 0.03), (0.08, 0.045), (0.06, 0.01), (0, 0.0)], flat('twigNest', '#7a6242', bands=True), n=10, M=T(0.43, 0.55, 1.66))
    return out(m, cols, 2.6)


def reed_hide(spec, lod=0):
    """A hide of reeds bound to poles, three metres wide and open behind: three slits in its front (-y) at three heights, the lowest for
    children, and a plank to sit on. Point `seat`, looking out."""
    m, rnd, cols = begin(spec, lod)
    reeds, lash = [flat('hideReedA', '#9a8a56', bands=True), flat('hideReedB', '#857748', bands=True), flat('hideReedC', '#a99a66', bands=True)], dot(ROPE)
    pole = wood(CANE)
    hx, y0, y1 = 1.45, -0.95, 0.85
    slits = ((-1.0, 0.62), (0.0, 0.95), (0.95, 1.42))

    def blade(x, y, z0, z1, k, lean=0.0, face=0):
        w = 0.055 if lod == 0 else 0.11
        M = T(x, y, 0, face)
        m.taper((0, 0), z0, z1, (w * 1.5, 0.05), (w * (1.0 if z1 > 1.5 else 1.5), 0.03), reeds[k % 3], M=M @ tilt(lean, 'Y'), skip=('bottom',))
    step = (0.075, 0.15, 0.0)[lod]
    if lod == 2:
        for x0, x1, a in ((-hx, hx, None),):
            m.box((x0, y0 - 0.04, -0.1), (x1, y0 + 0.04, 1.9), reeds[0], skip=('bottom',))
        for x, z in slits:
            m.box((x - 0.24, y0 - 0.05, z - 0.06), (x + 0.24, y0 - 0.04, z + 0.06), dot('#2b2622'), skip=('back',))
        for s in (-1, 1):
            m.box((s * hx - 0.04, y0 + 0.04, -0.1), (s * hx + 0.04, y1, 1.8), reeds[1], skip=('bottom',))
    else:
        k = 0
        for i in range(round(2 * hx / step) + 1):
            x = -hx + step * i
            top, hole = 1.88 + 0.14 * math.sin(i * 2.7), next((z for a, z in slits if abs(x - a) < 0.25), None)
            for a, b in ((-0.1, top),) if hole is None else ((-0.1, hole - 0.06), (hole + 0.06, top)):
                blade(x, y0 + 0.02 * (i % 2), a, b, i * 5 + i // 3, lean=1.2 * math.sin(i * 1.9) if hole is None else 0)
        for s in (-1, 1):
            for i in range(1, round((y1 - y0) / step) + 1):
                blade(s * (hx - 0.02 * (i % 2)), y0 + step * i, -0.1, 1.8 + 0.14 * math.sin(i * 3.1 + s), i * 7 + 1, lean=1.2 * math.sin(i * 2.1), face=90)
        for z in (0.3, 1.12, 1.68):  # poles they are bound to, inside
            rod(m, T(), (-hx - 0.12, y0 + 0.06, z), (hx + 0.12, y0 + 0.06, z), 0.022, pole['X'], n=6)
            for s in (-1, 1):
                rod(m, T(), (s * (hx - 0.05), y0 - 0.1, z + 0.03), (s * (hx - 0.05), y1 + 0.1, z + 0.03), 0.022, pole['Y'], n=6)
        for s in (-1, 1):
            for y in (y0 + 0.08, y1 - 0.03):
                rod(m, T(), (s * (hx - 0.09), y, -0.3), (s * (hx - 0.09), y, 1.95), 0.032, pole['Z'], n=7)
                if lod == 0:
                    for z in (0.32, 1.14, 1.7):
                        P.ball(m, (s * (hx - 0.08), y, z), 0.05, lash, n=6, rings=4)
    for i in range((22, 11, 1)[lod]):  # a thin roof, sloping back
        w = 2 * (hx + 0.12) / (22, 11, 1)[lod]
        x = -hx - 0.12 + w * i
        z = 0.02 * (i % 2)
        m.add([(x, y0 - 0.28, 1.99 + z), (x + w * 1.06, y0 - 0.28, 1.99 + z), (x + w * 1.06, y0 + 1.1, 1.84 + z), (x, y0 + 1.1, 1.84 + z), (x, y0 - 0.28, 1.94 + z), (x + w * 1.06, y0 - 0.28, 1.94 + z), (x + w * 1.06, y0 + 1.1, 1.79 + z), (x, y0 + 1.1, 1.79 + z)],
              [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6), (0, 3, 7, 4), (1, 2, 6, 5)], reeds[i % 3], smooth=False, hint=lambda c, o=Vector((x + w / 2, y0 + 0.41, 1.89 + z)): Vector(((c.x - o.x) * 3, (c.y - o.y), (c.z - o.z) * 12)))
    t = wood(OLD)
    if lod < 2:
        m.box((-1.1, -0.15, 0.36), (1.1, 0.15, 0.41), t['X'])
        for s in (-1, 1):
            drum(m, T(s * 0.8, 0), 0.13, -0.05, 0.36, t['Z'], n=8)
    cols += [((-hx - 0.05, y0 - 0.06, 0), (hx + 0.05, y0 + 0.08, 1.95)), ((-hx - 0.05, y0, 0), (-hx + 0.12, y1, 1.9)), ((hx - 0.12, y0, 0), (hx + 0.05, y1, 1.9)), ((-1.1, -0.15, 0), (1.1, 0.15, 0.41))]
    return out(m, cols, 2.1, [point('seat', (0, 0.0, 0.41), (0, 0.5, 0), 0), point('look', (0, y0, 0.95))])


# -- small things ---------------------------------------------------------------------------------------------------------

def broom(m, M, h=1.45, k=0):
    """A straw broom, bristles down, its foot at the origin of `M`."""
    rod(m, M, (0, 0, 0.42), (0.01 * (k % 3 - 1), 0, h), 0.0135, wood((PALE, MID, '#94785a')[k % 3])['Z'], n=6)
    m.lathe([(0.02, 0.56), (0.05, 0.47), (0.058, 0.4), (0.085, 0.2), (0.115, 0.0), (0, 0.0)], flat('broomStraw', STRAW, bands=True), n=9, M=M @ Matrix.Diagonal((1.05, 0.6, 1, 1)))
    for z in (0.47, 0.4):
        m.lathe([(0.052, z - 0.012), (0.062, z), (0.052, z + 0.012)], dot((RED, '#6a4a38', '#4f5f6e')[k % 3]), n=9, M=M @ Matrix.Diagonal((1.05, 0.62, 1, 1)))
    for i in range(5):
        x = -0.07 + 0.035 * i
        m.strut(tuple(M @ Vector((x * 0.7, 0.0, 0.12))), tuple(M @ Vector((x * 1.35, -0.03 * (i % 2), -0.03 - 0.012 * (i % 3)))), 0.012, 0.01, flat('broomStraw', STRAW, bands=True))


def small_thing(m, spec):
    what, d, t, pale = spec['thing'], wood(OLD), wood(MID), wood(PALE)
    brass, lea = flat('oldBrass', '#a88a4a'), flat('bootLeather', '#4a372a', bands=True)
    # .. on a wall: out toward -y, the origin in the middle of the back
    if what == 'pinned':  # blank: the owner's picture goes on it
        m.box((-0.24, -0.014, -0.19), (0.24, -0.006, 0.19), paper())
        for s in (-1, 1):
            P.ball(m, (s * 0.21, -0.016, 0.165), 0.009, dot(RED), n=6, rings=4)
            m.box((s * 0.21 - 0.004, -0.012, 0.161), (s * 0.21 + 0.004, 0.0, 0.169), iron())
    elif what == 'framed':
        for s in (-1, 1):
            m.box((s * 0.18 - 0.02, -0.036, -0.25), (s * 0.18 + 0.02, 0, 0.25), t['Z'])
            m.box((-0.16, -0.032, s * 0.23 - 0.02), (0.16, 0, s * 0.23 + 0.02), t['X'])
        m.box((-0.16, -0.012, -0.21), (0.16, 0, 0.21), paper())
        strokes(m, T(0, -0.012, 0.02), 0.25, 0.32, 9)
        m.box((0.02, -0.0145, -0.175), (0.07, -0.0125, -0.13), dot(RED))
        for a in (-0.02, 0.05):  # folded in four once, and for a long time
            m.box((-0.155, -0.0135, a - 0.0015), (0.155, -0.0125, a + 0.0015), flat('crease', '#c9bd9f'))
    elif what == 'sword':  # plain and old, on two pegs
        M = tilt(-2, 'Y')
        blade = flat('oldPlate', '#7d7a78', bands=True)
        v = [(-0.56, -0.07, 0.0), (-0.48, -0.07, 0.022), (0.27, -0.07, 0.026), (0.27, -0.07, -0.022), (-0.47, -0.07, -0.02)]
        ridge = [(-0.54, 0, 0.001), (0.27, 0, 0.002)]
        for s in (-1, 1):
            q = v + [(x, -0.07 + s * 0.007, z) for x, _, z in ridge]
            m.add([tuple(M @ Vector(p)) for p in q], [(0, 1, 5), (1, 2, 6, 5), (0, 5, 4), (4, 5, 6, 3)], blade, smooth=False, hint=(0, s, 0))
        m.box((0.27, -0.088, -0.065), (0.295, -0.052, 0.065), brass, M=M)
        rod(m, M, (0.295, -0.07, 0.002), (0.5, -0.07, 0.002), 0.017, cloth('#4a4136'), n=7)
        for k in range(6):
            m.lathe([(0.018, -0.004), (0.021, 0), (0.018, 0.004)], dot('#2f2a26'), n=7, M=M @ Matrix.Translation((0.32 + 0.032 * k, -0.07, 0.002)) @ tilt(90, 'Y'))
        P.ball(m, tuple(M @ Vector((0.515, -0.07, 0.002))), 0.026, brass, n=8, rings=5)
        for x, z in ((-0.3, -0.042), (0.2, -0.045)):
            rod(m, M, (x, 0.0, z + 0.004), (x, -0.108, z + 0.012), 0.012, d['Y'], n=6)
            m.box((x - 0.04, -0.014, z - 0.05), (x + 0.04, 0, z + 0.07), d['Z'], M=M)
    elif what == 'mask':  # white paper, two holes, no face yet
        n, k, v = 10, 5, []
        for j in range(k + 1):
            u = j / k
            for i in range(n):
                a = 2 * math.pi * i / n
                r = 0.13 * math.sin(math.pi / 2 * u) ** 0.8
                z = r * 1.42 * math.sin(a)
                v.append((r * math.cos(a) * (1 - 0.2 * (z < 0) * abs(z) / 0.18), -0.066 + 0.056 * u ** 2.4, z - 0.03))
        f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k) for i in range(n)]
        two(m, v, f, paper('#ece6d6'), smooth=True)
        for s in (-1, 1):
            m.add([(s * 0.05 + 0.024 * math.cos(q * math.pi / 3), -0.0665, 0.012 + 0.01 * math.sin(q * math.pi / 3)) for q in range(6)], [tuple(range(6))], dot('#1f1a18'), smooth=False, hint=(0, -1, 0))
            rope(m, [(s * 0.122, -0.012, 0.0), (s * 0.07, -0.01, 0.1), (0, -0.018, 0.185)], 0.003, n=4)
        nose = [(-0.006, -0.066, 0.02), (0.006, -0.066, 0.02), (0.019, -0.064, -0.045), (-0.019, -0.064, -0.045), (0, -0.089, -0.042)]
        m.add(nose, [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], paper('#ece6d6'), smooth=False, hint=lambda c: Vector((c.x, -0.02, -0.004 if c.z < -0.04 else 0.004)))
        m.add([(-0.026, -0.066, -0.09), (0, -0.068, -0.097), (0.026, -0.066, -0.09), (0, -0.068, -0.087)], [(0, 1, 2, 3)], dot('#1f1a18'), smooth=False, hint=(0, -1, 0))
        rod(m, T(), (0, 0, 0.183), (0, -0.035, 0.187), 0.004, iron(), n=5)
    elif what == 'nail':
        m.strut((0, 0, -0.004), (0, -0.105, 0.012), 0.011, 0.011, iron())
        m.box((-0.015, -0.115, -0.003), (0.015, -0.104, 0.028), iron(), M=tilt(-6))
    elif what == 'brooms':
        n = spec['n']
        m.box((-0.15 * n, -0.03, 0.42), (0.15 * n, 0, 0.5), t['X'])
        for k in range(n):
            x = -0.15 * n + 0.15 + 0.3 * k
            rod(m, T(), (x, 0, 0.46), (x, -0.085, 0.475), 0.01, d['Y'], n=5)
            broom(m, T(x, -0.085, -0.72 + 0.012 * (k % 3)), 1.38 + 0.05 * ((k * 2) % 3), k)
            m.lathe([(0.012, -0.004), (0.017, 0), (0.012, 0.004), (0.008, 0)], dot(ROPE), n=7, loop=True, M=T(x, -0.085, 0.47))
    elif what == 'whitewash':
        low = [(1.5 - 0.125 * k, -1.06 - 0.035 * ((k * 5) % 4) / 3 - (0.09 if k == 9 else 0)) for k in range(25)]  # the brush went over its edge, and it ran once
        _plank(m, T(), [(-1.5, 1.1), (1.5, 1.1)] + low, -0.03, 0.0, flat('freshWhite', '#efece2'))
    elif what == 'grass':
        straw = [flat('dryGrassA', '#a8965a'), flat('dryGrassB', '#8f7f4a'), flat('dryGrassC', '#bba968')]
        for k in range(26):
            u = -1 + 2 * k / 25
            y = -0.045 - 0.03 * (k % 3)
            m.tube([((u * 0.055, y * 0.8, 0.2 + 0.012 * (k % 4)), 0.004), ((u * 0.012, -0.045 - 0.01 * (k % 3 - 1), 0.09), 0.004), ((u * 0.075, y, -0.05), 0.004), ((u * 0.14, y * 0.9, -0.16 - 0.03 * (k * 7 % 5) / 4), 0.002)], straw[k % 3], n=3, side_ref=(0, 1, 0))
            if k % 3 == 0:
                P.ball(m, (u * 0.142, y * 0.9, -0.165 - 0.03 * (k * 7 % 5) / 4), 0.008, straw[2], n=4, rings=3, squash=(1, 1, 2.2))
        m.lathe([(0.02, 0.075), (0.029, 0.09), (0.02, 0.105)], dot(ROPE), n=8, M=T(0, -0.045))
        rope(m, [(0, -0.02, 0.1), (0, -0.012, 0.16), (0, -0.018, 0.19)], 0.004, n=4)
        rod(m, T(), (0, 0, 0.185), (0, -0.035, 0.19), 0.005, iron(), n=5)
    # .. that stand
    elif what == 'boots':
        for s in (-1, 1):
            M = T(s * 0.085, 0.02 * s, 0, 7 * s)
            under = [(0.044, -0.03), (0.05, -0.09), (0.042, -0.145), (0.018, -0.172), (-0.018, -0.172), (-0.042, -0.145), (-0.05, -0.09), (-0.044, -0.03), (-0.046, 0.05), (-0.03, 0.092), (0.03, 0.092), (0.046, 0.05)]
            m.add([(x, y, 0) for x, y in under] + [(x, y, 0.018) for x, y in under], [tuple(range(12, 24))] + [(i, (i + 1) % 12, 12 + (i + 1) % 12, 12 + i) for i in range(12)], dot('#2a201a'), smooth=False, M=M,
                  hint=lambda c, o=M @ Vector((0, -0.04, 0.012)): Vector((c.x - o.x, c.y - o.y, 9 * (c.z - o.z) if c.z > 0.015 else 0)))
            m.tube([(tuple(M @ Vector(p)), r) for p, r in (((0, 0.06, 0.05), 0.045), ((0, 0.0, 0.066), 0.05), ((0, -0.06, 0.053), 0.044), ((0, -0.115, 0.043), 0.039), ((0, -0.15, 0.036), 0.028), ((0, -0.166, 0.031), 0.012))], lea, n=9, side_ref=(1, 0, 0), cap_end=True)
            fold = 0.02 if s > 0 else 0.0  # one of them has given up standing straight
            m.tube([(tuple(M @ Vector(p)), r) for p, r in (((0, 0.045, 0.015), 0.05), ((0, 0.045, 0.1), 0.052), ((fold, 0.05, 0.17), 0.047), ((fold * 2.4, 0.052, 0.27), 0.06))], lea, n=9, side_ref=(1, 0, 0))
            m.lathe([(0, 0), (0.0555, 0.002)], dot('#1f1814'), n=9, M=M @ Matrix.Translation((fold * 2.3, 0.052, 0.255)), hint=(0, 0, 1))
            m.lathe([(0.053, -0.008), (0.06, 0), (0.053, 0.008)], dot(ROPE), n=9, M=M @ Matrix.Translation((fold * 0.4, 0.046, 0.12)))
    elif what == 'cord':  # round a branch as thick as an arm: scale it to the branch, whose run is along x
        red = dot(RED)
        for k in range(4):
            x = -0.045 + 0.028 * k
            m.lathe([(0.1, -0.011), (0.122, 0), (0.1, 0.011)], red, n=13, M=T(x) @ tilt(90 + 4 * (k % 2), 'Y'))
        P.ball(m, (0, -0.128, 0), 0.03, red, n=8, rings=5)
        for s in (-1, 1):
            m.tube([((0, -0.13, 0), 0.011), ((s * 0.13, -0.155, 0.075), 0.012), ((s * 0.285, -0.16, 0.07), 0.012), ((s * 0.255, -0.155, -0.02), 0.012), ((s * 0.12, -0.145, -0.012), 0.012), ((0, -0.13, 0), 0.011)], red, n=6, side_ref=(0, 1, 0))
            m.tube([((0, -0.135, -0.01), 0.011), ((s * 0.05, -0.15, -0.09), 0.011), ((s * 0.075, -0.14, -0.19), 0.011)], red, n=6, cap_end=True, side_ref=(0, 1, 0))
            P.ball(m, (s * 0.075, -0.14, -0.2), 0.018, red, n=6, rings=4)
    elif what == 'gift':
        c = cloth('#7a8a7a')
        m.box((-0.17, -0.13, 0.0), (0.17, 0.13, 0.17), c, skip=('bottom',))
        m.add([(-0.17, -0.13, 0.17), (0.17, -0.13, 0.17), (0.17, 0.13, 0.17), (-0.17, 0.13, 0.17), (-0.03, -0.025, 0.225), (0.03, -0.025, 0.225), (0.03, 0.025, 0.225), (-0.03, 0.025, 0.225)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], c, smooth=False, hint=(0, 0, 1))
        P.ball(m, (0, 0, 0.245), 0.042, c, n=8, rings=5, squash=(1.1, 0.9, 0.8))
        for s in (-1, 1):  # the ears of the knot
            two(m, [(0, -0.02, 0.25), (0, 0.025, 0.26), (s * 0.15, 0.055, 0.31), (s * 0.19, 0.0, 0.265), (s * 0.13, -0.04, 0.25)], [(0, 1, 2, 3, 4)], c)
        two(m, [(0.02, -0.03, 0.24), (0.035, -0.02, 0.245), (0.1, -0.139, 0.165), (0.09, -0.139, 0.16)], [(0, 1, 2, 3)], dot(ROPE))
        m.box((0.05, -0.142, 0.065), (0.14, -0.136, 0.165), paper())
        strokes(m, T(0.095, -0.142, 0.115), 0.06, 0.07, 3, thick=0.006)
    elif what == 'book':  # on a slope one reads at standing; the reader is at -y
        for s in (-1, 1):
            m.box((s * 0.22 - 0.03, -0.17, 0), (s * 0.22 + 0.03, 0.17, 0.05), d['Y'], skip=('bottom',))
            m.strut((s * 0.22, 0.0, 0.05), (s * 0.22, 0.03, 0.82), 0.055, 0.07, d['Z'])
        m.box((-0.2, -0.02, 0.3), (0.2, 0.03, 0.36), d['X'])
        M = T(0, 0, 0.87) @ tilt(24)
        m.box((-0.34, -0.23, -0.025), (0.34, 0.23, 0.0), t['X'], M=M)
        m.box((-0.34, -0.245, -0.025), (0.34, -0.225, 0.035), t['X'], M=M)
        m.box((-0.3, -0.2, 0.0), (0.3, 0.19, 0.012), cloth('#4a3a44'), M=M)
        sec = [(0.0, 0.03), (0.04, 0.052), (0.12, 0.056), (0.22, 0.044), (0.28, 0.03)]
        for s in (-1, 1):
            v = [(s * x, y, z) for y in (-0.185, 0.175) for x, z in sec] + [(s * x, y, 0.012) for y in (-0.185, 0.175) for x, _ in sec]
            m.add(v[:10], [(i, i + 1, i + 6, i + 5) for i in range(4)], paper(), smooth=True, M=M, hint=(0, 0, 1))
            for y0, h in ((0, -1), (5, 1)):
                m.add([v[y0 + i] for i in range(5)] + [v[10 + y0 + i] for i in range(4, -1, -1)], [tuple(range(10))], flat('pageEdge', '#c9bd9f'), smooth=False, M=M, hint=M.to_3x3() @ Vector((0, h, 0)))
            m.add([v[4], v[9], v[19], v[14]], [(0, 1, 2, 3)], flat('pageEdge', '#c9bd9f'), smooth=False, M=M, hint=M.to_3x3() @ Vector((s, 0, 0)))
            for r in range(8):
                y = 0.13 - 0.036 * r
                e = 0.215 if (r + (s > 0)) % 4 else 0.15
                q = [(s * 0.055, y - 0.005, 0.0555), (s * 0.12, y - 0.005, 0.0585), (s * e, y - 0.005, 0.047 if e > 0.2 else 0.055)]
                m.add(q + [(x, y + 0.005, z) for x, _, z in q], [(0, 1, 4, 3), (1, 2, 5, 4)], dot(INK), smooth=False, M=M, hint=(0, 0, 1))
        two(m, [tuple(M @ Vector(p)) for p in ((-0.008, -0.17, 0.034), (0.012, -0.17, 0.034), (0.016, -0.262, 0.03), (-0.004, -0.262, 0.03), (0.02, -0.262, -0.08), (0.0, -0.262, -0.07))], [(0, 1, 2, 3), (3, 2, 4, 5)], cloth(RED))
    elif what == 'cushion':
        c, e = cloth('#7a4a3f'), cloth('#a08a62')
        m.lathe([(0, 0.0), (0.24, 0.0), (0.29, 0.04), (0.3, 0.075), (0.275, 0.115), (0.18, 0.14), (0.05, 0.128), (0, 0.118)], c, n=16)
        m.lathe([(0.293, 0.062), (0.312, 0.075), (0.293, 0.088)], e, n=16)
        P.ball(m, (0, 0, 0.122), 0.018, e, n=7, rings=3, squash=(1, 1, 0.5))
        for k in range(8):
            a = 2 * math.pi * k / 8
            q = [(r * math.cos(a), r * math.sin(a), z) for r, z in ((0.03, 0.129), (0.18, 0.1425), (0.27, 0.12))]
            m.tube([(p, 0.0035) for p in q], e, n=3)
    elif what == 'chair':  # nobody in it; it looks toward -y
        for s in (-1, 1):
            m.strut((s * 0.24, -0.22, 0), (s * 0.235, -0.21, 0.45), 0.045, 0.045, t['Z'])
            m.strut((s * 0.24, 0.24, 0), (s * 0.235, 0.21, 0.5), 0.045, 0.045, t['Z'])
            m.strut((s * 0.235, 0.21, 0.48), (s * 0.225, 0.29, 1.07), 0.045, 0.04, t['Z'])
            m.box((s * 0.237 - 0.013, -0.19, 0.17), (s * 0.237 + 0.013, 0.21, 0.2), t['Y'])
            m.strut((s * 0.24, -0.2, 0.69), (s * 0.235, 0.25, 0.72), 0.05, 0.032, t['Y'])  # arms
            m.strut((s * 0.24, -0.17, 0.44), (s * 0.24, -0.17, 0.69), 0.032, 0.032, t['Z'])
        m.box((-0.215, -0.2, 0.23), (0.215, -0.175, 0.26), t['X'])
        m.box((-0.28, -0.26, 0.44), (0.28, 0.22, 0.475), P.planked(MID, 0.14))
        m.strut((-0.28, 0.285, 1.05), (0.28, 0.285, 1.05), 0.04, 0.085, t['X'])
        for k in range(4):
            x = -0.135 + 0.09 * k
            m.strut((x, 0.215, 0.47), (x, 0.277, 1.02), 0.028, 0.014, t['Z'])
        m.box((-0.2, -0.2, 0.475), (0.2, 0.16, 0.505), cloth('#5f6e7a'))  # worn where whoever it was sat
        m.lathe([(0, 0.0), (0.13, 0.001)], cloth('#54616c'), n=11, M=T(0, -0.03, 0.508), hint=(0, 0, 1))
    elif what == 'dial':
        s_, face = P.stone(0.6, 0.3, hexcol='#8f8c80'), flat('dialStone', '#a5a292', bands=True)
        m.box((-0.44, -0.44, -0.3), (0.44, 0.44, 0.12), s_, skip=('bottom',))
        m.lathe([(0, 0.12), (0.24, 0.12), (0.26, 0.2), (0.18, 0.28), (0.155, 0.7), (0.2, 0.84), (0.27, 0.9), (0.42, 0.93), (0.42, 1.0), (0.4, 1.02), (0, 1.02)], face, n=16, smooth=False)
        m.lathe([(0.335, 1.02), (0.342, 1.026), (0.35, 1.02)], flat('dialCut', '#6f6c60'), n=20)
        for k in range(12):
            a = math.radians(-30 + 20 * k)
            m.box((0.2 if k % 3 else 0.16, -0.006, 1.018), (0.325, 0.006, 1.0245), flat('dialCut', '#6f6c60'), M=kit_z(-a))
            m.box((0.365, -0.012 - 0.006 * (k % 2), 1.018), (0.385, 0.012, 1.0245), flat('dialCut', '#6f6c60'), M=kit_z(-a + 0.12))
        v = [(x, y, z) for x in (-0.008, 0.008) for y, z in ((-0.2, 1.02), (0.13, 1.02), (0.13, 1.2))]  # the hand
        m.add(v, [(0, 1, 2), (3, 4, 5), (0, 2, 5, 3), (1, 2, 5, 4)], brass, smooth=False, hint=lambda c: Vector((c.x * 40, c.y + 0.0, c.z - 1.08)))
        P.ball(m, (0.36, -0.34, 0.12), 0.07, P.flat('#5d6b45'), n=7, rings=4, squash=(1.4, 1, 0.4))
    elif what == 'hookPost':
        m.strut((0, 0, -0.5), (0, 0.03, 2.35), 0.11, 0.11, d['Z'])
        m.box((-0.055, -0.05, 2.33), (0.055, 0.11, 2.42), d['X'])
        m.strut((0, -0.4, 2.16), (0, 0.03, 2.2), 0.05, 0.06, d['Y'])
        m.strut((0, 0.02, 1.86), (0, -0.24, 2.15), 0.04, 0.04, d['Y'])
        m.tube([((0, -0.37, 2.14), 0.009), ((0, -0.37, 2.06), 0.009), ((0, -0.4, 2.0), 0.009), ((0, -0.37, 1.965), 0.009), ((0, -0.33, 1.985), 0.009), ((0, -0.325, 2.01), 0.006)], iron(), n=6, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
        m.lathe([(0.1, 2.0745), (0.0, 2.0745)], flat('lampBlack', '#2b2724'), n=9, M=T(0, -0.36, 0.055) @ Matrix.Diagonal((0.25, 1.2, 1, 1)), hint=(0, 0, -1))  # where the lamp smoked
        m.box((0.052, -0.045, 1.0), (0.0605, 0.06, 1.4), wood(PALE)['Z'])  # worn bright, where people wait with a hand on it
    elif what == 'slotJar':
        c = flat('slotClay', '#9a6a4f', bands=True)
        m.lathe([(0, 0), (0.15, 0), (0.19, 0.05), (0.245, 0.26), (0.235, 0.42), (0.16, 0.55), (0.13, 0.58), (0.145, 0.61), (0, 0.625)], c, n=16)
        m.lathe([(0.235, 0.3), (0.253, 0.315), (0.235, 0.33)], flat('slotClay2', '#7a5240'), n=16)
        m.box((-0.055, -0.009, 0.6), (0.055, 0.009, 0.628), dot('#17120f'), skip=('bottom',))
        m.box((-0.07, -0.02, 0.612), (0.07, -0.0095, 0.632), c)
        m.box((-0.07, 0.0095, 0.612), (0.07, 0.02, 0.632), c)
        m.box((-0.055, -0.25, 0.345), (0.055, -0.215, 0.425), paper())  # a label, blank
        m.lathe([(0, 0), (0.02, 0), (0.02, 0.005), (0, 0.005)], brass, n=9, M=T(0.24, -0.2, 0))
        m.lathe([(0, 0), (0.02, 0), (0.02, 0.005), (0, 0.005)], brass, n=9, M=T(-0.27, -0.12, 0))
    elif what == 'signpost':  # four arms, four ways, all of them blank
        m.strut((0, 0, -0.5), (0.02, 0, 2.7), 0.13, 0.13, d['Z'])
        m.lathe([(0.11, 0), (0.12, 0.03), (0, 0.13)], d['X'], n=4, smooth=False, M=T(0.02, 0, 2.7, 45))
        for k, (a, z, l) in enumerate(((8, 2.42, 0.72), (188, 2.14, 0.66), (98, 1.88, 0.7), (-62, 1.6, 0.58))):
            M = T(0.015, 0, z, a) @ tilt((-3, 4, 0, 6)[k], 'Y')
            c = wood((MID, PALE, MID, '#94785a')[k])['X']
            y0, y1 = -0.095, -0.066
            q = [(-0.14, 0.09), (l - 0.12, 0.09), (l, 0.0), (l - 0.12, -0.09), (-0.14, -0.09), (-0.1, 0)]
            _plank(m, M, q, y0, y1, c)
            for s in (-1, 1):
                P.ball(m, tuple(M @ Vector((0, y0 - 0.002, s * 0.045))), 0.011, iron(), n=5, rings=3)
        for k in range(4):
            TL.boulder(m, random.Random(k), (0.17 * math.cos(k * 1.6), 0.17 * math.sin(k * 1.6), 0.02), (0.13, 0.11, 0.1), C._rockmat(), n=6)
    elif what == 'cups':  # row under row, a slip under each
        zs = shelf(m, [], T(), 1.8, 1.6, 0.26, 5, t)
        tones = [flat('cupA', '#8a7a62'), flat('cupB', '#6f8078'), flat('cupC', '#a5714f'), flat('cupD', '#b5ad98'), flat('cupE', '#4f5f6e')]
        for r, z in enumerate(zs):
            for k in range(11):
                x = -0.78 + 0.156 * k
                if (k * 3 + r * 5) % 17 == 4:
                    continue
                s = 0.9 + 0.12 * ((k * 5 + r) % 4) / 3
                m.lathe([(0, 0), (0.028 * s, 0), (0.045 * s, 0.035), (0.048 * s, 0.085 * s), (0.04 * s, 0.083 * s), (0, 0.025)], tones[(k * 2 + r * 3) % 5], n=7, M=T(x, 0.01 * (k % 2), z))
                m.box((x - 0.035, -0.1555, z - 0.031), (x + 0.035, -0.1445, z - 0.004), paper(), skip=('back',))
                m.box((x - 0.022, -0.1575, z - 0.02), (x + 0.015 + 0.006 * (k % 3), -0.1555, z - 0.014), dot(INK), skip=('back',))
        m.box((-0.87, 0.115, 0.1), (0.87, 0.13, 1.52), P.planked(OLD, 0.2))
    elif what == 'yoke':  # set down: the pole across the two buckets
        m.tube([((-0.88, 0, 0.5), 0.016), ((-0.55, 0, 0.545), 0.024), ((0, 0, 0.57), 0.03), ((0.55, 0, 0.545), 0.024), ((0.88, 0, 0.5), 0.016)], pale['X'], n=8, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
        m.lathe([(0.032, -0.12), (0.042, -0.05), (0.042, 0.05), (0.032, 0.12)], cloth('#8a6a5a'), n=8, M=T(0, 0, 0.57) @ tilt(90, 'Y'))
        for s in (-1, 1):
            M = T(s * 0.68, 0.0)
            m.lathe([(0, 0.0), (0.15, 0.0), (0.185, 0.34), (0.168, 0.34), (0.14, 0.04)], P.planked('#8f7450', 0.09), n=12, M=M, smooth=False)
            m.lathe([(0, 0.27), (0.163, 0.27)] if s < 0 else [(0, 0.04), (0.142, 0.04)], water() if s < 0 else t['X'], n=12, M=M, hint=(0, 0, 1))
            for z, r in ((0.07, 0.158), (0.28, 0.18)):
                m.lathe([(r - 0.002, z - 0.013), (r + 0.007, z), (r + 0.003, z + 0.013)], iron(), n=12, M=M)
            for q in (-1, 1):  # the rope handles go up over the pole
                m.tube([((s * 0.68, q * 0.176, 0.31), 0.007), ((s * 0.68, q * 0.15, 0.42), 0.007), ((s * 0.68, q * 0.03, 0.545), 0.007), ((s * 0.68, 0, 0.56), 0.007)], dot(ROPE), n=5, side_ref=(1, 0, 0))
            m.lathe([(0.021, -0.012), (0.03, 0), (0.021, 0.012)], dot(ROPE), n=8, M=T(s * 0.68, 0, 0.53) @ tilt(90, 'Y'))
        rod(m, T(-0.68, 0), (0.1, -0.1, 0.2), (0.17, -0.22, 0.47), 0.009, d['Z'], n=5)  # a ladle in the full one
    elif what == 'anvil':
        b = flat('anvilIron', '#4a4745', bands=True)
        m.lathe([(0.29, -0.05), (0.27, 0.08), (0.255, 0.5), (0, 0.5)], d['Z'], n=12, smooth=False)
        for z in (0.12, 0.42):
            m.lathe([(0.262, z - 0.022), (0.278, z - 0.022), (0.274, z + 0.022), (0.25, z + 0.022)], iron(), n=12, smooth=False)
        m.taper((0, 0), 0.5, 0.58, (0.36, 0.26), (0.3, 0.2), b, skip=('bottom',))
        m.taper((0, 0), 0.58, 0.68, (0.22, 0.13), (0.2, 0.12), b, skip=('bottom', 'top'))
        m.taper((0, 0), 0.68, 0.75, (0.2, 0.12), (0.42, 0.15), b, skip=('top',))
        m.box((-0.21, -0.075, 0.75), (0.21, 0.075, 0.84), b)
        m.lathe([(0.07, 0), (0.055, 0.1), (0.025, 0.2), (0, 0.235)], b, n=9, M=T(0.209, 0, 0.79) @ tilt(82, 'Y') @ Matrix.Diagonal((0.62, 1, 1, 1)))
        m.box((-0.29, -0.05, 0.79), (-0.21, 0.05, 0.835), b)
        m.box((-0.18, -0.06, 0.84), (0.18, 0.06, 0.843), flat('anvilBright', '#9a9893'), skip=('bottom',))
        m.box((-0.255, -0.014, 0.8345), (-0.227, 0.014, 0.8365), dot('#17120f'), skip=('bottom',))
        rod(m, T(), (-0.16, -0.17, 0.865), (0.2, 0.09, 0.862), 0.013, pale['X'], n=6)  # the hammer lies across it
        m.box((-0.035, -0.055, -0.03), (0.035, 0.055, 0.03), iron(), M=T(0.17, 0.07, 0.872, 36))
    elif what == 'spool':  # as high as you are; every house has twisted a piece, and one can see by the red who had how much madder
        reds = [cloth(c) for c in ('#a8322a', '#8f2c28', '#b5483a', '#7a2a2a', '#a8322a', '#98403a', '#8c8580')]
        for s in (-1, 1):  # it lies in a cradle, its axle along x
            for y in (-0.55, 0.55):
                m.strut((s * 0.72, y, 0), (s * 0.72, y * 0.15, 0.95), 0.1, 0.11, d['Z'])
            m.box((s * 0.72 - 0.06, -0.72, 0), (s * 0.72 + 0.06, 0.72, 0.1), d['Y'], skip=('bottom',))
            m.lathe([(0.12, -0.045), (0.84, -0.045), (0.84, 0.045), (0.12, 0.045)], t['Y'], n=20, smooth=False, loop=True, M=T(s * 0.56, 0, 0.95) @ tilt(90, 'Y'))
            for k in range(2):  # two boards across each cheek
                a = math.radians(55 + 90 * k)
                e = Vector((0, math.cos(a), math.sin(a))) * 0.78
                x = s * (0.614 + 0.004 * k)
                m.strut((x, -e.y, 0.95 - e.z), (x, e.y, 0.95 + e.z), 0.03, 0.11, d['Y'])
        rod(m, T(), (-0.86, 0, 0.95), (0.86, 0, 0.95), 0.065, d['X'], n=9)
        n, w = 22, 1.02 / 22
        for k in range(n):
            x = -0.51 + w * (k + 0.5)
            r = 0.66 + 0.035 * math.sin(k * 0.9) + 0.012 * (k % 2)
            m.lathe([(r - 0.045, -w / 2), (r, -w * 0.28), (r, w * 0.28), (r - 0.045, w / 2)], reds[(k * 3 + k // 5) % 6 if k not in (13, 14) else 6], n=18, M=T(x, 0, 0.95) @ tilt(90, 'Y'))
        rope(m, [(0.2, -0.675, 0.95), (0.22, -0.7, 0.45), (0.25, -0.76, 0.03), (0.42, -0.86, 0.02), (0.55, -0.72, 0.02), (0.4, -0.66, 0.02)], 0.018, n=6, mat=dot(RED))
    elif what == 'score':  # a wall of boards, nothing on it but strokes: four and one across
        for x in (-1.92, 0, 1.92):
            m.box((x - 0.07, -0.03, -0.4), (x + 0.07, 0.12, 2.1), d['Z'], skip=('bottom',))
        for k in range(8):
            m.box((-1.98 + 0.01 * (k % 2), -0.075, 0.22 + 0.235 * k), (1.98 - 0.012 * (k % 3), -0.03, 0.445 + 0.235 * k), wood((MID, OLD, '#7f6344')[k % 3])['X'])
        m.box((-2.0, -0.13, 2.08), (2.0, 0.14, 2.15), d['X'])
        chalk = flat('chalkMark', '#dcd6c6')
        for r in range(7):
            x = -1.85
            for g in range(3 + (r * 5) % 6):
                for k in range(5 if (g + r) % 5 else 3):
                    z = 0.35 + 0.235 * r + 0.008 * math.sin(g * 3 + k)
                    if k < 4:
                        m.strut((x + 0.045 * k, -0.077, z - 0.065), (x + 0.045 * k + 0.008 * math.sin(k * 5 + g), -0.077, z + 0.065), 0.011, 0.005, chalk)
                    else:
                        m.strut((x - 0.03, -0.0795, z - 0.045), (x + 0.17, -0.0795, z + 0.045), 0.011, 0.005, chalk)
                x += 0.3
        m.box((1.55, -0.13, 0.4), (1.85, -0.075, 0.43), t['X'])
        for k in range(3):
            rod(m, T(), (1.6 + 0.07 * k, -0.105, 0.437), (1.65 + 0.07 * k, -0.095, 0.437), 0.008, chalk, n=5)
    elif what == 'flags':  # red to stop, black to slow, white to be somewhere else; one yellow, much used
        for s in (-1, 1):
            m.box((s * 0.66 - 0.03, -0.19, 0), (s * 0.66 + 0.03, 0.19, 0.06), d['Y'], skip=('bottom',))
            m.strut((s * 0.66, 0, 0.06), (s * 0.66, 0, 0.78), 0.055, 0.055, d['Z'])
        m.box((-0.7, -0.055, 0.66), (0.7, 0.055, 0.7), t['X'])
        m.box((-0.66, -0.055, 0.12), (0.66, 0.055, 0.16), t['X'])
        dye = {'r': RED, 'k': '#2f2a2c', 'w': '#e2ddcf', 'y': '#c99a3a'}
        for k, c in enumerate('rrrkkkwwwy'):
            x, y = -0.585 + 0.13 * k, 0.0
            lean = 0.02 * math.sin(k * 2.1)
            rod(m, T(), (x, y, 0.16), (x + lean, y, 1.27), 0.009, pale['Z'], n=5)
            v = [(x + lean + 0.008, y, 1.25), (x + lean + 0.008, y, 0.98), (x + lean + 0.06, y - 0.035, 1.225), (x + lean + 0.055, y - 0.03, 0.935), (x + lean + 0.1, y - 0.015, 1.17), (x + lean + 0.09, y - 0.012, 0.88)]
            two(m, v, [(0, 1, 3, 2), (2, 3, 5, 4)], cloth(dye[c]))
    elif what == 'sticks':
        P.barrel(m, P.planked('#8a6a44', 0.1), iron(), r=0.27, h=0.68)
        m.lathe([(0, 0.0), (0.2, 0.0)], dot('#1f1a16'), n=12, M=T(0, 0, 0.6815), hint=(0, 0, 1))
        for k in range(12):
            a = k * 2.399
            r = 0.17 * math.sqrt((k + 0.5) / 12)
            x, y = r * math.cos(a), r * math.sin(a)
            h, c = 1.05 + 0.13 * ((k * 5) % 4) / 3, wood((PALE, MID, OLD, '#94785a')[k % 4])['Z']
            tip = (x * 1.75, y * 1.75, h)
            rod(m, T(), (x * 0.8, y * 0.8, 0.5), tip, 0.0125, c, n=6)
            if k % 3 == 0:  # a crook
                e = Vector((math.cos(a + 1), math.sin(a + 1), 0))
                q = Vector(tip)
                m.tube([(tuple(q), 0.0125), (tuple(q + Vector((0, 0, 0.055)) + e * 0.01), 0.0125), (tuple(q + Vector((0, 0, 0.085)) + e * 0.05), 0.0125), (tuple(q + Vector((0, 0, 0.055)) + e * 0.095), 0.0115), (tuple(q + Vector((0, 0, 0.02)) + e * 0.1), 0.011)], c, n=6, cap_end=True)
            elif k % 3 == 1:
                P.ball(m, (tip[0], tip[1], tip[2] + 0.012), 0.026, c, n=7, rings=5)
            else:
                m.box((-0.045, -0.014, -0.012), (0.045, 0.014, 0.014), c, M=T(*tip, math.degrees(a)))
            if k == 4:  # hardly any stick left between the notches
                for j in range(7):
                    p = Vector((x * 0.8, y * 0.8, 0.5)).lerp(Vector(tip), 0.42 + 0.075 * j)
                    m.box((-0.014, -0.014, -0.005), (0.014, 0.014, 0.005), dot('#d8c9a2'), M=Matrix.Translation(p))


def _plank(m, M, q, y0, y1, mat):
    """A flat board of any outline, `q` in x and z, between y0 and y1 of `M`."""
    n = len(q)
    o = Vector((sum(p[0] for p in q) / n, 0, sum(p[1] for p in q) / n))
    for y, s in ((y0, -1), (y1, 1)):
        m.add([(x, y, z) for x, z in q], [tuple(range(n))], mat, smooth=False, M=M, hint=tuple(M.to_3x3() @ Vector((0, s, 0))))
    for i in range(n):
        a, b = q[i], q[(i + 1) % n]
        e = Vector((b[1] - a[1], 0, a[0] - b[0]))
        if e.dot(Vector(((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2)) - o) < 0:
            e = -e
        m.add([(a[0], y0, a[1]), (b[0], y0, b[1]), (b[0], y1, b[1]), (a[0], y1, a[1])], [(0, 1, 2, 3)], mat, smooth=False, M=M, hint=tuple(M.to_3x3() @ e))


# -- the list -----------------------------------------------------------------------------------------------------------------

L.RECIPES.update({'caveMouth': cave_mouth, 'tunnelMouth': tunnel_mouth, 'arrowsInAir': arrows_in_air, 'hideOfReeds': reed_hide})
kits.PROPS.update({'smallThing': small_thing})

BUILDINGS = [
    ('caveMouth', 8.0, 6.0, {'land': 'caveMouth'}),
    ('tunnelMouth', 5.0, 5.0, {'land': 'tunnelMouth'}),
    ('arrowsInAir', 4.0, 4.0, {'land': 'arrowsInAir'}),
    ('hideOfReeds', 3.0, 2.0, {'land': 'hideOfReeds'}),
]
PROPS = [
    # on a wall: the origin on the wall, in the middle of the piece
    ('beeDrawing', 0.5, 0.03, {'prop': 'smallThing', 'thing': 'pinned'}, []),
    ('framedLetter', 0.4, 0.04, {'prop': 'smallThing', 'thing': 'framed'}, []),
    ('swordOnWall', 1.2, 0.12, {'prop': 'smallThing', 'thing': 'sword'}, []),
    ('paperMask', 0.3, 0.08, {'prop': 'smallThing', 'thing': 'mask'}, []),
    ('wallNail', 0.05, 0.12, {'prop': 'smallThing', 'thing': 'nail'}, []),
    ('sixBrooms', 1.8, 0.3, {'prop': 'smallThing', 'thing': 'brooms', 'n': 6}, []),
    ('threeBrooms', 0.9, 0.3, {'prop': 'smallThing', 'thing': 'brooms', 'n': 3}, []),
    ('whiteWallPanel', 3.0, 0.05, {'prop': 'smallThing', 'thing': 'whitewash'}, []),
    ('grassBunch', 0.3, 0.1, {'prop': 'smallThing', 'thing': 'grass'}, []),
    # that stand, or lie
    ('bootPair', 0.35, 0.35, {'prop': 'smallThing', 'thing': 'boots'}, []),
    ('redCordTied', 0.6, 0.3, {'prop': 'smallThing', 'thing': 'cord'}, []),
    ('leftGift', 0.4, 0.3, {'prop': 'smallThing', 'thing': 'gift'}, []),
    ('openBook', 0.7, 0.5, {'prop': 'smallThing', 'thing': 'book'}, [((-0.34, -0.22, 0), (0.34, 0.22, 1.0))]),
    ('seatCushion', 0.6, 0.6, {'prop': 'smallThing', 'thing': 'cushion'}, []),
    ('emptyChair', 0.6, 0.6, {'prop': 'smallThing', 'thing': 'chair'}, [((-0.27, -0.25, 0), (0.27, 0.24, 0.5)), ((-0.27, 0.18, 0.5), (0.27, 0.32, 1.08))]),
    ('sundial', 0.9, 0.9, {'prop': 'smallThing', 'thing': 'dial'}, [((-0.44, -0.44, 0), (0.44, 0.44, 0.12)), ((-0.32, -0.32, 0.1), (0.32, 0.32, 1.03))]),
    ('emptyHookPost', 0.3, 0.6, {'prop': 'smallThing', 'thing': 'hookPost'}, [((-0.08, -0.08, 0), (0.08, 0.1, 2.4))]),
    ('slotJar', 0.6, 0.5, {'prop': 'smallThing', 'thing': 'slotJar'}, [((-0.22, -0.22, 0), (0.22, 0.22, 0.62))]),
    ('signpostArms', 1.4, 1.4, {'prop': 'smallThing', 'thing': 'signpost'}, [((-0.1, -0.1, 0), (0.1, 0.1, 2.8))]),
    ('cupShelf', 1.8, 0.3, {'prop': 'smallThing', 'thing': 'cups'}, [((-0.9, -0.15, 0), (0.9, 0.14, 1.6))]),
    ('yokeAndBuckets', 1.8, 0.5, {'prop': 'smallThing', 'thing': 'yoke'}, [((-0.87, -0.19, 0), (-0.49, 0.19, 0.55)), ((0.49, -0.19, 0), (0.87, 0.19, 0.55))]),
    ('anvil', 0.9, 0.6, {'prop': 'smallThing', 'thing': 'anvil'}, [((-0.27, -0.27, 0), (0.27, 0.27, 0.5)), ((-0.29, -0.1, 0.5), (0.42, 0.1, 0.85))]),
    ('cordSpool', 1.8, 1.7, {'prop': 'smallThing', 'thing': 'spool'}, [((-0.78, -0.72, 0), (0.78, 0.72, 1.75))]),
    ('scoreWall', 4.0, 0.3, {'prop': 'smallThing', 'thing': 'score'}, [((-2.0, -0.09, 0), (2.0, 0.12, 2.2))]),
    ('flagRack', 1.4, 0.4, {'prop': 'smallThing', 'thing': 'flags'}, [((-0.7, -0.12, 0), (0.7, 0.12, 1.2))]),
    ('walkingSticks', 0.7, 0.7, {'prop': 'smallThing', 'thing': 'sticks'}, [((-0.27, -0.27, 0), (0.27, 0.27, 0.95))]),
]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
