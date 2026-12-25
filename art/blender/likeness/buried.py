"""run.sh buried.py <sex>: how many points of the long hair lie buried under the clothes, in moments of the game's clips"""
import sys; sys.path.insert(0, 'C:/Users/keife/Project/cultivation-idle/art/blender/likeness')
from lib import *; import numpy as np; from mathutils import Vector; from mathutils.bvhtree import BVHTree
sex = sys.argv[-1]; bpy.ops.wm.open_mainfile(filepath=f'{OUT}/{sex}/{STAGE}/{sex}-{STAGE}-game.blend'); O = bpy.data.objects; sc = bpy.context.scene; vl = bpy.context.view_layer; arm = next(o for o in O if o.type == 'ARMATURE'); base = lambda a: a.name.split('_Swordsman')[0].split('.')[0]
def shape(o):
    q = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = q.to_mesh(); V = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', V); M = np.array(o.matrix_world); m.calc_loop_triangles(); T = np.empty(len(m.loop_triangles) * 3, int); m.loop_triangles.foreach_get('vertices', T); q.to_mesh_clear(); return V.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3], T.reshape(-1, 3)
R, _ = shape(O['hair_' + STAGE]); rng = np.random.default_rng(1)
for name, t in (('Idle', 0), ('Walk', .4), ('Run', .4), ('SwordGuard', .25), ('Attack', .25), ('Cast', .25)):
    a = next((x for x in bpy.data.actions if base(x) == name), None)
    if a is None: print('BURIED', sex, name, 'no such clip'); continue
    [setattr(k, 'mute', True) for k in arm.animation_data.nla_tracks]; arm.animation_data.action = a; arm.animation_data.action_slot = a.slots[0]; f = a.frame_range; sc.frame_set(int(f[0] + t * (f[1] - f[0]))); vl.update()
    H, _ = shape(O['hair_' + STAGE]); C, T = shape(O['outfit_' + STAGE]); tree = BVHTree.FromPolygons([Vector(v) for v in C], T.tolist()); b = {n: np.array(arm.matrix_world @ arm.pose.bones[n].head) for n in ('Hips', 'Neck', 'LeftArm', 'RightArm')}; up = b['Neck'] - b['Hips']; L = np.linalg.norm(up); up /= L; ac = b['LeftArm'] - b['RightArm']; ac -= up * (ac @ up); ac /= np.linalg.norm(ac); back = -np.cross(ac, up); h = (H - b['Hips']) @ up / L; k = np.where((h > .15) & (h < .95) & ((H - b['Hips']) @ back > 0))[0]; k = rng.choice(k, min(6000, len(k)), replace=False)
    d = [tree.ray_cast(Vector(H[i] + back * .001), Vector(back), .08)[3] for i in k]; d = np.array([x or 0 for x in d]); print('BURIED', sex, name, 'long hair points under cloth', round(float((d > 0).mean()) * 100, 1), '%, deepest mm', round(float(d.max(initial=0)) * 1000, 1), 'points', len(k))
