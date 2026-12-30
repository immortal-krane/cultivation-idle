"""look_hair_high.py <sex>: the head alone with its High hair and ornaments, in the sheet's own crops"""
import sys, time; from body import *; import groom, high_hair, face; from cut_high import CUT_H
S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/high'; sex = sys.argv[-1]; clean(); t = time.time(); f = build(sex); f.HN = f.N; groom.groom(f, high_hair.High(f)); face.finish(f); print('TIME', round(time.time() - t, 1)); sc = bpy.context.scene; gpu(sc, 24); studio(sc, 1.85); c = CUT_H[sex]; mm = c['mm'] / 1000
for n, yaw, x0, y0, view in (('f', 0, 208 if sex == 'male' else 210, 0, 'front'), ('p', 90, 1200, 0, 'right'), ('b', 180, 210, 512, 'back')):
    ax, sole = c['sheet'][view]; a = math.radians(yaw); r = Vector((math.cos(a), -math.sin(a), 0)); shoot(sc, camera(sc, yaw, r * ((x0 + 45 - ax) * mm) + Vector((0, 0, (sole - y0 - 55) * mm)), 90 * mm, (540, 660)), f'{S}/hr_{sex}_{n}.png', (540, 660))
print('TIME all', round(time.time() - t, 1))
