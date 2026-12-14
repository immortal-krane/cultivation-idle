"""Write the Steam world's Material Maker graphs (.ptex), one per shared material.

    python art/steam-materials/graphs/make_graphs.py

Each graph is built from Material Maker 1.8's own nodes, so it opens in Material Maker's window like any
graph made there. Every one:
  - tiles seamlessly (every noise, pattern and brick count is a whole number across the square);
  - outputs albedo, roughness, normal, ambient occlusion and height, at 2048 x 2048 (the Material node's
    size 11);
  - has a "Controls" node with the sliders worth turning (weathering, cracks, grime, bump, roughness...).

Export from Material Maker's window: File > Export Material > Unity/URP, to
art/steam-materials/<name>/<name>. That writes <name>_albedo.png, _metal_smoothness.png (roughness as
smoothness in alpha), _normal.png, _height.png and _occlusion.png.

What a square covers in the world (Unity tiles them at this size):
  plaster 2 m, darkTimber 1 m with the grain along U, roofTiles 2 m with the slope running down V
  (6 lines of tile across, 8 courses down).
Colours follow the Azure Cloud Foothills painting (art/steam-world/01 Azure Cloud Foothills.png): warm
white plaster, dark brown timber, charcoal-grey tile, a little desaturated.
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))


def rgb(hexcol):
    h = hexcol.lstrip('#')
    return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]


def gradient(*stops):
    pts = []
    for pos, col in stops:
        r, g, b = rgb(col)
        pts.append({'a': 1, 'b': b, 'g': g, 'pos': pos, 'r': r})
    return {'interpolation': 1, 'points': pts, 'type': 'Gradient'}


class Graph:
    def __init__(self, name):
        self.name = name
        self.nodes = []
        self.connections = []
        self.col = 0

    def node(self, name, kind, column, **params):
        """A node of Material Maker's type `kind`, laid out in columns from left (sources) to right."""
        row = sum(1 for n in self.nodes if n['_col'] == column)
        self.nodes.append({'name': name, 'type': kind, 'parameters': params, '_col': column,
                           'node_position': {'x': -1400 + column * 260, 'y': -500 + row * 170}})
        return name

    def wire(self, src, src_port, dst, dst_port):
        self.connections.append({'from': src, 'from_port': src_port, 'to': dst, 'to_port': dst_port})

    def math(self, name, column, op, a, b=None, default_b=0.0, clamp=False):
        ops = {'+': 0, '-': 1, '*': 2, 'pow': 6, 'max': 14, 'min': 13}
        self.node(name, 'math', column, op=ops[op], default_in1=0.0, default_in2=default_b, clamp=clamp)
        self.wire(a[0], a[1], name, 0)
        if b is not None:
            self.wire(b[0], b[1], name, 1)
        return (name, 0)

    def blend(self, name, column, top, under, kind, amount, mask=None):
        kinds = {'normal': 0, 'multiply': 2, 'overlay': 4, 'soft': 6}
        self.node(name, 'blend', column, blend_type=kinds[kind], amount=amount)
        self.wire(top[0], top[1], name, 0)
        self.wire(under[0], under[1], name, 1)
        if mask is not None:
            self.wire(mask[0], mask[1], name, 2)
        return (name, 0)

    def finish(self, albedo, roughness, height, controls, bump=1.0, ao=1.2, depth=0.15):
        """Normal and occlusion from the height, then the Material node (2048) and the Controls node."""
        self.node('normal', 'normal_map', 8, param0=11, param1=bump, param2=0, param4=1)
        self.wire(height[0], height[1], 'normal', 0)
        self.node('occlusion', 'occlusion', 8, param0=10, param2=ao)
        self.wire(height[0], height[1], 'occlusion', 0)
        self.node('Material', 'material', 9, albedo_color={'a': 1, 'b': 1, 'g': 1, 'r': 1, 'type': 'Color'},
                  ao=1, depth_scale=depth, emission_energy=1, metallic=0, normal=1, roughness=1, size=11, sss=0)
        self.nodes[-1]['export_paths'] = {}
        self.wire(albedo[0], albedo[1], 'Material', 0)
        self.wire(roughness[0], roughness[1], 'Material', 2)
        self.wire('normal', 0, 'Material', 4)
        self.wire('occlusion', 0, 'Material', 5)
        self.wire(height[0], height[1], 'Material', 6)
        # The sliders: each one drives a setting of a node inside the graph.
        widgets, values = [], {}
        controls = controls + [('Bump strength', 'normal', 'param1', bump), ('Occlusion strength', 'occlusion', 'param2', ao)]
        for i, (label, node, setting, value) in enumerate(controls):
            key = f'param{i}'
            widgets.append({'label': label, 'linked_widgets': [{'node': node, 'widget': setting}], 'name': key, 'type': 'linked_control'})
            values[key] = value
        self.nodes.append({'name': 'Controls', 'type': 'remote', 'parameters': values, 'widgets': widgets,
                           'node_position': {'x': -1400, 'y': -820}})

    def save(self):
        for n in self.nodes:
            n.pop('_col', None)
        doc = {'connections': self.connections, 'label': 'Graph', 'longdesc': '', 'name': self.name,
               'node_position': {'x': 0, 'y': 0}, 'nodes': self.nodes, 'parameters': {}, 'shortdesc': '', 'type': 'graph'}
        path = os.path.join(HERE, self.name + '.ptex')
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(doc, f, indent=1, sort_keys=True)
        return path


def plaster():
    """Weathered white and cream lime plaster over rammed earth: trowel marks, mottling, hairline cracks,
    patches where the skin has fallen away to the earthen coat beneath, rain streaks down the wall."""
    g = Graph('plaster')
    g.node('trowel', 'perlin', 0, scale_x=6, scale_y=6, iterations=7, persistence=0.6)
    g.node('mottle', 'fbm2', 0, noise=1, scale_x=3, scale_y=3, folds=0, iterations=5, persistence=0.55, offset=0)
    g.node('spall_noise', 'fbm2', 0, noise=1, scale_x=6, scale_y=6, folds=0, iterations=6, persistence=0.6, offset=0.37)
    # Hairline cracks: Material Maker's scratches, thin tapered strokes at any angle, jittered so they run
    # jagged. (Tried before: Voronoi cell borders, whose output filled whole areas as soft dark patches; and
    # the lines where a noise crosses its middle, which came out as soft worms, blurring where the noise is flat.)
    g.node('crack_src', 'scratches', 0, length=0.34, width=0.15, layers=3, waviness=0.6, angle=0, randomness=1)
    g.node('crack_jitter', 'perlin', 0, scale_x=24, scale_y=24, iterations=1, persistence=0.5)
    g.node('crack_where', 'perlin', 0, scale_x=3, scale_y=3, iterations=4, persistence=0.5)
    # One cell tall, so the streaks run the whole height and the square tiles with no seam (v1 had 3 cells: seams).
    g.node('streaks', 'noise_anisotropic', 0, scale_x=24, scale_y=1, smoothness=1, interpolation=1)
    g.node('streak_fade', 'perlin', 0, scale_x=2, scale_y=2, iterations=3, persistence=0.5)

    g.node('spall', 'tones_step', 1, value=0.73, width=0.04, invert=False)
    g.wire('spall_noise', 0, 'spall', 0)
    # Hairline cracks: the cell borders, wobbled so they wander, thin, and only where crack_where allows.
    g.node('crack_jag', 'warp', 1, mode=0, amount=0.003, eps=0.02)
    g.wire('crack_src', 0, 'crack_jag', 0)
    g.wire('crack_jitter', 0, 'crack_jag', 1)
    g.node('crack_line', 'tones_step', 2, value=0.35, width=0.3, invert=False)
    g.wire('crack_jag', 0, 'crack_line', 0)
    g.node('crack_mask', 'tones_step', 1, value=0.62, width=0.08, invert=False)
    g.wire('crack_where', 0, 'crack_mask', 0)
    cracks = g.math('cracks', 2, '*', ('crack_line', 0), ('crack_mask', 0))

    # Height: a soft trowelled skin, lower where it has fallen away, cut by the cracks.
    h = g.math('h_trowel', 2, '*', ('trowel', 0), default_b=0.3)
    h = g.math('h_base', 3, '+', h, default_b=0.55)
    s = g.math('h_spall', 3, '*', ('spall', 0), default_b=0.22)
    h = g.math('h_spalled', 4, '-', h, s)
    c = g.math('h_crack', 4, '*', cracks, default_b=0.35)
    height = g.math('height', 5, '-', h, c, clamp=True)

    # Colour.
    g.node('cream', 'colorize', 2, gradient=gradient((0, '#d6cdb8'), (0.5, '#e1d9c7'), (1, '#ebe5d7')))
    g.wire('mottle', 0, 'cream', 0)
    g.node('trowel_shade', 'colorize', 2, gradient=gradient((0, '#8f8f8f'), (1, '#ffffff')))
    g.wire('trowel', 0, 'trowel_shade', 0)
    a = g.blend('a_trowel', 3, ('trowel_shade', 0), ('cream', 0), 'multiply', 0.25)
    g.node('earth', 'colorize', 3, gradient=gradient((0, '#a28d6e'), (1, '#b9a486')))
    g.wire('spall_noise', 0, 'earth', 0)
    a = g.blend('a_spall', 4, ('earth', 0), a, 'normal', 1.0, mask=('spall', 0))
    g.node('rain', 'colorize', 4, gradient=gradient((0, '#ffffff'), (0.3, '#ffffff'), (1, '#b5ae9f')))
    rain_amt = g.math('rain_amt', 3, '*', ('streaks', 0), ('streak_fade', 0))
    g.wire(rain_amt[0], rain_amt[1], 'rain', 0)
    a = g.blend('a_rain', 5, ('rain', 0), a, 'multiply', 0.6)
    g.node('crack_dark', 'colorize', 5, gradient=gradient((0, '#ffffff'), (1, '#93897a')))
    g.wire(cracks[0], cracks[1], 'crack_dark', 0)
    albedo = g.blend('albedo', 6, ('crack_dark', 0), a, 'multiply', 1.0)

    r = g.math('r_trowel', 6, '*', ('trowel', 0), default_b=0.08)
    rough = g.math('roughness', 7, '+', r, default_b=0.84, clamp=True)

    g.finish(albedo, rough, height, [
        ('Fallen plaster (lower = more)', 'spall', 'value', 0.73),
        ('Cracks (lower = more)', 'crack_mask', 'value', 0.62),
        ('Crack width', 'crack_src', 'width', 0.15),
        ('Crack length', 'crack_src', 'length', 0.34),
        ('Rain streaks', 'a_rain', 'amount', 0.6),
        ('Trowel marks', 'a_trowel', 'amount', 0.25),
        ('Roughness', 'roughness', 'default_in2', 0.84),
    ], bump=1.0, ao=1.2, depth=0.1)
    return g.save()


def dark_timber():
    """Dark weathered timber for posts and beams: wavy grain along U, fine fibres, splits along the grain,
    and a sun-greyed patina where it has weathered."""
    g = Graph('darkTimber')
    g.node('grain', 'noise_anisotropic', 0, scale_x=6, scale_y=128, smoothness=1, interpolation=1)
    g.node('waves', 'perlin', 0, scale_x=3, scale_y=6, iterations=3, persistence=0.5)
    g.node('fibres', 'noise_anisotropic', 0, scale_x=12, scale_y=512, smoothness=1, interpolation=1)
    g.node('splits_src', 'noise_anisotropic', 0, scale_x=2, scale_y=160, smoothness=1, interpolation=1)
    g.node('splits_where', 'perlin', 0, scale_x=6, scale_y=4, iterations=4, persistence=0.5)
    g.node('weather', 'fbm2', 0, noise=1, scale_x=2, scale_y=3, folds=0, iterations=5, persistence=0.55, offset=0.21)

    g.node('grain_wavy', 'warp', 1, mode=0, amount=0.08, eps=0.1)
    g.wire('grain', 0, 'grain_wavy', 0)
    g.wire('waves', 0, 'grain_wavy', 1)
    g.node('split_line', 'tones_step', 1, value=0.9, width=0.04, invert=False)
    g.wire('splits_src', 0, 'split_line', 0)
    g.node('split_mask', 'tones_step', 1, value=0.6, width=0.3, invert=False)  # wide: the splits taper off
    g.wire('splits_where', 0, 'split_mask', 0)
    splits = g.math('splits', 2, '*', ('split_line', 0), ('split_mask', 0))
    g.node('patina', 'tones_step', 1, value=0.6, width=0.2, invert=False)
    g.wire('weather', 0, 'patina', 0)

    h = g.math('h_grain', 2, '*', ('grain_wavy', 0), default_b=0.3)
    f = g.math('h_fibre', 2, '*', ('fibres', 0), default_b=0.15)
    h = g.math('h_sum', 3, '+', h, f)
    h = g.math('h_base', 4, '+', h, default_b=0.45)
    s = g.math('h_split', 4, '*', splits, default_b=0.4)
    height = g.math('height', 5, '-', h, s, clamp=True)

    g.node('wood', 'colorize', 2, gradient=gradient((0, '#2f2015'), (0.5, '#45301f'), (1, '#5a3e28')))
    g.wire('grain_wavy', 0, 'wood', 0)
    g.node('fibre_shade', 'colorize', 2, gradient=gradient((0, '#9a9a9a'), (1, '#ffffff')))
    g.wire('fibres', 0, 'fibre_shade', 0)
    a = g.blend('a_fibre', 3, ('fibre_shade', 0), ('wood', 0), 'multiply', 0.45)
    g.node('grey', 'colorize', 3, gradient=gradient((0, '#5a524b'), (1, '#6e665d')))
    g.wire('fibres', 0, 'grey', 0)
    a = g.blend('a_patina', 4, ('grey', 0), a, 'normal', 0.5, mask=('patina', 0))
    g.node('split_dark', 'colorize', 4, gradient=gradient((0, '#ffffff'), (1, '#2a1d13')))
    g.wire(splits[0], splits[1], 'split_dark', 0)
    albedo = g.blend('albedo', 5, ('split_dark', 0), a, 'multiply', 0.85)

    r = g.math('r_split', 5, '*', splits, default_b=0.2)
    rough = g.math('roughness', 6, '+', r, default_b=0.72, clamp=True)

    g.finish(albedo, rough, height, [
        ('Grain waviness', 'grain_wavy', 'amount', 0.08),
        ('Sun-greyed patina', 'a_patina', 'amount', 0.5),
        ('Splits (lower = more)', 'split_line', 'value', 0.9),
        ('Roughness', 'roughness', 'default_in2', 0.72),
    ], bump=1.2, ao=1.0, depth=0.1)
    return g.save()


def roof_tiles():
    """Traditional grey ceramic roof tiles: lines of round cover tiles over shallow pan channels running down
    the slope, each course lapping the next, every tile a shade apart, lichen and dust in the channels."""
    g = Graph('roofTiles')
    # Across: 6 lines of tile (a cover ridge over a pan channel each). Down: 8 courses.
    g.node('lines', 'pattern', 0, mix=0, x_wave=0, x_scale=6, y_wave=4, y_scale=1)
    g.node('courses', 'pattern', 0, mix=0, x_wave=4, x_scale=1, y_wave=3, y_scale=8)
    # One brick per tile: 6 across (each line's cover tile sits mid-brick, as the sine peaks at 0.5), 8 courses.
    g.node('each_tile', 'bricks', 0, pattern=0, repeat=1, rows=8, columns=6, row_offset=0, mortar=0, bevel=0, round=0, corner=0)
    g.node('lichen_noise', 'fbm2', 0, noise=1, scale_x=2, scale_y=2, folds=0, iterations=6, persistence=0.6, offset=0.53)
    g.node('wear', 'perlin', 0, scale_x=8, scale_y=8, iterations=5, persistence=0.5)

    cover = g.math('cover', 1, 'pow', ('lines', 0), default_b=3.0)
    pan = g.math('pan', 1, '*', ('lines', 0), default_b=0.35)
    across = g.math('across', 2, 'max', cover, pan)
    a = g.math('h_across', 3, '*', across, default_b=0.72)
    c = g.math('h_course', 3, '*', ('courses', 0), default_b=0.22)
    h = g.math('h_sum', 4, '+', a, c)
    w = g.math('h_wear', 4, '*', ('wear', 0), default_b=0.06)
    height = g.math('height', 5, '+', h, w, clamp=True)

    g.node('slate', 'colorize', 5, gradient=gradient((0, '#33383d'), (0.45, '#474d53'), (1, '#596067')))
    g.wire(height[0], height[1], 'slate', 0)
    # Each tile a grey shade apart: one channel of the brick's random colour, as a grey (v1 used the colour: rainbow).
    g.node('tile_rand', 'decompose', 1)
    g.wire('each_tile', 1, 'tile_rand', 0)
    g.node('tile_grey', 'colorize', 2, gradient=gradient((0, '#b4b4b4'), (1, '#ffffff')))
    g.wire('tile_rand', 0, 'tile_grey', 0)
    a = g.blend('a_tile', 6, ('tile_grey', 0), ('slate', 0), 'multiply', 0.6)
    g.node('lichen_mask', 'tones_step', 1, value=0.7, width=0.08, invert=False)
    g.wire('lichen_noise', 0, 'lichen_mask', 0)
    g.node('lichen', 'colorize', 6, gradient=gradient((0, '#5e6352'), (1, '#737a62')))
    g.wire('wear', 0, 'lichen', 0)
    albedo = g.blend('albedo', 7, ('lichen', 0), a, 'normal', 0.35, mask=('lichen_mask', 0))

    r = g.math('r_low', 6, '*', across, default_b=-0.18)
    rough = g.math('roughness', 7, '+', r, default_b=0.74, clamp=True)

    g.finish(albedo, rough, height, [
        ('Tile to tile shade', 'a_tile', 'amount', 0.6),
        ('Lichen amount', 'albedo', 'amount', 0.35),
        ('Lichen spread (lower = more)', 'lichen_mask', 'value', 0.7),
        ('Cover tile roundness', 'cover', 'default_in2', 3.0),
        ('Roughness', 'roughness', 'default_in2', 0.74),
    ], bump=1.4, ao=1.5, depth=0.25)
    return g.save()


def red_lacquer():
    """Red lacquered timber for the richer halls' posts and rails: a slightly faded cinnabar coat, the grain
    showing faintly through, and chips worn back to the dark wood. Grain along U. (No crackle: a cell pattern's
    thin slivers read as whole dark shards, whatever the line width.)"""
    g = Graph('redLacquer')
    g.node('grain', 'noise_anisotropic', 0, scale_x=6, scale_y=128, smoothness=1, interpolation=1)
    g.node('chip_noise', 'fbm2', 0, noise=1, scale_x=8, scale_y=8, folds=0, iterations=6, persistence=0.6, offset=0.41)
    g.node('fade', 'fbm2', 0, noise=1, scale_x=2, scale_y=2, folds=0, iterations=4, persistence=0.5, offset=0.13)

    g.node('chips', 'tones_step', 1, value=0.76, width=0.03, invert=False)
    g.wire('chip_noise', 0, 'chips', 0)

    h = g.math('h_grain', 2, '*', ('grain', 0), default_b=0.06)
    h = g.math('h_base', 3, '+', h, default_b=0.6)
    c = g.math('h_chip', 3, '*', ('chips', 0), default_b=0.25)
    height = g.math('height', 4, '-', h, c, clamp=True)

    g.node('lacquer', 'colorize', 2, gradient=gradient((0, '#7e2b22'), (0.5, '#8c3328'), (1, '#9a4032')))
    g.wire('fade', 0, 'lacquer', 0)
    g.node('grain_shade', 'colorize', 2, gradient=gradient((0, '#c4c4c4'), (1, '#ffffff')))
    g.wire('grain', 0, 'grain_shade', 0)
    a = g.blend('a_grain', 3, ('grain_shade', 0), ('lacquer', 0), 'multiply', 0.35)
    g.node('bare_wood', 'colorize', 4, gradient=gradient((0, '#2f2015'), (1, '#4a3322')))
    g.wire('grain', 0, 'bare_wood', 0)
    albedo = g.blend('albedo', 5, ('bare_wood', 0), a, 'normal', 1.0, mask=('chips', 0))

    r = g.math('r_chip', 5, '*', ('chips', 0), default_b=0.3)
    rough = g.math('roughness', 6, '+', r, default_b=0.42, clamp=True)
    g.finish(albedo, rough, height, [
        ('Worn chips (lower = more)', 'chips', 'value', 0.76),
        ('Grain through the lacquer', 'a_grain', 'amount', 0.35),
        ('Gloss (lower = shinier)', 'roughness', 'default_in2', 0.42),
    ], bump=0.8, ao=0.8, depth=0.05)
    return g.save()


def stone_foundation():
    """Weathered stone foundations and plinths: dressed blocks in courses, each block a shade apart, softened
    and pitted edges, lime mortar, and damp and grime in patches. 2 m square: 4 courses of 3 blocks."""
    g = Graph('stoneFoundation')
    g.node('blocks', 'bricks', 0, pattern=0, repeat=1, rows=4, columns=3, row_offset=0.5, mortar=0.035, bevel=0.12, round=0.03, corner=0)
    g.node('pits', 'fbm2', 0, noise=1, scale_x=16, scale_y=16, folds=0, iterations=6, persistence=0.6, offset=0.3)
    g.node('chisel', 'perlin', 0, scale_x=10, scale_y=10, iterations=6, persistence=0.6)
    g.node('damp_noise', 'fbm2', 0, noise=1, scale_x=2, scale_y=2, folds=0, iterations=5, persistence=0.55, offset=0.71)

    g.node('block_rand', 'decompose', 1)
    g.wire('blocks', 1, 'block_rand', 0)
    g.node('mortar_mask', 'tones_step', 1, value=0.06, width=0.04, invert=True)
    g.wire('blocks', 0, 'mortar_mask', 0)
    g.node('damp', 'tones_step', 1, value=0.6, width=0.2, invert=False)
    g.wire('damp_noise', 0, 'damp', 0)

    h = g.math('h_block', 2, '*', ('blocks', 0), default_b=0.6)
    s = g.math('h_chisel', 2, '*', ('chisel', 0), default_b=0.12)
    h = g.math('h_sum', 3, '+', h, s)
    p_ = g.math('h_pits', 3, '*', ('pits', 0), default_b=0.12)
    height = g.math('height', 4, '+', h, p_, clamp=True)

    g.node('stone', 'colorize', 2, gradient=gradient((0, '#7c776c'), (0.5, '#8d887d'), (1, '#9d988c')))
    g.wire('block_rand', 0, 'stone', 0)
    g.node('pit_shade', 'colorize', 2, gradient=gradient((0, '#a8a8a8'), (1, '#ffffff')))
    g.wire('pits', 0, 'pit_shade', 0)
    a = g.blend('a_pits', 3, ('pit_shade', 0), ('stone', 0), 'multiply', 0.5)
    g.node('mortar', 'colorize', 3, gradient=gradient((0, '#a59e8e'), (1, '#b3ac9c')))
    g.wire('chisel', 0, 'mortar', 0)
    a = g.blend('a_mortar', 4, ('mortar', 0), a, 'normal', 1.0, mask=('mortar_mask', 0))
    g.node('grime', 'colorize', 4, gradient=gradient((0, '#5c5a50'), (1, '#6a6656')))
    g.wire('pits', 0, 'grime', 0)
    albedo = g.blend('albedo', 5, ('grime', 0), a, 'multiply', 0.2, mask=('damp', 0))

    r = g.math('r_mortar', 5, '*', ('mortar_mask', 0), default_b=0.08)
    rough = g.math('roughness', 6, '+', r, default_b=0.86, clamp=True)
    g.finish(albedo, rough, height, [
        ('Pitting', 'a_pits', 'amount', 0.5),
        ('Damp and grime', 'albedo', 'amount', 0.2),
        ('Roughness', 'roughness', 'default_in2', 0.86),
    ], bump=1.3, ao=1.4, depth=0.15)
    return g.save()


def avenue_paving():
    """Large stone paving for the avenues and the square: broad slabs in running courses, each slab a shade
    apart, edges worn round, dirt packed in the joints and a smoother, darker track worn by feet and wheels.
    4 m square: 5 courses of 4 slabs (1 x 0.8 m)."""
    g = Graph('avenuePaving')
    g.node('slabs', 'bricks', 0, pattern=0, repeat=1, rows=5, columns=4, row_offset=0.5, mortar=0.012, bevel=0.04, round=0.01, corner=0)
    g.node('surface', 'fbm2', 0, noise=1, scale_x=20, scale_y=20, folds=0, iterations=6, persistence=0.55, offset=0.17)
    g.node('wear_noise', 'fbm2', 0, noise=1, scale_x=2, scale_y=2, folds=0, iterations=4, persistence=0.5, offset=0.59)
    g.node('chip_noise', 'perlin', 0, scale_x=24, scale_y=24, iterations=5, persistence=0.6)

    g.node('slab_rand', 'decompose', 1)
    g.wire('slabs', 1, 'slab_rand', 0)
    g.node('joint', 'tones_step', 1, value=0.05, width=0.04, invert=True)
    g.wire('slabs', 0, 'joint', 0)
    g.node('worn', 'tones_step', 1, value=0.55, width=0.3, invert=False)
    g.wire('wear_noise', 0, 'worn', 0)

    h = g.math('h_slab', 2, '*', ('slabs', 0), default_b=0.5)
    sf = g.math('h_surface', 2, '*', ('surface', 0), default_b=0.1)
    h = g.math('h_sum', 3, '+', h, sf)
    tilt = g.math('h_tilt', 3, '*', ('slab_rand', 1), default_b=0.08)  # slabs sit a little uneven
    height = g.math('height', 4, '+', h, tilt, clamp=True)

    g.node('stone', 'colorize', 2, gradient=gradient((0, '#777166'), (0.5, '#837c70'), (1, '#8f877a')))
    g.wire('slab_rand', 0, 'stone', 0)
    g.node('surface_shade', 'colorize', 2, gradient=gradient((0, '#b0b0b0'), (1, '#ffffff')))
    g.wire('surface', 0, 'surface_shade', 0)
    a = g.blend('a_surface', 3, ('surface_shade', 0), ('stone', 0), 'multiply', 0.4)
    g.node('track', 'colorize', 3, gradient=gradient((0, '#6b655b'), (1, '#756e63')))
    g.wire('chip_noise', 0, 'track', 0)
    a = g.blend('a_worn', 4, ('track', 0), a, 'normal', 0.45, mask=('worn', 0))
    g.node('dirt', 'colorize', 4, gradient=gradient((0, '#5b5246'), (1, '#6b6152')))
    g.wire('chip_noise', 0, 'dirt', 0)
    albedo = g.blend('albedo', 5, ('dirt', 0), a, 'normal', 1.0, mask=('joint', 0))

    r = g.math('r_worn', 5, '*', ('worn', 0), default_b=-0.12)
    rough = g.math('roughness', 6, '+', r, default_b=0.82, clamp=True)
    g.finish(albedo, rough, height, [
        ('Worn track', 'a_worn', 'amount', 0.45),
        ('Surface grain', 'a_surface', 'amount', 0.4),
        ('Uneven slabs', 'h_tilt', 'default_in2', 0.08),
        ('Roughness', 'roughness', 'default_in2', 0.82),
    ], bump=1.0, ao=1.3, depth=0.1)
    return g.save()


def alley_paving():
    """Small uneven stone setts for the lanes and alleys: rounded cobbles of different sizes and shades, packed
    earth and a little moss between them. 2 m square, about 9 stones across."""
    g = Graph('alleyPaving')
    g.node('stones', 'voronoi', 0, scale_x=9, scale_y=9, stretch_x=1, stretch_y=1, intensity=1, randomness=0.85)
    g.node('stone_wobble', 'perlin', 0, scale_x=18, scale_y=18, iterations=4, persistence=0.5)
    g.node('grit', 'fbm2', 0, noise=1, scale_x=24, scale_y=24, folds=0, iterations=6, persistence=0.6, offset=0.27)
    g.node('moss_noise', 'fbm2', 0, noise=1, scale_x=3, scale_y=3, folds=0, iterations=5, persistence=0.55, offset=0.83)

    g.node('stones_bent', 'warp', 1, mode=0, amount=0.012, eps=0.1)
    g.wire('stones', 1, 'stones_bent', 0)
    g.wire('stone_wobble', 0, 'stones_bent', 1)
    g.node('dome', 'tones_step', 1, value=0.07, width=0.14, invert=False)  # a rounded top rising from each gap
    g.wire('stones_bent', 0, 'dome', 0)
    g.node('gap', 'tones_step', 1, value=0.035, width=0.03, invert=True)
    g.wire('stones_bent', 0, 'gap', 0)
    g.node('stone_rand', 'decompose', 1)
    g.wire('stones', 2, 'stone_rand', 0)
    g.node('moss', 'tones_step', 1, value=0.62, width=0.15, invert=False)
    g.wire('moss_noise', 0, 'moss', 0)

    h = g.math('h_dome', 2, '*', ('dome', 0), default_b=0.6)
    gr = g.math('h_grit', 2, '*', ('grit', 0), default_b=0.1)
    h = g.math('h_sum', 3, '+', h, gr)
    sz = g.math('h_rand', 3, '*', ('stone_rand', 1), default_b=0.12)
    height = g.math('height', 4, '+', h, sz, clamp=True)

    g.node('stone', 'colorize', 2, gradient=gradient((0, '#6c675e'), (0.4, '#7e786d'), (0.8, '#8e887c'), (1, '#94897a')))
    g.wire('stone_rand', 0, 'stone', 0)
    g.node('grit_shade', 'colorize', 2, gradient=gradient((0, '#a8a8a8'), (1, '#ffffff')))
    g.wire('grit', 0, 'grit_shade', 0)
    a = g.blend('a_grit', 3, ('grit_shade', 0), ('stone', 0), 'multiply', 0.45)
    g.node('earth', 'colorize', 3, gradient=gradient((0, '#54493b'), (1, '#665947')))
    g.wire('grit', 0, 'earth', 0)
    g.node('moss_col', 'colorize', 3, gradient=gradient((0, '#4f5a3c'), (1, '#5f6b47')))
    g.wire('grit', 0, 'moss_col', 0)
    gapfill = g.blend('a_moss', 4, ('moss_col', 0), ('earth', 0), 'normal', 0.6, mask=('moss', 0))
    albedo = g.blend('albedo', 5, gapfill, a, 'normal', 1.0, mask=('gap', 0))

    r = g.math('r_gap', 5, '*', ('gap', 0), default_b=0.1)
    rough = g.math('roughness', 6, '+', r, default_b=0.84, clamp=True)
    g.finish(albedo, rough, height, [
        ('Stone wobble', 'stones_bent', 'amount', 0.012),
        ('Gap width', 'gap', 'value', 0.035),
        ('Moss in the gaps', 'a_moss', 'amount', 0.6),
        ('Roughness', 'roughness', 'default_in2', 0.84),
    ], bump=1.4, ao=1.6, depth=0.15)
    return g.save()


def dirt_road():
    """Packed dirt and gravel for the outer roads and yards: warm earth trodden hard, scattered gravel and small
    stones pressed into it, darker damp patches and paler dust. 4 m square."""
    g = Graph('dirtRoad')
    g.node('earth_noise', 'fbm2', 0, noise=1, scale_x=6, scale_y=6, folds=0, iterations=7, persistence=0.6, offset=0.07)
    g.node('pebbles', 'voronoi', 0, scale_x=48, scale_y=48, stretch_x=1, stretch_y=1, intensity=1, randomness=1)
    g.node('pebble_where', 'fbm2', 0, noise=1, scale_x=5, scale_y=5, folds=0, iterations=5, persistence=0.55, offset=0.49)
    g.node('damp_noise', 'fbm2', 0, noise=1, scale_x=2, scale_y=2, folds=0, iterations=4, persistence=0.5, offset=0.93)
    g.node('fine', 'perlin', 0, scale_x=64, scale_y=64, iterations=4, persistence=0.6)

    g.node('pebble_shape', 'tones_step', 1, value=0.12, width=0.1, invert=False)
    g.wire('pebbles', 1, 'pebble_shape', 0)
    g.node('pebble_mask', 'tones_step', 1, value=0.55, width=0.08, invert=False)
    g.wire('pebble_where', 0, 'pebble_mask', 0)
    g.node('pebble_rand', 'decompose', 1)
    g.wire('pebbles', 2, 'pebble_rand', 0)
    peb = g.math('peb_sel', 2, '*', ('pebble_shape', 0), ('pebble_mask', 0))
    peb = g.math('peb', 3, '*', peb, ('pebble_rand', 2))  # only some cells become stones
    g.node('damp', 'tones_step', 1, value=0.62, width=0.25, invert=False)
    g.wire('damp_noise', 0, 'damp', 0)

    h = g.math('h_earth', 2, '*', ('earth_noise', 0), default_b=0.3)
    f = g.math('h_fine', 3, '*', ('fine', 0), default_b=0.08)
    h = g.math('h_sum', 4, '+', h, f)
    pe = g.math('h_peb', 4, '*', peb, default_b=0.35)
    height = g.math('height', 5, '+', h, pe, clamp=True)

    g.node('earth', 'colorize', 2, gradient=gradient((0, '#7f6a51'), (0.5, '#937d60'), (1, '#a59071')))
    g.wire('earth_noise', 0, 'earth', 0)
    g.node('fine_shade', 'colorize', 3, gradient=gradient((0, '#bdbdbd'), (1, '#ffffff')))
    g.wire('fine', 0, 'fine_shade', 0)
    a = g.blend('a_fine', 4, ('fine_shade', 0), ('earth', 0), 'multiply', 0.35)
    g.node('damp_col', 'colorize', 4, gradient=gradient((0, '#62513e'), (1, '#6e5b45')))
    g.wire('earth_noise', 0, 'damp_col', 0)
    a = g.blend('a_damp', 5, ('damp_col', 0), a, 'normal', 0.5, mask=('damp', 0))
    g.node('gravel', 'colorize', 4, gradient=gradient((0, '#77736b'), (0.5, '#8a857b'), (1, '#9b9488')))
    g.wire('pebble_rand', 0, 'gravel', 0)
    albedo = g.blend('albedo', 6, ('gravel', 0), a, 'normal', 1.0, mask=peb)

    r = g.math('r_damp', 6, '*', ('damp', 0), default_b=-0.15)
    rough = g.math('roughness', 7, '+', r, default_b=0.92, clamp=True)
    g.finish(albedo, rough, height, [
        ('Gravel (lower = more)', 'pebble_mask', 'value', 0.55),
        ('Damp patches', 'a_damp', 'amount', 0.5),
        ('Fine grit', 'a_fine', 'amount', 0.35),
        ('Roughness', 'roughness', 'default_in2', 0.92),
    ], bump=1.0, ao=1.2, depth=0.1)
    return g.save()


def doors_shutters():
    """Wooden doors and shutters: upright boards with their grain running up, a narrow gap between them, two
    cross battens in each 2 m square, weathered brown with a grey bloom low down where rain splashes."""
    g = Graph('doorsShutters')
    g.node('boards', 'bricks', 0, pattern=0, repeat=1, rows=1, columns=11, row_offset=0, mortar=0.035, bevel=0.06, round=0, corner=0)
    # Grain up the boards: one cell tall (no seams), many across.
    g.node('grain', 'noise_anisotropic', 0, scale_x=320, scale_y=1, smoothness=1, interpolation=1)
    g.node('batten_line', 'pattern', 0, mix=0, x_wave=4, x_scale=1, y_wave=0, y_scale=2)
    g.node('weather', 'fbm2', 0, noise=1, scale_x=6, scale_y=6, folds=0, iterations=5, persistence=0.55, offset=0.37)
    g.node('knots', 'perlin', 0, scale_x=12, scale_y=12, iterations=3, persistence=0.5)

    g.node('board_rand', 'decompose', 1)
    g.wire('boards', 1, 'board_rand', 0)
    battens = g.math('battens', 1, 'pow', ('batten_line', 0), default_b=40.0)
    g.node('batten_mask', 'tones_step', 2, value=0.5, width=0.05, invert=False)
    g.wire(battens[0], battens[1], 'batten_mask', 0)
    g.node('bloom', 'tones_step', 1, value=0.58, width=0.25, invert=False)
    g.wire('weather', 0, 'bloom', 0)

    h = g.math('h_board', 2, '*', ('boards', 0), default_b=0.45)
    gr = g.math('h_grain', 2, '*', ('grain', 0), default_b=0.1)
    h = g.math('h_sum', 3, '+', h, gr)
    b = g.math('h_batten', 3, '*', ('batten_mask', 0), default_b=0.35)
    height = g.math('height', 4, 'max', h, b)

    g.node('wood', 'colorize', 2, gradient=gradient((0, '#5e4330'), (0.5, '#6c4e37'), (1, '#7b5a3f')))
    g.wire('board_rand', 0, 'wood', 0)
    g.node('grain_shade', 'colorize', 2, gradient=gradient((0, '#a6a6a6'), (1, '#ffffff')))
    g.wire('grain', 0, 'grain_shade', 0)
    a = g.blend('a_grain', 3, ('grain_shade', 0), ('wood', 0), 'multiply', 0.5)
    g.node('batten_wood', 'colorize', 3, gradient=gradient((0, '#4f3828'), (1, '#5d4230')))
    g.wire('knots', 0, 'batten_wood', 0)
    a = g.blend('a_batten', 4, ('batten_wood', 0), a, 'normal', 1.0, mask=('batten_mask', 0))
    g.node('grey', 'colorize', 4, gradient=gradient((0, '#6a635b'), (1, '#7a736a')))
    g.wire('grain', 0, 'grey', 0)
    albedo = g.blend('albedo', 5, ('grey', 0), a, 'normal', 0.22, mask=('bloom', 0))

    r = g.math('r_bloom', 5, '*', ('bloom', 0), default_b=0.1)
    rough = g.math('roughness', 6, '+', r, default_b=0.74, clamp=True)
    g.finish(albedo, rough, height, [
        ('Grey weathering', 'albedo', 'amount', 0.22),
        ('Grain', 'a_grain', 'amount', 0.5),
        ('Gap between boards', 'boards', 'mortar', 0.035),
        ('Roughness', 'roughness', 'default_in2', 0.74),
    ], bump=1.2, ao=1.3, depth=0.1)
    return g.save()


def canopy_fabric():
    """Market canopy cloth: a coarse plain weave in pale undyed linen, so Unity can tint it to each stall's
    colour; sun-faded and water-stained in patches, with soft sags. 2 m square."""
    g = Graph('canopyFabric')
    g.node('weave', 'weave', 0, columns=96, rows=96, width=0.85)
    g.node('slub', 'noise_anisotropic', 0, scale_x=4, scale_y=192, smoothness=1, interpolation=1)
    g.node('stain_noise', 'fbm2', 0, noise=1, scale_x=3, scale_y=3, folds=0, iterations=6, persistence=0.6, offset=0.61)
    g.node('sag', 'perlin', 0, scale_x=2, scale_y=2, iterations=3, persistence=0.5)

    g.node('stains', 'tones_step', 1, value=0.66, width=0.1, invert=False)
    g.wire('stain_noise', 0, 'stains', 0)
    h = g.math('h_weave', 1, '*', ('weave', 0), default_b=0.25)
    s = g.math('h_sag', 2, '*', ('sag', 0), default_b=0.4)
    h = g.math('h_sum', 3, '+', h, s)
    sl = g.math('h_slub', 3, '*', ('slub', 0), default_b=0.06)
    height = g.math('height', 4, '+', h, sl, clamp=True)

    g.node('linen', 'colorize', 2, gradient=gradient((0, '#e3ddd0'), (1, '#f1ece2')))
    g.wire('sag', 0, 'linen', 0)
    g.node('weave_shade', 'colorize', 2, gradient=gradient((0, '#bdbdbd'), (1, '#ffffff')))
    g.wire('weave', 0, 'weave_shade', 0)
    a = g.blend('a_weave', 3, ('weave_shade', 0), ('linen', 0), 'multiply', 0.5)
    g.node('slub_shade', 'colorize', 3, gradient=gradient((0, '#d2d2d2'), (1, '#ffffff')))
    g.wire('slub', 0, 'slub_shade', 0)
    a = g.blend('a_slub', 4, ('slub_shade', 0), a, 'multiply', 0.4)
    g.node('stain_col', 'colorize', 4, gradient=gradient((0, '#c9bfae'), (1, '#d3cab9')))
    g.wire('stain_noise', 0, 'stain_col', 0)
    albedo = g.blend('albedo', 5, ('stain_col', 0), a, 'normal', 0.6, mask=('stains', 0))

    r = g.math('r_weave', 5, '*', ('weave', 0), default_b=-0.05)
    rough = g.math('roughness', 6, '+', r, default_b=0.93, clamp=True)
    g.finish(albedo, rough, height, [
        ('Water stains', 'albedo', 'amount', 0.6),
        ('Weave', 'a_weave', 'amount', 0.5),
        ('Sag', 'h_sag', 'default_in2', 0.4),
        ('Roughness', 'roughness', 'default_in2', 0.93),
    ], bump=0.9, ao=1.0, depth=0.05)
    return g.save()


if __name__ == '__main__':
    for make in (plaster, dark_timber, roof_tiles, red_lacquer, stone_foundation, avenue_paving, alley_paving,
                 dirt_road, doors_shutters, canopy_fabric):
        print('wrote', make())
