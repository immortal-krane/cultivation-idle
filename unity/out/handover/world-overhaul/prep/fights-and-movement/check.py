"""What of release 1 can be tried without Unity. It reads the numbers out of the patches themselves. A few seconds, one core.
   python check.py      Not proven here: that it compiles, and how it looks. That is `hunts-check.py -den -feel -shots`."""
import glob, math, os, re, shutil, subprocess, sys, tempfile
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.abspath(here + '/../../../../../..'); A = repo + '/unity/AscendantDaoSteam/Assets/'
bad = 0
def say(good, what):
    global bad; bad += not good; print('PASS' if good else 'FAIL', what)
read = lambda p: open(p, encoding='utf-8').read()
mine = sorted(glob.glob(here + '/[0-9]-*.patch')); added = lambda p: '\n'.join(l[1:] for l in read(p).splitlines() if l.startswith('+') and not l.startswith('+++'))

# 1. They go on, in order, onto copies of what is live (nothing live is written).
def goes_on(patches):
    with tempfile.TemporaryDirectory() as t:
        for p in patches:
            for f in re.findall(r'^--- a/(\S+)', read(p), re.M):
                if not os.path.exists(t + '/' + f): os.makedirs(os.path.dirname(t + '/' + f), exist_ok=True); shutil.copy(repo + '/' + f, t + '/' + f)
        for p in patches: # one after another, as they will be
            r = subprocess.run(['git', 'apply', os.path.abspath(p)], cwd=t, capture_output=True, text=True, env={**os.environ, 'GIT_CEILING_DIRECTORIES': os.path.dirname(t)})
            if r.returncode: return os.path.basename(p) + ': ' + r.stderr.strip()[:300]
    return ''
no = goes_on(mine); say(not no, 'the four patches go on in order, on copies ' + no)
other = here + '/../living-world/1-people-mind.patch'
if os.path.exists(other): no = goes_on([other, *mine]); say(not no, 'and after the first of life in the world ' + no)

# 2. Every beast without bones, and every terror grown from one, has a way of its own; none with bones has.
mon, code = read(A + 'Editor/Monsters.cs'), added(mine[1])
plan = {m[0]: (m[1], m[2]) for m in re.findall(r'\{ "(\w+)", (Legs|Coils|Wings|Spirit|Man)\(([^)]*)\)', mon)}
terror = dict(re.findall(r'\{ "(\w+)", "(\w+)" \}', mon[mon.index('Terrors = new'):mon.index('const float Older')]))
want = {k for k, v in plan.items() if v[0] != 'Man'} | {'terror_' + k for k, v in terror.items() if plan[v][0] != 'Man'}
kinds = dict(re.findall(r'\{ "(\w+)", Manner\.(\w+) \}', code)); say(len(plan) > 60 and set(kinds) == want, '%d kinds without bones, %d with a way of their own; missing %s, too many %s' % (len(want), len(kinds), sorted(want - set(kinds)), sorted(set(kinds) - want)))

# 3. The poses at their furthest, over every likely shape: is an end in the ground, does the body leave its blow's reach?
pose = {}
for part in ('Wind', 'Lunge'):
    body = code[code.index('public static Pose %s(' % part):]; body = body[:body.index('default:') + 90]
    for name, e in re.findall(r'case Manner\.(\w+): return P\((.*?)\);', body): pose[part, name] = re.sub(r'(?<=\d)f', '', e)
say(len(pose) == 16, 'eight ways to draw back and eight to strike')
LIFT = float(re.search(r'\* half \* ([\d.]+)f; return pitch', code)[1])
def tip(pitch, tall, deep):
    half = deep * .5; most = math.degrees(math.asin(min(1, (.35 * tall + .05) / max(.1, half)))); pitch = max(-most, min(most, pitch)); return pitch, math.sin(math.radians(abs(pitch))) * half * LIFT
low, far, was = 0, 0, 0
for kind, way in kinds.items():
    p, args = plan[kind if kind in plan else terror[kind[7:]]]; n = [float(x[:-1]) for x in re.findall(r'\d[\d.]*f', args)]; old = 1.3 if kind.startswith('terror_') else 1
    if p == 'Spirit': continue # they float, and do not tip
    known_deep = p in ('Legs', 'Coils') and len(n) > 1; size = (n[1] if known_deep else n[0]) * old
    for ratio in ((.25, .45, .8) if p == 'Coils' else (.4, .6, 1.0)):   # height beside length: the models themselves are not measured here
        tall, deep = (size * ratio, size) if known_deep else (size, size / ratio)
        for part in ('Wind', 'Lunge'):
            pitch, fore, up, high = eval(pose[part, way], {'P': lambda *a: a, 'a': 1.0, 'tall': tall, 'reach': min(deep, 2.5)}); pitch, lift = tip(pitch, tall, deep)
            low = max(low, math.sin(math.radians(abs(pitch))) * deep * .5 - lift - up); far = max(far, abs(fore))
        was = max(was, math.sin(math.radians(15)) * deep * .5)
say(low < .35, 'the deepest an end goes into the ground: %.2f m (today, by the same sum: %.2f m)' % (low, was))
reach = float(re.search(r'FOE_REACH = ([\d.]+)', read(repo + '/src/data/hunt.ts'))[1]); say(far < reach, 'the furthest a body leans out: %.2f m; a blow reaches %.2f m' % (far, reach))

# 4. Nothing that decides a fight is touched.
say(not any(re.search(r'^\+\+\+ .*(Herd|BlowRings)\.cs|^\+\+\+ .*src/', read(p), re.M) for p in mine), 'Herd.cs, BlowRings.cs and the engine are not in any of them')
gone = [l for p in mine[:3] for l in read(p).splitlines() if re.match(r'-.*(windup|STRIKE|nextCut|nextBurst|foeReach|Struck\()', l)]; say(not gone, 'no line about when or how far a blow lands is taken out')
say('timeScale' not in ''.join(map(added, mine)), 'the clock of the game is not slowed')

# 5. The night: nothing at noon, seen at night, and never brighter than lit snow.
lin = lambda c: [((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c]; lum = lambda c: .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
eye = [float(x) for x in re.search(r'NightEye = new Vector4\(([\d.]+)f, ([\d.]+)f, ([\d.]+)f', added(mine[2])).groups()]
hours = read(A + 'Scripts/Game/DayHours.cs'); c3 = lambda key, start: [float(x) for x in re.search(key + r' = C\(([\d.]+)f, ([\d.]+)f, ([\d.]+)f\)', hours[hours.index(start):]).groups()]
br = lambda c: c[0] * .3 + c[1] * .55 + c[2] * .15; st = lambda x: x * x * (3 - 2 * x); dark = lambda w: st(max(0, min(1, (.38 - br(w)) / .19)))
noon, night = c3('wallShade', 'skyShade'), c3('wallShade', 'var night'); say(dark(noon) == 0 and dark(night) > .99, 'added by day: %.2f of it; in the dead of night: %.2f' % (dark(noon), dark(night)))
moon = [x * .46 for x in lin(c3('night.sun', 'var night'))]
for what, colour in (('dark robe', (.20, .33, .24)), ('dark fur', (.25, .24, .22)), ('white robe', (.92, .94, .97))):
    al = lin(colour); a = lum([al[i] * lin(night)[i] for i in range(3)]); b = lum([al[i] * (lin(night)[i] + eye[i]) for i in range(3)]); snow = lum([lin((.92, .94, .97))[i] * (lin(night)[i] + moon[i]) for i in range(3)])
    say(b > a * 2 and b < snow, '%s in the shade: %.4f before, %.4f after; snow under the moon %.3f' % (what, a, b, snow))
print('nothing wrong' if not bad else '%d WRONG' % bad); sys.exit(bad > 0)
