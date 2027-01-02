"""The third part of lastpieces.py: what the lands' plans of 1 January name besides. Same set, same sheet. The front looks to -y; zero is the ground.

  courtThrone, courtBasins, courtShelves, courtPlayers, courtDoors, courtPictures   what is left in the six halls of the Strangler Court
  drainMouth, settlingBasins, featherWhite, sackPosts, stallBooks                   Willowmere and Azure
  dustRings, larderMouth                                                            Red Dust and the Soul Valley
"""
import math

from mathutils import Vector

import kit
import landmarks as L
import parts as P
from smallstories import T, both, disc, paint, quad, tube, turn
from wayside import lump

ROOT = lambda k=0: P.flat(('#5f5140', '#85745a')[k], name='lpRoot' + ('5f5140', '85745a')[k], bands=True)
MOSS = lambda: paint('#5d6b3c')
DARK = lambda: paint('#171411')
OLD = lambda: P.flat('#a0967f', name='kitOldWall')


def mossy(m, rnd, spots):
    """Thin cushions of moss."""
    for x, y, z, r in spots:
        m.lathe([(r, 0), (r * 0.7, 0.025), (0, 0.035)], MOSS(), n=7, M=T(x, y, z - 0.005) @ turn(rnd.uniform(0, 90)), smooth=False)


def fig(m, pts, r, k=0):
    """A root, thick where it begins."""
    m.tube([(Vector(p), r * (1 - 0.6 * j / (len(pts) - 1))) for j, p in enumerate(pts)], ROOT(k), n=6, cap_start=True, cap_end=True)


def worn(m, rnd, x0, x1, y0, y1, z0, z1, stuff, step=0.9):
    """A long block of several stones, none quite at the height of the next."""
    n = max(1, round((x1 - x0) / step))
    for k in range(n):
        a, b = x0 + (x1 - x0) * k / n, x0 + (x1 - x0) * (k + 1) / n
        m.box((a + 0.006, y0 + rnd.uniform(0, 0.025), z0), (b - 0.006, y1, z1 - rnd.uniform(0, 0.022)), stuff, skip=('bottom',))


def broken_wall(m, rnd, x0, x1, y0, y1, tall, stuff, low=0.6, n=9):
    """Wall with a broken head: courses of different length."""
    for k in range(n):
        a, b = x0 + (x1 - x0) * k / n, x0 + (x1 - x0) * (k + 1) / n
        h = tall - low * abs(math.sin(1.9 * k + 0.6)) * rnd.uniform(0.5, 1)
        m.box((a, y0, -0.1), (b, y1, h), stuff, skip=('bottom',))
        if rnd.random() < 0.5:
            m.box((a + 0.05, y0 + 0.05, h), (b - 0.1, y1 - 0.06, h + 0.12), stuff, skip=('bottom',))


def throne(m, rnd):
    S = L.Stones()
    worn(m, rnd, -1.95, 1.95, -1.45, 1.45, -0.1, 0.2, S.base)
    worn(m, rnd, -1.5, 1.5, -0.95, 1.4, 0.2, 0.4, S.base)
    z = 0.4
    m.box((-0.62, -0.25, z), (0.62, 0.62, z + 0.46), S.dressed, skip=('bottom',))
    for s in (-1, 1):
        m.box((s * 0.53 - 0.12, -0.3, z + 0.46), (s * 0.53 + 0.12, 0.5, z + 0.74), S.dressed)
    m.box((-0.65, 0.45, z + 0.46), (0.65, 0.72, z + 1.5), S.dressed)
    m.box((-0.45, 0.47, z + 1.5), (0.5, 0.7, z + 1.66), S.face)
    m.box((-0.38, -0.28, z + 0.46), (0.38, 0.44, z + 0.475), S.dark)
    for s in (-1, 1):  # like fingers round a cup: over the back, outside the arms, and along the steps
        for k, (u, v) in enumerate(((0.3, 0.84), (0.72, 0.8), (0.82, 0.35), (0.84, -0.1))):
            top = z + 1.78 - 0.3 * k
            fig(m, [(s * 0.1 * (k + 1), 1.15, z + 2.05), (s * u * 0.8, 0.95 - 0.05 * k, top + 0.1), (s * u, v, top - 0.3), (s * (u + 0.03), v - 0.1, z + 0.5), (s * (u + 0.1), v - 0.22, z + 0.06), (s * (u + 0.45), v - 0.5, z - 0.0), (s * (u + 0.75), v - 0.8, 0.22)], 0.085 - 0.01 * k, k % 2)
    fig(m, [(0, 1.3, 0), (0.05, 1.25, 1.2), (0, 1.15, z + 2.1)], 0.2)
    mossy(m, rnd, ((-1.6, -1.2, 0.2, 0.22), (1.2, -0.7, 0.4, 0.2), (-1.1, 1.1, 0.4, 0.26), (1.7, 0.6, 0.2, 0.18)))


def basin(m, rnd, x, half, h, S):
    """A square stone basin, a little rain in it."""
    m.box((x - half * 0.62, -half * 0.62, -0.1), (x + half * 0.62, half * 0.62, h - 0.28), S.base, skip=('bottom', 'top')) if h > 0.5 else None
    lo = h - 0.3 if h > 0.5 else -0.05
    t = 0.11
    for a, b in (((-half, -half), (half, -half + t)), ((-half, half - t), (half, half)), ((-half, -half + t), (-half + t, half - t)), ((half - t, -half + t), (half, half - t))):
        m.box((x + a[0], a[1], lo), (x + b[0], b[1], h), S.dressed)
    if h > 0.5:
        quad(m, [(x - half, -half, lo), (x + half, -half, lo), (x + half, half, lo), (x - half, half, lo)], S.dressed, (0, 0, -1))
    i = half - t
    quad(m, [(x - i, -i, h - 0.16), (x + i, -i, h - 0.16), (x + i, i, h - 0.16), (x - i, i, h - 0.16)], paint('#4b5a50'), (0, 0, 1))


def basins(m, rnd):
    S = L.Stones()
    for k in range(4):
        basin(m, rnd, -2.65 + 1.3 * k, 0.5, 0.95 - 0.02 * (k % 2), S)
    basin(m, rnd, 2.6, 0.42, 0.42, S)
    m.box((2.15, -0.72, -0.1), (3.05, -0.46, 0.13), S.base, skip=('bottom',))
    cut, z = S.dark, 0.424  # the boat on its rim: a hull, a mast, a sail, as a child draws one
    at = lambda u, v: (2.6 + u, -0.365 + v, z)
    for p, q in (((-0.1, 0), (-0.06, -0.035)), ((-0.06, -0.035), (0.06, -0.035)), ((0.06, -0.035), (0.1, 0)), ((-0.1, 0), (0.1, 0)), ((0, 0), (0, 0.042)), ((0, 0.042), (0.05, 0.006))):
        m.strut(at(*p), at(*q), 0.009, 0.004, cut)
    for x in (-3.25, -2.0, 0.6):
        fig(m, [(x, 0.72, 0.03), (x + 0.3, 0.6, 0.06), (x + 0.45, 0.2, 0.03), (x + 0.7, -0.3, 0.02)], 0.06)
    mossy(m, rnd, ((-2.3, -0.42, 0.95, 0.06), (-1.3, 0.44, 0.93, 0.05), (1.1, -0.6, 0.0, 0.2), (-0.6, 0.55, 0.0, 0.22)))


def shelves(m, rnd):
    S, dust = L.Stones(), paint('#7a5a3c')
    broken_wall(m, rnd, -1.6, 1.6, 0.12, 0.4, 2.55, S.face, 0.5, 7)
    for x in (-1.5, -0.5, 0.5, 1.5):
        m.box((x - 0.07, -0.32, -0.1), (x + 0.07, 0.12, 2.0 - 0.28 * (x > 1)), S.dressed, skip=('bottom',))
    for k, z in enumerate((0.3, 0.78, 1.26, 1.74)):
        for j in range(3):
            if k == 3 and j == 2:
                continue
            a = -1.43 + j
            m.box((a, -0.3, z), (a + 0.86, 0.12, z + 0.06), S.dressed)
            for q in range(2):
                disc(m, rnd.uniform(0.1, 0.16), z + 0.064, dust, n=8, x=a + 0.22 + 0.42 * q, y=-0.1, wob=0.35, rnd=rnd)
    m.box((0.7, -0.38, 0), (1.3, -0.16, 0.06), S.dressed, M=T(0, 0, 0) @ turn(4))  # the shelf that fell
    fig(m, [(-1.3, 0.3, 2.5), (-1.25, 0.05, 2.2), (-1.5, -0.35, 1.5), (-1.45, -0.36, 0.7), (-1.55, -0.38, 0.0)], 0.07)
    mossy(m, rnd, ((-0.3, 0.26, 2.2, 0.1), (0.9, -0.2, 0.06, 0.1)))


def players(m, rnd):
    """Nine dents where nine sat: rings that go down into the step."""
    S, n = L.Stones(), 14
    worn(m, rnd, -2.7, 2.7, -0.9, 0.9, -0.1, 0.27, S.base)
    size = [0.24, 0.23, 0.22, 0.21, 0.13, 0.21, 0.22, 0.23, 0.24]
    gap = 5.4 / 9
    for k, r in enumerate(size):  # the top is laid in nine squares round the dents
        x, half = -2.7 + gap * (k + 0.5), gap / 2
        ring = [(math.cos(math.tau * (j + 0.5) / n), math.sin(math.tau * (j + 0.5) / n)) for j in range(n)]
        edge = [(x + c * min(half / max(abs(c), 1e-6), 0.9 / max(abs(s), 1e-6)), s * min(half / max(abs(c), 1e-6), 0.9 / max(abs(s), 1e-6)), 0.35) for c, s in ring]
        lip, low = [(x + r * c, r * s, 0.35) for c, s in ring], [(x + 0.6 * r * c, 0.6 * r * s, 0.3) for c, s in ring]
        for a, b, stuff in ((edge, lip, S.dressed), (lip, low, S.dark)):
            m.add(a + b, [(j, (j + 1) % n, n + (j + 1) % n, n + j) for j in range(n)], stuff, smooth=False, hint=(0, 0, 1))
        quad(m, low, S.dark, (0, 0, 1))
        for s in (-1, 1):
            for c in (-1, 1):  # the corners the ring leaves out
                near = sorted(edge, key=lambda p: (p[0] - x - c * half) ** 2 + (p[1] - s * 0.9) ** 2)[:2]
                quad(m, [near[0], (x + c * half, s * 0.9, 0.35), near[1]], S.dressed, (0, 0, 1))
    for lo, hi in (((-2.7, -0.9), (2.7, -0.88)), ((-2.7, 0.88), (2.7, 0.9)), ((-2.7, -0.88), (-2.68, 0.88)), ((2.68, -0.88), (2.7, 0.88))):
        m.box((*lo, 0.2), (*hi, 0.35), S.dressed, skip=('top',))
    fig(m, [(-2.9, 0.95, 0.0), (-2.6, 0.93, 0.2), (-2.2, 0.8, 0.38), (-1.8, 0.75, 0.36), (-1.3, 0.95, 0.1), (-1.0, 1.0, 0.0)], 0.06)
    mossy(m, rnd, ((2.45, 0.65, 0.35, 0.16), (0.9, -0.72, 0.35, 0.12), (-2.4, -0.7, 0.35, 0.13)))


def doors(m, rnd):
    S, fill = L.Stones(), OLD()
    pitch, x0 = 0.72, -2.52
    for k in range(8):  # piers
        x = x0 + pitch * k
        m.box((x - 0.12, -0.3, -0.1), (x + 0.12, 0.3, 1.9), S.face, skip=('bottom',))
    for k in range(7):
        a = x0 + pitch * k + 0.12
        b = a + pitch - 0.24
        m.box((a, -0.34, 1.68), (b, 0.3, 1.9), S.dressed)
        if k < 6:
            for j in range(5):
                m.box((a, -0.08 + rnd.uniform(0, 0.03), 0.336 * j - (0.1 if j == 0 else 0)), (b, 0.2, 0.336 * (j + 1) - 0.01), fill if (j + k) % 3 else S.base, skip=('bottom',))
        else:  # the seventh has a stone of one piece, and words in it nobody reads
            m.box((a + 0.01, -0.16, -0.1), (b - 0.01, 0.1, 1.67), S.dressed, skip=('bottom',))
            for j in range(5):
                u, z = a + 0.07, 1.36 - 0.12 * j
                while u < b - 0.09:
                    w = rnd.uniform(0.02, 0.05)
                    m.box((u, -0.164, z), (u + w, -0.158, z + 0.012), S.dark)
                    m.box((u + w * 0.4, -0.164, z - 0.03), (u + w * 0.4 + 0.01, -0.158, z + 0.04), S.dark)
                    u += w + 0.025
    for k in range(6):
        a = -2.64 + 0.88 * k
        h = 2.38 - 0.34 * abs(math.sin(2.3 * k + 1))
        m.box((a, -0.3, 1.9), (a + 0.88, 0.3, h), S.face)
    for x, far in ((-1.9, 0.5), (0.9, -0.4)):
        fig(m, [(x, 0.25, 2.3), (x, -0.32, 2.2), (x + far * 0.3, -0.38, 1.6), (x + far * 0.5, -0.36, 0.8), (x + far, -0.42, 0.0)], 0.07)
    mossy(m, rnd, ((-2.2, -0.38, 0, 0.14), (0.2, -0.4, 0, 0.16), (1.8, 0, 2.24, 0.14)))


def pictures(m, rnd):
    S, wash = L.Stones(), paint('#b3a88c', True)
    broken_wall(m, rnd, -2.2, 2.2, 0.45, 0.8, 2.2, S.face, 0.5, 8)
    quad(m, [(-2.05, 0.44, 0.35), (2.05, 0.44, 0.35), (2.0, 0.44, 1.5), (0.9, 0.44, 1.62), (-0.4, 0.44, 1.52), (-1.9, 0.44, 1.64)], wash, (0, -1, 0))
    robes = [paint(c) for c in ('#94604e', '#6f7d78', '#a5894f', '#7d6a72')]
    skin, line = paint('#a08a6e'), paint('#6d6250')
    for k in range(8):  # one behind the other, all going the same way; what the rain took is missing
        x, h = -1.8 + 0.5 * k, 0.82 - 0.05 * (k % 3)
        y = 0.434
        quad(m, [(x - 0.15, y, 0.48), (x + 0.15, y, 0.48), (x + 0.07, y, 0.48 + h * 0.75), (x - 0.07, y, 0.48 + h * 0.75)], robes[k % 4], (0, -1, 0))
        if k != 5:
            quad(m, [(x + 0.055 * math.cos(math.tau * j / 7), y, 0.5 + h * 0.86 + 0.065 * math.sin(math.tau * j / 7)) for j in range(7)], skin, (0, -1, 0))
            quad(m, [(x - 0.05, y - 0.002, 0.5 + h * 0.9), (x + 0.05, y - 0.002, 0.5 + h * 0.9), (x, y - 0.002, 0.5 + h * 1.08)], line, (0, -1, 0))
        quad(m, [(x + 0.05, y - 0.002, 0.48 + h * 0.62), (x + 0.24, y - 0.002, 0.48 + h * 0.5), (x + 0.24, y - 0.002, 0.48 + h * 0.45), (x + 0.05, y - 0.002, 0.48 + h * 0.52)], skin if k % 2 else robes[k % 4], (0, -1, 0))
    for z in (0.41, 1.44):
        m.box((-1.95, 0.428, z), (1.95, 0.44, z + 0.025), line) if z < 1 else None
    # the paving: three rows, the middle one worn hollow by those who walked along the pictures
    n = 6
    for k in range(n):
        a, b = -2.2 + 4.4 * k / n + 0.008, -2.2 + 4.4 * (k + 1) / n - 0.008
        ys = (-0.85, -0.55, -0.35, -0.15, 0.1, 0.45)
        zs = (0.1, 0.095, 0.045, 0.04, 0.09, 0.1)
        for (y0, z0), (y1, z1) in zip(zip(ys, zs), list(zip(ys, zs))[1:]):
            quad(m, [(a, y0, z0), (b, y0, z0), (b, y1, z1), (a, y1, z1)], S.dressed if 0.06 > min(z0, z1) else S.base, (0, 0, 1))
        quad(m, [(a, -0.85, -0.1), (b, -0.85, -0.1), (b, -0.85, 0.1), (a, -0.85, 0.1)], S.base, (0, -1, 0))
    for s in (-1, 1):
        quad(m, [(s * 2.192, -0.85, -0.1), (s * 2.192, 0.45, -0.1), (s * 2.192, 0.45, 0.1), (s * 2.192, 0.1, 0.09), (s * 2.192, -0.15, 0.04), (s * 2.192, -0.35, 0.045), (s * 2.192, -0.55, 0.095), (s * 2.192, -0.85, 0.1)], S.base, (s, 0, 0))
    fig(m, [(1.5, 0.7, 2.1), (1.55, 0.38, 1.9), (1.8, 0.36, 1.1), (1.95, 0.34, 0.4), (2.1, 0.1, 0.1), (2.15, -0.5, 0.08)], 0.075)
    mossy(m, rnd, ((-1.9, 0.3, 0.1, 0.16), (0.6, -0.74, 0.1, 0.1)))


# -- Willowmere and Azure ------------------------------------------------------------------------------------------------------------

def hump(m, half, top, grass, face, hole, lintel):
    """A low hump of earth, its front steep: an opening `hole` to each side of the middle and `lintel` high is left in the front."""
    hx, hy = half
    xs = [-hx, -hx * 0.9, -hx * 0.72, -hole, -hole * 0.4, hole * 0.4, hole, hx * 0.72, hx * 0.9, hx]
    n, crown = len(xs), lambda x, h: max(-0.06, top * h * (1 - 1.05 * abs(x / hx) ** 2.6))
    rows = [(-hy + 0.12, 0.88), (-hy * 0.35, 1.0), (hy * 0.35, 0.72), (hy, -1)]
    v = [(x * (0.8 if h < 0 else 1), y, crown(x, h) if h > 0 else -0.06) for y, h in rows for x in xs]
    m.add(v, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(3) for i in range(n - 1)], grass, smooth=False, hint=(0, 0, 1))
    for a, b in zip(xs, xs[1:]):
        low = lintel if abs(a + b) / 2 < hole else -0.06
        y = lambda z: -hy + 0.12 * min(1, max(0, z / top))
        za, zb = max(crown(a, 0.88), low), max(crown(b, 0.88), low)
        quad(m, [(a, y(low), low), (b, y(low), low), (b, -hy + 0.12, zb), (a, -hy + 0.12, za)], face, (0, -1, 0.1))
    for k in range(9):
        x = hx * (-0.72 + 0.18 * k)
        z = crown(x, 0.88)
        both(m, [(x - 0.03, -hy + 0.14, z - 0.03), (x + 0.03, -hy + 0.14, z - 0.03), (x + 0.045, -hy + 0.05, z + 0.13)], [(0, 1, 2)], paint('#8a9450'))


def drain(m, rnd):
    earth, grass, stone = paint('#6b5a42', True), paint('#6c7a44', True), [P.stone(0.5, 0.3, hexcol=h) for h in ('#8c887c', '#77736a')]
    hump(m, (1.2, 0.66), 1.28, grass, earth, 0.4, 0.98)
    y, z = -0.62, 0.52
    for k in range(11):  # the ring
        a = math.tau * (k + 0.5) / 11
        m.box((-0.15, -0.14, -0.1), (0.15, 0.2, 0.1), stone[k % 2], M=T(0.5 * math.cos(a), y + rnd.uniform(-0.02, 0.02), z + 0.5 * math.sin(a)) @ turn(-math.degrees(a) + 90, 'Y'))
    n = 11
    rim = lambda r, yy: [(r * math.cos(math.tau * j / n), yy, z + r * math.sin(math.tau * j / n)) for j in range(n)]
    a, b = rim(0.43, y - 0.02), rim(0.4, y + 0.55)
    m.add(a + b, [(j, (j + 1) % n, n + (j + 1) % n, n + j) for j in range(n)], paint('#3a342b'), smooth=False, hint=lambda q: Vector((-q.x, 0, z - q.z)))
    quad(m, b, DARK(), (0, -1, 0))
    m.box((-0.34, y - 0.2, -0.05), (0.36, y + 0.1, 0.07), stone[0], skip=('bottom',))
    quad(m, [(-0.12, y - 0.204, -0.0), (0.12, y - 0.204, 0.0), (0.1, y - 0.204, 0.065), (-0.1, y - 0.204, 0.065)], paint('#4c4a40'), (0, -1, 0))


def settling(m, rnd):
    wood, dark = P.timber('#7a6248'), P.timber('#5a4838')
    for k, (x, h, c) in enumerate(((-1.18, 0.62, '#6b4a2c'), (0, 0.44, '#93826a'), (1.18, 0.26, '#8b9ba6'))):
        hx, hy = 0.56, 0.54
        for lo, hi, g in (((-hx, -hy), (hx, -hy + 0.05), 'X'), ((-hx, hy - 0.05), (hx, hy), 'X'), ((-hx, -hy + 0.05), (-hx + 0.05, hy - 0.05), 'Y'), ((hx - 0.05, -hy + 0.05), (hx, hy - 0.05), 'Y')):
            m.box((x + lo[0], lo[1], h - 0.24), (x + hi[0], hi[1], h), wood[g])
        for s in (-1, 1):
            for q in (-1, 1):
                m.box((x + s * (hx + 0.0) - 0.04, q * (hy + 0.01) - 0.04, -0.1), (x + s * hx + 0.04, q * (hy + 0.01) + 0.04, h + 0.05), dark['Z'], skip=('bottom',))
        quad(m, [(x - hx, -hy, h - 0.24), (x + hx, -hy, h - 0.24), (x + hx, hy, h - 0.24), (x - hx, hy, h - 0.24)], dark['X'], (0, 0, -1))
        quad(m, [(x - hx + 0.05, -hy + 0.05, h - 0.06), (x + hx - 0.05, -hy + 0.05, h - 0.06), (x + hx - 0.05, hy - 0.05, h - 0.06), (x - hx + 0.05, hy - 0.05, h - 0.06)], paint(c), (0, 0, 1))
        if k < 2:  # the lip to the next, and what runs over it
            m.box((x + hx - 0.04, -0.12, h - 0.055), (x + hx + 0.17, 0.12, h - 0.03), dark['X'])
            quad(m, [(x + hx - 0.04, -0.08, h - 0.022), (x + hx + 0.17, -0.08, h - 0.022), (x + hx + 0.17, 0.08, h - 0.022), (x + hx - 0.04, 0.08, h - 0.022)], paint(c), (0, 0, 1))
            both(m, [(x + hx + 0.17, -0.07, h - 0.025), (x + hx + 0.17, 0.07, h - 0.025), (x + hx + 0.2, 0.06, h - 0.23), (x + hx + 0.2, -0.06, h - 0.23)], [(0, 1, 2, 3)], paint(c))
    leaf = [(0.0, -0.1), (0.045, -0.03), (0.035, 0.05), (0, 0.11), (-0.035, 0.05), (-0.045, -0.03)]
    quad(m, [(1.26 + x, 0.08 + y, 0.206) for x, y in leaf], paint('#a5762e'), (0, 0, 1))
    m.strut((1.26, -0.06, 0.209), (1.26, 0.18, 0.209), 0.005, 0.003, paint('#6b4a2c'))


def feather(m, rnd):
    white, grey = paint('#efece2'), paint('#cfccc2')
    at = lambda t, u: (0.05 * t * t + u * (1 - 0.3 * t), 0.02 * t, 0.25 * t)
    for s, stuff in ((-1, white), (1, grey)):
        w = (0.0, 0.018, 0.03, 0.033, 0.026, 0.0)
        ts = (0.22, 0.34, 0.5, 0.7, 0.88, 1.0)
        both(m, [at(t, 0) for t in ts] + [at(t, s * q) for t, q in zip(ts, w)][::-1][1:-1], [tuple(range(10))], stuff)
    m.tube([(Vector(at(t, 0)), 0.0032 * (1 - 0.7 * t)) for t in (0, 0.3, 0.6, 0.95)], grey, n=4)


def sack_posts(m, rnd):
    wood, rope, iron = P.timber('#7a5f45'), paint('#b59a6a'), paint('#4a4642')
    sack = P.flat('#b8a077', name='lpSack', scale=6, depth=0.2, bands=True)
    xs = [-5.35, -3.9, -1.9, -0.65, 1.3, 2.9, 5.35]
    for x in xs:
        m.box((x - 0.1, -0.1, -0.2), (x + 0.1, 0.1, 1.9), wood['Z'], skip=('bottom',))
        m.box((x - 0.13, -0.13, 1.9), (x + 0.13, 0.13, 1.96), wood['X'])
        for s in (-1, 1):
            m.strut((x, s * 0.5, -0.05), (x, s * 0.08, 0.75), 0.07, 0.07, wood['Z'])
    for k, (a, b) in enumerate(zip(xs, xs[1:])):
        c, swing = (a + b) / 2 + 0.1 * (k % 3 - 1), 0.12 * (1 if k % 2 else -1)
        low = 1.62 - 0.05 * (k % 2)
        tube(m, [(a + 0.1, 0, 1.78), ((a + c) / 2, 0, 1.69), (c, 0, low), ((b + c) / 2, 0, 1.69), (b - 0.1, 0, 1.78)], 0.018, rope)
        tube(m, [(c, 0, low), (c, swing * 0.5, 1.3)], 0.014, rope, 4)
        m.lathe([(0, 0), (0.15, 0.02), (0.2, 0.16), (0.18, 0.4), (0.08, 0.54), (0.05, 0.56), (0.09, 0.63), (0, 0.61)], sack, n=9, M=T(c, swing, 0.72) @ turn(6 * (k % 3 - 1), 'Y'), smooth=False)
        m.lathe([(0.065, 0.53), (0.08, 0.555), (0.065, 0.58)], rope, n=7, M=T(c, swing, 0.72) @ turn(6 * (k % 3 - 1), 'Y'))
    x = xs[-1]  # the crank
    m.lathe([(0, 0), (0.13, 0), (0.13, 0.03), (0.08, 0.04), (0.08, 0.16), (0.13, 0.17), (0.13, 0.2), (0, 0.2)], wood['Z'], n=10, M=T(x, -0.1, 1.15) @ turn(90, 'X'), smooth=False)
    m.strut((x, -0.33, 1.15), (x + 0.02, -0.33, 0.87), 0.035, 0.03, iron)
    m.strut((x, -0.28, 1.15), (x, -0.35, 1.15), 0.04, 0.04, iron)
    m.strut((x + 0.02, -0.32, 0.88), (x + 0.02, -0.5, 0.88), 0.04, 0.04, wood['Y'])


def book_stall(m, rnd):
    wood, dark = P.timber('#7a5a40'), P.timber('#553e2e')
    for x in (-1.35, 1.35):
        for y, h in ((-0.75, 2.05), (0.6, 2.35)):
            m.box((x - 0.05, y - 0.05, -0.1), (x + 0.05, y + 0.05, h), dark['Z'], skip=('bottom',))
    m.box((-1.45, -0.72, 0.74), (1.45, 0.3, 0.8), wood['X'])
    m.box((-1.4, -0.68, 0.18), (1.4, 0.26, 0.22), wood['X'])
    quad(m, [(-1.4, -0.7, 0.28), (1.4, -0.7, 0.28), (1.4, -0.7, 0.74), (-1.4, -0.7, 0.74)], paint('#5f6e7a'), (0, -1, 0))
    quad(m, [(-1.4, -0.69, 0.28), (1.4, -0.69, 0.28), (1.4, -0.69, 0.74), (-1.4, -0.69, 0.74)], paint('#4b5862'), (0, 1, 0))
    cloth, under = [paint('#c9bfa4'), paint('#7d8f95')], paint('#8f8770')
    for k in range(6):
        a, b = -1.5 + 0.5 * k, -1.0 + 0.5 * k
        for p, q in (((-1.0, 1.93), (-0.2, 2.15)), ((-0.2, 2.15), (0.8, 2.42))):
            quad(m, [(a, *p), (b, *p), (b, *q), (a, *q)], cloth[k % 2], (0, -1, 3))
            quad(m, [(a, p[0], p[1] - 0.012), (b, p[0], p[1] - 0.012), (b, q[0], q[1] - 0.012), (a, q[0], q[1] - 0.012)], under, (0, 1, -3))
        both(m, [(a, -1.0, 1.93), (b, -1.0, 1.93), (b - 0.06, -1.01, 1.76), (a + 0.06, -1.01, 1.76)], [(0, 1, 2, 3)], cloth[k % 2])
    covers, page = [paint(c) for c in ('#3f5266', '#7a3f35', '#4f5d45', '#6a5638')], paint('#e4dbc2')
    for row, (y, z) in enumerate(((-0.02, 0.8), (-0.3, 0.8))):  # two rows, standing
        x = -1.3
        while x < 0.35:
            w, h = rnd.uniform(0.035, 0.065), rnd.uniform(0.2, 0.26) - 0.03 * row
            m.box((x, y, z), (x + w, y + 0.17, z + h), covers[rnd.randrange(4)])
            m.box((x + 0.006, y + 0.005, z + h), (x + w - 0.006, y + 0.16, z + h + 0.003), page)
            x += w + 0.004
        for u in (-1.33, 0.4):
            m.box((u, y, z), (u + 0.03, y + 0.17, z + 0.18), dark['Z'])
    for k, (x, y) in enumerate(((-1.1, -0.55), (-0.6, -0.56), (-0.1, -0.54), (0.5, -0.5), (0.85, -0.55))):  # loose sheets, each pile under a stone
        for j in range(3):
            m.box((-0.13, -0.09, 0.8 + 0.006 * j), (0.13, 0.09, 0.806 + 0.006 * j), page if j % 2 else paint('#d9cca8'), M=T(x, y, 0) @ turn(8 * j - 6 + 5 * k))
        lump(m, rnd, (x + 0.02, y, 0.83), (0.045, 0.035, 0.03), paint('#77736a'), n=6, rings=2)
    m.lathe([(0, 0), (0.1, 0), (0.15, 0.14), (0.12, 0.3), (0.14, 0.34), (0.11, 0.34), (0.1, 0.28), (0, 0.24)], paint('#5d7a78', True), n=11, M=T(1.05, 0.02, 0.8), smooth=False)
    for k in range(7):
        a = 2.4 * k
        m.strut((1.05 + 0.03 * math.cos(a), 0.02 + 0.03 * math.sin(a), 1.02), (1.05 + 0.1 * math.cos(a), 0.02 + 0.1 * math.sin(a), 1.3 + 0.03 * (k % 3)), 0.032, 0.032, page)
    m.lathe([(0.17, 0.3), (0.18, 0.34), (0, 0.35)], wood['X'], n=10, M=T(0.2, 0.72, 0), smooth=False)
    for k in range(3):
        a = math.tau * k / 3
        m.strut((0.2 + 0.15 * math.cos(a), 0.72 + 0.15 * math.sin(a), 0), (0.2 + 0.1 * math.cos(a), 0.72 + 0.1 * math.sin(a), 0.31), 0.035, 0.035, dark['Z'])


# -- Red Dust and the Soul Valley ------------------------------------------------------------------------------------------------------------

def dust_rings(m, rnd):
    """Twelve rings worn into the clay. Nothing digs into the ground here: each ring is a low pair of lips with a darker trough between them."""
    clay, trough, crack = paint('#a8623f', True), paint('#8a4c30'), paint('#6f3c26')
    n, r, rings = 40, 7.75, []
    for k in range(12):
        rings.append(r)
        r -= 0.86 - 0.052 * k
    for k, r in enumerate(rings):
        w = 0.17 - 0.006 * k
        wob = [1 + 0.006 * math.sin(3 * math.tau * j / n + k) for j in range(n)]
        rows = [(w * 1.25, 0.004), (w * 0.62, 0.045), (w * 0.3, 0.014), (-w * 0.3, 0.014), (-w * 0.62, 0.045), (-w * 1.25, 0.004)]
        v = [((r * wob[j] + d) * math.cos(math.tau * j / n), (r * wob[j] + d) * math.sin(math.tau * j / n), z) for d, z in rows for j in range(n)]
        for a, stuff in ((0, clay), (1, trough), (2, trough), (3, trough), (4, clay)):
            m.add(v, [(a * n + j, a * n + (j + 1) % n, (a + 1) * n + (j + 1) % n, (a + 1) * n + j) for j in range(n)], stuff, smooth=False, hint=(0, 0, 1))
    for k in range(46):  # cracks between the rings; none within the middle
        a, r0 = 2.39996 * k, 1.9 + 5.9 * math.sqrt((k + 0.5) / 46)
        p = Vector((r0 * math.cos(a), r0 * math.sin(a), 0.016))
        b = a + rnd.uniform(0.3, 1.3)
        for j in range(3):
            q = p + Vector((math.cos(b), math.sin(b), 0)) * rnd.uniform(0.14, 0.26)
            if 1.3 < q.length < 7.9:
                s = Vector((-math.sin(b), math.cos(b), 0)) * 0.014
                quad(m, [p - s, q - s * 0.5, q + s * 0.5, p + s], crack, (0, 0, 1))
            p, b = q, b + rnd.uniform(-0.9, 0.9)


def larder(m, rnd):
    earth, grass, stone = paint('#5f4f38', True), paint('#62753f', True), P.stone(0.6, 0.3, hexcol='#8a867a')
    wood = P.timber('#6a5039')
    hump(m, (1.3, 1.35), 1.2, grass, earth, 0.56, 0.95)
    y = -1.32
    for s in (-1, 1):
        for j in range(4):
            m.box((s * 0.56 - 0.13, y - 0.06 + 0.02 * (j % 2), 0.24 * j - (0.1 if j == 0 else 0)), (s * 0.56 + 0.13 + 0.02 * (j % 2), y + 0.9, 0.24 * (j + 1) - 0.01), stone, skip=('bottom',))
    m.box((-0.74, y - 0.08, 0.95), (0.74, y + 0.3, 1.11), stone)
    # two steps that go down as the eye takes it: the ground stays whole, each tread is darker and a little lower behind its edge
    m.box((-0.44, y - 0.1, -0.05), (0.44, y + 0.16, 0.1), stone, skip=('bottom',))
    quad(m, [(-0.44, y + 0.16, 0.05), (0.44, y + 0.16, 0.05), (0.44, y + 0.42, 0.05), (-0.44, y + 0.42, 0.05)], paint('#5a564c'), (0, 0, 1))
    quad(m, [(-0.44, y + 0.42, 0.02), (0.44, y + 0.42, 0.02), (0.44, y + 0.88, 0.02), (-0.44, y + 0.88, 0.02)], DARK(), (0, 0, 1))
    quad(m, [(-0.44, y + 0.88, 0), (0.44, y + 0.88, 0), (0.44, y + 0.88, 1.0), (-0.44, y + 0.88, 1.0)], DARK(), (0, -1, 0))
    quad(m, [(-0.44, y + 0.3, 0.96), (0.44, y + 0.3, 0.96), (0.44, y + 0.88, 0.96), (-0.44, y + 0.88, 0.96)], DARK(), (0, 0, -1))
    m.box((0.12, y + 0.5, 0.5), (0.43, y + 0.86, 0.54), wood['X'])
    P.jar(m, (0.27, y + 0.66, 0.54), 0.26, body='#8a5a3c', lid='#c2a27a')


_X = [-5.35, -3.9, -1.9, -0.65, 1.3, 2.9, 5.35]
SMALL = [
    ('courtThrone', throne, 4.0, 3.0, [((-1.95, -1.45, 0), (1.95, 1.45, 0.2)), ((-1.5, -0.95, 0.2), (1.5, 1.4, 0.4)), ((-0.65, -0.28, 0.4), (0.65, 0.45, 0.87)), ((-0.9, 0.45, 0.4), (0.9, 1.0, 2.0))]),
    ('courtBasins', basins, 6.6, 1.5, [((-3.15, -0.5, 0), (1.75, 0.5, 0.95)), ((2.18, -0.42, 0), (3.02, 0.42, 0.42)), ((2.15, -0.72, 0), (3.05, -0.42, 0.13))]),
    ('courtShelves', shelves, 3.2, 0.8, [((-1.6, -0.32, 0), (1.6, 0.4, 2.5))]),
    ('courtPlayers', players, 5.4, 1.8, [((-2.7, -0.9, 0), (2.7, 0.9, 0.35))]),
    ('courtDoors', doors, 5.2, 0.9, [((-2.64, -0.3, 0), (2.64, 0.3, 2.3))]),
    ('courtPictures', pictures, 4.4, 1.7, [((-2.2, 0.45, 0), (2.2, 0.8, 2.1)), ((-2.2, -0.85, 0), (2.2, 0.45, 0.08))]),
    ('drainMouth', drain, 2.4, 1.4, [((-1.0, -0.7, 0), (1.0, 0.5, 1.15))]), ('settlingBasins', settling, 3.6, 1.2, [((-1.75, -0.55, 0), (-0.6, 0.55, 0.62)), ((-0.6, -0.55, 0), (0.6, 0.55, 0.44)), ((0.6, -0.55, 0), (1.75, 0.55, 0.26))]),
    ('featherWhite', feather, 0.12, 0.1, []), ('sackPosts', sack_posts, 11.0, 1.5, [((x - 0.12, -0.12, 0), (x + 0.12, 0.12, 1.95)) for x in _X]),
    ('stallBooks', book_stall, 3.0, 2.0, [((-1.45, -0.75, 0), (1.45, 0.3, 1.0))]),
    ('dustRings', dust_rings, 16.0, 16.0, []), ('larderMouth', larder, 2.6, 2.8, [((-1.1, -1.4, 0), (1.1, 1.0, 1.1))]),
]
