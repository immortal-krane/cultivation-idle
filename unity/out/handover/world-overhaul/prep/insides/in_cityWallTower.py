"""Inside the watch house on a wall tower (landmarks.wall_tower): one room for the two who are on the wall tonight.

Nothing climbs to a tower's deck: it stands 1.5 m (2.4 at the corners) over the wall's walk, and no stair goes up the wall.
One can only fly there. The corner towers have the same room, a little larger; the storey over it is 2.4 m between its beams
and has no stair, so it stays shut. in_cityCornerTower.py and in_redCornerTower.py use `watch` from here.
"""
from furniture import bed, chest, lamp, rack, table, tea_things
from insides import House, storey_windows
from landmarks import WALL_DECK
from sectpieces import sword_rack


def watch(name, set_, wide, grand):
    deck, a, tall, n = WALL_DECK + (2.4 if grand else 1.5), wide / 2 - (2.2 if grand else 2.1), 3.1 if grand else 2.9, 3 if grand else 2
    z, b, top, door = deck + 0.18, a - 0.26, deck + tall - 0.4, 0.0 if grand else a / 2
    h = House(name, set_)
    h.apart = 'its deck is over the wall, and nothing climbs to it'
    h.windows += storey_windows((a, a), n, n, deck, tall, door='B')
    h.wing('guard')
    h.way_in(door, a, z, 1.3, 2.05, face=180, step=0.95, leaf='none')
    h.space(-b, b, -b, b, z, top)

    def furnish(h, r):
        way = [(door, a + 0.5), (door, b - 0.9)]
        bed(r, r.at(-b + 1.08, -b + 0.55, z, 90), w=0.85, cloth='kitCloth5f6e7a', way=[*way, (0.3, -0.5)])
        chest(r, r.at(-b + 0.3, 0.1, z, 90), w=0.7)
        sword_rack(r, r.at(b - 0.3, 0.75, z, -90), w=1.3, n=4)
        rack(r, r.at(-b + 0.65, b - 0.25, z), 1.1, 'mixed', h=1.7, levels=3)
        M = r.at(1.25, -b + 0.95, z)
        table(r, M, w=0.95, d=0.75, seats=2, woods=r.dark, sitters=[(1, [*way, (0.5, 0.2)])])
        tea_things(r, M, cups=2)
        r.spots[-1]['look'] = 'guard'
        r.spot('stand', r.at(-0.45, 0.5, z, 180), 0, 0, 0, way=way, look='guard')
        lamp(r, 1.25, -b + 0.95, top, drop=0.4, reach=6.0)  # over the table, out of the way
    h.furnish = [furnish]
    return h


HOUSE = watch('cityWallTower', None, 9.9, False)
