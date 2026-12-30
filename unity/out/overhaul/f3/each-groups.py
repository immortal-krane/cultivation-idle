"""Shares the doors of a finished (or cut-off) `rooms -each` run out into groups of about ten minutes, so the same doors can be played again with another switch.
   python each-groups.py <savecheck-rooms*.txt> <groups.txt>      one line a group: name|from|only
   python each-groups.py <savecheck-rooms*.txt> --done <each-late-*/savecheck-rooms.txt ...>   which doors of the first are missing from, or twice in, the others
A name after -only is the start of a door's title up to its easting: a comma would cut it in two."""
import re, sys
def doors(f):
    out = []
    for l in open(f, encoding='utf8', errors='replace'):
        m = re.match(r'(?:PASS|FAIL) ([A-Za-z]\w*(?: \([^)]*\))?) at (-?\d+) E, (-?\d+) N(, inside \d+)?: (?=.*(camera nearest|never came|nobody has a place|stopped on))', l)
        if m and (t := (m[1], int(m[2]), int(m[3]))) not in out: out.append(t)
    return out
def key(d): return '%s at %d E' % d[:2]
AREAS = [('soul', -2050, 1600, 1100), ('frost', 1250, 2200, 1250), ('frosteast', 2813, 2546, 900), ('willow', -2100, -1150, 900), ('dust', 1850, -800, 750), ('mine', 1034, 317, 300), ('capital', 60, 30, 1400)]
if __name__ == '__main__':
    all = doors(sys.argv[1])
    if sys.argv[2] == '--done':
        got = [d for f in sys.argv[3:] for d in doors(f)]
        print(len(all), 'doors asked,', len(got), 'played; missing:', [d for d in all if d not in got], 'twice:', [d for d in set(got) if got.count(d) > 1]); sys.exit()
    left = list(all); rows = []
    for n, e, no, far in AREAS:
        mine = [d for d in left if (d[1] - e) ** 2 + (d[2] - no) ** 2 < far * far]; left = [d for d in left if d not in mine]
        keys = list(dict.fromkeys(key(d) for d in mine)); k = max(1, round(len(keys) / 15)); size = -(-len(keys) // k) if keys else 1  # two doors with the same easting stay together
        for i in range(0, len(keys), size): rows.append((n + (str(i // size + 1) if k > 1 else ''), e, no, [d for d in mine if key(d) in keys[i:i + size]]))
    assert not left, left
    flat = [d for r in rows for d in r[3]]; assert sorted(flat) == sorted(all) and len(set(flat)) == len(flat)
    open(sys.argv[2], 'w', encoding='utf8', newline='\n').write(''.join('%s|%d,%d|%s\n' % (n, e, no, ','.join(dict.fromkeys(key(d) for d in ds))) for n, e, no, ds in rows))
    print(len(all), 'doors, each in exactly one group:', ', '.join('%s %d' % (r[0], len(r[3])) for r in rows))
