"""Kunlun Range's own houses (land 7): thick whitewashed stone under flat roofs, a dark red band round every roof's edge, lines of
small flags from a corner pole, a ram's horns over the door and a heap of flat stones beside it. Miners and herders live here."""
import homes
import parts as P

SET, REGION, PREFIX = 'homesKunlun', 'kunlun', 'hmKunlun'
homes.walls({'kunWhite': lambda: homes.paint('#dedad0'),                      # whitewash over stone
             'kunStone': lambda: P.stone(0.8, 0.34, hexcol='#a59f92'),        # the range's pale dressed stone, left bare
             'kunOchre': lambda: homes.paint('#b88c58')})                     # ochre wash, on a herder's hut
S = homes.maker(wall='kunWhite', frame='#3b2b24', foot='#8f897c', plinth='#8f897c', door='#7a2f28', tile='#4d5258', cap='#6e2f2a', parapet=0.5,
                shopRoof='flat', chimney='#8f897c', roofx=(), extras=('horns', 'cairn'))

HOUSES = homes.rows(PREFIX, S, [
    ('HouseA', 'flat', dict(dado=0.84, roofx=('flags',))),
    ('HouseB', 'flat', dict(wall='kunStone', extras=('horns', 'cairn', 'bench'))),
    ('HouseD', 'flat', dict(wall='kunStone')),
    ('HouseF', 'flat', dict(wall='kunOchre', dado=0.84)),
    ('Cottage', 'flat', dict(wall='kunStone', extras=('horns', 'bench'))),
    ('LongHouse', 'flat', dict(dado=0.84, roofx=('flags',), extras=('horns', 'cairn', 'bench'))),
    ('DeepHouse', 'flat', dict(wall='kunStone', roofx=('flags',))),
    ('TallHouse', 'flat', dict(wall='kunStone', upper='kunWhite', balcony=True, roofx=('flags',))),
    ('Hall', 'flat', dict(dado=0.8, roofx=('finials', 'flags'), extras=('horns', 'doorLanterns'))),
    ('ShopLow', None, dict(dado=0.84, extras=())),
    ('ShopTall', None, dict(wall='kunStone', upper='kunWhite', extras=())),
], folk='miner')
BARNS = homes.barns(PREFIX, S, barn_roof='flat', shed_roof='flat',
                    barn_kw=dict(wall='kunStone', stock=('hay', 'ore', 'sacks'), board='#5a4636', extras=()),
                    shed_kw=dict(wall='kunStone', shedWall=True, shedStock=('ore', 'crates'), extras=()))
