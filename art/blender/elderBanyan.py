"""The Elder Banyan, the Elder of All Trees in the Southern Wilds (docs/map-sheets/southern-wilds.md,
"Changed after your notes", 4): the great banyan on its six root buttresses (banyan.py)."""
import os
import runpy

build = runpy.run_path(os.path.join(os.path.dirname(__file__), 'banyan.py'), run_name='banyan')['build']

if __name__ == '<run_path>':
    obj, tris = build('elderBanyan', elder=True)
    result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
