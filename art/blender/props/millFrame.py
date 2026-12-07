"""The frame the great waterwheel turns in (greatWheel.py): a stone pier either side of the millrace
carrying the axle's housings, each braced with timber. The model's foot is the wheel's lowest point
(0.4 m under the water); the bank the braces stand on is BANK above that, and the hub 7 m up."""
import kit
import parts as P

HUB = 7.0
BANK = 1.6


def build():
    m = kit.Model('millFrame')
    wood, dark = P.timber('#9a5f33'), P.timber('#7a4a28')
    stone = P.stone(0.9, 0.35)
    for sy in (-1, 1):
        y = sy * 2.1
        # A stone pier from the race's bed to under the housing, wider at its foot.
        m.taper((0, y), -1.4, HUB - 0.75, (2.6, 1.3), (1.5, 1.0), stone)
        # The housing block the axle turns in, and a cap board over it.
        m.box((-0.75, y - 0.5, HUB - 0.75), (0.75, y + 0.5, HUB + 0.6), wood['Y'])
        m.box((-0.95, y - 0.62, HUB + 0.6), (0.95, y + 0.62, HUB + 0.78), dark['X'])
        # Braces down to the ground either side.
        for sx in (-1, 1):
            m.strut((sx * 3.4, y, BANK + 0.1), (sx * 0.6, y, HUB - 1.6), 0.3, 0.38, dark['Z'])
        m.box((-3.8, y - 0.22, BANK - 0.2), (3.8, y + 0.22, BANK + 0.28), dark['X'], skip=('bottom',))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
