"""Inside a gate on the crater's rim (ember.cinder_gate): a winding stair in the left tower, and the red gallery over the road.

The door is at the back (+y), away from the fire at the tower's foot. The right tower stays shut: at one of these gates a town house
stands in it. The way under the gallery (x -3.8 to 3.8) is not touched.
"""
import parts as P
from furniture import lamp, mat, stool
from insides import House, storey_windows
from sectpieces import bench, sword_rack

AT, HX, HY = -6.0, 1.7, 2.05          # the tower's middle; the half widths of its stairwell
Z, F1, TOP = 0.06, 6.72, 8.82         # the road's level, the gallery, the tower's ceiling
W = 1.12                              # how wide a flight is
GX, GY, GTOP = 3.64, 1.09, 8.75       # the gallery inside

h = HOUSE = House('cinderGate', 'ember')
h.windows += storey_windows((3.9, 1.35), 3, 1, 6.7, 2.4)

h.wing('hall')
h.way_in(AT + 0.55, 2.62, Z, 1.2, 2.3, face=180, leaf='single', wall=2.62 - HY)
h.space(AT - HX, AT + HX, -HY, HY, Z, TOP, wall='stone8a6a58_0.5_0.2_0', floor='stone', gaps=[('R', 0.0, F1, 1.2, 2.0)])
x0, x1, y0, y1 = AT - HX, AT + HX, -HY, HY
flights = [('y', (x0, x0 + W), y1 - W, y0 + W), ('x', (y0, y0 + W), x0 + W, x1 - W), ('y', (x1 - W, x1), y0 + W, y1 - W), ('x', (y1 - W, y1), x1 - W, x0 + W)]
flights += flights[:2]
steep, z = (F1 - Z) / sum(abs(b - a) for _, _, a, b in flights), Z
corners = [(x0, x0 + W, y0, y0 + W), (x1 - W, x1, y0, y0 + W), (x1 - W, x1, y1 - W, y1), (x0, x0 + W, y1 - W, y1)]
for k, (axis, lane, a, b) in enumerate(flights):
    up = z + abs(b - a) * steep
    h.stairs(axis, lane, a, b, z, up, rails=((1, 1, -1, -1)[k % 4],))
    h.landing(*corners[k % 4], up)
    z = up
h.landing(x1 - W, x1, y0 + W, 0.75, F1, rails='LB')  # along the wall to the gallery's door
h.space(-GX, GX, -GY, GY, F1, GTOP, dark=True, gaps=[('L', 0.0, F1, 1.2, 2.0)])
h.voids.append(((x1 - 0.01, -0.6, F1 - 0.025), (-GX + 0.01, 0.6, F1 + 2.0)))  # through both walls
h.wings[-1]['spaces'].append(((x1 - 0.05, -0.6, F1), (-GX + 0.05, 0.6, F1 + 2.0)))


def threshold(r):
    lo, hi = x1, -GX
    r.m.box((lo, -0.6, F1 - 0.03), (hi, 0.6, F1), r.brown['X'])
    for s in (-1, 1):
        r.m.box((lo - 0.05, min(s * 0.6, s * 0.7), F1), (hi + 0.05, max(s * 0.6, s * 0.7), F1 + 2.1), r.dark['Z'])
    r.m.box((lo - 0.05, -0.7, F1 + 2.0), (hi + 0.05, 0.7, F1 + 2.1), r.dark['Y'])


h._draw(threshold)


def watch(h, r):
    road = [(AT + 0.55, 3.6), (AT + 0.55, 1.4)]
    r.spot('stand', r.at(AT + 0.9, -0.2, Z, 180), 0, 0, 0, way=road, look='guard')
    lamp(r, AT, 0.0, TOP, drop=1.0, reach=6.0)
    r.light(AT, 0.0, 3.2, 5.0)
    P.lantern(r.m, (AT, 0.0, 2.9), r=0.18, paper='#ffa040')
    P.pole(r.m, (AT, 0.0, 3.1), (AT, 0.0, TOP - 1.2), 0.012, r.dark['Z'], n=4)

    z, up = F1, [(-3.2, 0.0)]  # from the gallery's door
    bench(r, r.at(-1.6, GY - 0.24, z), 2.0)
    r.spot('sit', r.at(-0.8, GY - 0.24, z, 0), 0, -0.05, 0, way=[*up, (-0.8, 0.1)], look='')
    sword_rack(r, r.at(0.9, GY - 0.26, z), w=1.4)
    for k in range(4):  # fire powder: thrown on the coals it burns blue, and the next gate sees it
        P.jar(r.m, (2.2 + 0.4 * k, GY - 0.26, z), 0.62)
    r.cols.append([2.0, GY - 0.5, z, GX, GY, z + 0.6])
    stool(r, r.at(3.1, -0.55, z), r.brown)
    lamp(r, -1.6, GY - 0.2, GTOP, drop=0.2, reach=4.5)
    lamp(r, 2.7, GY - 0.2, GTOP, drop=0.2, reach=4.5)


h.furnish = [watch]
