"""Hunts in the packaged game, by key presses (Scripts/Game/HuntsTour.cs), on a throwaway save of a young cultivator.
   python hunts-check.py [-shots]        about six minutes
   python hunts-check.py --save <folder> only makes the save
   python hunts-check.py -den [-shots]   the lair instead: flight over it, the terror's walk home, a page over its blow,
                                         the cave behind it mid-fight, height as distance (a save with the lair found)"""
import json, os, shutil, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.abspath(here + '/../../../..')
den = '-den' in sys.argv; out = repo + '/unity/out/huntscheck' + ('-den' if den else ''); exe = repo + '/unity/Builds/World/AscendantDao.exe'
if '--save' in sys.argv: out = os.path.abspath(sys.argv[sys.argv.index('--save') + 1])
shutil.rmtree(out + '/acc', ignore_errors=True); os.makedirs(out + '/acc')
stamp = json.load(open(repo + '/shared/fixtures/late-game-two-lives.json', encoding='utf8'))['stamp']
# Newly made by the game's own engine: young enough that a wolf is a fight, and its king far too much.
engine = next(a for a in (repo + '/unity/Builds/World/AscendantDao_Data/StreamingAssets/engine/engine.js', repo + '/unity/AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js') if os.path.exists(a))
subprocess.run(['node', here + '/../extras/terror-save.cjs', engine, out + '/new.json', 'strong'] if den else ['node', here + '/newborn.cjs', engine, out + '/new.json'], check=True); d = json.load(open(out + '/new.json', encoding='utf8'))
json.dump({'stamp': stamp, 'slot': 0, 'data': d}, open(out + '/acc/slot0.json', 'w', encoding='utf8'))
if '--save' in sys.argv: sys.exit(print('made', out + '/acc/slot0.json'))
before, stats = set(d), dict(d['stats'])
subprocess.run([exe, '-savecheck', 'hunts', '-account', out + '/acc', '-out', out, '-logFile', out + '/hunts.log', '-screen-width', '1920', '-screen-height', '1080', '-screen-fullscreen', '0', *sys.argv[1:]], timeout=1500)
print(open(out + '/savecheck-hunts.txt', encoding='utf8').read().strip())
if den: sys.exit(print('exceptions in the log:', open(out + '/hunts.log', encoding='utf8', errors='replace').read().count('Exception')))
after = json.load(open(out + '/acc/slot0.json', encoding='utf8'))['data']; grew = lambda k: after['stats'].get(k, 0) - stats.get(k, 0)
print('PASS' if grew('huntKills') >= 1 else 'FAIL', 'the save counts', grew('huntKills'), 'brought down by hand'); print('PASS' if grew('huntDefeats') == 1 else 'FAIL', 'and driven off', grew('huntDefeats'), 'times')
print('PASS' if (after['action'] or {}).get('type') == 'meditate' else 'FAIL', 'they went on cultivating all the while'); print('PASS' if set(after) - before <= {'csum', 'steam'} else 'LOOK', 'new in the save:', sorted(set(after) - before))
print('exceptions in the log:', open(out + '/hunts.log', encoding='utf8', errors='replace').read().count('Exception'))
