"""A stone tower of a sect's seat, from the world map (docs/map-sheets/azure-foothills.md, 4): about
6 m square and 14 m tall, with a tiled cap.

A square shaft of dressed stone, a little wider at its foot, on a footing course: a plank door at
the bottom, arrow slits up each face, a jutting course of stone under the top, a short lookout of
red timber with an open window each way, and a steep tiled roof with a stone finial.

All its stone is in the lower part (buildingModels.ts, PLINTH_OF): stone above the line where the
timber begins would be repainted as plaster.
"""
from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('stoneTower')
    red, wood = P.timber(P.RED), P.timber(P.WOOD_DARK)
    stone = P.stone(1.0, 0.45, P.STONE)
    cap = P.flat(P.STONE_DARK)
    dark = kit.material('slitDark', '#2a2826')
    foot, shaft, look = 1.2, 9.6, 11.4  # the top of the footing, of the stone, and of the lookout

    # The footing, the shaft narrowing as it rises, and the jutting course under the lookout.
    m.taper((0, 0), 0, foot, (6.0, 6.0), (5.6, 5.6), stone, skip=('bottom',))
    m.taper((0, 0), foot, shaft - 0.5, (5.3, 5.3), (4.5, 4.5), stone, skip=('bottom',))
    m.taper((0, 0), shaft - 0.5, shaft - 0.2, (4.5, 4.5), (5.0, 5.0), cap)
    m.box((-2.5, -2.5, shaft - 0.2), (2.5, 2.5, shaft), cap)
    # A block at each corner of the footing.
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * 2.75 - 0.35, sy * 2.75 - 0.35, 0), (sx * 2.75 + 0.35, sy * 2.75 + 0.35, foot + 0.25), cap, skip=('bottom',))

    # The door at the foot, in a stone frame, and the arrow slits up each face.
    P.panel(m, kit.decal('towerDoor', P.WOOD_DARK, P.door(P.WOOD_DARK, 1, 4, studs=True)), (0, -2.74, 1.55), 1.5, 2.5, depth=0.1)
    m.box((-0.95, -2.86, 2.8), (0.95, -2.6, 3.1), cap)
    def face_at(z):
        """How far out the shaft's face is at a height: it leans in as it rises."""
        return 2.65 - 0.4 * (z - foot) / (shaft - 0.5 - foot) + 0.02

    for face in (0, 90, 180, -90):
        M = kit.rot_z(face)
        for z in (4.6, 7.2):
            lo, hi = z - 0.75, z + 0.75
            slit = [(-0.14, -face_at(lo), lo), (0.14, -face_at(lo), lo), (0.14, -face_at(hi), hi), (-0.14, -face_at(hi), hi)]
            m.add(slit, [(0, 1, 2, 3)], dark, smooth=False, hint=(0, -1, 0), M=M)

    # The lookout: a red frame with an open window each way, dark behind.
    a = 2.15
    P.shell(m, -a, a, -a, a, shaft, look, P.flat(P.PLASTER), red, post=0.16, round_posts=False, rail=shaft + 0.7, sill=False, posts_x=(-0.75, 0.75), posts_y=(-0.75, 0.75))
    for face in (0, 90, 180, -90):
        M = kit.rot_z(face)
        m.box((-0.6, -a - 0.1, shaft + 0.78), (0.6, -a + 0.02, look - 0.26), dark, M=M)
    for sx in (-1, 1):
        for sy in (-1, 1):
            P.brackets(m, sx * a, sy * a, look - 0.24, wood, [(sx, 0), (0, sy)], n=2, reach=0.6)

    # The steep roof and its finial.
    rise = 2.5
    # A little above the frame's top, so its beam, standing out past the wall, stays under the tiles.
    eave = P.eave_for(look, a, 3.5, rise, top=0.2) + 0.12
    P.roof(m, (3.5, 3.5), (0.2, 0.2), eave, eave + rise, P.tile_mats(), lift=0.4, row_gap=0.55, tile_r=0.1, tile_len=0.7, lapped=False)
    peak = eave + rise
    m.box((-0.3, -0.3, peak - 0.14), (0.3, 0.3, peak + 0.1), cap)
    m.lathe([(0, 0), (0.22, 0), (0.25, 0.12), (0.11, 0.28), (0.16, 0.4), (0, 0.62)], cap, n=4, sharp_rings=True, M=Matrix.Translation((0, 0, peak + 0.09)) @ kit.rot_z(45))

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
