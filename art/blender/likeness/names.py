"""names.py <blend>: every garment with its triangles and material"""
import bpy, sys
bpy.ops.wm.open_mainfile(filepath=sys.argv[-1]); dg = bpy.context.evaluated_depsgraph_get()
print('NAMES', ' '.join(f"{o.name}:{sum(len(p.vertices) - 2 for p in o.evaluated_get(dg).data.polygons) // 1000}k:{o.material_slots[0].material.name if o.material_slots else '-'}" for o in sorted(bpy.data.objects, key=lambda o: o.name) if o.type == 'MESH'))
