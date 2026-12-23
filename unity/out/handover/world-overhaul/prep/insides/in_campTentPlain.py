"""Inside the plain round tent on the battlefield: two bedrolls and what two people carry. Its shape: in_campTentRed.py."""
from furniture import chest, lamp, stores
from in_campPavilion import Z, spread
from in_campTentRed import tent


def two(h, r):
    way = [(0.0, -2.8), (0.0, -1.0)]
    spread(r, -1.25, 0.2, 0, 'kitCloth5f6e7a', way=[*way, (-0.4, 0.0)])
    spread(r, 1.25, 0.2, 0, 'kitCloth5d6b4a', way=[*way, (0.4, 0.0)])
    chest(r, r.at(0.45, 1.75, Z, 0), w=0.7)
    stores(r, r.at(-0.55, 1.7, Z, 0), w=0.9)
    r.spot('sit', r.at(0.0, 0.9, Z), 0, 0, 0, way=way, look='pilgrim')
    lamp(r, 0.0, 0.1, 2.95, drop=1.6, reach=4.5)


HOUSE = tent('campTentPlain', 2.3, 'kitClothd8cdb2', '#d8c7a3', two)
