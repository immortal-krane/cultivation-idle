"""Inside the Returning Lamp Soul Sect's houses (lampsect.py): the rooms of the four one can enter in the first stage.

  the Hall of Names   below, the great stele, the bowl where a mourner lights a lamp, walls of lamps, the registrar's table, and
                      behind them the rolls; above, round an opening one looks down through, the copyists and the lamp's keeper
  the mourners' inn   the common room with its fire and the host's counter, a corner of cold lamps, the kitchen; five rooms above
  the needle house    where an elder receives, reads and brews tea; and the bedroom over it
  the incense house   grinding, rolling and drying in one room, with the furnace the incense is cooked on

What one can USE has a name of its own that never changes (`use`): a verb, where it is, where one stands to it and the way one
then looks, as docs/world-plan/technical.md asks ("Thing in a room"). They are kept in `r.things`; rooms.inside does not write
them into kit.json yet (docs/world-plan/lampsect-kit.md says which line that takes).

This file is not named in_*.py on purpose: the shared kit's build takes every in_*.py by itself, and NOBODY HAS SEEN THESE ROOMS.
To let one in, once it has been looked at: a file in_<name>.py beside this with `from lamprooms import INN as HOUSE`.
The rooms wear only colours the shared sheet has, as every room does.
"""
import math

from mathutils import Matrix, Vector

import lampsect as LS
import parts as P
from furniture import (altar, bed, books, cabinet, chest, desk, lamp, lamp_stand, mat, pot, rack, rug, shift, stores,
                       stove, table, tea_things, vat)
from insides import House, roof_end, storey_windows
from sectpieces import (SLATE, banner, bench, cauldron, censer, counter, cushion, drawers, pillar)

GLOW, CLAY, COLD, INK, STONE = 'lanternPaperffcf7a', 'kitBronze', 'flat7b786f', 'flat3d3a36', 'flat75807f'
PAPER, WARM = 'flate6dcc6', '#ffcf7a'


class Lamp(House):
    """A house of the sect: its doors hang in black timber, and an inn's rooms are let by the night."""
    def __init__(self, name, kind=''):
        super().__init__(name, 'lampsect', frame='timber2a2528')
        self.kind = kind

    def opened(self, spec, lod=0):
        m, sk = super().opened(spec, lod)
        for q in sk.get('insides', ()) if self.kind else ():
            q['kind'] = self.kind
        return m, sk


def use(r, name, verb, M, at=(0.0, 0.0, 0.8), stand=(0.0, -0.85), look=180):
    """Something here can be used, in its piece's own frame: `at` the thing, `stand` where the feet go, `look` the way one faces
    (180: toward the piece's back, for a piece one stands in front of)."""
    if not hasattr(r, 'things'):
        r.things = []
    p, q, d = M @ Vector(at), M @ Vector((*stand, 0.0)), M.to_3x3() @ Vector((math.sin(math.radians(look)), -math.cos(math.radians(look)), 0))
    r.things.append({'id': name, 'verb': verb, 'at': [round(v, 3) for v in p], 'stand': [round(v, 3) for v in q], 'face': round(math.degrees(math.atan2(d.x, -d.y)), 1)})


# -- the sect's own furniture, in the kits' materials ----------------------------------------------------------------------

def cup(r, M, lit, s=1.0):
    """An oil lamp: a clay cup, its flame or its cold wick."""
    N = M @ Matrix.Scale(s, 4)
    r.m.lathe([(0, 0), (0.055, 0), (0.085, 0.06), (0, 0.05)], mat(CLAY if lit else COLD), n=6, M=N, smooth=False)
    if lit:
        r.m.lathe([(0.03, 0.05), (0.038, 0.1), (0, 0.2)], mat(GLOW), n=5, M=N, hint=lambda c, o=N.translation: Vector((c.x - o.x, c.y - o.y, 0.05)))
    else:
        r.m.box((-0.008, -0.008, 0.05), (0.008, 0.008, 0.1), mat(INK), M=N, skip=('bottom',))


def niches(r, M, w, rows=4, lit=0.92, z0=0.55):
    """A wall of lamps, as in the galleries: a lamp in every place, a name on paper under it. One of them gives light to the room."""
    t, deep = r.dark, 0.3
    n, top = max(1, int((w - 0.2) / LS.STEP)), z0 + rows * LS.ROW
    r.m.box((-w / 2, -0.03, 0), (w / 2, 0, top), t['X'], M=M, skip=('bottom',))
    r.m.box((-w / 2, -deep, 0), (w / 2, -0.03, z0 - 0.14), t['X'], M=M, skip=('bottom',))
    for k in range(rows + 1):
        r.m.box((-w / 2, -deep, z0 + k * LS.ROW - 0.05), (w / 2, -0.03, z0 + k * LS.ROW), t['X'], M=M)
    for s in (-1, 1):
        r.m.box((s * (w / 2 - 0.03) - 0.03, -deep - 0.02, 0), (s * (w / 2 - 0.03) + 0.03, 0, top + 0.06), t['Z'], M=M, skip=('bottom',))
    for k in range(rows):
        for i in range(n):
            x, z = (i + 0.5 - n / 2) * LS.STEP, z0 + k * LS.ROW
            cup(r, shift(M, x, -0.16, z), r.rnd.random() < lit)
            r.m.box((x - 0.05, -deep - 0.008, z - 0.13), (x + 0.05, -deep, z - 0.012), mat(PAPER), M=M)
    r.solid(M, (-w / 2, -deep - 0.02, 0), (w / 2, 0, top))
    p = M @ Vector((0, -0.9, 1.7))
    r.light(p.x, p.y, p.z, 4.5)


def stele(r, M, w=1.8, h=3.2):
    """The slab the names are cut in, on a worn foot. Lines are still missing."""
    dark, cut, t = mat('flat4a4d4c'), mat('flatc4b899'), 0.17
    r.m.box((-w * 0.62, -0.42, 0), (w * 0.62, 0.42, 0.3), mat(STONE), M=M, skip=('bottom',))
    r.m.box((-w / 2, -t, 0.3), (w / 2, t, h), dark, M=M, skip=('bottom',))
    r.m.box((-w / 2 - 0.06, -t - 0.06, h), (w / 2 + 0.06, t + 0.06, h + 0.16), mat(STONE), M=M)
    n = int(w / 0.24)
    for c in range(n):
        x, z = (c + 0.5 - n / 2) * w * 0.94 / n, h - 0.2
        while z > 0.62:
            long = r.rnd.uniform(0.2, 0.36)
            if r.rnd.random() < 0.88:
                r.m.box((x - 0.03, -t - 0.006, max(0.45, z - long)), (x + 0.03, -t, z), cut, M=M)
            z -= long + 0.1
    r.solid(M, (-w * 0.62, -0.42, 0), (w * 0.62, 0.42, h + 0.16))


def bowl(r, M):
    """The bowl of oil all lamps here are filled from and lit at: bronze, on a stone foot, small lamps set round its rim."""
    r.m.lathe([(0, 0), (0.62, 0), (0.62, 0.14), (0.3, 0.2), (0.24, 0.5), (0.3, 0.58), (0, 0.58)], mat(STONE), n=16, M=M, smooth=False)
    r.m.lathe([(0.2, 0.58), (0.55, 0.72), (0.68, 0.92), (0.62, 0.92), (0.5, 0.8), (0, 0.78)], mat('kitBronze'), n=18, M=M)
    r.m.lathe([(0, 0.86), (0.58, 0.86)], mat('vatWater'), n=18, M=M, hint=(0, 0, 1))
    r.m.lathe([(0.1, 0.86), (0.13, 1.0), (0.07, 1.16), (0, 1.3)], mat(GLOW), n=9, M=M, hint=lambda c, o=M.translation: Vector((c.x - o.x, c.y - o.y, 0.1)))
    for k in range(8):
        a = math.pi * 2 * (k + 0.5) / 8
        cup(r, shift(M, 0.5 * math.cos(a), 0.5 * math.sin(a), 0.14), k % 4 != 1, 0.9)
    r.solid(M, (-0.64, -0.64, 0), (0.64, 0.64, 1.0))
    p = M @ Vector((0, 0, 1.5))
    r.light(p.x, p.y, p.z, 6.5)


def standing(r, M):
    """A standing lamp nobody walks through (the shared one stops nobody)."""
    lamp_stand(r, M)
    r.solid(M, (-0.14, -0.14, 0), (0.14, 0.14, 1.4))


def rolls(r, M, w):
    """A shelf of name rolls."""
    books(r, M, w=w, h=2.1)


def incense_tray(r, M, w=1.5):
    """A drying rack: trays one over another, sticks laid close on each."""
    for sx in (-1, 1):
        for y in (-0.24, 0.24):
            r.m.box((sx * w / 2 - 0.03, y - 0.03, 0), (sx * w / 2 + 0.03, y + 0.03, 1.9), r.brown['Z'], M=M, skip=('bottom',))
    for k in range(5):
        z = 0.35 + 0.36 * k
        r.m.box((-w / 2, -0.26, z), (w / 2, 0.26, z + 0.03), r.dark['X'], M=M)
        n = int(w / 0.1)
        for i in range(n):
            x = -w / 2 + w * (i + 0.5) / n
            r.m.box((x - 0.014, -0.23, z + 0.03), (x + 0.014, 0.23, z + 0.05), mat(('flat7a5a3a', 'flat6b2f2a', 'flat7a6a4a')[(i // 5 + k) % 3]), M=M, skip=('bottom',))
    r.solid(M, (-w / 2 - 0.03, -0.27, 0), (w / 2 + 0.03, 0.27, 1.9))


def quern(r, M):
    """The stone the herbs are ground on, on a block of wood."""
    r.m.box((-0.42, -0.42, 0), (0.42, 0.42, 0.5), mat('planked7d6145_0.34'), M=M, skip=('bottom',))
    r.m.lathe([(0, 0.5), (0.4, 0.5), (0.42, 0.62), (0.34, 0.62), (0.3, 0.57), (0, 0.57)], mat(STONE), n=16, M=M, smooth=False)
    r.m.lathe([(0, 0.57), (0.25, 0.57), (0.25, 0.74), (0, 0.76)], mat('flata9a69c'), n=14, M=M, smooth=False)
    P.pole(r.m, M @ Vector((0.16, 0, 0.72)), M @ Vector((0.16, 0, 0.96)), 0.03, r.brown['Z'], n=6)
    r.solid(M, (-0.42, -0.42, 0), (0.42, 0.42, 0.8))


# -- the Hall of Names -----------------------------------------------------------------------------------------------------------

G, (AX, AY), (BX, BY), CY = LS.HALL['ground'], LS.HALL['low'], LS.HALL['high'], LS.HALL['at'][1]
LOFT = roof_end(G + LS.HALL['walls'], AY, *LS.HALL['skirt'], top=BY)
TOP, U = G + LS.HALL['walls'] - 0.4, LOFT - 0.4
UTOP = LOFT + LS.HALL['loft'] - 0.4
x1, y0, y1 = AX - 0.26, CY - AY + 0.26, CY + AY - 0.26
bx, b0, b1 = BX - 0.26, CY - BY + 0.26, CY + BY - 0.26
BACK, LANE, FOOT, HEAD = 3.9, (4.05, 5.4), 7.35, -0.75       # the wall behind the hall; the stair behind that, up toward -x
UP, WELL = (HEAD, 4.95, *LANE), (-1.7, 1.7, -2.05, 0.75)      # the stair's opening, and the one the lamp looks down through

HALL = h = Lamp('lampNameHall')
h.windows = storey_windows((AX, AY), 7, 5, G, LS.HALL['walls'], door='F', win=(0.7, 0.52), at=(0, CY)) + storey_windows((BX, BY), 5, 3, LOFT, LS.HALL['loft'], win=(0.7, 0.5), at=(0, CY))

h.wing('hall')
h.way_in(0.0, CY - AY, G, 1.9, 2.5, step=1.0)
h.space(-x1, x1, y0, y1, G, TOP, floor='stone', shafts=[UP, WELL])
h.shaft(*UP, TOP, U)
h.shaft(*WELL, TOP, U)
h.stairs('x', LANE, FOOT, HEAD, G, U, rails=(1,))
h.wall_x(-x1, x1, BACK, G, TOP, gaps=[(-6.6, 1.5, 2.5), (8.55, 1.5, 2.5)])

h.wing('study', entry=(-2.0, 4.7, U))
h.space(-bx, bx, b0, b1, U, UTOP, wells=[UP, WELL])
h.slab(-bx, bx, b0, b1, U, holes=[UP, WELL])
h.rails_round(*UP, U, 'L')
h.rails_round(*WELL, U, '')


def hall_below(h, r):
    z, door = G, [(0, y0 + 0.5), (0, y0 + 1.7)]
    # .. the names: the stele at the back, the bowl under the opening
    M = r.at(0, BACK - 0.7, z)
    stele(r, M, 2.4, 3.4)
    use(r, 'steleOfNames', 'read', M, at=(0, -0.2, 1.6), stand=(0, -1.0))
    M = r.at(0, -0.65, z)
    bowl(r, M)
    use(r, 'lampBowl', 'light', M, at=(0, 0, 0.95), stand=(0, -1.15))
    for x in (-1.9, 1.9):
        censer(r, r.at(x, BACK - 0.75, z), 0.9)
    use(r, 'incenseBurner', 'offer', r.at(1.9, BACK - 0.75, z), at=(0, 0, 0.9), stand=(0, -0.9))
    for k, (x, y) in enumerate(((-1.5, 1.15), (1.5, 1.15), (-2.6, -0.2), (2.6, -0.2))):  # mats to kneel on, toward the stele
        N = r.at(x, y, z + 0.012, 180)
        cushion(r, N, SLATE, look=('disciple', None, 'petitioner', None)[k], way=[*door, (-2.6 if x < 0 else 2.6, y0 + 2.4)] if k == 2 else [*door, (-3.4, y0 + 2.6), (-3.4, 0.6)] if k == 0 else ())
        use(r, f'mat{k}', 'sit', N, at=(0, 0, 0.12), stand=(0, 0), look=0)
    # .. walls of lamps down both sides
    for s in (-1, 1):
        for k, y in enumerate((-3.9, 0.1)):
            M = r.at(s * (x1 - 0.02), y, z, -90 * s)
            niches(r, M, 3.4, rows=5)
            use(r, f'lampNiche{(s > 0) * 2 + k}', 'light', M, at=(0, -0.2, 1.3), stand=(0, -0.95))
        for y in (-4.4, 2.2):
            pillar(r, r.at(s * 4.4, y, z), TOP - z, radius=0.2)
            banner(r, r.at(s * 4.4, y - 0.31, TOP - 0.45), w=0.6, h=2.1, cloth=SLATE)
        lamp(r, s * 4.4, -1.1, TOP - 0.2, drop=2.6, reach=7.0, paper=WARM)
    # .. who writes down whom you ask for
    M = r.at(6.3, -4.0, z, 0)
    desk(r, M, way=[*door, (4.4, -3.0), (6.3, -2.6)])
    r.spots[-1]['look'] = 'clerk'
    use(r, 'registrarDesk', 'ask', M, at=(0, 0, 0.8), stand=(0, -0.95))
    r.spot('stand', r.at(-6.6, -2.0, z, 90), 0, 0, 0, way=[*door, (-4.4, -3.0)], look='petitioner')
    # .. behind the wall: the rolls, and a table to open them on
    way = [*door, (-3.4, y0 + 2.6), (-6.6, 1.8), (-6.6, BACK + 1.2)]
    for k, x in enumerate((-8.2, -5.8, -3.4, -1.0, 1.4)):
        M = r.at(x, y1 - 0.2, z)
        rolls(r, M, 2.1)
        if k in (0, 2, 4):
            use(r, f'nameRolls{k // 2}', 'read', M, at=(0, -0.1, 1.3), stand=(0, -0.75))
    M = r.at(-4.4, 5.9, z, 180)
    table(r, M, w=1.8, d=0.8, only=(1,), woods=r.dark, sitters=[(1, way)])
    r.spots[-1]['look'] = 'scholar'
    use(r, 'rollTable', 'search', M, at=(0, 0, 0.8), stand=(1.45, 0), look=-90)
    standing(r, r.at(-9.2, 5.2, z))
    for x in (-5.0, 5.6):
        lamp(r, x, 6.7, TOP - 0.2, drop=2.4, reach=6.0, paper=WARM)


def hall_above(h, r):
    z, way = U, [(-2.0, 4.7), (-3.4, 4.6), (-4.2, 3.0)]
    # .. the copyists, along the left wall and the back
    for k, (x, y, f, end) in enumerate(((-5.3, 1.9, 90, (-4.6, 2.6)), (-5.3, -0.9, 90, (-4.4, -0.2)), (5.3, 1.6, -90, None))):
        M = r.at(x, y, z, f)
        desk(r, M, way=way if k == 0 else [*way, (-3.6, 0.6)] if k == 1 else [*way[:2], (-2.6, 2.4), (3.2, 2.4)])
        r.spots[-1]['look'] = 'scholar'
        use(r, f'copyDesk{k}', 'work', M, at=(0, 0, 0.8), stand=(0, -0.85))
    for x in (-3.6, 3.6):
        M = r.at(x, b0 + 0.2, z, 180)
        rolls(r, M, 2.2)
    use(r, 'oldRolls', 'read', r.at(3.6, b0 + 0.2, z, 180), at=(0, -0.1, 1.3), stand=(0, -0.75))
    M = r.at(0, b0 + 0.02, z, 180)
    niches(r, M, 3.0, rows=3)
    use(r, 'firstLamps', 'look', M, at=(0, -0.2, 1.2), stand=(0, -0.72))
    chest(r, r.at(bx - 0.35, 4.4, z, -90), w=1.1, woods=r.dark)
    r.spot('stand', r.at(2.6, 2.3, z, 0), 0, 0, 0, way=[*way[:2], (-2.6, 2.4)], look='elder')
    # .. the great lamp's foot, under the ridge: the shaft of light down to the bowl
    x, y = 0.0, -0.65
    r.m.box((x - 0.02, y - 0.02, UTOP - 0.5), (x + 0.02, y + 0.02, UTOP), mat('kitBronze'))
    r.m.lathe([(0, 0), (0.3, 0.04), (0.55, 0.22), (0.5, 0.24), (0, 0.14)], mat('kitBronze'), n=14, M=r.at(x, y, UTOP - 1.05))
    r.m.lathe([(0.32, 0.18), (0.42, 0.36), (0.26, 0.56), (0, 0.66)], mat(GLOW), n=12, M=r.at(x, y, UTOP - 1.05), hint=lambda c: Vector((c.x - x, c.y - y, 0.1)))
    r.light(x, y, UTOP - 1.3, 9.0)
    for x in (-4.8, 4.8):
        lamp(r, x, 0.6, UTOP - 0.2, drop=0.4, reach=6.0, paper=WARM)


h.furnish = [hall_below, hall_above]


# -- the mourners' inn ---------------------------------------------------------------------------------------------------------------

G1, (IX, IY), ICY = LS.INN['ground'], LS.INN['half'], LS.INN['at'][1]
F1 = G1 + LS.INN['low']
T1, U1, T2 = F1 - 0.4, F1 + 0.03, F1 + LS.INN['high'] - 0.4
i1, j0, j1 = IX - 0.26, ICY - IY + 0.26, ICY + IY - 0.26
ILANE, IFOOT, IHEAD, HALLWAY = (j1 - 1.25, j1 - 0.02), 3.0, -1.85, 2.35
IUP = (IHEAD, 1.95, *ILANE)
KITCHEN, ROOMS = 4.9, (-i1, -6.15, -2.05, 2.05, 6.15, i1)

INN = h = Lamp('mournersInn', kind='inn')
h.windows = storey_windows((IX, IY), 7, 3, G1, LS.INN['low'], door='F', win=(0.62, 0.46), at=(0, ICY)) + storey_windows((IX, IY), 7, 3, F1, LS.INN['high'], win=(0.6, 0.46), at=(0, ICY))

h.wing('hall', hours=(5, 23))
h.way_in(0.0, ICY - IY, G1, 1.9, 2.5, step=1.0)
h.space(-i1, i1, j0, j1, G1, T1, shafts=[IUP])
h.shaft(*IUP, T1, U1)
h.stairs('x', ILANE, IFOOT, IHEAD, G1, U1, rails=(-1,))
h.wall_y(j0, j1, KITCHEN, G1, T1, gaps=[(0.6, 1.3)])

h.wing('quarters', entry=(IHEAD - 0.7, sum(ILANE) / 2, U1))
h.space(-i1, i1, j0, j1, U1, T2, wells=[IUP])
h.slab(-i1, i1, j0, j1, U1, holes=[IUP])
h.rails_round(*IUP, U1, 'L')
h.wall_x(-i1, i1, HALLWAY, U1, T2, gaps=[((a + b) / 2 + (0.9 if k < 2 else -0.9 if k > 2 else 0), 1.2) for k, (a, b) in enumerate(zip(ROOMS, ROOMS[1:]))])
for x in ROOMS[1:-1]:
    h.wall_y(j0, HALLWAY, x, U1, T2)


def inn_below(h, r):
    z, door = G1, [(0, j0 + 0.5), (0, j0 + 1.7)]
    M = r.at(-6.2, 3.0, z, 0)                                    # the host, back to the wall of jars
    counter(r, M, 3.0, 'pottery')
    r.spot('keep', M, 0.3, 0.75, 0, way=[*door, (-3.6, 1.2), (-4.0, 3.9)], look='host')
    use(r, 'innCounter', 'rest', M, at=(0.3, 0, 1.0), stand=(0.3, -0.9))
    rack(r, r.at(-6.2, j1 - 0.24, z), 3.0, 'pottery')
    for k, (x, y) in enumerate(((-7.6, -0.4), (-3.2, -2.9), (2.9, -2.6))):
        M = r.at(x, y, z)
        table(r, M, w=1.2, d=1.0, only=(0, 1, 2, 3)[:4 if k else 2], sitters=[(0 if k else 1, [*door, ((-1.2, -2.6), (-1.0, -1.6), (1.2, -1.6))[0 if k == 0 else k], *([(-5.6, 0.7)] if k == 0 else [])])])
        r.spots[-1]['look'] = 'petitioner'
        tea_things(r, M)
    use(r, 'teaTable', 'sit', r.at(2.9, -2.6, z), at=(0, 0, 0.8), stand=(-1.35, 0), look=90)
    # .. the corner of cold lamps: one takes one here and carries it up the hill
    M = r.at(-i1 + 0.02, -2.9, z, 90)
    niches(r, M, 3.4, rows=3, lit=0.12)
    use(r, 'coldLampShelf', 'take', M, at=(0, -0.2, 1.1), stand=(0, -0.95))
    M = r.at(-8.6, j0 + 0.25, z, 180)
    altar(r, M)
    use(r, 'houseAltar', 'offer', M, at=(0, 0, 1.0), stand=(0, -0.85))
    rug(r, r.at(0, -1.2, z + 0.034), 2.2, 2.8, cloth='kitCloth4f6470')
    bench(r, r.at(2.8, 2.6, z), 2.2)
    use(r, 'innBench', 'sit', r.at(2.8, 2.6, z), at=(0, 0, 0.46), stand=(0, -0.6), look=0)
    for x, y in ((-6.0, 0.8), (-1.6, 1.0), (2.8, -0.6), (7.6, 0.4)):
        lamp(r, x, y, T1 - 0.2, drop=0.6, reach=6.5, paper=WARM)
    # .. the kitchen
    way = [*door, (2.6, 0.0), (KITCHEN - 0.7, 0.6), (KITCHEN + 0.9, 0.6)]
    M = r.at(7.6, j1 - 0.45, z)
    stove(r, M, w=1.8, way=[*way, (7.0, 3.0)])
    r.spots[-1]['look'] = 'host'
    use(r, 'innStove', 'cook', M, at=(0.45, 0, 0.95), stand=(0.45, -0.95))
    T = r.at(7.6, -1.6, z)
    table(r, T, w=1.8, d=0.9, seats=0)
    vat(r, r.at(5.6, j1 - 0.5, z), 1.1)
    rack(r, r.at(i1 - 0.24, 1.0, z, -90), 2.2, 'pottery')
    stores(r, r.at(7.4, j0 + 0.35, z, 180), w=2.6)


def inn_above(h, r):
    z, start = U1, [(IHEAD - 0.7, sum(ILANE) / 2), (IHEAD - 0.7, HALLWAY + 0.75)]
    M = r.at(-7.6, j1 - 0.02, z)
    niches(r, M, 2.6, rows=3, lit=0.95)
    use(r, 'guestLamps', 'light', M, at=(0, -0.2, 1.1), stand=(0, -0.95))
    for x in (-5.0, 5.2):
        lamp(r, x, 3.7, T2 - 0.05, drop=0.2, reach=6.0, paper=WARM)
    for k, (a, b) in enumerate(zip(ROOMS, ROOMS[1:])):
        mid, gate = (a + b) / 2, (a + b) / 2 + (0.9 if k < 2 else -0.9 if k > 2 else 0)
        side = 1 if k > 2 else -1                                # the bed stands away from the door
        cloth = ('kitCloth4f6470', 'kitCloth5f6e7a', 'kitCloth5d6b55', 'kitCloth4f6470', 'kitCloth7a4f5a')[k]
        way = [*start, (gate, HALLWAY + 0.75), (gate, HALLWAY - 1.0), (gate, -1.2)]
        M = r.at(mid + side * 1.15, j0 + 1.1, z, 180)
        bed(r, M, w=1.1, cloth=cloth, way=way)
        r.spots[-1]['look'] = 'petitioner' if k in (0, 3) else ''
        use(r, f'guestBed{k}', 'sleep', M, at=(0, 0, 0.6), stand=(side * 1.05, 0), look=-90 * side)
        chest(r, r.at(mid - side * 1.35, j0 + 0.3, z, 180), w=0.85, woods=r.brown)
        T = r.at(mid + side * 1.2, 1.2, z)
        table(r, T, w=0.8, d=0.8, only=(0,), woods=r.dark)
        cup(r, shift(T, 0.1, 0.15, 0.76), k % 2 == 0, 1.2)      # each guest's own lamp, until it is carried up
        lamp(r, mid, -1.6, T2 - 0.05, drop=0.2, reach=5.0, paper=WARM)


h.furnish = [inn_below, inn_above]


# -- the needle house --------------------------------------------------------------------------------------------------------------------

G2, (NX, NY), NCY = LS.NEEDLE['ground'], LS.NEEDLE['half'], LS.NEEDLE['at'][1]
F2 = G2 + LS.NEEDLE['low']
S1, V, S2 = F2 - 0.4, F2 + 0.03, F2 + LS.NEEDLE['high'] - 0.4
n1, m0, m1 = NX - 0.26, NCY - NY + 0.26, NCY + NY - 0.26
NLANE, NFOOT, NHEAD = (m1 - 1.24, m1 - 0.02), 2.6, -2.2
NUP = (NHEAD, 1.6, *NLANE)

NEEDLE = h = Lamp('needleHouse')
h.windows = storey_windows((NX, NY), 3, 2, G2, LS.NEEDLE['low'], door='F', win=(0.62, 0.46), at=(0, NCY)) + storey_windows((NX, NY), 3, 2, F2, LS.NEEDLE['high'], win=(0.6, 0.46), at=(0, NCY))

h.wing('quarters')
h.way_in(0.0, NCY - NY, G2, 1.9, 2.5, step=1.0)
h.space(-n1, n1, m0, m1, G2, S1, shafts=[NUP])
h.shaft(*NUP, S1, V)
h.stairs('x', NLANE, NFOOT, NHEAD, G2, V, rails=(-1,))

h.wing('quarters', entry=(NHEAD - 0.6, sum(NLANE) / 2, V))
h.space(-n1, n1, m0, m1, V, S2, wells=[NUP])
h.slab(-n1, n1, m0, m1, V, holes=[NUP])
h.rails_round(*NUP, V, 'L')


def needle_below(h, r):
    z, door = G2, [(0, m0 + 0.5), (0, m0 + 1.7)]
    M = r.at(-1.9, 1.35, z, 0)                                   # the elder's desk faces the door, the wall of books behind the stair's side
    desk(r, M, way=[*door, (-0.5, 0.9), (-0.7, 1.9)])
    r.spots[-1]['look'] = 'elder'
    use(r, 'elderDesk', 'ask', M, at=(0, 0, 0.8), stand=(0, -0.95))
    M = r.at(-n1 + 0.19, -0.6, z, 90)
    books(r, M, w=1.8, h=2.1)
    use(r, 'elderShelf', 'read', M, at=(0, -0.1, 1.3), stand=(0, -0.75))
    M = r.at(2.05, 0.2, z)
    table(r, M, w=0.9, d=0.9, only=(1, 2), woods=r.dark)
    tea_things(r, M)
    use(r, 'elderTea', 'sit', M, at=(0, 0, 0.8), stand=(-1.1, 0), look=90)
    M = r.at(n1 - 0.02, -1.05, z, -90)
    niches(r, M, 1.6, rows=3, lit=0.8)
    use(r, 'elderLamps', 'light', M, at=(0, -0.2, 1.1), stand=(0, -0.72))
    pot(r, r.at(-3.2, 2.2, z), 1.0)
    lamp(r, -1.4, 0.4, S1 - 0.1, drop=0.5, reach=6.0, paper=WARM)
    lamp(r, 1.8, 0.6, S1 - 0.1, drop=0.5, reach=5.0, paper=WARM)


def needle_above(h, r):
    z, way = V, [(NHEAD - 0.6, sum(NLANE) / 2), (NHEAD - 0.6, 1.6)]
    M = r.at(-2.5, m0 + 1.1, z, 180)
    bed(r, M, w=1.3, cloth='kitCloth4f6470', canopy=True, way=way)
    r.spots[-1]['look'] = ''
    use(r, 'elderBed', 'sleep', M, at=(0, 0, 0.6), stand=(-1.15, 0), look=90)
    M = r.at(1.5, 0.1, z + 0.012, 0)
    cushion(r, M, SLATE, look='elder', way=[*way, (-0.2, 1.3)])
    use(r, 'quietMat', 'sit', M, at=(0, 0, 0.12), stand=(0, 0), look=0)
    censer(r, r.at(0.5, m0 + 0.5, z), 0.75)
    cabinet(r, r.at(n1 - 0.3, 1.0, z, -90))
    M = r.at(2.4, m0 + 0.3, z, 180)
    chest(r, M, w=1.0, woods=r.dark)
    use(r, 'elderChest', 'store', M, at=(0, 0, 0.5), stand=(0, -0.7))
    standing(r, r.at(-1.25, m0 + 0.35, z))
    lamp(r, 0.6, 0.6, S2 - 0.02, drop=0.1, reach=6.0, paper=WARM)


h.furnish = [needle_below, needle_above]


# -- the incense house ------------------------------------------------------------------------------------------------------------------------

G3, (EX, EY), ECY = LS.INCENSE['ground'], LS.INCENSE['half'], LS.INCENSE['at'][1]
T3 = G3 + LS.INCENSE['walls'] - 0.4
e1, k0, k1 = EX - 0.26, ECY - EY + 0.26, ECY + EY - 0.26

INCENSE = h = Lamp('incenseHouse')
h.windows = storey_windows((EX, EY), 5, 3, G3, LS.INCENSE['walls'], door='F', win=(0.62, 0.46), at=(0, ECY))
h.wing('forge', hours=(6, 20))
h.way_in(0.0, ECY - EY, G3, 1.9, 2.5, step=1.0)
h.space(-e1, e1, k0, k1, G3, T3, floor='stone')


def incense_room(h, r):
    z, door = G3, [(0, k0 + 0.5), (0, k0 + 1.7)]
    M = r.at(0, 1.6, z)
    cauldron(r, M, 1.1)
    r.spot('stand', M, -1.05, 0, 90, way=[*door, (-1.6, 0.2)], look='disciple')
    use(r, 'incenseFurnace', 'work', M, at=(0, -0.3, 0.9), stand=(0, -1.0))
    M = r.at(-4.2, -0.2, z)                                       # where the sticks are rolled
    table(r, M, w=2.4, d=0.95, only=(0, 1), sitters=[(1, [*door, (-1.7, -1.4), (-2.3, 1.3)])])
    r.spots[-1]['look'] = 'disciple'
    for k in range(9):
        r.m.box((-0.8 + 0.09 * k, -0.22, 0.76), (-0.775 + 0.09 * k, 0.2, 0.78), mat('flat7a5a3a'), M=M)
    r.m.lathe([(0, 0.76), (0.1, 0.76), (0.17, 0.86), (0.14, 0.86), (0, 0.8)], mat('potGlaze3f5a6e'), n=10, M=shift(M, 0.7, 0.05))
    use(r, 'rollingTable', 'work', M, at=(0, 0, 0.8), stand=(-1.55, 0), look=90)
    M = r.at(3.0, -1.2, z)
    quern(r, M)
    r.spot('stand', M, 0, 0.85, 0, way=[*door, (1.5, -0.6), (1.9, -0.1)], look='disciple')
    use(r, 'herbQuern', 'grind', M, at=(0, 0, 0.8), stand=(0, -0.9))
    for k, x in enumerate((-5.2, -2.9)):
        M = r.at(x, k1 - 0.3, z)
        incense_tray(r, M, 1.9)
    use(r, 'dryingRack', 'take', r.at(-2.9, k1 - 0.3, z), at=(0, -0.2, 1.1), stand=(0, -0.85))
    M = r.at(2.6, k1 - 0.25, z)
    drawers(r, M, w=2.2)
    use(r, 'herbDrawers', 'search', M, at=(0, -0.2, 1.1), stand=(0, -0.85))
    M = r.at(e1 - 0.24, 1.4, z, -90)
    rack(r, M, 2.4, 'herbs')
    vat(r, r.at(5.4, k1 - 0.5, z), 1.1)
    stores(r, r.at(5.2, k0 + 0.35, z, 180), w=2.2)
    M = r.at(-5.4, k0 + 0.75, z, 180)                             # the master, who cannot smell, writes down what others tell him
    desk(r, M, way=[*door, (-3.6, -2.0), (-4.3, -2.5)])
    r.spots[-1]['look'] = 'clerk'
    use(r, 'incenseBook', 'read', M, at=(0, 0, 0.8), stand=(0, -0.9))
    for x, y in ((-3.8, 1.8), (3.8, 1.8), (0, -2.0)):
        lamp(r, x, y, T3 - 0.2, drop=1.4, reach=6.5, paper=WARM)


h.furnish = [incense_room]
HOUSES = [HALL, INN, NEEDLE, INCENSE]
