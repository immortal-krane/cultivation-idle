"""Pictures of a figure's new clips: four moments of each, from the front and three-quarter side."""
import bpy, os, math
from mathutils import Vector


def render(arm, clips, outdir):
    os.makedirs(outdir, exist_ok=True)
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_WORKBENCH'
    scene.display.shading.light = 'STUDIO'
    scene.display.shading.color_type = 'TEXTURE'
    scene.render.resolution_x = 360
    scene.render.resolution_y = 480
    scene.render.film_transparent = False
    world = scene.world or bpy.data.worlds.new('w')
    scene.world = world
    meshes = [o for o in bpy.data.objects if o.type == 'MESH' and o.find_armature() == arm or (o.type == 'MESH' and o.parent == arm)]
    lo = Vector((min(v[0] for o in meshes for v in o.bound_box), 0, 0))
    height = max((o.matrix_world @ Vector(c)).z for o in meshes for c in o.bound_box)
    cam_data = bpy.data.cameras.new('cam')
    cam = bpy.data.objects.new('cam', cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    cam_data.type = 'ORTHO'
    cam_data.ortho_scale = height * 1.35
    for clip in clips:
        act = bpy.data.actions[clip]
        arm.animation_data.action = act
        if hasattr(arm.animation_data, 'action_slot') and act.slots:
            arm.animation_data.action_slot = act.slots[0]
        f0, f1 = (int(round(x)) for x in act.frame_range)
        for k in range(4):
            f = f0 + round((f1 - f0) * k / 4)
            scene.frame_set(f)
            for view, ang in (('front', 0), ('side', 55)):
                a = math.radians(ang)
                d = height * 3
                cam.location = (math.sin(a) * d, -math.cos(a) * d, height * 0.5)
                cam.rotation_euler = (math.radians(90), 0, a)
                scene.render.filepath = os.path.join(outdir, f'{clip}-{k}-{view}.png')
                bpy.ops.render.render(write_still=True)
    arm.animation_data.action = None
