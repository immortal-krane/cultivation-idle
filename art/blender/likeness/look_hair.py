"""look_hair.py <sex>: the head alone with its Early hair, in the sheet's own crops"""
import sys, time; from body import *; import groom, early_hair, face; from cut_early import CUT_E
S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/early'; sex = sys.argv[-1]; clean(); t = time.time(); f = build(sex); f.HN = f.N; groom.groom(f, early_hair.Early(f)); face.finish(f); print('TIME', round(time.time() - t, 1)); sc = bpy.context.scene; gpu(sc, 24); studio(sc, 1.85); c = CUT_E[sex]; mm = c['mm'] / 1000
for n, yaw, x0, y0, view in (('f', 0, 216, 10, 'front'), ('p', 90, 1204, 10, 'right'), ('b', 180, 216, 522, 'back')):
    ax, sole = c['sheet'][view]; a = math.radians(yaw); r = Vector((math.cos(a), -math.sin(a), 0)); shoot(sc, camera(sc, yaw, r * ((x0 + 40 - ax) * mm) + Vector((0, 0, (sole - y0 - 45) * mm)), 90 * mm, (560, 630)), f'{S}/hr_{sex}_{n}.png', (560, 630))
print('TIME all', round(time.time() - t, 1))
