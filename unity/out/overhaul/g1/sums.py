"""Are two packs the same, file by file, by SHA-256?   python sums.py <a> <b> <where the list goes>    Only reads the packs."""
import hashlib, os, sys
def sums(root):
    out = {}
    for d, _, files in os.walk(root):
        for f in files:
            p = os.path.join(d, f); h = hashlib.sha256()
            with open(p, 'rb') as s:
                for part in iter(lambda: s.read(1 << 22), b''): h.update(part)
            out[os.path.relpath(p, root).replace('\\', '/')] = h.hexdigest()
    return out
a, b = sums(sys.argv[1]), sums(sys.argv[2]); odd = [k for k in sorted(set(a) | set(b)) if a.get(k) != b.get(k)]
with open(sys.argv[3], 'w', encoding='utf8', newline='\n') as f: f.write(''.join(v + '  ' + k + '\n' for k, v in sorted(b.items())))
print(len(a), 'and', len(b), 'files;', 'DIFFERENT: ' + ', '.join(odd[:20]) if odd else 'all the same')
