"""python quiet.py run twice.py <out folder under unity/out> <first part> <second part>: two starts of the lastlands check on one throwaway save"""
import glob, os, subprocess, sys
U = 'C:/Users/keife/Project/cultivation-idle/unity/'; d = U + 'out/' + sys.argv[1]; os.makedirs(d, exist_ok=True)
if os.path.isdir(d + '/account'): sys.exit('STOPPED the folder has been used: ' + d)
for part in sys.argv[2:4]:
    at = d + '/' + part; os.makedirs(at, exist_ok=True)
    p = subprocess.Popen([U + 'Builds/World/AscendantDao.exe', '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', '-testcultivator', '-account', d + '/account', '-out', at, '-logFile', at + '/log.txt', '-savecheck', 'lastlands', '-only', part, '-shots'])
    print(part, 'exit', p.wait(), 'exceptions in the log:', open(at + '/log.txt', encoding='utf8', errors='replace').read().count('Exception'))
    said = [f for f in glob.glob(at + '/savecheck-*.txt') if 'sofar' not in f]
    print('NO RESULT of ' + part) if not said else [print(open(f, encoding='utf8', errors='replace').read()) for f in said]
