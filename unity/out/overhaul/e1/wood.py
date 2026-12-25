"""The angry wood on a save that has made the journey: python quiet.py run wood.py"""
import glob, os, shutil, subprocess
u = 'C:/Users/keife/Project/cultivation-idle/unity/'; d = u + 'out/overhaul/e1/wood'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
subprocess.run(['python', u + 'out/handover/keep/keep-check.py', '--save', d + '/acc', 'southernWilds'], check=False)
if not os.path.exists(d + '/acc/slot0.json'): raise SystemExit('FAIL no save was made')
p = subprocess.Popen([u + 'Builds/World/AscendantDao.exe', '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', '-account', d + '/acc', '-out', d, '-logFile', d + '/log.txt', '-savecheck', 'lastlands', '-only', 'wood', '-shots']); print('exit', p.wait())
print('exceptions in the log:', open(d + '/log.txt', encoding='utf8', errors='replace').read().count('Exception'))
for f in glob.glob(d + '/savecheck-*.txt'):
    if 'sofar' not in f: print(open(f, encoding='utf8').read())
