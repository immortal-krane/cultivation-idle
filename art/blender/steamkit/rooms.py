"""The insides of the Steam world's buildings (docs/STEAM-BUILDING-KITS.md, "Insides").

An open building is the same recipe as the closed one (kits.py, spec 'open') with a real doorway and a stair's
opening in its floors. Its room is a model of its own, in the building's own frame, so Unity can bring it in when
you come near the door and let it go when you leave. One room per household or trade; a building keeps the same one.

Besides the model, a room lists what Unity needs to use it:
  cols   boxes that stop you: [x0, y0, z0, x1, y1, z1]
  spots  where somebody may be: what they do there, where, which way they face (0 the front, 90 +x), and the way
         to it from the door (points on the floor)
  lights where the lamps are, and how far each reaches
Structure that must be there even before the room is (walls, floors, stairs) is the building's: see `structure`.
"""
import math

from mathutils import Matrix

import cityrooms
import country
import eatery
import granary
import halls
import homes
import insides
import kit
import kits
import lodging
import parts as P
import schoolrooms
import sectrooms
import watertown
from furniture import (Room, altar, bed, books, cabinet, chest, desk, display, lamp, lamp_stand, loom, mat, pot, rack,
                       rug, screen, shift, stores, stove, table, tea_things, vat, wares, wood)

IN = 0.2        # from a building's outer line to its wall's inner face
HEAD = 2.15     # the head of an inner doorway


# -- the shell of a room ----------------------------------------------------------------------------------

def stair_cols(x0, x1, y0, y1, z0, z1):
    """One slope over the treads' edges: a body climbs it evenly, where separate steps this steep stop it."""
    run = (y1 - y0) / round((z1 - z0) / 0.2)
    return [((x0, y0 - run, z0), (x1, y1, z1), 'ramp')]


def rail_cols(well, z):
    hx0, hx1, hy0, hy1 = well
    inner = hx0 if abs(hx0) < abs(hx1) else hx1
    return [((inner - 0.04, hy0 + kits.WELL, z), (inner + 0.04, hy1 - 0.2, z + 0.9)), ((hx0, hy0 + kits.WELL - 0.06, z), (hx1, hy0 + kits.WELL, z + 0.9))]


def floor_cols(x0, x1, y0, y1, z0, z1, well):
    """An upper floor round its stair's opening."""
    hx0, hx1, hy0, hy1 = well
    parts = (((x0, y0), (x1, hy0 + kits.WELL)), ((x0, hy1), (x1, y1)), ((x0, hy0 + kits.WELL), (hx0, hy1)), ((hx1, hy0 + kits.WELL), (x1, hy1)))
    return [((lo[0], lo[1], z0), (hi[0], hi[1], z1)) for lo, hi in parts if hi[0] - lo[0] > 0.02]


def structure(spec, sockets, kind):
    """The boxes an open building itself stops you with: plinth, walls round its doorway, the floors with the stair's
    opening, the steps of the stair, and the top. Always there, so nobody waits on a room to stand upstairs."""
    w, d, n = spec['w'], spec['d'], spec['storeys']
    x0, x1, y0, y1, t = -w / 2, w / 2, -d / 2, d / 2, 0.2
    ph = sockets['storeys'][0]
    top = ph + n * kits.STOREY
    out = [((x0 - 0.35, y0 - (1.3 if kind == 'shop' else 0.35), 0), (x1 + 0.35, y1 + 0.35, ph)),
           ((x0, y1 - t, ph), (x1, y1, top)), ((x0, y0, ph), (x0 + t, y1, top)), ((x1 - t, y0, ph), (x1, y1, top))]
    door = sockets['doors'][0]
    if kind == 'shop':  # the counter, the shelves along the back, and the upper front over the open one
        cx0, cx1 = (x0 + 0.2, x1 - door['w']) if door['x'] > 0 else (x0 + door['w'], x1 - 0.2)
        out += [((cx0, y0 + 0.2, ph), (cx1, y0 + 0.8, ph + 0.96)), ((x0 + 0.3, y1 - 0.75, ph), (x1 - 0.3, y1 - t, ph + 2.3)),
                ((x0, y0, ph + 2.85), (x1, y0 + t, top))]
    else:
        a, b = door['x'] - door['w'] / 2, door['x'] + door['w'] / 2
        out += [((x0, y0, ph), (a, y0 + t, top)), ((b, y0, ph), (x1, y0 + t, top)), ((a, y0, ph + door['h']), (b, y0 + t, top))]
    if kind == 'shop':  # the steps up from the street, as kits.py draws them
        if ph > 0.2:
            out.append(((x0 - 0.05, y0 - 1.62, 0), (x1 + 0.05, y0 - 1.3, ph / 2)))
        out += kits.under_steps(x0, x1, y0, ph)
    else:
        n_, half = max(1, math.ceil(ph / 0.16) - 1), door['w'] / 2 + 0.2
        out += [((door['x'] - half, y0 - 0.35 - (i + 1) * 0.3, 0), (door['x'] + half, y0 - 0.35 - i * 0.3, ph - (i + 1) * ph / (n_ + 1))) for i in range(n_)]
    out.append(((x0, y0, top - 0.05), (x1, y1, top + 0.3)))
    well = kits.stairwell(spec)
    if well:
        z = ph + kits.STOREY
        out += floor_cols(x0, x1, y0, y1, z - 0.18, z + 0.02, well) + stair_cols(*well, ph, z + 0.02) + rail_cols(well, z)
    return out


def stair(r, well, z0, z1):
    """The stair: treads between two strings, a rail on the open side, and a rail round its opening above."""
    x0, x1, y0, y1 = well
    n = round((z1 - z0) / 0.2)
    run, rise = (y1 - y0) / n, (z1 - z0) / n
    for k in range(n):
        y, z = y0 + k * run, z0 + (k + 1) * rise
        r.m.box((x0, y - 0.03, z - 0.05), (x1, y + run + 0.01, z), r.brown['X'])
        r.m.box((x0 + 0.02, y + run - 0.02, z - rise), (x1 - 0.02, y + run, z - 0.05), r.dark['X'])
    inner = x0 if abs(x0) < abs(x1) else x1
    for x in (x0 + 0.03, x1 - 0.03):
        r.m.strut((x, y0 - 0.1, z0 - 0.02), (x, y1, z1 - 0.12), 0.06, 0.26, r.dark['Y'])
    for k in range(0, n + 1, 3):
        y, z = y0 + k * run, z0 + k * rise
        r.m.box((inner - 0.03, y - 0.03, z), (inner + 0.03, y + 0.03, z + 0.9), r.dark['Z'])
    r.m.strut((inner, y0, z0 + 0.88), (inner, y1, z1 + 0.88), 0.07, 0.06, r.dark['Y'])
    P.railing(r.m, (inner, y0 + kits.WELL + 0.05), (inner, y1 - 0.15), z1, r.dark, height=0.85, post=0.04)
    P.railing(r.m, (x0, y0 + kits.WELL - 0.03), (x1, y0 + kits.WELL - 0.03), z1, r.dark, height=0.85, posts=1, post=0.04)


def floor(r, x0, x1, y0, y1, z, kind='wood'):
    if kind != 'wood':
        r.m.box((x0, y0, z - 0.02), (x1, y1, z + 0.012), mat({'earth': 'caveFloor', 'stone': 'stone8e877a_1.0_0.5_0'}[kind]), skip=('bottom',))
        return
    n = max(1, round((x1 - x0) / 0.3))
    b = (x1 - x0) / n
    for k in range(n):  # boards, a hair of shadow between them
        r.m.box((x0 + k * b + 0.004, y0, z - 0.02), (x0 + (k + 1) * b - 0.004, y1, z + (0.012 if k % 2 else 0.016)), r.brown['Y'], skip=('bottom',))


def floor_over(r, x0, x1, y0, y1, z, well):
    """The upper floor's boards, round the stair's opening."""
    for lo, hi in floor_cols(x0, x1, y0, y1, z, z, well):
        if hi[0] - lo[0] > 0.1:
            floor(r, lo[0], hi[0], lo[1], hi[1], z)


def joists(r, x0, x1, y0, y1, z, well=None):
    """Beams under a ceiling, cut where a stair goes up through it."""
    n = max(2, round((y1 - y0) / 1.5))
    for k in range(1, n):
        y, a, b = y0 + (y1 - y0) * k / n, x0, x1
        if well and well[2] + kits.WELL - 0.1 < y < well[3] + 0.1:
            a, b = (x0, well[0]) if well[0] > 0 else (well[1], x1)
        r.m.box((a, y - 0.08, z - 0.2), (b, y + 0.08, z), r.dark['X'])


def ceiling(r, x0, x1, y0, y1, z):
    """Boards over a top storey, its beams under them: nobody sees up into the roof."""
    r.m.box((x0, y0, z), (x1, y1, z + 0.03), r.brown['X'], skip=('top',))
    joists(r, x0, x1, y0, y1, z)


def wall(r, x0, x1, y0, y1, z0, z1, gaps, plaster):
    """A wall inside, along x or along y (its long way), with doorways: (middle, width)."""
    along_x = x1 - x0 > y1 - y0
    a0, a1 = (x0, x1) if along_x else (y0, y1)
    grain = r.dark['X' if along_x else 'Y']

    def box(a, b, za, zb, out=0.0):
        return ((a, y0 - out, za), (b, y1 + out, zb)) if along_x else ((x0 - out, a, za), (x1 + out, b, zb))

    at = a0
    for c, w in sorted(gaps) + [(None, 0)]:
        end = a1 if c is None else c - w / 2
        if end - at > 0.02:
            lo, hi = box(at, end, z0, z1)
            r.m.box(lo, hi, plaster)
            r.cols.append([*lo, *hi])
            r.m.box(*box(at, end, z0, z0 + 0.12, 0.015), grain)  # a skirting along the foot
        if c is None:
            break
        r.m.box(*box(c - w / 2, c + w / 2, z0 + HEAD, z1), plaster)
        for s in (-1, 1):
            r.m.box(*box(c + s * w / 2 - 0.05, c + s * w / 2 + 0.05, z0, z0 + HEAD, 0.03), r.dark['Z'])
        r.m.box(*box(c - w / 2 - 0.12, c + w / 2 + 0.12, z0 + HEAD, z0 + HEAD + 0.12, 0.035), grain)
        at = c + w / 2


def windows(r, sockets, look):
    """Every window of the building again, from inside: a frame, and its paper."""
    t = 0.07
    for x, y, z, w, h, face in sockets['windows']:
        M = Matrix.Translation((x, y, z)) @ kit.rot_z(face) @ Matrix.Translation((0, IN + 0.035, 0)) @ kit.rot_z(180)
        P.panel(r.m, look.window, tuple(M.translation), w, h, face=face + 180, depth=0.012)
        for lo, hi in (((-w / 2 - t, -0.04, h / 2), (w / 2 + t, 0.02, h / 2 + t)), ((-w / 2 - t - 0.04, -0.09, -h / 2 - t), (w / 2 + t + 0.04, 0.02, -h / 2)),
                       ((-w / 2 - t, -0.04, -h / 2), (-w / 2, 0.02, h / 2)), ((w / 2, -0.04, -h / 2), (w / 2 + t, 0.02, h / 2))):
            r.m.box(lo, hi, r.dark['X'], M=M)


# -- homes -------------------------------------------------------------------------------------------------
# s is the door's side of the house (+1 or -1): everything is laid out from it, so a house with its door on the
# left is the mirror of one with its door on the right.

def home(spec, sockets, r, plaster):
    """A hall with the family's table and altar; behind it a kitchen on the door's side and a bedroom on the other.
    Where there is an upstairs the bedrooms are there, and the room behind the hall is for the household's work."""
    w, d, who = spec['w'], spec['d'], spec['household']
    if who in homes.PLANS:
        return homes.PLANS[who](spec, sockets, r, plaster)
    X, y0, y1 = w / 2 - IN, -d / 2 + IN, d / 2 - IN
    z = sockets['storeys'][0]
    top = z + kits.STOREY
    dx = sockets['doors'][0]['x']
    s, middle = (1 if dx >= 0 else -1), abs(dx) < 0.5
    well = kits.stairwell(spec)
    yp = y0 + (5.35 if well else (y1 - y0) * 0.54)  # the wall between the hall and the back
    xs = 0.6 * s if middle else -0.35 * s           # the wall between the kitchen and the bedroom
    floor(r, -X, X, y0, y1, z, 'wood' if spec['wealth'] else 'earth')
    joists(r, -X, X, y0, y1, top - 0.18, well) if well else ceiling(r, -X, X, y0, y1, top - 0.02)
    kd = (xs + s * X) / 2 if middle else dx         # the kitchen's doorway, straight on from the house door where it can be
    bd = xs - s * 0.95                              # the bedroom's, by the middle wall
    wall(r, -X, X, yp - 0.05, yp + 0.05, z, top - 0.02, [(kd, 1.0), (bd, 0.95)], plaster)
    wall(r, xs - 0.05, xs + 0.05, yp, y1, z, top - 0.02, [], plaster)
    come = [(dx, y0 + 0.5)]
    way = come + [(dx, yp - 0.75)]

    # The hall: the table on the side away from the door.
    inner = -s * X + s * (1.3 if well else 0.0)
    tx = -s * 2.1 if middle else (inner + dx - s * 0.75) / 2
    ty = y0 + (yp - y0) * (0.5 if well else 0.45)  # with a stair, room to pass between the table and the altar, on a plot squeezed to 0.88 of the depth too
    T = r.at(tx, ty, z)
    lamp(r, tx, ty, top - 0.2, drop=0.55, reach=6.5)
    rug(r, shift(T, z=0.016), 2.4, 2.4)
    table(r, T, sitters=[(0, come + [(dx, ty - 1.3), (tx, ty - 1.4)]), (3 if s > 0 else 2, come + [(dx, ty)])])
    tea_things(r, T)
    pot(r, r.at(s * (X - 0.3), y0 + 0.35, z))
    if middle:
        altar(r, r.at((kd + bd) / 2, yp - 0.28, z)) if abs(kd - bd) > 2.6 else altar(r, r.at(-s * 2.1, y0 + 0.28, z, 180))
        chest(r, r.at(s * (X - 0.28), y0 + 1.2, z, -90 * s))
        cabinet(r, r.at(s * (X - 0.28), y0 + 2.7, z, -90 * s))
    else:
        altar(r, r.at(tx, y0 + 0.28, z, 180))
        (cabinet if X - abs(dx) > 1.6 else chest)(r, r.at(s * (X - 0.28), y0 + 2.4, z, -90 * s))

    # The kitchen.
    sx = xs + s * 0.95
    stove(r, r.at(sx, y1 - 0.45, z), w=1.2, logs=s, way=way + [(kd, yp - 0.75), (kd, yp + 0.8), (sx, y1 - 1.5)])
    rack(r, r.at(s * (X - 0.24), (yp + y1) / 2 + 0.1, z, -90 * s), 1.3, 'pottery', h=1.7, levels=3)
    vat(r, r.at(s * (X - 0.38), y1 - 0.38, z), 0.9)
    lamp(r, (xs + s * X) / 2, yp + 1.5, top - 0.2, drop=0.45, reach=4.5)

    # The room on the other side.
    bout, wide = -s * X, abs(-s * X - xs)
    bw = way + [(bd, yp - 0.75), (bd, yp + 0.9)]
    if well:
        if who == 'weaver':
            loom(r, r.at(bd - s * 0.55, y1 - 0.95, z), way=bw)
            rack(r, r.at(bout + s * 0.85, y1 - 0.24, z), 1.2, 'cloth')
        else:
            books(r, r.at(bout + s * 0.75, y1 - 0.2, z))
            desk(r, r.at(bd - s * 0.5, y1 - 1.3, z), way=bw)
        lamp_stand(r, r.at(xs - s * 0.3, y1 - 0.3, z))
    else:
        bed(r, r.at(bout + s * 0.75, y1 - 1.06, z), w=1.35, way=bw, both=True, canopy=spec['wealth'] > 0)
        if wide > 3.0:
            bed(r, r.at(xs - s * 0.6, y1 - 1.06, z), w=0.95, cloth='kitCloth8f6a4a', way=bw)
            cabinet(r, r.at(bout + s * 0.9, yp + 0.32, z, 180))
        else:
            chest(r, r.at(bout + s * 0.3, yp + 0.65, z, 90 * s), w=0.85)
            chest(r, r.at(xs - s * 0.32, y1 - 0.65, z, -90 * s), w=0.85, woods=r.brown)
        lamp_stand(r, r.at(bout + s * 1.65, y1 - 0.25, z))
        # The household's own work stands in the hall.
        if who == 'weaver' and middle:
            rack(r, r.at(bout + s * 0.24, ty + 0.1, z, 90 * s), 1.5, 'cloth', h=1.7)
        elif who == 'weaver':
            rack(r, r.at(bout + s * 0.24, ty + 0.9, z, 90 * s), 1.3, 'cloth', h=1.7)
        else:
            books(r, r.at(bout + s * 0.2, ty + 0.9, z, 90 * s), w=1.2)
        return

    # Upstairs: a landing at the stair's head, the parents' room behind, the children's in front.
    z2, t2 = top + 0.02, top + kits.STOREY
    hx0, hx1, hy0, hy1 = well
    stair(r, well, z, z2)
    floor_over(r, -X, X, y0, y1, z2, well)
    ceiling(r, -X, X, y0, y1, t2 - 0.02)
    edge = hx0 if abs(hx0) < abs(hx1) else hx1
    yq, gap = y0 + 4.0, edge + s * 0.85
    a, b = sorted((edge + s * 0.1, s * X))
    wall(r, a, b, yq - 0.05, yq + 0.05, z2, t2 - 0.02, [(gap, 1.0)], plaster)
    up = [(dx, y0 + 0.4), (dx, y0 + 1.07), ((hx0 + hx1) / 2 - s * 0.3, y0 + 1.07), ((hx0 + hx1) / 2, y0 + 0.5), ((hx0 + hx1) / 2, hy0)]  # round the altar
    by_wall = 0.12 if (w, d) == (8.2, 9.0) else 0.0  # resCommonG and the water town's of its size stand up to a fifth wider in some lands: 1.6 m was just passed
    bed(r, r.at(s * (X - 0.75), y1 - 1.06, z2), w=1.35, way=up, both=True, canopy=True, closer=(by_wall, 0.0) if s < 0 else (0.0, by_wall))
    cabinet(r, r.at(s * (X - 2.3), y1 - 0.28, z2))
    table(r, r.at(s * (X - 1.3), yq + 1.1, z2), w=0.8, d=0.8, seats=2, woods=r.dark)
    bed(r, r.at(s * (X - 1.06), y0 + 0.75, z2, -90 * s), w=0.95, cloth='kitCloth8f6a4a', way=up)
    bed(r, r.at(s * (X - 1.06), y0 + 2.85, z2, -90 * s), w=0.95, cloth='kitCloth5d6b55', way=up)
    chest(r, r.at(gap, y0 + 0.3, z2, 180))
    lamp(r, gap + s * 0.4, yq + 1.6, t2 - 0.2, drop=0.5, reach=5.5)
    lamp_stand(r, r.at(s * (X - 0.3), y0 + 1.8, z2))


# -- shops -------------------------------------------------------------------------------------------------

def shop(spec, sockets, r, plaster):
    """Behind the street counter the shop itself, racks on both walls; behind a wall the family's back room, and
    over it, where there is an upstairs, their home. s is the side of the gap in the counter."""
    w, d, trade = spec['w'], spec['d'], spec['trade']
    X, front, y0, y1 = w / 2 - IN, -d / 2, -d / 2 + IN, d / 2 - IN
    z = sockets['storeys'][0]
    top = z + kits.STOREY
    dx = sockets['doors'][0]['x']
    s = 1 if dx > 0 else -1
    well = kits.stairwell(spec)
    yp = front + (spec['stairFrom'] - 0.8 if well else d * 0.52)
    floor(r, -X, X, front + 0.02, yp, z, 'stone')
    floor(r, -X, X, yp, y1, z, 'wood' if spec['wealth'] else 'earth')
    joists(r, -X, X, y0 + 0.6, y1, top - 0.18, well) if well else ceiling(r, -X, X, y0, y1, top - 0.02)
    gap = s * (X - 0.95)
    wall(r, -X, X, yp - 0.05, yp + 0.05, z, top - 0.02, [(gap, 1.0)], plaster)
    way = [(dx, front - 0.6), (dx, front + 1.4)]

    # The shop. The way in runs up one side: the rack on that wall starts past it.
    a, b = front + 1.75, yp - 0.15
    rack(r, r.at(-s * (X - 0.22), (a + b) / 2, z, 90 * s), b - a, trade)
    if b - a > 3.4:
        rack(r, r.at(s * (X - 0.22), (a + b) / 2 - 0.4, z, -90 * s), b - a - 1.6, trade)
        display(r, r.at(-s * 0.02, (a + b) / 2 + 0.2, z, 90), min(2.4, b - a - 1.9), 0.65, trade)
    r.spot('keep', r.at(0, 0, z), -s * 0.4, front + 1.25, 0, way=way)
    lamp(r, -s * 0.3, (a + b) / 2 - 0.7, top - 0.2, drop=0.4, reach=6.0)

    # The back room.
    bw = way + [(gap, yp - 0.6), (gap, yp + 0.7)]
    far = d / 2 - 0.8  # the store shelves along the back wall
    if not well:
        bed(r, r.at(-s * (X - 1.06), yp + 0.75, z, 90 * s), w=1.2, way=bw, both=True)
        bed(r, r.at(-s * (X - 1.06), yp + 2.1, z, 90 * s), w=0.9, cloth='kitCloth8f6a4a', way=bw)
        if d > 12:
            table(r, r.at(-s * (X - 1.35), yp + 3.95, z), w=0.8, d=0.8, seats=3, sitters=[(0, bw)])
        else:  # a shorter house: a small table against the wall
            side = 3 if s > 0 else 2
            table(r, r.at(-s * (X - 0.42), yp + 3.15, z), w=0.7, d=0.7, only=(side,), sitters=[(side, bw)])
        stove(r, r.at(s * (X - 0.45), yp + (3.3 if d > 12 else 2.6), z, -90 * s), w=1.2, way=bw)
        vat(r, r.at(s * (X - 0.38), far - 0.5, z), 0.9)
        lamp(r, s * 0.2, yp + 2.6, top - 0.2, drop=0.4, reach=6.0)
        return
    stove(r, r.at(s * (X - 0.45), yp + 3.0, z, -90 * s), w=1.1, way=bw)
    vat(r, r.at(s * (X - 0.38), far - 0.4, z), 0.8)
    lamp(r, gap - s * 0.3, yp + 1.8, top - 0.2, drop=0.4, reach=4.5)

    # Upstairs: the family's room over the shop, its window to the street, and a landing with the altar.
    z2, t2 = top + 0.02, top + kits.STOREY
    hx0, hx1, hy0, hy1 = well
    stair(r, well, z, z2)
    floor_over(r, -X, X, y0, y1, z2, well)
    ceiling(r, -X, X, y0, y1, t2 - 0.02)
    yq, g2 = hy0 + 0.2, s * (X - 0.8)
    wall(r, -X, X, yq - 0.05, yq + 0.05, z2, t2 - 0.02, [(g2, 1.0)], plaster)
    up = bw + [((hx0 + hx1) / 2, hy0 - 0.35), ((hx0 + hx1) / 2, hy0 + 0.1)]
    bed(r, r.at(-s * (X - 1.06), yq - 0.8, z2, 90 * s), w=1.3, way=up, both=True, canopy=spec['wealth'] > 0)
    bed(r, r.at(-s * (X - 1.06), yq - 2.4, z2, 90 * s), w=0.95, cloth='kitCloth5d6b55', way=up)
    cabinet(r, r.at(s * (X - 0.28), yq - 2.0, z2, -90 * s))
    T = r.at(s * 0.4, y0 + 1.1, z2)
    table(r, T, w=0.9, d=0.9, sitters=[(1, up)])
    tea_things(r, T)
    lamp(r, 0, (y0 + yq) / 2 - 0.3, t2 - 0.2, drop=0.5, reach=6.0)
    chest(r, r.at(s * (X - 0.28), yq + 1.6, z2, -90 * s))
    altar(r, r.at(s * (X - 0.25), yq + 3.2, z2, -90 * s))
    lamp(r, g2 - s * 0.2, yq + 2.2, t2 - 0.2, drop=0.5, reach=4.5)
    # .. and what a family keeps up there: the shop's accounts along the back wall, stores by the rail, a mat to kneel on
    rug(r, r.at(s * (X - 1.0), yq + 3.2, z2, 90), 1.3, 0.75)
    stores(r, r.at((hx1 if s > 0 else hx0) + s * 0.38, hy0 + 1.7, z2, 90 * s), w=1.1)
    if y1 - yq > 4.9:
        books(r, r.at(s * (X - 0.72), y1 - 0.2, z2), w=1.1)
        desk(r, r.at(s * (X - 2.3), y1 - 0.36, z2, 180))
        r.spots.pop()  # nobody is sent up to it: who lives here has a place already
        lamp(r, s * (X - 1.9), y1 - 1.0, t2 - 0.2, drop=0.5, reach=4.5)
    else:
        pot(r, r.at(s * (X - 0.35), y1 - 0.35, z2))


def room(spec):
    """The inside of an open building: its recipe is run once more for where its doors and windows are."""
    full = dict(spec, **spec['of'])
    _, sockets = {'res': kits.residence, 'shop': kits.shop}[spec['kind']](full, 0)  # the near model: only it has every window
    r = Room(spec['name'], spec['seed'])
    windows(r, sockets, kits.Look(spec['wealth']))
    plan = schoolrooms.PLANS.get(spec.get('household')) or (shop if spec['kind'] == 'shop' else home if spec['d'] >= spec['w'] else halls.home)  # halls.py: wider than deep
    plan(full, sockets, r, mat('flate6dfcd' if spec['wealth'] else 'flatb39268b'))
    return r


# -- the teahouse ------------------------------------------------------------------------------------------

K = 1.23  # the web game's teahouse stands this much larger on Cloudrest's square
DECK = 4.12 * K


def tea_frame():
    """The teahouse's own lines, in metres as it stands (art/blender/teahouse.py's, at K)."""
    x, half, fl, mid, top = 4.0 * K, 2.75 * K, 0.6 * K, 3.7 * K, 6.3 * K
    return x, half, fl, mid, top, (x - 1.4, x - 0.25, -half + 0.65, -half + 5.9)


def teahouse(spec, lod=0):
    """Cloudrest's teahouse with its doors open: the web game's building (art/blender/teahouse.py), part for part, with
    a doorway one can walk through, an upper floor and a stair's opening in it."""
    x, half, fl, mid, top, well = tea_frame()
    y0, y1, skirt, rise, ry = -half, half, 1.4 * K, 1.8 * K, half + 1.25 * K
    m = kit.Model(spec['name'] + ('' if lod == 0 else f'_LOD{lod}'))
    look = kits.Look(1)
    roofs = look.roof(1)
    m.box((-4.55 * K, y0 - 0.8 * K, 0), (4.55 * K, y1 + 0.55 * K, fl), look.stone, skip=('bottom',))
    if lod == 2:
        m.box((-x, y0, fl), (x, y1, top), look.wall, skip=('bottom',))
        for ax, ay, bx, by, z0, z1 in ((x + skirt, half + skirt, x, half, mid - 0.2, DECK), (5.1 * K, ry, 2.7 * K, 0, top - 0.4, top + rise)):
            v = [(-ax, -ay, z0), (ax, -ay, z0), (ax, ay, z0), (-ax, ay, z0), (-bx, -by, z1), (bx, -by, z1), (bx, by, z1), (-bx, by, z1)]
            m.add(v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], roofs['tile'], smooth=False, hint=(0, 0, 1))
            m.add(v, [(0, 1, 2, 3)], roofs['under'], smooth=False, hint=(0, 0, -1))
        return m
    m.windows = []
    red, brown, stone, dado = wood(P.RED), wood(P.WOOD), mat('flat7b786f'), mat('planked7d6145_0.34')
    P.steps(m, 0, y0 - 0.8 * K, 2.8 * K, 3, fl, look.stone, run=0.33, cheeks=stone)
    posts_x, posts_y = (-1.35 * K, 1.35 * K), (0.0,)
    dw, dh = 2.4 * K, 2.5 * K
    P.shell(m, -x, x, y0, y1, fl, mid, look.wall, red, post=0.16 * K, round_posts=False, rail=fl + 0.95 * K, posts_x=posts_x, posts_y=posts_y, doorway=(0, dw, dh))
    P.shell(m, -x, x, y0, y1, mid, top, look.wall, red, post=0.16 * K, round_posts=False, rail=mid + 1.1 * K, sill=False, posts_x=posts_x, posts_y=posts_y)
    for px in (-x, *posts_x, x):
        P.foot(m, px, y0, fl - 0.01, stone, size=0.22 * K, height=0.28 * K)
    m.box((-dw / 2 - 0.1, y0 - 0.1, fl + dh), (dw / 2 + 0.1, y0 + 0.2, fl + dh + 0.16), red['X'])

    def window(centre, w, h, face):
        P.panel(m, look.window, centre, w, h, face=face)
        m.windows.append([round(v, 3) for v in (*centre, w, h, face)])

    for sx in (-1, 1):
        window((sx * 2.68 * K, y0 - 0.03, fl + 1.8 * K), 2.0 * K, 1.35 * K, 0)
        m.box((sx * 2.68 * K - 1.15 * K, y0 - 0.06, fl), (sx * 2.68 * K + 1.15 * K, y0 + 0.02, fl + 0.95 * K), dado, skip=('bottom',))
        window((sx * (x + 0.03), 0, fl + 1.8 * K), 2.0 * K, 1.35 * K, sx * 90)
        window((sx * (x + 0.03), 0, mid + 1.75 * K), 1.7 * K, 1.2 * K, sx * 90)
    for cx in (-2.68 * K, 0, 2.68 * K):
        window((cx, y0 - 0.03, mid + 1.75 * K), 1.7 * K, 1.2 * K, 0)
    P.roof(m, (x + skirt, half + skirt), (x, half), mid - 0.22 * K, mid + 0.5 * K, roofs, lift=0.2 * K, cover='courses', courses=1, lapped=False)
    # The balcony round the upper floor, and the floor itself with the stair's opening.
    b, e = 0.75 * K, 0.7 * K
    for lo, hi in (((-x - b, y0 - b), (x + b, y0)), ((-x - b, y1), (x + b, y1 + b)), ((-x - b, y0), (-x, y1)), ((x, y0), (x + b, y1))):
        m.box((*lo, DECK - 0.12), (*hi, DECK), brown['X'])
    kits.slab(m, (-x, y0, DECK - 0.22), (x, y1, DECK), brown['X'], well)
    for p, q in (((-x - e, y0 - e), (x + e, y0 - e)), ((-x - e, y0 - e), (-x - e, y1 + e)), ((x + e, y0 - e), (x + e, y1 + e))):
        P.railing(m, p, q, DECK, red, height=0.85 * K, posts=5)
    P.panel(m, look.sign, (0, y0 - skirt + 0.12 * K, mid + 0.3 * K), 3.0 * K, 0.9 * K, depth=0.1, back=True)
    for i, px in enumerate((-3.6, -1.35, 1.35, 3.6)):
        papers = ('#b8402e', '#efe2c0') if i % 2 else ('#efe2c0', '#b8402e')
        P.lantern(m, (px * K, y0 - skirt + 0.25 * K, mid - 0.32 * K), r=0.22 * K, paper=papers[0])
        P.lantern(m, (px * K, y0 - 0.95 * K, top - 0.2 * K), r=0.22 * K, paper=papers[1])
    m.box((-x - 0.05, y0 - 0.05, top - 0.02), (x + 0.05, y1 + 0.05, top + 0.2), red['X'])
    eave = P.eave_for(top, half, ry, rise)
    P.roof(m, (5.1 * K, ry), (2.7 * K, 0), eave, eave + rise, roofs, lift=0.34 * K, cover='courses', courses=1, lapped=False)

    t, a = 0.2, dw / 2
    cols = [((-4.55 * K, y0 - 0.8 * K, 0), (4.55 * K, y1 + 0.55 * K, fl)),
            ((-x, y1 - t, fl), (x, y1, top)), ((-x, y0, fl), (-x + t, y1, top)), ((x - t, y0, fl), (x, y1, top)),
            ((-x, y0, fl), (-a, y0 + t, top)), ((a, y0, fl), (x, y0 + t, top)), ((-a, y0, fl + dh), (a, y0 + t, top)),
            ((-x, y0, top - 0.05), (x, y1, top + 0.3))]
    cols += [((-1.4 * K, y0 - 0.8 * K - (i + 1) * 0.33, 0), (1.4 * K, y0 - 0.8 * K - i * 0.33, fl - (i + 1) * fl / 4)) for i in range(3)]
    cols += floor_cols(-x, x, y0, y1, DECK - 0.22, DECK, well) + stair_cols(*well, fl, DECK) + rail_cols(well, DECK)
    door = {'x': 0.0, 'y': round(y0, 3), 'z': round(fl, 3), 'w': round(dw, 3), 'h': round(dh, 3)}
    return m, {'cols': cols, 'doors': [door], 'storeys': [fl, DECK], 'windows': m.windows, 'roofTop': round(eave + rise, 3)}


def tea_room(spec):
    """Inside the teahouse: the tea master's counter and shelves of leaf at the back, tables for guests on both floors."""
    x, half, fl, mid, top, well = tea_frame()
    r = Room(spec['name'], spec['seed'])
    windows(r, teahouse(dict(spec, name=spec['name'] + 'x'), 1)[1], kits.Look(1))
    X, Y = x - IN, half - IN
    floor(r, -X, X, -Y, Y, fl)
    joists(r, -X, X, -Y, Y, DECK - 0.22, well)
    way = [(0, -half - 0.6), (0, -half + 1.0)]
    # The counter across the back, the shelves behind it, the tea master between them.
    cx, cw = -1.5, 4.0
    M = r.at(cx, Y - 1.65, fl)
    r.m.box((-cw / 2, -0.3, 0), (cw / 2, 0.3, 0.94), mat('planked7d6145_0.34'), M=M, skip=('bottom',))
    r.m.box((-cw / 2 - 0.06, -0.36, 0.94), (cw / 2 + 0.06, 0.36, 1.0), r.red['X'], M=M)
    r.solid(M, (-cw / 2, -0.33, 0), (cw / 2, 0.33, 1.0))
    for k in range(3):
        tea_things(r, shift(M, -1.5 + k * 1.1, 0.05), h=1.0, cups=2)
    wares(r, M, 1.15, cw / 2, 0.05, 1.0, 'tea', room=0.34)
    for a in (-1.45, 0, 1.45):
        rack(r, r.at(cx + a, Y - 0.24, fl), 1.35, 'tea', h=2.3, levels=5)
    r.spot('keep', r.at(0, 0, fl), cx + 0.3, Y - 0.85, 0, way=way + [(1.0, 0.4), (1.0, Y - 0.8)], look='teaMaster')
    stove(r, r.at(2.3, Y - 0.5, fl), w=1.0, way=way + [(1.0, 0.4)])
    # Tables on both sides of the way in.
    for tx, ty, sit in ((-3.4, -1.75, ((1, (-2.0, -0.7)), (3, (-2.0, -1.75)))), (-3.4, 0.5, ((0, (-2.0, -0.6)), (3, (-2.0, 0.5)))), (1.9, -0.2, ((2, (0.6, -0.2)),))):
        T = r.at(tx, ty, fl)
        table(r, T, w=1.0, d=1.0, woods=r.dark, seats=3 if tx > 0 else 4, sitters=[(k, way + [p]) for k, p in sit])  # none by the stair
        tea_things(r, T, cups=4)
    for i, (lx, ly) in enumerate(((-3.0, -0.6), (0.4, -1.4), (-0.6, 0.9), (2.2, 0.8))):
        lamp(r, lx, ly, DECK - 0.22, drop=0.9, reach=6.5, paper='#b8402e' if i % 2 else '#efe2c0')
    pot(r, r.at(-X + 0.35, -Y + 0.35, fl), 1.2)
    # Upstairs: quieter tables by the windows, screens between.
    stair(r, well, fl, DECK)
    floor_over(r, -X, X, -Y, Y, DECK, well)
    ceiling(r, -X, X, -Y, Y, top - 0.02)
    up = way + [((well[0] + well[1]) / 2, -Y + 0.2), ((well[0] + well[1]) / 2, well[2])]
    for k, (tx, ty) in enumerate(((-3.5, -1.7), (-3.5, 1.7), (-0.4, -1.7), (-0.4, 1.7))):
        T = r.at(tx, ty, DECK)
        rug(r, shift(T, z=0.016), 2.3, 2.3, cloth=('kitCloth3f5873', 'kitCloth7a3b34')[k % 2])
        table(r, T, w=1.0, d=1.0, woods=r.dark, sitters=[(2, up), (3, up)] if k in (0, 3) else [])
        tea_things(r, T, cups=4)
    for sy in (-1, 1):
        screen(r, r.at(-2.0, sy * 1.95, DECK, 90), w=1.7)
    for lx, ly in ((-3.5, 0), (-0.4, 0), (2.4, 2.4)):
        lamp(r, lx, ly, top - 0.2, drop=0.5, reach=6.5)
    chest(r, r.at(1.5, Y - 0.3, DECK))
    pot(r, r.at(2.4, Y - 0.35, DECK), 1.2)
    return r


# -- door leaves -------------------------------------------------------------------------------------------

def leaf(spec, lod=0):
    """One door leaf, hung at x = 0 and reaching to +x: boards in a frame with three ledges and a ring each side."""
    m, w, h = kit.Model(spec['name']), spec['w'], spec['h']
    m.box((0.01, -0.02, 0.05), (w - 0.005, 0.02, h - 0.01), wood(P.WOOD)['Z'])
    frame = wood(P.WOOD_DARK)
    for x in (0.01, w - 0.095):
        m.box((x, -0.035, 0.05), (x + 0.09, 0.035, h - 0.01), frame['Z'])
    for z in (0.05, h * 0.42, h - 0.12):
        m.box((0.01, -0.033, z), (w - 0.005, 0.033, z + 0.11), frame['X'])
    if spec['leaf'] == 'lattice':
        for s, face in ((-1, 0), (1, 180)):
            P.panel(m, mat('kitLattice'), (w / 2, s * 0.015, h * 0.71), w - 0.18, h * 0.5, face=face, depth=0.02)
    for s in (-1, 1):
        m.box((w - 0.17, s * 0.05 - 0.015, h * 0.4), (w - 0.11, s * 0.05 + 0.015, h * 0.4 + 0.14), mat('kitBronze'))
    return m


def inside(spec, lod=0):
    r = {'tea': tea_room, 'inn': lodging.inn_room, 'granary': granary.room, 'restaurant': eatery.room, 'house': lambda s: insides.of(s).room(s), 'sect': sectrooms.room, 'city': lambda s: sectrooms.room(s, cityrooms.PLANS)}.get(spec['room'], room)(spec)
    boxes = [dict(zip(('x0', 'y0', 'z0', 'x1', 'y1', 'z1'), c)) for c in r.cols]
    use = spec.get('plan') or (spec.get('household') if spec.get('household') in ('guard', 'hall', 'office', *schoolrooms.PLANS) else '')  # what the building is for, where that is not a home or a shop
    return r.m, {'boxes': boxes, 'spots': r.spots, 'lights': r.lights, 'use': use, **({'things': r.things} if getattr(r, 'things', None) else {})}


# -- what is built (build.py's VARIANTS; last, so that every material is there) -------------------------------

#   the closed building it opens, its size, storeys, wealth and roof as build.py has them; the stair's side and how
#   far from the front it starts; and the rooms: one building takes one of them and keeps it
OPEN = [
    ('resCommonI', 'res', 6.5, 8.2, 1, 1, 'hip', {}, [{'household': 'weaver'}, {'household': 'scholar'}, {'household': 'elders'}, {'household': 'kin'}]),
    ('resCommonF', 'res', 8.4, 9.0, 1, 1, 'hip', {}, [{'household': 'weaver'}, {'household': 'elders'}, {'household': 'kin'}]),
    ('resCommonG', 'res', 8.2, 9.0, 2, 1, 'gable', {'stair': 1, 'stairFrom': 0.95}, [{'household': 'scholar'}, {'household': 'weaver'}]),
    ('resCommonE', 'res', 4.4, 4.3, 1, 1, 'gable', {}, [{'household': 'family'}]),
    ('resPoorC', 'res', 6.0, 4.6, 1, 0, None, {}, [{'household': 'family'}]),
    ('resPoorA', 'res', 7.0, 5.0, 1, 0, None, {}, [{'household': 'family'}]),
    ('resCommonD', 'res', 7.0, 5.0, 1, 1, 'hip', {}, [{'household': 'family'}]),
    ('resPoorB', 'res', 8.5, 5.5, 1, 0, 'gable', {}, [{'household': 'family'}]),
    ('resCommonH', 'res', 11.2, 4.6, 1, 1, 'gable', {}, [{'household': 'scholar'}]),
    ('resCommonA', 'res', 10.0, 6.0, 1, 1, 'hip', {}, [{'household': 'weaver'}, {'household': 'scholar'}, {'household': 'guard'}, {'household': 'hall'}]),
    ('resCommonB', 'res', 9.0, 6.0, 2, 1, 'gable', {'stair': 1, 'stairFrom': 0.8}, [{'household': 'family'}]),
    ('resCommonC', 'res', 12.0, 6.5, 1, 1, 'gable', {}, [{'household': 'weaver'}, {'household': 'guard'}]),
    ('resRichA', 'res', 13.0, 7.5, 1, 2, 'hip', {}, [{'household': 'scholar'}, {'household': 'hall'}, {'household': 'office'}]),
    ('resRichC', 'res', 16.0, 8.0, 1, 2, 'hip', {}, [{'household': 'scholar'}, {'household': 'hall'}]),
    # the country's (country.py HOUSES), by what each village lives by
    *[(n, 'res', w, d, st, wl, roof, x, [{'household': h} for h in {'farmH': ('farmer', 'weaver'), 'cabin': ('hunter', 'family'), 'miner': ('miner', 'family')}[n[:5]]][:1 if w < 8 else 2])
      for n, w, d, st, wl, roof, x in country.HOUSES],
    # a water town's own (watertown.py)
    *[(n, k, w, d, st, wl, roof, x, inside_) for n, k, w, d, st, wl, roof, x, inside_ in watertown.HOUSES],
    ('shopPoorA', 'shop', 5.0, 10.0, 1, 0, None, {}, [{'trade': 'mixed'}, {'trade': 'pottery'}]),
    ('shopCommonA', 'shop', 6.0, 11.0, 1, 1, None, {}, [{'trade': 'cloth'}, {'trade': 'herbs'}, {'trade': 'mixed'}]),
    ('shopCommonC', 'shop', 4.9, 14.0, 2, 1, None, {'stair': 1, 'stairFrom': 7.6}, [{'trade': 'herbs'}, {'trade': 'mixed'}]),
    ('shopRichA', 'shop', 7.5, 13.0, 2, 2, None, {'stair': 1, 'stairFrom': 6.8}, [{'trade': 'cloth'}, {'trade': 'pottery'}]),
    ('shopRichB', 'shop', 8.0, 14.0, 2, 2, None, {'stair': -1, 'stairFrom': 7.6}, [{'trade': 'mixed'}]),
    ('shopPoorB', 'shop', 5.5, 10.5, 2, 0, None, {'stair': 1, 'stairFrom': 4.9}, [{'trade': 'pottery'}, {'trade': 'herbs'}]),
    ('shopPoorC', 'shop', 5.0, 13.8, 1, 0, None, {}, [{'trade': 'herbs'}, {'trade': 'mixed'}]),
    ('shopCommonB', 'shop', 6.5, 12.0, 2, 1, None, {'stair': 1, 'stairFrom': 6.1}, [{'trade': 'cloth'}, {'trade': 'pottery'}, {'trade': 'herbs'}]),
]


def variants():
    out = []
    for name, kind, w, d, storeys, wealth, roof, stairs, inside_ in OPEN:
        of = dict(stairs, open=True, roof=roof)
        out.append((kind, name + 'Open', w, d, storeys, wealth, dict(of, base=name)))
        out += [('room', f'{name}Room{i}', w, d, storeys, wealth, dict(h, kind=kind, room='kit', base=name, of=of)) for i, h in enumerate(inside_)]
    return out + sectrooms.variants() + sectrooms.variants(cityrooms.OPEN, 'city') + [
        ('tea', 'teahouseOpen', 14.0, 12.0, 2, 1, {'open': True}),
        ('room', 'teahouseRoom0', 14.0, 12.0, 2, 1, {'room': 'tea'}),
        ('tea', 'innOpen', 11.9, 5.2, 2, 1, {'open': True, 'house': 'inn'}),
        ('room', 'innRoom0', 11.9, 5.2, 2, 1, {'room': 'inn'}),
        ('leaf', 'leafInn', 1.25, 0.1, 1, 1, {'leaf': 'lattice', 'h': 2.975}),
        ('leaf', 'leafSingle', 1.1, 0.1, 1, 1, {'leaf': 'plank', 'h': 2.3}),
        ('leaf', 'leafDouble', 0.9, 0.1, 1, 1, {'leaf': 'lattice', 'h': 2.5}),
        ('leaf', 'leafHall', 1.0, 0.1, 1, 2, {'leaf': 'lattice', 'h': 3.0}),  # a great hall's: Unity fits it to each doorway
        ('leaf', 'leafTea', 1.476, 0.1, 1, 1, {'leaf': 'lattice', 'h': 3.075}),
    ] + granary.variants() + eatery.variants() + insides.opened(None) + insides.rooms()
