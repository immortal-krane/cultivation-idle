"""poses.py <sex> [res] [samples]: the light figure held in the middle of real game clips, to look for clipping and bad bends"""
import sys, os; from lib import *; import numpy as np; from mathutils import Matrix
a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[-1:]; sex = a[0]; res = int(a[1]) if len(a) > 1 else 420; sm = int(a[2]) if len(a) > 2 else 24; D = f'{OUT}/{sex}/{STAGE}'; S = SCRATCH
bpy.ops.wm.open_mainfile(filepath=f'{D}/{sex}-{STAGE}-game.blend'); sc = bpy.context.scene; gpu(sc, sm); studio(sc, 1.85); arm = bpy.data.objects['Swordsman']; arm.hide_render = True
for n, fr, yaw in (('REST', 0, 25), ('Idle', .3, 0), ('Idle', .3, 180), ('Walk', .25, 40), ('Walk', .75, 90), ('Run', .3, 40), ('Kneel', .8, 40), ('SwordGuard', .5, 25), ('Attack', .45, 25), ('SwordThrust', .5, 60), ('Cast', .5, 25), ('Swim', .4, 60)):
    arm.animation_data_create(); [setattr(t, 'mute', True) for t in arm.animation_data.nla_tracks]
    if n == 'REST': arm.animation_data.action = None; [setattr(p, 'matrix_basis', Matrix()) for p in arm.pose.bones]
    else: c = next(x for x in bpy.data.actions if x.name.split('_Swordsman')[0].split('.')[0] == n); arm.animation_data.action = c; arm.animation_data.action_slot = c.slots[0]; sc.frame_set(int(c.frame_range[0] + fr * (c.frame_range[1] - c.frame_range[0])))
    bpy.context.view_layer.update(); h = arm.matrix_world @ arm.pose.bones['Hips'].head; cam = camera(sc, yaw, (h.x, h.y, h.z - .02), 2.1, (res, res)); shoot(sc, cam, f'{S}/ps_{sex}_{n}_{yaw}.png', (res, res))
