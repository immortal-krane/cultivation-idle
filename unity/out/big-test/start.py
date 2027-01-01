"""On the second PC, out of the copied folder:   python start.py
Puts the big file together, compares every file with the one that was packed, then lets the repo's own setup.py look whether all is there. It starts no game.
It must end with READY. Started again it goes on where it was."""
import hashlib, json, os, subprocess, sys
AT = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/'); REPO = 'C:/Users/keife/Project/cultivation-idle'; p = json.load(open(AT + '/pack.json', encoding='utf8')); pack = AT + '/' + p['name']; big = pack + '/' + p['big']
parts = []
while os.path.exists('%s.part%d' % (big, len(parts))): parts.append('%s.part%d' % (big, len(parts)))
def total(f):
    h = hashlib.sha256()
    with open(f, 'rb') as b:
        while True:
            x = b.read(2**24)
            if not x: return h.hexdigest()
            h.update(x)
if parts:
    with open(big + '.new', 'wb') as w:
        for f in parts:
            with open(f, 'rb') as b:
                while True:
                    x = b.read(2**24)
                    if not x: break
                    w.write(x)
    if total(big + '.new') != p['sums'][p['name'] + '/' + p['big']]: os.remove(big + '.new'); sys.exit('DAMAGED: the big file did not copy whole. Copy the .part files again')
    os.replace(big + '.new', big)
    for f in parts: os.remove(f) # its parts are in it now, and compared
wrong = [f for f, s in p['sums'].items() if not os.path.exists(AT + '/' + f) or total(AT + '/' + f) != s]
if wrong: sys.exit('DAMAGED: copy these again: ' + ', '.join(wrong[:10]))
print('the pack is whole: %d files' % len(p['sums']), flush=True)
if not os.path.exists(REPO + '/unity/out/big-test/setup.py'): sys.exit('MISSING: unity/out/big-test in the repo: git pull --ff-only first')
sys.exit(subprocess.run([sys.executable, REPO + '/unity/out/big-test/setup.py', p['kind'], '--pack', pack]).returncode)
