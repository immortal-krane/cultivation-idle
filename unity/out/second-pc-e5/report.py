"""Writes what a pack's runs on this PC found into the notes, and sends the notes. It only reads the runs' folder.
   python report.py <e4 or e5> [send | send-if-old]     send: now. send-if-old: only when the last sending is more than 30 minutes ago.
   Notes: Reference/Second-PC-<pack>-results.md (always written whole, from the logs) and Reference/<PACK>-tasks.md. Nobody else writes into these two.
   What the places tours answered goes along whole, for every sitting (places-uses.txt only for uses, uses-again and asks): Reference/Second-PC-runs/<pack>-<run>-tour.txt, and places-uses.txt packed beside it (.txt.gz)."""
import glob, gzip, os, re, shutil, subprocess, sys, time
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
runs = ref + '/Second-PC-runs'; n = 0
for d in sorted(d for d in glob.glob(x + '/tasks-*') if os.path.isdir(d)):
    for f, end in (('places-tour.txt', '-tour.txt'), ('places-uses.txt', '-uses.txt.gz')):
        if f == 'places-uses.txt' and not d.endswith(('uses', 'orders', 'again', 'asks')): continue
        if not os.path.exists(d + '/' + f): print('MISSING %s in %s' % (f, d)); continue
        os.makedirs(runs, exist_ok=True); b = open(d + '/' + f, 'rb').read(); b = gzip.compress(b, mtime=0) if end.endswith('gz') else b; to = '%s/%s-%s%s' % (runs, pack, os.path.basename(d), end); n += 1
        if not os.path.exists(to) or open(to, 'rb').read() != b: open(to, 'wb').write(b)
if n: print('answers of the tours: %d files in %s' % (n, runs))
print('written: %s, %d runs' % (out, len(rows)))
mark = x + '/.sent'
if how == 'send' or (how == 'send-if-old' and (not os.path.exists(mark) or time.time() - os.path.getmtime(mark) > 1800)):
    p = subprocess.run(['node', os.environ.get('SYNC', repo + '/../ascendant-dao-notes/sync.mjs')], capture_output=True, text=True, encoding='utf8', errors='replace')
    if p.returncode: print('NOT SENT, the checks go on: ' + (p.stderr or p.stdout).strip()[-400:])
    else: open(mark, 'w').write(time.strftime('%d %b %H:%M')); print('sent')
