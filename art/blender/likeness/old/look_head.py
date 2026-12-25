import sys; from person import *
sex = sys.argv[-1]; clean(); g = make(sex); i = g['info']; import groom, time; t0 = time.time(); groom.groom(g['body'], i, sex); print('TIME groom', round(time.time() - t0, 1)); s = bpy.context.scene; gpu(s, 48); studio(s, 1.72)
S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad'; k = i['k'] / 1000; r = REF[sex]
# same framing as the enlarged reference crops: 270x285 px at 2.4x
cz = i['z0'] / 1000 + (r['eye_y'] - 215) * k; W = 400 * k
px = 840 if sex == 'male' else 850
shoot(s, camera(s, 0, (0, 0, cz), W, (700, 752)), f'{S}/h_{sex}_f.png', (700, 752))
shoot(s, camera(s, 90, (0, -(px - i['p0']) * k, cz), W, (700, 752)), f'{S}/h_{sex}_p.png', (700, 752))
