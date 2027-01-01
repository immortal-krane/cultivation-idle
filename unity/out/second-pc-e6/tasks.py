"""One sitting of every task of one land (PlacesTour, -play -rounds 6), on an account that is kept from sitting to sitting.
   python out/overhaul/c1/quiet.py run <this file> <pack name> <land> <1, 2, 3, 4, 5, festivals, uses or asks>     from quiet.py only: it puts the pack's folder in and guards the PC
   1 begins with a new account; for World-e6 the main PC has played it, and its accounts come with the folder (out/second-pc/e6/accounts/<land>-1). 2 goes on with it at least 25 minutes later, for what says "come back tomorrow". Both are plain play.
   3 and 4 are readied by the expansion's test-account.mjs: 3 gets the goods, rank and crafts the tasks ask for, and both wake on the day on which most is offered.
   festivals: one more sitting for each festival of the real calendar on which the land has a task, in the order of the dates.
   uses: everything the pages of the land offer is pressed through once (-use), twice over with at least 21 days of the game between, from the last sitting there is. Both accounts are kept (accounts/<land>-uses and -uses-again).
   5: the next sitting on the newest account there is, readied again. asks: the asking tour (-use -asks -pagepics) on the newest account, stocked first: every craft at 30, 60 of each good.
   Before asks and the first uses, what is still being made is taken off the list (--fetch all): with four things in the making nobody takes an order. Not before uses-again, which is to show orders being fetched.
   Each sitting plays a copy of what the one before it left, so nothing is spoilt when one is cut off.
   What is done is read from the save afterwards, not from the tour's word. Results: unity/out/second-pc/<pack>/tasks-<land>-<sitting>/, and all lands in tasks.md beside it."""
import json, os, shutil, subprocess, sys, time
sys.stdout.reconfigure(encoding='utf8', errors='replace')
pack, land, which = sys.argv[1:4]; here = os.path.dirname(os.path.abspath(__file__))
unity = 'C:/Users/keife/Project/cultivation-idle/unity'; base = '%s/out/second-pc/%s' % (unity, pack)
exe = unity + '/Builds/World/AscendantDao.exe'; kept = lambda n: '%s/accounts/%s-%s' % (base, land, n)
tasks = [t for t in json.load(open(here + '/tasks.json', encoding='utf8')) if t[0].startswith(land + ':')]
if not tasks: sys.exit('FAIL no tasks known for ' + land)
def steps(acc):
    d = json.load(open(acc + '/slot0.json', encoding='utf8'))['data']
    return ((json.loads(d) if isinstance(d, str) else d).get('known') or {}).get('steps') or {}
def finished(acc): now = steps(acc); return [i for i, parts in tasks if now.get(i, 0) >= parts]
def away(acc, days): # the tool's "next" takes the first day on which most tasks are open, which can be tomorrow or none at all; the longest order, bed or loan takes 20 days
    f = acc + '/slot0.json'; row = json.load(open(f, encoding='utf8')); s = json.loads(row['data']) if isinstance(row['data'], str) else row['data']; gone = (time.time() * 1000 - s['lastUpdate']) / 1440000
    if gone >= days: return print('away: %.0f days, enough' % gone, flush=True)
    s['lastUpdate'] = int(time.time() * 1000) - (days * 1440 + 60) * 1000; s['edited'] = True; s.pop('csum', None); row['data'] = json.dumps(s, ensure_ascii=False) if isinstance(row['data'], str) else s
    json.dump(row, open(f, 'w', encoding='utf8'), ensure_ascii=False); print('away: %d days instead of %.0f' % (days, gone), flush=True)
def leave(acc): # Willowmere: "Draw the line" at the sluice shuts two tasks of the Roofs Below for good (roofsBelow.rhythm, .wall). The first choice stands, so the other one is put into the save
    f, what = acc + '/slot0.json', 'willowmere:sluiceUnderTheDyke.mend'; row = json.load(open(f, encoding='utf8')); s = json.loads(row['data']) if isinstance(row['data'], str) else row['data']; was = s['known']['chose'].get(what)
    if was != 'mend': return print('leave: the choice was %s, nothing changed' % was, flush=True)
    s['known']['chose'][what] = 'leave'; s['edited'] = True; s.pop('csum', None); row['data'] = json.dumps(s, ensure_ascii=False) if isinstance(row['data'], str) else s
    json.dump(row, open(f, 'w', encoding='utf8'), ensure_ascii=False); print('leave: the sluice is left as it is, instead of mended', flush=True)
# What the makers ask for and `stock` does not give (read from the orders rounds of 31 December, "you have 0"), 60 of each. At Qu Suyin's the robe is fifth on the list and four can be made
# at a time, so there the goods that only the four others need are taken out of the ring, and the robe is the first that can be ordered.
GOODS = {'townFrostmarch': 'goose_feather', 'townColdforge': 'spirit_jade', 'apesWinery': 'wine_yeast wine_jar jar_seal moonshadow_grass', 'townPinegate': 'cloud_pine', 'townStarsilver': 'starsilver_ore starsilver_thread hardwood_staff',
    'thornappleHideout': 'medicine_jar', 'townPearlhaven': 'spirit_jade', 'quSilkCourt': 'woven_silk'}
NONE = {'quSilkCourt': 'xuan_sheet rabbit_fur beeswax twisted_rope'}
def goods(place):
    def give(acc):
        f = acc + '/slot0.json'; row = json.load(open(f, encoding='utf8')); s = json.loads(row['data']) if isinstance(row['data'], str) else row['data']; bank = s['bank']
        for g in GOODS.get(place, '').split(): bank[g] = max(bank.get(g, 0), 60)
        gone = [k for k in list(bank) if any(k.startswith(g) for g in NONE.get(place, '').split())] # the better grades too: their names begin with the plain one's
        for k in gone: del bank[k]
        s['edited'] = True; s.pop('csum', None); row['data'] = json.dumps(s, ensure_ascii=False) if isinstance(row['data'], str) else s
        json.dump(row, open(f, 'w', encoding='utf8'), ensure_ascii=False); print('goods: given %s; taken out %s' % (GOODS.get(place, 'nothing'), ' '.join(gone) or 'nothing'), flush=True)
    return give
def tool(acc, how): # the expansion's tool, from the packed branch; its engine is the pack's own, laid in by setup.sh
    a = ['node', here + '/lore/docs/world-plan/finish/test-account.mjs', acc, how.split()[0], land, *how.split()[1:]] + (['--engine', unity + '/AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js'] if how.split()[0] == 'next' else [])
    p = subprocess.run(a, capture_output=True, text=True, encoding='utf8', errors='replace', timeout=1800)
    if p.returncode: sys.exit('NO RESULT the test account could not be readied (%s): %s' % (how, (p.stderr or p.stdout)[-600:]))
    print('%s: %s' % (how, p.stdout.strip()), flush=True); return p.stdout.strip()
def keep(acc, n): shutil.rmtree(kept(n), ignore_errors=True); shutil.copytree(acc, kept(n), copy_function=shutil.copyfile)
def before_(n):
    if not os.path.exists(kept(n) + '/slot0.json'): sys.exit('MISSING sitting %s of %s was never played to its end' % (n, land))
    return kept(n)
def newest(but=()): return max((d for d in os.listdir(base + '/accounts') if d.startswith(land + '-') and not any(b in d for b in but) and os.path.exists(base + '/accounts/' + d + '/slot0.json')), key=lambda d: os.path.getmtime(base + '/accounts/' + d + '/slot0.json'), default=land + '-3')[len(land) + 1:]
def sit(name, come_from, how=(), extra=()):
    out = '%s/tasks-%s-%s' % (base, land, name); shutil.rmtree(out, ignore_errors=True); os.makedirs(out); acc = out + '/account'; before = {}
    if come_from:
        shutil.copytree(come_from, acc); own = finished(acc); said = [h(acc) if callable(h) else away(acc, h) if isinstance(h, int) else leave(acc) if h == 'leave' else tool(acc, h) for h in how]; before = steps(acc)
        if finished(acc) != own: sys.exit('NO RESULT the tool changed the tasks of the land itself')
    else: os.makedirs(acc)
    p = subprocess.Popen([exe, '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', '-testcultivator', '-account', acc, '-out', out, '-logFile', out + '/log.txt',
        '-places', '-land', land, '-play', '-rounds', '6', '-pages', *extra], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try: code = p.wait(5400)
    except subprocess.TimeoutExpired: p.kill(); p.wait(); sys.exit('NO RESULT %s: not through after 90 minutes' % land)
    print('exit', code); print('exceptions in the log:', open(out + '/log.txt', encoding='utf8', errors='replace').read().count('Exception'))
    told = open(out + '/places-tour.txt', encoding='utf8', errors='replace').read().strip() if os.path.exists(out + '/places-tour.txt') else ''
    last = told.split('\n')[-1]
    if not (last.startswith('ALL PASS') or 'FAILED,' in last): sys.exit('NO RESULT %s: the tour did not come to its end; its last line: %s' % (land, last[:200]))
    print(told); after = steps(acc); done = finished(acc); lost = [k for k in before if after.get(k, 0) < before[k]]
    if come_from: print(('FAIL the save lost what was done: ' + ', '.join(lost)) if lost else 'PASS the save was opened again as it was left: %d steps, none lost' % len(before))
    keep(acc, name); line = '%s, sitting %s%s: %d of %d tasks done by the save' % (land, name, ' (readied)' if name not in ('1', '2') else '', len(done), len(tasks)); print('SAVE ' + line, flush=True)
    with open(base + '/tasks.md', 'a', encoding='utf8', newline='\n') as f:
        f.write('\n### %s (%s)\n\nDone: %s\n\nNot done: %s\n' % (line, time.strftime('%d %b %H:%M'), ', '.join(i.split(':', 1)[1] for i in done) or 'none', ', '.join(i.split(':', 1)[1] for i, _ in tasks if i not in done) or 'none'))
if which == '1': sit('1', None)
elif which == '2':
    wait = os.path.getmtime(before_(1) + '/slot0.json') + 25 * 60 - time.time()
    if wait > 0: print('waits %.0f minutes for the next day of the game' % (wait / 60), flush=True); time.sleep(wait)
    sit('2', kept(1))
elif which == '3': sit('3', before_(2), ('ready', 'next'))
elif which == '4': sit('4', before_(3), ('next',))
elif which in ('5', 'asks'):
    come = newest(); print('goes on from sitting', come); sit(which, before_(come), ('ready', 'next') if which == '5' else ('stock --fetch all', 'next'), () if which == '5' else ('-use', '-asks', '-pagepics'))
elif which == 'festivals':
    come = 5 if os.path.exists(kept(5) + '/slot0.json') else 4; t = base + '/dates-' + land; shutil.rmtree(t, ignore_errors=True); shutil.copytree(before_(come), t); days = []
    for l in tool(t, 'festivals').split('\n'):
        if l.strip() and l.split()[0] not in days: days.append(l.split()[0])
    shutil.rmtree(t)
    if not days: print('PASS no task of this land waits for a festival')
    for d in days: sit('festival-' + d, kept(come), (), ('-wallday', d)); come = 'festival-' + d
elif which in ('uses', 'orders'): # orders: the same once more, for a land whose makers had their hands full in uses
    for n in (which, which + '-again'): # what was ordered, sown or sat down to at the first is fetched at the second
        come = which if n.endswith('-again') else 'uses-again' if which == 'orders' else newest(('-uses', '-orders'))
        print('goes on from sitting', come); sit(n, before_(come), ('next', 21) if n.endswith('-again') else (('leave',) if n == 'orders' and land == 'willowmere' else ()) + ('stock --fetch all', 'next'), ('-use',)); f = '%s/tasks-%s-%s/places-uses.txt' % (base, land, n)
        if not os.path.exists(f): sys.exit('NO RESULT the tour wrote no places-uses.txt')
        print('places-uses.txt: %d lines' % len(open(f, encoding='utf8', errors='replace').read().split('\n')))
elif which.startswith('maker-'): # one place alone, so that all four orders are free for who works there: ordered, and fetched 21 days later
    place = which[len('maker-'):]; first = newest(('-maker-',)); print('goes on from sitting', first)
    for n in (which + '-orders', which + '-orders-again'):
        again = n.endswith('-again'); sit(n, before_(which + '-orders' if again else first), ('next', 21) if again else ('stock --fetch all', goods(place), 'next'), ('-use', '-only', land + ':' + place))
        f = '%s/tasks-%s-%s/places-uses.txt' % (base, land, n)
        if not os.path.exists(f): sys.exit('NO RESULT the tour wrote no places-uses.txt')
        told = open(f, encoding='utf8', errors='replace').read().split('\n')
        for x in told:
            if '] make:' in x or '] take:' in x or '] take ' in x: print('ORDER ' + x.strip()[:200])
        print('orders taken: %d, refused for want of a free place: %d' % (sum('It is being made' in x for x in told), sum('4 things being made already' in x for x in told)))
else: sys.exit('which sitting? 1, 2, 3, 4, 5, festivals, uses, orders, maker-<place> or asks')
