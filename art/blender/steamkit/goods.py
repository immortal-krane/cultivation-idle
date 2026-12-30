"""What is sold and shown, and fire to stand by, for any land (prep/KIT-D2.md, "What an outside look found weakest"). A set of its own (--set goods),
so no sheet and no model that stands changes. The goods are the ones the auction house shows (lots.py), the jars the teahouse's (jars.py).

  lot*          stand on a table, a stall or a chest: zero is their foot. They face -y.
  showTable     a cloth-covered table with four of them; the seller stands at +y.
  jarsMixed     on the ground, by a wall or a shop.
  campBrazier   on the ground, a fire in an iron bowl at hip height, on three lashed spears' shafts. For camps, passes, gates.
  postCresset   a fire basket on a post, over head height, beside a gate or a road.
"""
import math
import random

from mathutils import Matrix, Vector

import country as C
import hotworks as H
import jars
import kits
import lots
import parts as P
import caves  # noqa: F401  it teaches furniture.py to make its colours where the shared sheet is not
from lots import mat

I = Matrix.Identity(4)


def T(x=0.0, y=0.0, z=0.0):
    return Matrix.Translation((x, y, z))


def show_table(m, rnd):
    wood = P.timber(P.WOOD_DARK)
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * 0.98 - 0.045, sy * 0.3 - 0.045, 0), (sx * 0.98 + 0.045, sy * 0.3 + 0.045, 0.74), wood['Z'], skip=('bottom', 'top'))
    m.box((-1.1, -0.4, 0.74), (1.1, 0.4, 0.8), wood['X'])
    red, gold = mat('kitCloth7a3b34'), mat('kitClotha8864a')
    m.box((-0.8, -0.415, 0.42), (0.8, 0.4, 0.812), red, skip=('bottom',))
    m.box((-0.8, -0.421, 0.42), (0.8, -0.414, 0.48), gold)
    lots.tall_vase(m, T(-0.92, 0.1, 0.8), s=0.85)
    lots.raw_jade(m, T(-0.42, 0.06, 0.812))
    lots.casket(m, T(0.18, -0.08, 0.812))
    lots.tripod(m, T(0.78, 0.05, 0.812) @ lots.rot(20, 'Z'))


def jars_mixed(m, rnd):
    at = ((-0.52, 0.18, 1.15, 1), (0.08, 0.24, 1.0, 0), (0.6, 0.16, 1.1, 4), (-0.2, -0.28, 0.85, 2), (0.36, -0.3, 0.8, 3), (-0.66, -0.3, 0.6, 0))
    for k, (x, y, s, shape) in enumerate(at):
        jars.jar(m, (x, y, 0), s, ('#4c5a52', '#5a2f24', '#8a5a3c', '#7a6a4a', '#c4b899', '#3f4a52')[k], jars.LIDS[(k * 3 + 1) % 4], shape, 40 * k)


def _basket(m, z, r, deep, fire, seed, lod=1):
    """An iron basket: a ring above, a smaller one below, bars between, and the fire in it."""
    fe = mat('hoopIron')
    for q, h, t in ((r, z, 0.022), (r * 0.62, z - deep, 0.018)):
        m.lathe([(q - t, h - t), (q + t, h - t), (q + t, h + t), (q - t, h + t)], fe, n=10, smooth=False, loop=True)
    for k in range(8):
        a = math.pi / 4 * k + 0.2
        c, s = math.cos(a), math.sin(a)
        m.tube([(Vector((r * c, r * s, z + 0.05)), 0.012), (Vector((r * 0.93 * c, r * 0.93 * s, z - deep * 0.5)), 0.012), (Vector((r * 0.6 * c, r * 0.6 * s, z - deep)), 0.012)], fe, n=4)
    m.lathe([(0, z - deep - 0.01), (r * 0.62, z - deep), (r * 0.9, z - deep * 0.45)], mat('flat3a2a22'), n=10, smooth=False, hint=(0, 0, 1))
    H.flames(m, (0, 0, z - deep * 0.55), r * 0.84, fire, lod=lod, seed=seed)


def camp_brazier(m, rnd):
    wood, rope = P.timber('#6e5236'), mat('flatb49a5a')
    lash = Vector((0, 0, 0.52))
    for k in range(3):  # three shafts crossed and lashed, the bowl hung in their fork
        a = math.radians(90 + 120 * k)
        foot = Vector((0.5 * math.cos(a), 0.5 * math.sin(a), 0))
        b = a + math.pi + 0.5
        head = Vector((0.36 * math.cos(b), 0.36 * math.sin(b), 1.02))
        near = lash + Vector((0.035 * math.cos(a), 0.035 * math.sin(a), 0))
        m.tube([(foot, 0.032), (near, 0.03), (head, 0.026)], wood['Z'], n=6, cap_start=True, cap_end=True)
        m.lathe([(0.027, 0), (0.0, 0.1)], mat('hoopIron'), n=6, M=Matrix.Translation(foot + Vector((0, 0, 0.1))) @ Matrix.Rotation(math.pi, 4, 'X'))
    m.lathe([(0.085, 0.45), (0.1, 0.49), (0.1, 0.56), (0.085, 0.6)], rope, n=8)
    fe = mat('hoopIron')
    m.lathe([(0, 0.74), (0.16, 0.76), (0.3, 0.88), (0.36, 1.02), (0.385, 1.03), (0.385, 1.06), (0.34, 1.06), (0.3, 0.97), (0, 0.94)], fe, n=14, sharp_rings=(4, 5, 6))
    H.flames(m, (0, 0, 0.98), 0.3, 0.62, lod=0, seed=7)
    for k, (x, y, a) in enumerate(((0.36, -0.3, 20), (0.42, -0.22, 32), (0.38, -0.26, 26))):  # wood laid ready
        P.pole(m, T(x, y, 0.045 + 0.08 * (k == 2)) @ lots.rot(a, 'Z') @ Vector((-0.24, 0, 0)), T(x, y, 0.045 + 0.08 * (k == 2)) @ lots.rot(a, 'Z') @ Vector((0.24, 0, 0)), 0.045, mat('flat6f4827'), n=6)


def post_cresset(m, rnd):
    wood, st = P.timber(P.WOOD_DARK), P.flat(P.STONE_DARK)
    m.taper((0, 0), 0, 0.28, (0.5, 0.5), (0.36, 0.36), st, skip=('bottom',))
    m.taper((0, 0), 0.28, 1.95, (0.17, 0.17), (0.13, 0.13), wood['Z'], skip=('bottom',))
    fe = mat('hoopIron')
    for z in (0.36, 1.8):
        m.box((-0.092, -0.092, z), (0.092, 0.092, z + 0.06), fe)
    for k in range(4):
        a = math.pi / 2 * k + math.pi / 4
        c, s = math.cos(a), math.sin(a)
        m.tube([(Vector((0.08 * c, 0.08 * s, 1.72)), 0.015), (Vector((0.2 * c, 0.2 * s, 1.84)), 0.015), (Vector((0.17 * c, 0.17 * s, 2.02)), 0.015)], fe, n=4)
    _basket(m, 2.3, 0.27, 0.28, 0.55, 11)


_SMALL = [
    ('lotVase', lambda m, rnd: lots.tall_vase(m, I), 0.5, 0.5, ()), ('lotJade', lambda m, rnd: lots.raw_jade(m, I), 0.6, 0.5, ()), ('lotSword', lambda m, rnd: lots.sword_drawn(m, I), 1.1, 0.3, ()),
    ('lotTripod', lambda m, rnd: lots.tripod(m, I), 0.5, 0.5, ()), ('lotCasket', lambda m, rnd: lots.casket(m, I), 0.5, 0.6, ()), ('lotScrolls', lambda m, rnd: lots.scrolls(m, I), 0.4, 0.7, ()),
    ('lotSilks', lambda m, rnd: lots.silks(m, I), 0.6, 0.5, ()), ('lotPacked', lambda m, rnd: lots.packed(m, I), 0.6, 0.6, [((-0.26, -0.23, 0), (0.26, 0.23, 0.5))]),
    ('showTable', show_table, 2.3, 0.9, [((-1.1, -0.42, 0), (1.1, 0.42, 1.05))]), ('jarsMixed', jars_mixed, 2.0, 1.3, [((-0.85, -0.5, 0), (0.9, 0.55, 0.7))]),
    ('campBrazier', camp_brazier, 1.3, 1.3, [((-0.36, -0.36, 0), (0.36, 0.36, 1.05))]), ('postCresset', post_cresset, 0.7, 0.7, [((-0.2, -0.2, 0), (0.2, 0.2, 2.3))]),
]
MAKE = {row[0]: row[1] for row in _SMALL}


def _make(m, spec):
    MAKE[spec['name']](m, random.Random(spec['seed']))


kits.PROPS['wares'] = _make  # 'goods' is the market's own pile
PROPS = [(name, w, d, {'prop': 'wares'}, list(cols)) for name, _, w, d, cols in _SMALL]
BUILDINGS = []
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
