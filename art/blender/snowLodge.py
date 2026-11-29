"""The mountain lodge, from art/model-refs/buildings/snowLodge.png.

For snowy peaks: heavy timber walls on a tall rough-stone base, a steep plank roof with broad eaves
weighted with stones, small deep-set windows, firewood stacked under the eaves.
"""
import kit
import parts as P

ROCK, LOG, POST, SHINGLE = '#7d7972', '#6b4c33', '#8a3a2c', '#5d5650'


def build():
    m = kit.Model('snowLodge')
    wood, red = P.timber(LOG), P.timber(POST)
    rock = P.stone(1.5, 0.85, ROCK, '#4b4844')
    x, y, base, top = 3.4, 2.4, 1.7, 4.3

    # The stone base, battered, and the steps up its front.
    m.taper((0, 0), 0, base, (9.7, 7.3), (8.9, 6.5), rock, skip=('bottom',))
    P.steps(m, 0, -3.3, 2.1, 6, base, P.stone(0.9, 0.28, ROCK, '#4b4844'), run=0.34, cheeks=P.flat(P.shade(ROCK, 0.9)))

    # Walls of level timbers between weathered red posts, each on a block of stone.
    P.shell(m, -x, x, -y, y, base, top, P.logged(LOG, 0.32), red, post=0.19, round_posts=False, posts_x=(-1.15, 1.15))
    for px in (-x, -1.15, 1.15, x):
        m.box((px - 0.36, -y - 0.36, base - 0.1), (px + 0.36, -y + 0.36, base + 0.42), P.flat(P.shade(ROCK, 1.05)))

    # The door and the small windows.
    P.panel(m, kit.decal('lodgeDoor', LOG, P.door(LOG, 2, 3)), (0, -y + 0.02, base + 1.05), 1.45, 2.05, depth=0.07)
    small = kit.decal('lodgeWindow', LOG, P.bars(4, LOG))
    for wx in (-2.3, 2.3):
        P.panel(m, small, (wx, -y + 0.02, base + 1.55), 0.8, 0.7, depth=0.08)
    P.panel(m, small, (x + 0.03, -0.9, base + 1.55), 0.8, 0.7, face=90, depth=0.08)

    # Firewood under the right-hand eave.
    m.box((x + 0.12, -0.4, base), (x + 0.85, 2.3, base + 0.95), P.timber('#a67c4d')['X'], skip=('bottom',))
    P.panel(m, kit.decal('firewood', '#b88a55', P.logs()), (x + 0.85, 0.95, base + 0.48), 2.7, 0.95, face=90, depth=0.03)

    # The steep plank roof, battens across it and stones to hold it down.
    reach, rise = 4.0, 2.5
    eave = P.eave_for(top, y, reach, rise)
    roofing = P.plain_mats(SHINGLE, under=LOG, fascia=LOG, name='shingle', depth=0.16)
    under = P.roof(m, (4.7, reach), (4.7, 0), eave, eave + rise, roofing, sides='FB', cover='courses', courses=5, step=0.05, lift=0.1, ridge_r=0.09)
    for sx in (-1, 1):
        P.gable(m, sx * x, y, top - 0.02, under, P.logged(LOG, 0.32), wood=red, face=sx)

    def on_roof(r):
        t = r / reach
        return eave + rise * (1 - t) ** 1.4

    stone = P.flat(P.shade(ROCK, 1.1))
    for sy in (-1, 1):
        for i, r in enumerate((1.3, 2.3, 3.3)):
            z = on_roof(r) + 0.09
            m.box((-4.5, sy * r - 0.05, z - 0.06), (4.5, sy * r + 0.05, z + 0.04), wood['X'])
            for sx in ((-2.6, 1.4) if i % 2 else (-1.0, 3.0)):
                m.box((sx - 0.42, sy * r - 0.3, z - 0.02), (sx + 0.42, sy * r + 0.3, z + 0.2), stone)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
