"""python quiet.py run twice.py <out folder under unity/out> <first part> <second part>: two starts of the lastlands check on one throwaway save
With one part only, that part is played on the save an earlier run left in the folder.
The second start looks for the first one's note (<part>-left.txt) in its own folder, so the note is copied over."""
import glob, os, shutil, subprocess, sys
U = 'C:/Users/keife/Project/cultivation-idle/unity/'; d = U + 'out/' + sys.argv[1]; os.makedirs(d, exist_ok=True); parts = sys.argv[2:4]
if os.path.isdir(d + '/account') != (len(parts) == 1): sys.exit('STOPPED two parts need a new folder, one part a used one: ' + d)
for part in parts:
    at = d + '/' + part; os.makedirs(at, exist_ok=True)
    for note in glob.glob(d + '/*/*-left.txt'):
        if os.path.dirname(os.path.abspath(note)) != os.path.abspath(at): shutil.copy(note, at)
    p = subprocess.Popen([U + 'Builds/World/AscendantDao.exe', '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', '-testcultivator', '-account', d + '/account', '-out', at, '-logFile', at + '/log.txt', '-savecheck', 'lastlands', '-only', part, '-shots'])
    print(part, 'exit', p.wait(), 'exceptions in the log:', open(at + '/log.txt', encoding='utf8', errors='replace').read().count('Exception'))
    said = [f for f in glob.glob(at + '/savecheck-*.txt') if 'sofar' not in f]
    print('NO RESULT of ' + part) if not said else [print(open(f, encoding='utf8', errors='replace').read()) for f in said]
