"""run.sh webpose.py <sex> : opens the finished web file and renders it in five clips"""
import sys; sys.path.insert(0, 'C:/Users/keife/Project/cultivation-idle/art/blender/likeness')
from lib import *
sex = sys.argv[-1]; S = SCRATCH; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; bpy.ops.import_scene.gltf(filepath=f'{S}/plain_{sex}.glb'); gpu(sc, 24); studio(sc, 1.85); arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); fps = sc.render.fps
print('WEB', sex, len(arm.data.bones), 'bones', len(bpy.data.actions), 'clips', [(o.name, len(o.data.shape_keys.key_blocks) if o.data.shape_keys else 0) for o in bpy.data.objects if o.type == 'MESH'])
for n, t in (('Idle', 0.), ('Slash2', .233), ('Heavy', .4), ('Dodge', .1), ('Run', .3)):
    a = next(x for x in bpy.data.actions if x.name.split('_Swordsman')[0].split('.')[0] == n); [setattr(k, 'mute', True) for k in arm.animation_data.nla_tracks]; arm.animation_data.action = a; arm.animation_data.action_slot = a.slots[0]; f = a.frame_range[0] + t * fps; sc.frame_set(int(f), subframe=f % 1); bpy.context.view_layer.update(); shoot(sc, camera(sc, 25, (0, 0, .05), 2.5, (480, 480)), f'{S}/wb_{sex}_{n}.png', (480, 480))
