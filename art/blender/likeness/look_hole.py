"""look_hole.py <sex>: her master petticoat and the light one: loose parts, open edges by height"""
import sys; from lib import *; import numpy as np, bmesh
sex = sys.argv[-1]; D = f'{OUT}/{sex}/{STAGE}'
def tell(tag, me):
    bm = bmesh.new(); bm.from_mesh(me); b = [e for e in bm.edges if len(e.link_faces) == 1]; z = np.array([(e.verts[0].co.z + e.verts[1].co.z) / 2 for e in b] or [0]); y = np.array([(e.verts[0].co.y + e.verts[1].co.y) / 2 for e in b] or [0]); print('HOLE', tag, 'verts', len(bm.verts), 'faces', len(bm.faces), 'z', round(min(v.co.z for v in bm.verts), 3), round(max(v.co.z for v in bm.verts), 3), 'open edges', len(b), 'by height', np.histogram(z, np.arange(0, 1.3, .1))[0].tolist(), 'front', int((y < 0).sum())); bm.free()
bpy.ops.wm.open_mainfile(filepath=f'{D}/{sex}-{STAGE}.blend')
for n in ('skirt_petti', 'skirt_main'):
    o = bpy.data.objects[n]; tell('master ' + n, o.data); print('HOLE mods', n, [(m.type, m.name) for m in o.modifiers])
