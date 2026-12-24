"""The doors in the packaged game, by key presses (Scripts/Game/DoorTour.cs), on a throwaway save of a young cultivator.
   python doors-check.py [--exe <AscendantDao.exe>] [-shots]     about four minutes
   python doors-check.py --save <folder>                         only makes the save"""
import json, os, shutil, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.abspath(here + '/../../../..'); arg = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None
exe = os.path.abspath(arg('--exe') or repo + '/unity/Builds/World/AscendantDao.exe'); only = arg('--save'); out = os.path.abspath(only or repo + '/unity/out/doorscheck')
shutil.rmtree(out + '/acc', ignore_errors=True); os.makedirs(out + '/acc'); told = out + '/savecheck-doors.txt'
if os.path.exists(told): os.remove(told) # never the last run's answer
engine = os.environ.get('DOORS_ENGINE') or os.path.dirname(exe) + '/AscendantDao_Data/StreamingAssets/engine/engine.js'
stamp = json.load(open(repo + '/shared/fixtures/late-game-two-lives.json', encoding='utf8'))['stamp']
subprocess.run(['node', here + '/newborn.cjs', engine, out + '/new.json'], check=True); d = json.load(open(out + '/new.json', encoding='utf8'))
json.dump({'stamp': stamp, 'slot': 0, 'data': d}, open(out + '/acc/slot0.json', 'w', encoding='utf8'))
if only: sys.exit(print('made', out + '/acc/slot0.json'))
subprocess.run([exe, '-savecheck', 'doors', '-account', out + '/acc', '-out', out, '-logFile', out + '/doors.log', '-screen-width', '1920', '-screen-height', '1080', '-screen-fullscreen', '0', *(['-shots'] if '-shots' in sys.argv else [])], timeout=1800)
if not os.path.exists(told): sys.exit('FAILED: the game wrote no answer, see ' + out + '/doors.log')
print(open(told, encoding='utf8').read().strip())
after = json.load(open(out + '/acc/slot0.json', encoding='utf8'))['data']; say = lambda good, what: print('PASS' if good else 'FAIL', what)
bought = {k: v for k, v in after['bank'].items() if v > d['bank'].get(k, 0)}
say(after['spiritStones'] != d['spiritStones'], 'the purse changed: %s to %s' % (d['spiritStones'], after['spiritStones'])); say(bool(bought), 'and what was bought is in the ring: %s' % bought)
say(after['sect']['id'] == 'azureCloud', 'the save keeps their sect: %s' % after['sect']['id']); say(len(after['sect']['missions']) > 0, 'and its board of missions')
print('PASS' if set(after) - set(d) <= {'csum', 'steam'} else 'LOOK', 'new in the save:', sorted(set(after) - set(d)))
say(open(out + '/doors.log', encoding='utf8', errors='replace').read().count('Exception') == 0, 'no exceptions in the log')
