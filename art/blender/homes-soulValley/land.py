"""The Valley of Wailing Souls' own houses (land 10): ash-grey plaster in black timber under steep violet-slate roofs, a pale
lantern hung either side of every door and yellow paper charms pasted on the door posts, so nothing that wails comes in."""
import homes
import parts as P

SET, REGION, PREFIX = 'homesSoul', 'soulValley', 'hmSoul'
homes.walls({'soulAsh': lambda: homes.paint('#bbb8b2'),                       # ash-grey plaster
             'soulBlack': lambda: P.timber('#2f2b2d')['Z'],                   # black boards
             'soulStone': lambda: P.stone(0.7, 0.3, hexcol='#706b72')})       # the valley's dark stone
S = homes.maker(wall='soulAsh', frame='#2a2528', foot='#5f5a62', plinth='#5f5a62', door='#5a2f3a', tile='#3f3752', eave='#2a2528', wood='#5d4338', pitch=1.25, reach=0.8,
                paper='#dfeaf4', roofx=(), extras=('doorLanterns', 'charms'))

HOUSES = homes.rows(PREFIX, S, [
    ('HouseA', 'gable', dict(dado=0.84)),
    ('HouseB', 'gable', dict(porch=True, wall='soulStone')),
    ('HouseD', 'gable', dict(wall='soulBlack', dado=0.84)),
    ('HouseF', 'hip', dict()),
    ('Cottage', 'gable', dict(wall='soulStone', extras=('doorLanterns', 'charms', 'bench'))),
    ('LongHouse', 'gable', dict(dado=0.84)),
    ('DeepHouse', 'hip', dict(wall='soulStone')),
    ('TallHouse', 'gable', dict(upper='soulBlack', dado=0.84, balcony=True)),
    ('Hall', 'hip', dict(dado=0.8, roofx=('finials',), finial='#b9c7d6', lanternSize=0.22)),
    ('ShopLow', None, dict(dado=0.84, extras=())),
    ('ShopTall', None, dict(upper='soulBlack', dado=0.84, extras=())),
])
BARNS = homes.barns(PREFIX, S, barn_kw=dict(wall='soulBlack', stock=('hay', 'sacks', 'barrels'), board='#3a3436', extras=()),
                    shed_kw=dict(board='#3a3436', tile='#3f3752', shedStock=('logs', 'baskets'), extras=()))
