"""Mirage Sands' own houses (land 8): sand-coloured mud brick and whitewash under flat roofs, a plastered dome over the better
rooms, doors painted blue against the glare, a cloth shade on poles over the door and water jars standing in it."""
import homes

SET, REGION, PREFIX = 'homesMirage', 'mirageSands', 'hmMirage'
homes.walls({'sandBrick': lambda: homes.paint('#d3ba86', bands=True),         # mud brick in courses
             'sandLime': lambda: homes.paint('#ece3cb'),                      # whitewash
             'sandRose': lambda: homes.paint('#c99c78')})                     # rose clay
S = homes.maker(wall='sandBrick', frame='#7c5c3c', foot='#b9a47c', plinth='#b9a47c', door='#2f6f88', tile='#b0452f', parapet=0.42, shopRoof='flat',
                dome='#e6dcc2', roofx=(), extras=('awning', 'jars'), jar='#9a6a44', awning='#b0452f')

HOUSES = homes.rows(PREFIX, S, [
    ('HouseA', 'flat', dict()),
    ('HouseB', 'flat', dict(wall='sandLime', roofx=('dome',), domeSize=0.26, domeAt=-0.45, awning='#2f6f88')),
    ('HouseD', 'flat', dict(extras=('jars',))),
    ('HouseF', 'flat', dict(wall='sandRose', extras=('awning',), awning='#c9a13c')),
    ('Cottage', 'flat', dict(wall='sandLime', roofx=('dome',), domeSize=0.3)),
    ('LongHouse', 'flat', dict(wall='sandRose', dado=0.84, awning='#c9a13c', extras=('awning', 'jars', 'bench'))),
    ('DeepHouse', 'flat', dict(roofx=('dome',), domeSize=0.33, awning='#2f6f88')),
    ('TallHouse', 'flat', dict(upper='sandLime', balcony=True)),
    ('Hall', 'flat', dict(wall='sandLime', dado=0.8, roofx=('dome', 'finials'), domeSize=0.36, finial='#c9a13c', awning='#2f6f88')),
    ('ShopLow', None, dict(extras=())),
    ('ShopTall', None, dict(wall='sandRose', upper='sandLime', tile='#2f6f88', extras=())),
])
BARNS = homes.barns(PREFIX, S, barn_roof='flat', shed_roof='flat',
                    barn_kw=dict(stock=('jars', 'sacks', 'baskets'), board='#8a6a44', crop='#b98a3a', extras=()),
                    shed_kw=dict(shedWall=True, shedStock=('jars', 'crates'), extras=()))
