"""Venom Jungle's own houses (land 11): split-bamboo and woven-mat walls on posts off the wet ground, under tall olive palm
thatch with deep eaves and crossed poles on the ridge, creeper up the corners and herbs and gourds drying along the beam."""
import homes
import parts as P

SET, REGION, PREFIX = 'homesJungle', 'venomJungle', 'hmJungle'
homes.walls({'jungBamboo': lambda: P.timber('#a99b57')['Z'],                  # split bamboo, upright
             'jungMat': lambda: homes.paint('#8f8050', bands=True),           # woven palm mat
             'jungDark': lambda: P.timber('#5c4c30')['Z']})                   # ironwood boards
S = homes.maker(wall='jungBamboo', thatch=True, straw='#6e693f', frame='#4a3a24', plinth='#5f6152', foot='#5f6152', door='#6a5530', pitch=1.35, reach=1.15,
                leaf='#4a6b35', roofx=('ridgePoles',), extras=('stilts', 'vines', 'bundles'))

HOUSES = homes.rows(PREFIX, S, [
    ('HouseA', 'hip', dict()),
    ('HouseB', 'gable', dict(porch=True, wall='jungMat')),
    ('HouseD', 'hip', dict(wall='jungMat', extras=('stilts', 'vines'))),
    ('HouseF', 'gable', dict(wall='jungDark', extras=('stilts', 'bundles'))),
    ('Cottage', 'hip', dict(porch=True, extras=('stilts', 'bundles'))),
    ('LongHouse', 'hip', dict(wall='jungMat', extras=('stilts', 'vines', 'bundles', 'bench'))),
    ('DeepHouse', 'hip', dict(wall='jungDark')),
    ('TallHouse', 'gable', dict(wall='jungDark', upper='jungBamboo', balcony=True)),
    ('Hall', 'hip', dict(wall='jungDark', extras=('stilts', 'vines', 'doorLanterns'))),
    ('ShopLow', None, dict(extras=('vines',))),
    ('ShopTall', None, dict(wall='jungDark', upper='jungBamboo', extras=())),
], folk='hunter')
BARNS = homes.barns(PREFIX, S, barn_roof='hip', barn_kw=dict(stock=('baskets', 'sacks', 'jars'), board='#5c4c30', crop='#7a8a3a', extras=(), barnExtras=('vines',)),
                    shed_kw=dict(board='#5c4c30', shedStock=('baskets', 'logs'), crop='#7a8a3a', extras=(), roofx=()))
