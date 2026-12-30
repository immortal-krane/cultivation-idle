"""Are the approved lines (TO-READ.md, part 1) in the eight drafts exactly, and is there any other text for the player in them?"""
import re
D = 'handover/world-overhaul/'; N = 'second-act page-open known-keys bare-screen harbour-bell seat-ground look-into-jars bell-lines'.split()
t = open(D + 'ledger/TO-READ.md', encoding='utf8').read(); t = t[t.index('## Part 1.'):t.index('## Part 2.')]
same = lambda s: s.replace('’', "'").replace('“', '"').replace('”', '"')
ok = [(int(m[1]), same(q)) for m in re.finditer(r'(?m)^(\d+)\. (.*)$', t) for q in re.findall(r'"([^"]+)"', m[2])]
new = {n: '\n'.join(l[1:] for l in open(D + 'prep/faults/' + n + '.patch', encoding='utf8') if l.startswith('+') and not l.startswith('+++')) for n in N}
for i, q in ok:
    at = [n for n in N if q in same(new[n])]; print('%2d %-14s %s' % (i, ','.join(at) or 'NOT WHOLE', q))
print('\nother strings of two words or more in the drafts:')
said = [q for _, q in ok]
for n in N:
    for l in new[n].split('\n'):
        for s in re.findall(r'"((?:[^"\\]|\\.)*)"', l.split(' // ')[0]):
            if ' ' in s.strip() and re.search('[A-Za-z]{2,} [A-Za-z]{2,}', s) and same(s) not in said: print(n, '|', s[:200])
