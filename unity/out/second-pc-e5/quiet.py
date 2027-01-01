"""Runs a check beside the owner's own game: every window of ours opens behind the others and never takes the front.
   python quiet.py tour <out folder under unity/out> <game arguments...>     like handover/game.sh
   python quiet.py run <script.py> <its arguments...>                        story-check.py or chain.py, unchanged, their games started the quiet way
 FRONT=1 before it: the window opens as it always did (for checks that use the real mouse), all else the same.
 If Fortnite opens, our own game is stopped within seconds and the run ends with a line "FORTNITE"; beside.sh waits and plays it again from the start.
 It waits while another copy of our game is open, and under 5 GB of free memory. Under 1.5 GB it stops its own game, by its own process, and nothing else.
 The second PC's own copy of overhaul/c1/quiet.py, with one thing more: a game of ours that has not answered for five minutes (World-e5 can freeze for good) is ended,
 with its last spot in a line "NO RESULT FROZEN", and the script goes on with the next run."""
import ctypes, glob, os, re, runpy, subprocess, sys, threading, time
from ctypes import wintypes as W
U = 'C:/Users/keife/Project/cultivation-idle/unity/'; PACK = os.environ.get('PACK', 'World'); EXE = U + 'Builds/World/AscendantDao.exe'  # PACK=World-c1, or a whole path such as F:/AscendantDao-packs/World-f2: every path into Builds/World goes to that copy instead
ROOT = PACK if '/' in PACK else U + 'Builds/' + PACK
user = ctypes.WinDLL('user32'); kernel = ctypes.WinDLL('kernel32'); real = subprocess.Popen; FRONT = os.environ.get('FRONT') == '1'
user.GetForegroundWindow.restype = W.HWND; user.SetWindowPos.argtypes = [W.HWND, W.HWND, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, W.UINT]
user.GetWindowThreadProcessId.argtypes = [W.HWND, ctypes.POINTER(W.DWORD)]; user.IsWindowVisible.argtypes = [W.HWND]
EACH = ctypes.WINFUNCTYPE(W.BOOL, W.HWND, W.LPARAM); user.EnumWindows.argtypes = [EACH, W.LPARAM]
class Mem(ctypes.Structure): _fields_ = [('len', W.DWORD), ('load', W.DWORD)] + [(n, ctypes.c_ulonglong) for n in ('total', 'free', 'pt', 'pf', 'vt', 'vf', 'ev')]
def free():
    m = Mem(); m.len = ctypes.sizeof(m); kernel.GlobalMemoryStatusEx(ctypes.byref(m)); return m.free / 2**30
def owner(h):
    p = W.DWORD(); user.GetWindowThreadProcessId(h, ctypes.byref(p)); return p.value
def names(): return subprocess.run(['tasklist'], capture_output=True, text=True, errors='replace').stdout.lower()
def say(t): print('[quiet %s] %s' % (time.strftime('%H:%M:%S'), t), flush=True)

def ready():
    if os.path.exists(U + 'out/overhaul/c1/HOLD') and os.environ.get('MEASURE') != '1': # a measurement wants the PC to itself: the round waits between two games
        say('held: a measurement is running')
        while os.path.exists(U + 'out/overhaul/c1/HOLD'): time.sleep(10)
    t = time.time(); told = False
    while 'ascendantdao.exe' in names() or free() < 5:
        if not told: say('waiting: another copy of the game is open, or little memory (%.1f GB free)' % free()); told = True
        if time.time() - t > 7200: sys.exit('STOPPED waited two hours')
        time.sleep(20)
    if 'fortnite' in names(): sys.exit('Fortnite is open: not now')

def spot(p): # what our game wrote last: the place at which it stood still
    a = [str(x) for x in p.args]; d = a[a.index('-out') + 1] if '-out' in a else ''
    f = max(glob.glob(d + '/places-tour.txt') + glob.glob(d + '/savecheck-*.txt'), key=os.path.getmtime, default='') if d else ''
    return (open(f, encoding='utf8', errors='replace').read().strip().split('\n') or [''])[-1][:300] if f else 'nothing written yet'

def watch(p):
    still = None; low = 99.; front = 0; placed = set(); t = asked = time.time()
    while p.poll() is None:
        low = min(low, free())
        if low < 1.5: p.kill(); say('STOPPED our own game: %.1f GB of memory free' % low); break
        if time.time() - asked > 3:
            asked = time.time()
            if 'fortnite' in names(): p.kill(); say('FORTNITE opened: our own game stopped, to be played again'); break
        if owner(user.GetForegroundWindow()) == p.pid: front += 1
        mine = []
        user.EnumWindows(EACH(lambda h, _: mine.append(h) or True if owner(h) == p.pid and user.IsWindowVisible(h) else True), 0)
        if not any(user.IsHungAppWindow(h) for h in mine): still = None
        elif still is None: still = time.time()
        elif time.time() - still > float(os.environ.get('FROZEN', 300)): p.kill(); say('NO RESULT FROZEN: our own game did not answer any more and was ended; last line: ' + spot(p)); break
        for h in mine:
            if h not in placed and not FRONT: user.SetWindowPos(h, W.HWND(1), 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0010); placed.add(h)  # to the bottom; size, place and the front one left alone
        time.sleep(0.1 if time.time() - t < 30 else 1)
    say('our game ran %.0f s, was in front at %d looks, least memory free %.1f GB' % (time.time() - t, front, low))

class Quiet(real):
    def __init__(self, args, *a, **k):
        if isinstance(args, (list, tuple)): args = [re.sub(r'^.*/Builds/World/', lambda m: ROOT + '/', str(a).replace('\\', '/')) if 'Builds' in str(a) else a for a in args]
        ours = isinstance(args, (list, tuple)) and str(args[0]).replace('\\', '/') == ROOT + '/AscendantDao.exe'
        if ours:
            ready(); say('plays ' + str(args[0])); s = subprocess.STARTUPINFO(); s.dwFlags |= subprocess.STARTF_USESHOWWINDOW; s.wShowWindow = 4
            if not FRONT: k['startupinfo'] = s  # 4: shown, not activated
        super().__init__(args, *a, **k)
        if ours: self.looks = threading.Thread(target=watch, args=(self,)); self.looks.start()
subprocess.Popen = Quiet

if __name__ == '__main__':
    what, rest = sys.argv[1], sys.argv[2:]
    if what == 'run':
        sys.argv = rest; sys.path.insert(0, os.path.dirname(os.path.abspath(rest[0]))); runpy.run_path(rest[0], run_name='__main__')
    else:
        if 'fortnite' in names(): sys.exit('Fortnite is open: not now')
        d = U + 'out/' + rest[0]; os.makedirs(d, exist_ok=True)
        q = Quiet([EXE, '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', '-testcultivator', '-account', '%s/account-%d' % (d, time.time()), '-out', d, '-logFile', d + '/log.txt'] + rest[1:], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print('exit', q.wait()); print('exceptions in the log:', open(d + '/log.txt', encoding='utf8', errors='replace').read().count('Exception'))
        for f in glob.glob(d + '/savecheck-*.txt'):
            if 'sofar' not in f: print(open(f, encoding='utf8', errors='replace').read())
