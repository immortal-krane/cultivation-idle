"""The sinkhole on the Moon Water's west shore (docs/map-sheets/blackwind-marsh.md, number 12): a
dark hollow ringed with rocks, where a way down to the World Below will one day open. It cannot be
dug below the ground (the model's lowest point is its foot), so the hollow is a black throat inside
a rocky lip that falls inward. About 18 m across.
"""
import math

import kit
import parts as P
from rocks import boulder, mats

LIP = 7.6   # where the lip's top runs round
THROAT = 4.2  # where it drops out of sight


def build():
    m = kit.Model('sinkhole')
    stone, dark = mats()
    black = P.flat('#141210', scale=2, depth=0.05)
    earth = P.flat('#4a4234', scale=3, depth=0.2)
    # The lip: a ring of earth from the ground up to the rim, then down into the throat.
    m.lathe([(LIP + 1.6, 0.0), (LIP, 0.75), (LIP - 1.2, 0.55), (THROAT + 0.6, 0.12), (THROAT, 0.04)], earth, n=24, loop=False)
    # The throat: black, just above the ground so nothing dips below the foot.
    m.lathe([(THROAT, 0.04), (0.0, 0.03)], black, n=24)
    # Rocks round the rim, bigger on the far (north) side, a gap to the south where the drain gate's
    # plank walk would come in.
    for k in range(14):
        a = 2 * math.pi * k / 14 + 0.2
        if abs(math.sin(a) + 1) < 0.25:
            continue
        r = 0.9 + 0.7 * (0.5 + 0.5 * math.sin(a)) + 0.3 * ((k * 7) % 3) / 2
        boulder(m, stone if k % 3 else dark, math.cos(a) * (LIP + 0.4), math.sin(a) * (LIP + 0.4), r, r * 1.3, rz=k * 1.7, squash=0.8, z=0.3)
    # A few fallen in, on the inward slope.
    for (a, d, r) in ((0.9, 5.6, 0.7), (2.6, 5.2, 0.55), (4.3, 5.8, 0.6)):
        boulder(m, dark, math.cos(a) * d, math.sin(a) * d, r, r, rz=a, z=0.18)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
