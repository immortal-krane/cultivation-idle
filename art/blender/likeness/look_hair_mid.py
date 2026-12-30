"""look_hair.py <sex>: the head alone with its Mid hair, in the sheet's own crops"""
import sys, time; from body import *; import groom, mid_hair, face; from cut_mid import CUT_M as CUT_E
S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/mid'; sex = sys.argv[-1]; clean(); t = time.time(); f = build(sex); f.HN = f.N; groom.groom(f, mid_hair.Mid(f)); face.finish(f); print('TIME', round(time.time() - t, 1)); sc = bpy.context.scene; gpu(sc, 24); studio(sc, 1.85); c = CUT_E[sex]; mm = c['mm'] / 1000
for n, yaw, x0, y0, view in (('f', 0, 217 if sex == 'male' else 236, 10 if sex == 'male' else 5, 'front'), ('p', 90, 1220 if sex == 'male' else 1200, 10 if sex == 'male' else 5, 'right'), ('b', 180, 217 if sex == 'male' else 236, 522 if sex == 'male' else 517, 'back')):
    ax, sole = c['sheet'][view]; a = math.radians(yaw); r = Vector((math.cos(a), -math.sin(a), 0)); shoot(sc, camera(sc, yaw, r * ((x0 + 40 - ax) * mm) + Vector((0, 0, (sole - y0 - 45) * mm)), 90 * mm, (560, 630)), f'{S}/hr_{sex}_{n}.png', (560, 630))
print('TIME all', round(time.time() - t, 1))
