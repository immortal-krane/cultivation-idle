"""What closing the game in the middle of things leaves (Scripts/Game/KeepTour.cs), on throwaway saves of the check's own.
   python keep-check.py                          Greymane's fight closed in the middle, opened, won, closed, opened: about six minutes
   python keep-check.py --lairs all              the same at every terror's lair: long, so in the background
   python keep-check.py --lands redDust,frostpeak   closed and opened in each of these lands instead, and "all" for all sixteen
   python keep-check.py --save <folder> <land>   only makes the save
The report is unity/out/keepcheck/report.txt."""
import json, os, shutil, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.abspath(here + '/../../../..'); out = repo + '/unity/out/keepcheck'; exe = repo + '/unity/Builds/World/AscendantDao.exe'
LANDS = 'azureFoothills willowmere blackwindMarsh redDust emberWastes frostpeak kunlun mirageSands leviathanCoast soulValley venomJungle thousandIsles ghostlightFens fallenBattlefield cloudpiercer southernWilds'.split()
engine = next(a for a in (repo + '/unity/Builds/World/AscendantDao_Data/StreamingAssets/engine/engine.js', repo + '/unity/AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js') if os.path.exists(a))
arg = lambda name: sys.argv[sys.argv.index(name) + 1] if name in sys.argv else None
lines = []

def say(line):
    print(line, flush=True); lines.append(line); os.makedirs(out, exist_ok=True)
    with open(out + '/report.txt', 'w', encoding='utf8') as f: f.write('\n'.join(lines) + '\n')

def ok(good, what): say(('PASS ' if good else 'FAIL ') + what)

def make(folder, land, counts):
    shutil.rmtree(folder, ignore_errors=True); os.makedirs(folder)
    subprocess.run(['node', here + '/lair-save.cjs', engine, folder + '/new.json', land, counts], check=True)
    with open(folder + '/new.json', encoding='utf8') as f: d = json.load(f)
    os.remove(folder + '/new.json')
    with open(repo + '/shared/fixtures/late-game-two-lives.json', encoding='utf8') as f: stamp = json.load(f)['stamp']
    with open(folder + '/slot0.json', 'w', encoding='utf8') as f: json.dump({'stamp': stamp, 'slot': 0, 'data': d}, f)

def saved(acc):
    with open(acc + '/slot0.json', encoding='utf8') as f: return json.load(f)['data']

def step(acc, land, what):
    """One start of the game. False when it wrote no end: it fell over, or never came so far."""
    name = land + '-' + what; report = out + '/savecheck-' + name + '.txt'; log = out + '/' + name + '.log'
    if os.path.exists(report): os.remove(report)
    try: subprocess.run([exe, '-savecheck', 'keep', '-step', what, '-region', land, '-name', name, '-account', acc, '-out', out, '-logFile', log, '-screen-width', '1280', '-screen-height', '720', '-screen-fullscreen', '0'], timeout=1500)
    except subprocess.TimeoutExpired: ok(False, name + ': the game did not close within 25 minutes')
    text = open(report, encoding='utf8').read().strip() if os.path.exists(report) else ''
    for line in text.split('\n'):
        if line: say(line.split(' ', 1)[0] + ' ' + name + ': ' + line.split(' ', 1)[-1])
    thrown = open(log, encoding='utf8', errors='replace').read().count('Exception') if os.path.exists(log) else -1
    if thrown: ok(False, name + ': exceptions in the log: ' + str(thrown))
    whole = text.endswith('NOTE closed')
    if not whole: ok(False, name + ': it did not come to its end')
    return whole and 'FAIL' not in text and 'drove them off' not in text

def bag(d): return {k: v for k, v in d['bank'].items() if v}

def lair(land):
    acc = out + '/acc-' + land; make(acc, land, land); before = saved(acc); mark = 'hunted_terror_' + land; slain = lambda d: bool(d['wilds']['terrors'].get(land, {}).get('slain'))
    if not step(acc, land, 'fight'): return
    mid = saved(acc)
    ok(not slain(mid) and mid['stats'].get(mark, 0) == before['stats'].get(mark, 0), land + ': closed in the middle, the save counts no kill')
    ok(mid['spiritStones'] == before['spiritStones'] and bag(mid) == bag(before), land + ': and nothing was paid for it')
    ok(0 < mid['player']['hp'] < before['player']['hp'], land + ': the wound is in the save: %.0f of %.0f' % (mid['player']['hp'], before['player']['hp']))
    if not step(acc, land, 'again'): return
    won = saved(acc)
    ok(slain(won) and won['stats'].get(mark, 0) - before['stats'].get(mark, 0) == 1, land + ': closed just after its fall, the save has it, once')
    ok(won['spiritStones'] > mid['spiritStones'], land + ': and its bounty: %.0f stones' % (won['spiritStones'] - mid['spiritStones']))
    if not step(acc, land, 'after'): return
    end = saved(acc)
    ok(slain(end) and end['stats'].get(mark, 0) == won['stats'].get(mark, 0), land + ': opened again it is counted no second time')
    ok(end['spiritStones'] == won['spiritStones'] and bag(end) == bag(won), land + ': and paid no second time: %.0f stones more' % (end['spiritStones'] - won['spiritStones']))

def stay(land):
    # Counted at home and walked abroad: the land underfoot is then the save's own to keep.
    home = 'willowmere' if land == 'azureFoothills' else 'azureFoothills'; acc = out + '/acc-stay-' + land; make(acc, land, home)
    if not step(acc, land, 'leave'): return
    at = saved(acc)['steam']['place']; ok(at['regionId'] == land and at.get('counts') == home, land + ': the save stands them in %s and counts them in %s' % (at['regionId'], at.get('counts')))
    step(acc, land, 'back'); ok(saved(acc)['map']['regionId'] == home, land + ': their cultivation still counts at home')

if __name__ == '__main__':
    if '--save' in sys.argv: sys.exit(make(os.path.abspath(arg('--save')), sys.argv[-1], sys.argv[-1]))
    which = lambda s: LANDS if s == 'all' else s.split(',')
    if arg('--lands'):
        for l in which(arg('--lands')): stay(l)
    else:
        for l in which(arg('--lairs') or 'azureFoothills'): lair(l)
    say('%d wrong of %d' % (sum(l.startswith('FAIL') for l in lines), sum(l.startswith(('PASS', 'FAIL')) for l in lines)))
