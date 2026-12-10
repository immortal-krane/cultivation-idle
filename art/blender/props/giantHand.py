"""The Giant's Hand on the Fallen Battlefield (docs/map-sheets/fallen-battlefield.md, "Changed after
your notes", 2): the fallen giant's gauntleted hand coming up out of the ground north of the Court of
Names, 30 m from the wrist to the fingertips. The wrist rises out of the earth, the palm lies on it,
the thumb reaches out to one side and four fingers lie forward, curled, their tips resting by the
Fallen God.

Weathered bronze plates over dark iron, as the Giant's Helm (giantHelm.py). The fingertips point to
-Y; the thumb is to +X. The wrist end sinks under the ground.
"""
import math

from mathutils import Matrix

import kit
import parts as P

BRONZE, BRONZE_DARK, IRON, RUST = '#5f6b4c', '#434c38', '#34363a', '#7a5638'


def mats():
    """The Giant's Helm's colours (giantHelm.py)."""
    return {
        'bronze': P.flat(BRONZE, name='helmBronze', scale=4, depth=0.14),
        'dark': P.flat(BRONZE_DARK, name='helmBronzeDark', scale=4, depth=0.14),
        'iron': P.flat(IRON, name='helmIron', scale=5, depth=0.1),
        'rust': P.flat(RUST, name='helmRust', scale=5, depth=0.12),
        'earth': P.flat('#6b5a44', name='battleEarth', scale=3, depth=0.2),
    }


def build():
    m = kit.Model('giantHand')
    M = mats()
    # The forearm, half buried, running back into a mound of the battlefield's earth. (Nothing goes
    # under the ground: the game stands a model's lowest point on it.)
    m.tube([((0, 18.0, 0), 4.4), ((0, 12.0, 0), 4.6), ((0, 4.0, 0), 4.8)], M["dark"], n=10, half=True)
    m.lathe([(0, 0), (7.4, 0), (6.6, 1.6), (4.6, 3.6), (2.0, 4.6), (0, 4.8)], M['earth'], n=12, M=Matrix.Translation((0, 19.0, 0)))
    # The cuff of the gauntlet round the wrist.
    m.tube([((0, 9.2, 0), 5.3), ((0, 7.2, 0), 5.4)], M["iron"], n=10, half=True)
    m.add([(5.4 * math.cos(math.pi * j / 10), 7.2, 5.4 * math.sin(math.pi * j / 10)) for j in range(11)] + [(0, 7.2, 0)],
          [tuple(range(11))[::-1] + (11,)], M['iron'], smooth=False, hint=(0, -1, 0))
    # The palm: broad and flat, lying on the ground.
    P.ball(m, (0, -1.0, 3.0), 6.6, M['bronze'], n=12, rings=6, squash=(1.05, 1.0, 0.45))
    # Plates over the back of the hand, overlapping towards the knuckles.
    for k, y in enumerate((3.0, 0.4, -2.2)):
        m.tube([((-5.6, y, 3.6 - k * 0.2), 0.7), ((0, y - 0.4, 5.0 - k * 0.3), 0.9), ((5.6, y, 3.6 - k * 0.2), 0.7)], M['rust'] if k == 1 else M['bronze'], n=6, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    # Four fingers, each in three plated joints, curling down so their tips rest on the ground.
    for k, x in enumerate((-4.5, -1.5, 1.5, 4.5)):
        long = 1.0 - abs(k - 1.6) * 0.08
        y0 = -6.2 + abs(k - 1.5) * 0.6
        pts = [(x * 1.0, y0, 3.0), (x * 1.05, y0 - 4.2 * long, 2.8), (x * 1.08, y0 - 8.0 * long, 2.0), (x * 1.1, y0 - 11.0 * long, 1.0)]
        rs = [1.45, 1.35, 1.2, 0.95]
        m.tube([(p, r) for p, r in zip(pts, rs)], M['bronze'], n=8, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
        for p, r in zip(pts[:3], rs[:3]):
            P.ball(m, p, r * 1.12, M['iron'], n=8, rings=4)
    # The thumb, out to one side and forward.
    m.tube([((5.4, 1.0, 2.4), 1.9), ((9.0, -1.5, 2.2), 1.6), ((11.6, -4.6, 1.4), 1.4), ((12.6, -7.0, 1.25), 1.2)], M['bronze'], n=8, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    for p in ((9.0, -1.5, 2.2), (11.6, -4.6, 1.4)):
        P.ball(m, p, 1.75, M['iron'], n=8, rings=4)
    # Rivets round the cuff.
    for i in range(13):
        t = math.pi * i / 12
        if math.sin(t) > 0.1:
            P.ball(m, (5.5 * math.cos(t), 8.2, 5.5 * math.sin(t)), 0.4, M['rust'], n=6, rings=3)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
