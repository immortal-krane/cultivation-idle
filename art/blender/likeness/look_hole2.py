"""look_hole2.py <sex>: what the camera meets in the slits of the light model's skirt"""
import sys; from lib import *; import numpy as np
sex = sys.argv[-1]; bpy.ops.wm.open_mainfile(filepath=f'{OUT}/{sex}/{STAGE}/{sex}-{STAGE}-game.blend'); sc = bpy.context.scene; arm = bpy.data.objects['Swordsman']; vl = bpy.context.view_layer
c = next(x for x in bpy.data.actions if x.name.split('_Swordsman')[0].split('.')[0] == 'Idle'); arm.animation_data.action = c; arm.animation_data.action_slot = c.slots[0]; sc.frame_set(int(c.frame_range[0])); vl.update(); h = arm.matrix_world @ arm.pose.bones['Hips'].head
cam = camera(sc, 15, (h.x, h.y, h.z - .5), 1.05, (640, 640)); vl.update(); M = cam.matrix_world; d = -(M.to_3x3() @ Vector((0, 0, 1))); sc.render.resolution_x = sc.render.resolution_y = 640
dg = bpy.context.evaluated_depsgraph_get(); print('HOLE objects', [(o.name, len(o.data.vertices)) for o in bpy.data.objects if o.type == 'MESH' and not o.hide_render])
for px, py in ((408, 385), (407, 330), (262, 400), (282, 390), (270, 380), (350, 380)):
    o_ = M @ Vector(((px + .5) / 640 * 1.05 - .525, .525 - (py + .5) / 640 * 1.05, 0)); hits = []
    for _ in range(7):
        ok, loc, n, i, ob, _m = sc.ray_cast(dg, o_, d)
        if not ok: break
        me = ob.evaluated_get(dg).data; p = me.polygons[i]; uv = np.mean([me.uv_layers[0].data[l].uv[:] for l in p.loop_indices], 0); im = next((x.image for x in ob.material_slots[p.material_index].material.node_tree.nodes if x.type == 'TEX_IMAGE' and 'colour' in x.image.name), None); col = None
        if im: w, k = im.size; j = (int(uv[1] * k) * w + int(uv[0] * w)) * 4; col = [round(q, 2) for q in im.pixels[j:j + 3]]
        hits.append((ob.name, i, [round(q, 3) for q in loc], round(n.dot(d), 2), col, round(p.area * 1e4, 1), ob.material_slots[p.material_index].name)); o_ = loc + d * .0004
    print('HOLE', px, py); [print('HOLE   ', *q) for q in hits]
