"""leviathanRibsNarrow: a run of the leviathan's rib cage, built by leviathanRibs.py."""
import os
import runpy

build = runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'leviathanRibs.py'))['build']
obj, tris = build('leviathanRibsNarrow')
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
