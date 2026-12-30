"""The side stories in the packaged game (Scripts/Game/StoryTour.cs), on a throwaway save of a young cultivator, one run per land:
   the save stands in that land with every hidden place marked by a map, as the engine needs before a hidden place can be found.
   python story-check.py <name> [land ...] [-- -only <story> -shots]
   python story-check.py <name> qi [land ...]   the same with a cultivator at Qi Refining 7, to whom keepers and elders open a page where a mortal gets a line
   python story-check.py <name> turns [-- -shots]   two tales that speak in the same moment, with lines as long as in play
     results in unity/out/storycheck/<name>/<land>/"""
import json, os, shutil, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.abspath(here + '/../../../..')
out = repo + '/unity/out/storycheck/' + sys.argv[1]; exe = repo + '/unity/Builds/World/AscendantDao.exe'
if 'fortnite' in subprocess.run(['tasklist'], capture_output=True, text=True).stdout.lower(): sys.exit('Fortnite is open: not now')
import re
args = sys.argv[2:]; extra = args[args.index('--') + 1:] if '--' in args else []; lands = args[:args.index('--')] if '--' in args else args
# "slain" among the lands: the land's terror is fought to the end first, by the packed engine's own blows (slay.cjs), for the steps that wait for it.
turns = 'turns' in lands; lands = ['slain', 'fallenBattlefield'] if turns else lands; extra += ['-turns'] if turns else []
slain = 'slain' in lands; qi = 'qi' in lands; lands = [l for l in lands if l not in ('slain', 'qi')]; extra += ['-pages'] if qi else []
game = repo + '/unity/AscendantDaoSteam/Assets/Scripts/Game/' # the 84 small stories are in two files of their own (Stories.SmallA.cs, Stories.SmallB.cs)
book = ''.join(open(game + f, encoding='utf8').read() for f in ('Stories.Book.cs', 'Stories.SmallA.cs', 'Stories.SmallB.cs') if os.path.exists(game + f))
only = extra[extra.index('-only') + 1] if '-only' in extra[:-1] else None # without a land named, only the lands that have such a story: in the others it would try nothing, which is a FAIL
if not lands:
    lands = list(dict.fromkeys(land for story, land in re.findall(r'id = "(\w+)", land = "([a-zA-Z]+)"', book) if not only or only in story))
    if not lands: shutil.rmtree(out, ignore_errors=True); sys.exit('FAIL no story has "' + only + '" in its name') # nor may an older run be read for this one
hidden = re.findall(r"id: '(hp[A-Za-z]+)'", open(repo + '/src/data/hiddenPlaces.ts', encoding='utf8').read())
stamp = json.load(open(repo + '/shared/fixtures/late-game-two-lives.json', encoding='utf8'))['stamp']
engine = repo + '/unity/Builds/World/AscendantDao_Data/StreamingAssets/engine/engine.js'
base = out; shutil.rmtree(base, ignore_errors=True); os.makedirs(base)
subprocess.run(['node', here + '/../folk/newborn.cjs', engine, base + '/new.json'], check=True)
# What a chain of stories needs from another land: the tour finds things only in the land it stands in, so this save has them already.
HAVE = {'frostpeak': ['landmark|westwindBell'], 'leviathanCoast': ['hidden|hpFrozenBell', 'hidden|hpDebtorsWell'], 'ghostlightFens': ['landmark|tideBell'], 'redDust': ['cast|duZhanhun'],
    'kunlun': ['secret|fieldSword', 'hidden|hpHermitsCave'], 'azureFoothills': ['secret|fieldSword']}
if turns: HAVE['fallenBattlefield'] = ['cast|weiZhaoyan'] # met before, so that both lines wait for the same word
KEPT = {'secret': ('walk', 'secrets'), 'landmark': ('walk', 'landmarks'), 'hidden': ('roads', 'found'), 'cast': ('companions', 'met')}
for land in lands:
    out = base + '/' + land; os.makedirs(out + '/acc'); d = json.load(open(base + '/new.json', encoding='utf8'))
    if qi: d['player'].update(realm=1, stage=7)
    d['map']['regionId'] = land; d['roads']['revealed'] = sorted(set(d['roads'].get('revealed', []) + hidden))
    # Lan Ruoxi's line in the jungle wants the tamer's box of the Southern Wilds found. The engine lets nobody search a land they have not made the journey to, which
    # is right, and this save stands in the jungle: so here it has found the box before. That the box can be found is the Southern Wilds' own run (its story ends there).
    if land == 'venomJungle': d['walk']['secrets'] = sorted(set(d['walk'].get('secrets', []) + ['wildsChest']))
    for what in HAVE.get(land, []): kind, it = what.split('|'); part, field = KEPT[kind]; d[part][field] = sorted(set(d[part].get(field, []) + [it]))
    if slain:
        json.dump(d, open(out + '/before.json', 'w', encoding='utf8')); subprocess.run(['node', here + '/slay.cjs', engine, out + '/before.json', land, out + '/slain.json'], check=True); d = json.load(open(out + '/slain.json', encoding='utf8'))
    json.dump({'stamp': stamp, 'slot': 0, 'data': d}, open(out + '/acc/slot0.json', 'w', encoding='utf8'))
    subprocess.run([exe, '-savecheck', 'stories', '-stories', '-land', land, '-account', out + '/acc', '-out', out, '-logFile', out + '/log.txt', '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', *extra], timeout=3600)
    print('==', land, open(out + '/savecheck-stories.txt', encoding='utf8').read().strip())
    log = open(out + '/log.txt', encoding='utf8', errors='replace').read()
    print('exceptions in the log:', log.count('Exception')); print('\n'.join(l for l in log.splitlines() if l.startswith('[Stories]')), flush=True)
