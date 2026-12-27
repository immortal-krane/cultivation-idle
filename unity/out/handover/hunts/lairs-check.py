"""What hunts-check.py proves at Greymane's den, at the lairs of the other lands' terrors (Scripts/Game/HuntsTour.cs, -lair <land>), on throwaway saves.
   python lairs-check.py [--lairs <land>,<land>] [-shots] [-noroad: as if the terror had no way in]    without --lairs all fifteen: some hours, in the background
   python lairs-check.py --only den | --only perch           one half of it
   python lairs-check.py --lairs kunlun --kings             every king of that land's hunting grounds, fought once
   python lairs-check.py --lairs kunlun --only yard [-slain]   the terror beside a hunting ground comes in its own yard, and with it dead the ground's herd stays
The saves come from ../keep/lair-save.cjs. The report is unity/out/lairscheck/report.txt; a game that wrote nothing is a FAIL."""
import json, os, shutil, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.abspath(here + '/../../../..'); out = repo + '/unity/out/lairscheck' + ('-slain' if '-slain' in sys.argv else ''); exe = repo + '/unity/Builds/World/AscendantDao.exe'
LANDS = 'willowmere blackwindMarsh redDust emberWastes frostpeak kunlun mirageSands leviathanCoast soulValley venomJungle thousandIsles ghostlightFens fallenBattlefield cloudpiercer southernWilds'.split()
arg = lambda name: sys.argv[sys.argv.index(name) + 1] if name in sys.argv else None
engine = next(a for a in (repo + '/unity/Builds/World/AscendantDao_Data/StreamingAssets/engine/engine.js', repo + '/unity/AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js') if os.path.exists(a))
with open(repo + '/shared/fixtures/late-game-two-lives.json', encoding='utf8') as f: stamp = json.load(f)['stamp']
os.makedirs(out, exist_ok=True); lines = []
if arg('--only') not in (None, 'den', 'perch', 'yard'):
    if os.path.exists(out + '/report.txt'): os.remove(out + '/report.txt') # an older one must not be read for this run
    sys.exit('FAIL no half is called ' + arg('--only') + '; there are den, perch, yard') # the game would walk the den and call it by that name

def say(line):
    print(line, flush=True); lines.append(line)
    with open(out + '/report.txt', 'w', encoding='utf8') as f: f.write('\n'.join(lines) + '\n')

for land in (arg('--lairs').split(',') if arg('--lairs') else LANDS):
    for what in (['kings'] if '--kings' in sys.argv else [arg('--only')] if arg('--only') else ['den', 'perch']):
        at = out + '/' + land + '-' + what; shutil.rmtree(at, ignore_errors=True); os.makedirs(at + '/acc')
        # blows are drawn by chance, so now and then no cultivator comes out fit: drawn anew, four times at the most
        for go in range(4):
            if not subprocess.run(['node', here + '/../keep/lair-save.cjs', engine, at + '/new.json', land]).returncode: break
        else: say('FAIL ' + land + ' ' + what + ': no save could be made for it, four times over'); continue
        with open(at + '/new.json', encoding='utf8') as f: d = json.load(f)
        if '-slain' in sys.argv: d['wilds']['terrors'][land]['slain'] = True
        with open(at + '/acc/slot0.json', 'w', encoding='utf8') as f: json.dump({'stamp': stamp, 'slot': 0, 'data': d}, f)
        say('== ' + land + ' ' + what)
        try: subprocess.run([exe, '-savecheck', 'hunts', '-' + what, '-lair', land, '-account', at + '/acc', '-out', at, '-logFile', at + '/log.txt', '-screen-width', '1920', '-screen-height', '1080', '-screen-fullscreen', '0', *[a for a in ('-shots', '-noroad', '-slain') if a in sys.argv]], timeout=1800)
        except subprocess.TimeoutExpired: say('FAIL ' + land + ' ' + what + ': the game did not close within half an hour')
        report = at + '/savecheck-hunts.txt'; text = open(report, encoding='utf8').read().strip() if os.path.exists(report) else ''
        for line in text.split('\n') if text else ['FAIL it wrote nothing: see ' + at + '/log.txt']: say(line.split(' ', 1)[0] + ' ' + land + ': ' + line.split(' ', 1)[-1])
        thrown = open(at + '/log.txt', encoding='utf8', errors='replace').read().count('Exception') if os.path.exists(at + '/log.txt') else 0
        if thrown: say('FAIL ' + land + ' ' + what + ': exceptions in the log: %d' % thrown)
say('%d wrong of %d' % (sum(l.startswith('FAIL') for l in lines), sum(l.startswith(('PASS', 'FAIL')) for l in lines)))
