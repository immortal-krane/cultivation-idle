"""A side hall of the Blood Moon Palace (docs/map-sheets/blackwind-marsh.md): about 14 m by 8 m, one
storey, the palace's side halls on the court and its disciples' halls at the back.

A low dark stone terrace with steps to the door, a row of red pillars along the front, pale walls in
a red frame with lattice windows, and a black hipped roof whose ridge curls up into horns.
The front faces -Y.
"""
from mathutils import Matrix

import kit
import parts as P
import palace as B


def build():
    m = kit.Model('palaceSideHall')
    M = B.mats()
    floor = 0.8
    m.box((-7, -3.4, 0), (7, 4, floor), M['stone'], skip=('bottom',))
    P.steps(m, 0, -3.4, 3.4, 3, floor, P.stone(0.9, 0.22, hexcol=B.STONE), run=0.2, cheeks=M['stoneFlat'])
    x, y0, y1, top = 5.6, -2.2, 3.4, floor + 4.0
    B.storey(m, M, x, y0, y1, floor, top, door_w=2.4, name='palaceSideHall')
    py = -2.95
    for k in range(6):
        px = -x + k * (2 * x / 5)
        at = Matrix.Translation((px, py, 0))
        m.lathe([(0, floor), (0.2, floor), (0.2, top - 0.2), (0, top - 0.2)], M['red']['Z'], n=8, sharp_rings=True, M=at)
    m.box((-x - 0.2, py - 0.12, top - 0.2), (x + 0.2, py + 0.12, top + 0.05), M['red']['X'])
    wall_r, cy = (y1 - py) / 2, (py + y1) / 2
    half, rise = (6.95, 3.65), 2.0
    eave = P.eave_for(top, wall_r, half[1], rise)
    P.roof(m, half, (3.4, 0), eave, eave + rise, M['tiles'], at=(0, cy), lift=0.42, row_gap=0.75, tile_r=0.11, tile_len=1.0, lapped=False, horn=1.3)
    B.eave_lanterns(m, [(-4.5, py - 0.4), (4.5, py - 0.4)], top - 0.6)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
