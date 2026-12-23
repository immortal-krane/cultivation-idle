"""Inside a round tent on the battlefield (fallen.camp_tent), the picker's red one; the plain one is in_campTentPlain.py.

One round room: a bedroll or two, a chest, a kettle, what was found. The cloth over the way in hung to 1.2 m from the ground,
so in the open model that one strip is lifted and laid over the door's frame. Nothing else of the outside changes.
"""
import math

import insides
from furniture import chest, lamp, mat, stores, table, tea_things
from in_campPavilion import Z, ground, hall, lid, lining, ring, spread
from insides import House
from sectpieces import sword_rack

WALL, PEAK, N = 1.75, 3.5, 10  # the closed tent's own numbers (fallen.py)
T = math.tan(math.pi / N)


def tent(name, r, roof, strip, furnish):
    """r: the closed tent's wall; strip: the colour of its roof, for the lifted cloth; roof: the same from within."""
    q, front = r - 0.12, r * math.cos(math.pi / N)
    h = House(name, 'fallen', frame='timber5f4835', wall=0.36)

    def lift(m, cols):
        import market
        import parts as P
        for f in list(m.bm.faces):  # the strip of roof over the door, its hem and its edge
            v = [c.co for c in f.verts]
            if all(c.y < -r * 0.46 * 0.94 and c.z > 1.1 and abs(c.x) < -c.y * T + 0.05 for c in v) and max(c.y for c in v) - min(c.y for c in v) < 2.0:
                m.bm.faces.remove(f)
        cloth, inn, out = market.cloth(strip), r * 0.46, front + 0.62
        a, b, za, zb = inn * math.sin(math.pi / N), 0.95, WALL + (PEAK - WALL) * 0.42, 2.24
        for side in (1, -1):
            v = [(-a, -inn * math.cos(math.pi / N), za), (a, -inn * math.cos(math.pi / N), za), (b, -out, zb), (-b, -out, zb)]
            m.add([(x, y, z + 0.006 * side) for x, y, z in v], [(0, 1, 2, 3)], cloth, smooth=False, hint=(0, 0, side))
        old = P.timber('#5f4835')  # the great tent's own wood: it is on this set's sheet already
        m.box((-0.72, -front - 0.1, 2.0), (0.72, -front - 0.04, 2.14), old['X'])
        for s in (-1, 1):
            m.box((s * 0.66 - 0.03, -front - 0.1, 0), (s * 0.66 + 0.03, -front - 0.04, 2.0), old['Z'], skip=('bottom',))
        wall = market.cloth('#d8c7a3')
        for s in (-1, 1):  # the wall goes on to the door's posts
            x0, x1 = sorted((s * 0.6, s * (r * math.sin(math.pi / N) + 0.02)))
            m.box((x0, -front, 0), (x1, -front + 0.04, WALL), wall)
        return ring((0, 0), q, WALL) + lid((0, 0), q, 2.45, 3.2)

    h.mend = lift
    h.wing('house')
    h.way_in(0.0, -front, 0.0, 1.2, 2.0, leaf='none')
    h.voids.append(((-0.85, -front + 0.3, -0.1), (0.85, -front + 0.4, WALL + 0.02)))  # the dark sheet that was the way in
    hall(h, (0, 0), q, 2.0, 2.5)

    def cloths(rm):
        lining(rm, (0, 0), N, [(q, 0), (q, 1.76), (r * 0.46 - 0.06, 2.42), (0.12, 3.3)], 'kitClothd8cdb2', roof, skip=((0, 1),))
        insides.carve(rm.m, [((-0.6, -q - 0.1, -0.1), (0.6, -q * 0.9, 2.0))])
        ground(rm, (0, 0), N, q)
    h._draw(cloths)
    h.furnish = [furnish]
    return h


def picker(h, r):
    way = [(0.0, -2.9), (0.0, -1.2)]
    spread(r, -1.35, 0.3, 0, 'kitCloth8f4a3c', way=[*way, (-0.5, 0.0)])
    chest(r, r.at(-0.35, 1.8, Z, 0), w=0.8)
    sword_rack(r, r.at(0.8, 1.65, Z, -25), w=1.1, n=3)
    M = r.at(1.45, 0.35, Z)
    table(r, M, w=0.6, d=0.6, h=0.42, seats=0)
    tea_things(r, M, h=0.42, cups=2)
    stores(r, r.at(1.5, -0.75, Z, -60), w=0.9)
    r.spot('meditate', r.at(0.6, 0.35, Z, 90), 0, 0, 0, way=way, look='petitioner')
    lamp(r, 0.0, 0.2, 2.95, drop=1.6, reach=4.5)


HOUSE = tent('campTentRed', 2.5, 'kitCloth8f4a3c', '#a8473a', picker)
