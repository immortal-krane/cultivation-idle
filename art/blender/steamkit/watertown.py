"""A water town's own houses and shops (Willowmere's, first): the city kits' frame, bays, doors and rooms (kits.py residence and
shop) in other walls, timbers and tiles, so a town of them is not one white house repeated. Weathered boards with cover strips,
plaster or rammed earth over courses of river stone, a boarded storey over a plastered one, brown, charcoal and green tile, thatch.

Every colour here is one the shared sheet already has (build.py keeps the sheet as it was laid out), and every size is that of a
house the towns already place, so Unity can stand one on any plot the kits fit (FoothillsKits.cs Fit, by a town's "style").
HOUSES: name, kit, w, d, storeys, wealth, roof, its own (the style, a stair's side and start), and the rooms one of them takes.
"""
BROWN, CHARCOAL, GREEN, WET, DARK = '#5a4c41', '#45484a', '#3d6352', '#4a4136', '#3d434b'
OCHRE = '#a08748'  # a dust village's tile: fired from the same clay as its walls


def _s(stair=None, porch=False, **style):
    out = {'style': style}
    if stair:
        out.update(stair=stair[0], stairFrom=stair[1])
    if porch:
        out['porch'] = True
    return out


HOUSES = [
    # long and low, all boards on a stone footing: boatmen, netmakers
    ('wtBoardHouse', 'res', 12.0, 6.5, 1, 1, 'gable', _s(wall='board', dado=0.84, tile=BROWN), [{'household': 'weaver'}, {'household': 'family'}, {'household': 'pupils'}]),
    # deep, plaster over stone under a charcoal hip, its timbers dark with damp
    ('wtStoneHouse', 'res', 8.4, 9.0, 1, 1, 'hip', _s(dado=0.84, tile=CHARCOAL, frame=WET), [{'household': 'scholar'}, {'household': 'weaver'}, {'household': 'bookroom'}]),
    # narrow and tall: a boarded loft and balcony over a plastered room
    ('wtLoftHouse', 'res', 6.5, 8.2, 2, 1, 'gable', _s(stair=(1, 0.9), upper='board', dado=0.84, tile=BROWN, balcony=True), [{'household': 'family'}, {'household': 'weaver'}, {'household': 'schoolKitchen'}, {'household': 'bathhouse'}]),
    # boards below, plaster above, for a family that has done well off the river
    ('wtTallHouse', 'res', 8.2, 9.0, 2, 1, 'gable', _s(stair=(-1, 0.95), wall='board', upper='plaster', dado=0.84, tile=CHARCOAL, frame=WET, balcony=True), [{'household': 'scholar'}, {'household': 'family'}]),
    # a merchant's hall: lacquer and green glaze over a stone footing
    ('wtMerchantHall', 'res', 16.0, 8.0, 1, 2, 'hip', _s(dado=0.8, tile=GREEN), [{'household': 'scholar'}, {'household': 'hall'}, {'household': 'school'}]),
    # the edge of town: rammed earth or boards, a deep porch (the farmhouses' size, FoothillsVillages.cs RuralSize)
    ('wtEarthCottage', 'res', 9.4, 5.8, 1, 0, 'gable', _s(porch=True, wall='earth', dado=0.84, tile=DARK), [{'household': 'farmer'}, {'household': 'weaver'}]),
    ('wtReedCottage', 'res', 9.4, 5.8, 1, 0, 'hip', _s(porch=True, wall='board', thatch=True), [{'household': 'farmer'}, {'household': 'family'}]),
    # a marsh village's own (a plan's "style": "marshVillage"): weathered boards under reed thatch or dark tile, the farmhouses' sizes
    # (country.py farmHouseA, B and D), so one stands on any plot a farmhouse would (FoothillsVillages.cs OfTown)
    ('wtMarshHouseA', 'res', 8.4, 5.6, 1, 0, 'hip', _s(porch=True, wall='board', thatch=True), [{'household': 'farmer'}, {'household': 'family'}]),
    ('wtMarshHouseB', 'res', 10.4, 6.0, 1, 0, 'gable', _s(porch=True, wall='board', dado=0.84, tile=DARK, frame=WET), [{'household': 'weaver'}, {'household': 'family'}]),
    ('wtMarshHouseD', 'res', 6.4, 5.0, 1, 0, 'gable', _s(wall='board', thatch=True), [{'household': 'farmer'}]),
    # a dust village's own (a plan's "style": "dustVillage"; Red Dust's, first): the red plain's earth rammed into walls, flat roofs of tamped earth
    # on poles, ochre tile where a family has money, no thatch and no boards (nothing grows there to cut). The first four are the farmhouses' sizes.
    ('wtDustHouseA', 'res', 8.4, 5.6, 1, 0, 'flat', _s(wall='clay'), [{'household': 'farmer'}, {'household': 'family'}]),
    ('wtDustHouseB', 'res', 10.4, 6.0, 1, 0, 'gable', _s(porch=True, wall='earth', dado=0.84, tile=OCHRE), [{'household': 'weaver'}, {'household': 'family'}]),
    ('wtDustHouseD', 'res', 6.4, 5.0, 1, 0, 'flat', _s(wall='earth'), [{'household': 'farmer'}]),
    ('wtDustHouseF', 'res', 6.4, 5.0, 1, 0, 'flat', _s(wall='clay', dado=0.84), [{'household': 'farmer'}]),
    ('wtDustHouseG', 'res', 6.4, 5.0, 1, 0, 'flat', _s(wall='pale'), [{'household': 'farmer'}]),
    ('wtDustCottage', 'res', 9.4, 5.8, 1, 0, 'flat', _s(wall='pale', dado=0.84), [{'household': 'farmer'}, {'household': 'weaver'}]),
    # and its streets': a long low house, a deep one under tile, a narrow one with a room on its roof, a carriers' hall
    ('wtDustLongHouse', 'res', 12.0, 6.5, 1, 1, 'flat', _s(wall='clay', dado=0.84), [{'household': 'weaver'}, {'household': 'family'}]),
    ('wtDustDeepHouse', 'res', 8.4, 9.0, 1, 1, 'hip', _s(wall='earth', dado=0.84, tile=OCHRE), [{'household': 'scholar'}, {'household': 'weaver'}]),
    ('wtDustTallHouse', 'res', 6.5, 8.2, 2, 1, 'flat', _s(stair=(-1, 0.9), wall='clay', upper='pale', dado=0.84), [{'household': 'family'}, {'household': 'weaver'}]),
    ('wtDustHall', 'res', 16.0, 8.0, 1, 2, 'hip', _s(wall='pale', dado=0.8, tile=OCHRE), [{'household': 'scholar'}, {'household': 'hall'}]),
    ('wtDustShopLow', 'shop', 6.0, 11.0, 1, 1, None, _s(wall='clay', dado=0.84, tile=OCHRE), [{'trade': 'mixed'}, {'trade': 'pottery'}, {'trade': 'herbs'}]),
    ('wtDustShopTall', 'shop', 6.5, 12.0, 2, 1, None, _s(stair=(1, 6.1), wall='earth', upper='pale', dado=0.84, tile=BROWN), [{'trade': 'cloth'}, {'trade': 'herbs'}, {'trade': 'mixed'}]),
    # shops: a boarded one, and one with a boarded storey over the counter
    ('wtShopLow', 'shop', 6.0, 11.0, 1, 1, None, _s(wall='board', dado=0.84, tile=BROWN), [{'trade': 'mixed'}, {'trade': 'pottery'}, {'trade': 'herbs'}]),
    ('wtShopTall', 'shop', 6.5, 12.0, 2, 1, None, _s(stair=(1, 6.1), upper='board', dado=0.84, tile=CHARCOAL, frame=WET), [{'trade': 'cloth'}, {'trade': 'herbs'}, {'trade': 'mixed'}]),
]
