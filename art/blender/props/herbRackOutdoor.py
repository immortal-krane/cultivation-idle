"""An outdoor bamboo drying rack, from art/model-refs/props/herbRackOutdoor.png: three tiers of flat woven
trays with herbs and roots laid out to dry."""
from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('herbRackOutdoor')
    cane = P.timber('#c7a84f', depth=0.14)
    tray = kit.stone_blocks('wovenTray', '#c9a55c', P.shade('#c9a55c', 0.68), width=0.06, row=0.06, depth=0.14)
    for sx in (-1, 1):
        for sy in (-1, 1):
            P.pole(m, (sx * 0.5, sy * 0.3, 0), (sx * 0.46, sy * 0.27, 1.6), 0.035, cane['Z'])
    herbs = ['#8c9a62', '#b0392b', '#c9a23f']
    for i, z in enumerate((0.45, 0.9, 1.35)):
        for sy in (-1, 1):
            P.pole(m, (-0.58, sy * 0.29, z), (0.58, sy * 0.29, z), 0.028, cane['X'])
        for sx in (-1, 1):
            P.pole(m, (sx * 0.49, -0.36, z + 0.03), (sx * 0.49, 0.36, z + 0.03), 0.028, cane['Y'])
        at = Matrix.Translation((0, 0, z + 0.06))
        m.lathe([(0, 0), (0.5, 0), (0.56, 0.07), (0.52, 0.07), (0.47, 0.025), (0, 0.025)], tray, n=12, M=at, sharp_rings=(1, 2, 3))
        P.ball(m, (0, 0, z + 0.1), 0.4, P.flat(herbs[i], scale=22, depth=0.25), n=10, squash=(1, 1, 0.09), rings=4)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
