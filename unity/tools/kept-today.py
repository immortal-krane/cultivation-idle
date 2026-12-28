# The kept places of today (finds, seats, meetings, shelters, hunting grounds and the rest) beside a trial or a build: which of them stand elsewhere, and which are gone.
# Landmarks, hidden places, lairs, finds, seats, hunts and their kings, herbs, wood, ore, banks, clearings, plots, benches and rain shelters, each by its own name; the side stories stand at these.
# Not looked at here: named people and the marks of stories that are a point of their own (stood-on.mjs does the people), and what the land only wears.
#   python unity/tools/kept-today.py <land> [file of the trial; without it our own build's report]
import re, sys, math
L = sys.argv[1]; name = L + '-'
MAIN = 'C:/Users/keife/Project/cultivation-idle/unity/out/'
def read(f):
    d = {}
    for l in open(f, encoding='utf-8', errors='replace'):
        m = re.match(r'  (\w+): (.*?) \((\w+)\) at (-?\d+) E, (-?\d+) N', l)
        if m: d[(m[1], m[3])] = (m[2], (int(m[4]), int(m[5])))
    return d
today, ours = read(MAIN + name + 'report.txt'), read(sys.argv[2] if len(sys.argv) > 2 else 'unity/out/' + name + 'report.txt')
kinds = {}
MEANT = {'willowWeirKing', 'coralShallows'} # the carp king goes to the river, the sharks to the lagoon (KingsByWater, SharksByWater)
rows = []
for k, (n, p) in today.items():
    c = kinds.setdefault(k[0], [0, 0]); c[0] += 1
    d = math.dist(p, ours[k][1]) if k in ours else None
    if (d is None or d > 2) and k[1] not in MEANT: c[1] += 1; rows.append((k[0], n, k[1], p, ours[k][1] if k in ours else None, d))
print(L, 'kept today', len(today), 'moved or gone', len(rows), '|', ', '.join('%s %d of %d' % (k, b, a) for k, (a, b) in sorted(kinds.items()) if b))
for r in rows: print('   %s %s (%s) %s -> %s %s' % (r[0], r[1], r[2], r[3], r[4], 'gone' if r[5] is None else '%d m' % r[5]))
