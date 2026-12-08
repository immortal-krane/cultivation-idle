"""Frostmarch Hold's and the Heavenly Thunder seat's colours and parts (docs/map-sheets/frostpeak.md).

The map paints the Hold and the monastery in grey granite under dark blue-grey tiled roofs, red
lacquered pillars and frames, pale walls on the upper storeys, gilt finials. Its buildings are
painted once in these colours and keep them (buildingModels.ts, FIXED). The mats carry the same
names as Red Dust's (redcity.py), so its storey, skirt and cap helpers build them too.
"""
import math

import kit
import parts as P

RED, RED_DARK = '#9a2e24', '#64201a'
PLASTER = '#e8e6df'
STONE, STONE_DARK = '#8c9096', '#6c7077'
SLATE, SLATE_DARK, SLATE_CAP = '#3d4654', '#29303b', '#56606e'
GOLD = '#c9a13c'
LANTERN = '#c8402e'
BANNER = '#b3261e'


def mats():
    """The Hold's materials, by name."""
    return {
        'red': P.timber(RED),
        'dark': P.timber(RED_DARK),
        'plaster': P.flat(PLASTER),
        'stone': P.stone(1.0, 0.36, hexcol=STONE),
        'stoneFlat': P.flat(STONE_DARK),
        'gold': P.flat(GOLD, scale=6, depth=0.12),
        'tiles': P.tile_mats(tile=SLATE, pan=SLATE_DARK, cap=SLATE_CAP, under=RED_DARK),
        'lacquer': P.flat(RED_DARK),
        'banner': P.flat(BANNER, scale=4, depth=0.05),
    }


def battlement(m, M, hx, hy, z, merlon=0.8, gap=0.8, thick=0.4, h=0.7):
    """A parapet round a flat top `hx` by `hy` either side of the middle, merlons along it."""
    for s in (-1, 1):
        m.box((-hx, s * hy - thick, z), (hx, s * hy + thick, z + 0.5), M['stone'])
        m.box((s * hx - thick, -hy, z), (s * hx + thick, hy, z + 0.5), M['stone'])
    step = merlon + gap
    for s in (-1, 1):
        for half, along_x in ((hx, True), (hy, False)):
            n = int((2 * half) // step)
            t0 = -n * step / 2 + step / 2
            for i in range(n):
                t = t0 + i * step
                if along_x:
                    m.box((t - merlon / 2, s * hy - thick, z + 0.5), (t + merlon / 2, s * hy + thick, z + 0.5 + h), M['stone'])
                else:
                    m.box((s * hx - thick, t - merlon / 2, z + 0.5), (s * hx + thick, t + merlon / 2, z + 0.5 + h), M['stone'])


def slits(m, name, hx, hy, heights):
    """Dark slit windows on all four faces of a block `hx` by `hy`, at each of `heights`."""
    slit = kit.decal(name, RED_DARK, P.bars(2, RED_DARK))
    for z in heights:
        for face, (x, y) in ((0, (0, -hy - 0.03)), (180, (0, hy + 0.03)), (90, (hx + 0.03, 0)), (-90, (-hx - 0.03, 0))):
            P.panel(m, slit, (x, y, z), 0.45, 1.1, face=face)


def arch(m, M, way, spring, top, y0, y1, n=14, x0=0.0):
    """The stone over an arched way `way` either side of `x0`, springing at `spring`, up to `top`,
    from `y0` to `y1`, and its lacquered vault."""
    arc = [(x0 + way * math.cos(math.pi * (1 - t / n)), spring + way * math.sin(math.pi * (1 - t / n))) for t in range(n + 1)]
    for y, flip in ((y0, False), (y1, True)):
        verts, faces = [], []
        for x, z in arc:
            verts += [(x, y, z), (x, y, top)]
        for i in range(n):
            a, b = 2 * i, 2 * (i + 1)
            faces.append((a, b, b + 1, a + 1) if not flip else (a, a + 1, b + 1, b))
        m.add(verts, faces, M['stone'], smooth=False, hint=(0, 1 if flip else -1, 0))
    verts, faces = [], []
    for y in (y0, y1):
        for x, z in arc:
            verts.append((x, y, z))
    k = n + 1
    for i in range(n):
        faces.append((i, k + i, k + i + 1, i + 1))
    m.add(verts, faces, M['lacquer'], smooth=True, hint=lambda c: (-(c[0] - x0), 0, -(c[2] - spring)))


def gate_body(m, M, hw, hd, body, way, spring):
    """A stone body `hw` by `hd` either side of the middle, `body` tall, with an arched way through it along Y."""
    for s in (-1, 1):
        lo, hi = sorted((s * way, s * hw))
        m.box((lo, -hd, 0), (hi, hd, body), M['stone'], skip=('bottom',))
        m.box((lo, -hd - 0.08, 0), (hi, hd + 0.08, 0.7), M['stoneFlat'], skip=('bottom',))
    arch(m, M, way, spring, body, -hd, hd)


def banner(m, M, x, y, z, h=3.2, w=0.9, face=0):
    """A red banner on a pole: the pole from the ground at `z`, the cloth hung from a crossbar at its top."""
    m.box((x - 0.06, y - 0.06, z), (x + 0.06, y + 0.06, z + h + 0.6), M['dark']['Z'])
    m.box((x - w / 2 - 0.1, y - 0.05, z + h + 0.3), (x + w / 2 + 0.1, y + 0.05, z + h + 0.4), M['dark']['X'])
    d = 0.03
    if face in (0, 180):
        m.box((x - w / 2, y + 0.08, z + h * 0.35), (x + w / 2, y + 0.08 + d, z + h + 0.3), M['banner'])
    else:
        m.box((x + 0.08, y - w / 2, z + h * 0.35), (x + 0.08 + d, y + w / 2, z + h + 0.3), M['banner'])
