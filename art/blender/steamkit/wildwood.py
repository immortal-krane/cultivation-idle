"""The two great forests' own. The Myriad Venom Jungle: the Mother Tree with halls in its branches, the coiled idol, the gate
the vines have had, pens for beasts, venom pools, the hanging garden, a nest, and a hollow tree something lives in. The
Southern Wilds: the Elder of All Trees, the red cord, the beast ancestor's idol, a watcher's platform, the stockade of
Redcord Watch, a ring of stones, and the eldest tree's stump.
Unity puts them out by the regions' plans (Regions/venomJungle.json, Regions/southernWilds.json); the trees that grow there by
the thousand are in trees.py.

All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground.
"""
import math
import bmesh

from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import landmarks as L
import gathering as G
import memorial
from rind import Rind
from soul import _begin as _start

JUNGLE = ('#3f6f35', '#4f813a', '#659445')
GOLDEN = ('#8c8a2c', '#a99a30', '#c4b13c')
WISTERIA = ('#8a63ad', '#a27cc4', '#bb9ad6')
BARK, OLD_BARK = '#7c6a4e', '#8b7a5a'
MOSS, STONE, RED, BONE = '#6f7f4c', '#8b8f80', '#a8322a', '#d9cfb4'
UP = Vector((0, 0, 1))


def _begin(spec, lod):
    look, m, rnd = _start(spec, lod)
    look.frame = P.timber('#8a5a34')
    look.tile = spec.get('tile') or '#3f7d68'  # green roofs, here and nowhere else
    return look, m, rnd


def _leaf(tones):
    return [P.flat(c, name='woodLeaf' + c[1:]) for c in tones]


def _bark(hexcol=BARK):
    return P.flat(hexcol, name='woodBark' + hexcol[1:], bands=True)


def _rock():
    return P.flat(STONE, name='woodStone', bands=True)


def _solid(m, cols, lo, hi, mat, **more):
    m.box(lo, hi, mat, **more)
    cols.append((lo, hi))


# -- growing things ---------------------------------------------------------------------------------------------------

def _crown(m, rnd, c, r, leaf, lod):
    """One flat heap of leaves at a bough's end: dark under, clumps over it, and sprays all round so its edge is never smooth."""
    c = Vector(c)
    P.ball(m, tuple(c - UP * 0.15), r * 0.82, leaf[0], n=(9, 7, 6)[lod], rings=(5, 4, 3)[lod], squash=(1, 1, 0.45))
    if lod == 2:
        P.ball(m, tuple(c + UP * r * 0.2), r * 0.62, leaf[1], n=6, rings=3, squash=(1, 1, 0.5))
        return
    for j in range(5 if lod == 0 else 3):
        a, q = j * (1.257 if lod == 0 else 2.09) + c.x, r * rnd.uniform(0.4, 0.62)
        P.ball(m, tuple(c + Vector((q * math.cos(a), q * math.sin(a), 0.2 * r * rnd.uniform(0.4, 1.2)))), r * rnd.uniform(0.36, 0.48), leaf[1 + j % 2], n=7 if lod == 0 else 6, rings=4 if lod == 0 else 3, squash=(1, 1, 0.66))
    count = 58 if lod == 0 else 20
    for j in range(count):
        a, up = j * 2.399, 1 - 1.5 * (j + 0.5) / count
        flat = math.sqrt(max(0, 1 - up * up))
        d = Vector((flat * math.cos(a), flat * math.sin(a), up * 0.5))
        at = c + Vector((d.x * r * 0.84, d.y * r * 0.84, d.z * r * 0.95 + 0.1))
        s = Vector((-math.sin(a), math.cos(a), rnd.uniform(-0.3, 0.3)))
        far = at + Vector((d.x, d.y, d.z * 0.6 + rnd.uniform(-0.25, 0.3))) * r * rnd.uniform(0.3, 0.45) - UP * 0.12 * r / 3
        w = r * rnd.uniform(0.13, 0.19) * (1 if lod == 0 else 1.5)
        mid = at.lerp(far, 0.45) + UP * 0.04 * r
        m.add([tuple(at), tuple(mid - s * w), tuple(far), tuple(mid + s * w)], [(0, 1, 2, 3)], leaf[j % 3], smooth=False, hint=tuple(d + UP * 0.6))


def _drapes(m, rnd, c, r, count, lod, tones=WISTERIA, long_=(1.6, 3.6)):
    """Flower trusses let down from a crown's edge: each a long drop, wide at its head and thin at its foot."""
    mats = _leaf(tones)
    for j in range(count if lod == 0 else count // 2 if lod == 1 else count // 4):
        a, q = rnd.uniform(0, 6.283), r * rnd.uniform(0.45, 1.0)
        p = Vector(c) + Vector((q * math.cos(a), q * math.sin(a), -0.12 * r))
        deep, w = rnd.uniform(*long_), rnd.uniform(0.24, 0.42) * (1, 1.5, 2.4)[lod]
        for turn in (a, a + 1.6) if lod == 0 else (a,):
            s = Vector((-math.sin(turn), math.cos(turn), 0)) * w
            m.add([tuple(p - s * 0.6), tuple(p - s - UP * deep * 0.28), tuple(p - UP * deep), tuple(p + s - UP * deep * 0.28), tuple(p + s * 0.6)], [(0, 1, 2, 3, 4)], mats[j % 3], smooth=False, hint=(math.cos(turn), math.sin(turn), 0.1))


def _vines(m, rnd, c, r, count, lod, long_=(3, 8)):
    if lod:
        return
    vine, leaf = P.flat('#56753a', name='woodVine'), _leaf(JUNGLE)[2]
    for _ in range(count):
        a, q = rnd.uniform(0, 6.283), r * rnd.uniform(0.5, 0.9)
        v, deep = Vector(c) + Vector((q * math.cos(a), q * math.sin(a), -0.2)), rnd.uniform(*long_)
        sway = Vector((rnd.uniform(-0.6, 0.6), rnd.uniform(-0.6, 0.6), 0))
        m.tube([(tuple(v), 0.06), (tuple(v - UP * deep * 0.5 + sway), 0.05), (tuple(v - UP * deep), 0.03)], vine, n=3, smooth=True, side_ref=(1, 0, 0))
        for k in range(4):
            at = v - UP * deep * (0.2 + 0.2 * k) + sway * 0.6
            m.add([tuple(at + Vector((-0.25, 0, 0))), tuple(at + Vector((0, 0.1, -0.55))), tuple(at + Vector((0.25, 0, 0)))], [(0, 1, 2)], leaf, smooth=False, hint=(0, 1, 0))


def _roots(m, cols, rnd, at, r, count, far, high, bark, lod, skip=(), drawn=None):
    """Roots that come down off a bole like hills: high at the trunk, winding out, gone into the ground. `skip`: bearings (radians,
    from +X) kept clear, with how wide. `drawn(n, a)`: told of each root once it is there, its points from the `n`th on and its bearing."""
    for k in range(count):
        a = 2 * math.pi * k / count + rnd.uniform(-0.2, 0.2)
        if any(abs((a - b + math.pi) % (2 * math.pi) - math.pi) < w for b, w in skip):
            continue
        reach, top, bend, run = far * rnd.uniform(0.75, 1.1), high * rnd.uniform(0.75, 1.15), rnd.uniform(-0.45, 0.45), []
        steps = (6, 4, 3)[lod]
        for j in range(steps + 1):
            t = j / steps
            b = a + bend * t * t + 0.12 * math.sin(5 * t + k)
            q = r * 0.55 + (reach - r * 0.55) * t
            thick = r * (0.44 * (1 - t) ** 1.2 + 0.07)
            run.append(((at[0] + q * math.cos(b), at[1] + q * math.sin(b), top * (1 - t) ** 2.2 + thick * 0.25 - 0.5 * t), thick))
        first = len(m.bm.verts)
        bark.tube(m, run, lod=lod, row=99, furrows=r > 2.5, n=(8, 6, 4)[lod], cap_start=True, cap_end=True, side_ref=(0, 0, 1))
        if drawn:
            drawn(first, a)
        for (p, w), (q, _) in zip(run, run[1:]):
            if p[2] > 0.5:
                x, y, z = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2
                cols.append(((x - w, y - w, -1), (x + w, y + w, z + w * 0.7)))


def _clear(cols, keep):
    """Of some boxes round the middle, what leaves it free for `keep` metres: each drawn in about its own centre, and left out where nothing is left of it."""
    out = []
    for lo, hi in cols:
        x, y, w = (lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (hi[0] - lo[0]) / 2
        while w > 0.6 and math.hypot(max(abs(x) - w, 0), max(abs(y) - w, 0)) < keep:
            w -= 0.1
        if w > 0.6:
            out.append(((x - w, y - w, lo[2]), (x + w, y + w, hi[2])))
    return out


def _bole(m, cols, spine, radii, bark, lod):
    """A trunk through the points of `spine`, as thick at each as `radii` says."""
    bark.tube(m, [(tuple(p), r) for p, r in zip(spine, radii)], lod=lod, n=(16, 10, 7)[lod], cap_end=True, side_ref=(0, 1, 0))
    for (p, r), (q, s) in zip(zip(spine, radii), zip(spine[1:], radii[1:])):
        w = min(r, s) * 0.82
        cols.append(((min(p[0], q[0]) - w, min(p[1], q[1]) - w, p[2]), (max(p[0], q[0]) + w, max(p[1], q[1]) + w, q[2])))


def _boughs(m, rnd, spine, radii, count, start, reach, rise, size, bark, leaf, lod, vines=2, drapes=0, lesser=False):
    """Boughs out of the upper bole, each carrying a heap of leaves; the last heap sits on the head. `lesser`:
    a tree beside a greater one, its leaves drawn with fewer sprays. Returns the line of each bough, for what is hung from it."""
    near, lines = max(lod, 1) if lesser else lod, []
    top = len(spine) - 1
    for k in range(count):
        a, t = k * 2.399 + 0.4, start + (0.97 - start) * k / max(1, count - 1)
        i = min(top - 1, int(t * top))
        p = Vector(spine[i]).lerp(Vector(spine[i + 1]), t * top - i)
        far = reach * (1 - 0.38 * k / count) * rnd.uniform(0.86, 1.1)
        end = p + Vector((math.cos(a), math.sin(a), 0)) * far + UP * rise * rnd.uniform(0.75, 1.2)
        thick = radii[i] * 0.42
        lines.append((p, p.lerp(end, 0.5) + UP * rise * 0.18, end))
        bark.tube(m, [(tuple(p), thick), (tuple(p.lerp(end, 0.5) + UP * rise * 0.18), thick * 0.62), (tuple(end), thick * 0.25)], lod=lod, n=(7, 5, 3)[lod], side_ref=(0, 0, 1))
        r, c = size * (1 - 0.18 * k / count) * rnd.uniform(0.9, 1.1), end + UP * size * 0.15
        _crown(m, rnd, c, r, leaf, near)
        if lod < 2:  # a second heap half way out, or the bough shows bare
            _crown(m, rnd, p.lerp(end, 0.58) + UP * (rise * 0.2 + size * 0.3), r * 0.66, leaf, 1 if near == 0 else 2)
        _vines(m, rnd, c, r, vines, lod)
        if drapes:
            _drapes(m, rnd, c, r, drapes, lod)
    _crown(m, rnd, Vector(spine[-1]) + UP * size * 0.5, size * 1.08, leaf, near)
    return lines


def _along(line, out):
    """The point of a bough that lies `out` metres from its root, as seen from above."""
    for a, b in zip(line, line[1:]):
        go = (b - a).xy.length
        if out <= go:
            return a.lerp(b, out / go)
        out -= go
    raise ValueError('a lamp hung past the end of its bough')


# -- what is built in them ------------------------------------------------------------------------------------------------

def _deck(m, cols, at, r, z, lod, inner=0.0, gaps=()):
    """A round deck of planks on a ring beam, railed but where something comes to it. gaps: (bearing in radians from +X, half width
    in metres)."""
    wood, dark, n = P.flat('#9a7a50', name='woodDeck', bands=True), G.dot('#5f452d'), (24, 14, 8)[lod]
    M = Matrix.Translation((at[0], at[1], 0))
    m.lathe([(0 if not inner else inner, z - 0.02), (r, z), (r, z - 0.3), (0 if not inner else inner, z - 0.32)], wood, n=n, smooth=False, M=M)
    steps = 4 if lod == 2 else max(10, round(r * 1.3))
    for k in range(steps):  # its floor, in boxes that fill the round out to where the rail stops you: four left holes at the rim
        wx, wy = math.cos(math.pi / 2 * (k + 0.5) / steps), math.sin(math.pi / 2 * (k + 0.5) / steps)
        cols.append(((at[0] - r * wx, at[1] - r * wy, z - 0.3), (at[0] + r * wx, at[1] + r * wy, z)))
    if lod == 2:
        return
    posts = round(r * 2.6)
    for k in range(posts):
        a, b = 2 * math.pi * k / posts, 2 * math.pi * (k + 1) / posts
        pa, pb = [(at[0] + (r - 0.16) * math.cos(q), at[1] + (r - 0.16) * math.sin(q)) for q in (a, b)]
        if any(abs(((a + b) / 2 - g + math.pi) % (2 * math.pi) - math.pi) * r < w + 0.45 for g, w in gaps):
            continue
        m.box((-0.07, -0.07, z), (0.07, 0.07, z + 1.0), dark, M=Matrix.Translation((*pa, 0)))
        m.strut((*pa, z + 0.95), (*pb, z + 0.95), 0.09, 0.09, dark)
        if lod == 0:
            m.strut((*pa, z + 0.5), (*pb, z + 0.5), 0.05, 0.05, dark)
        near = math.ceil(math.dist(pa, pb) / 0.8)
        for j in range(near):  # what stops you, close enough together that nobody slips between, and no thicker than the rail needs
            x, y = [c + (e - c) * (j + 0.5) / near for c, e in zip(pa, pb)]
            cols.append(((x - 0.15, y - 0.15, z), (x + 0.15, y + 0.15, z + 1.0)))


def _flight(m, cols, x, y0, z1, wide, lod, way=1):
    """A wooden stair coming down from height z1 at y0, away along Y (way 1) or toward the front (-1), on trestles."""
    wood, dark = P.flat('#9a7a50', name='woodDeck', bands=True), G.dot('#5f452d')
    n = round(z1 / 0.24)
    for k in range(n):
        z, y = z1 - (k + 1) * z1 / n, y0 + way * 0.34 * (k + 0.5)
        lo, hi = (x - wide / 2, y - 0.2, z - 0.09), (x + wide / 2, y + 0.2, z)
        if lod < 2:
            m.box(lo, hi, wood)
        cols.append(((lo[0], lo[1], z - 0.25), hi))
    foot = y0 + way * 0.34 * n
    for s in (-1, 1):
        e = x + s * (wide / 2 + 0.05)
        m.strut((e, y0, z1 - 0.2), (e, foot, -0.2), 0.12, 0.34, dark)
        if lod < 2:
            m.strut((e, y0, z1 + 0.95), (e, foot, 0.95), 0.08, 0.08, dark)
            for j in range(0, n + 1, 5):
                y, z = y0 + way * 0.34 * j, z1 - z1 * j / n
                m.box((e - 0.06, y - 0.06, z - 0.2), (e + 0.06, y + 0.06, z + 1.0), dark)
        for j in (1, 2):
            y, z = y0 + (foot - y0) * j / 3, z1 * (1 - j / 3)
            m.box((e - 0.13, y - 0.13, -1.0), (e + 0.13, y + 0.13, z - 0.2), dark)
        for j in range(4):
            y, z = y0 + (foot - y0) * (j + 0.5) / 4, z1 * (1 - (j + 0.5) / 4)
            cols.append(((e - 0.06, min(y, y) - abs(foot - y0) / 8, z - z1 / 8), (e + 0.06, y + abs(foot - y0) / 8, z + 1.1)))


def _rope_bridge(m, cols, x0, x1, y, z0, z1, lod, sag=0.7, wide=1.8):
    """Planks slung along X from one deck to another, sagging in the middle, with rope on either side."""
    wood, rope = P.flat('#9a7a50', name='woodDeck', bands=True), G.dot('#8f7a4c')
    n = max(4, round(abs(x1 - x0) / 0.8))

    def low(t):
        return z0 + (z1 - z0) * t - 4 * sag * t * (1 - t)
    for k in range(n):
        t = (k + 0.5) / n
        x, z = x0 + (x1 - x0) * t, low(t)
        if lod == 0:
            m.box((x - 0.34, y - wide / 2, z - 0.08), (x + 0.34, y + wide / 2, z), wood)
        cols.append(((x - 0.46, y - wide / 2, z - 0.2), (x + 0.46, y + wide / 2, z)))
        for s in (-1, 1):
            if k % 3 == 1:
                cols.append(((x - 1.25, y + s * wide / 2 - 0.05, z), (x + 1.25, y + s * wide / 2 + 0.05, z + 1.0)))
            if k % 2 == 0 and lod == 0:
                m.strut((x, y + s * wide / 2, z - 0.04), (x, y + s * (wide / 2 + 0.06), z + 0.98), 0.04, 0.04, rope)
    if lod:
        m.add([(x0 + (x1 - x0) * k / 4, y + s * wide / 2, low(k / 4)) for k in range(5) for s in (-1, 1)], [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(4)], wood, smooth=False, hint=(0, 0, 1))
    if lod < 2:
        for s in (-1, 1):
            m.tube([((x0 + (x1 - x0) * k / 8, y + s * (wide / 2 + 0.06), low(k / 8) + 1.0), 0.05) for k in range(9)], rope, n=4)


def _lamp(m, at, r, lod):
    """A paper lamp for where there are many: round as the others are, with half the faces."""
    if lod:
        return P.lantern(m, at, r=r, paper=kits.LANTERN_CREAM)
    M, glow, dark = Matrix.Translation(at), G.lit(kits.LANTERN_CREAM), kit.painted('lanternCap' + P.WOOD_DARK.lstrip('#'), P.WOOD_DARK, scale=5, depth=0.1)
    m.lathe([(r * 0.45, -0.25), (r * 0.94, -0.26 - r * 0.5), (r * 0.94, -0.26 - r * 1.3), (r * 0.45, -0.27 - r * 1.8)], glow, n=9, M=M, hint=lambda c, o=M.translation: Vector((c.x - o.x, c.y - o.y, 0)))
    for z in (-0.23, -0.29 - r * 1.8):
        m.lathe([(0, z + 0.04), (r * 0.48, z + 0.03), (r * 0.48, z - 0.03), (0, z - 0.04)], dark, n=6, smooth=False, M=M)


def _under(m, x, y, z, mats=()):
    """The height of the lowest thing over a point (or the lowest of these materials): the underside of an eave or a bough, to hang
    a lamp from."""
    best, slots = None, {k for k, q in enumerate(m.mats) if q in mats}
    for f in m.bm.faces:
        if mats and f.material_index not in slots:
            continue
        v = [p.co for p in f.verts]
        if max(p[2] for p in v) < z or min(p[0] for p in v) > x or max(p[0] for p in v) < x or min(p[1] for p in v) > y or max(p[1] for p in v) < y:
            continue
        for b, c in zip(v[1:], v[2:]):
            a = v[0]
            d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
            if abs(d) < 1e-9:
                continue
            s = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d
            t = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d
            h = a[2] + s * (b[2] - a[2]) + t * (c[2] - a[2])
            if s >= 0 and t >= 0 and s + t <= 1 and h > z and (best is None or h < best):
                best = h
    return best


def _hall(m, look, cols, at, half, z, tall, lod, nx=3, ny=2, rise=2.2, storeys=1, lamps=True, lesser=False):
    """A green-roofed hall on a deck. `lesser`: one of several about a greater one, with simpler brackets, and far off only its shape."""
    if lesser and lod == 2:
        (x, y), (a, b), e = at, half, 1.25
        m.box((x - a, y - b, z), (x + a, y + b, z + tall), P.flat(P.PLASTER), skip=('top', 'bottom'))
        v = [(x - a - e, y - b - e, z + tall - 0.1), (x + a + e, y - b - e, z + tall - 0.1), (x + a + e, y + b + e, z + tall - 0.1), (x - a - e, y + b + e, z + tall - 0.1)]
        in_ = [(x + sx * (a + e) * 0.4, y + sy * (b + e) * 0.4, z + tall + rise * 0.36) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]  # the sweep of the roof
        m.add(v + in_ + [(x, y, z + tall + rise)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8)], look.roof(1)['tile'], smooth=False, hint=(0, 0, 1))
        m.add(v, [(0, 1, 2, 3)], look.roof(1)['under'], smooth=False, hint=(0, 0, -1))
        cols.append(((x - a, y - b, z), (x + a, y + b, z + tall)))
        return z + tall + rise
    S, end = L.Stones(), z
    for k in range(storeys):
        a = (half[0] - 1.1 * k, half[1] - 0.8 * k)
        h = tall if k == 0 else tall * 0.8
        xs, ys = L._storey(m, look, S, at, a, nx, ny, end, h, lod, door=k == 0, r=0.14, solid=True)
        L._eaves(m, look, xs, ys, end + h - 0.3, lod, n=1 if lesser else 2, reach=0.5)
        cols.append(((at[0] - a[0], at[1] - a[1], end), (at[0] + a[0], at[1] + a[1], end + h)))
        last = k == storeys - 1
        end = L._hip(m, look, at, a, end + h, 1.3, rise if last else 1.1, 2 if lesser and lod else lod, top=None if last else (a[0] - 1.0, a[1] - 0.7), lift=0.6, horn=0.9, ball=False)
    if lamps and lod < 2:
        for s in (-1, 1):
            x, y = at[0] + s * (half[0] + 0.8), at[1] - half[1] - 0.8
            P.lantern(m, (x, y, _under(m, x, y, z + tall - 0.9) + 0.04), r=0.28, paper=kits.LANTERN_CREAM)  # its hook goes into the eave
    return end


# -- the Myriad Venom Jungle --------------------------------------------------------------------------------------------------

def mother_tree(spec, lod=0):
    """The Mother Tree: the biggest bole in the jungle, a hall of two green roofs on the deck round it, and rope bridges out to
    a lesser tree on either hand. A stair goes up behind."""
    look, m, rnd = _begin(spec, lod)
    cols, bark, leaf, Z = [], Rind(BARK), _leaf(JUNGLE), 8.4
    spine = [(0, 0, -1.5), (0, 0, 2.5), (0.3, 0.6, 8), (0.2, 1.4, 14), (-0.6, 1.8, 20), (0.2, 1.6, 26), (0.4, 1.4, 31)]
    radii = [5.4, 4.2, 3.4, 3.1, 2.7, 2.0, 1.1]
    _bole(m, cols, spine, radii, bark, lod)
    _roots(m, cols, rnd, (0, 0), 4.6, 11, 17.0, 5.6, bark, lod, skip=((math.pi / 2, 0.42), (-math.pi / 2, 0.3)))
    _deck(m, cols, (0, -1.0), 12.4, Z, lod, gaps=((math.pi / 2, 1.5), (0.08, 1.0), (math.pi - 0.08, 1.0)))
    for k in range(9):  # struts from the bole out to the deck's rim
        a = 2 * math.pi * k / 9 + 0.2
        bark.tube(m, [((3.2 * math.cos(a), 3.2 * math.sin(a), Z - 5.4), 0.5), ((10.6 * math.cos(a), -1 + 10.6 * math.sin(a), Z - 0.25), 0.28)], lod=lod, n=(7, 5, 3)[lod], side_ref=(0, 0, 1))
    _hall(m, look, cols, (0, -8.2), (4.6, 2.7), Z, 3.0, lod, nx=5, ny=3, storeys=2)
    for s in (-1, 1):
        _hall(m, look, cols, (s * 7.6, 3.4), (1.7, 1.7), Z, 2.5, lod, nx=1, ny=1, rise=1.7, lamps=False, lesser=True)
    _flight(m, cols, 0, 11.2, Z, 2.8, lod)
    for s in (-1, 1):  # the daughters
        x, z = s * 28.0, Z - 0.9
        _bole(m, cols, [(x, 0, -1.2), (x, 0, 2), (x + s * 0.5, 0.3, 8), (x + s * 0.2, 0.4, 14), (x - s * 0.3, 0.2, 18.5)], [2.5, 1.8, 1.5, 1.2, 0.7], bark, lod)
        _roots(m, cols, rnd, (x, 0), 2.1, 8, 7.5, 2.6, bark, lod)
        _deck(m, cols, (x, 0), 6.2, z, lod, gaps=((math.pi if s > 0 else 0, 1.0),))
        for k in range(5):
            a = 2 * math.pi * k / 5
            bark.tube(m, [((x + 1.4 * math.cos(a), 1.4 * math.sin(a), z - 3.0), 0.28), ((x + 5.2 * math.cos(a), 5.2 * math.sin(a), z - 0.25), 0.16)], lod=lod, n=(6, 4, 3)[lod], side_ref=(0, 0, 1))
        _hall(m, look, cols, (x + s * 0.4, -3.8), (1.9, 1.5), z, 2.4, lod, nx=1, ny=1, rise=1.6, lesser=True)
        a, b = sorted((s * 12.0, s * 22.2))
        _rope_bridge(m, cols, a, b, 0, Z if s > 0 else z, z if s > 0 else Z, lod)
        _boughs(m, rnd, [(x, 0, 2), (x + s * 0.5, 0.3, 8), (x + s * 0.2, 0.4, 14), (x - s * 0.3, 0.2, 18.5)], [1.8, 1.5, 1.2, 0.8], 5, 0.68, 6.5, 2.2, 3.4, bark, leaf, lod, vines=1, drapes=12, lesser=True)
    boughs = _boughs(m, rnd, spine[1:], radii[1:], 10, 0.45, 15.0, 4.2, 6.2, bark, leaf, lod, vines=3, drapes=26)
    if lod < 2:
        # lamps let down from the boughs over the deck, each where its bough passes clear of the roofs: (bough, how far out)
        for k, (bough, out) in enumerate(((2, 5.2), (3, 5.2), (4, 5.5), (4, 8.5), (5, 10.0), (6, 5.5), (6, 9.0), (8, 5.0), (8, 8.4))):
            x, y, _ = _along(boughs[bough], out)
            low = Z + 2.9 + 0.5 * (k % 3)
            _lamp(m, (x, y, low), 0.3, lod)
            m.strut((x, y, low - 0.2), (x, y, _under(m, x, y, low, bark.mats) + 0.08), 0.03, 0.03, G.dot('#5f452d'))
    return L._out(m, cols, 38)


def perch(spec, lod=0):
    """One of Nineleaf Camp's houses in its tree: a deck round the bole, a green-roofed house on it, a stair down."""
    look, m, rnd = _begin(spec, lod)
    cols, bark, z = [], Rind(BARK), spec.get('up', 4.6)
    spine = [(0, 1.2, -1.2), (0, 1.2, 2), (0.3, 1.5, 7), (0, 1.8, 12), (0.4, 1.6, 15.5)]
    radii = [2.2, 1.5, 1.25, 1.0, 0.6]
    _bole(m, cols, spine, radii, bark, lod)
    _roots(m, cols, rnd, (0, 1.2), 1.8, 8, 6.0, 2.0, bark, lod, skip=((math.pi / 2, 0.5),))
    _deck(m, cols, (0, 0), 5.8, z, lod, gaps=((math.pi / 2, 1.1),))
    for k in range(5):
        a = 2 * math.pi * k / 5 + 0.3
        bark.tube(m, [((1.1 * math.cos(a), 1.2 + 1.1 * math.sin(a), z - 2.9), 0.25), ((4.9 * math.cos(a), 4.9 * math.sin(a), z - 0.25), 0.15)], lod=lod, n=(6, 4, 3)[lod], side_ref=(0, 0, 1))
    _hall(m, look, cols, (0, -2.6), (2.6, 1.9), z, 2.5, lod, nx=3, ny=1, rise=1.8)
    _flight(m, cols, 0, 5.7, z, 2.0, lod)
    _boughs(m, rnd, spine[1:], radii[1:], 6, 0.66, 6.2, 2.2, 3.3, bark, _leaf(JUNGLE), lod, vines=1, drapes=spec.get('drapes', 12))
    return L._out(m, cols, 20)


def coiled_idol(spec, lod=0):
    """The Coiled Idol: a serpent of green stone wound three times round its pillar, its hood spread and its head bent to whoever
    comes. Bowls at its foot are kept full, nobody says of what."""
    _, m, rnd = _begin(spec, lod)
    cols, rock, skin, pale, gilt = [], _rock(), P.flat('#5d8064', name='woodSerpent', bands=True), P.flat('#a9b58b', name='woodBelly'), P.flat('#c8962f', name='woodGilt')
    for k, (r, z0, z1) in enumerate(((6.2, -1.5, 0.4), (5.0, 0.4, 0.95), (3.9, 0.95, 1.5))):
        m.lathe([(r, z0), (r * 0.985, z1), (0, z1)], rock, n=8, smooth=False, M=kit.rot_z(22.5))
        cols += [((-r * 0.92, -r * 0.38, z0), (r * 0.92, r * 0.38, z1)), ((-r * 0.38, -r * 0.92, z0), (r * 0.38, r * 0.92, z1)), ((-r * 0.65, -r * 0.65, z0), (r * 0.65, r * 0.65, z1))]
    m.lathe([(1.5, 1.5), (1.25, 2.4), (1.2, 8.6), (0, 8.8)], rock, n=10 if lod == 0 else 6, smooth=False)
    steps, run = (46, 24, 12)[lod], []
    for i in range(steps + 1):
        t = i / steps
        a, wide = 2 * math.pi * 3.15 * t - 1.1, 3.0 - 1.1 * t
        run.append(((wide * math.cos(a), wide * math.sin(a), 1.9 + 7.0 * t ** 1.15), (0.28 + 0.85 * min(1, t * 4)) * (1 - 0.18 * t)))
    last = Vector(run[-1][0])
    neck = [(last + Vector((0.9, -0.4, 1.1)), 0.85), (Vector((1.1, -1.4, last.z + 2.6)), 0.8), (Vector((0.2, -2.2, last.z + 3.8)), 0.8), (Vector((0, -3.1, last.z + 4.1)), 0.75)]
    m.tube(run + [(tuple(p), r) for p, r in neck], skin, n=(10, 7, 5)[lod], smooth=True, cap_start=True, cap_end=True)
    H = Vector((0, -3.9, last.z + 3.9))
    P.ball(m, tuple(H), 1.15, skin, n=(12, 8, 6)[lod], rings=(7, 5, 3)[lod], squash=(0.95, 1.35, 0.62))
    if lod < 2:
        P.ball(m, tuple(H + Vector((0, -0.35, -0.45))), 0.95, pale, n=10, rings=5, squash=(0.85, 1.25, 0.4))
        for s in (-1, 1):
            hood = [tuple(Vector(neck[2][0]) + Vector(q)) for q in ((s * 0.5, 0.2, 1.1), (s * 1.9, 0.5, 0.7), (s * 2.3, 0.6, -0.5), (s * 1.6, 0.4, -1.8), (s * 0.5, 0.1, -2.3))]
            m.add(hood, [(0, 1, 2, 3, 4)], skin, smooth=False, hint=(0, 1, 0))
            m.add([tuple(Vector(q) + Vector((0, -0.12, 0))) for q in hood], [(0, 1, 2, 3, 4)], pale, smooth=False, hint=(0, -1, 0))
            P.ball(m, tuple(H + Vector((s * 0.72, -0.75, 0.28))), 0.22, gilt, n=8, rings=5)
            m.lathe([(0.1, 0), (0.03, -0.6), (0, -0.85)], P.flat(BONE, name='woodBone'), n=6, smooth=True, M=Matrix.Translation(H + Vector((s * 0.4, -1.3, -0.45))))
            for k in range(2):
                m.lathe([(0.2, 0), (0.5, 0.4), (0.42, 0.4), (0.12, 0.1)], gilt, n=9, smooth=False, M=Matrix.Translation((s * (1.4 + 1.3 * k), -4.6, 0.95)))
        moss = _leaf(JUNGLE)
        for k in range(20):
            x, y, z = run[rnd.randrange(len(run))][0]
            P.ball(m, (x * 1.12, y * 1.12, z + 0.75), rnd.uniform(0.35, 0.7), moss[k % 3], n=6, rings=3, squash=(1, 1, 0.35))
    cols.append(((-3.2, -3.2, 1.5), (3.2, 3.2, 9.5)))
    return L._out(m, cols, 14)


def vine_gate(spec, lod=0):
    """The Vine-Eaten Gate: three bays of old stone with a tree grown over its head and down both sides. The vines are most of
    what is holding it up."""
    _, m, rnd = _begin(spec, lod)
    cols, rock, dark, bark = [], P.stone(1.3, 0.6, hexcol=STONE), P.flat('#6d7164', name='woodDarkStone', bands=True), Rind(BARK)
    for x, h in ((-6.4, 5.2), (-2.6, 7.4), (2.6, 7.4), (6.4, 4.4)):
        _solid(m, cols, (x - 1.0, -1.2, -1.5), (x + 1.0, 1.2, 0.7), dark)
        _solid(m, cols, (x - 0.75, -0.85, 0.7), (x + 0.75, 0.85, h), rock)
        m.box((x - 0.95, -1.05, h), (x + 0.95, 1.05, h + 0.4), dark)
    _solid(m, cols, (-3.6, -0.8, 5.9), (3.6, 0.8, 7.2), rock)
    m.box((-4.1, -1.2, 7.8), (4.1, 1.2, 8.3), dark)
    m.box((-3.4, -0.9, 8.3), (3.4, 0.9, 8.9), dark)
    _solid(m, cols, (-7.2, -0.7, 4.0), (-2.6, 0.7, 5.0), rock)
    if lod < 2:
        P.panel(m, kit.decal('woodCarved', STONE, P.carved(STONE)), (0, -0.85, 6.55), 3.4, 0.85, face=0, depth=0.1)
        m.box((-2.2, -0.5, -0.4), (2.2, 0.5, 0.4), rock, M=Matrix.Translation((5.2, -2.6, 0.2)) @ kit.rot_z(24) @ Matrix.Rotation(0.2, 4, 'Y'))
    for s in (-1, 1):  # the fig that sat down on it
        for k in range(4 if lod == 0 else 2):
            x = s * (1.6 + 1.5 * k)
            bark.tube(m, [((s * 0.5, 0.2, 9.6), 0.5), ((x, 0.9 if k % 2 else -0.9, 8.4 - 0.4 * k), 0.32), ((x + s * 0.4, 1.0 if k % 2 else -1.0, 4.5), 0.22), ((x + s * 0.2, 1.3 if k % 2 else -1.3, 0.6), 0.2), ((x + s * 1.2, 2.2 if k % 2 else -2.2, -0.3), 0.14)], lod=lod, n=5 if lod == 0 else 4)
    bark.tube(m, [((0, 0, 8.6), 0.8), ((0.3, 0.2, 11), 0.6), ((-0.2, 0.3, 13), 0.35)], lod=lod, n=(8, 6, 4)[lod], cap_end=True)
    _boughs(m, rnd, [(0, 0, 8.6), (0.3, 0.2, 11), (-0.2, 0.3, 13)], [0.8, 0.6, 0.4], 5, 0.3, 4.6, 1.4, 2.6, bark, _leaf(JUNGLE), lod, vines=2, drapes=10)
    return L._out(m, cols, 16)


def bamboo_gate(spec, lod=0):
    """The gate where a road goes under the leaves: bamboo in bundles, lashed, a thatched cap to keep the rain off whoever waits there, and the
    creepers that have found it. A road of six metres goes through."""
    _, m, rnd = _begin(spec, lod)
    cols, cane, node, thatch = [], P.flat('#c2a758', name='woodHay'), P.flat('#8f6d44', name='woodStake', bands=True), G.dot('#8f7a4c')
    sides = (7, 5, 4)[lod]

    def culm(a, b, r, joints=True):
        """One cane, with the rings it grew by."""
        a, b = Vector(a), Vector(b)
        m.tube([(tuple(a), r), (tuple(b), r * 0.86)], cane, n=sides, cap_start=lod < 2, cap_end=True, smooth=lod == 0, side_ref=(0, 1, 0) if abs((b - a).normalized().z) > 0.7 else (0, 0, 1))
        if joints and lod == 0:
            way, n = (b - a).normalized(), max(2, int((b - a).length / 0.95))
            for k in range(1, n):
                p = a.lerp(b, k / n)
                m.tube([(tuple(p - way * 0.03), r * 1.13), (tuple(p + way * 0.03), r * 1.13)], node, n=sides, cap_start=True, cap_end=True, smooth=False, side_ref=(0, 1, 0) if abs(way.z) > 0.7 else (0, 0, 1))

    for s in (-1, 1):
        for y in (-0.75, 0.75):  # two bundles of three to a side
            for k in range(3 if lod < 2 else 1):
                a = 2.094 * k + 0.5
                x, r = s * 4.0 + 0.17 * math.cos(a) * (lod < 2), 0.17 if lod < 2 else 0.32
                culm((x, y + 0.17 * math.sin(a) * (lod < 2), -1.2), (x - s * 0.05, y * 0.92, 5.35 + 0.16 * k), r)
            if lod < 2:
                for z in (0.9, 2.7, 4.7):
                    m.tube([((s * 4.0, y * 0.97, z - 0.13), 0.4), ((s * 4.0, y * 0.97, z + 0.13), 0.4)], node, n=8, cap_start=True, cap_end=True, smooth=False)
            cols.append(((s * 4.0 - 0.4, y - 0.4, -1), (s * 4.0 + 0.4, y + 0.4, 5.4)))
        if lod < 2:
            culm((s * 4.0, -0.75, 1.0), (s * 4.0, 0.75, 4.4), 0.09, False)
            culm((s * 4.0, 0.75, 1.0), (s * 4.0, -0.75, 4.4), 0.09, False)
    for y in (-0.75, 0.75):  # what lies across, over a cart's load
        culm((-5.1, y, 5.0), (5.1, y, 5.0), 0.17)
        if lod < 2:
            culm((-4.7, y, 5.42), (4.7, y, 5.42), 0.13)
            for s in (-1, 1):
                culm((s * 3.95, y, 3.7), (s * 2.6, y, 4.95), 0.1, False)
    cols.append(((-5.1, -1.0, 4.8), (5.1, 1.0, 5.6)))
    # The thatch: bundles laid in three courses down either side, ragged at the foot, and a roll along the top.
    long_, courses = 5.5, ((2.0, 5.35, 1.15, 6.15), (1.42, 5.85, 0.62, 6.65), (0.85, 6.35, 0.0, 7.1)) if lod < 2 else ((2.0, 5.35, 0.0, 7.1),)
    n = (18, 9, 1)[lod]
    for s in (-1, 1):
        for y0, z0, y1, z1 in courses:
            for k in range(n):
                xa, xb = -long_ + 2 * long_ * k / n, -long_ + 2 * long_ * (k + 1) / n
                drop, out = (rnd.uniform(0, 0.22), rnd.uniform(0, 0.1)) if lod == 0 else (0.1, 0.05)
                low, top = (s * (y0 + out), z0 - drop), (s * y1, z1)
                v = [(xa, *low), (xb, *low), (xb, *top), (xa, *top), (xa, s * (y0 - 0.12), z0 - drop - 0.16), (xb, s * (y0 - 0.12), z0 - drop - 0.16), (xb, s * y1, z1 - 0.3), (xa, s * y1, z1 - 0.3)]
                m.add(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (0, 3, 7, 4), (1, 2, 6, 5)], thatch if lod == 2 or (k + int(y0 * 10)) % 3 else node, smooth=False, hint=lambda c, o=Vector(((xa + xb) / 2, s * (y0 + y1) / 2, (z0 - drop + z1) / 2 - 0.15)): c - o)
    m.tube([((-long_ - 0.15, 0, 7.05), 0.24), ((0, 0, 7.12), 0.27), ((long_ + 0.15, 0, 7.05), 0.24)], node, n=(8, 6, 4)[lod], cap_start=True, cap_end=True, smooth=lod == 0)
    if lod < 2:
        leaf, vine = _leaf(JUNGLE), P.flat('#56753a', name='woodVine')
        for s in (-1, 1):  # creepers: up a bundle, along under the eave, and down again
            m.tube([((s * 4.5, -1.1, -0.2), 0.09), ((s * 3.6, -1.2, 1.6), 0.08), ((s * 4.4, -1.15, 3.4), 0.07), ((s * 3.7, -1.1, 4.9), 0.07), ((s * 2.2, -1.1, 5.1), 0.05)], vine, n=4, smooth=True, side_ref=(0, 1, 0))
            for k in range(16 if lod == 0 else 8):
                t = rnd.random()
                at = Vector((s * (4.1 + 0.4 * math.cos(9 * t)) if t < 0.72 else s * (4.1 - 9 * (t - 0.72)), -1.22, 0.4 + 6.4 * t if t < 0.72 else 5.05))
                w, d = rnd.uniform(0.16, 0.3), rnd.uniform(0.35, 0.6)
                m.add([tuple(at + Vector((-w, 0, 0))), tuple(at + Vector((0, -0.1, -d))), tuple(at + Vector((w, 0, 0))), tuple(at + Vector((0, -0.06, d * 0.3)))], [(0, 1, 2, 3)], leaf[k % 3], smooth=False, hint=(0, -1, 0.2))
        for x in (-3.0, 2.7, 4.6):
            _vines(m, rnd, (x, -1.4, 5.5), 0.5, 2, lod, long_=(1.0, 1.9))
    return L._out(m, cols, 8)


def beast_pen(spec, lod=0):
    """A pen: a ring of stakes round trodden grass, two open sheds with green roofs, troughs, and a gate one man can shut."""
    look, m, rnd = _begin(spec, lod)
    cols, wood, dark = [], P.flat('#8f6d44', name='woodStake', bands=True), G.dot('#5f452d')
    rx, ry, n = 16.0, 12.0, (44, 30, 18)[lod]
    for k in range(n):
        a, b = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n
        mid = (a + b) / 2
        if abs((mid + math.pi / 2 + math.pi) % (2 * math.pi) - math.pi) < 0.14:
            continue
        p, q = (rx * math.cos(a), ry * math.sin(a)), (rx * math.cos(b), ry * math.sin(b))
        m.taper(p, -0.8, 1.7, (0.3, 0.3), (0.2, 0.2), wood)
        for z in (0.7, 1.35):
            m.strut((*p, z), (*q, z), 0.1, 0.16, dark)
        x, y, w, d = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, abs(p[0] - q[0]) / 2 + 0.1, abs(p[1] - q[1]) / 2 + 0.1
        cols.append(((x - w, y - d, -0.5), (x + w, y + d, 1.6)))
    for s in (-1, 1):  # the gate posts, with the camp's cords
        _solid(m, cols, (s * 2.1 - 0.2, -ry - 0.2, -0.8), (s * 2.1 + 0.2, -ry + 0.2, 3.4), wood)
        x, y = s * 8.6, 6.0
        for px in (-3.0, 0, 3.0):
            for py in (-1.4, 1.4):
                _solid(m, cols, (x + px - 0.1, y + py - 0.1, -0.5), (x + px + 0.1, y + py + 0.1, 2.5), dark)
        m.box((x - 3.1, y + 1.35, 0), (x + 3.1, y + 1.5, 2.2), wood)
        cols.append(((x - 3.1, y + 1.3, 0), (x + 3.1, y + 1.55, 2.2)))
        L._hip(m, look, (x, y), (3.1, 1.5), 2.5, 0.7, 1.3, lod, lift=0.35, horn=0.5, ball=False)
        if lod < 2:
            m.box((x - 1.2, y - 3.4, 0.1), (x + 1.2, y - 2.8, 0.55), dark)
            for k in range(3):
                P.ball(m, (x - 1.8 + 1.8 * k, y + 0.6, 0.35), 0.55, P.flat('#c2a758', name='woodHay'), n=7, rings=4, squash=(1.2, 0.9, 0.6))
    m.strut((-2.5, -ry, 3.2), (2.5, -ry, 3.2), 0.24, 0.24, wood)
    if lod < 2:
        for k in range(5):
            x = -1.6 + 0.8 * k
            m.add([(x - 0.12, -ry - 0.14, 3.1), (x + 0.12, -ry - 0.14, 3.1), (x + 0.08, -ry - 0.2, 2.3), (x - 0.08, -ry - 0.2, 2.3)], [(0, 1, 2, 3)], P.flat(RED, name='woodCord'), smooth=False, hint=(0, -1, 0))
    return L._out(m, cols, 4)


def venom_pool(spec, lod=0):
    """A venom pool: bright green and never still, its rim crusted yellow, with fungus as tall as a man round it."""
    _, m, rnd = _begin(spec, lod)
    cols, n = [], (28, 16, 10)[lod]
    rx, ry = spec['w'] * 0.36, spec['d'] * 0.36

    def ring(k, z, wob=0.1):
        return [(rx * k * (1 + wob * math.sin(3 * a + 1) + wob * 0.6 * math.sin(5 * a)) * math.cos(a), ry * k * (1 + wob * math.sin(3 * a + 1) + wob * 0.6 * math.sin(5 * a)) * math.sin(a), z) for a in (2 * math.pi * i / n for i in range(n))]
    m.add(ring(1.02, 0.16), [tuple(range(n))], P.flat('#a6d63a', name='woodVenom'), smooth=False, hint=(0, 0, 1))
    band = [ring(0.98, 0.1), ring(1.06, 0.34), ring(1.28, 0.2), ring(1.5, -0.5)]
    for j, c in enumerate(('#d8cf5a', '#a3a04c', '#74804a')):
        m.add(band[j] + band[j + 1], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], P.flat(c, name='woodCrust' + c[1:]), smooth=False, hint=lambda q: Vector((q.x * 0.3, q.y * 0.3, 1)))
    if lod < 2:
        for k in range(9):
            a, q = rnd.uniform(0, 6.283), rnd.uniform(0.1, 0.8)
            P.ball(m, (rx * q * math.cos(a), ry * q * math.sin(a), 0.16), rnd.uniform(0.12, 0.36), P.flat('#cdea6c', name='woodBubble'), n=8, rings=4, squash=(1, 1, 0.7))
        for k in range(11 if lod == 0 else 6):
            a = 2 * math.pi * k / 11 + rnd.uniform(-0.2, 0.2)
            x, y, h = rx * 1.36 * math.cos(a), ry * 1.36 * math.sin(a), rnd.uniform(0.5, 1.9)
            c = ('#b0503c', '#8a63ad', '#c9a24a')[k % 3]
            m.lathe([(0.14 * h + 0.05, -0.3), (0.09 * h + 0.04, h * 0.85)], P.flat('#cfc6a4', name='woodStalk'), n=6, smooth=True, M=Matrix.Translation((x, y, 0)))
            m.lathe([(0.2 * h, h * 0.8), (0.52 * h, h * 0.78), (0.42 * h, h * 1.0), (0.16 * h, h * 1.14), (0, h * 1.16)], P.flat(c, name='woodCap' + c[1:]), n=9 if lod == 0 else 6, smooth=True, M=Matrix.Translation((x, y, 0)))
    return L._out(m, cols, 3)


def hanging_garden(spec, lod=0):
    """The Hanging Garden: a hollow under a hill, curtained with wisteria from its lip to the ground, and in it a small gold
    shrine with its lamps lit."""
    look, m, rnd = _begin(spec, lod)
    cols, rock, dark, gilt = [], _rock(), P.flat('#4d5148', name='woodCave', bands=True), P.flat('#c8962f', name='woodGilt')
    n = (36, 20, 12)[lod]
    # four broken tiers, each leaning out a little over the one below, and a bed of green on every one: (foot, lip, height of the foot, height of the lip)
    tiers = ((0.97, 1.02, -1.2, 3.1), (0.84, 0.9, 3.3, 6.5), (0.64, 0.71, 6.7, 9.7), (0.38, 0.47, 9.9, 12.9))
    shape = [(q + (w - q) * e, z0 + (z1 - z0) * e, k) for k, (q, w, z0, z1) in enumerate(tiers) for e in (0.0, 0.55, 1.0)]
    rows = len(shape) - 1

    def hill(i, j):  # open at the front
        a, (q, z, tier) = 2 * math.pi * i / n, shape[j]
        k = q * (1 + 0.09 * math.sin(3 * a + 2 + tier) + 0.06 * math.sin(7 * a + 2.3 * tier) + 0.035 * math.sin(13 * a + 4 * j))
        return 14.0 * k * math.cos(a), 3.0 + 10.0 * k * math.sin(a), z + (0.35 * math.sin(2 * a + 1.7 * tier) + 0.2 * math.sin(5 * a + tier) if j else 0)

    def mouth(q):
        return q[1] < 0.5 and abs(q[0]) < 7.0 and q[2] < 7.2 - 0.10 * q[0] ** 2
    v = [hill(i, j) for j in range(rows + 1) for i in range(n)]
    green = _leaf(JUNGLE)
    for k, mat in enumerate((rock, green[0], green[1])):
        f = []
        for j in range(rows):
            for i in range(n):
                q = (j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)
                c = [sum(v[w][b] for w in q) / 4 for b in range(3)]
                if not mouth(c) and (1 + ((i * 5 + j * 11) % 7 < 2) if j % 3 == 2 else 0) == k:
                    f.append(q)
        if f:
            m.add(v, f, mat, smooth=False, hint=lambda c: Vector((c.x, c.y - 3, c.z)))
    own, top = __import__('random').Random('hangingGarden tiers'), [v[rows * n + i] for i in range(n)]
    m.add(top, [tuple(range(n))], green[0], smooth=False, hint=(0, 0, 1))
    for tier in range(4):  # what grows on each: bushes on the bed, wisteria over the lip
        ring = [v[(tier * 3 + 2) * n + i] for i in range(n)]
        count = ((15, 13, 10, 7), (9, 8, 6, 4), (5, 5, 4, 3))[lod][tier]
        for k in range(count):
            i = int((k + own.random()) * n / count) % n
            x, y, z = ring[i]
            if mouth((x, y, z - 1)) or tier == 0 and y < -2 and abs(x) < 9:
                continue
            _crown(m, own, (x * 0.94, 3 + (y - 3) * 0.94, z + 0.25), own.uniform(0.8, 1.5), green, 1 if lod == 0 else 2)
        falls = ((26, 30, 26, 20), (13, 15, 13, 10), (6, 7, 6, 5))[lod][tier]
        for k in range(falls):
            t = (k + own.random()) * n / falls
            i, f = int(t) % n, t % 1
            p = Vector(ring[i]).lerp(Vector(ring[(i + 1) % n]), f)
            out = Vector((p.x, (p.y - 3) * 1.4, 0)).normalized()
            if tier == 0 and p.y < -2 and abs(p.x) < 8:
                continue
            side, w, deep = Vector((-out.y, out.x, 0)), own.uniform(0.3, 0.55) * (1, 1.5, 2.2)[lod], own.uniform(1.0, 2.9)
            p = p + out * 0.22 + UP * 0.1
            m.add([p - side * w * 0.6, p - side * w - UP * deep * 0.3, p - UP * deep + out * 0.06, p + side * w - UP * deep * 0.3, p + side * w * 0.6], [(0, 1, 2, 3, 4)], _leaf(WISTERIA)[k % 3] if k % 4 else green[1], smooth=False, hint=tuple(out))
    m.lathe([(0, 9.6), (4.5, 8.6), (7.6, 5.0), (8.2, -0.5)], dark, n=n, smooth=False, M=Matrix.Translation((0, 4.2, 0)) @ Matrix.Diagonal((1.0, 0.82, 1, 1)), hint=lambda c: Vector((-c.x, 4.2 - c.y, 2 - c.z)))
    arch = [(x, 8.1 - 0.115 * x * x) for x in (-7.5, -6, -4, -2, 0, 2, 4, 6, 7.5)]
    arch = [(-7.6, -0.5), *arch, (7.6, -0.5)]  # the way in: its sides and its roof, from the lip to the hollow
    m.add([(x, 3.5 - 10 * math.sqrt(1 - (x / 14) ** 2), z) for x, z in arch] + [(x, 1.6, z) for x, z in arch], [(i, i + 1, 12 + i, 11 + i) for i in range(10)], dark, smooth=False, hint=lambda c: Vector((-c.x, 0, 2.5 - c.z)))
    m.lathe([(8.0, 0.05), (0, 0.12)], P.flat(MOSS, name='woodMoss'), n=n, smooth=False, M=Matrix.Translation((0, 3.0, 0)), hint=(0, 0, 1))
    m.lathe([(2.6, 0), (2.6, 0.7), (0, 0.7)], rock, n=8, smooth=False, M=Matrix.Translation((0, 6.2, 0)))
    end = 0.7
    for k in range(3):
        h = 1.15 - 0.22 * k
        m.box((-h, 6.2 - h, end), (h, 6.2 + h, end + 1.15 - 0.2 * k), gilt)
        end = L._hip(m, look, (0, 6.2), (h, h), end + 1.15 - 0.2 * k, 0.6, 0.5 if k < 2 else 1.1, lod, top=None if k == 2 else (h - 0.2, h - 0.2), lift=0.3, horn=0.4, ball=False)
    if lod < 2:
        for s in (-1, 1):
            P.lantern(m, (s * 3.4, 5.0, 2.2), r=0.34, paper=kits.LANTERN_CREAM)
            m.strut((s * 3.4, 5.0, 2.5), (s * 3.4, 5.0, 7.5), 0.03, 0.03, G.dot('#5f452d'))
    mats = _leaf(WISTERIA)
    for k in range(7 if lod < 2 else 0):  # the garden that hangs: broad baskets on three cords, each with its own flowers, high and low round the shrine
        a = math.radians(-205 + 41.5 * k)
        x, y, z = 4.9 * math.cos(a), 3.4 + 3.3 * math.sin(a), (3.0, 4.3, 3.5, 4.9, 4.6, 3.3, 4.1)[k]
        if abs(x) < 1.6 and y < 2:
            x = 2.2
        m.lathe([(0.25, -0.42), (0.62, -0.2), (0.78, 0.06), (0.7, 0.06), (0, 0.0)], G.dot('#5f452d'), n=9, smooth=False, M=Matrix.Translation((x, y, z)))
        for j in range(3):
            b = 2 * math.pi * j / 3 + k
            m.strut((x + 0.72 * math.cos(b), y + 0.72 * math.sin(b), z + 0.04), (x, y, z + 1.9), 0.03, 0.03, G.dot('#5f452d'))
        m.strut((x, y, z + 1.9), (x, y, 8.9), 0.03, 0.03, G.dot('#5f452d'))
        _crown(m, own, (x, y, z + 0.3), 0.66, mats if k % 2 else green, 2)
        for j in range(8 if lod == 0 else 4):
            b = 2 * math.pi * j / (8 if lod == 0 else 4) + k
            d = Vector((math.cos(b), math.sin(b), 0))
            p, e, deep = Vector((x, y, z + 0.08)) + d * 0.78, Vector((-d.y, d.x, 0)) * 0.17, own.uniform(0.7, 1.7)
            for s in (1, -1):
                m.add([p - e, p - e * 0.9 - UP * deep * 0.6, p - UP * deep, p + e * 0.9 - UP * deep * 0.6, p + e], [(0, 1, 2, 3, 4)], (green[1], mats[j % 3])[(j + k) % 2], smooth=False, hint=tuple(d * s))
    for k in range((90, 46, 22)[lod]):  # the curtain, parted at the middle
        a = -1 + 2 * ((k * 0.618) % 1)
        x = 7.4 * a
        top, gap = 8.4 - 0.10 * x * x, abs(x) < 1.6
        deep = rnd.uniform(0.8, 1.8) if gap else rnd.uniform(1.6, 3.4 + 0.45 * abs(x))
        y, w = -3.6 - 2.6 * math.sqrt(max(0, 1 - (x / 9) ** 2)) + rnd.uniform(-0.5, 0.5), rnd.uniform(0.26, 0.42) * (1, 1.4, 2)[lod]
        m.add([(x - w * 0.6, y, top), (x - w, y, top - deep * 0.3), (x, y - 0.06, top - deep), (x + w, y, top - deep * 0.3), (x + w * 0.6, y, top)], [(0, 1, 2, 3, 4)], mats[k % 3], smooth=False, hint=(0, -1, 0))
    for k in range((14, 9, 5)[lod]):
        a = math.pi * k / ((14, 9, 5)[lod] - 1)
        _crown(m, rnd, (8.6 * math.cos(a), -4.6 + 1.5 * abs(math.cos(a)), 1.5 + 7.6 * math.sin(a)), 1.7, green, 1 if lod == 0 else 2)
    for s in (-1, 1):
        cols += [((min(s * 7.0, s * 13.5), -4, -1), (max(s * 7.0, s * 13.5), 10, 6.5)), ((min(s * 7.0, s * 10), -2, 6.5), (max(s * 7.0, s * 10), 9, 9.5))]
    cols += [((-9, 9.6, -1), (9, 13, 8)), ((-7, 1, 9.2), (7, 10, 12.5)), ((-2.4, 3.8, 0), (2.4, 8.6, 0.7)), ((-1.2, 5.0, 0.7), (1.2, 7.4, 5.5))]
    return L._out(m, cols, 14)


def mothers_nest(spec, lod=0):
    """The Mother's Nest: three dead trees bent together and bound with web, eggs in the crook of them, and what is left of
    visitors hung up in rows."""
    _, m, rnd = _begin(spec, lod)
    cols, bark, web, silk = [], Rind('#5b5143'), P.flat('#d6d8cf', name='woodWeb'), P.flat('#b9bda9', name='woodSilk', bands=True)
    feet = [(8.2 * math.cos(a), 1 + 7.4 * math.sin(a)) for a in (0.5, 2.64, 4.71 + 1.0, 4.71 - 1.0)]
    head = Vector((0, 1, 11.5))
    for k, (x, y) in enumerate(feet):
        p = Vector((x, y, -0.8))
        bark.tube(m, [(tuple(p), 1.1), (tuple(p.lerp(head, 0.35) + Vector((x * 0.12, (y - 1) * 0.12, 0.8))), 0.75), (tuple(p.lerp(head, 0.75) + UP * 1.2), 0.5), (tuple(head + Vector((-x * 0.3, (1 - y) * 0.3, 2.2))), 0.12)], lod=lod, n=(8, 6, 4)[lod], cap_end=True)
        cols.append(((x - 1, y - 1, -0.8), (x + 1, y + 1, 3.2)))
        for j in range(3 if lod < 2 else 0):
            at = p.lerp(head, 0.5 + 0.14 * j)
            bark.tube(m, [(tuple(at), 0.2), (tuple(at + Vector((x * 0.3, y * 0.3 + 0.5 * j, 1.2))), 0.04)], lod=lod, n=4)
    for i in range(4):  # sheets of web between them
        a, b = Vector((*feet[i], 0)), Vector((*feet[(i + 1) % 4], 0))
        if i == 2:
            continue  # the way in
        for j in range((7, 4, 2)[lod]):
            t = 0.22 + 0.62 * j / (7, 4, 2)[lod]
            pa, pb = a.lerp(head, t), b.lerp(head, t)
            mid = pa.lerp(pb, 0.5) - UP * 0.5 * (1 - t) + (head - pa.lerp(pb, 0.5)) * 0.08
            m.tube([(tuple(pa), 0.05), (tuple(mid), 0.035), (tuple(pb), 0.05)], web, n=3)
            if lod < 2:
                for u in (0.25, 0.5, 0.75):
                    q0 = a.lerp(b, u)
                    m.strut(tuple(q0.lerp(head, t) - UP * 0.2), tuple(q0.lerp(head, min(0.9, t + 0.1)) - UP * 0.15), 0.03, 0.03, web)
    for k in range(11 if lod < 2 else 4):
        a, q = k * 2.399, 0.5 * math.sqrt(k)
        P.ball(m, (q * 1.3 * math.cos(a), 2.6 + q * 1.1 * math.sin(a), 0.65), rnd.uniform(0.65, 1.0), silk, n=(9, 7, 5)[lod], rings=(6, 4, 3)[lod], squash=(0.85, 0.85, 1.15))
    cols.append(((-2.2, 0.8, -0.5), (2.2, 4.6, 1.6)))
    if lod < 2:
        for k in range(6):  # hung up in rows
            x, y, deep = -4.5 + 1.8 * k, 3.8 + 0.6 * (k % 2), rnd.uniform(2.5, 4.5)
            m.strut((x, y, 9.2 - abs(x) * 0.5), (x, y, 9.2 - abs(x) * 0.5 - deep), 0.03, 0.03, web)
            P.ball(m, (x, y, 8.4 - abs(x) * 0.5 - deep), 0.42, silk, n=8, rings=6, squash=(1, 1, 2.3))
        for k in range(12):
            x, y = rnd.uniform(-6, 6), rnd.uniform(-7, -1)
            m.tube([((x - 0.35, y, 0.1), 0.07), ((x, y, 0.13), 0.045), ((x + 0.35, y + 0.2, 0.1), 0.07)], P.flat(BONE, name='woodBone'), n=5, smooth=True, cap_start=True, cap_end=True)
    return L._out(m, cols, 14)


def _way_down(m, bark, dark, lod):
    """The way into the hollow tree's hall: a dark gap in the back wall that roots have grown round, leaning together over it."""
    gap = [(-1.35, 0.0), (-1.45, 1.1), (-1.2, 2.2), (-0.65, 3.05), (0.1, 3.4), (0.75, 3.0), (1.2, 2.1), (1.4, 1.0), (1.3, 0.0)]
    m.add([(x, 6.86, z) for x, z in gap], [tuple(range(len(gap)))], dark, smooth=False, hint=(0, -1, 0))
    wide = [(x * 1.75, z * 1.28) for x, z in gap]  # old wood between the gap and the wall behind it
    m.add([(x, 6.9, z) for x, z in gap] + [(x, 7.2, z) for x, z in wide], [(i, i + 1, len(gap) + i + 1, len(gap) + i) for i in range(len(gap) - 1)], _bark('#4a3f31'), smooth=False, hint=(0, -1, 0))
    roots = [[(-2.3, 5.9, -0.3, 0.5), (-1.72, 6.6, 0.7, 0.4), (-1.6, 6.72, 1.8, 0.36), (-1.05, 6.7, 2.95, 0.33), (0.0, 6.62, 3.6, 0.3), (1.1, 6.7, 3.75, 0.22), (2.1, 7.1, 3.5, 0.1)],
             [(2.1, 5.75, -0.3, 0.46), (1.7, 6.6, 0.8, 0.38), (1.55, 6.74, 1.9, 0.33), (1.0, 6.78, 2.9, 0.3), (0.3, 6.74, 3.45, 0.26), (-0.7, 6.8, 4.1, 0.2), (-1.6, 7.0, 4.6, 0.08)]]
    if lod < 2:
        roots += [[(-3.2, 6.2, -0.3, 0.34), (-2.35, 6.95, 0.9, 0.3), (-2.3, 6.95, 2.4, 0.26), (-1.5, 6.9, 3.7, 0.22), (-0.6, 6.85, 4.4, 0.12)],
                  [(3.0, 6.1, -0.3, 0.3), (2.3, 6.95, 1.0, 0.28), (2.15, 6.95, 2.3, 0.24), (1.6, 6.9, 3.3, 0.2), (0.7, 6.85, 4.2, 0.1)],
                  [(0.1, 6.7, 3.6, 0.2), (0.05, 6.0, 4.6, 0.15), (0.0, 5.2, 4.95, 0.08)]]  # the last one holds the lamp
    if lod == 0:
        roots += [[(-1.5, 6.5, 2.5, 0.1), (-0.85, 6.6, 1.9, 0.07), (-0.75, 6.65, 1.1, 0.02)], [(0.7, 6.6, 3.2, 0.09), (0.5, 6.62, 2.3, 0.06), (0.62, 6.66, 1.7, 0.02)]]  # ends that hang into the gap
        m.strut((0, 5.2, 4.95), (0, 5.2, 4.5), 0.03, 0.03, dark)
    for path in roots:
        bark.tube(m, [((x, y, z), r) for x, y, z, r in path], lod=lod, n=((8, 6, 4) if path[0][3] > 0.25 else (5, 4, 3))[lod], cap_end=True)


def hollow_tree(spec, lod=0):
    """The hollow tree: a bole as wide as a courtyard, long dead at the top and open at the foot, with a light a long way in.
    `quiet`: the Root Sage's own. Nobody made anything in it: no black doorway, no lamp, no stings over the way in."""
    _, m, rnd = _begin(spec, lod)
    cols, bark, dark = [], Rind('#6a5d48'), P.flat('#1f1a16', name='woodNight')
    n, rows = (34, 20, 12)[lod], (9, 6, 4)[lod]
    R = 9.0

    def skin(i, j):
        a, t = 2 * math.pi * i / n, j / rows
        z = -1.2 + (17.5 + 3.2 * math.sin(4 * a + 1) + 2.0 * math.sin(7 * a)) * t
        w = R * (1.28 - 0.5 * t ** 0.5) * (1 + 0.07 * math.sin(6 * a + 0.8) * (1.4 - t) + 0.04 * math.sin(13 * a))
        return w * math.cos(a), w * math.sin(a), z
    v = [skin(i, j) for j in range(rows + 1) for i in range(n)]
    f, gone = [], set()
    for j in range(rows):
        for i in range(n):
            q = (j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)
            c = [sum(v[w][b] for w in q) / 4 for b in range(3)]
            if not (c[1] < 0 and abs(c[0]) < 2.9 and c[2] < 6.0 - 0.3 * c[0] ** 2):
                f.append(q)
            else:
                gone.add((j, i))
    bark.skin(m, [v[j * n:(j + 1) * n] for j in range(rows + 1)], [(0, 0, -1.2 + 17.5 * j / rows) for j in range(rows + 1)], lod, gone)
    inner = [(x * 0.8, y * 0.8, z) for x, y, z in v]
    m.add(inner, f, _bark('#4a3f31'), smooth=False, hint=lambda c: Vector((-c.x, -c.y, 0.2)))
    top = rows * n
    m.add(v[top:] + inner[top:], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], _bark('#8d7c5e'), smooth=False, hint=(0, 0, 1))
    if spec.get('quiet'):
        m.lathe([(7.4, 0.06), (0, 0.1)], P.flat('#4d4434', name='woodFloor'), n=n, smooth=False, hint=(0, 0, 1))

    def wall(x, y, z):  # the middle of the bole's thickness, on the bearing of x, y
        a = math.atan2(y, x)
        t = max(0.0, (z + 1.2) / (17.5 + 3.2 * math.sin(4 * a + 1) + 2.0 * math.sin(7 * a)))
        return 0.9 * R * (1.28 - 0.5 * t ** 0.5) * (1 + 0.07 * math.sin(6 * a + 0.8) * (1.4 - t) + 0.04 * math.sin(13 * a))

    if not spec.get('quiet'):  # the bole is no circle: its floor runs out into the wood all round, and no grass shows between
        rim = [(math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n)) for i in range(n)]
        rings = [(q * 0.97 * wall(c, s, 0) * c, q * 0.97 * wall(c, s, 0) * s, 0.1 - 0.04 * q) for q in (0.35, 0.7, 1.0) for c, s in rim]
        m.add([(0, 0, 0.1)] + rings, [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + j * n + i, 1 + (j + 1) * n + i, 1 + (j + 1) * n + (i + 1) % n, 1 + j * n + (i + 1) % n) for j in range(2) for i in range(n)],
              P.flat('#4d4434', name='woodFloor'), smooth=False, hint=(0, 0, 1))
        _way_down(m, bark, dark, lod)

    def end_in_the_wall(first, a):
        """A root begins well inside the bole and would stand in the hollow: what is inside slides out along the root, into the wall."""
        m.bm.verts.ensure_lookup_table()
        back, c, s = set(), math.cos(a), math.sin(a)
        for p in m.bm.verts[first:]:
            x, y, z = p.co
            if math.hypot(x, y) < wall(x, y, z):
                back.add(p)
                while math.hypot(x, y) < wall(x, y, z):
                    x, y = x + 0.05 * c, y + 0.05 * s
                p.co.x, p.co.y = x, y
        unseen.extend(f for f in m.bm.faces if all(p in back for p in f.verts))  # wholly in the wall

    roots, unseen = [], []
    _roots(m, roots, rnd, (0, 0), 9.0, 12, 17.0, 5.0, bark, lod, skip=((-math.pi / 2, 0.36),), drawn=end_in_the_wall)
    bmesh.ops.delete(m.bm, geom=unseen, context='FACES')  # only once all stand: Blender puts new points in the places of those taken away, and the count above would miss them
    cols += _clear(roots, 6.4)  # their boxes filled the hollow too, and nobody could go in
    for k in range(5 if lod < 2 else 3):  # the dead head
        a = 2 * math.pi * k / 5 + 0.6
        p = Vector((6.6 * math.cos(a), 6.6 * math.sin(a), 15))
        bark.tube(m, [(tuple(p), 1.0), (tuple(p + Vector((2.0 * math.cos(a), 2.0 * math.sin(a), 4.5))), 0.55), (tuple(p + Vector((5.0 * math.cos(a + 0.4), 5.0 * math.sin(a + 0.4), 7.5))), 0.1)], lod=lod, n=(7, 5, 3)[lod])
    if lod < 2:
        green = _leaf(JUNGLE)
        for k in range(16):
            a = 2 * math.pi * k / 16
            _crown(m, rnd, (8.6 * math.cos(a), 8.6 * math.sin(a), rnd.uniform(6, 17)), rnd.uniform(1.0, 1.8), green, 1 if lod == 0 else 2)
        for k in range(0 if spec.get('quiet') else 9):  # stings, in a ring over the door
            a = math.pi * (k + 0.5) / 9
            m.lathe([(0.16, 0), (0.05, 0.8), (0, 1.2)], P.flat('#c9a24a', name='woodSting'), n=6, smooth=True, M=Matrix.Translation((3.3 * math.cos(a), -9.6 + 0.6 * math.sin(a), 1.0 + 5.8 * math.sin(a))) @ Matrix.Rotation(math.pi / 2 + 0.3, 4, 'X'))
        if not spec.get('quiet'):
            P.lantern(m, (0, 5.2, 4.2), r=0.4, paper='#b9d66a')
    for k in range(16):  # its walls, as boxes, but not across the door
        a = 2 * math.pi * k / 16
        if abs((a + math.pi / 2 + math.pi) % (2 * math.pi) - math.pi) < 0.42:
            continue
        x, y = 8.4 * math.cos(a), 8.4 * math.sin(a)
        cols.append(((x - 1.7, y - 1.7, -1), (x + 1.7, y + 1.7, 12)))
    cols += [((s * 3.6 - 1.0, -10.2, -1), (s * 3.6 + 1.0, -5.9, 6)) for s in (-1, 1)]  # the two sides of the door
    return L._out(m, cols, 20)


def tree_crown(spec, lod):
    """A crown for the hollow tree: seven new limbs out of the dead rim, opening like a hand and closing over again, flat clouds of leaf on their ends
    and a bare broken spire in the middle. Three nests as long as a cart hang in it."""
    _, m, rnd = _begin(spec, lod)
    bark, pale, leaf = Rind('#6a5d48'), Rind('#8d7c5e'), _leaf(JUNGLE)
    n = (9, 6, 4)[lod]
    tops = []
    for k in range(7):
        a = 2 * math.pi * k / 7 + 0.672  # none over the door
        far, high = 15.5 + 2.6 * math.sin(2.3 * k), 33.0 + 3.4 * math.cos(1.7 * k)
        at = lambda r, z, d=0.0: Vector((r * math.cos(a + d), r * math.sin(a + d), z))
        bark.tube(m, [(at(7.6, 5.5), 0.35), (at(6.9, 9.5), 1.5), (at(7.4, 15.0), 1.75), (at(10.0, 20.5, 0.05), 1.35), (at(13.6, 25.5, 0.12), 1.05), (at(far, high - 3.0, 0.16), 0.75), (at(far - 1.8, high + 0.8, 0.2), 0.42)], lod=lod, n=n, cap_end=True)
        fork = at(13.6, 25.5, 0.12)
        for d, r, z, w in ((-0.34, 19.0, 30.0, 0.5), (0.42, 17.5, 31.5, 0.45)):
            tip = at(r, z, d)
            bark.tube(m, [(fork, 0.7), (fork.lerp(tip, 0.5) - UP * 0.6, w), (tip, 0.16)], lod=lod, n=max(3, n - 3))
            tops.append((tip + UP * 0.6, 3.5 + 0.6 * math.sin(3 * k + d)))
        tops.append((at(far - 1.8, high + 1.4, 0.2), 5.2 + 0.7 * math.cos(2 * k)))
    for c, r in tops:
        _crown(m, rnd, c, r, leaf, 1 if lod == 0 else 2)
    pale.tube(m, [((0.8, 0.5, 13), 2.3), ((1.6, 0.0, 22), 1.7), ((1.0, -0.8, 31), 1.15), ((2.4, -1.2, 38), 0.72), ((2.0, -0.6, 42.5), 0.3)], lod=lod, n=n, cap_end=True)  # the spire, dead and pale
    for p, q in (((1.3, -0.4, 27), (-3.6, 2.2, 32.5)), ((1.3, -0.9, 33), (6.0, 1.6, 37.5)), ((2.1, -1.1, 36.5), (-0.8, -4.0, 40.0))):
        a, b = Vector(p), Vector(q)
        pale.tube(m, [(a, 0.6), (a.lerp(b, 0.55) - UP * 0.5, 0.36), (b, 0.08)], lod=lod, n=max(3, n - 3))
    gold, dark = [P.flat(h, name='woodSting' + h[1:], bands=True) for h in ('#b48a42', '#8f6a34')]
    for k, (ang, r, z, s) in enumerate(((-1.95, 12.6, 23.4, 1.25), (0.55, 12.2, 23.0, 1.0), (2.6, 13.0, 23.8, 1.1))):  # the nests, papery, in rings, a hole below
        at = Vector((r * math.cos(ang), r * math.sin(ang), z))
        bark.tube(m, [(at + UP * 2.6 * s, 0.22), (at, 0.3)], lod=lod, n=4)
        prof = [(0.5, -5.2), (1.05, -4.6), (1.0, -4.3), (1.5, -3.5), (1.42, -3.2), (1.75, -2.2), (1.62, -1.9), (1.55, -1.0), (0.9, -0.2), (0.15, 0.2)]
        m.lathe([(a_ * s, b_ * s) for a_, b_ in (prof if lod == 0 else prof[::3] + prof[-1:])], gold, n=(12, 8, 5)[lod], smooth=False, M=Matrix.Translation(at))
        m.lathe([(0, -5.15 * s), (0.5 * s, -5.2 * s)], P.flat('#2a2017', name='woodHole'), n=(12, 8, 5)[lod], smooth=False, M=Matrix.Translation(at), hint=(0, 0, -1))
    if lod == 0:
        moss = P.flat('#6f8a4e', name='woodTreeMoss')
        for k in range(22):  # long moss from the boughs
            c, r = tops[(k * 5) % len(tops)]
            a, long = 2.4 * k, rnd.uniform(3, 7)
            p = c + Vector((0.6 * r * math.cos(a), 0.6 * r * math.sin(a), -0.6))
            m.add([tuple(p + Vector((-0.22, 0, 0))), tuple(p + Vector((0.22, 0.1, 0))), tuple(p + Vector((0.12, 0.2, -long * 0.6))), tuple(p + Vector((0.0, 0.1, -long))), tuple(p + Vector((-0.14, 0, -long * 0.55)))], [(0, 1, 2, 3, 4), (4, 3, 2, 1, 0)], moss, smooth=False)
    return L._out(m, [], 43)


# -- the Southern Wilds ----------------------------------------------------------------------------------------------------------

def _cord(m, pts, lod, papers=True, r=0.13, sag=0.8):
    """The red cord, from point to point, with ribbons tied on it and here and there a paper charm."""
    if lod == 2:
        r *= 2
    red, paper, ink = P.flat(RED, name='woodCord'), P.flat('#d9b45a', name='woodCharm'), P.flat('#8f2a22', name='woodCharmInk')
    for a, b in zip(pts, pts[1:]):
        a, b = Vector(a), Vector(b)
        n = 8 if lod == 0 else 4
        run = [a.lerp(b, i / n) - UP * 4 * sag * (i / n) * (1 - i / n) for i in range(n + 1)]
        m.tube([(tuple(p), r) for p in run], red, n=(6, 4, 3)[lod], smooth=True)
        if papers and lod == 0:
            along, out = (b - a).normalized(), Vector((0, -0.03, 0))
            for j, p in enumerate(run[1:-1]):
                p = p - UP * r * 0.6
                if j % 3 == 1:  # a charm, written down its middle
                    for half, long_, mat, off in ((0.13, 0.62, paper, out), (0.03, 0.46, ink, out * 2)):
                        s, top = along * half, p - UP * (0.31 - long_ / 2) + off
                        m.add([tuple(top - s), tuple(top + s), tuple(top + s - UP * long_), tuple(top - s - UP * long_)], [(0, 1, 2, 3)], mat, smooth=False, hint=(0, -1, 0))
                    continue
                for s, deep in ((-1, 0.95), (1, 0.7)):  # two tails of ribbon
                    q, e = p + along * 0.05 * s, p + along * 0.17 * s - UP * deep
                    m.add([tuple(q - along * 0.06), tuple(q + along * 0.06), tuple(e + along * 0.09), tuple(e - along * 0.07 + UP * 0.1)], [(0, 1, 2, 3)], red, smooth=False, hint=(0, -1, 0))


def _bound(m, at, r, z, lod):
    """The cord wound round a bole."""
    n = (20, 12, 8)[lod]
    m.tube([((at[0] + r * math.cos(2 * math.pi * i / n), at[1] + r * math.sin(2 * math.pi * i / n), z + 0.12 * math.sin(6 * math.pi * i / n)), 0.2) for i in range(n + 1)], P.flat(RED, name='woodCord'), n=(6, 4, 3)[lod], smooth=True)


def elder_of_trees(spec, lod=0):
    """The Elder of All Trees: two boles that met and grew into one before anybody was counting, with an arch between their feet
    a river could go through, and a crown that is a hill of its own."""
    _, m, rnd = _begin(spec, lod)
    cols, bark, leaf = [], Rind(OLD_BARK), _leaf(GOLDEN)
    for s in (-1, 1):
        spine = [(s * 16.0, 0, -2), (s * 14.5, 0.2, 4), (s * 12.0, 0.5, 11), (s * 7.5, 0.8, 18), (s * 3.0, 0.6, 24), (s * 2.0, 0.4, 31), (s * 5.0, 0.2, 38)]
        radii = [7.4, 5.6, 4.9, 4.7, 4.4, 3.2, 1.6]
        _bole(m, cols, spine, radii, bark, lod)
        _roots(m, cols, rnd, (s * 15.5, 0), 6.0, 11, 21.0, 7.0, bark, lod, skip=((math.pi if s > 0 else 0, 0.6),))
        _boughs(m, rnd, spine[3:], radii[3:], 8, 0.2, 21.0, 5.0, 8.0, bark, leaf, lod, vines=3)
        _bound(m, (s * 13.4, 0.35), 5.5, 7.4, lod)
        for k in range(3 if lod < 2 else 0):  # roots let down from the boughs that have reached the ground
            x, y = s * (22 + 4.5 * k), (-7.0, 6.5, -2.0)[k]
            bark.tube(m, [((x, y, 25), 0.35), ((x + 0.4, y, 12), 0.3), ((x - 0.2, y + 0.2, -0.5), 0.55)], lod=lod, n=6)
            cols.append(((x - 0.5, y - 0.4, -0.5), (x + 0.6, y + 0.6, 12)))
    _cord(m, [(-9.6, -4.4, 8.6), (0, -5.0, 10.2), (9.6, -4.4, 8.6)], lod, sag=1.0)
    for k in range(3):
        _crown(m, rnd, ((-9, 10, 0)[k], (-4, 4, 0)[k], (41, 42, 46)[k]), (8.6, 8.2, 9.6)[k], leaf, lod)
    return L._out(m, cols, 54)


def watchers_tree(spec, lod=0):
    """The Watcher's Platform: a gold-leaved giant with a deck high up on it, a small roof, a drum, and a stair nobody has
    mended lately."""
    look, m, rnd = _begin(spec, lod)
    look.tile = '#6b5b48'
    cols, bark, z = [], Rind(OLD_BARK), 8.6
    spine = [(0, 0, -1.5), (0, 0, 2.5), (0.5, 0.4, 9), (0.1, 0.8, 15), (0.5, 0.6, 21)]
    radii = [4.4, 3.1, 2.5, 2.1, 1.2]
    _bole(m, cols, spine, radii, bark, lod)
    _roots(m, cols, rnd, (0, 0), 3.5, 11, 13.5, 4.4, bark, lod, skip=((math.pi / 2, 0.45),))
    _deck(m, cols, (0, 0), 7.6, z, lod, gaps=((math.pi / 2, 1.1),))
    for k in range(7):
        a = 2 * math.pi * k / 7
        bark.tube(m, [((2.3 * math.cos(a), 2.3 * math.sin(a), z - 4.2), 0.36), ((6.4 * math.cos(a), 6.4 * math.sin(a), z - 0.25), 0.2)], lod=lod, n=(6, 4, 3)[lod], side_ref=(0, 0, 1))
    for x in (-2.0, 2.0):
        for y in (-6.0, -3.2):
            _solid(m, cols, (x - 0.1, y - 0.1, z), (x + 0.1, y + 0.1, z + 2.5), look.frame['Z'])
    L._hip(m, look, (0, -4.6), (2.2, 1.6), z + 2.5, 0.8, 1.4, lod, lift=0.4, horn=0.5, ball=False)
    if lod < 2:
        m.lathe([(0, -0.5), (0.55, -0.5), (0.66, 0), (0.55, 0.5), (0, 0.5)], P.flat('#8f3527', name='woodDrum'), n=12, smooth=True, M=Matrix.Translation((0, -4.6, z + 1.15)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
        P.lantern(m, (2.0, -6.3, z + 2.0), r=0.26, paper=kits.LANTERN_RED)
    _flight(m, cols, 0, 7.5, z, 2.0, lod)
    _bound(m, (0, 0), 3.2, 3.6, lod)
    _boughs(m, rnd, spine[1:], radii[1:], 8, 0.6, 11.0, 3.2, 5.0, bark, _leaf(GOLDEN), lod, vines=2)
    return L._out(m, cols, 28)


def last_red_cord(spec, lod=0):
    """The Last Red Cord: posts as thick as a man with the cord strung between them, ribbons and charms on it, bells, and on the far side
    nothing anybody has put a name to."""
    look, m, rnd = _begin(spec, lod)
    look.tile = '#5b5148'
    cols, wood, gilt = [], _bark('#7b5a3a'), G.dot('#c8962f')
    xs = (-14.0, -8.6, -3.2, 3.2, 8.6, 14.0)
    for k, x in enumerate(xs):
        if k in (2, 3):
            continue  # the gate's own
        h, r, y = 3.4 + 0.3 * (k % 2), 0.36, 0.5 * (k % 3) - 0.4
        m.lathe([(r * 1.15, -1.2), (r, 0.4), (r * 0.9, h), (r * 0.5, h + 0.35), (0, h + 0.4)], wood, n=(10, 7, 5)[lod], smooth=lod == 0, M=Matrix.Translation((x, y, 0)))
        cols.append(((x - r, y - r, -1), (x + r, y + r, h)))
        if lod < 2:
            for z in (h - 0.5, h - 0.75):
                m.lathe([(r * 1.1, z - 0.1), (r * 1.2, z), (r * 1.1, z + 0.1)], P.flat(RED, name='woodCord'), n=9, smooth=True, M=Matrix.Translation((x, y, 0)))
    ys = [0 if k in (2, 3) else 0.5 * (k % 3) - 0.4 for k in range(6)]
    hs = [2.8, 2.9, 4.3, 4.3, 2.9, 2.8]
    pts = [(x, y, h) for x, y, h in zip(xs, ys, hs)]
    _cord(m, pts[:3], lod, sag=0.5)
    _cord(m, pts[2:4], lod, sag=0.45)
    _cord(m, pts[3:], lod, sag=0.5)
    post = P.flat('#8f3527', name='woodRedPost')
    end = memorial.paifang(m, look, cols, 3.2, 6.2, lod, stone=P.flat(STONE, name='woodStone', bands=True), post={a: post for a in 'XYZ'}, board=(2.2, 0.85))
    if lod < 2:
        for k in range(7):
            x = -2.4 + 0.8 * k
            m.lathe([(0.16, 0), (0.12, 0.2), (0.05, 0.28), (0, 0.3)], gilt, n=7, smooth=True, M=Matrix.Translation((x, -0.1, 3.55 + 0.1 * abs(k - 3))))
        for k in range(8):  # what hunters leave before they go past it
            x = rnd.uniform(-3, 3)
            P.jar(m, (x, -1.4 - rnd.uniform(0, 0.8), 0), rnd.uniform(0.4, 0.7))
    return L._out(m, cols, end + 0.4)


def beast_idol(spec, lod=0):
    """The Beast Ancestor's Idol: something between a bear and a stag, sitting, in stone the moss has had for a thousand years.
    Red cord round its neck, as many times as there have been tamers."""
    _, m, rnd = _begin(spec, lod)
    cols, stone, dark, horn, moss = [], P.flat('#8f948a', name='woodIdol', bands=True), P.flat('#4d5148', name='woodCave', bands=True), P.flat(BONE, name='woodBone'), _leaf(JUNGLE)
    n, few = (16, 10, 6)[lod], (10, 7, 5)[lod]
    for r, z0, z1 in ((6.0, -1.5, 0.5), (4.8, 0.5, 1.3)):
        _solid(m, cols, (-r, -r * 0.92, z0), (r, r * 0.92, z1), P.stone(1.4, 0.7, hexcol=STONE))
    m.tube([((0, 2.0, 1.8), 2.9), ((0, 1.6, 3.6), 3.1), ((0, 0.8, 6.0), 2.7), ((0, 0.0, 8.0), 2.0), ((0, -0.6, 9.4), 1.5)], stone, n=n, smooth=True, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
    for s in (-1, 1):
        m.tube([((s * 1.7, -0.4, 7.0), 1.25), ((s * 2.0, -1.6, 4.6), 0.95), ((s * 1.8, -2.4, 2.4), 0.8), ((s * 1.8, -3.0, 1.75), 0.95)], stone, n=few, smooth=True, cap_end=True, side_ref=(0, 1, 0))
        m.tube([((s * 2.5, 1.8, 3.4), 1.6), ((s * 3.4, 0.2, 2.7), 1.3), ((s * 3.4, -1.8, 1.9), 0.75)], stone, n=few, smooth=True, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
        P.ball(m, (s * 1.15, -0.1, 11.5), 0.5, stone, n=7, rings=4, squash=(1, 0.5, 1.2))
        base = Vector((s * 0.6, -0.3, 11.6))
        stem = [base, base + Vector((s * 1.2, 0.5, 1.7)), base + Vector((s * 2.5, 0.4, 3.0)), base + Vector((s * 2.9, 0.0, 5.0))]
        m.tube([(tuple(p), r) for p, r in zip(stem, (0.34, 0.28, 0.2, 0.06))], horn, n=6 if lod == 0 else 4, smooth=True)
        if lod < 2:
            for at, to in ((stem[1], (s * -0.2, -1.2, 1.5)), (stem[2], (s * 1.6, -0.3, 0.9)), (stem[2], (s * 0.2, 1.0, 1.5))):
                m.tube([(tuple(at), 0.2), (tuple(at + Vector(to) * 0.6 + UP * 0.1), 0.13), (tuple(at + Vector(to)), 0.03)], horn, n=5, smooth=True)
            P.ball(m, (s * 0.62, -2.15, 10.8), 0.2, dark, n=7, rings=4)
            for k in range(3):
                m.lathe([(0.13, 0), (0.04, -0.4), (0, -0.5)], horn, n=5, smooth=True, M=Matrix.Translation((s * 1.8 + 0.4 * (k - 1), -3.8, 1.7)) @ Matrix.Rotation(-1.0, 4, 'X'))
    P.ball(m, (0, -0.9, 10.5), 1.55, stone, n=n, rings=(8, 5, 4)[lod], squash=(1, 1, 0.92))
    P.ball(m, (0, -2.3, 10.0), 0.85, stone, n=few, rings=5, squash=(0.9, 1.1, 0.75))
    P.ball(m, (0, -3.15, 10.2), 0.28, dark, n=6, rings=4, squash=(1.3, 0.6, 0.8))
    for k in range(4 if lod < 2 else 1):
        r, z = 1.72 + 0.12 * k, 9.1 - 0.34 * k
        m.tube([((r * math.cos(a), -0.45 + r * math.sin(a) + 0.06 * k, z + 0.25 * math.sin(a)), 0.15) for a in (2 * math.pi * i / 14 for i in range(15))], P.flat(RED, name='woodCord'), n=5, smooth=True)
    if lod < 2:
        for k in range(20):
            a, z = rnd.uniform(0, 6.283), rnd.choice((8.6, 7.6, 5.2, 4.4, 1.4))
            r = {8.6: 1.7, 7.6: 2.2, 5.2: 2.9, 4.4: 3.1, 1.4: 4.2}[z]
            P.ball(m, (r * math.cos(a), 1.0 + r * math.sin(a) * 0.9, z), rnd.uniform(0.5, 0.95), moss[k % 3], n=6, rings=3, squash=(1, 1, 0.4))
    cols += [((-3.6, -2.0, 1.3), (3.6, 4.6, 5.6)), ((-2.6, -2.8, 1.3), (2.6, 3.2, 12))]
    return L._out(m, cols, 18)


def stockade(spec, lod=0):
    """Redcord Watch's stockade: a length of it, a gate in it with a roofed walk over, or a tower."""
    look, m, rnd = _begin(spec, lod)
    look.tile = '#5b5148'
    cols, log, dark = [], _bark('#80603c'), G.dot('#5f452d')
    kind = spec['part']

    def stakes(x0, x1, y=0.0, tall=4.2):
        count = max(2, round((x1 - x0) / (0.46 if lod == 0 else 0.9 if lod == 1 else 2.0)))
        wide = (x1 - x0) / count
        for k in range(count):
            x, h = x0 + wide * (k + 0.5), tall + rnd.uniform(-0.22, 0.22)
            m.lathe([(wide * 0.53, -1.2), (wide * 0.5, h - 0.5), (0, h + 0.15)], log, n=(7, 5, 4)[lod], smooth=lod == 0, M=Matrix.Translation((x, y, 0)))
        cols.append(((x0, y - 0.3, -1), (x1, y + 0.3, tall)))
        for z in (1.2, 3.0):
            m.box((x0, y + 0.18, z), (x1, y + 0.38, z + 0.22), dark)
    if kind == 'wall':
        stakes(-6.05, 6.05)
        if lod < 2:  # the walk behind it
            m.box((-6.05, 0.3, 2.55), (6.05, 1.7, 2.7), P.flat('#9a7a50', name='woodDeck', bands=True))
            for x in (-4.5, 0, 4.5):
                m.box((x - 0.1, 1.5, -0.8), (x + 0.1, 1.7, 2.55), dark)
            _cord(m, [(-6.0, -0.34, 3.5), (0, -0.34, 3.5), (6.0, -0.34, 3.5)], lod, r=0.07, sag=0.28)
    elif kind == 'gate':
        stakes(-8.0, -3.1)
        stakes(3.1, 8.0)
        for s in (-1, 1):
            _solid(m, cols, (s * 2.75 - 0.35, -0.9, -1.2), (s * 2.75 + 0.35, -0.2, 5.0), log)
            _solid(m, cols, (s * 2.75 - 0.35, 1.2, -1.2), (s * 2.75 + 0.35, 1.9, 5.0), log)
            m.box((-1.25, -0.08, 0.15), (1.25, 0.08, 3.9), P.flat('#6d4c30', name='woodGate', bands=True), M=Matrix.Translation((s * 2.35, 1.6, 0)) @ kit.rot_z(s * 82))
        _solid(m, cols, (-3.6, -1.1, 4.6), (3.6, 2.1, 5.0), dark)
        xs, ys = L._storey(m, look, L.Stones(), (0, 0.5), (3.0, 1.4), 3, 1, 5.0, 2.3, lod, r=0.14, solid=True)
        cols.append(((-3.0, -0.9, 5.0), (3.0, 1.9, 7.3)))
        L._hip(m, look, (0, 0.5), (3.0, 1.4), 7.3, 1.2, 1.7, lod, lift=0.5, horn=0.8, ball=False)
        if lod < 2:
            P.panel(m, look.sign, (0, -1.2, 4.25), 2.6, 0.75, face=0, depth=0.12)
            for s in (-1, 1):
                P.lantern(m, (s * 2.0, -1.3, 3.7), r=0.3, paper=kits.LANTERN_RED)
        _cord(m, [(-3.0, -1.25, 5.5), (0, -1.25, 5.5), (3.0, -1.25, 5.5)], lod, r=0.1, sag=0.3)
    else:
        for sx in (-1, 1):
            for sy in (-1, 1):
                m.strut((sx * 2.1, sy * 2.1, -1.0), (sx * 1.7, sy * 1.7, 7.0), 0.4, 0.4, log)
                cols.append(((sx * 2.0 - 0.3, sy * 2.0 - 0.3, -1), (sx * 2.0 + 0.3, sy * 2.0 + 0.3, 6.6)))
        if lod < 2:
            for a in range(4):
                M = kit.rot_z(90 * a)
                m.strut(tuple(M @ Vector((-2.0, -2.0, 0.8))), tuple(M @ Vector((1.8, -1.8, 6.0))), 0.16, 0.16, dark)
        _solid(m, cols, (-2.5, -2.5, 6.6), (2.5, 2.5, 6.9), P.flat('#9a7a50', name='woodDeck', bands=True))
        for a in range(4):
            m.box((-2.5, -2.5, 6.9), (2.5, -2.35, 7.9), log, M=kit.rot_z(90 * a))
        for sx in (-1, 1):
            for sy in (-1, 1):
                m.box((sx * 2.3 - 0.11, sy * 2.3 - 0.11, 6.9), (sx * 2.3 + 0.11, sy * 2.3 + 0.11, 9.2), dark)
        L._hip(m, look, (0, 0), (2.4, 2.4), 9.2, 1.1, 1.9, lod, lift=0.5, horn=0.7, ball=False)
        if lod < 2:
            P.lantern(m, (0, 0, 8.5), r=0.4, paper=kits.LANTERN_RED)
    return L._out(m, cols, 11)


def stone_ring(spec, lod=0):
    """A ring of stones in the Giants' Hollow, a worn floor in the middle of it, and the marks of something's antlers on the
    tallest."""
    _, m, rnd = _begin(spec, lod)
    cols, rock, moss = [], _rock(), _leaf(JUNGLE)
    m.lathe([(8.0, -1.0), (7.8, 0.14), (0, 0.2)], P.stone(1.8, 1.2, hexcol=STONE), n=(28, 16, 10)[lod], smooth=False)
    cols += [((-7.2, -2.9, -1), (7.2, 2.9, 0.15)), ((-2.9, -7.2, -1), (2.9, 7.2, 0.15)), ((-5.5, -5.5, -1), (5.5, 5.5, 0.15))]
    for k in range(11):
        a = 2 * math.pi * k / 11 + 0.15
        if abs((a + math.pi / 2 + math.pi) % (2 * math.pi) - math.pi) < 0.2:
            continue
        x, y, h = 10.4 * math.cos(a), 10.4 * math.sin(a), rnd.uniform(2.6, 5.4)
        M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z') @ Matrix.Rotation(rnd.uniform(-0.12, 0.12), 4, 'X') @ Matrix.Rotation(rnd.uniform(-0.1, 0.1), 4, 'Y')
        m.taper((0, 0), -1.2, h * 0.7, (1.9, 1.2), (1.6, 1.0), rock, M=M)
        m.taper((0.1, 0), h * 0.7, h, (1.6, 1.0), (0.8, 0.6), rock, M=M)
        cols.append(((x - 0.85, y - 0.85, -1), (x + 0.85, y + 0.85, h * 0.9)))
        if lod < 2:
            P.ball(m, (x, y, h), 0.75, moss[k % 3], n=6, rings=3, squash=(1, 1, 0.4))
            P.ball(m, (x * 1.08, y * 1.08, 0.1), 1.0, moss[(k + 1) % 3], n=6, rings=3, squash=(1, 1, 0.45))
    return L._out(m, cols, 6)


def eldest_stump(spec, lod=0):
    """The stump of the eldest tree: as wide as a village square, its rings still showing, and over the hollow in its side a pair
    of antlers no stag ever dropped."""
    _, m, rnd = _begin(spec, lod)
    cols, bark, wood, horn = [], Rind('#75664c'), P.flat('#b08d5c', name='woodRings', bands=True), P.flat(BONE, name='woodBone')
    n, R = (40, 22, 14)[lod], 12.0

    def rim(k, z, rough=0.0):
        return [(R * k * (1 + 0.06 * math.sin(5 * a + 1) + 0.03 * math.sin(11 * a)) * math.cos(a), R * k * (1 + 0.06 * math.sin(5 * a + 1) + 0.03 * math.sin(11 * a)) * math.sin(a), z + rough * (math.sin(4 * a) + 0.6 * math.sin(9 * a + 2))) for a in (2 * math.pi * i / n for i in range(n))]
    rows = [rim(1.3, -1.5), rim(1.1, 1.0), rim(1.0, 3.2), rim(0.98, 5.4, 0.55)]
    gone = set()
    for j in range(2):
        for i in range(n):
            q = (rows[j][i], rows[j][(i + 1) % n], rows[j + 1][(i + 1) % n], rows[j + 1][i])
            if sum(p[1] for p in q) < 0 and abs(sum(p[0] for p in q) / 4) < 2.6:
                gone.add((j, i))
    bark.skin(m, rows, [(0, 0, -1.5), (0, 0, 1.0), (0, 0, 3.2), (0, 0, 5.4)], lod, gone)
    tops = [rim(0.98, 5.4, 0.55), rim(0.8, 4.9), rim(0.55, 4.85), rim(0.3, 4.9)]
    for j in range(3):
        m.add(tops[j] + tops[j + 1], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], (wood, _bark('#9c7a4e'), wood)[j], smooth=False, hint=(0, 0, 1))
    m.add(tops[3], [tuple(range(n))], _bark('#8a6a42'), smooth=False, hint=(0, 0, 1))
    m.lathe([(0, 3.6), (3.0, 3.4), (3.4, 0), (3.4, -0.5)], P.flat('#1f1a16', name='woodNight'), n=12, smooth=False, M=Matrix.Translation((0, -9.4, 0)), hint=lambda c: Vector((-c.x, -9.4 - c.y, 1 - c.z)))
    _roots(m, cols, rnd, (0, 0), 11.0, 13, 20.0, 4.6, bark, lod, skip=((-math.pi / 2, 0.34),))
    for s in (-1, 1):
        base = Vector((s * 2.6, -11.4, 4.4))
        stem = [base, base + Vector((s * 2.8, -0.8, 2.2)), base + Vector((s * 5.2, -0.4, 5.0)), base + Vector((s * 5.8, 0.4, 8.6)), base + Vector((s * 4.6, 0.8, 11.6))]
        m.tube([(tuple(p), r) for p, r in zip(stem, (0.75, 0.62, 0.5, 0.34, 0.06))], horn, n=(9, 6, 4)[lod], smooth=True, cap_start=True)
        for i, to in ((1, (s * 0.4, -2.2, 2.6)), (2, (s * 3.4, -0.8, 1.8)), (2, (s * -1.8, -1.0, 3.0)), (3, (s * 2.8, 0.2, 2.6)), (3, (s * -2.0, 0.4, 2.2))):
            p, to = stem[i], Vector(to)
            m.tube([(tuple(p), 0.4), (tuple(p + to * 0.55 - UP * 0.15), 0.25), (tuple(p + to), 0.04)], horn, n=(7, 5, 3)[lod], smooth=True)
    if lod < 2:
        green = _leaf(GOLDEN)
        for k in range(9):  # it has not entirely given up
            a = 0.5 + 0.6 * k
            x, y = 9.8 * math.cos(a), 9.8 * math.sin(a)
            bark.tube(m, [((x, y, 4.8), 0.14), ((x * 1.05, y * 1.05, 6.6), 0.06)], lod=lod, n=4)
            _crown(m, rnd, (x * 1.05, y * 1.05, 6.8), 0.9, green, 1)
    for k in range(4):
        a = math.pi / 8 * (2 * k + 1) / 2
        x, y = R * 0.97 * math.cos(a), R * 0.97 * math.sin(a)
        cols.append(((-x, -min(y, 8.5) if abs(x) > 3 else -8.5, -1), (x, y, 5.0)))
    return L._out(m, cols, 18)


BUILDINGS = [
    ('motherTree', 74.0, 46.0, {'land': 'motherTree'}),
    ('perchA', 14.0, 24.0, {'land': 'perch', 'up': 4.6}),
    ('perchB', 14.0, 22.0, {'land': 'perch', 'up': 3.8, 'drapes': 0}),
    ('coiledIdol', 13.0, 13.0, {'land': 'coiledIdol'}),
    ('vineGate', 16.0, 6.0, {'land': 'vineGate'}),
    ('bambooGate', 11.0, 4.0, {'land': 'bambooGate'}),
    ('beastPen', 34.0, 26.0, {'land': 'beastPen'}),
    ('venomPoolA', 20.0, 16.0, {'land': 'venomPool'}),
    ('venomPoolB', 12.0, 10.0, {'land': 'venomPool'}),
    ('hangingGarden', 32.0, 24.0, {'land': 'hangingGarden'}),
    ('mothersNest', 22.0, 20.0, {'land': 'mothersNest'}),
    ('hollowTree', 34.0, 34.0, {'land': 'hollowTree'}),
    ('sageTree', 34.0, 34.0, {'land': 'hollowTree', 'base': 'hollowTree', 'quiet': True}),  # the Root Sage's, in the Southern Wilds: the same tree, and nothing in it
    ('hollowTreeCrown', 46.4, 47.6, {'land': 'hollowTreeCrown'}),
    ('elderOfTrees', 80.0, 44.0, {'land': 'elderOfTrees'}),
    ('watchersTree', 28.0, 34.0, {'land': 'watchersTree'}),
    ('lastRedCord', 30.0, 4.0, {'land': 'lastRedCord'}),
    ('beastIdol', 12.0, 11.0, {'land': 'beastIdol'}),
    ('stockadeWall', 12.0, 3.0, {'land': 'stockade', 'part': 'wall'}),
    ('stockadeGate', 16.0, 5.0, {'land': 'stockade', 'part': 'gate'}),
    ('stockadeTower', 6.0, 6.0, {'land': 'stockade', 'part': 'tower'}),
    ('stoneRing', 24.0, 24.0, {'land': 'stoneRing'}),
    ('eldestStump', 36.0, 36.0, {'land': 'eldestStump'}),
]
L.RECIPES.update({'motherTree': mother_tree, 'perch': perch, 'coiledIdol': coiled_idol, 'vineGate': vine_gate, 'bambooGate': bamboo_gate, 'beastPen': beast_pen, 'venomPool': venom_pool, 'hangingGarden': hanging_garden,
                  'mothersNest': mothers_nest, 'hollowTree': hollow_tree, 'hollowTreeCrown': lambda spec, lod=0: tree_crown(dict(spec, seed=spec['name']), lod), 'elderOfTrees': elder_of_trees, 'watchersTree': watchers_tree, 'lastRedCord': last_red_cord, 'beastIdol': beast_idol,
                  'stockade': stockade, 'stoneRing': stone_ring, 'eldestStump': eldest_stump})
