"""One start of the packed game for play-places.mjs. quiet.py runs it, so that the window stays behind the others and our game stops when Fortnite opens.
   python unity/out/overhaul/c1/quiet.py run <this file> <minutes at most> <AscendantDao.exe> <its arguments...>"""
import subprocess, sys
minutes, args = float(sys.argv[1]), sys.argv[2:]
p = subprocess.Popen(args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try: code = p.wait(minutes * 60)
except subprocess.TimeoutExpired: p.kill(); p.wait(); sys.exit('NO RESULT: our own game was stopped after %g minutes' % minutes)
print('exit', code)
