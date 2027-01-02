"""Plays the big test on this PC, one start after another, without anybody.
   python go.py main|second|rehearsal    everything that is a must or a should; started again it goes on where it stopped
   python go.py main --tier 1            only the must
   python go.py main --short             two nights: one start of 80 minutes a land for the clicking, and no more
   python go.py main --only every-kunlun,places-kunlun      these, whatever their tier            --list   what is left, with minutes; plays nothing
To stop after the start in hand: make a file STOP beside this one. To pause: a file PAUSE; take it away and it goes on.
The owner comes first: Fortnite opens, or a copy of the game that this script did not start, and our own game is ended within three seconds. Five minutes after theirs is closed the
start is played again. Nothing is lost by it: what was clicked is written down click by click. It ends nobody's program but its own.
It waits under 5 GB of free memory and ends its game under 1.5; it stops for good under 9 GB on the disk. The mouse is moved only after five still minutes."""
import ctypes, glob, json, os, shutil, subprocess, sys, time
from ctypes import wintypes as W
sys.stdout.reconfigure(encoding='utf8', errors='replace')
HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/'); ROOT = os.path.abspath(HERE + '/../../..').replace('\\', '/')
arg = lambda n, other=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else other
pc = sys.argv[1] if len(sys.argv) > 1 else ''; REH = pc == 'rehearsal'; LORE = os.environ.get('BIGTEST_LORE') or HERE + ('/lore-rehearsal' if REH else '/lore'); RUNS = os.environ.get('BIGTEST_RUNS') or HERE + ('/runs-rehearsal.json' if REH else '/runs.json'); CONF = json.load(open(HERE + '/config.json', encoding='utf8')); FAKE = os.environ.get('BIGTEST_FAKE'); THEIRS = os.environ.get('BIGTEST_THEIRS', 'ascendantdao.exe'); QUICK = float(os.environ.get('BIGTEST_WAIT', 300)) # the last two: only for try.py
OUT = os.environ.get('BIGTEST_OUT') or HERE + '/results/' + pc; PACK = open(OUT + '/pack.txt', encoding='utf8').read().strip() if os.path.exists(OUT + '/pack.txt') else ''; GAME = [sys.executable, FAKE] if FAKE else [PACK + '/AscendantDao.exe']; STATE = OUT + '/state.json'
def say(t): line = '[%s] %s' % (time.strftime('%d %b %H:%M:%S'), t); print(line, flush=True); open(OUT + '/go.log', 'a', encoding='utf8').write(line + '\n')

# ---- the PC
kernel, user = ctypes.WinDLL('kernel32', use_last_error=True), ctypes.WinDLL('user32')
class Entry(ctypes.Structure): _fields_ = [('size', W.DWORD), ('use', W.DWORD), ('pid', W.DWORD), ('heap', ctypes.c_size_t), ('mod', W.DWORD), ('threads', W.DWORD), ('ppid', W.DWORD), ('pri', ctypes.c_long), ('flags', W.DWORD), ('exe', ctypes.c_wchar * 260)]
class Mem(ctypes.Structure): _fields_ = [('len', W.DWORD), ('load', W.DWORD)] + [(n, ctypes.c_ulonglong) for n in ('total', 'free', 'pt', 'pf', 'vt', 'vf', 'ev')]
class Last(ctypes.Structure): _fields_ = [('size', W.UINT), ('time', W.DWORD)]
kernel.CreateToolhelp32Snapshot.restype = W.HANDLE; kernel.Process32FirstW.argtypes = kernel.Process32NextW.argtypes = [W.HANDLE, ctypes.POINTER(Entry)]; kernel.CloseHandle.argtypes = [W.HANDLE]
user.GetForegroundWindow.restype = W.HWND; user.SetWindowPos.argtypes = [W.HWND, W.HWND, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, W.UINT]; user.GetWindowThreadProcessId.argtypes = [W.HWND, ctypes.POINTER(W.DWORD)]; user.IsWindowVisible.argtypes = user.IsHungAppWindow.argtypes = [W.HWND]
EACH = ctypes.WINFUNCTYPE(W.BOOL, W.HWND, W.LPARAM); user.EnumWindows.argtypes = [EACH, W.LPARAM]
def programs():
    h = kernel.CreateToolhelp32Snapshot(2, 0); e = Entry(); e.size = ctypes.sizeof(e); out = {}; ok = kernel.Process32FirstW(h, ctypes.byref(e))
    while ok: out[e.pid] = (e.ppid, e.exe.lower()); ok = kernel.Process32NextW(h, ctypes.byref(e))
    kernel.CloseHandle(h); return out
def under(root, all_):
    """This program and all it started."""
    mine = {root}; more = True
    while more: n = len(mine); mine |= {p for p, (pp, _) in all_.items() if pp in mine}; more = len(mine) > n
    return mine
def memory(): m = Mem(); m.len = ctypes.sizeof(m); kernel.GlobalMemoryStatusEx(ctypes.byref(m)); return m.free / 2**30
def disk(): return min(shutil.disk_usage(d).free for d in {ROOT[:3], OUT[:3]}) / 2**30
def still(): l = Last(); l.size = ctypes.sizeof(l); user.GetLastInputInfo(ctypes.byref(l)); return ((kernel.GetTickCount() - l.time) & 0xffffffff) / 1000
def owner_plays(mine=(), now=None):
    """What the owner has open, or ''. Their own copy of the game counts; ours never does."""
    for p, (_, exe) in (now or programs()).items():
        if 'fortnite' in exe: return 'Fortnite'
        if exe == THEIRS and p not in mine: return 'a copy of the game that is not ours'
    return 'PAUSE' if os.path.exists(HERE + '/PAUSE') else ''
def end(p):
    """Our own start, and the game it started. Each is looked up again by its parent, so that nobody else's is ever ended."""
    for q in sorted(under(p.pid, programs()), reverse=True):
        if q != os.getpid(): subprocess.run(['taskkill', '/F', '/PID', str(q)], capture_output=True)
    p.wait()

def wait(r):
    """Until the PC is free for this start."""
    told = ''; free_since = None
    while True:
        if os.path.exists(HERE + '/STOP'): say('STOP is there: ended before ' + r['name']); sys.exit(0)
        if disk() < 9: say('ENDED: %.1f GB left on the disk' % disk()); sys.exit(2)
        why = owner_plays(); calm = QUICK
        if why: free_since = None
        elif free_since is None: free_since = time.time() if told and told[0] == 'p' else 0
        if not why and time.time() - free_since < calm: why = 'five minutes after it'
        if not why and not FAKE and memory() < 5: why = 'memory, %.1f GB free' % memory()
        if not why and not FAKE and (r.get('front') and still() < 300): why = 'five still minutes, for the mouse'
        if not why and not FAKE and r.get('alone') and any(x in ('unity.exe', 'blender.exe') for _, x in programs().values()): why = 'Unity or Blender to be closed: this one measures'
        if not why: return
        kind = why.split(',')[0]; mark = 'p' + why if why in ('Fortnite', 'PAUSE') or 'copy' in why else ('p' if told[:1] == 'p' else 'w') + kind
        if mark != told: say('waits for: ' + why); told = mark
        time.sleep(min(10, QUICK / 5 + 0.1))

def play(r, cmd, log, mine_dir):
    """One start. Gives back 'ended', or why it was cut off: owner, memory, hung, over (its limit), stop."""
    s = subprocess.STARTUPINFO(); s.dwFlags |= subprocess.STARTF_USESHOWWINDOW; s.wShowWindow = 4; env = dict(os.environ, PATH=os.path.dirname(sys.executable) + os.pathsep + os.environ.get('PATH', ''), PACK=PACK, FRONT='1' if r.get('front') else '0', PYTHONIOENCODING='utf-8', PYTHONUTF8='1')
    with open(log, 'a', encoding='utf8') as f: p = subprocess.Popen(cmd, stdout=f, stderr=subprocess.STDOUT, startupinfo=None if r.get('front') else s, env=env, cwd=ROOT + '/unity')
    began = looked = time.time(); hung = None; placed = set(); low = 99
    while p.poll() is None:
        time.sleep(0.2)
        if time.time() - looked < (0.5 if time.time() - began < 30 else 2): continue
        looked = time.time(); now = programs(); mine = under(p.pid, now); why = owner_plays(mine, now); low = min(low, memory())
        if why: end(p); return 'owner', why
        if low < 1.5 and not FAKE: end(p); return 'memory', '%.1f GB free' % low
        if disk() < 8: end(p); return 'owner', 'the disk is full'
        if looked - began > r['limit'] * 60: end(p); return 'over', 'not through after %d minutes' % r['limit']
        windows = []
        def one(h, _):
            d = W.DWORD(); user.GetWindowThreadProcessId(h, ctypes.byref(d))
            if d.value in mine and user.IsWindowVisible(h): windows.append(h)
            return True
        user.EnumWindows(EACH(one), 0)
        for h in windows:
            if h not in placed and not r.get('front'): user.SetWindowPos(h, W.HWND(1), 0, 0, 0, 0, 0x0013); placed.add(h) # behind the others; never in front
        if not any(user.IsHungAppWindow(h) for h in windows): hung = None
        elif hung is None: hung = looked
        elif looked - hung > 300: end(p); return 'hung', 'the game has not answered for five minutes'
    return 'ended', p.returncode

def fill(x, r, out, acc):
    for k, v in (('{out}', out), ('{acc}', acc or ''), ('{lore}', LORE), ('{here}', HERE), ('{repo}', ROOT), ('{pack}', PACK)): x = x.replace(k, v)
    return x
def answer(r, out, log):
    """Whether a start gave its whole answer: 'whole', 'more' (it has more to do and said so), or ''."""
    t = open(log, encoding='utf8', errors='replace').read() if os.path.exists(log) else ''
    for f in glob.glob(out + '/savecheck-*.txt') + glob.glob(out + '/places-tour.txt'):
        if 'sofar' not in f: t += '\n' + open(f, encoding='utf8', errors='replace').read()
    if 'NOT to its end' in t.split('\n')[-1] or any('NOT to its end' in l for l in t.split('\n')[-4:]): return 'more'
    if 'everything' in (r['game'] or []): return 'whole' if 'PASS everything' in t and ' to its end' in t and 'broke off' not in t else '' # a part that broke off writes a FAIL and is no answer
    if r['part'] == 'places': # a step whose game wrote nothing was not played: it is taken off the list, and played again
        f = out + '/walk/state.json'; s = json.load(open(f, encoding='utf8')) if os.path.exists(f) else {'steps': {}}; dead = [k for k, v in s['steps'].items() if v.get('exceptions') == -1]
        if dead: s['steps'] = {k: v for k, v in s['steps'].items() if k not in dead}; json.dump(s, open(f, 'w', encoding='utf8'), indent=1); return ''
    if r['part'] == 'places': return 'whole' if t.strip().split('\n')[-1].startswith('played') else ''
    if '-bench' in (r['game'] or []): return 'whole' if 'median ' in t or glob.glob(out + '/*bench*') else ''
    if '-views' in (r['game'] or []): return 'whole' if glob.glob(out + '/*.png') else ''
    if any(x in t for x in ('wrote no answer', 'wrote nothing', 'it did not come to its end')): return ''
    if 'Traceback' in t or 'NO RESULT' in t or 'STOPPED' in t: return ''
    return 'whole' if any(l.startswith(('PASS', 'FAIL', 'LOOK')) or l.strip().endswith(('PASS', 'FAIL')) for l in t.split('\n')) else ''

def account(r, out):
    """The cultivator of this start. Made once from another by a copy; what is done to it beforehand is done once as well, and written down beside it."""
    if not r['acc']: return None
    acc = OUT + '/accounts/' + r['acc']; src = r['copy'] and fill(r['copy'], r, out, acc)
    if not os.path.isdir(acc):
        if src is None: raise RuntimeError('the account %s is not there: %s was not played' % (r['acc'], r.get('needs')))
        os.makedirs(OUT + '/accounts', exist_ok=True); new = acc + '.new'; shutil.rmtree(new, ignore_errors=True)
        if src == '-': os.makedirs(new)
        elif src.endswith('.json'): os.makedirs(new); shutil.copy(src, new + '/slot0.json')
        else: shutil.copytree(src, new)
        os.replace(new, acc)
    done = acc + '/prepared.txt'; was = open(done, encoding='utf8').read().split('\n') if os.path.exists(done) else []
    for i, p in enumerate(r['prep']):
        key = '%s %d %s' % (r['name'], i, ' '.join(p))
        if key in was or FAKE: continue
        if p[0] == 'away': # the days go by when the game opens the save, as for a player who was away
            f = acc + '/slot0.json'; row = json.load(open(f, encoding='utf8')); s = json.loads(row['data']) if isinstance(row['data'], str) else row['data']; s['lastUpdate'] = int(time.time() * 1000) - (int(p[1]) * 1440 + 60) * 1000; s['edited'] = True; s.pop('csum', None)
            row['data'] = json.dumps(s, ensure_ascii=False) if isinstance(row['data'], str) else s; json.dump(row, open(f, 'w', encoding='utf8'), ensure_ascii=False); open(done, 'a', encoding='utf8').write(key + '\n'); continue
        q = subprocess.run(['node', LORE + '/docs/world-plan/finish/test-account.mjs', acc, *(fill(x, r, out, acc) for x in p)], capture_output=True, text=True, encoding='utf8', errors='replace')
        say('   %s: %s' % (' '.join(p), (q.stdout.strip().split('\n') or [''])[-1][:160]))
        if q.returncode: raise RuntimeError('test-account %s: %s' % (' '.join(p), q.stderr[:300]))
        open(done, 'a', encoding='utf8').write(key + '\n')
    return acc

def clicked(out):
    return sum(l.count('"came":"yes"') for l in open(out + '/everything.jsonl', encoding='utf8')) if os.path.exists(out + '/everything.jsonl') else sum(l.startswith(('PRESSED', 'DONE')) for l in open(out + '/savecheck-rooms-press.txt', encoding='utf8')) if os.path.exists(out + '/savecheck-rooms-press.txt') else 0
def main():
    if pc not in ('main', 'second', 'rehearsal'): sys.exit(__doc__)
    runs = [r for r in json.load(open(RUNS, encoding='utf8')) if r['pc'] == pc]; only = arg('--only'); tier = int(arg('--tier', 1 if REH else 2)); short = '--short' in sys.argv; DONE = ('whole', 'given up') + (('short',) if short else ()) # cut short: done for --short, and gone on with without it
    runs = [r for r in runs if (r['name'] in only.split(',') if only else r['tier'] <= tier)]; os.makedirs(OUT, exist_ok=True); st = json.load(open(STATE, encoding='utf8')) if os.path.exists(STATE) else {}
    left = [r for r in runs if st.get(r['name'], {}).get('state') not in DONE]
    if '--list' in sys.argv:
        for r in left: print('%-32s tier %d %5.0f min  %3d rows' % (r['name'], r['tier'], min(r['min'], 82) if short else r['min'], len(r['rows'])))
        print('%d starts left, %.1f hours' % (len(left), sum(min(r['min'], 82) if short and r['part'] == 'every' else r['min'] for r in left) / 60)); return
    if not FAKE and not os.path.exists(GAME[0]): sys.exit('MISSING the pack: %s. Was setup.py %s run?' % (GAME[0], pc))
    kernel.SetThreadExecutionState(0x80000001) # the PC does not go to sleep while this program runs; the screen may
    if os.path.exists(OUT + '/LOCK'):
        other = int(open(OUT + '/LOCK').read() or 0)
        if other in programs() and 'python' in programs()[other][1]: sys.exit('it is running already, program %d' % other)
    open(OUT + '/LOCK', 'w').write(str(os.getpid())); say('begins: %d starts left, about %.0f hours' % (len(left), sum(r['min'] for r in left) / 60))
    def keep(r, **k): st.setdefault(r['name'], {}).update(k); json.dump(st, open(STATE + '.new', 'w', encoding='utf8'), ensure_ascii=False, indent=0); os.replace(STATE + '.new', STATE)
    row = 0 # how many in a row gave no answer
    for r in left:
        out = OUT + '/' + r['name']; bad = more = 0; need = r.get('needs')
        if need and st.get(need, {}).get('state') not in DONE + ('short',) and not only: say('left for the next time: %s waits for %s' % (r['name'], need)); continue
        while True:
            wait(r); os.makedirs(out, exist_ok=True); log = out + '/go-%d.log' % (st.get(r['name'], {}).get('starts', 0) + 1); keep(r, starts=st.get(r['name'], {}).get('starts', 0) + 1, state='begun', at=time.strftime('%d %b %H:%M'))
            for f in glob.glob(out + '/savecheck-*.txt') + glob.glob(out + '/places-tour.txt'): os.replace(f, f + '.before-%d' % int(time.time()))
            try: acc = account(r, out)
            except Exception as e: say('GIVEN UP %s: %s' % (r['name'], e)); keep(r, state='given up', why=str(e)[:300]); break
            cmd = [fill(x, r, out, acc) for x in (r['script'] or GAME + ['-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', '-account', acc, '-out', out, '-logFile', out + '/log.txt'] + r['game'])]
            if FAKE and r['script']: cmd = GAME + ['-script', r['name'], '-out', out]
            if cmd[0] == 'python': cmd[0] = sys.executable
            t = time.time(); say('%s (tier %d, about %.0f min, %d rows)' % (r['name'], r['tier'], r['min'], len(r['rows']))); how, why = play(r, cmd, log, out); took = (time.time() - t) / 60; keep(r, minutes=round(st[r['name']].get('minutes', 0) + took, 1))
            if how in ('owner', 'memory'): say('   ended our own game: %s. It is played again' % why); continue
            said = answer(r, out, log) if how == 'ended' else ''
            if how == 'ended' and 'fortnite' in (open(log, encoding='utf8', errors='replace').read()[-3000:]).lower(): continue
            if said == 'more' or how == 'over' and r.get('again_until_whole'):
                more += 1
                if r['part'] in ('first', 'every') and os.path.exists(out + '/everything.jsonl') and not clicked(out): # a whole start long and not one click: the program is at fault, and the next ones would be the same
                    report(); keep(r, state='begun'); say('ENDED: %.0f min and nothing was clicked. Nothing else was begun: look at ' % took + out); sys.exit(3)
                if short and r['part'] == 'every' or more >= r.get('again_until_whole', 2): say('   %.0f min; not to its end, and enough for now' % took); keep(r, state='short' if short else 'given up', why='not to its end'); break
                say('   %.0f min; it goes on' % took); continue
            if said == 'whole':
                n = sum(open(f, encoding='utf8', errors='replace').read().count('\nFAIL') + open(f, encoding='utf8', errors='replace').read().startswith('FAIL') for f in glob.glob(out + '/savecheck-*.txt') + [log] if 'sofar' not in f); say('   %.0f min, whole, %d FAIL' % (took, n)); keep(r, state='whole', fails=n)
                if r.get('stop_if_empty'):
                    pressed = clicked(out)
                    if not pressed: say('ENDED: the first short start clicked nothing. Nothing else was begun: look at ' + out); keep(r, state='begun'); sys.exit(3)
                break
            bad += 1; say('   RED %s: %s%s' % (r['name'], why if how != 'ended' else 'no whole answer, exit %s' % why, '' if bad >= r.get('tries', 2) else '. Once more'))
            if bad >= r.get('tries', 2): 
                keep(r, state='given up', why=str(why)[:300]); row += 1
                if r.get('stop_if_empty'): report(); keep(r, state='begun'); say('ENDED: the first short start gave no answer. Nothing else was begun: look at ' + out); sys.exit(3)
                break
        if st[r['name']]['state'] != 'given up': row = 0
        report()
        if row >= 4 and not r.get('again_until_whole'): say('ENDED: four starts in a row gave no answer, so something is wrong with the pack or this PC: look at ' + out + '. Started again, it goes on with the next one'); sys.exit(4)
    say('== THROUGH: %d whole, %d given up, %d left' % (sum(st.get(r['name'], {}).get('state') == 'whole' for r in runs), sum(st.get(r['name'], {}).get('state') == 'given up' for r in runs), sum(st.get(r['name'], {}).get('state') not in DONE for r in runs))); os.remove(OUT + '/LOCK')
def report():
    q = subprocess.run([sys.executable, HERE + '/close.py', '--quiet'] + (['--rehearsal'] if REH else []), capture_output=True, text=True, encoding='utf8', errors='replace')
    if q.returncode: say('   the report: ' + q.stderr.strip()[-300:])
    sync = os.path.abspath(ROOT + '/../ascendant-dao-notes/sync.mjs'); told = OUT + '/told' # the facts go to the other PC with the notes, once an hour
    if FAKE or not os.path.exists(sync) or os.path.exists(told) and time.time() - os.path.getmtime(told) < 3600: return
    open(told, 'w').close(); q = subprocess.run(['node', sync], cwd=ROOT, capture_output=True, text=True, encoding='utf8', errors='replace'); say('   notes: ' + (q.stdout.strip().split('\n') or [''])[-1][:120] if not q.returncode else '   the notes did not go through: ' + q.stderr.strip()[-200:])
if __name__ == '__main__': main()
