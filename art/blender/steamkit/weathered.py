"""Town houses the weather has been at: damp ones for wet streets, sun-bleached ones for dry (prep/KIT-D2.md, piece 9).
A set of its own (--set weathered). The kits' houses (kits.py) in walls of another tint, with thin sheets laid on the plaster: a stain that climbs
from the ground, runs under the eaves, and places where the plaster has come off and the earth wall shows. No picture is painted: `wornWall<colour>`
is the plaster texture tinted by its name (build.py material_target, which build-sets.patch teaches it).
Closed houses only. Their sizes are those of resCommonF, wtEarthCottage, shopCommonA, resCommonA and resCommonD, so one stands on any of their plots
and can take their rooms later (insides.py)."""
import math
import random

from mathutils import Vector

import kits
import parts as P


def worn(hexcol):
    return P.flat(hexcol, name='wornWall' + hexcol.lstrip('#'))


DAMP, STAIN, BLEACHED, EARTH = '#cfc8b4', '#8f8a76', '#efe6d0', '#b39268'
SUN, OF_OLD = '#b7a88f', '#8a6238'  # timber gone silver in the sun, and the name its squares on the sheet have had from the start
ON_THE_SHEET = tuple('timber' + OF_OLD.lstrip('#') + a for a in 'XZ')  # near by too: the game's dark timber cannot be tinted this pale (build.py material_target)
_timber, _shell = P.timber, P.shell


def timber(hexcol, name=None, depth=0.17):
    if hexcol != OF_OLD:
        return _timber(hexcol, name, depth)
    way = _timber(SUN, 'timber' + OF_OLD.lstrip('#'), depth)
    return {'X': way['X'], 'Y': way['X'], 'Z': way['Z'], 'old': way['Y']}


def shell(m, x0, x1, y0, y1, z0, *rest, **more):
    """A built land has written down which materials a house wears, and in which order. So that it need not be built again, a crumb of the old timber lies
    under the floor, where it always came: after the walls and before the door."""
    out = _shell(m, x0, x1, y0, y1, z0, *rest, **more)
    old = next((a['old'] for a in rest if isinstance(a, dict) and 'old' in a), None)
    if old:
        x, y, z = (x0 + x1) / 2, (y0 + y1) / 2, z0 + 0.02
        m.add([(x, y, z), (x + 0.01, y, z), (x, y + 0.01, z)], [(0, 1, 2)], old, smooth=False, hint=(0, 0, 1))
    return out


P.timber, P.shell = timber, shell
kits.WALLS.update(damp=lambda: worn(DAMP), bleached=lambda: worn(BLEACHED))
HOUSES = [
    ('res', 'wtDampHouse', 8.4, 9.0, 1, 1, {'roof': 'hip', 'style': {'wall': 'damp', 'tile': '#45484a', 'frame': '#4a2f22'}, 'wear': 'damp'}),
    ('res', 'wtDampCottage', 9.4, 5.8, 1, 0, {'roof': 'gable', 'porch': True, 'style': {'wall': 'damp', 'tile': '#3d434b', 'frame': '#4a2f22'}, 'wear': 'damp'}),
    ('shop', 'wtDampShop', 6.0, 11.0, 1, 1, {'roof': None, 'style': {'wall': 'damp', 'tile': '#45484a', 'frame': '#4a2f22'}, 'wear': 'damp'}),
    ('res', 'wtBleachedHouse', 10.0, 6.0, 1, 1, {'roof': 'hip', 'style': {'wall': 'bleached', 'tile': '#8a7f6e', 'frame': OF_OLD}, 'wear': 'sun'}),
    ('res', 'wtBleachedCottage', 7.0, 5.0, 1, 1, {'roof': 'gable', 'style': {'wall': 'bleached', 'tile': '#8a7f6e', 'frame': OF_OLD}, 'wear': 'sun'}),
]


def _weather(m, spec, lod, sockets):
    if lod == 2 or not spec.get('wear'):
        return
    rnd, w, d, shop = random.Random(spec['seed'] + 7), spec['w'], spec['d'], spec.get('kind_') == 'shop'
    ph = kits.PLINTH[spec['wealth']] * (0.7 if shop else 1)
    # A wall's plaster stands back 0.4 of a post from the house's line (parts.shell); a sheet lies 15 mm before it.
    post = 0.14 + 0.02 * spec['wealth'] if shop else 0.12 + 0.03 * spec['wealth']
    off, z1 = post * 0.4 - 0.015, ph + kits.STOREY - 0.24
    walls = {'B': (w, lambda a, z: (a, d / 2 - off, z), (0, 1, 0)), 'L': (d, lambda a, z: (-w / 2 + off, a, z), (-1, 0, 0)), 'R': (d, lambda a, z: (w / 2 - off, a, z), (1, 0, 0))}
    if not shop:
        walls['F'] = (w, lambda a, z: (a, -d / 2 + off, z), (0, -1, 0))
    door = [(s['x'] - s['w'] / 2 - 0.2, s['x'] + s['w'] / 2 + 0.2) for s in sockets.get('doors', ())]
    for side, (long_, at, out) in walls.items():
        def clear(a, b):
            return side != 'F' or not any(a < hi and b > lo for lo, hi in door)
        e = long_ / 2 - post
        if spec['wear'] == 'damp':
            n = max(2, round(2 * e / (0.28 if lod == 0 else 0.9)))
            xs = [-e + 2 * e * k / n for k in range(n + 1)]
            tops = [0.36 + 0.13 * math.sin(1.3 * a + long_) + 0.07 * math.sin(3.7 * a) + rnd.uniform(-0.035, 0.035) for a in xs]
            for k in range(n):
                a, b = xs[k], xs[k + 1]
                if clear(a, b):
                    m.add([at(a, ph + 0.1), at(b, ph + 0.1), at(b, ph + max(0.2, tops[k + 1])), at(a, ph + max(0.2, tops[k]))], [(0, 1, 2, 3)], worn(STAIN), smooth=False, hint=out)
            for k in range(round(long_ * 0.55) if lod == 0 else 0):  # thin runs from the eaves, two or three together, where the gutter fails: above the windows' heads
                c = rnd.uniform(-e + 0.4, e - 0.4)
                for j in range(rnd.choice((2, 3))):
                    a, wide, fall = c + 0.11 * j, rnd.uniform(0.018, 0.04), rnd.uniform(0.22, 0.6)
                    if clear(a - wide, a + wide):
                        m.add([at(a - wide, z1), at(a + wide, z1), at(a + wide * 0.6, z1 - fall), at(a - wide * 0.6, z1 - fall)], [(0, 1, 2, 3)], worn(STAIN), smooth=False, hint=out)
        else:
            for k in range(round(long_ * 0.4) if lod == 0 else 1):  # plaster gone: low on the wall, under the sills
                a, r = rnd.uniform(-e + 0.6, e - 0.6), rnd.uniform(0.25, 0.5)
                if not clear(a - r, a + r):
                    continue
                pts = [(a + r * math.cos(t) * rnd.uniform(0.75, 1.05), ph + 0.47 + 0.32 * math.sin(t) * rnd.uniform(0.75, 1.0)) for t in [2 * math.pi * j / 9 for j in range(9)]]
                m.add([at(*p) for p in pts], [tuple(range(9))], worn(EARTH), smooth=False, hint=out)


_res, _shop = kits.residence, kits.shop


def residence(spec, lod=0):
    out = _res(spec, lod)
    m, sockets = out if isinstance(out, tuple) else (out, {})
    _weather(m, spec, lod, sockets)
    return out


def shop(spec, lod=0):
    out = _shop(spec, lod)
    m, sockets = out if isinstance(out, tuple) else (out, {})
    _weather(m, dict(spec, kind_='shop'), lod, sockets)
    return out


kits.residence, kits.shop = residence, shop  # build.py looks them up after it has read this file
BUILDINGS = []
