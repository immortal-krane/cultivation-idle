"""One span of the Blood Moon Palace's lantern bridge (docs/map-sheets/blackwind-marsh.md, number 6):
10 m of plank deck 3.2 m wide on posts in the Moon Water, a rail either side, and a red lantern on a
black pole at its far end. The bridge is laid as many spans as it needs (site.ts, BRIDGE_SPAN).

It floats as a boat does (buildingModels.ts, AFLOAT_OF): its base sits 1 m under the water, so the
posts stand in it, and the deck top is 2.55 m above the base, level with the shore and the island.
The deck runs along Y.
"""
import kit
import parts as P
import palace as B

DECK = 2.55


def build():
    m = kit.Model('lanternBridge')
    M = B.mats()
    wood = P.timber('#4a3a2c')
    plank = P.planked('#5d4a37', width=0.3)
    # Posts in pairs, a crossbeam on each pair, two stringers along under the deck.
    for y in (-4.4, 0, 4.4):
        for sx in (-1, 1):
            m.box((sx * 1.35 - 0.14, y - 0.14, 0), (sx * 1.35 + 0.14, y + 0.14, DECK - 0.3), wood['Z'], skip=('bottom',))
        m.box((-1.6, y - 0.15, DECK - 0.48), (1.6, y + 0.15, DECK - 0.3), wood['X'])
    for sx in (-1, 1):
        m.box((sx * 1.1 - 0.12, -5, DECK - 0.3), (sx * 1.1 + 0.12, 5, DECK - 0.15), wood['Y'])
    m.box((-1.6, -5, DECK - 0.15), (1.6, 5, DECK), plank, skip=('bottom',))
    # The rails: a post every 2.5 m, a top rail and a mid rail.
    for sx in (-1, 1):
        for y in (-5 + 0.1, -2.5, 0, 2.5, 5 - 0.1):
            m.box((sx * 1.5 - 0.07, y - 0.07, DECK), (sx * 1.5 + 0.07, y + 0.07, DECK + 1.0), M['red']['Z'])
        for z in (DECK + 0.5, DECK + 0.95):
            m.box((sx * 1.5 - 0.06, -5, z - 0.05), (sx * 1.5 + 0.06, 5, z + 0.05), M['red']['Y'])
    # The lantern pole at the span's far end, and its lantern hung from an arm over the deck's edge.
    m.box((1.5 - 0.09, 4.82, DECK), (1.5 + 0.09, 4.98, DECK + 3.2), M['black']['Z'])
    m.box((0.9, 4.84, DECK + 3.05), (1.55, 4.96, DECK + 3.17), M['black']['X'])
    P.lantern(m, (0.95, 4.9, DECK + 2.55), r=0.3, paper=B.LANTERN, wood=B.BLACK)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
