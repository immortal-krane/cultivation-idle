"""What of these patches can be tried without Unity. Writes only to a temporary folder. About a minute.
   python check.py      Not proven here: how it looks in the game. That is `game.sh gaits -savecheck gaits -shots`."""
import os, re, shutil, subprocess, sys, tempfile
here = os.path.dirname(os.path.abspath(__file__)); prep = os.path.dirname(here); repo = os.path.abspath(prep + '/../../../../..')
bad = 0
def say(good, what):
    global bad; bad += not good; print('PASS' if good else 'FAIL', what)
read = lambda p: open(p, encoding='utf-8', newline='').read().replace('\r\n', '\n')
mine = [here + '/' + n for n in ('1-walk-and-run.patch', '2-idle-jobs.patch', '3-check.patch')]
of = lambda *names: [prep + '/' + n + '.patch' for n in names]
life, edge, home = of('living-world/1-people-mind'), of('sky-and-beyond/2-soft-edge'), of('home-and-sound/home-2-unity')
small = of('living-world/2-fireflies-butterflies', 'living-world/3-small-birds')
fights = of(*['fights-and-movement/' + n for n in ('1-feel-of-blows', '2-kinds-draw-back', '3-night-figures', '4-check')])

def goes_on(patches, t):
    for p in patches:
        for f in re.findall(r'^--- a/(\S+)', read(p), re.M):
            if not os.path.exists(t + '/' + f) and os.path.exists(repo + '/' + f):
                os.makedirs(os.path.dirname(t + '/' + f), exist_ok=True); open(t + '/' + f, 'w', encoding='utf-8', newline='\n').write(read(repo + '/' + f))
    for p in patches:
        r = subprocess.run(['git', 'apply', '-'], cwd=t, input=read(p).encode('utf-8'), capture_output=True, env={**os.environ, 'GIT_CEILING_DIRECTORIES': os.path.dirname(t)})
        if r.returncode: return os.path.basename(p) + ': ' + r.stderr.decode('utf-8', 'replace').strip()[:300]
    return ''
for what, before in (('after life, the fights and the border', life + fights + edge), ('after life and the fights, without the border', life + fights), ('after all of them and home', life + fights + edge + home), ('after the fights alone', fights)):
    with tempfile.TemporaryDirectory() as t: no = goes_on(before + mine, t); say(not no, 'the three go on ' + what + ' ' + no)
for what, order in (('after the fireflies and the birds', life + small + fights + edge + mine), ('before the fireflies and the birds', life + fights + edge + mine + small), ('before the border', life + fights + mine + edge)):
    with tempfile.TemporaryDirectory() as t: no = goes_on(order, t); say(not no, 'the three go on ' + what + ' ' + no)

# The fitting itself, on today's players and, where they are, on the new bodies.
with tempfile.TemporaryDirectory(dir=repo + '/unity/out') as t: # inside the repository, so that node finds its packages
    os.makedirs(t + '/unity/tools'); os.makedirs(t + '/scripts')
    text = read(mine[0])
    for name in ('player-gaits.mjs', 'player-gaits.test.mjs'):
        part = text[text.index('+++ b/unity/tools/' + name):]; part = part.split('\ndiff --git')[0]
        open(t + '/unity/tools/' + name, 'w', encoding='utf-8', newline='\n').write('\n'.join(l[1:] for l in part.split('\n') if l.startswith('+') and not l.startswith('+++')) + '\n')
    shutil.copy(repo + '/scripts/character-rig.mjs', t + '/scripts'); shutil.copy(repo + '/unity/tools/player-surface.mjs', t + '/unity/tools')
    new = repo + '/art/blender/out/likeness/players/'; folders = [("today's players", repo + '/art/models')]
    if os.path.exists(new + 'male/mortal/male-mortal.glb'):
        os.makedirs(t + '/new/townsfolk'); folders.append(('the new bodies', t + '/new'))
        for s in ('male', 'female'): shutil.copy(new + s + '/mortal/' + s + '-mortal.glb', t + '/new/player-' + s + '.glb')
        shutil.copy(repo + '/art/models/townsfolk/discipleMale.glb', t + '/new/townsfolk')
    for what, folder in folders:
        r = subprocess.run(['node', '--test', t + '/unity/tools/player-gaits.test.mjs'], cwd=repo, capture_output=True, text=True, encoding='utf-8', env={**os.environ, 'ART_MODELS': folder})
        say(r.returncode == 0, 'the walk and the run on ' + what)
        for l in r.stdout.splitlines():
            if ' before, ' in l or 'AssertionError' in l: print('     ' + l.strip())
sys.exit(1 if bad else 0)
