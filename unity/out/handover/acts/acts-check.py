"""Uses each kind of place once in the packaged game, by key presses (Scripts/Game/ActsTour.cs), on a throwaway save.
   python acts-check.py [-shots] [-only <part of an id>]     about half an hour: each kind of work is done by hand, then left to go on by itself
   python acts-check.py -shots -to <folder>  the same, into a folder of its own: an older pack's pictures can then not be taken for this one's
   python acts-check.py -every ...           every hall of each craft in the sect, not one of each
   python acts-check.py --save <folder>                      only makes the save"""
import json, os, shutil, subprocess, sys, time
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.abspath(here + '/../../../..')
out = repo + '/unity/out/actscheck'; exe = repo + '/unity/Builds/World/AscendantDao.exe'
if '--save' in sys.argv: out = os.path.abspath(sys.argv[sys.argv.index('--save') + 1])
if '-to' in sys.argv:
    out = os.path.abspath(sys.argv[sys.argv.index('-to') + 1])
    if os.path.isdir(out) and any(f.startswith('acts-') and f.endswith('.png') for f in os.listdir(out)): sys.exit('FAIL there are pictures in ' + out + ' already: name a new folder')
shutil.rmtree(out + '/acc', ignore_errors=True); os.makedirs(out + '/acc')
row = json.load(open(repo + '/shared/fixtures/late-game-two-lives.json', encoding='utf8')); d = row['data']
# Their own cultivator, home in the Foothills with nothing under way, and a few things to make: few, so each is on the first page.
d['action'] = None; d['activityQueue'] = type(d['activityQueue'])(); d['lastUpdate'] = int(time.time() * 1000); d['map'].update(regionId='azureFoothills', travellingTo=None)
d['walk'] = {**d.get('walk', {}), 'picked': {}}
d['bank'] = {'spirit_grass': 300, 'dew_lotus': 60, 'bait_worms': 60, 'copper_ore': 200, 'spirit_rice': 60, 'spirit_wood': 100}
d['farming']['auto'] = False; d['farming']['plots'][0].update(crop='spiritRice', growthSec=300, fertilized=False)  # a ripe bed, the others empty
for k in ('csum', 'sum', 'steam'): d.pop(k, None)
d['crafting']['fireMode'] = 'steady'; d['stats']['cycles'] = max(50, d['stats'].get('cycles', 0)); d['skills']['alchemy']['xp'] = max(2000, d['skills']['alchemy']['xp'])
seen = d['tutorial'].setdefault('announced', []); seen += ['skill:' + k for k in ('herbGathering', 'mining', 'woodcutting', 'fishing', 'alchemy', 'forging', 'cuisine', 'talismans', 'formations', 'enchanting', 'puppetry', 'beastTaming', 'divination', 'farming') if 'skill:' + k not in seen]
json.dump({'stamp': row['stamp'], 'slot': 0, 'data': d}, open(out + '/acc/slot0.json', 'w', encoding='utf8'))
if '--save' in sys.argv: sys.exit(print('made', out + '/acc/slot0.json'))
before = set(d)
subprocess.run([exe, '-savecheck', 'acts', '-account', out + '/acc', '-out', out, '-logFile', out + '/acts.log', '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', *sys.argv[1:]], timeout=5400)
print(open(out + '/savecheck-acts.txt', encoding='utf8').read().strip())
after = json.load(open(out + '/acc/slot0.json', encoding='utf8'))['data']
new = set(after) - before - {'csum', 'steam'}
print('PASS' if (after['action'] or {}).get('type') == 'meditate' else 'FAIL', 'with work laid down, the closed game goes back to cultivating'); print('PASS' if not any('place' in k.lower() or 'act' in k.lower() for k in new) else 'FAIL', 'the save has no part of its own for this; new since the fixture:', sorted(new))
print('exceptions in the log:', open(out + '/acts.log', encoding='utf8', errors='replace').read().count('Exception'))
