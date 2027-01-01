"""In place of AscendantDao.exe, for try.py: it writes what the game would write, from the lists of the land, and two things that are broken."""
import json, os, sys, time
a = sys.argv[1:]; arg = lambda n: a[a.index(n) + 1] if n in a else None; out = arg('-out'); lore = os.environ['BIGTEST_LORE']; n = os.path.basename(out.rstrip('/')); has = lambda w: w in a
if n == 'fights-redDust': time.sleep(60)
if n == 'bouts': sys.exit(1)
if has('-script') and n.startswith('story'): import subprocess; [subprocess.run([sys.executable, '-c', 'import time; time.sleep(0.05)']) for _ in range(40)]
if has('-script'): print('PASS ' + arg('-script')); sys.exit(0)
def w(f, t, m='w'): open(out + '/' + f, m, encoding='utf8').write(t)
if arg('-only') == 'everything':
    t = open(lore + '/src/steam/spots/shipped.ts', encoding='utf8').read()
    def part(x): i = t.index('export const ' + x); b = t.index('String.raw`', i) + 11; return json.loads(t[b:t.index('`)', b)])
    L = arg('-land'); S = [s for s in part('SHIPPED_SPOTS') if s['id'].startswith(L + ':')]; T = [x for x in part('SHIPPED_TASKS') if x['land'] == L]; first = not os.path.exists(out + '/everything.jsonl'); who = [s['id'] + '.' + y['id'] for s in S for k in ('people', 'things') for y in s.get(k, [])]
    how = json.load(open(lore + '/docs/world-plan/finish/row-tasks.json', encoding='utf8')); named = {x for v in how.values() for k in ('pages', 'tasks') for x in v.get(k, [])}; broken = [next(q for q in who if q in named), next(x['id'] for x in T if x['id'] in named)]; w('broken.json', json.dumps(broken))
    def line(**k): w('everything.jsonl', json.dumps(k, ensure_ascii=False, separators=(',', ':')) + '\n', 'a')
    for q in who[: len(who) // 2] if first else who: line(what='page', who=q, text='...'); line(what='click', who=q, id='ask:x', label='Ask', came='no' if q == broken[0] else 'yes', says='So.', page='', save='', stood='yes')
    w('everything.jsonl', '{"what":"cli\n', 'a')
    if first and n.startswith('every'): time.sleep(4)
    for x in T: line(what='task', who='', task=x['id'], done='no' if x['id'] == broken[1] else 'yes', **{'why not': 'it waits' if x['id'] == broken[1] else '', 'marks': '2', 'presses': '1'})
    again = os.path.exists(out + '/second'); w('second', '')
    if n.startswith('later') and not again: w('savecheck-lastlands.txt', 'PART everything\nFAIL everything broke off: Exception\n'); sys.exit(1)
    w('savecheck-lastlands.txt', 'PART everything\n' + ('PASS everything %s to its end: x\n' % L if again or not n.startswith('every') else 'LOOK everything %s NOT to its end, start it again: x\n' % L))
elif has('-views'):
    for l in open(arg('-views'), encoding='utf8'):
        if l.strip() and l[0] != '#': w(l.split('|')[0].split()[0] + '.png', 'x')
elif has('rooms'): w('savecheck-rooms-press.txt', 'PRESSED shopCommonC, scales [Weigh]: page\nNOTHING shopCommonC, stove [Warm your hands]: the same page\n'); w('savecheck-rooms.txt', 'PASS in\n')
else: w('savecheck-x.txt', 'PASS there\n')
