"""export.py <sex>: writes the web model from the saved game file"""
import sys, os; from lib import *
sex = sys.argv[-1]; D = f'{OUT}/{sex}/{STAGE}'; bpy.ops.wm.open_mainfile(filepath=f'{D}/{sex}-{STAGE}-game.blend')
bpy.ops.export_scene.gltf(filepath=f'{D}/{sex}-raw.glb', export_format='GLB', export_animations=True, export_animation_mode='ACTIONS', export_image_format='AUTO', export_morph=True, export_morph_normal=False, export_skins=True, export_yup=True, export_optimize_animation_size=True, export_force_sampling=True, export_apply=False, export_attributes=False, export_extras=False)
print('GLB', sex, round(os.path.getsize(f'{D}/{sex}-raw.glb') / 1e6, 2), 'MB')
