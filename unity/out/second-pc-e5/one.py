"""One check of the game on a copy of a made account, which quiet.py's own "tour" cannot do: it always begins a new one.
   python out/overhaul/c1/quiet.py run <this file> <out folder under unity/out> <account to copy, or -> <game arguments...>
   With "-" an empty folder is the account: for a check that opens no save. The account that was made stays as it was."""
import glob, os, shutil, subprocess, sys
sys.stdout.reconfigure(encoding='utf8', errors='replace')
unity = 'C:/Users/keife/Project/cultivation-idle/unity/'; out, acc, rest = unity + 'out/' + sys.argv[1], sys.argv[2], sys.argv[3:]
shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
if acc == '-': os.makedirs(out + '/account')
else:
    if not os.path.exists(acc + '/slot0.json'): sys.exit('MISSING the account ' + acc)
    shutil.copytree(acc, out + '/account')
p = subprocess.Popen([unity + 'Builds/World/AscendantDao.exe', '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', '-account', out + '/account', '-out', out, '-logFile', out + '/log.txt', *rest], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try: code = p.wait(5400)
except subprocess.TimeoutExpired: p.kill(); p.wait(); sys.exit('NO RESULT not through after 90 minutes')
print('exit', code); print('exceptions in the log:', open(out + '/log.txt', encoding='utf8', errors='replace').read().count('Exception') if os.path.exists(out + '/log.txt') else 'no log')
for f in glob.glob(out + '/savecheck-*.txt'):
    if 'sofar' not in f: print(open(f, encoding='utf8', errors='replace').read())
