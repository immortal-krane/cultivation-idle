"""How old the houses of every land look, and what a shop sells (set `aged`, 29 December). lived.py has moss and lost tiles for the plain town houses; here are the same for the
houses that most lands are built of, each measured on its own recipe as there, so no house, door or box that stands changes.

  worn<House>    wet, mild and salt lands: moss on the roof, a broken and a mended place, damp at the foot, plaster come off, a board of new wood, weeds.
                 For the own houses of Soul Valley, the Coast, the Isles, the Jungle, the Fens and the Wilds, the country's farmhouses, and the water towns' houses.
  dry<House>     dry and cold lands: no moss. Tiles gone and mended, dust at the foot, plaster cracked off; on a flat roof the wall round it has crumbled, and rain has cut runnels down
                 from it. For the own houses of Kunlun, Mirage Sands, the Battlefield, Frostpeak and Cloudpiercer, the dust villages' houses and the plain town houses.
  signPost<What> a shop's sign on a pole of its own: it stands on the step before the awning's corner, its arm out over the street, its lowest point 2.1 m up. No letter on any.

For one house in three at most, never for two side by side: Unity chooses (LandStands.cs, Lived).
"""
import glob
import importlib.util
import math
import os
import random
import sys

from mathutils import Matrix, Vector

import country as C
import kit
import kits
import landmarks as L
import lived as D
import parts as P
import watertown
import wayside as W
from wayside import T, leafy, turn

HERE = os.path.dirname(os.path.abspath(__file__))


def _load(name, path):
    at = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(at)
    return at, mod


def own_houses():
    """The rows of art/blender/homes-<land>/land.py. Each asks for a module `homes`, and means landhomes/homes.py, not the kit's file of that name: it gets it for as long as it is read."""
    kits_own = sys.modules.get('homes')
    at, homes = _load('landhomes_homes', os.path.join(HERE, '..', 'landhomes', 'homes.py'))
    sys.modules['homes'] = homes
    rows = []
    try:
        at.loader.exec_module(homes)  # it puts its hooks over the kits'; they do nothing for a style without 'hm'
        for path in sorted(glob.glob(os.path.join(HERE, '..', 'homes-*', 'land.py'))):
            at, land = _load('land_' + os.path.basename(os.path.dirname(path)).replace('-', '_'), path)
            at.loader.exec_module(land)
            rows += [(n, k, w, d, st, wl, r, x) for n, k, w, d, st, wl, r, x, _ in land.HOUSES]
    finally:
        if kits_own is None:
            del sys.modules['homes']
        else:
            sys.modules['homes'] = kits_own
    return rows


ROWS = {r[0]: r for r in own_houses()}
ROWS.update({n: (n, 'res', w, d, st, wl, r, x) for n, w, d, st, wl, r, x in C.HOUSES})
ROWS.update({n: (n, k, w, d, st, wl, r, x) for n, k, w, d, st, wl, r, x, _ in watertown.HOUSES})

# -- which houses ------------------------------------------------------------------------------------------------------------------------------

KINDS = ('HouseA', 'HouseB', 'HouseD', 'HouseF', 'Cottage', 'LongHouse')
WET = [p + k for p in ('hmSoul', 'hmCoast', 'hmIsles', 'hmJungle', 'hmFens', 'hmWilds') for k in KINDS]
WET += ['farmHouseA', 'farmHouseB', 'farmHouseC', 'farmHouseD', 'farmHouseE', 'wtBoardHouse', 'wtLoftHouse', 'wtStoneHouse', 'wtReedCottage', 'wtEarthCottage', 'wtMarshHouseA', 'wtMarshHouseB', 'wtMarshHouseD']
DRY = [p + k for p in ('hmKunlun', 'hmMirage', 'hmField', 'hmFrost', 'hmCloud') for k in KINDS]
DRY += ['wtDustHouseA', 'wtDustHouseB', 'wtDustHouseD', 'wtDustHouseF', 'wtDustHouseG', 'wtDustCottage', 'wtDustLongHouse', *D.WORN]
for _n in {*WET, *DRY} - set(D.TOWN):
    _, _k, _w, _d, _st, _wl, _r, _x = ROWS[_n]
    D.TOWN[_n], D.MORE[_n] = (_k, _w, _d, _st, _wl, _r), _x

# What lies on roof and wall in a land: moss, the ground that splashes up the wall, weeds.
MOSS = {'hmSoul': '#5c6150', 'hmCoast': '#7f8458', 'hmIsles': '#7c8a4c', 'hmJungle': '#4f6b34', 'hmFens': '#66733f', 'hmWilds': '#66733f'}
SPLASH = {'hmKunlun': '#8f8778', 'hmMirage': '#b79a68', 'hmField': '#6b5444', 'hmFrost': '#8d9092', 'hmCloud': '#a7a294', 'wtDust': '#93552f'}
WEED = {'hmKunlun': '#8f8a58', 'hmMirage': None, 'hmField': '#7a7448', 'hmFrost': None, 'hmCloud': '#8f8a58', 'wtDust': '#9a8a52', 'hmCoast': '#7f8458'}


def of_land(table, name, other):
    return next((v for k, v in table.items() if name.startswith(k)), other)


def wall_of(name):
    """What the ground floor's walls are: 'plaster', 'wood' or 'stone', their colour, and how high a stone footing hides them."""
    x = D.MORE.get(name, {})
    style = x.get('style') or {}
    if style.get('wall'):
        mat = kits.WALLS[style['wall']]().name
        return ('stone', mat[5:11], 0) if mat.startswith('stone') else ('wood' if mat.startswith('timber') else 'plaster', mat[6:12] if mat.startswith('timber') else mat[4:10], style.get('dado', 0))
    named = x.get('walls')
    if named == 'earth' or not named and D.TOWN[name][4] == 0:
        return 'plaster', 'b39268', style.get('dado', 0)
    return {'stone': ('stone', '8a857a', 0), 'log': ('wood', '7d5a36', 0)}.get(named, ('plaster', 'e6dfcd', style.get('dado', 0)))


# -- a wall that has stood long ------------------------------------------------------------------------------------------------------------------

def wall_wear(m, h, name, lod, dry):
    kind, tone, footing = wall_of(name)
    walls, z0, z1, post = D.walls_of(h)
    tone = '#' + tone
    splash, weed = of_land(SPLASH, name, '#a08a68'), of_land(WEED, name, '#9a8f5a' if dry else '#6d7a44')
    foot = D.worn(splash if dry else P.shade(tone, 0.76)) if kind == 'plaster' else P.timber(P.shade(tone, 0.72))['Z']
    bare = D.worn(P.shade(tone, 0.7) if kind == 'plaster' and tone.lower() != '#e6dfcd' else D.EARTH)
    low = z0 + (footing + 0.12 if footing else 0.13)
    for side, (a0, a1, at, out) in walls.items():
        rnd, off, more = (random.Random(name + side + tail) for tail in ('foot', 'off', 'weeds'))  # the same spots at every distance
        busy = D.taken(h, side)
        free = lambda a, b, lo, hi: not any(a < q1 and b > q0 and lo < r1 and hi > r0 for q0, q1, r0, r1 in busy)
        e0, e1 = a0 + post, a1 - post
        if not footing and kind != 'stone':  # the ground splashes up, or damp climbs
            n = max(2, round((e1 - e0) / (0.34 if lod == 0 else 1.1)))
            xs = [e0 + (e1 - e0) * k / n for k in range(n + 1)]
            tops = [max(0.24, 0.42 + 0.14 * math.sin(1.1 * a + a1) + 0.08 * math.sin(3.3 * a) + rnd.uniform(-0.05, 0.05)) for a in xs]
            for k in range(n):
                if free(xs[k], xs[k + 1], z0, z0 + 0.7):
                    m.add([at(xs[k], low), at(xs[k + 1], low), at(xs[k + 1], z0 + tops[k + 1]), at(xs[k], z0 + tops[k])], [(0, 1, 2, 3)], foot, smooth=False, hint=out)
        if lod == 2:
            continue
        for _ in range(max(1, round((e1 - e0) * 0.3)) if kind == 'plaster' else 0):  # plaster come off, darker along its upper edge
            for _try in range(12):
                r = off.uniform(0.26, 0.55)
                lo, hi = max(low + 0.8 * r, z0 + 0.75), z1 - 0.65
                if e1 - e0 < 2 * r + 0.2 or hi <= lo:
                    break
                a, z = off.uniform(e0 + r, e1 - r), off.uniform(lo, hi)
                if not free(a - r, a + r, z - r, z + r):
                    continue
                ring = [(r * off.uniform(0.7, 1.05), 2 * math.pi * j / 9) for j in range(9)]
                nudge = Vector(out) * 0.004
                m.add([at(a + q * math.cos(t), z + 0.8 * q * math.sin(t) + 0.025) for q, t in ring], [tuple(range(9))], D.paint('Edge', '#6f5c42'), smooth=False, hint=out)
                m.add([tuple(Vector(at(a + q * 0.94 * math.cos(t), z + 0.76 * q * math.sin(t))) + nudge) for q, t in ring], [tuple(range(9))], bare, smooth=False, hint=out)
                break
        if lod:
            continue
        for _ in range(max(1, round((e1 - e0) * 0.25)) if kind == 'wood' else 0):  # a board of new wood nailed over a rotten one
            a, z, up, half = more.uniform(e0 + 0.2, e1 - 0.2), more.uniform(low + 0.5, z0 + 1.3), more.uniform(0.35, 0.6), 0.1
            if e1 - e0 > 0.8 and z - up > low - 0.05 and free(a - half, a + half, z - up, z + up):
                p, q = Vector(at(a - half, z - up)), Vector(at(a + half, z + up)) + Vector(out) * 0.05
                m.box(tuple(min(i, j) for i, j in zip(p, q)), tuple(max(i, j) for i, j in zip(p, q)), P.timber(P.shade(tone, 1.3))['Z'])
        for _ in range(round((e1 - e0) * (0.35 if dry else 0.7)) if weed else 0):
            a = more.uniform(e0, e1)
            if side == 'F' and not free(a - 0.3, a + 0.3, z0, z0 + 0.4):
                continue
            p = Vector(at(a, z0 + 0.005)) + Vector(out) * (0.26 if footing else 0.12)
            for _leaf in range(3):
                leafy(m, p, (more.uniform(-0.5, 0.5) + out[0] * 0.5, more.uniform(-0.5, 0.5) + out[1] * 0.5, 1.2), 0.05, more.uniform(0.18, 0.38), D.paint('Weed', weed))


# -- a roof with a slope --------------------------------------------------------------------------------------------------------------------------

def sloped(m, h, name, lod, dry):
    """lived.worn_house's roof, with the moss of the land, or none; and clear of a chimney."""
    R = h.main()
    (rx, ry), style = R['half'], D.MORE.get(name, {}).get('style') or {}
    rnd, gone, own = (random.Random(name + tail) for tail in ('aged', 'gone', 'mended'))
    s = -1 if rnd.random() < 0.65 else 1  # seen from the street more often than not
    hole = [gone.uniform(-0.45, 0.45) * rx, s * ry * gone.uniform(0.45, 0.62)]
    x, y = -math.copysign(rx * own.uniform(0.15, 0.4), own.random() - 0.5), -s * ry * own.uniform(0.4, 0.6)
    clear = []
    if 'chimney' in style.get('roofx', ()):
        fx, fy = style.get('chimneyAt', (0.55, 0.35))
        cx, cy = fx * h.w / 2, fy * h.d / 2
        clear.append((cx, cy, 0.62, 0.62))
        if hole[1] * cy > 0:  # on the chimney's slope both keep to the other end
            hole[0] = -math.copysign(abs(hole[0]), cx)
        elif abs(x - cx) < 1.3:
            x = -math.copysign(max(abs(x), 0.2 * rx), cx)
    D.bare_place(m, h, gone, *hole, s, lod)
    clear += [(*hole, 0.78, 0.33), (x, y, 0.8, 0.55)]
    snow = 'snowLumps' in style.get('roofx', ())
    if lod < 2 and not snow:  # a mended place, in tiles or straw that are newer than the rest
        new = D.paint('Mended', P.shade('#' + R['tile'], 1.28))
        for k in range(3 if lod == 0 else 1):
            q = 0.34 if lod == 0 else 1.0
            D.slope_patch(m, h, x - 0.75, x + 0.75, y - 0.5 + q * k, y - 0.5 + q * (k + 1), new, 0.03 + 0.012 * (k if s < 0 else 2 - k), None, 1)
    if not dry:
        was, D.MOSS = D.MOSS, of_land(MOSS, name, D.MOSS)
        try:
            D.moss_mat(m, h, D.moss_field(name + 'moss', rx, ry, s, hole, clear), rx, ry, lod)
        finally:
            D.MOSS = was
    return R['ridge'] + 0.1


# -- a flat roof ----------------------------------------------------------------------------------------------------------------------------------

def flat_topped(m, h, name, lod):
    """The low wall round a flat roof has lost its edge in two places, and rain has run down from there."""
    kind, tone, _ = wall_of(name)
    style = D.MORE.get(name, {}).get('style') or {}
    walls, _, _, post = D.walls_of(h)
    x0, x1, y0, y1, z0, z1 = h.shells[-1][:6]
    band = 0.32 if h.wealth else 0.2
    zb, up = z1 + band, style.get('parapet', 0.46) + (0.17 if style.get('cap') else 0)
    upper = '#' + (kits.WALLS[style['upper']]().name[4:10] if style.get('upper') else tone)
    mud = kind == 'plaster'
    raw = D.worn(P.shade(upper, 0.72)) if mud else P.flat(P.shade(upper, 0.8), name='lvRaw' + P.shade(upper, 0.8).lstrip('#'))
    run = D.worn(P.shade(upper, 0.84)) if mud else D.paint('Run', P.shade(upper, 0.78))
    ex, ey = h.w / 2 + 0.1, h.d / 2 + 0.1  # the outer face of the wall round the roof
    sides = {'F': (-ex, ex, lambda a, o, z: (a, -ey - o, z), (0, -1, 0)), 'B': (-ex, ex, lambda a, o, z: (a, ey + o, z), (0, 1, 0)),
             'L': (-ey, ey, lambda a, o, z: (-ex - o, a, z), (-1, 0, 0)), 'R': (-ey, ey, lambda a, o, z: (ex + o, a, z), (1, 0, 0))}
    proud = 0.06 if style.get('cap') else 0.012  # a band on that wall stands 5 cm out
    for side, many in (('F', 2), ('B', 1), ('L', 1), ('R', 1)):
        a0, a1, at, out = sides[side]
        for k in range(many if lod < 2 else min(many, 1)):
            rnd = random.Random(f'{name}{side}{k}')  # the same place at every distance
            half = rnd.uniform(0.4, 0.7)
            c = a0 + (a1 - a0) * (k + rnd.uniform(0.3, 0.7)) / many
            c = min(max(c, a0 + half + 0.35), a1 - half - 0.35)
            n = 7 if lod == 0 else 3
            line = [(c - half + 2 * half * j / n, zb + up - (0 if j in (0, n) else rnd.uniform(0.12, 0.3))) for j in range(n + 1)]
            top = zb + up + 0.012
            m.add([at(line[0][0], proud, top), *[at(a, proud, z) for a, z in line], at(line[-1][0], proud, top)], [tuple(range(n + 3))], raw, smooth=False, hint=out)
            m.add([at(c - half, proud, top), at(c + half, proud, top), at(c + half * 0.8, -0.32, top), at(c - half * 0.85, -0.32, top)], [(0, 1, 2, 3)], raw, smooth=False, hint=(0, 0, 1))
            if lod == 2:
                continue
            for q in range(3 if lod == 0 else 1):  # runnels: over the edge, then on the house's wall behind it
                a, w, end = c + rnd.uniform(-0.7, 0.7) * half, rnd.uniform(0.05, 0.11), z1 - rnd.uniform(0.5, 1.5)
                m.add([at(a - w, 0.008, zb + up - 0.3), at(a + w, 0.008, zb + up - 0.3), at(a + w * 0.8, 0.008, zb), at(a - w * 0.7, 0.008, zb)], [(0, 1, 2, 3)], run, smooth=False, hint=out)
                on = walls.get(side) if len({r[4] for r in h.shells}) == 1 else None
                if on and not any(a - w < q1 and a + w > q0 and end < r1 and z1 - 0.24 > r0 for q0, q1, r0, r1 in D.taken(h, side)) and on[0] + post < a - w and a + w < on[1] - post:
                    m.add([on[2](a - w, z1 - 0.23), on[2](a + w, z1 - 0.23), on[2](a + w * 0.2, end), on[2](a - w * 0.3, end)], [(0, 1, 2, 3)], run, smooth=False, hint=on[3])
            if lod == 0 and side != 'F':  # what fell
                g = Vector(at(c, 0.0, 0.0)) + Vector(out) * 0.42
                for q in range(3):
                    e = rnd.uniform(0.07, 0.13)
                    W.lump(m, rnd, (g.x + rnd.uniform(-0.3, 0.3), g.y + rnd.uniform(-0.12, 0.12), 0.0), (e, e * 0.8, e * 0.8), D.paint('Clod', P.shade(upper, 0.8)), n=5, rings=2)
    return zb + up + 0.05


def aged(spec, lod):
    name, dry = spec['on'], spec['dry']
    h, m = D.Standing.of(name), kit.Model(spec['name'] + ('' if lod == 0 else f'_LOD{lod}'))
    high = flat_topped(m, h, name, lod) if h.roof == 'flat' else sloped(m, h, name, lod, dry)
    if lod == 0:
        D.boarded(m, h, random.Random(name + 'boards'))
    wall_wear(m, h, name, lod, dry)
    return L._out(m, [], high)


# -- a shop's sign on its pole ---------------------------------------------------------------------------------------------------------------------

def sign_fish(m, rnd):  # fish: a carved carp on two chains
    A, red, gilt = W._arm(m), W.paint('Red', '#a03a2e'), P.flat(P.BRASS, name='kitGilt')
    ring = [(0.0, 0.34, -0.3), (0.05, 0.2, -0.3), (0.075, 0.02, -0.31), (0.05, -0.14, -0.3), (0.02, -0.24, -0.29)]
    m.tube([(A @ Vector((0, y, z)), 0.02 + 1.35 * t) for t, y, z in ring], red, n=8, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
    for s in (-1, 1):
        x = 0.006 * s
        m.add([tuple(A @ Vector(p)) for p in ((x, -0.22, -0.29), (x, -0.42, -0.15), (x, -0.36, -0.3), (x, -0.43, -0.44))], [(0, 1, 2), (0, 2, 3)], gilt, smooth=False, hint=(s, 0, 0))
        m.add([tuple(A @ Vector(p)) for p in ((x, 0.12, -0.2), (x, -0.06, -0.2), (x, -0.02, -0.1))], [(0, 1, 2)], gilt, smooth=False, hint=(s, 0, 0))
        P.ball(m, A @ Vector((0.07 * s, 0.22, -0.28)), 0.02, gilt, n=5, rings=3)
    for y in (0.14, -0.14):
        m.box((-0.006, y - 0.006, -0.22), (0.006, y + 0.006, 0.02), W.iron(), M=A)


def sign_lantern(m, rnd):  # lanterns and paper: a paper lantern, not lit by day or night
    A, paper, dark = W._arm(m), W.paint('Paper', '#d9c79a'), W.paint('Cap', '#4a3524')
    m.lathe([(0.07, -0.56), (0.15, -0.5), (0.19, -0.36), (0.15, -0.2), (0.07, -0.14)], paper, n=10, smooth=False, M=A)
    for lo, hi in ((-0.6, -0.55), (-0.15, -0.1)):
        m.lathe([(0, lo), (0.085, lo), (0.085, hi), (0, hi)], dark, n=10, smooth=False, M=A)
    m.box((-0.006, -0.006, -0.1), (0.006, 0.006, 0.02), W.iron(), M=A)
    m.tube([(A @ Vector((0, 0, -0.6)), 0.018), (A @ Vector((0.01, 0.01, -0.78)), 0.028)], W.paint('Red', '#a03a2e'), n=5, cap_end=True)


SIGNS = {'Gourd': W.sign_gourd, 'Cloth': W.sign_cloth, 'Sword': W.sign_sword, 'Cup': W.sign_cup, 'Pot': W.sign_pot, 'Coin': W.sign_coin, 'Fish': sign_fish, 'Lantern': sign_lantern}
ARM = 3.08  # how high the arm stands: the lowest sign ends 0.86 under it, and a head goes under that


class Raised:
    """A model whose pieces come out higher and further forward: wayside's signs are drawn on a wall, with their arm at height 0."""

    def __init__(self, m, M):
        self._m, self._M = m, M

    def __getattr__(self, name):
        make = getattr(self._m, name)
        if name in ('box', 'lathe', 'add', 'taper'):
            return lambda *a, **k: make(*a, **dict(k, M=self._M @ k['M'] if k.get('M') is not None else self._M))
        if name == 'tube':
            return lambda way, *a, **k: make([(self._M @ Vector(p), r) for p, r in way], *a, **k)
        return make


def sign_post(m, spec):
    rnd, dark = random.Random(spec['name']), P.timber(P.WOOD_DARK)
    m.box((-0.05, -0.05, 0), (0.05, 0.05, ARM + 0.22), dark['Z'], skip=('bottom',))
    m.box((-0.075, -0.075, ARM + 0.22), (0.075, 0.075, ARM + 0.27), dark['X'])
    m.box((-0.09, -0.09, 0), (0.09, 0.09, 0.34), P.flat('#7b776d', name='lvFoot7b776d'), skip=('bottom',))
    SIGNS[spec['name'][8:]](Raised(m, T(0, -0.05, ARM)), rnd)


# -- the lists --------------------------------------------------------------------------------------------------------------------------------------

L.RECIPES['aged'] = aged
kits.PROPS['signPost'] = sign_post
_size = lambda n: (D.TOWN[n][1] + 3.6, D.TOWN[n][2] + 3.6)
BUILDINGS = [(tag + D.cap(n), *_size(n), {'land': 'aged', 'on': n, 'dry': tag == 'dry'}) for tag, names in (('worn', WET), ('dry', DRY)) for n in names]
PROPS = [('signPost' + n, 0.4, 1.9, {'prop': 'signPost'}, [((-0.09, -0.09, 0), (0.09, 0.09, 2.4))]) for n in SIGNS]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
