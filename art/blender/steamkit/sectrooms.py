"""Inside the Azure Cloud Sword Sect (its buildings are landmarks.great_hall, sect.dorm and sect.library): the halls where
disciples take their errands, eat, learn and draw their stipend, the smaller ones for study, pills, talismans, swords and
quiet, the elders' own rooms, the dormitories, the scripture towers, and the Supreme Hall.

Each plan furnishes one hall from its own measurements, so the same plan fits any hall of its size. A plan's name is
what Unity goes by: it gives each building of the sect the one that suits its place (FoothillsSect.cs, SectUses) and puts
people at its spots by their `look` (Household.cs): 'elder', 'disciple' or 'sword'.
"""
import kits
import landmarks as L
import lodging
import rooms as R  # it imports this file in turn: nothing of it is used until a room is built
import sect
import guestrooms
from furniture import (Room, altar, bed, books, cabinet, chest, desk, display, lamp, lamp_stand, mat, pot, rack, rug, screen,
                       shift, stores, stove, table, tea_things, vat, wares)
from sectpieces import (BLUE, GREEN, RED, SLATE, STRAW, banner, bench, cauldron, censer, chair, counter, cushion, dais, drawers,
                        long_table, map_table, notices, pillar, stacks, sword_rack, tablet_wall, talisman_line)

CEILING = 0.36  # under a hall's roof timbers
WALLS = 'flate6dfcd'


class Hall:
    """One great room, its doorway in the front."""

    def __init__(self, spec):
        model = dict(next(x for n, _, _, x in L.LANDMARKS if n == spec['base']), name=spec['name'] + 'x', w=spec['w'], d=spec['d'], seed=spec['seed'], open=True)
        self.sockets = s = L.landmark(model, 0)[1]
        box, self.door = s['within'][0], s['doors'][0]
        self.X, self.f, self.b = box['x1'] - L.WALL, box['y0'] + L.WALL, box['y1'] - L.WALL
        self.z, self.top, self.deep = box['z0'], box['z1'] - CEILING, self.b - self.f
        self.way = [(self.door['x'], self.f + 0.2), (self.door['x'], self.f + 1.0)]
        self.r = Room(spec['name'], spec['seed'])
        R.windows(self.r, s, kits.Look(2))

    def at(self, x, y, face=0):
        return self.r.at(x, y, self.z, face)

    def shell(self, kind='wood'):
        R.floor(self.r, -self.X, self.X, self.f, self.b, self.z, kind)
        R.ceiling(self.r, -self.X, self.X, self.f, self.b, self.top)

    def lamps(self, *spots, reach=8.0, paper='#efe2c0'):
        for x, y in spots:
            lamp(self.r, x, y, self.top - 0.2, reach=reach, paper=paper)

    def climb(self, wells):
        """A tower's floors (sect.library) with its stairs between them: `wells` as the building has them."""
        r, frames = self.r, self.sockets['frames']
        wells = [sect.well_frame(w) for w in wells]
        for k, (z, hx, hy, top) in enumerate(frames):
            x, y = hx - 0.26, hy - 0.26
            if k == 0:
                R.floor(r, -x, x, -y, y, z)
            else:
                for lo, hi in lodging.along_x(R.floor_cols(-y, y, -x, x, z, z, wells[k - 1])):
                    if hi[0] - lo[0] > 0.1 and hi[1] - lo[1] > 0.1:
                        R.floor(r, lo[0], hi[0], lo[1], hi[1], z)
            if k == len(wells):
                R.ceiling(r, -x, x, -y, y, top - 0.34)
            else:
                with lodging.Turned(r.m):
                    R.stair(r, wells[k], z, frames[k + 1][0])
                for lo, hi in lodging.along_x(R.floor_cols(-y, y, -x, x, top - 0.33, top - 0.3, wells[k])):  # boards under the timbers overhead
                    r.m.box(lo, hi, mat('planked7d6145_0.34'), skip=('top',))

    def who(self, look):
        """Who takes the place just made ('' nobody: it is there for you)."""
        if look:
            self.r.spots[-1]['look'] = look
        else:
            self.r.spots.pop()


# -- the great halls of the terraces (about 19 by 8 metres) ---------------------------------------------------------

HEAD = 2.3  # a banner on a pillar ends over a tall man's head


def clear(h, under, long_):
    """How long a banner hung `under` metres below the ceiling may be, so that nobody's view ends at it."""
    return max(0.7, min(long_, h.top - under - h.z - HEAD))


def pillared(h, at=(-4.8, 4.8), back=0.62):
    """Two pillars a side to carry so wide a ceiling, and the sect's banners on them."""
    for x in at:
        for y in (h.f + 2.1, h.f + h.deep * back + 0.8):
            pillar(h.r, h.at(x, y), h.top - h.z)
            banner(h.r, h.r.at(x, y - 0.34, h.top - 0.35), w=0.5, h=clear(h, 0.35, 2.0), cloth=BLUE if x < 0 else SLATE)


def mission(h):
    """The hall of errands: the boards, the clerks who enter each one, and those who wait to be given theirs."""
    r = h.r
    h.shell('stone')
    pillared(h)
    for k, x in enumerate((-2.45, 0.0, 2.45)):
        desk(r, h.at(x, h.b - 1.75), way=h.way)
        h.who('elder' if k == 1 else 'disciple')
        books(r, h.at(x, h.b - 0.2), w=2.1, h=2.2)
    for s in (-1, 1):
        y, round_ = h.f + h.deep * 0.45, h.way + [(s * 3.6, h.f + 1.0)]
        notices(r, h.at(s * (h.X - 0.2), y, -90 * s), w=3.2)
        r.spot('stand', h.at(s * (h.X - 1.15), y + 0.5 * s, 90 * s), 0, 0, 0, way=round_, look='sword' if s > 0 else 'disciple')
        bench(r, h.at(s * 7.0, h.b - 0.35), 2.6)
        r.spot('sit', h.at(s * 6.6, h.b - 0.43), 0, 0, 0, way=round_ + [(s * 6.6, h.b - 1.2)], look='disciple')
        stores(r, h.at(s * 7.2, h.f + 0.5), w=1.9)
        pot(r, h.at(s * 1.9, h.f + 0.4), 1.2)
    rug(r, shift(h.at(0, h.f + 2.6), z=0.016), 5.4, 2.4, cloth=BLUE)
    r.spot('stand', h.at(-0.7, h.b - 3.1, 180), 0, 0, 0, way=h.way, look='sword')
    h.lamps((-7.2, h.f + 3.6), (-2.4, h.f + 3.2), (2.4, h.f + 3.2), (7.2, h.f + 3.6))


def refectory(h):
    """The dining hall: long tables in the middle, the ranges at one end and the stores at the other."""
    r = h.r
    h.shell()
    pillared(h, at=(-5.2, 5.2))
    for x in (-2.75, 2.75):
        for y in (h.f + h.deep * 0.36, h.f + h.deep * 0.75):
            long_table(r, h.at(x, y), 3.6, 'disciple', h.way)
    for k, y in enumerate((h.b - 1.4, h.b - 3.9)):
        stove(r, h.at(h.X - 0.45, y, -90), w=1.8, way=h.way + [(6.4, h.f + 1.0), (6.9, y)])
        h.who('disciple' if k == 0 else '')
    for x in (0.45, 1.3):
        vat(r, h.at(h.X - x, h.f + 0.5), 1.1)
    T = h.at(6.7, h.b - 0.6)
    table(r, T, w=1.6, d=0.7, seats=0)
    wares(r, T, -0.8, 0.8, 0, 0.76, 'basket', room=0.4)
    for y, goods in ((2.0, 'pottery'), (4.6, 'basket')):
        rack(r, h.at(-h.X + 0.24, h.f + y, 90), 2.2, goods, h=2.0)
    stores(r, h.at(-7.2, h.b - 0.35), w=2.4)
    stores(r, h.at(-7.2, h.f + 0.45), w=2.0)
    h.lamps((-7.4, h.f + 3.4), (-2.7, h.f + 4.0), (2.7, h.f + 4.0), (7.4, h.f + 3.4))


def lecture(h):
    """The teaching hall: rows of cushions before the master's low platform, the sect's books behind."""
    r, y0 = h.r, h.b - 1.25
    h.shell()
    pillared(h, at=(-6.0, 6.0))
    stage = shift(h.at(0, y0), z=0.18)
    dais(r, h.at(0, y0), 4.6, 1.9)
    cushion(r, shift(stage, 0, -0.2), RED, 'elder', h.way + [(0, y0 - 1.5)])
    r.m.box((-0.75, -0.95, 0), (0.75, -0.6, 0.32), r.red['X'], M=stage)
    r.solid(stage, (-0.75, -0.95, 0), (0.75, -0.6, 0.32))
    screen(r, shift(stage, 0, 0.75), w=3.0, h=1.9)
    for s in (-1, 1):
        censer(r, h.at(s * 2.9, y0), 0.9)
        for k in range(2):
            books(r, h.at(s * (4.2 + k * 1.9), h.b - 0.2), w=1.8, h=2.2)
            books(r, h.at(s * (h.X - 0.2), h.f + 1.9 + k * 2.0, -90 * s), w=1.7, h=2.0)
        desk(r, h.at(s * 7.7, h.b - 1.9), way=h.way + [(s * 5.0, h.f + 1.0), (s * 7.7, h.f + 2.0)])
        h.who('disciple')
    for i, y in enumerate((1.9, 3.05, 4.2) if h.deep > 8 else (1.9, 3.05)):
        for k, x in enumerate((-4.2, -3.0, -1.8, 1.8, 3.0, 4.2)):
            cushion(r, h.at(x, h.f + y, 180), STRAW if (i + k) % 2 else BLUE, 'disciple' if (i * 3 + k * 2) % 5 < 3 else None, h.way + [(x, h.f + 1.0)])
    h.lamps((-6.6, h.f + 3.2), (-2.2, h.f + 3.6), (2.2, h.f + 3.6), (6.6, h.f + 3.2))


def treasury(h):
    """The contribution hall: two counters, and behind them everything a disciple may earn."""
    r, yc = h.r, h.b - 2.2
    h.shell('stone')
    pillared(h, at=(-6.4, 6.4), back=0.35)
    for s, goods in ((-1, 'pottery'), (1, 'cloth')):
        counter(r, h.at(s * 2.9, yc), 4.2, goods)
        r.spot('keep', h.at(s * 3.2, yc + 0.95), 0, 0, 0, way=h.way + [(0, yc - 0.8), (0, yc + 0.95)], look='elder' if s < 0 else 'disciple')
        sword_rack(r, h.at(s * 6.6, h.b - 0.2))
        for y, kind in ((1.7, 'herbs'), (4.1, 'box')):
            rack(r, h.at(s * (h.X - 0.24), h.f + y, -90 * s), 2.1, kind, h=2.1)
        display(r, h.at(s * 4.2, h.f + 2.1), 2.2, 0.7, 'pottery' if s < 0 else 'box')
        chest(r, h.at(s * 8.1, h.b - 0.35), w=1.1, d=0.55, h=0.6)
    for k, goods in enumerate(('pottery', 'herbs', 'mixed', 'cloth')):
        rack(r, h.at(-3.75 + k * 2.5, h.b - 0.24), 2.3, goods, h=2.5, levels=5)
    r.spot('stand', h.at(-2.2, yc - 1.1, 180), 0, 0, 0, way=h.way, look='sword')
    r.spot('stand', h.at(4.2, h.f + 1.1, 180), 0, 0, 0, way=h.way, look='disciple')
    h.lamps((-7.0, h.f + 3.2), (-2.4, h.f + 3.0), (2.4, h.f + 3.0), (7.0, h.f + 3.2))


def council(h):
    """The elders' council: their chairs down both sides of one carpet, and the seat of whoever presides behind it."""
    r, y0, ym = h.r, h.b - 1.1, h.f + h.deep * 0.46
    h.shell()
    pillared(h, at=(-6.6, 6.6))
    rug(r, shift(h.at(0, ym), z=0.016), 10.4, 2.2)
    stage = shift(h.at(0, y0), z=0.18)
    dais(r, h.at(0, y0), 3.6, 1.8)
    chair(r, stage, 'elder', h.way + [(0, y0 - 1.4)], grand=True)
    screen(r, shift(stage, 0, 0.75), w=2.7, h=2.0)
    for s in (-1, 1):
        censer(r, h.at(s * 2.4, y0), 0.9)
        for k, x in enumerate((1.9, 3.3, 4.7)):  # the two rows face one another; the way in stays clear
            chair(r, h.at(s * x, ym + 1.5), 'elder' if k == (s > 0) else None, h.way + [(s * 0.6, ym), (s * x, ym)])
            chair(r, h.at(s * x, ym - 1.5, 180), 'elder' if k == 1 + (s > 0) else None, h.way + [(s * 0.6, ym), (s * x, ym)])
        cabinet(r, h.at(s * 5.0, h.b - 0.3), w=1.5, h=2.1)
        books(r, h.at(s * 7.4, h.b - 0.2), w=2.2, h=2.2)
        T = h.at(s * 8.1, h.f + 3.0)
        table(r, T, w=1.1, d=1.1, woods=r.dark, sitters=[(2 if s > 0 else 3, h.way + [(s * 6.0, h.f + 0.8), (s * 7.4, h.f + 0.9), (s * 7.3, h.f + 2.2)])])
        h.who('disciple' if s < 0 else '')
        tea_things(r, T, cups=4)
        pot(r, h.at(s * (h.X - 0.4), h.f + 0.4), 1.3)
    h.lamps((-7.4, h.f + 3.2), (-2.6, h.f + 4.0), (2.6, h.f + 4.0), (7.4, h.f + 3.2))


# -- the smaller halls (about 9.4 by 3.8 metres) -------------------------------------------------------------------

def study(h):
    r = h.r
    h.shell()
    for s in (-1, 1):
        desk(r, h.at(s * 2.6, h.b - 1.5), way=h.way + [(s * 1.3, h.f + 1.0)])
        h.who('disciple' if s < 0 else 'elder')
        for k in range(2):
            books(r, h.at(s * (1.7 + k * 1.75), h.b - 0.2), w=1.65, h=2.2)
        books(r, h.at(s * (h.X - 0.2), h.f + 2.0, -90 * s), w=2.2, h=2.0)
    pot(r, h.at(0, h.b - 0.4), 1.3)
    rug(r, shift(h.at(0, h.f + 1.8), z=0.016), 2.2, 2.2, cloth=GREEN)
    lamp_stand(r, h.at(-3.7, h.b - 1.3))
    h.lamps((-2.4, h.f + 1.6), (2.4, h.f + 1.6))


def infirmary(h):
    r = h.r
    h.shell()
    for k in range(3):
        bed(r, h.at(-h.X + 0.65 + k * 1.2, h.b - 1.06), w=0.9, cloth='kitClothd8cdb2', way=h.way + [(-1.2, h.f + 0.9)])
        h.who('disciple' if k == 1 else '')  # one who trained too hard
    screen(r, h.at(-0.75, h.b - 1.0, 90), w=1.6)
    drawers(r, h.at(1.5, h.b - 0.25), w=1.6)
    drawers(r, h.at(3.2, h.b - 0.25), w=1.6)
    rack(r, h.at(h.X - 0.24, h.f + 1.7, -90), 1.8, 'herbs', h=1.9)
    T = h.at(2.4, h.f + 1.5)
    table(r, T, w=1.3, d=0.7, only=(1,), sitters=[(1, h.way + [(1.1, h.f + 1.9)])])
    h.who('elder')
    wares(r, T, -0.6, 0.5, 0, 0.76, 'herbs', room=0.25)
    vat(r, h.at(-h.X + 0.4, h.f + 0.4), 0.8)
    h.lamps((-2.6, h.f + 1.4), (2.4, h.f + 2.0))


def armoury(h):
    r = h.r
    h.shell('stone')
    for x in (-3.7, -2.0, 2.0, 3.7):
        sword_rack(r, h.at(x, h.b - 0.2))
    for s in (-1, 1):
        sword_rack(r, h.at(s * (h.X - 0.2), h.f + 1.6, -90 * s))
        chest(r, h.at(s * 3.2, h.f + 0.35, 180), w=1.1, woods=r.brown)
    rack(r, h.at(0, h.b - 0.24), 1.7, 'box', h=1.9)
    T = h.at(1.8, h.f + 1.75)
    table(r, T, w=1.5, d=0.7, seats=0)
    for k in range(3):  # blades out for the whetstone
        y = -0.2 + k * 0.16
        r.m.box((-0.55, y, 0.765), (0.4, y + 0.04, 0.775), mat('kitSteel'), M=T)
        r.m.box((-0.72, y, 0.76), (-0.55, y + 0.04, 0.79), r.red['X'], M=T)
    r.spot('stand', h.at(1.8, h.f + 2.5), 0, 0, 0, way=h.way + [(0.6, h.f + 2.5)], look='sword')
    h.lamps((-2.4, h.f + 1.6), (2.4, h.f + 1.6))


def meditation(h):
    """Nothing to look at but the incense: mats, and those who sit on them."""
    r = h.r
    h.shell()
    altar(r, h.at(0, h.b - 0.26))
    censer(r, h.at(0, h.b - 1.2), 0.8)
    for s in (-1, 1):
        for k in range(3):
            for j, y in enumerate((h.f + 1.15, h.f + 2.6)):
                look = 'elder' if s > 0 and k == 2 and j else 'disciple' if (k + j + (s > 0)) % 3 == 0 else None
                cushion(r, h.at(s * (1.5 + k * 1.25), y, 90 * s), STRAW if j else BLUE, look, h.way + [(s * 0.9, y)])
        screen(r, h.at(s * 3.2, h.b - 0.35), w=2.0)
        pot(r, h.at(s * (h.X - 0.35), h.b - 0.4), 1.2)
        banner(r, r.at(s * (h.X - 0.04), h.f + 1.9, h.z + 2.9, -90 * s), w=0.8, h=1.9, cloth=GREEN)
    h.lamps((-2.6, h.f + 1.9), (2.6, h.f + 1.9), reach=6.5)


def talismans(h):
    """Yellow paper drying on lines over the desks they are written at."""
    r = h.r
    h.shell()
    for s in (-1, 1):
        for k, x in enumerate((1.4, 3.8)):
            desk(r, h.at(s * x, h.b - 1.45), way=h.way + [(s * x * 0.6, h.f + 1.0)])
            h.who('disciple' if k == 0 else 'elder' if s > 0 else '')
        rack(r, h.at(s * 2.6, h.b - 0.24), 3.2, 'box' if s > 0 else 'herbs', h=1.6, levels=3)
        books(r, h.at(s * (h.X - 0.2), h.f + 1.4, -90 * s), w=1.5)
        talisman_line(r, s * 1.3, s * h.X, h.f + 0.45, h.z + 2.5)
    cabinet(r, h.at(0, h.b - 0.3), w=1.3, h=2.0)
    h.lamps((-2.4, h.f + 1.7), (2.4, h.f + 1.7))


def pills(h):
    """A refiner's room: small cauldrons, and the drawers their herbs come from."""
    r = h.r
    h.shell('stone')
    for s in (-1, 1):
        cauldron(r, h.at(s * 2.3, h.f + 1.8), 0.9)
        r.spot('stand', h.at(s * 2.3, h.f + 2.75), 0, 0, 0, way=h.way + [(s * 1.2, h.f + 2.75)], look='disciple')
        drawers(r, h.at(s * 1.75, h.b - 0.25), w=1.6)
        rack(r, h.at(s * 3.6, h.b - 0.24), 1.7, 'pottery' if s < 0 else 'herbs', h=2.0)
        rack(r, h.at(s * (h.X - 0.24), h.f + 1.8, -90 * s), 1.5, 'herbs' if s < 0 else 'pottery', h=1.7, levels=3)
        stores(r, h.at(s * 3.6, h.f + 0.35), w=1.4)
    T = h.at(0, h.b - 0.5)
    table(r, T, w=1.2, d=0.7, seats=0)
    wares(r, T, -0.6, 0.6, 0, 0.76, 'pottery', room=0.35)
    h.lamps((0, h.f + 1.7), reach=7.0)


def quarters(h):
    """An elder's own rooms: a hall for callers, and behind a wall the room where they sleep and sit."""
    r, xw, gap = h.r, -1.5, h.f + 1.0
    h.shell()
    R.wall(r, xw - 0.05, xw + 0.05, h.f, h.b, h.z, h.top - 0.02, [(gap, 1.1)], mat(WALLS))
    inner = h.way + [(xw + 0.6, gap), (xw - 0.7, gap)]
    bed(r, h.at(-h.X + 0.85, h.b - 1.06), w=1.4, way=inner, canopy=True)
    cabinet(r, h.at(xw - 0.75, h.b - 0.3), w=1.1)
    chest(r, h.at(-h.X + 0.3, h.f + 0.8, 90), w=0.9)
    cushion(r, h.at(xw - 0.95, h.f + 2.2), GREEN, 'elder', inner)
    T = h.at(1.6, h.f + 2.0)
    rug(r, shift(T, z=0.016), 2.7, 2.5)
    table(r, T, w=1.0, d=1.0, woods=r.dark, only=(2, 3))
    tea_things(r, T, cups=2)
    altar(r, h.at(0.3, h.b - 0.26))
    books(r, h.at(2.1, h.b - 0.2), w=1.5, h=2.2)
    desk(r, h.at(h.X - 0.9, h.b - 1.4), way=h.way + [(3.2, h.f + 1.0)])
    h.who('')
    sword_rack(r, h.at(h.X - 0.2, h.f + 1.0, -90), w=1.4, n=2)
    pot(r, h.at(-0.9, h.b - 0.4), 1.2)
    h.lamps((1.6, h.f + 1.6), (-3.0, h.f + 1.6), reach=6.0)


# -- the Supreme Hall (34 by 14 metres) -----------------------------------------------------------------------------

def throne(h):
    r, white, mid = h.r, mat('stonededbd1_1.6_0.6_0'), h.f + h.deep / 2
    h.shell('stone')
    for x in (-13.3, -9.5, -5.7, 5.7, 9.5, 13.3):
        for y in (h.f + 3.3, h.b - 3.3):
            pillar(r, h.at(x, y), h.top - h.z, radius=0.32)
        banner(r, r.at(x, h.f + 2.8, h.top - 0.4), w=0.8, h=clear(h, 0.4, 2.9), cloth=BLUE if x < 0 else SLATE)
    rug(r, shift(h.at(0, h.f + 4.2), z=0.016), 3.0, 8.0)
    # The seat, on three steps of white stone.
    for k in range(3):
        lo, hi = (-5.2 + k * 0.5, h.b - 4.6 + k * 0.9, h.z + k * 0.2), (5.2 - k * 0.5, h.b, h.z + k * 0.2 + 0.2)
        r.m.box(lo, hi, white, skip=('bottom',))
        r.cols.append([*lo, *hi])
    seat = shift(h.at(0, h.b - 1.35), z=0.6)
    chair(r, seat, 'elder', h.way + [(0, h.b - 5.2)], grand=True)
    screen(r, shift(seat, 0, 0.85), w=5.4, h=2.6)
    for s in (-1, 1):
        censer(r, shift(seat, s * 2.6), 1.2)
        censer(r, h.at(s * 6.4, h.b - 4.6), 1.3)
        r.spot('stand', h.at(s * 4.6, h.b - 5.1), 0, 0, 0, way=h.way + [(s * 3.9, h.f + 1.0)], look='sword')
        for k in range(4):  # the peaks' masters, in two lines down the carpet, a small table beside each
            y = h.f + 1.9 + k * 1.7
            chair(r, h.at(s * 3.0, y, -90 * s), 'elder' if (k + (s > 0)) % 3 == 1 else None, h.way + [(s * 1.6, y)])
            if k < 3:
                T = h.at(s * 3.0, y + 0.85)
                r.m.box((-0.28, -0.24, 0), (0.28, 0.24, 0.66), r.dark['X'], M=T, skip=('bottom',))
                r.solid(T, (-0.28, -0.24, 0), (0.28, 0.24, 0.66))
                tea_things(r, T, h=0.66, cups=1)
        pot(r, h.at(s * 2.3, h.f + 0.5), 1.5)
    # One wing for the sect's dead.
    tablet_wall(r, h.at(-h.X + 1.3, mid, 90), 8.4, rows=4)
    for k in range(3):
        cushion(r, h.at(-h.X + 3.2, mid - 1.6 + k * 1.6, -90), RED, 'disciple' if k == 1 else None, h.way + [(-7.6, h.f + 1.0), (-7.6, mid), (-11.4, mid)])
    for y in (h.f + 1.4, h.b - 1.4):
        censer(r, h.at(-h.X + 2.6, y), 1.0)
    # The other for the living: the country on a table, the records and the founders' swords.
    T = h.at(11.4, mid)
    map_table(r, T)
    r.spot('stand', T, -0.6, 1.5, 0, way=h.way + [(7.6, h.f + 1.0), (7.6, mid + 1.4)], look='elder')
    r.spot('stand', T, 0.7, -1.5, 180, way=h.way + [(7.6, h.f + 1.0)], look='disciple')
    for k in range(5):
        books(r, h.at(h.X - 0.2, h.f + 1.6 + k * 2.6, -90), w=2.2, h=2.4)
    for k in range(4):
        sword_rack(r, h.at(7.4 + k * 1.9, h.b - 0.2))
        cabinet(r, h.at(-7.4 - k * 1.9, h.b - 0.3), w=1.6, h=2.2)
    for x in (-11.4, -5.7, 0.0, 5.7, 11.4):
        h.lamps((x, h.f + h.deep * 0.42), reach=13.0, paper='#b8402e' if x == 0 else '#efe2c0')


# -- the dormitories -----------------------------------------------------------------------------------------------

def dorm(h):
    """The middle three bays are the house's common room; beds under the windows either side of it."""
    r, bays = h.r, h.sockets['bays'][0]
    h.shell()
    bx, yd, dx = 2 * (h.X + L.WALL) / bays, h.f + 1.0, h.door['x']
    a, b = (-h.X - L.WALL + bx * n for n in (2, 5))
    c, way = (a + b) / 2, [(dx, h.f + 0.3), (dx, yd)]
    for x in (a, b):
        R.wall(r, x - 0.05, x + 0.05, h.f, h.b, h.z, h.top - 0.02, [(yd, 1.1)], mat(WALLS))
    for s in (-1, 1):
        x = c + s * 2.3
        table(r, h.at(x, h.b - 2.4), w=1.3, d=1.0, sitters=[(0, way + [(x, yd)]), (1, way + [(c + s * 0.55, h.b - 2.4), (c + s * 0.7, h.b - 1.2)])])
        tea_things(r, h.at(x, h.b - 2.4), cups=4)
        sword_rack(r, h.at(x, h.b - 0.2))
    altar(r, h.at(c, h.b - 0.26))
    rug(r, shift(h.at(c, h.b - 2.2), z=0.016), 1.8, 2.6, cloth=BLUE)
    books(r, h.at(b - 0.25, h.f + 3.0, -90), w=1.4)
    vat(r, h.at(a + 0.45, h.f + 2.3), 0.8)
    h.lamps((c - 2.0, h.f + 2.2), (c + 2.0, h.f + 2.2), reach=6.5)
    for s, xi, xo in ((-1, a - 0.05, -h.X), (1, b + 0.05, h.X)):
        inner = way + [(xi - s * 0.6, yd), (xi + s * 0.7, yd)]
        for k in range(int((abs(xo - xi) - 0.3) / 1.16)):
            x = xo - s * (0.62 + k * 1.16)
            bed(r, h.at(x, h.b - 1.06), w=0.9, cloth=('kitCloth5f6e7a', BLUE, 'kitCloth5d6b55')[k % 3], way=inner)
            chest(r, h.at(x, h.b - 2.36), w=0.72, d=0.4, h=0.42, woods=r.brown)
        cabinet(r, h.at(xo - s * 0.3, h.f + 1.2, -90 * s), w=1.2)
        h.lamps(((xi + xo) / 2, h.f + 1.9), reach=5.5)


# -- the scripture towers ------------------------------------------------------------------------------------------

def scriptures(h):
    """Three floors of books: the librarian and the copyists below, the manuals above, and at the top one quiet table."""
    r, frames = h.r, h.sockets['frames']
    h.climb(sect.TOWER_WELLS)
    z, hx, hy, top = frames[0]
    x, y = hx - 0.26, hy - 0.26
    for s in (-1, 1):
        for k in range(2):
            stacks(r, r.at(s * 4.1, -y + 2.2 + k * 1.75, z), 2.6)
        books(r, r.at(s * (x - 0.2), -y + 0.9, z, -90 * s), w=1.5)
    counter(r, r.at(0, 0.6, z), 2.6)
    r.spot('keep', r.at(0, 1.5, z), 0, 0, 0, way=h.way + [(1.9, -0.6), (1.9, 1.5)], look='elder')
    for wx in (3.2, 4.8):
        books(r, r.at(wx, y - 0.2, z), w=1.5, h=2.2)
    desk(r, r.at(-4.4, 1.5, z, 90), way=h.way + [(-2.2, -0.2), (-2.2, 1.6)])
    h.who('disciple')
    desk(r, r.at(4.2, 2.1, z), way=h.way + [(1.9, -0.6), (2.6, 2.0)])
    h.who('disciple')
    rug(r, r.at(0, -2.4, z + 0.016), 2.6, 3.0, cloth=BLUE)
    for lx, ly in ((-3.4, -1.0), (0, -1.6), (3.4, 1.0)):
        lamp(r, lx, ly, top - 0.3, reach=7.5)
    up = h.way + [(-4.6, 2.6), (-4.4, 3.6)]

    z, hx, hy, top = frames[1]
    x = hx - 0.26
    for s in (-1, 1):
        books(r, r.at(s * (x - 0.2), -0.4, z, -90 * s), w=2.0, h=2.2)
    for k in range(3):
        stacks(r, r.at(-2.5 + k * 2.5, 1.2, z), 1.9)
    table(r, r.at(0, -0.8, z), w=2.2, d=0.8, woods=r.dark, only=(1,), sitters=[(1, up)])
    h.who('disciple')
    for lx in (-2.8, 2.8):
        lamp(r, lx, -0.4, top - 0.3, reach=7.0)

    z, hx, hy, top = frames[2]
    x, y = hx - 0.26, hy - 0.26
    for k in range(3):
        books(r, r.at(-2.3 + k * 2.3, y - 0.2, z), w=2.0, h=2.0)
    books(r, r.at(-x + 0.2, 1.2, z, 90), w=2.0, h=2.0)
    T = r.at(0, 0.9, z)
    rug(r, shift(T, z=0.016), 3.4, 2.2, cloth=GREEN)
    cushion(r, r.at(-0.9, 0.9, z, 90), STRAW, 'elder', up)
    cushion(r, r.at(0.9, 0.9, z, -90), BLUE)
    r.m.box((-0.45, -0.3, 0.22), (0.45, 0.3, 0.28), r.dark['X'], M=T)
    for sx in (-1, 1):
        r.m.box((sx * 0.4 - 0.03, -0.26, 0), (sx * 0.4 + 0.03, 0.26, 0.22), r.dark['Z'], M=T, skip=('bottom', 'top'))
    r.solid(T, (-0.45, -0.3, 0), (0.45, 0.3, 0.28))
    tea_things(r, T, h=0.28, cups=2)
    lamp(r, 0, 0.6, top - 0.5, reach=7.0)


PLANS = {f.__name__: f for f in (mission, refectory, lecture, treasury, council, study, infirmary, armoury, meditation, talismans, pills, quarters, throne, dorm, scriptures)}
PLANS.update(guestrooms.PLANS)  # the halls of the sects beyond the Foothills

#   the building (sect.MODELS has its size and shape), and what its rooms may be. The green side halls and tower are the
#   grey ones under another roof, so they share their rooms (FoothillsRooms.cs, SameInside).
OPEN = [
    ('sectHall', ('mission', 'refectory', 'lecture', 'treasury', 'pillHall', 'bellHall')),
    ('sectHallGreen', ('lecture', 'council', 'beastHall')),
    ('sectHallSide', ('study', 'infirmary', 'armoury', 'meditation', 'talismans', 'pills', 'quarters', 'herbHall', 'starHall')),
    ('sectHallSideGreen', ()),
    ('supremeHall', ('throne',)),
    ('summitHall', ('quarters', 'meditation')),
    ('sectDorm', ('dorm',)),
    ('sectDormGreen', ('dorm',)),
    ('scriptureTower', ('scriptures',)),
    ('scriptureTowerGreen', ()),
]


def variants(open_=OPEN, room='sect'):
    sizes, out = {n: (w, d, x) for n, w, d, x in L.LANDMARKS}, []
    for name, plans in open_:
        w, d, x = sizes[name]
        floors = x.get('floors', 1)
        out.append(('land', name + 'Open', w, d, floors, 2, dict(x, open=True, base=name)))
        out += [('room', f'{name}Room{i}', w, d, floors, 2, {'room': room, 'plan': p, 'base': name}) for i, p in enumerate(plans)]
    return out


def room(spec, plans=PLANS):
    h = Hall(spec)
    plans[spec['plan']](h)
    spec['levels'] = [(z, z + 3.2) for z in h.sockets['storeys']]  # build.py's pictures cut it open at these
    return h.r
