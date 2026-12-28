"""The water that stirs before a terror is seen (Scripts/Game/StirTour.cs), on a throwaway save on which that terror is at home, one run per land.
   python stir-check.py [--lairs blackwindMarsh,leviathanCoast] [-shots]     results in unity/out/stircheck/<land>/
   The save is made by the game's own packed engine (keep/lair-save.cjs), never the owner's."""
import json, os, shutil, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.abspath(here + '/../../../..')
exe = repo + '/unity/Builds/World/AscendantDao.exe'
engine = next(a for a in (repo + '/unity/Builds/World/AscendantDao_Data/StreamingAssets/engine/engine.js', repo + '/unity/AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js') if os.path.exists(a))
with open(repo + '/shared/fixtures/late-game-two-lives.json', encoding='utf8') as f: stamp = json.load(f)['stamp']
lands = sys.argv[sys.argv.index('--lairs') + 1].split(',') if '--lairs' in sys.argv else ['blackwindMarsh', 'leviathanCoast']
for land in lands:
    at = repo + '/unity/out/stircheck/' + land; shutil.rmtree(at, ignore_errors=True); os.makedirs(at + '/acc')
    for go in range(4):  # blows are drawn by chance: see lairs-check.py
        if not subprocess.run(['node', here + '/../keep/lair-save.cjs', engine, at + '/new.json', land]).returncode: break
    else: print('FAIL ' + land + ': no save could be made for it, four times over'); continue
    with open(at + '/new.json', encoding='utf8') as f: d = json.load(f)
    with open(at + '/acc/slot0.json', 'w', encoding='utf8') as f: json.dump({'stamp': stamp, 'slot': 0, 'data': d}, f)
    try: subprocess.run([exe, '-savecheck', 'stir', '-only', land, '-account', at + '/acc', '-out', at, '-logFile', at + '/log.txt', '-screen-width', '1920', '-screen-height', '1080', '-screen-fullscreen', '0'] + (['-shots'] if '-shots' in sys.argv else []), timeout=1800)
    except subprocess.TimeoutExpired: print('FAIL ' + land + ': the game did not close within half an hour')
    report = at + '/savecheck-stir.txt'
    print(open(report, encoding='utf8').read().strip() if os.path.exists(report) else 'FAIL ' + land + ': it wrote nothing, see ' + at + '/log.txt', flush=True)
