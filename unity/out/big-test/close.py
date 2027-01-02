"""What the big test has shown, row by row. It plays nothing and writes into no ledger.
   python close.py --rehearsal    the same for the rehearsal: results/rehearsal, its facts in Reference/Big-test-rehearsal.json. Its rows go to would-close.txt and into no ledger
   python close.py            after every start go.py calls it by itself; it reads results/<pc>, puts the facts of this PC into the notes (Reference/Big-test-<pc>.json) and
                              joins them with the other PC's
Written beside this file, in report/:
   close.txt      rows that are shown, one line each, as ledger.mjs takes them (node ledger.mjs batch <file>); the overhaul's own rows in close-overhaul.txt
   look.txt       pictures somebody has to look at, each with what must be seen in it. The answers go into seen.txt: "<picture> yes" or "<picture> no <why>"; then close.py again
   read.txt       rows whose words ask for more than a button that works: what was clicked and said at their place, for whoever judges them
   faults.txt     every FAIL, every button of which nothing came, every mark that did not count, every place nobody reached: once each, with how often
   open.txt       rows this test did not show, and why
When a row closes: a task row when each of its tasks was done in the window; a button row when each thing it names was stood before and all its open buttons answered; the row of a
whole place when it was walked to, saved and opened again, everybody and everything there was met, all its tasks are done and its two pictures were seen. Nothing else closes by itself."""
import collections, glob, json, os, re, sys
sys.stdout.reconfigure(encoding='utf8', errors='replace')
HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/'); ROOT = os.path.abspath(HERE + '/../../..').replace('\\', '/'); RES = os.environ.get('BIGTEST_OUT'); REH = '--rehearsal' in sys.argv; REP = (RES + '/report') if RES else HERE + ('/report-rehearsal' if REH else '/report'); SEEN = (RES or HERE) + ('/seen-rehearsal.txt' if REH else '/seen.txt')
LORE = os.environ.get('BIGTEST_LORE') or HERE + ('/lore-rehearsal' if REH else '/lore'); F = LORE + '/docs/world-plan/finish'; NOTES = None if RES else ROOT + '/Reference'; read = lambda f: json.load(open(f, encoding='utf8')); quiet = '--quiet' in sys.argv; os.makedirs(REP, exist_ok=True)
runs = {r['name']: r for r in read(os.environ.get('BIGTEST_RUNS') or HERE + ('/runs-rehearsal.json' if REH else '/runs.json'))}; conf = read(HERE + '/config.json')
short = lambda s, n=160: re.sub(r'\s+', ' ', s or '')[:n].strip()

CLOCK = re.compile(r'buffs#\d+\.remainingSec \S+ to \S+?(?:, |$)') # a potion's own clock runs on whatever is clicked: that is no answer to a click
def answered(x, after):
    """Whether something came of a click: words, a page or a change in the save other than a clock, or what it began (a seat, a boat, a night, a bout), which is the line behind it."""
    return x['came'] == 'yes' and bool(x['says'] or x['page'] or CLOCK.sub('', x['save']).strip(', ') or after.get('what') == 'began' and after.get('who') == x['who'])

def finished(x, lines):
    """Whether a task is done. The check looks at the save the moment the last page closes, and can be too early: then the save's own count says it, or the task's page when it is opened again later. Both only for a task begun in this window and not done before."""
    if x['done'] == 'yes': return True
    row = 'task:' + x['task']
    if not any(y['what'] == 'click' and y['id'] == row + '>begin' for y in lines) or int(x['before'] or 0) >= int(x['parts'] or 0) > 0: return False
    later = lines[next(i for i, y in enumerate(lines) if y is x) + 1:]
    return int(x['steps'] or 0) >= int(x['parts'] or 0) > 0 or any(y['what'] == 'click' and y['id'] == row and 'You have done this' in y['page'] for y in later)

def gather(pc, d):
    """The facts of one PC, small enough for the notes: [who, button, came, changed the save, where it is written], tasks, places, houses, pictures, faults."""
    o = dict(pc=pc, state=read(d + '/state.json'), met={}, clicks=[], tasks={}, places={}, house=[], pics={}, faults=collections.Counter(), missed={})
    for name, s in o['state'].items():
        out, r = d + '/' + name, runs.get(name, {})
        if os.path.exists(out + '/everything.jsonl'):
            lines = []
            for l in open(out + '/everything.jsonl', encoding='utf8'):
                try: lines.append(json.loads(l))
                except ValueError: continue # the line that was being written when the owner opened their game
            for x, after in zip(lines, lines[1:] + [{}]):
                w = x.get('who', '')
                if x['what'] in ('page', 'place'): o['met'].setdefault(w, name)
                elif x['what'] == 'click':
                    x['save'] = CLOCK.sub('', x['save']).strip(', '); came = answered(x, after); o['clicks'].append([w, x['id'], came, bool(x['save']), name, short(x['label'], 60), short(x['says'] or x['page'] or x['save'], 220), x['stood'] == 'yes'])
                    if not came: o['faults']['nothing comes of a click: %s "%s" [%s]' % (w, short(x['label'], 60), x['id'])] += 1
                elif x['what'] == 'task' and not (o['tasks'].get(x['task'], [0])[0]): o['tasks'][x['task']] = [finished(x, lines), name, '' if finished(x, lines) else x['why not'], x['marks'], x['presses']]
                elif x['what'] == 'mark' and x['counted'] != 'yes': o['faults']['a mark does not count: %s, %s (%s)' % (x['task'], x['id'], x['way'])] += 1
                elif x['what'] == 'mark' and 'shut' in x['way']: o['faults']['a mark that cannot be walked to: %s, %s' % (x['task'], x['id'])] += 1
                elif x['what'] == 'miss': o['missed'][w] = x['why']
        for f in glob.glob(out + '/savecheck-*.txt') + glob.glob(out + '/go-*.log'):
            if 'sofar' in f or 'rooms-press' in f: continue
            for l in open(f, encoding='utf8', errors='replace'):
                if l.startswith('FAIL') and 'nothing comes of it in six seconds' not in l: o['faults'][name + ': ' + short(l[5:], 260)] += 1
        for l in open(out + '/savecheck-rooms-press.txt', encoding='utf8') if os.path.exists(out + '/savecheck-rooms-press.txt') else []:
            m = re.match(r'(PRESSED|DONE|READ|BEGUN|SHUT|LEFT|NOTHING) (.*)', l)
            if m: o['house'].append([m[1], short(m[2], 330), name])
            if m and m[1] == 'NOTHING': o['faults']['nothing comes of a click: ' + short(m[2], 200)] += 1
        for p in glob.glob(out + '/*.png'):
            n = re.sub(r'^(view|savecheck|views)-', '', os.path.basename(p)[:-4])
            if n in r.get('views', {}): o['pics'][n] = os.path.relpath(p, HERE).replace('\\', '/')
        if r.get('part') == 'places' and os.path.exists(out + '/walk/state.json'): places(o, out + '/walk', r)
    o['faults'] = dict(o['faults']); log = d + '/go.log'; o['log'] = open(log, encoding='utf8').read().split('\n')[-60:] if os.path.exists(log) else []; return o # the other PC reads how it went, too

def places(o, walk, r):
    """Each place: walked to, saved in, opened again, two pictures. Judged by play-places.mjs, which knows the ways."""
    import subprocess
    q = subprocess.run(['node', F + '/play-places.mjs', 'judge', walk], capture_output=True, text=True, encoding='utf8', errors='replace')
    for m in re.finditer(r'^(OPEN|LOOK|PROVEN) (\S+) .*?\n\s+yes: (.*?)(?:\n\s+no:  (.*))?$', q.stdout, re.M):
        no = [n for n in (m[4] or '').split('; ') if n and not n.startswith('not done yet')]; o['places'][m[2]] = [not no, m[3], '; '.join(no)] # its tasks are judged here, by the clicks
        for h in ('day', 'night'):
            for p in glob.glob('%s/views-*/%s-%s.png' % (walk, m[2].split(':')[1], h)): o['pics']['%s-%s' % (m[2], h)] = os.path.relpath(p, HERE).replace('\\', '/')

facts = []
for pc in ('rehearsal',) if REH else ('main', 'second'):
    d = RES if RES else HERE + '/results/' + pc; n = NOTES and NOTES + '/Big-test-%s.json' % pc
    if os.path.exists(d + '/state.json') and (not RES or pc != 'second'):
        facts.append(gather(pc, d))
        if n: json.dump(facts[-1], open(n, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    elif n and os.path.exists(n): facts.append(read(n))
if not facts: sys.exit('nothing was played yet')
met, tasks, place, pics, missed, clicks, faults, house = {}, {}, {}, {}, {}, collections.defaultdict(list), collections.Counter(), []
for o in facts:
    met.update(o['met']); place.update(o['places']); pics.update(o['pics']); missed.update(o['missed']); faults.update(o['faults']); house += o['house']
    for t, v in o['tasks'].items():
        if not tasks.get(t, [0])[0]: tasks[t] = v
    for c in o['clicks']: clicks[c[0]].append(c)
seen = {}
if os.path.exists(SEEN):
    for l in open(SEEN, encoding='utf8'):
        w = l.split(None, 2)
        if len(w) > 1 and w[1] in ('yes', 'no'): seen[w[0]] = (w[1] == 'yes', w[2].strip() if len(w) > 2 else '')

text = open(F + '/../../../src/steam/spots/shipped.ts', encoding='utf8').read()
def shipped(n): i = text.index('export const ' + n); a = text.index('String.raw`', i) + 11; return json.loads(text[a:text.index('`)', a)])
SPOTS = {s['id']: s for s in shipped('SHIPPED_SPOTS')}; of = collections.defaultdict(list)
for t in shipped('SHIPPED_TASKS'): of[t['id'].rsplit('.', 1)[0]].append(t['id'])
how, entry, rows = read(F + '/row-tasks.json'), read(F + '/entry-places.json'), {}
for f in glob.glob(F + '/rows/*.json'):
    for x in read(f): rows[x['id']] = x
over = {x['id']: x for x in read(ROOT + '/unity/out/handover/world-overhaul/ledger/rows.json')['rows']}
OPEN = [k for k, v in rows.items() if v['state'] in ('ready', 'unverified', 'partial', 'missing')]; OVER = [k for k, v in over.items() if v['state'] in ('partial', 'unverified', 'missing', 'present')]
view_of = collections.defaultdict(list)
for r in runs.values():
    for v, (rs, want) in (r.get('views') or {}).items():
        for x in rs: view_of[x].append((v, want))
close, close_over, look, rd, left = [], [], {}, [], []; named = collections.defaultdict(list)
for r in runs.values():
    for x in r['rows']: named[x].append(r['name'])

def who_ok(w):
    """(yes, what was shown or what is missing) of a person or a thing: stood before, and each open button answered."""
    c = clicks.get(w, [])
    if not c: return False, w + (': not reached: ' + missed[w] if w in missed else ': met, and no button was open' if w in met else ': not played')
    bad = [x for x in c if not x[2]]; off = [x for x in c if not x[7]]
    return (False, '%s: nothing comes of "%s"' % (w, bad[0][5])) if bad else (False, w + ': clicked from too far off') if off else (True, '%s: %d buttons clicked, each answered (%s)' % (w, len(c), ', '.join(x[5] for x in c[:4])))
def work_ok(w):
    """A work is named "<place>.<work>": a person or a thing of that name, or a button whose own name ends in it."""
    if w in clicks: return who_ok(w)
    p, n = w.rsplit('.', 1); c = [x for k, v in clicks.items() if k.rsplit('.', 1)[0] == p for x in v if re.search(r'(^|[:.>])%s($|[:.>@])' % re.escape(n), x[1])]; good = [x for x in c if x[2] and x[7]]
    return (True, '%s: "%s" at %s: %s' % (w, good[0][5], good[0][0], good[0][6])) if good and len(good) == len(c) else (False, w + (': nothing comes of it' if c else ': not clicked'))
def task_ok(t): v = tasks.get(t); return (True, '%s done in the window, %s marks on foot, %s presses' % (t, v[3], v[4])) if v and v[0] else (False, t + (': not to its end: ' + v[2] if v else ': never open'))
def pictures(r):
    """(all there are say yes, words) of the aimed pictures of a row; None when it has none."""
    vs = view_of.get(r)
    if not vs: return None
    for v, want in vs:
        if v in pics and v not in seen: look[v] = (pics[v], want)
    yes = [v for v, _ in vs if seen.get(v, (0,))[0]]; no = [v for v, _ in vs if v in seen and not seen[v][0]]
    return (bool(yes) and not no, 'seen in ' + ', '.join(yes) if yes and not no else 'its picture does not show it: ' + seen[no[0]][1] if no else 'its picture waits for a look' if any(v in pics for v, _ in vs) else 'its picture was not taken')
def pages_at(r): p = entry.get(str(int(r[1:4])), entry.get(r[1:4], [])) if r[0] == 'E' else []; return [p] if isinstance(p, str) else p

for r in OPEN:
    h = how.get(r, {}); kind = h.get('how'); ok, why, need_reader = False, '', bool(h.get('note') or h.get('unknown')); pic = pictures(r)
    if kind == 'whole':
        ps = pages_at(r); said, bad = [], []
        for p in ps:
            v = place.get(p); (said if v and v[0] else bad).append('%s: %s' % (p, v[1] if v and v[0] else v[2] if v else 'the walk there was not played'))
            all_ = [p + '.' + y['id'] for k in ('people', 'things') for y in SPOTS.get(p, {}).get(k, [])]; gone = [w for w in all_ if w not in met and w not in clicks]; (bad if gone else said).append('%d of %d people and things met%s' % (len(all_) - len(gone), len(all_), ', not ' + ', '.join(g.split('.')[-1] for g in gone[:6]) if gone else ''))
            un = [t for t in of.get(p, []) if not task_ok(t)[0]]; (bad if un else said).append('%d of %d tasks done in the window%s' % (len(of.get(p, [])) - len(un), len(of.get(p, [])), ', not ' + ', '.join(t.split('.')[-1] for t in un[:6]) if un else ''))
            for hh in ('day', 'night'):
                n = '%s-%s' % (p, hh)
                if n in seen and seen[n][0]: said.append('seen by ' + hh)
                elif n in seen: bad.append('by %s it is not to be seen: %s' % (hh, seen[n][1]))
                elif n in pics: look[n] = (pics[n], 'the place %s by %s, plainly to be made out' % (p, hh)); bad.append('its picture by %s waits for a look' % hh)
                else: bad.append('no picture by ' + hh)
        ok, why = bool(ps) and not bad, '; '.join(said if not bad else bad); need_reader = False
    elif kind in ('task', 'press') or (h.get('tasks') or h.get('works') or h.get('pages')):
        parts = [task_ok(t) for t in h.get('tasks', [])] + [who_ok(w) if w in clicks or w in met or w in missed or w.count('.') != 1 else work_ok(w) for w in h.get('pages', [])] + [work_ok(w) for w in h.get('works', [])]
        ok = bool(parts) and all(a for a, _ in parts) and kind in ('task', 'press'); why = '; '.join(b for a, b in parts if a == all(x for x, _ in parts)); need_reader |= kind not in ('task', 'press') and bool(parts) and all(a for a, _ in parts)
    elif kind == 'house': need_reader, why = True, ''
    else: need_reader = True
    if pic and pic[0]: ok, why, need_reader = ok or kind in ('look', None, 'map', 'other'), (why + '; ' if why else '') + pic[1], need_reader and kind not in ('look', None)
    elif pic and not ok: why = (why + '; ' if why else '') + pic[1]
    if ok and not need_reader: close.append('%s state=done | build=%s | evidence=%s' % (r, conf['rehearsal' if REH else 'pack']['name'] or 'big test', short(why.replace('|', '/'), 900))); continue
    mine = [w for p in pages_at(r) for k in ('people', 'things') for y in SPOTS.get(p, {}).get(k, []) for w in [p + '.' + y['id']] if w in clicks] if need_reader else []
    if ok or mine or need_reader and kind == 'house' and house:
        rd.append((r, h.get('note') or '', why, sum(len(clicks[w]) for w in mine), mine)); continue
    left.append((r, why or ('nothing of it was played: ' + ', '.join(named[r][:3]) if named[r] else 'no start of this test can show it (%s)' % (kind or 'never sorted'))))
for r in OVER:
    pic = pictures(r)
    if pic and pic[0]: close_over.append('%s %s' % (r, pic[1]))
    else: left.append((r, pic[1] if pic else short(over[r].get('next') or 'its row says nothing of what it wants')))

def write(n, lines): open(REP + '/' + n, 'w', encoding='utf8', newline='\n').write('\n'.join(lines) + '\n')
write('would-close.txt' if REH else 'close.txt', close); write('close-overhaul.txt', close_over); write('look.txt', ['%s\n   %s\n   must be seen: %s' % (v, p, w) for v, (p, w) in sorted(look.items())]); write('open.txt', ['%s: %s' % x for x in sorted(left)])
out = []
for r, note, why, n, mine in sorted(rd):
    out.append('%s  %s' % (r, short(rows[r].get('ask'), 300))); out.append('   asked besides: ' + note if note else ''); out.append('   shown: ' + why if why else '')
    if how.get(r, {}).get('how') == 'house': # the house lines that share the most words with the row
        words = set(re.findall(r'[a-z]{4,}', (rows[r].get('ask', '') + ' ' + re.sub(r'.*?opens?|World-e8:.*', '', rows[r].get('evidence', ''))).lower())) - {'with', 'from', 'their', 'what', 'that', 'this', 'have', 'page', 'house', 'button', 'pressed'}; best = sorted(((len(words & set(re.findall(r'[a-z]{4,}', l.lower()))), k, l, run) for k, l, run in house if k != 'SHUT'), reverse=True)[:5]; out += ['   %s %s (%s)' % (k, l, run) for c, k, l, run in best if c]
    for w in mine[:12]: out += ['   %s "%s": %s%s' % (w, c[5], c[6], '' if c[2] else ' NOTHING') for c in clicks[w][:8]]
write('read.txt', [l for l in out if l])
write('faults.txt', ['%4d x  %s' % (n, t) for t, n in sorted(faults.items(), key=lambda q: (-q[1], q[0]))] + ['not reached: %s: %s' % x for x in sorted(missed.items()) if x[0] not in clicks])
st = collections.Counter(s.get('state') for o in facts for s in o['state'].values()); mins = sum(s.get('minutes', 0) for o in facts for s in o['state'].values())
head = ['# The big test', '', '%d starts whole, %d given up, of %d; %.1f hours of play.' % (st['whole'], st['given up'], len(runs), mins / 60), '%d clicks at %d people and things, %d tasks done in the window, %d not to their end, %d places walked to.' % (sum(map(len, clicks.values())), len(clicks), sum(v[0] for v in tasks.values()), sum(not v[0] for v in tasks.values()), len(place)), '', '| | expansion | overhaul |', '|---|---:|---:|', '| closes by itself (close.txt) | %d | %d |' % (len(close), len(close_over)), '| a reader has to judge it (read.txt) | %d | 0 |' % len(rd), '| not shown (open.txt) | %d | %d |' % (sum(x[0] in rows for x in left), sum(x[0] not in rows for x in left)), '', '%d pictures wait for a look (look.txt). %d different faults (faults.txt).' % (len(look), len(faults))] + ['', 'Given up: ' + ', '.join(n for o in facts for n, s in o['state'].items() if s.get('state') == 'given up')]
write('REPORT.md', head)
if not quiet: print('\n'.join(head))
