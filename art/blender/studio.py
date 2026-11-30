"""Builds one model from its recipe inside Blender: build, paint, preview, and export for the game.

    import studio; studio.make('apothecary')              # a quick look, 1024 px paint
    studio.make('apothecary', size=2048, export=True)     # the master: out/apothecary.glb
    studio.make('barrels', folder='props', export=True)   # a prop: props/barrels.py -> out/props/barrels.glb

Every model lives in its own collection in buildings.blend. The painted copy (`<name>_game`) is the
one the game gets; the recipe's own object, with its separate materials, is kept hidden beside it.
"""
import importlib
import os
import runpy
import time

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
# Where each model stands in the file, so they can be looked at side by side.
ORDER = ['wellPavilion', 'apothecary', 'inn', 'shophouse', 'wineShop', 'smithy', 'granary', 'watchtower', 'farmhouse',
         'memorialArch', 'thatchCottage', 'snowLodge', 'earthHouse', 'bambooHouse', 'mountainTemple', 'fisherHut']

# The props stand in rows in front of the buildings (recipes in props/).
PROPS = ['barrels', 'crates', 'grainSacks', 'wineJars', 'firewood', 'marketStack', 'handCart', 'wheelbarrow', 'waterWheel',
         'herbRackOutdoor', 'outdoorWeaponRack', 'noticeBoard', 'practiceDummy', 'scarecrow', 'beehives', 'well', 'stele',
         'stoneBath', 'reflectingBasin', 'incenseBurner', 'crackedBell', 'stoneLion']


# A sect's seat built from the world map, at the size it is painted (docs/map-sheets): a row of its
# own behind the props, further apart.
SEATS = ['gateHall', 'greatPagoda', 'sectPavilion', 'stoneTower', 'pineKnoll']


def make(name, size=1024, export=False, views=((28, 11),), res=720, folder=''):
    import kit
    import parts
    importlib.reload(kit)
    importlib.reload(parts)
    t0 = time.time()
    for o in bpy.context.scene.objects:
        if o.type == 'MESH':
            o.hide_render = True
    out = runpy.run_path(os.path.join(HERE, folder, name + '.py'))['result']
    obj = bpy.data.objects[name]
    os.makedirs(os.path.join(HERE, 'previews', folder), exist_ok=True)
    game = kit.bake(obj, os.path.join(HERE, 'previews', folder, name + '-paint.png'), size=size)
    shots = []
    for i, (az, el) in enumerate(views):
        shots.append(kit.preview(os.path.join(HERE, 'previews', folder, f'{name}-{i + 1}.png'), game, az=az, el=el, res=res))
    if export:
        os.makedirs(os.path.join(HERE, 'out', folder), exist_ok=True)
        path = kit.export_glb(game, os.path.join(HERE, 'out', folder, name + '.glb'))
        out['glb_mb'] = round(os.path.getsize(path) / 1048576, 2)
    if folder:
        spot = PROPS.index(name) if name in PROPS else len(PROPS)
        game.location = ((spot % 6) * 5, -12 - (spot // 6) * 5, 0)
    elif name in SEATS:
        game.location = (SEATS.index(name) * 32, -70, 0)
    else:
        spot = ORDER.index(name) if name in ORDER else len(ORDER)
        game.location = ((spot % 4) * 16, (spot // 4) * 16, 0)
    out['seconds'] = round(time.time() - t0, 1)
    out['shots'] = shots
    return out
