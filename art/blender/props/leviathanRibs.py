"""A run of the leviathan's rib cage off Leviathan Coast (docs/map-sheets/leviathan-coast.md, 7): a
stretch of its spine with three pairs of ribs arching from it down into the sand. Three of these,
each narrower than the last, read as one cage narrowing from 36 m across to 15 m:
leviathanRibsWide, leviathanRibsMid and leviathanRibsNarrow (each its own file, built from this).
The spine runs along Y.
"""
import kit
import harbour as H

SIZES = {
    'leviathanRibsWide': (36.0, 14.0, 0.7),
    'leviathanRibsMid': (26.0, 11.0, 0.6),
    'leviathanRibsNarrow': (15.0, 7.5, 0.45),
}


def build(name):
    across, top, r = SIZES[name]
    m = kit.Model(name)
    B = H.bone_mats()
    H.spine(m, B, -10, 10, top + r * 0.6, top + r * 0.2, r * 1.6, r * 1.3)
    for y in (-6.5, 0, 6.5):
        for s in (-1, 1):
            H.rib(m, B['bone'], s, y, top, across / 2, r=r)
    return m.finish()
