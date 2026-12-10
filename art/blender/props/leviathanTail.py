"""The leviathan's tail off Leviathan Coast (docs/map-sheets/leviathan-coast.md, 7): the end of its
spine, about 24 m long, tapering from the rib cage out into the waves, the last bones half under the
water. The spine runs along Y, the tip towards +Y.
"""
import kit
import harbour as H


def build():
    m = kit.Model('leviathanTail')
    B = H.bone_mats()
    # In three runs, rising a little over a sandbar and sinking again towards the tip.
    H.spine(m, B, -12, -4, 3.2, 3.6, 0.8, 0.65)
    H.spine(m, B, -4, 4, 3.6, 2.4, 0.65, 0.45, every=1.8)
    H.spine(m, B, 4, 12, 2.4, 0.2, 0.45, 0.22, every=1.5)
    # The last short ribs, stubs into the sand.
    for y in (-10, -7):
        for s in (-1, 1):
            H.rib(m, B['bone'], s, y, 3.4, 3.2, r=0.32)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
