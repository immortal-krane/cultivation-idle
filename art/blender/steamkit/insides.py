"""The parts every great building's inside is made of: rooms cut out of the closed model, hallways, inner doors, stairs, upper
floors, shafts and rails. How to use it, and its limits: prep/insides-all.md, "The shared parts".

One building, one file: in_<name>.py beside this one, with HOUSE = House(...) and what stands in it. It is found by its name;
no other file is touched. The closed building is drawn by its own recipe, as it is, and the rooms are cut out of the result, so
the outside cannot change. Heights and places are the building's own metres, its front to -y, as in its recipe.

  <name>Open    the closed model with its rooms cut out, and all that must be there before the furniture is: what one stands on
  <name>Room0   everything seen inside: the walls' inner faces, floors, stairs, rails, doors, furniture, lamps, people's places
  <name>Room1   ... the same of the next wing: a great building has a few, so that only the near ones cost anything (`wing`)

The open model's sockets carry `insides`, as insides-great-kit.md asks of a great building.
"""
import glob
import importlib
import math
import os

from mathutils import Matrix, Vector

import kit
import kits
import landmarks as L
import parts as P
import rooms as R  # it imports this file in turn: nothing of it is used until a model is built
from furniture import Room, lamp, mat, rug

BODY, HEAD, STEEP, STEP = 0.8, 2.1, 38.0, 0.3   # a walker's least passage and headroom, the steepest stair (it climbs 40), its step
WALLS, BOARDS, TIMBER = 'flate6dfcd', 'planked7d6145_0.34', 'dark'
HERE = os.path.dirname(os.path.abspath(__file__))


# -- cutting --------------------------------------------------------------------------------------------------------

def _outside(poly, void, eps=1e-4):
    """The parts of a flat many-sided face that lie outside a box; None when the box does not touch it. A corner is
    (place, picture places, the model's own point or None)."""
    lo, hi = void
    for k in range(3):
        if max(c[0][k] for c in poly) <= lo[k] + eps or min(c[0][k] for c in poly) >= hi[k] - eps:
            return None
    kept, rest = [], poly
    for k in range(3):
        for edge, sign in ((lo[k], -1), (hi[k], 1)):  # what is beyond this side is kept, the rest goes on
            out, inn = [], []
            for a, b in zip(rest, rest[1:] + rest[:1]):
                da, db = (a[0][k] - edge) * sign, (b[0][k] - edge) * sign
                if da >= -eps:
                    out.append(a)
                if da <= eps:
                    inn.append(a)
                if (da > eps and db < -eps) or (da < -eps and db > eps):
                    t = da / (da - db)
                    c = (a[0].lerp(b[0], t), [p.lerp(q, t) for p, q in zip(a[1], b[1])], None)
                    out.append(c)
                    inn.append(c)
            if len(out) > 2 and max((c[0][k] - edge) * sign for c in out) > eps:
                kept.append(out)
            if len(inn) < 3 or min((c[0][k] - edge) * sign for c in inn) > -eps:
                return kept
            rest = inn
    return kept


def carve(m, voids):
    """Cuts every box of `voids` out of a model: whatever of it is drawn in there goes, and nothing else changes."""
    bm, layers = m.bm, (m.atlas, m.detail)
    for f in list(bm.faces):
        whole = [(Vector(lp.vert.co), [Vector((*lp[u].uv, 0)) for u in layers], lp.vert) for lp in f.loops]
        pieces, cut = [whole], False
        for void in voids:
            now = []
            for poly in pieces:
                parts = _outside(poly, void)
                cut = cut or parts is not None
                now += [poly] if parts is None else parts
            pieces = now
        if not cut:
            continue
        slot, smooth = f.material_index, f.smooth
        made = [([c[2] or bm.verts.new(c[0]) for c in poly], poly) for poly in pieces]
        bm.faces.remove(f)
        for verts, poly in made:
            try:
                g = bm.faces.new(verts)
            except ValueError:
                continue
            g.material_index, g.smooth = slot, smooth
            for lp, c in zip(g.loops, poly):
                for u, p in zip(layers, c[1]):
                    lp[u].uv = (p.x, p.y)


def boxes_less(boxes, voids):
    """Boxes that stop you, with the rooms taken out of them. A slope is left as it is: keep rooms clear of the building's own."""
    out = []
    for lo, hi, *slope in boxes:
        parts = [(tuple(lo), tuple(hi))]
        for vlo, vhi in voids if not slope else ():
            now = []
            for a, b in parts:
                if any(b[k] <= vlo[k] + 1e-4 or a[k] >= vhi[k] - 1e-4 for k in range(3)):
                    now.append((a, b))
                    continue
                a, b = list(a), list(b)
                for k in (2, 0, 1):  # floors and roofs stay whole, walls go between them
                    if a[k] < vlo[k] - 1e-4:
                        now.append((tuple(a), tuple(vlo[k] if j == k else b[j] for j in range(3))))
                        a[k] = vlo[k]
                    if b[k] > vhi[k] + 1e-4:
                        now.append((tuple(vhi[k] if j == k else a[j] for j in range(3)), tuple(b)))
                        b[k] = vhi[k]
            parts = now
        out += [(a, b, *slope) for a, b in parts]
    return out


def rects_less(rect, holes):
    """(x0, x1, y0, y1) less some openings, as rectangles."""
    parts = [rect]
    for hx0, hx1, hy0, hy1 in holes:
        now = []
        for x0, x1, y0, y1 in parts:
            a0, a1, b0, b1 = max(x0, hx0), min(x1, hx1), max(y0, hy0), min(y1, hy1)
            if a0 >= a1 - 1e-4 or b0 >= b1 - 1e-4:
                now.append((x0, x1, y0, y1))
                continue
            now += [q for q in ((x0, x1, y0, b0), (x0, x1, b1, y1), (x0, a0, b0, b1), (a1, x1, b0, b1)) if q[1] - q[0] > 1e-3 and q[3] - q[2] > 1e-3]
        parts = now
    return parts


# -- a building's own numbers, without drawing it (a room must not make the building's colours: they are not on its sheet) ---------

def roof_end(z, hy, reach, rise, top=0.0):
    """Where landmarks._hip ends, from the same numbers it is given (`top`: its second, the half depth)."""
    return P.eave_for(z, hy, hy + reach, rise, top=top) + rise


def storey_windows(half, nx, ny, z, h, door=None, win=(0.72, 0.5), at=(0, 0)):
    """The lattices of one landmarks._storey, for the paper inside."""
    (hx, hy), (cx, cy) = half, at
    bx, by, out = 2 * hx / nx, 2 * hy / ny, []
    for i in range(nx):
        for side, y, face in (('F', cy - hy + 0.05, 0), ('B', cy + hy - 0.05, 180)):
            if not (door == side and i == nx // 2):
                out.append([cx - hx + bx * (i + 0.5), y, z + h * 0.48, bx * win[0], h * win[1], face])
    for j in range(ny):
        for x, face in ((cx + hx - 0.05, 90), (cx - hx + 0.05, -90)):
            out.append([x, cy - hy + by * (j + 0.5), z + h * 0.48, by * win[0], h * win[1], face])
    return out


# -- a house ------------------------------------------------------------------------------------------------------------

class House:
    """What is cut out of a building and what is built into it. Every call below adds to the open building (what is cut, what one
    stands on) and to the room of the wing begun last (what is seen). `furnish` is a list, one function a wing: furnish(h, r).

    set_: the kit's set the closed building is in ('ember', 'redland'...; None: the shared kit). wall: from the outer face of the
    walls to your rooms. frame: the first letters of the timber in the closed model that doors are framed with."""

    def __init__(self, name, set_, frame='timber', wall=0.26):
        set_ = None if set_ in ('country', 'frost', 'places', 'soul', 'willow') else set_  # modules of the shared kit, no sets of their own: their open buildings would never be made
        self.name, self.set, self.frame, self.wall = name, set_, frame, wall
        self.voids, self.cols, self.windows, self.wings, self.furnish = [], [], [], [], []
        self.landed = []  # how high the landings are: a flight that starts on one hangs over the room
        self.mend = lambda m, cols: cols  # what must be put right on the closed model's way in; gives back what stops you

    def wing(self, use, entry=None, hours=None):
        """Begins a wing: all that is added after this is its. entry: (x, y, z) where one comes in from the wing before, on the
        floor; a wing with a door outside (`way_in`) has none. hours: (from, until); none: always open."""
        self.wings.append({'use': use, 'entry': entry, 'hours': hours, 'doors': [], 'spaces': [], 'shafts': [], 'draws': [], 'levels': []})

    def way_in(self, x, y, z, w, h, face=0, step=1.8, leaf='', wall=None):
        """A door outside: the middle of its sill on the wall's outer face. face: 0 the front, 90 the +x side, 180 the back, 270 the
        -x side. step: how far out one can stand before it. leaf: '' a pair of doors, 'single', or 'none' for an open way.
        wall: how thick the wall is just here, where it is not the house's."""
        self.wings[-1]['doors'].append({'x': x, 'y': y, 'z': z, 'w': w, 'h': h, 'face': face, 'step': step, 'leaf': leaf, 'wall': self.wall if wall is None else wall})
        self.voids.append(self._through(self.wings[-1]['doors'][-1], -w / 2, w / 2, -0.45, self.wings[-1]['doors'][-1]['wall'] + 0.001, 0, h))

    @staticmethod
    def _through(d, a, b, out, inn, z0, z1):
        """A box at a door: a to b along the wall, `out` to `inn` through it (inwards), z0 to z1 from its sill."""
        ox, oy = {0: (0, 1), 90: (-1, 0), 180: (0, -1), 270: (1, 0)}[d['face']]
        xs, ys = ((a, b), sorted((out * oy, inn * oy))) if oy else (sorted((out * ox, inn * ox)), (a, b))
        return (d['x'] + xs[0], d['y'] + ys[0], d['z'] + z0), (d['x'] + xs[1], d['y'] + ys[1], d['z'] + z1)

    def _draw(self, f):
        self.wings[-1]['draws'].append(f)

    # .. what is cut

    def space(self, x0, x1, y0, y1, z0, z1, wall=WALLS, floor='wood', ceiling=True, wells=(), shafts=(), gaps=(), dado=None, dark=False):
        """A hollow with its walls' inner faces, its floor and its ceiling. wells: openings in the floor, shafts: in the ceiling,
        (x0, x1, y0, y1). gaps: openings in its outer walls, (side 'FBLR', middle, sill, width, height); a `way_in`'s is made
        for you: call that first. floor: 'wood', 'stone', 'earth' or None. dado: a material for the lowest metre."""
        self.voids.append(((x0, y0, z0 - (0.025 if floor else 0)), (x1, y1, z1 + 0.04)))  # past the ceiling's boards and under the floor's: nothing of the old may lie in one plane with them
        self.wings[-1]['spaces'].append(((x0, y0, z0), (x1, y1, z1)))
        self.wings[-1]['levels'].append((round(z0, 2), round(min(z1, z0 + 3.2), 2)))
        gaps = list(gaps)
        for d in self.wings[-1]['doors']:
            side, off, at, lo, hi = {0: ('F', d['y'] + d['wall'] - y0, d['x'], x0, x1), 180: ('B', d['y'] - d['wall'] - y1, d['x'], x0, x1),
                                     90: ('R', d['x'] - d['wall'] - x1, d['y'], y0, y1), 270: ('L', d['x'] + d['wall'] - x0, d['y'], y0, y1)}[d['face']]
            if abs(off) < 0.06 and lo < at < hi and z0 - 0.01 <= d['z'] < z1:
                gaps.append((side, at, d['z'], d['w'], d['h']))

        def draw(r):
            for side, a0, a1 in (('F', x0, x1), ('B', x0, x1), ('L', y0, y1), ('R', y0, y1)):
                holes = [(c - w / 2, c + w / 2, z, z + h) for s, c, z, w, h in gaps if s == side]
                bands = [(z0, z0 + 1.0, mat(dado)), (z0 + 1.0, z1, mat(wall))] if dado else [(z0, z1, mat(wall))]
                for za, zb, what in bands:
                    for a, b, c, d in rects_less((a0, a1, za, zb), holes):
                        at = {'F': lambda u, v: (u, y0, v), 'B': lambda u, v: (u, y1, v), 'L': lambda u, v: (x0, u, v), 'R': lambda u, v: (x1, u, v)}[side]
                        r.m.add([at(a, c), at(b, c), at(b, d), at(a, d)], [(0, 1, 2, 3)], what, smooth=False, hint={'F': (0, 1, 0), 'B': (0, -1, 0), 'L': (1, 0, 0), 'R': (-1, 0, 0)}[side])
            for q in rects_less((x0, x1, y0, y1), wells) if floor else ():
                a, b, c, d = q
                r.m.add([(a, c, z0 - 0.03), (b, c, z0 - 0.03), (b, d, z0 - 0.03), (a, d, z0 - 0.03)], [(0, 1, 2, 3)], r.dark['X'], smooth=False, hint=(0, 0, 1))  # nothing shows between the boards
                R.floor(r, *q, z0, floor)
            if ceiling:
                boards(r, (x0, x1, y0, y1), z1, shafts, beams=not dark)
        self._draw(draw)

    def shaft(self, x0, x1, y0, y1, z0, z1, wall=WALLS):
        """The way of a stair through a thickness (a floor, the loft between two storeys): cut, and boarded on its four sides."""
        self.voids.append(((x0, y0, z0), (x1, y1, z1 + 0.02)))  # and past the floor it comes up in, or that floor would lie over the stair
        self.wings[-1]['shafts'].append(((x0, y0, z0), (x1, y1, z1)))
        t = 0.08
        self.cols += [((x0 - t, y0 - t, z0), (x0, y1 + t, z1)), ((x1, y0 - t, z0), (x1 + t, y1 + t, z1)), ((x0, y0 - t, z0), (x1, y0, z1)), ((x0, y1, z0), (x1, y1 + t, z1))]

        def draw(r):
            for v, hint in (([(x0, y0), (x1, y0)], (0, 1, 0)), ([(x0, y1), (x1, y1)], (0, -1, 0)), ([(x0, y0), (x0, y1)], (1, 0, 0)), ([(x1, y0), (x1, y1)], (-1, 0, 0))):
                (ax, ay), (bx, by) = v
                r.m.add([(ax, ay, z0), (bx, by, z0), (bx, by, z1), (ax, ay, z1)], [(0, 1, 2, 3)], mat(wall), smooth=False, hint=hint)
        self._draw(draw)

    def shaft_round(self, parts, z0, z1, wall=WALLS):
        """The way of a stair that turns: several openings (x0, x1, y0, y1) that touch, boarded round the outside of them all.
        Give the same openings as `shafts` of the room below and `wells` of the room above."""
        t, sides = 0.08, []
        for k, (x0, x1, y0, y1) in enumerate(parts):
            self.voids.append(((x0, y0, z0), (x1, y1, z1 + 0.02)))
            self.wings[-1]['shafts'].append(((x0, y0, z0), (x1, y1, z1)))
            for axis, q, a, b, out in ((0, x0, y0, y1, -1), (0, x1, y0, y1, 1), (1, y0, x0, x1, -1), (1, y1, x0, x1, 1)):
                left = [(a, b)]
                for j, o in enumerate(parts):  # not where the next opening goes on
                    near, far, c, d = (o[0], o[1], o[2], o[3]) if axis == 0 else (o[2], o[3], o[0], o[1])
                    if j != k and near - 1e-4 < q + out * 0.01 < far + 1e-4:
                        left = [(u, v) for p, r in left for u, v in ((p, min(r, c)), (max(p, d), r)) if v - u > 1e-3]
                sides += [(axis, q, u, v, out) for u, v in left]
        for axis, q, u, v, out in sides:
            lo, hi = sorted((q, q + out * t))
            self.cols.append(((lo, u, z0), (hi, v, z1)) if axis == 0 else ((u, lo, z0), (v, hi, z1)))

        def draw(r):
            for axis, q, u, v, out in sides:
                pts = [(q, u, z0), (q, v, z0), (q, v, z1), (q, u, z1)] if axis == 0 else [(u, q, z0), (v, q, z0), (v, q, z1), (u, q, z1)]
                r.m.add(pts, [(0, 1, 2, 3)], mat(wall), smooth=False, hint=(-out, 0, 0) if axis == 0 else (0, -out, 0))
        self._draw(draw)

    # .. what one stands on

    def slab(self, x0, x1, y0, y1, z, holes=(), thick=0.33):
        """A floor to stand on where the closed building has nothing solid (a loft over the storey below). z: its top."""
        self.cols += [((a, c, z - thick), (b, d, z)) for a, b, c, d in rects_less((x0, x1, y0, y1), holes)]

    def stairs(self, axis, lane, start, end, z0, z1, rails=(-1, 1), woods='brown'):
        """One straight flight along 'x' or 'y' from `start` to `end` (either way), `lane` its two sides across. rails: which
        sides (-1 the lower, 1 the higher coordinate) are open and get one. Refuses what a walker could not climb.
        One that starts on a landing (`landing` first, then the flight) is not boxed in: its underside follows the steps."""
        if z1 < z0:  # given from its head: the same flight from its foot
            start, end, z0, z1 = end, start, z1, z0
        long, high, s = abs(end - start), z1 - z0, 1 if end > start else -1
        n = math.ceil(high / 0.2)
        run, rise = long / n, high / n
        if math.degrees(math.atan2(rise, run)) > STEEP + 0.01:
            raise RuntimeError(f'insides.py: {self.name}: a stair of {math.degrees(math.atan2(rise, run)):.1f} degrees; {high / math.tan(math.radians(STEEP)):.2f} m long would do')
        if lane[1] - lane[0] < BODY + 0.3:
            raise RuntimeError(f'insides.py: {self.name}: a stair {lane[1] - lane[0]:.2f} m wide is too narrow')
        a, b = sorted((start - s * run, end))
        lo, hi = ((a, lane[0], z0), (b, lane[1], z1)) if axis == 'x' else ((lane[0], a, z0), (lane[1], b, z1))
        k, name = (0 if axis == 'x' else 1), ('rampx' if axis == 'x' else 'ramp') + ('' if s > 0 else '-')
        hung = any(abs(z0 - z) < 0.01 for z in self.landed)
        cuts = [0.0, *([2.1 / high + (1 - 2.1 / high) * j / max(1, math.ceil((high - 2.1) / 1.2)) for j in range(math.ceil((high - 2.1) / 1.2))] if high > 2.6 else []), 1.0]
        if hung:
            cuts = [j / math.ceil(high / 0.5) for j in range(math.ceil(high / 0.5) + 1)]
        for u, v in zip(cuts, cuts[1:]):  # one slope in lengths, each no lower than its foot: past head height one walks under the stair
            ends = sorted(((start - s * run) + (end - start + s * run) * w for w in (u, v)))
            self.cols.append((tuple(ends[0] if j == k else lo[j] if j < 2 else z0 + high * u for j in range(3)), tuple(ends[1] if j == k else hi[j] if j < 2 else z0 + high * v for j in range(3)), name))
        for side in rails:  # a rail stops you all the way up
            q = lane[side > 0]
            for k in range(4):
                u0, u1 = sorted((start + (end - start) * k / 4, start + (end - start) * (k + 1) / 4))
                zt = z0 + high * (k + 1) / 4
                self.cols.append(((u0, q - 0.04, zt - high / 4), (u1, q + 0.04, zt + 0.85)) if axis == 'x' else ((q - 0.04, u0, zt - high / 4), (q + 0.04, u1, zt + 0.85)))

        def draw(r):
            m, tread, dark = r.m, getattr(r, woods), r.dark
            across, along = ('Y', 'X') if axis == 'x' else ('X', 'Y')

            def pt(u, q, z):
                return (u, q, z) if axis == 'x' else (q, u, z)

            def box(u0, u1, q0, q1, za, zb, what):
                u0, u1 = sorted((u0, u1))
                m.box(pt(u0, q0, za), pt(u1, q1, zb), what)
            for k in range(n):
                u, z = start + s * k * run, z0 + (k + 1) * rise
                box(u - s * 0.03, u + s * (run + 0.01), lane[0], lane[1], z - 0.05, z, tread[across])
                box(u + s * (run - 0.02), u + s * run, lane[0] + 0.02, lane[1] - 0.02, z - rise, z - 0.05, dark[across])
            for q in (lane[0] + 0.03, lane[1] - 0.03):
                m.strut(pt(start - s * 0.1, q, z0 - 0.02), pt(end, q, z1 - 0.12), 0.06, 0.26, dark[along])
            if hung:
                under = [(start, z0), (end, z1 - 0.1), (end, z1 - 0.3), (start, z0 - 0.2)]
                for side in (-1, 1):
                    q = lane[side > 0] - side * 0.05
                    m.add([pt(u, q, z) for u, z in under], [(0, 1, 2, 3)], tread[along], smooth=False, hint=pt(0, side, 0))
                m.add([pt(u, q, z) for u, z in under[2:] for q in lane], [(0, 1, 3, 2)], tread[along], smooth=False, hint=(0, 0, -1))
            else:
                far = 2.1 / high if high > 2.6 else 1.0  # boarded in as far as it stops you: past that one walks under it
                e, top = start - s * run + (end - start + s * run) * far, z0 + high * far - 0.1
                for side in rails:
                    q = lane[side > 0] - side * 0.05
                    m.add([pt(start, q, z0), pt(e, q, z0), pt(e, q, top)], [(0, 1, 2)], tread[along], smooth=False, hint=pt(0, side, 0))
                m.add([pt(e, lane[0], z0), pt(e, lane[1], z0), pt(e, lane[1], top), pt(e, lane[0], top)], [(0, 1, 2, 3)], tread[across], smooth=False, hint=pt(s, 0, 0))
                m.add([pt(start, lane[0], z0), pt(e, lane[0], z0), pt(e, lane[1], z0), pt(start, lane[1], z0)], [(0, 1, 2, 3)], tread[along], smooth=False,
                      hint=(0, 0, -1))
            for side in rails:
                q = lane[side > 0]
                for k in range(0, n + 1, 4):
                    u, z = start + s * k * run, z0 + k * rise
                    box(u - 0.03, u + 0.03, q - 0.03, q + 0.03, z, z + 0.9, dark['Z'])
                m.strut(pt(start, q, z0 + 0.88), pt(end, q, z1 + 0.88), 0.07, 0.06, dark[along])
        self._draw(draw)

    def landing(self, x0, x1, y0, y1, z, rails=''):
        """A floor between two flights, on posts. rails: its open sides ('F' the low y, 'B', 'L' the low x, 'R')."""
        self.landed.append(z)
        self.cols.append(((x0, y0, z - 0.2), (x1, y1, z)))

        def draw(r):
            R.floor(r, x0, x1, y0, y1, z)
            r.m.box((x0, y0, z - 0.2), (x1, y1, z - 0.02), r.dark['X'])
        self._draw(draw)
        for side in rails:
            self.rail(*{'F': ((x0, y0), (x1, y0)), 'B': ((x0, y1), (x1, y1)), 'L': ((x0, y0), (x0, y1)), 'R': ((x1, y0), (x1, y1))}[side], z)

    def rail(self, a, b, z):
        """A rail along an edge one could fall over, straight along x or y."""
        self.cols.append(((min(a[0], b[0]) - 0.04, min(a[1], b[1]) - 0.04, z), (max(a[0], b[0]) + 0.04, max(a[1], b[1]) + 0.04, z + 0.95)))
        self._draw(lambda r: P.railing(r.m, a, b, z, r.dark, height=0.9, posts=max(1, round((abs(a[0] - b[0]) + abs(a[1] - b[1])) / 1.6)), post=0.04))

    def rails_round(self, x0, x1, y0, y1, z, open_side):
        """Rails round an opening in a floor, but for the side(s) its stair comes up at."""
        for side, a, b in (('F', (x0, y0), (x1, y0)), ('B', (x0, y1), (x1, y1)), ('L', (x0, y0), (x0, y1)), ('R', (x1, y0), (x1, y1))):
            if side not in open_side:
                self.rail(a, b, z)

    # .. walls, doors and hallways within

    def wall_x(self, x0, x1, y, z0, z1, gaps=(), what=WALLS):
        """A wall along x at y; gaps: doorways (middle, width) or (middle, width, height)."""
        self._partition('x', x0, x1, y, z0, z1, gaps, what)

    def wall_y(self, y0, y1, x, z0, z1, gaps=(), what=WALLS):
        self._partition('y', y0, y1, x, z0, z1, gaps, what)

    def _partition(self, axis, a0, a1, q, z0, z1, gaps, what):
        gaps, t = sorted((g[0], g[1], g[2] if len(g) > 2 else 2.3) for g in gaps), 0.06

        def box(a, b, za, zb, out=0.0):
            return ((a, q - t - out, za), (b, q + t + out, zb)) if axis == 'x' else ((q - t - out, a, za), (q + t + out, b, zb))

        def draw(r):
            m, grain, at = r.m, r.dark['X' if axis == 'x' else 'Y'], a0
            for c, w, h in [*gaps, (None, 0, 0)]:
                end = a1 if c is None else c - w / 2
                if end - at > 0.02:
                    lo, hi = box(at, end, z0, z1)
                    m.box(lo, hi, mat(what), skip=('bottom', 'top'))
                    r.cols.append([*lo, *hi])
                    m.box(*box(at, end, z0, z0 + 0.14, 0.015), grain, skip=('bottom',))
                if c is None:
                    break
                if z1 - z0 - h > 0.05:
                    lo, hi = box(end, c + w / 2, z0 + h, z1)
                    m.box(lo, hi, mat(what), skip=('top',))
                    r.cols.append([*lo, *hi])
                for s in (-1, 1):
                    m.box(*box(c + s * w / 2 - 0.06, c + s * w / 2 + 0.06, z0, z0 + h, 0.035), r.dark['Z'], skip=('bottom',))
                m.box(*box(c - w / 2 - 0.14, c + w / 2 + 0.14, z0 + h, z0 + h + 0.14, 0.045), grain)
                at = c + w / 2
        self._draw(draw)

    def leaf(self, x, y, z, face, w=0.95, h=2.2):
        """A door leaf standing open flat against a wall: its middle at the foot, and the way it looks. Nobody bumps into it."""
        def draw(r):
            M = r.at(x, y, z, face)
            r.m.box((-w / 2, -0.05, 0.04), (w / 2, 0, h), r.brown['Z'], M=M)
            for zz in (0.12, h * 0.45, h - 0.2):
                r.m.box((-w / 2, -0.065, zz), (w / 2, -0.05, zz + 0.1), r.dark['X'], M=M)
            r.m.box((w / 2 - 0.16, -0.085, h * 0.42), (w / 2 - 0.1, -0.05, h * 0.42 + 0.14), mat('kitBronze'), M=M)
        self._draw(draw)

    def hallway(self, x0, x1, y0, y1, z0, z1, cloth='kitCloth7a3b34', edge='kitClotha8864a', lamps=5.0, paper='#efe2c0', posts=3.0):
        """What makes a passage a hallway: a runner down its middle, flat posts along both walls with a beam over each pair, and a
        lamp between every second pair. Its walls are `wall_x`, `wall_y` or the room's own; keep it 1.8 m wide or more."""
        def draw(r):
            along_x = x1 - x0 > y1 - y0
            a0, a1, b0, b1 = (x0, x1, y0, y1) if along_x else (y0, y1, x0, x1)

            def box(u0, u1, v0, v1, za, zb, what, **more):
                r.m.box((u0, v0, za) if along_x else (v0, u0, za), (u1, v1, zb) if along_x else (v1, u1, zb), what, **more)
            mid, half = (b0 + b1) / 2, min(0.6, (b1 - b0) / 2 - 0.4)
            box(a0 + 0.3, a1 - 0.3, mid - half, mid + half, z0 + 0.012, z0 + 0.026, mat(edge), skip=('bottom',))
            box(a0 + 0.42, a1 - 0.42, mid - half + 0.12, mid + half - 0.12, z0 + 0.02, z0 + 0.032, mat(cloth), skip=('bottom',))
            n = max(1, round((a1 - a0) / posts))
            for k in range(1, n):
                u = a0 + (a1 - a0) * k / n
                box(u - 0.09, u + 0.09, b0, b1, z1 - 0.3, z1, r.dark['Y' if along_x else 'X'], skip=('top',))
            k = max(1, round((a1 - a0) / lamps))
            for i in range(k):
                u = a0 + (a1 - a0) * (i + 0.5) / k
                lamp(r, *((u, mid) if along_x else (mid, u)), z1, drop=max(0.5, (z1 - z0 - 3.0) / 0.35), reach=min(8.0, lamps + 1.5), paper=paper)
        self._draw(draw)

    # .. the two models

    def closed(self, spec, lod):
        w, d, extra = row_of(self.name, self.set)
        return L.RECIPES[extra['land']](dict(spec, **extra), lod)

    def opened(self, spec, lod=0):
        m, sk = self.closed(spec, lod)
        if lod == 2:
            return m, sk
        sk = dict(sk, cols=self.mend(m, [list(c) for c in sk['cols']]))
        carve(m, self.voids)
        frame = {q.name[-1]: q for q in m.mats if q.name.startswith(self.frame)}
        doors, insides_ = [d for g in self.wings for d in g['doors']], []
        for d in doors:
            along = frame['Y' if d['face'] % 180 else 'X']
            for s in (-1, 1):
                m.box(*self._through(d, s * d['w'] / 2 - 0.06, s * d['w'] / 2 + 0.06, -0.1, d['wall'] + 0.03, 0, d['h']), frame['Z'], skip=('bottom',))
            m.box(*self._through(d, -d['w'] / 2 - 0.12, d['w'] / 2 + 0.12, -0.12, d['wall'] + 0.05, d['h'] - 0.015, d['h'] + 0.16), along)
        for k, g in enumerate(self.wings):
            within = []
            for (a, b), high in [(q, 0.0) for q in g['spaces']] + [(q, 0.35) for q in g['shafts']]:  # a stair's way reaches into the rooms at its ends
                a, b = [*a[:2], a[2] - high], [*b[:2], b[2] + high]
                for d in g['doors'] if not high else ():
                    p, q = self._through(d, -d['w'] / 2, d['w'] / 2, 0, d['wall'] + 0.1, 0, 1)
                    if all(p[j] < b[j] and q[j] > a[j] for j in range(3)):  # the room its door opens into goes out to the sill
                        a[:2], b[:2] = [min(a[j], p[j]) for j in (0, 1)], [max(b[j], q[j]) for j in (0, 1)]
                within.append({n: round(v, 3) for n, v in zip(('x0', 'y0', 'z0', 'x1', 'y1', 'z1'), (*a, *b))})
            one = {'room': k, 'use': g['use'], 'within': within, 'doors': [{n: round(v, 3) if isinstance(v, float) else v for n, v in d.items() if n != 'wall'} for d in g['doors']]}
            if not g['doors']:
                one.update(joined=True, entry=dict(zip('xyz', (round(v, 3) for v in g['entry']))))
            if g['hours']:
                one.update({'from': g['hours'][0], 'until': g['hours'][1]})
            insides_.append(one)
        hollow = [self._through(d, -d['w'] / 2, d['w'] / 2, -0.45, d['wall'], 0, d['h']) for d in doors] + [v for g in self.wings for v in (*g['spaces'], *g['shafts'])]
        z = doors[0]['z']
        storeys = sorted({round(v[0][2], 3) for g in self.wings for v in g['spaces'] if v[0][2] >= z - 0.01})
        return m, dict(sk, cols=boxes_less(sk['cols'], hollow) + self.cols, insides=insides_,
                       doors=[{n: round(d[n], 3) for n in 'xyzwh'} for d in doors], storeys=storeys, windows=[[round(q, 3) for q in v] for v in self.windows])

    def room(self, spec):
        r, g = Room(spec['name'], spec['seed']), self.wings[spec['wing']]
        near = [v for v in self.windows if any(all(a[j] - 0.4 < v[j] < b[j] + 0.4 for j in range(3)) for a, b in g['spaces'])]
        R.windows(r, {'windows': near}, kits.Look(1))
        for draw in g['draws']:
            draw(r)
        self.furnish[spec['wing']](self, r)
        spec['levels'] = sorted(set(g['levels']))  # build.py's pictures cut it open at these
        return r


def boards(r, rect, z, holes=(), beams=True):
    """A ceiling with openings: boards, and beams under them."""
    for x0, x1, y0, y1 in rects_less(rect, holes):
        r.m.box((x0, y0, z), (x1, y1, z + 0.03), r.brown['X'], skip=('top',))  # as in the houses: the walls' planking shows wide dark joints when it lies flat
    x0, x1, y0, y1 = rect
    n = max(2, round((y1 - y0) / 1.8))
    for k in range(1, n) if beams else ():
        y = y0 + (y1 - y0) * k / n
        for a, b, _, _ in rects_less((x0, x1, y - 0.08, y + 0.08), [(h[0], h[1], y - 0.2, y + 0.2) for h in holes if h[2] - 0.1 < y < h[3] + 0.1]):
            if b - a < 0.5:
                continue  # a stump left between an opening and the wall
            r.m.box((a, y - 0.08, z - 0.2), (b, y + 0.08, z), r.dark['X'], skip=('top',))


# -- what build.py and rooms.py ask --------------------------------------------------------------------------------------

def row_of(name, set_):
    """A closed building's own row: its size and what its recipe is given."""
    import country
    import frost
    import places
    import soul
    import willow
    rows = importlib.import_module(set_).BUILDINGS if set_ else [*L.LANDMARKS, *country.BUILDINGS, *places.BUILDINGS, *willow.BUILDINGS, *soul.BUILDINGS, *frost.BUILDINGS]
    return next((w, d, x) for n, w, d, x in rows if n == name)


def houses():
    found = [importlib.import_module(os.path.basename(f)[:-3]) for f in sorted(glob.glob(os.path.join(HERE, 'in_*.py')))]
    return [h for m in found for h in (getattr(m, 'HOUSES', None) or [m.HOUSE])]  # one file may hold a whole sect's


def opened(set_):
    """The open buildings of a set (None: the shared kit), as build.py's rows."""
    out = []
    for h in houses():
        if h.set == set_:
            w, d, extra = row_of(h.name, set_)
            out.append(('land', h.name + 'Open', w, d, 1, 0, dict(extra, land='insides', open=True, base=h.name)))
    return out


def rooms():
    """Every room, all in the shared kit: they wear its colours."""
    return [('room', f'{h.name}Room{k}', *row_of(h.name, h.set)[:2], 1, 0, {'room': 'house', 'base': h.name, 'plan': g['use'], 'wing': k}) for h in houses() for k, g in enumerate(h.wings)]


def of(spec):
    return next(h for h in houses() if h.name == spec['base'])


L.RECIPES['insides'] = lambda spec, lod=0: of(spec).opened(spec, lod)
