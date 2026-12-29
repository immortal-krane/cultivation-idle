"""What the undergrounds of the sixteen lands share (undergrounds.py): the land's own rock, the marks its words ask for, vaults, doors,
water, and the small things that lie about in tombs, cellars and sea caves. Drawn and walked as the mines are (caverns.py, cave_parts.py).

A spot here carries two more things than a mine's: `id`, the name the spots files use for it (src/steam/spots/lands), and `kind`:
`mark` a step of a task, `person` where somebody named stands, `thing` what one looks at, `crowd` where anybody may stand.
"""
import math

from mathutils import Matrix, Vector

import caverns
import caves
import furniture as F
import kit
import kits
import parts as P
from cave_parts import I, box, hew, loose, oil_lamp
from caves import mat, rockwall

# The kits' own materials that no piece of this set makes by itself, in the kits' colours (the mines ask for none of these).
caves.OWN.update({'kitBronze': ('#5c5236', 5, 0.16), 'kitGilt': (P.BRASS, 3, 0.08), 'scroll': ('#d8cdb2', 3, 0.08), 'candle': ('#d9c79a', 3, 0.08), 'slitDark': ('#2b2826', 3, 0.08),
                  'vatWater': ('#2e3b40', 3, 0.08), 'vat4a4740': ('#4a4740', 5, 0.14), 'potGlaze3f5a6e': ('#3f5a6e', 5, 0.14), 'bone': ('#d6cdb4', 3, 0.08),
                  **{'vegLeaf' + h: ('#' + h, 6, 0.18) for h in ('6f8a4a', '86995a', '57733f')}})
ROCK = {}  # the kit's name for a rock: Unity's (build.py, CAVE)
DARK, WOOD = P.WOOD_DARK, P.WOOD


def ground(tag, rock, floor, rough=0.2):
    """A land's rock and the floor in it, in its own colours (Underground.cs has the same ones for its mines)."""
    ROCK['under' + tag], ROCK['under' + tag + 'Floor'] = 'Rock_' + rock, 'Floor_' + floor
    return lambda: (P.flat('#' + floor, name='under' + tag + 'Floor'), rockwall('under' + tag, '#' + rock, rough))


def rubbly(tag, rock, seam='#6f6a61'):
    """The loose stone that lies about in it, for a whole plan (cave_parts.loose)."""
    ROCK['under' + tag + 'Loose'] = 'Rock_' + rock
    return loose(('under' + tag + 'Loose', '#' + rock), ('flat' + seam.lstrip('#'), seam))


def deg(d):
    return math.radians(d)


def ahead(face):
    """The way one looks who faces `face`: 0 is toward -y, 180 toward +y, 90 toward +x, -90 toward -x."""
    return Vector((math.sin(deg(face)), -math.cos(deg(face)), 0))


# -- who and what is where -----------------------------------------------------------------------------------------

def mark(c, name, x, y, z, face=180, kind='mark', act='stand', dark=False):
    c.spot(act, I, x, y, face, z=z)
    c.spots[-1].update(id=name, kind=kind)
    if dark:  # meant to be black: the words say so
        c.spots[-1]['dark'] = True


def person(c, name, x, y, z, face=0, act='stand'):
    mark(c, name, x, y, z, face, 'person', act)


def thing(c, name, x, y, z, face=180, act='stand'):
    mark(c, name, x, y, z, face, 'thing', act)


def crowd(c, rows):
    for k, (x, y, z, f) in enumerate(rows):
        mark(c, f'crowd{k + 1}', x, y, z, f, 'crowd')


# -- ways in that are not a cave's mouth ----------------------------------------------------------------------------

def ways(c, y=4.2):
    c.spot('arrive', I, 0, y, 180)
    c.spot('leave', I, 0, 1.7, 0)


def door_in(c, w=1.5, h=2.2, wood=DARK, reach=8.0, light=True):
    """The way back up is a door in the end wall (at y 0) and not the day."""
    t = P.timber(wood)
    for s in (-1, 1):
        c.m.box((s * (w / 2 + 0.09) - 0.09, 0.0, 0), (s * (w / 2 + 0.09) + 0.09, 0.2, h + 0.16), t['Z'])
    c.m.box((-w / 2 - 0.26, 0.0, h), (w / 2 + 0.26, 0.24, h + 0.2), t['X'])
    n = 5
    for k in range(n):
        a = -w / 2 + w * k / n
        c.m.box((a + 0.008, 0.02, 0.02), (a + w / n - 0.008, 0.1, h), t['Z'])
    for z in (0.5, 1.7):
        c.m.box((-w / 2, 0.1, z), (w / 2, 0.14, z + 0.12), mat('hoopIron'))
    c.cols.append([-w / 2 - 0.3, -0.2, 0, w / 2 + 0.3, 0.2, h + 0.3])
    if light:
        sconce(c, w / 2 + 0.45, 0.0, 1.75, 180, reach)
    ways(c)


def ladder_in(c, top, wood=DARK, reach=10.0, sky=True, half=1.2):
    """The way in is a shaft over y 0.2 to 2.6 with a ladder down its back wall. `top`: the height of the day; the shaft's rock is the plan's own."""
    P.ladder(c.m, (0, 1.05, 0), (0, 0.45, top - 0.6), 0.62, P.timber(wood), rungs=round(top / 0.34))
    c.cols.append([-0.45, 0.2, 0, 0.45, 1.15, 2.6])
    if sky:
        c.m.add([(-half - 0.6, -0.4, top - 0.4), (half + 0.6, -0.4, top - 0.4), (half + 0.6, 3.2, top - 0.4), (-half - 0.6, 3.2, top - 0.4)], [(0, 1, 2, 3)], P.flat('#cfdbe0', name=caverns.SKY), smooth=False, hint=(0, 0, -1))
        c.light(0, 1.6, 3.4, reach, day=True)
    ways(c)


def stream(c, pts, r, up=0.1):
    """Water standing or running along a way: a sheet as wide as the rock lets it be, `up` over the floor."""
    pts = [Vector(p) for p in pts]
    v, n = [], len(pts)
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).to_2d().normalized()
        w = r / max(0.6, abs(d.dot((pts[min(i + 1, n - 1)] - p).to_2d().normalized())) if i < n - 1 and i > 0 else 1.0)
        v += [(p.x - d.y * w, p.y + d.x * w, p.z + up), (p.x + d.y * w, p.y - d.x * w, p.z + up)]
    c.m.add(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)], mat('pondWater'), smooth=False, hint=(0, 0, 1))


def pool(c, x0, x1, y0, y1, z):
    c.m.add([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], mat('pondWater'), smooth=False, hint=(0, 0, 1))


def disc(c, x, y, z, r, m, n=20):
    c.m.add([(x + r * math.cos(math.tau * k / n), y + r * math.sin(math.tau * k / n), z) for k in range(n)], [tuple(range(n))], m, smooth=False, hint=(0, 0, 1))


# -- vaults, ribs, doors, for halls that somebody built ----------------------------------------------------------------

def arc(w, spring, top, n=10):
    """Half an oval from wall to wall: (across, up)."""
    return [(-w / 2 * math.cos(math.pi * k / n), spring + (top - spring) * math.sin(math.pi * k / n)) for k in range(n + 1)]


def vault(c, x0, x1, y0, y1, spring, top, m, axis='y', n=10, ends=''):
    """A round vault under a square hall's flat roof. One sees it only from below; the hollow behind it is never seen.
    `ends`: '-' or '+' where the vault stops in the open and its end is to be closed."""
    a0, a1, b0, b1 = (x0, x1, y0, y1) if axis == 'y' else (y0, y1, x0, x1)
    prof, mid, steps = arc(a1 - a0, spring, top, n), (a0 + a1) / 2, max(1, round((b1 - b0) / 3.0))
    put = (lambda a, b, z: (a, b, z)) if axis == 'y' else (lambda a, b, z: (b, a, z))
    v = [put(mid + a, b0 + (b1 - b0) * j / steps, z) for j in range(steps + 1) for a, z in prof]
    f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(steps) for i in range(n)]
    c.m.add(v, f, m, smooth=True, hint=lambda q: (Vector((mid - q.x, 0, spring - 0.3 - q.z)) if axis == 'y' else Vector((0, mid - q.y, spring - 0.3 - q.z))))
    for sign, b in (('-', b0), ('+', b1)):
        if sign in ends:
            way = (0, -1, 0) if sign == '-' else (0, 1, 0)
            way = way if axis == 'y' else (way[1], 0, 0)
            c.m.add([put(mid + a, b, z) for a, z in prof] + [put(mid + a, b, top + 0.6) for a, _ in prof], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, smooth=False, hint=way)


def rib(c, x0, x1, y, spring, top, m, axis='y', wide=0.4, proud=0.16, foot=None, n=10):
    """An arch that stands out of a vault, on two flat piers down to `foot`."""
    mid, w = (x0 + x1) / 2, x1 - x0
    put = (lambda a, b, z: Vector((a, b, z))) if axis == 'y' else (lambda a, b, z: Vector((b, a, z)))
    outer, inner = arc(w, spring, top, n), arc(w - 2 * proud, spring, top - proud, n)
    if foot is not None:
        inner, outer = [(-w / 2 + proud, foot)] + inner + [(w / 2 - proud, foot)], [(-w / 2, foot)] + outer + [(w / 2, foot)]
    k = len(inner)
    v = [put(mid + a, y + s * wide / 2, z) for s in (-1, 1) for ring in (inner, outer) for a, z in ring]
    along = (lambda s: (0, s, 0)) if axis == 'y' else (lambda s: (s, 0, 0))
    heart = put(mid, y, spring)
    c.m.add(v, [(i, i + 1, 2 * k + i + 1, 2 * k + i) for i in range(k - 1)], m, smooth=False, hint=lambda q: (Vector((heart.x - q.x, 0, spring - q.z if q.z > spring else 0)) if axis == 'y' else Vector((0, heart.y - q.y, spring - q.z if q.z > spring else 0))))
    for s, o in ((-1, 0), (1, 2 * k)):
        c.m.add(v[o:o + 2 * k], [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)], m, smooth=False, hint=along(s))


def hoop(c, at, face, r, h, square, m, wide=0.45, proud=0.14, n=14):
    """A ring of dressed stone in a round tunnel (caverns.Cavern.tunnel, the same r, h and square), looking along `face`."""
    M = Matrix.Translation(at) @ kit.rot_z(face)

    def prof(a, b):
        out = []
        for k in range(n + 1):
            t = math.pi * k / n
            q, s = math.cos(t), math.sin(t)
            out.append((a * math.copysign(abs(q) ** (2 / square), q), b * abs(s) ** (2 / square)))
        return out
    inner, outer = prof(r - proud, h - proud), prof(r + 0.3, h + 0.3)
    v = [M @ Vector((a, s * wide / 2, z)) for s in (-1, 1) for ring in (inner, outer) for a, z in ring]
    k, heart, d = n + 1, M @ Vector((0, 0, h * 0.35)), M.to_3x3() @ Vector((0, 1, 0))
    c.m.add(v, [(i, i + 1, 2 * k + i + 1, 2 * k + i) for i in range(n)], m, smooth=False, hint=lambda q: heart - q)
    for s, o in ((-1, 0), (1, 2 * k)):
        c.m.add(v[o:o + 2 * k], [(i, i + 1, k + i + 1, k + i) for i in range(n)], m, smooth=False, hint=tuple(d * s))


def hoops(c, pts, r, h, square, m, every=6.0, first=0.5, **kw):
    pts = [Vector(p) for p in pts]
    for a, b in zip(pts, pts[1:]):
        d = b - a
        n = max(1, round(d.to_2d().length / every))
        side = Vector((-d.y, d.x, 0)).normalized() * (r + 0.55)
        for i in range(n):
            q = a + d * ((i + first) / n)
            if any(c.open(*(q + side * s + Vector((0, 0, up)))) for s in (-1, 1) for up in (0.4, h * 0.6)):
                continue  # a ring stands against rock, never free in a room it leads to
            hoop(c, q, math.degrees(math.atan2(-d.x, d.y)), r, h, square, m, **kw)


def frame(c, x, y, z, face, w, h, m, t=0.28, d=0.7, sill=False):
    """Two jambs and a lintel round a way through a wall, `w` and `h` clear. They stand out a hand from the wall on both sides."""
    M = c.at(x, y, z, face)
    for s in (-1, 1):
        lo, hi = sorted((s * w / 2, s * (w / 2 + t)))
        c.m.box((lo, -d / 2, 0), (hi, d / 2, h), m, M=M)
        c.solid(M, (lo, -d / 2, 0), (hi, d / 2, h))
    c.m.box((-w / 2 - t - 0.12, -d / 2 - 0.05, h), (w / 2 + t + 0.12, d / 2 + 0.05, h + t * 1.2), m, M=M)
    if sill:
        c.m.box((-w / 2, -d / 2, -0.1), (w / 2, d / 2, 0.06), m, M=M)
    return M


def plank_leaf(c, M, w, h, wood=DARK, t=0.07, iron=True):
    """A door's leaf in the frame of `M`: hung at x 0, standing out along +x."""
    tm, n = P.timber(wood), max(2, round(w / 0.24))
    for k in range(n):
        c.m.box((w * k / n + 0.006, -t / 2, 0.04), (w * (k + 1) / n - 0.006, t / 2, h), tm['Z'], M=M)
    for z in (0.35, h - 0.5):
        c.m.box((0, -t / 2 - 0.025, z), (w, t / 2 + 0.025, z + 0.11), mat('hoopIron') if iron else tm['X'], M=M)
    c.solid(M, (0, -0.06, 0), (w, 0.06, h))


# -- light -----------------------------------------------------------------------------------------------------------

def sconce(c, x, y, z, face, reach=7.0, lit=True):
    """An oil lamp on a bracket in the wall at (x, y), standing out toward where `face` looks."""
    d = ahead(face)
    p = Vector((x, y, z))
    c.m.strut(p, p + d * 0.3, 0.06, 0.05, mat('hoopIron'))
    q = p + d * 0.26
    if lit:
        oil_lamp(c, q.x, q.y, z + 0.03)
        q = p + d * 0.55
        c.light(q.x, q.y, z + 0.35, reach)
    else:
        c.m.lathe([(0, 0), (0.07, 0), (0.12, 0.05), (0.1, 0.05), (0, 0.03)], mat('jar8a5a3c'), n=9, M=Matrix.Translation((q.x, q.y, z + 0.03)))


def brazier(c, x, y, z, reach=8.0, s=1.0):
    """A bronze pan of coals on three feet."""
    M = Matrix.Translation((x, y, z)) @ Matrix.Scale(s, 4)
    c.m.lathe([(0.1, 0.42), (0.34, 0.5), (0.42, 0.66), (0.37, 0.66), (0.3, 0.56), (0, 0.54)], mat('kitBronze'), n=14, M=M)
    for k in range(3):
        a = k * math.tau / 3
        P.pole(c.m, M @ Vector((0.3 * math.cos(a), 0.3 * math.sin(a), 0)), M @ Vector((0.22 * math.cos(a), 0.22 * math.sin(a), 0.52)), 0.035 * s, mat('kitBronze'), n=5)
    for k in range(9):
        a, d = k * 2.4, 0.24 * math.sqrt((k + 0.5) / 9)
        P.ball(c.m, tuple(M @ Vector((d * math.cos(a), d * math.sin(a), 0.6))), 0.085 * s, mat('lanternPaperff8a3c' if k % 3 else 'flat3a342c'), n=6, rings=4)
    c.cols.append([x - 0.38 * s, y - 0.38 * s, z, x + 0.38 * s, y + 0.38 * s, z + 0.7 * s])
    if reach:
        c.light(x, y, z + 1.0 * s, reach)


def hang(c, x, y, z, reach=9.0, low=2.9, paper=None):
    """A paper lantern on a cord from the roof, its foot never lower than a tall hat under it."""
    top = c.roof(x, y, z)
    at = min(top - 0.06, z + max(low, 2.8))
    P.lantern(c.m, (x, y, at), r=0.15, paper=paper or kits.LANTERN_CREAM)
    P.pole(c.m, (x, y, at - 0.02), (x, y, top + 0.1), 0.011, P.timber(DARK)['Z'], n=4)
    c.light(x, y, at - 0.35, reach)


def candles(c, x, y, z, n=3, reach=5.0):
    for k in range(n):
        a, h = k * 2.3, 0.1 + 0.05 * (k % 3)
        q = Matrix.Translation((x + 0.09 * math.cos(a) * (n > 1), y + 0.09 * math.sin(a) * (n > 1), z))
        c.m.lathe([(0, 0), (0.028, 0), (0.026, h), (0, h)], mat('candle'), n=6, M=q)
        c.m.lathe([(0, h + 0.01), (0.012, h + 0.03), (0, h + 0.09)], mat('lanternPaperffcf7a'), n=5, M=q)
    if reach:
        c.light(x, y, z + 0.4, reach)


# -- things ----------------------------------------------------------------------------------------------------------

def pole(c, p, q, r, m, n=6):
    P.pole(c.m, tuple(p), tuple(q), r, m if not isinstance(m, str) else mat(m), n=n)


def rope(c, pts, r=0.025, m='flatb59a6a', sag=0.0):
    pts = [Vector(p) for p in pts]
    for a, b in zip(pts, pts[1:]):
        if sag:
            q = a.lerp(b, 0.5) - Vector((0, 0, sag))
            pole(c, a, q, r, m, 4)
            pole(c, q, b, r, m, 4)
        else:
            pole(c, a, b, r, m, 5)


def chain(c, pts, r=0.045, every=0.16):
    """Iron links along a line, each turned from the last."""
    pts, iron = [Vector(p) for p in pts], mat('hoopIron')
    for a, b in zip(pts, pts[1:]):
        n = max(1, round((b - a).length / every))
        for k in range(n):
            p, q = a.lerp(b, (k + 0.05) / n), a.lerp(b, (k + 0.95) / n)
            c.m.strut(p, q, r * (1.9 if k % 2 else 0.7), r * (0.7 if k % 2 else 1.9), iron)


def sheet(c, x, y, z, w=0.22, d=0.3, turn=0, m='scroll'):
    """A leaf of paper lying flat."""
    c.m.box((-w / 2, -d / 2, 0), (w / 2, d / 2, 0.006), mat(m), M=Matrix.Translation((x, y, z)) @ kit.rot_z(turn), skip=('bottom',))


def scroll(c, x, y, z, turn=0, r=0.03, w=0.34):
    M = Matrix.Translation((x, y, z + r)) @ kit.rot_z(turn)
    pole(c, M @ Vector((-w / 2, 0, 0)), M @ Vector((w / 2, 0, 0)), r, 'scroll', 7)


def book(c, x, y, z, turn=0, m='flat3f5563', t=0.05):
    M = Matrix.Translation((x, y, z)) @ kit.rot_z(turn)
    c.m.box((-0.1, -0.14, 0), (0.1, 0.14, t), mat(m), M=M)
    c.m.box((-0.09, -0.145, 0.01), (0.105, 0.13, t - 0.01), mat('scroll'), M=M)


def cup(c, x, y, z, m='flatd8cdb2', s=1.0):
    c.m.lathe([(0, 0), (0.03 * s, 0), (0.045 * s, 0.055 * s), (0.038 * s, 0.055 * s), (0.02 * s, 0.015 * s), (0, 0.015 * s)], mat(m), n=8, M=Matrix.Translation((x, y, z)))


def shelf(c, x, y, z, face, w=1.4, h=1.8, d=0.34, levels=4, woods=None):
    """Bare shelves with their back to the wall. Returns the frame and the height of each board, to set things on."""
    M, t = c.at(x, y, z, face), woods or P.timber(WOOD)
    for s in (-1, 1):
        for q in (-d / 2 + 0.03, d / 2 - 0.03):
            c.m.box((s * (w / 2 - 0.03) - 0.03, q - 0.03, 0), (s * (w / 2 - 0.03) + 0.03, q + 0.03, h), t['Z'], M=M, skip=('bottom',))
    tops = []
    for k in range(levels):
        q = 0.16 + (h - 0.2) * k / max(1, levels - 1)
        c.m.box((-w / 2, -d / 2, q - 0.04), (w / 2, d / 2, q), t['X'], M=M)
        tops.append(q)
    c.solid(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, h))
    return M, tops


def bench(c, x, y, z, face, w=1.6, d=0.36, h=0.44, m=None, sit=True):
    """A plain bench: planks on two boards, or a block of stone if `m` is given."""
    M = c.at(x, y, z, face)
    if m:
        c.m.box((-w / 2, -d / 2, 0), (w / 2, d / 2, h), m, M=M, skip=('bottom',))
    else:
        t = P.timber(WOOD)
        c.m.box((-w / 2, -d / 2, h - 0.05), (w / 2, d / 2, h), t['X'], M=M)
        for s in (-1, 1):
            c.m.box((s * w * 0.38 - 0.03, -d / 2 + 0.03, 0), (s * w * 0.38 + 0.03, d / 2 - 0.03, h - 0.05), t['Z'], M=M)
    c.solid(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, h))
    return M


def pallet(c, x, y, z, face, cloth='kitCloth5f6e7a', straw=True, w=0.95):
    """Straw and a blanket on the floor, its head toward +y of its own frame."""
    M = c.at(x, y, z, face)
    c.m.box((-w / 2, -1.0, 0), (w / 2, 1.0, 0.14), mat('straw') if straw else mat('kitClothd8cdb2'), M=M, skip=('bottom',))
    for k in range(3):
        c.m.box((-w / 2 - 0.03, -0.96 + 0.42 * k, 0.12), (w / 2 + 0.03, -0.54 + 0.42 * k, 0.2 + 0.025 * (k % 2)), mat(cloth), M=M, skip=('bottom',))
    c.m.box((-0.24, 0.62, 0.14), (0.24, 0.9, 0.25), mat('kitClothc2b28a'), M=M)
    c.solid(M, (-w / 2, -1.0, 0), (w / 2, 1.0, 0.2))
    return M


def sacks(c, x, y, z, face=0, rows=((0, 0), (0.55, 0.05), (0.26, 0.42)), cloth='flatc9b48a'):
    M = c.at(x, y, z, face)
    for k, (u, up) in enumerate(rows):
        P.sack(c.m, mat(cloth), w=0.52, h=0.66, M=M @ Matrix.Translation((u, 0.06 * (k % 2), up)) @ kit.rot_z(37 * k) @ Matrix.Rotation(0.1 * (k % 3 - 1), 4, 'X'))
    a, b = min(r[0] for r in rows), max(r[0] for r in rows)
    c.solid(M, (a - 0.28, -0.28, 0), (b + 0.28, 0.34, 0.7 + max(r[1] for r in rows) * 0.6))


def crate(c, x, y, z, turn=0, w=0.6, d=0.45, h=0.42):
    M = c.at(x, y, z, turn)
    P.crate(c.m, (-w / 2, -d / 2, 0), (w / 2, d / 2, h), mat('plankedb98a52_0.12'), mat('flat6f4827'), M=M)
    c.solid(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, h))


def jars(c, spots, z, s=1.0, tones=('#7a3226', '#5a2f24', '#8a5a3c'), lids=('#a83a2a', '#c2a27a')):
    """Sealed jars, each about 0.7 high at size 1."""
    for k, (x, y) in enumerate(spots):
        q = s * (0.88 + 0.24 * c.rnd.random())
        P.jar(c.m, (x, y, z), q, body=tones[k * 7 % len(tones)], lid=lids[k * 5 % len(lids)])
        c.cols.append([x - 0.33 * q, y - 0.33 * q, z, x + 0.33 * q, y + 0.33 * q, z + 0.68 * q])


def well_rope(c, x, y, z, top):
    rope(c, [(x, y, top), (x, y, z)], 0.03)


def slab(c, x, y, z, face, w, h, m, t=0.16, lean=0.0):
    """A flat stone on its edge with its face to where `face` looks."""
    M = c.at(x, y, z, face) @ Matrix.Rotation(deg(-lean), 4, 'X')
    c.m.box((-w / 2, -t / 2, -0.03), (w / 2, t / 2, h), m, M=M)
    c.solid(c.at(x, y, z, face), (-w / 2, -t / 2, 0), (w / 2, t / 2 + h * math.sin(deg(lean)), h * math.cos(deg(lean))))
    return M


def blank(c, name, x, y, z, face, w, h, edge=None, face_m=None):
    """A plain panel on a wall where a picture belongs. The picture is the owner's to make: `c.blanks` says where and how large."""
    M = c.at(x, y, z, face)
    c.m.box((-w / 2, -0.05, -h / 2), (w / 2, 0.02, h / 2), face_m or mat('flatd8cdb2'), M=M)
    e = edge or mat('flat8d857a')
    for lo, hi in (((-w / 2 - 0.08, -0.08, -h / 2 - 0.08), (w / 2 + 0.08, 0.02, -h / 2)), ((-w / 2 - 0.08, -0.08, h / 2), (w / 2 + 0.08, 0.02, h / 2 + 0.08)),
                   ((-w / 2 - 0.08, -0.08, -h / 2), (-w / 2, 0.02, h / 2)), ((w / 2, -0.08, -h / 2), (w / 2 + 0.08, 0.02, h / 2))):
        c.m.box(lo, hi, e, M=M)
    if not hasattr(c, 'blanks'):
        c.blanks = []
    c.blanks.append((name, round(w, 1), round(h, 1)))


def strokes(c, x, y, z, face, rows, n, h=0.1, gap=0.07, line=0.2, m='flat3a342c', five=True, off=0.012):
    """Tally marks on a flat wall: `rows` of them, `n` in each, every fifth laid across its four."""
    M, k = c.at(x, y, z, face), mat(m)
    for r in range(rows):
        for i in range(n):
            u, v = (i - i // 5 * 0.0) * gap + i // 5 * gap * 0.9, -r * line
            if five and i % 5 == 4:
                a, b = u - 4.4 * gap, u - 0.4 * gap
                c.m.add([(a, -off, v), (b, -off, v + h * 0.8), (b, -off, v + h), (a, -off, v + h * 0.2)], [(0, 1, 2, 3)], k, smooth=False, hint=tuple(M.to_3x3() @ Vector((0, -1, 0))), M=M)
            else:
                c.m.add([(u - 0.011, -off, v), (u + 0.011, -off, v), (u + 0.011, -off, v + h), (u - 0.011, -off, v + h)], [(0, 1, 2, 3)], k, smooth=False, hint=tuple(M.to_3x3() @ Vector((0, -1, 0))), M=M)


def scribble(c, x, y, z, face, w, rows, m='flat3a342c', line=0.16, off=0.012, size=0.1):
    """Cut writing that nobody can read from here: short strokes in lines. The words are in the spots files."""
    M, k, way = c.at(x, y, z, face), mat(m), tuple(c.at(0, 0, 0, face).to_3x3() @ Vector((0, -1, 0)))
    for r in range(rows):
        u = -w / 2
        while u < w / 2 - size * 0.5 - (w * 0.3 if r == rows - 1 else 0):
            for _ in range(3):
                a, b = u + c.rnd.uniform(0, size * 0.7), -r * line + c.rnd.uniform(0, size * 0.75)
                if c.rnd.random() < 0.5:
                    q = [(a, -off, b), (a + size * 0.45, -off, b), (a + size * 0.45, -off, b + 0.016), (a, -off, b + 0.016)]
                else:
                    q = [(a, -off, b), (a + 0.016, -off, b), (a + 0.016, -off, b + size * 0.5), (a, -off, b + size * 0.5)]
                c.m.add(q, [(0, 1, 2, 3)], k, smooth=False, hint=way, M=M)
            u += size * 1.35


# -- people and beasts of stone or clay ---------------------------------------------------------------------------------

def statue(c, x, y, z, face, m, pose='stand', arms='held', hat='knot', s=1.0, stops=True, look=0, smile=None):
    """Somebody made of stone or clay, plain and a little stiff. `arms`: held before the body, `out` one hand held out to the side it
    looks past, `give` both hands open before it, `lap`, `tiller` one hand to the right and back,
    `ahead` one hand pointing before it, `behind` one hand pointing past its own shoulder. `pose`: stand, sit (0.44 high), kneel.
    `look`: how far the head is turned, as `face` is counted. `smile`: what its smile is cut in."""
    M = c.at(x, y, z, face) @ Matrix.Scale(s, 4)
    up = {'stand': 0.0, 'sit': -0.42, 'kneel': -0.62}[pose]
    if pose == 'stand':
        prof = [(0, 0), (0.33, 0), (0.3, 0.1), (0.25, 0.6), (0.21, 1.0), (0.255, 1.3), (0.2, 1.43), (0.085, 1.5), (0.075, 1.56), (0, 1.56)]
    elif pose == 'sit':
        prof = [(0, 0.4), (0.24, 0.4), (0.21, 0.6), (0.255, 0.88), (0.2, 1.01), (0.085, 1.08), (0.075, 1.14), (0, 1.14)]
        c.m.lathe([(0, 0), (0.27, 0), (0.24, 0.3), (0.22, 0.54), (0, 0.56)], m, n=10, M=M @ Matrix.Translation((0, -0.3, 0)) @ Matrix.Diagonal((1, 0.72, 1, 1)))
        c.m.box((-0.24, -0.38, 0.38), (0.24, 0.06, 0.56), m, M=M)
    else:
        prof = [(0, 0), (0.34, 0), (0.33, 0.14), (0.22, 0.34), (0.255, 0.68), (0.2, 0.81), (0.085, 0.88), (0.075, 0.94), (0, 0.94)]
    c.m.lathe(prof, m, n=12, M=M @ Matrix.Diagonal((1, 0.74, 1, 1)))
    B = M @ Matrix.Translation((0, -0.02, up))
    H = B @ kit.rot_z(look)
    P.ball(c.m, (0, 0, 1.68), 0.13, m, n=10, squash=(0.92, 1, 1.12), M=H, rings=6)
    c.m.box((-0.02, -0.155, 1.63), (0.02, -0.11, 1.69), m, M=H)
    if smile:
        for k in range(4):  # a line from cheek to cheek, up at both ends
            a, b = (-0.056 + 0.028 * q for q in (k, k + 1))
            c.m.strut(*(H @ Vector((q, -0.122 + 5.5 * q * q, 1.592 + 9 * q * q)) for q in (a, b)), 0.011, 0.011, smile)
    if hat == 'knot':
        P.ball(c.m, (0, 0.03, 1.85), 0.055, m, n=7, M=H, rings=4)
    elif hat == 'cap':
        c.m.box((-0.13, -0.12, 1.75), (0.13, 0.13, 1.85), m, M=H)
        for q in (-1, 1):
            c.m.box((q * 0.13 - 0.0 if q > 0 else -0.36, 0.05, 1.78), (0.36 if q > 0 else -0.13, 0.09, 1.82), m, M=H)
    elif hat == 'helm':
        c.m.lathe([(0.17, 1.7), (0.15, 1.82), (0.05, 1.9), (0.02, 1.98), (0, 1.98)], m, n=10, M=H)
    ways = {'held': ([(0.23, 0, 1.36), (0.29, -0.12, 1.08), (0.03, -0.29, 1.12)],) * 2,
            'lap': ([(0.23, 0, 1.36), (0.28, -0.1, 1.08), (0.1, -0.27, 1.0)],) * 2,
            'give': ([(0.23, 0, 1.36), (0.28, -0.14, 1.08), (0.17, -0.42, 1.12)],) * 2,
            'out': ([(0.23, 0, 1.36), (0.42, -0.1, 1.2), (0.72, -0.22, 1.24)], [(0.23, 0, 1.36), (0.29, -0.05, 1.08), (0.2, -0.2, 0.9)]),
            'ahead': ([(0.23, 0, 1.36), (0.3, -0.32, 1.28), (0.22, -0.68, 1.33)], [(0.23, 0, 1.36), (0.29, -0.05, 1.08), (0.2, -0.2, 0.9)]),
            'behind': ([(0.23, 0, 1.36), (0.29, -0.05, 1.08), (0.2, -0.2, 0.9)], [(0.23, 0, 1.36), (0.46, 0.06, 1.34), (0.44, 0.44, 1.5)]),
            'tiller': ([(0.23, 0, 1.36), (0.36, 0.05, 1.12), (0.42, 0.3, 1.02)], [(0.23, 0, 1.36), (0.28, -0.1, 1.08), (0.1, -0.27, 1.0)]),
            'brush': ([(0.23, 0, 1.36), (0.34, -0.14, 1.12), (0.2, -0.34, 1.26)], [(0.23, 0, 1.36), (0.28, -0.1, 1.08), (0.12, -0.36, 1.02)])}[arms]
    for q, line in zip((1, -1), ways):
        pts = [B @ Vector((q * a, b, d)) for a, b, d in line]
        c.m.tube([(pts[0], 0.085 * s), (pts[1], 0.08 * s), (pts[2], 0.06 * s)], m, n=7, cap_start=True, cap_end=True, side_ref=(0.3, 0.2, 1))
        P.ball(c.m, tuple(pts[2]), 0.062 * s, m, n=7, rings=4)
    if stops:
        c.solid(M, (-0.3, -0.4 if pose == 'sit' else -0.28, 0), (0.3, 0.26, 1.6 if pose == 'stand' else 1.2))
    return M


def serpent(c, x, y, z, m, coils=2.2, r=1.0, thick=0.2, turn=0.0, head=0.5, way=1, reach=1.0):
    """A stone serpent lying in its own coils, its head on a last length laid out over them toward `turn`."""
    pts, n = [], round(coils * 12)
    for k in range(n + 1):
        t = k / n
        a = deg(turn) + way * (t - 1) * coils * math.tau
        q = r * (0.42 + 0.58 * (1 - t))
        pts.append((Vector((x + q * math.cos(a), y + q * math.sin(a), z + thick * (0.55 + 2.0 * t * t))), thick * min(1.0, 0.18 + 2.4 * t) * (1 - 0.15 * t)))
    d = Vector((math.cos(deg(turn)), math.sin(deg(turn)), 0))
    last = pts[-1][0]
    for u, up, w in ((0.35, 0.1, 0.8), (0.7, 0.08, 0.72), (reach, 0.0, 0.7)):
        pts.append((last + d * u + Vector((0, 0, up)), thick * w))
    c.m.tube(pts, m, n=8, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    h = pts[-1][0] + d * thick * 1.1
    M = Matrix.Translation(h) @ kit.rot_z(turn + 90)
    P.ball(c.m, (0, 0, 0.02), thick * 1.15, m, n=10, squash=(0.95, 1.6, 0.72), M=M, rings=6)
    for s in (-1, 1):
        P.ball(c.m, (s * thick * 0.72, -thick * 0.55, thick * 0.5), thick * 0.2, m, n=6, M=M, rings=4)
    w = r + thick
    for k in range(4):  # its round in four boxes, for a box lies square and it does not
        q = w * (0.98, 0.8, 0.55, 0.3)[k]
        c.cols.append([x - q, y - math.sqrt(max(0, w * w - q * q)), z, x + q, y + math.sqrt(max(0, w * w - q * q)), z + thick * 3])
    c.cols.append([h.x - 0.3, h.y - 0.3, z, h.x + 0.3, h.y + 0.3, h.z + 0.2])
    return h


def boat(c, x, y, z, face, long=5.0, wide=1.5, deep=0.55, wood=WOOD, thwarts=3, stops=True, lean=0.0):
    """An open boat of planks, its bow toward -y of its own frame, its keel at `z`. Returns its frame."""
    M, t = c.at(x, y, z, face) @ Matrix.Rotation(deg(lean), 4, 'Y'), P.timber(wood)
    n, rows = 9, []
    for i in range(n):
        u = i / (n - 1)
        b = wide / 2 * (math.sin(math.pi * min(1.0, 0.12 + u * 0.95)) ** 0.62 if u < 0.95 else 0.52)
        b = max(b, 0.07)
        rise = 0.5 * deep * (2 * u - 1) ** 2 * (1.3 if u < 0.5 else 0.7)
        yy = -long / 2 + long * u
        rows.append([(s * b * w, yy, rise * (0.35 + 0.65 * h) + deep * h) for s, w, h in ((-1, 1.0, 1.0), (-1, 0.86, 0.45), (-1, 0.42, 0.06), (1, 0.0, 0.0), (1, 0.42, 0.06), (1, 0.86, 0.45), (1, 1.0, 1.0))])
    v = [p for r in rows for p in r]
    f = [(i * 7 + k, i * 7 + k + 1, (i + 1) * 7 + k + 1, (i + 1) * 7 + k) for i in range(n - 1) for k in range(6)]
    c.m.add(v, f, t['Y'], smooth=False, hint=lambda q, o=M @ Vector((0, 0, deep * 1.2)): q - o)
    q = [M @ Vector((p[0] * 0.95, p[1] * 0.985, p[2] + 0.03)) for p in v]
    c.m.add(q, f, P.timber(DARK)['Y'], smooth=False, hint=lambda g, o=M @ Vector((0, 0, deep * 1.2)): o - g)
    for s in (0, 6):  # the gunwale
        c.m.tube([(M @ Vector(r[s]), 0.045) for r in rows], t['Y'], n=5, cap_start=True, cap_end=True)
    e = rows[-1]
    c.m.add([M @ Vector((p[0], p[1] + 0.01, p[2])) for p in e], [tuple(range(7))], t['X'], smooth=False, hint=tuple(M.to_3x3() @ Vector((0, 1, 0))))
    c.m.add([M @ Vector((p[0], p[1] - 0.03, p[2])) for p in e], [tuple(range(7))], t['X'], smooth=False, hint=tuple(M.to_3x3() @ Vector((0, -1, 0))))
    for k in range(thwarts):
        yy = -long * 0.26 + long * 0.56 * k / max(1, thwarts - 1)
        b = wide / 2 * 0.86
        c.m.box((-b, yy - 0.12, deep * 0.72), (b, yy + 0.12, deep * 0.72 + 0.05), t['X'], M=M)
    if stops:
        for k in range(5):  # as a boat lies, and not one square box round it
            yy, b = -long / 2 + long * (k + 0.5) / 5, wide / 2 * (0.55, 0.95, 1.0, 1.0, 0.8)[k]
            c.solid(M, (-b, yy - long / 10, 0), (b, yy + long / 10, deep * 1.1))
    return M


def hand_wheel(c, x, y, z, face, m='kitBronze', r=0.55, h=1.15, stand=0.95):
    """A sluice's wheel on its post, upright, facing whoever turns it."""
    M = c.at(x, y, z, face)
    c.m.box((-0.2, 0.05, 0), (0.2, 0.45, h - 0.12), mat('flat7b786f'), M=M)
    P.pole(c.m, tuple(M @ Vector((0, -0.12, h))), tuple(M @ Vector((0, 0.5, h))), 0.05, mat('hoopIron'), n=6)
    c.m.box((-0.13, 0.1, h - 0.14), (0.13, 0.4, h + 0.14), mat('flat7b786f'), M=M)
    P.wheel(c.m, M @ Matrix.Translation((0, -0.1, h)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), r, mat(m), spokes=6, t=0.07, rim=0.07, hub=0.09)
    c.solid(M, (-0.3, -0.15, 0), (0.3, 0.5, h + 0.4))
    return M


def sluice_gate(c, x, y, z, face, w, h, up=0.0, stone=None, lines=False):
    """A gate of oak boards in two stone grooves, a toothed iron bar up its middle. `up`: how far it has been wound."""
    M, t = c.at(x, y, z, face), P.timber('#4a3d2c')
    st = stone or mat('flat7b786f')
    for s in (-1, 1):
        c.m.box((min(s * w / 2, s * (w / 2 + 0.45)), -0.35, 0), (max(s * w / 2, s * (w / 2 + 0.45)), 0.35, h + 0.5), st, M=M)
        c.solid(M, (min(s * w / 2, s * (w / 2 + 0.45)), -0.35, 0), (max(s * w / 2, s * (w / 2 + 0.45)), 0.35, h + 0.5))
    rows = max(3, round(h / 0.42))
    for k in range(rows):
        c.m.box((-w / 2 - 0.04, -0.09, up + h * k / rows + 0.01), (w / 2 + 0.04, 0.09, up + h * (k + 1) / rows), t['X'], M=M)
    for u in (-w * 0.32, w * 0.32):
        c.m.box((u - 0.09, -0.15, up + 0.05), (u + 0.09, -0.09, up + h - 0.05), t['Z'], M=M)
    c.m.box((-0.06, -0.17, up + 0.1), (0.06, -0.09, up + h + 0.7), mat('hoopIron'), M=M)
    c.solid(M, (-w / 2, -0.12, up), (w / 2, 0.12, up + h))
    return M


def chair(c, x, y, z, face, t=None):
    M, t = c.at(x, y, z, face), t or P.timber(DARK)
    c.m.box((-0.22, -0.2, 0.42), (0.22, 0.2, 0.47), t['X'], M=M)
    for s in (-1, 1):
        for q in (-0.17, 0.17):
            c.m.box((s * 0.19 - 0.022, q - 0.022, 0), (s * 0.19 + 0.022, q + 0.022, 1.0 if q > 0 else 0.42), t['Z'], M=M, skip=('bottom',))
    c.m.box((-0.2, 0.155, 0.72), (0.2, 0.185, 0.95), t['X'], M=M)
    c.solid(M, (-0.22, -0.2, 0), (0.22, 0.2, 0.9))
    return M


def flowers(c, x, y, z, n=6, tone='flate6dfcd', r=0.18, h=0.3):
    for k in range(n):
        a, d = k * 2.4, r * math.sqrt((k + 0.5) / n)
        p, q = Vector((x + d * math.cos(a), y + d * math.sin(a), z)), Vector((x + 1.5 * d * math.cos(a), y + 1.5 * d * math.sin(a), z + h * (0.75 + 0.1 * (k % 4))))
        pole(c, p, q, 0.008, 'vegLeaf57733f', 4)
        P.ball(c.m, tuple(q), 0.045, mat(tone), n=6, squash=(1, 1, 0.6), rings=4)
        e = p.lerp(q, 0.5)
        c.m.add([p, e + Vector((0.04, 0.02, 0)), q, e - Vector((0.04, 0.02, 0))], [(0, 1, 2, 3)], mat('vegLeaf6f8a4a'), smooth=False, hint=(math.cos(a), math.sin(a), 0.5))


def view(c, x, y, z, face):
    """Another place to look from when it is drawn to be looked over (never sent to the game)."""
    if not hasattr(c, 'views'):
        c.views = []
    c.views.append({'x': x, 'y': y, 'z': z, 'face': face})


# -- for caves nobody built ------------------------------------------------------------------------------------------------

def sky(c, x, y, z, face, w, h, reach=12.0, off=1.6):
    """Open air at the end of a passage that is no way out: a sheet of the hour's sky and the light it gives."""
    M = c.at(x, y, z, face)
    d = ahead(face)
    c.m.add([M @ Vector(p) for p in ((-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, h), (-w / 2, 0, h))], [(0, 1, 2, 3)], P.flat('#cfdbe0', name=caverns.SKY), smooth=False, hint=tuple(d))
    c.light(x + d.x * off, y + d.y * off, z + h * 0.55, reach, day=True)


def fence(c, pts, h=1.2):
    """Nothing one sees, but nobody walks off it: short boxes along a line where the floor falls into deep water."""
    pts = [Vector(p) for p in pts]
    for a, b in zip(pts, pts[1:]):
        n = max(1, math.ceil((b - a).length / 0.45))
        for i in range(n):
            q = a.lerp(b, (i + 0.5) / n)
            c.cols.append([q.x - 0.24, q.y - 0.24, q.z - 0.6, q.x + 0.24, q.y + 0.24, q.z + h])


def terrace(c, x, y, z, w, d, h, m, turn=0, step=None):
    """A flat ledge of rock standing `h` over the floor, with steps up to it on the side `step` faces."""
    M = c.at(x, y, z, turn)
    c.m.taper((0, 0), -0.3, h, (w + 0.5, d + 0.5), (w, d), m, M=M, skip=('bottom',))
    c.solid(M, (-w / 2 - 0.05, -d / 2 - 0.05, -0.2), (w / 2 + 0.05, d / 2 + 0.05, h))
    if step is not None:
        N = M @ kit.rot_z(step)
        out = d / 2 if abs(math.cos(deg(step))) > 0.7 else w / 2
        n = max(1, math.ceil(h / 0.28) - 1)
        for k in range(n):
            q = h * (k + 1) / (n + 1)
            r = out + 0.45 * (n - k)
            c.m.taper((0, -r + 0.3), -0.3, q, (1.5, 0.75), (1.35, 0.6), m, M=N, skip=('bottom',))
            c.solid(N, (-0.68, -r, -0.2), (0.68, -r + 0.62, q))
    return M


def carved_steps(c, a, b, w, m, rise=0.19):
    """Steps laid down a sloping way that runs along y, their tops where one's foot expects them."""
    a, b = Vector(a), Vector(b)
    d = b - a
    n = max(1, round(abs(d.z) / rise))
    M = Matrix.Translation(a) @ kit.rot_z(math.degrees(math.atan2(-d.x, d.y)))
    long = d.to_2d().length
    for k in range(n):
        y0, y1 = long * k / n, long * (k + 1) / n
        top = d.z * (k if d.z < 0 else k + 1) / n
        c.m.box((-w / 2 + 0.05 * (k % 2), y0, top - 0.5), (w / 2 - 0.04 * (k % 3), y1 + 0.03, top + 0.02), m, M=M, skip=('bottom',))
        c.solid(M, (-w / 2, y0, top - 0.5), (w / 2, y1 + 0.02, top + 0.02))


def roots(c, pts, r=0.14, m='#6b563f', n=7):
    """A root along a line of points, thick at its first and thin at its last."""
    k = len(pts) - 1
    c.m.tube([(Vector(p), r * (1 - 0.72 * i / k)) for i, p in enumerate(pts)], P.timber(m)['Z'], n=n, cap_start=True, cap_end=True, side_ref=(0.21, 0.35, 0.9))


def fall(c, x, y, z, face, w, h, m='pondWater'):
    """A curtain of falling water, in folds, seen from both sides."""
    M, n = c.at(x, y, z, face), 18
    rag = [0.0 if 1 < i < n - 1 else 0.3 for i in range(n + 1)]  # its two sides are ragged and lean away
    v = [M @ Vector(((-w / 2 + w * i / n) * (1 + 0.05 * math.sin(i * 1.7 + 5 * q)), 0.11 * math.sin(i * 2.1 + 1.3 * q) + 0.5 * rag[i], h * q)) for q in (0.0, 0.35, 0.7, 1.0) for i in range(n + 1)]
    d = ahead(face)
    for way in (1, -1):
        c.m.add([p + d * 0.012 * way for p in v], [(i + r, i + 1 + r, n + 2 + i + r, n + 1 + i + r) for r in (0, n + 1, 2 * n + 2) for i in range(n)], mat(m) if isinstance(m, str) else m, smooth=True, hint=tuple(d * way))


# -- under water -----------------------------------------------------------------------------------------------------------

def wet():
    return P.flat('#59625f', name='underWet', scale=1.6, depth=0.18)


def coil(c, x, y, z, r=0.26):
    """A coil of rope on the floor."""
    for k in range(3):
        c.m.lathe([(r - 0.02 * k, 0.03 + 0.06 * k), (r + 0.06 - 0.02 * k, 0.06 + 0.06 * k), (r - 0.02 * k, 0.09 + 0.06 * k), (r - 0.06 - 0.02 * k, 0.06 + 0.06 * k)], mat('flatb59a6a'), n=12, M=Matrix.Translation((x, y, z)), loop=True)


def coral(c, x, y, z, s, tone, k=0):
    m = P.flat(tone, scale=3, depth=0.18)
    for i in range(5):
        a = i * 2.4 + k
        p = Vector((x + 0.12 * s * math.cos(a), y + 0.12 * s * math.sin(a), z - 0.05))
        q = p + Vector((0.32 * s * math.cos(a), 0.32 * s * math.sin(a), s * (0.7 + 0.12 * (i % 3))))
        c.m.tube([(p, 0.11 * s), (p.lerp(q, 0.5) + Vector((0.05 * s, 0, 0)), 0.085 * s), (q, 0.06 * s)], m, n=6, cap_end=True)
        for j in (-1, 1):
            e = q + Vector((0.2 * s * math.cos(a + j), 0.2 * s * math.sin(a + j), 0.32 * s))
            c.m.tube([(p.lerp(q, 0.75), 0.06 * s), (e, 0.03 * s)], m, n=5, cap_end=True)
    c.cols.append([x - 0.3 * s, y - 0.3 * s, z, x + 0.3 * s, y + 0.3 * s, z + 1.2 * s])


def shell(c, x, y, z, r, tone='#d8cdb8', turn=0, lean=60):
    """One half of a great shell, ribbed, standing on its hinge. `lean` 90 is upright."""
    m, n = P.flat(tone, scale=2, depth=0.14), 11
    M = c.at(x, y, z, turn) @ Matrix.Rotation(deg(lean - 90), 4, 'X')
    rim = [Vector((r * math.sin(deg(-78 + 156 * k / (n - 1))) * 1.02, -0.18 * r * (0.6 + 0.4 * (k % 2)), r * 1.05 * math.cos(deg(-78 + 156 * k / (n - 1))))) for k in range(n)]
    v = [Vector((0, 0, 0))] + rim
    f = [(0, k + 1, k + 2) for k in range(n - 1)]
    way = M.to_3x3() @ Vector((0, -1, 0))
    c.m.add([M @ p for p in v], f, m, smooth=False, hint=tuple(way))
    c.m.add([M @ (p + Vector((0, 0.04 * r, 0))) for p in v], f, m, smooth=False, hint=tuple(-way))


def weed(c, x, y, z, h=1.4, n=5, k=0, r=0.3):
    """Water weed: a few long blades that lean the way the water goes."""
    m = P.flat(('#4c6b46', '#5d6f3f', '#3f5f50')[k % 3], scale=4, depth=0.12)
    for i in range(n):
        a = i * 2.4 + k
        p = Vector((x + r * 0.6 * math.cos(a), y + r * 0.6 * math.sin(a), z - 0.05))
        t = h * (0.6 + 0.1 * ((i * 3 + k) % 5))
        u = Vector((math.cos(a), math.sin(a), 0)) * 0.05
        pts = [p + Vector((0.16 * math.sin(j * 1.3 + i), 0.07 * j, t * j / 4)) for j in range(5)]
        v = [q + u * s * (1 - 0.2 * j) for j, q in enumerate(pts) for s in (-1, 1)]
        side = (-math.sin(a), math.cos(a), 0)
        for w in (1, -1):
            c.m.add([q + Vector(side) * 0.004 * w for q in v], [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(4)], m, smooth=False, hint=tuple(w * e for e in side))


def fish(c, x, y, z, face, s=0.25, tone='#8a9a9c'):
    """A small fish, hanging in the water."""
    M, m = c.at(x, y, z, face), P.flat(tone, scale=3)
    P.ball(c.m, (0, 0, 0), s * 0.5, m, n=8, squash=(0.32, 1.0, 0.5), M=M, rings=5)
    v = [M @ Vector(p) for p in ((0, 0.42 * s, 0), (0, 0.8 * s, 0.24 * s), (0, 0.8 * s, -0.24 * s))]
    d = M.to_3x3() @ Vector((1, 0, 0))
    for w in (1, -1):
        c.m.add([p + d * 0.002 * w for p in v], [(0, 1, 2)], m, smooth=False, hint=tuple(d * w))


def deep(tag, floor, water='1c3f42'):
    """The bed of a lake or the sea: the floor in its own colour, and beyond it no wall but water that has gone dark."""
    return ground(tag, water, floor, 0.1)


# -- walls that are not flat ------------------------------------------------------------------------------------------------

def wall_at(c, x, y, z, turn, up=1.3):
    """Where the rock is, seen from (x, y) toward `turn` (0 is +x, 90 is +y): the point, and the way something on it faces."""
    d = Vector((math.cos(deg(turn)), math.sin(deg(turn)), 0))
    p = c.reach((x, y, z + up), d)
    return Vector((p.x, p.y, z)), math.degrees(math.atan2(-d.x, d.y))


def panel(c, x, y, z, turn, w, h, low=0.7, m=None, proud=0.18, deep=0.9):
    """A face of the rock dressed flat, to cut or write or paint on. Returns its middle on the floor's level and the way it faces."""
    p, face = wall_at(c, x, y, z, turn, low + h / 2)
    M = c.at(p.x, p.y, z, face)
    d, side = Vector((math.cos(deg(turn)), math.sin(deg(turn)), 0)), Vector((-math.sin(deg(turn)), math.cos(deg(turn)), 0))
    far = (p - Vector((x, y, z))).length
    for u in (-0.5, -0.25, 0, 0.25, 0.5):  # the wall is hollow: a flat face stands clear of it only where its edges do
        for q in (low + 0.05, low + h / 2, low + h):
            o = Vector((x, y, z + q)) + side * w * u
            if c.open(*o):
                proud = max(proud, min(1.4, far - (c.reach(o, d) - o).dot(d) + 0.05))
    c.m.box((-w / 2, -proud, low), (w / 2, deep, low + h), m or P.flat('#7f7c72', name='underFace', scale=1.2, depth=0.14), M=M, skip=('back',))
    q = M @ Vector((0, -proud, 0))
    return q, face


def lining(c, x, y, z0, z1, r, m, n=18):
    """A round shaft faced with stone, seen from inside."""
    v = [Vector((x + r * math.cos(math.tau * k / n), y + r * math.sin(math.tau * k / n), z)) for z in (z0, z1) for k in range(n)]
    for k in range(n):
        a = math.tau * (k + 0.5) / n
        j = (k + 1) % n
        c.m.add([v[k], v[j], v[n + j], v[n + k]], [(0, 1, 2, 3)], m, smooth=False, hint=(-math.cos(a), -math.sin(a), 0))


def root_walls(c, x, y, z, n, k=0, tones=('#6b563f', '#5a4a38', '#77654a'), r=0.13, skip=(), top=2.6):
    """Roots that come down the walls of a round room, each its own way. `skip`: turns (degrees) where a way or a window is."""
    for i in range(n):
        a = 360 * (i + 0.3 * math.sin(i * 2.7 + k)) / n
        if any(abs((a - s + 180) % 360 - 180) < 24 for s in skip):
            continue
        pts = []
        for j in range(6):
            h = top * (1 - j / 5)
            b = deg(a + 9 * math.sin(j * 1.4 + i + k))
            d = Vector((math.cos(b), math.sin(b), 0))
            p = c.reach((x, y, z + max(0.15, h)), d)
            pts.append(Vector((p.x, p.y, z + h - (0.15 if j == 5 else 0))) - d * 0.05)
            if j in (0, 5):  # both its ends are in the earth
                pts.insert(0 if j == 0 else len(pts), pts[-1] + d * 0.7 + Vector((0, 0, 0.25 if j == 0 else -0.25)))
        c.m.tube([(p, r * (1.0 - 0.1 * j) * (0.8 + 0.3 * (i % 3) / 2)) for j, p in enumerate(pts)], P.timber(tones[i % len(tones)])['Z'], n=6, cap_start=True, cap_end=True, side_ref=(0.21, 0.35, 0.9))


def footprint(c, x, y, z, turn, s=1.0, m='flat3a342c'):
    M = c.at(x, y, z, turn)
    for u, v, r, q in ((0, 0.075, 0.04, 1.2), (0.004, -0.045, 0.05, 1.3)):
        pts = [M @ Vector((s * (u + r * 0.8 * math.cos(k * 1.047)), s * (v + r * q * math.sin(k * 1.047)), 0.012)) for k in range(6)]
        c.m.add(pts, [tuple(range(6))], mat(m), smooth=False, hint=(0, 0, 1))


# -- houses that stand under water -----------------------------------------------------------------------------------------

def drowned_house(c, x, y, z, face, w, d, h=2.6, door=0.0, open_=True, wall='#8d8c7c', tile='#46565a', lit=False, inner=True):
    """A plain house of plaster and posts under a tiled roof, its front toward `face`. `door`: how far the door is from the middle.
    With `open_` one goes in: the room is empty for the plan to fill. Returns its frame (front toward -y, the floor at 0)."""
    M, t = c.at(x, y, z, face), 0.16
    pl, wd = P.flat(wall, name='underPlaster' + wall[1:], scale=1.3, depth=0.16), P.timber('#4a4238')
    a, b, top = door - 0.62, door + 0.62, 2.1
    parts = [((-w / 2, -d / 2, 0), (a, -d / 2 + t, h)), ((b, -d / 2, 0), (w / 2, -d / 2 + t, h)), ((a, -d / 2, top), (b, -d / 2 + t, h)),
             ((-w / 2, d / 2 - t, 0), (w / 2, d / 2, h)), ((-w / 2, -d / 2 + t, 0), (-w / 2 + t, d / 2 - t, h)), ((w / 2 - t, -d / 2 + t, 0), (w / 2, d / 2 - t, h))]
    for lo, hi in parts:
        c.m.box(lo, hi, pl, M=M, skip=('bottom', 'top'))
        if lo[2] == 0:
            c.solid(M, lo, hi)
    c.solid(M, (a, -d / 2, top), (b, -d / 2 + t, h))
    for u in (-w / 2 + 0.05, w / 2 - 0.05, a - 0.08, b + 0.08):
        c.m.box((u - 0.09, -d / 2 - 0.05, 0), (u + 0.09, -d / 2 + 0.05, h if abs(u) > w / 2 - 0.2 else top + 0.1), wd['Z'], M=M, skip=('bottom',))
    c.m.box((a - 0.2, -d / 2 - 0.06, top), (b + 0.2, -d / 2 + 0.05, top + 0.16), wd['X'], M=M)
    c.m.box((a, -d / 2 - 0.2, 0), (b, -d / 2 + t + 0.02, 0.07), wd['X'], M=M, skip=('bottom',))
    for s in (-1, 1):  # a window beside the door, where there is room
        u = (a - w / 2) / 2 if s < 0 else (b + w / 2) / 2
        if (a + w / 2 if s < 0 else w / 2 - b) < 1.3:
            continue
        glow = mat('lanternPapercfe6d8') if lit else mat('slitDark')
        c.m.box((u - 0.45, -d / 2 - 0.03, 1.0), (u + 0.45, -d / 2 + 0.01, 1.9), glow, M=M)
        for k in range(4):
            c.m.box((u - 0.47 + 0.3 * k, -d / 2 - 0.06, 0.96), (u - 0.43 + 0.3 * k, -d / 2 - 0.02, 1.94), wd['Z'], M=M)
        for q in (0.96, 1.44, 1.9):
            c.m.box((u - 0.5, -d / 2 - 0.065, q), (u + 0.5, -d / 2 - 0.02, q + 0.05), wd['X'], M=M)
    if inner:
        c.m.box((-w / 2, -d / 2, h - 0.05), (w / 2, d / 2, h), P.timber('#5a5040')['X'], M=M)
        for k in range(3):
            v = -d / 2 + d * (k + 1) / 4
            c.m.box((-w / 2 + t, v - 0.08, h - 0.2), (w / 2 - t, v + 0.08, h - 0.05), wd['X'], M=M)
    ro = P.flat(tile, name='underTile' + tile[1:], scale=3, depth=0.2, bands=True)
    c.m.taper((0, 0), h, h + 0.32 * d, (w + 1.0, d + 1.2), (w + 0.5, 0.24), ro, M=M)
    c.m.box((-w / 2 - 0.35, -0.16, h + 0.32 * d - 0.05), (w / 2 + 0.35, 0.16, h + 0.32 * d + 0.18), P.flat('#39474b'), M=M)
    if open_:
        plank_leaf(c, M @ Matrix.Translation((a + 0.02, -d / 2 + t, 0.07)) @ kit.rot_z(78), 1.2, 1.98)
    else:
        for k in range(4):
            c.m.box((a + 0.31 * k + 0.008, -d / 2 + 0.03, 0.07), (a + 0.31 * (k + 1) - 0.008, -d / 2 + 0.09, top), P.timber('#5b4a3a')['Z'], M=M)
        c.solid(M, (a, -d / 2, 0), (b, -d / 2 + t, top))
    return M


def street_lamp(c, x, y, z, reach=9.0, name=None, h=2.3):
    """A lamp on a post that has light in it and no flame."""
    wd = P.timber('#4a4238')
    pole(c, (x, y, z - 0.2), (x, y, z + h), 0.06, wd['Z'], 7)
    c.m.box((x - 0.2, y - 0.2, z + h), (x + 0.2, y + 0.2, z + h + 0.05), wd['X'])
    c.m.box((x - 0.13, y - 0.13, z + h + 0.05), (x + 0.13, y + 0.13, z + h + 0.4), mat('lanternPapercfe6d8'))
    c.m.taper((x, y), z + h + 0.4, z + h + 0.62, (0.6, 0.6), (0.08, 0.08), P.flat('#39474b'))
    c.cols.append([x - 0.1, y - 0.1, z, x + 0.1, y + 0.1, z + h])
    c.light(x, y, z + h + 0.1, reach, day=True)
    if name:
        c.lights[-1]['id'] = name


def lined(c, x0, x1, y0, y1, z0, z1, m, gaps=()):
    """The four walls of a square hollow in another stuff than its rock. `gaps`: (side 's' 'n' 'w' 'e', from, to, top) for each way through."""
    e = 0.02
    for side in 'snwe':
        a, b = (x0, x1) if side in 'sn' else (y0, y1)
        cuts = sorted(g[1:] for g in gaps if g[0] == side)
        spans, at = [], a
        for g0, g1, top in cuts:
            spans += [(at, g0, z0, z1), (g0, g1, top, z1)]
            at = g1
        spans.append((at, b, z0, z1))
        for u0, u1, v0, v1 in spans:
            if u1 - u0 < 0.01 or v1 - v0 < 0.01:
                continue
            q = {'s': y0 + e, 'n': y1 - e, 'w': x0 + e, 'e': x1 - e}[side]
            pts = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
            c.m.add([(u, q, v) if side in 'sn' else (q, u, v) for u, v in pts], [(0, 1, 2, 3)], m, smooth=False, hint={'s': (0, 1, 0), 'n': (0, -1, 0), 'w': (1, 0, 0), 'e': (-1, 0, 0)}[side])


def boards(c, x0, x1, y0, y1, z, m='#6b5a44', wide=0.24):
    """A floor of planks, laid along y."""
    t = P.timber(m)['Y']
    n = max(1, round((x1 - x0) / wide))
    for k in range(n):
        a = x0 + (x1 - x0) * k / n
        c.m.box((a + 0.006, y0, z - 0.03), (a + (x1 - x0) / n - 0.006, y1, z + 0.02), t, skip=('bottom',))


def clay_dog(c, x, y, z, face, s=1.0, m='#9a6a4a'):
    """A small clay dog that sits on a roof's end and keeps watch."""
    M, t = c.at(x, y, z, face), P.flat(m, name='underClayDog', scale=3, depth=0.16)
    c.m.taper((0, 0.03 * s), 0, 0.2 * s, (0.17 * s, 0.24 * s), (0.12 * s, 0.13 * s), t, M=M)
    P.ball(c.m, (0, -0.03 * s, 0.26 * s), 0.075 * s, t, n=8, squash=(0.9, 1.15, 0.9), M=M, rings=5)
    c.m.box((-0.03 * s, -0.15 * s, 0.22 * s), (0.03 * s, -0.08 * s, 0.265 * s), t, M=M)
    for e in (-1, 1):
        c.m.taper((e * 0.045 * s, 0.0), 0.3 * s, 0.37 * s, (0.04 * s, 0.03 * s), (0.01 * s, 0.01 * s), t, M=M)
        c.m.box((e * 0.05 * s - 0.02 * s, -0.12 * s, 0), (e * 0.05 * s + 0.02 * s, -0.06 * s, 0.13 * s), t, M=M)
