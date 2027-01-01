"""Opens the map in the packaged game, zooms, and travels once, by key presses (Scripts/Game/MapTour.cs), on a throwaway save.
   python map-check.py [-shots]        about a minute and a half
   python map-check.py -twins          only the places whose ids two lands share: an old save, a new find, and opened again
   python map-check.py --save <folder> only makes the save"""
import json, os, shutil, subprocess, sys, time
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.abspath(here + '/../../../..')
out = repo + '/unity/out/mapcheck'; exe = repo + '/unity/Builds/World/AscendantDao.exe'
if '--save' in sys.argv: out = os.path.abspath(sys.argv[sys.argv.index('--save') + 1])
shutil.rmtree(out + '/acc', ignore_errors=True); os.makedirs(out + '/acc')
row = json.load(open(repo + '/shared/fixtures/late-game-two-lives.json', encoding='utf8')); d = row['data']
# Home in the Foothills, at rest, with enough for one array.
d['action'] = None; d['activityQueue'] = type(d['activityQueue'])(); d['lastUpdate'] = int(time.time() * 1000); d['map'].update(regionId='azureFoothills', travellingTo=None); d['spiritStones'] = max(d['spiritStones'], 1e12)
for k in ('csum', 'sum', 'steam'): d.pop(k, None)
stones = d['spiritStones']; twins = '-twins' in sys.argv
if twins: d['map']['visited'] = ['azureFoothills', 'kunlun']; d['steam'] = {'found': ['arrival', 'cliffPavilion', 'ridgePagoda', 'teahouse:door']}
json.dump({'stamp': row['stamp'], 'slot': 0, 'data': d}, open(out + '/acc/slot0.json', 'w', encoding='utf8'))
if '--save' in sys.argv: sys.exit(print('made', out + '/acc/slot0.json'))
if twins:
    for flag in ('-twins', '-twins-again'):
        if os.path.exists(out + '/savecheck-map.txt'): os.remove(out + '/savecheck-map.txt')
        subprocess.run([exe, '-savecheck', 'map', flag, '-account', out + '/acc', '-out', out, '-logFile', out + '/map.log', '-screen-width', '1920', '-screen-height', '1080', '-screen-fullscreen', '0', *[a for a in sys.argv[1:] if a != '-twins']], timeout=600)
        print(flag); print(open(out + '/savecheck-map.txt', encoding='utf8').read().strip())
    found = json.load(open(out + '/acc/slot0.json', encoding='utf8'))['data']['steam']['found']
    want = {'arrival', 'teahouse:door', 'kunlun:cliffPavilion', 'leviathanCoast:ridgePagoda', 'mirageSands:ridgePagoda', 'soulValley:gorgePavilion'}
    print('PASS' if want <= set(found) and not {'cliffPavilion', 'ridgePagoda', 'gorgePavilion', 'leviathanCoast:cliffPavilion', 'southernWilds:gorgePavilion'} & set(found) else 'FAIL', 'the save tells each by its land:', found)
    sys.exit()
before = set(d)
subprocess.run([exe, '-savecheck', 'map', '-account', out + '/acc', '-out', out, '-logFile', out + '/map.log', '-screen-width', '1920', '-screen-height', '1080', '-screen-fullscreen', '0', *sys.argv[1:]], timeout=600)
print(open(out + '/savecheck-map.txt', encoding='utf8').read().strip())
after = json.load(open(out + '/acc/slot0.json', encoding='utf8'))['data']; steam = after.get('steam', {})
print('PASS' if after['map']['regionId'] == 'willowmere' else 'FAIL', 'the save counts them in', after['map']['regionId'])
print('PASS' if 'willowmere:arrival' in steam.get('found', []) and steam['place']['regionId'] == 'willowmere' else 'FAIL', 'the town is kept as found beside the save:', steam.get('found'))
print('PASS' if set(after) - before <= {'csum', 'steam'} else 'LOOK', 'new in the save since the fixture:', sorted(set(after) - before))
print('exceptions in the log:', open(out + '/map.log', encoding='utf8', errors='replace').read().count('Exception'))
