"""A set of its own (--set turfed), so that no sheet and no model that stands changes: pieces of the Sands as they stand in green lands.

  tombMouthTurf   tombMouth, same place and same turn, its three heaps earth grown over with grass and not blown sand, its stone grey.
"""
import dunes
import landmarks as L
import parts as P


def tomb_mouth_turf(spec, lod=0):
    was = dunes._drift, dunes._block, dunes._pale
    turf, dry = P.flat('#5f7440', name='turfedGrass', scale=1.6, depth=0.2), P.flat('#6f7a48', name='turfedDry', scale=1.6, depth=0.2)
    heaps = []

    def heap(m, at, r, tall, lod, wobble=0.0, squash=0.7):
        flat, heaps_ = P.flat, heaps
        P.flat = lambda *a, **k: dry if len(heaps_) == 1 else turf
        try:
            was[0](m, at, r, tall, lod, wobble, squash)
        finally:
            P.flat = flat
        heaps_.append(r)
    dunes._drift, dunes._block, dunes._pale = heap, lambda: P.stone(1.7, 0.8, hexcol='#7f8478'), lambda: P.flat('#969a8b', name='turfedPale', bands=True)
    try:
        return dunes.tomb_mouth(spec, lod)
    finally:
        dunes._drift, dunes._block, dunes._pale = was


L.RECIPES['tombMouthTurf'] = tomb_mouth_turf
BUILDINGS = [('tombMouthTurf', 24.0, 22.0, {'land': 'tombMouthTurf', 'base': 'tombMouth'})]
PROPS = []
