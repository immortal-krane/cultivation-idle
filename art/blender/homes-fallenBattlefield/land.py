"""The Fallen Battlefield's own houses (land 14): low houses of dark field stone and rust-brown boards mended with whatever the
field gave up, under charred shingle weighted with stones, a deep roof over the door for the rain, old shields and spears
leaning by it and a tattered banner on a pole."""
import homes
import parts as P

SET, REGION, PREFIX = 'homesField', 'fallenBattlefield', 'hmField'
homes.walls({'fieldPlank': lambda: P.timber('#604c3e')['Z'],                  # rust-brown boards
             'fieldStone': lambda: P.stone(0.9, 0.36, hexcol='#615f5c'),      # dark field stone
             'fieldEarth': lambda: homes.paint('#8c7c68', bands=True)})       # trampled earth, rammed
S = homes.maker(wall='fieldPlank', frame='#3a302a', foot='#55534f', plinth='#55534f', door='#4a3a30', tile='#4b4745', eave='#3a302a', wood='#6b4f38', pitch=0.9, reach=0.8,
                stones='#77746e', banner='#6e2a24', tattered=True, roofx=('stones',), extras=('shields', 'patches'))

HOUSES = homes.rows(PREFIX, S, [
    ('HouseA', 'gable', dict(dado=1.1)),
    ('HouseB', 'gable', dict(porch=True, wall='fieldStone', extras=('shields',))),
    ('HouseD', 'gable', dict(wall='fieldEarth', extras=('patches',))),
    ('HouseF', 'gable', dict(dado=1.1, extras=('shields', 'patches', 'banner'))),
    ('Cottage', 'gable', dict(porch=True, wall='fieldEarth', dado=0.84)),
    ('LongHouse', 'gable', dict(porch=True, wall='fieldStone', extras=('shields', 'banner'))),
    ('DeepHouse', 'hip', dict(dado=1.1)),
    ('TallHouse', 'gable', dict(wall='fieldStone', upper='fieldPlank', extras=('shields', 'patches', 'banner'))),
    ('Hall', 'hip', dict(wall='fieldStone', extras=('shields', 'banner', 'doorLanterns'))),
    ('ShopLow', None, dict(dado=1.1, extras=('patches',))),
    ('ShopTall', None, dict(wall='fieldStone', upper='fieldPlank', extras=('patches',))),
], folk='hunter')
BARNS = homes.barns(PREFIX, S, barn_kw=dict(stock=('crates', 'barrels', 'sacks'), board='#4f3f34', extras=(), barnExtras=('patches',)),
                    shed_kw=dict(board='#4f3f34', shedStock=('crates', 'logs'), extras=(), roofx=()))
