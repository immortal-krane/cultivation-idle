"""Once on each PC, when config.json names the pack and its commit:   python setup.py main|second
It brings the lists and scripts of that very commit into lore/, makes runs.json and looks whether everything is there. It starts no game."""
import io, json, os, shutil, subprocess, sys, tarfile
HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/'); ROOT = os.path.abspath(HERE + '/../../..').replace('\\', '/'); pc = sys.argv[1]; c = json.load(open(HERE + '/config.json', encoding='utf8')); bad = []
if not c['commit']: sys.exit('MISSING: config.json does not name the commit yet: the pack for the big test is not made')
subprocess.run(['git', '-C', ROOT, 'fetch', '-q', 'origin'], check=True)
tar = subprocess.run(['git', '-C', ROOT, 'archive', c['commit'], 'docs/world-plan/finish', 'docs/world-plan/improve/tools', 'src', 'shared', 'unity/tools', 'unity/out/handover/stories', 'package.json'], capture_output=True)
if tar.returncode: sys.exit('MISSING: ' + tar.stderr.decode(errors='replace'))
if os.path.isdir(HERE + '/lore') and not os.path.islink(HERE + '/lore'): shutil.rmtree(HERE + '/lore')
tarfile.open(fileobj=io.BytesIO(tar.stdout)).extractall(HERE + '/lore')
pack = c['pack'][pc]; exe = pack + '/AscendantDao.exe'
if not os.path.exists(exe): bad.append('the pack: ' + (exe if pack else 'config.json names none for ' + pc))
else:
    dll = open(pack + '/AscendantDao_Data/Managed/AscendantDao.Game.dll', 'rb').read()
    for word in ('everything.jsonl', 'savecheck-rooms-press.txt', 'errands: no such list'):
        if word.encode('utf-16-le') not in dll: bad.append('this pack has not got the check code for "%s"' % word)
bad += ['accounts/' + a for a in ('travelled', 'untouched') if not os.path.exists(HERE + '/accounts/%s/slot0.json' % a)]
for what, cmd in (('Node that reads .ts files (22.18 or newer)', ['node', '--input-type=module', '-e', 'await import(process.argv[1])', 'file:///' + HERE + '/lore/docs/world-plan/finish/test-account.mjs', HERE + '/accounts/none', 'festivals', 'kunlun']),):
    r = subprocess.run(cmd, capture_output=True, text=True, errors='replace')
    if 'ERR_UNKNOWN_FILE_EXTENSION' in r.stderr or 'ERR_MODULE_NOT_FOUND' in r.stderr: bad.append(what + ': ' + r.stderr[:200])
free = shutil.disk_usage(ROOT).free / 2**30
if free < 25: bad.append('room on the disk: %.0f GB free, 25 are wanted' % free)
if subprocess.run([sys.executable, HERE + '/plan.py']).returncode: bad.append('plan.py')
print('\n'.join('MISSING ' + b for b in bad) or 'READY: python go.py ' + pc); sys.exit(1 if bad else 0)
