"""The long rope bridge of Nineleaf (docs/map-sheets/venom-jungle.md, 5): 46 m between two giant
trees, sagging three metres in the middle. Otherwise as ropeBridge.py."""
import os
import runpy

build = runpy.run_path(os.path.join(os.path.dirname(__file__), 'ropeBridge.py'), run_name='ropeBridge')['build']

if __name__ == '<run_path>':
    obj, tris = build('ropeBridgeLong', LENGTH=46.0, SAG=3.0)
    result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
