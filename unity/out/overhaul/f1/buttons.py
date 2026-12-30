"""The buttons check with a cultivator who has a furnace and a forge: the acts check's own save, made fresh. Run through quiet.py: python quiet.py run buttons.py <out folder> [game arguments]"""
import os, shutil, subprocess, sys
repo = 'C:/Users/keife/Project/cultivation-idle'; out = os.path.abspath(sys.argv[1]).replace('\\', '/'); shutil.rmtree(out + '/acc', ignore_errors=True)
subprocess.run([sys.executable, repo + '/unity/out/handover/acts/acts-check.py', '--save', out], check=True)
subprocess.run([repo + '/unity/Builds/World/AscendantDao.exe', '-savecheck', 'lastlands', '-only', 'buttons', '-account', out + '/acc', '-out', out, '-logFile', out + '/log.txt', '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', *sys.argv[2:]], timeout=3600)
print('exceptions in the log:', open(out + '/log.txt', encoding='utf8', errors='replace').read().count('Exception'))
print(open(out + '/savecheck-lastlands.txt', encoding='utf8', errors='replace').read())
