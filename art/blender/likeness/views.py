"""The six locked cameras of a stage sheet: 1536 x 1024, three across, two down, 512 px each. Panel: (name, yaw, axis x in the sheet, sole y in the sheet)."""
from lib import *
PANEL = dict(
 male=[('front', 0, 257, 495), ('front34', 29, 756, 495), ('right', 90, 1262, 495), ('back', 180, 256.5, 1003), ('rear34', -148, 734, 1003), ('left', -90, 1246, 1003)],
 female=[('front', 0, 255, 492), ('front34', 30, 751, 492), ('right', 90, 1256, 492), ('back', 180, 257, 1001), ('rear34', -140, 745, 1001), ('left', -90, 1247.5, 1001)])
def cams(scene, sex, mm, names=None):
    out = []
    for n, (nm, yaw, ax, sole) in enumerate(PANEL[sex]):
        if names and nm not in names: continue
        a = math.radians(yaw); right = Vector((math.cos(a), -math.sin(a), 0)); px, py = (n % 3) * 512 + 256, (n // 3) * 512 + 256
        c = right * ((px - ax) * mm / 1000) + Vector((0, 0, (sole - py) * mm / 1000)); out.append((nm, camera(scene, yaw, c, 512 * mm / 1000, (512, 512), nm)))
    return out
def six(scene, sex, mm, path, res=1024, names=None, transparent=False):
    for nm, c in cams(scene, sex, mm, names): shoot(scene, c, f'{path}_{nm}.png', (res, res), transparent)
