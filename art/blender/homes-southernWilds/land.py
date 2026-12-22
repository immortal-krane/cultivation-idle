"""The Southern Wilds' own houses (land 16): amber clay daub and reed-mat walls between dark posts, under tall weathered-gold grass
thatch with a thick red cord bound along the ridge, knotted red cord along the front beam and a hide stretched on a frame
at the side of the house. Hunters and amber diggers live here."""
import homes
import parts as P

SET, REGION, PREFIX = 'homesWilds', 'southernWilds', 'hmWilds'
homes.walls({'wildAmber': lambda: homes.paint('#c99b4c'),                     # amber clay daub
             'wildReed': lambda: P.timber('#9d8752')['Z'],                    # reed mats, upright
             'wildUmber': lambda: homes.paint('#8a5a3a', bands=True)})        # dark burnt clay
S = homes.maker(wall='wildAmber', thatch=True, straw='#a98f52', frame='#4a2f22', plinth='#8a7a62', foot='#8a7a62', door='#7a2f28', pitch=1.45, reach=0.95, verge=0.55,
                cord='#a8322a', roofx=('ridgeCord',), extras=('cordSwags', 'hide'))

HOUSES = homes.rows(PREFIX, S, [
    ('HouseA', 'gable', dict()),
    ('HouseB', 'gable', dict(porch=True, wall='wildReed', extras=('hide',))),
    ('HouseD', 'gable', dict(wall='wildReed', extras=('cordSwags',))),
    ('HouseF', 'hip', dict(wall='wildUmber', extras=('cordSwags', 'bundles'))),
    ('Cottage', 'gable', dict(wall='wildUmber', dado=0.84, extras=('cordSwags', 'hide', 'bench'))),
    ('LongHouse', 'gable', dict(dado=0.84, extras=('cordSwags', 'hide', 'bundles'))),
    ('DeepHouse', 'hip', dict(wall='wildReed')),
    ('TallHouse', 'gable', dict(wall='wildUmber', upper='wildReed', balcony=True)),
    ('Hall', 'hip', dict(dado=0.8, extras=('cordSwags', 'doorLanterns'))),
    ('ShopLow', None, dict(wall='wildReed', extras=())),
    ('ShopTall', None, dict(wall='wildUmber', upper='wildReed', extras=())),
], folk='hunter')
BARNS = homes.barns(PREFIX, S, barn_kw=dict(wall='wildReed', stock=('hay', 'baskets', 'sacks'), board='#6a4a32', hay='#c9a84e', crop='#c9902e', extras=()),
                    shed_kw=dict(board='#6a4a32', shedStock=('logs', 'baskets'), crop='#c9902e', extras=(), roofx=()))
