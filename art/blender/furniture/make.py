# blender --background buildings.blend --python furniture/make.py -- name [name ...]
# Builds abode furniture from its recipe here: paint at 1024, a preview in previews/furniture, out/furniture/<name>.glb.
import os, sys, json, traceback
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, HERE)
import bpy
# Run on buildings.blend (its world and bake settings); the file is not saved.
import studio
for name in sys.argv[sys.argv.index('--') + 1:]:
    try:
        r = studio.make(name, folder='furniture', export=True, size=1024, views=((-30, 14),), res=560)
        print('MADE', name, json.dumps({k: r[k] for k in ('triangles', 'size', 'glb_mb', 'seconds') if k in r}))
    except Exception:
        print('FAILED', name); traceback.print_exc()
