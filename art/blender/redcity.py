"""Red Dust City's colours and parts, shared by its great buildings (docs/map-sheets/red-dust.md).

The map paints the city white and slate: pale plastered walls over pale stone, dark grey tiled roofs
with red under the eaves, red-brown timber frames, gilt on the finials. Its buildings are painted once
in these colours and keep them (buildingModels.ts, FIXED).
"""
import kit
import parts as P

RED, RED_DARK = '#a63a22', '#6e2a1c'
PLASTER = '#ebe4d6'
STONE, STONE_DARK = '#b3ada2', '#8f897f'
SLATE, SLATE_DARK, SLATE_CAP = '#3a3d45', '#2a2c33', '#4a4d56'
GOLD = '#c9a13c'
LANTERN = '#c8402e'


def mats():
    """The city's materials, by name."""
    return {
        'red': P.timber(RED),
        'dark': P.timber(RED_DARK),
        'plaster': P.flat(PLASTER),
        'stone': P.stone(0.9, 0.32, hexcol=STONE),
        'stoneFlat': P.flat(STONE_DARK),
        'gold': P.flat(GOLD, scale=6, depth=0.12),
        'tiles': P.tile_mats(tile=SLATE, pan=SLATE_DARK, cap=SLATE_CAP, under=RED_DARK),
        'lacquer': P.flat(RED_DARK),
    }


def lattice(name):
    return kit.decal(name, RED_DARK, P.lattice(3, 4, RED_DARK))


def door(name, leaves=2):
    return kit.decal(name, RED_DARK, P.door(RED_DARK, leaves, 4, studs=True))


def storey(m, M, x, y, z0, z1, door_w=0, name='redCity', rail=True, windows=2):
    """One square storey of pale wall in a red frame, `x` and `y` either side of the middle, lattice
    windows on every face and, when `door_w` is given, a door in the front (-Y)."""
    posts = tuple(x * f for f in (-0.66, -0.33, 0.33, 0.66)) if x > 3 else (-x / 3, x / 3)
    side = tuple(y * f for f in (-0.5, 0.5)) if y > 3 else ()
    P.shell(m, -x, x, -y, y, z0, z1, M['plaster'], M['red'], post=0.2, round_posts=False, rail=z0 + 0.9 if rail else None,
            posts_x=posts, posts_y=side)
    h = z1 - z0
    if door_w:
        P.panel(m, door(name + 'Door'), (0, -y - 0.03, z0 + min(h * 0.45, 1.9)), door_w, min(h * 0.82, 3.6), depth=0.09)
    win = lattice(name + 'Lattice')
    size = min(1.5, h * 0.4)
    spots = [0.55] if windows == 1 else [0.3, 0.75]
    for sx in (-1, 1):
        for k in spots:
            cx = sx * x * k
            if not (door_w and abs(cx) < door_w / 2 + size / 2 + 0.2):
                P.panel(m, win, (cx, -y - 0.03, z0 + h * 0.55), size, size)
            P.panel(m, win, (cx, y + 0.03, z0 + h * 0.55), size, size, face=180)
        for k in spots:
            cy = sx * y * k
            P.panel(m, win, (-x - 0.03, cy, z0 + h * 0.55), size, size, face=-90)
            P.panel(m, win, (x + 0.03, cy, z0 + h * 0.55), size, size, face=90)


def skirt(m, M, reach, inner, z, rise=1.0, horn=1.2):
    """A tiled skirt roof round a storey's top, up to the narrower storey above."""
    P.roof(m, (reach, reach), (inner, inner), z - 0.15, z + rise, M['tiles'], lift=0.4, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=horn)


def cap(m, M, half, reach, z, rise, horn=1.4, finial=1.6):
    """The pointed top roof over a storey `half` wide, its eaves `reach` out, and a gilt finial."""
    eave = P.eave_for(z, half, reach, rise)
    P.roof(m, (reach, reach), (0.22, 0.22), eave, eave + rise, M['tiles'], lift=0.55, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=horn)
    top = eave + rise
    m.lathe([(0, top), (0.2, top), (0.13, top + finial * 0.3), (0, top + finial * 0.3)], M['gold'], n=8)
    for f, r in ((0.42, 0.24), (0.62, 0.19), (0.8, 0.14)):
        P.ball(m, (0, 0, top + finial * f), r, M['gold'])
    m.lathe([(0, top + finial * 0.86), (0.05, top + finial * 0.86), (0.02, top + finial), (0, top + finial)], M['gold'], n=6)
    return top + finial


def lanterns(m, pts, z):
    for x, y in pts:
        P.lantern(m, (x, y, z), r=0.32, paper=LANTERN, wood=RED_DARK)


def pagoda(name, halves, heights, terrace, door_w):
    """A tiered pagoda: a stone terrace and stair, a broad first storey with its door, narrower
    storeys above, a skirt roof between each, a pointed top roof and a tall gilt finial."""
    m = kit.Model(name)
    M = mats()
    base = 1.0
    m.box((-terrace, -terrace, 0), (terrace, terrace, base), M['stone'], skip=('bottom',))
    P.steps(m, 0, -terrace, door_w + 1.4, 4, base, M['stone'], run=0.34, cheeks=M['stoneFlat'])
    z = base
    for k, (a, h) in enumerate(zip(halves, heights)):
        storey(m, M, a, a, z, z + h, door_w=door_w if k == 0 else 0, name=name + str(k), rail=k > 0, windows=2 if a > 3.5 else 1)
        top = z + h
        if k < len(halves) - 1:
            reach = a + (1.9 if k == 0 else 1.5)
            skirt(m, M, reach, halves[k + 1], top)
            lanterns(m, [(sx * (reach - 0.4), sy * (reach - 0.4)) for sx in (-1, 1) for sy in (-1, 1)], top - 0.9)
            z = top + 0.9
        else:
            cap(m, M, a, a + 1.5, top, 2.8, finial=2.4)
    return m.finish()
