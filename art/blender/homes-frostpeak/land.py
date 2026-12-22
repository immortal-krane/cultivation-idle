"""Frostpeak Range's own houses (land 6): dark squared logs and grey fieldstone under steep reed roofs that carry snow where the land does,
a stone chimney through each, firewood stacked at the back. Hunters and miners live here."""
import homes
import parts as P

SET, REGION, PREFIX = 'homesFrost', 'frostpeak', 'hmFrost'
REED = '#9a907c'  # weathered reed: the game lays the snow on it by height (Snowy.shader), so a low village's roofs are bare
homes.walls({'frostLog': lambda: P.timber('#5b4636')['X'],                    # squared logs laid level
             'frostStone': lambda: P.stone(0.7, 0.32, hexcol='#868a8f'),      # grey fieldstone
             'frostLime': lambda: homes.paint('#cfd0c8')})                    # cold limewash, for the hold's better houses
S = homes.maker(thatch=True, straw=REED, frame='#46352a', foot='#7b7f85', plinth='#7b7f85', door='#6a4a36', pitch=1.3, reach=0.9,
                chimney='#77797c', roofx=('chimney', 'snowLumps'), extras=('woodpile',))

HOUSES = homes.rows(PREFIX, S, [
    ('HouseA', 'gable', dict(wall='frostLog', dado=0.84)),
    ('HouseB', 'gable', dict(porch=True, wall='frostStone')),
    ('HouseD', 'gable', dict(wall='frostLog')),
    ('HouseF', 'hip', dict(wall='frostStone', chimneyAt=(-0.5, 0.3))),
    ('Cottage', 'hip', dict(wall='frostLime', dado=0.84, extras=('woodpile', 'bench'))),
    ('LongHouse', 'gable', dict(wall='frostLog', dado=0.84, extras=('woodpile', 'bench'))),
    ('DeepHouse', 'hip', dict(wall='frostStone', extras=('woodpile', 'doorLanterns'))),
    ('TallHouse', 'gable', dict(wall='frostStone', upper='frostLog', balcony=True)),
    ('Hall', 'hip', dict(wall='frostLime', dado=0.8, extras=('woodpile', 'doorLanterns'))),
    ('ShopLow', None, dict(wall='frostLog', dado=0.84, extras=())),
    ('ShopTall', None, dict(wall='frostStone', upper='frostLog', extras=())),
], folk='hunter')
BARNS = homes.barns(PREFIX, S, barn_kw=dict(wall='frostLog', stock=('hay', 'logs', 'sacks'), board='#6a5038', extras=(), barnExtras=(), roofx=('snowLumps',)),
                    shed_kw=dict(board='#6a5038', shedStock=('logs', 'barrels'), extras=(), roofx=()))
