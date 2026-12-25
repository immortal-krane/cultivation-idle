"""The player's own home: the hall of the cave abode, a set with its own colour sheet, `--set abode`, as court.py is.
build.py needs one line for it:  SETS['abode'] = ()  # the player's own hall (abode.py)

It comes out as `cavernAbode`: a cavern like the others, so Unity makes its prefab, walks its floor and lights it with what is there
already (FoothillsRooms.cs, CavernCheck.cs). Editor/AbodeHall.cs then puts the website's furniture into it.

The room is the website's own (src/data/abodeRooms.ts): 14 by 10 m, its middle at the origin. A place (x, z) on the website is
(-x, z) here: the door at -y, the back wall at +y. NOTHING of this model may stand in those 14 by 10 m below 2.5 m (the tallest
piece is 2.4), for the player may put furniture anywhere in them. So the posts and the panelling stand just outside, and there is
no furniture here at all. Past the back wall is a well of daylight with a pine in it, seen through a round window and not entered.
"""
import math

from mathutils import Matrix, Vector

import caverns
import country as C
import kit
import kits
import parts as P
from caves import mat  # first: caves.py loads cave_parts itself, and not the other way about
from cave_parts import I, hew, way_out

W, D = 7.0, 5.0        # half the website's room
OUT = 0.3              # from the edge of that room to the rock
SILL, RAIL = 0.62, 2.62  # the panelling's two rails; above the second is plaster again, and the ceiling
BEAM = 3.12            # the underside of the beams
EYE, ROUND = 1.95, 1.15  # the window's middle and its radius
DOOR, HEAD = 1.0, 2.6  # half the doorway's width, and its height
END = -9.2             # the end of the porch
POSTS_X = (1.62, 4.25, 6.86)      # along the back and the front, both sides of the middle
POSTS_Y = (-4.86, -1.65, 1.65, 4.86)  # along the sides

HOLLOWS = [
    (-W - OUT, W + OUT, -D - OUT, D + OUT, -0.06, 3.5),   # the hall; its floor lies on this
    (-5.9, 5.9, -4.1, 4.1, 3.4, 4.7),                     # the rock cut higher over its middle
    (-DOOR, DOOR, -D - OUT - 0.6, -D - OUT, 0.0, HEAD),   # the doorway
    (-1.7, 1.7, END, -D - OUT - 0.6, 0.0, 3.1),           # the porch
    (-1.3, 1.3, D + OUT, D + OUT + 0.6, 0.62, 3.28),      # the window's hole
    (-4.4, 4.4, D + OUT + 0.6, 11.4, 0.55, 9.0),          # the garden and its sky
]


def cream():
    """The home's own plaster: clean, and warm. By a name of its own, for near by the kit's plaster wears stains and scratches."""
    return kit.painted('abodePlaster', '#eee0c4', scale=2.0, depth=0.03)


def panels(c):
    """Plaster between red posts, on a dark foot, up to a shelf of dark wood. All of it lies outside the 14 by 10 m."""
    red, dark, plaster = P.timber(P.RED), P.timber(P.WOOD_DARK), cream()

    def run(a, b, wall, side, gap=0.0):
        """One wall from a to b: along x at y = side * wall, or along y at x = side * wall. `gap`: half an opening in its middle."""
        along_x = wall == D

        def bar(s, t, near, far, z0, z1, m):
            p, q = sorted((side * (wall + near), side * (wall + far)))
            c.m.box((s, p, z0) if along_x else (p, s, z0), (t, q, z1) if along_x else (q, t, z1), m)
        grain = 'X' if along_x else 'Y'
        for s, t in ((a, -gap), (gap, b)) if gap else ((a, b),):
            cuts = [s] + [q for q in sorted({k * q for k in (-1, 1) for q in (POSTS_X if along_x else POSTS_Y)}) if s + 0.3 < q < t - 0.3] + [t]
            for p, q in zip(cuts, cuts[1:]):  # from post to post
                bar(p, q, 0.09, OUT, 0.0, RAIL, plaster)
            for z0, z1, out in ((0.0, 0.16, 0.03), (SILL, SILL + 0.09, 0.05), (RAIL - 0.1, RAIL, 0.04)):
                bar(s, t, out, 0.1, z0, z1, dark[grain])
            bar(s, t, 0.02, OUT, RAIL, RAIL + 0.05, dark[grain])  # the shelf
        return bar
    back = run(-W - 0.28, W + 0.28, D, 1, 1.5)
    front = run(-W - 0.28, W + 0.28, D, -1, DOOR + 0.2)
    sides = [run(-D - 0.28, D + 0.28, W, s) for s in (-1, 1)]
    for bar in (back, front):
        for x in POSTS_X:
            for s in (-1, 1):
                bar(s * x - 0.12, s * x + 0.12, 0.01, 0.25, 0.0, BEAM, red['Z'])
                bar(s * x - 0.17, s * x + 0.17, 0.005, 0.28, 0.0, 0.14, dark['Z'])
    for bar in sides:
        for y in POSTS_Y:
            bar(y - 0.12, y + 0.12, 0.01, 0.25, 0.0, BEAM, red['Z'])
            bar(y - 0.17, y + 0.17, 0.005, 0.28, 0.0, 0.14, dark['Z'])
    # What stops one is the panelling's face, a hand outside the room, unbroken but for the doorway.
    q = 0.01
    c.cols += [[-W - OUT, D + q, -0.1, W + OUT, D + OUT, 3.5], [-W - OUT, -D, -0.1, -W - q, D, 3.5], [W + q, -D, -0.1, W + OUT, D, 3.5],
               [-W - OUT, -D - OUT, -0.1, -DOOR, -D - q, 3.5], [DOOR, -D - OUT, -0.1, W + OUT, -D - q, 3.5]]


def beams(c):
    """Four beams from the back wall to the front, two across them, and the brackets they lie on."""
    dark, red = P.timber(P.WOOD_DARK), P.timber(P.RED)
    y = D + 0.27
    for x in (-4.25, -1.62, 1.62, 4.25):
        c.m.box((x - 0.13, -y, BEAM), (x + 0.13, y, BEAM + 0.3), dark['Y'])
        for s in (-1, 1):
            c.m.box((x - 0.1, min(s * 4.45, s * y), BEAM - 0.16), (x + 0.1, max(s * 4.45, s * y), BEAM), red['Y'])
    for y in (-1.65, 1.65):
        c.m.box((-W - 0.27, y - 0.11, BEAM + 0.3), (W + 0.27, y + 0.11, BEAM + 0.54), dark['X'])


def boards(c):
    """The floor: its top at 0, every other board a hair lower, in lengths whose ends never lie side by side. Dark, even wood in
    three shades close together, and no wear: somebody lives here and sweeps."""
    brown = [kit.painted(f'abodeBoard{h}', '#' + h, scale=2.2, depth=0.07, grain='Y') for h in ('59391f', '60402a', '523420')]
    x0, x1 = -W - OUT, W + OUT
    n = round((x1 - x0) / 0.3)
    b = (x1 - x0) / n
    for k in range(n):
        ends = [-D - OUT] + [y for y in (-D - OUT + (k * 1.37) % 2.9 + 2.9 * j for j in range(5)) if -D < y < D] + [D + OUT]
        for j, (p, q) in enumerate(zip(ends, ends[1:])):
            c.m.box((x0 + k * b + 0.004, p + 0.002, -0.05), (x0 + (k + 1) * b - 0.004, q - 0.002, -0.004 if k % 2 else 0.0), brown[(k * 2 + j + k // 3) % 3], skip=('bottom',))
    c.cols.append([x0, -D - OUT - 0.05, -0.4, x1, D + OUT, 0.0])


def window(c):
    """A round window in a square of plaster, its rim of red wood, seen from both sides."""
    plaster, red, n, half = cream(), P.timber(P.RED)['X'], 32, 1.36
    y0, y1 = D + 0.06, D + OUT + 0.3
    z0, z1 = SILL, SILL + 2 * half - 0.02
    ring, edge = [], []
    for k in range(n):
        a = 2 * math.pi * k / n
        u, v = math.cos(a), math.sin(a)
        far = min((1.5 / abs(u)) if abs(u) > 1e-9 else 9.0, ((z1 - EYE) if v > 0 else (EYE - z0)) / abs(v) if abs(v) > 1e-9 else 9.0)
        ring.append((ROUND * u, ROUND * v))
        edge.append((far * u, far * v))
    corners = [(s * 1.5, t - EYE) for s in (-1, 1) for t in (z0, z1)]
    for y, look in ((y0, -1), (y1, 1)):
        for k in range(n):
            j = (k + 1) % n
            q = [ring[k], ring[j], edge[j], edge[k]]
            c.m.add([(p[0], y, EYE + p[1]) for p in q], [(0, 1, 2, 3)], plaster, smooth=False, hint=(0, look, 0))
            for p in corners:  # where the square's corner lies between two of the rays
                if abs(edge[k][0] - edge[j][0]) > 1e-6 and abs(edge[k][1] - edge[j][1]) > 1e-6 and p[0] * (edge[k][0] + edge[j][0]) > 0 and p[1] * (edge[k][1] + edge[j][1]) > 0:
                    c.m.add([(r[0], y, EYE + r[1]) for r in (edge[k], edge[j], p)], [(0, 1, 2)], plaster, smooth=False, hint=(0, look, 0))
    for k in range(n):  # through the wall
        j = (k + 1) % n
        (a, b), (d, e) = ring[k], ring[j]
        c.m.add([(a, y0, EYE + b), (d, y0, EYE + e), (d, y1, EYE + e), (a, y1, EYE + b)], [(0, 1, 2, 3)], plaster, smooth=False, hint=(-(a + d), 0, -(b + e)))
    for y in (y0, y1):
        c.m.tube([((ROUND * math.cos(a), y, EYE + ROUND * math.sin(a)), 0.055) for a in (2 * math.pi * k / n for k in range(n + 2))], red, n=6, side_ref=(0, 1, 0))
    for s in (-1, 1):  # the wood that frames the square
        x0, x1 = sorted((s * 1.44, s * 1.5))
        c.m.box((x0, D + 0.03, SILL), (x1, D + OUT, z1), P.timber(P.WOOD_DARK)['Z'])
    c.m.box((-1.5, D + 0.03, z1 - 0.02), (1.5, D + OUT, z1 + 0.1), P.timber(P.WOOD_DARK)['X'])
    c.m.box((-1.5, D + 0.09, 0.0), (1.5, D + OUT, SILL), plaster)
    for a, b in ((0.0, 0.16), (SILL, SILL + 0.09)):
        c.m.box((-1.5, D + 0.03, a), (1.5, D + OUT, b), P.timber(P.WOOD_DARK)['X'])


def pine(c, x, y, z):
    """An old pine kept small: a bent trunk, and its needles in flat clouds, each of a few tufts, the light ones on top."""
    bark, green = P.timber(P.WOOD_DARK)['Z'], [P.flat('#3f5a3a'), P.flat('#54733f'), P.flat('#6d8c4c')]
    way = [((x, y, z - 0.1), 0.17), ((x + 0.12, y, z + 0.5), 0.14), ((x + 0.42, y - 0.1, z + 1.0), 0.11), ((x + 0.3, y - 0.2, z + 1.55), 0.085), ((x - 0.1, y - 0.2, z + 2.05), 0.06), ((x - 0.15, y - 0.2, z + 2.5), 0.03)]
    c.m.tube(way, bark, n=7)
    for k, (dx, dy, dz, r) in enumerate(((0.95, -0.35, 1.15, 0.52), (-0.7, -0.15, 1.55, 0.55), (0.75, 0.1, 1.85, 0.42), (-0.75, -0.45, 2.2, 0.4), (-0.12, -0.2, 2.6, 0.5))):
        P.ball(c.m, (x + dx, y + dy, z + dz), r * 0.9, green[0], n=9, squash=(1.0, 0.8, 0.2), rings=4)
        for t in range(6):
            a, far = 2.4 * t + k, r * (0.0 if t == 0 else 0.62)
            q = r * c.rnd.uniform(0.36, 0.5)
            P.ball(c.m, (x + dx + far * math.cos(a), y + dy + far * 0.8 * math.sin(a), z + dz + 0.05 + 0.25 * (r - far) * 0.6), q, green[1 + t % 2], n=7, squash=(1.0, 0.9, 0.42), rings=4)
        near = min(way, key=lambda q: abs(q[0][2] - z - dz + 0.25))[0]
        c.m.tube([(near, 0.05), ((x + dx * 0.8, y + dy * 0.8, z + dz - 0.06), 0.025)], bark, n=5)


SKIES = ('#a9c2c8', '#b0c9cf', '#b9d1d6', '#c3dadd', '#cee2e4', '#d9eaeb', '#e4f1f1', '#edf7f6', '#f4fbfa', '#f8fdfc')  # from the ground up


def bamboo(c, x, y, z, high, lean):
    """One stem with its joints, and leaves in sprays from the upper two thirds."""
    stem, leaf = P.flat('#7f9a55'), [P.flat('#54733f'), P.flat('#6d8c4c')]
    at = lambda t: Vector((x + lean * t * t, y, z + high * t))
    c.m.tube([(at(t / 4), 0.045 - 0.006 * t) for t in range(5)], stem, n=6, cap_end=True)
    for k in range(1, 9):
        c.m.tube([(at(k / 9) - Vector((0, 0, 0.015)), 0.052), (at(k / 9) + Vector((0, 0, 0.015)), 0.052)], leaf[0], n=6, cap_start=True, cap_end=True)
    for k in range(20):
        a, t = 2.4 * k + x, 0.3 + 0.036 * k
        out = Vector((math.cos(a), 0.45 * math.sin(a), 0)).normalized()
        p, side, far = at(t), Vector((-out.y, out.x, 0)), c.rnd.uniform(0.16, 0.34)
        end = p + out * far + Vector((0, 0, 0.1))
        c.m.tube([(p, 0.012), (end, 0.007)], stem, n=3, cap_end=True)  # the twig
        for j in range(4):
            d = (out + side * (j - 1.5) * 0.7).normalized()
            q, w = end - d * 0.02, Vector((-d.y, d.x, 0.35)) * 0.062
            tip = q + d * c.rnd.uniform(0.32, 0.46) - Vector((0, 0, c.rnd.uniform(0.12, 0.3)))
            v = [q, q + (tip - q) * 0.35 + w, tip, q + (tip - q) * 0.35 - w]
            for up in (1, -1):
                c.m.add(v, [(0, 1, 2, 3)], leaf[(k + j) % 2], smooth=False, hint=(0, 0, up))


def well(c):
    """The garden: moss, stones, a pine and a stone lantern; behind them a low white wall under tiles, bamboo over it, and a sky that
    lightens upwards. Nobody goes in."""
    z, y0, far = 0.55, D + OUT + 0.6, 11.3
    # The sky goes round on three sides and leans in over the top, so that no edge of it can be seen through the window.
    plan = [(-4.3, y0 + 0.02), (-4.3, 9.0), (-3.7, 10.3), (-2.2, 11.1), (0, far), (2.2, 11.1), (3.7, 10.3), (4.3, 9.0), (4.3, y0 + 0.02)]
    high = [z, 1.6, 2.1, 2.6, 3.1, 3.7, 4.4, 5.3, 6.4, 7.6, 8.7]
    for k, h in enumerate(SKIES):
        m, (a, b) = P.flat(h, name='abodeSky' + h[1:], depth=0.0), high[k:k + 2]
        for p, q in zip(plan, plan[1:]):
            mid = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
            c.m.add([(p[0], p[1], a), (q[0], q[1], a), (q[0], q[1], b), (p[0], p[1], b)], [(0, 1, 2, 3)], m, smooth=False, hint=(-mid[0], 7.5 - mid[1] if abs(mid[0]) < 4.2 else 0, 0))
    c.m.add([(-4.35, y0, 8.65), (4.35, y0, 8.65), (4.35, far + 0.05, 8.65), (-4.35, far + 0.05, 8.65)], [(0, 1, 2, 3)], P.flat('#cfdbe0', name=caverns.SKY), smooth=False, hint=(0, 0, -1))
    # The wall, and what grows behind it.
    tile = P.flat('#48525e')
    c.m.box((-4.3, 9.87, z - 0.1), (4.3, 10.07, z + 1.05), P.flat('#e4dcc8'), skip=('bottom',))
    c.m.box((-4.3, 9.85, z - 0.1), (4.3, 10.09, z + 0.2), P.flat('#8e877a'), skip=('bottom',))
    for s in (-1, 1):
        c.m.add([(-4.3, 9.97 + s * 0.27, z + 1.03), (4.3, 9.97 + s * 0.27, z + 1.03), (4.3, 9.97, z + 1.24), (-4.3, 9.97, z + 1.24)], [(0, 1, 2, 3)], tile, smooth=False, hint=(0, s, 1))
    c.m.add([(-4.3, 9.7, z + 1.025), (4.3, 9.7, z + 1.025), (4.3, 10.24, z + 1.025), (-4.3, 10.24, z + 1.025)], [(0, 1, 2, 3)], tile, smooth=False, hint=(0, 0, -1))
    c.m.box((-4.3, 9.92, z + 1.2), (4.3, 10.02, z + 1.3), tile)
    for k in range(29):
        x = -4.2 + 0.3 * k
        c.m.tube([((x, 9.69, z + 1.05), 0.035), ((x, 9.97, z + 1.27), 0.035)], tile, n=5, cap_start=True, cap_end=True)
    for k in range(11):
        bamboo(c, -3.5 + 0.7 * k + c.rnd.uniform(-0.2, 0.2), 10.42 + 0.3 * (k % 2) - (0.2 if k in (0, 10) else 0), z, c.rnd.uniform(3.1, 4.6), c.rnd.uniform(-0.5, 0.5))
    # Pale gravel, and moss in low cushions, the highest at the foot of the pine.
    c.m.add([(-4.3, y0 + 0.02, z + 0.012), (4.3, y0 + 0.02, z + 0.012), (4.3, 11.2, z + 0.012), (-4.3, 11.2, z + 0.012)], [(0, 1, 2, 3)], P.flat('#c4bca8'), smooth=False, hint=(0, 0, 1))
    for x, y, r, up, m in ((0.85, 8.45, 1.25, 0.24, '#54733f'), (1.9, 8.8, 0.9, 0.2, '#6d8c4c'), (-0.2, 9.0, 0.8, 0.18, '#4a6638'), (-1.7, 8.9, 1.05, 0.2, '#4a6638'), (3.0, 8.5, 0.8, 0.18, '#4a6638'),
                           (-2.9, 8.0, 0.8, 0.16, '#54733f'), (-0.85, 7.75, 0.6, 0.14, '#54733f'), (1.7, 7.2, 0.5, 0.14, '#4a6638')):
        P.ball(c.m, (x, y, z), r, P.flat(m), n=11, squash=(1.0, 0.75, up), rings=4)
    for x, y, s in ((-2.1, 8.9, 0.75), (-1.35, 9.3, 0.42), (2.7, 9.1, 0.5), (0.5, 6.9, 0.2), (-3.0, 7.4, 0.3)):
        C._rock(c.m, c.rnd, (x, y, z + s * 0.3), (s, s * 0.8, s * 0.85), P.flat('#8e877a'))
    pine(c, 0.75, 8.5, z + 0.2)
    # The lantern: a foot, a post, a box for the flame, a hat.
    stone, M = P.flat('#8e877a'), Matrix.Translation((-0.75, 7.6, z + 0.05))
    c.m.lathe([(0.22, 0), (0.22, 0.08), (0.09, 0.16), (0.09, 0.6), (0.2, 0.68), (0.2, 0.74), (0, 0.74)], stone, n=6, M=M, smooth=False)
    c.m.lathe([(0.13, 0.74), (0.13, 0.98)], kit.painted('lanternPaperffcf7a', '#ffcf7a', scale=7, depth=0.05), n=6, M=M, smooth=False, hint=lambda q: Vector((q.x + 0.75, q.y - 7.6, 0)))
    c.m.lathe([(0.32, 0.98), (0.3, 1.05), (0.08, 1.2), (0.06, 1.3), (0, 1.34)], stone, n=6, M=M, smooth=False)
    c.light(0.0, 6.9, 3.9, 11.0, day=True)  # near the window, so that what is seen through it is lit from this side
    c.light(0.0, 8.6, 6.6, 7.0, day=True)  # and high up, or the sky would darken where it should lighten


def porch(c):
    """In from the day: a frame round the doorway, its two leaves standing open against the porch's walls, and the way out."""
    dark, red = P.timber(P.WOOD_DARK), P.timber(P.RED)
    y = -D - OUT - 0.6
    for face, s in ((y, -1), (-D - 0.09, 1)):
        a, b = sorted((face - s * 0.02, face + s * 0.07))
        for x in (-DOOR - 0.2, DOOR):
            c.m.box((x, a, 0), (x + 0.2, b, HEAD), red['Z'], skip=('bottom',))
        c.m.box((-DOOR - 0.34, a, HEAD), (DOOR + 0.34, b, HEAD + 0.24), dark['X'])
    c.m.box((-DOOR, y, -0.03), (DOOR, -D - OUT + 0.02, 0.012), dark['X'], skip=('bottom',))
    leaf = P.planked(P.WOOD_DARK)
    for s in (-1, 1):
        x0, x1 = sorted((s * 1.6, s * 1.66))
        c.m.box((x0, y - 1.05, 0.03), (x1, y - 0.08, HEAD - 0.06), leaf)
        for z in (0.4, HEAD - 0.55):
            c.m.box((min(s * 1.57, s * 1.6), y - 1.05, z), (max(s * 1.57, s * 1.6), y - 0.08, z + 0.12), dark['Y'])
    e = END + 0.03
    c.m.add([(-1.7, e, 0), (1.7, e, 0), (1.7, e, 3.1), (-1.7, e, 3.1)], [(0, 1, 2, 3)], P.flat('#cfdbe0', name=caverns.SKY), smooth=False, hint=(0, 1, 0))
    c.cols.append([-1.8, END - 0.6, -0.5, 1.8, END + 0.08, 3.2])
    c.light(0, END + 1.2, 1.7, 6.5, day=True)
    way_out(c, 0, END + 0.75, 0, 1.25)


def hall(c):
    hew(c, HOLLOWS, [], P.flat('#57503f', name='caveFloor'), cream())  # plastered to the top: the ceiling over the beams too
    boards(c)
    panels(c)
    beams(c)
    window(c)
    well(c)
    porch(c)
    for x, y in ((-4.25, 0.0), (4.25, 0.0), (0.0, -1.65)):  # hung from the beams, clear of a head and of the camera
        top = BEAM + (0.3 if x == 0 else 0.0)
        P.lantern(c.m, (x, y, top), r=0.16, paper=kits.LANTERN_CREAM)
        c.light(x, y, top - 0.75, 8.5)
    # The website's way in is at (0, -3.8).
    c.spot('arrive', I, 0, -3.8, 180)
    c.spot('leave', I, 0, -7.7, 0)


caverns.PLANS['abode'] = hall
CAVERNS = [('cavernAbode', 2 * W, 2 * D, {'cavern': 'abode'})]
BUILDINGS = []
