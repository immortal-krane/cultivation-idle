"""Puts the next pack's 14 patches on main, one commit each, in the order of prep/faults/F-ORDER.md, last three sections. Unity must be closed. Stops at the first that does not fit; what is on stays on.
   python apply.py check | go [from]      check: only that all are there, their files are clean and the first fits"""
import os, re, subprocess, sys
R = 'C:/Users/keife/Project/cultivation-idle/'; H = R + 'unity/out/overhaul/g3/'; F = R + 'unity/out/handover/world-overhaul/prep/faults/'
def run(*a, ok=False):
    p = subprocess.run(a, cwd=R, capture_output=True, text=True, encoding='utf8', errors='replace')
    if p.returncode and not ok: sys.exit('STOPPED: %s\n%s%s' % (' '.join(a)[:200], p.stdout[-1500:], p.stderr[-1500:]))
    return p
rows = [l.rstrip('\n').split('|', 1) for l in open(H + 'titles.txt', encoding='utf8') if l.strip()]
assert len(rows) == 14 and all(os.path.exists(F + n + '.patch') for n, _ in rows)
def files(n):
    out = []
    for l in run('git', 'apply', '--numstat', '-z', F + n + '.patch').stdout.split('\0'):
        if l.strip(): out.append(l.split('\t')[-1])
    return out
NEVER = re.compile(r'^(Home|Decisions)\.md|^(Projects|Sessions|Reference|Templates)/|/Bought/|poliigon|nps-|bridges\.json|sectspans\.json|\.mat$|^\.')
def clean(n):
    fs = files(n); bad = [f for f in fs if NEVER.search(f)]; assert not bad, (n, bad)
    dirty = run('git', 'status', '--porcelain', '--', *fs).stdout.strip(); return fs, dirty
if sys.argv[1] == 'check':
    for n, t in rows:
        fs, dirty = clean(n); print('%-18s %2d files%s' % (n, len(fs), '  OPEN EDITS: ' + dirty if dirty else ''))
    print('first fits' if not run('git', 'apply', '--check', F + rows[0][0] + '.patch', ok=True).returncode else 'FIRST DOES NOT FIT'); sys.exit()
assert sys.argv[1] == 'go'
if any(l.lower().startswith('unity.exe') for l in subprocess.run(['tasklist'], capture_output=True, text=True, errors='replace').stdout.splitlines()): sys.exit('Unity is open')  # by its whole name: mcp-for-unity.exe is not the editor
start = [n for n, _ in rows].index(sys.argv[2]) if len(sys.argv) > 2 else 0
for n, t in rows[start:]:
    fs, dirty = clean(n)
    if dirty: sys.exit('STOPPED before %s, open edits: %s' % (n, dirty))
    run('git', 'apply', '--check', F + n + '.patch'); run('git', 'apply', F + n + '.patch'); run('git', 'add', '-f', '--', *fs)
    run('git', 'commit', '-m', 'Steam: ' + t, '-m', 'Draft `%s`, for the pack G3. Not yet seen in the game.' % n, '-m', 'Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>', '--', *fs)
    print(n, run('git', 'log', '-1', '--format=%h %s').stdout.strip(), len(fs), 'files', flush=True)
print('ALL ON')
