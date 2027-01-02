"""Leviathan Coast's own: what is left of the beast on the black sand, the sea gate of Tidewatch and its towers, the piers,
the junks, the bell the tide rings, the gate that drowned, and the stacks and arches the sea has cut.
Unity puts them out by the region's plan (Regions/leviathanCoast.json). The Thousand Isles use the boats and the stacks.

All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground, or from the water for what stands in it.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import parts as P
import landmarks as L
import gathering as G
import market
import redland as R
from soul import _begin as _start

BONE, OLD_BONE = '#d9d0ba', '#a89c82'
BASALT, BLOCK, TRIM = '#5c5e60', '#7d7b76', '#a5a094'  # the cliffs, the harbour's stone, its mouldings
TILE, LACQUER, GILT = '#4c4138', '#97352a', '#c8963a'
DECK, HULL, TAR = '#86694a', '#6b4d36', '#33302c'
SAIL, SAIL_RED = '#cbb58a', '#a4553c'
WEED = '#51603f'


def _begin(spec, lod):
    look, m, rnd = _start(spec, lod)
    look.frame, look.tile = P.timber(LACQUER), TILE
    return look, m, rnd


def _bone(pale=True):
    return P.flat(BONE if pale else OLD_BONE, name='coastBone' if pale else 'coastBoneOld', bands=True)


def _block():
    return P.stone(1.3, 0.6, hexcol=BLOCK)


def _trim():
    return P.flat(TRIM, name='coastTrim', bands=True)


def _solid(m, cols, lo, hi, mat, **more):
    m.box(lo, hi, mat, **more)
    cols.append((lo, hi))


# -- the beast ------------------------------------------------------------------------------------------------

def _vertebra(m, at, along, r, lod, spine=1.0, half=0.0):
    """One bone of a back: a drum, a spine standing on it, a wing either side. `half` is half the drum's length, where the next bone lies further off."""
    along = Vector(along).normalized()
    half = max(half, r * 0.62)
    a, b, bone = Vector(at) - along * half, Vector(at) + along * half, _bone()
    n = 9 if lod == 0 else 6
    m.tube([(tuple(a), r * 0.98), (tuple(Vector(at)), r * 0.78), (tuple(b), r * 0.98)], bone, n=n, cap_start=True, cap_end=True, smooth=lod == 0)
    if lod == 2:
        return

    up, high = Vector((0, 0, 1)), r * (1.3 + 1.7 * spine)  # the spine: a blade that leans back and ends in a point
    side, root, tip = along.cross(up).normalized(), Vector(at) + up * r * 0.55, Vector(at) - along * r * 0.85 + up * high
    mid = root.lerp(tip, 0.5) + along * r * 0.12
    v = [tuple(p) for p in (root + along * r * 0.52, root + side * r * 0.2, root - along * r * 0.52, root - side * r * 0.2, mid + along * r * 0.34, mid + side * r * 0.13, mid - along * r * 0.34, mid - side * r * 0.13, tip)]
    m.add(v, [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + [(4 + i, 4 + (i + 1) % 4, 8) for i in range(4)], bone, smooth=False, hint=lambda c, o=mid: c - o - up * (c - o).dot(up))
    for s in (-1, 1):
        m.strut(tuple(Vector(at) + side * s * r * 0.6), tuple(Vector(at) + side * s * r * 1.75 + Vector((0, 0, r * 0.35))), r * 0.5, r * 0.26, bone)


def _back(m, at, n, radius, lod, spine):
    """A back of n bones along at(t), t from 0 to 1: each long enough to come within a hand of the next, and dried gristle in the gaps, so none hangs alone."""
    on = [Vector(at(k / (n - 1))) for k in range(n)]
    for k, p in enumerate(on):
        t = k / (n - 1)
        near = min((on[j] - p).length for j in (k - 1, k + 1) if 0 <= j < n)
        _vertebra(m, p, on[min(n - 1, k + 1)] - on[max(0, k - 1)], radius(t), lod, spine=spine(t), half=near / 2 - 0.1)
    if lod < 2:
        m.tube([(tuple(p), radius(k / (n - 1)) * 0.7) for k, p in enumerate(on)], P.flat('#a08a5e', name='coastRope'), n=6, cap_start=True, cap_end=True)


def _aged_bone(m, rnd, ribs, lod):
    """Age on bones that stand in the sea wind: grey-green stain that has run down from above in tongues, and cracks along the grain, both on the upper half of
    each rib, on the side one sees from the sand and from outside. `ribs`: (its line of (point, radius), its side)."""
    stain, crack = (P.flat('#8f968b', name='coastDrowned', bands=True), P.flat('#4f6b60', name='coastBronze', bands=True)), P.flat('#4a4338', name='coastSocket', bands=True)
    for line, s in ribs:
        pts, n = [(Vector(p), r) for p, r in line], len(line) - 1

        def at(u, a, off):  # u along the rib from the back, a round it: 0 outward, 180 inward
            k = min(n - 1, int(u * n))
            t = u * n - k
            p, r = pts[k][0].lerp(pts[k + 1][0], t), pts[k][1] * (1 - t) + pts[k + 1][1] * t
            d = (pts[k + 1][0] - pts[k][0]).normalized()
            out = Vector((1, 0, 0)).cross(d).normalized() * s
            return p + (out * math.cos(math.radians(a)) + Vector((1, 0, 0)) * math.sin(math.radians(a))) * (r + off)
        for face in (0, 180):
            for j in range(3 if lod == 0 else 1):  # a patch: broad above, its lower edge in tongues
                u0 = rnd.uniform(0.04, 0.34)
                long, a0, wide = rnd.uniform(0.12, 0.26), face + rnd.uniform(-60, 60), rnd.uniform(38, 70)
                rows = 4
                v = [at(min(0.97, u0 + long * q / rows), a0 + wide * (i / 4 - 0.5) * (1 - 0.72 * (q / rows) ** 2 * (1 if i % 2 else 0.6)), 0.06) for q in range(rows + 1) for i in range(5)]
                o = at(min(0.97, u0 + long / 2), 0, -pts[0][1])
                m.add([tuple(p) for p in v], [(q * 5 + i, q * 5 + i + 1, q * 5 + i + 6, q * 5 + i + 5) for q in range(rows) for i in range(4)], stain[0], smooth=True, hint=lambda c, o=o: Vector((c.x - o.x, c.y - o.y, c.z - o.z)))
                if lod == 0 and j < 2:  # its green heart, where the wet stays
                    v = [at(min(0.97, u0 + 0.02 + long * 0.62 * q / 3), a0 + wide * 0.5 * (i / 2 - 0.5) * (1 - 0.3 * q), 0.072) for q in range(4) for i in range(3)]
                    m.add([tuple(p) for p in v], [(q * 3 + i, q * 3 + i + 1, q * 3 + i + 4, q * 3 + i + 3) for q in range(3) for i in range(2)], stain[1], smooth=True, hint=lambda c, o=o: Vector((c.x - o.x, c.y - o.y, c.z - o.z)))
            for j in range(2 if lod == 0 else 1):  # a crack: thin, kinked, widest in its middle
                u0, a0, long = rnd.uniform(0.06, 0.5), face + rnd.uniform(-45, 45), rnd.uniform(0.14, 0.3)
                run = [(min(0.96, u0 + long * q / 6), a0 + (9 if q % 2 else -7) + 3 * q, 7.5 * math.sin(math.pi * (q + 0.35) / 6.7)) for q in range(7)]
                v = [at(u, a + e * w, 0.085) for u, a, w in run for e in (-1, 1)]
                o = at(u0 + long / 2, 0, -pts[0][1])
                m.add([tuple(p) for p in v], [(2 * q, 2 * q + 1, 2 * q + 3, 2 * q + 2) for q in range(6)], crack, smooth=False, hint=lambda c, o=o: Vector((c.x - o.x, c.y - o.y, c.z - o.z)))


def leviathan_ribs(spec, lod=0):
    """The great cage of the leviathan's ribs, arched over the black sand as high as a four-storey house. People dry nets in
    it, and walk through it to the boats."""
    _, m, rnd = _begin(spec, lod)
    cols, count, half = [], 12, 31.0
    bone, own, ribs = _bone(), __import__('random').Random('leviathanRibs stain'), []

    def back(t):
        return Vector((-half + 2 * half * t, 0, 9.0 + 6.4 * math.sin(math.pi * (0.1 + 0.8 * t))))
    _back(m, back, 25 if lod < 2 else 13, lambda t: 1.0, lod, lambda t: 0.5 + math.sin(math.pi * t))
    steps = 10 if lod == 0 else 6 if lod == 1 else 4
    for k in range(count):
        t = (k + 0.7) / (count + 0.4)
        top, wide = back(t), 6.0 + 5.2 * math.sin(math.pi * (0.12 + 0.76 * t))
        for s in (-1, 1):
            if (k, s) == (8, 1):  # one is down
                m.tube([((-half + 2 * half * t - 3.4, 13.0, 0.25), 0.18), ((-half + 2 * half * t + 0.4, 14.2, 0.75), 0.42), ((-half + 2 * half * t + 5.0, 12.6, 0.3), 0.34)], bone, n=6, cap_start=True, cap_end=True)
                cols.append(((top.x - 3.4, 12.4, 0), (top.x + 5.0, 14.6, 1.0)))
                continue
            cut = 1.0 if (k + s) % 5 else 0.72  # and one or two broken short
            line = []
            for j in range(steps + 1):
                u = j / steps * cut
                a = math.pi * 0.5 * u * 1.16
                line.append(((top.x + 1.2 * math.sin(u * 2.4), s * wide * math.sin(a), top.z * (math.cos(a) if a < math.pi / 2 else 0) - (0.9 if u > 0.98 else 0) + 0.1), 0.5 - 0.26 * u))
            m.tube(line, bone, n=6 if lod < 2 else 4, cap_end=True, side_ref=(1, 0, 0))
            ribs.append((line, s))
            if cut == 1.0:
                cols.append(((top.x + 0.5, s * wide - 0.5, -1), (top.x + 1.7, s * wide + 0.5, 2.6)))
    if lod < 2:
        _aged_bone(m, own, ribs, lod)
    if lod < 2:  # what the people of the coast have hung in it
        rope = P.flat('#a08a5e', name='coastRope')
        for k, x in enumerate((-16.0, 2.0, 15.0)):
            z = 5.2
            m.strut((x, -7.4, z), (x, 7.4, z), 0.06, 0.06, rope)
            for j in range(5):
                L._cloth(m, x, -5.6 + 2.8 * j, z, 0.9, 1.5, 90, cloth=('#97352a', '#d8c79c', '#3a6b73')[(j + k) % 3])
    return L._out(m, cols, 17.5)


def great_jaw(spec, lod=0):
    """The Great Jaw: the leviathan's skull, chin on the sand and the upper jaw propped open on its own teeth. A cart can be
    driven in. Nobody drives one."""
    _, m, rnd = _begin(spec, lod)
    cols, bone, dark = [], _bone(), P.flat('#4a4338', name='coastSocket', bands=True)
    n = 12 if lod == 0 else 8

    def skull(y):  # half the width and the height of the crown at y, from the snout (-13) to the back (11)
        t = (y + 13) / 24
        wide, high = (min(1, max(0, (t - q) / 0.36)) for q in (0.36, 0.3))
        wide, high = wide * wide * (3 - 2 * wide), high * high * (3 - 2 * high)
        end = 0.45 * max(0, 1 - t / 0.07) ** 2  # the snout is round at its end
        return 2.0 + 0.9 * t + 4.0 * wide - 2.6 * max(0, t - 0.8) - 1.4 * end, 4.6 - 0.1 * y + 1.5 + 0.7 * t + 3.1 * high - 4.0 * max(0, t - 0.82) - end
    rows = [-13 + 24 * q for q in ((0, 0.04, 0.1, 0.2, 0.32, 0.42, 0.52, 0.62, 0.72, 0.84, 1) if lod < 2 else (0, 0.1, 0.35, 0.55, 0.72, 1))]
    v, f = [], []
    for y in rows:
        w, h = skull(y)
        low = 4.6 - 0.1 * y
        for i in range(n + 1):
            a = math.pi * i / n
            ridge = 0.5 * max(0, math.cos((a - math.pi / 2) * 5)) if abs(a - math.pi / 2) < 0.4 else 0
            v.append((w * math.cos(a), y, low + (h - low + ridge) * math.sin(a) ** 0.8))
    for j in range(len(rows) - 1):
        f += [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for i in range(n)]
    m.add(v, f, bone, smooth=lod == 0, hint=lambda c: Vector((c.x, 0, c.z - 4)))
    m.add(v, f, dark, smooth=False, M=Matrix.Translation((0, 0, -0.12)), hint=lambda c: Vector((-c.x, 0, 3 - c.z)))  # the palate
    last = (len(rows) - 1) * (n + 1)
    m.add([v[last + i] for i in range(n + 1)], [tuple(range(n + 1))], bone, smooth=False, hint=(0, 1, 0))
    for s in (-1, 1):
        if lod < 2:  # a nostril, the brow over the eye, and a ridge down the snout
            w, h = skull(-11.0)
            P.ball(m, (s * 0.85, -11.0, h - 0.22), 0.42, G.dot('#241f1a'), n=7, rings=4, squash=(0.8, 1.7, 0.5))
            def on(k, y, sink):  # a place on the bone: k of the way out to its side
                w, h = skull(y)
                low = 4.6 - 0.1 * y
                return s * w * k, y, low + (h - low) * (1 - k * k) ** 0.4 - sink
            m.tube([(on(0.5, 6.2, 0.35), 0.35), (on(0.7, 3.4, 0.15), 0.7), (on(0.68, 0.4, 0.15), 0.6), (on(0.6, -4.4, 0.12), 0.34), (on(0.5, -8.6, 0.1), 0.16)], bone, n=7 if lod == 0 else 5, cap_start=True, cap_end=True)
        # an eye a man could stand in, the cheek, and the long lower jaw out along the sand
        M = Matrix.Translation((s * 5.75, 3.0, 7.0)) @ Matrix.Rotation(s * math.radians(62), 4, 'Y')
        m.lathe([(1.75, 0), (1.5, 0.35), (1.2, 0.35)], bone, n=n, smooth=lod == 0, M=M)
        m.lathe([(1.35, 0.32), (0, 0.3)], G.dot('#241f1a'), n=n, smooth=False, M=M, hint=tuple(M.to_3x3() @ Vector((0, 0, 1))))
        m.tube([((s * 5.6, 8.6, 4.6), 1.2), ((s * 6.5, 9.4, 2.2), 1.3), ((s * 6.2, 7.0, 0.7), 1.05), ((s * 5.0, 0, 0.35), 0.85), ((s * 2.6, -8.0, 0.35), 0.8), ((s * 1.5, -12.0, 0.45), 0.85), ((s * 0.3, -13.4, 0.5), 0.8)], bone, n=8 if lod == 0 else 5, cap_start=True, cap_end=True)
        cols += [((min(s * 5.2, s * 7.4), 5.5, -1), (max(s * 5.2, s * 7.4), 10.4, 5.5)), ((min(s * 4.4, s * 6.2), 0, -1), (max(s * 4.4, s * 6.2), 5.5, 1.3)),
                 ((min(s * 3.2, s * 5.2), -5.0, -1), (max(s * 3.2, s * 5.2), 0, 1.2)), ((min(s * 1.6, s * 4.2), -10.0, -1), (max(s * 1.6, s * 4.2), -5.0, 1.1))]
        for k in range(9 if lod < 2 else 5):  # teeth: down from above, up from below
            t = k / (8 if lod < 2 else 4)
            y = -12.2 + 12.5 * t
            w, _ = skull(y)
            low = 4.6 - 0.1 * y
            long_ = 1.5 + 1.5 * math.sin(math.pi * (0.2 + 0.7 * (1 - t)))
            m.lathe([(0.36, 0), (0.22, -long_ * 0.6), (0, -long_)], bone, n=6, smooth=lod == 0, M=Matrix.Translation((s * w * 0.95, y, low + 0.25)))
            if k % 2 == 0 and y < -1:
                m.lathe([(0.34, 0), (0.2, 1.1), (0, 1.9)], bone, n=6, smooth=lod == 0, M=Matrix.Translation((s * (0.9 + 3.9 * (y + 13.4) / 13.4), y, 0.85)))
    for s in (-1, 1):
        m.lathe([(0.55, -0.8), (0.4, 2.6), (0.2, 5.3)], bone, n=7, smooth=lod == 0, M=Matrix.Translation((s * 1.5, -11.6, 0)))  # the two it is propped on
        cols.append(((s * 1.5 - 0.5, -12.1, -0.8), (s * 1.5 + 0.5, -11.1, 5.2)))
    cols += [((-5.6, -2.0, 5.2), (5.6, 10.8, 9.6)), ((-3.4, -13.0, 6.2), (3.4, -2.0, 8.4)), ((-5.0, 10.4, 0), (5.0, 11.2, 6.0))]
    return L._out(m, cols, 10.6)


def tail_bones(spec, lod=0):
    """The end of it: the tail, let down along the sand in a curve, half the bones buried."""
    _, m, rnd = _begin(spec, lod)
    cols, n = [], 21 if lod < 2 else 11

    def at(t):
        return Vector((-15 + 31 * t, 5.0 * math.sin(2.6 * t) - 3.0, 2.2 * (1 - t) ** 1.5 - 0.1))
    for k in range(n):
        t = k / (n - 1)
        p = at(t)
        r = 0.95 * (1 - 0.82 * t)
        if r > 0.4:
            cols.append(((p.x - r, p.y - r, -0.6), (p.x + r, p.y + r, p.z + r)))
    _back(m, at, n, lambda t: max(0.16, 0.95 * (1 - 0.82 * t)), lod, lambda t: 0.9 * (1 - t))
    return L._out(m, cols, 4.2)


def rib_gate(spec, lod=0):
    """The gate on the coast roads: two ribs set in stone, their tips lashed, and the harbour's cloths under them. A road of
    six metres goes through."""
    _, m, rnd = _begin(spec, lod)
    cols, bone, rope = [], _bone(), P.flat('#a08a5e', name='coastRope')
    for s in (-1, 1):
        _solid(m, cols, (s * 4.4 - 1.0, -1.0, -1.5), (s * 4.4 + 1.0, 1.0, 1.0), _block(), skip=('bottom',))
        line = [((s * (4.4 + 0.9 * math.sin(math.pi * u) - 4.6 * u ** 2.2), 0.12 * s * u, 0.6 + 7.0 * math.sin(math.pi * 0.5 * u)), 0.46 - 0.28 * u) for u in [k / (9 if lod == 0 else 5) for k in range((9 if lod == 0 else 5) + 1)]]
        m.tube(line, bone, n=8 if lod == 0 else 5, cap_end=True, side_ref=(0, 1, 0))
        cols.append(((s * 4.9 - 0.6, -0.5, 1.0), (s * 4.9 + 0.6, 0.5, 5.0)))
    if lod < 2:
        for k in range(3):
            m.tube([((-0.5, 0, 7.35 + 0.16 * k), 0.07), ((0, -0.5, 7.4 + 0.16 * k), 0.07), ((0.5, 0, 7.35 + 0.16 * k), 0.07), ((0, 0.5, 7.3 + 0.16 * k), 0.07), ((-0.5, 0, 7.35 + 0.16 * k), 0.07)], rope, n=4)
        m.strut((-4.6, 0, 5.4), (4.6, 0, 5.4), 0.08, 0.08, rope)
        for k in range(9):
            L._cloth(m, -3.6 + 0.9 * k, -0.05, 5.4, 0.6, 0.8 + 0.4 * math.sin(1.7 * k), 0, cloth=('#97352a', '#d8c79c', '#3a6b73')[k % 3])
    return L._out(m, cols, 8.0)


# -- the harbour ----------------------------------------------------------------------------------------------

def tide_tower(spec, lod=0):
    """A harbour tower: battered stone, a red gallery for the fire, a roof with its horns up. Ships find the gate between two."""
    look, m, rnd = _begin(spec, lod)
    cols, stone, trim, a, top = [], _block(), _trim(), 3.1, 9.4
    m.taper((0, 0), -3.0, 1.2, (2 * a + 2.0, 2 * a + 2.0), (2 * a + 1.2, 2 * a + 1.2), trim, skip=('bottom',))
    white, red = P.flat('#e2dacb', name='coastLime', bands=True), P.flat('#a23a2c', name='coastRed', bands=True)
    size = lambda z: 2 * a - (z - 1.2) / (top - 1.2)  # whitewashed, with a red foot and a red collar: what a ship looks for
    for z0, z1, what, out in ((1.2, 2.2, stone, 0), (2.2, 3.5, red, 0.04), (3.5, 8.2, white, 0), (8.2, top, red, 0.06)):
        m.taper((0, 0), z0, z1, (size(z0) + out,) * 2, (size(z1) + out,) * 2, what, skip=('bottom', 'top'))
    if lod < 2:
        for z in (3.5, 8.14):
            m.box((-size(z) / 2 - 0.08, -size(z) / 2 - 0.08, z - 0.07), (size(z) / 2 + 0.08, size(z) / 2 + 0.08, z + 0.07), trim)
    cols += [((-a - 0.8, -a - 0.8, -3), (a + 0.8, a + 0.8, 1.2)), ((-a, -a, 1.2), (a, a, top))]
    m.box((-a - 0.2, -a - 0.2, top), (a + 0.2, a + 0.2, top + 0.4), trim)
    for z in (4.0, 6.8):
        for M in (Matrix.Identity(4), kit.rot_z(90), kit.rot_z(180), kit.rot_z(270)):
            m.box((-0.3, -a - 0.02, z), (0.3, -a + 0.5, z + 1.1), G.dot('#241f1a'), M=M)
    m.box((-0.65, -a - 0.12, 1.2), (0.65, -a + 0.3, 3.2), look.frame['Z'])
    if lod < 2:
        P.panel(m, kit.decal('coastDoor', LACQUER, P.door(wood=LACQUER)), (0, -a - 0.13, 2.15), 1.1, 1.9, face=0)
        for s in (-1, 1):
            L._cloth(m, s * 1.9, -a + 0.05, 7.6, 0.8, 3.0, 0, cloth='#97352a')
    z = top + 0.4
    for x in (-2.3, 2.3):
        for y in (-2.3, 2.3):
            m.box((x - 0.14, y - 0.14, z), (x + 0.14, y + 0.14, z + 2.7), look.frame['Z'], skip=('bottom',))
    for p, q in (((-a, -a), (a, -a)), ((a, -a), (a, a)), ((a, a), (-a, a)), ((-a, a), (-a, -a))):
        if lod < 2:
            L._balustrade(m, L.Stones(), p, q, z, lod)
    m.lathe([(0.75, z), (0.95, z + 0.8), (0.8, z + 0.9), (0, z + 0.85)], P.flat('#3b3a38', name='coastIron'), n=10, smooth=False)
    m.lathe([(0.55, z + 0.85), (0.36, z + 1.35), (0, z + 1.9)], G.lit('#ffb04a'), n=7, smooth=True)
    cols.append(((-a, -a, z), (a, a, z + 1.0)))
    end = L._hip(m, look, (0, 0), (2.5, 2.5), z + 2.7, 1.1, 2.0, lod, lift=0.45, horn=1.1, ball=True, plate=False)
    return L._out(m, cols, end + 0.8)


def sea_gate(spec, lod=0):
    """The Sea Gate of Tidewatch: a wall across the gap in the cliffs, an arch a ship can be drawn through, and the harbour
    master's hall on top of it."""
    look, m, rnd = _begin(spec, lod)
    cols, stone, trim = [], _block(), _trim()
    A = type('Arch', (), {'face': stone, 'dressed': trim, 'dark': trim})
    for s in (-1, 1):
        m.box((min(s * 5.0, s * 17.0), -5.0, -4.0), (max(s * 5.0, s * 17.0), 5.0, 12.4), stone, skip=('bottom',))
        cols.append(((min(s * 5.0, s * 17.0), -5.0, -4.0), (max(s * 5.0, s * 17.0), 5.0, 12.4)))
        m.box((min(s * 4.8, s * 17.2), -5.2, 4.9), (max(s * 4.8, s * 17.2), 5.2, 5.3), trim)
        m.taper((s * 14.2, -5.6), -4.0, 13.6, (7.6, 6.4), (6.2, 5.2), stone, skip=('bottom',))
        cols.append(((s * 14.2 - 3.4, -8.4, -4), (s * 14.2 + 3.4, -2.6, 13.6)))
        m.box((s * 14.2 - 3.4, -8.5, 13.6), (s * 14.2 + 3.4, -2.7, 14.0), trim)
    L._arch(m, A, 5.0, 5.3, 12.4, -5.0, 5.0, lod)
    cols.append(((-5.0, -5.0, 10.3), (5.0, 5.0, 12.4)))
    m.box((-17.3, -5.3, 12.4), (17.3, 5.3, 12.9), trim)
    for p, q, out in (((-17, -5), (17, -5), -1), ((17, 5), (-17, 5), 1)):
        if lod < 2:
            L._merlons(m, L.Stones(), p, q, 12.9, lod, out)
    z, a, b = 12.9, 6.6, 3.5
    cols.append(((-a, -b, z), (a, b, z + 3.6)))
    m.box((-a, -b, z), (a, b, z + 3.6), P.flat('#e2dacb', name='coastLime', bands=True), skip=('bottom',))
    for x in (-a, -a / 3, a / 3, a):
        for y in (-b, b):
            m.box((x - 0.2, y - 0.2, z), (x + 0.2, y + 0.2, z + 3.6), look.frame['Z'])
    if lod < 2:
        for s in (-1, 1):
            for x in (-4.4, 0, 4.4):
                P.panel(m, look.window, (x, s * (b + 0.03), z + 2.0), 3.4, 1.7, face=0 if s < 0 else 180)
    e, f = a - 1.5, b - 1.0
    up = L._hip(m, look, (0, 0), (a, b), z + 3.6, 1.6, 1.2, lod, top=(e, f), lift=0.45, horn=1.1, plate=False)
    red = P.flat('#a23a2c', name='coastRed', bands=True)
    m.box((-e, -f, up - 0.6), (e, f, up + 2.0), red, skip=('bottom',))
    for x in (-e, -e / 3, e / 3, e):
        for y in (-f, f):
            m.box((x - 0.16, y - 0.16, up - 0.2), (x + 0.16, y + 0.16, up + 2.0), look.frame['Z'])
    if lod < 2:
        for s in (-1, 1):
            for x in (-3.4, 0, 3.4):
                P.panel(m, look.window, (x, s * (f + 0.03), up + 1.15), 2.5, 1.0, face=0 if s < 0 else 180)
    end = L._hip(m, look, (0, 0), (e, f), up + 2.0, 1.5, 2.0, lod, lift=0.5, horn=1.3, plate=False)
    for s in (-1, 1):  # the two small watch roofs over the bastions
        for x in (-2.2, 2.2):
            for y in (-1.8, 1.8):
                m.box((s * 14.2 + x - 0.14, -5.6 + y - 0.14, 14.0), (s * 14.2 + x + 0.14, -5.6 + y + 0.14, 16.6), look.frame['Z'])
        L._hip(m, look, (s * 14.2, -5.6), (2.4, 2.0), 16.6, 1.0, 1.7, lod, lift=0.4, horn=0.9, plate=False)
        if lod < 2:
            L._cloth(m, s * 14.2, -8.55, 12.2, 2.2, 6.0, 0, cloth='#97352a')
            L._cloth(m, s * 8.4, -5.25, 11.4, 1.3, 4.4, 0, cloth='#97352a')
    if lod < 2:  # the chain that closes it, let down
        iron = P.flat('#3b3a38', name='coastIron')
        for s in (-1, 1):
            m.lathe([(0.9, -0.35), (0.9, 0.35)], iron, n=10, smooth=False, M=Matrix.Translation((s * 5.4, -5.35, 4.0)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
            m.strut((s * 4.9, -5.5, 4.0), (s * 4.6, -5.5, -2.0), 0.22, 0.22, iron)
    return L._out(m, cols, end + 0.8)


def _piles(m, cols, rnd, xs, ys, low, high, r, lod):
    post = P.timber(TAR)
    for x in xs:
        for y in ys:
            m.lathe([(r, low), (r * 0.94, high)], post['Z'], n=8 if lod == 0 else 5, smooth=lod == 0, M=Matrix.Translation((x, y, 0)))
            m.lathe([(r * 0.94, high), (0, high + 0.04)], post['Z'], n=8 if lod == 0 else 5, smooth=False, M=Matrix.Translation((x, y, 0)))


def tidewatch_pier(spec, lod=0):
    """Tidewatch Pier: forty metres of planks on tarred piles out over deep water, a roofed shed half way, a crane at the end
    and the harbour's flags all along it. It runs out from its front, which is on land (+Y is the sea)."""
    look, m, rnd = _begin(spec, lod)
    cols, deck, wood = [], P.planked(DECK, 0.32), P.timber(DECK)
    long_, half, z = 21.0, 3.6, 1.5
    _solid(m, cols, (-half, -long_, z - 0.22), (half, long_, z), deck)
    _solid(m, cols, (-9.0, long_ - 8.0, z - 0.22), (9.0, long_, z), deck)
    for x in (-half + 0.3, 0, half - 0.3):
        m.box((x - 0.16, -long_, z - 0.6), (x + 0.16, long_, z - 0.22), wood['Y'])
    n = 11 if lod < 2 else 5
    _piles(m, cols, rnd, (-half + 0.1, half - 0.1), [-long_ + 1 + (2 * long_ - 2) * k / (n - 1) for k in range(n)], -7.0, z + (0.75 if lod < 2 else 0), 0.24, lod)
    _piles(m, cols, rnd, (-8.7, 8.7), (long_ - 7.6, long_ - 0.3), -7.0, z + 0.9, 0.28, lod)
    if lod < 2:
        for k in range(n - 1):
            y0, y1 = -long_ + 1 + (2 * long_ - 2) * k / (n - 1), -long_ + 1 + (2 * long_ - 2) * (k + 1) / (n - 1)
            for s in (-1, 1):
                m.strut((s * (half - 0.1), y0, -1.6), (s * (half - 0.1), y1, z - 0.6), 0.14, 0.14, wood['Y'])
    roofs = P.timber(LACQUER)
    for x in (-3.1, 3.1):  # the shed
        for y in (-5.5, -0.5, 4.5):
            m.box((x - 0.14, y - 0.14, z), (x + 0.14, y + 0.14, z + 3.0), roofs['Z'], skip=('bottom',))
            cols.append(((x - 0.16, y - 0.16, z), (x + 0.16, y + 0.16, z + 3.0)))
    P.roof(m, (4.4, 6.4), (0.0, 5.6), z + 3.0, z + 4.9, look.roof(1), at=(0, -0.5), lift=0.25 if lod < 2 else 0, cover='courses', courses=1, horns=False, horn=0.5, ornate=False)
    iron = P.flat('#3b3a38', name='coastIron')
    m.lathe([(0.3, z), (0.22, z + 6.0)], wood['Z'], n=8, smooth=lod == 0, M=Matrix.Translation((-6.4, long_ - 4.0, 0)))
    m.strut((-6.4, long_ - 4.0, z + 4.2), (-10.6, long_ - 3.0, z + 7.4), 0.26, 0.26, wood['X'])
    m.strut((-10.6, long_ - 3.0, z + 7.4), (-10.6, long_ - 3.0, z + 2.4), 0.06, 0.06, P.flat('#a08a5e', name='coastRope'))
    cols.append(((-6.75, long_ - 4.35, z), (-6.05, long_ - 3.65, z + 6)))
    if lod < 2:
        m.box((-11.1, long_ - 3.5, z + 1.4), (-10.1, long_ - 2.5, z + 2.4), P.timber('#8a6f4e')['X'])
        for x, y in ((3.0, -12.0), (3.0, -14.2), (6.6, long_ - 2.2), (5.2, long_ - 2.6)):
            P.crate(m, (x - 0.6, y - 0.6, z), (x + 0.6, y + 0.6, z + 1.1), wood['X'], wood['Z'])
            cols.append(((x - 0.6, y - 0.6, z), (x + 0.6, y + 0.6, z + 1.1)))
        for x, y in ((-2.7, 8.6), (-2.6, 9.6), (7.4, long_ - 5.6)):
            P.barrel(m, wood['Z'], iron, M=Matrix.Translation((x, y, z)))
            cols.append(((x - 0.4, y - 0.4, z), (x + 0.4, y + 0.4, z + 0.95)))
        for k in range(5):
            y = -long_ + 2.0 + 4.2 * k
            for s in (-1, 1) if k < 3 else (1,):
                R._flag(m, roofs, (s * (half - 0.25), y), z + 5.4, 0.75, 3.0, '#97352a', lod, phase=k * 0.9)
    return L._out(m, cols, z + 7.6)


def pier(spec, lod=0):
    """A fishing pier: planks on piles, a rail that has been mended, a net over it."""
    _, m, rnd = _begin(spec, lod)
    cols, deck, wood, long_, half, z = [], P.planked(DECK, 0.3), P.timber(DECK), 9.0, 1.7, 1.2
    _solid(m, cols, (-half, -long_, z - 0.2), (half, long_, z), deck)
    _solid(m, cols, (-half - 3.0, long_ - 3.4, z - 0.2), (half, long_, z), deck)
    _piles(m, cols, rnd, (-half + 0.1, half - 0.1), [-long_ + 0.6 + (2 * long_ - 1.2) * k / 5 for k in range(6)], -5.0, z + 0.7, 0.17, lod)
    _piles(m, cols, rnd, (-half - 2.8,), (long_ - 3.2, long_ - 0.3), -5.0, z + 0.7, 0.17, lod)
    if lod < 2:
        m.strut((half - 0.1, -long_ + 0.6, z + 0.62), (half - 0.1, long_ - 0.4, z + 0.62), 0.09, 0.09, wood['Y'])
        for x, y in ((-0.9, 1.2), (-1.0, 2.0)):
            P.basket(m, (x, y, z), r=0.34, h=0.4)
        P.crate(m, (-4.2, long_ - 1.4, z), (-3.2, long_ - 0.5, z + 0.8), wood['X'], wood['Z'])
        cols.append(((-4.2, long_ - 1.4, z), (-3.2, long_ - 0.5, z + 0.8)))
    return L._out(m, cols, z + 1.0)


def _hull(m, half, beam, deep, deck, sheer, mats, lod, n=12):
    """A junk's hull along Y, bow at -Y: flat transoms, a high stern, round bilges. Gives how wide it is along its length, -1 at the bow to 1 at the stern."""
    side, inner = mats
    ribs, rows = n if lod < 2 else 6, 5 if lod == 0 else 3

    def rail(t):
        return deck + sheer * (abs(t) ** 2.2) * (1.5 if t > 0 else 1.0)

    def wide(t):
        return beam * (1 - 0.5 * abs(t) ** 2.6) * (0.92 if t < 0 else 1.0)
    for s in (-1, 1):
        v = []
        for i in range(ribs + 1):
            t = -1 + 2 * i / ribs
            for j in range(rows + 1):
                u = j / rows
                x = s * wide(t) * math.sin(math.pi / 2 * (0.16 + 0.84 * u)) ** 0.8
                z = -deep * (1 - 0.5 * abs(t) ** 2) + (rail(t) + deep * (1 - 0.5 * abs(t) ** 2)) * u ** 1.25
                v.append((x, t * (half + 0.9 * u), z))
        f = [(i * (rows + 1) + j, (i + 1) * (rows + 1) + j, (i + 1) * (rows + 1) + j + 1, i * (rows + 1) + j + 1) for i in range(ribs) for j in range(rows)]
        m.add(v, f, side, smooth=lod == 0, hint=lambda c: Vector((c.x, 0, -0.15)))
        m.add([(x * 0.97, y, z) for x, y, z in v], f, inner, smooth=False, hint=lambda c: Vector((-c.x, 0, 0.1)))
        for i, way in ((0, -1), (ribs, 1)):  # the flat bow and stern, a half at a time
            edge = v[i * (rows + 1):(i + 1) * (rows + 1)]
            m.add(edge + [(0, edge[-1][1], edge[-1][2]), (0, edge[0][1], edge[0][2])], [tuple(range(rows + 3))], side, smooth=False, hint=(0, way, 0))
        for i in range(ribs):
            p, q = v[i * (rows + 1) + rows], v[(i + 1) * (rows + 1) + rows]
            m.strut(p, q, 0.2, 0.16, inner)
    return wide


def _junk_sail(m, at, tall, wide, turn, lod, mat, spar):
    """A sail on battens, a little bellied, set on its mast."""
    M = Matrix.Translation(at) @ kit.rot_z(turn)
    n = 6 if lod == 0 else 4

    def pt(u, v):  # u along the batten from the mast's side, v up
        w = wide * (1 - 0.3 * v ** 2)
        return M @ Vector((0.5 * math.sin(math.pi * u) * (1 - 0.3 * v), -0.22 * wide + w * u, 0.9 + tall * v + (0.2 * tall * u * v)))
    market._sheet(m, [mat], pt, 3 if lod == 0 else 1, n, up=Vector((1, 0, 0)))
    for k in range(n + 1):
        m.strut(tuple(pt(0, k / n)), tuple(pt(1, k / n)), 0.09, 0.09, spar)


def junk(spec, lod=0):
    """A sea-going junk at anchor: three masts, sails the colour of tea, a house on the stern and an eye painted on the bow. Its
    sails are down to half in harbour (`reefed`)."""
    _, m, rnd = _begin(spec, lod)
    cols, hull, deckm, wood = [], P.planked(HULL, 0.34), P.planked(DECK, 0.28), P.timber(HULL)
    half, beam, reefed = 10.5, 3.1, spec.get('reefed', False)
    wide = _hull(m, half, beam, 1.8, 2.0, 1.7, (hull, wood['Y']), lod)
    along = [-0.97 + 1.47 * k / 8 for k in range(9)]
    m.add([(s * wide(t) * 0.9, t * half, 1.35) for t in along for s in (-1, 1)], [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(8)], deckm, smooth=False, hint=(0, 0, 1))
    m.box((-beam * 0.86, half * 0.45, 1.2), (beam * 0.86, half * 0.98, 3.4), wood['X'])
    m.box((-beam * 0.95, half * 0.42, 3.4), (beam * 0.95, half + 0.7, 3.55), deckm)
    cols += [((-beam, -half, -1.6), (beam, half * 0.45, 1.35)), ((-beam, half * 0.45, -1.6), (beam, half + 0.6, 3.5))]
    for s in (-1, 1):
        cols.append(((min(s * beam, s * (beam - 0.4)), -half * 0.8, 1.3), (max(s * beam, s * (beam - 0.4)), half * 0.5, 2.3)))
    sail = market.cloth(SAIL_RED if spec.get('red') else SAIL)
    for y, tall, wide, r in ((-half * 0.66, 6.0, 4.0, 0.16), (-0.6, 10.2, 6.6, 0.24), (half * 0.72, 5.2, 3.4, 0.14)):
        z0 = 1.3 if y < half * 0.5 else 3.5
        m.lathe([(r, z0), (r * 0.6, z0 + tall + 2.4)], wood['Z'], n=7 if lod == 0 else 5, smooth=lod == 0, M=Matrix.Translation((0, y, 0)))
        up = tall * (0.42 if reefed else 1.0)
        _junk_sail(m, (0.22, y, z0 + 0.3), up, wide, 12 + 10 * math.sin(y), lod, sail, wood['Y'])
        if lod < 2:
            m.add([(0, y, z0 + tall + 2.4), (0, y + 1.3, z0 + tall + 2.1), (0, y, z0 + tall + 1.8)], [(0, 1, 2), (0, 2, 1)], G.dot('#97352a'), smooth=False)
    if lod < 2:
        for s in (-1, 1):
            M = Matrix.Translation((s * beam * 0.72, -half * 0.87, 2.0)) @ kit.rot_z(s * 62) @ Matrix.Rotation(-math.pi / 2, 4, 'X')
            for rr, zz, c in ((0.34, 0.16, '#e7dfc9'), (0.17, 0.2, '#231f1c')):
                m.lathe([(rr, zz), (0, zz)], G.dot(c), n=10, smooth=False, M=M)
                m.lathe([(rr, -zz), (0, -zz)], G.dot(c), n=10, smooth=False, M=M)
            for k in range(3):
                P.panel(m, kit.decal('coastLattice', LACQUER, P.lattice(wood=LACQUER)), (s * (beam * 0.86 + 0.02), half * (0.55 + 0.15 * k), 2.5), 1.1, 1.0, face=90 if s > 0 else 270)
        m.box((-0.12, half + 0.6, -1.6), (0.12, half + 1.7, 1.9), wood['Y'])  # the rudder
        for x, y in ((-1.3, -2.8), (1.2, 1.6), (1.4, -3.9)):
            P.crate(m, (x - 0.5, y - 0.5, 1.35), (x + 0.5, y + 0.5, 2.2), wood['X'], wood['Z'])
    return L._out(m, cols, 15.0)


def ship_slip(spec, lod=0):
    """A junk being built on the beach: the keel on its blocks, ribs up one side and half way up the other, the first planks
    on, ladders and a stack of timber."""
    _, m, rnd = _begin(spec, lod)
    cols, new, wood, half, beam = [], P.timber('#a8855a'), P.timber(DECK), 9.0, 3.0
    for k in range(7):
        y = -half + 3 * k
        m.box((-1.1, y - 0.25, -0.5), (1.1, y + 0.25, 0.7), wood['X'])
    cols.append(((-1.1, -half - 0.3, 0), (1.1, half + 0.3, 1.2)))
    m.box((-0.18, -half - 0.6, 0.7), (0.18, half + 0.6, 1.15), new['Y'])
    n = 13 if lod < 2 else 7
    ends = {-1: [], 1: []}
    for k in range(n):
        t = -1 + 2 * k / (n - 1)
        w, h = beam * (1 - 0.45 * abs(t) ** 2.4), 3.0 + 1.3 * abs(t) ** 2
        for s in (-1, 1):
            up = 1.0 if s < 0 else 0.55 + 0.1 * math.sin(k * 1.9)
            arc = [(s * w * math.sin(math.pi / 2 * u) ** 0.75, t * half, 1.0 + h * (1 - math.cos(math.pi / 2 * u))) for u in [up * j / 4 for j in range(5)]]
            for p, q in zip(arc, arc[1:]):
                m.strut(p, q, 0.15, 0.2, new['Z'])
            ends[s].append(arc)
    for s, rows in ((-1, 3), (1, 1)):
        for k in range(n - 1):
            for j in range(rows):
                a, b, c, d = ends[s][k][j], ends[s][k + 1][j], ends[s][k + 1][j + 1], ends[s][k][j + 1]
                v = [tuple(Vector(p) + Vector((s * 0.1, 0, 0))) for p in (a, b, c, d)]
                m.add(v, [(0, 1, 2, 3)], P.planked('#a8855a', 0.3), smooth=False, hint=(s, 0, -0.4))
                m.add(v, [(0, 1, 2, 3)], P.planked('#a8855a', 0.3), smooth=False, hint=(-s, 0, 0.4))
    cols += [((-beam, -half, 0.6), (-beam + 0.6, half, 4.0)), ((beam - 0.6, -half * 0.8, 0.6), (beam, half * 0.8, 2.4))]
    if lod < 2:
        for x, y, s in ((-beam - 1.3, -4.0, 1), (-beam - 1.3, 3.2, 1), (beam + 1.3, 0.5, -1)):
            m.strut((x, y, 0), (x + s * 1.2, y, 2.9), 0.14, 0.14, wood['Z'])
        P.ladder(m, (-beam - 1.5, 0.4, 0), (-beam - 0.2, 0.4, 3.9), 0.6, wood)
        for k in range(6):
            m.box((4.6 + 0.35 * (k % 3), -5.0 + 0.1 * k, 0.28 * (k // 3)), (4.9 + 0.35 * (k % 3), 1.8 + 0.15 * k, 0.26 + 0.28 * (k // 3)), new['Y'])
        cols.append(((4.6, -5.0, 0), (5.7, 2.5, 0.55)))
    return L._out(m, cols, 5.2)


# -- older things ---------------------------------------------------------------------------------------------

def tide_bell(spec, lod=0):
    """The Tide Bell: a bell in a frame of two whale ribs on a rock the high water reaches. There is a paddle on its rope, and
    the sea rings it, twice a day, for whoever is out."""
    _, m, rnd = _begin(spec, lod)
    cols, bone, rock = [], _bone(), P.flat(BASALT, name='coastBasalt', bands=True)
    n = 11 if lod == 0 else 7
    odd = [rnd.uniform(0.88, 1.12) for _ in range(n)]
    rings = [[(r * odd[i] * math.cos(2 * math.pi * i / n), r * odd[i] * math.sin(2 * math.pi * i / n), z) for i in range(n)] for r, z in ((5.0, -2.4), (4.5, 0.2), (3.9, 1.0))]
    v = [p for ring in rings for p in ring]
    m.add(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)] + [tuple(2 * n + i for i in range(n))], rock, smooth=False, hint=lambda c: Vector((c.x, c.y, 0.5 if c.z < 0.9 else 9)))
    cols += [((-3.6, -2.4, -2.4), (3.6, 2.4, 1.0)), ((-2.4, -3.6, -2.4), (2.4, 3.6, 1.0))]
    for s in (-1, 1):
        line = [((s * (2.6 + 0.5 * math.sin(math.pi * u) - 2.5 * u ** 2.4), 0, 0.7 + 5.6 * math.sin(math.pi / 2 * u)), 0.34 - 0.18 * u) for u in [k / 8 for k in range(9)]]
        m.tube(line, bone, n=7 if lod == 0 else 5, cap_end=True, side_ref=(0, 1, 0))
        cols.append(((s * 2.8 - 0.4, -0.4, 1), (s * 2.8 + 0.4, 0.4, 5.0)))
    bell, z, r, h = P.flat('#4f6b60', name='coastBronze', bands=True), 2.5, 1.05, 2.5
    m.lathe([(r * 0.9, z), (r, z), (r * 0.98, z + 0.2), (r * 0.84, z + 0.7), (r * 0.78, z + h * 0.72), (r * 0.6, z + h * 0.94), (0, z + h)], bell, n=18 if lod == 0 else 9, smooth=True)
    m.lathe([(r * 0.9, z), (r * 0.7, z + h * 0.7), (0, z + h * 0.85)], G.dot('#22302b'), n=18 if lod == 0 else 9, smooth=True, hint=(0, 0, -1))
    rope = P.flat('#a08a5e', name='coastRope')
    m.strut((0, 0, z + h - 0.1), (0, 0, 6.2), 0.14, 0.14, rope)
    m.strut((0, 0, z + 0.6), (0, -2.9, 0.9), 0.07, 0.07, rope)
    m.box((-0.5, -4.4, -0.6), (0.5, -4.25, 1.1), P.timber(DECK)['Z'])
    m.strut((0, -2.9, 0.9), (0, -4.3, 1.0), 0.07, 0.07, rope)
    cols.append(((-1, -1, z), (1, 1, z + h)))
    if lod < 2:
        for k in range(8):  # weed at the tide's mark
            a = 2 * math.pi * k / 8 + 0.3
            m.lathe([(0.5, 0), (0.3, 0.12), (0, 0.16)], P.flat(WEED, name='coastWeed'), n=6, smooth=True, M=Matrix.Translation((4.2 * math.cos(a), 4.2 * math.sin(a), 0.2)))
    return L._out(m, cols, 6.6)


# What was carved on the Drowned Gate, its lintel and the couplet down its two pillars, as far as the barnacles kept it: strokes from -1 to 1 each way. Put together the way
# characters are, but a stroke short or a stroke out in each, so nobody can say what the city was called.
LINTEL = [
    [((-0.8, 0.75), (0.8, 0.78)), ((0.0, 1.0), (0.0, 0.3)), ((-0.6, 0.3), (0.62, 0.32)), ((-0.6, 0.3), (-0.62, -0.45)), ((0.62, 0.32), (0.6, -0.2)), ((-0.6, -0.1), (0.2, -0.08)), ((-0.1, -0.5), (-0.75, -1.0)), ((0.3, -0.5), (0.85, -0.95))],
    [((-0.7, 0.9), (-0.45, 0.6)), ((-0.85, 0.3), (-0.55, 0.05)), ((-0.8, -0.9), (-0.4, -0.3)), ((-0.1, 0.8), (0.85, 0.8)), ((0.35, 0.8), (0.33, -0.2)), ((-0.15, 0.3), (0.8, 0.3)), ((-0.2, -0.25), (0.9, -0.22)), ((0.1, -0.55), (0.75, -0.95))],
    [((0.0, 1.0), (-0.85, 0.35)), ((0.0, 1.0), (0.9, 0.35)), ((-0.4, 0.35), (0.45, 0.35)), ((0.02, 0.35), (0.02, -0.85)), ((-0.55, -0.2), (0.3, -0.2)), ((-0.8, -0.88), (0.3, -0.86)), ((0.55, -0.25), (0.85, -0.85)), ((-0.5, -0.4), (-0.85, -0.65))],
    [((-0.85, 0.85), (-0.85, -0.95)), ((-0.85, 0.85), (-0.2, 0.85)), ((-0.85, 0.4), (-0.3, 0.4)), ((0.2, 0.85), (0.85, 0.85)), ((0.85, 0.85), (0.85, -0.6)), ((-0.35, 0.0), (0.4, 0.0)), ((-0.3, -0.5), (0.35, -0.5)), ((-0.35, 0.0), (-0.3, -0.5))],
]
COUPLET = [
    [((-0.9, 0.7), (0.9, 0.72)), ((-0.35, 1.0), (-0.35, 0.45)), ((-0.7, 0.25), (0.75, 0.25)), ((-0.7, 0.25), (-0.72, -0.5)), ((0.0, 0.25), (0.0, -0.35)), ((0.75, 0.25), (0.75, -0.1)), ((-0.72, -0.5), (0.3, -0.48)), ((0.25, -0.7), (0.8, -1.0)), ((-0.3, -0.7), (-0.75, -1.0))],
    [((-0.5, 1.0), (-0.9, 0.3)), ((-0.7, 0.5), (-0.7, -0.95)), ((-0.25, 0.85), (0.85, 0.85)), ((0.05, 0.85), (0.0, 0.2)), ((0.6, 0.85), (0.62, 0.2)), ((-0.3, 0.2), (0.95, 0.2)), ((0.3, 0.05), (-0.3, -0.9)), ((-0.05, -0.4), (0.7, -0.42)), ((0.7, -0.42), (0.55, -0.95))],
    [((-0.85, 0.9), (0.8, 0.9)), ((-0.85, 0.9), (-0.95, -0.95)), ((-0.4, 0.6), (-0.4, 0.05)), ((0.3, 0.6), (0.3, 0.05)), ((-0.55, 0.3), (0.75, 0.3)), ((-0.55, 0.02), (0.75, 0.02)), ((-0.3, -0.3), (0.55, -0.3)), ((0.55, -0.3), (-0.45, -0.95)), ((-0.1, -0.5), (0.85, -0.95))],
    [((-0.1, 1.0), (0.1, 0.8)), ((-0.85, 0.65), (0.85, 0.65)), ((-0.85, 0.65), (-0.9, 0.35)), ((-0.4, 0.4), (-0.4, -0.3)), ((-0.4, 0.4), (0.45, 0.4)), ((-0.4, 0.05), (0.45, 0.05)), ((-0.4, -0.3), (0.45, -0.3)), ((-0.15, -0.3), (-0.8, -0.95)), ((0.2, -0.3), (0.2, -0.9)), ((0.2, -0.9), (0.85, -0.7))],
    [((-0.8, 0.8), (-0.5, 0.55)), ((-0.9, 0.25), (-0.6, 0.0)), ((-0.85, -0.85), (-0.45, -0.25)), ((-0.2, 0.9), (0.9, 0.9)), ((0.35, 0.9), (0.1, 0.45)), ((-0.1, 0.45), (0.75, 0.45)), ((0.75, 0.45), (0.75, -0.05)), ((-0.1, 0.45), (-0.1, -0.35)), ((-0.1, -0.35), (0.8, -0.35)), ((0.0, -0.6), (-0.15, -0.95)), ((0.35, -0.6), (0.4, -0.95)), ((0.7, -0.6), (0.9, -0.95))],
    [((-0.9, 0.55), (0.55, 0.6)), ((-0.15, 1.0), (-0.2, 0.1)), ((-0.75, 0.1), (0.8, 0.12)), ((-0.55, -0.15), (-0.9, -0.95)), ((-0.3, -0.2), (-0.3, -0.75)), ((-0.3, -0.75), (0.5, -0.8)), ((0.5, -0.8), (0.55, -0.55)), ((0.1, -0.2), (0.3, -0.45)), ((0.65, -0.15), (0.9, -0.5))],
]


def _carved(m, rnd, strokes, cx, y, mid, high, lod):
    """One character on a face looking to -Y at `y`: a crust of small shells down every stroke, or a pale line from further off."""
    pale, grey = P.flat('#cfd2c4', name='coastShell', bands=True), P.flat('#9da596', name='coastShellGrey', bands=True)
    size = high / 1.0
    for (ax, az), (bx, bz) in strokes:
        a, b = Vector((cx + ax * high * 0.52, y, mid + az * high / 2)), Vector((cx + bx * high * 0.52, y, mid + bz * high / 2))
        if lod:
            m.strut(tuple(a), tuple(b), 0.1 * size, 0.08, pale)
            continue
        n = max(2, round((b - a).length / (0.095 * size ** 0.75)))
        for i in range(n + 1):
            if rnd.random() < 0.08:  # one is missing here and there
                continue
            r = rnd.uniform(0.052, 0.088) * size ** 0.75
            p = a.lerp(b, i / n) + Vector((rnd.uniform(-0.02, 0.02), 0.01, rnd.uniform(-0.02, 0.02)))
            m.lathe([(r, 0), (r * 0.5, r * 0.9), (0, r * 0.6)], grey if rnd.random() < 0.25 else pale, n=5, smooth=False,
                    M=Matrix.Translation(p) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Rotation(rnd.uniform(0, 1.2), 4, 'Z'), hint=lambda c, o=p: c - o + Vector((0, -0.03, 0)))


def drowned_gate(spec, lod=0):
    """The Drowned Gate: a gate with the road gone under the sea on both sides of it. At low water the second name-board shows."""
    look, m, rnd = _begin(spec, lod)
    cols, stone, trim, weed = [], P.stone(1.2, 0.55, hexcol='#6f7870'), P.flat('#8f968b', name='coastDrowned', bands=True), P.flat(WEED, name='coastWeed')
    for s in (-1, 1):
        for x, w, h in ((4.4, 1.25, 6.8), (8.6, 0.95, 4.4 if s < 0 else 2.2)):
            _solid(m, cols, (s * x - w, -w, -4.0), (s * x + w, w, h), stone, skip=('bottom',))
            m.box((s * x - w - 0.2, -w - 0.2, h - 0.4), (s * x + w + 0.2, w + 0.2, h), trim)
            m.box((s * x - w - 0.06, -w - 0.06, -0.4), (s * x + w + 0.06, w + 0.06, 0.7), weed, skip=('top', 'bottom'))
    m.box((-6.2, -0.9, 6.8), (6.2, 0.9, 8.0), stone)
    cols.append(((-6.2, -0.9, 6.8), (6.2, 0.9, 8.0)))
    m.box((-9.8, -0.7, 4.4), (-4.4, 0.7, 5.2), stone)
    m.box((-2.0, -1.15, 5.3), (2.0, -0.85, 6.7), P.timber('#5b5140')['X'])
    if lod < 2:
        for k in range(3):
            m.box((-1.4 + 1.1 * k, -1.18, 5.6), (-0.8 + 1.1 * k, -1.14, 6.4), G.dot('#a08d58'))
        for k in range(9):  # weed hanging from the beam
            x = rnd.uniform(-5.8, 5.8)
            m.strut((x, -0.95, 6.9), (x + rnd.uniform(-0.1, 0.1), -1.0, 6.9 - rnd.uniform(0.6, 1.9)), 0.14, 0.04, weed)
    if lod < 2:
        grown = random.Random(606)
        for k, strokes in enumerate(LINTEL):  # between the pillars' caps, and low enough to clear the eaves from below
            _carved(m, grown, strokes, (k - 1.5) * 1.4, -0.9, 7.2, 0.66, lod)
        for k, strokes in enumerate(COUPLET):  # read down the right pillar, then the left; thickest where the tide reaches
            _carved(m, grown, strokes, 4.4 if k < 3 else -4.4, -1.25, 5.15 - 1.72 * (k % 3), 1.4, lod)
    end = L._hip(m, look, (0, 0), (5.4, 0.8), 8.0, 1.1, 1.5, lod, lift=0.4, horn=1.0, plate=False)
    R._rubble(m, rnd, [(rnd.uniform(-9, 9), rnd.uniform(-3.5, 3.5), rnd.uniform(0.6, 1.3)) for _ in range(6)], stone, lod)
    return L._out(m, cols, end + 0.6)


def _columns(m, rnd, spots, lod):
    """Basalt: six-sided columns, each ((x, y), how thick, its foot, its head), broken off aslant; grass on the ones `green`."""
    tones = [P.flat(h, name=f'coastBasalt{i}', bands=True) for i, h in enumerate((BASALT, '#666a6b', '#50545a'))]
    grass = P.flat('#6f8a4e', name='coastGreen', bands=True)
    for k, ((x, y), r, z0, z1, green) in enumerate(spots):
        turn, n = rnd.uniform(0, 60), 6 if lod < 2 else 5
        tip = (rnd.uniform(-0.22, 0.22), rnd.uniform(-0.22, 0.22))
        low, high = [], []
        for i in range(n):
            a = math.radians(turn) + 2 * math.pi * i / n
            q = r * rnd.uniform(0.92, 1.1)
            dx, dy = q * math.cos(a), q * math.sin(a)
            low.append((x + dx * 1.06, y + dy * 1.06, z0))
            high.append((x + dx, y + dy, z1 + dx * tip[0] + dy * tip[1]))
        m.add(low + high, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], tones[k % 3], smooth=False, hint=lambda c, o=(x, y): Vector((c.x - o[0], c.y - o[1], 0)))
        m.add(high, [tuple(range(n))], tones[(k + 1) % 3], smooth=False, hint=(0, 0, 1))
        if z0 > -1:  # its broken end, seen from below
            m.add(low, [tuple(range(n))], tones[2], smooth=False, hint=(0, 0, -1))
        if green and lod < 2:
            v = [((p[0] - x) * 0.96 + x, (p[1] - y) * 0.96 + y, p[2] + 0.1) for p in high]
            m.add(high + v + [(x, y, z1 + 0.32)], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [(n + i, n + (i + 1) % n, 2 * n) for i in range(n)], grass, smooth=lod == 0, hint=lambda c, o=(x, y): Vector((c.x - o[0], c.y - o[1], 1.2)))


def _grid(rnd, rx, ry, step):
    """Places for columns over an oval, packed as a honeycomb is."""
    rows, out = int(ry / (step * 0.87)) + 1, []
    for j in range(-rows, rows + 1):
        for i in range(-int(rx / step) - 1, int(rx / step) + 2):
            x, y = (i + 0.5 * (j % 2)) * step, j * step * 0.87
            far = math.hypot(x / rx, y / ry)
            if far <= 1:
                out.append((x + rnd.uniform(-0.08, 0.08) * step, y + rnd.uniform(-0.08, 0.08) * step, far))
    return out


def _stack(m, cols, rnd, at, r, tall, lod, lean=0.0):
    """A stack of columns the sea has left standing, highest in its middle, stepping down into the surf."""
    step = r * (0.4 if lod == 0 else 0.55 if lod == 1 else 0.85)
    side = rnd.uniform(0, 6.28)  # it is worn more from one way than the other
    spots = []
    for x, y, far in _grid(rnd, r * 1.15, r, step):
        worn = far * (1 + 0.3 * math.cos(math.atan2(y, x) - side))
        h = tall * max(0.1, 1 - 0.95 * worn ** 2.0) * rnd.uniform(0.86, 1.04)
        spots.append(((at[0] + x, at[1] + y), step * 0.6, -5.0, max(0.6, h), h > tall * 0.5))
    _columns(m, rnd, spots, lod)
    head = max(spots, key=lambda q: q[3])
    cols.append(((at[0] - r * 0.62, at[1] - r * 0.62, -5), (at[0] + r * 0.62, at[1] + r * 0.62, tall * 0.85)))
    return Vector((*head[0], head[3]))


def sea_stack(spec, lod=0):
    """Stacks standing in the surf: one, or a family of them; a pine on the tallest if it has lasted."""
    _, m, rnd = _begin(spec, lod)
    cols = []
    heads = [_stack(m, cols, rnd, (x, y), r, h, lod, lean=lean) for x, y, r, h, lean in spec['stacks']]
    if lod < 2 and spec.get('pine'):
        p, bark, green = heads[0], P.flat('#6a5240', name='coastBark'), P.flat('#4f6f45', name='coastPine', bands=True)
        m.tube([(tuple(p - Vector((0, 0, 0.3))), 0.22), (tuple(p + Vector((0.5, 0, 1.4))), 0.17), (tuple(p + Vector((0.2, 0.2, 2.8))), 0.1)], bark, n=6)
        for dx, dy, dz, w in ((1.3, 0, 1.7, 1.5), (-0.8, 0.5, 2.3, 1.3), (0.3, 0.1, 3.0, 1.2)):
            m.lathe([(w * 0.4, -0.12), (w, 0.02), (w * 0.6, 0.34), (0, 0.46)], green, n=9 if lod == 0 else 6, smooth=True, M=Matrix.Translation(tuple(p + Vector((dx, dy, dz)))) @ Matrix.Diagonal((1, 0.75, 1, 1)))
    return L._out(m, cols, max(h for _, _, _, h, _ in spec['stacks']) + (3.4 if spec.get('pine') else 0.6))


def sea_arch(spec, lod=0):
    """A headland the sea has gone through: an arch of black columns with grass on its back, wide enough to row under."""
    _, m, rnd = _begin(spec, lod)
    cols, step, spots = [], 1.5 if lod == 0 else 2.1 if lod == 1 else 3.4, []
    for x, y, far in _grid(rnd, 14.0, 4.6, step):
        along = abs(x) / 14.0
        high = (12.6 - 7.5 * along ** 3) * (1 - 0.45 * (abs(y) / 4.6) ** 3) * rnd.uniform(0.92, 1.04)
        gap = 5.4 + 0.5 * math.sin(y)
        foot = -5.0 if abs(x) > gap else 7.6 * math.sqrt(max(0.0, 1 - (x / gap) ** 2)) + rnd.uniform(-0.3, 0.9)
        if high > foot + 0.8:
            spots.append(((x, y), step * 0.6, foot if foot > -1 else -5.0, high, high > 8.5))
    _columns(m, rnd, spots, lod)
    cols += [((-12.6, -3.6, -5), (-6.0, 3.6, 7.5)), ((6.0, -3.6, -5), (12.6, 3.6, 7.5)), ((-7.5, -3.4, 8.4), (7.5, 3.4, 12.0))]
    return L._out(m, cols, 13.6)


BUILDINGS = [
    ('leviathanRibs', 66.0, 30.0, {'land': 'leviathanRibs'}),
    ('greatJaw', 17.0, 27.0, {'land': 'greatJaw'}),
    ('tailBones', 33.0, 12.0, {'land': 'tailBones'}),
    ('ribGate', 12.0, 3.0, {'land': 'ribGate'}),
    ('tideTower', 9.0, 9.0, {'land': 'tideTower'}),
    ('seaGate', 36.0, 15.0, {'land': 'seaGate'}),
    ('tidewatchPier', 22.0, 42.0, {'land': 'tidewatchPier'}),
    ('pier', 7.0, 18.0, {'land': 'pier'}),
    ('junk', 7.0, 24.0, {'land': 'junk'}),
    ('junkRed', 7.0, 24.0, {'land': 'junk', 'red': True}),
    ('junkReefed', 7.0, 24.0, {'land': 'junk', 'reefed': True}),
    ('shipSlip', 12.0, 20.0, {'land': 'shipSlip'}),
    ('tideBell', 10.0, 10.0, {'land': 'tideBell'}),
    ('drownedGate', 20.0, 5.0, {'land': 'drownedGate'}),
    ('seaStackA', 12.0, 12.0, {'land': 'seaStack', 'pine': True, 'stacks': [(0, 0, 4.2, 17.0, 0.02)]}),
    ('seaStackB', 22.0, 16.0, {'land': 'seaStack', 'stacks': [(-4.0, 0, 3.6, 13.0, 0.0), (3.2, 2.4, 2.5, 8.5, 0.04), (7.4, -2.6, 1.8, 5.0, 0.0), (-8.4, -4.2, 1.5, 3.2, 0.0)]}),
    ('seaStackC', 10.0, 10.0, {'land': 'seaStack', 'stacks': [(0, 0, 2.2, 7.0, 0.05), (3.2, 1.8, 1.5, 3.4, 0.0), (-2.6, 2.4, 1.2, 2.0, 0.0)]}),
    ('seaArch', 27.0, 11.0, {'land': 'seaArch'}),
]
L.RECIPES.update({'leviathanRibs': leviathan_ribs, 'greatJaw': great_jaw, 'tailBones': tail_bones, 'ribGate': rib_gate, 'tideTower': tide_tower, 'seaGate': sea_gate,
                  'tidewatchPier': tidewatch_pier, 'pier': pier, 'junk': junk, 'shipSlip': ship_slip, 'tideBell': tide_bell, 'drownedGate': drowned_gate,
                  'seaStack': sea_stack, 'seaArch': sea_arch})
