"""Writes what a pack's runs on this PC found into the notes, and sends the notes. It only reads the runs' folder.
   python report.py <e4 or e5> [send | send-if-old]     send: now. send-if-old: only when the last sending is more than 30 minutes ago.
   Notes: Reference/Second-PC-<pack>-results.md (always written whole, from the logs) and Reference/<PACK>-tasks.md. Nobody else writes into these two."""
import glob, os, re, shutil, subprocess, sys, time
sys.stdout.reconfigure(encoding='utf8', errors='replace')
pack, how = sys.argv[1], (sys.argv[2:] or [''])[0]
repo = os.environ.get('REPO', 'C:/Users/keife/Project/cultivation-idle'); x = '%s/unity/out/second-pc/%s' % (repo, pack)
if not os.path.isdir(x): sys.exit('nothing of World-%s was played on this PC (no folder %s)' % (pack, x))
rows, found = [], []
for f in sorted(glob.glob(x + '/*.log'), key=os.path.getmtime):
    n = os.path.basename(f)[:-4]; t = open(f, encoding='utf8', errors='replace').read(); lines = t.split('\n'); broken = '.broken-' in n
    state = 'broke off' if broken else 'through' if os.path.exists('%s/%s.done' % (x, n)) else 'not through (cut off, or still running)'
    bad = [l.strip() for l in lines if re.match(r'FAIL|SAVE|LOOK|NO RESULT|MISSING|Traceback', l)]; ex = sum(int(m) for m in re.findall(r'exceptions in the log: (\d+)', t))
    rows.append('| %s | %s | %s | %d | %d | %d | %d |' % (time.strftime('%d %b %H:%M', time.localtime(os.path.getmtime(f))), n, state, sum(l.startswith('PASS') for l in lines), sum(l.startswith('FAIL') for l in lines), sum(l.startswith('LOOK') for l in lines), ex))
    if bad: found.append('### %s\n\n%s%s' % (n, '\n'.join('- ' + l[:400] for l in bad[:60]), '\n- (%d more lines in the log)' % (len(bad) - 60) if len(bad) > 60 else ''))
for f in sorted(glob.glob(x + '/places-*-judged.txt')): found.append('### %s\n\n```\n%s\n```' % (os.path.basename(f)[:-4], open(f, encoding='utf8', errors='replace').read().strip()))
ref = repo + '/Reference'; os.makedirs(ref, exist_ok=True); out = '%s/Second-PC-%s-results.md' % (ref, pack)
open(out, 'w', encoding='utf8', newline='\n').write('# World-%s on the second PC: what each run said\n\nWritten by `report.py` from the logs, %s. Not judged by anybody. An `old-` run must have a FAIL. Do not edit: it is written anew each time.\n\n| When | Run | State | Pass | Fail | Look | Exceptions |\n| --- | --- | --- | ---: | ---: | ---: | ---: |\n%s\n\n## The lines that are not a pass\n\n%s\n' % (pack, time.strftime('%d %b %H:%M'), '\n'.join(rows) or '| | none yet | | | | | |', '\n\n'.join(found) or 'None.'))
if os.path.exists(x + '/tasks.md'): shutil.copyfile(x + '/tasks.md', '%s/%s-tasks.md' % (ref, pack.upper()))
print('written: %s, %d runs' % (out, len(rows)))
mark = x + '/.sent'
if how == 'send' or (how == 'send-if-old' and (not os.path.exists(mark) or time.time() - os.path.getmtime(mark) > 1800)):
    p = subprocess.run(['node', os.environ.get('SYNC', repo + '/../ascendant-dao-notes/sync.mjs')], capture_output=True, text=True, encoding='utf8', errors='replace')
    if p.returncode: print('NOT SENT, the checks go on: ' + (p.stderr or p.stdout).strip()[-400:])
    else: open(mark, 'w').write(time.strftime('%d %b %H:%M')); print('sent')
