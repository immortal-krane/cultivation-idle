"""Shared set-up for the likeness figures: a private Blender profile with MPFB, scenes, cameras, renders.
Run every script through run.sh, which points Blender at that profile so the owner's own Blender is untouched."""
import bpy, sys, os, math, importlib
from mathutils import Vector
HERE = 'C:/Users/keife/Project/cultivation-idle/art/blender/likeness'
ROOT = 'C:/Users/keife/Project/cultivation-idle'
BASE = 'C:/Users/keife/Project/art-tools/human-base'
MH = BASE + '/mh-assets'
OUT = ROOT + '/art/blender/out/likeness/players'
STAGE = os.environ.get('STAGE', 'mortal')      # which of the five looks a script builds, reads or checks
SCRATCH = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad' + ('' if STAGE == 'mortal' else '/' + STAGE)
PKG = 'bl_ext.user_default.mpfb'

def mpfb():
    import addon_utils
    if PKG not in sys.modules or not getattr(sys.modules[PKG], '__addon_enabled__', False):
        addon_utils.enable(PKG, default_set=True)
    s = PKG + '.services.'
    return tuple(getattr(importlib.import_module(s + m.lower()), m) for m in
                 ('HumanService', 'TargetService', 'ObjectService', 'RigService'))

def clean():
    bpy.ops.wm.read_homefile(use_empty=True, use_factory_startup=False)

def gpu(scene, samples=64):
    scene.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type = 'HIP'; p.get_devices()
    for d in p.devices: d.use = d.type == 'HIP'
    scene.cycles.device = 'GPU'
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True; scene.render.use_persistent_data = True; scene.cycles.max_bounces = 6; scene.cycles.diffuse_bounces = 3
    scene.cycles.use_denoising = True; scene.cycles.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'

BACK = (0.343, 0.281, 0.264)   # the sheets' warm grey, linear
def studio(scene, height=1.8):
    w = bpy.data.worlds.new('studio'); scene.world = w; w.use_nodes = True
    n = w.node_tree; bg = n.nodes['Background'] if 'Background' in n.nodes else n.nodes.new('ShaderNodeBackground')
    bg.inputs[0].default_value = (0.60, 0.57, 0.55, 1); bg.inputs[1].default_value = 0.27
    lp = n.nodes.new('ShaderNodeLightPath'); b2 = n.nodes.new('ShaderNodeBackground'); b2.inputs[0].default_value = (*BACK, 1); mx = n.nodes.new('ShaderNodeMixShader'); n.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); n.links.new(bg.outputs[0], mx.inputs[1]); n.links.new(b2.outputs[0], mx.inputs[2]); ow = [x for x in n.nodes if x.type == 'OUTPUT_WORLD'] or [n.nodes.new('ShaderNodeOutputWorld')]; n.links.new(mx.outputs[0], ow[0].inputs[0])
    lights = [('catch', (-1.0, -4.6, height + .9), .7, 60), ('key', (-1.3, -5.0, height + 1.0), 3.4, 190), ('fill', (3.0, -4.0, height * .75), 3.6, 105), ('rim', (2.2, 4.4, height + 1.4), 2.4, 95), ('rim2', (-2.8, 4.2, height + 1.1), 2.4, 90)]
    for name, loc, size, power in lights:
        l = bpy.data.lights.new(name, 'AREA'); l.size = size; l.energy = power
        o = bpy.data.objects.new(name, l); o.location = loc; scene.collection.objects.link(o); o.visible_camera = False
        o.rotation_euler = (Vector((0, 0, height * .72)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

def camera(scene, yaw, centre, width, res, name='cam'):
    """Orthographic. yaw 0 looks at the front (-Y); positive yaw turns the figure's face to screen right."""
    c = bpy.data.cameras.new(name); c.type = 'ORTHO'
    o = bpy.data.objects.new(name, c); scene.collection.objects.link(o)
    a = math.radians(yaw); d = Vector((-math.sin(a), -math.cos(a), 0))
    o.location = Vector(centre) + d * 6
    o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    c.ortho_scale = width * max(1, 1) if res[0] >= res[1] else width * res[1] / res[0]
    c.clip_end = 30
    return o

def shoot(scene, cam, path, res, transparent=False):
    scene.camera = cam; scene.render.resolution_x, scene.render.resolution_y = res
    scene.render.resolution_percentage = 100; scene.render.film_transparent = transparent
    scene.render.image_settings.file_format = 'PNG'; scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
