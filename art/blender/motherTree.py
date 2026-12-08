"""The Mother Tree of the Myriad Venom Jungle (docs/map-sheets/venom-jungle.md, 2): the canopy tree
with four houses on its lower platform, the heart of Nineleaf. Drawn at 1.5 times in the game."""
import os
import runpy

build = runpy.run_path(os.path.join(os.path.dirname(__file__), 'canopyTree.py'), run_name='canopyTree')['build']

if __name__ == '<run_path>':
    obj, tris = build('motherTree', mother=True)
    result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
