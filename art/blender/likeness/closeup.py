"""closeup.py <sex>: the light figure large, front and back in the idle clip, and its face"""
import sys; from lib import *; import numpy as np
sex = sys.argv[-1]; D = f'{OUT}/{sex}/{STAGE}'; S = SCRATCH
bpy.ops.wm.open_mainfile(filepath=f'{D}/{sex}-{STAGE}-game.blend'); sc = bpy.context.scene; gpu(sc, 40); studio(sc, 1.85); arm = bpy.data.objects['Swordsman']; arm.hide_render = True
for i in bpy.data.images: i.filepath and None
c = next(x for x in bpy.data.actions if x.name.split('_Swordsman')[0].split('.')[0] == 'Idle'); arm.animation_data.action = c; arm.animation_data.action_slot = c.slots[0]; sc.frame_set(int(c.frame_range[0])); bpy.context.view_layer.update(); h = arm.matrix_world @ arm.pose.bones['Hips'].head; q = arm.matrix_world @ arm.pose.bones['Head'].head
for n, yaw, p, w in (('a', 15, (h.x, h.y, h.z + .33), .95), ('b', 15, (h.x, h.y, h.z - .5), 1.05), ('c', 195, (h.x, h.y, h.z + .2), 1.1), ('d', 15, (q.x, q.y, q.z + .1), .42)): shoot(sc, camera(sc, yaw, p, w, (640, 640)), f'{S}/cl_{sex}_{n}.png', (640, 640))
