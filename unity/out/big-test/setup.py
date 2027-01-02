"""Once on each PC, when config.json names the pack and its commit:   python setup.py main|second|rehearsal --pack <the folder with AscendantDao.exe>
It brings the lists and scripts of that very commit into lore/ (lore-rehearsal/), lays the pack's own engine and the helpers beside them, makes the list of starts and looks whether
everything is there. It starts no game. Started again it makes lore/ anew and touches no result."""
import hashlib, io, json, lzma, os, shutil, subprocess, sys, tarfile, time
HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/'); ROOT = os.path.abspath(HERE + '/../../..').replace('\\', '/'); bad = []; c = json.load(open(HERE + '/config.json', encoding='utf8'))
pc = sys.argv[1] if len(sys.argv) > 1 else ''; reh = pc == 'rehearsal'
if pc not in ('main', 'second', 'rehearsal'): sys.exit(__doc__)
commit, lore, out = c['rehearsal' if reh else 'pack']['commit'], HERE + ('/lore-rehearsal' if reh else '/lore'), HERE + '/results/' + pc
if not commit: sys.exit('MISSING: config.json does not name the commit yet: the pack for the big test is not made')
pack = os.path.abspath(sys.argv[sys.argv.index('--pack') + 1]).replace('\\', '/') if '--pack' in sys.argv else open(out + '/pack.txt', encoding='utf8').read().strip() if os.path.exists(out + '/pack.txt') else ''
if not os.path.exists(pack + '/AscendantDao.exe'): sys.exit('MISSING the pack: no AscendantDao.exe in "%s"' % pack)
subprocess.run(['git', '-C', ROOT, 'fetch', '-q', 'origin'], check=True)
H = 'unity/out/handover/'
tar = subprocess.run(['git', '-C', ROOT, 'archive', commit, 'docs/world-plan/finish', 'docs/world-plan/improve/tools', 'src', 'shared', 'unity/tools', H + 'stories', H + 'doors', H + 'hunts', H + 'keep', H + 'extras', 'package.json'], capture_output=True)
if tar.returncode: sys.exit('MISSING: ' + tar.stderr.decode(errors='replace'))
if os.path.isdir(lore): shutil.rmtree(lore) # made by this script and nothing else
tarfile.open(fileobj=io.BytesIO(tar.stdout)).extractall(lore); shutil.copytree(HERE + '/helpers', lore, dirs_exist_ok=True) # what never went into git there
engine = '/AscendantDao_Data/StreamingAssets/engine/engine.js'; at = lore + '/unity/Builds/World' + engine; os.makedirs(os.path.dirname(at)); shutil.copy(pack + engine, at) # where the check scripts look for it; quiet.py turns every path into Builds/World to the pack
q = subprocess.run(['node', 'docs/world-plan/finish/guess-answers.mjs', 'docs/world-plan/finish/guess-answers.json'], cwd=lore, capture_output=True, text=True, encoding='utf8', errors='replace') # the riddles' answers, out of the very tasks that were packed
if q.returncode: bad.append('guess-answers: ' + q.stderr[-300:])
ground = os.path.dirname(pack) + '/ground-patches.json'; tools = lore + '/docs/world-plan/improve/tools/'
if os.path.exists(ground): shutil.copy(ground, tools); shutil.copy(ROOT + '/unity/out/second-pc-e6/ground.mjs', tools) # the heights round each place; the tiles themselves are only on the main PC
elif pc != 'main' or c['main_lands']: bad.append('ground-patches.json beside the pack')
dll = open(pack + '/AscendantDao_Data/Managed/AscendantDao.Game.dll', 'rb').read()
for word in ('everything.jsonl', 'savecheck-rooms-press.txt', 'errands: no such list'):
    if word.encode('utf-16-le') not in dll: bad.append('this pack has not got the check code for "%s"' % word)
# The rehearsal's check is mended between two goes: its new code comes with the repo, packed small, and goes over the one in the copied folder. What was given up under the old code is played again
# The same for the second PC's copy of the real pack (second-code/). The main PC plays the pack as it was made: nothing is laid over it, for the owner plays that one too
code = HERE + ('/rehearsal-code' if reh else '/second-code') + '/AscendantDao.Game.dll.xz'; at = pack + '/AscendantDao_Data/Managed/AscendantDao.Game.dll'; sums = os.path.dirname(pack) + '/pack.json'
def summed(rel, data): # start.py compares every file with pack.json
    if not os.path.exists(sums): return
    p = json.load(open(sums, encoding='utf8')); p['sums'][os.path.basename(pack) + '/' + rel] = hashlib.sha256(data).hexdigest(); json.dump(p, open(sums + '.new', 'w', encoding='utf8'), indent=0); os.replace(sums + '.new', sums)
if pc != 'main' and os.path.exists(code):
    data = lzma.open(code).read()
    if data != open(at, 'rb').read():
        open(at + '.new', 'wb').write(data); os.replace(at + '.new', at); summed('AscendantDao_Data/Managed/AscendantDao.Game.dll', data); dll = data; print('the mended check is laid into the pack: ' + hashlib.sha256(data).hexdigest()[:12])
        if os.path.exists(out + '/state.json'):
            st = json.load(open(out + '/state.json', encoding='utf8')); again = [n for n, v in st.items() if v.get('state') != 'whole' or reh and os.path.exists(out + '/' + n + '/everything.jsonl')] # of the real run what is whole stays whole
            for n in again:
                st.pop(n); old = out + '/' + n + '/everything.jsonl'
                if reh and os.path.exists(old): os.replace(old, old + '.before-%d' % int(time.time()))
            json.dump(st, open(out + '/state.json.new', 'w', encoding='utf8'), ensure_ascii=False, indent=0); os.replace(out + '/state.json.new', out + '/state.json'); print('played again with it: ' + (', '.join(again) or 'nothing'))
# Unity calls a part's start-up method only if it stands in this list, which is written when the game is packed. The rehearsal's pack got its new code afterwards, so the two are put in by hand; a real pack must have them
late = pack + '/AscendantDao_Data/RuntimeInitializeOnLoads.json'; begin = json.load(open(late, encoding='utf8')); gone = [m for m in ('EverythingPart', 'ErrandsPart') if not any(x['className'] == 'LastLandsTour' and x['methodName'] == m for x in begin['root'])]
if gone and reh:
    begin['root'] += [dict(assemblyName='AscendantDao.Game', nameSpace='AscendantDao.Game', className='LastLandsTour', methodName=m, loadTypes=1, isUnityClass=False) for m in gone]; data = json.dumps(begin, separators=(',', ':')).encode('utf8'); open(late + '.new', 'wb').write(data); os.replace(late + '.new', late)
    summed('AscendantDao_Data/RuntimeInitializeOnLoads.json', data)
    print('put into the list of start-up methods: ' + ', '.join(gone))
elif gone: bad.append('in RuntimeInitializeOnLoads.json: ' + ', '.join(gone))
bad += ['accounts/' + a for a in ('travelled', 'untouched') if not os.path.exists(HERE + '/accounts/%s/slot0.json' % a)]
r = subprocess.run(['node', '--input-type=module', '-e', 'await import(process.argv[1])', 'file:///' + lore + '/docs/world-plan/finish/play-places.mjs', 'list', 'kunlun'], capture_output=True, text=True, encoding='utf8', errors='replace', cwd=ROOT)
if 'ERR_' in r.stderr: bad.append('Node that reads .ts files (22.18 or newer): ' + r.stderr[-300:])
free = shutil.disk_usage(ROOT).free / 2**30; want = 15 if reh else 25
if free < want: bad.append('room on the disk: %.0f GB free, %d are wanted' % (free, want))
os.makedirs(out, exist_ok=True); open(out + '/pack.txt', 'w', encoding='utf8').write(pack)
if subprocess.run([sys.executable, HERE + '/plan.py'] + (['--rehearsal'] if reh else [])).returncode: bad.append('plan.py')
else:
    for r in json.load(open(HERE + ('/runs-rehearsal.json' if reh else '/runs.json'), encoding='utf8')):
        if r['pc'] != pc: continue
        for x in (r['script'] or []) + (r['game'] or []) + [r['copy'] or '']: # every file a start names is looked for now, not in the night
            if x.startswith(('{lore}', '{here}', '{repo}')):
                f = x.replace('{lore}', lore).replace('{here}', HERE).replace('{repo}', ROOT)
                if not os.path.exists(f) and 'MISSING ' + f not in bad: bad.append('%s, for %s' % (f, r['name']))
print('\n'.join('MISSING ' + b for b in dict.fromkeys(bad)) or 'READY: python go.py ' + pc); sys.exit(1 if bad else 0)
