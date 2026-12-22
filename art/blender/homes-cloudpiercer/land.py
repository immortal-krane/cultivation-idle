"""Cloudpiercer's own houses (land 15): white plaster and pale cedar on pale granite, under slate-blue glazed tile whose corners
sweep up hard, a gilt ball at each end of the ridge, cream lanterns at the doors and a long white banner on a pole."""
import homes
import parts as P

SET, REGION, PREFIX = 'homesCloud', 'cloudpiercer', 'hmCloud'
homes.walls({'cloudWhite': lambda: homes.paint('#f1efe8'),                    # cloud-white plaster
             'cloudCedar': lambda: P.timber('#b28c5c')['Z'],                  # pale cedar boards
             'cloudStone': lambda: P.stone(0.9, 0.3, hexcol='#c9c7c0')})      # pale granite
S = homes.maker(wall='cloudWhite', frame='#8a5a3a', foot='#b5b3ac', plinth='#b5b3ac', door='#8f3a2e', tile='#5b7590', eave='#8a5a3a', pitch=1.1, reach=1.0, lift=0.62,
                finial='#c9a13c', banner='#eeeae0', paper='#f2e6c4', roofx=('finials',), extras=('doorLanterns',))

HOUSES = homes.rows(PREFIX, S, [
    ('HouseA', 'hip', dict(dado=0.84, roofx=())),
    ('HouseB', 'hip', dict(porch=True, wall='cloudCedar', roofx=())),
    ('HouseD', 'gable', dict(wall='cloudCedar', dado=0.84, roofx=())),
    ('HouseF', 'hip', dict(wall='cloudStone', roofx=())),
    ('Cottage', 'hip', dict(dado=0.84, extras=('doorLanterns', 'bench'))),
    ('LongHouse', 'hip', dict(wall='cloudCedar', dado=0.84, extras=('doorLanterns', 'banner'))),
    ('DeepHouse', 'hip', dict(wall='cloudStone', roofx=())),
    ('TallHouse', 'hip', dict(wall='cloudStone', upper='cloudWhite', balcony=True, roofx=(), extras=('doorLanterns', 'banner'))),
    ('Hall', 'hip', dict(dado=0.8, lanternSize=0.22, extras=('doorLanterns', 'banner'))),
    ('ShopLow', None, dict(wall='cloudCedar', dado=0.84, extras=())),
    ('ShopTall', None, dict(wall='cloudStone', upper='cloudWhite', extras=())),
])
BARNS = homes.barns(PREFIX, S, barn_roof='hip', barn_kw=dict(wall='cloudCedar', stock=('hay', 'sacks', 'baskets'), board='#b28c5c', extras=(), roofx=()),
                    shed_kw=dict(board='#b28c5c', tile='#5b7590', shedStock=('logs', 'baskets'), extras=(), roofx=()))
