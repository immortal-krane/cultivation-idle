# What stands in a built land: buildings by kind and place, and every script of ours by name (doors, people, finds, shelters).
#   python out/overhaul/f3/count.py <folder that holds the lands> <out.json> land...        (from unity/)
import sys,re,glob,json,collections,os
root,out,lands=sys.argv[1],sys.argv[2],sys.argv[3:]
name={}
for f in glob.glob('AscendantDaoSteam/Assets/Scripts/**/*.cs.meta',recursive=True):
    m=re.search(r'guid: (\w+)',open(f,encoding='utf-8').read())
    if m: name[m[1]]=os.path.basename(f)[:-8]
res={}
for L in lands:
    c=collections.Counter(); tiles=0
    for f in glob.glob(root+'/'+L+'/Tiles/*.unity')+glob.glob(root+'/'+L+'/Heart.unity'):
        tiles+=1
        for l in open(f,encoding='utf-8',errors='replace'):
            if l.startswith('  m_Script:'):
                g=re.search(r'guid: (\w+)',l)
                if g and g[1] in name: c[name[g[1]]]+=1
    res[L]={'scenes':tiles,**dict(sorted(c.items()))}
json.dump(res,open(out,'w'),indent=1)
keys=sorted({k for r in res.values() for k in r}); print('%-22s'%''+' '.join('%12s'%L[:12] for L in lands))
for k in keys: print('%-22s'%k+' '.join('%12s'%res[L].get(k,'') for L in lands))
