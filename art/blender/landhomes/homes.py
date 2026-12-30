"""The lands' own houses, shops, barns and sheds (lands 6 to 16), made ahead of each land's session.

They are the kits' own houses (steamkit/kits.py residence and shop), as Willowmere's, Blackwind's and Red Dust's are
(steamkit/watertown.py), at the same sizes, so one stands on any plot a farmhouse or a town house fits. What a land adds is
a `style`: its walls, timbers, roof, and the small things round its doors. Nothing in steamkit/ is changed: this module puts
its own walls, roofs and extras over the kits' in this Blender process only (kits._styled, _roof, _clad), and only for a
style that carries 'hm': True, so the kits' own houses build as before beside them.

A style may name, besides the kits' own (wall, upper, frame, tile, dado, thatch, balcony):
  straw    the colour of a 'thatch' roof (reed, palm, snow lying on the roof)
  plinth   the colour of the stone the house stands on; `foot` the colour of the dado's stones
  door     the colour of the door's boards
  pitch    how steep the roof is against the kits' (1.0); reach: how far the eaves stand out; verge: a gable's overhang
  cap      a flat roof's parapet has a band of this colour; parapet: its height; poles: False for no pole ends
  roofx    things on the roof (ROOFX), extras: things at the walls (EXTRAS), each with its own colour keys
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import landmarks as L

_styled0, _roof0, _porch0, _clad0, _res0, _shop0 = kits._styled, kits._roof, kits._porch, kits._clad, kits.residence, kits.shop
FOOTING0 = kits.FOOTING
CUR = {'lod': 0, 'spec': None}
PLASTERED = set()  # wall colours that wear the plaster texture near by, tinted (build_land.py material_target)


def paint(hexcol, bands=False):
    """A plain wall colour: limewash, daub, clay."""
    PLASTERED.add('flat' + hexcol.lstrip('#') + ('b' if bands else ''))
    return P.flat(hexcol, bands=bands)


def cloth(hexcol):
    return kit.painted('kitCloth' + hexcol.lstrip('#'), hexcol, scale=3, depth=0.08)


def plain(hexcol, tag='hm'):
    return kit.painted(tag + hexcol.lstrip('#'), hexcol, scale=6, depth=0.12)


def walls(more):
    kits.WALLS.update(more)


# -- the kits' three hooks -------------------------------------------------------------------------------------

def _styled(look, style):
    _styled0(look, style)
    look.style = style
    kits.FOOTING = style.get('foot', FOOTING0)
    if not style.get('hm'):
        return look
    look.gable = look.upper  # as _roof fills it below: the far models' too (kits.py _box_lod2)
    if style.get('straw'):
        look.straw = style['straw']
    if style.get('plinth'):
        look.stone = P.stone(0.7, 0.32, hexcol=style['plinth'])
        look.stone_dark = P.flat(P.shade(style['plinth'], 0.82))
    if style.get('door'):
        c = style['door']
        poor = look.wealth == 0
        look.door = kit.decal('hmDoor' + c.lstrip('#') + str(look.wealth), c, P.door(c, leaves=1 if poor else 2, planks=4 if poor else 3, ring=not poor, studs=look.wealth == 2))
    if style.get('eave'):  # the boards at a tiled roof's edge, and the under side: the kit's are orange-brown, or red on a hall
        edge, roof1 = style['eave'], look.roof

        def edged(lod, thatch=False):
            mats = roof1(lod, thatch)
            return mats if thatch else dict(mats, **{k: v for k, v in P.tile_mats(look.tile, under=edge, fascia=edge).items() if k in ('under', 'fascia')})
        look.roof = edged
    if style.get('wood'):  # shutters, shop boards and balcony floors, and the bars of a poor window
        c = style['wood']
        look.wood = P.timber(c)
        look.board = kit.decal('hmShutter' + c.lstrip('#'), c, P.planks(c, 3))
        if look.wealth == 0:
            look.window = kit.decal('hmBars' + c.lstrip('#'), c, P.bars(5))
    if style.get('thatch'):  # a shop's roof and awning too
        roof0 = look.roof
        look.roof = lambda lod, thatch=False: roof0(lod, True)
    return look


def _flat(m, look, st, w, d, z, lod):
    """A flat roof: tamped earth or stone slabs behind a low wall, with a band of another colour on it if the land has one."""
    t, up = 0.3, st.get('parapet', 0.46)
    wall = getattr(look, 'upper', look.wall)
    m.box((-w / 2 + 0.1, -d / 2 + 0.1, z), (w / 2 - 0.1, d / 2 - 0.1, z + 0.1), wall, skip=('bottom',))
    ring = (((-w / 2 - 0.1, -d / 2 - 0.1), (w / 2 + 0.1, -d / 2 - 0.1 + t)), ((-w / 2 - 0.1, d / 2 + 0.1 - t), (w / 2 + 0.1, d / 2 + 0.1)),
            ((-w / 2 - 0.1, -d / 2 - 0.1 + t), (-w / 2 - 0.1 + t, d / 2 + 0.1 - t)), ((w / 2 + 0.1 - t, -d / 2 - 0.1 + t), (w / 2 + 0.1, d / 2 + 0.1 - t)))
    for a, b in ring:
        m.box((a[0], a[1], z - 0.02), (b[0], b[1], z + up), wall)
    if st.get('cap'):
        cm = P.flat(st['cap'])
        for k, (a, b) in enumerate(ring):
            e = 0.05 if k < 2 else -0.05
            m.box((a[0] - 0.05, a[1] - e, z + up - 0.01), (b[0] + 0.05, b[1] + e, z + up + 0.17), cm)
        up += 0.17
    if lod == 0 and st.get('poles', True):
        n = max(2, round(w / 1.15))
        for i in range(n):
            x = -w / 2 + (i + 0.5) * w / n
            for sy in (-1, 1):
                P.pole(m, (x, sy * (d / 2 - 0.05), z - 0.36), (x, sy * (d / 2 + 0.42), z - 0.36), 0.075, look.frame['Y'], n=6)
    return z + up


SNUG = 0.07


def _porch(m, look, w, d, top_z, posts_x, lod):
    """The kit's porch, its beam and posts lowered to stay under a roof of the land's own pitch."""
    st = getattr(look, 'style', None) or {}
    if st.get('hm'):
        out, ry, band = d / 2 + kits.PORCH - 0.3, d / 2 + kits.PORCH, 0.32 if look.wealth else 0.2
        rise = 0.5 * ry + 0.25

        def under(k):  # the roof's height over the beam, at a pitch k
            return P.eave_for(top_z + band, d / 2, ry, rise * k) + rise * k * (1 - out / ry) ** 1.4
        top_z += under(st.get('pitch', 1.0)) - under(1.0) + SNUG - 0.05
    _porch0(m, look, w, d, top_z, posts_x, lod)


def _roof(m, look, w, d, top_z, kind, lod, thatch=False, eave_reach=None, horns=None):
    st = getattr(look, 'style', None) or {}
    if not st.get('hm'):
        return _roof0(m, look, w, d, top_z, kind, lod, thatch, eave_reach, horns)
    real = CUR['lod']
    thatch = thatch or bool(st.get('thatch'))
    wealth = look.wealth
    band = 0.32 if wealth else 0.2
    m.box((-w / 2 - 0.05, -d / 2 - 0.05, top_z - 0.02), (w / 2 + 0.05, d / 2 + 0.05, top_z + band), look.frame['X'], skip=('bottom',))
    zb = top_z + band
    if CUR.get('shop') and st.get('shopRoof'):
        kind = st['shopRoof']
    if kind == 'flat':
        top = _flat(m, look, st, w, d, zb, real)
        R = dict(w=w, d=d, zb=zb, kind=kind, lod=real, top=top, ridge=top, rx=w / 2, ry=d / 2, tx=w / 2, zf=lambda x, y: zb + 0.1)
    else:
        reach = eave_reach if eave_reach is not None else st.get('reach', 0.8 + 0.2 * wealth)
        ry = d / 2 + reach
        rise = (0.5 * ry + 0.25) * st.get('pitch', 1.0)
        mats = look.roof(lod, thatch)
        cover = 'courses' if (thatch or lod) else 'tile'
        courses = st.get('courses', 4) if thatch and real == 0 else 1
        eave = P.eave_for(zb, d / 2, ry, rise) + SNUG  # the wall band's corners clear a steep thatch
        if kind == 'hip':
            rx = w / 2 + reach
            tx = max(0.3, rx - ry * 0.9)
            P.roof(m, (rx, ry), (tx, 0), eave, eave + rise, mats, sides='FBLR', lift=st.get('lift', 0.32 + 0.16 * wealth), cover=cover, courses=courses,
                   horns=(wealth > 0 if horns is None else horns) and not thatch, lapped=lod == 0, row_gap=0.36, horn=1.0 + 0.3 * wealth, ornate=not thatch and lod < 2)
        else:
            rx = tx = w / 2 + st.get('verge', 0.3)
            under = P.roof(m, (rx, ry), (rx, 0), eave, eave + rise, mats, sides='FB', lift=0.0, cover=cover, courses=courses, horns=False, lapped=lod == 0,
                           row_gap=0.36, ornate=not thatch and lod < 2)
            for sx in (-1, 1):
                P.gable(m, sx * w / 2, d / 2, zb - 0.02, under, getattr(look, 'upper', look.wall), wood=look.frame if real == 0 else None, face=sx)

        bend = 1.0 if cover == 'courses' and courses == 1 else 1.4  # a slope laid in one course is flat from the ridge to the eave

        def zf(x, y):
            z = eave + rise * max(0.0, 1 - abs(y) / ry) ** bend
            if kind == 'hip' and abs(x) > tx:
                z = min(z, eave + rise * max(0.0, 1 - (abs(x) - tx) / (rx - tx)) ** bend)
            return z + 0.08

        top = eave + rise
        R = dict(w=w, d=d, zb=zb, kind=kind, lod=real, top=top, ridge=top + 0.1, rx=rx, ry=ry, tx=tx, zf=zf)
    for name in st.get('roofx', ()):
        top = max(top, ROOFX[name](m, look, st, R) or top)
    return top


def _clad(m, look, style, s, x0, x1, y0, y1, z0, z1, gaps, lod, sides='FBLR'):
    _clad0(m, look, style, s, x0, x1, y0, y1, z0, z1, gaps, lod, sides)
    if style.get('hm') and s == 0 and lod < 2:  # the camera follows the middle model, so a cloth to walk under is in that one too
        spec = CUR['spec'] or {}
        rnd = random.Random(spec.get('seed', 1) + 7)
        B = dict(x0=x0, x1=x1, y0=y0, y1=y1, z0=z0, z1=z1, gaps=gaps, shop='F' not in sides, storeys=spec.get('storeys', 1))
        for name in style.get('extras', ()):
            if lod == 0 or name == 'awning':
                EXTRAS[name](m, look, style, B, rnd)


def residence(spec, lod=0):
    CUR.update(lod=lod, spec=spec)
    return _res0(spec, lod)


def shop(spec, lod=0):
    CUR.update(lod=lod, spec=spec, shop=True)
    st = spec.get('style') or {}
    try:
        if lod == 2 and st.get('hm') and st.get('shopRoof') == 'flat':  # the far model of a flat-roofed shop: its walk and one block of wall
            look = kits._styled(kits.Look(spec['wealth'], random.Random(spec['seed'])), st)
            w, d, ph = spec['w'], spec['d'], kits.PLINTH[spec['wealth']] * 0.7
            m = kit.Model(spec['name'] + '_LOD2')
            m.box((-w / 2 - 0.05, -d / 2 - 1.3, 0), (w / 2 + 0.05, d / 2 + 0.2, ph), look.stone, skip=('bottom',))
            kits._far_body(m, look, w + 0.2, d + 0.2, ph, ph + spec['storeys'] * kits.STOREY, over=0.66)
            return m
        return _shop0(spec, lod)
    finally:
        CUR['shop'] = False


kits._styled, kits._roof, kits._porch, kits._clad, kits.residence, kits.shop = _styled, _roof, _porch, _clad, residence, shop


# -- on the roof ------------------------------------------------------------------------------------------------

def _chimney(m, look, st, R):
    """A stone stack through the roof, towards one end."""
    fx, fy = st.get('chimneyAt', (0.55, 0.35))
    x, y = fx * R['w'] / 2, fy * R['d'] / 2
    stone = P.stone(0.45, 0.24, hexcol=st.get('chimney', '#7c7a76'))
    top = R['ridge'] + 0.55
    m.box((x - 0.36, y - 0.36, R['zf'](x, y) - 0.5), (x + 0.36, y + 0.36, top), stone)
    m.box((x - 0.43, y - 0.43, top), (x + 0.43, y + 0.43, top + 0.1), look.stone_dark)
    if R['lod'] == 0:
        m.box((x - 0.24, y - 0.24, top + 0.1), (x + 0.24, y + 0.24, top + 0.24), P.flat('#2b2622', name='hmSoot'))
    return top + 0.24


def _roof_stones(m, look, st, R):
    """Flat stones laid on the slopes to hold them down in the wind."""
    if R['lod'] or R['kind'] == 'flat':
        return
    rnd, mat = random.Random(int(R['w'] * 100)), plain(st.get('stones', '#8b8a86'))
    n = max(3, round(R['w'] / 1.5))
    for sy in (-1, 1):
        for row, fy in enumerate((0.42, 0.74)):
            for i in range(n):
                x = -R['w'] / 2 + (i + 0.5 + 0.3 * (row - 0.5)) * R['w'] / n + rnd.uniform(-0.2, 0.2)
                y = sy * fy * R['ry']
                if abs(x) < R['w'] / 2:
                    z = R['zf'](x, y)
                    m.box((x - 0.2, y - 0.16, z - 0.02), (x + 0.2, y + 0.16, z + 0.11), mat)


def _ridge_poles(m, look, st, R):
    """Crossed poles holding a thatch's ridge down."""
    if R['kind'] == 'flat' or R['lod'] > 1:
        return
    wood = P.timber(st.get('poleWood', P.WOOD_DARK))['Z']
    xs = [-R['tx'] + 0.35, R['tx'] - 0.35]
    if R['lod'] == 0:
        n = max(0, round(2 * R['tx'] / 1.9) - 1)
        xs += [-R['tx'] + 0.35 + (2 * R['tx'] - 0.7) * (i + 1) / (n + 1) for i in range(n)]
    for x in xs:
        for s in (-1, 1):
            P.pole(m, (x, s * 0.75, R['ridge'] - 0.5), (x, -s * 0.38, R['ridge'] + 0.5), 0.05, wood, n=5)
    return R['ridge'] + 0.5


def _ridge_cord(m, look, st, R):
    """A thick cord bound along the ridge, its ends hanging at the gables."""
    if R['kind'] == 'flat' or R['lod'] > 1:
        return
    cord, x = plain(st.get('cord', '#a8322a')), R['tx'] - 0.05
    m.box((-x, -0.13, R['ridge'] - 0.06), (x, 0.13, R['ridge'] + 0.12), cord)
    if R['lod'] == 0:
        n = max(2, round(2 * x / 1.3))
        for i in range(n + 1):
            xx = -x + 2 * x * i / n
            m.box((xx - 0.09, -0.2, R['ridge'] - 0.12), (xx + 0.09, 0.2, R['ridge'] + 0.17), cord)
        for s in (-1, 1):
            m.box((s * x - 0.06, -0.06, R['ridge'] - 0.85), (s * x + 0.06, 0.06, R['ridge'] - 0.05), cord)
    return R['ridge'] + 0.17


def _ridge_log(m, look, st, R):
    """A heavy log along the ridge, pinning the roof."""
    if R['kind'] == 'flat' or R['lod'] > 1:
        return
    P.pole(m, (-R['tx'] - 0.15, 0, R['ridge'] + 0.06), (R['tx'] + 0.15, 0, R['ridge'] + 0.06), 0.14, look.frame['X'], n=6)
    return R['ridge'] + 0.2


def _finials(m, look, st, R):
    """A ball on a block at each end of the ridge (and on the corners of a flat roof)."""
    if R['lod'] > 1:
        return
    mat = plain(st.get('finial', '#c9a13c'))
    spots = [(s * (R['tx'] - 0.1), 0) for s in (-1, 1)] if R['kind'] != 'flat' else [(sx * R['w'] / 2, sy * R['d'] / 2) for sx in (-1, 1) for sy in (-1, 1)]
    for x, y in spots:
        m.box((x - 0.13, y - 0.13, R['ridge'] - 0.05), (x + 0.13, y + 0.13, R['ridge'] + 0.2), mat)
        P.ball(m, (x, y, R['ridge'] + 0.36), 0.17, mat, n=8 if R['lod'] == 0 else 6, rings=5 if R['lod'] == 0 else 4)
    return R['ridge'] + 0.53


def _dome(m, look, st, R):
    """A plastered dome on a flat roof, over the main room."""
    if R['lod'] > 1:
        return
    mat = paint(st.get('dome', '#d9cdb0'))
    r = min(R['w'], R['d']) * st.get('domeSize', 0.3)
    x = st.get('domeAt', 0.0) * R['w'] / 2
    z = R['zb'] + 0.1
    n = 14 if R['lod'] == 0 else 8
    m.lathe([(r * 1.06, z - 0.02), (r * 1.06, z + 0.22), (r, z + 0.22)], mat, n=n, M=Matrix.Translation((x, 0, 0)))
    prof = [(r * math.cos(a), z + 0.22 + r * 0.85 * math.sin(a)) for a in (math.pi / 2 * i / 5 for i in range(6))]
    prof[-1] = (0, prof[-1][1])
    m.lathe(prof, mat, n=n, M=Matrix.Translation((x, 0, 0)))
    if R['lod'] == 0:
        P.ball(m, (x, 0, z + 0.22 + r * 0.85 + 0.12), 0.12, plain(st.get('finial', '#b08a3a')), n=6, rings=4)
    return z + 0.22 + r * 0.85 + 0.24


def _flags(m, look, st, R):
    """A pole at one corner and a line of small flags down to the far corner."""
    if R['lod']:
        return
    x0, y0, x1, y1 = -R['w'] / 2 + 0.25, R['d'] / 2 - 0.25, R['w'] / 2 - 0.25, -R['d'] / 2 + 0.25
    z = R['zf'](x0, y0) if R['kind'] != 'flat' else R['top']
    z1 = R['zf'](x1, y1) if R['kind'] != 'flat' else R['top']
    P.pole(m, (x0, y0, z - 0.3), (x0, y0, z + 2.4), 0.04, look.frame['Z'], n=5)
    cols = [plain(c) for c in st.get('flags', ('#3f5a8a', '#e6dfcd', '#a8322a', '#4f7a52', '#c9a13c'))]
    n = max(6, round(math.hypot(x1 - x0, y1 - y0) / 0.55))
    for i in range(1, n):
        f = i / n
        x, y = x0 + (x1 - x0) * f, y0 + (y1 - y0) * f
        zz = z + 2.3 + (z1 + 0.25 - z - 2.3) * f - 0.5 * math.sin(math.pi * f)
        m.box((x - 0.13, y - 0.012, zz - 0.3), (x + 0.13, y + 0.012, zz), cols[i % len(cols)])
    return z + 2.4


def _snow_lumps(m, look, st, R):
    """Snow heaped thicker along the ridge and hanging over the eaves."""
    if R['kind'] == 'flat' or R['lod'] > 1:
        return
    snow = kit.painted('kitThatch' + st['straw'].lstrip('#'), st['straw'], scale=4.5, depth=0.3)
    P.pole(m, (-R['tx'] + 0.1, 0, R['ridge'] + 0.02), (R['tx'] - 0.1, 0, R['ridge'] + 0.02), 0.26, snow, n=6)
    return R['ridge'] + 0.28


ROOFX = {'chimney': _chimney, 'stones': _roof_stones, 'ridgePoles': _ridge_poles, 'ridgeCord': _ridge_cord, 'ridgeLog': _ridge_log, 'finials': _finials,
         'dome': _dome, 'flags': _flags, 'snowLumps': _snow_lumps}


# -- at the walls -----------------------------------------------------------------------------------------------

def _door(B):
    return (sum(B['gaps'][0]) / 2, B['gaps'][0][1] - B['gaps'][0][0]) if B['gaps'] else None


def _free_front(B, need=1.6):
    """A stretch of the front wall with no door in it, at the side with more room: (from, to)."""
    g = _door(B)
    if not g:
        return None
    a, b = g[0] - g[1] / 2, g[0] + g[1] / 2
    left, right = a - B['x0'], B['x1'] - b
    if max(left, right) < need:
        return None
    return (B['x0'] + 0.3, a - 0.25) if left >= right else (b + 0.25, B['x1'] - 0.3)


def _woodpile(m, look, st, B, rnd):
    """Split logs stacked against the back wall under the eave."""
    if B['shop']:
        return
    wood, ends, r = P.timber('#8a6238'), kit.painted('logEnd', '#b98f5c', scale=9, depth=0.2), 0.085
    x0 = B['x0'] + 0.5
    x1 = min(B['x1'] - 0.5, x0 + 2.6)
    y0, y1 = B['y1'] + 0.06, B['y1'] + 0.5
    n = max(2, int((x1 - x0) / (2 * r)))
    for j in range(5):
        for i in range(n - (j % 2)):
            x, z = x0 + r * (1 + (j % 2)) + i * 2 * r, r + j * r * 1.74
            m.tube([((x, y0, z), r), ((x, y1, z), r)], wood['Y'], n=6, smooth=False, side_ref=(0, 0, 1))
            ring = [Vector((x + r * math.cos(a), y1, z + r * math.sin(a))) for a in (math.pi * k / 3 for k in range(6))]
            m.add(ring, [(0, 1, 2, 3), (3, 4, 5, 0)], ends, smooth=False, hint=(0, 1, 0))


def _wedge(m, a, b, out, wide, high, mat):
    """A bank lying against a wall from a to b (on the ground), sloping down `wide` towards `out`."""
    (ax, ay), (bx, by), (ox, oy) = a, b, out
    v = [(ax, ay, -0.3), (bx, by, -0.3), (bx, by, high), (ax, ay, high), (ax + ox * wide, ay + oy * wide, -0.3), (bx + ox * wide, by + oy * wide, -0.3)]
    m.add(v, [(3, 2, 5, 4), (0, 4, 3), (1, 2, 5)], mat, smooth=False, hint=(ox * 0.5, oy * 0.5, 0.8))


def _drift(m, look, st, B, rnd):
    """Snow banked against the back and side walls."""
    if B['shop']:
        return
    snow = kit.painted('kitThatch' + st['straw'].lstrip('#'), st['straw'], scale=4.5, depth=0.3)
    e = 0.36
    _wedge(m, (B['x0'] - e, B['y1'] + e), (B['x1'] + e, B['y1'] + e), (0, 1), 1.0, 0.5, snow)
    for s, x in ((-1, B['x0'] - e), (1, B['x1'] + e)):
        _wedge(m, (x, B['y0'] + 1.4), (x, B['y1'] + e), (s, 0), 0.8, 0.4, snow)


def _door_lanterns(m, look, st, B, rnd):
    """A paper lantern hung either side of the door."""
    g = _door(B)
    if not g:
        return
    for s in (-1, 1):
        x = g[0] + s * (g[1] / 2 + 0.3)
        m.box((x - 0.03, B['y0'] - 0.42, B['z0'] + 2.66), (x + 0.03, B['y0'], B['z0'] + 2.72), look.frame['Y'])
        P.lantern(m, (x, B['y0'] - 0.36, B['z0'] + 2.66), r=st.get('lanternSize', 0.17), paper=st.get('paper', '#efe2c0'))


def _charms(m, look, st, B, rnd):
    """Paper charms pasted on the door posts and over the lintel."""
    g = _door(B)
    if not g:
        return
    paper, ink = plain(st.get('charm', '#d9c26a')), plain(st.get('charmInk', '#8f2f25'))
    for s in (-1, 1):
        x = g[0] + s * (g[1] / 2 + 0.2)
        m.box((x - 0.07, B['y0'] - 0.135, B['z0'] + 1.25), (x + 0.07, B['y0'] - 0.115, B['z0'] + 1.85), paper)
        m.box((x - 0.035, B['y0'] - 0.142, B['z0'] + 1.4), (x + 0.035, B['y0'] - 0.134, B['z0'] + 1.7), ink)
    for k in (-1, 0, 1):
        x = g[0] + k * 0.3
        m.box((x - 0.06, B['y0'] - 0.145, B['z0'] + 2.4), (x + 0.06, B['y0'] - 0.125, B['z0'] + 2.8), paper)


def _bone_arch(m, look, st, B, rnd):
    """Two great rib bones set either side of the door, meeting over it."""
    g = _door(B)
    if not g:
        return
    bone = plain(st.get('bone', '#e2d9c3'))
    y = B['y0'] - 0.62
    for s in (-1, 1):
        pts = []
        for i in range(7):
            f = i / 6
            a = f * math.pi / 2
            pts.append(((g[0] + s * (g[1] / 2 + 0.75) * math.cos(a) ** 0.8, y + 0.25 * f, 3.5 * math.sin(a) ** 0.9 - 0.3 * (1 - f)), 0.13 - 0.07 * f))
        m.tube(pts, bone, n=6, cap_start=True, cap_end=True)


def _fish_line(m, look, st, B, rnd):
    """A line of split fish drying under the eave."""
    run = _free_front(B, 2.0)
    if not run:
        return
    a, b = run
    y, z = B['y0'] - 0.5, B['z0'] + 2.25
    fish, wood = plain(st.get('fish', '#b8b2a4')), look.frame['Z']
    for x in (a, b):
        m.box((x - 0.04, y - 0.04, -0.2), (x + 0.04, y + 0.04, z + 0.12), wood, skip=('bottom',))
    m.box((a, y - 0.015, z), (b, y + 0.015, z + 0.03), look.frame['X'])
    n = max(3, int((b - a) / 0.3))
    for i in range(n):
        x = a + (i + 0.5) * (b - a) / n
        h = rnd.uniform(0.32, 0.46)
        m.box((x - 0.07, y - 0.012, z - h), (x + 0.07, y + 0.012, z), fish)


def _vines(m, look, st, B, rnd):
    """Creeper climbing two corners and along the eave."""
    leaf = kit.painted('hmLeaf' + st.get('leaf', '#4f6b3a').lstrip('#'), st.get('leaf', '#4f6b3a'), scale=7, depth=0.3)
    top = B['z0'] + kits.STOREY * B['storeys'] - 0.3
    corners = [(B['x0'], B['y0']), (B['x1'], B['y1'])] if not B['shop'] else [(B['x0'], B['y1']), (B['x1'], B['y1'])]
    for cx, cy in corners:
        z = 0.2
        while z < top:
            ox, oy = (-0.1 if cx < 0 else 0.1) + rnd.uniform(-0.25, 0.25), (-0.1 if cy < 0 else 0.1) + rnd.uniform(-0.1, 0.1)
            P.ball(m, (cx + ox, cy + oy, z), rnd.uniform(0.22, 0.36), leaf, n=6, squash=(1.2, 0.6, 0.9), rings=4)
            z += rnd.uniform(0.38, 0.6)


def _shields(m, look, st, B, rnd):
    """Old shields and spears leaning by the door: what the field gave up."""
    run = _free_front(B, 1.8)
    if not run:
        return
    a, b = run
    y = B['y0'] - 0.16
    iron, wood = plain('#4a4743'), look.frame['Z']
    for k, col in enumerate(st.get('shields', ('#7a3b2e', '#5c5a52'))):
        x = a + 0.5 + k * 0.85
        if x > b - 0.3:
            break
        M = Matrix.Translation((x, y, B['z0'] + 0.5)) @ Matrix.Rotation(math.radians(74), 4, 'X')
        m.lathe([(0, 0.05), (0.14, 0.05), (0.42, 0.0), (0.42, -0.03), (0, -0.03)], plain(col), n=10, M=M)
        m.lathe([(0, 0.11), (0.09, 0.05)], iron, n=6, M=M)
    x = min(b - 0.1, a + 2.3)
    for k in range(2):
        P.pole(m, (x + 0.2 * k, y - 0.35, B['z0']), (x + 0.2 * k + 0.05, y + 0.1, B['z0'] + 2.5), 0.025, wood, n=5)
        m.taper((x + 0.2 * k + 0.05, y + 0.1), B['z0'] + 2.5, B['z0'] + 2.8, (0.09, 0.03), (0.01, 0.01), iron)


def _jars(m, look, st, B, rnd):
    """Water jars standing by the door."""
    run = _free_front(B, 1.5)
    if not run:
        return
    a, b = run
    x = a + 0.4 if a > 0 else b - 0.4
    step = 0.62 if a > 0 else -0.62
    for k in range(st.get('jarCount', 3)):
        if not a + 0.25 < x < b - 0.25:
            break
        sc = rnd.uniform(0.95, 1.4)
        P.jar(m, (x, B['y0'] - 0.42 - 0.1 * (k % 2), 0.0), scale=sc, body=st.get('jar', '#8a5a3a'), lid=st.get('jarLid', '#c9bfa4'))
        x += step * sc


def _awning(m, look, st, B, rnd):
    """A cloth shade on two poles over the door."""
    g = _door(B)
    if not g:
        return
    c = cloth(st.get('awning', '#b08a3a'))
    xa, xb, y0, y1, za, zb = g[0] - g[1] / 2 - 0.7, g[0] + g[1] / 2 + 0.7, B['y0'] - 0.04, B['y0'] - 1.45, B['z0'] + 2.85, B['z0'] + 2.3
    v = [(xa, y0, za), (xb, y0, za), (xb, y1, zb), (xa, y1, zb), (xa, y0, za - 0.03), (xb, y0, za - 0.03), (xb, y1, zb - 0.03), (xa, y1, zb - 0.03)]
    m.add(v, [(0, 1, 2, 3)], c, smooth=False, hint=(0, -0.3, 1))
    m.add(v, [(7, 6, 5, 4)], c, smooth=False, hint=(0, 0.3, -1))
    m.box((xa, y1 - 0.01, zb - 0.22), (xb, y1 + 0.01, zb), c)
    for x in (xa + 0.06, xb - 0.06):
        m.box((x - 0.04, y1 + 0.02, -0.2), (x + 0.04, y1 + 0.1, zb), look.frame['Z'], skip=('bottom',))


def _horns(m, look, st, B, rnd):
    """A ram's horns over the door."""
    g = _door(B)
    if not g:
        return
    horn = plain(st.get('horn', '#cfc3a3'))
    z, y = B['z0'] + 2.95, B['y0'] - 0.14
    m.box((g[0] - 0.14, y - 0.06, z - 0.12), (g[0] + 0.14, y + 0.1, z + 0.1), horn)
    for s in (-1, 1):
        pts = [((g[0] + s * (0.1 + 0.42 * math.sin(t)) * (1 + 0.25 * t), y - 0.05, z + 0.34 * (1 - math.cos(t)) - 0.12 * t), 0.085 - 0.012 * t) for t in (0.0, 0.7, 1.4, 2.1, 2.8, 3.5, 4.2)]
        m.tube(pts, horn, n=6, cap_start=True, cap_end=True)


def _cord_swags(m, look, st, B, rnd):
    """Knotted cord hung along the front beam, a tassel at each knot."""
    if B['shop']:
        return
    cord = plain(st.get('cord', '#a8322a'))
    z, y = B['z1'] - 0.42, B['y0'] - 0.1
    m.box((B['x0'] + 0.2, y - 0.02, z), (B['x1'] - 0.2, y + 0.02, z + 0.05), cord)
    n = max(3, round((B['x1'] - B['x0']) / 1.0))
    for i in range(n + 1):
        x = B['x0'] + 0.2 + (B['x1'] - B['x0'] - 0.4) * i / n
        m.box((x - 0.05, y - 0.035, z - 0.06), (x + 0.05, y + 0.035, z + 0.09), cord)
        m.box((x - 0.025, y - 0.02, z - 0.42), (x + 0.025, y + 0.02, z - 0.06), cord)


def _banner(m, look, st, B, rnd):
    """A pole at the front corner with a long cloth on it."""
    x = B['x1'] + 0.28 if not B['shop'] else B['x1'] - 0.3
    y = B['y0'] - 0.5
    h = B['z0'] + 4.4
    P.pole(m, (x, y, -0.3), (x, y, h), 0.045, look.frame['Z'], n=6)
    m.box((x - 0.5, y - 0.02, h - 0.12), (x + 0.04, y + 0.02, h - 0.07), look.frame['X'])
    c = cloth(st.get('banner', '#8f3a2e'))
    m.box((x - 0.46, y - 0.012, h - 1.9), (x - 0.04, y + 0.012, h - 0.12), c)
    if st.get('tattered'):
        m.box((x - 0.46, y - 0.012, h - 2.3), (x - 0.3, y + 0.012, h - 1.9), c)
        m.box((x - 0.2, y - 0.012, h - 2.1), (x - 0.1, y + 0.012, h - 1.9), c)


def _floats(m, look, st, B, rnd):
    """Glass net floats tied in a bunch at a front corner, and a coil of rope."""
    if B['shop']:
        return
    x, y = B['x0'] + 0.12, B['y0'] - 0.3
    for k, c in enumerate(st.get('floats', ('#4f8a8a', '#6fa39a', '#3f6e7a', '#8fb8a8'))):
        P.ball(m, (x + 0.2 * (k % 2) + rnd.uniform(-0.05, 0.05), y - 0.14 * (k // 2), B['z0'] + 1.9 - 0.27 * k), 0.14, plain(c), n=7, rings=5)
    m.box((x + 0.07, y - 0.02, B['z0'] + 1.0), (x + 0.11, y + 0.02, B['z0'] + 2.3), plain('#b9a777'))


def _bundles(m, look, st, B, rnd):
    """Herbs and gourds hung to dry along the front beam."""
    run = _free_front(B, 1.4)
    if not run:
        return
    a, b = run
    cols = [plain(c) for c in st.get('bundles', ('#6b7a4a', '#8a7a3a', '#a8643a', '#5a6b42'))]
    n = max(3, int((b - a) / 0.34))
    for i in range(n):
        x = a + (i + 0.5) * (b - a) / n
        h = rnd.uniform(0.28, 0.5)
        P.ball(m, (x, B['y0'] - 0.18, B['z1'] - 0.5 - h / 2), 0.1, cols[i % len(cols)], n=6, squash=(1, 1, h / 0.2), rings=4)


def _bench(m, look, st, B, rnd):
    """A plank bench against the front wall."""
    run = _free_front(B, 2.0)
    if not run:
        return
    a, b = run
    a, b = (a + 0.2, min(b - 0.2, a + 2.0))
    y = B['y0'] - 0.42
    m.box((a, y - 0.2, B['z0'] + 0.4), (b, y + 0.2, B['z0'] + 0.46), look.wood['X'])
    for x in (a + 0.15, b - 0.15):
        m.box((x - 0.04, y - 0.17, B['z0']), (x + 0.04, y + 0.17, B['z0'] + 0.4), look.frame['Z'], skip=('bottom',))


def _hide(m, look, st, B, rnd):
    """A hide stretched on a frame, leaning on the side of the house."""
    if B['shop']:
        return
    x, wood = B['x1'] + 0.2, look.frame
    y0, y1 = B['y0'] + 0.9, B['y0'] + 2.5
    for y in (y0, y1):
        P.pole(m, (x + 0.42, y, -0.2), (x + 0.03, y, 2.1), 0.035, wood['Z'], n=5)
    for z, o in ((0.25, 0.35), (1.95, 0.06)):
        P.pole(m, (x + o, y0 - 0.1, z), (x + o, y1 + 0.1, z), 0.03, wood['Y'], n=5)
    v = [(x + 0.31, y0 + 0.15, 0.45), (x + 0.31, y1 - 0.15, 0.45), (x + 0.1, y1 - 0.22, 1.8), (x + 0.1, y0 + 0.22, 1.8)]
    m.add(v, [(0, 1, 2, 3)], plain(st.get('hide', '#a07a52')), smooth=False, hint=(1, 0, 0.2))
    m.add(v, [(3, 2, 1, 0)], plain(P.shade(st.get('hide', '#a07a52'), 0.8)), smooth=False, hint=(-1, 0, -0.2))


def _cairn(m, look, st, B, rnd):
    """A small heap of flat stones by the door, a flag stick in it."""
    run = _free_front(B, 1.4)
    if not run:
        return
    a, b = run
    x, y = (a + 0.55 if a > 0 else b - 0.55), B['y0'] - 0.75
    stone = plain(st.get('cairn', '#b5b0a4'))
    for k in range(5):
        r = 0.36 - 0.06 * k
        m.box((x - r, y - r * 0.8, k * 0.13), (x + r, y + r * 0.8, k * 0.13 + 0.13), stone, M=None, skip=('bottom',))
    P.pole(m, (x, y, 0.6), (x, y, 1.5), 0.02, look.frame['Z'], n=4)
    m.box((x, y - 0.01, 1.2), (x + 0.3, y + 0.01, 1.48), plain(st.get('flag', '#a8322a')))


def _patches(m, look, st, B, rnd):
    """Walls mended with whatever boards and plates were to hand."""
    cols = [plain(c) for c in st.get('patches', ('#5a4a3c', '#4a4743', '#6e4a36'))]
    sides = (['B', 'L', 'R'] if B['shop'] else ['F', 'B', 'L', 'R'])
    for k in range(5):
        s = sides[k % len(sides)]
        wide, high, z = rnd.uniform(0.5, 0.9), rnd.uniform(0.4, 0.8), B['z0'] + rnd.uniform(0.2, 1.9)
        if s in 'FB':
            run = _free_front(B, 1.2) if s == 'F' else (B['x0'] + 0.3, B['x1'] - 0.3)
            if not run:
                continue
            x = rnd.uniform(run[0], max(run[0], run[1] - wide))
            y = B['y0'] - 0.03 if s == 'F' else B['y1'] + 0.03
            m.box((x, min(y, y + (0.03 if s == 'B' else -0.03)), z), (x + wide, max(y, y + (0.03 if s == 'B' else -0.03)), z + high), cols[k % len(cols)])
        else:
            x = B['x0'] - 0.03 if s == 'L' else B['x1'] + 0.03
            y = rnd.uniform(B['y0'] + 0.3, B['y1'] - 0.3 - wide)
            m.box((min(x, x + (-0.03 if s == 'L' else 0.03)), y, z), (max(x, x + (-0.03 if s == 'L' else 0.03)), y + wide, z + high), cols[k % len(cols)])


def _stilts(m, look, st, B, rnd):
    """Posts and a skirt of poles under the house's edge, as if it stood off wet ground."""
    wood = look.frame['Z']
    e = 0.38
    xs = [B['x0'] - e + (B['x1'] - B['x0'] + 2 * e) * i / max(1, round((B['x1'] - B['x0']) / 1.6)) for i in range(max(1, round((B['x1'] - B['x0']) / 1.6)) + 1)]
    g = _door(B)
    for x in xs:
        for y in (B['y0'] - e, B['y1'] + e):
            if y < 0 and g and abs(x - g[0]) < g[1] / 2 + 0.45:
                continue
            P.pole(m, (x, y, -0.6), (x, y, B['z0'] + 0.02), 0.09, wood, n=6)


EXTRAS = {'woodpile': _woodpile, 'drift': _drift, 'doorLanterns': _door_lanterns, 'charms': _charms, 'boneArch': _bone_arch, 'fishLine': _fish_line,
          'vines': _vines, 'shields': _shields, 'jars': _jars, 'awning': _awning, 'horns': _horns, 'cordSwags': _cord_swags, 'banner': _banner,
          'floats': _floats, 'bundles': _bundles, 'bench': _bench, 'hide': _hide, 'cairn': _cairn, 'patches': _patches, 'stilts': _stilts}


# -- barns and sheds ----------------------------------------------------------------------------------------------

def _stock(m, rnd, kinds, x0, x1, y, z, look, st):
    """What is kept in a barn, along its back wall from x0 to x1."""
    x = x0 + 0.5
    k = 0
    while x < x1 - 0.4:
        kind = kinds[k % len(kinds)]
        k += 1
        if kind == 'hay':
            r, h = rnd.uniform(0.8, 1.15), rnd.uniform(1.0, 1.8)
            m.lathe([(r, z), (r * 0.96, z + h * 0.45), (r * 0.55, z + h * 0.85), (0, z + h)], kit.painted('hmHay' + st.get('hay', '#c2a857').lstrip('#'), st.get('hay', '#c2a857'), scale=9, depth=0.2, grain='Z'), n=10,
                    M=Matrix.Translation((x + r - 0.4, y - r + 0.3, 0)))
            x += 2 * r
        elif kind == 'sacks':
            for i in range(3):
                P.sack(m, kit.painted('sackc2b28a', '#c2b28a', scale=6, depth=0.15), M=Matrix.Translation((x + 0.3 * i, y - 0.1 - 0.45 * (i % 2), z)) @ Matrix.Rotation(rnd.uniform(-0.1, 0.1), 4, 'X'))
            x += 1.3
        elif kind == 'barrels':
            for i in range(2):
                P.barrel(m, P.planked(P.WOOD, 0.14), P.flat('#3d3a36'), r=0.34, h=0.85, M=Matrix.Translation((x + 0.75 * i, y, z)))
            x += 1.7
        elif kind == 'jars':
            for i in range(3):
                P.jar(m, (x + 0.6 * i, y - 0.1 * (i % 2), z), scale=rnd.uniform(1.0, 1.5), body=st.get('jar', '#8a5a3a'), lid=st.get('jarLid', '#c9bfa4'))
            x += 2.0
        elif kind == 'crates':
            for i in range(2):
                P.crate(m, (x + 0.75 * i - 0.3, y - 0.3, z), (x + 0.75 * i + 0.3, y + 0.3, z + 0.55), P.planked(P.WOOD_PALE, 0.12), P.flat(P.WOOD_DARK))
            P.crate(m, (x + 0.1, y - 0.28, z + 0.56), (x + 0.65, y + 0.26, z + 1.05), P.planked(P.WOOD_PALE, 0.12), P.flat(P.WOOD_DARK))
            x += 1.7
        elif kind == 'logs':
            wood, r = P.timber('#8a6238'), 0.1
            for j in range(5):
                for i in range(7 - (j % 2)):
                    xx, zz = x + r * (1 + (j % 2)) + i * 2 * r, z + r + j * r * 1.74
                    m.tube([((xx, y - 0.7, zz), r), ((xx, y + 0.25, zz), r)], wood['Y'], n=6, smooth=False, side_ref=(0, 0, 1), cap_start=True)
            x += 1.7
        elif kind == 'baskets':
            for i in range(3):
                P.basket(m, (x + 0.6 * i, y - 0.12 * (i % 2), z), r=0.28, h=0.36, hexcol='#b88f4f')
                m.box((x + 0.6 * i - 0.18, y - 0.12 * (i % 2) - 0.18, z + 0.3), (x + 0.6 * i + 0.18, y - 0.12 * (i % 2) + 0.18, z + 0.42), plain(st.get('crop', '#8a9a48')))
            x += 2.0
        elif kind == 'ore':
            m.lathe([(0.8, z), (0.6, z + 0.35), (0.25, z + 0.6), (0, z + 0.66)], plain(st.get('ore', '#6e6a66')), n=7, smooth=False, M=Matrix.Translation((x + 0.5, y - 0.4, 0)))
            x += 1.9
        else:
            x += 1.0


def _far(spec, look, st, w2, d2, z, H, lod):
    """A barn's far model: the kits' own box under a prism, straw slopes or a block."""
    name = L._name(spec, lod)
    if spec.get('roof') == 'flat':
        m = kit.Model(name)
        m.box((-w2 / 2 - 0.1, -d2 / 2 - 0.1, 0), (w2 / 2 + 0.1, d2 / 2 + 0.1, H + 0.66), look.wall, skip=('bottom',))
        return m
    if st.get('thatch'):
        return kits._thatched_lod2(name, w2, d2, H, look)
    return kits._box_lod2(name, w2, d2, H, z, 0.5 * (d2 / 2 + 0.8) + 0.25, look)


def barn(spec, lod=0):
    """A land's barn: its own walls at the back and sides, a timber front open in two bays of three, its own roof, and what the land keeps in it."""
    st = spec['style']
    CUR.update(lod=lod, spec=spec)
    look = kits._styled(kits.Look(0), st)
    w, d, z, H = spec['w'] / 2, spec['d'] / 2, 0.22, 3.3
    if lod == 2:
        m = _far(spec, look, st, 2 * w, 2 * d, z, H, lod)
        top = H + 0.5 * (d + 0.8) + 0.5
    else:
        m, rnd = kit.Model(L._name(spec, lod)), random.Random(spec['seed'])
        m.box((-w - 0.25, -d - 0.25, -0.8), (w + 0.25, d + 0.25, z), look.stone, skip=('bottom',))
        third = 2 * w / 3
        P.shell(m, -w, w, -d, d, z, H, look.wall, look.frame, open_sides='F', post=0.15, round_posts=False, beam=0.26, posts_x=[-w + third, w - third], posts_y=[0], sill=lod == 0)
        m.box((w - third, -d, z), (w, -d + 0.12, H - 0.2), P.timber(st.get('board', P.WOOD))['Z'], skip=('bottom',))
        if lod == 0:
            for k in range(1, 7):
                x = w - third + third * k / 7
                m.box((x - 0.02, -d - 0.025, z), (x + 0.02, -d, H - 0.2), look.frame['Z'], skip=('bottom',))
            _stock(m, rnd, st.get('stock', ('hay', 'sacks')), -w + 0.2, w - 0.3, d - 0.55, z, look, st)
            for x in (-w + third, w - third):
                for s in (-1, 1):
                    m.strut((x, -d, H - 0.95), (x + s * 0.75, -d, H - 0.2), 0.1, 0.1, look.frame['X'])
            _clad(m, look, dict(st, extras=st.get('barnExtras', ())), 0, -w, w, -d, d, z, H, [], 0, sides='BLR')
        top = kits._roof(m, look, 2 * w, 2 * d, H, spec.get('roof') or 'gable', max(lod, 1) if not st.get('thatch') else lod, thatch=bool(st.get('thatch')))
    cols = [((-w - .25, -d - .25, -.8), (w + .25, d + .25, z)), ((-w, d - .2, z), (w, d, H)), ((-w, -d, z), (-w + .2, d, H)), ((w - .2, -d, z), (w, d, H)),
            ((w - third if lod < 2 else w - 2 * w / 3, -d, z), (w, -d + .15, H)), ((-w + .2, d - 1.6, z), (w - .3, d - .2, z + 1.2)),
            ((-w + 2 * w / 3 - .15, -d, z), (-w + 2 * w / 3 + .15, -d + .3, H))]
    return L._out(m, cols, top)


def shed(spec, lod=0):
    """A land's shed: an open lean-to on posts, its own boards at the back and sides, its own roofing, a few things under it."""
    st = spec['style']
    CUR.update(lod=lod, spec=spec)
    look = kits._styled(kits.Look(0), st)
    m, rnd = kit.Model(L._name(spec, lod)), random.Random(spec['seed'])
    w, d = spec['w'] / 2, spec['d'] / 2
    board = P.timber(st.get('board', P.WOOD))
    back = look.wall if st.get('shedWall') else board['X']
    flat = spec.get('roof') == 'flat'
    hf, hb = (2.5, 2.5) if flat else (2.15, 2.85)
    for x in (-w, 0, w):
        for y, h in ((-d, hf), (d, hb)):
            if x == 0 and y == d:
                continue
            m.box((x - 0.08, y - 0.08, -0.6), (x + 0.08, y + 0.08, h), look.frame['Z'], skip=('bottom',))
    m.box((-w, d - 0.06, 0.05), (w, d + 0.04, hb - 0.15), back)
    for s in (-1, 1):
        m.box((min(s * w, s * w - s * 0.07), -d + 0.9, 0.05), (max(s * w, s * w - s * 0.07), d, hf + 0.05), back if st.get('shedWall') else board['Y'])
    m.box((-w - 0.1, -d - 0.07, hf - 0.05), (w + 0.1, -d + 0.07, hf + 0.1), look.frame['X'])
    if flat:
        m.box((-w - 0.2, -d - 0.25, hf + 0.1), (w + 0.2, d + 0.2, hf + 0.32), look.wall)
        if st.get('cap'):
            m.box((-w - 0.24, -d - 0.29, hf + 0.3), (w + 0.24, d + 0.24, hf + 0.42), P.flat(st['cap']))
        top = hf + 0.42
    else:
        thatch = bool(st.get('thatch')) or not st.get('tile')
        P.roof(m, (w + 0.35, 2 * d + 0.6), (w + 0.35, 0), hf - 0.05, hb + 0.2, look.roof(1, thatch), sides='F', at=(0, d + 0.12), lift=0.0, curve=1.05, cover='courses',
               courses=3 if lod == 0 and thatch else 1, horns=False)
        top = hb + 0.2
    if lod == 0:
        _stock(m, rnd, st.get('shedStock', ('logs', 'baskets')), -w + 0.1, w - 0.1, d - 0.5, 0.0, look, st)
    elif lod == 1:
        m.box((-w + 0.3, d - 0.9, 0), (w * 0.4, d - 0.15, 0.9), board['X'])
    cols = [((-w, d - .1, 0), (w, d + .1, hb - .15)), ((-w - .1, -d + .9, 0), (-w + .1, d, hf)), ((w - .1, -d + .9, 0), (w + .1, d, hf)),
            ((-w + .2, d - 1.0, 0), (w - .2, d, .95))]
    return L._out(m, cols, top)


def land(spec, lod=0):
    return {'barn': barn, 'shed': shed}[spec['land']](spec, lod)


# -- a land's rows ------------------------------------------------------------------------------------------------

# The sizes the towns and villages already place (steamkit/watertown.py's dust set, country.py's farmhouses and barn):
# kind, w, d, storeys, wealth, the stair of a two-storey one, and the rooms one of them takes.
SIZES = {
    'HouseA': ('res', 8.4, 5.6, 1, 0, None, ['folk']),            # farmHouseA's plot
    'HouseB': ('res', 10.4, 6.0, 1, 0, None, ['folk']),           # farmHouseB's
    'HouseD': ('res', 6.4, 5.0, 1, 0, None, ['folk']),            # farmHouseD's
    'HouseF': ('res', 6.4, 5.0, 1, 0, None, ['family']),          # and another look on it
    'Cottage': ('res', 9.4, 5.8, 1, 0, None, ['folk']),           # farmHouseE's
    'LongHouse': ('res', 12.0, 6.5, 1, 1, None, ['weaver', 'family']),
    'DeepHouse': ('res', 8.4, 9.0, 1, 1, None, ['scholar', 'weaver']),
    'TallHouse': ('res', 6.5, 8.2, 2, 1, (1, 0.9), ['family', 'weaver']),
    'Hall': ('res', 16.0, 8.0, 1, 2, None, ['scholar', 'hall']),
    'ShopLow': ('shop', 6.0, 11.0, 1, 1, None, ['mixed', 'herbs']),
    'ShopTall': ('shop', 6.5, 12.0, 2, 1, (1, 6.1), ['cloth', 'mixed']),
}


def maker(**base):
    """A land's style: what every house of it shares, and each house's own on top."""
    def s(stair=None, porch=False, **more):
        out = {'style': {**base, 'hm': True, **more}}
        if stair:
            out.update(stair=stair[0], stairFrom=stair[1])
        if porch:
            out['porch'] = True
        return out
    return s


# Whose door comes out on the right (the draw is by name): their stair goes to the left, away from it. kits.apart stops a build where this is wrong.
DOOR_RIGHT = {p + 'TallHouse' for p in ('hmCloud', 'hmFens', 'hmFrost', 'hmIsles', 'hmJungle', 'hmKunlun', 'hmSoul')} | {
    p + 'ShopTall' for p in ('hmFens', 'hmField', 'hmJungle', 'hmKunlun', 'hmMirage', 'hmWilds')}


def rows(prefix, make, table, folk='farmer'):
    """A land's houses as steamkit/watertown.py lists its own: name, kit, w, d, storeys, wealth, roof, its own, its rooms."""
    out = []
    for suffix, roof, kw in table:
        kind, w, d, st, wl, stair, inside_ = SIZES[suffix]
        if prefix + suffix in DOOR_RIGHT:
            stair = (-stair[0], stair[1])
        key = 'trade' if kind == 'shop' else 'household'
        out.append((prefix + suffix, kind, w, d, st, wl, roof, make(stair=stair, **kw), [{key: folk if h == 'folk' else h} for h in inside_]))
    return out


def barns(prefix, make, barn_roof='gable', shed_roof=None, barn_kw=None, shed_kw=None):
    return [(prefix + 'Barn', 9.0, 6.2, dict(make(**(barn_kw or {})), land='barn', roof=barn_roof)),   # countryBarn's plot
            (prefix + 'Shed', 4.6, 3.0, dict(make(**(shed_kw or {})), land='shed', roof=shed_roof))]   # countryShed's
