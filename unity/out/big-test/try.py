"""The whole program with a stand-in for the game: no game, no account of anybody. python try.py <a checkout of steam-lore>
It looks at what matters in the night: a start that is not through goes on, a game that the owner opens ends ours and the start is played again, one that hangs over its limit is ended,
one without an answer is tried twice and given up, STOP ends, a second start of the program goes on where the first one stopped, and the report closes what was shown and nothing else."""
import json, os, shutil, subprocess, sys, tempfile, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); D = tempfile.mkdtemp(prefix='bigtest-'); lore = os.path.abspath(sys.argv[1]); good = []
def ok(what, so): good.append(bool(so)); print('ok  ' if so else 'BAD ', what)
runs = {r['name']: r for r in json.load(open(HERE + '/runs.json', encoding='utf8'))}; pick = [runs[n] for n in ('first-second', 'first-house', 'pictures-1', 'every-kunlun', 'later-kunlun', 'house-dust', 'old-older-save-158', 'road-kunlun-emberWastes', 'story-kunlun', 'fights-redDust', 'bouts')]
for r in pick: r['pc'] = 'main'; r['tier'] = 1; r['limit'] = 0.1 if r['name'] == 'fights-redDust' else 5
json.dump(pick, open(D + '/runs.json', 'w', encoding='utf8'))
env = dict(os.environ, BIGTEST_FAKE=HERE + '/stand-in.py', BIGTEST_OUT=D + '/out', BIGTEST_RUNS=D + '/runs.json', BIGTEST_WAIT='1', BIGTEST_LORE=lore, BIGTEST_THEIRS='standin-theirs.exe', PYTHONIOENCODING='utf-8')
go = lambda *a: subprocess.run([sys.executable, HERE + '/go.py', 'main', *a], env=env, capture_output=True, text=True, encoding='utf8')
theirs = D + '/standin-theirs.exe'; shutil.copy(os.environ['SystemRoot'] + '/System32/PING.EXE', theirs); opened = []
def owner(): # while every-kunlun plays, "the owner" opens their game for three seconds
    for _ in range(600):
        if os.path.exists(D + '/out/every-kunlun/everything.jsonl'): break
        time.sleep(0.1)
    opened.append(1); subprocess.run([theirs, '-n', '4', '127.0.0.1'], stdout=subprocess.DEVNULL)
open(HERE + '/STOP', 'w').close(); q = go(); os.remove(HERE + '/STOP'); ok('STOP before the first start: nothing is played', 'STOP is there' in q.stdout and not os.path.exists(D + '/out/first-second'))
t = threading.Thread(target=owner); t.start(); q = go(); t.join(); log = q.stdout; print(log[-3500:] + q.stderr[-1500:])
st = json.load(open(D + '/out/state.json', encoding='utf8')); s = lambda n: st.get(n, {}).get('state')
ok('the owner opened their game: ours was ended and played again', opened and 'ended our own game: a copy of the game that is not ours' in log and 'five minutes after it' in log and s('every-kunlun') == 'whole')
ok('a start that is not through goes on', 'it goes on' in log); ok('a start over its limit is ended, tried twice, given up', s('fights-redDust') == 'given up' and st['fights-redDust']['starts'] == 2); ok('a start without an answer is given up after two', s('bouts') == 'given up')
ok('a check that broke off is no answer: played again', st['later-kunlun']['starts'] == 2); ok('the others are whole', all(s(n) == 'whole' for n in ('first-second', 'first-house', 'pictures-1', 'later-kunlun', 'house-dust', 'old-older-save-158', 'road-kunlun-emberWastes', 'story-kunlun')))
q = go(); ok('started again, nothing is played twice', 'begins: 0 starts left' in q.stdout)
json.dump([dict(next(r for r in pick if r['name'] == 'bouts'), stop_if_empty=True), dict(runs['first-house'], pc='main', tier=1)], open(D + '/three.json', 'w', encoding='utf8')); q = subprocess.run([sys.executable, HERE + '/go.py', 'main'], env=dict(env, BIGTEST_OUT=D + '/three', BIGTEST_RUNS=D + '/three.json'), capture_output=True, text=True, encoding='utf8')
ok('a first start without an answer ends it all', q.returncode == 3 and not os.path.exists(D + '/three/first-house'))
env2 = dict(env, BIGTEST_OUT=D + '/two'); two = lambda *x: subprocess.run([sys.executable, HERE + '/go.py', 'main', '--only', 'every-kunlun', *x], env=env2, capture_output=True, text=True, encoding='utf8'); state2 = lambda: json.load(open(D + '/two/state.json', encoding='utf8'))['every-kunlun']
two('--short'); one = state2(); again = two('--short').stdout; two(); ok('--short: one start and no more; without it that land is gone on with', one['state'] == 'short' and one['starts'] == 1 and 'begins: 0 starts left' in again and state2()['state'] == 'whole' and state2()['starts'] == 2)
c = subprocess.run([sys.executable, HERE + '/close.py'], env=env, capture_output=True, text=True, encoding='utf8'); print(c.stdout + c.stderr[-1500:]); R = D + '/out/report/'; text = lambda n: open(R + n, encoding='utf8').read()
closed = {l.split()[0] for l in text('close.txt').split('\n') if l}; how = json.load(open(lore + '/docs/world-plan/finish/row-tasks.json', encoding='utf8')); names = lambda r: [x for k in ('tasks', 'pages', 'works') for x in how[r].get(k, [])]
ok('rows close by what was clicked and done (%d)' % len(closed), closed); [print('   ', r, how[r]) for r in closed if how[r].get('note') or any(not x.startswith(('kunlun:', 'ghostlightFens:')) for x in names(r))]; ok('none closes that names another land, or has a condition', all(all(x.startswith(('kunlun:', 'ghostlightFens:')) for x in names(r)) and not how[r].get('note') for r in closed))
# a thing and a task may have one name, so each is looked for among its own
bad = json.load(open(D + '/out/every-kunlun/broken.json')); ok('none closes on a button of which nothing came, or a task not done', not any(bad[0] in how[r].get('pages', []) + how[r].get('works', []) or bad[1] in how[r].get('tasks', []) for r in closed)); ok('both stand among the faults', 'nothing comes of a click: ' + bad[0] in text('faults.txt')); ok('pictures wait for a look', 'must be seen' in text('look.txt'))
v = text('look.txt').split('\n')[0]; open(D + '/out/seen.txt', 'w', encoding='utf8').write(v + ' yes\n'); subprocess.run([sys.executable, HERE + '/close.py', '--quiet'], env=env); ok('a picture that was seen is not asked for again, and closes its row', not text('look.txt').startswith(v + '\n') and v in text('close.txt') + text('close-overhaul.txt') + text('read.txt') + text('open.txt'))
print('%d of %d good' % (sum(good), len(good))); time.sleep(0.5); shutil.rmtree(D, ignore_errors=True); sys.exit(0 if all(good) else 1)
