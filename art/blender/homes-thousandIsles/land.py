"""The Thousand Isles' own houses (land 12): whitewashed and shell-pink coral stone, pale palm thatch on the fishers' houses and
turquoise glazed tile where the pearl trade has paid, turquoise doors, a pale cloth shade over the door, glass floats and jars."""
import homes
import parts as P

SET, REGION, PREFIX = 'homesIsles', 'thousandIsles', 'hmIsles'
PALM, GLAZE = '#c9b574', '#2f8a8c'
homes.walls({'isleWhite': lambda: homes.paint('#f0e8d8'),                     # whitewash over coral stone
             'islePink': lambda: homes.paint('#e3bba6'),                      # shell-pink wash
             'isleCoral': lambda: P.stone(0.6, 0.3, hexcol='#d6cab5'),        # bare coral blocks
             'isleDrift': lambda: P.timber('#b89c74')['X']})                  # bleached driftwood boards
S = homes.maker(wall='isleWhite', frame='#9a7a52', foot='#c9bda6', plinth='#c9bda6', door='#2f7f90', tile=GLAZE, eave='#9a7a52', wood='#a8845a', straw=PALM, pitch=0.95, reach=1.0,
                awning='#e9e1cd', jar='#3f6e7a', jarLid='#e9e1cd', finial='#f2ede0', roofx=(), extras=('awning', 'floats'))

HOUSES = homes.rows(PREFIX, S, [
    ('HouseA', 'hip', dict(thatch=True, roofx=('ridgePoles',), extras=('floats', 'jars'))),
    ('HouseB', 'gable', dict(porch=True, thatch=True, wall='isleDrift', roofx=('ridgePoles',), extras=('floats',))),
    ('HouseD', 'hip', dict(thatch=True, wall='islePink', roofx=('ridgePoles',), extras=('jars',))),
    ('HouseF', 'gable', dict(wall='isleCoral', extras=('floats', 'jars'))),
    ('Cottage', 'hip', dict(wall='islePink', dado=0.84)),
    ('LongHouse', 'hip', dict(dado=0.84, extras=('awning', 'floats', 'bench'))),
    ('DeepHouse', 'hip', dict(wall='isleCoral')),
    ('TallHouse', 'hip', dict(wall='isleCoral', upper='isleWhite', balcony=True, extras=('awning',))),
    ('Hall', 'hip', dict(wall='islePink', dado=0.8, roofx=('finials',), extras=('awning', 'doorLanterns'))),
    ('ShopLow', None, dict(dado=0.84, extras=())),
    ('ShopTall', None, dict(wall='isleCoral', upper='islePink', extras=())),
], folk='family')
BARNS = homes.barns(PREFIX, S, barn_roof='hip',
                    barn_kw=dict(thatch=True, wall='isleDrift', stock=('baskets', 'barrels', 'jars'), board='#b89c74', crop='#d9d2c0', extras=(), roofx=('ridgePoles',)),
                    shed_kw=dict(thatch=True, board='#b89c74', shedStock=('baskets', 'crates'), crop='#d9d2c0', extras=()))
