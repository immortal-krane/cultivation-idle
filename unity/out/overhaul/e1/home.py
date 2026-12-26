"""The home hall's check on a fresh save: PACK=World-e1try python quiet.py run home.py [run name]"""
import glob, os, subprocess, sys, time
u = 'C:/Users/keife/Project/cultivation-idle/unity/'; d = u + 'out/overhaul/e1/' + (sys.argv[1] if len(sys.argv) > 1 else 'home-' + time.strftime('%H%M%S')); os.makedirs(d + '/acc')
subprocess.run(['node', u + 'out/handover/world-overhaul/prep/home-and-sound/check/home-save.cjs', u + 'AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js', d + '/acc'], check=True)
p = subprocess.Popen([u + 'Builds/World/AscendantDao.exe', '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', '-account', d + '/acc', '-out', d, '-logFile', d + '/log.txt', '-savecheck', 'home', '-shots', *sys.argv[2:]]); print('exit', p.wait())
print('exceptions in the log:', open(d + '/log.txt', encoding='utf8', errors='replace').read().count('Exception'))
for f in glob.glob(d + '/savecheck-*.txt'): print(open(f, encoding='utf8').read())
