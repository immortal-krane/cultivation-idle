"""The waystone, from art/model-refs/buildings/waystone.png. Remade in Blender from the picture the
Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md). It stands where a road leaves a place, the
name of where the road goes on its face, and on a plot of your own sect not yet built on.

A tall stone tablet on three stone steps, a smooth framed panel on its face and its back for the
name, corbels at its head, and a little tiled roof with upturned corners over it. Painted in the
greys its paint rule names (buildingModels.ts PAINTED_OF.waystone): only the roof takes a place's colour.
"""
import kit
import parts as P

ROOF = '#525456'
# Paler than the picture: the game's light is set for pale walls, and mid-grey stone went black in shade.
BODY, PANEL, DARK = '#aeaba6', '#c4c1bc', '#7c7a78'


def face_picture():
    """The blank panel: smooth stone inside a cut border, squared at the corners."""
    c = P.Canvas(PANEL, 256, 512)
    c.frame(0.05, 0.025, 0.95, 0.975, 0.022, P.shade(PANEL, 0.72))
    c.frame(0.078, 0.039, 0.972, 0.989, 0.012, P.shade(PANEL, 1.1))
    for x in (0.05, 0.86):
        for y in (0.025, 0.93):
            c.frame(x, y, x + 0.09, y + 0.045, 0.014, P.shade(PANEL, 0.72))
    return c.px


def build():
    m = kit.Model('waystone')
    body = P.flat(BODY, scale=2.5, depth=0.12)
    dark = P.flat(DARK, scale=2.5, depth=0.12)
    blocks = P.stone(0.62, 0.3, hexcol=DARK, joint=P.shade(DARK, 0.7))

    # Three steps, each smaller than the one below. All under the line the paint rule calls the plinth.
    m.box((-0.95, -0.575, 0), (0.95, 0.575, 0.3), blocks, skip=('bottom',))
    m.box((-0.8, -0.45, 0.3), (0.8, 0.45, 0.54), blocks, skip=('bottom',))
    m.box((-0.66, -0.33, 0.54), (0.66, 0.33, 0.72), dark, skip=('bottom',))

    # The tablet, the panel on each face, and the cornice on four corbels.
    m.box((-0.55, -0.22, 0.72), (0.55, 0.22, 3.0), body, skip=('bottom',))
    blank = kit.decal('waystoneFace', PANEL, face_picture(), depth=0.05)
    for face, y in ((0, -0.22), (180, 0.22)):
        P.panel(m, blank, (0, y, 1.86), 0.9, 1.84, face=face, depth=0.012, sharp=1.6)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * 0.52, sy * 0.2
            m.box((x - 0.1, y - 0.09, 2.74), (x + 0.1, y + 0.09, 3.0), dark)
    m.box((-0.66, -0.32, 3.0), (0.66, 0.32, 3.12), dark)

    # The roof: grey tiles hipped at both ends, the corners turned up, stone horns on the ridge.
    tiles = P.tile_mats(tile=ROOF, pan=P.shade(ROOF, 0.74), cap=P.shade(ROOF, 1.18), under=DARK, fascia=DARK)
    P.roof(m, (0.88, 0.52), (0.48, 0), 3.1, 3.52, tiles, lift=0.16, row_gap=0.25, tile_r=0.055, tile_len=0.3, ridge_r=0.06, thick=0.05, lapped=False, horn=0.4)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
