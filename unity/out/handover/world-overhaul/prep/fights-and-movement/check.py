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
STAMP, LIFT = map(float, re.search(r'\* half \* \(m == Manner\.Stamp \? ([\d.]+)f : ([\d.]+)f\); return pitch', code).groups())
def tip(way, pitch, tall, deep):
    half = deep * .5; most = math.degrees(math.asin(min(1, (.35 * tall + .05) / max(.1, half)))); pitch = max(-most, min(most, pitch)); return pitch, math.sin(math.radians(abs(pitch))) * half * (STAMP if way == 'Stamp' else LIFT)
low, far, was, floats, falls, fell, unread = 0, 0, 0, 0, (0, ''), (0, ''), []; smooth = lambda x: max(0, min(1, x)) ** 2 * (3 - 2 * max(0, min(1, x)))
for kind, way in kinds.items():
    try: body = read(A + 'World/Built/Common/Resources/Monsters/' + kind + '.prefab') # its real size, as it was built
    except OSError: unread.append(kind); continue
    tall, deep, hover = (float(re.search(r'^  %s: ([-\d.e]+)' % k, body, re.M)[1]) for k in ('tall', 'deep', 'hover')); at = {}
    for part in ('Wind', 'Lunge'): at[part] = lambda a, e=pose[part, way]: eval(e, {'P': lambda *p: p, 'a': a, 'tall': tall, 'reach': min(deep, 2.5)})
    if way == 'Swell': far = max(far, abs(at['Lunge'](1)[1])); continue # they float, and do not tip
    def stand(back, out): # how high its middle is, and how far down its lower end
        b, l = at['Wind'](back), at['Lunge'](out); pitch, lift = tip(way, b[0] + l[0], tall, deep); y = lift + b[2] + l[2]; return y, math.sin(math.radians(abs(pitch))) * deep * .5 - y - hover, b[1] + l[1]
    for s in (stand(1, 0), stand(0, 1)): low = max(low, s[1]); far = max(far, abs(s[2]))
    if way == 'Stamp': floats = max(floats, stand(1, 0)[0], stand(0, 1)[0])
    # The strike, sixty frames a second: the most it comes down from one to the next, beside its own height. Then the same if the pose were dropped at once.
    fell = max(fell, ((stand(1, 0)[0] - stand(0, 0)[0]) / tall, '%s, %.2f m' % (kind, stand(1, 0)[0] - stand(0, 0)[0])))
    weight = math.sqrt(max(.6, min(5, max(tall, deep * .6) / 1.6))); y = stand(1, 0)[0]
    for f in range(1, 24):
        now = stand(smooth(1 - f / 60 / (.1 * max(1.5, weight))), math.sin(min(1, f / 60 / .35) * math.pi))[0]
        falls = max(falls, ((y - now) / tall, '%s, %.2f m' % (kind, y - now)))
        y = now
    was = max(was, math.sin(math.radians(15)) * deep * .5)
say(not unread, 'all their bodies are here to be measured ' + ', '.join(unread))
say('left = Mathf.MoveTowards(left, 0f, dt / (0.1f * Mathf.Max(1.5f, Weight)))' in code and code.count('LetGo();') == 3, 'a strike, a stun and a death all let the drawn-back pose go bit by bit')
say(falls[0] < .06 < fell[0], 'the most a body comes down in one frame as it strikes: %.1f%% of its height (%s); if the pose were dropped at once, %.1f%% (%s)' % (falls[0] * 100, falls[1], fell[0] * 100, fell[1]))
say(floats < .12, 'the upright ones leave the ground by %.2f m at the most' % floats)
say(low < .35, 'the deepest an end goes into the ground: %.2f m (today, by the same sum: %.2f m)' % (low, was))
reach = float(re.search(r'FOE_REACH = ([\d.]+)', read(repo + '/src/data/hunt.ts'))[1]); say(far < reach, 'the furthest a body leans out: %.2f m; a blow reaches %.2f m' % (far, reach))

# 3b. The stop and its making up, as Figure.Update does it, at even and uneven frame times: the clip ends when it would have.
fig = added(mine[0]); fast = float(re.search(r'Mathf\.Min\(owed, dt \* ([\d.]+)f\)', fig)[1]); import random; rnd = random.Random(5); worst = longest = 0
for trial in range(400):
    halt, owed, t, clip, frame = .035 + .035 * rnd.random(), 0, 0, 0, rnd.choice((1 / 144, 1 / 60, 1 / 30))
    halted = True; began = halt; paid = None
    while t < .4:
        dt = frame * rnd.uniform(.7, 1.3); t += dt; speed = 1
        if halted:
            halt -= dt
            if halt > 0: owed += dt; continue
            halted = False
        more = min(owed, dt * fast); owed -= more; clip += dt + more
        if paid is None and owed <= 1e-9: paid = t
    worst = max(worst, abs(t - clip)); longest = max(longest, paid)
say(worst < 1e-6, 'after a stop the clip is where it would have been (out by %.6f s), at the latest %.2f s after the hit' % (worst, longest))

# 4. Nothing that decides a fight is touched.
say(not any(re.search(r'^\+\+\+ .*(Herd|BlowRings)\.cs|^\+\+\+ .*src/', read(p), re.M) for p in mine), 'Herd.cs, BlowRings.cs and the engine are not in any of them')
new = '\n'.join(map(added, mine[:3])); told = [x for p in mine[:3] for l in read(p).splitlines() if l.startswith('-') and not l.startswith('---') for x in re.findall(r'(?:nextCut|nextBurst|buffered|q\.timer) = [^;]*;|Engine\.\w+\([^=]*=>|.*(?:windup|foeReach|rules\.).*', l)]
gone = [x for x in told if x not in new]; say(told and not gone, 'every word about when or how far a blow lands that a patch takes out, it puts back as it was (%d) %s' % (len(told), gone))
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
