"""What the shops, the smithies and the money houses of the fifty new kinds of house still missed (docs/world-plan/improve/HOUSES.md):
a cage, a grille and a window to pay at, scales, benches, wheels, a stand of armour. A set of its own (`--set housetrade`). See bench.py."""
from bench import *  # noqa: F403

PIECES, piece = pieces()
PROPS = []


@piece('strongCage', 1.4, 0.7)
def _(p):  # iron bars from sill to head, a door with a lock as big as a hand, chests and strings of coin behind it
    fe = flat('cageIron', '#4a4845')
    p.w((-0.7, -0.35, 0), (0.7, 0.35, 0.1), DARK)
    p.w((-0.7, -0.35, 2.0), (0.7, 0.35, 2.1), DARK)
    for x in (-0.66, 0.66):
        for y in (-0.31, 0.31):
            p.w((x - 0.04, y - 0.04, 0.1), (x + 0.04, y + 0.04, 2.0), DARK)
    bars = lambda x0, x1, n: [p.m.box((x0 + (x1 - x0) * (k + 0.5) / n - 0.012, -0.322, 0.1), (x0 + (x1 - x0) * (k + 0.5) / n + 0.012, -0.298, 2.0), fe, skip=('top', 'bottom')) for k in range(n)]
    bars(-0.62, -0.02, 5), bars(0.06, 0.62, 5)
    for s in (-1, 1):
        for k in range(4):
            y = -0.27 + 0.54 * (k + 0.5) / 4
            p.m.box((s * 0.66 - 0.012, y - 0.012, 0.1), (s * 0.66 + 0.012, y + 0.012, 2.0), fe, skip=('top', 'bottom'))
    for z in (0.62, 1.42):
        p.b((-0.62, -0.335, z), (0.62, -0.285, z + 0.045), fe)
        for s in (-1, 1):
            p.b((s * 0.66 - 0.02, -0.27, z), (s * 0.66 + 0.02, 0.27, z + 0.045), fe)
    for x in (0.02, 0.6):  # the door's own frame
        p.b((x - 0.025, -0.345, 0.14), (x + 0.025, -0.275, 1.96), fe)
    p.b((-0.06, -0.39, 0.98), (0.12, -0.33, 1.2), flat('lockBrass', BRONZE))
    p.b((0.0, -0.4, 1.05), (0.035, -0.385, 1.12), dot('#221f1c'))
    for x, w, h, z in ((-0.34, 0.5, 0.3, 0.1), (0.3, 0.52, 0.34, 0.1), (-0.32, 0.4, 0.24, 0.42)):
        p.w((x - w / 2, -0.12, z), (x + w / 2, 0.24, z + h), OLD)
        p.b((x - 0.04, -0.135, z + h * 0.5), (x + 0.04, -0.12, z + h * 0.85), flat('lockBrass', BRONZE))
    p.w((-0.62, 0.05, 1.18), (0.62, 0.3, 1.21), MID)
    for k in range(6):  # strings of coin
        p.rod((-0.5 + 0.2 * k, 0.1, 1.24), (-0.5 + 0.2 * k, 0.27, 1.24), 0.032, flat('coinString', '#a5813e'), n=7)
    p.stop((-0.7, -0.35, 0), (0.7, 0.35, 2.1))
    p.at('door', (0.3, -0.34, 1.1), (0.3, -0.9, 0))


@piece('counterGrille', 1.5, 0.6)
def _(p):  # a high counter, a lattice over it to the lintel, one small hatch where a thing goes in and money comes out
    p.w((-0.75, -0.3, 0), (0.75, 0.24, 1.08), OLD)
    for k in range(4):
        x = -0.55 + 0.367 * k
        p.w((x - 0.15, -0.312, 0.16), (x + 0.15, -0.3, 0.92), MID)
    p.w((-0.78, -0.36, 1.08), (0.78, 0.28, 1.14), DARK)
    for x in (-0.71, 0.71):
        p.w((x - 0.04, -0.06, 1.14), (x + 0.04, 0.02, 2.2), DARK)
    p.w((-0.75, -0.08, 2.14), (0.75, 0.04, 2.24), DARK)
    for x in (-0.24, 0.24):
        p.w((x - 0.03, -0.055, 1.14), (x + 0.03, 0.015, 2.14), MID)
    p.w((-0.24, -0.055, 1.44), (0.24, 0.015, 1.5), MID)
    for a, b, z0 in ((-0.67, -0.27, 1.14), (0.27, 0.67, 1.14), (-0.21, 0.21, 1.5)):
        n = 4
        for k in range(1, n):
            x = a + (b - a) * k / n
            p.w((x - 0.011, -0.03, z0), (x + 0.011, -0.01, 2.14), PALE)
        for k in range(1, 6 if z0 < 1.3 else 4):
            z = z0 + (2.14 - z0) * k / (6 if z0 < 1.3 else 4)
            p.w((a, -0.028, z - 0.011), (b, -0.012, z + 0.011), PALE)
    p.bowl((0.0, -0.2, 1.14), 0.09, flat('lockBrass', BRONZE))
    p.stop((-0.75, -0.3, 0), (0.75, 0.24, 2.24))
    p.at('stand', (0, -0.2, 1.14), (0, -0.9, 0))
    p.at('keep', (0, 0.1, 1.14), (0, 0.75, 0), 0)


@piece('ticketWindow', 1.3, 0.35)
def _(p):  # a boarded front with a window in it, a ledge under it, a shutter propped over it, and at its side a board with slips
    p.b((-0.65, -0.05, 0), (0.65, 0.1, 0.98), P.planked('#7d6145', 0.2), stop=False)
    p.b((-0.65, -0.05, 0.98), (-0.42, 0.1, 2.2), P.planked('#7d6145', 0.2))
    p.b((0.22, -0.05, 0.98), (0.65, 0.1, 2.2), P.planked('#7d6145', 0.2))
    p.b((-0.42, -0.05, 1.68), (0.22, 0.1, 2.2), P.planked('#7d6145', 0.2))
    for x in (-0.42, 0.22):
        p.w((x - 0.03, -0.08, 0.94), (x + 0.03, 0.12, 1.72), DARK)
    p.w((-0.5, -0.08, 1.66), (0.3, 0.12, 1.73), DARK)
    p.w((-0.52, -0.3, 0.94), (0.32, 0.12, 0.99), DARK)
    for x in (-0.38, 0.18):
        p.m.strut((x, -0.06, 0.7), (x, -0.25, 0.93), 0.04, 0.04, wood(DARK)['Z'])
    for k in range(4):
        x = -0.34 + 0.093 * k
        p.w((x - 0.01, 0.02, 0.99), (x + 0.01, 0.04, 1.66), MID)
    N = T(-0.1, -0.08, 1.74) @ tilt(-38)
    p.w((-0.34, -0.42, 0), (0.34, 0.0, 0.03), MID, N)
    for x in (-0.28, 0.08):
        p.rod((x, -0.08, 1.45), (x, -0.4, 2.0), 0.012, hexcol=DARK)
    p.w((-0.68, -0.09, 2.18), (0.68, 0.14, 2.27), DARK)
    p.w((0.28, -0.075, 1.12), (0.6, -0.05, 1.95), OLD)
    for k in range(5):  # one slip a boat; the strokes are nobody's words
        z = 1.84 - 0.155 * k
        p.b((0.31, -0.082, z - 0.055), (0.57, -0.075, z + 0.055), flat('sheete2d8bf', PAPER))
        p.strokes(T(0.44, -0.082, z), 0.22, 0.08, 1, seed=k + 1)
    p.stop((-0.65, -0.08, 0), (0.65, 0.12, 2.27))
    p.at('stand', (-0.1, -0.2, 1.0), (-0.1, -0.85, 0))
    p.at('board', (0.44, -0.08, 1.55), (0.44, -0.85, 0))


def _scales(p, x, y, z, size, tip=0.0, pans=BRONZE):
    """A beam on a post with two pans on cords; `tip`: how far the left one hangs lower."""
    q, brass = size, flat('scale' + pans.lstrip('#'), pans)
    p.turn((x, y, z), [(0, 0), (0.13 * q, 0), (0.12 * q, 0.03 * q), (0.03 * q, 0.06 * q), (0.022 * q, 0.6 * q), (0.03 * q, 0.7 * q), (0, 0.74 * q)], brass, n=8)
    a, b = (x - 0.36 * q, y, z + 0.64 * q - tip), (x + 0.36 * q, y, z + 0.64 * q + tip)
    p.rod(a, b, 0.014 * q, brass, n=6)
    for (ax, ay, az) in (a, b):
        low = az - 0.4 * q
        for k in range(3):
            t = 2 * math.pi * k / 3
            p.rod((ax, ay, az), (ax + 0.13 * q * math.cos(t), ay + 0.13 * q * math.sin(t), low), 0.004 * q, dot(ROPE), n=4)
        p.bowl((ax, ay, low - 0.045 * q), 0.15 * q, brass, deep=0.35)
    return a, b


@piece('goldScales', 0.9, 0.5)
def _(p):  # on a small table of their own: a beam with two pans, and the weights in their block
    p.w((-0.45, -0.25, 0.72), (0.45, 0.25, 0.77), OLD)
    p.w((-0.41, -0.21, 0.6), (0.41, 0.21, 0.72), MID)
    p.legs(-0.42, 0.42, -0.22, 0.22, 0, 0.72, 0.03, OLD)
    _scales(p, -0.05, 0.05, 0.77, 0.82, tip=0.03)
    p.w((0.14, -0.2, 0.77), (0.42, -0.1, 0.81), DARK)
    for k in range(5):
        r = 0.012 + 0.0045 * k
        p.drum(0.17 + 0.054 * k, -0.15, 0.81, 0.825 + 0.008 * k, r, flat('scale8a6a3a', BRONZE), n=7)
    p.stop((-0.45, -0.25, 0), (0.45, 0.25, 0.77))
    p.at('work', (-0.05, 0, 1.0), (-0.05, -0.75, 0))


@piece('northTable', 1.2, 0.65)
def _(p):  # the appraiser's: grey felt, a lens on a jointed arm, a loupe's pale stone, a brush, a tray of three things
    p.w((-0.6, -0.32, 0.74), (0.6, 0.32, 0.79), OLD)
    p.w((-0.55, -0.27, 0.62), (0.55, 0.27, 0.74), MID)
    p.legs(-0.57, 0.57, -0.29, 0.29, 0, 0.74, 0.035, OLD)
    p.b((-0.3, -0.26, 0.79), (0.36, 0.1, 0.797), cloth('#8c8f8a'))
    brass = flat('scale8a6a3a', BRONZE)
    p.drum(-0.46, 0.2, 0.79, 0.83, 0.07, brass)
    p.rod((-0.46, 0.2, 0.82), (-0.42, 0.18, 1.22), 0.011, brass)
    p.rod((-0.42, 0.18, 1.22), (-0.02, -0.06, 1.14), 0.01, brass)
    M = T(0.06, -0.1, 1.12) @ tilt(24)
    p.m.lathe([(0.1, -0.012), (0.122, -0.012), (0.122, 0.012), (0.1, 0.012)], brass, n=16, M=M, loop=True, sharp_rings=True)
    p.m.lathe([(0, -0.012), (0.1, 0), (0, 0.012)], HW.glass('#a9c4c4'), n=14, M=M)
    p.turn((0.06, -0.1, 0.797), [(0, 0), (0.045, 0), (0.055, 0.02), (0.03, 0.045), (0, 0.045)], flat('jadePale', '#9fb89a'), n=9)
    p.w((0.28, 0.08, 0.79), (0.56, 0.28, 0.82), DARK)
    for x, c in ((0.34, '#b88a3e'), (0.42, '#a5433a'), (0.5, '#5f7f96')):
        p.ball((x, 0.18, 0.84), 0.028, flat('gem' + c.lstrip('#'), c), n=6, rings=4)
    p.stop((-0.6, -0.32, 0), (0.6, 0.32, 0.79))
    p.at('work', (0.05, -0.1, 0.8), (0.05, -0.8, 0))


@piece('nailBoard', 1.2, 0.3)
def _(p):  # rows of nails, a string of coin or a tally on each, some bare: who has what lying in the bank
    for x in (-0.55, 0.55):
        p.w((x - 0.035, 0.05, 0), (x + 0.035, 0.12, 2.05), DARK)
        p.w((x - 0.035, -0.15, 0), (x + 0.035, 0.15, 0.06), DARK)
    p.w((-0.6, 0.0, 0.85), (0.6, 0.05, 1.98), OLD)
    for z in (0.85, 1.94):
        p.w((-0.62, -0.02, z), (0.62, 0.05, z + 0.05), DARK)
    fe = flat('cageIron', '#4a4845')
    for r in range(4):
        for k in range(8):
            x, z = -0.49 + 0.14 * k, 1.86 - 0.24 * r
            p.b((x - 0.007, -0.045, z - 0.007), (x + 0.007, 0.0, z + 0.007), fe, skip=('back',))
            what = (r * 5 + k * 3) % 7
            if what < 3:
                p.b((x - 0.028, -0.036, z - 0.15 - 0.012 * what), (x + 0.028, -0.024, z), wood(PALE)['Z'])
            elif what < 5:
                p.rod((x, -0.034, z), (x, -0.034, z - 0.13 - 0.03 * (k % 2)), 0.017, flat('coinString', '#a5813e'), n=6)
    p.stop((-0.6, -0.05, 0), (0.6, 0.12, 2.0))
    p.at('look', (0, 0, 1.45), (0, -0.85, 0))


@piece('threadBox', 1.0, 0.45)
def _(p):  # forty small drawers, a few left open with reels in them, and on top a pin cushion, shears and a tape
    p.w((-0.5, -0.17, 0.0), (0.5, 0.22, 0.12), DARK)
    p.w((-0.48, -0.15, 0.12), (0.48, 0.22, 1.12), OLD)
    p.w((-0.51, -0.2, 1.12), (0.51, 0.225, 1.16), DARK)
    reds = ('#a5433a', '#3f6a8c', '#c9a24a', '#5d6b4a', '#7a4f7a', '#d8cdb2')
    for r in range(5):
        for k in range(8):
            x, z = -0.42 + 0.12 * k, 0.225 + 0.195 * r
            away = 0.13 if (r, k) in ((3, 2), (1, 5), (4, 6)) else 0.0
            p.w((x - 0.053, -0.168 - away, z - 0.085), (x + 0.053, -0.15, z + (0.085 if not away else 0.03)), MID)
            p.b((x - 0.01, -0.18 - away, z - 0.012), (x + 0.01, -0.168 - away, z + 0.012), flat('lockBrass', BRONZE))
            if away:
                for j in range(2):
                    p.rod((x - 0.035, -0.19 - 0.055 * j, z + 0.045), (x + 0.035, -0.19 - 0.055 * j, z + 0.045), 0.022, cloth(reds[(k + j) % 6]), n=7)
    p.ball((-0.3, 0.0, 1.2), 0.065, cloth(reds[0]), squash=(1, 1, 0.65))
    for k in range(4):
        p.rod((-0.05 + 0.1 * k, -0.02, 1.16), (-0.05 + 0.1 * k, -0.02, 1.25), 0.032, cloth(reds[k + 1]), n=8)
    p.stop((-0.5, -0.17, 0), (0.5, 0.22, 1.16))
    p.at('work', (0, -0.1, 1.16), (0, -0.8, 0))


@piece('jadeWheel', 1.1, 0.7)
def _(p):  # an iron disc on an axle between two posts, a strap down to two treadles, a trough of wet sand under it, a stool behind
    for x in (-0.5, 0.5):
        for y in (-0.3, 0.28):
            p.w((x - 0.04, y - 0.04, 0), (x + 0.04, y + 0.04, 0.78), OLD)
    p.w((-0.55, -0.35, 0.72), (0.55, -0.2, 0.78), MID)
    p.w((-0.55, 0.16, 0.72), (0.55, 0.33, 0.78), MID)
    for s in (-1, 1):
        p.w((s * 0.5 - 0.04, -0.2, 0.72), (s * 0.5 + 0.04, 0.16, 0.78), MID)
        p.w((s * 0.3 - 0.04, -0.07, 0.6), (s * 0.3 + 0.04, 0.01, 1.08), DARK)
    p.w((-0.34, -0.1, 0.58), (0.34, 0.04, 0.64), DARK)
    fe = flat('cageIron', '#4a4845')
    p.rod((-0.42, -0.03, 1.02), (0.36, -0.03, 1.02), 0.022, wood(PALE)['X'], n=8)
    p.disc((-0.42, -0.03, 1.02), 0.17, 0.014, fe, 'X', n=20)
    p.rope([(0.05, -0.03, 1.045), (0.05, 0.03, 0.9), (0.05, 0.08, 0.12)], 0.009)
    p.rope([(0.18, -0.03, 1.045), (0.18, -0.09, 0.9), (0.18, 0.02, 0.17)], 0.009)
    for x, z in ((0.05, 0.1), (0.18, 0.15)):
        p.m.strut((x, 0.12, z), (x, -0.3, 0.03), 0.09, 0.03, wood(PALE)['Y'])
    p.w((-0.54, -0.18, 0.78), (-0.24, 0.12, 0.8), DARK)
    for lo, hi in (((-0.54, -0.18, 0.8), (-0.24, -0.16, 0.87)), ((-0.54, 0.1, 0.8), (-0.24, 0.12, 0.87)), ((-0.54, -0.16, 0.8), (-0.52, 0.1, 0.87)), ((-0.26, -0.16, 0.8), (-0.24, 0.1, 0.87))):
        p.w(lo, hi, DARK)
    p.b((-0.52, -0.16, 0.8), (-0.26, 0.1, 0.835), flat('wetSand', '#8a7c5e'), skip=('bottom',))
    p.ball((-0.12, 0.23, 0.82), 0.05, flat('jadePale', '#9fb89a'), squash=(1.3, 1, 0.8), n=7)
    p.ball((0.0, 0.25, 0.81), 0.035, flat('jadeGreen', '#5f8a6a'), squash=(1.2, 1, 0.8), n=7)
    p.stop((-0.55, -0.35, 0), (0.55, 0.33, 0.9))
    p.at('work', (-0.4, -0.05, 1.0), (-0.1, 0.8, 0), 0)


@piece('whetstone', 1.0, 0.6)
def _(p):  # a wheel of stone in a frame over its trough, a crank at one side, water dripping from a can on a post
    grit = flat('gritstone', '#9a8f7a')
    for y in (-0.16, 0.16):
        for x in (-0.42, 0.42):
            p.m.strut((x, y * 1.3, 0), (x * 0.86, y, 0.62), 0.07, 0.06, wood(OLD)['Z'])
        p.w((-0.46, y - 0.035, 0.58), (0.46, y + 0.035, 0.66), OLD)
    for x in (-0.4, 0.4):
        p.w((x - 0.035, -0.2, 0.24), (x + 0.035, 0.2, 0.3), OLD)
    p.disc((0, 0, 0.7), 0.33, 0.13, grit, 'Y', n=22)
    p.rod((0, -0.24, 0.7), (0, 0.3, 0.7), 0.022, flat('cageIron', '#4a4845'))
    p.b((-0.02, 0.27, 0.68), (0.02, 0.3, 0.9), flat('cageIron', '#4a4845'))
    p.rod((0, 0.28, 0.88), (0, 0.4, 0.88), 0.02, hexcol=PALE)
    p.w((-0.4, -0.13, 0.3), (0.4, 0.13, 0.34), DARK)
    for y in (-0.13, 0.11):
        p.w((-0.4, y, 0.34), (0.4, y + 0.02, 0.48), DARK)
    for x in (-0.4, 0.38):
        p.w((x, -0.11, 0.34), (x + 0.02, 0.11, 0.48), DARK)
    p.b((-0.38, -0.11, 0.34), (0.38, 0.11, 0.42), water(), skip=('bottom',))
    p.w((-0.45, 0.13, 0.66), (-0.4, 0.18, 1.28), OLD)
    p.w((-0.45, -0.02, 1.24), (-0.08, 0.18, 1.28), OLD)
    p.turn((-0.08, 0.0, 1.1), [(0, 0), (0.05, 0), (0.06, 0.13), (0.05, 0.13), (0, 0.1)], dot(IRON), n=8)
    p.stop((-0.46, -0.22, 0), (0.46, 0.22, 1.0))
    p.at('work', (0, -0.1, 1.0), (0.0, -0.75, 0))


@piece('armourStand', 0.8, 0.6)
def _(p):  # a cross of wood in a suit of scales: shoulders, chest, a skirt in four, and where the head would be a peg
    lac, dark, cord = flat('scaleRed', '#7a2f28'), flat('scaleDark', '#4b4d50'), cloth('#c9a24a')
    p.w((-0.36, -0.05, 0), (0.36, 0.05, 0.08), DARK)
    p.w((-0.05, -0.28, 0), (0.05, 0.28, 0.08), DARK)
    p.w((-0.035, -0.035, 0.08), (0.035, 0.035, 1.75), OLD)
    p.w((-0.34, -0.03, 1.4), (0.34, 0.03, 1.46), OLD)
    S = T() @ Matrix.Diagonal((1, 0.62, 1, 1))
    for k in range(7):  # the body: rows of scales, each lapping the one under it
        z, r = 0.86 + 0.085 * k, (0.235, 0.225, 0.22, 0.23, 0.245, 0.25, 0.225)[k]
        p.m.lathe([(r + 0.02, z), (r - 0.005, z + 0.095)], dark if k % 2 else lac, n=16, M=S, smooth=False)
        p.m.lathe([(r + 0.012, z), (r + 0.024, z + 0.006), (r + 0.012, z + 0.018)], cord, n=16, M=S)
    p.m.lathe([(0.225, 1.45), (0.12, 1.53), (0.11, 1.52)], dark, n=12, M=S)
    for s in (-1, 1):
        for k in range(4):  # shoulders
            N = Matrix.Translation((s * (0.25 + 0.036 * k), 0, 1.47 - 0.075 * k)) @ Matrix.Rotation(math.radians(s * (24 + 9 * k)), 4, 'Y')
            p.b((-0.075, -0.13 - 0.006 * k, -0.045), (0.075, 0.13 + 0.006 * k, -0.02 + 0.03), lac if k % 2 else dark, N)
    for f in range(4):  # the skirt's four leaves
        N = T(0, 0, 0, 90 * f) @ Matrix.Translation((0, -0.17 if f % 2 == 0 else -0.25, 0.88)) @ tilt(-9)
        w = 0.19 if f % 2 == 0 else 0.13
        for k in range(4):
            p.b((-w - 0.006 * k, -0.02 - 0.004 * k, -0.115 * (k + 1)), (w + 0.006 * k, 0.0, -0.115 * k + 0.01), dark if k % 2 else lac, N)
    p.drum(0, 0, 1.75, 1.78, 0.05, wood(OLD)['Z'], n=8)
    p.stop((-0.32, -0.25, 0), (0.32, 0.25, 1.7))
    p.at('look', (0, -0.2, 1.3), (0, -0.95, 0))


@piece('fineBench', 1.4, 0.65)
def _(p):  # the refiner's: small tools in a rack, a clamp, a burner under a tripod, a half made ring of spirit gold
    p.w((-0.7, -0.32, 0.76), (0.7, 0.32, 0.83), MID)
    p.legs(-0.67, 0.67, -0.29, 0.29, 0, 0.76, 0.045, OLD)
    p.w((-0.62, -0.25, 0.2), (0.62, 0.25, 0.24), OLD)
    p.w((-0.65, 0.22, 0.83), (0.65, 0.28, 1.2), OLD)
    fe, brass = flat('cageIron', '#4a4845'), flat('scale8a6a3a', BRONZE)
    p.w((-0.6, 0.16, 1.04), (0.6, 0.22, 1.07), DARK)
    for k in range(9):
        x = -0.55 + 0.135 * k
        p.rod((x, 0.19, 1.08), (x, 0.19, 1.15), 0.013, hexcol=PALE)
        p.rod((x, 0.19, 0.94 - 0.02 * (k % 3)), (x, 0.19, 1.08), 0.006, fe, n=5)
    p.b((-0.56, -0.34, 0.83), (-0.44, -0.12, 0.93), fe)  # the clamp
    p.b((-0.54, -0.3, 0.95), (-0.46, -0.16, 1.03), fe)
    p.rod((-0.5, -0.3, 0.93), (-0.5, -0.46, 0.93), 0.012, fe)
    for k in range(3):
        a = 2.1 * k
        p.rod((0.42 + 0.1 * math.cos(a), 0.0 + 0.1 * math.sin(a), 0.83), (0.42 + 0.07 * math.cos(a), 0.07 * math.sin(a), 0.98), 0.007, fe, n=5)
    p.m.lathe([(0.06, 0.98), (0.09, 0.98), (0.09, 0.992), (0.06, 0.992)], fe, n=12, M=T(0.42, 0), loop=True)
    p.turn((0.42, 0, 0.83), [(0, 0), (0.045, 0), (0.04, 0.05), (0.012, 0.06), (0, 0.06)], brass, n=9)
    p.ball((0.42, 0, 0.91), 0.018, HW.flame(), squash=(1, 1, 1.9), n=6, rings=4)
    p.b((-0.22, -0.2, 0.83), (0.12, 0.06, 0.84), cloth('#7a3b34'))
    p.m.lathe([(0.055, 0), (0.07, -0.012), (0.085, 0), (0.07, 0.012)], flat('spiritGold', '#d8b04c'), n=14, M=Matrix.Translation((-0.05, -0.07, 0.852)), loop=True)
    p.stop((-0.7, -0.32, 0), (0.7, 0.32, 0.9))
    p.at('work', (-0.05, -0.1, 0.84), (-0.05, -0.8, 0))


@piece('crucible', 1.0, 0.7)
def _(p):  # a brick hearth waist high, coals in it, the crucible sunk to its shoulders with the melt glowing, tongs over the rim
    brick, fe = P.stone(0.26, 0.09, hexcol='#8a6a58'), flat('cageIron', '#4a4845')
    p.b((-0.5, -0.35, 0), (0.5, 0.35, 0.66), brick, skip=('top',))
    for lo, hi in (((-0.5, -0.35, 0.66), (0.5, -0.24, 0.76)), ((-0.5, 0.24, 0.66), (0.5, 0.35, 0.76)), ((-0.5, -0.24, 0.66), (-0.39, 0.24, 0.76)), ((0.39, -0.24, 0.66), (0.5, 0.24, 0.76))):
        p.b(lo, hi, brick)
    p.b((-0.39, -0.24, 0.6), (0.39, 0.24, 0.7), HW.coals(), skip=('bottom',))
    p.b((-0.15, -0.36, 0.12), (0.15, -0.345, 0.36), dot('#221f1c'))
    p.b((-0.2, -0.375, 0.36), (0.2, -0.33, 0.42), fe)
    p.turn((0.02, 0, 0.6), [(0, 0), (0.1, 0), (0.17, 0.14), (0.185, 0.32), (0.16, 0.42), (0.13, 0.42), (0.135, 0.35)], flat('crucibleClay', '#5f5650'), n=14)
    p.m.lathe([(0.138, 0.35), (0, 0.35)], HW.flame(), n=14, M=Matrix.Translation((0.02, 0, 0.6)), hint=(0, 0, 1))
    for s in (-1, 1):
        p.rod((0.13, 0.03 * s, 1.05), (0.72, 0.012 * -s - 0.12, 0.82), 0.012, fe)
    p.w((-0.46, 0.27, 0.76), (-0.1, 0.33, 0.8), DARK)
    for k in range(3):
        p.b((-0.43 + 0.11 * k, 0.24, 0.76), (-0.35 + 0.11 * k, 0.34, 0.8 + 0.012 * k), flat('ingot', '#b9a06a'))
    p.stop((-0.5, -0.35, 0), (0.5, 0.35, 0.8))
    p.at('work', (0, 0, 1.0), (0, -0.85, 0))
    p.at('light', (0.02, 0, 1.15))


def _curl(p, x, y, z, a, r=0.035):
    M = T(x, y, z + r, a) @ tilt(90)
    n = 9
    v = [((r * (1 - 0.055 * i)) * math.cos(0.75 * i), (r * (1 - 0.055 * i)) * math.sin(0.75 * i), h) for h in (-0.02, 0.02) for i in range(n)]
    v = [tuple(M @ Vector(q)) for q in v]
    p.sheet(v, wood(PALE)['X'], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)])


@piece('planingBench', 1.5, 0.6)
def _(p):  # a joiner's low long bench: a plank against its stop, the plane on it, a peg vice, curls on the floor, saw and mallet
    p.w((-0.75, -0.2, 0.62), (0.75, 0.2, 0.72), PALE)
    for x in (-0.6, 0.6):
        for s in (-1, 1):
            p.m.strut((x * 1.08, s * 0.27, 0), (x, s * 0.13, 0.63), 0.075, 0.075, wood(OLD)['Z'])
        p.w((x - 0.03, -0.2, 0.2), (x + 0.03, 0.2, 0.26), OLD)
    p.w((-0.6, -0.12, 0.72), (0.62, 0.06, 0.75), MID)
    p.w((-0.66, -0.13, 0.72), (-0.61, 0.07, 0.79), DARK)
    p.w((0.08, -0.09, 0.75), (0.36, 0.02, 0.81), DARK)  # the plane, two ears to push it by
    p.b((0.19, -0.075, 0.81), (0.225, 0.005, 0.89), flat('cageIron', '#4a4845'))
    p.rod((0.29, -0.14, 0.82), (0.29, 0.07, 0.82), 0.014, hexcol=OLD)
    p.w((0.5, -0.32, 0.45), (0.72, -0.26, 0.72), OLD)
    p.rod((0.61, -0.42, 0.58), (0.61, -0.2, 0.58), 0.02, hexcol=DARK)
    p.rod((0.56, -0.41, 0.58), (0.66, -0.41, 0.58), 0.012, hexcol=PALE)
    p.w((-0.45, 0.09, 0.72), (-0.3, 0.17, 0.8), DARK)
    p.rod((-0.3, 0.13, 0.76), (-0.05, 0.14, 0.735), 0.014, hexcol=PALE)
    for x, y, a in ((0.42, -0.08, 20), (0.5, 0.12, 80)):
        _curl(p, x, y, 0.72, a)
    for k in range(9):
        _curl(p, p.rnd.uniform(-0.3, 0.6), p.rnd.uniform(-0.28, 0.26), 0.0, p.rnd.uniform(0, 180), p.rnd.uniform(0.025, 0.045))
    p.stop((-0.75, -0.24, 0), (0.75, 0.24, 0.75))
    p.at('work', (0.1, 0, 0.8), (0.1, -0.8, 0))


@piece('timberStack', 1.5, 0.7)
def _(p):  # planks laid flat with laths between them, so that the air gets through, and a few poles leaning at the end
    tones = (PALE, MID, '#957048', '#b08d60')
    for z in range(5):
        for k in range(4):
            y = -0.3 + 0.155 * k
            a = p.rnd.uniform(0, 0.07)
            p.w((-0.74 + a, y, 0.09 + 0.115 * z), (0.7 + a * 0.4, y + 0.14, 0.15 + 0.115 * z), tones[(z * 3 + k) % 4])
        for x in (-0.55, 0.0, 0.55):
            p.w((x - 0.025, -0.31, 0.15 + 0.115 * z - 0.17 * (z == -1)), (x + 0.025, 0.32, 0.205 + 0.115 * z), OLD) if z < 4 else None
    for x in (-0.55, 0.0, 0.55):
        p.w((x - 0.05, -0.32, 0), (x + 0.05, 0.33, 0.09), OLD)
    for x, w in ((-0.5, 0.3), (0.1, 0.36)):  # two short ends laid on top
        p.w((x - w, -0.22, 0.61), (x + w, 0.0, 0.66), tones[1])
    p.stop((-0.75, -0.33, 0), (0.75, 0.34, 0.68))


BUILDINGS = PIECES
