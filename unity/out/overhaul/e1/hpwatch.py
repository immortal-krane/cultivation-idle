"""Keeps their vitality as the throwaway save has it, each time the save changes: python hpwatch.py <out file> <folder> [<folder> ...], until <out file>.stop exists."""
import glob, json, os, sys, time
out, folders = sys.argv[1], sys.argv[2:]; seen = {}
with open(out, 'w', encoding='utf8') as f:
    while not os.path.exists(out + '.stop'):
        for folder in folders:
            for p in glob.glob(folder + '/*/slot0.json') + glob.glob(folder + '/*/acc/slot0.json'):
                try:
                    m = os.path.getmtime(p)
                    if seen.get(p) == m: continue
                    with open(p, encoding='utf8') as g: d = json.load(g)['data']
                    seen[p] = m; f.write('%s\t%s\t%s\t%s\n' % (time.strftime('%H:%M:%S'), p.replace('\\', '/').split('/out/')[-1], d['player'].get('hp'), d['player'].get('qi'))); f.flush()
                except (OSError, ValueError, KeyError): pass
        time.sleep(0.5)
