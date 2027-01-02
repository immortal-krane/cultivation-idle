"""Build the Steam world's first two building kits and their test street variants.

    blender --background --factory-startup --python art/blender/steamkit/build.py

Writes, for every variant in VARIANTS, art/models/steam/kit/<name>.glb holding <name>_LOD0, _LOD1 and
(for buildings) _LOD2, plus COL_* boxes for collision; the shared texture art/models/steam/kit/steamKitAtlas.png;
and art/models/steam/kit/kit.json (sizes, triangles per LOD, doors and storeys for interiors).
The GLBs carry the material by name only (steamKit): Unity gives every kit building the one material
that wears the shared texture.

That sheet is full, and it stays as it is. Each later region's own pieces are a set of their own, with a small sheet
of their own (steamKit_<set>.png, material steamKit_<set>), so a region can join or change without touching another
model, and a model still wears one sheet:

    blender ... --python art/blender/steamkit/build.py -- --set coast      (about half a minute each)

builds that set's pieces and the bridges and stairs measured in its region (bridges.json, sectspans.json), and puts
them into kit.json beside the rest. Building without --set builds today's kit and keeps the joined sets in kit.json.
This file run from anywhere but art/blender/steamkit writes to ../out beside its folder, never to art/models.
"""
import json
import math
import os
import sys
import tempfile
import time

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = HERE
while not os.path.exists(os.path.join(ROOT, 'art', 'blender', 'kit.py')):
    ROOT = os.path.dirname(ROOT)
sys.path.insert(0, os.path.join(ROOT, 'art', 'blender'))
sys.path.insert(0, HERE)
import kit  # noqa: E402
import atlas  # noqa: E402
import kits  # noqa: E402
import market  # noqa: E402
import landmarks  # noqa: E402
import country  # noqa: E402
import places  # noqa: E402
import rooms  # noqa: E402
import lodging  # noqa: E402
import caverns  # noqa: E402
import gathering  # noqa: E402
import willow  # noqa: E402
import soul  # noqa: E402
import frost  # noqa: E402
import streetlife  # noqa: E402
import watertown  # noqa: E402
import wide  # noqa: E402
import insides  # noqa: E402

kits.PROPS.update(market.PROPS)

# A later region's set: the region it is for, and the module that holds its pieces.
SETS = {'cloudland': ('cloudpiercer',), 'redland': ('redDust',), 'highland': ('kunlun',), 'coast': ('leviathanCoast',), 'ember': ('emberWastes',),
        'mire': ('blackwindMarsh',), 'fallen': ('fallenBattlefield',), 'isles': ('thousandIsles',), 'fens': ('ghostlightFens',), 'dunes': ('mirageSands',),
        'wildwood': ('venomJungle', 'southernWilds')}
# The lands' own houses (art/blender/landhomes, put in the kit by its install.py): no region's bridges are theirs, and one not in sets/ yet is passed over.
SETS.update({s: () for s in ('homesFrost', 'homesKunlun', 'homesMirage', 'homesCoast', 'homesSoul', 'homesJungle', 'homesIsles', 'homesFens', 'homesField', 'homesCloud', 'homesWilds')})
SETS['caves'] = ()  # what lies behind Kilnrow's mine in Red Dust (caves.py)
SETS['finds'] = ()  # what the secrets are found in (finds.py), in every land
SETS['mills'] = ()  # Willowmere's mill on the canal (mills.py)
SETS['willowhall'] = ()  # the posts, hedge and bell of Willow Staff Hall (willowhall.py)
SETS['pillsect'] = ()  # Hundred Pills Valley's own (pillsect.py)
SETS['beastsect'] = ()  # Myriad Beast Mountain's own (beastsect.py)
SETS['thundersect'] = ()  # Heavenly Thunder Monastery's own (thundersect.py)
SETS['lampsect2'] = ()  # the Returning Lamp Soul Sect's later stages (lampsect2.py)
SETS['starsect'] = ()  # the Nine Star Formation Pavilion's gate, towers, workshops and garden (starsect.py)
SETS['bloodsect'] = ()  # Blood Moon Palace: what stands on the water besides the hall, the towers and the oath stage (bloodsect.py)
SETS['wildnorth'] = ()  # what the new places of the north have (wildnorth.py)
SETS['wildmire'] = ()  # what the new places of marsh, fens and jungle have (wildmire.py)
SETS['azuremore'] = ()  # what Azure Cloud Sword still missed: the hall of past heads, the guest court, the seclusion terrace (azuremore.py)
SETS['twolands'] = ()  # what the new places of Azure Foothills and Willowmere have (twolands.py)
SETS['wildsouth'] = ()  # what the new places of the battlefield, the mountains, the wilds, the wastes, the coast, the sands and the isles have (wildsouth.py)
SETS['undergrounds'] = ()  # the insides of the new places that lie under the ground or under water (undergrounds.py)
SETS['lampsect'] = ()  # the Returning Lamp Soul Sect's first stage (lampsect.py)
SETS['smallthings'] = ()  # two ways into the ground, and small things many places share (smallthings.py)
SETS['waysin'] = ()  # flights of steps, their landings and a ledge for flyers, for places on steep ground (waysin.py)
SETS['housetrade'] = ()  # the fifty new kinds of house: benches, scales, a cage and windows to pay at (housetrade.py; this and the six after it are made on bench.py)
SETS['housework'] = ()  # the same: workshops, shops and offices (housework.py)
SETS['househall'] = ()  # the same: shrines, halls, the bath (househall.py)
SETS['houseyard'] = ()  # the same: barns, stables, nurseries, drill halls, the clinic (houseyard.py)
SETS['waterthings'] = ()  # what the places' second layer asks for by and in the water (waterthings.py)
SETS['spotthings'] = ()  # what the places' second layer sets down once something is done there (spotthings.py)
SETS['marshworks'] = ()  # what the Blackwind Marsh's second layer asks for (marshworks.py)
SETS['underworks'] = ()  # the marsh's locks and tables, the sappers' things of the Fallen Battlefield (underworks.py)
SETS['dustthings'] = ()  # what the Fallen Battlefield and the Red Dust still missed (dustthings.py)
SETS['farthings'] = ()  # what the Soul Valley, the coast and the wilds still missed (farthings.py)
SETS['junglethings'] = ()  # what the Venom Jungle still missed (junglethings.py)
SETS['court'] = ()  # the buried court (court.py)
SETS['wayside'] = ()  # what lies and stands by the way, in every land (wayside.py)
SETS['weathered'] = ()  # town houses gone damp or bleached by the sun (weathered.py)
SETS['abode'] = ()  # the player's own hall (abode.py)
SETS['lairs'] = ()  # behind two mouths where a terror lives (lairs.py)
SETS['byways'] = ()  # what the first five lands still want by the way (byways.py)
SETS['hollows'] = ()  # what waits behind a fall, under a mill and a willow, and what wind, fire and war left (hollows.py)
SETS['yonder'] = ()  # what the land plans name as missing, best first (yonder.py)
SETS['steeps'] = ()  # Kunlun, the Coast, a temple on posts (steeps.py)
SETS['delves'] = ()  # four rooms under what stands, and their ways in (delves.py)
SETS['crests'] = ()  # what makes five places known from far off, and a fort (crests.py)
SETS['cove'] = ()  # the pirates' village inside a rock (cove.py)
SETS['turfed'] = ()  # pieces of the Sands as they stand in green lands (turfed.py)
SETS['goods'] = ()  # what is sold and shown, and fire to stand by, for any land (goods.py)
SETS['lived'] = ()  # moss, lost tiles, ridge beasts, cloth fronts and a trade's things for houses that stand (lived.py)
SETS['aged'] = ()  # moss or dust, lost tiles and old walls for the lands' own houses, and shop signs on poles (aged.py)
SETS['mines'] = ()  # the mine five lands share, each in its own floor, posts, walls and lamps (mines.py)
SETS['quiet'] = ()  # a hamlet on a cliff, a room behind books, the grotto under the well, small silent scenes (quiet.py)
SETS['oddments'] = ()  # cut strokes, war banners, a torn pavilion (oddments.py)
SETS['mouths'] = ()  # each land's own way into its mine, and ore in its tones (mouths.py)
SETS['lastpieces'] = ()  # what the lands still waited for on 1 January: temple, guild hall, buried roofs, shields, roots, glass crust, pebbles (lastpieces.py)
SETS['lastcaves'] = ()  # the last insides of 1 January: smugglers, ice halls, pocket lands, kilns, the drowned school, a junk's hold, the home's wing (lastcaves.py)
SET = sys.argv[sys.argv.index('--set') + 1] if '--set' in sys.argv else None
LATER = {r: s for s, regions in SETS.items() for r in regions}


def set_of(row):
    """The set a measured bridge or stair belongs to: its region's, or None for the first four."""
    return LATER.get(row[3].get('line', {}).get('region')) if isinstance(row[3], dict) else None


HOME = os.path.join(ROOT, 'art', 'blender', 'steamkit')
OUT = os.path.join(ROOT, 'art', 'models', 'steam', 'kit') if os.path.normcase(os.path.realpath(HERE)) == os.path.normcase(os.path.realpath(HOME)) else os.path.join(os.path.dirname(HERE), 'out')
PREVIEW = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)
os.makedirs(PREVIEW, exist_ok=True)

# The test street's variants, sized from the footprints Cloudrest already places (FoothillsCity.cs:
# courtyard homes' main houses and wings, merchant strip shops 4.5-8 m by 10-14 m, market stalls).
VARIANTS = [
    # residential: name, w, d, storeys, wealth, roof
    # small rooms and courtyard wings (4.4 x 4), deep courtyard houses (8.4 x 9)
    ('res', 'resPoorD', 4.4, 4.0, 1, 0, None), ('res', 'resCommonE', 4.4, 4.3, 1, 1, 'gable'),
    ('res', 'resCommonF', 8.4, 9.0, 1, 1, 'hip'), ('res', 'resCommonG', 8.2, 9.0, 2, 1, 'gable'),
    ('res', 'resCommonH', 11.2, 4.6, 1, 1, 'gable'), ('res', 'resCommonI', 6.5, 8.2, 1, 1, 'hip'),
    ('res', 'resPoorA', 7.0, 5.0, 1, 0, None), ('res', 'resPoorB', 8.5, 5.5, 1, 0, 'gable'), ('res', 'resPoorC', 6.0, 4.6, 1, 0, None),
    ('res', 'resCommonA', 10.0, 6.0, 1, 1, 'hip'), ('res', 'resCommonB', 9.0, 6.0, 2, 1, 'gable'), ('res', 'resCommonC', 12.0, 6.5, 1, 1, 'gable'),
    ('res', 'resCommonD', 7.0, 5.0, 1, 1, 'hip'),
    ('res', 'resRichA', 13.0, 7.5, 1, 2, 'hip'), ('res', 'resRichB', 12.0, 7.0, 2, 2, 'hip'), ('res', 'resRichC', 16.0, 8.0, 1, 2, 'hip'),
    # market: shopfronts and stalls
    ('shop', 'shopPoorA', 5.0, 10.0, 1, 0, None), ('shop', 'shopPoorB', 5.5, 10.5, 2, 0, None),
    ('shop', 'shopCommonA', 6.0, 11.0, 1, 1, None), ('shop', 'shopCommonB', 6.5, 12.0, 2, 1, None),
    ('shop', 'shopPoorC', 5.0, 13.8, 1, 0, None), ('shop', 'shopCommonC', 4.9, 14.0, 2, 1, None),
    ('shop', 'shopRichA', 7.5, 13.0, 2, 2, None), ('shop', 'shopRichB', 8.0, 14.0, 2, 2, None),
    *[('stall', n, w, d, 1, wl, x) for n, w, d, wl, x in market.STALLS],  # one trade each (market.py)
    # the gatehouses of courtyard homes, in the gap of the compound wall
    ('gate', 'compoundGate', 4.4, 4.0, 1, 1, None), ('gate', 'compoundGateRich', 4.4, 4.0, 1, 2, None),
    # the same two without their leaves, and the leaves: a kind of their own, so that no town takes an open gatehouse by chance
    ('yardgate', 'compoundGateBare', 4.4, 4.0, 1, 1, {'base': 'compoundGate', 'bare': True}), ('yardgate', 'compoundGateRichBare', 4.4, 4.0, 1, 2, {'base': 'compoundGateRich', 'bare': True}),
    ('yardleaf', 'yardLeaf', 0.9, 0.1, 1, 1, {'base': 'compoundGate', 'h': 2.47}), ('yardleaf', 'yardLeafRich', 0.9, 0.1, 1, 2, {'base': 'compoundGateRich', 'h': 2.47}),
    # the drum tower's stone gateway (Unity stands the drum tower on its deck)
    ('base', 'drumTowerBase', 20.0, 20.0, 1, 1, None),
    # street props (kits.PROPS), one near model each: Unity places them along the streets (FoothillsDress.cs)
    ('prop', 'postLanternRed', 0.3, 0.9, 1, 1, {'prop': 'postLantern'}),
    ('prop', 'postLanternCream', 0.3, 0.9, 1, 1, {'prop': 'postLantern', 'paper': kits.LANTERN_CREAM}),
    ('prop', 'hangLanternRed', 0.4, 0.4, 1, 1, {'prop': 'hangLantern'}),
    ('prop', 'hangLanternCream', 0.4, 0.4, 1, 1, {'prop': 'hangLantern', 'paper': kits.LANTERN_CREAM}),
    ('prop', 'stoneLantern', 0.6, 0.6, 1, 2, {'prop': 'stoneLantern'}),
    ('prop', 'bannerRed', 0.2, 0.9, 1, 1, {'prop': 'bannerPole', 'cloth': kits.BANNERS[0]}),
    ('prop', 'bannerBlue', 0.2, 0.9, 1, 1, {'prop': 'bannerPole', 'cloth': kits.BANNERS[1]}),
    ('prop', 'bannerOchre', 0.2, 0.9, 1, 1, {'prop': 'bannerPole', 'cloth': kits.BANNERS[2]}),
    ('prop', 'bannerGreen', 0.2, 0.9, 1, 1, {'prop': 'bannerPole', 'cloth': kits.BANNERS[3]}),
    ('prop', 'waterVat', 1.2, 1.2, 1, 1, {'prop': 'waterVat'}),
    ('prop', 'goodsCrates', 1.2, 1.0, 1, 1, {'prop': 'goods', 'goods': 'crates'}),
    ('prop', 'goodsBarrels', 1.2, 1.0, 1, 1, {'prop': 'goods', 'goods': 'barrels'}),
    ('prop', 'goodsJars', 1.2, 1.0, 1, 1, {'prop': 'goods', 'goods': 'jars'}),
    *[('prop', n, w, d, 1, 1, x) for n, w, d, x in market.MARKET_PROPS],
    # garden pieces (FoothillsGarden.cs), and the ground's grass
    ('prop', 'treePit', 1.9, 1.9, 1, 1, {'prop': 'treePit'}),
    ('prop', 'pondSmall', 3.6, 2.8, 1, 2, {'prop': 'pond', 'stones': 16}),
    ('prop', 'pondLarge', 7.0, 5.0, 1, 2, {'prop': 'pond', 'stones': 28}),
    ('prop', 'stoneTable', 2.3, 2.3, 1, 1, {'prop': 'stoneTable'}),
    ('prop', 'stoneBench', 1.7, 0.45, 1, 1, {'prop': 'stoneBench'}),
    ('prop', 'potBlue', 0.75, 0.75, 1, 1, {'prop': 'plantPot', 'glaze': '#3f5a6e'}),
    ('prop', 'potClay', 0.75, 0.75, 1, 1, {'prop': 'plantPot', 'glaze': '#8f5a3c'}),
    ('prop', 'vegBed', 2.6, 1.5, 1, 0, {'prop': 'vegBed'}),
    ('prop', 'grassA', 0.6, 0.6, 1, 1, {'prop': 'grass', 'blades': 16}),
    ('prop', 'grassB', 0.6, 0.6, 1, 1, {'prop': 'grass', 'blades': 11}),
    # the city's landmarks (landmarks.py): its wall, gates and towers, the governor's halls, shrines, wells, dye yards
    *[('land', n, w, d, 1, 2, x) for n, w, d, x in landmarks.LANDMARKS if set_of((n, w, d, x)) is None],
    # the country outside the wall (country.py): farmhouses, cabins, cottages, barns, a village's wall, what stands in a yard
    *[('res', n, w, d, st, wl, dict(x, roof=r)) for n, w, d, st, wl, r, x in country.HOUSES],
    *[('land', n, w, d, 1, 0, x) for n, w, d, x in country.BUILDINGS],
    *[('prop', n, w, d, 1, 0, x) for n, w, d, x, _ in country.YARD],
    # the lone places (places.py): the altar, caves, the sealed door, the pines' seats, stakes and the ferry
    *[('land', n, w, d, 1, 0, x) for n, w, d, x in places.BUILDINGS],
    *[('prop', n, w, d, 1, 0, x) for n, w, d, x, _ in places.YARD],
    # what is gathered in every region, and the small things of a reserved place (gathering.py)
    *[('prop', n, w, d, 1, 0, x) for n, w, d, x, _ in gathering.YARD],
    # what each other region has of its own: Willowmere (willow.py), the Valley of Wailing Souls (soul.py), Frostpeak (frost.py).
    # A region's module joins this list when the region is built: every colour here takes room on the one atlas.
    *[('land', n, w, d, 1, 0, x) for n, w, d, x in willow.BUILDINGS + soul.BUILDINGS + frost.BUILDINGS],
    # a water town's own houses and shops (watertown.py): the kits' frame in other walls and tiles, in colours the sheet already has
    *[(k, n, w, d, st, wl, dict(x, roof=r)) for n, k, w, d, st, wl, r, x, _ in watertown.HOUSES],
    # the buildings one can go into, their rooms and their doors (rooms.py): last, for they wear the others' materials
    *rooms.variants(),
    # what lies under the ground (caverns.py): a shell of rock each, with what is in it
    *caverns.variants(),
    # what fills the market's open middle (streetlife.py): last, and only in colours the sheet already has
    *[('prop', n, w, d, 1, 0, x) for n, w, d, x, _ in streetlife.YARD],
]
country.YARD_COLS.update({row[0]: row[4] for row in streetlife.YARD})
GUESTS = {row[0] for row in streetlife.YARD} | {row[1] for row in insides.opened(None) + insides.rooms()} | {'compoundGateBare', 'compoundGateRichBare', 'yardLeaf', 'yardLeafRich'}  # they take no part in sharing out the sheet
ONLY = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None  # a look at a few, in a folder of their own: --only wt --to <folder>
if ONLY:
    VARIANTS = [v for v in VARIANTS if any(v[1].startswith(o) for o in ONLY) and v[0] != 'room']  # a room wears materials the others make
    with open(os.path.join(OUT, 'kit.json')) as f:
        ON_SHEET = set(json.load(f)['materials'])
    OUT = PREVIEW = sys.argv[sys.argv.index('--to') + 1]
    os.makedirs(OUT, exist_ok=True)
    GUESTS = set()
if SET:
    import importlib
    own = importlib.import_module(SET)
    VARIANTS = [('land', n, w, d, 1, 0, x) for n, w, d, x in own.BUILDINGS + [r for r in landmarks.LANDMARKS if set_of(r) == SET]] + [('prop', n, w, d, 1, 0, x) for n, w, d, x, _ in getattr(own, 'PROPS', [])]
    VARIANTS += [('cavern', n, w, d, 1, 0, x) for n, w, d, x in getattr(own, 'CAVERNS', [])]
    VARIANTS += getattr(own, 'HOUSES', [])  # whole houses of the kits' own frame (weathered.py): kind, name, w, d, storeys, wealth, more
    VARIANTS += insides.opened(SET)  # the set's great buildings one can go into: guests, so that its sheet lies as it did
    GUESTS = {row[1] for row in insides.opened(SET)}
RECIPES = {'prop': kits.prop, 'res': kits.residence, 'shop': kits.shop, 'stall': market.stall, 'base': kits.gate_base, 'gate': kits.gatehouse, 'yardgate': kits.gatehouse, 'yardleaf': kits.yard_leaf, 'land': landmarks.landmark,
           'tea': lambda spec, lod=0: (lodging.inn if spec.get('house') == 'inn' else rooms.teahouse)(spec, lod), 'room': rooms.inside, 'leaf': rooms.leaf, 'cavern': caverns.cavern}

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)


def far_lantern(m, at, r=0.26, paper='#efe2c0', wood=kits.P.WOOD_DARK):
    """A lantern seen from further off: the paper and its caps in one six-sided turn (parts.lantern has three times the faces)."""
    M = kits.Matrix.Translation(at)
    glow, dark = kit.painted('lanternPaper' + paper.lstrip('#'), paper, scale=7, depth=0.05), kit.painted('lanternCap' + wood.lstrip('#'), wood, scale=5, depth=0.1)
    m.lathe([(r * 0.45, -0.22), (r, -0.26 - r * 0.6), (r, -0.26 - r * 1.2), (r * 0.45, -0.3 - r * 1.8)], glow, n=6, M=M, hint=lambda c, o=M.translation: kits.Vector((c.x - o.x, c.y - o.y, 0)))
    m.lathe([(0, -0.02), (r * 0.5, -0.24)], dark, n=4, smooth=False, M=M, hint=(0, 0, 1))


near_lantern = kits.P.lantern
t0 = time.perf_counter()
built = []  # (spec, {lod: obj}, sockets, tris per lod)
for kind, name, w, d, storeys, wealth, roof in VARIANTS:
    extra = roof if isinstance(roof, dict) else {}
    roof = None if extra else roof
    spec = dict({'name': name, 'w': w, 'd': d, 'storeys': storeys, 'wealth': wealth, 'roof': roof, 'seed': hash(name) & 0xffff}, **extra)
    spec['seed'] = sum(ord(c) * (i + 1) for i, c in enumerate(spec.get('base', name)))  # an open building is its closed one
    objs, tris, sockets = {}, {}, None
    for lod in ((0,) if kind in ('prop', 'room', 'leaf', 'yardleaf', 'cavern') else (0, 1) if kind == 'stall' else (0, 1, 2)):
        kits.P.lantern = far_lantern if SET and lod else near_lantern  # today's models keep theirs
        res = RECIPES[kind](spec, lod)
        if isinstance(res, tuple):
            m, sk = res
            sockets = sockets or sk
        else:
            m = res
        obj, n = m.finish(collection_name='kit')
        obj.name = f'{name}_LOD{lod}'
        objs[lod], tris[lod] = obj, n
    built.append((kind, spec, objs, sockets, tris))
t_build = time.perf_counter() - t0

# The Material Maker materials (docs/STEAM-BUILDING-KITS.md, "Material Maker") on every building's near model
# (LOD0): plaster walls, timbers, lacquer, roof slopes, stone, doors and shutters, and canopy cloth wear their
# texture at its real size; a colour other than the texture's own becomes a tinted copy, mm_<material>_<hex>,
# which Unity tints by that colour over the texture's. Everything else, and the middle and far models, stay on
# the shared atlas.
REF = {'plaster': 'e6dfcd', 'darkTimber': '6f4827', 'redLacquer': '9c3027', 'roofTiles': '48525e'}
AXES = {'X': (1, 0, 0), 'Y': (0, 1, 0), 'Z': (0, 0, 1)}


# The landmarks' stones (landmarks.py): the foundation texture in their own shade and size.
LAND_STONE = {landmarks.FACING.lstrip('#'): 2.4, landmarks.BASE.lstrip('#'): 3.1, landmarks.DRESSED.lstrip('#'): 2.8, landmarks.WHITE.lstrip('#'): 2.8, landmarks.WHITE_FACE.lstrip('#'): 2.4, '8a6a58': 1.5}


def _tinted(base, hexcol, size, axis=None):
    return ('mm_' + base if hexcol == REF.get(base) else 'mm_' + base + '_' + hexcol, size, axis)


# Under the ground the rock and the floor are Unity's own (Cave.shader), each in its colour. By the building and not by a name of its
# own: a new name would lay the shared sheet out afresh, and every land already built would wear the old places on the new one.
CAVE = {'crag868b82': 'Rock_868b82', 'caveDark1': 'Rock_66675f', 'caveRed': 'Rock_8a4430', 'caveRedLoose': 'Rock_96503a',
        'caveFloor': 'Floor_57503f', 'mineFloor': 'Floor_4a4036', 'caveRedFloor': 'Floor_6b3a28',
        'caveTan': 'Rock_958d7a', 'caveTanLoose': 'Rock_a0967f', 'caveTanFloor': 'Floor_74695a', 'caveAsh': 'Rock_57504e', 'caveAshLoose': 'Rock_625a56',
        'caveWood': 'Rock_6a5038', 'caveWoodFloor': 'Floor_4c3b29',
        'caveIce': 'Rock_8fa3b0', 'caveIceFloor': 'Floor_a4b4bd',
        'caveAshFloor': 'Floor_4a4139', 'caveGreen': 'Rock_5c7567', 'caveGreenLoose': 'Rock_6a8375', 'caveGreenFloor': 'Floor_4a5246'}
# One building's own rock or floor, by the same rule. `dry` in the name: little water lies on it (Unity's CaveRock). The hermit's first steps lie right under
# the split in the roof, and a wet floor there shone back at whoever came in.
CAVE_OF = {'cavernHermit': {'caveFloor': 'Floor_dry_57503f'}}
_rock = getattr(sys.modules.get(SET), 'ROCK', None); CAVE.update(_rock if isinstance(_rock, dict) else {})  # a set's own rocks, by the same rule (undergrounds.py)


def material_target(name):
    """The Material Maker material a kit material becomes on a near model, with its size in metres and the grain
    axis for timber; None to stay on the atlas."""
    if name in getattr(sys.modules.get(SET), 'ON_THE_SHEET', ()):  # a set's own paint, which no tint of the game's texture reaches (weathered.py)
        return None
    if name == 'flate6dfcd':
        return ('mm_plaster', 3.0, None)
    if name == 'flatb39268b':  # rammed earth walls: the plaster texture tinted to earth
        return _tinted('plaster', 'b39268', 3.0)
    if name.startswith('wornWall'):  # plaster gone damp or bleached (weathered.py)
        return _tinted('plaster', name[8:14], 3.0)
    if name.startswith('timber') and name[-1] in AXES:
        hexcol = name[6:12]
        return _tinted('redLacquer' if hexcol == '9c3027' else 'darkTimber', hexcol, 1.0, AXES[name[-1]])
    for pre in ('roofFascia', 'roofUnder'):
        if name.startswith(pre):
            hexcol = name[len(pre):len(pre) + 6]
            return _tinted('redLacquer' if hexcol in ('9c3027', '80271f') else 'darkTimber', hexcol, 1.0)
    for pre in ('tilePan', 'tile'):
        if name.startswith(pre) and not name.startswith('tileCap'):
            return _tinted('roofTiles', name[len(pre):len(pre) + 6], 2.0)
    if name in ('pondWater', 'grassBlade', 'caveSky'):  # Unity's own: still water, and grass in the ground's colour
        return ('own_' + name, 1.0, None)
    if name.startswith(('lanternPaperFlame', 'lanternPaperCoals')):  # hotworks.py: fire that moves, coals, glass that shines, rock under ash
        return ('own_flame' if 'Flame' in name else 'own_coals', 1.0, None)
    if name.startswith(('glassShine', 'ashRock')):
        return ('own_' + ('glass_' if name[0] == 'g' else 'ashRock_') + name[-6:], 1.0, None)
    if name.startswith('lanternPaper'):  # paper lit from inside: Unity makes it glow
        return ('glow_' + name[12:18], 1.0, None)
    if name.startswith('stone' + landmarks.bridges.PAVING.lstrip('#')):  # a bridge's deck wears the avenues' paving
        return ('mm_avenuePaving', 4.0, None)
    if name[5:11] in LAND_STONE and name.startswith('stone'):  # the landmarks' own stones, in larger blocks
        return ('mm_stoneFoundation_' + name[5:11], LAND_STONE[name[5:11]], None)
    if SET and name.startswith('stone') and name[5:11] != kits.P.STONE.lstrip('#'):  # a later region's own stone keeps its colour near by, in blocks of about its own size
        wide = float(name.split('_')[1])
        return ('mm_stoneFoundation_' + name[5:11], 2.0 if wide < 0.85 else 2.4 if wide < 1.1 else 3.0, None)
    if name.startswith('stone'):
        return ('mm_stoneFoundation', 2.0, None)
    if name in ('kitDoor', 'kitDoorPoor', 'kitShutter'):
        return ('mm_doorsShutters', 2.0, None)
    for pre in ('kitClothEdge', 'kitCloth'):
        if name.startswith(pre):
            return ('mm_canopyFabric_' + name[len(pre):len(pre) + 6], 0.9, None)
    return None


# One sheet for all of them.
all_objs = [o for _, _, objs, _, _ in built for o in objs.values()]
near_objs = [objs[0] for _, _, objs, _, _ in built]
hosts = [objs[0] for _, spec, objs, _, _ in built if spec['name'] not in GUESTS]
share = {}
for o in hosts if SET else []:
    cover = atlas.areas([o])
    for m, v in cover.items():
        share[m] = max(share.get(m, 0), v / sum(cover.values()))
slots = atlas.allocate(atlas.areas([o for _, spec, objs, _, _ in built if spec['name'] not in GUESTS for o in objs.values()]), small_sheet=bool(SET),
                       far={m for o in all_objs for m in o.data.materials if material_target(m.name)} if SET else (), share={m: share.get(m, 0) for o in all_objs for m in o.data.materials})
# Today's sheet stays as it was laid out last for as long as it has every colour asked for: a land that is not built again would
# otherwise wear the old places on the new sheet. `--relay` lays it out afresh.
if not SET and '--relay' not in sys.argv and os.path.exists(os.path.join(OUT, 'kit.json')):
    with open(os.path.join(OUT, 'kit.json')) as f:
        last = json.load(f)['materials']
    if {m.name for m in slots} <= set(last):
        here = {m.name: m for m in slots}
        moved = [n for n, m in here.items() if list(slots[m]) != last[n]]
        slots = {here[n]: tuple(v) for n, v in last.items() if n in here}
        print('SHEET kept as it was;', len(moved), 'colours would have moved,', len(last) - len(slots), 'no longer used')
# A set's sheet too, when it is asked to stay (--keep-sheet): one model of a set is mended, and the others go on wearing the sheet they have.
if SET and '--keep-sheet' in sys.argv:
    with open(os.path.join(ROOT, 'art', 'models', 'steam', 'kit', 'sets', SET + '.json')) as f:
        last = json.load(f)
    if not {m.name for m in slots} <= set(last['materials']) or last['size'] != atlas.SIZE:
        raise RuntimeError('the sheet cannot stay: the set has new colours: ' + ' '.join(sorted({m.name for m in slots} - set(last['materials']))))
    slots = {m: tuple(last['materials'][m.name]) for m in slots}
    print('SHEET kept as it was')
# A guest's colour that is not on the sheet takes the square of the same colour under another name.
stand_in = {}
for m in {m for _, spec, objs, _, _ in built if spec['name'] in GUESTS for o in objs.values() for m in o.data.materials} - set(slots):
    same = [q for q in slots if m.name[-6:] in q.name and not atlas.is_decal(q)]
    if not same:
        raise RuntimeError(f'the sheet has no square of the colour of {m.name}')
    stand_in[m] = min(same, key=lambda q: q.name)
    print('GUEST', m.name, 'wears', stand_in[m].name)
if ONLY:
    print('NOT ON THE SHEET:', sorted({m.name for m in slots} - ON_SHEET))
t1 = time.perf_counter()
SHEET = 'steamKit_' + SET if SET else 'steamKit'
atlas_png = os.path.join(OUT, SHEET + '.png' if SET else 'steamKitAtlas.png')
replaced = atlas.bake(slots, atlas_png)
t_bake = time.perf_counter() - t1

shared, nt, bsdf = kit._tree(SHEET, '#888888')
tex = kit._node(nt, 'ShaderNodeTexImage', image=bpy.data.images.load(atlas_png))
nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])


IN_CLIFF = ('fallMouth',)  # stands in a cliff of the land: its blocks wear that cliff's own rock near by (Crag.shader)


def metric_uvs(obj):
    """Each textured face's UVs in metres over its texture's size: plaster and tile projected on the face (U along
    the eave on a roof, V down the slope), timber with U along the beam's own grain."""
    from mathutils import Vector
    up_z = Vector((0, 0, 1))
    me, out = obj.data, {}
    for p in me.polygons:
        mat = me.materials[p.material_index]
        under = mat is not None and obj.name.startswith('cavern') and CAVE_OF.get(obj.name.split('_LOD')[0], {}).get(mat.name, CAVE.get(mat.name))
        cliff = mat is not None and obj.name.startswith(IN_CLIFF) and mat.name.startswith('crag')
        hit = ('own_cave' + under, 1.0, None) if under else ('own_cliffRock', 1.0, None) if cliff else material_target(mat.name) if mat is not None else None
        if hit is None:
            continue
        target, size, axis = hit
        if target == 'mm_stoneFoundation_8a6a58' and obj.name.startswith(('artifactForge', 'teahouse')):
            size *= 0.5  # on every other stove one brick is half a metre long; the texture and its colour stay, so Unity needs nothing new
        nrm = p.normal.normalized()
        if axis is not None and nrm.cross(Vector(axis)).length > 0.3:
            u_dir = Vector(axis)
            v_dir = nrm.cross(u_dir).normalized()
        else:
            u_dir = nrm.cross(up_z)
            u_dir = u_dir.normalized() if u_dir.length > 1e-4 else Vector((1, 0, 0))
            v_dir = nrm.cross(u_dir).normalized()
        # A bridge's boards are cut from different trees: each takes its own stretch of the grain.
        at = abs(math.sin(p.center.x * 91.7)) * 43.0 if mat.name.startswith('timber' + landmarks.bridges.BOARDS.lstrip('#')) else 0.0
        uvs = []
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uvs.append((co.dot(u_dir) / size + at, co.dot(v_dir) / size + at * 0.37))
        out[p.index] = (target, uvs)
    return out


mm_faces = {o.name: metric_uvs(o) for o in near_objs}
places_on = {**slots, **{m: slots[q] for m, q in stand_in.items()}}
for o in all_objs:
    atlas.remap(o, places_on, shared)
# The textured faces leave the atlas for their own materials, at their own size.
mm_mats = {}
for o in near_objs:
    me = o.data
    uv = me.uv_layers['UVMap']  # atlas.remap renames the atlas layer
    for idx, (target, uvs) in mm_faces[o.name].items():
        if target not in mm_mats:
            mm_mats[target] = bpy.data.materials.get(target) or bpy.data.materials.new(target)
        if me.materials.find(target) < 0:
            me.materials.append(mm_mats[target])
        p = me.polygons[idx]
        p.material_index = me.materials.find(target)
        for li, (u, v) in zip(p.loop_indices, uvs):
            uv.data[li].uv = (u, v)


def col_box(name, lo, hi, ramp=None):
    """A box to bump into; `ramp`: a slope instead, up from its low y (`rampx`: x) to its high, with a `-` the other way (Unity makes it its own shape by the name)."""
    name += '_RAMP' if ramp else ''
    me = bpy.data.meshes.new(name)
    x0, y0, z0 = lo
    x1, y1, z1 = hi
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    if ramp:
        if ramp[-1] == '-':
            v = [(x, y0 + y1 - y, z) if ramp == 'ramp-' else (x0 + x1 - x, y, z) for x, y, z in v]
        me.from_pydata([v[0], v[3], v[2], v[1], v[5], v[6]] if ramp.startswith('rampx') else [*v[:4], v[7], v[6]], [], [(0, 3, 2, 1), (0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5)])
    else:
        me.from_pydata(v, [], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    o = bpy.data.objects.new(name, me)
    bpy.data.collections['kit'].objects.link(o)
    return o


def col_mesh(name, verts, faces):
    """A shape to stand on as it is (Unity makes it a mesh collider by the name)."""
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    o = bpy.data.objects.new(name, me)
    bpy.data.collections['kit'].objects.link(o)
    return o


# The atlas stays out of the files: Unity puts its own atlas material on every atlas face, so the export carries
# the material's name only (an embedded copy of the 4096 sheet in each file would be dead weight).
atlas_link = tex.outputs['Color'].links[0]
nt.links.remove(atlas_link)

manifest = {'atlas': os.path.basename(atlas_png), 'atlasSlots': len(slots), 'materialMakerOverrides': replaced,
            'materials': {m.name: list(v) for m, v in slots.items()},
            'dimensions': {'bay': kits.BAY, 'storey': kits.STOREY, 'plinth': kits.PLINTH, 'doorSingle': [1.1, 2.3], 'doorDouble': [1.8, 2.5]},
            'variants': []}
t2 = time.perf_counter()
for kind, spec, objs, sockets, tris in built:
    w, d = spec['w'], spec['d']
    if kind == 'prop':  # posts and vats stop you; lanterns that hang and goods you brush past do not
        p = spec['prop']
        cols = ([col_box(f'COL_{i}', lo, hi) for i, (lo, hi) in enumerate(country.YARD_COLS[spec['name']])] if spec['name'] in country.YARD_COLS else
                [col_box('COL_0', (-0.12, -0.12, 0), (0.12, 0.12, 2.9))] if p in ('postLantern', 'bannerPole', 'marketPole') else
                [col_box('COL_0', (-0.3, -0.3, 0), (0.3, 0.3, 1.6))] if p == 'stoneLantern' else
                [col_box('COL_0', (-0.6, -0.6, 0), (0.6, 0.6, 0.9))] if p == 'waterVat' else
                [col_box('COL_0', (-w * 0.46, -d * 0.36, 0), (w * 0.46, d * 0.36, 0.6))] if p == 'pond' else
                [col_box('COL_0', (-0.5, -0.5, 0), (0.5, 0.5, 0.8))] if p == 'stoneTable' else
                [col_box('COL_0', (-0.85, -0.22, 0), (0.85, 0.22, 0.5))] if p == 'stoneBench' else [])
    elif kind in ('land', 'base'):  # each recipe lists its own boxes
        cols = [col_box(f'COL_{i}', *c) for i, c in enumerate(sockets.pop('cols'))]
        walked = sockets.pop('mesh', None)  # a shape no boxes could give: it is stood on as it is
        if walked and walked[0]:
            cols.append(col_mesh('COL_MESH', *walked))
    elif kind == 'tea':
        cols = [col_box(f'COL_{i}', *c) for i, c in enumerate(sockets.pop('cols'))]
    elif kind in ('room', 'leaf', 'yardleaf'):  # a room's boxes are in kit.json; a leaf stops nobody (the doorway does)
        cols = []
    elif kind == 'cavern':  # what is stood on is the rock itself; the boxes of what is in it are in kit.json
        cols = [col_mesh('COL_SHELL', *spec['shell'])]
    elif spec.get('open'):
        cols = [col_box(f'COL_{i}', *c) for i, c in enumerate(rooms.structure(spec, sockets, kind))]
    elif kind == 'stall':
        cols = [col_box('COL_0', (-w / 2, -d / 2, 0), (w / 2, -d / 2 + 1.0, 0.86))]
    elif kind in ('gate', 'yardgate'):  # the passage stays open: its walls stop you, its floor and steps hold you up
        cols = [col_box(f'COL_{i}', *c) for i, c in enumerate(kits.gate_cols(w, d, spec['wealth']))]
    else:
        ph = kits.PLINTH[spec['wealth']] * (0.7 if kind == 'shop' else 1)
        top = ph + spec['storeys'] * kits.STOREY
        cols = [col_box('COL_0', (-w / 2 - 0.35, -d / 2 - (1.3 if kind == 'shop' else 0.35), 0), (w / 2 + 0.35, d / 2 + 0.35, ph)),
                col_box('COL_1', (-w / 2, -d / 2 + (0.8 if kind == 'shop' else 0), ph), (w / 2, d / 2, top))]
    for o in bpy.context.scene.objects:
        o.select_set(False)
    for o in list(objs.values()) + cols:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    path = os.path.join(OUT, spec['name'] + '.glb')
    made = os.path.join(tempfile.gettempdir(), 'steamkit-export.glb')
    bpy.ops.export_scene.gltf(filepath=made, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                              export_materials='EXPORT', export_cameras=False, export_lights=False, export_animations=False)
    with open(made, 'rb') as f:
        data = f.read()
    data = wide.widen(data) or data  # a model past 65,535 points in one level of detail
    for tries in range(60):  # Unity holds a model for a moment while it reads it
        try:
            with open(path, 'wb') as f:
                f.write(data)
            break
        except OSError:
            if tries == 59:
                raise
            time.sleep(0.5)
    for o in cols:
        bpy.data.objects.remove(o, do_unlink=True)
    manifest['variants'].append({'name': spec['name'], 'kit': 'land' if kind == 'tea' else kind, 'w': w, 'd': d, 'storeys': spec['storeys'], 'wealth': spec['wealth'],
                                 'triangles': {f'LOD{k}': v for k, v in tris.items()}, 'sockets': sockets,
                                 'materials': {t: sum(1 for v in mm_faces[objs[0].name].values() if v[0] == t) for t in sorted({v[0] for v in mm_faces[objs[0].name].values()})},
                                 'bytes': os.path.getsize(path)})
t_export = time.perf_counter() - t2
manifest['mmMaterials'] = sorted(mm_mats)
manifest['seconds'] = {'build': round(t_build, 1), 'atlasBake': round(t_bake, 1), 'export': round(t_export, 1)}


# kit.json holds today's kit and every joined set: `sheets` names the sets' own textures; where each colour
# lies on one is in sets/<set>.json, which is the set's own part of this file.
def joined(base, parts):
    base['variants'] = [v for v in base['variants'] if 'sheet' not in v]
    base['sheets'] = []
    for p in parts:
        base['sheets'].append({'name': p['sheet'], 'file': p['atlas'], 'size': p['size']})
        base['variants'] += [dict(v, sheet=p['sheet']) for v in p['variants']]
        base['mmMaterials'] = sorted(set(base['mmMaterials']) | set(p['mmMaterials']))
    return base


SHARE = os.path.join(OUT, 'sets')
os.makedirs(SHARE, exist_ok=True)
kit_json = os.path.join(OUT, 'kit.json')
if SET:
    manifest.update(sheet=SHEET, size=atlas.SIZE)
    with open(os.path.join(SHARE, SET + '.json'), 'w') as f:
        json.dump(manifest, f, indent=1)
if SET and os.path.exists(kit_json):
    with open(kit_json) as f:
        whole = json.load(f)
else:
    whole = None if SET else dict(manifest)
if whole:
    parts = []
    for s in SETS:
        if os.path.exists(os.path.join(SHARE, s + '.json')):
            with open(os.path.join(SHARE, s + '.json')) as f:
                parts.append(json.load(f))
    with open(kit_json, 'w') as f:
        json.dump(joined(whole, parts), f, indent=1)

nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
# Two previews with the shared texture, to check the squares line up before Unity sees them.
for nm in ('pondSmall_LOD0', 'stoneTable_LOD0', 'potBlue_LOD0', 'vegBed_LOD0', 'grassA_LOD0', 'treePit_LOD0', 'postLanternRed_LOD0', 'stoneLantern_LOD0', 'bannerBlue_LOD0', 'waterVat_LOD0', 'goodsCrates_LOD0', 'goodsBarrels_LOD0', 'resRichB_LOD0', 'shopRichA_LOD0', 'resPoorA_LOD0', 'drumTowerBase_LOD0', 'compoundGate_LOD0', 'compoundGateRich_LOD0', *[v[0] + '_LOD0' for v in market.STALLS], *[v[0] + '_LOD0' for v in market.MARKET_PROPS], 'shopCommonB_LOD0'):
    if SET or ONLY or '--no-preview' in sys.argv or '--rooms' in sys.argv:
        break
    o = bpy.data.objects[nm]
    kit.preview(os.path.join(PREVIEW, nm + '.png'), o, az=-35, el=14, res=720)
for kind, spec, objs, _, _ in built if ONLY else []:
    if kind in ('res', 'shop') and not spec.get('open'):
        for az in (-35, 145):
            kit.preview(os.path.join(PREVIEW, f"{spec['name']}_{az}.png"), objs[0], az=az, el=12, res=640)
if '--rooms' in sys.argv:  # the open buildings, and each storey of every room from above with the rest cut away
    import bmesh
    for kind, spec, objs, sockets, _ in built:
        if not (spec.get('open') or kind == 'room'):
            continue
        o = objs[0]
        if kind != 'room':
            kit.preview(os.path.join(PREVIEW, spec['name'] + '.png'), o, az=-35, el=14, res=720)
            continue
        ph = kits.PLINTH[spec['wealth']] * (0.7 if spec.get('kind') == 'shop' else 1)
        levels = [(0.738, 5.06)] if spec['room'] == 'tea' else [(0.536, 4.165)] if spec['room'] == 'inn' else [(ph, ph + kits.STOREY)]
        if 'levels' in spec:
            levels = spec['levels']
        elif spec['storeys'] > 1:
            levels.append((levels[0][1], 99))
        for n, (lo, hi) in enumerate(levels):
            cut = o.copy()
            cut.data = o.data.copy()
            bpy.data.collections['kit'].objects.link(cut)
            bm = bmesh.new()
            bm.from_mesh(cut.data)
            bmesh.ops.delete(bm, geom=[f for f in bm.faces if not lo - 0.1 < f.calc_center_median().z < lo + 2.3 or max(v.co.z for v in f.verts) > lo + 3.1], context='FACES')
            bm.to_mesh(cut.data)
            kit.preview(os.path.join(PREVIEW, f"{spec['name']}_{n}.png"), cut, az=-20, el=58, res=900)
            bpy.data.objects.remove(cut, do_unlink=True)
print('KITBUILD', SET or 'today', json.dumps(manifest['seconds']), len(slots), 'slots')
