"""A small field, from the world map (docs/map-sheets/azure-foothills.md, 13): the plots of yellow
green beside the road south-west of Cloudrest.

A bed of tilled earth 12 m by 9 m inside a low bank, and across it ten rows of a young crop, each
a ridge of earth with the green standing along its top. Low enough to walk over.
"""
import random

import kit
import parts as P

SOIL, SOIL_DARK, BANK = '#6b5236', '#5a442c', '#7d6a48'
CROP, CROP_LIGHT = '#6f9a3c', '#9bb548'


def build():
    m = kit.Model('fieldPlot')
    rng = random.Random(13)
    soil = P.flat(SOIL, scale=1.6, depth=0.16)
    furrow = P.flat(SOIL_DARK, scale=1.6, depth=0.16)
    bank = P.flat(BANK, scale=1.4, depth=0.14)
    crop = [P.flat(CROP, scale=5, depth=0.22), P.flat(CROP_LIGHT, scale=5, depth=0.22)]
    W, D = 6.0, 4.5

    # The bed, and the bank round it, a little uneven.
    m.box((-W + 0.3, -D + 0.3, 0), (W - 0.3, D - 0.3, 0.1), furrow, skip=('bottom',))
    for y0, y1 in ((-D, -D + 0.42), (D - 0.42, D)):
        m.taper((0, (y0 + y1) / 2), 0, 0.24, (2 * W, 0.42), (2 * W - 0.2, 0.2), bank, skip=('bottom',))
    for x0, x1 in ((-W, -W + 0.42), (W - 0.42, W)):
        m.taper(((x0 + x1) / 2, 0), 0, 0.24, (0.42, 2 * D - 0.3), (0.2, 2 * D - 0.5), bank, skip=('bottom',))

    # Ten ridges across it, and the crop along each: short lengths of green, no two quite alike.
    rows = 10
    for i in range(rows):
        y = -D + 0.75 + (2 * D - 1.5) * i / (rows - 1)
        m.taper((0, y), 0.1, 0.24, (2 * W - 1.0, 0.5), (2 * W - 1.1, 0.26), soil, skip=('bottom',))
        x = -W + 0.7
        k = i
        while x < W - 0.9:
            length = rng.uniform(0.7, 1.3)
            h = rng.uniform(0.2, 0.32)
            m.taper((x + length / 2, y + rng.uniform(-0.03, 0.03)), 0.22, 0.24 + h, (length, 0.22), (length * 0.8, 0.06), crop[k % 2], skip=('bottom',))
            x += length + rng.uniform(0.05, 0.2)
            k += 1

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
