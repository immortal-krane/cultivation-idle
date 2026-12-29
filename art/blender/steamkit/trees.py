"""Trees only the Steam world grows: palms for the islands and the oases, the jungle's giants, and a willow that hangs. Each is one mesh with one
painted picture, and goes to art/models/steam/trees/, from where unity/tools/sync-models.mjs takes it in among the others.

    blender --background --factory-startup --python art/blender/steamkit/trees.py -- [--preview <dir>] [names]
"""
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.append(HERE)

import bpy
from mathutils import Matrix, Vector

import kit
import parts as P
from rind import MOSSY, WIDE, Rind

OUT = os.path.normpath(os.path.join(HERE, '..', '..', 'models', 'steam', 'trees'))
UP = Vector((0, 0, 1))


def _curve(points, t):
    """A point and its direction along a run of points (Catmull-Rom)."""
    n = len(points) - 1
    k = min(n - 1, int(t * n))
    u = t * n - k
    p = [Vector(points[max(0, min(n, k + i))]) for i in (-1, 0, 1, 2)]
    at = 0.5 * (2 * p[1] + (p[2] - p[0]) * u + (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]) * u * u + (3 * p[1] - p[0] - 3 * p[2] + p[3]) * u ** 3)
    d = 0.5 * ((p[2] - p[0]) + 2 * (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]) * u + 3 * (3 * p[1] - p[0] - 3 * p[2] + p[3]) * u * u)
    return at, d.normalized()


def _frond(m, rnd, base, a, length, rise, fall, leaf, rib, pairs=13, broad=0.62, twist=0.0):
    """A feathered palm leaf: a rib arching out and down, and leaflets hanging off both sides of it."""
    out, side = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0))
    rise *= rnd.uniform(0.85, 1.15)

    def at(t):
        return base + out * (length * (t - 0.12 * t * t)) + UP * (rise * 2.2 * t - (rise * 1.2 + fall) * t * t) + side * (twist * t * t)

    ring = [(at(t), 0.045 * (1 - 0.8 * t)) for t in (0, 0.25, 0.5, 0.75, 1)]
    m.tube(ring, rib, n=3, smooth=True, cap_end=True, side_ref=tuple(side))
    for k in range(pairs):
        t = 0.14 + 0.86 * k / (pairs - 1)
        p, along = at(t), (at(min(1, t + 0.02)) - at(t - 0.02)).normalized()
        reach = broad * (math.sin(math.pi * min(1.0, 0.18 + 0.8 * t)) ** 0.7) * rnd.uniform(0.9, 1.08)
        w = length * 0.5 / pairs
        for s in (-1, 1):
            tip = p + (side * s * 0.92 + along * 0.55 - UP * (0.35 + 0.3 * t)).normalized() * reach
            mid = p.lerp(tip, 0.45) + UP * 0.05 * reach
            v = [tuple(p - along * w * 0.35), tuple(mid - along * w * 0.6), tuple(tip), tuple(mid + along * w * 0.6), tuple(p + along * w * 0.35)]
            m.add(v, [(0, 1, 2, 3, 4)], leaf[(k + (s > 0)) % len(leaf)], smooth=False, hint=tuple(UP))


def _trunk(m, points, r0, r1, bark, n=8, rings=12, flare=0.35):
    """A palm's trunk, stepped in the rings its old leaves left."""
    at = []
    for k in range(rings + 1):
        t = k / rings
        p, _ = _curve(points, t)
        r = r0 + (r1 - r0) * t + flare * r0 * max(0, 1 - t * 8)
        if k:
            at.append((p - UP * 0.03, r * 0.97))
        at.append((p, r * 1.1))
    m.tube(at, bark, n=n, smooth=True, cap_end=True, sharp_rings=True, side_ref=(0, 1, 0))
    return _curve(points, 1.0)[0]


def _mossed(m, faces, bark):
    """Bark and moss on a skin that is not a tube (the wings of a root): the drawing laid on from the side, moss where it faces the damp."""
    plate, moss = m._slot(bark.plate), m._slot(bark.moss)
    for face in faces:
        face.normal_update()
        c = face.calc_center_median()
        damp = face.normal.dot(MOSSY) + 0.16 * math.sin(2.3 * c.x + 1.7 * c.z) + 0.12 * math.sin(3.1 * c.y - c.z)
        face.material_index = moss if damp > 0.62 else plate
        n = face.normal
        for loop in face.loops:
            co = loop.vert.co
            loop[m.detail].uv = ((co.x if abs(n.y) > abs(n.x) else co.y) / (WIDE * 2.2), co.z / (WIDE * 4))


def sea_palm(m, rnd):
    """A coconut palm leaning out to the light, about nine metres."""
    leaf = [P.flat('#6b9a41', scale=4, depth=0.08), P.flat('#5a8a3a', scale=4, depth=0.08)]
    top = _trunk(m, [(0, 0, -0.5), (0.25, 0, 1.6), (1.0, 0.1, 4.4), (1.9, 0.1, 6.6), (2.5, 0, 8.2)], 0.24, 0.13, P.flat('#9a8468', scale=5, depth=0.3))
    rib = P.flat('#8b9a4d', scale=5, depth=0.1)
    for k in range(15):
        old = k % 3  # the young stand up, the old hang down
        _frond(m, rnd, top + UP * (0.12 - 0.08 * old), k * 2.399, 2.9 + 0.25 * old, (1.25, 0.75, 0.2)[old], (0.5, 1.15, 1.7)[old], leaf, rib, broad=0.95, twist=rnd.uniform(-0.35, 0.35))
    nut = P.flat('#7f6a35', scale=5, depth=0.2)
    for k in range(6):
        P.ball(m, tuple(top + Vector((0.24 * math.cos(k * 1.05), 0.24 * math.sin(k * 1.05), -0.22 - 0.07 * (k % 2)))), 0.15, nut, n=6, rings=4)


def date_palm(m, rnd):
    """A date palm: straight, shaggy, a round head of grey-green and the dates in gold under it. About ten metres."""
    leaf = [P.flat('#78935a', scale=4, depth=0.08), P.flat('#688650', scale=4, depth=0.08)]
    bark = P.flat('#8a6d4c', scale=5, depth=0.35)
    top = _trunk(m, [(0, 0, -0.5), (0.05, 0, 2.5), (0.2, 0.05, 5), (0.3, 0, 7.6)], 0.3, 0.24, bark, rings=15, flare=0.25)
    for k in range(14):  # the stubs of cut leaves under the head
        a, z = k * 2.4, -0.2 - 0.09 * k
        d = Vector((math.cos(a), math.sin(a), 0))
        m.strut(tuple(top + d * 0.18 + UP * z), tuple(top + d * 0.48 + UP * (z + 0.3)), 0.13, 0.07, bark)
    rib = P.flat('#a59a60', scale=5, depth=0.1)
    for k in range(22):
        old = k / 21
        _frond(m, rnd, top, k * 2.399, 2.5 + 0.5 * old, 1.7 - 1.5 * old, 0.2 + 1.6 * old, leaf, rib, pairs=12, broad=0.72, twist=rnd.uniform(-0.2, 0.2))
    gold = P.flat('#c98a35', scale=6, depth=0.15)
    for k in range(5):
        a = k * 1.257 + 0.3
        d = Vector((math.cos(a), math.sin(a), 0))
        m.strut(tuple(top), tuple(top + d * 0.65 - UP * 0.35), 0.05, 0.05, gold)
        P.ball(m, tuple(top + d * 0.7 - UP * 0.62), 0.13, gold, n=6, rings=4, squash=(1, 1, 2.3))


def _fan(m, rnd, at, a, stalk, r, up, leaf, rib):
    """A fan palm's leaf: a stalk with a pleated wheel of blades at its end."""
    out, side = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0))
    hub = at + out * stalk * math.cos(up) + UP * stalk * math.sin(up)
    m.strut(tuple(at), tuple(hub), 0.05, 0.05, rib)
    face = (out * math.cos(up - 0.5) + UP * math.sin(up - 0.5)).normalized()
    n = 11
    for k in range(n):
        b = math.radians(-125 + 250 * k / (n - 1))
        d = face * math.cos(b) + side * math.sin(b)
        w = r * 0.13
        across = d.cross(face.cross(side)).normalized()
        tip = hub + d * r * rnd.uniform(0.9, 1.05) - UP * r * 0.22
        mid = hub + d * r * 0.62 + UP * 0.05
        v = [tuple(hub), tuple(mid - across * w), tuple(tip), tuple(mid + across * w)]
        m.add(v, [(0, 1, 2, 3)], leaf[k % 2], smooth=False, hint=tuple(UP))


def fan_palm(m, rnd):
    """A fan palm: a slim trunk and a loose head of pleated wheels. About seven metres."""
    leaf = [P.flat('#5f9247', scale=4, depth=0.08), P.flat('#4e8240', scale=4, depth=0.08)]
    top = _trunk(m, [(0, 0, -0.5), (-0.1, 0.1, 2), (0.1, 0.05, 4), (0.25, 0, 5.6)], 0.17, 0.12, P.flat('#7d6b55', scale=5, depth=0.3), n=7, rings=11)
    rib = P.flat('#7f8c4a', scale=5, depth=0.1)
    for k in range(17):
        _fan(m, rnd, top - UP * 0.02 * k, k * 2.399, rnd.uniform(0.85, 1.15), rnd.uniform(0.95, 1.15), 1.25 - 1.75 * k / 16, leaf, rib)


def jungle_giant(m, rnd):
    """One of the jungle's giants: wings of root a man can hide between, a bare grey trunk, and a wide crown in storeys with
    vines let down from it. About twenty-four metres."""
    bark = P.flat('#8b8674', scale=3, depth=0.3)  # the boughs
    old = Rind('#8b8674')  # trunk and roots: drawn plates and moss, through the same points as a plain tube
    leaf = [P.flat(c, scale=2.2, depth=0.35) for c in ('#3f6f35', '#4f813a', '#659445')]
    vine = P.flat('#56753a', scale=4, depth=0.2)
    spine = [(0, 0, -1), (0.1, 0, 3), (0.35, 0.1, 8), (0.1, 0.2, 13), (0.3, 0, 17.5)]
    old.tube(m, [(_curve(spine, k / 9)[0], (1.15, 0.85, 0.72, 0.66, 0.62, 0.6, 0.57, 0.52, 0.42, 0.28)[k]) for k in range(10)], n=10, cap_end=True, side_ref=(0, 1, 0), furrows=False)
    old.tube(m, [((0, 0, -2.5), 1.5), ((0, 0, -1.0), 1.17), ((0, 0, -0.7), 1.1)], n=10, side_ref=(0, 1, 0), furrows=False)  # and on down, for a tree on a slope
    for k in range(6):  # the wings
        a = k * math.pi / 3 + rnd.uniform(-0.2, 0.2)
        d, s, far, high = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0)), rnd.uniform(2.4, 3.3), rnd.uniform(2.6, 4.0)
        bend = rnd.uniform(-0.5, 0.5)
        # The ground is at -1 (the game stands the model there: Buried, FoothillsPlants.cs). Each wing comes down in a curve, thins, and dives under it.
        edge = [(0.3, high), (0.75, high * 0.55), (1.3, high * 0.28), (far * 0.72, high * 0.06 - 0.25), (far, -0.72), (far + 0.8, -1.2), (far + 1.7, -2.4)]
        out, v, f = far + 1.7, [], []
        mid = lambda x: d * x + s * bend * (x / far) ** 2
        for x, z in edge:
            t = 0.24 * (1 - x / out) + 0.07
            for side, h in ((-2.0, -2.5), (-1.0, z - 0.28), (-0.45, z), (0.45, z), (1.0, z - 0.28), (2.0, -2.5)):  # a rounded back, and a foot that spreads
                v.append(tuple(mid(x) + s * t * side + UP * min(z, h)))
        for j in range(len(edge) - 1):
            f += [(6 * j + q, 6 * j + q + 1, 6 * j + q + 7, 6 * j + q + 6) for q in range(5)]

        def off(c, d=d, s=s, bend=bend, far=far):  # out from the wing's own middle, and up on its back
            c = Vector(c)
            x = c.dot(d)
            aside = c.dot(s) - bend * (x / far) ** 2
            return s * aside * 8 + UP * 0.3
        _mossed(m, m.add(v, f, bark, smooth=True, hint=off), old)
    crowns = []
    for k in range(9):
        a, t = k * 2.399 + 0.4, 0.62 + 0.045 * k
        p, _ = _curve(spine, min(1, t))
        reach = (6.2 - 0.5 * k) * rnd.uniform(0.85, 1.1)
        d = Vector((math.cos(a), math.sin(a), 0))
        end = p + d * reach + UP * rnd.uniform(1.8, 3.0)
        m.tube([(p, 0.26), (p.lerp(end, 0.5) + UP * 0.35, 0.17), (end, 0.07)], bark, n=5, smooth=True, side_ref=(0, 0, 1))
        crowns.append((end + UP * 0.5, 2.7 - 0.1 * k))
    crowns.append((_curve(spine, 1)[0] + UP * 2.2, 3.0))
    for k, (c, r) in enumerate(crowns):  # each a flat heap of clumps, darker underneath
        P.ball(m, tuple(c - UP * 0.15), r * 0.8, leaf[0], n=9, rings=5, squash=(1, 1, 0.45))
        for j in range(5):
            a, q = j * 1.257 + k, r * rnd.uniform(0.4, 0.62)
            P.ball(m, tuple(c + Vector((q * math.cos(a), q * math.sin(a), 0.2 * r * rnd.uniform(0.4, 1.2)))), r * rnd.uniform(0.36, 0.46), leaf[1 + (j + k) % 2], n=7, rings=4, squash=(1, 1, 0.66))
        for j in range(64):  # sprays of leaves all over it, so its edge is never smooth
            a, up = j * 2.399, 1 - 1.5 * (j + 0.5) / 64
            flat = math.sqrt(max(0, 1 - up * up))
            d = Vector((flat * math.cos(a), flat * math.sin(a), up * 0.5))
            at = c + Vector((d.x * r * 0.84, d.y * r * 0.84, d.z * r * 0.95 + 0.1))
            s = Vector((-math.sin(a), math.cos(a), rnd.uniform(-0.3, 0.3)))
            far = at + Vector((d.x, d.y, d.z * 0.6 + rnd.uniform(-0.25, 0.3))) * r * rnd.uniform(0.3, 0.45) - UP * 0.12
            w = r * rnd.uniform(0.13, 0.19)
            mid = at.lerp(far, 0.45) + UP * 0.1
            m.add([tuple(at), tuple(mid - s * w), tuple(far), tuple(mid + s * w)], [(0, 1, 2, 3)], leaf[(j * 7 + k) % 3], smooth=False, hint=tuple(d + UP * 0.6))
        for j in range(2):
            a = rnd.uniform(0, 6.28)
            v = c + Vector((0.75 * r * math.cos(a), 0.75 * r * math.sin(a), -0.3))
            long_ = rnd.uniform(3, 8)
            sway = Vector((rnd.uniform(-0.6, 0.6), rnd.uniform(-0.6, 0.6), 0))
            m.tube([(v, 0.05), (v - UP * long_ * 0.5 + sway, 0.045), (v - UP * long_, 0.03)], vine, n=3, smooth=True, side_ref=(1, 0, 0))
            for q in range(5):
                at = v - UP * long_ * (0.15 + 0.18 * q) + sway * 0.6
                m.add([tuple(at + Vector((-0.22, 0, 0))), tuple(at + Vector((0, 0.1, -0.5))), tuple(at + Vector((0.22, 0, 0)))], [(0, 1, 2)], leaf[2], smooth=False, hint=(0, 1, 0))


def weeping_willow(m, rnd):
    """A willow by the water: a leaning, forked trunk, boughs that go up and over, and from all along them thin streamers of
    narrow leaves, let down nearly to the ground and parted here and there so the light comes through. About nine metres."""
    bark = P.flat('#6f6250', scale=3, depth=0.45)
    leaf = [P.flat(c, scale=2.5, depth=0.25) for c in ('#7d9148', '#91a552', '#a8b962')]
    twig = P.flat('#8a8446', scale=4, depth=0.2)
    spine = [(0, 0, -0.6), (0.08, 0, 0.8), (0.42, 0.1, 2.2), (0.5, 0.05, 3.6), (0.3, 0, 4.9)]
    old = Rind('#6f6250')  # trunk and roots: drawn plates and moss
    old.tube(m, [(_curve(spine, k / 7)[0], (0.62, 0.44, 0.37, 0.34, 0.31, 0.28, 0.24, 0.17)[k]) for k in range(8)], n=8, cap_end=True, side_ref=(0, 1, 0), furrows=False)
    for k in range(5):  # roots
        a = k * 1.257 + rnd.uniform(-0.3, 0.3)
        d = Vector((math.cos(a), math.sin(a), 0))
        old.tube(m, [(d * 0.2 + UP * 0.45, 0.2), (d * 0.62 + UP * 0.1, 0.14), (d * rnd.uniform(1.0, 1.4) - UP * 0.14, 0.05)], n=5, side_ref=(0, 0, 1), furrows=False)

    def streamer(top, out, long_, wide):
        """One let-down twig: leaves by turns on either side, all pointing down."""
        turn = rnd.uniform(0, 6.283)
        side = Vector((math.cos(turn), math.sin(turn), 0))
        sway = out * rnd.uniform(0.12, 0.45) + side * rnd.uniform(-0.2, 0.2)

        def at(t):
            return top + sway * (math.sin(t * 1.9)) - UP * (long_ * (t * 0.94 + 0.06 * t * t))

        n = max(2, round(long_ / 1.9))
        for k in range(n):
            a, b = at(k / n), at((k + 1) / n)
            m.add([tuple(a - side * 0.014), tuple(b - side * 0.010), tuple(b + side * 0.010), tuple(a + side * 0.014)], [(0, 1, 2, 3)], twig, smooth=False, hint=tuple(out))
        n = max(3, round(long_ / 0.47))
        for k in range(n):
            t = (k + 0.4) / n
            p = at(t)
            s = side.lerp(out, rnd.uniform(0.0, 0.55)).normalized() * (1 if k % 2 else -1)
            reach = wide * rnd.uniform(0.85, 1.15) * (1 - 0.35 * t)
            tip = p + (s * 0.62 - UP * 0.9).normalized() * reach
            mid = p.lerp(tip, 0.4) + s * 0.03
            broad = s.cross(UP).normalized() * reach * 0.06 + (UP + s).normalized() * reach * 0.12
            m.add([tuple(p), tuple(mid - broad), tuple(tip), tuple(mid + broad)], [(0, 1, 2, 3)], leaf[(k + int(turn * 3)) % 3], smooth=False, hint=tuple(out + UP * 0.4))

    head = _curve(spine, 1.0)[0]
    for k in range(9):
        a = k * 2.399 + 0.5
        d, s = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0))
        low = _curve(spine, 0.60 + 0.045 * k)[0]
        far, high = (3.5 - 0.20 * k) * rnd.uniform(0.9, 1.1), (2.1 + 0.11 * k) * rnd.uniform(0.92, 1.08)
        bow = [tuple(low), tuple(low + d * far * 0.3 + UP * high * 0.62), tuple(low + d * far * 0.66 + UP * high + s * rnd.uniform(-0.3, 0.3)), tuple(low + d * far + UP * high * 0.72), tuple(low + d * far * 1.16 + UP * high * 0.15)]
        m.tube([(_curve(bow, j / 6)[0], (0.15, 0.125, 0.10, 0.075, 0.05, 0.032, 0.014)[j]) for j in range(7)], bark, n=5, smooth=True, side_ref=(0, 0, 1))
        for j in range(18):  # let down all along the bough, thickest at its turn
            t = 0.22 + 0.78 * (j + rnd.uniform(0.1, 0.9)) / 18
            p, _ = _curve(bow, min(1, t))
            p = p + s * rnd.uniform(-0.75, 0.75) * (0.35 + 0.65 * t) + UP * rnd.uniform(-0.02, 0.12)
            drop = max(0.9, min(p.z - rnd.uniform(0.7, 2.3), 5.2 * rnd.uniform(0.65, 1.0)))
            streamer(p, (d * 0.8 + s * rnd.uniform(-0.5, 0.5)).normalized(), drop, rnd.uniform(0.62, 0.82))
        for j in range(36):  # over the bough itself, a thatch of leaves that fall away from it on every side
            t = 0.2 + 0.8 * ((j * 0.618) % 1)
            p, along = _curve(bow, t)
            away = (s * rnd.uniform(-1, 1) + d * rnd.uniform(-0.5, 0.9)).normalized()
            p = p + away * rnd.uniform(0, 0.5) + UP * rnd.uniform(0.02, 0.28)
            mid = p + away * rnd.uniform(0.16, 0.3) - UP * rnd.uniform(0.05, 0.2)
            end = mid + away * rnd.uniform(0.05, 0.2) - UP * rnd.uniform(0.5, 0.9)
            w = away.cross(UP).normalized() * rnd.uniform(0.09, 0.15)
            m.add([tuple(p), tuple(mid - w), tuple(end), tuple(mid + w)], [(0, 1, 2, 3)], leaf[(j + k) % 3], smooth=False, hint=tuple(UP + away * 0.6))
    for j in range(46):  # the crown's top
        a, r = j * 2.399, 2.1 * math.sqrt((j + 0.5) / 46)
        p = head + Vector((r * math.cos(a), r * math.sin(a), 3.0 - 0.26 * r * r * rnd.uniform(0.7, 1.2)))
        d = Vector((math.cos(a), math.sin(a), 0))
        streamer(p, d, rnd.uniform(1.0, 2.4), rnd.uniform(0.5, 0.66))


def plum_blossom(m, rnd):
    """An old plum: a black, bent trunk, crooked boughs that go out and then up, and along every twig small open flowers and buds,
    many and little, so that close by it is flowers and not flakes. About five and a half metres."""
    bark = P.flat('#4a3b36', scale=4, depth=0.4)
    petal = [P.flat(c, scale=5, depth=0.12) for c in ('#f6e4e2', '#eebfc4', '#d98a98')]
    spine = [(0, 0, -0.12), (0.10, 0.03, 0.7), (-0.16, 0.06, 1.5), (0.14, -0.05, 2.4), (-0.05, 0.05, 3.3), (0.12, 0, 4.2)]
    old = Rind('#4a3b36', moss='#4a4a30')  # trunk and roots: drawn plates, and a dark moss: its rings are short, so a bright one would lie in stripes
    old.tube(m, [(_curve(spine, k / 8)[0], (0.36, 0.27, 0.24, 0.21, 0.18, 0.15, 0.115, 0.08, 0.045)[k]) for k in range(9)], n=8, cap_end=True, side_ref=(0, 1, 0), furrows=False)
    for k in range(4):  # roots
        a = k * 1.571 + rnd.uniform(-0.3, 0.3)
        d = Vector((math.cos(a), math.sin(a), 0))
        old.tube(m, [(d * 0.12 + UP * 0.3, 0.13), (d * 0.38 + UP * 0.03, 0.09), (d * rnd.uniform(0.6, 0.8) - UP * 0.1, 0.03)], n=4, side_ref=(0, 0, 1), furrows=False)

    def flower(p, out, r, tone):
        """Five petals round a low heart: one little cup, open to `out`."""
        x = out.orthogonal().normalized()
        y, turn = out.cross(x), rnd.uniform(0, 6.283)
        rim = [p + (x * math.cos(turn + k * 1.2566) + y * math.sin(turn + k * 1.2566)) * r * rnd.uniform(0.85, 1.15) + out * r * 0.35 for k in range(5)]
        m.add([tuple(p)] + [tuple(q) for q in rim], [(0, 1 + k, 1 + (k + 1) % 5) for k in range(5)], petal[tone], smooth=False, hint=tuple(out))

    def spray(bow, count, start, spread):
        for j in range(count):
            t = start + (1 - start) * (j + rnd.random()) / count
            p, along = _curve(bow, min(1, t))
            out = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0.35, 1)))
            out = (out - along * out.dot(along) * 0.7).normalized()
            flower(p + out * rnd.uniform(0.04, spread), out, rnd.uniform(0.085, 0.15), (0, 0, 1, 1, 1, 2)[int(rnd.random() * 6)])

    for k in range(11):
        a, low = k * 2.399 + 0.4, _curve(spine, 0.30 + 0.062 * k)[0]
        d, s = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0))
        far, bend = (1.75 - 0.095 * k) * rnd.uniform(0.88, 1.1), rnd.choice((-1, 1)) * rnd.uniform(0.18, 0.34)
        bow = [tuple(low), tuple(low + d * far * 0.42 + s * bend + UP * 0.12), tuple(low + d * far * 0.74 - s * bend * 0.6 + UP * 0.55), tuple(low + d * far + s * bend * 0.4 + UP * rnd.uniform(0.95, 1.3))]
        m.tube([(_curve(bow, j / 4)[0], (0.085, 0.066, 0.048, 0.03, 0.012)[j]) for j in range(5)], bark, n=5, smooth=True, side_ref=(0, 0, 1))
        spray(bow, 15, 0.3, 0.13)
        for j in range(4):  # twigs, nearly straight up, as a plum's are
            at, _ = _curve(bow, 0.36 + 0.19 * j)
            way = (d * rnd.uniform(-0.2, 0.6) + s * rnd.uniform(-0.8, 0.8) + UP * rnd.uniform(0.5, 1.1)).normalized()
            long_ = rnd.uniform(0.5, 0.85)
            twig = [tuple(at), tuple(at + way * long_ * 0.5 + s * rnd.uniform(-0.07, 0.07)), tuple(at + way * long_ + UP * 0.08)]
            m.tube([(q, r) for q, r in zip(twig, (0.026, 0.018, 0.007))], bark, n=3, smooth=True, side_ref=(1, 0, 0) if abs(way.x) < 0.8 else (0, 1, 0))
            spray(twig, 9, 0.12, 0.1)
    spray(spine, 14, 0.75, 0.12)


TREES = {'plumTree': (plum_blossom, 1024), 'willow': (weeping_willow, 1024), 'seaPalm': (sea_palm, 1024), 'datePalm': (date_palm, 1024), 'fanPalm': (fan_palm, 1024), 'jungleGiant': (jungle_giant, 2048)}


def main(args):
    look = args[args.index('--preview') + 1] if '--preview' in args else None
    names = [a for a in args if a in TREES] or list(TREES)
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    os.makedirs(OUT, exist_ok=True)
    for name in names:
        build, size = TREES[name]
        m = kit.Model(name)
        build(m, random.Random(sum(ord(c) * (k + 1) for k, c in enumerate(name))))
        obj, tris = m.finish()
        bpy.context.view_layer.update()
        worn = kit.bake(obj, os.path.join(bpy.app.tempdir, name + '.png'), size=size, shade=0.5, edges=0.1)
        worn.name = name
        kit.export_glb(worn, os.path.join(OUT, name + '.glb'))
        print('TREE', name, tris, [round(d, 1) for d in obj.dimensions], os.path.getsize(os.path.join(OUT, name + '.glb')))
        obj.hide_render = True
        if look:
            kit.preview(os.path.join(look, name + '.png'), worn, az=-35, el=10, res=700)
        worn.hide_render = True
    print('TREES done')


if __name__ == '__main__':  # trees2.py borrows from here, and must not build these
    main(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
