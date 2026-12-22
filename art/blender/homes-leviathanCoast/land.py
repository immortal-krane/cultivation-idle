"""Leviathan Coast's own houses (land 9): tarred black boards and sea-grey stone under low grey-green slate roofs weighted with
stones against the gales, a pair of whale ribs set as an arch at the better doors, split fish drying on a line and glass
floats hung at the corner."""
import homes
import parts as P

SET, REGION, PREFIX = 'homesCoast', 'leviathanCoast', 'hmCoast'
homes.walls({'coastTar': lambda: P.timber('#3d3935')['Z'],                    # tarred boards
             'coastStone': lambda: P.stone(0.8, 0.3, hexcol='#7f8886'),       # sea-grey stone
             'coastWash': lambda: homes.paint('#cbd1cb')})                    # salt-white limewash
S = homes.maker(wall='coastTar', frame='#2f2b28', foot='#6f7876', plinth='#6f7876', door='#3f6a75', tile='#5b6b66', eave='#2f2b28', wood='#7a5a3e', pitch=0.82, reach=0.7,
                chimney='#6f7876', stones='#9aa19c', roofx=('stones', 'chimney'), extras=('fishLine', 'floats'))

HOUSES = homes.rows(PREFIX, S, [
    ('HouseA', 'hip', dict(dado=0.84)),
    ('HouseB', 'gable', dict(porch=True, wall='coastStone', extras=('floats',))),
    ('HouseD', 'gable', dict(dado=0.84, extras=('fishLine',))),
    ('HouseF', 'hip', dict(wall='coastStone', extras=('boneArch',))),
    ('Cottage', 'hip', dict(wall='coastWash', dado=0.84, extras=('boneArch', 'floats'))),
    ('LongHouse', 'gable', dict(dado=1.0, extras=('fishLine', 'floats', 'bench'))),
    ('DeepHouse', 'hip', dict(wall='coastStone', extras=('boneArch', 'floats'))),
    ('TallHouse', 'gable', dict(wall='coastStone', upper='coastTar', balcony=True, extras=('floats',))),
    ('Hall', 'hip', dict(wall='coastWash', dado=0.9, extras=('boneArch', 'doorLanterns'))),
    ('ShopLow', None, dict(dado=0.84, extras=())),
    ('ShopTall', None, dict(wall='coastStone', upper='coastTar', extras=())),
], folk='family')
BARNS = homes.barns(PREFIX, S, barn_kw=dict(stock=('barrels', 'crates', 'baskets'), board='#4a443e', crop='#aab0a8', extras=(), roofx=('stones',)),
                    shed_kw=dict(board='#4a443e', shedStock=('barrels', 'baskets'), crop='#aab0a8', extras=(), roofx=()))
