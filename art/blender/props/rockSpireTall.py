"""rockSpireTall: the taller rock spire round the Valley of Wailing Souls, built by seaStack.py."""
import os
import runpy

build = runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'seaStack.py'), run_name='rockSpireTall')['build']
obj, tris = build('rockSpireTall')
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
