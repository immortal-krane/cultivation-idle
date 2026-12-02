"""Pictures for checking the work in Blender: a camera, a light, and the sword placed on a socket."""
import bpy, math
from mathutils import Vector, Matrix


def socket_world(arm, name):
    """A socket bone's frame in the world, without the armature's scale."""
    M = arm.matrix_world @ arm.pose.bones[name].matrix
    loc, rot, _ = M.decompose()
    return Matrix.Translation(loc) @ rot.to_matrix().to_4x4()


def place(obj, M):
    obj.matrix_world = M


def setup(res=(700, 700)):
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_WORKBENCH'
    sc.display.shading.color_type = 'MATERIAL'
    sc.display.shading.light = 'STUDIO'
    sc.display.shading.show_cavity = True
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.film_transparent = False
    cam = bpy.data.cameras.get('look') or bpy.data.cameras.new('look')
    cam.type = 'ORTHO'
    co = bpy.data.objects.get('look') or bpy.data.objects.new('look', cam)
    if co.name not in sc.collection.objects:
        sc.collection.objects.link(co)
    sc.camera = co
    return co


def shot(path, target, direction, scale, persp=None):
    sc = bpy.context.scene
    co = sc.camera
    cam = co.data
    d = Vector(direction).normalized()
    if persp:
        cam.type = 'PERSP'; cam.lens = persp
        co.location = Vector(target) + d * scale
    else:
        cam.type = 'ORTHO'; cam.ortho_scale = scale
        co.location = Vector(target) + d * 6
    co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


def texture_view():
    bpy.context.scene.display.shading.color_type = 'TEXTURE'
