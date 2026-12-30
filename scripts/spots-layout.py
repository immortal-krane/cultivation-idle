#!/usr/bin/env python
"""Lays out the new places of the Steam world on paper: where every house, wall, bench, person and mark stands, and whether it can.

    python scripts/spots-layout.py                 all 16 lands
    python scripts/spots-layout.py willowmere      one land; more may be named
    python scripts/spots-layout.py willowmere --only heronwatch     one place, and nothing is written (--draw <file.svg> draws it, --show prints it)

Reads shared/world/places.json and places-words.json, the writers' files (scripts/spots-read.mjs), the kit's sizes and doors, and the
ground, water, roads and houses that the land's last dry run left in unity/out (docs/world-plan/night/LAYOUT.md). Writes
shared/world/spots/<land>.json and docs/world-plan/build/<land>.svg. What it gets wrong is put right in scripts/spots-layout/<land>.json.
Nothing of Unity is touched. East is x, north is y, a bearing is a compass's; metres. No package is needed."""
import struct, array, collections, glob, hashlib, heapq, json, math, os, random, re, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/')
ROOT = os.path.dirname(HERE) + '/'
MAIN = ROOT.split('/.claude/worktrees/')[0].rstrip('/') + '/'   # unity/out is not in git: it lies in the main folder
LANDS = ['azureFoothills', 'blackwindMarsh', 'cloudpiercer', 'emberWastes', 'fallenBattlefield', 'frostpeak', 'ghostlightFens', 'kunlun',
         'leviathanCoast', 'mirageSands', 'redDust', 'soulValley', 'southernWilds', 'thousandIsles', 'venomJungle', 'willowmere']
LEAVE = {'willowmere:willowStaffHall'}   # done by hand (docs/world-plan/build/willow_layout.py)
GAP = 1.6                                # no two buildings nearer than this
BODY = .45                               # how wide somebody is, from the middle

sys.path.insert(0, HERE); sys.dont_write_bytecode = True; from spots_pieces import MANY, NEEDS, TRUNK, ON, OUT, IN, CHANGED, SHOWN, TOLD, RIDES, BOARDS, ALOFT, WALL, DRY, BANKS, AT, OPENWATER, HELD, BRINK, WITHIN, LANDING, HUNG, HANGS, REACH, STEPS_OF, ON_WALL, DIG, SET   # what they are made of beyond their houses
def rd(path): return json.load(open(path, encoding='utf8'))
r1 = lambda v: round(v, 1) + 0.
r2 = lambda v: round(v, 2) + 0.
clamp = lambda v, a, b: max(a, min(b, v))

# ---------------------------------------------------------------- shapes on the ground

def way(b): b = math.radians(b); return math.sin(b), math.cos(b)
def bearing(x, y): return math.degrees(math.atan2(x, y)) % 360
def local(o, right, front):
    """A point of a thing's own drawing: to its right as one stands before it, and out in front of its middle."""
    fx, fy = way(o['f']); return o['x'] - fy * right + fx * front, o['y'] + fx * right + fy * front
def body(o):
    """What of a thing is in one's way. Of a hedge's corner that is its two arms, and one walks through a gate in it."""
    z = lambda right, front, w, d: {**{k: v for k, v in o.items() if k != 'r'}, **dict(zip('xy', local(o, right, front))), 'w': w, 'd': d}
    return {'starHedgeCorner': lambda: [z(-1.2, 0, 3.6, 1.4), z(0, -1.2, 1.4, 3.6)], 'starHedgeGate': lambda: [z(-2.2, 0, 1.6, 1.4), z(2.2, 0, 1.6, 1.4)], 'heartPavilion': lambda: [{**o, 'round': o['w'] / 2}]}.get(o['model'], lambda: [o])()
def rect(o, g=0.):
    return [local(o, a * (o['w'] / 2 + g), b * (o['d'] / 2 + g)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
def apart(p, q):
    best = -9e9
    for poly in (p, q):
        for i in range(4):
            a, b = poly[i], poly[(i + 1) % 4]; nx, ny = b[1] - a[1], a[0] - b[0]; n = math.hypot(nx, ny) or 1.; nx /= n; ny /= n
            pa = [nx * v[0] + ny * v[1] for v in p]; pb = [nx * v[0] + ny * v[1] for v in q]; best = max(best, min(pb) - max(pa), min(pa) - max(pb))
    return best
def clearance(p, q):
    d = apart(p, q); return d if d <= 0 else min([poly_off(v, q) for v in p] + [poly_off(v, p) for v in q])
def off(p, o):
    """How far a point is from a thing; less than nothing is inside it."""
    fx, fy = way(o['f']); dx, dy = p[0] - o['x'], p[1] - o['y']; a = abs(-fy * dx + fx * dy) - o['w'] / 2; b = abs(fx * dx + fy * dy) - o['d'] / 2
    return math.hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0)
def size(o): return math.hypot(o['w'], o['d']) / 2

# ---------------------------------------------------------------- the kit

GATES = {'cloudGate', 'compoundGate', 'compoundGateRich', 'bambooGate', 'vineGate', 'paleArch', 'redArch', 'frostGate', 'ribGate', 'cinderGateOld', 'villageGate', 'pillValleyGate', 'lampGate'}
FENCES = {'fenceBamboo', 'palisade', 'villageWall', 'warWall'}
MOUTHS = {'sealedDoor', 'tombMouth', 'caveDen', 'caveHermit', 'caveSpring', 'iceDen', 'cliffHermitage', 'caveMouth', 'tunnelMouth'}   # their back wants a slope
BOATS = {'ferryBoat', 'junk'}
SHORE = {'pier', 'landingStage', 'shipSlip'}      # one end on the land
AFLOAT = {'fishPens', 'fenLantern', 'sunkenFerry', 'drownedPagoda', 'drownedPagodaLeaning', 'fenColumns', 'fenArches', 'fenRing', 'reefLight', 'reefLightTall', 'seaStackA', 'seaStackB', 'seaStackC', 'karstC', 'reedShrine', 'lakePagoda', 'reedHut', 'stillPool', 'hotSpring', 'pondLarge'}  # may stand in water
STILTS = {'stiltHouseA', 'stiltHouseB'}
WALKS = {'boardwalk', 'boardwalkRed', 'boardwalkRedLamp'}
BEDS = {'plantingBed', 'vegBed', 'herbTrays', 'pondSmall'}
STALLS = {'stallA', 'stallB', 'stallC', 'stallD', 'stallE', 'stallF', 'teaAwning', 'goodsMat'}
TENTS = {'campTentA', 'campTentB', 'campTentPlain', 'campTentRed'}
SEATS = {'seatStone', 'stoneBench', 'slabRest'}
MAINS = ['pillCourt', 'caravanserai', 'summitHall', 'Hall', 'MerchantHall', 'campPavilion', 'resRichC', 'resRichA', 'lesserHall', 'sectHallSide', 'LongHouse', 'BoardHouse', 'ShopTall', 'DeepHouse', 'HouseB', 'HouseA', 'Cottage']
NAMES = [('ShopTall', 'the tall shop'), ('ShopLow', 'a shop'), ('MerchantHall', 'the hall'), ('Hall', 'the hall'), ('BoardHouse', 'the boarding house'), ('LongHouse', 'the long house'), ('DeepHouse', 'the deep house'),
         ('TallHouse', 'the tall house'), ('LoftHouse', 'a house with a loft'), ('StoneHouse', 'the stone house'), ('Cottage', 'a cottage'), ('Barn', 'the barn'), ('Shed', 'a shed'), ('Store', 'the store'), ('House', 'a house')]
CAPTIONS = {'scriptureTower': 'the book tower', 'watchTower': 'the watchtower', 'artifactForge': 'the forge', 'alchemyFurnace': 'the furnace', 'smelter': 'the smelter', 'wardWell': 'the well', 'nineWell': 'the well', 'frozenBell': 'the bell',
            'tideBell': 'the bell', 'roadShrine': 'a roadside shrine', 'waysideShrine': 'the shrine', 'kilnChimney': 'the chimney', 'terraceWide': 'the terrace', 'terraceSquare': 'the terrace', 'beastPen': 'the pen', 'beastYard': 'the yard',
            'ruinHut': 'a roofless house', 'ruinHall': 'a fallen hall', 'campTentPlain': 'a tent', 'campTentRed': 'a red tent', 'tombMouth': 'the mouth of the tomb', 'caveDen': 'a cave', 'sealedDoor': 'the sealed door', 'pier': 'the pier',
            'junk': 'a junk at its mooring', 'hotSpring': 'a hot pool', 'dyeRack': 'cloth drying', 'swordGrave': 'the swords', 'sectDorm': 'the sleeping hall', 'drumTower': 'the drum tower', 'starTerrace': 'the star terrace'}

# What does not exist yet, by place: (its name, what it is, wide, deep, high, how many, how it stands). Only what is seen from above needs a size.
# The wrong ones among the right (Errand.cs: `wrong`), by task and the task's own word for it: how many, and whether it is wrong as soon as it is trodden on.
WRONGS = {'eighthPeaksFooting.awake asleep': 3, 'apesWinery.fruit picked': 3, 'warmSnowHermitage.sweep mixed': 2, 'bittersweetVale.plum green': 2, 'redOrgan.plugs nest': 2, 'mothfall.silk asleep': 2, 'verdigrisCut.seam plain': 2, 'thornfold.hedge low': 1, 'moonOrchidCourt.bed upright': 2,
    'shelteredGarden.weed pulled': 2, 'sluiceUnderTheDyke.bronze greedy': 1, 'heronwatch.nets round': 1, 'gooseBlueClayPits.dig brown': 2, 'pearlStair.down grabbed': 1, 'monkeysBath.place stole': 1, 'sledOfLittleBells.gloves wrong': 1, 'novicesStilts.hatchlings bitten': 1,
    'hollowReedCamp.smoke spoons': 'zone', 'clearwaterEye.frogs loud': 'zone', 'redSnow.jar sun': 'zone', 'rocsSill.feather upwind': 'zone', 'windmaneFlats.downwind smelt': 'zone', 'loomTrees.thread tore': 'zone', 'secondOasis.turn on': 'zone'}
# Hoops to go through one after the other, against the clock (`ring`). `mounted`: from the saddle or in a boat, so wider.
COURSES = {'nineGaps.six': 4.6, 'nineGaps.nine': 4.6, 'dustwheelCircle.foot': 4.2, 'dustwheelCircle.mare': 9., 'ninePaddleLanding.seat': 5., 'ninePaddleLanding.race': 5., 'kiteJump.line': 4.2, 'blueThroat.slide': 5.}
# In a town or a sect that stands, who keeps to which of its houses (by what they serve, who they are and what they look like).
TRADES = [(r'auction', 'auction'), (r'teahouse|restaurant|\btea\b|tea house|\bcooks?\b', 'teahouse|^inn$|LongHouse|caravanserai|sectHallSide'), (r'\bbed\b|\binn\b|guest court', '^inn$|LongHouse|caravanserai|sectDorm'), (r'ploughshare|smith|practice swords|\bforge', 'artifactForge|smelter|^craft'),
    (r'guard|\bwatch\b|gates?\b|toll', '[gG]ate|^guard|watchTower|crossTower'), (r'union|scripture|lecture|elder.* signs', 'gov|scripture|cultivation|sectHall'), (r'\bboard\b', 'gov|[gG]ate|Hall'), (r'shrine|prays|monk|temple', '[sS]hrine|[tT]emple|[pP]agoda'), (r'\bdye', 'dye'),
    (r'\bmine|miner|seam|\bpit\b', 'miner|cabin'), (r'buffalo|farmer|plough|furrow|pigs?|goats?|herds', 'farmHouse|Barn|Shed'), (r'market|trade|merchant|stallholder|weigh', 'shop|Store|LongHouse|caravanserai|^inn$'), (r'doctor|healer|herbal|midwife|bone-setter', 'shop|cultivation|sectPavilion|Cottage'),
    (r'joiner|carpenter|potter|weaver|kiln|maker', '^craft|Shed|kiln'), (r'disciple|sword', 'sect|trialRing|swordStone|cultivation')]
# Words of going wrong, by what the body does (Errand.Slips.cs). Only these three need something of the plan.
SEEN = {'seen', 'seen2', 'caught', 'heard'}; KEEPS = {'strayed', 'lost', 'road', 'off'}; FALLS = {'fell', 'wet', 'drowned', 'landed'}; STILL = {'moved', 'snapped', 'early', 'up', 'stood'}
GUARDS = re.compile(r'\b(guard|guards|night guard|lookout|has the watch|watching the road)\b', re.I)

# New models that nobody goes in at: walls of racks, stones, stands, gates of one leaf.
SHUT = re.compile(r'Barrow|Stack|Rack|Terrace|Stele|ChainHead|RoadUnlit|YardFurnace|lampStand|Shade|DryShed|FlameGate|falseGate|trackStand|aviary|lampGate|ValleyGate|MarketHall|Lookout|founderShrine|Post$|Locks$|Pool$|Yard$')
def glb_size(f):
    """How wide and deep a model is, from its own file (its nearest shape, eaves and all)."""
    with open(f, 'rb') as g: b = g.read(20); j = json.loads(g.read(struct.unpack('<I', b[12:16])[0]))
    lo, hi = [9e9] * 3, [-9e9] * 3; nodes = [n for n in j['nodes'] if 'mesh' in n and n.get('name', '').endswith('_LOD0')] or [n for n in j['nodes'] if 'mesh' in n and not n.get('name', '').startswith('COL_')]
    for n in nodes:
        for p in j['meshes'][n['mesh']]['primitives']: a = j['accessors'][p['attributes']['POSITION']]; lo = [min(x, y) for x, y in zip(lo, a['min'])]; hi = [max(x, y) for x, y in zip(hi, a['max'])]
    return (hi[0] - lo[0], hi[2] - lo[2], hi[1], (hi[0] + lo[0]) / 2, (hi[2] + lo[2]) / 2) if nodes else None

class Kit:
    def __init__(self):
        files = [f for f in (ROOT + 'art/models/steam/kit/kit.json', MAIN + 'art/models/steam/kit/kit.json') if os.path.exists(f)]
        self.v = {}
        for f in reversed(files):
            for v in rd(f)['variants']: self.v[v['name']] = v
        # Built, painted and written up, and joined to the list by the next kit build: as good as in it (docs/world-plan/night/LAYOUT.md, "Before Unity")
        self.late, self.mid, self.high = set(), {}, {}
        for f in glob.glob(ROOT + 'art/models/steam/kit/sets/*.json'):
            for v in rd(f)['variants']:
                n = v['name']; g = ROOT + 'art/models/steam/kit/%s.glb' % n
                if v['kit'] not in ('land', 'prop') or n in self.v and n not in self.late or not os.path.exists(g): continue
                self.v[n] = v; self.late.add(n)
                if n.endswith('Open'): continue
                try: q = glb_size(g)
                except Exception: q = None
                if q: self.mid[n] = (r2(q[3]) if abs(q[3]) > .3 else 0., r2(q[4]) if abs(q[4]) > .3 else 0.); self.high[n] = q[2]; v['w'], v['d'] = r1(q[0]), r1(q[1])
        f = ROOT + 'art/models/steam/kit/sets/undergrounds.json'; self.caverns = {v['name'][7:]: {q['id'] for q in (v.get('sockets') or {}).get('spots') or [] if q.get('id')} for v in rd(f)['variants'] if v['kit'] == 'cavern'} if os.path.exists(f) else {}
        self.floors = {v['name'][7:]: [(q.get('id') or q['act'], q['x'], q['y'], q['z']) for q in (v.get('sockets') or {}).get('spots') or []] for v in rd(f)['variants'] if v['kit'] == 'cavern'} if os.path.exists(f) else {}   # what one stands on in there: name, right, in, up
        for c, ids in LATER_SPOTS.items():
            if c in self.caverns: self.caverns[c] |= ids
        self.inside = {re.sub(r'Room\w*$', '', n) for n in self.v if 'Room' in n} | {n for n in self.late if n + 'Open' in self.v or n.startswith(('loosetopH', 'loosetopS', 'noviceS', 'noviceR', 'starNeedleH'))}
        self.uses = collections.defaultdict(set)
        for n in self.v:
            m = re.match(r'(\w+?)Room([a-z]\w*)$', n)
            if m: self.uses[m[1]].add(m[2])
        # models written tonight and not yet in the kit: their size stands in the script that builds them
        self.coming = {}
        for f in glob.glob(ROOT + 'art/blender/steamkit/*.py'):
            for m in re.finditer(r"\(\s*'(\w+)',\s*([\d.]+),\s*([\d.]+),\s*\{", open(f, encoding='utf8', errors='replace').read()):
                if m[1] not in self.v: self.coming[m[1]] = (float(m[2]), float(m[3]))
        # and those that are built but not yet listed: their size is in the model's own file, which is surest
        for f in glob.glob(ROOT + 'art/models/steam/kit/*.glb'):
            n = os.path.basename(f)[:-4]
            if n in self.v or n.endswith('Open') or 'Room' in n: continue
            try: q = glb_size(f)
            except Exception: q = None   # half written: whoever builds it is at it now
            if q: self.coming[n] = (round(q[0], 1), round(q[1], 1))
        self.guessed = set()
    def wish(self, words):
        """Buildings nobody has begun: 'About 18 by 12 m', 'about 9 m across'."""
        for n, t in words.items():
            if n in self.v or n in self.coming: continue
            m = re.search(r'([\d.]+) by ([\d.]+) m', t); a = re.search(r'([\d.]+) m across', t); q = (float(m[1]), float(m[2])) if m else (float(a[1]), float(a[1])) if a else (30., 30.) if n == 'hedgeMaze' else None
            if q: self.coming[n] = q; self.guessed.add(n)
    def item(self, model):
        v = self.v.get(model)
        if v is None:
            if model in self.coming: w, d = self.coming[model]; shut = bool(SHUT.search(model)) or w * d < 14 or model not in self.guessed; return dict(model=model, w=w, d=d, h=5, doors=[] if shut else [(0, 2.)], front=not shut, kit='missing', what=name_of(model))
            like = next((k for k in sorted(self.v, key=len, reverse=True) if len(k) > 5 and model.startswith(k)), None); self.guessed.add(model)
            if like: return {**self.item(like), 'model': model, 'kit': 'missing', 'what': name_of(model)}
            return dict(model=model, w=10., d=8., h=5, doors=[(0, 2.)], front=True, kit='missing', what=name_of(model))   # a guess, told in `unity`
        s = v.get('sockets') or {}
        if model in self.late and not s.get('doors') and model + 'Open' in self.v: s = {**s, 'doors': (self.v[model + 'Open'].get('sockets') or {}).get('doors')}
        doors = [(q['x'], q['w']) for q in s.get('doors') or [] if abs(q['y'] + v['d'] / 2) < (4. if model in self.late else 1.2)]
        solid = v['kit'] != 'prop'; h = s.get('roofTop') or (4.5 if model in ('pier',) else 2); mx, mz = self.mid.get(model, (0., 0.)); doors = [(x - mx, w) for x, w in doors]; pts = {}
        for q in s.get('points') or []:
            a = q.get('stand') or q.get('at') or (q['x'], q['y'], q['z']); pts[q['name']] = (a[0] - mx, -a[1] - mz, a[2], q.get('face') or 0)
        front = solid and not (model in self.late and model not in self.inside and not doors) and model not in FENCES | WALKS | SHORE | BOATS | AFLOAT | {'spearLine', 'karstC', 'hollowTree', 'sageTree', 'glassField', 'stoneRing', 'swordGrave', 'ventConeSmall', 'venomPoolB', 'hotSpring', 'stillPool', 'dyeRack', 'cutBlocks', 'sandColumns', 'redArches', 'skyWell', 'kilnChimney'} or model in STILTS
        if model not in self.inside and (v['w'] * v['d'] < 6 or re.search('Post$|Locks$|StoneLock', model)): front = False; doors = []
        if not doors and front and (model in self.inside or model in MOUTHS): doors = [(0., 2.)]
        return dict(model=model, w=v['w'], d=v['d'], h=h, doors=doors, front=front, kit=v['kit'], room=model in self.inside, what=name_of(model), points=pts, mid=(mx, mz))

def name_of(model):
    if model in CAPTIONS: return CAPTIONS[model]
    for k, n in NAMES:
        if model.endswith(k) or k in model: return n
    return 'the ' + re.sub(r'([A-Z])', lambda m: ' ' + m[1].lower(), model)

# ---------------------------------------------------------------- the ground, as the land's last dry run left it

class Ground:
    def __init__(self, land):
        found = [f for f in glob.glob(MAIN + 'unity/out/handover/batch/*/unity/out/%s.ground' % land) if all(os.path.exists(f[:-6] + k) for k in ('water', 'road', 'json'))]
        self.file = max(found, key=os.path.getmtime) if found else None; self.feet, self.kept, self.roads = [], [], []
        tiles = rd(ROOT + 'shared/world/land-tiles.json'); self.own = {(r[0], c) for r in tiles['lands'].get(land, []) for c in range(r[1], r[2] + 1)}
        if self.file:
            j = rd(self.file[:-6] + 'json'); self.fw, self.fh, self.x0, self.z0 = j['fw'], j['fh'], j['x0'], j['z0']; self.g = {}
            for k in ('ground', 'water', 'road'):
                self.g[k] = array.array('f')
                with open(self.file[:-6] + k, 'rb') as f: self.g[k].fromfile(f, self.fw * self.fh)
            self.feet = [dict(x=f['at'][0], y=f['at'][1], corners=f['corners'], r=max(f['w'], f['d']) / 2, w=f['w'], d=f['d'], yaw=f['yaw'], model=(f['model'] or f['cat']).replace('kit:', '')) for f in j['feet']]
            self.kept = [(k['id'], k['at']) for k in j['kept']] + [(k['id'], k['at']) for k in j['places']]
            self.roads = [r['pts'] for r in j['roads']]; self.said = '%s, %s' % (self.file[len(MAIN):], time.strftime('%Y-%m-%d %H:%M', time.localtime(os.path.getmtime(self.file))))
        else: self.said = 'no dry run found: nothing is known of the ground'
    def cell(self, e, n):
        x, z = round(-e - self.x0), round(-n - self.z0)
        return z * self.fw + x if 0 <= x < self.fw and 0 <= z < self.fh else None
    def h(self, e, n): k = self.cell(e, n); return self.g['ground'][k] if k is not None else 0.
    def wet(self, e, n):
        k = self.cell(e, n)
        if k is None: return False
        w = self.g['water'][k]; return w == w and w > self.g['ground'][k] + .05
    def level(self, e, n): k = self.cell(e, n); w = self.g['water'][k] if k is not None else 0.; return w if w == w else 0.
    def clear(self, at):
        """The nearest spot to this one that no house of the land stands on, and no water."""
        near = [f for f in self.feet if math.hypot(f['x'] - at[0], f['y'] - at[1]) < f['r'] * 1.5 + 45]
        for r in range(0, 40, 2):
            for i in range(max(1, r * 2)):
                x, y = way(i * 360 / max(1, r * 2)); q = (at[0] + x * r, at[1] + y * r)
                if not self.wet(*q) and all(poly_off(q, f['corners']) > 1.2 for f in near): return q
        return at
    def road(self, e, n): k = self.cell(e, n); return k is not None and self.g['road'][k] > .3
    def dig(self, d, at):
        """A hole the land has not got yet (DIG in spots_pieces.py), dug into what is known of the ground before anything is laid out: never higher
        than it was. The land's plan digs the same one from `entries.hollows`."""
        E, N = at[0] + d['at'][0], at[1] + d['at'][1]; far = d['rings'][-1][0]; side = d.get('side'); far = max(far, side['rings'][-1][0] if side else 0)
        for i in range(-int(far) - 1, int(far) + 2):
            for j in range(-int(far) - 1, int(far) + 2):
                r = math.hypot(i, j); k = self.cell(E + i, N + j)
                if k is None or r > far: continue
                y = ring(d['rings'], r)
                if side: a = abs((bearing(i, j) - side['bearing'] + 180) % 360 - 180); w = ease_in((side['half'] + side['soft'] - a) / side['soft']); y += (ring(side['rings'], r) - y) * w
                self.g['ground'][k] = min(self.g['ground'][k], y)
                if d.get('water') is not None and self.g['ground'][k] < d['water']: self.g['water'][k] = d['water']
    def mine(self, e, n): return (math.floor(-n / 256), math.floor(-e / 256)) in self.own

def given(own):
    """A spot written by hand: its `at` as the tool keeps them."""
    return {k: tuple(v) if k == 'at' else v for k, v in own.items()}

def ring(R, r):
    """The height at this distance: straight from ring to ring, the last one's beyond."""
    for (a, y), (b, z) in zip(R, R[1:]):
        if r <= b: return y + (z - y) * clamp((r - a) / (b - a), 0, 1)
    return 9e3

FREE, WET, ROAD, BUILT = 0, 1, 2, 3

class Plot:
    """One place's own ground: a grid of a metre about its middle, east and north."""
    def __init__(self, g, at, r):
        self.g, self.at, self.r = g, at, r; n = self.n = int(r) + 26; self.kind = [bytearray(2 * n + 1) for _ in range(2 * n + 1)]; self.near = []
        e0, n0 = at
        if not g.file: return
        for j in range(-n, n + 1):
            row = self.kind[j + n]
            for i in range(-n, n + 1):
                if g.road(e0 + i, n0 + j): row[i + n] = ROAD   # also where it goes over water: nothing is built on a bridge
                elif g.wet(e0 + i, n0 + j): row[i + n] = WET
        for f in g.feet:
            d = math.hypot(f['x'] - e0, f['y'] - n0)
            if d > n + f['r'] + 3: continue
            self.near.append((d, f['model'])); c = [(x - e0, y - n0) for x, y in f['corners']]; r = f['r'] + 4; cx, cy = f['x'] - e0, f['y'] - n0
            for j in range(max(-n, int(cy - r)), min(n, int(cy + r)) + 1):
                for i in range(max(-n, int(cx - r)), min(n, int(cx + r)) + 1):
                    if poly_off((i, j), c) < 2.: self.kind[j + n][i + n] = BUILT
        for k, p in g.kept:
            x, y = p[0] - e0, p[1] - n0
            if math.hypot(x, y) > n + 6: continue
            self.near.append((math.hypot(x, y), k))
            for j in range(max(-n, int(y - 6)), min(n, int(y + 6)) + 1):
                for i in range(max(-n, int(x - 6)), min(n, int(x + 6)) + 1):
                    if math.hypot(i - x, j - y) < 6: self.kind[j + n][i + n] = BUILT
    def isles(self):
        """Sand bars and islets no path comes to are not built on: every dry piece that lies wholly inside and is small."""
        m = 2 * self.n + 1; seen = [bytearray(m) for _ in range(m)]; parts = []
        for j in range(m):
            for i in range(m):
                if seen[j][i] or self.kind[j][i] == WET: continue
                q = [(i, j)]; seen[j][i] = 1; edge = False
                for a, b in q:
                    if a in (0, m - 1) or b in (0, m - 1): edge = True
                    for u, v in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                        if 0 <= u < m and 0 <= v < m and not seen[v][u] and self.kind[v][u] != WET: seen[v][u] = 1; q.append((u, v))
                parts.append((edge, q))
        big = max((len(q) for _, q in parts), default=0)
        for edge, q in parts:
            if len(q) < big * (.12 if edge else .3):
                for a, b in q: self.kind[b][a] = BUILT if self.kind[b][a] == FREE else self.kind[b][a]
    def of(self, x, y):
        i, j = round(x) + self.n, round(y) + self.n
        return self.kind[j][i] if 0 <= i <= 2 * self.n and 0 <= j <= 2 * self.n else BUILT
    def h(self, x, y): return self.g.h(self.at[0] + x, self.at[1] + y) if self.g.file else 0.
    def under(self, o, g=.6):
        """What kinds of ground lie under a thing, and how many of its points stand in water."""
        na, nb = max(2, math.ceil(o['w'] / 2)), max(2, math.ceil(o['d'] / 2)); c = [0, 0, 0, 0]
        for a in range(na + 1):
            for b in range(nb + 1):
                x, y = local(o, (a / na - .5) * (o['w'] + 2 * g), (b / nb - .5) * (o['d'] + 2 * g)); c[self.of(x, y)] += 1
        return c
    def slope(self, r):
        """How the ground lies within r: the steepness of the plane through it, which way is down, and how far it rises and falls."""
        if not self.g.file: return 0., 180., 0., 0.
        p = [(x, y, self.h(x, y)) for x in frange(-r, r, max(1.5, r / 12)) for y in frange(-r, r, max(1.5, r / 12)) if x * x + y * y <= r * r]; dry = [q for q in p if self.of(q[0], q[1]) != WET] or p
        m = sum(q[2] for q in dry) / len(dry); mx = sum(q[0] for q in dry) / len(dry); my = sum(q[1] for q in dry) / len(dry); xx = sum((q[0] - mx) ** 2 for q in dry) or 1; yy = sum((q[1] - my) ** 2 for q in dry) or 1; xy = sum((q[0] - mx) * (q[1] - my) for q in dry)
        xh = sum((q[0] - mx) * (q[2] - m) for q in dry); yh = sum((q[1] - my) * (q[2] - m) for q in dry); det = xx * yy - xy * xy
        gx, gy = ((xh * yy - yh * xy) / det, (yh * xx - xh * xy) / det) if abs(det) > 1e-6 else (0., 0.); hs = sorted(q[2] for q in dry)
        return math.hypot(gx, gy), bearing(-gx, -gy), hs[int(len(hs) * .95)] - hs[int(len(hs) * .05)], hs[len(hs) // 2]

def frange(a, b, s):
    while a <= b + 1e-9: yield a; a += s
def poly_off(p, c):
    s, d = set(), 9e9
    for i in range(4):
        a, b = c[i], c[(i + 1) % 4]; ex, ey = b[0] - a[0], b[1] - a[1]; t = clamp(((p[0] - a[0]) * ex + (p[1] - a[1]) * ey) / (ex * ex + ey * ey or 1), 0, 1); d = min(d, math.hypot(p[0] - a[0] - ex * t, p[1] - a[1] - ey * t)); s.add(ex * (p[1] - a[1]) - ey * (p[0] - a[0]) > 0)
    return -d if len(s) == 1 else d

class Country:
    """The land round a place at 4 m, walked from one spot outwards: how far every bit of it is on foot, and the nearest road."""
    S = 4.
    def __init__(self, g, at, start, far, solid=(), whole=False):
        self.g, self.at, S = g, at, self.S; self.best = {}; self.came = {}; self.road = None
        if not g.file: return
        n = int(far / S); s = (round(start[0] / S), round(start[1] / S)); q = [(0., s)]; self.best[s] = 0.; hs = {}
        def h(c):
            if c not in hs: hs[c] = g.h(at[0] + c[0] * S, at[1] + c[1] * S)
            return hs[c]
        done = set()
        while q:
            d, u = heapq.heappop(q)
            if u in done: continue
            done.add(u); x, y = u[0] * S, u[1] * S
            if self.road is None and d > 0 and g.road(at[0] + x, at[1] + y):
                self.road = u
                if not whole: break
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    v = (u[0] + dx, u[1] + dy)
                    if v == u or v in done or abs(v[0]) > n or abs(v[1]) > n: continue
                    p = (v[0] * S, v[1] * S)
                    if g.wet(at[0] + p[0], at[1] + p[1]) or any(abs(o['x'] - p[0]) + abs(o['y'] - p[1]) < 40 and off(p, o) < 1.2 for o in solid): continue
                    run = S * math.hypot(dx, dy); up = abs(h(v) - h(u)) / run
                    if up > .8: continue
                    c = d + run * (1 + (max(0., up - .1) * 6) ** 1.5)
                    if c < self.best.get(v, 9e9): self.best[v] = c; self.came[v] = u; heapq.heappush(q, (c, v))
    def path(self, u):
        p = []
        while u is not None: p.append((u[0] * self.S, u[1] * self.S)); u = self.came.get(u)
        return p[::-1]
    def reaches(self, p): return min((self.best.get((round(p[0] / self.S) + a, round(p[1] / self.S) + b), 9e9) for a in (-1, 0, 1) for b in (-1, 0, 1)), default=9e9)

def simple(p, tol):
    if len(p) < 3: return p
    a, b = p[0], p[-1]; ex, ey = b[0] - a[0], b[1] - a[1]; n = math.hypot(ex, ey) or 1; k, far = 0, 0.
    for i in range(1, len(p) - 1):
        d = abs(ex * (p[i][1] - a[1]) - ey * (p[i][0] - a[0])) / n
        if d > far: k, far = i, d
    return [a, b] if far < tol else simple(p[:k + 1], tol)[:-1] + simple(p[k:], tol)

# ---------------------------------------------------------------- one place

FOCUS = {'campFire', 'wardWell', 'nineWell', 'skyWell', 'blankStele', 'serpentStele', 'hotSpring', 'stillPool', 'pondLarge', 'alchemyFurnace', 'swordGrave', 'stoneRing', 'frozenBell', 'tideBell', 'lastBanner', 'hollowTree', 'sageTree', 'starTerrace', 'terraceSquare', 'swordCourt', 'secretCairn', 'venomPoolB', 'glassField'}
WANTS_WATER = SHORE | BOATS | {'fishPens', 'sunkenFerry', 'drownedPagoda', 'drownedPagodaLeaning', 'fenLantern', 'reefLight', 'reefLightTall', 'pirateHulk', 'brokenLanding', 'seaStackA', 'seaStackB', 'seaStackC'}
HOUSEY = {'res', 'shop', 'land', 'missing'}
SHAPES = {
 'homestead': ['yard', 'yard', 'row'], 'cultivator residence': ['yard', 'court', 'yard'], 'clan or family': ['court', 'court', 'row'], 'village': ['street', 'bent', 'ring', 'row', 'bent'], 'town': ['street', 'bent'], 'port': ['quay'],
 'merchant outpost or inn': ['yard', 'court', 'street'], 'training ground': ['court', 'row'], 'temple or shrine': ['court', 'yard'], 'minor sect': ['court', 'row'], 'part of a great sect': ['court'], 'bandit or rogue camp': ['camp'], 'spirit spring': ['ring', 'yard'],
 'hidden market': ['market'], 'mine or deposit': ['camp', 'row'], 'ruin': ['ruin'], 'battlefield': ['ruin'], 'immortal tomb': ['lone'], 'hidden cave': ['lone'], 'underground': ['lone'], 'secret realm': ['lone'], 'wandering encounter': ['lone'],
 'natural landmark': ['lone'], 'rare phenomenon': ['lone'], 'beast territory': ['lone', 'ruin'], 'forbidden ground': ['ruin', 'lone'], 'hidden island': ['lone']}
YOUNG = {'childBoy', 'childGirl', 'youthMale', 'youthFemale'}
WATER_WORDS = re.compile(r'\b(water|stream|river|shore|bank|sea|pool|tide|spring|brook|ford|shallows)\b', re.I)
KEYS = [(r'books?\b|ledger|register|diary|chart\b', 'openBook'), (r'cushion|mat\b', 'seatCushion'), (r'chair', 'emptyChair'), (r'sundial|something round', 'sundial'), (r'hook', 'emptyHookPost|lastLampHook'), (r'jar with a slot', 'slotJar'), (r'sign', 'signpostArms'), (r'cups?\b', 'cupShelf'), (r'bucket', 'yokeAndBuckets'), (r'arrows', 'arrowsInAir'), (r'hide\b', 'hideOfReeds'),
        (r'anvil', 'anvil'), (r'spool', 'cordSpool'), (r'score|tally|wall', 'scoreWall'), (r'small flags', 'flagRack'), (r'walking sticks', 'walkingSticks'), (r'broom', 'threeBrooms'), (r'well', 'Well'), (r'bell', 'Bell|gateBell'), (r'board|notice|list|roll', 'noticeBoard'), (r'stove|pot|kettle|soup|kitchen|bowl', 'goodsStove|campFire'), (r'stone|stele|tablet|carv|name', 'Stele|Cairn|cutBlocks|seatStone'), (r'shrine|altar|incense|offering', 'Shrine|shrine'),
        (r'fire|ember|hearth', 'campFire|goodsStove|Forge|kilnChimney'), (r'table|game|dice', 'Table'), (r'bench|seat|sit|chair|rest', 'stoneBench|seatStone|slabRest'), (r'boat|ferry|oar|hull|ship', 'ferryBoat|junk|sunkenFerry|landingStage|pirateHulk'), (r'gate|arch', 'Gate|Arch'),
        (r'bed|herb|plant|field|garden', 'plantingBed|vegBed|herbTrays'), (r'cart', 'Cart'), (r'net|line', 'netRack'), (r'hide|skin', 'hideRack'), (r'jar|barrel|vat|wine', 'goodsJars|Vat'), (r'crate|box|sack|goods|parcel', 'goods'), (r'tomb|door|mouth|cave', 'tombMouth|sealedDoor|cave|Mouth'), (r'grave|bone', 'Grave|Bones'),
        (r'sword', 'swordGrave|swordCourt|spearLine'), (r'pool|spring', 'hotSpring|stillPool|pond|Pool'), (r'furnace|forge', 'Furnace|Forge|smelter'), (r'lamp|lantern|light', 'Lantern|Light'), (r'banner|flag', 'banner|Banner'), (r'fence|wall|palisade', 'fence|palisade|Wall'), (r'pen|beast|stable|horse', 'beastPen|beastYard|hitchRail|waterTrough'), (r'tower|look', 'Tower'), (r'mat|stall|counter', 'stall|goodsMat|teaAwning'), (r'tent', 'campTent'), (r'peg|post|mark|way', 'wayMark'), (r'ore|vein', 'ore')]
WHERE = {'north': 0, 'northeast': 45, 'east': 90, 'southeast': 135, 'south': 180, 'southwest': 225, 'west': 270, 'northwest': 315}
SECT = {'soulValley'}

def within(h, w): return w[0] <= h % 24 < w[1] if w[0] < w[1] else h % 24 >= w[0] or h % 24 < w[1]
def spread(n):
    """n points over a round of radius 1, evenly, as seeds stand in a sunflower."""
    return [(math.sqrt((i + .5) / n) * math.cos(i * 2.39996), math.sqrt((i + .5) / n) * math.sin(i * 2.39996)) for i in range(n)]

class Place:
    def __init__(self, p, g, kit, words, spec, written, places):
        self.p, self.g, self.kit, self.spec, self.places = p, g, kit, spec, places; self.id = p['id']; self.land, self.key = p['id'].split(':'); w = words.get(p['id'], {}); self.name = w.get('name') or p.get('name') or self.key
        self.rng = random.Random(int(hashlib.md5((p['id'] + str(spec.get('seed', ''))).encode()).hexdigest()[:8], 16)); self.at = p['at']; self.notes, self.wrong, self.flags = [], [], []; self.placed = []; self.L = p['reach']; self.unity = []; self.more = (written.get('more') or {}).get(p['id']); self.inby = {}; self.added = []; self.beside_ = None; self.told = w.get('access') or ''
        p.setdefault('access', {'is': 'open'}); p.setdefault('category', 'town'); self.standing = []; self.spot = next((s for s in written['spots'] if s['id'] == p['id']), None); self.festive = [q for q in written.get('events') or [] if q['place'] == p['id']]; self.days = {}; self.tasks = [t for t in written['tasks'] if t['id'].startswith(p['id'] + '.')]; self.used = []; self.lore = written.get('lore') or {}; self.lent = {}
        if p.get('order'):   # one of the small orders (shared/world/order-spots.json): its words are src/steam/lore/orders.ts, its errands `order.…` in src/steam/tasks/list.ts
            who = self.lore.get(p['order']) or {}; self.spot = dict(id=p['id'], people=[dict(id=p['order'].split('.')[1], name=who.get('name', ''), who='', look=p['who']['look'], hours=p['who'].get('hours') or [6, 21])], things=[], changed=[])
            self.tasks = [{**t, 'id': '%s.%s' % (p['id'], t['id'].split('.')[2])} for t in written.get('errands') or [] if t['of'] == p['order']]
            if who.get('land') != self.land: self.wrong.append('%s is no order of this land' % p['order'])
    def flag(self, s):
        if s not in self.flags: self.flags.append(s)

    # ---- what is to stand here
    def gather(self):
        b = dict(self.p.get('buildings') or {})
        for m, n in self.spec.get('add', {}).items(): b[m] = b.get(m, 0) + n
        for m, n in self.spec.get('drop', {}).items(): b[m] = b.get(m, 0) - n
        if self.p.get('sect') and not self.town:   # some of a sect's halls stand in the land already: those are not wanted twice
            here = collections.Counter(f['model'] for f in self.g.feet if not f.get('new') and math.dist((f['x'], f['y']), self.at) < self.p['reach']); got = {m: min(n, here[m]) for m, n in b.items() if here[m]}
            for m, n in got.items(): b[m] -= n
            if got: self.unity.append('stands already, so not laid out again: ' + ', '.join('%d %s' % (n, m) for m, n in got.items()))
        self.items, self.decks, self.marks_n = [], collections.Counter(), 0
        for a in NEEDS.get(self.key, '').split():   # what stands on another piece is not wanted twice
            for m, _ in ON.get(re.split('[*:]', a)[0], []): b.pop(m, None)
        for m, n in b.items():
            if m in WALKS: self.decks[m] += n; continue
            for i in range(n): o = self.kit.item(m); o['key'] = '%s#%d' % (m, i + 1); o['n'] = i; self.items.append(o)
        for a in NEEDS.get(self.key, '').split():
            m, how = (a.split(':') + [None])[:2]; m, n = (m.split('*') + [1])[:2]
            for i in range(int(n)):
                if m in MANY: w, d, h, _ = MANY[m]; o = dict(model=m, w=w, d=d, h=h, doors=[], front=how == 'mouth', kit='many', what=self.kit.item(MANY[m][3][0][0])['what'])
                else: o = self.kit.item(m)
                if m in TRUNK: o['w'], o['d'] = TRUNK[m]
                if how == 'house' and not o['doors']: o['doors'] = [(0., 2.)]; o['front'] = True
                if how in ('focus', 'water', 'islet'): o['doors'] = [] if m != 'streetGate' else o['doors']
                o.update(key='%s#%d' % (m, sum(q['model'] == m for q in self.items) + 1), n=i, how=how); self.items.append(o)
        self.boardsof = next((o for o in self.items if o['model'] == BOARDS.get(self.key)), None)
        self.inside = self.indoors(); self.bare, self.shapes, self.below = [], [], []
        for c in (self.spot.get('changed') or []) if self.spot else []:
            if c['id'] in TOLD: continue
            m = CHANGED.get(c['id']); spot = None
            if isinstance(m, tuple): m, spot = m[0], m[1:]
            if c['id'] in WITHIN and self.inside:
                k = WITHIN[c['id']]; self.below.append({'id': c['id'], **({'model': m} if m else {'kind': SHOWN.get(c['id'], 'small')}), 'inside': self.key, **({'by': k} if k else {})})
                if c['id'] not in self.kit.caverns.get(self.key, ()): self.unity.append('%s has no spot of its name in its cavern: %s' % (c['id'], 'put it at ' + k if k else 'give it one'))
                continue
            if c['id'] in SHOWN or c['id'] in HUNG or not m: self.shapes.append(c['id']); continue
            if m not in self.kit.v and m not in self.kit.coming: self.bare.append(c['id']); continue
            o = self.kit.item(m); o.update(key='changed ' + c['id'], n=0, change=c['id'], kit='changed', doors=[], front=False, takes=spot); self.items.append(o)
        self.upon = [o for o in self.items if o.get('takes')]; self.items = [o for o in self.items if not o.get('takes')]
        for o in self.items:
            m = o['model']; how = o.get('how'); o['big'] = o['kit'] in HOUSEY or how is not None
            o['cls'] = ('mouth' if m in MOUTHS or how == 'mouth' else 'water' if how in ('water', 'islet') or m in WANTS_WATER else 'gate' if m in GATES else 'wall' if m in FENCES else 'bed' if m in BEDS else 'tent' if m in TENTS else 'stall' if m in STALLS else 'seat' if m in SEATS else 'mark' if m == 'wayMark'
                        else 'focus' if m in FOCUS or how == 'focus' else 'stair' if m.startswith('placeStair') else 'house' if o['front'] and (o['doors'] or o['big']) else 'big' if o['big'] else 'prop')
        rank = lambda o: next((i for i, k in enumerate(MAINS) if o['model'].endswith(k)), 40 if o['w'] * o['d'] > 60 else 60)
        self.items.sort(key=lambda o: (o['cls'] != 'house', rank(o), -o['w'] * o['d'], o['key']))
        self.by = collections.defaultdict(list)
        for o in self.items: self.by[o['cls']].append(o)
        self.size = max(7., math.sqrt(sum((o['w'] + (5 if o['big'] else 2)) * (o['d'] + (6 if o['big'] else 2)) for o in self.items if o['cls'] != 'mark') / math.pi) * 1.15)

    def indoors(self):
        """Who and what of this place is behind its door: not in metres of the land, but in the inside of its own."""
        ids = [t['id'] for t in (self.spot['things'] if self.spot else [])] + [q['id'] for q in (self.spot['people'] if self.spot else [])] + [m['id'] for t in self.tasks for q in t.get('parts', []) for m in q.get('marks') or []]
        deep = self.kit.caverns.get(self.key)   # the drawn inside has a spot by its name for whoever and whatever belongs there
        within = set(ids) - set(OUT[self.key].split()) if self.key in OUT else set(ids) & set(IN.get(self.key, '').split())
        if deep is None and within: self.unity.append('no cavern_%s is drawn: nobody can be inside' % self.key)
        lost = within - (deep or set())
        if deep is not None and lost: self.wrong.append('inside, and the cavern has no spot for: ' + ', '.join(sorted(lost)))
        return within

    # ---- where, and from which side one comes
    def middle(self):
        reach = self.p['reach']; far = min(60, reach * .4) if reach >= 70 else max(5., min(25., reach / 3)); self.wetland = False; plot = self.plot
        if 'at' in self.spec: c = tuple(self.spec['at'])
        else:
            best, c = 9e9, (0., 0.); R = min(self.size, 34)
            for q in range(0, 5):
                for a in range(1 if q == 0 else 6 + 2 * q):
                    r = far * q / 4; x, y = r * way(a * 360 / (6 + 2 * q))[0], r * way(a * 360 / (6 + 2 * q))[1]; k = [0, 0, 0, 0]
                    for i, j in spread(90): k[plot.of(x + i * R, y + j * R)] += 1
                    here = Plot.slope(_moved(plot, x, y), R); wet = k[WET] / 90
                    s = 45 * here[0] + here[2] * .7 + (abs(wet - .35) * 14 if self.by['water'] or self.decks else wet * 40) + 60 * k[BUILT] / 90 + 45 * k[ROAD] / 90 + r / 9 + max(0., r + R - reach) / 4
                    if s < best: best, c = s, (x, y)
        self.c = c; R = min(self.size, 40); self.lie = Plot.slope(_moved(plot, *c), R); k = [0, 0, 0, 0]
        for i, j in spread(120): k[plot.of(c[0] + i * R, c[1] + j * R)] += 1
        self.wet = k[WET] / 120; self.over = self.wet > .5 and self.key not in BANKS; self.down = self.lie[1]; self.deep = max(0., self.g.level(self.at[0] + c[0], self.at[1] + c[1]) - self.lie[3]) if self.over and self.g.file else 0.
        self.shore = None
        if self.wet > 0 or self.by['water'] or self.decks:
            near = [(math.hypot(x, y), x, y) for x in range(-60, 61, 2) for y in range(-60, 61, 2) if plot.of(c[0] + x, c[1] + y) == WET]
            if near:
                near.sort(); n = near[:max(6, len(near) // 8)]; self.shore = bearing(sum(q[1] for q in n), sum(q[2] for q in n)); self.waterside = near[0][0]
        # the way in
        start = c
        if plot.of(*c) != FREE:
            dry = [(math.hypot(x, y), x, y) for x in range(-60, 61, 2) for y in range(-60, 61, 2) if plot.of(c[0] + x, c[1] + y) in (FREE, ROAD)]
            if dry: q = min(dry); start = (c[0] + q[1], c[1] + q[2])
        self.start = start; self.country = Country(self.g, self.at, start, 460); self.lane = self.country.path(self.country.road) if self.country.road else None
        if self.lane and len(self.lane) > 1:
            q = next((q for q in self.lane if math.hypot(q[0] - c[0], q[1] - c[1]) > self.size + 6), self.lane[-1]); b = bearing(q[0] - c[0], q[1] - c[1])
        elif self.country.best and len(self.country.best) > 60:
            pts = [(u[0] * 4 - c[0], u[1] * 4 - c[1]) for u in self.country.best]; far = [q for q in pts if self.size + 4 < math.hypot(*q) < self.size + 30] or pts; score = lambda q: sum(1 for z in far if q[0] * z[0] + q[1] * z[1] > .8 * math.hypot(*q) * math.hypot(*z)); q = max(far[::max(1, len(far) // 60)], key=score); b = bearing(*q)
        else: b = self.down
        self.turn = self.spec.get('turn', b); self.snap = self.turn

    # ---- fitting one thing in
    def doorway(self, o, deep=3.5):
        x, w = max(o['doors'], key=lambda q: q[1]); x0, y0 = local(o, x, o['d'] / 2 + deep / 2 + .05); return dict(x=x0, y=y0, f=o['f'], w=max(1.6, w) + .8, d=deep)
    def unfold(self):
        """What is made of many pieces is laid as one, and is its pieces from here on."""
        out = []
        for o in self.placed:
            if o['kit'] != 'many': out.append(o); continue
            for i, (m, a, b, turn, up) in enumerate(MANY[o['model']][3]):
                q = self.kit.item(m); x, y = local(o, a, b)
                if m in TRUNK: q['w'], q['d'] = TRUNK[m]
                q.update(x=x, y=y, f=(o['f'] + turn) % 360, key='%s %s#%d' % (o['key'], m, i + 1), n=i, cls='part', big=False, doors=[], part=o['key'], how=o.get('how'), zone=None, up=up); q['r'] = rect(q); q['over'] = up > 2.5; out.append(q)
        self.placed = out
        for o in list(self.placed):
            for m, point in ON.get(o['model'], []):
                if point not in o.get('points', {}): continue
                a, b, z, face = o['points'][point]; q = self.kit.item(m); x, y = local(o, a, b); q.update(x=x, y=y, f=(o['f'] - face) % 360, key='%s on %s' % (m, o['key']), n=0, cls='part', big=False, doors=[], part=o['key'], how=None, zone=None, up=round(z, 2), over=True); q['r'] = rect(q); self.placed.append(q)
        for m, on, a, b, z, turn in SET.get(self.key, []):   # what stands up on something, where no piece has named the spot
            o = next((o for o in self.placed if o['model'] == on), None)
            if o: q = self.kit.item(m); x, y = local(o, a, b); q.update(x=x, y=y, f=(o['f'] + turn) % 360, key='%s on %s' % (m, o['key']), n=0, cls='part', big=False, doors=[], part=o['key'], how=None, zone=None, up=round(z + (o.get('up') or 0.), 2), over=True); q['r'] = rect(q); self.placed.append(q)
        if self.key in HANGS:
            m, up, aside = HANGS[self.key]; w = self.hung(aside, up)
            if w: q = self.kit.item(m); q.update(x=w[0][0], y=w[0][1], f=w[1], key=m + '#1', n=0, cls='part', big=False, doors=[], part='wall', how=None, zone=None, up=up, over=True); q['r'] = rect(q); self.placed.append(q)
        for o in self.upon:
            t = o['takes']; at = next((q for q in self.placed if q['key'] == 'changed ' + t[0] or q['model'] == t[0] or q.get('part', '').startswith(t[0] + '#')), None)
            if not at: self.bare.append(o['change']); self.unity.append('%s takes the place of %s, which is not here' % (o['change'], t[0])); continue
            a, b, z, face = at['points'].get(t[1], (0, 0, 0, 0)) if len(t) > 1 else (0, 0, 0, 0); x, y = local(at, a, b); o.update(x=x, y=y, f=(at['f'] - face) % 360, cls='part', part=at['key'], zone=None, up=round(z, 2), over=True, big=False); o['r'] = rect(o); self.placed.append(o)
    def told_at(self, key):
        """Where the words say more than the name: the table AT of spots_pieces.py. None if it says nothing of this, or it cannot be so."""
        w = AT.get(self.key, {}).get(key)
        if not w: return None
        w = w.split(); k = w[0]; num = lambda i, d: float(w[i]) if len(w) > i else d; free = lambda x, y, far=6., room=.9: self.freemark(x, y, far, room)
        E, N = self.at; deep = lambda q: max(0., self.g.level(E + q[0], N + q[1]) - self.plot.h(*q)) if self.g.file and self.g.wet(E + q[0], N + q[1]) else 0.
        def spot(i):
            q = self.things_.get(i) or self.marks_.get(i) or self.stand.get(i)
            if q is None or not (q.get('at') or q.get('walk')): v = self.told_at(i) if i != key and i in AT.get(self.key, {}) else None; return v and v.get('at')
            return q.get('at') or q['walk'][0]
        if k == 'on':
            m, n = (w[1].split('#') + ['1'])[:2]; L = [o for o in self.placed if o['model'] == m and not o.get('change')]
            if len(L) < int(n): return None
            o = L[int(n) - 1]; q = (0., 0., o['h'], 0.) if w[2] == '^' else (*map(float, w[2][1:].split(',')), 180.) if w[2][0] == '~' else o['points'].get(w[2][1:])
            if not q: self.unity.append('%s has no point %s' % (m, w[2])); return None
            x, y = local(o, q[0], q[1]); up = q[2] + (o.get('up') or 0.) + deep((o['x'], o['y'])) if o['kit'] != 'many' else 0.; v = dict(at=(x, y), on=m, facing=round(o['f'] - q[3]) % 360, reach=num(3, 2.4))
            if q[2] < .4 and not deep((x, y)): a = free(x, y, 2.5, .4); return dict(v, at=a) if a else None
            return dict(v, up=r2(max(up, .05)))
        if k in ('door', 'behind'):   # a step before its door, or out of sight behind it
            m, n = (w[1].split('#') + ['1'])[:2]; L = [o for o in self.placed if o['model'] == m and not o.get('change')]
            if len(L) < int(n): return None
            o = L[int(n) - 1]; a = free(*(local(o, max(o['doors'], key=lambda q: q[1])[0] if o['doors'] else 0, o['d'] / 2 + 1.2) if k == 'door' else local(o, 0, -o['d'] / 2 - 1.2)), 3.5, .5); return a and dict(at=a, reach=1.8, facing=round(o['f'] + (180 if k == 'door' else 0)) % 360)
        if k == 'by':
            q = spot(w[1])
            if not q: return None
            e, u = way(self.turn + num(3, 0)); a = free(q[0] + e * num(2, 2), q[1] + u * num(2, 2), 8., .8); return a and dict(at=a, reach=1.6)
        if k == 'line':
            if w[1] not in self.rows:
                q = spot(w[1]) or free(*self.c, 20) or free(*self.c, 45, .6) or self.start; n, gap = int(w[4]), num(3, 8); best = None; near = sorted((x for x in map(self.spotof, self.came) if self.plot.of(*x) == FREE), key=lambda x: math.dist(x, q)); start = [q] + ([] if spot(w[1]) else near[::max(1, len(near) // 60)])
                for q, i in ((q, i) for q in start for i in range(0, 72, 1 if len(start) == 1 else 3)):
                    if best and q is not start[0] and i == 0: break   # the first start that has one
                    e, u = way(i * 5); L = [(q[0] + e * gap * j, q[1] + u * gap * j) for j in range(n + 1)]
                    if not all(self.plot.of(a[0], a[1]) in (FREE, ROAD) and all(off(a, o) > 1. for o in self.placed if not o.get('over')) for a in L[1:]) or not self.clear_far(L[0], L[-1]): continue
                    hs = [self.level(*a) for a in L]; cost = max(hs) - min(hs) + max(0, math.hypot(*L[-1]) - self.p['reach'] + 2) * 9
                    if len(w) > 5: cost -= min(12, max(self.level(a[0] + s * u * 9, a[1] - s * e * 9) - self.level(*a) for s in (0,) for a in L) + max(self.level(*L[1]) - self.level(L[1][0] + s * u * 9, L[1][1] - s * e * 9) for s in (-1, 1)))
                    if best is None or cost < best[0]: best = (cost, L)
                self.rows[w[1]] = best and best[1]
                if not best: self.unity.append('no straight way of %d m from %s' % (n * gap, w[1]))
            self.widen(); L = self.rows[w[1]]; return L and dict(at=(round(L[int(w[2])][0], 2), round(L[int(w[2])][1], 2)), reach=1.8)
        if k == 'bank': q = self.bankspot(w[1]); return q and dict(at=q, reach=2.5)
        if k in ('mid', 'ride') and self.lines:
            a, b = self.lines[0]; t = num(1, .5) if k == 'mid' else 0. if w[1] == 'a' else 1.; q = (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
            if k == 'ride': q = free(*q, 6, .6); return q and dict(at=q, reach=3)
            self.onwater.add(q); return dict(at=q, reach=4, by='boat')
        if k == 'mid' and self.across: q = (self.c[0] + self.across[0] * num(1, .5), self.c[1] + self.across[1] * num(1, .5)); self.onwater.add(q); return dict(at=q, reach=4, by='boat')
        if k == 'strand':   # the nearest dry ground to a place on the water, where people wait for whoever comes back
            for d in range(10, 600, 6):
                for i in range(max(8, d // 6)):
                    e, u = way(i * 360 / max(8, d // 6)); q = (e * d, u * d); a = (E + q[0], N + q[1])
                    if self.g.mine(*a) and not self.g.wet(*a) and all(not self.g.wet(a[0] + x, a[1] + y) for x, y in ((3, 0), (-3, 0), (0, 3), (0, -3))) and all(math.dist(q, t) > 3 for t in self.marktaken) and all(poly_off(a, f['corners']) > 1.5 for f in self.g.feet if math.hypot(f['x'] - a[0], f['y'] - a[1]) < f['r'] + 6): self.onwater.add(q); return dict(at=q, reach=2.2)
            return None
        if k == 'wade':
            L = sorted((abs(math.dist(q, self.c) - 12), q) for q in (self.spotof(c) for c in self.came) if self.plot.of(*q) == WET and all(math.dist(q, t) > 2.6 for t in self.marktaken))
            if not L: self.unity.append('no water that can be waded for ' + key); return None
            near = [self.marks_[m]['at'] for m in AT[self.key] if AT[self.key][m].startswith('wade') and self.marks_.get(m, {}).get('at')]; q = min(L[:600], key=lambda t: math.dist(t[1], near[0]) if near else t[0])[1]; return dict(at=q, reach=1.8, facing=self.view(q))
        if k == 'lane':
            L = [q for q in (self.lane or []) if math.dist(q, self.c) > self.size * .6]; far = 0.
            for a, b in zip(L, L[1:]):
                far += math.dist(a, b)
                if far >= num(1, 5): q = free(*b, 4, .8) or b; self.roadside.add(q); return dict(at=q, reach=2.4)
            q = self.farspot(*self.spotat(0, self.foot + num(1, 5)), 3.); return q and dict(at=q, reach=2.4)
        if k == 'sit':
            i = int(num(2, 1)); T = self.of('teaTable|teaAwning|Tea|tea|Bench') or self.placed; o = T[0]; x, y = way(o['f'] + i * 40 - 100); q = self.free(o['x'] + x * (o['d'] / 2 + 2.6), o['y'] + y * (o['d'] / 2 + 2.6), 9, 1.5); self.sitters.append((w[1], q)) if q else None; return q and dict(at=q, reach=1.8)
        return None
    def way_down(self):
        """Dry, level ground for a stair or cellar doors, looking the way one comes out. A mouth that stands there is its own way in, and needs none."""
        if any((c.get('takes') or ['x']) and c['model'] == 'towerStumpOpen' for c in self.placed if c.get('change')): return None   # that is the way in, once it has been dug out
        if any(o['model'] in MOUTHS | {'mineMouth', 'tunnelMouth', 'caveMouth'} for o in self.placed) and self.key not in LANDING: return None
        E, N = self.at; G = self.g; feet = [f for f in G.feet]
        def good(a, r=2.3):
            if not G.mine(*a): return False
            pts = [(a[0] + way(i * 45)[0] * r, a[1] + way(i * 45)[1] * r) for i in range(8)] + [a]; y = G.h(*a)
            if any(G.wet(*q) or G.road(*q) or abs(G.h(*q) - y) > .55 for q in pts): return False
            if any(math.hypot(f['x'] - a[0], f['y'] - a[1]) < f['r'] + 6 and poly_off(a, f['corners']) < r + .4 for f in feet): return False
            q = (a[0] - E, a[1] - N); return not any(off(q, o) < r + .3 for o in self.placed if o['cls'] != 'mark' and not o.get('over')) and all(math.dist(q, d[:2]) > 2.2 for d in self.dots) and all(math.dist(q, t) > 2.2 for t in self.marktaken)
        for o in sorted((o for o in self.placed if o['cls'] in ('house', 'focus', 'mouth') and not o.get('over')), key=lambda o: -o['w'] * o['d']) if self.key not in LANDING else []:
            for t in (90, 270, 180):   # beside it or behind it, never before its door
                b = (o['f'] + t) % 360; e, u = way(b); half = (o['d'] if t == 180 else o['w']) / 2
                for k in (2.9, 3.6, 4.6):
                    a = (E + o['x'] + e * (half + k), N + o['y'] + u * (half + k))
                    if good(a): return dict(at=(a[0] - E, a[1] - N), facing=b)
        to = LANDING.get(self.key); to = self.marks_.get(to) if isinstance(to, str) else None; c = to and to.get('at') and (E + to['at'][0], N + to['at'][1]) or (E + self.c[0], N + self.c[1])
        for d in range(0, 700, 4):
            for i in range(max(1, min(72, d // 2))):
                e, u = way(i * 360 / max(1, min(72, d // 2))); a = (c[0] + e * d, c[1] + u * d)
                if good(a) and (self.key in LANDING or self.gets(a[0] - E, a[1] - N, 1.5) or d > 60): return dict(at=(a[0] - E, a[1] - N), facing=bearing(E + self.c[0] - a[0], N + self.c[1] - a[1]) if self.key in LANDING else self.turn)
        self.wrong.append('no way down to its inside'); return None
    def clear_far(self, a, b):
        """Nothing in the way and no step too steep, also beyond the houses' own ground."""
        n = max(2, int(math.dist(a, b) / .5)); P = [(a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n) for t in range(n + 1)]
        return all(self.plot.of(*q) in (FREE, ROAD) for q in P[2:]) and all(abs(self.level(*q) - self.level(*z)) < .55 for q, z in zip(P, P[1:])) and all(off(q, o) > .5 for q in P[3:] for o in self.placed if o['cls'] != 'mark' and not o.get('over'))
    def pointed(self, key):
        """A piece may say itself where somebody stands for this: its maker has named the spot."""
        if self.nodes: w = ALOFT[self.key]['at'].get(key); return self.ref(w) if w else None
        for o in self.placed:
            q = (o.get('points') or {}).get(key) or (o.get('points') or {}).get(key + '0')
            if q and not o.get('change') and key not in ('stand', 'door', 'seat', 'light', 'gate', 'rope', 'tree', 'front', 'back', 'side'):
                x, y = local(o, q[0], q[1]); up = round(max(0., q[2]) + (o.get('up') or 0.), 2); s = self.freemark(x, y, 1.5, .4) if up < .4 else (x, y)
                if s: return dict(at=s, on=o['model'], facing=round(o['f'] - q[3]) % 360, **({'up': up} if up >= .4 else {}))
        return None
    def fits(self, o, gap=GAP, L=None, water=None):
        L = L or self.L; c = rect(o)
        if any(math.hypot(*q) > L - .5 for q in c): return False
        if o['big'] or o['cls'] in ('stall', 'tent', 'gate', 'wall', 'bed', 'focus') or water is not None:
            k = self.plot.under(o, .3); n = sum(k)
            if k[BUILT] or k[ROAD]: return False
            if water: 
                if k[WET] < water * n: return False
            elif k[WET] and not (self.over or o['model'] in AFLOAT | STILTS): return False
        elif self.plot.of(o['x'], o['y']) in (ROAD, BUILT) or self.plot.of(o['x'], o['y']) == WET and not self.over: return False
        s = size(o); mine = rect(self.doorway(o, 3.)) if o['doors'] else None
        for q in self.placed + self.keepfree:
            d = math.hypot(q['x'] - o['x'], q['y'] - o['y'])
            g = gap if 'model' in q else 0.
            if o['cls'] == 'wall' and (q.get('cls') in ('wall', 'gate')): g = -.35
            if o['cls'] == 'bed' and q.get('cls') == 'bed': g = .9
            if self.raft and o['model'] in BOATS and q.get('model') in BOATS: g = .35
            if d > s + size(q) + 6: continue
            r = q['r']
            if d < s + size(q) + g and apart(c, r) < g: return False
            if q.get('zone') and apart(c, q['zone']) < .05: return False
            if mine and 'model' in q and apart(mine, r) < .05: return False
        return True
    def put(self, o):
        o['r'] = rect(o); o['zone'] = rect(self.doorway(o)) if o['doors'] else None; self.placed.append(o); return True
    def settle(self, o, x, y, f, far=None, **k):
        """Stands it at the wanted spot, or as near as it can be. Until it fits the reach is stretched, and that is said."""
        if self.key in BANKS and o['n'] % 2 and o['cls'] in ('house', 'prop', 'seat', 'stall', 'tent') and self.across: x, y = x + self.across[0], y + self.across[1]
        own = self.spec.get('items', {}).get(o['key'])
        if own:
            o['x'], o['y'], o['f'] = own[0], own[1], own[2] % 360; o['own'] = True
            if o['model'] in self.spec.get('one', []): o['part'] = 'one'   # pieces of one thing touch
            return self.put(o)
        hilly = self.lie[0] > .12 and o['big']; a0 = self.rng.random() * 360
        for L in (self.p['reach'], max(self.p['reach'] * 1.35, self.size * 1.3), max(self.p['reach'] * 1.8, self.size * 1.9 + 8), max(self.p['reach'], self.size) * 2.6 + 14):
            best = None; r = 0.; lim = far or L * 1.3
            while r <= lim:
                if best and r > best[0]: break
                n = 1 if r == 0 else max(6, int(r * 1.6)); n = min(n, 26)
                for i in range(n):
                    e, u = way(a0 + i * 360 / n); o['x'], o['y'], o['f'] = x + e * r, y + u * r, f % 360
                    if not self.fits(o, L=L, **k): continue
                    cost = r
                    if hilly: hs = [self.plot.h(*q) for q in o_corners(o)]; cost += 3 * max(0., max(hs) - min(hs) - .8)
                    if not best or cost < best[0]: best = (cost, o['x'], o['y'])
                    if not hilly: break
                if best and not hilly: break
                r += .8 if r < 8 else 1.6
            if best: o['x'], o['y'] = best[1:]; self.L = max(self.L, L); return self.put(o)
        o['x'] = o['y'] = o['f'] = 0; self.lost.append(o); return False
    def spotat(self, right, out, b=None):
        fx, fy = way(self.turn if b is None else b); return self.c[0] - fy * right + fx * out, self.c[1] + fx * right + fy * out

    # ---- the shapes. `out` is towards the way in, `right` is to the right of whoever stands there looking in
    def arrange(self):
        self.placed, self.lost, self.keepfree = [], [], []; self.nodes = {}; self.L = self.p['reach']; t = self.turn; rng = self.rng; H = list(self.by['house']); B = list(self.by['big']); kinds = SHAPES.get(self.p['category'], ['yard'])
        shape = self.spec.get('shape') or kinds[rng.randrange(len(kinds))]; n = len(H)
        if 'shape' not in self.spec:
            if n <= 1 and shape in ('street', 'bent', 'row', 'court', 'ring'): shape = 'yard'
            if n == 2 and shape in ('street', 'bent', 'ring'): shape = 'yard'
            if shape in ('lone', 'ruin') and n >= 2 and self.p['category'] == 'beast territory': shape = 'court'
            if shape == 'lone' and n >= 3: shape = 'ring' if n < 6 else 'bent'
            if shape == 'yard' and n > 4: shape = 'court'
            if shape == 'quay' and self.shore is None: shape = 'street'
            if self.lie[0] > .16 and n >= 3: shape = 'row'
            if shape == 'camp' and not self.by['tent'] and n > 3: shape = 'ring'
        self.fixed = []; self.across = None
        if self.key in BANKS:   # the nearest dry ground beyond the water: every other house goes there
            best = None
            for i in range(24):
                e, u = way(i * 15); wet = 0
                for d in range(4, 110, 2):
                    k = self.plot.of(self.c[0] + e * d, self.c[1] + u * d)
                    if k == WET: wet += 2
                    elif wet > 12 and k == FREE: best = min(best, (d, e, u)) if best else (d, e, u); break
            if best: d = best[0] + 16; self.across = (best[1] * d, best[2] * d)
        if self.key in ALOFT: return self.aloft(ALOFT[self.key])
        if self.raft: shape = 'raft'
        self.shape = shape; P = self.spotat; self.yard = (0., 0.); lane = True
        corridor = lambda a, b, w=3., turn=t: dict(zip(('x', 'y', 'f', 'w', 'd'), (*P((0), (a + b) / 2, turn), turn, w, b - a)))
        def hold(o): o['r'] = rect(o); self.keepfree.append(o)
        big = max([o['d'] for o in H] + [0]); wide = max([o['w'] for o in H] + [0])
        if shape in ('yard', 'court'):
            hw = max(6.5, (H[0]['w'] / 2 + 2 if H else 0), 4 + n * .7); deep = max(9., sum(o['w'] + 2.2 for o in H[1:]) / 2 * .55 + 5); hold(corridor(-deep * .4, self.size * 1.4 + 8)); hold(dict(x=P(0, 0)[0], y=P(0, 0)[1], f=t, w=hw * 1.1, d=deep * .9))
            if H: self.settle(H[0], *P(0, -deep / 2 - H[0]['d'] / 2 - 1), t)
            side = [-1, 1] if rng.random() < .5 else [1, -1]; edge = {-1: deep / 2 + 1, 1: deep / 2 + 1}; back = deep / 2 + 1
            for i, o in enumerate(H[1:]):
                s = side[i % 2]
                if i < 6: a = s * (hw + o['d'] / 2 + 1); out = -edge[s] + o['w'] / 2 + 1 + (2.5 if shape == 'court' else rng.uniform(1, 4)); edge[s] -= o['w'] + 2.6; self.settle(o, *P(a, out), t + 90 * s + (0 if shape == 'court' else rng.uniform(-14, 14)))
                else: self.settle(o, *P(s * (4 + o['w'] / 2 + (i - 6) // 2 * (o['w'] + 3)), -back - H[0]['d'] - 6 - o['d'] / 2), t)
            self.open = (0., 0., min(hw, deep / 2)); front = deep / 2 + 4
        elif shape in ('street', 'bent', 'quay'):
            if shape == 'quay': axis = self.shore; lane = False
            else: axis = t
            half = 3.6; at = [0., 0.]; rows = [[], []]; order = H[1:]; rng.shuffle(order)
            for o in order: s = 0 if at[0] <= at[1] else 1; rows[s].append((o, at[s] + o['w'] / 2)); at[s] += o['w'] + rng.uniform(2., 4.5)
            if shape == 'quay':
                run = sum(o['w'] + 3 for o in H); x = -run / 2; set_ = getattr(self, 'waterside', 14) - 10
                for o in H: self.settle(o, *P(x + o['w'] / 2, set_ - o['d'] / 2 - rng.uniform(0, 1), axis), axis); x += o['w'] + 3
                hold(corridor(set_, set_ + 7, run + 4, axis)); self.open = (*[a - b for a, b in zip(P(0, set_ + 3, axis), self.c)], 5.); front = 0
            else:
                # one street, or two that cross where one would be longer than the place
                cross = max(at) > 2 * (self.p['reach'] - 14) and len(order) > 7 or len(order) > 13; arms = [[], []]
                if cross:
                    rows = [[], []]; run = [0., 0.]; ways = [[0., 0.], [0., 0.]]
                    for o in order: k = 0 if run[0] <= run[1] else 1; arms[k].append(o); run[k] += o['w'] + 3.4
                else: arms[0] = order
                front = 0; done = []
                for k, some in enumerate(arms):
                    if not some: continue
                    at = [0., 0.]; rows = [[], []]
                    for o in some: s = 0 if at[0] <= at[1] else 1; rows[s].append((o, at[s] + o['w'] / 2)); at[s] += o['w'] + rng.uniform(2., 4.5)
                    L = max(at); hole = big + half + 3 if k else 0.; T = t + 90 * k; turn_ = math.radians(0 if shape == 'street' else rng.choice((-1, 1)) * rng.uniform(35, 60)) / max(L, 24)
                    def line(s):
                        u = s - L / 2
                        if k: u += math.copysign(hole, u)
                        return P(turn_ * u * u / 2, u, T), T - math.degrees(turn_ * u)
                    for i in range(int(L // 4) + 1): (x, y), b = line(min(L, i * 4.)); hold(dict(x=x, y=y, f=b, w=half * 2 - 1.2, d=5))
                    if not k: hold(corridor(L / 2, L / 2 + 10, 3.4, t)); front = L / 2 + 5; end = line(0); self.open = (*[a - b for a, b in zip(line(4)[0], self.c)], half)
                    done.append((rows, line, L))
                    for s in (0, 1):
                        for o, u in rows[s]:
                            (x, y), b = line(u); sg = 1 if s else -1; fx, fy = way(b); a = sg * (half + o['d'] / 2); self.settle(o, x - fy * a, y + fx * a, b + 90 * sg)
                if cross: self.open = (0., 0., half)
                if H: (x, y), b = end; fx, fy = way(b); self.settle(H[0], x - fx * (H[0]['d'] / 2 + 5), y - fy * (H[0]['d'] / 2 + 5), b)
        elif shape == 'ring':
            r = max(8., sum(o['w'] + 4 for o in H) / 5.6 , 0) ; hold(dict(x=self.c[0], y=self.c[1], f=t, w=r * 1.2, d=r * 1.2)); hold(corridor(0, r * 2 + big + 8, 4)); total = sum(o['w'] + 3 for o in H) or 1; a = 22.; order = H[1:]; rng.shuffle(order); k = len(order) // 2; order = order[:k] + H[:1] + order[k:]
            for o in order: s = (o['w'] + 3) / total * 316; b = t + a + s / 2; a += s; x, y = way(b); q = r + o['d'] / 2 + rng.uniform(0, 1.5); self.settle(o, self.c[0] + x * q, self.c[1] + y * q, b + 180)
            self.open = (0., 0., r * .8); front = r + 3
        elif shape == 'row':
            face = self.down if self.lie[0] > .06 else t; strict = self.p['category'] in ('minor sect', 'training ground', 'temple or shrine', 'part of a great sect'); per = max(2, math.ceil(math.sqrt(n * 1.4))) if n else 1; rest = H[1:]; strict or rng.shuffle(rest); rows, k = [H[:1] + rest[:per // 2]], per // 2
            while k < len(rest): m = per if strict else max(2, per + rng.choice((-1, 0, 1))); rows.append(rest[k:k + m]); k += m
            for q in rows: strict and len(q) > 2 and q.insert(len(q) // 2, q.pop(0))
            out = (len(rows) - 1) * (big + 7) / 2; bow = 0 if strict else rng.uniform(.004, .012) * rng.choice((-1, 1))
            for i, r in enumerate(rows):
                space = [2.6 if strict else rng.uniform(2, 6.5) for _ in r]; x = -sum(o['w'] for o in r) / 2 - sum(space) / 2 + (0 if strict else rng.uniform(-5, 5)); y = out - i * (big + 7)
                for o, gap in zip(r, space): u = x + o['w'] / 2; self.settle(o, *P(u, y - bow * u * u + (0 if strict else rng.uniform(-1.6, 1.6)), face), face + (0 if strict else math.degrees(2 * bow * u) + rng.uniform(-7, 7))); x += o['w'] + gap
                q = P(0, y + big / 2 + 3.4, face); hold(dict(x=q[0], y=q[1], f=face, w=max(8., -2 * x + 4) if x < 0 else 2 * x + 4, d=2.6))
            q = P(0, (out if len(rows) < 3 else out - big - 7) + big / 2 + 3.2, face); self.open = (q[0] - self.c[0], q[1] - self.c[1], 3.4); front = self.size + 2
        elif shape == 'raft':
            S = [o for o in self.by['water'] if o['model'] in BOATS]; per = math.ceil(len(S) / 2); L = max(sum(o['d'] + .5 for o in q) for q in (S[0::2], S[1::2])); self.fixed = [[P(0, -L / 2 - 1), P(0, L / 2 + 3)]]; hold(corridor(-L / 2 - 1, L / 2 + 4, 4.2)); self.by['water'] = [o for o in self.by['water'] if o not in S]
            for s in (0, 1):
                u = -L / 2; sg = 1 if s else -1
                for o in S[s::2]: self.settle(o, *P(sg * (2.3 + o['w'] / 2), u + o['d'] / 2), t, gap=.35); u += o['d'] + .5
            self.open = (0., 0., 2.); front = L / 2 + 4
        elif shape == 'camp':
            T = self.by['tent']; r = max(5.5, sum(o['w'] + 2.6 for o in T) / 5.2); hold(corridor(3.5, r * 2 + 12, 3)); total = sum(o['w'] + 2.6 for o in T) or 1; a = 24.
            for o in T: s = (o['w'] + 2.6) / total * 312; b = t + a + s / 2; a += s; x, y = way(b); q = r + o['d'] / 2 + rng.uniform(0, 1.2); self.settle(o, self.c[0] + x * q, self.c[1] + y * q, b + 180 + rng.uniform(-9, 9))
            for i, o in enumerate(H): b = t + 180 + (-1) ** i * (i + 1) // 2 * 55; x, y = way(b); q = (r + 7 if T else r) + o['d'] / 2; self.settle(o, self.c[0] + x * q, self.c[1] + y * q, b + 180)
            self.open = (0., 0., r); front = r + 4
        elif shape == 'market':
            S = [o for o in self.by['stall']]; per = (len(S) + 1) // 2; half = 2.6; L = max(sum(o['w'] + 1.8 for o in S[0::2]), sum(o['w'] + 1.8 for o in S[1::2]), 6.); hold(corridor(-L / 2 - 1, L / 2 + 12, 3.6))
            for s in (0, 1):
                u = -L / 2; sg = 1 if s else -1
                for o in S[s::2]: self.settle(o, *P(sg * (half + o['d'] / 2), u + o['w'] / 2), t + 90 * sg); u += o['w'] + 1.8
            for i, o in enumerate(H): self.settle(o, *P((i % 2 * 2 - 1) * (i + 1) // 2 * (wide + 3), -L / 2 - 4 - o['d'] / 2), t)
            self.open = (0., 0., 3.); front = L / 2 + 3
        elif shape == 'ruin':
            hold(corridor(0, self.size + 10, 3)); R = self.size * .8; q = spread(max(1, len(H)))
            for o, (x, y) in zip(H, q): self.settle(o, self.c[0] + x * R + rng.uniform(-2, 2), self.c[1] + y * R + rng.uniform(-2, 2), round(rng.uniform(0, 360) / 15) * 15)
            self.open = (0., 0., R * .5); front = R
        else:
            hold(corridor(1, self.size + 8, 3))
            for i, o in enumerate(H): self.settle(o, *P((i % 2 * 2 - 1) * (i + 1) // 2 * (wide + 4), -o['d'] / 2 - 5), t)
            self.open = (0., 0., 4.); front = self.size
        ox, oy = self.c[0] + self.open[0], self.c[1] + self.open[1]
        # what has its back in the slope, what stands in water, what all looks at
        up = (self.down + 180) if self.lie[0] > .05 else t + 180
        if self.islet and not H and self.by['mouth']: self.keepfree = []
        for i, o in enumerate(self.by['mouth']): x, y = way(up + (-1) ** i * ((i + 1) // 2) * 40); q = max(6., self.size * .75) if H else 1. if self.islet and i == 0 else o['d'] / 2 + 3 + i * 4; self.settle(o, self.c[0] + x * q, self.c[1] + y * q, up + (-1) ** i * ((i + 1) // 2) * 40 + 180)
        self.dry = []
        if self.boardsof:   # it floats, with its edge against the bank
            o = self.boardsof; R = [(o['w'] / 2, 0), (-o['w'] / 2, 0)]; round_ = o['w'] > 40; best = None; dry = [(x, y) for x in range(-90, 91, 3) for y in range(-90, 91, 3) if self.plot.of(x, y) in (FREE, ROAD)]
            for d in range(0, 96, 3):
                for i in range(max(1, d)):
                    e, u = way(i * 360 / max(1, d)); x, y = self.c[0] + e * d, self.c[1] + u * d
                    if not all(self.plot.of(x + a * (o['w'] / 2 + .5), y + b * (o['d'] / 2 + .5)) == WET for a, b in spread(40)) or not dry: continue
                    q = min(dry, key=lambda t: math.dist(t, (x, y))); gap = math.dist(q, (x, y)) - (o['w'] / 2 if round_ else o['d'] / 2); cost = d + max(0, gap - 3) * 3
                    if best is None or cost < best[0]: best = (cost, x, y, bearing(q[0] - x, q[1] - y), q)
                if best and best[0] < d: break
            if best: o['x'], o['y'], o['f'] = best[1:4]; o['r'] = rect(o); self.placed.append(o); self.bankat = best[4]; self.shore = (best[3] + 180) % 360
            else: self.lost.append(o)
        for i, o in enumerate(self.by['water']):
            if o is self.boardsof: continue
            b = self.shore if self.shore is not None else t + 90; x, y = way(b); q = max(4., getattr(self, 'waterside', 8.)) + o['d'] / 2 * .4; s = (-1) ** i * ((i + 1) // 2) * (o['w'] + 4); m = o['model']
            face = b if m in SHORE else b + 180 if o.get('how') else b + 90 if m in BOATS else rng.uniform(0, 360)
            if m == 'landingStage': face = b + 90   # its long side goes out from the bank
            if self.over: k = {}; q = self.size * .5 if H else 0
            else: k = dict(water=.35 if m in SHORE else .25 if re.match('seaStack|reefLight', m) else .6) if self.shore is not None else None
            if k is None or not self.settle(o, self.c[0] + x * q - y * s, self.c[1] + y * q + x * s, face, far=min(self.p['reach'] * 1.2, 60) if k else None, **k):
                if k: self.lost.pop()
                self.dry.append(o)
                q = self.size * .85 + o['d'] / 2 + (4 if H or self.by['tent'] else 0)
                if self.settle(o, self.c[0] + x * q - y * s, self.c[1] + y * q + x * s, face): o['ashore'] = True
        for i, o in enumerate(self.by['focus']): a = way(t + 180 + i * 137); q = 0 if i == 0 else o['w'] / 2 + 3 + i; self.unhold(o, i); self.settle(o, ox + a[0] * q, oy + a[1] * q, t)
        for i, o in enumerate(self.by['gate']): self.ungate = True; self.gate(o, front + o['d'] / 2 + i * 14)
        for i, o in enumerate(B): a = way(t + 100 + i * 137); q = self.size * .75 + (0 if H else 2); self.settle(o, self.c[0] + a[0] * q, self.c[1] + a[1] * q, bearing(-a[0], -a[1]))
        for i, o in enumerate(self.by['stair']): self.settle(o, *P(6, front + o['d']), self.down)
        # the yard's own things: by a house, or round the middle
        if shape != 'market':
            for i, o in enumerate(self.by['stall']): s = -1 if i % 2 else 1; self.settle(o, *P(s * (3.4 + o['d'] / 2), front - 3 - i // 2 * (o['w'] + 2)), t + 90 * s)
        if shape != 'camp':
            for i, o in enumerate(self.by['tent']): b = t + 60 + i * 300 / max(1, len(self.by['tent'])); x, y = way(b); q = max(6., self.size * .55); self.settle(o, self.c[0] + x * q, self.c[1] + y * q, b + 180)
        beds = self.by['bed']; bed = way(t + rng.choice((-1, 1)) * 115); per = max(1, math.ceil(math.sqrt(len(beds)))); q = self.size * .85
        for i, o in enumerate(beds): u, v = i % per - (per - 1) / 2, i // per; self.settle(o, self.c[0] + bed[0] * (q + v * (o['d'] + 1.1)) - bed[1] * u * (o['w'] + 1.1), self.c[1] + bed[1] * (q + v * (o['d'] + 1.1)) + bed[0] * u * (o['w'] + 1.1), bearing(*bed) + 180)
        houses = [o for o in self.placed if o['cls'] in ('house', 'tent', 'mouth')]
        tables = [o for o in self.by['prop'] if 'Table' in o['model']]
        for i, o in enumerate(tables + [o for o in self.by['prop'] if o not in tables]):
            if houses and i % 4 != 3 or not self.by['focus'] and houses:
                h = houses[(i * 5 + i // len(houses)) % len(houses)]; s = 1 if (i + i // len(houses)) % 2 else -1; x, y = local(h, s * (h['w'] / 2 - .3), h['d'] / 2 + 1.7 + o['d'] / 2); self.settle(o, x, y, h['f'])
            else: b = t + 70 + i * 137; x, y = way(b); q = self.open[2] * .8 + 2; self.settle(o, ox + x * q, oy + y * q, b + 180)
        sit = tables + [o for o in self.placed if o['model'] in ('teaAwning', 'campFire', 'hotSpring', 'stillPool')]
        for i, o in enumerate(self.by['seat']):
            if sit: h = sit[i % len(sit)]; b = h['f'] + (i // len(sit)) * 90 + (45 if h['model'] == 'campFire' else 0); x, y = way(b); q = max(h['w'], h['d']) / 2 + 1.7 + o['d'] / 2; self.settle(o, h['x'] + x * q, h['y'] + y * q, b + 180)
            else: b = t + 200 + i * 137; x, y = way(b); q = self.open[2] * .8 + 3 + i * .5; self.settle(o, ox + x * q, oy + y * q, (self.shore if self.shore is not None else self.down if self.lie[0] > .05 else b + 180))
        # a wall is a bow on the side one comes from, with the way through it
        W = self.by['wall']
        if W:
            foot = max([math.hypot(q[0] - self.c[0], q[1] - self.c[1]) for o in self.placed for q in o['r']] + [6]); foot = min(foot + 2.5, max(self.L - 2, 8)); hand = [3.2 + (self.by['gate'][0]['w'] / 2 if self.by['gate'] else 0)] * 2
            ring = [foot, foot]
            for i, o in enumerate(W):   # piece by piece from the way in, left and right; where something stands, the wall goes on beyond it
                s = i % 2; o['r'] = None
                for _ in range(400):
                    b = t + (1 if s else -1) * math.degrees((hand[s] + o['w'] / 2) / ring[s]); x, y = way(b); o['x'], o['y'], o['f'] = self.c[0] + x * ring[s], self.c[1] + y * ring[s], b % 360
                    if hand[s] / ring[s] > 3: ring[s] += 3; hand[s] = 3.2; continue
                    if self.spec.get('items', {}).get(o['key']) or self.fits(o, L=max(self.L, ring[s] + o['w'])): break
                    hand[s] += .8
                hand[s] += o['w'] + .12; self.settle(o, o['x'], o['y'], o['f'], far=6)
        self.waymarks()
    def aloft(self, T):
        """A village in the trees: decks round trunks at one height, a bridge from each to the next, houses upon them."""
        self.shape = 'aloft'; self.dry = []; self.open = (0., 0., 5.); turn = self.spec.get('turn', T['turn']); self.turn = turn; self.nodes, self.bridges = {}, []; one = {}
        def stand(key, model, x, y, f, up=0., **k):
            o = self.kit.item(model); o.update(key=key, n=0, how=None, big=False, cls='deck', zone=None, over=True, up=up); o.update(k); q = dict(x=x, y=y, f=f % 360); o['x'], o['y'] = local(q, *o['mid']); o['f'] = f % 360; o['r'] = rect(o); self.placed.append(o); return o
        for k, model, wide, trunk, parent, b, bridge, homes in T['nodes']:
            if parent is None: x, y = T['middle']
            else:
                q = self.nodes[parent]; e, u = way(b + turn); d = q['r'] + int(bridge[-2:]) + wide; x, y = q['x'] + e * d, q['y'] + u * d; a = (q['x'] + e * q['r'], q['y'] + u * q['r']); c = (x - e * wide, y - u * wide); self.bridges.append((a, c)); stand('bridge%d' % len(self.bridges), bridge, *a, b + turn + 90, cls='bridge')
            f = turn if T['ground'] else (b or 0) + turn; o = stand(k, model, x, y, f); self.nodes[k] = dict(x=x, y=y, f=f % 360, r=wide, trunk=trunk, o=o)
            for m, right, front, face in homes:
                q = local(self.nodes[k], right, front); one[m] = one.get(m, 0) + 1; h = self.kit.item(m); stand('%s#%d' % (m, one[m]), m, *q, f + face, cls='house' if h['room'] else 'gear', **({'w': 2 * WALL[m], 'd': 2 * WALL[m], 'round': WALL[m]} if m in WALL else {}), doors=[(0., 1.2)] if h['room'] else [])
        self.foot = max(math.hypot(q['x'], q['y']) + q['r'] for q in self.nodes.values()); self.c = (0., 0.)
    def onboards(self, x, y):
        for q in self.nodes.values():
            d = math.hypot(x - q['x'], y - q['y'])
            if d < q['r'] - .35:
                if d <= q['trunk']: return False
                for k, a in (q['o']['points'].items() if ALOFT[self.key]['ground'] else ()):   # the houses that stand on this deck are of one piece with it
                    if k.startswith('door') and abs(a[2] - ALOFT[self.key]['ground']) < 1:
                        u = math.hypot(a[0], a[1]); e = local(dict(x=0, y=0, f=q['f']), a[0] / u, a[1] / u); along = (x - q['x']) * e[0] + (y - q['y']) * e[1]
                        if along > u + .2 and abs((x - q['x']) * e[1] - (y - q['y']) * e[0]) < 1.5 + BODY: return False
                return True
        return any(off((x, y), dict(x=(a[0] + b[0]) / 2, y=(a[1] + b[1]) / 2, w=.9, d=math.dist(a, b) + 1.4, f=bearing(b[0] - a[0], b[1] - a[1]))) <= 0 for a, b in self.bridges)
    def ref(self, w):
        """A spot aloft: 'bridge 3' its middle, 'S 90 3.5' on that deck by bearing from its front and metres from the trunk, 'T5 .watch' a point its piece names."""
        w = w.split()
        if w[0] == 'bridge': a, b = self.bridges[int(w[1]) - 1]; return dict(at=((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), z=0.)
        q = self.nodes[w[0]]
        if w[1][0] == '.': o = q['o']; a = o['points'][w[1][1:]]; return dict(at=local(o, a[0], a[1]), z=a[2] - ALOFT[self.key]['ground'], facing=round(o['f'] - a[3]) % 360)
        e, u = way(q['f'] + float(w[1])); return dict(at=(q['x'] + e * float(w[2]), q['y'] + u * float(w[2])), z=0.)
    def floor(self):
        """How high the boards are, over the sea as the ground is: every trunk's foot on the ground, no board nearer to a hill than a storey."""
        T = ALOFT[self.key]; hs = [self.plot.h(q['x'], q['y']) for q in self.nodes.values()]; under = [self.plot.h(*q) for a, b in self.bridges for q in (a, b, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2))]
        if T['ground']: self.base = sorted(hs)[len(hs) // 2]; self.high = self.base + T['ground']; self.pads = [(q['x'], q['y'], 6., self.base, 7.) for q in self.nodes.values()]
        else: self.base = None; self.high = max(max(hs + under) + 7., min(hs) + 17.); self.pads = []
        if self.high - min(hs) > 24.5: self.flag('its highest boards are %.0f m over the ground: Unity looks for a floor no higher than 25' % (self.high - min(hs)))
    def upto(self, at, z=0.): return r1(self.high + z - self.level(*at))
    def unhold(self, o, i):
        if i == 0: self.keepfree = [k for k in self.keepfree if not (math.hypot(k['x'] - self.c[0] - self.open[0], k['y'] - self.c[1] - self.open[1]) < 3 and max(k['w'], k['d']) < 60 and k['w'] > 4)]
    def gate(self, o, out):
        """A gate stands across the way in: nothing else may."""
        keep, self.keepfree = self.keepfree, []; o['doors'] = []; self.settle(o, *self.spotat(0, out), self.turn); self.keepfree = keep
        if o in self.placed: o['doors'] = []; q = dict(x=local(o, 0, o['d'] / 2 + 2)[0], y=local(o, 0, o['d'] / 2 + 2)[1], f=o['f'], w=3, d=4); q['r'] = rect(q); self.keepfree.append(q)
    def waymarks(self):
        """Waymarks go two and two along the way in, then round the place."""
        M = self.by['mark']; line = None
        if self.lane:
            line = [q for q in self.lane if self.size * .9 < math.hypot(q[0] - self.c[0], q[1] - self.c[1])]
        for i, o in enumerate(M):
            s = -1 if i % 2 else 1; out = self.size * .95 + 2 + i // 2 * 8
            if line and len(line) > 2 and out < self.p['reach'] - 2 and self.p['reach'] > 20:
                k = min(len(line) - 2, int((out - self.size * .9) / 4.2)); (x0, y0), (x1, y1) = line[k], line[k + 1]; n = math.hypot(x1 - x0, y1 - y0) or 1; x, y = x0 - (y1 - y0) / n * 2.4 * s, y0 + (x1 - x0) / n * 2.4 * s; f = bearing(x1 - x0, y1 - y0)
            elif i < 6 and out < self.p['reach'] - 1: x, y = self.spotat(2.4 * s, out); f = self.turn
            else: b = self.turn + 30 + i * 300 / len(M); q = min(self.p['reach'] - 2, self.size + 3 + (i % 3) * 2.5); x, y = self.c[0] + way(b)[0] * q, self.c[1] + way(b)[1] * q; f = b
            self.settle(o, x, y, f)

def o_corners(o): return rect(o) + [(o['x'], o['y'])]
def nought(o): m = o.get('mid') or (0., 0.); return local(o, -m[0], -m[1])   # a piece's own nought is where Unity puts it, and is not always its middle
class _moved:
    """A plot seen from another middle."""
    def __init__(self, p, x, y): self.p, self.x, self.y, self.g = p, x, y, p.g
    def h(self, x, y): return self.p.h(self.x + x, self.y + y)
    def of(self, x, y): return self.p.of(self.x + x, self.y + y)

# ---------------------------------------------------------------- the ground made fit, and walked over

STEP = .5
def ease_in(t): t = clamp(t, 0., 1.); return t * t * (3 - 2 * t)

class Laid(Place):
    def firm(self):
        """What the water leaves to stand on: the bottom of a lake, or an islet heaped up in a marsh."""
        self.islet = None; self.sunk = self.surface = False; plot = self.plot; n = plot.n; self.nowhere = not self.g.mine(*self.at)
        if self.g.file and self.over and self.deep > 1 and self.items and all(o['model'] in BOATS for o in self.items) and len(self.items) < 6: self.surface = True; self.flag('a boat on open water %.0f m deep: whoever is here stands in the boat, and one comes by boat' % self.deep); self.lane = None
        elif self.boardsof or self.key in OPENWATER: pass
        elif self.g.file and (self.p.get('water') in ('sea', 'lake') and self.over or self.over and self.deep > 4):
            self.sunk = True; self.flag('stands on the bottom, under %.0f m of water: Unity settles how one gets there and what is seen' % self.deep)
            for row in plot.kind:
                for i, k in enumerate(row):
                    if k == WET: row[i] = FREE
            self.over = False; self.wet = 0.; self.shore = None; self.start = self.c; self.country = Country(self.g, self.at, self.c, 40); self.lane = None
        if self.key in OPENWATER: self.surface = self.over = True; self.lane = None
        self.raft = self.over and not self.sunk and len([o for o in self.items if o['model'] in BOATS]) >= 6 and not self.by['house']
        dry = [o for o in self.items if o['cls'] not in ('water', 'mark') and not o.get('change') and o['model'] not in AFLOAT | STILTS]
        crowd = sum(self.p.get('people', {}).values()) + len(self.tasks) + (len(self.spot['things']) if self.spot else 0)
        if self.over and (dry or crowd) and not self.boardsof and not self.sunk and not self.raft and not self.surface:
            size_ = max(4., math.sqrt(sum((o['w'] + 5) * (o['d'] + 5) for o in dry) / math.pi) * 1.1 + 2 + min(4, crowd * .3)) + (2 if self.by['house'] else 0); size_ = max([size_] + [size(o) + 3 for o in dry]); lv = self.g.level(self.at[0] + self.c[0], self.at[1] + self.c[1]) + .9
            self.islet = dict(at=self.c, r=size_, level=lv, ease=max(5., 2.6 * (self.deep + .9))); self.over = False; r = size_ + 1.5
            for y in range(int(-r), int(r) + 1):
                for x in range(int(-r), int(r) + 1):
                    j, i = round(self.c[1] + y) + n, round(self.c[0] + x) + n
                    if x * x + y * y <= r * r and 0 <= i <= 2 * n and 0 <= j <= 2 * n and plot.kind[j][i] == WET: plot.kind[j][i] = FREE
            self.waterside = r + 2; self.shore = self.turn + 180 if self.shore is None or self.wet > .9 else self.shore; self.lie = (0., self.down, .3, lv); self.size = max(self.size * .9, size_)
    def houses(self, R):
        return sorted([dict(model=f['model'], key=f['model'], x=f['x'] - self.at[0], y=f['y'] - self.at[1], f=(f['yaw'] - 180) % 360, w=f['w'], d=f['d'], h=4, cls='house', kit='stands', doors=[], what=name_of(f['model'])) for f in self.g.feet if not f.get('new') and math.dist((f['x'], f['y']), self.at) < R], key=lambda o: math.hypot(o['x'], o['y']))
    def stands_already(self):
        """In a town the houses are the land's own: they are only known of here, to stand people before them."""
        if self.p.get('sect') and not self.town: self.standing = self.houses(self.p['reach'])
        if not self.town: return
        self.foot = max(self.foot, min(self.p['reach'], 130)); self.pads, self.site = [], None; self.standing = self.houses(min(self.p['reach'], 130))
        self.open = (0., 0., min(12., self.foot * .4))
    def levels(self):
        """Ground is levelled under what needs it: once for a whole village, or house by house where it falls away."""
        self.pads, self.site = [], None
        if self.nodes: return self.floor()
        if self.islet: self.pads.append((*self.islet['at'], self.islet['r'], self.islet['level'], self.islet['ease']))
        solid = [o for o in self.placed if o['big'] and o['cls'] not in ('wall', 'water', 'stair') or o['cls'] in ('stall', 'tent')]
        self.foot = max([math.hypot(q[0] - self.c[0], q[1] - self.c[1]) for o in self.placed if o['cls'] != 'mark' and not (o['cls'] == 'water' and not self.over) for q in o['r']] + [5.])
        if not solid or not self.g.file or self.islet: return
        R = min(self.foot + 2, 70); s, _, rng, mid = Plot.slope(_moved(self.plot, *self.c), R); wet = sum(self.plot.of(self.c[0] + x * R, self.c[1] + y * R) == WET for x, y in spread(120)) / 120; houses = [o for o in solid if o['cls'] in ('house', 'big')]
        want = self.spec.get('level')
        if want == 'none' or rng <= 1.: return
        if want == 'one' or len(houses) >= 3 and rng <= 5.5 and wet < .04 and R <= 60:
            ease = clamp(rng * 3.2, 9., 40.); self.site = dict(radius=R, height=mid, ease=ease); self.pads.append((*self.c, R, mid, ease)); return
        for o in sorted(solid, key=lambda o: o['w'] * o['d']):
            if o['model'] in BRINK: continue
            hs = [self.plot.h(*local(o, a * o['w'] / 2, b * o['d'] / 2)) for a in (-1, 0, 1) for b in (-1, 0, 1)]; cut = max(hs) - min(hs)
            if o['cls'] == 'mouth': cut = max(hs[2::3]) - min(hs[2::3]); hs = hs[2::3]   # its back is in the slope; only the front is levelled
            if cut < .7: continue
            r = size(o) + 1.3; lv = sorted(hs)[len(hs) // 2]; x, y = (o['x'], o['y']) if o['cls'] != 'mouth' else local(o, 0, o['d'] / 2 + 1); o['cut'] = cut
            if o['cls'] == 'mouth': r = o['w'] / 2 + 1
            self.pads.append((x, y, r, lv, clamp(cut * 2.4, 3., 16.)))
            if cut > 5: self.flag('steep: the ground falls %.0f m under %s, so it is cut deep into the hill' % (cut, o['what']))
    def level(self, x, y):
        h = self.plot.h(x, y)
        for px, py, r, lv, e in self.pads:
            d = math.hypot(x - px, y - py)
            if d < r + e: h += (lv - h) * ease_in(1 - (d - r) / e)
        return h
    def walk(self):
        """Every half metre that somebody can stand on, coming from the way in."""
        fx, fy = way(self.turn); self.ext = min(max(self.foot + 9, self.spec.get('wide', 0), self.spec.get('over', 0)), self.plot.n - 2); n = self.gn = int(self.ext / STEP); w = 2 * n + 1; bar = bytearray(w * w); cx, cy = self.c
        for o in [b for o in self.placed for b in body(o)]:
            if o['cls'] in ('mark', 'deck', 'bridge') or o['model'] in SHORE or self.surface or o.get('over') and not self.nodes or o is self.boardsof: continue
            r = size(o) + BODY; i0, i1 = max(0, int((o['x'] - r - cx) / STEP) + n), min(w - 1, int((o['x'] + r - cx) / STEP) + n + 1); j0, j1 = max(0, int((o['y'] - r - cy) / STEP) + n), min(w - 1, int((o['y'] + r - cy) / STEP) + n + 1)
            for j in range(j0, j1 + 1):
                for i in range(i0, i1 + 1):
                    if (math.dist((cx + (i - n) * STEP, cy + (j - n) * STEP), (o['x'], o['y'])) - o['round'] if o.get('round') else off((cx + (i - n) * STEP, cy + (j - n) * STEP), o)) < BODY: bar[j * w + i] = 1
        self.bar = bar; deck = set(); self.deck = deck
        for q in self.walks:
            for a, b in zip(q, q[1:]):
                m = max(1, int(math.dist(a, b) / .4))
                for t in range(m + 1):
                    x, y = a[0] + (b[0] - a[0]) * t / m, a[1] + (b[1] - a[1]) * t / m
                    for u in (-.8, 0, .8):
                        for v in (-.8, 0, .8): i, j = round((x + u - cx) / STEP) + n, round((y + v - cy) / STEP) + n; (0 <= i < w and 0 <= j < w) and deck.add(j * w + i)
        if self.nodes: deck |= {k for k in range(w * w) if self.onboards(cx + (k % w - n) * STEP, cy + (k // w - n) * STEP)}
        if self.boardsof:
            z = {**self.boardsof, 'w': self.boardsof['w'] - .8, 'd': self.boardsof['d'] - .8}; deck |= {k for k in range(w * w) for q in [(cx + (k % w - n) * STEP, cy + (k // w - n) * STEP)] if (off(q, z) <= 0 if z['w'] < 40 else 9.5 < math.dist(q, (z['x'], z['y'])) < z['w'] / 2 - 1)}
        hs = {}; plot, g = self.plot, self.g; steep = self.lie[0] > .1 or self.pads and max(p[4] for p in self.pads) > 0
        def ok(k):
            if bar[k]: return False
            if k in deck: return True
            if self.nodes: return False
            x, y = cx + (k % w - n) * STEP, cy + (k // w - n) * STEP; t = plot.of(x, y)
            return t in (FREE, ROAD) or t == WET and g.level(self.at[0] + x, self.at[1] + y) - plot.h(x, y) < .6
        def h(k):
            if k not in hs: hs[k] = self.level(cx + (k % w - n) * STEP, cy + (k // w - n) * STEP)
            return hs[k]
        if self.town:   # one comes by its own streets
            c = [(math.hypot(i, j), i, j) for i in range(-90, 91) for j in range(-90, 91) if plot.of(cx + i, cy + j) == ROAD]; self.lane = [(cx + i, cy + j) for _, i, j in sorted(c)[:40:4]] or None
        want = (self.lane[:3] if self.town and self.lane else []) + [self.spotat(0, self.foot + 5)] + ([q for q in self.lane if self.foot + 2 < math.dist(q, self.c) < self.ext - 1] if self.lane else []); start = None
        if self.over or self.islet and not self.lane or self.apart: want = [self.c]
        if self.nodes: q = list(self.nodes.values())[0]; want = [local(q, 0, q['trunk'] + 1.4)]
        cells = sorted(((math.dist((cx + (k % w - n) * STEP, cy + (k // w - n) * STEP), q)), k) for q in want[:3] for k in range(0, w * w, 3) if abs(cx + (k % w - n) * STEP - q[0]) < 7 and abs(cy + (k // w - n) * STEP - q[1]) < 7)
        start = next((k for d, k in cells if ok(k)), None)
        if start is None: start = next((k for d, k in sorted((math.hypot(k % w - n, k // w - n), k) for k in range(0, w * w, 5)) if ok(k)), None)
        def flood(start):
          came = {start: None}; q = collections.deque(came)
          while q:
              k = q.popleft(); i, j = k % w, k // w
              for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                  a, b = i + di, j + dj; m = b * w + a
                  if 0 <= a < w and 0 <= b < w and m not in came and ok(m) and (not steep or m in deck or k in deck or abs(h(m) - h(k)) <= .95 * STEP + .02): came[m] = k; q.append(m)
          return came
        def score(came): self.came = came; return sum(self.gets(*local(o, max(o['doors'], key=lambda q: q[1])[0], o['d'] / 2 + 1.1)) for o in doors) + len(came) / 1e6
        doors = [o for o in self.placed if o['doors']]; came = flood(start) if start is not None else {}; self.cut = False
        if came and doors and score(came) < len(doors):
            tried = came
            for o in doors + [dict(x=cx, y=cy, f=0, d=0, w=0, doors=[(0, 1)])]:
                q = local(o, max(o['doors'], key=lambda q: q[1])[0], o['d'] / 2 + 1.1); k = self.cellat(*q)
                k = next((m for m in ([k, k + 1, k - 1, k + w, k - w] if k is not None else []) if 0 <= m < w * w and ok(m)), None)
                if k is None or k in tried or k in came: continue
                c = flood(k); a, b = score(c), score(came)
                if a > b + (.5 if came is tried else 0): came = c; self.cut = True
        if came and (not doors or score(came) < 1) and len(came) < 1500:
            for q in [(0., 0.)] + [(x * self.foot, y * self.foot) for x, y in spread(12)]:
                k = self.cellat(cx + q[0], cy + q[1])
                if k is not None and k not in came and ok(k):
                    c = flood(k)
                    if len(c) > len(came): came = c; self.cut = True
        self.bankof = {}
        if self.key in BANKS and came:   # the other bank is a place of its own, and what one goes over by is the ride
            done = set(came); parts = [came]
            for k in range(0, w * w, 37):
                if k not in done and k not in deck and ok(k): c = flood(k); done |= set(c); parts.append(c)
            parts = [p for p in parts if len(p) > 700]; mean = lambda p: sum(self.spotof(k)[0] for k in p) / len(p)
            if len(parts) > 1:
                parts = sorted(parts, key=len)[-2:]; parts.sort(key=mean); came = {**parts[0], **parts[1]}; self.bankof = {**{k: 'west' for k in parts[0]}, **{k: 'east' for k in parts[1]}}
        self.came = came
    def bank(self, at): return self.bankof.get(self.cellat(*at))
    def bankspot(self, side):
        """A dry spot by the water, on that bank."""
        c = self.bankat if self.boardsof and self.boardsof in self.placed else self.lines[0][0] if self.lines and self.bank(self.lines[0][0]) == side else self.lines[0][1] if self.lines else self.c; best = None
        for k in self.came:
            if self.bankof and side != 'any' and self.bankof.get(k) != side: continue
            q = self.spotof(k)
            if self.plot.of(*q) != FREE or not any(self.plot.of(q[0] + a, q[1] + b) == WET for a, b in ((3, 0), (-3, 0), (0, 3), (0, -3))): continue
            d = math.dist(q, c) + sum(8 for t in self.marktaken if math.dist(t, q) < 2.5)
            if best is None or d < best[0]: best = (d, q)
        return best and best[1]
    def cellat(self, x, y):
        n = self.gn; i, j = round((x - self.c[0]) / STEP) + n, round((y - self.c[1]) / STEP) + n
        return j * (2 * n + 1) + i if 0 <= i <= 2 * n and 0 <= j <= 2 * n else None
    def spotof(self, k): n = self.gn; w = 2 * n + 1; return self.c[0] + (k % w - n) * STEP, self.c[1] + (k // w - n) * STEP
    def gets(self, x, y, r=.75):
        return any(self.cellat(x + a, y + b) in self.came for a in (-r, 0, r) for b in (-r, 0, r))
    def boards(self):
        """Boardwalks to what stands in the water, each to the nearest ground or to the last one laid."""
        if self.surface and self.key in OPENWATER: self.fixed = []; self.boat = True
        elif self.surface: self.fixed = [[local(o, -o['w'] / 2 + 1, 0), local(o, o['w'] / 2 - 1, 0)] for o in self.placed[:1]]
        self.walks = list(self.fixed); self.apart = self.raft; self.walk(); need = []
        if self.nodes: return
        if self.raft: need.append((0, self.fixed[0][1]))
        for o in self.placed:
            if o.get('over') or o['cls'] == 'part' or self.surface or o['cls'] in ('mark', 'wall') or o['model'] in SHORE | BOATS or o['cls'] == 'water' and not o.get('how') and not self.over: continue
            if o is self.boardsof:
                q = local(o, 0, o['d'] / 2 + .3); need.append((0, q)) if math.dist(self.bankat, q) > 3 else None; continue
            if o['big'] or o['cls'] == 'stall': q = local(o, max(o['doors'], key=lambda z: z[1])[0] if o['doors'] else 0, o['d'] / 2 + 1.1); (self.gets(*q) or self.plot.of(*q) != WET and self.plot.of(o['x'], o['y']) != WET) or need.append((math.dist(q, self.c), q))
        if self.islet and self.lane and self.country.best: need.append((0, self.c)) if not self.gets(*self.start) and math.dist(self.start, self.c) < 70 else None
        if not need: self.checkapart(); return
        cells = {(round(x), round(y)) for x, y in map(self.spotof, self.came)}; base = {c for c in cells if self.plot.of(*c) != WET}
        if self.raft: base = {(round(self.start[0]) + a, round(self.start[1]) + b) for a in (-1, 0, 1) for b in (-1, 0, 1)} if self.plot.of(*self.start) != WET else base
        if self.islet: base = {(round(self.start[0]) + a, round(self.start[1]) + b) for a in (-1, 0, 1) for b in (-1, 0, 1)}
        solid = [o for o in self.placed if o['cls'] != 'mark' and o['model'] not in SHORE]
        for _, q in sorted(need):
            s = (round(q[0]), round(q[1]))
            if not base: base.add(s); self.boat = True; continue
            pq = [(0., s, None)]; came = {}
            while pq:
                d, u, p = heapq.heappop(pq)
                if u in came: continue
                came[u] = p
                if u in base or d > 130: break
                for a in (-1, 0, 1):
                    for b in (-1, 0, 1):
                        v = (u[0] + a, u[1] + b)
                        if v in came or self.plot.of(*v) == BUILT or (v != s and any(abs(o['x'] - v[0]) + abs(o['y'] - v[1]) < 40 and off(v, o) < 1.7 for o in solid)): continue
                        heapq.heappush(pq, (d + math.hypot(a, b) * (1 if self.plot.of(*v) == WET else 1.3) + (.15 if p and (u[0] - p[0], u[1] - p[1]) != (a, b) else 0), v, u))
            if u not in base: continue
            path = []
            while u is not None: path.append(u); u = came[u]
            if len(path) > 2: base.update(path); path = simple(path, .8); path[-1] = q if math.dist(path[-1], q) < 1.5 else path[-1]; self.walks.append([(float(x), float(y)) for x, y in path])
        self.checkapart(); self.walk()
    def checkapart(self):
        self.apart = self.surface or bool(self.islet) and not self.walks or self.raft and len(self.walks) < 2
    def route(self, a, b):
        """On foot from one spot to another, with the corners only."""
        ka, kb = self.cellat(*a), self.cellat(*b)
        if ka not in self.came or kb not in self.came: return None
        w = 2 * self.gn + 1; came = {ka: None}; q = collections.deque([ka])
        while q and kb not in came:
            k = q.popleft()
            for m in (k + 1, k - 1, k + w, k - w, k + w + 1, k + w - 1, k - w + 1, k - w - 1):
                if m in self.came and m not in came and (m in self.deck or self.plot.of(*self.spotof(m)) != WET): came[m] = k; q.append(m)
        if kb not in came: return None
        p = [];  k = kb
        while k is not None: p.append(self.spotof(k)); k = came[k]
        p = p[::-1]; out = [p[0]]; i = 0
        while i < len(p) - 1:
            j = len(p) - 1
            while j > i + 1 and not self.clear(p[i], p[j]): j = i + (j - i) // 2 if j - i > 8 else j - 1
            out.append(p[j]); i = j
        return out
    def clear(self, a, b):
        n = max(1, int(math.dist(a, b) / .3)); return all(self.cellat(a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n) in self.came for t in range(n + 1))

    # ---- people, things, marks
    def free(self, x, y, far=14., room=1., keep=True):
        """The nearest spot to this one that can be walked to and where nobody stands yet."""
        best = None; r = 0.
        while r <= far:
            for i in range(1 if r == 0 else max(8, int(r * 5))):
                e, u = way(i * 360 / max(8, int(r * 5))); q = (x + e * r, y + u * r); k = self.cellat(*q)
                if k not in self.came or any(math.dist(q, t) < room for t in self.taken): continue
                if self.nodes and self.onbridge(q): continue
                if k not in self.deck and self.plot.of(*q) != FREE and not (self.town and self.plot.of(*q) == ROAD and not self.g.wet(self.at[0] + q[0], self.at[1] + q[1])): continue
                if keep and any(o['doors'] and math.dist(q, local(o, max(o['doors'], key=lambda d: d[1])[0], o['d'] / 2 + .6)) < 1.1 for o in self.placed): continue
                if math.hypot(*q) > self.p['reach'] - .3 and math.hypot(*q) > self.L - .5: continue
                if keep: self.taken.append(q)
                return q
            r += .5
        return None
    def onbridge(self, q): return all(math.dist(q, (n['x'], n['y'])) > n['r'] - .3 for n in self.nodes.values())
    def of(self, pat): return [o for o in self.placed + self.standing if re.search(pat, o['model'])]
    def by_item(self, o, side=0, room=1.):
        """Stands before a thing, and looks at it."""
        q = local(o, side, o['d'] / 2 + .95); q = self.free(*q, room=room); return q and (q, bearing(o['x'] - q[0], o['y'] - q[1]))
    def before(self, words, i, second=False):
        """In a town that stands: at the door of the house that suits, with some way to the next of them."""
        pat = next((m for w, m in TRADES if re.search(w, words.lower()) and any(re.search(m, o['model']) for o in self.standing)), None); H = [o for o in self.standing if o['model'] and (re.search(pat, o['model']) if pat and not second else not re.search('[gG]ate|Tower|Way|bridge|Array|terrace|dye', o['model']))]
        R = min(self.p['reach'] * .8, 105); H = [(math.hypot(o['x'], o['y']) + 0., k, o) for k, o in enumerate(H) if math.hypot(o['x'], o['y']) < R]; H.sort(key=lambda t: t[:2])
        for room in (15., 7.):
            for _, _, o in H[:60]:
                x, y = local(o, (i % 3 - 1) * min(1.6, o['w'] / 4), o['d'] / 2 + 1.5)
                if any(math.dist((x, y), t) < room for t in self.taken): continue
                q = self.free(x, y, 3, 1.4)
                if q: return dict(at=q, facing=round(o['f']) % 360, does='stands')
        return None
    def job(self, look, i):
        c = (self.c[0] + self.open[0], self.c[1] + self.open[1]); g = lambda pat: self.of(pat); young = look in YOUNG
        if self.nodes:   # aloft each has a deck to stand on, and nobody walks up and down a rope bridge all day
            L = list(self.nodes.values())
            for k in range(len(L)):
                q = L[(i * 5 + k) % len(L)]; self.idle += 1; e, u = way(self.idle * 137.5); s = self.free(q['x'] + e * q['r'] * .75, q['y'] + u * q['r'] * .75, 3.5, 1.3)
                if s: return dict(at=s, facing=bearing(s[0] - q['x'], s[1] - q['y']) if self.idle % 3 else bearing(q['x'] - s[0], q['y'] - s[1]), does='stands')
            return None
        def at(L, does, back=False):
            if not L: return None
            k = i % len(L); o = L[k]; self.busy[o['key']] += 1
            if self.busy[o['key']] > 2: return None
            s = self.by_item(o, (self.busy[o['key']] - 1) * min(1.6, o['w'] / 3))
            return s and dict(at=s[0], facing=(s[1] + (180 if back else 0)) % 360, does='stands' if young else does)
        def in_open(does, r=None, face=None):
            self.idle += 1; j = self.idle; b = self.turn + 40 + j * 137.5; x, y = way(b); e = r or min(2 + 1.7 * math.sqrt(j), self.foot * .8); q = self.free(c[0] + x * e, c[1] + y * e, 22, 1.4); return q and dict(at=q, facing=(bearing(c[0] - q[0], c[1] - q[1]) if face is None else face) % 360, does='stands' if young else does)
        def stroll():
            doors = [local(o, 0, o['d'] / 2 + 1.6) for o in self.placed if o['cls'] in ('house', 'stall', 'tent', 'focus', 'mouth')] or [c]; a = doors[(i * 3 + 1) % len(doors)]; b = self.spotat(0, self.foot * .8 + 1) if i % 2 == 0 else doors[(i * 3 + 2) % len(doors)]; a, b = self.free(*a, room=0, keep=False), self.free(*b, room=0, keep=False)
            if not a or not b or math.dist(a, b) < 5: return None
            p = self.route(a, b); return p and dict(walk=[*p, *p[-2:0:-1]], does='walks')
        water = lambda does: (lambda q: q and dict(at=q, facing=self.shore, does=does))(self.free(*[self.c[k] + way(self.shore)[k] * max(2., getattr(self, 'waterside', 6) - 2) for k in (0, 1)], 12, 1.6)) if self.shore is not None else None
        fire = lambda: at(g('campFire|goodsStove'), 'sits')
        houses = [o for o in self.placed if o['cls'] in ('house', 'tent')]
        plans = {'fisherman': [lambda: at(g('netRack|fishRack'), 'works'), lambda: water('stands'), lambda: at(g('fishPens|Boat|Stage'), 'works')], 'washerwoman': [lambda: water('kneels'), lambda: at(g('waterVat|Well'), 'works')], 'farmer': [lambda: at(g('plantingBed|vegBed|herbTrays'), 'works'), lambda: at(g('beast|Trough|Pile|Barn|Shed'), 'works')],
                 'porter': [stroll, lambda: at(g('goods|oreHeap|oreCart|hideRack|woodPile'), 'works')], 'stallholder': [lambda: at(g('stall|goodsMat|teaAwning|awning'), 'stands', True), lambda: at(g('Shop|Store|goods'), 'stands', True)], 'merchant': [lambda: at(g('stall|goodsMat|Shop|Store|goodsCart'), 'stands', True)], 'host': [lambda: at(g('Hall|BoardHouse|leaf|Inn|stall|awning'), 'stands', True)],
                 'monk': [lambda: at(g('Shrine|shrine|Stele|Cairn|Bell|Grave'), 'kneels'), lambda: in_open('sits')], 'sectElder': [lambda: in_open('stands')], 'guard': [lambda: (lambda q: q and dict(at=q, facing=self.turn, does='stands'))(self.free(*self.spotat(2.4 * (i % 2 * 2 - 1), self.foot * .8), 9))], 'scholar': [lambda: at(g('Board|Stele|Table|scripture|cutBlocks'), 'stands'), lambda: at(houses, 'stands', True)],
                 'teaMaster': [lambda: at(g('teaTable|teaAwning|goodsStove|campFire'), 'works')], 'auctioneer': [lambda: at(g('stall|goodsMat|terrace'), 'stands', True)], 'oldMan': [lambda: at(g('Bench|seatStone|slabRest'), 'sits', True), fire], 'oldWoman': [lambda: at(g('Bench|seatStone|slabRest'), 'sits', True), lambda: at(g('waterVat|goodsJars|herbTrays'), 'works')],
                 'childBoy': [stroll, lambda: in_open('stands')], 'childGirl': [lambda: in_open('stands')], 'youthMale': [lambda: at(g('goods|woodPile|Vat|rack|Rack'), 'stands'), stroll], 'youthFemale': [stroll, lambda: in_open('stands')]}
        drill = [lambda: in_open('drills', face=self.turn)]; plan = plans.get(look, drill if re.match('disciple|sword|drill', look) else None)
        if plan is None: work = [lambda: at(g('goods|woodPile|waterVat|herbTrays|rack|Rack|plantingBed|vegBed|oreHeap|oreCart|hitchRail|dyeRack'), 'works'), stroll, lambda: in_open('stands'), fire, lambda: at(houses, 'stands', True)]; plan = work[i % 5:] + work[:i % 5]
        elif len(plan) > 1 and i % 3 == 2: plan = plan[1:] + plan[:1]
        for f in plan:
            s = f()
            if s: return s
        return in_open('stands') or in_open('stands', 4.)
    def neat(self, s):
        """A spot as Unity reads it: metres east and north of Cloudrest's plaza."""
        E, N = self.at; s = dict(s); z = s.pop('z', 0.)
        if self.nodes and s.get('at'): s['up'] = self.upto(s['at'], z)
        if s.get('at'): s['at'] = [r2(E + s['at'][0]), r2(N + s['at'][1])]
        if s.get('walk'): s['walk'] = [[r2(E + x), r2(N + y)] for x, y in s['walk']]
        if 'facing' in s: s['facing'] = round(s['facing']) % 360
        return s
    def people(self):
        self.taken = []; self.busy = collections.Counter(); self.idle = 0; self.rooms = {}; k = 0; self.stand = {}; P = []
        homes = [o for o in self.placed if o['cls'] == 'house' and o.get('room')]
        for o in homes: k += 1; key = 'main' if k == 1 else 'house%d' % k; o['roomkey'] = key; self.rooms[key] = [r2(self.at[0] + o['x']), r2(self.at[1] + o['y'])]
        self.reserve(); counts = collections.Counter(self.p.get('people') or {}); told = self.spec.get('people', {}); offered = {t['id']: t for t in self.tasks}
        self.watch = set(); folk = self.spot['people'] if self.spot else []
        if self.hide:   # somebody must be there to see: the lookout, or whoever is up at that hour
            H = next((t['when']['hours'] for t, _ in self.hide if (t.get('when') or {}).get('hours')), None); up = lambda s: not s.get('hours') or not H or within(H[0] + .1, s['hours'])
            who = [s for s in folk if GUARDS.search(s['who'])] or [s for s in folk if up(s) and s['look'] not in YOUNG][-1:] or [s for s in folk if up(s)][:1]; self.watch = {s['id'] for s in who}
            if not who: self.unity.append('nobody with a name is there to see one: ' + ', '.join(sorted({t['id'].split('.', 1)[1] for t, _ in self.hide})))
        for i, s in enumerate(folk):
            if counts[s['look']] > 0: counts[s['look']] -= 1
            a, b = s.get('hours') or [5.5 + i % 3 * .5, 21.5]; own = told.get(s['id'], {})
            if 'day' in own: P.append(dict(id=s['id'], name=s['name'], look=s['look'], day=own['day'])); continue
            if s['id'] in self.inside: P.append(dict(id=s['id'], name=s['name'], look=s['look'], day=[dict(hours=s.get('hours') or [0, 24], inside=self.key, does='stands')])); self.stand[s['id']] = dict(inside=self.key); continue
            serve = s.get('serves') or []; pat = 'stall|goodsMat|Shop|Store|awning' if set(serve) & {'market', 'trade', 'merchant', 'union'} else 'Hall|BoardHouse|LongHouse|leaf|teaAwning|goodsStove' if set(serve) & {'restaurant', 'teahouse', 'bed', 'feast'} else 'Boat|Stage|pier|junk' if 'ferry' in serve else 'noticeBoard' if 'board' in serve else None
            first = None
            if pat and self.of(pat): o = self.of(pat)[0]; q = self.by_item(o); first = q and dict(at=q[0], facing=(q[1] + 180) % 360, does='stands')
            if self.town and s['look'] != 'fisherman': first = self.before('%s %s %s' % (' '.join(serve), s['who'], s['look']), i) or first
            q = self.told_at(s['id']) or self.pointed(s['id'])
            if q: first = {**{k: v for k, v in q.items() if k in ('at', 'facing', 'up', 'z')}, 'does': 'stands'}
            if first and 'facing' not in first: first['facing'] = self.turn
            first = first or self.job(s['look'], i)
            side = self.bankof and (re.search(r'\b(east|west)\b (?:bank|rope)|(?:bank|rope)[^.]*\b(east|west)\b', s['who'], re.I) or None)
            if side:
                side = (side[1] or side[2]).lower()
                if self.bank(first.get('at') or first['walk'][0]) != side: q = self.bankspot(side); H = [o for o in self.placed if o['cls'] == 'house' and self.bank(local(o, 0, o['d'] / 2 + 1.3)) == side]; q = local(H[i % len(H)], .9, H[i % len(H)]['d'] / 2 + 1.5) if H else q; q = q and self.free(*q, 9, 1.4); first = dict(at=q, facing=self.turn, does='stands') if q else first
                second_ok = False
            else: second_ok = True
            if not first: self.wrong.append('no spot for %s' % s['id']); continue
            if 'at' in own or 'facing' in own or 'does' in own: first = {**{k: v for k, v in first.items() if k != 'walk'}, **{k: tuple(v) if k == 'at' else v for k, v in own.items()}}
            self.stand[s['id']] = first; span = (b - a) % 24 or 24; day = []; second = None
            if span > 9 and not self.p.get('order') and first.get('at') and not first.get('up') and not self.nodes and second_ok and s['id'] not in AT.get(self.key, {}):
                self.taken.append(first['at']); second = self.town and self.before('', i + 5, True) or self.job(['oldMan', 'townsman', 'teaMaster'][i % 3] if s['look'] not in YOUNG else s['look'], i + 1)
            if second: cut = r1((a + span * .72) % 24); day += [dict(hours=[a, cut], **self.neat(first)), dict(hours=[cut, b], **self.neat(second))]; self.dots.append((*second['at'], 'p2')) if second.get('at') else None
            else: day.append(dict(hours=[a, b], **self.neat(first)))
            if self.rooms and span < 24: day.append(dict(hours=[b, a], room=list(self.rooms)[i % len(self.rooms)], does='sleeps'))
            if s['id'] in self.watch or GUARDS.search(s['who']): self.eyes(s, day, first)
            P.append(dict(id=s['id'], name=s['name'], look=s['look'], day=day)); q = first.get('at') or first['walk'][0]; self.dots.append((*q, 'p'))
        crowd = []; night = self.p['category'] == 'hidden market'; i = 0
        for look, q in self.sitters:
            counts[look] -= 1 if counts[look] > 0 else 0; crowd.append(dict(look=look, hours=[7, 23], **self.neat(dict(at=q, facing=self.view(q), does='sits')))); self.dots.append((*q, 'c'))
        for look, n in counts.items():
            for j in range(max(0, n)):
                s = self.job(look, i + j)
                if not s: self.flag('no room for all of its people'); continue
                a = 18.5 + j % 3 * .5 if night else 5.5 + (i + j) % 5 * .5; b = 4. - j % 2 * .5 if night else 17.5 + (i + j) % 4 * .8; crowd.append(dict(look=look, hours=[a, r1(b)], **self.neat(s))); q = s.get('at') or s['walk'][0]; self.dots.append((*q, 'c'))
            i += n
        return P, crowd
    def eyes(self, s, day, first):
        """Their hours out of doors as a watch. At a place where one goes unseen they are up at that hour, and look away from most of what is wanted."""
        on = s['id'] in self.watch; H = next((t['when']['hours'] for t, _ in self.hide if (t.get('when') or {}).get('hours')), None) if on else None; marks = [self.marks_[k]['at'] for _, ks in self.hide for k in ks if self.marks_.get(k, {}).get('at')]
        if on and H and not s.get('hours'):   # they sleep by day instead
            a, b = H[0], H[1]; q = {k: v for k, v in day[0].items() if k != 'hours'}; q2 = {k: v for k, v in (day[1] if len(day) > 1 and 'room' not in day[1] else day[0]).items() if k != 'hours'}; sleep = next((d for d in day if d['does'] == 'sleeps'), None); noon = (b + 8) % 24
            day[:] = [dict(hours=[a, b], **q)] + ([dict(hours=[b, noon], room=sleep['room'], does='sleeps'), dict(hours=[noon, a], **q2)] if sleep else [dict(hours=[b, a], **q2)])
        for d in day[:1]:
            if 'room' in d: continue
            d['does'] = 'watches'; d['lantern'] = True; d['sees'] = 13 if on else 15; d['wide'] = 90 if on else 100
            if on and d.get('at') and marks:
                x, y = d['at'][0] - self.at[0], d['at'][1] - self.at[1]; seen = lambda f: sum(math.dist((x, y), m) < 13 and abs((bearing(m[0] - x, m[1] - y) - f + 180) % 360 - 180) < 45 for m in marks); d['facing'] = min(range(0, 360, 15), key=lambda f: (seen(f) != 1, seen(f), abs((f - self.turn + 180) % 360 - 180)))
                self.watched = (x, y, d['facing'], seen(d['facing']), len(marks))
                if seen(d['facing']) >= len(marks): self.wrong.append('%s sees every mark at once' % s['id'])
        if on: self.outs = {k: v for k, v in self.outs.items() if v}; self.outs.update({k: self.free(*self.spotat(0, self.foot * .95), 14, .5, False) or self.start for t, _ in self.hide for p in t['parts'] for k in (p.get('spoilt') or {}) if k in SEEN})
    # ---- the days on which something is on (docs/world-plan/night/LIVING.md)
    def events(self):
        """Whoever and whatever comes for one day stands two or three metres from the one it is said to be beside, and looks at it."""
        out = {}; names = {q['id'] for q in (self.spot['people'] if self.spot else [])}; clean = lambda q: self.neat({k: v for k, v in q.items() if k != 'z'})
        for ev in self.festive:
            taken, marks = list(self.taken), list(self.marktaken); new = {}; day = {}
            def where(k):
                q = new.get(k) or self.things_.get(k) or self.marks_.get(k) or self.stand.get(k)
                if not q: return None
                return q if q.get('inside') else dict(at=q.get('at') or q['walk'][0], up=q.get('up', 0), z=q.get('z', 0.))
            def beside(by, want=2.4, room=1.2, turn=0):
                q = where(by)
                if not q: return None
                if q.get('inside'): return dict(inside=self.key)
                x, y = q['at'] if q['at'] not in self.onwater else self.bankspot('any') or q['at']; b0 = bearing(x - self.c[0], y - self.c[1]) if math.dist((x, y), self.c) > 2 else self.turn + 90
                for r_ in (want, want + .5, want + 1.2, want + 2.2, want + 3.5, want + 6.):
                    for i in range(24):
                        a, b = way(b0 + turn + (-1) ** i * ((i + 1) // 2) * 15); p = (x + a * r_, y + b * r_); k = self.cellat(*p)
                        if self.nodes and (k not in self.came or self.onbridge(p)) or not self.nodes and k not in self.came: continue
                        if q['up'] and not self.nodes and k in self.came and q['up'] > 2.5: continue
                        if any(math.dist(p, t) < room for t in self.taken) or any(math.dist(p, t) < .8 for t in self.marktaken) or any(off(p, o) < room - .5 for o in self.placed if not o.get('over') and o['cls'] != 'mark' and o is not self.boardsof): continue
                        if k not in self.deck and self.plot.of(*p) not in ((FREE, ROAD) if self.town else (FREE,)): continue
                        if any(o['doors'] and math.dist(p, local(o, max(o['doors'], key=lambda d: d[1])[0], o['d'] / 2 + 1.)) < 1.6 for o in self.placed): continue
                        self.taken.append(p); return dict(at=p, facing=bearing(x - p[0], y - p[1]), **({'z': q['z']} if self.nodes and q['z'] else {}))
                return None
            told = self.spec.get('days', {}).get(ev['id'], {})   # marks of that day by hand: metres from the place, or the name of what they are at
            todo = [('changed', q, 1.7) for q in (ev.get('put') or []) + (ev.get('leaves') or [])] + [('things', q, 1.1) for q in ev.get('things') or []] + [('people', q, 1.1) for q in ev.get('people') or []]
            for n, (kind, q, room) in enumerate(sorted(todo, key=lambda t: t[1]['by'] in {u['id'] for _, u, _ in todo})):
                w = beside(q['by'], 2.8 if kind == 'changed' else 2.3, room, n * 70)
                if not w: self.wrong.append('%s: no spot for %s beside %s' % (ev['id'], q['id'], q['by'])); continue
                new[q['id']] = w
                if w.get('at'): self.dots.append((*w['at'], 'e'))
                if kind == 'changed': day.setdefault(kind, []).append(dict(id=q['id'], model=q['model'], **clean(w)))
                elif kind == 'things': day.setdefault(kind, {})[q['id']] = dict(clean(w), **({} if w.get('inside') else {'reach': 2.2}))
                else: day.setdefault(kind, []).append(dict(id=q['id'], name=q['name'], look=q['look'], day=[dict(hours=q.get('hours') or [6, 21], **clean(w), does='stands')]))
            for t in ev.get('tasks') or []:
                own = [q['id'] for q in (ev.get('things') or []) + (ev.get('people') or []) if t['id'].split('.')[-1] in (q.get('offers') or q.get('tasks') or [])] or list(new)
                for part in t.get('parts', []):
                    ms = part.get('marks') if part.get('is') == 'marks' else None; last = None
                    for i, m in enumerate(ms or []):
                        k = m['id']
                        if k in day.get('marks', {}): continue
                        if k in told:
                            h = told[k] if isinstance(told[k], dict) else {'at': told[k]}; w = where(h['at']) if isinstance(h['at'], str) else dict(at=tuple(h['at']))
                            if not w or not self.nodes and w.get('at') and not self.gets(*w['at'], r=.8): self.wrong.append('%s: the mark %s, put by hand, cannot be walked to' % (ev['id'], k)); continue
                            v = {**clean({a: b for a, b in w.items() if a in ('at', 'inside', 'z')}), 'reach': 1.8, **{a: b for a, b in h.items() if a != 'at'}}
                        elif where(k): v = clean({a: b for a, b in where(k).items() if a in ('at', 'inside', 'z')}); v.update({} if v.get('inside') else {'reach': 2.2})
                        else:
                            by = own[0] if own else ([q['by'] for q in ev.get('put') or []] or [None])[0]; w = by and beside(by, 5. + (i % 2) * 2.5 if len(ms) > 1 else 3.5, 2.2, i * 360 / len(ms))
                            if not w: self.wrong.append('%s: no spot for the mark %s' % (ev['id'], k)); continue
                            v = dict(clean(w), **({} if w.get('inside') else {'reach': 1.8}))
                            if w.get('at'): self.dots.append((*w['at'], 'e'))
                        day.setdefault('marks', {})[k] = v
            if day: out[ev['id']] = day
            self.taken, self.marktaken = taken, marks
        return out
    def hung(self, aside, up):
        """On the front wall of a house, beside its door; or on the ground before it."""
        H = [o for o in self.placed if o['cls'] == 'house' and not o.get('change')] or [o for o in self.placed + self.standing if o['cls'] in ('mouth', 'focus') or 'cls' not in o]
        if not H: return None
        o = H[0]; x = max(o['doors'], key=lambda d: d[1])[0] if o.get('doors') else 0.; side = x + aside if x + aside < o['w'] / 2 - .4 else x - aside if x - aside > -o['w'] / 2 + .4 else 0.; return local(o, side, o['d'] / 2 + (.03 if up else .45)), round(o['f']) % 360, o['model']
    def shown(self, ab):
        """What changes and is no piece of the kit: where it is and what it is, in one shape."""
        out = []; H = [o for o in self.placed if o['cls'] in ('house', 'mouth', 'focus') and not o.get('change')] or self.standing or self.placed; seen = collections.Counter()
        for c in self.shapes:
            if c.startswith('moored') and self.boardsof:
                o = self.boardsof; w = self.moorings(c); out.append(dict(id=c, moves=o['model'], at=ab(*w[0]), facing=w[1], on='water')) if w else self.unity.append('no other water for ' + c); continue
            if c in HUNG:
                m, up, aside = HUNG[c]; t = self.things_.get('tree') if c.startswith('cord') else None
                if t and t.get('at'): out.append(dict(id=c, model=m, at=ab(*t['at']), up=up, facing=round(t.get('facing', self.turn)) % 360)); continue
                w = self.hung(aside, up)
                if w: out.append(dict(id=c, model=m, at=ab(*w[0]), up=up, facing=w[1], of=w[2])); continue
            kind = SHOWN.get(c)
            if not kind: out.append(dict(id=c)); self.unity.append('changed, and no word yet what is seen: ' + c); continue
            word = re.sub(r'([A-Z])', r' \1', c).lower(); hit = next((self.things_[k] for k in list(self.things_) if k.lower() in word and self.things_[k].get('at')), None); q = next((self.stand[k] for k in self.stand if k.lower() in word and self.stand[k].get('at')), None); a = hit or q
            if kind in ('smoke', 'smokeOff', 'light', 'door') or not a:
                if not H: out.append(dict(id=c, kind=kind, at=ab(*self.c), up=0.)); continue
                from_ = [o for o in self.placed if not o.get('change') and ('smoke' in (o.get('points') or {}) or re.search('kiln|chimney|smoke|smelt|furnace|kitchen|forge|oven', o['model'], re.I)) and o['cls'] not in ('mark', 'prop')] if kind.startswith('smoke') else []; J = from_ or H
                o = J[seen[kind] % len(J)]; seen[kind] += 1; z = (o.get('points') or {}).get('smoke') if from_ else None
                if z: x, y = local(o, z[0], z[1]); out.append(dict(id=c, kind=kind, at=ab(x, y), up=r1(z[2] + (o.get('up') or 0.)), of=o['model'])); continue
                x, y = (o['x'], o['y']) if kind.startswith('smoke') else local(o, 0, o['d'] / 2 + (0. if kind == 'door' else .3)); up = o['h'] if kind.startswith('smoke') else 0. if kind == 'door' else 1.6
                out.append(dict(id=c, kind=kind, at=ab(x, y), up=r1(up), facing=round(o['f']) % 360, of=o['model']))
            else: out.append(dict(id=c, kind=kind, at=ab(*a['at']), up=0. if kind in ('water', 'people', 'gone', 'ground') else 1.4, **({'facing': round(a['facing']) % 360} if 'facing' in a else {})))
        return out
    def moorings(self, c):
        """Another mooring for what floats: all of it in the water, and off the bank that its name says."""
        o = self.boardsof; R = max(o['w'], o['d']) / 2 + 1; to = next((v['at'] for k, v in self.places.items() if k.split(':')[1].lower() == c[6:].lower()), None); best = None; E, N = self.at; had = self.moor_ = getattr(self, 'moor_', [])
        for d in range(int(R * 2), 640, 20):
            for i in range(24):
                x, y = way(i * 15); q = (o['x'] + x * d, o['y'] + y * d)
                if not all(self.g.wet(E + q[0] + a * R, N + q[1] + b * R) for a, b in spread(24)): continue
                bank = min((r_ for r_ in range(int(R), int(R) + 60, 4) for j in range(16) if not self.g.wet(E + q[0] + way(j * 22.5)[0] * r_, N + q[1] + way(j * 22.5)[1] * r_)), default=int(R) + 60); cost = math.dist((E + q[0], N + q[1]), to) + (bank - R) * 6 if to else abs(d - 260) - bank * 6; cost += sum(900 for a in had if math.dist(a, q) < R * 3)
                if best is None or cost < best[0]: best = (cost, q)
        if best: had.append(best[1])
        return best and (best[1], round(o['f']) % 360)
    # ---- what carries one
    def hoist(self):
        """The lift of a village in the trees: straight up beside the edge of its deck, and a step onto the boards."""
        k, head, car, name = ALOFT[self.key]['lift']; o = next(o for o in self.placed if o['model'] == head); top = o['points']['basketTop' if 'basketTop' in o['points'] else 'cageTop']; q = self.nodes[k]; b = bearing(o['x'] - q['x'], o['y'] - q['y']); e, u = way(b); d = q['r'] + self.kit.item(car)['w'] / 2 + .15; a = (q['x'] + e * d, q['y'] + u * d); s = self.free(q['x'] + e * (q['r'] - 2.2) + u * 1.9, q['y'] + u * (q['r'] - 2.2) - e * 1.9, 4, .5, False) or (q['x'], q['y']); E, N = self.at; ab = lambda w: [r2(E + w[0]), r2(N + w[1])]
        self.lines.append([a, s]); self.landing = a; h = self.upto(a); return [dict(id='lift', kind='lift', name=name, car=car, line=[ab(a), ab(a), ab(s)], up=[0, h, self.upto(s)], seconds=r1(clamp(h / 1.6, 8, 40)), back=True)]
    def carry(self):
        for d in DIG.get(self.key, []):   # down into a pit that was dug for it, and up again
            if not d.get('lift') or not self.g.file: continue
            E, N = self.at; w = d['lift']; e, u = way(w['bearing']); c = d['at']; far = d['rings'][-1][0]; ab = lambda q: [r2(E + q[0]), r2(N + q[1])]
            o = self.kit.item(w['head']); o.update(x=c[0] + e * (far + .5), y=c[1] + u * (far + .5), f=(w['bearing'] + 180) % 360, key=w['head'] + '#1', n=0, how=None, big=False, cls='part', part='ride', doors=[], zone=None, over=True); o['r'] = rect(o); self.placed.append(o)
            a = local(o, 0, w['reach']); e, u = way(w['step']); b = (c[0] + e * (far + 1.3), c[1] + u * (far + 1.3)); top = self.level(*b); low = self.plot.h(*a); self.lines.append([a, b])
            return [dict(id='lift', kind='lift', name=w['name'], car=w['car'], line=[ab(a), ab(a), ab(b)], up=[0, r1(top + .2 - low), 0], seconds=8., back=True)]
        if self.key not in RIDES or not self.g.file: return []
        kind, name, head, foot, car = RIDES[self.key]; own = self.spec.get('ride'); E, N = self.at; h = self.level; gentle = lambda q: self.plot.of(*q) == FREE and max(abs(h(q[0] + a, q[1] + b) - h(*q)) for a, b in ((1.5, 0), (-1.5, 0), (0, 1.5), (0, -1.5))) < 1. and all(off(q, o) > (4. if head else 2.2) for o in self.placed if not o.get('over'))
        near = [q for q in (self.spotof(k) for k in list(self.came)[::7]) if gentle(q)]; self.rng.shuffle(near); near = near[:260]; best = None; n = self.plot.n - 2
        def ends(a, b, up):
            low, top = (a, b) if up or kind != 'lift' else (b, a); out = []
            for end, model, q, to in ((0, head, top if kind == 'lift' else a, low if kind == 'lift' else b), (1, foot, low if kind == 'lift' else b, top if kind == 'lift' else a)):
                if not model: continue
                o = self.kit.item(model); f = bearing(to[0] - q[0], to[1] - q[1]); small = o['w'] * o['d'] < 4; o.update(f=f, key='%s#%d' % (model, end + 1), n=end, how=None, big=False, cls='part', part='ride', doors=[], zone=None); side = dict(x=q[0], y=q[1], f=f)
                o['x'], o['y'] = local(side, 0 if o['w'] > 8 or kind == 'lift' and not small else o['w'] / 2 + 1.3, -(o['d'] / 2 + .9) if o['w'] > 8 or kind == 'lift' and not small else 0.); out.append(o)
            return out
        free_ = lambda o: not any(clearance(rect(o), rect(p)) < .6 for p in self.placed if not p.get('over') and p['cls'] != 'mark')
        seated = lambda a, b, up: all(free_(o) for o in ends(a, b, up))
        for a in ([tuple(own[0])] if own else near):
            for i in range(24):
                e, u = way(i * 15)
                for d in ((10, 16, 24, 34, 46) if kind == 'lift' else (40, 60, 85) if kind == 'sled' else (22, 30, 40, 52, 66, 82)):
                    b = (a[0] + e * d, a[1] + u * d)
                    if self.bankof and self.bank(a) == self.bank(b): continue
                    if max(abs(b[0]), abs(b[1])) > n or not gentle(b): continue
                    if kind == 'lift':
                        up = h(*b) - h(*a)
                        if abs(up) < 7: continue
                        lo, hi_ = (a, b) if up > 0 else (b, a)
                        if any(h(lo[0] + (hi_[0] - lo[0]) * t / 10, lo[1] + (hi_[1] - lo[1]) * t / 10) > min(h(*a), h(*b)) + abs(up) * t / 10 + .9 for t in range(1, 10)): continue
                        score = abs(up) - d * .55
                    elif kind == 'sled':
                        hs = [h(a[0] + e * t, a[1] + u * t) for t in range(0, d + 1, 5)]; up = hs[0] - hs[-1]
                        if up < d * .09 or any(q > p + .6 for p, q in zip(hs, hs[1:])) or any(p - q > 3.2 for p, q in zip(hs, hs[1:])) or any(self.plot.of(a[0] + e * t, a[1] + u * t) != FREE or any(off((a[0] + e * t, a[1] + u * t), o) < 1.5 for o in self.placed) for t in range(0, d, 3)): continue
                        score = up + d * .1
                    else:
                        mid = [(a[0] + e * d * t / 8, a[1] + u * d * t / 8) for t in range(2, 7)]; low = min(h(*a), h(*b)); deep = sum(low - h(*q) for q in mid) / 5; wet = sum(self.plot.of(*q) == WET for q in mid)
                        if wet < 3 and deep < 3 or max(h(*q) for q in mid) > low + 1.5 or abs(h(*a) - h(*b)) > d * .25: continue
                        score = min(deep, 12) + wet * 3 - abs(d - 40) * .12
                    if head and (not best or score > best[0]) and not seated(a, b, h(*a) <= h(*b)): score -= 100   # what stands at its two ends has to fit as well
                    if not best or score > best[0]: best = (score, a, b, e, u, d)
        if not best: self.unity.append('no ground near for its %s: %s' % (kind, 'no drop of 7 m that can be stood at both above and below' if kind == 'lift' else 'no even slope' if kind == 'sled' else 'nothing to cross between two level banks')); return []
        _, a, b, e, u, d = best; ab = lambda q: [r2(E + q[0]), r2(N + q[1])]; ride = dict(id=kind, kind=kind, name=name, **({'car': car} if car else {}))
        if kind == 'lift':
            if h(*a) > h(*b): a, b = b, a
            top = h(*b) - h(*a); k = 1 - 2.4 / d if head else .97; m = (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); ride.update(line=[ab(a), ab(m), ab(b)], up=[0, r1(max(.4, h(*b) + .3 - h(*m))), 0], seconds=r1(clamp((top + d) / 1.8, 8, 40)), back=True)
        elif kind == 'sled': k = max(2, d // 12); ride.update(line=[ab((a[0] + e * d * t / k, a[1] + u * d * t / k)) for t in range(k + 1)], up=[0] * (k + 1), seconds=r1(d / 6.5), back=False)
        else:
            q = [(a[0] + e * d * t / 4, a[1] + u * d * t / 4) for t in range(5)]; ride.update(line=[ab(p) for p in q], up=[0] + [r1(max(.6, h(*a) + (h(*b) - h(*a)) * t / 4 + .8 - h(*q[t]))) for t in (1, 2, 3)] + [0], seconds=r1(clamp(d / 2.6, 9, 40)), back=True)
        for o in ends(a, b, True):
            if not free_(o): self.unity.append('no room for %s at the end of its ride: it is over something' % o['model']); continue
            o['r'] = rect(o); self.placed.append(o)
        self.lines.append([a, b]); more = []
        if self.key == 'twinRopes':   # two ropes, side by side
            for off_ in (12, -12, 16, -16, 20, -20):
                q = [(p[0] - u * off_, p[1] + e * off_) for p in (a, b)]
                if all(self.plot.of(*z) == FREE for z in q) and all(off(z, o) > 2.5 for z in q for o in self.placed if not o.get('over')):
                    second = dict(ride, id='cable2', car='twinFerryWest', line=[[r2(z[0] - u * off_), r2(z[1] + e * off_)] for z in ride['line']]); more = [second]; self.lines.append(q); break
        return [ride] + more
    def reserve(self):
        """The things and the marks are found first, so that nobody is stood upon them."""
        self.things_, self.marks_, self.said = {}, {}, []; self.rows, self.sitters, self.whois, self.roadside = {}, [], {}, set(); E, N = self.at; told = self.spec.get('things', {}); used = collections.Counter()
        def match(text):
            for pat, models in KEYS:
                if re.search(r'(?<![a-z])' + '(?:%s)' % pat, text.lower()):
                    L = [o for o in self.placed + self.standing if re.search(models, o['model']) or re.search(pat, o.get('what', '').lower()) and o['kit'] == 'missing']
                    if L: L.sort(key=lambda o: (used[o['key']], o['key'])); used[L[0]['key']] += 1; return L[0]
            return None
        self.match = match
        for i, t in enumerate(self.spot['things'] if self.spot else []):
            if t['id'] in told: self.things_[t['id']] = given(told[t['id']]); continue
            if t['id'] in self.inside: self.things_[t['id']] = dict(inside=self.key); continue
            q = self.told_at(t['id']) or self.pointed(t['id'])
            if q: self.things_[t['id']] = dict({'reach': 2.4}, **q); self.taken.append(q['at']); self.dots.append((*q['at'], 't')); continue
            o = match(t['id'] + ' ') or match(t['name']); q = None
            if o: s = local(o, 0, o['d'] / 2 + .9); q = self.free(*s, 6, .5, False)
            if not q and self.town: q = (self.before(t['name'], i + 2) or {}).get('at'); q and self.said.append('%s (%s)' % (t['id'], t['name']))
            if not q: b = self.turn + 90 + i * 137; x, y = way(b); r = self.open[2] * .7 + 2; q = self.free(self.c[0] + self.open[0] + x * r, self.c[1] + self.open[1] + y * r, 25, 1.5, False); self.said.append('%s (%s)' % (t['id'], t['name']))
            if not q: self.wrong.append('no spot for the thing %s' % t['id']); continue
            self.things_[t['id']] = dict(at=q, reach=2.2, **({'on': o['key']} if o else {}), **({'facing': self.view(q)} if t.get('seat') else {})); self.taken.append(q); self.dots.append((*q, 't'))
        other = {v['site']: v for v in self.places.values() if v.get('site') and v['land'] == self.p['land'] and v['id'] != self.id}; other.update({k.split(':')[1]: v for k, v in self.places.items() if v['land'] == self.p['land'] and k != self.id}); self.other = other; self.later = []; self.hide = []; self.markall(self.tasks)
    def markall(self, tasks):
        E, N = self.at; told = self.spec.get('marks', {}); names = {s['id'] for s in (self.spot['people'] if self.spot else [])}; match, other = self.match, self.other
        for t in tasks:
            short = t['id'].split('.', 1)[1]
            for part in t.get('parts', []):
                if part.get('is') != 'marks': continue
                last = None; spoilt = part.get('spoilt') or {}; ms = part['marks']; long = t['id'].split(':', 1)[1]; course = self.course(long, ms, part.get('within')) if long in COURSES else {}; turn = self.rng.random() * 360; run_ = self.onfoot(t); many = [m for m in ms if run_ or not m.get('after')]   # `after` is a wait: on a course one waits at the next mark, else it is the same spot again
                for i, m in enumerate(ms):
                    key = m['id']; full = '%s.%s' % (short, key); had = self.marks_.get(key); own = told.get(full) or told.get(key)
                    if own: v = given(own)
                    elif key in self.inside: v = dict(inside=self.key, **({'by': self.inby[key]} if key in self.inby else {}))
                    elif key in course and not had: v = course[key]
                    elif had and (run_ or not m.get('after') or last != key): last = key; continue   # another task has laid it: it stays there
                    elif m.get('after') and last and not run_: v = {k: x for k, x in self.marks_[last].items() if k not in ('ring', 'wait')}; v['leave'] = 3 if set(spoilt) & STILL else 6
                    elif not had and AT.get(self.key, {}).get(key, '').startswith('who '): self.later.append(key); self.whois[key] = AT[self.key][key][4:]; v = dict(at=None, reach=2.4, who=self.whois[key])
                    elif not had and key not in self.things_ and self.told_at(key): v = self.told_at(key)
                    elif key in self.things_: v = {k: x for k, x in self.things_[key].items() if k in ('at', 'reach', 'room', 'up', 'z', 'on')}
                    elif key in names: self.later.append(key); v = dict(at=None, reach=2.4, who=key)
                    elif not had and self.pointed(key): v = dict(self.pointed(key), reach=2.4)
                    elif key in other: o = self.g.clear(other[key]['at']); v = dict(at=(o[0] - E, o[1] - N), reach=8, away=other[key]['id'])
                    else: v = self.mark(key, m, match, other, i, len(many), turn)
                    if v is None and self.beside_: v = self.beside_(t['id'])   # no room by its own name: near whoever asks for it
                    if v is None: self.wrong.append('no spot for the mark %s' % full); continue
                    if m.get('after') and not last and not run_: v['leave'] = 12
                    if 'left' in spoilt and i == 0 and not v.get('away'): v['leave'] = 12
                    self.marks_[key] = v; last = key
                    if v.get('leave') and v.get('at') and not v.get('away') and 'facing' not in v: v['facing'] = self.view(v['at'])
                    if v.get('at') and not v.get('away'): self.dots.append((*v['at'], 'm')); self.marktaken.append(v['at'])
                first = next((self.marks_[m['id']] for m in ms if m['id'] in self.marks_ and self.marks_[m['id']].get('at')), None)
                for w in spoilt:
                    if w in SEEN: self.outs.setdefault(w, None); self.hide.append((t, [m['id'] for m in ms]))
                    elif (w in KEEPS or w in FALLS) and first and not first.get('up'): self.outs.setdefault(w, first['at'])
                    n = WRONGS.get('%s %s' % (long, w))
                    if n: self.wrongs(short, w, n, [self.marks_[m['id']]['at'] for m in ms if m['id'] in self.marks_ and self.marks_[m['id']].get('at')])
        for t in tasks:   # what is done against the clock lies as near together as can be run
            for part in t.get('parts', []):
                if part.get('within') and part['is'] == 'marks': self.nearer(t['id'].split(':', 1)[1], part)
        for t in tasks: self.spread(t)
        hours = collections.defaultdict(set)
        for t in self.tasks:
            for part in t.get('parts', []):
                for m in part.get('marks') or []: hours[m['id']].add(tuple(m['hours']) if m.get('hours') else None)
        for k, h in hours.items():   # one can sit there until it is time, unless something else is done there at any hour
            if k in self.marks_ and len(h) == 1 and None not in h: self.marks_[k]['wait'] = list(h)[0][0]; self.marks_[k].get('at') and not self.marks_[k].get('away') and self.marks_[k].setdefault('facing', self.view(self.marks_[k]['at']))
        for t in tasks:
            for part in t.get('parts', []):
                if part.get('within') and part['is'] == 'marks':
                    q = [self.marks_[m['id']]['at'] for m in part['marks'] if self.marks_.get(m['id'], {}).get('at')]; far = sum(math.dist(a, b) for a, b in zip(q, q[1:])); fast = COURSES.get(t['id'].split(':', 1)[1], 4.6)
                    if far * 1.2 / fast > part['within']: self.unity.append('%s: %d m in %d seconds is too far' % (t['id'].split('.', 1)[1], far, part['within']))
    def mark(self, key, m, match, other, i, n, turn):
        R = max(4., min(self.foot * .85, self.p['reach'] - 2)); word = re.sub(r'\d+$', '', key).lower(); num = key != word and not re.search(r'\d', word); c = self.c
        free = lambda x, y, far=30.: next((q for room in (3., 1.8, 1.) for q in [self.freemark(x, y, far, room)] if q), None)
        if word in WHERE: x, y = way(WHERE[word]); q = free(c[0] + x * R, c[1] + y * R); return q and dict(at=q, reach=1.8)
        if word in ('gate', 'way', 'entrance', 'lane', 'road', 'path', 'arrive', 'morning'): q = free(*self.spotat(0, self.foot * .9)); return q and dict(at=q, reach=4)
        if word in ('middle', 'centre', 'yard', 'court', 'ring'): q = free(c[0] + self.open[0], c[1] + self.open[1]); return q and dict(at=q, reach=1.8)
        if word in ('hall', 'house', 'home', 'inn', 'door'):
            H = self.by['house']
            if H and H[0] in self.placed: q = free(*local(H[0], 0, H[0]['d'] / 2 + 1.2)); return q and dict(at=q, reach=3)
        if WATER_WORDS.search(re.sub(r'([A-Z])', r' \1', key)) and self.shore is not None:
            x, y = way(self.shore + (i - n / 2) * 24); r = max(2., getattr(self, 'waterside', 6.) - 1.5); q = free(c[0] + x * r, c[1] + y * r); return q and dict(at=q, reach=4, find='the water’s edge')
        o = match(re.sub(r'([A-Z])', r' \1', key))
        if o and not (num and n > 4):
            if o['model'] in ('scriptureTower', 'watchTower', 'drumTower', 'stockadeTower') and re.search('top|up|roof', key): return dict(at=(o['x'], o['y']), reach=2, up=r1(o['h']))
            s = local(o, 0, o['d'] / 2 + 1.); q = free(*s, 8.)
            if q: return dict(at=q, reach=1.8)
        if self.p['reach'] >= 70 and not self.town and not self.sunk:   # a wide place is walked: what is looked for lies about in it
            e = min(self.p['reach'] * .5, 60 if n > 2 else 34); x, y = way(turn + i * 360 / max(1, n)); q = self.farspot(c[0] + x * e, c[1] + y * e)
            if q: self.used.append(key); return dict(at=q, reach=2.2)
        x, y = way(turn + i * 360 / max(1, n)); r = R * (.95 if n > 3 else .7); q = free(c[0] + x * r, c[1] + y * r); self.used.append(key); return q and dict(at=q, reach=1.8)
    def widen(self):
        if self.wide is None: self.wide = Country(self.g, self.at, self.start, min(self.p['reach'], 200) + 50, [o for o in self.placed if o['big']], True)
    def farspot(self, x, y, room=5.):
        """A spot beyond the houses, on firm ground that can be walked to from them."""
        self.widen()
        for r in range(0, 44, 3):
            for i in range(max(1, r)):
                e, u = way(i * 360 / max(1, r)); q = (round(x + e * r, 1), round(y + u * r, 1))
                if all(self.plot.of(q[0] + a, q[1] + b) == FREE for a in (-1.5, 0, 1.5) for b in (-1.5, 0, 1.5)) and self.wide.reaches(q) < 9e8 and all(off(q, o) > 1.2 for o in self.placed) and all(math.dist(q, t) > room for t in self.marktaken) and math.hypot(*q) < self.p['reach']: return q
        return None
    def nearer(self, long, part):
        ids = [m['id'] for m in part['marks'] if self.marks_.get(m['id'], {}).get('at')]; fast = COURSES.get(long, 4.6); far = lambda: sum(math.dist(self.marks_[a]['at'], self.marks_[b]['at']) for a, b in zip(ids, ids[1:]))
        for _ in range(4):
            f, own = far(), [k for k in dict.fromkeys(ids) if k not in self.things_ and not any(self.marks_[k].get(x) for x in ('who', 'away', 'up', 'on')) and k not in self.spec.get('marks', {})]
            if f * 1.2 / fast <= part['within'] * .92 or not own: return
            k = clamp(part['within'] * .75 * fast / 1.2 / f, .3, .85); still = [self.marks_[i]['at'] for i in ids if i not in own]; q = still or [self.marks_[i]['at'] for i in own]; c = (sum(p[0] for p in q) / len(q), sum(p[1] for p in q) / len(q))
            for i in own:
                old = self.marks_[i]['at']; x, y = c[0] + (old[0] - c[0]) * k, c[1] + (old[1] - c[1]) * k; old in self.marktaken and self.marktaken.remove(old)
                new = self.freemark(x, y, 12, 3.) or (None if self.sunk else self.farspot(x, y, 3.)) or old; self.marktaken.append(new)
                for v in self.marks_.values():
                    if v.get('at') == old and not v.get('who'): v['at'] = new
                self.dots = [(*new, d[2]) if d[2] == 'm' and d[:2] == tuple(old) else d for d in self.dots]
    def onfoot(self, t): return bool(t.get('course')) and not t['course'].get('hand')
    def close(self, t):
        """Marks of a course on foot that are as good as one: nearer than four metres."""
        ids = [k for q in t.get('parts', []) if q.get('is') == 'marks' for k in dict.fromkeys(m['id'] for m in q['marks']) if self.marks_.get(k, {}).get('at') and not self.marks_[k].get('away')] if self.onfoot(t) else []
        up = lambda k: self.marks_[k].get('z') or self.marks_[k].get('up') or 0
        return [(a, b) for i, a in enumerate(ids) for b in ids[i + 1:] if math.dist((*self.marks_[a]['at'], up(a)), (*self.marks_[b]['at'], up(b))) < 3.95]
    def spread(self, t):
        """The later of two that are too near goes to the next free spot that is clear of all of them."""
        for _ in range(3):
            for a, b in self.close(t):
                if (a, b) not in self.close(t): continue
                v = next((k for k in (b, a) if k not in self.spec.get('marks', {}) and not any(self.marks_[k].get(x) for x in ('who', 'up', 'on', 'z'))), None)
                if not v: continue
                rest = [self.marks_[m['id']]['at'] for q in t['parts'] for m in q.get('marks') or [] if m['id'] != v and self.marks_.get(m['id'], {}).get('at')]; x, y = self.marks_[v]['at']
                new = next(((x + e * r, y + u * r) for r in range(1, 40) for i in range(max(8, r * 3)) for e, u in [way(i * 360 / max(8, r * 3))] if all(math.dist((x + e * r, y + u * r), p) >= 4.2 for p in rest) and self.freemark(x + e * r, y + u * r, .4, .1) and math.hypot(x + e * r, y + u * r) < self.p['reach'] - 1), None)
                if new: self.marks_[v] = {**self.marks_[v], 'at': tuple(r1(c) for c in new)}; self.dots.append((*self.marks_[v]['at'], 'm')); self.marktaken.append(self.marks_[v]['at'])
    def view(self, q):
        """Which way one looks who sits there: over the water, down the slope, or at what stands in the middle."""
        if self.shore is not None: return round(self.shore) % 360
        if self.lie[0] > .06: return round(self.down) % 360
        c = (self.c[0] + self.open[0], self.c[1] + self.open[1]); return round(bearing(c[0] - q[0], c[1] - q[1]) if math.dist(c, q) > 1 else self.turn) % 360
    def course(self, short, ms, within):
        """A round of hoops: as wide as can be gone round in the time, a little less than flat out."""
        ms = [m for m in ms if m['id'] not in self.marks_]; n = len(ms); fast = COURSES[short]; out = {}; R = min(self.p['reach'] - 4, (within or 60) * fast * .62 / 6.28 * n / max(1, n - 1)); R = max(R, 7.)
        for i, m in enumerate(ms):
            x, y = way(self.turn + 20 + i * 330 / n); e = R * (1 + .18 * (-1) ** i); q = None if self.sunk else self.afloat(self.c[0] + x * e, self.c[1] + y * e) if short.startswith('ninePaddle') and self.shore is not None else self.farspot(self.c[0] + x * e, self.c[1] + y * e)
            if q: out[m['id']] = dict(at=q, reach=3.5 if fast > 4.8 else 2.4, ring=True)
        return out
    def afloat(self, x, y):
        """The same on the water, for a race of boats: off the bank, towards the open."""
        w = way(self.shore); d = getattr(self, 'waterside', 10) + 34; x, y = self.c[0] + w[0] * d + (x - self.c[0]) * .5, self.c[1] + w[1] * d + (y - self.c[1]) * .5
        for r in range(0, 60, 4):
            for i in range(max(1, r)):
                e, u = way(i * 360 / max(1, r)); q = (round(x + e * r, 1), round(y + u * r, 1))
                if all(self.g.wet(self.at[0] + q[0] + a, self.at[1] + q[1] + b) for a in (-3, 0, 3) for b in (-3, 0, 3)) and all(math.dist(q, t) > 9 for t in self.marktaken): self.onwater.add(q); return q
        return None
    def wrongs(self, short, word, n, right):
        """What looks like a right one and is not, among them; or ground that may not be trodden on, between two of them."""
        if not right: return
        zone = n == 'zone'; k = 1 if zone else n
        for i in range(k):
            key = word if k == 1 else '%s%d' % (word, i + 1)
            if key in self.marks_: key = 'not' + key[0].upper() + key[1:]
            q = None; pairs = sorted(((abs(math.dist(a, b) - 14), a, b) for j, a in enumerate(right) for b in right[j + 1:] if math.dist(a, b) > (8 if zone else 3.2)), key=lambda p: p[0]); reach = 1.8
            for _, a, b in pairs[i:] + pairs[:i]:
                x, y = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; reach = min(4., math.dist(a, b) * .22) if zone else 1.8
                for room in ((reach + 2.6,) if zone else (3.2, 2.)):
                    q = self.freemark(x, y, 4 if zone else 9, room) or self.farspot(x, y, room)
                    if q: break
                if q: break
            if not q and not zone: a = right[i % len(right)]; q = self.freemark(a[0] + 3, a[1] + 3, 12, 2.)
            if not q: self.unity.append('no room for the wrong one of %s (%s)' % (short, word)); continue
            self.marks_[key] = dict(at=q, reach=r1(reach), wrong=word, **({'zone': True} if zone else {})); self.marktaken.append(q); self.dots.append((*q, 'x'))
    def freemark(self, x, y, far, room):
        t, self.taken = self.taken, self.marktaken
        try: return self.free(x, y, far, room, False)
        finally: self.taken = t

    # ---- all of it, in order
    def run(self):
        self.dots, self.marktaken, self.taken = [], [], []; self.onwater = set(); self.lines = []; self.town = bool(self.p.get('town')); self.rides = []; self.gather(); self.plot = Plot(self.g, self.at, min(220, max(self.p['reach'], self.size, self.spec.get('over', 0))) + 40); self.plot.isles() if self.key in BANKS else None; self.outs = {}; self.wide = None; self.middle(); self.firm(); self.arrange(); self.levels(); self.unfold(); self.stands_already(); self.boards(); self.rides = self.hoist() if self.nodes else self.carry(); P, crowd = self.people_after(); self.days = self.events(); self.second(P)
        reach = max([math.hypot(*q) for o in self.placed if o['cls'] != 'mark' for q in o['r']] + [math.dist((0, 0), q[:2]) for q in self.dots if q[:2] not in self.onwater] + [0]) + .5
        says = max(self.p['reach'], self.p.get('says', 0))   # laid out within the first number, so that the place does not grow with each run
        if reach > says + .6: self.flag('reach must be %d (it is %d)' % (math.ceil(reach), says))
        self.need = math.ceil(reach) if reach > says + .6 else says; self.check(); self.words(); return self.emit(P, crowd)
    def people_after(self):
        P, crowd = self.people(); self.outs = {k: v for k, v in self.outs.items() if v}
        for key in self.later:
            s = self.stand.get(self.whois.get(key, key))
            if s and s.get('inside'): self.marks_[key] = dict(inside=self.key, who=key)
            elif s: q = s.get('at') or s['walk'][0]; self.marks_[key].update(at=q)
            else: self.wrong.append('the mark %s is a person who has no spot' % key); self.marks_.pop(key)
        return P, crowd
    def second(self, P):
        """The second layer (src/steam/spots/more, docs/world-plan/improve/HOW.md): who and what came later stands beside whom or what its writer named,
        and the marks of its tasks are found as any others are. What was laid out before is not moved by it."""
        M = self.more
        if not M or not self.spot: return
        folk, things = M.get('newPeople') or [], M.get('newThings') or []; todo = [('p', x) for x in folk] + [('t', x) for x in things]; tasks = M.get('tasks') or []; gone = {c['id']: None for c in M.get('changed') or []}
        self.taken += [v['at'] for v in list(self.things_.values()) + list(self.marks_.values()) if v.get('at') and not v.get('away')] + [d[:2] for d in self.dots]
        def ref(i):
            """Where that is: a spot, `inside`, or nothing yet."""
            v = self.things_.get(i) or self.stand.get(i) or self.marks_.get(i)
            if v is None: o = next((o for o in self.placed if o.get('change') == i), None); return o and dict(at=local(o, 0, o['d'] / 2 + .5))
            return v if v.get('inside') or v.get('room') else dict(v, at=v['at']) if v.get('at') else dict(v, at=v['walk'][0]) if v.get('walk') else None
        def beside(r, far, room):
            x, y = r['at']; keep = {k: r[k] for k in ('up', 'z') if r.get(k)}
            if self.nodes or keep:   # on a deck, or up on something: within arm's reach
                for d in (.9, 1.3, 1.8):
                    for i in range(12):
                        e, u = way(self.turn + 90 + i * 30); q = (x + e * d, y + u * d)
                        if self.gets(*q, .3) and all(math.dist(q, z) > .75 for z in self.taken): return dict(at=q, **keep)
                return dict(at=(x + .6, y), **keep)
            if r['at'] in self.onwater: q = self.bankspot('any') if self.shore is not None else None; return dict(at=self.free(*q, 12, room) or q) if q else dict(at=r['at'])
            q = self.free(x, y, far, room) or self.free(x, y, far * 2.5, room * .7, False); return q and dict(at=q)
        def lay_(kind, x, r):
            i = x['id']
            if r and (r.get('inside') or r.get('room')):
                w = {k: r[k] for k in ('inside', 'room') if r.get(k)}; self.inby[i] = x['by']; self.inside.add(i) if r.get('inside') else None
                if kind == 't': self.things_[i] = dict(w, by=x['by'])
                else: self.stand[i] = dict(w); P.append(dict(id=i, name=x['name'], look=x['look'], day=[dict(hours=x.get('hours') or [0, 24], **w, by=x['by'], does='stands')]))
                return
            own = self.spec.get('later', {}).get(i); q = dict(at=tuple(own[:2])) if own else beside(r, 7., 1.1 if kind == 'p' else .95) if r else None
            if not q: q = self.free(*self.c, 40, 1.2, False); q = q and dict(at=q); self.unity.append('second layer: nothing is known of %s, so %s stands in the middle' % (x.get('by'), i))
            if not q: self.wrong.append('second layer: no spot for %s' % i); return
            self.taken.append(q['at']); look = dict(facing=round(bearing(r['at'][0] - q['at'][0], r['at'][1] - q['at'][1])) % 360) if r and math.dist(r['at'], q['at']) > .3 else dict(facing=self.view(q['at']))
            if kind == 't': self.things_[i] = dict(q, reach=2.2, **(look if x.get('seat') else {})); self.dots.append((*q['at'], 't')); return
            a, b = x.get('hours') or [6., 21.5]; first = dict(q, facing=(look['facing'] + 180) % 360 if x['by'] in self.things_ else look['facing'], does='stands'); self.stand[i] = first; day = [dict(hours=[a, b], **self.neat(first))]
            if self.rooms and (b - a) % 24: day.append(dict(hours=[b, a], room=list(self.rooms)[len(P) % len(self.rooms)], does='sleeps'))
            P.append(dict(id=i, name=x['name'], look=x['look'], day=day)); self.dots.append((*q['at'], 'p'))
        known = set()
        def go(last=False):
            for k, x in list(todo):
                r = ref(x.get('by'))
                if r or last: lay_(k, x, r); todo.remove((k, x))
        new = {m['id'] for t in tasks for q in t.get('parts', []) for m in q.get('marks') or []} - set(self.marks_)
        go(); go(); go()
        giver = {o: x['id'] for x in things + folk for o in x.get('offers') or []}
        for w in ('people', 'things'):   # those who were there already offer some of it too
            for i, x in (M.get(w) or {}).items():
                for o in x.get('offers') or []: giver.setdefault(o, i)
        deep = self.kit.caverns.get(self.key) or set()
        for t in tasks:
            r = ref(giver.get(t['id'])); who = giver.get(t['id'])
            for q in t.get('parts', []):
                for m in q.get('marks') or []:
                    if m['id'] in new and m['id'] not in self.things_ and (m['id'] in deep or r and r.get('inside')): self.inside.add(m['id']); m['id'] in deep or self.inby.setdefault(m['id'], who)
        said, used = len(self.said), list(self.used); self.spot = {**self.spot, 'people': self.spot['people'] + folk, 'things': self.spot['things'] + things}; self.tasks = self.tasks + tasks; self.hide, self.later = [], []
        def near(task):
            r = ref(giver.get(task)); q = r and r.get('at') and beside(r, 9., .7); return q and dict(q, reach=1.8)
        self.beside_ = near; self.markall(tasks)
        go(); go(True)
        for key in self.later:
            s = self.stand.get(self.whois.get(key, key))
            if s and s.get('inside'): self.marks_[key] = dict(inside=self.key, who=key)
            elif s and (s.get('at') or s.get('walk')): self.marks_[key].update(at=s.get('at') or s['walk'][0])
            else: self.wrong.append('second layer: the mark %s is a person who has no spot' % key); self.marks_.pop(key)
        for w in [k for k, v in self.outs.items() if not v]:   # somebody has to be there to see it, and those who are looked at the marks that were there before them
            self.outs[w] = self.free(*self.spotat(0, self.foot * .95), 14, .5, False) or self.start
        for s in folk if self.hide else []:   # guards that came later keep watch over what came later
            q = next((q for q in P if q['id'] == s['id']), None)
            if q and GUARDS.search(s['who']) and s['id'] not in self.inside: self.watch.add(s['id']); self.eyes(s, q['day'], None)
        for i, L in self.spec.get('rounds', {}).items():   # a patrol: on foot from mark to mark and round again, the second man some steps behind the first
            q = next((q for q in P if q['id'] == i), None); L = [self.marks_[k]['at'] for k in L]; legs = [self.route(a, b) for a, b in zip(L, L[1:] + L[:1])]
            if not q or not all(legs): self.wrong.append('by hand: no way round for %s' % i); continue
            way_ = [p for g in legs for p in g[:-1]]; back = list(self.spec['rounds']).index(i) * 5.; n = len(way_)
            while back > 0:
                a, b = way_[-1], way_[0]; d = math.dist(a, b)
                if d > back: way_.insert(0, (b[0] + (a[0] - b[0]) * back / d, b[1] + (a[1] - b[1]) * back / d)); back = 0
                else: way_.insert(0, way_.pop()); back -= d
            d = q['day'][0]; d.pop('at', None); d.pop('facing', None); d['walk'] = [[r2(self.at[0] + x), r2(self.at[1] + y)] for x, y in way_ + way_[:1]]
        if self.hide and not self.watch and not self.spec.get('eyes') and not any(d.get('does') == 'watches' for L in self.spec.get('turns', {}).values() for d in L): self.unity.append('second layer: nobody keeps watch here, so being seen never comes true: ' + ', '.join(sorted({t['id'].split('.', 1)[1] for t, _ in self.hide})))
        for c in M.get('changed') or []: self.comes(c, ref(c.get('by')) or ref(c['id']))
        lost = sorted(k for k, v in self.inby.items() if k in new and k in self.marks_)
        if lost: self.unity.append('second layer: marks inside with no spot of their own in the cavern, so each lies beside `by`: ' + ', '.join(lost))
    def comes(self, c, r):
        """A thing that comes or goes by what was done, beside what its writer named."""
        i, m = c['id'], c.get('model')
        if i in TOLD: return
        if r and (r.get('inside') or r.get('room')): self.below.append({'id': i, **({'model': m} if m else {'kind': SHOWN.get(i, 'small')}), **{k: r[k] for k in ('inside', 'room') if r.get(k)}, 'by': c.get('by'), **({'up': ON_WALL[m]} if m in ON_WALL else {})}); return
        at = r['at'] if r else self.c
        if SHOWN.get(i) in ('steam', 'crane', 'calves'): m = wants = None
        elif m and m not in self.kit.v and m not in self.kit.coming: self.unity.append('second layer: %s wants the piece %s, which the kit has not got' % (i, m)); m = None; wants = c['model']
        else: wants = None
        if m in ON_WALL:
            w = self.hung(0., ON_WALL[m])
            if w: self.added.append(dict(id=i, model=m, at=w[0], up=ON_WALL[m], facing=w[1], of=w[2])); return
        if m and r and r.get('up'):   # up on a deck: beside it, on the same boards
            e, u = way(self.turn + 90 + len(self.added) * 70); self.added.append(dict(id=i, model=m, at=(at[0] + e * 1.3, at[1] + u * 1.3), up=r['up'], facing=round(self.turn) % 360)); return
        if not m:
            kind = SHOWN.get(i) or next((k for pat, k in (('smoke', 'smoke'), ('light|lamp|lantern|lit', 'light'), ('door|gate|open', 'door'), ('gone|empty|taken', 'gone'), ('water|pool|wet', 'water')) if re.search(pat, i, re.I)), 'small')
            if kind in ('steam', 'crane', 'calves'): at = tuple(self.spec.get('later', {}).get(i, at)[:2])   # steam as the pools have it, and beasts with the wild ones' bodies (Changed.cs)
            self.added.append(dict(id=i, kind=kind, at=at, up=0.4 if kind == 'steam' else 0. if kind in ('water', 'gone', 'door', 'crane', 'calves') else 1.4, **({'wants': wants} if wants else {}))); return
        o = self.kit.item(m); half = size(o); water = m in WANTS_WATER; keep = [d[:2] for d in self.dots]; best = None; own = self.spec.get('later', {}).get(i)
        if own: best = (tuple(own[:2]), own[2]); z = dict(x=own[0], y=own[1], f=own[2], w=o['w'], d=o['d']); hit = [p['key'] for p in self.placed if p['cls'] != 'mark' and not p.get('over') and clearance(rect(z), rect(p)) < .1]; self.wrong.append('by hand: %s stands in %s' % (i, ', '.join(hit))) if hit and len(own) < 4 else None
        for d, far in [(d, far) for far in (0, 6) for d in frange(half + .5, half + 14, .7)] if not own else ():   # inside its reach if that can be
            for k in range(16):
                e, u = way(self.turn + 90 + k * 22.5); q = (at[0] + e * d, at[1] + u * d); f = bearing(at[0] - q[0], at[1] - q[1]); z = dict(x=q[0], y=q[1], f=f, w=o['w'], d=o['d']); on = self.plot.of(*q)
                if on != (WET if water else FREE) and not (self.nodes and self.gets(*q, .3)) or math.hypot(*q) + half > self.p['reach'] + (far if far > 0 else .5): continue
                R = rect(z)
                if any(math.dist(q, a) < half + .5 for a in keep) or any(clearance(R, rect(p)) < .35 for p in self.placed if p['cls'] != 'mark' and math.dist(q, (p['x'], p['y'])) < half + size(p) + 1): continue
                if any(p['doors'] and off(local(p, max(p['doors'], key=lambda v: v[1])[0], p['d'] / 2 + 1.2), z) < .9 for p in self.placed): continue
                if not water and not self.nodes and max(abs(self.level(*a) - self.level(*q)) for a in R) > .8: continue
                best = (q, f); break
            if best: break
        if not best: self.unity.append('second layer: no room near %s for %s (%s)' % (c.get('by'), i, m)); self.added.append(dict(id=i, model=m, at=at, facing=round(self.turn) % 360)); return
        o.update(x=best[0][0], y=best[0][1], f=best[1], key='changed ' + i, n=0, change=i, kit='changed', cls='part', part='second', doors=[], front=False, big=False, how=None, zone=None, over=True, **({'up': own[3]} if own and len(own) > 3 else {'up': ON_WALL[m]} if m in ON_WALL else {})); o['r'] = rect(o); self.placed.append(o)
    def words(self):
        """What is worth saying of it, and what only Unity can tell."""
        U = self.unity; how = self.p['access']; how = how.get('is', how) if isinstance(how, dict) else how
        if not self.g.file: self.flag('the ground is not known')
        if self.cut and not self.sunk: self.flag('its way in is cut off by steep ground or water: it wants steps, or another side to come from')
        if self.nowhere: self.flag('IMPOSSIBLE as it is: the land has no ground tile here')
        if self.lie[0] > .3 and self.by['house']: self.flag('steep: one in %.1f across the whole of it' % (1 / self.lie[0]))
        elif self.lie[2] > 9 and not self.pads and self.by['house']: self.flag('the ground falls %.0f m across it' % self.lie[2])
        if self.islet: self.flag('all water here: an islet of %d m is heaped up for it' % (self.islet['r'] * 2))
        if self.dry and self.key in DRY: self.unity.append('no water here, and none is meant: ' + DRY[self.key])
        elif self.dry:
            w = self.water_at(); self.flag('no water near enough for %s, so it lies ashore: %s' % (', '.join(sorted({o['model'] for o in self.dry})), 'the nearest is %d m off, bearing %d' % w if w else 'none within 400 m'))
        if self.g.file and not self.lane and not self.sunk: U.append('no way on foot from any road within 460 m was found: by boat, by flight, or Unity knows better')
        if self.apart and not self.sunk: U.append('water on every side, further than a boardwalk goes')
        if self.said: U.append('things with nothing at their spot to be seen: ' + ', '.join(self.said))
        if self.decks:
            have = sum(self.decks.values()); want = sum(math.ceil(sum(math.dist(a, b) for a, b in zip(q, q[1:])) / 4) for q in self.walks)
            if not self.walks and self.boardsof: pass
            elif not self.walks: self.straight(have); U.append('its %d boardwalk pieces are one walk along the way in: nothing stood in water that needed them' % have)
            elif abs(have - want) > max(2, have * .4): U.append('the boardwalk wants %d pieces; places.json has %d' % (want, have))
        if self.used: U.append('marks with no thing to be at, set by the script: ' + ', '.join(sorted(set(self.used))))
        late = {o['model'] for o in self.placed if o['kit'] == 'missing'}; known = {m for m in late if m in self.kit.coming and m not in self.kit.guessed}
        if known: U.append('not in the kit list yet, sizes from the model or its script: ' + ', '.join(sorted(known)))
        if late - known: U.append('not built yet, sizes guessed: ' + ', '.join(sorted(late - known)))
        if self.key in HELD: U.append('to be shown by Unity on what stands there: ' + HELD[self.key])
        if self.p.get('moved'): U.append('it lies ' + self.p['moved'])
        if not self.spot and not self.tasks: U.append('nobody has written its people or its tasks yet: run the land again when they have')
    def water_at(self):
        for r in range(4, 400, 4):
            n = int(r * 1.2) + 1
            for i in range(n):
                x, y = way(i * 360 / n)
                if self.g.file and self.g.wet(self.at[0] + x * r, self.at[1] + y * r): return r, i * 360 / n
    def straight(self, n):
        L = min(n * 4., 48.); a = self.spotat(0, self.foot * .5 + 1); b = self.spotat(1.5, self.foot * .5 + 1 + L / 2); c = self.spotat(0, self.foot * .5 + 1 + L)
        if all(self.plot.of(*q) != BUILT for q in (a, b, c)) and not any(off(q, o) < 1.4 for q in (a, b, c) for o in self.placed): self.walks.append([a, b, c])
    def check(self):
        """What must hold, looked at afresh and not trusted to whatever placed it."""
        A = self.placed; W = self.wrong
        for o in self.lost: W.append('no room for %s' % o['key'])
        for i, a in enumerate(A):
            for b in A[i + 1:]:
                if a.get('over') or b.get('over') or self.boardsof in (a, b) or a.get('part') and (a['part'] == b.get('part') or a['part'] == b['key']) or b.get('part') == a['key']: continue
                if a['cls'] == b['cls'] == 'wall' or {a['cls'], b['cls']} == {'wall', 'gate'} or math.hypot(a['x'] - b['x'], a['y'] - b['y']) > size(a) + size(b) + 2: continue
                d = clearance(rect(a), rect(b)); g = .85 if a['cls'] == b['cls'] == 'bed' else .3 if self.raft and a['model'] in BOATS and b['model'] in BOATS else GAP - .05
                if d < g: W.append('%s and %s: %.1f m apart' % (a['key'], b['key'], d))
        for o in A:
            if o['doors']:
                z = rect(self.doorway(o, 2.4))
                for q in A:
                    if q is not o and not q.get('over') and q is not self.boardsof and q['model'] not in SHORE and apart(z, rect(q)) < 0: W.append('the door of %s is blocked by %s' % (o['key'], q['key']))
                d = max(o['doors'], key=lambda q: q[1]); s = local(o, d[0], o['d'] / 2 + 1.1)
                if not self.gets(*s, 1.2 if self.plot.of(*s) == WET else .75) and o['cls'] != 'water': W.append('the door of %s cannot be walked to' % o['key'])
                elif not self.gets(*s, 1.2): self.unity.append('%s stands in the water and is reached by boat' % o['key'])
        for t in self.tasks + ((self.more or {}).get('tasks') or []):
            for a, b in self.close(t): W.append('%s: the marks %s and %s are as good as one' % (t['id'].split('.', 1)[1], a, b))
        for k, v in self.marks_.items():
            if v.get('at') and not v.get('away') and not v.get('wade') and not v.get('up') and not v.get('z') and v['at'] not in self.onwater and v['at'] not in self.roadside and not self.gets(*v['at'], r=.5) and not (self.wide and self.wide.reaches(v['at']) < 9e8 and self.plot.of(*v['at']) == FREE): W.append('the mark %s cannot be walked to' % k)
        for x, y, k in self.dots:
            if k in 'pc' and not self.gets(x, y, .5) and not any((q.get('z') or q.get('up')) and q.get('at') == (x, y) for q in self.stand.values()): W.append('somebody at %.0f, %.0f cannot be walked to' % (x, y))
    def flights_down(self, d):
        """The steps on the gentle side of a hole: each run of them from its own shelf up to the next, a little level ground between two."""
        E, N = self.at; b = (d.get('side') or {}).get('bearing', 0); e, u = way(b); P = lambda r, y=None: [r2(E + d['at'][0] + e * r), r2(N + d['at'][1] + u * r)] + ([r2(y)] if y is not None else []); out = []
        for i, (r, y, rise, n, gap) in enumerate(d.get('stairs', [])):
            steps, bed = [], []; run = rise * 1.5
            for k in range(n): a = r + k * (run + gap); z = y + k * rise; steps.append(dict(model='stepsStone%02d' % round(rise * 10), at=P(a + run / 2), y=r2(z), facing=(b + 180) % 360)); bed += [{'from': P(a, z), 'to': P(a + run, z + rise), 'half': .9, 'bank': 1.5}, {'from': P(a + run, z + rise), 'to': P(a + run + gap, z + rise), 'half': .9, 'bank': 1.5}]
            out.append(dict(id='%sSteps%d' % (d['id'], i + 1), name='the steps down into ' + self.name, of=self.key, wide=1.8, steps=steps, bed=bed))
        return out
    def by_hand(self, run):
        """What scripts/spots-layout/<land>.json gives a place's `run` word for word (docs/world-plan/improve/LAYOUT-FIXES.md, orders 11 to 13, and CLIENT.md): what watches and what
        does not, crowds, what gives and drifts, its own sky, boats, stops, turns that end or begin with a change, and rows of `changed`. A point is [east, north] on the land, or
        words, so that it stays right when the place is laid out anew: "<id>", "<id> <metres east> <metres north>", "<id> > <id> <0..1>"; an id is a spot of the place, "here" or "<model>#n"."""
        H = {k: self.spec[k] for k in BY_HAND if self.spec.get(k)}
        for k, w in self.spec.get('heavy', {}).items(): run['marks'][k]['heavy'] = w
        for t in self.tasks:   # every third mark of a longer course on foot is one that whoever slips goes back to; not where the words want it in one
            c = t.get('course') or {}; L = [m['id'] for q in t.get('parts', []) for m in q.get('marks') or []]
            if c.get('by') == 'marks' and not c.get('hand') and len(L) > 7 and not self.spec.get('heavy'):
                for k in L[2:-1:3]: run['marks'][k]['flag'] = True
        if not H: return
        E, N = self.at; at = {'here': [E, N], 'middle': [r2(E + self.c[0]), r2(N + self.c[1])], **{o['key']: [r2(E + o['x']), r2(N + o['y'])] for o in self.placed}}
        for c in run.get('changed', []): at.update({c['id']: c['at']} if c.get('at') else {})
        for q in run['people']: d = next((d for d in q['day'] if d.get('at') or d.get('walk')), None); at.update({q['id']: d.get('at') or d['walk'][0]} if d else {})
        for w in ('things', 'marks'): at.update({k: v['at'] for k, v in run[w].items() if v.get('at')})
        def point(p):
            if not isinstance(p, str): return p
            w = p.split(); lost = [k for k in ([w[0], w[2]] if len(w) > 2 and w[1] == '>' else [w[0]]) if k not in at]
            if lost: self.wrong.append('by hand: no spot called %s' % ', '.join(lost)); return [E, N]
            a = at[w[0]]
            if len(w) > 2 and w[1] == '>': b, s = at[w[2]], float(w[3]) if len(w) > 3 else .5; return [r2(a[0] + (b[0] - a[0]) * s), r2(a[1] + (b[1] - a[1]) * s)]
            return [r2(a[0] + float(w[1])), r2(a[1] + float(w[2]))] if len(w) > 2 else list(a)
        def real(v):
            if isinstance(v, list): return [real(x) for x in v]
            return {k: point(x) if k == 'at' else [point(q) for q in x] if k in ('walk', 'line', 'way') and isinstance(x, list) else real(x) for k, x in v.items()} if isinstance(v, dict) else v
        H = real(H); H = {**H, 'motions': [self.stirred(m) for m in H['motions']]} if H.get('motions') else H
        for k in ('waters', 'eyes', 'beasts', 'gather', 'gives', 'drifts', 'sky', 'arrive', 'kept', 'motions', 'motes', 'voices'):
            if k in H: run[k] = H[k]
        for r in H.get('rides', []): run['rides'] = [q for q in run.get('rides', []) if q['id'] != r['id']] + [r]
        rows = list(run.get('changed', []))
        for c in H.get('changed', []):   # over the row of that name, or beside the rest
            run.setdefault('changed', []); row = next((q for q in rows if q['id'] == c['id'] and not c.get('stop')), None)
            if row is None: run['changed'].append(c); continue
            for k in [k for k in ('kind', 'model', 'wants', 'inside', 'at') if ('kind' in c or 'model' in c) and k in ('kind', 'model', 'wants') or ('at' in c or 'inside' in c) and k in ('inside', 'at')]: row.pop(k, None)
            row.update(c)
            if 'until' in row: row['id'] += '+not:' + row.pop('until')   # it goes when the next one comes
        for i, day in H.get('turns', {}).items():
            q = next((q for q in run['people'] if q['id'] == i), None)
            if not q: self.wrong.append('by hand: nobody called %s' % i)
            else: q['day'] = day
        for i, m in H.get('moves', {}).items():   # until that has come true as they were, and after it over there
            q = next((q for q in run['people'] if q['id'] == i), None)
            if not q: self.wrong.append('by hand: nobody called %s' % i); continue
            out = [d for d in q['day'] if d.get('at') or d.get('walk')]; there = {k: v for k, v in m.items() if k != 'when'}
            q['day'] = [d for d in q['day'] if d not in out] + [dict(d, before=m['when']) for d in out] + [dict(hours=d['hours'], does=d['does'] if d['does'] != 'walks' else 'stands', after=m['when'], **there) for d in out]
        if 'stops' in H: self.stops(run, H['stops'])
        self.held(run, H)
    def lored(self, run):
        """Whoever and whatever has words of its own. An order's place has its one; by hand, `"lore": {"people"|"things": {"<id>": {"by": "<whom or what>", "look", "hours", "offers": [errands not called after them]}}, "marks": {"<mark>": "<place> <its mark>" or {"by"}}}`
        puts more of them into a place that is laid out already: beside what they are said to be at, where nothing is, and nothing makes room for them."""
        for q in run['people'] if self.p.get('order') else []: q['lore'] = self.p['order']
        H = self.spec.get('lore') or {}; taken = [d[:2] for d in self.dots]; W = self.wrong
        for kind in ('people', 'things'):
            for i, h in H.get(kind, {}).items():
                x = self.lore.get(i); key = i.split('.', 1)[1].replace('.', '_')
                if not x or x['land'] != self.land or bool(x.get('person')) != (kind == 'people'): W.append('by hand: nobody and nothing of this land has the words %s' % i); continue
                if key in self.stand or key in self.things_ or key in self.marks_: W.append('by hand: %s is somebody else here' % key); continue
                o = next((o for o in self.placed if o['key'] == h['by']), None); v = self.things_.get(h['by']) or self.stand.get(h['by']) or self.marks_.get(h['by']); a = local(o, 0, o['d'] / 2 + 1.4) if o else v and (v.get('at') or (v.get('walk') or [None])[0]); q = None
                for r in (0., 1., 1.6, 2.4, 3.4, 5., 7., 9.) if a else ():
                    for k in range(1 if not r else 16):
                        e, u = way(self.turn + k * 22.5); p = (a[0] + e * r, a[1] + u * r)
                        if self.cellat(*p) in self.came and self.gets(*p, .5) and all(math.dist(p, z) > 1.3 for z in taken) and all(off(p, z) > .5 for z in self.placed if z['cls'] != 'mark' and not z.get('over')): q = p; break
                    if q: break
                if not q: W.append('by hand: no spot for %s at %s' % (i, h['by'])); continue
                taken.append(q); self.stand[key] = dict(at=q); c = (o['x'], o['y']) if o else a; f = round(bearing(c[0] - q[0], c[1] - q[1])) % 360; at = [r2(self.at[0] + q[0]), r2(self.at[1] + q[1])]
                if kind == 'things': run['things'][key] = dict(at=at, facing=f, reach=2., lore=i)
                else: run['people'].append(dict(id=key, name=x['name'], look=h['look'], lore=i, day=[dict(hours=h.get('hours') or [6, 21], at=at, facing=(f + 180) % 360, does='stands')], **({'offers': h['offers']} if h.get('offers') else {})))
        for k, to in H.get('marks', {}).items():
            if k in run['marks']: W.append('by hand: there is a mark %s here already' % k); continue
            if isinstance(to, str): self.lent[k] = to; run['marks'][k] = dict(at=None, reach=2.4)
            elif 'by' in to:   # beside one of these, or beside a thing or a person that was here before
                v = self.stand.get(to['by']) or self.things_.get(to['by'])
                if v and v.get('at'): run['marks'][k] = dict(at=[r2(self.at[0] + v['at'][0]), r2(self.at[1] + v['at'][1])], reach=to.get('reach', 3.))
                else: W.append('by hand: nobody and nothing for the mark %s to be beside: %s' % (k, to['by']))
            else: run['marks'][k] = dict(to)
    def stirred(self, m):
        """A row of `motions`. With `take` it is a piece of the place itself ("<model>#n"), which stands where it was laid out and is no longer among the still ones."""
        m = dict(m); k = m.pop('take', None); o = k and self.took.get(k)
        if k and not o: self.wrong.append('by hand: %s cannot be taken out to move: there is none, or it is the chief thing of the place' % k)
        if not o: return m
        x, y = nought(o); wet = not self.nodes and self.plot.of(o['x'], o['y']) == WET
        return dict(piece=m.pop('piece'), model=o['model'], at=[r2(self.at[0] + x), r2(self.at[1] + y)], facing=round(o['f']) % 360, **({'up': r2(o['up'])} if o.get('up') else {}), **({'on': 'water'} if wet else {}), **m)
    def stops(self, run, S):
        """A place that moves: what is named in `goes` (or all of it) is there at each stop, turned with it, and not where it was laid out while the place is elsewhere."""
        E, N = self.at; run['stops'] = {k: {'at': v['at'], 'turn': v.get('turn', 0)} for k, v in S.items()}; rows, taken = [], set()
        for k, v in S.items():
            a = math.radians(v.get('turn', 0)); there = lambda p: [r2(v['at'][0] + (p[0] - E) * math.cos(a) + (p[1] - N) * math.sin(a)), r2(v['at'][1] - (p[0] - E) * math.sin(a) + (p[1] - N) * math.cos(a))]
            for o in self.gone: x, y = nought(o); p = there((E + x, N + y)); rows.append(dict(id=o['key'], stop=k, model=o['model'], at=p, facing=round(o['f'] + v.get('turn', 0)) % 360, **({'up': r2(o['up'])} if o.get('up') else {}), **({'on': 'water'} if v.get('on') == 'water' and (math.dist(v['at'], self.at) > 1 or self.plot.of(o['x'], o['y']) == WET) else {})))
            for c in run.get('changed', []):   # what comes by what was done comes at whichever stop it is
                if c.get('at') and not c.get('inside') and not c.get('moves') and not c.get('stop'): taken.add(c['id']); rows.append(dict(c, id='stop:%s+%s' % (k, c['id']), at=there(c['at']), **({'facing': round(c['facing'] + v.get('turn', 0)) % 360} if 'facing' in c else {})))
            wet = self.g.file and self.g.wet(*v['at'])
            if bool(wet) != (v.get('on') == 'water') and math.dist(v['at'], self.at) > 1: self.wrong.append('by hand: the stop %s is %s' % (k, 'in the water' if wet else 'on dry ground'))
        run['changed'] = [c for c in run.get('changed', []) if c['id'] not in taken] + rows
        for d in (self.more or {}).get('roams') or []:
            ids = {s['id'] for s in d['stops']}
            if set(S) - ids: self.wrong.append('by hand: %s has no stop %s' % (d['id'], ', '.join(sorted(set(S) - ids))))
            if ids - set(S): self.unity.append('no spot yet for its stops ' + ', '.join(sorted(ids - set(S))))
    def held(self, run, H):
        """What was written by hand, held against what the game reads: words nobody reads, changes nobody makes, creatures there are none of, boats on dry ground."""
        W = self.wrong; read = client(); known = {c['id'] for c in run.get('changed', [])} | set(self.shapes) | {c['id'] for c in (self.more or {}).get('changed') or []} | {c['id'] for d in run.get('events', {}).values() for c in d.get('changed', [])}
        known |= {p for i in known for p in i.replace('not:', '').split('+')}; known = {i for i in known if not i.startswith('did:')} | {'did:' + k for k in self.marks_}   # a mark that is done counts as a change of the place
        for c in H.get('changed', []):
            for w in c['id'].split('+'):
                if w.replace('not:', '').startswith('did:') and w.replace('not:', '') not in known: W.append('by hand: %s waits for a mark that this place has not got' % c['id'])
        def look(v, where):
            if isinstance(v, list): [look(x, where) for x in v]; return
            if not isinstance(v, dict): return
            for k, x in v.items():
                if k not in read['words'] and k != 'until' and where not in ('stops', 'kept', 'turns', 'moves'): W.append('by hand: nobody reads `%s` of %s' % (k, where))
                if k in ('after', 'before') and str(x).startswith('did:'): W.append('by hand: `%s` does not take %s' % (k, x))
                if k in ('after', 'before', 'when') and x not in known: W.append('by hand: nothing here is called %s (%s of %s)' % (x, k, where))
                if k == 'beast' and x not in read['beasts']: W.append('by hand: no creature is called ' + x)
                if k == 'model' and x not in self.kit.v: W.append('by hand: the kit has no ' + x)
                if k == 'kind' and where == 'changed' and x not in read['kinds']: W.append('by hand: no change is of the kind ' + x)
                look(x, where if where not in ('stops', 'kept', 'turns', 'moves') or k in ('at',) else where)
        for k, v in H.items(): look(v, k)
        self.stir(H, known, read); self.flit(H, read); self.sound(H, run, known, read); self.reached(H); self.tides(H)
        if not self.g.file: return
        deep = lambda q: self.g.level(*q) - self.g.h(*q) if self.g.wet(*q) else 0.
        for d in H.get('drifts', []):
            L = d['line']; P = [(a[0] + (b[0] - a[0]) * t / 20, a[1] + (b[1] - a[1]) * t / 20) for a, b in zip(L, L[1:]) for t in range(21)]; dry = sum(deep(q) < .03 for q in P)
            if d['kind'] == 'paper' and dry < len(P): W.append('by hand: %d of %d steps of the paper people are in the water' % (len(P) - dry, len(P)))
            if d['kind'] not in ('devil', 'paper') and dry > len(P) * .1: W.append('by hand: %d of %d steps of the %s are on dry ground' % (dry, len(P), d['kind']))
        for r in H.get('rides', []):
            if r['kind'] == 'boat' and (any(deep(q) > .4 for q in (r['line'][0], r['line'][-1])) or any(deep(q) < .3 for q in r['line'][1:-1])): W.append('by hand: the boat %s wants a bank at both ends and water between: %s' % (r['id'], ', '.join('%.1f' % deep(q) for q in r['line'])))
    def stir(self, H, known, read):
        """What moves by itself: one row of a piece says what it is and where, the others only how it moves; a row with no model is a change of the place."""
        W = self.wrong; first = {}
        for m in H.get('motions', []):
            i = m.get('piece'); say = lambda t: W.append('by hand: the motion %s %s' % (i, t))
            if not i: W.append('by hand: a motion without `piece`'); continue
            if m.get('how') not in read['hows']: say('moves in no way that the game knows: %s' % m.get('how'))
            if m.get('kind') and m['kind'] not in read['kinds']: say('is of no kind that there is: ' + m['kind'])
            for w in (m.get('while') or '').split('+'):
                if w and w.replace('not:', '') not in known: say('waits for %s, and nothing here is called that' % w.replace('not:', ''))
            if m.get('model') or m.get('kind'):
                if i in first: say('is put down twice: the later rows of a piece have neither model nor kind')
                if not m.get('at') and not m.get('inside'): say('stands nowhere: it wants `at` or `inside`')
                if m.get('inside') and m['inside'] not in self.kit.caverns: say('is in a cavern that there is not: %s' % m['inside'])
                elif m.get('inside') and i not in self.kit.caverns[m['inside']] and m.get('by') not in self.kit.caverns[m['inside']]: say('has no spot in its cavern: name the piece after one')
                first[i] = m
            elif i not in first and i not in known: say('is neither a piece with a model nor a change of this place')
            elif m.get('at'): say('has a place, but neither model nor kind')
        solid = [(o['key'], rect(o)) for o in self.placed if o['cls'] not in ('mark', 'deck') and not o.get('over') and not o.get('change')] + [(f['model'], [(x - self.at[0], y - self.at[1]) for x, y in f['corners']]) for f in self.g.feet if math.dist((f['x'], f['y']), self.at) < 200]
        for i, m in first.items():   # it does not stand in what stands there already
            v = self.kit.v.get(m.get('model'))
            if not v or not m.get('at') or i in [t.get('piece') for t in self.spec['motions'] if t.get('take')]: continue
            a = local(dict(x=m['at'][0] - self.at[0], y=m['at'][1] - self.at[1], f=m.get('facing', 0)), v['w'] / 2 if m['model'].startswith('loosetopBridge') else 0, 0); r = rect(dict(x=a[0], y=a[1], w=v['w'], d=v['d'], f=m.get('facing', 0)))
            for k, q in solid:
                if apart(r, q) < 0: W.append('by hand: the motion %s stands in %s' % (i, k))
    def flit(self, H, read):
        """Small lights and light things: a way of moving that the game knows, and a place to be."""
        for m in H.get('motes', []):
            say = lambda t: self.wrong.append('by hand: the motes that %s %s' % (m.get('how'), t))
            if m.get('how') not in read['motes']: say('move in no way that the game knows')
            if not m.get('at') and not m.get('line'): say('are nowhere: they want `at` or `line`')
            if m.get('how') == 'run' and len(m.get('line') or []) < 2: say('want a line of two points')
            if m.get('n', 1) > 400: say('are over 400')
            if m.get('house') and not any(o['model'] + 'Open' in self.kit.v and math.dist(m['at'], [self.at[0] + o['x'], self.at[1] + o['y']]) < 7 for o in self.placed): say('are in a house, and none that opens stands there')
    def sound(self, H, run, known, read):
        """Sounds of the place: one that the game can make, at a spot that there is, and only by what can be pressed there."""
        said = json.dumps([self.spot, self.tasks, self.more], ensure_ascii=False, default=str); has = lambda i: any(i in run[w] and not run[w][i].get('inside') for w in ('things', 'marks'))
        for v in H.get('voices', []):
            say = lambda t: self.wrong.append('by hand: the voice %s %s' % (v.get('of'), t)); c = v.get('inside')
            if v.get('of') not in read['voices']: say('is none that the game has')
            if c and (c not in self.kit.caverns or v.get('spot') not in self.kit.caverns[c]): say('has no spot called %s in the cavern %s' % (v.get('spot'), c))
            elif not c and not v.get('at') and not has(v.get('spot')): say('has no spot here called %s' % v.get('spot'))
            for w in (v.get('while') or '').split('+'):
                if w and w.replace('not:', '') not in known: say('waits for %s, and nothing here is called that' % w.replace('not:', ''))
            for w in [v['on']] if isinstance(v.get('on'), str) else v.get('on') or []:
                if not has(w) and not (w.startswith('say:') and '"id": "%s"' % w[4:] in said): say('sounds with %s, and nothing here is called that' % w)
    def reached(self, H):
        """What was put somewhere by hand is inside the place, or nobody looks for it there: the game asks a place for what is its own."""
        far = max(self.p['reach'], self.p.get('says', 0), self.need) + .5
        for k in ('motions', 'motes', 'voices', 'waters', 'gather'):
            for m in H.get(k, []):
                for q in ([m['at']] if m.get('at') else []) + (m.get('way') or []) + (m.get('line') or []):
                    if math.dist(q, self.at) > far: self.wrong.append('by hand: %s of %s is %.0f m out, and the place reaches %.0f' % (m.get('piece') or m.get('of') or m.get('how') or 'a row', k, math.dist(q, self.at), far))
        for m in H.get('gather', []):
            if m.get('way') and (len(m['way']) < 2 or m.get('n', 0) > 20): self.wrong.append('by hand: a way wants two points and twenty people at most')
    def tides(self, H):
        """Water in a cavern shuts nobody in: over 1.1 m deep only where one may swim, and then with somewhere to stand above high water."""
        for w in H.get('waters', []):
            c = w.get('inside')
            if not c: continue
            F = self.kit.floors.get(c); s = next((q for q in F or [] if q[0] in (w.get('spot'), w.get('by'))), None)
            if not s: self.wrong.append('by hand: the water in %s lies at no spot of that cavern: %s' % (c, w.get('spot'))); continue
            if w.get('still') or 'up' not in w: continue
            top = s[3] + w['up']; near = [q for q in F if math.dist(q[1:3], s[1:3]) < w['r']]; deep = top - min(q[3] for q in near); dry = [q[0] for q in F if q[3] > top + .2]
            if deep > 1.1 and not w.get('swim'): self.wrong.append('by hand: the water in %s comes to %.1f m, and nobody may swim there' % (c, deep))
            if deep > 1.1 and not dry: self.wrong.append('by hand: the water in %s has no way out above it' % c)
            if s[3] > min(q[3] for q in near) + .1: self.wrong.append('by hand: the water in %s is measured at %s, which is not the lowest floor it covers: it would jump in %.1f m deep' % (c, s[0], s[3] - min(q[3] for q in near)))
    def emit(self, P, crowd):
        E, N = self.at; ab = lambda x, y: [r2(E + x), r2(N + y)]; e = collections.OrderedDict((k, []) for k in ('hollows', 'sites', 'mounds', 'roads', 'places', 'posts', 'afloat', 'walks', 'landings', 'waiting')); names = self.spec.get('names', {})
        for d in DIG.get(self.key, []): e['hollows'].append(collections.OrderedDict([('id', d['id']), ('at', ab(*d['at'])), ('rings', d['rings'])] + [(k, d[k]) for k in ('side', 'water', 'walls', 'why') if d.get(k) is not None]))
        e['climbs'] = [c for d in DIG.get(self.key, []) for c in self.flights_down(d)] or e.pop('climbs', None) or []
        if not e['climbs']: del e['climbs']
        if self.site: e['sites'].append(dict(id=self.key, name=self.name, kind='spot', at=ab(*self.c), radius=r1(self.site['radius']), height=r1(self.site['height']), ease=r1(self.site['ease']), why='level enough for its houses'))
        else:
            for i, (x, y, r, lv, ease) in enumerate(self.pads): e['mounds'].append(dict(at=ab(x, y), radius=r1(r), level=r1(lv), ease=r1(ease), why=('firm ground for ' if self.islet and i == 0 else 'a level floor at ') + self.name))
        how = self.p['access']; how = how.get('is') if isinstance(how, dict) else how
        if self.lane and how == 'open' and len(self.lane) > 3:
            q = [c for c in self.lane if math.dist(c, self.c) > self.foot + 1.5]
            if len(q) > 2:
                tol = 5.; s = simple(q, tol)
                while len(s) > 7: tol *= 1.4; s = simple(q, tol)
                e['roads'].append(dict(id=self.key + 'Lane', name='the lane to ' + self.name, kind='lane', points=[[round(E + x), round(N + y)] for x, y in list(reversed(s)) + ([self.landing] if self.nodes else [])], why='on foot from the nearest road, %d m' % self.country.best.get(self.country.road, 0)))
        wet = lambda o: not self.nodes and self.plot.of(o['x'], o['y']) == WET; everything = self.placed; goes = self.spec.get('goes') or []; self.gone = [o for o in everything if o['model'] in goes and not o.get('change')]; self.placed = [o for o in everything if not o.get('change') and o not in self.gone]
        want = {m['take'] for m in self.spec.get('motions', []) if m.get('take')}; self.took = {o['key']: o for o in self.placed[1:] if o['key'] in want}; self.placed = [o for o in self.placed if o['key'] not in self.took]   # what moves by itself is no part of the still land
        stands = [o for o in self.placed if o['kit'] != 'missing' and not wet(o) and o['kit'] != 'prop']; loose = [o for o in self.placed if o['kit'] == 'prop' and not wet(o)]
        if not stands and loose: loose.sort(key=lambda o: (o['cls'] == 'mark', -o['w'] * o['d'])); stands.append(loose.pop(0)); self.unity.append('its chief thing is a prop (%s) standing as a place of its own: no plan does that yet' % stands[0]['model'])
        number = 0; main = not self.town   # a town is a place of its own already
        for o in stands:
            j = dict(id=self.key if main else '%s%d' % (self.key, number), name=self.name if main else names.get(o['key'], o['what'])); number += 1
            if not main: j['of'] = self.key
            j.update(model=o['model'], size=[r1(o['w']), r1(o['d']), r1(o['h'])], near=ab(*nought(o)), to=0, rise=0, on='level', exact=True, facing=round(o['f'], 1) % 360)
            if self.nodes: j['y'] = r1(self.high if o['key'] not in self.nodes or not ALOFT[self.key]['ground'] else self.base); j.pop('on')
            if o.get('roomkey'): j['room'] = o['roomkey']
            own = own_(self, o); j.update({k: v for k, v in own.items() if k in ('model', 'size')})   # another house on the same plot, by hand
            o['entry'] = j; e['places'].append(j); main = False
        for o in loose:
            h = min(stands, key=lambda s: math.hypot(s['x'] - o['x'], s['y'] - o['y'])) ; fx, fy = way(h['f']); a, b = nought(o), nought(h); dx, dy = a[0] - b[0], a[1] - b[1]
            h['entry'].setdefault('about', []).append(dict(what=o['model'], at=[r2(-fy * dx + fx * dy), r2(fx * dx + fy * dy)], turn=round(o['f'] - h['f'], 1) % 360, **({'up': r2(o['up'])} if o.get('up') else {})))
        for o in stands: o['entry'].setdefault('about', []).extend(dict(q) for q in own_(self, o).get('more', [])) if own_(self, o).get('more') else None
        for o in stands:   # "fewer": of a small thing the layout repeats, only those that stand nearest to this house's walls stay
            for what, most in own_(self, o).get('fewer', {}).items():
                about = o['entry'].get('about', []); w, d = o['w'] / 2, o['d'] / 2; off = lambda q: math.hypot(max(0, abs(q['at'][0]) - w), max(0, abs(q['at'][1]) - d))
                stay = sorted((q for q in about if q['what'] == what), key=off)[:most]; o['entry']['about'] = [q for q in about if q['what'] != what or q in stay]
                if not o['entry']['about']: del o['entry']['about']
        for o in self.placed:
            if o['kit'] == 'missing': e['waiting'].append(dict(model=o['model'], what=o['what'], size=[o['w'], o['d'], o['h']], near=ab(*nought(o)), facing=round(o['f'], 1) % 360, on='water' if wet(o) else 'ground')); continue
            if wet(o):
                j = dict(model=o['model'], at=ab(*nought(o)), facing=round(o['f'], 1) % 360)
                if o.get('up'): j['up'] = r2(o['up'])
                if o['model'] in BOATS | {'sunkenFerry', 'poisonRaft', 'floatingBarrow'}: e['afloat'].append(j)
                else:
                    if not stands and not any('id' in q for q in e['posts']): j = dict(id=self.key, name=self.name, **j)
                    if o['kit'] == 'prop': j['prop'] = True
                    if o['model'] == 'landingStage' and self.spec.get('slide'):   # along its own length to the sand, after everything has found its place (a wish: metres)
                        x, y = way(o['f'] + 90); j['at'] = [r2(j['at'][0] + x * self.spec['slide']), r2(j['at'][1] + y * self.spec['slide'])]
                    e['posts'].append(j)
        if any(q.get('prop') for q in e['posts']): self.unity.append('props over the water are given as posts, which only buildings have been')
        for i, q in enumerate([] if self.surface else self.walks): e['walks'].append(dict(id='%sWalk%d' % (self.key, i + 1), name='the boardwalk', points=[[r1(E + x), r1(N + y)] for x, y in q], deck=1., of=self.key, **({'red': True} if self.decks['boardwalkRed'] + self.decks['boardwalkRedLamp'] else {})))
        def clean(v):
            v = dict(v)
            if v.get('at') is not None: z = v.pop('z', 0.); v.update({'up': self.upto(v['at'], z)} if self.nodes and not v.get('away') else {}); v['at'] = ab(*v['at'])
            v.pop('away', None); v.pop('wade', None); return v
        self.far_ = {k: v['away'] for k, v in self.marks_.items() if v.get('away')}
        run = dict(spot=self.id, land=self.land, rooms=self.rooms, people=P, things={k: clean(v) for k, v in self.things_.items()}, marks={k: clean(v) for k, v in self.marks_.items()}, crowd=crowd)
        self.placed = everything; ch = []
        for o in everything:
            if o.get('change'): ch.append(dict(id=o['change'], model=o['model'], at=ab(*nought(o)), facing=round(o['f']) % 360, **({'on': 'water'} if wet(o) else {}), **({'up': r2(o['up'])} if o.get('up') else {})))
        for c in self.bare: ch.append(dict(id=c))
        ch += [dict({k: v for k, v in c.items() if k != 'at'}, **({'at': ab(*c['at'])} if c.get('at') else {})) for c in self.added]
        ch += self.below
        ch += self.shown(ab)
        if self.bare: self.unity.append('changed, but no prop of the kit is that: ' + ', '.join(self.bare))
        if ch: run['changed'] = ch
        if self.rides: run['rides'] = self.rides
        if self.inside:
            d = self.way_down()
            if d: run['down'] = dict(at=ab(*d['at']), facing=round(d['facing']) % 360)
            q = self.told_at('down')
            if q: run['downBest'] = dict(at=ab(*q['at']), facing=round(q.get('facing', self.turn)) % 360, up=r1(q.get('up') or 0.))
        if self.key == 'nineChainKiln':
            k = next((o for o in self.placed if o['model'] == 'nineChainKiln'), None); posts = [o for o in self.placed if o['model'] == 'kilnChainPost']; lugs = [(n, local(k, a[0], a[1])) for n, a in k['points'].items() if n.startswith('lug')] if k else []; run['ropes'] = []
            for n, at in lugs:
                o = min(posts, key=lambda o: math.dist((o['x'], o['y']), at)); posts.remove(o); run['ropes'].append(dict(**{'from': dict(on='nineChainKiln', point=n)}, to=dict(on='kilnChainPost', point='chain', nth=[q for q in self.placed if q['model'] == 'kilnChainPost'].index(o)), sag=1.5, model='kilnChain'))
        self.nofloor = []   # told only of the arrangement that is taken: a try that puts the houses elsewhere has its floors elsewhere too
        for x, y, lv, ease, *new in self.spec.get('floors', []):   # a floor's own height, by hand: east, north, height, and how far it runs out; with a radius: a floor more
            if new: e['mounds'].append(dict(at=[x, y], radius=new[0], level=lv, ease=ease, why=('firm ground for ' if len(new) > 1 else 'a level floor at ') + self.name)); continue   # a sixth number: it rises out of the water, too
            m = min(e['mounds'], key=lambda m: math.dist(m['at'], (x, y)))
            if math.dist(m['at'], (x, y)) > 3: self.nofloor.append('by hand: no floor at %s, %s' % (x, y)); continue
            m['level'], m['ease'] = lv, ease
        self.lored(run)
        if self.days: run['events'] = self.days
        laid = set(run['marks']) | {k for d in self.days.values() for k in d.get('marks', {})}   # a mark that lies nowhere is a task that nobody can finish
        for q in self.tasks + ((self.more or {}).get('tasks') or []) + [q for ev in self.festive for q in ev.get('tasks') or []]:
            lost = [m['id'] for p in q.get('parts', []) for m in p.get('marks') or [] if m['id'] not in laid]
            if lost: self.wrong.append('%s has marks that are laid nowhere: %s' % (q['id'], ', '.join(lost)))
        if self.nodes: self.unity.append('up in the trees: `y` is the floor of each piece over the sea%s' % ('' if ALOFT[self.key]['ground'] else ', and `trunks` is where a tree of the game must stand under a deck')); e['trunks'] = [] if ALOFT[self.key]['ground'] else [ab(q['x'], q['y']) for q in self.nodes.values()]
        if self.outs: run['out'] = {k: ab(*v) for k, v in self.outs.items()}
        for o in self.placed:   # a boat of one's own lies where there is a stage with its foot in the water
            if o['model'] in SHORE and any(self.plot.of(*local(o, x, y)) == WET for x in (-o['w'] / 2, 0, o['w'] / 2) for y in (-o['d'] / 2, 0, o['d'] / 2)) and not o.get('ashore'):
                q = next((q for r in (1, 2.5, 4, 6, 8) for i in range(16) for q in [(o['x'] + way(i * 22.5)[0] * (min(o['w'], o['d']) / 2 + r), o['y'] + way(i * 22.5)[1] * (min(o['w'], o['d']) / 2 + r))] if self.cellat(*q) in self.came and self.plot.of(*q) == FREE), None)
                if q: e['landings'].append(dict(id=self.key + 'Landing', name=self.name, at=ab(*q), facing=round(bearing(o['x'] - q[0], o['y'] - q[1])))); break
        self.by_hand(run)
        def shifted(o):   # and spots moved a step or two by hand: [from east, north, to east, north], wherever that spot is named
            if isinstance(o, dict): return {k: shifted(v) for k, v in o.items()}
            if not isinstance(o, (list, tuple)): return o
            if len(o) == 2 and all(isinstance(v, (int, float)) for v in o):
                for fx, fy, tx, ty in self.spec.get('moved', []):
                    if math.dist(o, (fx, fy)) < .02: return [tx, ty]
                return o
            return [shifted(v) for v in o]
        if self.spec.get('moved'): run.update(shifted(run))
        self.status = 'impossible' if self.nowhere or self.wrong else 'flagged' if self.flags else 'no words yet' if self.p.get('kind') and not self.spot and not self.tasks else 'clean'
        return collections.OrderedDict(name=self.name, status=self.status, shape=self.shape, at=[E, N], reach=max(self.p['reach'], self.p.get('says', 0)), needsReach=self.need, slope=round(self.lie[0], 2), falls=r1(self.lie[2]), wayIn=round(self.turn), near=self.neighbours(), flags=self.flags, unity=self.unity, wrong=self.wrong, entries={k: v for k, v in e.items() if v}, run=run)
    def neighbours(self):
        q = sorted(((math.dist(self.at, v['at']), k.split(':')[1]) for k, v in self.places.items() if v['land'] == self.p['land'] and k != self.id))[:1]; f = sorted(self.plot.near)[:1]
        return ', '.join(['%s %d m' % (k, d) for d, k in q] + ['%s %d m' % (k, d) for d, k in f])

# ---------------------------------------------------------------- the way there: from the first road to the door

FLIGHTS = (.5, 1., 2., 3.); RUN = 1.5; PAD = .9; BANK = 3.   # flights of the set `waysin`: how high each climbs, how far it goes for a metre up, half a landing, how a cut bank leans
DIRS = [way(i * 22.5) for i in range(16)]
STEEP = .8; RISES = (0., .5, 1., 1.5, 2., 3.)
half_up = lambda v: math.floor(v * 2 + .5) / 2

class Ways:
    """The whole of a land at 4 m, walked outward from all of its roads at once: how one would come to any spot on foot, however far. Water that boards
    can stand in counts seven times its length and deeper water sixteen times; over what is deeper than 6 m nobody walks."""
    S = 4
    def __init__(self, g):
        S = self.S; self.g = g; fw = g.fw; nx = self.nx = g.fw // S; nz = self.nz = g.fh // S; G, W, R = g.g['ground'], g.g['water'], g.g['road']; n = nx * nz
        H = self.H = [0.] * n; wet = self.wet = bytearray(n); road = self.road = bytearray(n); built = self.built = bytearray(n)
        for j in range(nz):
            for i in range(nx):
                k = (j * S + 2) * fw + i * S + 2; c = j * nx + i; H[c] = G[k]; w = W[k]
                if w == w and w > G[k] + .05: d = w - G[k]; H[c] = w; wet[c] = 1 if d < 2.5 else 2 if d < 6 else 3
                if any(R[k + a * fw + b] > .3 for a in (-1, 0, 1) for b in (-1, 0, 1)): road[c] = 1
                if not g.mine(-(i * S + 2 + g.x0), -(j * S + 2 + g.z0)): wet[c] = 3; road[c] = 0   # another land's ground: this land's plan cuts no way there
        for f in g.feet:
            c = self.cell(f['x'], f['y']); r = int(f['r'] * 1.5 / S) + 1
            if c is None: continue
            for j in range(max(0, c // nx - r), min(nz, c // nx + r + 1)):
                for i in range(max(0, c % nx - r), min(nx, c % nx + r + 1)):
                    if not built[j * nx + i] and poly_off(self.spot(j * nx + i), f['corners']) < 1.6: built[j * nx + i] = 1
        best = self.best = [9e9] * n; came = self.came = [-1] * n; q = []
        for c in range(n):
            if road[c] and wet[c] < 2: best[c] = 0.; q.append((0., c))
        heapq.heapify(q); near = [(a, b, S * math.hypot(a, b)) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b]
        while q:
            d, c = heapq.heappop(q)
            if d > best[c]: continue
            i, j = c % nx, c // nx
            for a, b, run in near:
                u, v = i + a, j + b
                if not (0 <= u < nx and 0 <= v < nz): continue
                m = v * nx + u; w = max(wet[c], wet[m])
                if w == 3 or best[m] <= d + run: continue
                if w:
                    if abs(H[m] - H[c]) > .7 * run: continue   # boards end at a bank, not at the foot of a wall
                    e = run * (7 if w == 1 else 16)
                else:
                    mid = G[((j * S + 2) + b * 2) * fw + i * S + 2 + a * 2]; s = max(abs(mid - H[c]), abs(H[m] - mid)) / (run / 2)
                    if s >= 4: continue
                    e = run * (1 + (max(0., s - .1) * 6) ** 1.5) if s <= .8 else run * (12 + 14 * s) if s <= 1.2 else run * (40 + 150 * (s - 1.2)) if s <= 1.6 else run * 400   # a wall is gone round, where it can be
                if built[m]: e *= 12
                if d + e < best[m]: best[m] = d + e; came[m] = c; heapq.heappush(q, (d + e, m))
    def cell(self, e, n):
        i, j = int((-e - self.g.x0) // self.S), int((-n - self.g.z0) // self.S); return j * self.nx + i if 0 <= i < self.nx and 0 <= j < self.nz else None
    def spot(self, c): return -(c % self.nx * self.S + 2 + self.g.x0), -(c // self.nx * self.S + 2 + self.g.z0)
    def out(self, cells):
        """The way from the best of these cells to a road: [(east, north, how deep the water is: 0 to 2)], or None."""
        c = min((c for c in cells if c is not None), key=lambda c: self.best[c], default=None)
        if c is None or self.best[c] > 8e9: return None
        p = []
        while c >= 0: p.append((*self.spot(c), self.wet[c])); c = self.came[c]
        return p

class Climb:
    """One place's way in, a metre at a time, from where one stands before its door to a road or a lane: on the ground where that is gentle, by flights
    of steps with a landing at every turn where it is not. What it finds is proved afterwards by walking it the other way, half a metre at a time."""
    def __init__(self, q, solid, own):
        self.q, self.g, self.solid, self.own = q, q.g, solid, own; self.hs = {}; self.shut = {}; E, N = q.at; self.E, self.N = E, N; self.nodes = []; self.strips = []
        self.grid = collections.defaultdict(list)
        for f in solid:
            for i in range(int((f['x'] - f['r'] * 1.5 - 2) // 16), int((f['x'] + f['r'] * 1.5 + 2) // 16) + 1):
                for j in range(int((f['y'] - f['r'] * 1.5 - 2) // 16), int((f['y'] + f['r'] * 1.5 + 2) // 16) + 1): self.grid[i, j].append(f)
    def h(self, x, y):
        k = (round(x), round(y)); v = self.hs.get(k)
        if v is None: v = self.hs[k] = self.q.level(*k) if math.dist(k, self.q.c) < self.q.foot + 60 else self.g.h(self.E + k[0], self.N + k[1])
        return v
    def hf(self, x, y):
        """The ground between its metres."""
        i, j = math.floor(x), math.floor(y); u, v = x - i, y - j; a = self.h(i, j)
        if not u and not v: return a
        return (a * (1 - u) + self.h(i + 1, j) * u) * (1 - v) + (self.h(i, j + 1) * (1 - u) + self.h(i + 1, j + 1) * u) * v
    def bad(self, x, y):
        k = (round(x), round(y)); v = self.shut.get(k)
        if v is None:
            e, n = self.E + k[0], self.N + k[1]; v = self.g.wet(e, n) and self.g.level(e, n) - self.g.h(e, n) > .25 or not self.g.mine(e, n) or any(poly_off((e, n), f['corners']) < .8 for f in self.grid.get((int(e // 16), int(n // 16)), ())); self.shut[k] = v
        return v
    def fits(self, x, y, d, L, y0, y1):
        """Room for steps along here: nothing in the way, no bank over 3 m to cut, no foot deeper than 3 m."""
        e, u = d; k = max(2, math.ceil(L)); r = L / k
        for i in range(k + 1):
            top = y0 + (y1 - y0) * i / k
            for a in (-1, 0, 1):
                px, py = x + e * r * i - u * a, y + u * r * i + e * a
                if self.bad(px, py): return False
                h = self.h(px, py)
                if h > top + 3. or h < top - 3.: return False
        return True
    def find(self, starts, line, at_goal, steep=.4, dear=1., wide=16, most=400000):
        """From any of these cells to a road, keeping within `wide` of the rough way there (`line`, door first). A state is a cell and, on a landing, its height and the way one came up to it."""
        H = self.h; best = {}; left = self.strip(line, wide); far = lambda x, y: left.get((round(x), round(y))); came = {}; q = []; done = set(); tick = 0
        for c in starts: s = (c[0], c[1], None, -1); best[s] = 0.; q.append((far(*c) or 0., tick, s, (float(c[0]), float(c[1])), None)); tick += 1
        heapq.heapify(q); near = [(a, b, math.hypot(a, b)) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b]; hs = self.hs
        while q and len(done) < most:
            _, _, s, at, p = heapq.heappop(q)
            if s in done: continue
            done.add(s); came[s] = (p, at); cx, cy, up, face = s; d = best[s]; h0 = H(cx, cy)
            if up is None and at_goal(cx, cy): return self.back(s, came)
            y0 = h0 if up is None else up; steepest = 0.
            for a, b, run in near:
                if up is not None:   # off a landing: clear of it, and never back along the flight one came by
                    if a * DIRS[face][0] + b * DIRS[face][1] < .3 * run or abs(H(cx + a, cy + b) - up) > .45: continue
                    if a and b and not (min(max(abs(H(cx + a, cy) - up), abs(H(cx + 2 * a, cy + b) - H(cx + 2 * a, cy + 2 * b))), max(abs(H(cx, cy + b) - up), abs(H(cx + a, cy + 2 * b) - H(cx + 2 * a, cy + 2 * b)))) < .7): continue
                    a, b, run = 2 * a, 2 * b, 2 * run
                v = (cx + a, cy + b, None, -1)
                h1 = H(v[0], v[1]); g_ = abs(h1 - y0) / run; steepest = max(steepest, abs(h1 - h0) / run)
                if v in done or g_ > STEEP or far(v[0], v[1]) is None or self.bad(v[0], v[1]): continue
                if a and b and up is None and (abs(H(cx + a, cy) - y0) > STEEP or abs(H(cx, cy + b) - y0) > STEEP): continue
                if up is not None and (abs(up - h0) > .3 or abs(h1 - up) > .45): continue   # one that stands on legs is only left by its steps
                c = d + run * (1 + (max(0., g_ - .25) * 5) ** 2)
                if c < best.get(v, 9e9): best[v] = c; tick += 1; heapq.heappush(q, (c + far(v[0], v[1]), tick, v, (float(v[0]), float(v[1])), s))
            if up is None and steepest < steep: continue
            y0 = half_up(h0) if up is None else up
            hither = None
            if up is None and p is not None:   # nobody steps up half a metre onto a landing, nor turns back on the first flight over the ground just walked
                z = came[p][0] or p; hither = (cx - z[0], cy - z[1])
                if abs((H(p[0], p[1]) if p[2] is None else p[2]) - y0) > .45 or z[2] is None and abs(H(z[0], z[1]) - y0) > .8: continue
            for i, (e, u) in enumerate(DIRS):
                turn = min((i - face) % 16, (face - i) % 16) if face >= 0 else 0
                if hither and hither[0] * e + hither[1] * u < .2 * math.hypot(*hither): continue
                if turn > 4: continue   # no sharper than square: the flights would run into one another
                for r in RISES:
                    L = 2 * PAD + r * RUN; x, y = at[0] + e * L, at[1] + u * L; k = (round(x), round(y)); f = left.get(k)
                    if f is None: continue
                    h1 = hs.get(k); h1 = H(*k) if h1 is None else h1
                    for y1 in ((y0 + r, y0 - r) if r else (y0,)):
                        over = y1 - h1
                        if not -1. <= over <= 2.: continue
                        v = (k[0], k[1], y1, i); c = d + (L * 2. + 1. + abs(over) * 1.5 + (turn * .3 if face >= 0 else 2.)) * dear
                        if v in done or c >= best.get(v, 9e9) or not self.fits(at[0] - e * PAD, at[1] - u * PAD, (e, u), PAD * 2, y0, y0) or not self.fits(at[0] + e * PAD, at[1] + u * PAD, (e, u), L, y0, y1): continue
                        best[v] = c; tick += 1; heapq.heappush(q, (c + f, tick, v, (x, y), s))
        return None
    def strip(self, line, wide):
        """How far it still is to the road from every metre near the rough way."""
        d = {}; run = 0.; pts = [line[-1]]
        for a, b in zip(line[::-1], line[-2::-1]):
            L = math.dist(a, b); k = max(1, round(L / 2)); pts += [(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k) for i in range(1, k + 1)]
        for i, p in enumerate(pts):
            if i: run += math.dist(p, pts[i - 1]) * 1.05 + abs(self.h(*p) - self.h(*pts[i - 1])) * 1.8
            for a in range(-wide, wide + 1, 2):
                for b in range(-wide, wide + 1, 2):
                    if a * a + b * b > wide * wide: continue
                    for u in (0, 1):
                        for v in (0, 1): k = (round(p[0]) + a + u, round(p[1]) + b + v); d[k] = min(d.get(k, 9e9), run)
        return d
    def back(self, s, came):
        p = []
        while s is not None: q, at = came[s]; p.append((at[0], at[1], s[2])); s = q
        return p[::-1]   # from the door outward
    def build(self, path):
        """Flights and landings out of the way that was found, and the pieces of ground that are walked between them."""
        self.legs = []; self.strips = []; walk = [path[0][:2]]
        for a, b in zip(path, path[1:]):
            if b[2] is None: walk.append(b[:2]); continue
            ya = a[2] if a[2] is not None else half_up(self.h(a[0], a[1])); L = math.dist(a[:2], b[:2]); d = ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
            if a[2] is None:
                if len(walk) > 1: self.legs.append(walk)
                self.strips.append([dict(is_='pad', x=a[0], y=a[1], z=ya, d=d)])
            x, y, z = a[0] + d[0] * PAD, a[1] + d[1] * PAD, ya; r = b[2] - ya; left = abs(r)
            for one in reversed(FLIGHTS):
                while left > one - .01:
                    n = one * RUN; e = dict(is_='flight', x=x + d[0] * n / 2, y=y + d[1] * n / 2, z=min(z, z + math.copysign(one, r)), rise=one, run=n, d=d if r > 0 else (-d[0], -d[1])); self.strips[-1].append(e); x += d[0] * n; y += d[1] * n; z += math.copysign(one, r); left -= one
            self.strips[-1].append(dict(is_='pad', x=b[0], y=b[1], z=b[2], d=d)); walk = [b[:2]]
        if len(walk) > 1: self.legs.append(walk)
    def on(self, x, y):
        """How high the steps are here, or None beside them."""
        out = None
        for s in self.strips:
            for p in s:
                if abs(p['x'] - x) + abs(p['y'] - y) > 5: continue
                a = (x - p['x']) * p['d'][0] + (y - p['y']) * p['d'][1]; b = (x - p['x']) * p['d'][1] - (y - p['y']) * p['d'][0]
                if abs(b) > PAD + 1e-6: continue
                if p['is_'] == 'pad': z = p['z'] if abs(a) <= PAD + 1e-6 else None
                else: z = p['z'] + p['rise'] * (a / p['run'] + .5) if abs(a) <= p['run'] / 2 + 1e-6 else None
                if z is not None and (out is None or z > out): out = z
        return out
    def ground(self, x, y):
        """The ground once it has been cut for them: just under the steps, and a leaning bank beside. Nothing is ever heaped up."""
        h = self.hf(x, y)
        for s in self.strips:
            for p in s:
                if abs(p['x'] - x) + abs(p['y'] - y) > 9: continue
                a = (x - p['x']) * p['d'][0] + (y - p['y']) * p['d'][1]; b = abs((x - p['x']) * p['d'][1] - (y - p['y']) * p['d'][0]); half = PAD if p['is_'] == 'pad' else p['run'] / 2
                if abs(a) > half + 1.5: continue
                top = p['z'] if p['is_'] == 'pad' else p['z'] + p['rise'] * (clamp(a / half, -1, 1) + 1) / 2; h = min(h, top - .05 + BANK * max(0., b - PAD - .1, abs(a) - half))
        return h
    def clash(self):
        """Where two flights lie over one another without room to walk between."""
        P = [(i, p) for i, p in enumerate(p for s in self.strips for p in s)]; box = lambda p: rect(dict(x=p['x'], y=p['y'], f=bearing(*p['d']), w=2 * PAD, d=2 * PAD if p['is_'] == 'pad' else p['run'])); B = [box(p) for _, p in P]; out = []
        for i, a in P:
            for j, b in P[i + 3:]:
                if math.hypot(a['x'] - b['x'], a['y'] - b['y']) < 6.5 and apart(B[i], B[j]) < -.15 and abs(a['z'] - b['z']) < 3.4: out.append((b['x'], b['y']))
        return out
    def prove(self, path):
        """Walked from the road to the door by whoever can climb no more than the layout's own walk allows, and only where the way goes."""
        S_ = .5; near = set()
        for x, y, _ in path:
            i, j = round(x / S_), round(y / S_)
            for a in range(-8, 9):
                for b in range(-8, 9): near.add((i + a, j + b))
        hs = {}
        def h(k):
            if k not in hs: x, y = k[0] * S_, k[1] * S_; z = self.on(x, y); hs[k] = z if z is not None else self.ground(x, y)
            return hs[k]
        a, b = path[-1], path[0]; s = (round(a[0] / S_), round(a[1] / S_)); t = (round(b[0] / S_), round(b[1] / S_)); seen = {s}; q = collections.deque([s])
        while q:
            k = q.popleft()
            if abs(k[0] - t[0]) + abs(k[1] - t[1]) < 2: return True
            for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                m = (k[0] + d[0], k[1] + d[1])
                if m in near and m not in seen and abs(h(m) - h(k)) <= STEEP * S_ + .02 and not self.bad(m[0] * S_, m[1] * S_): seen.add(m); q.append(m)
        self.seen_ = seen; return False
    def stuck(self, path):
        """Where whoever walked it from the road came no further."""
        ok = lambda x, y: any((round(x * 2) + i, round(y * 2) + j) in self.seen_ for i in (-1, 0, 1) for j in (-1, 0, 1))
        for a, b in zip(path[::-1], path[-2::-1]):
            L = max(1, math.ceil(math.dist(a[:2], b[:2])))
            for i in range(1, L + 1):
                x, y = a[0] + (b[0] - a[0]) * i / L, a[1] + (b[1] - a[1]) * i / L
                if not ok(x, y): return [] if math.dist((x, y), path[0][:2]) < 2.5 or math.dist((x, y), path[-1][:2]) < 2.5 else [(x, y)]
        return []

def ways_in(land, L, g):
    """What reaches every place of a land: by what (`reachBy`), and for whoever comes on foot the lanes, boards and steps where there were none."""
    done, net = {}, None; cells = lambda W, q: {W.cell(q.at[0] + x, q.at[1] + y) for x, y in map(q.spotof, q.came)} - {None}
    for q, r in L:
        is_, why = by_what(q); r['reachBy'] = collections.OrderedDict(is_=is_, why=why)
    for q, r in L:   # the whole lane by hand, from the road to the place
        if q.spec.get('byWay'): r['entries']['roads'] = [dict(id=q.key + 'Lane', name='the lane to ' + q.name, kind='lane', points=[list(c) for c in q.spec['byWay']], why='on foot from the nearest road')]
    todo = [(q, r) for q, r in L if q.g.file and q.came and not q.spec.get('byWay') and not q.sunk and (q.cut or not q.lane)]
    if todo: net = Ways(g); todo.sort(key=lambda t: min((net.best[c] for c in cells(net, t[0])), default=9e9))
    for q, r in todo:
        by = r['reachBy']; E, N = q.at; e = r['entries']; out = None if by['is_'] in ('boat', 'flight') else net.out(cells(net, q))
        if by['is_'] in ('boat', 'flight'):
            if q.cut and by['is_'] == 'boat': continue
            if by['is_'] == 'flight':
                a = ledge(q)
                if a: e.setdefault('places', []).append(dict(id=q.key + 'Alight', of=q.key, name='the landing stone', model='alightStone', size=[5., 5., .3], near=[r2(E + a[0]), r2(N + a[1])], to=0, rise=0, on='level', exact=True, facing=round(q.turn) % 360, y=r2(a[2]))); by['alight'] = [r2(E + a[0]), r2(N + a[1])]; settle_(q, r, True)
                else: q.flag('no level spot five metres wide to come down on')
            elif not e.get('landings'):
                a = shore(q)
                if a: e['landings'] = [dict(id=q.key + 'Landing', name=q.name, at=[r2(E + a[0]), r2(N + a[1])], facing=a[2])]
                else: isle(q, r, g, net)
            for l in e.get('landings') or []:
                if by['is_'] == 'boat' and by['why'].startswith('hidden'): l['hidden'] = True   # its name is not in the list of landings before one has been there
            continue
        if not out:
            by['found'] = 'no way on foot: deep water or a cliff on every side'; q.flag('it should be reached on foot, and no way there was found'); settle_(q, r, False); continue
        for i, (a, b, _) in enumerate(out):   # a way that meets one laid before it ends there
            if net.cell(a, b) in done: by['meets'] = done[net.cell(a, b)]; out = out[:i + 1]; break
        t0 = time.time(); got, bad = legs_of(q, g, net, out, done, by.get('meets')); lay(q, r, got, out, by); print('   way in      %-28s %s, %.0f s' % (q.key, bad or ', '.join('%s %s m' % (k, by[k]) for k in ('dry', 'boards', 'steps') if k in by), time.time() - t0), flush=True)
        if not bad:
            for a, b, _ in out: done.setdefault(net.cell(a, b), q.key)
            by['m'] = round(sum(math.dist(a[:2], b[:2]) for a, b in zip(out, out[1:])))
        else: by['found'] = bad; q.flag('its way in: ' + bad)
        settle_(q, r, not bad)
    for q, r in L:
        by = r['reachBy']; by['is'] = by.pop('is_'); by.move_to_end('is', last=False)
        if by['is'] in ('path', 'knowledge', 'realm') and 'm' not in by and q.lane and q.country.road is not None: by['m'] = round(q.country.best.get(q.country.road, 0))
    stairs(L, g)
    courses(L)

def stairs(L, g):
    """Steps from one floor of a place to another, by hand: "stairs": [[[E, N], [E, N], ...], ...], each a rough line from below to above. What is found goes beside the way in, if there is one."""
    for q, r in L:
        todo = q.spec.get('stairs') or []; got = []; shut = {}; E, N = q.at; e = r['entries']
        for n, pts in enumerate(todo):
            P = [(x - E, y - N) for x, y in pts]; line = [(a[0] + (b[0] - a[0]) * t / k, a[1] + (b[1] - a[1]) * t / k) for a, b in zip(P, P[1:]) for k in [max(1, math.ceil(math.dist(a, b)))] for t in range(k)] + [P[-1]]; end = P[-1]; path = None
            for wide in (8, 16, 26):
                apart_ = {}
                for again in range(8):
                    c = Climb(q, g.feet, q.key); c.shut.update(shut); c.shut.update(apart_); path = c.find({(round(P[0][0]), round(P[0][1]))}, line, lambda x, y: math.dist((x, y), end) < 1.8, wide=wide, most=300000)
                    if not path: break
                    c.build(path); over = c.clash()
                    if not over and c.prove(path): break
                    over = over or c.stuck(path); path = None
                    if not over: break
                    apart_.update({(round(x) + i, round(y) + j): True for x, y in over for i in (-1, 0, 1) for j in (-1, 0, 1)})
                if path: break
            if not path: q.flag('no steps were found from %.0f E, %.0f N to %.0f E, %.0f N' % (*pts[0], *pts[-1])); continue
            got.append(('climb', c, path)); print('   steps       %-28s %s: %.0f m long, up %.1f m' % (q.key, n + 1, sum(math.dist(a[:2], b[:2]) for a, b in zip(path, path[1:])), sum(v['rise'] for s in c.strips for v in s if v['is_'] == 'flight')), flush=True)
            for z in c.strips:
                for p in z:
                    if math.dist((p['x'], p['y']), end) > 4: shut.update({(round(p['x']) + i, round(p['y']) + j): True for i in range(-2, 3) for j in range(-2, 3)})
        if not got: continue
        had = e.pop('roads', []); by = dict(r['reachBy'], is_=r['reachBy']['is']); lane = q.lane; lay(q, r, got, [], by); q.lane = lane
        for i, w in enumerate(e.get('roads') or []): w['id'] = '%sFloors%d' % (q.key, i + 1); w['name'] = 'the path between the floors of ' + q.name; w['straight'] = True   # between houses: the builder's own way round went through one
        if had or e.get('roads'): e['roads'] = had + (e.get('roads') or [])

def courses(L):
    """Single lanes and boardwalks set by hand, by their id: "courses": {"bloodPoolLane2": [[E, N], ...]}. Round what stands in today's game (a hunting ground, a find, a clearing): the way there is ours to move."""
    for q, r in L:
        for i, pts in (q.spec.get('courses') or {}).items():
            it = [w for k in ('roads', 'walks') for w in r['entries'].get(k) or [] if w.get('id') == i]
            if not it: q.flag('no lane or boardwalk called %s to lead another way' % i)
            for w in it: w['points'] = [list(c) for c in pts]
        for i, pts in (q.spec.get('lanes') or {}).items():   # one more lane by hand, by a new id: to the foot of a rope or a lift, where the tool finds no way of its own
            roads = r['entries'].setdefault('roads', []); roads[:] = [w for w in roads if w.get('id') != i] + [dict(id=i, name='the lane to ' + q.name, kind='lane', points=[list(c) for c in pts], why='by hand')]
        for i, (de, dn) in (q.spec.get('nudge') or {}).items():   # one house a few metres over, by its id, and its rooms with it; nothing else of the place moves ("items" would lay the rest out anew)
            it = [w for w in r['entries'].get('places') or [] if w.get('id') == i]
            if not it: q.flag('no piece called %s to move' % i)
            for w in it:
                w['near'] = [r2(w['near'][0] + de), r2(w['near'][1] + dn)]; rooms = (r.get('run') or {}).get('rooms') or {}
                if w.get('room') in rooms: rooms[w['room']] = list(w['near'])
        for i in q.spec.get('noFlight') or []:   # a flight by its id that no lane needs any more
            had = r['entries'].get('climbs') or []; r['entries']['climbs'] = [c for c in had if c.get('id') != i]
            if len(had) == len(r['entries']['climbs']): q.flag('no flight called %s to leave out' % i)
        for i, deg in (q.spec.get('turnHouse') or {}).items():   # one house turned where it stands, by its id: its door was to a rock wall
            it = [w for w in r['entries'].get('places') or [] if w.get('id') == i]
            if not it: q.flag('no piece called %s to turn' % i)
            for w in it: w['facing'] = deg

def settle_(q, r, good):
    """The flag goes only when a way was found and walked; what it says of the way instead goes in its place."""
    if good: q.flags[:] = [f for f in q.flags if not f.startswith('its way in is cut off')]; q.unity[:] = [u for u in q.unity if not u.startswith('no way on foot from any road')]
    if q.status in ('clean', 'flagged'): q.status = r['status'] = 'flagged' if q.flags else 'clean'

def by_what(q):
    """Boat, flight, knowledge, realm or path, and why."""
    a = q.p['access']; a = a if isinstance(a, dict) else dict(is_=a); by = a.get('by') or []; says = q.told or 'nobody has written how one comes there'
    if q.key in REACH: return REACH[q.key]
    if 'flight' in by: return 'flight', says
    if 'boat' in by: return 'boat', says
    if 'realm' in by: return 'realm', says
    if q.town: return 'path', 'it stands among the streets that are there'
    if a.get('is') == 'hidden': return 'knowledge', says
    if q.surface: return 'boat', 'it lies on open water'
    return 'path', says

def ledge(q):
    """A level spot where one can be set down, on ground that is walked: its middle and height."""
    ok = {(round(x), round(y)) for x, y in map(q.spotof, q.came)}; best = None
    for x, y in ok:
        ring = [(x + a, y + b) for a in range(-2, 3) for b in range(-2, 3) if a * a + b * b <= 6]
        if not all(c in ok for c in ring) or any(off((x, y), o) < 3 for o in q.placed) or any(math.dist((x, y), d[:2]) < 3.2 for d in q.dots): continue
        hs = [q.level(*c) for c in ring]; k = (max(hs) - min(hs)) * 30 + math.dist((x, y), q.start)
        if max(hs) - min(hs) <= .8 and (best is None or k < best[0]): best = (k, (x, y, max(hs)))
    return best and best[1]

def shore(q):
    """Where a boat of one's own is left: dry ground that is walked, with water one can float on beside it."""
    best = None
    for x, y in map(q.spotof, q.came):
        if q.plot.of(x, y) != FREE: continue
        for i in range(8):
            e, u = way(i * 45); p = (q.at[0] + x + e * 4, q.at[1] + y + u * 4)
            if q.g.wet(*p) and q.g.level(*p) - q.g.h(*p) > .7:
                d = math.dist((x, y), q.start)
                if best is None or d < best[0]: best = (d, (x, y, i * 45))
    return best and best[1]

def isle(q, r, g, net):
    """A boat place whose own ground does not come down to the water: one lands on the isle's shore, on dry ground, and there is a way up from there."""
    E, N = q.at; e, by = r['entries'], r['reachBy']; start = {}
    for x, y in map(q.spotof, q.came):
        if q.plot.of(x, y) == FREE: start.setdefault(net.cell(E + x, N + y), (x, y))
    start.pop(None, None); best = {c: math.dist(p, q.start) / 50 for c, p in start.items()}; came = {c: -1 for c in start}; todo = [(d, c) for c, d in best.items()]; heapq.heapify(todo); nx = net.nx; won = None
    def water(c):
        """The nearest water a boat floats on, within 24 m of a spot no more than 3 m over it: (how far, which way)."""
        a, b = net.spot(c); top = g.h(a, b); return min(((d, i * 45) for i in range(8) for d in range(4, 25, 4) for u in [way(i * 45)] for p in [(a + u[0] * d, b + u[1] * d)] if g.wet(*p) and g.level(*p) - g.h(*p) > .7 and top - g.level(*p) < 3), default=None)
    while todo:
        d, c = heapq.heappop(todo)
        if d > best[c]: continue
        if won and d >= won[0]: break
        w = water(c) if c in start or not net.wet[c] else None
        if w and (won is None or d + w[0] < won[0]): won = (d + w[0], c, w[1])
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                m = c + b * nx + a
                if not (a or b) or not 0 <= c % nx + a < nx or not 0 <= m < len(net.H) or net.wet[m] or net.built[m]: continue
                run = net.S * math.hypot(a, b); k = abs(net.H[m] - net.H[c]) / run; v = d + run * (1 + 6 * k if k <= .8 else 12 + 14 * k if k <= 1.2 else 40 + 150 * (k - 1.2) if k <= 1.6 else 400)
                if v < best.get(m, 9e9): best[m] = v; came[m] = c; heapq.heappush(todo, (v, m))
    if not won: q.unity.append('no dry ground beside water for a landing: one comes alongside'); by['alongside'] = True; return
    _, c, face = won; goal = c; out = []
    while c != -1: out.append((*net.spot(c), 0)); c = came[c]
    out.reverse()
    if len(out) == 1: x, y = start[goal]; at = [r2(E + x), r2(N + y)]
    else:
        at = [r2(v) for v in net.spot(goal)]; got, bad = legs_of(q, g, net, out, {goal: q.key}, True); lay(q, r, got, out, by); print('   way up       %-28s %s' % (q.key, bad or ', '.join('%s %s m' % (k, by[k]) for k in ('dry', 'steps') if k in by)), flush=True)
        if bad: by['found'] = bad; q.flag('its way up from the shore: ' + bad)
        settle_(q, r, not bad)
    e['landings'] = [dict(id=q.key + 'Landing', name=q.name, at=at, facing=face)]

def legs_of(q, g, net, out, done, meets):
    """The rough way cut into what is dry and what is wet, and each dry part walked at a metre: ([(kind, ...)], what is wrong or None)."""
    E, N = q.at; P = [(a - E, b - N, w) for a, b, w in out]; runs = []; i = 0
    pool = lambda x, y: g.wet(E + x, N + y) and g.level(E + x, N + y) - g.h(E + x, N + y) > .25
    P = [(x, y, w or any(pool(x + (P[k][0] - x) * t / 4, y + (P[k][1] - y) * t / 4) for k in (j - 1, j + 1) if 0 <= k < len(P) for t in range(3))) for j, (x, y, w) in enumerate(P)]   # a pool between two spots of the rough way is gone over on boards too
    while i < len(P):
        j = i
        while j + 1 < len(P) and bool(P[j + 1][2]) == bool(P[i][2]): j += 1
        runs.append([bool(P[i][2]), i, j]); i = j + 1
    k = 1
    while k < len(runs) - 1:   # a dry spot of a few metres between two waters is walked over on the boards
        if not runs[k][0] and runs[k][2] - runs[k][1] < 2: runs[k - 1:k + 2] = [[True, runs[k - 1][1], runs[k + 1][2]]]
        else: k += 1
    got = []; bad = None; inner = {(round(x), round(y)) for x, y in map(q.spotof, q.came)}; joined = lambda x, y: g.road(E + x, N + y) or meets and net.cell(E + x, N + y) in done
    for n, (wet, i, j) in enumerate(runs):
        if wet: a, b = max(0, i - 1), min(len(P) - 1, j + 1); got.append(('walk', simple([p[:2] for p in P[a:b + 1]], 2.))); continue
        line = [p[:2] for p in P[i:j + 1]]; last = n == len(runs) - 1
        if len(line) < 2: continue
        c = Climb(q, g.feet, q.key); fine = [(line[k][0] + (line[k + 1][0] - line[k][0]) * t / 4, line[k][1] + (line[k + 1][1] - line[k][1]) * t / 4) for k in range(len(line) - 1) for t in range(4)] + [line[-1]]
        m = len(fine); hard = [k for k in range(m - 1) if abs(c.hf(*fine[k]) - c.hf(*fine[k + 1])) > .5 * math.dist(fine[k], fine[k + 1]) + .02 or c.bad(*fine[k])]; spans = []
        for k in hard:   # only what is steep is searched for steps, with some ground before and behind it
            if spans and k - 14 <= spans[-1][1]: spans[-1][1] = min(m - 1, k + 14)
            else: spans.append([max(0, k - 14), min(m - 1, k + 14)])
        bits = []
        for u, v in spans:   # a long steep stretch goes by pieces of about fifty metres, each ending where it is gentlest
            while v - u > 74:
                w = min(range(u + 40, u + 66), key=lambda k: max(abs(c.hf(*fine[k + d]) - c.hf(*fine[k])) for d in (-1, 1)) + (9 if c.bad(*fine[k]) else 0)); bits.append((u, w, False)); u = w
            bits.append((u, v, True))
        at = 0; start = None; shut = {}; past = []; i_ = 0
        while i_ < len(bits):
            u, v, free = bits[i_]; path = None; tries = [(0, 14), (0, 30), (0, 44)] if not free or start else [(0, 14), (14, 30), (40, 44)]
            for more, wide in tries:
                u_, v_ = max(at, u - more), min(m - 1, v + more); part = fine[u_:v_ + 1]; end = part[-1]; to = joined if last and v_ == m - 1 else lambda x, y: math.dist((x, y), end) < (1.8 if free else 7.); apart_ = {}
                for again in range(5):   # flights that lie over one another, or a step that cannot be taken: that ground is left out, and it is looked for again
                    c = Climb(q, g.feet, q.key); c.shut.update(shut); c.shut.update(apart_); path = c.find(start or (inner if n == 0 and u_ == 0 else {(round(part[0][0]), round(part[0][1]))}), part, to, wide=wide, most=300000 if wide > 40 or v - u > 74 else 120000)
                    if not path: break
                    c.build(path); over = c.clash()
                    if not over and c.prove(path): break
                    if not over: over = c.stuck(path)
                    path = None
                    if not over: break
                    apart_.update({(round(x) + i, round(y) + j): True for x, y in over for i in (-1, 0, 1) for j in (-1, 0, 1)})
                if path: break
            if not path and past and v - bits[i_ - 1][0] < 200:   # perhaps the last piece ended in a corner: the two of them at once
                bits[i_ - 1:i_ + 1] = [(bits[i_ - 1][0], v, free)]; i_ -= 1; at, start, shut, n_ = past.pop(); del got[n_:]; continue
            if not path: bad = 'the ground is too steep at %.0f E, %.0f N, and no steps were found that hold' % (E + fine[u][0], N + fine[u][1]); break
            past.append((at, start, dict(shut), len(got))); i_ += 1
            if u_ > at and not start: got.append(('lane', fine[at:u_ + 1]))
            got.append(('climb', c, path)); at = v_; start = None if free else {(round(path[-1][0]), round(path[-1][1]))}
            for z in c.strips:   # what is built stays clear of what is built after it
                for p in z:
                    if math.dist((p['x'], p['y']), path[-1][:2]) > 4: shut.update({(round(p['x']) + i, round(p['y']) + j): True for i in range(-2, 3) for j in range(-2, 3)})
        if at < m - 1 and not bad: got.append(('lane', fine[at:]))
    return got, bad

def lay(q, r, got, out, by):
    """Written down: lanes and boards from the road to the place, and every flight of steps piece by piece."""
    E, N = q.at; e = r['entries']; hidden = by['is_'] == 'knowledge'; ab = lambda p: [r1(E + p[0]), r1(N + p[1])]; roads, walks, climbs = [], [], []; dry = up = wet = 0.
    e.pop('roads', None)
    def lane(p):
        nonlocal dry
        L_ = sum(math.dist(a, b) for a, b in zip(p, p[1:])); dry += L_
        if L_ < 6: return
        s = simple(p, 1.5); roads.append(dict(id='%sLane%s' % (q.key, len(roads) or ''), name=('the track to ' if hidden else 'the lane to ') + q.name, kind='lane', points=[ab(c) for c in reversed(s)], why='on foot, by the ground as it lies'))
        for old, new in q.spec.get('bend', []):   # a corner of a lane, by hand: the point it had, the point it gets
            for i, c in enumerate(roads[-1]['points']):
                if math.dist(c, old) < 1.5: roads[-1]['points'][i] = list(new)
        if hidden: roads[-1]['unmarked'] = True
    for t in got:
        if t[0] == 'lane': lane(t[1])
        elif t[0] == 'walk':
            wet += sum(math.dist(a, b) for a, b in zip(t[1], t[1][1:])); len(t[1]) > 1 and walks.append(dict(id='%sWay%d' % (q.key, len(walks) + 1), name='the boardwalk', points=[ab(c) for c in reversed(t[1])], deck=1., of='boardwalk'))
        else:
            c = t[1]
            for p in c.legs: lane(p)
            for s in c.strips:
                k = [v for v in s if v['is_'] == 'flight']; up += sum(v['rise'] for v in k); high = max(v['z'] + (v['rise'] if v['is_'] == 'flight' else 0) / 2 - c.hf(v['x'], v['y']) for v in s); kind = 'Cliff' if high > 1.4 else STEPS_OF.get(q.land, 'Stone')
                climbs.append(dict(id='%sSteps%d' % (q.key, len(e.get('climbs') or []) + len(climbs) + 1), name='the steps to ' + q.name, of=q.key, wide=2 * PAD,
                    steps=[dict(model='steps%s%s' % (kind, 'Pad' if v['is_'] == 'pad' else '%02d' % round(v['rise'] * 10)), at=[r2(E + v['x']), r2(N + v['y'])], y=r2(v['z']), facing=round(bearing(-v['d'][0], -v['d'][1]), 1) % 360) for v in s],
                    bed=[dict(**{'from': [r2(E + v['x'] - v['d'][0] * h), r2(N + v['y'] - v['d'][1] * h), r2(v['z'])]}, to=[r2(E + v['x'] + v['d'][0] * h), r2(N + v['y'] + v['d'][1] * h), r2(v['z'] + (v['rise'] if v['is_'] == 'flight' else 0))], half=PAD + .1, bank=BANK) for v in s for h in [PAD if v['is_'] == 'pad' else v['run'] / 2]]))
    if roads: e['roads'] = roads
    if walks: e['walks'] = e.get('walks', []) + walks
    if climbs: e['climbs'] = e.get('climbs', []) + climbs
    by.update({k: v for k, v in (('dry', round(dry)), ('boards', round(wet)), ('steps', r1(up))) if v}); q.lane = q.lane or [(a - E, b - N) for a, b, _ in out]

# ---------------------------------------------------------------- the sheet

INK = {'deck': '#d9b98a', 'bridge': '#7a5b3a', 'gear': '#7a6a8a', 'part': '#9c8f7a', 'house': '#8a5a3c', 'big': '#7a6a8a', 'mouth': '#3f3f46', 'water': '#2f6f8f', 'gate': '#b03a2e', 'wall': '#6b6b5a', 'bed': '#6b8e4e', 'tent': '#c08a3e', 'stall': '#c0603e', 'seat': '#a09070', 'focus': '#b8860b', 'mark': '#999', 'stair': '#777', 'prop': '#a08a70'}
def esc(s): return str(s).replace('&', '&amp;').replace('<', '&lt;')
def sheet(land, L, ground):
    C, W, H = 6, 270, 312; rows = math.ceil(len(L) / C); s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" font-family="Verdana,sans-serif">' % (C * W + 20, rows * H + 70), '<rect width="100%" height="100%" fill="#f6f1e4"/>',
         '<text x="14" y="26" font-size="18">%s: %d places, each to its own scale, north up</text>' % (esc(land), len(L)), '<text x="14" y="46" font-size="10">brown house, violet other building, black cave or tomb, red gate, green bed, orange tent or stall, blue in water; dashed = not built yet; red tick = door; red dot = named person, blue = others, green ring = mark, dashed red ring = a wrong one, pink = only there on its day, violet line = a ride, yellow = thing; dashed circle = reach</text>']
    for i, (p, r) in enumerate(L):
        x0, y0 = 12 + i % C * W, 60 + i // C * H; S = W - 14; R = clamp(max(p.foot + 5, 14), 14, 110); k = S / (2 * R); cx, cy = p.c; X = lambda x: x0 + (x - cx + R) * k; Y = lambda y: y0 + (R - y + cy) * k; s.append('<clipPath id="c%d"><rect x="%d" y="%d" width="%d" height="%d"/></clipPath><g clip-path="url(#c%d)"><rect x="%d" y="%d" width="%d" height="%d" fill="#e4e8cf"/>' % (i, x0, y0, S, S, i, x0, y0, S, S))
        q = max(1, int(R / 32)); hs = [p.level(cx + a, cy + b) for a in range(-int(R), int(R) + 1, 4 * q) for b in range(-int(R), int(R) + 1, 4 * q)]; lo, hi = min(hs), max(hs)
        for b in frange(-R, R, q):
            run, last = 0, None
            for a in list(frange(-R, R, q)) + [9e9]:
                t = None if a > 1e9 else p.plot.of(cx + a, cy + b); f = None
                if t == WET: f = '#a9c9d8'
                elif t == ROAD: f = '#d8c39a'
                elif t == BUILT: f = '#c9b7b0'
                elif t == FREE and hi - lo > 3: z = int((p.level(cx + a, cy + b) - lo) / 2); f = '#d6dcba' if z % 2 else None
                if f != last:
                    if last: s.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s"/>' % (X(cx + run - q / 2), Y(cy + b + q / 2), (a if a < 1e9 else R + q) * k - run * k, q * k + .3, last))
                    run, last = a, f
        s.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="none" stroke="#777" stroke-dasharray="4 3"/>' % (X(0), Y(0), p.p['reach'] * k))
        if p.lane: s.append('<polyline points="%s" fill="none" stroke="#b9975b" stroke-width="%.1f"/>' % (' '.join('%.1f,%.1f' % (X(x), Y(y)) for x, y in p.lane if math.dist((x, y), p.c) > p.foot + 1), 2.5 * k))
        for w in p.walks: s.append('<polyline points="%s" fill="none" stroke="#7a5b3a" stroke-width="%.1f"/>' % (' '.join('%.1f,%.1f' % (X(x), Y(y)) for x, y in w), 2 * k))
        for o in p.placed:
            if o['cls'] == 'deck': q = p.nodes[o['key']]; s.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s" stroke="#222" stroke-width=".5"/>' % (X(q['x']), Y(q['y']), q['r'] * k, INK['deck'])); continue
            s.append('<polygon points="%s" fill="%s" stroke="#222" stroke-width=".5"%s/>' % (' '.join('%.1f,%.1f' % (X(x), Y(y)) for x, y in o['r']), INK[o['cls']], ' fill-opacity=".45" stroke-dasharray="3 2"' if o['kit'] == 'missing' else ''))
            if o['doors']: d = max(o['doors'], key=lambda q: q[1])[0]; a, b = local(o, d, o['d'] / 2), local(o, d, o['d'] / 2 + 1.4); s.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#c0392b" stroke-width="1.6"/>' % (X(a[0]), Y(a[1]), X(b[0]), Y(b[1])))
        for a, b in p.lines: s.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#6a1b9a" stroke-width="2"/>' % (X(a[0]), Y(a[1]), X(b[0]), Y(b[1])))
        for x, y, t in p.dots: s.append('<circle cx="%.1f" cy="%.1f" r="%s" %s/>' % (X(x), Y(y), 3 if t == 'm' else 2.4, {'p': 'fill="#c0392b"', 'p2': 'fill="#e59a90"', 'c': 'fill="#2b4c9b"', 'm': 'fill="none" stroke="#1d7a3a" stroke-width="1.4"', 'x': 'fill="none" stroke="#c0392b" stroke-dasharray="2 1"', 'e': 'fill="#d86ab0"', 't': 'fill="#e3b505" stroke="#222" stroke-width=".4"'}[t]))
        s.append('</g><text x="%d" y="%d" font-size="11" font-weight="bold">%s</text>' % (x0, y0 + S + 13, esc(p.name[:38]))); s.append('<text x="%d" y="%d" font-size="8.5" fill="%s">%s</text>' % (x0, y0 + S + 25, {'clean': '#1d7a3a', 'flagged': '#9a6a00', 'impossible': '#b00020', 'no words yet': '#777'}[p.status], esc('%s, %s, %s, %d m across' % (p.status, p.shape, p.p['category'], 2 * R))[:70])); s.append('<text x="%d" y="%d" font-size="7.5">%s</text>' % (x0, y0 + S + 36, esc((p.wrong + p.flags + [''])[0][:64])))
    s.append('</svg>'); return '\n'.join(s)

# ---------------------------------------------------------------- 

def lower():
    try: import ctypes; ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x4000)
    except Exception: pass

MORE = """import { runnerImport } from 'vite'; import { existsSync, readdirSync } from 'node:fs';
const root = process.cwd(), dir = 'src/steam/spots/more', out = { more: {}, days: {}, lore: {}, errands: [], broken: [] };
for (const n of existsSync(dir) ? readdirSync(dir) : []) {
  if (!n.endsWith('.ts') || n.endsWith('.test.ts')) continue;
  try { const m = (await runnerImport(root + '/' + dir + '/' + n, { root, configFile: false, logLevel: 'silent' })).module;
    for (const x of Object.values(m).filter(Array.isArray).flat()) if (x && typeof x.id === 'string' && x.id.includes(':')) out.more[x.id] = x;
  } catch (e) { out.broken.push(dir + '/' + n + ': ' + String(e.message ?? e).split('\\n')[0]); }
}
const later = 'src/steam/living/drafts/days.ts';   // what was written for the days afterwards; living/list.ts lays it beside the rest (withDays)
if (existsSync(later)) try { out.days = (await runnerImport(root + '/' + later, { root, configFile: false, logLevel: 'silent' })).module.DAYS ?? {}; } catch (e) { out.broken.push(later + ': ' + String(e.message ?? e).split('\\n')[0]); }
// Whoever and whatever has words of its own (`lore` in a layout): the small orders and the Returning Lamp, and what they want done.
const from = async (f) => { try { return (await runnerImport(root + '/' + f, { root, configFile: false, logLevel: 'silent' })).module; } catch (e) { out.broken.push(f + ': ' + String(e.message ?? e).split('\\n')[0]); return {}; } };
const { ORDERS = [] } = await from('src/steam/lore/orders.ts'), { LAMP_PEOPLE = [], LAMP_THINGS = [] } = await from('src/steam/lore/lamp.ts');
for (const x of [...ORDERS, ...LAMP_PEOPLE]) out.lore[x.id] = { land: x.land, name: x.name, person: true };
for (const x of LAMP_THINGS) out.lore[x.id] = { land: x.land };
out.errands = ((await from('src/steam/tasks/list.ts')).LORE_TASKS ?? []).map((t) => ({ ...t, of: t.id.split('.').slice(0, 2).join('.') }));
process.stdout.write(JSON.stringify(out));"""
# spots that a cavern has in its recipe (art/blender/steamkit/cave_*.py) and not yet in the built file; to be taken out once it is built again
LATER_SPOTS = {}
def own_(spot, o): return spot.spec.get('built', {}).get(o['key']) or {}
BY_HAND = ('motions', 'motes', 'voices', 'waters', 'eyes', 'beasts', 'gather', 'gives', 'drifts', 'sky', 'rides', 'arrive', 'kept', 'changed', 'turns', 'moves', 'stops')
def client(had={}):
    """The words that the game itself reads out of a place's `run`, its creatures and the kinds of change, out of its own source."""
    if not had:
        G = ROOT + 'unity/AscendantDaoSteam/Assets/'; src = ''.join(open(f, encoding='utf8').read() for f in glob.glob(G + 'Scripts/Game/School*.cs') + glob.glob(G + 'Editor/Land*.cs') + [G + 'Scripts/Game/' + n for n in ('Rides.cs', 'Changed.cs', 'Kept.cs')])
        had['words'] = set(re.findall(r'"(\w+)"', src)); had['kinds'] = set(re.findall(r'"(\w+)"', re.search(r'Kinds = (?:new\b[^{]*)?\{(.*?)\}', open(G + 'Scripts/Game/Changed.cs', encoding='utf8').read(), re.S)[1]))
        had['hows'] = {w.strip().lower() for w in re.search(r'enum How \{(.*?)\}', open(G + 'Scripts/Core/PieceMoves.cs', encoding='utf8').read())[1].split(',')}
        had['motes'] = {w.strip().lower() for w in re.search(r'enum How \{(.*?)\}', open(G + 'Scripts/Core/Motes.cs', encoding='utf8').read())[1].split(',')}
        had['voices'] = set(re.findall(r'(?:Goes|Once)\("(\w+)"', open(G + 'Scripts/Core/SoundVoice.cs', encoding='utf8').read())) | {'birds', 'still'}
        had['beasts'] = {m for f in [ROOT + 'src/data/combat.ts'] for m in re.findall(r"id: '(\w+)'", open(f, encoding='utf8').read())}
    return had

def second_layer(written, lands):
    """What src/steam/spots/more lays over the places, by their ids, and living/drafts/days.ts over the days."""
    out = subprocess.run(['node', '--input-type=module', '-e', MORE], capture_output=True, cwd=ROOT)
    if out.returncode: written.setdefault('broken', []).append('the second layer: ' + out.stderr.decode('utf8', 'replace')[:300]); return
    j = json.loads(out.stdout.decode('utf8')); written.setdefault('broken', []).extend(j['broken'])
    for e in [e for land in lands for e in written[land].get('events') or []]:
        for k, v in j['days'].get(e['id'], {}).items(): e[k] = (e.get(k) or []) + v
    for land in lands: written[land]['lore'], written[land]['errands'] = j['lore'], j['errands']
    for land in lands: written[land]['more'] = {k: v for k, v in j['more'].items() if k.startswith(land + ':')}; written[land]['from'] += ['second layer'] if written[land]['more'] else []

def main():
    lower(); args = sys.argv[1:]; only = None
    if '--only' in args: k = args.index('--only'); only = args[k + 1].split(','); args = args[:k] + args[k + 2:]
    draw = None; show = '--show' in args; args = [a for a in args if a != '--show']
    if '--draw' in args: k = args.index('--draw'); draw = args[k + 1]; args = args[:k] + args[k + 2:]
    for a in list(args):   # a file of all the lands' places may be asked for too
        if a == 'all': args.remove(a)
    lands = args or LANDS
    if set(lands) - set(LANDS): raise SystemExit('No such land: %s' % ', '.join(set(lands) - set(LANDS)))
    kit = Kit(); P = rd(ROOT + 'shared/world/places.json')['places']; P = list(P.values()) if isinstance(P, dict) else P
    for extra in ('sect-districts', 'town-spots', 'order-spots'):   # written after places.json, by others; nothing is missed while they are not there
        f = ROOT + 'shared/world/%s.json' % extra
        if not os.path.exists(f): print('(no shared/world/%s.json yet)' % extra); continue
        j = rd(f); L = next((j[k] for k in ('places', 'districts', 'spots', 'towns') if k in j), []) if isinstance(j, dict) else j
        for q in (L.values() if isinstance(L, dict) else L):
            if not q.get('id') or not q.get('at'): print('WRONG  %s: an entry without id or at: %s' % (extra, str(q)[:80])); continue
            q.setdefault('land', q['id'].split(':')[0]); q.setdefault('reach', 40); q.setdefault('people', {}); q['town'] = extra == 'town-spots'
            if extra == 'order-spots': q['town'] = bool(q.get('in'))   # in a town they have a house that stands there, and nothing is built
            elif q['town']: q['buildings'] = {}
            else:   # a sect that stands already gets only what is new; its people go about the halls that are there
                q['category'] = 'part of a great sect'; q['town'] = q.get('sect') in {s['sect'] for s in j.get('sects', []) if s.get('stands')}; kit.wish(q.get('new') or {})
                if q['town']: q['buildings'] = {m: n for m, n in q['buildings'].items() if m in q['needs']}
            P.append(q)
    f = ROOT + 'scripts/spots-layout/reach-was.json'
    for p in P:
        was = (rd(f) if os.path.exists(f) else {}).get(p['id'])
        if was: p['says'] = p['reach']; p['reach'] = was
    places = {p['id']: p for p in P if not p.get('order')}; words = rd(ROOT + 'shared/world/places-words.json')['words']   # nothing is measured from the orders: they came last, and move nobody
    out = subprocess.run(['node', ROOT + 'scripts/spots-read.mjs', *lands], capture_output=True, cwd=ROOT)
    if out.returncode: raise SystemExit(out.stderr.decode('utf8', 'replace'))
    written = json.loads(out.stdout.decode('utf8')); second_layer(written, lands); total = collections.Counter(); bad = 0
    for b in written.get('broken', []): print('WRONG  cannot read', b); bad += 1
    for land in lands:
        t0 = time.time(); g = Ground(land); f = ROOT + 'scripts/spots-layout/%s.json' % land; spec = rd(f) if os.path.exists(f) else {}; L = []; all_ = [p for p in P if p['land'] == land and p['id'] not in LEAVE and (not only or p['id'].split(':')[1] in only)]
        for k in set(spec) - {p['id'].split(':')[1] for p in P if p['land'] == land} - {'why'}: print('WRONG  %s has an override for %s, which is no place' % (land, k)); bad += 1
        for p in all_:
            for d in DIG.get(p['id'].split(':')[1], []) if g.file else []: g.dig(d, p['at'])
        for p in all_:
            if p.get('sect') and not p.get('town') and p['sect'] != 'bloodMoon' and g.file and g.wet(*p['at']):   # written from the map, and the map is rough: it is meant to stand beside the lake, not in it
                R = p['reach'] * .75; dry = lambda q: sum(not g.wet(q[0] + x * R, q[1] + y * R) for x, y in spread(40)) >= 36; a = p['at']
                q = next((q for d in range(10, 260, 8) for i in range(24) for q in [(round(a[0] + way(i * 15)[0] * d), round(a[1] + way(i * 15)[1] * d))] if dry(q)), None)
                if q: p['moved'] = '%d m from where sect-districts.json has it, which is in the water' % math.dist(q, a); p['at'] = list(q)
            own = spec.get(p['id'].split(':')[1], {}); best = None
            if own.get('put'): p['moved'] = '%d m from where places.json has it: %s' % (math.dist(own['put'], p['at']), own.get('why', '')); p['at'] = list(own['put'])
            for k in range(12):   # what does not come out is tried again another way round, and then in another shape
                q = Laid(p, g, kit, words, {**({'shape': ('yard', 'row', 'ring', 'bent', 'street', 'court')[k - 6]} if k > 5 else {'turn': (first + 60 * k) % 360} if best and not best[0].wrong else {}), **own, 'seed': '%s%s' % (own.get('seed', ''), k or '')}, written[land], places); r = q.run()
                cut = sum(float(m) for x in q.flags for m in re.findall(r'falls ([\d.]+) m', x) if m) + 20 * sum('one in' in x for x in q.flags); wide = sum(int(b) - int(a) for x in q.flags for b, a in re.findall(r'reach must be (\d+) \(it is (\d+)', x)); cost = (len(q.wrong), (wide + 4) // 5, cut)   # one place, and not two: how far it runs over its reach counts first
                  # steep ground: what is cut least into the hill, turned or in another shape
                first = first if k else round(q.turn)
                if not best or cost < best[2]: best = (q, r, cost)
                if not q.wrong and not cut and not wide or q.nowhere or k > 4 and (not p.get('sect') or not best[0].wrong): break
            q, r, _ = best; q.wrong += getattr(q, 'nofloor', []); falls = [(x, re.search(r'falls ([\d.]+) m under (.+), so it', x)) for x in q.flags]; deep = [m for _, m in falls if m]   # one plain line for Unity, not one a house
            if deep: q.flags[:] = [x for x, m in falls if not m] + ['steep: cut into the hill, up to %s m, under %s: it wants a wall or a bank at its back' % (max((m[1] for m in deep), key=float), ', '.join(dict.fromkeys(m[2] for m in deep)))]
            L.append((q, r)); total[q.status] += 1
            for o in [] if q.spec.get('unseen') else [o for o in q.placed if o['cls'] != 'mark'] + [dict(x=d[0], y=d[1], w=1., d=1., f=0) for d in q.dots]:   # the next ones keep clear of it
                c = [(q.at[0] + x, q.at[1] + y) for x, y in rect(o)]; g.feet.append(dict(x=q.at[0] + o['x'], y=q.at[1] + o['y'], corners=c, r=max(o['w'], o['d']) / 2, w=o['w'], d=o['d'], yaw=0, model=q.key, new=True))
            print('%-12s %-30s %-7s %3d things %2d people %2d marks  %s' % (q.status, q.key, q.shape, len(q.placed), len(r['run']['people']) + len(r['run']['crowd']), len(q.marks_), '; '.join(q.flags)), flush=True)
            for w in q.wrong: print('WRONG        %s: %s' % (q.key, w)); bad += 1
        # a mark at another new place is where one can stand there, now that it is known what does
        done = {q.id: q for q, _ in L}; stood = [q.status for q, _ in L]
        for q, r in L:
            for k, to in q.far_.items():
                o = done.get(to)
                if o and o.came: x, y = min([o.spotof(c) for c in o.came if not o.g.wet(o.at[0] + o.spotof(c)[0], o.at[1] + o.spotof(c)[1])] or map(o.spotof, o.came), key=lambda c: math.dist(c, (o.c[0] + o.open[0], o.c[1] + o.open[1]))); r['run']['marks'][k]['at'] = [r2(o.at[0] + x), r2(o.at[1] + y)]
        for q, r in L:   # a mark that is another place's too
            for k, to in q.lent.items():
                o, m = to.split(); v = next((x['run']['marks'].get(m) for p, x in L if p.key == o), None)
                if v and v.get('at'): r['run']['marks'][k] = dict(at=v['at'], reach=v.get('reach', 2.4))
                elif not only: print('WRONG        %s: by hand: %s has no mark %s' % (q.key, o, m)); bad += 1
        for late in (False, True): ways_in(land, [x for x in L if bool(x[0].p.get('order')) == late], g)
        [total.subtract([was]) or total.update([q.status]) for (q, _), was in zip(L, stood)]
        # two new places upon each other
        for i, (a, _) in enumerate(L):
            for b, _ in L[i + 1:]:
                if math.dist(a.at, b.at) > a.foot + b.foot + 120: continue
                R = [[(q.at[0] + x, q.at[1] + y) for x, y in rect(o)] for q in (a, b) for o in q.placed if o['cls'] != 'mark']; n = sum(o['cls'] != 'mark' for o in a.placed)
                K = [o['key'] for q in (a, b) for o in q.placed if o['cls'] != 'mark']; hit = next(((K[i_], K[n + j_]) for i_, u in enumerate(R[:n]) for j_, v in enumerate(R[n:]) if apart(u, v) < GAP - .1), None)
                if hit: print('WRONG        %s and %s lie on one another: %s and %s' % (a.key, b.key, *hit)); bad += 1
        print('-- %s: %d places, %.1f s, words from: %s; ground: %s' % (land, len(L), time.time() - t0, ', '.join(written[land]['from']) or 'nobody yet', g.said))
        if only:
            if show: print(json.dumps({q.key: r for q, r in L}, ensure_ascii=False, indent=1))
            if draw: open(draw, 'w', encoding='utf8').write(sheet(land, L, g))
            continue
        os.makedirs(ROOT + 'shared/world/spots', exist_ok=True); os.makedirs(ROOT + 'docs/world-plan/build', exist_ok=True)
        head = collections.OrderedDict(_='Written by scripts/spots-layout.py. Do not edit: docs/world-plan/night/LAYOUT.md says how to change it. Not applied: `entries` waits to be put into the land\'s plan, `run` is read by the game while it plays.', land=land, ground=g.said, places=collections.OrderedDict((q.key, r) for q, r in L))
        with open(ROOT + 'shared/world/spots/%s.json' % land, 'w', encoding='utf8', newline='\n') as o: o.write(re.sub(r'\[\s+(-?[\d.]+),\s+(-?[\d.]+)(?:,\s+(-?[\d.]+))?\s+\]', lambda m: '[%s]' % ', '.join(x for x in m.groups() if x), json.dumps(head, ensure_ascii=False, indent=1)) + '\n')
        with open(ROOT + 'docs/world-plan/build/%s.svg' % land, 'w', encoding='utf8', newline='\n') as o: o.write(sheet(land, L, g))
    print('%d places: %d clean, %d flagged, %d impossible, %d towns that nobody has written yet; %d WRONG lines' % (sum(total.values()), total['clean'], total['flagged'], total['impossible'], total['no words yet'], bad)); sys.exit(1 if bad else 0)

if __name__ == '__main__': main()
