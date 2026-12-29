"""One sitting of every task of one land (PlacesTour, -play -rounds 6), on an account of its own that is kept for the next sitting.
   python out/overhaul/c1/quiet.py run <this file> <pack name> <land> <sitting 1 or 2>     from quiet.py only: it puts the pack's folder in and guards the PC
   Sitting 1 begins with a new account. Sitting 2 goes on with what sitting 1 left, at least 25 minutes later, for what says "come back tomorrow".
   What is done is read from the save afterwards, not from the tour's word. Results: unity/out/second-pc/<pack>/tasks-<land>-<sitting>/, and all lands in tasks.md beside it."""
import json, os, shutil, subprocess, sys, time
sys.stdout.reconfigure(encoding='utf8', errors='replace')
pack, land, sitting = sys.argv[1], sys.argv[2], int(sys.argv[3])
unity = 'C:/Users/keife/Project/cultivation-idle/unity'; base = '%s/out/second-pc/%s' % (unity, pack)
out = '%s/tasks-%s-%d' % (base, land, sitting); kept = lambda n: '%s/accounts/%s-%d' % (base, land, n)
tasks = [t for t in json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/tasks.json', encoding='utf8')) if t[0].startswith(land + ':')]
if not tasks: sys.exit('FAIL no tasks known for ' + land)
def steps(acc):
    d = json.load(open(acc + '/slot0.json', encoding='utf8'))['data']
    return ((json.loads(d) if isinstance(d, str) else d).get('known') or {}).get('steps') or {}
shutil.rmtree(out, ignore_errors=True); os.makedirs(out); acc = out + '/account'; before = {}
if sitting > 1:
    if not os.path.exists(kept(sitting - 1) + '/slot0.json'): sys.exit('MISSING sitting %d of %s was never played to its end' % (sitting - 1, land))
    wait = os.path.getmtime(kept(sitting - 1) + '/slot0.json') + 25 * 60 - time.time()
    if wait > 0: print('waits %.0f minutes for the next day of the game' % (wait / 60), flush=True); time.sleep(wait)
    shutil.copytree(kept(sitting - 1), acc); before = steps(acc)
else: os.makedirs(acc)
p = subprocess.Popen([unity + '/Builds/World/AscendantDao.exe', '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', '-testcultivator', '-account', acc, '-out', out, '-logFile', out + '/log.txt',
    '-places', '-land', land, '-play', '-rounds', '6', '-pages'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try: code = p.wait(5400)
except subprocess.TimeoutExpired: p.kill(); p.wait(); sys.exit('NO RESULT %s: not through after 90 minutes' % land)
print('exit', code); print('exceptions in the log:', open(out + '/log.txt', encoding='utf8', errors='replace').read().count('Exception'))
told = open(out + '/places-tour.txt', encoding='utf8', errors='replace').read().strip() if os.path.exists(out + '/places-tour.txt') else ''
last = told.split('\n')[-1]
if not (last.startswith('ALL PASS') or 'FAILED,' in last): sys.exit('NO RESULT %s: the tour did not come to its end; its last line: %s' % (land, last[:200]))
print(told); after = steps(acc); done = [i for i, parts in tasks if after.get(i, 0) >= parts]; lost = [k for k in before if after.get(k, 0) < before[k]]
if sitting > 1: print(('FAIL the save lost what was done: ' + ', '.join(lost)) if lost else 'PASS the save was opened again as it was left: %d steps, none lost' % len(before))
shutil.rmtree(kept(sitting), ignore_errors=True); shutil.copytree(acc, kept(sitting), copy_function=shutil.copyfile)
line = '%s, sitting %d: %d of %d tasks done by the save' % (land, sitting, len(done), len(tasks)); print('SAVE ' + line)
with open(base + '/tasks.md', 'a', encoding='utf8', newline='\n') as f:
    f.write('\n### %s (%s)\n\nDone: %s\n\nNot done: %s\n' % (line, time.strftime('%d %b %H:%M'), ', '.join(i.split(':', 1)[1] for i in done) or 'none', ', '.join(i.split(':', 1)[1] for i, _ in tasks if i not in done) or 'none'))
