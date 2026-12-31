"""One check of the game on a copy of a made account, which quiet.py's own "tour" cannot do: it always begins a new one.
   python out/overhaul/c1/quiet.py run <this file> <out folder under unity/out> <account to copy, or -> <game arguments...>
   With "-" an empty folder is the account: for a check that opens no save. The account that was made stays as it was."""
import glob, json, os, shutil, subprocess, sys, time
sys.stdout.reconfigure(encoding='utf8', errors='replace')
def on_day(f, want):
    """ONDAY="every:7:6" (each 7th day of the game, on day 6) or "season:winter": the copy wakes on the next such day. Reckoned as test-account.mjs does it: the game lets the time go by when it opens the save, 60 days at most."""
    row = json.load(open(f, encoding='utf8')); s = json.loads(row['data']) if isinstance(row['data'], str) else row['data']; sec = s['time']['worldSec']; k, *v = want.split(':'); now = int(sec // 1440)
    fits = (lambda d: d % int(v[0]) == int(v[1])) if k == 'every' else (lambda d: ['spring', 'summer', 'autumn', 'winter'][int(d * 6 / 30 % 12 // 3)] == v[0])
    d = next((d for d in range(now + 1, now + 59) if fits(d)), None)
    if d is None: sys.exit('MISSING no such day within 58 days: ' + want)
    s['lastUpdate'] = int(time.time() * 1000 - (d * 1440 + 60 - sec) * 1000); s['edited'] = True; s.pop('csum', None); row['data'] = json.dumps(s, ensure_ascii=False) if isinstance(row['data'], str) else s
    json.dump(row, open(f, 'w', encoding='utf8'), ensure_ascii=False); print('the save wakes on day %d of the game (%s), %d days on' % (d, want, d - now), flush=True)
unity = 'C:/Users/keife/Project/cultivation-idle/unity/'; out, acc, rest = unity + 'out/' + sys.argv[1], sys.argv[2], sys.argv[3:]
shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
if acc == '-': os.makedirs(out + '/account')
else:
    if not os.path.exists(acc + '/slot0.json'): sys.exit('MISSING the account ' + acc)
    shutil.copytree(acc, out + '/account')
    if os.environ.get('ONDAY'): on_day(out + '/account/slot0.json', os.environ['ONDAY'])
p = subprocess.Popen([unity + 'Builds/World/AscendantDao.exe', '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', '-account', out + '/account', '-out', out, '-logFile', out + '/log.txt', *rest], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try: code = p.wait(5400)
except subprocess.TimeoutExpired: p.kill(); p.wait(); sys.exit('NO RESULT not through after 90 minutes')
print('exit', code); print('exceptions in the log:', open(out + '/log.txt', encoding='utf8', errors='replace').read().count('Exception') if os.path.exists(out + '/log.txt') else 'no log')
for f in glob.glob(out + '/savecheck-*.txt'):
    if 'sofar' not in f: print(open(f, encoding='utf8', errors='replace').read())
