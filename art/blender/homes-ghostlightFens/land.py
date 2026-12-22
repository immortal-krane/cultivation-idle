"""Ghostlight Fens' own houses (land 13): pale clay daub between black tarred posts, on stilts over the wet, under grey-green
reed thatch gone soft with damp, a corpse-pale green lantern either side of each door and white paper charms on the posts."""
import homes
import parts as P

SET, REGION, PREFIX = 'homesFens', 'ghostlightFens', 'hmFens'
homes.walls({'fenDaub': lambda: homes.paint('#c3c3ac'),                       # pale fen clay
             'fenWattle': lambda: homes.paint('#9c967c', bands=True),         # wattle showing through
             'fenTar': lambda: P.timber('#35332f')['Z']})                     # tarred boards
S = homes.maker(wall='fenDaub', thatch=True, straw='#787b63', frame='#2c2a26', wood='#5e4a36', plinth='#63665c', foot='#63665c', door='#3c4a40', pitch=1.2, reach=1.0,
                paper='#bfe8b0', charm='#e9e6da', charmInk='#3c4a40', roofx=('ridgePoles',), poleWood='#2c2a26', extras=('stilts', 'doorLanterns', 'charms'))

HOUSES = homes.rows(PREFIX, S, [
    ('HouseA', 'hip', dict()),
    ('HouseB', 'gable', dict(porch=True, wall='fenWattle')),
    ('HouseD', 'gable', dict(wall='fenDaub')),
    ('HouseF', 'hip', dict(wall='fenWattle', extras=('stilts', 'doorLanterns'))),
    ('Cottage', 'hip', dict(porch=True, extras=('stilts', 'doorLanterns', 'bench'))),
    ('LongHouse', 'hip', dict(wall='fenDaub', extras=('stilts', 'doorLanterns', 'charms', 'fishLine'))),
    ('DeepHouse', 'hip', dict()),
    ('TallHouse', 'gable', dict(wall='fenTar', upper='fenDaub', balcony=True)),
    ('Hall', 'hip', dict(lanternSize=0.22)),
    ('ShopLow', None, dict(extras=())),
    ('ShopTall', None, dict(wall='fenTar', upper='fenDaub', extras=())),
])
BARNS = homes.barns(PREFIX, S, barn_roof='hip',
                    barn_kw=dict(wall='fenTar', stock=('barrels', 'baskets', 'hay'), board='#35332f', hay='#8f8a62', crop='#c9c4a8', extras=(), barnExtras=()),
                    shed_kw=dict(board='#35332f', shedStock=('barrels', 'logs'), extras=(), roofx=()))
