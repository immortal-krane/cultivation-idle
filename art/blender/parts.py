"""Building parts shared by the models: roofs, walls, openings, steps and the things that stand about.

Everything adds to a kit.Model. Metres, Z up, a building's front faces -Y.
"""
import math

import numpy as np
from mathutils import Matrix, Vector

import kit
from kit import UP, rot_z

# The Azure Foothills' colours (site.ts TOWN_STYLE): the game repaints a building for each town from
# these, so a town building is painted in them. Timber left bare is brown.
TILE, TILE_PAN, TILE_CAP = '#48525e', '#2e363f', '#5a6572'
PLASTER = '#e6dfcd'
RED, RED_DARK = '#9c3027', '#80271f'
STONE, STONE_DARK, JOINT = '#8d8a80', '#7b786f', '#5c5952'
WOOD, WOOD_DARK, WOOD_PALE = '#96673a', '#6f4827', '#b98a52'
PAPER = '#eadfc2'
BRASS = '#c9a13c'


# -- materials ---------------------------------------------------------------------------------------

def timber(hexcol, name=None, depth=0.17):
    """A timber colour with its grain running each way a beam can lie: ['X'], ['Y'], ['Z']."""
    name = name or 'timber' + hexcol.lstrip('#')
    return {a: kit.painted(name + a, hexcol, scale=2.2, depth=depth, grain=a) for a in 'XYZ'}


def tile_mats(tile=TILE, pan=TILE_PAN, cap=TILE_CAP, under=RED_DARK, fascia=RED):
    tag = tile.lstrip('#')
    return {
        'pan': kit.painted('tilePan' + tag, pan, scale=4, depth=0.1),
        'tile': kit.painted('tile' + tag, tile, scale=4, depth=0.14),
        'ridge': kit.painted('tile' + tag, tile, scale=4, depth=0.14),
        'cap': kit.decal('tileCap' + tag, cap, kit.rosette(cap)),
        'under': kit.painted('roofUnder' + under.lstrip('#'), under, scale=2.2, depth=0.15, grain='X'),
        'fascia': kit.painted('roofFascia' + fascia.lstrip('#'), fascia, scale=2.2, depth=0.15, grain='X'),
    }


def plain_mats(top, under=WOOD_DARK, fascia=None, name='thatch', depth=0.3):
    """A roof of one stuff laid in courses: thatch, palm, planks."""
    # The stuff runs down the slope: streaks side by side across it, whichever way the slope faces.
    def streaked(tag, stretch):
        mat = kit.painted(name + tag + top.lstrip('#'), top, scale=4.5, depth=depth)
        for n in mat.node_tree.nodes:
            if n.type == 'MAPPING':
                n.inputs['Scale'].default_value = stretch
        return mat

    sheet, sheet_x = streaked('', (12.0, 0.5, 0.5)), streaked('X', (0.5, 12.0, 0.5))
    edge = kit.painted(name + 'Edge' + (fascia or top).lstrip('#'), fascia or shade(top, 0.8), scale=3.2, depth=depth, grain='Z')
    return {'pan': sheet, 'pan_x': sheet_x, 'tile': sheet, 'ridge': sheet, 'cap': sheet, 'fascia': edge,
            'under': kit.painted('roofUnder' + under.lstrip('#'), under, scale=2.2, depth=0.15, grain='X')}


def stone(width=0.8, row=0.3, hexcol=STONE, joint=JOINT, round_radius=None):
    name = f'stone{hexcol.lstrip("#")}_{width}_{row}_{round_radius or 0}'
    return kit.stone_blocks(name, hexcol, joint, width=width, row=row, round_radius=round_radius)


def planked(hexcol=WOOD, width=0.26):
    """Upright plank walling: the boards' joints drawn in, whichever way the wall faces."""
    return kit.stone_blocks(f'planked{hexcol.lstrip("#")}_{width}', hexcol, shade(hexcol, 0.55), width=width, row=9.0, depth=0.14, top_row=9.0)


def logged(hexcol=WOOD_DARK, row=0.3):
    """Walling of heavy timbers laid level, one on another."""
    return kit.stone_blocks(f'logged{hexcol.lstrip("#")}_{row}', hexcol, shade(hexcol, 0.55), width=9.0, row=row, depth=0.16, top_row=row)


def flat(hexcol, name=None, scale=3.0, depth=0.08, bands=False):
    """A plain painted surface. `bands` lays the brushwork in level layers, as rammed earth is."""
    name = name or 'flat' + hexcol.lstrip('#') + ('b' if bands else '')
    m = kit.painted(name, hexcol, scale=scale, depth=depth)
    if bands:
        for n in m.node_tree.nodes:
            if n.type == 'MAPPING':
                n.inputs['Scale'].default_value = (0.25, 0.25, 7.0)
    return m


# -- pictures drawn in code --------------------------------------------------------------------------

def rgb(hexcol):
    h = hexcol.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


def shade(hexcol, f):
    c = np.clip(rgb(hexcol) * f, 0, 1)
    return '#' + ''.join(f'{int(round(v * 255)):02x}' for v in c)


class Canvas:
    """A small picture: rectangles and discs in sRGB, x and y from 0 to 1, y up."""

    def __init__(self, hexcol, w=256, h=256):
        self.w, self.h = w, h
        self.px = np.empty((h, w, 3), np.float32)
        self.px[:] = rgb(hexcol)

    def rect(self, x0, y0, x1, y1, hexcol):
        a, b = max(0, int(round(x0 * self.w))), min(self.w, int(round(x1 * self.w)))
        c, d = max(0, int(round(y0 * self.h))), min(self.h, int(round(y1 * self.h)))
        self.px[c:d, a:b] = rgb(hexcol)
        return self

    def frame(self, x0, y0, x1, y1, t, hexcol):
        """The outline of a rectangle, `t` thick (as a share of the picture's width)."""
        ty = t * self.w / self.h
        self.rect(x0, y0, x1, y0 + ty, hexcol).rect(x0, y1 - ty, x1, y1, hexcol)
        return self.rect(x0, y0, x0 + t, y1, hexcol).rect(x1 - t, y0, x1, y1, hexcol)

    def disc(self, cx, cy, r, hexcol, ring=0.0):
        y, x = np.mgrid[0:self.h, 0:self.w]
        d = np.hypot((x + 0.5) - cx * self.w, (y + 0.5) - cy * self.h) / self.w
        hit = (d <= r) & (d >= r - ring) if ring else d <= r
        self.px[hit] = rgb(hexcol)
        return self

    def grain(self, amount=0.07, across=True, seed=3):
        """Streaks along the planks: up the picture, or across it."""
        rng = np.random.default_rng(seed)
        n = self.w if across else self.h
        line = 1 + amount * (rng.random(n).astype(np.float32) * 2 - 1)
        line = np.convolve(line, np.ones(3) / 3, mode='same')
        self.px *= line[None, :, None] if across else line[:, None, None]
        return self


def lattice(cols=2, rows=3, wood=WOOD, paper=PAPER, size=256):
    """A window of paper behind a wooden lattice, in a frame."""
    c = Canvas(wood, size, size)
    c.rect(0.07, 0.07, 0.93, 0.93, paper)
    bar = 0.03
    for i in range(1, cols):
        x = 0.07 + 0.86 * i / cols
        c.rect(x - bar / 2, 0.07, x + bar / 2, 0.93, wood)
    for j in range(1, rows):
        y = 0.07 + 0.86 * j / rows
        c.rect(0.07, y - bar / 2, 0.93, y + bar / 2, wood)
    # A smaller square set in each pane, the way a lattice is pieced.
    for i in range(cols):
        for j in range(rows):
            x0, x1 = 0.07 + 0.86 * i / cols, 0.07 + 0.86 * (i + 1) / cols
            y0, y1 = 0.07 + 0.86 * j / rows, 0.07 + 0.86 * (j + 1) / rows
            dx, dy = (x1 - x0) * 0.26, (y1 - y0) * 0.26
            c.frame(x0 + dx, y0 + dy, x1 - dx, y1 - dy, bar * 0.8, wood)
    return c.px


def bars(n=6, wood=WOOD_DARK, behind='#2b2622', size=128):
    """A small vent or window of upright bars, dark behind."""
    c = Canvas(wood, size, size)
    c.rect(0.1, 0.12, 0.9, 0.88, behind)
    for i in range(n):
        x = 0.1 + 0.8 * (i + 0.5) / n
        c.rect(x - 0.035, 0.12, x + 0.035, 0.88, wood)
    return c.px


def door(wood=WOOD, leaves=2, planks=4, studs=False, ring=True, w=256, h=384):
    """A plank door: one or two leaves, rails across, ring pulls, brass studs if it is a temple's."""
    dark = shade(wood, 0.62)
    c = Canvas(wood, w, h)
    c.grain(0.08)
    for i in range(1, leaves * planks):
        x = i / (leaves * planks)
        c.rect(x - 0.006, 0, x + 0.006, 1, dark)
    for y in (0.2, 0.62):
        c.rect(0, y - 0.022, 1, y + 0.022, shade(wood, 0.8))
    c.frame(0, 0, 1, 1, 0.035, dark)
    if leaves == 2:
        c.rect(0.488, 0, 0.512, 1, dark)
    if studs:
        for i in range(8):
            for j in range(6):
                c.disc((i + 0.5) / 8, 0.12 + 0.76 * (j + 0.5) / 6, 0.016, BRASS)
    if ring:
        for x in ((0.4, 0.6) if leaves == 2 else (0.82,)):
            c.disc(x, 0.46, 0.05, '#2b2826', ring=0.018)
            c.disc(x, 0.5, 0.022, '#2b2826')
    return c.px


def planks(wood=WOOD, n=8, upright=True, size=256):
    """Plank walling, the boards upright or lying."""
    c = Canvas(wood, size, size)
    c.grain(0.1, across=upright)
    dark = shade(wood, 0.6)
    for i in range(n + 1):
        p = i / n
        if upright:
            c.rect(p - 0.008, 0, p + 0.008, 1, dark)
        else:
            c.rect(0, p - 0.008, 1, p + 0.008, dark)
    return c.px


def drawers(cols=10, rows=5, wood=WOOD, size=256):
    """An apothecary's wall of small drawers, each with its knob."""
    c = Canvas(shade(wood, 0.55), size * 2, size)
    for i in range(cols):
        for j in range(rows):
            x0, x1 = (i + 0.07) / cols, (i + 0.93) / cols
            y0, y1 = (j + 0.09) / rows, (j + 0.91) / rows
            c.rect(x0, y0, x1, y1, wood if (i + j) % 2 else shade(wood, 0.92))
            c.disc((x0 + x1) / 2, (y0 + y1) / 2, 0.009, BRASS)
    return c.px


def weave(hexcol='#c9a55c', n=8, size=256):
    """Split bamboo or reed woven over and under."""
    c = Canvas(hexcol, size, size)
    light, dark = shade(hexcol, 1.1), shade(hexcol, 0.78)
    for i in range(n):
        for j in range(n):
            x0, y0 = i / n, j / n
            c.rect(x0, y0, x0 + 1 / n, y0 + 1 / n, light if (i + j) % 2 else hexcol)
            if (i + j) % 2:
                c.rect(x0, y0, x0 + 0.012, y0 + 1 / n, dark)
            else:
                c.rect(x0, y0, x0 + 1 / n, y0 + 0.012, dark)
    return c.px


def board(wood=WOOD_DARK, size=256):
    """A blank signboard in its frame: the game hangs the name on it."""
    c = Canvas(shade(wood, 1.15), size * 2, size)
    c.grain(0.07, across=False)
    c.frame(0, 0, 1, 1, 0.03, shade(wood, 0.7))
    return c.px


def logs(hexcol='#b88a55', cols=7, rows=4, size=256):
    """The sawn ends of a stack of firewood."""
    c = Canvas(shade(hexcol, 0.4), size * 2, size)
    for j in range(rows):
        for i in range(cols):
            x = (i + 0.5 + (0.5 if j % 2 else 0)) / (cols + 0.5)
            y = (j + 0.5) / rows
            c.disc(x, y, 0.47 / (cols + 0.5), shade(hexcol, 0.75))
            c.disc(x, y, 0.4 / (cols + 0.5), hexcol)
            c.disc(x, y, 0.2 / (cols + 0.5), shade(hexcol, 0.86), ring=0.008)
    return c.px


def carved(hexcol=STONE, size=256):
    """A stone panel with a cut border, left blank for words."""
    c = Canvas(hexcol, size * 2, size)
    c.frame(0.04, 0.08, 0.96, 0.92, 0.012, shade(hexcol, 0.7))
    c.frame(0.052, 0.104, 0.972, 0.944, 0.008, shade(hexcol, 1.12))
    return c.px


def net(hexcol='#8a7a58', n=14, size=256):
    """A fishing net hung to dry: a mesh of cord, dark between."""
    c = Canvas(shade(hexcol, 0.62), size, size)
    y, x = np.mgrid[0:size, 0:size]
    for d in (x + y, x - y):
        line = (d % (size // n)) < 3
        c.px[line] = rgb(hexcol)
    return c.px


# -- roofs -------------------------------------------------------------------------------------------

SIDES = {'F': 0, 'R': 1, 'B': 2, 'L': 3}


def roof(m, half, top, z_eave, z_top, mats, sides='FBLR', at=(0, 0), turn=0, lift=0.25, curve=1.4, cover='tile',
         row_gap=0.36, tile_r=0.09, tile_len=0.5, ridge_r=0.1, thick=0.06, courses=5, step=0.07, horns=True, lapped=True, horn=1.0,
         ornate=False):
    """A roof of up to four slopes, sweeping up at the corners.

    `half` is half its width and half its depth at the eaves, `top` the same where the slopes end at
    the top: (0.2, 0.2) is a pavilion's point, (4, 0) a ridge 8 m long with gable ends when only the
    front and back ('FB') are asked for, and 'F' alone is a lean-to against a wall, `at` the wall.
    `cover` is 'tile' (rows of round tiles with moulded ends) or 'courses' (thatch, palm or planks
    laid in `courses` lapping layers). `mats` comes from tile_mats or plain_mats. `lapped` steps each
    round tile over the next; a big roof seen from far off can do without, at half the triangles.
    `horn` scales the upturned ends of the ridges, for a roof much smaller than a building's.
    `ornate` gives a plain-sloped roof (cover 'courses', for a tile texture) a tiled roof's ridges: the tiled
    corner ridges curling up past the eave and the upturned horns at the ridge ends.
    Returns the height of the roof's underside at a distance out from the middle, for the walls."""
    Rx, Ry = half
    tx, ty = top
    base = Matrix.Translation((at[0], at[1], 0)) @ rot_z(turn)
    tiled = cover == 'tile'

    def z_at(t):
        return z_eave + (z_top - z_eave) * max(0.0, 1 - t) ** curve

    for s in sides:
        k = SIDES[s]
        M = base @ rot_z(90 * k)
        a0, a1 = (tx, Rx) if k % 2 == 0 else (ty, Ry)
        o0, o1 = (ty, Ry) if k % 2 == 0 else (tx, Rx)
        slope = math.hypot(o1 - o0, z_top - z_eave)

        def w_at(t, a0=a0, a1=a1):
            return a0 + (a1 - a0) * min(t, 1.0)

        def surf(u, t, dz=0.0, o0=o0, o1=o1, w_at=w_at):
            w = max(w_at(t), 1e-6)
            return Vector((u, -(o0 + (o1 - o0) * t), z_at(t) + lift * (abs(u) / w) ** 3 * min(t, 1.0) ** 2 + dz))

        # The rows of the top sheet: smooth under tiles, stepped where the cover is laid in courses.
        if tiled:
            rows = [(i / 8, 0.0, i / 8 * slope) for i in range(9)]
        else:
            rows = []
            for c in range(courses):
                rows.append((c / courses, 0.0, c / courses * slope + c * step))
                rows.append(((c + 1) / courses, step, (c + 1) / courses * slope + c * step))
        ns = min(16, max(6, int(2 * a1 / 0.6)))

        def sheet(rows, mat, hint):
            grid = [(-w_at(t) + 2 * w_at(t) * j / ns, t, dz, v) for t, dz, v in rows for j in range(ns + 1)]
            verts = [surf(u, t, dz) for u, t, dz, _ in grid]
            n = len(rows)
            faces = [(i * (ns + 1) + j, i * (ns + 1) + j + 1, (i + 1) * (ns + 1) + j + 1, (i + 1) * (ns + 1) + j) for i in range(n - 1) for j in range(ns)]
            m.add(verts, faces, mat, smooth=tiled, hint=hint, M=M, uv=[(u, v) for u, _, _, v in grid])

        # A slope that runs down along X (a side slope, or a front one on a roof turned a quarter).
        along_x = (k + round(turn / 90)) % 2 == 1
        sheet(rows, mats.get('pan_x', mats['pan']) if along_x else mats['pan'], (0, -0.3, 1))
        sheet([(i / 6, -thick, i / 6 * slope) for i in range(7)], mats['under'], (0, 0.3, -1))
        # The eave board, from the top of the cover to under the boards.
        lip = rows[-1][1]
        drop = thick + 0.05
        edge = [surf(-a1 + 2 * a1 * j / ns, 1.0, dz) for dz in (lip, -drop) for j in range(ns + 1)]
        edge_uv = [(-a1 + 2 * a1 * j / ns, dz) for dz in (lip, -drop) for j in range(ns + 1)]
        m.add(edge, [(j, j + 1, ns + 2 + j, ns + 1 + j) for j in range(ns)], mats['fascia'], smooth=False, hint=(0, -1, 0), M=M, uv=edge_uv)
        # A gable end: where the slope stops at a wall and no slope meets it, a barge board closes it.
        for sign, other in ((1, (k + 1) % 4), (-1, (k + 3) % 4)):
            if any(SIDES[q] == other for q in sides) or abs(a0 - a1) > 1e-6:
                continue
            ts = [i / 8 for i in range(9)]
            strip = [surf(sign * a1, t, dz) for dz in (lip + 0.02, -drop - 0.12) for t in ts]
            strip_uv = [(t * slope, dz) for dz in (0.0, -0.3) for t in ts]
            m.add(strip, [(i, i + 1, 10 + i, 9 + i) for i in range(8)], mats['fascia'], smooth=False, hint=(sign, 0, 0), M=M, uv=strip_uv)

        if tiled:
            # The rows of round tiles, each tile lapping the one below it, a moulded disc on its end.
            reach = a1 - tile_r - 0.02
            n = max(1, round(2 * reach / row_gap))
            for i in range(n + 1):
                u = -reach + 2 * reach * i / n
                t0 = 0.0 if abs(u) <= a0 else (abs(u) - a0) / (a1 - a0)
                if t0 > 0.93:
                    continue
                t1 = 1.015
                segs = max(1, round((surf(u, t0) - surf(u, 1.0)).length / tile_len))
                stations = []
                for q in range(segs):
                    ta, tb = t0 + (t1 - t0) * q / segs, t0 + (t1 - t0) * (q + 1) / segs
                    if lapped or q == 0:
                        stations.append((M @ surf(u, ta, -0.012), tile_r * (0.8 if lapped else 0.95)))
                    stations.append((M @ surf(u, tb, -0.012), tile_r))
                m.tube(stations, mats['tile'], n=3, half=True)
                c = surf(u, t1, 0.012)
                rr = tile_r * 1.22
                turn_ = [2 * math.pi * q / 8 for q in range(8)]
                disc = [c + Vector((0, -0.02, 0))] + [c + Vector((rr * math.cos(a), 0, rr * math.sin(a))) for a in turn_]
                pic = [(0.5, 0.5)] + [(0.5 + 0.5 * math.cos(a), 0.5 + 0.5 * math.sin(a)) for a in turn_]
                m.add(disc, [(0, 1 + q, 1 + (q + 1) % 8) for q in range(8)], mats['cap'], smooth=False, hint=(0, -1, 0), M=M,
                      detail=pic, uv=[(5 * rr * a, 5 * rr * b) for a, b in pic])

        # The ridge down a corner where two slopes meet, curling up past the eave.
        nxt = (k + 1) % 4
        if any(SIDES[q] == nxt for q in sides) and (a1 - a0) > 0.05:
            def hip(t, o0=o0, o1=o1, w_at=w_at):
                return M @ Vector((w_at(t), -(o0 + (o1 - o0) * t), z_at(t) + lift * min(t, 1.0) ** 2 + 0.035))

            segs = max(3, round((hip(0) - hip(1)).length / 0.45))
            stations = []
            if tiled or ornate:
                for q in range(segs):
                    ta, tb = 0.02 + 0.98 * q / segs, 0.02 + 0.98 * (q + 1) / segs
                    stations.append((hip(ta), ridge_r * 0.84))
                    stations.append((hip(tb), ridge_r))
                corner = hip(1.0)
                out = (M.to_3x3() @ Vector((1, -1, 0))).normalized()
                for q, rad in ((0.35, 0.9), (0.7, 0.72), (1.0, 0.5)):
                    stations.append((corner + out * (0.34 * q * horn) + UP * (0.3 * q * q * horn), ridge_r * rad))
            else:
                # Thatch folds over a corner in one soft roll, with no horn.
                stations = [(hip(q / segs) + UP * step, ridge_r * 1.5) for q in range(segs + 1)]
            m.tube(stations, mats['ridge'], n=6, cap_start=True, cap_end=True)

    # The ridge along the top: between two slopes, or capping a lean-to where it meets its wall.
    two = ('F' in sides and 'B' in sides, 'L' in sides and 'R' in sides)
    if tiled or cover == 'courses':
        rad = ridge_r * (1.35 if (tiled or ornate) else 1.6)
        if two[0] and tx > 0.3 and ty < 0.3:
            _ridge(m, base, tx, z_top + 0.05, rad, mats['ridge'], horns and (tiled or ornate), horn)
        elif two[1] and ty > 0.3 and tx < 0.3:
            _ridge(m, base @ rot_z(90), ty, z_top + 0.05, rad, mats['ridge'], horns and (tiled or ornate), horn)
        elif sides in ('F', 'B', 'L', 'R') and tiled:
            k = SIDES[sides]
            a = tx if k % 2 == 0 else ty
            o = ty if k % 2 == 0 else tx
            _ridge(m, base @ rot_z(90 * k) @ Matrix.Translation((0, -o, 0)), a, z_top + 0.04, ridge_r, mats['ridge'], False)

    def under(r, across='y'):
        """The underside's height `r` out from the middle, measured front to back ('y') or side to side."""
        o0, o1 = (ty, Ry) if across == 'y' else (tx, Rx)
        t = 0.0 if abs(r) <= o0 else (abs(r) - o0) / (o1 - o0)
        return z_at(t) - thick

    return under


def _ridge(m, M, half, z, rad, mat, horns, horn=1.0):
    """A ridge along local X from -half to half, an upturned horn at each end."""
    stations = []
    if horns:
        for q, r in ((1.0, 0.45), (0.6, 0.75), (0.25, 0.95)):
            stations.append((M @ Vector((-half - 0.3 * q * horn, 0, z + 0.34 * q * q * horn)), rad * r))
    n = max(2, round(2 * half / 0.6))
    for i in range(n + 1):
        stations.append((M @ Vector((-half + 2 * half * i / n, 0, z)), rad))
    if horns:
        for q, r in ((0.25, 0.95), (0.6, 0.75), (1.0, 0.45)):
            stations.append((M @ Vector((half + 0.3 * q * horn, 0, z + 0.34 * q * q * horn)), rad * r))
    m.tube(stations, mat, n=6, cap_start=True, cap_end=True, side_ref=(0, 0, 1))


# -- walls and openings ------------------------------------------------------------------------------

def shell(m, x0, x1, y0, y1, z0, z1, wall, wood, open_sides='', post=0.13, round_posts=True, beam=0.22, thick=0.12,
          rail=None, sill=True, posts_x=(), posts_y=(), doorway=None):
    """Walls in a timber frame: a post at each corner (and at `posts_x` along the front and back,
    `posts_y` along the sides), a beam round the top, a sill round the foot and a rail at `rail`.
    `open_sides` ('F', 'B', 'L', 'R') leaves a side with no wall, only its posts and beam.
    `wood` is a timber() set; `wall` a material, or None for a frame alone. `doorway` (middle, width, height)
    leaves a real opening in the front wall."""
    inset = post * 0.4
    if wall:
        if 'F' not in open_sides and doorway:
            dx, dw, dh = doorway
            m.box((x0, y0 + inset, z0), (dx - dw / 2, y0 + inset + thick, z1), wall, skip=('bottom',))
            m.box((dx + dw / 2, y0 + inset, z0), (x1, y0 + inset + thick, z1), wall, skip=('bottom',))
            m.box((dx - dw / 2, y0 + inset, z0 + dh), (dx + dw / 2, y0 + inset + thick, z1), wall)
        elif 'F' not in open_sides:
            m.box((x0, y0 + inset, z0), (x1, y0 + inset + thick, z1), wall, skip=('bottom',))
        if 'B' not in open_sides:
            m.box((x0, y1 - inset - thick, z0), (x1, y1 - inset, z1), wall, skip=('bottom',))
        if 'L' not in open_sides:
            m.box((x0 + inset, y0, z0), (x0 + inset + thick, y1, z1), wall, skip=('bottom',))
        if 'R' not in open_sides:
            m.box((x1 - inset - thick, y0, z0), (x1 - inset, y1, z1), wall, skip=('bottom',))
    spots = {(x, y) for x in (x0, x1) for y in (y0, y1)}
    spots |= {(x, y) for x in posts_x for y in (y0, y1)} | {(x, y) for y in posts_y for x in (x0, x1)}
    for x, y in spots:
        if round_posts:
            m.lathe([(0, z0), (post, z0), (post, z1 - 0.01), (0, z1 - 0.01)], wood['Z'], n=10, sharp_rings=True, M=Matrix.Translation((x, y, 0)))
        else:
            m.box((x - post, y - post, z0), (x + post, y + post, z1 - 0.01), wood['Z'], skip=('bottom',))
    b = post * 0.75
    for y, side in ((y0, 'F'), (y1, 'B')):
        m.box((x0 - 0.12, y - b, z1 - beam), (x1 + 0.12, y + b, z1), wood['X'])
        if side not in open_sides:
            gaps = ((x0, doorway[0] - doorway[1] / 2), (doorway[0] + doorway[1] / 2, x1)) if doorway and side == 'F' else ((x0, x1),)
            if sill:
                for a, c in gaps:
                    m.box((a, y - b * 0.8, z0), (c, y + b * 0.8, z0 + 0.14), wood['X'], skip=('bottom',))
            if rail:
                for a, c in gaps:
                    m.box((a, y - b * 0.7, rail - 0.07), (c, y + b * 0.7, rail + 0.07), wood['X'])
    for x, side in ((x0, 'L'), (x1, 'R')):
        m.box((x - b, y0 - 0.12, z1 - beam - 0.015), (x + b, y1 + 0.12, z1 - 0.015), wood['Y'])
        if side not in open_sides:
            if sill:
                m.box((x - b * 0.8, y0, z0), (x + b * 0.8, y1, z0 + 0.13), wood['Y'], skip=('bottom',))
            if rail:
                m.box((x - b * 0.7, y0, rail - 0.075), (x + b * 0.7, y1, rail + 0.065), wood['Y'])


def gable(m, x, half, z0, under, mat, wood=None, thick=0.12, face=1, M=None):
    """The wall under a gable end, at `x`, following the roof's underside (`under`, from roof()).
    `face` is the side its outside looks to (+1 or -1 along X). With `wood`, a king post and a tie.
    `M` moves or turns it with its roof (a roof turned 90 has its gables front and back)."""
    ys = [-half + 2 * half * i / 10 for i in range(11)]
    top = [(y, under(y) - 0.02) for y in ys]
    outline = [(-half, z0), (half, z0)] + top[::-1]
    n = len(outline)
    verts = [(x - thick / 2, y, z) for y, z in outline] + [(x + thick / 2, y, z) for y, z in outline]
    faces = [tuple(range(n)), tuple(range(n, 2 * n))]
    fu = [[(y, z) for y, z in outline], [(y + 4 * half, z) for y, z in outline]]
    run = 0.0
    for i in range(n):
        j = (i + 1) % n
        seg = math.hypot(outline[j][0] - outline[i][0], outline[j][1] - outline[i][1])
        faces.append((i, j, n + j, n + i))
        fu.append([(run, -1), (run + seg, -1), (run + seg, -1 - thick), (run, -1 - thick)])
        run += seg
    m.add(verts, faces, mat, smooth=False, face_uv=fu, M=M)
    if wood:
        peak = under(0) - 0.05
        xo = x + face * (thick / 2 + 0.02)
        lo, hi = sorted((xo, xo - face * 0.07))
        m.box((lo, -0.08, z0), (hi, 0.08, peak), wood['Z'], M=M)
        m.box((lo - 0.001, -half, z0 - 0.02), (hi + 0.001, half, z0 + 0.16), wood['Y'], M=M)


def eave_for(z_wall, wall_r, reach, rise, top=0.0, curve=1.4, thick=0.06):
    """The eave height that sets a roof's underside down on a wall top: the wall `wall_r` out from
    the middle, the eave `reach` out, the roof rising `rise` from eave to top (the top `top` out)."""
    t = 0.0 if wall_r <= top else (wall_r - top) / (reach - top)
    return z_wall + thick - rise * (1 - t) ** curve


def panel(m, mat, centre, w, h, face=0, depth=0.04, sharp=1.5, back=False):
    """A drawn picture (a `decal`) set on a wall: a window, a door, a board. `face` is the way it
    looks, in degrees: 0 the front, 90 the right, 180 the back, -90 the left. `centre` is the
    middle of its back, on the wall. It is drawn `sharp` times its size on the painted picture.
    `back` shows the picture on its other side too, for a door standing open."""
    M = Matrix.Translation(centre) @ rot_z(face)
    a, b = w / 2, h / 2
    front = [(-a, -depth, -b), (a, -depth, -b), (a, -depth, b), (-a, -depth, b)]
    m.add(front, [(0, 1, 2, 3)], mat, smooth=False, hint=(0, -1, 0), M=M,
          detail=[(0, 0), (1, 0), (1, 1), (0, 1)], uv=[(0, 0), (w * sharp, 0), (w * sharp, h * sharp), (0, h * sharp)])
    if back:
        m.add([(x, 0, z) for x, _, z in front], [(0, 1, 2, 3)], mat, smooth=False, hint=(0, 1, 0), M=M,
              detail=[(0, 0), (1, 0), (1, 1), (0, 1)], uv=[(0, 0), (w, 0), (w, h), (0, h)])
    rim = front + [(x, 0, z) for x, _, z in front]
    edge = [(0.03, 0.03)] * 8
    fu = []
    for i in range(4):
        side = w if i % 2 == 0 else h
        fu.append([(0, 0), (side, 0), (side, depth), (0, depth)])
    m.add(rim, [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], mat, smooth=False, M=M, detail=edge, face_uv=fu,
          hint=lambda c, o=M.translation: c - o)


def steps(m, cx, y_front, width, n, z_top, mat, run=0.3, face=0, cheeks=None):
    """Steps down from a platform's front edge to the ground. `cheeks` adds a stone block each side."""
    M = Matrix.Translation((cx, y_front, 0)) @ rot_z(face)
    rise = z_top / (n + 1)
    for i in range(n):
        m.box((-width / 2, -(i + 1) * run, 0), (width / 2, -i * run + 0.01, z_top - (i + 1) * rise), mat, M=M, skip=('bottom',))
    if cheeks:
        for s in (-1, 1):
            x = s * (width / 2 + 0.16)
            m.box((x - 0.17, -n * run - 0.05, 0), (x + 0.17, 0.01, z_top * 0.62), cheeks, M=M, skip=('bottom',))


def railing(m, p0, p1, z, wood, height=0.75, posts=None, post=0.07):
    """A rail between two points at floor height `z`: posts, a top and a middle rail, thin balusters."""
    p0, p1 = Vector((p0[0], p0[1], z)), Vector((p1[0], p1[1], z))
    run = (p1 - p0)
    n = posts or max(1, round(run.length / 1.4))
    axis = 'X' if abs(run.x) >= abs(run.y) else 'Y'
    for i in range(n + 1):
        p = p0 + run * i / n
        m.box((p.x - post, p.y - post, z), (p.x + post, p.y + post, z + height + 0.08), wood['Z'], skip=('bottom',))
    for h, t in ((height, 0.045), (height * 0.45, 0.035)):
        m.strut(p0 + UP * h, p1 + UP * h, t * 2, t * 2, wood[axis])
    k = max(2, round(run.length / 0.28))
    for i in range(1, k):
        p = p0 + run * i / k
        m.box((p.x - 0.02, p.y - 0.02, z + height * 0.45), (p.x + 0.02, p.y + 0.02, z + height), wood['Z'], skip=('bottom', 'top'))


def brackets(m, x, y, z, wood, towards, n=3, reach=0.6):
    """Stepped brackets under a beam beside a post, reaching along each direction in `towards`
    (pairs like (1, 0) or (0, -1))."""
    for dx, dy in towards:
        for i in range(n):
            length = reach * (1 - i / (n + 0.6))
            top = z - 0.1 * i
            if dx:
                m.box((min(x, x + dx * length), y - 0.055, top - 0.11), (max(x, x + dx * length), y + 0.055, top), wood['X'])
            else:
                m.box((x - 0.055, min(y, y + dy * length), top - 0.12), (x + 0.055, max(y, y + dy * length), top - 0.01), wood['Y'])


def foot(m, x, y, z0, mat, size=0.2, height=0.2):
    """The stone a post stands on."""
    m.taper((x, y), z0, z0 + height, (size * 2.3, size * 2.3), (size * 1.8, size * 1.8), mat, skip=('bottom',))


# -- things that stand about -------------------------------------------------------------------------

def jar(m, at, scale=1.0, body='#5a2f24', lid='#a83a2a'):
    """A sealed earthenware jar, cloth tied over its mouth."""
    M = Matrix.Translation(at) @ Matrix.Scale(scale, 4)
    clay = kit.painted('jar' + body.lstrip('#'), body, scale=6, depth=0.14, rough=0.5)
    cloth = kit.painted('jarLid' + lid.lstrip('#'), lid, scale=8, depth=0.1)
    m.lathe([(0, 0), (0.2, 0), (0.3, 0.14), (0.34, 0.32), (0.3, 0.5), (0.2, 0.6), (0, 0.6)], clay, n=10, M=M, sharp_rings=(1,))
    m.lathe([(0.2, 0.56), (0.24, 0.57), (0.23, 0.66), (0.1, 0.7), (0, 0.7)], cloth, n=10, M=M, hint=lambda c, o=M.translation: Vector((c.x - o.x, c.y - o.y, 0.6)))


def lantern(m, at, r=0.26, paper='#efe2c0', wood=WOOD_DARK):
    """A round paper lantern hung by its top, `at` the point it hangs from."""
    M = Matrix.Translation(at)
    glow = kit.painted('lanternPaper' + paper.lstrip('#'), paper, scale=7, depth=0.05)
    dark = kit.painted('lanternCap' + wood.lstrip('#'), wood, scale=5, depth=0.1)
    m.lathe([(0, -0.02), (0.02, -0.02), (0.02, -0.2), (0, -0.2)], dark, n=5, M=M)
    m.lathe([(0, -0.2), (r * 0.45, -0.2), (r * 0.45, -0.26), (0, -0.26)], dark, n=8, M=M, sharp_rings=True)
    body = [(r * 0.45, -0.26), (r * 0.85, -0.26 - r * 0.35), (r, -0.26 - r * 0.9), (r * 0.85, -0.26 - r * 1.45), (r * 0.45, -0.26 - r * 1.8)]
    m.lathe(body, glow, n=10, M=M, hint=lambda c, o=M.translation: Vector((c.x - o.x, c.y - o.y, 0)))
    zb = -0.26 - r * 1.8
    m.lathe([(0, zb + 0.005), (r * 0.45, zb + 0.005), (r * 0.45, zb - 0.06), (0, zb - 0.06)], dark, n=8, M=M, sharp_rings=True)


def basket(m, at, r=0.3, h=0.4, hexcol='#b88f4f'):
    """An open wicker basket."""
    M = Matrix.Translation(at)
    wick = kit.painted('wicker' + hexcol.lstrip('#'), hexcol, scale=22, depth=0.2)
    m.lathe([(0, 0), (r * 0.72, 0), (r, h), (r * 0.9, h), (r * 0.66, 0.05), (0, 0.05)], wick, n=10, M=M, sharp_rings=(1, 2, 3))


def ladder(m, foot_pt, top_pt, width, wood, rungs=6, rail=0.09):
    """A ladder or open stair from the ground up to a floor."""
    a, b = Vector(foot_pt), Vector(top_pt)
    run = b - a
    side = Vector((run.y, -run.x, 0)).normalized() * (width / 2)
    for s in (-1, 1):
        m.strut(a + side * s, b + side * s, rail, rail * 1.4, wood['Z'])
    for i in range(1, rungs + 1):
        p = a + run * (i / (rungs + 1))
        m.strut(p - side * 1.04, p + side * 1.04, 0.2, 0.05, wood['X'])


# -- props: the parts small things are made of ---------------------------------------------------------

def ball(m, centre, r, mat, n=10, squash=(1, 1, 1), M=None, rings=6):
    """A ball, or a squashed one (`squash` scales it along X, Y and Z)."""
    prof = [(r * math.sin(math.pi * i / rings), -r * math.cos(math.pi * i / rings)) for i in range(rings + 1)]
    prof[0], prof[-1] = (0, -r), (0, r)
    at = Matrix.Translation(centre) @ Matrix.Diagonal((squash[0], squash[1], squash[2], 1))
    return m.lathe(prof, mat, n=n, M=(M @ at) if M else at)


def barrel(m, wood, iron, r=0.38, h=0.95, M=None):
    """A stave barrel standing on its end at the origin of `M`: twelve flat staves, four iron bands."""
    prof = [(0, 0), (r * 0.8, 0), (r * 0.94, h * 0.22), (r, h * 0.5), (r * 0.94, h * 0.78), (r * 0.8, h), (r * 0.7, h), (r * 0.7, h - 0.05), (0, h - 0.05)]
    m.lathe(prof, wood, n=12, smooth=False, M=M)
    for z, rr in ((h * 0.1, r * 0.88), (h * 0.32, r * 0.985), (h * 0.68, r * 0.985), (h * 0.9, r * 0.88)):
        m.lathe([(rr - 0.01, z - 0.035), (rr + 0.02, z - 0.035), (rr + 0.02, z + 0.035), (rr - 0.01, z + 0.035)], iron, n=12, smooth=False, loop=True, M=M)


def sack(m, cloth, w=0.6, h=0.75, M=None, rope=None):
    """A tied grain sack standing at the origin of `M`; tilt and squash it with `M`."""
    a = w / 2
    prof = [(0, 0), (a * 0.94, 0.03 * h), (a * 1.08, 0.34 * h), (a, 0.62 * h), (a * 0.72, 0.8 * h), (a * 0.3, 0.87 * h), (a * 0.4, 0.94 * h), (a * 0.34, 0.99 * h), (0, 0.97 * h)]
    m.lathe(prof, cloth, n=10, M=M)
    if rope:
        m.lathe([(a * 0.28, 0.845 * h), (a * 0.36, 0.845 * h), (a * 0.36, 0.895 * h), (a * 0.28, 0.895 * h)], rope, n=10, loop=True, M=M)


def crate(m, lo, hi, boards, frame, M=None):
    """A slatted crate: plank sides, a post at each corner, a frame round the top."""
    x0, y0, z0 = lo
    x1, y1, z1 = hi
    m.box(lo, hi, boards, M=M, skip=('bottom',))
    t = 0.045
    for x in (x0, x1):
        for y in (y0, y1):
            m.box((x - t, y - t, z0), (x + t, y + t, z1 + 0.005), frame, M=M, skip=('bottom',))
    for y in (y0, y1):
        m.box((x0, y - t * 0.9, z1 - 0.08), (x1, y + t * 0.9, z1 + 0.01), frame, M=M)
    for x in (x0, x1):
        m.box((x - t * 0.9, y0, z1 - 0.085), (x + t * 0.9, y1, z1 + 0.008), frame, M=M)


def wheel(m, M, r, wood, spokes=12, t=0.12, rim=0.11, hub=0.15, tyre=None):
    """A spoked wheel in the XY plane of `M`, its axle along Z."""
    m.lathe([(r - rim, -t / 2), (r, -t / 2), (r, t / 2), (r - rim, t / 2)], tyre or wood, n=16, sharp_rings=True, loop=True, M=M)
    m.lathe([(0, -t * 0.9), (hub, -t * 0.9), (hub, t * 0.9), (0, t * 0.9)], wood, n=8, sharp_rings=True, M=M)
    for k in range(spokes):
        m.box((hub * 0.8, -0.03, -t * 0.3), (r - rim * 0.8, 0.03, t * 0.3), wood, M=M @ rot_z(360 * k / spokes))


def pole(m, p0, p1, r, mat, n=6):
    """A round pole from one point to another."""
    ref = (1, 0, 0) if abs(Vector(p1).z - Vector(p0).z) > (Vector(p1) - Vector(p0)).length * 0.9 else (0, 0, 1)
    m.tube([(p0, r), (p1, r)], mat, n=n, cap_start=True, cap_end=True, side_ref=ref)
