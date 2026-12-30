"""More trees of the Steam world: two for the desert and a young one for the wood's edge. Made and written out as trees.py does it.

    saxaul        the sand's own tree: several twisted pale trunks from one knot, no leaves to speak of, only thin grey-green twigs that hang. About 4 m.
    desertPoplar  the oasis poplar: a thick furrowed trunk that forks, and a round crown of gold and green. About 10 m. No moss: it stands in the dry.
    saplingGreen  a young broadleaf: a thin whip of a trunk, a few boughs that reach up, leaves few and large. About 2.5 m.

    blender --background --factory-startup --python art/blender/steamkit/trees2.py -- [--preview <dir>] [names]
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.append(HERE)

from mathutils import Vector

import parts as P
import trees
from rind import Rind
from trees import UP, _curve


def _bough(m, points, r0, r1, mat, n=5, parts=4):
    """A bough along a run of points, thinning from r0 to r1."""
    m.tube([(_curve(points, k / parts)[0], r0 + (r1 - r0) * k / parts) for k in range(parts + 1)], mat, n=n, smooth=True, cap_end=True, side_ref=(0, 1, 0))


def _leaves(m, rnd, at, r, count, long_, leaf, squash=0.7):
    """Leaves all over a round clump, each a small four-cornered blade looking outward."""
    for j in range(count):
        a, up = j * 2.399 + rnd.uniform(-0.3, 0.3), 1 - 2 * (j + 0.5) / count
        flat = math.sqrt(max(0, 1 - up * up))
        d = Vector((flat * math.cos(a), flat * math.sin(a), up))
        p = at + Vector((d.x, d.y, d.z * squash)) * r * rnd.uniform(0.75, 1.05)
        way = Vector((d.x + rnd.uniform(-0.6, 0.6), d.y + rnd.uniform(-0.6, 0.6), d.z * 0.4 - rnd.uniform(0.1, 0.8))).normalized()
        side = way.orthogonal().normalized() * long_ * 0.34
        mid = p + way * long_ * 0.5
        m.add([tuple(p), tuple(mid - side), tuple(p + way * long_), tuple(mid + side)], [(0, 1, 2, 3)], leaf[(j + int(a)) % len(leaf)], smooth=False, hint=tuple(d + UP * 0.5))


def saxaul(m, rnd):
    bark = P.flat('#b3a58c', scale=4, depth=0.45)
    dark = P.flat('#8c7c65', scale=4, depth=0.45)
    twig = [P.flat(c, scale=4, depth=0.15) for c in ('#8f9a7e', '#a3ab8c', '#7d8a6c')]

    def tuft(at, r, count):
        """Jointed twigs that go out a little and then hang: one thin blade each."""
        for j in range(count):
            a, up = j * 2.399, 1 - 1.6 * (j + 0.5) / count
            flat = math.sqrt(max(0, 1 - up * up))
            d = Vector((flat * math.cos(a), flat * math.sin(a), up * 0.6))
            p = at + d * r * rnd.uniform(0.35, 1.0)
            end = p + d * rnd.uniform(0.05, 0.2) - UP * rnd.uniform(0.2, 0.45)
            side = d.cross(UP).normalized() * 0.022
            m.add([tuple(p - side), tuple(p + side), tuple(end)], [(0, 1, 2)], twig[(j + int(at.z * 7)) % 3], smooth=False, hint=tuple(d + UP * 0.4))

    # the knot they all come out of
    _bough(m, [(0, 0, -0.15), (0.02, 0, 0.15), (0, 0.02, 0.4)], 0.34, 0.2, dark, n=8, parts=3)
    for k in range(5):  # roots on top of the sand
        a = k * 1.257 + rnd.uniform(-0.4, 0.4)
        d = Vector((math.cos(a), math.sin(a), 0))
        m.tube([(d * 0.12 + UP * 0.25, 0.11), (d * 0.45 + UP * 0.05, 0.07), (d * rnd.uniform(0.75, 1.05) - UP * 0.1, 0.025)], dark, n=4, smooth=True, side_ref=(0, 0, 1))
    for k in range(5):
        a = k * 2.399 + 0.7
        d, s = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0))
        far, high = rnd.uniform(0.8, 1.5), rnd.uniform(2.3, 3.4) - 0.2 * k
        bend = rnd.choice((-1, 1)) * rnd.uniform(0.25, 0.45)
        run = [d * 0.05 + UP * 0.25, d * far * 0.45 + s * bend + UP * high * 0.3, d * far * 0.55 - s * bend * 0.7 + UP * high * 0.6,
               d * far * 0.9 + s * bend * 0.3 + UP * high * 0.82, d * far + UP * high]
        _bough(m, run, 0.16 - 0.012 * k, 0.03, bark if k % 2 else dark, n=6, parts=9)
        tuft(run[-1], 0.55, 46)
        for j in range(3):  # side sticks, crooked, each with its own tuft
            at, _ = _curve(run, 0.4 + 0.19 * j)
            way = (d * rnd.uniform(-0.3, 0.7) + s * rnd.uniform(-0.9, 0.9)).normalized()
            end = at + way * rnd.uniform(0.45, 0.8) + UP * rnd.uniform(0.2, 0.6)
            _bough(m, [at, at.lerp(end, 0.5) + s * rnd.uniform(-0.15, 0.15), end], 0.05, 0.015, bark, n=4, parts=3)
            tuft(end, 0.42, 30)


def desert_poplar(m, rnd):
    bark = Rind('#8a735a', moss=None)  # furrowed, and dry: no green on it
    bough = P.flat('#8a735a', scale=4, depth=0.35)
    leaf = [P.flat(c, scale=2.5, depth=0.2) for c in ('#b9a83e', '#cdb446', '#9c9c40', '#7f8d3c')]
    spine = [(0, 0, -0.15), (0.12, 0, 1.4), (-0.08, 0.08, 2.9), (0.15, 0, 4.6), (0.05, -0.05, 6.4), (0.2, 0, 8.2)]
    bark.tube(m, [(_curve(spine, k / 9)[0], (0.52, 0.38, 0.33, 0.3, 0.26, 0.22, 0.18, 0.14, 0.1, 0.05)[k]) for k in range(10)], n=9, cap_end=True, side_ref=(0, 1, 0), furrows=False)
    for k in range(5):
        a = k * 1.257 + rnd.uniform(-0.3, 0.3)
        d = Vector((math.cos(a), math.sin(a), 0))
        bark.tube(m, [(d * 0.18 + UP * 0.42, 0.18), (d * 0.55 + UP * 0.06, 0.12), (d * rnd.uniform(0.85, 1.15) - UP * 0.12, 0.04)], n=4, side_ref=(0, 0, 1), furrows=False)
    clumps = []
    for k in range(11):
        a, t = k * 2.399 + 0.3, 0.30 + 0.055 * k
        low, _ = _curve(spine, t)
        d = Vector((math.cos(a), math.sin(a), 0))
        far, rise = (2.6 - 0.14 * k) * rnd.uniform(0.85, 1.15), rnd.uniform(1.0, 1.9)
        end = low + d * far + UP * rise
        _bough(m, [low, low + d * far * 0.5 + UP * rise * 0.3, end], 0.15 - 0.008 * k, 0.035, bough, parts=4)
        clumps.append((end + UP * 0.2, rnd.uniform(0.95, 1.2) - 0.02 * k))
    clumps.append((_curve(spine, 1.0)[0] + UP * 0.5, 1.15))
    clumps.append((_curve(spine, 0.8)[0] + UP * 0.6, 1.2))
    for k, (c, r) in enumerate(clumps):  # a small heart so it is not all holes, and leaves round it
        P.ball(m, tuple(c - UP * 0.1), r * 0.42, leaf[k % 2], n=7, rings=4, squash=(1.15, 1.15, 0.6))
        _leaves(m, rnd, c, r * 0.6, 40, 0.36, (leaf[0], leaf[1], leaf[2]))
        _leaves(m, rnd, c, r, 100, 0.38, (leaf[k % 2], leaf[(k + 1) % 2], leaf[0], leaf[2]))


def sapling_green(m, rnd):
    bark = P.flat('#7a6648', scale=5, depth=0.3)
    leaf = [P.flat(c, scale=4, depth=0.15) for c in ('#5f8f3c', '#76a447', '#8db655')]
    spine = [(0, 0, -0.1), (0.04, 0, 0.6), (-0.04, 0.02, 1.3), (0.05, -0.02, 1.9), (0.02, 0, 2.35)]
    _bough(m, spine, 0.055, 0.012, bark, n=6, parts=8)
    for k in range(7):
        a, t = k * 2.399, 0.34 + 0.085 * k
        low, _ = _curve(spine, t)
        d = Vector((math.cos(a), math.sin(a), 0))
        far = (0.62 - 0.05 * k) * rnd.uniform(0.85, 1.2)
        end = low + d * far + UP * rnd.uniform(0.3, 0.5)
        _bough(m, [low, low + d * far * 0.6 + UP * 0.12, end], 0.02, 0.006, bark, n=3, parts=3)
        _leaves(m, rnd, end, 0.22, 22, 0.17, leaf, squash=0.8)
        _leaves(m, rnd, low.lerp(end, 0.6), 0.14, 8, 0.15, leaf)
    _leaves(m, rnd, _curve(spine, 1.0)[0], 0.22, 26, 0.17, leaf, squash=0.9)


TREES = {'saxaul': (saxaul, 1024), 'desertPoplar': (desert_poplar, 1024), 'saplingGreen': (sapling_green, 512)}

if __name__ == '__main__':
    trees.TREES = TREES  # its main() builds, bakes, writes and previews whatever this names
    trees.main(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
