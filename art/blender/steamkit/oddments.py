"""Small things that open rows of the finish list still wanted. A set of its own (--set oddments), so no sheet and no model that
stands changes.

Fronts look to -Y, metres, zero at the ground's middle:
  lastWordCuts  same place and same turn as lastWordStone: old cut strokes over one another at three depths, on the stone's front.
                Scratches on the slant only, no upright or level ones, so that no character can be read; the last line stays clear.
  bannerSideA   a war banner of one side: dark red, a swallow tail, torn. No sign on it.
  bannerSideB   the other side's: the blue of campTentBlue, a straight foot, torn.
  pavilionTorn  a torn field pavilion with two seats and a low game board, the game not finished. Nobody is in it.
"""
import math
import random

from mathutils import Vector, geometry

import kit
import kits
import parts as P
import country as C
import landmarks as L
import soul
from wayside import T, turn


def paint(tag, hexcol, bands=False):
    return P.flat(hexcol, name='od' + tag + hexcol.lstrip('#'), bands=bands)


def both(m, v, faces, mat, look):
    """A sheet seen from both sides."""
    n = Vector(look).normalized()
    for s in (1, -1):
        m.add([Vector(p) + n * 0.004 * s for p in v], faces, mat, smooth=False, hint=tuple(n * s))


# -- the Stone of the Last Word ------------------------------------------------------------------------------------------

class _Faces:
    """Takes what soul._standing would put in a model, so that the stone can be measured and not built again."""

    def add(self, v, faces, mat, smooth=True, hint=None, M=None, **_):
        v = [M @ Vector(p) for p in v]
        self.tris = [(v[f[0]], v[f[i]], v[f[i + 1]]) for f in faces for i in range(1, len(f) - 1)]


def _stone(lod):
    """The great stone of lastWordStone at this distance: the same seed (build.py's, of its name) and the same numbers as soul.last_word."""
    rnd, got = random.Random(sum(ord(c) * (i + 1) for i, c in enumerate('lastWordStone'))), _Faces()
    soul._standing(got, rnd, (0, 0.3, 0), 2.9, 2.3, None, lod, lean=(0.03, 0.04), thick=0.42)
    return got.tris


def _front(tris, x, z, proud):
    """The point `proud` metres before the stone's front face at (x, z), or None beside the stone."""
    hits = [geometry.intersect_ray_tri(*t, Vector((0, 1, 0)), Vector((x, -3, z)), True) for t in tris]
    ys = [h.y for h in hits if h is not None]
    return Vector((x, min(ys) - proud, z)) if ys else None


def _strokes(rnd):
    """Three layers of 40 scratches, the oldest first: (middle x, z, half its run, half its width)."""
    out = []
    for _ in range(3):
        layer = []
        while len(layer) < 40:
            x, z = rnd.uniform(-0.62, 0.62), rnd.uniform(0.45, 2.3)
            a = math.radians(rnd.uniform(28, 62) * rnd.choice((-1, 1)))
            long, wide = rnd.uniform(0.04, 0.12), rnd.uniform(0.005, 0.01)
            if 1.55 < z < 1.95:
                continue  # the one line that stops half way
            layer.append((x, z, Vector((math.cos(a) * long, 0, math.sin(a) * long)), wide))
        out.append(layer)
    return out


def last_word_cuts(m, rnd, lod):
    tris = _stone(lod)
    tones = (paint('CutOld', '#6d677b'), paint('CutMid', '#837d93'), paint('CutNew', '#9a94aa'))
    for depth, layer in enumerate(_strokes(rnd)):
        for x, z, run, wide in layer[:(40, 14, 4)[lod]]:
            across = Vector((-run.z, 0, run.x)).normalized() * wide
            stops = (-1, 0, 1) if lod == 0 else (-1, 1)
            pts = [(Vector((x, 0, z)) + run * t, across * (0.35 if t else 1.0)) for t in stops]  # thin at both ends
            v = [_front(tris, q.x, q.z, 0.008 + 0.004 * depth) for p, w in pts for q in (p - w, p + w)]
            if any(p is None for p in v):
                continue
            m.add(v, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(pts) - 1)], tones[depth], smooth=False, hint=(0, -1, 0))
    return [], 2.9


# -- the two sides' banners ----------------------------------------------------------------------------------------------

def banner(m, rnd, hexcol, swallow):
    cloth, wood, tie = paint('War', hexcol), P.timber('#4a3a2e'), paint('Tie', '#2e2824')
    m.lathe([(0.045, -0.4), (0.035, 2.9), (0, 3.0)], wood['Z'], n=6, smooth=False, M=T(0, 0.05, 0))
    m.box((-0.45, -0.02, 2.79), (0.45, 0.05, 2.85), wood['X'])
    for x in (-0.36, 0.36):
        m.box((x - 0.025, -0.05, 2.74), (x + 0.025, 0.06, 2.87), tie)
    nx, nz, v = 6, 3, []
    for j in range(nz + 1):
        for i in range(nx + 1):
            u, t = i / nx, j / nz
            foot = (0.9 + 0.6 * (1 - abs(2 * u - 1))) if swallow else 1.05
            z = 2.79 - (2.79 - foot) * t + (rnd.uniform(-0.04, 0.22) if j == nz else rnd.uniform(-0.04, 0.04) if j else 0)
            v.append((-0.4 + 0.8 * u * (1 - 0.04 * t) + 0.016 * t, -0.045 - 0.05 * t * math.sin(5 * u + 2 * t), z))
    hole = (1, 2) if swallow else (4, 1)  # a rip, not at the same place in both
    faces = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx) if (i, j) != hole]
    both(m, v, faces, cloth, (0, -1, 0))


# -- the torn pavilion ---------------------------------------------------------------------------------------------------

def pavilion_torn(m, rnd, lod):
    canvas, band, wood = paint('Canvas', '#b9a886', True), paint('Band', '#6e3a30'), P.timber('#5a4432')
    mat, cush = paint('Mat', '#8d7b55', True), paint('Cushion', '#4d5a62')
    h, eave, apex, cols = 2.3, 2.6, Vector((0, 0, 3.55)), []
    for x in (-h, h):
        for y in (-h, h):
            m.box((x - 0.08, y - 0.08, -0.3), (x + 0.08, y + 0.08, eave), wood['Z'], skip=('bottom',))
            cols.append(((x - 0.1, y - 0.1, 0), (x + 0.1, y + 0.1, eave)))
    # The roof, side by side: front, east, back, west. The east has lost half its cloth.
    ends = [Vector((-2.5, -2.5, eave)), Vector((2.5, -2.5, eave)), Vector((2.5, 2.5, eave)), Vector((-2.5, 2.5, eave))]
    for side in range(4):
        a, b = ends[side], ends[(side + 1) % 4]
        out = (a + b) / 2
        look = (out.x * 0.4, out.y * 0.4, 1)
        n = 4 if lod < 2 else 1
        for k in range(n):
            if side == 1 and k in (1, 2):
                if lod < 2:  # what is left of it hangs
                    p = a.lerp(b, k / n)
                    both(m, [p, p.lerp(apex, 0.3), p + Vector((-0.2, 0.25, -0.9 - 0.4 * k))], [(0, 1, 2)], canvas, (1, 0, 0))
                continue
            both(m, [a.lerp(b, k / n), a.lerp(b, (k + 1) / n), apex], [(0, 1, 2)], canvas, look)
        # the valance, in rags
        n = (6, 3, 1)[lod]
        for k in range(n):
            if side == 1 and k and lod < 2:
                continue
            p, q = a.lerp(b, k / n), a.lerp(b, (k + 0.94) / n)
            drop = rnd.uniform(0.18, 0.55)
            v, f = [p, q, q - Vector((0, 0, drop * rnd.uniform(0.3, 1.0))), p - Vector((0, 0, drop))], [(0, 1, 2, 3)]
            if lod < 2:
                both(m, v, f, band, (out.x, out.y, 0))
            else:
                m.add(v, f, band, smooth=False, hint=(out.x, out.y, 0))
    if lod < 2:
        for a, b in zip(ends, ends[1:] + ends[:1]):
            m.strut(tuple(a * 0.92 + Vector((0, 0, 0.2))), tuple(b * 0.92 + Vector((0, 0, 0.2))), 0.09, 0.09, wood['X'])
        m.lathe([(0.07, 3.48), (0.09, 3.56), (0, 3.62)], wood['Z'], n=6, smooth=False)
        m.box((-1.7, -1.2, -0.04), (1.7, 1.2, 0.015), mat, skip=('bottom',))
        m.strut((1.0, -1.9, 0.06), (2.9, -0.4, 0.1), 0.09, 0.09, wood['X'])  # a rail come down
    # Two seats face each other over the board.
    for s in (-1, 1):
        M = T(s * 1.0, 0, 0) @ turn(8 if s > 0 else -3)
        if lod == 0:
            m.box((-0.27, -0.27, 0.34), (0.27, 0.27, 0.42), wood['X'], M=M)
            for x in (-0.21, 0.21):
                for y in (-0.21, 0.21):
                    m.box((x - 0.035, y - 0.035, 0), (x + 0.035, y + 0.035, 0.34), wood['Z'], M=M, skip=('bottom', 'top'))
            m.box((-0.23, -0.23, 0.42), (0.23, 0.23, 0.48), cush, M=M, skip=('bottom',))
        elif lod == 1:
            m.box((-0.27, -0.27, 0), (0.27, 0.27, 0.44), wood['X'], M=M, skip=('bottom',))
        cols.append(((s * 1.0 - 0.28, -0.28, 0), (s * 1.0 + 0.28, 0.28, 0.48)))
    if lod == 0:
        m.box((-0.45, -0.45, 0.3), (0.45, 0.45, 0.4), wood['Y'])
        for x in (-0.37, 0.37):
            for y in (-0.37, 0.37):
                m.box((x - 0.045, y - 0.045, 0), (x + 0.045, y + 0.045, 0.3), wood['Z'], skip=('bottom', 'top'))
        line = paint('Line', '#2b2420')
        for k in range(6):
            q = -0.35 + 0.14 * k
            for lo, hi in (((q - 0.005, -0.355), (q + 0.005, 0.355)), ((-0.355, q - 0.005), (0.355, q + 0.005))):
                m.add([(lo[0], lo[1], 0.402), (hi[0], lo[1], 0.402), (hi[0], hi[1], 0.402), (lo[0], hi[1], 0.402)], [(0, 1, 2, 3)], line, smooth=False, hint=(0, 0, 1))
        stones = paint('Dark', '#2b2420'), paint('Pale', '#cfc8b4')
        for k, (i, j) in enumerate(((1, 1), (2, 1), (2, 2), (3, 3), (1, 3), (2, 3), (3, 2), (4, 2), (4, 4), (3, 4))):
            m.lathe([(0.045, 0.4), (0.03, 0.425), (0, 0.43)], stones[k % 2], n=6, M=T(-0.35 + 0.14 * i, -0.35 + 0.14 * j, 0))
        for k, x in enumerate((-0.58, 0.58)):  # a bowl of stones beside each player
            m.lathe([(0.07, 0.0), (0.12, 0.07), (0.1, 0.12), (0.085, 0.1), (0, 0.09)], wood['X'], n=8, M=T(x, -0.52 * (1 if k else -1), 0))
    else:
        m.box((-0.45, -0.45, 0), (0.45, 0.45, 0.4), wood['Y'], skip=('bottom',))
    cols.append(((-0.46, -0.46, 0), (0.46, 0.46, 0.42)))
    return cols, 3.62


_SMALL = [
    ('bannerSideA', lambda m, rnd: banner(m, rnd, '#6f211c', True), 0.9, 0.2, [((-0.08, -0.03, 0), (0.08, 0.13, 2.9))]),
    ('bannerSideB', lambda m, rnd: banner(m, rnd, '#3f6486', False), 0.9, 0.2, [((-0.08, -0.03, 0), (0.08, 0.13, 2.9))]),
]
_LAND = [('lastWordCuts', last_word_cuts, 5.0, 4.0), ('pavilionTorn', pavilion_torn, 5.0, 5.0)]
MAKE = {row[0]: row[1] for row in _SMALL}
STAND = {row[0]: row[1] for row in _LAND}


def standing(spec, lod=0):
    m = kit.Model(L._name(spec, lod))
    cols, top = STAND[spec['name']](m, random.Random(spec['name']), lod)
    return L._out(m, cols, top)


L.RECIPES['oddments'] = standing
kits.PROPS['oddments'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['seed']))
BUILDINGS = [(name, w, d, {'land': 'oddments'}) for name, _, w, d in _LAND]
PROPS = [(name, w, d, {'prop': 'oddments'}, list(cols)) for name, _, w, d, cols in _SMALL]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
