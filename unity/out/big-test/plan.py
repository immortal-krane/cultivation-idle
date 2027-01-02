"""Writes runs.json: every start of the big test, in the order it is played, with its PC, its minutes and the rows it can close.
   python plan.py            after setup.py, because it reads the lists of the commit that was packed (lore/)
   python plan.py --from <a checkout of steam-lore>      for a look before there is a pack
   python plan.py --rehearsal   the same for the rehearsal on an older pack: runs-rehearsal.json, all for one PC; tier 1 is one of each kind, tier 3 the rest of it
The second PC has the time, so it has the lands. config.json can give lands to the main PC (main_lands), before anything is played.
A start: name, part, pc, tier (1 must, 2 should, 3 if there is time), min (expected), limit (minutes of play, then it is ended), acc (the account it goes on with),
copy (from which account that one is made), prep (what is done to it before), game (the game's own switches) or script (a check script that starts the game itself), rows."""
import collections, json, os, re, sys
sys.stdout.reconfigure(encoding='utf8', errors='replace')
HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/'); ROOT = os.path.abspath(HERE + '/../../..').replace('\\', '/')
LORE = os.path.abspath(sys.argv[sys.argv.index('--from') + 1]).replace('\\', '/') if '--from' in sys.argv else HERE + ('/lore-rehearsal' if '--rehearsal' in sys.argv else '/lore'); REH = '--rehearsal' in sys.argv
F = LORE + '/docs/world-plan/finish'; VIEWS = ROOT + '/unity/out/handover/world-overhaul/prep/views'; ROUTES = ROOT + '/unity/out/handover/world-overhaul/prep/routes/routes.txt'
read = lambda f: json.load(open(f, encoding='utf8')); CONF = read(HERE + '/config.json')
LANDS = {'main': list(CONF['main_lands']), 'second': [l for l in 'blackwindMarsh southernWilds frostpeak emberWastes soulValley azureFoothills redDust venomJungle kunlun leviathanCoast fallenBattlefield willowmere cloudpiercer ghostlightFens mirageSands thousandIsles'.split() if l not in CONF['main_lands']]}
PC = {l: pc for pc, ls in LANDS.items() for l in ls}; ALL = LANDS['main'] + LANDS['second']
text = open(LORE + '/src/steam/spots/shipped.ts', encoding='utf8').read()
def shipped(n):
    i = text.index('export const ' + n); a = text.index('String.raw`', i) + 11; return json.loads(text[a:text.index('`)', a)])
SPOTS, TASKS = shipped('SHIPPED_SPOTS'), shipped('SHIPPED_TASKS'); land = lambda s: s.split(':')[0]
state = {}
for f in os.listdir(F + '/rows'):
    for x in read(F + '/rows/' + f): state[x['id']] = x
OPEN = {k for k, v in state.items() if v['state'] in ('ready', 'unverified', 'partial', 'missing')}
over = read(ROOT + '/unity/out/handover/world-overhaul/ledger/rows.json')['rows']; OPEN |= {x['id'] for x in over if x['state'] in ('partial', 'unverified', 'missing', 'present')}
how = read(F + '/row-tasks.json'); entry = read(F + '/entry-places.json'); runs = []

def run(name, part, pc, tier, minutes, limit, acc=None, copy=None, prep=(), game=None, script=None, rows=(), **more):
    runs.append(dict(name=name, part=part, pc=pc, tier=tier, min=round(minutes, 1), limit=limit if more.get('again_until_whole') else max(limit, round(minutes * 2)), acc=acc, copy=copy, prep=[p.split(' ') for p in prep], game=game, script=script, rows=sorted(set(rows) & OPEN), **more))

# ---- what the clicking takes, land by land: reckoned from what the places hold. The Fens of the rehearsal took 158 minutes for 82 reckoned, 84 of them wasted (mended since), and left half
# of their tasks unbegun (mended too): hence the half more. The first whole land of the real test says whether that is right.
def tally(c, x):
    """One place or one task more."""
    if 'parts' not in x:
        c['places'] += 1
        for k in ('people', 'things'):
            for y in x.get(k, []): c['who'] += 1; c['clicks'] += len(y.get('asks', [])) + 2 * len(y.get('offers', [])) + 6 * len(y.get('works', []))
        return
    c['tasks'] += 1
    for p in x['parts']:
        if p['is'] == 'marks': c['marks'] += len(p['marks'])
        else: c['clicks'] += 5 if p['is'] == 'solve' else 1
def minutes(c): return (c['who'] * 3.3 + c['clicks'] * 2.8 + c['marks'] * 7 + c['tasks'] * 6 + c['places'] * 8 * 4) / 60 * (1 if REH else 1.5)
def counted(pred):
    c = collections.Counter()
    for s in SPOTS:
        if pred(s['id']): tally(c, s)
    for t in TASKS:
        if pred(t['id'].split('.')[0]): tally(c, t)
    return c
with open(HERE + '/parts.txt', 'w', encoding='utf8', newline='\n') as f: f.writelines('%s %d\n' % (t['id'], len(t['parts'])) for t in TASKS)
def rows_click(l):
    """Rows whose own list names a person, a thing or a task of this land."""
    named = [r for r, v in how.items() if any(q.startswith(l + ':') for k in ('pages', 'tasks', 'works') for q in v.get(k, []))]
    # A row that names nothing is asked of its entry's own place: what was done there is laid before whoever reads the report.
    return named + [r for r in OPEN if r[0] == 'E' and not any(how.get(r, {}).get(k) for k in ('pages', 'tasks', 'works')) and any(land(q) == l for q in places_of(r))]
def places_of(r): p = entry.get(str(int(r[1:4])), entry.get(r[1:4], [])); return [p] if isinstance(p, str) else p
count = {l: counted(lambda q: land(q) == l) for l in ALL}
# The places that a row still open names. Those that none names are clicked through as well, but at the end of the must-do part (every-more-, late), where the owner may stop.
NEED = set()
for r in OPEN:
    named = [q for k in ('pages', 'tasks', 'works') for q in how.get(r, {}).get(k, [])]; NEED |= {q.split('.')[0] for q in named} | (set(places_of(r)) if r[0] == 'E' and not named else set())
TA = '{lore}/docs/world-plan/finish/test-account.mjs'; EV = ['-savecheck', 'lastlands', '-only', 'everything', '-answers', '{lore}/docs/world-plan/finish/guess-answers.json', '-parts', '{here}/parts.txt', '-clicked', '{acc}/everything-clicked.txt', '-shots']
T, NEW = '{here}/accounts/travelled', '{here}/accounts/untouched' # both have travelled; the second has done no task, met nobody and heard no talk anywhere

# ---- 0. first: does the clicking click? Nothing else begins on a PC before this has answered.
for pc, place in (('main', 'kunlun:westDoor'), ('second', 'ghostlightFens:warmPan')):
    if not LANDS[pc]: continue
    if not any(s['id'] == place for s in SPOTS): sys.exit('no such place: ' + place)
    run('first-' + pc, 'first', pc, 1, 8, 20, 'first', NEW, ['ready ' + land(place), 'stock %s --fetch all' % land(place)], EV + ['-land', land(place), '-places', place, '-rounds', '1', '-minutes', '12'], stop_if_empty=True)
run('first-house', 'first', 'second', 1, 4, 20, 'first-house', T, ['houses azureFoothills'], ['-savecheck', 'rooms', '-from', '60,30', '-only', 'shopCommonC at -105 E', '-each', '-shots', '-pages', '-press'], stop_if_empty=True)

# What the expansion asks to have looked at first in World-e10 (the top of SET-10.md), and the two places the rehearsal could not finish
LOOKS = [('first-guildhall-south', 'eye 2494 -1216 7 0 10 0 hour=11', 'Red Dust, the merchants\' guild: its hall found no room. What stands there now: scales, banner and crates with no house to them?'),
    ('first-guildhall-east', 'eye 2527 -1183 7 270 10 0 hour=11', 'The same from the east'), ('first-guildhall-above', 'eye 2494 -1222 26 0 32 0 hour=11', 'The same from above: is there a gap where the hall should be?'),
    ('first-stair-top', 'eye 10638 2996 4 100 18 0 hour=11', 'Cloudpiercer, the stair by the sea-fort from its top: does its first step meet the ground, or is there a ledge of more than a step?'), ('first-stair-foot', 'eye 10676 2990 4 285 0 0 hour=11', 'The same stair from its foot'),
    ('first-sheep-pen-old-spot', 'eye 5817 1285.4 2.3 180 22 0 hour=12', 'Kunlun, the sheep pen, from where it was seen before: is that spot inside a house now?'), ('first-sheep-pen-north', 'eye 5817 1312 16 180 32 0 hour=12', 'The pen from the north and above: is it there with its sheep, and does a house stand in it?'), ('first-sheep-pen-south', 'eye 5817 1246 16 0 32 0 hour=12', 'The pen from the south and above')]
STAIR = '10605.7,3038.1;10626.4,3015.2;10641,2999;10646.6,2994.6;10651.3,2993.8;10657.8,2992.6;10664.3,2991.5;10668.8,2994.9'
TOWNS = {'azureFoothills': (12, 0, 270), 'blackwindMarsh': (-1416, -3322, 160), 'cloudpiercer': (8480, 2895, 0), 'emberWastes': (6075, -635, 0), 'fallenBattlefield': (2440, -3880, 60), 'frostpeak': (4059, 2764, 180), 'ghostlightFens': (-2112, -5074, 200), 'kunlun': (7110, 868, 0), 'leviathanCoast': (9928, 267, 108), 'mirageSands': (6518, -3766, 0), 'redDust': (2320, -1330, 0), 'soulValley': (-2608.5, 1940.9, 39), 'southernWilds': (8993, -4904, 105), 'thousandIsles': (9199.1, -2103.2, 0), 'venomJungle': (4788.4, -5395, 98), 'willowmere': (-1846, -1176, 180)}
if not REH:
    os.makedirs(HERE + '/views', exist_ok=True); put = lambda n, t: open(HERE + '/views/%s.txt' % n, 'w', encoding='utf8', newline='\n').write(t)
    put('first-looks', ''.join('# %s\n%s %s\n' % (w, n, l) for n, l, w in LOOKS)); put('first-stair', 'stair|%s\n' % STAIR); put('first-capitals', ''.join('# the main town of %s, standing and running\n%s-stands stand %s %s 0 %s 12 6 hour=11\n%s-runs run %s %s 0 %s 12 6 hour=11\n' % (l, l, e, n, y, l, e, n, y) for l, (e, n, y) in TOWNS.items()))
    run('first-looks', 'first', 'second', 1, 3, 20, 'first-looks', T, [], ['-savecheck', 'views', '-views', '{here}/views/first-looks.txt'], views={n: [[], w] for n, _, w in LOOKS})
    run('first-stair', 'first', 'second', 1, 3, 20, 'first-stair', T, [], ['-savecheck', 'road', '-route', '{here}/views/first-stair.txt', '-only', 'stair', '-every', '10']) # down and up again
    run('first-gates', 'first', 'second', 1, 3, 20, 'first-gates', T, [], ['-savecheck', 'lastlands', '-only', 'yardgates', '-land', 'azureFoothills', '-shots'])
    run('first-moon-door', 'first', 'second', 1, 3, 20, 'first-moon-door', NEW, [], ['-savecheck', 'lastlands', '-only', 'bloodmoondoor', '-land', 'blackwindMarsh', '-shots'])
    for n, l, places, m in (('first-hours', 'ghostlightFens', 'eelward,craneFlats', 12), ('first-rock-village', 'thousandIsles', 'hollowRock', 8), ('first-moon-island', 'blackwindMarsh', 'moonIsland', 10), ('first-level-water', 'ghostlightFens', 'hallOfLevelWater,reedWalkersLine', 20),
        # played again: the check looked for people where their day begins, not where they are (mended on 2 January, after the first nine starts)
        ('first-hours-again', 'ghostlightFens', 'eelward,craneFlats', 12), ('first-rock-village-again', 'thousandIsles', 'hollowRock', 5)):
        ids = [l + ':' + q for q in places.split(',')]; gone = [q for q in ids if not any(s['id'] == q for s in SPOTS)]
        if gone: sys.exit('no such place: ' + ', '.join(gone))
        run(n, 'first', 'second', 1, m, 45, n, NEW, ['ready ' + l, 'stock %s --fetch all' % l], EV + ['-land', l, '-places', ','.join(ids), '-rounds', '2', '-minutes', '35'])
    run('first-moon-door-again', 'first', 'second', 1, 3, 20, 'first-moon-door-again', NEW, [], ['-savecheck', 'lastlands', '-only', 'bloodmoondoor', '-land', 'blackwindMarsh', '-shots']) # it waited for the hall's rooms where they do not come yet
    run('first-capitals', 'first', 'main', 1, 6, 30, 'first-capitals', T, [], ['-savecheck', 'views', '-views', '{here}/views/first-capitals.txt'], alone=True)
    last0 = ['-savecheck', 'lastlands', '-only', 'ranks', '-shots']; run('first-ranks', 'first', 'main', 1, 4, 20, 'first-ranks', T, [], last0, alone=True)

# ---- 1. everything at the places, clicked and played by somebody who has done nothing there. Ended and begun again every 80 minutes: a start goes on where the last one ended.
for l in ALL:
    first, more = [[s['id'] for s in SPOTS if land(s['id']) == l and (REH or (s['id'] in NEED) == yes)] for yes in (True, False)]
    for name, at, late in (('every-' + l, first, 0), ('every-more-' + l, [] if REH else more, 1)):
        if at: run(name, 'every', PC[l], 1, minutes(counted(lambda q: q in at)), 110, 'every-' + l, None if late else NEW, [] if late else ['ready ' + l, 'stock %s --fetch all' % l], EV + ['-land', l] + ([] if REH else ['-places', ','.join(at)]) + ['-rounds', '6', '-minutes', '80'], rows=[] if late else rows_click(l), again_until_whole=8, tries=4, late=late, **(dict(needs='every-' + l) if late else {}))
    # Willowmere was whole before the check was mended: once more round with the same cultivator, and only what was not clicked is clicked.
    if l == 'willowmere' and not REH: run('every-again-' + l, 'every', PC[l], 1, 45, 110, 'every-' + l, None, [], EV + ['-land', l, '-places', ','.join(first), '-rounds', '4', '-minutes', '80'], rows=rows_click(l), again_until_whole=4, tries=4, needs='every-' + l)
# ---- 2. the same one 21 days later: orders fetched, what goes on after days, and the days of the feasts
for l in ALL:
    run('later-' + l, 'later', PC[l], 1, minutes(count[l]) * 0.12, 60, 'every-' + l, None, ['stock ' + l, 'away 21'], EV + ['-land', l, '-rounds', '2', '-minutes', '35'], rows=rows_click(l), needs='every-' + l)
    # Work that waits for a day of the week, and the next part of what goes on "tomorrow": the day within a month on which most of it is open, by the pack's own engine.
    if not REH: run('later2-' + l, 'later', PC[l], 1, minutes(count[l]) * 0.08, 60, 'every-' + l, None, ['next %s 30 --engine {pack}/AscendantDao_Data/StreamingAssets/engine/engine.js' % l], EV + ['-land', l, '-rounds', '2', '-minutes', '35'], rows=rows_click(l), needs='later-' + l)
# The days of the feasts: only the places that have something on that day. In the rehearsal a whole land was gone round for it, 31 minutes for two places.
living = open(LORE + '/src/steam/living/shipped.ts', encoding='utf8').read(); dates = re.search(r'^ {2}2027: \{(.*)\}', open(LORE + '/src/data/festivals.ts', encoding='utf8').read(), re.M).group(1)
when = {f: '2027-%02d-%02d' % (int(m), int(d)) for f, m, d in re.findall(r'(\w+): \[(\d+), (\d+)\]', dates)}; FEASTS = collections.defaultdict(dict)
for e, place, f in re.findall(r'"id":"(\w+)","place":"([\w:]+)"[^{}]*?"on":\{"festival":"(\w+)"', living):
    at = {place} | {x['id'] for x in SPOTS if '"event": "%s"' % e in json.dumps(x)}; l = land(place)
    if l in PC: FEASTS[l].setdefault(when[f], set()).update(at)
for l in ALL:
    for d, at in sorted(FEASTS[l].items()):
        run('feast-%s-%s' % (l, d), 'feasts', PC[l], 1, 7 if REH else 2 + 2.5 * len(at), 30, 'every-' + l, None, ['stock %s --fetch all' % l], EV + ['-land', l] + ([] if REH else ['-places', ','.join(sorted(at))]) + ['-rounds', '1' if REH else '2', '-minutes', '15', '-wallday', d], rows=rows_click(l), needs='every-' + l)
# ---- 3. a new cultivator with nothing: a quarter of an hour in each land, everybody who talks to a stranger
for l in ALL: run('stranger-' + l, 'stranger', PC[l], 2 if l in ('azureFoothills', 'willowmere') else 3, *((15, 30) if REH else (22, 45)), 'stranger-' + l, '-', [], ['-testcultivator'] + EV + ['-land', l, '-rounds', '1', '-minutes', '14' if REH else '28'])

# ---- 4. every place on foot, saved there, opened again, a picture by day and by night. What has passed and stands in a land that was not built again is left out.
plan = read(F + '/play-places.json'); names = {}
for e, p in entry.items():
    for q in ([p] if isinstance(p, str) else p): names.setdefault(q, []).append('E%s.play' % e.zfill(3))
known = {s['id'] for s in SPOTS}; TOO = [] if REH else CONF.get('built_again_too', []) # World-e10 built these as well: what of them had passed before is played again too, but as the last of the must-do part (late), so that it can be stopped before
for l in ALL:
    todo = [q for q in sorted(names) if land(q) == l and q in known and (l in CONF['built_again'] or any(r in OPEN for r in names[q]))]
    more = [q for q in sorted(names) if land(q) == l and q in known and q not in todo] if l in TOO else []
    for name, todo, late in (('places-' + l, todo, 0), ('places-more-' + l, more, 1)):
        if todo: run(name, 'places', PC[l], 1, (1.05 if REH else 0.8) * len(todo) + 2, 90, 'every-' + l, None, [], late=late, script=['node', '{lore}/docs/world-plan/finish/play-places.mjs', 'run', l, '--pack', '{pack}', '--account', '{acc}', '--out', '{out}/walk', '--quiet', '{here}/quiet.py', '--only', ','.join(q.split(':')[1] for q in todo)], rows=[r for q in todo for r in names[q]], places=todo, needs='every-' + l)
# ---- 5. the roads between the lands, both gates; those that touch a land built again are a must, the others were walked whole on 31 December
for r in re.findall(r'^(road-[a-zA-Z]+-[a-zA-Z]+)', open(ROUTES, encoding='utf8').read(), re.M):
    a, b = r.split('-')[1:]; new = a in CONF['built_again'] or b in CONF['built_again']; too = a in TOO or b in TOO; run(r, 'roads', PC.get(b, 'second'), 1 if new or too else 3, 12 if REH else 9, 40, r, '-', [], ['-testcultivator', '-savecheck', 'road', '-route', ROUTES.replace(ROOT, '{repo}'), '-only', r, '-oneway'], late=int(not new))
for l in ALL: run('lair-' + l, 'roads', PC[l], 1 if l in CONF['built_again'] + TOO else 3, 4, 25, 'lair-' + l, '-', [], ['-testcultivator', '-savecheck', 'road', '-route', ROUTES.replace(ROOT, '{repo}'), '-only', 'lair-' + l], late=int(l not in CONF['built_again']))

# ---- 6. every kind of house: in through its door, every button clicked
groups = [g.strip().split('|') for g in open(ROOT + '/unity/out/overhaul/f3/each-groups.txt', encoding='utf8') if g.count('|') == 2] + [['camps', '2350,-3790', 'campPavilion,campTent'], ['divers', '8690,-2500,2.2', 'diversHouse']]
home = lambda g: 'azureFoothills' if g.startswith(('capital', 'mine')) else 'willowmere' if g.startswith('willow') else 'frostpeak' if g.startswith('frost') else {'soul': 'soulValley', 'dust': 'redDust', 'camps': 'fallenBattlefield'}.get(g, 'leviathanCoast')
houses = [x['id'] for x in read(F + '/rows/houses.json')]
for g, frm, only in groups:
    n = only.count(',') + 1; run('house-' + g, 'houses', PC[home(g)], 1, (1.9 if REH else 1.1) * n + 1, 120, 'house-' + g, T, ['houses ' + home(g)], ['-savecheck', 'rooms', '-from', frm, '-only', only, '-each', '-shots', '-pages', '-press'], rows=houses)
run('house-stranger', 'houses', 'second', 2, 12, 40, 'house-stranger', T, [], ['-savecheck', 'rooms', '-from', '60,30', '-only', 'shopCommonC at -105 E,cityCornerTower,sectHall (mission),sectHall (treasury),sectHall (refectory),sectHallSide (infirmary)', '-each', '-shots', '-pages', '-press'], rows=houses)
run('doors', 'houses', 'second', 2, 36, 90, script=['python', '{here}/quiet.py', 'run', '{lore}/unity/out/handover/doors/doors-check.py', '-shots'])
run('doors-folk', 'houses', 'second', 2, 8, 40, script=['python', '{here}/quiet.py', 'run', '{lore}/unity/out/handover/doors/doors-check.py', 'folk'])
run('under', 'houses', 'second', 1, 20, 60, 'under', T, [], ['-savecheck', 'under', '-shots'], late=int(not REH)) # closes no row
below = sorted(q['id'] for q in SPOTS if any('inside' in json.dumps(y) for k in ('people', 'things') for y in q.get(k, [])) or 'inside' in json.dumps(q.get('standing') or ''))
for pc in LANDS:
    b = [q for q in below if PC[land(q)] == pc]
    if b: run('under-places-' + pc, 'houses', pc, 1, 1.5 * len(b), 90, 'under-' + pc, T, [], ['-savecheck', 'under', '-only', ','.join(b), '-shots'], late=int(not REH))

# ---- 7. one aimed picture for each row that wants one: only views that name a row still open
seen, ID = set(), re.compile(r'\b(E\d{3}\.[a-z0-9]+|[SLF]\d{3,4}(?:\.\d+)?|W\d\d)\b')
def views(f):
    """(name, the line, its rows, what must be seen) of each view; the comment above it says both."""
    rows, want, out = [], '', []
    for l in open(f, encoding='utf8'):
        l = l.rstrip('\n')
        if l.startswith('#'): rows, want = ID.findall(l), l[1:].strip()
        elif l.strip(): out.append((re.split(r'[|\s]', l)[0], l, rows, want))
    return out
files = [VIEWS + '/e8-rows.txt', VIEWS + '/next-rows.txt'] + sorted(F + '/' + n for n in os.listdir(F) if re.match(r'views-(e9|aim|r2|quick|e7-rest|old-faults|by-hand)', n) and n.endswith('.txt')); pick = []
for f in files:
    for name, line, rows, want in views(f):
        mine = [r for r in rows if r in OPEN]
        if mine and name not in seen: seen.add(name); pick.append((name, line, mine, want))
os.makedirs(HERE + '/views', exist_ok=True)
for i in range(0, len(pick), 60):
    some, n = pick[i:i + 60], 'pictures-%d' % (i // 60 + 1); open(HERE + '/views/%s.txt' % n, 'w', encoding='utf8', newline='\n').writelines('# %s\n%s\n' % (w, l) for _, l, _, w in some)
    run(n, 'pictures', 'main', 1, 0.19 * len(some) + 1, 45, n, T, [], ['-savecheck', 'views', '-views', '{here}/views/%s.txt' % n], rows=[r for v in some for r in v[2]], views={v[0]: [v[2], v[3]] for v in some})

# ---- 8. people through a day, trade, boats, travel by the map, stuck and set free, old saves, stories, fights
last = lambda n, part, pc, tier, m, only=None, acc=T, prep=(), more=(), **kw: run(n, part, pc, tier, m, max(20, int(m * 3)), n, acc, prep, (['-testcultivator'] if acc == '-' else []) + ['-savecheck', 'lastlands', '-only', only or n, '-shots', *more], **kw)
for i, (n, m) in enumerate((('followed', 7), ('daywalked', 5), ('dusk-round', 13), ('dusk-far', 3), ('newwords', 15))): last(n, 'people', 'second', 2, m)
run('life', 'people', 'second', 2, 6, 25, 'life', T, [], ['-savecheck', 'life', '-shots']); run('folk', 'people', 'second', 2, 9, 40, 'folk', T, [], ['-savecheck', 'folk', '-shots'])
for w in ('soulValley:lastWarmRoom.bao', 'fallenBattlefield:quarrelsEndFord.ke'): last('trade-' + land(w), 'people', 'second', 2, 8, 'traderplay', prep=['stock ' + land(w)], more=['-trader', w])
for i, (n, m) in enumerate((('ferryride', 10), ('mountways', 6), ('swordways', 6), ('bodyways', 6), ('mountstands', 4), ('mines', 6))): last(n, 'travel', 'second', 2, m)
run('travel-by-map', 'travel', 'second', 1, 8, 30, 'by-map', T, [], ['-savecheck', 'lastlands', '-only', 'below', '-shots']); run('travel-opened-again', 'travel', 'second', 1, 4, 20, 'by-map', None, [], ['-savecheck', 'lastlands', '-only', 'below-again', '-shots'], needs='travel-by-map')
run('map', 'travel', 'second', 2, 3, 20, script=['python', '{here}/quiet.py', 'run', '{lore}/unity/out/handover/map/map-check.py', '-shots'])
for n in ('older-save-158', 'late-game-two-lives'): run('old-' + n, 'saves', 'main', 1, 1.5, 10, 'old-' + n, '{lore}/shared/fixtures/%s.json' % n, [], ['-savecheck', 'look'])
for pc in LANDS:
    for i, a in enumerate(CONF['old_accounts'][pc]): run('old-%s-%d' % (pc, i + 1), 'saves', pc, 1, 1.5, 10, 'old-%s-%d' % (pc, i + 1), a, [], ['-savecheck', 'look'])
run('keep', 'saves', 'main', 1, 3, 30, script=['python', '{here}/quiet.py', 'run', '{lore}/unity/out/handover/keep/keep-check.py'])
TALE = ['python', '{here}/quiet.py', 'run', '{lore}/unity/out/handover/stories/story-check.py']
for l in ALL: run('story-' + l, 'stories', PC[l], 2, 8, 50, script=TALE + ['big-' + l, l, '--', '-shots'])
for l in ('cloudpiercer', 'southernWilds', 'willowmere', 'blackwindMarsh', 'emberWastes', 'kunlun'): run('story-slain-' + l, 'stories', PC[l], 2, 4, 30, script=TALE + ['bigslain-' + l, 'slain', l, '--', '-shots'])
for l in ALL: run('fights-' + l, 'fights', PC[l], 2 if l in CONF['built_again'] + TOO + ['azureFoothills', 'redDust', 'venomJungle'] else 3, 6, 25, 'fights-' + l, T, [], ['-savecheck', 'fights', '-land', l, '-shots'])
last('bouts', 'fights', 'second', 2, 8)
for l in ALL: run('kings-' + l, 'mouse', PC[l], 3, 4, 30, script=['python', '{here}/quiet.py', 'run', '{lore}/unity/out/handover/hunts/lairs-check.py', '--lairs', l, '--kings'], front=True)
run('hunts', 'mouse', 'second', 2, 6, 30, script=['python', '{here}/quiet.py', 'run', '{lore}/unity/out/handover/hunts/hunts-check.py', '-shots'], front=True)
# ---- 9. an hour of play in one start: does it grow, does it slow down. Then, last of all and alone, the frame times.
run('long', 'end', 'second', 2, 60, 100, 'long', T, [], ['-savecheck', 'long', '-minutes', '55'])
for l, v in (('high', []), ('lighter', ['-lighter'])):
    for i in (1, 2): run('frames-%s-%d' % (l, i), 'end', 'main', 1, 6, 25, 'frames-%s-%d' % (l, i), '-', [], ['-testcultivator', '-bench', 'foothills', '-brief'] + v, alone=True)

ORDER = ['first', 'pictures', 'every', 'places', 'houses', 'saves', 'travel', 'later', 'feasts', 'roads', 'people', 'stories', 'stranger', 'fights', 'mouse', 'end']
BY_LAND = ('every', 'places', 'later', 'feasts') # a land is played to its end before the next, so that it can be judged while the others go on
worth = {l: len({x for r in runs if r['part'] in BY_LAND and l in r['name'] and not r.get('late') for x in r['rows']}) / sum(r['min'] for r in runs if r['part'] in BY_LAND and l in r['name'] and not r.get('late')) for l in ALL}; which = lambda r: next((l for l in ALL if r['part'] in BY_LAND and l in r['name']), '')
if REH: # lands that were built again since that pack are left out; nothing of the main PC's own
    stale = CONF['built_again']; runs = [dict(r, pc='rehearsal') for r in runs if r['part'] != 'pictures' and not r['name'].startswith(('frames-', 'old-')) and not any(l in r['name'] for l in stale)]
    one = CONF['rehearsal']['each_kind']; missing = [n for n in one if n not in {r['name'] for r in runs}]
    if missing: sys.exit('no such starts: ' + ', '.join(missing))
    for r in runs: r['tier'] = 1 if r['name'] in one else 3
    LANDS = {'rehearsal': ALL}
runs.sort(key=lambda r: (r['part'] == 'end', 0 if r['part'] == 'first' else r['tier'], 0 if REH else r.get('late', 0), ORDER.index('every' if r['part'] in BY_LAND else r['part']), -worth.get(which(r), 0), ORDER.index(r['part'])))
json.dump(runs, open(HERE + ('/runs-rehearsal.json' if REH else '/runs.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print('%d starts, %d rows named of %d open' % (len(runs), len({x for r in runs for x in r['rows']}), len(OPEN)))
t = collections.defaultdict(float)
for r in runs: t[r['part'], r['pc'], r['tier']] += r['min'] / 60
print('%-10s ' % 'hours' + '    '.join('%-20s' % (pc + ': must should rest') for pc in LANDS))
for p in ORDER: print('%-10s ' % p + '    '.join(' '.join('%6.1f' % t[p, pc, k] for k in (1, 2, 3)) for pc in LANDS))
for pc in LANDS: print(pc, ' '.join('tier %d: %.1f h' % (k, sum(v for (a, b, c), v in t.items() if b == pc and c == k)) for k in (1, 2, 3)))
