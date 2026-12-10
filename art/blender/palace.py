"""The Blood Moon Palace's colours and parts, shared by its buildings (docs/map-sheets/blackwind-marsh.md).

The map paints it red and black: deep red pillars and frames, pale walls between them, black tiled
roofs whose ridges curl up into horns, gilt on the finials, red lanterns at the eaves. The palace is
painted once in these colours and keeps them (buildingModels.ts, FIXED).
"""
import kit
import parts as P

RED, RED_DARK = '#9a221b', '#6e1a15'
PLASTER = '#d8cdb8'
STONE, STONE_DARK = '#6d6a66', '#57544f'
BLACK = '#262224'
GOLD = '#c9a13c'
LANTERN = '#c8402e'
BLOOD = '#4a0c0a'


def mats():
    """The palace's materials, by name."""
    return {
        'red': P.timber(RED),
        'black': P.timber(BLACK),
        'plaster': P.flat(PLASTER),
        'stone': P.stone(0.9, 0.32, hexcol=STONE),
        'stoneFlat': P.flat(STONE_DARK),
        'gold': P.flat(GOLD, scale=6, depth=0.12),
        'tiles': P.tile_mats(tile='#2b2a2e', pan='#1c1b1f', cap='#3a3940', under=RED_DARK),
        'lacquer': P.flat(RED_DARK),
        'blood': P.flat(BLOOD),
    }


def lattice(name):
    return kit.decal(name, RED_DARK, P.lattice(3, 4, RED_DARK))


def door(name, leaves=2):
    return kit.decal(name, RED_DARK, P.door(RED_DARK, leaves, 4, studs=True))


def storey(m, M, x, y0, y1, z0, z1, windows=True, door_w=0, name='palace', rail=True):
    """One storey of pale wall in a red frame, x either side of the middle and y0 (front) to y1, with
    lattice windows along the front and sides and, when `door_w` is given, a door in the front."""
    P.shell(m, -x, x, y0, y1, z0, z1, M['plaster'], M['red'], post=0.2, round_posts=False, rail=z0 + 0.9 if rail else None,
            posts_x=tuple(px for px in (-x * 0.66, -x * 0.33, x * 0.33, x * 0.66)), posts_y=((y0 + y1) / 2,))
    h = z1 - z0
    if door_w:
        P.panel(m, door(name + 'Door'), (0, y0 - 0.03, z0 + min(h * 0.45, 1.9)), door_w, min(h * 0.82, 3.6), depth=0.09)
    if windows:
        win = lattice(name + 'Lattice')
        size = min(1.6, h * 0.42)
        for sx in (-1, 1):
            for k in (0.5, 0.83):
                cx = sx * x * k
                if door_w and abs(cx) < door_w / 2 + size / 2 + 0.2:
                    continue
                P.panel(m, win, (cx, y0 - 0.03, z0 + h * 0.55), size, size)
            P.panel(m, win, (sx * (x + 0.03), (y0 + y1) / 2, z0 + h * 0.55), size, size, face=sx * 90)


def finial(m, M, z, height=1.4):
    """A gilt finial of stacked globes on a roof's peak."""
    m.lathe([(0, z), (0.18, z), (0.12, z + height * 0.3), (0, z + height * 0.3)], M['gold'], n=8)
    P.ball(m, (0, 0, z + height * 0.42), 0.22, M['gold'])
    P.ball(m, (0, 0, z + height * 0.7), 0.16, M['gold'])
    m.lathe([(0, z + height * 0.78), (0.05, z + height * 0.78), (0.02, z + height), (0, z + height)], M['gold'], n=6)


def eave_lanterns(m, pts, z):
    """Red paper lanterns hung under the eaves."""
    for x, y in pts:
        P.lantern(m, (x, y, z), r=0.32, paper=LANTERN, wood=BLACK)
