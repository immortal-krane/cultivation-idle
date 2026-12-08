"""The sea stacks off Leviathan Coast (docs/map-sheets/leviathan-coast.md, 5): rock pillars standing
in the deep water. seaStack is about 10 m across and 18 m tall; seaStackTall (built from this) about
8 m across and 24 m tall. Rough-faceted grey rock, bands of darker stone, a broken crown, and a few
fallen blocks at its foot. Soul Valley's rock spires, rockSpire and rockSpireTall, are built
from this too, in that valley's stone.
"""
import math

from mathutils import Matrix

import kit
import parts as P
import harbour as H

SIZES = {
    'seaStack': (5.0, 18.0, 0, H.ROCK, H.ROCK_DARK),
    'seaStackTall': (4.0, 24.0, 1, H.ROCK, H.ROCK_DARK),
    # Soul Valley's rock spires (docs/map-sheets/soul-valley.md, 6), in its dusk-violet stone.
    'rockSpire': (5.0, 22.0, 2, '#5a526a', '#433d52'),
    'rockSpireTall': (6.0, 32.0, 3, '#5a526a', '#433d52'),
}


def build(name):
    r, h, seed, light, deep = SIZES[name]
    m = kit.Model(name)
    rock = P.flat(light, scale=2.5, depth=0.5)
    dark = P.flat(deep, scale=2.5, depth=0.5)
    # The pillar in stacked drums, each a little off the one below, faceted rather than round.
    z = -3.0
    k = 0
    while z < h:
        t = (z + 3) / (h + 3)
        rr = r * (1.0 - 0.25 * t) * (0.92 + 0.12 * math.sin(k * 2.3 + seed))
        hh = 3.2 + 1.2 * math.sin(k * 1.7 + seed)
        ox = 0.5 * math.sin(k * 1.3 + seed)
        oy = 0.5 * math.cos(k * 1.9 + seed)
        M = Matrix.Translation((ox, oy, 0)) @ Matrix.Rotation(k * 0.7, 4, 'Z')
        top = min(h, z + hh)
        m.lathe([(0, z), (rr, z), (rr * 0.94, top), (0, top)], dark if k % 3 == 1 else rock, n=7, smooth=False, M=M)
        z = top
        k += 1
    # The broken crown: two leaning teeth of rock.
    for a, lean in ((0.4, 0.25), (2.6, -0.2)):
        M = Matrix.Translation((math.cos(a) * r * 0.35, math.sin(a) * r * 0.35, h)) @ Matrix.Rotation(lean, 4, 'X')
        m.lathe([(0, 0), (r * 0.35, 0), (r * 0.08, 2.4), (0, 2.6)], rock, n=5, smooth=False, M=M)
    # Fallen blocks at its foot.
    for a in (0.9, 3.0, 4.8):
        P.ball(m, (math.cos(a) * (r + 1.2), math.sin(a) * (r + 1.2), -0.6), 1.3, dark, n=6, squash=(1.2, 1, 0.8))
    return m.finish()


if __name__ == '<run_path>':
    obj, tris = build('seaStack')
    result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
