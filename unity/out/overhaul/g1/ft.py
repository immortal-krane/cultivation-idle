"""G1's frame times by place (cost.sh): all of it against F3, and what the paint and the life cost by themselves; middle of three runs."""
import re, glob, statistics as S
K = 'out/overhaul/g1-play/cost/'; D = {}
for g in ('all', 'paint', 'life', 'f3-'):
    for i in '123':
        u = open(K + g + i + '.used').read().strip()
        for m in re.finditer(r'(?m)^(\S+): median ([\d.]+) ms, 99% under ([\d.]+), worst ([\d.]+)', open(K + u + '/savecheck-views.txt', encoding='utf8').read()):
            D.setdefault(g, {}).setdefault(m[1], []).append(tuple(map(float, m.groups()[1:])))
V = list(D['all']); med = lambda g, v, k=0: S.median(x[k] for x in D[g][v]); mean = lambda g, k=0: S.mean(med(g, v, k) for v in V)
print(len(V), 'places; runs each', {len(D[g][v]) for g in D for v in V})
for g, n in (('all', 'G1'), ('paint', 'G1 without its paint'), ('life', 'G1 without its life'), ('f3-', 'F3')): print('%-22s middle %.2f  99%% under %.2f  run by run %s' % (n, mean(g), mean(g, 1), ' '.join('%.2f' % S.mean(D[g][v][i][0] for v in V) for i in range(3))))
print('\n%-28s %5s %5s | G1-F3 paint  life | 99%%: G1 F3 | worst G1 / F3' % ('place', 'G1', 'F3'))
for v in sorted(V, key=lambda v: med('f3-', v) - med('all', v)):
    a = med('all', v); print('%-28s %5.2f %5.2f | %+.2f %+.2f %+.2f | %.1f %.1f | %s / %s' % (v, a, med('f3-', v), a - med('f3-', v), a - med('paint', v), a - med('life', v), med('all', v, 1), med('f3-', v, 1), ' '.join('%.0f' % x[2] for x in D['all'][v]), ' '.join('%.0f' % x[2] for x in D['f3-'][v])))
