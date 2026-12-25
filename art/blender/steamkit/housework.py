"""What the workshops and offices of the fifty new kinds of house still missed (docs/world-plan/improve/HOUSES.md): the potter's kiln door,
the paper maker's vat and lines, the brewer's vats, the shipwright's frame, the fishmonger's slab, the carriers' and the landholders' boards.
A set of its own (`--set housework`). See bench.py."""
from bench import *  # noqa: F403

PIECES, piece = pieces()
PROPS = []


@piece('kilnDoor', 1.5, 0.7)
def _(p):  # the face of a kiln: an arch bricked up and daubed, a spy hole with the fire in it, the stoke hole under
    brick, daub = P.stone(0.3, 0.11, hexcol='#96604a'), P.flat('#b08a66', bands=True)
    p.b((-0.75, -0.15, 0), (0.75, 0.35, 1.55), brick)
    p.b((-0.66, -0.12, 1.55), (0.66, 0.35, 1.78), brick)
    p.b((-0.5, -0.08, 1.78), (0.5, 0.35, 1.94), brick)
    n = 7
    for k in range(n):  # the arch's own bricks, standing
        a = math.pi * (k + 0.5) / n
        N = Matrix.Translation((0.46 * math.cos(a), 0, 0.98 + 0.46 * math.sin(a))) @ Matrix.Rotation(math.pi / 2 - a, 4, 'Y')
        p.b((-0.095, -0.21, -0.07), (0.095, -0.14, 0.09), P.stone(0.3, 0.11, hexcol='#7d4d3b'), N)
    for s in (-1, 1):
        p.b((s * 0.47 - 0.08, -0.2, 0.3), (s * 0.47 + 0.08, -0.14, 0.98), P.stone(0.3, 0.11, hexcol='#7d4d3b'))
    arch = [(0.4 * math.cos(math.pi * i / 8), -0.17, 0.98 + 0.4 * math.sin(math.pi * i / 8)) for i in range(9)] + [(-0.4, -0.17, 0.32), (0.4, -0.17, 0.32)]
    p.m.add(arch, [tuple(range(len(arch)))], daub, smooth=False, hint=(0, -1, 0))
    for k in range(5):  # the bricks show where the daub has come off
        p.b((-0.28 + 0.13 * k, -0.185, 0.46 + 0.13 * ((k * 2) % 5)), (-0.12 + 0.13 * k, -0.168, 0.54 + 0.13 * ((k * 2) % 5)), brick)
    p.disc((0.12, -0.18, 1.08), 0.05, 0.03, HW.flame(), 'Y', n=9)
    p.b((-0.26, -0.18, 0.02), (0.26, -0.15, 0.3), dot('#221f1c'))
    p.b((-0.22, -0.185, 0.02), (0.22, -0.17, 0.12), HW.coals())
    p.b((-0.32, -0.22, 0.29), (0.32, -0.14, 0.35), flat('cageIron', '#4a4845'))
    for k in range(5):
        p.rod((-0.7 + 0.02 * k, -0.3 + 0.03 * (k % 2), 0.04 + 0.055 * k), (-0.36, -0.26 - 0.03 * (k % 2), 0.04 + 0.055 * k), 0.028, hexcol=OLD)
    p.stop((-0.75, -0.2, 0), (0.75, 0.35, 1.94))
    p.at('look', (0.12, -0.18, 1.08), (0.12, -0.9, 0))
    p.at('light', (0, -0.3, 0.3))


@piece('paperRopes', 1.5, 0.6)
def _(p):  # wet sheets over three lines between two frames, a brush board under them
    sheets = [flat('sheete2d8bf', PAPER), flat('sheetd8d2c0', '#d8d2c0'), flat('sheetc9d0b8', '#c9d0b8')]
    for x in (-0.7, 0.7):
        for y in (-0.24, 0.24):
            p.w((x - 0.03, y - 0.03, 0), (x + 0.03, y + 0.03, 1.9), OLD)
        p.w((x - 0.025, -0.27, 1.84), (x + 0.025, 0.27, 1.9), OLD)
        p.w((x - 0.025, -0.24, 0.2), (x + 0.025, 0.24, 0.26), OLD)
    for j, (y, z) in enumerate(((-0.22, 1.82), (0.0, 1.86), (0.22, 1.82))):
        p.rope([(-0.7, y, z), (0.0, y, z - 0.03), (0.7, y, z)], 0.008)
        for k in range(3):
            x = -0.44 + 0.44 * k + 0.03 * (j - 1)
            low, f = z - 0.03 - p.rnd.uniform(0.55, 0.62), sheets[(j + k) % 3]
            for s in (-1, 1):
                p.sheet([(x - 0.19, y + s * 0.012, z - 0.015), (x + 0.19, y + s * 0.012, z - 0.015), (x + 0.185, y + s * 0.045, low), (x - 0.185, y + s * 0.045, low + 0.02)], f)
    p.stop((-0.73, -0.27, 0), (0.73, 0.27, 1.9))


@piece('pulpVat', 1.5, 0.7)
def _(p):  # a wide shallow vat of grey pulp, the frame with its screen lying across, a pole to stir with, wet sheets on a board
    p.w((-0.75, -0.35, 0.3), (0.75, 0.35, 0.36), DARK)
    for lo, hi in (((-0.75, -0.35, 0.36), (0.75, -0.3, 0.78)), ((-0.75, 0.3, 0.36), (0.75, 0.35, 0.78)), ((-0.75, -0.3, 0.36), (-0.7, 0.3, 0.78)), ((0.7, -0.3, 0.36), (0.75, 0.3, 0.78))):
        p.w(lo, hi, OLD)
    for x in (-0.55, 0.55):
        p.w((x - 0.05, -0.3, 0), (x + 0.05, 0.3, 0.3), DARK)
        p.w((x - 0.03, -0.375, 0.32), (x + 0.03, -0.35, 0.74), DARK)
    p.b((-0.7, -0.3, 0.6), (0.7, 0.3, 0.68), flat('pulp', '#b9b6a4'), skip=('bottom',))
    for x in (-0.35, 0.22):
        p.w((x - 0.02, -0.37, 0.78), (x + 0.02, 0.37, 0.82), PALE)
    for y in (-0.22, 0.2):
        p.w((-0.35, y - 0.02, 0.8), (0.22, y + 0.02, 0.83), PALE)
    p.b((-0.33, -0.2, 0.802), (0.2, 0.18, 0.812), flat('sheetd8d2c0', '#d8d2c0'))
    p.rod((0.42, -0.05, 0.62), (0.62, 0.22, 1.55), 0.018, hexcol=PALE)
    p.stop((-0.75, -0.35, 0), (0.75, 0.35, 0.8))
    p.at('work', (-0.05, -0.1, 0.8), (-0.05, -0.9, 0))


def _hull(p, long, wide, deep, at_z, planked, y0=0.0):
    """A boat lying along X on its keel: ribs, and planks over a share of it at the lower strakes."""
    n = 9
    st = [(-1 + 2 * i / (n - 1)) for i in range(n)]
    half = lambda u: wide / 2 * (1 - abs(u) ** 2.4) ** 0.8 if abs(u) < 1 else 0.0
    rise = lambda u: at_z + deep * 0.55 * abs(u) ** 3
    head = lambda u: at_z + deep * (1.0 + 0.42 * u * u)
    def skin(u, t, s):  # t: 0 at the keel, 1 at the rail
        q = math.sin(t * math.pi / 2) ** 0.8
        return (u * long / 2, y0 + s * (0.02 + half(u) * q), rise(u) + (head(u) - rise(u)) * (1 - math.cos(t * math.pi / 2)))
    keel = [(u * long / 2, y0, rise(u)) for u in st]
    p.m.tube([(q, 0.035) for q in keel], wood(DARK)['X'], n=4, cap_start=True, cap_end=True)
    for u in (-1, 1):
        p.rod((u * long / 2, y0, rise(u) - 0.03), (u * long / 2 * 1.02, y0, head(u) + 0.06), 0.032, hexcol=DARK, n=4)
    for i in range(1, n - 1):
        for s in (-1, 1):
            p.m.tube([(skin(st[i], t, s), 0.017) for t in (0, 0.3, 0.55, 0.8, 1.0)], wood(MID)['Z'], n=4, cap_start=True, cap_end=True)
    for s in (-1, 1):
        p.m.tube([(skin(u, 1.0, s), 0.02) for u in st], wood(PALE)['X'], n=4, cap_start=True, cap_end=True)
        for a, b, i0, i1, tone in planked:
            v = [skin(st[i], t, s * 1.0) for t in (a, b) for i in range(i0, i1)]
            v = [(x, y + s * 0.018, z) for x, y, z in v]
            k = i1 - i0
            p.sheet(v, wood(tone)['X'], [(j, j + 1, k + j + 1, k + j) for j in range(k - 1)])


@piece('hullOnSlip', 1.5, 0.7)
def _(p):  # a model as long as a man's reach, ribs and half its planks, on two trestles: the hull that will be built outside
    _hull(p, 1.4, 0.5, 0.36, 0.62, [(0.02, 0.34, 0, 9, MID), (0.35, 0.62, 0, 9, PALE), (0.63, 0.8, 0, 5, MID)])
    for x in (-0.42, 0.42):
        p.w((x - 0.035, -0.26, 0.5), (x + 0.035, 0.26, 0.57), OLD)
        for s in (-1, 1):
            p.m.strut((x, s * 0.32, 0), (x, s * 0.2, 0.52), 0.05, 0.05, wood(OLD)['Z'])
            p.w((x - 0.03, s * 0.1 - 0.025 + s * 0.03, 0.57), (x + 0.03, s * 0.1 + 0.025 + s * 0.03, 0.7), DARK)
        p.w((x - 0.02, -0.26, 0.2), (x + 0.02, 0.26, 0.25), OLD)
    p.w((-0.3, -0.33, 0.0), (0.34, -0.22, 0.025), PALE)
    p.w((-0.2, -0.27, 0.025), (0.42, -0.17, 0.05), MID)
    p.stop((-0.72, -0.3, 0), (0.72, 0.3, 1.0))
    p.at('look', (0, -0.2, 0.8), (0, -0.95, 0))


@piece('drawingBoard', 1.3, 0.6)
def _(p):  # a wide board leaning on its frame, a blank sheet, a rule and a bow of cane to draw curves by, a pot of brushes
    M = T(0, -0.1, 0.72) @ tilt(-28)
    p.w((-0.62, -0.03, -0.02), (0.62, 0.0, 0.86), PALE, M)
    p.w((-0.62, -0.09, -0.05), (0.62, 0.0, -0.01), DARK, M)
    p.b((-0.54, -0.036, 0.05), (0.54, -0.03, 0.8), flat('sheete2d8bf', PAPER), M)
    p.w((-0.42, -0.05, 0.12), (0.4, -0.036, 0.15), MID, M)  # the rule; the sheet itself is blank
    p.m.tube([(tuple(M @ Vector((-0.3 + 0.1 * i, -0.055, 0.2 + 0.09 * math.sin(math.pi * i / 6)))), 0.009) for i in range(7)], dot(CANE), n=5, cap_start=True, cap_end=True)
    for s in (-1, 1):
        p.m.strut((s * 0.5, -0.16, 0), (s * 0.5, -0.1, 0.74), 0.055, 0.045, wood(OLD)['Z'])
        p.m.strut((s * 0.5, 0.26, 0), (s * 0.5, 0.22, 1.32), 0.055, 0.045, wood(OLD)['Z'])
        p.w((s * 0.5 - 0.02, -0.15, 0.24), (s * 0.5 + 0.02, 0.25, 0.29), OLD)
    p.w((-0.5, 0.21, 1.26), (0.5, 0.25, 1.31), OLD)
    p.w((-0.52, -0.14, 0.5), (0.52, 0.24, 0.53), MID)
    p.turn((0.34, 0.02, 0.53), [(0, 0), (0.05, 0), (0.055, 0.11), (0.045, 0.11), (0, 0.09)], flat('jar3f4a52', '#3f4a52'), n=8)
    p.stop((-0.6, -0.2, 0), (0.6, 0.29, 1.4))
    p.at('work', (0, -0.15, 1.1), (0, -0.85, 0))


def _fish(p, x, y, z, long, a=0.0, up=False, tone='#9fb0b4', belly='#d9dcd4'):
    """One fish lying on its side (or hung by the tail, `up`)."""
    M = T(x, y, z, a) @ (Matrix.Rotation(-math.pi / 2, 4, 'Y') if up else Matrix())
    q = long
    p.m.tube([(tuple(M @ Vector((-0.5 * q + q * t, 0, 0))), r * q) for t, r in ((0, 0.015), (0.1, 0.07), (0.3, 0.105), (0.6, 0.075), (0.82, 0.025), (0.86, 0.02))], flat('fish' + tone.lstrip('#'), tone), n=6, side_ref=(0, 0, 1) if not up else (0, 1, 0), cap_start=True)
    p.sheet([tuple(M @ Vector(v)) for v in ((0.34 * q, 0, 0), (0.5 * q, 0.1 * q, 0.0), (0.45 * q, 0, 0), (0.5 * q, -0.1 * q, 0.0))], flat('fishTail', '#6f8388'), [(0, 1, 2), (0, 2, 3)])


@piece('fishSlab', 1.5, 0.7)
def _(p):  # a sloping slab of wet stone, the morning's catch in rows on it, a board to cut on, a tub under the drip
    slab = flat('wetSlab', '#7f8c90')
    M = T(0, 0, 0.74) @ tilt(9)
    p.b((-0.74, -0.34, 0.0), (0.74, 0.34, 0.07), slab, M)
    for s in (-1, 1):
        p.w((s * 0.74 - 0.03, -0.36, 0.0), (s * 0.74 + 0.0, 0.36, 0.11), DARK, M)
    for x in (-0.6, 0.6):
        for y, h in ((-0.24, 0.7), (0.24, 0.78)):
            p.w((x - 0.045, y - 0.045, 0), (x + 0.045, y + 0.045, h), DARK)
        p.w((x - 0.025, -0.24, 0.2), (x + 0.025, 0.24, 0.26), DARK)
    tones = ('#9fb0b4', '#b08a78', '#7f95a8')
    for r in range(2):
        for k in range(5):
            x, y = -0.6 + 0.2 * k, 0.17 - 0.29 * r
            q = M @ Vector((x, y, 0.105))
            _fish(p, q.x, q.y, q.z, 0.27 + 0.03 * ((k + r) % 3), 90 + p.rnd.uniform(-6, 6), tone=tones[(k + r) % 3])
    N = M @ T(0.52, -0.05, 0.07)
    p.w((-0.16, -0.24, 0), (0.18, 0.22, 0.03), PALE, N)
    p.b((-0.09, -0.02, 0.03), (0.1, 0.05, 0.036), flat('blade', '#b9c0c2'), N)
    p.rod((0.1, 0.015, 0.036), (0.17, 0.015, 0.036), 0.013, hexcol=DARK, M=N)
    p.turn((-0.2, -0.05, 0), [(0, 0), (0.19, 0), (0.22, 0.26), (0.2, 0.26), (0.175, 0.04), (0, 0.04)], wood(OLD)['Z'], n=12)
    p.m.lathe([(0.195, 0.2), (0, 0.2)], water(), n=12, M=T(-0.2, -0.05), hint=(0, 0, 1))
    p.stop((-0.75, -0.35, 0), (0.75, 0.35, 0.85))
    p.at('work', (0.5, -0.1, 0.85), (0.4, -0.95, 0))


@piece('fishWall', 1.4, 0.35)
def _(p):  # split fish, eels and squid on hooks from two bars against a boarded back
    p.b((-0.7, 0.1, 0.55), (0.7, 0.15, 2.05), P.planked('#6b5a47', 0.2))
    for x in (-0.62, 0.62):
        p.w((x - 0.035, 0.05, 0), (x + 0.035, 0.17, 2.1), DARK)
    for z in (1.9, 1.28):
        p.w((-0.68, -0.05, z), (0.68, 0.0, z + 0.05), OLD)
        for x in (-0.62, 0.62):
            p.w((x - 0.02, -0.02, z + 0.005), (x + 0.02, 0.1, z + 0.045), OLD)
    for r, z in enumerate((1.9, 1.28)):
        for k in range(7):
            x, kind = -0.54 + 0.18 * k, (k * 3 + r) % 4
            p.rod((x, -0.03, z + 0.02), (x, -0.045, z - 0.06), 0.004, dot(IRON), n=4)
            if kind == 0:  # split and dried flat
                y, c = -0.05, flat('driedFish', '#c4a57a')
                p.sheet([(x - 0.02, y, z - 0.05), (x + 0.02, y, z - 0.05), (x + 0.075, y - 0.012, z - 0.2), (x + 0.05, y, z - 0.4), (x, y + 0.01, z - 0.47), (x - 0.05, y, z - 0.4), (x - 0.075, y - 0.012, z - 0.2)], c)
            elif kind == 1:
                p.m.tube([((x + 0.02 * math.sin(3 * t), -0.05, z - 0.06 - 0.48 * t), 0.02 * (1 - 0.7 * t)) for t in (0, 0.2, 0.4, 0.6, 0.8, 1)], flat('eel', '#4b5248'), n=6, cap_start=True, cap_end=True)
            elif kind == 2:
                _fish(p, x, -0.05, z - 0.24, 0.36, 0, up=True, tone='#9fb0b4')
            else:
                c = flat('squid', '#c9a49a')
                p.m.lathe([(0, 0), (0.045, -0.06), (0.05, -0.17), (0.03, -0.22), (0, -0.22)], c, n=7, M=Matrix.Translation((x, -0.05, z - 0.05)) @ Matrix.Diagonal((1, 0.5, 1, 1)))
                for j in range(4):
                    p.rod((x - 0.024 + 0.016 * j, -0.05, z - 0.26), (x - 0.036 + 0.024 * j, -0.05, z - 0.42), 0.006, c, n=4)
    p.stop((-0.7, -0.08, 0), (0.7, 0.17, 2.1))
    p.at('look', (0, -0.05, 1.5), (0, -0.85, 0))


@piece('mooringRopes', 1.3, 0.35)
def _(p):  # coils on pegs, thick to thin, and a row of knots tied for whoever wants to learn them
    p.w((-0.65, 0.08, 0.6), (0.65, 0.13, 2.0), OLD)
    for x in (-0.56, 0.56):
        p.w((x - 0.035, 0.05, 0), (x + 0.035, 0.16, 2.06), DARK)
    for k, (x, r, t, n) in enumerate(((-0.43, 0.19, 0.03, 4), (0.0, 0.17, 0.024, 4), (0.42, 0.15, 0.018, 5))):
        p.rod((x, 0.09, 1.74), (x, -0.1, 1.77), 0.018, hexcol=PALE)
        c = dot((ROPE, '#8f7a55', '#c9b68a')[k])
        for j in range(n):
            q = r * (1 - 0.06 * (j % 3))
            M = Matrix.Translation((x, 0.055 - 0.032 * j, 1.75 - q * 1.18)) @ tilt(90) @ Matrix.Diagonal((0.86, 1.18, 1, 1))
            p.m.lathe([(q - t, 0), (q, -t), (q + t, 0), (q, t)], c, n=14, M=M, loop=True)
        p.rope([(x + r * 0.5, -0.02, 1.4), (x + r * 0.62, -0.03, 1.2), (x + r * 0.5, -0.02, 1.08)], t * 0.9, c)
    p.w((-0.6, 0.03, 0.72), (0.6, 0.08, 0.98), PALE)
    for k in range(5):  # knots: two loops through each other, each another way
        x = -0.46 + 0.23 * k
        for s in (-1, 1):
            M = Matrix.Translation((x + s * 0.028, 0.012, 0.85)) @ tilt(90 + s * 18) @ T(0, 0, 0, 40 * k) @ Matrix.Diagonal((1.35 if k % 2 else 0.9, 0.8, 1, 1))
            p.m.lathe([(0.034, 0), (0.044, -0.01), (0.054, 0), (0.044, 0.01)], dot(ROPE), n=9, M=M, loop=True)
        p.rope([(x - 0.09, 0.02, 0.89), (x - 0.03, 0.012, 0.86), (x + 0.03, 0.012, 0.84), (x + 0.09, 0.02, 0.8)], 0.01)
    p.stop((-0.65, -0.1, 0), (0.65, 0.16, 2.06))
    p.at('look', (0, 0, 0.85), (0, -0.8, 0))


@piece('roadMap', 1.4, 0.35)
def _(p):  # a hide on a frame: rivers as cords and roads as stitches, a peg where a caravan is
    for x in (-0.64, 0.64):
        p.w((x - 0.035, 0.02, 0), (x + 0.035, 0.1, 2.05), DARK)
        p.w((x - 0.035, -0.15, 0), (x + 0.035, 0.17, 0.07), DARK)
    for z in (0.75, 1.93):
        p.w((-0.68, 0.03, z), (0.68, 0.09, z + 0.06), DARK)
    hide = flat('mapHide', '#c9b38a')
    v = [(-0.55, 0.05, 0.86), (0.0, 0.05, 0.9), (0.55, 0.05, 0.85), (0.58, 0.05, 1.4), (0.54, 0.05, 1.89), (0.05, 0.05, 1.85), (-0.52, 0.05, 1.88), (-0.58, 0.05, 1.35)]
    p.sheet(v, hide)
    for q in v:  # laced to the frame
        d = Vector((q[0] * 1.1, 0.05, 1.37 + (q[2] - 1.37) * 1.12))
        p.rope([q, tuple(d)], 0.006)
    line = lambda pts, r, c: p.m.tube([((x, 0.04, z), r) for x, z in pts], dot(c), n=4, smooth=False)
    line([(-0.5, 1.7), (-0.3, 1.55), (-0.18, 1.3), (0.05, 1.22), (0.2, 1.02), (0.45, 0.92)], 0.009, '#4f7a92')
    line([(-0.18, 1.3), (0.12, 1.5), (0.2, 1.75)], 0.006, '#4f7a92')
    if p.lod == 0:
        for a, b in (((-0.45, 1.0), (-0.1, 1.12)), ((-0.1, 1.12), (0.1, 1.38)), ((0.1, 1.38), (0.46, 1.5)), ((0.1, 1.38), (-0.1, 1.72))):
            for k in range(6):
                t0, t1 = k / 6, (k + 0.6) / 6
                line([(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in (t0, t1)], 0.005, RED)
    for x, z, c in ((-0.45, 1.0, RED), (0.1, 1.38, '#c9a24a'), (0.46, 1.5, '#3f6a8c'), (-0.1, 1.72, '#5d6b4a')):
        p.rod((x, 0.05, z), (x, -0.03, z + 0.01), 0.012, dot(c), n=6)
        p.ball((x, -0.035, z + 0.01), 0.022, dot(c), n=6, rings=4)
    p.stop((-0.68, -0.05, 0), (0.68, 0.12, 2.05))
    p.at('look', (0, 0.05, 1.4), (0, -0.9, 0))


@piece('pigeonholes', 1.4, 0.45)
def _(p):  # six by five open holes with rolls and folded letters, some empty, one with a pigeon's straw in it and a feather
    p.w((-0.7, 0.16, 0.0), (0.7, 0.2, 1.95), OLD)
    for x in (-0.7, 0.66):
        p.w((x, -0.18, 0), (x + 0.04, 0.16, 1.95), DARK)
    p.w((-0.73, -0.21, 1.93), (0.73, 0.21, 1.98), DARK)
    p.w((-0.66, -0.16, 0.0), (0.66, 0.16, 0.36), MID)
    for x in (-0.33, 0.33):
        p.w((x - 0.3, -0.175, 0.05), (x + 0.3, -0.16, 0.32), OLD)
        p.b((x - 0.03, -0.19, 0.18), (x + 0.03, -0.175, 0.2), dot(IRON))
    for r in range(6):
        p.w((-0.66, -0.17, 0.36 + 0.262 * r), (0.66, 0.16, 0.38 + 0.262 * r), MID)
    for k in range(1, 6):
        x = -0.66 + 0.22 * k
        p.w((x - 0.01, -0.165, 0.36), (x + 0.01, 0.16, 1.93), MID)
    pap = [flat('sheete2d8bf', PAPER), flat('sheetd8d2c0', '#d8d2c0'), flat('sheetc9b68a', '#c9b68a')]
    for r in range(6):
        for k in range(6):
            x, z, what = -0.55 + 0.22 * k, 0.38 + 0.262 * r, (r * 4 + k * 7) % 6
            if (r, k) == (3, 4):
                p.turn((x, -0.02, z), [(0.09, 0), (0.1, 0.05), (0.06, 0.03), (0, 0.02)], dot('#c9b06a'), n=8)
                p.sheet([(x - 0.02, -0.19, z + 0.03), (x + 0.0, -0.12, z + 0.05), (x + 0.07, -0.1, z + 0.045), (x + 0.03, -0.17, z + 0.03)], dot('#d9dcd8'))
            elif what < 3:
                for j in range(what + 1):
                    p.rod((x - 0.05 + 0.05 * j, 0.1, z + 0.03 + 0.045 * (j == 1)), (x - 0.05 + 0.05 * j, -0.15, z + 0.03 + 0.045 * (j == 1)), 0.024, pap[(r + j) % 3], n=7)
            elif what < 5:
                p.b((x - 0.075, -0.13, z), (x + 0.07, 0.1, z + 0.025), pap[(k + r) % 3])
                p.b((x - 0.06, -0.14, z + 0.025), (x + 0.075, 0.08, z + 0.05), pap[(k + r + 1) % 3])
    p.stop((-0.72, -0.2, 0), (0.72, 0.2, 1.98))
    p.at('look', (0, -0.18, 1.3), (0, -0.85, 0))


@piece('townModel', 1.5, 1.0)
def _(p):  # the town in wood on a low table: a street, a river, thirty roofs, a tower, and one plot left bare
    p.w((-0.75, -0.5, 0.42), (0.75, 0.5, 0.5), OLD)
    p.legs(-0.72, 0.72, -0.47, 0.47, 0, 0.42, 0.045, OLD)
    p.b((-0.71, -0.46, 0.5), (0.71, 0.46, 0.512), flat('modelGround', '#a89a72'), skip=('bottom',))
    p.b((-0.71, -0.06, 0.512), (0.71, 0.0, 0.515), flat('modelStreet', '#cfc3a2'), skip=('bottom',))
    v = [(-0.71 + 1.42 * i / 8, 0.24 + 0.05 * math.sin(1.1 * i) + s * 0.035, 0.516) for s in (-1, 1) for i in range(9)]
    p.m.add(v, [(i, i + 1, 10 + i, 9 + i) for i in range(8)], flat('modelRiver', '#5f8a9c'), smooth=False, hint=(0, 0, 1))
    walls, tops = wood(PALE)['Z'], flat('modelRoof', '#6f5a48')
    def house(x, y, w, d, h, a=0.0, roof=tops):
        M = T(x, y, 0.512, a)
        p.b((-w / 2, -d / 2, 0), (w / 2, d / 2, h), walls, M, skip=('bottom', 'top'))
        q, e, t = w / 2 + 0.012, d / 2 + 0.018, h + 0.45 * d
        p.m.add([(-q, -e, h - 0.005), (q, -e, h - 0.005), (q, e, h - 0.005), (-q, e, h - 0.005), (-q, 0, t), (q, 0, t)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4), (0, 3, 2, 1)], roof, smooth=False, M=M)
    for row, y in enumerate((-0.37, -0.24, -0.12, 0.06, 0.155, 0.38)):
        x = -0.64
        k = 0
        while x < 0.62:
            w = 0.09 + 0.05 * ((k * 5 + row * 3) % 4) / 3
            if not (row == 1 and 0.18 < x < 0.42) and not (row == 5 and abs(x + 0.2) < 0.14) and not (row in (3, 4) and abs(x - 0.5) < 0.1):
                house(x + w / 2, y, w, 0.07 + 0.02 * ((k + row) % 2), 0.045 + 0.02 * ((k * 3 + row) % 3 == 0), 0)
            x += w + 0.05 + 0.05 * ((k * 7 + row) % 3 == 0)
            k += 1
    p.b((0.19, -0.29, 0.512), (0.4, -0.19, 0.516), flat('modelStreet', '#cfc3a2'))
    for x, y in ((0.19, -0.29), (0.4, -0.29), (0.4, -0.19), (0.19, -0.19)):
        p.rod((x, y, 0.512), (x, y, 0.56), 0.005, dot(RED), n=4)
    for k in range(3):  # the tower
        house(-0.2, 0.36, 0.13 - 0.03 * k, 0.13 - 0.03 * k, 0.07 + 0.075 * k, roof=flat('modelRoofRed', '#8f4a3c'))
    p.stop((-0.75, -0.5, 0), (0.75, 0.5, 0.56))
    p.at('look', (0.3, -0.24, 0.55), (0.2, -1.05, 0))


@piece('sandTray', 1.2, 0.7)
def _(p):  # raked sand in a tray on legs, lines and stones laid out in it, four little flags at its corners
    for lo, hi in (((-0.6, -0.35, 0.68), (0.6, -0.31, 0.82)), ((-0.6, 0.31, 0.68), (0.6, 0.35, 0.82)), ((-0.6, -0.31, 0.68), (-0.56, 0.31, 0.82)), ((0.56, -0.31, 0.68), (0.6, 0.31, 0.82))):
        p.w(lo, hi, OLD)
    p.legs(-0.58, 0.58, -0.33, 0.33, 0, 0.68, 0.04, OLD)
    for y in (-0.27, 0.27):
        p.w((-0.54, y - 0.02, 0.16), (0.54, y + 0.02, 0.21), OLD)
    sand, dark = flat('traySand', '#cdb98c'), flat('traySandDark', '#a8936a')
    p.b((-0.56, -0.31, 0.7), (0.56, 0.31, 0.76), sand, skip=())
    for q in (0.25, 0.17, 0.09):
        p.m.lathe([(q, 0), (q + 0.012, 0.007), (q + 0.024, 0)], sand, n=20, M=Matrix.Translation((0, 0, 0.7605)), smooth=False, hint=(0, 0, 1))
        p.m.lathe([(q - 0.006, 0.0006), (q, 0.0006)], dark, n=20, M=Matrix.Translation((0, 0, 0.7605)), hint=(0, 0, 1))
    for k in range(5):
        a = math.radians(90 + 72 * k)
        p.boulder((0.262 * math.cos(a), 0.262 * math.sin(a), 0.775), (0.028, 0.024, 0.022), n=6)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y, c = sx * 0.47, sy * 0.23, ('#a8322a', '#3f6a8c', '#c9a24a', '#5d6b4a')[(sx > 0) * 2 + (sy > 0)]
            p.rod((x, y, 0.75), (x, y, 1.02), 0.007, hexcol=PALE, n=5)
            p.sheet([(x, y, 1.01), (x + 0.11, y - 0.01, 0.985), (x, y, 0.93)], cloth(c))
    p.rod((0.3, -0.28, 0.768), (0.5, -0.05, 0.775), 0.009, hexcol=PALE)
    p.stop((-0.6, -0.35, 0), (0.6, 0.35, 0.82))
    p.at('work', (0, -0.1, 0.78), (0, -0.9, 0))


@piece('vatRow', 1.5, 0.6)
def _(p):  # three clay vats to the hip, lids of straw and cloth tied down, a dipper across the middle one
    clays = ('#6f4a34', '#7d5640', '#5f4332')
    for k, x in enumerate((-0.49, 0.0, 0.49)):
        c = flat('vat' + clays[k].lstrip('#'), clays[k])
        h = (0.86, 0.92, 0.84)[k]
        p.turn((x, 0, 0), [(0, 0), (0.14, 0), (0.22, h * 0.3), (0.245, h * 0.6), (0.2, h * 0.88), (0.17, h * 0.93), (0.19, h), (0.16, h), (0, h * 0.94)], c, n=16)
        p.m.lathe([(0.235, h * 0.52), (0.255, h * 0.55), (0.235, h * 0.58)], c, n=16, M=T(x))
        if k != 1:
            p.turn((x, 0, h), [(0.215, -0.06), (0.21, 0.0), (0.15, 0.05), (0, 0.075)], cloth(('#8f4a3c', '', '#c2b28a')[k]), n=14, hint=lambda q, x=x, h=h: Vector((q.x - x, q.y, q.z - h + 0.2)))
            p.m.lathe([(0.2, h - 0.055), (0.212, h - 0.045), (0.2, h - 0.035)], dot(ROPE), n=14, M=T(x), hint=lambda q, x=x: Vector((q.x - x, q.y, 0.01)))
        else:
            p.m.lathe([(0.205, 0), (0.205, 0.03), (0.03, 0.045), (0.03, 0.08), (0, 0.08)], wood(PALE)['X'], n=14, M=T(x, 0, h), smooth=False)
    p.rod((-0.12, -0.16, 0.97), (0.3, 0.1, 0.96), 0.011, hexcol=PALE)
    p.bowl((-0.16, -0.19, 0.93), 0.055, wood(PALE)['X'], n=8)
    p.w((-0.74, -0.27, 0), (0.74, 0.27, 0.03), OLD)
    p.stop((-0.75, -0.26, 0), (0.75, 0.26, 0.95))
    p.at('look', (0, -0.1, 0.95), (0, -0.85, 0))


@piece('toolWall', 1.4, 0.35)
def _(p):  # the barn's: hoe, rake, fork, sickle, flail and a yoke on their pegs, a whetstone in its pocket
    p.b((-0.7, 0.12, 0.35), (0.7, 0.165, 2.1), P.planked('#7d6145', 0.23))
    for x in (-0.6, 0.6):
        p.w((x - 0.035, 0.08, 0), (x + 0.035, 0.17, 2.12), DARK)
    fe = flat('cageIron', '#4a4845')
    for z in (1.82, 0.8):
        p.w((-0.68, 0.07, z - 0.03), (0.68, 0.12, z + 0.04), OLD)
    pegs = [(-0.55, 1.82), (-0.33, 1.82), (-0.11, 1.82), (0.1, 1.82), (0.3, 1.82), (0.52, 1.82)]
    for x, z in pegs:
        p.rod((x - 0.03, 0.08, z), (x - 0.03, -0.03, z + 0.03), 0.012, hexcol=PALE)
    stick = lambda x, z0, z1: p.rod((x, 0.0, z0), (x, 0.03, z1), 0.016, hexcol=PALE)
    stick(-0.55, 0.45, 2.0), p.b((-0.63, -0.16, 1.93), (-0.47, 0.03, 1.95), fe)  # hoe
    stick(-0.33, 0.45, 1.98), p.w((-0.45, -0.02, 1.94), (-0.21, 0.02, 1.98), OLD)  # rake
    for k in range(6):
        p.rod((-0.43 + 0.04 * k, 0.0, 1.95), (-0.43 + 0.04 * k, -0.1, 1.93), 0.007, hexcol=DARK, n=4)
    stick(-0.11, 0.45, 1.72)  # fork
    for s in (-1, 0, 1):
        p.rope([(-0.11, 0.02, 1.7), (-0.11 + 0.055 * s, 0.01, 1.76), (-0.11 + 0.065 * s, -0.02, 2.02)], 0.009, fe)
    p.rod((0.1, 0.02, 1.35), (0.1, 0.03, 1.62), 0.017, hexcol=PALE)  # sickle
    arc = [(0.1 + 0.15 - 0.15 * math.cos(a), 1.62 + 0.17 * math.sin(a)) for a in (0, 0.45, 0.9, 1.4, 1.9, 2.4)]
    p.sheet([(x, 0.015, z) for x, z in arc] + [(0.25 - (0.25 - x) * 0.72, 0.015, 1.62 + (z - 1.62) * 0.72) for x, z in reversed(arc)], fe, [(i, i + 1, 10 - i, 11 - i) for i in range(5)])
    stick(0.3, 0.7, 1.95), p.rope([(0.3, 0.03, 1.95), (0.35, 0.0, 1.99), (0.39, -0.01, 1.92)], 0.008), p.rod((0.39, -0.01, 1.92), (0.41, 0.0, 1.45), 0.02, hexcol=MID)  # flail
    p.m.tube([((0.5 * t / 6, -0.01, 1.0 + 0.09 * abs(math.sin(math.pi * t / 6))), 0.032) for t in range(-6, 7)], wood(MID)['X'], n=6, cap_start=True, cap_end=True)  # the yoke
    for x in (-0.3, 0.3):
        p.rod((x, 0.09, 1.02), (x, -0.06, 1.0), 0.014, hexcol=PALE)
    p.w((0.44, 0.03, 0.62), (0.6, 0.12, 0.82), OLD)
    p.b((0.47, 0.05, 0.78), (0.57, 0.09, 0.9), flat('gritstone', '#9a8f7a'))
    p.stop((-0.7, -0.05, 0), (0.7, 0.17, 2.12))
    p.at('stand', (0, 0, 1.6), (0, -0.85, 0))


BUILDINGS = PIECES
