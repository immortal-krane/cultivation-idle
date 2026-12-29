"""How old and how used houses look (prep/KIT-D2.md, the tenth part). A set of its own (--set lived), so no sheet and no model that stands changes.

  worn<House>    same place and same turn as that house, shut or open: moss on its roof, a place where the tiles are gone, a mended one, damp at the
                 wall's foot, plaster come off, a window boarded up, weeds. For one house in three, never for two side by side.
  crest<House>   the same for a rich house or a hall: a beast at each end of the ridge, small ones down the corner ridges, a painted beam under the eaves.
  cloth<Shop>    the same for a plain shop: a cloth along the edge of its lean-to.
  door<Trade>    what a trade leaves by its door: stands on the ground beside it, its back (+y) to the wall.
  boulderMoss*   a boulder with moss on its shaded side.

A dress is measured on the real recipe of its house (`Standing`), so it fits as long as the recipe stays what it is.
"""
import math
import random

import numpy as np
from mathutils import Matrix, Vector

import country as C
import kit
import kits
import landmarks as L
import parts as P
from wayside import T, UP, iron, leafy, lump, turn


def paint(tag, hexcol, bands=False):
    return P.flat(hexcol, name='lv' + tag + hexcol.lstrip('#'), bands=bands)


def worn(hexcol):
    """The plaster's own texture in another tint, as weathered.py has it."""
    return P.flat(hexcol, name='wornWall' + hexcol.lstrip('#'))


MOSS, MOSS_LIT, STAIN, EARTH, GONE = '#5f6b3a', '#74804a', '#8f8a76', '#b39268', '#2e2a27'

# -- the house as it stands ----------------------------------------------------------------------------------------------------------------

# kind, w, d, storeys, wealth, roof: the rows of build.py (VARIANTS). The paper check holds them against kit.json.
TOWN = {'resPoorA': ('res', 7.0, 5.0, 1, 0, None), 'resPoorB': ('res', 8.5, 5.5, 1, 0, 'gable'), 'resPoorC': ('res', 6.0, 4.6, 1, 0, None), 'resPoorD': ('res', 4.4, 4.0, 1, 0, None),
        'resCommonA': ('res', 10.0, 6.0, 1, 1, 'hip'), 'resCommonB': ('res', 9.0, 6.0, 2, 1, 'gable'), 'resCommonC': ('res', 12.0, 6.5, 1, 1, 'gable'), 'resCommonD': ('res', 7.0, 5.0, 1, 1, 'hip'),
        'resCommonE': ('res', 4.4, 4.3, 1, 1, 'gable'), 'resCommonF': ('res', 8.4, 9.0, 1, 1, 'hip'), 'resCommonG': ('res', 8.2, 9.0, 2, 1, 'gable'), 'resCommonH': ('res', 11.2, 4.6, 1, 1, 'gable'),
        'resCommonI': ('res', 6.5, 8.2, 1, 1, 'hip'), 'resRichA': ('res', 13.0, 7.5, 1, 2, 'hip'), 'resRichB': ('res', 12.0, 7.0, 2, 2, 'hip'), 'resRichC': ('res', 16.0, 8.0, 1, 2, 'hip'),
        'shopPoorA': ('shop', 5.0, 10.0, 1, 0, None), 'shopPoorB': ('shop', 5.5, 10.5, 2, 0, None), 'shopPoorC': ('shop', 5.0, 13.8, 1, 0, None), 'shopCommonA': ('shop', 6.0, 11.0, 1, 1, None),
        'shopCommonB': ('shop', 6.5, 12.0, 2, 1, None), 'shopCommonC': ('shop', 4.9, 14.0, 2, 1, None)}

MORE = {}  # what a house of TOWN has beside its row: its style, its porch (aged.py)


class Standing:
    """A house of the kits, built once on a model nobody keeps, and what a dress needs to know of it."""
    seen = {}

    def __init__(self, name):
        self.name, self.slopes, self.caps, self.windows, self.roofs, self.shells = name, [], [], [], [], []
        if name in TOWN:
            kind, w, d, storeys, wealth, roof = TOWN[name]
            more = dict(MORE.get(name, {}))
        else:
            kind, w, d, storeys, wealth, roof = 'land', *next((r[1], r[2]) for r in L.LANDMARKS if r[0] == name), 1, 2, None
            more = next(r[3] for r in L.LANDMARKS if r[0] == name)
        self.kind, self.w, self.d, self.wealth, self.roof = kind, w, d, wealth, roof
        spec = dict({'name': name, 'w': w, 'd': d, 'storeys': storeys, 'wealth': wealth, 'roof': roof, 'seed': sum(ord(c) * (i + 1) for i, c in enumerate(name))}, **more)
        add, window, roof_, shell = kit.Model.add, kits.window, P.roof, P.shell

        def listen(model, verts, faces, mat, *a, **k):
            M = k.get('M')
            if mat.name.startswith(('tile', 'kitThatch')) and not mat.name.startswith('tileCap'):
                at = [tuple((M @ Vector(v)) if M else Vector(v)) for v in verts]
                self.slopes += [(at[f[0]], at[f[i]], at[f[i + 1]]) for f in faces for i in range(1, len(f) - 1)]
            return add(model, verts, faces, mat, *a, **k)

        def window_(m, look, lod, centre, ww, wh, face=0):
            self.windows.append((*centre, ww, wh, face))
            return window(m, look, lod, centre, ww, wh, face=face)

        def roofed(m, half, top, z_eave, z_top, mats, *a, **k):
            self.roofs.append(dict(k, half=half, top=top, eave=z_eave, ridge=z_top, tile=mats['tile'].name[-6:]))
            return roof_(m, half, top, z_eave, z_top, mats, *a, **k)

        def walled(m, x0, x1, y0, y1, z0, z1, *a, **k):
            self.shells.append((x0, x1, y0, y1, z0, z1, k.get('open_sides', ''), k.get('post', 0.13), k.get('beam', 0.22)))
            return shell(m, x0, x1, y0, y1, z0, z1, *a, **k)
        kit.Model.add, kits.window, P.roof, P.shell = listen, window_, roofed, walled
        try:
            out = {'res': kits.residence, 'shop': kits.shop, 'land': L.landmark}[kind](spec, 0)
        finally:
            kit.Model.add, kits.window, P.roof, P.shell = add, window, roof_, shell
        self.sockets = out[1] if isinstance(out, tuple) else {}
        t = np.array([s for s in self.slopes if abs(Vector(s[1]).cross(Vector(s[2])).z - Vector(s[0]).cross(Vector(s[2])).z + Vector(s[0]).cross(Vector(s[1])).z) > 1e-6], float)
        self.tri = t[t[:, :, 2].min(1) > 0.5] if len(t) else t  # none over a flat roof

    @classmethod
    def of(cls, name):
        if name not in cls.seen:
            cls.seen[name] = cls(name)
        return cls.seen[name]

    def top(self, x, y):
        """How high the roof lies over a point of the ground plan; None beside it."""
        a, b, c = self.tri[:, 0], self.tri[:, 1], self.tri[:, 2]
        den = (b[:, 1] - c[:, 1]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 1] - c[:, 1])
        u = ((b[:, 1] - c[:, 1]) * (x - c[:, 0]) + (c[:, 0] - b[:, 0]) * (y - c[:, 1])) / den
        v = ((c[:, 1] - a[:, 1]) * (x - c[:, 0]) + (a[:, 0] - c[:, 0]) * (y - c[:, 1])) / den
        hit = (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6)
        return float((u * a[:, 2] + v * b[:, 2] + (1 - u - v) * c[:, 2])[hit].max()) if hit.any() else None

    def main(self):
        """The roof that covers the house: the widest one."""
        return max((r for r in self.roofs if len(r.get('sides', 'FBLR')) > 1), key=lambda r: r['half'][0] * r['half'][1])


def on_roof(h, x, y, up=0.0):
    z = h.top(x, y)
    return None if z is None else Vector((x, y, z + up))


# -- a house one in three: the weather has been at it --------------------------------------------------------------------------------------

def moss_field(name, rx, ry, s, gone, clear):
    """How thick the moss lies over a point of the ground plan; none where it is below zero. One growth, no scatter of cushions: it creeps up from the eaves and gathers
    round and below the broken tiles, drawn out down the slope as the water runs, nearly all on the slope `s`. `clear`: what it leaves free, (x, y, half width, half depth)."""
    rnd = random.Random(name + 'moss')
    waves = [(2 * math.pi / rnd.uniform(lo, hi), side * rnd.uniform(0.3, 0.75), rnd.uniform(0, 6.28), share)
             for lo, hi, share in ((3.4, 4.8, 0.13), (1.9, 2.7, 0.12), (1.0, 1.5, 0.08), (0.55, 0.8, 0.04)) for side in (-1, 1)]  # crossing waves: patches, longer down the slope than across

    def thick(x, y):
        for cx, cy, a, b in clear:
            if abs(x - cx) < a and abs(y - cy) < b:
                return -1.0
        up = ry - abs(y)  # from the eave
        below = (gone[1] - y) * (1 if s > 0 else -1)  # > 0: toward the ridge from the broken place, < 0: under it
        near = math.exp(-((x - gone[0]) / 1.15) ** 2 - (below / (0.6 if below > 0 else 1.5)) ** 2) if y * s > 0 else 0.0
        grown = 0.6 * math.exp(-(up / (0.42 * ry)) ** 2) + 0.55 * near - 0.3 * up / ry + sum(q * math.sin(f * x + t * f * y + p) for f, t, p, q in waves)
        return grown - (0.3 if y * s > 0 else 0.66)
    return thick


def faces_street(h, x, y, e=0.06):
    """Whether the roof falls to the front or the back here, not to a side: over a corner ridge a flat mat would let the tiles through."""
    q = [on_roof(h, x - e, y), on_roof(h, x + e, y), on_roof(h, x, y - e), on_roof(h, x, y + e)]
    return not all(q) or abs(q[1].z - q[0].z) <= abs(q[3].z - q[2].z) + 0.002


def moss_mat(m, h, thick, rx, ry, lod):
    """The field as a mat: cut along its edge, thin there and thicker within. The same field at every distance, only coarser."""
    nx, ny = (max(2, round(2 * r / c[lod])) for r, c in ((rx, (0.3, 0.5, 0.9)), (ry, (0.36, 0.6, 1.0))))
    at = [[(rx * 0.985 * (2 * i / nx - 1), ry * 0.985 * (2 * j / ny - 1)) for i in range(nx + 1)] for j in range(ny + 1)]
    street, near = [[faces_street(h, *p) for p in row] for row in at], (-1, 0, 1)
    # Only where every neighbour lies on the same slope, so the edge, which is cut on the way to a neighbour, never gets over a corner ridge.
    lay = [[thick(*p) if all(street[min(max(j + b, 0), ny)][min(max(i + a, 0), nx)] for a in near for b in near) else -0.15 for i, p in enumerate(row)] for j, row in enumerate(at)]
    alone = [(j, i) for j in range(ny + 1) for i in range(nx + 1) if lay[j][i] > 0 and not any(0 <= j + b <= ny and 0 <= i + a <= nx and lay[j + b][i + a] > 0 for a, b in ((-1, 0), (1, 0), (0, -1), (0, 1)))]
    for j, i in alone:  # a single fleck looks like a stray triangle
        lay[j][i] = -0.15
    for j in range(ny):
        for i in range(nx):
            q = [(*at[b][a], lay[b][a]) for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))]
            for tri in ((q[0], q[1], q[2]), (q[0], q[2], q[3])) if (i + j) % 2 else ((q[0], q[1], q[3]), (q[1], q[2], q[3])):
                cut = []
                for a, b in zip(tri, tri[1:] + tri[:1]):
                    if a[2] > 0:
                        cut.append(a)
                    if (a[2] > 0) != (b[2] > 0):
                        t = a[2] / (a[2] - b[2])
                        cut.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.0))
                pts = [on_roof(h, x, y, (0.012, 0.025, 0.05)[lod] + 0.06 * min(1.0, d / 0.3)) for x, y, d in cut]
                if len(pts) > 2 and all(pts):
                    m.add(pts, [tuple(range(len(pts)))], paint('Moss', MOSS), smooth=False, hint=(0, 0, 1))


def slope_patch(m, h, x0, x1, y0, y1, mat, up, rnd=None, n=4):
    """A sheet that lies on the slope; with `rnd` its edge is ragged. False where the roof does not reach that far."""
    jag = lambda e: rnd.uniform(-0.07, 0.07) if rnd and e else 0
    pts = [on_roof(h, x0 + (x1 - x0) * i / n + jag(i in (0, n)), y0 + (y1 - y0) * j / n + jag(j in (0, n)), up) for j in range(n + 1) for i in range(n + 1)]
    if any(p is None for p in pts):
        return False
    m.add(pts, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], mat, smooth=False, hint=(0, 0, 1))
    return True


def bare_place(m, h, rnd, x, y, s, lod):
    """Tiles gone: the dark under them, the battens across, and those that slid lying below. On straw: a sunk wet hollow with the rods showing."""
    w, l = rnd.uniform(0.5, 0.75), rnd.uniform(0.42, 0.6)
    lo, hi = sorted((y - s * l * 0.5, y + s * l * 0.5))
    if not slope_patch(m, h, x - w, x + w, lo, hi, paint('Gone', GONE), 0.012, rnd if lod == 0 else None, 4 if lod == 0 else 1) or lod == 2:
        return
    for k in range(4 if lod == 0 else 2):
        q = lo + (hi - lo) * (k + 0.6) / (4.2 if lod == 0 else 2.2)
        a, b = on_roof(h, x - w * 0.97, q, 0.04), on_roof(h, x + w * 0.97, q, 0.04)
        if a and b:
            m.strut(a, b, 0.05, 0.035, paint('Batten', '#8a7355'))
    tile = paint('Tile', '#' + h.main()['tile'])
    for k in range(6 if lod == 0 else 0):  # those that slid
        p = on_roof(h, x + rnd.uniform(-w, w), y + s * (l * 0.5 + rnd.uniform(0.12, 0.6)), 0.035)
        q = p and on_roof(h, p.x, p.y + s * 0.2, 0.035)
        if q:
            m.lathe([(0.0, -0.13), (0.075, -0.13), (0.075, 0.13), (0.0, 0.13)], tile, n=5, smooth=False, M=Matrix.Translation(p) @ (q - p).to_track_quat('Z', 'Y').to_matrix().to_4x4() @ turn(rnd.uniform(-30, 30), 'X'))


def walls_of(h):
    """The ground floor's walls: side -> (length, a point on the wall 15 mm before it, the way it looks)."""
    x0, x1, y0, y1, z0, z1, gone, post, _ = h.shells[0]
    off = post * 0.4 - 0.015
    out = {'F': (x0, x1, lambda a, z: (a, y0 + off, z), (0, -1, 0)), 'B': (x0, x1, lambda a, z: (a, y1 - off, z), (0, 1, 0)),
           'L': (y0, y1, lambda a, z: (x0 + off, a, z), (-1, 0, 0)), 'R': (y0, y1, lambda a, z: (x1 - off, a, z), (1, 0, 0))}
    return {k: v for k, v in out.items() if k not in gone}, z0, z1, post


FACE = {0: 'F', 180: 'B', 90: 'R', -90: 'L'}


def taken(h, side):
    """What is in the way on a wall: windows and doors, (from, to, foot, head)."""
    out = [((x if side in 'FB' else y) - w / 2 - 0.2, (x if side in 'FB' else y) + w / 2 + 0.2, z - hh / 2 - 0.2, z + hh / 2 + 0.2) for x, y, z, w, hh, face in h.windows if FACE[face] == side]
    if side == 'F':
        out += [(s['x'] - s['w'] / 2 - 0.25, s['x'] + s['w'] / 2 + 0.25, 0, 9) for s in h.sockets.get('doors', ())]
    return out


def wall_wear(m, h, rnd, lod):
    walls, z0, z1, post = walls_of(h)
    plaster = h.wealth > 0
    foot, bare = worn(STAIN if plaster else '#85694a'), worn(EARTH if plaster else '#94784f')
    for side, (a0, a1, at, out) in walls.items():
        busy = taken(h, side)
        free = lambda a, b, lo, hi: not any(a < q1 and b > q0 and lo < r1 and hi > r0 for q0, q1, r0, r1 in busy)
        e0, e1 = a0 + post, a1 - post
        n = max(2, round((e1 - e0) / (0.34 if lod == 0 else 1.1)))
        xs = [e0 + (e1 - e0) * k / n for k in range(n + 1)]
        tops = [max(0.22, 0.42 + 0.14 * math.sin(1.1 * a + a1) + 0.08 * math.sin(3.3 * a) + rnd.uniform(-0.05, 0.05)) for a in xs]
        for k in range(n):  # damp climbs from the ground
            if free(xs[k], xs[k + 1], z0, z0 + 0.7):
                m.add([at(xs[k], z0 + 0.13), at(xs[k + 1], z0 + 0.13), at(xs[k + 1], z0 + tops[k + 1]), at(xs[k], z0 + tops[k])], [(0, 1, 2, 3)], foot, smooth=False, hint=out)
        if lod == 2:
            continue
        for _ in range(max(1, round((e1 - e0) * 0.3))):  # plaster come off: the earth of the wall, darker on its upper edge
            for _try in range(12):
                r = rnd.uniform(0.26, 0.52)
                if e1 - e0 < 2 * r + 0.2:
                    break
                a, z = rnd.uniform(e0 + r, e1 - r), rnd.uniform(z0 + 0.75, z1 - 0.65)
                if not free(a - r, a + r, z - r, z + r):
                    continue
                ring = [(r * rnd.uniform(0.7, 1.05), 2 * math.pi * j / 9) for j in range(9)]
                nudge = Vector(out) * 0.004
                m.add([at(a + q * math.cos(t), z + 0.8 * q * math.sin(t) + 0.025) for q, t in ring], [tuple(range(9))], paint('Edge', '#6f5c42'), smooth=False, hint=out)
                m.add([tuple(Vector(at(a + q * 0.94 * math.cos(t), z + 0.76 * q * math.sin(t))) + nudge) for q, t in ring], [tuple(range(9))], bare, smooth=False, hint=out)
                break
        if lod == 0:  # weeds where the wall meets its footing
            for _ in range(round((e1 - e0) * 0.7)):
                a = rnd.uniform(e0, e1)
                if side == 'F' and not free(a - 0.3, a + 0.3, z0, z0 + 0.4):
                    continue
                p = Vector(at(a, z0 + 0.005)) + Vector(out) * 0.12
                for _leaf in range(3):
                    leafy(m, p, (rnd.uniform(-0.5, 0.5) + out[0] * 0.5, rnd.uniform(-0.5, 0.5) + out[1] * 0.5, 1.2), 0.05, rnd.uniform(0.18, 0.38), paint('Weed', '#6d7a44'))


def boarded(m, h, rnd):
    """Two or three boards nailed over one window at the back or the side."""
    back = [w for w in h.windows if w[5] != 0 and w[2] < h.shells[0][5]]
    if not back:
        return
    x, y, z, w, hh, face = rnd.choice(back)
    M = Matrix.Translation((x, y, z)) @ kit.rot_z(face)
    for k, tilt in enumerate((7, -5, 3)[:2 if hh < 1.1 else 3]):
        m.box((-w / 2 - 0.16, -0.135, -0.085), (w / 2 + 0.16, -0.095, 0.085), P.timber('#8d8373')['X' if face in (0, 180) else 'Y'], M=M @ T(0, 0, -hh * 0.3 + hh * 0.31 * k) @ turn(tilt, 'Y'))


def worn_house(spec, lod):
    h, m, rnd = Standing.of(spec['on']), kit.Model(spec['name'] + ('' if lod == 0 else f'_LOD{lod}')), random.Random(spec['name'])
    R = h.main()
    (rx, ry), _ = R['half'], R['top']
    s = -1 if rnd.random() < 0.65 else 1  # seen from the street more often than not
    gone = random.Random(spec['name'] + 'gone')
    hole = (gone.uniform(-0.45, 0.45) * rx, s * ry * gone.uniform(0.45, 0.62))
    bare_place(m, h, gone, *hole, s, lod)
    clear = [(*hole, 0.78, 0.33)]
    own = random.Random(spec['name'] + 'mended')  # the same at every distance
    x, y = -math.copysign(rx * own.uniform(0.15, 0.4), own.random() - 0.5), -s * ry * own.uniform(0.4, 0.6)
    clear.append((x, y, 0.8, 0.55))
    if lod < 2:  # a mended place, in tiles or straw that are newer than the rest
        new = '#b39a5e' if h.wealth == 0 and any(t.get('courses', 1) > 1 for t in h.roofs) else P.shade('#' + R['tile'], 1.28)
        for k in range(3 if lod == 0 else 1):
            q = 0.34 if lod == 0 else 1.0
            y0 = y - 0.5 + q * k
            slope_patch(m, h, x - 0.75, x + 0.75, y0, y0 + q, paint('Mended', new), 0.03 + 0.012 * (k if s < 0 else 2 - k), None, 1)
        boards = lod == 0
        if boards:
            boarded(m, h, gone)
    moss_mat(m, h, moss_field(spec['name'], rx, ry, s, hole, clear), rx, ry, lod)
    wall_wear(m, h, random.Random(spec['name'] + 'walls'), lod)
    return L._out(m, [], R['ridge'] + 0.1)


# -- a rich house or a hall ----------------------------------------------------------------------------------------------------------------

def beam_picture(w=512, h=64):
    """The painted beam: blue and green fields between gilt lines, a lozenge flower in each, cloud hooks at the ends. Drawn by rule, no picture used."""
    y, x = (np.mgrid[0:h, 0:w] + 0.5) / h
    blue, green, gilt, pale, red = (np.array(P.rgb(c)) for c in ('#35566e', '#3f6b58', '#c79a45', '#e3dcc4', '#8c2f26'))
    img = np.zeros((h, w, 3))
    cell = (x // 2).astype(int)
    u, v = x % 2 - 1, y - 0.5
    img[:] = np.where((cell % 2 == 0)[..., None], blue, green)
    d = np.abs(u) / 0.62 + np.abs(v) / 0.4
    for limit, colour in ((1.0, gilt), (0.88, pale), (0.76, np.array(P.rgb('#8c2f26'))), (0.36, gilt)):
        img[d < limit] = colour
    for s in (-1, 1):  # hooks of cloud toward the ends of each field
        q = np.hypot(u - s * 0.78, v)
        img[(q < 0.2) & (q > 0.14)] = pale
        img[q < 0.08] = gilt
    img[(np.abs(u) > 0.96)] = gilt
    edge = np.abs(v)
    img[edge > 0.4] = gilt
    img[edge > 0.46] = red
    return np.dstack([img, np.ones((h, w))]).astype(np.float32)


def painted_beam():
    return kit.decal('lvBeam', '#35566e', beam_picture())


def ridge_beast(m, at, s, size, mat, lod):
    """The beast that bites the ridge at its end, its tail curling up over it. `s`: the way out along x."""
    p = lambda x, z, y=0.0: at + Vector((s * x, y, z)) * size
    way = [(p(-0.42, 0.1), 0.15), (p(-0.12, 0.17), 0.21), (p(0.1, 0.42), 0.19), (p(0.13, 0.72), 0.14), (p(0.0, 0.96), 0.1), (p(-0.2, 1.02), 0.075), (p(-0.31, 0.9), 0.05), (p(-0.24, 0.8), 0.02)]
    if lod:
        way = way[::2] + way[-1:]
    m.tube([(q, r * size) for q, r in way], mat, n=8 if lod == 0 else 4, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
    if lod:
        return
    lit = paint('Gilt', '#c79a45')
    for z, tilt in ((0.24, 0.1), (0.02, -0.07)):  # the jaws, open over the ridge
        v = [p(-0.36, z, -0.13), p(-0.36, z, 0.13), p(-0.74, z + tilt, 0.07), p(-0.74, z + tilt, -0.07)]
        v += [q + UP * 0.09 * size for q in v]
        m.add(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, smooth=False)
    for y in (-1, 1):
        P.ball(m, p(-0.24, 0.33, y * 0.16), 0.055 * size, lit, n=6, rings=4)
        m.add([p(-0.05, 0.36, y * 0.17), p(0.2, 0.62, y * 0.3), p(0.06, 0.2, y * 0.2)], [(0, 1, 2)], mat, smooth=False, hint=(0, y, 0))
        m.add([p(-0.05, 0.36, y * 0.165), p(0.2, 0.62, y * 0.295), p(0.06, 0.2, y * 0.195)], [(0, 1, 2)], mat, smooth=False, hint=(0, -y, 0))
    for k in range(5):  # fins up its back
        a, b = Vector(way[1 + k][0]), Vector(way[2 + k][0])
        c, n = (a + b) / 2, (b - a).cross(Vector((0, 1, 0))).normalized() * (s)
        tip = c + n * 0.24 * size
        for y in (-0.02, 0.02):
            m.add([a + Vector((0, y, 0)), b + Vector((0, y, 0)), tip], [(0, 1, 2)], lit, smooth=False, hint=(0, y, 0))


def sitting_beast(m, at, way, size, mat):
    """A small one, sitting on the corner ridge and looking down it."""
    d = Vector((way.x, way.y, 0)).normalized()
    M = Matrix.Translation(at) @ kit.rot_z(math.degrees(math.atan2(d.x, -d.y)))
    m.taper((0, 0.03 * size), 0, 0.2 * size, (0.15 * size, 0.24 * size), (0.1 * size, 0.12 * size), mat, M=M, skip=('bottom',))
    m.box((-0.055 * size, -0.12 * size, 0.18 * size), (0.055 * size, 0.05 * size, 0.3 * size), mat, M=M)
    for x in (-1, 1):
        m.add([(x * 0.055 * size, 0.03 * size, 0.3 * size), (x * 0.015 * size, 0.03 * size, 0.3 * size), (x * 0.045 * size, 0.05 * size, 0.37 * size)], [(0, 1, 2), (2, 1, 0)], mat, smooth=False)


def crested(spec, lod):
    h, m = Standing.of(spec['on']), kit.Model(spec['name'] + ('' if lod == 0 else f'_LOD{lod}'))
    high = 0
    for R in h.roofs:
        (rx, ry), (tx, ty), (ax, ay) = R['half'], R['top'], R.get('at', (0, 0))
        if len(R.get('sides', 'FBLR')) < 2 or R.get('turn', 0) or ty > 0.3 or tx < 0.8 or min(rx, ry) < 2.2:
            continue  # a lean-to, or a roof with a point
        size = min(1.5, 0.55 + 0.07 * ry) * spec.get('size', 1.0)
        glaze = paint('Glaze', P.shade('#' + R['tile'], 1.35))
        for s in (-1, 1):
            ridge_beast(m, Vector((ax + s * tx, ay, R['ridge'] + 0.06)), s, size, glaze, lod)
        high = max(high, R['ridge'] + 0.1 + 1.1 * size)
        if lod == 0 and R.get('sides', 'FBLR') == 'FBLR':
            lift, curve = R.get('lift', 0.25), R.get('curve', 1.4)
            for sx in (-1, 1):
                for sy in (-1, 1):
                    for k in range(spec.get('row', 3)):  # the corner ridge as parts.roof bends it
                        t = 0.93 - 0.26 * size / ry - 0.3 * size * k / math.hypot(rx - tx, ry)
                        z = R['eave'] + (R['ridge'] - R['eave']) * (1 - t) ** curve + lift * t ** 2 + 0.035 + 0.085
                        sitting_beast(m, Vector((ax + sx * (tx + (rx - tx) * t), ay + sy * ry * t, z)), Vector((sx * (rx - tx), sy * ry, 0)), 1.15 * size, glaze)
    beam, wide = painted_beam(), 0.19
    for x0, x1, y0, y1, _, z1, _, post, _ in h.shells if lod < 2 else ():
        b, z = post * 0.75 + 0.006, z1 - 0.115
        for along, a0, a1, at, face in (('x', x0, x1, y0 - b, 0), ('x', x0, x1, y1 + b, 180), ('y', y0, y1, x0 - b, -90), ('y', y0, y1, x1 + b, 90)):
            n = max(1, round((a1 - a0) / 1.6))
            for k in range(n):
                c = a0 + (a1 - a0) * (k + 0.5) / n
                P.panel(m, beam, (c, at, z) if along == 'x' else (at, c, z), (a1 - a0) / n, wide, face=face, depth=0.004)
    return L._out(m, [], high or h.d)


# -- a plain shop --------------------------------------------------------------------------------------------------------------------------

CLOTHS = {'shopPoorA': ('#8f5a3c', '#c2b28a'), 'shopPoorB': ('#5f6e7a', '#c2b28a'), 'shopPoorC': ('#5d6b55', '#c2b28a'), 'shopCommonA': ('#4f6470', '#d8cdb2'), 'shopCommonB': ('#a8643a', '#d8cdb2'), 'shopCommonC': ('#7a4f5a', '#d8cdb2')}


def shop_cloth(spec, lod):
    """Cloth along the edge of the lean-to over the walk, in two colours by turns, each strip with a rounded foot. Its lowest point is 1.95 m over the walk."""
    h, m = Standing.of(spec['on']), kit.Model(spec['name'] + ('' if lod == 0 else f'_LOD{lod}'))
    R = next(r for r in h.roofs if r.get('sides') == 'F')
    half, out = R['half'][0], R['at'][1] - R['half'][1] - 0.015
    top, walk = R['eave'] - 0.03, h.sockets['doors'][0]['z']
    n = max(3, round(2 * half / 0.52)) | 1
    low = max(walk + 1.95, top - 0.5)
    arc = 5 if lod == 0 else 1
    for k in range(n):
        a, b = -half + 2 * half * k / n + 0.008, -half + 2 * half * (k + 1) / n - 0.008
        cloth = kit.painted('kitCloth' + CLOTHS[spec['on']][k % 2].lstrip('#'), CLOTHS[spec['on']][k % 2], scale=3, depth=0.08)
        foot = [(a + (b - a) * j / arc, low + (0.09 * (2 * j / arc - 1) ** 2 if arc > 1 else 0)) for j in range(arc + 1)]
        for s in (-1, 1):  # both its sides
            y = lambda z, s=s: out + 0.003 * s + 0.035 * (top - z) * (1 if k % 2 else -1)
            v = [(a, y(top), top), (b, y(top), top)] + [(x, y(z), z) for x, z in reversed(foot)]
            m.add(v, [tuple(range(len(v)))], cloth, smooth=False, hint=(0, s, 0))
    if lod == 0:
        P.pole(m, (-half - 0.06, out, top + 0.0), (half + 0.06, out, top + 0.0), 0.028, P.timber(P.WOOD_DARK)['X'])
    return L._out(m, [], top + 0.05)


# -- by the door of a trade ----------------------------------------------------------------------------------------------------------------

I = Matrix.Identity(4)


def wood(hexcol=P.WOOD):
    return P.timber(hexcol)


def door_smith(m, rnd):
    """A worn anvil on a block, a trough to quench in, a basket of charcoal, bars and a hoe blade against the wall."""
    fe, dark = iron(), wood(P.WOOD_DARK)
    m.lathe([(0.27, 0), (0.25, 0.52), (0, 0.52)], P.planked('#7a6248', 0.2), n=10, smooth=False, M=T(-0.55, -0.1, 0))
    m.lathe([(0.262, 0.4), (0.262, 0.46)], fe, n=10, smooth=False, M=T(-0.55, -0.1, 0))
    m.taper((-0.55, -0.1), 0.52, 0.62, (0.3, 0.2), (0.2, 0.12), fe, skip=('bottom',))
    m.taper((-0.55, -0.1), 0.62, 0.76, (0.24, 0.14), (0.46, 0.2), fe, skip=('bottom',))
    m.tube([(Vector((-0.33, -0.1, 0.71)), 0.055), (Vector((-0.17, -0.1, 0.73)), 0.035), (Vector((-0.05, -0.1, 0.765)), 0.008)], fe, n=6, cap_end=True)
    for a, b in (((0.12, -0.35, 0), (0.98, -0.3, 0.38)), ((0.12, 0.05, 0), (0.98, 0.1, 0.38)), ((0.12, -0.3, 0), (0.17, 0.05, 0.38)), ((0.93, -0.3, 0), (0.98, 0.05, 0.38)), ((0.17, -0.3, 0), (0.93, 0.05, 0.08))):
        m.box(a, b, dark['X'], skip=('bottom',))
    m.add([(0.17, -0.3, 0.3), (0.93, -0.3, 0.3), (0.93, 0.05, 0.3), (0.17, 0.05, 0.3)], [(0, 1, 2, 3)], paint('Water', '#35453f'), smooth=False, hint=(0, 0, 1))
    P.basket(m, (0.5, 0.42, 0), r=0.24, h=0.3)
    for k in range(7):
        lump(m, rnd, (0.5 + 0.13 * math.cos(k * 0.9) * (k > 0), 0.42 + 0.13 * math.sin(k * 0.9) * (k > 0), 0.31), (0.07, 0.06, 0.06), paint('Coal', '#262322'), n=5, rings=2)
    for k, (x, long_) in enumerate(((-0.95, 1.5), (-0.86, 1.25), (-0.78, 1.38))):
        m.strut(Vector((x, 0.32, 0)), Vector((x + 0.04 * k, 0.6, long_)), 0.035, 0.012 + 0.02 * (k % 2), paint('Rust', '#6b4632') if k == 1 else fe)
    m.strut(Vector((-0.3, 0.34, 0)), Vector((-0.24, 0.6, 1.35)), 0.035, 0.035, wood('#8a6a48')['Z'])
    m.box((-0.38, 0.52, 1.3), (-0.1, 0.55, 1.5), fe)


def door_dyer(m, rnd):
    """Two tubs with dye in them, a bar with wet cloth hung over it, a stick stained to the elbow."""
    for x, dye in ((-0.72, '#33506b'), (0.02, '#7a3029')):
        P.barrel(m, wood('#7a6248')['Z'], iron(), r=0.32, h=0.6, M=T(x, -0.12, 0))
        m.lathe([(0.27, 0.605), (0, 0.61)], paint('Dye', dye), n=12, M=T(x, -0.12, 0), hint=(0, 0, 1))
        m.lathe([(0.32, 0.6), (0.33, 0.62), (0.27, 0.615)], paint('Dye', dye), n=12, M=T(x, -0.12, 0), hint=(0, 0, 1))
    P.pole(m, (-0.7, -0.2, 0.35), (-0.45, 0.2, 1.35), 0.018, wood('#5c5560')['Z'])
    dark = wood(P.WOOD_DARK)
    for x in (0.52, 1.72):
        m.strut(Vector((x, 0.1, 0)), Vector((x, 0.35, 1.72)), 0.06, 0.06, dark['Z'])
        m.strut(Vector((x, 0.62, 0)), Vector((x, 0.33, 1.72)), 0.06, 0.06, dark['Z'])
    P.pole(m, (0.4, 0.34, 1.74), (1.84, 0.34, 1.74), 0.03, dark['X'])
    for k, dye in enumerate(('#33506b', '#4f6f86', '#7a3029')):
        a, b = 0.6 + 0.38 * k, 0.94 + 0.38 * k
        for s, low in ((-1, rnd.uniform(0.5, 0.7)), (1, rnd.uniform(0.8, 1.0))):
            pts = [(x + 0.015 * math.sin(9 * z + k), 0.34 + s * (0.035 + 0.05 * (1.74 - z)) + 0.02 * math.sin(14 * x), z) for z in (1.775, 1.3, low) for x in (a, (a + b) / 2, b)]
            for q in (0, 0.006):
                m.add([(x, y + s * q, z) for x, y, z in pts], [(3 * j + i, 3 * j + i + 1, 3 * j + i + 4, 3 * j + i + 3) for j in range(2) for i in range(2)], paint('Dye', dye), smooth=True, hint=(0, s if q else -s, 0))
        m.box((a, 0.3, 1.77), (b, 0.38, 1.782), paint('Dye', dye))
    m.lathe([(0.42, 0.006), (0, 0.008)], paint('Spill', '#4a5563'), n=9, M=T(-0.3, -0.5, 0), smooth=False, hint=(0, 0, 1))


def door_fisher(m, rnd):
    """A net hung to dry between two poles, its corks, two baskets for the catch, an oar and a rod against the wall."""
    pale, dark = wood('#a08a68'), wood(P.WOOD_DARK)
    for x in (-1.0, 0.55):
        P.pole(m, (x, 0.3, 0), (x, 0.42, 1.95), 0.035, dark['Z'])
    P.pole(m, (-1.12, 0.42, 1.88), (0.67, 0.42, 1.88), 0.022, dark['X'])
    net = kit.decal('lvNet', '#8a7a58', P.net('#8a7a58'))
    n, rows = 8, 3
    pts = [(-0.95 + 1.45 * i / n, 0.38 - 0.1 * j / rows - 0.05 * math.sin(math.pi * i / 2 + j), 1.88 - (1.35 + 0.18 * math.cos(math.pi * i / 4)) * j / rows) for j in range(rows + 1) for i in range(n + 1)]
    f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(rows) for i in range(n)]
    for s in (-1, 1):
        m.add([(x, y + 0.004 * s, z) for x, y, z in pts], f, net, smooth=True, hint=(0, s, 0), detail=[(i / 2, j / 2) for j in range(rows + 1) for i in range(n + 1)])
    for i in range(0, n + 1):
        P.ball(m, pts[rows * (n + 1) + i], 0.035, paint('Cork', '#b08a5a'), n=5, rings=3)
    for x, y, r, h in ((-0.6, -0.25, 0.25, 0.34), (-0.05, -0.35, 0.2, 0.26)):
        P.basket(m, (x, y, 0), r=r, h=h)
    for k in range(5):  # a small catch
        a = k * 1.25
        q = Vector((-0.6 + 0.1 * math.cos(a), -0.25 + 0.1 * math.sin(a), 0.36))
        m.tube([(q + Vector((-0.12, 0, 0.0)), 0.004), (q, 0.032), (q + Vector((0.09, 0.0, 0.005)), 0.008), (q + Vector((0.14, 0, 0.02)), 0.028)], paint('Fish', '#8b98a0'), n=5, cap_end=True)
    P.pole(m, (0.86, 0.22, 0), (0.95, 0.52, 2.2), 0.024, pale['Z'])
    m.box((-0.075, -0.012, 0), (0.075, 0.012, 0.62), pale['Z'], M=T(0.86, 0.2, 0.0) @ turn(-7.5, 'X'))
    P.pole(m, (1.08, 0.26, 0), (1.02, 0.54, 2.5), 0.013, wood('#a8985a')['Z'])


def door_healer(m, rnd):
    """Three flat trays of herbs drying on a stand, a stone mortar, a gourd on the post, bundles hung in a row."""
    dark, tray = wood(P.WOOD_DARK), paint('Tray', '#b88f4f')
    for x in (-0.75, 0.45):
        for y in (-0.22, 0.32):
            m.box((x - 0.03, y - 0.03, 0), (x + 0.03, y + 0.03, 1.62 if y > 0 else 1.02), dark['Z'], skip=('bottom',))
        for z in (0.36, 0.68, 1.0):
            m.box((x - 0.02, -0.22, z - 0.04), (x + 0.02, 0.32, z), dark['Y'])
    herbs = ('#6b7a4a', '#a8864a', '#8a4a3a', '#7a7a5a')
    for j, z in enumerate((0.38, 0.7, 1.02)):
        for i in range(2):
            c = (-0.45 + 0.6 * i, 0.05)
            m.lathe([(0, 0), (0.27, 0), (0.29, 0.05), (0.27, 0.05), (0.26, 0.02)], tray, n=11, smooth=False, M=T(*c, z))
            m.lathe([(0.25, 0.022), (0.12, 0.05), (0, 0.055)], paint('Herb', herbs[(j + 2 * i) % 4]), n=9, smooth=False, M=T(*c, z), hint=(0, 0, 1))
    P.pole(m, (-0.85, 0.32, 1.6), (0.55, 0.32, 1.6), 0.02, dark['X'])
    for k in range(6):
        x = -0.68 + 0.21 * k
        m.taper((x, 0.32), 1.24 + 0.04 * (k % 3), 1.58, (0.12, 0.09), (0.03, 0.03), paint('Herb', herbs[k % 4]))
    grey = paint('Mortar', '#8a877c')
    m.lathe([(0, 0), (0.15, 0), (0.13, 0.05), (0.2, 0.26), (0.15, 0.26), (0.1, 0.1), (0, 0.09)], grey, n=11, M=T(0.85, -0.05, 0))
    P.pole(m, (0.84, -0.05, 0.1), (0.98, -0.08, 0.46), 0.03, grey)
    for z, r in ((0.98, 0.1), (1.13, 0.06)):  # a gourd, the healers' own mark
        P.ball(m, (0.52, 0.24, z + 0.15), r, paint('Gourd', '#b7793a'), n=9, rings=6)
    P.pole(m, (0.52, 0.24, 1.32), (0.52, 0.31, 1.55), 0.008, paint('Cord', '#9c3027'))


def door_joiner(m, rnd):
    """A trestle with a plank half planed on it, shavings under it, boards on end against the wall, a frame saw."""
    pale, dark = wood('#b89a6c'), wood(P.WOOD_DARK)
    for x in (-0.7, 0.4):
        m.box((x - 0.05, -0.32, 0.52), (x + 0.05, 0.2, 0.6), dark['Y'])
        for y in (-1, 1):
            m.strut(Vector((x - 0.14, -0.06 + y * 0.27, 0)), Vector((x, -0.06 + y * 0.16, 0.54)), 0.05, 0.05, dark['Z'])
            m.strut(Vector((x + 0.14, -0.06 + y * 0.27, 0)), Vector((x, -0.06 + y * 0.16, 0.54)), 0.05, 0.05, dark['Z'])
    m.box((-1.05, -0.2, 0.6), (0.75, 0.08, 0.65), pale['X'])
    m.box((-0.2, -0.13, 0.65), (0.06, 0.0, 0.72), dark['X'])
    m.box((-0.1, -0.2, 0.7), (-0.06, 0.07, 0.725), dark['Y'])
    for k in range(13):  # shavings, curled
        x, y, r = rnd.uniform(-0.9, 0.7), rnd.uniform(-0.48, 0.12), rnd.uniform(0.025, 0.05)
        m.lathe([(r, -0.02), (r, 0.03)], paint('Curl', '#d8bd8c'), n=6, smooth=False, M=T(x, y, r) @ turn(rnd.uniform(0, 180)) @ turn(90, 'X'))
        m.lathe([(r * 0.96, 0.03), (r * 0.96, -0.02)], paint('Curl', '#d8bd8c'), n=6, smooth=False, M=T(x, y, r) @ turn(rnd.uniform(0, 180)) @ turn(90, 'X'), hint=lambda c: -c)
    for k in range(5):
        x, high = 0.78 + 0.055 * (k % 2) + 0.13 * k * 0.6, rnd.uniform(1.7, 2.3)
        m.box((-0.09, -0.018, 0), (0.09, 0.018, high), (pale, wood('#a08050'), pale)[k % 3]['Z'], M=T(x, 0.24 + 0.03 * k, 0) @ turn(-7, 'X') @ turn(rnd.uniform(-2, 2), 'Y'), skip=('bottom',))
    S = T(-0.95, 0.42, 0.1) @ turn(-9, 'X')
    m.box((-0.36, -0.02, 0.34), (0.36, 0.02, 0.38), dark['X'], M=S)
    for x in (-0.36, 0.32):
        m.box((x, -0.02, 0), (x + 0.04, 0.02, 0.72), dark['Z'], M=S)
    m.box((-0.34, -0.004, 0.02), (0.34, 0.004, 0.08), iron(), M=S)


def door_potter(m, rnd):
    """A board of raw pots set out to dry, a kick wheel with a lump of clay on it, sherds."""
    pale, dark, raw = wood('#8d7a5e'), wood(P.WOOD_DARK), paint('Raw', '#b08663')
    for z in (0.42, 0.95):
        m.box((-1.05, 0.12, z), (0.35, 0.48, z + 0.04), pale['X'])
    for x in (-0.98, 0.28):
        m.box((x - 0.04, 0.14, 0), (x + 0.04, 0.46, 0.99), dark['Z'], skip=('bottom',))
    shapes = ([(0, 0), (0.07, 0), (0.13, 0.12), (0.09, 0.24), (0.11, 0.27), (0.07, 0.25)], [(0, 0), (0.06, 0), (0.14, 0.1), (0.12, 0.1), (0.05, 0.02)], [(0, 0), (0.09, 0), (0.1, 0.22), (0.05, 0.3), (0.06, 0.34), (0.03, 0.33)])
    for j, z in enumerate((0.46, 0.99)):
        for k in range(4):
            m.lathe(shapes[(k + j) % 3], raw if (k + 2 * j) % 4 else paint('Fired', '#8a4a36'), n=10, M=T(-0.8 + 0.31 * k, 0.3, z))
    m.lathe([(0.34, 0.1), (0.34, 0.17), (0, 0.17)], dark['X'], n=14, smooth=False, M=T(0.85, -0.05, 0))
    m.lathe([(0.05, 0), (0.05, 0.52)], dark['Z'], n=7, M=T(0.85, -0.05, 0))
    m.lathe([(0, 0.5), (0.2, 0.5), (0.2, 0.55), (0, 0.55)], pale['X'], n=14, smooth=False, M=T(0.85, -0.05, 0))
    m.lathe([(0.12, 0.55), (0.13, 0.62), (0.08, 0.74), (0.03, 0.72)], paint('Raw', '#96714f'), n=10, M=T(0.85, -0.05, 0))
    for k in range(6):
        m.add([Vector((0.1 + rnd.uniform(-0.4, 0.4), -0.32 + rnd.uniform(-0.14, 0.14), 0.012)) + Vector((0.08 * math.cos(a), 0.06 * math.sin(a), 0)) * rnd.uniform(0.6, 1.2) for a in (0.2, 2.2, 4.4)], [(0, 1, 2)], paint('Fired', '#8a4a36'), smooth=False, hint=(0, 0, 1))


def door_weaver(m, rnd):
    """Skeins of dyed yarn over a bar, a spinning wheel, a basket of raw wool."""
    dark, pale = wood(P.WOOD_DARK), wood('#a08a68')
    for x in (-1.0, 0.2):
        m.box((x - 0.035, 0.3, 0), (x + 0.035, 0.37, 1.7), dark['Z'], skip=('bottom',))
        m.box((x - 0.04, 0.05, 0), (x + 0.04, 0.6, 0.06), dark['Y'], skip=('bottom',))
    P.pole(m, (-1.12, 0.335, 1.62), (0.32, 0.335, 1.62), 0.026, dark['X'])
    for k, dye in enumerate(('#7a3b34', '#c9bfa4', '#3f5873', '#a8864a', '#5d6b4a', '#c9bfa4')):
        x, low = -0.86 + 0.18 * k, 0.86 + 0.07 * (k % 3)
        ring = [Vector((x, 0.335 + 0.05 * s, z)) for s, z in ((-0.6, 1.64), (-1.2, 1.3), (-1.0, low + 0.08), (0, low), (1.0, low + 0.08), (1.2, 1.3), (0.6, 1.64))]
        m.tube([(p, 0.034) for p in ring], paint('Yarn', dye), n=5, side_ref=(1, 0, 0))
        m.box((x - 0.05, 0.255, 1.2), (x + 0.05, 0.415, 1.225), paint('Yarn', '#c9bfa4'))
    m.box((0.5, -0.2, 0.3), (1.3, 0.04, 0.36), dark['X'])  # the wheel
    for x, y in ((0.55, -0.16), (0.55, 0.0), (1.25, -0.16), (1.25, 0.0)):
        m.strut(Vector((x, y, 0)), Vector((x, y * 0.6 - 0.02, 0.32)), 0.045, 0.045, dark['Z'])
    for y in (-0.16, 0.0):
        m.box((0.76, y - 0.02, 0.36), (0.82, y + 0.02, 0.86), dark['Z'])
    P.wheel(m, T(0.79, -0.08, 0.82) @ turn(90, 'X'), 0.4, pale['X'], spokes=8, t=0.05, rim=0.04, hub=0.05)
    m.strut(Vector((1.2, -0.08, 0.36)), Vector((1.24, -0.08, 0.62)), 0.04, 0.04, dark['Z'])
    P.pole(m, (1.24, -0.2, 0.6), (1.24, 0.06, 0.6), 0.012, iron())
    P.basket(m, (-0.45, -0.22, 0), r=0.27, h=0.28)
    for k in range(6):
        P.ball(m, (-0.45 + 0.13 * math.cos(k * 1.05), -0.22 + 0.13 * math.sin(k * 1.05), 0.3 + 0.03 * (k % 2)), 0.1, paint('Wool', '#ddd4bf'), n=6, rings=4)


# -- a boulder of the wet woods ------------------------------------------------------------------------------------------------------------

BIG = {'boulderMossA': ((1.5, 1.15, 1.05), 2), 'boulderMossB': ((0.95, 0.8, 0.62), 1), 'boulderMossC': ((2.3, 1.7, 1.7), 3)}


def boulder(spec, lod):
    """A boulder of flat faces; moss lies on what looks up or to its shaded side (-x), as a thin cushion over the stone, and hangs a little over the edges."""
    (a, b, c), more = BIG[spec['name']]
    m, rnd = kit.Model(spec['name'] + ('' if lod == 0 else f'_LOD{lod}')), random.Random(spec['name'])
    n, rings = ((13, 7), (9, 5), (7, 3))[lod]
    bump = [(Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized(), rnd.uniform(0.62, 0.88)) for _ in range(9)]

    def skin(j, k):
        t, q = -0.5 + (math.pi / 2 + 0.5) * j / rings, 2 * math.pi * (k + 0.5 * (j % 2)) / n
        d = Vector((math.cos(t) * math.cos(q), math.cos(t) * math.sin(q), math.sin(t)))
        r = 1.0
        for way, at in bump:  # planes the frost has cut
            f = d.dot(way)
            r = min(r, at / f) if f > 1e-3 else r
        return Vector((d.x * a * r, d.y * b * r, d.z * c * r))
    pts = [[skin(j, k) for k in range(n)] for j in range(rings)]
    crown = skin(rings, 0)
    crown = Vector((0, 0, crown.z))
    faces = [(pts[j][k], pts[j][(k + 1) % n], pts[j + 1][(k + 1) % n], pts[j + 1][k]) for j in range(rings - 1) for k in range(n)] + [(pts[-1][k], pts[-1][(k + 1) % n], crown) for k in range(n)]
    out = lambda q: Vector((q.x, q.y, q.z * 0.8 + 0.1))
    stone = (paint('Boulder', '#85857b'), paint('Boulder', '#76776f'))
    for i, f in enumerate(faces):
        mid = sum(f, Vector()) / len(f)
        way = (f[1] - f[0]).cross(f[2] - f[0]).normalized()
        way = way if way.dot(mid) > 0 else -way
        damp = way.z * 0.85 - way.x * 0.6 + 0.22 * math.sin(3.1 * mid.y + 2 * mid.x) + 0.12 * math.sin(7 * mid.z)
        m.add(list(f), [tuple(range(len(f)))], stone[(i * 7) % 5 == 0], smooth=False, hint=out)
        if damp > 0.52 and mid.z > 0.12:
            up = 0.035 if lod == 0 else 0.02
            grown = [mid + (p - mid) * (1.06 if lod == 0 else 1.0) + way * (up * 0.3) for p in f]
            top = mid + way * (up * 2.2)
            m.add([top] + grown, [(0, 1 + k, 1 + (k + 1) % len(f)) for k in range(len(f))], paint('Moss', MOSS_LIT if damp > 0.95 else MOSS), smooth=False, hint=out)
    cols = [((-a * 0.72, -b * 0.72, -0.3), (a * 0.72, b * 0.72, c * 0.72))]
    if lod == 0:  # small ones at its foot, and a fern or two on the wet side
        for k in range(2 + more):
            q = rnd.uniform(0, 6.28)
            s = rnd.uniform(0.14, 0.26) * (0.7 + 0.2 * more)
            lump(m, rnd, (a * 0.95 * math.cos(q), b * 0.95 * math.sin(q), 0), (s, s * 0.8, s * 0.7), stone[k % 2], n=6, rings=2)
        for k in range(2):
            at = Vector((-a * 0.82, (k - 0.5) * b * 0.8, 0.02))
            for j in range(7):
                t = 2 * math.pi * j / 7
                leafy(m, at, (math.cos(t), math.sin(t), 0.9), 0.1, rnd.uniform(0.3, 0.45), paint('Fern', '#58703c'))
    return L._out(m, cols, c)


# -- the lists -----------------------------------------------------------------------------------------------------------------------------

WORN = ('resPoorA', 'resPoorB', 'resPoorC', 'resCommonA', 'resCommonB', 'resCommonC', 'resCommonD', 'resCommonF', 'resCommonG', 'resCommonH', 'resCommonI')
CREST = {'resRichA': {}, 'resRichB': {}, 'resRichC': {}, 'shopRichA': {}, 'shopRichB': {}, 'govGreatHall': {'row': 5}, 'govOuterHall': {'row': 4}}
TOWN.update(shopRichA=('shop', 7.5, 13.0, 2, 2, None), shopRichB=('shop', 8.0, 14.0, 2, 2, None))
cap = lambda s: s[0].upper() + s[1:]


def _size(name):
    return TOWN[name][1:3] if name in TOWN else next((r[1], r[2]) for r in L.LANDMARKS if r[0] == name)


_LAND = [('worn' + cap(n), worn_house, n, 2.6, {}) for n in WORN] + [('crest' + cap(n), crested, n, 4.0, more) for n, more in CREST.items()] + [('cloth' + cap(n), shop_cloth, n, 3.4, {}) for n in CLOTHS]
STAND = {row[0]: row[1] for row in _LAND}
STAND.update({n: boulder for n in BIG})
L.RECIPES['lived'] = lambda spec, lod=0: STAND[spec['name']](spec, lod)
BUILDINGS = [(name, _size(on)[0] + more, _size(on)[1] + more, dict({'land': 'lived', 'on': on}, **x)) for name, _, on, more, x in _LAND]
BUILDINGS += [(n, 2 * a + 0.9, 2 * b + 0.9, {'land': 'lived'}) for n, ((a, b, _), _) in BIG.items()]
_SMALL = [('doorSmith', door_smith, 2.1, 1.3, [((-0.85, -0.4, 0), (1.0, 0.65, 0.75))]), ('doorDyer', door_dyer, 3.8, 1.6, [((-1.05, -0.45, 0), (0.36, 0.25, 0.62)), ((0.46, 0.08, 0), (1.78, 0.62, 1.7))]),
          ('doorFisher', door_fisher, 2.6, 1.3, [((-1.05, 0.2, 0), (1.1, 0.5, 1.9)), ((-0.85, -0.5, 0), (0.15, 0.2, 0.35))]), ('doorHealer', door_healer, 2.4, 1.0, [((-0.8, -0.25, 0), (0.5, 0.36, 1.1)), ((0.65, -0.25, 0), (1.05, 0.15, 0.3))]),
          ('doorJoiner', door_joiner, 2.8, 1.3, [((-1.05, -0.35, 0), (0.75, 0.2, 0.65)), ((0.7, 0.2, 0), (1.25, 0.5, 1.7))]), ('doorPotter', door_potter, 2.5, 1.2, [((-1.05, 0.12, 0), (0.35, 0.48, 1.2)), ((0.5, -0.4, 0), (1.2, 0.3, 0.6))]),
          ('doorWeaver', door_weaver, 2.7, 1.3, [((-1.05, 0.05, 0), (0.25, 0.6, 1.65)), ((0.45, -0.25, 0), (1.3, 0.1, 0.9))])]
MAKE = {row[0]: row[1] for row in _SMALL}
kits.PROPS['trade'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['name']))
PROPS = [(name, w, d, {'prop': 'trade'}, list(cols)) for name, _, w, d, cols in _SMALL]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
