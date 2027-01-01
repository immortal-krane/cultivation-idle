"""On the main PC: makes the one folder that is copied to the second PC.
   python fill.py rehearsal --pack F:/AscendantDao-expansion/Builds/World-e8-check --dll <AscendantDao.Game.dll with the new check> --to F:/AscendantDao-rehearsal
   python fill.py second    --pack <the big test's pack>                                                                           --to F:/AscendantDao-big-test
It only reads the pack and the expansion's checkout. The folder must not be there yet. The big file goes in parts under 2 GB, so that any stick takes it; every file has its sum."""
import hashlib, json, os, shutil, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/'); ROOT = os.path.abspath(HERE + '/../../..').replace('\\', '/'); arg = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None
kind, pack, to, dll = sys.argv[1], arg('--pack'), arg('--to'), arg('--dll'); c = json.load(open(HERE + '/config.json', encoding='utf8'))['rehearsal' if kind == 'rehearsal' else 'pack']; BIG = 'AscendantDao_Data/data.unity3d'; PART = 1500 * 2**20
if kind not in ('rehearsal', 'second') or not c['commit'] or not c['name']: sys.exit('config.json names no pack for ' + kind)
if os.path.exists(to): sys.exit(to + ' is there already')
if shutil.disk_usage(to[:3]).free < 12 * 2**30: sys.exit('too little room on ' + to[:3])
tmp = to + '.new'; shutil.rmtree(tmp, ignore_errors=True); at = tmp + '/' + c['name']; sums = {}
def put(data, f, a='wb'): os.makedirs(os.path.dirname(f), exist_ok=True); open(f, a).write(data)
for d, _, fs in os.walk(pack):
    d = d.replace('\\', '/')
    if 'DontShip' in d: continue
    for n in fs:
        f = d + '/' + n; rel = os.path.relpath(f, pack).replace('\\', '/')
        if rel == BIG: continue
        data = open(dll if dll and rel.endswith('/AscendantDao.Game.dll') else f, 'rb').read(); put(data, at + '/' + rel); sums[c['name'] + '/' + rel] = hashlib.sha256(data).hexdigest()
whole = hashlib.sha256(); i = 0
with open(pack + '/' + BIG, 'rb') as b:
    while True:
        part = b.read(PART)
        if not part: break
        put(part, '%s/%s.part%d' % (at, BIG, i)); whole.update(part); i += 1
sums[c['name'] + '/' + BIG] = whole.hexdigest()
# the heights round each place, cut out of the built lands; in a rehearsal not those that are being built again just now
stale = json.load(open(HERE + '/config.json', encoding='utf8'))['built_again'] if kind == 'rehearsal' else []
world = next(l.split(' ')[1] for l in subprocess.run(['git', '-C', ROOT, 'worktree', 'list', '--porcelain'], capture_output=True, text=True).stdout.split('\n\n') if 'branch refs/heads/steam-lore' in l for l in [l.split('\n')[0]])
spots = tmp + '/spots'; lands = []
for n in subprocess.run(['git', '-C', ROOT, 'ls-tree', '--name-only', c['commit'], 'shared/world/spots/'], capture_output=True, text=True, check=True).stdout.split():
    l = os.path.basename(n)[:-5]
    if n.endswith('.json') and l not in stale and os.path.exists('%s/unity/out/%s-report.txt' % (world, l)): put(subprocess.run(['git', '-C', ROOT, 'show', c['commit'] + ':' + n], capture_output=True, check=True).stdout, spots + '/shared/world/spots/%s.json' % l); lands.append(l)
tool = open(ROOT + '/unity/out/second-pc-e6/ground-patches.mjs', encoding='utf8').read(); a = tool.index("for (const land of ["); b = tool.index(']', a) + 1; put((tool[:a] + 'for (const land of ' + json.dumps(lands) + tool[b:]).encode('utf8'), spots + '/cut.mjs')
q = subprocess.run(['node', spots + '/cut.mjs', world, spots, tmp + '/ground-patches.json'], capture_output=True, text=True, encoding='utf8')
if q.returncode: sys.exit('the ground: ' + q.stderr[-500:])
print(len(lands), 'lands\' ground;', '; '.join(l for l in q.stdout.split('\n') if 'no ground' in l)[:400]); shutil.rmtree(spots)
sums['ground-patches.json'] = hashlib.sha256(open(tmp + '/ground-patches.json', 'rb').read()).hexdigest()
shutil.copy(HERE + '/start.py', tmp); shutil.copy(HERE + ('/REHEARSAL.md' if kind == 'rehearsal' else '/SECOND-PC.md'), tmp + '/START-HERE.md')
json.dump(dict(kind=kind, name=c['name'], commit=c['commit'], big=BIG, sums=sums), open(tmp + '/pack.json', 'w', encoding='utf8'), indent=0); os.replace(tmp, to)
print('FILLED %s: %d files, %.1f GB, the big one in %d parts' % (to, len(sums), sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(to) for f in fs) / 2**30, i))
