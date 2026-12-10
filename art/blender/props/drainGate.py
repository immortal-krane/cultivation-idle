"""The sealed drain gate at the end of Blackwind's plank walk (docs/map-sheets/BUILT-REGIONS-FIXES.md,
Blackwind 4): the way down to the Ghost Gate Hollow, closed until the Below can be walked.

An old stone headwall set into a low mound of marsh earth, its arched mouth barred by an iron
grille, a rusted chain and padlock across the bars and yellow paper seals pasted over them, a carved
tablet with a red seal above, wing walls splayed into the bank, moss on the coping. The front faces -Y.
"""
import math

from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('drainGate')
    stone = P.stone(0.62, 0.3, hexcol='#6c695e')
    worn = P.flat('#7d7a6c', scale=3, depth=0.15)
    dark = P.flat('#121110', scale=6, depth=0.05)
    iron = P.flat('#2e2c29', scale=6, depth=0.12)
    rust = P.flat('#5e3c26', scale=5, depth=0.15)
    paper = P.flat('#c8a64c', scale=8, depth=0.04)
    seal = P.flat('#8c2118', scale=8, depth=0.04)
    earth = P.flat('#4b4a36', scale=2, depth=0.3)
    moss = P.flat('#4e5a33', scale=3, depth=0.25)

    # The mound of marsh earth the gate is set into.
    m.taper((0, 1.05), 0, 2.7, (7.4, 2.4), (5.2, 1.1), earth, skip=('bottom',))
    # The headwall: two piers either side of the mouth, the stone over it, a coping along the top.
    half, top, spring = 1.2, 3.3, 1.7
    m.box((-3.0, -0.55, 0), (-half, 0.5, top), stone, skip=('bottom',))
    m.box((half, -0.55, 0), (3.0, 0.5, top), stone, skip=('bottom',))
    m.box((-half, -0.55, spring + half), (half, 0.5, top), stone)
    # The arch: the corners above a half-circle filled in, in courses.
    n = 7
    for i in range(n):
        a0 = (math.pi / 2) * i / n
        a1 = (math.pi / 2) * (i + 1) / n
        x = half * math.cos(a1)
        z0 = spring + half * math.sin(a0)
        z1 = spring + half * math.sin(a1)
        for s in (-1, 1):
            lo, hi = sorted((s * x, s * half))
            m.box((lo, -0.55, z0), (hi, 0.5, spring + half + 0.01), stone)
    # The dark of the culvert behind the bars.
    m.box((-half, -0.2, 0), (half, 0.45, spring + half), dark, skip=('bottom', 'front'))
    m.box((-3.25, -0.7, top), (3.25, 0.65, top + 0.26), worn)
    # A sill and one step down to it.
    m.box((-1.6, -1.15, 0), (1.6, -0.55, 0.24), worn, skip=('bottom',))
    # The grille: upright bars, three cross bars, set in the arch.
    for k in range(7):
        x = -1.02 + k * 0.34
        reach = spring + math.sqrt(max(0.0, half * half - x * x)) - 0.04
        m.box((x - 0.04, -0.42, 0.24), (x + 0.04, -0.34, reach), iron)
    for z in (0.7, 1.5, 2.25):
        w = half if z < spring else math.sqrt(max(0.0, half * half - (z - spring) ** 2))
        m.box((-w, -0.45, z - 0.05), (w, -0.37, z + 0.05), iron)
    # A rusted chain across the bars, and its padlock.
    for k in range(12):
        x = -1.1 + k * 0.2
        if k % 2:
            m.box((x - 0.09, -0.53, 1.16), (x + 0.09, -0.47, 1.24), rust)
        else:
            m.box((x - 0.09, -0.52, 1.12), (x + 0.09, -0.48, 1.28), rust)
    m.box((-0.15, -0.62, 0.86), (0.15, -0.48, 1.14), iron)
    m.box((-0.1, -0.58, 1.14), (-0.06, -0.52, 1.24), iron)
    m.box((0.06, -0.58, 1.14), (0.1, -0.52, 1.24), iron)
    # Paper seals pasted across the bars, a red stamp on each.
    for x, z in ((-0.68, 1.55), (0.0, 1.75), (0.68, 1.55)):
        m.box((x - 0.08, -0.5, z - 0.45), (x + 0.08, -0.47, z + 0.25), paper)
        m.box((x - 0.05, -0.52, z - 0.05), (x + 0.05, -0.5, z + 0.05), seal)
    # The tablet over the mouth, its carving worn away, a red seal on it.
    m.box((-0.75, -0.62, 2.98), (0.75, -0.53, 3.24), worn)
    m.box((-0.14, -0.65, 3.04), (0.14, -0.6, 3.18), seal)
    # Wing walls, splayed out into the bank, falling away to the ground.
    for s in (-1, 1):
        turn = Matrix.Translation((s * 2.9, -0.45, 0)) @ Matrix.Rotation(s * math.radians(28), 4, 'Z')
        m.taper((0, -0.8), 0, 1.9, (0.5, 1.6), (0.42, 1.6), stone, M=turn, skip=('bottom',))
        m.box((-0.3, -1.65, 1.9), (0.3, 0.05, 2.06), worn, M=turn)
    # Moss along the coping and in the joints at the foot.
    for x, w in ((-2.6, 0.7), (-0.9, 0.5), (1.4, 0.9), (2.7, 0.4)):
        m.box((x - w / 2, -0.55, top + 0.26), (x + w / 2, 0.45, top + 0.33), moss)
    for x in (-2.2, 2.4):
        m.box((x - 0.4, -0.6, 0), (x + 0.4, -0.5, 0.35), moss)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
