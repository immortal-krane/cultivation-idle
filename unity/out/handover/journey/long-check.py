"""Two hours through all the lands without closing the game: does it grow heavier or slower? (Scripts/Game/LongTour.cs), on a throwaway save.
   python long-check.py [-minutes 120]    in the background, in quiet. Under about 100 minutes there may be no third round to judge by
The report is unity/out/longcheck/savecheck-long.txt, written as it goes."""
import os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.abspath(here + '/../../../..'); out = repo + '/unity/out/longcheck'; exe = repo + '/unity/Builds/World/AscendantDao.exe'
minutes = float(sys.argv[sys.argv.index('-minutes') + 1]) if '-minutes' in sys.argv else 120.
subprocess.run([sys.executable, here + '/../map/map-check.py', '--save', out], check=True); report = out + '/savecheck-long.txt'
if os.path.exists(report): os.remove(report)
try: subprocess.run([exe, '-savecheck', 'long', '-account', out + '/acc', '-out', out, '-logFile', out + '/long.log', '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', *sys.argv[1:]], timeout=minutes * 60 + 1200)
except subprocess.TimeoutExpired: print('FAIL the game did not close twenty minutes after its time')
text = open(report, encoding='utf8').read().strip() if os.path.exists(report) else ''
print('\n'.join(l for l in text.split('\n') if not l.startswith('MINUTE'))); print('PASS' if text.endswith('end') else 'FAIL', 'it came to its end')
