"""Renders a player model with its sword sheathed and drawn, in an action's frame.

blender --background --python look.py -- <model.glb> <out prefix> <action> <frame> [views]
"""
import bpy, sys, math
from mathutils import Matrix

src, prefix, action, frame = sys.argv[sys.argv.index('--') + 1:][:4]
frame = int(frame)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
arm = bpy.data.objects['Armature']
arm.animation_data_create()
arm.animation_data.action = bpy.data.actions[action]
if hasattr(arm.animation_data, 'action_slot') and bpy.data.actions[action].slots:
    arm.animation_data.action_slot = bpy.data.actions[action].slots[0]
scene = bpy.context.scene
scene.frame_set(frame)
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.shading.color_type = 'MATERIAL'
scene.display.shading.light = 'STUDIO'
scene.render.resolution_x = 600; scene.render.resolution_y = 800
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 2.1
co = bpy.data.objects.new('c', cam); scene.collection.objects.link(co); scene.camera = co
jian = bpy.data.objects['Jian']; hand = bpy.data.objects['JianInHand']
views = {'front': ((0, -5, 1.0), (math.radians(90), 0, 0)), 'side': ((-5, 0, 1.0), (math.radians(90), 0, math.radians(-90))), 'three': ((-3.5, -3.5, 1.0), (math.radians(90), 0, math.radians(-45)))}
for state in ('sheathed', 'drawn'):
    jian.hide_render = state == 'drawn'
    hand.hide_render = state != 'drawn'
    for name, (loc, rot) in views.items():
        co.location = loc; co.rotation_euler = rot
        scene.render.filepath = f'{prefix}-{state}-{name}.png'
        bpy.ops.render.render(write_still=True)
