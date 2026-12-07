"""The model dragon boat on its display stand: a long narrow red hull scaled in gold, a carved dragon's
head raised at the bow (+X) and a curled tail at the stern, a drum amidships and rows of paddles."""
import math

from mathutils import Matrix

import kit
import fparts as F
import parts as P

W, D = 1.6, 0.5


def build():
    m = kit.Model('dragonBoat')
    stand, hull, gold = F.mat(F.LACQUER), F.mat('#a8322a', scale=6), F.mat(F.GOLD, scale=8)
    green, wood = F.mat('#3f7a5a', scale=8), F.mat(F.WOOD)
    # The stand: a long base board and two cradles.
    m.box((-0.5, -0.15, 0), (0.5, 0.15, 0.05), stand)
    for x in (-0.3, 0.3):
        m.box((x - 0.04, -0.03, 0.05), (x + 0.04, 0.03, 0.24), stand, skip=('bottom',))
        m.box((x - 0.05, -0.11, 0.22), (x + 0.05, 0.11, 0.26), stand)
    # The hull: a lathe of a boat section would be round; build it as stations along X.
    L, n = 1.3, 12
    verts, faces = [], []
    # Across each station: gunwale, bilge, keel, bilge, gunwale (open at the top: the deck covers it).
    for i in range(n + 1):
        t = i / n
        x = -L / 2 + t * L
        half = 0.11 * math.sin(math.pi * (0.08 + 0.84 * t)) ** 0.6
        keel = 0.27 - 0.03 * math.sin(math.pi * t)
        sheer = 0.35 + 0.03 * (2 * t - 1) ** 2
        for y, z in ((-half, sheer), (-half * 0.85, keel + 0.03), (0, keel), (half * 0.85, keel + 0.03), (half, sheer)):
            verts.append((x, y, z))
    sec = range(5)
    k = len(sec)
    for i in range(n):
        for j in range(k - 1):
            a, b = i * k + j, (i + 1) * k + j
            faces.append((a, a + 1, b + 1, b))
    m.add(verts, faces, hull, smooth=True, hint=lambda c: (0, c.y, -0.5))
    # A deck across the top and a gold rail.
    m.box((-L / 2 + 0.08, -0.09, 0.34), (L / 2 - 0.08, 0.09, 0.355), wood)
    for s in (-1, 1):
        m.box((-L / 2 + 0.05, s * 0.1 - 0.008, 0.34), (L / 2 - 0.05, s * 0.1 + 0.008, 0.37), gold)
    # The dragon's head at the bow: a curved neck, a long snout, horns, and a beard.
    neck = [((L / 2 - 0.05, 0, 0.36), 0.05), ((L / 2 + 0.02, 0, 0.47), 0.045), ((L / 2 + 0.02, 0, 0.58), 0.05)]
    m.tube(neck, gold, n=8)
    P.ball(m, (L / 2 + 0.06, 0, 0.62), 0.07, gold, n=8, rings=5, squash=(1.4, 0.8, 0.8))
    P.ball(m, (L / 2 + 0.13, 0, 0.6), 0.04, F.mat(F.RED), n=6, rings=4, squash=(1, 0.8, 0.5))
    for s in (-1, 1):
        m.tube([((L / 2 + 0.02, s * 0.03, 0.67), 0.012), ((L / 2 - 0.06, s * 0.06, 0.76), 0.006)], green, n=4, cap_end=True)
        P.ball(m, (L / 2 + 0.09, s * 0.045, 0.645), 0.012, F.mat(F.INK), n=5, rings=3)
    m.tube([((L / 2 + 0.06, 0, 0.56), 0.015), ((L / 2 + 0.02, 0, 0.48), 0.005)], green, n=4, cap_end=True)
    # The tail curling up at the stern.
    m.tube([((-L / 2 + 0.04, 0, 0.36), 0.04), ((-L / 2 - 0.02, 0, 0.46), 0.03), ((-L / 2 + 0.03, 0, 0.55), 0.02), ((-L / 2 + 0.08, 0, 0.52), 0.01)], gold, n=6, cap_end=True)
    # The drum on its frame and the paddles.
    m.lathe([(0, 0.355), (0.05, 0.355), (0.055, 0.42), (0, 0.42)], F.mat(F.RED), n=10, sharp_rings=True)
    for x in (-0.42, -0.25, -0.08, 0.1, 0.27, 0.44):
        for s in (-1, 1):
            m.strut((x, s * 0.08, 0.38), (x - 0.06, s * 0.2, 0.27), 0.012, 0.008, wood)
            m.box((x - 0.085, s * 0.2 - 0.004, 0.22), (x - 0.045, s * 0.2 + 0.004, 0.29), wood)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
