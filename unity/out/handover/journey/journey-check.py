"""One journey through all sixteen lands by the map, and how long each wait is (Scripts/Game/JourneyTour.cs), on a throwaway save.
   python journey-check.py [-shots]      about ten minutes. For the waits: with nothing else running, and once more to see them warm
The report is unity/out/journeycheck/savecheck-journey.txt."""
import json, os, shutil, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.abspath(here + '/../../../..'); out = repo + '/unity/out/journeycheck'; exe = repo + '/unity/Builds/World/AscendantDao.exe'
subprocess.run([sys.executable, here + '/../map/map-check.py', '--save', out], check=True)  # home in the Foothills, at rest, with stones to spend
slot = out + '/acc/slot0.json'
with open(slot, encoding='utf8') as f: row = json.load(f)
row['data']['spiritStones'] = 1e13  # the shared save owns so many that a price paid does not change the number
with open(slot, 'w', encoding='utf8') as f: json.dump(row, f)
report = out + '/savecheck-journey.txt'; log = out + '/journey.log'; read = lambda: json.load(open(slot, encoding='utf8'))['data']; before = read()
if os.path.exists(report): os.remove(report)
try: subprocess.run([exe, '-savecheck', 'journey', '-account', out + '/acc', '-out', out, '-logFile', log, '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', *sys.argv[1:]], timeout=3600)
except subprocess.TimeoutExpired: print('FAIL the game did not close within an hour')
text = open(report, encoding='utf8').read().strip() if os.path.exists(report) else ''; print(text)
after = read(); ok = lambda good, what: print('PASS' if good else 'FAIL', what)
ok(text.endswith('end'), 'it came to its end'); ok(after['map']['regionId'] == 'azureFoothills', 'the save counts them home again')
ok(len(set(after['map']['visited'])) == 16, 'and all sixteen as visited: %d' % len(set(after['map']['visited'])))
towns = [f for f in after.get('steam', {}).get('found', []) if f == 'arrival' or f.endswith(':arrival')]; ok(len(towns) == 16, '%d towns found' % len(towns))
ok(not set(before) - set(after), 'nothing of the save is gone: ' + str(sorted(set(before) - set(after))))
print('exceptions in the log:', open(log, encoding='utf8', errors='replace').read().count('Exception') if os.path.exists(log) else 'no log')
