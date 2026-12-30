import sys, time; from body import *
sex = sys.argv[-1]; views = 'fp'; S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad'
clean(); t0 = time.time(); f = build(sex); print('TIME body', round(time.time() - t0, 1))
if '--bald' not in sys.argv: import groom; t0 = time.time(); groom.groom(f); print('TIME groom', round(time.time() - t0, 1))
s = bpy.context.scene; gpu(s, 40); studio(s, f.V[:, 2].max()); r = REF[sex]; k = f.info['k'] * f.g / 1000; c = f.X((0, 0, (r['eye_y'] - 215) * f.info['k'])); px = 840 if sex == 'male' else 850; c2 = f.X((0, -(px - f.info['p0']) * f.info['k'], (r['eye_y'] - 215) * f.info['k']))
for n, a, q in (('f', 0, c), ('p', 90, c2), ('q', 38, f.X((0, 55, (r['eye_y'] - 215) * f.info['k'])))): shoot(s, camera(s, a, tuple(q), 400 * k, (700, 752)), f'{S}/h_{sex}_{n}.png', (700, 752))
e = f.X((0, 0, -6)); shoot(s, camera(s, 0, tuple(e), 200 * k, (900, 420)), f'{S}/h_{sex}_z.png', (900, 420))
print('TIME all', round(time.time() - t0, 1))
