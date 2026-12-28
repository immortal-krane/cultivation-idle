"""python quiet.py run sizes.py <out folder under unity/out>: the moves check at two more window sizes, each on a throwaway save (F-LOOK.md, C2)"""
import os, subprocess, sys
U = 'C:/Users/keife/Project/cultivation-idle/unity/'
for w, h in (('1280', '720'), ('2560', '1440')):
    d = U + 'out/' + sys.argv[1] + '/' + w; os.makedirs(d, exist_ok=True)
    p = subprocess.Popen([U + 'Builds/World/AscendantDao.exe', '-screen-width', w, '-screen-height', h, '-screen-fullscreen', '0', '-testcultivator', '-account', d + '/acc', '-out', d, '-logFile', d + '/log.txt', '-savecheck', 'moves', '-shots'])
    print('== ' + w, 'exit', p.wait(), 'exceptions in the log:', open(d + '/log.txt', encoding='utf8', errors='replace').read().count('Exception'))
    r = d + '/savecheck-moves.txt'; print(open(r, encoding='utf8', errors='replace').read() if os.path.exists(r) else 'NO RESULT of ' + w)
